// Run with Node.js 18 or newer. No network or package installation is required.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ctx = vm.createContext({
  Astronomy: require('./vendor/astronomy.browser.min.js'),
  assert, console, Date, URL
});
for (const file of ['vendor/catalog.js','i18n.js','sky.js','guide.js','planner.js']) {
  vm.runInContext(fs.readFileSync(__dirname + '/' + file, 'utf8'), ctx);
}
vm.runInContext(`
assert.equal(catalog.length, 5044);
assert.equal(Object.keys(cn).length, 88);
assert.ok(xy({az:90,alt:0},100).x < 0);
assert.ok(xy({az:270,alt:0},100).x > 0);
assert.equal(compass(359.9),'北');
const utc = new Date('2026-12-14T13:00:00Z');
const beijing = new A.Observer(39.9042,116.4074,0);
const s = skyAt(utc,beijing);
sky=s;
const entries=guideObjects();
assert.equal(entries.length,65);
assert.equal(new Set(entries.map(o=>o.id)).size,65);
assert.equal(entries.filter(o=>archiveImages[o.id]).length,12);
assert.equal(Object.keys(notes).length,65);
for(const o of entries){
  assert.match(notes[o.id][0],/[一-龥]/);
  assert.ok(notes[o.id][1].length>40);
  assert.ok(photosFor(o.id).length);
  for(const photo of photosFor(o.id)){
    assert.ok(photo.credit && photo.source.startsWith('https://'));
    const url=new URL(photo.url);
    assert.equal(url.protocol,'https:');
    if(photo.survey){
      const [id,ra,dec]=stars.find(row=>row[0]===o.id);
      assert.equal(url.searchParams.get('hips'),'CDS/P/DSS2/color');
      assert.equal(url.searchParams.get('format'),'jpg');
      assert.ok(Math.abs(Number(url.searchParams.get('ra'))-((ra+360)%360))<1e-4);
      assert.ok(Math.abs(Number(url.searchParams.get('dec'))-dec)<1e-4);
    }
    assert.ok(photoLabel(o.id,photo));
  }
  for(const lang of ['en','zh']){
    language=lang;
    assert.doesNotMatch(objectGroup(o),/undefined/);
    assert.ok(tr(...notes[o.id]));
  }
}
assert.ok(!notes[catalog.find(o=>!names[o.id]).id]);
assert.ok(s.lit > .24 && s.lit < .26);
assert.ok(s.planets[0].alt > 4 && s.planets[0].alt < 5);
assert.ok(s.planets.at(-1).alt < -45);
assert.ok(catalog.every(o=>Number.isFinite(o.alt) && o.az>=0 && o.az<360));
assert.ok(Math.abs(catalog.find(o=>o.id===11767).alt-beijing.latitude)<1);
// Cross-check the custom star projection with the library's vector transform.
for(const o of catalog.filter((o,i)=>i%97===0)){
  const v=new A.Vector(...o.vector,A.MakeTime(utc));
  const p=A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(utc,beijing),v));
  assert.ok(Math.abs(p.lon-o.az)<1e-6 && Math.abs(p.lat-o.alt)<1e-6);
}
skyAt(utc,new A.Observer(-33.87,151.21,0));
assert.ok(catalog.find(o=>o.id===11767).alt<0);
assert.equal(A.SearchRiseSet('Sun',new A.Observer(89,0,0),1,new Date('2026-06-21T00:00:00Z'),1),null);
const noon=Date.parse('2026-12-15T04:00:00Z');
const plan=nightPlan(noon,beijing);
const night=intervals(plan,false),clear=intervals(plan,true);
assert.equal(night.length,1);
assert.equal(clear.length,1);
assert.ok(night[0].start<clear[0].start&&clear[0].end===night[0].end);
assert.ok(clear[0].start<noon+12*3600000&&clear[0].end>noon+12*3600000);
for(const event of [night[0].start,night[0].end]){
  const t=new Date(event),eq=A.Equator('Sun',t,beijing,true,true);
  assert.ok(Math.abs(A.Horizon(t,beijing,eq.ra,eq.dec).altitude+18)<0.01);
}
const arctic=new A.Observer(89,0,0);
assert.equal(intervals(nightPlan(Date.parse('2026-06-21T12:00Z'),arctic),false).length,0);
const polar=intervals(nightPlan(Date.parse('2026-12-21T12:00Z'),arctic),false);
assert.equal(polar[0].end-polar[0].start,86400000);
assert.equal(intervals([{start:0,end:4,dark:true,down:true},{start:4,end:6,dark:true,down:false},{start:6,end:8,dark:true,down:true}],true).length,2);
console.log('Night planner passed crossing, midnight and polar tests.');
language='en';
assert.equal(compass(90),'E');
assert.equal(phaseName(180),'Full Moon');
assert.equal(skyCondition(-15),'Astronomical twilight');
assert.equal(catalog.find(o=>o.id===11767).name,'Polaris');
assert.equal(skyAt(utc,beijing).planets[0].name,'Moon');
assert.ok(patterns.every(f=>f.name && !/[一-龥]/.test(f.name)));
assert.ok(Object.keys(names).every(id=>starsEn[id]));
language='zh';
assert.equal(phaseName(180),'满月');
assert.equal(catalog.find(o=>o.id===11767).name,'北极星');
console.log('Projection, positions, Moon phase, and polar daylight checks passed. Verified 65 bilingual entries and photo routing.');
`,ctx);
