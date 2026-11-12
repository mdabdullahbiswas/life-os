/* speedo-place.js ভাগ ৪.২ (ক্যাশ যাচাই ও মেয়াদ) পরীক্ষা: node speedo-place-lookup-test.js */
const fs=require('fs'),vm=require('vm');
const errs=[],store={};
const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
const nav={onLine:true};
let calls=0,mode='ok',resp=null;
const body=n=>({address:{road:'রোড '+n,suburb:'এলাকা',city:'ঢাকা',country:'বাংলাদেশ'},display_name:'পুরো '+n});
const ctx={localStorage:ls,navigator:nav,window:{addEventListener(){},removeEventListener(){}},
 setTimeout:(f,ms)=>setTimeout(f,ms>=5000?ms:0),clearTimeout,AbortController,
 fetch:(u)=>{calls++;
  if(mode==='net')return Promise.reject(new Error('down'));
  if(mode==='429')return Promise.resolve({status:429,ok:false});
  if(mode==='empty')return Promise.resolve({status:200,ok:true,json:()=>Promise.resolve({error:'Unable to geocode'})});
  return new Promise(r=>setImmediate(()=>r({status:200,ok:true,json:()=>Promise.resolve(resp||body(calls))})))},
 logErr:w=>errs.push(w),console,Date,Math,JSON};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const K='amarKajSpeedoPlaceCache',DAY=86400000;
const reset=()=>{for(const k in store)delete store[k];calls=0;mode='ok';resp=null;nav.onLine=true;vm.runInContext('plBlockUntil=0;plLastAt=0;plPending={};plEmpty={}',ctx)};
const on=()=>run('plCfgSet(__v)',{on:true,cn:true});
const seed=(lat,lng,name,t)=>{const c=JSON.parse(store[K]||'{"v":1,"m":{}}');c.m[run('plCacheKey(__v[0],__v[1])',[lat,lng])]={n:name,f:name+' পুরো',r:['র','এ','শ'],c:'দেশ',t};store[K]=JSON.stringify(c)};

(async()=>{
/* ── plCacheGet ── */
reset();const now=1e12;
seed(23.81,90.41,'তাজা',now-DAY);seed(22.3,91.8,'পুরোনো',now-31*DAY);seed(24.9,91.9,'ভবিষ্যৎ',now+DAY);seed(25.1,89.2,'সীমায়',now-30*DAY);seed(25.2,89.3,'ঘড়ি-সামান্য',now+60000);
let g=run('plCacheGet(__v[0],__v[1],__v[2])',[23.8101,90.4102,now]);
chk('get: fresh entry (nearby point) -> hit, with name/full/parts/country/age',g.hit===true&&g.why===''&&g.name==='তাজা'&&g.full==='তাজা পুরো'&&g.parts.area==='এ'&&g.country==='দেশ'&&g.age===DAY&&g.key==='23.810,90.410');
g=run('plCacheGet(__v[0],__v[1],__v[2])',[22.3,91.8,now]);
chk('get: older than 30 days -> not a hit, why=expired, still carries the old name',g.hit===false&&g.why==='expired'&&g.name==='পুরোনো');
chk('get: exactly 30 days -> still valid',run('plCacheGet(__v[0],__v[1],__v[2])',[25.1,89.2,now]).hit===true);
chk('get: saved time in the future (>5 min) -> expired',run('plCacheGet(__v[0],__v[1],__v[2])',[24.9,91.9,now]).why==='expired');
chk('get: tiny clock skew (1 min ahead) -> still a hit',run('plCacheGet(__v[0],__v[1],__v[2])',[25.2,89.3,now]).hit===true);
g=run('plCacheGet(__v[0],__v[1],__v[2])',[1,1,now]);
chk('get: not cached -> miss with key',g.hit===false&&g.why==='miss'&&g.key==='1.000,1.000');
g=run('plCacheGet(__v[0],__v[1])',[NaN,1]);
chk('get: bad coords -> coord, empty key',g.hit===false&&g.why==='coord'&&g.key==='');
chk('get: now omitted uses the real clock; bad now ignored',run('plCacheGet(__v[0],__v[1])',[1,1]).why==='miss'&&run('plCacheGet(__v[0],__v[1],"x")',[1,1]).why==='miss');
const snap=store[K];run('plCacheGet(__v[0],__v[1],__v[2])',[22.3,91.8,now]);
chk('get never writes',store[K]===snap);
store[K]='{{bad';errs.length=0;
chk('get: corrupt storage -> miss, no throw',run('plCacheGet(__v[0],__v[1])',[1,1]).why==='miss');
errs.length=0;

/* ── plCachePrune ── */
reset();seed(1,1,'a',now-DAY);seed(2,2,'b',now-40*DAY);seed(3,3,'c',now-50*DAY);seed(4,4,'d',now+9*DAY);
chk('prune: removes expired (old and future), keeps fresh, returns the count',run('plCachePrune(__v)',now)===3&&run('plCacheCount()')===1&&!!run('plCacheLoad()').m['1.000,1.000']);
const before=store[K];
chk('prune: nothing to remove -> 0 and no write',run('plCachePrune(__v)',now)===0&&store[K]===before);

/* ── plPlace: প্রথম কল নেটে, পরেরটি ক্যাশে ── */
reset();on();
let r=await run('plPlace(23.8100,90.4100)');
chk('place: miss -> goes to the service once, src=net, saved to cache',r.ok&&r.src==='net'&&r.stale===false&&calls===1&&run('plCacheCount()')===1&&r.name.includes('রোড'));
r=await run('plPlace(23.8100,90.4100)');
chk('place: same spot again -> src=cache, NO new call',r.ok&&r.src==='cache'&&calls===1);
r=await run('plPlace(23.8104,90.4096)');
chk('place: nearby spot (same ~111 m cell) -> cache, same name, no call',r.ok&&r.src==='cache'&&calls===1&&r.key==='23.810,90.410');
nav.onLine=false;
r=await run('plPlace(23.8100,90.4100)');
chk('place: offline but cached -> still answers from cache',r.ok&&r.src==='cache'&&calls===1);
r=await run('plPlace(10,10)');
chk('place: offline and not cached -> why=offline, no call',!r.ok&&r.why==='offline'&&calls===1);
nav.onLine=true;
r=await run('plPlace(23.9,90.5)');
chk('place: a different place -> a new call and 2nd cache entry',r.ok&&r.src==='net'&&calls===2&&run('plCacheCount()')===2);
chk('place result has all fields',['ok','src','stale','name','full','parts','country','key','why','msg'].every(k=>k in r));

/* গেট */
reset();
r=await run('plPlace(5,5)');
chk('place: switch off -> why=off, no call',!r.ok&&r.why==='off'&&calls===0);
seed(5,5,'আছে',Date.now());run('plCfgSet(__v)',{on:true});
r=await run('plPlace(5,5)');
chk('place: switch on but no consent -> why=consent, even though cached',!r.ok&&r.why==='consent'&&calls===0);
on();run('plCfgSet(__v)',{on:false});
r=await run('plPlace(5,5)');
chk('place: user turned it off -> cached name is not shown either (why=off)',!r.ok&&r.why==='off');
on();run('plRevoke()');
r=await run('plPlace(5,5)');
chk('place: consent revoked -> nothing (why=off)',!r.ok&&r.why==='off'&&calls===0);
r=await run('plPlace(NaN,1)');
chk('place: bad coords -> coord',!r.ok&&r.why==='coord');

/* মেয়াদোত্তীর্ণ */
reset();on();seed(6,6,'পুরোনো নাম',Date.now()-40*DAY);
r=await run('plPlace(6,6)');
chk('place: expired entry + internet -> fresh name fetched (src=net, not stale), cache replaced',r.ok&&r.src==='net'&&r.stale===false&&calls===1&&run('plCacheLoad()').m['6.000,6.000'].n!=='পুরোনো নাম');
reset();on();seed(6,6,'পুরোনো নাম',Date.now()-40*DAY);nav.onLine=false;
r=await run('plPlace(6,6)');
chk('place: expired + offline -> old name returned, stale=true, no call',r.ok&&r.src==='cache'&&r.stale===true&&r.name==='পুরোনো নাম'&&calls===0);
nav.onLine=true;mode='net';reset();on();seed(6,6,'পুরোনো নাম',Date.now()-40*DAY);mode='net';
r=await run('plPlace(6,6)');
chk('place: expired + network error -> stale old name',r.ok&&r.stale===true&&r.name==='পুরোনো নাম');
reset();on();seed(6,6,'পুরোনো নাম',Date.now()-40*DAY);mode='429';
r=await run('plPlace(6,6)');
chk('place: expired + service busy (429) -> stale old name',r.ok&&r.stale===true);
reset();on();mode='net';
r=await run('plPlace(7,7)');
chk('place: miss + network error -> the failure (why=net), nothing cached',!r.ok&&r.why==='net'&&run('plCacheCount()')===0);

/* একসঙ্গে ডাক */
reset();on();
const rs=await Promise.all([run('plPlace(8,8)'),run('plPlace(8.0002,8.0003)'),run('plPlace(8,8)')]);
chk('place: 3 simultaneous calls for one cell -> 1 request, all get the same name',calls===1&&rs.every(x=>x.ok&&x.name===rs[0].name));
chk('place: pending table is cleaned up afterwards',Object.keys(vm.runInContext('plPending',ctx)).length===0);

/* খালি */
reset();on();mode='empty';
r=await run('plPlace(0.1,0.1)');
chk('place: service says no name (sea) -> why=empty',!r.ok&&r.why==='empty'&&calls===1);
r=await run('plPlace(0.1002,0.1)');
chk('place: same cell again within 10 min -> why=empty, no new call',!r.ok&&r.why==='empty'&&calls===1);
chk('place: empty is not written to the phone',!(K in store)||run('plCacheCount()')===0);
vm.runInContext('plEmpty["0.100,0.100"]=Date.now()-11*60000',ctx);
r=await run('plPlace(0.1,0.1)');
chk('place: after 10 min it tries again',calls===2);
mode='ok';vm.runInContext('plEmpty={}',ctx);
r=await run('plPlace(0.1,0.1)');
chk('place: later success clears the empty memory and caches',r.ok&&r.src==='net'&&run('plCacheCount()')===1);

/* জায়গা ভরা */
reset();on();
const real=ctx.localStorage;
ctx.localStorage={getItem:real.getItem,setItem:(k,v)=>{if(k===K)throw new Error('Quota');real.setItem(k,v)},removeItem:real.removeItem};
errs.length=0;
r=await run('plPlace(9,9)');
chk('place: cache write fails -> name still returned, error logged, no throw',r.ok&&r.src==='net'&&errs.length>=1);
ctx.localStorage=real;

/* নিরাপত্তা */
chk('still exactly one fetch( in code',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1})());
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)
})();
