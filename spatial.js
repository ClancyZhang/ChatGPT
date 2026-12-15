// Tap-assisted local segmentation. Reject open regions and noise.
const Spatial=(()=>{
  function snap(img,x,y,aspect){
    const el=document.createElement('canvas'),w=el.width=Math.max(2,Math.round(640/Math.max(1,aspect))),h=el.height=Math.max(2,Math.round(w*aspect));
    const c=el.getContext('2d');c.fillStyle='white';c.fillRect(0,0,w,h);c.drawImage(img,0,0,w,h);
    const data=c.getImageData(0,0,w,h).data,seen=new Uint8Array(w*h);
    const q=[Math.floor(x*w)+Math.floor(y*w)*w];let sx=0,sy=0,n=0;
    while(q.length){
      const k=q.pop();
      if(seen[k]||k<0||k>=w*h)continue;
      seen[k]=1;
      if(data[4*k]+data[4*k+1]+data[4*k+2]<600)continue;
      const a=k%w,b=Math.floor(k/w);
      if(!a||!b||a===w-1||b===h-1)return null;
      n++;sx+=a;sy+=b;q.push(k-1,k+1,k+w,k-w);
    }
    if(n<64||n>w*h*.65)return null;
    const mx=Math.round(sx/n),my=Math.round(sy/n),i=4*(my*w+mx);
    if(!seen[i/4]||data[i]+data[i+1]+data[i+2]<600)return null;
    return {x:mx/w,y:my/w};
  }
  let stream,serial=0;
  function close(){
    serial++;stream?.getTracks().forEach(t=>t.stop());stream=null;
    const el=$('mockCam');
    if(el){el.srcObject=null;el.hidden=true}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
  window.addEventListener('pagehide',close);
  function html(s,ui){
    const {block,L,btn,note,field,selectBox}=ui;
    return block(L('三维试摆 · A / B','3D room · A / B'),
      note(L('拖动桌、椅和摆件。示意尺寸，非实测。房间和参考人沿用「我的方案」。两套位置随档案保存。','Drag furniture or decor. Approximate sizes. Both variants save with this room.'))+
      '<div class="fieldGrid">'+field(L('方案','Variant'),selectBox('sceneVersion',['A','B'],s.v))+
      field(L('摆件','Decor'),selectBox('sceneItem',Decor.map(d=>L(d.zh,d.en)),s.items[s.v].item))+'</div>'+
      '<div id="modelBox"><canvas width="960" height="720" id="roomModel"></canvas></div>'+
      field(L('旋转视角','View angle'),'<input id="viewAngle" type="range" min="-85" max="85" value="28">')+
      '<p id="variantInfo"></p>'+btn('mine',L('存入档案','Profiles')))+
      block(L('实景叠加','Camera overlay'),note(L('拖动线描图并调整大小。不会识别平面、测距或锁定空间。画面仅在本机预览。','Drag and resize an illustration. Screen overlay without surface tracking. Camera stays local.'))+
      '<div id="camBox"><video id="mockCam" autoplay muted playsinline hidden></video><div id="camArt"></div></div>'+
      field(L('预览大小','Size'),'<input type="range" min="14" max="75" value="34" id="artSize">')+
      '<button type="button" id="camOpen">'+L('打开相机','Camera')+'</button><button type="button" id="camClose">'+L('停止','Stop')+'</button><p role="status" id="camState"></p>');
  }
  function init(item){
    return {v:0,items:[{item,xy:[[-.22,-.16],[.04,.25],[.48,-.25]]},{item,xy:[[.2,-.2],[.2,.2],[-.51,.34]]}]};
  }
  function mount(s,art,L){
    const canvas=$('roomModel');
    if(!canvas?.getContext||!$('viewAngle')?.type)return;
    const c=canvas.getContext('2d'),active=()=>s.items[s.v],cam=$('camArt');
    let C,S,grab=null,orn;
    function draw(){
      const a=+$('viewAngle').value*Math.PI/180;
      C=Math.cos(a);S=Math.sin(a);
      const xy=active().xy;
      const point=(x,y,z=0)=>[480+315*(C*x-S*y),385+190*(S*x+C*y)-270*z];
      c.clearRect(0,0,960,720);
      function poly(pts,color){
        c.beginPath();pts.forEach(v=>c.lineTo(...point(...v)));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#13263877';c.lineWidth=2;c.stroke();
      }
      function box(x,y,z,w,d,h,colors){
        const pts=[[x-w,y-d],[x+w,y-d],[x+w,y+d],[x-w,y+d]];
        for(const k of [2,S>=0?1:3]){
          const a=pts[k],b=pts[(k+1)%4];
          poly([[...a,z],[...b,z],[...b,z+h],[...a,z+h]],colors[k===2?1:2]);
        }
        poly(pts.map(p=>[...p,z+h]),colors[0]);
      }
      const gold=['#e7bc82','#a66945','#744d39'],jade=['#9dd7c5','#518780','#355a61'];
      box(0,0,-.08,1,.78,.08,['#456378','#283c55','#1e3345']);
      for(let i=0;i<8;i++)for(let j=0;j<6;j++)if((i+j)%2)box(-.875+i*.25,-.65+j*.26,0,.125,.13,0,['#4a6a7d']);
      box(0,-.78,0,1,.018,.4,jade);
      const order=[0,1,2].sort((a,b)=>(xy[a][0]-xy[b][0])*S+(xy[a][1]-xy[b][1])*C);
      for(const i of order){
        const [x,y]=xy[i];
        if(i===0){
          for(const dx of [-.28,.28])for(const dy of [-.13,.13])box(x+dx,y+dy,0,.023,.023,.32,gold);
          box(x,y,.32,.34,.18,.05,gold);
        }else if(i===1){
          box(x,y,0,.125,.125,.2,jade);box(x,y+.12,.2,.125,.025,.24,jade);
        }else{
          box(x,y,0,.13,.13,.18,gold);
          const [u,v]=point(x,y,.18);
          c.fillStyle='#132331';c.beginPath();c.arc(u,v-50,56,0,2*Math.PI);c.fill();
          if(orn?.naturalWidth)c.drawImage(orn,u-55,v-105,110,110);
        }
      }
      $('variantInfo').textContent=s.items.map((q,i)=>'AB'[i]+' · '+L(Decor[q.item].zh,Decor[q.item].en)+' · '+q.xy[2].map(n=>Math.round(50+n*50)+'%').join(' / ')).join('　');
    }
    function update(){
      $('sceneItem').value=active().item;
      cam.innerHTML=art(Decor[active().item]);
      orn=new Image();orn.onload=draw;
      orn.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cam.innerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" '));
      draw();
    }
    $('sceneVersion').onchange=e=>{s.v=+e.target.value;update()};
    $('sceneItem').onchange=e=>{active().item=+e.target.value;update()};
    $('viewAngle').oninput=draw;
    function pos(e){
      const r=canvas.getBoundingClientRect(),u=((e.clientX-r.left)*960/r.width-480)/315,v=((e.clientY-r.top)*720/r.height-385)/190;
      return [C*u+S*v,C*v-S*u];
    }
    canvas.onpointerdown=e=>{
      const [x,y]=pos(e);
      const dist=active().xy.map(([a,b],i)=>Math.hypot(x-a+S*[.47,.31,.5][i],y-b+C*[.47,.31,.5][i]));
      const k=dist.indexOf(Math.min(...dist));
      if(dist[k]>.44)return;
      grab={k,x,y,orig:active().xy[k]};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(!grab)return;
      const {orig,k,x,y}=grab,q=pos(e);
      active().xy[k]=q.map((v,i)=>{
        const limit=i===0?(k ? .86 : .66):.59;
        return Math.max(-limit,Math.min(limit,orig[i]+v-[x,y][i]));
      });draw();
    };
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{grab=null};
    cam.onpointerdown=e=>cam.setPointerCapture(e.pointerId);
    cam.onpointermove=e=>{
      if(!cam.hasPointerCapture(e.pointerId))return;
      const r=cam.parentElement.getBoundingClientRect(),pct=t=>Math.min(95,Math.max(5,t*100))+'%';
      cam.style.left=pct((e.clientX-r.left)/r.width);cam.style.top=pct((e.clientY-r.top)/r.height);
    };
    $('artSize').oninput=e=>cam.style.width=e.target.value+'%';
    $('camClose').onclick=close;
    $('camOpen').onclick=async()=>{
      close();const id=serial,video=$('mockCam');
      try{
        const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
        if(id!==serial){next.getTracks().forEach(t=>t.stop());return}
        stream=next;video.srcObject=stream;video.hidden=false;await video.play();$('camState').textContent='';
      }catch{if(id===serial){close();$('camState').textContent=L('未能打开相机，仍可拖动预览。','Camera unavailable. Drag preview remains available.')}}
    };
    update();
  }
  return {close,init,snap,html,mount};
})();
