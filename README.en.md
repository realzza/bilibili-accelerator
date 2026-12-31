# <img src="docs/assets/logo.svg" alt="" width="40" align="top">&nbsp;Bilibili Accelerator

**Watch Bilibili from abroad. When a video stalls, it moves to a faster server. Lightweight, for Safari and Chrome.**

[![Greasy Fork version](https://img.shields.io/greasyfork/v/582026?label=Greasy%20Fork)](https://greasyfork.org/en/scripts/582026-bilibili-accelerator) [![Installs](https://img.shields.io/greasyfork/dt/582026?label=installs)](https://greasyfork.org/en/scripts/582026-bilibili-accelerator) [![Stars](https://img.shields.io/github/stars/realzza/bilibili-accelerator?style=flat&label=stars)](https://github.com/realzza/bilibili-accelerator/stargazers) [![MIT](https://img.shields.io/github/license/realzza/bilibili-accelerator)](./LICENSE)

[Install](#install) · [Features](#features) · [FAQ](#faq) · [中文](./README.md)

Outside mainland China, popular Bilibili videos play well and the rest keep buffering. Overseas servers only hold what many people watch; anything else has to be fetched from China first. Within the same minute, one overseas server delivered a popular 4K video at 94 Mbps and a new upload at 4–8 Mbps.

Bilibili Accelerator measures how fast the video is actually downloading. If that can't keep up with playback, it moves the video to a faster server without reloading the page.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/panel-en-dark.png">
    <img src="docs/assets/panel-en-light.png" alt="The panel, showing smooth playback, a switch to a mainland server and the download speed before and after it" width="378">
  </picture>
  <br><sub>The control panel, with demo speeds</sub>
</p>

## Features

- Tests and switches servers by itself, for each video separately
- Works in Safari, Chrome, Edge and Firefox
- Under 65 KB compressed, and needs no extra permissions
- Changes nothing while the server is fast enough
- Moves videos off P2P (PCDN) nodes to Bilibili's regular CDN
- Collects no data; MIT licensed

## Measured results

| | Slow server | After the automatic switch |
| --- | --- | --- |
| Download speed | 1–2 Mbps | **16–47 Mbps** |
| Video buffered ahead | under 9 seconds | **70 seconds** |

The more video is buffered ahead, the less likely playback is to stall. The test used two rarely watched videos. After the switch they took 8 and 24 seconds to buffer 70 seconds ahead, and neither stalled after it started.

<sub>Tested from the US West Coast in September 2026 in Chromium, signed in, one run per video. The slow server was chosen on purpose to trigger the switch. Results vary by region and ISP; the full record is in [docs/vod-routing.md](docs/vod-routing.md#validation-so-far).</sub>

## Install

1. Get a script manager: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) for Chrome, Edge and Firefox, or [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887) for Safari.
2. Give it permission to run.
   - Chrome and Edge: on the extensions page, open the script manager's **Details** and turn on **Allow user scripts**. If the option is missing, turn on **Developer mode** or update the browser.
   - Safari: enable Userscripts in Safari Settings and allow it on `bilibili.com`.
3. **[Install the script from Greasy Fork](https://greasyfork.org/en/scripts/582026-bilibili-accelerator)**. It updates automatically. If Greasy Fork is unreachable, use the [GitHub copy](https://raw.githubusercontent.com/realzza/bilibili-accelerator/main/dist/bilibili-accelerator.user.js).
4. Reload any open Bilibili tabs. A blue and pink play icon in the lower-right corner means the script is running.

Chrome and Edge can also run it without a script manager: download this repository, turn on **Developer mode** on the extensions page, and load the `dist/extension` folder.

## Usage

It works as installed. Click the icon in the lower-right corner to see the current server and download speed. The speed curve changes color when the video changes servers, so the speeds before and after are easy to compare. These options are there if you need them:

| Option | What it does |
| --- | --- |
| Test other servers | Appears when a video stalls or its server is too slow, and compares servers right away |
| Server | Picks by measurement by default; can be fixed to one server |
| Stop bandwidth sharing | Keeps the page from using your upload bandwidth for P2P. Off by default; takes effect after a reload |
| Colors | Six sets; the icon and the panel change together |

The icon shows for a few seconds when a page opens, then fades. It returns when the video changes servers or stalls, or when you move the pointer to the lower-right corner. In web fullscreen only the pointer brings it back.

## FAQ

### Q1: Why is there no icon on the page?

It fades when nothing needs attention, so move the pointer to the lower-right corner first. If it still doesn't appear, reload the page and check the permission in step 2 of the installation.

### Q2: What if videos still stall?

Open **Advanced** in the panel, click **Copy report**, and post it to [Issues](https://github.com/realzza/bilibili-accelerator/issues) with the video URL and your region. The report contains no signed media addresses.

### Q3: Does it work in the mobile or TV apps?

No, only in Bilibili's browser player. [docs/router-proxy.md](docs/router-proxy.md) covers the limits of rewriting servers on a router.

### Q4: Which problems can't it fix?

Regional licensing, a damaged source file, or a fault in your own network.

## Releases

**v0.6.0**: a new icon, a redesigned panel and six color themes. The speed curve is colored by server, and the icon fades when nothing needs attention. High-bitrate videos such as 4K now choose a server by its sustained speed, from a renewed list. Switching now also works for viewers whose player Bilibili has moved to downloading with fetch.

<details>
<summary>Earlier versions</summary>

| Version | Main change |
| --- | --- |
| [v0.5.2](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.5.2) | Switching works on international pages and after changing episodes |
| [v0.5.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.5.1) | Status animations for the panel and the badge |
| [v0.5.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.5.0) | Servers chosen per video by measured speed, replacing the cached ranking and rotation |
| [v0.4.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.4.1) | Fixed server became a dropdown with a custom address |
| [v0.4.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.4.0) | Fixed stalls in background playback; candidates cover mainland and overseas servers |
| [v0.3.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.3.0) | Light and dark panel with seven accent colors |
| [v0.2.3](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.3) | Steadier live playback; stall recovery keeps retrying |
| [v0.2.2](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.2) | Speed counted only while data is moving |
| [v0.2.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.1) | Live download-speed graph |
| [v0.2.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.0) | Automatic server selection, stall recovery, English and Chinese panel |
| [v0.1.3](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.1.3) | Badge hides in web fullscreen |
| [v0.1.2](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.1.2) | Rebuilt badge and settings panel |
| [v0.1.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.1.1) | First userscript release |

</details>

## Contributing

<a href="https://github.com/realzza/bilibili-accelerator/graphs/contributors"><img src="https://contrib.rocks/image?repo=realzza/bilibili-accelerator&anon=1" alt="Contributor avatars"></a>

Thanks to everyone above. Bug reports are welcome in [Issues](https://github.com/realzza/bilibili-accelerator/issues), and so are [pull requests](https://github.com/realzza/bilibili-accelerator/pulls). To work on it locally:

```sh
npm install
npx playwright install chromium webkit
npm test              # unit tests; these need no install
npm run test:browser  # runs on a local mock page, never on Bilibili
npm run build         # writes dist/
```

`dist/` is committed with the source, and CI checks that the two match. Change the version only in `package.json`. The design behind server selection is in [docs/vod-routing.md](docs/vod-routing.md).

## License

[MIT](./LICENSE)
