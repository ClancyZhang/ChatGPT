'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const watchlistDB=require('./tests/watchlist-db.cjs');
const source=fs.readFileSync(__dirname+'/inspector.js','utf8');
const key='star-atlas.watch.v2';
function profile(raw){
  const db=new Map([['atlas.favourites','["32349"]'],['star-atlas.watch.v1','[32349]']]);
  if(raw!==undefined)db.set(key,raw);
  const factory=watchlistDB();
  function tab(en=false,idb=factory){
    const controls={},listeners={},docEvents={};
    const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
    const el=()=>({setAttribute(k,v){this[k]=v},addEventListener(){}});
    const $=id=>controls[id]??=el();
    const button={...el(),dataset:{act:'favourite:M42'}};
    const window={addEventListener:(name,fn)=>listeners[name]=fn};
    const document={addEventListener:(name,fn)=>docEvents[name]=fn,querySelectorAll:()=>[button]};
    const load=Function('localStorage','window','document','$','mapObject','tr','selected','indexedDB','BroadcastChannel','confirm',source+'\nreturn Inspector');
    const api=load(storage,window,document,$,id=>({id}),(zh,eng)=>en?eng:zh,'M42',idb,undefined,()=>false);
    return {api,controls,button,listeners,docEvents};
  }
  return {db,tab,factory};
}
async function main(){
  const {tab,db,factory}=profile(),a=tab(),b=tab(true);
  const check=async(...ids)=>assert.deepEqual(await a.api.snapshot(),ids);
  await Promise.all([a.api.ready,b.api.ready]);
  assert.equal(a.api.entries().length,1);
  await a.controls.quickSave.onclick();
  await b.api.toggle('M31');await a.api.mergeSaved(['M16','M42']);
  await check(32349,'M42','M31','M16');
  await b.listeners.storage({key:'star-atlas.watch.v3.signal'});
  assert.equal(b.controls.quickSave['aria-pressed'],'true');assert.equal(b.button.textContent,'★');
  await a.api.toggle('M42');await b.api.toggle('M1');await check(32349,'M31','M16','M1');
  await b.listeners.pageshow();
  assert.equal(b.button.textContent,'☆');
  factory.quota=true;
  try{
    assert.equal(await b.controls.quickSave.onclick(),false);
    assert.match(b.controls.quickSave.textContent,/Session only/);
    await assert.rejects(b.api.mergeSaved(['M8']),{name:'QuotaExceededError'});
    assert.equal(b.api.has('M8'),false);
  }finally{factory.quota=false}
  await a.api.toggle('M16');await b.api.refresh();
  assert.ok(b.api.has('M42')&&!b.api.has('M16'));
  await b.api.mergeSaved(['M16']);await check(32349,'M31','M1','M42','M16');
  assert.doesNotMatch(b.controls.quickSave.textContent,/Session only/);
  assert.equal(db.has(key),false);
  const empty=profile('[]').tab();assert.deepEqual(await empty.api.snapshot(),[]);
  await empty.api.toggle('M42');await empty.api.toggle('M42');
  assert.deepEqual(await empty.api.snapshot(),[]);
  for(const raw of ['{broken','{}','[null]']){
    const p=profile(raw),t=p.tab();
    assert.equal(await t.controls.quickSave.onclick(),false);
    assert.equal(p.db.get(key),raw);assert.match(t.controls.quickSave.textContent,/仅本次/);
    await assert.rejects(t.api.mergeSaved(['M31']));await assert.rejects(t.api.snapshot());
  }
  const denied=profile('["M31"]').tab(true,null);
  assert.equal(await denied.api.ready,false);assert.equal(await denied.api.toggle('M42'),false);
  assert.ok(denied.api.has('M31')&&denied.api.has('M42'));
  const same=profile('[]'),x=same.tab(),y=same.tab();
  await Promise.all([x.api.ready,y.api.ready]);
  await Promise.all([x.api.toggle('M42'),y.api.toggle('M42')]);
  assert.deepEqual(await x.api.snapshot(),['M42']);
  await Promise.all([x.api.toggle('M42'),y.api.toggle('M42')]);
  assert.deepEqual(await x.api.snapshot(),[]);
  // A suspended page can catch up without receiving a notification.
  await y.api.toggle('M31');assert.ok(!x.api.has('M31'));
  await x.listeners.focus();
  assert.ok(x.api.has('M31'));
  same.db.set(key,'["M77"]');
  const mixed=same.tab();assert.ok(await mixed.api.ready);
  assert.ok(mixed.api.has('M31')&&mixed.api.has('M77'));
  assert.ok(await mixed.api.toggle('M77'));
  same.db.set(key,'["M77","M81"]');
  assert.deepEqual(await x.api.snapshot(),['M31','M81']);
  const group=profile('["32349",32349]'),left=group.tab(),right=group.tab(true);
  const writer=(t,k)=>Array.from({length:100},(_,i)=>t.api.toggle(k+i));
  await Promise.all([left.api.ready,right.api.ready]);
  const result=await Promise.all([...writer(left,'A'),...writer(right,'B')]);
  assert.ok(result.every(Boolean));
  const expected=[32349,...['A','B'].flatMap(k=>Array.from({length:100},(_,i)=>k+i))];
  assert.deepEqual(new Set(await group.tab().api.snapshot()),new Set(expected));
  await Promise.all([left.api.toggle('A0'),right.api.mergeSaved(['M42','M42'])]);
  assert.deepEqual(new Set(await group.tab().api.snapshot()),new Set([...expected.slice(0,1),...expected.slice(2),'M42']));
  group.factory.abortCommit=true;
  assert.equal(await left.api.toggle('M1'),false);
  await assert.rejects(right.api.mergeSaved(['M2']));
  group.factory.abortCommit=false;
  const disk=await group.tab().api.snapshot();
  assert.ok(!disk.includes('M1')&&!disk.includes('M2'));
  assert.ok((await left.api.snapshot()).includes('M1'));
  await left.api.mergeSaved(['M2']);
  const retry=await group.tab().api.snapshot();
  assert.ok(retry.includes('M1')&&retry.includes('M2'));
  assert.equal(group.db.get(key),'["32349",32349]');
  console.log('Passed concurrent favourites, imports, migration, IDs, UI refresh, commit abort, quota, retry and damaged storage.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
