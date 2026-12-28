// Shared bilingual tool directory. All saved sites are local and keyed by coordinates.
const W23=window.W23=(()=>{
  const L=tr,root=$('desk23'),modal=$('work23'),say=s=>$('msg23').textContent=s;
  const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const get=(k,f)=>{try{return JSON.parse(localStorage.getItem('atlas23.'+k))??f}catch{return f}};
  const put=(k,v)=>{try{localStorage.setItem('atlas23.'+k,JSON.stringify(v));return true}catch{return false}};
  // Only imports hold a lock across database operations. Settings writes are
  // short, synchronous read/compare/write sections, never including prompts.
  function coordinated(){
    try{return typeof navigator.locks?.request==='function'}catch{return false}
  }
  const coordinationNote=()=>coordinated()?'':note(L(
    '此浏览器无法协调多个页面，请只在一个页面保存或导入。',
    'Cross-tab locking unavailable. Save or import in one tab at a time.'));
  const busy=()=>L('无法取得写入权限，请关闭其他星野页面后重试。','Cannot acquire write lock. Close other Star Atlas tabs and retry.');
  async function exclusive(kind,action){
    if(!coordinated())return action();
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),10000);
    let acquired=false;
    try{
      return await navigator.locks.request('star-atlas.'+kind,{signal:controller.signal},()=>{
        acquired=true;clearTimeout(timer);
        return action();
      });
    }catch(e){
      if(acquired)throw e;
      // A denied or timed-out request must never retry outside the lock.
      throw Error('lock:'+kind);
    }finally{clearTimeout(timer)}
  }
  const btn=(id,s)=>'<button id="'+id+'">'+s+'</button>';
  const num=(id,s,v,min,max,step='any')=>'<label>'+s+'<input type="number" required id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
  const sel=(id,s,items,i=0)=>'<label>'+s+'<select id="'+id+'">'+items.map((v,j)=>'<option value="'+j+'"'+(j===i?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  const link=(url,name)=>'<a target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(name)+' ↗</a>';
  const note=s=>'<p>'+s+'</p>',card=(s,content)=>'<article><h3>'+s+'</h3>'+content+'</article>';
  const canvas=(id,w=720,h=400)=>'<canvas id="'+id+'" width="'+w+'" height="'+h+'"></canvas>';
  const pair=(...a)=>'<div class="pair23">'+a.join('')+'</div>';
  const hooks={},pages={
    all:['全部功能','All tools'],moon:['月球地图','Moon'],world:['行星探索','Planets'],scale:['宇宙尺度','Scale'],exo:['系外与双星','Exoplanets'],
    week:['七夜观测','7 nights'],trails:['星轨与流星','Trails'],small:['卫星与小天体','Small bodies'],polar:['太阳与极光','Sun & aurora'],
    sites:['地点与地景','Sites'],logs:['观测足迹','Field log'],backup:['备份与迁移','Transfer'],
    past:['古天文馆','Ancient skies'],year:['命盘年报','Yearbook'],room:['实测布局','Floor plan'],art:['个人陈设','Furnishing']};
  const actions={map:['实时星图','Live sky'],ar:['体感与 AR','Finder'],tour:['三维漫游','Explore'],cal:['天象日历','Calendar'],gear:['天文摄影','Optics'],book:['星册与海报','Journal'],atlas:['天体图鉴','Atlas'],plan:['今晚观星','Tonight'],stars:['中国星官','Mansions'],chart:['八字紫微','Birth chart'],home:['风水堪舆','Home'],layout:['摆件与试摆','Decor & AR'],oracle:['占卜易经','Oracle'],timing:['奇门六壬','Time charts'],assistant:['综合解读','Readings'],mine:['个人档案','Profiles']};
  const groups=[['map','ar','plan','tour','cal','gear','atlas','book'],['moon','world','scale','exo','week','trails','small','polar'],['stars','past','chart','year','home','room','art','layout','oracle','timing','assistant','mine'],['sites','logs','backup']];
  const name=k=>L(...(pages[k]||actions[k]));
  const pins=()=>{const p=get('pins',null);return Array.isArray(p)?p.filter(k=>groups.flat().includes(k)).slice(0,5):['moon','week','room']};
  function buttons(el,keys,active){
    el.replaceChildren();
    for(const k of keys){
      const b=document.createElement('button');b.textContent=name(k);b.dataset.tool=k;
      b.setAttribute('aria-pressed',String(k===active));b.onclick=()=>open(k);el.append(b);
    }
  }
  const refresh=()=>buttons($('pins23'),pins());
  let cleanup=()=>{},seq=0;
  function reset(){seq++;cleanup();cleanup=()=>{};root.replaceChildren();say('')}
  modal.addEventListener('close',()=>{if(!modal.open)reset()});
  function jump(o,t){modal.close();east23.visit('sky');if(t!=null)change(t);select(o);$('field').scrollIntoView({block:'center'})}
  function open(k='all'){
    if(actions[k]){
      modal.close();
      const id={ar:'finderBtn',tour:'tourBtn',cal:'eventsBtn',book:'albumBtn',atlas:'guideBtn',plan:'planBtn',gear:'albumBtn',map:'live'}[k];
      if(!id)return east23.visit(k);
      east23.visit('sky');$(id).click();if(k==='gear')$('gearTab').click();return;
    }
    if(!hooks[k])return;
    stopPlayback();reset();$('page23').textContent=name(k);
    const group=groups.find(g=>g.includes(k))||[];
    buttons($('tabs23'),k==='all'?[]:['all',...group.filter(i=>pages[i])],k);
    if(!modal.open)openDialog('work23');
    const tabs=$('tabs23'),active=tabs.querySelector?.('[aria-pressed="true"]');
    tabs.scrollLeft=active?active.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2:0;
    modal.scrollTop=0;
    const ticket=seq;
    hooks[k](()=>seq===ticket&&modal.open,fn=>{cleanup=fn});
  }
  hooks.all=()=>{
    root.innerHTML=groups.map((_,i)=>card(L(['天文观测','宇宙与观测工具','东方文化','个人中心'][i],['Observing','Space & tools','Heritage','Personal'][i]),'<div id="group23'+i+'" class="pair23"></div>')).join('')+
      card(L('自定义首页 · 最多 5 项','Home shortcuts · up to five'),'<div class="pair23">'+groups.flat().map(k=>'<label><input type="checkbox" value="'+k+'"'+(pins().includes(k)?' checked':'')+'> '+name(k)+'</label>').join('')+'</div>'+btn('savePins',L('保存快捷入口','Save shortcuts')));
    groups.forEach((g,i)=>buttons($('group23'+i),g));
    $('savePins').onclick=()=>{
      const keys=[...root.querySelectorAll('input:checked')].map(x=>x.value);
      if(keys.length>5)return say(L('最多五项','Select up to five'));
      if(put('pins',keys)){refresh();modal.close()}else say(L('保存失败','Save failed'));
    };
  };
  for(const [id,key] of Object.entries({hub23:'all',manageSite:'sites',system23:'world',minor23:'small',week23:'week'})){
    $(id).onclick=()=>{$(id).closest?.('dialog')?.close();open(key)};
  }
  const idFor=(y=lat,x=lon,z=zone)=>[y,x,z].join(',');
  const siteId=v=>idFor(v.lat,v.lon,v.zone);
  const preset=()=>Object.hasOwn(cities,site)&&cities[site].join(',')===idFor();
  function sites(strict=false){
    if(!strict)return validSites(get('sites',[]));
    // Never turn a failed read or a partly damaged list into a destructive write.
    const raw=localStorage.getItem('atlas23.sites');
    const rows=raw===null?[]:JSON.parse(raw);
    if(!Array.isArray(rows)||validSites(rows).length!==rows.length)throw Error('sites');
    return rows;
  }
  const changed=()=>L('地点已在其他页面更改，请重新选择。','Site changed in another tab. Select it again.');
  const blocked=()=>L('地点未写入，请检查本机存储及地点列表。','Site not saved. Check device storage and the saved list.');
  let state={};
  const validSites=rows=>Array.isArray(rows)?rows.filter(v=>v&&typeof v.name==='string'&&Number.isInteger(v.light)&&v.light>=0&&v.light<=3&&Number.isFinite(v.lat)&&Number.isFinite(v.lon)&&Number.isFinite(v.zone)&&Math.abs(v.lat)<=90&&Math.abs(v.lon)<=180&&Math.abs(v.zone)<=14&&Array.isArray(v.mask)&&v.mask.length===8&&v.mask.every(a=>Number.isFinite(a)&&a>=0&&a<=90)&&Array.isArray(v.ridges)&&v.ridges.every(p=>Array.isArray(p)&&Number.isInteger(p[0])&&p[0]>=0&&p[0]<72&&Number.isFinite(p[1])&&p[1]>=0&&p[1]<=90)):[];
  function load(){
    const v=sites().find(v=>idFor(v.lat,v.lon,v.zone)===idFor());
    if(v){Events.mask.splice(0,8,...v.mask);Events.ridges.clear();v.ridges.forEach(([i,a])=>Events.ridges.set(i,a));$('lightLevel').value=String(v.light??1)}
    state={loaded:JSON.stringify(v)};
    if(v||preset())put('last',v?idFor():site);
    else put('last',null);
  }
  async function persist(label,report=()=>{}){
    const target=state,id=idFor(),city=preset(),name=cityName(site);
    const snapshot={lat,lon,zone,mask:[...Events.mask],ridges:[...Events.ridges],light:Number($('lightLevel').value||1)};
    let error;
    try{
      error=await exclusive('settings',()=>{
        const rows=sites(true),old=rows.find(v=>siteId(v)===id);
        if(JSON.stringify(old)!==target.loaded)return changed();
        if(!label&&!old&&!city)return L('仅本次有效。保存地点后可保留地景和光害设置。','Session only. Save this site to keep skyglow and skyline settings.');
        const item={name:label||old?.name||name,...snapshot};
        if(!put('sites',[item,...rows.filter(v=>v!==old)]))return blocked();
        target.loaded=JSON.stringify(item);
        if(state===target&&!put('last',id))return L('地点已保存，未能记住启动地点。','Site saved, but startup location was not updated.');
      });
    }catch(e){error=e.message==='lock:settings'?busy():blocked()}
    if(error)report(error);
    return !error;
  }
  function use(v){
    const city=Object.keys(cities).find(k=>cities[k].join(',')===idFor(v.lat,v.lon,v.zone));
    setPlace(city||'自定义',[v.lat,v.lon,v.zone]);
  }
  function menu(){
    const el=$('savedSites');el.replaceChildren();
    for(const v of sites()){
      const b=document.createElement('button');b.textContent='★ '+v.name;b.onclick=()=>use(v);el.append(b);
    }
  }
  async function saveSite(coords){
    const id=coords?coords.join(','):idFor();
    const existing=sites().find(v=>siteId(v)===id);
    const label=prompt(L('仅存本机 · 地点名称（含坐标和地景）','Save coordinates and skyline locally as')+'\n'+id,
      existing?.name||cityName(coords?'自定义':site))?.trim().slice(0,44);
    if(!label)return;
    if(coords)setPlace('自定义',coords);
    await persist(label,msg=>alert(msg));
    menu();
  }
  $('keepSite').onclick=()=>{
    if(!$('coords').reportValidity())return;
    cancelLocation();
    return saveSite(placeEdited()?enteredPlace():null);
  };
  $('lightLevel').addEventListener('change',()=>persist());
  hooks.sites=live=>{
    const rows=sites();
    root.innerHTML=coordinationNote()+note(cityName(site)+' · '+lat+'°, '+lon+'° · '+zoneName()+' · '+Events.ridges.size+'/72')+
      note(L('城市选择自动记忆。精确坐标请主动保存，保存后随地景更新。下方比较只使用手填光害与遮挡。','City choice is remembered. Save precise sites explicitly for skyline updates. Compare manual skyglow and obstructions.'))+
      btn('addPlace',L('保存当前位置','Save current'))+btn('pickPlace',L('切换位置','Change site'))+
      sel('siteLight',L('当前光害','Local glow'),L(['暗空','郊区','城市','市中心'],['Dark','Suburbs','City','Downtown']),+$('lightLevel').value)+
      rows.map((v,i)=>card(esc(v.name),note([v.lat,v.lon].join('°, ')+'° · '+L('光害等级 ','Glow ')+v.light+' / 3 · '+L('平均遮挡 ','Mean mask ')+(v.mask.reduce((a,b)=>a+b,0)/8).toFixed(1)+'° · '+v.ridges.length+'/72')+btn('use'+i,L('切换','Use'))+btn('del'+i,L('删除','Remove')))).join('')+btn('nightMap23',L('夜光图与地景设置','Night map & skyline'));
    $('siteLight').onchange=async()=>{
      $('lightLevel').value=$('siteLight').value;
      let error;
      await persist(null,msg=>error=msg);
      if(live()){open('sites');if(error)say(error)}
    };
    $('addPlace').onclick=async()=>{await saveSite();if(live())open('sites')};$('pickPlace').onclick=()=>{modal.close();$('locationBtn').click()};
    $('nightMap23').onclick=()=>{open('gear');$('nightLoad').scrollIntoView({block:'center'})};
    rows.forEach((v,i)=>{
      $('use'+i).onclick=()=>{modal.close();east23.visit('sky');use(v)};
      $('del'+i).onclick=async()=>{
        if(!confirm(L('删除地点及地景？','Remove site and skyline?')+'\n'+v.name))return;
        let error;
        try{
          error=await exclusive('settings',()=>{
            const latest=sites(true),current=latest.find(r=>siteId(r)===siteId(v));
            if(JSON.stringify(current)!==JSON.stringify(v))return changed();
            if(!put('sites',latest.filter(r=>r!==current)))return L('删除失败，原记录仍保留。','Removal failed. Original record retained.');
            if(siteId(v)===idFor())state={};
            if(siteId(v)===get('last')&&!put('last',null))return L('已删除地点，但未能清除启动地点。','Site removed. Could not clear the startup location.');
          });
        }catch(e){error=e.message==='lock:settings'?busy():blocked()}
        if(live()){open('sites');if(error)say(error)}
      };
    });
  };
  window.site23={load,persist,menu};
  function boot(){
    refresh();
    const last=get('last',''),v=sites().find(v=>last===idFor(v.lat,v.lon,v.zone));
    if(v)use(v);else if(Object.hasOwn(cities,last))setPlace(last,cities[last]);
  }
  return {exclusive,coordinationNote,busy,L,esc,btn,num,sel,link,note,card,canvas,pair,get,put,say,root,hooks,open,jump,refresh,sites,validSites,boot};
})();
