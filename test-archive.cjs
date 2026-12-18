// Real WebCrypto archive round trips with an in-memory record store.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const W23={get:()=>null,refresh(){},boot(){},hooks:{}};
const journal=new Map(),Album={
  async access(){return structuredClone([...journal.values()])},
  async insertLog(r){assert.ok(!journal.has(r.key));journal.set(r.key,r);return r.key}
};
const context=vm.createContext({W23,Album,crypto:require('node:crypto').webcrypto,
  Blob,TextEncoder,TextDecoder,btoa,atob,profileRecords23:async()=>[],
  Inspector:{entries:()=>[],mergeSaved(){}}});
for(const file of ['vault.js','archive23.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),context);
(async()=>{
  const pass='test archive 123',key=1780000000000;
  const image=tail=>new Blob([new Uint8Array(262144),tail],{type:'image/png'});
  const base={key,title:'M42',when:'2026-12-17 22:45',note:'test',photo:image('a')};
  journal.set(key,base);
  const backup=await W23.pack(pass);
  await assert.rejects(W23.decode(backup,pass+'!'));
  const payload=await W23.decode(backup,pass);
  journal.set(key,{...base,photo:image('b')});
  journal.set(key+1,{...base,key:key+1,note:'different'});
  assert.equal(await W23.merge(payload),1);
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
  console.log('Passed archive collision, photo content, retry, re-export, wrong password and missing part checks.');
})().catch(e=>{console.error(e);process.exitCode=1});
