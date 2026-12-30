(function popup() {
  "use strict";

  const api = typeof browser !== "undefined" ? browser : chrome;
  const STORE_KEY = "biliAcceleratorConfig";
  const enabled = document.getElementById("enabled");
  const themes = globalThis.BiliAcceleratorThemes;

  const STRINGS = {
    en: {
      title: "Bilibili Accelerator",
      accelTitle: "Acceleration",
      accelNote: "Speed up slow videos",
      hint: "Open a Bilibili video and click the play icon in the corner for the current server and settings",
      langTitle: "Language"
    },
    zh: {
      title: "Bilibili Accelerator",
      accelTitle: "加速",
      accelNote: "为慢视频提速",
      hint: "打开任意 B 站视频，点击右下角的播放键图标，查看当前线路和设置",
      langTitle: "语言"
    }
  };

  // The browser's language until one is picked, as in the panel.
  let lang = /^zh\b/i.test(navigator.language || "") ? "zh" : "en";

  function applyLang() {
    const s = STRINGS[lang] || STRINGS.en;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = s[el.dataset.i18n];
    });
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
  }

  // The colours picked in the panel, once the panel has told the extension.
  let accent = "duo";
  const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

  function applyColors() {
    const colors = themes.colors(accent, darkScheme.matches);
    Object.keys(colors).forEach(function (name) {
      document.documentElement.style.setProperty(name, colors[name]);
    });
  }

  document.getElementById("gradients").innerHTML = themes.GRADIENTS;
  document.getElementById("mark-up").setAttribute("d", themes.MARK.up);
  document.getElementById("mark-down").setAttribute("d", themes.MARK.down);
  darkScheme.addEventListener("change", applyColors);
  applyColors();

  function getConfig(cb) {
    if (!api.storage || !api.storage.sync) {
      cb({});
      return;
    }
    api.storage.sync.get(STORE_KEY, function (data) {
      cb((data && data[STORE_KEY]) || {});
    });
  }

  function setConfig(patch) {
    if (!api.storage || !api.storage.sync) {
      return;
    }
    getConfig(function (config) {
      api.storage.sync.set({ [STORE_KEY]: Object.assign({}, config, patch) });
    });
  }

  getConfig(function (config) {
    enabled.checked = config.enabled !== false;
    if (config.lang === "zh" || config.lang === "en") {
      lang = config.lang;
    }
    accent = config.accent || accent;
    applyLang();
    applyColors();
  });

  enabled.addEventListener("change", function () {
    setConfig({ enabled: enabled.checked });
  });

  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      if (lang === b.dataset.lang) {
        return;
      }
      lang = b.dataset.lang;
      applyLang();
      setConfig({ lang: lang });
    });
  });
})();
