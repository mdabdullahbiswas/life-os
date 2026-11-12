const fs=require('fs'),vm=require('vm');
const errs=[];
const store={};
const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
const lsFull={getItem:ls.getItem,setItem:()=>{throw new Error('QuotaExceeded')}};
const nav={onLine:true};
const lis={online:[],offline:[]};
const win={
 addEventListener(n,f){lis[n].push(f)},
 removeEventListener(n,f){lis[n]=lis[n].filter(x=>x!==f)}};
const ctx={localStorage:ls,navigator:nav,window:win,logErr:w=>errs.push(w),console,Date,Math,JSON};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};

/* ── সেটিং ── */
const d=run('plCfgClean(null)');
chk('default: off, no consent, u=1',d.on===false&&d.cn===false&&d.u===1);
chk('clean: array/string/number input -> defaults',[[],'x',5,undefined].every(v=>{const r=run('plCfgClean(__v)',v);return r.on===false&&r.cn===false&&r.u===1}));
chk('clean: only real true is kept ("true", 1 are not)',(()=>{const r=run('plCfgClean(__v)',{on:'true',cn:1});return r.on===false&&r.cn===false})());
chk('clean: unknown keys dropped, valid kept',(()=>{const r=run('plCfgClean(__v)',{on:true,cn:true,u:55.9,zz:1});return r.on===true&&r.cn===true&&r.u===55&&!('zz' in r)})());
chk('clean: bad u (0, -3, NaN, text) -> 1',[0,-3,NaN,'abc'].every(u=>run('plCfgClean(__v)',{u}).u===1));
const inp={on:true,u:9};run('plCfgClean(__v)',inp);
chk('clean does not mutate input',inp.on===true&&inp.u===9&&Object.keys(inp).length===2);
chk('load with empty storage -> defaults, no write',run('plCfgLoad()').on===false&&!('amarKajSpeedoPlace' in store));
store.amarKajSpeedoPlace='{{not json';
chk('load with corrupt JSON -> defaults, error logged, no throw',run('plCfgLoad()').on===false&&errs.length===1);
delete store.amarKajSpeedoPlace;errs.length=0;

const t0=Date.now();
const s1=run('plCfgSet(__v)',{on:true});
chk('set on=true writes whole cell with fresh u',s1.on===true&&s1.cn===false&&s1.u>=t0&&JSON.parse(store.amarKajSpeedoPlace).on===true);
const s2=run('plCfgSet(__v)',{cn:true,on:'yes',zz:1});
chk('set ignores non-boolean on and unknown keys, keeps earlier on, adds cn',s2.on===true&&s2.cn===true&&!('zz' in JSON.parse(store.amarKajSpeedoPlace)));
const s3=run('plCfgSet(__v)',{on:false});
chk('set on=false keeps cn (consent is part 2 business)',s3.on===false&&s3.cn===true);
chk('set with bad patch (null/array/string) changes nothing but u',[null,[],'x'].every(p=>{const r=run('plCfgSet(__v)',p);return r.on===false&&r.cn===true}));
ctx.localStorage=lsFull;
const before=store.amarKajSpeedoPlace;
const sf=run('plCfgSet(__v)',{on:true});
chk('storage full: no throw, returns new value, stored value unchanged, error logged',sf.on===true&&store.amarKajSpeedoPlace===before&&errs.length===1&&run('plCfgSave(__v)',{on:true})===false);
ctx.localStorage=ls;errs.length=0;
chk('save returns true on success',run('plCfgSave(__v)',{on:false,cn:false})===true);

/* ── ইন্টারনেট ── */
chk('plNet: onLine true -> online',run('plNet()')==='online');
nav.onLine=false;chk('plNet: onLine false -> offline',run('plNet()')==='offline');
nav.onLine=undefined;chk('plNet: onLine undefined -> unknown',run('plNet()')==='unknown');
nav.onLine='yes';chk('plNet: non-boolean -> unknown',run('plNet()')==='unknown');
ctx.navigator=undefined;chk('plNet: no navigator -> unknown',run('plNet()')==='unknown');
ctx.navigator=nav;nav.onLine=true;

/* ── যাচাই ── */
plSet=v=>run('plCfgSave(__v)',v);
plSet({on:false});
let c=run('plCheck()');
chk('off + online -> not ok, why=off, Bangla msg',c.ok===false&&c.why==='off'&&c.msg==='জায়গার নাম আনা বন্ধ আছে।'&&c.net==='online'&&c.on===false);
nav.onLine=false;
c=run('plCheck()');
chk('off + offline -> why=off wins (switch off is the real reason)',c.ok===false&&c.why==='off');
plSet({on:true,cn:false});
c=run('plCheck()');
chk('on + offline -> not ok, why=offline, mentions recording continues',c.ok===false&&c.why==='offline'&&c.msg.includes('ইন্টারনেট নেই')&&c.msg.includes('রেকর্ড হচ্ছে'));
nav.onLine=true;
c=run('plCheck()');
chk('on + online -> ok, empty why/msg',c.ok===true&&c.why===''&&c.msg===''&&c.net==='online'&&c.on===true);
chk('ok does NOT depend on consent (cn=false still ok, cn is reported)',c.ok===true&&c.cn===false);
plSet({on:true,cn:true});
chk('cn reported as stored',run('plCheck()').cn===true);
nav.onLine=undefined;
chk('on + unknown network -> ok (try, part 3 handles failure)',(()=>{const r=run('plCheck()');return r.ok===true&&r.net==='unknown'})());
nav.onLine=true;
plSet({on:false});
chk('plCheck(cfg) uses given cfg, not storage',run('plCheck(__v)',{on:true}).ok===true&&run('plCheck()').ok===false);
chk('plCheck(bad cfg) falls back to storage',run('plCheck(__v)',[1]).ok===false&&run('plCheck(__v)','x').ok===false);
chk('plCheck never writes',(()=>{const b=store.amarKajSpeedoPlace;run('plCheck()');run('plCheck(__v)',{on:true});return store.amarKajSpeedoPlace===b})());

/* ── অনলাইন/অফলাইন খবর ── */
const got=[];
const stop=run('plWatch(__v)',s=>got.push(s));
chk('watch registers one online and one offline listener',lis.online.length===1&&lis.offline.length===1);
lis.offline[0]();lis.online[0]();
chk('watch reports offline then online, no immediate call',got.join(',')==='offline,online');
stop();stop();
chk('stop removes listeners, double stop is safe',lis.online.length===0&&lis.offline.length===0);
const stop2=run('plWatch(__v)',()=>{throw new Error('cb boom')});
lis.offline[0]();
chk('callback that throws is caught and logged',errs.length===1);
stop2();errs.length=0;
chk('non-function callback -> noop function, nothing registered',typeof run('plWatch(__v)',5)==='function'&&lis.online.length===0);
ctx.window=undefined;
chk('no window -> noop function, no throw',typeof run('plWatch(__v)',()=>{})==='function');
ctx.window={};
chk('window without addEventListener -> noop function',typeof run('plWatch(__v)',()=>{})==='function');
ctx.window=win;

/* ── নিরাপত্তা ── */
chk('part 1 makes no network call (no fetch/XMLHttpRequest used in source)',!/fetch\s*\(|XMLHttpRequest|sendBeacon/.test(fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'')));
chk('no unexpected errors logged',errs.length===0);
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)
