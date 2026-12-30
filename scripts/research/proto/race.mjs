// Prototype, part 4: judge hosts by what they sustain. The engine's race reads
// 768 KB on a new connection, which is slow start: it gives about 5 Mbps for a
// mainland mirror that goes on to carry 60, so an overseas edge relaying a cold
// file at 17 wins every time. When the stream is heavy and the host is slow
// rather than silent, read 3 MB from three hosts instead and compare the rate
// after the first one. The fragment in flight moves only if starting it again
// on the winner beats waiting for the rest of it, and gets no longer than that
// to finish where it is. The first check after a switch also comes sooner,
// since a switch made by a short race is a guess.
//
// This edits a copy of the built page script; every edit must find its place.
const MB = 1024 * 1024;
export function patchRace(source) {
  let s = source;
  const edit = (from, to) => { if (s.split(from).length !== 2) { throw new Error("race.mjs: the build has changed around: " + from); } s = s.replace(from, () => to); };
  edit("let end = start + routing.RACE_BYTES - 1;",
    `const long = session.requiredBps > 12e6 && !(stuckReq && !(stuckReq.loaded > 0));
    let end = start + (long ? ${3 * MB} : routing.RACE_BYTES) - 1;`);
  edit(`          results[i].bytes = bytes;
          results[i].ms = nowMs() - t0;
        }).then(`,
    `          const x = results[i];
          x.bytes = bytes;
          x.ms = nowMs() - t0;
          if (!x.mark) { if (bytes >= ${MB}) { x.mark = [x.ms, bytes]; } }
          else if (bytes - x.mark[1] >= ${MB / 2}) { x.tail = (bytes - x.mark[1]) * 8000 / Math.max(1, x.ms - x.mark[0]); }
        }).then(`);
  edit("if (r.incumbent || (r.ok && !incumbent)) {",
    `if (expected > ${2 * MB} && r.ok && !incumbent && left) {
            decideTimer = decideTimer || setTimeout(decide, 1000);
          } else if (r.incumbent || (r.ok && !incumbent)) {`);
  edit("const challengers = results.filter(function (r) { return !r.incumbent; });",
    `const challengers = results.filter(function (r) { return !r.incumbent; }).map(function (r) {
      return raceBytes > ${2 * MB} ? Object.assign({}, r, { ok: r.tail > 0, ms: raceBytes * 8000 / (r.tail || 1) }) : r;
    });`);
  edit("engine.history = routing.recordSample(engine.history, r.host, r.bytes * 8 / 1000 / Math.max(1, r.ms), wall);",
    "engine.history = routing.recordSample(engine.history, r.host, r.tail ? r.tail / 1e6 : r.bytes * 8 / 1000 / Math.max(1, r.ms), wall);");
  edit("host: r.host, ok: r.ok, ms: Math.round(r.ms), kb: Math.round(r.bytes / 1024),",
    "host: r.host, ok: r.ok, ms: Math.round(r.ms), kb: Math.round(r.bytes / 1024), tail: r.tail ? round1(r.tail / 1e6) : undefined,");
  edit("      history: engine.history,\n      now: wall\n", "      history: engine.history,\n      count: long ? 3 : 2,\n      now: wall\n");
  edit("if (picks.length < 2 && picks.indexOf(h) === -1) {", "if (picks.length < (i.count || 2) && picks.indexOf(h) === -1) {");
  edit(`if (trigger === "stuck" && stuckReq) {
        handTimeout(stuckReq);`,
    `const won = challengers.filter(function (r) { return r.host === verdict.switchTo; })[0];
      const restMs = stuckReq && stuckReq.loaded > 0 ? (stuckReq.total - stuckReq.loaded) * (now - stuckReq.startedAt) / stuckReq.loaded : Infinity;
      const againMs = won && won.tail && stuckReq ? stuckReq.total * 8000 / won.tail + 300 : 0;
      if (trigger === "stuck" && stuckReq && restMs < againMs) {
        // Left to finish where it is, but not for longer than starting over takes.
        setTimeout(function () { handTimeout(stuckReq); }, againMs);
      } else if (trigger === "stuck" && stuckReq) {
        handTimeout(stuckReq);`);
  edit("const SWITCH_BACKOFF_MS = 10000;", "const SWITCH_BACKOFF_MS = 3000;");
  return s;
}
