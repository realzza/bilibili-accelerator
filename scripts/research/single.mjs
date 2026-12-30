#!/usr/bin/env node
// What one connection to each host does: setup, first byte, slow start,
// sustained rate; first request on a new connection against the next one on
// the same connection. One host at a time, random order, unused offsets.
//   node single.mjs play.json <video> [rounds] [out.jsonl] [hosts,comma]
import fs from "node:fs";
import { Conn, MB, Slots, hostOf, median, quantile, rateBetween, mbps, short, shuffle } from "./net.mjs";

const [, , playFile, name, roundsArg = "1", out = "single.jsonl", only] = process.argv;
const p = JSON.parse(fs.readFileSync(playFile))[name];
const rep = p.vids[0];
const urls = [rep.base, ...rep.backup];
const upos = urls.find((u) => /bilivideo\.com/.test(u));
const aka = urls.find((u) => /akamaized/.test(u));
const POOL = (only ? only.split(",") : ["mirrorcosov", "mirrorali", "mirrorhw", "mirrorcos", "tf-all-hw", "tf-all-tx", "mirrorbos", "mirror08c", "mirrorbd", "mirror14b", "estgoss"])
  .filter((h) => h !== "akamai").map((h) => (/^tf-/.test(h) ? "upos-" : "upos-sz-") + h + ".bilivideo.com");
const targets = POOL.map((h) => { const u = new URL(upos); u.host = h; return u.toString(); });
if (aka && (!only || only.split(",").includes("akamai"))) { targets.push(aka); }

const usedFile = out + "." + name + ".slots.json";
const used = fs.existsSync(usedFile) ? JSON.parse(fs.readFileSync(usedFile)) : [];
const probe = await new Conn(hostOf(aka || upos)).open(6000);
const size = await probe.size(aka || upos);
probe.close();
const slots = new Slots(size, 16 * MB > size / 40 ? Math.max(6 * MB, Math.floor(size / 40)) : 16 * MB, used);
const COLD = 3 * MB, WARM = 6 * MB > slots.slot - COLD ? 3 * MB : 6 * MB;
const rows = [];
for (let round = 0; round < Number(roundsArg); round += 1) {
  for (const url of shuffle(targets)) {
    const host = hostOf(url);
    const base = slots.next();
    const c = new Conn(host);
    const row = { at: new Date().toISOString(), video: name, host: short(host) };
    try {
      await c.open(6000);
      row.proto = c.proto; row.setup = Math.round(c.setupMs); row.ip = c.ip;
      const one = await c.get(url, base, base + COLD - 1, { timeoutMs: 12000 });
      const two = c.dead ? null : await c.get(url, base + COLD, base + COLD + WARM - 1, { timeoutMs: 12000 });
      for (const [k, r] of [["cold", one], ["warm", two]]) {
        if (!r) { continue; }
        row[k] = {
          status: r.status, ok: r.ok, why: r.why, ttfb: r.ttfb && Math.round(r.ttfb), ms: Math.round(r.ms), kb: Math.round(r.bytes / 1024),
          mbps: +mbps(r.bytes, r.ms).toFixed(1),
          r0: rateBetween(r.marks, 0, 0.75 * MB), r1: rateBetween(r.marks, 0.75 * MB, 2 * MB), r2: rateBetween(r.marks, 2 * MB, r.want - 1)
        };
      }
    } catch (e) { row.error = e.message; }
    c.close();
    rows.push(row);
    fs.appendFileSync(out, JSON.stringify(row) + "\n");
  }
}
fs.writeFileSync(usedFile, JSON.stringify([...slots.used]));
const f = (v, d = 1) => v == null ? "-" : (+v).toFixed(d);
console.log(`${name}: size≈${Math.round(size / MB)} MB, ${roundsArg} round(s)`);
for (const h of [...new Set(rows.map((r) => r.host))]) {
  const x = rows.filter((r) => r.host === h);
  const g = (k, m) => x.map((r) => r[k] && r[k].status === 206 ? r[k][m] : null);
  console.log(h.padEnd(12), (x.find((r) => r.proto) || {}).proto || "-", "setup", f(median(x.map((r) => r.setup)), 0).padStart(5),
    "| cold ttfb", f(median(g("cold", "ttfb")), 0).padStart(5), "mbps", f(median(g("cold", "mbps"))).padStart(6), "[0-.75|.75-2|2-3MB]", ["r0", "r1", "r2"].map((k) => f(median(g("cold", k)))).join(" / "),
    "| warm ttfb", f(median(g("warm", "ttfb")), 0).padStart(5), "mbps", f(median(g("warm", "mbps"))).padStart(6), `(${f(quantile(g("warm", "mbps"), 0))}-${f(quantile(g("warm", "mbps"), 1))})`, "last", f(median(g("warm", "r2"))),
    x.some((r) => r.error) ? "errors: " + x.filter((r) => r.error).map((r) => r.error).join(",") : "");
}
process.exit(0);
