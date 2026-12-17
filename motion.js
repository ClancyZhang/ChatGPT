// Perspective chart embedded in the home canvas. Local coordinates are
// east, north, up. Never request a camera stream for this view.
const motionMap=(()=>{
  const P=Pointing;
  let snapshot,figures,points,paths,milky,aim=null;
  const grid=[];
  for(let az=0;az<360;az+=30)
    grid.push(Array.from({length:10},(_,i)=>P.direction(az,i*10)));
  for(const alt of [30,60])
    grid.push(Array.from({length:91},(_,i)=>P.direction(i*4,alt)));
  function rebuild(){
    snapshot=sky;figures=charts();
    const enu=vec=>{const [n,w,u]=rotate(sky.matrix,vec);return [-w,n,u]};
    points=[...sky.planets,...catalog].filter(o=>o.alt>=0&&o.id!=='Sun')
      .map(o=>({o,v:P.direction(o.az,o.alt)}));
    paths=figures.map(g=>({g,lines:g.paths.map(path=>path.map(enu))}));
    milky=band.map(enu).filter(v=>v[2]>=0);
  }
  function title(){
    return motionPose?tr('体感星图','Motion sky'):eastern?tr('中国星图','Chinese sky'):tr('全天星图','Sky map');
  }
  // A screen pixel corresponds to f*forward + x*right - y*up.
  // Clip the sky to the positive vertical component, even when rolled.
  function horizon(frame,f,X,Y){
    const height=([x,y])=>frame.forward[2]*f+frame.right[2]*x-frame.up[2]*y;
    const corners=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]],polygon=[],edge=[];
    for(const [i,a] of corners.entries()){
      const b=corners[(i+1)%4],u=height(a),v=height(b);
      if(u>=0)polygon.push(a);
      if((u>=0)!==(v>=0)){
        const t=u/(u-v),hit=a.map((x,j)=>x+(b[j]-x)*t);
        polygon.push(hit);edge.push(hit);
      }
    }
    return {polygon,edge};
  }
  function render(canvas,c,w,h){
    if(!w||!h)return;
    if(snapshot!==sky||figures!==charts())rebuild();
    const X=w/2,Y=h/2,scale=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    canvas.style.cursor='crosshair';
    const frame=motionPose,f=P.focal(w,h,86)*zoom;
    const project=v=>P.project(frame,v,f);
    const inside=(p,margin=0)=>p&&Math.abs(p.x)<=X+margin&&Math.abs(p.y)<=Y+margin;
    const {polygon,edge}=horizon(frame,f,X,Y);
    c.save();c.setTransform(scale,0,0,scale,X*scale,Y*scale);
    c.fillStyle='#091619';c.fillRect(-X,-Y,w,h);
    c.save();c.beginPath();
    for(let i=0;i<polygon.length;i++){
      const [x,y]=polygon[i];if(i)c.lineTo(x,y);else c.moveTo(x,y);
    }
    c.closePath();c.clip();
    const dusk=c.createRadialGradient(0,0,0,0,0,Math.hypot(X,Y));
    dusk.addColorStop(0,'#102341');dusk.addColorStop(1,'#050c19');
    c.fillStyle=dusk;c.fillRect(-X,-Y,w,h);
    if($('galaxy').checked){
      const size=Math.min(240,f*.33);
      for(const v of milky){
        const p=project(v);if(inside(p,size))glow(c,p.x,p.y,size,'#6499ed0c');
      }
    }
    const stroke=(a,b,color,width)=>{
      if(a&&b&&(inside(a,25)||inside(b,25)||a.x*b.x<=0||a.y*b.y<=0))
        line(c,a.x,a.y,b.x,b.y,color,width);
    };
    if($('grid').checked){
      c.setLineDash([3,6]);
      for(const curve of grid){
        let prev=null;
        for(const v of curve){const p=project(v);stroke(prev,p,'#91b8e83b',.8);prev=p}
      }
      c.setLineDash([]);
    }
    if($('myths').checked)MythArt.paint(c,v=>{
      const [n,w,u]=rotate(sky.matrix,v);
      return project([-w,n,u]);
    },X,Y);
    const labels=[],showLines=$('lines').checked,showNames=$('labels').checked;
    if(showLines||showNames)for(const {g,lines} of paths){
      const focus=isFocus(g),rank=focus?0:g.rank;
      const tint=focus?'#ffda82':g.zh?'#e8bb76':'#8dbaf7';
      let x=0,y=0,n=0;
      for(const segment of lines){
        let prev=null;
        for(const v of segment){
          const p=project(v);
          if(showLines)stroke(prev,p,tint+(focus?'ff':rank===1?'a8':'66'),focus?2:1);
          if(v[2]>=0&&inside(p)){x+=p.x;y+=p.y;n++}
          prev=p;
        }
      }
      if(showNames&&n>=(focus?1:2)&&rank<=zoom+1)
        labels.push({x:x/n,y:y/n,name:groupTitle(g),priority:focus?-2:rank+3,color:tint});
    }
    aim=null;hits=[];
    Depth.paint(c,o=>project(o.direction),X,Y,w,h);
    let best=Infinity;
    const radius=Math.min(32,Math.max(16,f*Math.tan(3*rad)));
    for(let i=points.length-1;i>=0;i--){
      const {o,v}=points[i],p=project(v);if(!inside(p))continue;
      const {x,y}=p,planet=!o.vector,chosen=o.id===selected;
      hits.push({o,x:x+X,y:y+Y});
      const r=planet?(o.id==='Moon'?10:3.4):Math.max(.58,2.55-o.mag*.36)*Math.min(1.45,Math.sqrt(zoom));
      if(o.mag<2.7||planet)glow(c,x,y,r*5,o.color+'75');
      if(o.id==='Moon')c.drawImage($('phase'),x-r,y-r,r*2,r*2);
      else dot(c,x,y,r,o.color+(o.mag>5?'ac':'ff'));
      if(planet&&o.id!=='Moon')ring(c,x,y,r+2,o.color+'b0',.8);
      if(chosen)ring(c,x,y,12,'#ffdc90',1.6);
      const named=planet||(eastern&&traditionalNames[o.id])||tr(names[o.id],starsEn[o.id]);
      if(showNames&&(chosen||planet||(named&&o.mag<2.5+zoom*.65)))
        labels.push({x,y,name:o.name,priority:chosen?-4:planet?-3:o.mag,color:planet?'#ffde9d':'#ecf4ff'});
      const d=Math.hypot(x,y);
      if(d<radius&&frame.alt>=0&&(named||chosen||o.mag<=3)){
        const score=d+(named?0:6)+Math.max(0,o.mag)*1.3;
        if(score<best){best=score;aim=o}
      }
    }
    if(guest&&Math.abs(instant-guest.epoch)<=86400000){
      const s=stories[guest.id],o=horizontal(sky.matrix,unit(s[1],s[2])),p=project(P.direction(o.az,o.alt));
      if(o.alt>=0&&inside(p)){
        ring(c,p.x,p.y,11,'#ffce83',2);
        labels.push({...p,name:tr(s[3],s[4]),color:'#ffe5ba',priority:-5});
      }
    }
    c.font='500 12px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
    const used=[{x:0,y:0,half:18}];
    for(const {x,y,name,priority,color} of labels.sort((a,b)=>a.priority-b.priority)){
      const half=c.measureText(name).width/2;
      if(Math.abs(x)+half>X-5)continue;
      for(const gap of (priority>3?[-18,18]:[17,-17])){
        const yy=y+gap;
        if(yy+Y<60||(yy+Y<104&&x+X-half<285)||yy>Y-12)continue;
        if(Math.abs(x)<half+80&&yy>22&&yy<80)continue;
        if(used.some(t=>Math.abs(yy-t.y)<19&&Math.abs(x-t.x)<half+t.half+7))continue;
        used.push({x,y:yy,half});c.strokeStyle='#081528d9';c.lineWidth=3;c.strokeText(name,x,yy);
        c.fillStyle=color;c.fillText(name,x,yy);break;
      }
    }
    Cosmos.paint(c,o=>project(P.direction(o.az,o.alt)),X,Y,w,h);
    HeritageSky.draw(c,o=>project(P.direction(o.az,o.alt)));
    if(typeof Events!=="undefined")Events.skyline(c,o=>project(P.direction(o.az,o.alt)));
  Passages.paint(c,o=>project(P.direction(o.az,o.alt)));
    c.restore();
    if(edge.length===2){
      line(c,...edge[0],...edge[1],'#7ed8c6c9',1.6);
      c.textAlign='center';c.textBaseline='middle';c.font='bold 13px system-ui';
      for(let i=0;i<8;i++){
        const p=project(P.direction(i*45,0));if(!inside(p,-14))continue;
        c.fillStyle='#97e3cb';c.fillText(compass(i*45),p.x-16*frame.right[2],p.y+16*frame.up[2]);
      }
    }
    const ink=aim?'#ffda8c':'#b5ede2';
    ring(c,0,0,12,ink,1.2);
    for(const i of [-1,1]){line(c,i*8,0,i*17,0,ink,1.4);line(c,0,i*8,0,i*17,ink,1.4)}
    skyTools?.arrow(c,frame,X,Y);
    c.restore();
    const item=$('motionTarget');
    item.disabled=!aim;
    const text=aim?tr('查看 ','View ')+aim.name:frame.alt<0?tr('地平线下 · 抬高手机背面','Below horizon · tilt up'):tr('对准亮星查看','Aim at a bright star');
    if(item.textContent!==text)item.textContent=text;
  }
  $('motionTarget').onclick=()=>{if(aim&&motionPose)select(aim,false)};
  return {render,horizon,title};
})();
