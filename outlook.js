// Evaluate independent positions. skyAt() would mutate the visible catalog.
const Outlook=(()=>{
  const starsToWatch=catalog.filter(o=>names[o.id]&&o.mag<3.1);
  const systems=['Moon','Venus','Mars','Jupiter','Saturn','Mercury'];
  let nights=[],key='',forecast=null,pending=null,notice='',expires=0,expiryTimer;
  const light=$('lightLevel'),weather=$('getClouds'),msg=$('weatherMsg');
  function sample(start,observer){
    const slots=[];
    for(let time=start;time<start+24*hr;time+=30*min){
      const date=new Date(time);
      if(date.getUTCFullYear()>2101||local(time).slice(0,4)>'2100')break;
      const pos=id=>{
        const eq=A.Equator(id,date,observer,true,true);
        const h=A.Horizon(date,observer,eq.ra,eq.dec);
        return {id,alt:h.altitude,az:h.azimuth};
      };
      const sun=pos('Sun');
      if(sun.alt> -12)continue;
      const matrix=A.Rotation_EQJ_HOR(date,observer).rot,moon=pos('Moon');
      const illuminated=A.Illumination('Moon',date).phase_fraction;
      const glow=illuminated*Math.max(0,Math.sin(moon.alt*rad));
      const objects=[];
      for(const star of starsToWatch){
        const p=horizontal(matrix,star.vector);
        if(p.alt>=20)objects.push({...p,id:star.id,name:star.name,mag:star.mag});
      }
      for(const id of systems){
        const p=id==='Moon'?moon:pos(id);
        if(p.alt<20||(id==='Moon'&&illuminated<.08))continue;
        objects.push({...p,mag:A.Illumination(id,date).mag,name:tr(bodies[id][0],id)});
      }
      slots.push({time,sun:sun.alt,moon,illuminated,glow,objects});
    }
    return slots;
  }
  function rank(slots,level,clouds,now){
    const best=new Map();
    let covered=0;
    for(const slot of slots){
      const {time,moon,glow,sun}=slot;
      if(time<now)continue;
      const wx=clouds?.get(Math.floor(time/hr)*hr);
      if(wx)covered++;
      if(wx&&(wx.cloud>=85||wx.rain>=70))continue;
      for(const o of slot.objects){
        if(o.alt<=Events.obstruction(o.az))continue;
        const lunar=o.id==='Moon';
        if(!lunar&&o.mag>[3.1,2.6,1.7,.9][level])continue;
        const distance=Math.acos(Math.min(1,Math.max(-1,
          Math.sin(o.alt*rad)*Math.sin(moon.alt*rad)+
          Math.cos(o.alt*rad)*Math.cos(moon.alt*rad)*Math.cos((o.az-moon.az)*rad))))/rad;
        const glare=lunar?0:glow*(12+28*Math.max(0,1-distance/75));
        const visibility=lunar?12:(2.5-Math.max(-2,o.mag))*(4+level);
        const score=38*Math.sin(o.alt*rad)+visibility-glare-
          Math.max(0,18+sun)*1.7-(wx?wx.cloud*.56+wx.rain*.25+Math.max(0,(wx.humidity||0)-75)*.25+(wx.wind||0)*.28:0);
        const old=best.get(o.id);
        const item={o,slot,score,wx};
        if(!old||(!old.wx&&wx)||((!!old.wx===!!wx)&&old.score<score))best.set(o.id,item);
      }
    }
    return [...best.values()].filter(x=>!covered||x.wx).sort((a,b)=>b.score-a.score).slice(0,3);
  }
  function parse(hourly){
    const map=new Map(),percent=n=>Number.isFinite(n)&&n>=0&&n<=100;
    if(!Array.isArray(hourly?.time))return map;
    hourly.time.forEach((t,i)=>{
      const cloud=hourly.cloud_cover?.[i],rain=hourly.precipitation_probability?.[i];
      if(!Number.isSafeInteger(t)||!Number.isSafeInteger(t*1000)||t%3600!==0||!percent(cloud)||!percent(rain))return;
      const humidity=hourly.relative_humidity_2m?.[i],wind=hourly.wind_speed_10m?.[i];
      map.set(t*1000,{cloud,rain,humidity:percent(humidity)?humidity:undefined,
        wind:Number.isFinite(wind)&&wind>=0?wind:undefined});
    });
    return map;
  }
  // Open-Meteo returns UTC hours for yesterday and nine days starting today.
  function available(start,end,now=Date.now()){
    const midnight=Math.floor(now/(24*hr))*24*hr;
    return end>midnight-24*hr&&start<midnight+9*24*hr;
  }
  const outside=()=>tr('所选日期超出预报范围，未发送坐标。','Outside forecast range. No coordinates sent.');
  function remaining(){
    const left=expires-Date.now();
    return key===location()&&forecast&&left>0&&left<=hr?left:0;
  }
  function status(){
    return remaining()?tr('本地缓存至 ','Cached until ')+local(expires).replace('T',' ')+' · '+zoneName():'';
  }
  const failure=()=>remaining()?tr('更新失败，沿用有效预报。','Refresh failed. Using the previous forecast. '):
    tr('更新失败。','Refresh failed. ');
  async function refresh(start,end,controller){
    if(!available(start,end))throw Error('range');
    const place=location(),[y,x]=place.split(',');
    const timeout=setTimeout(()=>controller.abort(),15000);
    try{
      const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+y+'&longitude='+x+
        '&hourly=cloud_cover,precipitation_probability,relative_humidity_2m,wind_speed_10m&timeformat=unixtime&forecast_days=9&past_days=1',
        {signal:controller.signal,referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',redirect:'error'});
      if(!res.ok)throw Error();
      const data=parse((await res.json()).hourly);
      for(const t of data.keys())if(!available(t,t+hr))data.delete(t);
      if(controller.signal.aborted||location()!==place||![...data.keys()].some(t=>t<end&&t+hr>start))throw Error();
      use(data);
    }finally{clearTimeout(timeout)}
  }
  function paint(){
    const node=$('picks'),now=Date.now();
    node.replaceChildren();
    clearTimeout(expiryTimer);
    if(forecast&&!remaining()){forecast=null;notice=tr('预报已过期。','Forecast expired. ')}
    if(remaining())expiryTimer=setTimeout(paint,remaining()+1);
    const start=planStart,end=start+24*hr;
    const today=start<=now&&end>now;
    const rest=nights.filter(s=>!today||s.time>=now);
    const count=rest.filter(s=>forecast?.has(Math.floor(s.time/hr)*hr)).length;
    const picks=rank(rest,Number(light.value||1),forecast,-Infinity);
    const label=count?tr('已计入预报','Forecast included'):tr('未计入天气','Weather excluded');
    const inRange=available(start,end,now);
    msg.textContent=(inRange?notice:outside())+label+(count&&count<rest.length?tr(' · 仅推荐有预报的时段',' · Covered hours only'):'')+
      (count?' · '+status():'');
    weather.disabled=!!pending||!inRange;
    if(!picks.length){
      node.textContent=!rest.length?tr('本晚没有剩余的深暮光或夜间时段，可查看下一晚。','No remaining dark samples. Try the next night.'):
        tr('当前条件下暂无合适目标。可更换日期或检查现场光照设置。','No suitable targets. Check skyglow or try a different night.');
      return;
    }
    for(const {o,slot,wx} of picks){
      const button=document.createElement('button'),top=document.createElement('b'),small=document.createElement('small');
      const t=local(slot.time),next=t.slice(0,10)!==local(start).slice(0,10);
      top.textContent=o.name+'  ·  '+(next?tr('次日 ','+1d '):'')+t.slice(11)+'  ·  '+compass(o.az)+' '+Math.round(o.alt)+'°';
      small.textContent=(slot.moon.alt<=0?tr('月落后或月出前','Moon down'):tr('月面照亮 ','Moon lit ')+Math.round(slot.illuminated*100)+'%')+
        (wx?tr(' · 云量 ',' · Cloud ')+wx.cloud+'%'+tr(' · 降水概率 ',' · Rain chance ')+wx.rain+'%':'');
      button.append(top);button.append(small);button.insertAdjacentHTML?.('beforeend',icon('right'));
      button.onclick=()=>{
        $('planDialog').close();change(slot.time);
        select(sky.planets.find(p=>p.id===o.id)||catalog.find(p=>p.id===o.id));
        $('field').scrollIntoView({block:'center'});
      };
      node.append(button);
    }
  }
  function cancel(){
    clearTimeout(expiryTimer);
    pending?.abort();pending=null;notice='';
  }
  function show(start,observer){
    cancel();
    const place=[lat.toFixed(1),lon.toFixed(1)].join(',');
    if(place!==key){key=place;forecast=null}
    nights=sample(start,observer);
    paint();
  }
  weather.onclick=async()=>{
    if(weather.disabled)return;
    const controller=new AbortController();
    pending=controller;notice=tr('查询中… ','Loading… ');paint();
    try{
      await refresh(planStart,planStart+24*hr,controller);
      if(pending!==controller)return;
      notice='';
    }catch{
      if(pending!==controller)return;
      notice=failure();
    }finally{
      if(pending===controller){pending=null;paint()}
    }
  };
  $('planDialog').addEventListener('close',()=>{if(!$('planDialog').open)cancel()});
  light.onchange=paint;
  function location(){return [lat.toFixed(1),lon.toFixed(1)].join(',')}
  function use(map){key=location();forecast=map;expires=Date.now()+hr}
  function at(ms){return remaining()?forecast.get(Math.floor(ms/hr)*hr):null}
  return {show,sample,rank,parse,use,at,location,refresh,remaining,status,available,outside,failure};
})();
