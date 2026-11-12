/* আমার কাজ · speedo-place.js — ইন্টারনেট থাকলে জায়গার নাম আনা (ধাপ ৭.১২.৪)
   এই ফাইলে ৪টি ভাগ জোড়া হবে, একটি একটি করে। এখন আছে:
     ভাগ ১: ইন্টারনেট সংযোগ ও অপশন (সুইচ) চেক।
     ভাগ ২: স্পষ্ট সতর্কতা ও সম্মতির কার্ড।
     ভাগ ৩: রিভার্স জিওকোডিং কল (ফাইলের একেবারে শেষে)।
     ভাগ ৪: ঠিকানা ক্যাশ ও পর্দায় দেখানো। এর ৪.১ (লোকাল ক্যাশ তৈরি) আছে, ফাইলের একেবারে শেষে। ৪.২ (ক্যাশে খোঁজা ও মেয়াদ যাচাই) আছে, ৪.১-এর ঠিক পরে। ৪.৩ (পর্দায় দেখানো) চারটি উপভাগে: ৪.৩.১ (লাইভ পর্দার হেডার এলিমেন্ট, plLiveMake) আছে। ৪.৩.২ (লেখা বসানো, plLiveSet/plLiveClear/plLiveUpdate) আছে, ফাইলের একেবারে শেষে। ৪.৩.৩ (সারসংক্ষেপ পাতার শুরু ও শেষের ঠিকানা কার্ড, plSumMake/plSumSet/plSumClear/plSumUpdate) আছে, ফাইলের একেবারে শেষে। ৪.৩.৪ অফলাইন/ফলব্যাক চেহারা এখনো লেখা হয়নি।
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

/* ───── ভাগ ৪.১: লোকাল ক্যাশ তৈরি ─────
   একই বা কাছের জায়গার জন্য বারবার সেবায় না গিয়ে নাম ফোনে রেখে দেওয়ার ঘর। এই ধাপ শুধু ঘর বানায়, ভরে ও মোছে। ক্যাশে খোঁজা ও মেয়াদ দেখা ৪.২-এর কাজ, পর্দায় দেখানো ৪.৩-এর। এই ভাগ কোনো নেটওয়ার্ক-কল করে না।
   ফোনের localStorage-এর চাবি amarKajSpeedoPlaceCache (সেটিংয়ের চাবি থেকে আলাদা, তাই ক্যাশ মুছলে সম্মতি বা সুইচ ছোঁয়া হয় না)। পুরোটা একটি ঘর:
     {"v":১, "m":{ "২৩.৮১০,৯০.৪১২": {"n":ছোট নাম, "f":পুরো ঠিকানা, "r":[রাস্তা,এলাকা,শহর], "c":দেশ, "t":সংরক্ষণের সময় (ms)} }}
   চাবি (plCacheKey): স্থানাঙ্ক ৩ দশমিকে ছাঁটা, "অক্ষাংশ,দ্রাঘিমাংশ" লেখা। ৩ দশমিক প্রায় ১১১ মিটারের ঘর, তাই কাছাকাছি জায়গা একই ঘরে পড়ে ও একই নাম পায়। বেশি সূক্ষ্ম (৪) চাইলে PL_KEY_DP বদলান। ঘরের সীমানার দুই পাশের খুব কাছের দুটি বিন্দু আলাদা চাবি পেতে পারে, সেটি মেনে নেওয়া হয়েছে (শুধু একটি বাড়তি কল)।
   সীমা: সর্বোচ্চ PL_CACHE_MAX (২০০) টি জায়গা। ছাড়ালে সবচেয়ে পুরোনো (ছোট t) আগে বাদ। লেখা ভরা ফোনে ব্যর্থ হলে ক্যাশ ছাড়াই চলে, কোনো ত্রুটি ছোড়ে না।
   গোপনীয়তা: ক্যাশে প্রায় ১১১ মিটার সূক্ষ্মতার স্থানাঙ্ক-চাবি থাকে, শুধু এই ফোনে, কোথাও পাঠানো হয় না। তাই (ক) ব্যাকআপে (৭.১৩.৩) এই চাবি জোড়া হবে না, (খ) সিঙ্ক হবে না, (গ) plRevoke()-এ ক্যাশ মোছা হয় না এখন, ওটা বদলানো ৭.১৩-এর সময় ঠিক হবে (প্রস্তাব: সম্মতি ফেরালে plCacheClear() ডাকা)।
   plCacheKey(lat, lng) → "২৩.৮১০,৯০.৪১২" | "" (স্থানাঙ্ক ভুল হলে)
   plCacheClean(o) → সবসময় পুরো বৈধ নতুন বস্তু {v,m}, ইনপুট বদলায় না। ভুল চাবি বা ভুল ঘর বাদ, বাকিরা থাকে; সীমার বেশি হলে পুরোনোরা বাদ।
   plCacheLoad() → বৈধ ক্যাশ। কখনো ত্রুটি ছোড়ে না, কিছু লেখে না।
   plCacheSave(c) → সফল হলে true। যাচাই করে লেখে।
   plCachePut(lat, lng, res) → সফল হলে true। res হলো plReverse-এর সফল ফল (ok:true); ব্যর্থ ফল বা ভুল স্থানাঙ্ক রাখা হয় না (false)। একই চাবি থাকলে নতুনটি পুরোনোটির জায়গায় বসে (t নতুন)।
   plCacheClear() → সব মোছে, সফল হলে true। "ক্যাশ মুছুন" বাটনের জন্য।
   plCacheCount() → ক্যাশে কয়টি জায়গা আছে। */

var PL_CACHE_LS="amarKajSpeedoPlaceCache";
var PL_KEY_DP=3,PL_CACHE_MAX=200,PL_CACHE_V=1;
var PL_NAME_MAX=200,PL_FULL_MAX=400,PL_PART_MAX=120;

/* ছাঁটা সংখ্যা, "-0.000" এড়িয়ে */
function plKeyNum(v){
var t=(Math.round(v*Math.pow(10,PL_KEY_DP))/Math.pow(10,PL_KEY_DP)).toFixed(PL_KEY_DP);
if(+t===0)t=(0).toFixed(PL_KEY_DP);
return t}

function plCacheKey(lat,lng){
if(!plCoordOk(lat,lng))return "";
return plKeyNum(lat)+","+plKeyNum(lng)}

/* চাবির চেহারা ঠিক কি না (শুধু সংখ্যা, কমা, মাইনাস, বিন্দু) */
function plKeyOk(k){
return typeof k==="string"&&/^-?\d{1,3}\.\d+,-?\d{1,3}\.\d+$/.test(k)&&k.length<=32}

function plStr(v,max){
return typeof v==="string"?v.trim().slice(0,max):""}

/* একটি ঘর যাচাই: বৈধ হলে নতুন সাফ বস্তু, না হলে null */
function plEntryClean(e){
if(!e||typeof e!=="object"||Array.isArray(e))return null;
var n=plStr(e.n,PL_NAME_MAX);
if(!n)return null;
var t=Math.floor(+e.t);
if(!isFinite(t)||t<1)return null;
var r=Array.isArray(e.r)?e.r:[];
return {
n:n,
f:plStr(e.f,PL_FULL_MAX)||n,
r:[plStr(r[0],PL_PART_MAX),plStr(r[1],PL_PART_MAX),plStr(r[2],PL_PART_MAX)],
c:plStr(e.c,PL_PART_MAX),
t:t}}

/* সবচেয়ে পুরোনোদের বাদ দিয়ে সীমার মধ্যে আনা (m বদলায়) */
function plCacheTrim(m){
var ks=Object.keys(m);
if(ks.length<=PL_CACHE_MAX)return m;
ks.sort(function(a,b){return m[a].t-m[b].t});
for(var i=0;i<ks.length-PL_CACHE_MAX;i++)delete m[ks[i]];
return m}

function plCacheClean(o){
var r={v:PL_CACHE_V,m:{}};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
var m=o.m;
if(!m||typeof m!=="object"||Array.isArray(m))return r;
Object.keys(m).forEach(function(k){
if(!plKeyOk(k))return;
var e=plEntryClean(m[k]);
if(e)r.m[k]=e});
plCacheTrim(r.m);
return r}

function plCacheLoad(){
try{
var raw=localStorage.getItem(PL_CACHE_LS);
if(!raw)return plCacheClean(null);
return plCacheClean(JSON.parse(raw))}
catch(e){plErr("ঠিকানা ক্যাশ পড়া",e);return plCacheClean(null)}}

function plCacheSave(c){
try{localStorage.setItem(PL_CACHE_LS,JSON.stringify(plCacheClean(c)));return true}
catch(e){plErr("ঠিকানা ক্যাশ সংরক্ষণ",e);return false}}

function plCachePut(lat,lng,res){
try{
var k=plCacheKey(lat,lng);
if(!k)return false;
if(!res||typeof res!=="object"||res.ok!==true)return false;
var p=res.parts&&typeof res.parts==="object"?res.parts:{};
var e=plEntryClean({n:res.name,f:res.full,r:[p.road,p.area,p.city],c:res.country,t:Date.now()});
if(!e)return false;
var c=plCacheLoad();
c.m[k]=e;
return plCacheSave(c)}
catch(e){plErr("ঠিকানা ক্যাশে রাখা",e);return false}}

function plCacheClear(){
try{localStorage.removeItem(PL_CACHE_LS);return true}
catch(e){plErr("ঠিকানা ক্যাশ মোছা",e);return false}}

function plCacheCount(){return Object.keys(plCacheLoad().m).length}

/* ───── ভাগ ৪.২: ক্যাশ যাচাই ও মেয়াদ (এক্সপায়ারি) চেক ─────
   নতুন স্থানাঙ্ক এলে আগে ক্যাশে দেখা হয়। মেয়াদের মধ্যে থাকলে সেবায় না গিয়ে সরাসরি ক্যাশ থেকে নাম আসে। ডাকনেওয়ালা (ভাগ ৪.৩-এর পর্দা) এখন থেকে plReverse নয়, plPlace ডাকবে।
   মেয়াদ: PL_CACHE_TTL (৩০ দিন)। জায়গার নাম খুব কম বদলায়, তাই লম্বা মেয়াদ। সংরক্ষণের সময় t ভবিষ্যতে পড়লে (ফোনের ঘড়ি পিছিয়ে দিলে, ৫ মিনিটের বেশি) সেটি ভরসাযোগ্য নয়, মেয়াদোত্তীর্ণ ধরা হয়।
   plCacheGet(lat, lng, now?) → কিছু লেখে না, ত্রুটি ছোড়ে না। ফল:
     {hit:true,  why:"",        key, name, full, parts:{road,area,city}, country, t, age}  মেয়াদের মধ্যে, ব্যবহার করা যায়
     {hit:false, why:"expired", key, name, ...}  মেয়াদ গেছে। নাম আছে শুধু "নেট না থাকলে পুরোনোটাই দেখাব" বিকল্পের জন্য। এটিকে হিট ধরা চলবে না
     {hit:false, why:"miss",    key}  ক্যাশে নেই
     {hit:false, why:"coord",   key:""}  স্থানাঙ্ক ভুল
     age = এখন - t (ms)। now না দিলে Date.now()।
   plCachePrune(now?) → মেয়াদোত্তীর্ণ সব মুছে, কয়টি মোছা হলো সেই সংখ্যা (লেখা ব্যর্থ হলে 0)। কিছু মোছার না থাকলে কিছু লেখে না। অ্যাপ খোলার সময় একবার ডাকার জন্য, plPlace নিজে ডাকে না।
   plPlace(lat, lng) → Promise, কখনো reject করে না। সফল: {ok:true, src:"cache"|"net", stale:false|true, name, full, parts, country, key, why:"", msg:""}। ব্যর্থ: plReverse-এর মতোই {ok:false, why, msg}।
     ১) স্থানাঙ্ক ভুল হলে why "coord"।
     ২) সুইচ বন্ধ → "off", সম্মতি নেই → "consent" (ক্যাশ থেকেও দেওয়া হয় না: ব্যবহারকারী বন্ধ করলে বা সম্মতি ফেরালে নাম আর দেখানো চলবে না)।
     ৩) ক্যাশ হিট (মেয়াদের মধ্যে) → src "cache", কোনো নেটওয়ার্ক-কল নয়, ইন্টারনেট না থাকলেও চলে।
     ৪) মিস বা মেয়াদোত্তীর্ণ → plReverse (সেটি নিজে গেট, সারি ও সময়-ফাঁক সামলায়)। সফল হলে ক্যাশে রেখে src "net"।
     ৫) মেয়াদোত্তীর্ণ ছিল অথচ নতুন আনা ব্যর্থ (অফলাইন, সময় শেষ, ব্যস্ত সেবা...) → পুরোনো নামই ফেরত, stale:true। না থাকলে (মিস) সেই ব্যর্থতাই ফেরত। why "off"/"consent" হলে stale দেওয়া হয় না।
     ৬) একই চাবির জন্য একসঙ্গে কয়েকবার ডাকলে একটিই কাজ চলে, সবাই সেই ফল পায় (লাইভ পর্দায় ঘন ডাকে বাড়তি কল নয়)।
     ৭) সেবা "নাম নেই" (why empty: সাগর, মাঠ) বললে সেই চাবি ১০ মিনিট (PL_EMPTY_TTL) মনে রাখা হয়, এর মধ্যে আবার কল নয়। এটি শুধু মেমোরিতে, ফোনে লেখা হয় না। অন্য ব্যর্থতা (নেট, সময় শেষ) মনে রাখা হয় না, পরেরবার আবার চেষ্টা হবে।
   ক্যাশ লেখা ব্যর্থ হলেও (জায়গা ভরা) নাম ফেরত আসে, শুধু পরেরবার আবার কল লাগবে। */

var PL_CACHE_TTL=30*24*3600*1000,PL_FUTURE_SKEW=5*60*1000,PL_EMPTY_TTL=10*60*1000;
var plPending={},plEmpty={};

/* ঘরের বয়স দেখে: "ok" | "expired" */
function plEntryState(e,now){
var age=now-e.t;
if(age<-PL_FUTURE_SKEW||age>PL_CACHE_TTL)return "expired";
return "ok"}

function plCacheGet(lat,lng,now){
try{
var key=plCacheKey(lat,lng);
if(!key)return {hit:false,why:"coord",key:""};
var n=typeof now==="number"&&isFinite(now)?now:Date.now();
var e=plCacheLoad().m[key];
if(!e)return {hit:false,why:"miss",key:key};
var st=plEntryState(e,n);
return {hit:st==="ok",why:st==="ok"?"":"expired",key:key,name:e.n,full:e.f,
parts:{road:e.r[0],area:e.r[1],city:e.r[2]},country:e.c,t:e.t,age:n-e.t}}
catch(x){plErr("ক্যাশে খোঁজা",x);return {hit:false,why:"miss",key:""}}}

function plCachePrune(now){
try{
var n=typeof now==="number"&&isFinite(now)?now:Date.now();
var c=plCacheLoad(),gone=0;
Object.keys(c.m).forEach(function(k){
if(plEntryState(c.m[k],n)==="expired"){delete c.m[k];gone++}});
if(!gone)return 0;
return plCacheSave(c)?gone:0}
catch(x){plErr("পুরোনো ক্যাশ ছাঁটা",x);return 0}}

/* গেটের ক্যাশ-সংস্করণ: নেটওয়ার্ক ধরা হয় না (ক্যাশ অফলাইনেও চলে), শুধু সুইচ ও সম্মতি */
function plCacheGate(){
var c=plCfgLoad();
if(!c.on)return plFail("off");
if(c.cn!==true)return plFail("consent");
return null}

function plShape(g,src,stale){
return {ok:true,src:src,stale:stale===true,name:g.name,full:g.full,parts:g.parts,country:g.country,key:g.key,why:"",msg:""}}

function plPlaceRun(lat,lng,key){
var g=plCacheGet(lat,lng);
if(g.hit)return Promise.resolve(plShape(g,"cache",false));
var em=plEmpty[key];
if(em&&Date.now()-em<PL_EMPTY_TTL)return Promise.resolve(plFail("empty"));
return plReverse(lat,lng).then(function(r){
if(r&&r.ok===true){
delete plEmpty[key];
plCachePut(lat,lng,r);
return plShape({name:r.name,full:r.full,parts:r.parts,country:r.country,key:key},"net",false)}
if(r&&r.why==="empty"){plEmpty[key]=Date.now();return r}
if(g.why==="expired"&&r&&r.why!=="off"&&r.why!=="consent")return plShape(g,"cache",true);
return r})}

function plPlace(lat,lng){
try{
var key=plCacheKey(lat,lng);
if(!key)return Promise.resolve(plFail("coord"));
var bad=plCacheGate();
if(bad)return Promise.resolve(bad);
if(plPending[key])return plPending[key];
var p=plPlaceRun(lat,lng,key).then(function(r){delete plPending[key];return r},function(e){
delete plPending[key];plErr("জায়গার নাম (ক্যাশসহ)",e);return plFail("net")});
plPending[key]=p;
return p}
catch(e){plErr("জায়গার নাম খোঁজা",e);return Promise.resolve(plFail("net"))}}

/* ───── ভাগ ৪.৩.১: লাইভ পর্দার হেডার এলিমেন্ট ─────
   ট্রিপ চলার সময় লাইভ পর্দার ওপরে বর্তমান এলাকার নাম দেখানোর ঘর: ছোট পিন-আইকন + লেখার জায়গা। এই উপভাগ শুধু ঘরটি বানায়, কোনো নাম বসায় না (সেটি ৪.৩.২), নেটওয়ার্ক বা ক্যাশ ছোঁয় না।
   plLiveMake() → {el, pin, txt}, document না থাকলে বা বানাতে না পারলে null (ত্রুটি ছোড়ে না, লগে যায়)।
     el   div.sp-place, শুরুতে hidden=true ও data-on="0": নাম না থাকলে ফাঁকা ঘর দেখানো হয় না (সুইচ বন্ধ, সম্মতি নেই বা ইন্টারনেট নেই হলে পর্দা আগের মতোই থাকে)। role="group", aria-label "বর্তমান এলাকা"।
     pin  svg.sp-place-pin, aria-hidden (শুধু সাজ), রং currentColor তাই থিম মেনে চলে।
     txt  span.sp-place-t, শুরুতে ফাঁকা। CSS-এ এক লাইন, দীর্ঘ নামে "…" (min-width:0 + text-overflow:ellipsis, styles.css), তাই ৪.৩.২-এ শুধু textContent বদলালেই হবে।
   এখনকার সংযোগ: speedo.js-এর spPage টাইপ-যাচাই করে (typeof plLiveMake) হিরো কার্ডের ওপরে বসায় (P.place)। speedo-place.js লোড না থাকলে (৭.১৩.৪-এর আগে) কিছুই বদলায় না। */

var PL_LIVE_TXT={label:"বর্তমান এলাকা"};
function plLiveMake(){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function"||typeof document.createElementNS!=="function")return null;
var el=plEl("div","sp-place");
el.hidden=true;
el.setAttribute("data-on","0");
el.setAttribute("role","group");
el.setAttribute("aria-label",PL_LIVE_TXT.label);
var NS="http://www.w3.org/2000/svg";
var pin=document.createElementNS(NS,"svg");
pin.setAttribute("class","sp-place-pin");
pin.setAttribute("viewBox","0 0 24 24");
pin.setAttribute("aria-hidden","true");
pin.setAttribute("focusable","false");
var path=document.createElementNS(NS,"path");
path.setAttribute("d","M12 21s-6.5-5.9-6.5-11a6.5 6.5 0 0 1 13 0c0 5.1-6.5 11-6.5 11z");
path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");
path.setAttribute("stroke-width","2");path.setAttribute("stroke-linejoin","round");
var dot=document.createElementNS(NS,"circle");
dot.setAttribute("cx","12");dot.setAttribute("cy","10");dot.setAttribute("r","2.3");
dot.setAttribute("fill","currentColor");
pin.appendChild(path);pin.appendChild(dot);
var txt=plEl("span","sp-place-t");
el.appendChild(pin);el.appendChild(txt);
return {el:el,pin:pin,txt:txt}}
catch(e){plErr("লাইভ হেডার এলিমেন্ট",e);return null}}

/* ───── ভাগ ৪.৩.২: লাইভ হেডারে লেখা বসানো ─────
   plLiveSet(L, r) → true (নাম বসানো/থাকা) | false। L = plLiveMake()-র ফল, r = plPlace()-এর ফল (বা {ok:true,name} আকারের যেকোনো বস্তু)।
     r.ok সত্য ও name থাকলে: txt-এ নাম (plStr দিয়ে ছাঁটা, সর্বোচ্চ ১২০ অক্ষর), el দেখানো (hidden=false, data-on="1"), el-এর title-এ পুরো ঠিকানা (r.full, না থাকলে নাম), যাতে "…"-য় কাটা নাম চেপে ধরলে পুরোটা দেখা যায়। লম্বা নামে "…" দেখানো CSS-এর কাজ (.sp-place-t, ৪.৩.১); এখানে শুধু textContent বদলায়। আগের লেখার সমান হলে DOM ছোঁয়া হয় না।
     r.ok মিথ্যা: why "off" বা "consent" হলে ঘর মুছে লুকানো (ব্যবহারকারী সুইচ বন্ধ বা সম্মতি ফেরালে নাম আর দেখানো চলবে না)। অন্য ব্যর্থতায় (অফলাইন, সময় শেষ, ব্যস্ত, নাম নেই) আগের নাম যেমন আছে তেমন থাকে, ফাঁকা বা ভাঙা কিছু বসে না। কোন চেহারা দেখাতে হবে (স্থানাঙ্ক বা "অফলাইন অবস্থান") সেটি ৪.৩.৪-এর কাজ।
     L বা L.txt না থাকলে বা r বস্তু না হলে false, ত্রুটি ছোড়ে না।
   plLiveClear(L) → ঘর ফাঁকা করে লুকায় (ট্রিপ শুরু, বিরতি, শেষ), title সরায়, চলতি plLiveUpdate-এর বাকি উত্তরও বাতিল (আর বসবে না)।
   plLiveUpdate(L, lat, lng) → Promise<প্লেস-ফল>, কখনো reject করে না। plPlace (ক্যাশ-সহ) ডেকে ফল plLiveSet-এ দেয়। পরপর ডাকলে শুধু সবচেয়ে নতুন ডাকের ফল বসে: পুরোনো ধীর উত্তর পরে এসে নতুন নামকে মুছে দেয় না (গাড়ি এলাকা পেরিয়ে গেলে)। ফেরত ফল সবসময় plPlace-এর নিজের ফল, নতুনের আগে বাতিল হলে ডাকনেওয়ালা তা দেখলেও লেখা বসে না।
     ঘন ঘন ডাকা নিরাপদ: একই ~১১০ মিটারের ঘরে ক্যাশ থেকে আসে, একই চাবির চলতি কল একটিই (plPlace-এর নিয়ম)। তবু ডাকনেওয়ালা প্রতিটি জিপিএস বিন্দুতে না ডেকে কয়েক সেকেন্ড বা কয়েকশো মিটার পরপর ডাকলে ভালো (সংযোগ ৭.১৩-এ)। */

var PL_LIVE_MAX=120;
function plLiveHide(L){
L.txt.textContent="";
L.el.hidden=true;
L.el.setAttribute("data-on","0");
if(typeof L.el.removeAttribute==="function")L.el.removeAttribute("title");else L.el.setAttribute("title","")}

function plLiveSet(L,r){
try{
if(!L||!L.el||!L.txt||!r||typeof r!=="object")return false;
if(r.ok!==true){
if(r.why==="off"||r.why==="consent")plLiveHide(L);
return false}
var n=plStr(r.name,PL_LIVE_MAX);
if(!n)return false;
if(L.txt.textContent!==n)L.txt.textContent=n;
L.el.setAttribute("title",plStr(r.full,400)||n);
L.el.hidden=false;
L.el.setAttribute("data-on","1");
return true}
catch(e){plErr("লাইভ হেডারে লেখা",e);return false}}

function plLiveClear(L){
try{
if(!L||!L.el||!L.txt)return false;
L.seq=(L.seq||0)+1;
plLiveHide(L);
return true}
catch(e){plErr("লাইভ হেডার মোছা",e);return false}}

function plLiveUpdate(L,lat,lng){
try{
if(!L||!L.el||!L.txt)return Promise.resolve(plFail("coord"));
var my=L.seq=(L.seq||0)+1;
return plPlace(lat,lng).then(function(r){
if(L.seq===my)plLiveSet(L,r);
return r},function(e){plErr("লাইভ হেডার হালনাগাদ",e);return plFail("net")})}
catch(e){plErr("লাইভ হেডার হালনাগাদ",e);return Promise.resolve(plFail("net"))}}

/* ───── ভাগ ৪.৩.৩: সারসংক্ষেপ পাতার শুরু ও শেষের ঠিকানা কার্ড ─────
   ট্রিপ শেষের সারসংক্ষেপ কার্ডে (speedo.js-এর spSummary, ৭.১১.১) যাত্রা শুরুর ও শেষের জায়গার নাম পাশাপাশি দেখানোর ঘর। সরু পর্দায় আপনিই নিচে নিচে আসে (CSS grid, auto-fit)। প্রতিটি সারিতে পিন-আইকন, ছোট লেবেল (\"শুরু\"/\"শেষ\") ও নাম। নাম ২ লাইন পর্যন্ত ভাঙে, তার বেশি হলে \"…\"; পুরো ঠিকানা title-এ।
   plSumMake() → {el, start, end, seq}, document না থাকলে বা বানাতে না পারলে null (ত্রুটি ছোড়ে না, লগে যায়)।
     el    div.sp-place-sum, শুরুতে hidden=true ও data-on=\"0\", role=\"group\", aria-label \"যাত্রার শুরু ও শেষের জায়গা\"। সুইচ বন্ধ, সম্মতি নেই বা নাম পাওয়া যায়নি হলে কার্ড দেখানোই হয় না, সারসংক্ষেপ আগের মতোই থাকে।
     start, end  প্রতিটি {row, lab, txt}: row (div.sp-ps-row, শুরুতে hidden), lab (লেবেল), txt (নাম, শুরুতে ফাঁকা)। একটি জায়গার নাম এলে ও অন্যটির না এলে শুধু যেটি এল সেই সারি দেখায়; না-আসা সারির চেহারা (স্থানাঙ্ক বা \"অফলাইন অবস্থান\") ৪.৩.৪-এর কাজ।
   plSumSet(S, which, r) → true (নাম বসানো/থাকা) | false। which = \"start\" | \"end\", r = plPlace()-এর ফল (বা {ok:true,name,full} আকারের বস্তু)।
     r.ok সত্য ও name থাকলে: সেই সারির txt-এ নাম (বড়জোর ১২০ অক্ষর, textContent, তাই HTML ঢোকে না), title-এ পুরো ঠিকানা, সারি ও কার্ড দেখানো। আগের লেখার সমান হলে DOM ছোঁয়া হয় না।
     r.ok মিথ্যা: why \"off\" বা \"consent\" হলে দুই সারিই মুছে কার্ড লুকানো (ব্যবহারকারী বন্ধ করলে বা সম্মতি ফেরালে নাম আর দেখানো চলবে না)। অন্য ব্যর্থতায় যা আছে তাই থাকে।
     S ভুল, which অচেনা বা r বস্তু না হলে false, ত্রুটি ছোড়ে না।
   plSumClear(S) → দুই সারি ফাঁকা করে কার্ড লুকায়, চলতি plSumUpdate-এর বাকি উত্তরও বাতিল (পাতা বদলে গেলে পুরোনো উত্তর আর বসে না)।
   plSumUpdate(S, from, to) → Promise<{start, end}>, কখনো reject করে না। from ও to প্রতিটি [lat,lng,...] (পথের বিন্দু) বা {lat,lng}। দুটির জন্যই plPlace (ক্যাশসহ) ডাকে, প্রতিটির ফল এলেই সেই সারি বসায়; অন্যটির জন্য অপেক্ষা নেই। শুরু ও শেষ একই ~১১০ মিটারের ঘরে পড়লে plPlace-এর নিয়মে একটিই কল। পরপর ডাকলে শুধু নতুন ডাকের ফল বসে। ফেরত মান প্রতিটি plPlace-এর নিজের ফল (ভুল স্থানাঙ্কে {ok:false, why:\"coord\"})।
   এখনকার সংযোগ: speedo.js-এর spSummary typeof যাচাই করে (plSumMake) ছবির নিচে বসায় (S.place) ও শেষ-হওয়া, ২+ বিন্দুর ট্রিপে plSumUpdate ডাকে। speedo-place.js লোড না থাকলে (৭.১৩.৪-এর আগে) কিছুই বদলায় না। এই ভাগ নিজে কোনো নেটওয়ার্ক-কল করে না। */

var PL_SUM_TXT={label:"যাত্রার শুরু ও শেষের জায়গা",start:"শুরু",end:"শেষ"};

function plPinSvg(){
var NS="http://www.w3.org/2000/svg";
var pin=document.createElementNS(NS,"svg");
pin.setAttribute("class","sp-place-pin");
pin.setAttribute("viewBox","0 0 24 24");
pin.setAttribute("aria-hidden","true");
pin.setAttribute("focusable","false");
var path=document.createElementNS(NS,"path");
path.setAttribute("d","M12 21s-6.5-5.9-6.5-11a6.5 6.5 0 0 1 13 0c0 5.1-6.5 11-6.5 11z");
path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");
path.setAttribute("stroke-width","2");path.setAttribute("stroke-linejoin","round");
var dot=document.createElementNS(NS,"circle");
dot.setAttribute("cx","12");dot.setAttribute("cy","10");dot.setAttribute("r","2.3");
dot.setAttribute("fill","currentColor");
pin.appendChild(path);pin.appendChild(dot);
return pin}

function plSumRow(kind,label){
var row=plEl("div","sp-ps-row sp-ps-"+kind);
row.hidden=true;
row.setAttribute("data-on","0");
row.appendChild(plPinSvg());
var col=plEl("div","sp-ps-col");
var lab=plEl("span","sp-ps-lab",label);
var txt=plEl("span","sp-ps-t");
col.appendChild(lab);col.appendChild(txt);row.appendChild(col);
return {row:row,lab:lab,txt:txt}}

function plSumMake(){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function"||typeof document.createElementNS!=="function")return null;
var el=plEl("div","sp-place-sum");
el.hidden=true;
el.setAttribute("data-on","0");
el.setAttribute("role","group");
el.setAttribute("aria-label",PL_SUM_TXT.label);
var a=plSumRow("start",PL_SUM_TXT.start),b=plSumRow("end",PL_SUM_TXT.end);
el.appendChild(a.row);el.appendChild(b.row);
return {el:el,start:a,end:b,seq:0}}
catch(e){plErr("সারসংক্ষেপের ঠিকানা কার্ড বানানো",e);return null}}

function plSumOk(S){
return !!(S&&S.el&&S.start&&S.end&&S.start.row&&S.start.txt&&S.end.row&&S.end.txt)}

function plSumHideRow(R){
R.txt.textContent="";
R.row.hidden=true;
R.row.setAttribute("data-on","0");
if(typeof R.row.removeAttribute==="function")R.row.removeAttribute("title");else R.row.setAttribute("title","")}

function plSumHide(S){
plSumHideRow(S.start);plSumHideRow(S.end);
S.el.hidden=true;
S.el.setAttribute("data-on","0")}

function plSumSet(S,which,r){
try{
if(!plSumOk(S)||(which!=="start"&&which!=="end")||!r||typeof r!=="object")return false;
if(r.ok!==true){
if(r.why==="off"||r.why==="consent")plSumHide(S);
return false}
var n=plStr(r.name,PL_LIVE_MAX);
if(!n)return false;
var R=S[which];
if(R.txt.textContent!==n)R.txt.textContent=n;
R.row.setAttribute("title",plStr(r.full,400)||n);
R.row.hidden=false;
R.row.setAttribute("data-on","1");
S.el.hidden=false;
S.el.setAttribute("data-on","1");
return true}
catch(e){plErr("সারসংক্ষেপে ঠিকানা বসানো",e);return false}}

function plSumClear(S){
try{
if(!plSumOk(S))return false;
S.seq=(S.seq||0)+1;
plSumHide(S);
return true}
catch(e){plErr("সারসংক্ষেপের ঠিকানা মোছা",e);return false}}

/* [lat,lng,...] বা {lat,lng} থেকে {lat,lng} | null */
function plSumPt(p){
if(Array.isArray(p)&&p.length>=2&&plCoordOk(p[0],p[1]))return {lat:p[0],lng:p[1]};
if(p&&typeof p==="object"&&!Array.isArray(p)&&plCoordOk(p.lat,p.lng))return {lat:p.lat,lng:p.lng};
return null}

function plSumOne(S,which,pt,my){
var q=plSumPt(pt);
if(!q)return Promise.resolve(plFail("coord"));
return plPlace(q.lat,q.lng).then(function(r){
if(S.seq===my)plSumSet(S,which,r);
return r},function(e){plErr("সারসংক্ষেপের ঠিকানা হালনাগাদ",e);return plFail("net")})}

function plSumUpdate(S,from,to){
try{
if(!plSumOk(S)){var f=plFail("coord");return Promise.resolve({start:f,end:f})}
var my=S.seq=(S.seq||0)+1;
return Promise.all([plSumOne(S,"start",from,my),plSumOne(S,"end",to,my)]).then(function(a){return {start:a[0],end:a[1]}})}
catch(e){plErr("সারসংক্ষেপের ঠিকানা হালনাগাদ",e);var g=plFail("net");return Promise.resolve({start:g,end:g})}}
