// Right-handed world coordinates: east, north, up. Angles are in degrees.
// Device Orientation Events use intrinsic Z-X'-Y'' rotations. A rear camera
// looks along the device's negative Z axis, even when the screen rotates.
const Pointing = (() => {
  const d = Math.PI / 180;
  const wrap = a => (a % 360 + 360) % 360;
  const delta = (to, from) => wrap(to - from + 180) - 180;
  const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  function direction(az,alt){
    const k=Math.cos(alt*d);
    return [Math.sin(az*d)*k,Math.cos(az*d)*k,Math.sin(alt*d)];
  }
  function pose(alpha,beta,gamma,screen=0,offset=0){
    const a=(alpha-offset)*d,b=beta*d,g=gamma*d;
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const cg=Math.cos(g),sg=Math.sin(g),c=Math.cos(screen*d),s=Math.sin(screen*d);
    const x=[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg];
    const y=[-cb*sa,ca*cb,sb];
    const forward=[-sa*sb*cg-ca*sg,ca*sb*cg-sa*sg,-cb*cg];
    return {
      right:x.map((v,i)=>v*c-y[i]*s),up:x.map((v,i)=>v*s+y[i]*c),forward,
      az:wrap(Math.atan2(forward[0],forward[1])/d),
      alt:Math.asin(Math.max(-1,Math.min(1,forward[2])))/d
    };
  }
  function sensor(e){
    const {alpha,beta,gamma,webkitCompassHeading:heading}=e;
    if(![beta,gamma].every(Number.isFinite))return null;
    if(e.absolute===true && Number.isFinite(alpha))return {alpha,beta,gamma,source:'absolute'};
    if(Number.isFinite(heading) && heading>=0 && heading<360 && !(e.webkitCompassAccuracy<0)){
      return {alpha:-heading,beta,gamma,source:'compass'};
    }
    return Number.isFinite(alpha)?{alpha,beta,gamma,source:'relative'}:null;
  }
  // Pinhole model. FOV describes the long side of the uncropped video.
  // object-fit: cover crops equally on both sides of the optical axis.
  function focal(w,h,fov,vw=0,vh=0){
    const span=vw&&vh?Math.max(vw,vh)*Math.max(w/vw,h/vh):Math.max(w,h);
    return span/(2*Math.tan(fov*d/2));
  }
  // Capture the same optical centre and cover crop as the displayed video.
  // Rounded canvas dimensions must not stretch the camera's square pixels.
  // A subpixel strip may be cropped, but centred coordinates map exactly by
  // xCSS = xImage / displayScale (and the same for y and focal length).
  function coverGeometry(w,h,fov,vw,vh,maxSize=640){
    if(![w,h,fov,vw,vh,maxSize].every(Number.isFinite)||
       Math.min(w,h,vw,vh)<=0||fov<=0||fov>=160||maxSize<32||maxSize>1024)return null;
    const cover=Math.max(w/vw,h/vh);
    const shrink=Math.min(1,1/cover,maxSize/Math.max(w,h));
    const width=Math.max(1,Math.round(w*shrink)),height=Math.max(1,Math.round(h*shrink));
    if(Math.min(width,height)<16)return null;
    const displayScale=Math.max(width/w,height/h),sample=cover*displayScale;
    const sw=width/sample,sh=height/sample;
    return {width,height,sx:(vw-sw)/2,sy:(vh-sh)/2,sw,sh,displayScale,
      focal:focal(w,h,fov,vw,vh)*displayScale};
  }
  // Full orientation distance, including roll; azimuth alone fails at zenith.
  // Invalid frames fail closed so a stale image correction cannot be retained.
  function frameDistance(a,b){
    const axes=['right','up','forward'];
    if(!a||!b||!axes.every(k=>[a[k],b[k]].every(v=>
      Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.abs(dot(v,v)-1)<1e-3)))return Infinity;
    for(const frame of [a,b]){
      const r=frame.right,u=frame.up,f=frame.forward;
      const cross=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]];
      if(Math.abs(dot(r,u))>=1e-3||Math.abs(dot(r,f))>=1e-3||Math.abs(dot(u,f))>=1e-3||
         dot(cross,f)>-.999)return Infinity;
    }
    const trace=axes.reduce((sum,k)=>sum+dot(a[k],b[k]),0);
    return Math.acos(Math.max(-1,Math.min(1,(trace-1)/2)))/d;
  }
  function project(frame,v,f){
    const depth=dot(frame.forward,v);
    if(depth<=0.01)return null;
    return {x:f*dot(frame.right,v)/depth,y:-f*dot(frame.up,v)/depth};
  }
  function guide(frame,object){
    const v=direction(object.az,object.alt);
    const separation=Math.acos(Math.max(-1,Math.min(1,dot(frame.forward,v))))/d;
    return {turn:delta(object.az,frame.az),lift:object.alt-frame.alt,separation,
      angle:Math.atan2(-dot(frame.up,v),dot(frame.right,v))};
  }
  // Use the top edge when flat, and the back camera when held upright.
  function heading(frame){
    const v=Math.abs(frame.up[2])>0.8 ? frame.forward : frame.up;
    return wrap(Math.atan2(v[0],v[1])/d);
  }
  return {pose,heading,sensor,direction,wrap,delta,project,guide,focal,coverGeometry,frameDistance};
})();

// Fit a rigid rotation from two or more non-collinear reference directions.
// TRIAD seeds the fit, then small rotations reduce squared chord distance.
const Alignment=(()=>{
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const norm=v=>v.map(x=>x/Math.hypot(...v));
  const basis=(a,b)=>{const z=norm(cross(a,b));return [a,cross(z,a),z]};
  const mul=(axes,v)=>axes.map(a=>dot(a,v));
  const transpose=m=>m[0].map((_,i)=>m.map(v=>v[i]));
  function solve(rows){
    let pair,score=.27;
    for(const a of rows)for(const b of rows){
      const d=Math.min(Math.hypot(...cross(a.raw,b.raw)),Math.hypot(...cross(a.sky,b.sky)));
      if(d>score){score=d;pair=[a,b]}
    }
    if(!pair)return null;
    const [a,b]=pair,source=basis(a.raw,b.raw),target=transpose(basis(a.sky,b.sky));
    let m=target.map(row=>mul(transpose(source),row));
    for(let i=0;i<32;i++){
      const step=[0,0,0];
      for(const r of rows)cross(mul(m,r.raw),r.sky).forEach((v,j)=>step[j]+=v/rows.length);
      const angle=Math.hypot(...step);
      if(angle<1e-8)break;
      const k=norm(step),c=Math.cos(angle),s=Math.sin(angle);
      m=transpose(transpose(m).map(v=>cross(k,v).map((x,j)=>v[j]*c+x*s+k[j]*dot(k,v)*(1-c))));
    }
    const errors=rows.map(r=>Math.acos(Math.max(-1,Math.min(1,dot(mul(m,r.raw),r.sky))))*180/Math.PI);
    const rms=Math.hypot(...errors)/Math.sqrt(errors.length);
    if(!Number.isFinite(rms)||Math.max(...errors)>3)return null;
    return {m,rms};
  }
  function correct(raw,fit){
    if(!fit||!raw)return raw;
    const [forward,right,up]=[raw.forward,raw.right,raw.up].map(v=>mul(fit.m,v));
    return {forward,right,up,az:Pointing.wrap(Math.atan2(forward[0],forward[1])*180/Math.PI),alt:Math.asin(Math.max(-1,Math.min(1,forward[2])))*180/Math.PI};
  }
  function add(refs,raw,o){
    if(!o||!raw||o.id==='Sun'||o.kind||o.alt<5||o.alt>80||Math.abs(raw.alt-o.alt)>8)return;
    const next=new Map(refs);
    next.set(o.id,{raw:raw.forward,sky:Pointing.direction(o.az,o.alt)});
    const fit=next.size>1?solve([...next.values()]):null;
    if(next.size>1&&!fit)return;
    refs.set(o.id,next.get(o.id));
    return {fit,offset:Pointing.delta(o.az,raw.az)};
  }
  return {solve,correct,add};
})();
