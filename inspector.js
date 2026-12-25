// Planet maps are local; the synthetic star surface and lighting are illustrative.
const Inspector=(()=>{
  // A single list for the atlas, global search, map and observing planner.
  const storeKey='star-atlas.watch.v2',liked=new Set();
  const resolve=id=>mapObject(typeof id==='string'&&/^\d+$/.test(id)?Number(id):id);
  // Keep unsaved changes separate from the last list read from this origin.
  const pending=new Map();
  function readSaved(){
    const raw=localStorage.getItem(storeKey);
    function older(key){
      try{
        const ids=JSON.parse(localStorage.getItem(key));
        if(Array.isArray(ids))return ids;
      }catch{}
      return [];
    }
    // An explicitly empty v2 list supersedes both older lists.
    const ids=raw==null?[...older('star-atlas.watch.v1'),...older('atlas.favourites')]:JSON.parse(raw);
    if(!Array.isArray(ids))throw Error('Invalid watchlist');
    const latest=new Set();
    for(const id of ids){
      if(typeof id!=='number'&&typeof id!=='string')throw Error('Invalid favourite');
      const o=resolve(id);
      if(o)latest.add(o.id);
    }
    for(const [id,on] of pending)if(on)latest.add(id);else latest.delete(id);
    return latest;
  }
  function replace(ids){
    liked.clear();
    for(const id of ids)liked.add(id);
  }
  function reload(){
    try{replace(readSaved());return true}catch{return false}
  }
  reload();
  function entries(){
    reload();
    return Array.from(liked,resolve).filter(Boolean);
  }
  function persist(ids){
    localStorage.setItem(storeKey,JSON.stringify([...ids]));
    pending.clear();replace(ids);
  }
  // Import only updates memory after a successful write, so quota failures are retryable.
  function mergeSaved(ids){
    if(!ids.length)return;
    const combined=readSaved();
    for(const id of ids){
      const o=resolve(id);
      if(o)combined.add(o.id);
    }
    persist(combined);
    if(selected!=null&&resolve(selected))quick(resolve(selected));
  }
  function toggle(id){
    const o=resolve(id);if(!o)return false;
    // Apply the action shown by this tab, even if a storage event is still queued.
    const on=!liked.has(o.id);
    pending.set(o.id,on);
    let saved=false;
    if(reload()){
      try{persist(new Set(liked));saved=true}catch{}
    }else if(on)liked.add(o.id);else liked.delete(o.id);
    if(o.id===selected)quick(o);
    return saved;
  }
  function quick(o){
    const active=liked.has(o.id);
    $('quickSave').textContent=active?tr('★ 已收藏','★ Saved'):tr('☆ 收藏','☆ Save');
    if(pending.has(o.id))$('quickSave').textContent+=tr(' · 仅本次',' · Session only');
    $('quickSave').setAttribute('aria-pressed',String(active));
  }
  $('quickSave').onclick=()=>toggle(selected);
  window.addEventListener('storage',e=>{
    if(e.key!==null&&e.key!==storeKey)return;
    if(!reload())return;
    const current=selected!=null&&resolve(selected);
    if(current)quick(current);
    if(item&&$('guideDialog').open)show(item);
    for(const button of document.querySelectorAll('[data-act^="favourite:"]')){
      const o=resolve(button.dataset.act.slice('favourite:'.length));
      if(!o)continue;
      const on=liked.has(o.id);
      button.textContent=on?'★':'☆';
      button.setAttribute('aria-pressed',String(on));
    }
  });
  let only=false,anchor=null,item,data;
  function filter(objects,saved){
    for(const o of entries())if(!objects.includes(o))objects.push(o);
    const keep=objects.filter(o=>liked.has(o.id));
    only=!!saved&&keep.length>0;
    if(only)objects.splice(0,objects.length,...keep);
  }
  function show(o){
    item=o;
    $('orbitView').hidden=!!o.kind;
    $('likeStar').textContent=liked.has(o.id)?tr('★ 已收藏','★ Saved'):tr('☆ 收藏','☆ Save');
    if(pending.has(o.id))$('likeStar').textContent+=tr(' · 仅本次',' · Session only');
    $('savedOnly').textContent=only?tr('全部','All'):tr('观测清单','My list')+' '+liked.size;
    $('savedOnly').disabled=!liked.size;
    $('savedOnly').setAttribute('aria-pressed',String(only));
    $('angleAnchor').textContent=anchor?tr('结束测角','End measure'):tr('测角起点','Measure');
    const value=$('separation');
    value.textContent='';
    if(anchor){
      const a=Pointing.direction(anchor.az,anchor.alt),b=Pointing.direction(o.az,o.alt);
      const theta=Math.acos(Math.max(-1,Math.min(1,a.reduce((sum,x,i)=>sum+x*b[i],0))))/rad;
      value.textContent=anchor.id===o.id?tr('切换天体查看角距离','Choose a second object'):anchor.name+' ↔ '+o.name+' · '+theta.toFixed(2)+'°';
    }
  }
  $('likeStar').onclick=()=>{
    const temporary=!toggle(item.id);
    if(only)openGuide(item.id,only);else show(item);
    if(temporary)$('separation').textContent=tr('未能写入本机，仅本次有效。','Storage unavailable. Session only.');
  };
  $('savedOnly').onclick=()=>openGuide(item.id,!only);
  $('angleAnchor').onclick=()=>{anchor=anchor?null:item;show(item)};
  $('guideDialog').addEventListener('close',()=>{anchor=null});
  const dialog=$('lookDialog'),stage=$('lookStage'),canvas=$('globe'),img=$('largePhoto');
  let model=false,zoom=1,dx=0,dy=0,yaw=0,pitch=0,auto=false,raf=0,last=0,texture;
  const pointers=new Map(),size=400;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function surface(o){
    const map=new Uint8ClampedArray(512*256*3);
    const star=!!o.vector||o.id==='Sun',giant=['Jupiter','Saturn','Neptune','Uranus','Venus'].includes(o.id);
    const base=[1,3,5].map(i=>parseInt(o.color.slice(i,i+2),16));
    let seed=Number(o.id)||o.id.charCodeAt(0);
    const noise=()=>((seed=seed*16807%2147483647)/2147483647-.5);
    for(let y=0,k=0;y<256;y++)for(let x=0;x<512;x++){
      const a=x*tau/512,b=y*Math.PI/256;
      const u=Math.sin(a)*Math.sin(b),v=Math.cos(a)*Math.sin(b),w=Math.cos(b);
      const wave=Math.sin(17*u+8*v+Math.sin(25*w))+Math.cos(21*v+12*w+Math.sin(16*u));
      const fine=Math.sin(82*u+15*wave)*Math.cos(118*v+5*w);
      const belt=b*42+wave*.4;
      let light=star?.9+.09*wave+.11*fine+.2*noise():giant?.89+.09*Math.cos(belt)+.07*Math.sin(belt*.26)+noise()*.028:.78+.14*wave+.065*fine+noise()*.18;
      if(star&&wave>1.83&&w<.55&&w>-.45)light*=.55;
      const spot=o.id==='Jupiter'&&((x-285)/22)**2+((y-154)/9)**2<1;
      for(let j=0;j<3;j++)map[k++]=spot?[206,102,67][j]:base[j]*light;
    }
    return map;
  }
  function sphere(){
    const c=canvas.getContext('2d'),image=c.createImageData(size,size),buf=image.data;
    const sat=item.id==='Saturn',star=!!item.vector||item.id==='Sun',r=(sat?89:168)*zoom;
    const cp=Math.cos(pitch),sp=Math.sin(pitch);
    for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k+=4){
      const x=(i-size/2)/r,y=(j-size/2)/r,q=1-x*x-y*y,z=q>=0?Math.sqrt(q):-2;
      if(sat&&Math.abs(sp)>.006){
        const d=Math.sqrt(x*x+y*y/(sp*sp));
        if(d>1.18&&d<2.18&&(-y*cp/sp)>z&&Math.abs(d-1.83)>.033){
          const value=(.68+.13*Math.sin(d*88)+.1*Math.cos(d*27))*(d>1.85?.72:1);
          buf[k]=245*value;buf[k+1]=219*value;buf[k+2]=173*value;buf[k+3]=238;continue;
        }
      }
      if(q<0){
        if(star){buf[k]=255;buf[k+1]=213;buf[k+2]=156;buf[k+3]=113*Math.exp(q*13)}
        continue;
      }
      const lon=Math.atan2(x,z*cp-y*sp)+yaw,lat=Math.asin(clamp(y*cp+z*sp,-1,1));
      const u=256+lon*512/tau,v=clamp(128+lat*256/Math.PI,0,254.999);
      const ix=Math.floor(u)&511,iy=Math.floor(v),fx=u-Math.floor(u),fy=v-iy;
      const a=3*(ix+512*iy),b=3*(((ix+1)&511)+512*iy);
      const L=star?.54+.62*Math.sqrt(z):.15+.95*Math.max(0,-.54*x-.34*y+.77*z);
      for(let l=0;l<3;l++){
        const upper=texture[a+l]*(1-fx)+texture[b+l]*fx;
        const lower=texture[a+1536+l]*(1-fx)+texture[b+1536+l]*fx;
        buf[k+l]=(upper*(1-fy)+lower*fy)*L;
      }
      buf[k+3]=255;
    }
    c.putImageData(image,0,0);
  }
  function drawLook(){
    if(model)sphere();
    else{
      dx=clamp(dx,-stage.clientWidth*(zoom-1)/2,stage.clientWidth*(zoom-1)/2);
      dy=clamp(dy,-stage.clientHeight*(zoom-1)/2,stage.clientHeight*(zoom-1)/2);
      img.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
    }
  }
  function tick(ms){
    if(!auto||!dialog.open)return;
    if(ms-last>=50){yaw+=.00032*Math.min(100,ms-last);drawLook();last=ms}
    raf=requestAnimationFrame(tick);
  }
  function spin(on){
    cancelAnimationFrame(raf);auto=on;
    $('spin').textContent=auto?tr('暂停','Pause'):tr('自动环绕','Auto orbit');
    if(on)raf=requestAnimationFrame(tick);
  }
  function reset(){
    zoom=1;dx=dy=yaw=0;pitch=item.id==='Saturn'?.38:.1;drawLook();
  }
  function open(orbit){
    model=orbit;spin(false);
    $('lookTitle').textContent=item.name+tr(orbit?' · 三维示意':' · 观测影像',orbit?' · 3D model':' · Image');
    img.hidden=$('fullPhoto').hidden=orbit;canvas.hidden=$('spin').hidden=!orbit;
    if(orbit){
      canvas.width=canvas.height=size;texture=surface(item);
      if(planetMaps[item.id]){
        const source=item.id,bitmap=document.createElement('img');
        bitmap.onload=()=>{
          if(!dialog.open||!model||source!==item.id)return;
          const tile=document.createElement('canvas');tile.width=512;tile.height=256;
          const cx=tile.getContext('2d');cx.drawImage(bitmap,0,0);
          const pixels=cx.getImageData(0,0,512,256).data;
          for(let j=0,k=0;j<pixels.length;j+=4){texture[k++]=pixels[j];texture[k++]=pixels[j+1];texture[k++]=pixels[j+2]}
          $('lookHint').textContent=tr('拖动环绕 · Solar System Scope 贴图，含艺术重建。光照与自转为演示。','Drag to orbit · Solar System Scope maps include artistic reconstructions. Lighting and spin are illustrative.');
          drawLook();
        };
        bitmap.src=planetMaps[source];
      }
      $('lookHint').textContent=tr('拖动环绕，双指缩放。颜色和纹理为示意，不代表真实表面或背面观测。','Drag to orbit. Pinch to zoom. Illustrative colors and textures. No far-side observations.');
    }else{
      const url=data.survey?data.url.replace('width=640&height=640','width=1600&height=1600'):data.url;
      $('fullPhoto').href=url;img.alt=item.name;
      $('lookHint').textContent=tr('正在加载…','Loading…');
      img.onload=()=>{$('lookHint').textContent=photoLabel(item.id,data)+' · '+data.credit+' · '+img.naturalWidth+' × '+img.naturalHeight};
      img.onerror=()=>{
        if(img.getAttribute('src')&&img.src!==data.url){img.src=data.url;return}
        $('lookHint').textContent=tr('图片加载失败，可稍后重试或打开来源。','Image unavailable. Retry later or open the source.');
      };
      img.src=url;
    }
    dialog.showModal();reset();
  }
  function scale(f){zoom=clamp(zoom*f,model?.6:1,model?3:8);drawLook()}
  $('magnify').onclick=$('photoFrame').onclick=()=>open(false);
  $('orbitView').onclick=()=>open(true);
  $('spin').onclick=()=>spin(!auto);
  $('lookReset').onclick=reset;$('lookIn').onclick=()=>scale(1.3);$('lookOut').onclick=()=>scale(1/1.3);
  stage.onwheel=e=>{e.preventDefault();scale(e.deltaY<0?1.15:1/1.15)};
  stage.onpointerdown=e=>{
    if(pointers.size>=2)return;
    spin(false);stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  };
  stage.onpointermove=e=>{
    const old=pointers.get(e.pointerId);
    if(!old)return;
    const x=e.clientX,y=e.clientY;
    if(pointers.size===2){
      const [u,v]=[...pointers.values()].find(p=>p!==old);
      scale(Math.hypot(x-u,y-v)/Math.max(1,Math.hypot(old[0]-u,old[1]-v)));
    }else{
      if(model){yaw-=(x-old[0])*.012/zoom;pitch=clamp(pitch+(y-old[1])*.012/zoom,-Math.PI/2,Math.PI/2)}
      else{dx+=x-old[0];dy+=y-old[1]}
      drawLook();
    }
    pointers.set(e.pointerId,[x,y]);
  };
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId);
  dialog.addEventListener('close',()=>{spin(false);pointers.clear();img.onload=img.onerror=null;img.removeAttribute?.('src');texture=null});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)spin(false)});
  function globe(id){
    const prev=item;
    item={id,name:id==='Earth'?tr('地球','Earth'):tr(bodies[id][0],id),color:id==='Earth'?'#76abff':bodies[id][1]};
    open(true);dialog.addEventListener('close',()=>{item=prev},{once:true});
  }
  return {globe,show,filter,entries,resolve,toggle,quick,mergeSaved,has:id=>liked.has(id),photo(info){data=info}};
})();
