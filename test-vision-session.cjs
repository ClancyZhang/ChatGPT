// Integration tests with a deterministic camera / IMU event loop. The real
// image solver has a separate synthetic-image suite in test-starvision.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
let checks=0;
function emitter(){
  const listeners=new Map();
  return {
    addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn)},
    removeEventListener(type,fn){listeners.get(type)?.delete(fn)},
    emit(type,event={}){for(const fn of listeners.get(type)||[])fn(event)}
  };
}
function harness(){
  let time=0,key=0,listener=null,solves=0,stops=0,lang='zh';
  const timers=new Map(),frames=new Map(),videoFrames=new Map(),els={},pixels=[],captures=[];
  const draw=new Proxy({measureText:()=>({width:30})},{get:(o,k)=>o[k]||(()=>{})});
  const element=id=>({...emitter(),id,hidden:false,disabled:false,dataset:{},style:{},open:false,
    clientWidth:390,clientHeight:750,width:390,height:750,checked:false,videoWidth:640,videoHeight:480,readyState:4,paused:false,
    setAttribute(k,v){this[k]=v},getContext:()=>draw,
    querySelector:()=>els.findBottom,play:async()=>{},click(){if(!this.disabled)this.onclick?.()},
    close(){this.open=false;this.onclose?.();this.emit('close')},
    getBoundingClientRect:()=>({left:0,top:0,width:390,height:750})
  });
  for(const [,id]of source('index.html').matchAll(/ id="([^"]+)"/g))els[id]=element(id);
  els.findBottom=element('findBottom');els.tuning.hidden=true;
  els.camera.requestVideoFrameCallback=fn=>{videoFrames.set(++key,fn);return key};
  els.camera.cancelVideoFrameCallback=id=>videoFrames.delete(id);
  const document={...emitter(),hidden:false,
    createElement(tag){
      assert.equal(tag,'canvas');
      const canvas={width:0,height:0,getContext(){return {
        drawImage(...args){captures.push(args)},
        getImageData(x,y,width,height){
          const image={width,height,data:new Uint8ClampedArray(width*height*4).fill(11)};
          pixels.push(image);return image;
        }
      }}};return canvas;
    }
  };
  const track={...emitter(),stop(){stops++}},stream={getTracks:()=>[track],getVideoTracks:()=>[track]};
  const screen={orientation:{...emitter(),angle:0}};
  const context=vm.createContext({...emitter(),document,screen,console,
    navigator:{mediaDevices:{getUserMedia:async()=>stream}},
    performance:{now:()=>time},Date:class extends Date{static now(){return 1000000+time}},
    setTimeout(fn,ms){timers.set(++key,{fn,ms});return key},clearTimeout:id=>timers.delete(id),
    requestAnimationFrame(fn){frames.set(++key,fn);return key},cancelAnimationFrame:id=>frames.delete(id),
    setInterval(){return ++key},clearInterval(){},ResizeObserver:class{constructor(fn){this.fn=fn}observe(){}},
    $:id=>els[id],tr:(zh,en)=>lang==='en'?en:zh,
    site:'Test',lat:30,lon:120,instant:1000000,catalog:[],sky:{planets:[],matrix:[]},
    cityName:s=>s,local:()=> '2026-12-15T22:00',compass:()=> 'N',charts:()=>[],eastern:false,
    notes:{},names:{},selected:null,rad:Math.PI/180,followSky:{aligned:false,offset:0},
    ring(){},line(){},glow(){},dot(){},
    fetch(){throw Error('Image recognition must not use the network')}
  });
  context.window=context;
  const run=code=>vm.runInContext(code,context);
  run(source('pointing.js'));run(source('vision-session.js'));
  const P=run('Pointing');let pose=P.pose(0,120,0);
  context.orientationFeed={frame:()=>pose,start(fn){listener=fn;fn({source:'absolute'})},stop(){listener=null}};
  context.openDialog=()=>{els.finder.open=true};
  context.setDate=context.change=ms=>{context.instant=ms;context.sky={...context.sky}};
  context.SkyImageCatalog=()=>Array.from({length:8},(_,id)=>({id,v:P.direction(id*5,40),mag:2}));
  let result=()=>({accepted:true,reason:'matched',frame:P.pose(-3,120,0),focalScale:1,confidence:.88,inliers:8,rmsPx:.6});
  context.StarVision={
    solve(args){solves++;assert.equal(args.image,pixels.at(-1));assert.equal(args.stars.length,8);return result(args)},
    correctFrame(current,prior,solved){return solved}
  };
  run(source('finder.js'));
  const flush=()=>{const batch=[...frames];frames.clear();for(const [,fn]of batch)fn()};
  const timeout=ms=>{for(const [id,t]of [...timers])if(t.ms===ms){timers.delete(id);t.fn()}};
  const frame=()=>{const batch=[...videoFrames];videoFrames.clear();for(const [,fn]of batch)fn(time,{})};
  const signal=(alpha=0,beta=120,gamma=0)=>{pose=P.pose(alpha,beta,gamma,screen.orientation.angle);listener?.({source:'absolute'});};
  const next=()=>new Promise(resolve=>setImmediate(resolve));
  return {els,P,context,document,track,screen,pixels,captures,flush,timeout,frame,signal,run,
    get solves(){return solves},get stops(){return stops},get pendingFrames(){return videoFrames.size},
    advance(ms){time+=ms},locale(value){lang=value;els.language.emit('click');flush()},result(fn){result=fn},
    async open(){els.finderBtn.click();flush();els.arMode.click();await next();flush()},
    capture(){els.visionSolve.click();flush();frame();timeout(0)},
    accept(){this.capture();signal();flush();flush()},
    validResult:()=>({accepted:true,reason:'matched',frame:P.pose(-3,120,0),focalScale:1,confidence:.88,inliers:8,rmsPx:.6})
  };
}

(async()=>{
  const loop=harness();await loop.open();loop.els.autoVision.click();loop.frame();loop.timeout(0);
  assert.equal(loop.solves,1);
  assert.equal(loop.els.autoVision['aria-pressed'],'true');
  loop.els.manualMode.click();loop.flush();
  assert.equal(loop.els.autoVision['aria-pressed'],'false');checks+=3;
  let h=harness();await h.open();
  assert.equal(h.solves,0);assert.equal(h.captures.length,0);assert.equal(h.pendingFrames,0);
  assert.equal(h.els.visionPanel.hidden,false);checks++;
  h.capture();assert.equal(h.solves,1);
  assert.equal(h.captures[0][0],h.els.camera);assert.notEqual(h.captures[0][0],h.els.view);
  assert.ok(Math.max(h.pixels[0].width,h.pixels[0].height)<=480);
  assert.ok(h.pixels[0].data.every(value=>value===0),'working pixels are erased immediately after solve');
  h.flush();assert.match(h.els.visionStatus.textContent,/正在/,'no new IMU sample means no correction');
  h.signal();h.flush();h.flush();assert.match(h.els.visionStatus.textContent,/已启用.*8 秒/);
  assert.match(h.els.visionStatus.textContent,/88\/100.*非概率.*8 颗匹配.*0.60 px/s);checks++;
  h.locale('en');assert.match(h.els.visionStatus.textContent,/Image correction active/);
  assert.match(h.els.visionStatus.textContent,/not a probability/);checks++;
  h.els.visionReset.click();h.flush();assert.match(h.els.visionStatus.textContent,/Ready to scan/);
  assert.equal(h.els.visionReset.hidden,true);checks++;

  const failures=[
    ['too_few_points','Too few usable light points'],['ambiguous','Several similar matches remain'],
    ['low_confidence','score is too low'],['too_bright','too bright'],['search_limit','search limit']
  ];
  for(const [reason,message]of failures){
    h.result(()=>({accepted:false,reason,confidence:.21,inliers:2,rmsPx:4}));
    h.capture();h.flush();h.flush();
    assert.ok(h.els.visionStatus.textContent.includes(message));
    assert.match(h.els.visionStatus.textContent,/Using orientation estimates/);checks++;
  }
  h.result(()=>h.validResult());h.accept();h.advance(8001);h.timeout(8001);h.flush();
  assert.match(h.els.visionStatus.textContent,/expired/);checks++;

  h=harness();await h.open();h.capture();h.advance(351);h.flush();h.flush();
  assert.match(h.els.visionStatus.textContent,/方向样本过旧/);checks++;
  h.signal();h.capture();h.signal(8);h.flush();h.flush();
  assert.match(h.els.visionStatus.textContent,/手机已移动/);checks++;
  h.signal(0);h.accept();h.signal(0,120,6);h.flush();
  assert.match(h.els.visionStatus.textContent,/手机已移动/,'roll changes invalidate the lease');checks++;

  const changes=[
    ['manual',h=>h.els.manualMode.click(),true],
    ['motion',h=>h.els.motionMode.click(),true],
    ['close',h=>h.els.finder.close(),true],
    ['hidden',h=>{h.document.hidden=true;h.document.emit('visibilitychange')},true],
    ['camera-ended',h=>h.track.emit('ended'),true],
    ['field-of-view',h=>h.els.lens.oninput({target:{value:75}}),false],
    ['manual-offset',h=>h.els.offset.oninput({target:{value:2}}),false],
    ['screen-rotation',h=>{h.screen.orientation.angle=90;h.screen.orientation.emit('change')},false],
    ['video-resize',h=>{h.els.camera.videoWidth=800;h.els.camera.onresize()},false],
    ['location',h=>{h.context.lat=31;h.signal()},false],
    ['time',h=>{h.context.instant+=60000;h.signal()},false]
  ];
  for(const [name,change,off]of changes){
    const app=harness();await app.open();app.accept();
    assert.match(app.els.visionStatus.textContent,/已启用/,name+' setup');
    change(app);app.flush();app.flush();
    if(name==='close'){app.els.finderBtn.click();app.flush()}
    assert.doesNotMatch(app.els.visionStatus.textContent,/已启用/,name+' releases correction');
    if(off)assert.equal(app.els.camera.srcObject,null,name+' stops camera');
    checks++;
  }

  h=harness();await h.open();h.els.visionSolve.click();h.frame();
  assert.equal(h.pixels.length,1);h.els.motionMode.click();h.timeout(0);h.flush();
  assert.equal(h.solves,0,'mode change cancels queued solve');
  assert.ok(h.pixels[0].data.every(value=>value===0));checks++;
  h=harness();await h.open();h.capture();h.els.lens.oninput({target:{value:75}});h.signal();h.flush();h.flush();
  assert.doesNotMatch(h.els.visionStatus.textContent,/已启用/,'late result cannot overwrite calibration');checks++;
  h=harness();await h.open();h.els.visionSolve.click();h.timeout(1500);h.flush();
  assert.equal(h.pendingFrames,0);assert.match(h.els.visionStatus.textContent,/未收到新的相机画面/);checks++;

  h=harness();await h.open();h.accept();
  h.document.createElement=()=>({getContext:()=>null});h.capture();h.flush();h.flush();
  assert.match(h.els.visionStatus.textContent,/无法读取有效相机像素/);
  assert.doesNotMatch(h.els.visionStatus.textContent,/已启用/);checks++;
  h=harness();await h.open();h.result(()=>{throw Error('simulated failure')});h.capture();h.flush();h.flush();
  assert.match(h.els.visionStatus.textContent,/本机计算失败/);
  assert.ok(h.pixels[0].data.every(value=>value===0));checks++;
  h=harness();await h.open();h.result(()=>{h.advance(1600);return h.validResult()});h.capture();h.signal();h.flush();h.flush();
  assert.match(h.els.visionStatus.textContent,/超时/);checks++;
  h=harness();await h.open();delete h.els.camera.requestVideoFrameCallback;
  h.els.visionSolve.click();h.flush();h.timeout(0);h.signal();h.flush();h.flush();
  assert.match(h.els.visionStatus.textContent,/已启用/,'rAF fallback is supported');checks++;
  h.context.StarVision.correctFrame=()=>null;h.signal();h.flush();
  assert.match(h.els.visionStatus.textContent,/完整性检查/,'bad corrected basis fails closed');checks++;

  // The state boundary independently rejects malformed successes and stale
  // tickets, including a result arriving after a replacement attempt.
  const session=h.run('VisionSession.create()'),prior=h.P.pose(0,120,0);
  const context={key:'camera-1',frame:prior,now:0,valid:true};
  const first=session.begin(context),second=session.begin(context);
  assert.equal(session.complete(first,h.validResult(),context),false);
  assert.equal(session.status.phase,'working');checks++;
  assert.equal(session.complete(second,{...h.validResult(),focalScale:1.3},context),false);
  assert.equal(session.status.reason,'invalid_solution');checks++;
  const third=session.begin(context);assert.ok(session.complete(third,h.validResult(),context));
  assert.equal(session.current({...context,key:'camera-2'}),null);
  assert.equal(session.status.reason,'context_changed');checks++;
  assert.equal(session.begin({...context,frame:null}),null);checks++;
  for(const bad of [{confidence:0},{confidence:.679},{rmsPx:2.01},{inliers:5},{frame:null}]){
    const ticket=session.begin(context);
    assert.equal(session.complete(ticket,{...h.validResult(),...bad},context),false);
    assert.equal(session.status.reason,'invalid_solution');checks++;
  }
  console.log('PASS '+checks+' image-session / AR integration checks: explicit capture, pixel cleanup, cover crop, bilingual states, fresh IMU, rejection, expiry, movement, lifecycle and stale-result races.');
})().catch(error=>{console.error(error);process.exitCode=1});
