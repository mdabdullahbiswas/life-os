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

/* ───── ধাপ ১.৭ (ডেটা অংশ): নিজের জিকির, নাম বদল, লক্ষ্য বদল, লুকানো ─────
   ফোনের localStorage-এর চাবি amarKajZikrCfg: {"c":[{id:"c_…",bn,goal,h?}], "o":{ডিফল্ট-id:{bn?,goal?,h?}}}
   c = নিজের যোগ করা জিকির (id "c_" দিয়ে শুরু, goal ০ = লক্ষ্য নেই), o = ডিফল্ট জিকির বদলের তালিকা (শুধু যা বদলানো হয়েছে)। h=1 মানে লুকানো।
   লুকালে জিকির পাতা থেকে সরে, কিন্তু আগের সংখ্যা মোছে না, সারসংক্ষেপের হিসাবেও থাকে।
   এই সেটিংও সব ডিভাইসে মেলে (পুরোটা একটি ঘর, যে ডিভাইসে নতুন বদলানো সেটি জেতে), আর ব্যাকআপ ফাইলে যায়। */
var ZK_CFG="amarKajZikrCfg",ZK_CUSTOM_MAX=30,ZK_NAME_MAX=40,zkCfgSig="";
function zkName(s){return typeof s==="string"?s.replace(/\s+/g," ").trim().slice(0,ZK_NAME_MAX):""}
function zkGoalOf(v){v=Math.floor(+v);return isFinite(v)&&v>=1?Math.min(v,ZK_MAX):0}
function zkCfgClean(o){
var r={c:[],o:{}};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
var seen={};
if(Array.isArray(o.c))o.c.forEach(function(x){
if(r.c.length>=ZK_CUSTOM_MAX||!x||typeof x.id!=="string"||!/^c_[A-Za-z0-9_]{1,22}$/.test(x.id)||seen[x.id])return;
var bn=zkName(x.bn);if(!bn)return;
seen[x.id]=1;var e={id:x.id,bn:bn,goal:zkGoalOf(x.goal)};if(x.h)e.h=1;r.c.push(e)});
if(o.o&&typeof o.o==="object"&&!Array.isArray(o.o))ZK_DEF.forEach(function(z){
var x=o.o[z.id];if(!x||typeof x!=="object")return;
var v={},bn=zkName(x.bn);
if(bn&&bn!==z.bn)v.bn=bn;
if(x.goal!=null&&x.goal!==""&&isFinite(+x.goal)&&+x.goal>=0){var g=zkGoalOf(x.goal);if(g!==z.goal)v.goal=g}
if(x.h)v.h=1;
if(Object.keys(v).length)r.o[z.id]=v});
return r}
function zkCfgLoad(){try{return zkCfgClean(JSON.parse(localStorage.getItem(ZK_CFG)||"{}"))}catch(e){return zkCfgClean(null)}}
function zkCfgSave(c){
try{localStorage.setItem(ZK_CFG,JSON.stringify(zkCfgClean(c)));return true}
catch(e){if(typeof logErr==="function")logErr("জিকির সেটিং সংরক্ষণ",e);return false}}

/* সব ডিভাইসে মেলানো: দিনের রো "__zk-দিন" (সংখ্যা), সেটিংয়ের রো "__zks" (নিজের জিকির, নাম, লক্ষ্য, লুকানো)।
   অন্য ডিভাইস থেকে সংখ্যা বা সেটিং এলে পাতা ও হোমের কার্ড নতুন করে আঁকা হয় (সেটিং বদলালে পুরো পাতা, নইলে শুধু সংখ্যা) */
dsReg({id:"zk",name:"জিকির",ls:ZK_LS,num:true,max:ZK_MAX,days:ZK_DAYS,
cfg:{ls:ZK_CFG,clean:zkCfgClean,def:zkCfgClean(null)},
redraw:function(){
var sg=JSON.stringify(zkCfgLoad()),v=document.getElementById("zikr"),open=v&&v.classList.contains("on");
if(sg!==zkCfgSig){zkCfgSig=sg;if(open&&typeof zkBuild==="function")zkBuild()} /* সেটিং বদলেছে: পুরো পাতা */
else if(typeof zkDraw==="function")zkDraw(); /* শুধু সংখ্যা: লিখতে থাকা ঘর না ভেঙে ছোট হালনাগাদ */
if(typeof zkHomeUpd==="function")zkHomeUpd()}});

/* পাতায় দেখানোর জিকির: ডিফল্ট (বদল মিশিয়ে) + নিজের যোগ করা। all=true হলে লুকানোগুলোও (h:true চিহ্নসহ) */
function zkList(all){
var c=zkCfgLoad(),out=[];
ZK_DEF.forEach(function(z){var v=c.o[z.id]||{};out.push({id:z.id,bn:v.bn||z.bn,ar:z.ar,goal:v.goal!=null?v.goal:z.goal,h:!!v.h,custom:false,defGoal:z.goal})});
c.c.forEach(function(x){out.push({id:x.id,bn:x.bn,ar:"",goal:x.goal,h:!!x.h,custom:true,defGoal:0})});
return all?out:out.filter(function(z){return!z.h})}
/* একটি জিকিরের সেটিং বদলানো: fn(এন্ট্রি, নিজের-কি?)। সংরক্ষণ হলে true, id অচেনা বা ব্যর্থ হলে false */
function zkPatch(id,fn){
var c=zkCfgLoad(),x=null,cu=false;
c.c.forEach(function(k){if(k.id===id){x=k;cu=true}});
if(!x){if(!ZK_DEF.some(function(z){return z.id===id}))return false;x=c.o[id]||(c.o[id]={})}
fn(x,cu);return zkCfgSave(c)}
/* নাম ও লক্ষ্য বদল। bn খালি হলে: ডিফল্টে মূল নামে ফেরে, নিজের জিকিরে পুরোনো নামই থাকে।
   goal: ""= ডিফল্টে ফেরা (নিজের জিকিরে লক্ষ্য নেই), সংখ্যা = সেই লক্ষ্য (০ = লক্ষ্য নেই) */
function zkEdit(id,bn,goal){
return zkPatch(id,function(x,cu){
var n=zkName(bn);if(n)x.bn=n;else if(!cu)delete x.bn;
if(goal===""||goal==null){if(cu)x.goal=0;else delete x.goal}else x.goal=zkGoalOf(goal)})}
function zkHide(id,on){return zkPatch(id,function(x){if(on)x.h=1;else delete x.h})}
/* নিজের জিকির যোগ: নতুন id ফেরত দেয়, ব্যর্থ হলে (নাম খালি, ৩০টি পূর্ণ, সংরক্ষণ ব্যর্থ) null */
function zkAddNew(bn,goal){
var n=zkName(bn),c=zkCfgLoad(),id;
if(!n||c.c.length>=ZK_CUSTOM_MAX)return null;
do{id="c_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)}while(c.c.some(function(k){return k.id===id}));
c.c.push({id:id,bn:n,goal:zkGoalOf(goal)});
return zkCfgSave(c)?id:null}

/* ───── ধাপ ১.৫–১.৭: #zikr পাতা ─────
   উপরে সারসংক্ষেপ (১.৬), তারপর প্রতিটি জিকির একটি কার্ড (১.৫): নাম ও আরবি, লক্ষ্যের বার, আজকের সংখ্যার ঘর (সরাসরি লেখা যায়), তিনটি দ্রুত বোতাম।
   কার্ডের ⚙ চাপলে নাম, লক্ষ্য ও লুকানোর ঘর খোলে (১.৭)। নিচে "নিজের জিকির যোগ" ও লুকানো জিকিরের তালিকা।
   ১.৮: ‹ › বা তারিখ বেছে আগের যেকোনো দিনের (ZK_DAYS দিন পর্যন্ত) সংখ্যা ঠিক করা যায়; ভবিষ্যতের দিনে যাওয়া যায় না। সারসংক্ষেপ সব সময় আজকের হিসাব দেখায়।
   zkOpen: পাতা খুললে (core.js-এর show থেকে) আজকের দিনে ফিরে আঁকে। zkBuild: দেখা দিন না বদলে নতুন করে আঁকে (সেটিং বদলের পর, দিন বদলের পর)। zkDraw: অন্য ডিভাইস থেকে কিছু এলে (dsReg-এর redraw) শুধু সংখ্যাগুলো হালনাগাদ, তাই লেখার মাঝখানে ঘর মুছে যায় না। */
var ZK_QUICK=[10,33,100],ZK_WD=["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"],zkPaints=[],zkSumP=null;
function zkEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function zkBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
/* বাংলা ও আরবি অঙ্ক ইংরেজিতে আনা (বাংলা কিবোর্ডে লিখলেও যেন চলে) */
function zkAscii(s){return String(s).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660})}
/* লক্ষ্যের ঘরের লেখা: খালি → "", ঠিক সংখ্যা → সংখ্যা, নইলে null (ভুল) */
function zkParseGoal(raw){var t=zkAscii(raw).replace(/[\s,\u060C]/g,"");if(t==="")return"";return/^\d{1,7}$/.test(t)?+t:null}
function zkField(lab,id,inp){var w=zkEl("div","zk-f"),l=zkEl("label",null,lab);l.setAttribute("for",id);inp.id=id;w.appendChild(l);w.appendChild(inp);return w}
function zkTextIn(max,ph){var i=document.createElement("input");i.type="text";i.maxLength=max;i.autocomplete="off";if(ph)i.placeholder=ph;return i}

/* ১.৬ সারসংক্ষেপ: আজকের মোট, ৭ ও ৩০ দিনের যোগফল, টানা দিন, আর গত ৭ দিনের ছোট বার (লুকানো ও নিজের জিকিরসহ সব মিলিয়ে) */
function zkSummary(){
var card=zkEl("div","card zk-sum"),kp=zkEl("div","zk-kp"),vals={},cols=[],wk=zkEl("div","zk-wk"),i;
[["today","আজ"],["d7","৭ দিনে"],["d30","৩০ দিনে"],["streak","টানা দিন"]].forEach(function(p){
var d=zkEl("div","zk-k"),b=zkEl("b",null,"০");d.appendChild(zkEl("small",null,p[1]));d.appendChild(b);vals[p[0]]=b;kp.appendChild(d)});
card.appendChild(kp);
for(i=6;i>=0;i--){
var col=zkEl("div","zk-c"),v=zkEl("span","zk-cv",""),t=zkEl("div","zk-ct"),f=document.createElement("i"),l=zkEl("small","zk-cl","");
t.appendChild(f);col.appendChild(v);col.appendChild(t);col.appendChild(l);wk.appendChild(col);cols.push({ago:i,col:col,v:v,f:f,l:l})}
card.appendChild(wk);
zkSumP=function(){
var a=zkLoad(),s={today:zkDayN(a,zkAgo(0)),d7:zkSumIn(a,7),d30:zkSumIn(a,30),streak:zkStreakIn(a)},mx=0,txt=[];
vals.today.textContent=zkBn(s.today);vals.d7.textContent=zkBn(s.d7);vals.d30.textContent=zkBn(s.d30);vals.streak.textContent=zkBn(s.streak);
cols.forEach(function(c){c.n=zkDayN(a,zkAgo(c.ago));if(c.n>mx)mx=c.n});
cols.forEach(function(c){
var p=zkAgo(c.ago).split("-"),wd=ZK_WD[new Date(+p[0],+p[1]-1,+p[2]).getDay()];
c.l.textContent=c.ago===0?"আজ":wd;c.v.textContent=c.n?zkBn(c.n):"";
c.f.style.height=c.n?Math.max(8,Math.round(c.n*100/mx))+"%":"0";
c.col.classList.toggle("zk-td",c.ago===0);txt.push(c.l.textContent+" "+zkBn(c.n))});
wk.setAttribute("role","img");wk.setAttribute("aria-label","গত ৭ দিনের মোট: "+txt.join(", "))};
zkSumP();
return card}

function zkRow(z){
var card=zkEl("div","card zk-row"),head=zkEl("div","zk-head"),nm=zkEl("div","zk-nm"),side=zkEl("div","zk-side"),gl=zkEl("small","zk-goal",""),gear=zkEl("button","zk-gear","⚙");
nm.appendChild(zkEl("b",null,z.bn));
if(z.ar){var ar=zkEl("span","zk-ar",z.ar);ar.lang="ar";ar.dir="rtl";nm.appendChild(ar)}
gear.type="button";gear.setAttribute("aria-label",z.bn+" সম্পাদনা");gear.setAttribute("aria-expanded","false");
side.appendChild(gl);side.appendChild(gear);head.appendChild(nm);head.appendChild(side);card.appendChild(head);
var bar=zkEl("div","bar zk-bar"),fill=document.createElement("i");bar.appendChild(fill);card.appendChild(bar);
var ctl=zkEl("div","zk-ctl"),inp=document.createElement("input");
inp.type="text";inp.inputMode="numeric";inp.maxLength=9;inp.autocomplete="off";inp.placeholder="০";inp.setAttribute("enterkeyhint","done");
inp.setAttribute("aria-label",z.bn+(zkViewD?": এই দিনের সংখ্যা":": আজকের সংখ্যা"));
ctl.appendChild(inp);
/* ঘর হালনাগাদ। force না দিলে লেখার মাঝখানের ঘর ছোঁয়া হয় না */
function paint(force){
var n=zkTotal(zkDayV(),z.id),g=z.goal>0?z.goal:0;
if(force||document.activeElement!==inp){inp.value=n?zkBn(n):"";inp.dataset.v=n}
gl.textContent=g?(n>=g?"লক্ষ্য পূর্ণ ✓":"লক্ষ্য "+zkBn(g)):"";
fill.style.width=(g?Math.min(100,Math.round(n*100/g)):0)+"%";
card.classList.toggle("zk-done",!!g&&n>=g)}
function after(){paint(true);if(zkSumP)zkSumP()}
/* ঘরে লেখা সংখ্যা বসানো (ঘর ছাড়লে বা Enter চাপলে)। না বদলালে কিছু লেখা হয় না। খালি ঘর = ০ */
function commit(){
var raw=zkAscii(inp.value).replace(/[\s,\u060C]/g,"");
if(raw!==""&&!/^\d{1,9}$/.test(raw)){toast("শুধু সংখ্যা লিখুন");after();return}
var n=raw===""?0:+raw;
if(n!==+inp.dataset.v&&zkSet(zkDayV(),z.id,n)===null)toast("সংরক্ষণ করা যায়নি");
after()}
inp.addEventListener("blur",commit);
inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inp.blur()}});
inp.addEventListener("focus",function(){try{inp.select()}catch(e){}});
ZK_QUICK.forEach(function(q){
var b=zkEl("button","zk-q","+"+zkBn(q));b.type="button";b.setAttribute("aria-label",z.bn+"-এ "+zkBn(q)+" যোগ");
b.onclick=function(){
if(document.activeElement===inp)inp.blur(); /* লিখে থাকা সংখ্যা আগে বসে যাক */
if(zkAdd(zkDayV(),z.id,q)===null)toast("সংরক্ষণ করা যায়নি");
after()};
ctl.appendChild(b)});
card.appendChild(ctl);

/* ১.৭ সম্পাদনার ঘর (⚙ চাপলে খোলে) */
var ed=zkEl("div","zk-edit"),ni=zkTextIn(ZK_NAME_MAX),gi=zkTextIn(7,z.custom?"০ = লক্ষ্য নেই":"ডিফল্ট "+zkBn(z.defGoal)),acts=zkEl("div","acts");
ed.hidden=true;gi.inputMode="numeric";
ed.appendChild(zkField("নাম","zkN_"+z.id,ni));ed.appendChild(zkField("দৈনিক লক্ষ্য","zkG_"+z.id,gi));
ed.appendChild(zkEl("small",null,z.custom?"লক্ষ্য না চাইলে ০ বা খালি রাখুন।":"খালি রাখলে ডিফল্ট লক্ষ্য, ০ দিলে লক্ষ্য থাকবে না। নাম খালি রাখলে মূল নাম ফিরবে।"));
var hb=zkEl("button","ghost","লুকান"),cb=zkEl("button","ghost","বাদ দিন"),sb=zkEl("button","primary","সংরক্ষণ");
[hb,cb,sb].forEach(function(b){b.type="button";acts.appendChild(b)});
ed.appendChild(acts);card.appendChild(ed);
function fillEd(){ni.value=z.bn;gi.value=z.goal>0?zkBn(z.goal):(z.custom?"":"০")}
function openEd(on){ed.hidden=!on;gear.setAttribute("aria-expanded",on?"true":"false");if(on){fillEd();ni.focus()}}
gear.onclick=function(){openEd(ed.hidden)};
cb.onclick=function(){openEd(false)};
sb.onclick=function(){
var n=zkName(ni.value);
if(!n&&z.custom){toast("নাম লিখুন");return}
var g=zkParseGoal(gi.value);
if(g===null){toast("লক্ষ্য শুধু সংখ্যা হবে");return}
if(zkEdit(z.id,n,g)){toast("সংরক্ষণ হয়েছে");zkBuild()}else toast("সংরক্ষণ করা যায়নি")};
hb.onclick=function(){
if(!zkHide(z.id,true)){toast("সংরক্ষণ করা যায়নি");return}
zkBuild();
toast("\""+z.bn+"\" লুকানো হয়েছে","ফেরান",function(){zkHide(z.id,false);zkBuild()})};

paint(true);
zkPaints.push(paint);
return card}

/* ১.৭ নিচের অংশ: নিজের জিকির যোগ, লুকানো জিকির */
function zkAddBox(){
var box=zkEl("div","zk-addbox"),btn=zkEl("button","zk-add","+ নিজের জিকির যোগ করুন"),form=zkEl("div","card zk-form");
btn.type="button";form.hidden=true;
var ni=zkTextIn(ZK_NAME_MAX,"যেমন: লা-ইলাহা ইল্লাল্লাহ"),gi=zkTextIn(7,"০ = লক্ষ্য নেই");gi.inputMode="numeric";
form.appendChild(zkField("জিকিরের নাম","zkNewN",ni));form.appendChild(zkField("দৈনিক লক্ষ্য (ঐচ্ছিক)","zkNewG",gi));
var acts=zkEl("div","acts"),cb=zkEl("button","ghost","বাদ দিন"),ab=zkEl("button","primary","যোগ করুন");
[cb,ab].forEach(function(b){b.type="button";acts.appendChild(b)});form.appendChild(acts);
btn.onclick=function(){
if(zkCfgLoad().c.length>=ZK_CUSTOM_MAX){toast("সর্বোচ্চ "+zkBn(ZK_CUSTOM_MAX)+"টি নিজের জিকির রাখা যায়");return}
form.hidden=!form.hidden;if(!form.hidden)ni.focus()};
cb.onclick=function(){form.hidden=true;ni.value="";gi.value=""};
ab.onclick=function(){
var n=zkName(ni.value);if(!n){toast("নাম লিখুন");return}
var g=zkParseGoal(gi.value);if(g===null){toast("লক্ষ্য শুধু সংখ্যা হবে");return}
if(zkAddNew(n,g)===null){toast("যোগ করা যায়নি");return}
toast("যোগ হয়েছে");zkBuild()};
box.appendChild(btn);box.appendChild(form);return box}
function zkHiddenBox(hid){
var d=document.createElement("details");d.className="card zk-hid";
d.appendChild(zkEl("summary",null,"লুকানো জিকির ("+zkBn(hid.length)+")"));
hid.forEach(function(z){
var r=zkEl("div","zk-hr"),b=zkEl("button","rs","দেখান");
r.appendChild(zkEl("span",null,z.bn));b.type="button";b.setAttribute("aria-label",z.bn+" আবার দেখান");
b.onclick=function(){if(zkHide(z.id,false))zkBuild();else toast("সংরক্ষণ করা যায়নি")};
r.appendChild(b);d.appendChild(r)});
return d}

/* ───── ধাপ ১.৮: আগের দিনের সংখ্যা ঠিক করা ─────
   zkViewD: এখন যে দিন দেখা হচ্ছে ("" = আজ, তাই মাঝরাত পেরোলেও আজই থাকে)। পাতা খুললেই আজে ফেরে। */
var zkViewD="";
function zkDayV(){return zkViewD||zkToday()}
function zkShift(d,n){var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]+n))}
function zkGoDay(d){
if(!dsDayOk(d)||!zkReal(d))return false;
var t=zkToday(),m=dsCut(ZK_DAYS);
if(d>t)d=t;
if(d<m){toast("এর আগের দিনের তথ্য রাখা হয় না (সর্বোচ্চ "+zkBn(ZK_DAYS)+" দিন)");return false}
zkViewD=d===t?"":d;zkBuild();return true}
function zkNav(){
var box=zkEl("div","zk-navbox"),nav=zkEl("div","mnav zk-nav"),pv=zkEl("button",null,"‹"),nx=zkEl("button",null,"›"),mid=zkEl("div","zk-day"),
d=zkDayV(),t=zkToday(),isT=d===t,p=d.split("-"),dt=new Date(+p[0],+p[1]-1,+p[2]),tp=t.split("-"),
ago=Math.round((new Date(+tp[0],+tp[1]-1,+tp[2])-dt)/86400000);
pv.type="button";nx.type="button";pv.setAttribute("aria-label","আগের দিন");nx.setAttribute("aria-label","পরের দিন");
pv.disabled=zkShift(d,-1)<dsCut(ZK_DAYS);nx.disabled=isT;
pv.onclick=function(){zkGoDay(zkShift(zkDayV(),-1))};
nx.onclick=function(){zkGoDay(zkShift(zkDayV(),1))};
mid.appendChild(zkEl("b",null,dt.toLocaleDateString("bn-BD",{weekday:"long",day:"numeric",month:"long",year:"numeric"})));
mid.appendChild(zkEl("small",null,isT?"আজ":ago===1?"গতকাল":zkBn(ago)+" দিন আগে"));
nav.appendChild(pv);nav.appendChild(mid);nav.appendChild(nx);
box.className="zk-navbox"+(isT?"":" zk-past");box.appendChild(nav);
var pk=zkEl("div","zk-pick"),di=document.createElement("input"),lb=zkEl("label",null,"তারিখ বাছুন");
di.type="date";di.id="zkPick";di.min=dsCut(ZK_DAYS);di.max=t;di.value=d;lb.setAttribute("for","zkPick");
di.onchange=function(){if(di.value){if(!zkGoDay(di.value))di.value=zkDayV()}else di.value=zkDayV()};
pk.appendChild(lb);pk.appendChild(di);
if(!isT){var bk=zkEl("button","rs","আজকে ফিরুন");bk.type="button";bk.onclick=function(){zkViewD="";zkBuild()};pk.appendChild(bk)}
box.appendChild(pk);
if(!isT)box.appendChild(zkEl("small","zk-pnote","আগের দিনের সংখ্যা বদলাচ্ছেন। লগইন করা থাকলে এটাও অন্য ডিভাইসে মিলে যাবে।"));
return box}

function zkOpen(){zkViewD="";zkBuild()}
function zkBuild(){
var R=document.getElementById("zkRoot");if(!R)return;
R.textContent="";zkPaints=[];zkSumP=null;
R.appendChild(zkSummary());
R.appendChild(zkNav());
R.appendChild(zkEl("small","zk-hint",zkViewD?"এই দিন কতবার পড়েছিলেন তা ঘরে লিখুন, অথবা বোতাম চাপুন।":"আজ কতবার পড়লেন তা ঘরে লিখুন, অথবা নিচের বোতাম চাপুন। ভুল হলে ঘরের সংখ্যা বদলে দিন।"));
var all=zkList(true),hid=all.filter(function(z){return z.h});
all.forEach(function(z){if(!z.h)R.appendChild(zkRow(z))});
R.appendChild(zkAddBox());
if(hid.length)R.appendChild(zkHiddenBox(hid))}
function zkDraw(){
zkHomeUpd();
var v=document.getElementById("zikr");
if(!v||!v.classList.contains("on"))return;
if(!zkSumP){zkBuild();return}
zkSumP();zkPaints.forEach(function(p){p()})}

/* ───── ধাপ ১.৯: হোমের কার্ড ও ব্যাকআপ ─────
   zkHomeCard() হোমের ছোট কার্ড (home.js ডাকে, "হোম সাজান"-এর "আজকের জিকির" দিয়ে চালু/বন্ধ); চাপলে #zikr পাতা খোলে।
   ব্যাকআপ ফাইলের "zikr" অংশ: {d: দিনের সংখ্যা, c: সেটিং}। zkBackup/zkBackupClean/zkSnap/zkRestore/zkUnsnap (account.js ডাকে, নামাজের px* ফাংশনের মতো) */
function zkHomeCard(){
var a=zkEl("a","card hm hm-zk"),t=zkEl("div","hm-top"),k=zkEl("small",null,"");
a.href="#zikr";a.id="hmZk";
t.appendChild(zkEl("b",null,"আজকের জিকির"));k.id="hmZkK";t.appendChild(k);a.appendChild(t);
var n=zkEl("div","hm-zk-n","");n.id="hmZkN";a.appendChild(n);
var s=zkEl("small","hm-zk-s","");s.id="hmZkS";a.appendChild(s);
zkHomeUpd();return a}
function zkHomeUpd(){
var n=document.getElementById("hmZkN"),s=document.getElementById("hmZkS"),k=document.getElementById("hmZkK");
if(!n||!s||!k)return;
var a=zkLoad(),td=zkDayN(a,zkAgo(0)),st=zkStreakIn(a),w=zkSumIn(a,7),lst=zkList(false),g=0,hit=0;
lst.forEach(function(z){if(z.goal>0){g++;if(zkDayN(a,zkAgo(0),z.id)>=z.goal)hit++}});
n.textContent=zkBn(td);
k.textContent=st>0?"টানা "+zkBn(st)+" দিন":"আজ শুরু করুন";
s.textContent=g?"লক্ষ্য পূর্ণ "+zkBn(hit)+"/"+zkBn(g)+"টি · গত ৭ দিনে "+zkBn(w):"গত ৭ দিনে "+zkBn(w)}

function zkBackup(){var o={},d=zkLoad(),c=zkCfgLoad();
if(Object.keys(d).length)o.d=d;
if(c.c.length||Object.keys(c.o).length)o.c=c;
return o}
/* ফাইল থেকে আসা তথ্য ছেঁকে নেওয়া; কিছু না থাকলে null */
function zkBackupClean(n){
if(!n||typeof n!=="object"||Array.isArray(n))return null;
var o={},d=zkClean(n.d,dsCut(ZK_DAYS)),c=zkCfgClean(n.c);
if(Object.keys(d).length)o.d=d;
if(c.c.length||Object.keys(c.o).length)o.c=c;
return Object.keys(o).length?o:null}
function zkSnap(){var s={};[ZK_LS,ZK_CFG].forEach(function(k){try{s[k]=localStorage.getItem(k)}catch(e){s[k]=null}});return s}
function zkUnsnap(s){
try{Object.keys(s).forEach(function(k){if(s[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,s[k])})}catch(e){if(typeof logErr==="function")logErr("জিকিরের তথ্য ফেরানো",e)}
zkSyncUI()}
function zkSyncUI(){
var v=document.getElementById("zikr");
if(v&&v.classList.contains("on"))zkBuild();
zkHomeUpd();
try{if(typeof homeDraw==="function")homeDraw()}catch(e){}}
/* mode: "merge" = সংখ্যা মেলানো (একই দিন ও জিকিরে বড় সংখ্যা থাকে), সেটিং এখনকারটিই থাকে, শুধু নতুন নিজের জিকির (ও তার সংখ্যা) যোগ হয়;
   "replace" = ফাইলের তথ্য দিয়ে বদলে দেওয়া (ফাইলে যেটি নেই, সেটি যেমন আছে তেমনই থাকে)। ফল: কয়টি জিনিস বদলাল */
function zkRestore(n,mode){
if(!n)return 0;var ch=0;
try{
if(n.d){
var cur=mode==="replace"?{}:zkLoad(),out=mode==="replace"?n.d:cur;
if(mode!=="replace")Object.keys(n.d).forEach(function(d){var x=out[d]=out[d]||{};Object.keys(n.d[d]).forEach(function(k){if(!(x[k]>=n.d[d][k]))x[k]=n.d[d][k]})});
if(zkSave(out))ch++}
if(n.c){
var cc=mode==="replace"?n.c:zkCfgLoad();
if(mode!=="replace"){
var have={};cc.c.forEach(function(x){have[x.id]=1});
n.c.c.forEach(function(x){if(!have[x.id]&&cc.c.length<ZK_CUSTOM_MAX)cc.c.push(x)});
Object.keys(n.c.o).forEach(function(id){if(!cc.o[id])cc.o[id]=n.c.o[id]})}
if(zkCfgSave(cc))ch++}
}catch(e){if(typeof logErr==="function")logErr("জিকিরের তথ্য ফেরানো",e)}
zkSyncUI();return ch}
