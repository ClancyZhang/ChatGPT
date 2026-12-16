// Photos and observations never leave this module via a network request.
function createExplorer({L,btn,field,selectBox,block,fold,row,note,esc,dateField,read,save,go,almanac,studio,advanced,plus,clear}){
  const T=Tradition,H=Harmony;
  const timeNow=()=>local(Date.now()),dayNow=()=>timeNow().slice(0,10);
  const section=k=>btn('route:'+k,labels()[k]);
  const labels=()=>Object.fromEntries(Object.entries({
    photo:['照片识星','Match photo'],timeline:['时间轴','Timeline'],searchAll:['全局搜索','Search'],
    today:['今日','Today'],settings:['设置','Settings'],sky:['星图','Sky'],stars:['星宿','Mansions'],
    chart:['命盘','Chart'],hours:['时辰对比','Hours'],pairs:['合盘','Pairs'],layout:['智能布局','Layout'],
    home:['风水','Home'],oracle:['问卜','Oracle'],timing:['奇门六壬','Qi Men'],daily:['个人日历','Calendar'],
    mine:['档案','Profiles'],library:['典籍','Library'],assistant:['解读助手','Assistant']
  }).map(([k,v])=>[k,L(...v)]));
  const pref=k=>{try{return Number(localStorage.getItem('atlas.ui.'+k))||0}catch{return 0}};
  const prefs={start:pref('start'),look:pref('look'),short:pref('short'),lock:pref('lock'),fav:pref('fav')};
  const routes=['sky','today','photo','stars','chart','timeline','layout','oracle','daily','library','assistant','mine'];
  let lastAction=Date.now(),photoJob=0;
  function theme(){
    if(typeof document.querySelector==='function')setRedMode(prefs.look===3);
    document.documentElement.setAttribute?.('data-look',['night','day','ink','ruby'][prefs.look]||'night');
    document.documentElement.setAttribute?.('data-level',prefs.short?'brief':'full');
  }
  function settings(){
    const item=(k,n,options)=>field(n,selectBox('pref_'+k,options,prefs[k]));
    return block(L('界面与隐私','Display and privacy'),
      item('start',L('启动画面','Start on'),L(['观星','今日首页'],['Sky','Today']))+
      item('look',L('主题','Theme'),L(['深空','浅色','青瓷国风','夜间红光'],['Deep sky','Light','Celadon','Red']))+
      item('fav',L('今日快捷入口','Favourite'),routes.map(k=>labels()[k]))+
      item('short',L('综合解读','Reading'),L(['专业详读','简明摘要'],['Full','Brief']))+
      item('lock',L('空闲后自动清空本次资料','Clear session when idle'),L(['关闭','5 分钟','15 分钟','30 分钟'],['Off','5 min','15 min','30 min']))+
      note(L('启用后到时清除本次输入并重置观测地，未保存内容会丢失。已保存档案保留，明文档案不会自动加密。','Idle clearing discards unsaved data and resets the site. Saved records remain. Only password-protected records need a password to reopen.'))+
      btn('forget',L('立即清空本次资料','Clear current session'))+
      '<p id="prefMsg" role="status"></p>')+glossary();
  }
  function preference(el){
    const k=el.id.slice(5);
    if(!Object.hasOwn(prefs,k))return;
    prefs[k]=+el.value;theme();lastAction=Date.now();
    try{localStorage.setItem('atlas.ui.'+k,String(prefs[k]));$('prefMsg').textContent=L('偏好已保存。','Saved.')}
    catch{$('prefMsg').textContent=L('本次有效。','This session only.')}
  }
  const dictionary=[
    ['方位角','Azimuth','从真北顺时针量，东为 90°。','Clockwise from north, east is 90°.'],
    ['高度角','Altitude','地平线为零，天顶为 90°。','Zero at the horizon and 90° overhead.'],
    ['星等','Magnitude','数值越小，天体看起来越亮。','Smaller magnitudes denote brighter objects.'],
    ['距星','Anchor','本项目划分宿界时选用的参考恒星。','A reference star used for a mansion boundary.'],
    ['真太阳时','Apparent solar time','按经度与均时差调整的太阳钟。','Solar clock adjusted for longitude and equation of time.'],
    ['日主','Day master','日柱的天干，十神关系的参照。','Day stem used as the reference for relationships.'],
    ['月令','Month branch','八字月柱地支，按节令划分。','Month branch determined by solar terms.'],
    ['大运','Decade','按本页起运规则排列的十年分段。','Ten-year segments following the selected conventions.'],
    ['四化','Four changes','禄、权、科、忌是按天干分配的四种象征。','Four symbolic changes assigned by stem.'],
    ['飞星','Flying stars','按时序在九宫中移动的数字，不对应天空中的恒星。','Numbers assigned to sectors, distinct from observed stars.'],
    ['用神','Focus','六爻里按问题选取的关系类别。八字里指平衡线索。','A line category for a question, or a balancing theme in BaZi.'],
    ['三传','Three transmissions','大六壬从四课引出的初、中、末三个位置。','Three successive positions derived from four lessons.']
  ];
  function glossary(filter=''){
    return block(L('术语速查 · 点开阅读','Glossary'),dictionary.filter(v=>v.join(' ').toLowerCase().includes(filter)).map(([zh,en,a,b])=>fold(zh+' · '+en,note(L(a,b)))).join(''));
  }
  const savedStars=new Set();
  try{
    const raw=JSON.parse(localStorage.getItem('atlas.favourites')||'[]');
    if(Array.isArray(raw))for(const id of raw)if(typeof id==='string')savedStars.add(id);
  }catch{}
  const objectFor=id=>sky.planets.find(o=>String(o.id)===id)||catalog.find(o=>String(o.id)===id);
  function favourite(id){
    if(!objectFor(id))return;
    if(savedStars.has(id))savedStars.delete(id);else savedStars.add(id);
    try{localStorage.setItem('atlas.favourites',JSON.stringify([...savedStars]));return true}
    catch{return false}
  }
  function starLink(o){
    const on=savedStars.has(String(o.id));
    return '<span class="starLink">'+btn('lookup:'+o.id,esc(o.name))+
      '<button type="button" data-act="favourite:'+o.id+'" aria-pressed="'+on+'" aria-label="'+
        L('收藏 ','Favourite ')+esc(o.name)+'">'+(on?'★':'☆')+'</button></span>';
  }
  function favourites(){
    const list=[...savedStars].map(objectFor).filter(Boolean);
    return list.length?block(L('收藏天体','Favourite objects'),list.map(starLink).join('')):'';
  }
  function results(value){
    const q=value.trim().toLowerCase(),match=v=>v.toLowerCase().includes(q);
    const links=Object.entries(labels()).filter(([k,v])=>match(k+' '+v)).map(([k])=>section(k)).join('');
    const stars=q?matchingObjects(value).slice(0,10).map(starLink).join(''):'';
    const things=q?Decor.filter(d=>match(d.zh+' '+d.en)).map(d=>btn('lookupItem:'+d.id,L(d.zh,d.en))).join(''):'';
    const books=q?classicChanges.map((c,i)=>match(c[1])?btn('read:'+i,c[1]):'').join(''):'';
    const groups=q?oldFigures.map((f,i)=>match(f.zh+' '+f.name)?btn('focusGroup:'+i,esc(f.name)):'').filter(Boolean).slice(0,12).join(''):'';
    return favourites()+block(L('功能、天体、星官、摆件和卦名','Tools, sky, objects & texts'),(links+stars+groups+things+books)||note(L('请换一个词。','Try another word.')))+glossary(q);
  }
  function searchAll(){
    return note(L('搜索天体，点 ☆ 添加到本机收藏。','Search an object and tap ☆ to keep it on this device.'))+field(L('搜索星野','Search Star Atlas'),'<input type="search" id="globalQuery" autocomplete="off">')+'<div id="foundAll">'+results('')+'</div>';
  }
  // Associate line endpoints to nearby catalog stars. This is not an IAU boundary test.
  function belongs(star,groups){
    return groups.filter(g=>g.paths.some(path=>path.some(v=>v.reduce((s,x,i)=>s+x*star.vector[i],0)>Math.cos(.03*rad))));
  }
  const describeStar=(star,at=new Date(instant))=>{
    const old=belongs(star,oldFigures).map(g=>g.zh),west=belongs(star,patterns).map(g=>g.name);
    const mat=A.Rotation_EQJ_EQD(at).rot;
    const ra=s=>{const [x,y]=rotate(mat,s.vector);return T.mod(Math.atan2(y,x)/rad,360)};
    const i=T.mansionFor(ra(star),T.reference.map(ra)).index;
    const name=traditionalNames[star.id];
    return [name&&name!==star.name?name:'',old.length?L('星官 ','Asterism ')+old.join(' / '):'',
      west.length?L('星座 ','Constellation ')+west.join(' / '):'',L('宿区 ','RA sector ')+T.mansions[i]+'宿'].filter(Boolean).join(' · ');
  };
  const pairMode=()=>$('pairMode')?.value==='1';
  function photo(){
    const num=(name,title,v,min,max)=>field(title,'<input type="number" step="any" required id="'+name+'" min="'+min+'" max="'+max+'" value="'+v+'">');
    const options=catalog.filter(o=>names[o.id]||o.mag<2.5).sort((a,b)=>a.mag-b.mag)
      .map(o=>'<option value="'+o.id+'">'+esc(o.name)+' · HIP '+o.id+'</option>').join('');
    const anchor=i=>field(L('参考星 ','Reference ')+i,'<input type="text" list="starOptions" autocomplete="off" id="anchor'+i+'" placeholder="'+L('星名或 HIP 编号','Name or HIP')+'">');
    return block(L('本机照片识星 · 实验','Local photo match · beta'),
      note(L('选未镜像、至少有六颗分散亮星的夜空照片。先核对地点和拍摄时间。','Choose an unmirrored photo showing at least six spread-out stars. Check the place and time.'))+
      '<b id="photoSite">'+esc(cityName(site))+' · '+zoneName()+'</b>'+btn('homePlace',L('更改地点','Change site'))+
      '<form id="photoForm"><input type="file" accept="image/jpeg,image/png,image/webp" id="nightPhoto" required>'+
      '<div id="photoMeta"></div>'+dateField('photoTime',L('拍摄当地时间','Local capture time'),local())+
      field(L('如何定位画面','Alignment'),selectBox('pairMode',L(['已知朝向','点选两颗亮星'],['Approximate direction','Identify two stars']),0))+
      '<fieldset id="directInputs"><div class="fieldGrid">'+
      num('photoAz',L('镜头方位 °','Azimuth °'),180,0,360)+num('photoAlt',L('仰角 °','Altitude °'),45,0,90)+
      num('photoRoll',L('画面滚转 °','Roll °'),0,-180,180)+num('photoFov',L('长边视场 °','Long-side FOV °'),68,15,120)+'</div>'+
      note(L('姿态误差需在约 12° 内，视场需接近实际。','Keep orientation within about 12° and check the lens field of view.'))+'</fieldset>'+
      '<div id="pairInputs" hidden>'+note(L('依次选两颗星，在预览图点出相同的两颗星。尽量选距离远的两颗，避开行星。','Choose two widely separated stars and tap the same stars on the preview in order. Exclude planets.'))+
      '<datalist id="starOptions">'+options+'</datalist><div class="fieldGrid">'+anchor(1)+anchor(2)+'</div>'+
      btn('resetPair',L('重新标记','Clear points'))+'<span id="markCount"></span></div>'+
      '<canvas id="photoCanvas" hidden></canvas><button type="submit" class="gold">'+L('离线匹配','Match offline')+'</button></form>'+
      '<p role="status" id="photoStatus"></p><div id="photoList"></div>'+
      note(L('图片只在本机处理，不保存或上传。曝光和镜头畸变会影响匹配。评分不代表真实概率。','Local only, no saving or uploading. Exposure and distortion affect matching. Scores are not probabilities.')));
  }
  // Keep pixels and points on the current preview only. Navigation drops them.
  function resetPair(clear=true){
    const canvas=$('photoCanvas');
    if(!canvas)return;
    if(clear)canvas.marks=[];
    if(canvas.raw)canvas.getContext('2d').putImageData(canvas.raw,0,0);
    const marks=canvas.marks||[];
    const c=canvas.getContext('2d');
    for(const [i,p] of marks.entries()){
      c.strokeStyle=c.fillStyle=i?'#ffd479':'#96f6ee';c.lineWidth=2;c.font='bold 18px sans-serif';
      c.beginPath();c.arc(p.x,p.y,10,0,Math.PI*2);c.stroke();c.fillText(String(i+1),p.x+12,p.y);
    }
    if($('markCount'))$('markCount').textContent=marks.length+' / 2';
    $('photoList').innerHTML='';$('photoStatus').textContent='';
  }
  function refreshSite(){
    if(!$('photoSite'))return;
    $('photoSite').textContent=cityName(site)+' · '+zoneName();
    resetPair(false);showMetadata();
  }
  function showMetadata(){
    const c=$('photoCanvas'),m=c.meta;
    const info=$('photoMeta');
    if(!info)return;
    info.innerHTML='';
    if(!m)return;
    const date=m.epoch!=null?local(m.epoch):m.stamp;
    const fov=m.mm&&PhotoMeta.fov(m.mm,c.width,c.height);
    const parts=[];
    if(date&&date>='1901'&&date<'2100')parts.push(date.replace('T',' ')+(m.epoch==null?L(' · 时区未知',' · offset unknown'):' '+zoneName()));
    if(fov>=15&&fov<=120)parts.push(m.mm+' mm ≈ '+fov+'°');
    if(parts.length)info.innerHTML=note('EXIF · '+parts.join(' · '))+btn('useExif',L('采用照片参数','Apply photo settings'));
  }
  function useExif(){
    const c=$('photoCanvas'),m=c.meta;if(!m)return;
    const date=m.epoch!=null?local(m.epoch):m.stamp;
    if(date&&date>='1901'&&date<'2100')$('photoTime').value=date;
    const f=m.mm&&PhotoMeta.fov(m.mm,c.width,c.height);
    if(f>=15&&f<=120)$('photoFov').value=f;
    resetPair(false);
  }
  async function preview(){
    const job=++photoJob,file=$('nightPhoto').files[0],canvas=$('photoCanvas'),msg=$('photoStatus');
    canvas.hidden=true;canvas.width=1;canvas.raw=canvas.meta=canvas.source=null;resetPair();showMetadata();
    if(!file||file.size>25*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){
      msg.textContent=L('限 25 MB 内 JPEG、PNG、WebP。','Choose JPEG, PNG or WebP up to 25 MB.');return false;
    }
    const url=URL.createObjectURL(file),img=new Image();
    try{
      img.src=url;await img.decode();
      if(job!==photoJob||!canvas.isConnected)return false;
      const ratio=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight));
      const w=canvas.width=Math.round(img.naturalWidth*ratio),h=canvas.height=Math.round(img.naturalHeight*ratio);
      const c=canvas.getContext('2d');c.drawImage(img,0,0,w,h);canvas.hidden=false;
      canvas.raw=c.getImageData(0,0,w,h);canvas.source=file;
      canvas.onclick=e=>{
        if(!pairMode())return;
        const r=canvas.getBoundingClientRect();
        if(canvas.marks.length===2)canvas.marks=[];
        canvas.marks.push({x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height});resetPair(false);
      };
      if(file.type==='image/jpeg'&&file.slice){
        const header=await file.slice(0,262144).arrayBuffer();
        if(job!==photoJob||!canvas.isConnected)return false;
        canvas.meta=PhotoMeta.read(header);showMetadata();
      }
      return true;
    }catch{if(job===photoJob)msg.textContent=L('图片读取失败。','Could not read this image.');return false}
    finally{URL.revokeObjectURL(url)}
  }
  function starId(value){
    const q=value.trim();
    if(!q)return;
    if(/^(hip\s*)?\d+$/i.test(q))return +q.replace(/^hip\s*/i,'');
    return matchingObjects(q).find(o=>o.vector&&[o.name,names[o.id],traditionalNames[o.id],starsEn[o.id]].some(n=>n&&normalizeName(q)===normalizeName(n)))?.id;
  }
  async function matchPhoto(){
    const canvas=$('photoCanvas'),msg=$('photoStatus'),list=$('photoList');
    if(!canvas.raw||canvas.source!==$('nightPhoto').files[0])if(!await preview())return;
    if(!canvas.isConnected)return;
    resetPair(false);
    msg.textContent=L('正在匹配…','Matching…');
    const at=new Date(fromLocal($('photoTime').value)),w=canvas.width,h=canvas.height,c=canvas.getContext('2d');
    try{
      const stars=SkyImageCatalog({matrix:A.Rotation_EQJ_HOR(at,obs).rot});
      const frame=Pointing.pose(-$('photoAz').value,90+(+$('photoAlt').value),0,+$('photoRoll').value);
      const result=pairMode()?StarVision.solvePair({image:canvas.raw,stars,anchors:canvas.marks.map((p,i)=>({...p,id:starId($('anchor'+(i+1)).value)}))}):
        StarVision.solve({image:canvas.raw,stars,frame,focal:Pointing.focal(w,h,+$('photoFov').value)});
      if(!result.accepted){
        const why={
          too_bright:['背景太亮，换一张曝光更低的照片。','Background too bright. Try a darker exposure.'],
          too_few_points:['星点不足，检查对焦和云层。','Too few points. Check focus and clouds.'],
          weak_geometry:['星点分布过于集中。','Points too clustered.'],
          anchor_missing:['请标两点，并选择两颗不同的、拍摄时高度超过 8° 的恒星。','Mark two different stars above 8° at capture time.'],
          anchor_close:['两点过近，请选更远的亮星。','Pick stars farther apart.'],
          anchor_snap:['标记旁找不到独立亮点，请重新点选。','No distinct dot near each mark. Try again.'],
          anchor_fov:['星距不符，请核对两颗星。','Separation mismatch. Check the stars.'],
          anchor_mismatch:['其他星点未能印证所选两星。','The other stars do not confirm the pair.']
        };
        msg.textContent=L('未能确认匹配。检测点数 ','No reliable match. Detected ')+result.diagnostics.detected+' · '+
          (why[result.reason]?L(...why[result.reason]):pairMode()?L('请检查标记顺序、时间和地点。','Check mark order, time and location.'):L('核实方向和视场，或改用双星校准。','Check direction and FOV or use two stars.'));
        return;
      }
      c.putImageData(canvas.raw,0,0);
      msg.textContent=L('匹配 ','Matched ')+result.inliers+L(' 星 · 评分 ',' stars · score ')+Math.round(100*result.confidence)+'/100 · RMS '+result.rmsPx.toFixed(2)+' px · '+result.frame.az.toFixed(1)+'° / '+result.frame.alt.toFixed(1)+'°'+(result.fov?L(' · 视场 ',' · FOV ')+result.fov.toFixed(1)+'°':'');
      c.lineWidth=1.5;c.font='bold 14px sans-serif';c.strokeStyle='#ffd58d';c.fillStyle='#a2fff0';c.shadowColor='#000';c.shadowBlur=3;
      list.innerHTML=result.matches.map(({id,x,y,errorPx},i)=>{
        c.beginPath();c.arc(x,y,6,0,2*Math.PI);c.stroke();c.fillText(String(i+1),x+7,y-5);
        const star=catalog.find(s=>s.id===id);
        return row((i+1)+' · '+esc(star.name),esc(describeStar(star,at))+' · HIP '+id+' · '+errorPx.toFixed(1)+' px');
      }).join('')+note(L('星座名按连线端点关联，宿名按距星赤经区间。','Constellations by line endpoints, mansions by RA intervals.'));
    }catch{msg.textContent=L('图片读取或匹配失败。','Could not read or match this image.')}
  }

  const birthPlaces={...cities,乌鲁木齐:[43.8256,87.6168,8]};
  const cityKeys=Object.keys(birthPlaces);
  function birthUI(){
    return field(L('八字日界 · 紫微仍按当地日期','BaZi day change · Zi Wei keeps local date'),
      selectBox('dayRule',['00:00','23:00'],0))+
      fold(L('农历转公历','Enter lunar date'),'<div class="fieldGrid">'+
        field(L('农历年','Lunar year'),'<input inputmode="numeric" maxlength="4" id="lunarYear">')+
        field(L('月序','Month'),selectBox('lunarMonth',Array.from({length:12},(_,i)=>i+1),0))+
        field(L('月份','Type'),selectBox('leap',L(['常月','闰月'],['Regular','Leap']),0))+
        field(L('日','Day'),selectBox('lunarDay',Array.from({length:30},(_,i)=>i+1),0))+'</div>'+
        btn('toCivil',L('换算并填入生日','Apply Gregorian date'))+'<div id="conversion" role="status"></div>')+
      fold(L('出生城市与历史时差','City & historical offset'),
        field(L('先填写下方日期和时间','Fill date and time below first'),selectBox('birthCity',cityKeys.map(k=>k==='乌鲁木齐'?L(k,'Urumqi'):cityName(k)),0))+
        btn('fillCity',L('填入城市、经度及时差','Apply city, longitude & offset'))+
        note(L('采用设备时区库，内地城市统一用上海时区。历史记录可能不完整，可按出生证明手动修正。','Device time-zone data, mainland China uses Shanghai. Verify historic offsets manually.'))+
        '<div id="cityInfo" role="status"></div>');
  }
  function toCivil(){
    try{
      const y=+$('lunarYear').value,m=(+$('lunarMonth').value+1)*(+$('leap').value?-1:1),d=+$('lunarDay').value+1;
      if(!Number.isInteger(y)||y<1900||y>2099)throw Error();
      const date=Lunar.fromYmd(y,m,d).getSolar().toYmd();
      if(date<'1901-01-01'||date>'2099-12-31')throw Error();
      $('born').value=date;$('conversion').textContent=date;
    }catch{$('conversion').textContent=L('请核实闰月和天数，公历限 1901–2099。','Check leap month and day. Gregorian years 1901–2099.')}
  }
  function fillCity(){
    const k=cityKeys[+$('birthCity').value],el=$('cityInfo');
    try{
      const wall=Date.parse($('born').value+'T'+$('hour').value+'Z');
      const id='Asia/'+({香港:'Hong_Kong',台北:'Taipei',东京:'Tokyo',首尔:'Seoul',新加坡:'Singapore'}[k]||'Shanghai');
      const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:id,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
      const delta=t=>{
        const v=Object.fromEntries(fmt.formatToParts(t).map(p=>[p.type,+p.value]));
        return Date.UTC(v.year,v.month-1,v.day,v.hour,v.minute,v.second)-t;
      };
      const offsets=[...new Set([-24,0,24].map(n=>delta(wall+n*hr)))].filter(d=>delta(wall-d)===d);
      if(offsets.length!==1){el.textContent=id+' · '+L('时间重复或跳过，请核实出生时刻并手填时差。','Ambiguous or skipped time. Verify time and enter offset manually.')+offsets.map(d=>d/hr).join(' / ');return}
      $('town').value=k==='乌鲁木齐'?L(k,'Urumqi'):cityName(k);$('birthLongitude').value=birthPlaces[k][1];$('offsetBirth').value=offsets[0]/hr;
      el.textContent=k+' · '+birthPlaces[k].slice(0,2).join('°, ')+'° · '+id+' UTC+'+offsets[0]/hr;
    }catch{el.textContent=L('请检查日期与时间，无法查询时请手填。','Check date & time or enter offset manually.')}
  }
  function compare(c){
    const {b,p}=c,h=b.solar?.civil||b.local;
    const show=(v,r)=>{
      const z=T.ziwei(v.local,c.female?'F':'M',c.year,c.month);
      return T.pillars(v,r).map(k=>k.pair).join(' ')+' · '+z.palaces[z.soul].pair+' '+(z.palaces[z.soul].main.join(' ')||'—');
    };
    const idx=T.gan.indexOf(p[2].pair[0]),m=T.zhi.indexOf(p[1].pair[1]);
    const lu=[2,3,5,6,5,6,8,9,11,0][idx],same=p.flatMap(v=>[...v.wx]).filter(v=>v===p[2].wx[0]).length;
    const flag=m===lu?'建禄 · Jian Lu':idx%2===0&&m===T.mod(lu+1)?'阳刃 · Yang Ren':p[1].hidden[0][1];
    const variants=[-30,0,30].map(minutes=>{
      const date=T.stamp(b.wall+minutes*60000);
      if(date<'1901'||date>='2100')return null;
      const candidate=Dwelling.birth(date,c.offset,b.solar?.lon);
      return {date,chart:show(candidate,c.midnight)};
    }).filter(Boolean);
    const changed=new Set(variants.map(v=>v.chart)).size>1;
    const uncertainty=fold(L('出生时间前后半小时','Birth time ±30 minutes'),
      variants.map(v=>row(v.date.replace('T',' '),v.chart)).join('')+
      note(L('固定出生时差，比较三个采样时刻。若跨夏令时切换需另行核实。','Three samples at the same UTC offset. Verify daylight saving changes separately.')),changed);
    return block(L('排盘口径 · 四柱与命宫','Conventions · pillars and Life'),
      row(L('钟表时','Civil'),show({...b,solar:null,local:h},c.midnight))+
      (b.solar?row(L('真太阳时','Solar'),show(b,c.midnight)):'')+
      row(L('另一日界','Alternate')+' '+(c.midnight?'00:00':'23:00'),show(b,c.midnight?0:1))+
      row(L('出生时间敏感性','Time sensitivity'),changed?L('前后半小时有差异，请核对出生时间。','Differences found. Check birth time.'):L('所列时刻结果相同。','The sampled charts agree.'))+uncertainty+
      row(L('月令线索','Month branch'),flag+(same>=6?L(' · 同行集中，复核专旺条件',' · concentrated phase, check dominance'):'') )+
      note(L('建禄取日干临月禄，阳刃只取阳干，其他列月支本气十神。特殊格局还需复核根气、透藏与合化。','Month stem relations use the primary hidden stem except for Lu and yang blade. Special patterns need further review.')));
  }
  function housePrompt(z,p){
    const qs=L(['哪项选择来自自己的愿望？','与同辈的分工是否清楚？','彼此的期待有何不同？','给后辈或作品留了多少空间？','哪些日常开销最有价值？','作息中最容易忽略什么？','换个环境会改变哪个习惯？','哪些合作有明确边界？','近期哪项技能值得练习？','家中哪条动线最不顺手？','怎样的独处让你恢复精力？','与长辈有哪些误会可以澄清？'],
      ['What choice feels like your own?','Are peer roles clear?','Where do expectations differ?','Is there space for growth?','Which expenses matter?','Which routine gets neglected?','What changes away from home?','Are boundaries clear?','Which skill needs practice?','Which path feels awkward at home?','What restores you?','Which assumptions need checking?']);
    const marks=[z.changes,z.annualChanges,z.monthlyChanges].map((a,j)=>a.map((v,i)=>[...p.main,...p.minor].includes(v)?L(['本命','年','月'],['Natal','Year','Month'])[j]+' · '+v+'化'+'禄权科忌'[i]:'').filter(Boolean).join(' ')).filter(Boolean);
    return row(L('四化到宫','Changes here'),marks.join('<br>')||'—')+note(qs[p.role]);
  }
  function today(){
    const now=Date.now(),d=dayNow(),l=T.lunar(Date.parse(d+'T12:00Z')),q=A.SearchMoonQuarter(new Date(now));
    const windows=intervals(nightPlan(fromLocal(d+'T12:00'),obs),false);
    const {home,chart}=read(),s=home?studio.state():null;
    return block(l.getYearInGanZhi()+'年 '+l.getMonthInChinese()+'月'+l.getDayInChinese(),
      '<div class="quickNav">'+[routes[prefs.fav]||'sky','searchAll','settings','daily'].map(section).join('')+'</div>'+
      row(L('下一月相节点','Next phase'),phaseName(q.quarter*90)+' · '+local(+q.time.date).replace('T',' '))+
      row(L('天文黑夜','Astronomical darkness'),windows.map(v=>local(v.start).slice(11)+' – '+local(v.end).slice(5).replace('T',' ')).join('<br>')||'—')+
      (chart?row(L('当前四柱','Current chart'),chart.p.map(p=>p.pair).join(' ')):section('chart'))+
      (s?row(L('居家微调','At home'),L(s.picks[0].zh,s.picks[0].en)+' · '+L('先借用已有物品，保留通道。','Reuse first. Keep paths clear.'))+section('layout'):section('home')))+
      favourites()+'<input hidden type="date" id="dailyDate" value="'+d+'">'+plus.calendar(d);
  }

  function skyNotes(star){
    const tip=catalog.find(s=>s.id===67301),year=local().slice(0,4);
    const seasons=['03-20','06-21','09-23','12-21'].map(d=>{
      const at=new Date(fromLocal(year+'-'+d+'T21:00')),p=horizontal(A.Rotation_EQJ_HOR(at,obs).rot,tip.vector);
      return row(d+' · 21:00',compass(p.az)+' '+p.az.toFixed(1)+'° · '+p.alt.toFixed(1)+'°'+(p.alt<0?L(' 地平线下',' below horizon'):''));
    }).join('');
    return block(L('古今对照','Two sky traditions'),(star?row('HIP '+star.id,esc(describeStar(star))):'')+
      btn('both',L('中西星图叠加','Overlay both maps'))+section('photo')+
      fold(L('斗柄与四季','Dipper through the seasons'),note('《史记·天官书》「斗为帝车，运于中央，临制四乡。」')+
        note(L('古人以北斗的转动联系时序。下列为所选年份、观测地四个示例夜晚的摇光星方位与高度，并非固定季节罗盘。','The Dipper marked seasonal time. Sample directions and heights of Alkaid at your site and year vary with the hour.'))+seasons));
  }
  function flow(date){
    const {chart:c,home:h}=read(),b=T.birth(date+'T12:00',zone),p=T.pillars(b);
    let r=row(L('节气年、月、日','Year, month, day'),p.slice(0,3).map(v=>v.pair).join(' · '));
    if(c&&date>=c.date.slice(0,10)){
      const y=b.local.getYear(),m=Math.abs(b.local.getMonth()),z=T.ziwei(c.b.local,c.female?'F':'M',y,m);
      const turn=a=>a.map((v,i)=>v+'化'+'禄权科忌'[i]).join(' · ');
      const period=H.cycles(c).list.find(v=>v.from<=+date.slice(0,4)&&v.to>=+date.slice(0,4));
      const patterns=p.slice(0,3).map(v=>LunarUtil.SHI_SHEN[c.p[2].pair[0]+v.pair[0]]);
      r+=row(L('年、月、日十神','Stem relations'),patterns.join(' · '))+
        row(L('八字大运 · 按年','BaZi decade · year scale'),period?period.pair+' '+period.from+'–'+period.to:'—')+
        row(L('紫微大限','Zi Wei decade'),(z.decade?.name||'—')+' · '+z.age+L(' 虚岁',' lunar age'))+
        row(y+' · '+z.palaces[z.annual].name,turn(z.annualChanges))+
        row(m+L(' 月 · ',' mo · ')+z.palaces[z.monthly].name,turn(z.monthlyChanges));
    }else r+=note(L('请先排盘，所选日须在出生日起。','Add a chart and choose a date from birth onwards.'));
    if(h){
      const a=Dwelling.flying({...h,date},h.period).cells[h.face.gua.number-1];
      r+=row(L('宅向宫 · 年 / 月飞星','Facing sector · year / month'),a.annual+' / '+a.monthly);
    }
    return r;
  }
  function trend(d){
    const t=Date.parse(d+'T00:00Z');
    return block(d,flow(d)+note(L('按观测地正午取样。八字月按节气，紫微月按农历，闰月重复月序。','Local noon. Solar terms for BaZi, numbered lunar months for Zi Wei. Leap months repeat.'))+
      fold(L('前后各一月 · 月中对照','Adjacent months · mid-month'),[-1,0,1].map(i=>{
        const v=new Date(t);v.setUTCDate(15);v.setUTCMonth(v.getUTCMonth()+i);
        const day=v.toISOString().slice(0,10);return day<'1901'||day>'2099-12-31'?'':'<h3>'+day+'</h3>'+flow(day);
      }).join('')));
  }
  function compareLogs(a,b){
    const {journal}=read();
    return [a,b].map(i=>journal[i]?'<article><b>'+esc(journal[i].title)+'</b><p>'+esc(journal[i].body)+'</p></article>':'').join('');
  }
  function timeline(){
    const d=dayNow(),list=read().journal.map(v=>esc(v.title));
    return field(L('复盘日期','Review date'),'<input type="date" id="trendDay" min="1901-01-01" max="2099-12-31" value="'+d+'">')+
      '<div id="trendView">'+trend(d)+'</div>'+
      block(L('事实与解读分开记录','Record actual events separately'),selectBox('outcome',L(['待观察','吻合','部分吻合','不吻合'],['Pending','Match','Partial','Miss']),0)+
        '<textarea id="actual" maxlength="1000" aria-label="Event"></textarea>'+note(L('将当天摘要和记录以明文保存到本机典籍。','Saves a plain-text summary and note to the local Library.'))+btn('saveFact',L('保存复盘','Save review')))+
      block(L('本机记录对照','Compare local records'),list.length>1?selectBox('logA',list,0)+selectBox('logB',list,1)+'<div class="historyPair" id="logPair">'+compareLogs(0,1)+'</div>':section('library'));
  }
  function review(){
    const date=$('trendDay');
    if(!date.value||!date.validity.valid)return L('检查日期','Check date');
    const outcome=$('outcome').selectedOptions[0].textContent;
    return save(date.value+' · '+outcome,$('actual').value.trim()+'\n'+$('trendView').innerText);
  }
  function update(el){
    if(el.id==='nightPhoto')preview();
    if(el.id==='pairMode'){
      $('directInputs').hidden=$('directInputs').disabled=pairMode();$('pairInputs').hidden=!pairMode();
      resetPair();
    }
    if(['photoTime','photoAz','photoAlt','photoRoll','photoFov','anchor1','anchor2'].includes(el.id))resetPair(false);
    if(el.id?.startsWith('pref_'))preference(el);
    if(el.id==='trendDay'&&el.value&&el.validity.valid)$('trendView').innerHTML=trend(el.value);
    if(el.id==='logA'||el.id==='logB')$('logPair').innerHTML=compareLogs(+$('logA').value,+$('logB').value);
  }
  function idle(touch=false){
    const delay=[0,5,15,30][prefs.lock],now=Date.now();
    if(delay&&now-lastAction>=delay*60000){lastAction=now;photoJob++;clear(true)}
    if(touch)lastAction=now;
  }
  function init(){
    theme();
    for(const ev of ['pointerdown','keydown','input','wheel'])document.addEventListener(ev,()=>idle(true),{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>idle());
    setInterval(()=>idle(),15000);
    const route=typeof location!=='undefined'?location.hash.slice(1):'';
    if(['today','photo','timeline','settings'].includes(route))go(route);
    else if(prefs.start===1)go('today');
  }
  return {resetPair,useExif,refreshSite,favourite,pages:{photo,timeline,settings,today,searchAll},labels,init,results,update,review,matchPhoto,birthUI,fillCity,toCivil,compare,housePrompt,skyNotes};
}
