#!/usr/bin/env node
// Does split.js hand the player the right bytes, whatever the hosts do? Runs
// the prototype in Chromium and WebKit against made-up hosts (an in-page fetch
// that streams at a set rate, hangs or fails). Touches no network.
//   node split.check.mjs [chromium,webkit]
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const pw = createRequire(import.meta.url)("@playwright/test");
const here = path.dirname(fileURLToPath(import.meta.url));

const inPage = async () => {
  const MB = 1048576;
  const byteAt = (o) => (o * 2654435761 >>> 13) & 255;
  const out = [];
  const main = "https://upos-sz-mirrorcosov.bilivideo.com/x/f.m4s?a=1";
  const aka = "https://upos-hz-mirrorakam.akamaized.net/x/f.m4s?b=1";
  JSON.parse(JSON.stringify({ data: { dash: { video: [{ id: 120, bandwidth: 20e6, baseUrl: main, backupUrl: [aka] }] } } }));
  let rates = {};                    // host word -> Mbps, 0 hangs, -1 answers 403
  let calls = [];
  window.__fake = async (u, o) => {
    const word = /mirror([a-z0-9]+)/.exec(u)[1];
    const rate = word in rates ? rates[word] : rates.other;
    const [a, b] = /(\d+)-(\d+)/.exec(o.headers.Range).slice(1).map(Number);
    const call = { word, a, b, sent: 0, aborted: false }; calls.push(call);
    const wait = (ms) => new Promise((res, rej) => { const t = setTimeout(res, ms); o.signal.addEventListener("abort", () => { clearTimeout(t); call.aborted = true; rej(new DOMException("aborted", "AbortError")); }, { once: true }); });
    if (o.signal.aborted) { throw new DOMException("aborted", "AbortError"); }
    if (rate === 0) { await wait(60000); }
    await wait(60);
    if (rate < 0) { return new Response("", { status: 403 }); }
    let at = a;
    const step = Math.max(1, Math.round(rate * 1e6 / 8 * 0.02));
    return new Response(new ReadableStream({ async pull(c) {
      if (at > b) { c.close(); return; }
      try { await wait(20); } catch (e) { try { c.error(e); } catch (_) {} return; }
      const n = Math.min(step, b - at + 1); const part = new Uint8Array(n);
      for (let i = 0; i < n; i += 1) { part[i] = byteAt(at + i); }
      at += n; call.sent += n; c.enqueue(part);
    } }), { status: 206 });
  };
  const get = (start, size, { abortAt } = {}) => new Promise((resolve) => {
    const x = new XMLHttpRequest(); const seen = []; const t0 = performance.now(); let last = 0; let backwards = false;
    x.open("GET", main); x.responseType = "arraybuffer"; x.setRequestHeader("Range", `bytes=${start}-${start + size - 1}`); x.timeout = 5000;
    x.onprogress = (e) => { if (e.loaded < last) { backwards = true; } last = e.loaded; };
    ["load", "timeout", "error", "abort"].forEach((t) => { x["on" + t] = () => seen.push(t); });
    x.onloadend = () => { seen.push("loadend"); setTimeout(() => {
      const r = x.response ? new Uint8Array(x.response) : null; let same = !!r && r.length === size;
      for (let i = 0; same && i < size; i += 1) { if (r[i] !== byteAt(start + i)) { same = false; } }
      resolve({ ms: Math.round(performance.now() - t0), status: x.status, same, seen: seen.join(","), backwards });
    }, 0); };
    x.send();
    if (abortAt) { setTimeout(() => x.abort(), abortAt); }
  });
  const reset = (r, level = 0) => { rates = r; calls = []; window.__baSplit.level = level; };
  const sum = () => ({ requests: calls.length, hosts: new Set(calls.map((c) => c.word)).size, sentMB: +(calls.reduce((n, c) => n + c.sent, 0) / MB).toFixed(1) });
  const add = (name, r, ok) => out.push({ name, ok: !!ok, ...r, ...sum() });
  const good = (r) => r.status === 206 && r.same && r.seen === "load,loadend" && !r.backwards;
  let r;
  reset({ other: 150 }); r = await get(1000, 4 * MB + 7); add("fast host: one request", r, good(r) && calls.length === 1);
  reset({ cosov: 6, other: 40 }); r = await get(5 * MB + 3, 8 * MB); add("slow host: helped, nothing much fetched twice", r, good(r) && sum().sentMB < 9.5 && r.ms < 3000);
  reset({ cosov: 0, other: 40 }); r = await get(0, 6 * MB); add("host hangs", r, good(r) && r.ms < 4000);
  reset({ cosov: 6, ali: 0, "14b": -1, other: 40 }); r = await get(77, 8 * MB); add("a helper hangs, another refuses", r, good(r) && r.ms < 5000);
  reset({ cosov: -1, other: 40 }); r = await get(0, 3 * MB); add("host refuses", r, good(r));
  reset({ cosov: 5, other: 5 }); r = await get(0, 8 * MB, { abortAt: 900 }); await new Promise((f) => setTimeout(f, 200)); const n = calls.length; await new Promise((f) => setTimeout(f, 400));
  add("aborted: stops asking", r, r.seen === "abort,loadend" && calls.length === n && calls.every((c) => c.aborted || c.sent === c.b - c.a + 1));
  reset({ other: 0 }); r = await get(0, 3 * MB); add("everything hangs: a timeout for the player", r, r.status === 0 && r.seen === "timeout,loadend");
  return out;
};

let bad = 0;
for (const name of (process.argv[2] || "chromium,webkit").split(",")) {
  const browser = await pw[name].launch();
  const page = await browser.newPage();
  await page.addInitScript("window.__baNativeFetch = (u, o) => window.__fake(u, o);");
  await page.addInitScript({ path: path.join(here, "split.js") });
  await page.goto("about:blank");
  for (const r of await page.evaluate(inPage)) { bad += !r.ok; console.log(r.ok ? "ok  " : "FAIL", name, JSON.stringify(r)); }
  await browser.close();
}
process.exit(bad ? 1 : 0);
