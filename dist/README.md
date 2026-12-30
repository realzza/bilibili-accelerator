# <img src="docs/assets/logo.svg" alt="" width="40" align="top">&nbsp;Bilibili Accelerator

**海外看 B 站的轻量脚本。线路够快时不介入，跟不上播放时自动切换到更快的一条。Safari 和 Chrome 都能用。**

[![Greasy Fork 版本](https://img.shields.io/greasyfork/v/582026?label=Greasy%20Fork)](https://greasyfork.org/zh-CN/scripts/582026-bilibili-accelerator) [![安装量](https://img.shields.io/greasyfork/dt/582026?label=%E5%AE%89%E8%A3%85%E9%87%8F)](https://greasyfork.org/zh-CN/scripts/582026-bilibili-accelerator) [![Star](https://img.shields.io/github/stars/realzza/bilibili-accelerator?style=flat&label=Star)](https://github.com/realzza/bilibili-accelerator/stargazers) [![MIT](https://img.shields.io/github/license/realzza/bilibili-accelerator?label=%E8%AE%B8%E5%8F%AF%E8%AF%81)](./LICENSE)

[安装](#安装) · [有什么不同](#有什么不同) · [常见问题](#常见问题) · [English](./README.en.md)

海外看热门视频通常流畅，冷门视频却反复缓冲。海外节点只缓存观看量高的内容，其余需要从国内取回。在同一分钟、同一海外节点上，热门 4K 视频的下载速度为 94 Mbps，新上传的视频只有 4–8 Mbps。

Bilibili Accelerator 持续测量播放器的实际下载速度。原线路跟不上播放时，它比较其他线路，切换到明显更快的一条。无需挑选节点，也无需刷新页面。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/panel-zh-dark.png">
    <img src="docs/assets/panel-zh-light.png" alt="面板显示播放流畅、已切换到大陆线路，以及切换前后的下载速度" width="380">
  </picture>
  <br><sub>控制面板，画面中的速度为演示数据</sub>
</p>

## 有什么不同

- **不卡时不介入。** 原线路速度足够时，不发起额外测速，也不更换线路。唯一的例外是 P2P 节点：视频被分配到 PCDN 时，改用 B 站同时提供的 CDN 地址。
- **不接管播放器。** 脚本只改变下载地址。下载、缓冲、清晰度和连播仍由 B 站播放器处理。
- **不用挑节点。** 同一条线路对不同视频的速度可相差十倍，因此每个视频单独判断，不使用固定排名。备选线路至少快 1.5 倍才会启用，避免来回切换。
- **Safari 与 Chrome 功能相同。** 两者使用同一份脚本，Safari 上配合免费的 Userscripts 即可运行，没有单独的兼容模式。每次改动都在 Chromium 和 WebKit 两种内核上测试。Edge 和 Firefox 也可以使用。
- **轻量。** 压缩后不到 60 KB，没有第三方依赖，不向脚本管理器申请特殊权限。自动比较一次线路最多下载 1.5 MB。
- **不收集数据。** 没有统计和上报，代码以 MIT 许可证开源。

常见的解决办法有三类：

| | Bilibili Accelerator | 固定节点 | 多线程下载 |
| --- | --- | --- | --- |
| 做法 | 线路变慢时换到更快的一条 | 所有视频使用指定的节点 | 用多条连接从多个节点同时下载 |
| 需要挑选节点 | 否 | 是 | 通常不需要 |
| 原线路够快时 | 不介入 | 仍使用指定节点 | 仍由脚本下载 |
| 由谁下载视频 | B 站播放器 | B 站播放器 | 脚本 |
| 适合 | 冷门视频卡顿，希望装好后不再操作 | 已知哪个节点最快 | 任何单条线路都达不到所选清晰度的码率 |

<sub>根据同类脚本 2026 年 12 月的公开说明整理，具体行为因脚本而异。</sub>

## 实测

| | 切换前 | 切换后 |
| --- | --- | --- |
| 下载速度 | 1–2 Mbps | 16–47 Mbps |
| 已缓冲 | 4–9 秒 | 70 秒，用时 8–24 秒 |

<sub>2026 年 9 月于美国西海岸测试，Chromium，已登录，两个冷门视频各一次，开播后均未卡顿。为触发切换，测试中将原线路指定为一条慢线路。实际效果因地区和运营商而异，完整记录见 [docs/vod-routing.md](docs/vod-routing.md#validation-so-far)。</sub>

## 安装

1. 安装脚本管理器。Chrome、Edge 和 Firefox 使用 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)，Safari 使用 [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887)。
2. 授予权限。
   - Chrome、Edge：在扩展管理页打开脚本管理器的「详细信息」，开启「允许用户脚本」。没有该选项时，开启「开发者模式」或更新浏览器。
   - Safari：在 Safari 设置中启用 Userscripts，并允许其访问 `bilibili.com`。
3. **[从 Greasy Fork 安装脚本](https://greasyfork.org/zh-CN/scripts/582026-bilibili-accelerator)**，后续版本自动更新。无法访问时使用 [GitHub 备用地址](https://raw.githubusercontent.com/realzza/bilibili-accelerator/main/dist/bilibili-accelerator.user.js)。
4. 刷新已打开的 B 站页面。右下角出现蓝粉色的播放图标即安装成功。

Chrome 和 Edge 也可以不使用脚本管理器：下载本仓库，在扩展管理页开启「开发者模式」，加载 `dist/extension` 目录。

## 使用

安装后自动生效，无需设置。点击右下角的图标可查看当前线路和下载速度。切换线路后，速度曲线换一种颜色，便于对比切换前后的速度。以下选项按需使用：

| 选项 | 作用 |
| --- | --- |
| 测试其他线路 | 视频卡顿或线路速度不足时出现，立即比较各线路 |
| 服务器 | 默认按实测选择，也可以固定使用某一条线路 |
| 停止带宽共享 | 阻止网页通过 P2P 占用上传带宽，默认关闭，刷新后生效 |
| 配色 | 七种，图标与面板同时改变 |

图标在页面打开后显示几秒，随后淡出，切换线路或卡顿时再次出现。将指针移到右下角可随时唤出。网页全屏时，只有指针移到右下角才会显示。

## 常见问题

**页面上没有图标**

图标平时处于淡出状态，将指针移到右下角即可显示。仍没有出现时，刷新页面，并检查安装步骤 2 的权限是否已开启。

**仍然卡顿**

在「高级设置」中点击「复制诊断报告」，连同视频地址和所在地区提交到 [Issues](https://github.com/realzza/bilibili-accelerator/issues)。报告不包含带签名的媒体地址。

**手机 App 或电视能否使用**

不能，本项目只支持浏览器中的 B 站播放器。在路由器上改写线路的限制见 [docs/router-proxy.md](docs/router-proxy.md)。

**哪些情况无法改善**

版权地区限制、源文件损坏，以及本地网络自身的故障。

## 更新记录

**v0.6.0**：更换图标，重新设计面板，提供七种配色。速度曲线按线路着色。无需留意时图标自动淡出。

<details>
<summary>历史版本</summary>

| 版本 | 主要变化 |
| --- | --- |
| [v0.5.2](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.5.2) | 国际版页面和番剧换集后也能切换线路 |
| [v0.5.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.5.1) | 面板和悬浮按钮加入状态动效 |
| [v0.5.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.5.0) | 改为按每个视频的实测速度选择线路，取代缓存排名和逐个轮换 |
| [v0.4.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.4.1) | 固定服务器改为下拉选择，可填写自定义地址 |
| [v0.4.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.4.0) | 修复后台播放卡顿，候选线路覆盖境内外 |
| [v0.3.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.3.0) | 面板支持深浅色和七种主题色 |
| [v0.2.3](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.3) | 提升直播稳定性，卡顿恢复持续重试 |
| [v0.2.2](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.2) | 速度只按实际传输时间计算 |
| [v0.2.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.1) | 新增实时下载速度曲线 |
| [v0.2.0](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.2.0) | 新增自动选择线路、卡顿恢复和中英文面板 |
| [v0.1.3](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.1.3) | 网页全屏时自动隐藏悬浮按钮 |
| [v0.1.2](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.1.2) | 重做悬浮按钮和设置面板 |
| [v0.1.1](https://github.com/realzza/bilibili-accelerator/releases/tag/v0.1.1) | 首个用户脚本版本 |

</details>

## 参与贡献

<a href="https://github.com/realzza/bilibili-accelerator/graphs/contributors"><img src="https://contrib.rocks/image?repo=realzza/bilibili-accelerator&anon=1" alt="贡献者头像"></a>

感谢以上贡献者。欢迎通过 [Issue](https://github.com/realzza/bilibili-accelerator/issues) 反馈问题，或提交 [Pull Request](https://github.com/realzza/bilibili-accelerator/pulls)。本地开发：

```sh
npm install
npx playwright install chromium webkit
npm test              # 单元测试，不需要安装依赖
npm run test:browser  # 在本地模拟页面上测试，不访问 B 站
npm run build         # 生成 dist/
```

`dist/` 随源码一起提交，CI 会检查两者是否一致。版本号只在 `package.json` 中修改。线路选择的设计见 [docs/vod-routing.md](docs/vod-routing.md)。

## 许可证

[MIT](./LICENSE)
