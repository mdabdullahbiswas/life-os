/* আমার কাজ · roza.js — নফল রোজা ক্যালেন্ডার
   ধাপ ২.১: রোজার দিনের নিয়মের তালিকা RZ_RULES। ধাপ ২.২: রোজা রাখা নিষিদ্ধ দিনের আলাদা তালিকা RZ_FORBID। ধাপ ২.৩: তারিখ থেকে নিয়ম ফেরত rzInfo, ধাপ ২.৪: টিকের ডেটা ও সিঙ্ক, ধাপ ২.৫: মাসের ক্যালেন্ডার (#roza পাতা), ধাপ ২.৬: দিনে চাপলে বিস্তারিত ও টিক, ধাপ ২.৭: মাস ও বছরের গণনা, টানা সপ্তাহ, ধাপ ২.৮: হোমের "আজকের নফল রোজা" কার্ড ও সেহরির আগের রাতের ঐচ্ছিক রিমাইন্ডার।
   একটি নিয়ম = { id, bn, grp, w, m, d, n }
     id   নিয়মের ছোট নাম (A-Z a-z 0-9 _, ২৪ অক্ষরের মধ্যে)। একবার দিলে আর বদলানো হবে না।
     bn   পাতায় দেখানোর নাম, grp: ক্যালেন্ডারের রঙ ও গণনার ভাগ ("week" সাপ্তাহিক, "month" প্রতি হিজরি মাসের, "year" বছরের নির্দিষ্ট দিন)
     w    সপ্তাহের বার, JS-এর মতো (০ রবি, ১ সোম … ৬ শনি); থাকলে হিজরি তারিখ দেখা হয় না
     m    হিজরি মাস (১ মুহাররম … ১২ জিলহজ); না থাকলে প্রতি মাস
     d    হিজরি তারিখ: [শুরু, শেষ] (দুটোসহ) বা একটি দিন [দিন, দিন]
     n    ছোট বিবরণ
   হিজরি তারিখ আসবে prayer-extra.js-এর pxHijri(দিন) থেকে ({y, m, d}), যেটি হিসাব করা, চাঁদ দেখা নয়। তাই কোনো দিন ১ দিন এদিক-ওদিক হতে পারে; নামাজের সেটিংয়ের "হিজরি মেলানো" দিয়ে ঠিক করা যাবে।
   সতর্কতা: তালিকাটা সাধারণ প্রচলিত নিয়ম অনুযায়ী লেখা। চালু করার আগে আপনার বিশ্বাসযোগ্য কোনো বই বা আলেম থেকে একবার মিলিয়ে নেবেন। */
var RZ_RULES=[
{id:"mon",bn:"সোমবারের রোজা",grp:"week",w:1,n:"প্রতি সোমবার।"},
{id:"thu",bn:"বৃহস্পতিবারের রোজা",grp:"week",w:4,n:"প্রতি বৃহস্পতিবার।"},
{id:"bid",bn:"আইয়ামে বীজ",grp:"month",d:[13,15],n:"প্রতি হিজরি মাসের ১৩, ১৪ ও ১৫ তারিখ। জিলহজের ১৩ তারিখ তাশরিকের দিন বলে নিষিদ্ধ, তাই সেদিন বাদ যাবে (২.২)।"},
{id:"arafa",bn:"আরাফার দিনের রোজা",grp:"year",m:12,d:[9,9],n:"৯ জিলহজ। হজে যাঁরা আরাফায় আছেন তাঁদের জন্য নয়।"},
{id:"ashura",bn:"আশুরার রোজা",grp:"year",m:1,d:[10,10],n:"১০ মুহাররম। সঙ্গে ৯ বা ১১ মুহাররমও রাখার কথা এসেছে।"},
{id:"tasua",bn:"তাসুআ (আশুরার আগের দিন)",grp:"year",m:1,d:[9,9],n:"৯ মুহাররম, আশুরার সঙ্গে মিলিয়ে রাখার জন্য।"},
{id:"shawwal6",bn:"শাওয়ালের ছয় রোজা",grp:"year",m:10,d:[2,30],n:"ঈদুল ফিতরের পর (২ শাওয়াল থেকে মাসের শেষ) যেকোনো ছয় দিন; টানা বা আলাদা, দুভাবেই চলে।"}
];

/* ───── ধাপ ২.২: নিষিদ্ধ দিন ─────
   এই দিনগুলোতে নফল রোজা রাখা যায় না। ক্যালেন্ডারে আলাদা রঙে "নিষিদ্ধ" দেখাবে, আর কোনো রোজার নিয়মের সঙ্গে মিলে গেলেও নিষিদ্ধই জিতবে (যেমন ১৩ জিলহজ আইয়ামে বীজে পড়লেও নিষিদ্ধ)।
   গঠন RZ_RULES-এর মতোই, শুধু w ও grp নেই: { id, bn, m, d: [শুরু, শেষ], n }। এই তালিকায় সবসময় মাস (m) দেওয়া থাকে।
   এখানে শুধু "নিষিদ্ধ" দিন; কোনো একটি বারকে (যেমন শুধু শুক্রবার বা শুধু শনিবার) একা রোজার জন্য বেছে নেওয়া অপছন্দের বলে আলেমদের মত আছে, কিন্তু সেটা নিষেধ নয়, তাই এখানে রাখা হয়নি। চালু করার আগে এটাও আপনার বিশ্বাসযোগ্য বই বা আলেম থেকে মিলিয়ে নেবেন। */
var RZ_FORBID=[
{id:"eidfitr",bn:"ঈদুল ফিতর",m:10,d:[1,1],n:"১ শাওয়াল। এদিন রোজা রাখা নিষিদ্ধ।"},
{id:"eidadha",bn:"ঈদুল আজহা",m:12,d:[10,10],n:"১০ জিলহজ। এদিন রোজা রাখা নিষিদ্ধ।"},
{id:"tashreeq",bn:"তাশরিকের দিন",m:12,d:[11,13],n:"১১, ১২ ও ১৩ জিলহজ। এই তিন দিন রোজা রাখা নিষিদ্ধ।"}
];

/* ───── ধাপ ২.৩: একটি তারিখে কী রোজা বা নিষেধ ─────
   rzInfo(দিন, shift)  দিন = Date বা "২০২৬-১১-১১" ধরনের লেখা (ইংরেজি সংখ্যায়)। shift ঐচ্ছিক: মাগরিবের পর "আজ"-এর জন্য ১ দিতে পারেন (pxHijri-র মতো)।
   ফেরত: { date, h:{y,m,d}, forbid, rules, blocked, nafl }
     h        হিজরি তারিখ (pxHijri থেকে, নামাজের "হিজরি মেলানো" সেটিং মেনে)
     forbid   নিষিদ্ধ দিনের এন্ট্রি (RZ_FORBID-এর একটি) বা null
     rules    ওই দিনের রোজার নিয়মগুলো (RZ_RULES-এর এন্ট্রি); নিষিদ্ধ দিনে সবসময় খালি, কারণ নিষেধ জেতে
     blocked  নিষেধের কারণে বাদ পড়া নিয়ম (যেমন ১৩ জিলহজে আইয়ামে বীজ), শুধু বিবরণ দেখানোর জন্য
     nafl     true মানে আজ নফল রোজার দিন (নিয়ম আছে ও নিষিদ্ধ নয়)
   দিন ভুল হলে বা হিজরি হিসাব না চললে null (কিছু ভাঙে না)। */
function rzDate(x){
if(x instanceof Date)return isNaN(x.getTime())?null:new Date(x.getFullYear(),x.getMonth(),x.getDate());
if(typeof x!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x))return null;
var p=x.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]);
return d.getFullYear()===+p[0]&&d.getMonth()===+p[1]-1&&d.getDate()===+p[2]?d:null}
function rzFits(r,wd,h){
if(r.w!==undefined&&r.w!==null)return r.w===wd;
if(r.m&&r.m!==h.m)return false;
return !!r.d&&h.d>=r.d[0]&&h.d<=r.d[1]}
function rzInfo(day,shift){
var d=rzDate(day);if(!d||typeof pxHijri!=="function")return null;
var h;try{h=pxHijri(d,shift||0)}catch(e){if(typeof logErr==="function")logErr("রোজার হিজরি তারিখ",e);return null}
if(!h||!(h.m>=1&&h.m<=12))return null;
var wd=d.getDay(),fb=null,m=[];
RZ_FORBID.forEach(function(r){if(!fb&&rzFits(r,wd,h))fb=r});
RZ_RULES.forEach(function(r){if(rzFits(r,wd,h))m.push(r)});
var ds=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);
return{date:ds,h:{y:h.y,m:h.m,d:h.d},forbid:fb,rules:fb?[]:m,blocked:fb?m:[],nafl:!fb&&m.length>0}}

/* ───── ধাপ ২.৪: টিকের ডেটা ("রেখেছি") ও সিঙ্ক ─────
   ফোনের localStorage-এর চাবি amarKajRoza: {"২০২৬-১১-১২": {"r": 1}, ...}
   দিন → "r" = ১ (রেখেছি)। না রাখলে দিনটাই থাকে না, খালি দিনও থাকে না। "r" নামটা একবার দিলে বদলানো হবে না, কারণ সিঙ্কে এই নামেই যায়।
   RZ_DAYS দিনের পুরোনো টিক সংরক্ষণের সময় মুছে যায়, সিঙ্কও একই সীমা মানে।
   rzOn(দিন) রেখেছি কি না, rzTick(দিন, on) টিক দেওয়া/তোলা। ভবিষ্যতের দিনে টিক দেওয়া যায় না।
   যেকোনো দিনে টিক দেওয়া যায়, নফল রোজার দিন না হলেও (যেমন কেউ নিজে থেকে অন্য দিনে রাখলে); নিষিদ্ধ দিনে টিক দেওয়ার বাধা পরের ধাপে (২.৬) পাতায় আসবে। */
var RZ_LS="amarKajRoza",RZ_DAYS=400;
function rzClean(o,cut){
var r={};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
Object.keys(o).forEach(function(d){
if(!dsDayOk(d)||(cut&&d<cut)||!o[d]||typeof o[d]!=="object"||Array.isArray(o[d])||!o[d].r)return;
r[d]={r:1}});
return r}
function rzLoad(){return rzClean(dsLs(RZ_LS))}
function rzSave(o){
try{localStorage.setItem(RZ_LS,JSON.stringify(rzClean(o,dsCut(RZ_DAYS))));return true}
catch(e){if(typeof logErr==="function")logErr("রোজা সংরক্ষণ",e);return false}}
function rzOn(d){return !!rzLoad()[d]}
/* সফল হলে নতুন অবস্থা (true/false) ফেরত দেয়; দিন ভুল, ভবিষ্যতের, RZ_DAYS-এর চেয়ে পুরোনো বা সংরক্ষণ ব্যর্থ হলে null (কিছু বদলায় না) */
function rzTick(d,on){
if(!dsDayOk(d)||!rzDate(d)||d>ymd(new Date())||d<dsCut(RZ_DAYS))return null;
var all=rzLoad(),cur=!!all[d];on=!!on;
if(on===cur)return cur;
if(on)all[d]={r:1};else delete all[d];
return rzSave(all)?on:null}

/* সব ডিভাইসে মেলানো: রো "__roza-দিন"। অন্য ডিভাইস থেকে টিক এলে রোজার পাতা (rzDraw, ২.৫-এ আসবে) নতুন করে আঁকা হয় */
dsReg({id:"roza",name:"নফল রোজা",ls:RZ_LS,num:false,days:RZ_DAYS,redraw:function(){if(typeof rzDraw==="function")rzDraw()}});

/* ───── ধাপ ২.৫: মাসের ক্যালেন্ডার ─────
   #roza পাতা (index.html-এর rzRoot)। ইংরেজি মাসের ছক (রবি থেকে শনি); প্রতি ঘরে ইংরেজি তারিখ, নিচে ছোট করে হিজরি তারিখ, আর চিহ্ন:
     সবুজ   সাপ্তাহিক নফল (সোম-বৃহস্পতি)
     বেগুনি  বিশেষ দিন (আইয়ামে বীজ, আরাফা, আশুরা, তাসুআ, শাওয়ালের ছয়)
     লাল    নিষিদ্ধ (দুই ঈদ ও তাশরিক), এই দিনে নিয়ম থাকলেও নিষিদ্ধই দেখায়
     ✓       রেখেছি (rzOn)
   রং ছাড়াও প্রতিটি ঘরের aria-label-এ পুরো কথা থাকে (রঙ না দেখলেও বোঝা যায়)। হিজরি তারিখ rzInfo থেকে, প্রতিটি ঘরে সাধারণ হিসাবে (মাগরিবের পর পরের দিন ধরা হয় না)।
   ঘর এখন বোতাম: চাপলে নিচে ওই দিনের বিস্তারিত ও "রেখেছি" টিক আসে (২.৬)। */
var RZ_WD=["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"],
RZ_GM=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"],
RZ_HMN=["মুহাররম","সফর","রবিউল আউয়াল","রবিউস সানি","জমাদিউল আউয়াল","জমাদিউস সানি","রজব","শাবান","রমজান","শাওয়াল","জিলকদ","জিলহজ"],
RZ_VIEW={y:0,m:0};
function rzBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
function rzEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function rzYmd(y,m,d){var x=new Date(y,m,d);return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2)}
/* একটি ঘরের বিবরণ: {cls, txt} */
function rzCellInfo(inf,ticked){
var cls="",t=[];
if(inf.forbid){cls="rz-fb";t.push("নিষিদ্ধ: "+inf.forbid.bn)}
else if(inf.rules.length){
var sp=inf.rules.some(function(r){return r.grp!=="week"});
cls=sp?"rz-sp":"rz-wk";inf.rules.forEach(function(r){t.push(r.bn)})}
if(ticked)t.push("রেখেছি");
return{cls:cls,txt:t.join(", ")}}
/* ───── ধাপ ২.৬: দিনে চাপলে বিস্তারিত ও "রেখেছি" টিক ─────
   RZ_SEL = বাছা দিন ("২০২৬-১১-১২" বা খালি)। পাতা খুললে আজ বাছা থাকে; অন্য মাসে গেলে বাছা দিন সেই মাসের না হলে খালি।
   টিকের নিয়ম (শুধু পাতায়; rzTick নিজে এগুলো দেখে না):
     ভবিষ্যতের দিন → টিক দেওয়া যায় না
     নিষিদ্ধ দিন → নতুন টিক দেওয়া যায় না (আগে থেকে টিক থাকলে তোলা যায়)
     নফল রোজার দিন না হলেও টিক দেওয়া যায় (কেউ নিজে অন্য দিনে রাখলে) */
var RZ_SEL="";
function rzCanTick(ds,inf,on){
if(ds>rzYmd(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()))return"ভবিষ্যতের দিনে টিক দেওয়া যায় না";
if(inf&&inf.forbid&&!on)return"এই দিনে রোজা রাখা নিষিদ্ধ, তাই টিক দেওয়া যায় না";
return""}
/* ঘর নতুন করে রং করা: ক্লাস, টিক-চিহ্ন, aria-label */
function rzPaint(c){
var ds=c.rzDs,inf=rzInfo(ds),tk=rzOn(ds),ci=inf?rzCellInfo(inf,tk):{cls:"",txt:""},p=ds.split("-"),d=+p[2];
c.className="rz-c"+(ci.cls?" "+ci.cls:"")+(ds===rzYmd(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())?" rz-td":"")+(tk?" rz-ok":"")+(ds===RZ_SEL?" rz-sel":"");
c.textContent="";
c.appendChild(rzEl("b",null,rzBn(d)));
c.appendChild(rzEl("small",null,inf?rzBn(inf.h.d):""));
if(tk)c.appendChild(rzEl("i",null,"✓"));
c.setAttribute("aria-pressed",String(ds===RZ_SEL));
c.setAttribute("aria-label",rzBn(d)+" "+RZ_GM[+p[1]-1]+(inf?", "+rzBn(inf.h.d)+" "+RZ_HMN[inf.h.m-1]:"")+(ci.txt?", "+ci.txt:""))}
/* নিচের বিস্তারিত কার্ড */
function rzDetail(ds,cells,wrap){
var box=rzEl("div","card rz-dt");
if(!ds){box.appendChild(rzEl("small",null,"কোনো দিনে চাপলে সেদিনের বিস্তারিত ও টিক এখানে আসবে।"));return box}
var inf=rzInfo(ds),dt=rzDate(ds),on=rzOn(ds);
if(!dt||!inf){box.appendChild(rzEl("small",null,"এই দিনের তথ্য দেখানো যাচ্ছে না।"));return box}
box.appendChild(rzEl("b",null,rzBn(dt.getDate())+" "+RZ_GM[dt.getMonth()]+" "+rzBn(dt.getFullYear())+", "+["রবিবার","সোমবার","মঙ্গলবার","বুধবার","বৃহস্পতিবার","শুক্রবার","শনিবার"][dt.getDay()]));
box.appendChild(rzEl("small","rz-hj",rzBn(inf.h.d)+" "+RZ_HMN[inf.h.m-1]+" "+rzBn(inf.h.y)+" হিজরি"));
var ul=rzEl("div","rz-ls");
if(inf.forbid)ul.appendChild(rzEl("p","rz-n rz-nf","নিষিদ্ধ: "+inf.forbid.bn+"। "+inf.forbid.n));
inf.rules.forEach(function(r){ul.appendChild(rzEl("p","rz-n",r.bn+": "+r.n))});
inf.blocked.forEach(function(r){ul.appendChild(rzEl("p","rz-n rz-nb",r.bn+" (নিষিদ্ধ দিন বলে এদিন নয়)")) });
if(!inf.forbid&&!inf.rules.length)ul.appendChild(rzEl("p","rz-n","এই দিনে নির্দিষ্ট কোনো নফল রোজা নেই।"));
box.appendChild(ul);
var why=rzCanTick(ds,inf,on),b=rzEl("button",on?"rs rz-tk":"primary rz-tk",on?"রেখেছি ✓ (চাপলে তুলে নিন)":"রোজা রেখেছি");
b.type="button";b.setAttribute("aria-pressed",String(on));b.disabled=!!why;
b.onclick=function(){
var r=rzTick(ds,!rzOn(ds));
if(r===null){if(typeof toast==="function")toast("সংরক্ষণ করা যায়নি");return}
cells.forEach(function(c){if(c.rzDs===ds)rzPaint(c)});
rzSumFill();
wrap.textContent="";wrap.appendChild(rzDetail(ds,cells,wrap))};
box.appendChild(b);
if(why)box.appendChild(rzEl("small","rz-why",why));
return box}
function rzGo(n){
var d=new Date(RZ_VIEW.y,RZ_VIEW.m+n,1);RZ_VIEW.y=d.getFullYear();RZ_VIEW.m=d.getMonth();
if(RZ_SEL&&RZ_SEL.slice(0,7)!==rzYmd(RZ_VIEW.y,RZ_VIEW.m,1).slice(0,7))RZ_SEL="";
rzBuild()}
function rzOpen(){var t=new Date();RZ_VIEW.y=t.getFullYear();RZ_VIEW.m=t.getMonth();RZ_SEL=rzYmd(t.getFullYear(),t.getMonth(),t.getDate());rzBuild()}
function rzBuild(){
var R=document.getElementById("rzRoot");if(!R)return;
R.textContent="";
RZ_SUMBOX=rzEl("div","card rz-sum");R.appendChild(RZ_SUMBOX);rzSumFill();
var y=RZ_VIEW.y,m=RZ_VIEW.m,nw=new Date(),first=new Date(y,m,1),n=new Date(y,m+1,0).getDate(),lead=first.getDay(),i,d,cells=[];
var card=rzEl("div","card rz-cal"),head=rzEl("div","rz-hd");
var pv=rzEl("button","rz-nv","‹");pv.type="button";pv.setAttribute("aria-label","আগের মাস");pv.onclick=function(){rzGo(-1)};
var nx=rzEl("button","rz-nv","›");nx.type="button";nx.setAttribute("aria-label","পরের মাস");nx.onclick=function(){rzGo(1)};
var tt=rzEl("div","rz-tt"),h1=rzInfo(rzYmd(y,m,1)),h2=rzInfo(rzYmd(y,m,n)),sub="";
tt.appendChild(rzEl("b",null,RZ_GM[m]+" "+rzBn(y)));
if(h1&&h2){sub=RZ_HMN[h1.h.m-1]+" "+rzBn(h1.h.y);if(h2.h.m!==h1.h.m||h2.h.y!==h1.h.y)sub+=" – "+RZ_HMN[h2.h.m-1]+" "+rzBn(h2.h.y)}
tt.appendChild(rzEl("small",null,sub));
head.appendChild(pv);head.appendChild(tt);head.appendChild(nx);card.appendChild(head);
var g=rzEl("div","rz-g");
RZ_WD.forEach(function(w){g.appendChild(rzEl("div","rz-w",w))});
for(i=0;i<lead;i++)g.appendChild(rzEl("div","rz-c rz-e"));
var dw=rzEl("div");dw.appendChild(rzDetail(RZ_SEL,cells,dw));
for(d=1;d<=n;d++){
var c=rzEl("button");c.type="button";c.rzDs=rzYmd(y,m,d);rzPaint(c);
c.onclick=(function(cc){return function(){
var old=RZ_SEL;RZ_SEL=cc.rzDs;
cells.forEach(function(x){if(x.rzDs===old||x.rzDs===RZ_SEL)rzPaint(x)});
dw.textContent="";dw.appendChild(rzDetail(RZ_SEL,cells,dw))}})(c);
cells.push(c);g.appendChild(c)}
card.appendChild(g);
var lg=rzEl("div","rz-lg");
[["rz-wk","নফল (সোম-বৃহস্পতি)"],["rz-sp","বিশেষ দিন"],["rz-fb","নিষিদ্ধ"]].forEach(function(p){var sp=rzEl("span",null,p[1]);sp.className="rz-k "+p[0];lg.appendChild(sp)});
lg.appendChild(rzEl("span","rz-k rz-kt","✓ রেখেছি"));
card.appendChild(lg);
card.appendChild(rzEl("small","rz-hint","হিজরি তারিখ হিসাব করা, চাঁদ দেখার ভিত্তিতে নয়, তাই ১ দিন এদিক-ওদিক হতে পারে। নামাজ পাতার সেটিং থেকে \"হিজরি তারিখ মেলান\"।"));
R.appendChild(card);R.appendChild(dw);
var tb=rzEl("button","ghost rz-today","আজকের মাসে ফিরুন");tb.type="button";tb.onclick=rzOpen;
if(y!==nw.getFullYear()||m!==nw.getMonth())R.appendChild(tb);
R.appendChild(rzRmCard())}
/* সার্ভার থেকে টিক এলে বা অন্য কারণে নতুন করে আঁকা: পাতা খোলা থাকলে তবেই (বাছা দিন ও মাস থাকে) */
function rzDraw(){try{rzHomeUpd()}catch(e){if(typeof logErr==="function")logErr("হোমের রোজার কার্ড",e)}var v=document.getElementById("roza");if(!v||!v.classList.contains("on"))return;rzBuild()}

/* ───── ধাপ ২.৭: মাস ও বছরের গণনা, টানা সপ্তাহ ─────
   rzStats(y, m)  y = ইংরেজি বছর, m = মাস (০–১১, পাতার মতো); ফেরত { month, year, weeks, old }
     month  ওই মাসে কত দিন রেখেছেন, year ওই বছরে কত দিন
     weeks  টানা কত সপ্তাহ (রবি থেকে শনি) অন্তত একদিন রেখেছেন। চলতি সপ্তাহে এখনো না রাখলে তা ভাঙে না, আগের সপ্তাহ থেকে গোনা হয় (জিকিরের টানা দিনের মতো)। সবসময় আজকের হিসাবে।
     old    true মানে ওই বছরের শুরু RZ_DAYS-এর চেয়ে পুরোনো; তখনকার টিক সংরক্ষিত নেই, তাই বছরের সংখ্যা কম হতে পারে
   সংখ্যাগুলো ফোনের টিক থেকেই (rzLoad), তাই ইন্টারনেট ছাড়াও চলে। */
var RZ_SUMBOX=null;
function rzWeekKey(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay());return rzYmd(x.getFullYear(),x.getMonth(),x.getDate())}
function rzStats(y,m){
var all=rzLoad(),days=Object.keys(all),mp=y+"-"+("0"+(m+1)).slice(-2),yp=String(y),mc=0,yc=0,wk={};
days.forEach(function(d){
if(d.indexOf(yp+"-")===0){yc++;if(d.slice(0,7)===mp)mc++}
var dt=rzDate(d);if(dt)wk[rzWeekKey(dt)]=1});
var now=new Date(),cur=new Date(now.getFullYear(),now.getMonth(),now.getDate()),n=0;
if(!wk[rzWeekKey(cur)])cur=new Date(cur.getFullYear(),cur.getMonth(),cur.getDate()-7);
while(wk[rzWeekKey(cur)]&&n<=Math.ceil(RZ_DAYS/7)+1){n++;cur=new Date(cur.getFullYear(),cur.getMonth(),cur.getDate()-7)}
return{month:mc,year:yc,weeks:n,old:rzYmd(y,0,1)<dsCut(RZ_DAYS)}}
/* সারসংক্ষেপ কার্ড (পাতার ওপরে) নতুন করে ভরা: দেখা মাসের ও বছরের গণনা, টানা সপ্তাহ */
function rzSumFill(){
var b=RZ_SUMBOX;if(!b)return;
var st=rzStats(RZ_VIEW.y,RZ_VIEW.m),kp=rzEl("div","rz-kp");
b.textContent="";
[[RZ_GM[RZ_VIEW.m],st.month],[rzBn(RZ_VIEW.y)+" সালে",st.year],["টানা সপ্তাহ",st.weeks]].forEach(function(p){
var k=rzEl("div","rz-k2");k.appendChild(rzEl("small",null,p[0]));k.appendChild(rzEl("b",null,rzBn(p[1])));kp.appendChild(k)});
b.appendChild(kp);
b.appendChild(rzEl("small","rz-hint","মাস ও বছরের সংখ্যা মানে কত দিন রোজা রেখেছেন। টানা সপ্তাহ মানে রবি-শনির প্রতি সপ্তাহে অন্তত একদিন।"));
if(st.old)b.appendChild(rzEl("small","rz-hint","এই বছরের শুরুর দিকের টিক সংরক্ষিত নেই (শুধু শেষ "+rzBn(RZ_DAYS)+" দিনের টিক থাকে), তাই বছরের সংখ্যা কম হতে পারে।"))}

/* ───── ধাপ ২.৮: হোমের "আজকের নফল রোজা" কার্ড ও সেহরির আগের রাতের রিমাইন্ডার ─────
   rzToday()      আজ নফল রোজার দিন হলে rzInfo-র ফল, নইলে null। রমজান মাসে (হিজরি ৯) সবসময় null: তখন রোজা ফরজ, নফলের কার্ড বা রিমাইন্ডার দেখানো ঠিক নয়, রমজানের জন্য আলাদা "সেহরি-ইফতার" কার্ড আছে।
   rzHomeCard()   হোমের কার্ড (home.js ডাকে, "হোম সাজান"-এর "আজকের নফল রোজা" দিয়ে চালু/বন্ধ); আজ নফল রোজার দিন না হলে null, তখন হোমে কিছুই আসে না। কার্ডে: কোন রোজা, হিজরি তারিখ, সেহরি শেষ ও ইফতারের সময় (নামাজের সময় চালু থাকলে), আর "রোজা রেখেছি" টিক। নিষিদ্ধ দিনে কার্ড আসে না।
   রিমাইন্ডার    কাল নফল রোজার দিন হলে নির্বাচিত সময়ে (ডিফল্ট রাত ৯:০০) একবার নোটিফিকেশন। সেটিং ফোনে (amarKajRozaRm: {on, t}), প্রতিটি দিনের জন্য একবারই যায় (amarKajRozaRmFired)।
   সীমা: রিমাইন্ডার শুধু অ্যাপ খোলা বা ব্যাকগ্রাউন্ডে থাকলে আসে (app.js-এর remind()-এর মতো)। অ্যাপ পুরো বন্ধ থাকলে আসার সার্ভার-পুশ নামাজের জন্য আছে, রোজার জন্য নেই। */
var RZ_RM_LS="amarKajRozaRm",RZ_RM_FIRED="amarKajRozaRmFired",RZ_RM_DEF="21:00";
function rzToday(){
var inf=rzInfo(new Date());
return inf&&inf.nafl&&inf.h.m!==9?inf:null}
function rzTodayYmd(){var t=new Date();return rzYmd(t.getFullYear(),t.getMonth(),t.getDate())}
function rzHomeCard(){
var inf=rzToday();if(!inf)return null;
try{var _sk=JSON.parse(localStorage.getItem("amarKajRozaSkip")||"{}");if(_sk[rzTodayYmd()])return null}catch(e){}
var ds=rzTodayYmd(),on=rzOn(ds),a=rzEl("div","card hm hm-rz"),t=rzEl("div","hm-top");
a.id="hmRz";
t.appendChild(rzEl("b",null,"আজকের নফল রোজা"));
t.appendChild(rzEl("small",null,on?"রেখেছি ✓":rzBn(inf.h.d)+" "+RZ_HMN[inf.h.m-1]));
a.appendChild(t);
a.appendChild(rzEl("div","hm-rz-n",inf.rules.map(function(r){return r.bn}).join(" · ")));
var tm="";
try{if(typeof prTimesSet==="function"&&typeof prFmt==="function"){var T=prTimesSet(new Date());if(T&&T.sehriEnd&&T.iftar)tm="সেহরি শেষ "+prFmt(T.sehriEnd,PR_DEF.tz)+" · ইফতার "+prFmt(T.iftar,PR_DEF.tz)}}catch(e){if(typeof logErr==="function")logErr("রোজার সময়",e)}
if(tm)a.appendChild(rzEl("small","hm-rz-s",tm));
var b=rzEl("button",on?"rs rz-tk":"primary rz-tk",on?"রেখেছি ✓ (চাপলে তুলে নিন)":"রোজা রেখেছি");
b.type="button";b.setAttribute("aria-pressed",String(on));
b.onclick=function(){
var r=rzTick(ds,!rzOn(ds));
if(r===null){if(typeof toast==="function")toast("সংরক্ষণ করা যায়নি");return}
rzHomeUpd();
var v=document.getElementById("roza");if(v&&v.classList.contains("on"))rzBuild()};
a.appendChild(b);
if(!on){var nb=rzEl("button","ghost rz-tk","রাখিনি");nb.type="button";
nb.onclick=function(){try{var o={};o[rzTodayYmd()]=1;localStorage.setItem("amarKajRozaSkip",JSON.stringify(o))}catch(e){}
var old=document.getElementById("hmRz");if(old&&old.parentNode)old.parentNode.removeChild(old)};
a.appendChild(nb)}
var l=rzEl("a","hm-more","ক্যালেন্ডার দেখুন");l.href="#roza";a.appendChild(l);
return a}
/* হোমে কার্ড থাকলে (বা থাকার কথা) সেটি জায়গায় নতুন করে আঁকা; টিক বদলালে ও অন্য ডিভাইস থেকে টিক এলে */
function rzHomeUpd(){
var old=document.getElementById("hmRz");if(!old||!old.parentNode)return;
var n=rzHomeCard();
if(n)old.parentNode.replaceChild(n,old);else old.parentNode.removeChild(old)}

function rzRmLoad(){
var o=dsLs(RZ_RM_LS);
return{on:o.on===1?1:0,t:typeof o.t==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(o.t)?o.t:RZ_RM_DEF}}
function rzRmSave(c){
try{localStorage.setItem(RZ_RM_LS,JSON.stringify({on:c.on?1:0,t:c.t}));return true}
catch(e){if(typeof logErr==="function")logErr("রোজার রিমাইন্ডার সংরক্ষণ",e);return false}}
/* কাল নফল রোজার দিন কি না (রমজানে নয়, নিষিদ্ধ দিনে নয়); দিনের হিজরি তারিখ সাধারণ হিসাবে */
function rzTomorrow(){
var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),inf=rzInfo(t);
return inf&&inf.nafl&&inf.h.m!==9?{ds:rzYmd(t.getFullYear(),t.getMonth(),t.getDate()),inf:inf}:null}
function rzRemind(){
try{
var c=rzRmLoad();if(!c.on)return;
if(!("Notification" in window)||Notification.permission!=="granted"||typeof showNt!=="function")return;
var n=new Date(),hm=("0"+n.getHours()).slice(-2)+":"+("0"+n.getMinutes()).slice(-2);
if(hm<c.t)return;
var tm=rzTomorrow();if(!tm)return;
var f=dsLs(RZ_RM_FIRED),fk=tm.ds+"|"+c.t;if(f[fk])return;
var td=rzTodayYmd(),k,nf={};
Object.keys(f).forEach(function(d){if(d>=td)nf[d]=1});
nf[fk]=1;
try{localStorage.setItem(RZ_RM_FIRED,JSON.stringify(nf))}catch(e){return}
showNt("কাল নফল রোজার দিন",tm.inf.rules.map(function(r){return r.bn}).join(" · ")+"। সেহরির প্রস্তুতি নিন।","rz-"+fk)
}catch(e){if(typeof logErr==="function")logErr("রোজার রিমাইন্ডার",e)}}
setInterval(rzRemind,30000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)rzRemind()});
setTimeout(rzRemind,4000);

/* রোজার পাতার নিচের রিমাইন্ডার কার্ড */
function rzRmCard(){
var box=rzEl("div","card rz-rm");rzRmFill(box);return box}
function rzRmFill(box){
var c=rzRmLoad(),st=typeof ntState==="function"?ntState():("Notification" in window?Notification.permission:"unsupported");
box.textContent="";
var hd=rzEl("div","rz-rmh");
hd.appendChild(rzEl("b",null,"সেহরির আগের রাতে রিমাইন্ডার"));
var sw=rzEl("button",null,c.on?"চালু":"বন্ধ");sw.type="button";sw.className="rz-sw"+(c.on?" on":"");
sw.setAttribute("aria-pressed",String(!!c.on));sw.setAttribute("aria-label","রিমাইন্ডার চালু বা বন্ধ");
sw.onclick=function(){
var n=rzRmLoad();n.on=n.on?0:1;
if(!rzRmSave(n)){if(typeof toast==="function")toast("সংরক্ষণ করা যায়নি");return}
if(n.on&&st==="default"&&typeof askNt==="function")askNt();
rzRmFill(box)};
hd.appendChild(sw);box.appendChild(hd);
box.appendChild(rzEl("small","rz-hint","কাল নফল রোজার দিন হলে নিচের সময়ে একটি নোটিফিকেশন আসবে। রমজানে আসবে না (তখন রোজা ফরজ)।"));
var row=rzEl("label","rz-rmt","রিমাইন্ডারের সময় ");
var inp=document.createElement("input");inp.type="time";inp.value=c.t;inp.disabled=!c.on;
inp.onchange=function(){
var n=rzRmLoad();
if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(inp.value)){inp.value=n.t;return}
n.t=inp.value;if(!rzRmSave(n)){if(typeof toast==="function")toast("সংরক্ষণ করা যায়নি");inp.value=rzRmLoad().t}};
row.appendChild(inp);box.appendChild(row);
var msg="";
if(c.on){
if(st==="unsupported")msg="এই ব্রাউজারে নোটিফিকেশন চলে না।";
else if(st==="ios")msg="আইফোনে নোটিফিকেশন পেতে অ্যাপটি হোম স্ক্রিনে যোগ করে সেখান থেকে খুলতে হবে।";
else if(st==="denied")msg="নোটিফিকেশনের অনুমতি বন্ধ করা আছে। ব্রাউজার বা ফোনের সেটিং থেকে চালু করুন।";
else if(st==="default")msg="নোটিফিকেশনের অনুমতি এখনও দেওয়া হয়নি।";
else msg="অ্যাপ খোলা বা ব্যাকগ্রাউন্ডে থাকলে আসবে। অ্যাপ পুরো বন্ধ থাকলে আসবে না।"}
if(msg)box.appendChild(rzEl("small","rz-why",msg));
if(c.on&&st==="granted"){
var tb=rzEl("button","ghost rz-test","পরীক্ষা করুন");tb.type="button";
tb.onclick=function(){if(typeof showNt==="function")showNt("রোজার রিমাইন্ডার পরীক্ষা","এভাবে সেহরির আগের রাতে রিমাইন্ডার আসবে","rz-test")};
box.appendChild(tb)}}

/* ───── ধাপ ২.৯ (সা৩): ব্যাকআপ ─────
   ব্যাকআপ ফাইলে "roza": { d: {দিন:{r:1}}, r: {on, t} }। টিক না থাকলে d নেই; রিমাইন্ডার বন্ধ ও সময় ডিফল্ট থাকলে r নেই; দুটোই না থাকলে ফাইলে "roza" ঘরই আসে না।
   "আজ রিমাইন্ডার পাঠানো হয়েছে" চিহ্ন (RZ_RM_FIRED) ব্যাকআপে যায় না, ওটা শুধু একই নোটিফিকেশন দুবার আটকানোর জন্য।
   লগইন করা থাকলে ফেরানো টিক পরের মেলানোতে (dsScanAll) নিজে থেকে সার্ভারে যায়, আলাদা কিছু লাগে না। */
function rzRmClean(n){
if(!n||typeof n!=="object"||Array.isArray(n))return null;
var t=typeof n.t==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(n.t)?n.t:RZ_RM_DEF;
return{on:n.on===1?1:0,t:t}}
function rzBackup(){
var o={},d=rzLoad(),r=rzRmLoad();
if(Object.keys(d).length)o.d=d;
if(r.on||r.t!==RZ_RM_DEF)o.r=r;
return o}
/* ফাইল থেকে আসা তথ্য ছেঁকে নেওয়া; কিছু না থাকলে null */
function rzBackupClean(n){
if(!n||typeof n!=="object"||Array.isArray(n))return null;
var o={},d=rzClean(n.d,dsCut(RZ_DAYS)),r=rzRmClean(n.r);
if(Object.keys(d).length)o.d=d;
if(r&&(r.on||r.t!==RZ_RM_DEF))o.r=r;
return Object.keys(o).length?o:null}
/* ফেরানোর আগের অবস্থা রাখা (\"ফিরিয়ে নিন\"-এর জন্য): এই দুই চাবির লেখা হুবহু */
function rzSnap(){var s={};[RZ_LS,RZ_RM_LS].forEach(function(k){try{s[k]=localStorage.getItem(k)}catch(e){s[k]=null}});return s}
function rzUnsnap(s){
try{Object.keys(s).forEach(function(k){if(s[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,s[k])})}catch(e){if(typeof logErr==="function")logErr("রোজার তথ্য ফেরানো",e)}
rzSyncUI()}
function rzSyncUI(){
try{rzDraw()}catch(e){if(typeof logErr==="function")logErr("রোজার পাতা আঁকা",e)}
try{if(typeof homeDraw==="function")homeDraw()}catch(e){}}
/* mode: "merge" = টিক মেলানো (দুই জায়গার টিকই থাকে), রিমাইন্ডারের সেটিং এখনকারটিই থাকে;
   "replace" = ফাইলের তথ্য দিয়ে বদলে দেওয়া (ফাইলে যেটি নেই, সেটি যেমন আছে তেমনই থাকে)। ফল: কয়টি জিনিস বদলাল */
function rzRestore(n,mode){
if(!n)return 0;var ch=0;
try{
if(n.d){
var out=mode==="replace"?n.d:rzLoad();
if(mode!=="replace")Object.keys(n.d).forEach(function(d){out[d]={r:1}});
if(rzSave(out))ch++}
if(n.r&&mode==="replace"&&rzRmSave(n.r))ch++
}catch(e){if(typeof logErr==="function")logErr("রোজার তথ্য ফেরানো",e)}
rzSyncUI();return ch}
