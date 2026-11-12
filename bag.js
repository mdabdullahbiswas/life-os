/* আমার কাজ · bag.js — সফরের ব্যাগ
   ধাপ ৫.১: ছাঁচের ডেটার গঠন (নাম → বিভাগ → জিনিস)।
   নির্ভর করে: daysync.js (dsKeyOk, dsLs)। তাই index.html-এ এই ফাইল daysync.js-এর পরে বসবে (৫.৯-এ)। এই ধাপে ফাইলটি কোথাও জোড়া হয়নি, শুধু গঠন, যাচাই ও পড়া-লেখার ফাংশন আছে। */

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
   সফরের তালিকা (৫.২) এই বস্তুর "v" ঘরে আসবে। তার যাচাই ৫.২-এ লেখা হবে; ততদিন bgSave "v" যেমন আছে তেমনই রেখে দেয়, যেন ছাঁচ বদলালে সফর না মোছে।
   সতর্কতা: নিজের ইচ্ছায় ফাইল সম্পাদনা করলে "t" ও "v"-র বাইরের কিছু রাখা হবে না, পরের সংরক্ষণে মুছে যাবে। */
var BG_LS="amarKajBag",BG_MAX_T=30,BG_CATS=20,BG_ITEMS=300,BG_TPL=60,BG_CAT=40,BG_ITEM=80;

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
function bgCleanItem(o,seen,cnt){
if(!o||typeof o!=="object"||Array.isArray(o)||cnt.n>=BG_ITEMS)return null;
var n=bgStr(o.n,BG_ITEM);
if(!n||!bgIdOk(o.id,"bi_")||seen[o.id])return null;
seen[o.id]=1;cnt.n++;
return{id:o.id,n:n}}
function bgCleanCat(o,seen,cnt){
if(!o||typeof o!=="object"||Array.isArray(o))return null;
var n=bgStr(o.n,BG_CAT);
if(!n||!bgIdOk(o.id,"bc_")||seen[o.id])return null;
seen[o.id]=1;
var c={id:o.id,n:n,i:[]};
if(Array.isArray(o.i))for(var k=0;k<o.i.length;k++){var it=bgCleanItem(o.i[k],seen,cnt);if(it)c.i.push(it)}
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

/* সব ছাঁচ সংরক্ষণ। "v" (সফরের তালিকা, ৫.২) যেমন ছিল তেমনই থাকে। সফল হলে true */
function bgSave(list){
try{var o={t:bgCleanList(list)},v=dsLs(BG_LS).v;
if(Array.isArray(v)&&v.length)o.v=v;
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
