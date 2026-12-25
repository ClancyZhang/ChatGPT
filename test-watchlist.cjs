// Two simulated windows share storage, but each has its own Inspector and controls.
const source=require('node:fs').readFileSync(__dirname+'/inspector.js','utf8');
const key='star-atlas.watch.v2',db=new Map([['atlas.favourites','["32349"]'],['star-atlas.watch.v1','[32349]']]);
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const check=(...ids)=>assert(db.get(key)===JSON.stringify(ids),'Unexpected saved list '+db.get(key));
function tab(english=false){
  const controls={},listeners={};
  const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
  const element=()=>({setAttribute(k,v){this[k]=v},addEventListener(){}});
  const target=id=>controls[id]??=element();
  const button={...element(),dataset:{act:'favourite:M42'}};
  const window={addEventListener:(name,fn)=>listeners[name]=fn};
  const document={...element(),querySelectorAll:()=>[button]};
  const resolve=id=>[32349,'M42','M31','M16','M1'].includes(id)?{id,name:String(id)}:null;
  const load=Function('localStorage','window','document','$','mapObject','tr','selected',source+'\nreturn Inspector');
  const api=load(storage,window,document,target,resolve,(zh,en)=>english?en:zh,'M42');
  const notify=()=>listeners.storage({key,storageArea:storage,newValue:'[]'});
  return {api,controls,button,storage,notify};
}
const a=tab(),b=tab(true);
assert(a.api.entries().length===1,'Legacy id deduplication');
a.controls.quickSave.onclick();
check(32349,'M42');
// The second tab has not yet received the first storage event.
b.api.toggle('M31');check(32349,'M42','M31');
a.api.mergeSaved(['M16','M42']);check(32349,'M42','M31','M16');
b.notify();
assert(b.controls.quickSave['aria-pressed']==='true'&&b.button.textContent==='★','Sync after remote add');
a.api.toggle('M42');b.api.toggle('M1');check(32349,'M31','M16','M1');
b.notify();
assert(b.controls.quickSave['aria-pressed']==='false'&&b.button.textContent==='☆','Sync after remote removal');
const write=b.storage.setItem;
b.storage.setItem=()=>{throw Error('quota')};
b.controls.quickSave.onclick();
assert(b.controls.quickSave.textContent.includes('Session only'),'Warn about unsaved changes');
a.api.toggle('M16');b.notify();
assert(b.api.has('M42')&&!b.api.has('M16'),'Keep pending edits across events');
let failed=false;
try{b.api.mergeSaved(['M16'])}catch{failed=true}
assert(failed&&!b.api.has('M16'),'Failed import must remain retryable');
b.storage.setItem=write;
b.api.mergeSaved(['M16']);check(32349,'M31','M1','M42','M16');
assert(!b.controls.quickSave.textContent.includes('Session only'),'Saved after retry');
db.set(key,'[]');
assert(a.api.entries().length===0,'Backup must see a cleared list without reviving legacy data');
db.set(key,'{broken');
a.controls.quickSave.onclick();
assert(db.get(key)==='{broken'&&a.controls.quickSave.textContent.includes('仅本次'),'Never overwrite a corrupt list');
console.log('Passed stale tabs, storage events, quota, import retry, legacy ids and malformed favourites.');
