// TLE source: CelesTrak, retrieved 2026-12-17. Calculations remain local.
const Passages=(()=>{
  const S=satellite,dayMs=86400000,start=Date.UTC(2026,10,1),span=3*dayMs;
  const stations=[
    ['25544','国际空间站','ISS','1 25544U 98067A   26351.19178611  .00004312  00000+0  83758-4 0  9995','2 25544  51.6312 114.3483 0006960 137.4510 222.7020 15.49904956600122'],
    ['48274','天宫空间站','Tiangong','1 48274U 21035A   26351.21227624  .00011584  00000+0  14697-3 0  9997','2 48274  41.4699 289.6803 0005572  54.8558 305.2802 15.59286777321755']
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
  const records=stations.map(([id,,,a,b])=>tle(id,a,b));
  const keep='star-atlas.tle.23';
  try{
    const saved=JSON.parse(localStorage.getItem(keep));
    records.forEach((track,i)=>{
      const pair=saved?.[track.id];if(!pair)return;
      const next=tle(track.id,...pair);
      if(next.epoch>track.epoch&&Math.abs(next.epoch-Date.now())<=span)records[i]=next;
    });
  }catch{}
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
  function add(node,track,p,title,line){
    const b=document.createElement('button'),strong=document.createElement('b'),more=document.createElement('small');
    strong.textContent=title;more.textContent=line;b.append(strong);b.append(more);
    b.insertAdjacentHTML?.('beforeend',icon('right'));
    b.onclick=()=>{
      active={track,t:p.t};$('passDialog').close();select(null);
      change(p.t);skyTools.travel(true);$('field').scrollIntoView({block:'center'});
    };
    node.append(b);
  }
  const updates=()=>{try{return JSON.parse(localStorage.getItem('atlas23.comets')||'[]')}catch{return []}};
  function render(){
    const now=Date.now(),list=$('stationEvents'),comets=$('cometEvents');
    list.replaceChildren();comets.replaceChildren();
    $('orbitPlace').textContent=cityName(site)+' · '+zoneName()+' · '+local(now).replace('T',' ');
    records.forEach((track,i)=>{
      const label=document.createElement('small'),name=tr(stations[i][1],stations[i][2]);
      const stale=Math.abs(now-track.epoch)>span;
      label.textContent=name+tr(' · 历元 ',' · Epoch ')+stamp(track.epoch)+
        (stale?tr(' · 已过期',' · Expired'):tr(' · 有效至 ',' · Until ')+stamp(track.epoch+span));
      list.append(label);
      if(stale)return;
      const rows=passes(track,now,now+2*dayMs);
      if(!rows.length){label.textContent+=tr(' · 暂无符合条件的过境',' · No eligible passes');return}
      for(const {first,last,peak} of rows.slice(0,4)){
        add(list,track,peak,name+' · '+stamp(first.t)+' – '+local(last.t).slice(11),
          compass(first.az)+' → '+compass(last.az)+tr(' · 最高 ',' · Peak ')+local(peak.t).slice(11)+' · '+Math.round(peak.alt)+'°');
      }
    });
    const noon=fromLocal(day()+'T12:00');
    const begin=instant<noon&&sky.planets.at(-1).alt<0?noon-dayMs:noon;
    $('cometDate').textContent=local(begin).slice(0,10)+tr(' 夜间 · 每半小时采样',' · Night, 30 min samples');
    if(!comet(cometSamples[0],begin)&&!updates().some(o=>comet(o,begin))){
      comets.textContent=tr('所选日期超出星历范围。','Date outside ephemeris range.');return;
    }
    const windows=intervals(nightPlan(begin,obs),false);
    for(const base of cometSamples){
      const data=updates().find(v=>v.name===base.name&&comet(v,begin))||base;
      if(!comet(data,begin))continue;
      let best;
      for(let t=begin;t<begin+dayMs;t+=30*min){
        if(!windows.some(w=>t>=w.start&&t<w.end))continue;
        const p=comet(data,t);
        if(p&&p.alt>Events.obstruction(p.az)&&p.elong>=30&&(!best||best.alt<p.alt))best=p;
      }
      if(best)add(comets,data,best,data.name+' · '+stamp(best.t),
        compass(best.az)+' '+Math.round(best.alt)+'° · '+best.au.toFixed(2)+' au · '+tr('估计 ','Est. ')+best.mag.toFixed(1)+tr(' 等',' mag'));
      else{
        const label=document.createElement('small');
        label.textContent=data.name+tr(' · 无合适时段',' · No suitable window');comets.append(label);
      }
    }
  }
  function freshness(){
    const needsUpdate=records.some(item=>Math.abs(Date.now()-item.epoch)>=span-12*3600000);
    $('passBtn').classList.toggle('stale',needsUpdate);
  }
  freshness();
  document.addEventListener('visibilitychange',freshness);
  setInterval(freshness,3600000);
  $('passBtn').onclick=()=>{openDialog('passDialog');render()};
  $('passDialog').addEventListener('close',()=>{serial++;controller?.abort();$('updateOrbit').disabled=false});
  $('updateOrbit').onclick=async()=>{
    const ticket=++serial,button=$('updateOrbit'),msg=$('orbitMsg');
    button.disabled=true;controller=new AbortController();
    const signal=controller.signal,handle=setTimeout(()=>{if(ticket===serial)controller.abort()},12000);
    msg.textContent=tr('更新中…','Updating…');
    const attempts=await Promise.allSettled(records.map(async(track,i)=>{
      const url='https://celestrak.org/NORAD/elements/gp.php?CATNR='+track.id+'&FORMAT=TLE';
      const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!r.ok)throw Error();
      const [a,b]=(await r.text()).trim().split(/\r?\n/).slice(-2);
      const next=tle(track.id,a,b);
      if(next.epoch<track.epoch||Math.abs(next.epoch-Date.now())>span)throw Error();
      if(ticket===serial){
        records[i]=next;
        try{const saved=JSON.parse(localStorage.getItem(keep))||{};saved[track.id]=[a,b];localStorage.setItem(keep,JSON.stringify(saved))}catch{}
      }
    }));
    clearTimeout(handle);
    if(ticket!==serial)return;
    const count=attempts.filter(a=>a.status==='fulfilled').length;
    msg.textContent=tr('已核验 '+count+'/2 组。失败时保留原轨道。',count+'/2 verified. Failed updates keep the earlier data.');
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
  return {render,showExtra(track,name,p){active={track,t:p.t,name};select(null);change(p.t);skyTools.travel(true)},passes,sat,lit,records,comet,paint,tle,clear(){active=null}};
})();
