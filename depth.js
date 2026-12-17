// The full HIP extension is decoded only for magnified views or HIP searches.
const Depth=(()=>{
  const rows=[],lookup=new Map();
  let snapshot,shown=[];
  function load(){
    if(rows.length)return;
    for(let i=0;i<extraStars.length;i+=14){
      const n=(j,k)=>parseInt(extraStars.slice(i+j,i+j+k),36);
      const id=n(0,4),ra=(180+n(4,4)/1000)%360,dec=n(8,4)/1000-90;
      const o={id,name:'HIP '+id,ra,dec,mag:6+n(12,2)/100,vector:unit(ra,dec),color:'#a4bfdf',faint:true};
      rows.push(o);lookup.set(id,o);guideStars.set(id,o);
    }
  }
  function get(id){
    if(!Number.isInteger(id))return;
    load();
    const o=lookup.get(id);
    if(o){
      Object.assign(o,horizontal(sky.matrix,o.vector));
      o.direction=Pointing.direction(o.az,o.alt);
    }
    return o;
  }
  function visible(z){
    if(z<2)return [];
    load();
    if(snapshot!==sky){
      snapshot=sky;shown=[];
      for(const o of rows){
        const [n,w,u]=rotate(sky.matrix,o.vector);
        if(u<0)continue;
        o.direction=[-w,n,u];o.alt=Math.asin(u)/rad;o.az=(360+Math.atan2(-w,n)/rad)%360;
        shown.push(o);
      }
    }
    return shown;
  }
  function field(z,id){
    const limit=6+Math.min(1.1,(z-1)*.32);
    const items=[];
    for(const star of visible(z)){
      if(star.mag>limit)break;
      items.push(star);
    }
    const sel=lookup.get(id);
    if(sel&&(z<2||sel.mag>limit)&&get(id).alt>=0)items.push(sel);
    return items;
  }
  function paint(c,project,x,y,w,h){
    for(const o of field(zoom,selected)){
      const p=project(o);
      if(!p||Math.abs(p.x+x-w/2)>w/2||Math.abs(p.y+y-h/2)>h/2)continue;
      dot(c,p.x,p.y,.67,'#9eb5d6cc');hits.push({o,x:p.x+x,y:p.y+y});
      if(o.id===selected)ring(c,p.x,p.y,10,'#ffd68e');
    }
  }
  return {get,paint,visible,field};
})();
const mapObject=id=>sky.planets.find(o=>o.id===id)||Cosmos.get(id)||catalog.find(o=>o.id===id)||Depth.get(id);
function extendMessier(objects){
  const labels={gc:['球状星团','Globular cluster'],oc:['疏散星团','Open cluster'],s:['星系','Galaxy'],e:['椭圆星系','Elliptical galaxy'],i:['不规则星系','Irregular galaxy'],pn:['行星状星云','Planetary nebula'],sfr:['恒星形成区','Star-forming region'],rn:['反射星云','Reflection nebula'],pos:['星群','Star field']};
  const nick={6:'蝴蝶星团',7:'托勒密星团',8:'礁湖星云',11:'野鸭星团',17:'欧米伽星云',20:'三叶星云',24:'人马座恒星云',27:'哑铃星云',33:'三角座星系',40:'双星',44:'蜂巢星团',63:'向日葵星系',64:'黑眼星系',73:'四星星群',76:'小哑铃星云',77:'鲸鱼座 A',82:'雪茄星系',83:'南风车星系',87:'室女座 A',94:'猫眼星系',97:'猫头鹰星云',101:'风车星系',102:'纺锤星系'};
  for(const [n,t,ra,dec,mag,dim,desig,alt] of messierRows){
    const id='M'+n;
    if(objects.some(o=>o.id===id))continue;
    const kind=['s','e','i'].includes(t)?'galaxy':['gc','oc'].includes(t)?'cluster':t==='pos'?'other':'nebula';
    const [zh,en]=labels[t],code=A.Constellation(ra/15,dec).symbol;
    objects.push({id,kind,ra,dec,mag,vector:unit(ra,dec),survey:true,dim,
      color:{galaxy:'#7ad9df',nebula:'#e7abeb',cluster:'#fbd797',other:'#c3b8ff'}[kind],
      get name(){return id+' '+tr(nick[n]||zh,alt||en)},get type(){return tr(zh,en)},
      aliases:[nick[n],alt,desig,zh,en],note:[
        id+' 位于'+cn[code]+'，属于'+zh+'。'+(dim?'视直径约 '+dim+' 角分。':'')+(mag<6?'可先用双筒镜扫视附近星区。':'在暗空下用望远镜从低倍率开始寻找。'),
        id+' in '+constellationsEn[code]+' · '+en+'. '+(dim?'Angular extent ≈ '+dim+' arcmin. ':'')+'Start with a wide field under dark skies.'],
      history:n===102?['M102 的历史身份有争议。此处采用 NGC 5866。','The historical identity of M102 is uncertain. This chart uses NGC 5866.']:
        ['梅西耶目录源于彗星搜索，便于将固定天体与移动彗星区分。'+desig,'The Messier catalogue helped comet hunters distinguish fixed objects from moving comets. '+desig],
      source:'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/'});
  }
  objects.sort((a,b)=>+a.id.slice(1)-b.id.slice(1));
}
