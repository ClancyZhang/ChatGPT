'use strict';
const paths={
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 6 0 0 1 16 0v2Z',
 home:'M12 2l10 6v9l-10 5-10-5V8zM7 16l5-10 5 10-5-2z',
 asterism:'M5 6a2 2 0 1 0 0 .1M14 11a2 2 0 1 0 0 .1M22 4a2 2 0 1 0 0 .1M20 20a2 2 0 1 0 0 .1M5 6l5 4m4 0 5-5m-6 8 4 5',
 wheel:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2v5m0 10v5M2 12h5m10 0h5M12 7l5 5-5 5-5-5z',
 changes:'M3 4h18M3 8h7m4 0h7M3 12h18M3 16h7m4 0h7M3 20h18',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2',
 down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M12 12h.1',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 close:'M6 6l12 12M6 18L18 6',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 play:'M7 4v16l13-8Z',pause:'M8 5v14M16 5v14',clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6v6l4 2',
 moon:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z',
 star:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6m-3-3h6',
 sunrise:'M2 17h20M4 21h16M6 17a6 6 0 0 1 12 0M12 8V2m-3 3 3-3 3 3M3 9l2 2m16-2-2 2',
 sunset:'M2 17h20M4 21h16M6 17a6 6 0 0 1 12 0M12 2v6m-3-3 3 3 3-3M3 9l2 2m16-2-2 2',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6'
};
function icon(name){
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'" fill="'+(name==='play'?'currentColor':'none')+'"/></svg>';
}
document.querySelectorAll('dialog').forEach(d=>{
  d.insertAdjacentHTML('beforeend','<button class="close" data-icon="close" aria-label="关闭" data-aria-en="Close"></button>');
  const allowClose=()=>d.id!=='album'||Album.canLeave();
  const close=()=>{if(allowClose())d.close()};
  d.querySelector('.close').onclick=close;
  d.addEventListener('cancel',e=>{if(!allowClose())e.preventDefault()});
  d.onclick=e=>{if(e.target===d&&e.target.getBoundingClientRect().width<Math.abs(e.clientX-d.offsetLeft))close()};
});
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const cities={
  北京:[39.9042,116.4074,8],上海:[31.23,121.47,8],广州:[23.13,113.26,8],深圳:[22.54,114.06,8],
  香港:[22.32,114.17,8],杭州:[30.27,120.16,8],南京:[32.06,118.8,8],成都:[30.57,104.07,8],
  重庆:[29.56,106.55,8],武汉:[30.59,114.3,8],西安:[34.34,108.94,8],拉萨:[29.65,91.12,8],
  台北:[25.03,121.56,8],东京:[35.68,139.69,9],首尔:[37.57,126.98,9],新加坡:[1.35,103.82,8]
};
const birthCities={...cities,乌鲁木齐:[43.8256,87.6168,8]};
const min=60000,hr=60*min;
let site='北京',lat,lon,zone,locationRequest=0;
[lat,lon,zone]=cities[site];
let skyTools,previewPinned=false;
let obs=new A.Observer(lat,lon,0),instant=Date.now(),follow=true,timer=null,tab='up',lastDay='';
const local=(ms=instant)=>new Date(ms+zone*hr).toISOString().slice(0,16);
const fromLocal=str=>Date.parse(str+'Z')-zone*hr;
const day=()=>local().slice(0,10);
const zoneName=()=>{
  const minutes=Math.round(Math.abs(zone)*60);
  return 'UTC'+(zone<0?'-':'+')+Math.floor(minutes/60)+(minutes%60?':'+String(minutes%60).padStart(2,'0'):'');
};
function setDate(ms,live=false){
  const year=new Date(ms+zone*hr).getUTCFullYear();
  if(year<1000||year>2100||!Number.isFinite(ms)){stopPlayback();return}
  instant=ms;follow=live;render();
}
function stopPlayback(){
  clearInterval(timer);timer=null;skyTools?.sync();
  $('play').innerHTML=icon('play');$('play').setAttribute('aria-label',tr('播放时间','Play'));
}
function change(ms,live=false){stopPlayback();previewPinned=!live;setDate(ms,live)}
function setPlace(name,coords){
  if(lat!==coords[0]||lon!==coords[1]){Events.mask.fill(0);Events.ridges.clear();$('lightLevel').value='1'}
  locationRequest++;site=name;[lat,lon,zone]=coords;
  obs=new A.Observer(lat,lon,0);lastDay='';
  $('geo').disabled=false;$('placeDialog').close();stopPlayback();
  const year=new Date(instant+zone*hr).getUTCFullYear();
  if(year<1000||year>2100){instant=Date.now();follow=true}
  window.site23?.load();render();
}
function solarTimes(){
  if(day()===lastDay)return;
  lastDay=day();
  const start=fromLocal(day()+'T00:00');
  for(const [el,dir] of [['rise',1],['set',-1]]){
    const t=A.SearchRiseSet('Sun',obs,dir,new Date(start),1);
    $(el).textContent=t&&t.date.getTime()<start+24*hr?local(t.date.getTime()).slice(11):'—';
  }
}
function describe(o){
  $('info').hidden=!o;
  $('skyRoute').hidden=!o||o.id==='Sun';
  $('alignStar').hidden=!motionPose||!follow||!o||o.id==='Sun'||o.kind||o.alt<5||o.alt>80;
  const key=traditionalNames[o?.id]||'';
  const mansion=key[1]==='宿'?'角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸'.indexOf(key[0]):-1;
  $('storyBtn').hidden=mansion<0;
  $('storyBtn').dataset.mansion=mansion;
  $('entryBtn').hidden=!o;
  $('brief').textContent=o?Dossier.summary(o).match(/^.*?(?:。|\. |$)/)[0]:'';
  if(!o)return;
  Inspector.quick(o);
  const type=o.kind?o.type:o.vector?(names[o.id]?'HIP '+o.id:tr('恒星','Star')):
    o.id==='Moon'?tr('天然卫星','Moon'):o.id==='Sun'?tr('恒星','Star'):tr('行星','Planet');
  const mag=o.mag?.toFixed(1)??'—';
  const below=o.alt<0?tr(' · 地平线下',' · Below horizon'):'';
  $('detail').innerHTML='<b>'+o.name+'</b><small>'+type+' · '+tr(mag+' 等','Mag '+mag)+'</small><div>'+
    compass(o.az)+' '+o.az.toFixed(1)+'°'+tr('　高度 ',' · Alt ')+o.alt.toFixed(1)+'°'+below+'</div>';
}
let trackingTime=false;
function centerSky(o){
  const p=xy(o,chartRadius($('sky')));
  panX=-p.x;panY=-p.y;
}
function select(o,resetView=true){
  trackingTime=false;
  $('field').classList.toggle('locked23',false);
  if(o){skyTools?.endRoute();if(skyTools?.traveling)skyTools.travel(false)}
  selected=o?.id??null;
  describe(o);
  if(o&&resetView&&!motionPose){
    centerSky(o);
    if($('field').getBoundingClientRect().top<0)$('field').scrollIntoView({block:'start'});
  }
  for(const b of $('list').children)b.classList.toggle('selected',b.dataset.id===String(selected));
  draw();
}
function rows(node,objects){
  const scroll=node.scrollTop;
  node.replaceChildren();
  for(const o of objects){
    const b=document.createElement('button');
    b.className='row'+(o.alt<0?' below':'')+(o.id===selected?' selected':'');
    b.dataset.id=o.id;
    b.innerHTML='<span><canvas width="80" height="80"></canvas>'+o.name+'</span><span>'+compass(o.az)+'</span><span>'+o.alt.toFixed(1)+'°</span>';
    const canvas=b.querySelector('canvas');
    if(o.id==='Moon')canvas.getContext('2d').drawImage($('phase'),12,12,56,56);
    else sprite(canvas,o);
    b.onclick=()=>{
      if($('searchDialog').open)$('searchDialog').close();
      if($('finder')?.open)finderTarget(o.id);
      else select(o);
    };
    node.append(b);
  }
  node.scrollTop=scroll;
  if(!objects.length)node.textContent=tr('未找到匹配的天体','No matching objects');
}
function targets(){
  const bright=catalog.filter(o=>names[o.id]);
  const planets=sky.planets.filter(o=>!['Sun','Moon'].includes(o.id));
  const up=[...planets,...bright].filter(o=>o.alt>=0).sort((a,b)=>a.mag-b.mag);
  rows($('list'),tab==='deep'?Cosmos.objects.slice().sort((a,b)=>b.alt-a.alt):tab==='up'?up:tab==='planet'?planets:bright.slice().sort((a,b)=>b.alt-a.alt));
  $('hint').textContent=sky.planets.at(-1).alt>-6?tr('天色较亮，星图仅预示位置。请勿直视太阳。','Bright sky. Objects may be hard to see. Never look directly at the Sun.'):
    tab==='up'?tr('按视星等排序。实际可见性受天气和光污染影响。','Sorted by apparent magnitude. Weather and light pollution affect visibility.'):tr('负高度表示天体在地平线下。','Negative altitude means the object is below the horizon.');
}
function render(){
  sky=skyAt(new Date(instant),obs);Cosmos.update();
  $('city').textContent=cityName(site);
  $('mapTitle').textContent=motionPose?motionMap.title():eastern?tr('中国星图','Chinese sky'):tr('全天星图','Sky map');
  $('reset').title=tr('点击倍率还原视野','Click the scale to reset the view');
  skyTools?.sync();
  $('time').textContent=local().slice(11);
  $('date').textContent=day().replaceAll('-','.');
  $('editTime').title=zoneName()+tr(' · 修改观测时间',' · Change date and time');
  $('live').classList.toggle('active',follow);
  $('live').setAttribute('aria-pressed',String(follow));
  const slider=$('slider');
  slider.value=new Date(instant+zone*hr).getUTCHours()*60+new Date(instant+zone*hr).getUTCMinutes();
  slider.style.setProperty('--pos',slider.value/1439*100+'%');
  slider.setAttribute('aria-valuetext',local().slice(11));
  const sun=sky.planets.at(-1).alt;
  $('status').textContent=skyCondition(sun)+' · '+(follow?tr('实时','Live'):tr('预览','Preview'));
  $('status').style.setProperty('--state',sun>=0?'#ffce78':'#7ccecd');
  moon($('phase'),sky.phase);
  $('phaseName').textContent=phaseName(sky.phase);
  const lit=(100*sky.lit).toFixed(1)+'%';
  $('lit').textContent=tr('照亮比例 '+lit,lit+' illuminated');
  const m=sky.planets[0];
  $('moonAlt').textContent=(m.alt<0?tr('地平线下','Below horizon'):compass(m.az))+' · '+m.alt.toFixed(1)+'°';
  solarTimes();targets();
  describe(mapObject(selected));
  draw();
}
$('guideBtn').onclick=()=>openGuide(selected);
$('entryBtn').onclick=()=>openGuide(selected);
$('lunar').onclick=()=>select(sky.planets[0]);
$('closeInfo').onclick=()=>select(null);
$('layersBtn').onclick=()=>{
  $('options').hidden=!$('options').hidden;
  $('layersBtn').setAttribute('aria-expanded',String(!$('options').hidden));
};
document.addEventListener('click',e=>{if(!e.target.closest('.layers')&&!$('options').hidden)$('layersBtn').click()});
$('options').onchange=draw;
$('expand').onclick=()=>{document.body.classList.toggle('big');draw()};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
  if(skyTools?.quiet)skyTools.focus(false);
  else if(skyTools?.traveling)skyTools.travel(false);
  else if(!$('options').hidden)$('layersBtn').click();
  else if(selected!==null)select(null);
  else if(document.body.classList.contains('big'))$('expand').click();
});
$('planBtn').onclick=()=>{
  // Before sunrise, default to the night already in progress.
  let noon=fromLocal(day()+'T12:00');
  if(instant<noon&&sky.planets.at(-1).alt<0&&day()>'1000-01-01')noon-=24*hr;
  showNight(noon);openDialog('planDialog');
};
$('earlierNight').onclick=()=>showNight(planStart-24*hr);
$('laterNight').onclick=()=>showNight(planStart+24*hr);
function setRedMode(red){
  document.body.classList.toggle('red',red);
  $('redMode').setAttribute('aria-pressed',String(red));
  document.querySelector('meta[name="theme-color"]').content=red?'#100202':'#0a1220';
}
$('redMode').onclick=()=>setRedMode(!document.body.classList.contains('red'));
const pointers=new Map();
let gesture=null,frame=null;
function queueDraw(){
  if(frame===null)frame=requestAnimationFrame(()=>{frame=null;draw()});
}
function viewFromGesture(g,scale,x,y){
  zoom=Math.max(1,Math.min(12,g.zoom*scale));
  if(motionPose){panX=panY=0;return}
  const factor=zoom/g.zoom;
  panX=x-(g.x-g.panX)*factor;
  panY=y-(g.y-g.panY)*factor;
  limitPan(chartRadius($('sky')));
}
function zoomBy(factor,x=0,y=0){
  viewFromGesture({zoom,panX,panY,x,y},factor,x,y);queueDraw();
}
$('plus').onclick=()=>zoomBy(1.45);
$('minus').onclick=()=>zoomBy(1/1.45);
$('reset').onclick=()=>{
  if(trackingTime)skyTools.travel(false);
  pointers.clear();gesture=null;
  zoom=1;panX=panY=0;draw();
};
function chartPoint(clientX,clientY){
  const rect=$('sky').getBoundingClientRect();
  return {x:clientX-rect.left-rect.width/2,y:clientY-rect.top-rect.height/2-(rect.width<580?6:0)};
}
function centerOfTouches(){
  const [a,b]=pointers.values();
  const p=b?chartPoint((a.x+b.x)/2,(a.y+b.y)/2):chartPoint(a.x,a.y);
  return {...p,distance:b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0};
}
$('sky').onwheel=e=>{
  if(!e.deltaY||(!e.ctrlKey&&window.innerWidth<=830&&!document.body.classList.contains('big')))return;
  e.preventDefault();
  if(pointers.size)return;
  const {x,y}=chartPoint(e.clientX,e.clientY);
  const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?100:1);
  zoomBy(Math.pow(1.2,Math.max(-2,Math.min(2,-delta/100))),x,y);
};
$('sky').onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  $('sky').setPointerCapture(e.pointerId);
  gesture={...centerOfTouches(),zoom,panX,panY,moved:pointers.size>1};
};
$('sky').onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!gesture)return;
  const previous=pointers.get(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const p=centerOfTouches();
  if(Math.hypot(p.x-gesture.x,p.y-gesture.y)>5)gesture.moved=true;
  // Keep one-finger page scrolling at rest. The browser must never cancel
  // one pointer of a pinch, including when the first contact starts at 1×.
  if(e.pointerType==='touch'&&pointers.size===1&&!gesture.pinched&&gesture.moved&&
    (motionPose||zoom<=1)&&!document.body.classList.contains('big')){
    window.scrollBy(0,previous.y-e.clientY);return;
  }
  if(pointers.size===2 || (!motionPose&&gesture.moved)){
    if(pointers.size===1&&trackingTime)skyTools.travel(false);
    viewFromGesture(gesture,p.distance?p.distance/gesture.distance:1,p.x,p.y);
    // Rebase after clamping so reversing direction at the rim responds immediately.
    if(pointers.size===1)Object.assign(gesture,p,{panX,panY,zoom});
    queueDraw();
  }
};
function releasePointer(e){
  const last=pointers.get(e.pointerId);
  if(!last)return;
  if(e.type==='pointerup'&&(last.x!==e.clientX||last.y!==e.clientY))$('sky').onpointermove(e);
  pointers.delete(e.pointerId);
  const tap=gesture&&!gesture.moved&&e.type==='pointerup';
  gesture=pointers.size?{...centerOfTouches(),zoom,panX,panY,moved:true,pinched:true}:null;
  if(!tap)return;
  const rect=$('sky').getBoundingClientRect();
  let best=15,found=null;
  for(const h of hits){
    const d=Math.hypot(e.clientX-rect.left-h.x,e.clientY-rect.top-h.y);
    const score=d+(h.o.kind?-4:h.o.vector?Math.max(0,h.o.mag-1)*1.4:-3);
    if(score<best){best=score;found=h.o}
  }
  select(found,false);
}
$('sky').onpointerup=$('sky').onpointercancel=$('sky').onlostpointercapture=releasePointer;
$('slider').oninput=e=>change(fromLocal(day()+'T00:00')+Number(e.target.value)*min);
$('prev').onclick=()=>change(instant-hr);
$('next').onclick=()=>change(instant+hr);
$('live').onclick=()=>change(Date.now(),true);
$('play').onclick=()=>{
  if(timer){stopPlayback();return}
  startPlayback(()=>5*min,250);
};
function startPlayback(step,delay){
  previewPinned=true;
  $('play').innerHTML=icon('pause');$('play').setAttribute('aria-label',tr('暂停','Pause'));
  timer=setInterval(()=>setDate(instant+step()),delay);
  skyTools?.sync();
}
function openDialog(id){stopPlayback();$(id).showModal()}
$('editTime').onclick=()=>{
  $('timeZone').textContent=cityName(site)+' · '+zoneName();
  $('when').value=local();openDialog('timeDialog');
};
$('timeForm').onsubmit=e=>{e.preventDefault();$('timeDialog').close();change(fromLocal($('when').value))};
function tonight(){change(fromLocal(local(Date.now()).slice(0,10)+'T21:00'))}
$('tonight').onclick=()=>{$('timeDialog').close();tonight()};
$('helpBtn').onclick=()=>openDialog('helpDialog');
for(const [name,coords] of Object.entries(cities)){
  const b=document.createElement('button');b.dataset.city=name;b.textContent=cityName(name);
  b.onclick=()=>setPlace(name,coords);$('places').append(b);
}
const inputs=$('coords').elements;
const enteredPlace=()=>[inputs.lat.valueAsNumber,inputs.lon.valueAsNumber,inputs.zone.valueAsNumber];
const placeEdited=()=>enteredPlace().some((n,i)=>n!==[lat,lon,zone][i]);
function updatePlaceAction(){
  $('keepSite').textContent=placeEdited()?tr('应用并保存所填地点','Apply & save entered site'):
    tr('保存当前地点及地景','Save current site and skyline');
}
function cancelLocation(){
  locationRequest++;
  $('geo').disabled=$('keepSite').disabled=false;
}
$('coords').addEventListener('input',()=>{
  cancelLocation();updatePlaceAction();
  $('geoMsg').textContent=tr('以手填内容为准。请核对当地时差，含夏令时。','Manual entry takes priority. Check the UTC offset including daylight saving.');
});
$('placeDialog').addEventListener('close',()=>{if(!$('placeDialog').open)cancelLocation()});
$('locationBtn').onclick=()=>{
  cancelLocation();
  window.site23?.menu();inputs.lat.value=lat;inputs.lon.value=lon;inputs.zone.value=zone;
  updatePlaceAction();
  $('geoMsg').textContent=tr('默认在本机计算，联网查天气另需点击授权。自定义时区请自行计入夏令时。','Coordinates stay local by default. Weather lookup is opt-in. Include daylight saving in the UTC offset if applicable.');
  openDialog('placeDialog');
};
$('coords').onsubmit=e=>{
  e.preventDefault();setPlace('自定义',enteredPlace());
};
$('geo').onclick=()=>{
  const request=++locationRequest;
  const fail=()=>{if(request!==locationRequest)return;$('geoMsg').textContent=tr('无法定位。请检查浏览器权限，或选择城市、手动输入坐标。','Location unavailable. Check browser permissions, select a city or enter coordinates.');$('geo').disabled=$('keepSite').disabled=false};
  if(!navigator.geolocation){fail();return}
  $('geo').disabled=$('keepSite').disabled=true;$('geoMsg').textContent=tr('正在获取坐标…','Getting location…');
  const success=pos=>{
    if(request!==locationRequest)return;
    $('geo').disabled=$('keepSite').disabled=false;
    if(!$('placeDialog').open)return;
    const y=pos?.coords?.latitude,x=pos?.coords?.longitude;
    if(!Number.isFinite(y)||!Number.isFinite(x)||Math.abs(y)>90||Math.abs(x)>180)return fail();
    inputs.lat.value=y.toFixed(5);inputs.lon.value=x.toFixed(5);
    inputs.zone.value=-new Date(instant).getTimezoneOffset()/60;
    updatePlaceAction();
    $('geoMsg').textContent=tr('已填入设备坐标和时区，确认后点击「应用坐标」。','Check the coordinates and time zone, then tap Apply coordinates.');
  };
  try{navigator.geolocation.getCurrentPosition(success,fail,{timeout:10000})}catch{fail()}
};
const normalizeName=name=>String(name).trim().toLowerCase().replace(/\s+/g,'');
function matchingObjects(query,exactOnly=false){
  const q=normalizeName(query);
  const objects=[...sky.planets,...catalog,...Cosmos.objects];
  const hip=/^(?:hip)?(\d+)$/.exec(q);
  if(hip){const extra=Depth.get(+hip[1]);if(extra)objects.push(extra)}
  if(!q)return exactOnly?[]:objects.filter(o=>!o.vector||o.kind||names[o.id]);
  const exact=[],partial=[];
  for(const o of objects){
    const aliases=o.kind?[o.id,...o.aliases]:o.vector?['hip'+o.id,String(o.id),names[o.id],starsEn[o.id],traditionalNames[o.id],...starCodes(o.id)]:[o.id,bodies[o.id][0]];
    const keys=aliases.filter(Boolean).map(normalizeName);
    if(keys.includes(q))exact.push(o);
    else if(keys.some(key=>key.includes(q)))partial.push(o);
  }
  return exactOnly?exact:[...exact,...partial];
}
function search(){
  rows($('results'),matchingObjects($('query').value).slice(0,60));
}
$('searchBtn').onclick=()=>{$('query').value='';openDialog('searchDialog');search();$('query').focus()};
$('query').oninput=search;
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
  tab=b.dataset.tab;
  document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',el===b));
  $('list').scrollTop=0;targets();
});
$('language').onclick=()=>{
  setLanguage(language==='zh'?'en':'zh');window.W23?.refresh();
  render();
};
setLanguage(readLanguage(),false);
const sunNow=A.Equator('Sun',new Date(instant),obs,true,true);
if(A.Horizon(new Date(instant),obs,sunNow.ra,sunNow.dec).altitude>=0){tonight();previewPinned=false}else render();
new ResizeObserver(draw).observe($('field'));
setInterval(()=>{if(follow&&!timer&&!$('atlasMain').hidden&&!document.querySelector('dialog[open]'))setDate(Date.now(),true)},15000);
