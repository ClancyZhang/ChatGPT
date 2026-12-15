// Traditional diagrams, with fixed conventions rather than fortune scores.
const Cycles=(()=>{
  const T=Tradition,{gan,zhi,mod}=T;
  const tri='乾兑离震巽坎艮坤',ph='金金火木木水土土',elements='木火土金水';
  const index60=pair=>Array.from({length:60},(_,i)=>i).find(i=>gan[i%10]===pair[0]&&zhi[i%12]===pair[1]);
  const triples=bits=>[0,3].map(n=>7-4*bits[n]-2*bits[n+1]-bits[n+2]);
  const relatives=['兄弟','子孙','妻财','官鬼','父母'];
  function six(cast,l){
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
    return {lines,palace:tri[pal]+ph[pal],step,day,voids:zhi[10-2*n]+zhi[11-2*n],
      body:tri[body]+ph[body],use:tri[use]+ph[use],interaction:FengShui.interaction(ph[body],ph[use])};
  }
  const terms='冬至 小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪'.split(' ');
  const ring=[1,8,3,4,9,2,7,6],gates='休生伤杜景死惊开',stars='蓬任冲辅英芮柱心';
  const gods=['值符','螣蛇','太阴','六合','白虎','玄武','九地','九天'];
  const nine=n=>mod(n-1,9)+1;
  function board(l){
    const term=l.getPrevJieQi(false).getName(),j=terms.indexOf(term);
    if(j<0)throw Error('term');
    const day=l.getDayInGanZhi(),hour=l.getTimeInGanZhi();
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
    return {term,dir,start,yuan,hour,day,head,chief:'天'+stars[from],gate:gates[from]+'门',cells,centre:earth[5],jiang:zhi[jiang],lessons,
      sky:[...zhi].map((_,i)=>zhi[above(i)]).join('')};
  }
  return {six,board};
})();
