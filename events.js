// Calendar uses the map's fixed UTC offset, including fractional zones.
// Nominal shower solar longitudes from the IMO 2027 calendar, table 5.
const Events=(()=>{
  const showers=[[1,283.15,'象限仪座','Quadrantids'],[4,32.32,'天琴座','Lyrids'],[5,45.5,'宝瓶座 η','Eta Aquariids'],[7,128,'宝瓶座 δ 南','Southern Delta Aquariids'],[8,140,'英仙座','Perseids'],[10,208,'猎户座','Orionids'],[11,235.27,'狮子座','Leonids'],[12,262.2,'双子座','Geminids'],[12,270.7,'小熊座','Ursids']];
  const stamp=t=>local(t).slice(5).replace('T',' ');
  const mask=Array(8).fill(0);
  const obstruction=az=>mask[Math.round(az/45)%8];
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
    const add=(time,title,id,detail='')=>{if(within(time))list.push({time,title,id,detail})};
    let phase=A.SearchMoonQuarter(new Date(start));
    while(phase.time.date.getTime()<end){
      add(+phase.time.date,tr(['新月','上弦月','满月','下弦月'],['New moon','First quarter','Full moon','Last quarter'])[phase.quarter],'Moon');
      phase=A.NextMoonQuarter(phase);
    }
    for(const [mo,L,zh,en] of showers){
      if(m!==mo)continue;
      const p=A.SearchSunLongitude(L,new Date(start-dayMs),34);
      if(p)add(+p.date,tr(zh+'流星雨',en),null,tr('常年峰值估算 · IMO','Nominal peak · IMO'));
    }
    const kind=k=>({total:tr('全','total'),partial:tr('偏','partial'),annular:tr('环','annular'),penumbral:tr('半影','penumbral')})[k];
    const lunar=A.SearchLunarEclipse(new Date(start)),peak=+lunar.peak.date;
    if(within(peak))add(peak,tr(kind(lunar.kind)+'月食','Lunar eclipse · '+kind(lunar.kind)),'Moon',
      position({id:'Moon'},peak).alt>0?tr('食甚时在地平线上','Above horizon at maximum'):tr('食甚时在地平线下','Below horizon at maximum'));
    const solar=A.SearchGlobalSolarEclipse(new Date(start-dayMs));
    if(+solar.peak.date<end+dayMs){
      const localE=A.SearchLocalSolarEclipse(new Date(start-dayMs),obs),at=+localE.peak.time.date;
      if(Math.abs(at-solar.peak.date)<dayMs&&within(at))
        add(at,tr('本地日食','Local solar eclipse'),'Sun',tr('本地食甚 · 勿直视','Local maximum · do not look at Sun'));
      else add(+solar.peak.date,tr('全球日食','Global solar eclipse'),'Sun',tr('全球食甚 · 不代表本地可见','Global peak only'));
    }
    for(const id of ['Mars','Jupiter','Saturn','Uranus','Neptune']){
      const t=A.SearchRelativeLongitude(id,0,new Date(start));
      add(+t.date,tr(bodies[id][0]+'冲日',id+' opposition'),id);
    }
    // Geocentric ecliptic longitude conjunctions with the Moon.
    for(const id of ['Mercury','Venus','Mars','Jupiter','Saturn']){
      const delta=t=>Pointing.delta(A.Ecliptic(A.GeoVector('Moon',new Date(t),true)).elon,A.Ecliptic(A.GeoVector(id,new Date(t),true)).elon);
      let prev=delta(start);
      for(let t=start+dayMs;t<=end;t+=dayMs){
        const d=delta(t);
        if(prev<=0&&d>0&&d-prev<90){
          let a=t-dayMs,b=t;
          while(b-a>30000){const mid=(a+b)/2;if(delta(mid)<0)a=mid;else b=mid}
          const at=new Date(b),angle=A.AngleBetween(A.GeoVector('Moon',at,true),A.GeoVector(id,at,true));
          add(b,tr(bodies[id][0]+'合月',id+'–Moon conjunction'),id,tr('地心角距 ','Geocentric separation ')+angle.toFixed(1)+'°');
        }
        prev=d;
      }
    }
    return list.sort((a,b)=>a.time-b.time);
  }
  function ics(list){
    const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Star Atlas//Sky 2//EN'];
    for(const e of list)rows.push('BEGIN:VEVENT','UID:'+e.time+'-'+(e.id||'meteor')+'@star-atlas.local',
      'DTSTAMP:'+fmt(new Date()),'DTSTART:'+fmt(new Date(e.time)),'DURATION:PT30M','SUMMARY:'+e.title,
      'DESCRIPTION:'+e.detail,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT1H','DESCRIPTION:'+e.title,'END:VALARM','END:VEVENT');
    return rows.concat('END:VCALENDAR','').join('\r\n');
  }
  function preview(time,id){
    $('events').close();change(time);
    select(id?mapObject(id):null);
    if(!id)skyTools.travel(true);
    $('field').scrollIntoView({block:'center'});
  }
  let list=[];
  function button(parent,title,hint,onclick){
    const el=document.createElement('button'),b=document.createElement('b'),s=document.createElement('small');
    el.className='eventRow';b.textContent=title;s.textContent=hint;el.append(b,s);el.onclick=onclick;parent.append(el);
  }
  function showMonth(month){
    if(!/^\d{4}-(0[1-9]|1[012])$/.test(month)||month<'1901-01'||month>'2099-12')return;
    $('eventMonth').value=month;
    $('prevMonth').disabled=month==='1901-01';$('nextMonth').disabled=month==='2099-12';
    $('eventMsg').textContent='';
    $('eventHint').textContent=cityName(site)+' · '+zoneName()+tr(' · 点事件预览时刻',' · Tap an event to preview');
    list=calendar(month);$('eventsList').replaceChildren();
    for(const e of list)button($('eventsList'),stamp(e.time)+'　'+e.title,e.detail,()=>preview(e.time,e.id));
  }
  function shift(n){
    const [y,m]=$('eventMonth').value.split('-').map(Number);
    if(y&&m)showMonth(new Date(Date.UTC(y,m-1+n)).toISOString().slice(0,7));
  }
  function path(o,start){
    const out=[];
    for(let i=0;i<=144;i++){
      const time=start+i*10*min,p=position(o,time);
      out.push({...p,time,visible:p.alt>obstruction(p.az),night:position({id:'Sun'},time).alt<-6});
    }
    return out;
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
      parts.push(tr(zh,en)+' '+stamp(b));
    }
    const meridian=transit(o,instant);
    if(meridian<=instant+dayMs)parts.push(tr('中天 ','Transit ')+stamp(meridian));
    $('trackSummary').textContent=cityName(site)+' · '+zoneName()+' · '+tr('未来 24 小时','Next 24 hours')+'\n'+parts.join(' · ')+
      (parts.length?'\n':'')+tr('最高采样 ','Highest sample ')+stamp(highest.time)+' · '+highest.alt.toFixed(1)+'°';
    const canvas=$('trackPlot'),c=canvas.getContext('2d');canvas.width=740;canvas.height=310;
    c.fillStyle='#091323';c.fillRect(0,0,740,310);
    const y=v=>244-Math.max(-16,v)*2.38;
    c.font='20px system-ui';
    for(const d of [0,30,60,90]){
      line(c,66,y(d),712,y(d),d?'#223955':'#7e978b',2);c.fillStyle='#99b0c6';c.fillText(d+'°',12,y(d)+5);
    }
    c.textAlign='center';
    samples.forEach((p,i)=>{
      const x=66+i*4.4;
      if(i%36===0){c.fillStyle='#bdd0ed';c.fillText(local(p.time).slice(11),x,296)}
      if(!i)return;
      line(c,x-4.4,y(samples[i-1].alt),x,y(p.alt),!p.visible?'#56708a':p.night?'#79e2cb':'#f0c17a',4);
    });
    const panel=$('trackPoints');panel.replaceChildren();
    for(let i=0;i<=144;i+=12){
      const p=samples[i];button(panel,stamp(p.time)+'　'+compass(p.az)+' '+Math.round(p.az)+'° · '+p.alt.toFixed(1)+'°',
        p.alt<=0?tr('地平线下','Below horizon'):!p.visible?tr('地景遮挡','Obstructed'):p.night?tr('夜间','Night'):tr('日光或暮光','Day or twilight'),()=>preview(p.time,o.id));
    }
  }
  function open(track=false){
    if(!$('events').open)openDialog('events');
    $('calTab').setAttribute('aria-pressed',String(!track));$('trackTab').setAttribute('aria-pressed',String(track));
    $('monthPanel').hidden=track;$('trackPanel').hidden=!track;$('eventMsg').textContent='';
    if(!track){
      const month=day().slice(0,7);showMonth(month<'1901-01'||month>'2099-12'?local(Date.now()).slice(0,7):month);
    }else{
      const menu=$('trackSelect');menu.replaceChildren();
      const objects=[...guideObjects(),...Cosmos.objects],o=mapObject(selected);
      if(o&&!objects.includes(o))objects.unshift(o);
      for(const p of objects)menu.append(new Option(p.name,p.id));
      menu.value=String(o?.id||'Moon');trace();
    }
  }
  $('eventsBtn').onclick=$('calTab').onclick=()=>open();
  $('trackTab').onclick=$('pathBtn').onclick=()=>open(true);
  $('passesTab').onclick=()=>{$('events').close();$('passBtn').click()};
  $('trackSelect').onchange=trace;
  $('prevMonth').onclick=()=>shift(-1);$('nextMonth').onclick=()=>shift(1);
  $('eventMonth').onchange=e=>showMonth(e.target.value);
  $('thisMonth').onclick=()=>showMonth(local(Date.now()).slice(0,7));
  $('saveDates').onclick=async()=>{
    try{
      await saveAtlasFile(new Blob([ics(list)],{type:'text/calendar'}),'StarAtlas-'+$('eventMonth').value+'.ics');
      $('eventMsg').textContent=tr('请在系统日历中导入并确认提醒。','Import into your calendar and verify alerts.');
    }catch{$('eventMsg').textContent=tr('导出未完成','Export did not finish')}
  };
  return {calendar,path,position,transit,ics,mask,obstruction};
})();
