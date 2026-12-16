// Same world vectors as the modern map. Points are J2000 RA/Dec in degrees.
let dual=false,eastern=false,highlight='',guest=null;
const oldFigures=ancientLines.map(([zh,en,rank,paths])=>({
  zh,get name(){return tr(zh,en||zh)},rank:zh==='北斗'||/^[紫太天][微市][左右]垣$/.test(zh)?1:rank,
  paths:paths.map(path=>path.map(p=>unit(...p)))
}));
const bothFigures=[...oldFigures,...patterns];
const charts=()=>dual?bothFigures:eastern?oldFigures:patterns;
const isFocus=f=>eastern&&f.zh&&highlight&&(f.zh===highlight||f.zh.replace(/[左右]垣$/,'垣')===highlight);
const groupTitle=f=>isFocus(f)?tr('◆ ','◆ ')+f.name:f.name;
const stories=[
  ['1054-07-10T04:20',83.633,22.015,'天关客星','Guest star near Tianguan',
    '宋人记录的客星，遗迹为今天的蟹状星云。试在东方寻找天关附近的标记。','Chinese observers recorded this guest star. Its remnant is the Crab Nebula.',
    'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/'],
  ['1604-10-17T18:40',262.672,-21.49,'蛇夫座客星','Kepler’s supernova',
    '这颗客星出现在银河方向。用星图比较黄昏时它与地平线的距离。','A guest star toward the Milky Way. Compare its evening altitude from different locations.',
    'https://www.nasa.gov/history/420-years-ago-astronomer-johannes-kepler-observes-a-supernova/']
];
function guestMark(c,r){
  if(guest===null||Math.abs(instant-guest.epoch)>86400000)return;
  const story=stories[guest.id],pos=horizontal(sky.matrix,unit(story[1],story[2]));
  const tag=tr(story[3],story[4]);
  $('status').textContent=tag+' · '+(pos.alt<0?tr('地平线下','Below horizon'):compass(pos.az)+' '+pos.alt.toFixed(1)+'°');
  if(pos.alt<0)return;
  const {x,y}=xy(pos,r);
  ring(c,x,y,10,'#ffc689',2);dot(c,x,y,3,'white');
  c.font='bold 14px system-ui';c.fillStyle='#ffe5b8';c.fillText(tag,x,y-19);
}
