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

/* ── ভাগ ২: সম্মতি ── */
ctx.localStorage=ls;delete store.amarKajSpeedoPlace;errs.length=0;nav.onLine=true;
const mk=t=>({tag:t,className:'',textContent:'',children:[],hidden:false,disabled:false,type:'',h:{},appendChild(c){this.children.push(c);return c},addEventListener(n,f){this.h[n]=f}});
ctx.document={createElement:mk};
const all=e=>[e,...e.children.flatMap(all)];
const cfgNow=()=>JSON.parse(store.amarKajSpeedoPlace||'{}');
chk('consent needed by default; false once cn=true',run('plConsentNeeded()')===true&&run('plConsentNeeded(__v)',{cn:true})===false&&run('plConsentNeeded(__v)',{cn:'true'})===true);
chk('gate: switch off -> why off (before consent), no ask',(()=>{const r=run('plGate()');return r.ok===false&&r.why==='off'&&r.ask===false})());
chk('gate: on but no consent -> why consent, ask true, ok false',(()=>{const r=run('plGate(__v)',{on:true});return r.ok===false&&r.why==='consent'&&r.ask===true&&r.msg.length>0})());
nav.onLine=false;
chk('gate: on + offline + no consent -> offline wins (nothing to ask now)',(()=>{const r=run('plGate(__v)',{on:true});return r.why==='offline'&&r.ask===false})());
nav.onLine=true;
chk('gate: on + consent + online -> ok',(()=>{const r=run('plGate(__v)',{on:true,cn:true});return r.ok===true&&r.why===''&&r.ask===false})());
chk('gate: consent but switch off -> off',run('plGate(__v)',{cn:true}).why==='off');
chk('gate never writes',!('amarKajSpeedoPlace' in store));

const w1=run('plSwitch(true)');
chk('switch(true) without consent: need, nothing written',w1.done===false&&w1.need===true&&!('amarKajSpeedoPlace' in store));
const w2=run('plSwitch(false)');
chk('switch(false) writes on=false, done',w2.done===true&&cfgNow().on===false);
store.amarKajSpeedoPlace=JSON.stringify({on:false,cn:true,u:5});
const w3=run('plSwitch(true)');
chk('switch(true) with consent: on written, no card',w3.done===true&&w3.need===false&&cfgNow().on===true&&cfgNow().cn===true);
const w4=run('plSwitch(false)');
chk('switch(false) keeps consent',w4.done&&cfgNow().on===false&&cfgNow().cn===true);
chk('switch(non-boolean) acts as off',(()=>{run('plSwitch(true)');const r=run('plSwitch(__v)','yes');return r.done&&cfgNow().on===false})());
const rv=run('plRevoke()');
chk('revoke: on=false, cn=false; switch(true) asks again',rv.on===false&&rv.cn===false&&run('plSwitch(true)').need===true);

delete store.amarKajSpeedoPlace;
let yes=null,no=null;
let card=run('plConsentCard(__v[0],__v[1])',[s=>{yes=s},s=>{no=s}]);
const el=all(card);
const btns=el.filter(e=>e.tag==='button');
chk('card: div.card with title and 5 paragraphs + error line, 2 buttons (ghost, primary)',card.tag==='div'&&/\bcard\b/.test(card.className)&&el.filter(e=>e.tag==='h2').length===1&&el.filter(e=>e.tag==='p').length===6&&btns.length===2&&btns[0].className==='ghost'&&btns[1].className==='primary');
const txt=el.map(e=>e.textContent).join(' ');
chk('card text names the service, coordinates, IP, and what is NOT sent',/Nominatim/.test(txt)&&/অক্ষাংশ/.test(txt)&&/IP/.test(txt)&&/পুরো পথ/.test(txt));
chk('card: error line hidden at first',el.find(e=>e.className==='sp-place-err').hidden===true);
chk('card: showing it writes nothing',!('amarKajSpeedoPlace' in store));
btns[1].h.click();
chk('yes: on=true and cn=true written together, onYes gets cfg',cfgNow().on===true&&cfgNow().cn===true&&yes&&yes.on===true&&yes.cn===true);
chk('yes: both buttons locked',btns[0].disabled&&btns[1].disabled);
btns[0].h.click();btns[1].h.click();
chk('after one use, further clicks do nothing (no onNo, no change)',no===null&&cfgNow().on===true);

store.amarKajSpeedoPlace=JSON.stringify({on:true,cn:false,u:3});
yes=null;no=null;
card=run('plConsentCard(__v[0],__v[1])',[s=>{yes=s},s=>{no=s}]);
const b2=all(card).filter(e=>e.tag==='button');
b2[0].h.click();
chk('no: on=false, cn untouched (false), onNo gets cfg, onYes not called',cfgNow().on===false&&cfgNow().cn===false&&no&&no.on===false&&yes===null);
store.amarKajSpeedoPlace=JSON.stringify({on:false,cn:true,u:3});
card=run('plConsentCard(__v[0],__v[1])',[s=>{yes=s},s=>{no=s}]);
all(card).filter(e=>e.tag==='button')[0].h.click();
chk('no keeps an earlier cn=true',cfgNow().cn===true&&cfgNow().on===false);

delete store.amarKajSpeedoPlace;errs.length=0;yes=null;
ctx.localStorage=lsFull;
card=run('plConsentCard(__v[0],__v[1])',[s=>{yes=s},s=>{no=s}]);
const e3=all(card),b3=e3.filter(e=>e.tag==='button');
b3[1].h.click();
chk('yes with failed write: onYes NOT called, error shown, buttons re-enabled, error logged',yes===null&&e3.find(e=>e.className==='sp-place-err').hidden===false&&!b3[0].disabled&&!b3[1].disabled&&errs.length>=1);
ctx.localStorage=ls;
b3[1].h.click();
chk('retry after storage recovers: works, error hidden',yes&&yes.cn===true&&e3.find(e=>e.className==='sp-place-err').hidden===true);

card=run('plConsentCard()');
chk('card with no callbacks: clicking does not throw',(()=>{try{const b=all(card).filter(e=>e.tag==='button');b[1].h.click();return true}catch(e){return false}})());
errs.length=0;

(async()=>{
/* ── ভাগ ৩: রিভার্স জিওকোডিং ── */
const timers=[],delays=[];
ctx.setTimeout=(f,ms)=>{timers.push({f,ms,on:true});if(ms<5000){delays.push(ms);const t=timers[timers.length-1];Promise.resolve().then(()=>{if(t.on){t.on=false;t.f()}})}return timers.length-1};
ctx.clearTimeout=i=>{if(timers[i])timers[i].on=false};
ctx.AbortController=AbortController;
const calls=[];let conc=0,maxConc=0,mode='ok',aborted=0;
const GOOD={display_name:'Road 27, Gulshan, Dhaka, Bangladesh',address:{road:'Road 27',suburb:'Gulshan',city:'Dhaka',country:'Bangladesh'}};
ctx.fetch=(url,opt)=>{calls.push({url,opt});conc++;maxConc=Math.max(maxConc,conc);
 const fin=r=>{conc--;return r};
 if(mode==='hang')return new Promise((_,rej)=>{opt.signal.addEventListener('abort',()=>{aborted++;conc--;rej(new Error('Aborted'))})});
 if(mode==='throw'){conc--;return Promise.reject(new Error('Failed to fetch'))}
 const mkres=(status,body,badjson)=>Promise.resolve({status,ok:status>=200&&status<300,json:()=>badjson?Promise.reject(new Error('bad')):Promise.resolve(body)}).then(fin);
 if(mode==='429')return mkres(429,{});
 if(mode==='500')return mkres(500,{});
 if(mode==='badjson')return mkres(200,null,true);
 if(mode==='err')return mkres(200,{error:'Unable to geocode'});
 return mkres(200,GOOD)};
const reset=(o)=>{store.amarKajSpeedoPlace=JSON.stringify(Object.assign({on:true,cn:true,u:2},o||{}));nav.onLine=true;mode='ok';calls.length=0;delays.length=0;errs.length=0;timers.length=0;run('plLastAt=0;plBlockUntil=0');maxConc=0;aborted=0};
const rev=(la,ln)=>run('plReverse(__v[0],__v[1])',[la,ln]);

chk('url: https Nominatim, params only format/lat/lon/zoom/addressdetails/accept-language',(()=>{const u=run('plGeoUrl(23.78064,90.41931)');const q=new URL(u);return q.origin==='https://nominatim.openstreetmap.org'&&q.pathname==='/reverse'&&[...q.searchParams.keys()].sort().join()==='accept-language,addressdetails,format,lat,lon,zoom'})());
chk('url: coordinates rounded to 4 decimals (23.78064 -> 23.7806, 90.41931 -> 90.4193)',(()=>{const q=new URL(run('plGeoUrl(23.78064,90.41931)'));return q.searchParams.get('lat')==='23.7806'&&q.searchParams.get('lon')==='90.4193'})());
chk('url: negative and zero coordinates ok',(()=>{const q=new URL(run('plGeoUrl(-33.8688,0)'));return q.searchParams.get('lat')==='-33.8688'&&q.searchParams.get('lon')==='0.0000'})());
chk('url: invalid coords -> empty string',[[NaN,1],[91,1],[1,181],[-90.1,0],['23','90'],[null,null],[undefined,1],[Infinity,1]].every(([a,b])=>run('plGeoUrl(__v[0],__v[1])',[a,b])===''));

chk('parse: road + area -> "Road, Area" (two parts max), full kept',(()=>{const r=run('plParse(__v)',GOOD);return r.name==='Road 27, Gulshan'&&r.full===GOOD.display_name&&r.parts.city==='Dhaka'&&r.country==='Bangladesh'})());
chk('parse: no road -> "Area, City"',run('plParse(__v)',{address:{suburb:'Mirpur',city:'Dhaka'}}).name==='Mirpur, Dhaka');
chk('parse: only a village -> village; duplicates removed',run('plParse(__v)',{address:{village:'Savar',county:'Savar'}}).name==='Savar'&&run('plParse(__v)',{address:{road:'X',city_district:'X',city:'Y'}}).name==='X, Y');
chk('parse: only display_name usable -> falls back to full',(()=>{const r=run('plParse(__v)',{display_name:'Bay of Bengal',address:{ocean:'Bay'}});return r&&r.name==='Bay of Bengal'})());
chk('parse: error / no address / nothing usable / non-object -> null',[{error:'x'},{},{address:{}},{address:5},null,[],'x',5].every(v=>run('plParse(__v)',v)===null));
chk('parse: blank and non-string fields ignored',run('plParse(__v)',{address:{road:'  ',suburb:7,city:' Dhaka '}}).name==='Dhaka');

reset();
let r=await rev(23.78064,90.41931);
chk('success: ok, name, rounded lat/lng returned, no error text',r.ok===true&&r.name==='Road 27, Gulshan'&&r.lat===23.7806&&r.lng===90.4193&&r.why===''&&r.msg==='');
chk('success: exactly one fetch, GET, credentials omit, abort signal, only Accept header',calls.length===1&&calls[0].opt.method==='GET'&&calls[0].opt.credentials==='omit'&&!!calls[0].opt.signal&&Object.keys(calls[0].opt.headers).join()==='Accept');
chk('success: url sent has the rounded coordinates, not the raw ones',/lat=23\.7806&lon=90\.4193/.test(calls[0].url)&&!/23\.78064/.test(calls[0].url));
chk('success: the 8 s timeout timer is cleared (no late timeout)',timers.filter(t=>t.ms===8000).every(t=>!t.on));

for(const [cfg,why] of [[{on:false},'off'],[{cn:false},'consent'],[{on:false,cn:false},'off']]){
 reset(cfg);r=await rev(23.78,90.41);
 chk('gate '+why+': no fetch, why='+why+', Bengali msg',r.ok===false&&r.why===why&&calls.length===0&&r.msg.length>0)}
reset();nav.onLine=false;r=await rev(23.78,90.41);
chk('offline: no fetch, why=offline',r.why==='offline'&&calls.length===0);
reset();r=await rev(100,90);
chk('bad coordinates: no fetch, why=coord',r.ok===false&&r.why==='coord'&&calls.length===0);
reset();ctx.fetch0=ctx.fetch;ctx.fetch=undefined;r=await rev(23.78,90.41);ctx.fetch=ctx.fetch0;
chk('no fetch in browser: why=nofetch, no throw',r.ok===false&&r.why==='nofetch');

reset();mode='500';r=await rev(23.78,90.41);
chk('HTTP 500 -> why=http',r.ok===false&&r.why==='http');
reset();mode='throw';r=await rev(23.78,90.41);
chk('fetch rejects (no data) -> why=net, error logged, coordinates not in the log text',r.why==='net'&&errs.length===1&&!/23\.78|90\.41/.test(errs[0]));
reset();mode='badjson';r=await rev(23.78,90.41);
chk('unreadable JSON -> why=bad',r.why==='bad');
reset();mode='err';r=await rev(23.78,90.41);
chk('service says error (sea/field) -> why=empty',r.why==='empty');

reset();mode='429';r=await rev(23.78,90.41);
chk('429 -> why=limit and calls are blocked afterwards',r.why==='limit'&&calls.length===1);
mode='ok';r=await rev(23.9,90.5);
chk('while blocked: no fetch, why=limit',r.why==='limit'&&calls.length===1);
run('plBlockUntil=Date.now()-1;plLastAt=0');r=await rev(23.9,90.5);
chk('after the block expires: calls go through again',r.ok===true&&calls.length===2);

reset();mode='hang';
const pend=rev(23.78,90.41);
await Promise.resolve();await Promise.resolve();await Promise.resolve();
const t8=timers.find(t=>t.ms===8000&&t.on);
chk('hanging call: a single 8 s timeout timer is waiting',!!t8&&calls.length===1);
t8.on=false;t8.f();
r=await pend;
chk('timeout fires: why=timeout, request aborted, queue not stuck',r.why==='timeout'&&aborted===1);
mode='ok';run('plLastAt=0');r=await rev(23.78,90.41);
chk('after a timeout the next call works',r.ok===true);

reset();
const [a1,a2,a3]=await Promise.all([rev(23.78,90.41),rev(23.79,90.42),rev(23.80,90.43)]);
chk('three quick calls: all ok, never more than one request in flight',a1.ok&&a2.ok&&a3.ok&&maxConc===1&&calls.length===3);
chk('three quick calls: sent in order',/lat=23\.7800/.test(calls[0].url)&&/lat=23\.7900/.test(calls[1].url)&&/lat=23\.8000/.test(calls[2].url));
chk('three quick calls: 2nd and 3rd waited (a gap of up to 1100 ms, >0), 1st did not',delays.length===2&&delays.every(d=>d>0&&d<=1100));

reset();
let revoked=false;const oldST=ctx.setTimeout;
ctx.setTimeout=(f,ms)=>{if(ms<5000&&!revoked){revoked=true;run('plRevoke()')}return oldST(f,ms)};
const [b1,b2]=await Promise.all([rev(23.78,90.41),rev(23.79,90.42)]);
ctx.setTimeout=oldST;
chk('consent withdrawn while the 2nd call waits in the queue: 2nd is stopped (revoke also switches off -> why=off), only 1 fetch',b1.ok===true&&b2.ok===false&&b2.why==='off'&&calls.length===1);

reset();
const outs=await Promise.all([rev(NaN,1),rev(23.78,90.41),rev(1,1000)]);
chk('a bad call in the queue does not break the others',outs[0].why==='coord'&&outs[1].ok===true&&outs[2].why==='coord');
chk('plReverse never rejects, always has ok/why/msg fields',outs.every(o=>typeof o.ok==='boolean'&&typeof o.why==='string'&&typeof o.msg==='string'));
errs.length=0;

/* ── নিরাপত্তা ── */
chk('exactly one network call (one fetch( in code), no XMLHttpRequest/sendBeacon',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1&&!/XMLHttpRequest|sendBeacon/.test(c)})());
chk('no unexpected errors logged',errs.length===0);
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)
})();
