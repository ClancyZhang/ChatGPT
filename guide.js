// IDs match the solar system ephemeris or the Hipparcos catalog. No requests on startup.
const notes = {
  Sun:['太阳是离我们最近的恒星，核心的核聚变为它提供能量。图中明亮的区域显示太阳活动。切勿直视太阳或通过普通望远镜观察太阳。',
       'The Sun is our nearest star. Nuclear fusion in its core powers its light. Bright patches in this image mark solar activity. Never look directly at the Sun or through an unfiltered telescope.'],
  Moon:['月球是地球的天然卫星。满月照片中较暗的斑块叫月海，是古老熔岩凝固形成的平原。想看环形山的阴影，可以沿着月面的明暗交界线找。',
        'The Moon is Earth’s natural satellite. Dark patches on this full Moon are ancient lava plains called maria. Look along the boundary between light and shadow to see craters in relief.'],
  Mercury:['水星是最靠近太阳的行星，表面布满撞击坑。从地球看，它在天空中离太阳不远，适合在日落后或日出前的低空寻找。',
           'Mercury is the innermost planet. Impacts have left its surface heavily cratered. It stays close to the Sun in our sky, so look low after sunset or before sunrise.'],
  Venus:['金星的浓厚云层反射了大量阳光。它在清晨被称为启明星，傍晚则叫长庚星。和月球一样，金星也有盈亏变化。',
         'Venus reflects sunlight from thick clouds. The same brilliant planet appears as the Morning Star or the Evening Star. Through a telescope its phases resemble those of the Moon.'],
  Mars:['火星表面的含铁矿物氧化后，让整颗行星看起来偏红。它与地球的距离变化很大，在天空中的亮度也会随之明显改变。',
        'Oxidized iron minerals give Mars its rusty color. Its apparent brightness changes dramatically as the distance between Mars and Earth varies.'],
  Jupiter:['木星是太阳系最大的行星，云带沿赤道方向延伸。用小望远镜连续几晚观察，可以看到四颗伽利略卫星在木星两侧变换位置。',
           'Jupiter is the largest planet in the Solar System. Its cloud belts run parallel to the equator. A small telescope can reveal the changing pattern of its four Galilean moons.'],
  Saturn:['土星光环主要由大小不同的冰粒组成。随着土星绕太阳公转，从地球看到的光环有时宽阔，有时薄得几乎只剩一条线。',
          'Saturn’s rings consist mostly of pieces of ice. As Saturn orbits the Sun, our view of the rings changes from a broad oval to a nearly invisible edge.'],
  Uranus:['天王星的自转轴倾斜得很厉害，仿佛侧躺着绕太阳运行。用双筒望远镜对照附近的恒星，隔几晚再看可寻找它的位移。',
          'Uranus spins almost on its side. Compare a binocular view with the nearby stars over several nights to pick out this slowly moving ice giant.'],
  Neptune:['海王星是八大行星中离太阳最远的一颗。它的亮度低于肉眼通常能看到的范围，寻找它需要借助光学设备和星图。',
           'Neptune is the most distant of the eight planets. It lies beyond normal naked-eye visibility. Use optical aid and a chart to distinguish it from faint stars.'],
  11767:['北极星靠近北天极，夜里其他星星仿佛围着它转。在北半球，它离地平线的高度大致等于当地纬度。哈勃还拍到了它身旁的暗伴星。',
         'Polaris lies close to the north celestial pole. As the sky turns around it, its altitude roughly matches your northern latitude. Hubble also resolved a faint companion.'],
  32349:['天狼星是夜空中最亮的恒星。沿猎户座腰带朝东南延伸可以找到它。哈勃曾拍到它旁边暗淡的白矮星天狼星 B。',
         'Sirius is the brightest star in the night sky. Follow Orion’s Belt southeast to find it. Hubble has revealed its faint white dwarf companion Sirius B.'],
  30438:['老人星是船底座最亮的恒星，夜空亮度仅次于天狼星。它的位置很偏南，在中国北方不会升出地平线。',
         'Canopus is the leading light of Carina, second only to Sirius in the night sky. It lies so far south that it never rises over northern China.'],
  69673:['大角星是一颗橙色巨星。顺着北斗七星斗柄的弧线向外延伸，最先遇到的醒目橙色亮星就是它。',
         'Arcturus is an orange giant. Trace the curve of the Big Dipper’s handle outward to reach this warm-colored beacon.'],
  71683:['南门二是半人马座 α 星系统的一部分。它的两颗明亮成员在肉眼看来合为一点，与马腹一一起指向南十字座。',
         'Rigil Kentaurus is Alpha Centauri A. The two bright components of Alpha Centauri merge to the naked eye. Together with Hadar, they point toward the Southern Cross.'],
  91262:['织女星是天琴座最亮的恒星，呈蓝白色。它和牛郎星、天津四组成夏季大三角，旁边还有四颗小星排成平行四边形。',
         'Blue-white Vega shines brightest in Lyra. It joins Altair and Deneb in the Summer Triangle. Look beside it for a small parallelogram of four fainter stars.'],
  24608:['五车二位于御夫座醒目的五边形上。肉眼看像一颗金黄色亮星，其中的两颗巨星正围绕共同的质心运行。',
         'Capella marks a corner of Auriga’s pentagon. The single golden light you see includes two giant stars orbiting their common center of mass.'],
  24436:['参宿七是勾勒猎户一只脚的蓝白色超巨星。把它与猎户座对角的参宿四相比，两颗亮星的冷暖色差很明显。',
         'Rigel is a blue-white supergiant marking one foot of Orion. Compare it with reddish Betelgeuse across the figure to see how strongly star colors can differ.'],
  37279:['南河三和天狼星、参宿四构成冬季大三角。它有一颗暗淡的白矮星伴星，肉眼只能看到主星的光芒。',
         'Procyon forms the Winter Triangle with Sirius and Betelgeuse. Its faint white dwarf companion is lost in the glare of the primary to the naked eye.'],
  7588:['水委一标记了波江座这条天河的南端。它自转很快，赤道向外鼓起，整颗恒星明显扁平。',
        'Achernar marks the southern end of the river Eridanus. Rapid rotation makes its equator bulge, giving the star a distinctly flattened shape.'],
  27989:['参宿四是猎户肩头的红超巨星，亮度会随时间改变。欧洲南方天文台的甚大望远镜甚至能分辨出它星面上明暗不一的区域。',
         'Betelgeuse is a variable red supergiant on Orion’s shoulder. ESO’s Very Large Telescope has resolved uneven brightness across its disk.'],
  68702:['马腹一又名半人马座 β 星。它与更亮的南门二并排出现，从南门二经过马腹一继续延伸，就能找到南十字座。',
         'Hadar is Beta Centauri. Draw a line from the brighter Alpha Centauri through Hadar and continue in the same direction to reach the Southern Cross.'],
  97649:['牛郎星在夏季大三角中靠南，两侧各有一颗暗一些的星，三者几乎排成直线。它自转很快，赤道半径比极半径大。',
         'Altair is the southern vertex of the Summer Triangle. Two fainter stars flank it in a nearly straight line. Its rapid spin causes a pronounced equatorial bulge.'],
  60718:['十字架二位于南十字长轴的南端。沿十字架一到十字架二的方向向外延伸约四倍半长轴的距离，可粗略找到南天极。',
         'Acrux anchors the southern end of the Southern Cross. Extend the line from Gacrux through Acrux about four and a half cross lengths beyond it to approximate the south celestial pole.'],
  21421:['毕宿五是一颗橙色巨星，像金牛的一只眼睛。它在天空中与毕星团的 V 字形重叠，实际上比星团离我们更近。',
         'Orange Aldebaran marks the eye of Taurus. It appears in the V of the Hyades but lies closer to us than the star cluster.'],
  65474:['角宿一是室女座最亮的星。沿北斗斗柄的弧线找到大角星，再继续向前，就能来到这颗蓝白色亮星。',
         'Spica is the brightest star in Virgo. Follow the arc of the Big Dipper’s handle to Arcturus, then carry the curve onward to this blue-white star.'],
  80763:['心宿二是天蝎座心脏位置的红超巨星。它的颜色与火星相近，区分两者时可以观察它们相对周围恒星的位置变化。',
         'Antares is the red supergiant at the heart of Scorpius. It rivals Mars in color. Track their positions against the surrounding stars to tell them apart.'],
  37826:['北河三是双子座两星中较亮、颜色较暖的一颗。它是一颗橙色巨星，天文学家还发现了绕它运行的行星。',
         'Pollux is the brighter, warmer-looking twin in Gemini. This orange giant hosts a known planet.'],
  113368:['北落师门是南鱼座最亮的恒星，在周围较暗的天区格外醒目。天文学家还在它周围拍到了由尘埃组成的环带。',
          'Fomalhaut stands out in a sparse patch of sky in Piscis Austrinus. Astronomers have imaged a broad ring of dusty debris around it.'],
  62434:['十字架三又名南十字座 β 星，位于十字短臂的一端。它旁边的珠宝盒星团是小望远镜的好目标。',
         'Mimosa, or Beta Crucis, marks one end of the short arm of the Southern Cross. The nearby Jewel Box cluster rewards a look through a small telescope.'],
  102098:['天津四位于天鹅的尾部，也是北十字的一端。它与织女星、牛郎星构成夏季大三角，身后是恒星密集的银河。',
          'Deneb marks the tail of Cygnus and one end of the Northern Cross. This member of the Summer Triangle lies against a rich stretch of the Milky Way.'],
  49669:['轩辕十四位于狮子座镰刀形星群的底部。它离黄道很近，月球和行星有时会从附近经过。',
         'Regulus stands at the base of the Sickle in Leo. Its position close to the ecliptic brings the Moon and planets past it from time to time.'],
  33579:['弧矢七是大犬座中仅次于天狼星的亮星。它位于天狼星以南，和附近几颗亮星勾勒出大犬的后半身。',
         'Adhara ranks second to Sirius in Canis Major. Look south of Sirius for this star in the group tracing the hindquarters of the Great Dog.'],
  36850:['北河二和北河三像双子座的两颗头。望远镜能把北河二分成亮度相近的两颗星，整个系统实际包含六颗恒星。',
         'Castor and Pollux mark the heads of the twins. A telescope can separate two bright components of Castor, part of a system containing six stars.'],
  61084:['十字架一是南十字长轴北端的红巨星。它偏暖的颜色与十字中几颗偏蓝的亮星形成鲜明对比。',
         'Gacrux is the red giant at the northern tip of the Southern Cross. Its warm color contrasts with the blue-white stars elsewhere in the cross.'],
  85927:['尾宿八和尾宿九紧挨在天蝎座弯曲的尾巴末端。较亮的尾宿八标记着蝎子的毒针。',
         'Shaula sits beside Lesath at the end of the curling tail of Scorpius. The brighter of the pair, Shaula marks the scorpion’s sting.'],
  25336:['参宿五和参宿四分别标记猎户的两肩。参宿五位于腰带以北，颜色比对面偏红的参宿四更蓝。',
         'Bellatrix marks one shoulder of Orion, opposite Betelgeuse. Look north of the Belt for its blue-white light.'],
  25428:['五车五位于金牛座向北伸出的角尖，同时也是辨认御夫座五边形的一个角点。它在现代星座划分中属于金牛座。',
         'Elnath tips the northern horn of Taurus and completes the familiar pentagon of Auriga. Its official constellation is Taurus.'],
  45238:['南船五是船底座靠南的亮星。它位于钻石十字星群的一角，能帮助你在南天分辨几个相似的十字形。',
         'Miaplacidus is a bright southern star in Carina. It marks a corner of the Diamond Cross, one of several cross-shaped patterns in the southern sky.'],
  26311:['参宿二位于猎户腰带正中。三颗腰带星在我们看来几乎等距成排，实际到地球的距离却不相同。',
         'Alnilam is the middle star of Orion’s Belt. The three stars appear evenly spaced in the sky but lie at different distances from Earth.'],
  109268:['鹤一是天鹤座最亮的星。它位于北落师门以南，从较低纬度望向南方更容易找到。',
          'Alnair is the brightest star in Grus, the Crane. Look south of Fomalhaut from a latitude where the southern sky is high enough.'],
  26727:['参宿一在猎户腰带的东端。著名的马头星云和火焰星云都在它附近，长曝光照片能揭示这片区域的气体和尘埃。',
         'Alnitak marks the eastern end of Orion’s Belt. Long exposures reveal the Horsehead and Flame nebulae in the surrounding gas and dust.'],
  62956:['玉衡是北斗斗柄上最靠近斗勺的一颗，也是北斗七星中最亮的成员。沿斗柄向外，接下来是开阳和摇光。',
         'Alioth is the brightest of the Big Dipper’s seven stars. It lies on the handle nearest the bowl, followed by Mizar and Alkaid.'],
  15863:['天船三位于英仙座 α 星团中。用双筒望远镜环顾它的周围，可以看到许多疏散分布的年轻恒星。',
         'Mirfak shines in the Alpha Persei Cluster. Binoculars reveal a loose gathering of young stars around this bright guidepost.'],
  90185:['箕宿三是人马座最亮的恒星，在茶壶形星群的底边。天色足够暗时，可以看到银河从壶嘴上方升起。',
         'Kaus Australis is the brightest star in Sagittarius. It marks the base of the Teapot. Under dark skies the Milky Way resembles steam rising from the spout.'],
  54061:['天枢位于北斗斗勺外侧。沿天璇指向天枢的方向再延伸约五倍两星间距，就能找到北极星。',
         'Dubhe lies on the outer edge of the Big Dipper’s bowl. Continue the line from Merak through Dubhe about five times their separation to find Polaris.'],
  67301:['摇光位于北斗斗柄的最末端。它虽然看起来与其他六颗星连在一起，却没有和北斗中间五颗星一起在空间中运动。',
         'Alkaid is the tip of the Big Dipper’s handle. It does not share the common motion through space of the five middle stars of the Dipper.'],
  86228:['尾宿五位于天蝎座尾巴的大弯处。顺着心宿二向南追踪弯曲的星链，经过它再向东便可找到蝎尾的毒针。',
         'Sargas marks the deep bend in the tail of Scorpius. Follow the chain south from Antares and around the bend toward the sting.'],
  100751:['孔雀十一是孔雀座最亮的恒星。它位于南天较深处，靠近望远镜座一侧。',
          'Peacock is the brightest star in Pavo. This southern beacon lies near the edge of the constellation toward Telescopium.'],
  30324:['军市一在天狼星以西。当地平线无遮挡且两颗星都会升起时，它通常比天狼星更早露面，因此有报信者之称。',
         'Mirzam stands west of Sirius in Canis Major. Its name evokes a herald because it often rises just before the brilliant Dog Star.'],
  9884:['娄宿三是白羊座最亮的恒星，颜色偏橙。它与附近两颗较暗的星排成一条短弧，位于昴星团以西。',
        'Hamal is the orange leading star of Aries. With two fainter neighbors it traces a short arc west of the Pleiades.'],
  677:['壁宿二是飞马大四边形东北角的亮星。从这里向外可以追踪仙女座的星链，这颗星也正式归入仙女座。',
       'Alpheratz marks the northeast corner of the Great Square of Pegasus. It officially belongs to Andromeda, whose chain of stars starts here.'],
  27366:['参宿六位于猎户腰带东南方，与参宿七一起勾勒出猎户的双脚。它和参宿七都是蓝色超巨星。',
         'Saiph lies southeast of Orion’s Belt. It marks one foot of the Hunter, with fellow blue supergiant Rigel at the other.'],
  72607:['北极二是小北斗斗勺边缘的一颗橙色亮星。它和邻近的北极一常被称为北天极的守卫。',
         'Kochab is the orange star on the rim of the Little Dipper’s bowl. Together with Pherkad it is known as one of the Guardians of the Pole.'],
  65378:['开阳是北斗斗柄中间的星。仔细看，旁边还有一颗较暗的辅星。能否分清这对星，也和天空亮度及视力有关。',
         'Mizar is the middle star of the Big Dipper’s handle. Look closely for its fainter neighbor Alcor. Sky brightness and eyesight both matter when separating the pair.'],
  3179:['王良四是仙后座 W 形中偏橙的一颗星。比较 W 形的几个顶点，可以看出它与蓝白色邻星的差别。',
        'Schedar is an orange giant in the W of Cassiopeia. Compare the five points of the W to see its warm tint against bluer neighbors.'],
  87833:['天棓四是天龙座头部四边形中最亮的星。它偏橙，位置靠近织女星所在的天区，可以从织女星向北寻找。',
         'Eltanin is the brightest corner of the quadrilateral marking the head of Draco. Look north of Vega for this orange star.'],
  25930:['参宿三在猎户腰带的西端，几乎落在天赤道上。它升起和落下的方位很接近正东和正西。',
         'Mintaka is the western star of Orion’s Belt. It sits almost on the celestial equator, so it rises near due east and sets near due west.'],
  53910:['天璇与天枢组成北斗斗勺外沿的两颗指极星。从天璇向天枢画一条直线，再向前延伸即可寻找北极星。',
         'Merak and Dubhe are the Pointer Stars on the outside of the Big Dipper’s bowl. Start at Merak and look past Dubhe toward Polaris.'],
  58001:['天玑在北斗斗勺底部，和天璇相连。沿勺底从天璇走到天玑，再转向天权，就能找到斗柄的连接处。',
         'Phecda joins Merak along the floor of the Big Dipper’s bowl. From Phecda turn toward Megrez to reach the junction with the handle.'],
  113881:['室宿二是飞马大四边形的西北角，呈红橙色。它是一颗亮度会起伏变化的红巨星。',
          'Scheat marks the northwest corner of the Great Square of Pegasus. The light of this red giant varies over time.'],
  113963:['室宿一位于飞马大四边形的西南角。它与室宿二构成四边形的西边，可作为辨认秋季星空的起点。',
          'Markab anchors the southwest corner of the Great Square of Pegasus. With Scheat it traces the western side of this autumn landmark.'],
  1067:['壁宿一位于飞马大四边形的东南角，与壁宿二组成东边。两颗星都靠近赤经零时线。',
        'Algenib marks the southeast corner of the Great Square of Pegasus. Its line with Alpheratz lies close to zero hours of right ascension.'],
  17702:['昴宿六是昴星团里最亮的一颗星。先用肉眼数一数紧挨着的亮点，再用双筒望远镜观察，会发现更多成员。',
         'Alcyone is the brightest member of the Pleiades. Count how many points you see by eye, then try binoculars to reveal more of the cluster.'],
  59774:['天权是北斗七星中最暗的成员，正好接在斗勺和斗柄之间。城市夜空里如果斗勺看似缺了一角，可以在这里仔细找。',
         'Megrez is the faintest of the seven Big Dipper stars. If city lights seem to erase a corner of the bowl, look where the handle joins it.'],
  8886:['阁道二位于仙后座 W 形的东端。辨认出这五颗星后，沿阁道二一侧向东可以转向英仙座。',
        'Segin marks the eastern tip of the W of Cassiopeia. From this end of the five-star pattern, look east toward Perseus.']
};

// The images are archival observations, independent of the user's date and location.
const archiveImages={
  "11767": "https://cdn.esahubble.org/archives/images/screen/opo0602d.jpg",
  "27989": "https://cdn.eso.org/images/screen/eso2003b.jpg",
  "32349": "https://cdn.esahubble.org/archives/images/screen/heic0516a.jpg",
  "Sun": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/solar/2023/09/s/solsticeflare-1.jpg?crop=faces%2Cfocalpoint&fit=clip&h=2048&w=2048",
  "Moon": "https://upload.wikimedia.org/wikipedia/commons/e/e1/FullMoon2010.jpg",
  "Mercury": "https://upload.wikimedia.org/wikipedia/commons/4/4a/Mercury_in_true_color.jpg",
  "Venus": "https://science.nasa.gov/wp-content/uploads/2024/03/venus-mariner-10-pia23791-fig2.jpg?format=jpeg&w=4096",
  "Mars": "https://spaceplace.nasa.gov/all-about-mars/VallesMarineris.en.jpg",
  "Jupiter": "https://upload.wikimedia.org/wikipedia/commons/a/ab/Jupiter_in_true_color.jpg",
  "Saturn": "https://upload.wikimedia.org/wikipedia/commons/c/c7/Saturn_during_Equinox.jpg",
  "Uranus": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Uranus2.jpg",
  "Neptune": "https://upload.wikimedia.org/wikipedia/commons/5/56/Neptune_Full.jpg"
};
const imageCredits={
  Moon:['Gregory H. Revera','https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg'],
  Sun:['NASA / SDO','https://science.nasa.gov/sun/helio-big-year/host-a-sun-party/'],
  Mercury:['NASA / JHU APL / ASU / Carnegie Institution of Washington','https://commons.wikimedia.org/wiki/File:Mercury_in_true_color.jpg'],
  Venus:['NASA / JPL-Caltech · Mariner 10','https://science.nasa.gov/resource/newly-processed-views-of-venus-from-mariner-10/'],
  Mars:['NASA / JPL · Viking','https://spaceplace.nasa.gov/all-about-mars/en/'],
  Jupiter:['NASA · Cassini','https://commons.wikimedia.org/wiki/File:Jupiter_in_true_color.jpg'],
  Saturn:['NASA / JPL / Space Science Institute · Cassini','https://commons.wikimedia.org/wiki/File:Saturn_during_Equinox.jpg'],
  Uranus:['NASA / JPL-Caltech · Voyager 2','https://commons.wikimedia.org/wiki/File:Uranus2.jpg'],
  Neptune:['NASA / JPL · Voyager 2','https://commons.wikimedia.org/wiki/File:Neptune_Full.jpg'],
  11767:['NASA, ESA, N. Evans (CfA) & H. Bond (STScI)','https://esahubble.org/images/opo0602d/'],
  32349:['NASA, ESA, H. Bond (STScI) & M. Barstow (University of Leicester)','https://esahubble.org/images/heic0516a/'],
  27989:['ESO / M. Montargès et al. · VLT / SPHERE','https://www.eso.org/public/images/eso2003b/']
};
const guideStars=new Map(stars.map(([id,ra,dec])=>
  [id,{ra:(ra+360)%360,dec}]));
function photosFor(id){
  const deep=typeof Cosmos!=='undefined'&&Cosmos.get(id);
  const images=[];
  if(deep?.url){
    images.push({url:deep.url,credit:(deep.credit||'Hubble · NASA / ESA')+' · '+tr('完整署名','Full credits'),source:deep.source,survey:false});
    if(!deep.survey)return images;
  }
  if(archiveImages[id]){
    const [credit,source]=imageCredits[id];
    images.push({url:archiveImages[id],credit,source,survey:false});
  }
  if(deep||guideStars.has(id)){
    // Only the catalog's equatorial coordinates go to the survey service.
    const {ra,dec}=deep||guideStars.get(id);
    const query='?hips=CDS%2FP%2FDSS2%2Fcolor&width=640&height=640&fov=1.5&projection=TAN&coordsys=icrs&ra='+
      ra.toFixed(4)+'&dec='+dec.toFixed(4)+'&format=jpg';
    for(const server of ['alasky','alaskybis']){
      images.push({url:'https://'+server+'.cds.unistra.fr/hips-image-services/hips2fits'+query,
        credit:'DSS2 · STScI / NASA · CDS (CNRS / Unistra)',
        source:'https://alasky.cds.unistra.fr/MocServer/query?ID=CDS%2FP%2FDSS2%2Fcolor&fmt=html&get=record',survey:true});
    }
  }
  return images;
}
function objectGroup(o){
  if(o.kind)return o.type+' · '+o.id;
  if(o.vector){
    const {ra,dec}=guideStars.get(o.id);
    const code=A.Constellation(ra/15,dec).symbol;
    return tr(cn[code],constellationsEn[code])+' · HIP '+o.id;
  }
  if(o.id==='Moon')return tr('地球的天然卫星','Earth’s moon');
  if(o.id==='Sun')return tr('恒星','Star');
  if(['Mercury','Venus','Mars'].includes(o.id))return tr('岩石行星','Rocky planet');
  return ['Saturn','Jupiter'].includes(o.id)?tr('气态巨行星','Gas giant'):tr('冰巨行星','Ice giant');
}
function guideObjects(){
  return [...sky.planets,...catalog.filter(o=>names[o.id])];
}
function photoLabel(id,image){
  if(image.survey)return tr('巡天照片 · 目标位于中央，视场 1.5°','Survey image · centered on the target, 1.5° field');
  if(id==='Moon')return tr('满月照片 · 当前月相见主界面','Full Moon · current phase on main screen');
  if(id==='Sun')return tr('太阳观测影像 · 伪彩色','Solar observation · false color');
  if(id==='Venus')return tr('水手十号 · 云层影像','Mariner 10 · cloud cover');
  return tr('历史观测影像','Archival observation');
}
let photoVersion=0,photoTimeout,cachedPhoto;
function cancelPhoto(){
  photoVersion++;
  if(cachedPhoto){URL.revokeObjectURL(cachedPhoto);cachedPhoto=null}
  clearTimeout(photoTimeout);
  $('photoFrame').replaceChildren();
}
function displayPhoto(o,index=0){
  cancelPhoto();
  const version=photoVersion,images=photosFor(o.id),data=images[index];
  const status=$('photoStatus');
  $('retryPhoto').hidden=true;
  Inspector.photo(data);
  $('photoCaption').textContent=photoLabel(o.id,data);
  $('photoSource').href=data.source;
  $('photoSource').textContent=data.credit+' ↗';
  $('moonLicense').hidden=o.id!=='Moon';
  status.hidden=false;
  status.textContent=tr('正在加载照片…','Loading image…');
  const img=document.createElement('img');
  img.referrerPolicy='no-referrer';
  img.alt=o.name+' · '+photoLabel(o.id,data);
  img.hidden=true;
  img.onload=()=>{
    if(version!==photoVersion)return;
    clearTimeout(photoTimeout);
    status.hidden=true;
    img.hidden=false;
  };
  const failed=()=>{
    if(version!==photoVersion)return;
    if(index+1<images.length&&globalThis.navigator?.onLine!==false){
      displayPhoto(o,index+1);return;
    }
    cancelPhoto();
    status.textContent=tr('照片暂时无法加载，联网后可重试。','Image unavailable. Check your connection and retry.');
    $('retryPhoto').hidden=false;
    $('retryPhoto').onclick=()=>displayPhoto(o);
  };
  img.onerror=failed;
  $('photoFrame').append(img);
  function load(saved){
    if(version!==photoVersion)return;
    if(saved&&saved.type?.startsWith('image/')){
      cachedPhoto=URL.createObjectURL(saved);
      Inspector.photo({...data,url:cachedPhoto});
      img.src=cachedPhoto;return;
    }
    if(globalThis.navigator?.onLine===false){failed();return}
    photoTimeout=setTimeout(failed,14000);
    img.src=data.url;
  }
  if(!index&&globalThis.indexedDB)Album.access('images','get',o.id).then(load,()=>load());
  else load();
}
function showGuideEntry(o){
  $('guideChoose').value=String(o.id);Inspector.show(o);
  $('guideType').textContent=objectGroup(o);
  $('guideNote').textContent=Dossier.summary(o);Dossier.show(o);
  $('guidePosition').textContent=compass(o.az)+' '+o.az.toFixed(1)+'° · '+tr('高度 ','Alt ')+o.alt.toFixed(1)+'°'+
    (o.alt<0?tr(' · 地平线下',' · Below horizon'):'');
  $('guideLocate').textContent=tr('在星图中选中','Select on map');
  $('guideLocate').onclick=()=>{$('guideDialog').close();if($('tour')?.open)$('tour').close();select(o)};
  displayPhoto(o);
  $('guideDialog').scrollTop=0;
}
function openGuide(id,saved=false){
  const objects=[...guideObjects(),...Cosmos.objects];
  const faint=names[id]?null:catalog.find(o=>o.id===id)||Depth.get(id);
  if(faint)objects.push(faint);
  Inspector.filter(objects,saved);
  const picker=$('guideChoose');
  picker.replaceChildren();
  for(const o of objects){
    const option=document.createElement('option');
    option.value=String(o.id);
    option.textContent=o.kind||o===faint?o.name:tr(o.name+'  ·  '+(o.vector?starsEn[o.id]:o.id),o.name);
    picker.append(option);
  }
  picker.onchange=()=>showGuideEntry(objects[picker.selectedIndex]);
  function step(delta){
    showGuideEntry(objects[(picker.selectedIndex+delta+objects.length)%objects.length]);
  }
  $('guidePrev').onclick=()=>step(-1);
  $('guideNext').onclick=()=>step(1);
  $('guideDialog').onclose=cancelPhoto;
  if(!$('guideDialog').open)openDialog('guideDialog');
  showGuideEntry(objects.find(o=>o.id===id)||objects[0]);
}
