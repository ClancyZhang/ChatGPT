// Equirectangular textures are projected onto a sphere by inverse orthographic mapping.
(()=>{
  const {L,esc,btn,num,sel,link,note,card,canvas,pair,root,hooks,open}=W23;
  const namesAt=a=>a.map(x=>L(x[0],x[1]));
  const moon=[
    ['静海','Mare Tranquillitatis',31,8.5,'盆地被玄武质熔岩覆盖，形成暗色平原。','Basalt flows filled this basin and formed its dark plain.'],
    ['雨海','Mare Imbrium',-15.6,32.8,'巨大撞击留下盆地，熔岩后来覆盖部分盆底。','Later lava flows resurfaced part of a giant impact basin.'],
    ['风暴洋','Oceanus Procellarum',-56.7,18.4,'月球正面大片玄武岩平原，跨越多个喷发时代。','A vast basalt plain formed in multiple volcanic episodes.'],
    ['第谷坑','Tycho',-11.4,-43.3,'年轻撞击坑的抛射物形成明亮的辐射纹。','Bright ejecta rays surround this young impact crater.'],
    ['哥白尼坑','Copernicus',-20.1,9.6,'撞击后的坑壁坍塌成阶地，坑底隆起中央峰。','Wall collapse created terraces around a central uplift.'],
    ['亚平宁山脉','Montes Apenninus',-3,19,'沿雨海盆地东南边缘隆起的弧形山系。','An arcuate range along the southeast rim of Imbrium.'],
    ['南极–艾特肯盆地','South Pole–Aitken',-169,-53,'古老大型撞击盆地，月背采样的重要区域。','Ancient impact basin and a key region for far-side sample return.'],
    ...[[11,23.47,.67,1969],[12,-23.42,-3.01,1969],[14,-17.47,-3.65,1971],[15,3.63,26.13,1971],[16,15.50,-8.97,1972],[17,30.77,20.19,1972]].map(([n,x,y,t])=>['阿波罗 '+n,'Apollo '+n,x,y,t+' 年载人登月与采样。',t+' crewed landing and sample return.']),
    ...[[3,-19.51,44.12,2013],[4,177.59,-45.46,2019],[5,-51.92,43.06,2020],[6,-153.99,-41.64,2024]].map(([n,x,y,t])=>['嫦娥 '+n,'Chang’e '+n,x,y,t+(n>4?' 年月球采样返回。':' 年着陆与巡视。'),t+(n>4?' sample return.':' lander and rover.')])
  ];
  const mars=[
    ['奥林匹斯山','Olympus Mons',-133,18.65,'多次喷发堆叠形成的巨大盾状火山。','A giant shield volcano built by successive eruptions.'],
    ['水手峡谷','Valles Marineris',-70,-14,'地壳拉伸和后续侵蚀塑造了这片峡谷系。','Crustal extension and subsequent erosion shaped this canyon system.'],
    ['毅力号 · 耶泽罗','Perseverance · Jezero',77.45,18.44,'2021 年着陆，探索古河流三角洲。','Landed in 2021 to investigate an ancient delta.'],
    ['好奇号 · 盖尔坑','Curiosity · Gale',137.44,-4.59,'2012 年着陆，研究沉积岩层。','Landed in 2012 to study sedimentary layers.'],
    ['祝融号 · 乌托邦平原','Zhurong · Utopia',109.93,25.07,'2021 年着陆，研究平原表面和地下结构。','Landed in 2021 to study the surface and subsurface.']
  ];
  const xyz=v=>[v.x,v.y,v.z],dot3=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const norm=v=>v.map(x=>x/Math.hypot(...v));
  function subsolar(d){
    const lib=A.Libration(d),m=xyz(A.GeoMoon(d)),s=norm(xyz(A.GeoVector('Sun',d,true)).map((x,i)=>x-m[i]));
    const e=norm(m.map(x=>-x)),n=xyz(A.RotationAxis('Moon',d).north),east=norm(cross(n,e));
    return [lib.elon+Math.atan2(dot3(s,east),dot3(s,cross(east,n)))/rad,Math.asin(dot3(s,n))/rad];
  }
  function globe(id,live){
    const lunar=id==='Moon',earth=id==='Earth',features=lunar?moon:id==='Mars'?mars:[];
    let date=new Date(instant),x0=0,y0=0,scale=1,dark=lunar||earth,index=-1,base,night,hits=[],light,frame;
    $('surface23').innerHTML=canvas('orb23',620,560)+pair(btn('flip23',L('另一面','Other side')),btn('sun23',id==='Venus'?L('雷达地表 / 云层','Radar / clouds'):L('昼夜 / 全亮','Lighting')))+
      pair(btn('less23','−'),btn('more23','＋'))+(lunar?pair(btn('face23',L('朝向地球','Earth-facing')),btn('lib23',L('播放天平动','Play libration'))):'')+
      pair(btn('prev23',lunar?'−1 d':'−1 h'),btn('next23',lunar?'+1 d':'+1 h'))+'<p id="geo23"></p>'+
      (features.length?sel('mark23',L('点地标或选择位置','Tap or select a landmark'),[L('全景','Overview'),...namesAt(features)])+'<article id="story23"></article>':'')+
      note(L('拖动旋转，双指缩放。坐标和日照边界为近似值。','Drag and pinch. Coordinates and lighting are approximate.'))+
      (lunar?link('https://svs.gsfc.nasa.gov/4720/','NASA / GSFC / ASU · LROC')+link('https://planetarynames.wr.usgs.gov/','USGS'):link('https://www.solarsystemscope.com/textures/','Solar System Scope · CC BY 4.0'));
    if(!lunar&&!earth&&id!=='Venus')$('sun23').hidden=true;
    const el=$('orb23'),c=el.getContext('2d');el.className='drag23';
    const info=$('geo23');
    const texture=async src=>{
      const img=new Image();img.src=src;await img.decode();
      const t=document.createElement('canvas');t.width=img.width;t.height=img.height;
      const ctx=t.getContext('2d');ctx.drawImage(img,0,0);return {w:t.width,h:t.height,data:ctx.getImageData(0,0,t.width,t.height).data};
    };
    const clock=()=>{
      const lib=A.Libration(date);
      if(lunar){x0=lib.elon;y0=lib.elat;light=unit(...subsolar(date))}
      if(earth){
        const eq=A.Equator('Sun',date,new A.Observer(0,0,0),true,true);
        light=unit(15*(eq.ra-A.SiderealTime(date)),eq.dec);
      }
      info.textContent=local(+date).replace('T',' ')+' · '+zoneName()+(lunar?' · '+L('照亮 ','Lit ')+(A.Illumination('Moon',date).phase_fraction*100).toFixed(1)+'% · '+L('天平动 ','Libration ')+lib.elon.toFixed(2)+'° / '+lib.elat.toFixed(2)+'°':earth?' · NASA / SSS':L(' · 按自转速率演示，起始朝向为示意',' · Spin rate model, illustrative initial orientation'));
    };
    function paint(){
      if(!base||!live()||!el.isConnected)return;
      const W=el.width,H=el.height,r=H*.44*scale,buf=c.createImageData(W,H),pixels=buf.data;
      const dir=unit(x0,y0),east=unit(x0+90,0),north=cross(dir,east);
      const address=(tex,u,v)=>4*(Math.floor(u*tex.w)%tex.w+Math.min(tex.h-1,Math.floor(v*tex.h))*tex.w);
      for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
        const a=(x-W/2)/r,b=(H/2-y)/r,rr=a*a+b*b;if(rr>1)continue;
        const q=Math.sqrt(1-rr),X=dir[0]*q+east[0]*a+north[0]*b,Y=dir[1]*q+east[1]*a+north[1]*b,Z=Math.max(-1,Math.min(1,dir[2]*q+north[2]*b));
        const u=.5+Math.atan2(Y,X)/(2*Math.PI),v=.5-Math.asin(Z)/Math.PI;
        const angle=dark&&light?X*light[0]+Y*light[1]+Z*light[2]:1;
        const alpha=dark&&light?Math.min(1,Math.max(0,angle*12+.5)):1;
        const tx=id==='Venus'&&dark?night:base,j=address(tx,u,v),n=earth?address(night,u,v):0;
        for(let h=0;h<3;h++)pixels[k+h]=tx.data[j+h]*(alpha+.09*(1-alpha))*(.6+.4*q)+(earth?night.data[n+h]*(1-alpha):0);
        pixels[k+3]=255;
      }
      c.putImageData(buf,0,0);hits=[];c.font='21px sans-serif';c.lineWidth=4;c.textAlign='center';
      const used=[];
      for(const i of features.map((_,i)=>i).sort((a,b)=>(b===index)-(a===index))){
        const item=features[i],p=unit(item[2],item[3]);if(dot3(dir,p)<0)continue;
        const x=W/2+dot3(p,east)*r,y=H/2-dot3(p,north)*r;if(x<0||x>W||y<0||y>H)continue;
        hits.push({x,y,i});dot(c,x,y,i===index?8:5,i===index?'#ffce76':'#8ffbda');
        const tx=Math.max(110,Math.min(W-110,x)),ty=y<35?y+28:y-12;
        if(used.some(t=>Math.abs(t.x-tx)<200&&Math.abs(t.y-ty)<27))continue;
        used.push({x:tx,y:ty});c.strokeStyle='#000d';c.fillStyle='white';c.strokeText(namesAt([item])[0],tx,ty);c.fillText(namesAt([item])[0],tx,ty);
      }
    }
    function render(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
    function mark(i){
      index=i;const a=features[i];$('mark23').value=i+1;
      if(a){x0=a[2];y0=a[3];scale=2.2;$('story23').textContent=L(a[0],a[1])+' · '+a[2]+'° E / '+a[3]+'° N · '+L(a[4],a[5])}
      else{$('story23').textContent=L('金色为所选地标。','Gold marks your selection.');scale=1}
      render();
    }
    clock();if(earth){x0=lon;y0=lat}
    if(features.length){mark(-1);$('mark23').onchange=e=>mark(+e.target.value-1)}
    $('flip23').onclick=()=>{x0+=180;y0=-y0;scale=1;render()};
    $('sun23').onclick=()=>{dark=!dark;render()};
    const zoom=k=>{scale=Math.min(8,Math.max(.7,k));render()};
    $('more23').onclick=()=>zoom(scale*1.4);$('less23').onclick=()=>zoom(scale/1.4);
    const step=n=>{
      const next=new Date(+date+n*hr*(lunar?24:1));
      if(!lunar&&!earth)x0-=A.RotationAxis(id,next).spin-A.RotationAxis(id,date).spin;
      date=next;clock();render();
    };
    $('prev23').onclick=()=>step(-1);$('next23').onclick=()=>step(1);
    let timer;
    if(lunar){
      $('face23').onclick=()=>{clock();scale=1;render()};
      $('lib23').onclick=e=>{
        if(timer){clearInterval(timer);timer=null;e.target.textContent=L('播放天平动','Play libration');return}
        e.target.textContent=L('停止','Stop');scale=1;
        timer=setInterval(()=>{if(!live()||!el.isConnected){clearInterval(timer);return}step(1)},450);
      };
    }
    const pts=new Map(),span=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0});if(pts.size===2)pts.forEach(p=>p.d=100)};
    el.onpointermove=e=>{
      const p=pts.get(e.pointerId);if(!p)return;
      const k=pts.size===2?span():0,dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.d+=Math.hypot(dx,dy);
      if(k)zoom(scale*span()/k);
      else{x0-=dx*138/el.clientWidth/scale;y0=Math.max(-90,Math.min(90,y0+dy*138/el.clientWidth/scale));render()}
    };
    el.onpointercancel=e=>pts.delete(e.pointerId);
    el.onpointerup=e=>{
      const p=pts.get(e.pointerId);pts.delete(e.pointerId);if(!p||p.d>6)return;
      const rect=el.getBoundingClientRect(),hit=hits.find(h=>Math.hypot(h.x-(e.clientX-rect.left)*620/rect.width,h.y-(e.clientY-rect.top)*560/rect.height)<25);
      if(hit)mark(hit.i);
    };
    Promise.all([texture(lunar?data23.images.lroc:planetMaps[id]),earth||id==='Venus'?texture(data23.images[earth?'earth':'venus']):null]).then(([a,b])=>{base=a;night=b;render()}).catch(()=>info.textContent=L('贴图载入失败','Texture unavailable'));
  }
  hooks.moon=live=>{root.innerHTML='<div id="surface23"></div>';globe('Moon',live)};
  function jovian(t){
    const d=new Date(t),j=xyz(A.GeoVector('Jupiter',d,true)),view=norm(j.map(x=>-x)),s=norm(xyz(A.HelioVector('Jupiter',d)).map(x=>-x));
    const up=xyz(A.RotationAxis('Jupiter',d).north),east=norm(cross(up,view)),north=cross(view,east);
    const moons=A.JupiterMoons(new Date(t-Math.hypot(...j)*499005));
    return ['io','europa','ganymede','callisto'].map((key,i)=>{
      const v=xyz(moons[key]).map(x=>x*149597870.7/71492),a=dot3(s,v),b=dot3(view,v);
      const behind=Math.hypot(...cross(v,s)),shadow=a>0&&behind<1;
      const spot=shadow?v.map((q,k)=>q-(a-Math.sqrt(1-behind**2))*s[k]):null;
      return {x:dot3(east,v),y:dot3(north,v),transit:b>0&&Math.hypot(...cross(v,view))<1,spot:spot&&dot3(spot,view)>0?[dot3(spot,east),dot3(spot,north)]:null,name:L(['木卫一','木卫二','木卫三','木卫四'][i],['Io','Europa','Ganymede','Callisto'][i])};
    });
  }
  hooks.world=live=>{
    const ids=['Earth','Mars','Venus','Jupiter','Saturn','Pluto','Sun','Moon'];
    root.innerHTML=sel('worldPick',L('选择星球','World'),ids.map(k=>k==='Earth'?L('地球','Earth'):k==='Pluto'?L('冥王星','Pluto'):L(bodies[k][0],k)),Math.max(0,ids.slice(0,6).indexOf(selected)))+'<div id="surface23"></div><div id="worldNote"></div>';
    function show(){
      const id=ids[+$('worldPick').value],el=$('worldNote');$('surface23').replaceChildren();el.replaceChildren();
      if(['Sun','Moon'].includes(id))return open(id==='Sun'?'polar':'moon');
      if(id==='Pluto'){
        el.innerHTML=card(L('冥王星与冥卫一','Pluto & Charon'),canvas('binary23')+note(L('冥王星与冥卫一约每 6.39 天绕共同质心旋转。心形汤博区的西半部是富含氮冰的斯普特尼克平原。','Pluto and Charon orbit their barycenter in about 6.39 days. Sputnik Planitia forms the nitrogen-ice-rich western half of Tombaugh Regio.'))+link('https://science.nasa.gov/dwarf-planets/pluto/','NASA · New Horizons'))+
          note(L('另有谷神星、阋神星、妊神星和鸟神星。示意轨道相位可调。','Other dwarfs include Ceres, Eris, Haumea and Makemake. Illustrative orbital phase.'))+'<input type="range" id="plutoDay" min="0" max="639" value="0">';
        const c=$('binary23').getContext('2d');
        ($('plutoDay').oninput=()=>{
          const q=+$('plutoDay').value/639*tau;
          c.clearRect(0,0,720,400);c.save();c.translate(328,192);
          for(const r of [-32,263]){ring(c,0,0,Math.abs(r),'#486580');dot(c,r*Math.cos(q),r*Math.sin(q),r<0?18:9,r<0?'#edcfac':'#abc0d6')}
          dot(c,0,0,3,'white');c.restore();c.fillStyle='#e8cfaa';c.font='26px sans-serif';c.fillText('Δ '+(q/tau*6.39).toFixed(2)+' d',24,38);
        })();return;
      }
      globe(id,live);
      if(id==='Earth')el.innerHTML=btn('seeAur',L('查看极光预报','Aurora forecast'));
      if(id==='Earth')$('seeAur').onclick=()=>open('polar');
      if(id==='Saturn'){
        const angle=t=>Math.asin(dot3(norm(xyz(A.GeoVector(id,t,true))),xyz(A.RotationAxis(id,t).north)))*-1/rad;
        el.innerHTML=card(L('光环倾角 · 未来五年','Ring opening · five years'),note(L('从外到内依次看 A 环、卡西尼缝、B 环和 C 环。土卫六有浓厚大气和液态烃湖。','From the outside look for A, Cassini Division, B and C. Titan has a dense atmosphere and hydrocarbon lakes.'))+
          Array.from({length:6},(_,n)=>{const d=new Date(instant+n*365.25*24*hr);return note(d.toISOString().slice(0,10)+'　'+angle(d).toFixed(2)+'°')}).join(''));
      }
      if(id==='Jupiter'){
        const rows=[],times=[];let prev='';
        for(let i=0;i<289;i++){
          const t=instant+i*10*min,items=jovian(t).filter(m=>m.transit||m.spot).map(m=>m.name+(m.transit?L('凌木',' transit'):'')+(m.spot?L('投影',' shadow'):'')).join(' · ');
          if(items&&items!==prev){
            rows.push(btn('jTime'+times.length,local(t).replace('T',' ')+' · '+items));times.push(t);
          }
          prev=items;
        }
        el.innerHTML=card(L('大红斑与伽利略卫星','Great Red Spot & moons'),note(L('大红斑是南半球的长寿风暴，其经度会漂移。贴图位置不用于预报。下列 48 小时凌木及投影为球形木星、平行光近似，每 10 分钟采样，未筛选本地可见性。','The giant southern storm drifts in longitude. Texture position is illustrative. 48 h transit and shadow estimates use a spherical planet, parallel sunlight and 10 min steps. Check local visibility.'))+rows.join(''));
        el.insertAdjacentHTML('afterbegin',canvas('jTransit',720,460)+'<p id="jInfo"></p><input type="range" id="jStep" min="0" max="288" value="0" aria-label="'+L('木星时刻','Jupiter time')+'">');
        const ctx=$('jTransit').getContext('2d');
        function projectMoons(){
          const t=instant+10*min*Number($('jStep').value);
          ctx.fillStyle='#050f1d';ctx.fillRect(0,0,720,460);
          ctx.save();ctx.beginPath();ctx.arc(360,230,165,0,tau);ctx.clip();
          const gradient=ctx.createRadialGradient(332,200,60,360,230,165);
          gradient.addColorStop(0,'#e8d8bb');gradient.addColorStop(.88,'#d5bb9b');gradient.addColorStop(1,'#7b645a');
          ctx.fillStyle=gradient;ctx.fillRect(180,50,360,360);
          for(const [y,h] of [[-91,13],[-54,27],[27,23],[71,12]]){ctx.fillStyle='#94583f77';ctx.fillRect(190,230+y,340,h)}
          ctx.restore();ctx.font='22px sans-serif';ctx.fillStyle='#91b5de';ctx.fillText('N',352,40);
          for(const [i,m] of jovian(t).entries()){
            const x=360+165*m.x,y=230-165*m.y;
            if(m.spot)dot(ctx,360+165*m.spot[0],230-165*m.spot[1],7,'#231921');
            if(m.transit||Math.hypot(m.x,m.y)>1&&x>12&&x<708&&y>12&&y<448){
              dot(ctx,x,y,9,'#1c3047');dot(ctx,x,y,6,'#ffde88');
              ctx.fillStyle='#75f4f5';ctx.fillText(String(i+1),x+12,y);
            }
            ctx.fillStyle='#dbebfa';ctx.fillText((i+1)+' '+m.name,12,40+i*35);
          }
          $('jInfo').textContent=local(t).replace('T',' ')+L(' · 黄点为近盘卫星，黑点为投影。北为自转轴北端，斑带及点径仅作示意。',' · Gold moons near disk, dark shadows. N marks spin north. Bands and dot sizes illustrative.');
        }
        $('jStep').oninput=projectMoons;projectMoons();
        times.forEach((t,i)=>$('jTime'+i).onclick=()=>{$('jStep').value=(t-instant)/(10*min);projectMoons();$('jTransit').scrollIntoView({block:'center'})});
      }
    }
    $('worldPick').onchange=show;show();
  };
  hooks.scale=()=>{
    const levels=[
      ['地球','Earth',12742/9.46073e12],['地月距离','Earth–Moon',384400/9.46073e12],['日地距离','Sun–Earth',1/63241],['海王星轨道直径','Neptune orbit',60/63241],['奥尔特云外缘估计','Outer Oort estimate',1.6],['比邻星','Proxima',4.246],['银河系盘直径','Milky Way disk',1e5],['本星系群','Local Group',1e7],['室女座超星系团','Virgo Supercluster',1.1e8],['可观测宇宙直径','Observable universe',9.3e10]];
    root.innerHTML=canvas('ladder23')+'<input id="scale23" type="range" min="0" max="900" value="100">'+pair(btn('less23','−'),btn('more23','＋'))+'<div id="stat23"></div>'+note(L('对数缩放，圆环表示相邻的距离或典型跨度。光行时间按静态空间换算，不代表宇宙年龄。','Log zoom. Rings compare characteristic spans or distances. Static light times are not cosmic ages.'));
    const slider=$('scale23'),c=$('ladder23').getContext('2d');
    function draw(){
      const x=+slider.value/100,i=Math.min(8,Math.floor(x)),j=Math.round(x),D=levels[i][2]*(levels[i+1][2]/levels[i][2])**(x-i);
      c.fillStyle='#030c1a';c.fillRect(0,0,720,400);
      for(let k=0;k<250;k++)dot(c,(k*913)%720,(k*k*31)%397,1+k%3*.35,'#9fbbdc');
      for(const [k,row] of levels.entries()){
        const r=150*row[2]/D;if(r<1||r>440)continue;
        ring(c,360,196,r,k===j?'#ffc272':'#629da9',3);
      }
      glow(c,360,196,82,'#5599dd89');dot(c,360,196,8,'#ffe1b2');c.font='28px sans-serif';c.fillStyle='white';c.fillText(D.toPrecision(3)+' ly',18,38);
      $('stat23').innerHTML=card((j+1)+' / 10 · '+namesAt(levels)[j],note(levels[j][2].toPrecision(4)+' ly · '+(levels[j][2]<.001?(levels[j][2]*31557600).toPrecision(3)+' s':levels[j][2].toPrecision(3)+' yr')+(j?' · ×'+(levels[j][2]/levels[j-1][2]).toPrecision(3):'')));
    }
    slider.oninput=draw;$('less23').onclick=()=>{slider.value=(Math.round(slider.value/100)-1)*100;draw()};$('more23').onclick=()=>{slider.value=(Math.round(slider.value/100)+1)*100;draw()};draw();
  };
  hooks.exo=()=>{
    const systems=[...new Set(data23.exo.map(v=>v[0]))];
    const doubles=[['开阳','Mizar',54061,14.4],['天鹅座 β','Albireo',95947,35],['双子座 α','Castor',36850,5.5],['南门二','Alpha Centauri',71683,8]];
    root.innerHTML=sel('exoPick',L('近邻行星系 · 12 pc 内','Hosts within 12 pc'),systems)+'<div id="planets23"></div>'+link('https://exoplanetarchive.ipac.caltech.edu/','NASA Exoplanet Archive · 2026-12-18')+
      card(L('目视双星','Visual pairs'),pair(sel('dualPick',L('目标','Pair'),namesAt(doubles)),num('lens23',L('口径 mm','Aperture mm'),80,1,5000))+'<p id="dualInfo"></p>'+btn('dualJump',L('看星图','Show on sky')));
    ($('exoPick').onchange=()=>{
      const rows=data23.exo.filter(v=>v[0]===systems[+$('exoPick').value]),v=rows[0],h=horizontal(sky.matrix,unit(v[2],v[3]));
      $('planets23').innerHTML=card(esc(v[0]),note((v[4]*3.26156).toFixed(2)+' ly · '+compass(h.az)+' '+h.az.toFixed(1)+'° / '+h.alt.toFixed(1)+'°')+rows.map(o=>note(esc(o[1])+' · '+o[7]+' · '+(o[5]?.toFixed(2)??'—')+' d · '+(o[6]?.toFixed(2)??'—')+' R⊕')).join(''));
    })();
    ($('dualPick').onchange=$('lens23').oninput=()=>{
      const i=+$('dualPick').value,p=doubles[i],limit=116/+$('lens23').value;
      $('dualInfo').textContent=L(['白 / 白','金 / 蓝','白 / 白','黄 / 橙'][i],['white / white','gold / blue','white / white','yellow / orange'][i])+L(' · 典型角距 ',' · Typical separation ')+p[3]+'″ · Dawes '+limit.toFixed(2)+'″ '+(limit<p[3]?L('理论可分','Theoretically resolved'):L('较难分开','Difficult'))+L('。角距随年代变化，视宁度与亮度差也会影响结果。','. Separation varies with epoch. Seeing and contrast matter.');
      $('dualJump').onclick=()=>W23.jump(mapObject(p[2]));
    })();
  };
})();
