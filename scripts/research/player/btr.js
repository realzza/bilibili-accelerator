// Runs BTR's own download core (range-core, cdn-resolver and idm-downloader
// from github.com/MrTangLuyao/Bilibili-thread-ripper, MIT, loaded separately)
// the way its full takeover drives it: the first segment of a start or a seek
// as a "startup" range written as it arrives, then a window of three segments
// with priorities 55/50/45 and playback deadlines, automatic thread count.
(function (root) {
  "use strict";
  root.createBtrLoader = function (urls) {
    const idm = root.__BILI_IDM_DOWNLOADER_FACTORY__;
    const cdn = root.__BILI_CDN_RESOLVER_FACTORY__;
    const settings = { autoConcurrency: true, mode: "mainland" };
    const nativeFetch = root.fetch.bind(root);
    const downloader = idm.createDownloader({ getSettings: () => settings, nativeFetch });
    const resolver = cdn.createResolver({ baseUrl: urls[0], backupUrl: urls.slice(1) }, () => "mainland", cdn.createBanList());
    let timer = null;
    const load = function (req) {
      if (req.first) { idm.autoConcurrency.newSession(); }
      if (!timer) { timer = setInterval(() => idm.autoConcurrency.buffer(req.ahead(), true), 250); }
      let ordered = 0;
      return downloader.downloadRange({ start: req.start, end: req.end, length: req.end - req.start + 1 }, resolver, {
        parallel: true, kind: "video", startup: req.first, signal: req.signal, deadlineAt: req.deadlineAt,
        priority: req.first ? 120 : Math.max(30, 55 - 5 * req.offset),
        onOrderedChunk: req.first ? async (bytes) => { ordered += bytes.byteLength; req.onOrdered(ordered); } : null
      }).then(() => req.end - req.start + 1);
    };
    load.status = () => ({ threads: idm.autoConcurrency.threads(), nodes: resolver.status() });
    return load;
  };
})(window);
