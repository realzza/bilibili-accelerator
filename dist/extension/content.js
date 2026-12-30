(function injectBiliAccelerator() {
  "use strict";

  const api = typeof browser !== "undefined" ? browser : chrome;
  const runtime = api.runtime;
  const STORE_KEY = "biliAcceleratorConfig";

  // Inject the page-context script that does the actual rewriting. It runs in
  // the page world so it can patch fetch/XHR/JSON.parse and window globals.
  const script = document.createElement("script");
  script.src = runtime.getURL("bili-accelerator.page.js");
  script.async = false;
  script.onload = function removeScript() {
    script.remove();
    pushConfig();
  };
  (document.documentElement || document.head).appendChild(script);

  // Bridge synced settings (set from the toolbar popup) into the page world.
  function pushConfig() {
    if (!api.storage || !api.storage.sync) {
      return;
    }
    api.storage.sync.get(STORE_KEY, function (data) {
      window.postMessage({ __biliAccel: "config", config: (data && data[STORE_KEY]) || {} }, "*");
    });
  }

  // The panel saved a setting the popup also shows. Pages can post messages
  // too, so take only these three, and only values of the right form.
  const LANGS = ["en", "zh"];
  window.addEventListener("message", function (event) {
    const data = event.data;
    if (event.source !== window || !data || data.__biliAccel !== "saved" || !data.config ||
        !api.storage || !api.storage.sync) {
      return;
    }
    const next = {};
    if (typeof data.config.enabled === "boolean") {
      next.enabled = data.config.enabled;
    }
    if (LANGS.indexOf(data.config.lang) !== -1) {
      next.lang = data.config.lang;
    }
    if (/^[a-z]{1,20}$/.test(data.config.accent)) {
      next.accent = data.config.accent;
    }
    api.storage.sync.get(STORE_KEY, function (stored) {
      const current = (stored && stored[STORE_KEY]) || {};
      const changed = Object.keys(next).some(function (key) { return next[key] !== current[key]; });
      if (changed) {
        api.storage.sync.set({ [STORE_KEY]: Object.assign({}, current, next) });
      }
    });
  });

  // Re-push on load milestones in case the page listener wasn't ready yet.
  document.addEventListener("DOMContentLoaded", pushConfig);
  setTimeout(pushConfig, 800);

  if (api.storage && api.storage.onChanged) {
    api.storage.onChanged.addListener(function (changes, area) {
      if (area === "sync" && changes[STORE_KEY] && changes[STORE_KEY].newValue) {
        window.postMessage({ __biliAccel: "config", config: changes[STORE_KEY].newValue }, "*");
      }
    });
  }
})();
