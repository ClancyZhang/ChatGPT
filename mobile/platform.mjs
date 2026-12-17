import {existsSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const platform=process.argv[2];
if(!['ios','android'].includes(platform))throw Error('Unknown platform');
const cap=action=>execFileSync(process.execPath,['node_modules/@capacitor/cli/bin/capacitor',action,platform],{stdio:'inherit'});
if(!existsSync(platform))cap('add');
const android=platform==='android';
const file=android?'android/app/src/main/AndroidManifest.xml':'ios/App/App/Info.plist';
let xml=readFileSync(file,'utf8');
if(android){
  const main='android/app/src/main',java=main+'/java/io/github/clancyzhang/staratlas';
  xml=xml.replace('android:allowBackup="true"','android:allowBackup="false"')
    .replaceAll(/@mipmap\/ic_launcher(_round)?"/g,'@drawable/atlas"');
  copyFileSync('../icons/atlas-512.png',main+'/res/drawable/atlas.png');
  const styles=main+'/res/values/styles.xml';
  writeFileSync(styles,readFileSync(styles,'utf8').replace('@drawable/splash','#070e19'));
  copyFileSync('AtlasFiles.java',java+'/AtlasFiles.java');
  const activity=java+'/MainActivity.java';
  let source=readFileSync(activity,'utf8');
  if(!source.includes('registerPlugin(AtlasFiles.class)')){
    if(source.includes('void onCreate('))throw Error('Register AtlasFiles before super.onCreate in the existing activity');
    source=source.replace('extends BridgeActivity {',`extends BridgeActivity {
    @Override
    protected void onCreate(android.os.Bundle state) {
        registerPlugin(AtlasFiles.class);
        super.onCreate(state);
    }
`);
    writeFileSync(activity,source);
  }
  const gradle='android/app/build.gradle';
  const build=readFileSync(gradle,'utf8')
    .replace(/versionCode [1-5]\s*\n(\s*)versionName "(?:1\.0|2\.[012])"/,'versionCode 6\n$1versionName "2.3"');
  writeFileSync(gradle,build);
  if(!build.includes("buildTypes.create('preview')"))writeFileSync(gradle,build+`
android.buildTypes.create('preview') {
    initWith android.buildTypes.release
    matchingFallbacks = ['release']
    applicationIdSuffix '.preview'
    versionNameSuffix '-preview'
    signingConfig android.signingConfigs.debug
    debuggable false
}
`);

  if(!xml.includes('AtlasFiles$Reminder'))xml=xml.replace('</application>','<receiver android:name="io.github.clancyzhang.staratlas.AtlasFiles$Reminder" android:exported="false" />\n    </application>');
  for(const name of ['POST_NOTIFICATIONS','CAMERA','ACCESS_FINE_LOCATION','ACCESS_COARSE_LOCATION']){
    const permission='android.permission.'+name;
    if(!xml.includes('"'+permission+'"'))xml=xml.replace('</manifest>','    <uses-permission android:name="'+permission+'" />\n</manifest>');
  }
  if(!xml.includes('android.hardware.camera"'))xml=xml.replace('</manifest>','    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>');
}else{
  const uses={
    NSCameraUsageDescription:'用于实景观星及室内试摆。Camera overlays and on-device star matching.',
    NSMotionUsageDescription:'用于跟随设备朝向。Follow the direction of your device.',
    NSLocationWhenInUseUsageDescription:'按观测位置计算星空。Calculate the sky for your current location.'
  };
  for(const [key,desc] of Object.entries(uses)){
    if(!xml.includes('<key>'+key+'</key>'))xml=xml.replace(/<\/dict>\s*<\/plist>\s*$/,'    <key>'+key+'</key>\n    <string>'+desc+'</string>\n</dict>\n</plist>\n');
  }
}
writeFileSync(file,xml);
cap('sync');
