// UI for opt-in residential tools. One controller per session.
function residenceUI({L,btn,block,note,field,row,fold,selectBox,esc,ref,text,phaseName,relation,read,setFacing}){
  const D=Dwelling,T=Tradition,F=FengShui,R=Readings,P=Pointing;
  const num=(id,min,max,value='',required=false)=>'<input type="number" step="any" id="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'" '+(required?'required':'')+'>';
  const longitude=id=>field(L('真太阳时 · 出生经度（选填）','Solar time · birth longitude (optional)'),num(id,-180,180));
  const solarHint=()=>note(L('东经填正数，西经填负数。留空采用钟表时间。填入后，八字日时与紫微用真太阳时，节气和行星仍用实际出生瞬间。','Positive east, negative west. Leave blank for civil time. Solar time adjusts BaZi day/hour and Zi Wei, preserving solar terms and planetary positions.'));
  function correction(b,midnight=0){
    if(!b.solar)return '';
    const {corrected,civil,meridian,equation,lon}=b.solar;
    const fmt=n=>(n>0?'+':'')+n.toFixed(1);
    const before=T.pillars({...b,solar:null,local:civil},midnight),after=T.pillars(b,midnight);
    const duo=p=>p.slice(2).map(q=>q.pair).join(' ');
    return block(L('真太阳时校正','Apparent solar time'),
      row(lon+'°',L('经度与时差 ','Meridian ')+fmt(meridian)+L(' 分，均时差 ',' min · equation of time ')+fmt(equation)+' min')+
      row(L('钟表 → 太阳','Clock → Solar'),T.stamp(b.wall).replace('T',' ')+' → '+T.stamp(corrected).replace('T',' '))+
      row(L('日柱 · 时柱','Day · Hour'),duo(before)+' → '+duo(after)));
  }
  const direction=p=>p===5?L('中宫','Centre'):compass(F.sectors.find(g=>g.number===p).az);
  const star=n=>['','一白','二黑','三碧','四绿','五黄','六白','七赤','八白','九紫'][n]+L('',' ('+n+')');
  const themes=()=>L(['','流动与交流，留出能自由通行的路线','照料与承接，看看常用物品是否方便取放','行动与声音，留意动静区域的交界','阅读与表达，试试更适合书写的光线','中心与取舍，先减少一处堆放','分工与规则，约定共享空间的使用时段','言语与边界，留意谈话的私密性','积累与整理，给物品安排固定归处','明亮与呈现，检查反光与明暗过渡'],
    ['','Flow · clear a shared path','Care · keep daily items accessible','Activity · separate noisy and quiet areas','Study · test reading light','Centre · clear a surface','Order · schedule shared use','Boundaries · check speech privacy','Storage · assign items a place','Visibility · check glare and contrast']);
  const flight=h=>D.flying(h,h.period);
  const periods=()=>field(L('宅运 · 按入伙或大修后启用年份选','House period · first use or major renewal'),
    selectBox('housePeriod',[L('不确定 · 仅看年、月','Unknown · year/month only'),...Array.from({length:9},(_,i)=>(i+1)+L(' 运 ',' · ')+(1864+i*20)+'–'+(1883+i*20))],0));
  let picked=null;
  const selected=h=>picked??h.face.gua.number;
  const starNote=c=>star(c.annual)+' · '+themes()[c.annual]+'<br>'+star(c.monthly)+' · '+themes()[c.monthly];
  function flyingPanel(h){
    const f=flight(h),p=selected(h),c=f.cells[p-1];
    const cells=[6,1,8,7,5,3,2,9,4].map(k=>{
      const v=f.cells[k-1];
      return btn('pal:'+k,'<b>'+direction(k)+(k===h.face.gua.number?L(' · 向',' · F'):k===h.seat.gua.number?L(' · 坐',' · B'):'')+'</b>'+
        (h.period?'<span>'+v.mountain+'　'+v.base+'　'+v.water+'</span>':'')+
        '<small>'+L('年 ','Y ')+v.annual+L('　月 ','　M ')+v.monthly+'</small>',k===p?'on':'');
    }).join('');
    return block(L('玄空飞星 · 九宫','Flying stars · Nine palaces'),
      note(h.date+' · '+f.year+L(' 立春年',' solar year')+' / '+f.month+L(' 节月',' solar month')+' · '+L('当令 ','Current ')+f.current+L(' 运','')+
        (h.period?L(' · 宅运 ',' · House ')+h.period:L(' · 未选宅运，仅列年、月',' · No house period. Annual and monthly stars only.')))+
      '<div class="nineStars">'+cells+'</div>'+note(L('北在上。点选宫位。','North up. Select a palace. ')+(h.period?L('每宫上排数字依次为山星、运星、向星。','Upper numbers show mountain, base and facing stars.'):''))
      +'<div class="insight"><b>'+direction(p)+'</b><p>'+starNote(c)+'</p>'+
      (h.period?row(L('山 · 静处','Mountain'),star(c.mountain)+' · '+themes()[c.mountain])+row(L('向 · 动处','Facing'),star(c.water)+' · '+themes()[c.water]):'')+'</div>'+
      note(L('所选日当地正午取节气，立春换年，交节换月。宅盘采用下卦近似，未排兼向替星。星名只作空间观察提示。','Local noon, year at Li Chun and months at solar boundaries. Standard chart only, no substitute stars. Symbolic prompts.')));
  }
  const spaces=()=>L(['大门','客厅','卧室','书房','厨房','卫生间','玄关','阳台'],['Front door','Living room','Bedroom','Study','Kitchen','Bathroom','Entrance','Balcony']);
  const use=()=>L(['检查开门时是否会碰到鞋柜或其他门扇','比较面对面与并排坐的感受','比较枕边早晚光线和门外声音','检查桌面反光和走动干扰','观察备餐与收纳路线是否交叉','记录用后潮气消散的时间','看看进门放包、换鞋是否顺手','记录不同时间的遮挡和风感'],
    ['Check the door swing','Compare seating positions','Compare light and noise near the bed','Check desk glare and foot traffic','Trace food preparation paths','Note how long moisture lingers','Test the route for shoes and bags','Record shade and breeze']);
  const emptyPlan=()=>({url:'',aspect:1,c:{x:.5,y:.5},north:0,marks:[]});
  let plan=emptyPlan(),generation=0,members=[],terrain=null,request=null;
  function removeImage(){
    generation++;
    if(plan.url)URL.revokeObjectURL(plan.url);
    plan=emptyPlan();
  }
  function positions(){
    return plan.marks.map(m=>({...m,...D.point(m.x,m.y,plan.c,plan.north)}));
  }
  function planPanel(){
    return '<div id="linkPlan" hidden>'+field(L('重新关联同一原图 · 保留标记','Reattach same image · retain pins'),'<input type="file" accept="image/jpeg,image/png,image/webp" id="relinkFile">')+'</div><div id="pinList" class="fieldGrid"></div>'+
      '<b>'+L('换用新图 · 重新标记','New image · start over')+'</b><input type="file" accept="image/jpeg,image/png,image/webp" id="floorFile"  aria-label="'+L('选择户型图','Choose floor plan')+'">'+
      note(L('JPEG、PNG 或 WebP，仅本页显示。先点宅心，再点图上正北方向的一点，然后选房间并点其中心。默认图上方为北。','JPEG, PNG or WebP. Stays on this page. Set the home centre and a point due north of it. Then choose a room and tap its centre. North defaults to up.'))+
      '<p id="imageMsg" role="status"></p><div id="planEdit" '+(plan.url?'':'hidden')+'><div class="fieldGrid">'+
      field(L('点击图片设置','Tap to place'),selectBox('planTool',[L('宅心','Centre'),L('正北参考点','Point north'),...spaces()],0))+
      field(L('图上正北角 ° · 顺时针','North clockwise from up °'),num('planNorth',0,360,plan.north))+'</div>'+
      '<label class="consent"><input type="checkbox" id="snapRoom">'+L('辅助识别 · 点房间空白处，按深色墙线估算中心','Assist · tap empty space to estimate centre within dark walls')+'</label>'+
      '<label class="consent"><input type="checkbox" id="sectorGrid">'+L('叠加九宫、二十四山 · 按图幅估算','9 cells and 24 directions · based on image bounds')+'</label><div id="floorLayer"></div>'+btn('undoMark',L('撤销标记','Undo marker'))+btn('removeImage',L('清除图片与标记','Clear image and marks'))+'</div>';
  }
  function drawPlan(){
    const layer=$('floorLayer');
    if(!layer)return;
    $('pinList').innerHTML=plan.marks.map((m,i)=>field((i+1)+' · '+spaces()[m.type],
      '<input data-pin="'+i+'" maxlength="24" placeholder="'+L('房间别名','Room name')+'" value="'+esc(m.label)+'">')).join('');
    $('linkPlan').hidden=!plan.marks.length;
    $('planEdit').hidden=!plan.url;
    if(!plan.url){layer.innerHTML='';return}
    const h=1000*plan.aspect,ox=plan.c.x*1000,oy=plan.c.y*1000;
    const size=Math.min(1000,h)*.042;
    const rays=F.sectors.map(g=>{
      const a=(g.az+plan.north)*rad,r=.32*Math.min(1000,h);
      return '<path transform="rotate('+(g.az+plan.north+22.5)+')" d="M0 0V-'+(1000+h)+'" stroke="#ebbd62" stroke-width="4" stroke-dasharray="9 6"/><text x="'+r*Math.sin(a)+'" y="'+(-r*Math.cos(a))+'">'+compass(g.az)+'</text>';
    }).join('');
    const pins=plan.marks.map((m,i)=>'<g transform="translate('+m.x*1000+' '+m.y*1000+')"><circle r="'+size*.75+'" fill="#123746" stroke="#a2f5e7" stroke-width="3"/><text dy=".34em">'+(i+1)+'</text></g>').join('');
    const span=Math.min(1000,h),grid=$('sectorGrid')?.checked?
      '<g transform="translate('+ox+' '+oy+') rotate('+plan.north+')" fill="#ffeac0" stroke="#174156" paint-order="stroke" stroke-width="3">'+
      [1,-1].map(n=>'<path stroke="#117e78" d="M'+n*span/6+' -2000v4000M-2000 '+n*span/6+'h4000"/>').join('')+
      [...F.mountains].map((ch,i)=>'<text transform="rotate('+i*15+')" y="'+(-span*.41)+'">'+ch+'</text>').join('')+'</g>':'';
    layer.innerHTML='<img alt="'+L('本地户型图','Local plan')+'" src="'+esc(plan.url)+'"><svg viewBox="0 0 1000 '+h+'" font-size="'+size+'" aria-hidden="true"><g transform="translate('+ox+' '+oy+')">'+rays+'<path d="M0 0V-'+size*3+'l-12 28h24l-12 -28" stroke="#e45532" stroke-width="7" transform="rotate('+plan.north+')"/><circle r="13" fill="#f7c961" stroke="#1b2638" stroke-width="5"/></g>'+grid+pins+'</svg>';
  }
  function loadImage(file,keep=false){
    if(!file)return;
    $('floorFile').value='';
    const id=++generation;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024){
      $('imageMsg').textContent=L('请使用不超过 20 MB 的 PNG、JPEG 或 WebP。','Choose PNG, JPEG or WebP up to 20 MB.');return;
    }
    const url=URL.createObjectURL(file),img=new Image();
    img.onerror=()=>{URL.revokeObjectURL(url);if(id===generation&&$('imageMsg'))$('imageMsg').textContent=L('无法读取图片。','Cannot read image.')};
    img.onload=()=>{
      if(id!==generation||!$('floorLayer')){URL.revokeObjectURL(url);return}
      const aspect=img.naturalHeight/img.naturalWidth;
      if(keep&&Math.abs(aspect-plan.aspect)>0.003*plan.aspect){
        $('imageMsg').textContent=L('宽高比不符，原标记仍保留。','Aspect ratio mismatch. Pins retained.');URL.revokeObjectURL(url);return;
      }
      if(!keep&&plan.marks.length&&!confirm(L('换图将清除标记。需要保留请取消并重新关联。','Start over? Cancel and reattach to retain pins.'))){URL.revokeObjectURL(url);return}
      if(keep){if(plan.url)URL.revokeObjectURL(plan.url)}
      else removeImage();
      plan.file=file;plan.url=url;plan.aspect=aspect;
      if(keep){$('imageMsg').textContent=L('已关联，请复核标记。','Reattached. Check pin positions.');drawPlan();refresh();return}
      plan.c.y=plan.aspect/2;
      $('planTool').value=0;$('planNorth').value=0;$('imageMsg').textContent='';
      drawPlan();refresh();
    };
    img.src=url;
  }
  function mark(e){
    const r=$('floorLayer').getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.width,k=+$('planTool').value;
    if(!k){plan.c={x,y};$('planTool').value=1}
    else if(k===1){
      if(Math.hypot(x-plan.c.x,y-plan.c.y)<.02)return;
      plan.north=Math.round(P.wrap(Math.atan2(x-plan.c.x,plan.c.y-y)/rad)*10)/10%360;
      $('planNorth').value=plan.north;$('planTool').value=2;
    }else{
      let centre=null;
      if($('snapRoom')?.type==='checkbox'&&$('snapRoom').checked){
        centre=Spatial.snap($('floorLayer').querySelector('img'),x,y,plan.aspect);
        $('imageMsg').textContent=centre?L('已估算，请核对。','Check the estimated centre.'):L('边界不清，沿用点击位置。','Unclear boundary. Kept the tap.');
      }
      plan.marks.push({x,y,...centre,type:k-2,uid:Date.now()+'-'+plan.marks.length});
    }
    drawPlan();refresh();
  }
  function planText(h){
    if(!plan.marks.length)return '';
    const f=flight(h);
    return block(L('户型 · 逐室解读','Rooms · floor plan'),positions().map((m,i)=>{
      const c=f.cells[m.p-1];
      return row((i+1)+' · '+spaces()[m.type],direction(m.p)+(m.az==null?'':' '+Math.round(m.az)%360+'°')+
        (h.period?L(' · 山 / 向 ',' · Back / Front ')+c.mountain+' / '+c.water:'')+'<br>'+use()[m.type]+'<br>'+starNote(c));
    }).join('')+note(L('按宅心向外分八个扇区，宅心附近为中宫。标记为房间位置，不表示门窗朝向。','Eight sectors radiate from the centre. Pins indicate location, not the direction of a door or window.')));
  }
  function familyForm(h){
    return '<form id="memberForm" autocomplete="off"><div class="fieldGrid">'+
      field(L('代称 · 不必填真名','Alias'),'<input id="mName" maxlength="30" required>')+
      field(L('公历出生日期','Birth date'),'<input type="date" min="1901-01-01" max="2099-12-31" id="mDate" required>')+
      field(L('当地出生时间','Civil birth time'),'<input type="time" id="mTime" required>')+
      field(L('出生 UTC 时差','UTC offset at birth'),num('mZone',-12,14,h.offset,true))+
      field(L('传统排盘','Chart convention'),selectBox('mSex',[L('男','Male'),L('女','Female')],0))+
      longitude('mLon')+field(L('常用空间','Usual room'),selectBox('mRoom',spaces(),2))+'</div>'+solarHint()+
      '<button type="submit">'+L('加入家庭合参','Add household member')+'</button><p role="status" id="memberMsg"></p></form>'+
      '<div id="memberList"></div>'+note(L('本次主命盘自动参与。请先征得同住者同意。保存档案会包含成员资料，保存报告会包含代称和推算结果。','The current chart joins automatically. Ask others first. Members stay in this session. Saved reports include aliases and readings.'));
  }
  function addMember(){
    const name=$('mName').value.trim();
    if(!name||members.some(m=>m.name===name)){
      $('memberMsg').textContent=L('请用不重复的代称。','Choose a unique alias.');return;
    }
    const b=D.birth($('mDate').value+'T'+$('mTime').value,+$('mZone').value,$('mLon').value);
    const female=!!+$('mSex').value;
    members.push({name,b,zone:+$('mZone').value,female,p:T.pillars(b),z:T.ziwei(b.local,female?'F':'M',b.local.getYear(),1),space:+$('mRoom').value});
    $('memberForm').reset();$('memberMsg').textContent=L('已加入，详见下方家庭合参。','Added. See household reading below.');
    refresh();
  }
  function familyText(h,chart){
    if(!members.length)return '';
    const list=chart?[{...chart,name:L('主命盘','Main'),space:[1,2,3,6][h.room]},...members]:members;
    const marks=positions(),groups=new Set(),uses=new Set();
    const rows=list.map(m=>{
      const g=F.person(m.b,m.female).gua,d=m.p[2],k=F.interaction(d.wx[0],h.face.gua.element);
      groups.add(g.east);uses.add(m.space);
      const p=m.z.palaces.find(p=>p.role===9);
      const signal=p.main.length?p.main:m.z.palaces[(p.index+6)%12].main;
      const match=marks.filter(v=>v.type===m.space).map(v=>direction(v.p)).join(' / ');
      const take=L(['同气，比较现有布局与微调后的差别','日主生向方，先安排经常使用的物品','日主克向方，每次只改一处','向方克日主，先排查一个干扰源','向方生日主，试着保留一块空白'],
        ['Same phase · compare two layouts','Day feeds facing · put essentials first','Day regulates facing · change one item','Facing regulates day · remove one distraction','Facing feeds day · preserve open space'][k]);
      return row(esc(m.name),m.p.map(v=>v.pair).join(' ')+' · '+(m.b.solar?L('真太阳时 ','Solar ')+T.stamp(m.b.solar.corrected).slice(11):L('钟表时','Civil'))+
        '<br>'+g.name+L('命 · ',' · ')+(g.east===h.seat.gua.east?L('与宅卦同组','Same house group'):L('与宅卦异组','Different house group'))+' · '+take+
        '<br>'+L('田宅','Home')+' · '+(p.main.length?'':L('借对宫 ','Opposite '))+signal.join(' / ')+' · '+text(R.major[T.major.indexOf(signal[0])])+
        '<br>'+spaces()[m.space]+(match?' · '+match:'')+' · '+use()[m.space]);
    }).join('');
    const advice=list.length<2?L('再添加成员或主命盘可比较。','Add another person or the primary chart for comparison.'):
      (groups.size>1?L('成员命卦分属两组，分别记录偏好，避免为所有人指定一个方向。','The groups differ. Record preferences separately.'):L('命卦分组相同，仍需分别了解各人的使用习惯。','A shared group does not imply shared preferences.'))+
      (uses.size<list.length?L('多人共用同类空间，可分时轮换，分别记录噪声和眩光。',' For shared room types, compare noise and glare at different times.'):L('先找出各自常用空间之间的干扰，再一起尝试一项调整。',' Identify interference between rooms and test one change together.'));
    return block(L('家庭合参','Household reading'),rows+'<div class="insight">'+advice+'</div>');
  }
  const kinds=()=>({water:L('水系','Water'),building:L('建筑','Building'),ridge:L('山脊 / 峰','Ridge / peak')});
  function terrainPanel(h){
    const manual=F.sectors.map(g=>field(compass(g.az)+' m',num('height'+g.az,-500,9000))).join('');
    return note(esc(cityName(h.siteName))+' · '+L('使用上次宅向分析地点。选城市代表市中心，精细分析请先定位或填写住宅坐标后重新计算。','Last submitted site. A city is only a centre point. Set coordinates and update for a specific home.'))+
      note(L('点联网按钮会把该处及附近坐标发往 Open-Meteo 和 OpenStreetMap 的 Overpass 服务。不会发送生辰或户型图。','Online lookup sends site and nearby coordinates to Open-Meteo and OSM Overpass. Charts and floor plans stay here.'))+
      field(L('地物服务 · 无响应可切换','Map provider · switch if unavailable'),selectBox('mapHost',['overpass.private.coffee','overpass-api.de'],0))+
      btn('fetchLand',L('同意并联网查地形','Share location & fetch terrain'))+btn('clearLand',L('清除地形','Clear terrain'))+
      '<p role="status" id="landStatus"></p>'+
      field(L('离线导入地物 · OSM GeoJSON 或 Overpass JSON','Local OSM GeoJSON or Overpass JSON'),'<input type="file" id="landFile" accept=".geojson,.json">')+
      note(L('限 5 MB，需包含住宅周边经纬度和 OSM 标签。导入替换地物，保留海拔。','Up to 5 MB. Use nearby lon/lat features with OSM tags. Import replaces map features and keeps elevations.'))+
      fold(L('离线手填 · 海拔与周边','Offline · heights & surroundings'),'<form id="manualLand">'+
        note(L('输入宅心与周边约 300 米处已知海拔，未知留空。也可记录一个地物的方向和距离。','Enter known elevations about 300 m away. Leave unknowns blank. Optionally add a nearby feature.'))+
        field(L('宅心海拔 m','Site elevation m'),num('heightC',-500,9000))+
        '<div class="fieldGrid">'+manual+field(L('地物','Feature'),selectBox('landKind',[L('无','None'),...Object.values(kinds())],0))+
        field(L('方位','Direction'),selectBox('landAz',F.sectors.map(g=>compass(g.az)),0))+
        field(L('距离 m','Distance m'),num('landDist',0,350))+'</div><button type="submit">'+L('采用手填数据','Use manual data')+'</button></form>');
  }
  function cancel(){
    if(request)request.abort();
    request=null;
  }
  function manualLand(){
    const h=read().home;
    const z=Array(49).fill(null),items=[];
    const value=id=>$(id).value===''?null:+$(id).value;
    z[24]=value('heightC');
    F.sectors.forEach((g,i)=>{z[[3,6,27,48,45,42,21,0][i]]=value('height'+g.az)});
    const az=+$('landAz').value*45,kind=Object.keys(kinds())[+$('landKind').value-1],dist=value('landDist');
    if(kind&&dist!=null)items.push({kind,dist,az,path:[[dist*Math.sin(az*rad),-dist*Math.cos(az*rad)]]});
    if((kind&&dist==null)||(!items.length&&!z.some(Number.isFinite))){$('landStatus').textContent=L('请补充海拔或地物距离。','Enter elevation or feature distance.');return}
    if(Math.abs(h.latitude)>89.9){$('landStatus').textContent=L('极点附近不支持平面图。','Unavailable near the poles.');return}
    cancel();terrain={z,items,manual:true};$('landStatus').textContent='';refresh();
  }
  async function importLand(file){
    if(!file)return;
    const h=read().home,msg=$('landStatus');
    $('landFile').value='';cancel();
    const ctrl=new AbortController();request=ctrl;
    try{
      if(file.size>5242880)throw Error();
      const geo=D.geoFile(JSON.parse(await file.text()));
      if(request!==ctrl)return;
      const items=D.features(h,geo);
      if(!items.length)throw Error();
      terrain={z:terrain?.z||[],items,imported:true};
      msg.textContent=L('已导入地物。','Map imported.');refresh();
    }catch{
      if(request===ctrl)msg.textContent=L('未读到附近地物，请检查大小、格式、位置和标签。','Check file size, format, location and tags.');
    }finally{if(request===ctrl)request=null}
  }
  async function fetchLand(){
    const h=read().home,msg=$('landStatus');
    if(request)return;
    if(Math.abs(h.latitude)>89.9){msg.textContent=L('极点附近不支持平面图。','Unavailable near the poles.');return}
    const {points}=D.grid(h),ctrl=new AbortController();request=ctrl;
    const timer=setTimeout(()=>ctrl.abort(),22000);
    msg.textContent=L('查询海拔与周边地物…','Fetching elevations and features…');
    async function json(url){
      const res=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!res.ok)throw Error('offline');
      return res.json();
    }
    const host=+$('mapHost').value?'overpass-api.de':'overpass.private.coffee';
    const dy=360/111320,dx=dy/Math.cos(h.latitude*rad);
    const around=Math.abs(h.longitude)+dx>180?'(around:350,'+h.latitude.toFixed(6)+','+h.longitude.toFixed(6)+')':
      '('+[h.latitude-dy,h.longitude-dx,h.latitude+dy,h.longitude+dx].map(v=>v.toFixed(6)).join(',')+')';
    const query='[out:json][timeout:15];('+['way[building]','way[waterway]','way[natural=water]','way[natural=ridge]','node[natural=peak]'].map(q=>q+around+';').join('')+');out 1200 geom;';
    const [a,b]=await Promise.allSettled([
      json('https://api.open-meteo.com/v1/elevation?latitude='+points.map(p=>p.lat).join(',')+'&longitude='+points.map(p=>p.lon).join(',')),
      json('https://'+host+'/api/interpreter?data='+encodeURIComponent(query))
    ]);
    clearTimeout(timer);
    if(request!==ctrl)return;
    request=null;
    const z=a.value?.elevation,geo=b.value;
    const heights=Array.isArray(z)&&z.length===49&&z.some(Number.isFinite),osm=Array.isArray(geo?.elements)&&!geo.remark;
    if(!heights&&!osm){msg.textContent=L('查询失败，保留已有结果。可改用离线手填。','Lookup failed. Previous data retained. Use manual entry.');return}
    terrain={z:heights?z:[],items:osm?D.features(h,geo):[],heights,osm,limited:osm&&geo.elements.length>=1200};
    msg.textContent=osm?L('已更新，见下方地形图。','Updated. See map below.'):L('仅获取到海拔。请切换地物服务或导入地图。','Elevation only. Switch provider or import a map.');refresh();
  }
  function landText(h){
    if(!terrain)return '';
    const {items,z,manual,osm,heights,limited}=terrain;
    const a=D.terrain(h,z,items),colors={building:'#d2c7b1',water:'#66ccff',ridge:'#e9ad76'};
    const span=a.high?a.high.z-a.low.z:0;
    const tiles=a.heights.map(v=>{
      const t=span?(v.z-a.low.z)/span:.5;
      return '<rect x="'+(v.x-50)+'" y="'+(v.y-50)+'" width="100" height="100" fill="hsl('+(175-145*t)+' 38% '+(20+22*t)+'%)" stroke="#15293a"/>';
    }).join('');
    const shapes=items.map(o=>{
      const color=colors[o.kind];
      if(o.path.length===1)return '<circle cx="'+o.path[0][0]+'" cy="'+o.path[0][1]+'" r="11" fill="'+color+'"/>';
      return '<polyline points="'+o.path.map(p=>p.map(Math.round).join(',')).join(' ')+'" stroke="'+color+'" stroke-width="'+(o.kind==='building'?2:6)+'" fill="'+(o.kind==='building'?color:'none')+'" fill-opacity=".28"/>';
    }).join('');
    const labels=a.heights.filter(v=>v.i%2===0||manual).map(v=>'<text x="'+v.x+'" y="'+(v.y+8)+'">'+Math.round(v.z)+'</text>').join('');
    const map='<svg class="landMap" viewBox="-350 -350 700 700" aria-hidden="true">'+tiles+shapes+labels+
      '<circle r="300" stroke="#eff7ff" fill="none" stroke-dasharray="7 10"/><path d="M0 0V-118l-10 24h20l-10 -24" stroke="#ffc061" stroke-width="7" transform="rotate('+h.face.az+')"/><circle r="13" fill="#fff" stroke="#c75940" stroke-width="6"/></svg>';
    let desc=note(L('北朝上 · 虚线半径 300 m · 箭头为宅向。蓝色水系，米色建筑，橙色山脊或山峰。','North up · dashed radius 300 m · arrow shows facing. Blue water, beige buildings, orange ridges or peaks.'));
    if(a.high)desc+=row(L('海拔','Elevation'),(a.centre==null?'':L('宅心 ','Site ')+Math.round(a.centre)+' m · ')+L('样本范围 ','Sample range ')+Math.round(a.low.z)+'–'+Math.round(a.high.z)+' m'+(span>0&&a.high.i!==24?L(' · 最高点 ',' · Highest ')+compass(a.high.az):''));
    if(a.front!=null&&a.back!=null){
      const d=Math.round(a.front-a.back);
      desc+=row(L('前后地势','Relief'),L('朝向一侧平均海拔相对坐山一侧 ','Front sector mean relative to back ')+(d>0?'+':'')+d+' m。'+
        L(d>0?'面向较高地势，可在窗前核对视野。':d<0?'背侧较高，可比较房屋两侧的开敞程度。':'两侧样本相近，优先观察近处遮挡。',
        d>0?' Check the view towards higher ground.':d<0?' Compare the more elevated back with the front.':' Compare obstructions nearby.'));
    }
    for(const [key,name] of Object.entries(kinds())){
      const group=items.filter(v=>v.kind===key),o=group[0];
      if(o)desc+=row(name,group.length+L(' 项，最近约 ',' mapped, nearest about ')+Math.round(o.dist)+' m · '+compass(o.az)+' · '+
        L(Math.abs(P.delta(o.az,h.windowAz))<45?'接近窗向，可现场核对视线。':'偏离窗户正前方。',Math.abs(P.delta(o.az,h.windowAz))<45?'Near window direction. Check the view.':'Off the window axis.'));
    }
    const status=terrain.imported?L('本地导入地物','Imported features')+' · '+ref('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors · ODbL')+(z.length?' · Open-Meteo / Copernicus DEM '+L('或手填海拔','or manual heights'):''):manual?L('手填数据','Manual entries'):[
      heights?'':L('海拔获取失败。','Elevation unavailable.'),
      osm?(items.length?'':L('未返回相关地物。','No mapped features returned.')):L('地物获取失败。','Map features unavailable.'),
      limited?L('仅显示部分地物。','Partial results.'):'',
      ref('https://open-meteo.com/en/docs/elevation-api','Open-Meteo · Copernicus DEM'),
      ref('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors · ODbL')
    ].join(' ');
    return block(L('周边地形 · 约 700 米见方','Local terrain · ~700 m square'),map+desc+note(status)+note(L('地物和高程可能不完整，未建模建筑高度，不用于判断安全、排水或实际日照。','Samples may be incomplete. No building heights, drainage, safety or shadow model.')));
  }
  let active=false,serial=0,offset=0,aligned=false,last=null;
  const dialog=$('roomAR');
  function closeAR(){
    if(!active)return;
    active=false;serial++;orientationFeed.stop(track);
    const v=$('roomVideo');
    v.srcObject?.getTracks().forEach(t=>t.stop());v.srcObject=null;
    if(dialog.open)dialog.close();
  }
  function track(sample){
    if(!active)return;
    const f=orientationFeed.frame(offset);
    const label=$('arRead'),band=$('arBand');
    $('arTake').disabled=true;$('arWorld').innerHTML='';
    last=null;band.innerHTML='';
    if(!sample||!f){label.textContent=L('无方向数据，关闭后手填。','No sensor. Close and enter manually.');return}
    if(Math.abs(f.alt)>65){label.textContent=L('请竖持手机，后置镜头朝前。','Hold upright, rear camera facing forward.');return}
    last=f.az;
    if(sample.source==='relative'&&!aligned){
      label.textContent=L('请对准已知正北并校准。','Aim at known north to align.');return;
    }
    const g=F.bearing(f.az);
    label.textContent=compass(f.az)+' '+f.az.toFixed(1)+'° · '+g.gua.name+' · '+g.mountain+L('向','');
    const marks=F.sectors.map(s=>{
      const x=P.delta(s.az,f.az);
      if(Math.abs(x)>48)return '';
      return '<b style="left:'+(50+x)+'%">'+compass(s.az)+'<br>'+s.name+'</b>';
    }).join('');
    band.innerHTML=marks;
    // Display the eight horizon directions in the camera frame as well as
    // the bearing strip. Video is centre-cropped by object-fit: cover.
    const v=$('roomVideo'),width=v.clientWidth,height=v.clientHeight;
    const focal=P.focal(width,height,72,v.videoWidth,v.videoHeight);
    $('arWorld').innerHTML=F.sectors.map(g=>{
      const pt=P.project(f,P.direction(g.az,0),focal);
      if(!pt||Math.abs(pt.x)>width*.48||Math.abs(pt.y)>height*.47)return '';
      return '<span style="left:'+(width/2+pt.x)+'px;top:'+(height/2+pt.y)+'px">'+g.name+' · '+compass(g.az)+'</span>';
    }).join('');
    $('arTake').disabled=false;
  }
  function openAR(){
    if(active)return;
    active=true;const ticket=++serial;
    offset=0;last=null;aligned=false;
    $('arRead').textContent=L('等待方向…','Waiting for orientation…');
    $('arBand').innerHTML='';$('arWorld').innerHTML='';$('arTake').disabled=true;
    $('arNorth').textContent=L('对准正北校准','Align to north');
    $('arTake').textContent=L('采用宅向','Use facing');
    $('arExit').textContent=L('退出','Exit');
    $('arCameraHint').textContent=L('竖持，准星朝外。方位带为示意，先校准正北。','Hold upright and aim out. Approximate compass strip. Align north first.');
    dialog.showModal();
    orientationFeed.start(track);
    (async()=>{
      try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
        if(ticket!==serial){stream.getTracks().forEach(t=>t.stop());return}
        $('roomVideo').srcObject=stream;await $('roomVideo').play();
      }catch{
        if(ticket===serial){
          $('roomVideo').srcObject?.getTracks().forEach(t=>t.stop());$('roomVideo').srcObject=null;
          $('arCameraHint').textContent=L('相机不可用，仍可用方向带。','Camera unavailable. Compass only.');
        }
      }
    })();
  }
  dialog.addEventListener('close',closeAR);
  $('arExit').onclick=closeAR;
  $('arNorth').onclick=()=>{
    if(last==null)return;
    offset-=last;aligned=true;track({source:'aligned'});
  };
  $('arTake').onclick=()=>{
    if(last==null||$('arTake').disabled)return;
    const value=Math.round(last*10)/10%360;
    closeAR();setFacing(value);
    $('homeAz').scrollIntoView({block:'center'});
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)closeAR()});
  window.addEventListener('pagehide',closeAR);
  function extras(h,chart){
    return planText(h)+familyText(h,chart)+landText(h);
  }
  function panel(h){
    return '<div id="homeTools">'+block(L('户型、家庭与周边','Plan, people & terrain'),
      fold(L('户型图 · 标记房间','Mark a floor plan'),planPanel())+
      fold(L('多人合参 · 添加成员','Add household members'),familyForm(h))+
      fold(L('地形图 · 海拔与周边','Terrain & surroundings'),terrainPanel(h)))+'</div>';
  }
  function refresh(){
    const {home,chart}=read();
    if(!home||!$('extras'))return;
    $('extras').innerHTML=extras(home,chart);
    $('memberList').innerHTML=members.map((m,i)=>btn('removeMember:'+i,L('移除 ','Remove ')+esc(m.name))).join('');
  }
  function mount(){
    if(!$('homeTools'))return;
    drawPlan();
    $('landFile').onchange=e=>importLand(e.target.files[0]);
    $('pinList').oninput=e=>{
      const m=plan.marks[+e.target.dataset.pin];if(m){m.label=e.target.value.trim();refresh()}
    };
    $('sectorGrid').onchange=drawPlan;
    $('relinkFile').onchange=e=>{loadImage(e.target.files[0],true);e.target.value=''};
    $('floorFile').onchange=e=>loadImage(e.target.files[0]);
    $('floorLayer').onclick=mark;
    $('planNorth').oninput=e=>{
      if(!e.target.value||!e.target.validity.valid)return;
      plan.north=+e.target.value;drawPlan();refresh();
    };
    refresh();
  }
  function click(action,i){
    switch(action){
      case 'pal':
        picked=i;$('flying').innerHTML=flyingPanel(read().home);break;
      case 'undoMark':plan.marks.pop();drawPlan();refresh();break;
      case 'removeImage':removeImage();$('floorFile').value='';drawPlan();refresh();break;
      case 'removeMember':members.splice(i,1);refresh();break;
      case 'fetchLand':fetchLand();break;
      case 'clearLand':cancel();terrain=null;$('manualLand').reset();$('landStatus').textContent='';refresh();break;
      case 'roomAR':openAR();break;
      case 'jumpTools':$('homeTools').scrollIntoView({block:'start'});break;
      case 'jumpFlight':$('flying').scrollIntoView({block:'start'});break;
    }
  }
  function reset(){
    closeAR();cancel();removeImage();terrain=null;members=[];picked=null;
  }
  function update(previous,next,retain=false){
    picked=null;cancel();
    if(previous&&(previous.latitude!==next.latitude||previous.longitude!==next.longitude)){
      terrain=null;
      if(!retain){removeImage();members=[]}
    }
  }
  function detailed({chart,home,focus,cast,slip}){
    const out=[];
    const scene=L(['个人节奏','事业与学习','关系相处','资源规划','家庭与居所'],['Personal rhythm','Work and study','Relationships','Resources','Home'])[focus];
    const trial=L(['任选一项搁置的小事，记录开始前后各花了多少时间。','在相同时间段完成两次同类任务，第二次只调整一个干扰源。','选一件两人都在意的小事，先各自说出需要，再复述对方的想法。','列出本周最常用与最少用的三样东西，试着重新分配空间和时间。','选择一处每天必经的地方，分别在早晚走一遍，记录不顺手的地方。'],
      ['Time one small postponed task, including setup.','Repeat a comparable task at the same hour and change just one distraction.','Share one need each, then reflect back what you heard.','Compare three frequent and three rare uses of time or space this week.','Walk a daily route morning and evening and note friction.'])[focus];
    const review=L(['开始的阻力是否变小','中断次数和返工是否减少','双方能否说出一致的下一步','常用物品是否更容易取放','不同使用者是否都觉得更顺手'],
      ['Was it easier to start','Were there fewer interruptions or revisions','Can both describe the same next step','Are daily items easier to reach','Is it easier for everyone'])[focus];
    if(chart){
      const {p,z,lights}=chart,all=p.map(v=>v.wx).join(''),counts=[...'木火土金水'].map((k,i)=>({label:phaseName(i),n:all.split(k).length-1}));
      const key=z.palaces.find(q=>q.role===[0,8,2,4,9][focus]);
      const mirror=z.palaces[(key.index+6)%12];
      const view=q=>q.name+' · '+text(R.palace[q.role])+'<br>'+(q.main.length?q.main.map(s=>s+' · '+text(R.major[T.major.indexOf(s)])).join('<br>'):L('空宫，参看对宫。','Empty. Read alongside the opposite house.'));
      const link=[...key.main,...key.minor].filter(s=>z.annualChanges.includes(s));
      const hidden=p[1].hidden.map(([stem,r])=>stem+' · '+r+' '+relation(r)).join(' / ');
      out.push(row(L('四柱与月令','Pillars'),p.map(v=>v.pair).join('　')+'<br>'+counts.map(k=>k.label+' '+k.n).join(' · ')+'<br>'+
        L('月支藏干 ','Month hidden stems ')+hidden+'<br>'+L('统计八个明字，藏干另列。数量不能直接判断旺衰或需要补什么。','Visible counts only. Hidden stems are separate. Counts alone cannot establish strength or needs.')));
      out.push(row(L('本宫','Focus house'),view(key))+row(L('对宫','Opposite'),view(mirror)));
      out.push(row(L('时间线','Timing'),(z.decade?L('大限 ','Decade ')+z.decade.start+'–'+(z.decade.start+9)+' · '+z.decade.name+' · '+text(R.palace[z.decade.role])+'<br>':'')+
        chart.year+' / '+chart.month+L(' 农历 · ',' lunar · ')+
        (link.length?link.map(s=>s+'化'+'禄权科忌'[z.annualChanges.indexOf(s)]).join(' · '):L('本宫主辅星未遇流年四化，参考流年宫位。','No annual transformation in this house. Consider the annual house.'))+
        '<br>'+L('流月对应 ','Month focus ')+view(z.palaces[z.monthly])));
      const planet=[2,2,5,5,6][focus],v=lights[planet];
      out.push(row(L('星宿补读','Sky context'),text(R.bodies[planet])+' · '+T.mansions[v.index]+'宿 '+v.deg.toFixed(1)+'° · '+text(R.light[planet])+'<br>'+text(R.xiu[v.index])));
    }
    if(home){
      const f=flight(home),c=f.cells[home.face.gua.number-1],target=positions().filter(m=>m.type===[1,2,3,6][home.room]);
      out.push(row(L('住宅正面','Facade'),direction(c.p)+' · '+home.date+'<br>'+starNote(c)+
        (home.period?'<br>'+L('宅运 ','Period ')+f.base+' · '+L('山星 ','Mountain ')+star(c.mountain)+' · '+L('向星 ','Facing ')+star(c.water):'')+
        (target.length?'<br>'+L('所选房间实际落位 ','Room locations ')+target.map(t=>direction(t.p)).join(' / '):'')));
      if(chart){
        const p=chart.z.palaces.find(q=>q.role===9);
        const signal=(p.main[0]||chart.z.palaces[(p.index+6)%12].main[0]);
        out.push(row(L('人宅联系','Person & home'),L('把月干「'+relation(chart.p[1].relation)+'」与田宅宫的'+signal+'放在一起看。','Consider '+relation(chart.p[1].relation)+' with property star '+signal+'. ')+
          text(R.major[T.major.indexOf(signal)])+'<br>'+use()[[1,2,3,6][home.room]]));
      }
    }
    if(cast){
      const h=classicChanges[cast.original];
      out.push(row(L('变化线索','Changing lines'),(cast.moves.length?cast.moves.map(i=>h[3][i]+' · '+L(['先试做','寻找支持','复核风险','改变方法','沟通责任','留出退出空间'][i],['Start small','Seek help','Review risks','Change method','Clarify roles','Allow an exit'][i])).join('<br>'):L('无动爻，保留现状作对照。','No moving lines. Keep a baseline.'))+
        '<br>'+L('互卦 ','Inner ')+classicChanges[cast.inner][1]+' · '+text(R.hex[cast.inner])));
    }
    if(slip)out.push(row(L('每日对照','Daily check'),slip.date+' · '+T.mansions[slip.i]+'宿 · '+L('记下自己的第一反应，晚上再看今天的实际经历是否一致。','Note your first reaction and compare it with actual events tonight.')));
    const next=(home&&home.sun.windows.length&&focus===4?L('可选上面标出的直射时段，再找一个无直射时段对照。','Compare a listed sunlit interval with a shaded one. '):'')+
      trial+'<br>'+L('复盘时问自己，'+review+'？如果体验没有改善，恢复原状。','Review. '+review+'? Revert if it did not help.');
    return block(scene+' · '+L('详细解读','In depth'),out.join('')+'<div class="insight">'+next+'</div>')+
      (home?extras(home,chart):'');
  }
  function snapshot(includePhoto){
    const saved=members.map(m=>({name:m.name,date:T.stamp(m.b.wall),zone:m.zone,lon:m.b.solar?.lon,female:m.female,space:m.space}));
    const {url,file,...geometry}=plan;
    return {members:saved,geometry,plan:includePhoto&&file?file:null};
  }
  function restore(data){
    reset();
    if(!data)return;
    members=data.members.map(m=>{
      const b=D.birth(m.date,m.zone,m.lon);
      return {...m,b,p:T.pillars(b),z:T.ziwei(b.local,m.female?'F':'M',b.local.getYear(),1)};
    });
    plan={...emptyPlan(),...data.geometry};
    plan.marks.forEach((m,i)=>{m.uid??='legacy-'+i});
    if(data.plan){plan.file=data.plan;plan.url=URL.createObjectURL(data.plan)}
  }
  const context=()=>({marks:positions(),members,plan});
  return {context,snapshot,restore,spaces,themes,longitude,solarHint,correction,periods,flyingPanel,panel,extras,click,mount,reset,update,addMember,manualLand,detailed,cancel};
}
