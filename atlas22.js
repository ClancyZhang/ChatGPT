// J2000 pointing centres, not boundaries. NGC positions rounded from OpenNGC
// https://github.com/mattiaverga/OpenNGC (CC BY-SA 4.0 for adapted coordinates).
function extendAtlas(objects){
  const topics=[
    ['B33','nebula',85.25,-2.46,'马头星云','Horsehead Nebula','heic1307a','Barnard 33|IC 434','尘埃挡住背后的 IC 434，形成马头轮廓。红外图会透过部分尘埃。','A dark cloud silhouettes against IC 434. Infrared light reveals structure within the dust.','2013 年哈勃以红外视角重访这片暗云。','Hubble revisited the dark cloud in infrared in 2013.'],
    ['NGC6302','nebula',258.436,-37.103,'蝴蝶星云','Butterfly Nebula','heic0910h','Bug Nebula','两翼是中央恒星排出的气体。试着在图中寻找遮住中心的暗带。','The two lobes are stellar ejecta. Look for the dust lane obscuring their source.','2009 年哈勃新装的广域相机 3 拍下了双极气体瓣。','Hubble’s newly installed WFC3 imaged the bipolar lobes in 2009.'],
    ['NGC6543','nebula',269.639,66.633,'猫眼星云',"Cat’s Eye Nebula",'opo9501a',"Cat's Eye Nebula|Cat Eye",'在天龙座寻找这颗紧凑的行星状星云。放大影像可见弧与壳。','A compact planetary nebula in Draco. Zoom in to trace arcs and shells.','哈勃在 1995 年公布的影像中展示了多层壳结构。','A Hubble release in 1995 revealed nested shells.'],
    ['NGC2237','nebula',97.728,5.049,'玫瑰星云','Rosette Nebula','potw1847a','Caldwell 49|NGC2244','中央年轻星团的辐射与星风塑造了空腔。此图为星云局部。','Winds and radiation from young stars hollow out the nebula. This image is a detail.','欧洲南方天文台甚大望远镜记录了发光气体前的尘埃丝。','ESO’s Very Large Telescope recorded dust against glowing gas.'],
    ['NGC3372','nebula',161.286,-59.867,'船底座星云','Carina Nebula','heic0707a','Eta Carinae Nebula|海山二','这片恒星形成区有巨大的尘埃柱。南方低纬度更适合观测。','This stellar nursery contains towering dust pillars and favours southern latitudes.','2007 年发布的拼接图将哈勃细节与地面资料结合。','The 2007 mosaic combined Hubble and ground-based observations.'],
    ['LMC','galaxy',80.89,-69.76,'大麦哲伦星云','Large Magellanic Cloud','eso1021c','大麦哲伦云','银河系的伴星系，广角镜头可容纳更多星区。图片覆盖其中一部分。','A satellite galaxy of the Milky Way. The archival view covers only part of it.','南天观测者早已认识这片光斑。照片展示其中的恒星与星云。','Southern observers have long known this hazy patch. The image resolves its stars and nebulae.'],
    ['SMC','galaxy',13.187,-72.829,'小麦哲伦星云','Small Magellanic Cloud','eso1714a','小麦哲伦云|NGC292','在杜鹃座方向，用低倍率观察这片不规则的弥散星光。','Use low power to explore this irregular patch of starlight in Tucana.','2017 年公布的 VISTA 红外拼图展示了尘埃后的恒星。','A VISTA infrared mosaic released in 2017 revealed stars behind dust.'],
    ['M87*','other',187.706,12.391,'M87 黑洞','M87 black hole','eso1907a','M87黑洞|室女座A黑洞|M87 star','橙色环来自黑洞周围发光的物质。目视只能尝试寻找宿主星系 M87。','The ring traces hot material around the shadow. Visual telescopes can target the host galaxy only.','2019 年事件视界望远镜合作组织发布首张黑洞阴影图像。','In 2019 the EHT Collaboration released the first image of a black hole shadow.'],
    ['Sgr A*','other',266.417,-29.008,'银河系中心黑洞','Milky Way central black hole','eso2208-eht-mwa','人马座A*|射手座A*|Sagittarius A*|银心黑洞','标记为银心方向。射电干涉成像揭示了尘埃后方的环状辐射，肉眼无法看到黑洞。','This marks the Galactic center. Radio interferometry reveals ring-like emission behind obscuring dust. It is not a visual target.','2022 年事件视界望远镜合作组织公布了多次成像重建的平均结果。','In 2022 the EHT Collaboration released an image averaged over many reconstructions.']
  ];
  for(const [id,kind,ra,dec,zh,en,asset,more,a,b,c,d] of topics){
    const esa=/^(heic|opo)/.test(asset),hole=kind==='other';
    objects.push({id,kind,ra,dec,mag:null,vector:unit(ra,dec),feature:true,color:hole?'#ffa77e':kind==='galaxy'?'#83ede6':'#dfabf7',
      get name(){return id+' '+tr(zh,en)},get type(){return hole?tr('超大质量黑洞','Supermassive black hole'):kind==='galaxy'?tr('星系','Galaxy'):tr('星云','Nebula')},
      aliases:[zh,en,...more.split('|')],note:[a,b],history:[c,d],
      source:(esa?'https://esahubble.org':'https://www.eso.org/public')+'/images/'+asset+'/',
      url:(esa?'https://cdn.esahubble.org/archives':'https://cdn.eso.org')+'/images/screen/'+asset+'.jpg',
      credit:hole?'EHT Collaboration / ESO':esa?'ESA/Hubble & NASA':'ESO'});
  }
  // Observation dates as given in the historical catalogue (not discovery priority).
  const recorded=["1758-09-12", "1760-09-11", "1764-05-03", "1764-05-08", "1764-05-23", "1764-05-23", "1764-05-23", "1764-05-23", "1764-05-28", "1764-05-29", "1764-05-30", "1764-05-30", "1764-06-01", "1764-06-01", "1764-06-03", "1764-06-03", "1764-06-03", "1764-06-03", "1764-06-05", "1764-06-05", "1764-06-05", "1764-06-05", "1764-06-20", "1764-06-20", "1764-06-20", "1764-06-20", "1764-07-12", "1764-07-27", "1764-07-29", "1764-08-03", "1764-08-03", "1764-08-03", "1764-08-25", "1764-08-25", "1764-08-30", "1764-09-02", "1764-09-02", "1764-09-25", "1764-10-24", "1764-10-24", "1765-01-16", "1769-03-04", "1769-03-04", "1769-03-04", "1769-03-04", "1771-02-19", "1771-02-19", "1771-02-19", "1771-02-19", "1772-04-05", "1774-01-11", "1774-09-07", "1777-02-26", "1778-07-24", "1778-07-24", "1779-01-23", "1779-01-31", "1779-04-15", "1779-04-15", "1779-04-15", "1779-05-11", "1779-06-04", "1779-06-14", "1780-03-01", "1780-03-01", "1780-03-01", "1780-04-06", "1780-04-09", "1780-08-31", "1780-08-31", "1780-10-04", "1780-10-04", "1780-10-04/05", "1780-10-18", "1780-10-18", "1780-10-21", "1780-12-17", "1780-12-17", "1780-12-17", "1781-01-04", "1781-02-09", "1781-02-09", "1781-02-17", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-18", "1781-03-20", "1781-03-24", "1781-03-24", "1781-03-24", "1781-03-24", "1781-04-13", "1781-04-13", "1781-04-13", "1781-03-27"];
  const late=[
    ['梅尚提供的条目。1783 年的信中，他认为自己重复观测了 M101。','Méchain later suggested in a 1783 letter that he had observed M101 twice.'],
    ['梅尚记录了仙后座两颗亮星之间的星团，梅西耶在自藏本中补写位置。','Méchain described a cluster between two stars of Cassiopeia. Messier pencilled in its position.'],
    ['梅西耶在自藏本中补记梅尚于 1781-05-11 的观测。','A handwritten addition records Méchain’s observation of 1781-05-11.'],
    ['梅尚在 1783 年的信中追述，1781-03-24 在 M95、M96 以北发现另一目标。','In a 1783 letter Méchain dated his find north of M95 and M96 to 1781-03-24.'],
    ['梅尚在信中追溯至 1781 年 7 月的观测。','Méchain traced this observation to July 1781 in his correspondence.'],
    ['梅尚记载他在 1782 年 4 月于蛇夫座发现了它。','Méchain reported finding this object in Ophiuchus in April 1782.'],
    ['原记录附在 M97 条目内，位置靠近大熊座 β。','First described alongside M97, near β Ursae Majoris.'],
    ['原记录附在 M97 条目内，指出它靠近大熊座 γ。','The note accompanying M97 places it near γ Ursae Majoris.'],
    ['梅西耶在 1773-08-10 观测仙女座星系时也记录了这座伴星系。','Messier recorded the companion while observing Andromeda on 1773-08-10.']
  ];
  for(const o of objects.slice(0,110)){
    const n=+o.id.slice(1),date=recorded[n-1];
    o.record=date?['原目录记录日期 '+date+'，不一定是首次发现。','Catalogue record dated '+date+'. This may postdate discovery.']:late[n-102];
  }
  for(const o of objects.filter(x=>x.survey)){
    const n=Number(o.id.slice(1));
    if(hubbleSurvey[n]){
      o.url=hubbleSurvey[n];o.source='https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-'+n+'/';
    }
    o.note[0]+=({galaxy:' 先辨认亮核，再用余光看外围。',cluster:' 先看整体轮廓，再逐步放大分辨成员星。',nebula:' 暗适应后用余光比较边缘与背景亮度。',other:' 用广角目镜比较周围恒星的排列。'})[o.kind];
    o.note[1]+=({galaxy:' Look for the core, then use averted vision on the halo.',cluster:' Raise power gradually to resolve stars.',nebula:' Compare its edges with the background after dark adaptation.',other:' Use a wide field to compare the pattern of stars.'})[o.kind];
  }
}
function starCodes(id){
  const entry=bayer[id];if(!entry)return [];
  const [name,con,hd]=entry;
  const index='Alp Bet Gam Del Eps Zet Eta The Iot Kap Lam Mu Nu Xi Omi Pi Rho Sig Tau Ups Phi Chi Psi Ome'.split(' ').indexOf(name.split('-')[0]);
  return [(index<0?name:'αβγδεζηθικλμνξοπρστυφχψω'[index]+name.slice(name.split('-')[0].length).replace('-',''))+' '+con,name+' '+con,hd?'HD '+hd:''].filter(Boolean);
}
