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
      darkSurface: { "--ba-surface": "rgba(14,14,15,.975)", "--ba-card": "#151516", "--ba-border": "#2b2922" }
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
