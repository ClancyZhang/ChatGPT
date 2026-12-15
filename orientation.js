// One sensor subscription, shared only between explicitly enabled views.
const orientationFeed=(()=>{
  const P=Pointing,subscribers=new Set();
  let sample=null,sequence=0,waiting=null,deadline,sourceTimer,candidate;
  const angle=()=>window.screen?.orientation?.angle ?? window.orientation ?? 0;
  const frame=(offset=0)=>sample&&P.pose(sample.alpha,sample.beta,sample.gamma,angle(),offset);
  function publish(next){
    clearTimeout(deadline);clearTimeout(sourceTimer);
    sample=next;
    for(const listener of subscribers)listener(sample);
  }
  function read(event){
    const next=P.sensor(event);
    if(!next)return;
    // Android may emit both relative and absolute events. Do not switch
    // reference frames underneath an existing calibration.
    if(sample&&sample.source!==next.source)return;
    if(!sample && next.source==='relative'){
      if(!candidate)sourceTimer=setTimeout(()=>publish(candidate),650);
      candidate=next;
    }else publish(next);
  }
  function stop(listener){
    subscribers.delete(listener);
    if(subscribers.size)return;
    sequence++;
    for(const type of ['deviceorientationabsolute','deviceorientation'])window.removeEventListener(type,read);
    clearTimeout(deadline);clearTimeout(sourceTimer);
    waiting=candidate=sample=null;
  }
  function start(listener){
    subscribers.add(listener);
    if(sample){listener(sample);return}
    if(waiting)return;
    const ticket=++sequence;
    const api=window.DeviceOrientationEvent;
    const fail=()=>{if(ticket===sequence)publish(null)};
    if(!window.isSecureContext||!api){fail();return}
    try{
      const request=api.requestPermission?api.requestPermission(true):'granted';
      waiting=Promise.resolve(request).then(permission=>{
        if(ticket!==sequence)return;
        if(permission!=='granted'){fail();return}
        for(const type of ['deviceorientationabsolute','deviceorientation'])window.addEventListener(type,read);
        deadline=setTimeout(fail,4500);
      },fail);
    }catch{fail()}
  }
  return {start,stop,frame};
})();

const followSky=(()=>{
  const P=Pointing,feed=orientationFeed;
  let enabled=false,aligned=false,offset=0,previous=null,last=0,timeout,settle;
  const btn=$('followHeading'),align=$('northAlign'),label=$('headingLabel');
  function hint(text='',persistent=false){
    clearTimeout(timeout);
    $('headingHint').textContent=text;$('headingHint').hidden=!text;
    if(text&&!persistent)timeout=setTimeout(()=>hint(),5200);
  }
  function off(){
    clearTimeout(settle);feed.stop(onData);
    enabled=aligned=false;previous=null;mapHeading=offset=0;
    align.hidden=true;btn.setAttribute('aria-pressed','false');
    label.textContent=tr('跟随朝向','Follow');hint();queueDraw();
  }
  function update(value){
    if(Math.abs(P.delta(value,mapHeading))<0.35 && label.dataset.live==='1')return;
    mapHeading=value;label.dataset.live='1';
    label.textContent=compass(value)+' '+Math.round(value)%360+'°';queueDraw();
  }
  function onData(sample){
    if(!sample){
      off();hint(tr('未收到方向数据。请检查手机权限，或使用手动寻星。','No orientation data. Check permissions or use the manual finder.'));return;
    }
    align.hidden=false;
    if(!aligned && sample.source==='relative'){
      label.textContent=tr('待校准','Align');
      hint(tr('将手机平放，顶边指向正北，点「设为北」。','Hold the phone flat, point its top edge north, then tap Set north.'),true);
      return;
    }
    if(!aligned){aligned=true;hint(tr('星图跟随朝向。再点一次恢复北朝上。','Following heading. Tap again for north up.'))}
    if($('finder').open)return;
    const now=performance.now(),raw=P.heading(feed.frame(offset));
    // A final reading can be the last one a stationary phone sends.
    clearTimeout(settle);
    settle=setTimeout(()=>{previous=raw;update(raw)},110);
    if(previous!==null&&now-last<65)return;
    previous=previous===null?raw:P.wrap(previous+P.delta(raw,previous)*0.65);
    last=now;update(previous);
  }
  align.onclick=()=>{
    if(!feed.frame())return;
    clearTimeout(settle);offset=-P.heading(feed.frame());aligned=true;previous=null;
    mapHeading=0;label.textContent=tr('北 0°','N 0°');queueDraw();
    hint(tr('已设为正北。转动手机即可跟随。','North set. Turn your phone to follow.'));
  };
  btn.onclick=()=>{
    if(enabled){off();return}
    enabled=true;label.dataset.live='0';btn.setAttribute('aria-pressed','true');
    label.textContent=tr('连接中…','Starting…');feed.start(onData);
  };
  function refresh(){
    if(enabled&&feed.frame()){
      label.dataset.live='0';previous=null;feed.start(onData);
    }
  }
  $('finder').addEventListener('close',refresh);
  $('language').addEventListener('click',refresh);
  window.screen?.orientation?.addEventListener?.('change',refresh);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled)off()});
  return {get offset(){return offset},get aligned(){return aligned}};
})();
