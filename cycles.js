// Traditional diagrams, with fixed conventions rather than fortune scores.
const Cycles=(()=>{
  const T=Tradition,{gan,zhi,mod}=T;
  const tri='乾兑离震巽坎艮坤',ph='金金火木木水土土',elements='木火土金水';
  const index60=pair=>Array.from({length:60},(_,i)=>i).find(i=>gan[i%10]===pair[0]&&zhi[i%12]===pair[1]);
  const triples=bits=>[0,3].map(n=>7-4*bits[n]-2*bits[n+1]-bits[n+2]);
  const relatives=['兄弟','子孙','妻财','官鬼','父母'];
  function six(cast,l,solarClock=l){
    const bits=cast.rows.map(n=>n%2),after=bits.map((x,i)=>cast.moves.includes(i)?1-x:x);
    const day=l.getDayInGanZhi(),d=index60(day);
    const spirits=['青龙','朱雀','勾陈','螣蛇','白虎','玄武'];
    const masks=[0,1,3,7,15,31,23,16];
    const step=masks.findIndex(mask=>{
      const [x,y]=triples(bits.map((v,i)=>v^((mask>>i)&1)));return x===y;
    });
    const base=bits.map((v,i)=>v^((masks[step]>>i)&1)),pal=triples(base)[0];
    const self=[5,0,1,2,3,4,3,2][step];
    function na(b,i){
      const k=triples(b)[+(i>=3)];
      const stem=(i>=3?'壬丁己庚辛戊丙癸':'甲丁己庚辛戊丙乙')[k];
      const branch=zhi[mod([0,5,3,0,1,2,4,7][k]+([0,3,5,6].includes(k)?2:-2)*i)];
      const e=LunarUtil.WU_XING_ZHI[branch];
      return {text:stem+branch+e,kin:relatives[mod(elements.indexOf(e)-elements.indexOf(ph[pal]),5)]};
    }
    const lines=bits.map((_,i)=>({...na(bits,i),spirit:spirits[([0,0,1,1,2,3,4,4,5,5][d%10]+i)%6],
      role:i===self?'世':i===(self+3)%6?'应':'',change:na(after,i),hidden:na(base,i)}));
    for(const line of lines)if(lines.some(v=>v.kin===line.hidden.kin))line.hidden=null;
    const [lower,upper]=triples(bits),use=cast.moves[0]<3?lower:upper,body=use===lower?upper:lower;
    const n=Math.floor(d/10);
    const month=solarClock.getMonthInGanZhiExact()[1],season=elements.indexOf(LunarUtil.WU_XING_ZHI[month]);
    const clash=(a,b)=>mod(zhi.indexOf(a)-zhi.indexOf(b))===6;
    for(const v of lines){
      const [,z,e]=v.text;
      v.signs=['旺相死囚休'[mod(elements.indexOf(e)-season,5)],clash(month,z)&&'月破',clash(day[1],z)&&'日冲',zhi[10-2*n]===z||zhi[11-2*n]===z?'旬空':''].filter(Boolean);
      v.feedback=['比和','泄出','本克变','回头克','回头生'][mod(elements.indexOf(v.change.text[2])-elements.indexOf(e),5)];
    }
    const inner=triples(bits.slice(1,4).concat(bits.slice(2,5)));
    const describe=i=>tri[i]+ph[i];
    return {inner:inner.map(describe),later:describe(triples(after)[+(cast.moves[0]>=3)]),lines,palace:tri[pal]+ph[pal],step,day,voids:zhi[10-2*n]+zhi[11-2*n],
      body:tri[body]+ph[body],use:tri[use]+ph[use],interaction:FengShui.interaction(ph[body],ph[use])};
  }
  const terms='冬至 小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪'.split(' ');
  const ring=[1,8,3,4,9,2,7,6],gates='休生伤杜景死惊开',stars='蓬任冲辅英芮柱心';
  const gods=['值符','螣蛇','太阴','六合','白虎','玄武','九地','九天'];
  const nine=n=>mod(n-1,9)+1;
  // Four lessons use a stem only for the first lower member. Branches are 子=0.
  function transmissions(d,h,above,a,b){
    const home=[2,4,5,7,5,7,8,10,11,1],stem=d%10,odd=stem%2,shift=above(0);
    const branch=i=>elements.indexOf(LunarUtil.WU_XING_ZHI[zhi[i]]);
    const day=Math.floor(stem/2),beats=(x,y)=>mod(x-y,5)===3;
    const lessons=[a,above(a),b,above(b)].map((v,i)=>({base:v,top:above(v),lo:i?branch(v):day,hi:branch(above(v))}));
    const rob=lessons.filter(x=>beats(x.lo,x.hi));
    const clash=rob.length?rob:lessons.filter(x=>beats(x.hi,x.lo));
    const dayTime=h%12>=3&&h%12<=8;
    const guiren=zhi.indexOf((dayTime?'丑子亥亥丑子丑午卯卯':'未申酉酉未申未寅巳巳')[stem]);
    const start=mod(guiren-shift),step=start>=5&&start<=10?-1:1;
    const generals='贵人 螣蛇 朱雀 六合 勾陈 青龙 天空 白虎 太常 玄武 太阴 天后'.split(' ');
    const gods=Array.from({length:12},(_,i)=>generals[mod(step*(i-start))]);
    function result(method,first,second=above(first),last=above(second)){
      return {method,dayTime,gods,chain:[first,second,last].map(i=>zhi[i]+'·'+gods[mod(i-shift)])};
    }
    if(!shift){
      const punish=[3,10,5,0,4,8,6,1,2,9,7,11];
      const first=clash[0]?.top??(odd?b:a);
      let next=punish[first];
      if(next===first)next=first===a?b:a;
      let last=punish[next];
      if(last===next||last===first)last=mod(next+6);
      return result('伏吟',first,next,last);
    }
    if(shift===6&&!clash.length)return result('返吟·无依',[2,11,8,5][b%4],above(b),above(a));
    function choose(group,method){
      let pool=[...new Map(group.map(x=>[x.top,x])).values()];
      if(pool.length===1)return result(method,pool[0].top);
      const same=pool.filter(x=>x.top%2===odd);
      if(same.length===1)return result(method+'·比用',same[0].top);
      if(same.length)pool=same;
      // Count conflicts from each occupied earth palace to its own branch, including lodged stems.
      function depth(x){
        let count=0;
        for(let j=0;j<shift;j++){
          const pos=mod(x.base+j);
          const hit=e=>rob.length?beats(e,x.hi):beats(x.hi,e);
          count+=Number(hit(branch(pos)));
          home.forEach((v,k)=>{if(v===pos&&hit(Math.floor(k/2)))count++});
        }
        return count;
      }
      const order=x=>mod(x.base-2,3);
      pool.sort((x,y)=>depth(y)-depth(x)||order(x)-order(y));
      return result(method+'·涉害',pool[0].top);
    }
    if(clash.length)return choose(clash,(shift===6?'返吟·':'')+(rob.length?'重审':'元首'));
    if(a===b)return result('八专',odd?mod(above(above(b))-2):mod(above(a)+2),above(a),above(a));
    const far=lessons.slice(1).filter(x=>beats(x.hi,day));
    const group=far.length?far:lessons.slice(1).filter(x=>beats(day,x.hi));
    if(group.length)return choose(group,'遥克');
    if(new Set(lessons.map(v=>v.top)).size<4)
      return result('别责',odd?mod(b+4):above(home[(stem+5)%10]),above(a),above(a));
    return odd?result('昴星',mod(9-shift),above(a),above(b)):result('昴星',above(9),above(b),above(a));
  }
  function board(l,rollover=0){
    const term=l.getPrevJieQi(false).getName(),j=terms.indexOf(term);
    if(j<0)throw Error('term');
    // Keep the selected day and the stem used to derive its hour in sync.
    // The library's default hour stems always roll at 23:00.
    const day=rollover===1?l.getDayInGanZhiExact():l.getDayInGanZhi();
    const hourIndex=l.getTimeZhiIndex();
    const hour=gan[(gan.indexOf(day[0])*2+hourIndex)%10]+zhi[hourIndex];
    const d=index60(day),h=index60(hour),dir=j<12?1:-1;
    const yuan=Math.floor(d/5)%3;
    const start=nine([1,8,3,4,9,2,7,6][Math.floor(j/3)]+dir*(j%3+6*yuan));
    const earth=[];
    [...'戊己庚辛壬癸丁丙乙'].forEach((g,i)=>earth[nine(start+dir*i)]=g);
    const head='戊己庚辛壬癸'[Math.floor(h/10)],origin=earth.indexOf(head);
    const idx=p=>ring.indexOf(p===5?2:p);
    const at=idx(earth.indexOf(hour[0]==='甲'?head:hour[0])),from=idx(origin);
    const gate=idx(nine(origin+dir*(h%10)));
    const cells=ring.map((p,i)=>{
      const k=mod(i-at+from,8),n=ring[k];
      return {p,ground:earth[p],sky:earth[n]+(n===2?earth[5]:''),star:'天'+stars[k]+(n===2?'·禽':''),
        gate:gates[mod(i-gate+from,8)]+'门',god:gods[mod((i-at)*dir,8)]};
    });
    const qi=terms.indexOf(l.getPrevQi(false).getName()),jiang=mod(1-qi/2);
    const above=i=>mod(i+jiang-zhi.indexOf(hour[1]));
    const a=[2,4,5,7,5,7,8,10,11,1][d%10],b=d%12;
    const lessons=[a,above(a),b,above(b)].map((v,i)=>(i?zhi[v]:day[0])+'→'+zhi[above(v)]);
    const shiftLabel=n=>['伏吟','','','','反吟','','',''][mod(n,8)];
    return {ren:transmissions(d,h,above,a,b),starPattern:shiftLabel(at-from),gatePattern:shiftLabel(gate-from),term,dir,start,yuan,hour,day,head,chief:'天'+stars[from],gate:gates[from]+'门',cells,centre:earth[5],jiang:zhi[jiang],lessons,
      sky:[...zhi].map((_,i)=>zhi[above(i)]).join('')};
  }
  return {six,board};
})();
