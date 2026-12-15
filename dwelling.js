// Independent of UI, network and browser time zone.
const Dwelling=(()=>{
  const T=Tradition,F=FengShui,wrap=Pointing.wrap,nine=n=>T.mod(n-1,9)+1;
  function birth(date,zone,longitude){
    const b=T.birth(date,zone);
    if(longitude==null||longitude==='')return b;
    const lon=Number(longitude);
    if(!Number.isFinite(lon)||Math.abs(lon)>180)throw RangeError('longitude');
    const at=new Date(b.epoch);
    const sun=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(at),A.GeoVector('Sun',at,true)));
    const apparent=12+A.SiderealTime(at)-sun.ra;
    const mean=T.mod(b.epoch,86400000)/3600000;
    const equation=(T.mod(apparent-mean+12,24)-12)*60;
    const meridian=4*lon-60*zone;
    const corrected=b.wall+Math.round((equation+meridian)*60000);
    // Preserve the actual instant and China solar-term boundaries.
    return {...b,local:T.lunar(corrected),solar:{lon,equation,meridian,corrected,civil:b.local}};
  }
  // Luo Shu flight begins at the centre, then NW, W, NE, S, N, SW, E, SE.
  const step=(centre,palace,sign=1)=>nine(centre+sign*T.mod(palace-5,9));
  function flying(home,period){
    const b=T.birth(home.date+'T12:00',home.offset),year=F.person(b,false).year;
    const month=T.mod(b.china.getMonthZhiIndexExact()-2);
    const annual=nine(11-year),monthly=nine([8,5,2][b.china.getYearZhiIndexExact()%3]-month);
    const current=nine(1+Math.floor((year-1864)/20));
    const base=period||current;
    function layer(direction){
      const centre=step(base,direction.gua.number);
      const origin=centre===5?base:centre;
      const cardinal=[1,3,7,9].includes(origin);
      const earth=F.mountains.indexOf(direction.mountain)%3===2;
      // Five has no trigram. Borrow the period, or the actual mountain in period 5.
      const yang=origin===5?'甲庚丙壬乾坤艮巽寅申巳亥'.includes(direction.mountain):earth===cardinal;
      return p=>step(centre,p,yang?1:-1);
    }
    const mountain=layer(home.seat),water=layer(home.face);
    const cells=Array.from({length:9},(_,i)=>{
      const p=i+1;
      return {p,base:step(base,p),mountain:mountain(p),water:water(p),annual:step(annual,p),monthly:step(monthly,p)};
    });
    return {cells,year,month:month+1,current,base,annual,monthly};
  }
  function point(x,y,c,north){
    const dx=x-c.x,dy=y-c.y;
    if(Math.hypot(dx,dy)<.028)return {p:5};
    const az=wrap(Math.atan2(dx,-dy)/rad-north);
    return {az,p:F.bearing(az).gua.number};
  }
  // A north-up local tangent plane, in metres. Longitudes wrap at the date line.
  function grid(home){
    const lat=home.latitude,lon=home.longitude,scale=111320*Math.cos(lat*rad);
    if(Math.abs(lat)>89.9)throw RangeError('polar');
    const points=Array.from({length:49},(_,i)=>({
      lat:+(lat+(3-Math.floor(i/7))*100/111320).toFixed(6),
      lon:+Pointing.delta(lon+(i%7-3)*100/scale,0).toFixed(6)
    }));
    const xy=p=>[Pointing.delta(p.lon,lon)*scale,(lat-p.lat)*111320];
    return {points,xy};
  }
  function geoFile(data){
    if(Array.isArray(data.elements))return data;
    const elements=[];
    for(const f of data.features){
      const tags=f.properties||{},g=f.geometry;
      if(!g)continue;
      const c=g.coordinates;
      let paths;
      switch(g.type){
        case 'Point':paths=[[c]];break;
        case 'LineString':paths=[c];break;
        case 'Polygon':paths=[c[0]];break;
        case 'MultiPoint':paths=c.map(v=>[v]);break;
        case 'MultiLineString':paths=c;break;
        case 'MultiPolygon':paths=c.map(v=>v[0]);break;
        default:continue;
      }
      for(const path of paths)elements.push({tags,geometry:path.map(([lon,lat])=>({lat,lon}))});
    }
    return {elements};
  }
  function features(home,data){
    const {xy}=grid(home),items=[];
    for(const e of data.elements||[]){
      const t=e.tags||{};
      const kind=t.building?'building':t.waterway||t.natural==='water'?'water':t.natural==='peak'||t.natural==='ridge'?'ridge':null;
      if(!kind)continue;
      const path=(e.geometry||[e]).filter(p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lon)).map(xy);
      if(!path.length)continue;
      let dist=Infinity,az=0;
      for(let i=0;i<path.length;i++){
        const [x,y]=path[i],[u,v]=path[i+1]||path[i],dx=u-x,dy=v-y;
        const a=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
        const r=Math.hypot(x+a*dx,y+a*dy);
        if(r<dist){dist=r;az=wrap(Math.atan2(x+a*dx,-y-a*dy)/rad)}
      }
      if(dist<=350)items.push({kind,path,dist,az});
    }
    return items.sort((a,b)=>a.dist-b.dist);
  }
  function terrain(home,elevations,items){
    const {xy,points}=grid(home);
    const heights=(elevations||[]).flatMap((z,i)=>{
      if(!Number.isFinite(z)||i>=49)return [];
      const [x,y]=xy(points[i]);
      return [{x,y,z,i,az:wrap(Math.atan2(x,-y)/rad)}];
    });
    const sorted=heights.slice().sort((a,b)=>b.z-a.z);
    const near=heights.filter(h=>h.i!==24);
    const mean=angle=>{
      const a=near.filter(h=>Math.abs(Pointing.delta(h.az,angle))<=45);
      return a.length?a.reduce((n,h)=>n+h.z,0)/a.length:null;
    };
    return {heights,items,centre:heights.find(h=>h.i===24)?.z,high:sorted[0],low:sorted.at(-1),
      front:mean(home.face.az),back:mean(home.seat.az)};
  }
  return {birth,flying,point,grid,geoFile,features,terrain};
})();
