/* আমার কাজ · books.js — বই পড়ার তালিকা
   ধাপ ৪.১: বইয়ের ডেটার গঠন (একটি বই = একটি রো)। পরের ধাপে এখানেই যোগের ফর্ম, তালিকা, পৃষ্ঠা-হিসাব, অগ্রগতি, বছরের লক্ষ্য আর খোঁজা আসবে।
   নির্ভর করে: core.js (ymd), daysync.js (dsDayOk, dsKeyOk, dsLs, dsCut)। তাই index.html-এ এই ফাইল daysync.js-এর পরে বসবে (৪.৯-এ)।
   এই ধাপে শুধু ডেটার গঠন, যাচাই, পড়া ও সংরক্ষণ। পাতা, ফর্ম বা সিঙ্ক এখনো নেই, তাই ফাইলটি index.html ও sw.js-এ জোড়া হয়নি। */

/* ───── ধাপ ৪.১: ডেটার গঠন ─────
   ফোনের localStorage-এর চাবি amarKajBooks: {"b":[বই, বই, ...]}
   বই = একটি বস্তু, পুরোটা একটি রো (বইয়ের নিজের পড়ার দিনলিপিসহ), যাতে পরে একটি বই সার্ভারে একটি রো হয়ে যেতে পারে:
     id  "bk_" দিয়ে শুরু, একবার বানালে আর বদলায় না (ব্যাকআপ ও সিঙ্কে এই নামেই চেনা যায়)         [আবশ্যক]
     n   বইয়ের নাম, সর্বোচ্চ KB_TITLE অক্ষর                                                        [আবশ্যক, শুধু এটিই]
     a   লেখক (ঐচ্ছিক)               t   মোট পৃষ্ঠা, ১..KB_PAGES_MAX (ঐচ্ছিক; না জানলে নেই)
     w   কোথায় আছে, যেমন "তাকে", "বন্ধুর কাছে", "ই-বুক" (ঐচ্ছিক)
     st  অবস্থা: "want" = পড়ব, "now" = পড়ছি, "done" = শেষ করেছি। না থাকলে বা ভুল হলে "want"
     s   শুরুর তারিখ (২০২৬-১১-১১, ঐচ্ছিক)    e   শেষের তারিখ, শুধু st="done" হলে থাকে (s থাকলে s-এর আগে হবে না)
     r   রেটিং ১..৫ (ঐচ্ছিক, নেই মানে রেটিং দেওয়া হয়নি)    c   ছোট নোট, সর্বোচ্চ KB_NOTE অক্ষর (ঐচ্ছিক)
     p   এ পর্যন্ত কত পৃষ্ঠা পড়া হয়েছে (০ হলে থাকে না; t জানা থাকলে t-এর বেশি হবে না)
     l   পড়ার দিনলিপি: {"২০২৬-১১-১১": ২০, ...} দিন → সেদিন কত পৃষ্ঠা (১..KB_PAGES_MAX)। গতি ও আনুমানিক শেষের তারিখ (৪.৫) এখান থেকে বেরোবে।
         KB_LOG_DAYS দিনের পুরোনো দিনলিপি সংরক্ষণের সময় ঝরে যায়। p আর l আলাদা: p সরাসরি ঠিক করা যায়, তাতে l বদলায় না।
     u   শেষ বদলানোর সময় (মিলিসেকেন্ড)। না থাকলে ১ (মানে "পুরোনো")। ৪.১-এ শুধু রাখা হয়; সিঙ্কের সময় দুই ডিভাইসে কোন বইটি নতুন তা বোঝার জন্য।
   একটি তথ্যও অবৈধ হলে শুধু সেই ঘরটি বাদ যায়, বই বাদ যায় না। বই বাদ যায় কেবল নাম না থাকলে, id ভুল বা আগের কোনো বইয়ের একই id হলে, অথবা KB_MAX-এর বেশি হলে।
   তালিকার ক্রম = যোগের ক্রম (নতুন বই শেষে)। দেখানোর ক্রম ৪.৩-এ ঠিক হবে।
   বছরের লক্ষ্য (৪.৭) এই বস্তুর "y" ঘরে আসবে; এখন নেই। kbSave পুরো বস্তুটি নতুন করে লেখে, তাই ৪.৭-এ "y" যোগ হলে kbClean-এ তা রাখার কোডও যোগ করতে হবে।
   সতর্কতা: নিজের ইচ্ছায় ফাইল সম্পাদনা করলে "b"-র বাইরের কিছু রাখা হবে না, পরের সংরক্ষণে মুছে যাবে। */
var KB_LS="amarKajBooks",KB_MAX=500,KB_TITLE=120,KB_AUTHOR=80,KB_WHERE=60,KB_NOTE=500,KB_PAGES_MAX=20000,KB_LOG_DAYS=800;
var KB_STATES=["want","now","done"];

/* ছোট যাচাই-সহায়ক */
function kbStr(v,max){
if(typeof v!=="string")return "";
/* নিয়ন্ত্রণ-অক্ষর (লাইন বদল সহ) ফাঁকায়, তারপর মাথা-লেজের ফাঁকা বাদ; নোটে অনুচ্ছেদ থাকে না, ছোট নোটই যথেষ্ট */
v=v.replace(/[\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim();
return v.length>max?v.slice(0,max).trim():v}
function kbPages(v,max){v=Math.floor(+v);return v>=1?Math.min(v,max||KB_PAGES_MAX):0}
function kbReal(d){if(!dsDayOk(d))return false;var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]))===d} /* ২০২৬-০২-৩১ এর মতো অবাস্তব তারিখ বাদ */
function kbIdOk(id){return typeof id==="string"&&id.indexOf("bk_")===0&&id.length>3&&dsKeyOk(id)}
function kbStateOk(s){return KB_STATES.indexOf(s)>=0}
/* নতুন বইয়ের id (৪.২-এ যোগের সময় ডাকা হবে)। "bk_" + সময় + এলোমেলো অক্ষর, সর্বোচ্চ ২৪ অক্ষরের মধ্যে */
function kbNewId(){return "bk_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}

/* একটি বইকে বৈধ গঠনে আনা। ফেরত দেয় নতুন পরিষ্কার বস্তু (ইনপুট বদলায় না), নাম বা id ভুল হলে null।
   cut দিলে (তারিখ) তার আগের দিনলিপির দিন বাদ যায়। */
function kbCleanBook(o,cut){
if(!o||typeof o!=="object"||Array.isArray(o))return null;
var n=kbStr(o.n,KB_TITLE);
if(!n||!kbIdOk(o.id))return null;
var b={id:o.id,n:n},v;
if((v=kbStr(o.a,KB_AUTHOR)))b.a=v;
if((v=kbPages(o.t)))b.t=v;
if((v=kbStr(o.w,KB_WHERE)))b.w=v;
b.st=kbStateOk(o.st)?o.st:"want";
if(typeof o.s==="string"&&kbReal(o.s))b.s=o.s;
/* শেষের তারিখ শুধু "শেষ করেছি" বইয়ে, আর শুরুর আগে নয় */
if(b.st==="done"&&typeof o.e==="string"&&kbReal(o.e)&&(!b.s||o.e>=b.s))b.e=o.e;
v=Math.floor(+o.r);if(v>=1&&v<=5)b.r=v;
if((v=kbStr(o.c,KB_NOTE)))b.c=v;
if((v=kbPages(o.p))){if(b.t&&v>b.t)v=b.t;b.p=v}
if(o.l&&typeof o.l==="object"&&!Array.isArray(o.l)){
var l={},any=false;
Object.keys(o.l).forEach(function(d){
if(!kbReal(d)||(cut&&d<cut))return;
var x=kbPages(o.l[d]);if(x){l[d]=x;any=true}});
if(any)b.l=l}
v=Math.floor(+o.u);b.u=v>=1&&isFinite(v)?v:1;
return b}

/* বইয়ের তালিকা (বস্তু বা অ্যারে) থেকে বৈধ "b" অ্যারে: খারাপ বই বাদ, একই id দ্বিতীয়বার এলে বাদ, KB_MAX-এর বেশি বাদ */
function kbCleanList(a,cut){
var r=[],seen={};
if(!Array.isArray(a))return r;
for(var i=0;i<a.length&&r.length<KB_MAX;i++){
var b=kbCleanBook(a[i],cut);
if(!b||seen[b.id])continue;
seen[b.id]=1;r.push(b)}
return r}

/* ফোনের সব বই, যাচাই করে (পড়ার সময় ফাইলে কিছু লেখা হয় না)। কিছু না থাকলে খালি অ্যারে */
function kbLoad(){
var o=dsLs(KB_LS);
return kbCleanList(o.b,dsCut(KB_LOG_DAYS))}

/* সব বই সংরক্ষণ (পুরোনো দিনলিপির দিন বাদ দিয়ে)। সফল হলে true। */
function kbSave(list){
try{localStorage.setItem(KB_LS,JSON.stringify({b:kbCleanList(list,dsCut(KB_LOG_DAYS))}));return true}
catch(e){if(typeof logErr==="function")logErr("বই সংরক্ষণ",e);return false}}

/* একটি বই id দিয়ে (কপি), না পেলে null */
function kbGet(id){
var a=kbLoad();
for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];
return null}
