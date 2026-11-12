/* speedo-place.js ভাগ ৪.১ (লোকাল ক্যাশ তৈরি) পরীক্ষা: node speedo-place-cache-test.js */
const fs=require('fs'),vm=require('vm');
const errs=[],store={};
const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
const lsFull={getItem:ls.getItem,setItem:()=>{throw new Error('QuotaExceeded')},removeItem:()=>{throw new Error('x')}};
let fetches=0;
const ctx={localStorage:ls,navigator:{onLine:true},window:{addEventListener(){},removeEventListener(){}},fetch:()=>{fetches++;return Promise.reject(new Error('no'))},logErr:w=>errs.push(w),console,Date,Math,JSON};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const K='amarKajSpeedoPlaceCache';
const good={ok:true,name:'ধানমন্ডি, ঢাকা',full:'ধানমন্ডি, ঢাকা, বাংলাদেশ',parts:{road:'',area:'ধানমন্ডি',city:'ঢাকা'},country:'বাংলাদেশ'};

/* কী */
chk('key: 3 decimals',run('plCacheKey(23.81049,90.41249)')==='23.810,90.412');
chk('key: nearby points (~10 m) share a key',run('plCacheKey(23.8101,90.4121)')===run('plCacheKey(23.8103,90.4119)'));
chk('key: far points differ',run('plCacheKey(23.81,90.41)')!==run('plCacheKey(23.82,90.41)'));
chk('key: negatives kept, no "-0.000"',run('plCacheKey(-33.8688,151.2093)')==='-33.869,151.209'&&run('plCacheKey(-0.0002,0.0001)')==='0.000,0.000');
chk('key: bad coords -> ""',[[NaN,1],[1,Infinity],[91,0],[0,181],['1',2],[null,null]].every(a=>run('plCacheKey(__v[0],__v[1])',a)===''));

/* ক্লিন */
const e0=run('plCacheClean(null)');
chk('clean: bad input -> empty valid cache',[null,[],'x',5,undefined,{m:[]},{m:'x'}].every(v=>{const r=run('plCacheClean(__v)',v);return r.v===1&&Object.keys(r.m).length===0})&&e0.v===1);
const dirty={v:9,m:{
'23.810,90.412':{n:' ধানমন্ডি ',f:'পুরো',r:['a','b','c'],c:'দেশ',t:100.9,zz:1},
'bad key':{n:'x',t:5},
'1.000,2.000':{n:'',t:5},
'3.000,4.000':{n:'ok',t:'abc'},
'5.000,6.000':{n:'ok',t:0},
'7.000,8.000':[1],
'9.000,10.000':{n:'শুধু নাম',t:7,r:'x'}}};
const cl=run('plCacheClean(__v)',dirty);
chk('clean: keeps good entry, trims, floors t, drops unknown field',cl.m['23.810,90.412']&&cl.m['23.810,90.412'].n==='ধানমন্ডি'&&cl.m['23.810,90.412'].t===100&&!('zz' in cl.m['23.810,90.412']));
chk('clean: drops bad key / empty name / bad t / non-object',Object.keys(cl.m).length===2&&!!cl.m['9.000,10.000']);
chk('clean: missing full -> falls back to name; bad r -> 3 empty strings',cl.m['9.000,10.000'].f==='শুধু নাম'&&cl.m['9.000,10.000'].r.join('|')==='||');
chk('clean: version forced to 1, input not mutated',cl.v===1&&dirty.v===9&&Object.keys(dirty.m).length===7);
const long=run('plCacheClean(__v)',{m:{'1.000,1.000':{n:'x'.repeat(999),f:'y'.repeat(999),r:['z'.repeat(999),'',''],c:'c'.repeat(999),t:1}}}).m['1.000,1.000'];
chk('clean: long strings are cut (200/400/120)',long.n.length===200&&long.f.length===400&&long.r[0].length===120&&long.c.length===120);

/* সীমা */
const many={m:{}};for(let i=0;i<250;i++)many.m[(i/1000+1).toFixed(3)+',1.000']={n:'n'+i,t:1000+i};
const tr=run('plCacheClean(__v)',many);
chk('limit: 250 -> 200, the 50 oldest dropped, newest kept',Object.keys(tr.m).length===200&&!tr.m['1.049,1.000']&&!!tr.m['1.050,1.000']&&!!tr.m['1.249,1.000']);

/* লোড */
chk('load: empty storage -> empty, no write, no error',run('plCacheLoad()').v===1&&!(K in store)&&errs.length===0);
store[K]='{{bad';
chk('load: corrupt JSON -> empty + 1 error logged, no throw',Object.keys(run('plCacheLoad()').m).length===0&&errs.length===1);
delete store[K];errs.length=0;

/* রাখা */
const t0=Date.now();
chk('put: good result saved',run('plCachePut(23.81049,90.41249,__v)',good)===true&&run('plCacheCount()')===1);
const saved=JSON.parse(store[K]).m['23.810,90.412'];
chk('put: stored fields correct (n,f,r,c,t) and nothing else',saved.n===good.name&&saved.f===good.full&&saved.r.join('|')==='|ধানমন্ডি|ঢাকা'&&saved.c==='বাংলাদেশ'&&saved.t>=t0&&Object.keys(saved).sort().join()==='c,f,n,r,t');
chk('put: result has no raw lat/lng stored, only the key',!/"lat"|"lng"/.test(store[K]));
chk('put: nearby point overwrites same key (count stays 1, t fresh)',run('plCachePut(23.8102,90.4122,__v)',{...good,name:'নতুন'})===true&&run('plCacheCount()')===1&&run('plCacheLoad()').m['23.810,90.412'].n==='নতুন');
chk('put: another place adds a second entry',run('plCachePut(22.34,91.83,__v)',{...good,name:'চট্টগ্রাম'})===true&&run('plCacheCount()')===2);
const before=store[K];
chk('put: failed result / bad coords / junk are refused, cache unchanged',
 run('plCachePut(1,1,__v)',{ok:false,why:'net',msg:'x'})===false&&run('plCachePut(NaN,1,__v)',good)===false&&run('plCachePut(1,1,null)')===false&&run('plCachePut(1,1,__v)',{ok:true,name:''})===false&&run('plCachePut(1,1,__v)',{ok:'true',name:'x'})===false&&store[K]===before);
chk('put: result without parts still works',run('plCachePut(5,5,__v)',{ok:true,name:'শুধু নাম'})===true&&run('plCacheLoad()').m['5.000,5.000'].f==='শুধু নাম');

/* সীমা চালু অবস্থায় */
run('plCacheClear()');
for(let i=0;i<205;i++)run('plCachePut(__v,2,__v2)'.replace('__v2','{ok:true,name:"p"}'),10+i/1000);
chk('put x205: stays at 200',run('plCacheCount()')===200);

/* ভরা ফোন */
ctx.localStorage=lsFull;errs.length=0;
chk('storage full: put/save/clear return false, no throw, errors logged',run('plCachePut(1,1,__v)',good)===false&&run('plCacheSave(__v)',{m:{}})===false&&run('plCacheClear()')===false&&errs.length===3);
ctx.localStorage=ls;errs.length=0;

/* মোছা */
chk('clear: empties, returns true, settings cell untouched',(()=>{run('plCfgSet(__v)',{on:true,cn:true});const r=run('plCacheClear()');return r===true&&!(K in store)&&run('plCfgLoad()').cn===true&&run('plCacheCount()')===0})());

/* নিরাপত্তা */
chk('cache part makes no network call',fetches===0);
chk('still exactly one fetch( in code',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1})());
chk('no unexpected errors logged',errs.length===0);
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)
