海外看 B 站，热门视频通常流畅，冷门视频却反复缓冲：海外节点只缓存观看量高的内容，其余需要从国内取回。

这个脚本持续测量播放器的实际下载速度。原线路跟不上播放时，它比较其他线路，切换到明显更快的一条，无需刷新页面。

- **每个视频单独判断。** 同一条线路对不同视频的速度可相差十倍，因此不使用固定排名。
- **不干预正常播放。** 原线路速度足够时，不发起额外测速，也不更换线路。
- **切换有门槛。** 备选线路至少快 1.5 倍才会启用，避免来回切换。
- **避开 P2P 节点。** 视频被分配到 PCDN 时，改用 B 站同时提供的 CDN 地址。
- **支持 Safari**，以及 Chrome、Edge 和 Firefox。
- **不收集数据。** 没有统计和上报。

### 使用

安装后刷新已打开的 B 站页面，右下角出现蓝粉色的播放图标即已生效，无需设置。图标几秒后淡出，将指针移到右下角即可重新显示，点击可查看当前线路和下载速度。

没有出现图标时，请检查权限。Chrome、Edge：在扩展管理页打开脚本管理器的「详细信息」，开启「允许用户脚本」。Safari：允许 Userscripts 访问 `bilibili.com`。

仍然卡顿时，在「高级设置」中点击「复制诊断报告」，连同视频地址和所在地区提交到 [GitHub Issues](https://github.com/realzza/bilibili-accelerator/issues)。

实测数据、常见问题和更新记录见 [GitHub](https://github.com/realzza/bilibili-accelerator)。

---

### English

Outside mainland China, popular Bilibili videos play well and the rest keep buffering, because overseas servers only hold what many people watch.

This script measures how fast the player is actually downloading. If the current server can't keep up, it compares others and moves the video to one that is at least 1.5× faster, without reloading the page. While the original server is fast enough, nothing changes. It works in Safari, Chrome, Edge and Firefox, and collects no data.

Reload any open Bilibili tabs after installing. A blue and pink play icon in the lower-right corner means the script is running. It fades after a few seconds; move the pointer to that corner to bring it back. If it is missing in Chrome or Edge, open the script manager's **Details** on the extensions page and turn on **Allow user scripts**.

Measured results and FAQ: [GitHub](https://github.com/realzza/bilibili-accelerator/blob/main/README.en.md)
