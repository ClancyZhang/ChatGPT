// Explicit, local saves. Neither a birth record nor a photo is submitted.
const Album=(()=>{
  const say=text=>$('albumMsg').textContent=text;
  const canvas=$('printSky');
  function preview(){
    if(!$('posterForm').reportValidity())return;
    const time=$('postTime').value,offset=+$('postZone').value;
    const date=new Date(Date.parse(time+'Z')-offset*hr);
    const siteObs=new A.Observer(+$('postLat').value,+$('postLon').value,0);
    const matrix=A.Rotation_EQJ_HOR(date,siteObs).rot;
    const c=canvas.getContext('2d'),r=418;
    c.save();
    const bg=c.createLinearGradient(0,0,1080,1440);
    const colors={ink:['#211f1b','#070707','#3e3021'],violet:['#30214e','#130f2d','#472339']}[$('postPalette').value]||['#101e3a','#060e21','#163545'];
    colors.forEach((color,i)=>bg.addColorStop([0,.76,1][i],color));
    c.fillStyle=bg;c.fillRect(0,0,1080,1440);
    c.strokeStyle='#937c54';c.lineWidth=1.2;c.strokeRect(38,38,1004,1364);c.strokeRect(47,47,986,1346);
    const text=(s,y,size,color='#efd4a5')=>{c.textAlign='center';c.fillStyle=color;c.font=size+'px Georgia,serif';c.fillText(s,0,y,900)};
    c.translate(540,642);text('✦     S T A R   A T L A S     ✦',-513,25);
    for(const q of [1,1.02,1.063])ring(c,0,0,r*q,'#d1b686',1.5);
    for(let i=0;i<180;i++){c.rotate(tau/180);line(c,0,r+9,0,r+(i%5?14:22),'#ab997b',1.4)}
    for(let i=0;i<4;i++){text(compass((360-90*i)%360),-460,23);c.rotate(Math.PI/2)}
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    const point=o=>({x:-r*(1-o.alt/90)*Math.sin(o.az*rad),y:-r*(1-o.alt/90)*Math.cos(o.az*rad)});
    const proj=v=>point(horizontal(matrix,v));
    for(const v of band){const p=proj(v);glow(c,p.x,p.y,104,'#609edf12')}
    for(const g of ({off:[],cn:oldFigures,west:patterns}[$('postFigures').value]||charts()))for(const segment of g.paths){
      let a;for(const v of segment){const p=proj(v);if(a&&Math.hypot(p.x-a.x,p.y-a.y)<240)line(c,a.x,a.y,p.x,p.y,g.zh?'#ddad7185':'#95bbdc61',1.25);a=p}
    }
    for(const star of catalog){
      const h=horizontal(matrix,star.vector);if(h.alt<0)continue;
      const p=point(h),s=Math.max(.78,3.9-star.mag*.57);
      if(star.mag<2.2)glow(c,p.x,p.y,s*6,star.color+'95');
      dot(c,p.x,p.y,s,star.color);
    }
    for(const id of ['Moon','Venus','Jupiter','Mars','Saturn','Mercury','Sun']){
      const eq=A.Equator(id,date,siteObs,true,true),p=A.Horizon(date,siteObs,eq.ra,eq.dec);
      if(p.altitude<0)continue;
      const {x,y}=point({alt:p.altitude,az:p.azimuth});glow(c,x,y,28,'#ffcca46e');
      if(id==='Moon'){const img=document.createElement('canvas');img.width=img.height=140;moon(img,A.MoonPhase(date));c.drawImage(img,x-14,y-14,28,28)}
      else{dot(c,x,y,id==='Sun'?10:4,bodies[id][1]);ring(c,x,y,7,'#ffdb97',1.1)}
    }
    c.restore();
    text($('postTitle').value.trim()||tr('诞 生 之 夜','Under This Sky'),554,52);
    text(time.replace('T','    ·    ')+'    UTC'+(offset>=0?'+':'')+offset,623,29,'#dde9f6');
    text(tr('星 野     /     此 刻 天 空','S T A R S    A T    T H I S    M O M E N T'),696,22);
    c.restore();return true;
  }
  function useSite(){
    $('postLat').value=lat;$('postLon').value=lon;$('postZone').value=zone;
    $('postLocation').textContent=tr('预填星图地点，请核对出生地及当时时区。海报默认不印坐标。','Check the birthplace and historical UTC offset. Coordinates are omitted from the print.');
  }
  $('postFigures').onchange=$('postPalette').onchange=preview;
  $('posterForm').oninput=e=>{if(['postTime','postZone','postLon','postLat'].includes(e.target.id))$('birthContext').hidden=true};
  $('postSite').onclick=()=>{$('birthContext').hidden=true;useSite();preview()};
  $('posterForm').onsubmit=e=>{e.preventDefault();preview()};
  $('postBirth').onclick=()=>{
    const b=window.currentBirth();if(!b)return;
    $('birthContext').innerHTML=window.profileSummary();$('birthContext').hidden=false;
    $('postTime').value=b.time;$('postZone').value=b.offset;
    const preset=Object.keys(birthCities).find(k=>k===b.town||cityName(k)===b.town||k==='乌鲁木齐'&&b.town==='Urumqi');
    $('postLat').value=preset?birthCities[preset][0]:'';
    $('postLon').value=preset?birthCities[preset][1]:'';
    if(Number.isFinite(b.lon))$('postLon').value=b.lon;
    $('postLocation').textContent=tr('已读取生辰。出生地 ','Birth chart loaded. Birthplace ')+(b.town||'—')+
      (preset?tr('，请核对城市坐标。','. Check the city coordinates.'):tr('，请补全出生地坐标后再生成。','. Enter missing birth coordinates to generate the poster.'));
    canvas.getContext('2d').clearRect(0,0,1080,1440);
    if(preset)preview();
  };
  $('postSave').onclick=()=>{
    if(!preview())return;
    canvas.toBlob(async blob=>{
      try{await saveAtlasFile(blob,'StarAtlas-Sky.png');say(tr('已生成 PNG','PNG created'))}
      catch{say(tr('未完成导出','Export did not finish'))}
    },'image/png');
  };
  $('postMap').onclick=()=>{
    if(!preview()||!canLeave())return;
    const t=$('postTime').value,coords=['postLat','postLon','postZone'].map(id=>+$(id).value);
    $('album').close();$('skyHome').click();setPlace('自定义',coords);change(fromLocal(t));skyTools.travel(true);
  };
  let db,photos=[],session=0;
  function database(){
    if(!db)db=new Promise((resolve,reject)=>{
      const req=indexedDB.open('star-atlas-personal-2',1);
      req.onupgradeneeded=()=>{for(const name of ['log','images'])req.result.createObjectStore(name)};
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    });
    return db;
  }
  async function access(store,method,...args){
    const d=await database();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction(store,method.startsWith('get')?'readonly':'readwrite');
      const req=tx.objectStore(store)[method](...args);
      tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(req.error||tx.error);
    });
  }
  let initialTitle='',writing=false;
  function canLeave(){
    if(writing){say(tr('正在保存日志，请稍候。','Saving the log. Please wait.'));return false}
    if(!$('logText').value&&!$('logPhoto').value&&!$('logGear').value&&
       ($('logTarget').value||'')===initialTitle)return true;
    return confirm(tr('放弃未保存的观测日志和附件？','Discard the unsaved observation and attachment?'));
  }
  // Use add so a clock collision never replaces a previous log.
  async function insertLog(record){
    let key=record.key;
    for(;;){
      try{await access('log','add',{...record,key},key);return key}
      catch(err){
        if(err?.name!=='ConstraintError'||!Number.isSafeInteger(key+1))throw err;
        key++;
      }
    }
  }
  function canReplay(r){
    const year=new Date(r.time+r.zone*hr).getUTCFullYear();
    return [r.time,r.lat,r.lon,r.zone].every(Number.isFinite)&&Math.abs(r.lat)<=90&&Math.abs(r.lon)<=180&&
      r.zone>=-12&&r.zone<=14&&year>=1000&&year<=2100;
  }
  function replay(r){
    const move=r.lat!==lat||r.lon!==lon||r.zone!==zone;
    if(move&&!confirm(tr('切换到记录的观测地点和时区？当前未保存的地景将丢失。','Switch to the logged location and UTC offset? Unsaved skyline edits will be lost.')))return;
    if(!canLeave())return;
    $('album').close();followSky.stop();skyTools.travel(false);
    if(move){
      const coords=[r.lat,r.lon,r.zone],city=Object.keys(cities).find(k=>cities[k].every((v,i)=>v===coords[i]));
      setPlace(city||'自定义',coords);
    }
    change(r.time);
    const target=r.id!=null&&Inspector.resolve(r.id);
    select(target||null);
    if(target)$('followTime').click();
    else{ $('reset').click();skyTools.travel(true) }
    $('field').scrollIntoView({block:'center'});
  }
  const fail=()=>say(tr('本机存储不可用或空间不足。','Device storage unavailable or full.'));
  const release=()=>{for(const url of photos)URL.revokeObjectURL(url);photos=[]};
  async function list(){
    const ticket=++session;
    const all=await access('log','getAll');
    if(ticket!==session)return;
    const root=$('logs');release();root.replaceChildren();
    for(const entry of all.reverse()){
      const box=document.createElement('article');
      for(const text of [entry.title,entry.when,entry.note,entry.gear||'',entry.meta||'']){
        const line=document.createElement('p');line.textContent=text;box.append(line);
      }
      if(entry.photo){
        const img=document.createElement('img');img.loading='lazy';img.src=URL.createObjectURL(entry.photo);photos.push(img.src);box.append(img);
      }
      if(canReplay(entry)){
        const view=document.createElement('button');
        view.textContent=tr('回看当时星空','Replay sky');view.onclick=()=>replay(entry);box.append(view);
      }
      const remove=document.createElement('button');remove.textContent=tr('删除记录','Delete');
      remove.onclick=async()=>{
        if(confirm(tr('删除本条观测记录和附件？','Delete this observation and attachment?'))){
          try{await access('log','delete',entry.key);await list()}catch{fail()}
        }
      };
      box.append(remove);root.append(box);
    }
  }
  $('writeLog').onclick=async()=>{
    const title=$('logTarget').value.trim(),note=$('logText').value.trim(),photo=$('logPhoto').files[0];
    if(!title&&!note)return say(tr('请填写目标或记录','Add a target or notes.'));
    if(photo&&(!/^image\/(jpeg|png|webp|heic|avif)$/i.test(photo.type)||photo.size>15*1024*1024))return say(tr('请选用 15 MB 以内的照片','Choose a supported photo up to 15 MB.'));
    if(writing)return;
    writing=true;
    const fields=['writeLog','logTarget','logGear','logText','logPhoto'].map(id=>$(id));
    fields.forEach(el=>el.disabled=true);
    try{
      const target=mapObject(selected),matches=matchingObjects(title,true);
      const id=target?.name===title?target.id:matches.length===1?matches[0].id:undefined;
      const record={title,note,photo,when:$('logWhen').textContent,key:Date.now(),id,time:instant,site,zone,lat,lon,gear:$('logGear').value.slice(0,150)};
      record.meta=photo?await window.W23?.exif(photo):null;
      await insertLog(record);
      initialTitle=$('logTarget').value;
      $('logGear').value=$('logText').value=$('logPhoto').value='';
      say(tr('已保存至本机','Saved locally'));
      await list().catch(()=>say(tr('已保存，列表刷新失败。请重开日志。','Saved. Reopen the log to refresh the list.')));
    }catch{fail()}finally{writing=false;fields.forEach(el=>el.disabled=false)}
  };
  $('dumpLog').onclick=async()=>{
    try{
      const all=await access('log','getAll');
      if(!all.length)return say(tr('暂无记录','No entries yet.'));
      await saveAtlasFile(new Blob([all.map(x=>[x.when,x.title,x.note,x.gear||'',x.meta||''].join('\n')).join('\n\n')],{type:'text/plain'}),'StarAtlas-Log.txt');
    }catch{fail()}
  };
  let packRun,packGeneration=0;
  function stopPack(){packGeneration++;packRun?.abort();packRun=null}
  async function saveImage(id,signal){
    const info=photosFor(id)[0];
    const url=info.survey?info.url.replace('width=640&height=640','width=1600&height=1600'):info.url;
    const request=new AbortController(),abort=()=>request.abort();
    signal.addEventListener('abort',abort);
    const timer=setTimeout(abort,30000);
    try{
      const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:request.signal});
      if(!res.ok||+res.headers.get('content-length')>20*1024*1024)throw Error();
      const blob=await res.blob();
      if(signal.aborted||!blob.size||!blob.type.startsWith('image/')||blob.size>20*1024*1024)throw Error();
      const img=new Image(),src=URL.createObjectURL(blob);
      try{img.src=src;await img.decode()}finally{URL.revokeObjectURL(src)}
      if(signal.aborted)throw Error();
      await access('images','put',blob,id);return blob.size;
    }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
  }
  async function offline(){
    stopPack();
    const ticket=packGeneration,root=$('offlinePane');root.replaceChildren();
    const all=[...guideObjects(),...Cosmos.objects],sizes=new Map();
    for(const o of Inspector.entries())if(!all.some(p=>p.id===o.id)&&photosFor(o.id).length)all.push(o);
    const keys=await access('images','getAllKeys');
    await Promise.all(keys.map(async id=>{const blob=await access('images','get',id);if(blob)sizes.set(id,blob.size)}));
    if(ticket!==packGeneration)return;
    const saved=new Set(Inspector.entries().map(o=>o.id));
    const groups=[[tr('常见天体','Common objects'),guideObjects()],[tr('深空专题','Deep sky features'),Cosmos.objects.filter(o=>o.feature)],
      [tr('我的收藏','Favourites'),all.filter(o=>saved.has(o.id))]];
    for(let n=1;n<=110;n+=20){
      const end=Math.min(n+19,110);
      groups.push(['M'+n+' – M'+end,Array.from({length:end-n+1},(_,i)=>Cosmos.get('M'+(n+i)))]);
    }
    const note=document.createElement('p'),summary=document.createElement('p'),progress=document.createElement('p');
    note.textContent=tr('高清优先。按包联网下载，单张上限 20 MB。部分来源可能限制下载。离开此页会中断，已保存的会保留。清除站点数据会删除照片和日志。','Prefer high resolution. Online downloads up to 20 MB per photo. Hosts may restrict access. Leaving stops the queue. Clearing site data erases photos and logs.');
    progress.setAttribute('role','status');
    const menu=document.createElement('select');menu.id='pack';menu.setAttribute('aria-label',tr('图片包','Photo pack'));
    groups.forEach(([label,items],i)=>menu.append(new Option(label+' · '+items.length,i)));
    root.append(note,summary,menu);
    function action(id,text,fn){
      const b=document.createElement('button');b.id=id;b.textContent=text;b.onclick=fn;root.append(b);return b;
    }
    const group=()=>groups[+menu.value][1];
    const missing=action('packGet',tr('下载缺图','Get missing'),()=>batch(group().filter(o=>!sizes.has(o.id))));
    const update=action('packUpdate',tr('更新整包','Refresh pack'),()=>batch(group()));
    const remove=action('packDelete',tr('移除整包','Remove pack'),()=>batch(group().filter(o=>sizes.has(o.id)),true));
    const stop=action('packStop',tr('停止','Stop'),()=>packRun?.abort());
    const rows=document.createElement('div');root.append(progress,rows);
    const buttons=all.map(o=>{
      const b=document.createElement('button');b.className='eventRow';
      b.onclick=()=>batch([o],sizes.has(o.id));rows.append(b);return b;
    });
    function show(){
      const count=group().filter(o=>sizes.has(o.id)).length;
      summary.textContent=tr('本机共 ','On device ')+sizes.size+' · '+([...sizes.values()].reduce((a,b)=>a+b,0)/1048576).toFixed(1)+' MiB · '+tr('本包 ','Pack ')+count+'/'+group().length;
      menu.disabled=!!packRun;stop.hidden=!packRun;
      missing.disabled=!!packRun||count===group().length;update.disabled=!!packRun||!group().length;remove.disabled=!!packRun||!count;
      all.forEach((o,i)=>{
        buttons[i].disabled=!!packRun;
        buttons[i].textContent=o.name+(sizes.has(o.id)?tr(' · 已离线 · 移除',' · Saved · Remove'):tr(' · 下载',' · Download'));
      });
    }
    async function batch(items,del=false){
      if(packRun||!items.length)return;
      if(del&&!confirm(tr('移除这些照片？其他包共用的副本也会移除。','Remove these photos, including copies shared with other packs?')+' × '+items.length))return;
      const job=packRun=new AbortController();show();
      let ok=0,errors=0;
      for(const o of items){
        if(job.signal.aborted||ticket!==packGeneration)break;
        progress.textContent=(ok+errors+1)+' / '+items.length+' · '+o.name;
        try{
          if(del){await access('images','delete',o.id);sizes.delete(o.id)}
          else sizes.set(o.id,await saveImage(o.id,job.signal));
          ok++;
        }catch{if(!job.signal.aborted)errors++}
      }
      if(ticket!==packGeneration)return;
      packRun=null;show();
      progress.textContent=(job.signal.aborted?tr('已停止 · ','Stopped · '):'')+tr('完成 ','Done ')+ok+tr(' · 失败 ',' · Failed ')+errors;
    }
    menu.onchange=()=>{progress.textContent='';show()};show();
  }
  function tab(key){
    stopPack();
    say('');
    for(const name of ['post','journal','gear','offline']){
      $(name+'Pane').hidden=name!==key;$(name+'Tab').setAttribute('aria-pressed',String(name===key));
    }
    if(key==='journal'){
      $('logWhen').textContent=local().replace('T',' ')+' · '+zoneName()+' · '+cityName(site)+(follow?'':tr(' · 预览时间',' · Preview time'));
      if(!initialTitle&&!$('logTarget').value)initialTitle=$('logTarget').value=mapObject(selected)?.name||'';
      list().catch(fail);
    }
    if(key==='offline')offline().catch(fail);
    if(key==='gear')Gear.open();
  }
  for(const key of ['post','journal','gear','offline'])$(key+'Tab').onclick=()=>tab(key);
  $('quickLog').onclick=()=>{
    if(selected===null)return;
    stopPlayback();openDialog('album');tab('journal');
    $('logText').focus();
  };
  $('albumBtn').onclick=()=>{
    openDialog('album');tab('post');$('postTime').value=local();useSite();
    $('postBirth').disabled=!window.currentBirth();preview();
  };
  $('album').addEventListener('close',()=>{
    if($('album').open)return;
    initialTitle=$('logGear').value='';$('birthContext').replaceChildren();$('birthContext').hidden=true;
    stopPack();session++;release();$('postTitle').value=$('postTime').value='';$('logTarget').value=$('logText').value=$('logPhoto').value='';
    $('logs').replaceChildren();canvas.getContext('2d').clearRect(0,0,1080,1440);
  });
  return {preview,access,canLeave,insertLog};
})();

// Telescope field and tripod planning. Alpaca slews require live sky, remote checks and separate confirmation.
const Gear=(()=>{
  const num=(id,label,v,min,max)=>'<label>'+label+'<input required type="number" step="any" min="'+min+'" max="'+max+'" value="'+v+'" id="'+id+'"></label>';
  const block=(name,body)=>'<article><h3>'+name+'</h3>'+body+'</article>';
  const button=(id,name)=>'<button id="'+id+'">'+name+'</button>';
  const xyz=(a,h)=>Pointing.direction(a,h);
  function optics(){
    const fields=['aperture','scopeF','eyeF','eyeAngle','cameraF','crop','chipWidth','chipHeight'].map($);
    if(!fields.every(el=>el.reportValidity()))return;
    const [a,f,e,angle,l,k,w,h]=fields.map(el=>+el.value);
    const power=f/e,field=angle/power;
    $('scopeResult').textContent=tr('倍率 ','Power ')+power.toFixed(1)+'× · '+tr('视场约 ','Field ≈ ')+field.toFixed(2)+'° · '+tr('出瞳 ','Exit pupil ')+(a/power).toFixed(1)+' mm';
    const canvas=$('ocular'),c=canvas.getContext('2d'),r=145;
    canvas.width=360;canvas.height=324;c.translate(180,162);
    dot(c,0,0,r,'#030712');ring(c,0,0,r,'#7692a7',2);
    const target=mapObject(selected)||sky.planets[0];
    const pose=Pointing.pose(-target.az,90+target.alt,0),focal=r/Math.tan(rad*Math.min(150,field)/2);
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    const flip=$('ocularFlip').value;
    if(flip==='mirror')c.scale(-1,1);
    if(flip==='invert')c.rotate(Math.PI);
    for(const o of [...catalog,...Depth.visible(6)]){
      const p=Pointing.project(pose,xyz(o.az,o.alt),focal);
      if(p&&Math.hypot(p.x,p.y)<r)dot(c,p.x,p.y,Math.max(.7,3-o.mag*.34),o.color);
    }
    const apparent=target.id==='Moon'?.5:target.dim?parseFloat(target.dim)/60:0;
    if(apparent>0){
      const radius=focal*Math.tan(apparent*rad/2);
      if(target.id==='Moon')c.drawImage($('phase'),-radius,-radius,radius*2,radius*2);
      else ring(c,0,0,radius,'#90dac6',1.5);
    }else ring(c,0,0,8,'#f4d781');
    c.restore();
    c.fillStyle='#ffdb95';c.font='14px system-ui';c.textAlign='center';c.fillText(target.name,0,157);
    const core={vector:unit(266.42,-29.01)};
    const windows=Events.path(core,instant).filter(p=>p.visible&&p.night&&Events.position({id:'Sun'},p.time).alt< -18);
    const best=windows.sort((a,b)=>b.alt-a.alt)[0];
    const fov=side=>(2*Math.atan(side/(2*l))/rad).toFixed(1)+'°';
    $('coreJump').disabled=!best;
    $('coreJump').onclick=()=>{if(best&&Album.canLeave()){$('album').close();change(best.time);select(mapObject('Sgr A*'));$('field').scrollIntoView({block:'center'})}};
    $('photoPlan').textContent=tr('构图视角 ','Framing ')+fov(w)+' × '+fov(h)+' · '+tr('固定三脚架试拍上限约 ','Tripod trial exposure ≈ ')+(400/(l*k)).toFixed(1)+
      tr(' 秒（400 法则，仅作起点）。未来 24 小时银心最高暗夜采样',' s (400 rule, starting point only). Galactic center in astronomical darkness, next 24 h')+
      ' · '+(best?local(best.time).replace('T',' ')+' · '+compass(best.az)+' '+best.alt.toFixed(0)+'°':tr('无合适时段','No suitable window'));
  }
  function nightMap(){
    const canvas=$('nightTiles'),c=canvas.getContext('2d'),info=$('tileInfo');
    let z=7,clat=lat,clon=lon,request=0;
    const wrap=x=>Pointing.wrap(x+180)-180;
    async function plot(){
      const ticket=++request;
      const n=2**z,N=256*n,x=N*(clon+180)/360;
      clat=Math.max(-85,Math.min(85,clat));
      const y=N*(1-Math.asinh(Math.tan(clat*rad))/Math.PI)/2;
      canvas.hidden=false;$('nightTools').hidden=false;
      $('nightOut').disabled=z<=3;$('nightIn').disabled=z>=8;
      c.fillStyle='#162238';c.fillRect(0,0,512,512);
      const label=clat.toFixed(3)+'°, '+clon.toFixed(3)+'° · z'+z;
      info.textContent=label+' …';
      canvas.onclick=e=>{
        const rect=canvas.getBoundingClientRect();
        clon=wrap(clon+((e.clientX-rect.left)/rect.width-.5)*512/N*360);
        const row=y+((e.clientY-rect.top)/rect.height-.5)*512;
        clat=Math.atan(Math.sinh(Math.PI*(1-2*row/N)))/rad;plot();
      };
      const jobs=[];let missing=0;
      for(let i=Math.floor(x/256)-1;i<=Math.floor(x/256)+1;i++)
        for(let j=Math.floor(y/256)-1;j<=Math.floor(y/256)+1;j++){
          if(j<0||j>=n)continue;
          const img=new Image();img.referrerPolicy='no-referrer';
          img.src='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/'+z+'/'+j+'/'+((i+n)%n)+'.png';
          jobs.push(img.decode().then(()=>{
            if(ticket===request)c.drawImage(img,Math.round(256+i*256-x),Math.round(256+j*256-y));
          }).catch(()=>missing++));
        }
      await Promise.all(jobs);if(ticket!==request)return;
      ring(c,256,256,11,'#75fff3',2);
      info.textContent=label+(missing?tr(' · 缺失图块 ',' · Missing tiles ')+missing:tr(' · 点击地图居中',' · Tap to recenter'));
    }
    $('nightLoad').onclick=()=>{clat=lat;clon=lon;plot()};
    $('nightIn').onclick=()=>{z++;plot()};$('nightOut').onclick=()=>{z--;plot()};
  }
  let seq=0;
  async function mount(stop=false,slew=false){
    const box=$('mountMsg');
    try{
      const url=new URL($('mountUrl').value.trim());
      if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.search||url.hash||!/\/api\/v1\/telescope\/\d+\/?$/i.test(url.pathname))throw Error();
      if(slew&&url.protocol!=='https:')throw Error('unsafe');
      const base=url.href.replace(/\/$/,'')+'/';
      async function cmd(name,write=false,params={}){
        const args=new URLSearchParams({ClientID:731,ClientTransactionID:++seq,...params});
        const response=await fetch(base+name+(write?'':'?'+args),{method:write?'PUT':'GET',body:write?args:undefined,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)});
        if(!response.ok)throw Error();
        const payload=await response.json();if(payload.ErrorNumber!==0)throw Error();
        return payload.Value;
      }
      if(stop){
        if(!confirm(tr('确认向以下设备发送停止转动请求？','Send AbortSlew to this telescope?')+'\n'+base))return;
        await cmd('abortslew',true);
        box.textContent=tr('设备已应答，请现场检查。','Device acknowledged. Check the mount.');return;
      }
      if(slew&&(!follow||!mapObject(selected)||selected==='Sun'||!$('album').open))throw Error('unsafe');
      if(!await cmd('connected')){box.textContent=tr('设备未连接','Device disconnected');return}
      if(slew){
        const target=mapObject(selected);
        const safe=async()=>{
          if(!follow||!target||target.id!==selected||target.id==='Sun'||!$('album').open)throw Error('unsafe');
          const [can,park,moving,tracking,system,y,x,utc]=await Promise.all(
            ['canslewasync','atpark','slewing','tracking','equatorialsystem','sitelatitude','sitelongitude','utcdate'].map(k=>cmd(k)));
          const date=new Date(),p=Events.position(target,+date);
          if(can!==true||park!==false||moving!==false||tracking!==true||![1,2].includes(system)||
            !(Math.abs(y-lat)<.1&&Math.abs(Pointing.delta(x,lon))<.1&&Math.abs(Date.parse(utc)-date)<60000)||
            !(Events.position({id:'Sun'},+date).alt< -12&&p.alt>Math.max(15,Events.obstruction(p.az)+3)&&p.alt<80)||
            !follow||selected!==target.id||!$('album').open||$('mountUrl').value.trim().replace(/\/$/,'')+'/'!==base)throw Error('unsafe');
          if(!target.vector)return A.Equator(target.id,date,obs,system===1,true);
          const [a,b,c]=system===1?rotate(A.Rotation_EQJ_EQD(date).rot,target.vector):target.vector;
          return {ra:Pointing.wrap(Math.atan2(b,a)/rad)/15,dec:Math.atan2(c,Math.hypot(a,b))/rad};
        };
        const q=await safe();
        if(!confirm(tr('望远镜将实际移动。请在现场确认设备已校准、路径无障碍、线缆与限位安全，有独立急停。确认指向？','Physical slew. Verify calibration, clear path, limits, cables and a separate emergency stop on site. Proceed?')+
          '\n'+base+'\n'+target.name+' · '+q.ra.toFixed(4)+' h / '+q.dec.toFixed(3)+'°'))return;
        const final=await safe();
        if(!(final.ra>=0&&final.ra<24&&Math.abs(final.dec)<=90))throw Error('unsafe');
        await cmd('slewtocoordinatesasync',true,{RightAscension:final.ra,Declination:final.dec});
        box.textContent=tr('已接受指向请求，请现场监看并复核。','Slew accepted. Monitor and verify on site.');return;
      }
      const [ra,dec,tracking]=await Promise.all(['rightascension','declination','tracking'].map(key=>cmd(key)));
      box.textContent='RA '+ra.toFixed(3)+' h · Dec '+dec.toFixed(2)+'° · '+(tracking?tr('跟踪中','Tracking'):tr('未跟踪','Idle'));
    }catch(err){box.textContent=err.message==='unsafe'?tr('已阻止指向。检查 HTTPS、实时选星、站点与时钟、跟踪、坐标系、暮光和仰角。','Blocked. Check HTTPS, live selection, site, clock, tracking, coordinate system, twilight and elevation.'):tr('未能确认设备响应。请核对服务地址、HTTPS 和跨域权限。','No confirmed response. Check URL, HTTPS and CORS.')}
  }
  function open(){
    $('gearPane').innerHTML=block(tr('目镜视场示意','Eyepiece field'),
      '<div class="lineControls">'+num('aperture',tr('口径 mm','Aperture mm'),100,1,3000)+num('scopeF',tr('焦距 mm','Focal mm'),650,50,30000)+'</div><div class="lineControls">'+
      num('eyeF',tr('目镜 mm','Eyepiece mm'),25,1,70)+num('eyeAngle',tr('表观视角 °','Apparent °'),60,5,120)+'</div><label>'+tr('成像方向','Orientation')+'<select id="ocularFlip"><option value="normal">'+tr('正像','Upright')+'</option><option value="mirror">'+tr('左右镜像','Mirrored')+'</option><option value="invert">'+tr('倒像','Inverted')+'</option></select></label><p id="scopeResult"></p><canvas id="ocular"></canvas>'+
      '<p>'+tr('围绕星图所选目标绘制。无选择时默认月球。稀疏星表，圆圈为示意，请勿用望远镜看太阳。','Centered on your selection or the Moon. Sparse star field, schematic circles. Never aim at the Sun.')+'</p>')+
      block(tr('银河摄影','Milky Way photography'),'<div class="lineControls">'+num('cameraF',tr('镜头焦距 mm','Lens mm'),24,1,2000)+num('crop',tr('裁切系数','Crop factor'),1,.1,10)+'</div><div class="lineControls">'+num('chipWidth',tr('传感器宽 mm','Sensor W mm'),36,1,120)+num('chipHeight',tr('高 mm','H mm'),24,1,120)+'</div><p id="photoPlan"></p>'+button('coreJump',tr('预览银心时段','Preview galactic center'))+
      button('calcGear',tr('更新视场与曝光','Recalculate'))+'<a target="_blank" rel="noreferrer" href="https://www.lightpollutionmap.info/">'+tr('查看光污染地图 ↗','Light pollution map ↗')+'</a>')+
      block(tr('光污染参考 · NASA Black Marble 2016','Night lights · NASA Black Marble 2016'),'<p>'+tr('点击加载会向 NASA 请求所在区域的夜光图块。亮区反映历史地表灯光，不代表实时天空亮度。','Load sends regional tile requests to NASA. Historical surface lights only, not current sky brightness.')+'</p>'+button('nightLoad',tr('加载观测地','Load site'))+'<span id="nightTools" hidden>'+button('nightOut','−')+button('nightIn','+')+'</span><p id="tileInfo"></p><canvas id="nightTiles" hidden width="512" height="512" style="width:100%;height:auto"></canvas>')+
      block(tr('地景遮挡 · 八方仰角','Obstructions · elevation by bearing'),'<p>'+tr('填写楼顶或山脊高出地平线的角度。本次用于轨迹、推荐与银河摄影，换地点后重置。','Enter rooftop or ridge elevations. Applies to tracks, suggestions and photography until the site changes.')+'</p><div class="maskFields">'+
      Events.mask.map((v,i)=>num('ridge'+i,compass(i*45)+' °',v,0,90)).join('')+'</div><p id="fineCount"></p>'+button('resetFine',tr('清除 5° 采样','Clear fine samples'))+button('setMask',tr('应用遮挡','Apply skyline')))+
      block('ASCOM Alpaca','<p>'+tr('填入你控制的望远镜接口。仅在现场使用。指向和停止需分别确认。指向要求 HTTPS、实时、跟踪、站点与时钟一致、太阳低于 −12°、目标 15–80° 且高出遮挡 3°。网络可能失败，请备独立急停。','Use on site. Confirm slew or abort separately. Requires HTTPS, live tracking, matching clock and site, Sun below −12°, target 15–80° with 3° clearance. Keep an independent emergency stop.')+'</p><input type="url" id="mountUrl" aria-label="Alpaca URL" placeholder="https://host/api/v1/telescope/0">'+button('mountRead',tr('读指向','Read pointing'))+button('mountAim',tr('指向所选目标…','Slew to selection…'))+button('mountStop',tr('停止转动','Abort slew'))+'<p id="mountMsg"></p>');
    $('mountRead').onclick=()=>mount();$('mountStop').onclick=()=>mount(true);
    $('mountAim').onclick=async e=>{
      const b=e.currentTarget;b.disabled=true;
      try{await mount(false,true)}finally{b.disabled=false}
    };
    nightMap();
    const counts=()=>{$('fineCount').textContent=tr('AR 校准后对准楼顶采样 · ','Calibrate in AR and sample the skyline · ')+Events.ridges.size+' / 72'};
    $('resetFine').onclick=()=>{Events.resetRidge();counts();optics()};counts();
    $('ocularFlip').onchange=$('calcGear').onclick=optics;
    for(const id of ['aperture','scopeF','eyeF','eyeAngle','cameraF','crop','chipWidth','chipHeight'])$(id).onchange=optics;
    $('setMask').onclick=()=>{
      const fields=Events.mask.map((_,i)=>$('ridge'+i));
      if(!fields.every(el=>el.reportValidity()))return;
      fields.forEach((el,i)=>Events.mask[i]=+el.value);window.site23?.persist();optics();
      $('setMask').textContent=tr('已应用 · 可再次修改','Applied · tap to update');
    };
    optics();
  }
  return {open};
})();
