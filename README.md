# <img src="docs/assets/logo.svg" alt="" width="40" align="top">&nbsp;Bilibili Accelerator

**海外看 B 站卡顿时，自动换到更快的线路。轻量，支持 Safari 和 Chrome。**

[![Greasy Fork 版本](https://img.shields.io/greasyfork/v/582026?label=Greasy%20Fork)](https://greasyfork.org/zh-CN/scripts/582026-bilibili-accelerator) [![安装量](https://img.shields.io/greasyfork/dt/582026?label=%E5%AE%89%E8%A3%85%E9%87%8F)](https://greasyfork.org/zh-CN/scripts/582026-bilibili-accelerator) [![Star](https://img.shields.io/github/stars/realzza/bilibili-accelerator?style=flat&label=Star)](https://github.com/realzza/bilibili-accelerator/stargazers) [![MIT](https://img.shields.io/github/license/realzza/bilibili-accelerator?label=%E8%AE%B8%E5%8F%AF%E8%AF%81)](./LICENSE)

[安装](#安装) · [特点](#特点) · [常见问题](#常见问题) · [English](./README.en.md)

海外看热门视频通常流畅，冷门视频却反复缓冲。海外节点只缓存观看量高的内容，其余需要从国内取回。在同一分钟、同一海外节点上，热门 4K 视频的下载速度为 94 Mbps，新上传的视频只有 4–8 Mbps。

Bilibili Accelerator 会测量视频的实际下载速度。速度跟不上播放时，它换到一条更快的线路，页面不用刷新。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/panel-zh-dark.png">
    <img src="docs/assets/panel-zh-light.png" alt="面板显示播放流畅、已切换到大陆线路，以及切换前后的下载速度" width="378">
  </picture>
  <br><sub>控制面板，画面中的速度为演示数据</sub>
</p>

## 特点

- 自动测速和换线，每个视频单独判断，装好就能用
- 支持 Safari、Chrome、Edge 和 Firefox
- 脚本压缩后不到 65 KB，不需要额外权限
- 线路够快时保持原样
- 分到 P2P 节点（PCDN）的视频会改走普通 CDN
- 不收集数据，MIT 许可证开源

## 实测

| | 慢线路 | 自动换线后 |
| --- | --- | --- |
| 下载速度 | 1–2 Mbps | **16–47 Mbps** |
| 提前缓冲的时长 | 不到 9 秒 | **70 秒** |

提前缓冲得越长，播放越不容易卡顿。测试用了两个冷门视频，换线后分别用 8 秒和 24 秒缓冲到 70 秒，开播后都没有卡顿。

<sub>2026 年 9 月在美国西海岸测试，Chromium，已登录，每个视频测一次。为触发换线，测试时特意指定了一条慢线路。实际效果因地区和运营商而异，完整记录见 [docs/vod-routing.md](docs/vod-routing.md#validation-so-far)。</sub>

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
| 配色 | 六种，图标与面板同时改变 |

图标在页面打开后显示几秒，随后淡出，切换线路或卡顿时再次出现。将指针移到右下角可随时唤出。网页全屏时，只有指针移到右下角才会显示。

## 常见问题

### Q1：页面上看不到图标怎么办？

图标平时会自动淡出，把鼠标移到页面右下角就会显示。如果还是没有，刷新页面，并检查[安装](#安装)第 2 步的权限是否已开启。

### Q2：装好后视频还是卡怎么办？

打开面板的「高级设置」，点击「复制诊断报告」，连同视频地址和所在地区提交到 [Issues](https://github.com/realzza/bilibili-accelerator/issues)。报告不包含带签名的媒体地址。

### Q3：手机 App 或电视上能用吗？

不能，本项目只支持浏览器中的 B 站播放器。在路由器上改写线路的限制见 [docs/router-proxy.md](docs/router-proxy.md)。

### Q4：哪些卡顿或无法播放的情况解决不了？

视频有地区版权限制、视频文件本身损坏，或者你自己的网络有故障。

## 更新记录

**v0.6.0**：更换图标，重新设计面板，提供六种配色。速度曲线按线路着色。无需留意时图标自动淡出。4K 等高码率视频改按持续下载速度选择线路，并更新了备选线路。B 站让部分用户的播放器改用 fetch 下载视频，此前这些用户无法自动切换线路，现已支持。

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
