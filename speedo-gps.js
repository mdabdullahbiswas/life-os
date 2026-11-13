/* আমার কাজ · speedo-gps.js — speedo.js-এর অংশ 2/6: জিপিএস: আছে কি না, অনুমতি, watchPosition, সিগন্যাল (৭.২, ৭.৩)। speedo-data.js-এর পরে, উপরের ক্রমে লোড হবে। */

/* ───── ধাপ ৭.২.১: জিপিএস আছে কি না ─────
   ব্রাউজারে navigator.geolocation আছে কি না দেখা। ট্রিপের জন্য তিনটি ফাংশন দরকার: watchPosition (চলার সময় বিন্দু পাওয়া, ৭.৩.১), clearWatch (থামানো), getCurrentPosition (শুরুর আগে অবস্থা যাচাই)।
   একটিও না থাকলে false: তখন স্পিডোমিটার চলবে না, পর্দায় বাংলায় কারণ দেখানো হবে (৭.২.২-এর বার্তার সঙ্গে)।
   এটা শুধু "ব্রাউজার জিপিএস চেনে কি না" বলে। ফোনের জিপিএস চালু আছে কি না, অনুমতি পাওয়া গেছে কি না, https কি না, তা আলাদা ধাপে (৭.২.২, ৭.২.৪)।
   কিছু গোপনীয়তার এক্সটেনশন বা সীমাবদ্ধ পরিবেশে navigator.geolocation পড়তেই ত্রুটি ছোড়ে, তাই try/catch: ত্রুটি হলে false। কিছু লেখে না, ত্রুটি logErr-এও জমে না (এটা ভুল নয়, অক্ষমতা)। */
function spHasGps(){
try{
var g=typeof navigator!=="undefined"&&navigator?navigator.geolocation:null;
return !!g&&typeof g.watchPosition==="function"&&typeof g.clearWatch==="function"&&typeof g.getCurrentPosition==="function"}
catch(e){return false}}

/* ───── ধাপ ৭.২.২: https বা localhost যাচাই, না চললে বাংলায় কারণ ─────
   ব্রাউজার জিপিএস শুধু "নিরাপদ প্রসঙ্গে" (secure context) দেয়: https ঠিকানা, অথবা localhost। সাধারণ http ঠিকানায় navigator.geolocation থাকে ঠিকই, কিন্তু চাইলেই ব্যর্থ হয়, তাই আগে থেকে ধরা দরকার।
   spSecure()     নিরাপদ কি না (true/false)। window.isSecureContext থাকলে সেটাই (https, localhost ও 127.0.0.1 ধরে), না থাকলে (পুরোনো ব্রাউজার) location দেখে নিজে মেলানো। ত্রুটি হলে false।
   spGpsProblem() জিপিএস চালানোর পথে বাধা থাকলে {code, msg}, নইলে null। code: "insecure" = নিরাপদ ঠিকানা নয়, "nogps" = ব্রাউজারে জিপিএস নেই। msg = পর্দায় দেখানোর বাংলা কারণ।
   আগে নিরাপদ কি না দেখা হয়, তারপর জিপিএস আছে কি না: কারণ http ঠিকানায় জিপিএস-এর বস্তু থাকে, তাই আসল কারণ "নিরাপদ নয়"।
   অনুমতির অবস্থা (দেওয়া/বন্ধ) এখানে নয়, সেটা ৭.২.৪-এ। */
var SP_MSG_INSECURE="জিপিএস শুধু নিরাপদ ঠিকানায় (https) চলে। এই পাতা নিরাপদ ঠিকানায় খোলা নেই। অ্যাপটি https দিয়ে শুরু হওয়া ঠিকানা থেকে খুলুন।";
var SP_MSG_NOGPS="এই ব্রাউজার বা ফোনে জিপিএস সমর্থন নেই। অন্য ব্রাউজারে (যেমন Chrome) খুলে দেখুন।";

function spSecure(){
try{
if(typeof isSecureContext==="boolean")return isSecureContext;
if(typeof location==="undefined"||!location)return false;
var h=location.hostname;
return location.protocol==="https:"||h==="localhost"||h==="127.0.0.1"||h==="[::1]"||h==="::1"}
catch(e){return false}}

function spGpsProblem(){
if(!spSecure())return {code:"insecure",msg:SP_MSG_INSECURE};
if(!spHasGps())return {code:"nogps",msg:SP_MSG_NOGPS};
return null}

/* ───── ধাপ ৭.২.৩: Wake Lock (স্ক্রিন জাগিয়ে রাখা) আছে কি না ─────
   ট্রিপ চলার সময় স্ক্রিন বন্ধ হলে ব্রাউজার জিপিএস থামিয়ে দেয়, তাই navigator.wakeLock দিয়ে স্ক্রিন জাগিয়ে রাখব (সেটিংয়ের wl, ৭.১.৫)। সব ব্রাউজারে এটা নেই (পুরোনো ব্রাউজার, কিছু সীমাবদ্ধ পরিবেশ), আর নিরাপদ ঠিকানা (https) ছাড়াও পাওয়া যায় না।
   spHasWakeLock()   navigator.wakeLock.request ফাংশন আছে কি না (true/false)। ত্রুটি হলে false।
   spWakeProblem()   না থাকলে {code:"nowake", msg} (msg = বিকল্প পথের বাংলা বার্তা), থাকলে null।
   এটা জিপিএসের মতো "চলবে না" নয়, শুধু সতর্কতা: ট্রিপ চলবে, কিন্তু স্ক্রিন নিজে চালু রাখতে হবে। তাই spGpsProblem-এর সঙ্গে মেশানো হয়নি।
   আসলে স্ক্রিন জাগানো (request) ও ছাড়া ৭.৬.২-এ। এখানে শুধু আছে কি না দেখা। */
var SP_MSG_NOWAKE="এই ব্রাউজারে স্ক্রিন জাগিয়ে রাখার সুবিধা নেই। ট্রিপ চলার সময় ফোনের স্ক্রিন নিজে চালু রাখুন (ফোনের সেটিংয়ে স্ক্রিন বন্ধ হওয়ার সময় বাড়িয়ে দিতে পারেন), নইলে রেকর্ড থেমে যেতে পারে।";

function spHasWakeLock(){
try{
var w=typeof navigator!=="undefined"&&navigator?navigator.wakeLock:null;
return !!w&&typeof w.request==="function"}
catch(e){return false}}

function spWakeProblem(){
return spHasWakeLock()?null:{code:"nowake",msg:SP_MSG_NOWAKE}}

/* ───── ধাপ ৭.২.৪: অনুমতির অবস্থা পড়া ─────
   অবস্থা চারটির একটি (কোড):
     "ok"      দেওয়া আছে (granted)
     "ask"     এখনো চাওয়া হয়নি (prompt): প্রথম ট্রিপে ব্রাউজার জিজ্ঞেস করবে, তার আগে ৭.২.৫-এর ব্যাখ্যার কার্ড দেখানো হবে
     "off"     বন্ধ করা আছে (denied): ব্রাউজার আর জিজ্ঞেস করবে না, ফোনের সেটিংয়ে চালু করতে হবে (৭.২.৬)
     "unknown" জানা যাচ্ছে না: ব্রাউজারে Permissions API নেই (কিছু পুরোনো iOS Safari) বা ত্রুটি/সময় শেষ। তখন "ask"-এর মতোই এগোনো, আসল ফল ট্রিপ শুরুর সময় জিপিএস ইঞ্জিন জানাবে (৭.৩.৩)।
   spPermState(cb)  অবস্থা ব্রাউজারের কাছে অ্যাসিঙ্ক জিজ্ঞেস করা হয়, তাই কলব্যাক: cb(কোড) ঠিক একবার ডাকা হয়, সবসময় (ত্রুটি বা ঝুলে গেলেও SP_PERM_WAIT ms পরে "unknown")। কখনো ত্রুটি ছোড়ে না, cb-তে ত্রুটি হলে logErr।
   spPermWatch(cb)  অনুমতি অ্যাপ খোলা থাকতেই বদলালে (ব্যবহারকারী সেটিংয়ে গিয়ে চালু করলেন) cb(নতুন কোড) ডাকে। ফেরত: থামানোর ফাংশন। Permissions API না থাকলে কিছু করে না।
   এই ধাপে অনুমতি চাওয়া হয় না, শুধু অবস্থা পড়া হয়। চাওয়া হবে ৭.৩.১-এ ট্রিপ শুরুর সময়। */
var SP_PERM_WAIT=3000;
var SP_PERM_BN={ok:"দেওয়া আছে",ask:"এখনো চাওয়া হয়নি",off:"বন্ধ করা আছে",unknown:"জানা যাচ্ছে না"};

function spPermMap(s){return s==="granted"?"ok":s==="prompt"?"ask":s==="denied"?"off":"unknown"}
/* Permissions API-তে geolocation জিজ্ঞেস করা: ফেরত thenable বা null (সমর্থন নেই/ত্রুটি) */
function spPermQuery(){
try{
var p=typeof navigator!=="undefined"&&navigator?navigator.permissions:null;
if(!p||typeof p.query!=="function")return null;
var q=p.query({name:"geolocation"});
return q&&typeof q.then==="function"?q:null}
catch(e){return null}}

function spPermState(cb){
var done=false,tm=null;
function fin(v){
if(done)return;done=true;
if(tm!==null&&typeof clearTimeout==="function")clearTimeout(tm);
try{cb(v)}catch(e){spErr("অনুমতির অবস্থা",e)}}
var q=spPermQuery();
if(!q){fin("unknown");return}
if(typeof setTimeout==="function")tm=setTimeout(function(){tm=null;fin("unknown")},SP_PERM_WAIT);
try{q.then(function(r){fin(spPermMap(r&&r.state))},function(){fin("unknown")})}
catch(e){fin("unknown")}}

function spPermWatch(cb){
var stopped=false,st=null,h=null,q=spPermQuery();
if(!q)return function(){};
try{
q.then(function(r){
if(stopped||!r)return;
st=r;h=function(){if(!stopped)try{cb(spPermMap(r.state))}catch(e){spErr("অনুমতির পরিবর্তন",e)}};
if(typeof r.addEventListener==="function")r.addEventListener("change",h);else r.onchange=h},function(){})}
catch(e){}
return function(){
stopped=true;
try{if(st&&h){if(typeof st.removeEventListener==="function")st.removeEventListener("change",h);else st.onchange=null}}catch(e){}}}

/* ───── ধাপ ৭.২.৫: অনুমতির আগের ব্যাখ্যার কার্ড ─────
   ব্রাউজারের অনুমতির প্রশ্ন একবার "না" বললে আর ফেরানো যায় না (৭.২.৬-এ সেটিংয়ে গিয়ে চালু করতে হয়), তাই প্রশ্নের আগে নিজেদের সহজ বাংলা কার্ড: কেন লাগবে, কোথাও পাঠানো হয় কি না, প্রশ্ন এলে কী বাছবেন।
   spPermCardNeeded(অবস্থা, সেটিং)  কার্ড দেখানো দরকার কি না: অবস্থা "ask" হলে হ্যাঁ। "unknown" হলে (জানার উপায় নেই) শুধু যতক্ষণ সেটিংয়ের ex false, অর্থাৎ একবারও "বুঝেছি" চাপা হয়নি। "ok" বা "off" হলে না (দেওয়া আছে, আর বন্ধ থাকলে কার্ড নয়, ৭.২.৬-এর নির্দেশ)।
   spPermCard(onGo, onNo)  কার্ডের উপাদান (div.card) বানিয়ে ফেরত দেয়, পাতায় বসানো ডাকনেওয়ালার কাজ। বাটন দুটি, বিদ্যমান ক্লাসেই (card, acts, primary, ghost), নতুন CSS লাগে না:
        "বুঝেছি, চালিয়ে যান" → সেটিংয়ে ex=true রেখে onGo() ডাকে (আসল অনুমতি চাওয়া ও ট্রিপ শুরু ডাকনেওয়ালার দায়, ৭.৩.১/৭.৬.২)
        "এখন নয়" → onNo() ডাকে, কিছু রাখে না (পরের বার আবার দেখাবে)
      যেকোনো একটি একবারই কাজ করে (দুবার চাপলেও), এরপর দুটি বাটনই বন্ধ।
   লেখার সত্যতা: "অবস্থান কোথাও পাঠানো হয় না" তখনই সত্য যতক্ষণ পথের বিন্দু ফোনেই থাকে (৭.১১.১০-এ ঠিক হয়েছে: শুধু সারসংক্ষেপ সিঙ্ক হয়, SP_SYNC_KEYS-এ কোনো স্থানাঙ্ক নেই, তাই লেখাটি সত্যই থাকে)। সিঙ্কে বিন্দু যোগ করলে বা ৭.১২.৪ (জায়গার নাম) চালু করলে এই লেখা বদলাতে হবে। */
var SP_PERM_TXT={
title:"জিপিএসের অনুমতি কেন লাগবে?",
why:"গতি, দূরত্ব আর পথ মাপতে ফোনের জিপিএস লাগে। এটা শুধু ট্রিপ চালু থাকার সময় ব্যবহার হয়।",
priv:"আপনার অবস্থান কোথাও পাঠানো হয় না। পথ শুধু এই ফোনে জমা থাকে।",
how:"পরের ধাপে ফোন জিজ্ঞেস করবে। \"অনুমতি দিন\" (Allow) চাপুন। \"সঠিক\" (Precise) অবস্থান বেছে নিন, \"আনুমানিক\" (Approximate) দিলে গতি ঠিক আসবে না।",
go:"বুঝেছি, চালিয়ে যান",no:"এখন নয়"};

function spPermCardNeeded(state,cfg){
if(state==="ask")return true;
return state==="unknown"&&!(cfg&&cfg.ex===true)}

function spEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

function spPermCard(onGo,onNo){
var T=SP_PERM_TXT,c=spEl("div","card sp-perm");
c.appendChild(spEl("h2",null,T.title));
c.appendChild(spEl("p",null,T.why));
c.appendChild(spEl("p",null,T.priv));
c.appendChild(spEl("p",null,T.how));
var a=spEl("div","acts"),no=spEl("button","ghost",T.no),go=spEl("button","primary",T.go);
no.type=go.type="button";
a.appendChild(no);a.appendChild(go);c.appendChild(a);
var used=false;
function lock(){used=true;no.disabled=go.disabled=true}
go.addEventListener("click",function(){
if(used)return;lock();
spCfgSet({ex:true});
if(typeof onGo==="function")onGo()});
no.addEventListener("click",function(){
if(used)return;lock();
if(typeof onNo==="function")onNo()});
return c}

/* ───── ধাপ ৭.২.৬: অনুমতি বন্ধ থাকলে ফোনের সেটিংয়ে চালুর নির্দেশ ─────
   অবস্থা "off" (৭.২.৪) হলে ব্রাউজার আর অনুমতি চাইবে না, ব্যবহারকারীকেই সেটিংয়ে গিয়ে চালু করতে হবে। তাই ধাপে ধাপে বাংলা নির্দেশের কার্ড।
   spPlatform()      "ios" | "android" | "other" (ব্রাউজারের userAgent দেখে; iPad যেটা Mac সেজে আসে সেটিও ধরা হয়)
   spOffSteps(প্ল্যাটফর্ম)  [{h: শিরোনাম, s: [ধাপ, ...]}, ...]। "ios" হলে শুধু iPhone, "android" হলে শুধু Android, "other" হলে দুটোই।
   spOffCard(onOk, onClose)  কার্ডের উপাদান (div.card) ফেরত দেয়, পাতায় বসানো ডাকনেওয়ালার কাজ (বিদ্যমান ক্লাস card, acts, primary, ghost, sum):
        "আবার যাচাই করুন" → অনুমতির অবস্থা আবার পড়ে (spPermState)। "off" না থাকলে onOk(অবস্থা) ডাকে; এখনো "off" হলে কার্ডেই "এখনো বন্ধ আছে" লেখা দেখায় আর বাটন আবার চালু হয়।
        "পরে করব" → onClose() ডাকে।
   ডাকনেওয়ালা চাইলে আগে spPermWatch (৭.২.৪) দিয়ে অনুমতি বদলালেই নিজে এগোতে পারে; বাটনটা তার বিকল্প, কারণ সব ব্রাউজার "change" ঘটনা দেয় না।
   ধাপগুলোর লেখা ব্রাউজার ও ফোনের সংস্করণভেদে সামান্য আলাদা হতে পারে (মেনুর নাম বদলায়), তাই প্রতিটি ইংরেজি নামও বন্ধনীতে। */
var SP_OFF_TXT={
title:"জিপিএসের অনুমতি বন্ধ আছে",
intro:"ফোন আপনার আগের উত্তর মনে রেখেছে, তাই আর জিজ্ঞেস করছে না। ফোনের সেটিং থেকে চালু করতে হবে।",
android:{h:"Android (Chrome)",s:[
"১. আগে ফোনের লোকেশন (জিপিএস) চালু আছে কি না দেখুন: উপরের পর্দা নামিয়ে \"লোকেশন\" বাটনটি চালু করুন।",
"২. Chrome-এ ঠিকানার বাঁ পাশের আইকনে চাপুন, তারপর \"অনুমতি\" (Permissions)।",
"৩. \"লোকেশন\" (Location) চালু করুন বা \"অনুমতি দিন\" (Allow) বেছে নিন।",
"না পেলে: Chrome-এর ⋮ মেনু → \"সেটিংস\" (Settings) → \"সাইট সেটিংস\" (Site settings) → \"লোকেশন\" (Location), তালিকা থেকে এই সাইট বেছে অনুমতি দিন।"]},
ios:{h:"iPhone (Safari বা Chrome)",s:[
"১. ফোনের \"সেটিংস\" (Settings) → \"গোপনীয়তা ও নিরাপত্তা\" (Privacy & Security) → \"লোকেশন সার্ভিস\" (Location Services) চালু করুন।",
"২. একই তালিকায় আপনার ব্রাউজার (\"Safari ওয়েবসাইট\" বা Chrome) বেছে \"অ্যাপ ব্যবহারের সময়\" (While Using the App) দিন। \"সঠিক অবস্থান\" (Precise Location) চালু রাখুন।"]},
foot:"তারপর এই পাতায় ফিরে \"আবার যাচাই করুন\" চাপুন।",
again:"আবার যাচাই করুন",later:"পরে করব",
still:"এখনো বন্ধ আছে। সেটিং বদলানোর পর আবার চেষ্টা করুন।"};

function spPlatform(){
try{
var u=typeof navigator!=="undefined"&&navigator&&navigator.userAgent?String(navigator.userAgent):"";
if(/iPhone|iPad|iPod/i.test(u))return "ios";
if(typeof navigator!=="undefined"&&navigator&&navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)return "ios";
if(/Android/i.test(u))return "android"}
catch(e){}
return "other"}

function spOffSteps(pl){
var T=SP_OFF_TXT;
if(pl==="ios")return [T.ios];
if(pl==="android")return [T.android];
return [T.android,T.ios]}

function spOffCard(onOk,onClose){
var T=SP_OFF_TXT,c=spEl("div","card sp-off");
c.appendChild(spEl("h2",null,T.title));
c.appendChild(spEl("p",null,T.intro));
spOffSteps(spPlatform()).forEach(function(g){
c.appendChild(spEl("b",null,g.h));
g.s.forEach(function(x){c.appendChild(spEl("p",null,x))})});
c.appendChild(spEl("p",null,T.foot));
var st=spEl("small","sum","");c.appendChild(st);
var a=spEl("div","acts"),later=spEl("button","ghost",T.later),again=spEl("button","primary",T.again);
later.type=again.type="button";
a.appendChild(later);a.appendChild(again);c.appendChild(a);
var busy=false;
again.addEventListener("click",function(){
if(busy)return;busy=true;again.disabled=true;st.textContent="";
spPermState(function(s){
busy=false;again.disabled=false;
if(s==="off"){st.textContent=T.still;return}
if(typeof onOk==="function")onOk(s)})});
later.addEventListener("click",function(){if(typeof onClose==="function")onClose()});
return c}

/* ───── ধাপ ৭.৩.১: watchPosition শুরু ও বন্ধ ─────
   জিপিএস ইঞ্জিনের প্রথম ধাপ: ব্রাউজারের কাছে "অবস্থান বদলালেই জানাও" বলা (watchPosition) আর থামানো (clearWatch)। একসঙ্গে একটিই জিপিএস নজর চলে।
   spGpsStart(onPos, onErr)  নজর শুরু। সফল হলে true। এগোয় না (false, কিছু ডাকে না) যদি: আগে থেকেই চলছে, বা spGpsProblem()-এ বাধা আছে (https নয়/জিপিএস নেই, ৭.২.২)। watchPosition ত্রুটি ছুঁড়লে logErr আর false।
        onPos(position)  প্রতিটি নতুন অবস্থানে, ব্রাউজারের কাঁচা GeolocationPosition দিয়ে। কাঁচা মান বস্তুতে রূপান্তর ৭.৩.২-এ।
        onErr(error)     ব্রাউজারের কাঁচা GeolocationPositionError দিয়ে (code ১ = অনুমতি নেই, ২ = সিগন্যাল নেই, ৩ = সময় শেষ)। ধরন আলাদা করা ৭.৩.৩-এ। ত্রুটির পরও নজর চলতে থাকে (সময় শেষ হলে পরেরটা আবার চেষ্টা হয়), থামাতে হলে spGpsStop।
        দুটি কলব্যাকের যেকোনোটিতে ত্রুটি হলে logErr, নজর ভাঙে না।
   spGpsStop()  নজর বন্ধ। চলছিল হলে true, নইলে false। বন্ধের পর আসা দেরির কলব্যাক উপেক্ষা করা হয়।
   spGpsOn()    নজর চলছে কি না।
   অনুমতি "ask" থাকলে ব্রাউজার spGpsStart-এর প্রথম watchPosition-এই প্রশ্ন করে (৭.২.৫-এর কার্ডের পর)। উত্তর "না" হলে onErr-এ code ১ আসে।
   সেটিংস: enableHighAccuracy: true (জিপিএস চিপ, বেশি ব্যাটারি কিন্তু গতির জন্য জরুরি), maximumAge: 0 (পুরোনো জমানো অবস্থান নয়), timeout: SP_GPS_TIMEOUT ms (দুর্বল সিগন্যালে অপেক্ষা)। */
var SP_GPS_TIMEOUT=20000;
var spGpsId=null,spGpsGen=0;

function spGpsOn(){return spGpsId!==null}

function spGpsStart(onPos,onErr){
if(spGpsId!==null||spGpsProblem())return false;
var gen=++spGpsGen;
function live(){return spGpsId!==null&&gen===spGpsGen}
try{
var id=navigator.geolocation.watchPosition(
function(p){if(!live())return;try{if(typeof onPos==="function")onPos(p)}catch(e){spErr("জিপিএসের অবস্থান",e)}},
function(er){if(!live())return;try{if(typeof onErr==="function")onErr(er)}catch(e){spErr("জিপিএসের ত্রুটি",e)}},
{enableHighAccuracy:true,maximumAge:0,timeout:SP_GPS_TIMEOUT});
spGpsId=(id===undefined||id===null)?-1:id;
return true}
catch(e){spErr("জিপিএস শুরু",e);return false}}

function spGpsStop(){
if(spGpsId===null)return false;
var id=spGpsId;spGpsId=null;spGpsGen++;
try{if(id!==-1)navigator.geolocation.clearWatch(id)}catch(e){spErr("জিপিএস বন্ধ",e)}
return true}

/* ───── ধাপ ৭.৩.২: প্রতিটি নতুন বিন্দু একটি পরিষ্কার অবজেক্টে ─────
   ব্রাউজারের কাঁচা GeolocationPosition (onPos-এ আসে, ৭.৩.১) থেকে সরল বস্তু বানানো, যাতে পরের সব ধাপ (সিগন্যালের মান ৭.৩.৪, ছাঁটাই ৭.৫, হিসাব ৭.৪, সংরক্ষণ ৭.১.২) কাঁচা বস্তুর অদ্ভুততা না জেনেই কাজ করে।
   spFix(position) → {lat, lng, t, acc, v, hd, alt} অথবা null। ইনপুট বদলায় না, প্রতিবার নতুন বস্তু।
     lat, lng  অক্ষাংশ/দ্রাঘিমাংশ, কাঁচা নির্ভুলতায় (গোল করা নয়; হিসাবের জন্য পুরো মান, ৬ ঘরে গোল সংরক্ষণের সময় spPt করে)   [আবশ্যক]
     t         বিন্দুর সময়, পরম মিলিসেকেন্ড। ব্রাউজারের timestamp বৈধ না হলে (অনুপস্থিত/অসম্ভব) এখনকার সময়
     acc       সঠিকতা, মিটারে (ঠিক কত মিটারের মধ্যে)। জানা না থাকলে বা ০/ঋণাত্মক/অসীম হলে null (খারাপ ধরে নেওয়া ৭.৩.৪-৭.৫.১-এর কাজ, এখানে নয়)
     v         জিপিএসের নিজের গতি, মি/সে-তে। null হলে (ফোন দেয়নি, বা iOS-এর -১) null; ০..SP_VMAX-এর বাইরে হলেও null। ০ বৈধ (থেমে আছে)
     hd        জিপিএসের দিক, ডিগ্রি ০..<৩৬০ (৩৬০ = ০)। থেমে থাকলে ব্রাউজার NaN/null দেয়, তখন null
     alt       উচ্চতা, মিটারে (-৫০০..৯০০০), না থাকলে বা সীমার বাইরে null (৭.১২.৭-এর জন্য)
   null ফেরত দেয় যদি: position বা coords না থাকে, lat/lng সংখ্যা না হয় বা সীমার (-৯০..৯০, -১৮০..১৮০) বাইরে হয়, অথবা ঠিক ০,০ হয় (ফোন ভুল করে দেয়, spCleanPt-এর মতোই)। কখনো ত্রুটি ছোড়ে না।
   null মানে "এই বিন্দু ব্যবহার করা যাবে না", ত্রুটি নয়, তাই logErr-এ যায় না। ডাকনেওয়ালা null পেলে বিন্দু ফেলে দেবে। */
var SP_ALT_MIN=-500,SP_ALT_MAX=9000;

/* সংখ্যা lo..hi-এর মধ্যে হলে সেটি (গোল না করে), নইলে null */
function spRange(v,lo,hi){return typeof v==="number"&&isFinite(v)&&v>=lo&&v<=hi?v:null}

function spFix(p){
try{
if(!p||typeof p!=="object")return null;
var c=p.coords;
if(!c||typeof c!=="object")return null;
var la=spRange(c.latitude,-90,90),lo=spRange(c.longitude,-180,180);
if(la===null||lo===null||(la===0&&lo===0))return null;
var acc=spRange(c.accuracy,0,Infinity);
var hd=spRange(c.heading,0,360);
return {lat:la,lng:lo,
t:spTime(p.timestamp)||Date.now(),
acc:acc>0?acc:null,
v:spRange(c.speed,0,SP_VMAX),
hd:hd===null?null:(hd===360?0:hd),
alt:spRange(c.altitude,SP_ALT_MIN,SP_ALT_MAX)}}
catch(e){return null}}

/* ───── ধাপ ৭.৩.৩: ত্রুটির ধরন আলাদা করা ─────
   ব্রাউজারের কাঁচা GeolocationPositionError (onErr-এ আসে, ৭.৩.১) থেকে তিন ধরনের পরিষ্কার ফল, কারণ প্রতিটিতে করণীয় আলাদা।
   spGpsErr(error) → {code, msg, fatal}। কখনো ত্রুটি ছোড়ে না, ইনপুট বদলায় না, সবসময় একটি বস্তু ফেরত দেয়।
     code   "denied"   (ব্রাউজারের code ১) অনুমতি নেই: ব্যবহারকারী "না" বলেছেন বা সেটিংয়ে বন্ধ। নিজে ঠিক হবে না।
            "nosignal" (code ২) সিগন্যাল নেই: ফোনের লোকেশন বন্ধ, বা সুড়ঙ্গ/ঘরের ভেতর/দুর্বল আকাশ। সিগন্যাল ফিরলে নিজেই ঠিক হবে।
            "timeout"  (code ৩) সময় শেষ: SP_GPS_TIMEOUT-এর মধ্যে অবস্থান মেলেনি। নজর চলতে থাকে, পরেরটা আবার চেষ্টা হয়।
            "unknown"  অন্য যেকোনো কিছু (code না থাকা, অচেনা সংখ্যা, ভুল ধরনের মান)।
     msg    পর্দায় দেখানোর ছোট বাংলা বার্তা (কারণ + কী করবেন)।
     fatal  true শুধু "denied"-এ। মানে অপেক্ষা করে লাভ নেই: ডাকনেওয়ালা spGpsStop করবে আর ৭.২.৬-এর spOffCard (সেটিংয়ে চালুর নির্দেশ) দেখাবে। বাকি তিনটিতে নজর চলে, ট্রিপ থামে না, শুধু বার্তা দেখানো আর (৭.৬-এ) চলতি ট্রিপে ফাঁক চিহ্নিত করা।
   ফাঁক ঠিক কখন ধরা হবে (কত সেকেন্ড বিন্দু না এলে) তা ৭.৬.৮-এর কাজ, এখানে শুধু ধরন চেনা।
   এই ফাংশন কিছু লেখে না, logErr-এও জমায় না: সিগন্যাল না থাকা বা সময় শেষ হওয়া ভুল নয়, স্বাভাবিক ঘটনা, আর ব্যবহারকারীর কিছু করার না থাকলে পর্দার বার্তাই যথেষ্ট। */
var SP_ERR_TXT={
denied:"জিপিএসের অনুমতি নেই। ফোনের সেটিংয়ে অনুমতি চালু করুন।",
nosignal:"জিপিএস সিগন্যাল পাওয়া যাচ্ছে না। ফোনের লোকেশন চালু আছে কি না দেখুন, আর খোলা আকাশের নিচে যান। সিগন্যাল ফিরলে নিজেই চলবে।",
timeout:"জিপিএস অবস্থান পেতে দেরি হচ্ছে। একটু অপেক্ষা করুন, আবার চেষ্টা চলছে।",
unknown:"জিপিএসে একটি সমস্যা হয়েছে। আবার চেষ্টা চলছে।"};
var SP_ERR_CODES={1:"denied",2:"nosignal",3:"timeout"};

function spGpsErr(er){
var k="unknown";
try{
var c=er&&typeof er==="object"?er.code:null;
if(typeof c==="number"&&SP_ERR_CODES.hasOwnProperty(c))k=SP_ERR_CODES[c]}
catch(e){}
return {code:k,msg:SP_ERR_TXT[k],fatal:k==="denied"}}

/* ───── ধাপ ৭.৩.৪: সিগন্যালের মান (ভালো / মোটামুটি / দুর্বল) ─────
   spSigQ(acc) → {code, bn, bars}। acc = spFix-এর acc (মিটার, বা null)।
     code "good"  ভালো       acc ≤ SP_ACC_GOOD (২০ মি)        bars ৩   গতি ও পথ নির্ভরযোগ্য
          "fair"  মোটামুটি   acc ≤ SP_ACC_FAIR (৫০ মি)        bars ২   চলে, তবে গতিতে সামান্য ভুল থাকতে পারে
          "weak"  দুর্বল     acc > ৫০ মি, বা acc জানা নেই (null/অবৈধ)   bars ১   জানা না থাকলে ভরসা করা যায় না, তাই দুর্বল ধরা হয়
     bn   পর্দার বাংলা নাম।   bars  ৭.৯.৯-এর তিন দাগের সূচকে কয়টি দাগ জ্বলবে (১..৩)।
   সীমা ঠিক ২০ বা ৫০ হলে ভালো পাশে পড়ে (≤)। SP_ACC_FAIR-ই ৭.৫.১-এর "এর বেশি হলে বিন্দু বাদ" সীমা, তাই "দুর্বল" মানেই ছাঁটাইয়ের যোগ্য; সংখ্যা বদলাতে হলে শুধু এই লাইনে।
   কিছু লেখে না, ত্রুটি ছোড়ে না, নতুন বস্তু ফেরত দেয়। এটা শুধু মান বলে; বিন্দু ফেলা ৭.৫.১-এর কাজ, আর "ক্ষণস্থায়ী খারাপ" না ধরে ঝিলমিল এড়ানো ডাকনেওয়ালার দায় (সূচক বদলাতে কয়েকটি টানা বিন্দুর অপেক্ষা)। */
var SP_ACC_GOOD=20,SP_ACC_FAIR=50;
var SP_SIG_BN={good:"ভালো",fair:"মোটামুটি",weak:"দুর্বল"};
var SP_SIG_BARS={good:3,fair:2,weak:1};

function spSigQ(acc){
var k="weak";
if(typeof acc==="number"&&isFinite(acc)&&acc>0){
if(acc<=SP_ACC_GOOD)k="good";
else if(acc<=SP_ACC_FAIR)k="fair"}
return {code:k,bn:SP_SIG_BN[k],bars:SP_SIG_BARS[k]}}

/* ───── ধাপ ৭.৩.৫: আসার হার সামলানো (খুব ঘন বিন্দু ফেলা) ─────
   কিছু ফোন সেকেন্ডে একাধিক অবস্থান দেয়। বাড়তি বিন্দু শুধু ব্যাটারি, মেমোরি ও জায়গা খায়; গতির হিসাবে ১ সেকেন্ডের কম ফাঁকে নতুন তথ্য নেই (আর বিন্দুর t পূর্ণ সেকেন্ডে গোল হয়, ৭.১.২, তাই কাছাকাছি দুটি একই t পেয়ে বাদ পড়ত)। তাই ঢোকার মুখেই ছাঁকনি।
   spRateOk(last, t, gap)  বিন্দুটি রাখা যাবে কি না (true/false)। last = শেষ রাখা বিন্দুর সময় (ms, বা null = এখনো কিছু রাখা হয়নি), t = নতুন বিন্দুর সময় (ms), gap = সর্বনিম্ন ফাঁক (ms, শুরুর মান SP_RATE_GAP = ১০০০)।
        প্রথম বিন্দু সবসময় রাখা হয়। t - last ≥ gap হলে রাখা। কম হলে বাদ। t ≤ last (একই সময় বা উল্টো ক্রম) হলে বাদ, ব্যতিক্রম: t, last-এর SP_RATE_BACK (৬০ সেকেন্ড)-এর বেশি পিছনে হলে ফোনের ঘড়ি পিছিয়েছে ধরে রাখা হয় (নইলে ঘড়ি সংশোধনের পর ট্রিপের বাকি সব বিন্দু বাদ পড়ত)।
        t বা last সংখ্যা না হলে (অবৈধ t) false; last অবৈধ হলে (null ছাড়া) ধরা হয় কিছু রাখা হয়নি।
   spGate(gap)  স্মৃতিসহ ছাঁকনি, প্রতি ট্রিপে একটি (৭.৬.২-এ ট্রিপ শুরুর সময় বানানো, থামা/শেষে ফেলা)। gap না দিলে বা অবৈধ হলে SP_RATE_GAP।
        g.ok(t)    spRateOk দিয়ে দেখে; রাখা হলে স্মৃতি এগোয় আর true, বাদ হলে স্মৃতি না বদলে false। বাদ পড়া বিন্দু পরের বিন্দুর ফাঁকে ধরা হয় না, তাই ঘন বিন্দুর স্রোতেও সর্বোচ্চ প্রতি gap-এ একটি আসে।
        g.last()   শেষ রাখা সময় বা null।   g.reset()  স্মৃতি মোছা (বিরতির পর আবার শুরুতে, ৭.৬.৩)।
   ডাকনেওয়ালার ব্যবহার: f=spFix(raw); if(f && gate.ok(f.t)) এগোও। ছাঁকনির আগে নয়, spFix-এর পরে, কারণ অবৈধ বিন্দু যেন স্মৃতি না সরায়।
   কিছু লেখে না, ত্রুটি ছোড়ে না। সংরক্ষণের ঘনত্ব (প্রতি ২ সেকেন্ডে একটি, ৭.১.২-এর আনুমানিক হিসাব) এই ধাপের কাজ নয়: ১ সেকেন্ডে রাখা বিন্দু বেশি হলে spLimitPts (৭.১.৩) সমানভাবে পাতলা করে। */
var SP_RATE_GAP=1000,SP_RATE_BACK=60000;

function spRateOk(last,t,gap){
if(typeof t!=="number"||!isFinite(t))return false;
if(typeof last!=="number"||!isFinite(last))return true;
if(!(typeof gap==="number"&&isFinite(gap)&&gap>0))gap=SP_RATE_GAP;
if(t<=last)return last-t>SP_RATE_BACK;
return t-last>=gap}

function spGate(gap){
var last=null;
if(!(typeof gap==="number"&&isFinite(gap)&&gap>0))gap=SP_RATE_GAP;
return {
ok:function(t){if(!spRateOk(last,t,gap))return false;last=t;return true},
last:function(){return last},
reset:function(){last=null}}}

