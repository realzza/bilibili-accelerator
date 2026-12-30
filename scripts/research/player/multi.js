// The smallest honest multi-connection loader: pieces of one fragment pulled
// off a queue by a fixed set of lanes, each lane on one host. Not BTR, which
// weighs hosts by speed, hedges against deadlines and adapts its thread count;
// this shows what plain parallelism is worth and what it costs in code.
//   lanes: [{ url, streams }]; streams > 1 keeps the pipe full on an HTTP/2
//   host, where the browser puts them on the same TCP connection anyway.
(function (root) {
  "use strict";
  root.createMultiLoader = function (cfg) {
    const piece = cfg.pieceBytes || 1024 * 1024;
    const down = {};
    async function get(url, a, b, signal) {
      const r = await fetch(url, { mode: "cors", credentials: "omit", cache: "no-store", headers: { Range: "bytes=" + a + "-" + b }, signal });
      if (r.status !== 206) { throw new Error("status " + r.status); }
      const buf = await r.arrayBuffer();
      if (buf.byteLength !== b - a + 1) { throw new Error("short read"); }
      return buf;
    }
    return function load(req) {
      const jobs = [];
      for (let a = req.start; a <= req.end; a += piece) { jobs.push({ a, b: Math.min(req.end, a + piece - 1), done: false, copies: 0, ctl: [] }); }
      let left = jobs.length;
      return new Promise((resolve, reject) => {
        let over = false;
        const finish = (err) => {
          if (over) { return; }
          over = true;
          jobs.forEach((j) => j.ctl.forEach((c) => c.abort()));
          if (err) { reject(err); } else { resolve(req.end - req.start + 1); }
        };
        if (req.signal) { req.signal.addEventListener("abort", () => finish(new Error("aborted")), { once: true }); }
        async function lane(host) {
          while (!over && left > 0) {
            if ((down[host.url] || 0) >= 2) { return; }
            // New pieces first; when none are left, a second copy of the oldest
            // unfinished one, so a slow host can't hold up the whole fragment.
            const job = jobs.find((j) => !j.done && !j.copies) || jobs.find((j) => !j.done && j.copies === 1 && j.by !== host.url);
            if (!job) { await new Promise((r) => setTimeout(r, 30)); continue; }
            job.copies += 1;
            job.by = job.by || host.url;
            const ctl = new AbortController();
            job.ctl.push(ctl);
            const timer = setTimeout(() => ctl.abort(), 8000);
            try {
              await get(host.url, job.a, job.b, ctl.signal);
              if (!job.done) { job.done = true; left -= 1; job.ctl.forEach((c) => { if (c !== ctl) { c.abort(); } }); if (!left) { finish(); } }
            } catch (e) {
              if (!job.done && !over) { job.copies -= 1; down[host.url] = (down[host.url] || 0) + 1; }
            }
            clearTimeout(timer);
          }
        }
        const lanes = [];
        cfg.lanes.forEach((h) => { for (let k = 0; k < (h.streams || 1); k += 1) { lanes.push(lane(h)); } });
        Promise.all(lanes).then(() => { if (left > 0) { finish(new Error("no host left")); } });
      });
    };
  };
})(window);
