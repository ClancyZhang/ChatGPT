// Run with Node.js 18 or newer. No network or package installation is required.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ctx = vm.createContext({
  Astronomy: require('./vendor/astronomy.browser.min.js'),
  assert, console, Date
});
for (const file of ['vendor/catalog.js','i18n.js','sky.js']) {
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
console.log('Projection, positions, Moon phase, and polar daylight checks passed.');
`,ctx);
