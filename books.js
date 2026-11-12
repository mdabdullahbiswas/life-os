/* আমার কাজ · books.js — বই পড়ার তালিকা
   ধাপ ৪.১: বইয়ের ডেটার গঠন (একটি বই = একটি রো)। ধাপ ৪.২: বই যোগের ফর্ম (শুধু নাম আবশ্যক)। ধাপ ৪.৩: তিন ভাগে তালিকা আঁকা। ধাপ ৪.৪: বইয়ে চেপে "আজ কত পৃষ্ঠা" লেখা। ধাপ ৪.৫: অগ্রগতির বার ও আনুমানিক শেষের তারিখ। ধাপ ৪.৬: "শেষ করেছি" চাপলে শেষের তারিখ, রেটিং ও নোট নেওয়া। ধাপ ৪.৭: বছরের লক্ষ্য ও সারসংক্ষেপ (এ বছর কয়টি, মোট পৃষ্ঠা)। ধাপ ৪.৮: নাম বা লেখক দিয়ে খোঁজা। ধাপ ৪.৯.২: হোমের কার্ড। ধাপ ৪.৯.৩: ব্যাকআপ।
   নির্ভর করে: core.js (ymd), daysync.js (dsDayOk, dsKeyOk, dsLs, dsCut)। তাই index.html-এ এই ফাইল daysync.js-এর পরে বসবে (৪.৯-এ)।
   ৪.২-এ ফর্ম (kbAddForm) ও বই যোগের ফাংশন (kbAdd) এসেছে, ৪.৩-এ তালিকা আঁকা (kbOpen/kbBuild, #bkRoot-এ) এসেছে। পাতার ঘর #bkRoot আর index.html/sw.js-এ জোড়া ৪.৯-এ, তাই এখনো ফাইলটি কোথাও জোড়া হয়নি। নির্ভরতা: toast (core.js)। */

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
   বছরের লক্ষ্য (৪.৭) এই বস্তুর "y" ঘরে: {"২০২৬": ১২} আকারে নয়, ইংরেজি অঙ্কে {"2026":12} (বছর → কয়টি বই, ১..KB_GOAL_MAX)। kbSave "y" আগের মতোই রেখে দেয় (বই বদলালে লক্ষ্য মোছে না); লক্ষ্য বদলায় শুধু kbSetGoal।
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
function kbSave(list,goals){
try{var o={b:kbCleanList(list,dsCut(KB_LOG_DAYS))},y=kbGoalsClean(goals||kbGoals());
if(Object.keys(y).length)o.y=y;
localStorage.setItem(KB_LS,JSON.stringify(o));return true}
catch(e){if(typeof logErr==="function")logErr("বই সংরক্ষণ",e);return false}}

/* বছরের লক্ষ্য (৪.৭): {"2026":12}। অবৈধ ঘর বাদ। */
var KB_GOAL_MAX=1000;
function kbGoalsClean(y){var r={};
if(y&&typeof y==="object"&&!Array.isArray(y))Object.keys(y).forEach(function(k){var n=Math.floor(+y[k]);if(/^\d{4}$/.test(k)&&n>=1&&n<=KB_GOAL_MAX)r[k]=n});
return r}
function kbGoals(){return kbGoalsClean(dsLs(KB_LS).y)}

/* একটি বই id দিয়ে (কপি), না পেলে null */
function kbGet(id){
var a=kbLoad();
for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];
return null}


/* ───── ধাপ ৪.২: বই যোগের ফর্ম ─────
   শুধু নাম আবশ্যক; লেখক, মোট পৃষ্ঠা, কোথায় আছে, অবস্থা, শুরু ও শেষের তারিখ ঐচ্ছিক। রেটিং আর নোট ৪.৬-এ ("শেষ করেছি" চাপলে) নেওয়া হবে, এখানে নেই।
   অবস্থা না বাছলে "পড়ব"। "পড়ছি" বাছলে শুরুর তারিখে আজ বসে (বদলানো বা মুছে ফেলা যায়), "শেষ করেছি" বাছলে শেষের তারিখের ঘরও আসে (ফাঁকা থাকলে আজ)।
   kbFormParse(f): ফর্মের লেখা যাচাই (DOM লাগে না)। f = {n,a,t,w,st,s,e} সব লেখা। খারাপ হলে {err}, ঠিক হলে {book} (id ও u ছাড়া, kbAdd এ দুটি বসায়)।
     নাম ফাঁকা বা KB_TITLE-র বেশি লম্বা হলে ভুল (নীরবে কাটা হয় না, কারণ নাম কাটলে অন্য বই হয়ে যায়)। লেখক, কোথায় বেশি লম্বা হলেও ভুল।
     মোট পৃষ্ঠা ফাঁকা = জানা নেই; থাকলে ১..KB_PAGES_MAX পূর্ণসংখ্যা (বাংলা ও আরবি অঙ্কও চলে)।
     তারিখ বাস্তব হতে হবে; শেষ তারিখ শুরুর আগে হবে না; শুরুর তারিখ আজ থেকে এক বছরের বেশি ভবিষ্যতে নয়।
     "পড়ব" অবস্থায় তারিখ দেওয়া থাকলেও রাখা হয় না (শুরুর তারিখ ৪.৪-এ প্রথম পৃষ্ঠা পড়লে বা অবস্থা "পড়ছি" হলে বসবে)।
   kbAdd(f): kbFormParse করে, KB_MAX ছাড়ালে না, নতুন id বানিয়ে শেষে যোগ করে সংরক্ষণ। সফল হলে নতুন বই, নইলে {err}।
     একই নামের আরেকটি বই থাকলেও যোগ হয় (একই বইয়ের দুই খণ্ড বা দুই ছাপ থাকতেই পারে), ফর্ম শুধু জানিয়ে দেয়। */
var KB_DATE_AHEAD=366;
function kbEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function kbBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
function kbAscii(s){return String(s).replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-0x09E6}).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x0660})}
function kbToday(){return ymd(new Date())}
function kbAddDays(d,n){var p=d.split("-");return ymd(new Date(+p[0],+p[1]-1,+p[2]+n))}
/* ঘরের লেখা থেকে মোট পৃষ্ঠা: ফাঁকা = 0 (জানা নেই), ভুল = -1 */
function kbPagesRaw(raw){var t=kbAscii(raw==null?"":raw).replace(/[\s,\u060C]/g,"");if(t==="")return 0;if(!/^\d{1,5}$/.test(t))return-1;var n=+t;return n>=1&&n<=KB_PAGES_MAX?n:-1}
function kbFormParse(f){
f=f||{};
var n=kbStr(f.n,100000);
if(!n)return{err:"বইয়ের নাম লিখুন"};
if(n.length>KB_TITLE)return{err:"নাম সর্বোচ্চ "+kbBn(KB_TITLE)+" অক্ষরের হতে পারে"};
var b={n:n},a=kbStr(f.a,100000);
if(a.length>KB_AUTHOR)return{err:"লেখকের নাম সর্বোচ্চ "+kbBn(KB_AUTHOR)+" অক্ষরের হতে পারে"};
if(a)b.a=a;
var w=kbStr(f.w,100000);
if(w.length>KB_WHERE)return{err:"\"কোথায় আছে\" সর্বোচ্চ "+kbBn(KB_WHERE)+" অক্ষরের হতে পারে"};
if(w)b.w=w;
var t=kbPagesRaw(f.t);
if(t<0)return{err:"মোট পৃষ্ঠা ১ থেকে "+kbBn(KB_PAGES_MAX)+"-এর মধ্যে লিখুন, না জানলে ফাঁকা রাখুন"};
if(t)b.t=t;
var st=f.st==null||f.st===""?"want":f.st;
if(!kbStateOk(st))return{err:"অবস্থা বাছুন"};
b.st=st;
var s=typeof f.s==="string"?f.s:"",e=typeof f.e==="string"?f.e:"";
if(st!=="want"){
if(s){
if(!kbReal(s))return{err:"শুরুর তারিখ ঠিক নয়"};
if(s>kbAddDays(kbToday(),KB_DATE_AHEAD))return{err:"শুরুর তারিখ এক বছরের বেশি দূরে হতে পারে না"};
b.s=s}
if(st==="done"&&e){
if(!kbReal(e))return{err:"শেষের তারিখ ঠিক নয়"};
if(b.s&&e<b.s)return{err:"শেষের তারিখ শুরুর আগে হতে পারে না"};
b.e=e}}
return{book:b}}
function kbAdd(f){
var r=kbFormParse(f);
if(r.err)return r;
var all=kbLoad();
if(all.length>=KB_MAX)return{err:"সর্বোচ্চ "+kbBn(KB_MAX)+"টি বই রাখা যায়"};
var b=r.book;
b.id=kbNewId();b.u=Date.now();
b=kbCleanBook(b,dsCut(KB_LOG_DAYS));
if(!b)return{err:"বই যোগ করা যায়নি"};
all.push(b);
if(!kbSave(all))return{err:"সংরক্ষণ করা যায়নি"};
return b}
/* নামের মিল দেখতে: ছোট হাতের, ফাঁকা বাদ। একই নামের বই থাকলে তার সংখ্যা */
function kbSameName(n){
var k=kbStr(n,KB_TITLE).toLowerCase().replace(/\s+/g,""),c=0;
if(!k)return 0;
kbLoad().forEach(function(b){if(b.n.toLowerCase().replace(/\s+/g,"")===k)c++});
return c}

/* ফর্মের DOM। onAdd(বই) বই যোগ হলে ডাকা হয় (৪.৩-এর তালিকা এটি দিয়ে নতুন করে আঁকবে)। ফর্ম নিজে খালি হয়ে আবার যোগের জন্য তৈরি থাকে। */
var KB_ST_LABEL={want:"পড়ব",now:"পড়ছি",done:"শেষ করেছি"};
function kbField(lab,id,inp){var w=kbEl("div","zk-f"),l=kbEl("label",null,lab);l.setAttribute("for",id);inp.id=id;w.appendChild(l);w.appendChild(inp);return w}
function kbText(max,ph){var i=document.createElement("input");i.type="text";i.maxLength=max;i.autocomplete="off";if(ph)i.placeholder=ph;return i}
function kbAddForm(onAdd){
var card=kbEl("div","card kb-form"),st="want";
card.appendChild(kbEl("h2",null,"নতুন বই"));
var ni=kbText(KB_TITLE,"বইয়ের নাম (আবশ্যক)");card.appendChild(kbField("নাম","kbN",ni));
var ai=kbText(KB_AUTHOR,"ঐচ্ছিক");card.appendChild(kbField("লেখক","kbA",ai));
var ti=kbText(8,"ঐচ্ছিক, যেমন: ২৫৬");ti.inputMode="numeric";card.appendChild(kbField("মোট পৃষ্ঠা","kbT",ti));
var wi=kbText(KB_WHERE,"যেমন: তাকে, বন্ধুর কাছে, ই-বুক");card.appendChild(kbField("কোথায় আছে","kbW",wi));
card.appendChild(kbEl("div","lbl","অবস্থা"));
var seg=kbEl("div","seg kb-st"),sb={};
var si=document.createElement("input");si.type="date";si.max=kbAddDays(kbToday(),KB_DATE_AHEAD);
var ei=document.createElement("input");ei.type="date";ei.max=kbAddDays(kbToday(),KB_DATE_AHEAD);
var sw=kbField("শুরুর তারিখ","kbS",si),ew=kbField("শেষের তারিখ","kbE",ei);
card.appendChild(seg);card.appendChild(sw);card.appendChild(ew);
function setSt(x){
var was=st;st=x;
KB_STATES.forEach(function(y){sb[y].setAttribute("aria-pressed",y===st?"true":"false")});
sw.hidden=st==="want";ew.hidden=st!=="done";
/* বাছাইয়ের সময় তারিখ আপনা-আপনি: আগে ফাঁকা থাকলে আজ; "পড়ব"-এ গেলে মুছে যায় */
if(st==="want"){si.value="";ei.value=""}
else if(was==="want"&&!si.value)si.value=kbToday();
if(st==="done"&&!ei.value)ei.value=kbToday();
if(st!=="done")ei.value=""}
KB_STATES.forEach(function(x){var b=kbEl("button",null,KB_ST_LABEL[x]);b.type="button";sb[x]=b;b.onclick=function(){setSt(x)};seg.appendChild(b)});
var nt=kbEl("small","kb-note","");card.appendChild(nt);
var acts=kbEl("div","acts"),go=kbEl("button","primary","বই যোগ করুন");go.type="button";acts.appendChild(go);card.appendChild(acts);
ni.oninput=function(){var c=kbSameName(ni.value);nt.textContent=c?"এই নামে "+kbBn(c)+"টি বই আগে থেকেই আছে (তবু যোগ করা যাবে)":""};
function reset(){ni.value=ai.value=ti.value=wi.value="";nt.textContent="";setSt("want")}
function submit(){
var r=kbAdd({n:ni.value,a:ai.value,t:ti.value,w:wi.value,st:st,s:si.value,e:ei.value});
if(r.err){toast(r.err);if(!kbStr(ni.value,KB_TITLE)){ni.focus()}return}
toast("\""+r.n+"\" যোগ হয়েছে");reset();
if(typeof onAdd==="function")onAdd(r)}
go.onclick=submit;
ni.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();submit()}};
setSt("want");return card}


/* ───── ধাপ ৪.৩: তিন ভাগে তালিকা আঁকা ─────
   #bkRoot-এ (পাতার ঘর ৪.৯-এ index.html-এ বসবে): উপরে "+ বই যোগ" বোতাম (চাপলে ৪.২-এর ফর্ম খোলে/বন্ধ হয়; একটি বইও না থাকলে ফর্ম খোলাই থাকে),
   তার নিচে তিনটি ভাগের ট্যাব (পড়ছি · পড়ব · শেষ করেছি, প্রতিটির পাশে সংখ্যা), বাছা ভাগের বইয়ের সারি।
   শুরুতে "পড়ছি" ভাগ খোলে, তাতে বই না থাকলে "পড়ব", তাতেও না থাকলে "শেষ করেছি"। বাছা ভাগ মনে থাকে (পাতা বন্ধ না হওয়া পর্যন্ত), বই যোগ করলে ফর্মের অবস্থার ভাগে চলে যায়।
   দেখানোর ক্রম (kbSorted): পড়ছি = শুরুর তারিখ নতুন আগে (তারিখ না থাকলে শেষে); পড়ব = যোগের ক্রমে, পুরোনো আগে; শেষ করেছি = শেষের তারিখ নতুন আগে (তারিখ না থাকলে শেষে)।
   সারিতে: নাম, লেখক, মোট পৃষ্ঠা (জানা থাকলে), কোথায় আছে, তারিখ (পড়ছি: "শুরু …", শেষ: "শেষ …"), রেটিং থাকলে তারা, নোট থাকলে প্রথম দিকটুকু, পড়া পৃষ্ঠা (p) থাকলে "পড়া ১২০/২৫৬"।
   সারি চাপলে কী হবে (পৃষ্ঠা লেখা, বিস্তারিত) ৪.৪-এর কাজ। এখন সারি শুধু দেখায়, kbRowClick নামে একটি হুক রাখা আছে (৪.৪ সেটি বসাবে)।
   kbDraw: অন্য ডিভাইস থেকে কিছু এলে ডাকা হবে (৪.৯-এ সিঙ্ক জুড়লে); ফর্মে লেখা থাকলে ফর্ম মোছে না, শুধু তালিকা নতুন করে আঁকে। */
var kbTab="",kbQuery="",kbFormOpen=null,kbRowClick=function(id){kbToggleRow(id)},kbOpenId="";
var KB_TAB_LABEL={now:"পড়ছি",want:"পড়ব",done:"শেষ করেছি"},KB_TAB_ORDER=["now","want","done"];
var KB_EMPTY={now:"এখন কোনো বই পড়ছেন না",want:"পড়ার তালিকা খালি",done:"এখনো কোনো বই শেষ করা হয়নি"};
function kbSorted(list,st){
var r=list.filter(function(b){return b.st===st});
if(st==="want")return r;
var k=st==="now"?"s":"e";
return r.map(function(b,i){return[b,i]}).sort(function(x,y){
var a=x[0][k]||"",c=y[0][k]||"";
if(a&&!c)return-1;if(!a&&c)return 1;
if(a!==c)return a>c?-1:1;
return x[1]-y[1]}).map(function(x){return x[0]})}
function kbCounts(list){var c={now:0,want:0,done:0};list.forEach(function(b){c[b.st]++});return c}
function kbStars(n){return"★★★★★".slice(0,n)+"☆☆☆☆☆".slice(0,5-n)}
function kbRow(b){
var row=kbEl("div","hrow kb-row"),L=kbEl("span",null,""),t=kbEl("b",null,b.n);
L.appendChild(t);
if(b.a)L.appendChild(kbEl("small",null,b.a));
var meta=[];
if(b.t)meta.push(kbBn(b.t)+" পৃষ্ঠা");
if(b.w)meta.push(b.w);
if(b.st==="now"&&b.s)meta.push("শুরু "+kbBn(b.s));
if(b.st==="done"&&b.e)meta.push("শেষ "+kbBn(b.e));
if(meta.length)L.appendChild(kbEl("small",null,meta.join(" · ")));
if(b.c)L.appendChild(kbEl("small","kb-c",b.c.length>80?b.c.slice(0,80).trim()+"…":b.c));
if(b.st==="now"&&b.t)L.appendChild(kbBar(kbProgCalc(b,kbToday()))); /* ৪.৫ */
row.appendChild(L);
var R=kbEl("em",null,b.r?kbStars(b.r):b.st!=="done"&&b.p?"পড়া "+kbBn(b.p)+(b.t?"/"+kbBn(b.t):""):"");
if(b.r){R.setAttribute("aria-label","রেটিং "+kbBn(b.r)+"/৫")}
row.appendChild(R);
if(typeof kbRowClick==="function"){row.style.cursor="pointer";row.onclick=function(){kbRowClick(b.id)}}
return row}
function kbList(list,st,q){
var items=kbSorted(list,st),box=kbEl("div","card kb-list");
if(!items.length){var e=kbEl("div","empty",null);e.appendChild(kbEl("b",null,q?"খোঁজার সাথে মেলে এমন বই এই ভাগে নেই":KB_EMPTY[st]));box.appendChild(e);return box}
items.forEach(function(b){box.appendChild(kbRow(b));if(b.id===kbOpenId)box.appendChild(kbPanel(b))});return box}
function kbOpen(){kbBuild()}
function kbBuild(){
var R=document.getElementById("bkRoot");if(!R)return;
var list=kbLoad(),cnt=kbCounts(list);
if(!kbTab||!KB_TAB_ORDER.some(function(x){return x===kbTab}))kbTab=cnt.now?"now":cnt.want?"want":cnt.done?"done":"want";
if(kbFormOpen===null)kbFormOpen=!list.length;
R.textContent="";
var top=kbEl("div","hs-add"),ab=kbEl("button","primary",kbFormOpen?"ফর্ম বন্ধ করুন":"+ বই যোগ করুন");ab.type="button";
ab.setAttribute("aria-expanded",kbFormOpen?"true":"false");
ab.onclick=function(){kbFormOpen=!kbFormOpen;kbBuild()};
top.appendChild(ab);R.appendChild(top);
if(kbFormOpen)R.appendChild(kbAddForm(function(b){kbTab=b.st;kbQuery="";kbBuild()}));
if(list.length)R.appendChild(kbSearchBox()); /* ৪.৮ */
var body=kbEl("div","kb-body");R.appendChild(body);kbPaintBody()}
function kbPaintBody(){
var body=document.querySelector("#bkRoot .kb-body");if(!body)return;
body.textContent="";
body.appendChild(kbSummary(kbLoad()));
body.appendChild(kbEl("div","kb-find"));
kbPaintFind()}
/* তিন ট্যাব + তালিকা (খোঁজা মেনে)। খোঁজার ঘর এর বাইরে, তাই লেখার সময় ঘর নতুন করে আঁকা হয় না। */
function kbPaintFind(){
var box=document.querySelector("#bkRoot .kb-find");if(!box)return;
var all=kbLoad(),list=kbFilter(all,kbQuery),cnt=kbCounts(list);box.textContent="";
var seg=kbEl("div","seg kb-tabs");
KB_TAB_ORDER.forEach(function(x){
var b=kbEl("button",null,KB_TAB_LABEL[x]+" "+kbBn(cnt[x]));b.type="button";
b.setAttribute("aria-pressed",x===kbTab?"true":"false");
b.onclick=function(){kbTab=x;kbPaintFind()};seg.appendChild(b)});
box.appendChild(seg);
if(kbQuery.trim()&&!cnt[kbTab]){
var other=KB_TAB_ORDER.filter(function(x){return cnt[x]}).map(function(x){return KB_TAB_LABEL[x]+" ভাগে "+kbBn(cnt[x])+"টি"});
box.appendChild(kbEl("small","kb-hint",other.length?"অন্য ভাগে মিলেছে: "+other.join(", "):"কোনো বই মেলেনি"))}
box.appendChild(kbList(list,kbTab,kbQuery.trim()))}
function kbDraw(){
try{kbHomeUpd()}catch(e){if(typeof logErr==="function")logErr("হোমের বইয়ের কার্ড",e)}
var v=document.getElementById("books"),R=document.getElementById("bkRoot");
if(!v||!v.classList.contains("on")||!R)return;
var ae=document.activeElement;
if(ae&&ae.tagName==="INPUT"&&ae.value&&R.contains(ae))return; /* লেখার মাঝখানে কিছু মোছা হয় না */
var f=R.querySelector(".kb-form"),dirty=false;
if(f)Array.prototype.forEach.call(f.querySelectorAll("input[type=text]"),function(i){if(i.value)dirty=true});
if(dirty)kbPaintBody();else kbBuild()}


/* ───── ধাপ ৪.৪: আজ কত পৃষ্ঠা ─────
   সারিতে চাপলে বইয়ের নিচে ছোট একটি প্যানেল খোলে (আবার চাপলে বন্ধ; একসময় একটিই খোলা): "আজ পড়েছি" সংখ্যার ঘর + দ্রুত বোতাম (+১ +৫ +১০ +২০) + এ পর্যন্ত মোট পড়া।
   ঘর ও বোতাম জিকির ও খতমের মতোই: ঘর ছাড়লে বা Enter চাপলে সংখ্যা বসে, না বদলালে কিছু লেখা হয় না, খালি ঘর = ০ (আজকের পড়া মুছে যায়)।
   হিসাব (kbReadSet): বইয়ের দিনলিপি l-এ আজের তারিখে সংখ্যা বসে, আর এ পর্যন্ত পড়া p সেই পার্থক্যে বাড়ে-কমে (০-র নিচে যায় না)।
     যেমন আজ আগে ২০ ছিল, এখন ৩০ লিখলে p এক্ষুনি ১০ বাড়ে; ১৫ লিখলে ৫ কমে। p আলাদাভাবে সরাসরি ঠিক করা থাকলে (বই বিস্তারিতে, পরে) তার উপরই বাড়ে-কমে, l আর p-র যোগফল মিলতে বাধ্য নয়।
     মোট পৃষ্ঠা (t) জানা থাকলে p তার বেশি হয় না: বেশি লিখলে আজের সংখ্যা ততটুকুতে আটকে যায় যতটুকুতে p ঠিক t হয়, আর জানানো হয়।
   অবস্থা "পড়ব" থাকলে প্রথম পৃষ্ঠা লেখামাত্র "পড়ছি" হয়ে যায় ও শুরুর তারিখ (না থাকলে) আজ বসে; ট্যাবও "পড়ছি"-তে যায়। "পড়ছি" থাকলে অবস্থা বদলায় না; পৃষ্ঠা-সংখ্যা t ছুঁলে "শেষ করেছি" হওয়া ৪.৬-এর কাজ, এখানে শুধু একটি ইঙ্গিত দেখায়। "শেষ করেছি" বইয়েও পৃষ্ঠা লেখা যায় (আবার পড়া), অবস্থা বদলায় না।
   আজকের পড়া কমিয়ে ০ করলে "পড়ছি" থাকা বই আবার "পড়ব" হয় না (ভুল বোতামে যেন বই সরে না যায়)। */
/* বিশুদ্ধ হিসাব (ফাইল পড়ে না, ইনপুট বদলায় না): ফেরত {book: নতুন বই, n: আসলে বসা সংখ্যা, capped: আটকে গেছে কি, moved: "want"→"now" হয়েছে কি} */
function kbReadCalc(b,day,n,now){
var cur=(b.l&&b.l[day])||0;n=Math.max(0,Math.floor(+n)||0);
var capped=false;
if(b.t){var room=Math.max(0,b.t-(b.p||0)),maxN=cur+room;if(n>maxN){n=maxN;capped=true}}
var p=Math.max(0,(b.p||0)+n-cur);
var r={id:b.id,n:b.n,st:b.st,u:now};
["a","t","w","s","e","r","c"].forEach(function(k){if(b[k]!=null)r[k]=b[k]});
var l={};if(b.l)Object.keys(b.l).forEach(function(d){l[d]=b.l[d]});
if(n>0)l[day]=n;else delete l[day];
if(Object.keys(l).length)r.l=l;
if(p)r.p=p;
var moved=false;
if(r.st==="want"&&n>0){r.st="now";moved=true;if(!r.s)r.s=day}
return{book:r,n:n,capped:capped,moved:moved,cur:cur}}
/* বই id, দিন, সংখ্যা → বসানো ও সংরক্ষণ। সফল হলে kbReadCalc-এর ফল, বই না পেলে বা সংরক্ষণ ব্যর্থ হলে null; সংখ্যা না বদলালে ফলে changed:false (কিছু লেখা হয় না) */
function kbReadSet(id,day,n){
var all=kbLoad(),i=-1;
for(var k=0;k<all.length;k++)if(all[k].id===id){i=k;break}
if(i<0||!kbReal(day))return null;
var c=kbReadCalc(all[i],day,n,Date.now());
if(c.n===c.cur){c.changed=false;c.book=all[i];return c}
var nb=kbCleanBook(c.book,dsCut(KB_LOG_DAYS));
if(!nb)return null;
all[i]=nb;
if(!kbSave(all))return null;
c.book=nb;c.changed=true;return c}
function kbReadAdd(id,day,n){
n=Math.floor(+n);if(!isFinite(n))return null;
var b=kbGet(id);if(!b)return null;
return kbReadSet(id,day,((b.l&&b.l[day])||0)+n)}
var KB_QUICK=[1,5,10,20];
function kbReadMsg(c,b){
if(c.capped)return"মোট পৃষ্ঠা "+kbBn(b.t)+" পেরোবে না, তাই "+kbBn(c.n)+"-এ বসানো হলো";
return""}
function kbToggleRow(id){kbOpenId=kbOpenId===id?"":id;kbPaintBody()}
function kbPanel(b){
var day=kbToday(),box=kbEl("div","kb-panel"),cur=(b.l&&b.l[day])||0;
box.appendChild(kbEl("div","lbl","আজ কত পৃষ্ঠা পড়লাম"));
var row=kbEl("div","kb-inrow"),inp=document.createElement("input");
inp.type="text";inp.inputMode="numeric";inp.maxLength=8;inp.autocomplete="off";inp.setAttribute("aria-label","আজ পড়া পৃষ্ঠা");
inp.value=cur?kbBn(cur):"";inp.placeholder="০";
row.appendChild(inp);box.appendChild(row);
var q=kbEl("div","seg kb-quick");
KB_QUICK.forEach(function(x){var bt=kbEl("button",null,"+"+kbBn(x));bt.type="button";bt.onclick=function(ev){ev.stopPropagation();apply(kbReadAdd(b.id,day,x))};q.appendChild(bt)});
box.appendChild(q);
var pr=b.st==="done"?null:kbProgCalc(b,day);
if(pr&&pr.known)box.appendChild(kbBar(pr)); /* ৪.৫ */
var tot=kbEl("small","kb-tot",kbTotText(b));box.appendChild(tot);
if(pr){var est=kbPaceText(pr);if(est)box.appendChild(kbEl("small","kb-est",est))}
box.appendChild(kbFinishBox(b)); /* ৪.৬ */
function apply(c){
if(!c){toast("সংরক্ষণ করা যায়নি");return}
var msg=kbReadMsg(c,c.book);
if(c.moved){kbTab="now";msg=(msg?msg+" · ":"")+"\"পড়ছি\"-তে সরানো হয়েছে"}
else if(c.changed&&c.book.t&&c.book.p>=c.book.t)msg=(msg?msg+" · ":"")+"পুরো বই পড়া হয়েছে, \"শেষ করেছি\" চাপার সময় এসেছে";
if(msg)toast(msg);
kbPaintBody()}
function commit(){
var n=kbPagesRaw(inp.value===""?"":inp.value);
if(n<0){toast("পৃষ্ঠা-সংখ্যা সংখ্যায় লিখুন");inp.value=cur?kbBn(cur):"";return}
if(n===cur)return; /* না বদলালে কিছু নয় (বোতামে চাপার সময় ঘরের blur যেন বোতাম মুছে না ফেলে) */
apply(kbReadSet(b.id,day,n))}
inp.onblur=commit;
inp.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();inp.blur()}};
box.onclick=function(ev){ev.stopPropagation()};
return box}
function kbTotText(b){
var t="এ পর্যন্ত পড়া "+kbBn(b.p||0)+(b.t?" / "+kbBn(b.t)+" পৃষ্ঠা":" পৃষ্ঠা");
if(b.t&&b.p)t+=" · বাকি "+kbBn(Math.max(0,b.t-b.p))+" ("+kbBn(kbProgCalc(b,kbToday()).pct)+"%)";
return t}


/* ───── ধাপ ৪.৫: অগ্রগতির বার ও আনুমানিক শেষের তারিখ ─────
   kbProgCalc(বই, আজ): বিশুদ্ধ হিসাব (ফাইল পড়ে না, বই বদলায় না)। ফেরত:
     known   মোট পৃষ্ঠা (t) জানা আছে কি। না থাকলে বার আঁকা হয় না, শুধু গতি দেখানো যায়
     pct     অগ্রগতি ০–১০০ (পূর্ণসংখ্যা): এ পর্যন্ত পড়া (p) ÷ মোট (t)। ১০০ শুধু সত্যিই সব পড়া হলে, নইলে সর্বোচ্চ ৯৯ (খতমের বারের নিয়মের মতো)
     read    এ পর্যন্ত পড়া (p)         rem   বাকি পৃষ্ঠা (t জানা থাকলে, নইলে ০)
     pace    গড় গতি, পৃষ্ঠা/দিন। হিসাব না হলে ০
     estDays আজের পর আর কত দিন লাগবে (উপরে পূর্ণসংখ্যা), হিসাব না হলে -১
     estEnd  আনুমানিক শেষ তারিখ = আজ + estDays; হিসাব না হলে ""
   গতির নিয়ম: বইয়ের দিনলিপি (l) থেকে, শুরু থেকে আজ পর্যন্ত, কিন্তু সর্বোচ্চ গত KB_PACE_DAYS দিনের জানালায় (পুরোনো ধীর বা বন্ধ থাকা সময় যেন আজকের গতিকে ভুল না করে)।
     শুরু = বইয়ের শুরুর তারিখ (s) আর প্রথম পড়ার দিনের মধ্যে আগেরটি; পড়া-না-হওয়া দিনও ভাগে ধরা হয় (গড় সৎ থাকে)। আজকের পড়াও ধরা, তাই দিন শেষ হওয়ার আগে হিসাব একটু সাবধানি।
     গত KB_PACE_DAYS দিনে কিছু না লেখা থাকলে বা দিনলিপি না থাকলে (শুধু p সরাসরি বসানো) গতি ০, আনুমানিক শেষ নেই।
   বাকি পৃষ্ঠা ধরা হয় t − p দিয়ে (p-ই আসল অবস্থা, কারণ p সরাসরি ঠিক করা যায়)। KB_EST_MAX দিনের বেশি লাগলে আনুমানিক শেষ দেখানো হয় না। */
var KB_PACE_DAYS=30,KB_EST_MAX=3650;
function kbDaysBetween(a,b){var x=a.split("-"),y=b.split("-");return Math.round((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/86400000)}
function kbProgCalc(b,today){
var p=b.p||0,t=b.t||0;
var r={known:!!t,pct:0,read:p,rem:0,pace:0,estDays:-1,estEnd:""};
if(t){r.rem=Math.max(0,t-p);r.pct=r.rem<1?100:Math.min(99,Math.floor(p*100/t))}
var l=b.l||{},days=Object.keys(l).filter(function(d){return d<=today&&l[d]>0}).sort();
if(!days.length)return r;
var from=b.s&&b.s<days[0]?b.s:days[0],win=kbAddDays(today,-(KB_PACE_DAYS-1));
if(from<win)from=win;
var sum=0;days.forEach(function(d){if(d>=from)sum+=l[d]});
if(sum<1)return r;
r.pace=sum/(kbDaysBetween(from,today)+1);
if(!t||r.rem<1)return r;
var n=Math.ceil(r.rem/r.pace);
if(!isFinite(n)||n>KB_EST_MAX)return r;
r.estDays=n;r.estEnd=kbAddDays(today,n);
return r}
/* গতি ও আনুমানিক শেষের লেখা (বাংলায়); দেখানোর কিছু না থাকলে "" */
function kbPaceText(pr){
if(pr.known&&pr.rem<1)return"পুরো বই পড়া হয়েছে";
if(pr.pace<=0)return"পৃষ্ঠা লিখতে থাকলে (গত "+kbBn(KB_PACE_DAYS)+" দিনের গড় থেকে) আনুমানিক শেষের তারিখ দেখা যাবে";
var s="গড়ে দিনে "+kbBn(Math.round(pr.pace*10)/10)+" পৃষ্ঠা";
if(!pr.known)return s+" · মোট পৃষ্ঠা জানা থাকলে আনুমানিক শেষ বলা যাবে";
if(pr.estDays<0)return s+" · এই গতিতে আনুমানিক শেষ বলা যাচ্ছে না";
return s+" · আনুমানিক শেষ "+kbBn(pr.estEnd)+" ("+kbBn(pr.estDays)+" দিন পরে)"}
/* অগ্রগতির বার (খতম ও জিকিরের বারের একই ধাঁচ) */
function kbBar(pr){
var bar=kbEl("div","bar zk-bar kb-bar"),fill=document.createElement("i");
fill.style.width=pr.pct+"%";bar.appendChild(fill);
bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","পড়ার অগ্রগতি");
bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");bar.setAttribute("aria-valuenow",String(pr.pct));
return bar}


/* ───── ধাপ ৪.৬: "শেষ করেছি" চাপলে তারিখ বসা ও রেটিং-নোট নেওয়া ─────
   বইয়ের প্যানেলের নিচে বোতাম: "শেষ করেছি" (পড়ব/পড়ছি বইয়ে) বা "রেটিং ও নোট বদলান" (আগে থেকেই শেষ-করা বইয়ে)। চাপলে ছোট ফর্ম খোলে: শেষের তারিখ (আগে থেকে আজ), ১–৫ তারা (আবার একই তারায় চাপলে রেটিং উঠে যায়), ছোট নোট। তিনটিই ঐচ্ছিক।
   kbFinishCalc(বই, {e,r,c}, আজ, এখন): বিশুদ্ধ হিসাব (ফাইল পড়ে না, বই বদলায় না)। ফেরত {book: নতুন বই} বা {err}।
     st="done" হয়, e বসে। e ফাঁকা থাকলে আজ; বাস্তব তারিখ হতে হবে, আজকের পরে নয়, শুরুর তারিখের (s) আগেও নয়।
     r ফাঁকা বা ০ = রেটিং নেই (আগের রেটিং থাকলে উঠে যায়), নইলে ১..৫। নোট (c) KB_NOTE-এর বেশি হলে ভুল (নীরবে কাটা হয় না); ফাঁকা হলে আগের নোট উঠে যায়।
     মোট পৃষ্ঠা (t) জানা থাকলে এ পর্যন্ত পড়া (p) = t হয় (শেষ করা বইয়ের পড়া পুরো)। t জানা না থাকলে p যা ছিল তা-ই থাকে। দিনলিপি (l) বদলায় না, কারণ কোন দিন কত পড়া হয়েছে তা বানিয়ে লেখা হবে না।
     শুরুর তারিখ (s) না থাকলে নতুন করে বসানো হয় না (আন্দাজে তারিখ বসে না)।
   kbFinish(id, f): বই খুঁজে kbFinishCalc করে সংরক্ষণ। সফল হলে {book, was: আগের অবস্থা}, ভুল হলে {err}, বই না পেলে বা সংরক্ষণ ব্যর্থ হলে {err}। */
function kbFinishCalc(b,f,today,now){
f=f||{};
var e=typeof f.e==="string"&&f.e?f.e:today;
if(!kbReal(e))return{err:"শেষের তারিখ ঠিক নয়"};
if(e>today)return{err:"শেষের তারিখ আজকের পরে হতে পারে না"};
if(b.s&&e<b.s)return{err:"শেষের তারিখ শুরুর ("+kbBn(b.s)+") আগে হতে পারে না"};
var r=0;
if(f.r!=null&&f.r!==""){r=Math.floor(+f.r);if(!(r>=0&&r<=5))return{err:"রেটিং ১ থেকে ৫-এর মধ্যে হতে হবে"}}
var c=kbStr(f.c,100000);
if(c.length>KB_NOTE)return{err:"নোট সর্বোচ্চ "+kbBn(KB_NOTE)+" অক্ষরের হতে পারে"};
var o={id:b.id,n:b.n,st:"done",e:e,u:now};
["a","t","w","s"].forEach(function(k){if(b[k]!=null)o[k]=b[k]});
if(r)o.r=r;
if(c)o.c=c;
var p=b.t?b.t:b.p;if(p)o.p=p;
if(b.l)o.l=b.l;
return{book:o}}
function kbFinish(id,f){
var all=kbLoad(),i=-1;
for(var k=0;k<all.length;k++)if(all[k].id===id){i=k;break}
if(i<0)return{err:"বইটি পাওয়া যায়নি"};
var c=kbFinishCalc(all[i],f,kbToday(),Date.now());
if(c.err)return c;
var nb=kbCleanBook(c.book,dsCut(KB_LOG_DAYS));
if(!nb)return{err:"সংরক্ষণ করা যায়নি"};
var was=all[i].st;
all[i]=nb;
if(!kbSave(all))return{err:"সংরক্ষণ করা যায়নি"};
return{book:nb,was:was}}

/* প্যানেলের নিচের অংশ: বোতাম + লুকানো ফর্ম। ফর্ম খুললে/বন্ধ করলে তালিকা নতুন করে আঁকা হয় না, তাই ঘরে লেখা হারায় না। */
function kbFinishBox(b){
var wrap=kbEl("div","kb-fin"),isDone=b.st==="done",today=kbToday();
var open=kbEl("button","rs kb-finbtn",isDone?"রেটিং ও নোট বদলান":"শেষ করেছি");open.type="button";
var form=kbEl("div","kb-finform");form.hidden=true;
var di=document.createElement("input");di.type="date";di.max=today;if(b.s)di.min=b.s;di.value=isDone&&b.e?b.e:today;
form.appendChild(kbField("শেষের তারিখ","kbFE"+b.id,di));
form.appendChild(kbEl("div","lbl","রেটিং (ঐচ্ছিক)"));
var rate=b.r||0,stars=kbEl("div","kb-stars"),sb=[];
stars.setAttribute("role","group");stars.setAttribute("aria-label","রেটিং");
function paintStars(){sb.forEach(function(x,i){x.setAttribute("aria-pressed",i<rate?"true":"false");x.textContent=i<rate?"★":"☆"})}
for(var i=1;i<=5;i++)(function(v){
var x=kbEl("button",null,"☆");x.type="button";x.setAttribute("aria-label","রেটিং "+kbBn(v)+" তারা");
x.onclick=function(ev){ev.stopPropagation();rate=rate===v?0:v;paintStars()};
sb.push(x);stars.appendChild(x)})(i);
paintStars();form.appendChild(stars);
var ci=kbText(KB_NOTE,"বইটি কেমন লাগল, ছোট নোট");ci.value=b.c||"";
form.appendChild(kbField("নোট (ঐচ্ছিক)","kbFC"+b.id,ci));
var acts=kbEl("div","acts"),no=kbEl("button","ghost","বাতিল"),go=kbEl("button","primary",isDone?"সংরক্ষণ করুন":"শেষ হয়েছে");
no.type=go.type="button";acts.appendChild(no);acts.appendChild(go);form.appendChild(acts);
open.onclick=function(ev){ev.stopPropagation();form.hidden=!form.hidden;open.setAttribute("aria-expanded",form.hidden?"false":"true");if(!form.hidden)di.focus()};
open.setAttribute("aria-expanded","false");
no.onclick=function(ev){ev.stopPropagation();form.hidden=true;open.setAttribute("aria-expanded","false")};
function submit(){
var r=kbFinish(b.id,{e:di.value,r:rate,c:ci.value});
if(r.err){toast(r.err);return}
kbTab="done";kbOpenId="";
toast(r.was==="done"?"বদলানো হয়েছে":"\""+r.book.n+"\" শেষ করা বইয়ের তালিকায় গেছে");
kbPaintBody()}
go.onclick=function(ev){ev.stopPropagation();submit()};
ci.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();submit()}};
wrap.appendChild(open);wrap.appendChild(form);
return wrap}


/* ───── ধাপ ৪.৭: বছরের লক্ষ্য ও সারসংক্ষেপ ─────
   তালিকার উপরে একটি কার্ড (তিন ভাগের ট্যাবের উপরে): "এ বছর · ২০২৬", কয়টি বই শেষ হলো, তার মোট পৃষ্ঠা, গড় রেটিং (রেটিং দেওয়া বই থাকলে)। লক্ষ্য ঠিক করা থাকলে অগ্রগতির বার, বাকি বই, বছর শেষ হতে কত দিন, আর এখনকার গতিতে এগিয়ে না পিছিয়ে।
   কোন বই কোন বছরের: শেষের তারিখ (e) যে বছরে। শেষ-করা বইয়ে তারিখ না থাকলে কোনো বছরেই ধরা হয় না, কার্ড সেটা জানিয়ে দেয়। মোট পৃষ্ঠা = শেষ-করা বইগুলোর মোট পৃষ্ঠা (t)-র যোগ; t জানা না থাকলে সেই বই পৃষ্ঠার যোগে ধরা হয় না, কার্ড তা-ও জানায়।
   kbYearStats(তালিকা, বছর): বিশুদ্ধ হিসাব। ফেরত {year, count, pages, noPages (t ছাড়া কয়টি), rated, avg (০ = নেই), noDate (তারিখ ছাড়া শেষ-করা, সব বছরের)}।
   kbGoalCalc(stats, লক্ষ্য, আজ): বিশুদ্ধ। ফেরত {pct (শুধু লক্ষ্য সত্যিই পূর্ণ হলে ১০০, নইলে সর্বোচ্চ ৯৯), left, daysLeft (আজসহ বছরের শেষ পর্যন্ত), every (বাকি বই ÷ বাকি দিন, মানে প্রতি কত দিনে একটি; না হলে ০), diff (সংখ্যা − বছরের আনুপাতিক প্রত্যাশা)}।
   kbSetGoal(বছর, n): n=০ বা ফাঁকা হলে লক্ষ্য মোছে; ১..KB_GOAL_MAX-এর বাইরে ভুল। সফল হলে {goal:n}, নইলে {err}। শুধু "এ বছর" দেখানো হয়, আগের বছরের কার্ড এখন নেই। */
function kbYearStats(list,year){
var r={year:year,count:0,pages:0,noPages:0,rated:0,avg:0,noDate:0},sum=0;
list.forEach(function(b){
if(b.st!=="done")return;
if(!b.e){r.noDate++;return}
if(b.e.slice(0,4)!==year)return;
r.count++;
if(b.t)r.pages+=b.t;else r.noPages++;
if(b.r){r.rated++;sum+=b.r}});
if(r.rated)r.avg=Math.round(sum/r.rated*10)/10;
return r}
function kbGoalCalc(st,goal,today){
var y=+today.slice(0,4),end=y+"-12-31",start=y+"-01-01";
var left=Math.max(0,goal-st.count),total=kbDaysBetween(start,end)+1,passed=kbDaysBetween(start,today)+1;
var daysLeft=Math.max(0,kbDaysBetween(today,end)+1);
return{pct:left<1?100:Math.min(99,Math.floor(st.count*100/goal)),left:left,daysLeft:daysLeft,
every:left>0&&daysLeft>0?Math.round(daysLeft/left):0,diff:st.count-goal*passed/total}}
function kbGoalRaw(raw){var t=kbAscii(raw==null?"":raw).replace(/[\s,\u060C]/g,"");if(t==="")return 0;if(!/^\d{1,4}$/.test(t))return-1;var n=+t;return n<=KB_GOAL_MAX?n:-1}
function kbSetGoal(year,n){
n=Math.floor(+n);
if(!/^\d{4}$/.test(year)||!(n>=0&&n<=KB_GOAL_MAX))return{err:"লক্ষ্য ০ থেকে "+kbBn(KB_GOAL_MAX)+"-এর মধ্যে লিখুন"};
var g=kbGoals();
if(n>0)g[year]=n;else delete g[year];
if(!kbSave(kbLoad(),g))return{err:"সংরক্ষণ করা যায়নি"};
return{goal:n}}
function kbGoalText(gc,goal){
if(gc.left<1)return"এ বছরের লক্ষ্য পূর্ণ হয়েছে";
var s="বাকি "+kbBn(gc.left)+"টি বই";
if(gc.daysLeft>0)s+=" · বছর শেষ হতে "+kbBn(gc.daysLeft)+" দিন";
s+=gc.diff>=1?" · এগিয়ে আছেন":gc.diff<=-3?" · পিছিয়ে আছেন":gc.diff<=-1?" · একটু পিছিয়ে আছেন":" · ঠিক গতিতে আছেন";
if(gc.every>0)s+=" (গড়ে প্রতি "+kbBn(gc.every)+" দিনে একটি)";
return s}
var kbGoalOpen=false;
function kbKpi(lab,val){var k=kbEl("div","kpi");k.appendChild(kbEl("small",null,lab));k.appendChild(kbEl("b",null,val));return k}
function kbSummary(list){
var today=kbToday(),year=today.slice(0,4),st=kbYearStats(list,year),goal=kbGoals()[year]||0;
var card=kbEl("div","card kb-sum");
card.appendChild(kbEl("div","lbl","এ বছর · "+kbBn(year)));
var k=kbEl("div","kpis");
k.appendChild(kbKpi("শেষ করেছি",kbBn(st.count)+"টি"));
k.appendChild(kbKpi("মোট পৃষ্ঠা",kbBn(st.pages)));
card.appendChild(k);
var notes=[];
if(st.avg)notes.push("গড় রেটিং "+kbBn(st.avg)+"/৫");
if(st.noPages)notes.push(kbBn(st.noPages)+"টি বইয়ের মোট পৃষ্ঠা জানা নেই, তাই পৃষ্ঠার যোগে ধরা হয়নি");
if(st.noDate)notes.push(kbBn(st.noDate)+"টি শেষ-করা বইয়ে শেষের তারিখ নেই, তাই কোনো বছরে ধরা হয়নি");
notes.forEach(function(t){card.appendChild(kbEl("small",null,t))});
if(goal){
var gc=kbGoalCalc(st,goal,today);
card.appendChild(kbEl("div","lbl","লক্ষ্য: "+kbBn(goal)+"টি বই · "+kbBn(st.count)+"/"+kbBn(goal)));
card.appendChild(kbBar({pct:gc.pct}));
card.appendChild(kbEl("small","kb-est",kbGoalText(gc,goal)))}
var gb=kbEl("button","rs kb-goalbtn",goal?"লক্ষ্য বদলান":"এ বছরের লক্ষ্য ঠিক করুন");gb.type="button";
gb.setAttribute("aria-expanded",kbGoalOpen?"true":"false");
gb.onclick=function(){kbGoalOpen=!kbGoalOpen;kbPaintBody()};
card.appendChild(gb);
if(kbGoalOpen){
var row=kbEl("div","kb-goalrow"),inp=document.createElement("input");
inp.type="text";inp.inputMode="numeric";inp.maxLength=6;inp.autocomplete="off";
inp.placeholder="কয়টি বই, যেমন: ১২";inp.setAttribute("aria-label","এ বছরের বইয়ের লক্ষ্য");
inp.value=goal?kbBn(goal):"";row.appendChild(inp);
var acts=kbEl("div","acts"),ok=kbEl("button","primary","সংরক্ষণ করুন");ok.type="button";acts.appendChild(ok);
if(goal){var rm=kbEl("button","ghost","লক্ষ্য মুছুন");rm.type="button";rm.onclick=function(){save(0)};acts.insertBefore(rm,ok)}
row.appendChild(acts);card.appendChild(row);
function save(n){
var r=kbSetGoal(year,n);
if(r.err){toast(r.err);return}
toast(r.goal?"লক্ষ্য "+kbBn(r.goal)+"টি বই":"লক্ষ্য মোছা হয়েছে");
kbGoalOpen=false;kbPaintBody()}
function go(){var n=kbGoalRaw(inp.value);if(n<0){toast("লক্ষ্য ১ থেকে "+kbBn(KB_GOAL_MAX)+"-এর মধ্যে সংখ্যায় লিখুন");return}save(n)}
ok.onclick=go;
inp.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();go()}}}
return card}


/* ───── ধাপ ৪.৮: নাম বা লেখক দিয়ে খোঁজা ─────
   বইয়ের তালিকার উপরে (বই যোগের ফর্মের নিচে) একটি খোঁজার ঘর; অন্তত একটি বই থাকলে দেখা যায়। লেখার সাথে সাথে তিন ভাগেরই বই ছেঁকে যায়: ট্যাবের সংখ্যাগুলো মেলা বইয়ের সংখ্যা দেখায়, আর বর্তমান ভাগে কিছু না মিললে অন্য কোন ভাগে মিলেছে তা জানায় (ট্যাব নিজে নিজে বদলায় না)। "✕" চাপলে খোঁজা মুছে সব ফিরে আসে। বই যোগ করলে খোঁজা মুছে যায়, যাতে নতুন বই লুকিয়ে না থাকে।
   মেলানোর নিয়ম (kbMatch): বইয়ের নাম ও লেখকের নাম মিলিয়ে একটি লেখা ধরা হয়; খোঁজার লেখা স্পেসে ভাগ হয়ে প্রতিটি অংশ ওই লেখায় কোথাও থাকলেই মেলে (সব অংশ লাগবে, ক্রম নয়)। ইংরেজি বড়-ছোট হাতের অক্ষর ধরা হয় না, বাংলা ও ইংরেজি অঙ্ক এক ধরা হয়, ZWJ/ZWNJ উপেক্ষা হয়, ড়/ঢ়/য় আলাদা বা যুক্ত যেভাবেই লেখা হোক মেলে। "কোথায় আছেন" ঘরে খোঁজা হয় না। ফাঁকা খোঁজায় সব বই।
   kbNorm(লেখা), kbMatch(বই, খোঁজা), kbFilter(তালিকা, খোঁজা): বিশুদ্ধ, ফাইল বা পর্দা ছোঁয় না। */
function kbNorm(t){return kbAscii(String(t==null?"":t)).normalize("NFC").toLowerCase().replace(/[\u200c\u200d]/g,"").replace(/\s+/g," ").trim()}
function kbMatch(b,q){
var parts=kbNorm(q).split(" ").filter(Boolean);
if(!parts.length)return true;
var hay=kbNorm(b.n+" "+(b.a||""));
return parts.every(function(x){return hay.indexOf(x)>=0})}
function kbFilter(list,q){return kbNorm(q)?list.filter(function(b){return kbMatch(b,q)}):list}
function kbSearchBox(){
var wrap=kbEl("div","hs-find kb-search"),inp=document.createElement("input");
inp.type="search";inp.maxLength=60;inp.autocomplete="off";inp.placeholder="নাম বা লেখক দিয়ে খুঁজুন";
inp.setAttribute("aria-label","বইয়ের নাম বা লেখক দিয়ে খুঁজুন");inp.value=kbQuery;
var x=kbEl("button","kb-clear","✕");x.type="button";x.setAttribute("aria-label","খোঁজা মুছুন");x.hidden=!kbQuery;
inp.oninput=function(){kbQuery=inp.value;x.hidden=!kbQuery;kbPaintFind()};
x.onclick=function(){kbQuery="";inp.value="";x.hidden=true;kbPaintFind();inp.focus()};
wrap.appendChild(inp);wrap.appendChild(x);return wrap}


/* ───── ধাপ ৪.৯.২: হোমের কার্ড ─────
   kbHomeCard() হোমের ছোট কার্ড (home.js ডাকে, "হোম সাজান"-এর "বই পড়া" দিয়ে চালু/বন্ধ); চাপলে #books পাতা খোলে।
   কার্ডে: ডানে এ বছরের হিসাব (লক্ষ্য থাকলে "এ বছর ৩/১২", না থাকলে শেষ করা বই থাকলে "এ বছর ৩টি"), মাঝে এখন যে বই পড়ছেন তার নাম (একাধিক হলে সবচেয়ে নতুন শুরু করাটি), মোট পৃষ্ঠা জানা থাকলে অগ্রগতির বার, নিচে ছোট লাইনে পড়া পৃষ্ঠা, আজ কত পড়া হয়েছে (০ হলে লেখা হয় না) ও আনুমানিক শেষের তারিখ। আরও বই পড়ছেন থাকলে তার সংখ্যা।
   কিছু না পড়ার সময় কার্ড লুকায় না (জিকিরের কার্ডের মতোই): বই না থাকলে "প্রথম বইটি যোগ করুন", পড়ছি ফাঁকা কিন্তু পড়ব-তে আছে তো সেই সংখ্যা, নইলে শেষ করা বইয়ের সংখ্যা।
   kbHomeInfo(তালিকা, লক্ষ্য {বছর:সংখ্যা}, আজ): বিশুদ্ধ হিসাব। ফেরত {k: ডানের লেখা, n: মাঝের লাইন, s: নিচের লাইন, pr: অগ্রগতি (kbProgCalc-এর ফল) বা null}।
   kbHomeUpd(): কার্ড হোমে থাকলে লেখা ও বার নতুন করে বসায় (kbDraw-এর শুরুতে ডাকা হয়, তাই অন্য ডিভাইস থেকে ডেটা এলে সিঙ্কের পর হালনাগাদ হবে)। */
function kbHomeInfo(list,goals,today){
var year=today.slice(0,4),st=kbYearStats(list,year),goal=goals[year]||0;
var now=kbSorted(list,"now"),cnt=kbCounts(list),r={k:"",n:"",s:"",pr:null};
r.k=goal?"এ বছর "+kbBn(st.count)+"/"+kbBn(goal):st.count?"এ বছর "+kbBn(st.count)+"টি":"";
if(now.length){
var b=now[0],pr=kbProgCalc(b,today),s=[];
r.n=b.n;if(b.t)r.pr=pr;
s.push(pr.read||b.t?"পড়া "+kbBn(pr.read)+(b.t?"/"+kbBn(b.t):"")+" পৃষ্ঠা":"এখনো পৃষ্ঠা লেখা হয়নি");
var td=b.l&&b.l[today]||0;
if(td>0)s.push("আজ "+kbBn(td));
if(pr.estEnd)s.push("আনুমানিক শেষ "+kbBn(pr.estEnd));
if(now.length>1)s.push("আরও "+kbBn(now.length-1)+"টি পড়ছেন");
r.s=s.join(" · ");return r}
if(!list.length){r.n="প্রথম বইটি যোগ করুন";r.s="পড়ব, পড়ছি ও শেষ করেছি, তিন ভাগে হিসাব";return r}
r.n="এখন কোনো বই পড়ছেন না";
r.s=cnt.want?"পড়ার তালিকায় "+kbBn(cnt.want)+"টি বই":"শেষ করেছেন "+kbBn(cnt.done)+"টি বই";
return r}
function kbHomeCard(){
var a=kbEl("a","card hm hm-bk"),t=kbEl("div","hm-top"),k=kbEl("small",null,"");
a.href="#books";a.id="hmBk";
t.appendChild(kbEl("b",null,"বই পড়া"));k.id="hmBkK";t.appendChild(k);a.appendChild(t);
var n=kbEl("div","hm-bk-n","");n.id="hmBkN";a.appendChild(n);
var b=kbEl("div",null,"");b.id="hmBkB";a.appendChild(b);
var s=kbEl("small","hm-bk-s","");s.id="hmBkS";a.appendChild(s);
kbHomeUpd();return a}
function kbHomeUpd(){
var n=document.getElementById("hmBkN"),s=document.getElementById("hmBkS"),k=document.getElementById("hmBkK"),b=document.getElementById("hmBkB");
if(!n||!s||!k||!b)return;
var i=kbHomeInfo(kbLoad(),kbGoals(),kbToday());
k.textContent=i.k;n.textContent=i.n;s.textContent=i.s;
b.textContent="";if(i.pr)b.appendChild(kbBar(i.pr))}


/* ───── ধাপ ৪.৯.৩: ব্যাকআপ (account.js ডাকে, জিকির ও রোজার zkBackup/rzBackup-এর মতো) ─────
   ব্যাকআপ ফাইলের "books" অংশ: {b: বইয়ের তালিকা, y: বছরের লক্ষ্য}। ফোনের চাবি amarKajBooks-এর পুরো লেখাই (দুটি অংশ), যেটিতে কিছু নেই সেই অংশ বাদ; দুটিই খালি হলে "books" ঘরই থাকে না।
   kbBackup(): ফাইলে যাওয়ার তথ্য (ফোনের তথ্য ছোঁয় না)।
   kbBackupClean(n): ফাইল থেকে আসা তথ্য ছেঁকে নেওয়া (বই, লক্ষ্য দুটিই আগের মতো যাচাই হয়, ৫০০ বইয়ের সীমা, অবাস্তব তারিখ বাদ); কিছু না থাকলে null।
   kbSnap()/kbUnsnap(s): ফেরানোর আগের অবস্থা হুবহু রাখা ও "ফিরিয়ে নিন"-এ ফেরানো।
   kbRestore(n, mode): ফল = কয়টি জিনিস বদলাল (০ হলে কিছু লেখা হয় না)।
     "merge" (মিলিয়ে নিন): এখন নেই এমন বই যোগ হয়; দুই জায়গাতেই থাকা বইয়ে যেটি নতুন (u বড়) সেটি থাকে, সমান হলে এখনকারটিই। বছরের লক্ষ্যে ফাইলের যে বছরের লক্ষ্য এখন নেই সেটি যোগ হয়; এখনকার লক্ষ্য বদলায় না।
     "replace" (সব বদলে দিন): ফাইলে বই থাকলে এখনকার সব বই সরে ফাইলের বই বসে; ফাইলে লক্ষ্য থাকলে লক্ষ্যও ফাইলের। ফাইলে যে অংশ নেই সেটি যেমন আছে তেমনই থাকে। */
function kbBackup(){
var o={},b=kbLoad(),y=kbGoals();
if(b.length)o.b=b;
if(Object.keys(y).length)o.y=y;
return o}
function kbBackupClean(n){
if(!n||typeof n!=="object"||Array.isArray(n))return null;
var o={},b=kbCleanList(n.b,dsCut(KB_LOG_DAYS)),y=kbGoalsClean(n.y);
if(b.length)o.b=b;
if(Object.keys(y).length)o.y=y;
return Object.keys(o).length?o:null}
function kbSnap(){var s={};try{s[KB_LS]=localStorage.getItem(KB_LS)}catch(e){s[KB_LS]=null}return s}
function kbUnsnap(s){
try{Object.keys(s).forEach(function(k){if(s[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,s[k])})}catch(e){if(typeof logErr==="function")logErr("বইয়ের তথ্য ফেরানো",e)}
kbSyncUI()}
function kbSyncUI(){
try{kbDraw()}catch(e){if(typeof logErr==="function")logErr("বইয়ের পাতা আঁকা",e)}
try{if(typeof homeDraw==="function")homeDraw()}catch(e){}}
function kbRestore(n,mode){
if(!n)return 0;var ch=0;
try{
var list=kbLoad(),goals=kbGoals();
if(n.b){
if(mode==="replace"){list=n.b;ch+=n.b.length}
else{
var ix={};list.forEach(function(b,i){ix[b.id]=i});
n.b.forEach(function(b){
if(ix[b.id]===undefined){list.push(b);ix[b.id]=list.length-1;ch++}
else if((b.u||0)>(list[ix[b.id]].u||0)){list[ix[b.id]]=b;ch++}})}}
if(n.y){
if(mode==="replace"){goals=n.y;ch+=Object.keys(n.y).length}
else Object.keys(n.y).forEach(function(k){if(!goals[k]){goals[k]=n.y[k];ch++}})}
if(ch&&!kbSave(list,goals))ch=0
}catch(e){if(typeof logErr==="function")logErr("বইয়ের তথ্য ফেরানো",e);ch=0}
kbSyncUI();return ch}
