// Live, perspective view. Video stays in a local <video>; no pixels are
// captured, analyzed or sent. The overlay uses only time, place and pose.
const finderTarget=(()=>{
  const P=Pointing,feed=orientationFeed,dlg=$('finder'),view=$('view'),video=$('camera');
  const ctx=view.getContext('2d');
  let az=0,alt=30,offset=0,fov=68,target=null,near=null,points=[],scene,objects,segments,labelsCN;
  let mode='manual',aligned=false,relative=false,tracking=false,stream=null,token=0;
  let clock,frame,drag,notice='',noticeTimer,scheduled=0;
  const lookup=id=>sky.planets.find(o=>o.id===id)||catalog.find(o=>o.id===id);
  const fmt=x=>Math.round(x)+'°';
  const place=o=>compass(o.az)+' '+fmt(Math.round(o.az)%360)+' · '+tr('高度 ','Alt ')+fmt(o.alt);
  const frameNow=()=>tracking?feed.frame(offset):P.pose(-az,90+alt,0);
  const valid=o=>o&&o.alt>=0&&o.id!=='Sun';
  function message(text='',duration=0){
    clearTimeout(noticeTimer);notice=text;
    if(duration)noticeTimer=setTimeout(()=>message(),duration);
    schedule();
  }
  function schedule(){
    if(dlg.open&&!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;if(dlg.open)paint()});
  }
  function rebuild(){
    scene=sky;
    objects=[...sky.planets,...catalog].filter(valid).map(o=>({o,v:P.direction(o.az,o.alt)}));
    segments=[];labelsCN=[];
    for(const pattern of charts()){
      const centre=[0,0,0];
      let count=0;
      for(const path of pattern.paths){
        let last;
        for(const vec of path){
          const [n,w,u]=rotate(sky.matrix,vec),v=[-w,n,u];
          if(u>=0){
            count++;
            for(let k=0;k<3;k++)centre[k]+=v[k];
          }
          if(last&&last[2]>=0&&u>=0)segments.push([last,v]);
          last=v;
        }
      }
      if(eastern&&count&&(pattern.rank<=2||isFocus(pattern)))labelsCN.push({name:groupTitle(pattern),v:centre.map(k=>k/count)});
    }
  }
  function paint(){
    if(scene!==sky)rebuild();
    const w=view.clientWidth,h=view.clientHeight,scale=Math.min(2,window.devicePixelRatio||1);
    if(!w||!h)return;
    if(view.width!==Math.round(w*scale)||view.height!==Math.round(h*scale)){
      view.width=Math.round(w*scale);view.height=Math.round(h*scale);
    }
    const c=ctx,X=w/2,Y=h/2;
    c.setTransform(scale,0,0,scale,X*scale,Y*scale);c.clearRect(-X,-Y,w,h);
    frame=frameNow();
    const ready=mode==='manual'||(tracking&&aligned);
    const f=P.focal(w,h,fov,stream?video.videoWidth:0,stream?video.videoHeight:0);
    const project=v=>P.project(frame,v,f);
    const goal=lookup(target);
    $('findCity').textContent=cityName(site)+' · '+local().slice(11);
    $('bearing').textContent=ready?place(frame):tr('等待校准','Not aligned');
    $('findMsg').textContent=notice||(!ready?tr('请点「校准」设置正北。','Calibrate to set true north.'):
      mode==='manual'?tr('拖动看星空，点体感跟随手机 · 请勿对准太阳','Drag to explore. Motion follows your phone. Avoid the Sun.'):
      frame.alt<0?tr('镜头朝下，请抬向天空。','Point the back of your phone above the horizon.'):
      tr('按方向估算 · 请勿对准太阳','Estimated positions · Avoid the Sun'));
    points=[];near=null;
    if(ready){
      if($('lines').checked){
        c.beginPath();
        for(const [a,b] of segments){
          const p=project(a),q=project(b);
          if(p&&q){c.moveTo(p.x,p.y);c.lineTo(q.x,q.y)}
        }
        c.lineWidth=1;c.strokeStyle=eastern?'#edc98dbb':stream?'#89cdff99':'#77b4ef70';c.stroke();
      }
      for(let i=0;i<360;i+=3){
        const a=project(P.direction(i,0)),b=project(P.direction(i+3,0));
        if(a&&b)line(c,a.x,a.y,b.x,b.y,'#69ddd3b0',1.5);
      }
      const labels=[];
      let best=Infinity;
      for(const {o,v} of objects){
        const p=project(v);
        if(!p||Math.abs(p.x)>X||Math.abs(p.y)>Y)continue;
        const {x,y}=p,dist=Math.hypot(x,y);
        if(dist<Math.max(16,f*0.044)&&dist+Math.max(0,o.mag)*2<best){
          best=dist+Math.max(0,o.mag)*2;near=o;
        }
        points.push({o,x,y});
        const r=o.vector?Math.max(.65,2.5-o.mag*.35):o.id==='Moon'?9:4;
        if(o.mag<2.6)glow(c,x,y,r*5,o.color+'66');
        if(o.id==='Moon')c.drawImage($('phase'),x-r,y-r,2*r,2*r);
        else if(stream)ring(c,x,y,r+1,o.color+'df',1);
        else dot(c,x,y,r,o.color+(o.mag>4?'bc':'ff'));
        if(o.id===target)ring(c,x,y,13,'#ffe198',2);
        if(o.id===target||($('labels').checked&&(!o.vector||names[o.id])))labels.push({o,x,y:y+21});
      }
      if($('labels').checked)for(const {name,v} of labelsCN){
        const p=project(v);
        if(p&&Math.abs(p.x)<X&&Math.abs(p.y)<Y)labels.push({o:{name,id:'cn:'+name,mag:9},x:p.x,y:p.y-16});
      }
      c.font='500 14px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=3;c.strokeStyle='#020814ec';
      const taken=[];
      labels.sort((a,b)=>Number(b.o.id===target)-Number(a.o.id===target)||a.o.mag-b.o.mag);
      for(const {o,x,y} of labels){
        const half=c.measureText(o.name).width/2;
        if(Math.abs(x)+half>X-4||taken.some(t=>Math.abs(t.x-x)<t.half+half+6&&Math.abs(t.y-y)<20))continue;
        taken.push({x,y,half});
        c.fillStyle=o.id===target||!o.vector?'#ffe2a6':'#eff6ff';
        c.strokeText(o.name,x,y);c.fillText(o.name,x,y);
      }
    }
    const nav=ready&&valid(goal)?P.guide(frame,goal):null;
    const color=nav&&nav.separation<=2?'#72f3c6':'#ffe2a6';
    ring(c,0,0,16,'#001020a6',3);ring(c,0,0,16,color,1.4);
    for(let i=0;i<4;i++){line(c,11,0,21,0,color,1.5);c.rotate(Math.PI/2)}
    if(nav&&nav.separation>2){
      c.save();c.rotate(nav.angle);c.beginPath();c.moveTo(44,0);c.lineTo(31,-7);c.lineTo(31,7);c.closePath();
      c.fillStyle=color;c.fill();c.restore();
    }
    $('unlock').hidden=!goal;
    $('aimName').disabled=!goal&&!near;
    $('aimName').textContent=goal?goal.name:near?tr('锁定 ','Lock ')+near.name:tr('中心准星','Crosshair');
    $('findAtlas').disabled=!notes[(goal||near)?.id];
    $('directions').textContent=goal?instructions(goal,nav):near?place(near):
      tr('轻点星点或搜索目标','Tap a star or search for a target');
    if(!$('tuning').hidden){
      const ref=valid(goal)&&goal.alt<85;
      $('setReference').disabled=!ref||!tracking;
      $('setReference').textContent=ref?tr('对准','Align to ')+goal.name:tr('先选可见目标','Pick a visible target');
      $('setNorth').disabled=!tracking;
      $('offset').disabled=!tracking;
      $('alignHint').textContent=tracking?
        tr('将后置镜头水平朝正北，或将已知目标放在准星中心，再点对应按钮。','Aim the rear lens level at true north or center a known target, then confirm below.'):
        tr('开启体感或 AR 后可校准方位。拖动镜头视角调整缩放。','Enable Motion or AR for alignment. Adjust the field of view to zoom.');
    }
  }
  function instructions(goal,nav){
    if(goal.id==='Sun')return tr('请勿直视太阳或将镜头对准太阳。','Never look at or aim a camera at the Sun.');
    if(goal.alt<0)return place(goal)+' · '+tr('地平线下','Below horizon');
    if(!nav)return place(goal);
    if(nav.separation<=2)return tr('已接近目标 · 相差 ','On target · Offset ')+nav.separation.toFixed(1)+'°';
    const steps=[];
    if(Math.abs(nav.turn)>1&&goal.alt<89&&Math.abs(frame.alt)<89)
      steps.push((nav.turn>0?tr('右转 ','Right '):tr('左转 ','Left '))+fmt(Math.abs(nav.turn)));
    if(Math.abs(nav.lift)>1)steps.push((nav.lift>0?tr('抬高 ','Up '):tr('降低 ','Down '))+fmt(Math.abs(nav.lift)));
    return place(goal)+(steps.length?'\n'+steps.join(' · '):'');
  }
  function choose(id){
    target=id;
    const o=lookup(id);
    if(mode==='manual'&&valid(o)){az=o.az;alt=o.alt}
    schedule();
  }
  function tune(open){
    $('tuning').hidden=!open;
    dlg.querySelector('.findBottom').hidden=open;
    $('offset').value=P.delta(offset,0);$('lens').value=fov;
    $('offsetVal').textContent=(+ $('offset').value).toFixed(1)+'°';
    $('fovVal').textContent=fmt(fov);schedule();
  }
  function calibrate(heading){
    if(!tracking)return;
    const raw=feed.frame();
    if(Math.abs(raw.alt)>85){message(tr('方向接近垂直，请放低手机。','Lower the phone away from vertical.'),3500);return}
    offset=P.delta(heading,raw.az);aligned=true;tune(false);
    message(tr('方位已校准','Heading calibrated'),2500);
  }
  $('calibrate').onclick=()=>tune(true);
  $('tuneDone').onclick=()=>tune(false);
  $('setNorth').onclick=()=>calibrate(0);
  $('setReference').onclick=()=>{const o=lookup(target);if(valid(o)&&o.alt<85)calibrate(o.az)};
  $('offset').oninput=e=>{offset=+e.target.value;aligned=true;$('offsetVal').textContent=offset.toFixed(1)+'°';schedule()};
  $('lens').oninput=e=>{fov=+e.target.value;$('fovVal').textContent=fmt(fov);schedule()};
  $('resetTune').onclick=()=>{offset=0;aligned=!relative;fov=68;tune(true)};
  $('findPlace').onclick=()=>$('locationBtn').click();
  $('placeDialog').addEventListener('close',schedule);
  $('findSearch').onclick=()=>$('searchBtn').click();
  $('findAtlas').onclick=()=>{const o=lookup(target)||near;if(o&&notes[o.id])openGuide(o.id)};
  $('guideLocate').addEventListener('click',()=>{if(dlg.open)dlg.close()});
  $('unlock').onclick=()=>choose(null);
  $('aimName').onclick=()=>{if(target!==null)choose(target);else if(near)choose(near.id)};
  function stopVideo(){
    token++;
    if(stream)stream.getTracks().forEach(track=>track.stop());
    stream=null;video.srcObject=null;video.hidden=true;
  }
  function setMode(next){
    mode=next;
    for(const id of ['manual','motion','ar'])$(id+'Mode').setAttribute('aria-pressed',String(mode===id));
    schedule();
  }
  function manual(reason=''){
    if(tracking&&frame){az=frame.az;alt=Math.max(0,frame.alt)}
    stopVideo();feed.stop(onData);tracking=false;relative=false;
    offset=0;tune(false);
    setMode('manual');message(reason,reason?7500:0);
  }
  function onData(sample){
    if(!sample){
      manual(tr('没有方向数据，请检查权限或改用手机浏览器。可拖动手动寻星。','No sensor data. Check permissions or open in a mobile browser. Drag for manual mode.'));
      return;
    }
    if(!tracking){
      tracking=true;relative=sample.source==='relative';
      aligned=!relative||followSky.aligned;
      offset=followSky.aligned?followSky.offset:0;
      if(!aligned)tune(true);
      if(mode==='ar')camera(token);else message();
    }
    schedule();
  }
  async function camera(ticket){
    let media;
    try{
      media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{exact:'environment'}}});
      if(ticket!==token||!dlg.open||document.hidden){
        media.getTracks().forEach(t=>t.stop());return;
      }
      stream=media;video.srcObject=stream;video.hidden=false;
      const ended=()=>{
        if(ticket!==token)return;
        stopVideo();setMode('motion');
        message(tr('相机已停止，已切换体感。','Camera stopped. Switched to Motion.'),4500);
      };
      for(const track of media.getVideoTracks())track.addEventListener('ended',ended);
      await video.play();
      if(ticket===token)message(tr('实景叠加仅作参考，可在校准中调节视角。','Approximate overlay. Adjust lens angle in Calibrate.'),4000);
    }catch{
      if(ticket!==token)return;
      stopVideo();setMode('motion');
      message(tr('无法使用后置相机，请检查相机权限。已切换体感。','Rear camera unavailable. Check camera access. Switched to Motion.'),6500);
    }
  }
  function activate(next){
    if(next===mode)return;
    stopVideo();setMode(next);
    message(next==='ar'?tr('正在启动后置相机…','Opening rear camera…'):tr('正在获取方向…','Reading orientation…'));
    if(!tracking)feed.start(onData);
    else if(next==='motion')message();
    else camera(token);
  }
  $('manualMode').onclick=()=>manual();
  $('motionMode').onclick=()=>activate('motion');
  $('arMode').onclick=()=>activate('ar');
  video.onresize=schedule;
  window.screen?.orientation?.addEventListener?.('change',schedule);
  view.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    view.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,az,alt,moved:false};
  };
  view.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)>5)drag.moved=true;
    if(mode!=='manual'||!drag.moved)return;
    const k=1/(rad*P.focal(view.clientWidth,view.clientHeight,fov));
    az=P.wrap(drag.az-x*k/Math.max(.18,Math.cos(drag.alt*rad)));
    alt=Math.max(-10,Math.min(90,drag.alt+y*k));schedule();
  };
  view.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    const moved=drag.moved;drag=null;
    if(moved)return;
    const rect=view.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    let pick,best=22;
    for(const h of points){
      const score=Math.hypot(x-h.x,y-h.y)+Math.max(0,h.o.mag)*1.7;
      if(score<best){best=score;pick=h.o}
    }
    if(pick)choose(pick.id);
  };
  view.onpointercancel=view.onlostpointercapture=()=>{drag=null};
  view.onkeydown=e=>{
    if(mode!=='manual'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    az=P.wrap(az+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0));
    alt=Math.max(-10,Math.min(90,alt+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0)));schedule();
  };
  function enter(){
    change(Date.now(),true);
    openDialog('finder');manual();
    az=0;alt=30;choose(selected);
    message(tr('请确认观测地。体感使用方向传感器，AR 另用后摄，画面仅留在本机。请勿对准太阳。','Check your location. Motion uses orientation. AR also uses local rear video. Avoid the Sun.'),8500);
    clock=setInterval(()=>{if(dlg.open&&!document.hidden){setDate(Date.now(),true);schedule()}},10000);
  }
  function leave(){
    clearInterval(clock);manual();drag=null;
    if(scheduled)cancelAnimationFrame(scheduled);
    scheduled=0;scene=null;objects=segments=points=[];
  }
  $('finderBtn').onclick=$('navigateBtn').onclick=enter;
  dlg.onclose=leave;
  document.addEventListener('visibilitychange',()=>{
    if(dlg.open&&document.hidden)manual(tr('已暂停。请重新开启体感或 AR。','Paused. Tap Motion or AR to restart.'));
  });
  window.addEventListener('pagehide',()=>{if(dlg.open)manual()});
  new ResizeObserver(schedule).observe(view);
  return choose;
})();
