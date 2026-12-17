// Center coordinates (J2000), integrated magnitudes, and approximate light-years.
// A Messier object's brightness is for the whole object, not the detail in a photo.
const Cosmos=(()=>{
  const base='https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-';
  const types={nebula:['星云','Nebula'],galaxy:['星系','Galaxy'],cluster:['星团','Cluster']};
  const entries=[
    [16,'nebula',274.7,-13.8,6,7000,'鹰状星云 · 创生之柱','Eagle Nebula · Pillars of Creation',
      '年轻恒星的强光正侵蚀气体和尘埃柱。双筒镜可找星团，柱状细节需要深空摄影。','Radiation from young stars erodes these pillars of gas and dust. Binoculars can reveal the cluster. Imaging brings out the pillars.',
      '1745 年，德谢索发现这里的星团。1995 年，哈勃拍下著名的创生之柱。','De Chéseaux discovered the cluster in 1745. Hubble made its famous Pillars exposure in 1995.'],
    [31,'galaxy',10.685,41.269,3.1,2500000,'仙女座星系','Andromeda Galaxy',
      '这座邻近的大型旋涡星系在暗空下像一小片云。用双筒镜找亮核和向两侧伸展的星盘。','This nearby spiral resembles a small cloud under dark skies. Use binoculars to trace the disk on either side of its bright center.',
      '2025 年，哈勃团队发布了耗时十余年的仙女座星系全景影像。','In 2025 the Hubble team released a panorama that took over a decade to produce.'],
    [42,'nebula',83.822,-5.391,4,1500,'猎户座大星云','Orion Nebula',
      '在猎户腰带下的佩剑中寻找一团柔光。中心的四边形星团照亮了周围气体。','Look for a haze in the sword below Orion’s belt. The Trapezium cluster lights up nearby gas.',
      '2006 年公布的哈勃拼接影像呈现了这片恒星诞生区中的数千颗恒星。','A Hubble mosaic released in 2006 revealed thousands of stars in this stellar nursery.'],
    [1,'nebula',83.633,22.015,8.4,6500,'蟹状星云','Crab Nebula',
      '超新星爆发后抛出的气体仍在膨胀。中心是一颗高速自转的中子星，观测星云需要望远镜。','A rapidly rotating neutron star lies inside this expanding supernova debris. Use a telescope.',
      '1054 年，中国天文学家记录了天关附近的客星。今天的蟹状星云就是它留下的遗迹。','In 1054 Chinese astronomers recorded a guest star near Tianguan. The Crab is its remnant.'],
    [57,'nebula',283.396,33.029,8.8,2000,'环状星云','Ring Nebula',
      '这枚小光环是老年恒星抛出的气体。用望远镜在天琴座中寻找。','Look in Lyra with a telescope for a small ring of gas shed by an aging star.',
      '1779 年，达尔基耶观测到这团微光。它属于行星状星云，与行星无关。','Darquier observed the glow in 1779. Despite the term planetary nebula, it is not a planet.'],
    [45,'cluster',56.75,24.117,1.6,445,'昴星团','Pleiades',
      '肉眼可见的疏散星团，双筒镜能分出更多蓝白色亮星。照片中的尘埃反射了星光。','A naked-eye open cluster. Binoculars reveal more blue-white stars. Dust reflects starlight in deep images.',
      '古代中国将这一带列入昴宿。图中是哈勃拍摄的星团局部尘埃云。','In traditional Chinese astronomy this region belongs to the Mao mansion. The Hubble image shows a close-up of its dust.'],
    [13,'cluster',250.423,36.461,5.8,25000,'武仙座球状星团','Hercules Cluster',
      '数十万颗恒星在引力下聚成一团。双筒镜中像一枚毛茸茸的小光球。','Gravity binds hundreds of thousands of stars here. Binoculars reveal a small fuzzy ball.',
      '哈雷在 1714 年发现 M13。梅西耶在 1764 年把它编入目录。','Halley discovered M13 in 1714. Messier catalogued it in 1764.'],
    [51,'galaxy',202.47,47.195,8.4,31000000,'涡状星系','Whirlpool Galaxy',
      '我们几乎正对着它的星盘。望远镜下可尝试分辨主星系和它的伴星系。','This spiral faces us nearly head-on. Try separating the galaxy from its companion with a telescope.',
      '1773 年，梅西耶发现了主星系。后来人们辨认出它的旋臂。','Messier found the main galaxy in 1773. Later observers recognized its spiral structure.'],
    [81,'galaxy',148.888,69.065,6.9,11600000,'波德星系','Bode’s Galaxy',
      '大熊座方向的大型旋涡星系。在暗空下可用望远镜寻找明亮的核心。','A large spiral in Ursa Major. Seek the bright core through a telescope under dark skies.',
      '1774 年，德国天文学家波德发现了它。','German astronomer Johann Bode discovered it in 1774.'],
    [104,'galaxy',189.998,-11.623,8,28000000,'草帽星系','Sombrero Galaxy',
      '视线几乎贴着星盘，尘埃带横过明亮的核球。建议用望远镜观测。','A dust lane crosses the bright bulge of this nearly edge-on galaxy. Use a telescope.',
      '1781 年，梅尚发现了这座位于室女座的星系。','Méchain discovered this galaxy in Virgo in 1781.']
  ];
  const images={
    "16": "https://science.nasa.gov/wp-content/uploads/2023/04/hubble_birthofstars_0-jpg.webp",
    "31": "https://science.nasa.gov/wp-content/uploads/2023/04/hs-2015-02-a-hires_jpg-jpg.webp",
    "42": "https://science.nasa.gov/wp-content/uploads/2023/04/orion-nebula-xlarge_web-jpg.webp",
    "1": "https://science.nasa.gov/wp-content/uploads/2023/04/crab-nebula-mosaic-jpg.webp",
    "57": "https://science.nasa.gov/wp-content/uploads/2023/04/ring-nebula-full_jpg-jpg.webp",
    "45": "https://science.nasa.gov/wp-content/uploads/2023/04/interstellar_cloud_in_pleiades-jpg.webp",
    "13": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/stars/globular-clusters/Hubble_M13_2010_potw1011a.jpg?w=1024&h=1024&fit=clip",
    "51": "https://science.nasa.gov/wp-content/uploads/2023/04/m51-and-companion_0-jpg.webp",
    "81": "https://science.nasa.gov/wp-content/uploads/2023/04/m81-print-jpg.webp",
    "104": "https://science.nasa.gov/wp-content/uploads/2023/04/sombrero-galaxy-hubble-jpg.webp"
};
  const objects=entries.map(([n,kind,ra,dec,mag,ly,zh,en,cnNote,enNote,history,event])=>({
    id:'M'+n,kind,ra,dec,mag,ly,vector:unit(ra,dec),color:{galaxy:'#7ad9df',nebula:'#e7abeb',cluster:'#fbd797'}[kind],
    get name(){return 'M'+n+' '+tr(zh,en)},get type(){return tr(...types[kind])},
    aliases:[zh,en,...types[kind],...(n===16?['创世之柱','鹰星云','NGC 6611']:[])],
    note:[cnNote,enNote],history:[history,event],source:base+n+'/',url:images[n]
  }));
  extendMessier(objects);extendAtlas(objects);
  const get=id=>objects.find(o=>o.id===id);
  function update(){
    for(const o of objects)Object.assign(o,horizontal(sky.matrix,o.vector));
  }
  function paint(c,project,x,y,w,h){
    for(const o of objects){
      if(o.alt<0||(!$(o.kind+'Layer').checked&&o.id!==selected)||o.id==='M87'&&selected==='M87*'||o.id==='M87*'&&selected==='M87')continue;
      const p=project(o);
      if(!p||p.x+x<0||p.x+x>w||p.y+y<0||p.y+y>h)continue;
      hits.push({o,x:p.x+x,y:p.y+y});
      c.save();c.translate(p.x,p.y);c.strokeStyle=o.color;c.lineWidth=1.6;
      if(o.kind==='galaxy'){c.beginPath();c.ellipse(0,0,9,4,-.6,0,tau);c.stroke()}
      if(o.kind==='cluster'){c.setLineDash([2,2]);ring(c,0,0,7,o.color,1.8);c.setLineDash([])}
      if(o.kind==='other')ring(c,0,0,6,o.color,1.5);
      if(o.kind==='nebula')c.strokeRect(-5,-5,10,10);
      if(selected===o.id)ring(c,0,0,13,'#ffdc90',1.6);
      if($('labels').checked&&(selected===o.id||zoom>=2.5||o.mag<7||!o.survey)){
        c.font='bold 12px system-ui';c.textAlign='center';c.fillStyle=o.color;
        c.strokeStyle='#071627';c.lineWidth=3;c.strokeText(o.id,0,-15);c.fillText(o.id,0,-15);
      }
      c.restore();
    }
  }
  return {objects,get,update,paint};
})();

// Observing facts are computed for the selected time, not for the photograph.
const Dossier=(()=>{
  const nasa='https://science.nasa.gov/',voyager=nasa+'mission/voyager/voyager-2/';
  const milestones={
    Moon:['1969 年 7 月，阿波罗 11 号完成首次载人登月。','In July 1969 Apollo 11 made the first crewed lunar landing.','https://www.nasa.gov/mission/apollo-11/'],
    Sun:['2021 年，帕克太阳探测器首次进入日冕。请勿直视太阳。','Parker Solar Probe entered the corona in 2021. Never look directly at the Sun.',nasa+'svs/nasas-parker-solar-probe-touches-the-sun-for-the-first-time/'],
    Mercury:['1974 年，水手十号首次近距离飞越水星。','Mariner 10 made the first Mercury flyby in 1974.',nasa+'mission/mariner-program/'],
    Venus:['1962 年，水手二号成功飞越金星，测量了这颗行星的热辐射。','Mariner 2 measured thermal radiation during its 1962 Venus flyby.',nasa+'mission/mariner-program/'],
    Mars:['1976 年，海盗一号着陆器在火星表面传回照片。','Viking 1 sent back pictures from the surface of Mars in 1976.',nasa+'mission/viking-1/'],
    Jupiter:['1979 年，旅行者二号飞越木星及其卫星系统。','Voyager 2 flew through the Jovian system in 1979.',voyager],
    Saturn:['1981 年，旅行者二号飞越土星，近距离研究了它的光环。','Voyager 2 studied the rings during its 1981 Saturn flyby.',voyager],
    Uranus:['1986 年，旅行者二号首次近距离探访天王星。','Voyager 2 made the first visit to Uranus in 1986.',voyager],
    Neptune:['1989 年，旅行者二号飞越海王星及其卫星海卫一。','Voyager 2 visited Neptune and its moon Triton in 1989.',voyager],
    32349:['1862 年，克拉克在测试望远镜时看到了天狼星的暗伴星。它是一颗白矮星。','In 1862 Alvan Clark spotted the faint companion of Sirius while testing a telescope. It is a white dwarf.',nasa+'image-article/apod-2000-october-06-x-rays-from-sirius-b/'],
    27989:['2019 至 2020 年，参宿四明显变暗。哈勃的观测帮助研究人员追踪抛出物与尘埃的作用。','Betelgeuse faded dramatically in 2019–20. Hubble helped trace the role of expelled material and dust.',nasa+'universe/what-is-betelgeuse-inside-the-strange-volatile-star/'],
    91262:['1983 年，IRAS 探测到织女星周围的红外超量，为研究恒星周围的尘埃盘提供了线索。','IRAS detected excess infrared light around Vega in 1983, evidence for a disk of dust.','https://www.jpl.nasa.gov/news/iras-data-reveals-2nd-star/']
  };
  const hip=['1997 年，欧洲空间局发布依巴谷星表。该星在这份星表中的编号以 HIP 标识。','ESA released the Hipparcos catalogue in 1997. The HIP number identifies this star in that catalogue.','https://www.esa.int/Newsroom/Press_Releases/Hipparcos_Venice_97_Symposium'];
  function summary(o){
    const note=o.note||notes[o.id];
    if(note)return tr(...note);
    return objectGroup(o)+tr(' 的恒星。视星等越小，通常看起来越亮。',' is a catalogued star. Lower magnitudes indicate brighter objects.');
  }
  function show(o){
    const page=$('guideMore');
    const row=(tag,text)=>{
      const el=document.createElement(tag);el.textContent=text;page.append(el);return el;
    };
    page.replaceChildren();
    row('h3',tr('观测资料','Observing data'));
    const stamp=local().replace('T',' ')+' · '+cityName(site);
    row('small',stamp+' · '+zoneName());
    row('p',tr('方位 ','Azimuth ')+o.az.toFixed(1)+'° · '+tr('高度 ','Altitude ')+o.alt.toFixed(1)+'° · '+
      (o.mag==null?tr('专题指向','Reference position'):tr('视星等 ','Mag ')+o.mag.toFixed(1)));
    if(o.vector){
      const {ra,dec}=o.kind?o:guideStars.get(o.id);
      row('p','J2000 · '+tr('赤经 ','RA ')+(ra/15).toFixed(3)+'h · '+tr('赤纬 ','Dec ')+dec.toFixed(2)+'°');
      if(o.feature)row('p',tr('标记给出目标方向，照片视场和波段见来源。','The marker gives the direction. See source for image field and wavelength.'));
      else if(o.survey&&!o.url)row('p',tr('DSS2 巡天图，星等为整个目标的总亮度。','DSS2 survey. Magnitude is integrated over the target.'));
      else if(o.survey)row('p',tr('哈勃资料图 · 视场参见来源','Hubble archive · see source for field of view'));
      else if(o.kind){
        row('p',tr('距离约 ','Around ')+o.ly.toLocaleString('en-US')+tr(' 光年。星等为整个天体的总亮度，照片可能仅展示局部，目视难以分辨同样的色彩和细节。',' light-years. Magnitude is integrated. Images can show a small region and colors that are difficult to see by eye.'));
      }else{
        row('p',[traditionalNames[o.id]||names[o.id],starsEn[o.id],...starCodes(o.id),'HIP '+o.id].filter(Boolean).join(' · '));

        const peak=Math.max(...Array.from({length:25},(_,i)=>horizontal(
          A.Rotation_EQJ_HOR(new Date(instant+i*hr),obs).rot,o.vector).alt));
        row('p',peak<0?tr('未来 24 小时均在地平线下。','Below the horizon for the next 24 hours.'):
          tr('未来 24 小时最高约 ','Approximate highest altitude in 24 h: ')+Math.round(peak)+'°'+tr('（逐时采样，含白天）。',' (hourly samples including daytime).'));
      }
    }else{
      const eq=A.Equator(o.id,new Date(instant),obs,true,true);
      row('p',tr('距观测者约 ','Observer distance ≈ ')+(eq.dist*149597870.7).toLocaleString('en-US',{maximumFractionDigits:0})+' km');
    }
    const [zh,en,href]=o.kind?[...o.history,o.source]:milestones[o.id]||hip;
    row('h3',tr(o.kind||milestones[o.id]?'历史与发现':'星表沿革',o.kind||milestones[o.id]?'History & discovery':'Catalogue history'));
    row('p',tr(zh,en));
    if(o.record){
      row('p',tr(...o.record));
      const entry=row('a',tr('原目录与补遗','Catalogue & additions')+' ↗ · '+o.id);
      entry.href='https://messier.lamost.org/seds/seds.org/messier/en/xtra/history/m-cat.html#'+o.id;
      entry.target='_blank';entry.rel='noreferrer';entry.style.display='block';
    }
    const link=row('a',tr('查阅来源','Read source')+' ↗');
    link.href=href;link.target='_blank';link.rel='noreferrer';
  }
  return {summary,show};
})();
