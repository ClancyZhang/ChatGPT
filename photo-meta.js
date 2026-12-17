// Read selected capture settings and timestamp. No GPS IFD traversal.
const PhotoMeta=(()=>{
  function read(buffer){
    const view=new DataView(buffer);
    if(view.byteLength<12||view.getUint16(0)!==0xffd8)return {};
    for(let pos=2;pos+10<=view.byteLength;){
      const marker=view.getUint16(pos),size=view.getUint16(pos+2);
      if(marker===0xffda||size<2||pos+size+2>view.byteLength)break;
      if(marker===0xffe1&&size>16&&view.getUint32(pos+4)===0x45786966&&view.getUint16(pos+8)===0){
        try{return parse(new DataView(buffer,pos+10,size-8))}catch{return {}}
      }
      pos+=2+size;
    }
    return {};
  }
  function parse(t){
    const little=t.getUint16(0)===0x4949;
    if(!little&&t.getUint16(0)!==0x4d4d)return {};
    const u16=p=>t.getUint16(p,little),u32=p=>t.getUint32(p,little);
    if(u16(2)!==42)return {};
    function tag(base,id,type,count){
      const entries=u16(base);
      if(entries>1024||base+2+entries*12>t.byteLength)return;
      for(let i=0;i<entries;i++){
        const p=base+2+i*12;
        if(u16(p)!==id||u16(p+2)!==type||u32(p+4)!==count)continue;
        if(type===3)return u16(p+8);
        const at=u32(p+8);
        if(type===4)return at;
        if(type===5&&at+8<=t.byteLength&&u32(at+4))return u32(at)/u32(at+4);
        if(at+count>t.byteLength)return;
        return String.fromCharCode(...new Uint8Array(t.buffer,t.byteOffset+at,count-1));
      }
    }
    const base=tag(u32(4),0x8769,4,1);
    if(!base)return {};
    const d=tag(base,0x9003,2,20),z=tag(base,0x9011,2,7),f=tag(base,0xa405,3,1);
    const info={};
    if(d&&/^\d{4}:\d\d:\d\d \d\d:\d\d:\d\d$/.test(d)){
      const stamp=d.slice(0,10).replaceAll(':','-')+'T'+d.slice(11);
      const epoch=Date.parse(stamp+'Z');
      if(Number.isFinite(epoch)&&new Date(epoch).toISOString().startsWith(stamp)){
        info.stamp=stamp.slice(0,16);
        if(z&&/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(z)&&Math.abs(epoch-Date.parse(stamp+z))<=14*3600000)info.epoch=Date.parse(stamp+z);
      }
    }
    if(f>=10&&f<=140)info.mm=f;
    const iso=tag(base,0x8827,3,1),secs=tag(base,0x829a,5,1),aperture=tag(base,0x829d,5,1),focal=tag(base,0x920a,5,1);
    if(iso)info.iso=iso;
    if(secs)info.seconds=secs;
    if(aperture)info.aperture=aperture;
    if(focal)info.focal=focal;
    return info;
  }
  function fov(mm,w,h){
    const span=Math.max(w,h)*Math.hypot(36,24)/Math.hypot(w,h);
    return Math.round(3600/Math.PI*Math.atan(span/(2*mm)))/10;
  }
  return {read,fov};
})();
