/* আমার কাজ · tracker.js (ধাপ ৬) — নামাজ ট্র্যাকার: প্রতি ওয়াক্তে "পড়েছি" টিক
   namaz.js-এর পাঁচ ওয়াক্তের সারিতে টিক বোতাম বসায়। nafl.js-এর পরে, namaz.js-এর আগে লোড হয়।
   এর নিচে টানা দিন (streak), গত ৭ দিনের সারসংক্ষেপ ও কাজার কার্ড আছে।

   মূল ফাংশন
   trCheck(সারি, তারিখ, ওয়াক্তের কী, নাম, দিন-বদল, ওয়াক্ত শুরুর সময়) → namaz.js ডাকে, সারিতে টিক বসায়
   trSum(R, তারিখ, আজ-কি-না)                                       → namaz.js ডাকে, "৩/৫ ওয়াক্ত" লাইন আঁকে
   trStatDraw()                                                     → টানা দিন ও সপ্তাহের কার্ড নতুন করে আঁকে (টিক বদলালে নিজে ডাকে)
   trStreak() → {cur, best}                                         → টানা কত দিন পাঁচ ওয়াক্তই পড়া (আজ বাকি থাকলে কাল থেকে গোনা, আজ শেষ না হওয়া পর্যন্ত ধারা ভাঙে না)
   trQazaDraw() / trQazaList()                                      → কাজার কার্ড আঁকা / কাজার তালিকা (শেষ হয়ে যাওয়া ওয়াক্ত, টিক নেই, গত ৩০ দিনের মধ্যে, ট্র্যাকিং শুরুর পর থেকে)
   trTick(এখন)                                                      → namaz.js প্রতি সেকেন্ডে ডাকে (ওয়াক্ত শুরু হলে টিক চালু হয়)
   trDone(তারিখ, ওয়াক্ত) / trToggle(তারিখ, ওয়াক্ত) / trCount(তারিখ)    → পড়া, বদলানো, গোনা (পরের ধাপের টানা-দিন এগুলো ব্যবহার করবে)

   টিক ফোনের localStorage-এর amarKajSalat-এ জমা হয়: {"২০২৬-১১-১০":{"fajr":1,"dhuhr":1}}, সর্বোচ্চ ৪০০ দিন।
   কাজা আদায়ের টিক আলাদা amarKajQaza-য় থাকে (টানা দিনে প্রভাব ফেলে না), ট্র্যাকিং শুরুর তারিখ amarKajSalatFrom-এ।
   ওয়াক্ত শুরুর আগে টিক বন্ধ থাকে, আগামী দিনেরও বন্ধ। গত দিনের টিক দেওয়া ও তোলা যায়। */

var TR_KEY="amarKajSalat";
var TR_QZ="amarKajQaza",TR_FROM="amarKajSalatFrom",TR_QDAYS=30;
var TR_KEYS=["fajr","dhuhr","asr","maghrib","isha"];

function trLoadK(key){
try{
var o=JSON.parse(localStorage.getItem(key)||"{}");
return o&&typeof o==="object"&&!Array.isArray(o)?o:{}
}catch(e){if(typeof logErr==="function")logErr("নামাজের টিক পড়া",e);return{}}}

function trSaveK(key,o){
try{
var ks=Object.keys(o).sort();
while(ks.length>400)delete o[ks.shift()];
localStorage.setItem(key,JSON.stringify(o))
}catch(e){if(typeof logErr==="function")logErr("নামাজের টিক সংরক্ষণ",e)}}

function trLoad(){return trLoadK(TR_KEY)}
function trSave(o){trSaveK(TR_KEY,o)}

function trDone(d,k){var o=trLoad();return !!(o[d]&&o[d][k])}

/* টিক বদলায়, নতুন অবস্থা (true/false) ফেরত দেয় */
function trToggle(d,k){
var o=trLoad(),on;
if(!o[d])o[d]={};
on=!o[d][k];
if(on)o[d][k]=1;else{delete o[d][k];if(!Object.keys(o[d]).length)delete o[d]}
trSave(o);return on}

function trCount(d){
var o=trLoad(),n=0;
TR_KEYS.forEach(function(k){if(o[d]&&o[d][k])n++});
return n}

function trSumDraw(ds,today){
var s=document.getElementById("trSum");if(!s)return;
s.textContent=(today?"আজ ":"এই দিনে ")+prBn(trCount(ds))+"/"+prBn(TR_KEYS.length)+" ওয়াক্তের নামাজ পড়া হয়েছে"}

/* সারিতে টিক বসানো। সারির প্রথম সন্তান হিসেবে যায়, তাই নাম ও সময়ের আগে আঁকতে হবে */
function trCheck(row,ds,k,name,off,start,end){
var on=trDone(ds,k),ck=document.createElement("button");
ck.type="button";ck.className="nf-ck nz-ck";ck.dataset.k=k;
ck.setAttribute("aria-pressed",on?"true":"false");
ck.setAttribute("aria-label",name+" পড়েছি");
if(on)row.classList.add("nz-done");
/* আগামী দিন বা এখনও শুরু না হওয়া ওয়াক্তে টিক বন্ধ */
if(off>0)ck.disabled=true;
else if(off===0&&start){row.dataset.s=String(start.getTime());if(end)row.dataset.e=String(end.getTime());if(Date.now()<start.getTime())ck.disabled=true}
ck.onclick=function(){
var v=trToggle(ds,k);
ck.setAttribute("aria-pressed",v?"true":"false");
row.classList.toggle("nz-done",v);
trSumDraw(ds,off===0);trStatDraw();trQazaDraw();
if(typeof nzScan==="function")nzScan();
/* শুক্রবার জুমা টিক দিলে জুমা কার্ড সরে যাবে, টিক তুললে ফিরবে */
if(k==="dhuhr"&&new Date(ds+"T00:00").getDay()===5&&typeof pxReload==="function")pxReload()};
row.appendChild(ck)}

function trSum(R,ds,today){
var s=document.createElement("div");s.className="sum nz-sum";s.id="trSum";
R.appendChild(s);trSumDraw(ds,today);
var c=document.createElement("div");c.className="card tr-card";c.id="trStat";
R.appendChild(c);trStatDraw();
var q=document.createElement("div");q.className="card tr-card";q.id="trQaza";
R.appendChild(q);trQazaDraw()}

/* প্রতি সেকেন্ডে: ওয়াক্ত শুরু হলে (আজকের) টিক চালু; ওয়াক্ত শেষ হলে কাজার কার্ড হালনাগাদ */
var TR_ENDED=-1;
function trTick(now){
var t=now.getTime(),ended=0;
document.querySelectorAll("#nzList .nz-row[data-s]").forEach(function(r){
var b=r.querySelector(".nz-ck");if(!b)return;
var off=t<+r.dataset.s;
if(b.disabled!==off)b.disabled=off;
if(r.dataset.e&&t>=+r.dataset.e)ended++});
if(ended!==TR_ENDED){TR_ENDED=ended;trQazaDraw()}}

/* ---- টানা দিন ও সপ্তাহের সারসংক্ষেপ ---- */
function trAgo(n){var t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate()-n)}

/* o = trLoad()-এর ফল; সেদিন পাঁচ ওয়াক্তই টিক দেওয়া কি না */
function trFull(o,ds){
var d=o[ds];if(!d)return false;
return TR_KEYS.every(function(k){return !!d[k]})}

/* cur = এখনকার টানা দিন, best = জমা থাকা ডেটায় সবচেয়ে লম্বা ধারা */
function trStreak(){
var o=trLoad(),cur=0,best=0,run=0,i;
i=trFull(o,ymd(trAgo(0)))?0:1;
while(i<=400&&trFull(o,ymd(trAgo(i)))){cur++;i++}
for(i=400;i>=0;i--){
if(trFull(o,ymd(trAgo(i)))){run++;if(run>best)best=run}else run=0}
return{cur:cur,best:best}}

function trStatDraw(){
var c=document.getElementById("trStat");if(!c)return;
c.textContent="";
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
var st=trStreak(),o=trLoad();

/* টানা দিন */
var head=el("div","tr-head");
var a=el("div","tr-big");a.appendChild(el("b",null,prBn(st.cur)));a.appendChild(el("small",null,"দিন টানা (পাঁচ ওয়াক্তই)"));
var b=el("div","tr-big");b.appendChild(el("b",null,prBn(st.best)));b.appendChild(el("small",null,"দিন সর্বোচ্চ"));
head.appendChild(a);head.appendChild(b);c.appendChild(head);

/* গত ৭ দিন */
var tot=0,per={},bars=el("div","tr-bars"),n,d,ds,k,cnt;
TR_KEYS.forEach(function(x){per[x]=0});
for(n=6;n>=0;n--){
d=trAgo(n);ds=ymd(d);cnt=0;
TR_KEYS.forEach(function(x){if(o[ds]&&o[ds][x]){cnt++;per[x]++}});
tot+=cnt;
var col=el("div","tr-col"+(n===0?" tr-today":"")+(cnt===TR_KEYS.length?" tr-full":""));
col.appendChild(el("span",null,prBn(cnt)));
var bar=el("div","tr-bar"),fill=el("i");fill.style.height=(cnt/TR_KEYS.length*100)+"%";bar.appendChild(fill);
col.appendChild(bar);
col.appendChild(el("small",null,d.toLocaleDateString("bn-BD",{weekday:"short"})));
bars.appendChild(col)}
c.appendChild(el("div","tr-sub","গত ৭ দিন: "+prBn(tot)+"/"+prBn(7*TR_KEYS.length)+" ওয়াক্ত"));
c.appendChild(bars);

var names={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"},pr=el("div","tr-per");
TR_KEYS.forEach(function(x){pr.appendChild(el("span",null,(typeof prName==="function"?prName(x,new Date()):names[x])+" "+prBn(per[x])+"/"+prBn(7)))});
c.appendChild(pr)}

/* ---- কাজা ----
   কাজা = গত ৩০ দিনের (ট্র্যাকিং শুরুর পরের) যেসব ওয়াক্ত শেষ হয়ে গেছে অথচ টিক নেই।
   কাজা আদায় করে টিক দিলে সেটা আলাদা জমা হয়, মূল দিনের টিক ও টানা দিন বদলায় না। */

/* ট্র্যাকিং শুরুর তারিখ: প্রথমবার চালু হলে সবচেয়ে পুরোনো টিকের তারিখ, না থাকলে আজ */
function trStart(){
var v=null;
try{v=localStorage.getItem(TR_FROM)}catch(e){}
if(v&&/^\d{4}-\d{2}-\d{2}$/.test(v))return v;
var ks=Object.keys(trLoad()).sort(),today=ymd(trAgo(0));
v=ks.length&&ks[0]<today?ks[0]:today;
try{localStorage.setItem(TR_FROM,v)}catch(e){if(typeof logErr==="function")logErr("ট্র্যাকিং শুরুর তারিখ সংরক্ষণ",e)}
return v}

/* আজকের প্রতি ওয়াক্তের শেষ সময় {fajr:Date,...} */
function trTodayEnds(){
var m={};
try{
if(typeof prTimesSet==="function"&&typeof prPeriods==="function"){
var T=prTimesSet(trAgo(0)),P=prPeriods(T,prTimesSet(trAgo(-1)));
P.forEach(function(x){m[x.key]=x.end})}
}catch(e){if(typeof logErr==="function")logErr("কাজার ওয়াক্ত গণনা",e)}
return m}

/* ফল: [{ds,d,items:[{k,done}]}] নতুন দিন আগে */
function trQazaList(){
var start=trStart(),o=trLoad(),q=trLoadK(TR_QZ),ends=trTodayEnds(),now=Date.now(),out=[],n,k,i;
for(n=0;n<TR_QDAYS;n++){
var d=trAgo(n),ds=ymd(d);
if(ds<start)break;
var items=[];
for(i=0;i<TR_KEYS.length;i++){
k=TR_KEYS[i];
if(o[ds]&&o[ds][k])continue;
if(n===0){var e=ends[k];if(!e||e.getTime()>now)continue}
items.push({k:k,done:!!(q[ds]&&q[ds][k])})}
if(items.length)out.push({ds:ds,d:d,items:items})}
return out}

var TR_QALL=false,TR_QNAMES={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"};

function trQazaDraw(){
var c=document.getElementById("trQaza");if(!c)return;
c.textContent="";
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
var days=trQazaList(),pend=0;
days.forEach(function(g){g.items.forEach(function(x){if(!x.done)pend++})});

var head=el("div","tr-qhead"),big=el("div","tr-big"+(pend?" tr-bad":""));
big.appendChild(el("b",null,prBn(pend)));
big.appendChild(el("small",null,"ওয়াক্তের কাজা বাকি"));
head.appendChild(el("h3",null,"কাজা নামাজ"));head.appendChild(big);c.appendChild(head);

if(!days.length){
c.appendChild(el("div","tr-sub","ট্র্যাকিং শুরুর পর থেকে গত "+prBn(TR_QDAYS)+" দিনে কোনো ওয়াক্ত বাদ পড়েনি।"))}
else{
var cnt=el("div","tr-sub","কাজা আদায় করলে ওয়াক্তের নামে ছুঁন — তালিকা থেকে সরে যাবে। এতে টানা দিন বদলায় না।");
c.appendChild(cnt);
var vis=days.map(function(g){return{ds:g.ds,d:g.d,items:g.items.filter(function(x){return!x.done})}}).filter(function(g){return g.items.length});
var shown=TR_QALL?vis:vis.slice(0,5);
shown.forEach(function(g){
var r=el("div","tr-qrow");
r.appendChild(el("span","tr-qd",g.d.toLocaleDateString("bn-BD",{weekday:"short",day:"numeric",month:"long"})));
var ch=el("span","tr-qch");
g.items.forEach(function(x){
var qn=typeof prName==="function"?prName(x.k,g.d):TR_QNAMES[x.k];
var b=el("button","tr-qk",qn);b.type="button";
b.setAttribute("aria-pressed",x.done?"true":"false");
b.setAttribute("aria-label",qn+" কাজা পড়েছি");
b.onclick=function(){
var q=trLoadK(TR_QZ);
if(!q[g.ds])q[g.ds]={};
q[g.ds][x.k]=1;trSaveK(TR_QZ,q);
if(typeof nzScan==="function")nzScan();
trQazaDraw();
toast(qn+" কাজা আদায় হয়েছে","পূর্বাবস্থায় ফেরান",function(){
var q2=trLoadK(TR_QZ);
if(q2[g.ds]){delete q2[g.ds][x.k];if(!Object.keys(q2[g.ds]).length)delete q2[g.ds]}
trSaveK(TR_QZ,q2);
if(typeof nzScan==="function")nzScan();
trQazaDraw()})};
ch.appendChild(b)});
r.appendChild(ch);c.appendChild(r)});
if(vis.length>5){
var more=el("button","rs tr-more",TR_QALL?"কম দেখান":"আরও "+prBn(vis.length-5)+" দিন দেখুন");more.type="button";
more.onclick=function(){TR_QALL=!TR_QALL;trQazaDraw()};c.appendChild(more)}}

c.appendChild(el("small","tr-foot","গোনা শুরু "+trStart()+" থেকে, সর্বোচ্চ গত "+prBn(TR_QDAYS)+" দিন। যে ওয়াক্তে টিক দেননি সেটাই কাজা ধরা হয়। ভুল করে বাদ পড়ে থাকলে ওপরে সেই দিনের তারিখে গিয়ে টিক দিন।"))}
