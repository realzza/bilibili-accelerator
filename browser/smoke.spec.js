const fs = require("node:fs");
const path = require("node:path");
const pkg = require("../package.json");
const {
  test, expect, LIVE_URL, COSOV, AKAM, PCDN, PCDN_VIDEO, ISSUED_VIDEO, EPISODE_ISSUED_VIDEO, NEXT_PLAYURL,
  NEXT_ISSUED_VIDEO, SEGMENT_BYTES
} = require("./site");

// What the unit tests can't see, because they run the page script against a
// stub DOM: that the built userscript installs in a real browser, that its
// hooks sit where the page's own code goes through them, and that the panel
// renders. Routing decisions stay with the unit tests, and playback against
// the real site stays a manual check before a release.

const LIGHT_INK = "rgb(20, 32, 43)";
const DARK_INK = "rgb(232, 237, 242)";

const badge = (page) => page.getByRole("button", { name: "Bilibili Accelerator" });
const panel = (page) => page.locator("#bili-accelerator-panel");

test("the userscript installs and the panel opens from the badge", async ({ page }) => {
  expect(await page.evaluate(() => window.BiliAccelerator.getDiagnostics().version)).toBe(pkg.version);
  await expect(panel(page)).toBeHidden();
  await badge(page).click();
  await expect(panel(page)).toBeVisible();
  // The page's inline playurl was rewritten on the way in, and until a video
  // plays that is what the panel reports.
  await expect(page.locator("#ba-word")).toHaveText("Playing smoothly");
  await page.locator("body").click({ position: { x: 20, y: 20 } });
  await expect(panel(page)).toBeHidden();
});

// An XHR's body is left as the server sent it. It is rewritten where the
// page parses its text, which goes through the JSON.parse hook.
test("a playurl is rewritten when the page reads it inline, by fetch, or by XHR", async ({ page }) => {
  const read = await page.evaluate(async () => ({
    inline: window.__playinfo__,
    fetch: await window.fixture.fetchPlayurl(),
    xhr: await window.fixture.xhrPlayurl()
  }));
  for (const how of ["inline", "fetch", "xhr"]) {
    expect(read[how].data.dash.video[0].baseUrl, how).toBe(ISSUED_VIDEO);
    expect(JSON.stringify(read[how]), how).not.toContain(PCDN);
  }
});

// Past the video a page opens on, the player fetches each playurl itself, and
// that response is all the engine has to build the video's table from. It
// reaches the script in one place, JSON.parse, so it is read and counted once.
test("a playurl the player fetches by XHR is rewritten once and gives the engine its table", async ({ page }) => {
  const info = await page.evaluate((url) => window.fixture.xhrPlayurl(url), NEXT_PLAYURL);
  const video = info.data.dash.video[0];
  expect(video.baseUrl).toBe(NEXT_ISSUED_VIDEO);
  await page.evaluate((url) => window.fixture.loadSegment(url), video.baseUrl);
  const diag = await page.evaluate(() => window.BiliAccelerator.getDiagnostics());
  expect(diag.session.requiredMbps).toBe(2.4);
  expect(diag.session.issued).toEqual({ "video 80 avc1": [COSOV, AKAM], "audio 30280 mp4a": [COSOV, AKAM] });
  // One rewrite for the page's inline playurl, one for this one.
  expect(diag.recentRewrites.map((rewrite) => rewrite.source)).toEqual(["__playinfo__", "JSON.parse"]);
});

test("a fragment the player downloads shows up in the panel", async ({ page, site }) => {
  await badge(page).click();
  const received = await page.evaluate(async () => {
    const info = await window.fixture.fetchPlayurl();
    return window.fixture.loadSegment(info.data.dash.video[0].baseUrl);
  });
  expect(received).toBe(SEGMENT_BYTES);
  expect(site.segments).toEqual([ISSUED_VIDEO]);
  await expect(page.locator("#ba-word")).toHaveText("Playing smoothly");
  await expect(page.locator("#ba-note")).toHaveText("Native server · Overseas · Tencent Cloud");
  // The chart unfolds on the meter's next tick, which is
  // also the first time the chart is drawn on a real canvas.
  await expect(page.locator("#ba-speed")).not.toHaveClass(/empty/);
  await expect(page.locator("#ba-spd-canvas")).toBeVisible();
});

test("a request for a PCDN node leaves the browser for the rewritten URL", async ({ page, site }) => {
  const rewritten = await page.evaluate((url) => window.BiliAccelerator.rewriteUrl(url), PCDN_VIDEO);
  expect(new URL(rewritten).host).not.toBe(PCDN);
  await page.evaluate((url) => window.fixture.loadSegment(url), PCDN_VIDEO);
  expect(site.segments).toEqual([rewritten]);
});

// A bangumi page fetches an episode's playurl when the viewer changes episode
// and reads it with response.json(). That parse is the browser's own and never
// calls JSON.parse on the page, so the fetch hook is the only place the script
// sees the episode, and the one read there has to build the engine's table.
test("a bangumi episode's playurl, read with response.json(), is rewritten and gives the engine its table", async ({ page }) => {
  await page.evaluate(() => {
    const routing = window.BiliAcceleratorRouting;
    const buildTable = routing.buildTable;
    window.tablesBuilt = 0;
    routing.buildTable = function () {
      window.tablesBuilt += 1;
      return buildTable.apply(this, arguments);
    };
  });
  const info = await page.evaluate(() => window.fixture.changeEpisode());
  const video = info.data.video_info.dash.video[0];
  expect(video.base_url).toBe(EPISODE_ISSUED_VIDEO);
  expect(JSON.stringify(info)).not.toContain(PCDN);
  await page.evaluate((url) => window.fixture.loadSegment(url), video.base_url);
  const diag = await page.evaluate(() => window.BiliAccelerator.getDiagnostics());
  expect(diag.session.requiredMbps).toBe(0.6);
  expect(diag.session.issued).toEqual({ "video 32 avc1": [COSOV, AKAM], "audio 30280 mp4a": [COSOV, AKAM] });
  // One rewrite for the page's inline playurl, one for the episode's.
  expect(diag.recentRewrites.map((rewrite) => rewrite.source)).toEqual(["__playinfo__", "fetch"]);
  expect(await page.evaluate(() => window.tablesBuilt)).toBe(1);
});

test("the panel follows the system theme until one is picked, and keeps the pick", async ({ page }) => {
  const word = page.locator("#ba-word");
  await badge(page).click();
  await expect(word).toHaveCSS("color", LIGHT_INK);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(word).toHaveCSS("color", DARK_INK);

  await page.locator("#ba-adv-toggle").click();
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await expect(word).toHaveCSS("color", LIGHT_INK);
  await page.getByRole("button", { name: "中文" }).click();
  await expect(word).toHaveText("播放流畅");

  await page.reload();
  await badge(page).click();
  await expect(word).toHaveText("播放流畅");
  await expect(word).toHaveCSS("color", LIGHT_INK);
});

// In Bilibili's cdn_fetch experiment the player fetches its fragments. They are
// timed by the browser's Resource Timing entries, whose delivery and contents
// for a fetch no stub can vouch for.
test("fragments the player fetches are measured like the ones it loads by XHR", async ({ page }) => {
  await badge(page).click();
  const loads = await page.evaluate(async (url) => [
    await window.fixture.fetchSegment(url, 0),
    await window.fixture.fetchSegment(url, 1)
  ], ISSUED_VIDEO);
  expect(loads).toEqual([{ bytes: SEGMENT_BYTES, retries: 0 }, { bytes: SEGMENT_BYTES, retries: 0 }]);
  const session = () => page.evaluate(() => window.BiliAccelerator.getDiagnostics().session);
  await expect.poll(async () => (await session()).hosts[COSOV]?.requests).toBe(2);
  const { hosts, loader } = await session();
  expect(hosts[COSOV]).toMatchObject({ mb: 0.5, errors: 0 });
  expect(hosts[COSOV].mbps).toBeGreaterThan(0);
  expect(loader).toEqual({ xhr: 0, fetch: 2, cdnFetch: null });
  await expect(page.locator("#ba-speed")).not.toHaveClass(/empty/);
  await expect(page.locator("#ba-spd-unit")).toHaveText("Mbps");
});

test("a fetched fragment its server never answers is finished by the server that wins the race", async ({ page, site }) => {
  site.silent.add(COSOV);
  const load = await page.evaluate((url) => window.fixture.fetchSegment(url), ISSUED_VIDEO);
  expect(load).toEqual({ bytes: SEGMENT_BYTES, retries: 1 });
  const diag = await page.evaluate(() => window.BiliAccelerator.getDiagnostics());
  const [race] = diag.session.races;
  expect(race).toMatchObject({ trigger: "stuck", from: COSOV, stuckMbps: 0 });
  expect(diag.session.activeHost).toBe(race.switchTo);
  expect(new URL(site.segments[site.segments.length - 1]).hostname).toBe(race.switchTo);
  expect(diag.synthetic).toEqual({ used: 1, disabled: false, noRetry: 0 });
});

// Nothing is measured where fetches can't be timed; the chart then shows how
// far ahead the video is buffered.
test("a player whose downloads can't be measured gets a chart of its buffer, not a speed of zero", async ({ page }) => {
  await badge(page).click();
  await page.evaluate(() => {
    const video = document.querySelector("video");
    const started = performance.now();
    const at = () => (performance.now() - started) / 1000;
    Object.defineProperties(video, {
      paused: { get: () => false },
      readyState: { get: () => 4 },
      currentTime: { get: at },
      buffered: { get: () => ({ length: 1, start: () => 0, end: () => at() + 25 }) }
    });
  });
  await expect(page.locator("#ba-spd-unit")).toHaveText("s", { timeout: 12000 });
  await expect(page.locator("#ba-spd-now")).toHaveText("25");
  await expect(page.locator("#ba-spd-canvas")).toBeVisible();
});

test("opening Advanced folds the chart away and leaves its button under the pointer", async ({ page }) => {
  await badge(page).click();
  await page.evaluate(async () => {
    const info = await window.fixture.fetchPlayurl();
    return window.fixture.loadSegment(info.data.dash.video[0].baseUrl);
  });
  const chart = page.locator("#ba-spd-canvas");
  const toggle = page.locator("#ba-adv-toggle");
  await expect(chart).toBeVisible();
  const settings = page.getByRole("checkbox", { name: "Auto-switch servers" });
  await expect(settings).toBeHidden();
  await page.waitForTimeout(400);
  const before = await toggle.boundingBox();
  await toggle.click();
  await expect(settings).toBeVisible();
  await expect(chart).toBeHidden();
  expect(await toggle.boundingBox()).toEqual(before);
  await toggle.click();
  await expect(settings).toBeHidden();
  await expect(chart).toBeVisible();
});

test("the keyboard reaches the badge, and the panel only while it is open", async ({ page, browserName }) => {
  // Safari's Tab skips buttons unless it is told not to; Option-Tab doesn't.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  const focused = () => page.evaluate(() => {
    const active = document.getElementById("bili-accelerator-button").shadowRoot.activeElement;
    return active && { cls: active.className, ring: getComputedStyle(active).outlineStyle };
  });
  const tabToBadge = async () => {
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press(tab);
      const now = await focused();
      if (now) {
        return now;
      }
    }
    return null;
  };
  // The closed panel comes before the badge in the page, so Tab would land in
  // it first if it could be reached.
  expect(await tabToBadge()).toEqual({ cls: "ba-toggle", ring: "solid" });
  await page.waitForTimeout(6500);
  await expect(page.locator("#bili-accelerator-button")).not.toHaveClass(/ba-immersed/);
  await page.keyboard.press("Enter");
  await expect(panel(page)).toBeVisible();
  await expect(badge(page)).toHaveAttribute("aria-expanded", "true");
});

test("the badge shows whether the script is accelerating", async ({ page }) => {
  await expect(badge(page)).not.toHaveClass(/ba-off/);
  await page.evaluate(() => window.BiliAccelerator.setConfig({ enabled: false }));
  await expect(badge(page)).toHaveClass(/ba-off/);
  await page.evaluate(() => window.BiliAccelerator.setConfig({ enabled: true }));
  await expect(badge(page)).not.toHaveClass(/ba-off/);
});

test("a stall puts a dot on the badge and comparing servers an arc", async ({ page }) => {
  await page.evaluate(async () => {
    const info = await window.fixture.fetchPlayurl();
    await window.fixture.loadSegment(info.data.dash.video[0].baseUrl);
    const video = document.querySelector("video");
    Object.defineProperty(video, "paused", { get: () => false, configurable: true });
    Object.defineProperty(video, "readyState", { get: () => 1, configurable: true });
    video.dispatchEvent(new Event("waiting"));
  });
  await expect(badge(page)).toHaveClass(/ba-warn/);
  await page.evaluate(() => {
    const video = document.querySelector("video");
    delete video.readyState;
    delete video.paused;
    video.dispatchEvent(new Event("playing"));
  });
  await expect(badge(page)).not.toHaveClass(/ba-warn/);
});

test("an accent from an earlier version shows as the theme that replaced it", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("biliAccelerator.config.v2", JSON.stringify({ accent: "graphite", lang: "en" })));
  await page.reload();
  await badge(page).click();
  await page.locator("#ba-adv-toggle").click();
  const colors = page.locator(".ba-swatches");
  await expect(colors.getByRole("button", { name: "Navy", exact: true })).toHaveAttribute("aria-pressed", "true");
  const gold = colors.getByRole("button", { name: "Black and gold" });
  await gold.click();
  await expect(gold).toHaveAttribute("aria-pressed", "true");
  // Gold is painted with gradients, which only resolve inside the panel's own tree.
  expect(await badge(page).locator(".ba-down").evaluate((piece) => getComputedStyle(piece).fill)).toContain("#ba-gold");
  expect(await page.locator("#bili-accelerator-button").evaluate((host) => !!host.shadowRoot.getElementById("ba-gold"))).toBe(true);
});

test.describe("in a Chinese browser", () => {
  test.use({ locale: "zh-CN" });

  test("the panel starts in Chinese and keeps a language that was picked", async ({ page }) => {
    await badge(page).click();
    await expect(page.locator("#ba-word")).toHaveText("播放流畅");
    await page.locator("#ba-adv-toggle").click();
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await page.reload();
    await badge(page).click();
    await expect(page.locator("#ba-word")).toHaveText("Playing smoothly");
  });
});

// ---- the badge keeps out of the way ----------------------------------------

const FADED = /ba-immersed/;
const badgeHost = (page) => page.locator("#bili-accelerator-button");

test("the badge fades after a few seconds and the pointer brings it back", async ({ page }) => {
  await expect(badgeHost(page)).not.toHaveClass(FADED);
  await expect(badgeHost(page)).toHaveClass(FADED, { timeout: 10000 });
  const { width, height } = page.viewportSize();
  await page.mouse.move(width / 2, height / 2);
  await expect(badgeHost(page)).toHaveClass(FADED);
  // Resting on the badge keeps it there past the usual wait.
  await page.mouse.move(width - 60, height - 60);
  await page.mouse.move(width - 38, height - 38);
  await page.waitForTimeout(3500);
  await expect(badgeHost(page)).not.toHaveClass(FADED);
  await badge(page).click();
  await expect(panel(page)).toBeVisible();
  await page.mouse.move(width / 2, 20);
  await page.waitForTimeout(3500);
  await expect(badgeHost(page)).not.toHaveClass(FADED);
  await page.locator("body").click({ position: { x: 20, y: 20 } });
  await expect(badgeHost(page)).toHaveClass(FADED, { timeout: 5000 });
});

test("a stall brings the badge back, except while the player fills the window", async ({ page }) => {
  const stall = () => page.evaluate(() => {
    const video = document.querySelector("video");
    Object.defineProperty(video, "paused", { configurable: true, get: () => false });
    video.dispatchEvent(new Event("waiting"));
  });
  await page.evaluate(async () => {
    const info = await window.fixture.fetchPlayurl();
    await window.fixture.loadSegment(info.data.dash.video[0].baseUrl);
  });
  await expect(badgeHost(page)).toHaveClass(FADED, { timeout: 10000 });
  await stall();
  await expect(badgeHost(page)).not.toHaveClass(FADED, { timeout: 5000 });
  await expect(page.locator("#ba-word")).toHaveText("Buffering");

  await page.evaluate(() => {
    document.querySelector("video").dispatchEvent(new Event("playing"));
    document.querySelector(".bpx-player-container").setAttribute("data-screen", "web");
  });
  await expect(badgeHost(page)).toHaveClass(FADED);
  await stall();
  await expect(page.locator("#ba-word")).toHaveText("Buffering");
  await expect(badgeHost(page)).toHaveClass(FADED);
});

test("the panel says that live streams aren't accelerated", async ({ page }) => {
  await page.goto(LIVE_URL);
  await badge(page).click();
  await expect(page.locator("#ba-note")).toHaveText("Live streams aren't accelerated yet");
});

// ---- one line per note ------------------------------------------------------

// The panel's strings live inside the page script's closure. Read the table
// out of the source so that a note added later is measured without anyone
// having to list it here.
function panelStrings() {
  const source = fs.readFileSync(path.join(__dirname, "../src/page/bili-accelerator.page.js"), "utf8");
  const table = /\n  const STRINGS = (\{\n[\s\S]*?\n  \});\n/.exec(source);
  if (!table) {
    throw new Error("STRINGS not found in the page script; panelStrings() needs to follow it");
  }
  return new Function("return " + table[1])();
}

// A note is fixed text, or a function of a server label or of a count. Its
// parameter name says which.
function variants(note, servers) {
  if (typeof note === "string") {
    return [note];
  }
  const param = /\(\s*(\w*)\s*\)/.exec(String(note))[1];
  if (param === "server") {
    return servers.map((server) => note(server));
  }
  if (param === "n") {
    return [1, 12].map((n) => note(n));
  }
  throw new Error("a note takes \"" + param + "\"; variants() needs a value to measure it with");
}

// Everything the status line and the count under it can say. Server labels
// are built as hostLabel() builds them, for every region and vendor.
function statusTexts(strings) {
  const servers = Object.values(strings.regions).flatMap((region) =>
    Object.values(strings.vendors).map((vendor) => region + " · " + vendor));
  const notes = Object.values(strings.status).map((pair) => pair[1])
    .concat(Object.values(strings.notes).flatMap((note) => variants(note, servers)));
  const counts = variants(strings.switchCount, servers).concat(variants(strings.p2pCount, servers));
  return { notes: notes.filter(Boolean), counts };
}

// Runs in the page. Returns every note that isn't exactly one line: the
// notes under switches as rendered, and each status text set into its own element.
function notesOffOneLine(texts) {
  const shadow = document.getElementById("bili-accelerator-button").shadowRoot;
  const lines = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size;
  };
  const off = [];
  shadow.querySelectorAll(".ba-switch-note").forEach((el) => {
    if (lines(el) !== 1) {
      off.push(el.textContent);
    }
  });
  [["ba-note", texts.notes], ["ba-count", texts.counts]].forEach(([id, list]) => {
    const el = shadow.getElementById(id);
    const shown = el.textContent;
    list.forEach((text) => {
      el.textContent = text;
      if (lines(el) !== 1) {
        off.push(text);
      }
    });
    el.textContent = shown;
  });
  return off;
}

test.describe("with room for the whole panel", () => {
  // Tall enough that the open panel doesn't scroll: where scrollbars take up
  // space, one would come out of the width of every row.
  test.use({ viewport: { width: 1280, height: 1100 } });

  // Widths depend on the font. CI runs this on macOS, so it measures the
  // system font there, the same one the notes were written against.
  test("every note fits on one line in English and Chinese", async ({ page }) => {
    const strings = panelStrings();
    const off = {};
    await badge(page).click();
    await page.locator("#ba-adv-toggle").click();
    // A fixed server shows the rows that auto selection hides.
    await page.locator("select:has(option[value=fixed])").selectOption("fixed");
    for (const [lang, button] of [["en", "EN"], ["zh", "中文"]]) {
      await page.getByRole("button", { name: button, exact: true }).click();
      await expect(page.locator("#ba-adv-toggle")).toHaveText(strings[lang].advanced);
      off[lang] = await page.evaluate(notesOffOneLine, statusTexts(strings[lang]));
    }
    expect(off).toEqual({ en: [], zh: [] });
  });
});
