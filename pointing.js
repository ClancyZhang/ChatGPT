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
