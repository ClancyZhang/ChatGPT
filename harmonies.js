// A transparent, deliberately limited reading. The weights and placement
// priorities below are editorial choices, not a classical scoring system.
const Harmony=(()=>{
  const phases='木火土金水',T=Tradition,F=FengShui;
  const element=s=>phases.indexOf(LunarUtil.WU_XING_GAN[s]);
  const pairs=[
    ['天干合','Stem pair','甲己 乙庚 丙辛 丁壬 戊癸'],
    ['六合','Pair','子丑 寅亥 卯戌 辰酉 巳申 午未'],
    ['冲','Clash','子午 丑未 寅申 卯酉 辰戌 巳亥'],
    ['害','Harm','子未 丑午 寅巳 卯辰 申亥 酉戌'],
    ['刑','Tension','子卯 寅巳 巳申 申寅 丑戌 戌未 未丑 辰辰 午午 酉酉 亥亥']
  ];
  function links(p){
    const out=[];
    pairs.forEach(([zh,en,options],k)=>{
      const chars=p.map(v=>v.pair[k?1:0]);
      for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
        const a=chars[i],b=chars[j];
        if(options.split(' ').some(s=>s===a+b||s===b+a))out.push({zh,en,i,j,key:a+b});
      }
    });
    for(const trio of ['申子辰','亥卯未','寅午戌','巳酉丑']){
      if([...trio].every(c=>p.some(v=>v.pair[1]===c)))out.push({zh:'三合',en:'Triple',key:trio});
    }
    return out;
  }
  function pattern(p){
    const weights=[0,0,0,0,0],day=element(p[2].pair[0]),resource=(day+4)%5;
    for(const [i,v] of p.entries()){
      if(i!==2)weights[element(v.pair[0])]+=1;
      const split=[[1],[.7,.3],[.6,.3,.1]][v.hidden.length-1];
      v.hidden.forEach(([g],j)=>weights[element(g)]+=split[j]*(i===1?2:1));
    }
    const support=(weights[day]+weights[resource])/8;
    const strength=support>.55?1:support<.45?-1:0;
    const branch=p[1].pair[1],cold='亥子丑'.includes(branch),hot='巳午未'.includes(branch);
    const climate=cold?1:hot?4:null;
    const visible=p.filter((_,i)=>i!==2).map(v=>v.pair[0]);
    const revealed=p[1].hidden.find(([s])=>visible.includes(s));
    const [stem,ten]=revealed||p[1].hidden[0];
    const use=strength===1?[(day+1)%5,(day+3)%5,(day+2)%5]:strength===-1?[resource,day]:[];
    const avoid=strength===1?[resource,day]:strength===-1?[(day+3)%5,(day+1)%5]:[];
    const conflict=climate!=null&&avoid.includes(climate);
    const primary=use.includes(climate)?climate:use[0]??climate??day;
    return {weights,day,resource,support,strength,climate,stem,ten,revealed:!!revealed,use,avoid,conflict,primary,links:links(p)};
  }
  function cycles(chart){
    const yun=chart.b.china.getEightChar().getYun(chart.female?0:1,2);
    const list=yun.getDaYun(11).slice(1).map(c=>({
      pair:c.getGanZhi(),from:c.getStartYear(),to:c.getEndYear()
    }));
    return {forward:yun.isForward(),start:yun.getStartSolar().toYmdHms(),list};
  }
  const roomIndex=h=>[1,2,3,6][h?.room??0];
  // Practical constraints are hard filters. Only then rank remaining options.
  function design({chart,home,phase=-1,room=roomIndex(home),light=0,safe=false,free=false,noPlant=false,members=[],marks=[]}){
    const model=chart?pattern(chart.p):null;
    const target=phase>=0?phase:model?.primary??(home?phases.indexOf(home.face.gua.element):0);
    const gua=chart?F.person(chart.b,chart.female).gua:null;
    const sun=home?.sun,dim=light===2,glare=light===1||(light===0&&!!sun?.minutes);
    const eligible=Decor.filter(d=>d.rooms.includes(room)&&!(d.id===7&&(glare||light!==3))&&!(safe&&d.fragile)&&!(d.plant&&(noPlant||safe||light!==3))&&!(free&&d.object));
    const spot=marks.find(m=>m.type===room);
    const preferred=F.sectors.filter(g=>g.element===phases[target]);
    const shared=members.some(m=>F.person(m.b,m.female).gua.east!==(gua||home?.seat.gua)?.east);
    const pos=spot?.p??preferred[0].number;
    const sector=F.sectors.find(g=>g.number===pos);
    const flight=home&&spot?Dwelling.flying(home,home.period).cells[pos-1]:null;
    const clash=!!(gua&&home&&gua.east!==home.seat.gua.east);
    // Symbolic preferences only break ties within the requested colour and room.
    const house=chart?.z?.palaces.find(v=>v.role===[6,7,10,8,9,9,6,9][room]);
    const calm=house?.main.some(n=>['太阴','天同','天梁','天府'].includes(n));
    const simple=shared||clash||[flight?.annual,flight?.monthly].some(n=>n===2||n===5);
    const reasons=d=>[d.rooms[0]===room,!!(simple&&!d.fragile),!!(calm&&[0,4,5].includes(d.form)),!!(dim&&d.id===13),!!(d.plant&&light===3)];
    const score=d=>reasons(d).reduce((sum,on,i)=>sum+(on?[3,4,2,7,4][i]:0),0);
    const pool=eligible.filter(d=>d.phase===target).sort((a,b)=>score(b)-score(a));
    const picks=pool.filter(d=>d.object).slice(0,2).concat(pool.filter(d=>!d.object));
    return {reasons,model,target,room,glare,dim,gua,clash,shared,preferred,spot,pos,sector,flight,picks};
  }
  return {phases,pattern,links,cycles,design,roomIndex};
})();
