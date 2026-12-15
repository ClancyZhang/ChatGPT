// Original line drawings. The phase describes this rendering's colour or material.
const Decor=(()=>{
  const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const path=d=>'<path d="'+d+'"/>';
  const coins=Array.from({length:5},(_,i)=>{
    const x=18+i*16,y=40+Math.sin(i*Math.PI/4)*20;
    return circle(x,y,9)+path('M'+(x-3)+' '+(y-3)+'h6v6h-6z');
  }).join('');
  const tower=[0,1,2,3,4].map(i=>{
    const y=22+i*12,w=13+i*4;
    return path('M'+(50-w)+' '+y+'q'+w+' -1 '+w+' -9q0 8 '+w+' 9l-5 3H'+(55-w)+'ZM'+(56-w)+' '+(y+3)+'v8M'+(44+w)+' '+(y+3)+'v8');
  }).join('');
  const all=[
    ['貔貅','Pixiu',3,'163','铜色 · 瑞兽造型，借守护之意。','Bronze tone · a guardian beast.','放在稳固矮柜内侧，避开门扇。','Set back on a stable console, clear of doors.',path('M17 66Q5 40 24 40L18 28L34 32Q48 25 47 14Q60 26 48 34L60 31L52 43Q72 34 76 52Q92 44 86 30Q98 50 80 62L84 76H68L64 66H42L38 76H20L28 60L15 58ZM22 48l9 2M44 45l-8 5M30 56l6 1M49 55l14-6-5 10 10-2-12 8'),1],
    ['麒麟','Qilin',0,'136','木雕 · 传统瑞兽，取仁厚意象。','Wood · a legendary beast associated with benevolence.','放在客厅书架，给两侧留白。','Leave space on either side on a shelf.',path('M13 36L25 26L38 29L48 47Q70 37 76 50L85 46L82 34Q96 44 80 55L77 75H68L65 59L45 61L40 76H31L35 53L27 40L17 43ZM30 27L24 13L34 21L40 11L37 28M25 34h2M52 49l5 5 5-6M41 34l10 1-6 6'),1],
    ['龙龟','Dragon turtle',2,'136','石质 · 龙首与龟甲组合，取稳重意象。','Stone · a dragon head and shell suggest steadiness.','选宽阔低台，不放在悬空层板。','Use a broad, low surface rather than a floating shelf.',path('M28 58Q39 19 72 42L84 59Q54 66 28 58L17 48L9 50L12 40L22 36L20 26L31 34L33 47M18 42h3M48 37L43 48L51 61M66 39L70 49L62 61M44 48H70M35 61L28 72H44L47 63M70 63L76 72H84L80 60'),1],
    ['金蟾','Golden toad',3,'16','金色 · 取材于刘海戏蟾的民间故事。','Gold tone · inspired by the tale of Liu Hai and the toad.','在收纳盘旁留一处小景，避免零散硬币。','Pair with a catchall, without loose coins.',circle(33,38,8)+circle(67,38,8)+path('M25 40Q11 48 27 60Q8 60 17 73H83Q92 60 73 60Q89 48 75 40M41 38H59M29 51Q50 59 71 51M34 63L30 73M66 63L70 73')+circle(50,55,8),1],
    ['葫芦','Gourd',0,'6213','天然木色 · 谐音“福禄”的民间纹样。','Natural tone · a folk rebus for blessings.','放在玄关托盘或使用织物纹样，不悬在床头。','Try a console tray or fabric motif, away from the headboard.',path('M49 26C34 25 32 40 41 46C15 56 29 81 50 79C71 81 85 56 59 46C68 40 66 25 49 26ZM49 26Q56 18 45 14M41 46H59M56 21Q72 13 74 30Q59 32 56 21M50 46L72 61M38 57Q30 68 45 72'),1],
    ['五帝钱','Five coins',3,'631','铜色 · 清代钱币题材，取有序收藏之意。','Copper · a motif based on Qing coins.','用装框图案替代散钱，远离幼儿。','Choose a framed pattern rather than loose pieces.',coins+path('M12 40L20 20M88 40L80 20'),1],
    ['文昌塔','Scholar’s pagoda',0,'31','木质 · 传统文教建筑意象，提醒持续学习。','Wood · a symbol of study and practice.','放在书架侧格，别遮挡台灯。','Set on a side shelf, clear of the desk lamp.',tower+path('M50 8V18M19 81H81M45 81V72H55V81'),1],
    ['水晶球','Crystal sphere',4,'13','蓝色玻璃 · 圆形与通透感的现代陈设。','Blue glass · a contemporary study in clarity.','远离直射光和桌沿，使用固定底座。','Keep away from direct sunlight and edges on a secure base.',circle(50,44,26)+path('M32 73Q50 67 68 73L72 80H28ZM33 40Q36 27 49 26M38 54Q48 64 62 58'),1],
    ['紫水晶洞','Amethyst',1,'13','紫色 · 现代矿石陈设，取聚焦意象。','Purple · a contemporary mineral display.','放低处稳固台面，避免尖角和高架。','Use a stable low surface, away from edges.',path('M17 79L23 43L46 17L69 27L82 55L77 79ZM28 68L35 46L47 30L63 39L70 68ZM35 67L39 48L47 58L55 42L59 57L66 53M26 73H73'),1],
    ['泰山石敢当','Taishan stone',2,'61','石刻 · 民间镇守门户的题材。','Stone · a folk doorway guardian motif.','在玄关内侧用小幅拓印，保持通道畅通。','Use a small print by the entry, keeping the passage clear.',path('M27 80L30 27L39 16L62 19L72 40L74 80ZM40 29H60V70H40ZM45 36H55M50 36L45 45M48 41H55V48H48ZM44 59H56M50 54V66'),1],
    ['山水画','Landscape',4,'1236','水墨 · 借山水画的远近层次延伸视野。','Ink · distant scenery creates visual depth.','选侧墙或桌面小画，避开强反光。','Use a side wall or small desk print away from glare.',path('M16 23H84V77H16ZM16 60L40 33L56 55L66 45L84 61M24 64H62M37 70H72')+circle(68,34,6),0],
    ['富贵竹','Lucky bamboo',0,'137','绿色 · 竹节形态让人联想到成长。','Green · jointed stems evoke growth.','放有散射光的稳定台面，定期换水。','Use indirect light and refresh the water regularly.',path('M35 57H65L61 81H39ZM42 57L38 22M53 57L57 16M48 57L49 33M36 40H43M53 31H58M39 32Q27 33 22 20Q37 20 39 32M55 37Q61 21 78 24Q72 40 55 37M43 53Q34 40 23 43Q29 55 43 53'),1,1],
    ['发财树','Money tree',0,'17','绿色 · 现代园艺名称寄托美好愿望。','Green · a modern horticultural symbol of good wishes.','放明亮散射光处，避开走道，不让盆底积水。','Use bright indirect light off the walkway. Drain the pot.',path('M33 63H67L61 81H39ZM46 63Q58 47 50 31M54 63Q42 47 50 31M50 31Q23 13 18 38Q37 47 50 31Q74 12 83 37Q65 48 50 31Q35 16 51 10Q66 14 50 31M44 47L30 40M55 48L68 40'),1,1],
    ['暖光台灯','Warm desk lamp',1,'321','暖色 · 用灯光划出阅读区域。','Warm light · a small reading zone.','放在惯用手对侧，避免灯珠直照眼睛。','Place opposite the writing hand, with a shaded light source.',path('M26 50L36 21H64L74 50ZM50 50V76M33 78H67M27 57L21 63M73 57L79 63M60 50V62'),1]
  ];
  const basics=[
    ['青色织物','Green textile','选已有的绿色布面或木纹。','Reuse a green textile or wood finish.','用一小块颜色呼应自然材质。','Use one small accent to echo natural finishes.','M20 26H80V71H20ZM30 26V71M70 26V71M50 62Q30 42 58 35Q69 52 50 62M47 66L55 45'],
    ['暖色卡片','Warm accent','选已有的暖色纸张或书封。','Reuse a warm book cover or paper.','放在易看到的地方，避免大片强色。','Keep one accent visible rather than covering a whole surface.','M23 23H77V76H23ZM23 64Q51 30 77 64M50 30V39M30 39L38 46M70 39L62 46'],
    ['砂色软垫','Sand fabric','取大地色的安定感。','An earthy palette for a quiet setting.','整理已有米色软装，保持通道畅通。','Group neutral fabrics and keep paths clear.','M20 23Q50 30 80 23Q74 49 80 77Q50 70 20 77Q26 50 20 23ZM34 39L44 46M66 39L56 46M34 61L44 54M66 61L56 54'],
    ['素白收纳','White organiser','借白色和简洁轮廓表现秩序。','White and precise lines suggest order.','将现有浅色盒子按用途归类。','Sort existing pale boxes by use.','M18 38L35 22H82L68 38ZM18 38H68V77H18ZM68 77L82 59V22M35 48H51V55H35Z'],
    ['蓝色纹样','Blue pattern','借水波意象增加留白。','Water motifs and negative space.','选一件现有蓝色物品，周围少放杂物。','Isolate one existing blue object against a clear surface.','M18 34Q34 21 50 34T82 34M18 48Q34 35 50 48T82 48M18 62Q34 49 50 62T82 62']
  ];
  basics.forEach(([a,b,c,d,e,f,g],i)=>all.push([a,b,i,'01234567',c,d,e,f,path(g)]));
  return all.map(([zh,en,phase,places,story,origin,tip,placement,art,fragile,plant],id)=>({
    id,zh,en,phase,rooms:[...places].map(Number),story,origin,tip,placement,art,fragile,plant,object:id<14
  }));
})();
