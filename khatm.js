/* আমার কাজ · khatm.js — কুরআন খতম পরিকল্পনা
   ধাপ ৩.১: গণনার একক। ধাপ ৩.২: পরিকল্পনার ডেটা। ধাপ ৩.৩: আজকের লক্ষ্য। পরের ধাপে এখানেই ফর্ম (৩.৪) ও #khatm পাতা যোগ হবে।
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
      h-এ জমা পরিকল্পনা (শেষ হলে বা বাদ দিলে ইতিহাসে তোলা ৩.৭-এর কাজ) আজ শুধু বৈধ রাখা হয়, সর্বোচ্চ KH_HIST_MAX।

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
return{id:x.id,s:x.s,d:d,u:x.u,t:t}}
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
