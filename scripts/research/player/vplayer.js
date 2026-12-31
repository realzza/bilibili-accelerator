// A stand-in for Bilibili's VOD player that downloads like it and plays
// nothing. It asks the real CDN for real bytes of a real file, on a timeline of
// its own: a "fragment" is as many bytes as FRAGMENT_S seconds take at the
// bitrate under test, so a 480P file nobody has watched can stand in for 4K.
// What follows the player (docs/vod-routing.md, "The player"): one XHR per
// fragment, one video fragment at a time, handlers as properties, Range in a
// header, a sticky index into [baseUrl, ...backupUrl], its first-byte and total
// timeouts, three retries, and a buffer target.
(function (root) {
  "use strict";
  const FRAGMENT_S = 5;
  const now = () => performance.now();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function createPlayer(opts) {
    const bytesPerS = opts.bitrate / 8;
    const fragBytes = Math.round(bytesPerS * FRAGMENT_S);
    const video = document.querySelector("video");
    const st = {
      frags: [], done: new Set(), pos: 0, playing: false, waiting: true, startedAt: now(),
      last: now(), stalls: 0, stallMs: 0, stallFrom: null, bytes: 0, log: [], stop: false, epoch: 0
    };
    const urls = opts.urls;
    let urlIndex = 0;

    // Whole fragments only, as the player appends them. A loader that delivers a
    // fragment in order as it arrives may report how far it got (`partial`), and
    // half a second of that is enough to play from.
    const aheadEnd = () => {
      let i = Math.floor(st.pos / FRAGMENT_S);
      while (st.done.has(i)) { i += 1; }
      const part = st.partial && st.partial.index === i ? st.partial.bytes / bytesPerS : 0;
      return i * FRAGMENT_S + (part >= 0.5 ? part : 0);
    };
    const ahead = () => Math.max(0, aheadEnd() - st.pos);

    // The extension's engine reads the page's <video>; it gets this timeline.
    Object.defineProperty(video, "currentTime", { get: () => st.pos });
    Object.defineProperty(video, "buffered", { get: () => {
      const end = aheadEnd();
      return end > st.pos ? { length: 1, start: () => Math.floor(st.pos / FRAGMENT_S) * FRAGMENT_S, end: () => end } : { length: 0 };
    } });

    const clock = setInterval(() => {
      const t = now();
      const dt = (t - st.last) / 1000;
      st.last = t;
      const a = ahead();
      if (st.playing && !st.waiting) {
        if (a <= dt) {
          st.pos += a; st.waiting = true; st.stalls += 1; st.stallFrom = t;
          video.dispatchEvent(new Event("waiting"));
        } else { st.pos += dt; }
      } else if (st.waiting && a > 0) {
        if (st.stallFrom !== null) { st.stallMs += t - st.stallFrom; st.stallFrom = null; }
        st.waiting = false; st.playing = true;
        video.dispatchEvent(new Event("playing"));
      }
    }, 20);

    // One fragment the way the player's loader does it.
    function xhrFragment(index, epoch) {
      const start = opts.base + index * fragBytes;
      const end = start + fragBytes - 1;
      let retry = 0;
      return new Promise((resolve) => {
        function attempt() {
          if (st.stop || epoch !== st.epoch) { return resolve(false); }
          const xhr = new XMLHttpRequest();
          const t0 = now();
          let ended = false;
          let gotByte = false;
          let settled = false;
          const bufMs = ahead() * 1000;
          const url = urls[urlIndex % urls.length];
          xhr.open("GET", url, true);
          xhr.responseType = "arraybuffer";
          xhr.setRequestHeader("Range", "bytes=" + start + "-" + end);
          xhr.timeout = Math.max(5000, bufMs > 0 ? Math.min(10000 + 3000 * retry, 0.6 * bufMs) : 10000 + 3000 * retry);
          const firstByte = setTimeout(() => { if (!gotByte && !ended) { failed("first-byte"); xhr.onabort = xhr.onloadend = null; xhr.abort(); } },
            Math.max(2000, bufMs > 0 ? Math.min(2050 + 1000 * retry, 0.2 * bufMs) : 2050 + 1000 * retry));
          function failed(why) {
            if (settled) { return; }
            settled = true; clearTimeout(firstByte);
            st.log.push({ i: index, at: Math.round(t0 - st.startedAt), why, ms: Math.round(now() - t0), url: urlIndex % urls.length });
            urlIndex += 1;
            if (retry < 3) { retry += 1; attempt(); } else { retry = 0; setTimeout(attempt, 1000); }
          }
          xhr.onprogress = (e) => { if (e.loaded > 0) { gotByte = true; } };
          xhr.ontimeout = () => { ended = true; };
          xhr.onerror = () => { ended = true; };
          xhr.onabort = () => { ended = true; settled = true; clearTimeout(firstByte); resolve(false); };
          xhr.onloadend = () => {
            ended = true;
            if (settled) { return; }
            if ((xhr.status === 206 || xhr.status === 200) && xhr.response && xhr.response.byteLength === fragBytes) {
              settled = true; clearTimeout(firstByte);
              st.log.push({ i: index, at: Math.round(t0 - st.startedAt), ms: Math.round(now() - t0), mbps: +(fragBytes * 8 / 1000 / (now() - t0)).toFixed(1), host: host(xhr.responseURL) });
              st.bytes += fragBytes; resolve(true);
            } else { failed("status " + xhr.status); }
          };
          st.current = xhr;
          xhr.send();
        }
        attempt();
      });
    }

    // The same through fetch(), as Bilibili's cdn_fetch experiment does it in
    // group 2: its own abort signal, the same timeouts, and any rejection
    // brings a retry on the next URL.
    function fetchFragment(index, epoch) {
      const start = opts.base + index * fragBytes;
      const end = start + fragBytes - 1;
      return new Promise((resolve) => {
        async function attempt(retry) {
          if (st.stop || epoch !== st.epoch) { return resolve(false); }
          const ctl = new AbortController();
          const t0 = now();
          const bufMs = ahead() * 1000;
          let why = "";
          const end_ = (reason) => () => { why = reason; ctl.abort(); };
          const total = setTimeout(end_("timeout"), Math.max(5000, bufMs > 0 ? Math.min(10000 + 3000 * retry, 0.6 * bufMs) : 10000 + 3000 * retry));
          const first = setTimeout(end_("first-byte"), Math.max(2000, bufMs > 0 ? Math.min(2050 + 1000 * retry, 0.2 * bufMs) : 2050 + 1000 * retry));
          st.current = { abort: end_("dropped") };
          try {
            const r = await fetch(urls[urlIndex % urls.length], { method: "GET", headers: new Headers({ Range: "bytes=" + start + "-" + end }), credentials: "same-origin", signal: ctl.signal });
            clearTimeout(first);
            let bytes = 0;
            const reader = r.body.getReader();
            for (let c = await reader.read(); !c.done; c = await reader.read()) { bytes += c.value.length; }
            if (r.status !== 206 || bytes !== fragBytes) { throw new Error("status " + r.status + ", " + bytes + " bytes"); }
            clearTimeout(total);
            st.log.push({ i: index, at: Math.round(t0 - st.startedAt), ms: Math.round(now() - t0), mbps: +(fragBytes * 8 / 1000 / (now() - t0)).toFixed(1), host: host(r.url) });
            st.bytes += fragBytes; resolve(true);
          } catch (e) {
            clearTimeout(first); clearTimeout(total);
            if (why === "dropped") { return resolve(false); }
            st.log.push({ i: index, at: Math.round(t0 - st.startedAt), why: why || String(e && e.message || e), ms: Math.round(now() - t0), url: urlIndex % urls.length });
            urlIndex += 1;
            if (retry < 3) { attempt(retry + 1); } else { setTimeout(() => attempt(0), 1000); }
          }
        }
        attempt(0);
      });
    }

    async function fill(epoch) {
      let i = Math.floor(st.pos / FRAGMENT_S);
      let arrived = 0;
      const running = new Map();
      while (!st.stop && epoch === st.epoch) {
        while (st.done.has(i)) { i += 1; }
        // The player loads one fragment at a time; a custom loader may ask for a window.
        const width = opts.loader && arrived ? (opts.window || 1) : 1;
        for (let k = 0; k < width; k += 1) {
          const j = i + k;
          if (st.done.has(j) || running.has(j) || j * FRAGMENT_S - st.pos >= opts.bufferTarget) { continue; }
          const t0 = now();
          const job = opts.loader
            ? opts.loader({ start: opts.base + j * fragBytes, end: opts.base + (j + 1) * fragBytes - 1, index: j, offset: k, first: !arrived,
              onOrdered: (n) => { if (epoch === st.epoch) { st.partial = { index: j, bytes: n }; } },
              deadlineAt: () => now() + Math.max(0, j * FRAGMENT_S - st.pos) * 1000, ahead, signal: st.abort.signal })
              .then((n) => { st.bytes += n || fragBytes; st.log.push({ i: j, at: Math.round(t0 - st.startedAt), ms: Math.round(now() - t0), mbps: +(fragBytes * 8 / 1000 / (now() - t0)).toFixed(1) }); return true; },
                (e) => { if (epoch === st.epoch && !st.stop) { st.log.push({ i: j, why: String(e && e.message || e), ms: Math.round(now() - t0) }); } return false; })
            : (opts.fetch ? fetchFragment : xhrFragment)(j, epoch);
          running.set(j, job.then((ok) => { running.delete(j); if (ok && epoch === st.epoch) { st.done.add(j); arrived += 1; } }));
        }
        if (running.size) { await Promise.race(running.values()); } else { await sleep(50); }
      }
    }

    function host(u) { try { return new URL(u).host; } catch (_) { return ""; } }

    const player = {
      st, ahead, fragBytes,
      play() { st.abort = new AbortController(); fill(st.epoch); },
      // Resolves with the ms until playback runs again, or null after limitMs.
      async untilPlaying(limitMs) {
        const t0 = now();
        while (now() - t0 < limitMs) { if (st.playing && !st.waiting) { return Math.round(now() - t0); } await sleep(10); }
        return null;
      },
      async untilAhead(seconds, limitMs) {
        const t0 = now();
        while (now() - t0 < limitMs) { if (ahead() >= seconds) { return Math.round(now() - t0); } await sleep(20); }
        return null;
      },
      seek(to) {
        st.epoch += 1; st.pos = to; st.waiting = true; st.stallFrom = null;
        st.abort.abort(); if (st.current) { try { st.current.abort(); } catch (_) {} }
        st.abort = new AbortController();
        fill(st.epoch);
      },
      stop() { st.stop = true; st.epoch += 1; clearInterval(clock); st.abort.abort(); if (st.current) { try { st.current.abort(); } catch (_) {} } }
    };
    return player;
  }
  root.VPlayer = { createPlayer, FRAGMENT_S };
})(window);
