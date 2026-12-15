// Run with Node 18+. Check the same bundled code that runs offline.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx=vm.createContext({console,assert,Date,Astronomy:require('./vendor/astronomy.browser.min.js')});
for(const file of ['vendor/lunar','vendor/asterisms','vendor/changes','vendor/catalog','i18n','sky','ancient','traditions','readings']){
  vm.runInContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),ctx);
}
vm.runInContext(`
const T=Tradition,R=Readings;
assert.equal(oldFigures.length,312);
assert.equal(R.hex.length,64);
assert.equal(R.xiu.length,28);
assert.equal(Object.keys(traditionalNames).length,1271);
for(const [i,v] of T.reference.entries()){
  assert.equal(traditionalNames[v.id],T.mansions[i]+'宿一');
  assert.ok(oldFigures.some(f=>f.zh===T.mansions[i]+'宿'));
}
for(const f of oldFigures)for(const path of f.paths)for(const xyz of path)assert.ok(Math.abs(Math.hypot(...xyz)-1)<1e-8);
const before=T.birth('2024-02-04T16:26',8),after=T.birth('2024-02-04T16:28',8);
const bz=b=>T.pillars(b).map(p=>p.pair).join(' ');
assert.equal(bz(before),'癸卯 乙丑 戊戌 庚申');
assert.equal(bz(after),'甲辰 丙寅 戊戌 庚申');
assert.equal(bz(T.birth('2024-02-10T12:00',8)),'甲辰 丙寅 甲辰 庚午');
assert.equal(T.birth('2024-02-04T17:28',9).epoch,after.epoch);
assert.equal(bz(T.birth('2024-02-04T08:28',0)).slice(0,5),'甲辰 丙寅');
assert.equal(T.birth('2023-04-06T12:00',8).local.getMonth(),-2);
assert.throws(()=>T.birth('2025-02-29T07:00',8));
assert.throws(()=>T.birth('2000-12-31T00:00',15));
assert.equal(bz(T.birth('2024-02-10T23:59',8)).slice(-5),'甲辰 甲子');
assert.equal(bz(T.birth('2024-02-11T00:00',8)).slice(-5),'乙巳 丙子');
// Published iztro fixture: 2000-08-16, 寅 hour, female.
const z=T.ziwei(T.birth('2000-08-16T04:00',8).local,'F',2026,1);
assert.equal(T.zhi[z.soul],'午');assert.equal(T.zhi[z.body],'戌');
assert.equal(z.bureau,3);assert.equal(z.step,-1);
assert.equal(z.palaces[z.soul].main[0],'紫微');
assert.equal(z.palaces.flatMap(p=>p.main).length,14);
assert.equal(z.palaces.flatMap(p=>p.minor).length,14);
assert.equal(z.changes.join(''),'太阳武曲太阴天同');
for(let i=0;i<60;i++){
  const d=T.lunar(Date.UTC(1951+i,i%12,i%27+1,(i*7)%24));
  const a=T.ziwei(d,'M',2026,i%12+1);
  assert.ok(a.bureau>=2&&a.bureau<=6);
  assert.equal(new Set(a.palaces.map(p=>p.start)).size,12);
  assert.ok(a.changes.every(name=>a.palaces.some(p=>p.main.includes(name)||p.minor.includes(name))));
}
const v=T.luminaries(Date.parse('2026-12-14T03:28Z'));
assert.equal(v.length,11);assert.ok(Math.abs(v[0].lon-262.14)<.02);
assert.ok(Math.abs(T.mod(v[7].lon-v[8].lon,360)-180)<.00001);
assert.ok(v.every(x=>x.index>=0&&x.index<28&&x.deg>=0&&x.deg<40));
for(const date of ['1054-07-10T04:20Z','1604-10-17T18:40Z']){
  const sky=skyAt(new Date(date),new A.Observer(39,116,0));
  assert.ok(sky.planets.every(p=>Number.isFinite(p.alt)&&Number.isFinite(p.az)));
}
assert.equal(T.byTime(T.birth('2026-03-20T14:00',8).local).original,29);
assert.equal(T.plum(1,1).original,0);
assert.equal(T.plum(8,8).original,1);
assert.equal(T.readLines([9,9,9,9,9,9]).changed,1);
const seen=new Set();
for(let i=0;i<64;i++){
  const base=Array.from({length:6},(_,j)=>i&(1<<j)?7:8);
  const k=T.readLines(base).original;
  seen.add(k);assert.equal(classicChanges[k][3].length,6);assert.equal(classicChanges[k][5].length,6);
  for(let j=0;j<6;j++){
    const rows=base.slice();rows[j]=rows[j]===7?9:6;
    const cast=T.readLines(rows);
    assert.equal(cast.original,k);assert.equal(cast.moves[0],j);
    const changed=base.slice();changed[j]=15-changed[j];
    assert.equal(cast.changed,T.readLines(changed).original);
  }
}
assert.equal(seen.size,64);
console.log('Passed 28 anchors, 312 figures, lunar dates, solar boundaries, four pillars, Zi Wei, luminaries, historic skies, 64 figures and 384 line changes.');
`,ctx);
