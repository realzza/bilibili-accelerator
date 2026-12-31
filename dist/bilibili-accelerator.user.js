// ==UserScript==
// @name         Bilibili Accelerator
// @name:zh-CN   Bilibili Accelerator - B站海外播放加速
// @namespace    https://github.com/realzza/bilibili-accelerator
// @version      0.6.0
// @description  Smoother Bilibili playback for overseas viewers.
// @description:zh-CN 缓解海外用户看 B 站冷门视频时的卡顿。
// @author       realzza
// @license      MIT
// @homepageURL  https://github.com/realzza/bilibili-accelerator
// @supportURL   https://github.com/realzza/bilibili-accelerator/issues
// @match        https://*.bilibili.com/*
// @match        https://*.bilibili.tv/*
// @run-at       document-start
// @grant        none
// @icon         data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAHk0lEQVR4nNRZaWxUVRQ+501bOtWC2qiggboEF0SMW0xcfhhNXBJRjGiQSGJZGhAiVHYERsOqQFUgsYCyx1AWBTQYU5agJKAs/hBsZPkBakNFtmmn0+m793jeOu++92baAi31NO3d7z3nO8s991WD/znlZBrosyd+k6S8J1FSMZHcJ4ui+4/0xhR0MMKwzvt3N46XSHPQM05EZxBw2m9PdaoARAkdhAIC9P4x+R4X8/z9RKYQRvUI6DDqyDPRHdABSPN3MI8D1TZZv1Kag1LIXhLl9ruq4t/0rEreAVeZFA08vJ8KGhsa42ALZjFvI09eYchoGmM6/1kIoil27MWii3AVSNFAQ7y+s9MnpcW8ZOSd0uhz+4UpSI4QcoyAnD+Kvz0/mAcQ2plCTIhspk1zsZnlUtpCSc94WribubKs+9Zzh3psPvsEtCMFBLCQ9WhApJk1fcDVjFdDrlAPCCl/unXTmcpuG88VQztQZg1IL8JepkM0IGxfEa6G+pNsqr65snbGLVv/LoA2pKAGfLZPXmYdH5D2uPRoiEupaEjmc/+UVJ12tGhtzaC28g9l014767o26VTjRh9JrlDgiUik1J0oRaYA4Ov3rDmgSfnOv4O674MrSIoGEgAqwooPkKdUo5PTDwThGrKc/2FBuLfL8pOT4QqSakIJcG0fvEIozJOPeccHyAmtwXE3epGx7XNwBSmQzEnXbKx0RzEjpzSYMuD1mklgnlTa9uVHIMR0aEsBFBtXDvfcwFK9oSU5PhJm+2kfYZnL6ofevitwZvnGblCQdwFLX0pAK8kXhRKu7Vq5D6Sji/DeC050Un3AbUvf/SBJSAHD6ocWfxJgfsGG+ziUHINE4ykq3zAcWklKFLrtu9quelOkJpD7hCKaRt41E4/mbE2d5r5NQmrzG0t7HA8wX1GRC3U3/Mpze6HLCVZDhEbiu/23Qwsoow+YCEMGHwDbxlVhznF1B7erOeT/zk+GQ/VDio9kPT1+XTk/lph5NM8xS6B7kLBKzqvcipo2GsteO5FtC0UDN1bWds2JYE3Atk1ew32AfzaTwGXxk7d+DzHUoQXE61DOXTeHa+M9yKvcWANNXHwGIv8DnPByvEUCaEg1CrIO4m7biS4gkGj4hbe7L4VWEMUqCiiv8CsWvK+JODnIA4S2+Ydfgv9wvR+Of2OPf79gLiQz5D6e+M71eiTxQmuZ12esHiC16AEpRF8w9hbGYb6S7MeTt1/KG0mIKpq99ln/nsEw2qztk9RIvnKhpLgKmqHU1NUPaCjvQQ17MxuDQchu5qsUDWVKFWnpazOSvM4E1NZEPneM5+Gq7AIQ+HIa8kUXNpsMzOtTvhxgMop4LzN5C5uwmcORANdYXTMBy6/ANhPwt9HKbo2KaUZoJAficWhOA66ZkP/mNfXyaV1J8RL/muT7y3tqur6OUXuQLB7sQ20k0eXeRN4sjXlaCPLZNGGUsZ05GHtaDxegng/O8V3/tgZ4+dd1p3qU+ZlPTKjooaVSv/BpXSzEwMLTi6SJeBpJVzgRgrzRxjTyjiaM+VKn3ZEPn9YzakC/Jt4gE3lp5K2ynjdZWF/SfTLvQn4BIrrcYjIPlI4aaly3DjeE0IL95PaHIK9Gp3NSwwn+8wOPjMKVp/qRTr2Z1b949dG4rN0LpY80QQg1li1ew1sMVHdE3+6onITh8T7YVuefIdCey5tVchCaE6CllBy1aDRqUK7Ea8e2Q9pgm4nLZFi8D643zGVxLtB0nFt6IYyPSxIgMXLhRL7wZoJ5j6iIpXdWNYGeeQ7TGeeD6bDbSeLITvNLqyELtUoAGrMg2pDENRriq1lvzjDkrQlmO+vNS3CcYSnLXzBiS0t4alYAZgiTQ8qfhAi8yYf05wVF1srstu5U0IM4KcOB+XU8Y2ZeMm8+LiltghZSQIBEycf9OIw9xE58J2h4N596Fx92bZqbtC1ntX1QEYbAvLRwXFml67njCj8fXgutJEWAs8PmdOmUwvMus96JLUdSme9t+/fl8YMQwREFi0df8pcK5R7IS2lRTppsJv03ZPqyUeN3SFw34j6Q4gPOelsTNVyZFF0yZhU7N8FlUCAbDc0GM2WNZptZZaHT/Ubm6ml7xvlBn+L23PwG0TO6pGzl5TJvkC+VSHAqEfHZajBXUXwggyYc5KXTj7QlgnJM/heTTsAVpOD/yOwvEGAzB+DJXcABLEPWiCHzEar5W8rIa1dMadEb97IFMNTuRd7kWQtB3p+7OJqyNcffMs6zZmLXJHsuwvWvC2gjyqIBNWt08nf0ZZlK1mhphp88tFRKMbnL+thZaGMK0YAwbdpI28FCMuADWbLGPTy9tHDjtMPQThR4D0AOufl3Jh/wv5w4VT6poTaucMP0SmhnUgS4GIGLBbYPuHGcfPHfn++TnNr5htx5uCKWhKtAgVTi/AsTf+biUeUNCyE3L+A6XTSNLdr20Z9wFSnEB2ispkEVA59rtj0h1fANfjMfjoBW2nnbrD3QAShwE1//w9zdnIe/pXSaZsSvInbQ6x6L9um8bXaHYN6gjOn02efH9mGk+0m+BPgpfDrVEF19065YHXQwuuQnZUeh/wAAAP//K29jYAAAAAZJREFUAwBJZ9V7Jn44kgAAAABJRU5ErkJggg==
// ==/UserScript==

(function initBiliAcceleratorCore(root, factory) {
  const core = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = core;
  }

  root.BiliAcceleratorCore = core;
})(typeof globalThis !== "undefined" ? globalThis : window, function createCore() {
  "use strict";

  const SCHEMA_VERSION = 5;

  // Healthy UPOS mirrors we are willing to rewrite toward. The default target
  // is DEFAULT_CONFIG.pcdnHost and the auto-selection pool is CANDIDATE_POOL;
  // this list is the wider allowlist, and its first entry is only the last-ditch
  // fallback for a config whose pcdnHost has somehow been emptied.
  const CDN_HOSTS = Object.freeze([
    "upos-sz-mirrorcos.bilivideo.com",
    "upos-sz-mirrorali.bilivideo.com",
    "upos-sz-mirrorhw.bilivideo.com",
    "upos-tf-all-hw.bilivideo.com",
    "upos-tf-all-tx.bilivideo.com",
    "upos-hz-mirrorakam.akamaized.net",
    "upos-sz-mirrorakam.akamaized.net",
    "upos-sz-mirroraliov.bilivideo.com",
    "upos-sz-mirrorcosov.bilivideo.com",
    "upos-sz-mirrorhwov.bilivideo.com",
    "upos-sz-mirrorbos.bilivideo.com",
    "upos-sz-mirror08c.bilivideo.com"
  ]);

  // Panel appearance options. Keys only; the colours are in themes.js. Core
  // owns the allowed values so a stored or bridged config can be validated.
  const ACCENT_KEYS = Object.freeze([
    "duo",        // blue and pink, the default
    "navy",
    "vermilion",
    "forest",
    "indigo",
    "wine",
    "gold"
  ]);
  // The accents of 0.3.0 to 0.5.2, each mapped to the theme closest to it.
  const FORMER_ACCENTS = Object.freeze({
    bili: "duo", teal: "forest", emerald: "forest", violet: "indigo",
    pink: "wine", sunset: "vermilion", graphite: "navy"
  });
  const THEME_MODES = Object.freeze(["system", "light", "dark"]);

  // UPOS mirrors a host swap can reach: every one accepts another UPOS host's
  // signed path. The routing engine races them, alongside the hosts Bilibili
  // issued, when the assigned host can't keep up; fixed selection offers them
  // as choices. Akamai is excluded because it rejects a swapped path with 403;
  // it is reachable only through the URL Bilibili issues for it.
  //
  // Both tiers belong here and measurements decide between them. Which host is
  // fast depends on the video: an overseas edge is fastest for a file other
  // overseas viewers have pulled and slowest while it relays one they haven't
  // (docs/vod-routing.md). Baking either geography into this list is the bug,
  // not the fix.
  //
  // Checked 2026-12-30: mirroraliov answers a swapped path with 403, mirrorhwov
  // doesn't resolve, and mirrorhw redirects to a host outside bilivideo.com, so
  // they are left out. Where Bilibili assigns one of them, its issued URL is
  // still a candidate. mirror14b is fast but listed as PCDN below.
  const CANDIDATE_POOL = Object.freeze([
    "upos-sz-mirrorcosov.bilivideo.com",
    "upos-sz-mirrorali.bilivideo.com",
    "upos-sz-mirrorbos.bilivideo.com",
    "upos-sz-mirror08c.bilivideo.com",
    "upos-tf-all-hw.bilivideo.com",
    "upos-sz-mirrorcos.bilivideo.com",
    "upos-tf-all-tx.bilivideo.com"
  ]);

  const RETIRED_HOSTS = Object.freeze([
    "upos-sz-mirroraliov.bilivideo.com",
    "upos-sz-mirrorhwov.bilivideo.com",
    "upos-sz-mirrorhw.bilivideo.com"
  ]);

  const DEFAULT_CONFIG = Object.freeze({
    enabled: true,
    lang: "en",                                    // en | zh (UI language)
    accent: "duo",                                 // colour theme (see ACCENT_KEYS)
    theme: "system",                               // system | light | dark surface
    mode: "bad-only",                              // bad-only | force | off
    selection: "auto",                             // auto | fixed
    // The fixed server, and in auto mode the host PCDN URLs are rewritten to
    // when Bilibili issued no proper CDN URL beside them.
    pcdnHost: "upos-sz-mirrorcosov.bilivideo.com",
    candidatePool: CANDIDATE_POOL.slice(),
    mcdnStrategy: "proxy-all",                      // proxy-all | proxy-v1 | replace
    proxyHost: "proxy-tf-all-ws.bilivideo.com",
    rewriteAkamai: false,
    portHeuristic: true,                           // non-default port ⇒ PCDN
    stallRecovery: true,                           // auto mode: switch servers on evidence
    p2pGuard: false,                               // opt-in WebRTC/PCDN neutralizer
    maxDepth: 20,
    schemaVersion: SCHEMA_VERSION
  });

  const MEDIA_PATH_RE = /\.(m4s|mp4|flv|m3u8)(?:$|[?#])/i;
  const IP_RE = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  const XY_MCDN_RE = /^xy(?:\d+x){3}\d+xy\.mcdn\.bilivideo\.(?:cn|com|net)$/i;

  // P2P/PCDN families known from community research (Bilibili-Evolved, MBGTEB):
  // szbdyd is the legacy scheduler, mountaintoys the 2025 rename, nexusedgeio and
  // ahdohpiechei are where the upos-*302* redirect hosts land, and mirror14b is a
  // mirror-named host that actually serves PCDN (its TLS cert is *.bilivideo.cn).
  const KNOWN_P2P_SUFFIXES = Object.freeze([
    ".szbdyd.com",
    ".mountaintoys.cn",
    ".nexusedgeio.com",
    ".ahdohpiechei.com"
  ]);
  const KNOWN_P2P_HOSTS = Object.freeze([
    "upos-sz-mirror14b.bilivideo.com"
  ]);

  function isKnownP2pHost(hostname) {
    if (KNOWN_P2P_HOSTS.indexOf(hostname) !== -1) {
      return true;
    }
    for (let i = 0; i < KNOWN_P2P_SUFFIXES.length; i += 1) {
      if (hostname.length > KNOWN_P2P_SUFFIXES[i].length &&
          hostname.indexOf(KNOWN_P2P_SUFFIXES[i]) === hostname.length - KNOWN_P2P_SUFFIXES[i].length) {
        return true;
      }
    }
    // upos-sz-302ppio / upos-sz-302kodo style hosts answer with an HTTP 302 to a
    // residential P2P node; the "302" only ever appears in that first label.
    return hostname.indexOf("upos-") === 0 && hostname.split(".")[0].indexOf("302") !== -1;
  }

  // Forward-migrate any stored config (v1 or partial) onto the current defaults.
  function normalizeConfig(config) {
    // Read the version off the raw input: the merge below backfills it from
    // DEFAULT_CONFIG, which would make every stored config look current.
    const storedVersion = config && config.schemaVersion;
    const merged = Object.assign({}, DEFAULT_CONFIG, config || {});

    // v3 widened the candidate pool to take in the overseas mirrors, and v5
    // replaced three mirrors that stopped serving. The pool is not
    // user-editable, so a stored copy is only ever an older default — and since
    // a non-empty array satisfies the check below, leaving it alone would pin
    // existing installs to the old pool permanently.
    if (!(storedVersion >= 5)) {
      merged.candidatePool = CANDIDATE_POOL.slice();
    }

    // v4 stopped writing routing decisions into the config. Under auto, 0.4.x
    // pointed pcdnHost at whatever the rotation had reached and saved it with
    // the next unrelated setting, so a saved auto config can carry a host
    // nobody chose. Fixed selection is the viewer's own choice and stays. Only
    // a config that carries a version is a saved one, so a host named in a
    // partial config is never second-guessed.
    if (typeof storedVersion === "number" && storedVersion < 4 && merged.selection !== "fixed") {
      merged.pcdnHost = DEFAULT_CONFIG.pcdnHost;
    }

    // The same goes for the mirrors v5 dropped. Under auto the picker is hidden
    // and PCDN URLs would go to a server that no longer answers.
    if (typeof storedVersion === "number" && storedVersion < 5 && merged.selection !== "fixed" &&
        RETIRED_HOSTS.indexOf(merged.pcdnHost) !== -1) {
      merged.pcdnHost = DEFAULT_CONFIG.pcdnHost;
    }

    if (!Array.isArray(merged.candidatePool) || merged.candidatePool.length === 0) {
      merged.candidatePool = CANDIDATE_POOL.slice();
    }
    if (merged.mode !== "bad-only" && merged.mode !== "force" && merged.mode !== "off") {
      merged.mode = DEFAULT_CONFIG.mode;
    }
    if (merged.selection !== "auto" && merged.selection !== "fixed") {
      merged.selection = DEFAULT_CONFIG.selection;
    }
    if (merged.lang !== "en" && merged.lang !== "zh") {
      merged.lang = DEFAULT_CONFIG.lang;
    }
    if (Object.prototype.hasOwnProperty.call(FORMER_ACCENTS, merged.accent)) {
      merged.accent = FORMER_ACCENTS[merged.accent];
    }
    if (ACCENT_KEYS.indexOf(merged.accent) === -1) {
      merged.accent = DEFAULT_CONFIG.accent;
    }
    if (THEME_MODES.indexOf(merged.theme) === -1) {
      merged.theme = DEFAULT_CONFIG.theme;
    }
    merged.schemaVersion = SCHEMA_VERSION;
    return merged;
  }

  function hasBiliMediaSignal(value) {
    return typeof value === "string" &&
      (value.includes("bilivideo") ||
        value.includes("akamaized.net") ||
        value.includes("szbdyd.com") ||
        value.includes("mountaintoys") ||
        value.includes("nexusedgeio") ||
        value.includes("ahdohpiechei") ||
        value.includes("mcdn.bili") ||
        value.includes("os=mcdn") ||
        value.includes("/upgcxcode/") ||
        value.includes("/v1/resource/"));
  }

  function parseUrl(value) {
    if (!hasBiliMediaSignal(value)) {
      return null;
    }

    try {
      // Payloads occasionally carry protocol-relative URLs ("//host/path").
      const url = new URL(value.slice(0, 2) === "//" ? "https:" + value : value);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return null;
      }
      return url;
    } catch (_) {
      return null;
    }
  }

  function isMediaUrl(url) {
    return MEDIA_PATH_RE.test(url.pathname + url.search) ||
      url.pathname.startsWith("/upgcxcode/") ||
      url.pathname.startsWith("/v1/resource/");
  }

  // Live streams (/live-bvc/ FLV & HLS) are served by a separate CDN tier — the
  // VOD upos mirrors and the MCDN proxy cannot serve them, so a host swap or
  // proxy wrap would hard-break live playback. Live PCDN is handled upstream by
  // filtering the getRoomPlayInfo host list instead (see filterLiveUrlInfo).
  function isLiveMediaUrl(url) {
    return url.pathname.indexOf("/live-bvc/") !== -1;
  }

  function isMcdnHost(hostname) {
    return /\.mcdn\.bilivideo\.(?:cn|com|net)$/i.test(hostname);
  }

  function isBiliCdnHost(hostname) {
    return hostname.endsWith(".bilivideo.com") ||
      hostname.endsWith(".bilivideo.cn") ||
      hostname.endsWith(".bilivideo.net") ||
      hostname.endsWith(".akamaized.net");
  }

  function hasNonDefaultPort(url) {
    // URL drops the port when it matches the protocol default (80/443), so any
    // remaining port string means a non-standard endpoint — a strong PCDN tell.
    return url.port !== "" && url.port !== "80" && url.port !== "443";
  }

  function hasMcdnQuery(url) {
    return url.searchParams.get("os") === "mcdn" || /(?:^|[?&])os=mcdn(?:&|$)/i.test(url.search);
  }

  // Single source of truth for "what is this host, and is it slow for us".
  // Behavior-based so renamed PCDN families (e.g. *.edge.mountaintoys.cn) are
  // caught by the port/os=mcdn heuristics without needing a hostname update.
  function classify(url, rawConfig) {
    const config = normalizeConfig(rawConfig);
    const hostname = url.hostname.toLowerCase();

    let schedulerSource = null;
    if (hostname.endsWith(".szbdyd.com")) {
      schedulerSource = cleanHost(url.searchParams.get("xy_usource") || "") || null;
    }

    const ipLike = IP_RE.test(hostname);
    const xyMcdn = XY_MCDN_RE.test(hostname);
    const mcdn = isMcdnHost(hostname);
    const akamai = hostname.endsWith(".akamaized.net");
    const portPcdn = config.portHeuristic && hasNonDefaultPort(url);
    const queryMcdn = hasMcdnQuery(url);
    const knownP2p = isKnownP2pHost(hostname);

    const isPcdn = ipLike || xyMcdn || portPcdn || queryMcdn || knownP2p;

    let kind = "unknown";
    if (schedulerSource !== null || hostname.endsWith(".szbdyd.com")) {
      kind = "scheduler";
    } else if (mcdn) {
      kind = "mcdn";
    } else if (isPcdn) {
      kind = "pcdn";
    } else if (akamai) {
      kind = "akamai";
    } else if (hostname.startsWith("upos-") || hostname.endsWith(".bilivideo.com")) {
      kind = "upos";
    }

    // Only genuinely bad hosts are "slow": P2P/PCDN families, plus Akamai when a
    // user explicitly opts in. Bilibili's overseas UPOS mirrors (mirrorcosov /
    // mirroraliov / mirrorhwov) are deliberately NOT slow — this tool is for
    // overseas viewers, and those mirrors are the geographically-correct, fast
    // hosts for them. Rewriting them to a mainland host built a thin forward
    // buffer that Safari's background-tab throttling then starved into a stall.
    const isSlow = isPcdn || (config.rewriteAkamai && akamai);

    return {
      host: hostname,
      port: url.port || "",
      kind,
      isPcdn,
      isMcdn: mcdn,
      isAkamai: akamai,
      isSlow,
      schedulerSource
    };
  }

  function cleanHost(host) {
    const trimmed = String(host || "").trim();
    return trimmed.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  }

  function replaceHost(url, host) {
    const next = new URL(url.toString());
    next.protocol = "https:";
    next.host = cleanHost(host);
    if (!cleanHost(host).includes(":")) {
      next.port = "";
    }
    return next.toString();
  }

  function proxyUrl(url, config) {
    const next = new URL("https://" + cleanHost(config.proxyHost) + "/");
    next.searchParams.set("url", url.toString());
    return next.toString();
  }

  function shouldProxyMcdn(verdict, url, config) {
    if (!verdict.isMcdn) {
      return false;
    }
    if (config.mcdnStrategy === "proxy-all") {
      return true;
    }
    return config.mcdnStrategy === "proxy-v1" && url.pathname.startsWith("/v1/resource/");
  }

  // The host to rewrite slow UPOS/PCDN URLs toward: the fixed server, or in
  // auto mode the default target (the page script passes it in).
  function selectTarget(config) {
    return cleanHost(config.pcdnHost) || CDN_HOSTS[0];
  }

  function rewriteUrlDetail(value, rawConfig) {
    const config = normalizeConfig(rawConfig);
    const original = String(value || "");
    const url = parseUrl(original);

    if (!config.enabled || config.mode === "off" || !url || !isMediaUrl(url) ||
        url.hostname === cleanHost(config.proxyHost)) {
      return { changed: false, original, url: original, reason: "ignored" };
    }

    if (isLiveMediaUrl(url)) {
      return { changed: false, original, url: original, reason: "live-skip" };
    }

    const verdict = classify(url, config);

    if (verdict.schedulerSource) {
      const rewritten = replaceHost(url, verdict.schedulerSource);
      return {
        changed: rewritten !== original,
        original,
        url: rewritten,
        reason: "szbdyd-source",
        targetHost: cleanHost(verdict.schedulerSource)
      };
    }

    if (shouldProxyMcdn(verdict, url, config)) {
      const rewritten = proxyUrl(url, config);
      return {
        changed: rewritten !== original,
        original,
        url: rewritten,
        reason: "mcdn-proxy",
        targetHost: cleanHost(config.proxyHost)
      };
    }

    // Force mode rewrites every bili CDN host onto the fixed server, overseas
    // mirrors included: that is what a viewer who picks one server and "all
    // video requests" asks for. Auto selection never runs in force mode; the
    // page script hands this function a bad-only config there.
    const force = config.mode === "force";
    if (verdict.isSlow || verdict.isMcdn || (force && isBiliCdnHost(url.hostname))) {
      const target = selectTarget(config);
      const rewritten = replaceHost(url, target);
      return {
        changed: rewritten !== original,
        original,
        url: rewritten,
        reason: verdict.isPcdn ? "pcdn-host" : (verdict.isMcdn ? "mcdn-host" : "cdn-host"),
        targetHost: target
      };
    }

    return { changed: false, original, url: original, reason: "ok" };
  }

  function rewriteUrl(value, config) {
    return rewriteUrlDetail(value, config).url;
  }

  // Convert a transferred byte count over a duration into megabits per second.
  // Pure so the speed meter's math stays unit-tested.
  function throughputMbps(bytes, durationMs) {
    if (!(bytes > 0) || !(durationMs > 0)) {
      return 0;
    }
    return (bytes * 8 / 1e6) / (durationMs / 1000);
  }

  // Whether a finished media transfer can be read as link speed. A fragment
  // replayed from the browser's cache fires the same events as a download, so
  // only its timing gives it away. Small ones finish within a few ms. A 4K
  // fragment of several MB can take longer than that, but arrives at 7 Gbps or
  // more, well past what one connection to a CDN reaches on a gigabit line.
  const MIN_TRANSFER_MS = 8;
  const MAX_LINK_MBPS = 2000;

  function isLinkTransfer(bytes, durationMs) {
    return bytes > 0 && durationMs >= MIN_TRANSFER_MS &&
      throughputMbps(bytes, durationMs) <= MAX_LINK_MBPS;
  }

  // Total length of a set of [start, end] intervals with overlaps merged, so
  // two segments downloaded in parallel count their shared time only once.
  function unionDurationMs(intervals) {
    if (!intervals || !intervals.length) {
      return 0;
    }
    const sorted = intervals.slice().sort(function byStart(a, b) {
      return a[0] - b[0];
    });
    let total = 0;
    let curStart = sorted[0][0];
    let curEnd = sorted[0][1];
    for (let i = 1; i < sorted.length; i += 1) {
      const s = sorted[i][0];
      const e = sorted[i][1];
      if (s > curEnd) {
        total += curEnd - curStart;
        curStart = s;
        curEnd = e;
      } else if (e > curEnd) {
        curEnd = e;
      }
    }
    total += curEnd - curStart;
    return total;
  }

  // Aggregate "active" throughput: bytes moved per second of time actually spent
  // transferring, measured over the trailing `windowMs`. Unlike dividing by
  // wall-clock, idle gaps between the player's burst downloads don't drag the
  // rate to zero — this reflects the link's real capacity. Bytes from transfers
  // straddling the window edge are prorated to the in-window fraction, and the
  // active time is the union of all transfer intervals (parallel video+audio
  // segments count their overlap once). transfers: [{ start, end, bytes }] in ms.
  function aggregateThroughput(transfers, now, windowMs) {
    if (!transfers || !transfers.length || !(windowMs > 0)) {
      return 0;
    }
    const windowStart = now - windowMs;
    let bytes = 0;
    const intervals = [];
    for (let i = 0; i < transfers.length; i += 1) {
      const tr = transfers[i];
      if (!tr || !(tr.bytes > 0) || !(tr.end > tr.start)) {
        continue;
      }
      const s = Math.max(tr.start, windowStart);
      const e = Math.min(tr.end, now);
      if (e <= s) {
        continue;
      }
      bytes += tr.bytes * ((e - s) / (tr.end - tr.start));
      intervals.push([s, e]);
    }
    return throughputMbps(bytes, unionDurationMs(intervals));
  }

  // Bare host[:port] of a URL, for diagnostics that must never carry the query
  // string — segment URLs pack the viewer's mid, buvid, IP-derived oi and signed
  // access tokens there, and the report is meant to be shared. "" on failure.
  // The speed chart is one line, coloured by server. A run is a stretch of
  // samples from one server, and this returns the run the next sample belongs
  // to: `last`, or a new one. `left` marks a run the video moved away from,
  // which the chart draws in the slow colour. Opening another video starts a
  // new run too, but says nothing about the server of the last one.
  function serverRun(last, cid, host) {
    if (!last) {
      return { cid: cid, host: host, left: false };
    }
    // Samples from before the first request belong to the server it goes to.
    if (last.cid === null || (last.cid === cid && !last.host)) {
      last.cid = cid;
      last.host = host;
      return last;
    }
    if (last.cid === cid && last.host === host) {
      last.left = false;
      return last;
    }
    last.left = last.cid === cid;
    return { cid: cid, host: host, left: false };
  }

  function hostOf(value) {
    try {
      return new URL(String(value)).host;
    } catch (_) {
      return "";
    }
  }

  // Pure ranking of probed hosts. samples: [{host, ttfb:number|null,
  // mbps?:number, ok:bool}]. Healthy hosts first; failures sink to the bottom.
  //
  // Transfer rate decides when it was measured, and TTFB only breaks ties. Time
  // to first byte is mostly RTT, and on these hosts it swings about tenfold
  // between back-to-back samples of the same host — ranking on it let a mainland
  // mirror that answered headers promptly outrank an overseas one that actually
  // moves 3-4x the bytes. What a stalling player needs is sustained throughput.
  function rankHosts(samples) {
    return (samples || [])
      .slice()
      .sort(function compare(a, b) {
        const aOk = a.ok && (typeof a.mbps === "number" || typeof a.ttfb === "number");
        const bOk = b.ok && (typeof b.mbps === "number" || typeof b.ttfb === "number");
        if (aOk !== bOk) {
          return aOk ? -1 : 1;
        }
        if (!aOk) {
          return 0;
        }
        const aRate = typeof a.mbps === "number" ? a.mbps : 0;
        const bRate = typeof b.mbps === "number" ? b.mbps : 0;
        if (aRate !== bRate) {
          return bRate - aRate;
        }
        const aLat = typeof a.ttfb === "number" ? a.ttfb : Infinity;
        const bLat = typeof b.ttfb === "number" ? b.ttfb : Infinity;
        return aLat - bLat;
      })
      .map(function pickHost(sample) {
        return cleanHost(sample.host);
      });
  }

  function rewriteObject(value, rawConfig, state, depth, seen) {
    const config = normalizeConfig(rawConfig);
    const tracker = state || { changed: false, rewrites: [] };
    const level = depth || 0;
    const visited = seen || new WeakSet();

    if (!config.enabled || value == null || level > config.maxDepth) {
      return value;
    }

    if (typeof value === "string") {
      const detail = rewriteUrlDetail(value, config);
      if (detail.changed) {
        tracker.changed = true;
        tracker.rewrites.push(detail);
      }
      return detail.url;
    }

    if (typeof value !== "object") {
      return value;
    }

    if (visited.has(value)) {
      return value;
    }
    visited.add(value);

    if (Array.isArray(value)) {
      for (let index = 0; index < value.length; index += 1) {
        value[index] = rewriteObject(value[index], config, tracker, level + 1, visited);
      }
      return value;
    }

    for (const key of Object.keys(value)) {
      value[key] = rewriteObject(value[key], config, tracker, level + 1, visited);
    }

    return value;
  }

  // Live playurl payloads (getRoomPlayInfo) don't carry full media URLs — each
  // stream/format/codec entry lists candidate hosts in url_info: [{host, extra}].
  // A host like "https://xy…xy.mcdn.bilivideo.cn:486" is a residential PCDN node;
  // slow for overseas viewers. This decides "is this live host slow" from the
  // same behavioral signals as classify(), minus the media-path requirement.
  function isSlowLiveHost(hostValue, extra, rawConfig) {
    const config = normalizeConfig(rawConfig);
    const raw = String(hostValue || "");
    let url;
    try {
      url = new URL(raw.indexOf("://") !== -1 ? raw : "https://" + raw.replace(/^\/\//, ""));
    } catch (_) {
      return false;
    }
    const hostname = url.hostname.toLowerCase();
    if (IP_RE.test(hostname) || XY_MCDN_RE.test(hostname) ||
        isMcdnHost(hostname) || isKnownP2pHost(hostname)) {
      return true;
    }
    if (config.portHeuristic && hasNonDefaultPort(url)) {
      return true;
    }
    return typeof extra === "string" && /(?:^|[?&])os=mcdn(?:&|$)/i.test(extra);
  }

  // Drop PCDN/MCDN entries from live url_info host lists, keeping the official
  // CDN entries the player can fail over to. Never removes the last usable host:
  // if every entry looks slow, the list is left untouched. Returns rewrite-shaped
  // entries ({original, url, reason}) so callers can log them like URL rewrites.
  function filterLiveUrlInfo(payload, rawConfig, depth, seen) {
    const config = normalizeConfig(rawConfig);
    const level = depth || 0;
    const visited = seen || new WeakSet();
    const result = { changed: false, rewrites: [] };

    if (!config.enabled || config.mode === "off" ||
        payload == null || typeof payload !== "object" ||
        level > config.maxDepth || visited.has(payload)) {
      return result;
    }
    visited.add(payload);

    const list = payload.url_info;
    if (Array.isArray(list) && list.length > 1 &&
        list.every(function (item) { return item && typeof item.host === "string"; })) {
      const kept = list.filter(function (item) {
        return !isSlowLiveHost(item.host, item.extra, config);
      });
      if (kept.length > 0 && kept.length < list.length) {
        list.forEach(function (item) {
          if (kept.indexOf(item) === -1) {
            result.rewrites.push({
              changed: true,
              original: item.host,
              url: kept[0].host,
              reason: "live-pcdn-filter"
            });
          }
        });
        list.length = 0;
        kept.forEach(function (item) { list.push(item); });
        result.changed = true;
      }
    }

    const keys = Array.isArray(payload)
      ? payload.map(function (_, i) { return i; })
      : Object.keys(payload);
    for (let i = 0; i < keys.length; i += 1) {
      const child = filterLiveUrlInfo(payload[keys[i]], config, level + 1, visited);
      if (child.changed) {
        result.changed = true;
        result.rewrites = result.rewrites.concat(child.rewrites);
      }
    }
    return result;
  }

  function rewriteJsonText(text, rawConfig) {
    const state = { changed: false, rewrites: [] };
    const parsed = JSON.parse(text);
    rewriteObject(parsed, rawConfig, state);

    return {
      changed: state.changed,
      text: state.changed ? JSON.stringify(parsed) : text,
      value: parsed,
      rewrites: state.rewrites
    };
  }

  return {
    SCHEMA_VERSION,
    CDN_HOSTS,
    CANDIDATE_POOL,
    ACCENT_KEYS,
    FORMER_ACCENTS,
    THEME_MODES,
    DEFAULT_CONFIG,
    normalizeConfig,
    hasMediaSignal: hasBiliMediaSignal,
    classify,
    isSlowLiveHost,
    filterLiveUrlInfo,
    selectTarget,
    throughputMbps,
    isLinkTransfer,
    unionDurationMs,
    aggregateThroughput,
    serverRun,
    hostOf,
    rankHosts,
    rewriteJsonText,
    rewriteObject,
    rewriteUrl,
    rewriteUrlDetail
  };
});

(function initBiliAcceleratorRouting(root, factory) {
  const routing = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = routing;
  }

  root.BiliAcceleratorRouting = routing;
})(typeof globalThis !== "undefined" ? globalThis : window, function createRouting() {
  "use strict";

  // The decisions behind VOD host routing, kept free of DOM and network so
  // they can be unit-tested. docs/vod-routing.md explains the numbers; the
  // page script feeds these functions what the player actually downloads.

  // How much of a fragment a race fetches from each contender. Big enough to
  // show a relaying edge for what it is, small enough that a race costs well
  // under a second of 1080P+ video per host.
  const RACE_BYTES = 768 * 1024;
  const RACE_TIMEOUT_MS = 4000;

  // 768 KB on a new connection is mostly slow start: a mirror across the
  // Pacific delivers it at about 5 Mbps and then carries 30 to 80. That is
  // enough to tell for an ordinary stream, but for a heavy one it favours the
  // nearest host, which may not carry the bitrate. So a race for a heavy stream
  // reads more, from one more host, and compares what each holds after its
  // first megabyte (docs/vod-routing.md).
  const HEAVY_STREAM_BPS = 12e6;
  const LONG_RACE_BYTES = 3 * 1024 * 1024;
  const LONG_RACE_MIN_BYTES = 2 * 1024 * 1024;
  const RAMP_BYTES = 1024 * 1024;
  const MIN_SUSTAINED_BYTES = 512 * 1024;
  // The nearest host finishes first and may be the slowest once the others are
  // up to speed, so they get this long to show it.
  const LONG_RACE_GRACE_MS = 1000;

  // Shaka Player's estimator settings: a sample needs 16 KB to count, the
  // estimate needs 128 KB in total, and the lower of a 2 s and a 5 s average
  // is used so it falls fast and recovers slowly.
  const EWMA_FAST_HALF_LIFE_S = 2;
  const EWMA_SLOW_HALF_LIFE_S = 5;
  const MIN_SAMPLE_BYTES = 16000;
  const MIN_TOTAL_BYTES = 128000;

  // A fragment in flight is "stuck" when it will finish after the buffer runs
  // out. Judge it only after it has shown a rate, and never on init or index
  // requests, which are a few KB.
  const STUCK_MIN_FRAGMENT_BYTES = 128 * 1024;
  const STUCK_MIN_TRANSFER_MS = 500;
  const STUCK_NO_FIRST_BYTE_MS = 1000;
  const STUCK_URGENT_BUFFER_S = 3;
  const STUCK_RATE_FACTOR = 1.3;
  const STUCK_MIN_REMAINING_MS = 1000;
  const STUCK_MARGIN_MS = 2000;

  // Sustained shortfall: measured goodput can't grow the buffer, and the
  // buffer is low enough that it matters.
  const SHORTFALL_RATE_FACTOR = 1.2;
  const SHORTFALL_MIN_BYTES = 4 * 1024 * 1024;
  const SHORTFALL_MIN_MS = 8000;
  const SHORTFALL_BUFFER_S = 30;

  const ERROR_WINDOW_MS = 30000;
  const ERROR_LIMIT = 2;

  // A challenger has to deliver the race bytes in two-thirds of the time the
  // current host needs for them. Races run on fresh connections, which
  // understates a mainland mirror's warm speed, so the margin is kept modest
  // and the new host's own traffic decides whether it keeps up.
  const SWITCH_GAIN = 1.5;
  const MAX_SWITCHES = 4;
  const SWITCH_BACKOFF_MS = 10000;
  // A short race can't tell which host will carry a heavy stream, so a switch
  // it made there is looked at again sooner.
  const SWITCH_RECHECK_MS = 3000;
  // What asking for a fragment again costs besides the download itself.
  const RESTART_MS = 300;
  const NO_SWITCH_COOLDOWN_MS = 15000;
  const MAX_COOLDOWN_MS = 120000;
  const LOST_RACE_REST_MS = 60000;

  const HISTORY_HALF_LIFE_MS = 3 * 24 * 60 * 60 * 1000;
  // Host speed follows the hour in China: the same overseas edge moved one
  // file at 1.1 Mbps at 18:40 Beijing and 10-19 Mbps at 03:50. History also
  // keeps a record per Beijing time band. A band sees about a third of the
  // samples, so it decays more slowly, and until it holds a few samples it is
  // blended with the all-hours record, which counts as BAND_PRIOR samples.
  const BAND_HALF_LIFE_MS = 7 * 24 * 60 * 60 * 1000;
  const BAND_PRIOR = 1;
  const BEIJING_UTC_OFFSET_H = 8;
  const RECENT_FAILURE_MS = 60 * 60 * 1000;
  const EXPLORE_RATE = 0.2;
  const UNKNOWN_HOST_MBPS = 10;

  const AUDIO_ID_RE = /^30(2\d\d|25\d)$/;

  // ---- fragment identity ---------------------------------------------------

  // The file name identifies the same bytes on every host: issued URLs and
  // host swaps share the path, and only the query (the signature) differs.
  function fileKey(value) {
    let url;
    try {
      url = new URL(String(value || ""));
    } catch (_) {
      return null;
    }
    const name = url.pathname.slice(url.pathname.lastIndexOf("/") + 1);
    return /\.(m4s|mp4|flv)$/i.test(name) ? name : null;
  }

  // "42231991605-1-30102.m4s" and "42242147914_qe1-1-30032.m4s" -> the cid.
  function cidOf(key) {
    const m = /^(\d+)/.exec(String(key || ""));
    return m ? m[1] : null;
  }

  function repIdOf(key) {
    const m = /-(\d+)\.(?:m4s|mp4|flv)$/i.exec(String(key || ""));
    return m ? m[1] : null;
  }

  function parseRange(value) {
    const m = /bytes=(\d+)-(\d*)/i.exec(String(value || ""));
    if (!m) {
      return null;
    }
    const start = Number(m[1]);
    const end = m[2] === "" ? NaN : Number(m[2]);
    return { start, end, length: isNaN(end) ? NaN : end - start + 1 };
  }

  function hostOf(value) {
    try {
      return new URL(String(value)).host.toLowerCase();
    } catch (_) {
      return "";
    }
  }

  // ---- the session table ----------------------------------------------------

  // Where a playurl keeps its DASH manifest. A video page has it in `data`. A
  // bangumi page has it under `video_info`: in `result` for the playurl inline
  // in the page, and in `data` for the one it fetches on an episode change.
  function dashContainers(payload) {
    if (!payload || typeof payload !== "object") {
      return [];
    }
    const data = payload.data;
    const result = payload.result;
    return [data, data && data.video_info, result, result && result.video_info, payload]
      .filter(function (c) { return c && typeof c === "object" && c.dash && typeof c.dash === "object"; })
      .map(function (c) { return c.dash; });
  }

  // The bangumi page tests Widevine before it plays anything: a script asks
  // /ogv/player/pre/check/drm for a playurl and reads the head of two of its
  // files. The answer has an episode's shape, but it is a fixed test clip that
  // nothing on the page plays. It is told apart by coming alone: `data` holds
  // `video_info` and nothing else, where an episode's playurl also says which
  // episode it is (`arc`). The DRM field is required as well and would not do
  // alone, since a protected episode's playurl may carry it too.
  function isDrmCheck(payload) {
    const data = payload && typeof payload === "object" ? payload.data : null;
    if (!data || typeof data !== "object") {
      return false;
    }
    const info = data.video_info;
    return Object.keys(data).length === 1 && !!info && typeof info === "object" &&
      info.drm_tech_type != null;
  }

  // For every representation in a DASH playurl: its bitrate and the URL each
  // issued host was given for it, signature included. isUsable() lets the
  // caller keep PCDN and MCDN entries out; the table only ever routes toward
  // hosts Bilibili issued or UPOS mirrors that accept their signature.
  function buildTable(payload, isUsable) {
    const table = { cid: null, reps: {} };
    dashContainers(payload).forEach(function eachDash(dash) {
      const groups = [["video", dash.video], ["audio", dash.audio]];
      if (dash.dolby && Array.isArray(dash.dolby.audio)) {
        groups.push(["audio", dash.dolby.audio]);
      }
      if (dash.flac && dash.flac.audio) {
        groups.push(["audio", [dash.flac.audio]]);
      }
      groups.forEach(function eachGroup(group) {
        const kind = group[0];
        (Array.isArray(group[1]) ? group[1] : []).forEach(function eachRep(entry) {
          if (!entry || typeof entry !== "object") {
            return;
          }
          const base = entry.baseUrl || entry.base_url;
          const backups = entry.backupUrl || entry.backup_url || [];
          const urls = [base].concat(Array.isArray(backups) ? backups : []).filter(function (u) {
            return typeof u === "string";
          });
          const key = urls.map(fileKey).filter(Boolean)[0];
          if (!key) {
            return;
          }
          const rep = table.reps[key] || {
            key,
            id: entry.id,
            kind,
            bandwidth: Number(entry.bandwidth) || 0,
            codecs: entry.codecs || "",
            urls: {},
            issued: []
          };
          urls.forEach(function eachUrl(u) {
            const host = hostOf(u);
            if (!host || fileKey(u) !== key || (isUsable && !isUsable(u))) {
              return;
            }
            if (!rep.urls[host]) {
              rep.urls[host] = u;
              rep.issued.push(host);
            }
          });
          table.reps[key] = rep;
          table.cid = table.cid || cidOf(key);
        });
      });
    });
    return Object.keys(table.reps).length ? table : null;
  }

  function isAkamai(host) {
    return /\.akamaized\.net$/i.test(host || "");
  }

  // A UPOS mirror accepts any other UPOS host's signed path; Akamai accepts only
  // the URL issued for it.
  function isUposHost(host) {
    return /^upos-[a-z0-9-]+\.bilivideo\.com$/i.test(host || "");
  }

  // The URL of a representation's bytes on `host`: its own issued URL if it has
  // one, else a host swap of an issued UPOS URL. null when neither exists.
  function urlFor(rep, host) {
    if (!rep || !host) {
      return null;
    }
    if (rep.urls[host]) {
      return rep.urls[host];
    }
    if (!isUposHost(host)) {
      return null;
    }
    const source = rep.issued.filter(isUposHost).map(function (h) { return rep.urls[h]; })[0];
    if (!source) {
      return null;
    }
    try {
      const next = new URL(source);
      next.host = host;
      return next.toString();
    } catch (_) {
      return null;
    }
  }

  // Every host a representation can be fetched from: what Bilibili issued,
  // then the pool mirrors a swap can reach.
  function candidatesFor(rep, pool) {
    if (!rep) {
      return [];
    }
    const out = rep.issued.slice();
    (pool || []).forEach(function (h) {
      const host = String(h || "").toLowerCase();
      if (host && out.indexOf(host) === -1 && urlFor(rep, host)) {
        out.push(host);
      }
    });
    return out;
  }

  // ---- goodput --------------------------------------------------------------

  function createEwma(halfLifeS) {
    const alpha = Math.exp(Math.log(0.5) / halfLifeS);
    let estimate = 0;
    let totalWeight = 0;
    return {
      sample: function (weight, value) {
        const adjAlpha = Math.pow(alpha, weight);
        estimate = value * (1 - adjAlpha) + adjAlpha * estimate;
        totalWeight += weight;
      },
      get: function () {
        const zeroFactor = 1 - Math.pow(alpha, totalWeight);
        return zeroFactor > 0 ? estimate / zeroFactor : 0;
      }
    };
  }

  // Bits per second the player got from one host, from whole requests: bytes
  // over the time from send to the last byte, first-byte wait included, since
  // the player pays for that on every fragment.
  function createEstimator() {
    const fast = createEwma(EWMA_FAST_HALF_LIFE_S);
    const slow = createEwma(EWMA_SLOW_HALF_LIFE_S);
    let bytes = 0;
    let ms = 0;
    return {
      sample: function (durationMs, numBytes) {
        if (!(durationMs > 0) || !(numBytes >= MIN_SAMPLE_BYTES)) {
          return false;
        }
        const bps = 8000 * numBytes / durationMs;
        fast.sample(durationMs / 1000, bps);
        slow.sample(durationMs / 1000, bps);
        bytes += numBytes;
        ms += durationMs;
        return true;
      },
      estimate: function () {
        return bytes >= MIN_TOTAL_BYTES ? Math.min(fast.get(), slow.get()) : null;
      },
      bytes: function () { return bytes; },
      ms: function () { return ms; }
    };
  }

  // Rate over the recent part of an in-flight transfer, from progress samples
  // [[timeMs, loadedBytes], ...]. Falls back to the whole transfer when the
  // window holds a single sample.
  function recentRate(samples, now, windowMs) {
    if (!samples || !samples.length) {
      return 0;
    }
    const last = samples[samples.length - 1];
    let first = samples[0];
    for (let i = samples.length - 1; i >= 0; i -= 1) {
      if (now - samples[i][0] <= windowMs) {
        first = samples[i];
      } else {
        break;
      }
    }
    if (first === last) {
      first = samples[0];
    }
    const dt = last[0] - first[0];
    return dt > 0 ? 8000 * (last[1] - first[1]) / dt : 0;
  }

  // The same over the window just past. recentRate() ends at the last sample,
  // so a transfer that has stopped still reads as fast; this one falls to 0.
  function heldRate(samples, now, windowMs) {
    const all = samples || [];
    const past = all.filter(function (s) { return now - s[0] >= windowMs; });
    const from = past.length ? past[past.length - 1] : all[0];
    const last = all[all.length - 1];
    return from && now > from[0] ? 8000 * (last[1] - from[1]) / (now - from[0]) : 0;
  }

  // ---- when to act ----------------------------------------------------------

  // What a request in flight has been getting. A fetch reports no progress
  // (`unmetered`), but one that has been answered and isn't finished has
  // received less than the whole fragment, which puts a ceiling on its rate.
  // The ceiling is what a challenger has to beat, so a race against a fetch
  // errs toward leaving the video where it is.
  function inflightRate(req, now) {
    const elapsed = Math.max(1, now - req.startedAt);
    if (req.unmetered) {
      return req.firstByteAt && req.total > 0 ? 8000 * req.total / elapsed : 0;
    }
    return req.loaded > 0 ? 8000 * req.loaded / elapsed : 0;
  }

  // A fragment request in flight, judged against the buffer it has to beat.
  //   req: { total, loaded, startedAt, firstByteAt, rateBps, unmetered }
  function stuckVerdict(req, now, requiredBps, bufferAheadS) {
    if (!req || !(req.total >= STUCK_MIN_FRAGMENT_BYTES) || !(requiredBps > 0)) {
      return null;
    }
    const bufferMs = Math.max(0, bufferAheadS || 0) * 1000;
    if (!req.firstByteAt) {
      const waited = now - req.startedAt;
      if (waited >= STUCK_NO_FIRST_BYTE_MS && bufferAheadS < STUCK_URGENT_BUFFER_S) {
        return { reason: "no-first-byte", waitedMs: waited };
      }
      return null;
    }
    if (req.unmetered) {
      // How much is left isn't known. The best guess for the time it still
      // needs is the time it has already taken.
      const elapsed = now - req.startedAt;
      const ceiling = inflightRate(req, now);
      if (ceiling < STUCK_RATE_FACTOR * requiredBps && elapsed > STUCK_MIN_REMAINING_MS &&
          elapsed > bufferMs - STUCK_MARGIN_MS) {
        return { reason: "overdue-fragment", rateBps: ceiling, remainingMs: elapsed };
      }
      return null;
    }
    const transferMs = now - req.firstByteAt;
    if (transferMs < STUCK_MIN_TRANSFER_MS && req.loaded < STUCK_MIN_FRAGMENT_BYTES) {
      return null;
    }
    const rate = req.rateBps > 0 ? req.rateBps : (transferMs > 0 ? 8000 * req.loaded / transferMs : 0);
    const remainingMs = rate > 0 ? (req.total - req.loaded) * 8000 / rate : Infinity;
    if (rate < STUCK_RATE_FACTOR * requiredBps && remainingMs > STUCK_MIN_REMAINING_MS &&
        remainingMs > bufferMs - STUCK_MARGIN_MS) {
      return { reason: "slow-fragment", rateBps: rate, remainingMs };
    }
    return null;
  }

  // What, if anything, should start a race now.
  //   input: { now, requiredBps, bufferAheadS, inflight: [req], estimateBps,
  //            measuredBytes, measuredMs, recentErrors }
  function evaluate(input) {
    const i = input || {};
    if (!(i.requiredBps > 0)) {
      return null;
    }
    if (i.recentErrors >= ERROR_LIMIT) {
      return { trigger: "errors" };
    }
    const inflight = i.inflight || [];
    for (let k = 0; k < inflight.length; k += 1) {
      if (stuckVerdict(inflight[k], i.now, i.requiredBps, i.bufferAheadS)) {
        return { trigger: "stuck", req: inflight[k] };
      }
    }
    const enough = i.measuredBytes >= SHORTFALL_MIN_BYTES || i.measuredMs >= SHORTFALL_MIN_MS;
    if (enough && i.estimateBps != null && i.estimateBps < SHORTFALL_RATE_FACTOR * i.requiredBps &&
        i.bufferAheadS < SHORTFALL_BUFFER_S) {
      return { trigger: "shortfall" };
    }
    return null;
  }

  // ---- choosing -------------------------------------------------------------

  // night 00-08, day 08-18, peak 18-24, Beijing time, for a wall-clock time.
  function beijingBand(epochMs) {
    if (typeof epochMs !== "number" || !isFinite(epochMs)) {
      return null;
    }
    const hour = ((Math.floor(epochMs / 3600000) + BEIJING_UTC_OFFSET_H) % 24 + 24) % 24;
    return hour >= 18 ? "peak" : (hour >= 8 ? "day" : "night");
  }

  // A host's expected rate. Given a band, the band's own record pulls the
  // all-hours one toward it as it gathers samples.
  function historyScore(history, host, band) {
    const rec = history && history.hosts && history.hosts[host];
    const all = rec && rec.n > 0 ? rec.mbps : null;
    const b = band && rec && rec.bands && rec.bands[band];
    if (!b || !(b.n > 0)) {
      return all;
    }
    if (all == null) {
      return b.mbps;
    }
    return (b.mbps * b.n + all * BAND_PRIOR) / (b.n + BAND_PRIOR);
  }

  function recentlyFailed(history, host, now) {
    const rec = history && history.hosts && history.hosts[host];
    return !!(rec && rec.lastFailAt && now - rec.lastFailAt < RECENT_FAILURE_MS);
  }

  // How a race is run. A request that has received nothing needs an answer
  // soon, so it gets the short race whatever the stream.
  //   input: { requiredBps, silent, available }, available being the bytes left
  //   in the stuck fragment, if there is one
  function racePlan(input) {
    const i = input || {};
    const available = i.available > 0 ? i.available : Infinity;
    const heavy = i.requiredBps > HEAVY_STREAM_BPS;
    const long = heavy && !i.silent && available >= LONG_RACE_MIN_BYTES;
    return {
      heavy,
      long,
      bytes: Math.min(long ? LONG_RACE_BYTES : RACE_BYTES, available),
      challengers: long ? 3 : 2
    };
  }

  // Record a contender's progress and, once it is past the ramp, the rate it
  // has held since.
  function noteRaceBytes(r, bytes, ms) {
    r.bytes = bytes;
    r.ms = ms;
    if (!r.ramped) {
      if (bytes >= RAMP_BYTES) {
        r.ramped = { bytes, ms };
      }
    } else if (bytes - r.ramped.bytes >= MIN_SUSTAINED_BYTES) {
      r.sustainedBps = (bytes - r.ramped.bytes) * 8000 / Math.max(1, ms - r.ramped.ms);
    }
  }

  // The results of a long race as raceVerdict() reads them: each host's time
  // for the race bytes at the rate it held. A host that hasn't finished counts
  // too once it has shown one. A host that finished without showing one, where
  // the body can't be read in pieces, counts by its average.
  function sustainedResults(results, raceBytes) {
    return (results || []).map(function (r) {
      const rate = r.sustainedBps > 0 ? r.sustainedBps : r.ok ? r.bytes * 8000 / Math.max(1, r.ms) : 0;
      return Object.assign({}, r, rate > 0
        ? { ok: true, bytes: raceBytes, ms: raceBytes * 8000 / rate }
        : { ok: false });
    });
  }

  // How long a fragment in flight may still take where it is before asking the
  // winner for all of it again is the quicker way. 0 means ask now.
  //   req: { total, loaded, startedAt, unmetered }, rateBps what it is getting,
  //   or what its host has been giving if it has only just begun
  function graceInFlight(req, now, rateBps, winnerBps) {
    if (!(winnerBps > 0) || !(req.total > 0)) {
      return 0;
    }
    const againMs = req.total * 8000 / winnerBps + RESTART_MS;
    let restMs = rateBps > 0 ? (req.total - (req.loaded || 0)) * 8000 / rateBps : Infinity;
    if (req.unmetered) {
      // How much of a fetch is left isn't known (see stuckVerdict).
      const elapsed = now - req.startedAt;
      restMs = Math.max(elapsed, restMs - elapsed);
    }
    return restMs < againMs ? againMs : 0;
  }

  // The hosts to race against the current one, two unless `count` says
  // otherwise. The other issued host comes first until it has been measured
  // this session: it is the player's own alternative and sometimes the best.
  // The rest go by history, with unknown hosts scored as ordinary so they still
  // get tried, and one race in five draws its last pick at random so history
  // keeps learning.
  //
  // Ties, which is every host before any history exists, go to mainland
  // mirrors. Bilibili assigns one overseas edge per region, so the overseas
  // mirrors it did not issue see little of that region's traffic and are cold,
  // while a mainland mirror sits next to origin and holds every file.
  //   input: { candidates, current, issued, measured, failed, lost, history,
  //            now, random, count }
  function pickChallengers(input) {
    const i = input || {};
    const count = i.count || 2;
    const now = i.now || 0;
    const rand = typeof i.random === "function" ? i.random : Math.random;
    const failed = i.failed || {};
    const lost = i.lost || {};
    const measured = i.measured || {};
    const pool = (i.candidates || []).filter(function (h) {
      return h && h !== i.current && !(failed[h] >= ERROR_LIMIT) &&
        !(lost[h] && now - lost[h] < LOST_RACE_REST_MS);
    });
    if (!pool.length) {
      return [];
    }
    const band = beijingBand(i.now);
    const failedLately = function (h) { return recentlyFailed(i.history, h, now) ? 1 : 0; };
    // An unknown host counts as the lower median of the measured ones, so it
    // never outranks a host already measured as good.
    const known = pool.filter(function (h) { return !failedLately(h); })
      .map(function (h) { return historyScore(i.history, h, band); })
      .filter(function (s) { return s != null; }).sort(function (a, b) { return a - b; });
    const typical = known.length ? known[Math.floor((known.length - 1) / 2)] : UNKNOWN_HOST_MBPS;
    const score = function (h) {
      const s = historyScore(i.history, h, band);
      return s == null ? typical : s;
    };
    const overseas = function (h) { return describeHost(h).region === "overseas" ? 1 : 0; };
    // Hosts that failed within the hour go last, whatever they scored before.
    const ordered = pool.slice().sort(function (a, b) {
      return (failedLately(a) - failedLately(b)) || (score(b) - score(a)) || (overseas(a) - overseas(b));
    });
    const picks = [];
    (i.issued || []).forEach(function (h) {
      if (picks.length < 1 && pool.indexOf(h) !== -1 && !measured[h]) {
        picks.push(h);
      }
    });
    ordered.forEach(function (h) {
      if (picks.length < count && picks.indexOf(h) === -1) {
        picks.push(h);
      }
    });
    if (picks.length === count && rand() < EXPLORE_RATE) {
      const rest = pool.filter(function (h) { return picks.indexOf(h) === -1; });
      if (rest.length) {
        picks[count - 1] = rest[Math.floor(rand() * rest.length) % rest.length];
      }
    }
    return picks;
  }

  // results: [{ host, ok, ms, bytes }]. The winner is the fastest complete
  // result; it replaces the current host only if it beat the time the current
  // host needs for the same bytes by SWITCH_GAIN.
  function raceVerdict(results, currentRateBps, raceBytes) {
    const done = (results || []).filter(function (r) { return r && r.ok && r.ms > 0; })
      .sort(function (a, b) { return a.ms - b.ms; });
    const bytes = raceBytes || RACE_BYTES;
    const currentMs = currentRateBps > 0 ? bytes * 8000 / currentRateBps : Infinity;
    if (!done.length) {
      return { winner: null, runnerUp: null, switchTo: null };
    }
    const winner = done[0];
    const better = winner.ms * SWITCH_GAIN <= currentMs;
    return {
      winner: winner.host,
      runnerUp: done[1] ? done[1].host : null,
      switchTo: better ? winner.host : null
    };
  }

  // A race for a stuck fragment answers two questions. The fragment goes to
  // the winner if the winner beats the stuck request. The video goes to the
  // winner only if it also beats what the current host has been delivering:
  // one request that hangs on a host that keeps up is a bad connection, not a
  // bad host (about one connection in ten to a mainland mirror takes 3 to 6 s
  // to set up). A host that already failed or hung within the error window
  // gets no credit for its past rate.
  //   returns raceVerdict's fields for the video, plus hostRateBps, the rate
  //   the video decision used, and retryOn: the host that takes just the stuck
  //   fragment while the video stays.
  function stuckRaceVerdict(results, stuckRateBps, sustainedBps, recentErrors, raceBytes) {
    const fragment = raceVerdict(results, stuckRateBps, raceBytes);
    const hostRateBps = recentErrors > 0 ? (stuckRateBps || 0) : Math.max(stuckRateBps || 0, sustainedBps || 0);
    const video = raceVerdict(results, hostRateBps, raceBytes);
    video.hostRateBps = hostRateBps;
    video.retryOn = !video.switchTo && fragment.switchTo ? fragment.switchTo : null;
    return video;
  }

  // Time before the next race: after a switch it doubles with each one; after
  // a race that changed nothing it doubles too, up to two minutes. "recheck" is
  // a switch made on a heavy stream by a short race.
  function nextCooldown(kind, switches, previousMs) {
    if (kind === "switch" || kind === "recheck") {
      return (kind === "switch" ? SWITCH_BACKOFF_MS : SWITCH_RECHECK_MS) * Math.pow(2, Math.max(0, switches - 1));
    }
    return Math.min(MAX_COOLDOWN_MS, previousMs ? previousMs * 2 : NO_SWITCH_COOLDOWN_MS);
  }

  // ---- history --------------------------------------------------------------

  // Folds one sample into a decaying average { mbps, n, at }.
  function decayedAverage(rec, mbps, now, halfLifeMs) {
    const age = Math.max(0, now - (rec.at || now));
    const nEff = rec.n * Math.pow(0.5, age / halfLifeMs);
    rec.mbps = (rec.mbps * nEff + mbps) / (nEff + 1);
    rec.n = nEff + 1;
    rec.at = now;
    return rec;
  }

  function recordSample(history, host, mbps, now) {
    const h = history && typeof history === "object" ? history : {};
    h.hosts = h.hosts || {};
    const rec = decayedAverage(h.hosts[host] || { mbps: 0, n: 0, at: now }, mbps, now, HISTORY_HALF_LIFE_MS);
    const band = beijingBand(now);
    if (band) {
      rec.bands = rec.bands && typeof rec.bands === "object" ? rec.bands : {};
      rec.bands[band] = decayedAverage(rec.bands[band] || { mbps: 0, n: 0, at: now }, mbps, now, BAND_HALF_LIFE_MS);
    }
    h.hosts[host] = rec;
    return h;
  }

  function recordFailure(history, host, now) {
    const h = history && typeof history === "object" ? history : {};
    h.hosts = h.hosts || {};
    const rec = h.hosts[host] || { mbps: 0, n: 0, at: now };
    rec.lastFailAt = now;
    h.hosts[host] = rec;
    return h;
  }

  // ---- labels ---------------------------------------------------------------

  const VENDORS = {
    cos: "tencent", tx: "tencent", ali: "alibaba", hw: "huawei", "08c": "huawei",
    bos: "baidu", bd: "baidu", akam: "akamai"
  };

  // What a host is, for the panel: which side of the Pacific and whose cloud.
  function describeHost(host) {
    const h = String(host || "").toLowerCase();
    if (isAkamai(h)) {
      return { region: "overseas", vendor: "akamai", id: "akamai" };
    }
    let m = /^upos-[a-z]+-mirror([a-z0-9]+?)(ov)?\.bilivideo\.com$/.exec(h);
    if (m) {
      return { region: m[2] ? "overseas" : "mainland", vendor: VENDORS[m[1]] || null, id: m[1] + (m[2] || "") };
    }
    m = /^upos-tf-all-([a-z]+)\.bilivideo\.com$/.exec(h);
    if (m) {
      return { region: "mainland", vendor: VENDORS[m[1]] || null, id: "tf-" + m[1] };
    }
    return { region: null, vendor: null, id: h.split(".")[0] || h };
  }

  return {
    RACE_BYTES,
    RACE_TIMEOUT_MS,
    LONG_RACE_BYTES,
    LONG_RACE_GRACE_MS,
    MAX_SWITCHES,
    ERROR_WINDOW_MS,
    SHORTFALL_RATE_FACTOR,
    SWITCH_GAIN,
    AUDIO_ID_RE,
    fileKey,
    cidOf,
    repIdOf,
    parseRange,
    dashContainers,
    isDrmCheck,
    buildTable,
    urlFor,
    candidatesFor,
    createEstimator,
    recentRate,
    heldRate,
    inflightRate,
    stuckVerdict,
    evaluate,
    racePlan,
    noteRaceBytes,
    sustainedResults,
    graceInFlight,
    pickChallengers,
    raceVerdict,
    stuckRaceVerdict,
    nextCooldown,
    historyScore,
    beijingBand,
    recentlyFailed,
    recordSample,
    recordFailure,
    describeHost
  };
});

(function initBiliAcceleratorThemes(root, factory) {
  const themes = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = themes;
  }

  root.BiliAcceleratorThemes = themes;
})(typeof globalThis !== "undefined" ? globalThis : window, function createThemes() {
  "use strict";

  // The mark and the colour themes, shared by the in-page panel and the
  // extension popup. The mark is a play button cut in two by a wave that
  // climbs from a low server to a high one. The upper piece stands for a
  // server that keeps up and the lower one for a server that doesn't, and the
  // panel uses the theme's two colours in the same sense.

  // Paths in a 24-unit box. `outline` is the uncut button: the badge's rim
  // follows it, so the rim stays closed where the wave meets the edge.
  // docs/assets/logo.svg holds the full-size drawing.
  const MARK = Object.freeze({
    up: "M4.2 4.72A1.8 1.8 0 0 1 6.9 3.16L14.06 7.29A.42 .42 0 0 1 14.22 7.87L14.09 8.08A3.03 3.03 0 0 1 11.57 9.6A5.08 5.08 0 0 0 7.44 11.98A3.03 3.03 0 0 1 4.87 13.41L4.62 13.41A.42 .42 0 0 1 4.2 12.99Z",
    down: "M4.2 15.88A.42 .42 0 0 1 4.62 15.46L4.87 15.46A5.08 5.08 0 0 0 9.18 13.07A3.03 3.03 0 0 1 11.64 11.64A5.08 5.08 0 0 0 15.87 9.11L15.99 8.89A.42 .42 0 0 1 16.57 8.74L19.51 10.44A1.8 1.8 0 0 1 19.51 13.56L6.9 20.84A1.8 1.8 0 0 1 4.2 19.28Z",
    outline: "M4.2 4.72A1.8 1.8 0 0 1 6.9 3.16L19.51 10.44A1.8 1.8 0 0 1 19.51 13.56L6.9 20.84A1.8 1.8 0 0 1 4.2 19.28Z"
  });

  const CHAMPAGNE = "url(#ba-champagne) #f4dfa6";
  const GOLD = "url(#ba-gold) #c2963f";

  // Pairs are [light panel, dark panel].
  //   fast   switches and the chart while the server keeps up
  //   slow   the chart while it doesn't; both are 3:1 or better on the panel
  //   act    fill of the action button, 4.5:1 or better against `on`
  //   badge  rim, upper and lower piece; the same on every page
  const THEMES = Object.freeze({
    duo: {
      fast: ["#0091cc", "#22b8f0"], slow: ["#e8557f", "#ff86a6"], act: ["#007db0", "#22b8f0"],
      badge: { rim: "#ffffff", up: "#0b98d8", down: "#f2557f" }
    },
    navy: {
      fast: ["#14295c", "#d5ecfb"], slow: ["#1a86d3", "#4aa8f0"],
      badge: { rim: "#d5ecfb", up: "#14295c", down: "#1784d0" }
    },
    vermilion: {
      fast: ["#1d1a18", "#fbf1e3"], slow: ["#e5431f", "#ff7f5a"],
      badge: { rim: "#fbf1e3", up: "#1d1a18", down: "#f04a24" }
    },
    forest: {
      fast: ["#0f6b54", "#5fd6b0"], slow: ["#e05a43", "#ff8f7a"],
      badge: { rim: "#e3f3ea", up: "#0f6b54", down: "#e8624b" }
    },
    indigo: {
      fast: ["#33256e", "#dcd2ff"], slow: ["#8364ec", "#a48cff"],
      badge: { rim: "#ebe5ff", up: "#33256e", down: "#8364ec" }
    },
    wine: {
      fast: ["#7a1537", "#ffd3df"], slow: ["#e0557f", "#ff86a8"],
      badge: { rim: "#ffe6ed", up: "#7a1537", down: "#e55f87" }
    },
    // Black and gold: metallic pieces, gold on the buttons, a near-black dark
    // panel, and a redder warning dot, because amber is too close to gold.
    // Each gradient carries a flat colour to fall back on.
    gold: {
      fast: ["#0e0e0f", "#f4dfa6"], slow: ["#9c7628", "#cba04a"], on: ["#f4dfa6", "#17140c"],
      mark: [["#0e0e0f", GOLD], [CHAMPAGNE, GOLD]],
      badge: { rim: "#0e0e0f", up: CHAMPAGNE, down: GOLD },
      warn: "#e4502a",
      darkSurface: { "--ba-surface": "#0e0e0f", "--ba-hair": "#2b2922" }
    }
  });

  const ON = ["#ffffff", "#10161c"];
  const WARN = "#e8910c";

  // The gradients `gold` paints with. They have to be in the same document or
  // shadow tree as the shapes that use them.
  const GRADIENTS = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs>" +
    "<linearGradient id=\"ba-champagne\" x1=\".25\" y1=\".07\" x2=\".75\" y2=\".93\"><stop stop-color=\"#fff3cf\"/><stop offset=\"1\" stop-color=\"#ecd08a\"/></linearGradient>" +
    "<linearGradient id=\"ba-gold\" x1=\".41\" y1=\".01\" x2=\".59\" y2=\".99\"><stop stop-color=\"#e0b24e\"/><stop offset=\"1\" stop-color=\"#a87c2c\"/></linearGradient>" +
    "</defs></svg>";

  // The theme as CSS custom properties, for a light or a dark panel.
  function colors(key, dark) {
    const theme = Object.prototype.hasOwnProperty.call(THEMES, key) ? THEMES[key] : THEMES.duo;
    const i = dark ? 1 : 0;
    const mark = theme.mark ? theme.mark[i] : [theme.fast[i], theme.slow[i]];
    return Object.assign({
      "--ba-fast": theme.fast[i],
      "--ba-slow": theme.slow[i],
      "--ba-act": (theme.act || theme.fast)[i],
      "--ba-on": (theme.on || ON)[i],
      "--ba-up": mark[0],
      "--ba-down": mark[1],
      "--ba-badge-rim": theme.badge.rim,
      "--ba-badge-up": theme.badge.up,
      "--ba-badge-down": theme.badge.down,
      "--ba-badge-warn": theme.warn || WARN
    }, dark ? theme.darkSurface : null);
  }

  return { MARK, THEMES, GRADIENTS, colors };
});

(function installBiliAccelerator(root) {
  "use strict";

  const core = root.BiliAcceleratorCore;
  const routing = root.BiliAcceleratorRouting;
  const themes = root.BiliAcceleratorThemes;
  if (!core || !routing || !themes || root.__BILI_ACCELERATOR_INSTALLED__) {
    return;
  }
  root.__BILI_ACCELERATOR_INSTALLED__ = true;

  const VERSION = "0.6.0";
  const STORAGE_KEY = "biliAccelerator.config.v2";
  const LEGACY_KEY = "biliAccelerator.config.v1";
  // Per-host history of measured delivery, per region. It only orders the
  // hosts a race tries; nothing is ever picked from it without a race.
  const HISTORY_PREFIX = "biliAccelerator.hosts.v1.";
  // Rankings cached by 0.4.x. Nothing reads them any more.
  const LEGACY_RANK_PREFIX = "biliAccelerator.rank.";
  const BUTTON_ID = "bili-accelerator-button";
  const PANEL_ID = "bili-accelerator-panel";
  const IMMERSED_CLASS = "ba-immersed";
  const LIFTED_CLASS = "ba-lifted";
  const REVEAL_HOTZONE = 150;
  const REVEAL_TIMEOUT = 2600;
  // How long the badge shows after a page opens. It is how people tell that
  // the script is installed, so it can't start out hidden.
  const INTRO_TIMEOUT = 6000;
  const STALL_GRACE_MS = 2500;
  const ENGINE_TICK_MS = 500;
  // After a synthetic timeout the player retries the same range at once. If
  // no retry shows up this soon, the technique isn't working in this browser
  // and the page stops using it.
  const RETRY_WINDOW_MS = 3000;
  // A request that fails on the active host sends its retry elsewhere for this
  // long, so taking over routing never disables the player's own failover.
  const AVOID_MS = 3000;
  // How long a finished fetch waits before it counts. A connection that breaks
  // mid-body can look finished; the player then asks for the range again at once.
  const FETCH_SETTLE_MS = 150;
  // A fetch and its timing entry start within a few ms of each other. A test
  // of the current server asks for the same URL, later.
  const TIMING_MATCH_MS = 200;
  // The player gives a fragment at least 5 s before it times out. It drops one
  // sooner than that only because it no longer wants it.
  const PLAYER_TIMEOUT_MS = 4500;
  const MANUAL_SPACING_MS = 10000;
  const VERDICT_NOTE_MS = 12000;
  const MAX_SESSIONS = 4;

  const nativeJsonParse = JSON.parse;
  const nativeFetch = root.fetch;
  const NativeXHR = root.XMLHttpRequest;

  let immersive = false;
  let revealTimer = null;
  let revealUntil = 0;
  let introPending = false;
  let badgeHovered = false;
  let badgeFocused = false;
  let shownStatus = "";
  let playerObserver = null;
  let observedContainer = null;
  let watchedVideo = null;
  let stallTimer = null;

  const state = {
    rewrites: [],
    rewriteCount: 0,
    lastSource: "",
    status: "idle",
    stalls: 0,
    switches: 0,
    races: 0,
    p2pBlocked: 0,
    // Distinct P2P/PCDN hosts kept out of playback, for the panel's count.
    p2pAvoided: {},
    installedAt: new Date().toISOString()
  };

  // ---- config -------------------------------------------------------------

  // The panel speaks the browser's language until a language is saved, which
  // happens with the first setting the viewer changes.
  function browserLang() {
    const tag = root.navigator && root.navigator.language;
    return /^zh\b/i.test(tag || "") ? "zh" : "en";
  }

  function loadConfig() {
    const fresh = { lang: browserLang() };
    try {
      const stored = root.localStorage.getItem(STORAGE_KEY) ||
        root.localStorage.getItem(LEGACY_KEY);
      return core.normalizeConfig(Object.assign(fresh, stored ? JSON.parse(stored) : null));
    } catch (_) {
      return core.normalizeConfig(fresh);
    }
  }

  let config = loadConfig();

  function saveConfig(nextConfig, fromExtension) {
    config = core.normalizeConfig(nextConfig);
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (_) {
      // storage may be unavailable; in-memory config still applies.
    }
    // The extension keeps its own copy of the settings its popup shows, and
    // sends it to every page that loads. Tell it about a change made here, or
    // that copy would undo the change on the next page.
    if (!fromExtension) {
      tellExtension({ enabled: config.enabled, lang: config.lang, accent: config.accent });
    }
  }

  function tellExtension(saved) {
    if (typeof root.postMessage === "function") {
      root.postMessage({ __biliAccel: "saved", config: saved }, root.location.origin);
    }
  }

  // ---- panel appearance ---------------------------------------------------

  // The two pieces of the mark. The header fills them with --ba-up and
  // --ba-down, the badge with its own pair.
  const MARK_PIECES = "<path class=\"ba-up\" d=\"" + themes.MARK.up + "\"/>" +
    "<path class=\"ba-down\" d=\"" + themes.MARK.down + "\"/>";
  // The mark 1.5 times larger inside the 40px badge, on a rim that follows
  // the outline of the uncut play button.
  const BADGE_SVG = "<svg viewBox=\"0 0 40 40\" aria-hidden=\"true\"><g transform=\"translate(2.6 1.9) scale(1.5)\">" +
    "<path class=\"ba-rim\" d=\"" + themes.MARK.outline + "\"/>" + MARK_PIECES + "</g></svg>";

  const CHEVRON = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 5'%3E%3Cpath d='M1 1l3 3 3-3' fill='none' stroke='COLOR' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";

  // Surface tokens per resolved theme; the colour theme is layered on top.
  // --ba-ink-soft is the lightest grey any text uses: 5.7:1 on the light panel
  // and 6.8:1 on the dark one.
  const SURFACES = {
    light: {
      "--ba-surface": "#ffffff", "--ba-ink": "#14202b", "--ba-ink-soft": "#5c6874",
      "--ba-hair": "#e6ebf0", "--ba-ctl": "#d3dbe3", "--ba-off": "#c3ccd5", "--ba-badge-off": "#ffffff",
      "--ba-shadow": "0 0 0 1px rgba(20,32,43,.07),0 16px 40px rgba(20,32,43,.18)",
      "--ba-chevron": CHEVRON.replace("COLOR", "%235c6874")
    },
    dark: {
      "--ba-surface": "#171b21", "--ba-ink": "#e8edf2", "--ba-ink-soft": "#97a3af",
      "--ba-hair": "#282f38", "--ba-ctl": "#38414c", "--ba-off": "#48525e", "--ba-badge-off": "#2a323b",
      "--ba-shadow": "0 0 0 1px rgba(255,255,255,.08),0 16px 40px rgba(0,0,0,.5)",
      "--ba-chevron": CHEVRON.replace("COLOR", "%2397a3af")
    }
  };

  // The speed canvas can't cheaply read CSS vars per frame, so applyTheme caches
  // the colours it needs.
  const speedPaint = { fast: "#0091cc", slow: "#e8557f", off: "#c3ccd5", soft: "#5c6874", surface: "#ffffff" };

  function resolveTheme() {
    if (config.theme === "light" || config.theme === "dark") {
      return config.theme;
    }
    try {
      return root.matchMedia && root.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark" : "light";
    } catch (_) {
      return "light";
    }
  }

  // Push the colour theme and the surface onto the shadow host as CSS custom
  // properties; the panel styles read them through var(). Custom properties
  // inherit across the shadow boundary, so setting them on the host is enough.
  function applyTheme() {
    const host = document.getElementById(BUTTON_ID);
    if (!host) {
      return;
    }
    const theme = resolveTheme() === "dark" ? "dark" : "light";
    const surface = Object.assign({}, SURFACES[theme], themes.colors(config.accent, theme === "dark"));
    Object.keys(surface).forEach(function (name) {
      host.style.setProperty(name, surface[name]);
    });
    // Native parts the panel doesn't draw itself (a scrollbar, a <select>'s
    // open list) follow the panel's theme rather than the page's.
    host.style.setProperty("color-scheme", theme);
    speedPaint.fast = surface["--ba-fast"];
    speedPaint.slow = surface["--ba-slow"];
    speedPaint.off = surface["--ba-off"];
    speedPaint.soft = surface["--ba-ink-soft"];
    speedPaint.surface = surface["--ba-surface"];
    drawSpeed();
    updateAppearanceControls();
  }

  function watchSystemTheme() {
    try {
      const mq = root.matchMedia("(prefers-color-scheme: dark)");
      const onChange = function () {
        if (config.theme === "system") {
          applyTheme();
        }
      };
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", onChange);
      } else if (typeof mq.addListener === "function") {
        mq.addListener(onChange);
      }
    } catch (_) {
      // matchMedia unavailable — system theme just won't live-update.
    }
  }

  // One of two values, side by side. options: [{ value, key | text }], where
  // `key` names a string to translate and `text` is shown as it is.
  function createSegToggle(id, options, activeIndex, onSelect) {
    const seg = document.createElement("div");
    seg.className = "ba-seg";
    seg.id = id;
    options.forEach(function (opt, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ba-seg-opt";
      if (opt.key) {
        btn.dataset.i18n = opt.key;
      }
      btn.textContent = opt.key ? t(opt.key) : opt.text;
      btn.setAttribute("aria-pressed", i === activeIndex ? "true" : "false");
      btn.addEventListener("click", function () { onSelect(opt.value, i); });
      seg.appendChild(btn);
    });
    return seg;
  }

  function setSegActive(seg, index) {
    if (!seg) {
      return;
    }
    seg.querySelectorAll(".ba-seg-opt").forEach(function (opt, i) {
      opt.setAttribute("aria-pressed", i === index ? "true" : "false");
    });
  }

  function regionKey() {
    try {
      return (Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown") +
        "|" + (root.navigator && root.navigator.language || "");
    } catch (_) {
      return "unknown";
    }
  }

  function loadHistory() {
    try {
      const raw = root.localStorage.getItem(HISTORY_PREFIX + regionKey());
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" && parsed.hosts && typeof parsed.hosts === "object"
        ? parsed
        : { hosts: {} };
    } catch (_) {
      return { hosts: {} };
    }
  }

  function saveHistory() {
    try {
      root.localStorage.setItem(HISTORY_PREFIX + regionKey(), JSON.stringify(engine.history));
    } catch (_) {
      // best effort; history only orders race contenders.
    }
  }

  function dropLegacyRankings() {
    try {
      const store = root.localStorage;
      const doomed = [];
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        if (key && key.indexOf(LEGACY_RANK_PREFIX) === 0) {
          doomed.push(key);
        }
      }
      doomed.forEach(function (key) { store.removeItem(key); });
    } catch (_) {}
  }

  // ---- rewrite plumbing ---------------------------------------------------

  const P2P_REASONS = ["pcdn-host", "mcdn-host", "mcdn-proxy", "szbdyd-source", "live-pcdn-filter", "pcdn-promote"];

  function record(rewrites, source) {
    if (!rewrites || rewrites.length === 0) {
      return;
    }
    state.lastSource = source;
    state.rewriteCount += rewrites.length;
    state.rewrites = state.rewrites.concat(rewrites.map(function mapRewrite(item) {
      // Keep only bare host + reason — never the full media URL. Segment URLs
      // carry the viewer's mid, buvid, IP-derived oi and signed tokens, and the
      // diagnostics report is built to be pasted into public issues. Redacting
      // here (not just at display) means those tokens never persist in memory.
      const fromHost = core.hostOf(item.original);
      if (fromHost && P2P_REASONS.indexOf(item.reason) !== -1) {
        state.p2pAvoided[fromHost] = true;
      }
      return {
        at: new Date().toISOString(),
        source,
        reason: item.reason,
        fromHost,
        toHost: core.hostOf(item.url)
      };
    })).slice(-50);
    if (state.status === "idle") {
      state.status = "smooth";
    }
    renderStatus();
  }

  // The config the per-URL rules run with. Fixed selection uses the settings as
  // saved. Auto selection only keeps P2P, PCDN and MCDN off playback: which
  // healthy host serves the video is the routing engine's call, made from
  // measurements, so force mode, the Akamai rewrite and a saved target host
  // don't apply there.
  function rewriteConfig() {
    if (config.selection !== "auto") {
      return config;
    }
    return Object.assign({}, config, {
      mode: config.mode === "off" ? "off" : "bad-only",
      rewriteAkamai: false,
      pcdnHost: core.DEFAULT_CONFIG.pcdnHost
    });
  }

  function isUsableUrl(value) {
    try {
      const url = new URL(value);
      const verdict = core.classify(url, config);
      return !verdict.isPcdn && !verdict.isMcdn && verdict.kind !== "scheduler";
    } catch (_) {
      return false;
    }
  }

  // When Bilibili hands out a PCDN node as a representation's base URL and a
  // proper CDN URL as its backup, use the backup: it is issued, signed for its
  // own host, and needs no host swap. The player's own filterPdn does the same
  // under some conditions.
  function promoteIssued(payload, tracker) {
    if (config.selection !== "auto" || !config.enabled || config.mode === "off") {
      return;
    }
    routing.dashContainers(payload).forEach(function (dash) {
      ["video", "audio"].forEach(function (kind) {
        (Array.isArray(dash[kind]) ? dash[kind] : []).forEach(function (entry) {
          if (!entry || typeof entry !== "object") {
            return;
          }
          const baseKey = typeof entry.baseUrl === "string" ? "baseUrl" : "base_url";
          const backupKey = baseKey === "baseUrl" ? "backupUrl" : "backup_url";
          const base = entry[baseKey];
          const backups = Array.isArray(entry[backupKey]) ? entry[backupKey] : [];
          if (typeof base !== "string" || isUsableUrl(base)) {
            return;
          }
          const index = backups.findIndex(function (u) { return typeof u === "string" && isUsableUrl(u); });
          if (index === -1) {
            return;
          }
          const promoted = backups[index];
          entry[baseKey] = promoted;
          entry[backupKey] = backups.slice(0, index).concat(backups.slice(index + 1));
          tracker.changed = true;
          tracker.rewrites.push({ changed: true, original: base, url: promoted, reason: "pcdn-promote" });
        });
      });
    });
  }

  // Every playurl goes through the same steps, in this order: the engine reads
  // the URLs as issued, a PCDN base gives way to an issued backup, and then the
  // per-URL rules run.
  function rewritePlayurl(payload, tracker) {
    ingestPlayurl(payload);
    promoteIssued(payload, tracker);
    return core.rewriteObject(payload, rewriteConfig(), tracker);
  }

  function rewritePayload(payload, source) {
    const tracker = { changed: false, rewrites: [] };
    try {
      const rewritten = rewritePlayurl(payload, tracker);
      record(tracker.rewrites, source);
      filterLivePcdn(rewritten, source);
      return rewritten;
    } catch (error) {
      console.warn("[BiliAccelerator] rewrite failed", error);
      return payload;
    }
  }

  // Live playurl payloads list candidate hosts (url_info) instead of full URLs;
  // drop the PCDN/MCDN entries so the live player only ever dials official CDN.
  function filterLivePcdn(payload, source) {
    try {
      const filtered = core.filterLiveUrlInfo(payload, config);
      if (filtered.changed) {
        record(filtered.rewrites, source);
      }
    } catch (_) {
      // never let live filtering break payload delivery.
    }
  }

  // Quick check on a response body: does it plausibly carry media URLs?
  // Broader than "bilivideo" so renamed PCDN payloads aren't skipped.
  function bodyHasSignal(text) {
    return typeof text === "string" &&
      (text.indexOf("bilivideo") !== -1 ||
        text.indexOf("mcdn") !== -1 ||
        text.indexOf("upgcxcode") !== -1 ||
        text.indexOf("os=mcdn") !== -1 ||
        text.indexOf("akamaized") !== -1);
  }

  // Where one outgoing media request goes: the per-URL rules first (P2P,
  // PCDN, MCDN; in fixed mode also the fixed host), then, in auto mode, the
  // routing engine once it has taken over this video.
  function routeRequestUrl(rawUrl) {
    if (!core.hasMediaSignal(rawUrl)) {
      return rawUrl;
    }
    let url = rawUrl;
    try {
      const detail = core.rewriteUrlDetail(rawUrl, rewriteConfig());
      if (detail.changed) {
        record([detail], "segment");
        url = detail.url;
      }
    } catch (_) {
      return rawUrl;
    }
    try {
      return engineRoute(url);
    } catch (_) {
      return url;
    }
  }

  // ---- interception -------------------------------------------------------

  // Responses the fetch hook reads. For a body the page reads with
  // response.json() this is the only hook it passes: that parse is native and
  // never reaches JSON.parse on the page. The bangumi page reads an episode's
  // playurl that way on an episode change, from /ogv/player/playview.
  function isInterestingFetch(input) {
    const url = requestUrlOf(input);
    return typeof url === "string" &&
      (url.includes("/x/player") ||
        url.includes("/pgc/player") ||
        url.includes("/ogv/player") ||
        url.includes("playurl") ||
        url.includes("getRoomPlayInfo") ||
        url.includes("bilivideo"));
  }

  function patchJsonParse() {
    JSON.parse = function patchedJsonParse(text) {
      const parsed = nativeJsonParse.apply(this, arguments);
      if (config.enabled && bodyHasSignal(text)) {
        return rewritePayload(parsed, "JSON.parse");
      }
      return parsed;
    };
  }

  function requestUrlOf(input) {
    if (typeof input === "string") {
      return input;
    }
    if (input && typeof input.href === "string") {
      return input.href; // URL instance
    }
    if (input && typeof input.url === "string") {
      return input.url; // Request instance
    }
    return null;
  }

  function patchFetch() {
    if (!nativeFetch) {
      return;
    }
    root.fetch = function patchedFetch(input, init) {
      let args = arguments;
      let req = null;
      const reqUrl = requestUrlOf(input);
      const isMedia = !!reqUrl && core.hasMediaSignal(reqUrl);
      if (config.enabled && isMedia) {
        let range = null;
        try {
          range = fragmentRange(input, init);
          if (range) {
            closeEarlier(new URL(reqUrl, root.location.href).href, range);
          }
        } catch (_) {}
        const swapped = routeRequestUrl(reqUrl);
        if (swapped !== reqUrl) {
          // string and URL inputs can be replaced by the string directly; only a
          // Request needs to be rebuilt to preserve its init options.
          input = (typeof input === "string" || typeof input.href === "string")
            ? swapped
            : new Request(swapped, input);
          args = [input, init];
        }
        try {
          req = range ? beginFetch(swapped, range, input, init) : null;
        } catch (_) {
          req = null;
        }
        if (req && req.ctl) {
          args = [input, Object.assign({}, init, { signal: req.ctl.signal })];
        }
      }

      const sent = nativeFetch.apply(this, args);
      if (req) {
        sent.then(function (response) { fetchAnswered(req, response); }, function () { fetchFailed(req); })
          .catch(function () {});
      }
      return sent.then(function handleResponse(response) {
        if (!config.enabled) {
          return response;
        }
        const contentType = response.headers && response.headers.get("content-type");
        const isBinary = !contentType ||
          (!contentType.includes("json") && !contentType.includes("text"));

        // Never clone or consume media bodies here. In particular, Safari may
        // throttle the page-world reader after a tab is backgrounded; teeing the
        // player's response to count its bytes can then interfere with MSE
        // playback. beginFetch() and what follows it measure these transfers
        // from the outside.
        if (isMedia && isBinary) {
          return response;
        }

        if (!isInterestingFetch(args[0]) || isBinary) {
          return response;
        }
        return response.clone().text().then(function rewriteText(text) {
          if (!bodyHasSignal(text)) {
            return response;
          }
          let parsed;
          const tracker = { changed: false, rewrites: [] };
          let live = { changed: false, rewrites: [] };
          try {
            parsed = nativeJsonParse(text);
            rewritePlayurl(parsed, tracker);
            live = core.filterLiveUrlInfo(parsed, config);
          } catch (_) {
            return response;
          }
          if (!tracker.changed && !live.changed) {
            return response;
          }
          record(tracker.rewrites, "fetch");
          record(live.rewrites, "fetch");
          const headers = new Headers(response.headers);
          headers.delete("content-length");
          return new Response(JSON.stringify(parsed), {
            status: response.status,
            statusText: response.statusText,
            headers
          });
        }).catch(function ignore() {
          return response;
        });
      });
    };
  }

  // The VOD player loads its init and index segments by XHR, and its fragments
  // too unless Bilibili's cdn_fetch experiment has it fetch them (see
  // beginFetch). open() rewrites the request URL, and send() reports the
  // transfer to the speed graph and the routing engine. Response bodies are
  // left alone. A playurl that arrives by XHR is read as text by the player's
  // HTTP client (a bundled axios) and handed to JSON.parse, where
  // patchJsonParse() rewrites it. Nothing on the site reads one with
  // responseType "json"; a read like that is not covered.
  function patchXHR() {
    if (!NativeXHR) {
      return;
    }
    const open = NativeXHR.prototype.open;
    const send = NativeXHR.prototype.send;
    const setRequestHeader = NativeXHR.prototype.setRequestHeader;

    NativeXHR.prototype.open = function patchedOpen(method, url) {
      const urlStr = typeof url === "string"
        ? url
        : (url && typeof url.href === "string" ? url.href : "");
      let finalUrl = url;
      if (config.enabled && urlStr && core.hasMediaSignal(urlStr)) {
        finalUrl = routeRequestUrl(urlStr);
      }
      this.__baAccel = { url: urlStr, finalUrl: typeof finalUrl === "string" ? finalUrl : urlStr, range: null };
      return open.apply(this, [method, finalUrl].concat([].slice.call(arguments, 2)));
    };

    // The player sends its byte range as a header; the engine needs it to know
    // which fragment a request carries and how big it is.
    if (typeof setRequestHeader === "function") {
      NativeXHR.prototype.setRequestHeader = function patchedSetRequestHeader(name, value) {
        if (this.__baAccel && /^range$/i.test(String(name))) {
          this.__baAccel.range = String(value);
        }
        return setRequestHeader.apply(this, arguments);
      };
    }

    NativeXHR.prototype.send = function patchedSend() {
      const xhr = this;
      const meta = xhr.__baAccel || {};
      const isMedia = typeof meta.url === "string" && core.hasMediaSignal(meta.url);

      // Count downloaded bytes for media segments (free via loadend.loaded) and
      // time send→loadend as the transfer duration for the throughput window.
      if (config.enabled && isMedia) {
        const startTs = nowMs();
        xhr.addEventListener("loadend", function onLoadEnd(event) {
          if (event && typeof event.loaded === "number") {
            recordTransfer(startTs, nowMs(), event.loaded);
          }
        });
        // The same request, as the routing engine sees it. Listeners only:
        // the player's own handlers are properties and stay untouched.
        let req = null;
        try {
          req = beginRequest(xhr, meta);
        } catch (_) {
          req = null;
        }
        if (req) {
          xhr.addEventListener("progress", function onProgress(event) {
            if (event && typeof event.loaded === "number") {
              noteProgress(req, event.loaded);
            }
          });
          xhr.addEventListener("abort", function onAbort() { req.aborted = true; });
          xhr.addEventListener("loadend", function onEnd(event) {
            endRequest(req, xhr.status, event && typeof event.loaded === "number" ? event.loaded : 0);
          });
        }
      }

      return send.apply(this, arguments);
    };
  }

  function patchGlobalPlayInfo(name) {
    let currentValue;
    const existing = Object.getOwnPropertyDescriptor(root, name);
    if (existing && existing.configurable === false) {
      return;
    }
    if (existing && "value" in existing) {
      currentValue = rewritePayload(existing.value, name);
    }
    try {
      Object.defineProperty(root, name, {
        configurable: true,
        enumerable: true,
        get: function () { return currentValue; },
        set: function (value) { currentValue = rewritePayload(value, name); }
      });
    } catch (_) {
      if (root[name]) {
        root[name] = rewritePayload(root[name], name);
      }
    }
  }

  // ---- optional P2P / bandwidth guard ------------------------------------

  function installP2PGuard() {
    if (!config.p2pGuard) {
      return;
    }
    // Stub Bilibili's P2P SDK entry points so the player never boots the
    // PCDN/seeder mesh (same surface MBGTEB neutralizes). Instances only need
    // an `on` no-op to satisfy the player's wiring code.
    function NoopSdk() {}
    NoopSdk.prototype.on = function () {};
    ["PCDNLoader", "BPP2PSDK", "SeederSDK"].forEach(function (name) {
      try {
        Object.defineProperty(root, name, {
          configurable: false,
          writable: false,
          value: NoopSdk
        });
      } catch (_) {
        // already defined and frozen; ignore.
      }
    });
    ["RTCPeerConnection", "webkitRTCPeerConnection", "mozRTCPeerConnection"].forEach(function (name) {
      try {
        const Blocked = function BlockedRTCPeerConnection() {
          state.p2pBlocked += 1;
          renderStatus();
          throw new DOMException("Blocked by Bilibili Accelerator", "NotAllowedError");
        };
        Object.defineProperty(root, name, {
          configurable: false,
          writable: false,
          value: Blocked
        });
      } catch (_) {
        // some environments freeze these; ignore.
      }
    });
  }

  // ---- VOD routing --------------------------------------------------------
  //
  // docs/vod-routing.md has the measurements behind this. The player is a
  // dash.js fork that already fails over between the URLs it was issued, but
  // only on errors and timeouts. It can't see a host that answers at once and
  // then delivers below the stream's bitrate, which is what an overseas edge
  // does while it relays a file it hasn't cached. So the engine watches the
  // player's own fragment downloads; when the host can't keep up it races two
  // alternatives on the bytes the player needs next, routes the rest of the
  // video to the winner, and stays there. A single fragment that hangs on a
  // host that has been keeping up is retried on the winner, and the video
  // stays put.

  const engine = {
    sessions: new Map(),        // cid -> session, one per video on the page
    current: null,              // the session whose video fragments came last
    history: loadHistory(),
    synthetic: { used: 0, disabled: false, pending: null, noRetry: 0 },
    hiddenSince: null,
    hiddenSpans: [],
    stalling: false,
    timer: null,
    rendered: ""
  };

  function autoRouting() {
    return config.enabled && config.mode !== "off" && config.selection === "auto";
  }

  // Races need Auto-switch on and a real player page. Hover previews on the
  // home page load playurls too, and racing for a muted thumbnail would only
  // cost bandwidth.
  function switchingAllowed() {
    return autoRouting() && config.stallRecovery && isPlayerPage();
  }

  function isPlayerPage() {
    let path = "";
    try {
      path = root.location.pathname || new URL(root.location.href).pathname;
    } catch (_) {
      path = "";
    }
    // Bilibili now serves pages under a language prefix too (/zh-Hans/video/...,
    // /zh-Hant/...); without it here the engine stood aside on every such page.
    return /^\/(?:[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?\/)?(?:video|bangumi\/play|list|medialist\/play|festival|cheese\/play)\//
      .test(path || "");
  }

  function newSession(cid) {
    return {
      cid,
      table: { cid, reps: {} },
      drmCheck: false,       // the bangumi page's DRM test clip; see beginRequest
      requiredBps: 0,
      assigned: null,        // the host the player used first
      lastHost: null,        // the host of the latest video request
      active: null,          // where the engine routes; null leaves the player's URLs alone
      fallback: null,
      avoid: null,
      detour: null,          // { host, until }: a stuck fragment's retry, while the video stays
      lastVideoKey: null,
      ends: {},              // file -> end of the last completed video range
      hosts: {},
      requested: {},         // "file|start" -> seen, to tell a retry from a first attempt
      sent: { xhr: 0, fetch: 0 },
      lastFetch: {},         // kind -> the latest fragment the player fetched
      inflight: [],
      racing: null,
      nextRaceAt: 0,
      cooldownMs: 0,
      manualAt: -Infinity,
      failed: {},
      lost: {},
      measured: {},
      races: [],
      switches: [],
      stalls: 0,
      verdict: null
    };
  }

  function sessionFor(cid) {
    let session = engine.sessions.get(cid);
    if (!session) {
      session = newSession(cid);
      engine.sessions.set(cid, session);
      if (engine.sessions.size > MAX_SESSIONS) {
        const oldest = engine.sessions.keys().next().value;
        if (engine.sessions.get(oldest) !== engine.current) {
          engine.sessions.delete(oldest);
        }
      }
    }
    return session;
  }

  // Every DASH playurl the page receives, before anything is rewritten: the
  // issued URLs are what reaches Akamai at all, and what a host swap borrows
  // its signature from.
  function ingestPlayurl(payload) {
    if (!config.enabled || !payload || typeof payload !== "object") {
      return;
    }
    let table = null;
    try {
      table = routing.buildTable(payload, isUsableUrl);
    } catch (_) {
      table = null;
    }
    if (!table || !table.cid) {
      return;
    }
    const session = sessionFor(table.cid);
    session.drmCheck = routing.isDrmCheck(payload);
    // A refresh of the same video brings fresh signatures; take them.
    Object.keys(table.reps).forEach(function (key) {
      session.table.reps[key] = table.reps[key];
    });
  }

  function hostStats(session, host) {
    if (!session.hosts[host]) {
      session.hosts[host] = {
        est: routing.createEstimator(), requests: 0, bytes: 0, errors: [], ttfbs: []
      };
    }
    return session.hosts[host];
  }

  function hostOfUrl(value) {
    try {
      return new URL(value, root.location.href).host.toLowerCase();
    } catch (_) {
      return "";
    }
  }

  function kindOf(session, key) {
    const rep = session.table.reps[key];
    return rep ? rep.kind : (routing.AUDIO_ID_RE.test(routing.repIdOf(key) || "") ? "audio" : "video");
  }

  // One media request of the player's: an XHR, or a fetch when `xhr` is null.
  function beginRequest(xhr, meta) {
    const url = meta.finalUrl || meta.url;
    const key = routing.fileKey(url);
    const cid = routing.cidOf(key);
    if (!key || !cid || String(url).indexOf("/live-bvc/") !== -1) {
      return null;
    }
    const session = sessionFor(cid);
    const rep = session.table.reps[key];
    const kind = kindOf(session, key);
    const range = routing.parseRange(meta.range);
    const start = range ? range.start : 0;
    // The DRM check reads the head of its clip's files and plays nothing, so
    // those reads stay out of the engine the way live segments do. A request
    // further into a file is playback, whatever its playurl looked like.
    if (session.drmCheck) {
      if (start === 0) {
        return null;
      }
      session.drmCheck = false;
    }
    const end = range ? range.end : NaN;
    const slot = key + "|" + start;
    // In one arm of the experiment a fetch that failed is resumed: the retry
    // starts where the last one stopped, so only the end of its range matches.
    const endSlot = !xhr && !isNaN(end) ? key + "|-" + end : null;
    const req = {
      xhr,
      ctl: null,             // for a fetch, what ends it early
      unmetered: !xhr,       // a fetch reports no progress
      session,
      key,
      kind,
      host: hostOfUrl(url),
      start,
      end,
      total: range && range.length > 0 ? range.length : NaN,
      startedAt: nowMs(),
      firstByteAt: null,
      loaded: 0,
      samples: [],
      retry: !!(session.requested[slot] || (endSlot && session.requested[endSlot])),
      handed: false,
      raced: false,
      aborted: false,
      ended: false
    };
    session.requested[slot] = true;
    if (endSlot) {
      session.requested[endSlot] = true;
    }
    session.sent[xhr ? "xhr" : "fetch"] += 1;
    const pending = engine.synthetic.pending;
    if (pending && (pending.slot === slot || (endSlot && pending.endSlot === endSlot))) {
      engine.synthetic.pending = null;
    }
    if (kind === "video") {
      // Nothing to watch until a video fragment is actually requested.
      startEngine();
      engine.current = session;
      session.lastVideoKey = key;
      session.lastHost = req.host;
      if (!session.assigned) {
        session.assigned = req.host;
      }
      if (rep && rep.bandwidth > session.requiredBps) {
        session.requiredBps = rep.bandwidth;
      }
      session.inflight.push(req);
    }
    return req;
  }

  function noteProgress(req, loaded) {
    const now = nowMs();
    if (!req.firstByteAt && loaded > 0) {
      req.firstByteAt = now;
    }
    req.loaded = loaded;
    req.samples.push([now, loaded]);
    if (req.samples.length > 60) {
      req.samples.splice(0, req.samples.length - 60);
    }
  }

  function leaveFlight(req) {
    req.ended = true;
    const index = req.session.inflight.indexOf(req);
    if (index !== -1) {
      req.session.inflight.splice(index, 1);
    }
  }

  function noteFailure(req, now) {
    const session = req.session;
    hostStats(session, req.host).errors.push(now);
    session.failed[req.host] = (session.failed[req.host] || 0) + 1;
    engine.history = routing.recordFailure(engine.history, req.host, Date.now());
    if (session.active && req.host === session.active) {
      session.avoid = { host: req.host, until: now + AVOID_MS };
    }
  }

  // `at` is when the last byte arrived, if that wasn't just now.
  function endRequest(req, status, loaded, at) {
    const session = req.session;
    leaveFlight(req);
    if (req.handed) {
      return;
    }
    const now = at || nowMs();
    // The player cancels fragments it no longer needs (a seek, a quality
    // change), which says nothing about the host. It also aborts a request
    // that got no first byte within its ~2 s deadline, and that one does.
    const missedDeadline = req.aborted && !req.firstByteAt && now - req.startedAt >= 1800;
    if (req.aborted && !missedDeadline) {
      return;
    }
    const stats = hostStats(session, req.host);
    stats.requests += 1;
    if (missedDeadline || !((status === 200 || status === 206) && loaded > 0)) {
      req.failed = true;
      noteFailure(req, now);
      return;
    }
    req.counted = true;
    stats.bytes += loaded;
    // An init or index segment is a few KB and says nothing about throughput.
    if (loaded >= 128 * 1024) {
      session.measured[req.host] = true;
    }
    if (req.firstByteAt) {
      stats.ttfbs.push(req.firstByteAt - req.startedAt);
      if (stats.ttfbs.length > 30) {
        stats.ttfbs.shift();
      }
    }
    if (req.kind === "video") {
      if (!overlapsHidden(req.startedAt, now)) {
        stats.est.sample(now - req.startedAt, loaded);
      }
      if (!isNaN(req.end)) {
        session.ends[req.key] = Math.max(session.ends[req.key] == null ? -1 : session.ends[req.key], req.end);
      }
    }
  }

  // ---- fragments the player fetches ----------------------------------------
  //
  // Bilibili's cdn_fetch experiment has the player download its fragments with
  // fetch() instead of XHR. The body is the player's alone, so a fetch is
  // measured from the outside: its size from the response headers, its first
  // byte from when the headers arrive, its last from the browser's Resource
  // Timing entry. The CDN sends no Timing-Allow-Origin, which hides the sizes
  // in that entry but not when the response ended.

  const fetched = { waiting: [], observer: null, live: false };

  function watchFetches() {
    const Observer = root.PerformanceObserver;
    if (typeof Observer !== "function") {
      return;
    }
    try {
      fetched.observer = new Observer(function (list) { readTimings(list.getEntries()); });
      fetched.observer.observe({ type: "resource" });
    } catch (_) {
      fetched.observer = null;
    }
  }

  // Entries that were recorded but not delivered yet.
  function pullTimings() {
    if (fetched.observer && typeof fetched.observer.takeRecords === "function") {
      readTimings(fetched.observer.takeRecords());
    }
  }

  function readTimings(entries) {
    entries.forEach(function (entry) {
      fetched.live = true;
      // Chromium also reports a fetch that failed or was aborted, with status
      // 0. Those are heard of through the promise and the abort signal.
      if (!fetched.waiting.length || entry.responseStatus === 0) {
        return;
      }
      const match = fetched.waiting.filter(function (req) {
        return req.href === entry.name && Math.abs(entry.startTime - req.startedAt) < TIMING_MATCH_MS;
      })[0];
      if (match && entry.responseEnd > 0) {
        match.endedAt = entry.responseEnd;
        settleFetch(match);
      }
    });
  }

  function stopWaiting(req) {
    const index = fetched.waiting.indexOf(req);
    if (index !== -1) {
      fetched.waiting.splice(index, 1);
    }
  }

  function headerOf(input, init, name) {
    const headers = (init && init.headers) || (input && input.headers);
    return headers ? new Headers(headers).get(name) : null;
  }

  // The range a fetch asks for, if it is one to follow. On a page with an
  // inline playurl the player warms the cache with eight small reads before it
  // starts. Nothing waits for those.
  function fragmentRange(input, init) {
    return init && init.cache === "force-cache" ? null : headerOf(input, init, "range");
  }

  function beginFetch(url, range, input, init) {
    const href = new URL(url, root.location.href).href;
    const req = beginRequest(null, { url: href, finalUrl: href, range });
    if (!req) {
      return null;
    }
    req.href = href;
    req.session.lastFetch[req.kind] = req;
    fetched.waiting.push(req);
    const signal = (init && init.signal) || (input && input.signal) || null;
    if (signal && typeof signal.addEventListener === "function") {
      signal.addEventListener("abort", function () {
        if (!req.ended) {
          req.aborted = true;
          stopWaiting(req);
          endRequest(req, 0, 0);
          req.endedAt = nowMs();
        }
        if (req.ctl) {
          req.ctl.abort(signal.reason);
        }
      }, { once: true });
    }
    // Ending a stuck fragment takes a signal of our own; the player's still
    // works through it.
    if (req.kind === "video" && autoRouting() && typeof AbortController === "function" &&
        !(signal && signal.aborted)) {
      req.ctl = new AbortController();
    }
    return req;
  }

  // The player loads one fragment of a kind at a time, so a new request closes
  // the one before it. Asking for the same range again means that one failed,
  // even if it looked finished: a connection that breaks mid-body has an
  // ordinary timing entry in Chromium and none in WebKit, and the player's own
  // timeout looks like any other abort, only later than a seek's. Otherwise an
  // earlier request that was never reported finished is dropped uncounted.
  //
  // This runs before the new request is routed. Often a retry is the first
  // sign that its host failed, and the retry has to go to another one.
  function closeEarlier(url, rangeHeader) {
    pullTimings();
    const key = routing.fileKey(url);
    const session = key ? engine.sessions.get(routing.cidOf(key)) : null;
    const range = routing.parseRange(rangeHeader);
    const last = session ? session.lastFetch[kindOf(session, key)] : null;
    if (!last || !range || last.handed || last.failed || last.counted) {
      return;
    }
    const now = nowMs();
    const again = last.key === key && (last.start === range.start || last.end === range.end) &&
      !(last.aborted && last.endedAt - last.startedAt < PLAYER_TIMEOUT_MS);
    if (again && now - (last.endedAt || now) < RETRY_WINDOW_MS) {
      clearTimeout(last.settling);
      stopWaiting(last);
      leaveFlight(last);
      last.failed = true;
      hostStats(last.session, last.host).requests += 1;
      noteFailure(last, now);
    } else if (!last.ended) {
      stopWaiting(last);
      leaveFlight(last);
    }
  }

  function fetchAnswered(req, response) {
    if (req.ended) {
      return;
    }
    req.status = response.status;
    if (req.status !== 200 && req.status !== 206) {
      stopWaiting(req);
      endRequest(req, req.status, 0);
      return;
    }
    req.firstByteAt = nowMs();
    const size = Number(response.headers && response.headers.get("content-length"));
    req.size = size > 0 ? size : req.total;
    if (req.endedAt) {
      settleFetch(req);
    }
  }

  // No answer at all. An abort has already ended the request by now.
  function fetchFailed(req) {
    if (!req.ended) {
      stopWaiting(req);
      endRequest(req, 0, 0);
    }
  }

  function settleFetch(req) {
    if (!req.status || req.ended) {
      return;
    }
    stopWaiting(req);
    leaveFlight(req);
    req.settling = setTimeout(function () {
      if (req.size > 0) {
        recordTransfer(req.startedAt, req.endedAt, req.size);
        endRequest(req, req.status, req.size, req.endedAt);
      }
    }, FETCH_SETTLE_MS);
  }

  // A transfer that overlapped a hidden period measured the browser's
  // background throttling, not the host.
  function overlapsHidden(from, to) {
    if (engine.hiddenSince !== null && to > engine.hiddenSince) {
      return true;
    }
    return engine.hiddenSpans.some(function (span) { return from < span[1] && to > span[0]; });
  }

  function engineRoute(url) {
    if (!autoRouting()) {
      return url;
    }
    const key = routing.fileKey(url);
    const session = key ? engine.sessions.get(routing.cidOf(key)) : null;
    const rep = session ? session.table.reps[key] : null;
    if (!rep) {
      return url;
    }
    // A stuck fragment is being retried on the host that won its race. The
    // player sends the retry to the next URL in its own list, so for these few
    // seconds everything goes there, whatever host the request names.
    if (session.detour && nowMs() < session.detour.until) {
      return routing.urlFor(rep, session.detour.host) || url;
    }
    if (!session.active) {
      return url;
    }
    let target = session.active;
    // The active host just failed a request: its retry goes to the runner-up,
    // or where the player sends it, as the player's own failover would.
    if (session.avoid && session.avoid.host === target && nowMs() < session.avoid.until) {
      target = session.fallback;
    }
    return (target && routing.urlFor(rep, target)) || url;
  }

  function bufferAhead() {
    try {
      const video = watchedVideo;
      if (!video || !video.buffered) {
        return 0;
      }
      const t = video.currentTime;
      for (let i = 0; i < video.buffered.length; i += 1) {
        if (video.buffered.start(i) <= t + 0.3 && video.buffered.end(i) > t) {
          return video.buffered.end(i) - t;
        }
      }
    } catch (_) {}
    return 0;
  }

  function startEngine() {
    if (!engine.timer && typeof setInterval === "function") {
      engine.timer = setInterval(engineTick, ENGINE_TICK_MS);
    }
  }

  function engineTick() {
    pullTimings();
    const now = nowMs();
    const pending = engine.synthetic.pending;
    if (pending && now > pending.deadline) {
      // The player didn't retry the range it was handed a timeout for. Stop
      // doing that on this page; switches still apply to later requests.
      engine.synthetic.pending = null;
      engine.synthetic.disabled = true;
      engine.synthetic.noRetry += 1;
    }
    const session = engine.current;
    if (session && !document.hidden && switchingAllowed() && !session.racing &&
        now >= session.nextRaceAt && session.switches.length < routing.MAX_SWITCHES) {
      const host = session.active || session.lastHost;
      if (host) {
        const stats = hostStats(session, host);
        const verdict = routing.evaluate({
          now,
          requiredBps: session.requiredBps,
          bufferAheadS: bufferAhead(),
          // Only requests on the host the video is on say anything about it. A
          // retry sent elsewhere for a moment is left to the player's own timeouts.
          // An answered fetch is judged by the time it has taken. That needs a
          // browser that has been seen to report when requests finish, or one
          // that is long done would look overdue, and a tab that was visible
          // throughout, or the browser's throttling would look like the host's.
          inflight: session.inflight.filter(function (r) {
            return r.kind === "video" && !r.handed && !r.raced && r.host === host &&
              (!r.unmetered || !r.firstByteAt || (fetched.live && !overlapsHidden(r.startedAt, now)));
          })
            .map(function (r) {
              return {
                total: r.total, loaded: r.loaded, startedAt: r.startedAt, firstByteAt: r.firstByteAt,
                unmetered: r.unmetered, rateBps: routing.recentRate(r.samples, now, 1000), ref: r
              };
            }),
          estimateBps: stats.est.estimate(),
          measuredBytes: stats.est.bytes(),
          measuredMs: stats.est.ms(),
          recentErrors: recentErrors(stats, now)
        });
        if (verdict) {
          startRace(session, verdict.trigger, verdict.req ? verdict.req.ref : null);
        }
      }
    }
    refreshStatus();
  }

  // Errors within the window, or only those before a given time.
  function recentErrors(stats, now, before) {
    return stats.errors.filter(function (t) {
      return now - t < routing.ERROR_WINDOW_MS && !(t >= before);
    }).length;
  }

  function startRace(session, trigger, stuckReq) {
    if (typeof nativeFetch !== "function") {
      return false;
    }
    const key = stuckReq ? stuckReq.key : session.lastVideoKey;
    const rep = key ? session.table.reps[key] : null;
    const current = session.active || session.lastHost;
    if (!rep || !current) {
      return false;
    }
    if (stuckReq && trigger === "stuck") {
      // Its bytes are raced once; after that the player's timeouts have it.
      stuckReq.raced = true;
    }
    const start = stuckReq ? stuckReq.start : (session.ends[key] != null ? session.ends[key] + 1 : NaN);
    if (!(start >= 0)) {
      return false;
    }
    const plan = routing.racePlan({
      requiredBps: session.requiredBps,
      silent: !!stuckReq && !(stuckReq.unmetered ? stuckReq.firstByteAt : stuckReq.loaded > 0),
      available: stuckReq && stuckReq.end >= start ? stuckReq.end - start + 1 : NaN
    });
    const end = start + plan.bytes - 1;
    const wall = Date.now();
    const now = nowMs();
    const challengers = routing.pickChallengers({
      candidates: routing.candidatesFor(rep, config.candidatePool),
      current,
      issued: rep.issued,
      measured: session.measured,
      failed: session.failed,
      lost: session.lost,
      history: engine.history,
      now: wall,
      count: plan.challengers
    });
    let currentRate = 0;
    if (trigger !== "errors") {
      // A manual test in the middle of a fetch goes by the host's record: that
      // the fragment isn't done yet says little about the host.
      currentRate = stuckReq && !(trigger === "manual" && stuckReq.unmetered)
        ? routing.inflightRate(stuckReq, now)
        : (hostStats(session, current).est.estimate() || 0);
    }
    const contenders = challengers.map(function (host) { return { host, url: routing.urlFor(rep, host) }; })
      .filter(function (c) { return c.url; });
    // A manual test with no measurement of the current host yet races it as
    // well, so every host is compared on the same bytes.
    const currentUrl = routing.urlFor(rep, current);
    if (trigger === "manual" && !(currentRate > 0) && currentUrl && contenders.length) {
      contenders.push({ host: current, url: currentUrl, incumbent: true });
    }
    if (!contenders.length) {
      concludeRace(session, trigger, [], currentRate, plan, current, null);
      return false;
    }
    session.racing = {
      trigger,
      compared: contenders.length + (contenders.some(function (c) { return c.incumbent; }) ? 0 : 1)
    };
    state.races += 1;
    renderStatus();
    runRace(contenders, start, end, plan.long, function (late) {
      learnFromRace(session, late, true);
    }).then(function (results) {
      concludeRace(session, trigger, results, currentRate, plan, current, stuckReq);
    }, function () {
      session.racing = null;
    });
    return true;
  }

  // Fetch the same bytes from every contender at once and decide as soon as
  // the outcome is known: when the first challenger finishes, or, if the
  // current host is racing too, when it finishes or has taken SWITCH_GAIN
  // times the winner's time without finishing. In a long race the others get a
  // moment after the first to finish, since it needn't be the one that holds
  // the highest rate. Contenders still running at the decision get another
  // second so their numbers reach history, and are cancelled.
  function runRace(contenders, start, end, long, onLate) {
    const expected = end - start + 1;
    return new Promise(function (resolve) {
      const t0 = nowMs();
      const results = contenders.map(function (c) {
        return { host: c.host, incumbent: !!c.incumbent, ok: false, status: 0, bytes: 0, ms: 0, cut: false, settled: false };
      });
      const incumbent = results.filter(function (r) { return r.incumbent; })[0] || null;
      const controllers = [];
      let left = results.length;
      let decided = false;
      let decideTimer = null;
      let cutTimer = null;
      let pendingAtDecision = [];
      const snapshot = function () { return results.map(function (r) { return Object.assign({}, r); }); };
      function decide() {
        if (decided) {
          return;
        }
        decided = true;
        if (decideTimer) {
          clearTimeout(decideTimer);
        }
        if (incumbent && !incumbent.settled) {
          incumbent.ms = nowMs() - t0;
        }
        pendingAtDecision = results.filter(function (r) { return !r.settled; }).map(function (r) { return r.host; });
        resolve(snapshot());
        cutTimer = setTimeout(function () {
          results.forEach(function (r, i) {
            if (!r.settled) {
              r.cut = true;
              try { if (controllers[i]) { controllers[i].abort(); } } catch (_) {}
            }
          });
        }, 1000);
      }
      function settle(i) {
        const r = results[i];
        r.settled = true;
        left -= 1;
        if (!decided) {
          if (r.incumbent || (r.ok && !incumbent && !long)) {
            decide();
          } else if (r.ok && !decideTimer) {
            decideTimer = setTimeout(decide, incumbent
              ? Math.max(0, r.ms * routing.SWITCH_GAIN - (nowMs() - t0))
              : routing.LONG_RACE_GRACE_MS);
          }
        }
        if (!left) {
          if (cutTimer) {
            clearTimeout(cutTimer);
          }
          if (!decided) {
            decide();
          } else if (onLate && pendingAtDecision.length) {
            // Only what was still running at the decision: the rest was
            // already learned from.
            onLate(snapshot().filter(function (x) { return pendingAtDecision.indexOf(x.host) !== -1; }));
          }
        }
      }
      contenders.forEach(function (c, i) {
        const ctl = typeof AbortController === "function" ? new AbortController() : null;
        controllers.push(ctl);
        const timer = setTimeout(function () {
          try { if (ctl) { ctl.abort(); } } catch (_) {}
        }, routing.RACE_TIMEOUT_MS);
        fetchRange(c.url, start, end, ctl, function (bytes) {
          routing.noteRaceBytes(results[i], bytes, nowMs() - t0);
        }).then(function (r) {
          results[i].status = r.status;
          results[i].bytes = r.bytes;
          results[i].ms = nowMs() - t0;
          results[i].ok = (r.status === 206 || r.status === 200) && r.bytes >= Math.min(expected, 64 * 1024);
        }, function () {
          results[i].ms = nowMs() - t0;
        }).then(function () {
          clearTimeout(timer);
          settle(i);
        });
      });
    });
  }

  function fetchRange(url, start, end, ctl, onBytes) {
    const init = {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      headers: { Range: "bytes=" + start + "-" + end }
    };
    if (ctl) {
      init.signal = ctl.signal;
    }
    return nativeFetch.call(root, url, init).then(function (response) {
      const status = response.status;
      const body = response.body;
      if (!body || typeof body.getReader !== "function") {
        return response.arrayBuffer().then(function (buf) { return { status, bytes: buf.byteLength }; });
      }
      const reader = body.getReader();
      let bytes = 0;
      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) {
            return { status, bytes };
          }
          bytes += chunk.value ? chunk.value.length : 0;
          onBytes(bytes);
          return pump();
        });
      }
      return pump();
    });
  }

  // What a race taught about each contender. At decision time only settled
  // contenders count; the rest are learned from when they finish or are cut.
  function learnFromRace(session, results, late) {
    const wall = Date.now();
    results.forEach(function (r) {
      if (!r.settled) {
        return;
      }
      // A long race can run out of time on a host that is delivering.
      if (r.ok || r.bytes >= (r.cut ? 64 * 1024 : routing.RACE_BYTES)) {
        const rateBps = r.sustainedBps > 0 ? r.sustainedBps : r.bytes * 8000 / Math.max(1, r.ms);
        engine.history = routing.recordSample(engine.history, r.host, rateBps / 1e6, wall);
        session.measured[r.host] = true;
        if (late && r.ok && session.active && r.host !== session.active && !session.fallback) {
          session.fallback = r.host;
        }
      } else if (!r.cut) {
        engine.history = routing.recordFailure(engine.history, r.host, wall);
        session.failed[r.host] = (session.failed[r.host] || 0) + 1;
      }
    });
    if (late) {
      saveHistory();
    }
  }

  function concludeRace(session, trigger, results, currentRate, plan, current, stuckReq) {
    session.racing = null;
    const wall = Date.now();
    const now = nowMs();
    learnFromRace(session, results, false);
    if (trigger === "stuck" && stuckReq && stuckReq.unmetered) {
      // The race took time too. A fetch still unfinished has been slower than
      // it looked at the start; one that finished meanwhile has a real rate.
      pullTimings();
      currentRate = routing.inflightRate(stuckReq, stuckReq.endedAt || now);
    } else if (trigger === "stuck" && stuckReq && plan.long && !stuckReq.ended) {
      // The challengers are judged past their ramp, so the current host is
      // too: it may have come up to speed while the race ran.
      currentRate = Math.max(currentRate, routing.heldRate(stuckReq.samples, now, 1000));
    }
    const raceBytes = plan.bytes;
    const judged = plan.long ? routing.sustainedResults(results, raceBytes) : results;
    const challengers = judged.filter(function (r) { return !r.incumbent; });
    const incumbent = judged.filter(function (r) { return r.incumbent && r.ok; })[0];
    let baseRate = incumbent ? incumbent.bytes * 8000 / Math.max(1, incumbent.ms) : currentRate;
    let verdict;
    if (trigger === "stuck" && !incumbent) {
      // Errors from before the stuck request: if the player's own timeout
      // ended it during the race, that is this same hang, not an earlier one.
      const stats = hostStats(session, current);
      verdict = routing.stuckRaceVerdict(challengers, currentRate, stats.est.estimate(),
        recentErrors(stats, now, stuckReq ? stuckReq.startedAt : undefined), raceBytes);
      baseRate = verdict.hostRateBps;
    } else {
      verdict = routing.raceVerdict(challengers, baseRate, raceBytes);
    }
    // A long race can outlast the fragment it was for. Then the player has
    // begun the next one on the same host, and that is the one to move. And
    // starting a large fragment again can take longer than the rest of it.
    let moving = trigger === "stuck" ? stuckReq : null;
    let graceMs = 0;
    if (plan.long) {
      moving = session.inflight.filter(function (r) {
        return r.kind === "video" && !r.handed && r.host === current;
      })[0] || null;
      const winner = challengers.filter(function (r) { return r.host === verdict.winner; })[0];
      if (moving && winner) {
        graceMs = routing.graceInFlight(moving, now, moving === stuckReq ? currentRate : baseRate, raceBytes * 8000 / winner.ms);
      }
    }
    const retryOn = graceMs && moving === stuckReq ? null : verdict.retryOn || null;
    results.forEach(function (r) {
      if (!r.incumbent && r.host !== verdict.switchTo && r.host !== retryOn) {
        session.lost[r.host] = wall;
      }
    });
    session.races.push({
      at: new Date(wall).toISOString(),
      trigger,
      from: current,
      currentMbps: round1(baseRate / 1e6),
      stuckMbps: trigger === "stuck" ? round1(currentRate / 1e6) : undefined,
      // For a fetch that was answered, the most it can have been getting.
      stuckAtMost: (trigger === "stuck" && stuckReq && stuckReq.unmetered && !!stuckReq.firstByteAt) || undefined,
      contenders: results.map(function (r) {
        return {
          host: r.host, ok: r.ok, ms: Math.round(r.ms), kb: Math.round(r.bytes / 1024),
          sustainedMbps: r.sustainedBps > 0 ? round1(r.sustainedBps / 1e6) : undefined,
          status: r.status, incumbent: r.incumbent || undefined, cut: r.cut || undefined
        };
      }),
      switchTo: verdict.switchTo,
      retryOn: retryOn || undefined
    });
    if (session.races.length > 10) {
      session.races.shift();
    }
    if (verdict.switchTo) {
      // The host being left was measured too, by the request that started the
      // race or by its traffic: it lost, so it rests like any other loser, and
      // what it delivered goes into history.
      if (current && current !== verdict.switchTo) {
        session.measured[current] = true;
        session.lost[current] = wall;
        if (baseRate > 0) {
          engine.history = routing.recordSample(engine.history, current, baseRate / 1e6, wall);
        }
      }
      session.active = verdict.switchTo;
      session.fallback = verdict.runnerUp && verdict.runnerUp !== verdict.switchTo ? verdict.runnerUp : null;
      session.avoid = null;
      session.detour = null;
      session.verdict = null;
      session.switches.push({
        at: new Date(wall).toISOString(), from: current, to: verdict.switchTo, trigger,
        beforeMbps: round1(baseRate / 1e6)
      });
      state.switches += 1;
      zapBadge();
      session.cooldownMs = 0;
      session.nextRaceAt = now + routing.nextCooldown(plan.heavy && !plan.long ? "recheck" : "switch",
        session.switches.length);
      if (graceMs) {
        // It may finish where it is, but gets no longer than starting it again
        // on the winner would take.
        setTimeout(function () {
          if (!document.hidden && session.active === verdict.switchTo) {
            handTimeout(moving);
          }
        }, graceMs);
      } else if (moving) {
        handTimeout(moving);
      }
    } else if (retryOn && stuckReq) {
      // The video stays and only this fragment moves. The next race may
      // start once the retry is under way, and by then the hang counts
      // against the host, whether our timeout or the player's ended it.
      retryStuck(session, current, retryOn, stuckReq);
      session.nextRaceAt = now + AVOID_MS;
    } else {
      session.cooldownMs = routing.nextCooldown("none", 0, session.cooldownMs);
      session.nextRaceAt = now + session.cooldownMs;
      session.verdict = {
        at: now, tested: results.length + (incumbent ? 0 : 1), rateBps: baseRate, manual: trigger === "manual"
      };
    }
    if (trigger === "manual") {
      session.manualAt = now;
    }
    saveHistory();
    renderStatus();
  }

  // End a stuck fragment request the way the player's own total timeout
  // would. Its handlers are properties set before send(): detach them, abort
  // the request natively so none of them hears it, then call its ontimeout
  // and onloadend. The player retries the range at once, and the retry is
  // routed to the host that just won. A native abort() alone won't do: the
  // loader takes an abort as deliberate and would run both its abort path and,
  // through onloadend, its retry path.
  //
  // A fetch is simpler. Aborting it through our own signal makes the player's
  // fetch() or read() reject while the player's signal stays quiet, and its
  // loader takes that for a network error and retries at once. In the arm of
  // the experiment that resumes, it keeps what it had received.
  function handTimeout(req) {
    const xhr = req.xhr;
    pullTimings();
    // A race can outlast the request: the player's own timeout may have ended
    // it already, and after abort() readyState reads 0, not 4.
    if (engine.synthetic.disabled || req.retry || req.handed || req.ended) {
      return false;
    }
    const pending = {
      slot: req.key + "|" + req.start,
      endSlot: req.key + "|-" + req.end,
      deadline: nowMs() + RETRY_WINDOW_MS
    };
    if (req.ctl) {
      req.handed = true;
      stopWaiting(req);
      leaveFlight(req);
      engine.synthetic.used += 1;
      engine.synthetic.pending = pending;
      req.ctl.abort();
      return true;
    }
    if (!xhr || xhr.readyState === 4) {
      return false;
    }
    const onTimeout = xhr.ontimeout;
    const onEnd = xhr.onloadend;
    if (typeof onTimeout !== "function" || typeof onEnd !== "function") {
      return false;
    }
    req.handed = true;
    xhr.onload = null;
    xhr.onloadend = null;
    xhr.onerror = null;
    xhr.onprogress = null;
    xhr.onabort = null;
    xhr.ontimeout = null;
    xhr.onreadystatechange = null;
    try { xhr.abort(); } catch (_) {}
    engine.synthetic.used += 1;
    engine.synthetic.pending = pending;
    try { onTimeout.call(xhr, progressEvent("timeout")); } catch (_) {}
    try { onEnd.call(xhr, progressEvent("loadend")); } catch (_) {}
    return true;
  }

  // Retry one stuck fragment on another host and leave the video where it is.
  // After a timeout, the player's own or ours, the player moves to the next
  // URL in its list for good, so leaving the video where it is means routing
  // it there from now on; a request that fails there retries on the winner.
  // The detour goes in before the timeout is handed over, because the player
  // may open its retry from inside the timeout handler. The hang counts
  // against its host like a failed request, so a second one within the error
  // window moves the video. When no timeout can be handed over (the player's
  // own timeout ended the request first, it is a retry, or synthetic timeouts
  // are off), the player's timeout does the retry and records the error.
  function retryStuck(session, current, host, req) {
    if (!session.active) {
      session.active = current;
    }
    session.fallback = host;
    session.detour = { host, until: nowMs() + AVOID_MS };
    if (!handTimeout(req)) {
      session.detour = null;
      return;
    }
    hostStats(session, req.host || current).errors.push(nowMs());
  }

  function progressEvent(type) {
    try {
      return new ProgressEvent(type);
    } catch (_) {
      return { type };
    }
  }

  // "测试其他线路": a race now, for the fragment in flight or the bytes after
  // the last one. It follows the same rule as an automatic race and never
  // saves anything.
  function retest() {
    const session = engine.current;
    if (!session || session.racing || !autoRouting() || nowMs() - session.manualAt < MANUAL_SPACING_MS) {
      return false;
    }
    const inflight = session.inflight.filter(function (r) {
      return r.kind === "video" && !r.handed && r.total >= 128 * 1024;
    })[0];
    return startRace(session, "manual", inflight || null);
  }

  // ---- playback state -----------------------------------------------------

  function handleStall() {
    // Browsers throttle media/MSE work in background tabs, which can make the
    // player emit a transient waiting/stalled event. A stall is counted only
    // once the page is visible (see onVisibilityChange). Stalls are recorded
    // for the panel; the routing engine acts on what the downloads show.
    stallTimer = null;
    if (document.hidden || !watchedVideo || watchedVideo.paused || watchedVideo.ended) {
      return;
    }
    if (watchedVideo.readyState >= 3) {
      return;
    }
    if (!engine.stalling) {
      engine.stalling = true;
      state.stalls += 1;
      if (engine.current) {
        engine.current.stalls += 1;
      }
    }
    renderStatus();
  }

  function onWaiting() {
    if (stallTimer) {
      clearTimeout(stallTimer);
      stallTimer = null;
    }
    if (document.hidden) {
      return;
    }
    stallTimer = setTimeout(handleStall, STALL_GRACE_MS);
  }

  function onPlaying() {
    if (stallTimer) {
      clearTimeout(stallTimer);
      stallTimer = null;
    }
    if (engine.stalling) {
      engine.stalling = false;
      renderStatus();
    }
  }

  function onVisibilityChange() {
    const now = nowMs();
    if (document.hidden) {
      if (engine.hiddenSince === null) {
        engine.hiddenSince = now;
      }
      if (stallTimer) {
        clearTimeout(stallTimer);
        stallTimer = null;
      }
      return;
    }
    if (introPending) {
      introduceBadge();
    }
    if (engine.hiddenSince !== null) {
      engine.hiddenSpans.push([engine.hiddenSince, now]);
      if (engine.hiddenSpans.length > 20) {
        engine.hiddenSpans.shift();
      }
      engine.hiddenSince = null;
    }

    // A waiting event fired while hidden is deliberately ignored, and 'waiting'
    // does not re-fire for an element that is already waiting. Re-check once
    // foregrounded, so a stall that began hidden and is still unresolved gets
    // counted. The grace period keeps the brief readyState dip a tab switch
    // itself produces from counting: handleStall re-tests readyState first.
    if (watchedVideo && !watchedVideo.paused && !watchedVideo.ended &&
        watchedVideo.readyState < 3) {
      onWaiting();
    } else {
      onPlaying();
    }
  }

  function watchVideo() {
    const video = document.querySelector("video");
    if (!video || video === watchedVideo) {
      return;
    }
    watchedVideo = video;
    video.addEventListener("waiting", onWaiting, { passive: true });
    video.addEventListener("stalled", onWaiting, { passive: true });
    video.addEventListener("playing", onPlaying, { passive: true });
    video.addEventListener("canplay", onPlaying, { passive: true });
  }

  // ---- diagnostics --------------------------------------------------------

  function round1(value) {
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function median(list) {
    if (!list || !list.length) {
      return null;
    }
    const sorted = list.slice().sort(function (a, b) { return a - b; });
    return Math.round(sorted[Math.floor(sorted.length / 2)]);
  }

  // No URL, query string or video id: hosts, sizes and timings only.
  function sessionReport(session) {
    const hosts = {};
    Object.keys(session.hosts).forEach(function (host) {
      const s = session.hosts[host];
      const est = s.est.estimate();
      hosts[host] = {
        requests: s.requests,
        mb: round1(s.bytes / 1e6),
        mbps: est === null ? null : round1(est / 1e6),
        firstByteMs: median(s.ttfbs),
        errors: s.errors.length
      };
    });
    const issued = {};
    Object.keys(session.table.reps).forEach(function (key) {
      const rep = session.table.reps[key];
      issued[rep.kind + " " + rep.id + " " + String(rep.codecs || "").split(".")[0]] = rep.issued.slice();
    });
    return {
      requiredMbps: round1(session.requiredBps / 1e6),
      assignedHost: session.assigned,
      activeHost: session.active,
      bufferS: round1(bufferAhead()),
      stalls: session.stalls,
      loader: { xhr: session.sent.xhr, fetch: session.sent.fetch, cdnFetch: cdnFetchGroup() },
      hosts,
      issued,
      races: session.races.slice(),
      switches: session.switches.slice()
    };
  }

  // Which arm of Bilibili's cdn_fetch experiment this viewer is in: "2" fetches
  // fragments, "3" also resumes them, anything else is XHR.
  function cdnFetchGroup() {
    const group = root.webAbTest && root.webAbTest.cdn_fetch;
    return /^\d{1,3}$/.test(String(group)) ? String(group) : null;
  }

  function buildDiagnostics() {
    return {
      version: VERSION,
      installedAt: state.installedAt,
      region: regionKey().split("|")[0],   // timezone only — drop locale
      config,
      status: computeStatus().key,
      counters: {
        rewrites: state.rewriteCount,
        stalls: state.stalls,
        switches: state.switches,
        races: state.races,
        p2pAvoided: Object.keys(state.p2pAvoided).length,
        p2pBlocked: state.p2pBlocked
      },
      synthetic: {
        used: engine.synthetic.used,
        disabled: engine.synthetic.disabled,
        noRetry: engine.synthetic.noRetry
      },
      session: engine.current ? sessionReport(engine.current) : null,
      recentRewrites: state.rewrites.slice(-15)
    };
  }

  // ---- speed visualization ------------------------------------------------

  const SPEED_SAMPLES = 60;       // ~60s of history at 1s resolution
  const SPEED_TICK_MS = 1000;
  const SPEED_WINDOW_MS = 3000;   // trailing window for active-throughput math
  const FRAGMENT_BYTES = 16 * 1024; // smaller than any fragment, larger than any init segment
  const speed = {
    mode: "speed",                // "speed" (Mbps) | "buffer" (seconds ahead)
    mbpsSeries: [],
    bufSeries: [],
    runs: [],                     // for each sample, the stretch it belongs to; see core.serverRun()
    transfers: [],                // recent { start, end, bytes } media transfers
    currentMbps: 0,               // displayed (eased) rate — mirrors dispMbps
    dispMbps: 0,                  // eased value driving the curve + big readout
    avgMbps: 0,                   // slow average, used as the idle anchor
    peakMbps: 0,
    bufferSec: 0,
    dispMax: 0,                   // eased y-axis maximum (smooth rescaling)
    maxAt: 0,                     // when dispMax was last eased
    sawBytes: false,
    activeTicks: 0,               // ticks where playback advanced
    lastTime: 0,
    playing: false,               // playback advanced during the last tick
    prevMbps: 0,                  // dispMbps one tick ago, for the readout tween
    tickAt: 0                     // when the last sample was pushed
  };
  let speedTimer = null;

  // Panel motion. While the chart is on screen it is redrawn every frame, so
  // the curve glides between the one-second samples. `live` adds the ripple at
  // its end, for smooth playback only; `status` and `testingSince` are what
  // the chart shows of the engine's state.
  const motion = { raf: 0, live: false, status: null, testingSince: 0 };
  const PULSE_MS = 2000;

  function nowMs() {
    return (root.performance && root.performance.now) ? root.performance.now() : Date.now();
  }

  // Record one completed media transfer for the active-throughput window. Bytes
  // come from the XHR, or from the response headers of a fetch, and not from
  // Resource Timing: Bilibili's media CDN omits Timing-Allow-Origin, so it
  // would report 0. Where fetches can't be timed the chart falls back to
  // buffer health.
  function recordTransfer(start, end, bytes) {
    if (!(bytes > 0)) {
      return;
    }
    // When the player fetches its fragments, it still reads the init and index
    // segments, a few KB each, by XHR. Those don't make the chart useful, so
    // they don't count as having seen the download.
    if (bytes >= FRAGMENT_BYTES) {
      speed.sawBytes = true;
    }
    // Cache reads are not the network. Counting one would put the peak in the
    // thousands of Mbps, so only their "bytes seen" flag matters.
    if (core.isLinkTransfer(bytes, end - start)) {
      speed.transfers.push({ start: start, end: end, bytes: bytes });
    }
  }

  function installSpeedMeter() {
    if (!speedTimer && typeof setInterval === "function") {
      speedTimer = setInterval(tickSpeed, SPEED_TICK_MS);
    }
  }

  // The run the next sample belongs to. Asking also settles the last one, so a
  // switch shows on the chart at once and not with the next sample.
  function currentRun() {
    const session = engine.current;
    return core.serverRun(speed.runs[speed.runs.length - 1],
      session ? session.cid : null, session ? session.active || session.lastHost : null);
  }

  function tickSpeed() {
    const now = nowMs();
    // Active throughput: bytes per second of time actually spent transferring in
    // the trailing window, so the player's idle gaps between burst downloads
    // don't drag a fast link to zero.
    const sample = core.aggregateThroughput(speed.transfers, now, SPEED_WINDOW_MS);
    speed.transfers = speed.transfers.filter(function keep(tr) {
      return tr.end > now - SPEED_WINDOW_MS;
    });

    // Background tabs get throttled timers anyway; skip the series/UI work and
    // resume cleanly when the tab is visible again.
    if (document.hidden) {
      return;
    }

    let playing = false;
    try {
      if (watchedVideo) {
        if (watchedVideo.buffered && watchedVideo.buffered.length) {
          const end = watchedVideo.buffered.end(watchedVideo.buffered.length - 1);
          speed.bufferSec = Math.max(0, end - watchedVideo.currentTime);
        }
        playing = !watchedVideo.paused && !watchedVideo.ended &&
          watchedVideo.currentTime !== speed.lastTime;
        speed.lastTime = watchedVideo.currentTime;
      }
    } catch (_) {}

    if (sample > 0) {
      // Downloading: ease up toward the measured rate and keep a slow average
      // as the anchor to hold at once the burst ends.
      speed.avgMbps = speed.avgMbps > 0
        ? speed.avgMbps + (sample - speed.avgMbps) * 0.25
        : sample;
      speed.dispMbps += (sample - speed.dispMbps) * 0.45;
      if (sample > speed.peakMbps) {
        speed.peakMbps = sample;
      }
    } else if (playing) {
      // Buffer full, nothing in flight: the link is idle, not slow — drift
      // gently toward the recent average instead of dropping to 0.
      speed.dispMbps += (speed.avgMbps - speed.dispMbps) * 0.05;
    } else {
      // Genuinely idle (paused/ended): relax the reading toward 0.
      speed.dispMbps *= 0.8;
      speed.avgMbps *= 0.8;
    }
    if (speed.dispMbps < 0.05) {
      speed.dispMbps = 0;
    }
    speed.prevMbps = speed.currentMbps;
    speed.currentMbps = speed.dispMbps;
    speed.playing = playing;
    speed.tickAt = now;

    // One sample more than the chart shows: the oldest slides out on the left
    // while the newest slides in on the right.
    speed.mbpsSeries.push(speed.dispMbps);
    if (speed.mbpsSeries.length > SPEED_SAMPLES + 1) {
      speed.mbpsSeries.shift();
    }

    speed.bufSeries.push(speed.bufferSec);
    if (speed.bufSeries.length > SPEED_SAMPLES + 1) {
      speed.bufSeries.shift();
    }

    speed.runs.push(currentRun());
    if (speed.runs.length > SPEED_SAMPLES + 1) {
      speed.runs.shift();
    }

    // If playback is clearly advancing but no fragment has been measured, chart
    // how far ahead the video is buffered instead.
    if (playing) {
      speed.activeTicks += 1;
    }
    speed.mode = !speed.sawBytes && speed.activeTicks >= 6 ? "buffer" : "speed";

    if (panelIsOpen()) {
      syncMotion();
      drawSpeed();
      updateSpeedReadouts();
    }
  }

  function prefersReducedMotion() {
    try {
      return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_) {
      return false;
    }
  }

  // How far the current one-second tick has run, 0..1. Without the frame loop
  // (panel closed, reduced motion) it is 1: the chart shows the newest sample
  // at the right edge and only moves once a second.
  function tickPhase() {
    if (!motion.raf) {
      return 1;
    }
    return Math.max(0, Math.min(1, (nowMs() - speed.tickAt) / SPEED_TICK_MS));
  }

  // Whether the chart takes up room in the panel: not before the first bytes,
  // and not while Advanced settings is open.
  function chartIsShown() {
    const shadow = getShadow();
    const live = shadow && shadow.getElementById("ba-speed");
    return !!live && !live.classList.contains("empty") && !live.classList.contains("fold");
  }

  // Start or stop the frame loop. Called on every tick and status render; the
  // loop also ends itself once the panel closes or the tab is hidden, and the
  // next tick restarts it.
  function syncMotion(info) {
    const shadow = getShadow();
    if (!shadow) {
      return;
    }
    const status = info || computeStatus();
    if (status.key === "testing" && !(motion.status && motion.status.key === "testing")) {
      motion.testingSince = nowMs();
    }
    motion.status = status;
    currentRun();
    const run = panelIsOpen() && chartIsShown() && !document.hidden &&
      typeof root.requestAnimationFrame === "function" && !prefersReducedMotion();
    motion.live = run && speed.playing && status.key === "smooth";
    if (run && !motion.raf) {
      motion.raf = root.requestAnimationFrame(motionFrame);
    } else if (!run && motion.raf) {
      if (typeof root.cancelAnimationFrame === "function") {
        root.cancelAnimationFrame(motion.raf);
      }
      motion.raf = 0;
    }
  }

  function motionFrame() {
    motion.raf = 0;
    if (!panelIsOpen() || document.hidden) {
      return;
    }
    motion.raf = root.requestAnimationFrame(motionFrame);
    drawSpeed();
    const shadow = getShadow();
    const value = shadow && shadow.getElementById("ba-spd-now");
    if (value && speed.mode === "speed") {
      const text = shownMbps().toFixed(1);
      if (value.textContent !== text) {
        value.textContent = text;
      }
    }
  }

  // The readout counts up or down to the new sample over the first 0.6 s of a
  // tick instead of jumping.
  function shownMbps() {
    const k = Math.min(1, tickPhase() / 0.6);
    const eased = 1 - Math.pow(1 - k, 3);
    return speed.prevMbps + (speed.currentMbps - speed.prevMbps) * eased;
  }

  function speedSeries() {
    return speed.mode === "buffer" ? speed.bufSeries : speed.mbpsSeries;
  }

  // Light 3-point moving average to calm per-second jitter before smoothing.
  function smoothSeries(arr) {
    if (arr.length < 3) {
      return arr.slice();
    }
    const out = arr.slice();
    for (let i = 1; i < arr.length - 1; i += 1) {
      out[i] = (arr[i - 1] + arr[i] * 2 + arr[i + 1]) / 4;
    }
    return out;
  }

  // Monotone cubic (Fritsch–Carlson) tangents — same family as d3.curveMonotoneX:
  // smooth through every point with no overshoot. Best fit for time series.
  function monotoneTangents(xs, ys) {
    const n = xs.length;
    const slopes = new Array(n - 1);
    const tan = new Array(n);
    for (let i = 0; i < n - 1; i += 1) {
      slopes[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    }
    tan[0] = slopes[0];
    tan[n - 1] = slopes[n - 2];
    for (let i = 1; i < n - 1; i += 1) {
      tan[i] = slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2;
    }
    for (let i = 0; i < n - 1; i += 1) {
      if (slopes[i] === 0) {
        tan[i] = 0;
        tan[i + 1] = 0;
        continue;
      }
      const a = tan[i] / slopes[i];
      const b = tan[i + 1] / slopes[i];
      const s = a * a + b * b;
      if (s > 9) {
        const tau = 3 / Math.sqrt(s);
        tan[i] = tau * a * slopes[i];
        tan[i + 1] = tau * b * slopes[i];
      }
    }
    return tan;
  }

  function tracePath(ctx, xs, ys, tan) {
    ctx.moveTo(xs[0], ys[0]);
    if (xs.length < 2) {
      return;
    }
    for (let i = 0; i < xs.length - 1; i += 1) {
      const dx = (xs[i + 1] - xs[i]) / 3;
      ctx.bezierCurveTo(
        xs[i] + dx, ys[i] + tan[i] * dx,
        xs[i + 1] - dx, ys[i + 1] - tan[i + 1] * dx,
        xs[i + 1], ys[i + 1]
      );
    }
  }

  // The colour of the server in use. It takes the slow colour once the panel
  // says the server can't keep up, not whenever one reading is low.
  function currentColor(status) {
    const racing = status.session && status.session.racing;
    if (status.key === "off" || status.key === "livePage") {
      return speedPaint.off;
    }
    if (status.key === "slow" || (status.key === "buffering" && status.short) ||
        (status.key === "testing" && (status.short || !racing || racing.trigger !== "manual"))) {
      return speedPaint.slow;
    }
    return speedPaint.fast;
  }

  const CHART_TOP = 14;
  const CHART_BOTTOM = 22;        // the old server's name goes here
  const CHART_RIGHT = 46;         // and the lines to the servers being compared here

  function drawSpeed() {
    const shadow = getShadow();
    const canvas = shadow && shadow.getElementById("ba-spd-canvas");
    if (!canvas || typeof canvas.getContext !== "function") {
      return;
    }
    const dpr = root.devicePixelRatio || 1;
    const w = canvas.clientWidth || 340;
    const h = canvas.clientHeight || 104;
    // Assigning a canvas size reallocates its buffer, so only do it on change.
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const raw = speedSeries();
    const series = smoothSeries(raw);
    const n = series.length;
    if (n < 2) {
      return;
    }
    const p = tickPhase();
    // A new sample turns the previous endpoint into an interior point, which
    // the moving average would shift at once. Blend that in over the tick so
    // the endpoint dot leaves from exactly where it was.
    if (n >= 3) {
      series[n - 2] = raw[n - 2] + (series[n - 2] - raw[n - 2]) * p;
    }

    // No axis is drawn, so the line gets the whole height; the floor keeps a
    // trickle from looking like a fast connection.
    const floor = speed.mode === "buffer" ? 30 : 4;
    let dataMax = floor;
    for (let i = 0; i < n; i += 1) {
      if (series[i] > dataMax) {
        dataMax = series[i];
      }
    }
    // Ease the displayed maximum so rescaling glides. The rate is per second,
    // so it holds whatever the frame rate is.
    const target = dataMax * 1.12;
    const now = nowMs();
    const dt = speed.maxAt ? Math.min(1, (now - speed.maxAt) / SPEED_TICK_MS) : 1;
    speed.maxAt = now;
    speed.dispMax = speed.dispMax > 0
      ? speed.dispMax + (target - speed.dispMax) * (1 - Math.pow(0.75, dt))
      : target;
    const max = speed.dispMax;

    const plotW = w - CHART_RIGHT;
    const bottom = h - CHART_BOTTOM;
    // The curve ends at a point that travels from the previous sample to the
    // newest one over the tick, so it advances continuously. While the series
    // is still filling, the x-axis is elastic and stretches across the full
    // width; once it holds SPEED_SAMPLES + 1 points the window slides instead.
    const left = n > SPEED_SAMPLES ? p : 0;
    const right = n - 2 + p;
    const step = plotW / Math.max(right - left, 0.05);
    const xs = [];
    const ys = [];
    for (let i = 0; i < n; i += 1) {
      xs.push((i - left) * step);
      ys.push(bottom - (series[i] / max) * (bottom - CHART_TOP));
    }
    const tan = monotoneTangents(xs, ys);

    // Where the curve crosses the right edge of the plot: the last segment
    // evaluated at p (x is linear in the Bézier parameter here).
    let ly = ys[n - 1];
    if (p < 1) {
      const dx = step / 3;
      const y0 = ys[n - 2];
      const c0 = y0 + tan[n - 2] * dx;
      const c1 = ys[n - 1] - tan[n - 1] * dx;
      const q = 1 - p;
      ly = q * q * q * y0 + 3 * q * q * p * c0 + 3 * q * p * p * c1 + p * p * p * ys[n - 1];
    }

    const status = motion.status || computeStatus();
    const color = currentColor(status);

    // One stretch of the line and the area under it, in one colour.
    function stretch(x0, x1, paint) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, x1 - x0, h);
      ctx.clip();
      ctx.beginPath();
      tracePath(ctx, xs, ys, tan);
      ctx.lineTo(xs[n - 1], h);
      ctx.lineTo(xs[0], h);
      ctx.closePath();
      const fade = ctx.createLinearGradient(0, CHART_TOP, 0, h);
      fade.addColorStop(0, paint + "38");
      fade.addColorStop(1, paint + "00");
      ctx.fillStyle = fade;
      ctx.fill();
      ctx.beginPath();
      tracePath(ctx, xs, ys, tan);
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.strokeStyle = paint;
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = "11px -apple-system,BlinkMacSystemFont,\"Segoe UI\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif";
    ctx.textBaseline = "alphabetic";
    for (let i = 0, from = 0; i < n; i += 1) {
      const run = speed.runs[i];
      if (i < n - 1 && speed.runs[i + 1] === run) {
        continue;
      }
      // The colour changes just after the last sample from the old server.
      const x0 = Math.max(0, from);
      const x1 = i === n - 1 ? plotW : Math.min(plotW, xs[i] + step * 0.35);
      from = x1;
      if (!run || x1 <= x0) {
        continue;
      }
      stretch(x0, x1, run.left ? speedPaint.slow : i === n - 1 ? color : speedPaint.fast);
      if (run.left && run.host) {
        const name = hostLabel(run.host);
        const x = Math.max(16, x0 + 8);
        if (x + ctx.measureText(name).width + 6 <= x1) {
          ctx.fillStyle = speedPaint.soft;
          ctx.fillText(name, x, h - 6);
        }
      }
    }

    // Comparing servers: one dashed line leaves the end of the curve for each
    // of them.
    const racing = status.key === "testing" && status.session ? status.session.racing : null;
    if (racing) {
      const elapsed = (now - motion.testingSince) / 1000;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = speedPaint.soft;
      ctx.fillStyle = speedPaint.soft;
      for (let i = 0; i < racing.compared; i += 1) {
        const level = racing.compared > 1 ? 0.3 + 0.54 * i / (racing.compared - 1) : 0.57;
        const y = bottom - level * (bottom - CHART_TOP);
        const drawn = motion.raf ? Math.min(1, Math.max(0, (elapsed - i * 0.18) / 0.8)) : 1;
        ctx.save();
        ctx.beginPath();
        ctx.rect(plotW, 0, (w - 10 - plotW) * drawn, h);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(plotW, ly);
        ctx.bezierCurveTo(plotW + 18, ly, plotW + 14, y, w - 10, y);
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = motion.raf ? -elapsed * 22 : 0;
        ctx.stroke();
        ctx.restore();
        if (drawn === 1) {
          ctx.beginPath();
          ctx.arc(w - 10, y, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Smooth playback: the end of the curve sends out a fading ring.
    if (motion.live) {
      const eased = 1 - Math.pow(1 - (now % PULSE_MS) / PULSE_MS, 3);
      ctx.beginPath();
      ctx.arc(plotW, ly, 4 + eased * 7, 0, Math.PI * 2);
      ctx.globalAlpha = 0.35 * (1 - eased);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // The current value. Hollow while the player waits for data.
    const hollow = status.key === "buffering";
    ctx.beginPath();
    ctx.arc(plotW, ly, 4, 0, Math.PI * 2);
    ctx.fillStyle = hollow ? speedPaint.surface : color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = hollow ? color : speedPaint.surface;
    ctx.stroke();
  }

  function updateSpeedReadouts() {
    const shadow = getShadow();
    const live = shadow && shadow.getElementById("ba-speed");
    if (!live) {
      return;
    }
    const buffering = speed.mode === "buffer";
    live.classList.toggle("empty", speedSeries().length === 0 || (!speed.sawBytes && !buffering));
    shadow.getElementById("ba-spd-canvas").setAttribute("aria-label", t(buffering ? "bufTitle" : "spdTitle"));
    shadow.getElementById("ba-spd-unit").textContent = t(buffering ? "bufUnit" : "spdUnit");
    shadow.getElementById("ba-spd-now").textContent = buffering
      ? String(Math.round(speed.bufferSec))
      : shownMbps().toFixed(1);
    shadow.getElementById("ba-spd-foot").textContent = buffering
      ? t("bufTitle")
      : t("spdPeak") + " " + speed.peakMbps.toFixed(1);
  }

  // ---- immersive badge handling ------------------------------------------

  function setBadgeHidden(hidden) {
    const host = document.getElementById(BUTTON_ID);
    if (!host) {
      return;
    }
    host.classList.toggle(IMMERSED_CLASS, hidden);
  }

  function panelIsOpen() {
    const host = document.getElementById(BUTTON_ID);
    return !!(host && host.shadowRoot && host.shadowRoot.querySelector(".ba-panel.open"));
  }

  // The video just moved to another server: the mark opens along its wave and
  // closes again, on the badge and in the panel's header. The panel is usually
  // closed at that moment, so this is the only sign of it. Skipped where it would not be seen, or is not wanted.
  function zapBadge() {
    const host = document.getElementById(BUTTON_ID);
    const badge = host && host.shadowRoot && host.shadowRoot.querySelector(".ba-toggle");
    if (!badge || !badge.classList || document.hidden) {
      return;
    }
    if (!immersive) {
      revealBadge();
    }
    if (prefersReducedMotion() || host.classList.contains(IMMERSED_CLASS)) {
      return;
    }
    [badge, host.shadowRoot.querySelector(".ba-mark")].forEach(function (mark) {
      // Dropping the class and reading layout restarts a zap still in flight.
      mark.classList.remove("ba-zap");
      void mark.getBoundingClientRect();
      mark.classList.add("ba-zap");
    });
  }

  // The badge keeps out of the way: it shows when a page opens, fades, and
  // comes back when the pointer nears its corner, when the video moves to
  // another server, and when playback runs into trouble. While the player
  // fills the window only the pointer brings it back.
  function revealBadge(ms) {
    setBadgeHidden(false);
    revealUntil = Math.max(revealUntil, nowMs() + (ms || REVEAL_TIMEOUT));
    if (revealTimer) {
      clearTimeout(revealTimer);
    }
    revealTimer = setTimeout(settleBadge, revealUntil - nowMs());
  }

  function settleBadge() {
    revealTimer = null;
    // Closing the panel and leaving the badge, with the pointer or with Tab,
    // each start the wait again.
    if (panelIsOpen() || badgeHovered || badgeFocused) {
      return;
    }
    if (!immersive && (shownStatus === "testing" || shownStatus === "buffering")) {
      revealTimer = setTimeout(settleBadge, REVEAL_TIMEOUT);
      return;
    }
    setBadgeHidden(true);
  }

  // A page opened in a background tab shows the badge once it is looked at.
  function introduceBadge() {
    introPending = !!document.hidden;
    if (!introPending) {
      revealBadge(INTRO_TIMEOUT);
    }
  }

  // What the badge shows of the status. Off and live pages are the two states
  // in which the script leaves the video alone.
  const BADGE_CLASSES = { off: "ba-off", livePage: "ba-off", testing: "ba-testing", buffering: "ba-warn", slow: "ba-warn" };

  function markBadge(key) {
    const shadow = getShadow();
    const badge = shadow && shadow.querySelector(".ba-toggle");
    const panel = shadow && shadow.querySelector(".ba-panel");
    if (panel) {
      panel.classList.toggle("ba-off", BADGE_CLASSES[key] === "ba-off");
    }
    if (badge) {
      ["ba-off", "ba-testing", "ba-warn"].forEach(function (name) {
        badge.classList.toggle(name, name === BADGE_CLASSES[key]);
      });
    }
  }

  function noticeStatus(key) {
    const changed = key !== shownStatus;
    shownStatus = key;
    if (changed && !immersive && !document.hidden &&
        (key === "testing" || key === "buffering" || key === "slow")) {
      revealBadge();
    }
  }

  function setImmersive(next) {
    if (next === immersive) {
      return;
    }
    immersive = next;
    if (!immersive || panelIsOpen()) {
      return;
    }
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
    revealUntil = 0;
    introPending = false;
    badgeHovered = false;
    setBadgeHidden(true);
  }

  // Live rooms run a different player: no .bpx-player-container, no data-screen,
  // nothing detectScreenMode() can read (checked against a real room — a live
  // page has zero bpx-* elements).
  function isLivePage() {
    const host = root.location && typeof root.location.hostname === "string"
      ? root.location.hostname.toLowerCase()
      : "";
    return host === "live.bilibili.com" || host === "live.bilibili.tv";
  }

  function detectScreenMode() {
    const container = document.querySelector(".bpx-player-container");
    if (container) {
      const mode = container.getAttribute("data-screen");
      if (mode) {
        return mode;
      }
    }
    if (document.querySelector(".mode-webscreen")) {
      return "web";
    }
    return "normal";
  }

  function setLifted(lifted) {
    const host = document.getElementById(BUTTON_ID);
    if (host) {
      host.classList.toggle(LIFTED_CLASS, lifted);
    }
  }

  function refreshImmersive() {
    const mode = detectScreenMode();
    setLifted(mode === "web" || mode === "full" || mode === "wide");
    setImmersive(mode === "web" || mode === "full");
  }

  function ensurePlayerObserver() {
    const container = document.querySelector(".bpx-player-container");
    if (container && container !== observedContainer) {
      if (playerObserver) {
        playerObserver.disconnect();
      }
      observedContainer = container;
      playerObserver = new MutationObserver(refreshImmersive);
      playerObserver.observe(container, {
        attributes: true,
        attributeFilter: ["data-screen", "class"]
      });
    }
    refreshImmersive();
    watchVideo();
  }

  function handlePointerMove(event) {
    const nearRight = (root.innerWidth - event.clientX) < REVEAL_HOTZONE;
    const nearBottom = (root.innerHeight - event.clientY) < REVEAL_HOTZONE;
    if (nearRight && nearBottom) {
      revealBadge();
    }
  }

  function installImmersiveWatch() {
    document.addEventListener("mousemove", handlePointerMove, { passive: true });
    document.addEventListener("fullscreenchange", refreshImmersive);
    document.addEventListener("webkitfullscreenchange", refreshImmersive);
    document.addEventListener("visibilitychange", onVisibilityChange);
    ensurePlayerObserver();
    setInterval(ensurePlayerObserver, 1500);
  }

  // ---- UI -----------------------------------------------------------------

  const STRINGS = {
    en: {
      title: "Bilibili Accelerator",
      status: {
        off: ["Acceleration off", "Turn it on to move slow videos to faster servers"],
        idle: ["Ready", "Open a video and it'll kick in"],
        smooth: ["Playing smoothly", ""],
        testing: ["Testing other servers…", ""],
        buffering: ["Buffering", ""],
        slow: ["Slow network", ""],
        livePage: ["Live stream", "Live streams aren't accelerated yet"]
      },
      notes: {
        native: function (server) { return "Native server · " + server; },
        switched: function (server) { return "Switched to " + server; },
        fixed: function (server) { return "Fixed server · " + server; },
        short: "The current server is too slow for this video",
        failing: "The current server is failing requests",
        stuck: "This part of the video is downloading too slowly",
        comparing: function (n) { return "Comparing " + n + " servers"; },
        keepingUp: "The server is keeping up; waiting for the player",
        measuring: "Measuring the current server",
        fastest: function (n) { return "Compared " + n + " servers; this one is fastest"; }
      },
      regions: { overseas: "Overseas", mainland: "Mainland" },
      vendors: {
        tencent: "Tencent Cloud", alibaba: "Alibaba Cloud", huawei: "Huawei Cloud", baidu: "Baidu Cloud", akamai: "Akamai"
      },
      switchCount: function (n) { return "Switched servers " + n + (n === 1 ? " time" : " times") + " on this video"; },
      p2pCount: function (n) { return "Kept " + n + " P2P node" + (n === 1 ? "" : "s") + " out of playback"; },
      spdTitle: "Download speed",
      spdUnit: "Mbps",
      spdPeak: "peak",
      bufTitle: "Buffer ahead",
      bufUnit: "s",
      masterTitle: "Acceleration",
      retest: "Test other servers",
      advanced: "Advanced",
      groupServers: "Servers", groupCompat: "Compatibility", groupLook: "Appearance",
      fTheme: "Theme", fAccent: "Colors", fLang: "Language",
      themeLight: "Light", themeDark: "Dark",
      accents: {
        duo: "Blue and pink", navy: "Navy", vermilion: "Vermilion", forest: "Forest and coral",
        indigo: "Indigo and lavender", wine: "Wine and rose", gold: "Black and gold"
      },
      fServer: "Server", fWhen: "Apply to", fFixed: "Fixed server", fMcdn: "MCDN",
      selAuto: "Auto (by measurement)", selFixed: "Use a fixed server",
      hostCustom: "Custom…", fCustomHost: "Server address", hostPlaceholder: "Enter a server address",
      modeBad: "P2P/PCDN nodes only", modeForce: "All video requests",
      mcdnAll: "Proxy all MCDN", mcdnV1: "Proxy /v1 only", mcdnReplace: "Replace host",
      portTitle: "Catch hidden PCDN", stallTitle: "Auto-switch servers",
      akamaiTitle: "Rewrite Akamai", akamaiNote: "Only if Akamai is slow on your network",
      p2pTitle: "Stop bandwidth sharing", p2pNote: "Block Bilibili's P2P upload (reload to apply)",
      diag: "Copy report", diagCopied: "Copied ✓", diagConsole: "See console",
      reload: "Reload"
    },
    zh: {
      title: "Bilibili Accelerator",
      status: {
        off: ["已关闭加速", "打开后自动为慢视频选择更快的线路"],
        idle: ["就绪", "打开视频后自动生效"],
        smooth: ["播放流畅", ""],
        testing: ["正在测试其他线路…", ""],
        buffering: ["缓冲中", ""],
        slow: ["网络较慢", ""],
        livePage: ["直播", "直播暂不加速"]
      },
      notes: {
        native: function (server) { return "原生线路 · " + server; },
        switched: function (server) { return "已切换到 " + server; },
        fixed: function (server) { return "固定线路 · " + server; },
        short: "当前线路速度不足",
        failing: "当前线路请求失败",
        stuck: "当前片段下载过慢",
        comparing: function (n) { return "正在比较 " + n + " 条线路"; },
        keepingUp: "线路速度正常，等待播放器缓冲",
        measuring: "正在测量当前线路",
        fastest: function (n) { return "已比较 " + n + " 条线路，当前线路最快"; }
      },
      regions: { overseas: "海外", mainland: "大陆" },
      vendors: { tencent: "腾讯云", alibaba: "阿里云", huawei: "华为云", baidu: "百度云", akamai: "Akamai" },
      switchCount: function (n) { return "本视频切换了 " + n + " 次线路"; },
      p2pCount: function (n) { return "已避开 " + n + " 个 P2P 节点"; },
      spdTitle: "下载速度",
      spdUnit: "Mbps",
      spdPeak: "峰值",
      bufTitle: "缓冲时长",
      bufUnit: "秒",
      masterTitle: "加速",
      retest: "测试其他线路",
      advanced: "高级设置",
      groupServers: "线路", groupCompat: "兼容", groupLook: "外观",
      fTheme: "主题", fAccent: "配色", fLang: "语言",
      themeLight: "浅色", themeDark: "深色",
      accents: {
        duo: "蓝粉", navy: "浅蓝藏青", vermilion: "米底朱红", forest: "森绿珊瑚",
        indigo: "靛紫薰衣草", wine: "酒红玫粉", gold: "至尊黑金"
      },
      fServer: "服务器", fWhen: "适用范围", fFixed: "固定服务器", fMcdn: "MCDN",
      selAuto: "自动（按实测选择）", selFixed: "使用固定服务器",
      hostCustom: "自定义…", fCustomHost: "服务器地址", hostPlaceholder: "请输入服务器地址",
      modeBad: "仅 P2P/PCDN 节点", modeForce: "所有视频请求",
      mcdnAll: "代理所有 MCDN", mcdnV1: "仅代理 /v1", mcdnReplace: "替换域名",
      portTitle: "抓取隐藏 PCDN", stallTitle: "自动切换线路",
      akamaiTitle: "改写 Akamai", akamaiNote: "仅当 Akamai 在你的网络上很慢时使用",
      p2pTitle: "停止带宽共享", p2pNote: "阻止 B 站的 P2P 上传（刷新后生效）",
      diag: "复制诊断报告", diagCopied: "已复制 ✓", diagConsole: "见控制台",
      reload: "刷新"
    }
  };

  function lang() {
    return config.lang === "zh" ? "zh" : "en";
  }

  function t(key) {
    return STRINGS[lang()][key];
  }

  function getShadow() {
    const host = document.getElementById(BUTTON_ID);
    return host && host.shadowRoot;
  }

  // What the panel reports, from what the engine measured and did. Pages
  // without a video keep the simple states, and a live page says that the
  // engine doesn't cover it.
  function computeStatus() {
    if (!config.enabled) {
      return { key: "off", legacy: true };
    }
    if (isLivePage()) {
      return { key: "livePage", legacy: true };
    }
    const session = engine.current;
    if (!session) {
      return { key: state.status === "smooth" ? "smooth" : "idle", legacy: true };
    }
    const host = session.active || session.lastHost;
    const stats = host ? session.hosts[host] : null;
    const rateBps = stats ? stats.est.estimate() : null;
    const info = {
      key: "smooth",
      session,
      host,
      rateBps,
      // Below what the stream needs, by the same margin a shortfall race uses.
      short: rateBps !== null && session.requiredBps > 0 &&
        rateBps < routing.SHORTFALL_RATE_FACTOR * session.requiredBps,
      // A retry can pin the video to the host it is on without switching it.
      switched: session.switches.length > 0 && !!session.active && session.active !== session.assigned
    };
    if (session.racing) {
      info.key = "testing";
    } else if (engine.stalling) {
      info.key = "buffering";
    } else if (session.verdict && info.short) {
      info.key = "slow";
    }
    if (session.verdict && (info.key === "slow" ||
        (session.verdict.manual && nowMs() - session.verdict.at < VERDICT_NOTE_MS))) {
      info.verdict = session.verdict;
    }
    return info;
  }

  // "海外 · 腾讯云" rather than upos-sz-mirrorcosov.bilivideo.com.
  function hostLabel(host) {
    const d = routing.describeHost(host);
    const s = STRINGS[lang()];
    const vendor = d.vendor ? s.vendors[d.vendor] : d.id;
    return d.region ? s.regions[d.region] + " · " + vendor : vendor;
  }

  // The status line says which server is in use and what happened, with no
  // rates: the number below it is the one place that shows one. The
  // engine's own estimate counts video fragments only, per request, and would
  // never match that number, which averages every media transfer over a few
  // seconds. Each note fits one line of the panel in both languages.
  function statusNote(info) {
    const s = STRINGS[lang()];
    if (info.legacy || !info.session) {
      return s.status[info.key] ? s.status[info.key][1] : s.status.idle[1];
    }
    const n = s.notes;
    const server = info.host ? hostLabel(info.host) : "";
    if (info.key === "testing") {
      const racing = info.session.racing;
      if (racing.trigger === "manual") {
        return n.comparing(racing.compared);
      }
      if (racing.trigger === "errors") {
        return n.failing;
      }
      return racing.trigger === "stuck" ? n.stuck : n.short;
    }
    if (info.key === "buffering") {
      if (info.rateBps === null) {
        return n.measuring;
      }
      return info.short ? n.short : n.keepingUp;
    }
    if (info.verdict) {
      return n.fastest(info.verdict.tested);
    }
    if (!server) {
      return n.measuring;
    }
    if (config.selection !== "auto") {
      return n.fixed(server);
    }
    return info.switched ? n.switched(server) : n.native(server);
  }

  function countText(info) {
    const s = STRINGS[lang()];
    const switches = info && info.session ? info.session.switches.length : 0;
    if (switches > 0) {
      return s.switchCount(switches);
    }
    const p2p = Object.keys(state.p2pAvoided).length;
    return p2p > 0 ? s.p2pCount(p2p) : "";
  }

  // Redraw when anything the panel shows would change: the state, the server,
  // the switch count, the verdict, or whether the server measures short (which
  // decides whether 测试其他线路 is offered).
  function refreshStatus() {
    const info = computeStatus();
    const signature = [info.key, info.host || "", info.session ? info.session.switches.length : 0,
      !!info.short, info.verdict ? info.verdict.at : 0].join("|");
    if (signature !== engine.rendered) {
      engine.rendered = signature;
      renderStatus();
    }
  }

  // Re-translate every tagged node + the dynamic bits, no reload needed.
  function applyLang() {
    const shadow = getShadow();
    if (!shadow) {
      return;
    }
    shadow.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    shadow.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    shadow.querySelectorAll("[data-i18n-label]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.dataset.i18nLabel));
    });
    updateLangButtons();
    updateAppearanceControls();
    updateSpeedReadouts();
    renderStatus();
  }

  function updateLangButtons() {
    const shadow = getShadow();
    if (!shadow) {
      return;
    }
    setSegActive(shadow.getElementById("ba-lang-seg"), lang() === "zh" ? 0 : 1);
  }

  // Reflect the stored colours + theme back onto the picker controls, and keep
  // the swatch tooltips localized. Safe to call before the panel exists.
  function updateAppearanceControls() {
    const shadow = getShadow();
    if (!shadow) {
      return;
    }
    const names = STRINGS[lang()].accents || {};
    shadow.querySelectorAll(".ba-sw").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.accent === config.accent ? "true" : "false");
      const name = names[b.dataset.accent];
      if (name) {
        b.title = name;
        b.setAttribute("aria-label", name);
      }
    });
    // Until one is picked, this shows the one the system asks for.
    setSegActive(shadow.getElementById("ba-theme-seg"), resolveTheme() === "dark" ? 1 : 0);
  }

  function makeOption(value, key, selectedValue) {
    const option = document.createElement("option");
    option.value = value;
    option.dataset.i18n = key;
    option.textContent = t(key);
    option.selected = value === selectedValue;
    return option;
  }

  function createSelect(options, value, onChange) {
    const select = document.createElement("select");
    select.addEventListener("change", function () { onChange(select.value); });
    options.forEach(function (option) {
      select.appendChild(makeOption(option.value, option.key, value));
    });
    return select;
  }

  // A heading and its rows.
  function createGroup(key, rows) {
    const group = document.createElement("div");
    group.className = "ba-group";
    const heading = document.createElement("div");
    heading.className = "ba-group-title";
    heading.dataset.i18n = key;
    heading.textContent = t(key);
    group.appendChild(heading);
    rows.forEach(function (row) { group.appendChild(row); });
    return group;
  }

  // One setting: its name on the left, its control on the right. A select or a
  // text field sits in a <label>; a row of buttons can't, or a click on the
  // name would press the first of them.
  function createField(key, control, tag, noteKey) {
    const row = document.createElement(tag || "label");
    row.className = "ba-row";
    const caption = document.createElement("span");
    [[key, ""], [noteKey, "ba-switch-note"]].forEach(function (line) {
      if (line[0]) {
        const text = document.createElement("span");
        text.className = line[1];
        text.dataset.i18n = line[0];
        text.textContent = t(line[0]);
        caption.appendChild(text);
      }
    });
    row.appendChild(caption);
    row.appendChild(control);
    return row;
  }

  function createAccentPicker() {
    const wrap = document.createElement("div");
    wrap.className = "ba-swatches";
    core.ACCENT_KEYS.forEach(function (key) {
      const badge = themes.THEMES[key].badge;
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "ba-sw";
      swatch.dataset.accent = key;
      swatch.innerHTML = "<svg viewBox=\"0 0 40 40\" aria-hidden=\"true\">" +
        "<circle cx=\"20\" cy=\"20\" r=\"19.5\" fill=\"" + badge.rim + "\" stroke=\"rgba(120,135,150,.45)\"/>" +
        "<g transform=\"translate(5.6 4.4) scale(1.3)\"><path d=\"" + themes.MARK.up + "\" fill=\"" + badge.up + "\"/>" +
        "<path d=\"" + themes.MARK.down + "\" fill=\"" + badge.down + "\"/></g></svg>";
      swatch.setAttribute("aria-pressed", key === config.accent ? "true" : "false");
      swatch.addEventListener("click", function () {
        saveConfig(Object.assign({}, config, { accent: key }));
        applyTheme();
      });
      wrap.appendChild(swatch);
    });
    return wrap;
  }

  function createSwitch(checked, onChange, tag) {
    const sw = document.createElement(tag || "span");
    sw.className = "ba-switch";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked;
    input.addEventListener("change", function () { onChange(input.checked); });
    const slider = document.createElement("span");
    slider.className = "ba-slider";
    sw.appendChild(input);
    sw.appendChild(slider);
    return sw;
  }

  function createSwitchRow(titleKey, noteKey, checked, onChange) {
    return createField(titleKey, createSwitch(checked, onChange), "label", noteKey);
  }

  function renderStatus() {
    const host = document.getElementById(BUTTON_ID);
    const shadow = host && host.shadowRoot;
    if (!shadow) {
      return;
    }
    const info = computeStatus();
    const strings = STRINGS[lang()];
    const words = strings.status[info.key] || strings.status.idle;

    const word = shadow.getElementById("ba-word");
    const note = shadow.getElementById("ba-note");
    const count = shadow.getElementById("ba-count");
    const retestButton = shadow.getElementById("ba-retest");
    const master = shadow.getElementById("ba-master");

    syncMotion(info);
    markBadge(info.key);
    noticeStatus(info.key);
    if (word) {
      word.textContent = words[0];
    }
    if (note) {
      note.textContent = statusNote(info);
    }
    if (count) {
      count.textContent = countText(info);
    }
    if (master) {
      master.checked = config.enabled;
    }
    if (retestButton) {
      // Offered only when there is something to fix: this video stalled, or
      // the server measured below what the stream needs.
      const session = info.session;
      const relevant = !info.legacy && !!session && !session.racing && autoRouting() && isPlayerPage() &&
        (session.stalls > 0 || info.key === "buffering" || info.short);
      retestButton.hidden = !relevant;
      // The footer has room for one of the two.
      if (count) {
        count.hidden = relevant;
      }
    }
  }

  function installUi() {
    if (!document.documentElement || document.getElementById(BUTTON_ID)) {
      return;
    }

    const host = document.createElement("div");
    host.id = BUTTON_ID;
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = [
      // Every --ba-* token is an inline custom property on the host, set by
      // applyTheme(), and inherits across the shadow boundary.
      ":host{position:fixed;right:18px;bottom:18px;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:var(--ba-ink);transition:opacity .25s ease}",
      ":host(.ba-immersed){opacity:0;pointer-events:none}",
      ":host(.ba-lifted){bottom:84px}",
      "*{box-sizing:border-box}",
      "button,input,select{font:inherit}",
      ":focus-visible{outline:2px solid var(--ba-act);outline-offset:2px}",
      ".ba-switch input:focus-visible+.ba-slider{outline:2px solid var(--ba-act);outline-offset:2px}",
      ".ba-toggle{position:relative;display:block;width:40px;height:40px;border:none;border-radius:50%;padding:0;background:none;cursor:pointer;transition:transform .16s ease}",
      ".ba-toggle:hover{transform:translateY(-1px)}",
      ".ba-toggle:active{transform:scale(.94)}",
      ".ba-toggle svg{display:block;width:40px;height:40px;overflow:visible;filter:drop-shadow(0 1px 1px rgba(20,32,43,.22)) drop-shadow(0 3px 6px rgba(20,32,43,.26))}",
      ".ba-up{fill:var(--ba-up)}.ba-down{fill:var(--ba-down)}",
      ".ba-toggle .ba-up{fill:var(--ba-badge-up)}.ba-toggle .ba-down{fill:var(--ba-badge-down)}",
      ".ba-rim{fill:var(--ba-badge-rim);stroke:var(--ba-badge-rim);stroke-width:3.6;stroke-linejoin:round;transform-origin:10.2px 12px}",
      // Off, and live pages, which the engine leaves alone: the same shape in
      // grey, so it can't pass for a badge that is working.
      ".ba-toggle.ba-off .ba-up,.ba-toggle.ba-off .ba-down{fill:#8693a0}.ba-toggle.ba-off .ba-rim{fill:var(--ba-badge-off);stroke:var(--ba-badge-off)}",
      // Comparing servers: an arc circles the badge until the race is over,
      // seconds at most. Stalled or slow: a dot, which stays still.
      ".ba-toggle.ba-testing:before{content:'';position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(transparent 30%,var(--ba-fast));-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));animation:ba-spin 1s linear infinite}",
      ".ba-toggle.ba-warn:after{content:'';position:absolute;right:3px;top:3px;width:11px;height:11px;border-radius:50%;background:var(--ba-badge-warn);box-shadow:0 0 0 2px var(--ba-badge-off)}",
      // The video moved to another server: the two pieces part and close once.
      // The rim grows with them, by as much as keeps all three edges covered.
      ".ba-zap .ba-up{animation:ba-part-up .62s cubic-bezier(.3,.9,.3,1)}.ba-zap .ba-down{animation:ba-part-down .62s cubic-bezier(.3,.9,.3,1)}.ba-zap .ba-rim{animation:ba-part-rim .62s cubic-bezier(.3,.9,.3,1)}",
      "@keyframes ba-part-up{38%{transform:translate(-1.1px,-1.9px)}}",
      "@keyframes ba-part-down{38%{transform:translate(.55px,.95px)}}",
      "@keyframes ba-part-rim{38%{transform:scale(1.183)}}",
      // Hidden by visibility, so it can fade and still can't be reached by the
      // pointer or by Tab while it is closed.
      ".ba-panel{display:flex;visibility:hidden;opacity:0;transform:translateY(8px) scale(.94);transform-origin:calc(100% - 20px) calc(100% + 28px);transition:opacity .12s ease-in,transform .12s ease-in,visibility 0s .12s;flex-direction:column;position:absolute;right:0;bottom:50px;width:min(340px,calc(100vw - 36px));max-height:calc(100vh - 96px);border-radius:16px;background:var(--ba-surface);box-shadow:var(--ba-shadow);overflow:hidden;line-height:1.4}",
      ":host(.ba-lifted) .ba-panel{max-height:calc(100vh - 162px)}",
      ".ba-panel.open{visibility:visible;opacity:1;transform:none;transition:opacity .18s ease-out,transform .18s cubic-bezier(.2,.8,.3,1),visibility 0s}",
      // The mark, the status and the switch stay put; the chart and the
      // settings scroll under them in a window too short for the panel.
      ".ba-head{display:flex;align-items:center;gap:9px;flex:0 0 auto;padding:15px 16px 0}",
      ".ba-mark{display:block;width:22px;height:22px;flex:0 0 auto;overflow:visible}",
      ".ba-panel.ba-off .ba-mark path{fill:var(--ba-off)}",
      ".ba-word{font-size:16px;font-weight:700;margin-right:auto}",
      // Notes are written to fit one line. When one can't (a custom host name,
      // a narrow window), balance the two lines rather than leave a stub.
      ".ba-subnote{flex:0 0 auto;min-height:19px;padding:3px 16px 0;font-size:11px;color:var(--ba-ink-soft);text-wrap:balance}",
      ".ba-body{overflow-y:auto;min-height:0;scrollbar-width:thin;scrollbar-color:var(--ba-ctl) transparent}",
      ".ba-body::-webkit-scrollbar{width:8px}",
      ".ba-body::-webkit-scrollbar-track{background:transparent}",
      ".ba-body::-webkit-scrollbar-thumb{background:var(--ba-ctl);border-radius:4px}",
      // The chart and the settings slide between nothing and their own height.
      // The chart makes way for the settings, and is not there before the
      // first bytes arrive.
      ".ba-speed,.ba-adv{display:grid;transition:grid-template-rows .22s cubic-bezier(.3,.8,.3,1),margin-top .22s cubic-bezier(.3,.8,.3,1)}",
      ".ba-speed{grid-template-rows:1fr}.ba-speed.empty,.ba-speed.fold,.ba-adv{grid-template-rows:0fr}.ba-adv.open{grid-template-rows:1fr}",
      ".ba-speed.empty+.ba-adv,.ba-speed.fold+.ba-adv{margin-top:12px}",
      ".ba-speed-body,.ba-adv-body{min-height:0;overflow:hidden;visibility:visible;transition:visibility 0s}",
      ".ba-speed.empty>.ba-speed-body,.ba-speed.fold>.ba-speed-body,.ba-adv:not(.open)>.ba-adv-body{visibility:hidden;transition-delay:.22s}",
      ".ba-speed-val{display:flex;align-items:baseline;gap:5px;padding:14px 16px 0;font-size:12px;color:var(--ba-ink-soft);font-variant-numeric:tabular-nums}",
      ".ba-speed-val b{font-size:30px;line-height:1;font-weight:700;letter-spacing:-.02em;color:var(--ba-ink)}",
      ".ba-panel.ba-off .ba-speed-val b{color:var(--ba-ink-soft)}",
      ".ba-spd-foot{margin-left:auto;font-size:11px}",
      ".ba-spd-canvas{display:block;width:100%;height:104px}",
      ".ba-switch{position:relative;display:inline-flex;width:42px;height:24px;flex:0 0 auto}",
      ".ba-switch input{position:absolute;inset:0;opacity:0;margin:0;width:100%;height:100%;cursor:pointer}",
      ".ba-slider{position:absolute;inset:0;border-radius:12px;background:var(--ba-off);pointer-events:none;transition:background .2s}",
      ".ba-slider:before{content:'';position:absolute;width:20px;height:20px;left:2px;top:2px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.28);transition:transform .2s cubic-bezier(.3,1.2,.5,1)}",
      ".ba-switch input:checked+.ba-slider{background:var(--ba-fast)}",
      ".ba-switch input:checked+.ba-slider:before{transform:translateX(18px);background:var(--ba-on)}",
      ".ba-group{border-top:1px solid var(--ba-hair);padding:9px 16px 7px}",
      ".ba-group-title{margin-bottom:2px;font-size:11px;font-weight:600;color:var(--ba-ink-soft)}",
      ".ba-row{display:flex;align-items:center;gap:12px;min-height:40px;font-size:13px;font-weight:550}",
      ".ba-row[hidden]{display:none}",
      ".ba-row>span:first-child{margin-right:auto;flex:0 0 auto}",
      ".ba-switch-note{display:block;font-size:11px;font-weight:400;color:var(--ba-ink-soft)}",
      // Native <select> adds its own start inset, 4px in Chromium and 8px in
      // WebKit. Dropping the native appearance removes it; the chevron is ours.
      ".ba-row select{-webkit-appearance:none;appearance:none;flex:0 1 auto;min-width:0;max-width:215px;height:32px;border:none;border-radius:6px;padding:0 14px 0 4px;background:var(--ba-chevron) no-repeat right center/8px 5px;color:var(--ba-ink-soft);font-size:12px;font-weight:400;text-align:right;text-align-last:right;text-overflow:ellipsis;cursor:pointer}",
      ".ba-row select:hover{color:var(--ba-ink)}",
      ".ba-row input[type=text]{flex:0 1 200px;min-width:0;height:30px;border:1px solid var(--ba-ctl);border-radius:8px;padding:0 9px;background:none;color:var(--ba-ink);font-size:12px;font-weight:400}",
      ".ba-seg{display:flex;border-radius:8px;background:var(--ba-hair);padding:2px}",
      ".ba-seg-opt{height:26px;padding:0 10px;border:none;border-radius:6px;background:none;color:var(--ba-ink-soft);font-size:12px;cursor:pointer}",
      ".ba-seg-opt[aria-pressed=\"true\"]{background:var(--ba-surface);color:var(--ba-ink);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.18)}",
      ".ba-swatches{display:flex;gap:9px}",
      ".ba-sw{width:24px;height:24px;border-radius:50%;padding:0;border:none;background:none;cursor:pointer}",
      ".ba-sw svg{display:block;width:100%;height:100%}",
      ".ba-sw[aria-pressed=\"true\"]{box-shadow:0 0 0 2px var(--ba-surface),0 0 0 4px var(--ba-ink)}",
      // The picked swatch wears its own ring, so the focus ring goes around it.
      ".ba-sw[aria-pressed=\"true\"]:focus-visible{outline-offset:5px}",
      ".ba-actions{display:flex;gap:8px;padding:6px 16px 14px}",
      ".ba-actions button{flex:1;height:34px;border:1px solid var(--ba-ctl);border-radius:9px;background:none;color:var(--ba-ink);font-size:12px;font-weight:600;cursor:pointer}",
      ".ba-foot{display:flex;align-items:center;gap:10px;flex:0 0 auto;height:44px;padding:0 16px;border-top:1px solid var(--ba-hair);font-size:11px;color:var(--ba-ink-soft)}",
      ".ba-retest{height:28px;border:none;border-radius:8px;padding:0 11px;background:var(--ba-act);color:var(--ba-on);font-size:12px;font-weight:600;cursor:pointer}",
      ".ba-retest[hidden],.ba-count[hidden]{display:none}",
      ".ba-adv-toggle{display:flex;align-items:center;gap:5px;flex:0 0 auto;height:32px;margin:0 -6px 0 auto;border:none;border-radius:8px;padding:0 6px;background:none;color:var(--ba-ink);font-size:12px;font-weight:600;cursor:pointer}",
      ".ba-adv-toggle:focus-visible{outline-offset:0}",
      ".ba-adv-toggle svg{display:block;width:10px;height:6px;transition:transform .22s}",
      ".ba-adv-toggle[aria-expanded=\"true\"] svg{transform:rotate(180deg)}",
      "@keyframes ba-spin{to{transform:rotate(360deg)}}",
      "@media (prefers-reduced-motion:reduce){*,*:before,*:after{transition:none!important;animation:none!important}}"
    ].join("");

    const toggle = document.createElement("button");
    toggle.className = "ba-toggle";
    toggle.type = "button";
    toggle.title = "Bilibili Accelerator";
    toggle.setAttribute("aria-label", "Bilibili Accelerator");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = BADGE_SVG;
    toggle.addEventListener("mouseenter", function () {
      badgeHovered = true;
      revealBadge();
    });
    toggle.addEventListener("mouseleave", function () {
      badgeHovered = false;
      revealBadge();
    });
    toggle.addEventListener("focus", function () {
      // A click focuses the badge too, and must not pin it to the corner.
      badgeFocused = toggle.matches(":focus-visible");
      revealBadge();
    });
    toggle.addEventListener("blur", function () {
      badgeFocused = false;
      revealBadge();
    });

    const panel = document.createElement("section");
    panel.className = "ba-panel";
    panel.id = PANEL_ID;

    // What is going on, in words, beside the one switch most people need.
    const head = document.createElement("div");
    head.className = "ba-head";
    head.innerHTML = "<svg class=\"ba-mark\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">" + MARK_PIECES + "</svg>";
    const word = document.createElement("span");
    word.id = "ba-word";
    word.className = "ba-word";
    const master = createSwitch(config.enabled, function (checked) {
      saveConfig(Object.assign({}, config, { enabled: checked }));
      if (!checked) {
        state.status = "off";
      } else if (state.status === "off") {
        state.status = "idle";
      }
      renderStatus();
    }, "label");
    const masterInput = master.querySelector("input");
    masterInput.id = "ba-master";
    masterInput.dataset.i18nLabel = "masterTitle";
    head.appendChild(word);
    head.appendChild(master);
    const subnote = document.createElement("div");
    subnote.id = "ba-note";
    subnote.className = "ba-subnote";

    // The speed now, and over the last minute.
    const speedBox = document.createElement("div");
    speedBox.id = "ba-speed";
    speedBox.className = "ba-speed empty";
    speedBox.innerHTML = "<div class=\"ba-speed-body\"><div class=\"ba-speed-val\"><b id=\"ba-spd-now\">0.0</b>" +
      "<span id=\"ba-spd-unit\"></span><span id=\"ba-spd-foot\" class=\"ba-spd-foot\"></span></div>" +
      "<canvas id=\"ba-spd-canvas\" class=\"ba-spd-canvas\" role=\"img\"></canvas></div>";

    // Contextual action: one race now, for the fragment the player is on. It
    // follows the same rule as an automatic race and never saves anything.
    const retestButton = document.createElement("button");
    retestButton.id = "ba-retest";
    retestButton.className = "ba-retest";
    retestButton.type = "button";
    retestButton.hidden = true;
    retestButton.dataset.i18n = "retest";
    retestButton.textContent = t("retest");
    retestButton.addEventListener("click", function () { retest(); });

    // Settings. Their button sits in the footer, so opening them grows the
    // panel upward while the button stays under the cursor.
    const adv = document.createElement("div");
    adv.className = "ba-adv";
    const advToggle = document.createElement("button");
    advToggle.className = "ba-adv-toggle";
    advToggle.id = "ba-adv-toggle";
    advToggle.type = "button";
    advToggle.setAttribute("aria-expanded", "false");
    advToggle.innerHTML = "<span data-i18n=\"advanced\"></span><svg viewBox=\"0 0 10 6\" aria-hidden=\"true\"><path d=\"M1 1l4 4 4-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    advToggle.addEventListener("click", function () {
      const open = adv.classList.toggle("open");
      speedBox.classList.toggle("fold", open);
      advToggle.setAttribute("aria-expanded", open ? "true" : "false");
      drawSpeed();
      syncMotion();
    });

    const selection = createSelect([
      { value: "auto", key: "selAuto" },
      { value: "fixed", key: "selFixed" }
    ], config.selection, function (value) {
      saveConfig(Object.assign({}, config, { selection: value }));
      syncHostControls();
      renderStatus();
    });

    // What the fixed server is used for. In auto mode the routing engine picks
    // healthy hosts from measurements, so neither this nor the Akamai rewrite
    // applies there and both rows are hidden.
    const mode = createSelect([
      { value: "bad-only", key: "modeBad" },
      { value: "force", key: "modeForce" }
    ], config.mode, function (value) {
      saveConfig(Object.assign({}, config, { mode: value }));
      renderStatus();
    });
    const modeField = createField("fWhen", mode);
    const akamaiRow = createSwitchRow("akamaiTitle", "akamaiNote",
      config.rewriteAkamai, function (checked) {
        saveConfig(Object.assign({}, config, { rewriteAkamai: checked }));
      });

    const hostInput = document.createElement("input");
    hostInput.type = "text";
    hostInput.id = "ba-custom-host";
    hostInput.dataset.i18nPlaceholder = "hostPlaceholder";
    hostInput.placeholder = t("hostPlaceholder");
    const customHostField = createField("fCustomHost", hostInput);
    const hostSelect = document.createElement("select");
    hostSelect.id = "ba-fixed-host";
    core.CANDIDATE_POOL.forEach(function (h) {
      const option = document.createElement("option");
      option.value = h;
      option.textContent = h;
      hostSelect.appendChild(option);
    });
    // This sentinel belongs only to the UI; never persist it as a host.
    hostSelect.appendChild(makeOption("custom", "hostCustom", ""));
    const fixedHostField = createField("fFixed", hostSelect);

    // Show the host in use. Only fixed mode displays these rows, and in fixed
    // mode nothing but these two controls changes pcdnHost.
    function syncHostControls() {
      const fixed = config.selection === "fixed";
      const listed = core.CANDIDATE_POOL.indexOf(config.pcdnHost) !== -1;
      hostSelect.value = listed ? config.pcdnHost : "custom";
      hostInput.value = config.pcdnHost;
      fixedHostField.hidden = !fixed;
      customHostField.hidden = !fixed || listed;
      modeField.hidden = !fixed;
      akamaiRow.hidden = !fixed;
    }
    syncHostControls();

    hostInput.addEventListener("change", function () {
      const value = hostInput.value.trim();
      if (value) {
        saveConfig(Object.assign({}, config, { pcdnHost: value }));
      }
      // An empty address is never saved: this puts the host in use back.
      syncHostControls();
    });
    hostSelect.addEventListener("change", function () {
      if (hostSelect.value === "custom") {
        customHostField.hidden = false;
        hostInput.focus();
        hostInput.select();
        return;
      }
      saveConfig(Object.assign({}, config, { pcdnHost: hostSelect.value }));
      syncHostControls();
    });

    const mcdn = createSelect([
      { value: "proxy-all", key: "mcdnAll" },
      { value: "proxy-v1", key: "mcdnV1" },
      { value: "replace", key: "mcdnReplace" }
    ], config.mcdnStrategy, function (value) {
      saveConfig(Object.assign({}, config, { mcdnStrategy: value }));
    });

    const portRow = createSwitchRow("portTitle", null,
      config.portHeuristic, function (checked) {
        saveConfig(Object.assign({}, config, { portHeuristic: checked }));
      });

    const stallRow = createSwitchRow("stallTitle", null,
      config.stallRecovery, function (checked) {
        saveConfig(Object.assign({}, config, { stallRecovery: checked }));
      });

    const p2pRow = createSwitchRow("p2pTitle", "p2pNote",
      config.p2pGuard, function (checked) {
        saveConfig(Object.assign({}, config, { p2pGuard: checked }));
      });

    const diag = document.createElement("button");
    diag.type = "button";
    diag.dataset.i18n = "diag";
    diag.textContent = t("diag");
    let diagTimer = null;
    function showDiagResult(key, ms) {
      diag.textContent = t(key);
      clearTimeout(diagTimer);
      diagTimer = setTimeout(function () { diag.textContent = t("diag"); }, ms);
    }
    diag.addEventListener("click", function () {
      const text = JSON.stringify(buildDiagnostics(), null, 2);
      // writeText() reports failure by rejecting (permission denied, page not
      // focused), not by throwing, so "Copied" waits until it has resolved.
      let copying;
      try {
        copying = Promise.resolve(root.navigator.clipboard.writeText(text));
      } catch (error) {
        copying = Promise.reject(error);
      }
      copying.then(function () {
        showDiagResult("diagCopied", 1500);
      }, function () {
        console.info("[BiliAccelerator] diagnostics", text);
        showDiagResult("diagConsole", 4000);
      });
    });

    const reload = document.createElement("button");
    reload.type = "button";
    reload.dataset.i18n = "reload";
    reload.textContent = t("reload");
    reload.addEventListener("click", function () { root.location.reload(); });

    const actions = document.createElement("div");
    actions.className = "ba-actions";
    actions.appendChild(diag);
    actions.appendChild(reload);

    // The theme and the language in use, whether picked or taken from the system
    // and the browser.
    const themeSeg = createSegToggle("ba-theme-seg", [
      { value: "light", key: "themeLight" },
      { value: "dark", key: "themeDark" }
    ], resolveTheme() === "dark" ? 1 : 0, function (value) {
      saveConfig(Object.assign({}, config, { theme: value }));
      applyTheme();
    });
    const langSeg = createSegToggle("ba-lang-seg", [
      { value: "zh", text: "中文" },
      { value: "en", text: "EN" }
    ], lang() === "zh" ? 0 : 1, function (value) {
      saveConfig(Object.assign({}, config, { lang: value }));
      applyLang();
    });

    const advBody = document.createElement("div");
    advBody.className = "ba-adv-body";
    advBody.appendChild(createGroup("groupServers", [
      createField("fServer", selection), fixedHostField, customHostField, modeField, akamaiRow, stallRow
    ]));
    advBody.appendChild(createGroup("groupCompat", [createField("fMcdn", mcdn), portRow, p2pRow]));
    advBody.appendChild(createGroup("groupLook", [
      createField("fTheme", themeSeg, "div"),
      createField("fAccent", createAccentPicker(), "div"),
      createField("fLang", langSeg, "div")
    ]));
    advBody.appendChild(actions);
    adv.appendChild(advBody);

    const body = document.createElement("div");
    body.className = "ba-body";
    body.appendChild(speedBox);
    body.appendChild(adv);

    const foot = document.createElement("div");
    foot.className = "ba-foot";
    const count = document.createElement("span");
    count.id = "ba-count";
    count.className = "ba-count";
    foot.appendChild(count);
    foot.appendChild(retestButton);
    foot.appendChild(advToggle);

    panel.appendChild(head);
    panel.appendChild(subnote);
    panel.appendChild(body);
    panel.appendChild(foot);

    function closePanel() {
      if (!panel.classList.contains("open")) {
        return;
      }
      panel.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      revealBadge();
    }

    toggle.addEventListener("click", function () {
      toggle.setAttribute("aria-expanded", panel.classList.toggle("open") ? "true" : "false");
      if (panel.classList.contains("open")) {
        updateSpeedReadouts();
        renderStatus();
        drawSpeed();
      }
      revealBadge();
    });

    document.addEventListener("click", function (event) {
      if (!panel.classList.contains("open")) {
        return;
      }
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];
      if (path.indexOf(host) !== -1 || event.target === host) {
        return;
      }
      closePanel();
    });

    const gradients = document.createElement("div");
    gradients.innerHTML = themes.GRADIENTS;

    [panel, toggle].forEach(function (part) {
      part.addEventListener("animationend", function (event) {
        if (event.animationName === "ba-part-down") {
          event.target.closest(".ba-zap").classList.remove("ba-zap");
        }
      });
    });
    shadow.appendChild(style);
    shadow.appendChild(gradients);
    shadow.appendChild(panel);
    shadow.appendChild(toggle);
    document.documentElement.appendChild(host);
    applyLang();
    applyTheme();
    watchSystemTheme();
  }

  // ---- external config bridge (extension popup → page) -------------------

  function installConfigBridge() {
    if (typeof root.addEventListener !== "function") {
      return;
    }
    root.addEventListener("message", function (event) {
      if (event.source !== root) {
        return;
      }
      const data = event.data;
      if (!data || data.__biliAccel !== "config" || !data.config) {
        return;
      }
      // Colours picked before the extension kept a copy of them are only
      // known here.
      if (!data.config.accent && config.accent !== core.DEFAULT_CONFIG.accent) {
        tellExtension({ accent: config.accent });
      }
      if (Object.keys(data.config).length) {
        saveConfig(Object.assign({}, config, data.config), true);
        applyLang();
        applyTheme();
      }
    });
  }

  root.BiliAccelerator = {
    getConfig: function () { return Object.assign({}, config); },
    // applyLang() re-renders the status too, and re-translates the panel when
    // `lang` changed; the panel's own 中/EN toggle would otherwise see the
    // language already set and leave it half translated.
    setConfig: function (next) { saveConfig(Object.assign({}, config, next || {})); applyLang(); applyTheme(); return this.getConfig(); },
    getStats: function () { return JSON.parse(JSON.stringify(state)); },
    getDiagnostics: function () { return buildDiagnostics(); },
    rewriteUrl: function (url) { return core.rewriteUrl(url, rewriteConfig()); },
    retest: function () { return retest(); }
  };

  dropLegacyRankings();
  patchJsonParse();
  watchFetches();
  patchFetch();
  patchXHR();
  patchGlobalPlayInfo("__playinfo__");
  patchGlobalPlayInfo("__INITIAL_STATE__");
  patchGlobalPlayInfo("__NEPTUNE_IS_MY_WAIFU__"); // live room initial state
  installP2PGuard();
  installConfigBridge();

  function bootstrapUi() {
    installUi();
    introduceBadge();
    installImmersiveWatch();
    installSpeedMeter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapUi, { once: true });
  } else {
    bootstrapUi();
  }

  console.info("[BiliAccelerator] installed", root.BiliAccelerator.getConfig());
})(typeof globalThis !== "undefined" ? globalThis : window);

