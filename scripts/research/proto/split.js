// Prototype, part 3: help for a large fragment one line can't deliver in time.
//
// A fragment starts as one request to the host the player asked for, exactly
// as without this. If it isn't going to arrive in time, other lanes take 1 MB
// pieces off its far end while the first request keeps going from the front;
// when it reaches a piece somebody else has, it stops. Nothing received is
// thrown away. The next fragment starts with as many lanes as the last one
// needed, and drops back once fewer will do, so a popular video never sees a
// second request. The player gets its bytes from the XHR it sent, which is
// answered from the assembled buffer.
//
// Load after the build. window.__baNativeFetch must hold the page's own fetch.
(function (root) {
  "use strict";
  const MB = 1024 * 1024;
  const MIN_FRAGMENT = 1 * MB;      // smaller ones are left alone
  const NO_BYTE_MS = 400;           // a warm edge answers in 30-150 ms
  const JUDGE_MS = 500;             // how long a transfer runs before its rate counts
  const TICK_MS = 100;
  const WIDTHS = [1, 4, 8];         // lanes: alone, then help, then more help
  const STEP_MS = 1200;             // let new lanes get going before adding more
  const DEAD_MS = 8000;             // nothing from any lane for this long: give up
  const HELPERS = ["mirrorali", "mirror14b", "mirrorbos", "mirror08c"].map((h) => "upos-sz-" + h + ".bilivideo.com");
  const nativeFetch = root.__baNativeFetch || root.fetch;
  const reps = {};                  // file name -> { bandwidth, urls by host, issued }
  const hosts = {};                 // host -> { bps, fails }
  const state = { level: 0, fragments: 0, helped: 0, steps: [] };
  root.__baSplit = state;

  const now = () => performance.now();
  const fileKey = (u) => { try { return new URL(u).pathname.split("/").pop(); } catch (_) { return ""; } };
  const hostOf = (u) => new URL(u).host;

  // ---- which URLs reach a file ----------------------------------------------
  function learn(payload) {
    const dash = payload && ((payload.data && (payload.data.dash || (payload.data.video_info || {}).dash)) || (payload.result && ((payload.result.video_info || {}).dash || payload.result.dash)));
    (dash && dash.video || []).forEach((v) => {
      const urls = [v.baseUrl || v.base_url].concat(v.backupUrl || v.backup_url || []);
      const upos = urls.find((u) => /^https:\/\/upos-[a-z0-9-]+\.bilivideo\.com\//.test(u));
      reps[fileKey(urls[0])] = { bandwidth: v.bandwidth, issued: urls, upos };
    });
  }
  const parse = JSON.parse;
  JSON.parse = function () { const v = parse.apply(this, arguments); try { if (v && typeof v === "object") { learn(v); } } catch (_) {} return v; };
  function lanesFor(url, rep) {
    const swap = (h) => { const u = new URL(rep.upos); u.host = h; return u.toString(); };
    const fine = (u) => !(hosts[hostOf(u)] && hosts[hostOf(u)].fails >= 2);
    const speed = (u) => (hosts[hostOf(u)] || {}).bps || 0;
    const help = (rep.upos ? HELPERS.map(swap) : []).concat(rep.issued.filter((u) => hostOf(u) !== hostOf(url)))
      .filter((u, i, all) => hostOf(u) !== hostOf(url) && fine(u) && all.findIndex((x) => hostOf(x) === hostOf(u)) === i)
      .sort((a, b) => speed(b) - speed(a));
    // Two requests to a host keep its connection busy between pieces. On an
    // HTTP/1.1 host such as Akamai they are two connections.
    const order = [url, help[0], help[1], url, help[2], help[0], help[1], url].filter(Boolean);
    return order;
  }

  // ---- one fragment -----------------------------------------------------------
  function fetchFragment(url, start, end, rep, ahead, onBytes) {
    const total = end - start + 1;
    const size = Math.max(256 * 1024, Math.min(MB, Math.ceil(total / 12)));
    const pieces = [];
    for (let a = 0; a < total; a += size) { pieces.push({ a, b: Math.min(total, a + size), got: 0, by: 0, done: false, runs: [] }); }
    const buf = new Uint8Array(total);
    const lanes = lanesFor(url, rep);
    const t0 = now();
    const durationMs = total * 8000 / rep.bandwidth;
    let received = 0;
    let left = pieces.length;
    let firstAt = 0;
    let lastAt = t0;
    let level = state.level;
    let stepAt = t0;
    let started = 0;
    let over = false;
    const samples = [];
    const running = new Set();
    let resolveAll;
    let rejectAll;
    const promise = new Promise((res, rej) => { resolveAll = res; rejectAll = rej; });
    // In time means before the buffer is half gone, and always faster than it plays.
    const budgetMs = () => Math.max(1500, Math.min(ahead() * 500, durationMs * 0.7));

    function finish(err) {
      if (over) { return; }
      over = true;
      clearInterval(timer);
      running.forEach((c) => c.abort());
      if (err) { rejectAll(err); return; }
      const ms = now() - t0;
      state.fragments += 1;
      if (level > 0) { state.helped += 1; }
      // One step back when this went at under half the budget with buffer in hand.
      state.level = level > 0 && ms < budgetMs() / 2 && ahead() > 15 ? level - 1 : level;
      resolveAll({ buffer: buf.buffer, ms, level, startLevel: started });
    }
    function complete(p) {
      if (p.done) { return; }
      p.done = true; left -= 1;
      p.runs.forEach((c) => c.abort());
      if (!left) { finish(); }
    }
    // Streams [from, to) into the buffer. step(at) runs after each chunk with
    // the position reached and returns false to stop there.
    async function stream(u, from, to, ctl, step) {
      const asked = now();
      let at = from;
      const r = await nativeFetch.call(root, u, { mode: "cors", credentials: "omit", cache: "no-store", signal: ctl.signal, headers: { Range: "bytes=" + (start + from) + "-" + (start + to - 1) } });
      if (r.status !== 206) { throw new Error("status " + r.status); }
      const reader = r.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) { break; }
        const part = at + value.length > to ? value.subarray(0, to - at) : value;
        buf.set(part, at);
        at += part.length;
        lastAt = now();
        if (!firstAt) { firstAt = lastAt; }
        if (!step(at, part.length)) { reader.cancel().catch(() => {}); ctl.abort(); break; }
      }
      const h = hosts[hostOf(u)] = hosts[hostOf(u)] || { bps: 0, fails: 0 };
      h.fails = 0;
      if (at - from > 200 * 1024) { const bps = (at - from) * 8000 / (now() - asked); h.bps = h.bps ? h.bps * 0.6 + bps * 0.4 : bps; }
      return at;
    }
    const count = (n) => { received += n; onBytes(received, total); };
    // Progress inside a piece counts once, whoever brings it.
    const advance = (p, at) => { const got = at - p.a; if (got > p.got) { count(got - p.got); p.got = got; } if (at >= p.b) { complete(p); } };

    async function alone(u) {
      const ctl = new AbortController(); running.add(ctl);
      let i = 0;
      pieces[0].by = 1; pieces[0].runs.push(ctl);
      try {
        await stream(u, 0, total, ctl, (at) => {
          for (;;) {
            const p = pieces[i];
            advance(p, Math.min(at, p.b));
            if (at < p.b) { return !over && !(p.done); }
            i += 1;
            if (i >= pieces.length) { return false; }
            if (pieces[i].by) { return false; }     // somebody else has the rest
            pieces[i].by = 1; pieces[i].runs.push({ abort() {} });
          }
        });
      } catch (e) { if (!over && !ctl.signal.aborted) { fail(u); } }
      running.delete(ctl);
      if (pieces[i] && !pieces[i].done) { pieces[i].by = Math.max(0, pieces[i].by - 1); }
      if (!over) { lane(u); }
    }
    function fail(u) { const h = hosts[hostOf(u)] = hosts[hostOf(u)] || { bps: 0, fails: 0 }; h.fails += 1; h.bps *= 0.5; }

    async function lane(u) {
      while (!over) {
        const h = hosts[hostOf(u)];
        if (h && h.fails >= 2 && u !== url) { return; }
        // From the far end, away from the first request. With nothing left to
        // take, a second copy of whatever is furthest from done, from where it is.
        let p = null;
        for (let k = pieces.length - 1; k >= 0 && !p; k -= 1) { if (!pieces[k].by && !pieces[k].done) { p = pieces[k]; } }
        if (!p) { p = pieces.filter((x) => !x.done && x.by < 2).sort((x, y) => (y.b - y.a - y.got) - (x.b - x.a - x.got))[0]; }
        if (!p) { await new Promise((r) => setTimeout(r, 50)); continue; }
        p.by += 1;
        const ctl = new AbortController(); running.add(ctl); p.runs.push(ctl);
        try { await stream(u, p.a + p.got, p.b, ctl, (at) => { advance(p, at); return !over && !p.done; }); }
        catch (e) { if (!over && !p.done) { fail(u); await new Promise((r) => setTimeout(r, 100)); } }
        running.delete(ctl);
        p.by -= 1;
      }
    }
    function widen(to) { while (started < Math.min(to, lanes.length)) { const u = lanes[started]; started += 1; lane(u); } }

    const timer = setInterval(() => {
      const t = now();
      samples.push([t, received]);
      if (samples.length > 11) { samples.shift(); }
      if (t - lastAt > DEAD_MS) { finish(new Error("no data")); return; }
      if (level >= WIDTHS.length - 1 || t - stepAt < (level === 0 ? 0 : STEP_MS)) { return; }
      let why = null;
      if (!firstAt) { if (t - t0 >= NO_BYTE_MS && level === 0) { why = "no first byte"; } }
      else if (t - firstAt >= JUDGE_MS) {
        const s = samples[0];
        const bps = (received - s[1]) * 8000 / Math.max(1, t - s[0]);
        const eta = t - t0 + (bps > 0 ? (total - received) * 8000 / bps : Infinity);
        if (eta > budgetMs()) { why = Math.round(bps / 1e6) + " Mbps, " + Math.round(Math.min(eta, 99999)) + " ms against " + Math.round(budgetMs()); }
      }
      if (why) { level += 1; stepAt = t; state.steps.push([Math.round(t), level, why]); if (state.steps.length > 50) { state.steps.shift(); } widen(WIDTHS[level]); }
    }, TICK_MS);

    if (level === 0) { started = 1; alone(url); } else { widen(WIDTHS[level]); }
    return { promise, abort() { finish(new Error("aborted")); } };
  }

  // ---- the player's XHR ---------------------------------------------------------
  const P = root.XMLHttpRequest.prototype;
  const open = P.open;
  const send = P.send;
  const setRequestHeader = P.setRequestHeader;
  P.open = function (m, u) { this.__split = { url: String((u && u.href) || u), range: null }; return open.apply(this, arguments); };
  P.setRequestHeader = function (k, v) { if (this.__split && /^range$/i.test(k)) { this.__split.range = /(\d+)-(\d+)/.exec(v); } return setRequestHeader.apply(this, arguments); };
  P.send = function () {
    const xhr = this;
    const meta = xhr.__split;
    const rep = meta && meta.range ? reps[fileKey(meta.url)] : null;
    const start = rep ? +meta.range[1] : 0;
    const end = rep ? +meta.range[2] : -1;
    if (!rep || !(rep.bandwidth > 0) || end - start + 1 < MIN_FRAGMENT || xhr.responseType !== "arraybuffer") { return send.apply(this, arguments); }
    const total = end - start + 1;
    const view = { readyState: 1, status: 0, response: null, responseURL: "" };
    const headers = { "content-length": String(total), "content-type": "video/mp4", "content-range": "bytes " + start + "-" + end + "/*" };
    Object.keys(view).forEach((k) => Object.defineProperty(xhr, k, { configurable: true, get: () => view[k] }));
    xhr.getResponseHeader = (k) => headers[String(k).toLowerCase()] || null;
    xhr.getAllResponseHeaders = () => Object.keys(headers).map((k) => k + ": " + headers[k]).join("\r\n") + "\r\n";
    const fire = (type, loaded) => xhr.dispatchEvent(new ProgressEvent(type, { lengthComputable: true, loaded: loaded || 0, total }));
    const ready = (n) => { view.readyState = n; xhr.dispatchEvent(new Event("readystatechange")); };
    const video = document.querySelector("video");
    const ahead = () => {
      if (!video) { return 0; }
      for (let i = 0; i < video.buffered.length; i += 1) { if (video.buffered.start(i) <= video.currentTime + 0.3 && video.buffered.end(i) > video.currentTime) { return video.buffered.end(i) - video.currentTime; } }
      return 0;
    };
    let settled = false;
    let loaded = 0;
    let told = 0;
    const job = fetchFragment(meta.url, start, end, rep, ahead, (n) => {
      if (settled) { return; }
      loaded = n;
      if (view.readyState < 3) { view.status = 206; view.responseURL = meta.url; ready(2); ready(3); }
      if (now() - told > 50) { told = now(); fire("progress", n); }
    });
    xhr.abort = () => { if (settled) { return; } settled = true; job.abort(); view.status = 0; view.readyState = 4; fire("abort"); fire("loadend"); view.readyState = 0; };
    fire("loadstart");
    job.promise.then((r) => {
      if (settled) { return; }
      settled = true;
      fire("progress", total);
      view.response = r.buffer;
      ready(4); fire("load", total); fire("loadend", total);
    }, () => {
      if (settled) { return; }
      settled = true;
      view.status = 0; ready(4); fire("timeout"); fire("loadend", loaded);
    });
  };
  try { if (root.__playinfo__) { learn(root.__playinfo__); } } catch (_) {}
  root.addEventListener("DOMContentLoaded", () => { try { learn(root.__playinfo__); } catch (_) {} });
})(window);
