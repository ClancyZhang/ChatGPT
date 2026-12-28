// Real WebCrypto archive round trips with an in-memory record store.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const queues=new Map();
function exclusive(name,action){
  const next=(queues.get(name)||Promise.resolve()).then(action);
  queues.set(name,next.catch(()=>{}));return next;
}
const W23={exclusive,L:z=>z,say(){},get:()=>null,refresh(){},boot(){},hooks:{}};
const journal=new Map(),Album={
  async access(){return structuredClone([...journal.values()])},
  async insertLog(r){assert.ok(!journal.has(r.key));journal.set(r.key,r);return r.key}
};
const profiles=[];
const context=vm.createContext({localStorage:{getItem:()=>null},W23,Album,catalog:[],crypto:require('node:crypto').webcrypto,
  Blob,TextEncoder,TextDecoder,btoa,atob,profileRecords23:async(method,item)=>{
    if(method==='getAll')return structuredClone(profiles);
    assert.equal(method,'add');profiles.push({...item,id:profiles.length+1});
  },
  Inspector:{snapshot:async()=>[32349,'M42'],async mergeSaved(ids){
    await new Promise(resolve=>setImmediate(resolve));
    if(this.fail)throw Error('watchlist commit aborted');
    this.saved=Array.from(ids);
  }}});
for(const file of ['vendor/lunar.js','traditions.js','vault.js','archive23.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),context);
(async()=>{
  const pass='test archive 123',key=1780000000000;
  const image=tail=>new Blob([new Uint8Array(262144),tail],{type:'image/png'});
  const base={key,title:'M42',when:'2026-12-17 22:45',note:'test',photo:image('a')};
  journal.set(key,base);
  context.localStorage.getItem=k=>k==='atlas23.costs'?'{broken':null;
  await assert.rejects(W23.merge({settings:{costs:{lamp:3}},journal:[{...base,key:key+9}],profiles:[],favourites:[]}),/setting:costs/);
  assert.equal(journal.size,1);
  context.localStorage.getItem=()=>null;
  // Export queued just after Save must see the pending settings write.
  const saving=exclusive('settings',async()=>{
    await new Promise(resolve=>setImmediate(resolve));
    context.localStorage.getItem=k=>k==='atlas23.costs'?'{"lamp":42}':null;
  });
  const fresh=await W23.decode(await W23.pack(pass),pass);
  await saving;
  assert.equal(fresh.settings.costs.lamp,42);
  context.localStorage.getItem=()=>null;
  const backup=await W23.pack(pass);
  await assert.rejects(W23.decode(backup,pass+'!'));
  const payload=await W23.decode(backup,pass);
  assert.deepEqual(Array.from(payload.favourites),[32349,'M42']);
  assert.equal(context.Inspector.saved,undefined); // verifying never imports
  context.Inspector.fail=true;
  await assert.rejects(W23.merge({...payload,journal:[]}),/watchlist commit aborted/);
  assert.equal(context.Inspector.saved,undefined);
  context.Inspector.fail=false;
  await W23.merge({...payload,journal:[]});
  assert.deepEqual(context.Inspector.saved,[32349,'M42']);
  journal.set(key,{...base,photo:image('b')});
  journal.set(key+1,{...base,key:key+1,note:'different'});
  // A damaged destination list must block an import before any log is inserted.
  const saved={name:'Test',lat:28,lon:86,zone:5.75,light:1,mask:Array(8).fill(0),ridges:[]};
  W23.sites=strict=>{assert.equal(strict,true);throw Error('damaged sites')};
  await assert.rejects(W23.merge({...payload,settings:{sites:[saved]}}),/damaged sites/);
  assert.equal(journal.size,2);
  queues.clear();
  const incoming={...payload,settings:{sites:[]}};
  assert.deepEqual(await Promise.all([W23.merge(incoming),W23.merge(incoming)]),[1,0]);
  assert.ok(queues.has('archive-import')&&queues.has('settings'));
  assert.equal(await W23.merge(payload),0);
  assert.equal(journal.size,3);
  assert.equal(await journal.get(key).photo.slice(-1).text(),'b');
  assert.equal(await journal.get(key+2).photo.slice(-1).text(),'a');
  const again=await W23.decode(await W23.pack(pass),pass);
  journal.clear();
  assert.equal(await W23.merge(again),3);
  assert.equal(await W23.merge(payload),0);
  assert.equal(await W23.merge({...payload,journal:[{...base,note:'another'}]}),1);
  assert.throws(()=>W23.joinPackage([{name:'StarAtlas-Full-200-1-of-3.atlas'},{name:'StarAtlas-Full-200-3-of-3.atlas'}]));
  // The floor-plan picker accepts up to 20 MiB. Its encoded size exceeds 22 million characters.
  journal.clear();
  const plan=new Blob(['begin',new Uint8Array(20*1024*1024-8),'end'],{type:'image/png'});
  profiles.push({id:7,time:key,name:'test',focus:0,kind:1,
    settings:{room:-1,person:0,pin:'',rooms:{},phase:-1,light:0,safe:0,free:0,noPlant:0},
    home:{room:1,period:9,siteName:'test',latitude:39,longitude:116,offset:8,windowAz:90,facing:180,date:'2026-12-01'},
    family:{members:[],plan,geometry:{aspect:1,north:0,c:{x:.5,y:.5},marks:[]}}});
  const full=await W23.pack(pass),parts=[];
  context.Capacitor={getPlatform:()=>'android'};
  context.confirm=()=>true;
  context.saveAtlasFile=async(blob,name)=>parts.push(Object.assign(blob,{name}));
  await W23.savePackage(full);
  assert.equal(parts.length,2);
  assert.throws(()=>W23.joinPackage([parts[0]]),/parts/);
  assert.throws(()=>W23.joinPackage([parts[0],parts[0]]),/parts/);
  assert.throws(()=>W23.joinPackage([parts[0],{name:'StarAtlas-Full-99-2-of-2.atlas'}]),/parts/);
  const decoded=await W23.decode(W23.joinPackage(parts.reverse()),pass);
  profiles.length=0;
  assert.equal(await W23.merge(decoded),1);
  const restored=profiles[0].family.plan;
  assert.equal(restored.type,plan.type);
  assert.equal(restored.size,plan.size);
  assert.deepEqual(new Uint8Array(await restored.arrayBuffer()),new Uint8Array(await plan.arrayBuffer()));
  console.log('Passed archive collisions, retries, wrong password, split checks and byte-exact 20 MiB plan recovery.');
})().catch(e=>{console.error(e);process.exitCode=1});
