// The portable archive contains user-created records, not the downloadable third-party library.
(()=>{
  const {L,esc,btn,num,sel,link,note,card,canvas,pair,root,hooks,put,say}=W23;
  const logs=()=>Album.access('log','getAll');
  W23.exif=async file=>{
    try{
      const m=PhotoMeta.read(await file.slice(0,524288).arrayBuffer());
      return [m.stamp,m.iso&&'ISO '+m.iso,m.aperture&&'ƒ/'+m.aperture.toFixed(1),m.seconds&&(m.seconds<.5?'1/'+Math.round(1/m.seconds):m.seconds.toFixed(2))+' s',m.focal?m.focal.toFixed(1)+' mm':m.mm&&m.mm+' mm (eq)'].filter(Boolean).join(' · ');
    }catch{return ''}
  };
  const fileBytes=async blob=>blob?{mime:blob.type,b64:Vault.encode(new Uint8Array(await blob.arrayBuffer()))}:null;
  // Limits apply to the original files, not their longer Base64 representation.
  const photo=(b,isPlan=false)=>{
    if(!b)return null;
    const max=(isPlan?20:15)*1024*1024;
    const types=isPlan?/^image\/(jpeg|png|webp)$/i:/^image\/(jpeg|png|webp|heic|avif)$/i;
    if(!types.test(b.mime)||typeof b.b64!=='string'||b.b64.length>4*Math.ceil(max/3))throw Error('attachment');
    const bytes=Vault.decode(b.b64);
    if(bytes.length>max)throw Error('attachment');
    return new Blob([bytes],{type:b.mime});
  };
  // A logged observation belongs to its original local day, even after travel or import.
  function logDate(r){
    if(Number.isFinite(r.time)&&Number.isFinite(r.zone)&&r.zone>=-12&&r.zone<=14){
      const d=new Date(r.time+r.zone*hr);
      if(d.getUTCFullYear()>=1000&&d.getUTCFullYear()<=2100)return d.toISOString().slice(0,10);
    }
    const text=String(r.when||''),m=/^(\d{4})-(\d\d)-(\d\d)(?=[ T]|$)/.exec(text.trim());
    if(m){
      const date=m.slice(1).join('-'),t=Date.parse(date);
      if(Number.isFinite(t)&&new Date(t).toISOString().startsWith(date))return date;
    }
    return text.match(/\d{4}/)?.[0]||'—';
  }
  function logId(r){
    if(Number.isSafeInteger(r.id)||typeof r.id==='string'&&r.id.trim())return String(r.id).trim();
    // Legacy generated labels begin with a catalogue number. M87* is not M87.
    const title=String(r.title||'').trim();
    if(/^M\s*87\s*(?:\*|黑洞|black hole|star\b)/i.test(title))return 'M87*';
    const m=/^M\s*(\d{1,3})(?=\s|$)/i.exec(title);
    return m&&+m[1]>=1&&+m[1]<=110?'M'+Number(m[1]):null;
  }
  function logReport(rows,period,monthly){
    const targets=new Map(),places=new Set(),days=new Set();
    for(const {r,date,id} of rows){
      const title=String(r.title||'').trim();
      const key=id?'id:'+id:'title:'+title;
      if((id||title)&&!targets.has(key))targets.set(key,title||id);
      if(date.length===10)days.add(date);
      if(Number.isFinite(r.lat)&&Number.isFinite(r.lon)&&Math.abs(r.lat)<=90&&Math.abs(r.lon)<=180)
        places.add(r.lat+','+r.lon);
    }
    const summary=period+' · '+L('记录 ','Logs ')+rows.length+L(' · 观测日期数 ',' · Days ')+days.size+
      L(' · 目标 ',' · Objects ')+targets.size+L(' · 地点 ',' · Sites ')+places.size+L(' · 照片 ',' · Photos ')+rows.filter(o=>o.r.photo).length;
    if(!rows.length){
      $('annualLog').innerHTML=note(L('本年度暂无记录。可切换年份，或从星图选择目标后点「记录」。','No logs this year. Choose another year or select a target on the map and tap Log.'));
      return;
    }
    $('annualLog').innerHTML=note(summary)+canvas('footprints',720,360)+note(L('仅统计有效坐标。日期按记录时区，无法确定具体日期的旧记录不计入天数。','Only valid coordinates count. Days use logged offsets and exclude undated entries.'))+
      note([...targets.values()].slice(0,12).map(esc).join(' · '))+btn('annualTxt',monthly?L('导出本月记录','Export month'):L('导出年度记录','Export year'));
    const c=$('footprints').getContext('2d');c.fillStyle='#061626';c.fillRect(0,0,720,360);c.font='17px sans-serif';c.fillStyle='#91abcc';
    for(let i=0;i<720;i+=60){line(c,i,0,i,360,'#446280');if(i%120===0)c.fillText(i/2-180+'°',i+3,355)}
    for(let j=0;j<360;j+=60){line(c,0,j,720,j,j===180?'#b19a56':'#37516a');c.fillText(90-j/2+'°',4,j+20)}
    for(const s of places){const [y,x]=s.split(',').map(Number);dot(c,360+2*x,180-2*y,7,'#82f4cc')}
    $('annualTxt').onclick=async()=>{
      const report=summary+'\n\n'+rows.map(({r})=>[r.when,r.title,r.gear,r.meta,r.note].filter(Boolean).join('\n')).join('\n\n');
      try{await saveAtlasFile(new Blob([report],{type:'text/plain'}),'StarAtlas-'+(period==='—'?'Undated':period)+(monthly?'-Month':'-Year')+'.txt')}
      catch{say(L('导出失败','Export failed'))}
    };
  }
  hooks.logs=async(live,clean)=>{
    const urls=[];clean(()=>urls.forEach(u=>URL.revokeObjectURL(u)));
    try{
      const all=(await logs()).reverse();if(!live())return;
      const logsByDate=all.map(r=>({r,date:logDate(r),id:logId(r)}));
      const years=[...new Set([day().slice(0,4),...logsByDate.map(o=>o.date.slice(0,4))])],images=all.filter(o=>o.photo);
      root.innerHTML=sel('yearLog',L('年度观星报告','Observing year'),years)+'<div id="logPeriod"></div><div id="annualLog"></div>'+
        card(L('照片对照','Compare photos'),images.length?pair(...[0,1].map((n)=>sel('pic'+n,n?'B':'A',images.map(x=>x.title+' · '+x.when),Math.min(n,images.length-1))))+'<div id="twoPics" class="pair23"></div>':note(L('在星图点目标 → 记录，保存照片后可在这里对照。','Select a target → Log. Add images for comparison.')))+
        card(L('梅西耶挑战 · 已记录','Messier challenge · logged'),'<div id="challenge23"></div>')+btn('vault23',L('加密备份与迁移','Encrypted transfer'));
      const done=new Set(logsByDate.map(o=>o.id));
      const checklist=Cosmos.objects.slice(0,110);
      $('challenge23').innerHTML=note(checklist.filter(o=>done.has(o.id)).length+' / 110')+checklist.map(o=>btn('goal'+o.id,(done.has(o.id)?'✓ ':'')+o.id)).join('');
      for(const o of checklist)$('goal'+o.id).onclick=()=>W23.jump(o);
      $('vault23').onclick=()=>W23.open('backup');
      ($('yearLog').onchange=()=>{
        const y=years[+$('yearLog').value],annual=logsByDate.filter(o=>o.date.slice(0,4)===y);
        const months=[...new Set(annual.filter(o=>o.date.length===10).map(o=>o.date.slice(0,7)))].sort();
        $('logPeriod').innerHTML=sel('monthLog',L('报告月份','Report month'),[L('全年','All months'),...months]);
        const menu=$('monthLog');
        menu.disabled=!months.length;
        menu.onchange=()=>{
          const month=months[+menu.value-1];
          logReport(month?annual.filter(o=>o.date.startsWith(month)):annual,month||y,!!month);
        };
        menu.onchange();
      })();
      if(images.length)($('pic0').onchange=$('pic1').onchange=()=>{
        urls.splice(0).forEach(u=>URL.revokeObjectURL(u));$('twoPics').replaceChildren();
        for(const i of [0,1]){
          const r=images[+$('pic'+i).value],img=new Image(),p=document.createElement('p');
          img.src=URL.createObjectURL(r.photo);urls.push(img.src);p.textContent=[r.gear,r.meta].filter(Boolean).join(' · ');p.prepend(img);$('twoPics').append(p);
        }
      })();
    }catch{if(live())say(L('无法读取观测记录','Cannot read journal'))}
  };
  const keys=['pins','sites','rooms','costs','last'];
  const check=ok=>{if(!ok)throw Error('format')};
  const parse=s=>JSON.parse(s,(k,v)=>{check(!['__proto__','prototype','constructor'].includes(k));return v});
  const limit=200*1024*1024;
  // The Android bridge accepts 64 MiB of base64. Keep each document well below it.
  const chunkSize=24*1024*1024;
  async function savePackage(out){
    const name='StarAtlas-Full-'+Date.now();
    if(globalThis.Capacitor?.getPlatform?.()!=='android'||out.size<=chunkSize)return saveAtlasFile(out,name+'.atlas');
    const n=Math.ceil(out.size/chunkSize);
    if(!confirm(L('将依次保存 '+n+' 个分卷，恢复时请同时选择全部分卷。','Save '+n+' parts. Select all parts together to restore.')))throw Error('cancelled');
    for(let i=0;i<n;i++){
      say(L('正在保存分卷 ','Saving part ')+(i+1)+' / '+n);
      await saveAtlasFile(out.slice(i*chunkSize,(i+1)*chunkSize),name+'-'+(i+1)+'-of-'+n+'.atlas');
    }
  }
  const joinPackage=files=>{
    if(!files.length)throw Error('select');
    const part=/^(StarAtlas-Full-\d+)-(\d+)-of-(\d+)/;
    if(files.length===1&&!part.test(files[0].name))return files[0];
    const parts=Array.from(files,f=>{
      const m=part.exec(f.name);
      if(!m||+m[3]!==files.length)throw Error('parts');
      return {f,group:m[1],i:+m[2]};
    }).sort((a,b)=>a.i-b.i);
    if(!parts.every((p,i)=>p.i===i+1&&p.group===parts[0].group))throw Error('parts');
    return new Blob(parts.map(p=>p.f));
  };
  function settingsOK(o){
    check(o&&typeof o==='object');
    if(o.rooms!=null){
      check(typeof o.rooms==='object'&&!Array.isArray(o.rooms));
      for(const [k,r] of Object.entries(o.rooms)){
        check(/^-?\d{1,3}-[01]$/.test(k));
        for(const [param,min,max] of [['w',80,5000],['h',80,5000],['z',100,1000],['clear',0,300]])
          check(Number.isFinite(r[param])&&r[param]>=min&&r[param]<=max);
        check(Array.isArray(r.items)&&r.items.length<=80&&r.items.every(a=>Array.isArray(a)&&a.length===6&&
          Number.isInteger(a[0])&&a[0]>=0&&a[0]<=6&&a.every((x,i)=>Number.isFinite(x)&&x>=(i>=3?1:0)&&x<=5000)));
      }
    }
    if(o.costs!=null)check(typeof o.costs==='object'&&!Array.isArray(o.costs)&&Object.values(o.costs).every(x=>Number.isFinite(x)&&x>=0));
    if(o.sites!=null)check(Array.isArray(o.sites)&&W23.validSites(o.sites).length===o.sites.length);
    if(o.pins!=null)check(Array.isArray(o.pins)&&o.pins.every(k=>typeof k==='string'));
    if(o.last!=null)check(typeof o.last==='string');
  }
  const labels=()=>L(['快捷入口','地点','房间方案','预算','启动地点'],['Shortcuts','Sites','Room plans','Costs','Startup site']);
  const missingNames=list=>list.map(k=>labels()[keys.indexOf(k)]).join(' / ');
  // A missing value is normal. A failed read or malformed record is not.
  function readSetting(k){
    try{
      const raw=localStorage.getItem('atlas23.'+k);
      if(raw===null)return null;
      const v=parse(raw);
      check(v!==null||k==='last');
      settingsOK({[k]:v});
      return v;
    }catch{throw Error('setting:'+k)}
  }
  W23.readSetting=readSetting;
  async function pack(password){
    const settings={},omittedSettings=[];
    // Wait for earlier imports and pending saves before taking the settings
    // snapshot. Release both locks before prompts, file reads and encryption.
    await W23.exclusive('archive-import',()=>W23.exclusive('settings',()=>{
      for(const k of keys){
        try{settings[k]=readSetting(k)}catch{omittedSettings.push(k)}
      }
    }));
    if(omittedSettings.length&&!confirm(L(
      '无法读取以下本机数据。仅另存不完整的备份？请保留旧备份。','Cannot read the following local data. Save a partial backup separately and keep the old backup?'
    )+'\n'+missingNames(omittedSettings)))throw Error('partial');
    const profiles=await profileRecords23('getAll'),journal=await logs();
    check(journal.reduce((n,r)=>n+(r.photo?.size||0),0)+profiles.reduce((n,p)=>n+(p.family?.plan?.size||0),0)<limit*.75);
    for(const r of journal)r.photo=await fileBytes(r.photo);
    for(const p of profiles)if(p.family?.plan)p.family.plan=await fileBytes(p.family.plan);
    let unverifiedFavourites=false;
    const favourites=await Inspector.snapshot(()=>{unverifiedFavourites=true});
    const obj={profiles,journal,favourites,settings,omittedSettings,unverifiedFavourites};
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await Vault.derive(password,salt);
    const bytes=new TextEncoder().encode(JSON.stringify(obj));
    settingsOK(obj.settings);check(bytes.length+52<limit);
    const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);
    return new Blob(['ATLAS23\n',salt,iv,enc],{type:'application/octet-stream'});
  }
  async function decode(blob,password){
    check(blob.size<limit);
    const bytes=new Uint8Array(await blob.arrayBuffer());
    check(new TextDecoder().decode(bytes.slice(0,8))==='ATLAS23\n');
    const key=await Vault.derive(password,bytes.slice(8,24));
    const obj=parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(24,36)},key,bytes.slice(36))));
    settingsOK(obj.settings);
    if(obj.unverifiedFavourites!==undefined)check(typeof obj.unverifiedFavourites==='boolean');
    if(obj.omittedSettings!==undefined)check(Array.isArray(obj.omittedSettings)&&obj.omittedSettings.every(k=>keys.includes(k)&&obj.settings[k]==null));
    for(const p of obj.profiles){
      if(!p.vault){Vault.validate(p);if(p.family?.plan)p.family.plan=photo(p.family.plan,true)}
      else check(p.vault==='atlas-1'&&typeof p.cipher==='string');
      check(Number.isSafeInteger(p.id)&&Number.isSafeInteger(p.time));
    }
    for(const r of obj.journal){
      check(Number.isSafeInteger(r.key)&&typeof r.when==='string'&&typeof r.title==='string'&&typeof r.note==='string');
      if(r.sourceKey!=null)check(Number.isSafeInteger(r.sourceKey));
      r.photo=photo(r.photo);
    }
    check(obj.favourites.every(id=>['string','number'].includes(typeof id)));
    return obj;
  }
  // Timestamps are local keys, not unique IDs across devices. Keep the original
  // timestamp for comparisons after renumbering, including future re-exports.
  async function sameLog(a,b){
    const fields=r=>JSON.stringify(Object.keys(r).sort()
      .filter(k=>k!=='key'&&k!=='sourceKey'&&k!=='photo'&&r[k]!==undefined)
      .map(k=>[k,r[k]]));
    if(fields(a)!==fields(b))return false;
    const x=a.photo,y=b.photo;
    if(!x||!y)return !x&&!y;
    if(x.size!==y.size||x.type!==y.type)return false;
    const step=256*1024;
    for(let i=0;i<x.size;i+=step){
      const left=new Uint8Array(await x.slice(i,i+step).arrayBuffer());
      const right=new Uint8Array(await y.slice(i,i+step).arrayBuffer());
      for(let j=0;j<left.length;j++)if(left[j]!==right[j])return false;
    }
    return true;
  }
  function merge(o){
    return W23.exclusive('archive-import',()=>mergeOnce(o));
  }
  async function mergeOnce(o){
    // Do not insert logs or profiles when a destination is already unreadable.
    if(o.settings.sites?.length)W23.sites(true);
    for(const k of keys)if(k!=='sites'&&o.settings[k]!=null)readSetting(k);
    const existing=await logs(),groups=new Map(),used=new Set();
    function index(r){
      const source=r.sourceKey??r.key;
      if(!groups.has(source))groups.set(source,[]);
      groups.get(source).push(r);used.add(r.key);
    }
    existing.forEach(index);
    const profiles=await profileRecords23('getAll');
    let added=0;
    nextLog:for(const r of o.journal){
      const sourceKey=r.sourceKey??r.key;
      for(const old of groups.get(sourceKey)||[])if(await sameLog(old,r))continue nextLog;
      let key=r.key;
      while(used.has(key)){key++;check(Number.isSafeInteger(key))}
      const entry={...r,sourceKey,key};
      entry.key=await Album.insertLog(entry);index(entry);added++;
    }
    for(const p of o.profiles){
      // IndexedDB auto-increments local IDs. Compare actual content across devices.
      const same=profiles.filter(r=>r.time===p.time);
      if(same.length){
        const signature=async r=>{
          const x={...r};delete x.id;
          if(x.family?.plan)x.family={...x.family,plan:await fileBytes(x.family.plan)};
          return JSON.stringify(x);
        };
        const incoming=await signature(p);
        if((await Promise.all(same.map(signature))).includes(incoming))continue;
      }
      const item={...p};delete item.id;await profileRecords23('add',item);profiles.push(p);added++;
    }
    await Inspector.mergeSaved(o.favourites);
    if(keys.some(k=>o.settings[k]!=null))await W23.exclusive('settings',()=>{
      for(const k of keys)if(o.settings[k]!=null){
        if(k==='sites'&&Array.isArray(o.settings[k])){
          if(!o.settings[k].length)continue;
          const rows=W23.sites(true);
          check(put(k,[...rows,...o.settings[k].filter(v=>!rows.some(r=>r.lat===v.lat&&r.lon===v.lon&&r.zone===v.zone))]));
        }else if(k==='rooms'||k==='costs')check(put(k,{...o.settings[k],...readSetting(k)}));
        else if(readSetting(k)===null)check(put(k,o.settings[k]));
      }
    });
    W23.refresh();return added;
  }
  Object.assign(W23,{pack,decode,merge,joinPackage,savePackage});
  function inventory(o){
    const counts=[o.journal.length,o.journal.filter(r=>r.photo).length,o.profiles.length,o.favourites.length];
    const warning=(o.omittedSettings?.length?L('不完整，未包含 ','Partial backup, omitted ')+missingNames(o.omittedSettings)+' · ':'')+
      (o.unverifiedFavourites?L('收藏未经核对，可能不完整。','Favourites unverified and possibly incomplete. '):'');
    return warning+L('日志 / 日志照片 / 档案 / 收藏 ','Logs / log photos / profiles / favourites ')+counts.join(' / ')+
      L(' · 地点 / 房间方案 / 预算项 ',' · Sites / room plans / cost items ')+
      [o.settings.sites?.length||0,Object.keys(o.settings.rooms||{}).length,Object.keys(o.settings.costs||{}).length].join(' / ')+
      (o.profiles.some(p=>p.vault)?L('。独立加密的档案未解锁。','. Locked profiles were not unlocked.'):'');
  }
  hooks.backup=live=>{
    root.innerHTML=W23.coordinationNote()+note(L('包含本机收藏、日志原图（可能含定位）、已保存的命盘和住宅档案、保存的地点与布局。不含临时命盘、另存的占问手记和可重新下载的图库。原加密档案仍需原密码。单包须小于 200 MiB。安卓大文件分卷保存，恢复时请全选同一组分卷。','Includes favourites, log originals (possibly geotagged), saved profiles, sites and plans. Excludes unsaved charts, separate oracle notes and downloadable photos. Locked profiles retain their password. Archive limit 200 MiB. For split Android backups select all parts together.'))+
      '<label>'+L('加密密码，至少 10 位，无法找回','Password · 10+ characters, no recovery')+'<input autocomplete="new-password" type="password" id="secret23"></label>'+
      btn('export23',L('导出加密包','Export encrypted file'))+
      card(L('迁移到本机','Import locally'),'<input id="file23" type="file" multiple accept=".atlas,application/octet-stream">'+
        note(L('可先离线检查整包和分卷，验证不会写入或合并记录。','Check a full archive or all its parts offline without writing or merging records.'))+
        btn('verify23',L('仅验证备份','Verify only'))+btn('import23',L('解密并预览','Decrypt & inspect'))+
        '<p id="verifyResult23" role="status"></p>')+
      '<details><summary>'+L('跨设备 · 自有 HTTPS 存储','Cross-device · own HTTPS storage')+'</summary>'+note(L('仅支持自行提供、允许跨域 GET 或 PUT 的文件地址，不保存地址。上传会把加密包传给该服务，请使用可信的空白目标地址。','Supply a trusted CORS-enabled GET or PUT file URL. The URL is not saved. Upload sends encrypted data to this service. Use an unused destination.'))+'<input type="url" id="cloud23" autocomplete="off" placeholder="https://…">'+btn('push23',L('上传新备份','Upload new file'))+btn('pullCloud',L('取回备份','Retrieve'))+'</details>';
    const result=$('verifyResult23'),picker=$('file23');
    picker.onchange=()=>{result.textContent='';say('')};
    for(const id of ['export23','verify23','import23','push23','pullCloud'])$(id).onclick=async()=>{
      const verify=id==='verify23',local=verify||id==='import23';
      const report=text=>{if(live()){if(local)result.textContent=text;else say(text)}};
      result.textContent='';say('');
      const pass=$('secret23').value;if(pass.length<10)return report(L('请至少输入 10 位密码','At least 10 characters required'));
      const controls=[...root.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);
      picker.disabled=true;
      let writing=false;
      try{
        const push=id==='push23',cloud=push||id==='pullCloud',file=local?joinPackage(picker.files):null;
        let u;
        if(cloud){
          u=new URL($('cloud23').value);check(u.protocol==='https:'&&!u.username&&!u.password);
          if(!confirm((push?L('向此主机发送加密包？请确认目标为空。','Upload encrypted archive to this host? Verify unused destination.'):L('从此主机下载？','Retrieve from this host?'))+'\n'+u.host))return;
        }
        report(L('处理中…','Working…'));
        const opts=cloud?{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(60000)}:null;
        if(!live())return;
        if(push||id==='export23'){
          const out=await pack(pass);if(!live())return;
          if(push)check((await fetch(u,{...opts,method:'PUT',headers:{'If-None-Match':'*'},body:out})).ok);
          else await savePackage(out);
          report(L('已发起保存，请核对文件。','Save requested. Verify the file.'));
        }else{
          let blob=file;
          if(cloud){const res=await fetch(u,opts);check(res.ok);blob=await res.blob()}
          const o=await decode(blob,pass);if(!live())return;
          if(verify)return report(L('解密与格式验证通过，未导入。','Archive decrypted and checked. Nothing imported. ')+inventory(o));
          if(!confirm(L('合并至本机？保留已有记录及设置。同编号日志内容或照片不同则两条都保留。','Merge locally? Keep existing data and settings. If notes or photos differ, both logs are kept.')+'\n'+inventory(o)))return report('');
          report(L('正在等待或合并，请勿关闭页面。','Waiting or merging. Keep this page open.'));
          writing=true;const count=await merge(o);report(L('已合并。新增日志和档案 ','Merged. New logs and profiles ')+count);
        }
      }catch(error){
        report(error?.message==='lock:archive-import'?W23.busy():
          error?.message==='lock:settings'?W23.busy()+(writing?L('部分记录可能已合并。',' Some records may have merged.'):''):
          error?.message==='partial'?L('已取消，未导出。','Cancelled. Nothing exported.'):
          error?.message?.startsWith('setting:')?L('本机数据无法读取，已停止合并，请检查 ','Merge stopped. Check local data for ')+missingNames([error.message.slice(8)]):
          writing?L('写入中断，部分记录可能已合并。','Interrupted. Some records may have merged.'):
          error?.message==='select'?L('请先选择整包或全部分卷。','Select an archive or all its parts.'):
          error?.message==='parts'?L('请选择同一组的全部分卷，不要混选或重复选择。','Select every part of one archive exactly once.'):
          L('操作未完成，请核对密码、文件、容量或存储服务。','Check password, file, storage or network.'));
      }finally{controls.forEach(b=>b.disabled=false);picker.disabled=false;if(live())$('secret23').value=''}
    };
  };
  W23.boot();
})();
