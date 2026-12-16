// Geometry boundary tests use independent source-pixel / CSS cover equations.
// No real camera, photo, browser permission or network is used.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({console,document:{getElementById(){return null}},tr:(zh,en)=>en});
for(const name of ['vendor/astronomy.browser.min.js','vendor/catalog.js','pointing.js','sky.js'])
  vm.runInContext(fs.readFileSync(__dirname+'/'+name,'utf8'),context,{filename:name});
const run=code=>vm.runInContext(code,context),P=run('Pointing');
const close=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
let cases=0;
for(const [w,h,vw,vh] of [[390,750,1920,1080],[844,390,1080,1920],[412,915,1920,1080],
  [750,390,1920,1080],[400,800,600,800],[819,1023,640,480],[360,780,3840,2160]]){
  for(const screen of [0,90,180,270]){
    const fov=68,g=P.coverGeometry(w,h,fov,vw,vh),basis=P.pose(355,140,12,screen);
    assert.ok(g&&g.width<=640&&g.height<=640);
    assert.ok(g.sx>=-1e-8&&g.sy>=-1e-8&&g.sx+g.sw<=vw+1e-8&&g.sy+g.sh<=vh+1e-8);
    close(g.width/g.sw,g.height/g.sh);
    // Known camera ray, independently transformed into the world basis.
    const cx=.11,cy=-.17,length=Math.hypot(cx,cy,1);
    const world=basis.forward.map((a,i)=>(a+cx*basis.right[i]+cy*basis.up[i])/length);
    const nativeF=Math.max(vw,vh)/(2*Math.tan(fov*Math.PI/360));
    const sourceX=vw/2+cx*nativeF,sourceY=vh/2-cy*nativeF;
    const capturedX=(sourceX-g.sx)*g.width/g.sw-g.width/2;
    const capturedY=(sourceY-g.sy)*g.height/g.sh-g.height/2;
    const css=P.project(basis,world,P.focal(w,h,fov,vw,vh));
    close(capturedX,css.x*g.displayScale);close(capturedY,css.y*g.displayScale);
    close(g.focal,P.focal(w,h,fov,vw,vh)*g.displayScale);
    cases++;
  }
}
for(const args of [[0,10,68,20,20],[100,100,0,100,100],[100,100,180,100,100],
  [100,100,68,0,100],[100,100,68,100,NaN],[100,100,68,100,100,4096]])
  assert.equal(P.coverGeometry(...args),null);
close(P.frameDistance(P.pose(0,90,0),P.pose(0,90,0)),0);
close(P.frameDistance(P.pose(0,90,0),P.pose(0,90,0,90)),90);
close(P.frameDistance(P.pose(359,90,0),P.pose(1,90,0)),2);
close(P.frameDistance(P.pose(359,180,0),P.pose(1,180,0)),2);
assert.equal(P.frameDistance({},P.pose(0,90,0)),Infinity);
const malformed=P.pose(0,90,0);
malformed.up=[Math.sin(.03),0,Math.cos(.03)];
assert.equal(P.frameDistance(malformed,malformed),Infinity,'Unit-length but skewed axes are invalid.');
const mirrored=P.pose(0,90,0);mirrored.right=mirrored.right.map(x=>-x);
assert.equal(P.frameDistance(mirrored,mirrored),Infinity,'Opposite handedness must fail closed.');

const snapshot=run(`skyAt(new Date('2026-12-15T14:00:00Z'),new A.Observer(39.9042,116.4074,0))`);
context.capturedSky=snapshot;
const first=run('SkyImageCatalog(capturedSky)');
assert.ok(first.length>100);
assert.ok(first.every(star=>typeof star.id==='number'&&star.mag<=5.5&&star.v[2]>=Math.sin(8*Math.PI/180)));
for(const star of first)close(Math.hypot(...star.v),1);
run(`skyAt(new Date('2027-06-15T00:00:00Z'),new A.Observer(-33.9,151.2,0))`);
const repeated=run('SkyImageCatalog(capturedSky)');
assert.equal(JSON.stringify(repeated),JSON.stringify(first),'Old snapshot must not follow mutated catalog altitude/azimuth.');
first[0].v[0]=123;
assert.notEqual(run('SkyImageCatalog(capturedSky)[0].v[0]'),123,'Returned vectors must be independent.');
assert.equal(run('SkyImageCatalog({matrix:[[NaN,0,0],[0,1,0],[0,0,1]]}).length'),0);
assert.equal(run('SkyImageCatalog(null).length'),0);
assert.equal(run('SkyImageCatalog(capturedSky,{minAltitude:91}).length'),0);
console.log(`Passed ${cases} portrait/landscape/screen cover mappings, full-pose distance and immutable fixed-star snapshot tests.`);
