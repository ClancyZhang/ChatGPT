// Ten-minute samples and scores are planning aids, not probabilities.
(()=>{
  const {L,esc,btn,num,sel,link,note,card,canvas,pair,root,hooks,open,put,say}=W23;
  const dayMs=24*hr,moonMemo=new Map();
  function moonAt(t){
    const key=[t,lat,lon].join('/');
    if(!moonMemo.has(key)){
      if(moonMemo.size>1400)moonMemo.clear();
      moonMemo.set(key,{...Events.position({id:'Moon'},t),lit:A.Illumination('Moon',new Date(t)).phase_fraction});
    }
    return moonMemo.get(key);
  }
  function score(o,p){
    const wx=Outlook.at(p.time),m=moonAt(p.time),glow=m.lit*Math.max(0,Math.sin(m.alt*rad));
    const cos=Math.sin(m.alt*rad)*Math.sin(p.alt*rad)+Math.cos(m.alt*rad)*Math.cos(p.alt*rad)*Math.cos((m.az-p.az)*rad);
    const glare=o.id==='Moon'?0:glow*(12+22*Math.max(cos,0)),level=+$('lightLevel').value||0;
    const penalty=wx?wx.cloud*.56+wx.rain*.25+Math.max(0,(wx.humidity||0)-75)*.25+(wx.wind||0)*.28:0;
    const n=100-36*(1-Math.sin(rad*p.alt))-glare-level*(o.kind?9:4)-penalty-Math.max(0,p.sun+18)*2;
    return {wx,n:Math.max(0,Math.min(100,Math.round(n))),glow,good:!(wx&&(wx.cloud>=85||wx.rain>=70))};
  }
  function windowFor(o,points,alt,sun){
    let best,slot;
    const covered=points.some(p=>p.visible&&p.alt>=alt&&p.sun<sun&&Outlook.at(p.time));
    for(const p of points){
      if(!p.visible||p.alt<alt||p.sun>=sun){slot=null;continue}
      const q=score(o,p);
      if(!q.good||covered&&!q.wx){slot=null;continue}
      if(!slot)slot={start:p.time};
      slot.end=p.time;
      if(!slot.peak||q.n>slot.peak.n)slot.peak={...p,...q,quality:q.n+'/100 · '+(q.wx?L('有预报','Forecast'):L('无预报','No forecast'))+' · '};
      if(!best||slot.peak.n>best.peak.n)best=slot;
    }
    return best;
  }
  W23.windowFor=windowFor;
  const net=async(url,signal=AbortSignal.timeout(18000))=>{
    const r=await fetch(url,{signal,referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store'});
    if(!r.ok)throw Error();return r.json();
  };
  const jump=(o,t)=>W23.jump(o.vector?o:mapObject(o.id),t);
  function nightTime(ms,noon){
    const t=local(ms);
    return (t.slice(0,10)===local(noon).slice(0,10)?'':L('次日 ','+1d '))+t.slice(11);
  }
  function nightSpan(slot,noon){
    const a=nightTime(slot.start,noon);
    if(slot.start===slot.end)return a+L(' · 仅一个采样点',' · single sample');
    return a+' – '+nightTime(slot.end,noon)+' · '+Math.round((slot.end-slot.start)/min)+L(' 分钟',' min');
  }
  W23.nightSpan=nightSpan;
  hooks.week=(live,cleanup)=>{
    const all=[...new Map([mapObject(selected),...Inspector.entries(),...guideObjects(),...Cosmos.objects].filter(o=>o&&o.id!=='Sun').map(o=>[o.id,o])).values()];
    root.innerHTML=note(esc(cityName(site))+' · '+zoneName()+' · '+L('从星图所在夜晚起，按天气、月光、地景与手填光害估分。每 10 分钟采样。无预报时不扣天气分。','Seven chart nights. Moon, skyline and skyglow included. Ten-minute samples. Missing forecasts carry no weather penalty.'))+
      sel('weekPick',L('选择观测对象','Target'),all.map(o=>o.name))+
      btn('weather23',L('更新天气 · 发送约 0.1° 坐标','Forecast · send ~0.1° coordinates'))+link('https://open-meteo.com/','Open-Meteo')+' · '+
      link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'<p role="status" id="weekStatus"></p>'+
      '<details><summary>'+L('导出七夜日历','Export 7 nights')+'</summary>'+
      sel('weekDelay',L('提醒','Alert'),[L('不提醒','No alert'),L('提前 15 分钟','15 min before'),L('提前 1 小时','1 h before'),L('提前 3 小时','3 h before')],1)+
      note(L('每晚最多一个未来推荐时刻。已错过的提醒不补发。日历为静态快照，不含地点名称或坐标。','One future peak per night at most. Past alerts are skipped. Static snapshot without site names or coordinates.'))+
      btn('weekExport','')+'<p role="status" id="weekResult"></p></details><div id="weekList"></div>';
    const noon=fromLocal(day()+'T12:00'),start=noon-(instant<noon&&sky.planets.at(-1).alt<0?dayMs:0),end=start+7*dayMs;
    const button=$('weather23');
    const save=$('weekExport'),result=$('weekResult');
    let pending,timer,notice='',entries=[],saving=false;
    function syncExport(){
      const future=entries.filter(e=>e.time>Date.now());
      save.disabled=!!pending||saving||!future.length;
      save.textContent=future.length?L('导出推荐时刻','Export peaks')+' · '+future.length+' (.ics)':L('没有未来推荐时刻','No future peaks');
      return future;
    }
    save.onclick=async()=>{
      if(!live()||saving||pending)return;
      const future=syncExport();
      if(!future.length)return;
      const delay=[0,15,60,180][+$('weekDelay').value];
      saving=true;syncExport();result.textContent='';
      try{
        const file=new Blob([Events.ics(future,delay)],{type:'text/calendar'});
        await saveAtlasFile(file,'StarAtlas-Week-'+local(start).slice(0,10)+'.ics');
        result.textContent=L('请导入系统日历并核对时区与提醒。','Import into your calendar and check time zone and alerts.');
      }catch{result.textContent=L('导出未完成，请重试。','Export did not finish. Try again.')}
      finally{saving=false;if(live())syncExport()}
    };
    cleanup(()=>{pending?.abort();clearTimeout(timer)});
    function paint(){
      const o=all[+$('weekPick').value],inRange=Outlook.available(start,end);
      button.disabled=!!pending||!inRange;
      clearTimeout(timer);
      const left=Outlook.remaining();
      if(left)timer=setTimeout(()=>{
        if(live()){notice=L('预报已过期。','Forecast expired. ');paint()}
      },left+1);
      $('weekStatus').textContent=inRange?notice+(left?Outlook.status():L('未计入天气','Weather excluded')):Outlook.outside();
      const rows=[];
      for(let i=0;i<7;i++){
        const t=start+i*dayMs;
        if(local(t+dayMs).slice(0,4)>'2100')break;
        const points=Events.path(o,t).filter(p=>p.time<t+dayMs&&(!follow||p.time>=Date.now())),s=windowFor(o,points,10,-12),p=s?.peak,w=p?.wx;
        const eligible=points.filter(v=>v.visible&&v.alt>=10&&v.sun< -12);
        const covered=eligible.filter(v=>Outlook.at(v.time)).length;
        const coverage=covered&&covered<eligible.length?note(L('仅部分时段有预报，仅评估已覆盖时段。','Partial forecast. Only covered times evaluated.')):'';
        rows.push({p,html:card(local(t).slice(0,10)+(p?' · '+p.quality.slice(0,-3):''),coverage+(p?
          '<meter style="width:100%" max="100" value="'+p.n+'"></meter>'+note(nightSpan(s,t)+' · '+L('推荐时刻方位 ','Best direction ')+compass(p.az)+' '+p.alt.toFixed(0)+'° · '+L('月光指数 ','Moon index ')+Math.round(p.glow*100))+
          (w?note(L('云 / 雨 / 湿度 / 风速 ','Cloud / rain / RH / wind ')+[w.cloud+'%',w.rain+'%',(w.humidity??'—')+'%',(w.wind??'—')+' km/h'].join(' · ')):'')+btn('night'+i,L('预览 ','Preview ')+local(p.time).replace('T',' ')):note(covered?L('有预报的时段均因云量或降水概率被排除。','Cloud or rain excluded all covered times.'):L('没有满足仰角或遮挡条件的夜间时段。','No eligible night window above the skyline.'))))});
      }
      $('weekList').innerHTML=rows.map(r=>r.html).join('');
      entries=rows.filter(r=>r.p).map(({p})=>({
        type:'week',time:p.time,id:o.id,title:L('观测 ','Observe ')+o.name,
        detail:local(p.time).replace('T',' ')+' '+zoneName()+' · '+p.quality+
          compass(p.az)+' '+Math.round(p.az)%360+'° · '+L('仰角 ','Alt ')+p.alt.toFixed(1)+'°'
      }));
      result.textContent='';syncExport();
      rows.forEach(({p},i)=>{if(p)$('night'+i).onclick=()=>jump(o,p.time)});
    }
    button.onclick=async()=>{
      if(button.disabled||!live())return;
      pending=new AbortController();button.disabled=true;syncExport();
      $('weekStatus').textContent=L('查询中…','Loading…');
      try{
        await Outlook.refresh(start,end,pending);
        notice=L('已更新。','Updated. ');
      }catch{notice=Outlook.failure()}finally{pending=null;if(live())paint()}
    };
    $('weekPick').onchange=paint;paint();
  };
  function showerNight(peak,ra,dec){
    const vector=unit(ra,dec),samples=[];
    for(let i=-72;i<=72;i++){
      const time=Math.floor(peak/min)*min+i*10*min;
      const {alt,az}=Events.position({vector},time);
      samples.push({time,alt,visible:alt>Events.obstruction(az),sun:Events.position({id:'Sun'},time).alt});
    }
    return Events.bestBlock(samples,10,-12);
  }
  hooks.trails=()=>{
    const rains=Events.showers,year=+day().slice(0,4),peaks=rains.map(r=>Events.showerPeak(r,year));
    // After the Ursids, the next shower belongs to January of the following year.
    let first=peaks.findIndex(t=>t+12*hr>=instant);
    if(first<0){first=0;peaks[0]=Events.showerPeak(rains[0],year+1)}
    root.innerHTML=note(L('北上东左。流星线仅示意辐射方向，不预测实际数量。','North up, east left. Streaks illustrate direction, not rates.'))+
      pair(num('duration23',L('星轨分钟','Trail minutes'),90,1,720),sel('shower23',L('流星雨','Shower'),rains.map(a=>L(a[0],a[1])),first))+
      btn('trailNow',L('星图时刻','Chart time'))+btn('trailPeak',L('极大时刻','At peak'))+btn('trailMax',L('极大附近夜空','Night near peak'))+
      '<p id="peak23" aria-live="polite"></p>'+canvas('streak23',640,640)+link('https://www.imo.net/files/data/calendar/cal2027.pdf','IMO · 2027');
    let mode='trailNow';
    function draw(){
      const i=+$('shower23').value,[,,ra,dec,period]=rains[i],p=peaks[i];
      const night=mode==='trailMax'?showerNight(p,ra,dec):null;
      const t=mode==='trailNow'?instant:night?.peak.time??p;
      for(const id of ['trailNow','trailPeak','trailMax'])$(id).setAttribute('aria-pressed',String(id===mode));
      const stamp=t=>local(t).replace('T',' ');
      let info=period+' · '+zoneName()+' · '+L('常年极大估算 ','Nominal peak ')+stamp(p);
      if(mode==='trailMax'){
        info+=L(' · 前后 12 小时内每 10 分钟采样，太阳低于 −12°，辐射点至少 10° 且无遮挡。',' · Samples every 10 min within ±12 h, Sun below −12°, radiant ≥10° and unobstructed. ');
        info+=night?L('辐射点最高的时段 ','Window with highest radiant ')+stamp(night.start)+' – '+stamp(night.end):
          L('没有符合条件的采样，显示极大时刻。','No qualifying samples. Showing peak time.');
      }
      const c=$('streak23').getContext('2d'),pos=h=>[320-284*(1-h.alt/90)*Math.sin(h.az*rad),320-284*(1-h.alt/90)*Math.cos(h.az*rad)];
      c.fillStyle='#050e1e';c.fillRect(0,0,640,640);ring(c,320,320,284,'#6897ac',2);
      c.fillStyle='#cddfff';c.textAlign='center';c.font='20px sans-serif';c.fillText('N',320,26);
      const duration=Math.max(1,Math.min(720,+$('duration23').value)),stars=catalog.filter(o=>o.mag<=3.7);
      const matrices=Array.from({length:65},(_,i)=>A.Rotation_EQJ_HOR(new Date(t+i*duration*min/64),obs).rot);
      for(const o of stars){
        let prev;c.beginPath();
        for(const M of matrices){
          const h=horizontal(M,o.vector);
          if(h.alt<=Events.obstruction(h.az)){prev=null;continue}
          const q=pos(h);if(prev)c.lineTo(...q);else c.moveTo(...q);prev=q;
        }
        c.lineWidth=Math.max(.65,2.1-o.mag*.4);c.strokeStyle=o.color;c.stroke();
      }
      const radiant=horizontal(matrices[0],unit(ra,dec)),[x,y]=pos(radiant),moon=moonAt(t);
      if(radiant.alt>Events.obstruction(radiant.az)){
        c.save();c.beginPath();c.arc(320,320,284,0,tau);c.clip();
        for(let i=0;i<23;i++){const a=i*2.4,k=40+i*11;line(c,x+k*Math.cos(a),y+k*Math.sin(a),x+(k+35)*Math.cos(a),y+(k+35)*Math.sin(a),'#fecf8f',2)}
        ring(c,x,y,14,'#ffb761',2);c.restore();
      }
      $('peak23').textContent=info+' · '+L('图示 ','Plotted ')+stamp(t)+(radiant.alt<=Events.obstruction(radiant.az)?L(' · 辐射点被遮挡或未升起',' · Radiant obstructed or below horizon'):'')+L(' 辐射点 ',' Radiant ')+compass(radiant.az)+' '+radiant.alt.toFixed(1)+'° · '+L('月面照明 ','Moon lit ')+(moon.lit*100).toFixed(0)+'% / '+moon.alt.toFixed(0)+'° · '+L('太阳 ','Sun ')+Events.position({id:'Sun'},t).alt.toFixed(0)+'°';
    }
    $('duration23').onchange=$('shower23').onchange=draw;
    for(const id of ['trailNow','trailPeak','trailMax'])$(id).onclick=()=>{mode=id;draw()};
    draw();
  };
  // SWPC Kp has no zone suffix. Always read its timestamp as UTC, even in a WebView.
  function swpcTime(value){
    if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z?$/.test(value))return NaN;
    const t=Date.parse(value.endsWith('Z')?value:value+'Z');
    return Number.isFinite(t)&&new Date(t).toISOString().slice(0,19)===value.slice(0,19)?t:NaN;
  }
  function oval(data){
    const observed=swpcTime(data?.['Observation Time']),time=swpcTime(data?.['Forecast Time']);
    if(!(observed<=Date.now()+5*min&&time>=observed&&time-observed<=2*hr))return;
    // Require one sample at each integer degree. Missing cells must never become zero.
    const cells=data.coordinates;
    if(!Array.isArray(cells)||cells.length!==360*181)return;
    const grid=new Float32Array(360*181).fill(-1);
    for(const row of cells){
      if(!Array.isArray(row))return;
      const [x,y,v]=row;
      if(!Number.isInteger(x)||x<0||x>=360||!Number.isInteger(y)||Math.abs(y)>90||
         !Number.isFinite(v)||v<0||v>100)return;
      const i=x*181+y+90;
      if(grid[i]!==-1)return;
      grid[i]=v;
    }
    return {observed,time,grid};
  }
  function plotOval(grid){
    const c=$('aur23').getContext('2d');c.fillStyle='#050d19';c.fillRect(0,0,720,362);
    for(let x=0;x<360;x++)for(let y=-90;y<=90;y++){
      const v=grid[x*181+y+90];
      if(v<1)continue;
      c.fillStyle='hsl('+(163-v*1.4)+' 84% '+(21+v*.42)+'%)';c.fillRect((x+180)%360*2,(90-y)*2,2,2);
    }
    for(let i=0;i<720;i+=60)line(c,i,0,i,362,'#ddd3',1);
    for(let i=0;i<361;i+=60)line(c,0,i,720,i,'#ddd3',1);
    ring(c,(lon+180)*2,(90-lat)*2,7,'white',2);
  }
  hooks.polar=(live,cleanup)=>{
    root.innerHTML=note(L('点击联网读取 NOAA 与 NASA 数据。使用当前时间，位置仅在本机计算。请勿直视太阳。','Load NOAA and NASA data on demand. Uses real time. Location stays on this device. Never look at the Sun.'))+
      btn('solarFetch',L('获取太阳活动与极光','Load activity & aurora'))+'<div id="solarNow"></div>'+link('https://www.swpc.noaa.gov/products/aurora-30-minute-forecast','NOAA SWPC')+link('https://sdo.gsfc.nasa.gov/data/','NASA SDO');
    const b=$('solarFetch'),missing=L('数据缺失或无效，请联网重试。','Missing or invalid data. Retry online.');
    const expired=L('已过期，请重新获取。','Expired. Load again.');
    const stamp=t=>local(t).replace('T',' ')+' '+zoneName();
    let controller,timeout,timer,deadlines=[];
    function check(){
      clearTimeout(timer);
      if(!live()||document.hidden)return;
      const now=Date.now();
      deadlines=deadlines.filter(({id,until})=>{
        if(now<until)return true;
        $(id).textContent=expired;
        return false;
      });
      if(deadlines.length)timer=setTimeout(check,Math.min(...deadlines.map(d=>d.until-now))+1);
    }
    document.addEventListener('visibilitychange',check);
    cleanup(()=>{
      controller?.abort();clearTimeout(timeout);clearTimeout(timer);
      document.removeEventListener('visibilitychange',check);
    });
    b.onclick=async()=>{
      if(b.disabled)return;
      b.disabled=true;deadlines=[];clearTimeout(timer);
      $('solarNow').innerHTML='<div id="ov23" role="status">'+L('正在获取…','Loading…')+'</div>'+
        card(L('太阳黑子 · 可见光','Sunspots · continuum'),'<img referrerpolicy="no-referrer" alt="NASA SDO / HMI" src="https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_HMIIC.jpg">')+
        card(L('日冕 · 171 Å','Corona · 171 Å'),'<img referrerpolicy="no-referrer" alt="NASA SDO / AIA" src="https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_0171.jpg">');
      controller=new AbortController();
      timeout=setTimeout(()=>controller.abort(),18000);
      try{
        const r=await Promise.allSettled(['products/noaa-planetary-k-index.json','json/goes/primary/xray-flares-latest.json','json/ovation_aurora_latest.json'].map(u=>net('https://services.swpc.noaa.gov/'+u,controller.signal)));
        if(!live())return;
        const [k,f,a]=r.map(o=>o.value),kp=Array.isArray(k)&&k.at(-1),flare=Array.isArray(f)&&f.at(-1),map=oval(a);
        const kt=swpcTime(kp?.time_tag),ft=swpcTime(flare?.time_tag),peak=swpcTime(flare?.max_time);
        $('ov23').innerHTML=card('NOAA · Kp (3 h)','<p id="kp23"></p>')+
          card(L('GOES · 最近耀斑峰值','GOES · Latest flare peak'),'<p id="flare23"></p>')+
          card(L('极光椭圆 · 全球经纬图','Auroral oval · lon/lat'),'<div id="oval23"></div>');
        function show(id,until,render){
          if(!Number.isFinite(until))$(id).textContent=missing;
          else if(until<=Date.now())$(id).textContent=expired;
          else{render();deadlines.push({id,until})}
        }
        const validKp=kt<=Date.now()+5*min&&Number.isFinite(kp.Kp)&&kp.Kp>=0&&kp.Kp<=9;
        show('kp23',validKp?kt+6*hr:NaN,()=>{$('kp23').textContent='Kp '+kp.Kp+' · '+stamp(kt)});
        const validFlare=ft<=Date.now()+5*min&&peak<=ft&&/^[ABCMX]\d+(\.\d+)?$/.test(flare.max_class);
        show('flare23',validFlare?ft+30*min:NaN,()=>{$('flare23').textContent=flare.max_class+' · '+stamp(peak)});
        show('oval23',map?.time,()=>{
          const here=map.grid[Pointing.wrap(Math.round(lon))*181+Math.round(lat)+90];
          const sun=Events.position({id:'Sun'},map.time).alt;
          const light=sun>=0?L('白昼','Daylight'):sun>=-18?L('曙暮光','Twilight'):L('天文黑夜','Astronomical night');
          $('oval23').innerHTML=note(L('观测 ','Observed ')+stamp(map.observed)+'<br>'+L('预报 ','Forecast ')+stamp(map.time))+
            note(L('最近网格模型值 ','Nearest grid value ')+here+'/100 · '+light+' · '+L('太阳高度 ','Sun altitude ')+sun.toFixed(1)+'°')+
            canvas('aur23',720,362)+note(L('白圈标记观测地，绿弱红强。模型值不是目视概率，云量和天光会影响观测。','White circle marks the site. Green to red indicates strength. Model values are not sighting probabilities. Check clouds and sky brightness.'));
          plotOval(map.grid);
        });
        check();
      }catch{if(live())$('ov23').textContent=missing}
      finally{clearTimeout(timeout);b.disabled=false}
    };
  };
  const peris=['2026-12-22','2026-12-08','2027-01-15','2027-03-22'];
  function uncertainty(value){
    const [clock,days]=value.replace(/^< */,'').split('_').reverse();
    const [hours,minutes]=clock.split(':').map(Number);
    const parts=[];
    if(+days)parts.push(+days+L(' 天',' d'));
    if(hours)parts.push(hours+L(' 小时',' h'));
    if(minutes||!parts.length)parts.push(minutes+L(' 分钟',' min'));
    return (value.startsWith('<')?L('不足 ','under '):'')+parts.join(' ');
  }
  function approaches(snapshot){
    const title=L('近地小行星 · 0.02 au 内','Close approaches within 0.02 au');
    const intro=note('JPL · '+snapshot.epoch+' · '+L('接近时刻为太阳系质心动力学时（TDB），未换算为当地时间。末列为 3σ 时间不确定度。',
      'Approach times use Barycentric Dynamical Time (TDB), not local time. Last value is the 3σ time uncertainty.'));
    const rows=snapshot.cad.map(v=>note(esc(v[1])+' TDB · '+esc(v[0])+'<br>'+
      v[2].toLocaleString()+' km · '+v[3]+' km/s · '+uncertainty(v[4]))).join('');
    return card(title,intro+(rows||note(L('本次快照无符合条件的记录。','No matching records in this snapshot.')))+
      link('https://cneos.jpl.nasa.gov/ca/','NASA CNEOS'));
  }
  let selectedSat=0;
  hooks.small=(live,cleanup)=>{
    const sat=Passages.targets(),snapshot=Passages.snapshot(),updates=snapshot.comets||[];
    root.innerHTML=card(L('卫星 · 未来 48 小时','Satellites · next 48 h'),sel('sat23',L('目标 · 预报覆盖时长','Target · forecast coverage'),sat.map(o=>o[1]),selectedSat)+btn('satUpdate',L('联网更新选中卫星','Update selected TLE'))+'<div id="pass23"></div>'+link('https://celestrak.org/NORAD/elements/','USSPACECOM · CelesTrak'))+
      card(L('彗星 · 星图时刻','Comets · chart time'),note(L('近日点为 JPL 轨道根数估计，亮度依赖彗星活动。下载项目最新星历包，数据日期以包内为准。','Approximate JPL perihelia. Brightness depends on activity. Pull the latest published project snapshot and check coverage.'))+
      btn('pull23',L('更新彗星与小行星','Refresh snapshot'))+btn('showPass',L('夜间过境','Night passes'))+cometSamples.map((o,i)=>{
        const row=updates.find(v=>v.name===o.name&&Passages.comet(v,instant))||o,p=Passages.comet(row,instant);
        return note(esc(o.name)+' · '+L('近日点 UTC ','Perihelion UTC ')+peris[i]+'<br>'+(p?compass(p.az)+' '+p.alt.toFixed(1)+'° · '+p.mag.toFixed(1)+' mag · '+p.au.toFixed(2)+' au':L('超出星历范围','Outside coverage'))+' · '+L('至 ','Until ')+new Date((row.start??Date.UTC(2026,10,1))+(row.data.length-1)*dayMs).toISOString().slice(0,10)+' 00:00 UTC');
      }).join(''))+approaches(snapshot);
    const picker=$('sat23'),button=$('satUpdate');
    let request=null,painted=0,nextExpiry=Infinity;
    function paint(){
      const t=Date.now(),index=+picker.value,name=sat[index][1];
      painted=t;
      const tracks=sat.map(row=>Passages.bestOrbit(row,t));
      const limits=tracks.map(track=>Passages.coverage(track,t));
      nextExpiry=Math.min(...limits.filter(c=>!c.expired).map(c=>c.until));
      limits.forEach((c,i)=>{
        if(picker.options)picker.options[i].textContent=sat[i][1]+' · '+c.label;
      });
      const track=tracks[index],{expired,until}=limits[index];
      const list=expired?[]:Passages.passes(track,t,Math.min(until,t+2*dayMs));
      const full=limits.filter(c=>c.full).length,stale=limits.filter(c=>c.expired).length;
      const partial=sat.length-full-stale;
      $('pass23').innerHTML=note(L('完整 '+full+' · 部分 '+partial+' · 过期 '+stale,
        'Full '+full+' · Partial '+partial+' · Expired '+stale))+
        note(L('截至 ','As of ')+local(t).replace('T',' ')+' · '+zoneName())+
        note(L('历元 ','Epoch ')+local(track.epoch).replace('T',' ')+' · '+Passages.validity(track,t))+
        (expired?'':note(L('仅几何候选，不保证肉眼可见。','Geometric candidates only.')))+
        (!expired&&!list.length?note(L('有效期内无合适过境','No eligible pass within validity')):'')+
        list.slice(0,5).map(({peak},i)=>btn('satRow'+i,local(peak.t).replace('T',' ')+' · '+compass(peak.az)+' '+Math.round(peak.alt)+'°')).join('');
      list.slice(0,5).forEach(({peak},i)=>$('satRow'+i).onclick=()=>{
        if(Passages.coverage(track,Date.now()).expired){paint();return}
        $('work23').close();east23.visit('sky');Passages.showExtra(track,name,peak);
      });
    }
    function cancel(){
      request?.abort();request=null;button.disabled=false;
    }
    function resume(){
      if(live()&&!document.hidden&&(Math.abs(Date.now()-painted)>=60000||Date.now()>nextExpiry)){if(!request)say('');paint()}
    }
    document.addEventListener('visibilitychange',resume);
    cleanup(()=>{cancel();document.removeEventListener?.('visibilitychange',resume)});
    picker.onchange=()=>{cancel();selectedSat=+picker.value;say('');paint()};
    paint();
    $('showPass').onclick=()=>{$('work23').close();$('passBtn').click()};
    button.onclick=async()=>{
      if(request)return;
      const row=sat[+picker.value],controller=new AbortController();
      request=controller;button.disabled=true;
      const handle=setTimeout(()=>controller.abort(),18000);
      say(row[1]+' · '+L('更新中…','Updating…'));
      try{
        const status=await Passages.refreshOrbit(row,controller.signal);
        if(live()&&request===controller){
          paint();say(row[1]+' · '+(status==='cached'?L('复用两小时内的核验结果','Reused check from the last 2 h'):
            status==='session'?L('已核验，仅本次可用','Verified for this session only'):L('已核验并保存在本机','Verified and saved locally')));
        }
      }catch(e){
        if(live()&&request===controller){paint();say(row[1]+' · '+Passages.failure(e))}
      }finally{
        clearTimeout(handle);
        if(request===controller){request=null;button.disabled=false}
      }
    };
    $('pull23').onclick=async e=>{
      const b=e.target;b.disabled=true;
      try{
        const json=await net('https://clancyzhang.github.io/ChatGPT/sky-feed.json');
        if(!live())return;
        if(!Passages.validSnapshot(json)||json.epoch<Passages.snapshot().epoch||
          json.comets[0].start+200*dayMs<Date.now())throw Error();
        // One storage operation: quota errors cannot split the two catalogs or their date.
        if(!put('skyFeed',{epoch:json.epoch,comets:json.comets,cad:json.cad})){
          say(L('本机无法保存，已保留原星历。请检查存储权限和可用空间。','Could not save. Previous snapshot retained. Check storage permissions and free space.'));
          return;
        }
        open('small');say(L('已同步项目快照 ','Snapshot loaded ')+esc(json.epoch));
      }catch{if(live())say(L('更新失败，保留旧星历。','Update failed. Prior data retained.'))}finally{b.disabled=false}
    };
  };
})();
