// Offline tests use only Node's standard library. Run with Node 18+.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=file=>fs.readFileSync(__dirname+'/'+file);
const html=String(read('index.html'));
const download=String(read('dist/StarAtlas.html'));
const standalone=require('./standalone.cjs')(download);
const packed=Buffer.from(download.match(/id="payload">([^<]+)/)[1],'base64');
assert.equal(packed[9],255,'Standalone gzip header must be platform-neutral');
const manifest=JSON.parse(read('manifest.webmanifest'));
const scope='https://example.github.io/ChatGPT/';
const {spawnSync}=require('node:child_process');
for(let attempt=0;attempt<2;attempt++){
  const built=spawnSync('python3',['build.py','--pages'],{cwd:__dirname,encoding:'utf8'});
  assert.equal(built.status,0,built.stderr||built.stdout);
}
assert.deepEqual(read('_site/index.html'),read('index.html'));
assert.equal(new URL(manifest.start_url,scope).href,scope);
assert.equal(new URL(manifest.scope,scope).href,scope);
assert.equal(manifest.display,'standalone');
for(const item of manifest.icons){
  const bytes=read(item.src);
  assert.equal(bytes.toString('ascii',1,4),'PNG');
  assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),item.sizes);
}
assert.ok(html.includes('download="StarAtlas.html"'));
assert.doesNotMatch(standalone,/serviceWorker|<script src=|rel="manifest"|id="appDialog"|id="appBtn"/);
assert.ok(standalone.includes('MIT License')&&standalone.includes(String(read('planner.js'))));
const db=new Map(),handlers={};
const caches={
  keys:async()=>[...db.keys()], delete:async key=>db.delete(key),
  async open(key){
    if(!db.has(key))db.set(key,new Map());
    const map=db.get(key);
    return {
      async addAll(requests){
        const files=requests.map(r=>[r.url,read(r.url.slice(scope.length))]);
        for(const [url,data] of files)map.set(url,data);
      },
      match:async key=>map.get(key),
      keys:async()=>Array.from(map.keys(),url=>({url}))
    };
  }
};
const self={registration:{scope},clients:{async claim(){}},addEventListener:(key,fn)=>handlers[key]=fn};
const env=vm.createContext({self,URL,Request,caches,fetch(){throw Error('Simulated network unavailable')}});
const source=String(read('sw.js'));
vm.runInContext(source,env);
// A new HTML download must never share the previous worker cache key.
const {createHash}=require('node:crypto');
const workerFiles=vm.runInContext('FILES',env);
assert.equal(new Set(workerFiles).size,workerFiles.length,'Duplicate offline asset');
assert.ok(workerFiles.includes('dist/StarAtlas.html'));
const template=source.replace(/const REVISION = '[^']+';/,"const REVISION = 'dev';");
const digest=createHash('sha256').update(template);
for(const file of workerFiles)digest.update(createHash('sha256').update(read(file)).digest());
assert.equal(vm.runInContext('REVISION',env),digest.digest('hex').slice(0,16),
  'Stale cache revision. Run python3 build.py dist/StarAtlas.html');

function run(type,data={}){
  let task;
  const capture=p=>task=p;
  handlers[type]({...data,waitUntil:capture,respondWith:capture});
  return task;
}
const fetchPath=path=>run('fetch',{request:new Request(new URL(path,scope))});
(async()=>{
  const old='star-atlas:'+scope+':old',other='star-atlas:https://example.github.io/Other/:old';
  await caches.open(old);await caches.open(other);
  await run('install');await run('activate');
  assert.ok(db.has(other)&&!db.has(old));
  assert.equal(String(await fetchPath('./?start=home')),html);
  for(const [,file] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(file.startsWith('https:')) continue;
    assert.deepEqual(await fetchPath(file),read(file.split('?')[0]));
  }
  assert.equal(String(await fetchPath('dist/StarAtlas.html')),download);
  for(const url of ['https://example.org/photo.jpg','/Other/','unknown.html'])assert.equal(fetchPath(url),undefined);
  let ready;
  await run('message',{data:'check',ports:[{postMessage:ok=>ready=ok}]});
  assert.equal(ready,true);
  const priorFetch=handlers.fetch;
  const broken=source.replace(/const REVISION = '[^']+';/,"const REVISION = 'broken';").replace("'app.js'","'missing.js'");
  vm.runInNewContext(broken,{self,URL,Request,caches});
  await assert.rejects(run('install'),/ENOENT/);
  handlers.fetch=priorFetch;
  assert.equal(String(await fetchPath('./')),html);
  console.log('Passed manifest, icons, offline launch, local assets, scope isolation and interrupted update tests.');
})().catch(e=>{console.error(e);process.exitCode=1});
