// Chart conventions are explicit here so birth calculations never depend on
// the device time zone or the observation site's current offset.
const Tradition=(()=>{
  const gan='甲乙丙丁戊己庚辛壬癸',zhi='子丑寅卯辰巳午未申酉戌亥';
  const mod=(n,m=12)=>((n%m)+m)%m;
  const mansions='角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸';
  const anchors=[65474,69427,72622,78265,80112,82514,88635,92041,100345,102618,106278,109074,113963,1067,4463,8903,12719,17499,20889,26207,26727,30343,41822,42313,46390,48356,53740,59803];
  const reference=anchors.map(id=>catalog.find(s=>s.id===id));
  const halls='命宫 兄弟 夫妻 子女 财帛 疾厄 迁移 交友 官禄 田宅 福德 父母'.split(' ');
  const major='紫微 天机 太阳 武曲 天同 廉贞 天府 太阴 贪狼 巨门 天相 天梁 七杀 破军'.split(' ');
  const transformations=[
    '廉贞 破军 武曲 太阳','天机 天梁 紫微 太阴','天同 天机 文昌 廉贞','太阴 天同 天机 巨门',
    '贪狼 太阴 右弼 天机','武曲 贪狼 天梁 文曲','太阳 武曲 太阴 天同','巨门 太阳 文曲 文昌',
    '天梁 紫微 左辅 武曲','破军 巨门 太阴 贪狼'
  ].map(x=>x.split(' '));
  const stamp=ms=>new Date(ms).toISOString().slice(0,16);
  function lunar(ms){
    const d=new Date(ms);
    return Solar.fromYmdHms(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()).getLunar();
  }
  function birth(localTime,zone){
    const wall=Date.parse(localTime+'Z');
    if(!Number.isFinite(wall)||stamp(wall)!==localTime||localTime<'1901'||localTime>='2100'||!Number.isFinite(zone)||zone< -12||zone>14)throw Error('date');
    const epoch=wall-zone*3600000;
    return {wall,epoch,local:lunar(wall),china:lunar(epoch+28800000)};
  }
  function pillars(b,midnight=0){
    // Exact Li Chun and monthly jie in UTC+8, day boundary at local midnight.
    const dt=b.solar?.corrected??b.wall;
    const localDay=midnight===1&&new Date(dt).getUTCHours()===23?lunar(dt+3600000):b.local;
    const u=LunarUtil,day=localDay.getDayInGanZhi(),dm=day[0],hour=b.local.getTimeZhiIndex();
    const time=gan[(gan.indexOf(dm)*2+hour)%10]+zhi[hour];
    return [b.china.getYearInGanZhiExact(),b.china.getMonthInGanZhiExact(),day,time].map((pair,i)=>{
      const [g,z]=pair;
      return {pair,wx:u.WU_XING_GAN[g]+u.WU_XING_ZHI[z],sound:u.NAYIN[pair],
        relation:i===2?'日主':u.SHI_SHEN[dm+g],hidden:u.ZHI_HIDE_GAN[z].map(k=>[k,u.SHI_SHEN[dm+k]])};
    });
  }
  function ziwei(l,sex,year,month){
    // All palace indices start at 子. Leap months repeat the numbered month.
    const stem=l.getYearGanIndex(),branch=l.getYearZhiIndex(),hr=l.getTimeZhiIndex(),m=Math.abs(l.getMonth()),day=l.getDay();
    const soul=mod(2+m-1-hr),body=mod(2+m-1+hr);
    const pair=i=>gan[(stem*2+2+mod(i-2))%10]+zhi[i];
    const element=LunarUtil.NAYIN[pair(soul)].slice(-1);
    const bureau='__水木金土火'.indexOf(element);
    const pad=mod(-day,bureau);
    const emperor=mod(2+(day+pad)/bureau-1+(pad%2?-pad:pad)),treasury=mod(4-emperor);
    const step=(stem%2===0)===(sex==='M')?1:-1;
    const age=year-l.getYear()+1,annual=mod(year-4),monthly=mod(annual-m+hr+month);
    const palaces=Array.from({length:12},(_,i)=>({
      index:i,role:mod(soul-i),name:halls[mod(soul-i)],pair:pair(i),main:[],minor:[],
      start:bureau+mod((i-soul)*step)*10
    }));
    [0,-1,-3,-4,-5,-8,0,1,2,3,4,5,6,10].forEach((off,i)=>{
      palaces[mod((i<6?emperor:treasury)+off)].main.push(major[i]);
    });
    const lu=[2,3,5,6,5,6,8,9,11,0][stem];
    const support={'左辅':4+m-1,'右弼':10-m+1,'文昌':10-hr,'文曲':4+hr,
      '天魁':[1,0,11,11,1,0,1,6,3,3][stem],'天钺':[7,8,9,9,7,8,7,2,5,5][stem],
      '禄存':lu,'天马':[2,11,8,5][branch%4],'擎羊':lu+1,'陀罗':lu-1,
      '火星':[2,3,1,9][branch%4]+hr,'铃星':(branch%4===2?3:10)+hr,'地空':11-hr,'地劫':11+hr};
    for(const [name,k] of Object.entries(support))palaces[mod(k)].minor.push(name);
    const decade=palaces.find(p=>age>=p.start&&age<p.start+10);
    return {soul,body,element,bureau,palaces,age,annual,monthly,decade,step,changes:transformations[stem],
      annualChanges:transformations[mod(year-4,10)],monthlyChanges:transformations[mod((year-4)*2+month+1,10)]};
  }
  function mansionFor(ra,starts){
    // Unequal arcs, measured eastward from each reference star, including
    // the wrap from the last reference to the first.
    const diffs=starts.map(s=>mod(ra-s,360)),deg=Math.min(...diffs);
    return {index:diffs.indexOf(deg),deg};
  }
  function luminaries(ms){
    const date=new Date(ms),rot=A.Rotation_EQJ_EQD(date).rot;
    const ra=vec=>{const [x,y]=rotate(rot,vec);return mod(Math.atan2(y,x)/rad,360)};
    const starts=reference.map(s=>ra(s.vector));
    const base=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].map(id=>{
      const v=A.GeoVector(id,date,true);
      return {id,lon:A.Ecliptic(v).elon,...mansionFor(ra([v.x,v.y,v.z]),starts)};
    });
    const t=(ms-Date.UTC(2000,0,1,12))/3155760000000;
    const node=125.0445479-1934.1362891*t+.0020754*t*t+t**3/467441;
    const apogee=83.3532465+4069.0137287*t-.01032*t*t-t**3/80053+180;
    // Symbolic 28-year cycle fitted to a published example, not an ephemeris.
    const qi=175.902+(ms-Date.UTC(2026,11,14,3,28))*360/(28*365.2422*86400000);
    for(const longitude of [node,node+180,apogee,qi]){
      const lon=mod(longitude,360);
      const vec=rotate(A.Rotation_ECT_EQJ(date).rot,unit(lon,0));
      base.push({lon,...mansionFor(ra(vec),starts)});
    }
    return base;
  }
  // Binary line order is bottom first. Qian = 111, Dui = 110, ... Kun = 000.
  function lookup(bits){
    const tri=i=>8-bits[i]*4-bits[i+1]*2-bits[i+2];
    const key=''+tri(3)+tri(0);
    return classicChanges.findIndex(h=>h[0]===key);
  }
  function readLines(rows){
    if(rows.length!==6||!rows.every(x=>[6,7,8,9].includes(x)))throw Error('lines');
    const bits=rows.map(x=>x%2),moves=rows.flatMap((x,i)=>x===6||x===9?[i]:[]);
    return {rows,moves,original:lookup(bits),changed:lookup(bits.map((b,i)=>moves.includes(i)?1-b:b)),
      inner:lookup([1,2,3,2,3,4].map(i=>bits[i]))};
  }
  function plum(a,b,moving=a+b){
    const bits=n=>[4,2,1].map(bit=>+!!(mod(-n,8)&bit));
    return readLines([...bits(b),...bits(a)].map((v,i)=>i===mod(moving-1,6)?6+3*v:8-v));
  }
  function byTime(l){
    const top=l.getYearZhiIndex()+1+Math.abs(l.getMonth())+l.getDay(),bottom=top+l.getTimeZhiIndex()+1;
    return plum(top,bottom,bottom);
  }
  function toss(){
    const coins=crypto.getRandomValues(new Uint8Array(3));
    return 6+coins.reduce((n,v)=>n+(v&1),0);
  }
  return {transformations,gan,zhi,mod,mansions,anchors,reference,halls,major,stamp,lunar,birth,pillars,ziwei,mansionFor,luminaries,readLines,plum,byTime,toss};
})();
