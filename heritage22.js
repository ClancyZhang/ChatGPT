// Time-dependent equatorial sectors and historical observations share the sky clock.
const HeritageSky=(()=>{
  const T=Tradition;
  const tales=[
    ['苍龙探出双角，春夜的田野有了新的时钟。','The dragon raises its horns above the spring fields.'],
    ['龙颈越过东方的山，四颗星托起它的头。','Four stars hold the dragon’s head above the hills.'],
    ['龙足下是一方天台，像宫室落下的第一块基石。','Beneath the dragon lies a foundation stone.'],
    ['四星列作龙腹的房舍，古人也在这里寻找天驷。','Four stars form a chamber, also imagined as a team of horses.'],
    ['赤色的大火西移，古人由此感受暑气将退。','The westward shift of the Great Fire heralds cooler evenings.'],
    ['弯长的龙尾扫过银河，尾梢没入繁星。','The dragon’s curved tail sweeps the Milky Way.'],
    ['风起时，想象天上的簸箕扬起一河星尘。','A heavenly basket winnows a river of stardust.'],
    ['南斗像一柄舀水的勺，遥望北方的另一柄斗。','A southern ladle faces its distant northern counterpart.'],
    ['牛宿牵着农耕的记忆，故事中的牛郎星却在河鼓。','The Ox recalls farming. The legendary cowherd belongs to River Drum.'],
    ['天上的织作有两处地标，女宿与织女星各有位置。','The Maiden and the Weaver mark different parts of the sky.'],
    ['两颗星之间留出空庭，仿佛等候夜行的人归来。','A courtyard between two lights awaits a returning traveller.'],
    ['屋脊在夜色中升起，三颗星搭出高处的轮廓。','Three lights trace a rooftop in the night.'],
    ['营室升起时，人们仰望星辰，为居所辨认方向。','The House once helped people orient their dwellings.'],
    ['把相邻的室宿和壁宿连起来，就像补齐了一座天宫。','Wall and House complete a palace in the sky.'],
    ['众星围成曲折足迹，白虎正在天河边行走。','A chain of lights follows the White Tiger’s steps.'],
    ['三颗亮点像一道收拢的绳结，把散落的牲群聚在一起。','Three lights gather a scattered flock.'],
    ['白虎的胃被想作仓廪，盛着秋收后的谷物。','The tiger’s stomach becomes a granary after harvest.'],
    ['一小簇星聚成微光，古人叫它昴，今天也称昴星团。','A compact glow called Mao is the Pleiades cluster.'],
    ['猎网张开，网口旁一颗橙红色的星格外显眼。','The hunting net opens beside a bright orange star.'],
    ['小小的鸟喙靠近猎户肩头，和参宿挨得极近。','A small beak sits close to Orion’s shoulder.'],
    ['参宿与心宿一升一落，诗人借参商写久别。','Shen and Shang, far apart in the sky, evoke long separation.'],
    ['东井像一座取水的井，星河在井旁流过。','The Milky Way passes a celestial well.'],
    ['四星间的一团朦胧微光，双筒镜下会分成许多星。','A faint central haze resolves into stars in binoculars.'],
    ['朱雀颈边垂着柳枝，长长的星列向南弯去。','A curved willow branch rests beside the Vermilion Bird.'],
    ['南天一颗亮星领着星列，像飞鸟颈上的珠子。','A bright southern light hangs like a bead on the bird’s neck.'],
    ['六颗星张开，像朱雀在吞咽银河的水。','Six lights spread as if the bird were drinking from the sky.'],
    ['朱雀展开宽阔的双翼，翼下藏着许多暗星。','The bird spreads wide wings filled with faint stars.'],
    ['四星围出车舆，仿佛载着朱雀走完一圈天路。','Four stars form the carriage at the end of the bird’s journey.']
  ];
  let snapshot,starts=[],curves=[],highlighted=-1;
  function sectors(date){
    const rot=A.Rotation_EQJ_EQD(date).rot;
    return T.reference.map(star=>{
      const [x,y]=rotate(rot,star.vector);
      return Pointing.wrap(Math.atan2(y,x)/rad);
    });
  }
  function about(i){
    const start=sectors(new Date(instant)),width=Math.min(...start.map(a=>Pointing.wrap(a-start[i])||360));
    const id=T.anchors[i],g=guideStars.get(id),skyName=A.Constellation(g.ra/15,g.dec).name;
    return '<h3>'+tr('星宿故事 · 依传统意象改写','A vignette inspired by tradition')+'</h3><p>'+tr(...tales[i])+'</p>'+
      '<small>'+tr('古籍参照 ','Classical context ')+'<a target="_blank" rel="noreferrer" href="https://zh.wikisource.org/wiki/晉書/卷011">《晋书·天文志上》</a> · <a target="_blank" rel="noreferrer" href="https://zh.wikisource.org/wiki/史記/卷027">《史记·天官书》</a></small>'+
      '<p>'+tr('现代对照 · 距星 ','Reference star · ')+[skyName,starsEn[id],...starCodes(id),'HIP '+id].filter(Boolean).join(' · ')+'<br>'+
      tr('按当日赤经从 ','Of-date RA from ')+start[i].toFixed(2)+'°'+tr(' 向东延伸 ',' eastward by ')+width.toFixed(2)+'°'+tr('。以距星分界，非星座疆界。',' · reference meridians, not constellation borders.')+'</p>';
  }
  function grid(c,project){
    if(!$('xiuGrid').checked)return;
    if(snapshot!==sky){
      snapshot=sky;const date=new Date(instant),inv=A.Rotation_EQD_EQJ(date).rot;
      starts=sectors(date);
      curves=starts.map(a=>Array.from({length:73},(_,j)=>horizontal(sky.matrix,rotate(inv,unit(a,j*2.5-90)))));
    }
    c.save();c.font='12px system-ui';c.textAlign='center';
    for(const [i,path] of curves.entries()){
      const on=highlighted===i;
      let prev,tag;
      c.beginPath();
      for(const h of path){
        const p=h.alt>0&&project(h);
        if(p&&prev)c.lineTo(p.x,p.y);else if(p)c.moveTo(p.x,p.y);
        if(p&&(!tag||Math.abs(h.alt-28)<tag.d))tag={...p,d:Math.abs(h.alt-28)};
        prev=p;
      }
      c.lineWidth=on?2:1;c.strokeStyle=on?'#ffe4a0':'#ffcb8159';c.stroke();
      if(tag&&(on||zoom>=2||i%2===0)){c.fillStyle=on?'#ffe7bc':'#e2b671';c.fillText(T.mansions[i],tag.x,tag.y)}
    }
    c.restore();
  }
  function comet(t){
    for(const [start,rows] of halleySeries){
      const day=(t-Date.parse(start+'T00:00Z'))/86400000;
      if(day<0||day>rows.length-1)continue;
      const i=Math.min(rows.length-2,Math.floor(day)),f=day-i,[ra,d]=rows[i],[r2,d2]=rows[i+1];
      return unit(ra+Pointing.delta(r2,ra)*f,d+(d2-d)*f);
    }
  }
  function history(c,project){
    const vec=comet(instant);if(!vec||follow)return;
    const h=horizontal(sky.matrix,vec);
    $('status').textContent=tr('哈雷彗星 · ','Halley · ')+compass(h.az)+' '+h.alt.toFixed(1)+'°';
    let prev;
    for(let j=12;j>=0;j--){
      const v=comet(instant-j*86400000);if(!v)continue;
      const q=horizontal(sky.matrix,v),p=q.alt>0&&project(q);
      if(p&&prev)line(c,prev.x,prev.y,p.x,p.y,'#70f3ddaa',1);
      if(p)dot(c,p.x,p.y,j?1.6:4,'#91e9dc');prev=p;
      if(!j&&p){c.fillStyle='#b1fff2';c.fillText(tr('哈雷','Halley'),p.x,p.y-9)}
    }
  }
  function replay(i){
    if(i<2){
      const t=fromLocal(i?'1910-05-21T20:00':'1066-04-28T20:00');
      // Prefer a visible moment around the encounter, without changing the site.
      let best=t,score=-Infinity;
      for(let j=-48;j<=48;j++){
        const time=t+j*1800000,v=comet(time);if(!v)continue;
        const p=Events.position({vector:v},time),sun=Events.position({id:'Sun'},time).alt;
        const quality=(p.alt>0&&sun< -6?200:0)+p.alt-4*Math.max(0,sun+12)-Math.abs(j)*.12;
        if(quality>score){score=quality;best=time}
      }
      $('timeStride').value='1440';change(best);skyTools.travel(true);return;
    }
    const key=i===2?'1868-08-17':'1941-09-20';
    const global=A.SearchGlobalSolarEclipse(new Date(key)),localEvent=A.SearchLocalSolarEclipse(new Date(key),obs);
    const peak=+global.peak.date,localPeak=+localEvent.peak.time.date,here=Math.abs(localPeak-peak)<86400000;
    $('timeStride').value='5';change(here?localPeak:peak);skyTools.travel(true);
  }
  function eclipse(c,project){
    if(follow)return;
    const today=day();
    if(!['1941-09-21','1868-08-18','1941-09-20','1868-08-17','1941-09-22','1868-08-19'].includes(today))return;
    const sun=mapObject('Sun'),moon=mapObject('Moon');
    const d=separation(sun,moon);
    const label=tr('日食回放 · 本地日月角距 ','Solar eclipse · local separation ')+d.toFixed(2)+'°';
    $('status').textContent=label;
    if(sun.alt<=0||d>1.5)return;
    const p=project(sun);if(!p)return;
    const q=project(moon);
    if(!q)return;
    const date=new Date(instant),theta=Math.atan2(q.y-p.y,q.x-p.x);
    const radius=(id,r)=>Math.asin(r/(149597870.7*A.Equator(id,date,obs,true,true).dist))/rad;
    const k=24/radius('Sun',695700);
    c.save();c.beginPath();c.arc(p.x,p.y,24,0,tau);c.fillStyle='#ffdc8d';c.fill();c.clip();
    dot(c,p.x+Math.cos(theta)*d*k,p.y+Math.sin(theta)*d*k,radius('Moon',1737)*k,'#132034');c.restore();
  }
  function separation(a,b){
    const av=Pointing.direction(a.az,a.alt),bv=Pointing.direction(b.az,b.alt);
    return Math.acos(Math.max(-1,Math.min(1,av.reduce((s,v,i)=>s+v*bv[i],0))))/rad;
  }
  return {about,sectors,comet,replay,highlight(i){highlighted=i},draw(c,project){grid(c,project);history(c,project);eclipse(c,project)}};
})();
