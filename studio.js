function createStudio({L,btn,block,row,note,fold,field,selectBox,esc,ref,read,advanced,restore,go,relation,roleIdea,report}){
  const H=Harmony,F=FengShui,T=Tradition,phase=i=>L(H.phases[i],['Wood','Fire','Earth','Metal','Water'][i]);
  const hues=['#92d5b7','#ff9d8c','#e6c281','#c7d9eb','#83bdf3'];
  const legend=()=>L(['原木、青绿 · 木纹和棉麻','陶红、暖橙 · 小面积暖光','米色、砂岩 · 亚麻和哑光陶面','素白、银灰 · 拉丝金属或浅色布面','墨蓝、灰蓝 · 水纹织物'],['Green · wood grain and linen','Terracotta · a small warm light','Sand · linen and matte clay','White · brushed metal or pale fabric','Navy · wave-pattern textiles']);
  const phases=list=>list.map(phase).join(' · ')||L('暂不取向','No preference');
  const theme=(n)=>L(['扶抑偏弱','扶抑居中','扶抑偏强'][n+1],['Less support','Mixed','More support'][n+1]);
  const empty=()=>({room:-1,pin:"",rooms:{},phase:-1,light:0,safe:0,free:0,office:0,noPlant:0,person:0});
  let cfg=empty(),tab=0,selected=6,filter=0;
  const pinKey=()=>cfg.pin||'r'+cfg.room;
  function rememberRoom(){
    const {phase,person,light,safe,free,office,noPlant,scene}=cfg;
    cfg.rooms[pinKey()]={phase,person,light,safe,free,office,noPlant,scene};
  }
  function switchRoom(i){
    rememberRoom();
    const m=advanced.context().marks[i-8];
    cfg.room=m?m.type:i;cfg.pin=m?.uid||'';
    Object.assign(cfg,{phase:-1,person:0,light:0,safe:0,free:0,office:0,noPlant:0,scene:null},cfg.rooms[pinKey()]);
  }
  let following=null;
  function state(){
    const {chart,home}=read(),{members,marks,plan}=advanced.context();
    if(cfg.pin&&!marks.some(m=>m.uid===cfg.pin))switchRoom(-1);
    if(cfg.person>members.length)cfg.person=0;
    const subject=cfg.person?members[cfg.person-1]:chart;
    const room=cfg.room<0?subject?.space??H.roomIndex(home):cfg.room;
    if(cfg.room===-1&&following!=null&&following!==room)cfg.light=0;
    following=cfg.room===-1?room:null;
    const spots=marks.filter(m=>cfg.pin?m.uid===cfg.pin:m.type===room);
    const rest=[chart,...members].filter(m=>m&&m!==subject);
    return {chart:subject,home,room,subjectName:cfg.person?esc(subject.name):L('主命盘','Main chart'),plan,marks,
      ...H.design({...cfg,chart:subject,home,room,marks:spots.length===1?spots:[],members:rest,light:cfg.light===0&&(room!==H.roomIndex(home)||marks.filter(m=>m.type===room).length>1)?4:cfg.light})};
  };
  function graphics(chart){
    const m=H.pattern(chart.p),list=H.cycles(chart).list;
    const xy=(i,r)=>[240+r*Math.sin(i*2*Math.PI/5),150-r*Math.cos(i*2*Math.PI/5)];
    const pts=s=>m.weights.map((v,i)=>xy(i,s(v))).join(' ');
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="780" viewBox="0 0 480 390" font-family="sans-serif" font-size="14" fill="#1c494c" text-anchor="middle">'+
      '<rect width="480" height="390" fill="#fffefa"/>'+
      [25,50,75,100].map(r=>'<polygon points="'+pts(()=>r)+'" stroke="#b8c8c3" fill="none"/>').join('')+
      '<polygon points="'+pts(v=>100*v/Math.max(...m.weights))+'" fill="#70baa98c" stroke="#1d786d" stroke-width="2"/>'+
      m.weights.map((v,i)=>{const [x,y]=xy(i,128);return '<text x="'+x+'" y="'+y+'">'+phase(i)+' '+v.toFixed(1)+'</text>'}).join('')+
      '<path d="M25 317H455" stroke="#c2a571"/>'+
      list.map((v,i)=>{const x=33+46*i;return '<g transform="translate('+x+' 317)"><circle r="5" fill="'+(chart.year>=v.from&&chart.year<=v.to?'#bd4e30':'#2b766e')+'"/><text y="-16">'+v.pair+'</text><text y="26" font-size="12">'+v.from+'</text></g>'}).join('')+
      '<text x="240" y="375" font-size="12">'+L('最大权重为外圈 · 大运起始年','Outer ring = max weight · start years')+'</text></svg>';
    return '<div class="graphics"><img width="100%" alt="'+L('五行雷达与大运','Phases and cycles')+'" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'"></div>';
  }

  function roots(chart,m){
    const p=chart.p,stems=p.map(q=>q.pair[0]),labels=L(['年','月','日','时'],['Y','M','D','H']);
    const root=p.flatMap((v,i)=>v.hidden.filter(([g])=>LunarUtil.WU_XING_GAN[g]===H.phases[m.day]).map(([g])=>labels[i]+v.pair[1]+'·'+g));
    const shown=p.flatMap((v,i)=>v.hidden.filter(([g])=>stems.some((t,k)=>k!==2&&t===g)).map(([g])=>labels[i]+v.pair[1]+'→'+g));
    const main=H.phases.indexOf(LunarUtil.WU_XING_GAN[p[1].hidden[0][0]]);
    return row(L('得令 · 月支本气','Month support'),[m.day,m.resource].includes(main)?L('同类或生扶','Supporting'):L('非同类生扶','Other'))+
      row(L('通根 · 得地线索','Roots'),root.join(' / ')||'—')+row(L('透干 · 不计日干','Visible stems'),shown.join(' / ')||'—')+
      row(L('格局复核','Pattern review'),m.support>=.8||m.support<=.2?L('生扶分布集中，需另核专旺或从格条件，不自动定格。','Extreme support. Review special patterns separately.'):L('按常格展示。','Ordinary model.'))+
      row(L('取法对照','Compare methods'),L('月令线索 ','Month ')+m.ten+' · '+L('扶抑 ','Support ')+phases(m.use)+' · '+L('调候 ','Climate ')+(m.climate==null?'—':phase(m.climate)));
  }
  function depth(chart){
    const m=H.pattern(chart.p),cycles=H.cycles(chart);
    const season=chart.p[1].pair[1],labels=L(['年','月','日','时'],['Y','M','D','H']);
    const ties=m.links.map(v=>row(L(v.zh,v.en),v.key+(v.i==null?'':' · '+labels[v.i]+' / '+labels[v.j]))).join('');
    const strength=m.weights.map((v,i)=>'<div class="bar"><b>'+phase(i)+'</b><div><i style="width:'+v*12.5+'%;background:'+hues[i]+'"></i></div>'+v.toFixed(1)+'</div>').join('');
    const tie=m.conflict?L('调候与扶抑有分歧。先用中性底色，再用可撤去的小件分别试色。','Seasonal and support readings differ. Start with a neutral base and try removable accents.'):L('可用一处小色块试验，不用全屋换色。','Start with one small colour sample.');
    return block(L('八字深读 · 月令与旺衰','BaZi · season and support'),row(L('月令取格线索','Pattern clue'),season+L('月，',' · ')+m.stem+' · '+m.ten+' · '+relation(m.ten)+'<br>'+
        (m.revealed?L('月支藏干与年、月或时干相同，按藏干顺序取首个透干。','The first hidden stem also visible in the year, month or hour.'):L('藏干未透，取月支本气作参考。','No matching visible stem. Using the primary hidden stem.')))+
      graphics(chart)+roots(chart,m)+row(L('日主','Day master'),chart.p[2].pair[0]+phase(m.day)+' · '+theme(m.strength)+' · '+L('同类与生扶 ','Support ')+(m.support*100).toFixed(1)+'%')+strength+
      note(L('本站启发式权重。日干不计，其他天干各 1，月支 2，其余地支各 1。藏干按 1、7/3 或 6/3/1 分摊。印比占比低于 45% 记偏弱，高于 55% 记偏强，未判从格与合化。','Editorial weights. Exclude the day stem. Other stems and branches weigh one, month branch two. Hidden shares 1, 7/3 or 6/3/1. Support below 45% or above 55% triggers a lean. No special or transformed patterns.')))+
      block(L('喜用与调候 · 候选','Balancing candidates'),
        row(L('用神候选','Primary'),m.use.length?phase(m.use[0]):L('居中，暂不指定','No strong lean'))+
        row(L('喜神候选','Secondary'),phases(m.use.slice(1)))+row(L('忌神参考','Limit emphasis'),phases(m.avoid))+
        row(L('季节调候','Season'),m.climate==null?L('春秋未设统一偏好。','No fixed spring or autumn preference.'):
          L(m.climate===1?'冬月取火的暖色意象。':'夏月取水的清凉意象。',m.climate===1?'Winter suggests warmth.':'Summer suggests cooler tones.'))+
        '<p class="insight">'+tie+'</p>'+note(L('偏弱先取印、比，偏强参考食伤、官杀、财。只作传统文化配色参考，不据此判断吉凶。','Less support favours resource and peer themes. More support suggests expression, regulation and exchange. For symbolic styling only.')))+
      block(L('原局 · 刑冲合害','Natal interactions'),ties||note(L('本规则未见相关组合。','No matches in this rule set.')))+
      block(L('八字大运 · 十步','BaZi · ten cycles'),note((cycles.forward?L('顺行','Forward'):L('逆行','Reverse'))+L(' · 起运约 ',' · Starts around ')+cycles.start+' UTC+8')+
        cycles.list.map(v=>row(v.from+'–'+v.to,'<b>'+v.pair+'</b> · '+relation(LunarUtil.SHI_SHEN[chart.p[2].pair[0]+v.pair[0]])+
        (chart.year>=v.from&&chart.year<=v.to?' · '+L('所选年','Selected year'):''))).join('')+
        note(L('按出生瞬间至相邻节的分钟数折算，三天折一年。按公历年概览，交运当年以实际交运日期为界。','Calculated to the adjacent solar boundary, three days per year. Calendar years are approximate at transitions.')));
  }
  function art(item){
    return '<svg viewBox="0 0 100 100" class="ornament" style="color:'+hues[item.phase]+'" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="currentColor" opacity=".075"/><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-dasharray="1 5" opacity=".5"/><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+item.art+'</g></svg>';
  }
  window.decor23={art,pick(id){selected=id;filter=0}};
  const itemName=d=>L(d.zh,d.en);
  const itemText=d=>L(d.tip,d.placement);
  const label=d=>'<span style="color:'+hues[d.phase]+'">'+phase(d.phase)+'</span>';
  const mini=d=>'<div class="piece">'+art(d)+'<div><b>'+itemName(d)+' · '+label(d)+'</b><p>'+itemText(d)+'</p></div></div>';
  function gallery(){
    const d=Decor[selected],names=advanced.spaces();
    const galleryItems=Decor.filter(v=>!filter||v.phase===filter-1);
    return block(L('摆件图鉴 · 材质与意象','Decor guide · materials'),
      '<div class="actions">'+[L('全部','All'),...[0,1,2,3,4].map(phase)].map((n,i)=>btn('filter:'+i,n,filter===i?'on':'')).join('')+'</div>'+
      '<div class="galleryGrid">'+galleryItems.map(v=>btn('piece:'+v.id,art(v)+'<span>'+itemName(v)+'</span>',selected===v.id?'on':'')).join('')+'</div>'+
      note(L('线描示意。五行标签按图中材质、配色归类，同一造型可有不同取法。','Original illustrations. Phase labels describe this colour or material.')))+
      '<div id="pieceView">'+block(itemName(d),'<div class="piece feature">'+art(d)+'<div>'+label(d)+' · '+L(d.story,d.origin)+'</div></div>'+
        row(L('适合空间','Spaces'),d.rooms.map(i=>names[i]).join(' / '))+row(L('位置提示','Placement'),itemText(d))+
        note(d.object?L('仅作装饰与文化欣赏，无需购买特定材质或开光产品。','Decorative symbolism only. No special purchase needed.'):L('零购置方案，优先利用已有物品。','Reuse what you own.'))+
        btn('tryItem:'+d.id,L('实景试摆','Preview'))+btn('usePhase:'+d.phase,L('试用这一配色','Try this palette')),'hero')+'</div>'+
      fold(L('图案与文化参考','Motif references'),ref('https://www.dpm.org.cn/journal_detail/254954.html',L('故宫神兽','Palace Museum · mythical beasts'))+ref('https://www.dpm.org.cn/collection/sculpture/233278.html',L('刘海戏蟾','Liu Hai and the toad'))+ref('https://dsfz.xuancheng.gov.cn/News/show/1690581.html',L('文昌塔','Wenchang Pagoda')));
  }
  function options(){
    const {members,marks}=advanced.context();
    const choose=(k,n,choices,delta=0)=>field(n,selectBox('opt_'+k,choices,cfg[k]+delta));
    return block(L('谁在使用这个空间？','Who uses the space?'),'<div class="fieldGrid">'+
      choose('person',L('参考对象','Person'),[L('主命盘','Main chart'),...members.map(v=>v.name)])+
      field(L('空间 · 选编号可单独配置','Room · numbered pins have separate settings'),selectBox('opt_room',[L('跟随住宅或成员','From home or member'),...advanced.spaces(),...marks.map((m,i)=>(i+1)+' · '+(m.label||advanced.spaces()[m.type]))],cfg.pin?9+marks.findIndex(m=>m.uid===cfg.pin):cfg.room+1))+
      choose('phase',L('配色依据','Palette'),[L('自动综合','Automatic'),...[0,1,2,3,4].map(phase)],1)+
      choose('light',L('现场光线','Observed light'),L(['按窗向估算','有直射','光线较暗','明亮散射光'],['Use window estimate','Direct sun','Dim','Bright indirect']))+
      choose('safe',L('儿童或宠物','Children or pets'),L(['常规','活动范围内'],['Standard','Within reach']))+
      choose('free',L('购置偏好','Purchases'),L(['给出备选','只用现有物品'],['Show options','Reuse only']))+
      choose('office',L('桌面用途','Desk use'),L(['居家','书房学习','办公工位'],['Home','Study','Office']))+
      choose('noPlant',L('绿植','Plants'),L(['散射光时可选','不要绿植'],['If indirect light','No plants']))+'</div>'+
      note(L('更改即更新。窗向估算只适用于已测房间。只有确认明亮散射光且未勾选限制时才推荐绿植。','Updates immediately. Sun estimate applies only to the submitted room. Plants require confirmed indirect light and no exclusions.')),'hero');
  }
  const furniture=()=>L(['留出开门回转区，收纳靠不影响开合的一侧。','试把沙发靠实墙，主座避开面向强光，留出走道。','床头优先靠安静实墙，避开直射窗与上方重物，留出下床通道。','书桌侧对窗，屏幕与窗面垂直，台灯放在惯用手对侧。','先理顺清洗、备餐、烹饪的顺序，灶边不加摆件。','干湿区域分开，收纳放干区，地面留空。','鞋柜靠侧墙，开门时留出放包和换鞋的位置。','保持排水和通行空间，不在栏杆上摆放物件。'],
    ['Keep the door swing free. Place storage to one side.','Try backing the sofa against a wall with daylight to one side and a clear path.','Try a quiet solid headboard wall away from glare and overhead objects. Keep bedside access clear.','Set the desk side-on to the window, screen perpendicular to it and lamp opposite the writing hand.','Organise washing, prep and cooking in sequence. Keep the hob clear.','Use dry storage and leave the floor clear.','Place shoes and bags beside the door swing.','Keep drains and paths clear. Leave railings bare.']);
  function recommendations(s){
    const {home,chart,room,model,target,glare,dim,spot,flight,sector,preferred}=s;
    const name=esc(spot?.label||advanced.spaces()[room]),names=preferred.map(g=>compass(g.az)).join(' / ');
    const method=cfg.phase>=0?L('手动配色','Manual palette'):model?theme(model.strength)+L(' · 参考日主与月令',' · day and season'):home?L('仅按宅向五行','Facing phase only'):L('示例配色 · 尚未排盘','Sample · no chart');
    const why=chart?row(s.subjectName,chart.p.map(v=>v.pair).join(' ')+'<br>'+L('日主 ','Day ')+phase(model.day)+' · '+L('扶抑候选 ','Candidates ')+phases(model.use)):'';
    const p=chart?.z.palaces.find(v=>v.role===[6,7,10,8,9,9,6,9][room]);
    const light=dim?L('先补足任务照明，保留浅色反射面。','Improve task lighting first. Keep a light surface.'):glare?L('存在直射可能，先排查屏幕和玻璃反光，避免聚光球体。','Check screen reflections and avoid focusing glass spheres.'):L('用局部灯比较白天与夜间的可读性。','Compare daytime and evening task lighting.');
    const zi=p?row(L('紫微参照','Zi Wei'),p.name+' · '+(p.main.length?p.main:chart.z.palaces[(p.index+6)%12].main).map(n=>n+' · '+L(...Readings.major[T.major.indexOf(n)])).join(' / ')):'';
    const windowKnown=home&&room===H.roomIndex(home)&&s.marks.filter(m=>m.type===room).length<=1;
    const where=windowKnown?L('本房窗向 ','Window ')+compass(home.windowAz)+' '+home.windowAz+'° · '+
      (cfg.light===0?L('按提交的日照估算。','Submitted exposure. '):L('按现场光线选择。','Observed light. ')):
      cfg.light===0?L('未提供该房间的窗向，未套用其他房间的日照。','No window data for this room. '):'';
    const place=spot?(sector?compass(sector.az):L('中宫','Centre')):names+L(' · 仅为配色方位联想',' · symbolic direction only');
    const checks=[];
    if(cfg.phase>=0&&model?.avoid.includes(target))checks.push(L('所选颜色在扶抑参考中属于少用项。个人偏好优先，可先试一处小面积搭配。','Your colour differs from the support reading. Try a small accent first.'));
    if(cfg.free)checks.push(L('只用现有物品。先挪动一件同色物品，不增加陈设数量。','Reuse mode. Move one existing item without adding clutter.'));
    if(cfg.safe)checks.push(L('已排除易碎、较重、零散摆件与绿植。仍需核对固定方式及实际可触范围。','Fragile, heavy and small ornaments and plants filtered out. Check reach and stability.'));
    if(home&&model&&home.face.gua.element!==H.phases[target])checks.push(L('宅向与配色分属不同五行。朝向用于看光线，颜色只作装饰，无需改变门窗。','The facing and palette have different phases. Keep the openings and test colour locally.'));
    if(model?.conflict)checks.push(L('季节调候与扶抑偏好不同。保留中性底色，只在小件上比较两种颜色。','Season and support differ. Keep neutral surfaces and compare two small accents.'));
    if(s.clash)checks.push(L('命卦与宅卦分组不同。先按采光与走道定家具，再以可移动小件试色。','Personal and home groups differ. Position furniture by light and circulation, accents last.'));
    if(s.shared)checks.push(L('家庭成员分组有差异。共享区用中性色，各自在常用区域保留偏好。','Household groups vary. Keep shared surfaces neutral and personalise individual areas.'));
    if(spot&&sector?.element!==H.phases[target])checks.push(L('房间标记与取色方位不重合。保留现有房间位置，调整局部颜色即可。','The room and colour directions differ. Change an accent, not the room.'));
    if(flight&&[flight.monthly,flight.annual].some(n=>[2,5].includes(n)))checks.push(L('所看宫位年星或月星遇二黑、五黄。仅作整理提醒，不为此移动重家具。','A two or five appears in this period. Treat it as a tidying prompt only.'));
    if(!checks.length)checks.push(L('在现有信息里没有明显分歧。缺少的资料不参加判断。','No clear disagreement in the supplied information. Missing inputs are omitted.'));
    return block(name+' · '+phase(target),'<div class="tone" style="--tone:'+hues[target]+'">'+legend()[target]+'</div>'+note(method)+why+zi+
      row(L('随身小物','Personal accent'),legend()[target]+' · '+L('可选已有的笔记本、卡套或布袋。','Reuse a notebook, card holder or bag.'))+
      (cfg.office?row(cfg.office===2?L('办公室','Office'):L('书房','Study'),(cfg.office===2?
        L('工位边界内放一件低矮小物，避开共享桌面、屏幕和散热口。','One low item inside your work area. Keep shared surfaces, screens and vents clear.'):
        L('保留整块阅读区，笔筒放惯用手一侧。','Keep a clear reading area, pen holder on your dominant side.'))+' '+L(s.picks.at(-1).tip,s.picks.at(-1).placement)):'')+
      row(L('家具与动线','Furniture'),furniture()[room])+row(L('光线','Light'),where+light)+
      row(L('方位参考','Sector'),place+(flight?'<br>'+L('年星 ','Year ')+flight.annual+L(' · 月星 ',' · Month ')+flight.monthly+' · '+advanced.themes()[flight.monthly]:''))+
      (chart?row(L('个人方位','Personal'),s.gua.name+' · '+F.sectors.filter(v=>v.east===s.gua.east).map(g=>compass(g.az)).join(' / ')):'')+
      (home?row(L('宅向','Facing'),compass(home.face.az)+' '+home.face.az+'° · '+home.seat.gua.name+L('宅',' house')):'')
    )+block(L('摆件与零购置替代','Decor and reuse'),s.picks.map(d=>mini(d)+note([s.reasons(d).some(Boolean)?L('多项适合','Extra match'):L('基本适合','Basic match'),L('房间及配色匹配','Room & palette'),...L(['常用空间','家庭或飞星提示优先简洁','紫微主题偏静','暗处补光','散射光适配'],['Primary use','Simpler family / star preference','Quiet Zi Wei theme','Task light','Indirect light']).filter((_,i)=>s.reasons(d)[i])].join(' · '))).join('')+
      note(L('五行按示例材质与颜色归类。优先复用现有物品，居住安全与通行优先。','Phases reflect materials and colours. Reuse items first and keep routes clear.')))+
      block(L('多体系合参 · 如何取舍','Resolving differences'),checks.map(v=>'<p>'+v+'</p>').join('')+
      '<div class="insight">'+L('先试三天。只改一处，早晚比较眩光、动线和使用者感受，再决定是否保留。','Trial one change for three days. Compare glare, movement and comfort morning and night.')+'</div>');
  }
  function planView(s){
    if(!s.marks.length)return '';
    const {plan,marks}=s;
    const names=advanced.spaces();
    const icons=L(['门','座','床','桌','台','柜','柜','椅'],['Entry','Seat','Bed','Desk','Prep','Shelf','Shelf','Seat']);
    const pin=(m,i)=>'<span class="pinMark '+(m.type===s.room?'active':'')+'" style="left:'+100*m.x+'%;top:'+100*m.y/plan.aspect+'%">'+(i+1)+' · '+icons[m.type]+'</span>';
    const rows=marks.map((m,i)=>{
      const local=cfg.pin===m.uid?cfg:cfg.rooms[m.uid]||(s.spot?.uid===m.uid?cfg:empty());
      const who=local.person?advanced.context().members[local.person-1]:read().chart;
      const v=H.design({...local,chart:who,home:s.home,room:m.type,marks:[m],light:local.light||4});
      return row((i+1)+' · '+esc(m.label||names[m.type]),esc(who?.name||L('主命盘','Main'))+' · '+(v.sector?compass(v.sector.az):L('中宫','Centre'))+' · '+itemName(v.picks[0])+'<br>'+furniture()[m.type]);
    }).join('');
    return block(L('户型布局 · 房间示意','Floor plan · room guide'),(plan.url?'<div class="planGuide"><img alt="'+L('标记户型图','Annotated floor plan')+'" src="'+esc(plan.url)+'">'+marks.map(pin).join('')+'</div>':'')+
      note(L('编号对应在风水页标记的房间。建议以房间为单位，未识别墙体和家具尺寸。','Pins refer to rooms marked in Feng Shui. Walls and clearances are not detected.'))+rows);
  }
  function zones(h){
    if(!h)return '';
    const flight=Dwelling.flying(h,h.period);
    const starAt=n=>{
      const p=flight.cells.find(v=>v.annual===n).p;
      return p===5?L('中宫','Centre'):compass(F.sectors.find(v=>v.number===p).az);
    };
    return block(L('流年方位 · 空间提示','Annual sectors'),note(h.date+' · '+L('以所选日的年飞星作文化联想，流派不同。','Symbolic uses of annual stars for the selected date.'))+
      row(L('文昌 · 四绿','Study · 4'),starAt(4)+' · '+L('试作阅读角，先检查任务光和噪声。','Try a quiet reading corner with task lighting.'))+
      row(L('财位参考 · 当运星','Resources · period star'),starAt(flight.current)+' · '+L('以当令数字对应的年星位置提示收纳，方便归档和盘点。','Use the annual sector matching the current period as a reminder to organise records.')));
  }
  function summary(){
    const s=state();
    const match=s.model?phase(s.target)+' · '+theme(s.model.strength):phase(s.target);
    return block(L('布局摘要','Layout overview'),row(s.subjectName,advanced.spaces()[s.room]+' · '+match)+
      mini(s.picks[0])+note(furniture()[s.room])+btn('layout',L('看方案与取舍','View options'))+btn('mine',L('存档与导出','Profiles & PDF')));
  }
  function mount(){
    if(tab===2&&cfg.scene)Spatial.mount(cfg.scene,art,L);
  }
  function layout(){
    const s=state();
    const tabs='<div class="subtabs">'+[L('我的方案','My layout'),L('摆件图鉴','Decor guide'),L('三维试摆','3D & AR')].map((t,i)=>btn('layoutTab:'+i,t,i===tab?'on':'')).join('')+'</div>';
    if(tab===2){
      cfg.scene??=Spatial.init(s.picks[0].id);
      return tabs+Spatial.html(cfg.scene,{block,L,btn,note,field,selectBox});
    }
    return tabs+(tab?gallery():options()+
      '<div class="actions">'+(read().chart?'':btn('toChart',L('添加生辰','Add chart')))+(s.home?btn('toHome',L('修改住宅与户型','Edit home & plan')):btn('toHome',L('添加住宅','Add home')))+'</div>'+
      '<div id="layoutResult">'+recommendations(s)+zones(s.home)+planView(s)+'</div>'+btn('mine',L('我的档案与 PDF','Profiles & PDF'),'gold'))+
      note(L('传统文化体验。配色和摆件不具备预测、转运或治疗作用。','Cultural styling only. Objects do not predict or change outcomes.'));
  }

  // IndexedDB keeps snapshots local and can store the optional original image
  // as a Blob without base64. Nothing is written until explicit save.
  let dbPromise;
  function database(){
    if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
      const r=indexedDB.open('star-atlas.profiles',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('records',{keyPath:'id',autoIncrement:true});
      r.onsuccess=()=>resolve(r.result);
      r.onerror=()=>reject(r.error);
    });
    return dbPromise;
  }
  async function storeRecord(method,arg){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('records',['getAll','get'].includes(method)?'readonly':'readwrite');
      const records=tx.objectStore('records'),op=method==='getAll'?records.getAll():records[method](arg);
      tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error);
    });
  }
  window.profileRecords23=storeRecord;
  const kindNames=()=>L(['个人','住宅','办公室','家庭'],['Personal','Home','Office','Household']);
  const status=v=>{if($('profileMsg'))$('profileMsg').textContent=v};
  async function list(){
    const el=$('savedProfiles');
    if(!el)return;
    try{
      const data=await storeRecord('getAll');
      el.innerHTML=data.length?data.sort((a,b)=>b.time-a.time).map(d=>d.vault?'<div class="saved"><b>◈ '+L('加密档案','Locked')+' #'+d.id+'</b>'+note(new Date(d.time).toLocaleString())+
          btn('loadProfile:'+d.id,L('解锁载入','Unlock'))+btn('backupStored:'+d.id,L('备份','Backup'))+btn('replaceProfile:'+d.id,L('覆盖','Replace'))+btn('eraseProfile:'+d.id,L('删除','Delete'))+'</div>':'<div class="saved"><b>'+esc(d.name)+'</b> · '+kindNames()[d.kind]+
        note(new Date(d.time).toLocaleDateString()+' · '+[d.chart?L('命盘','Chart'):'',d.home?L('住宅','Site'):'',d.family?.members?.length?L('成员 ','Members ')+d.family.members.length:'',d.family?.plan?L('含户型图','Plan'):''].filter(Boolean).join(' / '))+
        btn('loadProfile:'+d.id,L('载入','Load'))+btn('replaceProfile:'+d.id,L('覆盖','Replace'))+btn('eraseProfile:'+d.id,L('删除','Delete'))+'</div>').join(''):note(L('尚未保存档案。','No saved profiles.'));
    }catch{status(L('当前浏览器无法打开档案存储。仍可直接导出。','Storage unavailable. You can still export.'))}
  }
  function snapshot(){
    state();const {chart,home,focus}=read(),includePhoto=!!$('keepPlan')?.checked;
    rememberRoom();return {time:Date.now(),kind:+$('profileType').value,focus,settings:{...cfg},
      chart:chart?{date:chart.date,offset:chart.offset,female:chart.female,town:chart.town,year:chart.year,month:chart.month,lon:chart.b.solar?.lon,midnight:chart.midnight||0}:null,
      home:home?{period:home.period,siteName:home.siteName,latitude:home.latitude,longitude:home.longitude,offset:home.offset,date:home.date,room:home.room,facing:home.facing,windowAz:home.windowAz}:null,
      family:home?advanced.snapshot(includePhoto):null};
  }
  let busy=false;
  async function modify(action,id){
    if(busy)return;
    busy=true;
    const pw=$('vaultPass'),pass=pw?.value||'',name=$('profileName').value.trim();
    try{
      const fresh={...snapshot(),name:name||L('未命名','Untitled')};
      const stored=id?await storeRecord('get',id):null;
      if(id&&!stored){await list();return}
      if(action==='backupStored'){await Vault.backup(stored);return}
      if(action==='eraseProfile'){
        if(!confirm(L('删除本机档案 #','Delete local profile #')+id+'?'))return;
        await storeRecord('delete',id);
      }else if(action==='loadProfile'||action==='importVault'){
        const file=$('vaultFile')?.files?.[0];
        if(action==='importVault'&&(!file||file.size>45000000))throw Error('file');
        const record=(stored?.vault||!stored)?await Vault.open(stored||JSON.parse(await file.text()),pass):stored;
        if(!confirm(L('载入将替换当前输入与未保存内容。导入备份后请另行保存。','Replace this session? Save again after importing a backup.')))return;
        restore(record);following=null;cfg={...empty(),...record.settings};tab=0;go('layout');return;
      }else{
        if(action==='saveProfile'&&!name){status(L('请填写档案名称。','Name the profile.'));return}
        if(action==='replaceProfile'){
          const old=stored.vault?await Vault.open(stored,pass):stored;
          if(!confirm(L('用当前方案覆盖档案？未勾选的原图将移除。','Replace profile? Unchecked plan image will be removed.')))return;
          fresh.name=name||old.name;
        }
        if(action==='backupVault'||pass||stored?.vault){
          status(L('正在加密…','Encrypting…'));
          const sealed=await Vault.seal(fresh,pass);
          if(action==='backupVault'){await Vault.backup(sealed);status(L('已请求下载加密备份。','Backup requested.'));return}
          await storeRecord(id?'put':'add',id?{...sealed,id}:sealed);
        }else await storeRecord(id?'put':'add',id?{...fresh,id}:fresh);
        $('profileName').value='';
      }
      await list();status(L('档案已更新。','Profiles updated.'));
    }catch{status(L('操作未完成。检查口令（至少 10 个字符）、备份文件及浏览器存储权限。','Check password (10+ characters), backup and browser permissions.'))}
    finally{busy=false;if(pw)pw.value=''}
  }
  function mine(){
    const s=state();
    const src=read();
    const current=[src.chart?src.chart.date.replace('T',' '):'',src.home?esc(cityName(src.home.siteName))+' · '+src.home.facing+'°':'',advanced.spaces()[s.room]+' · '+phase(s.target)].filter(Boolean).join(' / ');
    return block(L('本次资料','Session'),'<b>'+current+'</b>'+note(L('保存已提交的命盘、住宅坐标、同住成员、房间标记和布局选项。未提交的修改、卦象、地图地物与照片默认不存。','Save calculated chart, site coordinates, members, pins and layout settings. Unsaved edits, casts, terrain and images are excluded by default.'))+
      '<form id="profileForm" autocomplete="off"><div class="fieldGrid">'+field(L('档案名称','Name'),'<input id="profileName" maxlength="60" required>')+
      field(L('分类标签','Category'),selectBox('profileType',kindNames(),s.home?1:0))+'</div>'+
      (s.plan.url?'<label class="consent"><input type="checkbox" id="keepPlan">'+L('一并保存户型图原图（可能含元数据）','Save original plan, possibly with metadata')+'</label>':'')+
      field(L('档案口令 · 至少 10 字符，留空明文保存','Password · 10+ characters, blank stores plaintext'),'<input autocomplete="new-password" type="password" id="vaultPass" minlength="10" maxlength="256">')+
      '<button class="gold" type="submit">'+L('保存为新档案','Save new profile')+'</button></form>'+
      btn('backupVault',L('导出本次加密备份','Encrypt & export session'))+
      field(L('选择 .atlas 备份','Select an .atlas backup'),'<input type="file" id="vaultFile" accept=".atlas,application/json,application/octet-stream">')+btn('importVault',L('解密并导入','Decrypt & import'))+
      note(L('解锁、覆盖或导入前在上方填写口令。忘记口令无法恢复。旧档案需填入口令并覆盖才会加密。解锁后可点清空本次输入并重置地点。手记、PDF 不加密。','Enter the password above before unlock, replace or import. No password recovery. Overwrite legacy entries with a password to encrypt. Clear and reset location when done. Journal and PDF stay unencrypted.'))+
      '<p id="profileMsg"  role="status"></p>'+note(L('档案只保存在本机此浏览器。清除网站数据将删除档案。共享设备请勿保存隐私资料。','Local to this browser. Clearing site data removes profiles. Avoid saving private details on shared devices.')),'hero')+
      block(L('我的档案','Profiles'),'<div id="savedProfiles"></div>')+
      block(L('导出本次报告','Export current reading'),note(L('报告包括本次命盘、合参、卦象、家庭成员与布局。选中下方选项才会带上户型原图。','Includes chart, synthesis, casts, members and layout. The original floor plan is opt-in.'))+
        (s.plan.url?'<label class="consent"><input type="checkbox" id="pdfPlan">'+L('在报告中显示户型图','Include floor plan')+'</label>':'')+
        btn('previewReport',L('预览报告','Preview'))+btn('downloadReport',L('下载 PDF','Download PDF'),'gold')+
        btn('printReport',L('打印 / 存为 PDF','Print / Save PDF'))+'<p id="pdfMsg" role="status"></p>')+
      block(L('居住体验','Home trial'),'<textarea id="trialText" maxlength="1000" placeholder="'+L('调整了什么？三天后比较动线、反光与舒适度。','Compare movement, glare and comfort after three days.')+'"></textarea>'+btn('logTrial',L('保存到明文手记','Save unencrypted note'))+'<p id="trialMsg"></p>')+
      btn('forget',L('清空本次输入并重置地点','Clear and reset location'))+'<div id="paper" hidden></div>';
  }
  function paper(){
    const el=$('paper'),s=state();
    el.hidden=false;
    const {chart,home}=read();
    el.innerHTML='<div class="printHead"><small>星野　 /　 STAR ATLAS</small><h1>'+L('星野 · 个人与空间报告','Star Atlas · Personal & space report')+'</h1><p>'+new Date().toLocaleDateString()+'</p><p>'+s.subjectName+' · '+esc(s.spot?.label||advanced.spaces()[s.room])+' · '+phase(s.target)+'</p>'+
      note(L('资料与建议仅供文化体验。分享前检查生辰、成员和地址。','For cultural interest. Check birth, household and site details before sharing.'))+'</div>'+
      report()+recommendations(s)+zones(home)+planView(s)+note(L('本报告由本地规则生成，供文化体验与空间观察使用，不作预测。','Local rules for cultural reflection and home observation. No predictive validity.'));
    if(!$('pdfPlan')?.checked)el.querySelector('.planGuide')?.remove();
    for(const v of el.querySelectorAll('details'))v.open=true;
    for(const v of el.querySelectorAll('.palaces button,.nineStars button')){
      v.removeAttribute('data-act');v.tabIndex=-1;
    }
    for(const v of el.querySelectorAll('button:not(.nineStars button):not(.palaces button),a'))v.remove();
    return el;
  }
  async function exportReport(action){
    const el=paper(),msg=$('pdfMsg');
    if(action==='previewReport'){el.scrollIntoView({block:'start'});return}
    try{
      msg.textContent=L('正在生成…','Preparing…');
      await Promise.all([...el.querySelectorAll('img')].map(i=>i.decode()));
      if(action==='printReport')window.print();
      else await AtlasPDF.download(el);
      msg.textContent=L('已请求打印或下载。若浏览器未保存，请使用打印选项。','Requested. If no file appears, use Print.');
    }catch{msg.textContent=L('无法生成，请取消勾选户型图或使用打印。','Try without the image or use Print.')}
  }
  function change(el){
    if(el.id==='pdfPlan'){$('paper').hidden=true;$('paper').replaceChildren()}
    if(!el.id?.startsWith('opt_'))return;
    const key=el.id.slice(4);
    if(key==='room'){
      switchRoom(+el.value-1);
      state();const settings=el.closest('article');
      settings.outerHTML=options();
    }else{
      if(key==='person'&&cfg.room===-1&&cfg.person!==+el.value)cfg.light=0;
      cfg[key]=+el.value-(key==='phase'?1:0);
      if(key==='person')$('opt_light').value=cfg.light;
    }
    rememberRoom();
    const s=state();
    $('layoutResult').innerHTML=recommendations(s)+zones(s.home)+planView(s);
  }
  function click(action,i,repaint){
    if(['backupStored','backupVault','importVault','saveProfile','loadProfile','replaceProfile','eraseProfile'].includes(action)){modify(action,i);return}
    if(['previewReport','downloadReport','printReport'].includes(action)){exportReport(action);return}
    if(action==='layout'){tab=0;go('layout');return}
    if(action==='mine'){go('mine');return}
    if(action==='piece'){selected=i;repaint();$('pieceView')?.scrollIntoView({block:'start'});return}
    if(action==='filter'){filter=i;selected=Decor.find(v=>!filter||v.phase===filter-1).id}
    if(action==='layoutTab')tab=i;
    if(action==='tryItem'){cfg.scene??=Spatial.init(i);cfg.scene.items[cfg.scene.v].item=i;tab=2}
    if(action==='usePhase'){cfg.phase=i;tab=0}
    repaint();
    if(action==='usePhase')window.scrollTo(0,0);
  }
  function removeMember(index){
    // Member zero is always the main chart. Only shift higher member indexes.
    for(const v of [cfg,...Object.values(cfg.rooms)]){
      if(v.person===index+1)v.person=0;
      else if(v.person>index+1)v.person--;
    }
    following=null;
  }
  function reset(){following=null;cfg=empty();tab=0}
  return {removeMember,mount,state,layout,mine,click,change,list,depth,summary,reset};
}
