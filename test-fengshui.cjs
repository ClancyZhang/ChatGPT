// Run with Node 18+. No location service, network or device needed.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx=vm.createContext({console,Date,Astronomy:require('./vendor/astronomy.browser.min.js')});
for(const file of ['vendor/lunar','vendor/catalog','i18n','sky','pointing','traditions','fengshui','dwelling']){
  vm.runInContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),ctx);
}
const F=vm.runInContext('FengShui',ctx),T=vm.runInContext('Tradition',ctx);
for(let i=0;i<24;i++){
  const a=F.bearing(15*i),b=F.bearing((15*i+180)%360);
  assert.equal(a.mountain,F.mountains[i]);
  assert.equal(a.gua.az,Math.round(i/3)%8*45);
  assert.equal(b.mountain,F.mountains[(i+12)%24]);
  assert.equal(F.bearing(15*i+7.5).mountain,F.mountains[(i+1)%24]);
}
assert.equal(F.bearing(360).mountain,'子');
assert.ok(F.bearing(352.5).boundary);
assert.equal(F.bearing(22.5).gua.name,'艮');
assert.throws(()=>F.bearing(NaN));
assert.throws(()=>F.bearing(-1));
assert.equal(F.person(T.birth('2024-02-04T16:26',8),false).year,2023);
assert.equal(F.person(T.birth('2024-02-04T08:28',0),true).year,2024);
assert.equal(F.person(T.birth('2024-01-01T02:30',14),true).year,2023);
assert.equal(F.person(T.birth('2000-08-16T04:00',8),true).gua.name,'乾');
assert.equal(F.person(T.birth('1995-03-05T12:00',8),false).gua.name,'坤');
assert.equal(F.person(T.birth('1999-03-05T12:00',8),true).gua.name,'艮');
for(const [i,e] of [...'木火土金水'].entries())assert.equal(F.interaction('木',e),i);
const hk={latitude:22.32,longitude:114.17,offset:8,date:'2026-12-15',facing:180};
const south=F.analyze(hk),east=F.analyze({...hk,windowAz:90}),west=F.analyze({...hk,windowAz:270});
assert.equal(south.seat.gua.name,'坎');
assert.equal(south.windowAz,180);
assert.equal(west.seat.mountain,'子');
assert.equal(east.sun.slots.length,144);
assert.ok(east.sun.windows[0][1]<=760&&west.sun.windows[0][0]>=720);
assert.equal(east.sun.minutes+west.sun.minutes,south.sun.minutes);
assert.ok(south.sun.minutes>600);
assert.equal(F.analyze({...hk,windowAz:0}).sun.minutes,0);
assert.equal(F.analyze({...hk,latitude:78}).sun.minutes,0);
assert.ok(F.analyze({...hk,latitude:-34,longitude:151,offset:10,date:'2026-06-21',windowAz:0}).sun.minutes>500);
assert.ok(F.analyze({...hk,latitude:78,date:'2026-06-21',longitude:15,offset:1,windowAz:0}).sun.windows.length===2);
console.log('Passed compass boundaries, Li Chun, Kua, phases, split daylight and polar night.');
const D=vm.runInContext('Dwelling',ctx);
const solar=D.birth('2024-02-11T00:10',8,75);
assert.equal(T.stamp(solar.solar.corrected).slice(0,10),'2024-02-10');
assert.ok(solar.solar.equation< -13.8&&solar.solar.equation> -14.6);
assert.equal(solar.epoch,D.birth('2024-02-11T00:10',8).epoch);
assert.equal(T.pillars(solar)[2].pair,'甲辰');
assert.equal(T.pillars(D.birth('2024-02-04T16:26',8,151))[0].pair,'癸卯');
assert.ok(D.birth('2024-11-03T12:00',0,0).solar.equation>16);
assert.equal(D.birth('2024-11-03T12:00',0,'').solar,undefined);
assert.equal(D.birth('2024-11-03T12:00',8,115).solar.corrected,D.birth('2024-11-03T04:00',0,115).solar.corrected);
const plate=D.flying(south,9);
assert.equal(plate.year,2026);assert.equal(plate.month,11);
assert.equal(plate.annual,1);assert.equal(plate.monthly,7);
assert.equal(plate.cells[4].mountain,5);assert.equal(plate.cells[4].water,4);
assert.equal(plate.cells[0].mountain,9);assert.equal(plate.cells[0].water,9);assert.equal(plate.cells[8].water,8);
assert.equal(D.flying({...south,date:'2024-02-03'},9).current,8);
assert.equal(D.flying({...south,date:'2024-02-05'},9).current,9);
for(let n=1;n<=9;n++)for(let d=0;d<360;d+=15){
  const f=D.flying({...south,seat:F.bearing((d+180)%360),face:F.bearing(d)},n);
  for(const key of ['base','mountain','water','annual','monthly']){
    assert.equal(f.cells.map(c=>c[key]).sort().join(''),'123456789');
  }
}
const c={x:.5,y:.3};
assert.equal(D.point(.5,.1,c,0).p,1);
assert.equal(D.point(.7,.3,c,90).p,1);
assert.equal(D.point(.5,.3,c,135).p,5);
const grid=D.grid(hk);
const items=D.features(hk,{elements:[
  {tags:{waterway:'river'},geometry:[grid.points[0],grid.points[6]]},
  {tags:{building:'yes'},geometry:[grid.points[23],grid.points[22]]},
  {tags:{natural:'peak'},...grid.points[38]}]});
assert.equal(items.length,3);
assert.equal(items[0].kind,'building');
assert.ok(Math.abs(items[0].dist-100)<1);
assert.ok(Math.abs(items[2].dist-300)<1);
const land=D.terrain(south,grid.points.map((p,i)=>i),items);
assert.equal(land.centre,24);assert.ok(land.front>land.back);
assert.equal(D.terrain(south,[],[]).front,null);
console.log('Passed apparent solar rollover, 216 flying charts, plan rotation and local terrain.');
