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
