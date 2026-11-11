/* আমার কাজ · khatm.js — কুরআন খতম পরিকল্পনা
   ধাপ ৩.১: গণনার একক। ধাপ ৩.২: পরিকল্পনার ডেটা। ধাপ ৩.৩: আজকের লক্ষ্য। ধাপ ৩.৪: পরিকল্পনা বানানোর ফর্ম। ধাপ ৩.৫: আজকের পড়ার ঘর ও দ্রুত বোতাম। ধাপ ৩.৬: অগ্রগতির বার, বাকি দিন, আনুমানিক শেষের তারিখ। ধাপ ৩.৭: খতম সম্পন্ন, খতমের গণনা, আগের পরিকল্পনার ইতিহাস।
   নির্ভর করে: core.js (ymd), daysync.js (dsCut, dsDayOk, dsLs, dsReg), storage.js (সিঙ্কের জন্য)। তাই index.html-এ এই ফাইল daysync.js-এর পরে বসবে (৩.৮-এ)। */

/* ───── ধাপ ৩.১: গণনার একক ─────
   দুটি একক:
     para  পারা। কুরআনে সবসময় ৩০ পারা, ছাপাভেদে বদলায় না, তাই এটা স্থির (KH_PARA)।
     page  পৃষ্ঠা। মোট পৃষ্ঠা ছাপাভেদে আলাদা (কারও ৬০৪, কারও ৫০০-র কাছাকাছি বা ৮০০-র বেশি), তাই এটা সেটিংয়ে:
           ব্যবহারকারী নিজের কুরআনের মোট পৃষ্ঠা বসাবেন। না বসালে শুরুর মান KH_PAGES_DEF।
   শুরুর মান ৬০৪ শুধু একটি প্রচলিত ছাপের পরামর্শ, কোনো নিয়ম নয়। নিজের কুরআনের শেষ পৃষ্ঠার নম্বর দেখে একবার মিলিয়ে নেবেন। */
var KH_UNITS=[
{id:"para",bn:"পারা",total:30},
{id:"page",bn:"পৃষ্ঠা",total:0} /* total ০ মানে সেটিং থেকে আসবে, khTotal দেখুন */
];
var KH_PARA=30,KH_PAGES_DEF=604,KH_PAGES_MIN=30,KH_PAGES_MAX=2000;

function khUnitOk(u){return KH_UNITS.some(function(x){return x.id===u})}
function khUnitName(u){var r="";KH_UNITS.forEach(function(x){if(x.id===u)r=x.bn});return r}
/* মোট পৃষ্ঠা যাচাই: KH_PAGES_MIN..KH_PAGES_MAX পূর্ণসংখ্যা, নইলে 0 (মানে অবৈধ)। দশমিক হলে নিচের পূর্ণসংখ্যা */
function khPagesOk(n){n=Math.floor(+n);return n>=KH_PAGES_MIN&&n<=KH_PAGES_MAX?n:0}


/* ───── ধাপ ৩.২: পরিকল্পনার ডেটা ─────
   ফোনের localStorage-এ দুটি চাবি (জিকিরের amarKajZikr ও amarKajZikrCfg-এর মতোই):

   ১) amarKajKhatmCfg — পরিকল্পনা ও সেটিং, পুরোটা একটি ঘর:
        {"p": চলতি পরিকল্পনা বা null, "h": [আগের পরিকল্পনা...], "pages": মোট পৃষ্ঠা (বসানো থাকলে)}
      পরিকল্পনা = {id, s, d, u, t}
        id  "k_" দিয়ে শুরু, একবার বানালে বদলায় না (সংখ্যার চাবি হিসেবে সিঙ্কে ও ব্যাকআপে এই নামেই জমে)
        s   শুরুর তারিখ (২০২৬-১১-১১)       d  কত দিনে শেষ করবেন (১..KH_DAYS_MAX)
        u   একক "para" বা "page"            t   পুরো কুরআনের মোট এককের সংখ্যা, পরিকল্পনা বানানোর দিনের হিসাবে
      t আলাদা রাখার কারণ: পরে সেটিংয়ে মোট পৃষ্ঠা বদলালেও চলতি পরিকল্পনার লক্ষ্য ও অগ্রগতি যেন না নড়ে।
      h-এ জমা পরিকল্পনা: খতম হলে "ইতিহাসে তুলুন" চাপলে (৩.৭) পরিকল্পনাটি নতুন ঘর f (খতম সম্পূর্ণ হওয়ার দিন) সহ h-এর সামনে বসে, নতুনটা আগে; সর্বোচ্চ KH_HIST_MAX।
      n = এ পর্যন্ত মোট কতবার খতম (সর্বোচ্চ ৯৯৯৯)। ইতিহাস KH_HIST_MAX-এর বেশি হলে পুরোনোগুলো ঝরে যায়, কিন্তু n কমে না। তাই গণনা আলাদা রাখা।

   ২) amarKajKhatm — দিনে কত পড়া হয়েছে: {"২০২৬-১১-১১": {"k_abc12": ৫}, ...}
      দিন → পরিকল্পনার id → সেই দিনের পড়া (পূর্ণসংখ্যা ১..পরিকল্পনার t)। ০ হলে চাবিটাই থাকে না, খালি দিনও না।
      পড়া পরিকল্পনার id-র নিচে রাখার কারণ: একক আলাদা (পারা/পৃষ্ঠা) হলে সংখ্যার মানে আলাদা, আর আগের পরিকল্পনার পড়া নতুনটার সঙ্গে মিশে যাবে না।
      KH_LOG_DAYS দিনের পুরোনো পড়া সংরক্ষণের সময় মুছে যায়; সিঙ্কও একই সীমা মানে।

   দুটোই সব ডিভাইসে মেলে (dsReg): দিনের রো "__kh-দিন", সেটিংয়ের রো "__khs"। সেটিংয়ের ঘর পুরোটা একটি, যে ডিভাইসে নতুন বদলানো সেটি জেতে। */
var KH_LS="amarKajKhatm",KH_CFG_LS="amarKajKhatmCfg",KH_DAYS_MAX=365,KH_SPAN=400,KH_HIST_MAX=50,KH_LOG_DAYS=800,KH_MAX=KH_PAGES_MAX;

/* তারিখের ছোট সহায়ক (zikr.js-এ না ঢুকে এখানেই, যাতে এই ফাইল আলাদা থাকে) */
function khToday(){return ymd(new Date())}
function khReal(d){if(!dsDayOk(d))return false;var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]))===d} /* ২০২৬-০২-৩১ এর মতো অবাস্তব তারিখ বাদ */
function khAddDays(d,n){var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]+n))}
function khIdOk(id){return typeof id==="string"&&/^k_[A-Za-z0-9]{1,20}$/.test(id)}
function khDaysOk(n){n=Math.floor(+n);return n>=1&&n<=KH_DAYS_MAX?n:0}

/* একটি পরিকল্পনা যাচাই: ঠিক থাকলে পরিষ্কার কপি, নইলে null */
function khPlanClean(x){
if(!x||typeof x!=="object"||Array.isArray(x)||!khIdOk(x.id)||!khReal(x.s)||!khUnitOk(x.u))return null;
var d=khDaysOk(x.d),t=x.u==="para"?KH_PARA:khPagesOk(x.t);
if(!d||!t)return null;
var r={id:x.id,s:x.s,d:d,u:x.u,t:t};
if(typeof x.f==="string"&&khReal(x.f)&&x.f>=x.s)r.f=x.f; /* খতম সম্পূর্ণ হওয়ার দিন, শুধু ইতিহাসের পরিকল্পনায় */
return r}
/* সেটিংয়ের পুরো ঘর যাচাই: খারাপ পরিকল্পনা বাদ, একই id দুবার থাকলে একটি, ইতিহাস KH_HIST_MAX-এর মধ্যে */
function khCfgClean(o){
var r={p:null,h:[]};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
r.p=khPlanClean(o.p);
var seen={};if(r.p)seen[r.p.id]=1;
if(Array.isArray(o.h))o.h.forEach(function(x){
var q=khPlanClean(x);if(!q||seen[q.id]||r.h.length>=KH_HIST_MAX)return;
seen[q.id]=1;r.h.push(q)});
var n=khPagesOk(o.pages);if(n)r.pages=n;
var k=Math.floor(+o.n);if(k>=1)r.n=Math.min(k,9999);
return r}
/* পড়ার সময় ফাইলে কিছু লেখা হয় না। লিখলেই সিঙ্ক নিজে থেকে ধরে নেয়। সংরক্ষণ সফল হলে true */
function khCfgLoad(){try{return khCfgClean(JSON.parse(localStorage.getItem(KH_CFG_LS)||"{}"))}catch(e){return khCfgClean(null)}}
function khCfgSave(c){
try{localStorage.setItem(KH_CFG_LS,JSON.stringify(khCfgClean(c)));return true}
catch(e){if(typeof logErr==="function")logErr("খতমের সেটিং সংরক্ষণ",e);return false}}

/* পড়ার তথ্য যাচাই: খারাপ দিন, id বা সংখ্যা বাদ; cut দিলে তার আগের দিনও বাদ */
function khLogClean(o,cut){
var r={};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
Object.keys(o).forEach(function(d){
if(!khReal(d)||(cut&&d<cut)||!o[d]||typeof o[d]!=="object"||Array.isArray(o[d]))return;
var day={};
Object.keys(o[d]).forEach(function(k){var n=Math.floor(+o[d][k]);if(khIdOk(k)&&n>=1)day[k]=Math.min(n,KH_MAX)});
if(Object.keys(day).length)r[d]=day});
return r}
function khLogLoad(){return khLogClean(dsLs(KH_LS))}
function khLogSave(o){
try{localStorage.setItem(KH_LS,JSON.stringify(khLogClean(o,dsCut(KH_LOG_DAYS))));return true}
catch(e){if(typeof logErr==="function")logErr("খতমের পড়া সংরক্ষণ",e);return false}}

/* সব ডিভাইসে মেলানো। অন্য ডিভাইস থেকে কিছু এলে khDraw (পাতা আঁকা, ৩.৪–৩.৬-এ আসবে) থাকলে ডাকা হয় */
dsReg({id:"kh",name:"খতম",ls:KH_LS,num:true,max:KH_MAX,days:KH_LOG_DAYS,
cfg:{ls:KH_CFG_LS,clean:khCfgClean,def:khCfgClean(null)},
redraw:function(){if(typeof khDraw==="function")khDraw()}});

/* ───── মোট পৃষ্ঠার সেটিং (৩.১) ───── */
/* এখনকার মোট পৃষ্ঠা: সেটিংয়ের মান বৈধ হলে সেটি, নইলে KH_PAGES_DEF */
function khPages(){return khCfgLoad().pages||KH_PAGES_DEF}
/* মোট পৃষ্ঠা বসানো। বৈধ হলে নতুন মান ফেরত দেয়; অবৈধ বা সংরক্ষণ ব্যর্থ হলে null (কিছু বদলায় না)।
   চলতি পরিকল্পনার t এতে বদলায় না */
function khPagesSet(n){
n=khPagesOk(n);if(!n)return null;
var c=khCfgLoad();
if(c.pages===n)return n;
c.pages=n;
return khCfgSave(c)?n:null}
/* একটি এককে পুরো কুরআনের মোট: পারা হলে ৩০, পৃষ্ঠা হলে সেটিংয়ের মান; অচেনা একক হলে 0 */
function khTotal(u){return u==="para"?KH_PARA:u==="page"?khPages():0}
/* একক থেকে এককে রূপান্তর (আনুমানিক, দশমিকসহ): যেমন ১ পারা = মোট পৃষ্ঠা ÷ ৩০ পৃষ্ঠা।
   একক অচেনা বা n সংখ্যা না হলে null। দেখানোর সময় পূর্ণসংখ্যায় আনা পরের ধাপের কাজ */
function khConv(n,from,to){
n=+n;
if(!isFinite(n)||!khUnitOk(from)||!khUnitOk(to))return null;
if(from===to)return n;
return n/khTotal(from)*khTotal(to)}

/* ───── পরিকল্পনা বানানো ও মোছা ─────
   khPlan()              চলতি পরিকল্পনা (কপি) বা null
   khEnd(p?)             শেষ তারিখ = শুরু + দিন − ১ (p না দিলে চলতি পরিকল্পনার), পরিকল্পনা না থাকলে ""
   khStart(শুরু, দিন, একক)  নতুন পরিকল্পনা বানিয়ে ফেরত দেয়। আগের চলতি পরিকল্পনা থাকলে, তারিখ অবাস্তব বা আজ থেকে ±KH_SPAN দিনের বাইরে হলে,
                         দিন ১..KH_DAYS_MAX-এর বাইরে বা একক অচেনা হলে null (কিছু বদলায় না)। t তখনকার মোট পৃষ্ঠা থেকে বসে।
                         আগেরটা না মুছে নতুন বানানো যায় না, যাতে ভুল চাপে পড়া হারিয়ে না যায়।
   khPlanClear()         চলতি পরিকল্পনা ও তার পড়া মুছে ফেলা (ইতিহাসে যায় না)। মোছা হলে true, পরিকল্পনা না থাকলে বা ব্যর্থ হলে false */
function khPlan(){return khCfgLoad().p}
function khEnd(p){p=p||khPlan();return p?khAddDays(p.s,p.d-1):""}
function khStart(s,d,u){
d=khDaysOk(d);
if(!d||!khUnitOk(u)||!khReal(s)||s<dsCut(KH_SPAN)||s>khAddDays(khToday(),KH_SPAN))return null;
var c=khCfgLoad();
if(c.p)return null;
var id;
do{id="k_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)}while(c.h.some(function(k){return k.id===id}));
c.p={id:id,s:s,d:d,u:u,t:khTotal(u)};
return khCfgSave(c)?khCfgLoad().p:null}
function khPlanClear(){
var c=khCfgLoad(),p=c.p;
if(!p)return false;
var all=khLogLoad();
Object.keys(all).forEach(function(d){delete all[d][p.id];if(!Object.keys(all[d]).length)delete all[d]});
c.p=null;
if(!khCfgSave(c))return false;
khLogSave(all); /* ব্যর্থ হলে শুধু অনাথ সংখ্যা থেকে যায়, কারও চোখে পড়ে না; KH_LOG_DAYS পরে নিজে মুছে যায় */
return true}

/* ───── দিনের পড়া ─────
   সব ফাংশনে id না দিলে চলতি পরিকল্পনার।
   khReadOf(দিন, id?)    ওই দিনের পড়া (০ = কিছু না)
   khReadSet(দিন, n)     চলতি পরিকল্পনার ওই দিনের পড়া সরাসরি n বসানো (n ≤ ০ হলে ওই দিনের পড়া মুছে যায়; n পরিকল্পনার t-র বেশি হলে t)।
   khReadAdd(দিন, n)     এখনকার পড়ায় n যোগ (ঋণাত্মক হলে বিয়োগ); ০-এর নিচে যাবে না
   দুটোই নতুন সংখ্যা ফেরত দেয় (০ হতে পারে)। চলতি পরিকল্পনা না থাকলে, দিন অবাস্তব, ভবিষ্যতের, পরিকল্পনা শুরুর আগের বা KH_LOG_DAYS-এর চেয়ে পুরোনো হলে,
   n সংখ্যা না হলে, বা সংরক্ষণ ব্যর্থ হলে null (কিছু বদলায় না)। সংখ্যা না বদলালে ফাইলে কিছু লেখা হয় না।
   khReadSum(id?)        ওই পরিকল্পনার মোট পড়া (সব দিন মিলিয়ে) */
function khReadOf(d,id){id=id||(khPlan()||{}).id;return id?(khLogLoad()[d]||{})[id]||0:0}
function khReadSet(d,n){
var p=khPlan();n=Math.floor(+n);
if(!p||!isFinite(n)||!khReal(d)||d<p.s||d>khToday()||d<dsCut(KH_LOG_DAYS))return null;
n=n<1?0:Math.min(n,p.t);
var all=khLogLoad(),cur=(all[d]||{})[p.id]||0;
if(n===cur)return cur;
if(n>0)(all[d]=all[d]||{})[p.id]=n;
else if(all[d]){delete all[d][p.id];if(!Object.keys(all[d]).length)delete all[d]}
return khLogSave(all)?n:null}
function khReadAdd(d,n){n=Math.floor(+n);if(!isFinite(n))return null;return khReadSet(d,khReadOf(d)+n)}
function khReadSum(id){
id=id||(khPlan()||{}).id;if(!id)return 0;
var all=khLogLoad(),t=0;
Object.keys(all).forEach(function(d){t+=all[d][id]||0});
return t}

/* ───── ধাপ ৩.৩: আজকের লক্ষ্য ─────
   সূত্র: আজকের লক্ষ্য = (মোট − আজকের আগে পর্যন্ত পড়া) ÷ (আজসহ বাকি দিন), উপরে পূর্ণসংখ্যায় (ceil)।
   "আজকের আগে পর্যন্ত" ধরার কারণ: আজ পড়তে থাকলে লক্ষ্যটা যেন নিচে নামতে না থাকে। দিনের শুরুতে যা ছিল, সারা দিন সেটাই থাকে,
   আর "আজ বাকি" কমে। কোনো দিন বাদ পড়লে সেই ঘাটতি পরের দিনের হিসাবে নিজে থেকে ভাগ হয়ে যায়।
   উপরে তোলার (ceil) ফলে শেষ দিনের আগেই খতম হয়ে যেতে পারে, কখনো পিছিয়ে পড়ে না; লক্ষ্য কখনো বাকি পড়ার বেশি হয় না।

   khDaysBetween(a, b)           দুই তারিখের ব্যবধান (b − a দিন)। b পরে হলে ধনাত্মক
   khGoalCalc(p, আগে, আজ, দিন)   বিশুদ্ধ হিসাব (ফাইল পড়ে না): p পরিকল্পনা, আগে = দিনের আগের মোট পড়া, আজ = ওই দিনের পড়া
   khGoal(দিন?)                  চলতি পরিকল্পনার জন্য ফাইল থেকে পড়া নিয়ে khGoalCalc। দিন না দিলে আজ। পরিকল্পনা না থাকলে বা দিন অবাস্তব হলে null

   ফেরত বস্তু: {state, goal, read, left, remaining, daysLeft, end}
     state      "wait"  পরিকল্পনা এখনো শুরু হয়নি (দিন < শুরু); goal = শুরুর দিনের লক্ষ্য, daysLeft = সব দিন
                "active" চলছে
                "late"  মেয়াদ পেরিয়ে গেছে, পড়া বাকি; goal = পুরো বাকিটা (daysLeft ০)
                "done"  খতম: দিনের শেষে মোট পড়া ≥ t
     goal       আজকের লক্ষ্য (এককে)
     read       আজ (ওই দিনে) এ পর্যন্ত পড়া
     left       আজ আর কত বাকি = max(০, goal − read)
     remaining  আজকের পড়াসহ ধরে সব মিলিয়ে খতমে আর কত বাকি (০ হলে খতম)
     daysLeft   আজসহ বাকি দিন (late হলে ০, wait হলে পুরো d)
     end        শেষ তারিখ */
function khDaysBetween(a,b){
var p=a.split("-"),q=b.split("-");
return Math.round((Date.UTC(+q[0],+q[1]-1,+q[2])-Date.UTC(+p[0],+p[1]-1,+p[2]))/86400000)}
function khGoalCalc(p,before,today,day){
var t=p.t,end=khEnd(p);
before=Math.max(0,Math.floor(+before)||0);today=Math.max(0,Math.floor(+today)||0);
var rem=Math.max(0,t-before),state,dl;
if(day<p.s){state="wait";dl=p.d}
else if(day>end){state="late";dl=0}
else{state="active";dl=khDaysBetween(day,end)+1}
var goal=rem<1?0:Math.min(rem,Math.ceil(rem/Math.max(dl,1)));
var remaining=Math.max(0,rem-today);
if(!remaining)state="done";
return{state:state,goal:goal,read:today,left:Math.max(0,goal-today),remaining:remaining,daysLeft:dl,end:end}}
function khGoal(day){
var p=khPlan();day=day||khToday();
if(!p||!khReal(day))return null;
var all=khLogLoad(),before=0;
Object.keys(all).forEach(function(d){if(d<day)before+=all[d][p.id]||0});
return khGoalCalc(p,before,(all[day]||{})[p.id]||0,day)}

/* ───── ধাপ ৩.৪: পরিকল্পনা বানানোর ফর্ম ─────
   #khRoot-এ (পাতার ঘর index.html-এ ৩.৮-এ বসবে) চলতি পরিকল্পনা না থাকলে এই ফর্ম আসে: শুরুর তারিখ, কত দিনে, একক (পারা/পৃষ্ঠা)।
   পৃষ্ঠা বাছলে "মোট পৃষ্ঠা" ঘরও আসে (৩.১-এর সেটিং এখানেই বসানো যায়)। নিচে সঙ্গে সঙ্গে দেখায় দিনে গড়ে কত আর শেষ তারিখ কবে।
   দিনের ঘরে "রমজান: ৩০ দিন" সহ দ্রুত বোতাম। পরিকল্পনা থাকলে ফর্মের জায়গায় ছোট একটি কার্ড (শুরু, শেষ, একক) ও "মুছে নতুন বানান" বোতাম আসে; কার্ডের ভেতরটা ৩.৫-৩.৬-এ ভরবে।
   khFormParse: ফর্মের লেখা যাচাই (DOM লাগে না), খারাপ হলে {err}, ঠিক হলে {s, d, u, pages}। বাকিটা DOM।
   khOpen: পাতা খুললে, khBuild: নতুন করে আঁকা, khDraw: অন্য ডিভাইস থেকে কিছু এলে (dsReg-এর redraw), লেখার মাঝখানে ঘর মুছে যায় না। */
var KH_QUICK_DAYS=[[30,"রমজান: ৩০ দিন"],[60,"৬০ দিন"],[90,"৯০ দিন"]];
function khEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function khBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
/* বাংলা ও আরবি অঙ্ক ইংরেজিতে আনা */
function khAscii(s){return String(s).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660})}
/* ঘরের লেখা থেকে পূর্ণসংখ্যা: ফাঁকা ও কমা বাদ, শুধু ১-৫ অঙ্ক; নইলে 0 */
function khNum(raw){var t=khAscii(raw).replace(/[\s,\u060C]/g,"");return/^\d{1,5}$/.test(t)?+t:0}
function khUnitPer(t,d){return t/d}
function khFormParse(s,daysRaw,u,pagesRaw){
if(!khUnitOk(u))return{err:"একক বাছুন"};
if(!khReal(s))return{err:"শুরুর তারিখ ঠিক নয়"};
if(s<dsCut(KH_SPAN)||s>khAddDays(khToday(),KH_SPAN))return{err:"শুরুর তারিখ আজ থেকে "+khBn(KH_SPAN)+" দিনের মধ্যে হতে হবে"};
var d=khNum(daysRaw);
if(!khDaysOk(d))return{err:"দিন ১ থেকে "+khBn(KH_DAYS_MAX)+"-এর মধ্যে লিখুন"};
var r={s:s,d:d,u:u};
if(u==="page"){var n=khPagesOk(khNum(pagesRaw));if(!n)return{err:"মোট পৃষ্ঠা "+khBn(KH_PAGES_MIN)+" থেকে "+khBn(KH_PAGES_MAX)+"-এর মধ্যে লিখুন"};r.pages=n}
return r}
/* ফর্মের নিচের হিসাব: দিনে গড়ে কত, শেষ তারিখ। হিসাব করা না গেলে "" */
function khPreview(s,daysRaw,u,pagesRaw){
var f=khFormParse(s,daysRaw,u,pagesRaw);if(f.err)return"";
var t=u==="para"?KH_PARA:f.pages,per=khUnitPer(t,f.d),nm=khUnitName(u);
return(per>1?"দিনে প্রায় "+khBn(Math.ceil(per))+" "+nm:per===1?"দিনে ১ "+nm:"প্রায় প্রতি "+khBn(Math.floor(f.d/t))+" দিনে ১ "+nm)+" · শেষ হবে "+khBn(khAddDays(s,f.d-1))}

function khField(lab,id,inp){var w=khEl("div","zk-f"),l=khEl("label",null,lab);l.setAttribute("for",id);inp.id=id;w.appendChild(l);w.appendChild(inp);return w}
function khPlanForm(){
var card=khEl("div","card kh-form"),unit="para";
card.appendChild(khEl("h2",null,"নতুন খতম পরিকল্পনা"));
var si=document.createElement("input");si.type="date";si.value=khToday();si.min=dsCut(KH_SPAN);si.max=khAddDays(khToday(),KH_SPAN);
card.appendChild(khField("শুরুর তারিখ","khS",si));
var di=document.createElement("input");di.type="text";di.inputMode="numeric";di.maxLength=5;di.autocomplete="off";di.placeholder="যেমন: ৩০";
card.appendChild(khField("কত দিনে শেষ করবেন","khD",di));
var quick=khEl("div","seg kh-quick");
KH_QUICK_DAYS.forEach(function(q){var b=khEl("button",null,q[1]);b.type="button";b.onclick=function(){di.value=khBn(q[0]);upd()};quick.appendChild(b)});
card.appendChild(quick);
card.appendChild(khEl("div","lbl","একক"));
var seg=khEl("div","seg kh-unit"),ub={};
KH_UNITS.forEach(function(x){var b=khEl("button",null,x.bn);b.type="button";b.setAttribute("aria-pressed",x.id===unit?"true":"false");ub[x.id]=b;
b.onclick=function(){unit=x.id;KH_UNITS.forEach(function(y){ub[y.id].setAttribute("aria-pressed",y.id===unit?"true":"false")});pw.hidden=unit!=="page";upd()};seg.appendChild(b)});
card.appendChild(seg);
var pi=document.createElement("input");pi.type="text";pi.inputMode="numeric";pi.maxLength=5;pi.autocomplete="off";pi.value=khBn(khPages());
var pw=khField("আপনার কুরআনের মোট পৃষ্ঠা","khP",pi);pw.hidden=true;card.appendChild(pw);
var pv=khEl("small","kh-pv","");card.appendChild(pv);
var acts=khEl("div","acts"),go=khEl("button","primary","শুরু করুন");go.type="button";acts.appendChild(go);card.appendChild(acts);
function upd(){pv.textContent=khPreview(si.value,di.value,unit,pi.value)}
[si,di,pi].forEach(function(i){i.oninput=upd;i.onchange=upd});
go.onclick=function(){
var f=khFormParse(si.value,di.value,unit,pi.value);
if(f.err){toast(f.err);return}
if(khPlan()){toast("আগে চলতি পরিকল্পনা মুছুন");khBuild();return}
if(f.pages&&khPagesSet(f.pages)===null){toast("মোট পৃষ্ঠা সংরক্ষণ করা যায়নি");return}
if(!khStart(f.s,f.d,f.u)){toast("পরিকল্পনা বানানো যায়নি");return}
toast("পরিকল্পনা শুরু হয়েছে");khBuild()};
upd();return card}

/* ───── ধাপ ৩.৫: আজকের পড়ার ঘর ও দ্রুত বোতাম ─────
   চলতি পরিকল্পনার কার্ডে: আজকের লক্ষ্য (৩.৩-এর khGoal), "আজ পড়েছি" সংখ্যার ঘর, আর দ্রুত বোতাম (পারায় +১ +২ +৩, পৃষ্ঠায় +১ +৫ +১০ +২০)।
   বোতামের সারিতে "বাকি লক্ষ্যটুকু" নামে একটি বোতামও আছে: চাপলে আজ আর যতটা বাকি ততটা যোগ হয় (লক্ষ্য পূর্ণ বা খতম হলে লুকায়)।
   ঘর ও বোতাম জিকিরের মতোই: ঘর ছাড়লে বা Enter চাপলে সংখ্যা বসে, না বদলালে কিছু লেখা হয় না, খালি ঘর = ০ (আজকের পড়া মুছে যায়)।
   মোট এককের (t) বেশি লিখলে t বসে ও জানানো হয়। শুধু আজকের দিনের পড়া এখানে, আগের দিন ঠিক করার সুবিধা এই ধাপে নেই।
   পরিকল্পনা এখনো শুরু না হলে (state "wait") ঘর ও বোতাম আসে না, শুধু শুরুর তারিখ ও শুরুর দিনের লক্ষ্য দেখায়।
   khPaintP: অন্য ডিভাইস থেকে পড়া এলে khDraw এটি চালায়; লেখার মাঝখানের ঘর ছোঁয়া হয় না। "wait" অবস্থা বদলালে (শুরুর দিন এসে গেলে) কার্ড নতুন করে আঁকা হয়।
   khReadParse: ঘরের লেখা যাচাই (DOM লাগে না): ফাঁকা = ০, ১-৫ অঙ্ক = সংখ্যা, নইলে -১।
   khGoalText: আজকের লক্ষ্যের লেখা (DOM লাগে না)। */
var KH_QUICK_READ={para:[1,2,3],page:[1,5,10,20]},khPaintP=null;
function khReadParse(raw){var t=khAscii(raw).replace(/[\s,\u060C]/g,"");if(t==="")return 0;return/^\d{1,5}$/.test(t)?+t:-1}
function khGoalText(g,p){
var nm=khUnitName(p.u),gt=khBn(g.goal)+" "+nm;
if(g.state==="wait")return"শুরু হবে "+khBn(p.s)+" · শুরুর দিনের লক্ষ্য "+gt;
if(g.state==="done")return"খতম সম্পন্ন ✓";
if(g.state==="late")return(g.read>=g.goal?"আজকের পড়া পূর্ণ ✓ · ":"মেয়াদ পেরিয়েছে · ")+"বাকি ছিল "+gt;
return g.read>=g.goal?"আজকের লক্ষ্য পূর্ণ ✓ ("+gt+")":"আজকের লক্ষ্য "+gt}

/* ───── ধাপ ৩.৭: খতম সম্পন্ন ও ইতিহাস ─────
   khDoneDay(p)    p-র পড়া জমতে জমতে যেদিন মোট t ছুঁয়েছে সেই দিন; ছোঁয়নি হলে ""
   khFinish()      চলতি পরিকল্পনা সত্যিই খতম (khGoal-এর state \"done\") হলে সেটি f সহ h-এর সামনে তোলে, n এক বাড়ে, চলতি পরিকল্পনা খালি হয়।
                   তখন নতুন পরিকল্পনা বানানো যায়। খতম না হলে বা সংরক্ষণ ব্যর্থ হলে false (কিছু বদলায় না)। পড়ার তথ্য মোছে না।
   khCount()       এ পর্যন্ত মোট কতবার খতম (n এবং ইতিহাসের খতম-সংখ্যার বড়টি) */
function khDoneDay(p){
var all=khLogLoad(),days=Object.keys(all).filter(function(d){return all[d][p.id]}).sort(),t=0;
for(var i=0;i<days.length;i++){t+=all[days[i]][p.id];if(t>=p.t)return days[i]}
return""}
function khCount(){var c=khCfgLoad();return Math.max(c.n||0,c.h.filter(function(q){return q.f}).length)}
function khFinish(){
var c=khCfgLoad(),p=c.p;
if(!p)return false;
var g=khGoal();if(!g||g.state!=="done")return false;
var f=khDoneDay(p);if(!f)return false;
c.h.unshift({id:p.id,s:p.s,d:p.d,u:p.u,t:p.t,f:f});
c.n=Math.max(c.n||0,c.h.filter(function(q){return q.f}).length-1)+1;
c.p=null;
return khCfgSave(c)}

/* ───── ধাপ ৩.৬: অগ্রগতি ও আনুমানিক শেষ ─────
   khProgCalc(p, মোট পড়া, আজ): বিশুদ্ধ হিসাব (ফাইল পড়ে না)।
     pct      অগ্রগতি, ০–১০০ (পূর্ণসংখ্যা; ১০০ শুধু সত্যিই খতম হলে, না হলে সর্বোচ্চ ৯৯)
     pace     গড় গতি = মোট পড়া ÷ (শুরু থেকে আজ পর্যন্ত দিন)। শুরুর আগে বা পড়া ০ হলে ০
     estDays  এই গতিতে আজের পর আর কত দিন লাগবে (উপরে পূর্ণসংখ্যা), হিসাব না হলে -১
     estEnd   আনুমানিক শেষ তারিখ = আজ + estDays; হিসাব না হলে ""
     diff     estEnd − পরিকল্পনার শেষ (দিনে)। ঋণাত্মক হলে এগিয়ে, ধনাত্মক হলে পিছিয়ে
   মন্তব্য: আজের পড়া গড়ে ধরা আছে, কিন্তু আজকের দিন অসম্পূর্ণ থাকতে পারে, তাই হিসাব সামান্য সাবধানি (একটু পরে দেখায়)।
   ৩৬৫০ দিনের বেশি লাগলে (গতি খুব কম) আনুমানিক শেষ দেখানো হয় না। */
var KH_EST_MAX=3650;
function khProgCalc(p,sum,today){
var t=p.t;sum=Math.max(0,Math.floor(+sum)||0);
var rem=Math.max(0,t-sum),pct=rem<1?100:Math.min(99,Math.floor(sum*100/t));
var r={pct:pct,pace:0,estDays:-1,estEnd:"",diff:0,sum:sum,rem:rem};
if(rem<1||today<p.s||sum<1)return r;
var el=khDaysBetween(p.s,today)+1;
r.pace=sum/el;
var n=Math.ceil(rem/r.pace);
if(!isFinite(n)||n>KH_EST_MAX)return r;
r.estDays=n;r.estEnd=khAddDays(today,n);
r.diff=khDaysBetween(khEnd(p),r.estEnd);
return r}
function khPaceText(pr,p){
var nm=khUnitName(p.u);
if(pr.rem<1)return"";
if(pr.pace<=0)return"পড়া শুরু হলে আনুমানিক শেষের তারিখ দেখা যাবে";
if(pr.estDays<0)return"এই গতিতে আনুমানিক শেষ বলা যাচ্ছে না";
var pc=Math.round(pr.pace*10)/10,
s="গড়ে দিনে "+khBn(pc)+" "+nm+" · আনুমানিক শেষ "+khBn(pr.estEnd);
if(pr.diff<0)s+=" ("+khBn(-pr.diff)+" দিন এগিয়ে)";
else if(pr.diff>0)s+=" ("+khBn(pr.diff)+" দিন পিছিয়ে)";
else s+=" (ঠিক সময়ে)";
return s}
function khLeftText(g,p){
if(g.state==="done")return"";
if(g.state==="wait")return"শুরু হতে "+khBn(khDaysBetween(khToday(),p.s))+" দিন বাকি · মোট "+khBn(p.d)+" দিন";
if(g.state==="late")return"মেয়াদ শেষ · পড়া বাকি "+khBn(g.remaining)+" "+khUnitName(p.u);
return"বাকি "+khBn(g.daysLeft)+" দিন (আজসহ) · পড়া বাকি "+khBn(g.remaining)+" "+khUnitName(p.u)}

/* চলতি পরিকল্পনার কার্ড (৩.৬: ভেতরে অগ্রগতির বার, বাকি দিন ও আনুমানিক শেষ আছে) */
function khPlanCard(p){
var card=khEl("div","card kh-plan"),nm=khUnitName(p.u);
card.appendChild(khEl("b",null,khBn(p.d)+" দিনে খতম · "+nm));
card.appendChild(khEl("small",null,"শুরু "+khBn(p.s)+" · শেষ "+khBn(khEnd(p))));
var g0=khGoal(),waiting=!!g0&&g0.state==="wait",gl=khEl("div","lbl",""),sub=khEl("small","kh-sub",""),inp=null,fill=null;
card.appendChild(gl);card.appendChild(sub);
/* ৩.৬: অগ্রগতির বার, বাকি দিন, আনুমানিক শেষ */
var pbar=khEl("div","bar zk-bar"),pfill=document.createElement("i");pbar.appendChild(pfill);
pbar.setAttribute("role","progressbar");pbar.setAttribute("aria-valuemin","0");pbar.setAttribute("aria-valuemax","100");
var ptxt=khEl("small","kh-prog",""),pleft=khEl("small","kh-left",""),pest=khEl("small","kh-est","");
card.appendChild(pbar);card.appendChild(ptxt);card.appendChild(pleft);card.appendChild(pest);
/* ৩.৭: খতম হলে ইতিহাসে তোলার বোতাম */
var fin=khEl("button","zk-q","আলহামদুলিল্লাহ, খতম ইতিহাসে তুলুন");fin.type="button";fin.hidden=true;
fin.style.cssText="width:100%;margin-top:10px;padding:12px";
fin.onclick=function(){if(khFinish()){toast("মাশাআল্লাহ, খতম ইতিহাসে উঠেছে");khBuild()}else toast("সংরক্ষণ করা যায়নি")};
card.appendChild(fin);
if(!waiting){
var ctl=khEl("div","zk-ctl");
inp=document.createElement("input");
inp.type="text";inp.inputMode="numeric";inp.maxLength=5;inp.autocomplete="off";inp.placeholder="০";inp.setAttribute("enterkeyhint","done");
inp.setAttribute("aria-label","আজ কত "+nm+" পড়েছেন");
ctl.appendChild(inp);card.appendChild(ctl);
var qs=khEl("div","zk-ctl");qs.style.flexWrap="wrap";qs.style.marginTop="8px";
KH_QUICK_READ[p.u].forEach(function(q){
var b=khEl("button","zk-q","+"+khBn(q));b.type="button";b.setAttribute("aria-label",khBn(q)+" "+nm+" যোগ");
b.onclick=function(){
if(document.activeElement===inp)inp.blur(); /* লিখে থাকা সংখ্যা আগে বসে যাক */
if(khReadAdd(khToday(),q)===null)toast("সংরক্ষণ করা যায়নি");
paint(true)};
qs.appendChild(b)});
fill=khEl("button","zk-q","বাকি লক্ষ্যটুকু");fill.type="button";
fill.onclick=function(){
if(document.activeElement===inp)inp.blur();
var g=khGoal();
if(g&&g.left>0&&khReadAdd(khToday(),g.left)===null)toast("সংরক্ষণ করা যায়নি");
paint(true)};
qs.appendChild(fill);card.appendChild(qs);
/* ঘরে লেখা সংখ্যা বসানো (ঘর ছাড়লে বা Enter চাপলে) */
inp.addEventListener("blur",function(){
var n=khReadParse(inp.value);
if(n<0){toast("শুধু সংখ্যা লিখুন");paint(true);return}
if(n!==+inp.dataset.v){
if(khReadSet(khToday(),n)===null)toast("সংরক্ষণ করা যায়নি");
else if(n>p.t)toast("মোট "+khBn(p.t)+" "+nm+"-এর বেশি হয় না, "+khBn(p.t)+" বসানো হয়েছে")}
paint(true)});
inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inp.blur()}});
inp.addEventListener("focus",function(){try{inp.select()}catch(e){}})}
/* ঘর, লেখা ও বোতাম হালনাগাদ। force না দিলে লেখার মাঝখানের ঘর ছোঁয়া হয় না */
function paint(force){
var g=khGoal();if(!g)return;
if((g.state==="wait")!==waiting){khBuild();return}
gl.textContent=khGoalText(g,p);
var pr=khProgCalc(p,khReadSum(p.id),khToday());
pfill.style.width=pr.pct+"%";pbar.setAttribute("aria-valuenow",String(pr.pct));
ptxt.textContent=khBn(pr.pct)+"% · মোট পড়া "+khBn(pr.sum)+" / "+khBn(p.t)+" "+nm;
pleft.textContent=khLeftText(g,p);pleft.hidden=!pleft.textContent;
pest.textContent=g.state==="wait"?"":khPaceText(pr,p);pest.hidden=!pest.textContent;
card.classList.toggle("zk-done",g.state==="done");fin.hidden=g.state!=="done";
if(waiting){sub.textContent="";return}
sub.textContent="আজ পড়েছি "+khBn(g.read)+(g.left>0&&g.state!=="done"?" · বাকি "+khBn(g.left):"");
if(force||document.activeElement!==inp){inp.value=g.read?khBn(g.read):"";inp.dataset.v=g.read}
fill.hidden=!(g.left>0&&g.state!=="done")}
khPaintP=function(){paint(false)};
paint(true);
var acts=khEl("div","acts"),del=khEl("button","del","মুছে নতুন বানান"),t=null;del.type="button";acts.appendChild(del);card.appendChild(acts);
del.onclick=function(){
if(!t){del.textContent="আবার চাপুন, পড়াসহ মুছে যাবে";t=setTimeout(function(){t=null;del.textContent="মুছে নতুন বানান"},4000);return}
clearTimeout(t);
if(khPlanClear()){toast("মুছে ফেলা হয়েছে");khBuild()}else toast("মোছা যায়নি")};
return card}
var khShown=null; /* এখন আঁকা অবস্থার চাবি: চলতি পরিকল্পনার id | খতম-গণনা | ইতিহাসের সংখ্যা (\"||০\" মানে ফর্ম)। বদলালেই শুধু অন্য ডিভাইসের খবরে নতুন করে আঁকা হয় */
function khKey(){var c=khCfgLoad();return(c.p?c.p.id:"")+"|"+(c.n||0)+"|"+c.h.length}
/* ৩.৭: খতমের গণনা ও আগের পরিকল্পনার তালিকা। কিছুই না থাকলে null */
function khHistCard(){
var c=khCfgLoad(),n=khCount();
if(!n&&!c.h.length)return null;
var card=khEl("div","card kh-hist");card.style.marginTop="12px";
card.appendChild(khEl("b",null,"এ পর্যন্ত "+khBn(n)+" বার খতম"));
if(c.h.length){
card.appendChild(khEl("div","gh","আগের পরিকল্পনা"));
c.h.forEach(function(q){
var r=khEl("div","hrow"),sp=khEl("span",null,khBn(q.s)+(q.f?" → "+khBn(q.f):""));
sp.appendChild(khEl("small",null,khBn(q.d)+" দিনের পরিকল্পনা · "+khUnitName(q.u)));
r.appendChild(sp);
if(q.f){
var took=khDaysBetween(q.s,q.f)+1;
r.appendChild(khEl("em",null,khBn(took)+" দিনে ✓"))}
card.appendChild(r)})}
return card}
function khOpen(){khBuild()}
function khBuild(){
var R=document.getElementById("khRoot");if(!R)return;
R.textContent="";khPaintP=null;
var p=khPlan();khShown=khKey();
R.appendChild(p?khPlanCard(p):khPlanForm());
var h=khHistCard();if(h)R.appendChild(h)}
function khDraw(){
var v=document.getElementById("khatm"),R=document.getElementById("khRoot");
if(!v||!v.classList.contains("on")||!R)return;
if(khKey()===khShown){if(khPaintP)khPaintP();return}
khBuild()}
