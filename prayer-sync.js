/* আমার কাজ · prayer-sync.js — নামাজের টিক ও সেটিং এক ডিভাইস থেকে সব ডিভাইসে মেলানো (লগইন করা থাকলে)
   নতুন কোনো সার্ভার-সেটআপ লাগে না: কাজ ও সেক্টর যে পথে যায় (outbox → push_ops → tasks টেবিল), নামাজও সেই পথে যায়।
   সার্ভারে বিশেষ আইডির রো থাকে:
     "__nz-২০২৬-১১-১১"  একটি দিনের সব টিক (ওয়াক্ত salat, কাজা qaza, নফল nafl, জুমা jm)
     "__nzs"            নামাজের সেটিং (জেলা/পদ্ধতি/আসর/মিনিট মেলানো = set, হিজরি মেলানো = hj, রমজান মোড = rz, ট্র্যাকিং শুরুর তারিখ = from)।
                        প্রতিটি ঘরের নিজস্ব সময়-ছাপ, তাই এক ঘর বদলালে অন্য ঘরের মান হারায় না
   মেলানোর নিয়ম: প্রতিটি টিকের নিজস্ব সময়-ছাপ থাকে। দুই ডিভাইসে আলাদা ওয়াক্তে টিক দিলে দুটোই থাকে।
   একই টিক দুই জায়গায় বদলালে নতুনটি থাকে। টিক তোলা হলে "তোলা হয়েছে" চিহ্ন (ঋণাত্মক সময়-ছাপ) জমা থাকে, যাতে অন্য ডিভাইসেও উঠে যায়।
   সময়-ছাপ থাকে localStorage-এর amarKajNzSync-এ: {i: শুরু হয়েছে?, m: {দিন:{"salat.fajr": ±সময়}}, v: {দিন: সার্ভারের শেষ সময়}, fg: সেটিং-ঘরের ছাপ, ft: সেটিং-ঘরের সময়, sv: সেটিং-রোয়ের সার্ভার-সময়}
   রিমাইন্ডার (amarKajPrayerRm) ও হোমের পছন্দ (amarKajHome) ইচ্ছা করেই সিঙ্ক হয় না, ওগুলো ডিভাইসভেদে আলাদা হতে পারে।
   নতুন ধরনের টিক যোগ করলে NZ_KS বা nzState-এ যোগ করুন। */

var NZ_ST="amarKajNzSync";
var NZ_KS=[["salat","amarKajSalat"],["qaza","amarKajQaza"],["nafl","amarKajNafl"]];
var NZ_FD={set:"{}",from:'""',hj:"0",rz:'"auto"'}; /* সেটিং-ঘর ও তাদের ডিফল্ট মানের ছাপ */
function nzFd(){var o={};Object.keys(NZ_FD).forEach(function(f){o[f]=NZ_FD[f]});return o}
var NZ={i:0,m:{},v:{},fg:nzFd(),ft:{},sv:0,q:0},nzT=null,nzRd=null;

function nzDayOk(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)}
function nzKeyOk(k){return typeof k==="string"&&/^[A-Za-z0-9_]{1,24}$/.test(k)}
function nzLs(k){try{var o=JSON.parse(localStorage.getItem(k)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}}
function nzCut(n){return ymd(new Date(Date.now()-n*86400000))}
function nzErr(w,e){if(typeof logErr==="function")logErr(w,e)}

function nzLoad(){try{var o=JSON.parse(localStorage.getItem(NZ_ST)||"{}");if(!o||typeof o!=="object")return;
NZ.i=o.i?1:0;NZ.m=o.m&&typeof o.m==="object"&&!Array.isArray(o.m)?o.m:{};NZ.v=o.v&&typeof o.v==="object"&&!Array.isArray(o.v)?o.v:{};
if(o.fg&&typeof o.fg==="object")Object.keys(NZ_FD).forEach(function(f){if(typeof o.fg[f]==="string")NZ.fg[f]=o.fg[f]});
if(o.ft&&typeof o.ft==="object")Object.keys(NZ_FD).forEach(function(f){if(+o.ft[f]>0)NZ.ft[f]=+o.ft[f]});
NZ.sv=+o.sv||0}catch(e){nzErr("নামাজ সিঙ্কের ছাপ পড়া",e)}}
function nzPut(){try{localStorage.setItem(NZ_ST,JSON.stringify({i:NZ.i,m:NZ.m,v:NZ.v,fg:NZ.fg,ft:NZ.ft,sv:NZ.sv}))}catch(e){nzErr("নামাজ সিঙ্কের ছাপ সংরক্ষণ",e)}}
nzLoad();

/* ফোনে এখন যে টিকগুলো আছে: {দিন:{"salat.fajr":1,...}} */
function nzState(){
var s={};
NZ_KS.forEach(function(kk){var o=nzLs(kk[1]);Object.keys(o).forEach(function(d){
if(!nzDayOk(d)||!o[d]||typeof o[d]!=="object")return;
Object.keys(o[d]).forEach(function(k){if(o[d][k]&&nzKeyOk(k))(s[d]=s[d]||{})[kk[0]+"."+k]=1})})});
var jm=nzLs("amarKajPrayerX").jm;
if(jm&&typeof jm==="object"&&!Array.isArray(jm))Object.keys(jm).forEach(function(d){
if(!nzDayOk(d)||!jm[d]||typeof jm[d]!=="object")return;
Object.keys(jm[d]).forEach(function(k){if(jm[d][k]&&nzKeyOk(k))(s[d]=s[d]||{})["jm."+k]=1})});
return s}

function nzDoc(d){var l={},m=NZ.m[d]||{};Object.keys(m).forEach(function(k){l[k]=m[k]});return{d:d,l:l}}
/* অপেক্ষা-তালিকায় দিনের পুরো তথ্য তোলা; সময় সবসময় সার্ভারের শেষ সময়ের চেয়ে বেশি রাখা হয় */
function nzQueue(d,ts){if(!Object.keys(NZ.m[d]||{}).length)return;
addOp({id:"__nz-"+d,ts:ts||Math.max(Date.now(),(NZ.v[d]||0)+1),type:"upsert",task:nzDoc(d)})}

/* সেটিংয়ের চারটি ঘর, ফোনে এখন যা আছে */
function nzFields(){
var x=nzLs("amarKajPrayerX"),f=null;try{f=localStorage.getItem("amarKajSalatFrom")}catch(e){}
return{set:nzLs("amarKajPrayer"),from:nzDayOk(f)?f:"",hj:typeof x.hj==="number"&&isFinite(x.hj)?x.hj:0,rz:x.rz==="on"||x.rz==="off"?x.rz:"auto"}}
/* সার্ভারে যায় শুধু সেই ঘরগুলো, যেগুলো কখনো বদলানো হয়েছে (সময়-ছাপ আছে) */
function nzQueueSet(cur,ts){
var v={},t={};Object.keys(NZ_FD).forEach(function(f){if(NZ.ft[f]>0){v[f]=cur[f];t[f]=NZ.ft[f]}});
if(!Object.keys(t).length)return;
addOp({id:"__nzs",ts:ts||Math.max(Date.now(),NZ.sv+1),type:"upsert",task:{v:v,t:t}})}
function nzScanSet(){
var cur=nzFields(),now=Date.now(),ch=false;
Object.keys(NZ_FD).forEach(function(f){
var sg=JSON.stringify(cur[f]);if(sg===NZ.fg[f])return;
NZ.fg[f]=sg;NZ.ft[f]=NZ.i?Math.max(now,(NZ.ft[f]||0)+1):Math.max(NZ.ft[f]||0,1);ch=true});
if(ch)nzQueueSet(cur);
return ch}

/* ফোনের টিকের সঙ্গে সময়-ছাপ মিলিয়ে দেখা: যা বদলেছে তা অপেক্ষা-তালিকায় যায়। কিছু বদলালে true ফেরত দেয়।
   প্রথমবার (i=0) আগে থেকে থাকা টিকগুলো "পুরোনো" (সময় ১) ধরা হয়, তাই অন্য ডিভাইসের আসল কাজ সেগুলোর ওপরে জেতে। */
function nzScan(){
var s=nzState(),now=Date.now(),ts=NZ.i?now:1,dirty={},cut=nzCut(300),any=false;
Object.keys(s).forEach(function(d){var m=NZ.m[d]||(NZ.m[d]={});
Object.keys(s[d]).forEach(function(k){if(!(m[k]>0)){m[k]=Math.max(ts,Math.abs(m[k]||0)+1);dirty[d]=1}})});
Object.keys(NZ.m).forEach(function(d){
if(d<cut){delete NZ.m[d];delete NZ.v[d];return}
var m=NZ.m[d];
Object.keys(m).forEach(function(k){if(m[k]>0&&!(s[d]&&s[d][k])){m[k]=-Math.max(now,m[k]+1);dirty[d]=1}})});
Object.keys(dirty).forEach(function(d){nzQueue(d);any=true});
if(nzScanSet())any=true;
var first=!NZ.i;NZ.i=1;
if(any||first)nzPut();
return any}

/* লগইনের পর প্রথমবার: এই ফোনের সব নামাজের তথ্য সার্ভারে পাঠানোর জন্য তোলা */
function nzSeed(){
nzScan();
Object.keys(NZ.m).forEach(function(d){nzQueue(d)});
nzQueueSet(nzFields())}

/* অন্য অ্যাকাউন্টে গেলে এই ফোনের নামাজের টিক মুছে ফেলা (কাজের তালিকার মতোই)।
   জেলা-পদ্ধতির মতো সেটিং থাকে, কিন্তু "পুরোনো" (সময় ১) ধরা হয়, যাতে নতুন অ্যাকাউন্টের নিজের সেটিং থাকলে সেটাই জেতে */
function nzReset(){
NZ.q=1;
try{["amarKajSalat","amarKajQaza","amarKajNafl","amarKajSalatFrom"].forEach(function(k){localStorage.removeItem(k)});
var x=nzLs("amarKajPrayerX");delete x.jm;localStorage.setItem("amarKajPrayerX",JSON.stringify(x))}catch(e){nzErr("নামাজের তথ্য মোছা",e)}
NZ.i=1;NZ.m={};NZ.v={};NZ.sv=0;NZ.fg=nzFd();NZ.ft={};
var cur=nzFields();
Object.keys(NZ_FD).forEach(function(f){var sg=JSON.stringify(cur[f]);if(sg!==NZ_FD[f]){NZ.fg[f]=sg;NZ.ft[f]=1}});
nzPut();NZ.q=0;nzRedraw()}

function nzClean(l){
if(!l||typeof l!=="object"||Array.isArray(l))return null;
var o={},n=0;
Object.keys(l).forEach(function(k){
if(++n>80||!/^(salat|qaza|nafl|jm)\.[A-Za-z0-9_]{1,24}$/.test(k))return;
var v=l[k];if(typeof v==="number"&&isFinite(v)&&v!==0)o[k]=v});
return o}

/* সময়-ছাপ অনুযায়ী ফোনের টিক বসানো (শুধু এই একটি দিন) */
function nzWrite(d){
var m=NZ.m[d]||{};NZ.q=1;
try{
NZ_KS.concat([["jm","amarKajPrayerX"]]).forEach(function(kk){
var o=nzLs(kk[1]),isx=kk[0]==="jm",before=JSON.stringify(o),pre=kk[0]+".",tgt,day;
if(isx){if(!o.jm||typeof o.jm!=="object"||Array.isArray(o.jm))o.jm={};tgt=o.jm}else tgt=o;
day=tgt[d]&&typeof tgt[d]==="object"&&!Array.isArray(tgt[d])?tgt[d]:{};
Object.keys(m).forEach(function(k){if(k.indexOf(pre)!==0)return;var n=k.slice(pre.length);if(m[k]>0)day[n]=1;else delete day[n]});
if(Object.keys(day).length)tgt[d]=day;else delete tgt[d];
var after=JSON.stringify(o);if(after!==before)localStorage.setItem(kk[1],after)})
}catch(e){nzErr("নামাজের টিক সিঙ্ক",e)}
NZ.q=0}

/* স্ক্রিন ও মেমরির কপি নতুন করে পড়া */
function nzRedraw(){clearTimeout(nzRd);nzRd=setTimeout(function(){NZ.q=1;try{if(typeof pxReload==="function")pxReload()}catch(e){nzErr("নামাজ পাতা নতুন করা",e)}NZ.q=0},60)}

/* সার্ভার থেকে একটি রো এলে (pull.js-এর applyRemote থেকে ডাকা হয়) */
function nzRemote(r){
if(!r||typeof r.id!=="string")return false;
if(r.id==="__nzs")return nzSetRemote(r);
var d=r.id.slice(5);
if(r.deleted||!r.data||!nzDayOk(d)||r.data.d!==d||d<nzCut(400))return false;
var rl=nzClean(r.data.l);if(!rl)return false;
var m=NZ.m[d]||(NZ.m[d]={}),ch=false,push=false,k,ru=+r.updated_at||0;
NZ.v[d]=Math.max(NZ.v[d]||0,ru);
for(k in rl)if(Math.abs(rl[k])>Math.abs(m[k]||0)){m[k]=rl[k];ch=true}
for(k in m)if(Math.abs(m[k])>Math.abs(rl[k]||0))push=true;
if(ch)nzWrite(d);
if(push)nzQueue(d,Math.max(Date.now(),ru+1));
else outbox=outbox.filter(function(o){return o.id!==r.id});
nzPut();
if(ch)nzRedraw();
return ch}

function nzFieldClean(f,v){
if(f==="set"){var c=typeof pxSan==="function"?pxSan(v,0,{n:0}):null;return c&&typeof c==="object"&&!Array.isArray(c)?c:undefined}
if(f==="from")return v===""||nzDayOk(v)?v:undefined;
if(f==="hj")return typeof v==="number"&&isFinite(v)?Math.max(-2,Math.min(2,Math.round(v))):undefined;
return v==="on"||v==="off"||v==="auto"?v:undefined}
function nzFieldWrite(f,val,fin){
if(f==="set")localStorage.setItem("amarKajPrayer",JSON.stringify(val));
else if(f==="from"){if(fin)localStorage.setItem("amarKajSalatFrom",fin);else localStorage.removeItem("amarKajSalatFrom")}
else{var x=nzLs("amarKajPrayerX");x[f]=val;localStorage.setItem("amarKajPrayerX",JSON.stringify(x))}}

/* সেটিংয়ের রো: প্রতিটি ঘর আলাদা করে, যে ঘরের সময়-ছাপ নতুন সেটি নেওয়া হয় */
function nzSetRemote(r){
var d=r.data;
if(r.deleted||!d||typeof d!=="object"||!d.v||typeof d.v!=="object"||!d.t||typeof d.t!=="object")return false;
var ru=+r.updated_at||0,ch=false,push=false;
NZ.sv=Math.max(NZ.sv,ru);
NZ.q=1;
try{Object.keys(NZ_FD).forEach(function(f){
var rt=+d.t[f]||0,lt=NZ.ft[f]||0,val=rt>0?nzFieldClean(f,d.v[f]):undefined;
if(val===undefined){if(lt>0)push=true;return}
if(rt>lt){
var fin=val,lf=null;
if(f==="from"){try{lf=localStorage.getItem("amarKajSalatFrom")}catch(e){}if(nzDayOk(lf)&&(!val||lf<val))fin=lf} /* ট্র্যাকিং শুরুর তারিখ: আগেরটি */
nzFieldWrite(f,val,fin);NZ.fg[f]=JSON.stringify(val);NZ.ft[f]=rt;ch=true}
else if(lt>rt)push=true})}
catch(e){nzErr("নামাজের সেটিং সিঙ্ক",e)}
NZ.q=0;
if(push)nzQueueSet(nzFields(),Math.max(Date.now(),ru+1));
else outbox=outbox.filter(function(o){return o.id!=="__nzs"});
nzPut();
if(ch)nzRedraw();
return ch}

/* নামাজের চাবিতে কিছু লেখা বা মোছা হলেই (যেখান থেকেই হোক, ব্যাকআপ ফেরানো সহ) টিক মিলিয়ে দেখা ও সিঙ্কে পাঠানো */
(function(){try{
var W={amarKajSalat:1,amarKajQaza:1,amarKajNafl:1,amarKajSalatFrom:1,amarKajPrayer:1,amarKajPrayerX:1},P=Storage.prototype,sI=P.setItem,rI=P.removeItem;
function hit(k){
if(W[k]!==1||NZ.q||typeof loaded==="undefined"||!loaded)return;
try{nzScan()}catch(e){nzErr("নামাজ সিঙ্ক",e)}
clearTimeout(nzT);nzT=setTimeout(function(){if(typeof save==="function")save()},0)}
P.setItem=function(k){sI.apply(this,arguments);if(this===localStorage)hit(k)};
P.removeItem=function(k){rI.apply(this,arguments);if(this===localStorage)hit(k)}
}catch(e){nzErr("নামাজ সিঙ্ক চালু",e)}})();
