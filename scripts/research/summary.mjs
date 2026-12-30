#!/usr/bin/env node
// Medians and spreads from the files the other scripts write.
//   node summary.mjs single.jsonl | parallel.jsonl | player.jsonl
import fs from "node:fs";
import { median, quantile } from "./net.mjs";

const rows = process.argv.slice(2).flatMap((f) => fs.readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l)));
const f = (v, d = 1) => v == null ? "-" : Number(v).toFixed(d);
const span = (l, d = 1) => `${f(median(l), d)} (${f(quantile(l, 0), d)}–${f(quantile(l, 1), d)})`;
const by = (key) => { const m = new Map(); rows.forEach((r) => { const k = key(r); m.set(k, (m.get(k) || []).concat(r)); }); return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1); };
const print = (head, lines) => { console.log("| " + head.join(" | ") + " |"); console.log("|" + head.map(() => " --- |").join("")); lines.forEach((l) => console.log("| " + l.join(" | ") + " |")); };

if (rows[0].method) {
  print(["rate / method", "n", "start s", "20 s buffered, s", "seek s", "10 s after seek, s", "stalls", "per-fragment Mbps", "received / used MB", "TCP connections"],
    by((r) => `${r.browser} ${r.mbps} ${r.method}`).map(([k, x]) => {
      const seeks = x.flatMap((r) => r.seeks);
      const s = (l) => { const ok = l.filter((v) => v != null); return ok.length ? span(ok.map((v) => v / 1000), 2) + (ok.length < l.length ? `, ${l.length - ok.length} not reached` : "") : "not reached"; };
      const frag = x.flatMap((r) => r.log.filter((e) => e.mbps).map((e) => e.mbps));
      return [k, x.length, s(x.map((r) => r.startMs)), s(x.map((r) => r.fillMs)), s(seeks.map((q) => q.ms)), s(seeks.map((q) => q.ten)),
        x.reduce((n, r) => n + r.stalls + r.seeks.reduce((m, q) => m + q.stalls, 0), 0), span(frag),
        `${f(x.reduce((n, r) => n + r.wireMB, 0), 0)} / ${f(x.reduce((n, r) => n + r.payloadMB, 0), 0)}`,
        f(median(x.map((r) => Object.values(r.conns || {}).reduce((n, c) => n + c.tcp, 0))), 0)];
    }));
} else if (rows[0].config) {
  const val = (x, k, m) => x.map((r) => r[k] ? (r[k].ok ? r[k][m] : (m === "mbps" ? r[k].mbps : null)) : null).filter((v) => v != null);
  print(["config", "n", "new: Mbps", "new: first 2 MB, s", "warm: Mbps", "warm: first 2 MB, s", "unfinished"],
    by((r) => r.config).map(([k, x]) => [k, x.length, span(val(x, "cold", "mbps")), span(val(x, "cold", "headMs").map((v) => v / 1000), 2), span(val(x, "warm", "mbps")), span(val(x, "warm", "headMs").map((v) => v / 1000), 2),
      x.reduce((n, r) => n + !r.cold.ok + (r.warm ? !r.warm.ok : 1), 0)]));
} else {
  const g = (x, k, m) => x.map((r) => r[k] && r[k].status === 206 ? r[k][m] : null).filter((v) => v != null);
  print(["host", "proto", "n", "setup ms", "new: first byte ms", "new: 0–0.75 MB", "0.75–2 MB", "2–3 MB", "warm: first byte ms", "warm: 6 MB, Mbps", "failed"],
    by((r) => r.host).map(([k, x]) => [k, (x.find((r) => r.proto) || {}).proto || "-", x.length, f(median(x.map((r) => r.setup)), 0), f(median(g(x, "cold", "ttfb")), 0),
      f(median(g(x, "cold", "r0"))), f(median(g(x, "cold", "r1"))), f(median(g(x, "cold", "r2"))), f(median(g(x, "warm", "ttfb")), 0), span(g(x, "warm", "mbps")),
      x.filter((r) => r.error || (r.cold && !r.cold.ok) || (r.warm && !r.warm.ok)).length]));
}
