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

### 观天知古 · 六个栏目

- **星空** 保留全天图、实时定位、体感寻星、AR 和图鉴。点「图层 → 中国星官」切换连线，或从「星宿」选目标。两种图层使用同一套天球和设备姿态变换。
- **星宿** 可选三垣、四象二十八宿、北斗，查看星形、导览星和文化寓意。三垣以左右垣表示，不绘历史疆界。完整图层含 312 组传统星官，缩放后可见更多名称。体感以导览星为目标，开启时回到实时时刻。星图上的部分宿星提供「星宿解读」。
- **命盘** 输入公历出生日期、当地钟表时间、当时实际 UTC 时差和大限顺逆选项。出生地文字仅作备注，时差须自行考虑夏令时。支持 1901–2099 年。显示八字、紫微、七政四余和分主题合参。流年和流月填农历年、月。
- **风水** 选择住宅所在城市、设备定位或手填坐标，输入宅向和可选的独立窗向，选择空间与日期。分析可独立使用，排盘后自动加入八宅命卦、日主与向方五行、紫微田宅宫，命盘与占卜的合参中也会显示住宅结果。
- **占卜** 三钱自下而上逐爻投掷或一次摇完，使用系统随机源。6、9 为动爻。梅花支持双数法和农历时间法，显示本卦、互卦、之卦、动爻和《象》文。每日星签用观测地当地正午月亮的地心入宿，同一天同一时区结果固定。先排盘或先起卦均可合参，可移除不想合并的卦、签。
- **典籍** 收录六十四卦与 384 条爻辞、天文故事、黄历、手记与占问记录。回放采用当前地点和延伸格里历，示例日期为便于定位的选定时刻。客星金环为超新星遗迹的近似 J2000 方向，随天球旋转，限示例前后一天显示。可自行选择公元 1000–2100 年。早期年代误差较大，不模拟古代地景、历史亮度或逐星自行。
- **记录与隐私** 排盘与问卦在本地完成，不调用外部模型。解读按主题和计算结果组合。自由问题只作备注。默认仅保留本次页面内的输入，手动保存的文本含当前报告中可见的个人内容，使用同源 localStorage 明文存储，可以在「典籍」逐条删除。「清除本次」不会删除已保存记录。不建议在公用设备保存。图鉴照片和外链仍需联网。
- 各传统体系有不同版本。星象寓意、命盘、卦象和黄历宜忌用于文化阅读、娱乐和反思，没有科学预测效力。

### 排盘口径

- 八字以出生时刻转换到 UTC+8 对照立春与十二节，年柱以立春、月柱以节令切换。日时用当地民用时，零点换日，23 点用当日日干起子时。无真太阳时修正。五行分布只计八个明字，纳音、藏干、十神分列，未计算加权旺衰。
- 紫微按当地公历日查中国农历，以农历年为界，闰月重复本月，子时跨日仍以零点为界。采用命宫纳音定局、十四主星、十四辅煞、十二宫、生年四化与大限虚岁。流年取太岁，斗君起流月，四化用南派表，月干用五虎遁。参考[安星诀](https://docs.iztro.com/learn/setup)。非所有派别的杂曜全集。
- 七政以 Astronomy Engine 算地心黄经，入宿用当日赤经，按本项目 28 颗宿一参考星的赤经起界，使用现代 360 度制。与其他距星取法可能有差异。罗睺、计都取平升降交点，月孛取平远地点，平根参照 Meeus《Astronomical Algorithms》第 47 章。紫气属虚星，以[十一曜示例](https://profound.fate-craft.com/tools/qizheng) 2026-12-14 03:28 UTC 的 175.902° 为参考，每 28 个回归年匀速一周，用于演示，不作实测或唯一古法。黄历值日宿与天文月宿分开。
- 时间起卦以年支序、月数、日数之和起上卦，加入时支序起下卦及动爻。双数分别起上下卦，和数起动爻。用先天八卦序，以 8、6 为模，整除取末位。互卦统一用二三四及三四五爻。
- 文化资料参考[香港太空馆星官表](https://hk.space.museum/sc/web/spm/resources/teachers-corner/constellations-and-myths/glossary-of-chinese-star-regions-asterisms-and-star-names.html)、[中国星空神话](https://hk.space.museum/sc/web/spm/resources/teachers-corner/constellations-and-myths/chinese-starlore.html)、NASA [蟹状星云](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/)及[开普勒超新星](https://www.nasa.gov/history/420-years-ago-astronomer-johannes-kepler-observes-a-supernova/)。

### 住宅罗盘与日照

1. 先检查地点。地点选择器与星图共用，设备定位需主动授权，填写对应日期的 UTC 时差。已生成的住宅报告保留计算时的地点和输入，重新按「更新风水合参」才会改变。住宅地点不改变已排命盘的出生时间。
2. 从屋内面向住宅正面，按真北顺时针填写朝向。可选八方、输入度数或屏幕朝上平放，点「手机测宅向」取一次设备绝对方向。设备可能使用磁北，本程序不自动校正磁偏角。手动核准优先。无绝对方向或倾斜过大时，保留已有输入。
3. 罗盘用二十四山，每山 15°，边界归顺时针下一山。向的反方为坐，以坐定宅卦。命卦取八字立春年，男用 2 减年份，女用年份加 4，模 9，零作九，五寄男坤女艮。参考[二十四山](https://zishuju.com/zh/guide/fengshui/teach/fs-ershisi-shan)、[八宅](https://zhunqi.online/static/pages/articles/bazhai-youniang-baxing.html)、[命卦](https://puptools.app/zh-tw/bazhai/)。日主与向方卦五行、田宅宫及客厅对应交友、卧室对应福德、书房对应官禄、玄关对应迁移的组合提示为本站的文化联想，不判吉凶。
4. 窗向从屋内垂直窗面向外量，留空沿用宅向。日照独立按经纬度、日期和时差计算，每 10 分钟在区间中点取太阳中心高度大于零且方位与窗向夹角小于 90° 的时段。未计折射、天气、楼宇遮挡、窗台或室内布局，无法据此判定实测照度。
5. 「移除住宅资料」单独移除本次住宅分析和表单，不重置星图地点和已保存的记录。手动保存报告时包含地点名称与朝向，不含精确坐标。

### Heritage guide

**Mansions** highlights Chinese asterisms in Sky and the motion/AR finder. **Charts** calculates BaZi, Zi Wei and the seven luminaries with four traditional points. Use local civil birth time and the historical UTC offset. **Feng Shui** uses the selected sky location, true bearing of the front and an optional separate window bearing. Calculate to include the result in chart and oracle readings. Change location and recalculate to update it. The ten-minute sunlight estimate assumes a clear horizon and a vertical window. Sensor headings may use magnetic north. **Oracle** offers three coins, time and number casts, and a daily lunar mansion. Select a theme to combine results. The optional question is a note, not parsed by a model. **Library** includes the almanac, original Chinese texts with brief bilingual reflections, historical sky replays and a private journal. Traditional readings are for cultural interest, without predictive validity. Inputs stay in memory until you reset or reload. Explicitly saved reports persist in browser storage as plain text until you remove them or clear site data.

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
2. 北京白天首次打开时预览当晚 21:00。点击「现在」回到实时。点击日期选择 1000 至 2100 年间的时间，或拖动时间轴。播放时每步推进 5 分钟。
3. 默认北在上、东在左。外圈是地平线，中心是天顶。点击星点、月相或列表看方位角和高度角。放大后拖动，点准星复位。
4. 搜索页支持常见中文星名、太阳、月球、七颗地外行星和 HIP 编号。列表提供部分具名亮星，非全部星表。「地平线上」按视星等排序，负高度代表位于地平线下。

本程序只在本页使用观测坐标，程序不向图片提供方发送设备位置、当地时间或自定义观测地点。加载巡天图时仅在请求参数中使用天体的公开星表坐标及图像设置。设备定位由浏览器和操作系统提供。星图不接入实时天气，不模拟建筑、地形、大气消光或光污染。地平坐标使用几何高度，不做折射修正，日出日落采用 Astronomy Engine 的标准升落算法。恒星方向以 J2000 星表为基准，包含地球姿态变化，未逐星计算自行。月相按北向上绘制，月面纹理、银河光带和天体大小为示意。切勿直视太阳或通过普通望远镜看太阳。

### 开发

- `ancient.js` 处理星官连线与客星标记。`traditions.js` 包含排盘和起卦算法，`readings.js` 收录原创双语文化提示，`heritage.js` 管理栏目与本机记录。
- `node test-fengshui.cjs` 校验 `fengshui.js` 中的山向分界、命卦、五行关系与南北半球、极区日照。
- `node test-traditions.cjs` 校验星官数据、立春边界、换日、闰月、排盘、天体位置、历史回放和 384 种单爻变。构建后 `node test-finder.cjs` 另测单文件中的文化界面。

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

- `vendor/lunar.js` 为 [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9。MIT 许可全文及版权声明保留在文件头。单文件版仅移除行首缩进。
- `vendor/asterisms.js` 从 d3-celestial 的 constellations.cn、constellations.lines.cn 与 starnames.cn 整理。星名按现有 HIP 星表筛选，保留 1,271 项非增星名称，Olaf Frohn 的 BSD 声明见 `vendor/catalog.js`。
- `vendor/changes.js` 使用[维基文库《周易》](https://zh.wikisource.org/zh-hans/周易)的公版经文及《象》，经 [toastedqu/meihua](https://github.com/toastedqu/meihua/blob/main/app/data/classics.json) 整理的版本抽取，每卦保留来源链接。未引入现代译注或第三方解读。

- [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js) 由 Don Cross 开发。使用浏览器压缩版，MIT 许可全文位于 `vendor/astronomy.browser.min.js` 文件开头。
- [d3-celestial](https://github.com/ofrohn/d3-celestial) 的 `data/stars.6.json` 与 `data/constellations.lines.json` 经字段精简和排序后存入 `vendor/catalog.js`，保留 Olaf Frohn 的 BSD 许可。原始数据来自 [XHIP 星表](https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D)（Anderson 与 Francis，2012）与 IAU 星座图。中文星名参考其 `data/starnames.cn.json` 和常用中文名。英文星名参考 `data/starnames.json`。

- `guide.js` 收录双语简介和每幅影像的来源。天体背景资料参考 [NASA Science](https://science.nasa.gov/solar-system/)、[EarthSky](https://earthsky.org/constellations/) 和 [Star Facts](https://www.star-facts.com/brightest-stars/)。
- 太阳与行星影像来自 NASA 及各任务团队，部分经 Wikimedia Commons 提供。满月照片 [FullMoon2010](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg) 由 Gregory H. Revera 拍摄，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 许可原样展示。
- 北极星和天狼星采用 [ESA/Hubble](https://esahubble.org/images/) 的观测影像，参宿四采用 [ESO/M. Montargès et al.](https://www.eso.org/public/images/eso2003b/) 的 VLT/SPHERE 影像。具体作者与资料页见图注。
- [CDS HiPS2FITS](https://alasky.cds.unistra.fr/hips-image-services/hips2fits) 按需提取 [DSS2 彩色巡天图](https://alasky.cds.unistra.fr/MocServer/query?ID=CDS%2FP%2FDSS2%2Fcolor&fmt=html&get=record)。原始资料来自 Palomar 的 Oschin Schmidt 和 UK Schmidt 望远镜。STScI 在 NASA 资助 NAG W-2166 下将底片数字化，CDS（CNRS/Université de Strasbourg）完成彩色合成与 HiPS 处理。
