// Compass consistency is independent of the traditional interpretation.
const HomeCheck=(()=>{
  let values=[],apply,siteKey='',study=null;
  const F=FengShui;
  function stats(list){
    if(!list.length)return null;
    const sum=f=>list.reduce((s,v)=>s+f(v*rad),0);
    const mean=Pointing.wrap(Math.atan2(sum(Math.sin),sum(Math.cos))/rad);
    const spread=Math.max(...list.map(v=>Math.abs(Pointing.delta(v,mean))));
    const mountain=F.bearing(mean).mountain;
    return {mean,spread,mountain,split:F.bearing(mean).boundary||list.some(v=>F.bearing(v).mountain!==mountain)};
  }
  function review(){
    const root=$('headingReview');if(!root)return;
    const s=stats(values);
    root.innerHTML='<p>'+tr('同一面墙测 3–5 次，可用手填读数。','Measure the same wall 3–5 times. Manual entries work too.')+'</p>'+
      (s?'<strong>'+values.join('° · ')+'°</strong><p>'+
        (s.spread>8?tr('读数分散，远离金属后复测。','Large deviations. Move away from metal and retry.'):
          tr('圆周均值 ','Circular mean ')+(Math.round(s.mean*10)%3600)/10+'° · '+s.mountain+tr('山 · 最大偏差 ',' · Max deviation ')+s.spread.toFixed(1)+'°'+
          (s.split?tr(' · 接近或跨越分界，请对照两侧。',' · Near or across a boundary. Check both sides.'):''))
        +'</p>':'')+
      '<button type="button" id="recordAz">'+tr('记录当前角度','Add reading')+'</button>'+
      (s?'<button type="button" id="useMean" '+(s.spread>8||values.length<3?'disabled':'')+'>'+tr('采用均值','Use mean')+'</button><button type="button" id="clearAz">'+tr('清空读数','Clear')+'</button>':'');
    $('recordAz').onclick=()=>{if($('homeAz').reportValidity())add(Number($('homeAz').value))};
    if(s){
      $('useMean').onclick=()=>apply(Math.round(s.mean*10)%3600/10);
      $('clearAz').onclick=()=>{values=[];review()};
    }
  }
  function add(n){if(Number.isFinite(n)&&n>=0&&n<=360){values=[...values.slice(-4),n%360];review()}}
  function compare(h){
    const panel=$('lightStudy');if(!panel||!h)return;
    if(study?.home!==h)study={home:h,fields:[(h.windowAz+90)%360,0,0],annual:false,cache:new Map()};
    panel.innerHTML='<article><h2>'+tr('两扇窗 · 四季采光对比','Two windows · seasonal sunlight')+'</h2><p>'+
      tr('窗 A 为已分析窗向。选择备选窗 B，并估计窗外楼顶或山脊的遮挡仰角。','A is the current window. Choose B and estimate obstruction angles above the horizon.')+'</p>'+
      '<div class="fieldGrid">'+[['winB',tr('窗 B 朝向','Window B'),(h.windowAz+90)%360,360],['shadeA',tr('A 遮挡角','A obstruction'),0,90],['shadeB',tr('B 遮挡角','B obstruction'),0,90]].map(([id,l,v,m])=>'<label>'+l+' °<input type="number" id="'+id+'" min="0" max="'+m+'" step="any" required value="'+v+'"></label>').join('')+'</div>'+
      '<button type="button" id="calcLight">'+tr('对比直射时长','Compare sunlight')+'</button><button type="button" id="monthlyLight"></button><div id="seasonRows"></div><button type="button" id="saveLight">'+tr('导出采光对比 TXT','Export TXT')+'</button><small id="lightMsg" role="status"></small><p class="quiet">'+
      tr('每 10 分钟采样。假设垂直窗和固定遮挡角，不含玻璃透过率、天气或室内照度。二十四山仅作传统方位参考。','10-minute samples for vertical windows and uniform obstructions. Weather, glass and indoor brightness are excluded. Mountain labels are cultural references.')+'</p></article>';
    const fields=['winB','shadeA','shadeB'].map($);
    const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
    const periods=s=>s.windows.map(([a,b])=>clock(a)+'–'+clock(b)).join(' / ')||tr('无直射','No direct sun');
    const duration=m=>Math.floor(m/60)+'h '+m%60+'m';
    const days=()=>Array.from({length:study.annual?12:4},(_,i)=>h.date.slice(0,4)+'-'+String((i+1)*(study.annual?1:3)).padStart(2,'0')+'-21');
    const windowName=(k,n)=>k+' '+n+'° · '+F.bearing(n).mountain+tr('山','');
    let report='';
    function calc(){
      if(!fields.every(el=>el.reportValidity()))return;
      study.fields=fields.map(el=>Number(el.value));
      const [B,u,v]=study.fields;
      const rows=[...new Set([h.date,...days()])].map(date=>{
        if(!study.cache.has(date))study.cache.set(date,F.sunPath({...h,date}));
        const pair=[[h.windowAz,u],[B,v]].map(([windowAz,obstruction])=>F.sunlight({windowAz,obstruction},study.cache.get(date)));
        return {date,pair};
      });
      const title=windowName('A',h.windowAz)+'　'+windowName('B',B);
      const totals=(a,b)=>rows[0].pair.map((s,i)=>(i?'B ':'A ')+duration(s.slots.slice(a,b).filter(x=>x===2).length*10)).join(' / ');
      const morning=tr('所选日 06:00–12:00','Selected date 06:00–12:00')+' · '+totals(36,72);
      const afternoon=tr('所选日 14:00 后直射','Direct sun after 14:00')+' · '+totals(84,144);
      $('monthlyLight').textContent=study.annual?tr('四季简表','Seasonal'):tr('展开逐月对比','All months');
      $('seasonRows').innerHTML='<p>'+title+'</p><p>'+[morning,afternoon].map(label=>label.replace(' · ','<br>')).join('<br>')+'</p><small>'+
        tr('首行为所选日，其余取各月 21 日。点日期看直射时段。','Selected date first, then the 21st of each sampled month. Tap for intervals.')+'</small>'+
        rows.map(({date,pair},i)=>'<details '+(!i?'open':'')+'><summary><div class="seasons"><b>'+date+'</b>'+
          pair.map((s,j)=>'<span style="--hours:'+s.minutes/14.4+'%">'+(j?'B':'A')+' '+duration(s.minutes)+'</span>').join('')+
          '</div></summary><p>A　'+periods(pair[0])+'<br>B　'+periods(pair[1])+'</p></details>').join('');
      report=[title,'UTC'+(h.offset>=0?'+':'')+h.offset+' · '+tr('遮挡角','Obstruction')+' A '+u+'° / B '+v+'°',morning,afternoon,
        ...rows.map(({date,pair})=>date+'\n'+pair.map((s,j)=>(j?'B':'A')+' '+duration(s.minutes)+' · '+periods(s)).join('\n')),
        tr('垂直窗每 10 分钟估算，不代表照度。','10-minute estimates for vertical windows. Not illuminance.')].join('\n\n');
      $('saveLight').disabled=false;$('lightMsg').textContent='';
    }
    fields.forEach((el,i)=>{
      el.value=study.fields[i];
      el.oninput=()=>{$('seasonRows').replaceChildren();$('saveLight').disabled=true;$('lightMsg').textContent=tr('请重新对比。','Recalculate to update.')};
    });
    $('calcLight').onclick=calc;
    $('monthlyLight').onclick=()=>{if(fields.every(el=>el.reportValidity())){study.annual=!study.annual;calc()}};
    $('saveLight').onclick=async()=>{
      const status=$('lightMsg');
      try{await saveAtlasFile(new Blob([report],{type:'text/plain'}),'StarAtlas-Light-'+h.date+'.txt');status.textContent=tr('已生成文件','File ready')}
      catch{status.textContent=tr('导出未完成','Export did not finish')}
    };
    calc();
  }
  function reset(){values=[];siteKey='';study=null}
  function mount(h,callback){
    const key=[lat,lon,zone].join();
    if(key!==siteKey){reset();siteKey=key}
    apply=callback;review();compare(h);
  }
  return {mount,add,stats,reset};
})();
