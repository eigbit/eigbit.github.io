# 江南水乡 · 立体纸雕

在线访问：https://eigbit.github.io/jiangnan-papercraft/

一部 30 秒的「立体书」短片，由浏览器用 three.js 实时渲染：白墙黑瓦的老房子沿河排开，石拱桥横卧，乌篷船摇橹转入支流并穿过桥洞，傍晚檐下的红灯笼一盏盏亮起。

## 交互

- 播放 / 暂停、从头播放、拖动进度条、点击章节跳转（纸上小镇 / 灯笼初上 / 转入支流 / 穿过桥洞）
- 声音开关、循环播放、全屏
- 快捷键：空格 播放/暂停 · ← → 快退/快进 5 秒 · M 声音 · F 全屏

## 文件

| 文件 | 说明 |
| :--- | :--- |
| `index.html` | 播放页（标题卡、控制条、章节、访问统计） |
| `scene.js` | 小镇场景：房屋、马头墙、拱桥、乌篷船、垂柳、灯笼、光影与镜头 |
| `harness.js`、`lib/`、`examples/` | papercraft 立体书渲染套件 |
| `vendor/` | three.js r187 |
| `audio.m4a` | 预混音轨（毡琴配乐 + 纸张翻折声） |
| `cover.jpg` | 标题卡背景 |

## 访问统计

遵循仓库统一的 PV/UV 隔离规范：`pageUrl = https://jiangnan-papercraft.eigbit.github.io/jiangnan-papercraft/`，`uvKey = jiangnan_papercraft_isolated_uv_logged`；本地预览（localhost）不计数。

## 第三方许可

- [papercraft](https://github.com/xikhar/papercraft)（MIT，© 2026 Shikhar）：`harness.js`、`lib/`、`examples/`，见 `licenses/papercraft-MIT.txt`
- [three.js](https://github.com/mrdoob/three.js)（MIT）：`vendor/`，见 `licenses/three.js-MIT.txt`
