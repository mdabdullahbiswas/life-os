/* আমার কাজ · speedo-place.js — ইন্টারনেট থাকলে জায়গার নাম আনা (ধাপ ৭.১২.৪)
   এই ফাইলে ৪টি ভাগ জোড়া হবে, একটি একটি করে। এখন আছে শুধু:
     ভাগ ১: ইন্টারনেট সংযোগ ও অপশন (সুইচ) চেক।
     (ভাগ ২ সম্মতি বার্তা, ভাগ ৩ রিভার্স জিওকোডিং কল, ভাগ ৪ ক্যাশ ও পর্দায় দেখানো, এখনো লেখা হয়নি।)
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
offline:"ইন্টারনেট নেই, তাই এখন জায়গার নাম আনা যাচ্ছে না। অবস্থান আর পথ আগের মতোই রেকর্ড হচ্ছে।"};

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
