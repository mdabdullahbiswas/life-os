/* আমার কাজ · zikr.js — জিকির ও তাসবিহ (দিনের হিসাব)
   ধাপ ১.১: ডিফল্ট জিকিরের তালিকা। পরের ধাপে এখানেই ডেটা, হিসাব আর #zikr পাতা যোগ হবে।
   id: ডেটার চাবি (A-Z a-z 0-9 _, ২৪ অক্ষরের মধ্যে), একবার দিলে আর বদলানো হবে না, কারণ সিঙ্কে ও ব্যাকআপে এই নামেই সংখ্যা জমে।
       নিজের যোগ করা জিকিরের id হবে "c_" দিয়ে শুরু (১.৭), তাই এই তালিকার কোনো id "c_" দিয়ে শুরু করবেন না।
   bn: পাতায় দেখানোর নাম (ব্যবহারকারী পরে বদলাতে পারবেন), ar: আরবি, goal: দৈনিক লক্ষ্যের শুরুর মান (সেটিংয়ে বদলানো যাবে)।
   লক্ষ্য ৩৩ ও ১০০ শুধু শুরুর পরামর্শ, কোনো বাধ্যবাধকতা নয়। আরবি লেখা আপনার নির্ভরযোগ্য বই থেকে একবার মিলিয়ে নেবেন। */
var ZK_DEF=[
{id:"subhanallah",bn:"সুবহানাল্লাহ",ar:"سُبْحَانَ اللَّهِ",goal:33},
{id:"alhamdulillah",bn:"আলহামদুলিল্লাহ",ar:"الْحَمْدُ لِلَّهِ",goal:33},
{id:"allahuakbar",bn:"আল্লাহু আকবার",ar:"اللَّهُ أَكْبَرُ",goal:33},
{id:"istighfar",bn:"ইস্তিগফার",ar:"أَسْتَغْفِرُ اللَّهَ",goal:100},
{id:"durud",bn:"দরুদ",ar:"اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",goal:100}
];

/* ───── ধাপ ১.২: ডেটার গঠন ─────
   ফোনের localStorage-এর চাবি amarKajZikr: {"২০২৬-১১-১১": {"subhanallah": 33, "durud": 100}, ...}
   দিন → জিকিরের id → সংখ্যা (পূর্ণসংখ্যা ১..ZK_MAX)। সংখ্যা ০ হলে চাবিটাই থাকে না, খালি দিনও থাকে না।
   ZK_DAYS দিনের পুরোনো তথ্য সংরক্ষণের সময় মুছে যায়। সিঙ্কও একই সীমা মানে (dsReg-এর days)। */
var ZK_LS="amarKajZikr",ZK_DAYS=400,ZK_MAX=1000000;
function zkCnt(v){v=Math.floor(+v);return v>=1?Math.min(v,ZK_MAX):0}
/* যেকোনো বস্তুকে বৈধ গঠনে আনা: খারাপ দিন, চাবি বা সংখ্যা বাদ; cut দিলে তার আগের দিনও বাদ */
function zkClean(o,cut){
var r={};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
Object.keys(o).forEach(function(d){
if(!dsDayOk(d)||(cut&&d<cut)||!o[d]||typeof o[d]!=="object"||Array.isArray(o[d]))return;
var day={};
Object.keys(o[d]).forEach(function(k){var n=zkCnt(o[d][k]);if(n&&dsKeyOk(k))day[k]=n});
if(Object.keys(day).length)r[d]=day});
return r}
/* ফোনের সব জিকির, যাচাই করে (পড়ার সময় ফাইলে কিছু লেখা হয় না) */
function zkLoad(){return zkClean(dsLs(ZK_LS))}
/* সব জিকির সংরক্ষণ (পুরোনো দিন বাদ দিয়ে)। সফল হলে true। লিখলেই সিঙ্ক নিজে থেকে ধরে নেয় */
function zkSave(o){
try{localStorage.setItem(ZK_LS,JSON.stringify(zkClean(o,dsCut(ZK_DAYS))));return true}
catch(e){if(typeof logErr==="function")logErr("জিকির সংরক্ষণ",e);return false}}
/* একটি দিনের জিকির: {id:সংখ্যা} (কপি) */
function zkDayOf(d){var x=zkLoad()[d]||{},r={};Object.keys(x).forEach(function(k){r[k]=x[k]});return r}

/* সব ডিভাইসে মেলানো: রো "__zk-দিন"। অন্য ডিভাইস থেকে কিছু এলে জিকিরের পাতা (zkDraw, ১.৫-এ আসবে) নতুন করে আঁকা হয় */
dsReg({id:"zk",name:"জিকির",ls:ZK_LS,num:true,max:ZK_MAX,days:ZK_DAYS,redraw:function(){if(typeof zkDraw==="function")zkDraw()}});
