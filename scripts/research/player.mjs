#!/usr/bin/env node
// Starting, filling, seeking: native, this project's build, plain
// multi-connection and BTR's download core, one after another in random order,
// each on bytes nobody has asked for. The page is local but served as
// https://www.bilibili.com/, so requests carry the Referer the CDN wants and
// nothing is loaded from Bilibili's site; the media comes from the real CDN.
//   node player.mjs --play play.json --videos a,b --mbps 20 --rounds 1
//     --methods native,ours,multi,btr --browser chromium --out player.jsonl [--btr dir]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { MB, short, shuffle, hostOf } from "./net.mjs";
import { patchRace } from "./proto/race.mjs";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const pw = require("@playwright/test");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const plays = JSON.parse(fs.readFileSync(arg("play")));
const names = arg("videos").split(",");
const RATE = Number(arg("mbps", 20)) * 1e6;
const methods = arg("methods", "native,ours,multi,btr").split(",");
const out = arg("out", "player.jsonl");
const btrDir = arg("btr", "");
const build = arg("build", path.join(here, "../../dist/extension/bili-accelerator.page.js"));
// --builds old=a.js,new=b.js compares builds: each name becomes a method.
const builds = Object.fromEntries(arg("builds", "").split(",").filter(Boolean).map((x) => x.split("=")));
const FILL_S = Number(arg("fill", 20));
const SEEKS = arg("seeks", "40").split(",").map(Number);
const REGION = Math.ceil((SEEKS[SEEKS.length - 1] + 20) * RATE / 8);
const MAINLAND = arg("hosts", "mirrorali,mirrorbos,mirror14b,mirror08c").split(",");
const PAGE = "https://www.bilibili.com/video/BV1xx411c7mD/";

const slotFile = out + ".regions.json";
const used = fs.existsSync(slotFile) ? JSON.parse(fs.readFileSync(slotFile)) : {};
const free = [];
for (const n of names) {
  for (let at = 4 * MB + (used[n] || 0); at + REGION < plays[n].size; at += REGION) { free.push({ n, at }); }
}
const need = methods.length * Number(arg("rounds", 1));
if (free.length < need) { console.error(`only ${free.length} unused regions for ${need} runs`); process.exit(1); }

const browser = await pw[arg("browser", "chromium")].launch();
const rows = [];
let next = 0;
for (let round = 0; round < Number(arg("rounds", 1)); round += 1) {
  for (const method of shuffle(methods)) {
    const slot = free[next]; next += 1;
    used[slot.n] = Math.max(used[slot.n] || 0, slot.at + REGION - 4 * MB);
    fs.writeFileSync(slotFile, JSON.stringify(used));
    const row = await run(method, slot);
    rows.push(row);
    fs.appendFileSync(out, JSON.stringify(row) + "\n");
    console.log(JSON.stringify({ ...row, log: undefined, conns: undefined, races: undefined }));
  }
}
await browser.close();

async function run(method, slot) {
  const p = plays[slot.n];
  const rep = p.vids[0];
  const urls = [rep.base, ...rep.backup];
  const upos = urls.find((u) => /bilivideo\.com/.test(u));
  const context = await browser.newContext();
  // "ours+pool+lift" is the build with prototype parts from research/proto.
  const parts = method.split("+");
  const proto = (n) => ({ path: path.join(here, "proto", n + ".js") });
  await context.addInitScript("window.__baNativeFetch = window.fetch;");
  if (parts.includes("pool")) { await context.addInitScript(proto("pool")); }
  if (parts[0] === "ours" || builds[parts[0]]) { const code = fs.readFileSync(builds[parts[0]] || build, "utf8"); await context.addInitScript({ content: parts.includes("race") ? patchRace(code) : code }); }
  for (const n of ["lift", "split"]) { if (parts.includes(n)) { await context.addInitScript(proto(n)); } }
  const page = await context.newPage();
  const conns = {};
  let wire = 0;
  if (arg("browser", "chromium") === "chromium") {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    const hostById = {};
    cdp.on("Network.responseReceived", (e) => {
      const h = hostOf(e.response.url); hostById[e.requestId] = h;
      if (!/bilivideo|akamaized/.test(h)) { return; }
      const c = conns[short(h)] = conns[short(h)] || { proto: e.response.protocol, ids: [], requests: 0, kb: 0 };
      c.requests += 1; if (!c.ids.includes(e.response.connectionId)) { c.ids.push(e.response.connectionId); }
    });
    cdp.on("Network.dataReceived", (e) => { const h = hostById[e.requestId]; if (h && conns[short(h)]) { conns[short(h)].kb += e.dataLength / 1024; wire += e.dataLength; } });
  }
  const playinfo = { code: 0, data: { quality: 120, dash: { duration: p.duration, video: [{ id: 120, bandwidth: RATE, codecs: rep.codecs, baseUrl: urls[0], backupUrl: urls.slice(1) }], audio: [] } } };
  await page.route(PAGE, (r) => r.fulfill({ contentType: "text/html; charset=utf-8", body: fs.readFileSync(path.join(here, "player/page.html"), "utf8").replace("/*PLAYINFO*/null", () => JSON.stringify(playinfo).replace(/</g, "\\u003c")) }));
  await page.route(PAGE + "seen.json", (r) => r.fulfill({ contentType: "application/json", body: "{}" }));
  await page.goto(PAGE);
  // The engine judges fetched fragments only in a browser it has seen report a
  // finished request. A real page has loaded dozens by the time it plays.
  await page.evaluate((u) => fetch(u).then((r) => r.text()), PAGE + "seen.json");
  await page.unroute(PAGE);
  await page.addScriptTag({ path: path.join(here, "player/vplayer.js") });
  if (method === "btr") {
    for (const f of ["range-core.js", "cdn-resolver.js", "idm-downloader.js"]) { await page.addScriptTag({ path: path.join(btrDir, f) }); }
    await page.addScriptTag({ path: path.join(here, "player/btr.js") });
  }
  if (method.startsWith("multi")) { await page.addScriptTag({ path: path.join(here, "player/multi.js") }); }
  const swap = (h) => { const u = new URL(upos); u.host = (/^tf-/.test(h) ? "upos-" : "upos-sz-") + h + ".bilivideo.com"; return u.toString(); };
  const lanes = MAINLAND.map((h) => ({ url: swap(h), streams: 2 }));
  const res = await page.evaluate(async ({ method, urls, base, bitrate, lanes, FILL_S, SEEKS }) => {
    const opts = { urls, base, bitrate, bufferTarget: 25, fetch: method.split("+").includes("fetch") };
    if (method === "btr") { opts.loader = window.createBtrLoader(urls); opts.window = 3; }
    if (method.startsWith("multi")) { opts.loader = window.createMultiLoader({ lanes }); opts.window = 1; }
    const pl = window.VPlayer.createPlayer(opts);
    const r = { seeks: [] };
    pl.play();
    r.startMs = await pl.untilPlaying(20000);
    r.fillMs = await pl.untilAhead(FILL_S, 20000);
    if (r.fillMs !== null) { r.fillMs += r.startMs; }
    r.stalls = pl.st.stalls; r.stallMs = Math.round(pl.st.stallMs + (pl.st.stallFrom !== null ? performance.now() - pl.st.stallFrom : 0));
    r.bytesAfterFill = pl.st.bytes;
    for (const to of SEEKS) {
      const before = pl.st.stalls;
      pl.seek(to);
      const ms = await pl.untilPlaying(15000);
      const ten = await pl.untilAhead(10, 10000);
      r.seeks.push({ to, ms, ten: ten === null || ms === null ? null : ms + ten, stalls: pl.st.stalls - before });
    }
    pl.stop();
    r.log = pl.st.log;
    r.payload = pl.st.bytes;
    if (window.BiliAccelerator) { const d = window.BiliAccelerator.getDiagnostics(); r.races = d.session && d.session.races; r.switches = d.session && d.session.switches; r.synthetic = d.synthetic; }
    if (window.__baSplit) { r.split = window.__baSplit; }
    if (opts.loader && opts.loader.status) { r.btr = opts.loader.status(); }
    return r;
  }, { method, urls, base: slot.at, bitrate: RATE, lanes, FILL_S, SEEKS });
  await context.close();
  Object.values(conns).forEach((c) => { c.tcp = c.ids.length; delete c.ids; c.kb = Math.round(c.kb); });
  return { at: new Date().toISOString(), method, browser: arg("browser", "chromium"), mbps: RATE / 1e6, video: slot.n, ...res, wireMB: +(wire / MB).toFixed(1), payloadMB: +(res.payload / MB).toFixed(1), conns };
}
process.exit(0);
