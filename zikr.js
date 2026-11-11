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

/* ───── ধাপ ১.৩: সংখ্যা যোগ ও সরাসরি বসানো ─────
   zkAdd(দিন, id, n)  এখনকার সংখ্যায় n যোগ (n ঋণাত্মক হলে বিয়োগ, যেমন ভুলে চাপা +১০ ফেরানো); ০-এর নিচে যাবে না, ZK_MAX-এর ওপরে যাবে না
   zkSet(দিন, id, n)  সংখ্যা সরাসরি n বসানো (n ≤ ০ হলে সেই জিকির ওই দিন থেকে মুছে যায়)
   দুটোই নতুন সংখ্যা ফেরত দেয় (০ হতে পারে)। দিন বা id ভুল, দিন ভবিষ্যতের বা ZK_DAYS-এর চেয়ে পুরোনো, n সংখ্যা নয়, বা সংরক্ষণ ব্যর্থ হলে null (কিছু বদলায় না)।
   n দশমিক হলে নিচের পূর্ণসংখ্যা ধরা হয়। সংখ্যা না বদলালে ফাইলে কিছু লেখা হয় না। */
function zkToday(){return ymd(new Date())}
function zkReal(d){var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]))===d} /* ২০২৬-০২-৩১ এর মতো অবাস্তব তারিখ বাদ */
function zkOk(d,id){return dsDayOk(d)&&dsKeyOk(id)&&zkReal(d)&&d<=zkToday()&&d>=dsCut(ZK_DAYS)}
function zkSet(d,id,n){
n=Math.floor(+n);
if(!zkOk(d,id)||!isFinite(n))return null;
n=zkCnt(n);
var all=zkLoad(),cur=(all[d]||{})[id]||0;
if(n===cur)return cur;
if(n>0)(all[d]=all[d]||{})[id]=n;
else if(all[d]){delete all[d][id];if(!Object.keys(all[d]).length)delete all[d]}
return zkSave(all)?n:null}
function zkAdd(d,id,n){
n=Math.floor(+n);
if(!zkOk(d,id)||!isFinite(n))return null;
return zkSet(d,id,((zkLoad()[d]||{})[id]||0)+n)}

/* ───── ধাপ ১.৪: হিসাব ─────
   সব ফাংশনে শেষে ঐচ্ছিক id দিলে শুধু সেই জিকিরের হিসাব, না দিলে সব জিকির মিলিয়ে (লুকানো ও নিজের যোগ করাগুলোসহ)।
   zkAgo(n)            আজ থেকে n দিন আগের তারিখ (০ = আজ)
   zkTotal(দিন, id?)    একটি দিনের মোট
   zkSum(n, id?)       আজসহ শেষ n দিনের যোগফল (৭ দিন = আজ ও আগের ৬ দিন)
   zkStreak(id?)       টানা কত দিন অন্তত একবার জিকির হয়েছে। আজ এখনো কিছু না হলে আজকে ধরা হয় না, তাই দিন শেষ না হওয়া পর্যন্ত ধারা ভাঙে না
   zkStats(id?)        {today, d7, d30, streak} একসঙ্গে (একবারই ফোনের তথ্য পড়ে) */
function zkAgo(n){var b=new Date();return ymd(new Date(b.getFullYear(),b.getMonth(),b.getDate()-n))}
function zkDayN(all,d,id){var x=all[d];if(!x)return 0;if(id)return x[id]||0;var t=0;Object.keys(x).forEach(function(k){t+=x[k]});return t}
function zkSumIn(all,n,id){var t=0,i;for(i=0;i<n;i++)t+=zkDayN(all,zkAgo(i),id);return t}
function zkStreakIn(all,id){var i=zkDayN(all,zkAgo(0),id)>0?0:1,c=0;while(i<=ZK_DAYS&&zkDayN(all,zkAgo(i),id)>0){c++;i++}return c}
function zkTotal(d,id){return zkDayN(zkLoad(),d,id)}
function zkSum(n,id){return zkSumIn(zkLoad(),Math.max(0,Math.min(ZK_DAYS,Math.floor(+n)||0)),id)}
function zkStreak(id){return zkStreakIn(zkLoad(),id)}
function zkStats(id){var a=zkLoad();return{today:zkDayN(a,zkAgo(0),id),d7:zkSumIn(a,7,id),d30:zkSumIn(a,30,id),streak:zkStreakIn(a,id)}}

/* ───── ধাপ ১.৫: #zikr পাতার খসড়া ─────
   প্রতিটি জিকির একটি কার্ড: নাম ও আরবি, আজকের সংখ্যার ঘর (সরাসরি লেখা যায়), তিনটি দ্রুত বোতাম (+১০ +৩৩ +১০০), লক্ষ্যের ছোট বার।
   এখানে শুধু আজকের দিন। আগের দিন ঠিক করা (১.৮), সারসংক্ষেপ (১.৬), নিজের জিকির ও লক্ষ্য বদল (১.৭) পরের ধাপে।
   zkOpen: পাতা খুললে (core.js-এর show থেকে) নতুন করে আঁকে। zkDraw: অন্য ডিভাইস থেকে কিছু এলে (dsReg-এর redraw) শুধু সংখ্যাগুলো হালনাগাদ, তাই লেখার মাঝখানে ঘর মুছে যায় না। */
var ZK_QUICK=[10,33,100],zkPaints=[];
function zkEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function zkBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
/* বাংলা ও আরবি অঙ্ক ইংরেজিতে আনা (বাংলা কিবোর্ডে লিখলেও যেন চলে) */
function zkAscii(s){return String(s).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660})}
/* পাতায় দেখানো জিকিরের তালিকা। ১.৭-এ নিজের যোগ করা, নাম বদল ও লুকানো এখানেই মেশানো হবে */
function zkList(){return ZK_DEF.map(function(z){return{id:z.id,bn:z.bn,ar:z.ar,goal:z.goal}})}

function zkRow(z){
var card=zkEl("div","card zk-row"),head=zkEl("div","zk-head"),nm=zkEl("div","zk-nm"),gl=zkEl("small","zk-goal","");
nm.appendChild(zkEl("b",null,z.bn));
if(z.ar){var ar=zkEl("span","zk-ar",z.ar);ar.lang="ar";ar.dir="rtl";nm.appendChild(ar)}
head.appendChild(nm);head.appendChild(gl);card.appendChild(head);
var bar=zkEl("div","bar zk-bar"),fill=document.createElement("i");bar.appendChild(fill);card.appendChild(bar);
var ctl=zkEl("div","zk-ctl"),inp=document.createElement("input");
inp.type="text";inp.inputMode="numeric";inp.maxLength=9;inp.autocomplete="off";inp.placeholder="০";inp.setAttribute("enterkeyhint","done");
inp.setAttribute("aria-label",z.bn+": আজকের সংখ্যা");
ctl.appendChild(inp);
/* ঘর হালনাগাদ। force না দিলে লেখার মাঝখানের ঘর ছোঁয়া হয় না */
function paint(force){
var n=zkTotal(zkToday(),z.id),g=z.goal>0?z.goal:0;
if(force||document.activeElement!==inp){inp.value=n?zkBn(n):"";inp.dataset.v=n}
gl.textContent=g?(n>=g?"লক্ষ্য পূর্ণ ✓":"লক্ষ্য "+zkBn(g)):"";
fill.style.width=(g?Math.min(100,Math.round(n*100/g)):0)+"%";
card.classList.toggle("zk-done",!!g&&n>=g)}
/* ঘরে লেখা সংখ্যা বসানো (ঘর ছাড়লে বা Enter চাপলে)। না বদলালে কিছু লেখা হয় না। খালি ঘর = ০ */
function commit(){
var raw=zkAscii(inp.value).replace(/[\s,\u060C]/g,"");
if(raw!==""&&!/^\d{1,9}$/.test(raw)){toast("শুধু সংখ্যা লিখুন");paint(true);return}
var n=raw===""?0:+raw;
if(n!==+inp.dataset.v&&zkSet(zkToday(),z.id,n)===null)toast("সংরক্ষণ করা যায়নি");
paint(true)}
inp.addEventListener("blur",commit);
inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inp.blur()}});
inp.addEventListener("focus",function(){try{inp.select()}catch(e){}});
ZK_QUICK.forEach(function(q){
var b=zkEl("button","zk-q","+"+zkBn(q));b.type="button";b.setAttribute("aria-label",z.bn+"-এ "+zkBn(q)+" যোগ");
b.onclick=function(){
if(document.activeElement===inp)inp.blur(); /* লিখে থাকা সংখ্যা আগে বসে যাক */
if(zkAdd(zkToday(),z.id,q)===null)toast("সংরক্ষণ করা যায়নি");
paint(true)};
ctl.appendChild(b)});
card.appendChild(ctl);
paint(true);
zkPaints.push(paint);
return card}

function zkOpen(){
var R=document.getElementById("zkRoot");if(!R)return;
R.textContent="";zkPaints=[];
R.appendChild(zkEl("small","zk-hint","আজ কতবার পড়লেন তা ঘরে লিখুন, অথবা নিচের বোতাম চাপুন। ভুল হলে ঘরের সংখ্যা বদলে দিন।"));
zkList().forEach(function(z){R.appendChild(zkRow(z))})}
function zkDraw(){
var v=document.getElementById("zikr");
if(!v||!v.classList.contains("on"))return;
if(!zkPaints.length){zkOpen();return}
zkPaints.forEach(function(p){p()})}
