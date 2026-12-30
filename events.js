// Calendar uses the map's fixed UTC offset, including fractional zones.
// Nominal shower solar longitudes from the IMO 2027 calendar, table 5.
const Events=(()=>{
  const showers=[
    ['象限仪座','Quadrantids',230,49,'12/28–01/12',283.15,1],['天琴座','Lyrids',271,34,'04/14–04/30',32.32,4],
    ['宝瓶座 η','Eta Aquariids',338,-1,'04/19–05/28',45.5,5],['宝瓶座 δ 南','Southern Delta Aquariids',340,-16,'07/12–08/23',128,7],
    ['英仙座','Perseids',48,58,'07/17–08/24',140,8],['猎户座','Orionids',95,16,'10/02–11/07',208,10],
    ['狮子座','Leonids',152,22,'11/06–11/30',235.27,11],['双子座','Geminids',112,33,'12/04–12/20',262.2,12],['小熊座','Ursids',217,76,'12/17–12/26',270.7,12]];
  // IMO longitudes use the J2000 ecliptic, not the equinox of date used for solar terms.
  function showerPeak(shower,year){
    const [,,,,,longitude,month]=shower,rot=A.Rotation_EQJ_ECL();
    const offset=t=>{
      const earth=A.RotateVector(rot,A.HelioVector('Earth',t));
      return Pointing.delta(A.SphereFromVector(earth).lon+180,longitude);
    };
    const start=A.MakeTime(new Date(Date.UTC(year,month-1,-14)));
    return +A.Search(offset,start,start.AddDays(62)).date;
  }
  const stamp=t=>local(t).slice(5).replace('T',' ');
  const mask=Array(8).fill(0);
  const ridges=new Map();
  function recordRidge(az,alt){ridges.set(Math.round(Pointing.wrap(az)/5)%72,Math.max(0,Math.min(90,alt)));window.site23?.persist()}
  function resetRidge(){ridges.clear();window.site23?.persist()}
  function obstruction(az){
    const u=Pointing.wrap(az)/5,i=Math.round(u)%72;
    if(ridges.has(i))return ridges.get(i);
    for(let a=1;a<=5;a++)if(ridges.has((i-a+72)%72)){
      for(let b=1;b+a<=6;b++)if(ridges.has((i+b)%72)){
        const low=ridges.get((i-a+72)%72),high=ridges.get((i+b)%72);
        return low+(high-low)*(u-Math.round(u)+a)/(a+b);
      }
      break;
    }
    return mask[Math.round(az/45+8)%8]||0;
  }
  function skyline(c,project){
    if(!ridges.size&&!mask.some(Boolean))return;
    let prev;
    for(let az=0;az<=360;az+=5){
      const alt=obstruction(az),p=project({alt,az});
      if(prev&&p&&(alt||prev.alt))line(c,prev.x,prev.y,p.x,p.y,'#ffa45cbe',1.7);
      if(p&&ridges.has(az/5))dot(c,p.x,p.y,2.6,'#ffd695');
      prev=p&&{...p,alt};
    }
  }
  function position(o,t){
    const d=new Date(t);
    if(o.vector)return horizontal(A.Rotation_EQJ_HOR(d,obs).rot,o.vector);
    const q=A.Equator(o.id,d,obs,true,true),p=A.Horizon(d,obs,q.ra,q.dec);
    return {alt:p.altitude,az:p.azimuth};
  }
  const dayMs=24*hr,fmt=d=>d.toISOString().slice(0,19).replace(/[-:]/g,'')+'Z';
  function calendar(month){
    const start=fromLocal(month+'-01T00:00'),[year,m]=month.split('-').map(Number);
    const end=Date.UTC(year,m,1)-zone*hr;
    const within=t=>t>=start&&t<end,list=[];
    const add=(type,time,title,id,detail='')=>{if(within(time))list.push({time,title,id,detail,type})};
    let phase=A.SearchMoonQuarter(new Date(start));
    while(phase.time.date.getTime()<end){
      add('moon',+phase.time.date,tr(['新月','上弦月','满月','下弦月'],['New moon','First quarter','Full moon','Last quarter'])[phase.quarter],'Moon');
      phase=A.NextMoonQuarter(phase);
    }
    // Assign by local time. The July shower can peak in August in eastern zones.
    for(const shower of showers){
      const [zh,en]=shower;
      if(Math.abs(shower[6]-m)>1)continue;
      add('shower',showerPeak(shower,year),tr(zh+'流星雨',en),null,tr('常年峰值估算 · IMO','Nominal peak · IMO'));
    }
    const kind=k=>({total:tr('全','total'),partial:tr('偏','partial'),annular:tr('环','annular'),penumbral:tr('半影','penumbral')})[k];
    // Search from before the syzygy, then assign each maximum to its local month.
    // Two eclipses of the same type can occur within one calendar month.
    const early=new Date(start-dayMs);
    for(let lunar=A.SearchLunarEclipse(early);+lunar.peak.date<end;lunar=A.NextLunarEclipse(lunar.peak)){
      const peak=+lunar.peak.date;
      if(within(peak))add('eclipse',peak,tr(kind(lunar.kind)+'月食','Lunar eclipse · '+kind(lunar.kind)),'Moon',
        position({id:'Moon'},peak).alt>0?tr('食甚时在地平线上','Above horizon at maximum'):tr('食甚时在地平线下','Below horizon at maximum'));
    }
    for(let solar=A.SearchGlobalSolarEclipse(early);+solar.peak.date<end+dayMs;solar=A.NextGlobalSolarEclipse(solar.peak)){
      const localE=A.SearchLocalSolarEclipse(new Date(+solar.peak.date-dayMs),obs),at=+localE.peak.time.date;
      if(Math.abs(at-solar.peak.date)<dayMs)
        add('eclipse',at,tr('本地日食','Local solar eclipse'),'Sun',tr('本地食甚 · 勿直视','Local maximum · do not look at Sun'));
      else add('eclipse',+solar.peak.date,tr('全球日食','Global solar eclipse'),'Sun',tr('全球食甚 · 不代表本地可见','Global peak only'));
    }
    for(const id of ['Mars','Jupiter','Saturn','Uranus','Neptune']){
      const t=A.SearchRelativeLongitude(id,0,new Date(start));
      add('opp',+t.date,tr(bodies[id][0]+'冲日',id+' opposition'),id);
    }
    // Sample shared apparent ecliptic longitudes, then refine each crossing independently.
    const ids=['Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune'];
    const vec=(id,t)=>A.GeoVector(id,new Date(t),true),lon=(id,t)=>A.Ecliptic(vec(id,t)).elon;
    const grid=t=>ids.map(id=>lon(id,t)),step=dayMs/4;
    let prev=grid(start);
    for(let t=start+step;t<=end;t+=step){
      const next=grid(t);
      for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
        const d=Pointing.delta(prev[i],prev[j]),e=Pointing.delta(next[i],next[j]);
        if(Math.abs(d-e)>90||d*e>0||e===0)continue;
        const u=ids[i],v=ids[j];
        let a=t-step,b=t;
        if(!d)b=a;
        while(b-a>1000){
          const x=(a+b)/2;
          if(Pointing.delta(lon(u,x),lon(v,x))*d>0)a=x;else b=x;
        }
        const at=Math.floor((a+b)/2),angle=A.AngleBetween(vec(u,at),vec(v,at));
        add(i?'planets':'pair',at,tr(bodies[v][0]+'合'+(i?bodies[u][0]:'月'),v+'–'+u+' conjunction'),v,
          tr('地心黄经相同 · 角距 ','Equal geocentric longitude · separation ')+angle.toFixed(2)+'° · '+
          [u,v].map(id=>tr(bodies[id][0],id)+' '+position({id},at).alt.toFixed(0)+'°').join(' / ')+tr('（本地仰角）',' (local altitude)'));
      }
      prev=next;
    }
    return list.sort((a,b)=>a.time-b.time);
  }
  function ics(list,delay=60){
    const clean=value=>String(value||'').replace(/([\\;,])/g,'\\$1').replace(/\r\n?|\n/g,'\\n');
    // Fold by UTF-8 octets without splitting Chinese characters.
    function fold(row){
      let out='',n=0;
      for(const ch of row){
        const u=ch.codePointAt(0),size=u<128?1:u<2048?2:u<65536?3:4;
        if(n+size>75){out+='\r\n ';n=1}
        out+=ch;n+=size;
      }
      return out;
    }
    const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Star Atlas//Sky 2//EN'];
    for(const e of list){
      rows.push('BEGIN:VEVENT','UID:'+Math.round(e.time/60000)+'-'+(e.id||'meteor')+'-'+e.type+'@star-atlas.local',
        'DTSTAMP:'+fmt(new Date()),'DTSTART:'+fmt(new Date(e.time)),e.type==='week'?'DURATION:PT1M':'DURATION:PT30M','SUMMARY:'+clean(e.title),
        'DESCRIPTION:'+clean(e.detail));
      if(delay>0&&e.time-delay*min>Date.now())rows.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT'+delay+'M','DESCRIPTION:'+clean(e.title),'END:VALARM');
      rows.push('END:VEVENT');
    }
    return rows.concat('END:VCALENDAR','').map(fold).join('\r\n');
  }
  async function download(rows,name,delay){
    if(!rows.length)return;
    try{
      await saveAtlasFile(new Blob([ics(rows,delay)],{type:'text/calendar'}),'StarAtlas-'+name+'.ics');
      $('eventMsg').textContent=tr('请导入系统日历并核对提醒。已过提醒时间的事件仅导出日程。','Import and check alerts. Events with past alert times are exported without alarms.');
      $('eventMsg').scrollIntoView({block:'nearest'});
    }catch{$('eventMsg').textContent=tr('导出未完成','Export did not finish')}
  }
  function preview(time,id){
    $('events').close();skyTools.endRoute();change(time);
    select(id?mapObject(id):null);
    if(!id)skyTools.travel(true);
    $('field').scrollIntoView({block:'center'});
  }
  let list=[],monthRows=[],watchRows=[];
  function button(parent,title,hint,onclick){
    const el=document.createElement('button'),b=document.createElement('b'),s=document.createElement('small');
    el.className='eventRow';b.textContent=title;s.textContent=hint;el.append(b,s);el.onclick=onclick;parent.append(el);
  }
  function renderMonth(){
    const type=$('eventKind').value||'all';
    list=monthRows.filter(e=>type==='all'||type===e.type);
    $('eventsList').replaceChildren();$('saveDates').disabled=!list.length;
    $('eventMsg').textContent='';
    if(!list.length)$('eventsList').textContent=tr('此月没有符合筛选的天象。','No matching events this month.');
    for(const e of list){
      const row=document.createElement('div');row.className='dateEntry';
      button(row,stamp(e.time)+'　'+e.title,e.detail,()=>preview(e.time,e.id));
      const save=document.createElement('button');
      save.textContent='+ ICS';save.setAttribute('aria-label',tr('导出 ','Export ')+e.title+' '+stamp(e.time));
      save.onclick=()=>download([e],e.type+'-'+Math.floor(e.time/min),+$('alarmDelay').value);
      row.append(save);$('eventsList').append(row);
    }
  }
  function showMonth(month){
    if(!/^\d{4}-(0[1-9]|1[012])$/.test(month)||month<'1901-01'||month>'2099-12'){
      monthRows=[];renderMonth();
      $('eventsList').textContent=tr('请输入 1901-01 至 2099-12 的月份。','Enter a month from 1901-01 to 2099-12.');
      $('prevMonth').disabled=$('nextMonth').disabled=true;return;
    }
    $('eventMonth').value=month;
    $('prevMonth').disabled=month==='1901-01';$('nextMonth').disabled=month==='2099-12';
    $('eventMsg').textContent='';
    $('eventHint').textContent=cityName(site)+' · '+zoneName()+tr(' · 点事件预览时刻',' · Tap an event to preview');
    monthRows=calendar(month);renderMonth();
  }
  function shift(n){
    const [y,m]=$('eventMonth').value.split('-').map(Number);
    if(y&&m)showMonth(new Date(Date.UTC(y,m-1+n)).toISOString().slice(0,7));
  }
  function timeline(start){
    const rows=[];
    for(let i=0;i<=144;i++){
      const time=start+i*10*min;
      if(local(time).slice(0,4)>'2100')break;
      rows.push({time,sun:position({id:'Sun'},time).alt,matrix:A.Rotation_EQJ_HOR(new Date(time),obs).rot});
    }
    return rows;
  }
  function path(o,start,grid=timeline(start)){
    return grid.map(({time,sun,matrix})=>{
      const p=o.vector?horizontal(matrix,o.vector):position(o,time);
      return {...p,time,sun,visible:p.alt>obstruction(p.az),night:sun< -6};
    });
  }
  // Each block is contiguous. Show the block containing the highest eligible sample.
  function bestBlock(samples,minAlt,dark){
    let best,block;
    for(const p of samples){
      if(!p.visible||p.alt<minAlt||p.sun>=dark){block=null;continue}
      if(!block)block={start:p.time,peak:p};
      block.end=p.time;
      if(p.alt>block.peak.alt)block.peak=p;
      if(!best||block.peak.alt>best.peak.alt)best=block;
    }
    return best;
  }
  function showList(){
    const items=Inspector.entries(),root=$('watchRows');
    const elevation=parseInt($('watchElev').value,10)||0,dark=Number($('watchDark').value)||-12;
    const grid=timeline(Math.floor(instant/min)*min);
    const plan=items.map(o=>({o,slot:window.W23?W23.windowFor(o,path(o,instant,grid),elevation,dark):bestBlock(path(o,instant,grid),elevation,dark)}));
    plan.sort((a,b)=>(a.slot?.peak.time??Infinity)-(b.slot?.peak.time??Infinity));
    root.replaceChildren();watchRows=[];$('eventMsg').textContent='';
    $('watchHint').textContent=cityName(site)+' · '+zoneName()+' · '+(follow?tr('实时','Live'):tr('预览','Preview'))+' '+stamp(instant)+' → '+stamp(grid.at(-1).time);
    if(!items.length)root.textContent=tr('在星图、详情或全局搜索点 ☆ 收藏，再来这里查看推荐时刻。','Save a target on the map, in Details or Search to see its best time here.');
    for(const {o,slot} of plan){
      const row=document.createElement('div');row.className='dateEntry';
      const p=slot?.peak;
      const windowText=slot?stamp(slot.start)+(slot.start===slot.end?'':' – '+stamp(slot.end)):'';
      const label=p?(p.quality||'')+tr('推荐 ','Best ')+stamp(p.time)+' · '+compass(p.az)+' '+Math.round(p.az)%360+'° · '+tr('仰角 ','Alt ')+p.alt.toFixed(1)+'°':
        o.id==='Sun'?tr('不安排太阳观测，请勿直视。','Solar observing excluded. Never look at the Sun.'):tr('没有符合条件的采样点','No matching samples');
      button(row,o.name+(p?'  ·  '+windowText:''),label,()=>preview(p?.time??instant,o.id));
      const pathButton=document.createElement('button');pathButton.textContent=tr('轨迹','Path');
      pathButton.onclick=()=>open(true,o);row.append(pathButton);root.append(row);
      if(p)watchRows.push({type:'watch',time:p.time,id:o.id,title:tr('观测 ','Observe ')+o.name,detail:windowText+' · '+zoneName()+' · '+label});
    }
    $('watchExport').disabled=!watchRows.length;
  }
  function transit(o,start){
    const date=new Date(start);
    if(!o.vector)return +A.SearchHourAngle(o.id,obs,0,date).time.date;
    // Local sidereal angle and equatorial position must refer to the same equinox.
    let t=start;
    for(let k=0;k<3;k++){
      const d=new Date(t),[x,y]=rotate(A.Rotation_EQJ_EQD(d).rot,o.vector);
      const delta=Pointing.delta(Math.atan2(y,x)/rad,A.SiderealTime(d)*15+obs.longitude);
      t+=(k?delta:Pointing.wrap(delta))*dayMs/360.985647;
    }
    return t;
  }
  function trace(){
    const o=mapObject(isNaN(+$('trackSelect').value)?$('trackSelect').value:+$('trackSelect').value);
    if(!o)return;
    const samples=path(o,instant);
    const highest=samples.reduce((a,b)=>a.alt>b.alt?a:b);
    const parts=[];
    for(const [n,zh,en] of [[1,'升','Rise'],[-1,'落','Set']]){
      const crossing=samples.findIndex((v,i)=>i>0&&v.alt*n>=0&&samples[i-1].alt*n<0);
      if(crossing<0)continue;
      let a=samples[crossing-1].time,b=a+10*min;
      for(let j=0;j<7;j++){const mid=(a+b)/2;if(position(o,mid).alt*n>0)b=mid;else a=mid}
      parts.push({time:b,title:tr(zh,en)});
    }
    const meridian=transit(o,instant);
    if(meridian<=samples.at(-1).time)parts.push({time:meridian,title:tr('中天','Transit')});
    parts.sort((a,b)=>a.time-b.time);
    $('trackSummary').textContent=cityName(site)+' · '+zoneName()+' · '+tr('未来 24 小时','Next 24 hours')+'\n'+parts.map(p=>p.title+' '+stamp(p.time)).join(' · ')+
      (parts.length?'\n':'')+tr('最高采样 ','Highest sample ')+stamp(highest.time)+' · '+highest.alt.toFixed(1)+'°';
    const canvas=$('trackPlot'),c=canvas.getContext('2d');canvas.width=740;canvas.height=310;
    c.fillStyle='#091323';c.fillRect(0,0,740,310);
    const floor=Math.min(0,Math.floor(Math.min(...samples.map(p=>p.alt))/30)*30);
    const y=v=>250-(v-floor)*220/(90-floor);
    c.font='20px system-ui';
    for(let d=floor;d<=90;d+=30){
      line(c,66,y(d),712,y(d),d?'#223955':'#7e978b',2);c.fillStyle='#99b0c6';c.fillText(d+'°',12,y(d)+5);
    }
    c.textAlign='center';
    samples.forEach((p,i)=>{
      const x=66+i*4.4;
      if(i%36===0){c.fillStyle='#bdd0ed';c.fillText(local(p.time).slice(11),x,296)}
      if(!i)return;
      line(c,x-4.4,y(samples[i-1].alt),x,y(p.alt),!p.visible?'#56708a':p.night?'#79e2cb':'#f0c17a',4);
    });
    const plot=document.createElement('canvas');
    plot.width=canvas.width;plot.height=canvas.height;
    plot.getContext('2d').drawImage(canvas,0,0);
    const slider=$('trackScrub'),jump=$('trackJump');
    slider.max=String(samples.length-1);slider.value='0';
    function scrub(){
      const p=samples[+slider.value],x=66+4.4*Number(slider.value);
      c.drawImage(plot,0,0);
      line(c,x,16,x,258,'#f4e2bb96',2);
      dot(c,x,y(p.alt),9,'#f8d58e');ring(c,x,y(p.alt),10,'#08142e',2);
      jump.textContent=stamp(p.time)+' · '+compass(p.az)+' '+Math.round(p.az)%360+'° · '+p.alt.toFixed(1)+'° '+tr('看星图','Map');
      jump.onclick=()=>preview(p.time,o.id);
    }
    slider.oninput=scrub;scrub();
    canvas.onclick=e=>{
      const rect=canvas.getBoundingClientRect();
      slider.value=String(Math.round(((e.clientX-rect.left)*740/rect.width-66)/4.4));scrub();
    };
    const panel=$('trackPoints');panel.replaceChildren();
    for(let i=0;i<samples.length;i+=12){
      const p=samples[i];button(panel,stamp(p.time)+'　'+compass(p.az)+' '+Math.round(p.az)+'° · '+p.alt.toFixed(1)+'°',
        p.alt<=0?tr('地平线下','Below horizon'):!p.visible?tr('地景遮挡','Obstructed'):p.night?tr('夜间','Night'):tr('日光或暮光','Day or twilight'),()=>preview(p.time,o.id));
    }
  }
  function open(track=false,object=null,watch=false){
    stopPlayback();
    const previous=$('events').open&&$('eventMonth').value;
    if(!$('events').open)$('eventMonth').value='';
    if(!$('events').open)openDialog('events');
    $('calTab').setAttribute('aria-pressed',String(!track&&!watch));$('trackTab').setAttribute('aria-pressed',String(track));
    $('watchPanel').hidden=!watch;$('watchTab').setAttribute('aria-pressed',String(watch));
    $('monthPanel').hidden=track||watch;$('trackPanel').hidden=!track;$('eventMsg').textContent='';
    $('nativeAlerts').hidden=track||globalThis.Capacitor?.getPlatform?.()!=='android';
    if(watch)return showList();
    if(!track){
      const month=previous||day().slice(0,7);showMonth(month<'1901-01'||month>'2099-12'?local(Date.now()).slice(0,7):month);
    }else{
      const menu=$('trackSelect');menu.replaceChildren();
      const objects=[...guideObjects(),...Cosmos.objects],o=object||mapObject(selected);
      if(o&&!objects.includes(o))objects.unshift(o);
      for(const p of objects)menu.append(new Option(p.name,p.id));
      menu.value=String(o?.id||'Moon');trace();
    }
  }
  async function alerts(clear){
    const watch=!$('watchPanel').hidden,delay=watch?15:+$('alarmDelay').value;
    const rows=clear?[]:(watch?watchRows:list).map(e=>({time:Math.round(e.time-delay*min),title:stamp(e.time)+' '+zoneName()+' · '+e.title})).filter(r=>r.time>Date.now());
    const msg=$('eventMsg');
    if(!clear&&(!delay||!rows.length)){
      msg.textContent=tr('请选择提前时间，确认有尚未到提醒时间的事件。','Set a lead time and check for future alerts.');return;
    }
    $('applyAlerts').disabled=$('clearAlerts').disabled=true;
    try{
      await globalThis.Capacitor.Plugins.AtlasFiles.schedule({rows});
      msg.textContent=clear?tr('已清除本机提醒','Device alerts cleared'):tr('已安排本机提醒 ','Device alerts set · ')+rows.length;
    }catch{msg.textContent=tr('未确认提醒，请检查通知权限。','Alerts unconfirmed. Check notification permissions.')}
    finally{$('applyAlerts').disabled=$('clearAlerts').disabled=false}
  }
  $('applyAlerts').onclick=()=>alerts(false);$('clearAlerts').onclick=()=>alerts(true);
  $('eventsBtn').onclick=$('calTab').onclick=()=>open();
  $('trackTab').onclick=$('pathBtn').onclick=()=>open(true);
  $('passesTab').onclick=()=>{$('events').close();$('passBtn').click()};
  $('trackSelect').onchange=trace;
  $('prevMonth').onclick=()=>shift(-1);$('nextMonth').onclick=()=>shift(1);
  $('eventMonth').onchange=e=>showMonth(e.target.value);
  $('thisMonth').onclick=()=>showMonth(local(Date.now()).slice(0,7));
  $('eventKind').onchange=renderMonth;
  $('watchTab').onclick=()=>open(false,null,true);
  $('watchElev').onchange=$('watchDark').onchange=showList;
  $('watchExport').onclick=()=>download(watchRows,'Watch-'+day(),15);
  $('saveDates').onclick=()=>download(list,$('eventMonth').value,+$('alarmDelay').value);
  return {showers,showerPeak,ridges,recordRidge,resetRidge,skyline,calendar,bestBlock,path,position,transit,ics,mask,obstruction};
})();
