海外看 B 站，热门视频通常流畅，冷门视频却反复缓冲：海外节点只缓存观看量高的内容，其余需要从国内取回。

脚本会测量视频的实际下载速度。速度跟不上播放时，换到一条更快的线路，页面不用刷新。

- 自动测速和换线，每个视频单独判断，装好就能用
- 支持 Safari、Chrome、Edge 和 Firefox
- 脚本压缩后不到 65 KB，不需要额外权限
- 线路够快时保持原样
- 分到 P2P 节点（PCDN）的视频会改走普通 CDN
- 不收集数据

### 使用

安装后刷新已打开的 B 站页面，右下角出现蓝粉色的播放图标即已生效，无需设置。图标几秒后淡出，将指针移到右下角即可重新显示，点击可查看当前线路和下载速度。

没有出现图标时，请检查权限。Chrome、Edge：在扩展管理页打开脚本管理器的「详细信息」，开启「允许用户脚本」。Safari：允许 Userscripts 访问 `bilibili.com`。

仍然卡顿时，在「高级设置」中点击「复制诊断报告」，连同视频地址和所在地区提交到 [GitHub Issues](https://github.com/realzza/bilibili-accelerator/issues)。

实测数据、常见问题和更新记录见 [GitHub](https://github.com/realzza/bilibili-accelerator)。

---

### English

Outside mainland China, popular Bilibili videos play well and the rest keep buffering, because overseas servers only hold what many people watch.

The script measures how fast the video is actually downloading. If that can't keep up with playback, it moves the video to a faster server without reloading the page. It changes nothing while the server is fast enough. It is under 65 KB compressed, works in Safari, Chrome, Edge and Firefox, needs no extra permissions and collects no data.

Reload any open Bilibili tabs after installing. A blue and pink play icon in the lower-right corner means the script is running. It fades after a few seconds; move the pointer to that corner to bring it back. If it is missing in Chrome or Edge, open the script manager's **Details** on the extensions page and turn on **Allow user scripts**.

Measured results and FAQ: [GitHub](https://github.com/realzza/bilibili-accelerator/blob/main/README.en.md)
