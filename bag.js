/* আমার কাজ · bag.js — সফরের ব্যাগ
   ধাপ ৫.১: ছাঁচের ডেটার গঠন (নাম → বিভাগ → জিনিস)। ধাপ ৫.২: সফরের ডেটার গঠন (ছাঁচের কপি + টিক + তারিখ)। ধাপ ৫.৩: ছাঁচ তৈরি ও জিনিস পরিচালনার ফর্ম। ধাপ ৫.৪: ডিফল্ট ছাঁচ। ধাপ ৫.৫: ছাঁচ থেকে নতুন সফর শুরু। ধাপ ৫.৬: সফরের ব্যাগ প্যাক করা, টিক ও গণনা। ধাপ ৫.৭: সফরের আগের দিনের রিমাইন্ডার। ধাপ ৫.৮: সফর শেষে নতুন জিনিস ছাঁচে ফেরানোর প্রস্তাব। ধাপ ৫.৯: অ্যাপে জোড়া (আরও পাতা, হোম কার্ড, ব্যাকআপ, sw.js)।
   নির্ভর করে: core.js (ymd, toast), daysync.js (dsDayOk, dsKeyOk, dsLs)। ৫.৭-এর রিমাইন্ডার app.js-এর showNt, ntState, askNt ডাকে (আছে কি না দেখে, না থাকলে চুপ)। index.html-এ এই ফাইল daysync.js-এর পরে বসে (৫.৯-এ জোড়া হয়েছে), শুধু গঠন, যাচাই ও পড়া-লেখার ফাংশন আছে (৫.২-এ সফরের জন্যও)। */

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

/* ───── ধাপ ৫.৩: ছাঁচ তৈরি ও জিনিস পরিচালনা ─────
   #bgRoot-এ (পাতার ঘর index.html-এর #bag section)।
   দুটি দৃশ্য: (১) সব ছাঁচের তালিকা + "নতুন ছাঁচ" ফর্ম (শুধু নাম আবশ্যক)। (২) একটি ছাঁচ খুললে: বিভাগ অনুযায়ী জিনিস, প্রতি বিভাগের নিচে জিনিস যোগের ঘর (Enter চাপলেই যোগ, ঘর খালি হয়ে আবার ওখানেই ফোকাস, তাই পরপর অনেক জিনিস লেখা যায়), প্রতিটি জিনিসের পাশে ✕, নিচে নতুন বিভাগ যোগ। ছাঁচ বা বিভাগ মোছায় দুবার চাপতে হয় (ভুলে মোছা ঠেকাতে), জিনিস মোছা সরাসরি।
   ডেটা বদলানোর সব ফাংশন (bgAddTpl, bgDelTpl, bgAddCat, bgDelCat, bgAddItem, bgDelItem) UI ছাড়াই চলে: সফল হলে {t: ছাঁচ}, ব্যর্থ হলে {err: বার্তা}। প্রতিবার ছাঁচের "u" বদলায়। সফরের তালিকা ("v") এতে কখনো বদলায় না, তাই ছাঁচ মুছলেও চলমান সফর থাকে।
   একই বিভাগে একই নামের জিনিস আর একই ছাঁচে একই নামের বিভাগ দুবার নেওয়া হয় না (ছোট হাতের ও ফাঁকা বাদ দিয়ে মেলানো)। ছাঁচের নাম দুবার হতে পারে না (ভুল করে দুবার চাপলেও না)। */
function bgEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function bgBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
function bgKey(n){return n.toLowerCase().replace(/\s+/g,"")}
/* ফর্মের লেখা থেকে নাম: ফাঁকা বা বেশি লম্বা হলে {err}, ঠিক হলে {n} */
function bgName(raw,max,what){
var n=bgStr(raw,1000000);
if(!n)return{err:what+" লিখুন"};
if(n.length>max)return{err:what+" সর্বোচ্চ "+bgBn(max)+" অক্ষরের হতে পারে"};
return{n:n}}

function bgAddTpl(raw){
var r=bgName(raw,BG_TPL,"ছাঁচের নাম");if(r.err)return r;
var all=bgLoad();
if(all.length>=BG_MAX_T)return{err:"সর্বোচ্চ "+bgBn(BG_MAX_T)+"টি ছাঁচ রাখা যায়"};
for(var i=0;i<all.length;i++)if(bgKey(all[i].n)===bgKey(r.n))return{err:"এই নামে ছাঁচ আগে থেকেই আছে"};
var t={id:bgNewId("bt_"),n:r.n,g:[],u:Date.now()};
all.push(t);
return bgSave(all)?{t:t}:{err:"সংরক্ষণ করা যায়নি"}}

function bgDelTpl(id){
var all=bgLoad(),k=all.map(function(t){return t.id}).indexOf(id);
if(k<0)return{err:"ছাঁচটি পাওয়া যায়নি"};
var t=all.splice(k,1)[0];
return bgSave(all)?{t:t}:{err:"সংরক্ষণ করা যায়নি"}}

/* একটি ছাঁচে বদল: fn(ছাঁচ) ত্রুটির বার্তা (স্ট্রিং) ফেরত দিলে কিছু সংরক্ষণ হয় না */
function bgMut(tid,fn){
var all=bgLoad(),t=null;
for(var i=0;i<all.length;i++)if(all[i].id===tid){t=all[i];break}
if(!t)return{err:"ছাঁচটি পাওয়া যায়নি"};
var e=fn(t);if(e)return{err:e};
t.u=Date.now();
return bgSave(all)?{t:t}:{err:"সংরক্ষণ করা যায়নি"}}

function bgAddCat(tid,raw){
var r=bgName(raw,BG_CAT,"বিভাগের নাম");if(r.err)return r;
return bgMut(tid,function(t){
if(t.g.length>=BG_CATS)return"একটি ছাঁচে সর্বোচ্চ "+bgBn(BG_CATS)+"টি বিভাগ রাখা যায়";
for(var i=0;i<t.g.length;i++)if(bgKey(t.g[i].n)===bgKey(r.n))return"এই নামে বিভাগ আগে থেকেই আছে";
t.g.push({id:bgNewId("bc_"),n:r.n,i:[]})})}

function bgDelCat(tid,cid){
return bgMut(tid,function(t){
var k=t.g.map(function(c){return c.id}).indexOf(cid);
if(k<0)return"বিভাগটি পাওয়া যায়নি";
t.g.splice(k,1)})}

function bgAddItem(tid,cid,raw){
var r=bgName(raw,BG_ITEM,"জিনিসের নাম");if(r.err)return r;
return bgMut(tid,function(t){
var c=null;t.g.forEach(function(x){if(x.id===cid)c=x});
if(!c)return"বিভাগটি পাওয়া যায়নি";
if(bgCount(t).items>=BG_ITEMS)return"একটি ছাঁচে সর্বোচ্চ "+bgBn(BG_ITEMS)+"টি জিনিস রাখা যায়";
for(var i=0;i<c.i.length;i++)if(bgKey(c.i[i].n)===bgKey(r.n))return"এই বিভাগে \""+r.n+"\" আগে থেকেই আছে";
c.i.push({id:bgNewId("bi_"),n:r.n})})}

function bgDelItem(tid,iid){
return bgMut(tid,function(t){
for(var a=0;a<t.g.length;a++){var k=t.g[a].i.map(function(x){return x.id}).indexOf(iid);
if(k>=0){t.g[a].i.splice(k,1);return}}
return"জিনিসটি পাওয়া যায়নি"})}

/* ── পাতা আঁকা ── */
var bgCur="",bgCurTrip="",bgFocus="";
function bgOpen(){bgSeed();bgCur="";bgCurTrip="";bgBuild()}
/* দুবার চাপার বোতাম: প্রথম চাপে লেখা বদলায়, ৩ সেকেন্ডে না চাপলে ফিরে যায় */
function bgSure(label,sure,cls,fn){
var b=bgEl("button",cls,label),tm=null;b.type="button";
b.onclick=function(){
if(b.dataset.on){clearTimeout(tm);fn();return}
b.dataset.on="1";b.textContent=sure;
tm=setTimeout(function(){delete b.dataset.on;b.textContent=label},3000)};
return b}
function bgAddRow(ph,btn,max,onAdd,id){
var row=bgEl("div","trow bg-add"),i=document.createElement("input");
i.type="text";i.maxLength=max+20;i.autocomplete="off";i.placeholder=ph;if(id)i.id=id;
var b=bgEl("button",null,btn);b.type="button";
function go(){onAdd(i.value)}
b.onclick=go;i.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();go()}};
row.appendChild(i);row.appendChild(b);return row}
function bgDone(r,keepFocus){
if(r.err){toast(r.err);return false}
if(keepFocus)bgFocus=keepFocus;
bgBuild();return true}

function bgBuild(){
var R=document.getElementById("bgRoot");if(!R)return;
var list=bgLoad(),cur=null,trip=null,y=window.pageYOffset||0;
list.forEach(function(t){if(t.id===bgCur)cur=t});
if(bgCur&&!cur)bgCur="";
if(bgCurTrip){bgLoadTrips().forEach(function(v){if(v.id===bgCurTrip)trip=v});if(!trip)bgCurTrip=""}
R.textContent="";
if(trip)bgPaintTripView(R,trip);else if(cur)bgPaintTpl(R,cur);else bgPaintList(R,list);
if(trip&&y)window.scrollTo(0,y); /* টিক দিলে পাতা আবার আঁকা হয়, তাই জায়গা ধরে রাখা */
if(bgFocus){var f=document.getElementById(bgFocus);bgFocus="";if(f)f.focus()}
try{bgHomeUpd()}catch(e){if(typeof logErr==="function")logErr("সফরের হোম কার্ড",e)}}

function bgPaintList(R,list){
var f=bgEl("div","card bg-form");
f.appendChild(bgEl("h2",null,"নতুন ছাঁচ"));
f.appendChild(bgAddRow("ছাঁচের নাম, যেমন: গ্রামে যাওয়া","তৈরি করুন",BG_TPL,function(v){
var r=bgAddTpl(v);
if(r.err){toast(r.err);return}
toast("\""+r.t.n+"\" তৈরি হয়েছে");bgCur=r.t.id;bgFocus="bgNewCat";bgBuild()},"bgNewTpl"));
f.appendChild(bgEl("small",null,"ছাঁচ একবার বানালে প্রতি সফরে কপি করে নেওয়া যায়।"));
R.appendChild(f);
if(!list.length){var e=bgEl("div","empty");e.appendChild(bgEl("b",null,"কোনো ছাঁচ নেই"));e.appendChild(document.createTextNode("উপরে একটি নাম লিখে প্রথম ছাঁচ বানান"));R.appendChild(e);bgPaintTrips(R);bgPaintRm(R);bgPaintRestore(R);return}
var box=bgEl("div","card bg-list");
list.forEach(function(t){
var c=bgCount(t),row=bgEl("div","hrow tap bg-row"),L=bgEl("span",null,""),m=bgEl("small",null,bgBn(c.cats)+" বিভাগ · "+bgBn(c.items)+" জিনিস");
L.appendChild(bgEl("b",null,t.n));L.appendChild(m);
row.appendChild(L);row.appendChild(bgEl("em",null,"›"));
row.setAttribute("role","button");row.tabIndex=0;
row.onclick=function(){bgCur=t.id;bgBuild()};
row.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();row.onclick()}};
box.appendChild(row)});
R.appendChild(box);bgPaintTrips(R);bgPaintRm(R);bgPaintRestore(R)}
/* "ডিফল্ট ছাঁচ ফিরিয়ে আনুন": শুধু যেগুলো এখন নেই সেগুলো যোগ হয়। সব ডিফল্ট থাকলে বোতামই দেখানো হয় না */
function bgPaintRestore(R){
var have={};bgLoad().forEach(function(t){have[t.id]=1});
if(!bgDefaults().some(function(t){return!have[t.id]}))return;
var w=bgEl("div","hs-fine"),b=bgEl("button",null,"ডিফল্ট ছাঁচ ফিরিয়ে আনুন");b.type="button";
b.onclick=function(){var r=bgRestoreDefaults();if(r.err){toast(r.err);return}toast(bgBn(r.n)+"টি ছাঁচ ফিরে এসেছে");bgBuild()};
w.appendChild(b);R.appendChild(w)}

function bgPaintTpl(R,t){
var top=bgEl("div","hs-add"),back=bgEl("button","primary","← সব ছাঁচ");back.type="button";
back.onclick=function(){bgCur="";bgBuild()};top.appendChild(back);R.appendChild(top);
var c=bgCount(t);
R.appendChild(bgEl("h2",null,t.n));
R.appendChild(bgEl("div","hs-rsum",bgBn(c.cats)+" বিভাগ · "+bgBn(c.items)+" জিনিস"));
R.appendChild(bgStartCard(t));
if(!t.g.length){var e=bgEl("div","empty");e.appendChild(bgEl("b",null,"কোনো বিভাগ নেই"));e.appendChild(document.createTextNode("নিচে একটি বিভাগ যোগ করুন (যেমন: কাগজপত্র, কাপড়, ওষুধ)"));R.appendChild(e)}
t.g.forEach(function(cat){
var card=bgEl("div","card bg-cat"),h=bgEl("div","row");
h.appendChild(bgEl("b",null,cat.n+" ("+bgBn(cat.i.length)+")"));
h.appendChild(bgSure("বিভাগ মুছুন","নিশ্চিত?","rs",function(){bgDone(bgDelCat(t.id,cat.id))}));
card.appendChild(h);
cat.i.forEach(function(it){
var r=bgEl("div","hrow bg-item");r.appendChild(bgEl("span",null,it.n));
var x=bgEl("button","bg-x","✕");x.type="button";x.setAttribute("aria-label",it.n+" মুছুন");
x.onclick=function(){bgDone(bgDelItem(t.id,it.id))};
r.appendChild(x);card.appendChild(r)});
var fid="bgI_"+cat.id;
card.appendChild(bgAddRow("জিনিসের নাম","যোগ",BG_ITEM,function(v){bgDone(bgAddItem(t.id,cat.id,v),fid)},fid));
R.appendChild(card)});
var nc=bgEl("div","card bg-newcat");
nc.appendChild(bgEl("h2",null,"নতুন বিভাগ"));
nc.appendChild(bgAddRow("বিভাগের নাম","যোগ",BG_CAT,function(v){
var r=bgAddCat(t.id,v);
if(r.err){toast(r.err);return}
var cc=r.t.g[r.t.g.length-1];bgFocus="bgI_"+cc.id;bgBuild()},"bgNewCat"));
R.appendChild(nc);
var dl=bgEl("div","hs-fine");
dl.appendChild(bgSure("এই ছাঁচ মুছুন","সত্যিই মুছবেন? আবার চাপুন",null,function(){
var r=bgDelTpl(t.id);if(r.err){toast(r.err);return}
toast("\""+t.n+"\" মোছা হয়েছে");bgCur="";bgBuild()}));
R.appendChild(dl)}

/* ───── ধাপ ৫.৪: ডিফল্ট ছাঁচ ─────
   প্রথমবার পাতা খুললে (ফোনে amarKajBag চাবিটি এখনো নেই) ৩টি তৈরি ছাঁচ সংরক্ষণ হয়ে যায়, যাতে শুরুতেই ফাঁকা না লাগে। এরপর এগুলো সাধারণ ছাঁচের মতোই: বদলানো ও মোছা যায়।
   একবারই বসে: চাবিটি একবার তৈরি হলে (সব ছাঁচ মুছে ফেললেও "t":[] হয়ে থাকে) আর বসে না, তাই মোছা ডিফল্ট ফিরে আসে না। ফিরিয়ে আনতে চাইলে ছাঁচের তালিকার নিচের "ডিফল্ট ছাঁচ ফিরিয়ে আনুন" (bgRestoreDefaults), সেটি শুধু অনুপস্থিতগুলো যোগ করে, আছে এমনটি ছোঁয় না।
   id নির্দিষ্ট (bt_d1, bc_d1_1, bi_d1_1_1 ...), এলোমেলো নয়: দুই ডিভাইসে আলাদা করে বসলেও একই id হয়, তাই পরে সিঙ্কে একই ছাঁচ দুবার হবে না।
   bgLoad ফাইলে কিছু লেখে না; লেখে শুধু bgSeed, যা bgOpen (পাতা খোলা) থেকে ডাকা হয়। ৫.৫-এর নতুন সফর শুরুর আগেও ডাকা যায়, কেননা বারবার ডাকলে ক্ষতি নেই। */
var BG_DEF=[
["সাধারণ ভ্রমণ",[
["কাগজপত্র",["জাতীয় পরিচয়পত্র / পাসপোর্ট","টিকিট","টাকা ও কার্ড","হোটেল বুকিং / ঠিকানা"]],
["কাপড়",["জামা","প্যান্ট / পায়জামা","অন্তর্বাস","মোজা","টুপি","জুতা / স্যান্ডেল"]],
["ওষুধ ও স্বাস্থ্য",["নিয়মিত ওষুধ","প্যারাসিটামল","ব্যান্ডেজ","স্যানিটাইজার","মাস্ক"]],
["ইলেকট্রনিক্স",["মোবাইল","চার্জার","পাওয়ার ব্যাংক","ইয়ারফোন"]],
["প্রসাধনী",["ব্রাশ ও পেস্ট","সাবান","তোয়ালে","চিরুনি"]],
["ইবাদত",["জায়নামাজ","তসবিহ","কুরআন / দোয়ার বই"]]]],
["অফিস ট্যুর",[
["কাগজপত্র",["অফিসের আইডি কার্ড","ভ্রমণ অনুমোদনপত্র","টিকিট ও বুকিং","ভিজিটিং কার্ড"]],
["অফিসের জিনিস",["ল্যাপটপ","ল্যাপটপের চার্জার","নোটবই ও কলম","প্রয়োজনীয় ফাইল","পেনড্রাইভ"]],
["কাপড়",["ফরমাল শার্ট","ফরমাল প্যান্ট","বেল্ট","ফরমাল জুতা","অন্তর্বাস ও মোজা"]],
["ইলেকট্রনিক্স",["মোবাইল ও চার্জার","পাওয়ার ব্যাংক","এক্সটেনশন বোর্ড"]],
["ইবাদত",["জায়নামাজ","তসবিহ"]]]],
["গ্রামের বাড়ি যাওয়া",[
["কাগজপত্র",["টিকিট","টাকা","জাতীয় পরিচয়পত্র"]],
["উপহার",["মিষ্টি / ফল","বড়দের জন্য উপহার","ছোটদের জন্য কিছু"]],
["কাপড়",["জামা","পায়জামা / লুঙ্গি","অন্তর্বাস","গামছা"]],
["ওষুধ",["নিয়মিত ওষুধ","প্যারাসিটামল"]],
["ইলেকট্রনিক্স",["মোবাইল ও চার্জার","পাওয়ার ব্যাংক"]]]]];

/* ডিফল্ট ছাঁচের তালিকা: প্রতিবার নতুন কপি (বদলালে মূল BG_DEF বদলায় না), bgCleanList দিয়ে যাচাই করা */
function bgDefaults(){
var a=BG_DEF.map(function(d,ti){
return{id:"bt_d"+(ti+1),n:d[0],u:1,g:d[1].map(function(c,ci){
return{id:"bc_d"+(ti+1)+"_"+(ci+1),n:c[0],i:c[1].map(function(it,ii){
return{id:"bi_d"+(ti+1)+"_"+(ci+1)+"_"+(ii+1),n:it}})}})}});
return bgCleanList(a)}

/* প্রথমবার হলে ডিফল্ট বসায়। বসালে true, আগে থেকে ছিল বা ব্যর্থ হলে false */
function bgSeed(){
try{if(localStorage.getItem(BG_LS)!==null)return false}catch(e){return false}
return bgSave(bgDefaults())}

/* অনুপস্থিত ডিফল্টগুলো যোগ। {n: কয়টি যোগ হলো} বা {err} */
function bgRestoreDefaults(){
var all=bgLoad(),have={},n=0;
all.forEach(function(t){have[t.id]=1});
var d=bgDefaults();
for(var i=0;i<d.length;i++){
if(have[d[i].id])continue;
if(all.length>=BG_MAX_T)return{err:"ছাঁচের সীমা ("+bgBn(BG_MAX_T)+"টি) পূর্ণ, আগে কিছু মুছুন"};
all.push(d[i]);n++}
if(!n)return{n:0};
return bgSave(all)?{n:n}:{err:"সংরক্ষণ করা যায়নি"}}

/* ───── ধাপ ৫.৫: ছাঁচ থেকে নতুন সফর শুরু ─────
   ছাঁচ খুললে (৫.৩-এর দৃশ্য) উপরে "নতুন সফর শুরু" কার্ড: সফরের তারিখ (ঐচ্ছিক, শুরুতে ফাঁকা), সফরের নাম (ঐচ্ছিক, ফাঁকা থাকলে ছাঁচের নামই)। "সফর শুরু করুন" চাপলে bgStartTrip ছাঁচের বর্তমান বিভাগ-জিনিস হুবহু কপি করে ৫.২-এর গঠনে নতুন সফর বানায় (কোনো টিক ছাড়া, জিনিসের id একই)। এরপর ছাঁচের তালিকায় ফিরে "চলমান সফর" অংশে সফরটি দেখা যায়।
   তারিখের নিয়ম: আজ বা পরে হতে হবে, আজ থেকে বড়জোর BG_DATE_AHEAD দিন দূরে। ভুল হলে সফর বানানো হয় না, বার্তা আসে। না দিলে সফর তারিখ ছাড়াই বানানো হয় (তখন ৫.৭-এর আগের দিনের রিমাইন্ডার আসবে না)।
   কপি স্বাধীন: পরে ছাঁচ বদলালে সফর বদলায় না। জিনিসহীন ছাঁচ থেকে সফর হয় না। সফর BG_MAX_V টির বেশি হয় না; ভরে গেলে "চলমান সফর"-এর সারির "মুছুন" (দুবার চেপে) দিয়ে জায়গা করা যায়।
   সফর খোলা, টিক ও গণনা ৫.৬-এর কাজ; সারি চাপলে bgTripClick(id) ডাকা হয় (৫.৬ এটি বসাবে, এখন কিছু করে না)। */
var BG_DATE_AHEAD=366;
function bgToday(){return ymd(new Date())}
function bgAddDays(d,n){var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]+n))}
function bgAscii(v){return String(v==null?"":v).replace(/[০-৯]/g,function(c){return c.charCodeAt(0)-0x09E6}).trim()}
/* সফরে মোট জিনিস আর টিক পড়া জিনিস: {done, total} (k থেকে হিসাব, সংরক্ষিত নয়) */
function bgTripCount(t){var r=bgCount(t);return{done:t&&Array.isArray(t.k)?t.k.length:0,total:r.items}}

/* f = {d: তারিখ (ফাঁকা চলে), n: নাম (ফাঁকা চলে)}। সফল হলে {v: সফর}, নইলে {err} */
function bgStartTrip(tid,f){
f=f||{};
var tpl=bgGet(tid);
if(!tpl)return{err:"ছাঁচটি পাওয়া যায়নি"};
if(!bgCount(tpl).items)return{err:"এই ছাঁচে কোনো জিনিস নেই, আগে জিনিস যোগ করুন"};
var name=tpl.n,raw=f.n==null?"":String(f.n);
if(bgStr(raw,1000000)){var r=bgName(raw,BG_TPL,"সফরের নাম");if(r.err)return r;name=r.n}
var d=bgAscii(f.d);
if(d){
if(!bgReal(d))return{err:"তারিখ ঠিক নয়"};
if(d<bgToday())return{err:"সফরের তারিখ আজ বা তার পরে হতে হবে"};
if(d>bgAddDays(bgToday(),BG_DATE_AHEAD))return{err:"সফরের তারিখ এক বছরের বেশি দূরে হতে পারে না"}}
var all=bgLoadTrips();
if(all.length>=BG_MAX_V)return{err:"সর্বোচ্চ "+bgBn(BG_MAX_V)+"টি সফর রাখা যায়, আগে পুরোনো সফর মুছুন"};
var now=Date.now();
/* গভীর কপি: বিভাগ ও জিনিসের নতুন বস্তু (id একই), টিক খালি */
var v=bgCleanTrip({id:bgNewTripId(),n:name,f:tpl.id,d:d||undefined,g:tpl.g,k:[],u:now,c:now});
if(!v)return{err:"সফর বানানো যায়নি"};
all.push(v);
return bgSaveTrips(all)?{v:v}:{err:"সংরক্ষণ করা যায়নি"}}

function bgDelTrip(id){
var all=bgLoadTrips(),k=all.map(function(t){return t.id}).indexOf(id);
if(k<0)return{err:"সফরটি পাওয়া যায়নি"};
var v=all.splice(k,1)[0];
return bgSaveTrips(all)?{v:v}:{err:"সংরক্ষণ করা যায়নি"}}

function bgTripClick(id){bgCurTrip=id;bgCur="";bgBuild();window.scrollTo(0,0)}
function bgStartCard(t){
var card=bgEl("div","card bg-start");
card.appendChild(bgEl("h2",null,"নতুন সফর শুরু"));
var di=document.createElement("input");di.type="date";di.id="bgSD";di.min=bgToday();di.max=bgAddDays(bgToday(),BG_DATE_AHEAD);
var dl=bgEl("label",null,"সফরের তারিখ (ঐচ্ছিক)");dl.setAttribute("for","bgSD");
var ni=document.createElement("input");ni.type="text";ni.id="bgSN";ni.maxLength=BG_TPL+20;ni.autocomplete="off";ni.placeholder=t.n;
var nl=bgEl("label",null,"সফরের নাম (ঐচ্ছিক)");nl.setAttribute("for","bgSN");
var f1=bgEl("div","zk-f"),f2=bgEl("div","zk-f");
f1.appendChild(dl);f1.appendChild(di);f2.appendChild(nl);f2.appendChild(ni);
card.appendChild(f1);card.appendChild(f2);
var acts=bgEl("div","acts"),go=bgEl("button","primary","সফর শুরু করুন");go.type="button";
go.onclick=function(){
var r=bgStartTrip(t.id,{d:di.value,n:ni.value});
if(r.err){toast(r.err);return}
toast("\""+r.v.n+"\" সফর শুরু হয়েছে");bgCur="";bgBuild();
/* তারিখ দিয়ে সফর বানালে ও রিমাইন্ডার চালু থাকলে অনুমতি চাওয়া (আগে না চাওয়া থাকলে) */
if(r.v.d&&bgRmLoad().on&&typeof ntState==="function"&&ntState()==="default"&&typeof askNt==="function")askNt()};
acts.appendChild(go);card.appendChild(acts);
card.appendChild(bgEl("small",null,"এই ছাঁচের একটি কপি তৈরি হবে। পরে ছাঁচ বদলালেও চলমান সফর বদলাবে না।"));
return card}

/* ছাঁচের তালিকার নিচে "চলমান সফর" ও (থাকলে) "শেষ হওয়া সফর" (সফর না থাকলে কিছুই আঁকে না) */
function bgPaintTrips(R){
var all=bgLoadTrips().sort(function(a,b){return b.c-a.c});
bgTripsBox(R,"চলমান সফর",all.filter(function(t){return!t.z}));
bgTripsBox(R,"শেষ হওয়া সফর",all.filter(function(t){return t.z}))}
function bgTripsBox(R,title,list){
if(!list.length)return;
R.appendChild(bgEl("h2",null,title));
var box=bgEl("div","card bg-trips");
list.forEach(function(t){
var c=bgTripCount(t),row=bgEl("div","hrow bg-trow"),L=bgEl("span",null,"");
L.appendChild(bgEl("b",null,t.n));
L.appendChild(bgEl("small",null,(t.d?"সফর "+bgBn(t.d)+" · ":"")+bgBn(c.done)+"/"+bgBn(c.total)+" প্যাক"+(t.z?" · শেষ ✓":"")));
L.setAttribute("role","button");L.tabIndex=0;
L.onclick=function(){bgTripClick(t.id)};
L.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();L.onclick()}};
row.appendChild(L);
row.appendChild(bgSure("মুছুন","নিশ্চিত?","rs",function(){
var r=bgDelTrip(t.id);if(r.err){toast(r.err);return}
toast("\""+t.n+"\" সফর মোছা হয়েছে");bgBuild()}));
box.appendChild(row)});
R.appendChild(box)}

/* ───── ধাপ ৫.৬: সফরের ব্যাগ প্যাক করা ও টিক দেওয়া ─────
   "চলমান সফর"-এর সারি চাপলে সফরের পাতা: উপরে "১৮/২৪ প্যাক" ও অগ্রগতির বার; সব জিনিসে টিক পড়লে (এবং অন্তত একটি জিনিস থাকলে) সেখানে "সব হয়েছে ✓" দেখায়, টিক তুললে আবার চলে যায়। নিচে বিভাগ অনুযায়ী জিনিস, প্রতি বিভাগের পাশে "২/৪"। জিনিসের সারি চাপলেই টিক পড়ে/উঠে যায়।
   bgTick(সফর-id, জিনিস-id) টিক উল্টে সঙ্গে সঙ্গে সংরক্ষণ করে ও {v: সফর, on: এখন টিক আছে কি না} ফেরত দেয়। গণনা সংরক্ষিত নয়, প্রতিবার k ও g থেকে হিসাব (bgTripCount), তাই গরমিল হয় না। সফর শেষ করা (z) ও নতুন জিনিস যোগ ৫.৮-এর কাজ, এখানে z বদলায় না।
   bgTripAll(t): সব প্যাক হয়েছে কি না। */
function bgTripAll(t){var c=bgTripCount(t);return c.total>0&&c.done>=c.total}

function bgTick(vid,iid){
var all=bgLoadTrips(),t=null;
for(var i=0;i<all.length;i++)if(all[i].id===vid){t=all[i];break}
if(!t)return{err:"সফরটি পাওয়া যায়নি"};
var found=false;t.g.forEach(function(c){c.i.forEach(function(x){if(x.id===iid)found=true})});
if(!found)return{err:"জিনিসটি পাওয়া যায়নি"};
var k=t.k.indexOf(iid),on=k<0;
if(on)t.k.push(iid);else t.k.splice(k,1);
t.u=Date.now();
return bgSaveTrips(all)?{v:t,on:on}:{err:"সংরক্ষণ করা যায়নি"}}

function bgPaintTripView(R,t){
var top=bgEl("div","hs-add"),back=bgEl("button","primary","← সব ছাঁচ ও সফর");back.type="button";
back.onclick=function(){bgCurTrip="";bgBuild()};top.appendChild(back);R.appendChild(top);
R.appendChild(bgEl("h2",null,t.n));
var c=bgTripCount(t),all=bgTripAll(t);
var sum=bgEl("div","card bg-sum"),big=bgEl("div","bg-big",bgBn(c.done)+"/"+bgBn(c.total)+" প্যাক");
sum.appendChild(big);
if(t.d)sum.appendChild(bgEl("small",null,"সফরের তারিখ: "+bgBn(t.d)));
var bar=bgEl("div","bar"),fill=bgEl("i");fill.style.width=(c.total?Math.round(c.done/c.total*100):0)+"%";bar.appendChild(fill);sum.appendChild(bar);
if(all){var ok=bgEl("div","bg-ok","সব হয়েছে ✓");ok.setAttribute("role","status");sum.appendChild(ok)}
if(t.z)sum.appendChild(bgEl("div","bg-fin","সফর শেষ ✓"));
R.appendChild(sum);
if(t.z)bgPaintPropose(R,t);
if(!t.g.length){var e=bgEl("div","empty");e.appendChild(bgEl("b",null,"এই সফরে কোনো জিনিস নেই"));R.appendChild(e)}
var ticked={};t.k.forEach(function(id){ticked[id]=1});
t.g.forEach(function(cat){
var card=bgEl("div","card bg-cat"),h=bgEl("div","row"),n=0;
cat.i.forEach(function(it){if(ticked[it.id])n++});
h.appendChild(bgEl("b",null,cat.n));h.appendChild(bgEl("small",null,bgBn(n)+"/"+bgBn(cat.i.length)));
card.appendChild(h);
cat.i.forEach(function(it){
var on=!!ticked[it.id],r=bgEl("button","hrow bg-tick"+(on?" on":""),"");r.type="button";
r.setAttribute("role","checkbox");r.setAttribute("aria-checked",on?"true":"false");
r.appendChild(bgEl("i","bg-box",""));r.appendChild(bgEl("span",null,it.n+(it.x?" (নতুন)":"")));
r.onclick=function(){
var x=bgTick(t.id,it.id);
if(x.err){toast(x.err);return}
bgBuild();
if(x.on&&bgTripAll(x.v))toast("সব হয়েছে ✓ ব্যাগ প্রস্তুত")};
card.appendChild(r)});
R.appendChild(card)});
if(!t.z&&t.g.length)R.appendChild(bgAddNewCard(t));
var fn=bgEl("div","hs-fine");
if(t.z){var ro=bgEl("button",null,"সফর আবার চালু করুন");ro.type="button";
ro.onclick=function(){var r=bgReopenTrip(t.id);if(r.err){toast(r.err);return}bgBuild()};fn.appendChild(ro)}
else fn.appendChild(bgSure("সফর শেষ করুন","সফর শেষ? আবার চাপুন",null,function(){
var r=bgFinishTrip(t.id);if(r.err){toast(r.err);return}
toast("সফর শেষ হয়েছে");bgBuild();window.scrollTo(0,0)}));
R.appendChild(fn)}

/* ───── ধাপ ৫.৭: সফরের আগের দিনের রিমাইন্ডার ─────
   app.js-এর remind() (প্রতি ৩০ সেকেন্ড ও অ্যাপে ফিরলে) যেভাবে চলে, রোজার রিমাইন্ডারের (roza.js rzRemind) মতো একই ছাঁচে: bgRemind() নিজেই setInterval ও visibilitychange-এ বসানো, app.js বদলাতে হয় না। নোটিফিকেশন দেখানো app.js-এর showNt দিয়ে।
   কখন: যে সফরের তারিখ (d) কাল, আর সফর শেষ (z) হয়নি, তার জন্য আজ নির্বাচিত সময়ে (ডিফল্ট রাত ৮:০০) একবার। তারিখহীন সফরে রিমাইন্ডার নেই। সময় পেরিয়ে অ্যাপ খুললেও (আজ রাতের মধ্যে) আসে; কালই সফর হলে আজ রাতে সফর বানালে সময় পার হয়ে গেছে বলে সঙ্গে সঙ্গে আসে।
   লেখা: "কাল সফর: <নাম>" ও "ব্যাগ ১৮/২৪ প্যাক, ৬টি জিনিস বাকি" (সব প্যাক হলে "ব্যাগ প্রস্তুত ✓")। প্রতিটি সফরের জন্য আলাদা। সফরের তারিখ বদলালে নতুন তারিখের জন্য আবার আসে।
   সেটিং ফোনে amarKajBagRm: {on, t} (ডিফল্ট চালু, ২০:০০); "পাঠানো হয়েছে" চিহ্ন amarKajBagRmFired: {"সফরের-id_তারিখ": তারিখ}, পুরোনো চিহ্ন নিজে ঝরে যায়। চিহ্নটি ব্যাকআপে যাবে না; সেটিং ব্যাকআপে নেবেন কি না ৫.৯-এ ঠিক হবে।
   সীমা: রোজার মতোই, অ্যাপ খোলা বা ব্যাকগ্রাউন্ডে থাকলে আসে; পুরো বন্ধ থাকলে সার্ভার-পুশ নেই। */
var BG_RM_LS="amarKajBagRm",BG_RM_FIRED="amarKajBagRmFired",BG_RM_DEF="20:00";
function bgTimeOk(t){return typeof t==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)}
function bgRmLoad(){
var o=dsLs(BG_RM_LS);
return{on:o.on===0?0:1,t:bgTimeOk(o.t)?o.t:BG_RM_DEF}}
function bgRmSave(c){
try{localStorage.setItem(BG_RM_LS,JSON.stringify({on:c.on?1:0,t:c.t}));return true}
catch(e){if(typeof logErr==="function")logErr("সফরের রিমাইন্ডার সংরক্ষণ",e);return false}}

/* কাল যে সফর, তার তালিকা (চলমান, তারিখ থাকা) */
function bgTripsTomorrow(){
var tm=bgAddDays(bgToday(),1);
return bgLoadTrips().filter(function(t){return t.d===tm&&!t.z})}
/* রিমাইন্ডারের লেখা: {title, body} */
function bgRmText(t){
var c=bgTripCount(t),left=c.total-c.done;
return{title:"কাল সফর: "+t.n,
body:!c.total?"ব্যাগ গুছিয়ে নিন।":left<=0?"ব্যাগ প্রস্তুত ✓":"ব্যাগ "+bgBn(c.done)+"/"+bgBn(c.total)+" প্যাক, "+bgBn(left)+"টি জিনিস বাকি"}}

/* আজ কিছু পাঠানোর থাকলে পাঠায়; কয়টি পাঠালো ফেরত দেয় (পরীক্ষার জন্য)। now দিলে (Date) সেই সময় ধরে চলে */
function bgRemind(now){
try{
var c=bgRmLoad();if(!c.on)return 0;
if(!("Notification" in window)||Notification.permission!=="granted"||typeof showNt!=="function")return 0;
now=now||new Date();
var hm=("0"+now.getHours()).slice(-2)+":"+("0"+now.getMinutes()).slice(-2);
if(hm<c.t)return 0;
var list=bgTripsTomorrow();
var f=dsLs(BG_RM_FIRED),td=ymd(now),nf={},n=0;
Object.keys(f).forEach(function(k){if(typeof f[k]==="string"&&f[k]>=td)nf[k]=f[k]});
var send=[];
list.forEach(function(t){var k=t.id+"_"+t.d+"_"+c.t;if(!nf[k]){nf[k]=t.d;send.push(t)}});
if(!send.length)return 0;
/* আগে চিহ্ন সংরক্ষণ, না পারলে পাঠানো নয় (নইলে প্রতি ৩০ সেকেন্ডে আবার আসত) */
try{localStorage.setItem(BG_RM_FIRED,JSON.stringify(nf))}catch(e){return 0}
send.forEach(function(t){var m=bgRmText(t);showNt(m.title,m.body,"bg-"+t.id+"-"+t.d+"-"+c.t);n++});
return n
}catch(e){if(typeof logErr==="function")logErr("সফরের রিমাইন্ডার",e);return 0}}
setInterval(bgRemind,30000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)bgRemind()});
setTimeout(bgRemind,4000);

/* ছাঁচের তালিকার নিচের রিমাইন্ডার কার্ড (চালু/বন্ধ, সময়, অনুমতির অবস্থা, পরীক্ষা) */
function bgPaintRm(R){var box=bgEl("div","card bg-rm");bgRmFill(box);R.appendChild(box)}
function bgRmFill(box){
var c=bgRmLoad(),st=typeof ntState==="function"?ntState():("Notification" in window?Notification.permission:"unsupported");
box.textContent="";
var hd=bgEl("div","bg-rmh");
hd.appendChild(bgEl("b",null,"সফরের আগের দিন রিমাইন্ডার"));
var sw=bgEl("button",null,c.on?"চালু":"বন্ধ");sw.type="button";sw.className="bg-sw"+(c.on?" on":"");
sw.setAttribute("aria-pressed",String(!!c.on));sw.setAttribute("aria-label","রিমাইন্ডার চালু বা বন্ধ");
sw.onclick=function(){
var n=bgRmLoad();n.on=n.on?0:1;
if(!bgRmSave(n)){toast("সংরক্ষণ করা যায়নি");return}
if(n.on&&st==="default"&&typeof askNt==="function")askNt();
bgRmFill(box)};
hd.appendChild(sw);box.appendChild(hd);
box.appendChild(bgEl("small","bg-hint","তারিখ দেওয়া সফরের আগের দিন নিচের সময়ে ব্যাগ কতটা প্যাক হয়েছে তা জানিয়ে একটি নোটিফিকেশন আসবে।"));
var row=bgEl("label","bg-rmt","রিমাইন্ডারের সময় ");
var inp=document.createElement("input");inp.type="time";inp.value=c.t;inp.disabled=!c.on;
inp.onchange=function(){
var n=bgRmLoad();
if(!bgTimeOk(inp.value)){inp.value=n.t;return}
n.t=inp.value;if(!bgRmSave(n)){toast("সংরক্ষণ করা যায়নি");inp.value=bgRmLoad().t}};
row.appendChild(inp);box.appendChild(row);
var msg="";
if(c.on){
if(st==="unsupported")msg="এই ব্রাউজারে নোটিফিকেশন চলে না।";
else if(st==="ios")msg="আইফোনে নোটিফিকেশন পেতে অ্যাপটি হোম স্ক্রিনে যোগ করে সেখান থেকে খুলতে হবে।";
else if(st==="denied")msg="নোটিফিকেশনের অনুমতি বন্ধ করা আছে। ব্রাউজার বা ফোনের সেটিং থেকে চালু করুন।";
else if(st==="default")msg="নোটিফিকেশনের অনুমতি এখনও দেওয়া হয়নি।";
else msg="অ্যাপ খোলা বা ব্যাকগ্রাউন্ডে থাকলে আসবে। অ্যাপ পুরো বন্ধ থাকলে আসবে না।"}
if(msg)box.appendChild(bgEl("small","bg-why",msg));
if(c.on&&st==="granted"){
var tb=bgEl("button","ghost bg-test","পরীক্ষা করুন");tb.type="button";
tb.onclick=function(){if(typeof showNt==="function")showNt("সফরের রিমাইন্ডার পরীক্ষা","এভাবে সফরের আগের দিন রিমাইন্ডার আসবে","bg-test")};
box.appendChild(tb)}}

/* ───── ধাপ ৫.৮: সফর শেষে ছাঁচ আপডেটের প্রস্তাব ─────
   সফরের ভেতরে (চলমান থাকতে) নিচের "সফরে নতুন জিনিস" ঘরে বিভাগ বেছে জিনিস যোগ করা যায় (bgTripAddItem); এমন জিনিসে x:1 বসে (৫.২-এর গঠন), ছাঁচে যায় না। সফরের পাতার নিচে "সফর শেষ করুন" (দুবার চাপ) bgFinishTrip ডেকে z:1 বসায়, সেই সফর "শেষ হওয়া সফর"-এ যায় এবং তার রিমাইন্ডার বন্ধ হয় (৫.৭)।
   শেষ সফরে x:1 জিনিস থাকলে (ও মূল ছাঁচ f এখনো থাকলে, আর জিনিসটি ছাঁচে আগে থেকে না থাকলে) পাতায় প্রস্তাব-কার্ড: "এই জিনিসগুলো ছাঁচ \"…\"-এও যোগ করবেন?" প্রতিটির পাশে টিক (শুরুতে সব টিক), "ছাঁচে যোগ করুন" বা "না, থাক"। দুটোতেই সফরের সব নতুন-চিহ্ন (x) মুছে যায়, তাই একই প্রস্তাব আর আসে না; সিদ্ধান্ত না নিলে প্রস্তাব থেকে যায়। কখনো নিজে নিজে ছাঁচ বদলায় না।
   ছাঁচে বসানোর নিয়ম (bgResolveNew): বিভাগ নাম মিলিয়ে ছাঁচের বিভাগ খোঁজা (ছোট হাতের, ফাঁকা বাদ); না পেলে নতুন বিভাগ বানানো। একই নামের জিনিস থাকলে বাদ। ছাঁচের সীমা (বিভাগ, জিনিস) পূর্ণ হলে বাকিগুলো বাদ যায় ও বার্তায় জানানো হয়। এতে ছাঁচের "u" বদলায়।
   bgReopenTrip: ভুলে শেষ করলে আবার চালু (z মোছে); নতুন-চিহ্ন আগের মতোই থাকে। */
function bgTripFind(all,id){for(var i=0;i<all.length;i++)if(all[i].id===id)return all[i];return null}

function bgTripAddItem(vid,cid,raw){
var r=bgName(raw,BG_ITEM,"জিনিসের নাম");if(r.err)return r;
var all=bgLoadTrips(),t=bgTripFind(all,vid);
if(!t)return{err:"সফরটি পাওয়া যায়নি"};
if(t.z)return{err:"সফর শেষ হয়ে গেছে, জিনিস যোগ করতে আগে সফর আবার চালু করুন"};
var c=null;t.g.forEach(function(x){if(x.id===cid)c=x});
if(!c)return{err:"বিভাগটি পাওয়া যায়নি"};
if(bgCount(t).items>=BG_ITEMS)return{err:"একটি সফরে সর্বোচ্চ "+bgBn(BG_ITEMS)+"টি জিনিস রাখা যায়"};
for(var i=0;i<c.i.length;i++)if(bgKey(c.i[i].n)===bgKey(r.n))return{err:"এই বিভাগে \""+r.n+"\" আগে থেকেই আছে"};
c.i.push({id:bgNewId("bi_"),n:r.n,x:1});
t.u=Date.now();
return bgSaveTrips(all)?{v:t}:{err:"সংরক্ষণ করা যায়নি"}}

function bgFinishTrip(vid){
var all=bgLoadTrips(),t=bgTripFind(all,vid);
if(!t)return{err:"সফরটি পাওয়া যায়নি"};
t.z=1;t.u=Date.now();
return bgSaveTrips(all)?{v:t}:{err:"সংরক্ষণ করা যায়নি"}}
function bgReopenTrip(vid){
var all=bgLoadTrips(),t=bgTripFind(all,vid);
if(!t)return{err:"সফরটি পাওয়া যায়নি"};
delete t.z;t.u=Date.now();
return bgSaveTrips(all)?{v:t}:{err:"সংরক্ষণ করা যায়নি"}}

/* ছাঁচে যোগের প্রস্তাব: [{cid, cn (বিভাগের নাম), id, n}]। মূল ছাঁচ না থাকলে বা ছাঁচে ইতিমধ্যে আছে এমন জিনিস বাদ */
function bgPropose(t){
var tpl=t&&t.f?bgGet(t.f):null,out=[];
if(!tpl)return out;
t.g.forEach(function(c){
var tc=null;tpl.g.forEach(function(x){if(bgKey(x.n)===bgKey(c.n))tc=x});
c.i.forEach(function(it){
if(!it.x)return;
if(tc&&tc.i.some(function(y){return bgKey(y.n)===bgKey(it.n)}))return;
out.push({cid:c.id,cn:c.n,id:it.id,n:it.n})})});
return out}

/* addIds = ছাঁচে যোগ হবে যেগুলো (জিনিসের id); সফরের সব x চিহ্ন মোছে। {added, skipped} বা {err} */
function bgResolveNew(vid,addIds){
var trips=bgLoadTrips(),t=bgTripFind(trips,vid);
if(!t)return{err:"সফরটি পাওয়া যায়নি"};
var want={};(addIds||[]).forEach(function(id){want[id]=1});
var add=bgPropose(t).filter(function(p){return want[p.id]}),added=0,skipped=0;
if(add.length){
var all=bgLoad(),tpl=bgTripFind(all,t.f);
if(!tpl)return{err:"মূল ছাঁচটি আর নেই"};
var used={};tpl.g.forEach(function(c){used[c.id]=1;c.i.forEach(function(i){used[i.id]=1})});
add.forEach(function(p){
var tc=null;tpl.g.forEach(function(x){if(bgKey(x.n)===bgKey(p.cn))tc=x});
if(bgCount(tpl).items>=BG_ITEMS){skipped++;return}
if(!tc){
if(tpl.g.length>=BG_CATS){skipped++;return}
var cid=used[p.cid]?bgNewId("bc_"):p.cid;used[cid]=1;
tc={id:cid,n:p.cn,i:[]};tpl.g.push(tc)}
if(tc.i.some(function(y){return bgKey(y.n)===bgKey(p.n)})){skipped++;return}
var iid=used[p.id]?bgNewId("bi_"):p.id;used[iid]=1;
tc.i.push({id:iid,n:p.n});added++});
if(added){tpl.u=Date.now();if(!bgSave(all))return{err:"ছাঁচ সংরক্ষণ করা যায়নি"}}}
t.g.forEach(function(c){c.i.forEach(function(i){delete i.x})});
t.u=Date.now();
return bgSaveTrips(trips)?{added:added,skipped:skipped}:{err:"সংরক্ষণ করা যায়নি"}}

function bgAddNewCard(t){
var card=bgEl("div","card bg-new");
card.appendChild(bgEl("h2",null,"সফরে নতুন জিনিস"));
var sel=document.createElement("select");sel.id="bgNC";
t.g.forEach(function(c){var o=document.createElement("option");o.value=c.id;o.textContent=c.n;sel.appendChild(o)});
var l=bgEl("label",null,"বিভাগ");l.setAttribute("for","bgNC");
var f=bgEl("div","zk-f");f.appendChild(l);f.appendChild(sel);card.appendChild(f);
card.appendChild(bgAddRow("জিনিসের নাম","যোগ",BG_ITEM,function(v){
var r=bgTripAddItem(t.id,sel.value,v);
if(r.err){toast(r.err);return}
bgBuild()},"bgNI"));
card.appendChild(bgEl("small",null,"সফর শেষে এগুলো মূল ছাঁচে যোগ করবেন কি না জিজ্ঞেস করা হবে।"));
return card}

function bgPaintPropose(R,t){
var list=bgPropose(t);if(!list.length)return;
var tpl=bgGet(t.f),sel={};list.forEach(function(p){sel[p.id]=1});
var card=bgEl("div","card bg-prop");
card.appendChild(bgEl("h2",null,"ছাঁচেও যোগ করবেন?"));
card.appendChild(bgEl("small",null,"এই সফরে যোগ করা নতুন জিনিসগুলো ছাঁচ \""+tpl.n+"\"-এও যোগ করলে পরের সফরে আপনা-আপনি থাকবে।"));
list.forEach(function(p){
var r=bgEl("button","hrow bg-tick on","");r.type="button";
r.setAttribute("role","checkbox");r.setAttribute("aria-checked","true");
r.appendChild(bgEl("i","bg-box",""));r.appendChild(bgEl("span",null,p.cn+" › "+p.n));
r.onclick=function(){sel[p.id]=!sel[p.id];r.classList.toggle("on",!!sel[p.id]);r.setAttribute("aria-checked",sel[p.id]?"true":"false")};
card.appendChild(r)});
var acts=bgEl("div","acts"),no=bgEl("button","ghost","না, থাক"),yes=bgEl("button","primary","ছাঁচে যোগ করুন");
no.type=yes.type="button";
no.onclick=function(){var r=bgResolveNew(t.id,[]);if(r.err){toast(r.err);return}bgBuild()};
yes.onclick=function(){
var ids=Object.keys(sel).filter(function(k){return sel[k]});
var r=bgResolveNew(t.id,ids);if(r.err){toast(r.err);return}
toast(bgBn(r.added)+"টি জিনিস ছাঁচে যোগ হয়েছে"+(r.skipped?" ("+bgBn(r.skipped)+"টি বাদ, সীমা বা একই নাম)":""));bgBuild()};
acts.appendChild(no);acts.appendChild(yes);card.appendChild(acts);
R.appendChild(card)}

/* ───── ধাপ ৫.৯.২: হোমের কার্ড ─────
   bgHomeCard() হোমের ছোট কার্ড (home.js ডাকে, "হোম সাজান"-এর "সফরের ব্যাগ" দিয়ে চালু/বন্ধ); চাপলে #bag পাতা খোলে। চলমান (শেষ না হওয়া) সফর না থাকলে null, তখন হোমে কিছুই আসে না (সফর সবসময় থাকে না, তাই ফাঁকা কার্ড দেখানো হয় না)।
   কোন সফর: তারিখ আজ বা পরে এমন সফরের মধ্যে সবচেয়ে কাছেরটি; না থাকলে (সব তারিখ পেরিয়ে গেছে বা তারিখহীন) সবচেয়ে নতুন শুরু করাটি। কার্ডে: ডানে "কাল"/"৩ দিন পরে"/"আজ"/"তারিখ পেরিয়েছে", মাঝে সফরের নাম, প্যাকের বার, নিচে "ব্যাগ ১৮/২৪ প্যাক" (সব হলে "ব্যাগ প্রস্তুত ✓") ও আরও সফর থাকলে তার সংখ্যা।
   bgHomeInfo(সফরের তালিকা, আজ): বিশুদ্ধ হিসাব, ফেরত {k, n, s, pr (০-১০০)} বা null।
   bgHomeUpd(): কার্ড হোমে থাকলে বদলে নেয়, কার্ড আর না থাকার কথা হলে (শেষ হয়ে গেছে) সরিয়ে দেয় (bgBuild-এর শেষে ডাকা হয়, তাই টিক দিলে বা সফর শেষ করলে হোম হালনাগাদ থাকে)। */
function bgDaysTo(d,today){
var a=d.split("-"),b=today.split("-");
return Math.round((new Date(+a[0],+a[1]-1,+a[2])-new Date(+b[0],+b[1]-1,+b[2]))/86400000)}
function bgHomeInfo(trips,today){
var act=trips.filter(function(t){return!t.z});
if(!act.length)return null;
var up=act.filter(function(t){return t.d&&t.d>=today}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:b.c-a.c});
var t=up.length?up[0]:act.slice().sort(function(a,b){return b.c-a.c})[0];
var c=bgTripCount(t),r={k:"",n:t.n,s:"",pr:c.total?Math.round(Math.min(c.done,c.total)*100/c.total):0};
if(t.d){var n=bgDaysTo(t.d,today);r.k=n<0?"তারিখ পেরিয়েছে":n===0?"আজ":n===1?"কাল":bgBn(n)+" দিন পরে"}
var s=[];
s.push(!c.total?"ব্যাগে জিনিস নেই":bgTripAll(t)?"ব্যাগ প্রস্তুত ✓":"ব্যাগ "+bgBn(c.done)+"/"+bgBn(c.total)+" প্যাক");
if(act.length>1)s.push("আরও "+bgBn(act.length-1)+"টি সফর");
r.s=s.join(" · ");return r}
function bgHomeCard(){
var i=bgHomeInfo(bgLoadTrips(),bgToday());if(!i)return null;
var a=bgEl("a","card hm hm-bg"),t=bgEl("div","hm-top"),k=bgEl("small",null,i.k);
a.href="#bag";a.id="hmBg";
t.appendChild(bgEl("b",null,"সফরের ব্যাগ"));k.id="hmBgK";t.appendChild(k);a.appendChild(t);
var n=bgEl("div","hm-bg-n",i.n);n.id="hmBgN";a.appendChild(n);
var bar=bgEl("div","bar"),f=bgEl("i");f.style.width=i.pr+"%";bar.appendChild(f);a.appendChild(bar);
var s=bgEl("small","hm-bg-s",i.s);s.id="hmBgS";a.appendChild(s);
return a}
function bgHomeUpd(){
var old=document.getElementById("hmBg");if(!old||!old.parentNode)return;
var n=bgHomeCard();
if(n)old.parentNode.replaceChild(n,old);else old.parentNode.removeChild(old)}

/* ───── ধাপ ৫.৯.৩: ব্যাকআপ (account.js ডাকে, বইয়ের kbBackup-এর মতো) ─────
   ব্যাকআপ ফাইলের "bag" অংশ: {t: ছাঁচ, v: সফর, r: রিমাইন্ডারের সেটিং}।
     t শুধু তখনই যায় যখন ছাঁচগুলো আসল ডিফল্ট থেকে আলাদা (বদলানো, মোছা বা নতুন); অপরিবর্তিত ডিফল্টে ফাইল ভারী করার দরকার নেই। t:[] মানে "সব ছাঁচ মোছা", সেটিও যায়। ফোনে চাবিটি এখনো তৈরি না হয়ে থাকলে (সফরের ব্যাগ কখনো খোলেনি) কিছুই যায় না।
     v সফর (টিকসহ), থাকলে। r শুধু ডিফল্ট (চালু, রাত ৮:০০) না হলে। "পাঠানো হয়েছে" চিহ্ন (amarKajBagRmFired) যায় না।
   bgBackup(): ফাইলে যাওয়ার তথ্য (ফোনের তথ্য ছোঁয় না)। bgBackupClean(n): ফাইল থেকে আসা তথ্য ছেঁকে নেওয়া (ছাঁচ ও সফর আগের মতোই যাচাই হয়); কিছু না থাকলে null।
   bgSnap()/bgUnsnap(s): ফেরানোর আগের অবস্থা হুবহু রাখা ও "ফিরিয়ে নিন"-এ ফেরানো (ছাঁচ-সফরের চাবি ও রিমাইন্ডারের চাবি)।
   bgRestore(n, mode): ফল = কয়টি জিনিস বদলাল (০ হলে কিছু লেখা হয় না)।
     "merge": ছাঁচ ও সফর দুটিতেই এখন নেই এমন id যোগ হয়; দুই জায়গাতেই থাকলে যেটি নতুন (u বড়) সেটি থাকে, সমান হলে এখনকারটি। ডিফল্ট ছাঁচের id নির্দিষ্ট (৫.৪), তাই নতুন ফোনে আগে থেকে বসে থাকা ডিফল্ট আর ফাইলের একই ডিফল্ট দুবার হয় না। রিমাইন্ডারের সেটিং বদলায় না।
     "replace": ফাইলে ছাঁচ (t) থাকলে এখনকার সব ছাঁচ সরে ফাইলেরগুলো বসে; সফর (v) থাকলে সব সফরও। রিমাইন্ডারের সেটিং ফাইলে থাকলে সেটিও (রোজার মতোই)। ফাইলে যে অংশ নেই সেটি যেমন আছে তেমনই থাকে। */
function bgBackup(){
var o={};
try{if(localStorage.getItem(BG_LS)===null)return o}catch(e){return o}
var t=bgLoad(),v=bgLoadTrips(),r=bgRmLoad();
if(JSON.stringify(t)!==JSON.stringify(bgDefaults()))o.t=t;
if(v.length)o.v=v;
if(!r.on||r.t!==BG_RM_DEF)o.r=r;
return o}
function bgBackupClean(n){
if(!n||typeof n!=="object"||Array.isArray(n))return null;
var o={},v=bgCleanTrips(n.v);
if(Array.isArray(n.t))o.t=bgCleanList(n.t);
if(v.length)o.v=v;
if(n.r&&typeof n.r==="object"&&!Array.isArray(n.r)){
var r={on:n.r.on===0?0:1,t:bgTimeOk(n.r.t)?n.r.t:BG_RM_DEF};
if(!r.on||r.t!==BG_RM_DEF)o.r=r}
return Object.keys(o).length?o:null}
function bgSnap(){
var s={};
[BG_LS,BG_RM_LS].forEach(function(k){try{s[k]=localStorage.getItem(k)}catch(e){s[k]=null}});
return s}
function bgUnsnap(s){
try{Object.keys(s).forEach(function(k){if(s[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,s[k])})}catch(e){if(typeof logErr==="function")logErr("সফরের ব্যাগ ফেরানো",e)}
bgSyncUI()}
function bgSyncUI(){
try{bgBuild()}catch(e){if(typeof logErr==="function")logErr("সফরের ব্যাগের পাতা আঁকা",e)}
try{if(typeof homeDraw==="function")homeDraw()}catch(e){}}
/* id ধরে মেলানো: এখনকার তালিকা cur, ফাইলের তালিকা inc; ফল = {list, ch (কয়টি যোগ বা বদল)} */
function bgMergeById(cur,inc){
var ix={},ch=0,out=cur.slice();
out.forEach(function(x,i){ix[x.id]=i});
inc.forEach(function(x){
if(ix[x.id]===undefined){out.push(x);ix[x.id]=out.length-1;ch++}
else if((x.u||0)>(out[ix[x.id]].u||0)){out[ix[x.id]]=x;ch++}});
return{list:out,ch:ch}}
function bgRestore(n,mode){
if(!n)return 0;var ch=0;
try{
if(n.t){
var tl,tc;
if(mode==="replace"){tl=n.t;tc=Math.max(1,n.t.length)}
else{var m=bgMergeById(bgLoad(),n.t);tl=m.list;tc=m.ch}
if(tc){if(bgSave(tl))ch+=tc}}
if(n.v){
var vl,vc;
if(mode==="replace"){vl=n.v;vc=n.v.length}
else{var mv=bgMergeById(bgLoadTrips(),n.v);vl=mv.list;vc=mv.ch}
if(vc){if(bgSaveTrips(vl))ch+=vc}}
if(n.r&&mode==="replace"&&bgRmSave(n.r))ch++
}catch(e){if(typeof logErr==="function")logErr("সফরের ব্যাগ ফেরানো",e);ch=0}
bgSyncUI();return ch}
