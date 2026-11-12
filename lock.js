/* আমার কাজ · lock.js — অ্যাপ লক (পিন ও বায়োমেট্রিক)
   ধাপ ৬.১.১: পিন সংরক্ষণ নীতি (পিন কখনো প্লেন টেক্সটে সেভ না করা)। ধাপ ৬.১.২: হ্যাশ ও সল্ট (পিনে সল্ট মিশিয়ে হ্যাশ বানানো ও মেলানো)। ধাপ ৬.১.৩: সিঙ্ক ও ব্যাকআপ থেকে বাদ (যাচাই ও লকের ডেটা বাইরে যাচ্ছে কি না দেখার ফাংশন)। ধাপ ৬.২.১: ক্রিপ্টো API (crypto.subtle.digest দিয়ে SHA-256, ব্রাউজারে চলে কি না ও ফল ঠিক কি না যাচাই)। ধাপ ৬.২.২: প্রথমবার পিন তৈরির ফর্ম ও কনফার্ম। ধাপ ৬.৩.১: ফুল-স্ক্রিন লক পর্দার লেআউট (পুরো অ্যাপের ওপর ঢাকা ওভারলে)। ধাপ ৬.৩.২: অন-স্ক্রিন নাম্বার প্যাড। ধাপ ৬.৩.৩: ভুল পিনের কাঁপুনি। ধাপ ৬.৪.১: অ্যাপ চালুর সময় লক পর্দা (রেন্ডারিং ব্লকিং)। ধাপ ৬.৫.১: ব্যাকগ্রাউন্ডে যাওয়ার পর সময় মাপা। ধাপ ৬.৫.২: লক হওয়ার সময় বেছে নেওয়া (১, ৫ বা ১৫ মিনিট)। ধাপ ৬.৬.১: ভুল পিনের গণনার কাউন্টার। ধাপ ৬.৬.২: কুল-ডাউন (৫ বার ভুলে ৩০ সেকেন্ড অপেক্ষা, পরের প্রতিটি ভুলে দ্বিগুণ)। ধাপ ৬.৭.১: বায়োমেট্রিক (WebAuthn) দিয়ে আনলক, ডিভাইসে সমর্থন থাকলে ও চালু করলে। ধাপ ৬.৭.২: বায়োমেট্রিক না হলে পিনে ফেরা। ধাপ ৬.৮.১: লক চালুর আগে ব্যাকআপ নেওয়ার সতর্কতা। ধাপ ৬.৮.২: পিন ভুলে গেলে সব মুছে নতুন করে শুরু (ইমার্জেন্সি রিসেট)। ধাপ ৬.৯ ও ৬.১০ এখনো আসেনি। ধাপ ৬.৯: সেটিংস পাতায় লকের সুইচ (চালু/বন্ধ), পিন বদল ও বাকি লকের সেটিং।
   নির্ভর করে: শুধু toast (core.js, না থাকলে চুপ) আর আগের ফাইলের CSS ক্লাস (card, zk-f, acts, primary)। index.html-এ <body>-এর ঠিক পরেই defer ছাড়া জোড়া (৬.৪.১), কারণ লক পর্দা অন্য সব কোডের আগে চালু হওয়া লাগবে। sw.js-এর CODE তালিকায়ও আছে। */

/* ───── ধাপ ৬.১.১: পিন সংরক্ষণ নীতি ─────
   নিয়ম ১: পিন (যেমন 1234) কোথাও লেখা হবে না: না localStorage-এ, না IndexedDB-তে, না কোনো ভেরিয়েবলে যা পরে সংরক্ষিত হয়, না লগে (errlog.js-এ), না টোস্টে।
   নিয়ম ২: পিন শুধু ব্যবহারকারীর টাইপ করার মুহূর্তে মেমোরিতে থাকে। যাচাই বা হ্যাশ শেষ হলেই সেই ভেরিয়েবল খালি করে দেওয়া হবে।
   নিয়ম ৩: ফোনে শুধু এই দুটি জিনিস থাকবে: সল্ট (প্রতিবার নতুন এলোমেলো মান) আর পিন+সল্টের হ্যাশ। হ্যাশ থেকে পিন ফেরানো যায় না। হ্যাশ বানানোর কাজ ৬.১.২ ও ৬.২.১-এ আসছে।
   নিয়ম ৪: লকের ডেটা সিঙ্ক বা ব্যাকআপে যাবে না (৬.১.৩)।
   নিয়ম ৫: পিন ভুলে গেলে ফেরানোর কোনো পথ নেই, শুধু রিসেট (৬.৮)। কারণ পিন কোথাও রাখাই হয় না।

   ফোনের localStorage-এর চাবি amarKajLock: {"v":1,"s":"সল্ট (hex)","h":"হ্যাশ (hex)"}
   ঐচ্ছিক ঘর "t" = লক হওয়ার মিনিট (১, ৫ বা ১৫; ৬.৫.২), না থাকলে ১। ঐচ্ছিক ঘর "f" = পরপর ভুল পিনের সংখ্যা (৬.৬.১), না থাকলে ০। ঐচ্ছিক ঘর "u" = কুল-ডাউন শেষ হওয়ার সময় (Date.now()-এর মিলিসেকেন্ড, ৬.৬.২), না থাকলে অপেক্ষা নেই। ঐচ্ছিক ঘর "b" = বায়োমেট্রিকের তথ্য {i,k,a} (৬.৭.১), না থাকলে বায়োমেট্রিক বন্ধ।
   (পরের ধাপে এখানেই যোগ হবে: ভুল গণনা, কুল-ডাউন সময়, বায়োমেট্রিক চালু কি না)। */
var LK_KEY="amarKajLock",LK_TIMEOUTS=[1,5,15],LK_TIMEOUT_DEF=1;
/* ধাপ ৬.৬.২-এর ধ্রুবক এখানে, কারণ ৬.৪.১-এর lkBoot ফাইল লোডের সময়ই চলে, তার আগে এগুলোর মান বসা চাই */
var LK_COOL_AT=5,LK_COOL_BASE=30,LK_COOL_MAX=3600,lkCoolT=null;
/* ধাপ ৬.৭-এর ধ্রুবক ও অবস্থা, একই কারণে এখানে (lkBoot ফাইল লোডের সময়ই lkShow ডাকে) */
var LK_BIO_ALGS=[-7,-257],lkBioBusy=false;
/* ধাপ ৬.৮.২: রিসেট চলছে কি না (চলার সময় দ্বিতীয়বার শুরু হয় না) */
var lkResetting=false;

/* সংরক্ষণযোগ্য কি না যাচাই: সল্ট ও হ্যাশ দুটোই কমপক্ষে ৩২ অক্ষরের hex হতে হবে। ৪-৮ অঙ্কের কোনো সংখ্যা বা অন্য কোনো লেখা এখানে আটকে যাবে, তাই ভুল করেও প্লেন পিন সেভ হতে পারে না। */
function lkCountOk(n){return typeof n==="number"&&isFinite(n)&&n>=0&&n<=1000&&Math.floor(n)===n}
function lkShapeOk(o){
if(!o||typeof o!=="object"||o.v!==1)return false;
var hex=/^[0-9a-f]{32,}$/;
if(typeof o.s!=="string"||typeof o.h!=="string"||!hex.test(o.s)||!hex.test(o.h))return false;
for(var p in o){if(!Object.prototype.hasOwnProperty.call(o,p))continue;
var v=o[p];if(typeof v==="string"&&/^\d{4,8}$/.test(v))return false}
return true}

/* পড়া: ডেটা না থাকলে বা নষ্ট হলে null (মানে লক বন্ধ বা সেটআপ হয়নি) */
function lkRead(){
try{var r=localStorage.getItem(LK_KEY);if(!r)return null;var o=JSON.parse(r);return lkShapeOk(o)?o:null}catch(e){return null}}

/* লেখা: শুধু যাচাইয়ে পাশ করা {v,s,h} লেখে। ব্যর্থ হলে false ফেরায় (ত্রুটির লগে পিন যাবে না, শুধু কারণের নাম) */
function lkWrite(o){
if(!lkShapeOk(o)){try{if(typeof logErr==="function")logErr("লক সংরক্ষণ বাতিল",new Error("আকৃতি ঠিক নেই"))}catch(e){}return false}
var r={v:1,s:o.s,h:o.h};if(LK_TIMEOUTS.indexOf(o.t)>=0)r.t=o.t;if(lkCountOk(o.f)&&o.f>0)r.f=o.f;if(typeof o.u==="number"&&isFinite(o.u)&&o.u>0)r.u=Math.floor(o.u);var bb=lkBioShape(o.b);if(bb)r.b=bb;if(typeof o.n==="number"&&o.n>=4&&o.n<=8&&Math.floor(o.n)===o.n)r.n=o.n;
try{localStorage.setItem(LK_KEY,JSON.stringify(r));return true}catch(e){return false}}

/* ───── ধাপ ৬.১.২: হ্যাশ ও সল্ট ─────
   সল্ট = ১৬ বাইটের এলোমেলো মান (crypto.getRandomValues), প্রতিবার পিন বানানোর সময় নতুন। তাই একই পিন দুই ফোনে দুই রকম হ্যাশ দেয়।
   হ্যাশ = SHA-256(সল্ট + ":" + পিন), crypto.subtle.digest দিয়ে। ফল ৬৪ অক্ষরের hex।
   পিন শুধু এই ফাংশনগুলোর প্যারামিটারে থাকে, কোথাও জমা হয় না (নিয়ম ১-২)। crypto.subtle শুধু https বা localhost-এ চলে, না চললে false ফেরে, পিন সেভ হয় না। */
function lkHex(buf){var a=new Uint8Array(buf),s="";for(var i=0;i<a.length;i++)s+=(a[i]<16?"0":"")+a[i].toString(16);return s}
function lkSalt(){var a=new Uint8Array(16);crypto.getRandomValues(a);return lkHex(a)}
function lkHash(pin,salt){
return crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+":"+pin)).then(lkHex)}
/* (ধাপ ৬.২.১: ব্রাউজারে লাগা সব জিনিস আছে কি না, আর SHA-256 আদৌ ঠিক ফল দেয় কি না, নিচে lkCryptoOk ও lkSelfTest-এ) */

/* নতুন পিন বসানো: নতুন সল্ট বানিয়ে হ্যাশ সেভ করে। Promise<true|false> */
function lkSetPin(pin){
if(typeof pin!=="string"||!/^\d{4,8}$/.test(pin))return Promise.resolve(false);
if(!lkCryptoOk())return Promise.resolve(false);
var s=lkSalt(),old=lkRead(),keepT=old?old.t:0,keepB=old?old.b:null,pn=pin.length;
return lkHash(pin,s).then(function(h){pin=null;return lkWrite({v:1,s:s,h:h,t:keepT,b:keepB,n:pn})}).catch(function(e){pin=null;try{if(typeof logErr==="function")logErr("পিন হ্যাশ",e)}catch(x){}return false})}

/* পিন মেলানো: সংরক্ষিত সল্ট দিয়ে হ্যাশ করে তুলনা। তুলনা অক্ষর ধরে ধরে, মাঝপথে থামে না (সময় মেপে আন্দাজ ঠেকাতে)। Promise<true|false> */
function lkCheckPin(pin){
var o=lkRead();if(!o||!lkCryptoOk())return Promise.resolve(false);
return lkHash(pin,o.s).then(function(h){pin=null;var d=h.length^o.h.length;for(var i=0;i<h.length;i++)d|=h.charCodeAt(i)^o.h.charCodeAt(i);return d===0}).catch(function(){pin=null;return false})}

/* ───── ধাপ ৬.১.৩: সিঙ্ক ও ব্যাকআপ থেকে বাদ ─────
   কোড পড়ে যা পাওয়া গেছে (কোনো পুরোনো ফাইল বদলাতে হয়নি):
   • ব্যাকআপ: account.js-এর bkData() নির্দিষ্ট তালিকা থেকে ফাইল বানায় (থিম, কাজ, নামাজ, জিকির, রোজা, বই, ব্যাগ)। localStorage-এর সব চাবি তোলে না, তাই amarKajLock নিজে থেকেই বাইরে।
   • ব্যাকআপ ফেরানো: প্রতিটি মডিউল (kbRestore, bgRestore ইত্যাদি) শুধু নিজের নির্দিষ্ট চাবিতে লেখে। তাই কেউ বানানো ব্যাকআপ ফাইল দিয়ে লকের হ্যাশ বদলে পিন এড়াতে পারবে না।
   • সিঙ্ক: সার্ভারে যায় শুধু কাজ, সেক্টর (storage.js-এর outbox) আর dsReg/dsMake-এ নিবন্ধিত চাবি (daysync.js)। amarKajLock কোথাও নিবন্ধিত নয়, লেখা হলেও daysync-এর নজরদারি (W) একে ধরে না।
   নিয়ম: লকের চাবি কখনো bkData()-তে যোগ হবে না, কখনো dsReg-এ দেওয়া হবে না, আর কোনো মডিউলের ব্যাকআপে লকের মান ঢোকানো যাবে না। ভবিষ্যতে এমন কিছু যোগ করলে নিচের যাচাই (lkLeakCheck) ধরে ফেলবে। */

/* যাচাই: ব্যাকআপ-ফাইলের লেখা আর সিঙ্কের অপেক্ষা-তালিকায় লকের সল্ট, হ্যাশ বা চাবির নাম আছে কি না দেখে। ফল = সমস্যার তালিকা (খালি মানে ঠিক আছে)। লক সেটআপ না থাকলে হ্যাশ নেই, তখন শুধু চাবির নাম দেখা হয়। পিন নিজে কোথাও নেই, তাই পিন খোঁজার কিছু নেই। */
function lkLeakCheck(){
var bad=[],o=lkRead(),needles=[LK_KEY];if(o){needles.push(o.s);needles.push(o.h);if(lkBioShape(o.b)){needles.push(o.b.i);needles.push(o.b.k)}}
function has(txt){for(var i=0;i<needles.length;i++)if(txt.indexOf(needles[i])>=0)return true;return false}
try{if(typeof bkData==="function"&&has(bkData()))bad.push("ব্যাকআপ ফাইলে লকের তথ্য আছে")}catch(e){bad.push("ব্যাকআপ যাচাই করা যায়নি")}
try{if(typeof outbox!=="undefined"&&has(JSON.stringify(outbox)))bad.push("সিঙ্কের অপেক্ষা-তালিকায় লকের তথ্য আছে")}catch(e){bad.push("সিঙ্ক যাচাই করা যায়নি")}
return bad}

/* ───── ধাপ ৬.২.১: ক্রিপ্টো API ─────
   পিনকে SHA-256-এ রূপান্তরের কাজ আসলে lkHash-এ (৬.১.২), আর সেটি ব্রাউজারের crypto.subtle.digest-ই ডাকে। এই ধাপে যোগ হলো দুটি যাচাই, যাতে লক সেটআপের আগেই জানা যায় ব্রাউজার পারবে কি না। */

/* ব্রাউজারে দরকারি তিনটি জিনিসই আছে কি না: crypto.subtle (শুধু https বা localhost-এ থাকে), getRandomValues, TextEncoder */
function lkCryptoOk(){
try{return !!(window.crypto&&crypto.subtle&&typeof crypto.subtle.digest==="function"&&typeof crypto.getRandomValues==="function"&&typeof TextEncoder!=="undefined")}catch(e){return false}}

/* জানা উত্তরে পরীক্ষা: SHA-256("abc") ঠিক এই ৬৪ অক্ষর হওয়ার কথা (আন্তর্জাতিক মান)। না মিললে লক চালু করা উচিত নয়, কারণ হ্যাশ নির্ভরযোগ্য নয়। Promise<true|false>; পিন ব্যবহার হয় না। */
function lkSelfTest(){
if(!lkCryptoOk())return Promise.resolve(false);
return crypto.subtle.digest("SHA-256",new TextEncoder().encode("abc")).then(function(b){return lkHex(b)==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"}).catch(function(){return false})}

/* ───── ধাপ ৬.২.২: সেটআপ ইন্টারফেস (প্রথমবার পিন তৈরি ও কনফার্ম) ─────
   lkSetupForm(onDone): একটি কার্ড (DOM) ফেরায়, যেখানে ইচ্ছা বসানো যায় (৬.৯-এ "আরও" পাতায় বসবে)। দুটি ঘর: নতুন পিন, আবার লিখুন। পিন বদলের ফর্মও (৬.৯) এটাই ব্যবহার করবে।
   নিয়ম: ৪ থেকে ৮টি অঙ্ক (বাংলা অঙ্ক লিখলেও চলে), সব অঙ্ক একই (1111) হলে বাতিল, দুই ঘর না মিললে দ্বিতীয় ঘর খালি হয়ে যায়। ঘর দুটি পাসওয়ার্ড-ধরনের (অঙ্ক ঢাকা থাকে)।
   সফল হলে ঘর দুটি খালি করে lkSetPin দিয়ে হ্যাশ সেভ হয় (৬.১.২), তারপর onDone() ডাকা হয়। পিন কোথাও জমা থাকে না (৬.১.১): শুধু ঘরের মান, সেটাও চাপার সাথে সাথে মুছে যায়।
   ক্রিপ্টো না চললে (lkCryptoOk বা lkSelfTest ব্যর্থ) ফর্ম কাজ করে না, কারণ জানিয়ে দেয়। */
function lkEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function lkAscii(s){return String(s).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660})}
function lkPinInput(id,ph){var i=document.createElement("input");i.type="password";i.id=id;i.inputMode="numeric";i.maxLength=8;i.autocomplete="off";i.placeholder=ph;return i}
function lkField(lab,inp){var w=lkEl("div","zk-f"),l=lkEl("label",null,lab);l.setAttribute("for",inp.id);w.appendChild(l);w.appendChild(inp);return w}

/* ঘরের লেখা যাচাই: ঠিক থাকলে ""; না হলে বাংলায় কারণ। (পিন ফেরায় না, শুধু কারণ) */
function lkPinProblem(a,b){
if(!/^\d{4,8}$/.test(a))return"পিন ৪ থেকে ৮টি অঙ্কের হতে হবে";
if(/^(\d)\1+$/.test(a))return"সব অঙ্ক একই হলে চলবে না, অন্য পিন দিন";
if(a!==b)return"দুই ঘরের পিন মেলেনি, আবার লিখুন";
return""}

function lkSetupForm(onDone){
var card=lkEl("div","card lk-form");
card.appendChild(lkEl("h2",null,"অ্যাপ লকের পিন"));
var p1=lkPinInput("lkP1","৪ থেকে ৮ অঙ্ক"),p2=lkPinInput("lkP2","আবার লিখুন");
card.appendChild(lkField("নতুন পিন",p1));card.appendChild(lkField("পিন নিশ্চিত করুন",p2));
var nt=lkEl("small","lk-note","পিন ভুলে গেলে ফেরানোর উপায় নেই, শুধু সব তথ্য মুছে নতুন করে শুরু করা যায়। লক চালুর আগে ব্যাকআপ নিয়ে রাখুন।");card.appendChild(nt);
var er=lkEl("small","lk-err","");er.setAttribute("role","alert");card.appendChild(er);
var acts=lkEl("div","acts"),go=lkEl("button","primary","পিন সেট করুন");go.type="button";acts.appendChild(go);card.appendChild(acts);
var busy=false;
function clear(){p1.value="";p2.value=""}
function submit(){
if(busy)return;
var a=lkAscii(p1.value),b=lkAscii(p2.value),why=lkPinProblem(a,b);
if(why){er.textContent=why;p2.value="";if(!/^\d{4,8}$/.test(a)||/^(\d)\1+$/.test(a)){p1.value="";p1.focus()}else p2.focus();a=b=null;return}
busy=true;er.textContent="";clear();
lkSelfTest().then(function(ok){
if(!ok){a=b=null;busy=false;er.textContent="এই ব্রাউজারে পিন নিরাপদে রাখা যাচ্ছে না (https লাগে)। লক চালু করা গেল না";return null}
return lkSetPin(a).then(function(saved){a=b=null;busy=false;
if(!saved){er.textContent="পিন সেভ করা যায়নি, আবার চেষ্টা করুন";return}
if(typeof toast==="function")toast("অ্যাপ লকের পিন সেট হয়েছে");
if(typeof onDone==="function")onDone()})
}).catch(function(){a=b=null;busy=false;er.textContent="পিন সেভ করা যায়নি, আবার চেষ্টা করুন"})}
go.onclick=submit;
p1.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();p2.focus()}};
p2.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();submit()}};
p1.oninput=p2.oninput=function(){er.textContent=""};
return card}

/* ───── ধাপ ৬.৩.১: ফুল-স্ক্রিন লেআউট ─────
   lkShow(): পুরো পর্দা ঢাকা ওভারলে (#lkScreen) বসায়, আর নিচের অ্যাপ (.app) অচল করে (inert + aria-hidden), যাতে ট্যাব বা স্ক্রিন-রিডার দিয়ে ভেতরে ঢোকা না যায়। lkHide(): ওভারলে সরিয়ে অ্যাপ আগের মতো করে। দুটিই বারবার ডাকলে ক্ষতি নেই।
   ওভারলের গঠন (ওপর থেকে নিচে): তালার আইকন · "আমার কাজ" · "পিন দিন" · পিনের বিন্দু (#lkDots) · বার্তার লাইন (#lkMsg) · নাম্বার প্যাডের জায়গা (#lkPad, ৬.৩.২-এ ভরবে)।
   lkDots(n): n টি বিন্দু ভরা দেখায় (কমপক্ষে ৪টি ঘর থাকে, পিন বড় হলে ঘর বাড়ে)। lkMsg(লেখা, ভুল?): বার্তার লাইন বদলায়; ভুল হলে লাল। lkPadHost(): নাম্বার প্যাড বসানোর ঘর।
   ডিজাইন styles.css-এর শেষে (.lk-screen ...): অ্যাপের রং-চলক ব্যবহার করে, তাই আলো-অন্ধকার দুই থিমেই ঠিক। z-index ৫০, অর্থাৎ নিচের বার, শিট ও টোস্টের ওপরে। ফোনের notch-এর জন্য safe-area ফাঁকা রাখা আছে। */
function lkScreen(){return document.getElementById("lkScreen")}
function lkIcon(){
var ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg");
s.setAttribute("viewBox","0 0 24 24");s.setAttribute("width","30");s.setAttribute("height","30");s.setAttribute("fill","none");s.setAttribute("stroke","#fff");s.setAttribute("stroke-width","2");s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");
var r=document.createElementNS(ns,"rect");r.setAttribute("x","5");r.setAttribute("y","11");r.setAttribute("width","14");r.setAttribute("height","9");r.setAttribute("rx","2");
var p=document.createElementNS(ns,"path");p.setAttribute("d","M8 11V8a4 4 0 0 1 8 0v3");
s.appendChild(r);s.appendChild(p);return s}
function lkBuild(){
var w=lkEl("div","lk-screen");w.id="lkScreen";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","অ্যাপ লক");w.tabIndex=-1;
var b=lkEl("div","lk-box"),ic=lkEl("div","lk-ic");b.id="lkBox";ic.appendChild(lkIcon());
b.appendChild(ic);b.appendChild(lkEl("h1","lk-ttl","আমার কাজ"));b.appendChild(lkEl("p","lk-sub","পিন দিন"));
var d=lkEl("div","lk-dots");d.id="lkDots";d.setAttribute("aria-hidden","true");b.appendChild(d);
var m=lkEl("p","lk-msg","");m.id="lkMsg";m.setAttribute("role","status");b.appendChild(m);
var pd=lkEl("div","lk-pad");pd.id="lkPad";b.appendChild(pd);var bw=lkEl("div","lk-bio");bw.id="lkBio";b.appendChild(bw);var fg=lkEl("button","lk-forgot","পিন ভুলে গেছেন?");fg.type="button";fg.id="lkForgot";fg.onclick=lkResetOpen;b.appendChild(fg);
w.appendChild(b);return w}
function lkDots(n){
var d=document.getElementById("lkDots");if(!d)return;
n=Math.max(0,Math.min(8,n|0));var total=Math.max(lkPinLen()||4,n);d.textContent="";
for(var i=0;i<total;i++){var x=document.createElement("i");if(i<n)x.className="on";d.appendChild(x)}}
function lkMsg(text,bad){var m=document.getElementById("lkMsg");if(!m)return;m.textContent=text||"";m.className="lk-msg"+(bad?" bad":"")}
function lkPadHost(){return document.getElementById("lkPad")}
function lkShow(onSubmit){
var e=lkScreen();if(e)return e;
e=lkBuild();document.body.appendChild(e);lkDots(0);
var app=document.querySelector(".app");if(app){app.setAttribute("inert","");app.setAttribute("aria-hidden","true")}
document.body.style.overflow="hidden";
if(typeof onSubmit==="function"){lkPadBuild(onSubmit);lkBioMount()}
try{e.focus()}catch(x){}
return e}
function lkHide(){
lkPadOff();clearTimeout(lkShakeT);clearInterval(lkCoolT);lkCoolT=null;lkWrongMsg=false;
var e=lkScreen();if(e&&e.parentNode)e.parentNode.removeChild(e);
var app=document.querySelector(".app");if(app){app.removeAttribute("inert");app.removeAttribute("aria-hidden")}
document.body.style.overflow=""}

/* ───── ধাপ ৬.৩.২: নাম্বার প্যাড ─────
   lkShow(onSubmit) দিলে প্যাড নিজে বসে; আলাদা করে lkPadBuild(onSubmit)-ও ডাকা যায়। ৩ কলাম × ৪ সারি: ১-৯, তারপর নিচের সারিতে [✓ নিশ্চিত] [০] [⌫ মুছুন]। বোতামের লেখা বাংলা অঙ্কে, ভেতরে ধরা হয় ইংরেজি অঙ্ক।
   পিনের দৈর্ঘ্য ৪ থেকে ৮ (৬.২.২), তাই নিজে থেকে যাচাই হয় না: কমপক্ষে ৪ অঙ্ক হলে ✓ চালু হয়, চাপলে onSubmit(পিন) ডাকে। (নিচের বাঁ ঘর ✓; বায়োমেট্রিক বোতাম প্যাডের নিচে আলাদা ঘরে, ৬.৭.১-এ।)
   ডেস্কটপের কিবোর্ডেও চলে: অঙ্ক চাপলে যোগ, Backspace মোছে, Enter নিশ্চিত করে।
   পিন (৬.১.১): প্যাডের ভেতরে শুধু একটি স্ট্রিং (lkBuf), onSubmit-এ কপি দিয়েই বিন্দু ও স্ট্রিং খালি হয়। পরদায় বিন্দু ছাড়া অঙ্ক কখনো দেখায় না।
   lkPadEnable(false): যাচাইয়ের সময় বা কুল-ডাউনে (৬.৬) সব বোতাম ও কিবোর্ড বন্ধ রাখতে; true দিলে আবার চালু। lkPadClear(): লেখা খালি (ভুল পিনের পর কাজে লাগবে, ৬.৩.৩-এ)। */
var lkWrongMsg=false,lkShakeT=null,lkBuf="",lkOn=true,lkSubmitFn=null,lkKeyFn=null,lkOkBtn=null;
var LK_BN="০১২৩৪৫৬৭৮৯";
function lkPadClear(){lkBuf="";lkDots(0);lkPadSync()}
function lkPadSync(){if(lkOkBtn)lkOkBtn.disabled=!lkOn||lkBuf.length<4}
function lkPinLen(){var o=lkRead();return o&&typeof o.n==="number"&&o.n>=4&&o.n<=8&&Math.floor(o.n)===o.n?o.n:0}
function lkPadPush(d){var n=lkPinLen();if(!lkOn||lkBuf.length>=(n||8))return;if(lkWrongMsg){lkWrongMsg=false;lkMsg("")}lkBuf+=d;lkDots(lkBuf.length);lkPadSync();
if(n&&lkBuf.length===n)setTimeout(function(){if(lkOn&&lkBuf.length===n)lkPadGo()},90)}
function lkPadBack(){if(!lkOn||!lkBuf)return;lkBuf=lkBuf.slice(0,-1);lkDots(lkBuf.length);lkPadSync()}
function lkPadGo(){
if(!lkOn||lkBuf.length<4||typeof lkSubmitFn!=="function")return;
var n=lkPinLen();if(n&&lkBuf.length!==n)return;
var p=lkBuf;lkPadClear();lkSubmitFn(p);p=null}
function lkPadEnable(on){
lkOn=!!on;var h=lkPadHost();if(h){var b=h.querySelectorAll("button");for(var i=0;i<b.length;i++)b[i].disabled=!lkOn}
var bx=document.getElementById("lkBioBtn");if(bx)bx.disabled=!lkOn;
lkPadSync()}
function lkKey(label,cls,aria,fn){
var b=lkEl("button","lk-key"+(cls?" "+cls:""),label);b.type="button";if(aria)b.setAttribute("aria-label",aria);b.onclick=fn;return b}
function lkPadBuild(onSubmit){
var h=lkPadHost();if(!h)return;
lkPadOff();lkSubmitFn=onSubmit;lkOn=true;lkBuf="";h.textContent="";
function num(d){return lkKey(LK_BN.charAt(d),"",null,function(){lkPadPush(String(d))})}
for(var d=1;d<=9;d++)h.appendChild(num(d));
if(lkPinLen()){lkOkBtn=null;var gp=lkEl("span","lk-key lk-gap");gp.setAttribute("aria-hidden","true");h.appendChild(gp)}else{lkOkBtn=lkKey("✓","ok","নিশ্চিত করুন",lkPadGo);h.appendChild(lkOkBtn)}
h.appendChild(num(0));
h.appendChild(lkKey("⌫","fn","মুছুন",lkPadBack));
lkKeyFn=function(ev){
if(!lkScreen()||ev.ctrlKey||ev.metaKey||ev.altKey)return;
var k=ev.key;
if(k&&k.length===1){var a=lkAscii(k);if(/^\d$/.test(a)){ev.preventDefault();lkPadPush(a)}}
else if(k==="Backspace"){ev.preventDefault();lkPadBack()}
else if(k==="Enter"){ev.preventDefault();lkPadGo()}};
document.addEventListener("keydown",lkKeyFn);
lkDots(0);lkPadSync()}
/* প্যাড বন্ধ: কিবোর্ডের শ্রোতা সরানো, লেখা ও ফাংশন ভুলে যাওয়া (lkHide-এ ডাকা হয়) */
function lkPadOff(){
if(lkKeyFn){document.removeEventListener("keydown",lkKeyFn);lkKeyFn=null}
lkBuf="";lkSubmitFn=null;lkOkBtn=null}

/* ───── ধাপ ৬.৩.৩: ভুল পিনের কাঁপুনি ─────
   lkShake(লেখা?): ভুল পিন দিলে ডাকা হবে (৬.৪-এর যাচাইয়ের পরে)। যা ঘটে: পিনের লেখা খালি, বিন্দুগুলো প্রায় আধা সেকেন্ড লাল হয়ে ডানে-বাঁয়ে কেঁপে ওঠে, নিচে লাল বার্তা ("ভুল পিন, আবার চেষ্টা করুন", অন্য লেখা দিলে সেটা), আর ফোনে সম্ভব হলে ছোট কম্পন (navigator.vibrate)।
   পরপর ভুল হলেও প্রতিবার নতুন করে কাঁপে। পরের অঙ্ক টিপলেই এই ভুলের বার্তা মুছে যায় (অন্য বার্তা, যেমন কুল-ডাউনের, নিজে থেকে মোছে না)।
   যাঁরা অ্যানিমেশন কমাতে সেট করেছেন (prefers-reduced-motion) তাঁদের কাঁপুনি নেই, শুধু লাল রং ও বার্তা। */
function lkShake(text){
lkPadClear();
lkMsg(text||"ভুল পিন, আবার চেষ্টা করুন",true);lkWrongMsg=!text;
var d=document.getElementById("lkDots");if(!d)return;
d.classList.remove("shake");void d.offsetWidth;d.classList.add("shake");
try{if(navigator.vibrate)navigator.vibrate([50,40,50])}catch(e){}
clearTimeout(lkShakeT);lkShakeT=setTimeout(function(){d.classList.remove("shake")},500)}

/* ───── ধাপ ৬.৪.১: অ্যাপ চালুর সময় লক (রেন্ডারিং ব্লকিং) ─────
   এই ফাইল index.html-এ <body>-এর ঠিক পরে, defer ছাড়া বসেছে। তাই ব্রাউজার বাকি পাতা আঁকার বা বাকি কোড (core.js থেকে app.js, সবই defer) চালানোর আগেই এটা চলে।
   লক চালু থাকলে (amarKajLock-এ পিন আছে) এখনই দুটি কাজ: <html>-এ lk-locked ক্লাস বসে (styles.css তখন #lkScreen ছাড়া body-র সব কিছু visibility:hidden করে, তাই নিচের অ্যাপের কিছুই দেখা যায় না, ট্যাবেও ধরা যায় না), আর লক পর্দা ও নাম্বার প্যাড বসে। অ্যাপ নিচে সাধারণ নিয়মেই লোড হয়, শুধু লুকানো থাকে।
   সঠিক পিন দিলে lkUnlock(): ক্লাস ও পর্দা সরে। ভুল দিলে lkShake() (৬.৩.৩)। যাচাইয়ের সময় প্যাড বন্ধ থাকে। ৬.৫-এ ব্যাকগ্রাউন্ড থেকে ফিরলে lkLock() আবার ডাকা হবে।
   লক বন্ধ (পিন সেট করা নেই) হলে কিছুই বদলায় না, অ্যাপ আগের মতো খোলে। */
function lkOnPin(pin){
var pl=pin.length;
lkPadEnable(false);
lkFailAdd();
lkCheckPin(pin).then(function(ok){
pin=null;
if(ok){lkFailReset();if(!lkPinLen())lkPatch({n:pl});lkUnlock()}else{lkPadEnable(true);lkShake();lkCoolRun()}
}).catch(function(){pin=null;lkPadEnable(true);lkShake();lkCoolRun()})}
function lkUnlock(){
document.documentElement.classList.remove("lk-locked");
lkHide();
try{lkSettingsReset()}catch(e){}}
function lkLock(){
if(!lkRead())return false;
document.documentElement.classList.add("lk-locked");
lkShow(lkOnPin);
if(!lkCryptoOk()){lkMsg("এই ব্রাউজারে আনলক করা যাচ্ছে না (https লাগে)",true);lkPadEnable(false)}
else lkCoolRun();
return true}
(function lkBoot(){
if(!lkRead())return;
if(document.body)lkLock();
else{document.documentElement.classList.add("lk-locked");document.addEventListener("DOMContentLoaded",lkLock)}
})();

/* ───── ধাপ ৬.৫.১: ব্যাকগ্রাউন্ড থেকে ফেরার টাইমআউট (সময় মাপা) ─────
   অ্যাপ ব্যাকগ্রাউন্ডে গেলে (অন্য অ্যাপে গেলে, স্ক্রিন বন্ধ করলে, ট্যাব বদলালে) সেই মুহূর্তের সময় মনে রাখা হয় (lkHiddenAt, শুধু মেমোরিতে, কোথাও সেভ হয় না)। ফিরে এলে দেখা হয় কতক্ষণ ছিল: টাইমআউটের সমান বা বেশি হলে lkLock() (৬.৪.১) দিয়ে আবার লক পর্দা আসে, কম হলে কিছুই হয় না।
   টাইমআউট lkTimeoutMs() থেকে আসে: ৬.৫.২-এর সেটিং (১, ৫ বা ১৫ মিনিট), বাছা না থাকলে ১ মিনিট।
   ঘড়ি: Date.now() ব্যবহার হয়, কারণ ফোন ঘুমিয়ে থাকলেও এটা চলে (performance.now বা টাইমার ঘুমের সময় থেমে যেতে পারে)। কেউ ঘড়ি পিছিয়ে দিলে ফেরার সময় হিসাব ঋণাত্মক আসে, সেটাকে সময় পার হয়ে গেছে ধরে লক করা হয়।
   শুধু লক চালু থাকলে (পিন সেট আছে) আর পর্দা এখন লক না থাকলে সময় মাপা হয়। লক পরে চালু করলেও রিলোড লাগে না (প্রতিবার lkRead() দেখা হয়)। পাতা বন্ধ হয়ে নতুন করে খুললে ৬.৪.১ আগেই লক করে, তাই মেমোরির এই সময় হারালে ক্ষতি নেই।
   ব্রাউজার ইভেন্ট: visibilitychange (ফোন ও ডেস্কটপ), pagehide + pageshow (iOS-এর back/forward cache-এর জন্য)। */
var lkHiddenAt=0;
function lkOnHide(){if(lkHiddenAt||lkScreen()||!lkRead())return;lkHiddenAt=Date.now()}
function lkOnShow(){
var t=lkHiddenAt;lkHiddenAt=0;
if(!t||lkScreen()||!lkRead())return;
var d=Date.now()-t;
if(d<0||d>=lkTimeoutMs())lkLock()}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")lkOnHide();else lkOnShow()});
addEventListener("pagehide",lkOnHide);
addEventListener("pageshow",function(ev){if(ev.persisted)lkOnShow()});

/* ───── ধাপ ৬.৫.২: লক হওয়ার সময় বেছে নেওয়া ─────
   সেটিং থাকে লকের নিজের চাবি amarKajLock-এর "t" ঘরে (মিনিট), আলাদা চাবি নেই। তাই সিঙ্ক ও ব্যাকআপের বাইরে থাকার নিয়ম (৬.১.৩) একই থাকে, আর পিন বদলালেও সময়ের পছন্দ থেকে যায় (lkSetPin পুরোনো t রেখে দেয়)।
   lkTimeoutMin(): এখন কত মিনিট (১, ৫, ১৫; ঘরে ভুল বা অন্য কিছু থাকলে ১ ধরে, তাতে লক খুলে যায় না)। lkSetTimeout(মিনিট): শুধু ১, ৫ বা ১৫ নেয়, লক সেট না থাকলে false। lkTimeoutMs(): ৬.৫.১-এর টাইমার এটাই পড়ে।
   lkTimeoutForm(): তিন বোতামের ছোট কার্ড (১ মিনিট · ৫ মিনিট · ১৫ মিনিট), ৬.৯-এ সেটিংস পাতায় বসবে। পিন সেট না থাকলে বোতাম বন্ধ ও কারণ লেখা। */
function lkTimeoutMin(){var o=lkRead();return o&&LK_TIMEOUTS.indexOf(o.t)>=0?o.t:LK_TIMEOUT_DEF}
function lkTimeoutMs(){return lkTimeoutMin()*60000}
function lkSetTimeout(min){
var o=lkRead();if(!o||LK_TIMEOUTS.indexOf(min)<0)return false;
return lkPatch({t:min})}
function lkTimeoutForm(onChange){
var card=lkEl("div","card lk-form");
card.appendChild(lkEl("h2",null,"কতক্ষণ পর লক হবে"));
var seg=lkEl("div","seg"),on=!!lkRead(),btns={};
function paint(){var cur=lkTimeoutMin();LK_TIMEOUTS.forEach(function(m){btns[m].setAttribute("aria-pressed",m===cur?"true":"false")})}
LK_TIMEOUTS.forEach(function(m){
var b=lkEl("button",null,String(m).replace(/[0-9]/g,function(c){return LK_BN.charAt(+c)})+" মিনিট");b.type="button";b.disabled=!on;btns[m]=b;
b.onclick=function(){if(!lkSetTimeout(m)){if(typeof toast==="function")toast("সেভ করা যায়নি");return}
paint();if(typeof toast==="function")toast("এখন থেকে "+b.textContent+" পর লক হবে");if(typeof onChange==="function")onChange(m)};
seg.appendChild(b)});
card.appendChild(seg);
card.appendChild(lkEl("small",null,on?"অ্যাপ ব্যাকগ্রাউন্ডে যাওয়ার পর এত সময় পার হলে ফিরে এসে পিন চাইবে।":"আগে অ্যাপ লকের পিন সেট করুন।"));
paint();return card}

/* ───── ধাপ ৬.৬.১: ভুল গণনার কাউন্টার ─────
   পরপর কতবার ভুল পিন দেওয়া হয়েছে তা amarKajLock-এর "f" ঘরে থাকে (মেমোরিতে নয়), তাই পাতা রিলোড বা অ্যাপ বন্ধ করে খুললেও গণনা হারায় না, গণনা মুছে ফেলার ফাঁকি চলে না।
   lkFails(): এখনকার সংখ্যা (০ বা তার বেশি পূর্ণসংখ্যা; ঘরে ভুল কিছু থাকলে ০)। lkFailAdd(): ১ বাড়িয়ে সেভ করে, নতুন সংখ্যা ফেরায় (১০০০-এর বেশি যায় না)। lkFailReset(): ০ করে। সঠিক পিনে বা নতুন পিন বসালে ০ হয়।
   যাচাইয়ের আগেই গণনা বাড়ানো হয় (lkOnPin), ফল আসার পর নয়। তাই যাচাই চলাকালীন পাতা বন্ধ বা রিলোড করে ভুলটা এড়ানো যায় না; সঠিক হলে সঙ্গে সঙ্গে আবার ০ হয়।
   এই ধাপে শুধু গোনা হয়; অপেক্ষার কাজ নিচের ৬.৬.২-এ। */
function lkPatch(ch){
var o=lkRead();if(!o)return false;
var n={v:1,s:o.s,h:o.h,t:o.t,f:o.f,u:o.u,b:o.b,n:o.n};for(var k in ch)n[k]=ch[k];
return lkWrite(n)}
function lkFails(){var o=lkRead();return o&&lkCountOk(o.f)?o.f:0}
function lkFailAdd(){var n=Math.min(1000,lkFails()+1),c=lkCoolSec(n);return lkPatch({f:n,u:c?Date.now()+c*1000:0})?n:lkFails()}
function lkFailReset(){var o=lkRead();if(o&&(lkFails()>0||o.u))lkPatch({f:0,u:0})}

/* ───── ধাপ ৬.৬.২: কুল-ডাউন সময় ─────
   নিয়ম: পরপর ৫ বার ভুল হলে ৩০ সেকেন্ড অপেক্ষা। এরপর প্রতিটি ভুলে দ্বিগুণ: ৬ষ্ঠ ভুলে ৬০ সেকেন্ড, ৭মে ১২০, ৮মে ২৪০ ... সর্বোচ্চ ১ ঘণ্টা (LK_COOL_MAX), নইলে সংখ্যা বাড়তে বাড়তে বছরের অপেক্ষা হয়ে যেত। সঠিক পিন দিলে গণনা ও অপেক্ষা দুটোই শূন্য।
   অপেক্ষার শেষ সময় amarKajLock-এর \"u\" ঘরে সেভ হয় (মেমোরিতে নয়), তাই পাতা রিলোড বা অ্যাপ বন্ধ করে খুললেও অপেক্ষা থাকে। শেষ সময় বসে ভুল গণনা বাড়ার সাথে সাথেই (lkFailAdd), যাচাইয়ের ফলের অপেক্ষায় নয়। সঠিক পিন হলে lkFailReset সেটি মুছে দেয়।
   ঘড়ি পিছিয়ে অপেক্ষা বাড়ানোর ফাঁকি ঠেকাতে বাকি সময় কখনো ওই গণনার পূর্ণ অপেক্ষার বেশি ধরা হয় না। (ঘড়ি এগিয়ে দিলে অপেক্ষা পার হয়ে যায়, এটা ফোনের ঘড়ির ওপর নির্ভর করা যেকোনো লকেরই সীমা, ৬.১০-এর পরীক্ষায় নোট থাকবে।)
   অপেক্ষার সময় নাম্বার প্যাড ও কিবোর্ড বন্ধ (lkPadEnable(false)) থাকে আর পর্দায় লাল বার্তায় বাকি সময় প্রতি সেকেন্ডে কমে। সময় শেষ হলে প্যাড নিজে চালু হয়। */
/* ভুল গণনা n হলে কত সেকেন্ড অপেক্ষা (n < ৫ হলে ০) */
function lkCoolSec(n){
if(!lkCountOk(n)||n<LK_COOL_AT)return 0;
return Math.min(LK_COOL_MAX,LK_COOL_BASE*Math.pow(2,Math.min(n-LK_COOL_AT,20)))}
/* বাকি অপেক্ষা (মিলিসেকেন্ড, না থাকলে ০) */
function lkCoolLeft(){
var o=lkRead();if(!o||typeof o.u!=="number"||!isFinite(o.u))return 0;
var left=o.u-Date.now(),max=lkCoolSec(lkFails())*1000;
if(left>max)left=max;
return left>0?left:0}
function lkBn(n){return String(n).replace(/[0-9]/g,function(c){return LK_BN.charAt(+c)})}
function lkCoolText(ms){
var s=Math.ceil(ms/1000),m=Math.floor(s/60);s=s%60;
return m?lkBn(m)+" মিনিট"+(s?" "+lkBn(s)+" সেকেন্ড":""):lkBn(s)+" সেকেন্ড"}
/* কুল-ডাউন চালু: প্যাড বন্ধ, বার্তা প্রতি সেকেন্ডে বদলায়, শেষ হলে প্যাড চালু। বারবার ডাকলে ক্ষতি নেই। লক পর্দা না থাকলে কিছু করে না। */
function lkCoolRun(){
clearInterval(lkCoolT);lkCoolT=null;
if(!lkScreen()||lkCoolLeft()<=0)return;
lkPadEnable(false);
function tick(){
if(!lkScreen()){clearInterval(lkCoolT);lkCoolT=null;return}
var left=lkCoolLeft();
if(left>0){lkWrongMsg=false;lkMsg("অনেকবার ভুল পিন। "+lkCoolText(left)+" পরে চেষ্টা করুন",true);return}
clearInterval(lkCoolT);lkCoolT=null;
lkMsg("");if(lkCryptoOk()&&!lkResetPanel())lkPadEnable(true)}
tick();
if(lkCoolLeft()>0)lkCoolT=setInterval(tick,250)}

/* ───── ধাপ ৬.৭.১: বায়োমেট্রিক (WebAuthn) ─────
   ব্রাউজার WebAuthn আর ডিভাইসের নিজস্ব বায়োমেট্রিক (আঙুলের ছাপ, মুখ, বা ডিভাইসের স্ক্রিন-লক) সমর্থন করলে লক পর্দার নাম্বার প্যাডের নিচে একটি বোতাম আসে। চালু করা না থাকলে বা সমর্থন না থাকলে বোতাম আসেই না, শুধু পিন চলে।
   সার্ভার নেই, তাই পুরোটা ফোনেই হয়: চালু করার সময় ডিভাইসে একটি নতুন চাবির জোড়া তৈরি হয় (private চাবি ডিভাইস থেকে বের হয় না)। amarKajLock-এর "b" ঘরে শুধু পরিচয়-নম্বর (i), public চাবি (k, SPKI) আর অ্যালগরিদম (a: -7 = ES256, -257 = RS256) থাকে। এগুলো গোপন নয়, কিন্তু পিনের মতোই সিঙ্ক ও ব্যাকআপের বাইরে (lkLeakCheck এখন এগুলোও খোঁজে)।
   আনলকের সময় প্রতিবার নতুন এলোমেলো challenge যায়, আর ফেরত উত্তর ফোনেই যাচাই হয় (lkBioVerify): ধরন ও challenge মেলা, origin মেলা, ডোমেইনের হ্যাশ মেলা, "ব্যবহারকারী উপস্থিত" ও "ব্যবহারকারী যাচাই হয়েছে" দুটি ফ্ল্যাগই থাকা, আর সবশেষে সংরক্ষিত public চাবি দিয়ে সইয়ের মিল। শুধু "ব্রাউজার সফল বলল" ধরে নেওয়া হয় না।
   সীমা: পুরো যাচাই ক্লায়েন্টে চলে, তাই ডিভাইস দখলে থাকা কেউ কোড বদলাতে পারলে এড়াতে পারবে, পিনের লকেরও একই সীমা। এটি সাধারণ হাত-বদলের সুরক্ষা।
   বায়োমেট্রিক ঠিকঠাক চালু থাকলেও পিন সবসময় কাজ করে। কুল-ডাউনের (৬.৬.২) সময় বোতামও বন্ধ থাকে, নইলে পিন আটকানোর মানে থাকত না। সফল হলে ভুল গণনা ও অপেক্ষা শূন্য হয়।
   lkBioSupported(): এই ব্রাউজারে WebAuthn আছে কি না (সিঙ্ক)। lkBioAvail(): ডিভাইসে বায়োমেট্রিক আসলেই আছে কি না (Promise<bool>)। lkBioRead(): সেভ করা তথ্য বা null। lkBioEnable(): চালু করে, Promise<"" বা বাংলায় কারণ>। lkBioDisable(): বন্ধ। lkBioForm(onChange): চালু/বন্ধের কার্ড, ৬.৯-এ সেটিংস পাতায় বসবে।
   পিন বদলালে বায়োমেট্রিক থেকে যায় (lkSetPin পুরোনো b রাখে)। */
function lkB64(buf){var a=new Uint8Array(buf),s="";for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function lkUnb64(t){var s=atob(String(t).replace(/-/g,"+").replace(/_/g,"/")+"===".slice((String(t).length+3)%4)),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function lkBioShape(b){
if(!b||typeof b!=="object")return null;
var re=/^[A-Za-z0-9_-]{8,}$/;
if(typeof b.i!=="string"||typeof b.k!=="string"||!re.test(b.i)||!re.test(b.k)||LK_BIO_ALGS.indexOf(b.a)<0)return null;
return {i:b.i,k:b.k,a:b.a}}
function lkBioRead(){var o=lkRead();return o?lkBioShape(o.b):null}
function lkBioSupported(){
try{return !!(window.PublicKeyCredential&&navigator.credentials&&typeof navigator.credentials.create==="function"&&typeof navigator.credentials.get==="function"&&window.isSecureContext!==false&&lkCryptoOk())}catch(e){return false}}
function lkBioAvail(){
if(!lkBioSupported()||typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable!=="function")return Promise.resolve(false);
return PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function(v){return v===true}).catch(function(){return false})}
function lkRand(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}

/* চালু করা: নতুন চাবি তৈরি করে amarKajLock-এ রাখে। পিন সেট না থাকলে হবে না (বায়োমেট্রিক পিনের বিকল্প নয়, পিনের পাশের পথ)। */
function lkBioEnable(){
if(!lkRead())return Promise.resolve("আগে অ্যাপ লকের পিন সেট করুন");
if(!lkBioSupported())return Promise.resolve("এই ব্রাউজারে বায়োমেট্রিক চলবে না (https ও আধুনিক ব্রাউজার লাগে)");
return lkBioAvail().then(function(ok){
if(!ok)return "এই ডিভাইসে আঙুলের ছাপ বা মুখ আনলক চালু নেই";
return navigator.credentials.create({publicKey:{
challenge:lkRand(32),rp:{name:"আমার কাজ"},
user:{id:lkRand(16),name:"amar-kaj",displayName:"আমার কাজ"},
pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"discouraged"},
attestation:"none",timeout:60000}}).then(function(c){
var r=c&&c.response;
if(!r||typeof r.getPublicKey!=="function"||typeof r.getPublicKeyAlgorithm!=="function")return "এই ব্রাউজার বায়োমেট্রিক নিরাপদে যাচাই করতে পারে না";
var pk=r.getPublicKey(),alg=r.getPublicKeyAlgorithm();
var b=lkBioShape(pk?{i:lkB64(c.rawId),k:lkB64(pk),a:alg}:null);
if(!b)return "এই ডিভাইসের বায়োমেট্রিক ধরন সমর্থিত নয়";
return lkPatch({b:b})?"":"সেভ করা যায়নি, আবার চেষ্টা করুন"})
}).catch(function(e){
var n=e&&e.name;
if(n==="NotAllowedError"||n==="AbortError")return "বাতিল হয়েছে বা সময় শেষ, আবার চেষ্টা করুন";
return "বায়োমেট্রিক চালু করা যায়নি"})}
function lkBioDisable(){return lkBioRead()?lkPatch({b:null}):true}

/* উত্তর যাচাই (ওপরের নিয়ম)। Promise<true|false>, কখনো throw করে না। a = credentials.get()-এর ফল, ch = আমাদের পাঠানো challenge, b = সংরক্ষিত তথ্য */
function lkDerToRaw(d){
/* ES256-এর সই DER থেকে r||s (৬৪ বাইট)। P-256-এ দৈর্ঘ্য ১২৮-এর কম, তাই এক বাইটের দৈর্ঘ্যই যথেষ্ট */
if(d.length<8||d[0]!==0x30||d[1]!==d.length-2||d[2]!==0x02)return null;
var rl=d[3],so=4+rl;if(rl<1||so+2>d.length||d[so]!==0x02)return null;
var sl=d[so+1];if(sl<1||so+2+sl!==d.length)return null;
function fit(x){while(x.length>32&&x[0]===0)x=x.slice(1);if(x.length>32)return null;var o=new Uint8Array(32);o.set(x,32-x.length);return o}
var r=fit(d.slice(4,4+rl)),s=fit(d.slice(so+2,so+2+sl));if(!r||!s)return null;
var o=new Uint8Array(64);o.set(r,0);o.set(s,32);return o}
function lkBioVerify(a,ch,b){
try{
var r=a.response,cd=new Uint8Array(r.clientDataJSON),ad=new Uint8Array(r.authenticatorData),sig=new Uint8Array(r.signature);
var j=JSON.parse(new TextDecoder().decode(cd));
if(j.type!=="webauthn.get"||j.challenge!==lkB64(ch)||j.origin!==location.origin)return Promise.resolve(false);
if(lkB64(a.rawId)!==b.i||ad.length<37||(ad[32]&5)!==5)return Promise.resolve(false);
return Promise.all([crypto.subtle.digest("SHA-256",new TextEncoder().encode(location.hostname)),crypto.subtle.digest("SHA-256",cd)]).then(function(h){
var rp=new Uint8Array(h[0]),i;for(i=0;i<32;i++)if(rp[i]!==ad[i])return false;
var data=new Uint8Array(ad.length+32);data.set(ad,0);data.set(new Uint8Array(h[1]),ad.length);
var spki=lkUnb64(b.k);
if(b.a===-7){var raw=lkDerToRaw(sig);if(!raw)return false;
return crypto.subtle.importKey("spki",spki,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]).then(function(k){return crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},k,raw,data)})}
return crypto.subtle.importKey("spki",spki,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]).then(function(k){return crypto.subtle.verify("RSASSA-PKCS1-v1_5",k,sig,data)})
}).then(function(ok){return ok===true}).catch(function(){return false})
}catch(e){return Promise.resolve(false)}}

/* ───── ধাপ ৬.৭.২: ফলব্যাক মেকানিজম (বায়োমেট্রিক না হলে পিনে ফেরা) ─────
   lkBioAuth(b) এই পাঁচটির একটি ফেরায়: true (সফল) · "cancel" (ব্যবহারকারী বাতিল বা সময় শেষ) · "fail" (উত্তর যাচাইয়ে মেলেনি) · "gone" (ডিভাইসে ওই চাবি আর নেই, যেমন বায়োমেট্রিক মুছে ফেলা বা ডোমেইন বদল) · "err" (অন্য সমস্যা)।
   সফল না হলে lkBioBack(কারণ) বার্তা দেখিয়ে নাম্বার প্যাড আবার চালু করে, পিন আগের মতোই চলে। বায়োমেট্রিক ব্যর্থ হওয়া ভুল পিন গোনা হয় না (৬.৬ শুধু পিনের জন্য)। বাতিল করলে বার্তা লাল নয়, বাকিগুলো লাল।
   বায়োমেট্রিক চলার সময় প্যাড বন্ধ থাকে, যাতে দুটি যাচাই একসাথে না চলে। বার্তা পরের অঙ্ক টিপলে মুছে যায়। */
function lkBioAuth(b){
var ch=lkRand(32);
return navigator.credentials.get({publicKey:{challenge:ch,allowCredentials:[{type:"public-key",id:lkUnb64(b.i),transports:["internal"]}],userVerification:"required",timeout:60000}}).then(function(a){
if(!a)return "err";
return lkBioVerify(a,ch,b).then(function(ok){return ok?true:"fail"})
}).catch(function(e){
var n=e&&e.name;
if(n==="NotAllowedError"||n==="AbortError")return "cancel";
if(n==="InvalidStateError"||n==="NotFoundError")return "gone";
return "err"})}
function lkBioBack(why,auto){
lkBioBusy=false;
if(!lkScreen())return;
if(lkCryptoOk()&&lkCoolLeft()<=0)lkPadEnable(true);
var t={cancel:"বায়োমেট্রিক বাতিল হয়েছে, পিন দিন",fail:"বায়োমেট্রিক মেলেনি, পিন দিন",gone:"সেভ করা বায়োমেট্রিক পাওয়া যায়নি, পিন দিন"}[why]||"বায়োমেট্রিক কাজ করছে না, পিন দিন";
if(auto&&why==="cancel")t="পিন দিন, অথবা আঙুলের ছাপের বোতাম চাপুন";
lkMsg(t,why!=="cancel");lkWrongMsg=true;
lkCoolRun()}
function lkBioGo(auto){
auto=auto===true;
var b=lkBioRead();
if(!b||lkBioBusy||!lkOn||!lkScreen()||lkCoolLeft()>0||!lkCryptoOk())return;
lkBioBusy=true;lkPadEnable(false);lkWrongMsg=false;lkMsg("আঙুলের ছাপ বা মুখ দিয়ে যাচাই করুন…");
var p;try{p=lkBioAuth(b)}catch(e){p=Promise.resolve("err")}
p.then(function(res){
if(res===true&&lkScreen()){lkBioBusy=false;lkFailReset();lkUnlock();return}
lkBioBack(res===true?"err":res,auto)
}).catch(function(){lkBioBack("err",auto)})}
/* লক পর্দায় বোতাম বসানো: চালু থাকলে এবং ডিভাইস পারলে। বসে অ্যাসিঙ্কে (ডিভাইস দেখার পরে), তাই বসার সময় প্যাড বন্ধ থাকলে বোতামও বন্ধ থাকে। */
function lkBioMount(){
if(!lkBioRead()||!lkCryptoOk())return;
lkBioAvail().then(function(ok){
var h=document.getElementById("lkBio");
if(!ok||!h||h.firstChild||!lkBioRead())return;
var x=lkEl("button","lk-bio-btn","আঙুলের ছাপ বা মুখ দিয়ে খুলুন");
x.type="button";x.id="lkBioBtn";x.disabled=!lkOn||lkCoolLeft()>0;x.onclick=function(){lkBioGo()};h.appendChild(x);
if(lkOn&&lkCoolLeft()<=0&&!lkResetPanel())lkBioGo(true)})}

/* সেটিংসের কার্ড (৬.৯-এ বসবে): চালু/বন্ধের বোতাম। পিন না থাকলে বা সমর্থন না থাকলে বোতাম বন্ধ ও কারণ লেখা। */
function lkBioForm(onChange){
var card=lkEl("div","card lk-form");
card.appendChild(lkEl("h2",null,"আঙুলের ছাপ বা মুখ দিয়ে খোলা"));
var st=lkEl("small",null,""),er=lkEl("small","lk-err","");er.setAttribute("role","alert");
var acts=lkEl("div","acts"),btn=lkEl("button","primary","");btn.type="button";acts.appendChild(btn);
var avail=null,busy=false;
function paint(){
var on=!!lkBioRead(),hasPin=!!lkRead();
btn.textContent=on?"বন্ধ করুন":"চালু করুন";
btn.disabled=busy||!hasPin||(!on&&avail===false);
st.textContent=!hasPin?"আগে অ্যাপ লকের পিন সেট করুন।":on?"চালু আছে। পিনও সবসময় কাজ করবে।":avail===false?"এই ডিভাইস বা ব্রাউজারে সমর্থন নেই (https, আধুনিক ব্রাউজার ও ডিভাইসে বায়োমেট্রিক চালু থাকা লাগে)।":"বন্ধ আছে। চালু করলে লক পর্দায় পিনের পাশাপাশি এই পথও পাবেন।"}
btn.onclick=function(){
if(busy)return;er.textContent="";
if(lkBioRead()){lkBioDisable();paint();if(typeof toast==="function")toast("বায়োমেট্রিক বন্ধ হয়েছে");if(typeof onChange==="function")onChange(false);return}
busy=true;paint();
lkBioEnable().then(function(why){busy=false;paint();
if(why){er.textContent=why;return}
if(typeof toast==="function")toast("বায়োমেট্রিক চালু হয়েছে");if(typeof onChange==="function")onChange(true)
}).catch(function(){busy=false;paint();er.textContent="বায়োমেট্রিক চালু করা যায়নি"})};
card.appendChild(st);card.appendChild(er);card.appendChild(acts);
paint();
lkBioAvail().then(function(ok){avail=ok;paint()});
return card}

/* ───── ধাপ ৬.৮.১: রিকভারি ওয়ার্নিং (লক চালুর আগে ব্যাকআপের নোটিশ) ─────
   লক চালুর আগে একটি সতর্কতার কার্ড দেখায়: পিন কোথাও জমা থাকে না (৬.১.১), তাই ভুলে গেলে ফেরানোর উপায় নেই, শুধু সব তথ্য মুছে নতুন করে শুরু করা যায় (৬.৮.২)। তাই আগে ব্যাকআপ নিয়ে রাখতে বলা হয়।
   কার্ডে আছে: শেষ ব্যাকআপের অবস্থা (account.js-এর bk: কখনো নেওয়া হয়নি = লাল; আজকের আগের = হালকা সতর্কতা; আজকের = ঠিক) · "এখনই ব্যাকআপ নিন" বোতাম (account.js-এর bkDl() ডাকে, নামানো হলে অবস্থা নিজে নতুন হয়) · একটি টিক-ঘর "আমি বুঝেছি" · "এগিয়ে যান" বোতাম, যা টিক না দিলে বন্ধ।
   ব্যাকআপ নেওয়া বাধ্যতামূলক নয় (ফোনে হারানোর মতো কিছু না থাকতে পারে), বোঝার টিক বাধ্যতামূলক। টিক মনে রাখা হয় না: প্রতিবার কার্ড নতুন করে বানালে নতুন করে টিক দিতে হয়।
   lkRecoveryWarn(onProceed): শুধু সতর্কতার কার্ড ফেরায়; "এগিয়ে যান" চাপলে onProceed() ডাকে। lkSetupFlow(onDone): সতর্কতার কার্ড দিয়ে শুরু, এগোলে একই ঘরে পিন তৈরির ফর্ম (lkSetupForm, ৬.২.২) বসে; ৬.৯-এ লক প্রথমবার চালুর সময় এটাই বসবে। পিন বদলের সময় এটা লাগে না, সেখানে সরাসরি lkSetupForm। */
function lkBkStatus(){
/* account.js লোড না হলে বা bk-তে ভুল কিছু থাকলে "নেওয়া হয়নি" ধরা হয় (সতর্ক দিকে ভুল) */
var t=0;try{if(typeof bk==="number"&&isFinite(bk)&&bk>0)t=bk}catch(e){}
if(!t)return {cls:"bad",txt:"এই ফোনে এখনো ব্যাকআপ নেওয়া হয়নি"};
var d=new Date(t),n=new Date(),same=d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate();
var ds=lkBn(d.getDate())+"/"+lkBn(d.getMonth()+1)+"/"+lkBn(d.getFullYear());
return same?{cls:"",txt:"শেষ ব্যাকআপ আজ ("+ds+")। ঠিক আছে"}:{cls:"warn",txt:"শেষ ব্যাকআপ "+ds+"। এরপর বদলানো তথ্য তাতে নেই, নতুন একটি নিয়ে নিন"}}
function lkRecoveryWarn(onProceed){
var card=lkEl("div","card lk-form lk-warn");
card.appendChild(lkEl("h2",null,"অ্যাপ লক চালুর আগে জেনে নিন"));
card.appendChild(lkEl("small","lk-note","পিন এই ফোনে কোথাও জমা থাকে না, তাই ভুলে গেলে ফেরানোর কোনো উপায় নেই। তখন একমাত্র পথ সব তথ্য মুছে নতুন করে শুরু করা। তাই আগে একটি ব্যাকআপ নিয়ে রাখুন, তাহলে পরে সেটি থেকে তথ্য ফেরাতে পারবেন।"));
var st=lkEl("small","lk-bkst","");st.setAttribute("role","status");card.appendChild(st);
var a1=lkEl("div","acts"),bk1=lkEl("button","ghost","এখনই ব্যাকআপ নিন");bk1.type="button";a1.appendChild(bk1);card.appendChild(a1);
var ack=lkEl("label","lk-ack"),cb=document.createElement("input");cb.type="checkbox";cb.id="lkAck";
ack.appendChild(cb);ack.appendChild(lkEl("span",null,"আমি বুঝেছি: পিন ভুলে গেলে তথ্য হারাতে পারি"));card.appendChild(ack);
var a2=lkEl("div","acts"),go=lkEl("button","primary","এগিয়ে যান");go.type="button";go.disabled=true;a2.appendChild(go);card.appendChild(a2);
function paint(){var s=lkBkStatus();st.textContent=s.txt;st.className="lk-bkst"+(s.cls?" "+s.cls:"")}
bk1.onclick=function(){
if(typeof bkDl!=="function"){if(typeof toast==="function")toast("ব্যাকআপ এখান থেকে নেওয়া গেল না, আরও পাতা থেকে নিন");return}
bkDl();paint()};
cb.onchange=function(){go.disabled=!cb.checked};
go.onclick=function(){if(!cb.checked)return;if(typeof onProceed==="function")onProceed()};
paint();return card}
function lkSetupFlow(onDone){
var host=lkEl("div","lk-flow");
host.appendChild(lkRecoveryWarn(function(){host.textContent="";host.appendChild(lkSetupForm(onDone))}));
return host}

/* ───── ধাপ ৬.৮.২: রিসেট অপশন (পিন ভুলে গেলে সব মুছে নতুন করে শুরু) ─────
   লক পর্দার নিচে ছোট "পিন ভুলে গেছেন?" বোতাম। চাপলে পিনের জায়গায় একটি সতর্কতার পাতা আসে (lkResetOpen): কী কী মুছবে, টিক-ঘর "আমি বুঝেছি", আর লাল বোতাম। বোতাম দুই ধাপে চলে: প্রথম চাপে লেখা বদলে "আবার চাপুন, আর ফেরা নেই" হয় (৬ সেকেন্ড পর নিজে ফিরে যায়), দ্বিতীয় চাপে মোছা শুরু। টিক খুললেও ফিরে যায়। "ফিরে যান" দিলে আগের লক পর্দা।
   এটি কুল-ডাউনের (৬.৬.২) সময়ও চলে, ক্রিপ্টো না চললেও চলে। নইলে সেসব অবস্থায় ব্যবহারকারী আটকে যেত। তথ্য মুছে যায় বলে এই পথে কেউ ঢুকতে পারে না, শুধু তথ্য হারায়।
   lkWipeAll(): Promise<true|false>। ধাপগুলো ক্রমে:
   ১) লেখা বন্ধ: storage.js-এর loaded=false ও চলমান save-এর টাইমার বাতিল, আর db সরিয়ে null (app.js-এর save() আর hisab.js-এর hsSave() দুটোই db না থাকলে কিছু লেখে না)। নইলে মেমোরিতে থাকা পুরোনো তথ্য মোছার পরেই আবার সেভ হয়ে ফিরে আসত।
   ২) IndexedDB "amar-kaj"-এর kv ভান্ডার খালি করা (সব তথ্য এখানে: কাজ, সিঙ্ক অপেক্ষা-তালিকা, লগইনের তথ্য, হিসাব)। সফল না হলে এখানেই থামে, false ফেরে, আর লক ও লোকাল স্টোরেজ একটুও ছোঁয়া হয় না। কারণ তথ্য রেখে লক সরালে পিন এড়িয়ে ঢোকা যেত। ডেটাবেস মুছে ফেলার চেষ্টা (deleteDatabase) শুধু বাড়তি, ব্যর্থ হলে ক্ষতি নেই।
   ৩) শুধু ২ সফল হলে localStorage.clear() ও sessionStorage.clear() (সব চাবি: লক, নামাজ, জিকির, রোজা, বই, ব্যাগ, সেটিংস, ত্রুটির লগ)। সার্ভারে আগে সিঙ্ক হওয়া তথ্য মোছে না: আবার লগইন করলে সেগুলো ফিরবে। সার্ভারে নিজের সেশন বাতিল হয় না, শুধু এই ফোন থেকে লগইন মুছে যায়।
   সব ঠিক থাকলে পাতা রিলোড হয়; তখন amarKajLock নেই, তাই লক ছাড়া একদম নতুন অ্যাপ খোলে। সার্ভিস ওয়ার্কার ও ক্যাশ (অ্যাপের কোড) রাখা হয়, ওগুলো ব্যবহারকারীর তথ্য নয়, মুছলে অফলাইনে অ্যাপ খুলত না। */
function lkWipeAll(){
lkResetting=true;
try{if(typeof loaded!=="undefined")loaded=false}catch(e){}
try{if(typeof saveT!=="undefined")clearTimeout(saveT)}catch(e){}
try{if(typeof db!=="undefined"&&db){var od=db;db=null;try{od.close()}catch(x){}}}catch(e){}
function finish(){try{localStorage.clear()}catch(e){}try{sessionStorage.clear()}catch(e){}return true}
if(typeof indexedDB==="undefined"||!indexedDB)return Promise.resolve(finish());
return new Promise(function(res){
var settled=false,tm=null;
function end(ok){if(settled)return;settled=true;clearTimeout(tm);res(ok?finish():(lkResetting=false,false))}
tm=setTimeout(function(){end(false)},4000);
try{
var r=indexedDB.open("amar-kaj",1);
r.onupgradeneeded=function(){try{if(!r.result.objectStoreNames.contains("kv"))r.result.createObjectStore("kv")}catch(e){}};
r.onerror=r.onblocked=function(){end(false)};
r.onsuccess=function(){
var d=r.result;
try{
var tx=d.transaction("kv","readwrite");tx.objectStore("kv").clear();
tx.onerror=tx.onabort=function(){try{d.close()}catch(e){}end(false)};
tx.oncomplete=function(){
try{d.close()}catch(e){}
try{var q=indexedDB.deleteDatabase("amar-kaj");q.onsuccess=q.onerror=q.onblocked=function(){}}catch(e){}
end(true)}
}catch(e){try{d.close()}catch(x){}end(false)}}
}catch(e){end(false)}})}

/* পিন পর্দায় "পিন ভুলে গেছেন?" বোতামের নিচে সতর্কতার পাতা। lkResetClose() ফিরে যাওয়ার কাজ করে: পাতা সরায়, আগের লক পর্দা দেখায়, প্যাড আবার চালু করে (ক্রিপ্টো না চললে, বায়োমেট্রিক চলার সময় বা কুল-ডাউনে চালু করে না, কুল-ডাউন থাকলে আবার গুনতে দেয়)। */
function lkResetPanel(){return !!document.getElementById("lkReset")}
function lkResetClose(){
var p=document.getElementById("lkReset");if(p&&p.parentNode)p.parentNode.removeChild(p);
var bx=document.getElementById("lkBox");if(bx)bx.style.display="";
if(lkCryptoOk()&&!lkBioBusy&&lkCoolLeft()<=0)lkPadEnable(true);
lkCoolRun()}
function lkResetOpen(){
var s=lkScreen();if(!s||lkResetPanel()||lkResetting)return;
lkPadEnable(false);
var bx=document.getElementById("lkBox");if(bx)bx.style.display="none";
var p=lkEl("div","lk-box lk-reset");p.id="lkReset";
p.appendChild(lkEl("h2","lk-ttl","সব মুছে নতুন করে শুরু"));
p.appendChild(lkEl("p","lk-rtxt","পিন ভুলে গেলে ফেরানোর কোনো উপায় নেই। শুধু এই ফোনের অ্যাপের সব তথ্য মুছে অ্যাপ নতুন করে শুরু করা যায়।"));
p.appendChild(lkEl("p","lk-rtxt","মুছে যাবে: কাজ, নামাজ, জিকির, রোজা, বই, সফরের ব্যাগ, সেটিংস, এই পিন ও লক। এটি আর ফেরানো যাবে না, তবে আগে নেওয়া ব্যাকআপ ফাইল থেকে পরে ফেরাতে পারবেন।"));
p.appendChild(lkEl("p","lk-rtxt","অ্যাকাউন্টে সিঙ্ক হওয়া তথ্য সার্ভারে থেকে যাবে। এই ফোনে আবার লগইন করলে সেগুলো ফিরে আসতে পারে।"));
var ack=lkEl("label","lk-ack"),cb=document.createElement("input");cb.type="checkbox";cb.id="lkRAck";
ack.appendChild(cb);ack.appendChild(lkEl("span",null,"আমি বুঝেছি, এই ফোনের সব তথ্য মুছে যাবে"));p.appendChild(ack);
var st=lkEl("p","lk-msg","");st.setAttribute("role","status");p.appendChild(st);
var LAB="সব মুছে নতুন করে শুরু করুন",go=lkEl("button","lk-danger",LAB),back=lkEl("button","lk-bio-btn","ফিরে যান");
go.type="button";go.disabled=true;back.type="button";
p.appendChild(go);p.appendChild(back);
var armed=false,armT=null;
function disarm(){armed=false;clearTimeout(armT);go.textContent=LAB}
cb.onchange=function(){go.disabled=!cb.checked;if(!cb.checked)disarm()};
back.onclick=function(){if(lkResetting)return;disarm();lkResetClose()};
go.onclick=function(){
if(!cb.checked||lkResetting)return;
if(!armed){armed=true;go.textContent="আবার চাপুন, আর ফেরা নেই";armT=setTimeout(disarm,6000);return}
disarm();go.disabled=true;back.disabled=true;cb.disabled=true;st.className="lk-msg";st.textContent="মোছা হচ্ছে…";
lkWipeAll().then(function(ok){
if(ok){st.textContent="মোছা হয়েছে, নতুন করে শুরু হচ্ছে…";setTimeout(function(){try{location.reload()}catch(e){}},300);return}
st.className="lk-msg bad";st.textContent="মোছা যায়নি, কিছুই বদলায়নি। পাতা রিলোড করে আবার চেষ্টা করুন";
back.disabled=false;cb.disabled=false;go.disabled=!cb.checked
}).catch(function(){lkResetting=false;st.className="lk-msg bad";st.textContent="মোছা যায়নি, পাতা রিলোড করে আবার চেষ্টা করুন";back.disabled=false;cb.disabled=false;go.disabled=!cb.checked})};
s.appendChild(p);
try{cb.focus()}catch(e){}}

/* ───── ধাপ ৬.৯: সেটিংস পাতা ইন্টিগ্রেশন (টগল ও ম্যানেজমেন্ট) ─────
   "আরও" পাতার ব্যাকআপের নিচে index.html-এর <div id="lkCard"> ঘরে লকের সব কার্ড বসে (lkSettingsDraw)। লক বন্ধ থাকলে: "চালু করুন" → আগে রিকভারি ওয়ার্নিং, তারপর পিন তৈরি (lkSetupFlow, ৬.৮.১ ও ৬.২.২)। লক চালু থাকলে: অবস্থার কার্ড ("পিন বদলান" ও "লক বন্ধ করুন") আর তার নিচে সময়ের কার্ড (৬.৫.২) ও বায়োমেট্রিকের কার্ড (৬.৭)।
   নিরাপত্তা: বন্ধ করা বা পিন বদলের আগে এখনকার পিন চাওয়া হয় (lkVerifyForm), নইলে ফোন হাতে পাওয়া যে কেউ আনলক থাকা অবস্থায় লক খুলে ফেলতে পারত। এখানকার ভুল পিনও লক পর্দার মতোই গোনা হয় ও কুল-ডাউনে আটকায় (৬.৬): গণনা যাচাইয়ের আগেই বাড়ে, সঠিক হলে ০ হয়।
   পিন বদলে সল্ট নতুন হয়, সময়ের পছন্দ ও বায়োমেট্রিক থেকে যায় (lkSetPin)। লক বন্ধ করলে amarKajLock পুরোটা মুছে যায় (পিন, সময়, বায়োমেট্রিক সব), আবার চালু করলে নতুন করে শুরু।
   যাচাই-হয়ে-যাওয়া অবস্থা শুধু মেমোরিতে, কোথাও সেভ হয় না: লক পর্দা এসে আনলক হলেই (lkUnlock) সেটি মুছে সেটিংস আবার প্রথম অবস্থায় ফেরে। */
var lkSetMode="";
function lkRemove(){
try{localStorage.removeItem(LK_KEY)}catch(e){return false}
return !lkRead()}
/* এখনকার পিন চাওয়ার কার্ড। ঠিক হলে onOk() ডাকে। onCancel থাকলে "বাতিল" বোতাম আসে। */
function lkVerifyForm(title,btnText,onOk,onCancel){
var card=lkEl("div","card lk-form");
card.appendChild(lkEl("h2",null,title));
var p=lkPinInput("lkPV","এখনকার পিন");card.appendChild(lkField("এখনকার পিন",p));
var er=lkEl("small","lk-err","");er.setAttribute("role","alert");card.appendChild(er);
var acts=lkEl("div","acts"),go=lkEl("button","primary",btnText);go.type="button";acts.appendChild(go);
if(typeof onCancel==="function"){var cn=lkEl("button","ghost","বাতিল");cn.type="button";cn.onclick=function(){if(!busy)onCancel()};acts.appendChild(cn)}
card.appendChild(acts);
var busy=false;
function cool(){var l=lkCoolLeft();if(l>0){er.textContent="অনেকবার ভুল পিন। "+lkCoolText(l)+" পরে চেষ্টা করুন";return true}return false}
function submit(){
if(busy)return;
if(!lkCryptoOk()){er.textContent="এই ব্রাউজারে পিন যাচাই করা যাচ্ছে না (https লাগে)";return}
if(cool()){p.value="";return}
var a=lkAscii(p.value);
if(!/^\d{4,8}$/.test(a)){er.textContent="পিন ৪ থেকে ৮টি অঙ্কের";a=null;return}
p.value="";busy=true;er.textContent="";go.disabled=true;
lkFailAdd();
lkCheckPin(a).then(function(ok){
a=null;busy=false;go.disabled=false;
if(ok){lkFailReset();onOk();return}
if(!cool())er.textContent="পিন মেলেনি";p.focus()
}).catch(function(){a=null;busy=false;go.disabled=false;er.textContent="যাচাই করা যায়নি, আবার চেষ্টা করুন"})}
go.onclick=submit;
p.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();submit()}};
p.oninput=function(){er.textContent=""};
return card}
function lkSettingsReset(){lkSetMode="";lkSettingsDraw()}
function lkSettingsDraw(){
var host=document.getElementById("lkCard");if(!host)return;
host.textContent="";
function gap(c){c.style.marginTop="12px";return c}
function done(msg){lkSetMode="";lkSettingsDraw();if(msg&&typeof toast==="function")toast(msg)}
function cancel(){lkSetMode="";lkSettingsDraw()}
var on=!!lkRead();
if(!on){
if(lkSetMode==="setup"){
var fl=lkSetupFlow(function(){
lkBioAvail().then(function(ok){if(ok&&lkRead()&&!lkBioRead()){lkSetMode="bio";lkSettingsDraw()}else done("অ্যাপ লক চালু হয়েছে")}).catch(function(){done("অ্যাপ লক চালু হয়েছে")})});
var ca=lkEl("div","acts"),cb=lkEl("button","ghost","বাতিল");cb.type="button";cb.onclick=cancel;ca.appendChild(cb);
host.appendChild(fl);host.appendChild(gap(lkEl("div")));host.lastChild.appendChild(ca);return}
var c0=lkEl("div","card lk-form");
c0.appendChild(lkEl("h2",null,"অ্যাপ লক"));
c0.appendChild(lkEl("small",null,"বন্ধ আছে। চালু করলে অ্যাপ খুলতে বা কিছুক্ষণ বাইরে থাকার পর ফিরলে পিন (চাইলে আঙুলের ছাপ বা মুখ) লাগবে। পিন এই ফোনেই থাকে, সিঙ্ক বা ব্যাকআপে যায় না।"));
var a0=lkEl("div","acts"),b0=lkEl("button","primary","চালু করুন");b0.type="button";
b0.disabled=!lkCryptoOk();
b0.onclick=function(){lkSetMode="setup";lkSettingsDraw()};
a0.appendChild(b0);c0.appendChild(a0);
if(!lkCryptoOk())c0.appendChild(lkEl("small","lk-err","এই ব্রাউজারে লক চালু করা যাবে না (https ও আধুনিক ব্রাউজার লাগে)।"));
host.appendChild(c0);return}
if(lkSetMode==="bio"){
var cb2=lkEl("div","card lk-form");
cb2.appendChild(lkEl("h2",null,"আঙুলের ছাপ বা মুখ দিয়ে খুলবেন?"));
cb2.appendChild(lkEl("small",null,"চালু করলে অ্যাপ খুলতে আগে আঙুলের ছাপ বা মুখ চাইবে। না দিলে বা না মিললে পিন দেওয়া যাবে।"));
var er2=lkEl("small","lk-err","");er2.setAttribute("role","alert");cb2.appendChild(er2);
var ba=lkEl("div","acts"),by=lkEl("button","primary","চালু করুন"),bn=lkEl("button","ghost","এখন না");by.type=bn.type="button";
bn.onclick=function(){done("অ্যাপ লক চালু হয়েছে")};
by.onclick=function(){by.disabled=true;er2.textContent="";
lkBioEnable().then(function(why){by.disabled=false;if(why){er2.textContent=why;return}done("অ্যাপ লক ও বায়োমেট্রিক চালু হয়েছে")}).catch(function(){by.disabled=false;er2.textContent="বায়োমেট্রিক চালু করা যায়নি"})};
ba.appendChild(by);ba.appendChild(bn);cb2.appendChild(ba);host.appendChild(cb2);return}
if(lkSetMode==="off"){
host.appendChild(lkVerifyForm("লক বন্ধ করতে পিন দিন","লক বন্ধ করুন",function(){
if(!lkRemove()){lkSettingsDraw();if(typeof toast==="function")toast("লক বন্ধ করা যায়নি, আবার চেষ্টা করুন");return}
done("অ্যাপ লক বন্ধ হয়েছে")},cancel));return}
if(lkSetMode==="change"){
host.appendChild(lkVerifyForm("পিন বদলাতে এখনকার পিন দিন","এগিয়ে যান",function(){lkSetMode="change2";lkSettingsDraw()},cancel));return}
if(lkSetMode==="change2"){
var f=lkSetupForm(function(){done("পিন বদলানো হয়েছে")});
var h=f.querySelector("h2");if(h)h.textContent="নতুন পিন";
var bt=f.querySelector("button.primary");if(bt)bt.textContent="পিন বদলান";
var fa=f.querySelector(".acts"),cn=lkEl("button","ghost","বাতিল");cn.type="button";cn.onclick=cancel;if(fa)fa.appendChild(cn);
host.appendChild(f);return}
var c1=lkEl("div","card lk-form");
c1.appendChild(lkEl("h2",null,"অ্যাপ লক"));
c1.appendChild(lkEl("small",null,"চালু আছে। পিন ভুলে গেলে ফেরানোর উপায় নেই, তাই ব্যাকআপ নিয়ে রাখুন।"));
var a1=lkEl("div","acts"),ch=lkEl("button","ghost","পিন বদলান"),of=lkEl("button","ghost","লক বন্ধ করুন");
ch.type=of.type="button";
ch.onclick=function(){lkSetMode="change";lkSettingsDraw()};
of.onclick=function(){lkSetMode="off";lkSettingsDraw()};
a1.appendChild(ch);a1.appendChild(of);c1.appendChild(a1);
host.appendChild(c1);
host.appendChild(gap(lkTimeoutForm()));
host.appendChild(gap(lkBioForm()))}
(function lkSettingsMount(){
function go(){try{lkSettingsDraw()}catch(e){try{if(typeof logErr==="function")logErr("লকের সেটিংস",e)}catch(x){}}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();

/* ───── ধাপ ৬.১০.১: রিমাইন্ডার চেক (অ্যাপ লক থাকলে রিমাইন্ডার আটকায় কি না) ─────
   ফল: আটকায় না, কোড বদলানো লাগেনি। কারণ:
   • লক শুধু দুটি কাজ করে: <html>-এ lk-locked ক্লাস (CSS-এ #lkScreen ছাড়া বাকি সব visibility:hidden) আর লক পর্দা বসানো। visibility:hidden JavaScript বা টাইমার থামায় না, অ্যাপ নিচে সাধারণ নিয়মেই লোড হয় (loaded সত্য হয়, IndexedDB থেকে তথ্য আসে)।
   • সব রিমাইন্ডার চলে নিজের setInterval (৩০ সেকেন্ড) ও visibilitychange দিয়ে: app.js remind() (কাজ), bag.js bgRemind() (সফরের আগের দিন), roza.js rzRemind(), prayer-rm.js prmCheck(), prayer-push.js prsTick(), সবাই Notification/ServiceWorker-এর showNt দিয়ে পাঠায়। এগুলোর কোনোটি lk-locked, lkScreen, lkRead বা পর্দার কোনো উপাদান দেখে না, তাই লক চালু থাকলেও একই সময়ে একই ভাবে যায়। (grep: lock.js, styles.css ও index.html ছাড়া কোথাও lk-locked, lkScreen, lkRead বা lock.js-এর নাম নেই।)
   • অ্যাপ পুরো বন্ধ থাকলে সার্ভার-পুশ (sw.js push) আসে, সার্ভিস ওয়ার্কারে লকের কোনো কোড নেই। নোটিফিকেশনে চাপলে অ্যাপ খোলে ও লক পর্দা আসে, ঠিক এটাই চাই।
   • বিদ্যমান সীমা (লকের সঙ্গে সম্পর্ক নেই): ব্রাউজার ব্যাকগ্রাউন্ড ট্যাবে টাইমার ধীর করে দিতে পারে; নোটিফিকেশনের লেখা (কাজের নাম) ফোনের লক স্ক্রিনে দেখা যেতে পারে, সেটি ফোনের নিজের সেটিং, অ্যাপ লক সেটা ঢাকতে পারে না।
   • একমাত্র ব্যতিক্রম ৬.৮.২-এর রিসেট: তখন ইচ্ছা করেই loaded=false ও db=null হয়, তাই পাতা রিলোড না হওয়া পর্যন্ত রিমাইন্ডার চুপ থাকে (রিলোড নিজে হয়)। */

/* ───── ধাপ ৬.১০.২: মাল্টি-ডিভাইস ও মাল্টি-ব্রাউজার (সেশন) যাচাই ─────
   কোড পড়ে ও নিচের সিমুলেশনে দেখা ফল:
   • এক ডিভাইসের পিন অন্য ডিভাইস বা অন্য ব্রাউজারের সঙ্গে মেলে না, ইচ্ছা করেই: amarKajLock প্রতিটি ব্রাউজার-প্রোফাইলের নিজের localStorage-এ, সিঙ্ক ও ব্যাকআপের বাইরে (৬.১.৩)। প্রতিটিতে আলাদা পিন, আলাদা সল্ট, আলাদা বায়োমেট্রিক চাবি (ডিভাইস-বাঁধা)। ব্যাকআপ ফেরানোর কোড শুধু নিজ নিজ নির্দিষ্ট চাবি লেখে (books/zikr/roza/bag/prayer-extra), amarKajLock ছোঁয় না, তাই ব্যাকআপ ফেরালে লক বদলায় না।
   • সেশন: আনলক অবস্থা শুধু মেমোরিতে (html-এর lk-locked ক্লাস ও lkHiddenAt), কোথাও সেভ নেই। তাই রিলোড, ট্যাব বন্ধ করে আবার খোলা, বা অন্য ব্রাউজারে খোলা সবই লক অবস্থায় শুরু হয়। ব্যাকগ্রাউন্ডে যাওয়া/ফেরা visibilitychange, pagehide, pageshow (back/forward cache) তিনটিতেই ধরা হয়, প্রতিটি ট্যাব নিজের সময় মাপে।
   • ফাঁক পাওয়া গেল, এক ব্রাউজারের একাধিক ট্যাবে (localStorage সবার এক, মেমোরি আলাদা): (১) ট্যাব ক-তে লক বন্ধ করলে বা রিসেট করলে ট্যাব খ-এর লক পর্দা থেকে যেত, কিন্তু পিন মেলানোর কিছু নেই (lkCheckPin তখন সবসময় false), ফলে ট্যাব খ রিলোড ছাড়া আটকে থাকত। (২) ট্যাব ক-তে রিসেটে সব মুছলে ট্যাব খ-এর মেমোরিতে পুরোনো তথ্য থেকে যেত ও পরে সেভ হয়ে মোছা তথ্য ফিরে আসতে পারত। (৩) সেটিংসের কার্ড অন্য ট্যাবের বদলে আপডেট হত না।
   • সমাধান lkOnStorage (নিচে), "storage" ইভেন্ট শুধু অন্য ট্যাবের লেখায় আসে, নিজের লেখায় নয়: চাবি amarKajLock বদলালে সেটিংসের কার্ড নতুন করে আঁকে; লক পর্দা থাকা অবস্থায় লক আর না থাকলে পর্দা সরে (lkUnlock); localStorage.clear() হলে (ev.key===null, শুধু রিসেটে হয়) পাতা রিলোড হয় যাতে পুরোনো মেমোরির তথ্য ফিরে না আসে। অন্য ট্যাবে লক নতুন চালু হলে এই ট্যাব আনলকই থাকে, ব্যাকগ্রাউন্ডে গিয়ে ফিরলে নিয়মমতো লক হয়।
   • সীমা (নোট): দুই ট্যাবে একসঙ্গে ভুল পিন দিলে ভুল গণনার লেখা (lkPatch) এক সেকেন্ডের ভগ্নাংশে ধাক্কা খেয়ে একটি গণনা কম হতে পারে; কুল-ডাউনের সীমা তাতে বদলায় না। ঘড়ি এগিয়ে দিলে কুল-ডাউন পার হয়ে যায় (৬.৬.২), ফোনের ঘড়ির ওপর নির্ভর করা সব লকেরই সীমা। */
function lkOnStorage(ev){
try{
if(!ev)return;
if(ev.key===null){try{location.reload()}catch(e){}return}
if(ev.key!==LK_KEY)return;
if(lkScreen()&&!lkRead())lkUnlock();
try{lkSettingsReset()}catch(e){}
}catch(e){try{if(typeof logErr==="function")logErr("লকের storage ইভেন্ট",e)}catch(x){}}}
addEventListener("storage",lkOnStorage);

/* ───── ধাপ ৬.১১: আঙুলের ছাপ আগে, পিন নিজে জমা (ব্যবহারকারীর অনুরোধে) ─────
   ১) বায়োমেট্রিক আগে: বায়োমেট্রিক চালু থাকলে লক পর্দা আসামাত্র নিজে থেকে আঙুলের ছাপ বা মুখ চায় (lkBioMount → lkBioGo(true)), কুল-ডাউনে বা রিসেটের পাতায় চায় না। না দিলে বা বাতিল করলে নাম্বার প্যাড আগের মতোই চালু হয়, "পিন দিন, অথবা আঙুলের ছাপের বোতাম চাপুন" লেখা আসে (লাল নয়)। কিছু ব্রাউজারে (যেমন iOS Safari) ব্যবহারকারীর স্পর্শ ছাড়া এটি চালু হয় না, তখন ওই লেখা আসে আর বোতাম চাপলেই চলে। সেটিংসে পিন সেট করার ঠিক পরে ডিভাইস পারলে বায়োমেট্রিক চালুর প্রস্তাব আসে ("চালু করুন" / "এখন না")।
   ২) ✓ ছাড়া পিন: পিন সেট করার সময় দৈর্ঘ্য (৪-৮) amarKajLock-এর "n" ঘরে থাকে (পিন নয়, শুধু সংখ্যা, সিঙ্ক ও ব্যাকআপের বাইরে একই নিয়মে)। "n"-টি অঙ্ক হলেই নিজে যাচাই হয়, ✓ বোতামের জায়গা ফাঁকা। ভুল হলে আগের মতোই গোনা, কাঁপুনি, কুল-ডাউন (৬.৬)। এর আগের তৈরি পিনে "n" নেই: ✓ ও Enter আগের মতো চলে, আর প্রথমবার সঠিক পিনে ঢুকলে দৈর্ঘ্য নিজে শিখে নেয়, এরপর থেকে নিজে জমা। দৈর্ঘ্য জানা থাকলে Enter অসম্পূর্ণ পিন জমা দেয় না।
   (প্রতি অঙ্কে নীরবে পিন মেলানোর পথ ইচ্ছা করে নেওয়া হয়নি: তাহলে ভুল গণনা ও কুল-ডাউন ছাড়াই অসংখ্য অনুমান চলত।) */
