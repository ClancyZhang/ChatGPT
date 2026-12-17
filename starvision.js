// Experimental, in-memory image matching. No DOM, storage or network access.
// Input/output pixels use the top-left origin. Camera axes are east/north/up
// world vectors as in Pointing; the forward axis looks through the rear lens.
// Confidence is a conservative heuristic score, NOT a calibrated probability.
const StarVision = (() => {
  const DEG = Math.PI / 180, MAX_PIXELS = 1048576;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = a => Math.sqrt(dot(a, a));
  const unit = a => { const n=norm(a); return n>1e-12?a.map(x=>x/n):null; };
  const angle = (a, b) => Math.acos(clamp(dot(a,b),-1,1));
  const finiteVector = v => v&&v.length===3&&Array.from(v).every(Number.isFinite);
  function validFrame(f) {
    if(!f||!['right','up','forward'].every(k=>finiteVector(f[k])&&Math.abs(norm(f[k])-1)<.01))return false;
    return Math.abs(dot(f.right,f.up))<.01&&Math.abs(dot(f.right,f.forward))<.01&&
      Math.abs(dot(f.up,f.forward))<.01&&dot(cross(f.right,f.up),f.forward)<-.99;
  }
  function frameOf(right,up,forward) {
    return {right,up,forward,az:(Math.atan2(forward[0],forward[1])/DEG+360)%360,
      alt:Math.asin(clamp(forward[2],-1,1))/DEG};
  }
  function transformFrame(frame,apply) {
    return frameOf(apply(frame.right),apply(frame.up),apply(frame.forward));
  }
  // Apply the same world-space rotation to a later pose. The caller must reject
  // old poses, changed cameras/crops/FOV, motion and expired calibrations.
  function correctFrame(current,prior,solved) {
    if(![current,prior,solved].every(validFrame))return null;
    return transformFrame(current,v=>[0,1,2].map(k=>
      solved.right[k]*dot(prior.right,v)+solved.up[k]*dot(prior.up,v)+solved.forward[k]*dot(prior.forward,v)));
  }
  function frameDistance(a,b) {
    return Math.acos(clamp((dot(a.right,b.right)+dot(a.up,b.up)+dot(a.forward,b.forward)-1)/2,-1,1))/DEG;
  }
  function project(f,v,focal,w,h) {
    const z=dot(f.forward,v);
    return z>.03?{x:w/2+focal*dot(f.right,v)/z,y:h/2-focal*dot(f.up,v)/z}:null;
  }
  function ray(f,p,focal,w,h) {
    const x=(p.x-w/2)/focal,y=-(p.y-h/2)/focal;
    return unit(f.forward.map((v,k)=>v+x*f.right[k]+y*f.up[k]));
  }
  function quantile(hist,total,p) {
    const target=Math.max(1,total*p);let sum=0;
    for(let i=0;i<256;i++){sum+=hist[i];if(sum>=target)return i;}
    return 255;
  }
  function extract(image,options={}) {
    options=options&&typeof options==='object'?options:{};
    const diagnostics={components:0,rejected:0,detected:0,truncated:false};
    const fail=reason=>({points:[],reason,diagnostics});
    if(!image||!Number.isInteger(image.width)||!Number.isInteger(image.height)||
      image.width<32||image.height<32||!image.data||image.data.length!==image.width*image.height*4)return fail('invalid_image');
    const w=image.width,h=image.height,n=w*h;
    if(n>MAX_PIXELS||w>2048||h>2048)return fail('image_too_large');
    const floor=options.densePair?24:10;
    const lum=new Float32Array(n),hist=new Uint32Array(256);
    let bright=0;
    for(let i=0;i<n;i++){
      const j=i*4,r=image.data[j],g=image.data[j+1],b=image.data[j+2],alpha=image.data[j+3];
      if(!Number.isFinite(r+g+b+alpha)||r<0||g<0||b<0||alpha<0||r>255||g>255||b>255||alpha>255)return fail('invalid_image');
      const value=(.2126*r+.7152*g+.0722*b)*alpha/255;
      lum[i]=value;hist[Math.round(value)]++;
      if(value>210)bright++;
    }
    diagnostics.background=quantile(hist,n,.5);
    diagnostics.brightFraction=bright/n;
    if(diagnostics.background>110||bright/n>.20)return fail('too_bright');
    const tile=32,nx=Math.ceil(w/tile),ny=Math.ceil(h/tile),bg=new Float32Array(nx*ny),noise=new Float32Array(nx*ny);
    for(let ty=0;ty<ny;ty++)for(let tx=0;tx<nx;tx++){
      hist.fill(0);let total=0;
      for(let y=ty*tile;y<Math.min(h,(ty+1)*tile);y++)for(let x=tx*tile;x<Math.min(w,(tx+1)*tile);x++){
        hist[Math.round(lum[y*w+x])]++;total++;
      }
      const k=ty*nx+tx;
      bg[k]=quantile(hist,total,.5);
      noise[k]=Math.max(1.2,(quantile(hist,total,.84)-quantile(hist,total,.16))/2);
    }
    const mask=new Uint8Array(n),signal=new Float32Array(n),queue=new Int32Array(n);
    const left=new Int16Array(w),right=new Int16Array(w),blend=new Float32Array(w);
    for(let x=0;x<w;x++){
      const fx=clamp((x+.5)/tile-.5,0,nx-1),x0=Math.floor(fx);
      left[x]=x0;right[x]=Math.min(nx-1,x0+1);blend[x]=fx-x0;
    }
    const bgRow=new Float32Array(nx),noiseRow=new Float32Array(nx);
    for(let y=1;y<h-1;y++){
      const fy=clamp((y+.5)/tile-.5,0,ny-1),y0=Math.floor(fy),y1=Math.min(ny-1,y0+1),dy=fy-y0;
      for(let x=0;x<nx;x++){
        bgRow[x]=bg[y0*nx+x]*(1-dy)+bg[y1*nx+x]*dy;
        noiseRow[x]=noise[y0*nx+x]*(1-dy)+noise[y1*nx+x]*dy;
      }
      for(let x=1;x<w-1;x++){
        const k=y*w+x,a=left[x],b=right[x],t=blend[x];
        const value=lum[k]-(bgRow[a]+(bgRow[b]-bgRow[a])*t);
        const threshold=5*(noiseRow[a]+(noiseRow[b]-noiseRow[a])*t);
        signal[k]=value>0?value:0;
        if(value>=Math.max(threshold,floor))mask[k]=1;
      }
    }
    const points=[];
    for(let start=0;start<n;start++){
      if(mask[start]!==1)continue;
      diagnostics.components++;
      let head=0,tail=1,flux=0,sx=0,sy=0,sxx=0,syy=0,sxy=0,peak=0,saturated=0;
      let minX=w,minY=h,maxX=0,maxY=0;
      queue[0]=start;mask[start]=2;
      while(head<tail){
        const k=queue[head++],x=k%w,y=Math.floor(k/w),s=signal[k];
        flux+=s;sx+=s*x;sy+=s*y;sxx+=s*x*x;syy+=s*y*y;sxy+=s*x*y;
        peak=Math.max(peak,s);if(lum[k]>=250)saturated++;
        minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          const q=k+dy*w+dx;
          if(q>=0&&q<n&&x+dx>=0&&x+dx<w&&mask[q]===1){mask[q]=2;queue[tail++]=q;}
        }
      }
      const x=sx/flux,y=sy/flux,xx=sxx/flux-x*x,yy=syy/flux-y*y,xy=sxy/flux-x*y;
      const disc=Math.hypot(xx-yy,2*xy),minor=(xx+yy-disc)/2,major=(xx+yy+disc)/2;
      // A star needs a resolved compact PSF. One-pixel hot pixels, long trails,
      // extended lamps/Moon, clipped edges and heavily saturated blobs are out.
      if(tail<3||tail>120||maxX-minX>15||maxY-minY>15||minX<3||minY<3||maxX>w-4||maxY>h-4||
        minor<.16||major>9||major/Math.max(.01,minor)>4||saturated>(options.densePair?12:3)||peak<14){diagnostics.rejected++;continue;}
      points.push({x:x+.5,y:y+.5,flux,peak,area:tail,sigma:Math.sqrt((xx+yy)/2)});
    }
    points.sort((a,b)=>b.flux-a.flux);
    const selected=[];
    for(const p of points)if(!selected.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<4))selected.push(p);
    const limit=clamp(Number.isFinite(options.maxPoints)?Math.floor(options.maxPoints):40,6,40);
    diagnostics.detected=selected.length;diagnostics.truncated=selected.length>limit;
    return {points:selected.slice(0,limit),diagnostics,reason:selected.length<6?'too_few_points':null};
  }
  function pairFrame(prior,a,b,c,d) {
    const u=unit(a.map((v,k)=>v+b[k])),v=unit(a.map((x,k)=>x-b[k]));
    const U=unit(c.map((x,k)=>x+d[k])),V=unit(c.map((x,k)=>x-d[k]));
    if(!u||!v||!U||!V)return null;
    const q=cross(u,v),Q=cross(U,V);
    return transformFrame(prior,x=>[0,1,2].map(k=>U[k]*dot(u,x)+V[k]*dot(v,x)+Q[k]*dot(q,x)));
  }
  function consensus(frame,focal,stars,points,w,h,radius) {
    const projected=stars.map(s=>project(frame,s.v,focal,w,h)),edges=[];
    for(let i=0;i<points.length;i++){
      const candidates=[];
      for(let j=0;j<stars.length;j++){
        const q=projected[j];if(!q)continue;
        const distance=Math.hypot(points[i].x-q.x,points[i].y-q.y);
        if(distance<=radius)candidates.push({i,j,errorPx:distance});
      }
      candidates.sort((a,b)=>a.errorPx-b.errorPx);
      // An unresolved catalog blend cannot independently establish identity.
      if(candidates.length>1&&candidates[1].errorPx-candidates[0].errorPx<.55)continue;
      if(candidates.length)edges.push(candidates[0]);
    }
    edges.sort((a,b)=>a.errorPx-b.errorPx);
    const used=new Set(),matches=[];
    for(const edge of edges)if(!used.has(edge.j)){used.add(edge.j);matches.push(edge);}
    const rms=matches.length?Math.sqrt(matches.reduce((n,m)=>n+m.errorPx*m.errorPx,0)/matches.length):Infinity;
    return {matches,rms,score:matches.length*10-rms};
  }
  function linearSolve(matrix,vector) {
    const n=vector.length,a=matrix.map((row,i)=>[...row,vector[i]]);
    for(let k=0;k<n;k++){
      let pivot=k;
      for(let i=k+1;i<n;i++)if(Math.abs(a[i][k])>Math.abs(a[pivot][k]))pivot=i;
      if(Math.abs(a[pivot][k])<1e-9)return null;
      [a[k],a[pivot]]=[a[pivot],a[k]];
      const value=a[k][k];for(let j=k;j<=n;j++)a[k][j]/=value;
      for(let i=0;i<n;i++)if(i!==k){const m=a[i][k];for(let j=k;j<=n;j++)a[i][j]-=m*a[k][j];}
    }
    return a.map(row=>row[n]);
  }
  function rotateSmall(v,omega) {
    const a=norm(omega);if(a<1e-12)return [...v];
    const axis=omega.map(x=>x/a),c=Math.cos(a),s=Math.sin(a),q=cross(axis,v),t=dot(axis,v)*(1-c);
    return v.map((x,k)=>x*c+q[k]*s+axis[k]*t);
  }
  function refine(model,stars,points,w,h,baseFocal) {
    let frame=model.frame,focal=model.focal,matches=model.matches;
    for(let pass=0;pass<3;pass++){
      if(matches.length<4)break;
      // Consensus is sorted by reprojection error. Downweight long residuals
      // after establishing correspondences, without relaxing acceptance gates.
      const knee=pass===2&&matches.length>=7?clamp(matches[Math.floor(matches.length/2)].errorPx*2,.55,1.5):1.5;
      for(let step=0;step<8;step++){
        const H=Array.from({length:4},()=>[0,0,0,0]),g=[0,0,0,0];
        for(const m of matches){
          const p=points[m.i],v=stars[m.j].v,x=dot(frame.right,v),y=dot(frame.up,v),z=dot(frame.forward,v);
          if(z<.05)continue;
          const X=focal*x/z,Y=-focal*y/z,ex=p.x-w/2-X,ey=p.y-h/2-Y;
          const dx=cross(frame.right,v),dy=cross(frame.up,v),dz=cross(frame.forward,v);
          const jx=dx.map((q,k)=>focal*(q*z-x*dz[k])/(z*z)),jy=dy.map((q,k)=>-focal*(q*z-y*dz[k])/(z*z));
          jx.push(X);jy.push(Y);
          const weight=Math.min(1,knee/Math.max(.01,Math.hypot(ex,ey)));
          for(let a=0;a<4;a++){
            g[a]+=weight*(jx[a]*ex+jy[a]*ey);
            for(let b=0;b<4;b++)H[a][b]+=weight*(jx[a]*jx[b]+jy[a]*jy[b]);
          }
        }
        const delta=linearSolve(H,g);if(!delta||!delta.every(Number.isFinite))break;
        const magnitude=norm(delta),gain=magnitude>.035?.035/magnitude:1;
        const omega=delta.slice(0,3).map(x=>x*gain);
        frame=transformFrame(frame,v=>rotateSmall(v,omega));
        focal*=Math.exp(clamp(delta[3],-.04,.04));
        if(focal/baseFocal<.82||focal/baseFocal>1.18)return null;
        if(norm(omega)<1e-7&&Math.abs(delta[3])<1e-7)break;
      }
      const fit=consensus(frame,focal,stars,points,w,h,pass===2?2.5:3.5);
      matches=fit.matches;
    }
    return {frame,focal,...consensus(frame,focal,stars,points,w,h,2.5)};
  }
  function geometry(matches,points,w,h) {
    let mx=0,my=0,minX=w,maxX=0,minY=h,maxY=0;
    for(const m of matches){const p=points[m.i];mx+=p.x;my+=p.y;minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
    mx/=matches.length;my/=matches.length;
    let xx=0,yy=0,xy=0;
    for(const m of matches){const p=points[m.i],x=p.x-mx,y=p.y-my;xx+=x*x;yy+=y*y;xy+=x*y;}
    xx/=matches.length;yy/=matches.length;xy/=matches.length;
    const minor=Math.sqrt(Math.max(0,(xx+yy-Math.hypot(xx-yy,2*xy))/2));
    const spread=minor/Math.min(w,h),spanX=(maxX-minX)/w,spanY=(maxY-minY)/h;
    return {spread,spanX,spanY,valid:spread>=.055&&spanX>=.22&&spanY>=.22};
  }
  function solve(input) {
    const {image,stars,frame,focal}=input||{};
    const options=input?.options&&typeof input.options==='object'?input.options:{};
    const extraction=extract(image,options),diagnostics={...extraction.diagnostics,evaluated:0,pairChecks:0};
    const fail=(reason,model)=>({accepted:false,reason,confidence:0,frame:null,focalScale:1,matches:[],
      inliers:model?.matches?.length||0,rmsPx:Number.isFinite(model?.rms)?model.rms:null,diagnostics});
    if(extraction.reason)return fail(extraction.reason);
    if(!validFrame(frame)||!Number.isFinite(focal)||focal<image.width*.15||focal>Math.max(image.width,image.height)*5||!Array.isArray(stars)||stars.length>8192)return fail('invalid_prior');
    const w=image.width,h=image.height,points=extraction.points;
    const maxCorrection=clamp(Number.isFinite(options.maxCorrectionDeg)?options.maxCorrectionDeg:12,1,12);
    const margin=maxCorrection*DEG+1.5*DEG,gateCos=Math.cos(margin);
    const halfDiagonal=Math.atan(Math.hypot(w,h)/(2*focal));
    const ids=new Set();
    const candidates=stars.filter(s=>{
      if(!s||!((typeof s.id==='string'&&s.id.length>0&&s.id.length<=64)||(typeof s.id==='number'&&Number.isFinite(s.id)))||
        ids.has(s.id)||!finiteVector(s.v)||Math.abs(norm(s.v)-1)>.01||!Number.isFinite(s.mag)||s.mag>6)return false;
      ids.add(s.id);return dot(frame.forward,s.v)>Math.cos(Math.min(1.5,halfDiagonal+margin));
    }).sort((a,b)=>a.mag-b.mag).slice(0,128).map(s=>({id:s.id,mag:s.mag,v:unit(s.v)}));
    diagnostics.catalogStars=candidates.length;
    if(candidates.length<6)return fail('too_few_catalog_stars');
    const seeds=points.slice(0,14),hypotheses=new Map();
    const keep=model=>{
      if(model.matches.length<4)return;
      const key=model.matches.map(m=>m.i+':'+m.j).sort().join(',');
      const previous=hypotheses.get(key);
      if(!previous||previous.score<model.score)hypotheses.set(key,model);
      if(hypotheses.size>60){
        const ranked=[...hypotheses.entries()].sort((a,b)=>b[1].score-a[1].score);
        for(const [key] of ranked.slice(30))hypotheses.delete(key);
      }
    };
    // Five focal hypotheses only bootstrap correspondence. Continuous focal
    // refinement follows, bounded to +/-10% of the user's lens setting.
    let exhausted=false;
    outer:for(const scale of [1,.95,1.05,.90,1.10]){
      const f=focal*scale,rays=seeds.map(p=>ray(frame,p,f,w,h));
      const nearby=rays.map(r=>candidates.map((s,j)=>({j,proximity:dot(r,s.v)})).filter(x=>x.proximity>=gateCos).sort((a,b)=>b.proximity-a.proximity));
      for(let i=0;i<seeds.length;i++)for(let j=i+1;j<seeds.length;j++){
        const separation=angle(rays[i],rays[j]);
        if(separation<4*DEG||separation>80*DEG)continue;
        const tolerance=clamp(.15*DEG+separation*.025,.4*DEG,1.2*DEG);
        for(const a of nearby[i])for(const b of nearby[j]){
          diagnostics.pairChecks++;
          if(diagnostics.pairChecks>120000){exhausted=true;break outer;}
          if(a.j===b.j||Math.abs(angle(candidates[a.j].v,candidates[b.j].v)-separation)>tolerance)continue;
          const corrected=pairFrame(frame,rays[i],rays[j],candidates[a.j].v,candidates[b.j].v);
          if(!corrected||frameDistance(frame,corrected)>maxCorrection+.3)continue;
          diagnostics.evaluated++;
          if(diagnostics.evaluated>4500){exhausted=true;break outer;}
          keep({frame:corrected,focal:f,...consensus(corrected,f,candidates,points,w,h,4.5)});
        }
      }
    }
    if(exhausted)return fail('search_limit');
    const refined=[];
    for(const seed of [...hypotheses.values()].sort((a,b)=>b.score-a.score).slice(0,30)){
      const model=refine(seed,candidates,points,w,h,focal);
      if(model&&model.matches.length>=6&&Number.isFinite(model.rms))refined.push(model);
    }
    refined.sort((a,b)=>b.score-a.score);
    const best=refined[0];if(!best)return fail('no_match');
    const g=geometry(best.matches,points,w,h),rotationDeg=frameDistance(frame,best.frame),focalScale=best.focal/focal;
    Object.assign(diagnostics,g,{rotationDeg,focalScale,inlierRatio:best.matches.length/points.length});
    if(rotationDeg>maxCorrection||focalScale<.9||focalScale>1.1)return fail('excessive_correction',best);
    if(!g.valid)return fail('weak_geometry',best);
    const assignments=new Map(best.matches.map(m=>[m.i,m.j]));
    for(const other of refined.slice(1)){
      if(other.matches.length<best.matches.length-1||other.rms>Math.max(.9,best.rms*1.6))continue;
      const distinct=other.matches.filter(m=>assignments.get(m.i)!==m.j).length;
      if(distinct>=Math.max(2,other.matches.length*.25))return fail('ambiguous',best);
    }
    const ratio=best.matches.length/points.length;
    const confidence=clamp(.30+.22*Math.min(1,(best.matches.length-4)/8)+.18*ratio+
      .15*Math.exp(-best.rms*best.rms/4)+.15*Math.min(1,g.spread/.18),0,.99);
    if(ratio<.4||best.rms>2||confidence<.68)return fail('low_confidence',best);
    return {accepted:true,reason:'matched',confidence,frame:best.frame,focalScale,
      matches:best.matches.map(m=>({id:candidates[m.j].id,x:points[m.i].x,y:points[m.i].y,errorPx:m.errorPx})),
      inliers:best.matches.length,rmsPx:best.rms,diagnostics};
  }
  // Fit a rectilinear camera to two identified fixed stars, then require
  // independent consensus on the rest of the frame. Never used by live AR.
  function solvePair({image,stars,anchors}){
    // A second pass isolates bright cores in crowded photos. Retain
    // the same geometric and consensus checks. Never relax live AR.
    let extracted=extract(image);
    const densePair=extracted.diagnostics.detected>160;
    if(densePair)extracted=extract(image,{densePair});
    const fail=reason=>({accepted:false,reason,matches:[],diagnostics:extracted.diagnostics});
    if(extracted.reason)return fail(extracted.reason);
    if(anchors?.length!==2||!Array.isArray(stars))return fail('anchor_missing');
    const {width:w,height:h}=image;
    const refs=anchors.map(a=>stars.find(v=>v.id===a.id));
    if(!refs.every(s=>s&&finiteVector(s.v))||refs[0]===refs[1])return fail('anchor_missing');
    const snapped=anchors.map(a=>{
      let best=null,dist=Math.max(7,Math.max(w,h)*.022);
      for(const p of extracted.points){
        const d=Math.hypot(p.x-a.x,p.y-a.y);
        if(d<dist){best=p;dist=d}
      }
      return best;
    });
    if(!snapped.every(Boolean)||snapped[0]===snapped[1])return fail('anchor_snap');
    const [a,b]=snapped;
    if(Math.hypot(a.x-b.x,a.y-b.y)<Math.max(w,h)*.18)return fail('anchor_close');
    const initial=frameOf([1,0,0],[0,0,1],[0,1,0]);
    const [left,right]=refs.map(s=>s.v),arc=angle(left,right);
    const rays=f=>snapped.map(p=>ray(initial,p,f,w,h));
    const diff=f=>angle(...rays(f))-arc;
    const span=Math.max(w,h)/2;
    let lo=span/Math.tan(60*DEG),hi=span/Math.tan(7.5*DEG);
    if(diff(lo)<0||diff(hi)>0)return fail('anchor_fov');
    for(let i=0;i<32;i++){
      const f=(lo+hi)/2;
      if(diff(f)>0)lo=f;else hi=f;
    }
    const focal=(lo+hi)/2,frame=pairFrame(initial,...rays(focal),left,right);
    if(!frame)return fail('anchor_close');
    const result=solve({image,stars,frame,focal,options:{maxCorrectionDeg:3,densePair}});
    if(!result.accepted)return result;
    if(!refs.every((s,i)=>result.matches.some(m=>m.id===s.id&&Math.hypot(m.x-snapped[i].x,m.y-snapped[i].y)<1)))return fail('anchor_mismatch');
    return {...result,fov:2*Math.atan(span/(focal*result.focalScale))/DEG};
  }
  return {extract,solve,solvePair,correctFrame,frameDistance};
})();
