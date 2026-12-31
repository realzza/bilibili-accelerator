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

  // Paths in a 24-unit box. docs/assets/logo.svg holds the full-size drawing.
  //
  // The badge fills the cut with a colour. It is one shape, `outline`, filled
  // with the wave's colour and, on top, `above` and `below`, which run past it on
  // every side. Its edge is then drawn once, whatever the colour next to it.
  // Clipping the colours instead antialiases the edge once for each and thickens
  // it where two of them meet. `wave` stops .04px short of the edge. On a dark
  // page a half-covered pixel shows more in the light colour than in the other
  // two, so without this the wave looks as if it stuck out.
  const MARK = Object.freeze({
    up: "M4.2 4.72A1.8 1.8 0 0 1 6.9 3.16L14.06 7.29A.42 .42 0 0 1 14.22 7.87L14.09 8.08A3.03 3.03 0 0 1 11.57 9.6A5.08 5.08 0 0 0 7.44 11.98A3.03 3.03 0 0 1 4.87 13.41L4.62 13.41A.42 .42 0 0 1 4.2 12.99Z",
    down: "M4.2 15.88A.42 .42 0 0 1 4.62 15.46L4.87 15.46A5.08 5.08 0 0 0 9.18 13.07A3.03 3.03 0 0 1 11.64 11.64A5.08 5.08 0 0 0 15.87 9.11L15.99 8.89A.42 .42 0 0 1 16.57 8.74L19.51 10.44A1.8 1.8 0 0 1 19.51 13.56L6.9 20.84A1.8 1.8 0 0 1 4.2 19.28Z",
    outline: "M4.2 4.72A1.8 1.8 0 0 1 6.9 3.16L19.51 10.44A1.8 1.8 0 0 1 19.51 13.56L6.9 20.84A1.8 1.8 0 0 1 4.2 19.28Z",
    wave: "M4.222 24V1.64L24 13.058V24Z",
    above: "M-6 13.41H4.87A3.03 3.03 0 0 0 7.44 11.98A5.08 5.08 0 0 1 11.57 9.6A3.03 3.03 0 0 0 14.09 8.08L19 -.42V-6H-6Z",
    below: "M-6 15.46H4.87A5.08 5.08 0 0 0 9.18 13.07A3.03 3.03 0 0 1 11.64 11.64A5.08 5.08 0 0 0 15.87 9.11L21.4 -.47H30V30H-6Z"
  });

  // Pairs are [light panel, dark panel].
  //   fast   switches and the chart while the server keeps up
  //   slow   the chart while it doesn't; both are 3:1 or better on the panel
  //   act    fill of the action button, 4.5:1 or better against ON
  //   badge  the wave between the pieces, the upper and the lower piece; the
  //          same on every page, so the wave has to set the pieces apart on
  //          light and dark ones alike
  const THEMES = Object.freeze({
    duo: {
      fast: ["#0091cc", "#22b8f0"], slow: ["#e8557f", "#ff86a6"], act: ["#007db0", "#22b8f0"],
      badge: { wave: "#ffffff", up: "#0b98d8", down: "#f2557f" }
    },
    navy: {
      fast: ["#14295c", "#d5ecfb"], slow: ["#1a86d3", "#4aa8f0"],
      badge: { wave: "#d5ecfb", up: "#14295c", down: "#1784d0" }
    },
    vermilion: {
      fast: ["#1d1a18", "#fbf1e3"], slow: ["#e5431f", "#ff7f5a"],
      badge: { wave: "#fbf1e3", up: "#1d1a18", down: "#f04a24" }
    },
    forest: {
      fast: ["#0f6b54", "#5fd6b0"], slow: ["#e05a43", "#ff8f7a"],
      badge: { wave: "#e3f3ea", up: "#0f6b54", down: "#e8624b" }
    },
    indigo: {
      fast: ["#33256e", "#dcd2ff"], slow: ["#8364ec", "#a48cff"],
      badge: { wave: "#ebe5ff", up: "#33256e", down: "#8364ec" }
    },
    wine: {
      fast: ["#7a1537", "#ffd3df"], slow: ["#e0557f", "#ff86a8"],
      badge: { wave: "#ffe6ed", up: "#7a1537", down: "#e55f87" }
    }
  });

  const ON = ["#ffffff", "#10161c"];
  const WARN = "#e8910c";

  // The theme as CSS custom properties, for a light or a dark panel.
  function colors(key, dark) {
    const theme = Object.prototype.hasOwnProperty.call(THEMES, key) ? THEMES[key] : THEMES.duo;
    const i = dark ? 1 : 0;
    return {
      "--ba-fast": theme.fast[i],
      "--ba-slow": theme.slow[i],
      "--ba-act": (theme.act || theme.fast)[i],
      "--ba-on": ON[i],
      "--ba-up": theme.fast[i],
      "--ba-down": theme.slow[i],
      "--ba-badge-wave": theme.badge.wave,
      "--ba-badge-up": theme.badge.up,
      "--ba-badge-down": theme.badge.down,
      "--ba-badge-warn": WARN
    };
  }

  return { MARK, THEMES, colors };
});
