/* আমার কাজ · bag.js — সফরের ব্যাগ
   ধাপ ৫.১: ছাঁচের ডেটার গঠন (নাম → বিভাগ → জিনিস)। ধাপ ৫.২: সফরের ডেটার গঠন (ছাঁচের কপি + টিক + তারিখ)।
   নির্ভর করে: core.js (ymd), daysync.js (dsDayOk, dsKeyOk, dsLs)। তাই index.html-এ এই ফাইল daysync.js-এর পরে বসবে (৫.৯-এ)। এই ধাপে ফাইলটি কোথাও জোড়া হয়নি, শুধু গঠন, যাচাই ও পড়া-লেখার ফাংশন আছে (৫.২-এ সফরের জন্যও)। */

/* ───── ধাপ ৫.১: ছাঁচের ডেটার গঠন ─────
   ফোনের localStorage-এর চাবি amarKajBag: {"t":[ছাঁচ, ছাঁচ, ...]}
   ছাঁচ = একবার বানানো পুনর্ব্যবহারযোগ্য তালিকা (যেমন: গ্রামে যাওয়া, অফিস ট্যুর, ওমরাহ)। পুরোটা একটি বস্তু, বিভাগ ও জিনিসসহ, যাতে পরে একটি ছাঁচ সার্ভারে একটি রো হয়ে যেতে পারে:
     id  "bt_" দিয়ে শুরু, একবার বানালে আর বদলায় না                                              [আবশ্যক]
     n   ছাঁচের নাম, সর্বোচ্চ BG_TPL অক্ষর                                                         [আবশ্যক]
     g   বিভাগের তালিকা (অ্যারে, ক্রম = দেখানোর ক্রম), সর্বোচ্চ BG_CATS টি। না থাকলে খালি অ্যারে
     u   শেষ বদলানোর সময় (মিলিসেকেন্ড)। না থাকলে ১ (মানে "পুরোনো")। সিঙ্ক বা ব্যাকআপে মেলানোর সময় কোন কপি নতুন তা বোঝার জন্য।
   বিভাগ = {id, n, i}                                                                              (যেমন: কাগজপত্র, কাপড়, ওষুধ, ইলেকট্রনিক্স, ইবাদত)
     id  "bc_" দিয়ে শুরু                                  [আবশ্যক]
     n   বিভাগের নাম, সর্বোচ্চ BG_CAT অক্ষর                [আবশ্যক]
     i   জিনিসের তালিকা (অ্যারে, ক্রম = দেখানোর ক্রম)। খালি বিভাগ থাকতে পারে
   জিনিস = {id, n}                                                                                 (যেমন: পাসপোর্ট, চার্জার)
     id  "bi_" দিয়ে শুরু                                  [আবশ্যক]
     n   জিনিসের নাম, সর্বোচ্চ BG_ITEM অক্ষর               [আবশ্যক]
   id কেন লাগে: ৫.৫-এ "নতুন সফর শুরু" চাপলে ছাঁচের কপি হবে, আর সফরের তালিকায় প্রতিটি জিনিসের টিক এই id ধরে মনে থাকবে। নাম বদলালেও জিনিস একই জিনিস থাকবে। তাই একই ছাঁচের ভেতর বিভাগ-id আর জিনিস-id কখনো দুবার থাকে না (সব জিনিস মিলিয়ে, বিভাগের ভেতরে নয়)।
   সীমা: BG_MAX_T টি ছাঁচ, ছাঁচপ্রতি BG_CATS টি বিভাগ ও সব মিলিয়ে BG_ITEMS টি জিনিস।
   একটি তথ্য অবৈধ হলে শুধু সেটি বাদ যায়, বাকি থাকে: ভুল জিনিস বাদ, ভুল বিভাগ বাদ (ভেতরের জিনিসসহ), ভুল ছাঁচ বাদ। নাম ফাঁকা, id ভুল, বা একই id দ্বিতীয়বার এলে ভুল ধরা হয়। সীমার বেশি যা, তা শেষ থেকে বাদ।
   সফরের তালিকা এই বস্তুর "v" ঘরে (গঠন নিচে, ধাপ ৫.২)। ছাঁচ সংরক্ষণ (bgSave) "v" বদলায় না, সফর সংরক্ষণ (bgSaveTrips) "t" বদলায় না: ছাঁচ বদলালে সফর মোছে না।
   সতর্কতা: নিজের ইচ্ছায় ফাইল সম্পাদনা করলে "t" ও "v"-র বাইরের কিছু রাখা হবে না, পরের সংরক্ষণে মুছে যাবে। */
var BG_LS="amarKajBag",BG_MAX_T=30,BG_CATS=20,BG_ITEMS=300,BG_TPL=60,BG_CAT=40,BG_ITEM=80,BG_MAX_V=60;

/* ───── ধাপ ৫.২: সফরের ডেটার গঠন ─────
   ফোনের একই চাবি amarKajBag-এর "v" ঘরে: {"t":[ছাঁচ...], "v":[সফর, সফর, ...]}
   সফর = "নতুন সফর শুরু" (৫.৫) চাপলে ছাঁচ থেকে নেওয়া একটি স্বাধীন কপি। পুরোটা একটি বস্তু, যাতে পরে একটি সফর সার্ভারে একটি রো হয়ে যেতে পারে:
     id  "bv_" দিয়ে শুরু, একবার বানালে আর বদলায় না                                              [আবশ্যক]
     n   সফরের নাম (শুরুতে ছাঁচের নামই), সর্বোচ্চ BG_TPL অক্ষর                                   [আবশ্যক]
     f   কোন ছাঁচ থেকে কপি হয়েছে তার id ("bt_..."), ঐচ্ছিক। ছাঁচ পরে মুছলেও সফর থাকে; তাই ছাঁচটি এখনো আছে কি না তা মেলানো হয় না, শুধু id-র গঠন দেখা হয়। ৫.৮-এ নতুন জিনিস মূল ছাঁচে ফেরানোর সময় এই ঘর কাজে লাগবে।
     d   সফরের তারিখ (২০২৬-১১-১৫), ঐচ্ছিক। ৫.৭-এর আগের-দিনের রিমাইন্ডার এই তারিখ থেকে বেরোবে। অবাস্তব তারিখ (২০২৬-০২-৩১) বাদ।
     g   বিভাগের তালিকা: ছাঁচের "g"-র মতোই হুবহু গঠন (বিভাগ {id,n,i}, জিনিস {id,n}), কারণ এটি ছাঁচের কপি। সফরের ভেতরেই এটি স্বাধীন: ছাঁচ পরে বদলালে চলতি সফর বদলায় না, আর সফরে নতুন জিনিস যোগ করলে ছাঁচে যায় না (ছাঁচে ফেরানো ৫.৮-এ, ব্যবহারকারীর সম্মতিতে)। জিনিস-id ছাঁচের id-ই রাখা হয়, তাই কোন জিনিস মূল ছাঁচের আর কোনটি সফরে যোগ করা তা আলাদা করার জন্য:
         জিনিসে ঐচ্ছিক x: 1 = সফরের সময় নতুন যোগ করা (ছাঁচে ছিল না)। ছাঁচের জিনিসে x থাকে না।
     k   টিক দেওয়া (প্যাক হওয়া) জিনিসের id-র তালিকা (অ্যারে, যেমন ["bi_a1","bi_b2"])। শুধু এই সফরের "g"-তে থাকা জিনিসের id টেকে, একই id দুবার হয় না, বাকি ঝরে যায়। জিনিস মুছলে তার টিকও সংরক্ষণের সময় ঝরে যায়।
         "১৮/২৪" গণনা (৫.৬) সংরক্ষিত নয়: k-র দৈর্ঘ্য ÷ g-র মোট জিনিস, প্রতিবার হিসাব হয়, তাই কখনো গরমিল হয় না।
     z   1 = সফর শেষ হয়েছে (৫.৮-এর জন্য), না থাকলে চলমান।
     u   শেষ বদলানোর সময় (মিলিসেকেন্ড)। না থাকলে ১ (মানে "পুরোনো")।
     c   সফর শুরুর (কপি করার) সময় (মিলিসেকেন্ড)। না থাকলে ১। তালিকার ক্রম ঠিক করতে ও ছাঁচ আর সফর আলাদা করতে।
   সীমা: BG_MAX_V টি সফর (বেশি হলে তালিকার শেষ থেকে বাদ)। প্রতি সফরে বিভাগ ও জিনিসের সীমা ছাঁচের মতোই (BG_CATS, BG_ITEMS)।
   ভুল ধরার নিয়ম ছাঁচের মতোই: জিনিস বা বিভাগ ভুল হলে শুধু সেটি বাদ। সফরটিই বাদ যায় কেবল সফরের id ভুল, নাম ফাঁকা বা একই id দ্বিতীয়বার এলে। ভুল তারিখ (d) বা ভুল f হলে শুধু সেই ঘর বাদ, সফর থাকে। */

/* ছোট যাচাই-সহায়ক */
function bgStr(v,max){
if(typeof v!=="string")return "";
/* নিয়ন্ত্রণ-অক্ষর (লাইন বদল সহ) ফাঁকায়, তারপর মাথা-লেজের ফাঁকা বাদ। নাম কাটা হয় না: বেশি লম্বা হলে ভুল (ফেরত ""), কারণ কাটলে অন্য নাম হয়ে যায় */
v=v.replace(/[\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim();
return v.length>max?"":v}
function bgIdOk(id,pre){return typeof id==="string"&&id.indexOf(pre)===0&&id.length>pre.length&&dsKeyOk(id)}
/* নতুন id: উপসর্গ ("bt_", "bc_", "bi_") + সময় + এলোমেলো অক্ষর, সর্বোচ্চ ২৪ অক্ষরের মধ্যে */
function bgNewId(pre){return pre+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}

/* একটি জিনিস/বিভাগ/ছাঁচকে বৈধ গঠনে আনা। সবাই নতুন পরিষ্কার বস্তু ফেরত দেয় (ইনপুট বদলায় না), অবৈধ হলে null।
   seen = এই ছাঁচে দেখা-হয়ে-যাওয়া বিভাগ ও জিনিসের id, cnt = {n: এ পর্যন্ত জিনিস} (ছাঁচের ভেতরে একই id আর মোট জিনিসের সীমা ঠেকাতে) */
function bgCleanItem(o,seen,cnt,trip){
if(!o||typeof o!=="object"||Array.isArray(o)||cnt.n>=BG_ITEMS)return null;
var n=bgStr(o.n,BG_ITEM);
if(!n||!bgIdOk(o.id,"bi_")||seen[o.id])return null;
seen[o.id]=1;cnt.n++;
var r={id:o.id,n:n};
if(trip&&o.x===1)r.x=1; /* সফরে যোগ করা জিনিস (ছাঁচে এই ঘর থাকে না) */
return r}
function bgCleanCat(o,seen,cnt,trip){
if(!o||typeof o!=="object"||Array.isArray(o))return null;
var n=bgStr(o.n,BG_CAT);
if(!n||!bgIdOk(o.id,"bc_")||seen[o.id])return null;
seen[o.id]=1;
var c={id:o.id,n:n,i:[]};
if(Array.isArray(o.i))for(var k=0;k<o.i.length;k++){var it=bgCleanItem(o.i[k],seen,cnt,trip);if(it)c.i.push(it)}
return c}
function bgCleanTpl(o){
if(!o||typeof o!=="object"||Array.isArray(o))return null;
var n=bgStr(o.n,BG_TPL);
if(!n||!bgIdOk(o.id,"bt_"))return null;
var t={id:o.id,n:n,g:[]},seen={},cnt={n:0};
if(Array.isArray(o.g))for(var k=0;k<o.g.length&&t.g.length<BG_CATS;k++){var c=bgCleanCat(o.g[k],seen,cnt);if(c)t.g.push(c)}
var u=Math.floor(+o.u);t.u=u>=1&&isFinite(u)?u:1;
return t}

/* ছাঁচের তালিকা (অ্যারে) থেকে বৈধ "t" অ্যারে: খারাপ ছাঁচ বাদ, একই id দ্বিতীয়বার এলে বাদ, BG_MAX_T-র বেশি বাদ */
function bgCleanList(a){
var r=[],seen={};
if(!Array.isArray(a))return r;
for(var i=0;i<a.length&&r.length<BG_MAX_T;i++){
var t=bgCleanTpl(a[i]);
if(!t||seen[t.id])continue;
seen[t.id]=1;r.push(t)}
return r}

/* ফোনের সব ছাঁচ, যাচাই করে (পড়ার সময় ফাইলে কিছু লেখা হয় না)। কিছু না থাকলে খালি অ্যারে। ডিফল্ট ছাঁচ ৫.৪-এ আসবে, এখানে নেই। */
function bgLoad(){return bgCleanList(dsLs(BG_LS).t)}

/* সব ছাঁচ সংরক্ষণ। "v" (সফরের তালিকা) যেমন ছিল তেমনই (যাচাই করা অবস্থায়) থাকে। সফল হলে true */
function bgSave(list){
try{var o={t:bgCleanList(list)},v=bgCleanTrips(dsLs(BG_LS).v);
if(v.length)o.v=v;
localStorage.setItem(BG_LS,JSON.stringify(o));return true}
catch(e){if(typeof logErr==="function")logErr("সফরের ব্যাগ সংরক্ষণ",e);return false}}

/* একটি ছাঁচ id দিয়ে (কপি), না পেলে null */
function bgGet(id){
var a=bgLoad();
for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];
return null}

/* একটি ছাঁচে কয়টি বিভাগ ও কয়টি জিনিস: {cats, items} */
function bgCount(t){
var r={cats:0,items:0};
if(!t||!Array.isArray(t.g))return r;
t.g.forEach(function(c){r.cats++;r.items+=c.i.length});
return r}

/* ───── ধাপ ৫.২: সফরের যাচাই, পড়া ও লেখা ───── */

/* অবাস্তব তারিখ (২০২৬-০২-৩১) বাদ */
function bgReal(d){if(!dsDayOk(d))return false;var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]))===d}
function bgMs(v){v=Math.floor(+v);return v>=1&&isFinite(v)?v:1}

/* একটি সফরকে বৈধ গঠনে আনা: নতুন পরিষ্কার বস্তু ফেরত (ইনপুট বদলায় না), id বা নাম ভুল হলে null */
function bgCleanTrip(o){
if(!o||typeof o!=="object"||Array.isArray(o))return null;
var n=bgStr(o.n,BG_TPL);
if(!n||!bgIdOk(o.id,"bv_"))return null;
var t={id:o.id,n:n},seen={},cnt={n:0},ids={};
if(bgIdOk(o.f,"bt_"))t.f=o.f;
if(typeof o.d==="string"&&bgReal(o.d))t.d=o.d;
t.g=[];
if(Array.isArray(o.g))for(var k=0;k<o.g.length&&t.g.length<BG_CATS;k++){
var c=bgCleanCat(o.g[k],seen,cnt,true);
if(c){t.g.push(c);c.i.forEach(function(it){ids[it.id]=1})}}
/* টিক: শুধু এই সফরের জিনিসের id, একবার করে */
t.k=[];
if(Array.isArray(o.k)){var kd={};o.k.forEach(function(id){if(typeof id==="string"&&ids[id]&&!kd[id]){kd[id]=1;t.k.push(id)}})}
if(o.z===1)t.z=1;
t.u=bgMs(o.u);t.c=bgMs(o.c);
return t}

/* সফরের তালিকা (অ্যারে) থেকে বৈধ "v": খারাপ সফর বাদ, একই id দ্বিতীয়বার এলে বাদ, BG_MAX_V-র বেশি বাদ। অ্যারে না হলে খালি */
function bgCleanTrips(a){
var r=[],seen={};
if(!Array.isArray(a))return r;
for(var i=0;i<a.length&&r.length<BG_MAX_V;i++){
var t=bgCleanTrip(a[i]);
if(!t||seen[t.id])continue;
seen[t.id]=1;r.push(t)}
return r}

/* নতুন সফরের id: "bv_" + সময় + এলোমেলো অক্ষর */
function bgNewTripId(){return bgNewId("bv_")}

/* ফোনের সব সফর, যাচাই করে (পড়ার সময় কিছু লেখা হয় না)। না থাকলে খালি অ্যারে */
function bgLoadTrips(){return bgCleanTrips(dsLs(BG_LS).v)}

/* সব সফর সংরক্ষণ। "t" (ছাঁচ) যেমন ছিল তেমনই থাকে। সফল হলে true */
function bgSaveTrips(list){
try{var o={t:bgLoad()},v=bgCleanTrips(list);
if(v.length)o.v=v;
localStorage.setItem(BG_LS,JSON.stringify(o));return true}
catch(e){if(typeof logErr==="function")logErr("সফরের তালিকা সংরক্ষণ",e);return false}}

/* একটি সফর id দিয়ে (কপি), না পেলে null */
function bgGetTrip(id){
var a=bgLoadTrips();
for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];
return null}
