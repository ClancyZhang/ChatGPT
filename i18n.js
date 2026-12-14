// Use a stable identifier for each object so a locale change never changes selection.
let language='zh';
const tr=(zh,en)=>language==='en'?en:zh;
const languageKey='star-atlas.language';
function readLanguage(){
  try { return localStorage.getItem(languageKey)==='en'?'en':'zh' }
  catch { return 'zh' }
}
const citiesEn={
  北京:'Beijing',上海:'Shanghai',广州:'Guangzhou',深圳:'Shenzhen',
  香港:'Hong Kong',杭州:'Hangzhou',南京:'Nanjing',成都:'Chengdu',
  重庆:'Chongqing',武汉:'Wuhan',西安:"Xi’an",拉萨:'Lhasa',
  台北:'Taipei',东京:'Tokyo',首尔:'Seoul',新加坡:'Singapore',自定义:'Custom'
};
const cityName=key=>tr(key,citiesEn[key]);
const starsEn={
  "677": "Alpheratz",
  "1067": "Algenib",
  "3179": "Schedar",
  "7588": "Achernar",
  "8886": "Segin",
  "9884": "Hamal",
  "11767": "Polaris",
  "15863": "Mirfak",
  "17702": "Alcyone",
  "21421": "Aldebaran",
  "24436": "Rigel",
  "24608": "Capella",
  "25336": "Bellatrix",
  "25428": "Elnath",
  "25930": "Mintaka",
  "26311": "Alnilam",
  "26727": "Alnitak",
  "27366": "Saiph",
  "27989": "Betelgeuse",
  "30324": "Mirzam",
  "30438": "Canopus",
  "32349": "Sirius",
  "33579": "Adhara",
  "36850": "Castor",
  "37279": "Procyon",
  "37826": "Pollux",
  "45238": "Miaplacidus",
  "49669": "Regulus",
  "53910": "Merak",
  "54061": "Dubhe",
  "58001": "Phecda",
  "59774": "Megrez",
  "60718": "Acrux",
  "61084": "Gacrux",
  "62434": "Mimosa",
  "62956": "Alioth",
  "65378": "Mizar",
  "65474": "Spica",
  "67301": "Alkaid",
  "68702": "Hadar",
  "69673": "Arcturus",
  "71683": "Rigil Kentaurus",
  "72607": "Kochab",
  "80763": "Antares",
  "85927": "Shaula",
  "86228": "Sargas",
  "87833": "Eltanin",
  "90185": "Kaus Australis",
  "91262": "Vega",
  "97649": "Altair",
  "100751": "Peacock",
  "102098": "Deneb",
  "109268": "Alnair",
  "113368": "Fomalhaut",
  "113881": "Scheat",
  "113963": "Markab"
};
const constellationsEn={
  And:'Andromeda',Ant:'Antlia',Aps:'Apus',Aqr:'Aquarius',Aql:'Aquila',Ara:'Ara',
  Ari:'Aries',Aur:'Auriga',Boo:'Boötes',Cae:'Caelum',Cam:'Camelopardalis',Cnc:'Cancer',
  CVn:'Canes Venatici',CMa:'Canis Major',CMi:'Canis Minor',Cap:'Capricornus',Car:'Carina',
  Cas:'Cassiopeia',Cen:'Centaurus',Cep:'Cepheus',Cet:'Cetus',Cha:'Chamaeleon',Cir:'Circinus',
  Col:'Columba',Com:'Coma Berenices',CrA:'Corona Australis',CrB:'Corona Borealis',Crv:'Corvus',
  Crt:'Crater',Cru:'Crux',Cyg:'Cygnus',Del:'Delphinus',Dor:'Dorado',Dra:'Draco',Equ:'Equuleus',
  Eri:'Eridanus',For:'Fornax',Gem:'Gemini',Gru:'Grus',Her:'Hercules',Hor:'Horologium',
  Hya:'Hydra',Hyi:'Hydrus',Ind:'Indus',Lac:'Lacerta',Leo:'Leo',LMi:'Leo Minor',Lep:'Lepus',
  Lib:'Libra',Lup:'Lupus',Lyn:'Lynx',Lyr:'Lyra',Men:'Mensa',Mic:'Microscopium',Mon:'Monoceros',
  Mus:'Musca',Nor:'Norma',Oct:'Octans',Oph:'Ophiuchus',Ori:'Orion',Pav:'Pavo',Peg:'Pegasus',
  Per:'Perseus',Phe:'Phoenix',Pic:'Pictor',Psc:'Pisces',PsA:'Piscis Austrinus',Pup:'Puppis',
  Pyx:'Pyxis',Ret:'Reticulum',Sge:'Sagitta',Sgr:'Sagittarius',Sco:'Scorpius',Scl:'Sculptor',
  Sct:'Scutum',Ser:'Serpens',Sex:'Sextans',Tau:'Taurus',Tel:'Telescopium',Tri:'Triangulum',
  TrA:'Triangulum Australe',Tuc:'Tucana',UMa:'Ursa Major',UMi:'Ursa Minor',Vel:'Vela',
  Vir:'Virgo',Vol:'Volans',Vul:'Vulpecula'
};
const moonNames=[
  ['新月','New Moon'],['娥眉月','Waxing crescent'],['上弦月','First quarter'],
  ['盈凸月','Waxing gibbous'],['满月','Full Moon'],['亏凸月','Waning gibbous'],
  ['下弦月','Last quarter'],['残月','Waning crescent']
];
function phaseName(angle){
  const index=[6,84,96,174,186,264,276,354].filter(x=>angle>=x).length%8;
  return tr(...moonNames[index]);
}
function skyCondition(alt){
  if(alt>=0)return tr('白昼','Daylight');
  if(alt>=-6)return tr('民用曙暮光','Civil twilight');
  if(alt>=-12)return tr('航海曙暮光','Nautical twilight');
  if(alt>=-18)return tr('天文曙暮光','Astronomical twilight');
  return tr('夜间','Night');
}
function setLanguage(next,remember=true){
  language=next==='en'?'en':'zh';
  if(remember){
    try { localStorage.setItem(languageKey,language) }
    catch { /* Offline file viewers may block local storage. */ }
  }
  document.documentElement.lang=tr('zh-CN','en');
  document.title=tr('星野 · 全天星图','Star Atlas · Sky map');
  for(const el of document.querySelectorAll('[data-en]')){
    el.dataset.zh??=el.textContent;
    el.textContent=tr(el.dataset.zh,el.dataset.en);
  }
  for(const el of document.querySelectorAll('[data-aria-en]')){
    el.dataset.ariaZh??=el.getAttribute('aria-label');
    el.setAttribute('aria-label',tr(el.dataset.ariaZh,el.dataset.ariaEn));
  }
  for(const el of document.querySelectorAll('[data-city]'))el.textContent=cityName(el.dataset.city);
  $('query').placeholder=tr('中文名、英文名或 HIP 编号','Chinese or English name, or HIP number');
  $('language').textContent=tr('EN','中文');
  $('language').title=tr('Switch to English','切换至中文');
  $('language').setAttribute('aria-label',$('language').title);
  $('play').setAttribute('aria-label',timer?tr('暂停','Pause'):tr('播放时间','Play'));
}
