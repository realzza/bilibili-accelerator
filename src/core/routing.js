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
