// Historical sky and traditional readings deliberately use separate models.
(()=>{
  const {L,esc,btn,num,sel,link,note,card,canvas,pair,root,hooks,open,jump,put,say}=W23;
  const T=Tradition,F=FengShui;
  const disclaimer=()=>note(L('以下民俗解读用于文化体验。天文位置、室内几何与采光单独计算。','Cultural interpretation only. Astronomy, geometry and sunlight are calculated separately.'));
  const dateInput=(id,d)=>'<input type="date" id="'+id+'" min="1901-01-01" max="2099-12-31" value="'+d+'">';
  const clampDay=d=>d<'1901'||d>='2100'?'2027-03-21':d;
  const xy=(a,r)=>[320+r*Math.sin(a),320-r*Math.cos(a)];
  const terms='小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' ');
  hooks.past=()=>{
    const year=Number(day().slice(0,4));
    root.innerHTML=card(L('古今星官','Comparative sky'),pair(btn('oldSky',L('叠加星图','Overlay')),btn('visitOld',L('三垣二十八宿','Mansions')))+
      note(L('敦煌星图分幅表现赤道附近天空，另有北极区圆图。苏州石刻天文图以北极为中心，黄裳绘图，1247 年刻石。可在下图对比两种读图方式。','The Dunhuang atlas combines strips with a polar chart. The Suzhou chart by Huang Shang, engraved in 1247, is centered on the north pole. Compare the two projections.'))+
      link('https://arxiv.org/abs/0906.3034',L('敦煌星图研究','Dunhuang research'))+link('https://www.ptolemymuseum.org.hk/en/featured-collections/astronomical-chart',L('苏州天文图','Suzhou chart'))+
      sel('oldMode',L('现代星表重绘 · 非拓本','Modern star data, illustrative'),L(['苏州式北极图','敦煌式分幅图'],['Polar layout','Strip layout']))+canvas('anc23',640,640))+
      card(L('岁差 · 北天极附近','Precession · near the pole'),'<input type="range" min="-3000" max="5000" id="epoch23" value="'+year+'"><p id="epochText"></p>'+note(L('天文年编号，0 为公元前 1 年。忽略恒星自行，仅演示趋势。','Astronomical year zero is 1 BCE. Proper motion omitted.')))+
      card(L('节气 · 斗柄 · 当地 21 时','Solar terms & Dipper · 21:00'),sel('term23',String(year),terms.map((s,i)=>s+' · '+(285+i*15)%360+'°'),5)+canvas('dipper23',640,300)+'<p id="termInfo"></p>'+btn('termJump',L('查看当晚','View night'))+link('https://www.hko.gov.hk/sc/gts/time/24solarterms.htm','HKO'))+
      card(L('历史天象时间轴','Historical timeline'),['1054 · SN 1054','1066 · 1P/Halley','1604 · SN 1604','1868 · ☉','1910 · 1P/Halley','1941 · ☉'].map((s,i)=>btn('history'+i,s)).join('')+note(L('客星、哈雷彗星、日食。古代观测记录与选用日期的说明见典籍。','Guest stars, Halley and eclipses. See Library for dates and historical notes.'))+btn('oldBook',L('典籍与出处','Sources')));
    $('oldSky').onclick=()=>{jump(null);eastern=dual=$('oriental').checked=$('dual').checked=$('xiuGrid').checked=true;render()};
    $('visitOld').onclick=()=>open('stars');$('oldBook').onclick=()=>{$('work23').close();east23.visit('library')};
    ['replay:0','historic:0','replay:1','historic:2','historic:1','historic:3'].forEach((act,i)=>$('history'+i).onclick=()=>{$('oldBook').click();document.querySelector('[data-act="'+act+'"]')?.click()});
    ($('oldMode').onchange=$('epoch23').oninput=()=>{
      const y=+$('epoch23').value,date=new Date(0);date.setUTCFullYear(y,5,21);
      const m=A.Rotation_EQJ_EQD(date).rot,c=$('anc23').getContext('2d'),strip=+$('oldMode').value;
      c.fillStyle='#0a1525';c.fillRect(0,0,640,640);
      for(let i=0;i<12;i++){
        if(strip){const x=i%3*212,y=Math.floor(i/3)*160;c.strokeStyle='#b69b6066';c.strokeRect(x,y,212,160)}
        else {line(c,320,320,...xy(i*tau/12,305),'#907b5455');if(i<6)ring(c,320,320,50*(i+1),'#94764377')}
      }
      let best=Infinity,star;
      for(const o of catalog){
        if(o.mag>5)continue;
        const [x,y,z]=rotate(m,o.vector),ang=Pointing.wrap(Math.atan2(y,x)/rad),d=Math.acos(Math.max(-1,Math.min(1,z)))/rad;
        if(d<best){best=d;star=o}
        if(d>140)continue;
        const i=Math.floor(ang/30);
        const point=strip?[i%3*212+(ang%30)*7,Math.floor(i/3)*160+d*1.12]:xy(ang*rad,d*2.17);
        dot(c,...point,Math.max(.7,3.6-o.mag*.55),o.mag<2?'#fed898':'#bad9ec');
      }
      $('epochText').textContent=y+' · '+(star.name||'HIP '+star.id)+' · '+L('五等及以上星中距北天极最近 ','Nearest pole star (mag ≤5) ')+best.toFixed(2)+'°';
    })();
    ($('term23').onchange=()=>{
      const i=+$('term23').value,S=(285+i*15)%360,t=+A.SearchSunLongitude(S,new Date(Date.UTC(year,0,1)),370).date;
      const stamp=local(t).slice(0,10),night=fromLocal(stamp+'T21:00'),M=A.Rotation_EQJ_HOR(new Date(night),obs).rot,c=$('dipper23').getContext('2d');
      c.fillStyle='#091523';c.fillRect(0,0,640,300);
      ring(c,155,150,108,'#9e8051');ring(c,478,150,119,'#438392');dot(c,155,150,12,'#92c8ef');
      for(let j=0;j<24;j++)dot(c,155+108*Math.cos(j*tau/24),150-108*Math.sin(j*tau/24),S===j*15?10:3,S===j*15?'#ffd281':'#b79569');
      let prev;
      for(const id of [54061,53910,58001,59774,54061,59774,62956,65378,67301]){
        const h=horizontal(M,mapObject(id).vector),r=119*(90-h.alt)/90,p=[478-Math.sin(h.az*rad)*r,150-Math.cos(h.az*rad)*r];
        if(prev)line(c,...prev,...p,'#94b4c9');dot(c,...p,5,h.alt>=0?'#ffd080':'#777');prev=p;
      }
      c.fillStyle='white';c.font='19px sans-serif';c.fillText('N',470,24);
      $('termInfo').textContent=local(t).replace('T',' ')+' '+zoneName()+' · '+L('太阳黄经 ','Solar longitude ')+S+'° · '+L('右图北斗，灰点在地平线下。','Dipper at right, gray below horizon.');
      $('termJump').onclick=()=>jump(mapObject(67301),night);
    })();
  };
  function memberChart(m){
    const b=Dwelling.birth(m.date||T.stamp(m.b.wall),m.zone,m.lon??m.b?.solar?.lon);
    return {...m,b,p:T.pillars(b),z:T.ziwei(b.local,m.female?'F':'M',b.local.getYear(),1)};
  }
  const element=i=>L(Harmony.phases[i],['Wood','Fire','Earth','Metal','Water'][i]);
  function changes(z,changes){
    return changes.map((a,i)=>a+' '+['禄','权','科','忌'][i]+' → '+(z.palaces.find(p=>[...p.main,...p.minor].includes(a))?.name||'—')).join(' · ');
  }
  hooks.year=()=>{
    const {chart,home,members}=east23.data();
    if(!chart){root.innerHTML=disclaimer()+btn('chart23',L('先排盘或载入档案','Create a birth chart first'))+btn('profiles23',L('载入档案','Profiles'));$('chart23').onclick=()=>open('chart');$('profiles23').onclick=()=>open('mine');return}
    const {b,female,offset,date}=chart,start=clampDay(day()<date.slice(0,10)?date.slice(0,10):day());
    root.innerHTML=disclaimer()+dateInput('ref23',start)+pair(num('uncertain',L('生时误差 ± 分','Time uncertainty ± min'),60,0,180,1),sel('source23',L('四化来源','Transformations'),[L('生年','Natal'),L('流年','Annual'),L('流月','Monthly'),...chart.z.palaces.map(p=>p.name+' '+p.pair)]))+
      '<div id="report23"></div>'+btn('yearSave',L('保存年度及月度报告','Save year & months'))+btn('goHour',L('十二时辰对比','Compare hours'));
    $('goHour').onclick=()=>{$('work23').close();east23.visit('hours')};
    $('yearSave').onclick=()=>saveAtlasFile(new Blob([$('report23').innerText],{type:'text/plain'}),'StarAtlas-Culture-'+$('ref23').value+'.txt').catch(()=>say(L('未保存','Save failed')));
    ($('ref23').onchange=$('source23').onchange=$('uncertain').onchange=()=>{
      const d=$('ref23').value;if(!d||!$('ref23').checkValidity()||!$('uncertain').checkValidity())return;
      if(d<date.slice(0,10)){$('report23').textContent=L('请选择出生后的日期。','Select a date after birth.');return}
      const now=T.birth(d+'T12:00',offset),year=now.local.getYear(),month=Math.abs(now.local.getMonth());
      const z=T.ziwei(b.local,female?'F':'M',year,month),h=Harmony.pattern(chart.p),cycles=Harmony.cycles(chart).list,flow=cycles.find(c=>c.from<=year&&year<=c.to);
      const src=+$('source23').value,q=z.palaces[src-3],stars=src<3?[z.changes,z.annualChanges,z.monthlyChanges][src]:T.transformations[T.gan.indexOf(q.pair[0])];
      const error=+$('uncertain').value,variants=new Map();
      for(const shift of [-error,0,error]){
        const date=T.stamp(b.wall+shift*min);if(date<'1901'||date>='2100')continue;
        for(const sun of b.solar?[false,true]:[false]){
          const base=Dwelling.birth(date,offset,sun?b.solar.lon:null);
          for(const rule of [0,1]){
            const pillars=T.pillars(base,rule).map(o=>o.pair).join(' '),z2=T.ziwei(base.local,female?'F':'M',year,month);
            const s=pillars+' / '+z2.palaces[z2.soul].pair;
            if(!variants.has(s))variants.set(s,[]);
            variants.get(s).push((shift>0?'+':'')+shift+'m '+(sun?L('真太阳','Solar'):L('钟表','Civil'))+' '+(rule?'23':'00'));
          }
        }
      }
      const months=Array.from({length:12},(_,i)=>{
        const d0=d.slice(0,4)+'-'+String(i+1).padStart(2,'0')+'-15',v=T.birth(d0+'T12:00',offset),m=T.ziwei(b.local,female?'F':'M',v.local.getYear(),Math.abs(v.local.getMonth()));
        return note(d0+' · '+T.pillars(v)[1].pair+' · '+m.palaces[m.monthly].name+'<br>'+changes(m,m.monthlyChanges));
      }).join('');
      const guide=L(['尝试一项小计划，月底回顾进展。','练习表达，把想法写成一段清晰的话。','梳理日常作息，给每周留出固定休息时间。','整理手头事项，明确优先顺序。','留出安静的时间，复盘最近的选择。'],['Try a small project and review it at month end.','Practise explaining an idea in a clear paragraph.','Plan time to rest each week.','Review responsibilities and set priorities.','Set aside quiet time to reflect on recent decisions.']);
      const yearText=note(L('日主 ','Day master ')+chart.p[2].pair[0]+' · '+L('同类与生扶占比 ','Support share ')+(h.support*100).toFixed(1)+'% · '+L(['偏弱','较均衡','偏强'],['lower','balanced','higher'])[h.strength+1]+
        L('。本页以 45% 和 55% 为分界。月支主线取',' using 45% and 55% thresholds. Month branch reference ')+h.stem+'（'+h.ten+'）')+
        note(h.conflict?L('调候与扶抑取向不同，分别列出，避免只按一种取向下结论。','Seasonal and strength readings differ. Examine them separately.'):
          L('季节取向只辅助说明月令，未计入实际气温。','Seasonal cues follow the month branch and exclude actual weather.'))+
        note(L('本月反思题 · ','Reflection · ')+guide[h.primary]);
      $('report23').innerHTML=card(L('生时敏感性 · 四柱 / 命宫','Birth-time sensitivity · pillars / life palace'),note(L('按误差两端与中点比较，23 或 00 为换日点。真太阳时需填经度。','Endpoints and midpoint. Day boundary at 23 or 00. Solar time needs longitude.'))+[...variants].map(([a,v])=>note('<b>'+a+'</b><br>'+v.join(' / '))).join(''))+
        card(d+' · '+L('运年流月日','Cycles'),note(L('大运 ','Cycle ')+(flow?flow.pair+' '+flow.from+'–'+flow.to:'—')+' · '+T.pillars(now).slice(0,3).map(p=>p.pair).join(' / '))+yearText+note(L('五行权重 · 月支双计，藏干按主次分摊。','Element weights · double month branch, split hidden stems.'))+h.weights.map((v,i)=>element(i)+' '+v.toFixed(1)).join(' · ')+note(L('扶抑取向 ','Support model ')+element(h.primary)+' · '+L('调候取向 ','Seasonal model ')+(h.climate==null?'—':element(h.climate)))+note(L('紫微大限 / 年 / 月 ','Zi Wei decade / year / month ')+[z.decade?.name||'—',z.palaces[z.annual].name,z.palaces[z.monthly].name].join(' / ')))+
        card(L('十二宫 · 选择宫干查看飞化','Palace stem transformations'),canvas('palaces23',640,640)+note(changes(z,stars)))+
        card(L('每月 15 日 · 公历采样','Monthly samples on the 15th'),months)+
        card(L('家庭对照','Household'),[chart,...members.map(memberChart)].map((m,i)=>note((i?esc(m.name):L('本人','Self'))+' · '+m.p.map(p=>p.pair).join(' ')+' · '+m.z.palaces[m.z.soul].pair+' · '+F.person(m.b,m.female).gua.name)).join('')+btn('read23',L('详细解读与古籍','Full reading & texts')))+disclaimer();
      $('read23').onclick=()=>open('assistant');
      const c=$('palaces23').getContext('2d');c.fillStyle='#071424';c.fillRect(0,0,640,640);c.textAlign='center';c.font='21px sans-serif';
      for(let i=0;i<12;i++){
        const [x,y]=xy(i*tau/12,250),p=z.palaces[i];
        c.fillStyle=p.index===z.soul?'#ffdb8a':'#cee5ef';c.fillText(p.name,x,y);c.fillText(p.pair,x,y+25);
        const [a,b]=xy(i*tau/12,210);
        if(i<6)line(c,a,b,640-a,640-b,'#34536b',1);
        stars.forEach((s,j)=>{
          if(![...p.main,...p.minor].includes(s))return;
          const color=['#88e2cb','#f7c779','#acd6ff','#f39f9a'][j],origin=q?xy(q.index*tau/12,201):[320,320];
          line(c,...origin,a,b,color,3);dot(c,a,b,7,color);c.fillStyle=color;c.fillText(['禄','权','科','忌'][j],...xy(i*tau/12,150+j*13));
        });
      }
    })();
  };
  const spaces=()=>east23.data().rooms;
  const roomNames=()=>L(['门','窗','床','书桌','沙发','柜','摆件'],['Door','Window','Bed','Desk','Sofa','Cabinet','Decor']);
  const sample=()=>({w:460,h:360,z:280,clear:65,items:[[0,15,0,90,90,210],[1,170,354,130,6,125],[2,250,15,180,200,60],[3,128,286,120,60,75],[5,10,146,60,180,200]]});
  function audit(r){
    const trouble=[],bad=new Set(),labels=roomNames();
    const issue=(s,i)=>{bad.add(i);trouble.push(s)};
    r.items.forEach(([kind,x,y,w,h,z],i)=>{
      if(x<0||y<0||w+x>r.w||h+y>r.h||z>r.z)issue(labels[kind]+L('超出房间',' outside'),i);
      r.items.slice(i+1).forEach(([k,a,b,u,v],j)=>{
        const dx=Math.max(a-x-w,x-a-u),dy=Math.max(b-y-h,y-b-v),pair=labels[kind]+' / '+labels[k];
        if(dx<0&&dy<0){issue(pair+L(' 重叠',' overlap'),i);bad.add(j+i+1)}
        else if(kind>1&&k>1&&(dx<0&&dy>0&&dy<r.clear||dy<0&&dx>0&&dx<r.clear))trouble.push(pair+' · '+Math.max(dx,dy)+' cm');
      });
    });
    return {trouble,bad};
  }
  // Compare candidate positions using the same rectangle checks as the editor.
  function arrange(r){
    const fixed=r.items.filter(a=>a[0]<2),out=r.items.slice(),placed=fixed.slice();
    const order=r.items.map((a,i)=>i).filter(i=>r.items[i][0]>=2)
      .sort((a,b)=>r.items[b][3]*r.items[b][4]-r.items[a][3]*r.items[a][4]);
    for(const i of order){
      const item=r.items[i],[kind,,,w,h,z]=item;
      let best=Infinity,choice=item;
      for(const [u,v] of [[w,h],[h,w]]){
        if(u>r.w||v>r.h)continue;
        for(let j=0;j<=8;j++)for(let k=0;k<=8;k++){
          const x=Math.floor((r.w-u)*j/8),y=Math.floor((r.h-v)*k/8);
          let cost=10*Math.min(x,y,r.w-u-x,r.h-v-y)/Math.max(r.w,r.h);
          for(const [p,a,b,m,n] of placed){
            const dx=Math.max(x-a-m,a-x-u),dy=Math.max(y-b-n,b-y-v);
            if(dx<0&&dy<0)cost+=(p<2?1e6:1e4)+dx*dy;
            else if((dx<0||dy<0)&&Math.max(dx,dy)<r.clear)cost+=Math.max(dx,dy)===0?1:20;
          }
          if(cost<best){choice=[kind,x,y,u,v,z];best=cost}
        }
      }
      placed.push(choice);out[i]=choice;
    }
    return {...r,items:out};
  }
  function model(r,bad,current){
    const c=$('iso23').getContext('2d'),angle=+$('yaw23').value*rad,cs=Math.cos(angle),sn=Math.sin(angle);
    const span=Math.abs(cs)*r.w+Math.abs(sn)*r.h,depth=Math.abs(sn)*r.w+Math.abs(cs)*r.h;
    const H=depth*.5+r.z*.866,k=Math.min(670/span,408/H);
    const project=(x,y,z)=>[370+k*((x-r.w/2)*cs-(y-r.h/2)*sn),225+k*(H/2-depth*.25+((x-r.w/2)*sn+(y-r.h/2)*cs)*.5-z*.866)];
    const face=(pts,color)=>{
      c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();
      c.fillStyle=color;c.fill();c.strokeStyle='#cbf3ff99';c.lineWidth=1.8;c.stroke();
    };
    c.fillStyle='#071728';c.fillRect(0,0,740,450);
    const room=[[0,0],[r.w,0],[r.w,r.h],[0,r.h]];
    face(room.map(p=>project(...p,0)),'#192f46');
    c.strokeStyle='#62869e';c.setLineDash([6,6]);
    room.forEach(p=>{c.beginPath();c.moveTo(...project(...p,0));c.lineTo(...project(...p,r.z));c.stroke()});
    c.setLineDash([]);
    const list=r.items.map(([kind,x,y,w,h,z],i)=>({kind,i,x,y,w,h,z,dist:(x+w/2)*sn+(y+h/2)*cs}));
    for(const {kind,i,x,y,w,h,z} of list.sort((a,b)=>a.dist-b.dist)){
      const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],top=corners.map(p=>project(...p,z)),floor=corners.map(p=>project(...p,0));
      const color=bad.has(i)?8:i===current?38:kind===1?206:178;
      for(const j of [cs>0?2:0,sn>0?1:3]){
        const m=(j+1)%4;
        face([floor[j],floor[m],top[m],top[j]],'hsla('+color+',48%,'+(j%2?36:27)+'%,'+(kind<2 ? .33 : .96)+')');
      }
      face(top,'hsla('+color+',55%,58%,'+(kind<2 ? .4 : 1)+')');
    }
  }
  Object.assign(W23,{audit,arrange});
  const unreadable=()=>L('无法读取本机记录，已暂停保存。请检查浏览器存储。','Cannot read local records. Saving paused. Check browser storage.');
  const conflict=()=>L('另一页已修改同一项，未覆盖。请记下当前修改，重新打开后核对。','Another tab changed this item. Nothing overwritten. Note your edits and reopen to review.');
  function savedMap(key,report=say){
    try{return W23.readSetting(key)||{}}catch{report(unreadable());return null}
  }
  // Re-read after any confirmation prompt. Merge just the edited keys.
  async function saveMap(key,base,edits,live=()=>true){
    const report=msg=>{if(live())say(msg)};
    try{
      return await W23.exclusive('settings',()=>commitMap(key,base,edits,report));
    }catch{report(W23.busy())}
  }
  function commitMap(key,base,edits,report){
    const latest=savedMap(key,report);
    if(!latest)return;
    for(const id of Object.keys(edits)){
      if(JSON.stringify(base[id])!==JSON.stringify(latest[id])&&JSON.stringify(edits[id])!==JSON.stringify(latest[id])){
        report(conflict());return;
      }
    }
    const next={...latest,...edits};
    if(!put(key,next)){report(L('保存失败','Storage failed'));return}
    report(L('已保存','Saved'));return next;
  }
  Object.assign(W23,{saveMap});
  hooks.room=live=>{
    const labels=roomNames();let saved={},current=0,r=sample(),moving=null;
    root.innerHTML=W23.coordinationNote()+note(L('每层可编辑两个矩形房间方案。单位 cm，平面上北下南。门的矩形表示开合预留区。拖动对象或输入坐标。保存仅在本机。','Two room variants per floor, cm, north up. Door rectangle reserves swing clearance. Drag or enter coordinates. Save locally.'))+
      pair(num('floor23',L('楼层','Floor'),1,-5,100,1),sel('ver23',L('方案','Plan'),['A','B']))+
      pair(num('rw',L('宽','Width'),460,80,5000),num('rh',L('进深','Depth'),360,80,5000),num('rz',L('层高','Height'),280,100,1000),num('rc',L('通道参考','Gap'),65,0,300))+
      canvas('plan23',740,530)+'<div id="checks23"></div>'+pair(sel('thing23',L('新增','New'),labels),btn('ins23',L('放入房间','Add'))) +
      '<div id="object23"></div>'+pair(btn('store23',L('保存本方案','Save variant')),btn('copy23',L('复制到另一方案','Copy to other')))+
      card(L('立体预览','3D preview'),canvas('iso23',740,450)+'<label>'+L('水平旋转','Orbit')+'<input type="range" id="yaw23" min="-180" max="180" value="-32"></label>'+
        note(L('半透明为门窗预留体积。试排固定门窗，大件优先，允许旋转。保存前可撤回。','Translucent volumes reserve doors and windows. Trial layout keeps openings fixed and rotates large items first. Undo before saving.'))+
        pair(btn('arrange23',L('试排家具','Try layout')),btn('undo23',L('撤回试排','Undo trial'))))+
      card(L('同层方案对比','Compare saved variants'),'<div id="compare23"></div>')+btn('light23',L('日照与个人陈设','Daylight & furnishings'));
    const el=$('plan23'),c=el.getContext('2d');el.className='drag23';
    const key=(flip=false)=>Number($('floor23').value)+'-'+(+$('ver23').value^Number(flip));
    const ratio=()=>Math.min(680/r.w,470/r.h);
    function draw(){
      const k=ratio(),{trouble,bad}=audit(r);model(r,bad,current);
      c.fillStyle='#081728';c.fillRect(0,0,740,530);c.save();c.translate(30,30);c.strokeStyle='#94bdcd';c.lineWidth=3;c.strokeRect(0,0,r.w*k,r.h*k);c.font='21px sans-serif';
      r.items.forEach(([kind,x,y,w,h],i)=>{
        c.fillStyle=bad.has(i)?'#a4514e':i===current?'#996d35':kind===1?'#699bb9':'#235568';c.fillRect(x*k,y*k,w*k,h*k);
        c.strokeStyle=i===current?'#ffd987':'#7bc0c7';c.strokeRect(x*k,y*k,w*k,h*k);c.fillStyle='#fff';c.fillText(labels[kind],x*k+4,y*k+22);
      });c.restore();
      $('checks23').textContent=(r.w*r.h/1e4).toFixed(2)+' m² · '+(trouble.join(' · ')||L('未检出重叠或狭缝','No overlap or narrow gap detected'))+L('。仅比较矩形间距，未验证通道连通性。','. Rectangle gaps only. Route continuity untested.');
      $('compare23').textContent=['A','B'].map((s,i)=>{
        const a=saved[Number($('floor23').value)+'-'+i];return s+' · '+(a?(a.w*a.h/1e4).toFixed(1)+' m² · '+L('提示 ','Flags ')+audit(a).trouble.length:'—');
      }).join(' / ');
    }
    function edit(){
      const item=r.items[current];
      $('object23').innerHTML=item?sel('which23',L('编辑','Edit'),r.items.map((o,i)=>(i+1)+' · '+labels[o[0]]),current)+pair(...['X','Y',L('宽','W'),L('进深','D'),L('高','H')].map((n,i)=>num('measure'+i,n,item[i+1],i<2?0:1,5000)))+btn('turn23',L('旋转 90°','Rotate'))+btn('remove23',L('移除','Remove')):'';
      if(item){
        $('which23').onchange=e=>{current=+e.target.value;edit()};
        for(let i=0;i<5;i++)$('measure'+i).onchange=e=>{if(e.target.reportValidity()){item[i+1]=+e.target.value;draw()}};
        $('turn23').onclick=()=>{[item[3],item[4]]=[item[4],item[3]];edit()};
        $('remove23').onclick=()=>{r.items.splice(current,1);current=0;edit()};
      }
      draw();
    }
    let before=null;
    $('yaw23').oninput=()=>model(r,audit(r).bad,current);
    $('arrange23').onclick=()=>{
      const trial=arrange(r),a=audit(r).trouble.length,b=audit(trial).trouble.length;
      if(b>a)return say(L('未找到提示更少的摆法，保留原案。','Kept original. Trial has more flags.'));
      before=structuredClone(r);r=trial;$('undo23').disabled=false;edit();say(L('试排，尚未保存 · 提示 ','Unsaved trial · flags ')+a+' → '+b);
    };
    $('undo23').onclick=()=>{if(before){r=before;before=null;current=0;edit();$('undo23').disabled=true;say('')}};
    function load(){
      say('');
      if(!$('floor23').reportValidity())return;
      saved=savedMap('rooms')||saved;
      before=null;$('undo23').disabled=true;r=structuredClone(saved[key()]||sample());current=0;
      ['w','h','z','clear'].forEach((p,i)=>{
        const input=$(['rw','rh','rz','rc'][i]);input.value=r[p];input.onchange=()=>{if(input.reportValidity()){r[p]=+input.value;draw()}};
      });edit();
    }
    $('ver23').onchange=$('floor23').onchange=load;
    $('ins23').onclick=()=>{if(r.items.length<80){current=r.items.push([+$('thing23').value,0,0,70,60,80])-1;edit()}};
    for(const copy of [false,true])$(copy?'copy23':'store23').onclick=async()=>{
      if([...root.querySelectorAll('input')].some(el=>!el.reportValidity()))return;
      if(saved[key(copy)]&&!confirm(L('覆盖已保存方案？','Replace saved plan?')))return;
      const id=key(copy),base=saved;
      const currentPlan=()=>live()&&saved===base&&id===key(copy);
      say(L('正在保存…','Saving…'));
      const next=await saveMap('rooms',base,{[id]:structuredClone(r)},currentPlan);
      if(next&&currentPlan()){
        // Copying to B must not mark an externally modified A as loaded.
        const source=saved[key()];
        saved=next;
        if(copy){
          if(source)saved[key()]=source;else delete saved[key()];
        }
        draw();
      }
    };
    const position=e=>{
      const rect=el.getBoundingClientRect();return [((e.clientX-rect.left)*740/rect.width-30)/ratio(),((e.clientY-rect.top)*530/rect.height-30)/ratio()];
    };
    el.onpointerdown=e=>{
      const [x,y]=position(e),i=r.items.findLastIndex(([,a,b,w,h])=>a<=x&&x<=a+w&&b<=y&&y<=b+h);
      if(i<0)return;current=i;moving=[x-r.items[i][1],y-r.items[i][2]];el.setPointerCapture(e.pointerId);edit();
    };
    el.onpointermove=e=>{
      if(!moving)return;
      const [x,y]=position(e),o=r.items[current];o[1]=Math.max(0,Math.round(x-moving[0]));o[2]=Math.max(0,Math.round(y-moving[1]));
      $('measure0').value=o[1];$('measure1').value=o[2];draw();
    };
    el.onpointercancel=el.onpointerup=()=>{moving=null};
    $('light23').onclick=()=>open('art');load();
  };
  hooks.art=live=>{
    const {chart,home,members,marks,rooms}=east23.data(),base=clampDay(home?.date||day());
    root.innerHTML=W23.coordinationNote()+disclaimer()+note((chart?L('当前命盘','Active chart'):L('未填生辰','No chart'))+' · '+(home?esc(home.siteName):L('未分析住宅','No home analysis')))+pair(btn('toHome',L('分析住宅','Set home')),btn('toChart',L('排盘','Chart')))+
      pair(sel('who23',L('参考人','Person'),[L('本人','Self'),...members.map(m=>m.name)]),sel('whichRoom',L('房间','Room'),rooms,Harmony.roomIndex(home)),
        sel('pref23',L('色材偏好','Material palette'),[L('自动','Auto'),...Array.from({length:5},(_,i)=>element(i))]),
        sel('style23',L('风格','Style'),L(['简约','中式','自然'],['Minimal','Chinese','Natural'])),
        sel('lightArt',L('现场光线','Lighting'),L(['计算','强光','昏暗','散射光'],['Auto','Bright','Dim','Diffuse'])),
        num('budget23',L('总预算 ¥','Budget ¥'),300,0,1000000))+
      '<label><input type="checkbox" id="safe23" checked> '+L('儿童或宠物活动区 · 排除易碎品和植物','Child or pet area · exclude fragile items and plants')+'</label>'+
      '<label>'+L('年度与月度推演','Year and month')+'<input type="range" min="0" max="2387" value="'+((+base.slice(0,4)-1901)*12+Number(base.slice(5,7))-1)+'" id="ym23"></label>'+
      pair(btn('prevArt','− 1'),btn('nextArt','＋ 1'))+'<div id="artList"></div>';
    $('toHome').onclick=()=>open('home');$('toChart').onclick=()=>open('chart');
    const baseCosts=savedMap('costs')||{},price={...baseCosts};
    function update(){
      const i=+$('ym23').value,year=1901+Math.floor(i/12),month=i%12+1,date=year+'-'+String(month).padStart(2,'0')+'-15';
      const owner=+$('who23').value,person=owner?members[owner-1]:chart,room=+$('whichRoom').value,budget=Math.max(0,+$('budget23').value);
      const h=home&&F.analyze({...home,date});
      const state=Harmony.design({chart:person,home:h,members,marks,room,phase:+$('pref23').value-1,safe:$('safe23').checked,free:!budget,light:+$('lightArt').value});
      const flight=h&&Dwelling.flying(h,h.period),g=state.sector,az=g?.az??h?.facing??0;
      const picks=state.picks,style=+$('style23').value;
      const factors=person?note(L('八字参考 ','BaZi reference ')+person.p.map(o=>o.pair).join(' ')+' · '+L('田宅宫 ','Property ')+(person.z.palaces.find(p=>p.role===9)?.main.join(' / ')||'—')+' · '+L('推荐色系 ','Palette ')+element(state.target)):'';
      let seasons='',grid='';
      if(h){
        seasons=[3,6,9,12].map(m=>{const d=year+'-'+String(m).padStart(2,'0')+'-21';return m+' · '+(F.sunlight({...h,date:d}).minutes/60).toFixed(1)+' h'}).join(' / ');
        const gz=person&&year>=person.b.local.getYear()?T.ziwei(person.b.local,person.female?'F':'M',year,month):null;
        grid=card(date+' · '+L('年星 / 月星 · 北朝上','Year / month · north up'),'<div class="grid23">'+[6,1,8,7,5,3,2,9,4].map(p=>{
          const s=flight.cells[p-1],area=F.sectors.find(o=>o.number===p);
          return '<div'+(state.pos===p?' class="chosen23"':'')+'>'+(area?compass(area.az):L('中','Center'))+'<br>'+s.annual+' / '+s.monthly+'</div>';
        }).join('')+'</div>'+note((gz?L('流年命宫 ','Annual palace ')+gz.palaces[gz.annual].name+' · ':'')+L('本月建议 ','This month ')+([2,5].includes(flight.cells[state.pos-1].monthly)?L('沿用已有物件，简化桌面。','Keep the arrangement simple.'):L('试换小面积色彩，不必搬动家具。','Try a small accent. Leave furniture in place.')))+
          note(L('固定窗向的几何直射时长 ','Geometric direct sunlight ')+(h.sun.minutes/60).toFixed(1)+' h · '+seasons)+note(L('长期开窗通道与动线优先。阴晴、周边新建筑及室内反射未计入。','Keep paths clear. Weather, new buildings and reflections are excluded.')));
      }
      const palette=L(['木质或绿色','暖红织物','陶土或砂色','金属或浅灰','深蓝纹样'],['Wood or green','Warm textile','Clay or sand','Metal or pale gray','Deep blue motif']);
      const styleTip=L(['简约 · 单色小物，保留大块留白。','中式 · 以木色作底，选一处呼应窗框或屏风。','自然 · 选低饱和色和哑光纹理，避免反光。'],['Minimal · a single accent and open space.','Chinese · echo timber screens or frames with a wood tone.','Natural · muted colours and low-glare textures.'])[style];
      const width=[12,22,18][style],size=room===3?Math.min(width,14):width;
      const people=members.map(m=>{
        const areas=marks.filter(v=>v.type===m.space).map(v=>F.sectors.find(s=>s.number===v.p)).filter(Boolean);
        const gua=F.person(m.b,m.female).gua;
        const ranked=areas.sort((a,b)=>Number(b.east===gua.east)-Number(a.east===gua.east));
        const area=ranked[0];
        const tip=area?L('已标记房间参考 ','Marked room ')+compass(area.az)+' '+area.az+'°'+(ranked.length>1?L(' · 同用途时先列同组卦位',' · same group first among equal uses'):''):
          L('可先在住宅户型中标记常用房间。','Mark the preferred room on the floor plan.');
        return note(esc(m.name)+' · '+rooms[m.space]+' · '+gua.name+' · '+tip);
      }).join('')+(members.length?note(L('房间分配优先满足采光、通行和日常用途。','Prioritize light, access and daily activities.')):'');
      $('artList').innerHTML=grid+card(rooms[room]+' · '+L('个人参考','Selection'),factors+note(styleTip)+note(L('优先位置 ','Suggested area ')+(g?compass(az)+' '+g.name+' '+az+'°':L('房间中央','Center'))+L(' · 朝向房间内侧。摆件本体材质以图鉴为准。',' · Face inward. Check the item description for materials.'))+people)+
        (picks.length?'':note(L('暂无符合全部条件的物件。保留原有家具即可。','No matching items. Keep the existing furnishings.')))+picks.map((d,j)=>card(L(d.zh,d.en),'<div style="max-width:98px;margin:auto">'+decor23.art(d)+'</div>'+note(L(d.story,d.origin))+note(L(d.tip,d.placement))+
          note((d.object?L('试摆宽度约 ','Try width ≈ ')+size+' cm · ':'')+palette[d.phase]+' · '+L('避开门扇、窗扇和狭窄通道，可用已有同色物件替代。','Avoid door and window arcs and narrow paths. Reuse an existing colour match.'))+
          (d.object?num('cost'+j,L('计划支出 ¥','Planned cost ¥'),Number(price[d.id])||0,0,1000000):note(L('零购置','No purchase')))+btn('try'+j,L('实景试摆','AR preview')))).join('')+
        '<p id="total23"></p>'+btn('saveCosts',L('本机保存预算明细','Save planned costs'))+btn('roomStudio',L('实测尺寸','Floor plan'));
      const sum=()=>{
        const total=picks.reduce((a,d,j)=>a+(d.object?Math.max(0,+$('cost'+j).value):0),0);
        $('total23').textContent='¥ '+total.toFixed(2)+' / '+budget+(total>budget?L(' · 超支，建议先采用零购置方案',' · Over budget. Consider reuse.'):'');
      };
      picks.forEach((d,j)=>{
        if(d.object)$('cost'+j).oninput=()=>{const field=$('cost'+j);if(field.validity.valid)price[d.id]=+field.value;sum()};
        $('try'+j).onclick=()=>{$('work23').close();east23.preview(d.id)};
      });
      const saveButton=$('saveCosts');
      saveButton.onclick=async()=>{
        for(const [j,d] of picks.entries())if(d.object){
          const field=$('cost'+j);
          if(!field.reportValidity())return;
          price[d.id]=+field.value;
        }
        const edits=Object.fromEntries(Object.entries(price).filter(([id,v])=>v!==(baseCosts[id]??0)));
        if(!Object.keys(edits).length)return say(L('预算无变化','No cost changes'));
        saveButton.disabled=true;say(L('正在保存…','Saving…'));
        if(await saveMap('costs',baseCosts,edits,()=>live()&&saveButton===$('saveCosts')))Object.assign(baseCosts,edits);
        saveButton.disabled=false;
      };
      $('roomStudio').onclick=()=>open('room');sum();
    }
    for(const id of ['whichRoom','who23','pref23','safe23','lightArt','style23','budget23','ym23'])$(id).onchange=update;
    $('ym23').oninput=update;
    $('nextArt').onclick=()=>{$('ym23').stepUp();update()};$('prevArt').onclick=()=>{$('ym23').stepDown();update()};update();
  };
})();
