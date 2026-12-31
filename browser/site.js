const fs = require("node:fs");
const path = require("node:path");
const { test: base, expect } = require("@playwright/test");

// A stand-in for bilibili.com, so the built userscript can run in a real
// browser without the real site. The script is injected the way a userscript
// manager does it, at document-start, into a page served from a Bilibili URL.
// Nothing reaches the network: every request is answered from this file, and
// one the fixture doesn't know is refused and fails the test.

const USERSCRIPT = path.join(__dirname, "../dist/bilibili-accelerator.user.js");
const PAGE_URL = "https://www.bilibili.com/video/BV1xx411c7mD/";
const LIVE_URL = "https://live.bilibili.com/123";
// The part of the video the page opens on, and its next part, which a viewer
// moves to without a page load. Nothing inline covers the second one: its
// playurl is only ever the one the player fetches.
const CID = "42231991605";
const NEXT_CID = "42231991606";

const COSOV = "upos-sz-mirrorcosov.bilivideo.com";
const AKAM = "upos-hz-mirrorakam.akamaized.net";
const PCDN = "xy203x0x113x7xy.mcdn.bilivideo.cn:4483";
const SEGMENT_BYTES = 256 * 1024;

const playurlFor = (cid) => "https://api.bilibili.com/x/player/wbi/playurl?bvid=BV1xx411c7mD&cid=" + cid + "&fnval=4048";
const media = (cid, rep) => "/upgcxcode/05/16/" + cid + "/" + cid + "-1-" + rep + ".m4s";
const pcdnVideo = (cid) => "https://" + PCDN + media(cid, 100026) + "?os=mcdn&upsig=aa";
const issuedVideo = (cid) => "https://" + COSOV + media(cid, 100026) + "?os=cosovbv&upsig=bb";

const PLAYURL = playurlFor(CID);
const NEXT_PLAYURL = playurlFor(NEXT_CID);
const PCDN_VIDEO = pcdnVideo(CID);
const ISSUED_VIDEO = issuedVideo(CID);
const NEXT_ISSUED_VIDEO = issuedVideo(NEXT_CID);

// A playurl as a viewer gets it when Bilibili assigns a PCDN node: the node
// as the base URL, the proper CDN URLs as backups.
function playurl(cid) {
  return {
    code: 0,
    data: {
      dash: {
        video: [{
          id: 80, bandwidth: 2400000, codecs: "avc1.640032",
          baseUrl: pcdnVideo(cid),
          backupUrl: [issuedVideo(cid), "https://" + AKAM + media(cid, 100026) + "?os=akam&hdnts=cc"]
        }],
        audio: [{
          id: 30280, bandwidth: 319173, codecs: "mp4a.40.2",
          baseUrl: "https://" + COSOV + media(cid, 30280) + "?os=cosovbv&upsig=dd",
          backupUrl: ["https://" + AKAM + media(cid, 30280) + "?os=akam&hdnts=ee"]
        }]
      }
    }
  };
}

// An episode a bangumi page changes to without a page load. The page asks
// /ogv/player/playview for the episode's playurl, which keeps its DASH data
// one level further down than a video page's, under data.video_info.
const PLAYVIEW = "//api.bilibili.com/ogv/player/playview?w_rid=9f2c61d0a7b34e58&wts=1791852002";
const episodeUrl = (host, rep, query) =>
  "https://" + host + "/upgcxcode/19/40/587174019/587174019-1-" + rep + ".m4s?" + query;
const EPISODE_ISSUED_VIDEO = episodeUrl(COSOV, 30032, "os=cosovbv&upsig=ff");

function playview() {
  return {
    code: 0,
    message: "success",
    ttl: 1,
    data: {
      play_video_type: "whole",
      video_info: {
        quality: 32,
        dash: {
          video: [{
            id: 32, bandwidth: 633623, codecs: "avc1.64001F",
            base_url: episodeUrl(PCDN, 30032, "os=mcdn&upsig=ee"),
            backup_url: [EPISODE_ISSUED_VIDEO, episodeUrl(AKAM, 30032, "os=akam&hdnts=gg")]
          }],
          audio: [{
            id: 30280, bandwidth: 321833, codecs: "mp4a.40.2",
            base_url: episodeUrl(COSOV, 30280, "os=cosovbv&upsig=hh"),
            backup_url: [episodeUrl(AKAM, 30280, "os=akam&hdnts=ii")]
          }]
        }
      },
      arc: { biz_type: 2, aid: 331253392, cid: 587174019 }
    }
  };
}

function pageHtml() {
  const values = {
    playinfo: JSON.stringify(playurl(CID)).replace(/</g, "\\u003c"),
    playurl: PLAYURL,
    playview: PLAYVIEW,
    lastByte: SEGMENT_BYTES - 1,
    segmentBytes: SEGMENT_BYTES
  };
  return fs.readFileSync(path.join(__dirname, "video.html"), "utf8")
    .replace(/\{\{(\w+)\}\}/g, (_, name) => values[name]);
}

function isCdnHost(hostname) {
  return hostname.endsWith(".bilivideo.com") || hostname.endsWith(".akamaized.net");
}

function answer(route, site) {
  const request = route.request();
  const url = new URL(request.url());
  const cors = { "access-control-allow-origin": "*" };

  if (request.url() === PAGE_URL || request.url() === LIVE_URL) {
    return route.fulfill({ contentType: "text/html; charset=utf-8", body: pageHtml() });
  }
  const cid = [CID, NEXT_CID].find((id) => request.url() === playurlFor(id));
  if (cid) {
    return route.fulfill({ contentType: "application/json", headers: cors, body: JSON.stringify(playurl(cid)) });
  }
  if (url.hostname === "api.bilibili.com" && url.pathname === "/ogv/player/playview") {
    // The page sends its cookies and a JSON body, so the browser asks first
    // and wants its own origin named in the answer.
    const allow = {
      "access-control-allow-origin": new URL(PAGE_URL).origin,
      "access-control-allow-credentials": "true"
    };
    if (request.method() === "OPTIONS") {
      return route.fulfill({
        status: 204,
        headers: Object.assign({ "access-control-allow-headers": "content-type" }, allow)
      });
    }
    if (request.method() === "POST") {
      return route.fulfill({
        contentType: "application/json; charset=utf-8",
        headers: allow,
        body: JSON.stringify(playview())
      });
    }
  }
  if (isCdnHost(url.hostname)) {
    if (request.method() === "OPTIONS") {
      return route.fulfill({
        status: 204,
        headers: Object.assign({ "access-control-allow-headers": "range" }, cors)
      });
    }
    site.segments.push(request.url());
    if (site.silent.has(url.hostname)) {
      return undefined; // connected, and never an answer
    }
    return route.fulfill({
      status: 206,
      contentType: "video/mp4",
      headers: Object.assign({ "content-range": "bytes 0-" + (SEGMENT_BYTES - 1) + "/4194304" }, cors),
      body: Buffer.alloc(SEGMENT_BYTES)
    });
  }
  site.stray.push(request.method() + " " + request.url());
  return route.abort();
}

// Every test starts on the video page with the userscript installed, and
// fails if the page logged an error or asked for something outside the
// fixture, whatever else it checked.
const test = base.extend({
  site: [async ({ context, page }, use) => {
    const site = { segments: [], silent: new Set(), stray: [], errors: [] };
    await context.addInitScript({ path: USERSCRIPT });
    await context.route("**/*", (route) => answer(route, site));
    page.on("pageerror", (error) => site.errors.push(String(error)));
    page.on("console", (message) => {
      const ours = message.type() === "warning" && message.text().includes("[BiliAccelerator]");
      if (message.type() === "error" || ours) {
        site.errors.push(message.text());
      }
    });
    await page.goto(PAGE_URL);
    await use(site);
    expect(site.stray, "requests outside the fixture").toEqual([]);
    expect(site.errors, "errors on the page").toEqual([]);
  }, { auto: true }]
});

module.exports = {
  test, expect, LIVE_URL, COSOV, AKAM, PCDN, PCDN_VIDEO, ISSUED_VIDEO, EPISODE_ISSUED_VIDEO, NEXT_PLAYURL,
  NEXT_ISSUED_VIDEO, SEGMENT_BYTES
};
