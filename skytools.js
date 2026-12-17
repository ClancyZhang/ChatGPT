// Home-chart tools share the active sky and pose with the main renderer.
skyTools=(()=>{
  let target=null,quiet=false,wasBig=false,sign=1;
  const badge=$('routeBadge'),bar=$('travelBar'),field=$('field');
  bar.hidden=badge.hidden=true;
  function endRoute(){
    target=null;badge.hidden=true;
  }
  $('skyRoute').onclick=()=>{
    if(selected===null||selected==='Sun')return;
    target=selected;select(null,false);
    if(!followSky.enabled)$('followHeading').click();
    else if(followSky.held)$('holdMotion').click();
    field.scrollIntoView({block:'center'});
    queueDraw();
  };
  badge.onclick=()=>{endRoute();queueDraw()};
  function arrow(c,pose,X,Y){
    if(target===null)return;
    const o=mapObject(target);
    if(!o){endRoute();return}
    const {angle,separation}=Pointing.guide(pose,o);
    const below=o.alt<0,blocked=o.alt<=Events.obstruction(o.az),found=separation<=2;
    const message=below?tr('地平线下','Below horizon'):blocked?tr('地景遮挡','Obstructed'):found?tr('已对准','On target'):
      separation>179?tr('向后转','Turn around'):separation.toFixed(1)+'°';
    const text=(follow?'':tr('预览 · ','Preview · '))+o.name+' · '+message+'  ×';
    if(badge.textContent!==text)badge.textContent=text;
    badge.hidden=false;
    if(below)return;
    c.save();c.strokeStyle='#ffda8b';c.fillStyle='#ffda8b';
    if(found)ring(c,0,0,22,'#ffda8b',2);
    else{
      // Project the great-circle tangent onto the phone axes, including roll.
      c.rotate(separation>179?0:angle);
      c.translate(Math.min(78,X*.48,Y*.4,27+separation*1.4),0);
      c.beginPath();c.moveTo(11,0);c.lineTo(-9,-8);c.lineTo(-5,0);c.lineTo(-9,8);c.closePath();
      c.lineWidth=4;c.strokeStyle='#102637';c.stroke();c.fill();
    }
    c.restore();
  }
  function focus(on){
    if(quiet===on)return;
    const body=document.body;
    if(on){
      wasBig=body.classList.contains('big');
      if(!wasBig)$('expand').click();
      if(!$('options').hidden)$('layersBtn').click();
      if(selected!==null)select(null,false);
      // Best-effort native full screen. CSS alone works in standalone views.
      try{field.requestFullscreen?.().catch(()=>{})}catch{}
    }else{
      if(document.fullscreenElement===field)document.exitFullscreen?.().catch(()=>{});
      if(!wasBig&&body.classList.contains('big'))$('expand').click();
    }
    quiet=on;body.classList.toggle('quiet',on);
    $('leaveQuiet').hidden=!on;queueDraw();
  }
  $('immerse').onclick=()=>focus(true);
  $('leaveQuiet').onclick=()=>focus(false);
  document.addEventListener('fullscreenchange',()=>{
    if(!document.fullscreenElement&&quiet)focus(false);
  });
  function sync(){
    if(bar.hidden)return;
    const tracked=trackingTime&&mapObject(selected);
    const info=tracked?tracked.name+' '+tracked.alt.toFixed(1)+'°'+(tracked.alt<0?tr(' 地平线下',' Below horizon'):tracked.alt<=Events.obstruction(tracked.az)?tr(' 遮挡',' Blocked'):'')+' · ':'';
    $('travelDate').textContent=info+(follow?tr('实时','Live'):tr('预览','Preview'))+' · '+local().replace('T',' ');
    $('travelPlay').textContent=timer?tr('暂停','Pause'):sign>0?tr('快进','Play'):tr('倒放','Reverse');
  }
  function travel(show){
    bar.hidden=!show;$('travelBtn').setAttribute('aria-expanded',String(show));
    if(!show){stopPlayback();Passages.clear();queueDraw()}
    if(!show)trackingTime=false;
    $('field').classList.toggle('locked23',trackingTime);
    sync();
  }
  $('followTime').onclick=()=>{
    if(selected===null)return;
    if(followSky.enabled){
      const magnification=zoom;
      followSky.stop();zoom=magnification;
    }
    trackingTime=true;
    travel(true);draw();
  };
  $('travelBtn').onclick=()=>travel(bar.hidden);
  $('travelClose').onclick=()=>travel(false);
  $('travelDate').onclick=()=>$('editTime').click();
  const stride=()=>sign*Number($('timeStride').value||60)*min;
  function step(direction){sign=direction;change(instant+stride());sync()}
  $('travelBack').onclick=()=>step(-1);
  $('travelAhead').onclick=()=>step(1);
  $('travelPlay').onclick=()=>{
    if(timer)stopPlayback();
    else{
      startPlayback(stride,600);
      setDate(instant+stride());
    }
    sync();
  };
  $('travelNow').onclick=()=>{sign=1;change(Date.now(),true)};
  return {get target(){return target},arrow,endRoute,focus,sync,travel,get quiet(){return quiet},get traveling(){return !bar.hidden}};
})();
