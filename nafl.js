/* আমার কাজ · nafl.js (ধাপ ৫) — নফল নামাজ: তাহাজ্জুদ, ইশরাক, চাশত, আওয়াবিন, সালাতুত তাসবিহ
   এবং ফরজের সঙ্গে সুন্নাত/বিতরের রাকাত তালিকা। namaz.js-এর নামাজ পাতার (#namaz) নিচে বসে।
   prayer.js ও prayer-set.js-এর পরে, namaz.js-এর আগে লোড হয়।

   মূল ফাংশন
   nfDraw(R, দিন, দিন-বদল, সেই দিনের সময়)  → namaz.js ডাকে, পাতায় নফল অংশ আঁকে
   nfTick(এখন, prNowSet-এর ফল)               → namaz.js প্রতি সেকেন্ডে ডাকে (শুধু আজকের জন্য)
   nfDone(তারিখ, নফল) / nfToggle(তারিখ, নফল)  → টিক পড়া ও বদলানো
   nfCount(তারিখ)                              → সেদিন কয়টি নফল টিক দেওয়া (ধাপ ৬-এর ট্র্যাকার এটা ব্যবহার করবে)

   টিক ফোনের localStorage-এর amarKajNafl-এ জমা হয়: {"২০২৬-১১-১০":{"chasht":1,...}}, সর্বোচ্চ ৪০০ দিন।
   তাহাজ্জুদ সেই তারিখের ফজরের আগের শেষ রাত ধরা হয় (যেদিন পড়ছেন সেদিনের তারিখেই টিক পড়ে)।
   সময়গুলো আনুমানিক, মাযহাব ও আলেমভেদে সামান্য আলাদা হতে পারে। */

var NF_KEY="amarKajNafl";
/* ইশরাক শুরু: সূর্যোদয়ের কত মিনিট পর (নিষিদ্ধ সময় ১৫ মিনিট পার হওয়ার পর) */
var NF_ISHRAQ_MIN=20;

/* k = নাম (কী), n = বাংলা নাম, r = রাকাত, w = সময়ের বর্ণনা */
var NF_LIST=[
{k:"tahajjud",n:"তাহাজ্জুদ",r:"২ রাকাত করে, সাধারণত ৪–১২ রাকাত",w:"এশার পর ঘুম থেকে উঠে, রাতের শেষ ভাগে। শেষ তৃতীয়াংশ"},
{k:"ishraq",n:"ইশরাক",r:"২ বা ৪ রাকাত",w:"সূর্যোদয়ের ২০ মিনিট পর থেকে চাশতের সময় শুরুর আগ পর্যন্ত"},
{k:"chasht",n:"চাশত (দোহা)",r:"২ থেকে ১২ রাকাত, সাধারণত ৪ বা ৮",w:"দিনের এক-চতুর্থাংশ পার হওয়ার পর থেকে দুপুরের নিষিদ্ধ সময়ের আগ পর্যন্ত"},
{k:"awwabin",n:"আওয়াবিন",r:"৬ রাকাত, ২ রাকাত করে",w:"মাগরিবের ফরজ ও সুন্নাতের পর, এশার আগ পর্যন্ত"},
{k:"tasbih",n:"সালাতুত তাসবিহ",r:"৪ রাকাত (প্রতি রাকাতে ৭৫ বার তাসবিহ, মোট ৩০০)",w:"নিষিদ্ধ ও মাকরুহ সময় বাদে দিনে-রাতে যেকোনো সময়"}
];

/* ফরজের সঙ্গে সুন্নাত, নফল ও বিতর (হানাফি)। kind: s = সুন্নাত, f = ফরজ, w = ওয়াজিব, n = নফল */
var NF_SUN=[
["fajr","ফজর",[["s","সুন্নাত (মুয়াক্কাদা), ফরজের আগে",2],["f","ফরজ",2]]],
["dhuhr","যোহর",[["s","সুন্নাত (মুয়াক্কাদা), ফরজের আগে",4],["f","ফরজ",4],["s","সুন্নাত (মুয়াক্কাদা), ফরজের পরে",2],["n","নফল",2]]],
["asr","আসর",[["s","সুন্নাত (গায়রে মুয়াক্কাদা), ফরজের আগে",4],["f","ফরজ",4]]],
["maghrib","মাগরিব",[["f","ফরজ",3],["s","সুন্নাত (মুয়াক্কাদা), ফরজের পরে",2],["n","নফল",2]]],
["isha","এশা",[["s","সুন্নাত (গায়রে মুয়াক্কাদা), ফরজের আগে",4],["f","ফরজ",4],["s","সুন্নাত (মুয়াক্কাদা), ফরজের পরে",2],["n","নফল",2],["w","বিতর (ওয়াজিব)",3],["n","নফল",2]]]
];

function nfEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

/* ---- টিক জমা রাখা ---- */
function nfLoad(){
try{
var o=JSON.parse(localStorage.getItem(NF_KEY)||"{}");
return o&&typeof o==="object"&&!Array.isArray(o)?o:{}
}catch(e){if(typeof logErr==="function")logErr("নফল নামাজের টিক পড়া",e);return{}}}

function nfSave(o){
try{
var ks=Object.keys(o).sort();
while(ks.length>400)delete o[ks.shift()];
localStorage.setItem(NF_KEY,JSON.stringify(o))
}catch(e){if(typeof logErr==="function")logErr("নফল নামাজের টিক সংরক্ষণ",e)}}

function nfDone(d,k){var o=nfLoad();return !!(o[d]&&o[d][k])}

/* টিক বদলায়, নতুন অবস্থা (true/false) ফেরত দেয় */
function nfToggle(d,k){
var o=nfLoad(),on;
if(!o[d])o[d]={};
on=!o[d][k];
if(on)o[d][k]=1;else{delete o[d][k];if(!Object.keys(o[d]).length)delete o[d]}
nfSave(o);return on}

function nfCount(d){
var o=nfLoad(),n=0;
NF_LIST.forEach(function(x){if(o[d]&&o[d][x.k])n++});
return n}

/* ---- সময়সীমা ----
   T = সেই দিনের সময় (prTimesSet)। ফল: {tahajjud,ishraq,chasht,awwabin: {from,to}, tasbih: [{from,to}...]} */
function nfWin(day,T){
var Y=prTimesSet(new Date(day.getFullYear(),day.getMonth(),day.getDate()-1)),
N=prTimesSet(new Date(day.getFullYear(),day.getMonth(),day.getDate()+1)),
W={tasbih:[]},noon=null,dl,chs,ish;
T.forbidden.forEach(function(f){if(f.key==="noon")noon=f});
/* তাহাজ্জুদ: আগের রাতের মাগরিব থেকে এই দিনের ফজর, তার শেষ তৃতীয়াংশ */
if(Y.maghrib&&T.fajr){
var night=T.fajr.getTime()-Y.maghrib.getTime();
W.tahajjud={from:new Date(Y.maghrib.getTime()+night*2/3),to:T.fajr};
W.tasbih.push({from:Y.maghrib,to:T.fajr})}
if(T.sunrise&&T.maghrib){
dl=T.maghrib.getTime()-T.sunrise.getTime();
chs=new Date(T.sunrise.getTime()+dl/4);
ish=new Date(T.sunrise.getTime()+NF_ISHRAQ_MIN*60000);
W.ishraq={from:ish,to:chs};
if(noon){
W.chasht={from:chs,to:noon.from};
W.tasbih.push({from:ish,to:noon.from})}}
/* যোহরের সময় শুরু থেকে আসরের সময় শুরু পর্যন্ত */
if(T.dhuhr&&T.asr)W.tasbih.push({from:T.dhuhr,to:T.asr});
if(T.maghrib&&T.isha)W.awwabin={from:T.maghrib,to:T.isha};
if(T.maghrib&&N.fajr)W.tasbih.push({from:T.maghrib,to:N.fajr});
return W}

var NF_W=null,NF_TODAY=false;

/* ---- পাতায় আঁকা ---- */
function nfDraw(R,day,off,T){
var today=off===0,ds=ymd(day),tz=PR_DEF.tz,st=nfLoad(),W=nfWin(day,T);
NF_W=W;NF_TODAY=today;

R.appendChild(nfEl("h2",null,"নফল নামাজ"));
var sum=nfEl("div","sum","");sum.id="nfSum";R.appendChild(sum);
function nfSumDraw(){
sum.textContent=(today?"আজ ":"এই দিনে ")+prBn(nfCount(ds))+"/"+prBn(NF_LIST.length)+"টি নফল পড়া হয়েছে"}
nfSumDraw();

var list=nfEl("div","nz-list");list.id="nfList";list.style.marginTop="8px";
NF_LIST.forEach(function(x){
var row=nfEl("div","nz-row nf-row"+(st[ds]&&st[ds][x.k]?" nf-done":""));row.dataset.k=x.k;
var ck=nfEl("button","nf-ck");ck.type="button";
ck.setAttribute("aria-pressed",st[ds]&&st[ds][x.k]?"true":"false");
ck.setAttribute("aria-label",x.n+" পড়েছি");
if(off>0)ck.disabled=true;
ck.onclick=function(){
var v=nfToggle(ds,x.k);
ck.setAttribute("aria-pressed",v?"true":"false");
row.classList.toggle("nf-done",v);
nfSumDraw()};
row.appendChild(ck);

var body=nfEl("div","nf-body");
body.appendChild(nfEl("b",null,x.n));
var w=W[x.k],tt;
if(x.k==="tasbih")tt=x.w;
else if(!w)tt="—";
else if(x.k==="tahajjud")tt="শেষ রাত "+prFmt(w.from,tz)+" – ফজরের আগ ("+prFmt(w.to,tz)+") পর্যন্ত";
else tt=prFmt(w.from,tz)+" – "+prFmt(w.to,tz);
body.appendChild(nfEl("small",null,tt));
body.appendChild(nfEl("small",null,x.r));
if(x.k==="tahajjud")body.appendChild(nfEl("small",null,"এশার পর থেকে ফজরের আগে যেকোনো সময় পড়া যায়। টিক সেই দিনের তারিখে পড়ে, যেদিন ফজরের আগে পড়েছেন।"));
var chip=nfEl("span","nf-chip","");chip.id="nfS_"+x.k;body.appendChild(chip);
row.appendChild(body);
list.appendChild(row)});
/* বাড়তি নফল: সময় অনুযায়ী সাজানো, একই তালিকায় */
var EXTRA=[["zawal","যাওয়ালের নফল","যোহরের ওয়াক্ত শুরুর ঠিক আগে"],["wudu","তাহিয়াতুল ওজু","ওজুর পরপরই, যেকোনো সময়"],["masjid","তাহিয়াতুল মসজিদ","মসজিদে ঢুকেই বসার আগে"],["dukhul","দুখুলুল মানজিল","বাসায় ঢোকার সময়"],["khuruj","খুরুজুল মানজিল","বাসা থেকে বের হওয়ার সময়"],["istikhara","ইস্তিখারা","সিদ্ধান্তের আগে, যেকোনো সময়"],["hajat","হাজাত","প্রয়োজনের সময়"],["tawba","তওবা","গুনাহের পর অনুতপ্ত হয়ে"],["shukr","শুকরানা","নেয়ামত পেলে কৃতজ্ঞতায়"]];
try{var _x=typeof mhExtra==="function"?mhExtra():{};_x.naflX=_x.naflX||{};_x.naflX[ds]=_x.naflX[ds]||{};
EXTRA.forEach(function(e){
var row=nfEl("div","nz-row nf-row"+(_x.naflX[ds][e[0]]?" nf-done":""));
var ck=nfEl("button","nf-ck");ck.type="button";
ck.setAttribute("aria-pressed",_x.naflX[ds][e[0]]?"true":"false");
if(off>0)ck.disabled=true;
ck.onclick=function(){if(_x.naflX[ds][e[0]])delete _x.naflX[ds][e[0]];else _x.naflX[ds][e[0]]=1;mhExtraSave(_x);
ck.setAttribute("aria-pressed",_x.naflX[ds][e[0]]?"true":"false");row.classList.toggle("nf-done",!!_x.naflX[ds][e[0]])};
row.appendChild(ck);
var body=nfEl("div","nf-body");body.appendChild(nfEl("b",null,e[1]));
body.appendChild(nfEl("small",null,e[2]));row.appendChild(body);list.appendChild(row)})}catch(e){}
R.appendChild(list);
R.appendChild(nfEl("small","nz-foot","ফজরের ফরজের পর সূর্যোদয় পর্যন্ত এবং আসরের ফরজের পর সূর্যাস্ত পর্যন্ত নফল নামাজ শুরু করা মাকরুহ (হানাফি)। সময়গুলো আনুমানিক, মাযহাব ও আলেমভেদে সামান্য আলাদা হতে পারে।"));

/* সুন্নাত ও বিতরের রাকাত: চলমান ওয়াক্তের তালিকা খোলা থাকে (শুধু আজ) */
R.appendChild(nfEl("h2",null,"সুন্নাত ও বিতরের রাকাত"));
var openKey=null;
if(today&&typeof prNowSet==="function"){var nw=prNowSet(new Date());if(nw.cur)openKey=nw.cur.key}
NF_SUN.forEach(function(g){
var d=nfEl("details","hp");if(g[0]===openKey)d.open=true;
var sm=document.createElement("summary"),l=nfEl("span");
l.appendChild(nfEl("b",null,g[1]));
l.appendChild(nfEl("small",null,g[2].map(function(r){return prBn(r[2])}).join(" → ")));
sm.appendChild(l);d.appendChild(sm);
var hl=nfEl("div","hl");
g[2].forEach(function(r){
var h=nfEl("div","hrow nf-k-"+r[0]);
h.appendChild(nfEl("span",null,r[1]));
h.appendChild(nfEl("em",null,prBn(r[2])+" রাকাত"));
hl.appendChild(h)});
d.appendChild(hl);R.appendChild(d)});
R.appendChild(nfEl("small","nz-foot","হানাফি মাযহাব অনুযায়ী। মুয়াক্কাদা সুন্নাতের তাকিদ বেশি, গায়রে মুয়াক্কাদা ও নফল ঐচ্ছিক। বিতর ওয়াজিব।"))}

/* ---- প্রতি সেকেন্ডে অবস্থা (শুধু আজ) ---- */
function nfTick(now,N){
if(!NF_W||!NF_TODAY)return;
var t=now.getTime(),tz=PR_DEF.tz;
NF_LIST.forEach(function(x){
var e=document.getElementById("nfS_"+x.k);if(!e)return;
var txt="",cls="";
if(x.k==="tasbih"){
var ok=!N.forbidden&&NF_W.tasbih.some(function(w){return t>=w.from.getTime()&&t<w.to.getTime()});
if(N.forbidden){txt="এখন নিষিদ্ধ সময়";cls="bad"}
else if(ok){txt="এখন পড়া যাবে";cls="on"}
else{txt="এখন নফলের সময় নয়";cls="past"}}
else{
var w=NF_W[x.k];
if(w){
var f=w.from.getTime(),to=w.to.getTime();
if(t>=f&&t<to){txt="এখন সময় · বাকি "+prLeft(to-t,false);cls="on"}
else if(t<f){txt="শুরু "+prFmt(w.from,tz);cls="soon"}
else{txt="সময় পার হয়েছে";cls="past"}}}
if(e.textContent!==txt)e.textContent=txt;
if(e.dataset.c!==cls){e.dataset.c=cls;e.className="nf-chip "+cls}
var row=e.parentNode&&e.parentNode.parentNode;
if(row)row.classList.toggle("now",cls==="on")})}
