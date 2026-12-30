# <img src="docs/assets/logo.svg" alt="" width="40" align="top">&nbsp;Bilibili Accelerator

**A lightweight script for watching Bilibili from abroad. It leaves a fast server alone and moves the video off a slow one. For Safari and Chrome alike.**

[![Greasy Fork version](https://img.shields.io/greasyfork/v/582026?label=Greasy%20Fork)](https://greasyfork.org/en/scripts/582026-bilibili-accelerator) [![Installs](https://img.shields.io/greasyfork/dt/582026?label=installs)](https://greasyfork.org/en/scripts/582026-bilibili-accelerator) [![Stars](https://img.shields.io/github/stars/realzza/bilibili-accelerator?style=flat&label=stars)](https://github.com/realzza/bilibili-accelerator/stargazers) [![MIT](https://img.shields.io/github/license/realzza/bilibili-accelerator)](./LICENSE)

[Install](#install) · [How it differs](#how-it-differs) · [FAQ](#faq) · [中文](./README.md)

Outside mainland China, popular Bilibili videos play well and the rest keep buffering. Overseas servers only hold what many people watch; anything else has to be fetched from China first. Within the same minute, one overseas server delivered a popular 4K video at 94 Mbps and a new upload at 4–8 Mbps.

Bilibili Accelerator measures how fast the player is actually downloading. If the current server can't keep up, it compares others and moves the video to one that is clearly faster. There is no server to pick and no page to reload.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/panel-en-dark.png">
    <img src="docs/assets/panel-en-light.png" alt="The panel, showing smooth playback, a switch to a mainland server and the download speed before and after it" width="380">
  </picture>
  <br><sub>The control panel, with demo speeds</sub>
</p>

## How it differs

- **Idle until needed.** While the original server is fast enough, no extra tests run and nothing is switched. P2P nodes are the one exception: a video assigned to a PCDN node uses the regular CDN address Bilibili supplies with it.
- **Bilibili's player stays in charge.** The script changes only the address a video is downloaded from. Downloading, buffering, quality and autoplay are still the player's.
- **No server to pick.** The same server can be ten times faster on one video than on another, so each video is judged separately and there is no fixed ranking. Another server has to be at least 1.5× faster to take over, which keeps playback from bouncing between two.
- **The same in Safari as in Chrome.** Both run one script with the same features and no compatibility mode. In Safari the free Userscripts app is enough. Every change is tested in Chromium and WebKit. Edge and Firefox work too.
- **Lightweight.** Under 60 KB compressed, with no third-party code and no special permissions from the script manager. An automatic comparison downloads 1.5 MB at most.
- **Collects nothing.** No analytics, no reporting, and the code is open under the MIT license.

There are three common ways to deal with slow servers:

| | Bilibili Accelerator | Fixed server | Multi-connection download |
| --- | --- | --- | --- |
| Method | Moves to a faster server when the current one is slow | Sends every video to a server you chose | Downloads from several servers over many connections |
| Picking a server | Not needed | Needed | Usually not needed |
| When the original server is fast | Does nothing | Still uses the chosen server | Still downloads through the script |
| Who downloads the video | Bilibili's player | Bilibili's player | The script |
| Best for | Less popular videos that stall, with nothing to manage afterwards | Knowing which server is fastest for you | Connections where no single server can carry the quality you want |

<sub>Based on how similar scripts described themselves in December 2026. Individual scripts vary.</sub>

## Measured results

| | Before the switch | After |
| --- | --- | --- |
| Download speed | 1–2 Mbps | 16–47 Mbps |
| Buffered ahead | 4–9 s | 70 s, reached in 8–24 s |

<sub>Tested from the US West Coast in September 2026 in Chromium, signed in, with one run on each of two rarely watched videos. Neither stalled after it started. The original server was deliberately set to a slow one to trigger the switch. Results vary by region and ISP; the full record is in [docs/vod-routing.md](docs/vod-routing.md#validation-so-far).</sub>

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
| Colors | Seven sets; the icon and the panel change together |

The icon shows for a few seconds when a page opens, then fades. It returns when the video changes servers or stalls, or when you move the pointer to the lower-right corner. In web fullscreen only the pointer brings it back.

## FAQ

**There is no icon on the page**

It fades when nothing needs attention, so move the pointer to the lower-right corner first. If it still doesn't appear, reload the page and check the permission in step 2 of the installation.

**Videos still stall**

Open **Advanced**, click **Copy report**, and post it to [Issues](https://github.com/realzza/bilibili-accelerator/issues) with the video URL and your region. The report contains no signed media addresses.

**Does it work in the mobile or TV apps?**

No, only in Bilibili's browser player. [docs/router-proxy.md](docs/router-proxy.md) covers the limits of rewriting servers on a router.

**What can't it fix?**

Regional licensing, a damaged source file, or a fault in your own network.

## Releases

**v0.6.0**: a new icon, a redesigned panel and seven color themes. The speed curve is colored by server, and the icon fades when nothing needs attention.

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
