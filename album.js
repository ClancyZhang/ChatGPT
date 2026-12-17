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
  $('postSite').onclick=()=>{useSite();preview()};
  $('posterForm').onsubmit=e=>{e.preventDefault();preview()};
  $('postBirth').onclick=()=>{
    const b=window.currentBirth();if(!b)return;
    $('postTime').value=b.time;$('postZone').value=b.offset;
    const preset=Object.keys(cities).find(k=>k===b.town||cityName(k)===b.town);
    if(preset){$('postLat').value=cities[preset][0];$('postLon').value=cities[preset][1]}
    if(Number.isFinite(b.lon))$('postLon').value=b.lon;
    $('postLocation').textContent=tr('已读取生辰。出生地 ','Birth chart loaded. Birthplace ')+(b.town||'—')+
      (preset?tr('，请核对城市坐标。','. Check the city coordinates.'):tr('，缺少的坐标沿用星图地点，请核对后再保存。','. Missing coordinates use the map location. Verify before saving.'));
    preview();
  };
  $('postSave').onclick=()=>{
    if(!preview())return;
    canvas.toBlob(async blob=>{
      try{await saveAtlasFile(blob,'StarAtlas-Sky.png');say(tr('已生成 PNG','PNG created'))}
      catch{say(tr('未完成导出','Export did not finish'))}
    },'image/png');
  };
  $('postMap').onclick=()=>{
    if(!preview())return;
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
      tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
    });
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
      for(const text of [entry.title,entry.when,entry.note]){
        const line=document.createElement('p');line.textContent=text;box.append(line);
      }
      if(entry.photo){
        const img=document.createElement('img');img.loading='lazy';img.src=URL.createObjectURL(entry.photo);photos.push(img.src);box.append(img);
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
    $('writeLog').disabled=true;
    try{
      const key=Date.now();await access('log','put',{title,note,photo,when:$('logWhen').textContent,key},key);
      $('logText').value=$('logPhoto').value='';say(tr('已保存至本机','Saved locally'));await list();
    }catch{fail()}finally{$('writeLog').disabled=false}
  };
  $('dumpLog').onclick=async()=>{
    try{
      const all=await access('log','getAll');
      if(!all.length)return say(tr('暂无记录','No entries yet.'));
      await saveAtlasFile(new Blob([all.map(x=>[x.when,x.title,x.note].join('\n')).join('\n\n')],{type:'text/plain'}),'StarAtlas-Log.txt');
    }catch{fail()}
  };
  async function offline(){
    const root=$('offlinePane');root.replaceChildren();
    const note=document.createElement('p');note.textContent=tr('点选常见天体或梅西耶目标，保存一张影像到本机。需要联网，部分来源会限制跨站下载。清除网站数据也会移除日志和图片。','Choose objects to store photos locally. Some hosts block downloads. Clearing site storage also removes logs and photos.');
    root.append(note);
    const saved=await access('images','getAllKeys');
    if($('offlinePane').hidden||!$('album').open)return;
    for(const o of [...guideObjects(),...Cosmos.objects]){
      const button=document.createElement('button'),has=saved.includes(o.id);
      button.className='eventRow';button.textContent=o.name+(has?tr(' · 已离线 · 移除',' · Saved · Remove'):tr(' · 下载',' · Download'));
      button.onclick=async()=>{
        button.disabled=true;say('');
        try{
          if(has)await access('images','delete',o.id);
          else{
            const info=photosFor(o.id)[0];
            const res=await fetch(info.url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
            if(!res.ok)throw Error();
            const blob=await res.blob();if(!blob.type.startsWith('image/')||blob.size>20*1024*1024)throw Error();
            await access('images','put',blob,o.id);
          }
          await offline();
        }catch{say(tr('下载或存储失败。可换一项再试。','Download or storage failed. Try another object.'))}
        finally{button.disabled=false}
      };
      root.append(button);
    }
  }
  function tab(key){
    say('');
    for(const name of ['post','journal','gear','offline']){
      $(name+'Pane').hidden=name!==key;$(name+'Tab').setAttribute('aria-pressed',String(name===key));
    }
    if(key==='journal'){
      $('logWhen').textContent=local().replace('T',' ')+' · '+zoneName()+' · '+cityName(site)+(follow?'':tr(' · 预览时间',' · Preview time'));
      if(!$('logTarget').value)$('logTarget').value=mapObject(selected)?.name||'';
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
    session++;release();$('postTitle').value=$('postTime').value='';$('logTarget').value=$('logText').value=$('logPhoto').value='';
    $('logs').replaceChildren();canvas.getContext('2d').clearRect(0,0,1080,1440);
  });
  return {preview,access};
})();

// Telescope field and tripod planning. No automatic mount movement.
const Gear=(()=>{
  const num=(id,label,v,min,max)=>'<label>'+label+'<input required type="number" step="any" min="'+min+'" max="'+max+'" value="'+v+'" id="'+id+'"></label>';
  const block=(name,body)=>'<article><h3>'+name+'</h3>'+body+'</article>';
  const button=(id,name)=>'<button id="'+id+'">'+name+'</button>';
  const xyz=(a,h)=>Pointing.direction(a,h);
  function optics(){
    const fields=['aperture','scopeF','eyeF','eyeAngle','cameraF','crop'].map($);
    if(!fields.every(el=>el.reportValidity()))return;
    const [a,f,e,angle,l,k]=fields.map(el=>+el.value);
    const power=f/e,field=angle/power;
    $('scopeResult').textContent=tr('倍率 ','Power ')+power.toFixed(1)+'× · '+tr('视场约 ','Field ≈ ')+field.toFixed(2)+'° · '+tr('出瞳 ','Exit pupil ')+(a/power).toFixed(1)+' mm';
    const canvas=$('ocular'),c=canvas.getContext('2d'),r=145;
    canvas.width=360;canvas.height=324;c.translate(180,162);
    dot(c,0,0,r,'#030712');ring(c,0,0,r,'#7692a7',2);
    const target=mapObject(selected)||sky.planets[0];
    const pose=Pointing.pose(-target.az,90+target.alt,0),focal=r/Math.tan(rad*Math.min(150,field)/2);
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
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
    $('photoPlan').textContent=tr('固定三脚架试拍上限约 ','Tripod trial exposure ≈ ')+(400/(l*k)).toFixed(1)+
      tr(' 秒（400 法则，仅作起点）。未来 24 小时银心最高暗夜采样',' s (400 rule, starting point only). Galactic center in astronomical darkness, next 24 h')+
      ' · '+(best?local(best.time).replace('T',' ')+' · '+compass(best.az)+' '+best.alt.toFixed(0)+'°':tr('无合适时段','No suitable window'));
  }
  let seq=0;
  async function mount(stop=false){
    const box=$('mountMsg');
    try{
      const url=new URL($('mountUrl').value.trim());
      if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.search||url.hash||!/\/api\/v1\/telescope\/\d+\/?$/i.test(url.pathname))throw Error();
      const base=url.href.replace(/\/$/,'')+'/';
      async function cmd(name,write=false){
        const args=new URLSearchParams({ClientID:731,ClientTransactionID:++seq});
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
      if(!await cmd('connected')){box.textContent=tr('设备未连接','Device disconnected');return}
      const [ra,dec,tracking]=await Promise.all(['rightascension','declination','tracking'].map(key=>cmd(key)));
      box.textContent='RA '+ra.toFixed(3)+' h · Dec '+dec.toFixed(2)+'° · '+(tracking?tr('跟踪中','Tracking'):tr('未跟踪','Idle'));
    }catch{box.textContent=tr('未能确认设备响应。请核对服务地址、HTTPS 和跨域权限。','No confirmed response. Check URL, HTTPS and CORS.')}
  }
  function open(){
    $('gearPane').innerHTML=block(tr('目镜视场示意','Eyepiece field'),
      '<div class="lineControls">'+num('aperture',tr('口径 mm','Aperture mm'),100,1,3000)+num('scopeF',tr('焦距 mm','Focal mm'),650,50,30000)+'</div><div class="lineControls">'+
      num('eyeF',tr('目镜 mm','Eyepiece mm'),25,1,70)+num('eyeAngle',tr('表观视角 °','Apparent °'),60,5,120)+'</div><p id="scopeResult"></p><canvas id="ocular"></canvas>'+
      '<p>'+tr('围绕星图所选目标绘制。无选择时默认月球。稀疏星表，圆圈为示意，请勿用望远镜看太阳。','Centered on your selection or the Moon. Sparse star field, schematic circles. Never aim at the Sun.')+'</p>')+
      block(tr('银河摄影','Milky Way photography'),'<div class="lineControls">'+num('cameraF',tr('镜头焦距 mm','Lens mm'),24,1,2000)+num('crop',tr('裁切系数','Crop factor'),1,.1,10)+'</div><p id="photoPlan"></p>'+
      button('calcGear',tr('更新视场与曝光','Recalculate'))+'<a target="_blank" rel="noreferrer" href="https://www.lightpollutionmap.info/">'+tr('查看光污染地图 ↗','Light pollution map ↗')+'</a>')+
      block(tr('地景遮挡 · 八方仰角','Obstructions · elevation by bearing'),'<p>'+tr('填写楼顶或山脊高出地平线的角度。本次用于轨迹、推荐与银河摄影，换地点后重置。','Enter rooftop or ridge elevations. Applies to tracks, suggestions and photography until the site changes.')+'</p><div class="maskFields">'+
      Events.mask.map((v,i)=>num('ridge'+i,compass(i*45)+' °',v,0,90)).join('')+'</div>'+button('setMask',tr('应用遮挡','Apply skyline')))+
      block('ASCOM Alpaca','<p>'+tr('填入你控制的望远镜接口。只在点击后读取状态，停止转动需另行确认。','Use your own telescope endpoint. Query on demand. Abort requires confirmation.')+'</p><input type="url" id="mountUrl" aria-label="Alpaca URL" placeholder="https://host/api/v1/telescope/0">'+button('mountRead',tr('读指向','Read pointing'))+button('mountStop',tr('停止转动','Abort slew'))+'<p id="mountMsg"></p>');
    $('mountRead').onclick=()=>mount();$('mountStop').onclick=()=>mount(true);
    $('calcGear').onclick=optics;
    for(const id of ['aperture','scopeF','eyeF','eyeAngle','cameraF','crop'])$(id).onchange=optics;
    $('setMask').onclick=()=>{
      const fields=Events.mask.map((_,i)=>$('ridge'+i));
      if(!fields.every(el=>el.reportValidity()))return;
      fields.forEach((el,i)=>Events.mask[i]=+el.value);optics();
      $('setMask').textContent=tr('已应用 · 可再次修改','Applied · tap to update');
    };
    optics();
  }
  return {open};
})();
