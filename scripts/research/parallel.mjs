#!/usr/bin/env node
// Many connections against one: the same number of bytes, fetched by different
// numbers of connections to one host or to several, in random order, always at
// unused offsets. Every trial has two phases on the same connections: "cold"
// (connection setup and slow start included, as after opening a page or a seek
// after a pause) and "warm" (straight after it, as in continuous playback).
//   node parallel.mjs play.json <video,video> <plan> [rounds] [out.jsonl]
// A plan is a name from PLANS or a comma list of host*conns@chunkKB, with
// hosts joined by "+": mirrorali*4@1024,mirrorali+mirrorbos*1@1024
import fs from "node:fs";
import { Conn, MB, Slots, hostOf, median, mbps, now, quantile, short, shuffle } from "./net.mjs";

const M8 = "mirrorali+mirrorbos+mirror14b+mirror08c+estgoss+tf-all-hw+mirrorcos+mirrorbd";
export const PLANS = {
  samehost: "mirrorali*1,mirrorali*2@1024,mirrorali*4@1024,mirrorali*8@1024,mirrorcosov*1,mirrorcosov*4@1024,mirrorcosov*8@1024,akamai*1,akamai*4@1024,akamai*8@1024",
  multihost: `mirrorali*1,mirrorali+mirrorbos*1@1024,mirrorali+mirrorbos+mirror14b+mirror08c*1@1024,${M8}*1@1024,mirrorali+mirrorbos+mirror14b+mirror08c*2@512,${M8}*2@512`,
  chunk: `mirrorali+mirrorbos+mirror14b+mirror08c*1@256,mirrorali+mirrorbos+mirror14b+mirror08c*1@512,mirrorali+mirrorbos+mirror14b+mirror08c*1@1024,mirrorali+mirrorbos+mirror14b+mirror08c*1@2048`
};
const [, , playFile, names, planArg, roundsArg = "1", out = "parallel.jsonl"] = process.argv;
const plays = JSON.parse(fs.readFileSync(playFile));
const TOTAL = Number(process.env.TOTAL_MB || 8) * MB;
const PHASE_TIMEOUT = 15000;
const HEAD = 2 * MB;

// The bandwidth in a playurl is a ceiling; the real size comes from the host.
async function sizeOf(url) {
  const c = await new Conn(hostOf(url)).open(6000);
  const n = await c.size(url);
  c.close();
  return n;
}
const files = [];
for (const name of names.split(",")) {
  const p = plays[name];
  const urls = [p.vids[0].base, ...p.vids[0].backup];
  if (!p.size) { p.size = await sizeOf(urls.find((u) => /akamaized/.test(u)) || urls[0]); fs.writeFileSync(playFile, JSON.stringify(plays)); }
  files.push(open(name));
}
function open(name) {
  const p = plays[name];
  const rep = p.vids[0];
  const urls = [rep.base, ...rep.backup];
  const usedFile = `${out}.${name}.slots.json`;
  const used = fs.existsSync(usedFile) ? JSON.parse(fs.readFileSync(usedFile)) : [];
  return {
    name, usedFile, slots: new Slots(p.size, 2 * TOTAL + MB, used),
    upos: urls.find((u) => /bilivideo\.com/.test(u)), aka: urls.find((u) => /akamaized/.test(u))
  };
}
const urlOn = (f, h) => {
  if (h === "akamai") { return f.aka; }
  const u = new URL(f.upos); u.host = (/^tf-/.test(h) ? "upos-" : "upos-sz-") + h + ".bilivideo.com"; return u.toString();
};
const configs = (PLANS[planArg] || planArg).split(",").map((s) => {
  const m = /^([^*]+)\*(\d+)(?:@(\d+))?$/.exec(s);
  return { label: s.replace(M8, "8hosts").replace("mirrorali+mirrorbos+mirror14b+mirror08c", "4hosts").replace("mirrorali+mirrorbos*", "2hosts*"), hosts: m[1].split("+"), per: Number(m[2]), chunk: m[3] ? Number(m[3]) * 1024 : TOTAL };
});

// Connections pull chunks off a shared queue; a failed chunk goes back once.
async function phase(f, conns, base, chunk, opening) {
  const queue = [];
  for (let a = 0; a < TOTAL; a += chunk) { queue.push({ a, b: Math.min(TOTAL, a + chunk) - 1, tries: 0 }); }
  const total = queue.length;
  const t0 = now();
  const heads = [];
  const perHost = {};
  let left = total;
  let bytes = 0;
  let first = null;
  let errors = 0;
  const why = [];
  await new Promise((resolve) => {
    const limit = setTimeout(resolve, PHASE_TIMEOUT);
    const fin = () => { clearTimeout(limit); resolve(); };
    Promise.all(conns.map(async (c) => {
      try { if (opening) { await c.open(6000); } } catch (e) { errors += 1; why.push(c.name + ": " + e.message); c.dead = true; }
      while (left > 0 && !c.dead && now() - t0 < PHASE_TIMEOUT) {
        const job = queue.shift();
        if (!job) { return; }
        const asked = now() - t0;
        const r = await c.get(urlOn(f, c.name), base + job.a, base + job.b, { timeoutMs: PHASE_TIMEOUT - (now() - t0), onBytes: (n) => { bytes += n; if (first === null) { first = now() - t0; } } });
        if (r.ok) {
          left -= 1;
          if (job.a < HEAD) { heads.push(asked + (r.marks.find((m) => job.a + m[1] >= Math.min(HEAD, job.b + 1)) || [Infinity])[0]); } perHost[c.name] = (perHost[c.name] || 0) + 1;
          if (!left) { fin(); }
        } else {
          errors += 1; bytes -= r.bytes; why.push(c.name + ": " + r.status + " " + (r.why || ""));
          if (job.tries < 3) { job.tries += 1; queue.unshift(job); }
          return;
        }
      }
    })).then(fin);
  });
  const ms = now() - t0;
  // When the first 2 MB were all there, in order: what a player waiting to
  // resume needs, as opposed to the whole piece.
  const headMs = heads.length === Math.min(total, Math.ceil(HEAD / chunk)) ? Math.max(...heads) : null;
  return { ok: left === 0, ms: Math.round(ms), mbps: +mbps(bytes, ms).toFixed(1), first: first && Math.round(first), headMs: headMs && Math.round(headMs), errors, why: why.length ? why : undefined, perHost };
}

const rows = [];
for (let round = 0; round < Number(roundsArg); round += 1) {
  const f = files[round % files.length];
  for (const cfg of shuffle(configs)) {
    const conns = [];
    for (let k = 0; k < cfg.per; k += 1) {
      for (const h of cfg.hosts) { const c = new Conn(hostOf(urlOn(f, h))); c.name = h; conns.push(c); }
    }
    const base = f.slots.next();
    const row = { at: new Date().toISOString(), video: f.name, config: cfg.label, conns: conns.length, totalMB: TOTAL / MB };
    row.cold = await phase(f, conns, base, cfg.chunk, true);
    const alive = conns.filter((c) => !c.dead);
    row.warm = alive.length ? await phase(f, alive, base + TOTAL, cfg.chunk, false) : null;
    conns.forEach((c) => c.close());
    rows.push(row);
    fs.appendFileSync(out, JSON.stringify(row) + "\n");
  }
  fs.writeFileSync(f.usedFile, JSON.stringify([...f.slots.used]));
}
const v = (x, d = 1) => x == null ? "-" : x.toFixed(d);
console.log("config".padEnd(24), "n  cold Mbps med (min-max)    first-byte  2MB-ready | warm Mbps med (min-max)    2MB-ready  errors");
for (const cfg of configs) {
  const x = rows.filter((r) => r.config === cfg.label);
  const g = (k, m) => x.map((r) => r[k] ? r[k][m] : null);
  const s = (k) => `${v(median(g(k, "mbps"))).padStart(6)} (${v(quantile(g(k, "mbps"), 0))}-${v(quantile(g(k, "mbps"), 1))})`.padEnd(24);
  console.log(cfg.label.padEnd(24), String(x.length).padEnd(2), s("cold"), v(median(g("cold", "first")), 0).padStart(6), v(median(g("cold", "headMs")), 0).padStart(9), " |", s("warm"), v(median(g("warm", "headMs")), 0).padStart(6), "   ", x.reduce((n, r) => n + r.cold.errors + (r.warm ? r.warm.errors : 0), 0));
}
process.exit(0);
