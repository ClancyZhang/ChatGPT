# 星野手机打包配置

此目录用 [Capacitor](https://capacitorjs.com/docs) 复用仓库的单文件离线版。网页和 Pages 部署不依赖 Node 包。默认应用 ID 为 io.github.clancyzhang.staratlas，正式签名前请确认可用。

在仓库根目录构建 HTML，然后进入此目录。需要 Node 22+。使用仓库内的锁文件安装相同版本的依赖。

~~~sh
python3 build.py dist/StarAtlas.html
cd mobile
npm ci
npm run android
npx cap open android
~~~

iOS 需要 macOS 和 Xcode。将最后两条改为 npm run ios 和 npx cap open ios。脚本首次生成平台工程，补充位置、相机或运动权限说明并同步资源。再次运行将更新平台工程的资源与权限。平台目录由本机生成，手动修改平台工程后请另行备份。

使用 Android Studio 或 Xcode 进行编译、真机测试与签名。当前配置未包含签名证书、商店素材或已编译二进制。WebView 的定位、相机、方向传感器、本机文件选择、下载与分享行为依平台而异。要测试首次及拒绝授权、清除会话、切后台相机释放、断网打开、PDF 与日历导出。网页与安装包的档案分开存放，迁移前请导出已加密备份。


## Android 本地预览包

完成 npm run android 后，在 mobile/android 下运行以下命令。需要 JDK 21、Android SDK 36 和 Build Tools 35。

~~~sh
./gradlew :app:assemblePreview
~~~

Windows 下可用 gradlew.bat。输出位于 app/build/outputs/apk/preview/app-preview.apk。预览变体使用独立包名 io.github.clancyzhang.staratlas.preview，关闭调试与默认应用备份，用构建机器的本地测试证书签名。请勿将预览证书用于商店发布。只有同证书的预览包能直接覆盖更新，换签前请先导出加密档案并妥善保管口令。

Android 通过系统文件选择器保存 PDF、PNG 星图海报、TXT 观测日志、日历与档案，不申请共享存储读写权限。单次导出限制为约 48 MiB。iOS 在支持文件分享且仍有用户手势时打开系统分享，其余情况请求网页下载。iOS 的打包、签名和真机行为需在 Apple 环境验证。

Android 同步脚本会复用项目图标、应用权限与预览配置，把 AtlasFiles.java 复制到平台工程，并在默认 MainActivity 中注册。改动包名或已有自定义入口时请同步调整对应的源码路径和注册逻辑。

### 2.3 本机备份

本版 Android versionCode 为 6。此次提供的延续预览包沿用 .motionpreview 包名后缀，独立生成的默认 .preview 变体与其分开存储。升级前可在「全部功能 → 备份与迁移」导出加密包。大于 24 MiB 的本机导出在 Android 上拆分为多份文档，请完成每一次保存并在恢复时选中同组的全部文件。照片和档案较多时应预留足够内存和存储空间。

### 2.2 本机天象提醒

在 Android 的天象日历或收藏观测单底部设置。Android 13 及以上在主动设置时申请通知权限。每次替换已有计划，已过提醒时刻的条目跳过。可单独清除全部未触发提醒。使用系统非精确闹钟，无需精确闹钟权限。省电、休眠、强制停止可能影响投递，设备重启后需重设。网页和 iOS 使用 ICS 日历导出。
