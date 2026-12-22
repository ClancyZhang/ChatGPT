// One independently encrypted, portable snapshot. Neither passwords nor keys are retained.
const Vault=(()=>{
  const bytes=(n)=>crypto.getRandomValues(new Uint8Array(n));
  function encode(u){
    let s='';
    for(let i=0;i<u.length;i+=16384)s+=String.fromCharCode(...u.subarray(i,i+16384));
    return btoa(s);
  }
  function decode(s){
    // Avoid building an intermediate array of millions of individual characters.
    const raw=atob(s),out=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
    return out;
  }
  async function derive(password,salt){
    if(password.length<10)throw Error('password');
    const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function seal(data,password){
    const salt=bytes(16),iv=bytes(12),key=await derive(password,salt);
    const d=structuredClone(data);
    if(d.family?.plan){
      const f=d.family.plan;
      d.family.plan={mime:f.type,b64:encode(new Uint8Array(await f.arrayBuffer()))};
    }
    const plain=new TextEncoder().encode(JSON.stringify(d));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain);
    return {vault:'atlas-1',time:Date.now(),salt:encode(salt),iv:encode(iv),cipher:encode(new Uint8Array(cipher))};
  }
  function validate(d){
    const check=ok=>{if(!ok)throw Error('format')};
    const range=(n,a,b)=>check(Number.isFinite(n)&&n>=a&&n<=b);
    const int=(n,a,b)=>{check(Number.isInteger(n));range(n,a,b)};
    const str=(v,n)=>check(typeof v==='string'&&v.length<=n);
    const birth=(m,z)=>{
      check(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(m.date));
      range(z,-12,14);if(m.lon!=null)range(m.lon,-180,180);
      check(typeof m.female==='boolean');Dwelling.birth(m.date,z,m.lon);
    };
    str(d.name,60);int(d.focus,0,4);int(d.kind,0,3);
    if(d.chart){
      const c=d.chart;birth(c,c.offset);if(c.midnight!==undefined)int(c.midnight,0,1);int(c.year,1901,2200);int(c.month,1,12);str(c.town,60);
    }
    if(d.home){
      const h=d.home;
      check(/^\d{4}-\d\d-\d\d$/.test(h.date));Tradition.birth(h.date+'T12:00',h.offset);
      range(h.latitude,-90,90);range(h.longitude,-180,180);range(h.facing,0,360);
      range(h.windowAz,0,360);int(h.period,0,9);int(h.room,0,3);
      str(h.siteName,100);check(!/[<>&"']/.test(h.siteName));
      const f=d.family,g=f.geometry;
      check(Array.isArray(f.members)&&Array.isArray(g.marks)&&!g.file&&!g.url);
      range(g.aspect,.001,1000);range(g.north,0,360);range(g.c.x,-.1,1.1);range(g.c.y,-.1,g.aspect+.1);
      for(const m of g.marks){
        int(m.type,0,7);range(m.x,-.1,1.1);range(m.y,-.1,g.aspect+.1);
        if(m.label!=null)str(m.label,24);
        check(/^(legacy|\d+)-\d+$/.test(m.uid));
      }
      for(const m of f.members){str(m.name,100);birth(m,m.zone);int(m.space,0,7)}
    }else check(!d.family);
    const v=d.settings;
    int(v.room,-1,7);check(v.pin===''||/^(legacy|\d+)-\d+$/.test(v.pin));
    for(const r of [v,...Object.values(v.rooms)]){
      if(r.office!==undefined)int(r.office,0,2);int(r.light,0,3);int(r.phase,-1,4);int(r.person,0,d.family?.members.length||0);
      for(const a of ['safe','noPlant','free'])int(r[a],0,1);
      if(r.scene){
        int(r.scene.v,0,1);check(Array.isArray(r.scene.items)&&r.scene.items.length===2);
        for(const item of r.scene.items){
          int(item.item,0,Decor.length-1);check(Array.isArray(item.xy)&&item.xy.length===3);
          for(const pair of item.xy){check(Array.isArray(pair)&&pair.length===2);pair.forEach(n=>range(n,-1,1))}
        }
      }
    }
  }
  async function open(box,password){
    if(box.vault!=='atlas-1'||typeof box.cipher!=='string'||box.cipher.length>44000000)throw Error('format');
    const key=await derive(password,decode(box.salt));
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(box.iv)},key,decode(box.cipher));
    const d=JSON.parse(new TextDecoder().decode(plain),(k,v)=>{
      if(['__proto__','prototype','constructor'].includes(k))throw Error('format');
      return v;
    });
    validate(d);
    if(d.family?.plan){
      const {mime,b64}=d.family.plan;
      if(!['image/png','image/jpeg','image/webp'].includes(mime))throw Error('image');
      d.family.plan=new Blob([decode(b64)],{type:mime});
    }
    return d;
  }
  function backup(box){
    return saveAtlasFile(new Blob([JSON.stringify(box)],{type:'application/json'}),'StarAtlas-'+Date.now()+'.atlas');
  }
  return {open,seal,backup,derive,encode,decode,validate};
})();
