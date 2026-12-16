const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console,Date,Astronomy:require('./vendor/astronomy.browser.min.js'),Blob,TextEncoder,TextDecoder,
  atob,btoa,structuredClone,crypto:require('node:crypto').webcrypto});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['vendor/lunar','vendor/catalog','vendor/changes','i18n','sky','pointing','traditions','fengshui','dwelling','decor','harmonies','cycles','vault'])run(fs.readFileSync(__dirname+'/'+f+'.js','utf8'));
const {Cycles:C,Tradition:T,Vault:V}=run('({Cycles,Tradition,Vault})');
const l=T.lunar(Date.UTC(2026,11,15,12));
const palaces=new Set();
for(let i=0;i<64;i++){
  const c=T.readLines(Array.from({length:6},(_,j)=>i>>j&1?7:8));
  const v=C.six(c,l);
  assert.equal(v.lines.filter(k=>k.role==='世').length,1);
  assert.equal(v.lines.filter(k=>k.role==='应').length,1);
  assert.equal(v.lines.filter(k=>k.kin).length,6);
  palaces.add(v.palace+v.step);
  if(i===63)assert.equal(v.lines.map(k=>k.text.slice(0,2)).join(' '),'甲子 甲寅 甲辰 壬午 壬申 壬戌');
}
assert.equal(palaces.size,64);
const terms=new Set();
for(let i=0;i<370;i+=2){
  const b=C.board(T.lunar(Date.UTC(2026,0,i+1,i%24)));
  terms.add(b.term);
  assert.equal(new Set(b.ren.gods).size,12);
  assert.equal(b.ren.chain.length,3);
  assert.ok(b.ren.chain.every(s=>T.zhi.includes(s[0])&&!s.includes('undefined')));
  assert.ok(b.ren.method);
  for(const k of ['star','god','gate','p'])assert.equal(new Set(b.cells.map(v=>v[k])).size,8);
  assert.ok(b.start>=1&&b.start<=9&&b.lessons.length===4&&b.jiang);
}
assert.equal(terms.size,24);
for(let i=0;i<60;i++){
  for(const hour of [0,22,23]){
    const wall=Date.UTC(2026,0,1+i,hour,20);
    const chart=T.birth(T.stamp(wall),8);
    for(const rule of [0,1]){
      const columns=T.pillars(chart,rule),board=C.board(chart.local,rule);
      assert.equal(board.day,columns[2].pair);
      assert.equal(board.hour,columns[3].pair);
      assert.equal(new Set(board.ren.gods).size,12);
    }
  }
}
const cast=T.readLines([7,7,7,7,7,7]);
const spring=T.birth('2026-02-03T20:00',-8);
assert.notEqual(spring.local.getMonthInGanZhiExact(),spring.china.getMonthInGanZhiExact());
assert.notDeepEqual(C.six(cast,spring.local,spring.china).lines[0].signs,C.six(cast,spring.local).lines[0].signs);
const late=T.birth('2000-08-16T23:30',8);
assert.notEqual(T.pillars(late,1)[2].pair,T.pillars(late)[2].pair);
assert.equal(T.pillars(late,1)[2].pair,T.pillars(T.birth('2000-08-17T00:30',8))[2].pair);
(async()=>{
  const password='example-only-2026';
  const d={name:'test',focus:0,kind:0,chart:{date:'2000-01-01T08:00',offset:8,town:'test',female:true,year:2026,month:1},
    settings:{room:-1,person:0,pin:'',rooms:{},phase:-1,light:0,safe:0,free:0,noPlant:0},
    home:{room:1,period:9,siteName:'北京',latitude:39,longitude:116,offset:8,windowAz:90,facing:180,date:'2026-12-01'},
    family:{members:[],plan:new Blob(['sample'],{type:'image/png'}),geometry:{aspect:1,north:0,c:{x:.5,y:.5},marks:[]}}};
  const box=await V.seal(d,password);
  assert.doesNotMatch(JSON.stringify(box),/2000-01-01|北京/);
  const r=await V.open(JSON.parse(JSON.stringify(box)),password);
  assert.equal(await r.family.plan.text(),'sample');
  assert.equal(r.chart.date,d.chart.date);
  await assert.rejects(V.open(box,'wrong-password'));
  await assert.rejects(V.open({...box,cipher:box.cipher.slice(4)},password));
  await assert.rejects(V.seal(d,'short'));
  console.log('Passed all 64 Na Jia assignments, 24 terms, encrypted archive round-trip, wrong password and integrity checks.');
})().catch(e=>{console.error(e);process.exitCode=1});
