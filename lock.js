/* আমার কাজ · lock.js — অ্যাপ লক (পিন ও বায়োমেট্রিক)
   ধাপ ৬.১.১: পিন সংরক্ষণ নীতি (পিন কখনো প্লেন টেক্সটে সেভ না করা)। ধাপ ৬.১.২: হ্যাশ ও সল্ট। ধাপ ৬.১.৩: সিঙ্ক ও ব্যাকআপ থেকে বাদ। ধাপ ৬.২ থেকে ৬.১০ এখনো আসেনি।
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
