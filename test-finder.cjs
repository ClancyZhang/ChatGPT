// Standalone deterministic simulation. No physical device or camera required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=require('./standalone.cjs')(fs.readFileSync(__dirname+'/dist/StarAtlas.html','utf8'));
const timers=new Map(),frames=new Map(),els={};
let key=0,now=0;
function target(){
  const events={};
  return {
    addEventListener(name,fn){(events[name]??=new Set()).add(fn)},
    removeEventListener(name,fn){events[name]?.delete(fn)},
    emit(name,e){events[name]?.forEach(fn=>fn(e))}
  };
}
const gradient={addColorStop(){}};
const canvas=new Proxy({
  createRadialGradient:()=>gradient,createImageData:()=>({data:{set(){}}}),
  measureText:t=>({width:t.length*14})
},{get:(c,k)=>c[k]||(()=>{})});
function element(){
  return {...target(),children:[],dataset:{},style:{setProperty(){}},checked:true,
    clientWidth:390,clientHeight:750,width:80,height:80,
    classList:{toggle(){},contains(){return false}},
    getContext:()=>canvas,reportValidity:()=>true,scrollIntoView(){},setAttribute(k,v){this[k]=v},append(b){this.children.push(b)},
    replaceChildren(){this.children=[]},querySelector:()=>element(),click(){this.onclick?.()},
    showModal(){this.open=true},close(){this.open=false;this.onclose?.();this.emit('close')},
    getBoundingClientRect:()=>({top:0,left:0,width:390,height:750}),focus(){},async play(){}
  };
}
for(const [,id] of html.matchAll(/ id="([^"]+)"/g))els[id]=element();
els.coords.elements={lat:{},lon:{},zone:{}};
const doc={...target(),documentElement:{},getElementById:id=>els[id],querySelectorAll:()=>[],createElement:element};
const ctx=vm.createContext({...target(),document:doc,console,navigator:{},isSecureContext:true,
  performance:{now:()=>now+=100},DeviceOrientationEvent:{},screen:{orientation:{angle:0}},
  setTimeout(fn,ms){timers.set(++key,{fn,ms});return key},clearTimeout:k=>timers.delete(k),
  requestAnimationFrame(fn){frames.set(++key,fn);return key},cancelAnimationFrame:k=>frames.delete(k),
  setInterval(){},clearInterval(){},ResizeObserver:class{observe(){}}
});
ctx.window=ctx;
const run=js=>vm.runInContext(js,ctx);
for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))run(js);
function flush(){for(const [id,fn] of frames){frames.delete(id);fn()}}
function timeout(ms){for(const [id,t] of timers)if(t.ms===ms){timers.delete(id);t.fn()}}
const next=()=>new Promise(resolve=>setImmediate(resolve));
// The standalone build must boot all bilingual tools with valid bundled data.
assert.equal(run('Object.keys(W23.hooks).length'),16);
assert.equal(run('data23.exo.length'),158);
assert.ok(run('data23.sat.length===10 && data23.sat.every(([id,,a,b])=>Passages.tle(id,a,b).id===id)'));
assert.equal(run('W23.audit({w:300,h:200,z:250,clear:50,items:[[0,0,0,90,90,200],[3,80,0,100,60,70]]}).bad.size'),2);
assert.ok(run('W23.audit(W23.arrange({w:400,h:350,z:250,clear:50,items:[[0,0,0,90,90,200],[3,80,0,100,60,70]]})).bad.size===0'));
const P=run('Pointing'),close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);
const north=P.pose(0,90,0);
close(north.alt,0);close(north.az,0);
close(P.heading(P.pose(270,0,0)),90);
close(P.heading(P.pose(0,0,0,90)),90);
close(P.heading(P.pose(0,0,0,270)),270);
close(P.pose(270,120,0).alt,30);
close(P.pose(270,120,0,90,12).az,102);
close(P.guide(P.pose(359,90,0),{az:359,alt:20}).turn,-2);
close(P.guide(north,{az:0,alt:0}).separation,0);
close(P.project(north,P.direction(45,0),100).x,100);
close(P.project(north,P.direction(0,45),100).y,-100);
close(P.project(P.pose(0,90,0,90),P.direction(45,0),100).y,-100);
assert.equal(P.project(north,P.direction(180,0),100),null);
close(P.focal(400,800,90,600,800),400);
assert.equal(P.sensor({alpha:null,beta:null,gamma:null}),null);
assert.equal(P.sensor({beta:70,gamma:0,webkitCompassHeading:45}).alpha,-45);
const signal=(alpha,beta=90,absolute=true)=>ctx.emit(absolute?'deviceorientationabsolute':'deviceorientation',{alpha,beta,gamma:0,absolute});
(async()=>{
  // Drive the actual chart handlers and check rendered hit coordinates too.
  const chart=els.sky;
  let large=false,scroll=0;
  doc.body={classList:{contains:name=>name==='big'&&large,toggle(){}}};
  ctx.scrollBy=(_,dy)=>scroll+=dy;
  chart.setPointerCapture=()=>{};
  const pointer=(type,x,y,pointerType='mouse',pointerId=1,button=0)=>{
    chart['on'+type]({type,clientX:x,clientY:y,pointerType,pointerId,button});
  };
  const drag=(dx,dy,type='mouse',end='pointerup')=>{
    pointer('pointerdown',195,381,type);
    pointer('pointermove',195+dx,381+dy,type);
    pointer(end,195+dx,381+dy,type);flush();
  };
  const original=run('hits.find(h=>!h.o.vector&&!h.o.kind) || hits[0]');
  drag(62,-35);
  close(run('panX'),62);close(run('panY'),-35);close(run('zoom'),1);
  const moved=run('hits').find(h=>h.o.id===original.o.id);
  close(moved.x-original.x,62);close(moved.y-original.y,-35);
  assert.equal(run('selected'),null);
  drag(1200,900,'mouse','lostpointercapture');
  close(run('Math.hypot(panX,panY)'),160);
  assert.equal(run('pointers.size'),0);
  els.reset.click();
  pointer('pointerdown',195,381);pointer('pointermove',895,381);
  pointer('pointermove',885,381);pointer('pointerup',885,381);flush();
  close(run('panX'),150);
  els.reset.click();
  pointer('pointerdown',195,381);pointer('pointerup',220,390);flush();
  close(run('panX'),25);close(run('panY'),9);assert.equal(run('selected'),null);
  els.reset.click();
  ctx.innerWidth=390;
  drag(10,30,'touch');close(scroll,-30);close(run('panY'),0);
  large=true;
  drag(33,-25,'touch');close(run('panX'),33);close(run('panY'),-25);
  large=false;
  const wheel={clientX:255,clientY:401,deltaY:-100,preventDefault(){this.handled=true}};
  chart.onwheel(wheel);flush();assert.ok(!wheel.handled);close(run('zoom'),1);
  ctx.innerWidth=1280;
  chart.onwheel(wheel);flush();assert.ok(wheel.handled);
  const scale=run('zoom');assert.ok(scale>1);
  close((60-run('panX'))/scale,60-33);close((20-run('panY'))/scale,20+25);
  ctx.innerWidth=390;
  drag(12,16,'touch','pointercancel');close(scroll,-30);
  assert.equal(run('selected'),null);
  els.reset.click();
  pointer('pointerdown',145,381,'touch');pointer('pointerdown',245,381,'touch',2);
  pointer('pointermove',295,381,'touch',2);pointer('pointerup',295,381,'touch',2);
  pointer('pointerup',145,381,'touch');flush();
  close(run('zoom'),1.5);assert.equal(run('selected'),null);
  els.reset.click();
  const star=run('hits.find(h=>h.o.vector&&h.o.mag<2&&h.o.alt>15)');
  pointer('pointerdown',star.x-2,star.y);pointer('pointermove',star.x,star.y);
  pointer('pointerup',star.x,star.y);flush();
  assert.equal(run('selected'),star.o.id);
  const stamp=run('instant');
  els.followTime.click();drag(10,5);
  assert.equal(run('trackingTime'),false);assert.equal(run('instant'),stamp);
  assert.equal(run('selected'),star.o.id);
  els.followTime.click();els.reset.click();flush();
  close(run('panX'),0);close(run('panY'),0);assert.equal(run('trackingTime'),false);
  els.closeInfo.click();
  console.log('Passed 1× drag, hit testing, bounds, touch scroll, pinch, wheel anchor and tracking release.');
  els.followHeading.click();await next();signal(270,0);flush();
  close(run('mapHeading'),90);close(run('xy({az:90,alt:0},100).y'),-100);
  close(run('xy({az:180,alt:0},100).x'),-100);
  signal(1,0);timeout(110);flush();close(run('mapHeading'),359);
  signal(359,0);timeout(110);flush();close(run('mapHeading'),1);
  els.northAlign.click();flush();close(run('mapHeading'),0);
  els.followHeading.click();flush();close(run('mapHeading'),0);
  els.followHeading.click();await next();signal(260,0,false);timeout(650);flush();
  assert.equal(run('followSky.aligned'),false);
  els.northAlign.click();signal(250,0,false);flush();close(run('mapHeading'),10);
  els.followHeading.click();flush();
  // The home view follows the back of the device in three dimensions.
  run('zoom=2;panX=10;panY=12');
  els.followHeading.click();await next();signal(270,90);flush();
  close(run('motionPose.az'),90);close(run('motionPose.alt'),0);
  drag(50,70);close(run('panX'),0);close(run('panY'),0);
  assert.match(els.headingLabel.textContent,/东 90°/);
  close(run('zoom'),1);
  const horizon=run('motionMap.horizon(motionPose,200,195,375)');
  assert.equal(horizon.edge.length,2);
  for(const [,y] of horizon.edge)close(y,0);
  signal(270,130);flush();close(run('motionPose.alt'),40);
  els.holdMotion.click();signal(0,-135);flush();
  close(run('motionPose.az'),90);close(run('motionPose.alt'),40);
  els.holdMotion.click();flush();
  close(run('motionPose.az'),180);close(run('motionPose.alt'),45);
  signal(0,180);flush();close(run('motionPose.alt'),90);
  signal(0,0);flush();assert.equal(run('hits.length'),0);
  assert.match(els.motionTarget.textContent,/地平线下/);
  const bright=run('catalog.find(s=>s.alt>12&&s.alt<80&&names[s.id]&&s.mag<2.7)');
  assert.ok(bright);
  signal(360-bright.az,90+bright.alt);flush();
  const center=run('hits.find(h=>h.o.id==='+bright.id+')');
  close(center.x,195);close(center.y,375);
  ctx.screen.orientation.angle=90;ctx.emit('orientationchange');flush();
  close(run('motionPose.az'),bright.az);close(run('motionPose.alt'),bright.alt);
  assert.equal(els.motionTarget.disabled,false);
  els.motionTarget.click();flush();assert.equal(run('selected'),bright.id);
  els.closeInfo.click();ctx.screen.orientation.angle=0;
  doc.hidden=true;doc.emit('visibilitychange');doc.hidden=false;flush();
  assert.equal(run('motionPose'),null);assert.equal(els.holdMotion.hidden,true);
  close(run('zoom'),2);close(run('panX'),10);close(run('panY'),12);
  els.reset.click();
  ctx.DeviceOrientationEvent.requestPermission=async()=>'denied';
  els.followHeading.click();await next();flush();
  assert.equal(run('motionPose'),null);assert.equal(els.followHeading['aria-pressed'],'false');
  delete ctx.DeviceOrientationEvent.requestPermission;
  els.finderBtn.click();flush();
  assert.equal(run('follow'),true);assert.equal(els.finder.open,true);
  run("setPlace('北京',cities['北京'])");
  els.findSearch.click();els.query.value='Polaris';els.query.oninput();els.results.children[0].click();flush();
  assert.equal(els.aimName.textContent,'北极星');
  els.motionMode.click();await next();signal(90,90,false);timeout(650);flush();
  assert.equal(els.tuning.hidden,false);els.setNorth.click();flush();assert.match(els.bearing.textContent,/北 0°/);
  signal(70,110,false);flush();assert.match(els.bearing.textContent,/20°.*20°/);
  els.setReference.click();flush();assert.match(els.bearing.textContent,/北 /);
  els.manualMode.click();flush();
  ctx.DeviceOrientationEvent.requestPermission=async()=>'denied';
  els.motionMode.click();await next();flush();assert.equal(els.manualMode['aria-pressed'],'true');
  ctx.DeviceOrientationEvent.requestPermission=async()=>'granted';
  els.motionMode.click();await next();timeout(4500);flush();
  assert.equal(els.manualMode['aria-pressed'],'true');
  let stopped=0;
  const track={...target(),stop:()=>stopped++},media={getTracks:()=>[track],getVideoTracks:()=>[track]};
  ctx.navigator.mediaDevices={async getUserMedia(opts){
    assert.equal(opts.audio,false);assert.equal(opts.video.facingMode.exact,'environment');return media;
  }};
  els.arMode.click();await next();signal(0);await next();flush();assert.equal(els.camera.srcObject,media);
  // A digital zoom must change the video and projection by the same factor.
  const originalProject=P.project;
  let focal;
  P.project=(frame,v,f)=>{focal=f;return originalProject(frame,v,f)};
  els.findReset.click();flush();const baseFocal=focal;
  els.findPlus.click();flush();
  assert.equal(els.camera.style.transform,'scale(1.45)');close(focal/baseFocal,1.45);
  els.findReset.click();flush();close(focal,baseFocal);
  P.project=originalProject;
  doc.hidden=true;doc.emit('visibilitychange');flush();assert.equal(stopped,1);assert.equal(els.camera.srcObject,null);
  doc.hidden=false;
  let release;
  ctx.navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>release=resolve);
  els.arMode.click();await next();signal(0);els.finder.close();release(media);await next();flush();
  assert.equal(stopped,2);assert.equal(els.camera.srcObject,null);
  els.finderBtn.click();ctx.navigator.mediaDevices.getUserMedia=async()=>{throw Error('denied')};
  els.arMode.click();await next();signal(0);await next();flush();assert.equal(els.motionMode['aria-pressed'],'true');
  run("finderTarget('Sun')");flush();assert.match(els.directions.textContent,/请勿/);els.finder.close();
  assert.equal(run("matchingObjects('创世之柱')[0].id"),'M16');
  assert.equal(run("matchingObjects('Pillars of Creation')[0].kind"),'nebula');
  assert.equal(run("Cosmos.objects.filter(o=>/^M[0-9]+$/.test(o.id)).length"),110);
  run("select(Cosmos.get('M16'))");els.entryBtn.click();
  assert.match(els.guideNote.textContent,/尘埃/);
  assert.equal(els.orbitView.hidden,true);
  els.guideDialog.close();els.closeInfo.click();
  els.travelBtn.click();const before=run('instant');
  els.travelBack.click();close(run('instant'),before-3600000);
  els.followHeading.click();await next();signal(270,110);flush();
  close(run('instant'),before-3600000);close(run('motionPose.alt'),20);
  els.travelAhead.click();close(run('instant'),before);els.travelClose.click();
  run("select(catalog.find(o=>o.id===32349))");els.skyRoute.click();flush();
  assert.equal(els.routeBadge.hidden,false);
  els.routeBadge.click();els.followHeading.click();els.live.click();flush();
  assert.ok(run('Passages.records.every(o=>!Passages.sat(o,o.epoch+4*86400000))'));
  {
    const api=run('Passages'),h=3600000;
    // Fixed historical fixture keeps this test non-vacuous after orbit refreshes.
    const old=['25544','ISS','1 25544U 98067A   26351.19178611  .00004312  00000+0  83758-4 0  9995',
      '2 25544  51.6312 114.3483 0006960 137.4510 222.7020 15.49904956600122'];
    const orbit=api.tle(old[0],...old.slice(-2));
    const rows=api.passes(orbit,Date.parse('2026-12-17T13:00Z'),Date.parse('2026-12-19T13:00Z'));
    assert.ok(rows.length&&rows.every(p=>p.peak.alt>=10));
    const peak=rows[0].peak;
    run('zoom=6;panX=-500;panY=300');
    els.followHeading.click();await next();signal(270,110);flush();
    assert.ok(run('motionPose'));
    api.showExtra(orbit,'ISS',peak);flush();
    assert.equal(run('motionPose'),null);close(run('instant'),peak.t);close(run('zoom'),6);
    ctx.passPeak=peak;
    close(run('panX+xy(passPeak,chartRadius($("sky"))).x'),0);
    close(run('panY+xy(passPeak,chartRadius($("sky"))).y'),0);
    els.travelClose.click();els.reset.click();els.live.click();flush();
    assert.match(api.validity(orbit,orbit.epoch+25*h),/部分/);
    run("setLanguage('en',false)");
    assert.doesNotMatch(api.validity(orbit,orbit.epoch+24*h),/Partial/);
    assert.match(api.validity(orbit,orbit.epoch+25*h),/Partial/);
    assert.match(api.validity(orbit,orbit.epoch+73*h),/Expired/);
    assert.equal(api.coverage(orbit,orbit.epoch+24*h).label,'Full 48 h');
    assert.equal(api.coverage(orbit,orbit.epoch+25.5*h).label,'46 h 30 min');
    assert.equal(api.coverage(orbit,orbit.epoch+72*h-1).label,'<1 min');
    assert.ok(api.coverage(orbit,orbit.epoch+72*h+1).expired);
    assert.match(api.validity({epoch:Date.UTC(2026,11,31)},Date.UTC(2026,11,31)),/2027-01/);
    assert.equal(new Set(api.targets().map(row=>row[0])).size,12);
    run("setLanguage('zh',false)");
    const sat=run('data23.sat[0]'),track=api.tle(sat[0],...sat.slice(-2));
    const storage=new Map([['atlas23.tle',JSON.stringify({[sat[0]]:['bad','bad']})],
      ['atlas23.comets','[null,{"data":[]}]'],['star-atlas.tle.23',JSON.stringify({25544:old.slice(-2)})]]);
    ctx.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
    assert.equal(api.cometUpdates().length,0);
    assert.ok(require('./sky-feed.json').comets.every(api.validComet));
    close(api.bestOrbit(sat).epoch,track.epoch);
    assert.ok(api.records[0].epoch>orbit.epoch);
    run('const clockBeforeOrbitTest=Date.now;Date.now=()=>dataTime');
    ctx.dataTime=track.epoch+2*h;
    let calls=0;
    ctx.fetch=async(url,opts)=>{
      calls++;assert.ok(url.endsWith('?CATNR='+sat[0]+'&FORMAT=TLE'));
      assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');
      return {status:200,text:async()=>sat.slice(-2).join('\n')};
    };
    assert.equal(await api.refreshOrbit(sat,{}),'saved');
    assert.equal(await api.refreshOrbit(sat,{}),'cached');assert.equal(calls,1);
    ctx.dataTime+=2*h;
    ctx.localStorage.setItem=()=>{throw Error('quota')};
    assert.equal(await api.refreshOrbit(sat,{}),'session');assert.equal(calls,2);
    ctx.dataTime+=2*h;
    ctx.fetch=async()=>{throw Error('offline')};
    await assert.rejects(api.refreshOrbit(sat,{}),/offline/);
    close(api.bestOrbit(sat).epoch,track.epoch);
    run('Date.now=clockBeforeOrbitTest');delete ctx.fetch;delete ctx.localStorage;
    console.log('Passed pass centering, partial coverage, cache recovery, throttling, quota and offline checks.');
  }
  {
    const feed=require('./sky-feed.json'),api=run('Passages');
    ctx.feedTime=Date.parse(feed.epoch)+3600000;
    run('Date.now=()=>feedTime');
    assert.ok(api.validSnapshot(feed));
    assert.equal(JSON.stringify(run('bundledSky.cad')),JSON.stringify(feed.cad));
    assert.equal(run('bundledSky.epoch'),feed.epoch);
    feed.comets.forEach((o,i)=>assert.equal(JSON.stringify(run('cometSamples')[i].data.slice(-201)),JSON.stringify(o.data)));
    const cache=new Map([['atlas23.cad','{}'],['atlas23.skyFeed','{bad']]);
    const writes=[];
    ctx.localStorage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>{writes.push(k);cache.set(k,v)}};
    ctx.AbortSignal=AbortSignal;
    for(const id of ['sat23','pass23','showPass','satUpdate','pull23','satRow0','satRow1','satRow2','satRow3','satRow4'])els[id]=element();
    els.sat23.value='0';
    const pull=async data=>{
      ctx.fetch=async()=>({ok:true,json:async()=>data});
      await els.pull23.onclick({target:els.pull23});
    };
    run("W23.open('small')");
    const all=api.targets(),initialTime=ctx.feedTime;
    ctx.AbortController=AbortController;
    els.sat23.options=all.map(()=>element());
    ctx.feedTime=api.bestOrbit(all[10]).epoch+3600000;
    els.sat23.value='10';els.sat23.onchange();
    assert.match(els.sat23.options[10].textContent,/国际空间站.*完整/);
    let signal,finish;
    ctx.fetch=(url,options)=>new Promise(resolve=>{
      assert.match(url,/CATNR=25544/);
      signal=options.signal;
      finish=()=>resolve({status:200,text:async()=>all[10].slice(-2).join('\n')});
    });
    const pending=els.satUpdate.onclick();
    els.sat23.value='11';els.sat23.onchange();
    assert.ok(signal.aborted);assert.equal(els.satUpdate.disabled,false);
    finish();await pending;
    assert.deepEqual(writes,[]);assert.equal(els.msg23.textContent,'');
    ctx.fetch=async url=>{assert.match(url,/CATNR=48274/);return {status:503}};
    await els.satUpdate.onclick();assert.match(els.msg23.textContent,/天宫空间站.*HTTP 503.*保留/);
    assert.match(els.msg23.textContent,/15 分钟/);
    assert.equal(writes.pop(),'star-atlas.gp-pause');
    let attempts=0;
    ctx.fetch=async()=>{attempts++;throw Error('offline')};
    ctx.feedTime+=14*60000;
    await assert.rejects(api.refreshOrbit(all[10],{}),/Paused/);
    assert.equal(attempts,0);
    ctx.feedTime+=60000;
    await assert.rejects(api.refreshOrbit(all[10],{}),/offline/);
    assert.equal(attempts,1);
    ctx.feedTime=api.bestOrbit(all[11]).epoch+72*3600000-5000;
    els.sat23.onchange();
    assert.match(els.sat23.options[11].textContent,/不足 1 分钟/);
    ctx.feedTime+=6000;doc.hidden=false;doc.emit('visibilitychange');
    assert.match(els.sat23.options[11].textContent,/已过期/);
    ctx.feedTime+=10*86400000;
    doc.hidden=false;doc.emit('visibilitychange');
    assert.match(els.pass23.innerHTML,/过期 12/);
    assert.doesNotMatch(els.pass23.innerHTML,/satRow|无合适过境/);
    ctx.feedTime=initialTime;els.sat23.value='0';els.sat23.onchange();
    ctx.fetch=(url,options)=>new Promise(resolve=>{signal=options.signal;finish=()=>resolve({status:503})});
    const closing=els.satUpdate.onclick();
    els.work23.close();assert.ok(signal.aborted);finish();await closing;
    assert.equal(writes.pop(),'star-atlas.gp-pause');
    delete ctx.AbortController;
    run("W23.open('small')");
    const sample={...feed,cad:[['TEST',feed.cad[0][1],100000,3,'2_09:08']]};
    await pull(sample);
    assert.deepEqual(writes,['atlas23.skyFeed']);
    assert.match(els.desk23.innerHTML,/TDB · TEST/);
    assert.match(els.desk23.innerHTML,/2 天 9 小时 8 分钟/);
    const saved=cache.get('atlas23.skyFeed');
    for(const bad of [{...feed,cad:{}},{...feed,cad:[null]},{...feed,comets:feed.comets.slice(1)}]){
      await pull(bad);assert.match(els.msg23.textContent,/失败/);
      assert.equal(cache.get('atlas23.skyFeed'),saved);
    }
    run("setLanguage('en',false);W23.open('small')");
    assert.match(els.desk23.innerHTML,/2 d 9 h 8 min/);
    ctx.localStorage.setItem=()=>{throw Error('quota')};
    await pull(feed);assert.match(els.msg23.textContent,/Could not save/);
    assert.equal(cache.get('atlas23.skyFeed'),saved);
    assert.equal(api.snapshot().cad[0][0],'TEST');
    els.work23.close();run("setLanguage('zh',false);Date.now=clockBeforeOrbitTest");
    delete ctx.localStorage;delete ctx.fetch;delete ctx.AbortSignal;
    console.log('Passed atomic snapshot, corrupt cache, TDB, uncertainty, quota and offline feed parity checks.');
  }
  {
    for(const id of ['solarFetch','solarNow','ov23','kp23','flare23','oval23','aur23'])els[id]=element();
    ctx.AbortController=AbortController;
    ctx.solarClock=Date.parse('2026-12-31T00:40Z');
    run("Date.now=()=>solarClock;setPlace('test',[60.1,-0.2,5.75]);W23.open('polar')");
    const grid=Array.from({length:360*181},(_,i)=>[Math.floor(i/181),i%181-90,0]);
    grid[359*181+150][2]=93; // neighbour across Greenwich must not replace the nearest cell
    const data=[[{time_tag:'2026-12-30T21:00:00',Kp:0}],
      [{time_tag:'2026-12-31T00:35:00Z',max_class:'C1.0',max_time:'2026-12-30T23:51:00Z'}],
      {'Observation Time':'2026-12-31T00:32:00Z','Forecast Time':'2026-12-31T01:17:00Z',coordinates:grid}];
    let requests=0;
    ctx.fetch=async(url,opts)=>{
      assert.match(url,/^https:\/\/services\.swpc\.noaa\.gov\/[a-z0-9_/.-]+$/);
      assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');
      const result=data[requests++%3];return {ok:true,json:async()=>result};
    };
    await els.solarFetch.onclick();
    assert.match(els.kp23.textContent,/Kp 0 · 2026-12-31 02:45 UTC\+5:45/);
    assert.match(els.flare23.textContent,/C1.0 · 2026-12-31 05:36/);
    assert.match(els.oval23.innerHTML,/预报 2026-12-31 07:02/);
    assert.match(els.oval23.innerHTML,/最近网格模型值 0\/100.*太阳高度/);
    ctx.solarClock=Date.parse('2026-12-31T01:17Z');doc.hidden=false;doc.emit('visibilitychange');
    assert.match(els.oval23.textContent,/已过期/);assert.match(els.flare23.textContent,/已过期/);
    assert.match(els.kp23.textContent,/Kp 0/);assert.equal(requests,3);
    run("setLanguage('en',false);W23.open('polar')");
    ctx.solarClock=Date.parse('2026-12-31T00:40Z');
    for(const bad of [null,grid[1],[0,-90,101],[0,-90,null]]){
      grid[0]=bad;els.oval23.textContent='';await els.solarFetch.onclick();
      assert.match(els.oval23.textContent,/Missing or invalid/);
      assert.match(els.kp23.textContent,/Kp 0/);
    }
    grid[0]=[0,-90,0];data[2]['Forecast Time']='2026-02-30T00:00:00Z';
    await els.solarFetch.onclick();assert.match(els.oval23.textContent,/invalid/);
    ctx.fetch=async()=>{throw Error('offline')};
    await els.solarFetch.onclick();
    assert.match(els.kp23.textContent,/Retry online/);assert.equal(els.solarFetch.disabled,false);
    let signal;
    ctx.fetch=(url,opts)=>new Promise((resolve,reject)=>{
      signal=opts.signal;signal.addEventListener('abort',()=>reject(Error('abort')));
    });
    const pending=els.solarFetch.onclick();els.work23.close();assert.ok(signal.aborted);await pending;
    run("setPlace('北京',cities['北京']);setLanguage('zh',false);Date.now=clockBeforeOrbitTest");
    delete ctx.AbortController;delete ctx.fetch;delete ctx.solarClock;
    console.log('Passed SWPC UTC, nearest zero, invalid grids, partial outages, resume, expiry and cancellation.');
  }
  {
    // Check the actual offline transfer panel with no network, database or AbortSignal.
    const password='synthetic sample',app=run('W23'),album=run('Album');
    const originalAccess=album.access,originalProfiles=ctx.profileRecords23;
    const originalCrypto=ctx.crypto;
    Object.assign(ctx,{crypto:require('node:crypto').webcrypto,Blob,TextEncoder,TextDecoder,btoa,atob});
    const controls=['export23','verify23','import23','push23','pullCloud'].map(id=>els[id]=element());
    els.desk23.querySelectorAll=()=>controls;
    for(const id of ['file23','secret23','verifyResult23'])els[id]=element();
    album.access=async()=>[{key:1,title:'M42',note:'sample',when:'2026-12-22',photo:new Blob(['sample'],{type:'image/png'})}];
    ctx.profileRecords23=async()=>[];
    // Without storage the archive must ask before exporting a partial list.
    ctx.localStorage={getItem:()=>null};
    let warnings=0;
    ctx.confirm=()=>{warnings++;return false};
    await assert.rejects(app.pack(password),/Incomplete watchlist/);
    ctx.confirm=()=>{warnings++;return true};
    const backup=await app.pack(password);
    assert.equal(warnings,2);
    ctx.localStorage.getItem=k=>k==='atlas23.rooms'?'{broken':null;
    ctx.confirm=()=>false;
    await assert.rejects(app.pack(password),/partial/);
    ctx.confirm=()=>true;
    const recovery=await app.pack(password);
    delete ctx.localStorage;
    let calls=0;
    ctx.fetch=ctx.confirm=album.access=ctx.profileRecords23=()=>{calls++;throw Error('unexpected access')};
    const verify=async(files,pass=password)=>{
      els.file23.files=files;els.file23.onchange();els.secret23.value=pass;
      await els.verify23.onclick();
      assert.equal(els.secret23.value,'');assert.equal(els.file23.disabled,false);
      assert.ok(controls.every(b=>!b.disabled));
      return els.verifyResult23.textContent;
    };
    run("W23.open('backup')");
    assert.match(els.desk23.innerHTML,/仅验证备份/);
    assert.match(await verify([backup]),/未导入.*1 \/ 1 \/ 0 \/ 0/);
    assert.match(await verify([recovery]),/不完整.*房间方案/);
    assert.match(await verify([]),/先选择/);
    assert.match(await verify([{name:'StarAtlas-Full-99-1-of-2.atlas'}]),/全部分卷/);
    run("setLanguage('en',false);W23.open('backup')");
    assert.match(els.desk23.innerHTML,/Verify only/);
    assert.match(await verify([backup]),/Nothing imported.*Favourites unverified/);
    assert.match(await verify([recovery]),/Partial backup.*Room plans/);
    assert.match(await verify([backup],password+'!'),/Check password/);
    assert.match(await verify([backup.slice(0,-1)]),/Check password/);
    assert.equal(calls,0);
    els.work23.close();run("setLanguage('zh',false)");
    album.access=originalAccess;ctx.profileRecords23=originalProfiles;ctx.crypto=originalCrypto;
    delete ctx.confirm;delete ctx.fetch;
    console.log('Verified local-only bilingual archive checks without merge or network.');
  }
  {
    const album=run('Album'),access=album.access,save=ctx.saveAtlasFile,original=run('instant'),live=run('follow');
    const entries=[
      {title:'M42 猎户座大星云',id:'M42',time:Date.parse('2026-12-31T18:20Z'),zone:5.75,when:'2027-01-01 00:05',lat:0,lon:0,note:'sample A'},
      {title:'M42 Orion Nebula',id:'M42',when:'2027-02-02 23:58',lat:5,note:'sample B'},
      {title:'M42',when:'2027-02-02 22:58',lat:2,lon:201,note:'sample C'},
      {title:'M87*',when:'2026-12-31 22:58',time:Date.parse('2027-01-01T02:28Z'),zone:-3.5},
      {title:'M31',when:'2026-12-30 23:59'},
      {title:'<img>',when:'2027-02-30 19:00',note:'legacy'}
    ];
    for(const id of ['yearLog','monthLog','logPeriod','annualLog','challenge23','vault23','annualTxt','footprints',...Array.from({length:110},(_,i)=>'goalM'+(i+1))])els[id]=element();
    const snapshot=JSON.stringify(entries);
    album.access=async(store,method)=>{assert.equal(store,'log');assert.equal(method,'getAll');return entries.slice()};
    let text,name;
    ctx.saveAtlasFile=async(blob,n)=>{name=n;text=await blob.text()};
    els.yearLog.value=els.monthLog.value='0';
    run("change(fromLocal('2027-01-01T12:00'));W23.open('logs')");await next();
    assert.match(els.annualLog.innerHTML,/记录 4 · 观测日期数 2 · 目标 2 · 地点 1/);
    assert.match(els.annualLog.innerHTML,/&lt;img&gt;/);
    assert.match(els.challenge23.innerHTML,/2 \/ 110/);
    assert.doesNotMatch(els.challenge23.innerHTML,/✓ M87/);
    await els.annualTxt.onclick();assert.match(text,/legacy/);assert.match(text,/sample A/);
    els.monthLog.value='2';els.monthLog.onchange();await els.annualTxt.onclick();
    assert.equal(name,'StarAtlas-2027-02-Month.txt');
    assert.match(text,/记录 2 · 观测日期数 1 · 目标 1 · 地点 0/);
    assert.match(text,/sample B/);assert.match(text,/sample C/);assert.doesNotMatch(text,/sample A|legacy/);
    els.yearLog.value='1';els.monthLog.value='0';
    run("setLanguage('en',false);W23.open('logs')");await next();await els.annualTxt.onclick();
    assert.equal(name,'StarAtlas-2026-Year.txt');assert.match(text,/Logs 2 · Days 2 · Objects 2/);
    assert.match(text,/M87\*/);assert.doesNotMatch(text,/sample/);
    ctx.saveAtlasFile=async()=>{throw Error('cancel')};await els.annualTxt.onclick();assert.equal(els.msg23.textContent,'Export failed');
    album.access=async()=>[];els.yearLog.value='0';run("W23.open('logs')");await next();
    assert.ok(els.monthLog.disabled);assert.match(els.annualLog.innerHTML,/No logs this year/);
    assert.equal(JSON.stringify(entries),snapshot);
    els.work23.close();album.access=access;ctx.saveAtlasFile=save;run("setLanguage('zh',false);change("+original+","+live+")");
    console.log('Passed local observation dates, monthly exports, bilingual targets, missing sites and M87* distinction.');
  }
  close(run("Passages.comet(cometSamples[0],Date.parse('2026-12-17T00:00Z')).ra"),337.33971);
  assert.equal(run('Passages.comet(cometSamples[0],0)'),undefined);
  assert.equal(run('Outlook.parse({time:[0],cloud_cover:[null],precipitation_probability:[50]}).size'),0);
  assert.ok(run("matchingObjects('m42',true).some(o=>o.id==='M42')"));
  assert.equal(run("matchingObjects('m4 extra',true).length"),0);
  assert.equal(run("Outlook.parse({time:[0],cloud_cover:[44],precipitation_probability:[10],relative_humidity_2m:['bad'],wind_speed_10m:[-1]}).get(0).wind"),undefined);
  assert.equal(run("Outlook.parse({time:[0],cloud_cover:[44],precipitation_probability:[10],relative_humidity_2m:['bad']}).get(0).humidity"),undefined);
  assert.ok(run(`(()=>{const saved=zone;try{
    zone=5.75;
    const noon=fromLocal('2026-12-18T12:00'),span=W23.nightSpan({start:noon+11*hr,end:noon+13*hr},noon);
    if(zoneName()!=='UTC+5:45'||!span.includes('120')||!/次日|[+]1d/.test(span))return false;
    zone=-3.5;return zoneName()==='UTC-3:30';
  }finally{zone=saved}})()`));
  const sampleTime=Date.parse('2026-12-17T04:00Z');
  ctx.slots=run('Outlook.sample('+sampleTime+',obs)');
  assert.ok(run('Outlook.rank(slots,1,null,0).length===3'));
  assert.equal(run('Outlook.rank(slots,1,new Map(slots.map(s=>[Math.floor(s.time/hr)*hr,{cloud:99,rain:0}])),0).length'),0);
  console.log('Passed AR zoom, home navigation, deep sky, time travel, orbital bounds and weather filters.');
  assert.ok(run("Cosmos.objects.every(o=>Number.isFinite(o.alt+o.az+o.mag)&&photosFor(o.id).length>0)"));
  assert.equal(run("new Set(Cosmos.objects.map(o=>o.id)).size"),119);
  assert.ok(run("Depth.visible(4).length>1000"));
  assert.ok(run("Depth.field(12).length>Depth.field(2).length && Depth.field(1,Depth.visible(4)[0].id).length===1"));
  assert.ok(run("Math.abs(Pointing.delta(HomeCheck.stats([359,0,1]).mean,0))<.01"));
  assert.ok(run("HomeCheck.stats([6,7,9]).split"));
  assert.ok(run("Events.calendar('2027-02').some(e=>e.title.includes('月食'))"));
  assert.ok(run("Events.ics(Events.calendar('2027-08')).includes('英仙座流星雨')"));
  assert.ok(run("Tour.jovian(instant).every((v,i)=>Math.abs(Math.hypot(...v)-[0,422000,671000,1070000,1883000][i])<42000)"));
  assert.ok(run("Math.abs(Math.hypot(...Tour.solar('Earth',instant))-1)<.02"));
  assert.ok(run("[catalog[0],Cosmos.get('M1'),{id:'Sun'}].every(o=>{const t=Events.transit(o,instant);return t>=instant&&t<=instant+24*hr&&Math.abs(Math.sin(Events.position(o,t).az*rad))<.001})"));
  els.travelBtn.click();els.travelAhead.click();const planned=run('instant');
  run('select(catalog[0])');els.skyRoute.click();await next();signal(270,120);flush();
  assert.equal(run('instant'),planned);els.routeBadge.click();els.followHeading.click();els.live.click();flush();
  console.log('Passed 2.0 catalog, transit, eclipse, shower, compass, orbit and time retention checks.');
  const dateList=run("Events.calendar('2027-08')");
  assert.ok(dateList.some(e=>e.type==='shower'));
  assert.ok(dateList.every(e=>['moon','shower','eclipse','pair','planets','opp'].includes(e.type)));
  assert.ok(!run("Events.ics(Events.calendar('2027-08'),0)").includes('VALARM'));
  const file=run("Events.ics([{time:Date.now()+hr,type:'watch',id:'M16',title:'a,b;\\\\c',detail:'星'.repeat(90)}],15)");
  assert.ok(file.includes('TRIGGER:-PT15M')&&file.includes('SUMMARY:a\\,b\\;\\\\c'));
  assert.ok(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
  const block=run("Events.bestBlock([20,60,80,25,40,55,70,50].map((alt,time)=>({alt,time,visible:time!==2,sun:time===7?0:-15})),20,-12)");
  assert.deepEqual([block.start,block.end,block.peak.time],[3,6,6]);
  assert.equal(run("Events.bestBlock([{alt:70,visible:true,sun:0}],20,-12)"),undefined);
  assert.equal(run("Inspector.resolve('M16').id"),'M16');
  assert.equal(run("Inspector.resolve('32349').id"),32349);
  ctx.indexedDB=require('./tests/watchlist-db.cjs')();
  ctx.localStorage={getItem:()=>null,setItem(){}};
  assert.ok(await run('Inspector.refresh()'));
  run("select(Cosmos.get('M16'))");await els.quickSave.onclick();
  assert.ok(run("Inspector.entries().some(o=>o.id==='M16')"));
  els.entryBtn.click();await els.likeStar.onclick();
  assert.ok(!run("Inspector.has('M16')"));els.guideDialog.close();
  delete ctx.indexedDB;delete ctx.localStorage;
  els.next.click();const plannedTime=run('instant');
  els.navigateBtn.click();assert.ok(run('follow'));els.finder.close();flush();
  assert.equal(run('instant'),plannedTime);assert.ok(!run('follow'));
  ctx.DeviceOrientationEvent.requestPermission=async()=>'denied';
  els.skyRoute.click();await next();flush();
  assert.equal(run('selected'),'M16');delete ctx.DeviceOrientationEvent.requestPermission;
  els.live.click();els.closeInfo.click();
  assert.ok(run("(()=>{const v={date:'2026-06-21',latitude:39.9,longitude:116.4,offset:8,windowAz:90};const path=FengShui.sunPath(v);return path.length===144&&FengShui.sunlight(v,path).minutes>0&&FengShui.sunlight({...v,obstruction:90},path).minutes===0})()"));
  console.log('Passed 2.1 calendar, watch windows, shared favourites and clock recovery.');
  assert.ok(run("Cosmos.objects.filter(o=>o.record?.length===2).length===110&&Cosmos.objects.filter(o=>o.feature).length===9"));
  assert.ok(run("Object.values(satellites22).flat().length===15 && masers.length===168 && Object.keys(planetMaps).length===10"));
  assert.ok(run("starCodes(32349).join(' ').includes('HD 48915')"));
  assert.ok(run("HeritageSky.sectors(new Date()).length===28&&halleySeries.every(([date])=>Math.abs(Math.hypot(...HeritageSky.comet(Date.parse(date)))-1)<1e-6)"));
  assert.ok(run("Events.calendar('2020-12').some(e=>e.type==='planets'&&e.id==='Saturn'&&new Date(e.time).getUTCDate()===21)"));
  assert.ok(run("(()=>{Events.recordRidge(350,20);Events.recordRidge(10,40);const mid=Events.obstruction(0);Events.resetRidge();return mid===30&&Events.obstruction(0)===0})()"));
  assert.ok(run("(()=>{const rows=[[1,0,0],[0,1,0],[0,0,1]].map(raw=>({raw,sky:[raw[2],raw[0],raw[1]]}));const fit=Alignment.solve(rows);return fit.rms<.001&&!Alignment.solve([rows[0],rows[0]])&&!Alignment.solve([...rows,{raw:[0,1,0],sky:[1,0,0]}])})()"));
  console.log('Passed 2.2 data, conjunction, sector, interpolation and rigid calibration tests.');
  // Exercise the offline interface in both locales without saving private data.
  ctx.scrollTo=()=>{};
  els.culture.querySelectorAll=els.dock.querySelectorAll=()=>[];
  const visit=page=>els.dock.onclick({target:{closest:()=>({dataset:{page}})}});
  const act=act=>els.culture.onclick({target:{closest:()=>({dataset:{act}})}});
  const submit=id=>els.culture.onsubmit({preventDefault(){},target:{id}});
  const input=values=>{for(const [id,value] of Object.entries(values))els[id]={...element(),value}};
  {
    const key='star-atlas.journal.v1',original=ctx.localStorage,save=ctx.saveAtlasFile,confirm=ctx.confirm;
    let raw=null,exported='',writes=0,grant;
    ctx.localStorage={getItem:k=>k===key?raw:null,setItem(k,v){if(k===key){writes++;raw=v}}};
    ctx.confirm=()=>true;
    input({skyNote:'alpha',journalMsg:'',trialText:'trial',trialMsg:'',actual:'preserve',trendDay:'2027-01-02',outcome:'0',trendView:''});
    els.trendDay.validity={valid:true};els.outcome.selectedOptions=[{textContent:'Pending'}];els.trendView.innerText='review';
    visit('stars');assert.doesNotMatch(els.culture.innerHTML,/id="logText"/);
    ctx.AbortController=AbortController;
    ctx.navigator.locks={request:(name,opts,fn)=>{
      assert.equal(name,'star-atlas.journal');
      return new Promise(resolve=>{grant=()=>resolve(fn())});
    }};
    const pending=act('observe');
    const prior={title:'other page',body:'beta'};
    raw=JSON.stringify([prior]);grant();await pending;
    assert.equal(JSON.parse(raw)[1].body,'beta');assert.match(JSON.parse(raw)[0].body,/alpha/);
    delete ctx.navigator.locks;
    visit('library');
    raw=JSON.stringify([prior,...JSON.parse(raw)]);
    const newer=raw;await act('remove:0');assert.equal(raw,newer);assert.match(els.journalMsg.textContent,/未删除/);
    await act('remove:0');assert.equal(JSON.parse(raw).length,2);
    await act('logTrial');assert.equal(JSON.parse(raw)[0].body,'trial');
    visit('library');
    ctx.saveAtlasFile=async blob=>{exported=await blob.text()};
    ctx.confirm=()=>false;await act('exportNotes');assert.equal(exported,'');
    ctx.confirm=()=>true;await act('exportNotes');assert.match(exported,/alpha/);assert.match(exported,/beta/);
    const before=writes;
    for(const broken of ['{bad','{}',JSON.stringify([prior,null])]){
      raw=broken;visit('library');assert.match(els.culture.innerHTML,/暂停写入/);
      await act('observe');assert.equal(raw,broken);
    }
    raw='[]';run("setLanguage('en',false)");visit('timeline');
    const priorMarkup=els.culture.innerHTML;
    ctx.localStorage.setItem=()=>{throw Error('quota')};
    els.culture.innerHTML=priorMarkup+'<!--draft-->';
    await act('saveFact');assert.match(els.journalMsg.textContent,/Write failed/);
    assert.match(els.culture.innerHTML,/draft/);assert.equal(writes,before);
    ctx.localStorage=original;ctx.confirm=confirm;ctx.saveAtlasFile=save;
    run("setLanguage('zh',false)");
    console.log('Passed local journal lock, stale delete, corrupt storage, confirmed export and draft recovery.');
  }
  for(const page of ['settings','photo','today','timeline','searchAll']){
    visit(page);assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined|Invalid Date/);
  }
  for(const value of ['天狼','木','乾']){
    els.culture.oninput({target:{id:'globalQuery',value}});
    assert.doesNotMatch(els.foundAll.innerHTML,/undefined/);
  }
  visit('photo');
  const fixture=require('./tests/starvision-fixtures.cjs');
  const sample=fixture.render({stars:fixture.realCatalog().filter(s=>s.mag<=3.5&&s.v[2]>.14)}).image;
  input({photoAz:'131',photoAlt:'44',photoRoll:'0',photoFov:'68',photoTime:'2026-12-15T22:00'});
  els.nightPhoto.files=[{type:'image/png',size:100000}];els.photoCanvas.isConnected=true;
  const prevURL=ctx.URL,prevImage=ctx.Image;
  ctx.URL={createObjectURL:()=>'',revokeObjectURL(){}};
  ctx.Image=class{async decode(){this.naturalWidth=sample.width;this.naturalHeight=sample.height}};
  canvas.getImageData=()=>sample;
  submit('photoForm');await next();
  assert.match(els.photoStatus.textContent,/RMS/);
  assert.match(els.photoList.innerHTML,/HIP/);
  assert.doesNotMatch(els.photoList.innerHTML,/undefined|NaN/);
  input({pairMode:'1',anchor1:'参宿七',anchor2:'HIP 37279'});
  els.photoCanvas.marks=[{x:317,y:223},{x:67,y:294}];
  submit('photoForm');await next();
  assert.match(els.photoStatus.textContent,/视场 68/);
  els.anchor2.value='24436';submit('photoForm');await next();
  assert.match(els.photoStatus.textContent,/未能确认/);assert.equal(els.photoList.innerHTML,'');
  delete canvas.getImageData;ctx.URL=prevURL;ctx.Image=prevImage;
  visit('chart');
  input({lunarYear:2024,lunarMonth:0,lunarDay:0,leap:0,born:'',hour:'12:00',birthCity:0,town:'',offsetBirth:0,birthLongitude:0});
  act('toCivil');assert.equal(els.born.value,'2024-02-10');
  els.born.value='1990-07-01';act('fillCity');assert.equal(+els.offsetBirth.value,9);
  input({dayRule:'0'});
  visit('stars');assert.match(els.culture.innerHTML,/心宿/);
  for(let i=0;i<32;i++){act('choose:'+i);assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/)}
  act('both');flush();assert.equal(run('charts().length'),run('oldFigures.length+patterns.length'));
  act('ancient');flush();assert.equal(run('eastern'),true);
  assert.equal(run("matchingObjects('角宿一')[0].id"),65474);
  visit('home');
  input({monthlyLight:0,lightMsg:0,saveLight:0,winB:0,shadeA:0,shadeB:0,housePeriod:'9',planNorth:0,planTool:0,homeAz:'',windowAz:'270',sunDay:'2026-12-15',roomType:'2',sensorNote:'',luopan:''});
  act('measure');await next();signal(270,0,false);timeout(650);
  assert.match(els.sensorNote.textContent,/无绝对方向/);
  act('measure');await next();signal(270,80);
  assert.match(els.sensorNote.textContent,/平放/);
  act('measure');await next();signal(180,0);
  assert.equal(els.homeAz.value,180);
  assert.match(els.luopan.innerHTML,/坐子向午/);
  ctx.navigator.mediaDevices.getUserMedia=async()=>media;
  act('roomAR');await next();signal(120,90,false);timeout(650);flush();
  assert.match(els.arRead.textContent,/正北/);
  els.arNorth.click();signal(30,90,false);assert.match(els.arRead.textContent,/东 90/);
  els.arTake.click();close(els.homeAz.value,90);assert.equal(stopped,3);assert.equal(els.roomVideo.srcObject,null);
  act('roomAR');await next();signal(180);doc.hidden=true;doc.emit('visibilitychange');doc.hidden=false;
  assert.equal(stopped,4);assert.equal(els.roomAR.open,false);
  act('turn:180');
  submit('homeForm');assert.match(els.culture.innerHTML,/书房窗向 西 270°/);
  assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/);
  assert.match(els.culture.innerHTML,/玄空飞星/);
  act('pal:5');assert.match(els.flying.innerHTML,/中宫/);
  input({mName:'<test>',mDate:'1999-11-01',mTime:'14:23',mLon:'114',mZone:8,mSex:1,mRoom:2});
  els.memberForm.reset=()=>{};submit('memberForm');
  assert.match(els.extras.innerHTML,/&lt;test&gt;/);
  let released=0;
  ctx.URL={createObjectURL:()=> 'blob:local',revokeObjectURL:()=>released++};
  ctx.Image=class {set src(url){this.naturalWidth=600;this.naturalHeight=400;this.onload()}};
  els.floorFile.onchange({target:{files:[{type:'image/png',size:12}]}});
  els.floorLayer.onclick({clientX:195,clientY:130});
  els.floorLayer.onclick({clientX:195,clientY:40});
  els.floorLayer.onclick({clientX:275,clientY:130});
  assert.match(els.extras.innerHTML,/大门.*东/);
  els.relinkFile.onchange({target:{files:[{type:'image/png',size:12}]}});
  assert.match(els.extras.innerHTML,/大门.*东/);
  act('removeImage');assert.equal(released,2);
  input({mapHost:0,heightC:13,landDist:78,landAz:2,landKind:1,...Object.fromEntries(Array.from({length:8},(_,i)=>['height'+i*45,i+1]))});
  submit('manualLand');assert.match(els.extras.innerHTML,/宅心 13 m/);
  assert.match(els.extras.innerHTML,/78 m · 东/);
  ctx.AbortController=AbortController;let calls=[];
  ctx.fetch=async url=>{calls.push(url);return {ok:true,json:async()=>url.includes('meteo')?{elevation:Array(49).fill(5)}:{elements:[]}}};
  act('fetchLand');await next();assert.equal(calls.length,2);
  assert.match(els.extras.innerHTML,/宅心 5 m/);assert.doesNotMatch(calls.join(''),/test|1999/);
  assert.match(calls[1],/overpass.private.coffee/);
  const example={features:[{properties:{natural:'peak'},geometry:{type:'Point',coordinates:[116.408,39.904]}}]};
  await els.landFile.onchange({target:{files:[{size:200,text:async()=>JSON.stringify(example)}]}});
  assert.match(els.extras.innerHTML,/本地导入地物/);assert.equal(calls.length,2);
  visit('chart');
  input({birthLongitude:'114.06',born:'2000-08-16',hour:'04:00',offsetBirth:'8',flowYear:'2026',flowMonth:'1',sex:'1',focus:'0',town:'<input>',question:'<img>',num1:1,num2:1});
  submit('birthForm');assert.match(els.culture.innerHTML,/合参/);
  assert.match(run('window.profileSummary()'),/八字.*紫微/);
  assert.doesNotMatch(run('window.profileSummary()'),/undefined|NaN/);
  assert.ok(els.culture.innerHTML.includes('&lt;input&gt;'));
  assert.match(els.culture.innerHTML,/真太阳时校正/);
  assert.match(els.culture.innerHTML,/四柱与月令/);
  assert.match(els.culture.innerHTML,/家庭合参/);
  for(const id of ['purple','seven','eight','summary']){
    act('pane:'+id);assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/);
  }
  assert.match(els.culture.innerHTML,/坐子向午/);
  act('pane:eight');
  assert.match(els.culture.innerHTML,/八字大运/);
  assert.match(els.culture.innerHTML,/喜用与调候/);
  visit('layout');assert.match(els.culture.innerHTML,/我的方案/);
  assert.match(els.culture.innerHTML,/如何取舍/);
  assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/);
  const opt=(id,value)=>els.culture.onchange({target:{id:'opt_'+id,value,closest:()=>({})}});
  opt('room','2');opt('light','3');opt('room','3');
  visit('layout');assert.match(els.culture.innerHTML,/id="opt_light"><option value="0" selected/);
  opt('room','2');visit('layout');assert.match(els.culture.innerHTML,/value="3" selected>明亮散射光/);
  act('layoutTab:1');assert.match(els.culture.innerHTML,/文昌塔/);
  for(let i=0;i<55;i++){
    act('piece:'+i);
    assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/);
  }
  let saved;
  ctx.confirm=()=>true;
  const watchDB=require('./tests/watchlist-db.cjs')();
  ctx.indexedDB={open(name){
    if(name==='star-atlas.watch.v3')return watchDB.open();
    const request={result:{transaction(){
      const tx={objectStore(){return {
        add(item){saved=structuredClone({...item,id:1});return {result:1}},
        get(){return {result:structuredClone(saved)}},
        getAll(){return {result:saved?[structuredClone(saved)]:[]}},
        delete(){saved=null;return {}}
      }}};
      setImmediate(()=>tx.oncomplete());return tx;
    }}};
    setImmediate(()=>request.onsuccess());return request;
  }};
  const settle=async()=>{for(let i=0;i<7;i++)await next()};
  for(const key of ['daily','pairs','hours','timing','assistant','timeline','today']){
    visit(key);assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/);
  }
  visit('layout');act('layoutTab:2');assert.match(els.culture.innerHTML,/三维试摆/);
  act('layoutTab:0');
  visit('mine');assert.match(els.culture.innerHTML,/下载 PDF/);
  await settle();assert.equal(saved,undefined);
  input({profileName:'<mock>',profileType:'3'});
  submit('profileForm');await settle();
  assert.equal(saved.kind,3);assert.equal(saved.family.plan,null);
  assert.equal(saved.chart.date,'2000-08-16T04:00');assert.equal(saved.home.facing,180);
  assert.match(els.savedProfiles.innerHTML,/&lt;mock&gt;/);
  visit('home');assert.match(els.culture.innerHTML,/紫微田宅宫/);
  assert.match(els.culture.innerHTML,/西四命/);
  assert.match(els.culture.innerHTML,/书房 · 官禄/);
  run("setPlace('深圳',cities['深圳'])");
  assert.match(els.culture.innerHTML,/地点已切换/);
  visit('layout');assert.match(els.culture.innerHTML,/住宅结果仍使用/);visit('home');
  submit('homeForm');assert.doesNotMatch(els.extras.innerHTML,/&lt;test&gt;/);assert.match(els.culture.innerHTML,/深圳 · UTC/);
  visit('oracle');act('style:2');submit('askForm');
  assert.match(els.culture.innerHTML,/乾为天/);
  assert.ok(els.culture.innerHTML.includes('&lt;img&gt;'));
  assert.match(els.culture.innerHTML,/坐子向午/);
  act('slip');assert.match(els.culture.innerHTML,/星签/);
  visit('library');assert.match(els.culture.innerHTML,/黄历/);
  act('replay:0');flush();assert.equal(els.date.textContent,'1054.07.10');
  run("setLanguage('en',false)");
  for(const key of ['today','photo','timeline','searchAll','settings','oracle','stars','chart','library','mine','layout','daily','timing','assistant','pairs','hours','home']){
    visit(key);assert.doesNotMatch(els.culture.innerHTML,/NaN|undefined/);
  }
  assert.match(els.culture.innerHTML,/Personal Kua/);
  act('dropHome');visit('chart');assert.doesNotMatch(els.culture.innerHTML,/Back 子/);
  run("setPlace('深圳',cities['深圳'])");
  act('forget');assert.equal(run('site'),'北京');assert.equal(run('lon'),116.4074);
  visit('chart');assert.doesNotMatch(els.culture.innerHTML,/2000-08-16/);
  visit('mine');act('loadProfile:1');await settle();
  assert.match(els.culture.innerHTML,/My layout/i);
  visit('chart');assert.match(els.culture.innerHTML,/2000-08-16/);
  visit('home');assert.match(els.culture.innerHTML,/Back 子/);
  visit('home');act('removeMember:0');visit('layout');
  assert.match(els.culture.innerHTML,/value="3" selected>Bright indirect/);
  visit('chart');input({birthLongitude:'87.60',dayRule:'1'});submit('birthForm');visit('hours');
  const hourCheck=run("Tradition.pillars(Dwelling.birth('2000-08-16T04:00',8,87.60),1).map(v=>v.pair).join(' ')");
  assert.ok(els.culture.innerHTML.includes(hourCheck));
  visit('daily');
  const checkDate=v=>{els.culture.onchange({target:{id:'dailyDate',value:v,validity:{valid:true}}});return els.dayBody.innerHTML};
  assert.notEqual(checkDate('2026-04-01').split('Day stem ')[1]?.[0],checkDate('2026-04-02').split('Day stem ')[1]?.[0]);
  run("setPlace('自定义',[80,10,1])");
  assert.doesNotMatch(checkDate('2026-06-21'),/data-act="remind"/);
  visit('mine');act('eraseProfile:1');await settle();assert.equal(saved,null);
  {
    // Local fixtures only. A failed refresh must not make an overcast night look clear.
    ctx.AbortController=AbortController;
    for(const id of ['weekPick','weekList','weekStatus','weekExport','weekResult','weekDelay','weather23',...Array.from({length:7},(_,i)=>'night'+i)])els[id]=element();
    els.weekPick.value='0';
    run("Date.now=()=>Date.parse('2026-12-23T04:00Z');setPlace('北京',cities['北京']);change(Date.now());select(Cosmos.get('M42'));W23.open('week')");
    let requests=0;
    const api=run('Outlook'),hour=Date.parse('2026-12-23T15:00Z');
    const reply=(t,cloud)=>({ok:true,json:async()=>({hourly:{time:[t/1000],cloud_cover:[cloud],precipitation_probability:[0]}})});
    ctx.fetch=async(url,opts)=>{
      requests++;assert.ok(url.includes('latitude=39.9&longitude=116.4&'));
      assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');
      return reply(hour,98);
    };
    await els.weather23.onclick();
    assert.equal(api.at(hour).cloud,98);
    assert.match(els.weekList.innerHTML,/Partial forecast/);
    assert.match(els.weekList.innerHTML,/Cloud or rain excluded/);
    assert.match(els.weekStatus.textContent,/Cached until 2026-12-23 13:00/);
    els.work23.close();run("setLanguage('zh',false);planStart=instant;Outlook.show(planStart,obs)");
    ctx.fetch=async()=>{throw Error('offline')};
    els.planDialog.showModal();
    const refreshing=els.getClouds.onclick();
    els.planDialog.emit('close'); // queued close from an earlier opening
    await refreshing;
    assert.equal(els.getClouds.disabled,false);
    assert.match(els.weatherMsg.textContent,/沿用有效预报/);
    assert.equal(api.at(hour).cloud,98);
    for(const t of [hour+1,hour-31*86400000]){
      ctx.fetch=async()=>reply(t,0);await els.getClouds.onclick();
      assert.equal(api.at(hour).cloud,98);
    }
    els.planDialog.close();
    run("change(fromLocal('2030-01-01T18:00'));W23.open('week')");
    assert.equal(els.weather23.disabled,true);assert.match(els.weekStatus.textContent,/未发送坐标/);
    ctx.fetch=async()=>{requests++;return reply(hour,0)};
    await els.weather23.onclick();assert.equal(requests,1);
    run("change(Date.now());W23.open('week')");
    let resolve,signal;
    ctx.fetch=(_,opts)=>new Promise(done=>{resolve=done;signal=opts.signal});
    const pending=els.weather23.onclick();els.work23.close();assert.ok(signal.aborted);
    resolve(reply(hour,0));await pending;assert.equal(api.at(hour).cloud,98);
    run("setPlace('深圳',cities['深圳'])");assert.equal(api.at(hour),null);
    run("setPlace('北京',cities['北京']);W23.open('week');Date.now=()=>Date.parse('2026-12-23T05:00:01Z')");
    timeout(3600001);assert.equal(api.at(hour),null);
    assert.match(els.weekStatus.textContent,/预报已过期/);
    assert.doesNotMatch(els.weekList.innerHTML,/仅部分时段/);
    console.log('Passed forecast sharing, offline retention, wrong dates, cancellation, location and expiry.');
  }
  {
    els.work23.close();
    // IMO 2027 calendar: Jan 4 03:25 UTC, solar longitude 283.15° (J2000).
    run("setPlace('北京',cities['北京']);change(fromLocal('2026-12-30T20:00'))");
    const showers=m=>run("Events.calendar('"+m+"').filter(e=>e.type==='shower')");
    const jan=showers('2027-01');
    assert.equal(jan.length,1);
    assert.ok(Math.abs(jan[0].time-Date.parse('2027-01-04T03:25Z'))<5*60000);
    assert.equal(showers('2027-07').length,0);
    const aug=showers('2027-08');
    assert.equal(aug.length,2);
    assert.match(run('local('+aug[0].time+')'),/^2027-08-01T/);
    assert.match(run("Events.ics(Events.calendar('2027-08'))"),/DTSTART:20270731T19/);
    for(const id of ['duration23','shower23','trailNow','trailPeak','trailMax','peak23','streak23'])els[id]=element();
    els.shower23.value='0';els.duration23.value='90';
    run("W23.open('trails')");
    const peak=run('local('+jan[0].time+')').replace('T',' ');
    els.trailPeak.click();assert.ok(els.peak23.textContent.includes('图示 '+peak));
    els.trailMax.click();assert.match(els.peak23.textContent,/辐射点最高的时段/);
    assert.ok(!els.peak23.textContent.includes('图示 '+peak));
    run('Events.mask.fill(90)');els.trailMax.click();
    assert.match(els.peak23.textContent,/没有符合条件的采样/);
    run('Events.mask.fill(0)');els.trailNow.click();
    assert.match(els.peak23.textContent,/图示 2026-12-30 20:00/);els.work23.close();
    run("setPlace('test',[27,85,-7])");
    assert.equal(showers('2027-07')[0].time,aug[0].time);
    assert.equal(showers('2027-08').length,1);
    for(const type of ['shower','watch','moon']){
      const past=run("Events.ics([{time:Date.now()+min,type:'"+type+"',title:'test'}],15)");
      assert.match(past,/DTSTART/);assert.doesNotMatch(past,/VALARM/);
    }
    console.log('Passed J2000 shower peaks, local month, year rollover, night sampling, skyline and elapsed alarms.');
    // NASA eclipse catalogs: July 2000 had two solar eclipses. The Dec 2009
    // partial lunar eclipse peaks just after midnight at UTC+04:45.
    const eclipses=id=>run("Events.calendar('"+id+"').filter(e=>e.type==='eclipse')");
    assert.deepEqual(Array.from(eclipses('2000-07').filter(e=>e.id==='Sun'),e=>new Date(e.time).getUTCDate()),[1,31]);
    run("setPlace('test',[27,85,4.75])");
    assert.equal(eclipses('2009-12').filter(e=>e.id==='Moon').length,0);
    const moon=eclipses('2010-01').filter(e=>e.id==='Moon');
    assert.equal(moon.length,1);assert.equal(run('local('+moon[0].time+')'),'2010-01-01T00:07');
    run("change(fromLocal('2026-12-31T18:00'))");
    els.eventsBtn.click();els.nextMonth.click();els.watchTab.click();els.calTab.click();
    assert.equal(els.eventMonth.value,'2027-01');els.events.close();
    els.eventsBtn.click();assert.equal(els.eventMonth.value,'2026-12');els.events.close();
    let exported='',filename='';
    ctx.saveAtlasFile=async(blob,name)=>{exported=await blob.text();filename=name};
    ctx.Blob=Blob;
    run("setPlace('PRIVATE_SITE',[27.716,85.32,5.75]);select(Cosmos.get('M42'));W23.open('week')");
    els.weekDelay.value='1';await els.weekExport.onclick();
    assert.equal(filename,'StarAtlas-Week-2026-12-31.ics');
    const starts=[...exported.matchAll(/DTSTART:(\d{8}T\d{6}Z)/g)].map(m=>m[1]);
    assert.equal(new Set(starts).size,7);
    assert.equal(exported.split('TRIGGER:-PT15M').length,8);
    assert.doesNotMatch(exported,/PRIVATE_SITE|27\.716|85\.32|LOCATION:/);
    assert.match(exported,/UTC\+5:45/);
    for(const [i,start] of starts.entries()){
      const time=Date.parse(start.replace(/^(....)(..)(..)T(..)(..)(..)Z$/,'$1-$2-$3T$4:$5:$6Z'));
      assert.ok(els.weekList.innerHTML.includes('预览 '+run('local('+time+')').replace('T',' ')));
    }
    assert.doesNotMatch(run("Events.ics([{time:Date.now()+min,type:'week',title:'test'}],15)"),/VALARM/);
    els.weekDelay.value='0';await els.weekExport.onclick();assert.doesNotMatch(exported,/VALARM/);
    ctx.saveAtlasFile=async()=>{throw Error('cancel')};await els.weekExport.onclick();
    assert.match(els.weekResult.textContent,/未完成/);assert.equal(els.weekExport.disabled,false);
    run("setLanguage('en',false);change(fromLocal('2020-01-01T18:00'));W23.open('week')");
    assert.ok(els.weekExport.disabled);assert.match(els.weekExport.textContent,/No future/);
    console.log('Passed multiple eclipses, month retention and seven-night calendar export across New Year.');
  }
  {
    els.work23.close();
    const data=new Map(),key='atlas23.sites',read=()=>JSON.parse(data.get(key));
    const write=(k,v)=>data.set(k,v);
    ctx.localStorage={getItem:k=>data.get(k)??null,setItem:write};
    let success,fail;
    ctx.navigator.geolocation={getCurrentPosition:(ok,no)=>{success=ok;fail=no}};
    run("setLanguage('zh',false);setPlace('北京',cities['北京'])");
    els.locationBtn.click();els.geo.click();
    assert.equal(els.keepSite.disabled,true);
    const f=els.coords.elements;
    for(const [k,v] of Object.entries({lat:28,lon:86,zone:5.75})){
      f[k].valueAsNumber=v;f[k].value=String(v);
    }
    els.coords.emit('input');
    success({coords:{latitude:33,longitude:88}});fail();
    assert.equal(f.lat.value,'28');assert.equal(els.keepSite.disabled,false);
    assert.match(els.keepSite.textContent,/应用并保存/);assert.match(els.geoMsg.textContent,/手填/);
    ctx.prompt=()=>null;await els.keepSite.onclick();assert.equal(run('site'),'北京');assert.ok(!data.has(key));
    ctx.prompt=()=>'Alpha';await els.keepSite.onclick();
    assert.equal(run('zoneName()'),'UTC+5:45');assert.equal(read()[0].name,'Alpha');
    els.locationBtn.click();els.geo.click();els.placeDialog.close();els.locationBtn.click();
    success({coords:{latitude:33,longitude:88}});assert.equal(+f.lat.value,28);
    ctx.navigator.geolocation.getCurrentPosition=()=>{throw Error('denied')};
    els.geo.click();assert.equal(els.geo.disabled,false);assert.match(els.geoMsg.textContent,/无法定位/);
    els.placeDialog.close();
    for(const id of ['siteLight','addPlace','pickPlace','nightMap23','use0','use1','del0','del1'])els[id]=element();
    ctx.confirm=()=>true;
    run("W23.open('sites')");
    const a=read()[0],b={...a,lat:33,name:'Bravo'};
    write(key,JSON.stringify([b,a]));
    await els.del0.onclick();assert.deepEqual(read(),[b]);
    const revised={...b,name:'Updated',light:3};
    write(key,JSON.stringify([revised]));
    await els.del0.onclick();assert.deepEqual(read(),[revised]);assert.match(els.msg23.textContent,/重新选择/);
    run("setLanguage('en',false);setPlace('自定义',[33,86,5.75]);W23.open('sites')");
    write(key,JSON.stringify([b]));els.siteLight.value='2';await els.siteLight.onchange();
    assert.deepEqual(read(),[b]);assert.match(els.msg23.textContent,/another tab/);
    ctx.localStorage.setItem=()=>{throw Error('quota')};await els.del0.onclick();
    assert.match(els.msg23.textContent,/Removal failed/);assert.deepEqual(read(),[b]);
    ctx.localStorage.setItem=write;
    // Two tabs started with empty plans. B must not discard A.
    const plans='atlas23.rooms',room={w:400,h:360,z:280,clear:65,items:[]};
    const save=run('W23.saveMap');
    await save('rooms',{}, {'1-0':room});
    await save('rooms',{}, {'1-1':{...room,w:500}});
    assert.deepEqual(Object.keys(JSON.parse(data.get(plans))),['1-0','1-1']);
    const both=data.get(plans);
    assert.equal(await save('rooms',{}, {'1-0':{...room,w:600}}),undefined);
    assert.equal(data.get(plans),both);
    assert.match(els.msg23.textContent,/Another tab/);
    run("setLanguage('zh',false)");
    write(plans,'{broken');
    assert.equal(await save('rooms',{}, {'2-1':room}),undefined);
    assert.equal(data.get(plans),'{broken');
    assert.match(els.msg23.textContent,/暂停保存/);
    await save('costs',{}, {a:20});await save('costs',{}, {b:35});
    assert.equal(await save('costs',{a:20},{b:2}),undefined);
    assert.deepEqual(JSON.parse(data.get('atlas23.costs')),{a:20,b:35});
    // The read must happen after the browser grants the lock, not before.
    ctx.AbortController=AbortController;
    let grant;
    ctx.navigator.locks={request:(name,opts,action)=>{
      assert.equal(name,'star-atlas.settings');
      return new Promise((resolve,reject)=>{
        grant=()=>resolve(action());
        opts.signal.addEventListener('abort',()=>reject(Error('aborted')));
      });
    }};
    const pending=save('costs',{}, {c:5});
    write('atlas23.costs','{"d":12}');
    grant();await pending;
    assert.deepEqual(JSON.parse(data.get('atlas23.costs')),{d:12,c:5});
    const delayed=save('costs',{}, {e:17});
    timeout(10000);await delayed;
    assert.match(els.msg23.textContent,/写入权限/);
    assert.deepEqual(JSON.parse(data.get('atlas23.costs')),{d:12,c:5});
    ctx.navigator.locks.request=async()=>{throw Error('denied')};
    run("setLanguage('en',false)");
    assert.equal(await save('costs',{}, {f:25}),undefined);
    assert.match(els.msg23.textContent,/write lock/);
    assert.equal(data.get('atlas23.costs'),'{"d":12,"c":5}');
    delete ctx.navigator.locks;
    assert.match(run('W23.coordinationNote()'),/one tab/);
    run("setLanguage('zh',false)");
    assert.match(run('W23.coordinationNote()'),/一个页面/);
    write(key,'{broken');assert.equal(await run("site23.persist('Retry')"),false);
    assert.equal(data.get(key),'{broken');
    console.log('Passed location races, apply and save, stale site deletion, conflicting skyline and storage failures.');
  }
  console.log('Passed opt-in profile save, clear, restore and delete.');
  console.log('Passed heritage panels, readings, escaping, locale changes and replay.');
  console.log('Passed map rotation, screen angles, alignment, target search, projection, denied access and stream cleanup.');
})().catch(error=>{console.error(error);process.exitCode=1});
