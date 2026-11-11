/* আমার কাজ · khatm.js — কুরআন খতম পরিকল্পনা
   ধাপ ৩.১: গণনার একক। পরের ধাপে এখানেই পরিকল্পনার ডেটা (৩.২), আজকের লক্ষ্য (৩.৩), ফর্ম ও #khatm পাতা যোগ হবে।

   দুটি একক:
     para  পারা। কুরআনে সবসময় ৩০ পারা, ছাপাভেদে বদলায় না, তাই এটা স্থির (KH_PARA)।
     page  পৃষ্ঠা। মোট পৃষ্ঠা ছাপাভেদে আলাদা (কারও ৬০৪, কারও ৫০০-র কাছাকাছি বা ৮০০-র বেশি), তাই এটা সেটিংয়ে:
           ব্যবহারকারী নিজের কুরআনের মোট পৃষ্ঠা বসাবেন। না বসালে শুরুর মান KH_PAGES_DEF।
   শুরুর মান ৬০৪ শুধু একটি প্রচলিত ছাপের পরামর্শ, কোনো নিয়ম নয়। নিজের কুরআনের শেষ পৃষ্ঠার নম্বর দেখে একবার মিলিয়ে নেবেন।

   সেটিং থাকে localStorage-এর চাবি amarKajKhatmCfg-এ: {"pages": মোট পৃষ্ঠা}
   (পরের ধাপে একই বস্তুতে অন্য সেটিং আসতে পারে, তাই বস্তু। পড়ার সময় অচেনা ঘর বাদ পড়ে না, লেখার সময়ও থাকে।) */

var KH_UNITS=[
{id:"para",bn:"পারা",total:30},
{id:"page",bn:"পৃষ্ঠা",total:0} /* total ০ মানে সেটিং থেকে আসবে, khTotal দেখুন */
];
var KH_PARA=30,KH_PAGES_DEF=604,KH_PAGES_MIN=30,KH_PAGES_MAX=2000,KH_CFG_LS="amarKajKhatmCfg";

/* একক বৈধ কিনা, আর তার বাংলা নাম */
function khUnitOk(u){return KH_UNITS.some(function(x){return x.id===u})}
function khUnitName(u){var r="";KH_UNITS.forEach(function(x){if(x.id===u)r=x.bn});return r}

/* মোট পৃষ্ঠা যাচাই: KH_PAGES_MIN..KH_PAGES_MAX পূর্ণসংখ্যা, নইলে 0 (মানে অবৈধ)। দশমিক হলে নিচের পূর্ণসংখ্যা */
function khPagesOk(n){n=Math.floor(+n);return n>=KH_PAGES_MIN&&n<=KH_PAGES_MAX?n:0}

/* সেটিং পড়া (পড়ার সময় ফাইলে কিছু লেখা হয় না) */
function khCfgLoad(){
try{var o=JSON.parse(localStorage.getItem(KH_CFG_LS)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}
catch(e){return{}}}

/* এখনকার মোট পৃষ্ঠা: সেটিংয়ের মান বৈধ হলে সেটি, নইলে KH_PAGES_DEF */
function khPages(){return khPagesOk(khCfgLoad().pages)||KH_PAGES_DEF}

/* মোট পৃষ্ঠা বসানো। বৈধ হলে নতুন মান ফেরত দেয়; অবৈধ বা সংরক্ষণ ব্যর্থ হলে null (কিছু বদলায় না) */
function khPagesSet(n){
n=khPagesOk(n);if(!n)return null;
var c=khCfgLoad();
if(c.pages===n)return n;
c.pages=n;
try{localStorage.setItem(KH_CFG_LS,JSON.stringify(c));return n}
catch(e){if(typeof logErr==="function")logErr("খতমের সেটিং সংরক্ষণ",e);return null}}

/* একটি এককে পুরো কুরআনের মোট: পারা হলে ৩০, পৃষ্ঠা হলে সেটিংয়ের মান; অচেনা একক হলে 0 */
function khTotal(u){return u==="para"?KH_PARA:u==="page"?khPages():0}

/* একক থেকে এককে রূপান্তর (আনুমানিক, দশমিকসহ): যেমন ১ পারা = মোট পৃষ্ঠা ÷ ৩০ পৃষ্ঠা।
   একক অচেনা বা n সংখ্যা না হলে null। দেখানোর সময় পূর্ণসংখ্যায় আনা পরের ধাপের কাজ */
function khConv(n,from,to){
n=+n;
if(!isFinite(n)||!khUnitOk(from)||!khUnitOk(to))return null;
if(from===to)return n;
return n/khTotal(from)*khTotal(to)}
