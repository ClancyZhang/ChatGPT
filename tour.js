// Orthographic camera on heliocentric ecliptic or local equatorial vectors.
const Tour=(()=>{
  const canvas=$('space'),c=canvas.getContext('2d'),dialog=$('tour');
  const planets=['Sun','Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune'];
  const periods=[0,87.97,224.7,365.256,27.32,686.98,4332.6,10759,30687,60190];
  const R=A.Rotation_EQJ_ECL();
  let mode=0,center=0,scale=1,yaw=-.45,tilt=.98,linear=false,stamp,orbits=[],running=false,raf,last,hits=[];
  const localStars=neighborhood.map(([id,name,ra,dec,d,m])=>({id,name,vec:unit(ra,dec).map(v=>v*d),d,m}));
  const plus=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),zero=[0,0,0];
  const solar=(id,time)=>{
    if(id==='Sun')return zero;
    const v=A.RotateVector(R,A.HelioVector(id,new Date(time)));
    return [v.x,v.y,v.z];
  };
  const moons=['io','europa','ganymede','callisto'];
  function jovian(time){
    const p=A.JupiterMoons(new Date(time));
    return [zero,...moons.map(id=>{
      const v=A.RotateVector(R,p[id]);
      return [v.x,v.y,v.z].map(x=>x*149597870.7);
    })];
  }
  const AU=149597870.7,radii=[695700,2440,6052,6371,1737,3390,69911,58232,25362,24622];
  let system='Jupiter',actual=false,flight=null,flyFrame,flySeq=0;
  function satellitePoint(row,t){
    // Isolated orbit in the tabulated reference plane. No precession or perturbations.
    const [,,,a,e,w,M,i,N,period]=row;
    const mean=(M*rad+tau*((t-Date.UTC(2000,0,1,12))/86400000/period%1));
    let E=mean;
    for(let k=0;k<5;k++)E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
    const spin=(x,y,deg)=>[x*Math.cos(deg*rad)-y*Math.sin(deg*rad),x*Math.sin(deg*rad)+y*Math.cos(deg*rad)];
    const [u,v]=spin(a*(Math.cos(E)-e),a*Math.sqrt(1-e*e)*Math.sin(E),w);
    return [...spin(u,v*Math.cos(i*rad),N),v*Math.sin(i*rad)];
  }
  const moonsAt=t=>system==='Jupiter'?jovian(t):[zero,...satellites22[system].map(row=>satellitePoint(row,t))];
  function scaleVec(v){
    if(linear)return v;
    const r=Math.hypot(...v);
    return r?v.map(x=>x*Math.log1p(r*2)/r):v;
  }
  let seed=874;
  const rng=()=>((seed=seed*16807%2147483647)/2147483647);
  const galaxy=Array.from({length:4500},(_,i)=>{
    const r=i<1050?rng()**1.4*9:5+43*rng();
    const a=i<1050?tau*rng():i%4*tau/4+Math.log(r+2)*3.6+(rng()-.5)*.58;
    return [r*Math.cos(a),r*Math.sin(a),(rng()-.5)*(i<1050?10:2)];
  });
  const dust=Array.from({length:280},()=>[rng(),rng(),rng()]);
  // kly in a Sun-facing Galactocentric frame; l=0 points toward the centre.
  const sites=masers.map(([id,p,e,arm])=>{
    const [,l,b]=id.match(/^G([.0-9]+)([+-][.0-9]+)$/),d=3.26156/p;
    const [x,y,z]=unit(+l,+b);
    return {id,p,e,arm,d,v:[26-d*x,d*y,d*z]};
  });
  const namesAt=()=>mode===3&&system!=='Jupiter'?[tr(bodies[system][0],system),...satellites22[system].map(row=>tr(row[0]+' · '+row[1],row[1]))]:mode===3?tr(['木星','木卫一','木卫二','木卫三','木卫四'],['Jupiter','Io','Europa','Ganymede','Callisto']):mode===0?planets.map(id=>id==='Earth'?tr('地球','Earth'):tr(bodies[id][0],id)):
    mode===1?[tr('太阳','Sun'),...localStars.map(s=>tr(names[s.id]||s.name,starsEn[s.id]||s.name)||'HIP '+s.id)]:
    [tr('银河中心','Galactic center'),tr('太阳系','Solar system'),...sites.map(s=>s.id+' · '+s.arm)];
  function drawSpace(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const res=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*res)||canvas.height!==Math.round(h*res)){
      canvas.width=Math.round(w*res);canvas.height=Math.round(h*res);
    }
    c.setTransform(res,0,0,res,w*res/2,h*res/2);
    const space=c.createRadialGradient(0,0,0,0,0,w*.8);
    space.addColorStop(0,'#102039');space.addColorStop(1,'#020611');
    c.fillStyle=space;c.fillRect(-w/2,-h/2,w,h);
    for(const [u,v,k] of dust)dot(c,(u-.5)*w,(v-.5)*h,k*.75+.1,'#abc9f684');
    const raw=mode===3?moonsAt(stamp):mode===0?planets.map(id=>solar(id,stamp)):mode===1?[zero,...localStars.map(s=>s.vec)]:[zero,[26,0,0],...sites.map(s=>s.v)];
    const pos=mode===0?raw.map(scaleVec):raw;
    if(!mode&&!linear)pos[4]=plus(pos[3],plus(raw[4],raw[3],-1),55);
    const extent=system==='Jupiter'?4300000:Math.max(...satellites22[system].map(s=>s[3]))*2.4;
    const C=flight?.center||pos[center],f=Math.min(w,h)*scale/(mode===3?extent:mode===2?108:mode===1?70:linear?65:9);
    function project(v){
      const [x,y,z]=plus(v,C,-1),d=x*Math.sin(yaw)+y*Math.cos(yaw);
      return {x:(x*Math.cos(yaw)-y*Math.sin(yaw))*f,y:-(d*Math.sin(tilt)+z*Math.cos(tilt))*f,z:d*Math.cos(tilt)-z*Math.sin(tilt)};
    }
    if(mode===2){
      if($('armsArt').checked)for(const v of galaxy){
        const p=project(v);dot(c,p.x,p.y,Math.min(3,.84*scale),Math.hypot(...v)<9?'#ffe4ae70':'#99c8ff80');
      }
      const p=project(zero);glow(c,p.x,p.y,12*f,'#ffbe683f');
    }else if(!mode||mode===3){
      orbits.forEach((path,i)=>{
        if(!i)return;
        c.beginPath();
        for(const v of path){
          const p=project(mode===3?v:i===4?plus(pos[3],v,linear?1:55):scaleVec(v));
          c.lineTo(p.x,p.y);
        }
        c.strokeStyle=i===center?'#f9da91a1':'#99c8ef47';c.lineWidth=1;c.stroke();
      });
    }else{
      for(const radius of [5,10,20,30]){
        c.beginPath();
        for(let j=0;j<=72;j++){
          const p=project([Math.cos(tau*j/72)*radius,Math.sin(tau*j/72)*radius,0]);c.lineTo(p.x,p.y);
        }
        c.strokeStyle='#89c8da47';c.lineWidth=1;c.stroke();
      }
    }
    hits=[];const namesList=namesAt(),taken=[];
    const row=pos.map((v,i)=>({...project(v),i})).sort((a,b)=>b.z-a.z);
    for(const p of row){
      const {x,y,i}=p;
      if(Math.abs(x)>w/2+4||Math.abs(y)>h/2+4)continue;
      const r=!mode&&actual?radii[i]*f/AU:mode===3?(i?3:10):mode===0?[9,2,4,4,1.7,3,7,6,4,4][i]:i===center?5:mode===2?(i<2?4:2.2):!i?4:Math.max(.96,3-localStars[i-1].m*.23);
      const color=mode===3?(!i?bodies[system][1]:['#e8cb6b','#decdbd','#aea598','#a99087'][(i-1)%4]):mode===2?(i<2?'#ffdb98':'#67dfcf'):!i?'#ffce73':mode===1?'#c1deff':i===3?'#69c5ff':bodies[planets[i]][1];
      if(r>0.3){glow(c,x,y,r*3.5,color+'6a');dot(c,x,y,r,color)}
      if(!mode&&actual&&r<.8)ring(c,x,y,2,color,.75);
      if(!mode&&i===7){c.beginPath();c.ellipse(x,y,2.1*r,.51*r,-.4,0,tau);c.strokeStyle=color;c.stroke()}
      if(i===center)ring(c,x,y,r+5,'#ffdc9f',1.2);
      hits.push(p);
    }
    c.textAlign='center';c.font='12px system-ui';c.lineWidth=3;c.strokeStyle='#061326';
    for(const {x,y,i} of hits.slice().sort((a,b)=>Number(b.i===center)-Number(a.i===center)||a.i-b.i)){
      if(mode===2&&i>=2&&i!==center)continue;
      if(mode===1&&i&&i!==center&&(!localStars[i-1].name||taken.length>12))continue;
      const text=namesList[i],width=c.measureText(text).width/2,tx=Math.max(-w/2+width+3,Math.min(w/2-width-3,x));
      if(taken.some(p=>Math.abs(p.y-y)<16&&Math.abs(p.x-tx)<p.width+width+3))continue;
      taken.push({x:tx,y,width});c.fillStyle=i===center?'#ffdc91':'#e1eafa';
      c.strokeText(text,tx,y-14);c.fillText(text,tx,y-14);
    }
    $('tourScale').textContent=(mode===3?local(stamp).replace('T',' '):mode===0?local(stamp).slice(0,10):mode===1?tr('近邻恒星与亮星','Nearby & bright stars'):tr('银河系示意','Schematic'))+' · '+Number(scale.toFixed(2))+'×';
    $('tourNote').textContent=namesList[center]+' · '+(mode===3?tr('距主星中心 ','Planet distance ')+Math.round(Math.hypot(...raw[center])).toLocaleString()+' km · '+(system==='Jupiter'?tr('伽利略卫星，尺寸示意','Galilean moons, symbolic sizes'):tr('JPL 平均轨道演示，非实时星历','JPL mean orbit model, not a precise ephemeris')+(center?' · '+satellites22[system][center-1][9]+tr(' 天',' days'):'')):mode===0?tr('距太阳 ','Sun distance ')+Math.hypot(...raw[center]).toFixed(3)+' au · '+
      (actual?tr('天体半径与距离同比例，小圈标位置','Sizes and distances to scale. Small rings mark positions.'):linear?tr('距离等比，天体大小示意','Linear distances, symbolic sizes'):tr('压缩轨道距离，放大地月间隔','Compressed distances, enlarged lunar orbit')):
      mode===1?tr('距太阳 ','Distance ')+Math.hypot(...raw[center]).toFixed(2)+tr(' 光年，圆环为 5、10、20、30 光年。',' ly. Rings at 5, 10, 20, 30 ly.')+' HYG 4.1 · CC BY-SA 4.0':
      (center>=2?tr('距太阳约 ','From Sun ≈ ')+(sites[center-2].d*1000).toFixed(0)+tr(' 光年，视差 ',' ly, parallax ')+sites[center-2].p+' ± '+sites[center-2].e+' mas':
      tr('太阳距银心约 2.6 万光年。青点为 168 个实测恒星形成区，背景旋臂为示意。','Sun about 26,000 ly from center. Teal dots show 168 measured star-forming regions. Background arms are illustrative.')))+
      tr('　拖动旋转，双指缩放，点目标居中。',' Drag to rotate, pinch to zoom, tap to center.');
    $('armPanel').hidden=mode!==2;
    $('flyPanel').hidden=mode!==0;$('satPick').hidden=mode!==3;
    $('trueRadii').textContent=actual?tr('放大天体','Enlarge'):tr('真实尺寸','True size');
    $('flyEarth').disabled=center===3&&!flight;
    $('flyEarth').textContent=flight?tr('停止飞行','Stop'):tr('从地球飞往','Fly from Earth');
    if(flight)$('tourNote').textContent=tr('地球 → ','Earth → ')+namesList[center]+' · '+Math.round(flight.km).toLocaleString()+tr(' km · 直线演示，非航天轨道',' km · illustrative straight line');
    $('tourInfo').hidden=mode===3&&center!==0||mode===2||mode===0&&center===3||mode===1&&center>0&&!mapObject(localStars[center-1].id);
    $('tourReal').textContent=linear?tr('压缩距离','Compress'):tr('等比距离','Linear');
    $('tourRun').textContent=running?tr('暂停','Pause'):tr('演进','Play');
  }
  function stop(){running=false;cancelAnimationFrame(raf)}
  function tick(t){
    if(!running||!dialog.open)return;
    if(t-last>=40){
      stamp+=Math.min(120,t-last)*86400*Number($('tourRate').value);
      if(stamp>Date.UTC(2100,11,31)){stamp=instant;stop()}
      last=t;drawSpace();
    }
    if(running)raf=requestAnimationFrame(tick);
  }
  function land(){flySeq++;cancelAnimationFrame(flyFrame);flight=null}
  function fly(){
    if(flight){land();scale=1;drawSpace();return}
    if(mode||center===3)return;
    stop();const ticket=++flySeq,to=planets[center],start=performance.now();
    const source=solar('Earth',stamp),dest=solar(to,stamp),distance=Math.hypot(...plus(dest,source,-1));
    const end=radii[center]*3.5/AU;
    actual=linear=true;
    function glide(t){
      if(ticket!==flySeq||!dialog.open)return;
      const u=Math.max(0,Math.min(1,(t-start)/3800)),k=u*u*(3-2*u);
      const remaining=distance*Math.pow(end/distance,k);
      const fraction=(remaining-end)/(distance-end);
      flight={center:plus(dest,plus(source,dest,-1),fraction),km:remaining*AU};
      scale=24/remaining;drawSpace();
      if(u<1)flyFrame=requestAnimationFrame(glide);
      else{land();drawSpace();Inspector.globe(to)}
    }
    glide(start);
  }
  $('armsArt').onchange=drawSpace;
  $('systemPick').onchange=e=>{system=e.target.value;setup(3)};
  $('flyEarth').onclick=fly;
  $('orbitPlanet').onclick=()=>{land();stop();drawSpace();Inspector.globe(planets[center])};
  $('trueRadii').onclick=()=>{land();actual=!actual;linear=actual;scale=actual?8*AU/radii[center]:1;drawSpace()};
  function focus(i){land();center=i;if(actual&&!mode)scale=8*AU/radii[center];$('flyTo').value=String(i);drawSpace()}
  function setup(m){
    land();stop();actual=false;linear=false;mode=m;scale=1;tilt=.98;yaw=-.45;
    if(mode===3){
      stamp=instant;
      orbits=(system==='Jupiter'?[0,1.769,3.551,7.155,16.689]:[0,...satellites22[system].map(row=>row[9])]).map((period,i)=>!i?[]:Array.from({length:97},(_,j)=>moonsAt(stamp+period*86400000*(j/96-.5))[i]));
    }else if(!mode){
      stamp=instant;
      orbits=periods.map((period,i)=>!i?[]:Array.from({length:121},(_,j)=>{
        const t=stamp+period*86400000*(j/120-.5),v=solar(planets[i],t);
        return i===4?plus(v,solar('Earth',t),-1):v;
      }));
    }
    ['sunTour','nearTour','galaxyTour','joveTour'].forEach((id,i)=>$(id).setAttribute('aria-pressed',String(mode===i)));
    $('tourClock').hidden=m===1||m===2;
    $('tourReal').hidden=m===3;
    $('tourRate').value=m===3?'.04':'15';
    const menu=$('flyTo');menu.replaceChildren();
    namesAt().forEach((n,i)=>menu.append(new Option(n,i)));focus(0);
  }
  $('tourBtn').onclick=()=>{openDialog('tour');setup(0)};
  $('sunTour').onclick=()=>setup(0);$('joveTour').onclick=()=>setup(3);$('nearTour').onclick=()=>setup(1);$('galaxyTour').onclick=()=>setup(2);
  $('flyTo').onchange=e=>focus(+e.target.value);
  $('tourRun').onclick=()=>{land();if(running)stop();else{running=true;last=performance.now();raf=requestAnimationFrame(tick)}drawSpace()};
  $('tourNow').onclick=()=>{land();stop();stamp=Date.now();drawSpace()};
  $('tourReal').onclick=()=>{land();actual=false;linear=!linear;scale=1;drawSpace()};
  $('tourInfo').onclick=()=>{stop();drawSpace();openGuide(mode===3?system:mode?center?localStars[center-1].id:'Sun':planets[center])};
  $('topDown').onclick=()=>{tilt=Math.PI/2;drawSpace()};$('sideOn').onclick=()=>{tilt=0;drawSpace()};
  function zoomTour(k){scale=Math.max(.25,Math.min(actual?30000000:1600,scale*k));drawSpace()}
  $('tourPlus').onclick=()=>zoomTour(1.5);$('tourMinus').onclick=()=>zoomTour(1/1.5);
  $('tourDefault').onclick=()=>{scale=1;yaw=-.45;tilt=.98;focus(0)};
  const hands=new Map();
  let moved=false;
  canvas.onpointerdown=e=>{if(hands.size>=2)return;canvas.setPointerCapture(e.pointerId);moved=!!hands.size;hands.set(e.pointerId,[e.clientX,e.clientY])};
  canvas.onpointermove=e=>{
    const a=hands.get(e.pointerId);if(!a)return;
    const x=e.clientX,y=e.clientY;
    if(hands.size===2){
      const b=[...hands.values()].find(v=>v!==a);
      zoomTour(Math.hypot(x-b[0],y-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])));
    }else{
      yaw+=(x-a[0])*.01;tilt+=(y-a[1])*.01;drawSpace();
    }
    hands.set(e.pointerId,[x,y]);moved=true;
  };
  canvas.onpointerup=e=>{
    if(!hands.delete(e.pointerId)||moved)return;
    const r=canvas.getBoundingClientRect();
    let best=22,key;
    for(const p of hits){const d=Math.hypot(e.clientX-r.left-r.width/2-p.x,e.clientY-r.top-r.height/2-p.y);if(d<best){best=d;key=p.i}}
    if(key!==undefined)focus(key);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>hands.delete(e.pointerId);
  canvas.onwheel=e=>{e.preventDefault();zoomTour(e.deltaY<0?1.16:1/1.16)};
  dialog.addEventListener('close',()=>{land();stop();hands.clear()});
  new ResizeObserver(()=>{if(dialog.open)drawSpace()}).observe(canvas);
  return {solar,jovian,satellitePoint,scaleVec};
})();
