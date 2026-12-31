const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// End-to-end behavior of the VOD routing engine inside the page script, with
// a fake clock, an XHR that behaves like the player's XHRLoader (handlers as
// properties, a retry on the next URL when it times out), a fetch for races,
// and a <video> with a buffer. docs/vod-routing.md describes the rules.

const COSOV = "upos-sz-mirrorcosov.bilivideo.com";
const AKAM = "upos-hz-mirrorakam.akamaized.net";
const ALI = "upos-sz-mirrorali.bilivideo.com";
const BOS = "upos-sz-mirrorbos.bilivideo.com";
const HW = "upos-sz-mirrorhw.bilivideo.com";
const FILE = "/upgcxcode/05/16/42231991605/42231991605-1-30102.m4s";
const AUDIO = "/upgcxcode/05/16/42231991605/42231991605-1-30280.m4s";
const cosovUrl = (p) => "https://" + COSOV + p + "?os=cosovbv&upsig=aa&mid=12345&buvid=DEV";
const akamUrl = (p) => "https://" + AKAM + p + "?os=akam&hdnts=bb&mid=12345";
const MB = 1000000;

function playurl() {
  return {
    code: 0,
    data: {
      quality: 112,
      dash: {
        video: [{ id: 112, bandwidth: 3750000, codecs: "hvc1.1.6.L150.90", baseUrl: cosovUrl(FILE), backupUrl: [akamUrl(FILE)] }],
        audio: [{ id: 30280, bandwidth: 320000, codecs: "mp4a.40.2", baseUrl: cosovUrl(AUDIO), backupUrl: [akamUrl(AUDIO)] }]
      }
    }
  };
}

function loadEngine(opts) {
  const o = opts || {};
  const src = ["../src/core/rewrite.js", "../src/core/routing.js", "../src/core/themes.js", "../src/page/bili-accelerator.page.js"]
    .map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
  let now = 1000;
  let seq = 1;
  const timers = [];
  const setTimeoutF = (cb, ms) => { const id = seq++; timers.push({ id, cb, at: now + (ms || 0), every: 0 }); return id; };
  const setIntervalF = (cb, ms) => { const id = seq++; timers.push({ id, cb, at: now + ms, every: ms }); return id; };
  const clearF = (id) => { const i = timers.findIndex((t) => t.id === id); if (i !== -1) timers.splice(i, 1); };

  const xhrs = [];
  class FakeXHR {
    constructor() {
      this.readyState = 0;
      this.status = 0;
      this.listeners = {};
      this.headers = {};
      this.timeout = 0;
      xhrs.push(this);
    }
    open(method, url) { this.method = method; this.url = String(url); this.readyState = 1; }
    setRequestHeader(k, v) { this.headers[String(k).toLowerCase()] = v; }
    send() { this.sentAt = now; }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    getResponseHeader() { return "video/mp4"; }
    emit(type, loaded) {
      const ev = { type, loaded: loaded || 0 };
      (this.listeners[type] || []).slice().forEach((fn) => fn.call(this, ev));
      const handler = this["on" + type];
      if (typeof handler === "function") handler.call(this, ev);
    }
    progress(loaded) { this.readyState = 3; this.emit("progress", loaded); }
    finish(status, loaded) { this.readyState = 4; this.status = status; this.emit("load", loaded); this.emit("loadend", loaded); }
    fail() { this.readyState = 4; this.status = 0; this.emit("error", 0); this.emit("loadend", 0); }
    abort() {
      this.nativeAborts = (this.nativeAborts || 0) + 1;
      this.readyState = 4;
      this.status = 0;
      this.emit("abort", 0);
      this.emit("loadend", 0);
      this.readyState = 0;
    }
  }

  // Resource Timing as the browsers report cross-origin media: when a request
  // started and ended, no sizes. `timing: "none"` is a browser without it.
  let observer = null;
  class FakeObserver {
    constructor(cb) { this.cb = cb; this.queue = []; observer = this; }
    observe() {}
    takeRecords() { return this.queue.splice(0); }
  }
  function reportTiming(entry) {
    if (!observer) return;
    observer.queue.push(entry);
    setTimeoutF(() => { const list = observer.takeRecords(); if (list.length) observer.cb({ getEntries: () => list }); }, 2);
  }

  // One fragment fetched by the player, told from a race by its Headers object.
  const plays = [];
  function playerFetch(url, init) {
    const play = { url, host: new URL(url).host, range: init.headers.get("range"), init, startedAt: now, bodyReads: 0, aborted: false };
    let failFetch, failRead, endRead;
    const timing = (status) => ({ name: url, startTime: play.startedAt + 1, responseEnd: now, responseStatus: status });
    play.promise = new Promise((resolve, reject) => {
      failFetch = reject;
      play.answer = (status, size) => {
        const response = {
          status,
          headers: { get: (k) => (/^content-length$/i.test(k) ? String(size) : "video/mp4") },
          get body() {
            play.bodyReads += 1;
            return { getReader: () => ({ read: () => new Promise((ok, no) => { endRead = ok; failRead = no; }) }) };
          }
        };
        play.response = response;
        resolve(response);
      };
    });
    play.finish = () => { reportTiming(timing(206)); endRead({ done: true }); };
    // A connection that breaks mid-body: Chromium reports it like any other
    // response, WebKit not at all.
    play.breakOff = (engine) => { if (engine === "chromium") reportTiming(timing(206)); failRead(new TypeError("network error")); };
    init.signal.addEventListener("abort", () => {
      play.aborted = true;
      reportTiming(timing(0));
      const error = new Error("aborted");
      failFetch(error);
      if (failRead) failRead(error);
    });
    plays.push(play);
    return play.promise;
  }

  // A race answered over time: [ms since the request, bytes received so far].
  function curveFetch(curve, wanted, call) {
    let sent = 0;
    let step = 0;
    let stop = null;
    call.init.signal.addEventListener("abort", () => { call.aborted = true; if (stop) stop(new Error("aborted")); });
    const startedAt = now;
    const read = () => new Promise((resolve, reject) => {
      stop = reject;
      if (sent >= wanted) { resolve({ done: true }); return; }
      const point = curve[step];
      if (!point) { return; }   // nothing more ever comes
      step += 1;
      setTimeoutF(() => {
        const upTo = Math.min(wanted, point[1]);
        const value = { length: upTo - sent };
        sent = upTo;
        resolve({ done: false, value });
      }, Math.max(0, startedAt + point[0] - now));
    });
    return Promise.resolve({ status: 206, headers: { get: () => "video/mp4" }, body: { getReader: () => ({ read, cancel() {} }) } });
  }

  const fetches = [];
  const race = o.race || {};
  function fakeFetch(url, init) {
    if (init && init.headers instanceof Headers) {
      return playerFetch(String(url), init);
    }
    if (o.playview && String(url).includes("/ogv/player/playview")) {
      return Promise.resolve(new Response(JSON.stringify(o.playview), {
        headers: { "content-type": "application/json; charset=utf-8" }
      }));
    }
    const host = new URL(url).host;
    const spec = race[host] || { ms: 3500, status: 206 };
    const range = /bytes=(\d+)-(\d+)/.exec((init && init.headers && init.headers.Range) || "");
    const bytes = range ? Number(range[2]) - Number(range[1]) + 1 : 0;
    const call = { url, host, init, aborted: false };
    fetches.push(call);
    if (spec.curve) {
      return curveFetch(spec.curve, bytes, call);
    }
    return new Promise((resolve, reject) => {
      const id = setTimeoutF(() => {
        let sent = false;
        resolve({
          status: spec.status,
          headers: { get: () => "video/mp4" },
          body: {
            getReader: () => ({
              read: () => Promise.resolve(sent ? { done: true } : (sent = true, { done: false, value: new Uint8Array(spec.status === 206 ? bytes : 200) })),
              cancel() {}
            })
          }
        });
      }, spec.ms);
      if (init && init.signal) {
        init.signal.addEventListener("abort", () => { call.aborted = true; clearF(id); reject(new Error("aborted")); });
      }
    });
  }

  const videoListeners = {};
  const video = {
    paused: false,
    ended: false,
    readyState: 1,
    currentTime: 0,
    ahead: 0,
    get buffered() {
      const v = this;
      return { length: v.ahead > 0 ? 1 : 0, start: () => v.currentTime, end: () => v.currentTime + v.ahead };
    },
    addEventListener(type, fn) { videoListeners[type] = fn; },
    dispatch(type) { if (videoListeners[type]) videoListeners[type](); }
  };
  const docListeners = {};
  const store = new Map(Object.entries(o.storage || {}));
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    key: (i) => Array.from(store.keys())[i] || null,
    get length() { return store.size; }
  };
  const pathName = o.path || "/video/BV1jNat6xESz/";
  const document = {
    readyState: "complete",
    hidden: false,
    documentElement: null,
    head: null,
    addEventListener(type, fn) { docListeners[type] = fn; },
    dispatch(type) { if (docListeners[type]) docListeners[type](); },
    getElementById: () => null,
    querySelector: (sel) => (sel === "video" ? video : null),
    createElement: () => ({})
  };
  // Exploration draws a random challenger one time in five; keep tests exact.
  const math = Object.create(Math);
  math.random = () => 0.99;
  const sandbox = {
    JSON: { parse: JSON.parse, stringify: JSON.stringify },
    URL, Date, WeakSet, Map, Headers, Response, Request, Promise, Intl, Uint8Array, AbortController,
    Math: math,
    performance: { now: () => now },
    XMLHttpRequest: FakeXHR,
    fetch: fakeFetch,
    navigator: { language: "en-US", clipboard: { writeText() {} } },
    console: { info() {}, warn() {}, error() {} },
    localStorage,
    location: { href: "https://www.bilibili.com" + pathName, pathname: pathName, hostname: "www.bilibili.com", reload() {} },
    document,
    setTimeout: setTimeoutF,
    clearTimeout: clearF,
    setInterval: setIntervalF,
    clearInterval: clearF
  };
  if (o.timing !== "none") {
    sandbox.PerformanceObserver = FakeObserver;
  }
  if (o.webAbTest) {
    sandbox.webAbTest = o.webAbTest;
  }
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  vm.runInNewContext(src, sandbox);
  if (o.config) {
    sandbox.BiliAccelerator.setConfig(o.config);
  }

  async function flush() {
    for (let i = 0; i < 8; i += 1) {
      await new Promise((r) => setImmediate(r));
    }
  }
  async function advance(ms) {
    const until = now + ms;
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      const t = timers[0];
      if (!t || t.at > until) break;
      now = t.at;
      if (t.every) {
        t.at += t.every;
      } else {
        timers.shift();
      }
      t.cb();
      await flush();
    }
    now = until;
    await flush();
  }

  // What the player's XHRLoader does for one fragment.
  function playerRequest(url, range, onTimeout) {
    const x = new sandbox.XMLHttpRequest();
    x.open("GET", url, true);
    x.responseType = "arraybuffer";
    x.setRequestHeader("Range", "bytes=" + range);
    x.withCredentials = false;
    x.onload = () => { x.loadCalls = (x.loadCalls || 0) + 1; };
    x.onloadend = () => { x.endCalls = (x.endCalls || 0) + 1; };
    x.onerror = () => {};
    x.timeout = 10000;
    x.ontimeout = () => { x.timeoutCalls = (x.timeoutCalls || 0) + 1; if (onTimeout) onTimeout(x); };
    x.onprogress = () => {};
    x.onabort = () => { x.abortHandlerCalls = (x.abortHandlerCalls || 0) + 1; };
    x.send();
    return x;
  }

  // What the player's fetch loader does for one fragment, from core.1193563c.js:
  // its own abort signal, the body read by nobody else, any rejection a network
  // error that brings a retry.
  function playerFetchRequest(url, range, onError) {
    const ctl = new AbortController();
    const load = { ctl, done: false };
    sandbox.fetch(url, {
      method: "GET", headers: new Headers({ Range: "bytes=" + range }), credentials: "same-origin", signal: ctl.signal
    }).then((r) => {
      load.response = r;
      return r.status === 206 ? r.body.getReader().read() : Promise.reject(new Error("status " + r.status));
    }).then(() => { load.done = true; }, (error) => { load.error = error; if (onError && !ctl.signal.aborted) onError(load); });
    load.play = plays[plays.length - 1];
    return load;
  }

  return {
    sandbox, api: sandbox.BiliAccelerator, xhrs, fetches, plays, video, document, store, advance, playerRequest,
    playerFetchRequest, reportTiming,
    parse: (payload) => sandbox.JSON.parse(JSON.stringify(payload))
  };
}

const hostOf = (u) => new URL(u).host;

// A fragment that answers in 100 ms and then trickles at ~1.1 Mbps, with an
// empty buffer: the cold-edge case from the field report.
async function slowStart(env, onTimeout) {
  const x = env.playerRequest(cosovUrl(FILE), "5000000-6499999", onTimeout);
  await env.advance(100);
  x.progress(10000);
  await env.advance(600);
  x.progress(95000);
  await env.advance(300);   // the 2000 ms tick sees it stuck and starts the race
  return x;
}

test("a video starts on Bilibili's assigned host, and nothing changes while it keeps up", async () => {
  const env = loadEngine();
  env.parse(playurl());
  const x = env.playerRequest(cosovUrl(FILE), "5000000-6499999");
  assert.equal(hostOf(x.url), COSOV, "the first request goes where the player sent it");
  await env.advance(40);
  x.progress(300000);
  await env.advance(100);
  x.finish(206, 1500000);
  env.video.ahead = 20;
  await env.advance(3000);
  assert.equal(env.fetches.length, 0, "no race");
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.assignedHost, COSOV);
  assert.equal(diag.session.activeHost, null);
  assert.equal(diag.status, "smooth");
  assert.ok(diag.session.hosts[COSOV].mbps > 50);
});

test("a slow first fragment races the same bytes, and the winner takes the rest of the video", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  let retry = null;
  const x = await slowStart(env, () => {
    // The loader's timeout path: next URL in its list, same range.
    retry = env.playerRequest(akamUrl(FILE), "5000000-6499999");
  });

  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI],
    "the player's own alternative, then a mainland mirror since nothing is known yet");
  env.fetches.forEach((f) => {
    assert.equal(f.init.headers.Range, "bytes=5000000-5786431", "the first 768 KB of the stuck fragment");
    assert.equal(f.init.credentials, "omit");
  });
  assert.equal(env.api.getDiagnostics().status, "testing");

  await env.advance(1000);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.activeHost, ALI);
  assert.equal(diag.counters.switches, 1);

  // The stuck request ended through the player's own timeout path.
  assert.equal(x.nativeAborts, 1);
  assert.equal(x.timeoutCalls, 1);
  assert.equal(x.endCalls, 1);
  assert.equal(x.abortHandlerCalls, undefined, "the player never saw an abort");
  assert.ok(retry, "the player retried the range");
  assert.equal(hostOf(retry.url), ALI, "and the retry went to the winner");
  assert.ok(retry.url.includes("os=cosovbv"), "through a swap of the UPOS-signed URL");
  assert.equal(diag.synthetic.used, 1);

  const audio = env.playerRequest(akamUrl(AUDIO), "0-40000");
  assert.equal(hostOf(audio.url), ALI, "audio follows the video");
});

// Three fragments at 40 Mbps from the assigned host, then a nearly empty
// buffer and a fragment that gets no first byte.
async function hangAfterKeepingUp(env, range, onTimeout) {
  let start = 0;
  for (let i = 0; i < 3; i += 1) {
    const x = env.playerRequest(cosovUrl(FILE), start + "-" + (start + 1499999));
    await env.advance(300);
    x.finish(206, 1500000);
    start += 1500000;
  }
  env.video.ahead = 1;
  const x = env.playerRequest(cosovUrl(FILE), range, onTimeout);
  await env.advance(1500);   // no first byte after a second: stuck, and a race starts
  return x;
}

test("one hung fragment on a host that keeps up is retried on the winner, and the video stays", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  let retry = null;
  const x = await hangAfterKeepingUp(env, "4500000-5999999", () => {
    retry = env.playerRequest(akamUrl(FILE), "4500000-5999999");
  });
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI]);
  await env.advance(1000);

  let diag = env.api.getDiagnostics();
  assert.equal(diag.counters.switches, 0, "0.9 s for 768 KB is no match for 40 Mbps");
  assert.equal(diag.session.races[0].switchTo, null);
  assert.equal(diag.session.races[0].retryOn, ALI);
  assert.equal(diag.session.races[0].stuckMbps, 0);
  assert.equal(x.timeoutCalls, 1, "the stuck request still ended through the player's timeout path");
  assert.equal(diag.synthetic.used, 1);
  assert.ok(retry, "the player retried the range");
  assert.equal(hostOf(retry.url), ALI, "on the winner, not the next URL in its own list");

  await env.advance(3100);
  const next = env.playerRequest(akamUrl(FILE), "6000000-7499999");
  assert.equal(hostOf(next.url), COSOV, "the player moved on to its backup URL; the video stays on its host");
  assert.ok(next.url.includes("os=cosovbv"), "through the URL Bilibili issued for it");
  diag = env.api.getDiagnostics();
  assert.equal(diag.session.activeHost, COSOV);
  assert.equal(diag.counters.switches, 0);
});

test("a second hang within the error window moves the video", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  await hangAfterKeepingUp(env, "4500000-5999999", () => env.playerRequest(akamUrl(FILE), "4500000-5999999"));
  await env.advance(1000);
  assert.equal(env.api.getDiagnostics().counters.switches, 0);

  await env.advance(3100);
  let retry = null;
  env.playerRequest(akamUrl(FILE), "6000000-7499999", () => {
    retry = env.playerRequest(akamUrl(FILE), "6000000-7499999");
  });
  await env.advance(1500);
  await env.advance(1000);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.counters.switches, 1, "the host hung twice in 30 s");
  assert.equal(diag.session.activeHost, ALI);
  assert.equal(diag.session.switches[0].trigger, "stuck");
  assert.equal(diag.session.switches[0].beforeMbps, 0, "with no credit for its earlier rate");
  assert.equal(hostOf(retry.url), ALI);
});

test("a race that outlasts the player's own timeout never times the request out twice", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 1800, status: 206 }, [AKAM]: { ms: 2500, status: 206 } } });
  env.parse(playurl());
  const x = await hangAfterKeepingUp(env, "4500000-5999999");
  await env.advance(550);
  // The player's no-first-byte deadline passes first: it aborts the request
  // (readyState ends at 0, not 4) and retries on the next URL in its list.
  x.abort();
  const own = env.playerRequest(akamUrl(FILE), "4500000-5999999");
  assert.equal(hostOf(own.url), AKAM);
  await env.advance(2000);

  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.races[0].retryOn, ALI, "the hang the player timed out is not an earlier failure");
  assert.equal(diag.counters.switches, 0);
  assert.equal(x.timeoutCalls, undefined, "no second timeout for a request the player already ended");
  assert.equal(diag.synthetic.used, 0);
  assert.equal(diag.session.activeHost, COSOV, "the video stays on its host");

  const next = env.playerRequest(akamUrl(FILE), "6000000-7499999");
  assert.equal(hostOf(next.url), COSOV);
  await env.advance(50);
  next.fail();
  const retry = env.playerRequest(akamUrl(FILE), "6000000-7499999");
  assert.equal(hostOf(retry.url), ALI, "a failure there retries on the race winner");

  // That was the host's second failure in 30 s, and no long cooldown stands in the way.
  await env.advance(4000);
  const after = env.api.getDiagnostics();
  assert.equal(after.counters.switches, 1);
  assert.equal(after.session.switches[0].trigger, "errors");
  assert.equal(after.session.activeHost, ALI);
});

test("Akamai is reached only through the URL Bilibili issued for it", async () => {
  const env = loadEngine({ race: { [AKAM]: { ms: 500, status: 206 }, [ALI]: { ms: 2500, status: 206 } } });
  env.parse(playurl());
  await slowStart(env);
  await env.advance(1000);
  assert.equal(env.api.getDiagnostics().session.activeHost, AKAM);
  const next = env.playerRequest(cosovUrl(FILE), "6500000-7999999");
  assert.equal(hostOf(next.url), AKAM);
  assert.ok(next.url.includes("hdnts=bb"), "Akamai's own token, not a swapped UPOS signature");
});

test("a race that finds nothing clearly faster changes nothing, and waits longer each time", async () => {
  const env = loadEngine({ race: { [AKAM]: { ms: 1500, status: 206 }, [ALI]: { ms: 1400, status: 206 } } });
  env.parse(playurl());
  env.video.ahead = 10;
  // Three 1.5 MB fragments at ~4.2 Mbps: under 1.2x the 3.75 Mbps stream.
  let start = 1000000;
  for (let i = 0; i < 3; i += 1) {
    const x = env.playerRequest(cosovUrl(FILE), start + "-" + (start + 1499999));
    await env.advance(2860);
    x.finish(206, 1500000);
    start += 1500000;
  }
  await env.advance(500);
  assert.equal(env.fetches.length, 2, "a shortfall race");
  assert.equal(env.fetches[0].init.headers.Range, "bytes=5500000-6286431", "the bytes after the last fragment");
  await env.advance(2000);
  let diag = env.api.getDiagnostics();
  assert.equal(diag.session.activeHost, null, "1.4 s for 768 KB is not 1.5x better than 4.2 Mbps");
  assert.equal(diag.session.races[0].switchTo, null);
  assert.equal(diag.status, "slow");

  await env.advance(10000);
  assert.equal(env.fetches.length, 2, "no second race inside the 15 s cooldown");
  await env.advance(6000);
  assert.equal(env.fetches.length, 4, "after it, two hosts not yet tried");
  assert.equal(env.fetches.slice(2).some((f) => f.host === AKAM || f.host === ALI), false,
    "the hosts that just lost rest for a minute");
  await env.advance(5000);
  assert.equal(env.api.getDiagnostics().session.activeHost, null, "3.5 s for 768 KB is no better either");
  await env.advance(20000);
  assert.equal(env.fetches.length, 4, "and the next wait is 30 s");
});

test("a failed request on the active host sends its retry to the runner-up", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  await slowStart(env);
  await env.advance(1000);
  assert.equal(env.api.getDiagnostics().session.activeHost, ALI);

  const x = env.playerRequest(cosovUrl(FILE), "6500000-7999999");
  assert.equal(hostOf(x.url), ALI);
  await env.advance(50);
  x.fail();
  const retry = env.playerRequest(akamUrl(FILE), "6500000-7999999");
  assert.equal(hostOf(retry.url), AKAM, "the runner-up of the last race, as issued");
  await env.advance(3100);
  const later = env.playerRequest(cosovUrl(FILE), "8000000-9499999");
  assert.equal(hostOf(later.url), ALI, "the active host is back once the moment passes");
});

test("a synthetic timeout that brings no retry turns them off for the page", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  await slowStart(env, () => {});   // a player that does not retry
  await env.advance(1000);
  assert.equal(env.api.getDiagnostics().synthetic.used, 1);
  await env.advance(3500);
  const synthetic = env.api.getDiagnostics().synthetic;
  assert.equal(synthetic.disabled, true);
  assert.equal(synthetic.noRetry, 1);
});

test("a retry is never ended early, so the player keeps its own retries", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 }, [BOS]: { ms: 700, status: 206 } } });
  env.parse(playurl());
  let retry = null;
  await slowStart(env, () => { retry = env.playerRequest(akamUrl(FILE), "5000000-6499999"); });
  await env.advance(1000);
  assert.equal(hostOf(retry.url), ALI);
  // The retry on the winner is slow too.
  await env.advance(100);
  retry.progress(10000);
  await env.advance(10500);   // past the 10 s backoff after the first switch
  retry.progress(60000);
  await env.advance(1000);
  await env.advance(1500);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.counters.switches, 2, "the engine still moves on");
  assert.equal(diag.synthetic.used, 1, "but only first attempts are ever ended early");
  assert.equal(retry.timeoutCalls, undefined);
});

// ---- heavy streams ---------------------------------------------------------

const MIB = 1024 * 1024;
function heavyPlayurl() {
  const p = playurl();
  p.data.dash.video[0].bandwidth = 20000000;
  return p;
}
// Akamai is near and steady at 17 Mbps; the mainland mirrors take over a second
// for the first megabyte and then carry 60 and 40.
const NEAR = { curve: [[300, MIB / 2], [500, MIB], [1000, 2 * MIB], [1500, 3 * MIB]] };
const FAR60 = { curve: [[1200, MIB], [1340, 2 * MIB], [1480, 3 * MIB]] };
const FAR40 = { curve: [[1300, MIB], [1510, 2 * MIB], [1720, 3 * MIB]] };
const HEAVY_RACE = { [AKAM]: NEAR, [ALI]: FAR40, [BOS]: FAR60 };
const HEAVY_RANGE = "5000000-16999999";   // 12 MB, five seconds of video

// The assigned host sends the fragment at 8 Mbps, less than half of what is
// needed, from a time when nothing is buffered.
async function heavyStart(env, onTimeout) {
  const x = env.playerRequest(cosovUrl(FILE), HEAVY_RANGE, onTimeout);
  for (let i = 1; i <= 10; i += 1) {
    await env.advance(100);
    x.progress(i * 100000);
  }
  return x;
}

test("a heavy stream goes to the host that holds the highest rate, not the one that finishes first", async () => {
  const env = loadEngine({ race: HEAVY_RACE });
  env.parse(heavyPlayurl());
  let retry = null;
  const x = await heavyStart(env, () => { retry = env.playerRequest(akamUrl(FILE), HEAVY_RANGE); });
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI, BOS], "three hosts");
  assert.equal(env.fetches[0].init.headers.Range, "bytes=5000000-" + (5000000 + 3 * MIB - 1), "3 MB each");
  await env.advance(1700);

  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.activeHost, BOS);
  assert.equal(diag.counters.switches, 1);
  assert.equal(x.timeoutCalls, 1);
  assert.equal(hostOf(retry.url), BOS);
  const seen = {};
  diag.session.races[0].contenders.forEach((c) => { seen[c.host] = c; });
  assert.equal(seen[AKAM].sustainedMbps, 16.8);
  assert.equal(seen[BOS].sustainedMbps, 59.9);
  assert.ok(seen[BOS].ms > 1400, "and the time it took is still in the report");

  await env.advance(2000);
  const saved = JSON.parse([...env.store].filter(([k]) => k.startsWith("biliAccelerator.hosts.v1"))[0][1]);
  assert.ok(saved.hosts[BOS].mbps > 55, "history gets the rate it held");
  assert.ok(saved.hosts[ALI].mbps > 35, "of the others as well: " + saved.hosts[ALI].mbps);
});

test("a heavy fragment that is nearly done is left to finish, within a limit", async () => {
  for (const finishes of [true, false]) {
    const env = loadEngine({ race: HEAVY_RACE });
    env.parse(heavyPlayurl());
    let retry = null;
    const x = await heavyStart(env, () => { retry = env.playerRequest(akamUrl(FILE), HEAVY_RANGE); });
    // 32 Mbps from here: at the decision under half of the 12 MB is left, 1.5 s
    // at that rate, against 1.9 s for all of it from the winner.
    for (let i = 1; i <= 24; i += 1) {
      await env.advance(100);
      x.progress(1000000 + i * 400000);
      if (env.api.getDiagnostics().counters.switches) break;
    }
    assert.equal(env.api.getDiagnostics().session.activeHost, BOS, "the video moves");
    assert.equal(x.timeoutCalls, undefined, "the fragment stays for now");
    if (finishes) {
      await env.advance(1600);
      x.finish(206, 12000000);
      await env.advance(5000);
      assert.equal(x.timeoutCalls, undefined);
      assert.equal(env.api.getDiagnostics().synthetic.used, 0);
      assert.equal(hostOf(env.playerRequest(akamUrl(FILE), "17000000-28999999").url), BOS);
    } else {
      await env.advance(2500);
      assert.equal(x.timeoutCalls, 1, "it stopped, and has had as long as starting again takes");
      assert.equal(hostOf(retry.url), BOS);
    }
  }
});

test("when the slow fragment finishes during a long race, the next one moves", async () => {
  const env = loadEngine({ race: HEAVY_RACE });
  env.parse(heavyPlayurl());
  // The host is fast enough until near the end of the fragment.
  const first = env.playerRequest(cosovUrl(FILE), HEAVY_RANGE);
  for (let i = 1; i <= 29; i += 1) {
    await env.advance(100);
    first.progress(i * 400000);   // 32 Mbps
  }
  assert.equal(env.fetches.length, 0, "fast enough");
  for (let i = 0; !env.fetches.length && i < 20; i += 1) {
    await env.advance(100);
    first.progress(11600000 + i * 10000);
  }
  assert.equal(env.fetches.length, 3, "then it nearly stops");
  await env.advance(300);
  first.finish(206, 12000000);
  let retry = null;
  const next = "17000000-28999999";
  const x = env.playerRequest(cosovUrl(FILE), next, () => { retry = env.playerRequest(akamUrl(FILE), next); });
  assert.equal(hostOf(x.url), COSOV, "the race isn't over");
  await env.advance(1500);
  assert.equal(env.api.getDiagnostics().session.activeHost, BOS);
  assert.equal(first.timeoutCalls, undefined);
  assert.equal(x.timeoutCalls, 1);
  assert.equal(hostOf(retry.url), BOS);
  await env.advance(4000);
  assert.deepEqual({ ...env.api.getDiagnostics().synthetic }, { used: 1, disabled: false, noRetry: 0 });
});

test("a host that gets up to speed during a long race keeps the video", async () => {
  const env = loadEngine({ race: HEAVY_RACE });
  env.parse(heavyPlayurl());
  const x = await heavyStart(env);
  assert.equal(env.fetches.length, 3);
  for (let i = 1; i <= 20; i += 1) {
    await env.advance(100);
    x.progress(1000000 + i * 540000);   // 43 Mbps
  }
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.races.length, 1);
  assert.equal(diag.counters.switches, 0, "60 Mbps is not 1.5 times 43");
  assert.equal(x.timeoutCalls, undefined);
});

test("a heavy fragment with no first byte gets the short race, and the switch is checked again soon", async () => {
  const env = loadEngine({ race: { [AKAM]: { ms: 400, status: 206 }, [ALI]: { ms: 1200, status: 206 } } });
  env.parse(heavyPlayurl());
  let retry = null;
  env.playerRequest(cosovUrl(FILE), HEAVY_RANGE, () => { retry = env.playerRequest(akamUrl(FILE), HEAVY_RANGE); });
  await env.advance(1500);
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI]);
  assert.equal(env.fetches[0].init.headers.Range, "bytes=5000000-5786431");
  assert.equal(env.api.getDiagnostics().session.activeHost, AKAM, "the first to answer takes it");
  // It turns out to hold 12 Mbps, short of what the stream needs.
  for (let i = 1; i <= 45; i += 1) {
    await env.advance(100);
    retry.progress(i * 150000);
  }
  assert.ok(env.fetches.length > 2, "the next race starts within 5 s, not after 10");
  assert.equal(env.fetches[2].init.headers.Range, "bytes=5000000-" + (5000000 + 3 * MIB - 1), "and is a long one");
});

test("a long race that runs out of time on a host that is delivering doesn't count as its failure", async () => {
  const slow = { curve: [[1000, MIB / 2], [2000, MIB], [3900, 2 * MIB]] };
  const env = loadEngine({ race: { [AKAM]: slow, [ALI]: slow, [BOS]: { curve: [] } } });
  env.parse(heavyPlayurl());
  await heavyStart(env);
  await env.advance(4500);
  const saved = JSON.parse([...env.store].filter(([k]) => k.startsWith("biliAccelerator.hosts.v1"))[0][1]);
  assert.equal(saved.hosts[ALI].lastFailAt, undefined);
  assert.ok(saved.hosts[ALI].mbps < 6);
  assert.ok(saved.hosts[BOS].lastFailAt > 0, "one that sent nothing does");
});

// A bangumi page fetches the next episode's playurl on an episode change and
// reads it with response.json(), so the engine's table for that episode comes
// from the fetch hook.
test("an episode a bangumi page changes to is raced like the one it opened on", async () => {
  const env = loadEngine({
    path: "/bangumi/play/ep416234",
    playview: { code: 0, data: { play_video_type: "whole", video_info: playurl().data } },
    race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } }
  });
  const response = await env.sandbox.fetch("//api.bilibili.com/ogv/player/playview?wts=1", { method: "POST", body: "{}" });
  await response.json();

  await slowStart(env);
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI]);
  await env.advance(1000);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.requiredMbps, 3.8);
  assert.equal(diag.session.activeHost, ALI);
});

// The bangumi page tests Widevine before it plays anything. Its drm-pre-detect
// script asks /ogv/player/pre/check/drm for a playurl, gets a fixed test clip
// back in an episode's shape, and reads the head of one video and one audio
// file of it. The answer holds video_info and nothing beside it.
const CLIP = "/upgcxcode/55/77/32091867755/32091867755-1-100001.m4s";
const CLIP_AUDIO = "/upgcxcode/55/77/32091867755/32091867755-1-100009.m4s";

function drmCheck(video, audio) {
  return { code: 0, message: "0", ttl: 1, data: { video_info: { quality: 16, drm_type: "widevine", drm_tech_type: 2, dash: {
    video: [{ id: 16, bandwidth: 22750, codecs: "avc1.64001E", base_url: cosovUrl(video || CLIP), backup_url: [akamUrl(video || CLIP)] }],
    audio: [{ id: 100009, bandwidth: 17593, codecs: "mp4a.40.2", base_url: cosovUrl(audio || CLIP_AUDIO), backup_url: [akamUrl(audio || CLIP_AUDIO)] }]
  } } } };
}

// The episode the page opened on, as it is inline in the page.
function episode() {
  return { code: 0, result: { arc: { aid: 331253392, cid: 42231991605 }, play_video_type: "whole", video_info: playurl().data } };
}

test("the DRM check's reads of its test clip leave the episode as the page's video", async () => {
  const env = loadEngine({ path: "/bangumi/play/ep416234" });
  env.parse(episode());
  const x = env.playerRequest(cosovUrl(FILE), "1265-1500000");
  await env.advance(300);
  x.finish(206, 1498736);
  const before = env.api.getDiagnostics().session;

  env.parse(drmCheck());
  const video = env.playerRequest(cosovUrl(CLIP), "0-4601");
  const audio = env.playerRequest(akamUrl(CLIP_AUDIO), "0-4497");
  assert.equal(hostOf(video.url), COSOV, "the check's requests go where it sent them");
  assert.equal(hostOf(audio.url), AKAM);
  assert.deepEqual(env.api.getDiagnostics().session, before, "with the reads in flight");
  await env.advance(60);
  video.finish(206, 4602);
  audio.finish(206, 4498);
  assert.deepEqual(env.api.getDiagnostics().session, before, "and after them");
  assert.deepEqual(Object.keys(before.issued), ["video 112 hvc1", "audio 30280 mp4a"]);
  assert.deepEqual(Object.keys(before.hosts), [COSOV], "the read sent to Akamai is nobody's measurement");
});

// A season the viewer can't play still runs the check, and nothing follows it.
test("on a page with nothing to play, the DRM check's test clip is not a video", async () => {
  const env = loadEngine({ path: "/bangumi/play/ss33802", race: { [ALI]: { ms: 900, status: 206 } } });
  env.parse(drmCheck());
  env.playerRequest(cosovUrl(CLIP), "0-4601");   // never answered
  const audio = env.playerRequest(akamUrl(CLIP_AUDIO), "0-4497");
  await env.advance(60);
  audio.finish(206, 4498);
  // WebKit sometimes reads the two init segments again.
  env.playerRequest(cosovUrl(CLIP), "0-1113").finish(206, 1114);
  env.playerRequest(akamUrl(CLIP_AUDIO), "0-997").finish(206, 998);
  await env.advance(8000);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session, null);
  assert.equal(diag.status, "idle");
  assert.equal(env.fetches.length, 0, "no race");
  assert.equal(diag.synthetic.used, 0);
});

test("a read the DRM check loses is not held against the host", async () => {
  const env = loadEngine({
    path: "/bangumi/play/ep416234",
    race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } }
  });
  env.parse(episode());
  env.parse(drmCheck());
  env.playerRequest(akamUrl(CLIP), "0-4601").fail();
  // The episode's first fragment is slow, and the race it starts saves the
  // host history.
  await slowStart(env);
  await env.advance(1000);
  assert.equal(env.api.getDiagnostics().session.activeHost, ALI);
  const saved = Array.from(env.store.entries()).find(([k]) => k.startsWith("biliAccelerator.hosts.v1."))[1];
  const akamai = JSON.parse(saved).hosts[AKAM];
  assert.ok(akamai.mbps > 0, "Akamai is on record from the race");
  assert.equal(akamai.lastFailAt, undefined, "with no failure");
});

// A protected episode's playurl may name its DRM too. It also says which
// episode it is, and that makes it an episode.
test("an episode's playurl with DRM fields in it is an episode's", async () => {
  const env = loadEngine({ path: "/bangumi/play/ep416234" });
  const playview = { code: 0, data: {
    arc: { aid: 331253392, cid: 42231991605 },
    play_video_type: "whole",
    video_info: Object.assign({ drm_type: "widevine", drm_tech_type: 2 }, playurl().data)
  } };
  env.parse(playview);
  const head = env.playerRequest(cosovUrl(FILE), "0-1264");
  await env.advance(40);
  head.finish(206, 1265);
  const session = env.api.getDiagnostics().session;
  assert.equal(session.assignedHost, COSOV);
  assert.equal(session.requiredMbps, 3.8);
  assert.equal(session.hosts[COSOV].requests, 1);
});

// The mark covers reads from the start of a file and nothing else, so a video
// can't go untracked because its playurl looked like the check's.
test("a video that is played is tracked from its first fragment, whatever its playurl looked like", async () => {
  const env = loadEngine({
    path: "/bangumi/play/ep416234",
    race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } }
  });
  const lookalike = drmCheck(FILE, AUDIO);
  lookalike.data.video_info.dash.video[0].bandwidth = 3750000;
  env.parse(lookalike);
  const head = env.playerRequest(cosovUrl(FILE), "0-1264");
  await env.advance(40);
  head.finish(206, 1265);
  assert.equal(env.api.getDiagnostics().session, null, "its header read is taken for the check's");

  await slowStart(env);
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI], "the first fragment is raced like any other");
  await env.advance(1000);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.requiredMbps, 3.8);
  assert.equal(diag.session.activeHost, ALI);

  const again = env.playerRequest(cosovUrl(FILE), "0-1264");
  await env.advance(40);
  again.finish(206, 1265);
  assert.equal(env.api.getDiagnostics().session.hosts[ALI].requests, 1, "and later header reads count");
});

test("an ordinary playurl for the same video lifts the mark", async () => {
  const env = loadEngine({ path: "/bangumi/play/ep416234" });
  env.parse(drmCheck(FILE, AUDIO));
  env.parse(episode());
  const head = env.playerRequest(cosovUrl(FILE), "0-1264");
  await env.advance(40);
  head.finish(206, 1265);
  assert.equal(env.api.getDiagnostics().session.hosts[COSOV].requests, 1);
});

test("no race while the tab is hidden", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 } } });
  env.parse(playurl());
  env.document.hidden = true;
  env.document.dispatch("visibilitychange");
  await slowStart(env);
  await env.advance(3000);
  assert.equal(env.fetches.length, 0);
});

test("no race off a player page, where playurls come from hover previews", async () => {
  const env = loadEngine({ path: "/", race: { [ALI]: { ms: 900, status: 206 } } });
  env.parse(playurl());
  await slowStart(env);
  await env.advance(3000);
  assert.equal(env.fetches.length, 0);
});

test("a player page under a language prefix is still a player page", async () => {
  for (const path of ["/zh-Hans/video/BV1asxS68EmA/", "/zh-Hant/bangumi/play/ep1/", "/en/video/BV1asxS68EmA/"]) {
    const env = loadEngine({ path, race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
    env.parse(playurl());
    await slowStart(env);
    assert.ok(env.fetches.length > 0, path + " should race a stuck fragment");
  }
  const home = loadEngine({ path: "/zh-Hans/", race: { [ALI]: { ms: 900, status: 206 } } });
  home.parse(playurl());
  await slowStart(home);
  await home.advance(3000);
  assert.equal(home.fetches.length, 0, "the prefixed home page is still not a player page");
});

test("fixed selection keeps its own rewrite and never races", async () => {
  const env = loadEngine({ config: { selection: "fixed", mode: "force", pcdnHost: HW }, race: { [ALI]: { ms: 500, status: 206 } } });
  env.parse(playurl());
  const x = await slowStart(env);
  assert.equal(hostOf(x.url), HW);
  await env.advance(3000);
  assert.equal(env.fetches.length, 0);
});

test("routing state never reaches the saved config", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  await slowStart(env);
  await env.advance(1000);
  assert.equal(env.api.getDiagnostics().session.activeHost, ALI);
  assert.equal(env.store.get("biliAccelerator.config.v2"), undefined, "nothing saved the config");
  assert.equal(env.api.getConfig().pcdnHost, env.sandbox.BiliAcceleratorCore.DEFAULT_CONFIG.pcdnHost);
  const history = JSON.parse(env.store.get("biliAccelerator.hosts.v1.America/Los_Angeles|en-US") ||
    Array.from(env.store.entries()).find(([k]) => k.startsWith("biliAccelerator.hosts.v1."))[1]);
  assert.ok(history.hosts[ALI].mbps > 0, "race results go into host history instead");
});

test("a manual test with nothing to fix reports that the current server is fastest", async () => {
  const env = loadEngine({ race: { [AKAM]: { ms: 1500, status: 206 }, [ALI]: { ms: 1400, status: 206 } } });
  env.parse(playurl());
  env.video.ahead = 40;
  const x = env.playerRequest(cosovUrl(FILE), "1000000-2499999");
  await env.advance(300);
  x.finish(206, 1500000);   // 40 Mbps
  assert.equal(env.api.retest(), true);
  await env.advance(2000);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.races[0].trigger, "manual");
  assert.equal(diag.session.races[0].switchTo, null);
  assert.equal(diag.session.activeHost, null);
  assert.equal(env.api.retest(), false, "manual tests are spaced ten seconds apart");
});

test("the report carries hosts and timings, never a URL, token or video id", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
  env.parse(playurl());
  await slowStart(env, () => env.playerRequest(akamUrl(FILE), "5000000-6499999"));
  await env.advance(1000);
  const blob = JSON.stringify(env.api.getDiagnostics());
  ["?", "upsig", "hdnts", "mid=", "buvid", "DEV", "42231991605", "upgcxcode"].forEach((needle) => {
    assert.equal(blob.includes(needle), false, "report leaks " + needle);
  });
  assert.ok(blob.includes(ALI) && blob.includes(COSOV));
});

test("rankings cached by 0.4.x are removed at boot", () => {
  const env = loadEngine({ storage: {
    "biliAccelerator.rank.v3.America/Los_Angeles|en-US": "{\"ranking\":[],\"at\":1}",
    "biliAccelerator.rank.America/Los_Angeles|en-US": "{}",
    "other": "kept"
  } });
  assert.deepEqual(Array.from(env.store.keys()), ["other"]);
});

test("live segments are never measured or routed", async () => {
  const env = loadEngine({ race: { [ALI]: { ms: 900, status: 206 } } });
  const live = "https://d1--ov-gotcha207.bilivideo.com/live-bvc/114099/live_1/1234-1-30102.m4s?x=1";
  const x = env.playerRequest(live, "0-1500000");
  assert.equal(x.url, live);
  await env.advance(3000);
  assert.equal(env.fetches.length, 0);
  assert.equal(env.api.getDiagnostics().session, null);
});

// A manual test before anything is measured races the current host too, and
// compares every host on the same bytes.
async function manualWithoutEstimate(race) {
  const env = loadEngine({ race });
  env.parse(playurl());
  env.video.ahead = 40;
  const x = env.playerRequest(cosovUrl(FILE), "1000000-1099999");   // 100 KB: too little to estimate from
  await env.advance(100);
  x.finish(206, 100000);
  assert.equal(env.api.retest(), true);
  return env;
}

test("a manual test keeps the current host when it finishes first", async () => {
  const env = await manualWithoutEstimate({ [COSOV]: { ms: 400, status: 206 }, [AKAM]: { ms: 900, status: 206 }, [ALI]: { ms: 800, status: 206 } });
  assert.deepEqual(env.fetches.map((f) => f.host).sort(), [AKAM, ALI, COSOV].sort());
  await env.advance(2000);
  const race = env.api.getDiagnostics().session.races[0];
  assert.equal(race.switchTo, null);
  assert.equal(env.api.getDiagnostics().session.activeHost, null);
});

test("a manual test switches when the current host is 1.5x slower on the same bytes", async () => {
  const env = await manualWithoutEstimate({ [COSOV]: { ms: 3000, status: 206 }, [AKAM]: { ms: 900, status: 206 }, [ALI]: { ms: 400, status: 206 } });
  // ALI finishes at 400 ms; the current host has until 600 ms to match it.
  await env.advance(700);
  assert.equal(env.api.getDiagnostics().session.activeHost, ALI, "decided at 1.5x the winner's time");
  const race = env.api.getDiagnostics().session.races[0];
  const incumbent = race.contenders.find((c) => c.incumbent);
  assert.equal(incumbent.host, COSOV);
  assert.ok(incumbent.ms >= 600 && incumbent.ms < 1000, "its time is the margin it failed to beat: " + incumbent.ms);
});

// ---- fragments the player fetches -------------------------------------------
//
// In two arms of Bilibili's cdn_fetch experiment the player downloads its
// fragments with fetch(). Nothing reports their progress, and the body belongs
// to the player, so the engine works from headers and Resource Timing.

const FAST_RACE = { [ALI]: { ms: 900, status: 206 }, [AKAM]: { ms: 1000, status: 206 } };

// Any entry shows the engine that this browser reports finished requests.
async function browserReportsTimings(env) {
  env.reportTiming({ name: "https://s1.hdslb.com/x.js", startTime: 1, responseEnd: 2, responseStatus: 200 });
  await env.advance(5);
}

async function fetchFragment(env, start, ms) {
  const load = env.playerFetchRequest(cosovUrl(FILE), start + "-" + (start + 1499999));
  await env.advance(40);
  load.play.answer(206, 1500000);
  await env.advance(0);
  await env.advance(ms - 40);
  load.play.finish();
  await env.advance(200);
  return load;
}

test("fetched fragments are measured without anyone but the player touching the body", async () => {
  const env = loadEngine({ webAbTest: { cdn_fetch: "3" } });
  env.parse(playurl());
  env.playerRequest(cosovUrl(FILE), "0-1849");
  const loads = [];
  for (let i = 0; i < 3; i += 1) {
    loads.push(await fetchFragment(env, 5000000 + i * 1500000, 300));
  }
  loads.forEach((load) => {
    assert.ok(load.done);
    assert.equal(load.response, load.play.response, "the player got the browser's own response");
    assert.equal(load.play.bodyReads, 1, "and is the only one that asked for its body");
  });
  const { session } = env.api.getDiagnostics();
  assert.equal(session.hosts[COSOV].requests, 3);
  assert.equal(session.hosts[COSOV].mb, 4.5);
  assert.equal(session.hosts[COSOV].mbps, 40, "1.5 MB in 300 ms, up to the last byte and not to when it was reported");
  assert.equal(session.hosts[COSOV].firstByteMs, 40);
  assert.deepEqual({ ...session.loader }, { xhr: 1, fetch: 3, cdnFetch: "3" });
  assert.equal(env.fetches.length, 0, "no race");
});

test("an overdue fetched fragment is raced, ended early, and resumed on the winner", async () => {
  const env = loadEngine({ race: FAST_RACE });
  env.parse(playurl());
  await browserReportsTimings(env);
  let retry = null;
  const load = env.playerFetchRequest(cosovUrl(FILE), "5000000-6499999", () => {
    // Resuming, the loader asks for what is missing plus 256 bytes to compare.
    retry = env.playerFetchRequest(akamUrl(FILE), "5399744-6499999");
  });
  await env.advance(50);
  load.play.answer(206, 1500000);
  await env.advance(0);
  await env.advance(2000);
  assert.equal(env.fetches.length, 0, "1.5 MB in 2 s would still be 6 Mbps");
  await env.advance(1000);
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI]);
  await env.advance(1000);

  assert.ok(load.play.aborted, "the request itself ended");
  assert.equal(load.ctl.signal.aborted, false, "but not by the player's signal, so it retries");
  assert.ok(retry, "the player retried");
  assert.equal(retry.play.host, ALI, "and the retry went to the winner");
  let diag = env.api.getDiagnostics();
  assert.equal(diag.session.activeHost, ALI);
  assert.equal(diag.session.races[0].trigger, "stuck");
  assert.equal(diag.session.races[0].stuckAtMost, true);
  assert.ok(diag.session.races[0].stuckMbps > 3 && diag.session.races[0].stuckMbps < 5, "the most it can have been getting");
  assert.deepEqual({ ...diag.synthetic }, { used: 1, disabled: false, noRetry: 0 });

  await env.advance(4000);
  diag = env.api.getDiagnostics();
  assert.equal(diag.synthetic.noRetry, 0, "a resumed range is recognised by where it ends");
});

test("an overdue fetched fragment of a heavy stream gets the long race", async () => {
  const env = loadEngine({ race: HEAVY_RACE });
  env.parse(heavyPlayurl());
  await browserReportsTimings(env);
  let retry = null;
  const load = env.playerFetchRequest(cosovUrl(FILE), HEAVY_RANGE, () => {
    retry = env.playerFetchRequest(akamUrl(FILE), HEAVY_RANGE);
  });
  await env.advance(50);
  load.play.answer(206, 12000000);
  await env.advance(4300);   // 12 MB in 3.7 s would be 1.3 times the bitrate
  assert.deepEqual(env.fetches.map((f) => f.host), [AKAM, ALI, BOS]);
  await env.advance(1800);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.session.activeHost, BOS);
  assert.equal(diag.session.races[0].stuckAtMost, true);
  assert.equal(retry.play.host, BOS);
});

test("a long race still names the fragment's best host when the player gave up on it first", async () => {
  const env = loadEngine({ race: HEAVY_RACE });
  env.parse(heavyPlayurl());
  await browserReportsTimings(env);
  for (let i = 0; i < 3; i += 1) {   // 96 Mbps, so the video has no reason to move
    const done = env.playerFetchRequest(cosovUrl(FILE), (i * 12000000) + "-" + (i * 12000000 + 11999999));
    await env.advance(40);
    done.play.answer(206, 12000000);
    await env.advance(0);
    await env.advance(960);
    done.play.finish();
    await env.advance(200);
  }
  env.video.ahead = 1;
  const range = "36000000-47999999";
  const load = env.playerFetchRequest(cosovUrl(FILE), range);
  await env.advance(40);
  load.play.answer(206, 12000000);
  await env.advance(0);
  for (let i = 0; !env.fetches.length && i < 60; i += 1) { await env.advance(100); }
  assert.equal(env.fetches.length, 3);
  await env.advance(1000);
  load.ctl.abort();
  env.playerFetchRequest(cosovUrl(FILE), range).play.answer(206, 12000000);
  await env.advance(1200);
  const race = env.api.getDiagnostics().session.races[0];
  assert.equal(race.switchTo, null);
  assert.equal(race.retryOn, BOS, "so the next race isn't held back, and a failure retries there");
});

test("a race has to beat the most a fetched fragment can have been getting", async () => {
  // 768 KB in 1.4 s is 4.5 Mbps: better than nothing, not than "at most 3.7".
  const env = loadEngine({ race: { [ALI]: { ms: 1400, status: 206 }, [AKAM]: { ms: 1500, status: 206 } } });
  env.parse(playurl());
  await browserReportsTimings(env);
  const load = env.playerFetchRequest(cosovUrl(FILE), "5000000-6499999");
  await env.advance(50);
  load.play.answer(206, 1500000);
  await env.advance(0);
  await env.advance(4500);
  const diag = env.api.getDiagnostics();
  assert.equal(diag.counters.races, 1);
  assert.equal(diag.counters.switches, 0);
  assert.equal(load.play.aborted, false, "and the request is left to finish");
});

test("a fetched fragment that gets no answer is raced after a second", async () => {
  const env = loadEngine({ race: FAST_RACE, timing: "none" });
  env.parse(playurl());
  let retry = null;
  const load = env.playerFetchRequest(cosovUrl(FILE), "5000000-6499999", () => {
    retry = env.playerFetchRequest(akamUrl(FILE), "5000000-6499999");
  });
  await env.advance(2500);
  assert.ok(load.play.aborted);
  assert.equal(retry.play.host, ALI);
  assert.equal(env.api.getDiagnostics().session.activeHost, ALI);
});

for (const engine of ["chromium", "webkit"]) {
  test("a fetch that breaks off mid-body is a failure, however " + engine + " reports it", async () => {
    const env = loadEngine({ race: FAST_RACE });
    env.parse(playurl());
    env.video.ahead = 40;
    for (let i = 0; i < 2; i += 1) {
      const range = (5000000 + i * 1500000) + "-" + (6499999 + i * 1500000);
      let retry = null;
      const load = env.playerFetchRequest(cosovUrl(FILE), range, () => {
        retry = env.playerFetchRequest(cosovUrl(FILE), range);
      });
      await env.advance(40);
      load.play.answer(206, 1500000);
      await env.advance(0);
      await env.advance(100);
      load.play.breakOff(engine);
      await env.advance(0);
      await env.advance(40);
      retry.play.answer(206, 1500000);
      await env.advance(0);
      await env.advance(260);
      retry.play.finish();
      await env.advance(200);
    }
    const diag = env.api.getDiagnostics();
    assert.equal(diag.session.hosts[COSOV].errors, 2);
    assert.equal(diag.session.hosts[COSOV].mb, 3, "only the two retries delivered");
    assert.equal(diag.session.hosts[COSOV].mbps, 40, "and only they set the rate");
    await env.advance(500);
    assert.ok(env.fetches.length > 0, "two failures start a race");
  });
}

test("the player's own timeout on an answered fetch counts, and a seek doesn't", async () => {
  const env = loadEngine();
  env.parse(playurl());
  env.video.ahead = 40;
  const range = "5000000-6499999";
  const seek = env.playerFetchRequest(cosovUrl(FILE), range);
  await env.advance(40);
  seek.play.answer(206, 1500000);
  await env.advance(0);
  await env.advance(400);
  seek.ctl.abort();
  await env.advance(1);
  assert.ok(seek.play.aborted, "the player's signal still ends the request");
  const again = env.playerFetchRequest(cosovUrl(FILE), range);
  await env.advance(40);
  again.play.answer(206, 1500000);
  await env.advance(0);
  assert.equal(env.api.getDiagnostics().session.hosts[COSOV], undefined, "nothing is held against the host");

  await env.advance(5000);
  again.ctl.abort();
  await env.advance(1);
  env.playerFetchRequest(akamUrl(FILE), range);
  assert.equal(env.api.getDiagnostics().session.hosts[COSOV].errors, 1);
});

test("a fetch that fails after a switch is retried on the runner-up, however it failed", async () => {
  for (const how of ["the player's timeout", "a broken connection", "no answer"]) {
    const env = loadEngine({ race: { [ALI]: { ms: 700, status: 206 }, [AKAM]: { ms: 1000, status: 206 } } });
    env.parse(playurl());
    await slowStart(env);
    await env.advance(2500);
    assert.equal(env.api.getDiagnostics().session.activeHost, ALI);
    await browserReportsTimings(env);
    env.video.ahead = 40;

    const range = "20000000-21499999";
    let retry = null;
    // The player's next URL is its first one again, the host the video left.
    const load = env.playerFetchRequest(akamUrl(FILE), range, () => { retry = env.playerFetchRequest(cosovUrl(FILE), range); });
    assert.equal(load.play.host, ALI);
    await env.advance(40);
    if (how === "no answer") {
      await env.advance(2000);
    } else {
      load.play.answer(206, 1500000);
      await env.advance(0);
      await env.advance(5000);
    }
    if (how === "a broken connection") {
      load.play.breakOff("chromium");
      await env.advance(1);
    } else {
      load.ctl.abort();
      await env.advance(1);
      retry = env.playerFetchRequest(cosovUrl(FILE), range);
    }
    assert.equal(retry.play.host, AKAM, how + ": not the host that just failed, nor the one the video left");
    assert.equal(env.api.getDiagnostics().session.hosts[ALI].errors, 1, how + ": counted once");

    await env.advance(40);
    retry.play.answer(206, 1500000);
    await env.advance(0);
    await env.advance(3100);
    retry.play.finish();
    await env.advance(200);
    assert.equal(env.playerFetchRequest(cosovUrl(FILE), "21500000-22999999").play.host, ALI, how + ": the video stays");
  }
});

test("an error status on a fetch counts against the host", async () => {
  const env = loadEngine();
  env.parse(playurl());
  const load = env.playerFetchRequest(cosovUrl(FILE), "5000000-6499999");
  load.play.answer(403, 20);
  await env.advance(0);
  await env.advance(1);
  assert.equal(env.api.getDiagnostics().session.hosts[COSOV].errors, 1);
});

test("where finished fetches aren't reported, an answered one is never called overdue", async () => {
  const env = loadEngine({ race: FAST_RACE, timing: "none" });
  env.parse(playurl());
  for (let i = 0; i < 2; i += 1) {
    const start = 5000000 + i * 1500000;
    const load = env.playerFetchRequest(cosovUrl(FILE), start + "-" + (start + 1499999));
    await env.advance(40);
    load.play.answer(206, 1500000);
    await env.advance(0);
    await env.advance(8000);
  }
  const diag = env.api.getDiagnostics();
  assert.equal(env.fetches.length, 0);
  assert.deepEqual(Object.keys(diag.session.hosts).filter((h) => diag.session.hosts[h].requests), [], "and nothing is made up");
});

test("a fetch that ran while the tab was hidden isn't judged by its age", async () => {
  const env = loadEngine({ race: FAST_RACE });
  env.parse(playurl());
  await browserReportsTimings(env);
  const load = env.playerFetchRequest(cosovUrl(FILE), "5000000-6499999");
  await env.advance(40);
  load.play.answer(206, 1500000);
  await env.advance(0);
  env.document.hidden = true;
  env.document.dispatch("visibilitychange");
  await env.advance(20000);
  env.document.hidden = false;
  env.document.dispatch("visibilitychange");
  await env.advance(1500);
  assert.equal(env.fetches.length, 0);
});

test("the player's cache-warming reads are left out", async () => {
  const env = loadEngine();
  env.parse(playurl());
  env.sandbox.fetch(cosovUrl(FILE), {
    mode: "cors", cache: "force-cache", credentials: "omit",
    headers: new Headers({ range: "bytes=0-8000" }), signal: new AbortController().signal
  });
  assert.equal(env.api.getDiagnostics().session, null);
});

test("a manual test of the current server isn't taken for the player's fragment", async () => {
  const env = loadEngine({ race: { ...FAST_RACE, [COSOV]: { ms: 300, status: 206 } } });
  env.parse(playurl());
  await browserReportsTimings(env);
  env.video.ahead = 40;
  const load = env.playerFetchRequest(cosovUrl(FILE), "5000000-6499999");
  await env.advance(40);
  load.play.answer(206, 1500000);
  await env.advance(0);
  await env.advance(1000);
  assert.ok(env.api.retest());
  const own = env.fetches.find((f) => f.host === COSOV);
  assert.ok(own, "nothing is measured yet, so the current server is tested too");
  env.reportTiming({ name: own.url, startTime: 2045, responseEnd: 2345, responseStatus: 206 });
  await env.advance(1500);
  assert.equal(env.api.getDiagnostics().session.hosts[COSOV]?.requests || 0, 0);
  load.play.finish();
  await env.advance(200);
  assert.equal(env.api.getDiagnostics().session.hosts[COSOV].requests, 1);
});
