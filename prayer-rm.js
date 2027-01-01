/* আমার কাজ · prayer-rm.js (ধাপ ৭) — নামাজের নিজের মতো রিমাইন্ডার
   prayer.js, prayer-set.js, nafl.js ও tracker.js-এর পরে লোড হয়। নামাজ পাতার (#namaz) নিচে সেটিং বসে।
   নোটিফিকেশন দেখানো app.js-এর showNt() দিয়ে, অনুমতি চাওয়া askNt() দিয়ে।

   কী কী রিমাইন্ডার
   ফরজ ওয়াক্ত  : প্রতিটির আলাদা চালু/বন্ধ। "শুরু" — ঠিক সময়ে বা ৫/১০/১৫/৩০ মিনিট আগে, "শেষ" — ১০/১৫/২০/৩০ মিনিট আগে।
   সেহরি/ইফতার : সেহরি শেষ (ফজর শুরু) ও ইফতারের (মাগরিব) কিছু আগে বা ঠিক সময়ে। রমজান ছাড়া অন্য রোজাতেও কাজে লাগে।
   নফল         : তাহাজ্জুদ, ইশরাক, চাশত, আওয়াবিন, সালাতুত তাসবিহ — প্রতিটির নিজের সেট করা সময়ে।
   ওই ওয়াক্তে বা নফলে টিক দেওয়া থাকলে রিমাইন্ডার আর আসে না।

   মূল ফাংশন
   prmDraw(R)      → namaz.js ডাকে, পাতায় রিমাইন্ডারের সেটিং আঁকে
   prmEvents(দিন)  → সেই দিনের সব রিমাইন্ডার [{id,at,until,title,body}]
   prmCheck()      → এখন সময় হয়েছে এমন রিমাইন্ডার দেখায় (প্রতি ৩০ সেকেন্ডে ও অ্যাপ সামনে এলে চলে)

   সেটিং localStorage-এর amarKajPrayerRm-এ, দেখানো হয়ে গেছে এমন রিমাইন্ডারের তালিকা amarKajPrayerFired-এ (৩ দিন পর মুছে যায়)।
   অ্যাপ পুরো বন্ধ থাকলে ব্রাউজার নিজে জেগে রিমাইন্ডার দিতে পারে না; তখনকার জন্য prayer-push.js (ধাপ ৮) সময়সূচি সার্ভারে পাঠায়। */

var PRM_KEY="amarKajPrayerRm",PRM_FIRED="amarKajPrayerFired";
var PRM_FARZ=[["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]];
/* নফলের শুরুর ধরা সময় (ঋতুভেদে ওয়াক্ত বদলায়, তাই নিজে ঠিক করে নিন) */
var PRM_NAFL=[["tahajjud","তাহাজ্জুদ","03:30"],["ishraq","ইশরাক","07:00"],["chasht","চাশত (দোহা)","09:30"],["awwabin","আওয়াবিন","18:45"],["tasbih","সালাতুত তাসবিহ","21:00"]];
var PRM_ST=[0,5,10,15,30],PRM_EN=[10,15,20,30],PRM_FM=[0,5,10,15,30,60];
var PRM={farz:{},sehri:{on:false,m:15},iftar:{on:false,m:10},nafl:{}};

function prmEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function prmMin(v,dflt){return typeof v==="number"&&isFinite(v)&&v>=0&&v<=180?Math.round(v):dflt}
function prmTime(v,dflt){return typeof v==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:dflt}

/* ---- সেটিং জমা ---- */
function prmReset(){
PRM_FARZ.forEach(function(f){PRM.farz[f[0]]={on:false,st:0,en:null}});
PRM_NAFL.forEach(function(n){PRM.nafl[n[0]]={on:false,t:n[2]}});
PRM.sehri={on:false,m:15};PRM.iftar={on:false,m:10}}

function prmLoad(){
prmReset();
try{
var raw=localStorage.getItem(PRM_KEY);if(!raw)return;
var o=JSON.parse(raw)||{},c;
PRM_FARZ.forEach(function(f){
c=o.farz&&o.farz[f[0]];if(!c)return;
PRM.farz[f[0]]={on:c.on===true,st:c.st===null?null:prmMin(c.st,0),en:c.en==null?null:prmMin(c.en,null)}});
["sehri","iftar"].forEach(function(k){
c=o[k];if(!c)return;PRM[k]={on:c.on===true,m:prmMin(c.m,PRM[k].m)}});
PRM_NAFL.forEach(function(n){
c=o.nafl&&o.nafl[n[0]];if(!c)return;
PRM.nafl[n[0]]={on:c.on===true,t:prmTime(c.t,n[2])}})
}catch(e){if(typeof logErr==="function")logErr("রিমাইন্ডারের সেটিং পড়া",e)}}

function prmSave(){
try{localStorage.setItem(PRM_KEY,JSON.stringify(PRM))}
catch(e){if(typeof logErr==="function")logErr("রিমাইন্ডারের সেটিং সংরক্ষণ",e)}}

function prmCount(){
var n=0;
PRM_FARZ.forEach(function(f){if(PRM.farz[f[0]].on)n++});
PRM_NAFL.forEach(function(x){if(PRM.nafl[x[0]].on)n++});
if(PRM.sehri.on)n++;if(PRM.iftar.on)n++;
return n}

function prmFiredLoad(){
try{var o=JSON.parse(localStorage.getItem(PRM_FIRED)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}
catch(e){return{}}}
function prmFiredSave(o){
var now=Date.now();
Object.keys(o).forEach(function(k){if(now-o[k]>3*86400000)delete o[k]});
try{localStorage.setItem(PRM_FIRED,JSON.stringify(o))}
catch(e){if(typeof logErr==="function")logErr("রিমাইন্ডারের তালিকা সংরক্ষণ",e)}}

/* ---- কোন দিন কোন রিমাইন্ডার কখন ---- */
function prmEvents(day){
var out=[],ds=ymd(day),tz=PR_DEF.tz;
if(typeof prTimesSet!=="function"||typeof prPeriods!=="function")return out;
var T=prTimesSet(day),P=prPeriods(T,prTimesSet(new Date(day.getFullYear(),day.getMonth(),day.getDate()+1)));

PRM_FARZ.forEach(function(f){
var c=PRM.farz[f[0]],p=P.filter(function(x){return x.key===f[0]})[0];
if(!c.on||!p)return;
if(typeof trDone==="function"&&trDone(ds,f[0]))return;
var fname=typeof prName==="function"?prName(f[0],day):f[1];
var span="শুরু "+prFmt(p.start,tz)+" · শেষ "+prFmt(p.end,tz);
if(c.st!=null)out.push({id:"f-"+f[0]+"-s",
at:p.start.getTime()-c.st*60000,until:p.start.getTime()+30*60000,
title:c.st?fname+"-এর ওয়াক্ত শুরু হতে "+prBn(c.st)+" মিনিট বাকি":fname+"-এর ওয়াক্ত শুরু হয়েছে",body:span});
if(c.en!=null)out.push({id:"f-"+f[0]+"-e",
at:p.end.getTime()-c.en*60000,until:p.end.getTime(),
title:fname+"-এর ওয়াক্ত শেষ হতে "+prBn(c.en)+" মিনিট বাকি",body:"শেষ "+prFmt(p.end,tz)+" · এখনও পড়েননি"})});

if(PRM.sehri.on&&T.sehriEnd){
var m=PRM.sehri.m;
out.push({id:"sehri",at:T.sehriEnd.getTime()-m*60000,until:T.sehriEnd.getTime(),
title:m?"সেহরি শেষ হতে "+prBn(m)+" মিনিট বাকি":"সেহরির সময় শেষ হচ্ছে",body:"সেহরি শেষ "+prFmt(T.sehriEnd,tz)})}
if(PRM.iftar.on&&T.iftar){
var q=PRM.iftar.m;
out.push({id:"iftar",at:T.iftar.getTime()-q*60000,until:T.iftar.getTime()+10*60000,
title:q?"ইফতারের "+prBn(q)+" মিনিট বাকি":"ইফতারের সময় হয়েছে",body:"ইফতার "+prFmt(T.iftar,tz)})}

PRM_NAFL.forEach(function(n){
var c=PRM.nafl[n[0]];if(!c.on)return;
if(typeof nfDone==="function"&&nfDone(ds,n[0]))return;
var hm=c.t.split(":"),at=new Date(day.getFullYear(),day.getMonth(),day.getDate(),+hm[0],+hm[1]).getTime();
var info=null;if(typeof NF_LIST!=="undefined")info=NF_LIST.filter(function(x){return x.k===n[0]})[0];
out.push({id:"n-"+n[0],at:at,until:at+30*60000,title:n[1]+" নামাজের সময়",body:info?info.r:"আপনার ঠিক করা সময়"})});
return out}

/* গতকাল ও আজ দেখা হয় (এশার শেষ রিমাইন্ডার মাঝরাত পেরিয়ে যেতে পারে) */
function prmCheck(){
if(!("Notification" in window)||Notification.permission!=="granted"||typeof showNt!=="function"||!prmCount())return;
var now=Date.now(),f=prmFiredLoad(),ch=false,b=new Date();
[-1,0].forEach(function(o){
var day=new Date(b.getFullYear(),b.getMonth(),b.getDate()+o);
prmEvents(day).forEach(function(e){
var key=ymd(day)+"|"+e.id+"|"+e.at;
if(now<e.at||now>=e.until||f[key])return;
f[key]=now;ch=true;
showNt(e.title,e.body,"prm-"+key)})});
if(ch)prmFiredSave(f)}

/* ---- সেটিং-এর পাতা ---- */
function prmSel(opts,cur,fn){
var s=document.createElement("select");
opts.forEach(function(o){var e=document.createElement("option");e.value=o[0];e.textContent=o[1];if(String(o[0])===String(cur))e.selected=true;s.appendChild(e)});
s.onchange=function(){fn(s.value)};return s}

function prmOpt(txt,ctl){var l=prmEl("label",null,txt);l.appendChild(ctl);return l}

function prmRow(body,sub,label,c,opts){
var r=prmEl("div","prm-row"),k=prmEl("button","nf-ck");
k.type="button";k.setAttribute("aria-pressed",c.on?"true":"false");k.setAttribute("aria-label",label+" রিমাইন্ডার");
k.onclick=function(){c.on=!c.on;prmSave();prmFill(body,sub)};
r.appendChild(k);r.appendChild(prmEl("b",null,label));body.appendChild(r);
if(c.on){var o=prmEl("div","prm-opt");opts(o);body.appendChild(o)}}

function prmFill(body,sub){
body.textContent="";
var n=prmCount();sub.textContent=n?"চালু আছে: "+prBn(n)+"টি":"সব বন্ধ";

/* নোটিফিকেশনের অবস্থা */
var st=prmEl("div","prm-st");
if(!("Notification" in window)){st.appendChild(prmEl("small",null,"এই ব্রাউজারে নোটিফিকেশন চলে না।"))}
else if(Notification.permission==="granted"){
st.appendChild(prmEl("small",null,"নোটিফিকেশন চালু আছে।"));
var tb=prmEl("button","rs","পরীক্ষা করুন");tb.type="button";
tb.onclick=function(){if(typeof showNt==="function")showNt("রিমাইন্ডার পরীক্ষা","এভাবে নামাজের রিমাইন্ডার আসবে","prm-test")};
st.appendChild(tb)}
else if(Notification.permission==="denied"){st.appendChild(prmEl("small",null,"ব্রাউজার বা ফোনের সেটিংসে এই অ্যাপের নোটিফিকেশন বন্ধ করা আছে। সেখান থেকে চালু করে নিন।"))}
else{
st.appendChild(prmEl("small",null,"রিমাইন্ডার পেতে আগে নোটিফিকেশনের অনুমতি দিন।"));
var ab=prmEl("button","rs","নোটিফিকেশন চালু করুন");ab.type="button";
ab.onclick=function(){
if(typeof askNt==="function")askNt();else Notification.requestPermission();
var tries=0,iv=setInterval(function(){
tries++;
if(Notification.permission!=="default"||tries>60){clearInterval(iv);prmFill(body,sub)}},500)};
st.appendChild(ab)}
body.appendChild(st);
if(typeof prsLine==="function")body.appendChild(prsLine());

/* ফরজ */
body.appendChild(prmEl("div","prm-h","ফরজ ওয়াক্ত"));
PRM_FARZ.forEach(function(f){
var c=PRM.farz[f[0]];
prmRow(body,sub,typeof prName==="function"?prName(f[0],new Date()):f[1],c,function(o){
o.appendChild(prmOpt("শুরুর",prmSel([["","বন্ধ"]].concat(PRM_ST.map(function(m){return[m,m?prBn(m)+" মিনিট আগে":"ঠিক সময়ে"]})),c.st==null?"":c.st,function(v){c.st=v===""?null:+v;prmSave()})));
o.appendChild(prmOpt("শেষের",prmSel([["","বন্ধ"]].concat(PRM_EN.map(function(m){return[m,prBn(m)+" মিনিট আগে"]})),c.en==null?"":c.en,function(v){c.en=v===""?null:+v;prmSave()})))})});

/* সেহরি, ইফতার */
body.appendChild(prmEl("div","prm-h","সেহরি ও ইফতার"));
[["sehri","সেহরি শেষ হওয়ার"],["iftar","ইফতারের"]].forEach(function(x){
var c=PRM[x[0]];
prmRow(body,sub,x[0]==="sehri"?"সেহরি শেষ":"ইফতার",c,function(o){
o.appendChild(prmOpt(x[1],prmSel(PRM_FM.map(function(m){return[m,m?prBn(m)+" মিনিট আগে":"ঠিক সময়ে"]}),c.m,function(v){c.m=+v;prmSave()})))})});

/* নফল */
body.appendChild(prmEl("div","prm-h","নফল নামাজ"));
PRM_NAFL.forEach(function(x){
var c=PRM.nafl[x[0]];
prmRow(body,sub,x[1],c,function(o){
var t=document.createElement("input");t.type="time";t.value=c.t;
t.onchange=function(){if(/^([01]\d|2[0-3]):[0-5]\d$/.test(t.value)){c.t=t.value;prmSave()}else t.value=c.t};
o.appendChild(prmOpt("প্রতিদিন",t))})});

body.appendChild(prmEl("small","nz-foot","ওই ওয়াক্ত বা নফলে টিক দেওয়া থাকলে রিমাইন্ডার আসে না। নফলের সময় নিজে ঠিক করুন, ঋতুভেদে ওয়াক্ত বদলায়। অ্যাপ পুরো বন্ধ থাকলে সার্ভারের পুশে আসে, ওপরের লাইনে তার অবস্থা দেখুন।"))}

function prmDraw(R){
R.appendChild(prmEl("h2",null,"রিমাইন্ডার"));
var d=prmEl("details","hp"),sm=document.createElement("summary"),l=prmEl("span");
l.appendChild(prmEl("b",null,"নামাজের রিমাইন্ডার"));
var sub=prmEl("small",null,"");l.appendChild(sub);sm.appendChild(l);d.appendChild(sm);
var body=prmEl("div","hl prm");d.appendChild(body);
prmFill(body,sub);R.appendChild(d)}

/* ---- নিজে নিজে চলা ---- */
prmLoad();
setInterval(prmCheck,30000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)prmCheck()});
setTimeout(prmCheck,3000);
