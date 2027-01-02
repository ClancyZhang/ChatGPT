// Local-only cultural companion. Nothing in this file submits a form or
// sends observation, birth or question data to another service.
(()=>{
  const T=Tradition,R=Readings,L=tr,root=$('culture'),dock=$('dock');
  const text=p=>L(...p),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
  const btn=(action,title,c='')=>`<button type="button" class="${c}" data-act="${action}">${title}</button>`;
  const block=(title,body,cls='')=>`<article class="${cls}"><h2>${title}</h2>${body}</article>`;
  const fold=(name,content,open=false)=>`<details ${open?'open':''}><summary>${name}</summary>${content}</details>`;
  const note=v=>`<p class="quiet">${v}</p>`;
  const row=(a,b)=>`<div class="hRow"><b>${a}</b><span>${b}</span></div>`;
  const field=(a,b)=>`<label>${a}${b}</label>`;
  const options=(list,idx)=>list.map((name,i)=>`<option value="${i}" ${+idx===i?'selected':''}>${esc(name)}</option>`).join('');
  const selectBox=(id,list,idx)=>`<select id="${id}">${options(list,idx)}</select>`;
  const ref=(url,title)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`;
  const gNames=()=>[L('东方青龙','Azure Dragon · East'),L('北方玄武','Dark Warrior · North'),L('西方白虎','White Tiger · West'),L('南方朱雀','Vermilion Bird · South')];
  const xName=i=>T.mansions[i]+'宿';
  const group=i=>gNames()[Math.floor(i/7)];
  const sign=i=>xName(i)+L('',' · '+oldFigures.find(f=>f.zh===xName(i)).name);
  const stampNow=()=>local(Date.now());
  const sections={sky:['sky','stars','photo','today','searchAll'],chart:['chart','hours','pairs','timeline'],home:['home','layout'],oracle:['oracle','timing'],mine:['mine','daily','library','assistant','settings']};
  const groupKey=key=>Object.keys(sections).find(k=>sections[k].includes(key));
  const heads=()=>({...extra.labels(),sky:L('星图','Sky'),hours:L('时辰对比','Hours'),pairs:L('双人合盘','Pairs'),daily:L('日历','Calendar'),timing:L('奇门与六壬','Time charts'),assistant:L('解读助手','Assistant'),layout:L('智能布局','Layout studio'),mine:L('我的','My profiles'),stars:L('星宿','Mansions'),home:L('风水','Feng Shui'),chart:L('命盘','Birth charts'),oracle:L('占卜','Oracle'),library:L('典籍','Library')});
  const disclaimer=()=>note(L('传统文化与自我反思体验。象征解读没有科学预测效力，不作为医疗、投资或重大决定的依据。','Cultural reflection only. These readings have no proven predictive power. Do not use them for medical, financial or major decisions.'));
  const bookKey='star-atlas.journal.v1';
  let page='sky',pane='summary',chosen=4,chart=null,cast=null,slip=null,six=[],focus=0,house=0,book=0,style=0;
  let journal=[],storageError=false;
  function readBook(){
    const raw=localStorage.getItem(bookKey);
    const list=raw===null?[]:JSON.parse(raw);
    if(!Array.isArray(list))throw Error('journal');
    const valid=list.filter(r=>typeof r?.title==='string'&&typeof r.body==='string');
    return {list:valid,damaged:valid.length!==list.length};
  }
  function refreshBook(){
    try{
      const {list,damaged}=readBook();
      journal=list;storageError=damaged;
    }catch{journal=[];storageError=true}
  }
  const unreadable=()=>L('手记无法完整读取，已暂停写入，请保留本机数据。','Journal unreadable or incomplete. Writes paused. Keep your local data.');
  async function writeBook(button,entry,index){
    const shown=journal;
    button.disabled=true;
    try{
      return await W23.exclusive('journal',()=>{
        if(button.isConnected===false)return;
        let current;
        try{current=readBook()}catch{return unreadable()}
        if(current.damaged)return unreadable();
        const list=current.list;
        if(entry)list.unshift(entry);
        else{
          // The delete button belongs to the rendered list. Never reuse its
          // index against a newer snapshot, even when titles are identical.
          if(!shown[index]||JSON.stringify(list)!==JSON.stringify(shown)){
            paint();
            return L('记录已变化，未删除。请在刷新后的列表重新选择。','Journal changed. Nothing deleted. Select again in the refreshed list.');
          }
          list.splice(index,1);
        }
        localStorage.setItem(bookKey,JSON.stringify(list));
        journal=list;storageError=false;
        return '';
      });
    }catch(e){
      return e?.message==='lock:journal'?W23.busy():L('写入失败，请检查存储权限和剩余空间。','Write failed. Check storage permissions and free space.');
    }finally{button.disabled=false}
  }
  const draft={};
  const advanced=residenceUI({L,btn,block,note,field,row,fold,selectBox,esc,ref,text,
    phaseName:i=>phaseName(i),relation:r=>relation(r),read:()=>({home,chart}),setFacing});
  const studio=createStudio({L,btn,block,row,note,fold,field,selectBox,esc,ref,read:()=>({chart,home,focus}),
    advanced,restore:restoreProfile,go:setPage,relation:r=>relation(r),roleIdea,report:allReadings});
  const plus=companion({L,btn,field,selectBox,block,fold,row,note,esc,read:()=>({chart,home}),advanced,almanac,dateField,studio});
  const extra=createExplorer({L,btn,field,selectBox,block,fold,row,note,esc,dateField,read:()=>({chart,home,journal}),go:setPage,almanac,studio,advanced,plus,clear:resetSession});
  const transient=el=>['photo','timeline','settings','searchAll','today','assistant','daily','timing','pairs'].includes(page)||el.closest?.('#modelBox,#camBox')||['sceneItem','sceneVersion','viewAngle','artSize'].includes(el.id)||el.id==='lineFocus'||el.id==='carryHome'||el.type==='password'||el.type==='file'||el.id?.startsWith('opt_')||el.closest?.('#homeTools,#profileForm,#paper')||page==='mine';
  function restoreProfile(d){
    HomeCheck.reset();
    const c=d.chart,h=d.home;
    let natal=null;
    if(c){
      const b=Dwelling.birth(c.date,c.offset,c.lon);
      natal={...c,b,p:T.pillars(b,c.midnight),z:T.ziwei(b.local,c.female?'F':'M',c.year,c.month),lights:T.luminaries(b.epoch)};
    }
    const place=h?F.analyze(h):null;
    advanced.restore(d.family);
    chart=natal;home=place;cast=slip=null;six=[];pane='summary';house=chart?.z.soul||0;focus=d.focus;style=0;
    for(const key of Object.keys(draft))delete draft[key];
    if(c)Object.assign(draft,{born:c.date.slice(0,10),hour:c.date.slice(11),offsetBirth:c.offset,sex:+c.female,town:c.town,focus,flowYear:c.year,flowMonth:c.month-1,dayRule:c.midnight||0,birthLongitude:c.lon??''});
    if(h){
      Object.assign(draft,{roomType:h.room,homeAz:h.facing,windowAz:h.windowAz,sunDay:h.date,housePeriod:h.period});
      setPlace(h.siteName,[h.latitude,h.longitude,h.offset]);
    }
  }
  function allReadings(){
    return (chart?block(L('生辰与排盘时差','Birth & offset'),note(esc(chart.town)+' · '+chart.date.replace('T',' ')+' · UTC'+(chart.offset>=0?'+':'')+chart.offset))+advanced.correction(chart.b,chart.midnight)+eightPage()+extra.compare(chart)+studio.depth(chart)+ziPage()+sevenPage():'')+
      (home?homeReport()+advanced.flyingPanel(home):'')+(cast?castPanel():'')+
      (chart||home||cast||slip?synthesis():'');
  }
  function remember(){
    for(const el of root.querySelectorAll('input,select,textarea'))if(el.id&&!transient(el))draft[el.id]=el.value;
  }
  function resetSession(auto){
    for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
    HomeCheck.reset();guest=null;
        clearLocation();
        advanced.reset();studio.reset();home=chart=cast=slip=null;six=[];focus=house=style=0;pane='summary';
        for(const key of Object.keys(draft))delete draft[key];
    if(auto){
      if(document.body.classList.contains('big'))$('expand').click();
      root.replaceChildren();setPage('settings');$('prefMsg').textContent=L('已清空空闲会话。','Idle session cleared.')}
    else {paint();window.scrollTo(0,0)}
  }
  function clearLocation(){
    // Home and sky share a site. Discard coordinates, including open-form defaults.
    for(const el of [inputs.lat,inputs.lon,inputs.zone])if(el&&typeof el==='object'&&'value' in el)el.value='';
    $('geoMsg').textContent='';
    setPlace('北京',cities['北京']);change(Date.now(),true);
  }
  function setPage(key){
    if(key!=='sky'){followSky.stop();skyTools?.travel(false)}
    Spatial.close();stopMeasurement();
    advanced.cancel();if(page!=='sky')remember();
    stopPlayback();page=key;
    dock.classList.toggle('eastMode',key!=='sky');
    for(const b of dock.querySelectorAll('[data-page]'))b.setAttribute('aria-current',groupKey(key)===b.dataset.page?'page':'false');
    $('atlasMain').hidden=key!=='sky';root.hidden=key==='sky';
    if(key!=='sky'&&follow)change(Date.now(),true);
    if(key==='sky'){
      root.replaceChildren();
      if(follow)change(Date.now(),true);else render();
      queueDraw();
    }else paint();
    window.scrollTo(0,0);
  }
  function paint(){
    if(page==='library'||page==='timeline')refreshBook();
    Spatial.close();stopMeasurement();
    const top=`<div class="hIntro"><div><small>${L('星野  /  观天知古','STAR ATLAS  /  HERITAGE')}</small><h1>${heads()[page]}</h1></div><i aria-hidden="true">${{photo:'影',today:'今',timeline:'序',settings:'设',searchAll:'寻',daily:'历',hours:'时',timing:'局',pairs:'合',assistant:'问',layout:'居',mine:'录',stars:'宿',home:'宅',chart:'命',oracle:'易',library:'藏'}[page]}</i></div>`;
    const stale=home&&(home.latitude!==lat||home.longitude!==lon||home.offset!==zone);
    const menu='<nav class="pathBar">'+sections[groupKey(page)].map(k=>btn('route:'+k,k==='mine'?L('档案','Profiles'):heads()[k],k===page?'on':'')).join('')+'</nav>';
    root.innerHTML=menu+top+(['layout','mine','chart'].includes(page)&&stale?'<div class="insight">'+L('观测地点已变，住宅结果仍使用 ','Observation site changed. Home still uses ')+esc(cityName(home.siteName))+btn('toHome',L('重新分析','Recalculate'))+'</div>':'')+({...extra.pages,hours:plus.hours,pairs:plus.pairs,assistant:plus.askPage,timing:plus.timing,daily:plus.datesPage,layout:studio.layout,mine:studio.mine,stars:starPage,home:homePage,chart:chartPage,oracle:oraclePage,library:libraryPage}[page])()+'<div id="journalMsg" role="status"></div>';
    for(const el of root.querySelectorAll('input,select,textarea'))if(!transient(el)&&Object.hasOwn(draft,el.id))el.value=draft[el.id];
    if(page==='home'){HomeCheck.mount(home,setFacing);if(home)advanced.mount()}
    if(page==='mine')studio.list();
    if(page==='layout')studio.mount();
  }
  function showResult(){
    remember();paint();
    $('readingStart')?.scrollIntoView({block:'start'});
  }
  function toggleSky(on,key=''){
    dual=$('dual').checked=false;eastern=on;highlight=key;$('oriental').checked=on;
    if(on){$('labels').checked=true;$('lines').checked=true}
    if(!$('options').hidden)$('layersBtn').click();
    setPage('sky');
  }
  function records(){
    return note(L('手记仅存在本机，不含在加密备份中。清除网站数据会删除手记。','These local notes are outside encrypted backups. Clearing site data removes them.'))+
      W23.coordinationNote()+(storageError?note(unreadable()):'')+
      (journal.length?btn('exportNotes',L('导出可读手记（明文）','Export readable notes (plain text)'))+
        journal.map((r,i)=>fold(esc(r.title),`<p class="verse">${esc(r.body)}</p>${storageError?'':btn('remove:'+i,L('删除此条','Delete entry'))}`)).join(''):storageError?'':note(L('暂无记录。','No notes yet.')));
  }
  async function save(button,title,body){
    const error=await writeBook(button,{title:stampNow().replace('T',' ')+' · '+title,body});
    if(error===undefined)return;
    return {ok:!error,message:error||L('已保存到「典籍 · 本机记录」。','Saved to Library on this device.')};
  }
  function observation(){
    return block(L('观星手记','Observation log'),note(esc(cityName(site))+' · '+local().replace('T',' ')+' '+zoneName())+
      `<textarea id="skyNote" maxlength="1500" placeholder="${L('今晚看见了什么？','What did you see?')}"></textarea>`+btn('observe',L('保存手记到本机','Save note locally')));
  }
  const walls=['紫微垣','太微垣','天市垣','北斗'];
  const wallIdeas=()=>[
    L('环绕北天极附近，古人把这里想象成天上的宫城。象征秩序，也提醒人留意谁居于中心。','The imperial precinct surrounds the northern pole. Notice what holds a system together.'),
    L('左右垣如朝廷的两道长墙。可以借它想想谁能参与讨论，谁还没被听见。','Two walls outline a celestial court. Whose voice is missing?'),
    L('古人将人间的市集投映到天上。市集让交换发生，也依赖彼此信任。','A market in the sky suggests exchange built on trust.'),
    L('天枢、天璇、天玑、天权组成斗身，玉衡、开阳、摇光组成斗柄。沿天璇向天枢延伸约五倍可找北极星。','The first four stars form the bowl. Follow Merak through Dubhe about five times their separation to find Polaris.')
  ];
  const keys=()=>[...T.mansions].map((x,i)=>xName(i)).concat(walls);
  function starPage(){
    const key=keys()[chosen],isX=chosen<28;
    const star=isX?T.reference[chosen]:catalog.find(s=>s.id===[11767,57632,84345,54061][chosen-28]);
    const f=oldFigures.find(f=>f.zh===key);
    const picture=oldFigures.filter(f=>f.zh===key||f.zh.replace(/[左右]垣$/,'垣')===key);
    const caption=isX?group(chosen):L('三垣与北斗','Enclosures & Dipper');
    const viz=motif(picture);
    const pick=(i)=>btn('choose:'+i,keys()[i],chosen===i?'on':'');
    const skyButton=btn('ancient',L('在中国星图中高亮','Highlight on Chinese sky'),'gold')+btn('modern',L('现代星图','Modern sky'));
    const pos=star?`<p>${L('导览星','Guide star')} · ${esc(traditionalNames[star.id]||star.name)} · HIP ${star.id} <br>${compass(star.az)} ${star.az.toFixed(1)}° · ${L('高度','Alt')} ${star.alt.toFixed(1)}° ${star.alt<0?L(' · 地平线下',' · Below horizon'):''}</p>`:'';
    return block(caption,`<div class="emblem">${viz}<div><h1>${key}</h1><small>${f?.name!==key&&f?esc(f.name):'✦ '+(isX?String(chosen+1).padStart(2,'0'):L('天区','Sky region'))}</small></div></div>`+
      `<p>${isX?text(R.xiu[chosen]):wallIdeas()[chosen-28]}</p>`+pos+(isX?HeritageSky.about(chosen):'')+
      note(esc(cityName(site))+' · '+local().replace('T',' ')+L(' · 星形为连线示意',' · Schematic figure'))+
      `<div class="actions">${skyButton}${star?btn('track',L('体感 / AR 寻星','Motion / AR')):''}</div>`,'hero')+
      block(L('三垣与北斗','Three Enclosures & Dipper'),'<div class="choices">'+walls.map((_,i)=>pick(28+i)).join('')+'</div>')+
      block(L('四象 · 二十八宿','Four symbols · 28 mansions'),gNames().map((n,i)=>`<h3>${n}</h3><div class="seven">${Array.from({length:7},(_,j)=>pick(i*7+j)).join('')}</div>`).join('')+
      note(L('中国星图收录 312 组星官。图层切换会同步到体感与 AR。导览星用于指路，星宿寓意为文化联想。','312 figures are shared by the chart and finder. Guide stars are landmarks. Meanings are reflective prompts.')))+extra.skyNotes(star)+observation();
  }
  function motif(figs){
    const pts=figs.flatMap(f=>f.paths.flat());
    const sum=pts.reduce((a,v)=>a.map((x,i)=>x+v[i]),[0,0,0]),len=Math.hypot(...sum);
    const a=Math.atan2(sum[1],sum[0]),b=Math.asin(sum[2]/len);
    const project=([x,y,z])=>[Math.sin(a)*x-Math.cos(a)*y,Math.sin(b)*(Math.cos(a)*x+Math.sin(a)*y)-Math.cos(b)*z];
    const scale=54/Math.max(.01,...pts.map(p=>Math.hypot(...project(p))));
    const point=p=>project(p).map(x=>(x*scale).toFixed(1));
    return `<svg viewBox="-70 -70 140 140" aria-hidden="true"><g fill="none" stroke="#bb9f665e" stroke-width=".6"><circle r="64"/><circle r="48" stroke-dasharray="1 3"/><path d="M-70 0H70M0 -70V70"/></g>${figs.map(f=>f.paths.map(path=>`<polyline points="${path.map(point).join(' ')}" stroke="#cba879" stroke-width=".8" fill="none"/>`).join('')).join('')}${pts.map(p=>{const [x,y]=point(p);return `<circle cx="${x}" cy="${y}" r="2.1" fill="#ffe6b8"/>`}).join('')}</svg>`;
  }


  const focusBox=()=>field(L('解读主题','Reading focus'),selectBox('focus',R.focus.map(text),focus));
  const phases='木火土金水',colors=['#84ceaf','#f0937e','#e9bd72','#d8dfea','#8ebcfb'];
  const phaseName=i=>L(phases[i],['Wood','Fire','Earth','Metal','Water'][i]);
  function theme(wx){
    const i=phases.indexOf(wx);
    return L(['生发与尝试，给想法一次小规模试验','表达与热情，把想法讲给具体的人听','承接与稳定，先把日常流程理顺','界限与取舍，为新任务腾出空间','流动与观察，先听再作回应'][i],
      ['growth through trials','expression and sharing','stability through routine','boundaries and priorities','listening and adaptation'][i]);
  }
  const relation=r=>{
    const k=['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印','日主'].indexOf(r);
    return L(['独立与同伴','协作与竞争','创造与滋养','表达与质疑','灵活调配','稳定积累','应变与压力','秩序与承诺','探索与独学','学习与支持','自我参照'][k],
      ['Peers','Cooperation','Creativity','Expression','Flexibility','Stewardship','Pressure','Commitment','Exploration','Support','Day master'][k]);
  };
  function chartPage(){
    const now=T.lunar(Date.parse(stampNow()+'Z'));
    const input=`<form id="birthForm" autocomplete="off">${extra.birthUI()}<div class="fieldGrid">
    ${field(L('出生日期 · 公历','Birth date · Gregorian'),'<input type="date" min="1901-01-01" max="2099-12-31" required id="born">')}
    ${field(L('当地出生时间','Local birth time'),'<input type="time" id="hour" required>')}
    ${field(L('出生地 · 可选备注','Birthplace · optional'),'<input id="town" maxlength="60">')}
    ${field(L('出生时 UTC 时差','UTC offset at birth'),`<input id="offsetBirth" type="number" step="any" min="-12" max="14" required value="${zone}">`)}
    ${field(L('传统排盘 · 大限顺逆','Decade direction'),selectBox('sex',[L('男 · 阳顺阴逆','Male'),L('女 · 阴顺阳逆','Female')],0))}
    ${focusBox()}
    ${advanced.longitude('birthLongitude')}
    ${field(L('流年 · 农历年份','Lunar reference year'),`<input id="flowYear" type="number" min="1901" max="2200" value="${now.getYear()}" required>`)}
    ${field(L('流月 · 农历月份','Lunar month'),selectBox('flowMonth',Array.from({length:12},(_,i)=>i+1+L(' 月','')),Math.abs(now.getMonth())-1))}
    </div>${advanced.solarHint()}${note(L('中国大陆通常填 +8。请按出生时当地夏令时核对。出生资料仅在本页计算，默认不保存。','Use the offset in effect at birth, including daylight saving. Inputs stay on this page.'))}
    <p id="birthError" role="alert"></p><button class="gold" type="submit">${L('排盘与综合解读','Calculate & read')}</button>${chart?btn('forget',L('清除本次资料','Clear session')):''}</form>`;
    const result=chart?`<div id="readingStart"><div class="subtabs">${['summary','eight','purple','seven'].map((k,i)=>btn('pane:'+k,L(['综合解读','八字','紫微斗数','七政四余'][i],['Synthesis','BaZi','Zi Wei','Luminaries'][i]),pane===k?'on':'')).join('')}</div>${note(esc(chart.town)+' '+chart.date.replace('T',' ')+' · UTC'+(chart.offset>=0?'+':'')+chart.offset+' · '+chart.b.local.toString()+' '+chart.b.local.getTimeZhi()+'时')}
    <div id="report">${advanced.correction(chart.b,chart.midnight)}${({summary:synthesis,eight:()=>eightPage()+extra.compare(chart)+studio.depth(chart),purple:ziPage,seven:sevenPage}[pane])()}</div>
    ${btn('saveReport',L('保存本页解读到本机','Save reading locally'))}${btn('mine',L('档案与 PDF','Profiles & PDF'))}</div>`:'';
    return (chart?btn('birthPoster',L('生成出生星空海报','Make a birth sky poster'),'gold'):'')+block(L('生辰 · 四柱与星盘','Birth details'),chart?fold(L('修改出生资料与流年','Edit birth & reference dates'),input):input,'hero')+result+disclaimer();
  }
  function eightPage(){
    const {p,b}=chart;
    const labels=L(['年柱','月柱','日柱','时柱'],['Year','Month','Day','Hour']);
    const cards=p.map((v,i)=>`<div><small>${labels[i]}</small><strong>${v.pair[0]}<br>${v.pair[1]}</strong>${v.wx}<br>${v.relation}</div>`).join('');
    const all=p.map(v=>v.wx).join('');
    const counts=[...phases].map(x=>all.split(x).length-1);
    const bars=counts.map((n,i)=>`<div class="bar"><b>${phaseName(i)}</b><div><i style="width:${n*12.5}%;background:${colors[i]}"></i></div>${n}</div>`).join('');
    const explain=p.map((v,i)=>row(labels[i]+' · '+v.pair,`${v.relation} · ${relation(v.relation)}<br>${v.sound} · ${v.hidden.map(([g,t])=>g+'('+t+')').join(' ')}`)).join('');
    const prev=b.china.getPrevJie(false),next=b.china.getNextJie(false);
    return block(L('八字 · 四柱','BaZi · Four pillars'),`<div class="pillars">${cards}</div><p>${dayIdea()}。</p>`)+
      block(L('五行分布','Five phases'),bars+note(L('仅计四柱八个字各自的五行。数量不代表旺衰，也不据此判断喜忌。','Counts for eight visible characters only. Counts do not determine strength.')))+
      block(L('十神 · 纳音 · 藏干','Relations · Na Yin · Hidden stems'),explain+note(L('年以立春、月以交节瞬间分界，节气时刻以北京时间列出。日时按所选钟表时或真太阳时，日界以所选规则为准。','Year changes at Li Chun and months at solar boundaries. Boundaries below use UTC+8. Selected day boundary in civil or solar time.'))+[prev,next].map(j=>row(j.getName(),j.getSolar().toYmdHms())).join(''));
  }
  function dayIdea(){
    const v=chart.p[2];
    return L('日主为'+v.pair[0]+v.wx[0]+'，可从这一面理解自己：'+theme(v.wx[0]),'Day master '+v.pair[0]+' · '+phaseName(phases.indexOf(v.wx[0]))+' suggests '+theme(v.wx[0]));
  }
  const changes=arr=>arr.map((s,i)=>s+'化'+'禄权科忌'[i]).join(' · ');
  function placement(p){
    const z=chart.z;
    return [...p.main,...p.minor].map(s=>s+(z.changes.includes(s)?'·'+ '禄权科忌'[z.changes.indexOf(s)]:'')).join(' ')||L('空宫','Empty');
  }
  function roleIdea(p){
    const main=p.main.length?p.main:chart.z.palaces[(p.index+6)%12].main;
    return text(R.palace[p.role])+' · '+(p.main.length?'':L('本宫无主星，参考对宫 ','Opposite house · '))+
      main.map(s=>s+' — '+text(R.major[T.major.indexOf(s)])).join(' / ');
  }
  function helpers(p){
    return p.minor.map(s=>{const entry=R.helpers.find(v=>v[0]===s);return row(s,L(entry[1],entry[2]))}).join('');
  }
  function ziPage(){
    const {z,year,month}=chart,p=z.palaces[house];
    const squares=[5,6,7,8,4,9,3,10,2,1,0,11].map(i=>{
      const q=z.palaces[i];
      return btn('house:'+i,`<b>${q.name}${i===z.body?'·身':''}</b><small>${q.pair}</small><span>${q.main.join(' ')||'—'}</span><small>${q.start}–${q.start+9}</small>`,i===house?'on':'');
    }).join('');
    const centre=`<div class="centre">${L('命','Life ')} ${T.zhi[z.soul]} · ${L('身','Body ')} ${T.zhi[z.body]}<strong>${z.element}${z.bureau}局</strong>${z.age} ${L('虚岁','lunar age')}</div>`;
    const fy=z.palaces[z.annual],fm=z.palaces[z.monthly];
    return block(L('紫微斗数 · 十二宫','Zi Wei · Twelve houses'),`<div class="palaces">${centre}${squares}</div>`+note(L('点选宫格查看主辅星和解读。底部数字为大限虚岁。','Select a house. Numbers show ten-year age ranges.'))+
      `<div class="insight"><b>${p.name} · ${p.pair}</b><p>${placement(p)}</p>${roleIdea(p)}${helpers(p)}${extra.housePrompt(z,p)}</div>`)+
      block(L('三方四正与宫干飞化','Linked palaces & flying changes'),
        [0,4,8,6].map((k,i)=>{const q=z.palaces[(house+k)%12];return row(L(['本宫','三合','三合','对宫'][i],['Here','Trine','Trine','Opposite'][i])+' · '+q.name,placement(q))}).join('')+
        T.transformations[T.gan.indexOf(p.pair[0])].map((name,i)=>{
          const dest=z.palaces.find(v=>v.main.includes(name)||v.minor.includes(name));
          return row(p.name+' · '+p.pair[0],name+'化'+'禄权科忌'[i]+' → '+(dest?.name||'—'));
        }).join('')+note(L('从当前宫位读同一地支三合组及对宫。飞化使用本宫天干与本站四化表。','Read the trine and opposite. Flying changes use the selected palace stem.')))+
      block(L('行限 · 四化','Cycles & transformations'),row(L('生年','Natal'),changes(z.changes))+row(L('大限','Decade'),z.decade?z.decade.name+' '+z.decade.start+'–'+(z.decade.start+9):L('盘外','Outside ranges'))+
      row(year+L(' 流年',' Year'),fy.pair[1]+' · '+fy.name+'<br>'+changes(z.annualChanges))+
      row(month+L(' 月',' Month'),fm.pair[1]+' · '+fm.name+'<br>'+changes(z.monthlyChanges))+
      `<p>${L('本月可关注','Monthly reflection')} · ${roleIdea(fm)}</p>`+
      note(L('禄看资源，权看责任，科看表达，忌看反复牵挂。采用农历年界、闰月同月、零点换日、南派四化。流年取太岁，流月以斗君起正月。','Lu, Quan, Ke and Ji suggest resources, responsibility, visibility and friction. Lunar year, repeated leap month, midnight rollover, southern transformations and Dou Jun monthly progression.')))+
      block(L('十二宫分读','All houses'),z.palaces.slice().sort((a,b)=>a.role-b.role).map(q=>fold(q.name+' · '+q.pair,`<p>${placement(q)}</p>${roleIdea(q)}`)).join(''));
  }
  function lightsPanel(list){
    return block(L('七政四余 · 十一曜','Seven luminaries & four points'),list.map((v,i)=>fold(text(R.bodies[i])+' · '+v.lon.toFixed(2)+'° · '+xName(v.index),
      `<p>${sign(v.index)} +${v.deg.toFixed(2)}° · ${group(v.index)}</p><p>${text(R.light[i])}。${text(R.xiu[v.index])}</p>`,i===1)).join('')+note(L('度数为地心黄经，入宿按二十八距星的当日赤经差。罗睺取平升交点，计都相反，月孛取平远地点。紫气用约 28 年象征周期推演，不是观测天体。','Geocentric longitude. Mansion offsets use equatorial reference stars. The nodes and apogee are mean positions. Purple Qi is a symbolic 28-year cycle, not an observed body.')));
  }
  function sevenPage(){return lightsPanel(chart.lights)}
  const F=FengShui;
  let home=null,measuring=false;
  const rooms=()=>L(['客厅','卧室','书房','玄关'],['Living room','Bedroom','Study','Entrance']);
  const guaName=g=>g.name+' · '+compass(g.az)+' · '+phaseName(phases.indexOf(g.element));
  const groupName=(g,personal)=>g.east?L(personal?'东四命':'东四宅','East group'):L(personal?'西四命':'西四宅','West group');
  const facingName=(s,f)=>L('坐'+s.mountain+'向'+f.mountain,'Back '+s.mountain+' / Front '+f.mountain);
  const degText=v=>+(v.toFixed(1))+'°';
  function dial(value){
    const ok=value!==''&&Number.isFinite(+value)&&+value>=0&&+value<=360;
    const facing=ok?F.bearing(+value):null,seat=ok?F.bearing((+value+180)%360):null;
    const label=(angle,r,title,size,fill)=>{
      const a=angle*rad;
      return `<text x="${r*Math.sin(a)}" y="${4-r*Math.cos(a)}" font-size="${size}" fill="${fill}">${title}</text>`;
    };
    const stroke=(a,r1,r2,c,w)=>`<path transform="rotate(${a})" d="M0 -${r1}V-${r2}" stroke="${c}" stroke-width="${w}"/>`;
    const ticks=Array.from({length:72},(_,i)=>stroke(i*5,i%3?139:134,142,i%3?'#4e647d':'#dbb779',1)).join('');
    const mountains=[...F.mountains].map((m,i)=>{
      const color=m===facing?.mountain?'#ffdc8b':m===seat?.mountain?'#83e2d3':'#adc1d9';
      return stroke(i*15+7.5,i%3===1?72:103,133,'#496078',.65)+label(i*15,118,m,15,color);
    }).join('');
    const inner=F.sectors.map(g=>label(g.az,87,g.name,16,colors[phases.indexOf(g.element)])+
      label(g.az,155,compass(g.az),12,'#dfc498')).join('');
    const needle=ok?`<g transform="rotate(${facing.az})"><path d="M0 -140L-7 -99H7Z" fill="#ffd58a"/><path d="M0 140L-6 99H6Z" fill="#74c8bc"/>${stroke(0,45,105,'#ffd58a',2)}${stroke(180,45,105,'#74c8bc',2)}</g>`:'';
    return `<svg viewBox="-168 -168 336 336" aria-hidden="true" text-anchor="middle"><circle r="143" fill="#091729" stroke="#8b795e"/><g fill="none" stroke="#455b70"><circle r="133"/><circle r="103"/><circle r="72"/><circle r="45" stroke-dasharray="2 4"/></g>${needle}${ticks}${mountains}${inner}${label(0,0,ok?degText(facing.az):'☯',ok?20:36,'#ffe4ad')}</svg>
      <b>${ok?facingName(seat,facing)+' · '+compass(facing.az):L('点选方位或输入度数','Select a bearing below')}</b>`;
  }
  function homePage(){
    const degree=(id,required)=>`<input id="${id}" type="number" inputmode="decimal" min="0" max="360" step="0.1" placeholder="${required?'0–360':L('同宅向','Same')}" ${required?'required':''}>`;
    const form=`<form id="homeForm" autocomplete="off">
      ${home&&(home.latitude!==lat||home.longitude!==lon)?'<label class="consent"><input id="carryHome" type="checkbox">'+L('同一住宅 · 沿用原户型、成员和布局','Same home · reuse plan, people and layout')+'</label>':''}
      <div class="actions"><b>${esc(cityName(site))} · ${zoneName()}</b>${btn('homePlace',L('定位 / 换城市','Location'))}</div>
      ${note(L('确认住宅所在城市。这里与星图共用地点，生辰时区另填。','Choose the home location shared with Sky. Birth offset is independent.'))}
      <div class="homeGrid"><div id="luopan">${dial(draft.homeAz??'')}</div><div>
      <div class="choices">${F.sectors.map(g=>btn('turn:'+g.az,compass(g.az))).join('')}</div>
      ${note(L('从屋内面向住宅正面，正北为 0°，顺时针量。金色指向，青色指坐。','Face out from the front of the home. Measure clockwise from true north. Gold marks front, jade marks back.'))}
      <div class="fieldGrid">${field(L('住宅朝向 °','Facing °'),degree('homeAz',true))}${field(L('窗户朝向 ° · 选填','Window ° · optional'),degree('windowAz',false))}</div>
      ${btn('measure',L('手机测宅向','Measure facing'))}${btn('roomAR',L('AR 实景罗盘','AR compass'))}<span id="sensorNote" role="status"></span><div id="headingReview"></div>
      ${note(L('平放手机，屏幕上沿朝外。磁偏角、金属和磁吸壳可能影响读数，请复核真北。','Hold flat with the top of the screen pointing out. Magnetic north and nearby metal may shift the result. Check true north.'))}
      </div></div>
      <div class="fieldGrid">${field(L('关注空间','Room'),selectBox('roomType',rooms(),0))}
      ${field(L('日照与飞星日期','Sun & star date'),`<input id="sunDay" type="date" required min="1901-01-01" max="2099-12-31" value="${stampNow().slice(0,10)}">`)}
      </div>${advanced.periods()}
      ${note(L('不确定宅运可留空。分析后可查看飞星、标注户型、添加家庭成员或查询地形。','Leave the period unknown if unsure. Calculate to open flying stars, floor plans, household and terrain tools.'))}
      <button class="gold" type="submit">${L(home?'更新风水合参':'分析坐向与日照',home?'Update reading':'Read home & sunlight')}</button>
      ${home?btn('dropHome',L('移除住宅与成员','Clear home & members')):''}</form>`;
    const result=home?`<div id="readingStart">${note(L('以下为上次计算结果，修改输入后请点「更新风水合参」。','Last calculated reading. Update after editing inputs.'))}<div class="actions">${btn('jumpFlight',L('查看飞星','Flying stars'))}${btn('jumpTools',L('户型 · 家人 · 地形','Plan · People · Map'))}</div>
      ${btn('layout',L('查看智能布局','Open layout studio'),'gold')}${btn('mine',L('档案与导出','Profiles & PDF'))}${advanced.panel(home)}
      <div id="lightStudy"></div><div id="report">${homeReport()}<div id="flying">${advanced.flyingPanel(home)}</div><div id="extras"></div></div>${btn('saveReport',L('保存本页解读到本机','Save reading locally'))}${btn('mine',L('档案与 PDF','Profiles & PDF'))}</div>`:'';
    return block(L('住宅罗盘 · 二十四山','Home compass · 24 mountains'),form,'hero')+result+
      (chart?btn('toChart',L('查看命盘合参','View chart synthesis')):btn('toChart',L('补充生辰合参','Add birth chart')))+
      fold(L('推算方式与限制','Method & limitations'),note(L('按坐山定宅卦，按立春年排命卦，五黄男寄坤、女寄艮。八字取日干与向方卦的五行关系，紫微取田宅宫及空间相关宫位。组合提示为本站编写，流派有别，不据此断吉凶。','House trigram uses the back. Personal trigram uses the solar year at Li Chun, with five assigned to Kun for men or Gen for women. Day stem and facing phases are compared alongside Zi Wei houses. Reflections are editorial, not forecasts.')))+disclaimer();
  }
  function stopMeasurement(){
    if(!measuring)return;
    measuring=false;orientationFeed.stop(onHeading);
    const label=$('sensorNote');
    if(label)label.textContent='';
  }
  function onHeading(sample){
    if(!measuring)return;
    const frame=orientationFeed.frame();
    Spatial.close();stopMeasurement();
    if(!sample||sample.source==='relative'||!frame){
      $('sensorNote').textContent=L('无绝对方向，请手填。','No absolute heading. Enter manually.');return;
    }
    if(frame.forward[2]>-.94){
      $('sensorNote').textContent=L('请屏幕朝上平放后重测。','Lay flat, screen up, and retry.');return;
    }
    setFacing(Math.round(Pointing.heading(frame)*10)/10%360);
    HomeCheck.add(+$("homeAz").value);
    $('sensorNote').textContent=L('已填入设备读数，请核对。','Device reading added. Please check.');
  }
  function setFacing(value){
    Spatial.close();stopMeasurement();$('homeAz').value=value;
    $('luopan').innerHTML=dial(value);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMeasurement()});
  window.addEventListener('pagehide',stopMeasurement);
  function homeFacts(){
    const {seat,face,room,sun,date,siteName,offset,windowAz}=home;
    const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
    const periods=sun.windows.map(([a,b])=>clock(a)+'–'+clock(b)).join(' / ')||L('无直射时段','No direct sun');
    const location=esc(cityName(siteName))+' · UTC'+(offset<0?'':'+')+offset;
    const direction=facingName(seat,face)+' · '+compass(face.az)+' '+degText(face.az);
    const front=face.gua.element,place=rooms()[room];
    const daylight=location+' · '+date+'<br>'+place+L('窗向 ',' window ')+compass(windowAz)+' '+degText(windowAz)+' · '+periods;
    const late=sun.windows.some(([a,b])=>a<1080&&b>900),early=sun.windows.some(([a,b])=>a<540&&b>360);
    const test=!sun.minutes?L('选白天两个时段，比较靠窗和室内的亮度。','Compare brightness near the window and farther inside twice during the day.'):
      L([late?'下午三点后观察沙发上是否刺眼，试试薄帘。':'在有阳光的时段比较两个座位的亮度。',
        early?'起床前后观察晨光是否照到枕边，试着调节窗帘。':'观察光线最强时床边的位置，比较拉帘前后。',
        '在直射时段把屏幕转到与窗面垂直，比较反光。',
        '在有光时从门口走进室内，看看明暗过渡是否舒服。'][room],
        [late?'After 3 pm, check sofa glare with and without a sheer curtain.':'Compare two seats during a sunlit period.',
        early?'Check for early sun on the pillow and try adjusting the curtain.':'Compare bedside light with the curtains open and closed.',
        'During direct sun, try placing the screen perpendicular to the window and compare glare.',
        'During direct sun, walk in and check the transition from light to shade.'][room]);
    let profile='',advice=test,summary='';
    if(chart){
      const person=F.person(chart.b,chart.female),day=chart.p[2],dm=day.wx[0],k=F.interaction(dm,front);
      const pairing=person.gua.east===seat.gua.east?L('同组','Same group'):L('分属两组','Different groups');
      const compare=L(['同气','日主生向方','日主克向方','向方克日主','向方生日主'][k],
        ['Same phase','Day feeds facing','Day regulates facing','Facing regulates day','Facing feeds day'][k]);
      const exercise=L(['保留一处习惯的布置作为对照','把最常用的东西放在顺手之处','只改变一件摆设','先移开一个造成干扰的物件','给休息或准备留一块空白'][k],
        ['Keep one familiar arrangement for comparison','Keep frequently used items within reach','Change just one item','Remove one distraction first','Leave space for rest or preparation'][k]);
      const palace=role=>chart.z.palaces.find(p=>p.role===role);
      const property=palace(9),other=palace([7,10,8,6][room]);
      const main=other.main[0]||chart.z.palaces[(other.index+6)%12].main[0];
      const task=L(['与家人一起比较两种座位安排','记录睡前和醒来时的感受','比较两次专注工作的体验','留意每天进出时的动线'][room],
        ['Compare two seating layouts with others','Note how the room feels at bedtime and on waking','Compare two focused work sessions','Notice the path you take in and out'][room]);
      summary=day.pair[0]+phaseName(phases.indexOf(dm))+' · '+compare+' · '+other.name+' / '+main;
      profile=row(L('八宅命卦','Personal Kua'),person.year+' · '+guaName(person.gua)+' · '+groupName(person.gua,true)+'<br>'+pairing+L('，仅表示命卦与宅卦的分类。',' · personal and house grouping only.'))+
        row(L('日主与宅向','Day & facing'),day.pair[0]+phaseName(phases.indexOf(dm))+' × '+guaName(face.gua)+' · '+compare)+
        row(L('紫微田宅宫','Property'),roleIdea(property))+row(place+' · '+other.name,roleIdea(other));
      advice=L('借「'+compare+'」的意象，'+exercise+'。'+test+'再结合'+other.name+'的'+main+'，'+task+'。',
        compare+'. '+exercise+'. '+test+' '+task+' with '+main+' in mind.');
    }
    return {direction,daylight,profile,advice,summary};
  }
  function homeReport(){
    const {seat,face,sun}=home,{direction,daylight,profile,advice}=homeFacts();
    const chartBar=`<div class="sunBar" aria-hidden="true">${sun.slots.map(s=>'<i class="bin'+s+'"></i>').join('')}</div><div class="sunScale" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>`;
    const changed=home.latitude!==lat||home.longitude!==lon||home.offset!==zone;
    return block(direction,(changed?note(L('地点已切换，下方仍是上次结果。请重新计算以应用新地点。','Location changed. Update to use the new site.')):'')+
      row(L('坐山 · 宅卦','Back · House'),degText(seat.az)+' · '+guaName(seat.gua)+' · '+groupName(seat.gua,false))+
      row(L('向方','Facing'),guaName(face.gua))+
      (face.boundary?note(L('接近两山分界，偏差 1° 就可能换山，请多测几次。','Near a boundary. A one-degree shift can change the mountain. Repeat the measurement.')):''))+
      block(L('窗外日照 · 估算','Potential direct sun'),'<p>'+daylight+'</p>'+chartBar+
        note(L('金色表示太阳在窗前，蓝色表示白昼其余时段。按当地时间每 10 分钟估算，假设垂直窗面、无遮挡。未计天气、地形、楼栋或挑檐。','Gold marks sun in front of the window, blue the rest of daylight. Sampled every 10 minutes in local time for an unobstructed vertical window. Weather, terrain, buildings and overhangs excluded.')))+
      block(L(chart?'风水 · 八字与紫微合参':'空间观察',chart?'Feng Shui · BaZi & Zi Wei':'Room notes'),profile+`<div class="insight">${advice}</div>`+
        (chart?'':note(L('排盘后，这里会加入命卦、八字日主和紫微田宅宫。','Add a birth chart for personal Kua, BaZi and Zi Wei.'))));
  }

  function synthesis(){
    const name=text(R.focus[focus]);
    const elements=[];
    if(chart){
      const {p,z,lights}=chart,moon=lights[1],sector=z.palaces.find(q=>q.role===[0,8,2,4,9][focus]);
      elements.push(row(L('八字','BaZi'),dayIdea()+L('。月干十神为',' · Month relation ')+p[1].relation+' · '+relation(p[1].relation)));
      elements.push(row(L('紫微','Zi Wei'),sector.name+' · '+roleIdea(sector)));
      elements.push(row(L('七政','Luminaries'),L('出生月亮在 ','Natal Moon in ')+sign(moon.index)+' · '+text(R.xiu[moon.index])));
      const counterpart=lights[[0,5,3,6,2][focus]];
      elements.push(row(text(R.bodies[lights.indexOf(counterpart)]),text(R.light[lights.indexOf(counterpart)])+' · '+text(R.xiu[counterpart.index])));
    }
    if(chart){
      const {z,year,month}=chart;
      const m=z.palaces[z.monthly],a=z.palaces[z.annual];
      elements.push(row(year+' · '+month+L(' 月',' lunar'),L('流年落','Year · ')+a.name+' · '+text(R.palace[a.role])+L('。流月落',' / Month · ')+m.name+' · '+text(R.palace[m.role])));
    }
    if(home){
      const h=homeFacts();
      elements.push(row(L('风水','Feng Shui'),h.direction+'<br>'+h.daylight+(h.summary?'<br>'+h.summary:'')+'<br>'+h.advice));
    }
    if(cast)elements.push(row(L('易卦','Changes'),classicChanges[cast.original][1]+' · '+text(R.hex[cast.original])+(cast.moves.length?' → '+classicChanges[cast.changed][1]+' · '+text(R.hex[cast.changed]):'')));
    if(slip)elements.push(row(L('星签','Star slip'),sign(slip.i)+' · '+text(R.xiu[slip.i])));
    let joined='';
    if(chart&&cast){
      const month=chart.p[1],line=cast.moves.length?cast.changed:cast.original;
      joined=L('将月干的「'+relation(month.relation)+'」当作手段，再用「'+classicChanges[line][1]+'」检查做法。'+text(R.hex[line]),
        'Use '+relation(month.relation).toLowerCase()+' as a tool. Check it against '+classicChanges[line][1]+'. '+text(R.hex[line]));
    }
    if(chart&&!cast){
      const {z,p,lights}=chart;
      const role=z.palaces.find(x=>x.role===[0,8,2,4,9][focus]);
      const signal=role.main[0]||z.palaces[(role.index+6)%12].main[0];
      joined=L('可以把「'+relation(p[1].relation)+'」和'+signal+'的象征放在一起看。面对'+text(R.palace[role.role])+'，试用'+sign(lights[1].index)+'的意象提问：我能从哪件小事开始？',
        'Consider '+relation(p[1].relation).toLowerCase()+' alongside '+signal+' in the context of '+text(R.palace[role.role]).toLowerCase()+'. What first step fits the image of '+sign(lights[1].index)+'?');
    }
    const hint=L('合参根据当前主题与已生成的结果组合，不解析自由输入的问题。','Synthesis combines the selected theme and current readings. Question text is a private note, not analyzed.');
    return block(name+' · '+L('合参','Synthesis'),(cast?.question?`<p>${esc(cast.question)}</p>`:'')+('<div class="proOnly">'+elements.join('')+'</div>')+
      `<div class="insight">${joined}<p>${text(R.prompt[focus])}</p></div>`+note(hint)+
      btn('toHome',L(home?'查看住宅合参':'加入风水合参',home?'View home':'Add Feng Shui'))+(home?btn('dropHome',L('移除住宅与成员','Clear home & members')):'')+
      (chart?'':btn('toChart',L('补充生辰合参','Add birth chart')))+(cast?btn('dropCast',L('移除本次卦象','Exclude cast')):btn('toOracle',L('起卦合参','Include a cast')))+(slip?btn('dropSlip',L('移除星签','Exclude slip')):''))+advanced.detailed({chart,home,cast,slip,focus})+(chart||home?studio.summary():'');
  }


  const ranks=()=>L(['起步，先确认能否开始','在内，重视协作与基础','内外交界，复查风险','进入新环境，辨明位置','居中，留心责任与影响','走到极处，考虑转向'],
    ['Beginning · readiness','Foundation · cooperation','Transition · review risks','New setting · find your role','Responsibility · effects on others','Completion · consider a turn']);
  const trigrams='乾兑离震巽坎艮坤';
  const toLine=(n,i)=>`<div class="yao y${n}" aria-label="${i+1} · ${n}"><i></i><i></i><span>${n===6?'×':n===9?'○':''}</span></div>`;
  function glyph(id){
    const key=classicChanges[id][0];
    const bits=[...key].reverse().flatMap(k=>[4,2,1].map(b=>((8-k)&b)?7:8));
    return `<div class="hex">${bits.map(toLine).reverse().join('')}</div>`;
  }
  function classic(id){
    const [code,title,judgment,lines,xiang,examples,source]=classicChanges[id];
    return block('№ '+(id+1)+' · '+title,`<div class="classic">${glyph(id)}<div>${L('上','Upper ')}${trigrams[code[0]-1]} · ${L('下','Lower ')}${trigrams[code[1]-1]}<p>${judgment}</p></div></div>`+
      `<p>${xiang}</p><div class="insight">${text(R.hex[id])}</div>`+
      lines.map((s,i)=>fold(s,examples[i]+'<p>'+ranks()[i]+'</p>')).join('')+
      ref(source,L('《周易》原文','Zhou Yi · original Chinese')));
  }
  function castPanel(){
    const {rows,moves,original,changed,inner,question,method,when}=cast;
    const base=classicChanges[original],after=classicChanges[changed];
    const picture=`<div class="hex">${rows.map(toLine).reverse().join('')}</div>`;
    const diagram=`<div class="castArt"><div>${picture}${base[1]}</div><span>→</span><div>${glyph(changed)}${after[1]}</div></div>`;
    const moving=moves.map(i=>fold(base[3][i],base[5][i]+'<p>'+ranks()[i]+'</p>',true)).join('');
    const extras=moves.length===6&&original<2?`<p>${original===0?'用九：见群龙无首，吉。':'用六：利永贞。'}</p>`:'';
    return block(L('本卦与之卦','Cast & transformed figure'),note(esc(method)+' · '+esc(when))+`<b>${esc(question)}</b>`+diagram+
      note(L('从初爻到上爻 ','Bottom to top ')+rows.join(' · ')+L('　○ 老阳　× 老阴',' · ○ moving yang · × moving yin'))+
      `<p>${base[2]}<br>${base[4]}</p><div class="insight">${text(R.hex[original])}</div>`+
      (moving||note(L('六爻皆静，读本卦。','No changing lines. Read the initial figure.')))+extras+
      (moves.length?row(L('之卦','Change'),after[1]+' · '+text(R.hex[changed])):'')+
      row(L('互卦','Inner'),classicChanges[inner][1]+' · '+text(R.hex[inner]))+
      btn('read:'+original,L('查本卦原文','Original text'))+(changed!==original?btn('read:'+changed,L('查之卦原文','Changed text')):''),'hero')+plus.six(cast,focus);
  }
  function dateField(id,label,datetime=stampNow()){
    return field(label,`<input id="${id}" type="datetime-local" min="1901-01-01T00:00" max="2099-12-31T23:59" required value="${datetime}">`);
  }
  function oraclePage(){
    const modes=L(['三钱六爻','梅花 · 时间','梅花 · 数字','每日星签'],['Coins','Time','Numbers','Star slip']);
    const pick=`<div class="subtabs">${modes.map((n,i)=>btn('style:'+i,n,style===i?'on':'')).join('')}</div>`;
    const coins=note(L('三枚铜钱，正面 3、背面 2。自下而上摇六次，6 和 9 是动爻。','Three coins score 2 or 3 each. Cast six times from the bottom. 6 and 9 change.'))+
      `<div class="castArt"><div>${six.length?'<div class="hex">'+six.map(toLine).reverse().join('')+'</div>':'◉　◉　◉'}</div><div>${six.length} / 6<br>${six.join(' · ')}</div></div>`+
      btn('coin',L('摇第 '+(six.length+1)+' 爻','Cast line '+(six.length+1)),'gold')+btn('quick',L('摇完六爻','Finish all'))+(six.length?btn('reset',L('重新开始','Restart')):'');
    const time=dateField('askTime',L('起念时间 · 当地钟表','Local time of question'))+note(L('农历年支序加月、日取上卦，再加时支序取下卦与动爻。','Lunar year branch, month and day set the upper trigram. Add the hour branch for the lower trigram and moving line.'));
    const numbers=`<div class="fieldGrid">${[1,2].map(i=>field(L('数字 ','Number ')+i,`<input id="num${i}" type="number" step="1" min="1" max="999999999" required>`)).join('')}</div>`+
      note(L('两数分别除八取上、下卦，和数除六取动爻。余零取八或六。','Two numbers modulo eight set the trigrams. Their sum modulo six selects the line. Zero means the last position.'));
    const daily=note(L('按观测地今日的月亮所在宿生成，每日同地同签。取当地正午，使用地心月位。','One slip for the local day using the Moon’s geocentric mansion at local noon.'))+btn('slip',L('取今日星签','Reveal daily slip'),'gold');
    return pick+block(modes[style],`<form id="askForm" autocomplete="off">${style===3?'':field(L('所问之事 · 选填','Question · optional'),'<input id="question" maxlength="180">')}${focusBox()}
      ${[coins,time,numbers,daily][style]}${style===1||style===2?`<button type="submit" class="gold">${L('起卦','Cast')}</button>`:''}</form>`)+
      (cast||slip?`<div id="readingStart"><div id="report">${slip?block(slip.date+' · '+sign(slip.i),`<p>${group(slip.i)}</p><div class="insight">${text(R.xiu[slip.i])}</div>`+btn('viewSlip',L('查看星宿','View mansion'))):''}${cast?castPanel():''}${synthesis()}</div>${btn('saveReport',L('保存问题和解读到本机','Save question and reading locally'))}</div>`:'')+
      disclaimer();
  }
  function almanac(date){
    const l=T.lunar(Date.parse(date+'T12:00Z')),prev=l.getPrevJieQi(true),next=l.getNextJieQi(true);
    return `<p>${l.toString()} · ${l.getYearInGanZhi()}年 ${l.getMonthInGanZhiExact()}月 ${l.getDayInGanZhi()}日</p>`+
    row(L('节气','Solar terms'),[prev,next].map(j=>j.getName()+' '+j.getSolar().toYmd().slice(5)).join(' → '))+
    row(L('值日','Daily mansion'),l.getXiu()+'宿 · '+l.getZhiXing()+'日')+
    row(L('宜','Traditional Yi'),l.getDayYi().join(' · '))+row(L('忌','Traditional Ji'),l.getDayJi().join(' · '))+
    fold(L('十二时辰','Double hours'),[...T.zhi].map((_,i)=>row((i?2*i-1:23)+'–'+(2*i+1)+L(' 时',' h'),T.lunar(Date.parse(date+'T00:00Z')+i*7200000).getTimeInGanZhi())).join(''))+
    note(L('黄历以所选公历日的北京时间正午为准。值日宿是历法轮值，与月亮实际入宿不同。宜忌仅作民俗记录。','Uses noon in China. The calendar cycle differs from the observed lunar mansion. Yi and Ji record traditional customs only.'));
  }
  function libraryPage(){
    const today=stampNow().slice(0,10);
    const date=draft.almanacDate>='1901'&&draft.almanacDate<'2100'&&/^\d{4}-\d\d-\d\d$/.test(draft.almanacDate)?draft.almanacDate:today;
    return block(L('本机记录','On-device journal'),records()+(cast||chart||slip||home?btn('forget',L('清除本次推算与输入','Clear this session')):''))+
      block(L('黄历 · 节气','Almanac'),`<input id="almanacDate" type="date" min="1901-01-01" max="2099-12-31" value="${date}"><div id="calendar">${almanac(date)}</div>`)+
      block(L('历史星空 · 客星','Historical skies'),stories.map(([t,x,y,name,en,zh,eng,url],i)=>`<h3>${t.slice(0,4)} · ${L(name,en)}</h3><p>${L(zh,eng)}</p>${btn('replay:'+i,L('回看星空','Replay sky'))}${ref(url,'NASA')}`).join('')+
      note(L('按当前观测地、延伸格里历示例时刻重建，金环为遗迹方向。仅模拟位置，未还原爆发亮度、恒星自行与当时地景。','Replays use the current location and sample proleptic Gregorian dates. Gold rings mark remnant directions. Brightness, proper motion and historical terrain are not modeled.'))+
      dateField('past',L('自选历史时刻 · 1000–2100','Choose a moment · 1000–2100'),local()).replace('1901-','1000-').replace('2099-','2100-')+btn('past',L('查看当时星空','View this sky')))+
      block(L('彗星与日食回放','Comets and eclipses'),
        btn('historic:0',L('1066 哈雷彗星','Halley 1066'))+btn('historic:1',L('1910 哈雷彗星','Halley 1910'))+
        note(L('按 JPL Horizons 每日地心星历插值，标出此前 12 日天球轨迹。1066 年用延伸公历。优先打开当地夜间可见的时刻，可按日浏览。地平线下仅显示高度。','Daily JPL Horizons positions with a 12-day trail. Proleptic Gregorian dates. Step by day. Below the horizon only altitude is shown.'))+
        ref('https://science.nasa.gov/solar-system/comets/1p-halley/',L('哈雷彗星历史','Halley history'))+
        btn('historic:2',L('1868 年 8 月 18 日日食','18 Aug 1868 eclipse'))+btn('historic:3',L('1941 年 9 月 21 日日食','21 Sep 1941 eclipse'))+
        note(L('优先定位当地食甚，不在可见区时显示全球食甚时刻的本地天空。日月接近时放大日面示意，每步 5 分钟。请勿直视太阳。','Local maximum where available, otherwise the local sky at global maximum. Enlarged solar disk near contact. Step by five minutes. Never look at the Sun.'))+
        ref('https://eclipse.gsfc.nasa.gov/SEsearch/SEdata.php?Ecl=19410921',L('NASA 日食资料','NASA eclipse data')))+
      block(L('古人如何看天空','Stories in the sky'),
        fold(L('参商 · 错过的两颗星','Shen and Shang'),'<p>杜甫《赠卫八处士》「人生不相见，动如参与商。」</p>'+L('传说阏伯与实沉分居两地，分别守商与参。参宿在猎户座一带，商指心宿，常在不同季节的晚间见到。','The two brothers in the legend kept separate skies. Look for Orion and the Heart of the Scorpion on evenings in different seasons.')+btn('choose:20',L('看参宿','Shen'))+btn('choose:4',L('看心宿','Heart')))+
        fold(L('牛郎织女 · 银河两岸','Across the Milky Way'),'<p>《古诗十九首》「迢迢牵牛星，皎皎河汉女。」</p>'+L('河鼓二是民间所说的牛郎星。它与织女一隔着银河相望，七夕的故事把夏夜星空写成重逢。','Altair and Vega lie on opposite sides of the Milky Way. The Qixi story imagines their reunion.')+btn('guide:97649',L('看牛郎星','Altair'))+btn('guide:91262',L('看织女星','Vega')))+
        fold(L('北斗 · 天上的时针','The Dipper as a clock'),'<p>《史记·天官书》「斗为帝车，运于中央，临制四乡。」</p>'+L('古人用斗柄方位辨别时节。比较不同月份的斗柄方向时，应固定地点与观测时刻。','Compare the direction of the handle at the same hour and place across seasons.')+btn('choose:31',L('看北斗','Dipper')))+
        ref('https://hk.space.museum/sc/web/spm/resources/teachers-corner/constellations-and-myths/chinese-starlore.html',L('香港太空馆 · 中国星空神话','Hong Kong Space Museum')))+
      block(L('周易 · 六十四卦','Book of Changes'),selectBox('hexBook',classicChanges.map((h,i)=>(i+1)+' · '+h[1]),book))+
      `<div id="classicText">${classic(book)}</div>`+disclaimer();
  }


  function setCast(result,method){
    const question=$('question').value.trim();
    cast={...result,offset:zone,clock:style===1?$('askTime').value:stampNow(),method,question,when:stampNow().replace('T',' ')};
    six=[];showResult();
  }
  root.onsubmit=e=>{
    e.preventDefault();
    if(e.target.id==='photoForm'){extra.matchPhoto();return}
    if(e.target.id==='boardForm'){$('boardResult').innerHTML=plus.boards($('boardAt').value,+$('boardRule')?.value||0);return}
    if(e.target.id==='profileForm'){studio.click('saveProfile');return}
    if(e.target.id==='birthForm'){
      focus=+$('focus').value;
      const date=$('born').value+'T'+$('hour').value,offset=+$('offsetBirth').value;
      const year=+$('flowYear').value,month=+$('flowMonth').value+1;
      const b=Dwelling.birth(date,offset,$('birthLongitude')?.value);
      if(year<b.local.getYear()){
        $('birthError').textContent=L('流年不可早于出生农历年。','Reference year precedes birth.');return;
      }
      const z=T.ziwei(b.local,+$('sex').value?'F':'M',year,month);
      const midnight=+$('dayRule')?.value||0;
      chart={date,offset,midnight,lon:b.solar?.lon,female:!!+$('sex').value,town:$('town').value.trim(),b,p:T.pillars(b,midnight),z,lights:T.luminaries(b.epoch),year,month};
      house=z.soul;pane='summary';showResult();
    }else if(e.target.id==='homeForm'){
      const win=$('windowAz').value;
      const previous=home;
      const moved=previous&&(previous.latitude!==lat||previous.longitude!==lon);
      const retain=moved&&$('carryHome')?.type==='checkbox'&&$('carryHome').checked;
      if(moved&&!retain&&typeof confirm==='function'&&!confirm(L('新地点将重新建档，清除未保存的户型、成员和布局。取消可先存档或选择沿用。','Start a new home and clear unsaved plan, people and settings? Cancel to save or choose reuse.')))return;
      home=F.analyze({period:+($('housePeriod')?.value||0),siteName:site,latitude:lat,longitude:lon,offset:zone,date:$('sunDay').value,
        room:+$('roomType').value,facing:+$('homeAz').value,windowAz:win===''?null:+win});
      if(moved&&!retain)studio.reset();advanced.update(previous,home,retain);showResult();
    }else if(e.target.id==='memberForm')advanced.addMember();
    else if(e.target.id==='manualLand')advanced.manualLand();
    else if(e.target.id==='askForm'){
      if(style===1){
        const time=$('askTime').value;
        setCast(T.byTime(T.lunar(Date.parse(time+'Z'))),L('梅花 · 时间 ','Time ')+time.replace('T',' '));
      }else if(style===2){
        const a=+$('num1').value,b=+$('num2').value;
        setCast(T.plum(a,b),L('梅花 · 数字 ','Numbers ')+a+' / '+b);
      }
    }
  };
  root.oninput=e=>{
    if(e.target.id==='globalQuery')$('foundAll').innerHTML=extra.results(e.target.value);
    if(e.target.id==='homeAz'){stopMeasurement();$('luopan').innerHTML=dial(e.target.value)}
  };
  root.onchange=e=>{
    const el=e.target;extra.update(el);
    if(el.id==='lineFocus'&&cast)$('focusResult').innerHTML=plus.chooseLine(cast,+el.value);
    if(el.id==='dailyDate'&&el.validity.valid&&el.value){$('dayBody').innerHTML=plus.calendar(el.value);$('dateMatches').innerHTML=''}
    if(el.id==='pair0'||el.id==='pair1')$('pairOut').innerHTML=plus.pairResult(+$('pair0').value,+$('pair1').value);
    if(page==='layout'||page==='mine')studio.change(el);
    if(el.id==='focus'&&page==='oracle'){focus=+el.value;remember();paint()}
    if(el.id==='hexBook'){book=+el.value;$('classicText').innerHTML=classic(book)}
    if(el.id==='almanacDate'&&el.value&&el.validity.valid)$('calendar').innerHTML=almanac(el.value);
  };
  root.onclick=async e=>{
    const button=e.target.closest('button[data-act]');
    if(!button)return;
    const [action,arg]=button.dataset.act.split(':'),i=Number(arg);
    const rerender=()=>{remember();paint()};
    function saved(msg){button.textContent=msg}
    function notice(message){
      const status=$('journalMsg');
      status.textContent=message;status.scrollIntoView({block:'nearest'});
    }
    switch(action){
      case 'both':toggleSky(true,keys()[chosen]);dual=$('dual').checked=true;render();break;
      case 'toCivil':extra.toCivil();break;
      case 'fillCity':extra.fillCity();break;
      case 'focusGroup':toggleSky(true,oldFigures[i].zh);break;
      case 'resetPair':extra.resetPair();break;
      case 'useExif':extra.useExif();break;
      case 'favourite':{
        const origin=page,ok=await extra.favourite(arg);
        if(page!==origin||!button.isConnected)break;
        if(page==='searchAll')$('foundAll').innerHTML=extra.results($('globalQuery').value);else paint();
        if(!ok&&$('journalMsg'))$('journalMsg').textContent=L('收藏仅本次有效。','Favourite changed for this session only.');
        break;
      }
      case 'lookup':setPage('sky');select(Inspector.resolve(arg));break;
      case 'lookupItem':
        studio.click('filter',0,()=>{});studio.click('layoutTab',1,()=>{});studio.click('piece',i,()=>setPage('layout'));break;
      case 'route':setPage(arg);break;
      case 'scanDays':case 'remind':case 'answer':case 'copyAsk':case 'chat':plus.click(action);break;
      case 'mine':case 'layout':case 'tryItem':case 'layoutTab':case 'filter':case 'piece':case 'usePhase':
      case 'previewReport':case 'printReport':case 'downloadReport':
      case 'backupStored':case 'backupVault':case 'importVault':case 'eraseProfile':case 'loadProfile':case 'replaceProfile':studio.click(action,i,rerender);break;
      case 'roomAR':stopMeasurement();advanced.click(action,i);break;
      case 'pal':case 'undoMark':case 'removeImage':case 'removeMember':case 'fetchLand':
      case 'clearLand':case 'jumpTools':case 'jumpFlight':advanced.click(action,i);if(action==='removeMember')studio.removeMember(i);break;
      case 'toHome':setPage('home');break;
      case 'turn':setFacing(i);break;
      case 'homePlace':stopMeasurement();$('locationBtn').click();break;
      case 'measure':
        if(measuring){stopMeasurement();break}
        measuring=true;
        $('sensorNote').textContent=L('读取中，再点取消…','Reading, tap again to cancel…');
        orientationFeed.start(onHeading);break;
      case 'dropHome':
        HomeCheck.reset();
        advanced.reset();studio.reset();home=null;remember();
        for(const id of ['homeAz','windowAz','sunDay','roomType','housePeriod'])delete draft[id];
        paint();if(page==='home')window.scrollTo(0,0);break;
      case 'choose':chosen=i;setPage('stars');break;
      case 'historic':guest=null;toggleSky(true);select(null);$('reset').click();HeritageSky.replay(i);break;
      case 'ancient':$('xiuGrid').checked=chosen<28;HeritageSky.highlight(chosen);toggleSky(true,keys()[chosen]);break;
      case 'modern':toggleSky(false);break;
      case 'track':{
        const id=chosen<28?T.anchors[chosen]:[11767,57632,84345,54061][chosen-28];
        toggleSky(true,keys()[chosen]);select(catalog.find(o=>o.id===id));$('finderBtn').click();break;
      }
      case 'birthPoster':$('albumBtn').click();$('postBirth').click();break;
      case 'guide':openGuide(i);break;
      case 'pane':pane=arg;showResult();break;
      case 'house':house=i;rerender();break;
      case 'style':style=i;rerender();break;
      case 'coin':case 'quick':
        do{six.push(T.toss())}while(action==='quick'&&six.length<6);
        if(six.length===6)setCast(T.readLines(six),L('三钱六爻','Three coins'));
        else rerender();break;
      case 'reset':six=[];rerender();break;
      case 'slip':{
        const date=stampNow().slice(0,10);
        slip={date,i:T.luminaries(fromLocal(date+'T12:00'))[1].index};showResult();break;
      }
      case 'viewSlip':chosen=slip.i;setPage('stars');break;
      case 'dropSlip':slip=null;rerender();break;
      case 'dropCast':cast=null;rerender();break;
      case 'toOracle':setPage('oracle');break;
      case 'toChart':pane='summary';setPage('chart');break;
      case 'read':book=i;setPage('library');$('hexBook').value=i;$('hexBook').scrollIntoView({block:'center'});break;
      case 'observe':case 'saveReport':case 'logTrial':case 'saveFact':{
        const review=action==='saveFact',trial=action==='logTrial';
        const field=review?$('actual'):trial?$('trialText'):action==='observe'?$('skyNote'):null;
        const value=field?.value;
        if(field&&!review&&!value.trim()){field.focus();return}
        const args=review?extra.review():trial?[L('居住体验','Home trial'),value.trim()]:
          field?[L('观星','Sky'),cityName(site)+' · '+local().replace('T',' ')+' '+zoneName()+'\n'+value.trim()]:
          [heads()[page],$('report').innerText];
        if(!args){$('trendDay').reportValidity();return}
        const result=await save(button,...args);
        if(!result||button.isConnected===false)return;
        if(review){
          // Preserve the user's review if storage failed or input changed while waiting.
          if(result.ok&&value===field.value&&JSON.stringify(args)===JSON.stringify(extra.review()))paint();
          notice(result.message);
        }else if(trial)$('trialMsg').textContent=result.message;
        else saved(result.message);
        break;
      }
      case 'exportNotes':{
        if(!confirm(L('将当前列表中的手记保存为未加密文本，可能含个人信息。继续？','Save the displayed notes as unencrypted text? They may contain personal details.')))break;
        try{
          const text=journal.map(r=>r.title+'\n'+r.body).join('\n\n');
          await saveAtlasFile(new Blob([text],{type:'text/plain'}),'StarAtlas-Notes-'+stampNow().slice(0,10)+'.txt');
        }catch{saved(L('未完成导出','Export did not finish'))}
        break;
      }
      case 'remove':{
        if(!confirm(L('确定删除这条本机记录？','Delete this local entry?')))break;
        const error=await writeBook(button,null,i);
        if(error==='')rerender();
        else if(error&&page==='library')notice(error);
        break;
      }
      case 'forget':resetSession(false);break;
      case 'replay':{
        const epoch=fromLocal(stories[i][0]);guest={id:i,epoch};
        toggleSky(true);select(null);$('reset').click();change(epoch);break;
      }
      case 'past':{
        const field=$('past');
        if(!field.reportValidity())break;
        const epoch=fromLocal(field.value);guest=null;toggleSky(true);change(epoch);break;
      }
    }
  };
  dock.onclick=e=>{
    const b=e.target.closest('button[data-page]');
    if(b)setPage(b.dataset.page);
  };
  $('dual').onchange=e=>{
    dual=e.target.checked;if(dual)eastern=$('oriental').checked=$('lines').checked=true;
    highlight='';render();
  };
  for(const key of ['today','photo','searchAll'])$(key+'Btn').onclick=()=>setPage(key);
  $('mansionsBtn').onclick=()=>setPage('stars');
  $('storyBtn').onclick=()=>{
    chosen=Number($('storyBtn').dataset.mansion);
    if(document.body.classList.contains('big'))$('expand').click();
    setPage('stars');
  };
  $('oriental').onchange=e=>{
    dual=$('dual').checked=false;eastern=e.target.checked;highlight='';render();
  };
  $('language').addEventListener('click',()=>{if(page!=='sky'){remember();paint()}});
  $('placeDialog').addEventListener('close',()=>{if(page==='photo'){extra.refreshSite();return}if(page!=='sky'){remember();paint()}});
  $('guideLocate').addEventListener('click',()=>{if(page!=='sky')setPage('sky')});
  $('skyHome').onclick=()=>{setPage('sky');$('field').scrollIntoView({block:'start'})};
  window.east23={visit:setPage,preview:id=>{setPage('layout');studio.click('tryItem',id,paint);$('camBox')?.scrollIntoView({block:'center'})},data:()=>({chart,home,focus,...advanced.context(),rooms:advanced.spaces()})};
  window.profileSummary=()=>{
    if(!chart)return '';
    const {p,z,lights}=chart,m=lights[1],q=z.palaces[z.soul];
    return '<article><h3>'+L('出生星空 · 天文计算','Birth sky · astronomy')+'</h3><p>'+esc(chart.town||'—')+' · '+esc(chart.date.replace('T',' '))+' UTC'+(chart.offset>=0?'+':'')+chart.offset+'<br>'+
      L('月亮 · 地心黄经 ','Moon · geocentric longitude ')+m.lon.toFixed(2)+'° · '+sign(m.index)+' +'+m.deg.toFixed(2)+'°</p>'+
      '<h3>'+L('传统文化 · 仅供体验','Cultural interpretation only')+'</h3><p>'+L('八字 ','BaZi ')+p.map(o=>o.pair).join('　')+
      '<br>'+L('紫微命宫 ','Zi Wei life palace ')+q.name+' · '+(q.main.join(' / ')||L('空宫','No major star'))+
      '<br>'+text(R.xiu[m.index])+(home?'<br>'+L('本次住宅 ','Current residence ')+facingName(home.seat,home.face)+' · '+L('窗向 ','Window ')+home.windowAz+'°':'')+
      '</p><small>'+L('仅本页对照，PNG 不印命盘或住宅信息。请核对下方出生地坐标。','Chart and home data are omitted from the PNG. Check the coordinates below.')+'</small></article>';
  };
  window.currentBirth=()=>chart&&({time:chart.date,offset:chart.offset,town:chart.town,lon:chart.lon});
  extra.init();
})();
