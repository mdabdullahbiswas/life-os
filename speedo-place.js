/* আমার কাজ · speedo-place.js — ইন্টারনেট থাকলে জায়গার নাম আনা (ধাপ ৭.১২.৪)
   এই ফাইলে ৪টি ভাগ জোড়া হবে, একটি একটি করে। এখন আছে:
     ভাগ ১: ইন্টারনেট সংযোগ ও অপশন (সুইচ) চেক।
     ভাগ ২: স্পষ্ট সতর্কতা ও সম্মতির কার্ড।
     ভাগ ৩: রিভার্স জিওকোডিং কল (ফাইলের একেবারে শেষে)।
     (ভাগ ৪ ক্যাশ ও পর্দায় দেখানো এখনো লেখা হয়নি।)
   নির্ভর করে (সবই ঐচ্ছিক, না থাকলে নিজস্ব বিকল্প): speedo.js-এর spErr। আর কিছুর ওপর নয়, speedo.js বা তার সেটিংয়ের ঘরে হাত দেওয়া হয়নি।
   লোড হবে speedo.js-এর পরে (index.html ও sw.js-এ জোড়া হবে ৭.১৩.৪-এ, এখনো কোথাও জোড়া হয়নি)।

   ───── ভাগ ১: ইন্টারনেট সংযোগ ও অপশন চেক ─────
   এই ভাগ কোনো নেটওয়ার্ক-কল করে না, কোনো স্থানাঙ্ক ছোঁয় না। শুধু দুটি প্রশ্নের উত্তর দেয়: (ক) ফিচারটি সেটিংয়ে চালু কি না, (খ) ফোন নেটওয়ার্কে আছে কি না।

   আলাদা সেটিং-চাবি কেন: speedo.js-এর spCfgClean অচেনা চাবি বাদ দেয় (৭.১.৫), তাই এখানে নতুন চাবি জুড়লে সেটি সেখানে মুছে যেত। তাই এই ফিচারের নিজস্ব ছোট ঘর:
     ফোনের localStorage-এর চাবি amarKajSpeedoPlace, পুরোটা একটি ঘর:
       {"on":false, "cn":false, "u":১}
       on  জায়গার নাম আনার সুইচ। শুরুর মান false (বন্ধ), কারণ চালু হলে অবস্থান বাইরের সেবায় যায়। true/false ছাড়া কিছু হলে false
       cn  ব্যবহারকারীর সম্মতি দেওয়া হয়েছে কি না। শুরুর মান false। এটি লেখে ও পড়ে ভাগ ২ (এখানে শুধু রাখার ঘর আছে, কোনো সিদ্ধান্ত এর ওপর নির্ভর করে না)। true/false ছাড়া কিছু হলে false
       u   শেষ বদলানোর সময় (ms)। না থাকলে ১। সিঙ্ক হয় না, প্রতিটি ফোনের নিজস্ব
     ঘরে সবসময় সব চাবি থাকে, অচেনা চাবি বাদ (speedo.js-এর সেটিংয়ের মতোই)।
   ব্যাকআপে (৭.১৩.৩) এই চাবিটিও জোড়ার কথা মনে রাখতে হবে।

   plNet() → "online" | "offline" | "unknown"
     navigator.onLine মানে শুধু "ফোন কোনো নেটওয়ার্কে জুড়েছে", ইন্টারনেট আসলে চলছে কি না তা নয় (ওয়াইফাই আছে কিন্তু ডেটা নেই, তবু true)। false হলে নিশ্চিত অফলাইন। তাই "online" মানে "চেষ্টা করা যায়", গ্যারান্টি নয়: আসল ব্যর্থতা ধরবে ভাগ ৩ (সময় শেষ, ত্রুটি)।
     navigator নেই বা onLine বুলিয়ান নয় → "unknown"।
   plCheck(cfg?) → {ok, why, msg, net, on, cn}
     ok   = সুইচ চালু (on) এবং net "offline" নয়। net "unknown" হলে ok থাকে (চেষ্টা করতে বাধা নেই, ব্যর্থ হলে ভাগ ৩ সামলাবে)।
     why  "" (ঠিক আছে) | "off" (সুইচ বন্ধ) | "offline" (ইন্টারনেট নেই)। দুটোই হলে "off" আগে, কারণ বন্ধ থাকলে ইন্টারনেটের কথা অবান্তর।
     msg  বাংলায় এক লাইন, ok হলে ""। পর্দায় সরাসরি দেখানো যায়।
     cn   সম্মতির ঘরটি এমনি ফেরত দেওয়া হয়। ok এর হিসাবে cn ধরা হয় না: সম্মতি যাচাই ভাগ ২-এর কাজ। ডাকনেওয়ালা (ভাগ ৩) নেটওয়ার্ক-কল করার আগে ok এবং ভাগ ২-এর যাচাই দুটোই মেলাবে।
     cfg দিলে (plCfgClean-এর ফল) সেটি ব্যবহার হয়, ফোন থেকে আবার পড়ে না (ঘন ঘন ডাকলে সুবিধা)। না দিলে ফোন থেকে পড়ে।
   plWatch(cb) → বন্ধ করার ফাংশন
     ফোন অনলাইন/অফলাইন হলে cb("online" | "offline") ডাকে (এখনকার অবস্থা নিজে থেকে ডাকে না)। ত্রুটি ছুড়লে ধরা হয় ও লগে যায়। যে ব্যবস্থায় ঘটনা শোনা যায় না, সেখানে কিছু না করা ফাংশন ফেরত দেয়। ফেরত ফাংশন একাধিকবার ডাকলে নিরাপদ।
   plCfgClean(o) · plCfgLoad() · plCfgSave(c) · plCfgSet(patch)
     speedo.js-এর spCfgClean/Load/Save/Set-এর মতোই ধাঁচ। plCfgSet-এর patch-এ শুধু on ও cn মানা হয় (বুলিয়ান হলে), u = এখন করে লেখে।
     সতর্কতা: plCfgSet({on:true}) সম্মতি ছাড়াই সুইচ চালু করে দেয়। পর্দার সুইচ তাই এটি সরাসরি ডাকবে না, ভাগ ২-এর সম্মতি-কার্ডের ভেতর দিয়ে যাবে। */

var PL_CFG_LS="amarKajSpeedoPlace";
var PL_TXT={
off:"জায়গার নাম আনা বন্ধ আছে।",
offline:"ইন্টারনেট নেই, তাই এখন জায়গার নাম আনা যাচ্ছে না। অবস্থান আর পথ আগের মতোই রেকর্ড হচ্ছে।",
consent:"জায়গার নাম আনতে আপনার সম্মতি লাগবে।"};

function plErr(w,e){try{if(typeof spErr==="function")spErr(w,e);else if(typeof logErr==="function")logErr(w,e)}catch(x){}}

/* ───── সেটিং ───── */

/* সেটিং যাচাই: সবসময় পুরো, বৈধ নতুন বস্তু ফেরত দেয় (ইনপুট বদলায় না)। ভুল ঘরে শুরুর মান */
function plCfgClean(o){
var r={on:false,cn:false,u:1};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
if(o.on===true)r.on=true;
if(o.cn===true)r.cn=true;
var v=Math.floor(+o.u);if(isFinite(v)&&v>=1)r.u=v;
return r}

/* সেটিং পড়া: যাচাই করা, কখনো ত্রুটি ছোড়ে না, কিছু লেখে না */
function plCfgLoad(){
try{
var o=JSON.parse(localStorage.getItem(PL_CFG_LS)||"{}");
return plCfgClean(o)}
catch(e){plErr("জায়গার নামের সেটিং পড়া",e);return plCfgClean(null)}}

/* সেটিং লেখা: যাচাই করে যেমন আছে তেমন (u বদলায় না)। সফল হলে true */
function plCfgSave(c){
try{localStorage.setItem(PL_CFG_LS,JSON.stringify(plCfgClean(c)));return true}
catch(e){plErr("জায়গার নামের সেটিং সংরক্ষণ",e);return false}}

/* এক বা দুটি সেটিং বদলানো: বর্তমানের সঙ্গে patch মিলিয়ে, u = এখন করে লেখে। ফেরত: নতুন সেটিং (লেখা ব্যর্থ হলেও); ব্যর্থ হলে ফোনে আগেরটাই থাকে।
   patch-এর on/cn বুলিয়ান না হলে সেই চাবি বদলায় না। */
function plCfgSet(patch){
var c=plCfgLoad();
if(patch&&typeof patch==="object"&&!Array.isArray(patch)){
["on","cn"].forEach(function(k){if(typeof patch[k]==="boolean")c[k]=patch[k]})}
c=plCfgClean(c);c.u=Date.now();
plCfgSave(c);
return c}

/* ───── ইন্টারনেট ───── */

/* "online" | "offline" | "unknown"। কিছু লেখে না, ত্রুটি ছোড়ে না */
function plNet(){
try{
if(typeof navigator==="undefined"||!navigator)return "unknown";
if(navigator.onLine===true)return "online";
if(navigator.onLine===false)return "offline";
return "unknown"}
catch(e){plErr("ইন্টারনেট অবস্থা দেখা",e);return "unknown"}}

/* ───── যাচাই ───── */

/* plCheck(cfg?) → {ok, why, msg, net, on, cn}। কিছু লেখে না, ত্রুটি ছোড়ে না */
function plCheck(cfg){
var c=cfg&&typeof cfg==="object"&&!Array.isArray(cfg)?plCfgClean(cfg):plCfgLoad();
var net=plNet();
var r={ok:true,why:"",msg:"",net:net,on:c.on,cn:c.cn};
if(!c.on){r.ok=false;r.why="off";r.msg=PL_TXT.off}
else if(net==="offline"){r.ok=false;r.why="offline";r.msg=PL_TXT.offline}
return r}

/* অনলাইন/অফলাইন বদলের খবর। ফেরত: বন্ধ করার ফাংশন */
function plWatch(cb){
var noop=function(){};
try{
if(typeof cb!=="function")return noop;
if(typeof window==="undefined"||!window||typeof window.addEventListener!=="function")return noop;
var up=function(){try{cb("online")}catch(e){plErr("অনলাইন খবর",e)}};
var down=function(){try{cb("offline")}catch(e){plErr("অফলাইন খবর",e)}};
window.addEventListener("online",up);
window.addEventListener("offline",down);
var done=false;
return function(){
if(done)return;done=true;
try{
if(typeof window.removeEventListener==="function"){
window.removeEventListener("online",up);
window.removeEventListener("offline",down)}}
catch(e){plErr("খবর শোনা বন্ধ",e)}}}
catch(e){plErr("ইন্টারনেট খবর শোনা শুরু",e);return noop}}

/* ───── ভাগ ২: স্পষ্ট সতর্কতা ও সম্মতির কার্ড ─────
   জায়গার নাম আনতে স্থানাঙ্ক বাইরের সেবায় যায়, তাই সুইচ চালুর আগে স্পষ্ট বাংলায় জানিয়ে সম্মতি নেওয়া হয়। এই ভাগ কোনো নেটওয়ার্ক-কল করে না।
   কখন দেখাবে (ডাকনেওয়ালার কাজ): (ক) প্রথমবার সুইচ চালু করতে গেলে (plSwitch(true) need:true দিলে), (খ) ট্রিপ শুরুতে সুইচ চালু অথচ cn false হলে (যেমন সেটিং মুছে গেলে)। সম্মতি একবার দিলে cn=true থাকে, আর জিজ্ঞেস করা হয় না, যতক্ষণ না plRevoke() ডাকা হয়।
   plConsentNeeded(cfg?) → cn true না হলে true। cfg না দিলে ফোন থেকে পড়ে।
   plGate(cfg?) → plCheck-এর সব ঘর + ask। ok শুধু তখনই true যখন সুইচ চালু, নেটওয়ার্ক অফলাইন নয় এবং সম্মতি আছে। why: "off" | "offline" | "consent" | ""। why "consent" হলে ask=true, অর্থাৎ কার্ড দেখাতে হবে। ভাগ ৩ নেটওয়ার্ক-কলের আগে এটিই ডাকবে (plCheck নয়)।
   plSwitch(want) → {done, need, cfg}। পর্দার সুইচ এটি ডাকবে, plCfgSet সরাসরি নয়।
        want=true, সম্মতি নেই → কিছু লেখে না, {done:false, need:true}: তখন কার্ড দেখাও।
        want=true, সম্মতি আছে → on=true লেখে, {done:true, need:false}।
        want=false → on=false লেখে, {done:true, need:false}। সম্মতি থাকে (আবার চালুতে নতুন করে জিজ্ঞেস নয়)।
   plRevoke() → on=false ও cn=false, নতুন সেটিং ফেরত। "সম্মতি ফিরিয়ে নিন" বাটনের জন্য; এরপর আবার চালু করলে কার্ড ফের আসবে।
   plConsentCard(onYes, onNo) → div.card.sp-place-cn (বিদ্যমান ক্লাস card, acts, primary, ghost, নতুন CSS লাগে না)। পাতায় বসানো ডাকনেওয়ালার কাজ।
        "সম্মতি দিয়ে চালু করুন" → on=true ও cn=true একসঙ্গে লিখে onYes(সেটিং) ডাকে।
        "এখন নয়" → on=false লেখে (cn বদলায় না) ও onNo(সেটিং) ডাকে।
      যেকোনো একটি একবারই কাজ করে (দুবার চাপলেও), এরপর দুটি বাটনই বন্ধ। লেখা ব্যর্থ হলেও onYes ডাকা হয় না, কার্ডে ত্রুটির লাইন দেখায় ও বাটন আবার চালু হয় (সম্মতি লেখা না গেলে সেটি ধরে নেওয়া চলে না)।
   লেখার সত্যতা (ভাগ ৩-কে মানতে হবে): কার্ডে বলা আছে শুধু "একটি জায়গার অক্ষাংশ ও দ্রাঘিমাংশ" যাবে, ট্রিপের নাম, নোট, মোড, সময়, গতি বা পুরো পথ নয়। ভাগ ৩-এ এর বেশি কিছু পাঠালে এই লেখা বদলাতে হবে। সেবার নাম বদলালে শুধু PL_SVC বদলান।
   অন্য জায়গার লেখা: speedo.js-এর SP_PERM_TXT.priv-এ লেখা "অবস্থান কোথাও পাঠানো হয় না" এই ফিচার চালু থাকলে আর সত্য নয়। ৭.১২.৪ জোড়ার সময় (৭.১৩.৪) ওই লেখা বদলাতে হবে, চালু থাকলে অন্য বাক্য দেখাতে। */

var PL_SVC="OpenStreetMap-এর Nominatim সেবা";
var PL_CN_TXT={
title:"জায়গার নাম আনতে বাইরের সেবা লাগবে",
why:"ফোনে শুধু স্থানাঙ্ক (সংখ্যা) থাকে। এলাকা বা রাস্তার নাম জানতে একটি বাইরের সেবাকে জিজ্ঞেস করতে হয়।",
send:"যা পাঠানো হবে: নাম জানার জন্য একটি জায়গার অক্ষাংশ ও দ্রাঘিমাংশ। ইন্টারনেট চালানোর স্বাভাবিক তথ্য, যেমন আপনার IP ঠিকানা, সেবাটি দেখতে পায়। সেবা: "+PL_SVC+"।",
nosend:"যা পাঠানো হবে না: ট্রিপের নাম, নোট, মোড, সময়, গতি বা পুরো পথ।",
rule:"তাদের কাছে যাওয়া তথ্যে তাদের নিজেদের গোপনীয়তা নীতি চলে, আমরা সেটি ফেরত আনতে পারব না। ইন্টারনেট না থাকলে কিছুই পাঠানো হয় না, রেকর্ড আগের মতোই চলে।",
off:"ইচ্ছা হলে যেকোনো সময় সেটিংয়ে এটি বন্ধ করে সম্মতি ফিরিয়ে নিতে পারবেন।",
go:"সম্মতি দিয়ে চালু করুন",no:"এখন নয়",
fail:"সম্মতি ফোনে লেখা গেল না (জায়গা ভরা হতে পারে)। তাই চালু করা হয়নি, আবার চেষ্টা করুন।"};

function plEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

function plConsentNeeded(cfg){
var c=cfg&&typeof cfg==="object"&&!Array.isArray(cfg)?plCfgClean(cfg):plCfgLoad();
return c.cn!==true}

function plGate(cfg){
var c=cfg&&typeof cfg==="object"&&!Array.isArray(cfg)?plCfgClean(cfg):plCfgLoad();
var r=plCheck(c);
r.ask=false;
if(r.ok&&c.cn!==true){r.ok=false;r.why="consent";r.msg=PL_TXT.consent;r.ask=true}
return r}

function plSwitch(want){
var c=plCfgLoad();
if(want===true&&c.cn!==true)return {done:false,need:true,cfg:c};
c=plCfgSet({on:want===true});
return {done:true,need:false,cfg:c}}

function plRevoke(){return plCfgSet({on:false,cn:false})}

/* লেখা সত্যিই ফোনে বসল কি না দেখে নেয় (plCfgSave ব্যর্থ হলে localStorage-এ আগের মানই থাকে) */
function plWritten(want){
var c=plCfgLoad();
for(var k in want)if(c[k]!==want[k])return false;
return true}

function plConsentCard(onYes,onNo){
var T=PL_CN_TXT,c=plEl("div","card sp-place-cn");
c.appendChild(plEl("h2",null,T.title));
[T.why,T.send,T.nosend,T.rule,T.off].forEach(function(t){c.appendChild(plEl("p",null,t))});
var err=plEl("p","sp-place-err");err.hidden=true;err.textContent=T.fail;c.appendChild(err);
var a=plEl("div","acts"),no=plEl("button","ghost",T.no),go=plEl("button","primary",T.go);
no.type=go.type="button";
a.appendChild(no);a.appendChild(go);c.appendChild(a);
var used=false;
function lock(v){used=v;no.disabled=go.disabled=v}
go.addEventListener("click",function(){
if(used)return;lock(true);
try{
var s=plCfgSet({on:true,cn:true});
if(!plWritten({on:true,cn:true})){err.hidden=false;lock(false);return}
err.hidden=true;
if(typeof onYes==="function")onYes(s)}
catch(e){plErr("সম্মতি কার্ড (হ্যাঁ)",e)}});
no.addEventListener("click",function(){
if(used)return;lock(true);
try{
var s=plCfgSet({on:false});
if(typeof onNo==="function")onNo(s)}
catch(e){plErr("সম্মতি কার্ড (না)",e)}});
return c}

/* ───── ভাগ ৩: রিভার্স জিওকোডিং কল ─────
   এই ফাইলের একমাত্র নেটওয়ার্ক-কল এখানে, plDo-র ভেতরে (পরীক্ষা এটি গুনে দেখে)। সেবা: OpenStreetMap-এর Nominatim (PL_SVC, ভাগ ২-এর কার্ডে এই নামই বলা আছে)।
   plReverse(lat, lng) → Promise, কখনো reject করে না, সবসময় একটি বস্তু:
     সফল:  {ok:true, name, full, parts:{road,area,city}, country, lat, lng, why:"", msg:""}
            name = ছোট নাম (রাস্তা/এলাকা/শহর থেকে বড়জোর দুটি, কমা দিয়ে), full = সেবার পুরো ঠিকানা, lat/lng = যে ৪ দশমিকে ছাঁটা মান পাঠানো হয়েছে (ভাগ ৪-এর ক্যাশ-চাবির জন্য)
     ব্যর্থ: {ok:false, why, msg}, msg বাংলায় এক লাইন। why:
            "off" | "offline" | "consent"  plGate (ভাগ ২) আটকেছে, কোনো কল হয়নি
            "coord"    স্থানাঙ্ক ভুল (সংখ্যা নয়, সীমার বাইরে), কল হয়নি
            "limit"    সেবা ধীর হতে বলেছে (৪২৯/৫০৩) বা আমরা সাময়িক থেমে আছি (PL_BLOCK), কল হয়নি বা ব্যর্থ
            "timeout"  PL_TIMEOUT-এর মধ্যে উত্তর আসেনি (কলটি বাতিল করা হয়)
            "net"      কল ধরা যায়নি (ওয়াইফাই আছে কিন্তু ডেটা নেই ইত্যাদি, ভাগ ১-এর plNet যা ধরতে পারে না)
            "http"     অন্য ত্রুটি-কোড   "bad" উত্তর পড়া যায়নি   "empty" জায়গার নাম মেলেনি (সাগর, মাঠ)   "nofetch" ব্রাউজারে fetch নেই
   যা পাঠানো হয় (ভাগ ২-এর কার্ডের সঙ্গে মেলানো, এর বেশি কিছু নয়): ঠিকানার URL-এ শুধু format, lat, lon, zoom, addressdetails, accept-language। স্থানাঙ্ক ৪ দশমিকে ছাঁটা (প্রায় ১১ মিটার, নামের জন্য যথেষ্ট, আর ক্যাশের জন্যও কাজের)। credentials:"omit", কুকি যায় না। স্থানাঙ্ক লগে বা ত্রুটির বার্তায় রাখা হয় না।
   সেবার নিয়ম মানা: কল একটির পর একটি (এক সঙ্গে দুটি নয়), দুই কলের ফাঁক কমপক্ষে PL_GAP (১.১ সেকেন্ড, সেবার সীমা প্রতি সেকেন্ডে ১টি)। ৪২৯/৫০৩ এলে PL_BLOCK (৬০ সেকেন্ড) কোনো কল নয়। সারিতে অপেক্ষার পর কলের ঠিক আগে plGate আবার দেখা হয়, তাই অপেক্ষার মধ্যে ব্যবহারকারী সম্মতি ফেরালে বা সুইচ বন্ধ করলে কিছু যায় না।
   এখানে ক্যাশ নেই (ভাগ ৪-এর কাজ): ডাকনেওয়ালা একই জায়গার জন্য বারবার ডাকলে প্রতিবার সেবায় যাবে, তাই ভাগ ৪ আসার আগে এটি লাইভ পর্দায় ঘন ঘন ডাকা চলবে না।
   sw.js (৭.১৩.৪): nominatim.openstreetmap.org-এর অনুরোধ service worker-এ ধরা বা ক্যাশ করা চলবে না, সরাসরি নেটওয়ার্কে যাবে। */

var PL_HOST="https://nominatim.openstreetmap.org/reverse";
var PL_GAP=1100,PL_TIMEOUT=8000,PL_BLOCK=60000;
var plChain=Promise.resolve(),plLastAt=0,plBlockUntil=0;
PL_TXT.coord="এই জায়গার স্থানাঙ্ক ঠিক নেই, তাই নাম আনা গেল না।";
PL_TXT.limit="জায়গার নামের সেবা এখন ব্যস্ত। কিছুক্ষণ পরে আবার চেষ্টা হবে।";
PL_TXT.timeout="জায়গার নাম আনতে বেশি সময় লাগছে, এবার বাদ দেওয়া হলো।";
PL_TXT.net="ইন্টারনেট ঠিকমতো চলছে না, তাই জায়গার নাম আনা গেল না।";
PL_TXT.http="জায়গার নামের সেবা সাড়া দিচ্ছে না।";
PL_TXT.bad="জায়গার নামের উত্তর পড়া গেল না।";
PL_TXT.empty="এই জায়গার কোনো নাম পাওয়া গেল না।";
PL_TXT.nofetch="এই ব্রাউজারে জায়গার নাম আনা সম্ভব নয়।";

function plFail(why,msg){return {ok:false,why:why,msg:msg!=null?msg:(PL_TXT[why]||"")}}

/* ৪ দশমিকে ছাঁটা */
function plRound(v){return Math.round(v*1e4)/1e4}

/* স্থানাঙ্ক বৈধ (সংখ্যা, সীমার ভেতরে) কি না */
function plCoordOk(lat,lng){
return typeof lat==="number"&&typeof lng==="number"&&isFinite(lat)&&isFinite(lng)&&lat>=-90&&lat<=90&&lng>=-180&&lng<=180}

/* ঠিকানার URL। স্থানাঙ্ক ভুল হলে "" */
function plGeoUrl(lat,lng){
if(!plCoordOk(lat,lng))return "";
return PL_HOST+"?format=jsonv2&lat="+plRound(lat).toFixed(4)+"&lon="+plRound(lng).toFixed(4)+"&zoom=17&addressdetails=1&accept-language=bn,en"}

/* সেবার উত্তর থেকে নাম বের করা। মেলেনি/ভুল হলে null */
function plParse(j){
if(!j||typeof j!=="object"||Array.isArray(j)||j.error)return null;
var a=j.address;
if(!a||typeof a!=="object")return null;
var s=function(v){return typeof v==="string"&&v.trim()?v.trim():""};
var road=s(a.road)||s(a.pedestrian)||s(a.footway)||s(a.path);
var area=s(a.neighbourhood)||s(a.suburb)||s(a.quarter)||s(a.city_district)||s(a.village);
var city=s(a.city)||s(a.town)||s(a.municipality)||s(a.county)||s(a.state_district)||s(a.state);
var list=[];
[road,area,city].forEach(function(x){if(x&&list.indexOf(x)<0)list.push(x)});
var full=s(j.display_name),name=list.slice(0,2).join(", ")||full;
if(!name)return null;
return {name:name,full:full||name,parts:{road:road,area:area,city:city},country:s(a.country)}}

/* সত্যিকারের কল। শুধু plRun ডাকে, গেট পার হওয়ার পর। Promise, reject করে না */
function plDo(url,lat,lng){
plLastAt=Date.now();
return new Promise(function(resolve){
var done=false,tm=null,ctl=null;
function fin(r){if(done)return;done=true;try{clearTimeout(tm)}catch(e){}resolve(r)}
try{ctl=typeof AbortController==="function"?new AbortController():null}catch(e){ctl=null}
tm=setTimeout(function(){
if(done)return;
try{if(ctl)ctl.abort()}catch(e){}
fin(plFail("timeout"))},PL_TIMEOUT);
try{
var opt={method:"GET",credentials:"omit",headers:{Accept:"application/json"}};
if(ctl)opt.signal=ctl.signal;
fetch(url,opt).then(function(res){
if(done)return;
if(res.status===429||res.status===503){plBlockUntil=Date.now()+PL_BLOCK;fin(plFail("limit"));return}
if(!res.ok){fin(plFail("http"));return}
return res.json().then(function(j){
var p=plParse(j);
if(!p){fin(plFail("empty"));return}
p.ok=true;p.lat=plRound(lat);p.lng=plRound(lng);p.why="";p.msg="";
fin(p)},function(){fin(plFail("bad"))})
}).catch(function(e){
if(done)return;
plErr("জায়গার নাম আনা",e);
fin(plFail("net"))})}
catch(e){
plErr("জায়গার নাম আনা শুরু",e);
fin(plFail("net"))}})}

/* সারির একটি কাজ: যাচাই, দরকারে অপেক্ষা, আবার যাচাই, কল */
function plRun(lat,lng){
var url=plGeoUrl(lat,lng);
if(!url)return Promise.resolve(plFail("coord"));
var g=plGate();
if(!g.ok)return Promise.resolve(plFail(g.why,g.msg));
if(Date.now()<plBlockUntil)return Promise.resolve(plFail("limit"));
if(typeof fetch!=="function")return Promise.resolve(plFail("nofetch"));
var wait=Math.max(0,PL_GAP-(Date.now()-plLastAt));
var go=function(){
var g2=plGate();
if(!g2.ok)return plFail(g2.why,g2.msg);
if(Date.now()<plBlockUntil)return plFail("limit");
return plDo(url,lat,lng)};
if(wait<=0)return Promise.resolve(go());
return new Promise(function(res){setTimeout(function(){res(go())},wait)})}

function plReverse(lat,lng){
return new Promise(function(resolve){
plChain=plChain.then(function(){return plRun(lat,lng)}).then(resolve,function(e){
plErr("জায়গার নাম আনার সারি",e);
resolve(plFail("net"))})})}
