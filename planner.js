// Work in UTC milliseconds. The caller passes local noon to keep midnight
// inside the interval, including for fractional UTC offsets.
function nightPlan(start, observer){
  const end=start+86400000;
  function crossings(body){
    const edges=[];
    for(const direction of [-1,1]){
      let cursor=start;
      while(cursor<end){
        const date=new Date(cursor),limit=(end-cursor)/86400000;
        const result=body==='Sun'
          ? A.SearchAltitude(body,observer,direction,date,limit,-18)
          : A.SearchRiseSet(body,observer,direction,date,limit);
        if(!result)break;
        const time=result.date.getTime();
        if(time>=end||time<cursor)break;
        edges.push({body,time,direction});
        cursor=time+1000;
      }
    }
    return edges.sort((a,b)=>a.time-b.time);
  }
  function belowInitially(body,edges){
    if(edges.length)return edges[0].direction===1;
    const date=new Date(start+43200000);
    const eq=A.Equator(body,date,observer,true,true);
    const alt=A.Horizon(date,observer,eq.ra,eq.dec).altitude;
    // No crossings in 24 hours. Include mean refraction and lunar radius.
    return alt<(body==='Sun'?-18:-0.83);
  }
  const solar=crossings('Sun'),lunar=crossings('Moon');
  let dark=belowInitially('Sun',solar),down=belowInitially('Moon',lunar),last=start;
  const segments=[];
  for(const event of [...solar,...lunar,{time:end}].sort((a,b)=>a.time-b.time)){
    if(event.time>last)segments.push({start:last,end:event.time,dark,down});
    if(event.body==='Sun')dark=event.direction===-1;
    if(event.body==='Moon')down=event.direction===-1;
    last=event.time;
  }
  return segments;
}
function intervals(segments,moonless){
  const result=[];
  for(const s of segments){
    if(!s.dark || (moonless&&!s.down))continue;
    const previous=result.at(-1);
    if(previous?.end===s.start)previous.end=s.end;
    else result.push({start:s.start,end:s.end});
  }
  return result;
}
let planStart;
function showNight(start){
  planStart=start;
  const plan=nightPlan(start,obs);
  Outlook.show(start,obs);
  const stamp=ms=>local(ms).slice(5,10).replace('-','/');
  $('planDate').textContent=cityName(site)+' · '+stamp(start)+' – '+stamp(start+24*hr)+' · '+zoneName();
  $('earlierNight').disabled=local(start-24*hr).slice(0,4)<'1000';
  $('laterNight').disabled=local(start+24*hr).slice(0,4)>'2100';
  const bar=$('nightBar');
  bar.replaceChildren();
  for(const segment of plan){
    const piece=document.createElement('span');
    piece.className=!segment.dark?'litSky':segment.down?'darkSky':'moonUp';
    piece.style.flex=String(segment.end-segment.start);
    bar.append(piece);
  }
  function clock(t){
    const rounded=Math.round(t/min)*min;
    return (stamp(rounded)!==stamp(start)?tr('次日 ','+1d '):'')+local(rounded).slice(11);
  }
  for(const [id,onlyMoonless] of [['darkIntervals',false],['moonless',true]]){
    const container=$(id);
    container.replaceChildren();
    const windows=intervals(plan,onlyMoonless);
    if(!windows.length)container.textContent=tr('此时段内没有符合条件的时间','None in this 24-hour period');
    for(const w of windows){
      const b=document.createElement('button');
      const middle=(w.start+w.end)/2;
      b.textContent=clock(w.start)+' – '+clock(w.end);
      b.insertAdjacentHTML('beforeend',icon('right'));
      b.disabled=local(middle).slice(0,4)>'2100';
      b.onclick=()=>{
        $('planDialog').close();
        change(middle);
        $('field').scrollIntoView({block:'start'});
      };
      container.append(b);
    }
  }
}
