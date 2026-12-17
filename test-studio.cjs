const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console,Date,Astronomy:require('./vendor/astronomy.browser.min.js'),Blob});
const run=source=>vm.runInContext(source,ctx);
for(const file of ['vendor/lunar','vendor/catalog','i18n','sky','pointing','traditions','fengshui','dwelling','decor','harmonies','report'])run(fs.readFileSync(__dirname+'/'+file+'.js','utf8'));
const stars=run('stars');
const copy=require('./standalone.cjs')(fs.readFileSync(__dirname+'/dist/StarAtlas.html','utf8'));
const catalog=copy.split('const stars = ')[1].split('const figures =')[0];
assert.equal(JSON.stringify(stars),vm.runInNewContext('const stars = '+catalog+';JSON.stringify(stars)'));
const {Harmony:H,Decor:D,Tradition:T,FengShui:F,AtlasPDF}=run('({Harmony,Decor,Tradition,FengShui,AtlasPDF})');
assert.equal(D.length,55);
assert.equal(new Set(D.map(d=>d.art)).size,D.length);
const home=F.analyze({date:'2026-12-15',offset:8,latitude:22.56,longitude:114.06,room:2,facing:180,period:9});
for(let i=0;i<60;i++){
  const b=T.birth('19'+(40+i)+'-'+String(1+i%12).padStart(2,'0')+'-13T18:00',8);
  const p=T.pillars(b),chart={b,p,female:!!(i%2)},m=H.pattern(p),cycles=H.cycles(chart);
  assert.ok(Math.abs(m.weights.reduce((a,b)=>a+b,0)-8)<1e-6);
  assert.ok(m.primary>=0&&m.primary<5);
  assert.equal(cycles.list.length,10);
  assert.ok(cycles.list.every(v=>v.pair.length===2&&v.to-v.from===9));
  const flip=H.cycles({...chart,female:!chart.female});
  assert.notEqual(flip.forward,cycles.forward);
  assert.notEqual(flip.list[0].pair,cycles.list[0].pair);
  for(let room=0;room<8;room++){
    const phase=i%5;
    const ds=H.design({home,chart,phase,room,safe:true,light:3});
    assert.ok(ds.picks.every(d=>d.phase===phase&&!d.fragile&&!d.plant));
    assert.ok(ds.picks.some(d=>!d.object));
    assert.equal(H.design({home,chart,room,free:true}).picks.length,1);
    const choices=H.design({home,chart,room,phase,light:1});
    assert.ok(choices.picks.every(d=>!d.plant&&d.id!==7));
  }
}
const tags=H.links(['甲子','己午','乙卯','庚酉'].map(pair=>({pair})));
assert.equal(tags.filter(v=>v.zh==='冲').length,2);
assert.equal(tags.filter(v=>v.zh==='天干合').length,2);
assert.equal(H.design({home,marks:[{type:3,p:5}],room:3}).pos,5);
assert.ok(H.design({room:1,phase:0,light:3}).picks.some(d=>d.plant));
assert.ok(H.design({room:1,phase:0,light:3,noPlant:true}).picks.every(d=>!d.plant));
(async()=>{
  const blob=AtlasPDF.assemble([new Blob([new Uint8Array([1,2,3,4])])],5,6);
  const s=await blob.text(),start=+s.split('startxref\n')[1].split('\n')[0];
  assert.equal(s.slice(start,start+4),'xref');
  for(const [i,x] of s.slice(start).split('\n').slice(3,8).entries()){
    assert.ok(s.slice(+x.slice(0,10)).startsWith((i+1)+' 0 obj'));
  }
  console.log('Passed 5044 stellar rows, 60 birth years, eight rooms, exclusions, cycles and PDF byte offsets.');
})().catch(e=>{console.error(e);process.exitCode=1});
