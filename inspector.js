// Planet maps are local; the synthetic star surface and lighting are illustrative.
const Inspector=(()=>{
  // A single list for the atlas, global search, map and observing planner.
  const storeKey='star-atlas.watch.v2',liked=new Set();
  const resolve=id=>mapObject(typeof id==='string'&&/^\d+$/.test(id)?Number(id):id);
  // Only this database commits edits. v2/v1 are read-only migration inputs.
  // Never alternate between independent writers when an API is unavailable.
  const database='star-atlas.watch.v3',store='lists',record='favourites';
  const oldKeys=[storeKey,'star-atlas.watch.v1','atlas.favourites'];
  const pending=new Map(),inFlight=new Set();
  let committed=new Set(),loaded=false,unavailable=false,channel,tail=Promise.resolve();
  function normalize(ids){
    if(!Array.isArray(ids))throw Error('Invalid watchlist');
    const out=new Set();
    for(const id of ids){
      if(typeof id!=='string'&&!Number.isSafeInteger(id))throw Error('Invalid favourite');
      out.add(resolve(id)?.id??id); // keep IDs outside the current catalog, including in backups
    }
    return out;
  }
  function legacy(){
    const raw=localStorage.getItem(storeKey);
    const inputs=raw===null?oldKeys.slice(1).map(k=>localStorage.getItem(k)):[raw];
    const ids=new Set();
    for(const value of inputs)if(value!==null){
      for(const id of normalize(JSON.parse(value)))ids.add(id);
    }
    return ids;
  }
  function apply(ids,{id,on}){
    if(on)ids.add(id);else ids.delete(id);
  }
  // The read, legacy import on first write, operation and put share a transaction.
  // Never await UI, crypto or timers inside the transaction.
  function transaction(edit){
    return new Promise((resolveTx,reject)=>{
      let db,tx,result,reason,done=false;
      function finish(error){
        if(done)return;
        done=true;clearTimeout(timer);db?.close();
        if(error)reject(error);else resolveTx(result);
      }
      const timer=setTimeout(()=>{
        const error=Error('Watchlist timed out');
        if(!tx)return finish(error);
        try{reason=error;tx.abort()}catch{} // already committing: wait for the real outcome
      },6000);
      let open;
      try{open=indexedDB.open(database,1)}catch(e){finish(e);return}
      open.onblocked=()=>finish(Error('Watchlist blocked'));
      open.onerror=()=>finish(open.error||Error('Cannot open watchlist'));
      open.onupgradeneeded=()=>{
        if(done){open.transaction.abort();return}
        open.result.createObjectStore(store);
      };
      open.onsuccess=()=>{
        db=open.result;
        if(done){db.close();return}
        db.onversionchange=()=>db.close();
        try{
          tx=db.transaction(store,edit?'readwrite':'readonly');
          tx.onabort=()=>finish(reason||tx.error||Error('Watchlist aborted'));
          tx.oncomplete=()=>finish();
          const table=tx.objectStore(store),request=table.get(record);
          request.onsuccess=()=>{
            try{
              const row=request.result;
              // An older, still-open page may save new IDs after migration.
              // Import additions once. Never let a stale v2 list remove newer
              // items or resurrect a favourite already removed here.
              const seen=row===undefined?new Set():normalize(row.legacySeen);
              result=row===undefined?new Set():normalize(row.ids);
              let old;
              try{old=legacy()}catch(error){
                // A damaged legacy list must not replace a good database.
                if(row===undefined)throw error;
              }
              if(old)for(const id of old)if(!seen.has(id)){
                result.add(id);seen.add(id);
              }
              if(edit){
                edit(result);
                table.put({ids:[...result],legacySeen:[...seen]},record);
              }
            }catch(e){reason=e;tx.abort()}
          };
        }catch(e){finish(e)}
      };
    });
  }
  function enqueue(fn){
    const next=tail.then(fn);
    tail=next.catch(()=>{});
    return next;
  }
  function entries(){return Array.from(liked,resolve).filter(Boolean)}
  function paintList(){
    const view=new Set(committed);
    for(const change of pending.values())apply(view,change);
    for(const change of inFlight)apply(view,change);
    liked.clear();
    for(const id of view)if(resolve(id))liked.add(id);
    const current=selected!=null&&resolve(selected);
    if(current)quick(current);
    if(item&&$('guideDialog').open)show(item);
    for(const button of document.querySelectorAll('[data-act^="favourite:"]')){
      const o=resolve(button.dataset.act.slice('favourite:'.length));
      if(!o)continue;
      const on=liked.has(o.id);
      button.textContent=(on?'★':'☆')+status(o.id);
      button.setAttribute('aria-pressed',String(on));
    }
  }
  async function readLatest(){
    try{
      committed=await transaction();unavailable=false;
    }catch{
      if(!loaded)try{committed=legacy()}catch{}
      unavailable=true;
    }
    loaded=true;paintList();
    return !unavailable;
  }
  const refresh=()=>enqueue(readLatest);
  const ready=refresh();
  function snapshot(onIncomplete){
    return enqueue(async()=>{
      const verified=await readLatest();
      if(!verified&&!confirm(tr(
        '无法核对最新收藏。仅导出本页可见的副本？可能不完整，请另存并保留旧备份。',
        'Cannot verify the latest favourites. Export this possibly incomplete copy separately and keep your old backup?'
      )))throw Error('Incomplete watchlist');
      if(!verified)onIncomplete?.();
      const ids=new Set(committed);
      for(const change of pending.values())apply(ids,change);
      return [...ids];
    });
  }
  function notify(){
    if(channel)try{channel.postMessage('refresh')}catch{}
    // No IDs in this fallback signal. It never carries authoritative state.
    try{localStorage.setItem(database+'.signal',Date.now()+'-'+Math.random())}catch{}
  }
  function save(change,imports){
    return enqueue(async()=>{
      let success=false;
      try{
        committed=await transaction(ids=>{
          for(const prior of pending.values())apply(ids,prior);
          if(change)apply(ids,change);
          if(imports)for(const id of imports)ids.add(id);
        });
        pending.clear();unavailable=false;success=true;
      }catch(e){
        if(!change)throw e;
        pending.set(change.id,change);
      }finally{
        if(change)inFlight.delete(change);
        paintList();
      }
      if(success)notify();
      return success;
    });
  }
  async function mergeSaved(ids){
    const imports=normalize(ids);
    if(imports.size)await save(null,imports);
  }
  async function toggle(id){
    const o=resolve(id);if(!o)return false;
    if(!loaded)await ready;
    // Capture the visible intent once. Replaying an inversion under a lock
    // would cancel two tabs that both clicked Save.
    const change={id:o.id,on:!liked.has(o.id)};
    inFlight.add(change);paintList();
    return save(change);
  }
  function status(id){
    if(!loaded||[...inFlight].some(c=>c.id===id))return tr(' · 处理中',' · Working');
    if(pending.has(id))return tr(' · 仅本次',' · Session only');
    if(unavailable)return tr(' · 数据待核对',' · Check storage');
    return '';
  }
  function quick(o){
    const active=liked.has(o.id);
    $('quickSave').textContent=(active?tr('★ 已收藏','★ Saved'):tr('☆ 收藏','☆ Save'))+status(o.id);
    $('quickSave').setAttribute('aria-pressed',String(active));
  }
  $('quickSave').onclick=()=>toggle(selected);
  let scheduled=false;
  function invalidate(){
    if(scheduled)return;
    scheduled=true;
    return enqueue(()=>{scheduled=false;return readLatest()});
  }
  try{
    channel=new BroadcastChannel(database);
    channel.onmessage=invalidate;
  }catch{}
  window.addEventListener('storage',e=>{
    if(e.key===null||oldKeys.includes(e.key)||e.key===database+'.signal')invalidate();
  });
  window.addEventListener('pageshow',invalidate);
  window.addEventListener('focus',invalidate);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate()});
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
    $('likeStar').textContent=(liked.has(o.id)?tr('★ 已收藏','★ Saved'):tr('☆ 收藏','☆ Save'))+status(o.id);
    $('likeStar').setAttribute('aria-pressed',String(liked.has(o.id)));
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
  $('likeStar').onclick=async()=>{
    const id=item.id,temporary=!await toggle(id);
    if(item?.id!==id||!$('guideDialog').open)return;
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
  return {ready,refresh,snapshot,globe,show,filter,entries,resolve,toggle,quick,mergeSaved,has:id=>liked.has(id),photo(info){data=info}};
})();
