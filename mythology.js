// Original pen outlines. Each emblem follows a J2000 anchor and the local
// celestial north tangent. The four symbols represent regions, not boundaries.
const MythArt=(()=>{
  const west=[
    ['猎户','Orion',84,-3,29,'M-8 -22a8 9 0 1 0 16 0a8 9 0 1 0 -16 0 M-8 -26L-1 -36L9 -26L1 -23L-2 -14 M-9 -15L-21 -23L-24 -37L-18 -38L-14 -29L-6 -20 M-21 -38L-31 -49L-37 -44L-25 -35 M-9 -14L8 -13L18 -7L31 -13L31 -8L19 1L11 -3L8 10L17 22L12 39L20 43L7 43L9 24L-1 14L-15 23L-21 39L-30 41L-21 19L-9 8Z M-10 4L9 0M-9 9L9 5M28 -30Q49 -12 30 15L28 -30L24 -3M22 -11L46 -12M39 -17L46 -12L39 -8'],
    ['天鹅','Cygnus',305,40,26,'M-5 11Q-24 12 -46 -15L-35 -10L-42 -23L-27 -14L-31 -28Q-12 -22 -4 -3C-3 -12 6 -28 0 -34Q-5 -38 -10 -33L-17 -32L-10 -37C0 -47 15 -38 7 -15L5 -3Q21 -27 35 -25L29 -15L44 -21L37 -10L48 -13Q30 11 8 11L13 25L1 21L-10 28Z M-3 6L-25 -11M4 7L28 -10M-11 4L-29 -6M11 4L33 -6M0 5L1 21'],
    ['狮子','Leo',161,16,28,'M-23 -24Q-36 -29 -36 -17L-45 -6L-40 -1L-30 -3L-31 10L-26 26L-35 30L-21 31L-14 11Q2 6 13 12L29 28L21 31L35 31L31 13Q26 -2 17 -9L-7 -12Q-11 -23 -23 -24Z M-32 -17L-34 -24L-24 -20L-18 -25L-14 -16L-9 -11L-15 -6L-12 4L-21 1L-26 11L-29 -4M-36 -12L-32 -12 M24 -4C49 -6 28 -39 43 -26L47 -32L41 -37L35 -30'],
    ['飞马','Pegasus',345,22,25,'M-28 -6L-44 -1L-46 -6L-34 -20L-33 -29L-26 -24Q-16 -27 -10 -10L17 -8Q29 -8 27 7L38 21L33 25L14 11L-8 11L-28 28L-34 26L-20 7L-25 3Z M-14 -3Q-3 -32 34 -41L26 -30L42 -31L31 -21L41 -21Q33 -7 9 1Z M-6 -5L21 -27M3 -4L28 -17M24 -5Q43 -4 46 11L31 2M-33 -15L-30 -14'],
    ['天蝎','Scorpius',254,-31,25,'M-17 -6Q-31 11 -6 24C30 45 51 2 28 -13Q17 -21 13 -11L16 -3L24 -12Q39 15 9 18Q-4 18 -4 -5Z M-16 -4L-31 -17L-29 -29L-39 -36L-38 -24L-48 -29Q-50 -13 -35 -12L-22 3M-6 -5L-4 -20Q9 -24 1 -40L-5 -31L-13 -39L-10 -23L-12 -8M-18 4L-36 3L-42 8M-16 11L-33 13L-38 20M-10 17L-24 25L-25 31M-4 9L5 0L10 5M-20 7L-4 2M-17 16L1 13M-5 24L7 17M11 30L13 17M29 24L20 14M37 8L26 5']
  ];
  const east=[
    ['青龙','Azure Dragon',247,-26,34,'M-29 -12L-48 -14L-45 -4L-31 -1L-16 -8L-21 -22L-7 -35L-21 -29L-24 -42L-29 -24L-42 -30L-34 -18L-39 -15M-32 -15L-27 -13L-25 -16M-44 -4Q-54 8 -34 13M-18 -15C8 -38 46 -3 16 11C-17 25 16 42 43 14Q32 38 6 35C-22 32 -20 12 4 1Q24 -6 -5 -11L-23 -6M-17 -17L-9 -27L-5 -22L5 -30L9 -21L19 -24L19 -16L31 -14L26 -8L35 -2L26 1M-8 -9L-18 4L-30 5L-24 9L-30 15M4 9L-4 17L-3 26M19 -9L12 -3M20 3L13 2M5 27L9 35'],
    ['白虎','White Tiger',62,20,34,'M-31 -14L-42 -26L-43 -17L-39 -10L-48 0L-43 7L-33 6L-26 2L-38 19L-47 22L-45 27L-29 25L-12 10L11 9L19 19L35 25L42 22L29 16L25 2Q19 -18 -13 -13L-21 -20L-19 -29Z M19 -7C32 -26 46 -5 44 -29C53 -7 39 -12 26 -2M-38 -6L-33 -4L-31 -6M-27 -13L-25 -4L-22 -13M-17 -15L-12 -4L-10 -11M-6 -13L0 1L3 -12M9 -10L12 1L17 -8M-29 18L-34 14M26 19L32 18M-34 1L-46 0M-34 3L-47 6'],
    ['朱雀','Vermilion Bird',144,-8,34,'M-8 -12Q-11 -26 2 -25L13 -19L2 -19L5 -10Q22 -31 43 -32L35 -21L48 -23L29 -6L42 -9Q23 7 8 4C33 20 24 36 38 40Q12 34 6 16Q16 40 -2 49Q6 30 -5 17Q-11 40 -36 37Q-20 27 -11 4Q-28 2 -42 -12L-29 -7L-46 -27L-30 -21L-39 -35Q-14 -26 -8 -12 M-5 -24Q-16 -36 -3 -42L-2 -28L8 -38L4 -25M3 -3L30 -20M11 -1L27 -10M-8 -5L-27 -21M-13 -2L-31 -13M0 3L0 15'],
    ['玄武','Tortoise & Serpent',317,-12,32,'M-34 11Q-32 -28 -4 -23Q22 -23 27 6L37 0Q47 -5 48 5L36 11L29 20L-26 21Z M-34 11Q-2 3 27 6M-23 18L-30 29L-18 28L-12 21M15 20L23 30L31 28L25 18M-13 -12L0 -15L10 -6L5 5L-11 6L-17 -3Z M-13 -12L-16 -21M0 -15L4 -21M10 -6L19 -12M-17 -3L-30 -5M-28 15C-63 8 -38 -32 -20 -32C14 -35 12 -2 34 -21Q46 -27 37 -36L25 -36L32 -29C25 -17 8 -43 -14 -38Q-48 -39 -46 -5Q-45 12 -31 18']
  ];
  for(const [list,color] of [[west,'#91cbff'],[east,'#efca82']]){
    for(const item of list){
      const [,,ra,dec]=item;
      item.center=unit(ra,dec);item.north=unit(ra,dec+1);item.color=color;
    }
  }
  function paint(c,project,X,Y){
    if(typeof Path2D==='undefined')return;
    for(const item of dual?[...west,...east]:eastern?east:west){
      const p=project(item.center),n=project(item.north);
      if(!p||!n||horizontal(sky.matrix,item.center).alt<0)continue;
      const size=Math.min(Math.hypot(n.x-p.x,n.y-p.y)*item[4],Math.min(X,Y)*1.35);
      if(size<12||Math.abs(p.x)>X+size||Math.abs(p.y)>Y+size)continue;
      const scale=size/100;
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(n.y-p.y,n.x-p.x)+Math.PI/2);c.scale(scale,scale);
      c.lineJoin=c.lineCap='round';c.lineWidth=1.35/scale;
      c.strokeStyle=item.color+(dual?'72':'ad');c.fillStyle=item.color+'17';
      item.path??=new Path2D(item[5]);c.fill(item.path);c.stroke(item.path);c.restore();
      if($('labels').checked){
        c.save();c.fillStyle=item.color;c.textAlign='center';c.font='12px serif';
        c.fillText('✦ '+tr(item[0],item[1]),p.x,p.y+size*.51);c.restore();
      }
    }
  }
  return {paint};
})();
