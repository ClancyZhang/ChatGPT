# ChatGPT
A repository specifically for testing GPT

## 星野 · Star Atlas

[打开星野 / Open Star Atlas](https://clancyzhang.github.io/ChatGPT/) · [下载单文件版 / Download standalone HTML](https://clancyzhang.github.io/ChatGPT/dist/StarAtlas.html)

默认中文。点击页顶 **EN** 切换至英文，点击 **中文** 切回。浏览器允许本地存储时会记住选择。两种界面均可搜索中文星名、英文星名和 HIP 编号，例如“北极星”、Polaris 或 HIP 11767。

### 星野 2.3

**本机手记保护与导出 · 2027-01-02**

- 「星宿 → 观星手记」、复盘、居住体验和解读共用「我的 → 典籍 → 本机记录」。此前旧页面保存会覆盖其他页面新增的手记。现在每次写入前重读记录，在支持 Web Locks 的浏览器中排队写入。不支持时请只在一个页面写入。删除时若列表发生变化，会先刷新，须重新选择。发现数据损坏时停止写入，保留原数据。保存复盘失败时保留本页输入，请重试或另行复制，刷新或清空会话仍会丢弃草稿。
- 「导出可读手记（明文）」经确认后将当前列表中可读的标题和正文另存为 TXT，可能含地点与个人信息。文件仅供查阅，不能导回，不会自动上传。手记与「星册」的观测日志分开，手记仍不包含在加密备份内。运行 test-finder.cjs 检查跨页追加、删除冲突、写入失败、损坏数据与取消导出。
- **My profiles → Library → On-device journal** now checks for changes before deleting and re-reads notes before saving. Use only one writing tab without Web Locks. A failed review save leaves the current input available for retry. **Export readable notes (plain text)** saves the displayed entries after confirmation. Protect this file as it may contain personal information. It is for reading only. These notes remain separate from observing logs and encrypted backups.
- 「卫星彗星」及「卫星与小天体」收到 CelesTrak 服务器 5xx 错误后，按[数据源要求](https://celestrak.org/usage-policy.php)暂停新轨道请求至少 15 分钟，提示剩余等待时间，不自动重试。1 月 2 日核验了 9 颗卫星。请求 44725 时遇到 HTTP 500，44725、44744、44747 沿用 1 月 1 日快照，所有轨道仍按各自历元判断有效期。
- **Passes / Small bodies** pause new orbit requests for 15 minutes after a CelesTrak server error. Check the remaining wait time, then retry manually. Existing data retain their individual expiry times.

**月度观测报告 · 2027-01-01**

- 在「全部功能 → 观测足迹」选择年份，再选「全年」或有记录的月份。观测日期数、目标数、有效地点数、照片数、足迹图与文字导出同步筛选。照片对照和梅西耶挑战仍覆盖所有年份。空年份可切换到往年。
- 日期按观测时刻和记录中保存的 UTC 偏移确定，跨年旅行或切换观测地不会改变归属。旧记录回退到原日期文字。只有年份的记录保留在全年报告，不计入日期数。无法识别年份时选「—」。同一自然日只计一次，跨午夜分两天。
- 同一编号的不同语言名称按一个天体统计，原始日志逐条保留。旧日志可识别梅西耶编号，M87* 黑洞不再误计为 M87 星系。其他无编号的自填目标按去掉首尾空格的标题统计。缺少有效经纬度的日志保留，但不计地点、不绘点。
- 报告只在本机生成，导出的明文可能含地点名、心得和设备信息，不含照片文件。需要完整备份时请选择「备份与迁移」。可运行 test-finder.cjs 复测双语去重、跨年归属、月度导出和取消保存。
- **All tools → Field log** lets you choose a year and then a month or **All months**. The map, counts and text export follow the filter. Days use the original observation offset. Older entries without a full date stay in the yearly report. Bilingual names with one ID count once, and incomplete coordinates are excluded from site counts. Photo comparison and the Messier challenge span all years. Text exports may include place names and notes. Use **Transfer** for encrypted backups with attachments.

**极光预报与观测地天色 · 2026-12-31**

- 打开「全部功能 → 太阳与极光 → 获取太阳活动与极光」。联网读取 [NOAA SWPC 极光预报](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast)、[Kp 指数](https://www.swpc.noaa.gov/products/planetary-k-index)、GOES 耀斑和 NASA SDO 图像。星野在本机按观测地固定 UTC 偏移显示时间，计算预报时刻的太阳高度和天色。请求不带位置，不使用星图的模拟时间。地图由星野根据 NOAA 数据绘制。
- 原先取附近网格的最大值，缺测时可能误报为零。现在按最近的整度经纬网格读数，整张图需有 65,160 个互不重复的有效点。模型强度不能直接换算成肉眼可见概率，还需考虑天气、天光与地景。
- 星野从各自数据时间戳起保留 Kp 最多 6 小时、GOES 报告最多 30 分钟。极光图到预报目标时刻即撤下。以上是应用显示规则。返回前台会复核时效，关闭面板取消未完成的 NOAA 请求。断网、异常与过期分别按数据项提示，无后台自动重试。可用 test-finder.cjs 复测跨时区、过期、坏网格、离线与取消。
- **All tools → Sun & aurora → Load activity & aurora** shows the nearest grid value and the Sun’s altitude at forecast time. Times use the observing site’s fixed UTC offset. Coordinates stay on the device. The app hides the map at its forecast time and limits Kp and GOES reports to 6 hours and 30 minutes from their respective timestamps. Missing data never count as zero. Load again manually for new data.

**跨年流星雨观测 · 2026-12-30**

- 「天象」与「星轨与流星」统一按 [IMO 2027 年历表 5](https://www.imo.net/files/data/calendar/cal2027.pdf) 的 J2000 太阳黄经估算九组常年极大。原先使用当日分点，2027 年象限仪座极大被提前近 9 小时。修正后与年历 1 月 4 日 03:25 UTC 相差约 1 分钟。日历按观测地月份收录，例如 UTC+8 的 2027 年 8 月 1 日可查到宝瓶座 δ 南流星雨。重新导入 .ics 前请移除旧版对应事件，避免重复。已过提醒时刻的事件保留日程，省略闹铃。
- 「全部功能 → 星轨与流星」默认选取即将极大或刚过极大 12 小时以内的流星雨，年底自动衔接次年象限仪座。「极大附近夜空」在极大前后各 12 小时内每 10 分钟采样，要求太阳低于 −12°、辐射点至少 10° 且高于地景遮挡，展示辐射点最高的连续采样段和最高点。若没有合适采样，会提示并展示极大时刻。图示时长由星轨分钟决定，可能超出该时段。请另查天气和月光，实际峰值、流量和本地可见性均有不确定性。「星图时刻」返回原预览。全程可离线使用。
- **Calendar and Trails** now share nominal J2000 shower peaks and use the observing site's fixed UTC offset. Remove old shower entries before importing updated .ics files. Elapsed alarms are omitted. In **Trails**, choose **At peak** or **Night near peak**. The latter shows the interval containing the highest unobstructed radiant sampled every 10 minutes within 12 hours either side of peak, with the Sun below −12° and radiant at least 10° high. If none qualify, the chart shows the nominal peak with a warning. Check moonlight and weather separately. **Chart time** restores the preview. These estimates work offline and cannot predict meteor counts.

**卫星预报覆盖 · 2026-12-29**

- 在「卫星彗星 → 更多卫星与小天体」查看 12 个目标的轨道覆盖时长，包括国际空间站和天宫。列表按当前时间计算，最长 48 小时，与星图预览时刻无关。部分覆盖仅表示可计算的时段较短，过期后停止预报。请在出发前复核有效期。
- 「联网更新选中卫星」只请求所选卫星的编号。切换目标或退出面板会取消未完成的请求。两座空间站仍可在首页面板一起更新。请求失败时保留旧数据，显示失败目标和可用的 HTTP 状态码。面板从后台返回且上次计算已超过一分钟时，仅用本地数据重新计算卫星预报。
- **Passes → More satellites & small bodies** lists coverage for 12 targets, including the ISS and Tiangong. The window starts now and is capped at 48 hours. Coverage indicates how far ahead calculations are possible, not how long the satellite is visible. Select a target and tap **Update selected TLE**. Switching targets or leaving cancels a pending request. Failures retain previous data. Returning after a minute refreshes the forecast locally without a network request.

**多页面同时保存 · 2026-12-28**

- 请刷新所有星野页面。支持 Web Locks 的浏览器会在同一站点、同一存储分区内依次写入「地点与地景」「实测布局」「个人陈设」的数据。另一页同时修改同一项仍会提示冲突。上版中两个页面都提示已保存却只留下一个方案的问题可用双页面同时保存 A、B 复测。
- 「全部功能 → 备份与迁移」同时导入时，后一页会等待前一次合并结束再核对日志和档案。导出也会等待先前的合并及设置写入，再读取设置。等到提示完成再关闭页面。等待写入权限超过 10 秒会停止等待，已开始的合并不受此限制。若提示部分合并，请核对记录后重试同一份备份。不支持 Web Locks 的浏览器请仅在一个页面保存和导入。
- **Concurrent saves** · Refresh all tabs. With Web Locks, updated tabs sharing the same origin and storage partition take turns saving sites, room plans and costs. Conflicting edits still require review. Under **All tools → Transfer**, overlapping imports check logs and profiles again after the previous import finishes. Export waits for prior imports and saves before reading settings. Keep the tab open until completion. Waiting for a lock times out after 10 seconds. If interrupted, review records and retry the same archive. Without Web Locks, save and import in only one tab.

**布局与备份 · 2026-12-27**

- 「全部功能 → 实测布局 / 个人陈设」保存和复制时会重新读取本机方案或预算，只写入所改的项目。旧页面不再整表覆盖其他楼层或方案。同一项发生冲突时请记下修改，重新打开核对。旧版页面同时写入仍可能冲突。
- 「全部功能 → 备份与迁移 → 仅验证备份」可查看地点、房间方案、预算项数量。遇到读不出的设置，取消即可停止导出。确认另存时，这些设置会被排除，验证与合并预览会列出缺项。无法核对最新收藏时，经确认导出的副本也会标记收藏可能不完整。请保留旧备份。旧版备份没有缺项标记，需手动核对数量。
- **All tools → Floor plan / Furnishing** · Save and copy recheck local plans and costs. For a conflict, note your edits and reopen the tool before retrying. Older tabs can still cause conflicts.
- **Transfer → Verify only** shows counts for sites, room plans and costs. If settings cannot be read, cancel or explicitly save a partial archive separately. Verification and import previews list omitted settings and flag unverified favourites. Keep the previous backup and check counts for older archives without these markers.

**观测地点 · 2026-12-26**

- 在「观测地点」手填坐标或使用设备定位，核对当地 UTC 偏移（含夏令时）。选择「应用坐标」切换星图，或用「应用并保存所填地点」命名并在本机保存。取消命名会保留原来的观测地点。手填或重开面板后，较早的定位请求不会再改写表单。
- 「管理地点」删除前重新读取清单，保留其他页面新加的地点。若同一地点在另一页被修改或删除，请重新选择后再编辑。列表损坏时停止写入，避免覆盖旧数据。旧版页面同时写入仍可能冲突。
- **Location** · Enter coordinates or choose **Use my location**. Check the UTC offset including daylight saving. Choose **Apply coordinates** to switch views or **Apply & save entered site** to name and save it locally. Cancelling the name prompt leaves the active site unchanged. Editing or reopening the form ignores late location fixes. **Manage** checks the latest list before removal. Reselect a site after a change in another tab. Older tabs can still cause conflicts.

**多标签页收藏 · 2026-12-26**

- 同一浏览器、同一站点和存储分区里的新版页面用 IndexedDB 事务保存收藏。旧清单保留原样，首次成功写入时自动迁移。仍开着的旧页面新增的编号可以补入，旧页面的删除不会覆盖新清单。建议刷新所有旧页面。跨设备仍需手动备份与迁移。
- 星图、图鉴、搜索星标会同步。请等「处理中」结束再关闭页面。出现「仅本次」或「数据待核对」时请保持页面打开，先到「全部功能 → 备份与迁移」另存并验证加密包，处理存储问题后重试。保留先前备份。已打开的筛选列表可重新进入刷新。
- **Favourites in multiple tabs** · Updated tabs in the same storage partition save changes in IndexedDB transactions. The first successful write imports the original list without modifying it. New IDs from older tabs can be picked up. Removals from those tabs do not erase the new list. Refresh older tabs. Transfer between devices still requires a backup.
- Map, atlas and search stars update together. Wait for **Working** to finish. For **Session only** or **Check storage**, keep the tab open, export and verify a separate encrypted file under **All tools → Transfer**, then retry when storage is available. Keep previous backups. Reopen filtered lists to refresh membership.

**七夜日历与日月食 · 2026-12-24**

- 「全部功能 → 七夜观测 → 导出七夜日历」选择不提醒、提前 15 分钟（默认）、1 小时或 3 小时。选定目标后，每晚最多导出一个尚未过去的推荐时刻。已错过的提前提醒会略过。导入系统日历后请核对时区和提醒权限。
- 每条事件用 1 分钟标记推荐采样点。说明中列出观测地时间及 UTC 偏移、评分、天气覆盖状态、方位与仰角，不含地点名称或坐标。文件可离线导出，不会随之后的天气变化更新。
- 「天象 → 日历」切换到轨迹或观测单再返回，保留所选月份。关闭再打开时跟随星图日期。按观测地时区的食甚日期归月，修复同月第二次日食及月初月食漏列。回归样例见 NASA 的 [2000 年 7 月两次日食](https://eclipse.gsfc.nasa.gov/SEcat5/SE1901-2000.html) 和 [2009 年 12 月 31 日月偏食](https://eclipse.gsfc.nasa.gov/LEcat5/LE2001-2100.html)。
- **All tools → 7 nights → Export 7 nights** saves up to one future peak per night for the chosen target. Set an alert 15 minutes, 1 hour or 3 hours ahead, or disable it. Past alert times are skipped. Import the offline ICS file and check your calendar settings. Each one-minute marker includes the local time, offset, score, forecast status and direction. Site names and coordinates are omitted. Weather changes do not update the file. **Events → Calendar** retains the selected month across tabs and accounts for multiple eclipses and peaks near local midnight.

**观测天气与离线降级 · 2026-12-23**

- 在「观星推荐」点「联网查天气」，或进「全部功能 → 七夜观测」点「更新天气」。两个面板和观测单共用一份内存预报，显示观测地时区下的缓存到期时间。网络中断或返回无关日期时，保留同一取整地点仍有效的预报，不延长一小时期限。过期后自动取消天气评分。
- 七夜观测会标明仅部分候选时段有预报的夜晚。此时只评估有数据的时段，若云量 ≥85% 或降水概率 ≥70% 排除了所有这些时段，会说明原因。整晚无预报时按天文和现场条件估分，不代表晴天。
- 预报查询范围按 UTC 从昨天到今天之后第八天。所选时段完全在范围外时禁用查询。仅主动点击查询时向 [Open-Meteo](https://open-meteo.com/en/docs) 发送取整到 0.1° 的经纬度。使用免费非商业接口，天气数据按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名，评分由星野计算。[服务条款](https://open-meteo.com/en/terms)
- **Plan a night → Get forecast** and **All tools → 7 nights → Forecast** share one hour of weather in memory with the watchlist. Only a manual request sends 0.1° coordinates to Open-Meteo. Dates outside yesterday through eight days ahead (UTC) disable the request. A failed refresh keeps valid data for the same rounded location until the displayed local expiry. Partial nights use covered times only. No forecast means weather is excluded from scoring, not clear skies.

**离线备份验证 · 2026-12-22**

- 「全部功能 → 备份与迁移」中选择整包，或一次选齐同组安卓分卷（顺序不限），输入密码后点「仅验证备份」。本机解密并检查整包格式，显示日志、日志照片、档案和收藏数量，不上传、不合并。验证不检查图片能否显示，也不解锁单独加密的档案。需要恢复时重新输入密码，点「解密并预览」并确认合并。
- 已修复大户型图导致整包恢复失败的问题，可重试原备份。单张户型图上限 20 MiB，日志照片 15 MiB，整包须小于 200 MiB。
- **All tools → Transfer** · Select the archive or all Android parts from one set in any order. Enter the password and choose **Verify only** to check the archive locally and count logs, log photos, profiles and favourites without uploading or importing. This does not render images or unlock separately protected profiles. To restore, re-enter the password, choose **Decrypt & inspect** and confirm. Older backups with floor plans up to 20 MiB can be retried. Each log photo may be up to 15 MiB. Keep the archive below 200 MiB.

**小天体星历与离线更新 · 2026-12-21**

- 「全部功能 → 卫星与小天体」中，近地小行星的接近时刻按 [JPL CAD 字段说明](https://ssd-api.jpl.nasa.gov/doc/cad.html) 标为太阳系质心动力学时（TDB）。不要直接当作 UTC 或当地时间。末列的 3σ 时间不确定度按天、小时和分钟显示。接近距离不代表撞击风险。
- 点「更新彗星与小行星」会校验并一次保存整份快照。断网、数据异常或空间不足时保留原快照。旧缓存损坏时使用内置星历。「卫星彗星」会提示首尾夜晚仅部分时段有数据。联网更新只请求项目公开文件。
- **All tools → Small bodies** displays JPL close approaches in TDB with readable 3σ time uncertainties. **Refresh snapshot** saves both catalogs together or retains the previous data. **Passes** flags nights with partial comet coverage. The offline download includes the verified snapshot.

**过境预览与轨道有效期 · 2026-12-20**

- 「卫星彗星」和「全部功能 → 卫星与小天体」中，点选过境会退出体感，保留手动星图倍率并将目标最高采样点居中。预览使用观测地时区。两座空间站和十颗样本卫星均显示有效期，若不足未来 48 小时则提示覆盖不完整，超期停算。请勿把未覆盖的时段当作没有过境。
- 轨道采用 [USSPACECOM 基础 GP 数据](https://www.space-track.org/documentation)，经 [CelesTrak](https://celestrak.org/NORAD/elements/) 获取。遵循[使用政策](https://celestrak.org/usage-policy.php)，仅手动请求，单个目标两小时内复用有效的成功核验结果。优先使用有效且较新的轨道，忽略损坏的本地条目。存储不可用时仅本次保留。联网失败不会清除原轨道。
- **Passes / All tools → Small bodies**. Tap a pass to exit motion view and center the peak at your manual zoom. Check the local validity limit before planning. Partial coverage leaves part of the 48-hour window unknown. Verified orbits are stored locally when possible. Successful checks are reused for two hours per satellite. Offline use stops at the orbit validity limit.

**观测日志与时段更新 · 2026-12-18**

- 在「星册 → 观测日志」点「回看当时星空」，恢复记录的时间、坐标和 UTC 偏移，进入预览。已识别的天体会启动锁定推演。地点不同时会先确认，未保存的地景可能丢失。点「现在」恢复实时，观测地点仍为回看地点。旧日志缺少时间或坐标时仍可阅读，不推测其地点。回看重新计算星图，不复原天气或当时的镜头画面。
- 切换星册标签时保留器材、心得和附件，放弃未保存日志前会询问。草稿只在当前弹窗内保留，请在刷新或退出应用前保存。手填的唯一准确匹配名称或编号（例如 M42）可关联目标。加密备份合并时，同编号日志只在内容和照片一致时去重，差异记录会分别保存。遇到存储空间不足时，释放空间后可重新导入。
- 「全部功能 → 七夜观测」标记次日和起止采样点之间的分钟数，单点机会单独说明。非整点时区用小时和分钟显示，例如 UTC+5:45。湿度或风速异常时忽略对应字段。
- **Journal → Log → Replay sky** opens the recorded time and location and tracks a recognized target. Confirm a site change first. Older entries without coordinates or timestamps remain readable. Switching journal tabs retains draft gear and notes until the dialog closes. Transfers preserve distinct entries and photos sharing a timestamp. **All tools → 7 nights** shows next-day times and sampled durations.

在首页打开「全部功能」，也可以在列表下方勾选最多 5 个快捷入口。选中天体后点「锁定推演」，再用时间条查看升落。锁定会退出手机朝向跟随并保持倍率。目标落到地平线下时显示负高度，地图停在对应方位的地平线。

1. **星图、地点和出生星空**　搜索和切换目标保留缩放。预设城市会记住上次选择。自定义坐标和定位结果需主动保存。各地独立保存八向遮挡、72 格地景和手填光害。星册按出生城市填写经纬度，未收录的地点须自行核对并补全。
2. **太阳系和宇宙尺度**　月球地图支持旋转、双指缩放、天平动播放和昼夜切换，可点选 17 个地标，包括阿波罗和嫦娥着陆点。行星探索提供地球夜光、金星地表、火星地标、木星卫星凌木和投影、土星光环倾角及冥王星与冥卫一的示意图。木星按 10 分钟间隔采样 48 小时，采用平行光和球形近似。行星底图不用于判断实时云带位置。另有 10 级对数尺度、87 个近邻恒星系统中的 158 颗系外行星和 4 组目视双星的分辨率估算。
3. **七夜观测和摄影**　按当前地点和星图时刻，结合仰角、夜色、月亮、遮挡和手选光害估分。点更新天气才发送取整至 0.1° 的坐标。有效预报与观测单共用一小时，缺失时标明无预报。分数用于筛选。星轨模拟和 9 组流星雨辐射点可辅助构图，不能预报实际流星数。
4. **太阳活动、卫星和小天体**　主动联网读取 [NOAA SWPC](https://www.swpc.noaa.gov/) 的 Kp、GOES 耀斑与极光预报以及 [NASA / SDO](https://sdo.gsfc.nasa.gov/data/) 图像。卫星在原有两个空间站之外增加 10 个样本，含哈勃、地球观测卫星和部分星链。轨道需手动联网刷新，数据失效时停算。四颗彗星与 23 次近地小行星接近来自 [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) 及 [JPL CAD](https://ssd-api.jpl.nasa.gov/doc/cad.html) 的 2027-01-02 快照。公开数据包由维护者运行 `python3 update_feed.py`、核验并同步提交 `sky-feed.json` 与 `vendor/ephemeris.js` 后更新。应用读取最新发布快照，不在后台定时抓取。
5. **体感和识星**　校准后在 AR 中主动开启连续模式，画面稳定时约每 6 秒尝试一次本机匹配。关闭后停止采样。语音、振动、提亮、星座与星官辅助线按需开启。沿山脊缓慢移动中心标记可连续记录地景。此功能依靠手动瞄准，低光、设备姿态和传感器漂移都会影响结果。
6. **古天文和个人年报**　古天文馆可切换星图投影，观察岁差、节气与斗柄，进入六个历史回放。命盘年报可调整日期和出生时间误差，比较换日口径、太阳时、四柱与紫微年运、月度四化及家庭资料并导出文本。星官画法和历史事件含简化复原。民俗部分仅作文化体验，天文计算分开呈现。
7. **住宅与个人陈设**　每层可存 A、B 两个矩形房间方案。输入厘米尺寸，拖动家具或旋转 90°，检查重叠、越界和间距。可旋转立体预览，试排后可撤回。房间标记、成员、个人偏好、窗向日照、年度与月度九宫、易碎品和预算共同辅助选择。试摆仅作视觉参考，未做建筑结构、消防或通道连通性验证。
8. **观测足迹、照片和迁移**　日志可记录设备、地点和部分 EXIF 信息，比较原图、导出年度记录并追踪梅西耶完成度。「备份与迁移」用 PBKDF2-SHA256（60 万次）及 AES-256-GCM 加密收藏、日志原图、已保存档案、地点和布局。照片可能含精确位置。单包小于 200 MiB，Android 大文件需保存并同时选回全部分卷。合并保留本机已有设置和同名方案，原加密档案仍需原口令。临时资料、独立占问手记和可下载图库不在包内。可手动传至自己提供的 HTTPS 文件地址，服务需支持 CORS、GET 或带 If-None-Match 的 PUT。请确认目标为空，未配置公共云或自动上传。

**Version 2.3**　Open **All tools** to pin shortcuts, explore the lunar globe, check seven observing nights, try optional local camera matching, compare field photos or export an encrypted archive. Select an object and tap **Track time** to retain magnification during playback. Forecasts and orbital snapshots have limited coverage. Culture and home tools are for interpretation and planning. No cloud account is required.

**新增数据与署名**　月面贴图由 [NASA / GSFC / Arizona State University，CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) 缩小并转换为 WebP。金星地表和地球夜景使用 [Solar System Scope](https://www.solarsystemscope.com/textures/) 贴图，缩小并转换为 WebP，适用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。地名参照 [USGS](https://planetarynames.wr.usgs.gov/)，流星雨参考 [IMO](https://www.imo.net/)。近邻样本使用 [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) 的 pscomppars 表，取系统距离小于 12 pc 的记录。The NASA Exoplanet Archive is operated by Caltech under contract with NASA through the Exoplanet Exploration Program.

### 星野 2.2

1. **宇宙探索**　选目标后点「从地球飞往」或「环绕」。直线过渡冻结星历时刻，不能用作飞行路线。真实尺寸模式将半径与距离按同一比例绘制，小圈用于定位。新增火星、土星、天王星和海王星共 15 颗卫星，按 [JPL 平均轨道根数](https://ssd.jpl.nasa.gov/sats/elem/) 在参考面内演示，忽略摄动和进动。银河系可关掉示意旋臂，查看 [Reid 等 2019 表 1](https://doi.org/10.3847/1538-4357/ab4a11) 的 168 个恒星形成区。按银河坐标编号和视差倒数估算位置，只取相对误差不超过 20% 的样本。
2. **深空图鉴**　M1–M110 加入[历史目录和补遗](https://messier.lamost.org/seds/seds.org/messier/en/xtra/history/m-cat.html)记录及来源。可分别搜索 M87 和 M87*。新增专题还包括 Sgr A*、大麦哲伦云、小麦哲伦云、马头、蝴蝶、猫眼、玫瑰和船底座星云。黑洞图为 EHT 射电重建。图像与观测色彩、实际角径有差异。
3. **观测工具**　按月筛选七颗行星两两合相，以地心视黄经差过零为准，每 6 小时扫描，二分细化并显示角距和本地高度。极短的相切事件可能漏检。Android 版按当前列表设置本机提醒。星册可模拟正像、倒像与镜像，按传感器宽高估算构图，跳转到银心推荐时刻。点击「加载观测地」才向 [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/) 发送包含大致地区的瓦片编号。2016 年 VIIRS Black Marble 反映地面夜光，不能换算成实时天空亮度或波特尔等级。
4. **东方星空**　图层中可选二十八宿分界，按当日距星赤经圈绘制。每宿有现代星名对照、依传统意象创作的短篇与古籍链接，分界属于一种近似约定。典籍页可回放 1066、1910 年哈雷彗星和 1868、1941 年日食。彗星在 [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) 每日地心 ICRF 位置间插值，1066 年转换为延伸公历。日食用本地食甚或全球食甚，圆盘放大演示，实际可见性取决于地点。勿直视太阳。
5. **体感和地景**　选择两颗分离较大的参考星可求三轴旋转，显示拟合误差。误差过大或参考方向过近时拒绝新样本。AR 匹配在本机按最长边 640 像素处理，降低较大残差的权重。校准后对准屋顶或山脊主动采样，72 个方向分箱，两个已采样方向间隔不超过 30° 时插值，空白区沿用八向设置。切换地点时读取相应记录，未保存的地点使用空白地景。传感器漂移和暗光会限制精度。
6. **离线图库**　按常见目标、深空专题、收藏或梅西耶编号分包。可下载缺图、更新、停止或移除，显示已占空间。跨包只保存一份，删除时同时影响其他包。来源或本机空间有限时可能失败，更新失败保留原图。DSS2 请求 1600 像素，其他图片按提供方分辨率。
7. **个人星空**　生成命盘后在星册读取生辰，可同时查看出生星空、月亮位置、二十八宿、八字、紫微和已分析的住宅信息。请核对出生地、历史时区，天文计算和民俗解读分开显示。默认海报不写入住宅或命盘数据。

**新增来源与许可**　太阳系使用 [Solar System Scope](https://www.solarsystemscope.com/textures/) 行星、太阳及月球贴图，缩小至 512 × 256 并转为 WebP，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名，部分为艺术重建。拜耳命名和 HD 对照节选自 David Nash 的 [HYG 4.1](https://github.com/astronexus/HYG-Database)，部分星云中心点取自 [OpenNGC](https://github.com/mattiaverga/OpenNGC) 并取整，两项改编数据均按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享。照片按需加载，具体作者、机构和使用条件见各图 NASA、ESA/Hubble、ESO、EHT 或巡天来源页。项目 MIT 许可仅适用于原创代码。

**Version 2.2**　Explore textured globes, fly from Earth, inspect five satellite systems, and toggle schematic arms over parallax measurements. Browse 119 deep-sky objects, historical events and the 28 mansion sectors. Calibrate on separated stars, record a skyline, filter planet conjunctions, and manage local photo packs. Android alerts use inexact alarms and need reactivation after reboot. The 2016 NASA night-light layer sends regional tile IDs on demand. The birth sky separates astronomical positions from cultural readings.

### 星野 2.1 · 从选星到观测

- 星图选中目标即可收藏或记日志。图鉴、今日、全局搜索与观测单共用本机收藏。首次读取合并旧收藏并按天体编号去重，首次修改成功后使用新清单。不会跨浏览器、网页版和 APK 同步。
- **天象 → 观测单** 从星图时刻起每 10 分钟采样，按最低仰角、太阳高度与八方地景筛选未来 24 小时。展示含综合评分最高的合格采样点的一段连续时段，并按推荐时刻排序。评分计入月光、手选光污染与可用的逐小时天气预报。点目标预览，点「轨迹」可在高度曲线或滑块上选时间。实景寻星使用实时位置，关闭后恢复先前手动设置的时间。
- **天象 → 日历** 支持筛选类型、单条或整组导出。可选提前 15 分钟、1 小时、3 小时或关闭提醒。观测单单独导出，提前 15 分钟提醒。请将 .ics 文件导入系统日历并确认提醒权限，应用不在后台推送。
- **东方文化 → 堪舆** 分析住宅后比较两扇窗。点「展开逐月对比」计算每月 21 日，点日期展开直射时段。可导出不含住宅坐标的 TXT 报告。计算使用当地时差、窗向和遮挡角，不能用来判断室内亮度或预测运势。

**Version 2.1**　Saved targets from Search and Details share one local list. Open **Events → List** for estimated observing windows and tap **Path** to explore altitude over time. Filter calendar events or export individual reminders. Import the ICS file to enable calendar alerts. Under **Heritage → Home**, expand monthly comparisons for direct sunlight intervals on the 21st and save a text report.

### 星野功能与数据说明

- **星图**　调时间后再跟随朝向或选星导航，预览会保留到点「现在」。到「图层」调防抖和响应速度。实时下用不同亮星分别居中，再点「校星」。单星校方位，多星校姿态，不能替代相机标定。实时寻星与 AR 仍使用当前时刻。
- **探索**　点太阳系、卫星系、近邻恒星或银河系。拖动旋转，双指缩放，点目标居中。日心与木心位置按 Astronomy Engine 计算，轨迹线为打开时附近一个周期的采样。距离压缩时地月间隔放大，天体尺寸为示意。近邻图按星表距离显示 281 颗近邻与亮星，银河系旋臂为艺术示意。
- **天象**　输入月份（1901–2099），点月相、合月、冲日、日月食或流星雨预览，导出的 .ics 需导入日历并核对提醒。采用观测地固定 UTC 偏移，夏令时需调整。合月采用地心黄经相同的时刻。流星雨按 [IMO 2027 年历表 5](https://www.imo.net/files/data/calendar/cal2027.pdf) 的常年峰值太阳黄经估算九个主要流星群，不保证当年峰值或本地可见。全球日食与本地食甚分列说明。「天体轨迹」展示未来一天的几何升落、中天与每 10 分钟高度采样。地平线以天体中心 0° 为准，不含折射和地景修正。轨道即将到期或过期时「卫星彗星」有圆点提示，点开后手动联网更新。
- **星册**　自填或读取本次命盘生辰，核对地点与历史时差。选配色和星官连线，保存 1080 × 1440 PNG，默认不印坐标。日志文字和可选单张照片（至多 15 MB）保存在本机 IndexedDB，文字可单独导出。未纳入加密档案，清除站点数据会删除。离线图库可按目标保存、移除照片，须来源允许跨站请求且本机有余量。
- **星册 → 设备摄影**　选星后按镜筒、目镜参数试算倍率、视场与出瞳。图中只绘制有限星表和示意角径。用 400 法则估试拍曝光，查询未来一天银心在天文黑夜的最高无遮挡采样，或打开外部光污染地图。八向地景仰角用于轨迹提示、推荐和摄影，换地点重置。自选 [ASCOM Alpaca](https://ascom-standards.org/) 接口可读连接、跟踪、赤经和赤纬，另行确认后可请求停止转动。可另行确认发送异步指向命令。仅面向本人现场控制的 HTTPS 设备，要求跟踪开启、未停放、未转动、支持异步指向、站点与时钟匹配、坐标系为当日站心或 J2000。实时目标仰角须在 15–80° 内，并高出地景 3°，太阳须低于 −12°。这些检查无法判断转动途中是否会碰撞。须现场核对校准、线缆、机械限位和独立急停，勿依赖网络中止命令。浏览器可能限制跨域、局域网和非 HTTPS 请求。
- **东方文化 → 堪舆**　同一墙面记录 3–5 次方向，可取圆周均值。跨越二十四山分界时提示，最大偏差超过 8° 时需重测。分析住宅后，输入另一扇窗朝向与两侧遮挡仰角，比较所选日期和 3、6、9、12 月 21 日的直射时长。按垂直窗与固定遮挡角估算，不代表室内照度。与生辰、方位有关的民俗解读仅供文化体验。点底栏「观星」返回星图。

**数据许可**　新增 12,173 颗 6 至 7.1 等之间的补充恒星与梅西耶索引来自 [d3-celestial](https://github.com/ofrohn/d3-celestial)，见 vendor/sky-extension.js 文件头。近邻图使用 David Nash 的 [HYG 4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT)，筛选 HIP 记录、转换距离并取整坐标精度。vendor/neighborhood.js 中改编数据按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享。照片与外部数据沿用各自的许可。

**English quick start**　Choose **Explore** for the Solar System, the four Galilean moons, nearby stars and a schematic Milky Way. Drag, pinch or tap a body. **Events** previews a monthly calendar and a 24-hour path for the selected object. Import the exported calendar to receive reminders. Meteor peaks are estimates. In **Journal**, create a birth sky PNG, save local observing notes, cache individual photos and set an eight-direction skyline. Journal data are local and separate from encrypted profiles. Photo caching depends on the host. Telescope controls require a compatible endpoint and support status reads and separately confirmed slew and stop requests. Use a mount only on site with physical limits and an independent emergency stop. Network requests can fail. Under **Heritage → Home**, average compass readings and compare direct sunlight at two vertical windows. Cultural interpretations are separate from the daylight estimates.

### 手机安装与观测

- 在手机浏览器打开上方网址，点顶部的下载图标（安装与离线）。等待「星图与图鉴文字已可离线使用」。如果浏览器支持应用内安装，可直接点「安装星野」。
- Android Chrome 可使用菜单中的「添加到主屏幕」，iPhone 可从 Safari 的分享菜单添加到主屏幕。首次从主屏幕启动时，建议联网确认缓存状态。浏览器清理站点数据会删除缓存。
- 同一面板可下载独立的 HTML 文件作为备用。下载版使用浏览器内置的 DecompressionStream 在本地解压，建议使用新版浏览器。旧浏览器可用 python3 build.py 生成未压缩的 StarAtlas.html。星图、计算、图鉴文字和观星时段可离线使用。照片按需联网获取，应用不会主动缓存第三方照片。
- 星图和寻星视野支持双指及 ＋／− 缩放（1–12 倍），点倍率复位。全天星图在 1× 即可按住鼠标左键平移，用滚轮围绕指针缩放（窗口宽度不超过 830 像素时按住 Ctrl 或切换大图）。触屏在普通 1× 视图下单指滚页，放大或切换大图后单指平移。平移或复位会结束锁定推演，保留目标和预览时间。体感视角仍由设备朝向控制。点「红光」切换显示颜色，查看照片原色时请关闭。
- 在「月相与日照」旁点「观星推荐」，从本地正午到次日正午查看天文黑夜及其中月亮不在地平线上的时段。可翻阅前后夜晚，点时段预览中间时刻。凌晨日出前默认展示正在经历的夜晚。时间条只计算日月。推荐每半小时采样，按亮度、高度、月光和手选光污染排序，可手填山体或建筑遮挡。点「联网查天气」或七夜观测中的「更新天气」才将保留一位小数的经纬度发送至 [Open-Meteo](https://open-meteo.com/)，使用云量和降水概率重新排序。免费接口限非商业用途，数据采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，天气失效可离线计算。
- 选中目标点「星图导航」，跟随中心箭头，点距离退出。「沉浸」隐藏工具栏，保留缩放与退出。「时光机」按所选间隔前进或后退，沿最后方向播放。先打开时光机再点跟随可保留预览时刻。「图层」可开关原创神话图案（西方五个星座和中国四象，随星区投影，仅为意象）以及星系、星云、星团。
- 「卫星彗星」用 [CelesTrak](https://celestrak.org/NORAD/elements/) 的国际空间站、天宫轨道和 [satellite.js 6.0.1](https://github.com/shashwatak/satellite-js)（MIT，许可见文件头）在本地计算。2027-01-02 UTC 核验的内置空间站数据和手动联网刷新均限历元前后 72 小时，联网刷新只发送卫星编号。按 15 秒步长筛选未来 48 小时中高度至少 10°、太阳低于 −6°、圆柱地影外的采样点。结果可能受轨道机动、大气和地影近似影响。
- 彗星采用 [NASA/JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) 在 2026-12-17 至 2027-01-02 提供的四组地心逐日星历，2026-11-01 至 2027-07-21 00:00 UTC，观测量 1、9、20、23。按赤经短弧和赤纬线性插值，未计周日视差。夜间过境只显示所选夜晚天文黑夜中距太阳至少 30°、高于地平线的最高采样。预报星等有误差，不能保证目视可见。
- 新版本准备就绪时，安装入口会显示小圆点。点「刷新并更新」将重载页面。也可关闭该站点所有窗口后重新打开。

### 手机快捷入口与本机识星

- 「观星 → 目标」下方可进入今日、全局搜索和照片识星。搜索天体后点 ☆ 收藏，可在今日和搜索页再次打开。可从「我的 → 设置」选择主题、默认首页、快捷入口、综合解读详细程度和空闲清理。清理会丢弃未保存输入并将观测点恢复为北京。明文档案和本机记录仍可直接查看，敏感档案请单独设置口令。
- 照片按所选城市的 UTC 偏移解读拍摄时间。填写后置镜头方位、仰角、滚转和长边视场，选择不超过 25 MB 的 JPEG、PNG 或 WebP。计算仅在本机，长边缩小到最多 640 像素，残差按处理后的像素报告。JPEG 文件头中如有 EXIF 拍摄时间、时差或 35mm 等效焦距，会先预览，点「采用照片参数」后填入。不会读取 GPS 位置。无时差时请核实照片的当地时间。裁剪、超广角和数码变焦会影响视场估计。
- 实验识星需要至少六颗分散亮星。「已知朝向」需要约 12° 内的方向和接近实际的视场。「点选两颗亮星」允许直接用两颗已知恒星的星名或 HIP 编号，依次点它们在图中的位置，再点「离线匹配」。两点尽量分开，至少相隔图像长边的 18%。两点推算初始方向和视场后，仍需其余星点验证。方位与仰角依赖拍摄地和时间。图像匹配只使用恒星。分数不是概率。强光、低照、镜像、模糊、畸变和不准确的初始方向均可能造成误配或拒绝。点「图层 → 中西叠加」可对照两套连线。星官及星座按连线端点关联，二十八宿按距星赤经区间划分。
- 「命理 → 命盘」可换算农历生日、填入城市历史时差，八字页可对照换日方式、钟表时和真太阳时。八字页同时比较记录时间前后 30 分钟的三个采样盘。历史时差依赖设备的时区库。内地城市用上海时区，遇到夏令时空缺或重复请核对时差。月令与特殊格局提示只列部分条件。紫微仍按当地日期。
- 「命理 → 时间轴」对照大运、紫微、年月四化和宅向飞星，可分开记录现实事件、吻合及不吻合的结果。保存复盘会把日期摘要与事件写入本机明文记录，比较仅限该设备的本机记录。
- 「风水 → 智能布局」按房间及桌面用途选择建议，显示基础匹配、额外理由、取舍和已有物品替代。结合八字、紫微与住宅是传统文化体验，标记不代表实际功效。
- 手机端首选 HTTPS 网页或主屏幕应用。可选的 [Android 与 iOS 打包配置](mobile/README.md) 复用独立 HTML，不包含签名安装包。

**Quick start** — In Sky, scroll to Targets for Today, Search and Photo match. In My profiles open Settings to select a theme, start page or idle clearing. Idle clearing discards the current session. It does not encrypt journal entries. Under Charts, use Timeline to log outcomes or compare records. Check the site and time. Either enter approximate camera orientation and lens field of view or mark two known stars. JPEG time and equivalent focal length can be previewed and applied locally. Only the selected image or explicitly captured frame is processed locally. This feature is experimental.

参考口径包括 [三传九宗门](https://mingge.org/zh-tw/compendium/liuren/method)、[天将](https://verity-seeker.com/architecture/daliuren-tianjiang/)、[月令](https://divinationhub.tw/blog/liuyao/strength/five-strength-states.html) 和 [梅花易数](https://zh.wikisource.org/zh-hans/梅花易数/卷三)。各传本取法可能不同。项目测试验证程序与所选规则的一致性，不验证预测效果。

### 跟随朝向与实景寻星

1. 确认观测地点，点首页「跟随朝向」并允许读取方向。手动设定的预览时间会保留。手机背面指向哪里，准星就指向那片天空，转身、抬头、侧倾都能跟随，无需相机。若提示校准或方位有偏差，将手机屏幕朝上平放，顶边指向正北，点「设为北」。对准亮星后点准星下的名称查看详情。点「定格」锁住视角，点「继续」恢复跟随。再点方位读数可返回原来的全天图和缩放。请勿对准太阳。
2. 点「体感寻星」打开当前时刻的局部视野。手动模式可拖动或使用方向键。点「选目标」搜索，或在全天图选中天体后点「实时导航」。点「体感」后将手机背面朝向天空，跟随箭头和转动角度移动。准星附近可锁定天体，有条目的目标可打开图鉴。地平线下的目标会显示负高度。请勿直视或将镜头对准太阳。
3. 点「AR 实景」后才会尝试调用后置相机。相机预览只在本机显示，不录音、不保存或上传画面。切换到手动或体感、退出寻星、切到后台时停止相机。相机不可用时可用体感，传感器不可用时可手动浏览。
4. 若方位有偏差，远离磁性配件，打开「校准」。将镜头水平对准正北，或先选中已知亮星，将真实亮星放在准星中心后点对应按钮。可微调方位修正及镜头视角。校准仅对当前会话有效。仅提供相对方向的手机需先校准。
5. 标注按天文位置和手机姿态估算。磁偏角、传感器漂移和不同镜头视角都可能造成误差。在 AR 内主动点「本机识星」会分析一帧，成功后短暂修正，移动过大、切换镜头状态或最多 8 秒后撤销。请优先使用 HTTPS 网站或已安装的应用，单文件版的传感器和相机可用性取决于浏览器。

### 五个手机入口

| 入口 | 使用方法 |
|---|---|
| 观星 | 目标栏打开星宿或图鉴，保留 AR 与体感寻星 |
| 命理 | 排盘后切换时辰对比。点十二宫查看三方四正、宫干飞化。双人合盘需要主命盘和堪舆页的一位成员，或两位成员 |
| 堪舆 | 先分析住宅，再标记户型。在布局中按房间编号设置参考人、光线和配色。在图鉴中选择物件试摆 |
| 问卜 | 六爻纳甲、梅花体用、奇门与六壬 |
| 我的 | 档案与报告、日历、典籍及本机手记、解读助手 |

可命名同类房间。辅助识别从点击点查找封闭浅色区域，边界不清则退回原点。九宫网格按图幅、宅心与北向估算。重新关联仅核对宽高比，需确认是同一原图。切换住宅重新计算时默认另起方案，可勾选沿用。三维试摆提供示意房间和两套可拖动位置，采用正交投影。实景为本地相机画面上的二维插图，不识别物理尺度或追踪平面。

本地档案可用至少 10 个字符的口令加密，使用随机盐、PBKDF2-SHA256 600,000 次和 AES-256-GCM。档案编号和时间可见。留空为明文。解锁、覆盖或导入前先输入口令，每份 .atlas 包含一个方案。导入后需另行保存。没有找回口令的服务。旧档案可输入口令并覆盖。手记、PDF、打印和日历文件均不受口令保护。

个人日历按观测地和 UTC 时差计算正午、最长天文黑夜中点的观测目标。导出 .ics 后请导入系统日历。择日先查黄历活动，再对照本命年支、日支及参考五行。纳甲采用京房八宫、本宫五行定六亲，单动爻标出梅花体用。奇门取 UTC+8 交节、甲己符头分元，天禽寄芮，中五寄坤。奇门和六壬日界可选 00:00 或 23:00，时干与日柱按同一日界推算。23 点时段展示另一日界的结果。六爻按起卦时区换算交节瞬间，日期取起卦民用日。六壬演示中气换将、月将加时、四课、三传与十二天将。三传按本项目选取的简化规则，涉害同深再按孟仲季和课序。传统术数仅供文化探索。

解读助手默认本机匹配关键词。在线 AI 需自备允许跨域的 HTTPS 服务。填写完整端点和模型名，确认后只发送模型名和预览文本，使用非流式 JSON POST（model、messages），读取 choices[0].message.content。不附带凭据，不保存端点，不提供密钥输入。请勿将密钥写入网址或分享隐私。

参考阅读：[六爻排盘](https://liuyaopaipanzhanbu.com/method/) · [奇门局数](https://lhttjdr.github.io/calendar/docs/folk/qimen) · [大六壬](https://manticarts.com/arts/daliuren) · [铁板神数](https://manticarts.com/arts/tieban-shenshu)

测试新功能可运行 node test-upgrade.cjs，建议 Node.js 22 或更高版本。

### 分项说明

- **星空** 保留全天图、实时定位、体感寻星、AR 和图鉴。点「图层 → 中国星官」切换连线，或从「星宿」选目标。两种图层使用同一套天球和设备姿态变换。
- **星宿** 可选三垣、四象二十八宿、北斗，查看星形、导览星和文化寓意。三垣以左右垣表示，不绘历史疆界。完整图层含 312 组传统星官，缩放后可见更多名称。体感以导览星为目标，开启时回到实时时刻。星图上的部分宿星提供「星宿解读」。
- **命盘** 输入公历出生日期、当地钟表时间、当时实际 UTC 时差和大限顺逆选项。出生地文字仅作备注，时差须自行考虑夏令时。支持 1901–2099 年。显示八字、紫微、七政四余和分主题合参。流年和流月填农历年、月。
- **风水** 选择住宅所在城市、设备定位或手填坐标，输入宅向和可选的独立窗向，选择空间与日期。分析可独立使用，排盘后自动加入八宅命卦、日主与向方五行、紫微田宅宫，命盘与占卜的合参中也会显示住宅结果。
- **布局** 选择参考人、房间和现场光线，在自动配色和个人偏好之间切换。可限制儿童或宠物活动范围、绿植与购置需求。打开「摆件图鉴」查看 50 种陈设和 5 种复用方案的原创线描图、传统意象和使用提示。
- **我的** 按个人、家庭、住宅或办公室给当前资料分类并保存，可载入、覆盖或删除多套档案。在本页预览报告、下载 PDF 或打印。
- **占卜** 三钱自下而上逐爻投掷或一次摇完，使用系统随机源。6、9 为动爻。梅花支持双数法和农历时间法，显示本卦、互卦、之卦、动爻和《象》文。每日星签用观测地当地正午月亮的地心入宿，同一天同一时区结果固定。先排盘或先起卦均可合参，可移除不想合并的卦、签。
- **典籍** 收录六十四卦与 384 条爻辞、天文故事、黄历、手记与占问记录。回放采用当前地点和延伸格里历，示例日期为便于定位的选定时刻。客星金环为超新星遗迹的近似 J2000 方向，随天球旋转，限示例前后一天显示。可自行选择公元 1000–2100 年。早期年代误差较大，不模拟古代地景、历史亮度或逐星自行。
- **记录与隐私** 排盘与问卦在本地完成，不调用外部模型。解读按主题和计算结果组合。自由问题只作备注。默认仅保留本次页面内的输入，手动保存的文本含当前报告中可见的个人内容，使用同源 localStorage 明文存储，可以在「典籍」逐条删除。「清除本次」不会删除已保存记录。不建议在公用设备保存。图鉴照片和外链仍需联网。
- 各传统体系有不同版本。星象寓意、命盘、卦象和黄历宜忌用于文化阅读、娱乐和反思，没有科学预测效力。

### 布局、八字深读与本机档案

1. 在「命盘 → 八字」查看月令、旺衰倾向、格局线索、喜用与调候候选、原局关系及十步大运。月支先看藏干是否在年、月、时干透出，按藏干顺序取首个匹配，否则以本气作线索。原局只列天干五合、地支六合、完整三合、冲、刑、害的组合，不判断合化。大运用 lunar-javascript 的 getYun(gender, 2)，按出生瞬间与相邻节在 UTC+8 的时间差推起运，区别于紫微大限。
2. 本站的扶抑规则是方便解释的简化取法。日干剔除，其他三干各 1，月支 2，其余地支各 1。藏干按一个全计、两个 7 比 3、三个 6 比 3 比 1 分摊。生扶日主及同类占比低于 45% 时参考印比，高于 55% 时参考食伤、官杀、财，其余不指定。冬月以暖色、夏月以冷色体现调候。权重和阈值为本站设计，不含特殊格局。参考[子平真诠·论用神](https://luckclub.cn/bazi/002/010/)与[调候相关评注](https://dao.time.actor/ziping-zhenquan-pingzhu/juan-2)。
3. 先在「风水」分析住宅或办公室，按需标注户型、加入成员，再在「布局」挑选参考人。使用已测房间的日照或手填其他房间的光线。个人偏好、现场条件和动线优先。可对照八字、八宅、紫微、飞星及家庭差异。财位只作当令数字对应年星的收纳联想。方案按房间标记提示用途，无法自动测量墙体或判断家具能否放下。图鉴按示例材质配色归类，参考[故宫神兽](https://www.dpm.org.cn/journal_detail/254954.html)、[刘海戏蟾](https://www.dpm.org.cn/collection/sculpture/233278.html)和[文昌塔](https://dsfz.xuancheng.gov.cn/News/show/1690581.html)。
4. 「我的」保存已提交的生辰、位置坐标、同住者资料、房间标记和布局选项。分类是标签，不裁剪内容。选择「一并保存户型图」才会保存原文件和可能的元数据。载入替换本次输入并还原星图地点，清除本次卦象。手记与档案相互独立。档案使用同源 IndexedDB，口令加密可选，不同步，清除浏览器数据会删除档案。共享设备请勿保存私密资料，先取得同住者的许可。
5. 「我的」可以先预览再导出。直接下载生成图片型 PDF，系统打印可另存文本版，具体功能取决于浏览器。报告可能含生辰、成员、住宅、卦象和问题，户型图片另行勾选。报告在本机生成。下载后请自行保管。单文件模式下档案存储可能受浏览器限制。

### 排盘口径

- 八字以出生时刻转换到 UTC+8 对照立春与十二节，年柱以立春、月柱以节令切换。默认按当地民用时零点换日，也可选 23 点日界，子时按所选日干起时。可填出生经度，改用真太阳时计算日时和紫微农历日期。基础分布只计八个明字，深读另列加权参考。
- 紫微按当地公历日查中国农历，以农历年为界，闰月重复本月，子时跨日仍以零点为界。采用命宫纳音定局、十四主星、十四辅煞、十二宫、生年四化与大限虚岁。流年取太岁，斗君起流月，四化用南派表，月干用五虎遁。参考[安星诀](https://docs.iztro.com/learn/setup)。非所有派别的杂曜全集。
- 七政以 Astronomy Engine 算地心黄经，入宿用当日赤经，按本项目 28 颗宿一参考星的赤经起界，使用现代 360 度制。与其他距星取法可能有差异。罗睺、计都取平升降交点，月孛取平远地点，平根参照 Meeus《Astronomical Algorithms》第 47 章。紫气属虚星，以[十一曜示例](https://profound.fate-craft.com/tools/qizheng) 2026-12-14 03:28 UTC 的 175.902° 为参考，每 28 个回归年匀速一周，用于演示，不作实测或唯一古法。黄历值日宿与天文月宿分开。
- 时间起卦以年支序、月数、日数之和起上卦，加入时支序起下卦及动爻。双数分别起上下卦，和数起动爻。用先天八卦序，以 8、6 为模，整除取末位。互卦统一用二三四及三四五爻。
- 文化资料参考[香港太空馆星官表](https://hk.space.museum/sc/web/spm/resources/teachers-corner/constellations-and-myths/glossary-of-chinese-star-regions-asterisms-and-star-names.html)、[中国星空神话](https://hk.space.museum/sc/web/spm/resources/teachers-corner/constellations-and-myths/chinese-starlore.html)、NASA [蟹状星云](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/)及[开普勒超新星](https://www.nasa.gov/history/420-years-ago-astronomer-johannes-kepler-observes-a-supernova/)。

### 住宅罗盘与日照

1. 先检查地点。地点选择器与星图共用，设备定位需主动授权，填写对应日期的 UTC 时差。已生成的住宅报告保留计算时的地点和输入，重新按「更新风水合参」才会改变。住宅地点不改变已排命盘的出生时间。
2. 从屋内面向住宅正面，按真北顺时针填写朝向。可选八方、输入度数或屏幕朝上平放，点「手机测宅向」取一次设备绝对方向。设备可能使用磁北，本程序不自动校正磁偏角。手动核准优先。无绝对方向或倾斜过大时，保留已有输入。
3. 罗盘用二十四山，每山 15°，边界归顺时针下一山。向的反方为坐，以坐定宅卦。命卦取八字立春年，男用 2 减年份，女用年份加 4，模 9，零作九，五寄男坤女艮。参考[二十四山](https://zishuju.com/zh/guide/fengshui/teach/fs-ershisi-shan)、[八宅](https://zhunqi.online/static/pages/articles/bazhai-youniang-baxing.html)、[命卦](https://puptools.app/zh-tw/bazhai/)。日主与向方卦五行、田宅宫及客厅对应交友、卧室对应福德、书房对应官禄、玄关对应迁移的组合提示为本站的文化联想，不判吉凶。
4. 窗向从屋内垂直窗面向外量，留空沿用宅向。日照独立按经纬度、日期和时差计算，每 10 分钟在区间中点取太阳中心高度大于零且方位与窗向夹角小于 90° 的时段。未计折射、天气、楼宇遮挡、窗台或室内布局，无法据此判定实测照度。
5. 「移除住宅与成员」清除本次住宅、户型、地形和成员资料，不重置星图地点和已保存的记录。手动保存报告时包含地点名称与朝向，不含精确坐标。

### 风水进阶与综合解读

- **真太阳时** 在「命盘」或家庭成员表单填出生地经度，东正西负。出生地文字不会自动查经度。经度与时差修正为每度 4 分钟减出生 UTC 时差（分钟），再加由太阳视赤经与格林尼治视恒星时计算的均时差。显示校正前后时间和日时两柱。节气、命卦与行星位置保留原始瞬间。[太阳时间公式](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF)
- **实景罗盘** 在「风水」点 AR，竖持手机，后置镜头朝前。水平瞄准已知正北校准，再点「采用宅向」。方向带显示相对角度，实景标记按设备姿态和假定长边视场 72° 投影，受机型、磁偏与镜头裁切影响。画面不上传或存档，退出或切到后台会停止相机。拒绝权限可手填。
- **九宫飞星** 选择宅运和日期再分析。北在上，按中、西北、西、东北、南、北、西南、东、东南布星。所选日期当地正午按立春年、十二节月计算年、月星，不能替代精确到交节前后的时刻盘。不确定宅运时只显示年、月。下卦取坐、向宫运星入中，按本宫同元龙阳顺阴逆，五黄借运，五运五黄取原山向。不排兼向替星。流派存在差异。参考[下卦规则](https://zeshu.app/hans/xuankong.html)、[九运子山午向示例](https://profound.fate-craft.com/fengshui/feixing/9/zi-wu)。
- **户型图** 分析坐向后展开「户型图」，选本地 JPEG、PNG 或 WebP，点住宅中心，再点图中正北方向一点，选房间类型后点房间中心。按宅心射线分八方，距宅心小于图宽 2.8% 视为中宫。可更改图上北向或撤销标记。图像仅作手动标注底图，换图会清除旧标记。
- **多人合参** 展开「多人合参」，经同意添加家庭成员，查看各自四柱、命卦、日主与宅向关系、田宅宫及常用空间。同类标记都列出，不自动认定谁住哪一间。分析地点改变后，更新结果会清空地形，保留户型、标记和成员，若换了住宅请先清除。
- **周边地形** 默认离线，支持输入八方海拔及一处地物。只有点「同意并联网查地形」才将定位和附近坐标发至 [Open-Meteo · Copernicus DEM](https://open-meteo.com/en/docs/elevation-api) 和所选 [OSM Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) 服务（默认 overpass.private.coffee，备选 overpass-api.de）。不会自动向另一家重试。可在本机导入 5 MB 以内的 OSM GeoJSON 或带 geometry 的 Overpass JSON，坐标使用 WGS84 经纬度，识别 building、waterway、natural=water/ridge/peak。城市中心仅供示例。取 7×7 个海拔样本、间隔约 100 米，分别计算朝向和背向左右 45° 内的样本平均值。查约 350 米内的水系、建筑轮廓和山峰山脊，最多 1200 项。底图自行绘制，距离按地图几何估算。数据缺失不意味着没有地物。第三方服务可能限流或在部分地区不可达，公共接口仅适合低频使用。地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。仅在本机结合生辰和户型解读。
- **详细合参** 进入「命盘 → 综合解读」或「占卜」的结果页。按主题列出四柱月令、紫微本宫与对宫、大限和年月、星宿、住宅、家人、卦象变化与可复盘的观察建议。命盘流月用农历，飞星流月用节月。组合提示由本站编写，用于文化体验。手动保存会把当前报告可见文字（可含出生经度、成员代称和解读）明文留在当前浏览器中，图片和相机画面不会存入手记。

### Heritage guide

Use Sky for mansions, Charts for hour and partner comparisons, Home for layouts, Oracle for calendar-based charts, and Me for profiles, daily observing, the library and the assistant. Enter a password of at least ten characters to encrypt a snapshot or export an .atlas archive. A blank password stores plaintext. Legacy records are unchanged until overwritten. Journals and PDFs are unencrypted. The camera overlay is a movable illustration without plane tracking. Online AI requires a user-operated HTTPS chat endpoint supporting CORS. Review the prompt before sending.

**Layout** combines home readings with the selected household member, room, lighting and reuse preferences. **Me** saves named snapshots locally in IndexedDB with optional password encryption and exports a PDF. Images are opt-in separately for storage and export. Saved profiles include submitted birth data, home coordinates and members. Loading replaces the session. Print is the text-friendly alternative to raster PDF download.

**Mansions** highlights Chinese asterisms in Sky and the motion/AR finder. **Charts** calculates BaZi, Zi Wei and the seven luminaries with four traditional points. Use local civil birth time and the historical UTC offset. **Feng Shui** uses the selected sky location, true bearing of the front and an optional separate window bearing. Calculate to include the result in chart and oracle readings. Change location and recalculate to update it. The ten-minute sunlight estimate assumes a clear horizon and a vertical window. Sensor headings may use magnetic north. **Oracle** offers three coins, time and number casts, and a daily lunar mansion. Select a theme to combine results. The optional question is a note, not parsed by a model. **Library** includes the almanac, original Chinese texts with brief bilingual reflections, historical sky replays and a private journal. Traditional readings are for cultural interest, without predictive validity. Inputs stay in memory until you reset or reload. Explicitly saved reports persist in browser storage as plain text until you remove them or clear site data.

Enter birth longitude (east positive) for apparent solar time. In Feng Shui use the AR compass upright, align to north and apply the heading. Select a house period if known, then calculate. The result opens flying stars, local floor plan marking, household readings and terrain. Mark the centre, north and rooms in sequence. Terrain lookup is optional and sends location to Open-Meteo and OSM Overpass only when requested. Manual terrain entry works offline. The plan image and camera stay local. Saved plain-text reports may include birth longitude and household aliases.

### 天体图鉴

点击「观测目标」旁的「图鉴」，从下拉框选择天体，或用左右箭头翻阅。也可点选星图上的目标，再点「详情」。图鉴包括 65 个常见目标和 119 个深空目标，部分条目配有[哈勃影像](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/)。其余 HIP 星点提供坐标、星表沿革、观测资料和巡天影像。选择「测角起点」后切换天体可查看角距离。收藏只在当前设备保存目标编号，点击「已收藏」可删除。照片支持双指缩放和拖动。恒星和太阳系天体支持拖动和自动环绕，恒星使用程序示意，太阳系主要天体使用附带贴图。

中英文简介、星图和位置计算均可离线使用。打开未缓存的条目或主动保存离线照片时，会向图片提供方请求历史影像。照片拍摄时间与星图选择的时间无关。恒星巡天照片以星表坐标为中心，视场为 1.5°，亮星可能因曝光而显得较大，不能据此判断星体实际直径。照片下方可打开来源和署名。

### Quick start

Download the standalone HTML, then open it in a modern browser. Alternatively, download the project, extract it and open `index.html`. The chart and notes work offline without an account. Photos load online when you open an entry. Click **EN** in the header for English or **中文** to switch back. The browser saves your preference when local storage is available.

Choose a city or enter coordinates and a UTC offset, including daylight saving if applicable. Tap **Now** for live positions, or set a date and time. The overhead map places east on the left. Tap a star for its direction and altitude. Search accepts Chinese names, English names and HIP numbers. The chart represents geometric positions. Actual visibility depends on terrain, weather and light pollution. Never look directly at the Sun.

Tap **Atlas** next to Observing targets, or select a named object and choose **Details**. Use the arrows or the object menu to browse 65 familiar objects, all 110 Messier entries and 9 extra features. Use Save for a local list or Measure to compare two directions. The 3D view is illustrative. Pinch or tap +/− to zoom, then tap the map scale to reset. Plan a night uses a manual skyglow setting. Only Get forecast sends coordinates rounded to 0.1° to Open-Meteo. Station predictions expire 72 hours after the orbital epoch. The four comet tables span 2026-11-01 to 2027-06-01 UTC. Photos are archival. Survey images show a 1.5° field centered on the catalog position. Apparent star sizes in the photographs depend on exposure.

### Follow and AR finder

Check your location, then tap **Follow** and allow orientation access. Unless Time is open, this switches to live time and follows the direction of the back of the phone, including tilt and roll. No camera is needed. If alignment is required, lay the phone face up with its top edge pointing north and tap **Set north**. Aim at a bright star and tap its name below the reticle. **Hold** locks the view and **Resume** follows again. Tap the bearing to restore the overhead map and zoom. Avoid the Sun.

Open **Finder** for the current sky or select an object and choose **Find live**. Drag in **Manual**, use **Target** to search, then select **Motion** for arrow guidance or **AR camera** for a rear camera overlay. Use **Calibrate** to align to true north or a known object and adjust the lens field of view. Never aim at the Sun.

Overlay labels use computed positions and sensor readings. Compass errors, magnetic interference and camera optics can shift them. Video stays local. Tap Match stars to analyze one frame. A successful match adjusts the overlay for up to eight seconds. Switching out of AR, closing the finder or hiding the page stops video. Use HTTPS on a supported phone. Manual mode works without permissions.

### Mobile and offline access

Open the live site and tap the download icon. Wait for the offline confirmation before going out. Use Install Star Atlas if offered, or Add to Home Screen from Chrome’s menu on Android or Safari’s Share menu on iPhone. Open the installed app online once and check the status there. Keep the HTML download as a backup if the browser clears its storage.

Drag the sky map with the left mouse button even at 1×. Zoom at the pointer with the wheel (at widths up to 830 px, use Ctrl + wheel or switch to the large map). On touchscreens, pinch to zoom and drag with one finger when zoomed in or in large map mode. Tap the scale to reset. Panning or resetting ends time tracking and keeps the selected object and preview time. In motion view, point the device to look around.

Red light also tints photographs. Choose **Plan a night** to explore a local noon-to-noon window. Tap any interval to preview its midpoint. The calculation uses the Sun’s center below −18° and lunar rise/set times. It does not forecast clear skies.

### 离线使用

用现代浏览器打开 `index.html` 即可离线运行，无需安装依赖、注册账号或配置 API 密钥。直接打开文件时，某些浏览器会限制设备定位，仍可选择预设城市或手动输入经纬度。

### 观测方法

1. 点击右上角的城市选择地点。北纬和东经填正数。预设城市采用固定 UTC 偏移，跨夏令时需手动调整。换地点会保持同一瞬间，显示当地时间。
2. 北京白天首次打开时预览当晚 21:00。点击「现在」回到实时。点击日期选择 1000 至 2100 年间的时间，或拖动时间轴。播放时每步推进 5 分钟。
3. 默认北在上、东在左。外圈是地平线，圆心是天顶。点击星点、月相或列表看方位角和高度角。鼠标左键拖动平移，点倍率复位。
4. 搜索页支持常见中文星名、太阳、月球、七颗地外行星和 HIP 编号。列表提供部分具名亮星，非全部星表。「地平线上」按视星等排序，负高度代表位于地平线下。

星图默认本地计算。天气、周边地形等可选联网操作见各自说明。天体图鉴不向图片提供方发送设备位置、当地时间或自定义观测地点。加载巡天图时仅在请求参数中使用天体的公开星表坐标及图像设置。设备定位由浏览器和操作系统提供。星图本身不模拟真实云层、建筑、大气消光或光污染，观测建议可单独使用联网预报和录入的遮挡。地平坐标使用几何高度，不做折射修正，日出日落采用 Astronomy Engine 的标准升落算法。恒星方向以 J2000 星表为基准，包含地球姿态变化，未逐星计算自行。月相按北向上绘制，月面纹理、银河光带和天体大小为示意。切勿直视太阳或通过普通望远镜看太阳。

### 开发

- `node test-studio.cjs` 验证四柱权重、十步大运、推荐限制、PDF 偏移量与单文件星表。单文件按固定宽度三十六进制封装星表，解码后逐条对比原始数据。

- `ancient.js` 处理星官连线与客星标记。`traditions.js` 包含排盘和起卦算法，`readings.js` 收录原创双语文化提示，`heritage.js` 管理栏目与本机记录。
- `node test-fengshui.cjs` 校验 `fengshui.js`、`dwelling.js` 的山向分界、命卦、五行、日照、真太阳时、216 种宅盘、平面旋转和地形。`residence.js` 管理实景罗盘、住宅工具和合参界面。
- `node test-traditions.cjs` 校验星官数据、立春边界、换日、闰月、排盘、天体位置、历史回放和 384 种单爻变。构建后 `node test-finder.cjs` 另测单文件中的文化界面。

- `sky.js` 负责天文坐标、投影及 Canvas 绘制，`i18n.js` 管理语言、天体名称和翻译，`app.js` 处理时间、地点与交互。
- `node test.cjs` 使用 Node.js 18 或更高版本验证投影、月相、南北半球方位、极昼、图鉴条目与照片坐标。
- `python3 build.py` 使用 Python 3 标准库生成单文件离线版 `StarAtlas.html`。修改源码后，运行 `python3 build.py dist/StarAtlas.html` 同步更新下载版本。

- `node test-finder.cjs` 使用模拟传感器与相机验证跟随朝向、横竖屏、方位校准、目标导航、权限回退及关闭相机。
- `node test-pwa.cjs` 离线测试应用清单、图标、缓存、子路径及更新失败回退。还会重新计算全部离线文件的摘要，检查缓存版本与下载版是否一致。
- 修改静态文件后运行 `python3 build.py dist/StarAtlas.html`，提交源码即可。下载版由 GitHub Actions 生成，缓存版本在发布目录中同步更新。构建脚本根据应用文件和 worker 内容更新缓存版本。新增离线依赖时还需更新 `sw.js` 的 FILES。

### 开源许可 / License

Copyright (c) 2026 ClancyZhang

星野的原创代码和配套文档采用 [MIT 许可证](LICENSE)。允许使用、修改、商用和分发。分发软件副本或其实质性部分时，请保留版权声明及许可声明。

第三方代码、星表数据和外部照片各自遵循原有条款，详见下方来源及图鉴内的署名链接。

The original Star Atlas code and accompanying documentation are licensed under the [MIT License](LICENSE). Retain the copyright and permission notices in all copies or substantial portions of the software. Third-party code, catalog data and external photographs remain subject to their respective terms. See the credits below and the source links in the atlas.

### 第三方来源与许可 / Third-party credits

- `vendor/lunar.js` 为 [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9。MIT 许可全文及版权声明保留在文件头。单文件版移除行首缩进并无损压缩日历表字符串。
- `vendor/asterisms.js` 从 d3-celestial 的 constellations.cn、constellations.lines.cn 与 starnames.cn 整理。星名按现有 HIP 星表筛选，保留 1,271 项非增星名称，Olaf Frohn 的 BSD 声明见 `vendor/catalog.js`。
- `vendor/changes.js` 使用[维基文库《周易》](https://zh.wikisource.org/zh-hans/周易)的公版经文及《象》，经 [toastedqu/meihua](https://github.com/toastedqu/meihua/blob/main/app/data/classics.json) 整理的版本抽取，每卦保留来源链接。未引入现代译注或第三方解读。

- [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js) 由 Don Cross 开发。使用浏览器压缩版，MIT 许可全文位于 `vendor/astronomy.browser.min.js` 文件开头。
- [d3-celestial](https://github.com/ofrohn/d3-celestial) 的 `data/stars.6.json` 与 `data/constellations.lines.json` 经字段精简和排序后存入 `vendor/catalog.js`，保留 Olaf Frohn 的 BSD 许可。原始数据来自 [XHIP 星表](https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D)（Anderson 与 Francis，2012）与 IAU 星座图。中文星名参考其 `data/starnames.cn.json` 和常用中文名。英文星名参考 `data/starnames.json`。

- `guide.js` 收录双语简介和每幅影像的来源。天体背景资料参考 [NASA Science](https://science.nasa.gov/solar-system/)、[EarthSky](https://earthsky.org/constellations/) 和 [Star Facts](https://www.star-facts.com/brightest-stars/)。
- 太阳与行星影像来自 NASA 及各任务团队，部分经 Wikimedia Commons 提供。满月照片 [FullMoon2010](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg) 由 Gregory H. Revera 拍摄，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 许可原样展示。
- 北极星和天狼星采用 [ESA/Hubble](https://esahubble.org/images/) 的观测影像，参宿四采用 [ESO/M. Montargès et al.](https://www.eso.org/public/images/eso2003b/) 的 VLT/SPHERE 影像。具体作者与资料页见图注。
- [CDS HiPS2FITS](https://alasky.cds.unistra.fr/hips-image-services/hips2fits) 按需提取 [DSS2 彩色巡天图](https://alasky.cds.unistra.fr/MocServer/query?ID=CDS%2FP%2FDSS2%2Fcolor&fmt=html&get=record)。原始资料来自 Palomar 的 Oschin Schmidt 和 UK Schmidt 望远镜。STScI 在 NASA 资助 NAG W-2166 下将底片数字化，CDS（CNRS/Université de Strasbourg）完成彩色合成与 HiPS 处理。

### GitHub Actions 自动发布

常规更新只提交源码到 `star-atlas-ci`。保持 GitHub Pages 来源为 `main` 根目录。在 Actions 中检查 **Star Atlas Pages** 和 **pages build and deployment** 两次运行。

1. 先同步最新 main。若两个分支有分歧，先合并他人的变更再提交，禁止强制推送。请勿直接把未测试的改动推到 main，GitHub 的分支发布会立即读取 main。
2. 工作流重建离线 HTML 和缓存版本，运行全部测试并打包站点。拉取请求只构建和测试。发布任务仅复制已验证的下载文件和缓存脚本，普通更新自动快进 main 并请求 Pages 重新构建。旧提交、分支分歧和测试失败都会阻止自动快进。修改工作流时只更新测试分支，需独立复核后再将通过的版本快进到 main。
3. 如果 main 已更新但 Pages 构建失败，先检查发布日志，按需重新运行失败的部署。需要回退时用 git revert 提交回退并重新测试。请勿提交密钥、个人资料或测试照片。

本地构建需要 Python 3.10+ 和 Node.js 22+。执行下方完整检查后，在干净工作区运行 `python3 build.py --pages` 将缓存清单、服务工作线程、公开星历包和许可文件复制到新的 `_site/`。可用 `python3 -m http.server --directory _site` 预览。再次打包前请先移走旧的 `_site/`。

Push source changes to **star-atlas-ci**. Actions builds the download, runs all tests and fast-forwards main with the tested files. Keep Pages on main at the repository root. Workflow changes need separate review. Pull requests only run validation. Check both Actions and Pages before treating an update as live.

星历维护遵循 [JPL SSD API 使用要求](https://ssd-api.jpl.nasa.gov/doc/index.php)，按需逐个请求。维护脚本使用项目名称、版本和联系链接标识请求，收到未知的 Horizons 或 CAD 接口版本时停止更新，保留已发布的快照。若编号匹配到彗星及其碎片，更新脚本只接受唯一的完整主编号，并复核响应目标、观测中心和连续日期。若有歧义，保留之前的发布版本。运行 `node test-feed.cjs` 离线检查多重匹配，再运行完整检查验证下载版与公开快照一致。

### 完整检查

在仓库根目录用 Python 3 和 Node.js 22 或更高版本运行。

~~~sh
python3 build.py dist/StarAtlas.html
for f in test*.cjs; do node "$f" || exit 1; done
~~~

识星测试使用可重复生成的合成天空。发布手机安装包前还需实测不同镜头、横竖屏、拒绝权限、低光、误配、切到后台及离线重启。


手工回归可用 Till Credner 的 [OrionCC.jpg](https://commons.wikimedia.org/wiki/File:OrionCC.jpg)。原图有辅助线，测试中以毕宿五（HIP 21421）和参宿七（HIP 24436）为参考，在 451 × 640 原图依次点约 (284, 62) 和 (328, 331)。可用北京 2026-12-15 22:00 模拟该星区在地平线上方的时刻，只核对星间几何关系。该时地并非照片元数据，不能用来验证原图实际拍摄方向。项目不分发这张测试照片。
