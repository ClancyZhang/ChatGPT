// All exports are explicit user actions. Use a document picker in Android.
async function saveAtlasFile(blob,name){
  const cap=globalThis.Capacitor;
  if(cap?.getPlatform?.()==='android'){
    if(!cap.Plugins?.AtlasFiles?.save)throw Error('Missing Android exporter');
    const data=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.onerror=()=>reject(reader.error);
      reader.readAsDataURL(blob);
    });
    return cap.Plugins.AtlasFiles.save({name,data});
  }
  if(cap?.getPlatform?.()==='ios'&&navigator.share&&navigator.canShare&&navigator.userActivation?.isActive){
    const files=[new File([blob],name,{type:blob.type})];
    if(navigator.canShare({files}))return navigator.share({files});
  }
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.href=url;link.download=name;
  try{document.body.append(link);link.click()}
  finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
}
