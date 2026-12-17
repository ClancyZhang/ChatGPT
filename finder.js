// Live perspective view. Image analysis is a separate, explicit one-shot
// action. Pixels stay in temporary memory; no photo is saved or transmitted.
const finderTarget=(()=>{
  const P=Pointing,feed=orientationFeed,dlg=$('finder'),view=$('view'),video=$('camera');
  const ctx=view.getContext('2d');
  const vision=VisionSession.create();
  let az=0,alt=30,offset=0,fov=68,target=null,near=null,points=[],scene,objects,segments,labelsCN;
  let mode='manual',aligned=false,relative=false,tracking=false,stream=null,token=0;
  let clock,frame,drag,notice='',noticeTimer,scheduled=0;
  let sensorAt=-Infinity,sensorSequence=0,captureJob=null,visionWork=null,visionExpiry;
  const lookup=id=>typeof mapObject==='function'?mapObject(id):sky.planets.find(o=>o.id===id)||catalog.find(o=>o.id===id)||(typeof Cosmos!=='undefined'&&Cosmos.get(id));
  const fmt=x=>Math.round(x)+'°';
  const place=o=>compass(o.az)+' '+fmt(Math.round(o.az)%360)+' · '+tr('高度 ','Alt ')+fmt(o.alt);
  const refs=new Map();
  let fit=null,jitter=0,previousFrame=null;
  const frameNow=()=>tracking?(fit?Alignment.correct(feed.frame(),fit):feed.frame(offset)):P.pose(-az,90+alt,0);
  const valid=o=>o&&o.alt>=0&&o.id!=='Sun';
  function visionContext(){
    return {
      key:[token,site,lat,lon,instant,offset,fov,view.clientWidth,view.clientHeight,
        video.videoWidth,video.videoHeight,window.screen?.orientation?.angle??window.orientation??0].join('/'),
      now:performance.now(),frame:frameNow(),
      valid:mode==='ar'&&!!stream&&tracking&&aligned&&dlg.open&&!document.hidden&&
        video.readyState>=2&&video.videoWidth>0&&video.videoHeight>0&&!video.paused
    };
  }
  function releasePixels(work){
    if(!work)return;
    if(work.image?.data?.fill)work.image.data.fill(0);
    work.image=null;
    if(work.canvas){work.canvas.width=work.canvas.height=0;work.canvas=null}
  }
  function cancelVisionWork(){
    if(captureJob){
      clearTimeout(captureJob.timeout);
      if(captureJob.kind==='video')video.cancelVideoFrameCallback?.(captureJob.id);
      else cancelAnimationFrame(captureJob.id);
      captureJob=null;
    }
    if(visionWork){
      clearTimeout(visionWork.timer);cancelAnimationFrame(visionWork.apply);
      releasePixels(visionWork);visionWork=null;
    }
    clearTimeout(visionExpiry);
  }
  function clearVision(reason='',onlyActive=false){
    if(onlyActive&&!['working','corrected'].includes(vision.status.phase))return;
    cancelVisionWork();vision.clear(reason);schedule();
  }
  function visionReason(reason){
    const messages={
      not_ready:['请先开启 AR 并校准方向','Enable AR and align the direction first'],
      camera_not_ready:['相机画面未就绪','Camera frame is not ready'],
      stale_sensor:['方向样本过旧，请轻微移动后重试','Orientation sample is old; move slightly and retry'],
      frame_timeout:['未收到新的相机画面','No fresh camera frame arrived'],
      context_changed:['视角、地点或时间已变化','View, location or time changed'],
      view_changed:['画面尺寸或屏幕方向已变化','View size or screen orientation changed'],
      calibration_changed:['手动校准或镜头视角已变化','Manual alignment or lens angle changed'],
      moved:['手机已移动，请保持稳定后重试','Phone moved; hold steady and retry'],
      expired:['修正或计算已超时，请重新识星','Correction or calculation expired; scan again'],
      invalid_image:['无法读取有效相机像素','Could not read valid camera pixels'],
      image_too_large:['画面超出本机处理范围','Frame exceeds the local processing limit'],
      too_bright:['画面过亮，无法可靠识星','Frame is too bright for reliable star matching'],
      too_few_points:['可用亮点不足','Too few usable light points'],
      invalid_prior:['姿态先验无效，请校准','Invalid pose prior; align first'],
      too_few_catalog_stars:['此视野内可匹配的星表目标不足','Too few catalog stars in this view'],
      no_match:['未找到可靠的星点组合','No reliable star pattern found'],
      weak_geometry:['星点分布不足以确定修正','Star geometry does not constrain a correction'],
      ambiguous:['存在多个近似匹配','Several similar matches remain'],
      low_confidence:['匹配置信评分不足','Match confidence score is too low'],
      excessive_correction:['偏差超出原型允许范围','Correction exceeds the prototype limits'],
      search_limit:['已达到本次计算上限','Local search limit reached'],
      invalid_solution:['结果未通过完整性检查','Solution did not pass validation'],
      processing_error:['本机计算失败','Local processing failed']
    };
    const pair=messages[reason]||messages.no_match;
    return tr(pair[0],pair[1]);
  }
  function paintVision(){
    $('visionPanel').hidden=mode!=='ar';
    const state=vision.status,result=state.result;
    $('visionSolve').disabled=state.phase==='working'||!visionContext().valid;
    $('visionReset').hidden=!['working','corrected'].includes(state.phase);
    $('visionStatus').dataset.state=state.phase;
    let text=state.phase==='working'?tr('正在本机分析，请保持手机稳定…','Analyzing on this device; hold the phone steady…'):
      state.phase==='corrected'?tr('图像辅助修正已启用 · 最多 8 秒','Image correction active · up to 8 seconds'):
      state.phase==='fallback'?visionReason(state.reason)+' · '+tr('已回退方向估算','Using orientation estimates'):
      tr('待识星 · 目前使用方向估算','Ready to scan · using orientation estimates');
    if(result&&Number.isFinite(result.confidence))text+='\n'+tr('置信评分 ','Confidence score ')+Math.round(result.confidence*100)+'/100'+tr('（非概率）',' (not a probability)');
    if(result?.accepted)text+=' · RMS '+result.rmsPx.toFixed(2)+' px · '+tr('焦距比 ','Focal ×')+result.focalScale.toFixed(3);
    if(result&&Number.isInteger(result.inliers))text+=' · '+result.inliers+tr(' 颗匹配',' matched stars');
    if(result&&Number.isFinite(result.rmsPx))text+=' · '+tr('残差 ','RMS ')+result.rmsPx.toFixed(2)+' px';
    $('visionStatus').textContent=text;
  }
  function recognize(){
    cancelVisionWork();
    // Rebuild the catalog for the exposure attempt, not a historic map time.
    setDate(Date.now(),true);
    const initial=visionContext(),ticket=vision.begin(initial);
    schedule();
    if(ticket===null)return;
    if(initial.now-sensorAt>1500){vision.fail(ticket,'stale_sensor');schedule();return}
    const job={id:0,kind:'animation',timeout:0};captureJob=job;
    const capture=()=>{
      if(captureJob!==job||!vision.isCurrent(ticket))return;
      clearTimeout(job.timeout);captureJob=null;
      const current=visionContext();
      if(!vision.capture(ticket,current)){schedule();return}
      if(current.now-sensorAt>1500){vision.fail(ticket,'stale_sensor');schedule();return}
      const geometry=P.coverGeometry(view.clientWidth,view.clientHeight,fov,video.videoWidth,video.videoHeight,640);
      if(!geometry){vision.fail(ticket,'camera_not_ready');schedule();return}
      const work={canvas:document.createElement('canvas'),image:null,timer:0,apply:0};
      visionWork=work;
      try{
        work.canvas.width=geometry.width;work.canvas.height=geometry.height;
        const pixels=work.canvas.getContext('2d',{willReadFrequently:true});
        if(!pixels)throw Error('No canvas context');
        // Read the rear video only. The overlay canvas and UI never enter the solver.
        pixels.drawImage(video,geometry.sx,geometry.sy,geometry.sw,geometry.sh,0,0,geometry.width,geometry.height);
        work.image=pixels.getImageData(0,0,geometry.width,geometry.height);
        const stars=SkyImageCatalog(sky),prior=current.frame;
        work.timer=setTimeout(()=>{
          if(visionWork!==work||!vision.isCurrent(ticket)){releasePixels(work);return}
          let result;
          try{result=StarVision.solve({image:work.image,stars,frame:prior,focal:geometry.focal})}
          catch{result={accepted:false,reason:'processing_error'}}
          finally{releasePixels(work)}
          // Yield once to let pending sensor and lifecycle events invalidate a
          // solution computed while the main thread was occupied.
          const solvedAt=performance.now(),sampleBeforeYield=sensorSequence;
          const apply=()=>{
            if(visionWork!==work)return;
            // A new IMU event must reach JavaScript after the solve. Otherwise
            // a moved phone could appear unchanged while computation blocked
            // event delivery. Sparse-event browsers conservatively fall back.
            if(result.accepted&&sensorSequence===sampleBeforeYield){
              if(performance.now()-solvedAt<350){work.apply=requestAnimationFrame(apply);return}
              visionWork=null;vision.fail(ticket,'stale_sensor');schedule();return;
            }
            visionWork=null;
            const live=visionContext(),accepted=vision.complete(ticket,result,live);
            if(accepted){
              const lease=vision.current(live);
              const remaining=lease?vision.policy.maxAgeMs-(live.now-lease.now):0;
              visionExpiry=setTimeout(()=>{vision.current(visionContext());schedule()},Math.max(0,remaining)+1);
            }
            schedule();
          };
          work.apply=requestAnimationFrame(apply);
        },0);
      }catch{
        releasePixels(work);visionWork=null;vision.fail(ticket,'invalid_image');schedule();
      }
    };
    // Prefer a newly presented video frame. Older browsers use the latest
    // decoded frame on the next display turn; exposure/IMU sync is approximate.
    if(typeof video.requestVideoFrameCallback==='function'){
      job.kind='video';job.id=video.requestVideoFrameCallback(capture);
    }else job.id=requestAnimationFrame(capture);
    job.timeout=setTimeout(()=>{
      if(captureJob!==job)return;
      cancelVisionWork();vision.fail(ticket,'frame_timeout');schedule();
    },1500);
  }
  let autoTimer=null,lastTalk=0,lastPulse=0,bin=-1;
  const flags={};
  function flag(id,on){
    flags[id]=on;$(id).setAttribute('aria-pressed',String(on));
  }
  function stopLoop(){
    clearInterval(autoTimer);autoTimer=null;flag('autoVision',false);
  }
  $('autoVision').onclick=()=>{
    if(autoTimer){stopLoop();clearVision();return}
    if(!visionContext().valid){message(tr('请先校准并开启实景','Align and enable AR first'),3000);return}
    flag('autoVision',true);
    const tick=()=>{
      if(!dlg.open||document.hidden||mode!=='ar'){stopLoop();return}
      if(visionContext().valid&&vision.status.phase!=='working'&&jitter<1.8)recognize();
    };
    autoTimer=setInterval(tick,6000);tick();
  };
  function quiet(){
    if(flags.voice23)window.speechSynthesis?.cancel();
    for(const id of ['scan23','voice23','buzz23','lines23','low23'])flag(id,false);
    video.style.filter='';scene=null;bin=-1;
  }
  for(const id of ['voice23','buzz23','lines23','scan23','low23'])$(id).onclick=async()=>{
    const on=!flags[id];
    if(on&&((id==='voice23'&&!window.speechSynthesis)||(id==='buzz23'&&!navigator.vibrate)||(id==='low23'&&!stream)||(id==='scan23'&&(!tracking||!aligned)))){
      message(tr('需要已校准的设备及对应功能支持','Requires calibration and device support'),3200);return;
    }
    flag(id,on);
    if(id==='voice23'&&!on)window.speechSynthesis?.cancel();
    if(id==='buzz23'&&on)navigator.vibrate(45);
    if(id==='scan23'){bin=-1;if(on)tune(false)}
    if(id==='low23'){
      video.style.filter=on?'brightness(1.8) contrast(1.2)':'';
      try{
        const track=stream.getVideoTracks()[0],r=track.getCapabilities().exposureCompensation;
        if(r)await track.applyConstraints({advanced:[{exposureCompensation:Math.min(r.max,Math.max(r.min,on?1:0))}]});
      }catch{}
    }
    scene=null;schedule();
  };
  function feedback(goal,nav){
    if(!tracking||document.hidden||!aligned||performance.now()-sensorAt>1500)return;
    const now=performance.now();
    if(flags.scan23&&frame.alt>=0&&jitter<2.2){
      const b=Math.round(frame.az/5)%72;
      if(bin!==b){Events.recordRidge(frame.az,frame.alt);bin=b}
      $('findMsg').textContent=tr('沿轮廓慢扫 · 校准中停止 ','Sweep skyline · Stop in calibration ')+Events.ridges.size+'/72';
    }
    if(!nav||!valid(goal))return;
    if(flags.voice23&&now-lastTalk>4500&&!window.speechSynthesis.speaking){
      const sentence=new SpeechSynthesisUtterance(instructions(goal,nav).split('\n').at(-1));
      sentence.lang=tr('zh-CN','en-US');lastTalk=now;window.speechSynthesis.speak(sentence);
    }
    if(flags.buzz23&&nav.separation<12&&now-lastPulse>(nav.separation<2?650:1600)){
      lastPulse=now;navigator.vibrate(nav.separation<2?[45,55,45]:25);
    }
  }
  $('visionSolve').onclick=recognize;
  $('visionReset').onclick=()=>{stopLoop();clearVision()};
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
    objects=[...sky.planets,...catalog,...(typeof Cosmos==='undefined'?[]:Cosmos.objects)].filter(valid).map(o=>({o,v:P.direction(o.az,o.alt)}));
    if(typeof Depth!=='undefined'){
      for(const o of Depth.field(viewZoom,target))objects.push({o,v:o.direction});
    }
    segments=[];labelsCN=[];
    for(const pattern of (flags.lines23?bothFigures:charts())){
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
          if(last&&last[2]>=0&&u>=0)segments.push([last,v,!!pattern.zh,pattern]);
          last=v;
        }
      }
      if(count&&(flags.lines23||eastern&&(pattern.rank<=2||isFocus(pattern))))labelsCN.push({pattern,name:groupTitle(pattern),v:centre.map(k=>k/count)});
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
    let correction=vision.current(visionContext());
    if(correction){
      const adjusted=StarVision.correctFrame(frame,correction.prior,correction.solved);
      if(Number.isFinite(P.frameDistance(frame,adjusted)))frame=adjusted;
      else{clearVision('invalid_solution');correction=null}
    }
    const ready=mode==='manual'||(tracking&&aligned);
    const f=viewZoom*P.focal(w,h,fov,stream?video.videoWidth:0,stream?video.videoHeight:0)*(correction?correction.result.focalScale:1);
    const project=v=>P.project(frame,v,f);
    const goal=lookup(target);
    $('findCity').textContent=cityName(site)+' · '+local().slice(11);
    $('bearing').textContent=ready?place(frame):tr('等待校准','Not aligned');
    $('findMsg').textContent=notice||(!ready?tr('请点「校准」设置正北。','Calibrate to set true north.'):
      mode==='manual'?tr('拖动看星空，点体感跟随手机 · 请勿对准太阳','Drag to explore. Motion follows your phone. Avoid the Sun.'):
      frame.alt<0?tr('镜头朝下，请抬向天空。','Point the back of your phone above the horizon.'):
      correction?tr('图像辅助修正 · 请勿对准太阳','Image-assisted positions · Avoid the Sun'):
      tr('按方向估算 · 请勿对准太阳','Estimated positions · Avoid the Sun'));
    paintVision();
    points=[];near=null;
    if(ready){
      let closest,dist=Infinity;
      if(flags.lines23){
        for(const group of labelsCN){const p=project(group.v);if(p&&Math.hypot(p.x,p.y)<dist){closest=group;dist=Math.hypot(p.x,p.y)}}
        if(closest){
          c.beginPath();
          for(const [a,b,,pattern] of segments)if(pattern===closest.pattern){
            const p=project(a),q=project(b);if(p&&q){c.moveTo(p.x,p.y);c.lineTo(q.x,q.y)}
          }
          c.strokeStyle='#7bffcb';c.lineWidth=3;c.stroke();
          $('findMsg').textContent=tr('视野中心附近 · ','Near center · ')+closest.name;
        }
      }
      if($('lines').checked){
        for(const chinese of [false,true]){
          c.beginPath();
          for(const [a,b,old] of segments){
            if(old!==chinese)continue;
            const p=project(a),q=project(b);
            if(p&&q){c.moveTo(p.x,p.y);c.lineTo(q.x,q.y)}
          }
          c.lineWidth=1;c.strokeStyle=chinese?'#edc98dbb':stream?'#89cdff99':'#77b4ef70';c.stroke();
        }
      }
      for(let i=0;i<360;i+=3){
        const a=project(P.direction(i,0)),b=project(P.direction(i+3,0));
        if(a&&b)line(c,a.x,a.y,b.x,b.y,'#69ddd3b0',1.5);
      }
      if(typeof HeritageSky!=='undefined'&&$('xiuGrid').checked)HeritageSky.draw(c,o=>project(P.direction(o.az,o.alt)));
      if(typeof Events!=='undefined')Events.skyline(c,h=>project(P.direction(h.az,h.alt)));
      const labels=[],matched=new Set(correction?.result.matches?.map(m=>m.id));
      let best=Infinity;
      for(const {o,v} of objects){
        if(o.kind&&o.id!==target&&!$(o.kind+'Layer').checked)continue;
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
        else if(o.kind)ring(c,x,y,7,o.color,1.5);
        else if(stream)ring(c,x,y,r+1,o.color+'df',1);
        else dot(c,x,y,r,o.color+(o.mag>4?'bc':'ff'));
        if(matched.has(o.id))ring(c,x,y,9,'#8bffd4',1.6);
        if(o.id===target)ring(c,x,y,13,'#ffe198',2);
        if(o.id===target||($('labels').checked&&(!o.vector||o.kind||names[o.id]||matched.has(o.id))))labels.push({o,x,y:y+21});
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
    feedback(goal,nav);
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
    $('findAtlas').disabled=!(goal||near);
    $('directions').textContent=goal?instructions(goal,nav):near?place(near):
      tr('轻点星点或搜索目标','Tap a star or search for a target');
    if(!$('tuning').hidden){
      const ref=valid(goal)&&goal.alt>=5&&goal.alt<=80&&!goal.kind;
      $('ridgeSample').disabled=!tracking||!aligned||frame.alt<0;
      $('poseHealth').textContent=tracking?[(relative?tr('相对','Relative'):tr('绝对','Absolute')),tr('帧间变化 ','Motion ')+jitter.toFixed(2)+'°',tr('样本年龄 ','Sample age ')+Math.round(performance.now()-sensorAt)+' ms',fit?'3D RMS '+fit.rms.toFixed(2)+'°':tr('参考星 ','Stars ')+refs.size].join(' · '):'';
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
    return place(goal)+' · Δ '+nav.separation.toFixed(1)+'°'+(steps.length?'\n'+steps.join(' · '):'');
  }
  function choose(id){
    target=id;scene=null;
    const o=lookup(id);
    if(mode==='manual'&&valid(o)){az=o.az;alt=o.alt}
    schedule();
  }
  function tune(open){
    if(open)clearVision('calibration_changed',true);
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
    clearVision('calibration_changed',true);
    fit=null;refs.clear();offset=P.delta(heading,raw.az);aligned=true;tune(false);
    message(tr('方位已校准','Heading calibrated'),2500);
  }
  $('calibrate').onclick=()=>tune(true);
  $('tuneDone').onclick=()=>tune(false);
  $('setNorth').onclick=()=>calibrate(0);
  $('setReference').onclick=()=>{
    if(!tracking)return;
    const raw=feed.frame(),goal=lookup(target);
    const r=Alignment.add(refs,raw,goal);
    if(!r){$('alignHint').textContent=tr('对准相距较远的第二颗星并重试。','Recenter a widely separated reference.');return}
    clearVision('calibration_changed',true);fit=r.fit;offset=r.offset;aligned=true;tune(false);
    message(fit?tr('三轴已校准','3-axis fit')+' · RMS '+fit.rms.toFixed(2)+'°':tr('方位已校准，请再选一颗亮星。','Bearing aligned. Choose another bright star.'),4500);
  };
  $('ridgeSample').onclick=()=>{
    if(!tracking||!aligned||performance.now()-sensorAt>1600)return;
    const f=frameNow();if(f.alt<0)return;
    Events.recordRidge(f.az,f.alt);tune(false);message(tr('已记录地景 ','Skyline recorded ')+place(f),3200);
  };
  $('clearRidge').onclick=()=>{Events.resetRidge();tune(false);message(tr('已清除精细采样','Fine samples cleared'),2400)};
  $('offset').oninput=e=>{fit=null;refs.clear();clearVision('calibration_changed',true);offset=+e.target.value;aligned=true;$('offsetVal').textContent=offset.toFixed(1)+'°';schedule()};
  $('lens').oninput=e=>{clearVision('calibration_changed',true);fov=+e.target.value;$('fovVal').textContent=fmt(fov);schedule()};
  $('resetTune').onclick=()=>{fit=null;refs.clear();clearVision('calibration_changed',true);offset=0;aligned=!relative;fov=68;tune(true)};
  $('findPlace').onclick=()=>$('locationBtn').click();
  $('placeDialog').addEventListener('close',schedule);
  $('findSearch').onclick=()=>$('searchBtn').click();
  $('findAtlas').onclick=()=>{const o=lookup(target)||near;if(o)openGuide(o.id)};
  $('guideLocate').addEventListener('click',()=>{if(dlg.open)dlg.close()});
  $('unlock').onclick=()=>choose(null);
  $('aimName').onclick=()=>{if(target!==null)choose(target);else if(near)choose(near.id)};
  function stopVideo(){
    stopLoop();quiet();clearVision();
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
    refs.clear();fit=null;jitter=0;previousFrame=null;offset=0;tune(false);
    setMode('manual');message(reason,reason?7500:0);
  }
  function onData(sample){
    if(!sample){
      manual(tr('没有方向数据，请检查权限或改用手机浏览器。可拖动手动寻星。','No sensor data. Check permissions or open in a mobile browser. Drag for manual mode.'));
      return;
    }
    sensorAt=performance.now();sensorSequence++;
    const current=feed.frame();
    if(previousFrame&&current)jitter=.8*jitter+.2*P.frameDistance(current,previousFrame);
    previousFrame=current;
    if(!tracking){
      tracking=true;relative=sample.source==='relative';
      aligned=!relative||followSky.aligned;
      fit=followSky.fit||null;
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
  video.onresize=()=>{clearVision('view_changed',true);schedule()};
  window.screen?.orientation?.addEventListener?.('change',()=>{clearVision('view_changed',true);schedule()});
  $('language').addEventListener('click',schedule);
  // Digital zoom crops the camera and the projected chart by the same
  // factor. Recognition and calibration continue to use the full sensor.
  let viewZoom=1,pinch=0,initialZoom=1;
  const touches=new Map();
  function setScale(value){
    viewZoom=Math.max(1,Math.min(12,value));scene=null;
    $('findReset').textContent=Number(viewZoom.toFixed(1))+'×';
    $('findMinus').disabled=viewZoom<=1;$('findPlus').disabled=viewZoom>=12;
    video.style.transform='scale('+viewZoom+')';schedule();
  }
  $('findPlus').onclick=()=>setScale(viewZoom*1.45);
  $('findMinus').onclick=()=>setScale(viewZoom/1.45);
  $('findReset').onclick=()=>setScale(1);
  function spacing(){
    const [a,b]=touches.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  view.onpointerdown=e=>{
    if(e.button!==0||touches.size>=2)return;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    view.setPointerCapture(e.pointerId);
    if(touches.size===2){pinch=spacing();initialZoom=viewZoom;drag=null;return}
    drag={x:e.clientX,y:e.clientY,az,alt,moved:false};
  };
  view.onpointermove=e=>{
    if(!touches.has(e.pointerId))return;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){setScale(initialZoom*spacing()/pinch);return}
    if(!drag)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)>5)drag.moved=true;
    if(mode!=='manual'||!drag.moved)return;
    const k=1/(viewZoom*rad*P.focal(view.clientWidth,view.clientHeight,fov));
    az=P.wrap(drag.az-x*k/Math.max(.18,Math.cos(drag.alt*rad)));
    alt=Math.max(-10,Math.min(90,drag.alt+y*k));schedule();
  };
  view.onpointerup=e=>{
    if(!touches.delete(e.pointerId)||!drag)return;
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
  view.onpointercancel=view.onlostpointercapture=e=>{if(touches.delete(e.pointerId))drag=null};
  view.onkeydown=e=>{
    if(mode!=='manual'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    az=P.wrap(az+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0));
    alt=Math.max(-10,Math.min(90,alt+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0)));schedule();
  };
  let returnTime=null;
  function enter(){
    // Live finder temporarily owns the clock. Keep the user's manual preview.
    returnTime=typeof previewPinned!=='undefined'&&previewPinned&&!follow?instant:null;
    change(Date.now(),true);
    openDialog('finder');setScale(1);manual();
    az=0;alt=30;choose(selected);
    message(tr('请确认观测地。体感使用方向传感器，AR 另用后摄，画面仅留在本机。请勿对准太阳。','Check your location. Motion uses orientation. AR also uses local rear video. Avoid the Sun.'),8500);
    clock=setInterval(()=>{if(dlg.open&&!document.hidden){setDate(Date.now(),true);schedule()}},10000);
  }
  function leave(){
    clearInterval(clock);manual();drag=null;touches.clear();
    if(scheduled)cancelAnimationFrame(scheduled);
    scheduled=0;scene=null;objects=segments=points=[];
    if(returnTime!==null){
      const time=returnTime;returnTime=null;
      change(time);
    }
  }
  $('finderBtn').onclick=$('navigateBtn').onclick=enter;
  dlg.onclose=leave;
  document.addEventListener('visibilitychange',()=>{
    if(dlg.open&&document.hidden)manual(tr('已暂停。请重新开启体感或 AR。','Paused. Tap Motion or AR to restart.'));
  });
  window.addEventListener('pagehide',()=>{if(dlg.open)manual()});
  new ResizeObserver(()=>{clearVision('view_changed',true);schedule()}).observe(view);
  return choose;
})();
