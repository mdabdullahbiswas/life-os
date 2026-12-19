/* আমার কাজ · errlog.js (ধাপ ৫৩) — ত্রুটি নীরবে জমানো। সবার আগে লোড হয়, যাতে বাকি ফাইলের ত্রুটিও ধরা পড়ে।
   জমা থাকে এই ফোনেই (localStorage), কোথাও পাঠানো হয় না। কাজের নাম, টাকা বা পাসওয়ার্ড রাখা হয় না। */
var ERK="amar-kaj-errs",ERMAX=40,erMem=[],erTest=false,erVer="";
/* সংস্করণ আগেই জেনে রাখা হয়, যাতে রিপোর্ট এক চাপেই (দেরি ছাড়া) তৈরি হয় — দেরি হলে ফোন কপি আটকে দেয় */
try{if(window.caches&&caches.keys)caches.keys().then(function(k){erVer=k.filter(function(x){return x.indexOf("amar-kaj")===0}).join(", ")}).catch(function(){})}catch(e){}
function erClean(s,n){s=String(s==null?"":s);s=s.replace(/(access_token|refresh_token|apikey|token|password|Bearer)([=:\s]+)[^\s&"',;]+/gi,"$1$2***");s=s.split(location.origin).join("");return s.length>n?s.slice(0,n)+"…":s}
function erLoad(){try{var j=JSON.parse(localStorage.getItem(ERK)||"[]");if(Array.isArray(j))return j}catch(e){}return erMem.slice()}
function erSave(a){erMem=a.slice();try{localStorage.setItem(ERK,JSON.stringify(a))}catch(e){}}
function logErr(where,e,extra){
try{
var msg=e&&e.message!==undefined?e.message:e,stk=e&&e.stack?String(e.stack).split("\n").slice(0,4).join(" | "):"";
msg=erClean(msg||"অজানা ত্রুটি",200);stk=erClean(stk,360);where=erClean(where||"?",60);
var a=erLoad(),now=Date.now(),hit=null;
for(var i=a.length-1;i>=0;i--){if(a[i].w===where&&a[i].m===msg){hit=a[i];break}}
if(hit){hit.n=(hit.n||1)+1;hit.t=now}else{a.push({t:now,w:where,m:msg,s:stk,n:1,x:extra?erClean(extra,80):"",ts:erTest?1:0});if(a.length>ERMAX)a=a.slice(a.length-ERMAX)}
erSave(a);
try{if(typeof erUI==="function")erUI()}catch(x){}
}catch(x){}
}
addEventListener("error",function(ev){
if(ev.target&&ev.target!==window&&(ev.target.src||ev.target.href)){var u=String(ev.target.src||ev.target.href);if(u.indexOf(location.origin)===0)logErr("ফাইল লোড হয়নি",new Error(erClean(u,120)));return}
logErr("কোড",ev.error||ev.message,(ev.filename?String(ev.filename).split("/").pop():"")+(ev.lineno?":"+ev.lineno:""))
},true);
addEventListener("unhandledrejection",function(ev){logErr("প্রতিশ্রুতি (promise)",ev.reason)});
function erClear(){erSave([]);try{if(typeof erUI==="function")erUI()}catch(x){}}
function erReport(cb){
var a=erLoad(),L=[];
L.push("আমার কাজ — ত্রুটির রিপোর্ট");
L.push("সময়: "+new Date().toISOString());
L.push("ব্রাউজার: "+erClean(navigator.userAgent,160));
L.push("অ্যাপ হিসেবে চালু: "+(((window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone)?"হ্যাঁ":"না")+" · ইন্টারনেট: "+(navigator.onLine?"আছে":"নেই")+" · পর্দা: "+innerWidth+"×"+innerHeight);
L.push("মোট ত্রুটি: "+a.length);
function fin(v){
L.splice(3,0,"সংস্করণ: "+(v||"জানা যায়নি"));
a.slice().reverse().forEach(function(o,i){L.push("");L.push((i+1)+". "+new Date(o.t).toISOString()+(o.n>1?" (×"+o.n+")":"")+(o.ts?" [পরীক্ষামূলক]":""));L.push("   কোথায়: "+o.w+(o.x?" · "+o.x:""));L.push("   বার্তা: "+o.m);if(o.s)L.push("   স্ট্যাক: "+o.s)});
cb(L.join("\n"))}
try{if(window.caches&&caches.keys){caches.keys().then(function(k){fin(k.filter(function(x){return x.indexOf("amar-kaj")===0}).join(", "))}).catch(function(){fin("")});return}}catch(e){}
fin("")
}
