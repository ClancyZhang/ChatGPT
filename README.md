# ChatGPT
A repository specifically for testing GPT

## 星野 · Star Atlas

[下载单文件版 / Download standalone HTML](https://github.com/ClancyZhang/ChatGPT/raw/refs/heads/main/dist/StarAtlas.html)

默认中文。点击页顶 **EN** 切换至英文，点击 **中文** 切回。浏览器允许本地存储时会记住选择。两种界面均可搜索中文星名、英文星名和 HIP 编号，例如“北极星”、Polaris 或 HIP 11767。

### Quick start

Download the standalone HTML, then open it in a modern browser. Alternatively, download the project, extract it and open `index.html`. No network or account is required. Click **EN** in the header for English or **中文** to switch back. The browser saves your preference when local storage is available.

Choose a city or enter coordinates and a UTC offset, including daylight saving if applicable. Tap **Now** for live positions, or set a date and time. The overhead map places east on the left. Tap a star for its direction and altitude. Search accepts Chinese names, English names and HIP numbers. The chart represents geometric positions. Actual visibility depends on terrain, weather and light pollution. Never look directly at the Sun.

### 离线使用

用现代浏览器打开 `index.html` 即可离线运行，无需安装依赖、注册账号或配置 API 密钥。直接打开文件时，某些浏览器会限制设备定位，仍可选择预设城市或手动输入经纬度。

### 观测方法

1. 点击右上角的城市选择地点。北纬和东经填正数。预设城市采用固定 UTC 偏移，跨夏令时需手动调整。换地点会保持同一瞬间，显示当地时间。
2. 北京白天首次打开时预览当晚 21:00。点击「现在」回到实时。点击日期选择 1900 至 2100 年间的时间，或拖动时间轴。播放时每步推进 5 分钟。
3. 北在上、东在左。外圈是地平线，中心是天顶。点击星点、月相或列表看方位角和高度角。放大后拖动，点准星复位。
4. 搜索页支持常见中文星名、太阳、月球、七颗地外行星和 HIP 编号。列表提供部分具名亮星，非全部星表。「地平线上」按视星等排序，负高度代表位于地平线下。

本程序只在本页使用观测坐标，程序本身不向服务器传送坐标。设备定位由浏览器和操作系统提供。星图不接入实时天气，不模拟建筑、地形、大气消光或光污染。地平坐标使用几何高度，不做折射修正，日出日落采用 Astronomy Engine 的标准升落算法。恒星方向以 J2000 星表为基准，包含地球姿态变化，未逐星计算自行。月相按北向上绘制，月面纹理、银河光带和天体大小为示意。切勿直视太阳或通过普通望远镜看太阳。

### 开发

- `sky.js` 负责天文坐标、投影及 Canvas 绘制，`i18n.js` 管理语言、天体名称和翻译，`app.js` 处理时间、地点与交互。
- `node test.cjs` 使用 Node.js 18 或更高版本验证投影、月相、南北半球方位和极昼。
- `python3 build.py` 使用 Python 3 标准库生成单文件离线版 `StarAtlas.html`。修改源码后，运行 `python3 build.py dist/StarAtlas.html` 同步更新下载版本。

### 来源与许可

- [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js) 由 Don Cross 开发。使用浏览器压缩版，MIT 许可全文位于 `vendor/astronomy.browser.min.js` 文件开头。
- [d3-celestial](https://github.com/ofrohn/d3-celestial) 的 `data/stars.6.json` 与 `data/constellations.lines.json` 经字段精简和排序后存入 `vendor/catalog.js`，保留 Olaf Frohn 的 BSD 许可。原始数据来自 [XHIP 星表](https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D)（Anderson 与 Francis，2012）与 IAU 星座图。中文星名参考其 `data/starnames.cn.json` 和常用中文名。英文星名参考 `data/starnames.json`。
