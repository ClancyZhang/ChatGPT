// Basic GP data: USSPACECOM via CelesTrak, checked 2027-01-02 UTC.
const Passages=(()=>{
  const S=satellite,dayMs=86400000,start=Date.UTC(2026,10,1),span=3*dayMs;
  const stations=[
    ['25544','国际空间站','ISS','1 25544U 98067A   27001.53657735  .00006321  00000+0  11823-3 0  9990','2 25544  51.6329  38.3162 0006337 191.1458 168.9392 15.50094557602501'],
    ['48274','天宫空间站','Tiangong','1 48274U 21035A   27001.51845284  .00009397  00000+0  11882-3 0  9993','2 48274  41.4677 196.7219 0006904 190.1440 169.9260 15.59548113324148']
  ];
  function tle(id,a,b){
    function valid(line,num){
      const prefix=num+' '+id+(num===1?'U':' ');
      if(typeof line!=='string'||line.length!==69||!line.startsWith(prefix)||!/[0-9]$/.test(line))return false;
      let sum=0;
      for(const char of line.slice(0,68))sum+=char==='-'?1:Number(char)||0;
      return sum%10===Number(line[68]);
    }
    if(!valid(a,1)||!valid(b,2))throw Error('TLE');
    const rec=S.twoline2satrec(a,b),epoch=(rec.jdsatepoch-2440587.5)*dayMs;
    if(!Number.isFinite(epoch)||rec.error||!(rec.no>.06&&rec.no<.075))throw Error('Orbit');
    return {rec,epoch,id};
  }
  // Retain both existing storage keys. A broken entry must not block its neighbours.
  const session=new Map(),checked=new Map();
  const keyFor=id=>stations.some(s=>s[0]===id)?'star-atlas.tle.23':'atlas23.tle';
  function saved(id){
    try{
      const data=JSON.parse(localStorage.getItem(keyFor(id)));
      if(data&&typeof data==='object'&&!Array.isArray(data))return data;
    }catch{}
    return {};
  }
  function bestOrbit(row,now=Date.now()){
    const id=row[0];
    let best=tle(id,...row.slice(-2));
    for(const pair of [saved(id)[id],session.get(id)]){
      if(!Array.isArray(pair)||pair.length!==2)continue;
      try{
        const candidate=tle(id,...pair);
        if(candidate.epoch>best.epoch&&Math.abs(candidate.epoch-now)<=span)best=candidate;
      }catch{}
    }
    return best;
  }
  // Coverage is a limit on the search interval, not a visibility prediction.
  function coverage(track,now){
    const until=track.epoch+span,remaining=until-now;
    if(Math.abs(now-track.epoch)>span)return {until,expired:true,label:tr('已过期','Expired')};
    const full=remaining>=2*dayMs;
    const minutes=Math.floor(Math.min(remaining,2*dayMs)/60000);
    const hours=Math.floor(minutes/60),rest=minutes%60;
    const label=full?tr('完整 48 小时','Full 48 h'):minutes<1?tr('不足 1 分钟','<1 min'):
      tr((hours?hours+' 小时 ':'')+rest+' 分钟',(hours?hours+' h ':'')+rest+' min');
    return {until,expired:false,full,label};
  }
  function validity(track,now){
    const c=coverage(track,now);
    if(c.expired)return tr('已过期，请更新','Expired. Refresh orbits.');
    return tr('有效至 ','Until ')+local(c.until).replace('T',' ')+
      (c.full?'':tr(' · 仅覆盖部分 48 小时，超出时段未知',' · Partial 48 h coverage. Later passes unknown.'));
  }
  function targets(){
    return data23.sat.concat(stations.map(([id,zh,en,a,b])=>[id,tr(zh,en),a,b]));
  }
  // CelesTrak asks all GP queries to pause for at least 15 min after a server error.
  const pauseKey='star-atlas.gp-pause',pauseMs=15*60000;
  let pauseUntil=0;
  function remaining(now){
    let until=pauseUntil;
    try{
      const shared=Number(localStorage.getItem(pauseKey));
      if(shared<=now+pauseMs)until=Math.max(shared,until);
    }catch{}
    return until>now&&until<=now+pauseMs?Math.ceil((until-now)/60000):0;
  }
  function failure(error){
    const http=/^GP (\d{3})$/.exec(error?.message);
    const wait=remaining(Date.now());
    return (http?'HTTP '+http[1]+' · ':'')+tr('更新中断，保留原轨道。','Update interrupted. Previous orbit retained.')+
      (wait?tr('请在 '+wait+' 分钟后重试。',' Retry in '+wait+' min.'):'');
  }
  async function refreshOrbit(row,signal){
    const id=row[0],key='star-atlas.gp-check.'+id,now=Date.now();
    let last=checked.get(id)||0;
    try{last=Math.max(last,Number(localStorage.getItem(key))||0)}catch{}
    if(last<=now&&now-last<7200000&&Math.abs(bestOrbit(row,now).epoch-now)<=span)return 'cached';
    if(remaining(now))throw Error('Paused');
    const url='https://celestrak.org/NORAD/elements/gp.php?CATNR='+id+'&FORMAT=TLE';
    const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'});
    if(r.status>=500&&r.status<600){
      pauseUntil=Date.now()+pauseMs;
      try{localStorage.setItem(pauseKey,String(pauseUntil))}catch{}
    }
    if(r.status!==200)throw Error('GP '+r.status);
    const pair=(await r.text()).trim().split(/\r?\n/).slice(-2),track=tle(id,...pair);
    if(signal.aborted||Math.abs(track.epoch-Date.now())>span||track.epoch<bestOrbit(row).epoch)throw Error('Orbit');
    checked.set(id,now);session.set(id,pair);
    if(stations.some(row=>row[0]===id))freshness();
    try{
      localStorage.setItem(keyFor(id),JSON.stringify({...saved(id),[id]:pair}));
      localStorage.setItem(key,String(now));
      return 'saved';
    }catch{return 'session'}
  }
  let active=null,controller=null,serial=0;
  function sat(track,ms){
    if(Math.abs(ms-track.epoch)>span)return;
    const date=new Date(ms),pos=S.propagate(track.rec,date)?.position;
    if(!pos)return;
    const where={latitude:lat*rad,longitude:lon*rad,height:0};
    const look=S.ecfToLookAngles(where,S.eciToEcf(pos,S.gstime(date)));
    const alt=look.elevation/rad,az=look.azimuth/rad;
    if(!Number.isFinite(alt+az))return;
    return {alt,az,pos};
  }
  function lit(p,ms){
    const date=new Date(ms);
    const sun=A.RotateVector(A.Rotation_EQJ_EQD(date),A.GeoVector('Sun',date,true));
    const projection=(p.x*sun.x+p.y*sun.y+p.z*sun.z)/Math.hypot(sun.x,sun.y,sun.z);
    return projection>=0||p.x*p.x+p.y*p.y+p.z*p.z-projection*projection>6378**2;
  }
  function passes(track,from,to){
    const result=[];
    let peak=null,first,last;
    const close=()=>{if(peak)result.push({first,last,peak});peak=null};
    for(let t=Math.max(from,Math.ceil(track.epoch-span));t<=Math.min(to,track.epoch+span);t+=15000){
      const obj=sat(track,t);
      if(!obj||obj.alt<10||obj.alt<=Events.obstruction(obj.az)||!lit(obj.pos,t)){close();continue}
      const d=new Date(t),sun=A.Equator('Sun',d,obs,true,true);
      if(A.Horizon(d,obs,sun.ra,sun.dec).altitude> -6){close();continue}
      last={...obj,t};
      if(!peak)first=last;
      if(!peak||peak.alt<obj.alt)peak=last;
    }
    close();return result;
  }
  function comet(item,ms){
    const x=(ms-(item.start??start))/dayMs,i=Math.floor(x);
    if(x<0||x>item.data.length-1)return;
    const a=item.data[i],b=item.data[i+1]||a;
    const [ra,dec,mag,au,elong]=a.map((n,j)=>n+(x-i)*(j===0?Pointing.delta(b[j],n):b[j]-n));
    const h=horizontal(A.Rotation_EQJ_HOR(new Date(ms),obs).rot,unit(ra,dec));
    return {...h,ra:(ra+360)%360,dec,mag,au,elong,t:ms};
  }
  const stamp=t=>local(t).slice(5).replace('T',' ');
  function preview(track,name,p){
    followSky.stop();skyTools.endRoute();select(null);
    active={track,t:p.t,name};
    centerSky(p);change(p.t);skyTools.travel(true);
    $('field').scrollIntoView({block:'center'});
  }
  function add(node,track,p,title,line){
    const b=document.createElement('button'),strong=document.createElement('b'),more=document.createElement('small');
    strong.textContent=title;more.textContent=line;b.append(strong);b.append(more);
    b.insertAdjacentHTML?.('beforeend',icon('right'));
    b.onclick=()=>{
      if(track.rec&&coverage(track,Date.now()).expired){renderStations();return}
      $('passDialog').close();preview(track,null,p);
    };
    node.append(b);
  }
  function validComet(o){
    return Number.isSafeInteger(o?.start)&&cometSamples.some(c=>c.name===o.name)&&
      Array.isArray(o.data)&&o.data.length>=2&&o.data.length<=450&&o.data.every(v=>
        Array.isArray(v)&&v.length===5&&v.every(Number.isFinite)&&v[0]>=0&&v[0]<=360&&
        Math.abs(v[1])<=90&&v[3]>0&&v[4]>=0&&v[4]<=180);
  }
  function validApproach(v,epoch){
    if(!Array.isArray(v)||v.length!==5||typeof v[0]!=='string'||!v[0].trim()||typeof v[1]!=='string')return false;
    const match=/^(\d{4})-([A-Z][a-z]{2})-(\d{2}) (?:[01]\d|2[0-3]):[0-5]\d$/.exec(v[1]);
    if(!match)return false;
    const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(match[2]);
    const day=Date.UTC(+match[1],month,+match[3]);
    // Compare calendar dates without interpreting TDB as a UTC instant.
    return month>=0&&new Date(day).getUTCMonth()===month&&day>=epoch&&day<=epoch+133*dayMs&&
      Number.isSafeInteger(v[2])&&v[2]>0&&v[2]<=Math.round(.02*149597870.7)&&Number.isFinite(v[3])&&v[3]>=0&&
      typeof v[4]==='string'&&/^(?:< *)?(?:\d+_)?\d{2}:[0-5]\d$/.test(v[4]);
  }
  function validSnapshot(data){
    if(typeof data?.epoch!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.epoch))return false;
    const epoch=Date.parse(data.epoch);
    if(!Number.isFinite(epoch)||new Date(epoch).toISOString().slice(0,10)!==data.epoch||
       epoch>Date.now()+dayMs||data.epoch<bundledSky.epoch)return false;
    return Array.isArray(data.comets)&&data.comets.length===cometSamples.length&&
      data.comets.every((o,i)=>validComet(o)&&o.name===cometSamples[i].name&&o.start===epoch&&o.data.length===201)&&
      Array.isArray(data.cad)&&data.cad.every(v=>validApproach(v,epoch));
  }
  function snapshot(){
    const read=k=>{try{return JSON.parse(localStorage.getItem('atlas23.'+k))}catch{return null}};
    const saved=read('skyFeed');
    if(validSnapshot(saved))return saved;
    // Older clients stored three keys. Never pair a partial update with the bundled date.
    const epoch=read('feedEpoch');
    if(typeof epoch==='string'&&epoch>bundledSky.epoch){
      const legacy={epoch,comets:read('comets'),cad:read('cad')};
      if(validSnapshot(legacy))return legacy;
    }
    return bundledSky;
  }
  function cometUpdates(){
    return snapshot().comets||[];
  }
  function render(){
    renderStations();
    const comets=$('cometEvents');comets.replaceChildren();
    renderComets(comets);
  }
  let lastPaint=0,nextExpiry=Infinity;
  function renderStations(){
    const now=Date.now(),list=$('stationEvents');
    lastPaint=now;nextExpiry=Infinity;list.replaceChildren();
    $('orbitPlace').textContent=cityName(site)+' · '+zoneName()+' · '+local(now).replace('T',' ');
    stations.forEach((row,i)=>{
      const track=bestOrbit(row,now);
      const label=document.createElement('small'),name=tr(stations[i][1],stations[i][2]);
      const {expired,until}=coverage(track,now);
      label.textContent=name+tr(' · 历元 ',' · Epoch ')+stamp(track.epoch)+
        ' · '+validity(track,now);
      list.append(label);
      if(expired)return;
      nextExpiry=Math.min(nextExpiry,until);
      const rows=passes(track,now,now+2*dayMs);
      if(!rows.length){label.textContent+=tr(' · 暂无符合条件的过境',' · No eligible passes');return}
      for(const {first,last,peak} of rows.slice(0,4)){
        add(list,track,peak,name+' · '+stamp(first.t)+' – '+local(last.t).slice(11),
          compass(first.az)+' → '+compass(last.az)+tr(' · 最高 ',' · Peak ')+local(peak.t).slice(11)+' · '+Math.round(peak.alt)+'°');
      }
    });
  }
  function renderComets(comets){
    const noon=fromLocal(day()+'T12:00');
    const begin=instant<noon&&sky.planets.at(-1).alt<0?noon-dayMs:noon;
    $('cometDate').textContent=local(begin).slice(0,10)+tr(' 夜间 · 每半小时采样',' · Night, 30 min samples');
    const updates=cometUpdates();
    const last=o=>(o.start??start)+(o.data.length-1)*dayMs;
    const end=Math.max(last(cometSamples[0]),...updates.map(last));
    $('cometCoverage').textContent='2026-11-01 — '+new Date(end).toISOString().slice(0,10)+' 00:00 UTC';
    if(begin+dayMs<=start||begin>end){
      comets.textContent=tr('所选日期超出星历范围。','Date outside ephemeris range.');return;
    }
    if(begin<start||begin+dayMs-30*min>end)$('cometDate').textContent+=tr(' · 星历仅覆盖部分时段',' · Partial ephemeris coverage');
    const windows=intervals(nightPlan(begin,obs),false);
    for(const base of cometSamples){
      const update=updates.find(v=>v.name===base.name);
      let best,track;
      for(let t=begin;t<begin+dayMs;t+=30*min){
        if(!windows.some(w=>t>=w.start&&t<w.end))continue;
        const data=update&&t>=update.start&&t<=last(update)?update:base;
        const p=comet(data,t);
        if(p&&p.alt>Events.obstruction(p.az)&&p.elong>=30&&(!best||best.alt<p.alt)){best=p;track=data}
      }
      if(best)add(comets,track,best,track.name+' · '+stamp(best.t),
        compass(best.az)+' '+Math.round(best.alt)+'° · '+best.au.toFixed(2)+' au · '+tr('估计 ','Est. ')+best.mag.toFixed(1)+tr(' 等',' mag'));
      else{
        const label=document.createElement('small');
        label.textContent=base.name+tr(' · 无合适时段',' · No suitable window');comets.append(label);
      }
    }
  }
  function freshness(){
    const needsUpdate=stations.some(row=>Math.abs(Date.now()-bestOrbit(row).epoch)>=span-12*3600000);
    $('passBtn').classList.toggle('stale',needsUpdate);
  }
  freshness();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)return;
    freshness();
    if($('passDialog').open&&(Math.abs(Date.now()-lastPaint)>=60000||Date.now()>nextExpiry)){
      $('orbitMsg').textContent='';renderStations();
    }
  });
  setInterval(freshness,3600000);
  $('passBtn').onclick=()=>{$('orbitMsg').textContent='';openDialog('passDialog');render()};
  $('passDialog').addEventListener('close',()=>{serial++;controller?.abort();$('updateOrbit').disabled=false});
  $('updateOrbit').onclick=async()=>{
    const ticket=++serial,button=$('updateOrbit'),msg=$('orbitMsg');
    button.disabled=true;controller=new AbortController();
    const signal=controller.signal,handle=setTimeout(()=>{if(ticket===serial)controller.abort()},24000);
    msg.textContent=tr('更新中…','Updating…');
    const results=[];let interrupted='';
    for(const row of stations){
      if(signal.aborted)break;
      try{results.push(await refreshOrbit(row,signal))}catch(e){interrupted=tr(row[1],row[2])+' · '+failure(e);break}
    }
    clearTimeout(handle);
    if(ticket!==serial)return;
    const count=results.length;
    msg.textContent=tr('已核验 '+count+'/2 组。',count+'/2 verified. ')+
      (results.includes('cached')?tr('已复用两小时内的核验结果。','Reused checks from the last 2 h. '):'')+
      (results.includes('session')?tr('部分轨道仅本次可用。','Some orbits are session only. '):'')+
      (interrupted||(count<2?failure():''));
    button.disabled=false;freshness();render();
  };
  function paint(c,project){
    if(!active)return;
    const {track,t}=active;
    const isSat=!!track.rec;
    const p=isSat?Math.abs(t-instant)<10*min&&sat(track,instant):comet(track,instant);
    if(!p||p.alt<0||!isSat&&p.elong<30)return;
    const xy=project(p);
    if(!xy)return;
    const station=stations.find(r=>r[0]===track.id);
    const name=active.name||(isSat?tr(station[1],station[2]):track.name);
    c.save();ring(c,xy.x,xy.y,10,'#71f5cf',2);c.fillStyle='#b4ffe8';c.font='bold 13px system-ui';c.textAlign='center';
    c.fillText(name,xy.x,xy.y-17);c.restore();
  }
  return {render,showExtra:preview,passes,sat,lit,get records(){return stations.map(row=>bestOrbit(row))},
    targets,coverage,failure,bestOrbit,validity,refreshOrbit,validComet,validSnapshot,snapshot,cometUpdates,comet,paint,tle,clear(){active=null}};
})();
