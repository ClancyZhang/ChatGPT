import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const platform=process.argv[2];
if(!['ios','android'].includes(platform))throw Error('Unknown platform');
const cap=action=>execFileSync(process.execPath,['node_modules/@capacitor/cli/bin/capacitor',action,platform],{stdio:'inherit'});
if(!existsSync(platform))cap('add');
const android=platform==='android';
const file=android?'android/app/src/main/AndroidManifest.xml':'ios/App/App/Info.plist';
let xml=readFileSync(file,'utf8');
if(android){
  for(const name of ['CAMERA','ACCESS_FINE_LOCATION','ACCESS_COARSE_LOCATION']){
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
