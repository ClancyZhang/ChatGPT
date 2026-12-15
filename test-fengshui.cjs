// Run with Node 18+. No location service, network or device needed.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx=vm.createContext({console,Date,Astronomy:require('./vendor/astronomy.browser.min.js')});
for(const file of ['vendor/lunar','vendor/catalog','i18n','sky','pointing','traditions','fengshui']){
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
