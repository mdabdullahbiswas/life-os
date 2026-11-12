/* আমার কাজ · lock.js — অ্যাপ লক (পিন ও বায়োমেট্রিক)
   ধাপ ৬.১.১: পিন সংরক্ষণ নীতি (পিন কখনো প্লেন টেক্সটে সেভ না করা)। ধাপ ৬.১.২: হ্যাশ ও সল্ট (পিনে সল্ট মিশিয়ে হ্যাশ বানানো ও মেলানো)। ধাপ ৬.১.৩: সিঙ্ক ও ব্যাকআপ থেকে বাদ (যাচাই ও লকের ডেটা বাইরে যাচ্ছে কি না দেখার ফাংশন)। ধাপ ৬.২.১: ক্রিপ্টো API (crypto.subtle.digest দিয়ে SHA-256, ব্রাউজারে চলে কি না ও ফল ঠিক কি না যাচাই)। ধাপ ৬.২.২ থেকে ৬.১০ এখনো আসেনি।
   নির্ভর করে: কোনো ফাইলের ওপর নয়। এখনো index.html বা sw.js-এ জোড়া হয়নি (জোড়া হবে ৬.৪-এ, কারণ লক পর্দা অন্য সব কোডের আগে চালু হওয়া লাগবে)। */

/* ───── ধাপ ৬.১.১: পিন সংরক্ষণ নীতি ─────
   নিয়ম ১: পিন (যেমন 1234) কোথাও লেখা হবে না: না localStorage-এ, না IndexedDB-তে, না কোনো ভেরিয়েবলে যা পরে সংরক্ষিত হয়, না লগে (errlog.js-এ), না টোস্টে।
   নিয়ম ২: পিন শুধু ব্যবহারকারীর টাইপ করার মুহূর্তে মেমোরিতে থাকে। যাচাই বা হ্যাশ শেষ হলেই সেই ভেরিয়েবল খালি করে দেওয়া হবে।
   নিয়ম ৩: ফোনে শুধু এই দুটি জিনিস থাকবে: সল্ট (প্রতিবার নতুন এলোমেলো মান) আর পিন+সল্টের হ্যাশ। হ্যাশ থেকে পিন ফেরানো যায় না। হ্যাশ বানানোর কাজ ৬.১.২ ও ৬.২.১-এ আসছে।
   নিয়ম ৪: লকের ডেটা সিঙ্ক বা ব্যাকআপে যাবে না (৬.১.৩)।
   নিয়ম ৫: পিন ভুলে গেলে ফেরানোর কোনো পথ নেই, শুধু রিসেট (৬.৮)। কারণ পিন কোথাও রাখাই হয় না।

   ফোনের localStorage-এর চাবি amarKajLock: {"v":1,"s":"সল্ট (hex)","h":"হ্যাশ (hex)"}
   (পরের ধাপে এখানেই যোগ হবে: ভুল গণনা, কুল-ডাউন সময়, টাইমআউট, বায়োমেট্রিক চালু কি না)। */
var LK_KEY="amarKajLock";

/* সংরক্ষণযোগ্য কি না যাচাই: সল্ট ও হ্যাশ দুটোই কমপক্ষে ৩২ অক্ষরের hex হতে হবে। ৪-৮ অঙ্কের কোনো সংখ্যা বা অন্য কোনো লেখা এখানে আটকে যাবে, তাই ভুল করেও প্লেন পিন সেভ হতে পারে না। */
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
try{localStorage.setItem(LK_KEY,JSON.stringify({v:1,s:o.s,h:o.h}));return true}catch(e){return false}}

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
var s=lkSalt();
return lkHash(pin,s).then(function(h){pin=null;return lkWrite({v:1,s:s,h:h})}).catch(function(e){pin=null;try{if(typeof logErr==="function")logErr("পিন হ্যাশ",e)}catch(x){}return false})}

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
var bad=[],o=lkRead(),needles=[LK_KEY];if(o){needles.push(o.s);needles.push(o.h)}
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
