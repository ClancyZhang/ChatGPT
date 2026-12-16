function companion({L,btn,field,selectBox,block,fold,row,note,esc,read,advanced,almanac,dateField,save,studio}){
  const T=Tradition,H=Harmony;
  const dayNow=()=>local(Date.now()).slice(0,10);
  const civil=t=>T.lunar(Date.parse(t+'Z'));
  function focusLine(x,k){
    const keys=['世','父母','兄弟','子孙','妻财','官鬼','应'],want=keys[k];
    const rows=x.lines.map((v,i)=>{
      if(v.kin===want||v.role===want)return row((i+1)+' · '+want,v.text+' · '+v.signs.join(' · '));
      if(v.hidden?.kin===want)return row((i+1)+' · 伏神',want+' '+v.hidden.text);
      return '';
    }).join('');
    return rows||note(L('本盘未列出此类爻。','No matching line here.'));
  }
  function castTiming(c){
    const solar=T.lunar(Date.parse(c.clock+'Z')+(8-(c.offset??8))*hr);
    return {solar,x:Cycles.six(c,civil(c.clock),solar)};
  }
  function chooseLine(c,k){return focusLine(castTiming(c).x,k)}
  function six(c,focus=0){
    const k=[0,5,6,4,1][focus];
    const {solar:l,x}=castTiming(c);
    return block(L('六爻纳甲 · 京房八宫','Na Jia · eight palaces'),note(c.clock.replace('T',' ')+' UTC'+(c.offset>=0?'+':'')+c.offset+' · '+l.getMonthInGanZhiExact()+'月 · '+x.day+'日 · '+x.palace+' · '+['本宫','一世','二世','三世','四世','五世','游魂','归魂'][x.step]+' · '+L('旬空 ','Void ')+x.voids)+
      field(L('用神 · 可按问题切换','Focus by question'),selectBox('lineFocus',L(['世 · 自身','父母 · 文书住所','兄弟 · 同辈','子孙 · 成果','妻财 · 资源','官鬼 · 事务','应 · 对方'],['Self','Documents / home','Peers','Output','Resources','Duties','Other']),k))+
      '<div id="focusResult">'+focusLine(x,k)+'</div>'+
      x.lines.map((v,i)=>row((i+1)+' · '+v.spirit+' '+v.role,(c.rows[i]%2?'⚊ ':'⚋ ')+v.kin+' '+v.text+' · '+v.signs.join(' · ')+
        (c.moves.includes(i)?' → '+v.change.kin+' '+v.change.text+' · '+v.feedback:'')+
        (v.hidden?'<br>'+L('伏神 ','Hidden ')+v.hidden.kin+v.hidden.text:''))).reverse().join('')+
      note(L('从下往上读，世为自身，应为对方。按起卦钟表日期取日柱，零点换日，月令按起卦时区换算至北京时间交节。','Read upwards. 世 self, 应 counterpart. Civil day starts at midnight, solar month uses the equivalent instant in China time.'))+
      note(L('旺相休囚死按月支五行生克简列。月破与日冲单独标记，不据此断成败。','Relative strength follows month branch phase. Day and month clashes are separate prompts.'))+
      (c.moves.length===1?row(L('梅花 · 体用','Plum blossom'),L('体 ','Body ')+x.body+' · '+L('用 ','Use ')+x.use+' · '+['比和','体生用','体克用','用克体','用生体'][x.interaction])+
      row(L('互卦 · 下 / 上','Inner · lower / upper'),x.inner.join(' / '))+
      row(L('变后之用','Changed use'),x.later+' · '+['比和','体生用','体克用','用克体','用生体'][FengShui.interaction(x.body[1],x.later[1])])+note(L('动爻所在卦为用。对照互卦与之卦，分别记录过程和可能的改变。','The moving trigram is use. Compare inner and changed figures for process and change.')):''));
  }
  function qiDetail(x){
    const doors=L(['休整','培育','摩擦','保密','展示','收尾','意外','沟通'],['Rest','Cultivate','Friction','Privacy','Show','Close','Surprise','Open']);
    const stars=L(['探索','耐心','行动','协作','呈现','修补','表达','判断'],['Explore','Patience','Action','Support','Present','Repair','Express','Judge']);
    const patterns=[x.starPattern&&'九星'+x.starPattern,x.gatePattern&&'八门'+x.gatePattern].filter(Boolean);
    return row(L('星门格局','Board patterns'),patterns.join(' · ')||L('星门均非伏反吟','No full return or opposition'))+
      fold(L('逐宫阅读 · 星与门','Stars and doors'),x.cells.map(v=>row(v.p+' · '+v.star+' '+v.gate,
        stars['蓬任冲辅英芮柱心'.indexOf(v.star[1])]+(v.star.includes('禽')?L(' / 统筹',' / Coordinate'):'')+' · '+doors['休生伤杜景死惊开'.indexOf(v.gate[0])])).join('')+
        note(L('伏吟指归本宫，反吟指到对宫。用作复核惯性与变化的线索。','Return to original or opposite sectors suggests reviewing repetition and changes.')));
  }
  function boards(time,rollover=0){
    const clock=civil(time),x=Cycles.board(clock,rollover);
    const alt=time.slice(11,13)==='23'?Cycles.board(clock,rollover?0:1):null;
    const explain=row(L('日界','Day boundary'),rollover?'23:00':'00:00')+
      (alt?fold(L('另一日界下的结果','Alternate day boundary'),row(rollover?'00:00':'23:00',alt.day+'日 '+alt.hour+'时 · '+alt.start+'局')+
       row(L('三传','Transmissions'),alt.ren.chain.join(' → '))+
       note(L('两种日界分别取当日和次日日干起子时。节气仍按原时刻。','Day and hour stems change together. Solar terms keep the entered instant.'))):'');
    return block(L('奇门遁甲 · 时家转盘','Qi Men · rotating board'),'<p class="insight">'+x.term+' · '+x.day+'日 '+x.hour+'时 · '+(x.dir>0?'阳遁':'阴遁')+x.start+'局 · '+'上中下'[x.yuan]+'元 · 旬首遁'+x.head+'</p>'+
      explain+qiDetail(x)+row(L('值符 / 值使','Chief / envoy'),x.chief+' / '+x.gate)+
      '<div class="qBoard">'+[4,9,2,3,5,7,8,1,6].map(p=>{
        const v=x.cells.find(c=>c.p===p);
        return '<div><b>'+p+' · '+(v?v.god:'中宫')+'</b><br>'+(v?v.star+' '+v.gate+'<br>'+v.sky+' / '+v.ground:x.centre)+'</div>';
      }).join('')+'</div>'+note(L('拆补法按交节与五日符头定三元。上南下北，中五寄坤，末行天盘 / 地盘。','Solar terms and five-day cycles. South up, centre lodged in Kun. Sky / Earth stems.')))+
      block(L('大六壬 · 天地盘与四课','Da Liu Ren · four lessons'),row(L('月将','Monthly general'),x.jiang)+row(L('地盘','Earth'),T.zhi)+row(L('天盘','Sky'),x.sky)+row(L('四课','Lessons'),x.lessons.join('　'))+
        row(L('三传 · 初中末','Three transmissions')+' · '+x.ren.method,x.ren.chain.join(' → '))+
        fold(L('十二天将 · ','Generals · ')+(x.ren.dayTime?'昼贵':'夜贵'),x.ren.gods.map((v,i)=>row(T.zhi[i]+' → '+x.sky[i],v)).join(''))+
        note(L('中气换将，卯至申为昼，贵人临亥至辰顺排。三传为实验规则，涉害含寄干，同深按孟仲季再按课序。','Principal terms change the general. Daytime Mao–Shen. Experimental transmissions include lodged stems, then season order and lesson order.')));
  }
  function timing(){
    const t=local(Date.now()+hr*(8-zone));
    return block(L('时家奇门与六壬','Time charts'),'<form id="boardForm">'+dateField('boardAt',L('北京时间 · UTC+8','China time · UTC+8'),t)+field(L('日界','Day boundary'),selectBox('boardRule',['00:00','23:00'],0))+'<button type="submit">'+L('按此时间起局','Calculate')+'</button></form>')+
      '<div id="boardResult">'+boards(t)+'</div>'+
      fold(L('铁板神数 · 如何读条文','Iron Plate · reading notes'),note(L('这类术数以生辰起数，部分传本用亲属经历核对出生刻分，再按编号查条文。比较传本时，记录哪些线索在提问之前就已知，哪些是在回答之后才选出的。本站不收集亲属经历来校时。','Some lineages match birth data with numbered texts and refine time using family stories. Separate prior facts from details chosen afterwards. No family history is requested here.')));
  }
  function calendar(date){
    const {chart}=read(),at=fromLocal(date+'T12:00'),t=new Date(at),l=civil(date+'T12:00');
    function event(dir){
      const r=A.SearchRiseSet('Sun',obs,dir,new Date(at-12*hr),1);
      return r&&local(+r.date).startsWith(date)?local(+r.date).slice(11):'—';
    }
    const windows=intervals(nightPlan(at,obs),false),best=windows.sort((a,b)=>b.end-b.start-(a.end-a.start))[0];
    let targets='';
    if(best){
      const mid=new Date((best.start+best.end)/2),mat=A.Rotation_EQJ_HOR(mid,obs).rot;
      const points=catalog.filter(o=>names[o.id]&&o.mag<2).map(o=>({...horizontal(mat,o.vector),name:o.name,mag:o.mag}));
      for(const id of ['Venus','Mars','Jupiter','Saturn','Mercury']){
        const eq=A.Equator(id,mid,obs,true,true),h=A.Horizon(mid,obs,eq.ra,eq.dec);
        points.push({alt:h.altitude,az:h.azimuth,name:L(bodies[id][0],id),mag:A.Illumination(id,mid).mag});
      }
      targets=row(local(+mid).slice(5).replace('T',' '),points.filter(o=>o.alt>15).sort((a,b)=>a.mag-b.mag).slice(0,4).map(o=>o.name+' · '+compass(o.az)+' '+Math.round(o.alt)+'°').join('<br>')||'—');
    }
    const b=T.birth(date+'T12:00',zone),p=T.pillars(b),fest=[...l.getFestivals(),...l.getSolar().getFestivals(),l.getJieQi()].filter(Boolean);
    const flow=chart?H.cycles(chart).list.find(v=>v.from<=+date.slice(0,4)&&v.to>=+date.slice(0,4)):null;
    const fav=chart&&H.pattern(chart.p).primary;
    const daily=H.phases.indexOf(p[2].wx[0]);
    const personal=chart?row(L('大运概览','Decade'),flow?.pair||'—')+
      [0,1,2].map((i)=>row(L(['流年','流月','流日'][i],['Year','Month','Day'][i]),p[i].pair+' · '+p[i].wx+' · '+LunarUtil.SHI_SHEN[chart.p[2].pair[0]+p[i].pair[0]])).join('')+
      row(L('今日配色','Colour note'),L('本命底色 ','Natal ')+H.phases[fav]+' · '+L('流日点缀 ','Day stem ')+H.phases[daily]+'<br>'+L(['青绿或木纹','暖橙或砖红','砂色或米黄','银灰或素白','靛蓝或深灰'],['Sage or wood','Amber or red','Sand or ochre','Silver or white','Indigo or slate'])[daily]+L('，先试用现有小物。',' · reuse a small item.')):'';
    return block(esc(cityName(site))+' · '+zoneName(),'<strong>'+date+'　'+fest.join(' · ')+'</strong>'+row(L('日出 / 日落','Sunrise / set'),event(1)+' / '+event(-1))+
      row(L('正午月相','Noon Moon'),phaseName(A.MoonPhase(t))+' · '+Math.round(A.Illumination('Moon',t).phase_fraction*100)+'%')+targets+
      note(best?L('观测目标取最长天文黑夜的中点，未考虑云层与遮挡。','Targets at mid-darkness. Clouds and obstructions excluded.'):L('当晚没有天文黑夜。','No astronomical night.'))+
      (best?btn('remind',L('导出日历提醒','Export reminder')):note(L('请换一天再导出观星提醒。','Choose a different night for reminders.'))),'hero')+
      block(L('个人日历 · 当地正午','Daily chart · local noon'),personal||btn('toChart',L('排盘后查看流日','Add chart for daily links')))+
      block(L('节气与黄历','Solar terms & almanac'),almanac(date));
  }
  function datesPage(){
    const d=dayNow();
    return block(L('选择日期','Pick date'),'<input type="date" id="dailyDate" min="1901-01-01" max="2099-12-31" value="'+d+'">')+
      '<div id="dayBody">'+calendar(d)+'</div>'+block(L('择日 · 未来 14 天','Compare 14 days'),
        field(L('按黄历宜项筛选','Traditional activity'),selectBox('eventType',['出行','入宅','移徙','嫁娶','会亲友','开市'],0))+btn('scanDays',L('从所选日查找','Search from date'))+'<div id="dateMatches"></div>'+
        note(L('仅检索黄历，具体安排请以现实条件为准。','Calendar lookup only. Check real conditions before planning.')));
  }
  function eventFile(date){
    const start=fromLocal(date+'T12:00'),best=intervals(nightPlan(start,obs),false).sort((a,b)=>(b.end-b.start)-(a.end-a.start))[0];
    if(!best)return;
    const ms=(best.start+best.end)/2;
    const utc=x=>new Date(x).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const l=civil(date+'T12:00');
    const info=[...l.getFestivals(),l.getJieQi(),L('星野','Star Atlas'),best?L('观星','Stargazing'):L('日历','Calendar')].filter(Boolean).join(' ');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Star Atlas//Calendar//EN','BEGIN:VEVENT','UID:'+Date.now()+'@star-atlas.local','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(ms),'DTEND:'+utc(Math.min(best.end,ms+1800000)),'SUMMARY:'+info,'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Star Atlas','END:VALARM','END:VEVENT','END:VCALENDAR',''];
    saveAtlasFile(new Blob([lines.join('\r\n')],{type:'text/calendar'}),date+'.ics')
      .catch(()=>{const msg=$('journalMsg');if(msg)msg.textContent=L('已取消或无法导出日历。','Calendar export cancelled or unavailable.')});
  }
  function scan(date){
    const {chart}=read(),model=chart&&H.pattern(chart.p);
    const item=$('eventType').selectedOptions[0].textContent,out=[];
    for(let i=0;i<14;i++){
      const day=T.stamp(Date.parse(date+'T12:00Z')+i*86400000).slice(0,10);
      if(day>='2100')break;
      const l=civil(day+'T12:00');
      if(l.getDayYi().includes(item)&&!l.getDayJi().includes(item)){
        const pair=l.getDayInGanZhi(),notes=[];
        if(chart){
          const clashes=[0,2].filter(j=>T.mod(T.zhi.indexOf(pair[1])-T.zhi.indexOf(chart.p[j].pair[1]))===6);
          const aligned=H.phases[model.primary]===LunarUtil.WU_XING_GAN[pair[0]];
          if(aligned)notes.push(L('日干与参考五行一致','Matching day phase'));
          clashes.forEach(j=>notes.push(j?L('冲本命日支','Day clash'):L('冲本命年支','Year clash')));
          notes.unshift(clashes.length?L('宜项与命盘有分歧','Mixed'):aligned?L('两项呼应','Aligned'):L('仅黄历匹配','Calendar match'));
        }
        out.push(row(day,[pair,l.getZhiXing()+'日',...notes].join(' · ')));
      }
    }
    $('dateMatches').innerHTML=out.join('')||note(L('没有匹配日期。','No dates found.'));
  }
  function pairs(){
    const {chart}=read(),list=[chart&&{...chart,name:L('主命盘','Main')},...advanced.context().members].filter(Boolean);
    return block(L('双人合盘 · 家庭与伴侣','Pair comparison'),list.length<2?
      note(L('先在命理排盘，再到堪舆分析住宅并添加成员。也可直接比较两位已添加成员。','Add a birth chart and household member in Home, or compare two household members.'))+btn('toHome',L('去添加成员','Add members')):
      '<div class="fieldGrid">'+[0,1].map(i=>field(L('成员 ','Person ')+(i+1),selectBox('pair'+i,list.map(v=>v.name),i))).join('')+'</div>'+
      '<div id="pairOut">'+pairResult(0,1)+'</div>');
  }
  function pairResult(i,j){
    if(i===j)return note(L('请选不同成员。','Choose different people.'));
    const {chart}=read(),list=[chart&&{...chart,name:L('主命盘','Main')},...advanced.context().members].filter(Boolean);
    const people=[list[i],list[j]],targets=people.map(v=>H.pattern(v.p).primary);
    const [a,b]=people.map(v=>v.p[2]);
    const ties=H.links([a,b,a,b]).filter(t=>t.i===0&&t.j===1);
    const common=people.map(v=>FengShui.person(v.b,v.female).gua.east);
    const same=targets[0]===targets[1];
    return people.map((v,k)=>row(esc(v.name),v.p.map(w=>w.pair).join(' ')+' · '+H.phases[targets[k]]+
      '<br>'+[0,2,9].map(role=>{const p=v.z.palaces.find(q=>q.role===role);return p.name+' '+(p.main.join(' ')||'—')}).join(' / '))).join('')+
      row(L('日柱对照','Day links'),ties.map(t=>L(t.zh,t.en)+' '+t.key).join(' · ')||'—')+
      row(L('共用空间','Shared space'),same?L('配色接近，可一起选主色，再各选一件小物。','Choose a shared base and separate accents.'):L('配色取向不同。共用区用中性色，卧室与书桌分别试色。','Use neutral shared surfaces and separate accents at bed and desk.'))+
      row(L('方位偏好','Direction'),common[0]===common[1]?FengShui.sectors.filter(g=>g.east===common[0]).map(v=>compass(v.az)).join(' · '):L('分组不同，优先满足双方采光、安静和通行需求。','Different groups. Prioritise light, quiet and access.'))+
      note(L('按日柱、命宫、夫妻宫和田宅宫并列阅读。不评判感情结局。','Compare themes, not relationship outcomes.'));
  }
  function hours(){
    const {chart:c}=read();
    if(!c)return block(L('时辰对比','Compare hours'),btn('toChart',L('先排一个参考盘','Add chart first')));
    const z=c.female?'F':'M';
    return block(L('出生时辰对比 · 当地钟表','Birth hour comparison'),
      note(c.date.slice(0,10)+L(' · 每个时辰取中点，沿用原时区及经度。子时取当日 00:00，另列 23:00。',' · Midpoints with original offset and longitude. Includes 23:00 separately.'))+
      Array.from({length:13},(_,i)=>{
        const hour=String(Math.min(i*2,23)).padStart(2,'0')+':00',b=Dwelling.birth(c.date.slice(0,11)+hour,c.offset,c.b.solar?.lon),p=T.pillars(b,c.midnight),q=T.ziwei(b.local,z,c.year,c.month);
        return row(hour,p.map(v=>v.pair).join(' ')+' · '+L('候选 ','Palette ')+H.phases[H.pattern(p).primary]+'<br>'+L('命宫 ','Life ')+T.zhi[q.soul]+' · '+(q.palaces[q.soul].main.join(' ')||'—'));
      }).join(''));
  }
  function askPage(){
    const s=studio.state();
    const brief=advanced.spaces()[s.room]+' · '+H.phases[s.target]+' · '+s.picks.map(d=>L(d.zh,d.en)).join(' / ');
    return block(L('解读助手','Reading assistant'),note(L('本机回答按关键词查找本次方案，支持配色、光线、摆件和分歧。','Local keyword lookup covers palette, light, objects and differences.'))+
      '<p class="insight">'+brief+'</p><textarea id="askLocal" maxlength="500" placeholder="'+L('为什么推荐这件摆件？','Why this item?')+'"></textarea>'+
      btn('answer',L('本机解答','Local answer'),'gold')+'<p class="verse" id="answerOut" role="status"></p>')+
      block(L('可选 · 在线 AI','Optional online AI'),note(L('需要自备支持跨域的 HTTPS 对话服务，不填写密钥。仅发送下面预览的内容。不要输入姓名、生辰、住址等隐私。','Requires your own HTTPS chat gateway with CORS. No keys here. Review the prompt and omit all personal data.'))+
      field(L('完整服务网址','Full endpoint'),'<input type="url" id="chatURL" placeholder="https://…">')+
      field(L('模型名','Model'),'<input id="modelName" maxlength="80">')+
      field(L('将发送的提示，可编辑','Editable prompt to send'),'<textarea id="promptBody" maxlength="1600">'+L('请从文化和家居实用性解读以下方案，说明局限，不预测吉凶。','Discuss cultural context and practical limitations, no predictions. ')+brief+'</textarea>')+
      btn('copyAsk',L('将上方问题加入预览','Append question'))+btn('chat',L('确认并请求 AI','Review & send'))+'<p class="verse" id="aiOut" role="status"></p>');
  }
  async function chat(){
    const out=$('aiOut');
    try{
      const u=new URL($('chatURL').value),content=$('promptBody').value,model=$('modelName').value.trim();
      if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!model||!content.trim())throw Error();
      if(!confirm(L('将模型名和以下内容发送至 ','Send model and text to ')+u.href+'\n'+model+'\n'+content))return;
      out.textContent=L('正在请求…','Requesting…');
      const res=await fetch(u.href,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'user',content}]}),signal:AbortSignal.timeout(45000)});
      if(!res.ok)throw Error();
      const text=(await res.json()).choices[0].message.content;
      if(typeof text!=='string')throw Error();
      out.textContent=text.slice(0,16000);
    }catch{out.textContent=L('请检查 HTTPS 网址、模型名和跨域权限。本机解答仍可用。','Check HTTPS endpoint, model and CORS. Local answers remain available.')}
  }
  function click(action){
    if(action==='chat'){chat();return}
    if(action==='copyAsk'){$('promptBody').value+=('\n'+$('askLocal').value);return}
    if(action==='answer'){
      const q=$('askLocal').value,s=studio.state(),d=s.picks[0];
      const msg=/光|light|window/i.test(q)?s.glare?L('可能有直射，先检查屏幕反光。','Check screen glare.'):L('早晚各检查一次实际光线，按现场情况修改设置。','Check actual light early and late.'):
        /不同|冲突|分歧|differ|conflict/i.test(q)?L('八字用于候选配色，紫微提供空间主题，方位和飞星用于补充比较。先看通道和光线，再试小件。','BaZi informs colour and Zi Wei the room theme. Prioritise access and light.'):
        /不用|不买|不购|reuse|free/i.test(q)?L(s.picks.at(-1).tip,s.picks.at(-1).placement):
        H.phases[s.target]+' · '+L(d.zh,d.en)+'\n'+L(d.tip,d.placement)+'\n'+L('依据所选空间与配色筛选。请到布局查看全部取舍。','Matched to room and palette. See Layout for details.');
      $('answerOut').textContent=msg;return;
    }
    if(action==='logTrial'){
      const v=$('trialText').value.trim();if(v)$('trialMsg').textContent=save(L('居住体验','Home trial'),v);return;
    }
    if($('dailyDate').validity.valid&&$('dailyDate').value)(action==='scanDays'?scan:eventFile)($('dailyDate').value);
  }
  return {click,boards,six,chooseLine,timing,datesPage,calendar,pairs,pairResult,hours,askPage};
}
