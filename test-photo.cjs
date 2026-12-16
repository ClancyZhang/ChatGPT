// Photo calibration, EXIF capture-time parsing, and the Android export bridge.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const fixture=require('./tests/starvision-fixtures.cjs');
const context=vm.createContext({Blob,DataView,Uint8Array});
for(const name of ['photo-meta','starvision','exports'])
  vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),context);
const {PhotoMeta,StarVision,saveAtlasFile}=vm.runInContext('({PhotoMeta,StarVision,saveAtlasFile})',context);

function jpeg(le){
  const bytes=Buffer.alloc(128);
  bytes.set([255,216,255,225,0,122,69,120,105,102,0,0]);
  const v=new DataView(bytes.buffer,12);
  function tag(pos,key,type,count,offset){
    v.setUint16(pos,key,le);v.setUint16(pos+2,type,le);v.setUint32(pos+4,count,le);
    if(type===3)v.setUint16(pos+8,offset,le);else v.setUint32(pos+8,offset,le);
  }
  v.setUint16(0,le?0x4949:0x4d4d);v.setUint16(2,42,le);v.setUint32(4,8,le);
  v.setUint16(8,1,le);tag(10,0x8769,4,1,26);
  v.setUint16(26,3,le);tag(28,0x9003,2,20,68);tag(40,0x9011,2,7,88);tag(52,0xa405,3,1,28);
  bytes.write('2026:12:15 22:00:00',80);bytes.write('+08:00',100);
  return bytes;
}
for(const order of [true,false]){
  const file=jpeg(order),m=PhotoMeta.read(file.buffer);
  assert.equal(m.epoch,Date.parse('2026-12-15T14:00Z'));assert.equal(m.stamp,'2026-12-15T22:00');assert.equal(m.mm,28);
  for(let i=0;i<126;i++)assert.equal(PhotoMeta.read(file.buffer.slice(0,i)).stamp,undefined);
  file.write('2026:02:30 11:00:00',80);
  assert.equal(PhotoMeta.read(file.buffer).stamp,undefined);
  file.fill(255,22,34);assert.equal(PhotoMeta.read(file.buffer).mm,undefined);
}
assert.equal(PhotoMeta.fov(28,600,400),PhotoMeta.fov(28,400,600));
const stars=fixture.realCatalog().filter(s=>s.mag<=3.5&&s.v[2]>.14);
for(const [width,height,roll] of [[480,360,0],[360,480,90],[640,400,32]]){
  const frame=fixture.camera(130,43,roll),focal=fixture.focal(width,height);
  const {image}=fixture.render({width,height,stars,frame,focal});
  const visible=fixture.visible(stars,frame,focal,width,height);
  const anchors=visible.slice(0,2).map(({id,point:p})=>({id,x:p.x+1,y:p.y-2}));
  const result=StarVision.solvePair({image,stars,anchors});
  assert.ok(result.accepted,result.reason);assert.ok(Math.abs(result.fov-68)<.5);
  assert.ok(fixture.rotationError(frame,result.frame)<.3);
  assert.equal(StarVision.solvePair({image,stars,anchors:[anchors[0],anchors[0]]}).accepted,false);
  assert.equal(StarVision.solvePair({image,stars,anchors:anchors.map(a=>({...a,x:0,y:0}))}).accepted,false);
  assert.equal(StarVision.solvePair({image,stars,anchors:[]}).accepted,false);
}
(async()=>{
  let saved;
  context.Capacitor={getPlatform:()=>'android',Plugins:{AtlasFiles:{save:args=>saved=args}}};
  context.FileReader=class{
    async readAsDataURL(blob){
      this.result='data:;base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64');
      this.onload();
    }
  };
  await saveAtlasFile(new Blob(['calendar']),'2026-12-15.ics');
  assert.equal(saved.name,'2026-12-15.ics');
  assert.equal(Buffer.from(saved.data,'base64').toString(),'calendar');
  context.Capacitor.Plugins={};await assert.rejects(()=>saveAtlasFile(new Blob(['x']),'sample.pdf'));
  console.log('Passed EXIF, two-star orientation, bad references, and mocked Android file export.');
})().catch(e=>{console.error(e);process.exitCode=1});
