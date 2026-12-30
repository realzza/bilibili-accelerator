#!/usr/bin/env node
// Is it the last mile or the edge? The same 6 MB from each overseas edge three
// times, on a new connection every time. The first request may have to be
// relayed from origin; the next ones find the bytes at the edge, so they show
// what the line between here and the edge can carry.
//   node edge.mjs play.json <video> [offsetMB,offsetMB]
import fs from "node:fs";
import { Conn, MB, hostOf, short } from "./net.mjs";

const [, , playFile, name, offsets = "20,34"] = process.argv;
const rep = JSON.parse(fs.readFileSync(playFile))[name].vids[0];
for (const url of [rep.base, ...rep.backup]) {
  for (const at of offsets.split(",").map(Number)) {
    const line = [];
    for (let i = 0; i < 3; i += 1) {
      const c = await new Conn(hostOf(url)).open();
      const r = await c.get(url, at * MB, (at + 6) * MB - 1, { timeoutMs: 15000 });
      c.close();
      line.push(r.status === 206 ? `${Math.round(r.ttfb)} ms, ${(6 * MB * 8 / 1000 / r.ms).toFixed(1)} Mbps` : `status ${r.status}`);
    }
    console.log(`${name} ${short(hostOf(url))} at ${at} MB: ${line.join(" | ")}`);
  }
}
process.exit(0);
