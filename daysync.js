/* আমার কাজ · daysync.js — "দিন-ভিত্তিক" তথ্য সব ডিভাইসে মেলানোর সাধারণ ইঞ্জিন (লগইন করা থাকলে)
   নামাজ আগে নিজের ফাইলে (prayer-sync.js) সব করত; এখন ইঞ্জিনটা এখানে, নামাজের নিজস্ব অংশ (কোন চাবি, কোন সেটিং) prayer-sync.js-এ।
   নতুন কোনো সার্ভার-সেটআপ লাগে না: কাজ ও সেক্টর যে পথে যায় (outbox → push_ops → tasks টেবিল), এরাও সেই পথে যায়।

   dsMake(C) একটি ইঞ্জিন বানিয়ে ফেরত দেয়: {scan, seed, reset, remote}। C-তে যা দিতে হয়:
     name     ত্রুটির লগে দেখানোর নাম (যেমন "নামাজ")
     id       সার্ভারের রো-আইডির শুরু (যেমন "__nz") → দিনের রো "__nz-২০২৬-১১-১১", সেটিংয়ের রো "__nzs"
     st       সময়-ছাপ রাখার localStorage চাবি (যেমন "amarKajNzSync")
     fd       সেটিং-ঘর ও ডিফল্টের ছাপ, যেমন {hj:"0"}; সেটিং না থাকলে {}
     keyRe    দিনের ভেতরের টিকের চাবির বৈধ ধরন (RegExp)
     state()  ফোনে এখন যে টিকগুলো আছে: {দিন:{"salat.fajr":1,...}}
     write(d,m)  ওই দিনের টিক ফোনে বসানো (m[চাবি]>0 মানে আছে, নইলে নেই)
     fields() সেটিং-ঘরের এখনকার মান   fieldClean(f,v) যাচাই (ভুল হলে undefined)   fieldWrite(f,val) ফোনে বসানো
     wipe()   অন্য অ্যাকাউন্টে গেলে ফোনের এই ধরনের তথ্য মোছা
     watch    যে localStorage চাবিগুলো বদলালে নিজে থেকে মিলিয়ে দেখতে হবে (তালিকা)
     redraw() স্ক্রিন ও মেমরির কপি নতুন করে পড়া
     days     কত দিন পর্যন্ত পুরোনো দিন সিঙ্কে থাকবে (ঐচ্ছিক, ডিফল্ট ৩০০; সার্ভার থেকে আসা রো নেওয়া হয় days+১০০ দিন পর্যন্ত)
   সংখ্যা মেলানো (ঐচ্ছিক): numRe দিলে যে চাবিগুলো তার সঙ্গে মেলে (যেমন /^cnt\./) সেগুলো টিক নয়, সংখ্যা (১ বা তার বেশি, পূর্ণসংখ্যা)।
     state()-তে সেই চাবির মান হবে সংখ্যাটি; write(d,m,x)-এ x[চাবি] = এখনকার সংখ্যা। সংখ্যা বদলালে চাবির সময়-ছাপ নতুন হয় (নতুন সংখ্যা জেতে);
     সংখ্যা ০ বা মোছা হলে টিক তোলার মতোই "তোলা হয়েছে" চিহ্ন যায়। max = সংখ্যার সীমা (ডিফল্ট ১০ লক্ষ)। numRe না দিলে আচরণ আগের মতোই (শুধু টিক)।
   মেলানোর নিয়ম: প্রতিটি টিকের নিজস্ব সময়-ছাপ। দুই ডিভাইসে আলাদা টিক দিলে দুটোই থাকে; একই টিক দুই জায়গায় বদলালে নতুনটি থাকে।
   টিক তোলা হলে "তোলা হয়েছে" চিহ্ন (ঋণাত্মক সময়-ছাপ) জমা থাকে, যাতে অন্য ডিভাইসেও উঠে যায়।
   সেটিংয়ের প্রতিটি ঘরের নিজস্ব সময়-ছাপ, তাই এক ঘর বদলালে অন্য ঘরের মান হারায় না।
   সময়-ছাপ থাকে C.st চাবিতে: {i: শুরু হয়েছে?, m: {দিন:{চাবি: ±সময়}}, v: {দিন: সার্ভারের শেষ সময়}, fg: সেটিং-ঘরের ছাপ, ft: সেটিং-ঘরের সময়, sv: সেটিং-রোয়ের সার্ভার-সময়} */

/* সব ইঞ্জিনের তালিকা। dsMake নিজে নিজে এখানে নাম লেখায়, তাই বাকি অ্যাপ (app.js, storage.js, account.js, pull.js)
   কোন কোন ধরনের তথ্য আছে তা না জেনেই ds*All / dsRoute ডাকে। নতুন ফিচার যোগ করতে ওই ফাইলগুলোতে আর হাত দিতে হয় না। */
var DS_ALL=[];
function dsEach(fn,what){DS_ALL.slice().forEach(function(E){try{fn(E)}catch(e){if(typeof logErr==="function")logErr(E.name+" "+what,e)}})}
function dsScanAll(){dsEach(function(E){E.scan()},"মেলানো")}
function dsSeedAll(){dsEach(function(E){E.seed()},"প্রথম পাঠানো")}
function dsResetAll(){dsEach(function(E){E.reset()},"মোছা")}
function dsOwns(id){return typeof id==="string"&&DS_ALL.some(function(E){return E.owns(id)})}
/* সার্ভার থেকে আসা রো যে ইঞ্জিনের, তাকে দেওয়া। কারও না হলে (যেমন নতুন সংস্করণের অচেনা ধরন) চুপচাপ বাদ */
var DS_PENDING=[];
function dsRoute(r){
if(!r||typeof r.id!=="string")return false;
for(var i=0;i<DS_ALL.length;i++)if(DS_ALL[i].owns(r.id))return DS_ALL[i].remote(r);
/* মডিউল lazy-load হয়নি বলে মালিক নেই: রো ফেলে না দিয়ে জমিয়ে রাখা,
   মডিউল এসে dsMake-এ নাম লেখালে তখনই দেওয়া হয় (সিঙ্ক হারায় না) */
DS_PENDING=DS_PENDING.filter(function(x){return x.id!==r.id});
DS_PENDING.push(r);if(DS_PENDING.length>300)DS_PENDING.splice(0,DS_PENDING.length-300);
return false}

function dsDayOk(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)}
function dsKeyOk(k){return typeof k==="string"&&/^[A-Za-z0-9_]{1,24}$/.test(k)}
function dsLs(k){try{var o=JSON.parse(localStorage.getItem(k)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}}
function dsCut(n){return ymd(new Date(Date.now()-n*86400000))}

function dsMake(C){
var FD=C.fd||{},E={i:0,m:{},v:{},x:{},fg:{},ft:{},sv:0,q:0},NUM=C.numRe||null,MAX=C.max>0?C.max:1000000,DAYS=C.days>0?Math.floor(C.days):300,tm=null,rd=null,SID=C.id+"s",DID=C.id+"-";
function err(w,e){if(typeof logErr==="function")logErr(C.name+" "+w,e)}
function isN(k){return !!NUM&&NUM.test(k)}
/* চাবির মান যাচাই: টিকের জন্য সবসময় ১; সংখ্যার জন্য ১..MAX পূর্ণসংখ্যা, নইলে ০ (মানে নেই) */
function nv(k,v){if(!isN(k))return 1;v=Math.floor(+v);return v>=1?Math.min(v,MAX):0}
function fd(){var o={};Object.keys(FD).forEach(function(f){o[f]=FD[f]});return o}
E.fg=fd();

function load(){try{var o=JSON.parse(localStorage.getItem(C.st)||"{}");if(!o||typeof o!=="object")return;
E.i=o.i?1:0;E.m=o.m&&typeof o.m==="object"&&!Array.isArray(o.m)?o.m:{};E.v=o.v&&typeof o.v==="object"&&!Array.isArray(o.v)?o.v:{};
if(o.fg&&typeof o.fg==="object")Object.keys(FD).forEach(function(f){if(typeof o.fg[f]==="string")E.fg[f]=o.fg[f]});
if(o.ft&&typeof o.ft==="object")Object.keys(FD).forEach(function(f){if(+o.ft[f]>0)E.ft[f]=+o.ft[f]});
E.sv=+o.sv||0;
if(NUM)E.x=o.x&&typeof o.x==="object"&&!Array.isArray(o.x)?o.x:{}}catch(e){err("সিঙ্কের ছাপ পড়া",e)}}
function put(){try{var o={i:E.i,m:E.m,v:E.v,fg:E.fg,ft:E.ft,sv:E.sv};if(NUM)o.x=E.x;localStorage.setItem(C.st,JSON.stringify(o))}catch(e){err("সিঙ্কের ছাপ সংরক্ষণ",e)}}

function doc(d){var l={},m=E.m[d]||{},o={d:d,l:l};Object.keys(m).forEach(function(k){l[k]=m[k]});
if(NUM){var n={},xd=E.x[d]||{};Object.keys(m).forEach(function(k){if(m[k]>0&&isN(k)&&xd[k]>=1)n[k]=xd[k]});o.n=n}
return o}
/* অপেক্ষা-তালিকায় দিনের পুরো তথ্য তোলা; সময় সবসময় সার্ভারের শেষ সময়ের চেয়ে বেশি রাখা হয় */
function queue(d,ts){if(!Object.keys(E.m[d]||{}).length)return;
addOp({id:DID+d,ts:ts||Math.max(Date.now(),(E.v[d]||0)+1),type:"upsert",task:doc(d)})}

/* সার্ভারে যায় শুধু সেই সেটিং-ঘরগুলো, যেগুলো কখনো বদলানো হয়েছে (সময়-ছাপ আছে) */
function queueSet(cur,ts){
var v={},t={};Object.keys(FD).forEach(function(f){if(E.ft[f]>0){v[f]=cur[f];t[f]=E.ft[f]}});
if(!Object.keys(t).length)return;
addOp({id:SID,ts:ts||Math.max(Date.now(),E.sv+1),type:"upsert",task:{v:v,t:t}})}
function scanSet(){
if(!Object.keys(FD).length)return false;
var cur=C.fields(),now=Date.now(),ch=false;
Object.keys(FD).forEach(function(f){
var sg=JSON.stringify(cur[f]);if(sg===E.fg[f])return;
E.fg[f]=sg;E.ft[f]=E.i?Math.max(now,(E.ft[f]||0)+1):Math.max(E.ft[f]||0,1);ch=true});
if(ch)queueSet(cur);
return ch}

/* ফোনের টিকের সঙ্গে সময়-ছাপ মিলিয়ে দেখা: যা বদলেছে তা অপেক্ষা-তালিকায় যায়। কিছু বদলালে true ফেরত দেয়।
   প্রথমবার (i=0) আগে থেকে থাকা টিকগুলো "পুরোনো" (সময় ১) ধরা হয়, তাই অন্য ডিভাইসের আসল কাজ সেগুলোর ওপরে জেতে। */
E.scan=function(){
var s=C.state(),now=Date.now(),ts=E.i?now:1,dirty={},cut=dsCut(DAYS),any=false;
Object.keys(s).forEach(function(d){var m=E.m[d]||(E.m[d]={});
Object.keys(s[d]).forEach(function(k){var v=nv(k,s[d][k]);if(!v)return;
if(!(m[k]>0)){m[k]=Math.max(ts,Math.abs(m[k]||0)+1);dirty[d]=1}
else if(isN(k)&&(E.x[d]||{})[k]!==v){m[k]=Math.max(ts,m[k]+1);dirty[d]=1} /* সংখ্যা বদলেছে */
if(isN(k))(E.x[d]=E.x[d]||{})[k]=v})});
Object.keys(E.m).forEach(function(d){
if(d<cut){delete E.m[d];delete E.v[d];delete E.x[d];return}
var m=E.m[d];
Object.keys(m).forEach(function(k){if(m[k]>0&&!(s[d]&&s[d][k]&&nv(k,s[d][k]))){m[k]=-Math.max(now,m[k]+1);if(E.x[d])delete E.x[d][k];dirty[d]=1}})});
Object.keys(dirty).forEach(function(d){queue(d);any=true});
if(scanSet())any=true;
var first=!E.i;E.i=1;
if(any||first)put();
return any};

/* লগইনের পর প্রথমবার: এই ফোনের সব তথ্য সার্ভারে পাঠানোর জন্য তোলা */
E.seed=function(){
E.scan();
Object.keys(E.m).forEach(function(d){queue(d)});
if(Object.keys(FD).length){var cur=C.fields(),now=Date.now();
Object.keys(FD).forEach(function(f){if(JSON.stringify(cur[f])!==FD[f])E.ft[f]=Math.max(now,(E.ft[f]||0)+1)});
put();queueSet(cur)}};

/* অন্য অ্যাকাউন্টে গেলে এই ফোনের তথ্য মুছে ফেলা (কাজের তালিকার মতোই)।
   সেটিং থাকে, কিন্তু "পুরোনো" (সময় ১) ধরা হয়, যাতে নতুন অ্যাকাউন্টের নিজের সেটিং থাকলে সেটাই জেতে */
E.reset=function(){
E.q=1;
try{C.wipe()}catch(e){err("তথ্য মোছা",e)}
E.i=1;E.m={};E.v={};E.x={};E.sv=0;E.fg=fd();E.ft={};
if(Object.keys(FD).length){var cur=C.fields();
Object.keys(FD).forEach(function(f){var sg=JSON.stringify(cur[f]);if(sg!==FD[f]){E.fg[f]=sg;E.ft[f]=1}})}
put();E.q=0;redraw()};

function clean(l){
if(!l||typeof l!=="object"||Array.isArray(l))return null;
var o={},n=0;
Object.keys(l).forEach(function(k){
if(++n>80||!C.keyRe.test(k))return;
var v=l[k];if(typeof v==="number"&&isFinite(v)&&v!==0)o[k]=v});
return o}

function cleanN(n){
var o={},c=0;if(!n||typeof n!=="object"||Array.isArray(n))return o;
Object.keys(n).forEach(function(k){if(++c>80||!isN(k)||!C.keyRe.test(k))return;var v=nv(k,n[k]);if(v)o[k]=v});
return o}

/* সময়-ছাপ অনুযায়ী ফোনের টিক বসানো (শুধু এই একটি দিন) */
function write(d){
E.q=1;
try{C.write(d,E.m[d]||{},E.x[d]||{})}catch(e){err("টিক সিঙ্ক",e)}
E.q=0}

/* স্ক্রিন ও মেমরির কপি নতুন করে পড়া */
function redraw(){clearTimeout(rd);rd=setTimeout(function(){E.q=1;try{C.redraw()}catch(e){err("পাতা নতুন করা",e)}E.q=0},60)}

/* সার্ভার থেকে একটি রো এলে (pull.js-এর applyRemote থেকে ডাকা হয়) */
E.remote=function(r){
if(!r||typeof r.id!=="string")return false;
if(r.id===SID)return setRemote(r);
var d=r.id.slice(DID.length);
if(r.deleted||!r.data||!dsDayOk(d)||r.data.d!==d||d<dsCut(DAYS+100))return false;
var rl=clean(r.data.l);if(!rl)return false;
var m=E.m[d]||(E.m[d]={}),ch=false,push=false,k,ru=+r.updated_at||0;
E.v[d]=Math.max(E.v[d]||0,ru);
var rn=NUM?cleanN(r.data.n):{};
for(k in rl)if(Math.abs(rl[k])>Math.abs(m[k]||0)){
if(isN(k)){if(rl[k]>0){if(!(rn[k]>=1))continue;(E.x[d]=E.x[d]||{})[k]=rn[k]}else if(E.x[d])delete E.x[d][k]}
m[k]=rl[k];ch=true}
for(k in m)if(Math.abs(m[k])>Math.abs(rl[k]||0))push=true;
if(ch)write(d);
if(push)queue(d,Math.max(Date.now(),ru+1));
else outbox=outbox.filter(function(o){return o.id!==r.id});
put();
if(ch)redraw();
return ch};

/* সেটিংয়ের রো: প্রতিটি ঘর আলাদা করে, যে ঘরের সময়-ছাপ নতুন সেটি নেওয়া হয় */
function setRemote(r){
var d=r.data;
if(r.deleted||!d||typeof d!=="object"||!d.v||typeof d.v!=="object"||!d.t||typeof d.t!=="object")return false;
var ru=+r.updated_at||0,ch=false,push=false;
E.sv=Math.max(E.sv,ru);
E.q=1;
try{Object.keys(FD).forEach(function(f){
var rt=+d.t[f]||0,lt=E.ft[f]||0,val=rt>0?C.fieldClean(f,d.v[f]):undefined;
if(val===undefined){if(lt>0)push=true;return}
if(rt>lt){var mv=val;if(typeof C.fieldMerge==="function"){try{mv=C.fieldMerge(f,C.fields()[f],val)}catch(e){mv=val}}
C.fieldWrite(f,mv);E.fg[f]=JSON.stringify(mv);E.ft[f]=rt;ch=true;
if(JSON.stringify(mv)!==JSON.stringify(val)){E.ft[f]=Math.max(Date.now(),rt+1);push=true}}
else if(lt>rt)push=true})}
catch(e){err("সেটিং সিঙ্ক",e)}
E.q=0;
if(push)queueSet(C.fields(),Math.max(Date.now(),ru+1));
else outbox=outbox.filter(function(o){return o.id!==SID});
put();
if(ch)redraw();
return ch}

/* নজরদারি চাবিগুলোতে কিছু লেখা বা মোছা হলেই (যেখান থেকেই হোক, ব্যাকআপ ফেরানো সহ) মিলিয়ে দেখা ও সিঙ্কে পাঠানো */
try{
var W={},P=Storage.prototype,sI=P.setItem,rI=P.removeItem;
(C.watch||[]).forEach(function(k){W[k]=1});
function hit(k){
if(W[k]!==1||E.q||typeof loaded==="undefined"||!loaded)return;
try{E.scan()}catch(e){err("সিঙ্ক",e)}
clearTimeout(tm);tm=setTimeout(function(){if(typeof save==="function")save()},0)}
P.setItem=function(k){sI.apply(this,arguments);if(this===localStorage)hit(k)};
P.removeItem=function(k){rI.apply(this,arguments);if(this===localStorage)hit(k)}
}catch(e){err("সিঙ্ক চালু",e)}

E.id=C.id;E.name=C.name;
E.owns=function(id){return id===SID||id.indexOf(DID)===0};
DS_ALL=DS_ALL.filter(function(o){return o.id!==C.id});DS_ALL.push(E);
load();
/* lazy মডিউল দেরিতে এলে তার জমিয়ে রাখা সার্ভার-রো এখন দেওয়া */
try{var keep=[];DS_PENDING.forEach(function(r){if(E.owns(r.id)){try{E.remote(r)}catch(e){err("জমা রো",e)}}else keep.push(r)});DS_PENDING=keep}catch(e){}
return E}

/* ──────── নতুন ধরনের তথ্য নিবন্ধন: চাবির নাম আর রো-র নাম দিলেই সিঙ্ক চালু ────────
   dsReg({id:"zk", name:"জিকির", ls:"amarKajZikr", num:true, redraw:function(){zkDraw()}})
     id     রো-র ছোট নাম (ছোট ইংরেজি অক্ষর/সংখ্যা, ২–৬টি); সার্ভারে হয় "__zk-২০২৬-১১-১১"। প্রতিটি ফিচারের আলাদা হতে হবে
     name   ত্রুটির লগে দেখানোর নাম
     ls     localStorage চাবি, যার ভেতরের গঠন {দিন:{আইটেম:মান}} (আইটেমের নাম A-Z a-z 0-9 _, ২৪ অক্ষরের মধ্যে)
     num    true হলে মান সংখ্যা (জিকিরের বার), নইলে মান শুধু টিক (রেখেছি/করেছি)
     max    সংখ্যার সীমা (ঐচ্ছিক)
     days   কত দিনের পুরোনো তথ্য সিঙ্কে থাকবে (ঐচ্ছিক, ডিফল্ট ৩০০)
     redraw সার্ভার থেকে কিছু এলে ফিচারের পাতা নতুন করে আঁকার ফাংশন (ঐচ্ছিক)
     cfg    ফিচারের সেটিং সিঙ্ক (ঐচ্ছিক): {ls: localStorage চাবি, clean: যাচাই-ফাংশন (বস্তু → পরিষ্কার বস্তু), def: ডিফল্ট বস্তু}।
            পুরো সেটিং একটিই ঘর, সার্ভারে রো "__zks"-এর মতো (id-র শেষে s); যে ডিভাইসে সেটিং নতুন বদলানো হয়েছে সেটি জেতে।
   বাকি সব আগের মতো: সময়-ছাপ, দুই ডিভাইসের মিল, ব্যাকআপ ফেরালেও ধরা, অন্য অ্যাকাউন্টে গেলে মোছা।
   cfg না দিলে সেটিং সিঙ্ক নেই; একাধিক সেটিং-ঘর লাগলে সরাসরি dsMake ব্যবহার করুন (prayer-sync.js-এর মতো)। */
function dsReg(o){
if(!o||!/^[a-z0-9]{2,6}$/.test(o.id||"")||typeof o.ls!=="string"||!o.ls){if(typeof logErr==="function")logErr("dsReg ভুল",new Error("id বা ls ঠিক নেই"));return null}
var RE=/^[A-Za-z0-9_]{1,24}$/,LS=o.ls,CF=o.cfg&&typeof o.cfg.ls==="string"&&o.cfg.ls&&typeof o.cfg.clean==="function"?o.cfg:null,FDC={};
if(CF)FDC.cfg=JSON.stringify(CF.clean(CF.def));
return dsMake({
name:o.name||o.id,id:"__"+o.id,st:LS+"Sync",fd:FDC,keyRe:RE,numRe:o.num?RE:null,max:o.max,days:o.days,
state:function(){var s={},v=dsLs(LS);
Object.keys(v).forEach(function(d){if(!dsDayOk(d)||!v[d]||typeof v[d]!=="object")return;
Object.keys(v[d]).forEach(function(k){if(v[d][k]&&dsKeyOk(k))(s[d]=s[d]||{})[k]=o.num?v[d][k]:1})});
return s},
write:function(d,m,x){var v=dsLs(LS),before=JSON.stringify(v),day=v[d]&&typeof v[d]==="object"&&!Array.isArray(v[d])?v[d]:{};
Object.keys(m).forEach(function(k){if(m[k]>0){if(o.num){if(x[k]>=1)day[k]=x[k]}else day[k]=1}else delete day[k]});
if(Object.keys(day).length)v[d]=day;else delete v[d];
var after=JSON.stringify(v);if(after!==before)localStorage.setItem(LS,after)},
fields:function(){return CF?{cfg:CF.clean(dsLs(CF.ls))}:{}},
fieldClean:function(f,v){return CF&&f==="cfg"&&v&&typeof v==="object"&&!Array.isArray(v)?CF.clean(v):undefined},
fieldWrite:function(f,val){if(CF&&f==="cfg")localStorage.setItem(CF.ls,JSON.stringify(val))},
fieldMerge:function(f,loc,rem){return CF&&typeof CF.merge==="function"?CF.merge(loc,rem):rem},
wipe:function(){localStorage.removeItem(LS);if(CF)localStorage.removeItem(CF.ls)},
watch:CF?[LS,CF.ls]:[LS],
redraw:function(){if(typeof o.redraw==="function")o.redraw()}})}

/* অ্যাপ খুললে/ফিরলে/ইন্টারনেট ফিরলে: নিজের ডাটা নতুন ছাপে পাঠানো + সার্ভার থেকে নামানো */
function dsKick(){try{if(typeof loaded!=="undefined"&&loaded&&typeof au!=="undefined"&&au&&navigator.onLine){dsSeedAll();if(typeof trySync==="function")trySync();if(typeof pull==="function")pull()}}catch(e){}}
addEventListener("online",dsKick);
document.addEventListener("visibilitychange",function(){if(!document.hidden)dsKick()});
setTimeout(dsKick,3000);

addEventListener("focus",dsKick);addEventListener("pageshow",dsKick);setInterval(function(){if(!document.hidden)dsKick()},30000);
