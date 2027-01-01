/* আমার কাজ · mh-lazy.js — বড় পাতার মডিউল দরকার হলে লোড (lazy-load)
   হোম/নামাজ/কাজ/হিসাব শুরুতেই আসে। বাকি বড় ফাইল (ব্যাগ, বই, চেকলিস্ট,
   খতম, জিকির, রোজা, পড়াশোনা ইত্যাদি) সেই পাতা খুললে বা AI/ব্যাকআপের
   দরকারে আসে; অ্যাপ খালি থাকলে (idle) আড়ালে একে একে এসে ক্যাশে জমে,
   যাতে সিঙ্ক, রিমাইন্ডার ও অফলাইন আগের মতোই চলে।
   mh-lang.js (English অভিধান) শুধু ভাষা English হলেই আসে। */
(function(){
"use strict";
var PAGES={
check:["checklist.js"],
bag:["bag.js"],
khatm:["khatm.js"],
zikr:["zikr.js"],
roza:["roza.js"],
ramadan:["roza.js","mh-ibadat.js"],
learn:["mh-ibadat.js"],
study:["books.js","mh-study.js"],
books:["books.js","mh-study.js"],
vault:["mh-vault.js"],
meet:["mh-meet.js"],
pc:["mh-meet.js"],
items:["mh-items.js"],
find:["find-stats.js"],
stats:["find-stats.js"]
};
var ALL=["checklist.js","books.js","bag.js","khatm.js","zikr.js","roza.js",
"mh-vault.js","mh-meet.js","mh-items.js","mh-study.js","mh-ibadat.js","find-stats.js"];
var state={},waiters={};
function pill(on){
var p=document.getElementById("mhLazyPill");
if(on&&!p){
p=document.createElement("div");p.id="mhLazyPill";p.textContent="লোড হচ্ছে…";
p.style.cssText="position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:9998;"+
"background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#ddd);"+
"border-radius:999px;padding:8px 18px;font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,.18)";
document.body.appendChild(p);
}
if(p)p.style.display=on?"":"none";
}
function loadOne(f){
if(state[f]==="ok")return Promise.resolve();
if(waiters[f])return waiters[f];
state[f]="loading";
waiters[f]=new Promise(function(res,rej){
var s=document.createElement("script");
s.src=f;s.async=false;
s.onload=function(){state[f]="ok";delete waiters[f];after(f);res()};
s.onerror=function(){state[f]="";delete waiters[f];s.remove();rej(new Error(f))};
document.head.appendChild(s);
});
return waiters[f];
}
function after(f){
/* ব্যাগ পাতায় mh-home-এর বাড়তি অংশ (আগে mh-home নিজে মুড়ত) */
if(f==="bag.js"&&typeof bgOpen==="function"&&typeof mhBagExtras==="function"&&!bgOpen._mhWrapped){
var orig=bgOpen;
bgOpen=function(){orig();mhBagExtras()};
bgOpen._mhWrapped=1;
}
/* হোমের বই/ব্যাগ কার্ড: মডিউল এলে হোমে থাকলে আবার আঁকা */
if((f==="books.js"||f==="bag.js")&&(!location.hash||location.hash==="#home")&&typeof homeOpen==="function"){
try{homeOpen()}catch(e){}
}
}
window.mhLazy=function(files){
var list=(files||[]).filter(function(f){return state[f]!=="ok"});
if(!list.length)return Promise.resolve();
pill(true);
var p=Promise.resolve();
list.forEach(function(f){p=p.then(function(){return loadOne(f)})});
return p.then(function(){pill(false)},function(e){pill(false);throw e});
};
window.mhLazyAll=function(){return window.mhLazy(ALL)};
/* core.js show() থেকে: পাতার মডিউল না এলে লোড করে আবার show() */
window.mhLazyPage=function(v){
var files=PAGES[v];
if(!files||files.every(function(f){return state[f]==="ok"}))return false;
window.mhLazy(files).then(function(){
if(location.hash.slice(1)===v&&typeof show==="function")show();
}).catch(function(){
if(typeof toast==="function")toast("পাতা লোড হয়নি — ইন্টারনেট দেখে আবার চাপুন");
});
return true;
};
/* ভাষা English হলে অভিধান এখনই; বাংলা হলে একদমই নয় */
try{
var lang=JSON.parse(localStorage.getItem("amarKajExtra")||"{}").lang;
if(lang==="en")loadOne("mh-lang.js").catch(function(){});
else{window.LANG="bn";if(typeof window.L!=="function")window.L=function(s){return s}}
}catch(e){}
/* প্রথম লোডেই lazy পাতার হ্যাশ থাকলে এখনই আনা */
try{var hv=location.hash.slice(1);if(PAGES[hv])window.mhLazyPage(hv)}catch(e){}
/* অ্যাপ খালি থাকলে আড়ালে বাকি মডিউল: সিঙ্ক/রিমাইন্ডার/অফলাইন ক্যাশের জন্য।
   ডাটা-সাশ্রয়ী মোডে (saveData) আড়ালে নামানো হয় না, দরকারে আসবে। */
function idlePrefetch(){
try{if(navigator.connection&&navigator.connection.saveData)return}catch(e){}
var i=0;
function step(){
while(i<ALL.length&&state[ALL[i]]==="ok")i++;
if(i>=ALL.length)return;
loadOne(ALL[i++]).catch(function(){}).then(function(){
if(window.requestIdleCallback)requestIdleCallback(step,{timeout:4000});
else setTimeout(step,600);
});
}
if(window.requestIdleCallback)requestIdleCallback(step,{timeout:4000});
else setTimeout(step,1200);
}
if(document.readyState==="complete")setTimeout(idlePrefetch,1500);
else window.addEventListener("load",function(){setTimeout(idlePrefetch,1500)});
})();
