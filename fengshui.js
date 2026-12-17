// Eight Mansions conventions and a separate geometric daylight model.
// All angles run clockwise from north. A bearing denotes the OUTWARD normal.
const FengShui=(()=>{
  const mountains='子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬';
  const sectors=[...'坎艮震巽离坤兑乾'].map((name,i)=>({
    name,element:'水土木木火土金金'[i],number:+'18349276'[i],east:[0,2,3,4].includes(i),az:i*45
  }));
  function bearing(deg){
    if(!Number.isFinite(deg)||deg<0||deg>360)throw RangeError('bearing');
    const az=deg%360;
    return {az,mountain:mountains[Math.floor((az+7.5)/15)%24],
      gua:sectors[Math.floor((az+22.5)/45)%8],boundary:Math.abs(az%15-7.5)<1};
  }
  function person(b,female){
    // Match the solar year of the existing exact BaZi year pillar,
    // including dates where the local and UTC+8 calendars differ.
    const y=new Date(b.epoch+28800000).getUTCFullYear();
    const year=y-(b.china.getYearGanIndexExact()!==((y-4)%10));
    const raw=Tradition.mod(female?year+4:2-year,9)||9;
    const key=raw===5?(female?8:2):raw;
    return {year,raw,gua:sectors.find(g=>g.number===key)};
  }
  // 0 alike, 1 self nourishes direction, 2 self regulates direction,
  // 3 direction regulates self, 4 direction nourishes self.
  function interaction(day,sector){
    const order='木火土金水';
    return Tradition.mod(order.indexOf(sector)-order.indexOf(day),5);
  }
  function sunPath({date,latitude,longitude,offset}){
    const start=Date.parse(date+'T00:00Z')-offset*3600000;
    const observer=new A.Observer(latitude,longitude,0),samples=[];
    for(let t=0;t<1440;t+=10){
      const at=new Date(start+(t+5)*60000);
      const eq=A.Equator('Sun',at,observer,true,true);
      samples.push(A.Horizon(at,observer,eq.ra,eq.dec));
    }
    return samples;
  }
  function sunlight(config,path=sunPath(config)){
    const {windowAz,obstruction=0}=config,windows=[],slots=[];
    let minutes=0;
    for(const [i,h] of path.entries()){
      const t=i*10;
      const lit=h.altitude>obstruction && Math.abs(Pointing.delta(h.azimuth,windowAz))<90;
      slots.push(lit?2:h.altitude>0?1:0);
      if(!lit)continue;
      minutes+=10;
      if(windows.at(-1)?.[1]===t)windows.at(-1)[1]+=10;
      else windows.push([t,t+10]);
    }
    return {windows,minutes,slots};
  }
  function analyze(data){
    const face=bearing(data.facing),seat=bearing((face.az+180)%360);
    const windowAz=bearing(data.windowAz??face.az).az;
    return {...data,face,seat,windowAz,sun:sunlight({...data,windowAz})};
  }
  return {mountains,sectors,bearing,person,interaction,sunPath,sunlight,analyze};
})();
