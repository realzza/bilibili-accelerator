// Connections under explicit control, for docs/speed-limits.md. A browser
// decides for itself how many TCP connections it opens to a host; here each
// Conn is exactly one, so "one connection" and "eight connections" mean that.
import http2 from "node:http2";
import https from "node:https";
import tls from "node:tls";

export const HEADERS = {
  "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  referer: "https://www.bilibili.com/"
};
export const MB = 1024 * 1024;
export const now = () => performance.now();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const hostOf = (u) => new URL(u).host;
export const short = (h) => /akamaized/.test(h) ? "akamai" : h.replace(/^upos-(sz-)?/, "").replace(/\.bilivideo\.com$/, "");

// Chrome's HTTP/2 receive windows. Node's default of 64 KB would cap a 200 ms
// path at 2.6 Mbps and measure Node instead of the host.
const STREAM_WINDOW = 6 * MB;
const SESSION_WINDOW = 15 * MB;

const totalOf = (v) => Number((/\/(\d+)$/.exec(v || "") || [])[1]) || null;

export class Conn {
  constructor(host) { this.host = host; this.proto = null; this.setupMs = null; this.dead = false; }

  async open(timeoutMs = 8000) {
    const t0 = now();
    const socket = await new Promise((resolve, reject) => {
      const s = tls.connect({ host: this.host, port: 443, servername: this.host, ALPNProtocols: ["h2", "http/1.1"] });
      const timer = setTimeout(() => { s.destroy(); reject(new Error("connect timeout")); }, timeoutMs);
      s.once("secureConnect", () => { clearTimeout(timer); resolve(s); });
      s.once("error", (e) => { clearTimeout(timer); reject(e); });
    });
    this.setupMs = now() - t0;
    this.ip = socket.remoteAddress;
    this.proto = socket.alpnProtocol === "h2" ? "h2" : "h1.1";
    socket.on("error", () => { this.dead = true; });
    socket.on("close", () => { this.dead = true; });
    if (this.proto === "h2") {
      this.session = http2.connect("https://" + this.host, {
        createConnection: () => socket, settings: { initialWindowSize: STREAM_WINDOW, enablePush: false }
      });
      this.session.on("error", () => { this.dead = true; });
      await new Promise((r) => { this.session.once("connect", r); setTimeout(r, 1000); });
      try { this.session.setLocalWindowSize(SESSION_WINDOW); } catch (_) {}
    } else {
      this.agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
      let given = false;
      this.agent.createConnection = () => {
        if (given) { throw new Error("connection was closed by the server"); }
        given = true;
        return socket;
      };
    }
    this.socket = socket;
    return this;
  }

  // One Range request. marks: [msSinceStart, bytesSoFar] per chunk.
  get(url, start, end, { timeoutMs = 20000, signal, onBytes } = {}) {
    const u = new URL(url);
    const t0 = now();
    const r = { host: this.host, start, want: end - start + 1, status: 0, bytes: 0, ttfb: null, ms: null, marks: [], ok: false };
    return new Promise((resolve) => {
      let done = false;
      let kill = () => {};
      const finish = (ok, why) => {
        if (done) { return; }
        done = true;
        clearTimeout(timer);
        r.ms = now() - t0;
        r.ok = ok && r.bytes === r.want;
        if (why) { r.why = why; }
        resolve(r);
      };
      const timer = setTimeout(() => { kill(); finish(false, "timeout"); }, timeoutMs);
      if (signal) { signal.addEventListener("abort", () => { kill(); finish(false, "aborted"); }, { once: true }); }
      const onData = (chunk) => {
        if (done) { return; }
        if (r.ttfb === null) { r.ttfb = now() - t0; }
        r.bytes += chunk.length;
        r.marks.push([now() - t0, r.bytes]);
        if (onBytes) { onBytes(chunk.length); }
      };
      const range = "bytes=" + start + "-" + end;
      try {
        if (this.proto === "h2") {
          const s = this.session.request({ ":path": u.pathname + u.search, ...HEADERS, range });
          kill = () => { try { s.close(http2.constants.NGHTTP2_CANCEL); } catch (_) {} };
          s.on("response", (h) => { r.status = h[":status"]; r.total = totalOf(h["content-range"]); });
          s.on("data", onData);
          s.on("end", () => finish(r.status === 206));
          s.on("error", (e) => finish(false, e.code || e.message));
          s.on("close", () => finish(r.status === 206 && r.bytes === r.want, "closed"));
          s.end();
        } else {
          const q = https.request({ host: this.host, path: u.pathname + u.search, agent: this.agent, headers: { ...HEADERS, range } }, (res) => {
            r.status = res.statusCode;
            r.total = totalOf(res.headers["content-range"]);
            res.on("data", onData);
            res.on("end", () => finish(r.status === 206));
            res.on("error", (e) => finish(false, e.code || e.message));
          });
          kill = () => q.destroy();
          q.on("error", (e) => finish(false, e.code || e.message));
          q.end();
        }
      } catch (e) {
        finish(false, e.message);
      }
    });
  }

  // The file's real length, from the Content-Range of a one-byte read.
  async size(url) {
    const r = await this.get(url, 0, 0, { timeoutMs: 8000 });
    return r.total || 0;
  }

  close() {
    this.dead = true;
    try { if (this.session) { this.session.destroy(); } } catch (_) {}
    try { if (this.socket) { this.socket.destroy(); } } catch (_) {}
  }
}

export const mbps = (bytes, ms) => ms > 0 ? bytes * 8 / 1000 / ms : 0;
// Rate between two byte positions of a transfer, from its marks.
export function rateBetween(marks, a, b) {
  const at = (n) => (marks.find((m) => m[1] >= n) || [])[0];
  const x = a === 0 ? 0 : at(a);
  const y = at(b);
  return x != null && y > x ? mbps(b - a, y - x) : null;
}
export function quantile(list, q) {
  const x = list.filter((v) => v != null && !Number.isNaN(v)).sort((a, b) => a - b);
  if (!x.length) { return null; }
  const i = (x.length - 1) * q;
  const lo = Math.floor(i);
  return x[lo] + (x[Math.min(lo + 1, x.length - 1)] - x[lo]) * (i - lo);
}
export const median = (l) => quantile(l, 0.5);
export function shuffle(list) {
  const x = list.slice();
  for (let i = x.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}

// Offsets nobody has asked for: the file is cut into slots, a used slot is
// recorded and never given out again, across runs too. Slots are wider than a
// trial, so read-ahead at an edge can't warm the next one.
export class Slots {
  constructor(size, slotBytes, used = []) {
    this.slot = slotBytes;
    this.used = new Set(used);
    this.free = shuffle([...Array(Math.max(0, Math.floor(size / slotBytes) - 2)).keys()].map((i) => i + 1).filter((i) => !this.used.has(i)));
  }
  next() {
    if (!this.free.length) { throw new Error("no unused offsets left in this file"); }
    const i = this.free.pop();
    this.used.add(i);
    return i * this.slot;
  }
}
