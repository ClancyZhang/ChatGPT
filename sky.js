// All coordinates are geometric, without atmospheric refraction.
const A = Astronomy, rad = Math.PI / 180, tau = Math.PI * 2;
const $ = id => document.getElementById(id);
const names = {
  11767:'北极星',32349:'天狼星',30438:'老人星',69673:'大角星',71683:'南门二',91262:'织女星',
  24608:'五车二',24436:'参宿七',37279:'南河三',7588:'水委一',27989:'参宿四',68702:'马腹一',
  97649:'牛郎星',60718:'十字架二',21421:'毕宿五',65474:'角宿一',80763:'心宿二',37826:'北河三',
  113368:'北落师门',62434:'十字架三',102098:'天津四',49669:'轩辕十四',33579:'弧矢七',
  36850:'北河二',61084:'十字架一',85927:'尾宿八',25336:'参宿五',25428:'五车五',45238:'南船五',
  26311:'参宿二',109268:'鹤一',26727:'参宿一',54061:'天枢',53910:'天璇',58001:'天玑',
  59774:'天权',62956:'玉衡',65378:'开阳',67301:'摇光',113881:'室宿二',113963:'室宿一',
  677:'壁宿二',1067:'壁宿一',3179:'王良四',8886:'阁道二',15863:'天船三',9884:'娄宿三',
  17702:'昴宿六',25930:'参宿三',27366:'参宿六',30324:'军市一',
  100751:'孔雀十一',86228:'尾宿五',90185:'箕宿三',87833:'天棓四',72607:'北极二'
};
const bodies = {
  Moon:['月球','#fff0c8'],Mercury:['水星','#c9b5a9'],Venus:['金星','#ffde9d'],
  Mars:['火星','#ff976b'],Jupiter:['木星','#f1c195'],Saturn:['土星','#f2d49c'],
  Uranus:['天王星','#a1e1e3'],Neptune:['海王星','#81abff'],Sun:['太阳','#ffcc70']
};
const cn = {};
'仙女 唧筒 天燕 宝瓶 天鹰 天坛 白羊 御夫 牧夫 雕具 鹿豹 巨蟹 猎犬 大犬 小犬 摩羯 船底 仙后 半人马 仙王 鲸鱼 蝘蜓 圆规 天鸽 后发 南冕 北冕 乌鸦 巨爵 南十字 天鹅 海豚 剑鱼 天龙 小马 波江 天炉 双子 天鹤 武仙 时钟 长蛇 水蛇 印第安 蝎虎 狮子 小狮 天兔 天秤 豺狼 天猫 天琴 山案 显微镜 麒麟 苍蝇 矩尺 南极 蛇夫 猎户 孔雀 飞马 英仙 凤凰 绘架 双鱼 南鱼 船尾 罗盘 网罟 天箭 人马 天蝎 玉夫 盾牌 巨蛇 巨蛇 六分仪 金牛 望远镜 三角 南三角 杜鹃 大熊 小熊 船帆 室女 飞鱼 狐狸'.split(' ').forEach((name,i)=>cn[figures[i][0]]=name+'座');
const compass = az => tr(['北','东北','东','东南','南','西南','西','西北'],['N','NE','E','SE','S','SW','W','NW'])[Math.round(az/45)%8];
function unit(ra,dec){
  const r=ra*rad,d=dec*rad;
  return [Math.cos(r)*Math.cos(d),Math.sin(r)*Math.cos(d),Math.sin(d)];
}
function rotate(m,[x,y,z]){
  return [0,1,2].map(i=>x*m[0][i]+y*m[1][i]+z*m[2][i]);
}
function horizontal(m,xyz){
  // Astronomy Engine's HOR basis is north, west, up.
  const [n,w,u]=rotate(m,xyz);
  return {alt:Math.asin(Math.max(-1,Math.min(1,u)))/rad, az:(360+Math.atan2(-w,n)/rad)%360};
}
const catalog=stars.map(([id,ra,dec,mag,bv])=>({
  id,mag,get name(){return (typeof eastern!=='undefined'&&eastern&&traditionalNames[id])||tr(names[id],starsEn[id])||'HIP '+id},vector:unit(ra,dec),
  color:bv>1.3?'#ffbb89':bv>0.7?'#ffe3bc':bv<0?'#b7d6ff':'#f0f6ff'
}));
// Immutable ENU snapshot for local image matching. Derive from the captured
// sky matrix rather than catalog.alt/az, which skyAt updates in place. Solar
// system objects are intentionally excluded from fixed-star correspondences.
function SkyImageCatalog(snapshot=sky,{maxMagnitude=5.5,minAltitude=8}={}){
  const matrix=snapshot?.matrix;
  if(!Array.isArray(matrix)||matrix.length!==3||!matrix.every(row=>
    Array.isArray(row)&&row.length===3&&row.every(Number.isFinite))||
    ![maxMagnitude,minAltitude].every(Number.isFinite)||minAltitude<-90||minAltitude>90)return [];
  const floor=Math.sin(minAltitude*rad),result=[];
  for(const star of catalog){
    if(!Number.isFinite(star.mag)||star.mag>maxMagnitude)continue;
    const [n,w,u]=rotate(matrix,star.vector);
    if(![n,w,u].every(Number.isFinite)||u<floor)continue;
    result.push({id:star.id,mag:star.mag,v:[-w,n,u]});
  }
  return result;
}
const patterns=figures.map(([id,rank,paths])=>({get name(){return tr(cn[id],constellationsEn[id])},rank:+rank,paths:paths.map(path=>path.map(p=>unit(...p)))}));
const galactic=A.Rotation_GAL_EQJ().rot;
const band=Array.from({length:180},(_,i)=>rotate(galactic,unit(i*2,0)));
function skyAt(date,obs){
  const matrix=A.Rotation_EQJ_HOR(date,obs).rot;
  const planets=Object.entries(bodies).map(([id,[name,color]])=>{
    const eq=A.Equator(id,date,obs,true,true);
    const pos=A.Horizon(date,obs,eq.ra,eq.dec);
    return {id,name:tr(name,id),color,alt:pos.altitude,az:pos.azimuth,mag:A.Illumination(id,date).mag};
  });
  for(const star of catalog) Object.assign(star,horizontal(matrix,star.vector));
  return {matrix,planets,phase:A.MoonPhase(date),lit:A.Illumination('Moon',date).phase_fraction};
}
let mapHeading=0,motionPose=null;
function xy(p,r){
  const d=r*(90-p.alt)/90;
  return {x:-d*Math.sin((p.az-mapHeading)*rad),y:-d*Math.cos((p.az-mapHeading)*rad)};
}
function dot(c,x,y,r,color){
  c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill();
}
function ring(c,x,y,r,color,w=1){
  c.beginPath(); c.arc(x,y,r,0,tau); c.strokeStyle=color; c.lineWidth=w; c.stroke();
}
function line(c,x,y,X,Y,color,w=1){
  c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); c.strokeStyle=color; c.lineWidth=w; c.stroke();
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(c,x,y,r,g);
}
// A north-up, schematic Moon. Project a sunlit sphere onto the visible disk.
function moon(canvas,phase){
  const c=canvas.getContext('2d'),n=canvas.width,im=c.createImageData(n,n);
  const s=Math.sin(phase*rad), t=-Math.cos(phase*rad);
  const maria=[[-.24,-.48,.31],[-.6,-.18,.28],[-.64,.15,.18],[-.36,.28,.18],[.21,-.34,.22],[.45,-.13,.21],[.65,.1,.13],[.76,-.3,.12],[.39,.22,.11],[-.17,.09,.12]];
  for(let i=0;i<n*n;i++){
    const x=((i%n)+.5)*2/n-1,y=(Math.floor(i/n)+.5)*2/n-1;
    if(x*x+y*y>=1)continue;
    const z=Math.sqrt(1-x*x-y*y),l=x*s+z*t;
    const noise=(Math.sin(45*x+9*Math.sin(y*15))+Math.cos(33*y-7*Math.sin(x*20)))*.018;
    const q=Math.sin(i*12.9898)*43758.5453%1;
    const sea=maria.some(([a,b,r])=>Math.hypot(x-a,y-b)<r+noise+.018*q);
    const albedo=(sea?.73:1)+noise+q*.075;
    const light=l>0? (145+105*Math.pow(l,.45))*albedo:37*albedo;
    im.data.set(l>0?[light,light*.965,light*.89,255]:[light,light*1.2,light*1.55,255],4*i);
  }
  c.putImageData(im,0,0);
}
function sprite(canvas,obj){
  const c=canvas.getContext('2d'),color=obj.color;
  c.translate(40,40);
  if(obj.vector){
    glow(c,0,0,37,color+'85');
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle=color;c.beginPath();c.moveTo(-4,0);c.lineTo(0,-24);c.lineTo(4,0);c.fill()}
    dot(c,0,0,6,'#fff');return;
  }
  c.rotate(-.34);
  const sat=obj.id==='Saturn',r=sat?19:24;
  dot(c,0,0,r,color);c.save();c.clip();
  if(obj.id==='Jupiter'||sat){
    for(const [h,w,a] of [[-16,5,.4],[-8,3,.85],[-3,5,.5],[7,6,.88],[16,3,.5]]){
      c.fillStyle='rgba(154,79,45,'+a*(sat?.38:1)+')';c.fillRect(-25,h,50,w);
      c.fillStyle='#ffffff80';c.fillRect(-25,h-2,50,2);
    }
  }
  const g=c.createRadialGradient(-11,-12,1,-10,-12,38);
  g.addColorStop(0,'#ffffff70');g.addColorStop(.55,'#ffffff00');g.addColorStop(1,'#040917cc');
  dot(c,0,0,r,g);c.restore();
  if(sat){c.beginPath();c.ellipse(0,0,35,9,0,-.96,Math.PI+.96);c.strokeStyle='#dbc39e';c.lineWidth=5;c.stroke()}
}
let zoom=1,panX=0,panY=0,hits=[],selected=null,sky;
function chartRadius(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  return Math.max(40,Math.min(w/2-(w<580?35:48),h/2-(w<580?82:42)))*zoom;
}
// Any point up to the horizon can reach the centre, even at 1×.
function limitPan(radius){
  const distance=Math.hypot(panX,panY);
  if(distance>radius){panX*=radius/distance;panY*=radius/distance}
}
function draw(){
  const canvas=$('sky'),c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.style.touchAction='none';
  const magnification=Number(zoom.toFixed(1))+'×';
  if($('reset').textContent!==magnification)$('reset').textContent=magnification;
  $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=12;
  if(motionPose){motionMap.render(canvas,c,w,h);return}
  const ratio=Math.min(3,window.devicePixelRatio||1),mobile=w<580;
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const r=chartRadius(canvas);
  const target=typeof trackingTime!=='undefined'&&trackingTime?mapObject(selected):null;
  if(target){
    const p=xy({alt:Math.max(0,target.alt),az:target.az},r);
    panX=-p.x;panY=-p.y;
  }
  limitPan(r);
  const cx=w/2+panX,cy=h/2+panY+(mobile?6:0);
  c.setTransform(ratio,0,0,ratio,cx*ratio,cy*ratio);
  canvas.style.cursor='';
  hits=[];
  // Faint sky outside the horizon is ornamental and is not selectable.
  let seed=397;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<w*h/1600;i++)dot(c,random()*w-cx,random()*h-cy,random()*.75+.15,'#a7ccff45');
  const disk=c.createRadialGradient(0,0,0,0,0,r);
  disk.addColorStop(0,'#0e203a');disk.addColorStop(.8,'#0c1c33');disk.addColorStop(1,'#142945');
  c.save();dot(c,0,0,r,disk);c.clip();
  const project=vec=>xy(horizontal(sky.matrix,vec),r);
  if($('galaxy').checked){
    c.globalCompositeOperation='lighter';
    for(let k=0;k<band.length;k++){
      const {x,y}=project(band[k]);
      if(Math.hypot(x,y)>r*1.25)continue;
      glow(c,x,y,r*.22,'#4366a00b');
      for(let i=0;i<11;i++)glow(c,x+(random()-.5)*r*.21,y+(random()-.5)*r*.21,(.009+random()*.065)*r,'#88bfff09');
    }
    c.globalCompositeOperation='source-over';
  }
  if($('grid').checked){
    c.setLineDash([3,5]);
    for(let i=0;i<12;i++){
      line(c,0,0,r*Math.cos(i*tau/12-mapHeading*rad),r*Math.sin(i*tau/12-mapHeading*rad),'#96bbef33',.8);
    }
    ring(c,0,0,r/3,'#96bbef4d',.8);ring(c,0,0,r*2/3,'#96bbef4d',.8);c.setLineDash([]);
  }
  if($('myths').checked)MythArt.paint(c,project,r,r);
  const constLabels=[];
  if($('lines').checked||$('labels').checked){
    for(const f of charts()){
      let x=0,y=0,n=0;
      for(const path of f.paths){
        let last;
        for(const v of path){
          const p=project(v);
          if(Math.hypot(p.x,p.y)<r){x+=p.x;y+=p.y;n++}
          if(last&&$('lines').checked&&Math.hypot(last.x-p.x,last.y-p.y)<r*.67)
            line(c,last.x,last.y,p.x,p.y,isFocus(f)?'#ffe093':f.zh?(f.rank===1?'#eebe79bb':'#b7af9960'):f.rank===1?'#84bfff98':'#87b9f362',isFocus(f)?2.6:f.rank===1?1:.8);
          last=p;
        }
      }
      if(n>=(f.zh?1:3))constLabels.push({x:x/n,y:y/n,name:groupTitle(f),old:!!f.zh,rank:isFocus(f)?0:f.rank});
    }
  }
  Depth.paint(c,o=>xy(o,r),cx,cy,w,h);
  const visible=catalog.filter(o=>o.alt>=0);
  for(let i=visible.length-1;i>=0;i--){
    const o=visible[i],{x,y}=xy(o,r),s=Math.max(.42,1.98-o.mag*.29)*Math.min(1.5,Math.sqrt(zoom))*(mobile?.84:1);
    if(o.mag<2.6){
      glow(c,x,y,s*5.5,o.color+'71');
      if(o.mag<1.1){line(c,x-s*3,y,x+s*3,y,o.color+'aa',.7);line(c,x,y-s*3,x,y+s*3,o.color+'aa',.7)}
    }
    dot(c,x,y,s,o.color+(o.mag>5?'9f':'ff'));
    if(o.mag<2.6)dot(c,x,y,s*.65,'#fff');
    hits.push({o,x:x+cx,y:y+cy});
  }
  const solar=sky.planets.filter(o=>o.alt>=0);
  for(const o of solar){
    const {x,y}=xy(o,r),s=o.id==='Moon'||o.id==='Sun'?8:3.5;
    glow(c,x,y,s*4,o.color+'99');
    if(o.id==='Moon')c.drawImage($('phase'),x-s,y-s,s*2,s*2);
    else dot(c,x,y,s,o.color);
    if(s<8)ring(c,x,y,6.2,o.color+'bb',.7);
    hits.push({o,x:x+cx,y:y+cy});
  }
  const taken=[];
  function label(name,x,y,size,color,offset=0){
    c.font='500 '+size+'px system-ui, "Noto Sans CJK SC", sans-serif';c.textAlign='center';c.textBaseline='middle';
    const a=c.measureText(name).width/2,b=size*.5;
    for(const [dx,dy] of [[0,offset],[0,-offset],[a+9,0],[-a-9,0]]){
      const X=x+dx,Y=y+dy;
      if(Math.hypot(Math.abs(X)+a,Math.abs(Y)+b)>r-2)continue;
      if(taken.some(k=>Math.abs(k.x-X)<a+k.a+7&&Math.abs(k.y-Y)<b+k.b+5))continue;
      taken.push({x:X,y:Y,a,b});
      c.lineWidth=3;c.strokeStyle='#081528d0';c.strokeText(name,X,Y);c.fillStyle=color;c.fillText(name,X,Y);return;
    }
  }
  if($('labels').checked){
    for(const o of solar){const p=xy(o,r);label(o.name,p.x,p.y,mobile?11:13,'#ffdc9a',17)}
    for(const o of visible.filter(o=>names[o.id]&&(o.mag<1.3+zoom*.28||o.id===11767))){
      const p=xy(o,r);label(o.name,p.x,p.y,mobile?10:12,'#edf5ff',14);
    }
    for(const p of constLabels.sort((a,b)=>a.rank-b.rank)){
      if(p.rank<=zoom+(mobile?0:1))label(p.name,p.x,p.y,mobile?10:12,p.old?'#f0ce91':'#91afd4',-19);
    }
  }
  Cosmos.paint(c,o=>xy(o,r),cx,cy,w,h);
  if(typeof Events!=="undefined")Events.skyline(c,h=>xy(h,r));
  Passages.paint(c,o=>xy(o,r));
  guestMark(c,r);
  if(typeof HeritageSky!=="undefined")HeritageSky.draw(c,h=>xy(h,r));
  c.restore();
  ring(c,0,0,r,'#7697b7aa');ring(c,0,0,r+11,'#6a85a75c',.8);
  for(let i=0;i<180;i++){
    c.rotate(tau/180);
    line(c,0,r+1,0,r+(i%5?4:9),i%5?'#97b8db61':'#adc7e3b0',.9);
  }
  c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<8;i++){
    const p=xy({alt:0,az:i*45},r+(mobile?21:26));
    c.font=(i%2?'11':'bold 14')+'px system-ui, "Noto Sans CJK SC", sans-serif';
    c.fillStyle=i%2?'#93aeca':'#f2d3a1';c.fillText(compass(i*45),p.x,p.y);
  }
  const hit=hits.find(k=>k.o.id===selected);
  if(hit)ring(c,hit.x-cx,hit.y-cy,12,'#ffe4ab',1.6);
}
