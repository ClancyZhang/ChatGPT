// Compass consistency is independent of the traditional interpretation.
const HomeCheck=(()=>{
  let values=[],apply,siteKey='';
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
    panel.innerHTML='<article><h2>'+tr('两扇窗 · 四季采光对比','Two windows · seasonal sunlight')+'</h2><p>'+
      tr('窗 A 为已分析窗向。选择备选窗 B，并估计窗外楼顶或山脊的遮挡仰角。','A is the current window. Choose B and estimate obstruction angles above the horizon.')+'</p>'+
      '<div class="fieldGrid">'+[['winB',tr('窗 B 朝向','Window B'),(h.windowAz+90)%360,360],['shadeA',tr('A 遮挡角','A obstruction'),0,90],['shadeB',tr('B 遮挡角','B obstruction'),0,90]].map(([id,l,v,m])=>'<label>'+l+' °<input type="number" id="'+id+'" min="0" max="'+m+'" step="any" required value="'+v+'"></label>').join('')+'</div>'+
      '<button id="calcLight">'+tr('对比直射时长','Compare sunlight')+'</button><div id="seasonRows"></div><p class="quiet">'+
      tr('每 10 分钟采样。假设垂直窗和固定遮挡角，不含玻璃透过率、天气或室内照度。二十四山仅作传统方位参考。','10-minute samples for vertical windows and uniform obstructions. Weather, glass and indoor brightness are excluded. Mountain labels are cultural references.')+'</p></article>';
    const calc=()=>{
      const fields=['winB','shadeA','shadeB'].map($);if(!fields.every(el=>el.reportValidity()))return;
      const [B,u,v]=fields.map(el=>Number(el.value)),year=h.date.slice(0,4);
      const rows=[h.date,...['03','06','09','12'].map(m=>year+'-'+m+'-21')].map(date=>{
        const pair=[[h.windowAz,u],[B,v]].map(([windowAz,obstruction])=>F.sunlight({...h,date,windowAz,obstruction}));
        return {date,pair};
      });
      const windowName=(k,n)=>k+' '+n+'° · '+F.bearing(n).mountain+tr('山','');
      const fmt=m=>Math.floor(m/60)+'h '+m%60+'m';
      $('seasonRows').innerHTML='<p>'+windowName('A',h.windowAz)+'　'+windowName('B',B)+'</p>'+rows.map(({date,pair})=>'<div class="seasons"><b>'+date+'</b>'+pair.map((s,i)=>'<span style="--hours:'+s.minutes/14.4+'%">'+(i?'B':'A')+' '+fmt(s.minutes)+'</span>').join('')+'</div>').join('')+
        '<p>'+tr('所选日 14:00 后直射','Direct sun after 14:00')+' · '+rows[0].pair.map((s,i)=>(i?'B ':'A ')+fmt(s.slots.slice(84).filter(x=>x===2).length*10)).join(' / ')+'</p>';
    };
    $('calcLight').onclick=calc;calc();
  }
  function reset(){values=[];siteKey=''}
  function mount(h,callback){
    const key=[lat,lon,zone].join();
    if(key!==siteKey){reset();siteKey=key}
    apply=callback;review();compare(h);
  }
  return {mount,add,stats,reset};
})();
