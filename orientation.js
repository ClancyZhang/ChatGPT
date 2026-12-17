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
  return {start,stop,frame,get sample(){return sample}};
})();

const followSky=(()=>{
  const P=Pointing,feed=orientationFeed;
  let enabled=false,aligned=false,offset=0,timeout,paused=false,restore=null;
  const btn=$('followHeading'),align=$('northAlign'),label=$('headingLabel'),hold=$('holdMotion');
  function hint(text='',persistent=false){
    clearTimeout(timeout);
    $('headingHint').textContent=text;$('headingHint').hidden=!text;
    if(text&&!persistent)timeout=setTimeout(()=>hint(),4200);
  }
  function controls(){
    hold.hidden=$('motionTarget').hidden=!motionPose;
    hold.setAttribute('aria-pressed',String(paused));
    hold.textContent=paused?tr('继续','Resume'):tr('定格','Hold');
    align.hidden=paused||!enabled||!feed.frame();
    $('mapTitle').textContent=motionMap.title();
    btn.setAttribute('aria-pressed',String(enabled));
    btn.title=enabled?tr('退出体感，恢复全天星图','Return to the overhead map'):tr('跟随朝向','Follow');
    if(motionPose)bearing();
  }
  function bearing(){
    const {alt,az}=motionPose;
    const facing=Math.abs(alt)>89?tr(alt>0?'天顶':'朝下',alt>0?'Zenith':'Down'):compass(az)+' '+Math.round(az)%360+'°';
    const text=facing+' · '+(Math.round(alt)>0?'+':'')+Math.round(alt)+'°';
    if(label.textContent===text)return;
    label.textContent=text;
    btn.setAttribute('aria-label',btn.title+' · '+label.textContent);
  }
  const references=new Map();
  let fit=null;
  const calibrated=()=>fit?Alignment.correct(feed.frame(),fit):feed.frame(offset);
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  function filtered(a,b){
    const d=P.frameDistance(a,b);
    if(!$('smoothView').checked||d>=6||b.alt< -65)return b;
    const k=Math.max((Number($('motionGain').value)||24)/100,d/6),norm=v=>v.map(x=>x/Math.hypot(...v));
    const blend=key=>norm(a[key].map((x,i)=>x*(1-k)+b[key][i]*k));
    const forward=blend('forward'),up=norm(cross(blend('right'),forward));
    return {forward,up,right:cross(forward,up),az:P.wrap(Math.atan2(forward[0],forward[1])/rad),
      alt:Math.asin(Math.max(-1,Math.min(1,forward[2])))/rad};
  }
  $('alignStar').onclick=()=>{
    const star=mapObject(selected),raw=feed.frame();
    if(!follow||paused||!raw||!star||star.id==='Sun'||star.kind||star.alt<5||star.alt>80)return;
    if(Math.abs(raw.alt-star.alt)>6||Math.abs(P.delta(star.az,raw.az+offset))>25){
      hint(tr('先把选中的亮星对准准星，再点校星。','Center the selected star before alignment.'));return;
    }
    const result=Alignment.add(references,raw,star);
    if(!result){hint(tr('请换一颗相距较远的亮星，或重新设北。','Use a well-separated star or reset north.'));return}
    fit=result.fit;offset=result.offset;
    aim(calibrated(),true);
    hint(fit?tr('三轴校准 · ','3-axis fit · ')+references.size+' · RMS '+fit.rms.toFixed(2)+'°':tr('已校正方位，请再对准另一颗星。','Bearing set. Center another star.'));
  };
  function off(){
    if(!enabled)return;
    fit=null;references.clear();$('alignStar').hidden=true;
    feed.stop(onData);skyTools?.endRoute();
    enabled=aligned=paused=false;mapHeading=offset=0;motionPose=null;
    if(restore){({zoom,panX,panY}=restore);restore=null}
    pointers.clear();gesture=null;
    label.textContent=tr('跟随朝向','Follow');
    controls();btn.removeAttribute?.('aria-label');hint();queueDraw();
  }
  function aim(frame,force=false){
    if(!force&&P.frameDistance(frame,motionPose)<.12/zoom)return;
    const first=!motionPose;
    if(first){
      restore={zoom,panX,panY};zoom=1;panX=panY=0;
      pointers.clear();gesture=null;
    }
    if(!first&&!force)frame=filtered(motionPose,frame);
    motionPose=frame;
    mapHeading=frame.alt< -65?P.heading(frame):frame.az;
    if(first||force)controls();else bearing();
    queueDraw();
  }
  function onData(sample,force=false){
    if(!sample){
      const id=skyTools.target;
      off();if(id!==null)select(mapObject(id),false);
      hint(tr('未收到方向数据。请检查手机权限，或使用手动寻星。','No orientation data. Check permissions or use the manual finder.'));return;
    }
    if(paused||$('finder').open)return;
    if(!aligned&&sample.source==='relative'){
      if(align.hidden||force){
        controls();label.textContent=tr('待校准','Align');
        hint(tr('将手机平放，顶边指向正北，点「设为北」。','Lay flat, point the top edge north, then tap Set north.'),true);
      }
      return;
    }
    const first=!aligned;
    aligned=true;
    aim(calibrated(),force);
    if(first){
      if(!skyTools?.traveling&&!previewPinned)change(Date.now(),true);else describe(mapObject(selected));
      hint(tr('用手机背面对准天空，勿对准太阳。点方位退出。','Point the back at the sky. Avoid the Sun. Tap the bearing to exit.'));
    }
  }
  align.onclick=()=>{
    const raw=feed.frame();
    if(!enabled||paused||!raw)return;
    if(raw.alt>65){
      hint(tr('请先将手机平放，顶边朝正北。','Lay flat with the top edge north first.'));return;
    }
    fit=null;references.clear();offset=-(raw.alt< -65?P.heading(raw):raw.az);
    const first=!aligned;aligned=true;
    aim(calibrated(),true);
    if(first&&!previewPinned&&!skyTools?.traveling)change(Date.now(),true);
    hint(tr('已设为北。抬起手机，背面对准星空。','North set. Point the back at the sky.'));
  };
  hold.onclick=()=>{
    if(!motionPose)return;
    paused=!paused;controls();hint();
    if(!paused)refresh();
  };
  btn.onclick=()=>{
    if(enabled){off();return}
    enabled=true;btn.setAttribute('aria-pressed','true');
    label.textContent=tr('连接中…','Starting…');feed.start(onData);
  };
  function refresh(){
    if(!enabled)return;
    if(paused){controls();queueDraw();return}
    if(feed.sample)onData(feed.sample,true);
  }
  $('finder').addEventListener('close',refresh);
  $('language').addEventListener('click',refresh);
  window.screen?.orientation?.addEventListener?.('change',refresh);
  window.addEventListener('orientationchange',refresh);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)off()});
  window.addEventListener('pagehide',off);
  return {stop:off,get enabled(){return enabled},get held(){return paused},get fit(){return fit},get offset(){return offset},get aligned(){return aligned}};
})();
