const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const core = require("../src/core/rewrite");
const themes = require("../src/core/themes");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("every colour theme a config can hold is drawn, and nothing else is", () => {
  assert.deepEqual(Object.keys(themes.THEMES), [...core.ACCENT_KEYS]);
});

test("button text and the chart's two colours stand out in every theme", () => {
  core.ACCENT_KEYS.forEach((key) => {
    [false, true].forEach((dark) => {
      const colors = themes.colors(key, dark);
      const panel = dark ? "#171b21" : "#ffffff";
      const name = `${key} ${dark ? "dark" : "light"}`;
      const button = contrast(colors["--ba-act"], colors["--ba-on"]);
      assert.ok(button >= 4.5, `${name}: button text ${button.toFixed(2)}`);
      ["--ba-fast", "--ba-slow"].forEach((token) => {
        const line = contrast(colors[token], panel);
        assert.ok(line >= 3, `${name}: ${token} ${line.toFixed(2)}`);
      });
    });
  });
});

test("a colour theme that doesn't exist falls back to the default", () => {
  for (const key of [undefined, "bili", "constructor", "__proto__"]) {
    assert.deepEqual(themes.colors(key, false), themes.colors("duo", false), String(key));
  }
});

test("an accent saved by an earlier version becomes the closest theme", () => {
  const expected = {
    bili: "duo", teal: "forest", emerald: "forest", violet: "indigo",
    pink: "wine", sunset: "vermilion", graphite: "navy"
  };
  Object.keys(expected).forEach((old) => {
    assert.equal(core.normalizeConfig({ accent: old }).accent, expected[old], old);
  });
  assert.equal(core.normalizeConfig({ accent: "toString" }).accent, "duo");
});

// The extension's content script, between a page and the extension's storage.
function loadContentScript(stored) {
  const store = { biliAcceleratorConfig: stored };
  const posted = [];
  let onMessage = null;
  const window = {
    addEventListener(type, listener) { onMessage = type === "message" ? listener : onMessage; },
    postMessage(message) { posted.push(JSON.parse(JSON.stringify(message))); }
  };
  const sandbox = {
    window,
    setTimeout() {},
    document: {
      createElement: () => ({ remove() {} }),
      documentElement: { appendChild(script) { script.onload(); } },
      addEventListener() {}
    },
    chrome: {
      runtime: { getURL: (file) => file },
      storage: {
        onChanged: { addListener() {} },
        sync: {
          get(key, callback) { callback(store[key] ? { [key]: store[key] } : {}); },
          set(next) { Object.assign(store, JSON.parse(JSON.stringify(next))); }
        }
      }
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/extension/content.js"), "utf8"), sandbox);
  return {
    posted,
    saved: () => store.biliAcceleratorConfig,
    fromPage: (config, source) => onMessage({ source: source || window, data: { __biliAccel: "saved", config } })
  };
}

test("a setting saved in the panel reaches the extension's own copy", () => {
  const script = loadContentScript({ enabled: true, lang: "zh" });
  assert.deepEqual(script.posted, [{ __biliAccel: "config", config: { enabled: true, lang: "zh" } }]);
  script.fromPage({ enabled: false, lang: "en", accent: "gold" });
  assert.deepEqual(script.saved(), { enabled: false, lang: "en", accent: "gold" });
});

test("the extension takes only the settings its popup shows, in the form it knows", () => {
  const script = loadContentScript({ enabled: true });
  script.fromPage({ enabled: "no", lang: "fr", accent: "<b>", pcdnHost: "example.com" });
  script.fromPage({ enabled: false }, {});
  assert.deepEqual(script.saved(), { enabled: true });
});
