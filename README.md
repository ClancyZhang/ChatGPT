# ChatGPT
A repository specifically for testing GPT

## 星野 · Star Atlas

[打开星野 / Open Star Atlas](https://clancyzhang.github.io/ChatGPT/) · [下载单文件版 / Download standalone HTML](https://github.com/ClancyZhang/ChatGPT/raw/refs/heads/main/dist/StarAtlas.html)

默认中文。点击页顶 **EN** 切换至英文，点击 **中文** 切回。浏览器允许本地存储时会记住选择。两种界面均可搜索中文星名、英文星名和 HIP 编号，例如“北极星”、Polaris 或 HIP 11767。

### 手机安装与观测

- 在手机浏览器打开上方网址，点顶部的下载图标（安装与离线）。等待「星图与图鉴文字已可离线使用」。如果浏览器支持应用内安装，可直接点「安装星野」。
- Android Chrome 可使用菜单中的「添加到主屏幕」，iPhone 可从 Safari 的分享菜单添加到主屏幕。首次从主屏幕启动时，建议联网确认缓存状态。浏览器清理站点数据会删除缓存。
- 同一面板可下载独立的 HTML 文件作为备用。星图、计算、图鉴文字和观星时段可离线使用。照片按需联网获取，应用不会主动缓存第三方照片。
- 星图上双指缩放，放大后单指拖动。点准星复位。点「红光」切换显示颜色，查看照片原色时请关闭。
- 在「月相与日照」旁点「观星时段」，从本地正午到次日正午查看天文黑夜及其中月亮不在地平线上的时段。可翻阅前后夜晚，点时段预览中间时刻。凌晨日出前默认展示正在经历的夜晚。结果不包含天气、环境光和地形。
- 新版本准备就绪时，安装入口会显示小圆点。点「刷新并更新」将重载页面。也可关闭该站点所有窗口后重新打开。

### 跟随朝向与实景寻星

1. 确认右上角的城市或应用手机坐标，点「现在」。全天图点「跟随朝向」后，允许读取方向。平持时手机顶边所指的方位会转到上方，竖持时使用后置镜头朝向。文字保持正立，再点方位按钮恢复北朝上。若缺少绝对方向或方位有偏差，将手机平放，顶边朝正北，点「设为北」。
2. 点「体感寻星」打开当前时刻的局部视野。手动模式可拖动或使用方向键。点「选目标」搜索，或在全天图选中天体后点「实时导航」。点「体感」后将手机背面朝向天空，跟随箭头和转动角度移动。准星附近可锁定天体，有条目的目标可打开图鉴。地平线下的目标会显示负高度。请勿直视或将镜头对准太阳。
3. 点「AR 实景」后才会尝试调用后置相机。相机预览只在本机显示，不录音、不保存或上传画面。切换到手动或体感、退出寻星、切到后台时停止相机。相机不可用时可用体感，传感器不可用时可手动浏览。
4. 若方位有偏差，远离磁性配件，打开「校准」。将镜头水平对准正北，或先选中已知亮星，将真实亮星放在准星中心后点对应按钮。可微调方位修正及镜头视角。校准仅对当前会话有效。仅提供相对方向的手机需先校准。
5. 标注按天文位置和手机姿态估算。磁偏角、传感器漂移和不同镜头视角都可能造成误差，不分析相机中的星点。请优先使用 HTTPS 网站或已安装的应用，单文件版的传感器和相机可用性取决于浏览器。

### 天体图鉴

点击「观测目标」旁的「图鉴」，从下拉框选择天体，或用左右箭头翻阅。也可点选星图上的目标，再点「照片与简介」。图鉴涵盖太阳、月球、七颗地外行星和 56 颗有常用名称的亮星。普通星点保留原来的观测数据。

中英文简介、星图和位置计算均可离线使用。打开图鉴时才会向图片提供方请求当前条目的历史照片。照片拍摄时间与星图选择的时间无关。恒星巡天照片以星表坐标为中心，视场为 1.5°，亮星可能因曝光而显得较大，不能据此判断星体实际直径。照片下方可打开来源和署名。

### Quick start

Download the standalone HTML, then open it in a modern browser. Alternatively, download the project, extract it and open `index.html`. The chart and notes work offline without an account. Photos load online when you open an entry. Click **EN** in the header for English or **中文** to switch back. The browser saves your preference when local storage is available.

Choose a city or enter coordinates and a UTC offset, including daylight saving if applicable. Tap **Now** for live positions, or set a date and time. The overhead map places east on the left. Tap a star for its direction and altitude. Search accepts Chinese names, English names and HIP numbers. The chart represents geometric positions. Actual visibility depends on terrain, weather and light pollution. Never look directly at the Sun.

Tap **Atlas** next to Observing targets, or select a named object and choose **Photo & overview**. Use the arrows or the object menu to browse all 65 entries. Photos are archival. Survey images show a 1.5° field centered on the catalog position. Apparent star sizes in the photographs depend on exposure.

### Follow and AR finder

Check the location and tap **Now**. Tap **Follow** to rotate the overhead map with the phone. To align, hold it flat, point the top edge north and tap **Set north**. Tap the heading again to reset the map.

Open **Finder** for the current sky or select an object and choose **Find live**. Drag in **Manual**, use **Target** to search, then select **Motion** for arrow guidance or **AR camera** for a rear camera overlay. Use **Calibrate** to align to true north or a known object and adjust the lens field of view. Never aim at the Sun.

Overlay labels use computed positions and sensor readings. Compass errors, magnetic interference and camera optics can shift them. Video is local, with no recording, upload or image recognition. Switching out of AR, closing the finder or hiding the page stops video. Use HTTPS on a supported phone. Manual mode works without permissions.

### Mobile and offline access

Open the live site and tap the download icon. Wait for the offline confirmation before going out. Use Install Star Atlas if offered, or Add to Home Screen from Chrome’s menu on Android or Safari’s Share menu on iPhone. Open the installed app online once and check the status there. Keep the HTML download as a backup if the browser clears its storage.

Pinch the map to zoom, drag when zoomed in and tap the crosshair to reset. Red light also tints photographs. Choose **Plan a night** to explore a local noon-to-noon window. Tap any interval to preview its midpoint. The calculation uses the Sun’s center below −18° and lunar rise/set times. It does not forecast clear skies.

### 离线使用

用现代浏览器打开 `index.html` 即可离线运行，无需安装依赖、注册账号或配置 API 密钥。直接打开文件时，某些浏览器会限制设备定位，仍可选择预设城市或手动输入经纬度。

### 观测方法

1. 点击右上角的城市选择地点。北纬和东经填正数。预设城市采用固定 UTC 偏移，跨夏令时需手动调整。换地点会保持同一瞬间，显示当地时间。
2. 北京白天首次打开时预览当晚 21:00。点击「现在」回到实时。点击日期选择 1900 至 2100 年间的时间，或拖动时间轴。播放时每步推进 5 分钟。
3. 默认北在上、东在左。外圈是地平线，中心是天顶。点击星点、月相或列表看方位角和高度角。放大后拖动，点准星复位。
4. 搜索页支持常见中文星名、太阳、月球、七颗地外行星和 HIP 编号。列表提供部分具名亮星，非全部星表。「地平线上」按视星等排序，负高度代表位于地平线下。

本程序只在本页使用观测坐标，程序不向图片提供方发送设备位置、当地时间或自定义观测地点。加载巡天图时仅在请求参数中使用天体的公开星表坐标及图像设置。设备定位由浏览器和操作系统提供。星图不接入实时天气，不模拟建筑、地形、大气消光或光污染。地平坐标使用几何高度，不做折射修正，日出日落采用 Astronomy Engine 的标准升落算法。恒星方向以 J2000 星表为基准，包含地球姿态变化，未逐星计算自行。月相按北向上绘制，月面纹理、银河光带和天体大小为示意。切勿直视太阳或通过普通望远镜看太阳。

### 开发

- `sky.js` 负责天文坐标、投影及 Canvas 绘制，`i18n.js` 管理语言、天体名称和翻译，`app.js` 处理时间、地点与交互。
- `node test.cjs` 使用 Node.js 18 或更高版本验证投影、月相、南北半球方位、极昼、图鉴条目与照片坐标。
- `python3 build.py` 使用 Python 3 标准库生成单文件离线版 `StarAtlas.html`。修改源码后，运行 `python3 build.py dist/StarAtlas.html` 同步更新下载版本。

- `node test-finder.cjs` 使用模拟传感器与相机验证跟随朝向、横竖屏、方位校准、目标导航、权限回退及关闭相机。
- `node test-pwa.cjs` 离线测试应用清单、图标、缓存、子路径及更新失败回退。
- 修改静态文件后运行 `python3 build.py dist/StarAtlas.html`，一起提交生成的 HTML 和 `sw.js`。构建脚本根据应用文件和 worker 内容更新缓存版本。新增离线依赖时还需更新 `sw.js` 的 FILES。

### 开源许可 / License

Copyright (c) 2026 ClancyZhang

星野的原创代码和配套文档采用 [MIT 许可证](LICENSE)。允许使用、修改、商用和分发。分发软件副本或其实质性部分时，请保留版权声明及许可声明。

第三方代码、星表数据和外部照片各自遵循原有条款，详见下方来源及图鉴内的署名链接。

The original Star Atlas code and accompanying documentation are licensed under the [MIT License](LICENSE). Retain the copyright and permission notices in all copies or substantial portions of the software. Third-party code, catalog data and external photographs remain subject to their respective terms. See the credits below and the source links in the atlas.

### 第三方来源与许可 / Third-party credits

- [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js) 由 Don Cross 开发。使用浏览器压缩版，MIT 许可全文位于 `vendor/astronomy.browser.min.js` 文件开头。
- [d3-celestial](https://github.com/ofrohn/d3-celestial) 的 `data/stars.6.json` 与 `data/constellations.lines.json` 经字段精简和排序后存入 `vendor/catalog.js`，保留 Olaf Frohn 的 BSD 许可。原始数据来自 [XHIP 星表](https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D)（Anderson 与 Francis，2012）与 IAU 星座图。中文星名参考其 `data/starnames.cn.json` 和常用中文名。英文星名参考 `data/starnames.json`。

- `guide.js` 收录双语简介和每幅影像的来源。天体背景资料参考 [NASA Science](https://science.nasa.gov/solar-system/)、[EarthSky](https://earthsky.org/constellations/) 和 [Star Facts](https://www.star-facts.com/brightest-stars/)。
- 太阳与行星影像来自 NASA 及各任务团队，部分经 Wikimedia Commons 提供。满月照片 [FullMoon2010](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg) 由 Gregory H. Revera 拍摄，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 许可原样展示。
- 北极星和天狼星采用 [ESA/Hubble](https://esahubble.org/images/) 的观测影像，参宿四采用 [ESO/M. Montargès et al.](https://www.eso.org/public/images/eso2003b/) 的 VLT/SPHERE 影像。具体作者与资料页见图注。
- [CDS HiPS2FITS](https://alasky.cds.unistra.fr/hips-image-services/hips2fits) 按需提取 [DSS2 彩色巡天图](https://alasky.cds.unistra.fr/MocServer/query?ID=CDS%2FP%2FDSS2%2Fcolor&fmt=html&get=record)。原始资料来自 Palomar 的 Oschin Schmidt 和 UK Schmidt 望远镜。STScI 在 NASA 资助 NAG W-2166 下将底片数字化，CDS（CNRS/Université de Strasbourg）完成彩色合成与 HiPS 处理。
