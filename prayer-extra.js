/* আমার কাজ · prayer-extra.js — নামাজের অতিরিক্ত ফিচার (ধাপ ১০)
   হিজরি তারিখ, কিবলার কম্পাস, শুক্রবারের জুমা কার্ড, রমজান মোড, আজকের দোয়া/আয়াত, নামাজ-ডেটার ব্যাকআপ।
   prayer-art.js-এর পরে, namaz.js ও home.js-এর আগে লোড হয়। সবই ফোনের ভেতরে চলে, ইন্টারনেট লাগে না।
   পছন্দ localStorage-এর amarKajPrayerX-এ: {hj: হিজরি দিন মেলানো(-২..+২), rz: "auto"|"on"|"off", jm: {তারিখ:{জুমার সুন্নাতের টিক}}}

   namaz.js ও home.js যা ডাকে
   pxHj(দিন, আজ?)            → হিজরি তারিখের লেখা (আজ হলে মাগরিবের পর পরের হিজরি দিন)
   pxTop(দিন, আজ?)           → {rz: রমজান কার্ড|null, jm: জুমা কার্ড|null}  (নামাজ পাতার জন্য)
   pxHome()                  → {rz, jm} হোমের কার্ড (চালু থাকলে ও দিন মিললে)
   pxDuaCard(হোম?)           → আজকের দোয়া/আয়াতের কার্ড
   pxBottom(পাতা, দিন)       → কিবলা কার্ড + এই ফিচারগুলোর সেটিং
   pxTick(এখন)               → প্রতি সেকেন্ডে কাউন্টডাউন
   pxBackup(), pxBackupClean(), pxRestore(), pxSnap(), pxUnsnap() → ব্যাকআপ ফাইলে নামাজের তথ্য */

var PX_KEY="amarKajPrayerX";
var PX={hj:0,rz:"auto",jm:{}};
function pxEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function pxLoad(){
PX={hj:0,rz:"auto",jm:{}};
try{
var o=JSON.parse(localStorage.getItem(PX_KEY)||"{}");if(!o||typeof o!=="object")return;
if(typeof o.hj==="number"&&isFinite(o.hj))PX.hj=Math.max(-2,Math.min(2,Math.round(o.hj)));
if(o.rz==="on"||o.rz==="off"||o.rz==="auto")PX.rz=o.rz;
if(o.jm&&typeof o.jm==="object"&&!Array.isArray(o.jm))Object.keys(o.jm).forEach(function(d){
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!o.jm[d]||typeof o.jm[d]!=="object")return;
var c={};["gosl","pos","early","kahf","durud","sunnat"].forEach(function(k){if(o.jm[d][k])c[k]=1});PX.jm[d]=c})
}catch(e){if(typeof logErr==="function")logErr("নামাজের অতিরিক্ত সেটিং পড়া",e)}}
function pxSave(){
try{var ks=Object.keys(PX.jm).sort();while(ks.length>120)delete PX.jm[ks.shift()];
localStorage.setItem(PX_KEY,JSON.stringify(PX));if(typeof nzScan==="function")nzScan()}
catch(e){if(typeof logErr==="function")logErr("নামাজের অতিরিক্ত সেটিং সংরক্ষণ",e)}}
pxLoad();

function pxDay0(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function pxAddDay(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}

/* ---------- হিজরি তারিখ (হিসাব করা, ইন্টারনেট ছাড়া) ----------
   চাঁদ দেখার ওপর নির্ভর করে বলে আসল তারিখ হিসাবের চেয়ে ১ দিন এদিক-ওদিক হতে পারে; তাই -২..+২ দিন মেলানোর সেটিং আছে। */
var PX_HM=["মুহাররম","সফর","রবিউল আউয়াল","রবিউস সানি","জমাদিউল আউয়াল","জমাদিউস সানি","রজব","শাবান","রমজান","শাওয়াল","জিলকদ","জিলহজ"];
function pxJdn(y,m,d){var a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;
return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045}
function pxHijriJdn(jd){
var l=jd-1948440+10632,n=Math.floor((l-1)/10631);l=l-10631*n+354;
var j=Math.floor((10985-l)/5316)*Math.floor((50*l)/17719)+Math.floor(l/5670)*Math.floor((43*l)/15238);
l=l-Math.floor((30-j)/15)*Math.floor((17719*j)/50)-Math.floor(j/16)*Math.floor((15238*j)/43)+29;
var m=Math.floor(24*l/709),d=l-Math.floor(709*m/24),y=30*n+j-30;
return {y:y,m:m,d:d}}
/* day = Date; shift = অতিরিক্ত দিন (মাগরিবের পর +১) */
function pxHijri(day,shift){
var h=pxHijriJdn(pxJdn(day.getFullYear(),day.getMonth()+1,day.getDate())+PX.hj+(shift||0));
h.txt=prBn(h.d)+" "+PX_HM[h.m-1]+" "+prBn(h.y)+" হিজরি";return h}
function pxAfterMaghrib(now){try{var T=prTimesSet(pxDay0(now));return !!(T.maghrib&&now.getTime()>=T.maghrib.getTime())}catch(e){return false}}
function pxHj(day,today){
try{return pxHijri(day,today&&pxAfterMaghrib(new Date())?1:0).txt}catch(e){logErr("হিজরি তারিখ",e);return""}}

/* ---------- রমজান মোড ---------- */
function pxRzOn(day,today){
if(PX.rz==="off")return false;if(PX.rz==="on")return true;
try{return pxHijri(day,today&&pxAfterMaghrib(new Date())?1:0).m===9}catch(e){return false}}

function pxRzCard(day,today){
var T=prTimesSet(day),Tn=prTimesSet(pxAddDay(day,1));
if(!T.sehriEnd||!T.iftar||!Tn.sehriEnd)return null;
var h=pxHijri(day,today&&pxAfterMaghrib(new Date())?1:0);
var c=pxEl("div","card pz-sky pz-rz");c.dataset.px="rz";c.dataset.wk="rz";
c.dataset.se=T.sehriEnd.getTime();c.dataset.if=T.iftar.getTime();c.dataset.ts=Tn.sehriEnd.getTime();c.dataset.live=today?"1":"0";
var top=pxEl("div","hm-top");
top.appendChild(pxEl("small",null,h.m===9?"রমজান · রোজা "+prBn(h.d):"রমজান মোড"));
top.appendChild(pxEl("small",null,"সেহরি ও ইফতার"));c.appendChild(top);
var rg=pzRingMake();rg.box.dataset.px="rzring";
var ic=pxEl("span","pz-ic");ic.appendChild(pzIcon("isha"));rg.inner.appendChild(ic);
rg.inner.appendChild(pxEl("b","pz-lab","")).dataset.px="rzlab";
rg.inner.appendChild(pxEl("div","pz-cnt pz-num","")).dataset.px="rzcnt";
c.appendChild(rg.box);
var g=pxEl("div","pz-two");
[["সেহরি শেষ",T.sehriEnd],["ইফতার",T.iftar]].forEach(function(x){
var t=pxEl("div","pz-tile");t.appendChild(pxEl("small",null,x[0]));t.appendChild(pxEl("b",null,prFmt(x[1],PR_DEF.tz)));g.appendChild(t)});
c.appendChild(g);
var d=pxEl("div","pz-dua");
d.appendChild(pxEl("small",null,"ইফতারের দোয়া (প্রচলিত)"));
var ar=pxEl("span","pz-ar","اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ");ar.lang="ar";ar.dir="rtl";d.appendChild(ar);
d.appendChild(pxEl("small",null,"হে আল্লাহ, আপনার জন্যই রোজা রেখেছি, আপনার রিজিক দিয়েই ইফতার করছি।"));
c.appendChild(d);
pxRzTick(c,new Date());
return c}
function pxRzTick(c,now){
var se=+c.dataset.se,io=+c.dataset.if,ts=+c.dataset.ts,t=now.getTime(),lab,ms,fr,
L=c.querySelector('[data-px="rzlab"]'),C=c.querySelector('[data-px="rzcnt"]'),R=c.querySelector('[data-px="rzring"]');
if(!L||!C)return;
if(c.dataset.live!=="1"){lab="এই দিনের সেহরি শেষ";ms=0;C.textContent="";L.textContent=prFmt(new Date(se),PR_DEF.tz);pzRingSet(R,0);return}
if(t<se){lab="সেহরি শেষ হতে বাকি";ms=se-t;fr=1-Math.min(1,ms/21600000)}
else if(t<io){lab="ইফতারে বাকি";ms=io-t;fr=(t-se)/(io-se)}
else{lab="পরের সেহরি শেষ হতে বাকি";ms=ts-t;fr=(t-io)/(ts-io)}
L.textContent=lab;pzText(C,prLeft(ms,true));pzRingSet(R,fr)}

/* ---------- শুক্রবার: জুমার কার্ড ---------- */
var PX_JM=[["gosl","গোসল ও পরিচ্ছন্নতা"],["pos","সুগন্ধি ও পরিষ্কার পোশাক"],["early","আগেভাগে মসজিদে যাওয়া"],["kahf","সূরা কাহফ তিলাওয়াত"],["durud","বেশি করে দরূদ পাঠ"],["sunnat","জুমার আগে-পরের সুন্নাত নামাজ"]];
function pxJmCount(k){var o=PX.jm[k]||{},n=0;PX_JM.forEach(function(x){if(o[x[0]])n++});return n}
function pxJmCard(day,home){
var T=prTimesSet(day);if(!T.dhuhr||!T.asr)return null;
var key=ymd(day);
if(typeof trDone==="function"&&trDone(key,"dhuhr"))return null; /* জুমা পড়া হলে কার্ড আর দেখাবে না */c=pxEl(home?"a":"div","card pz-sky pz-jm"+(home?" hm":""));
if(home)c.href="#namaz";
c.dataset.px="jm";c.dataset.wk="jm";c.dataset.ds=T.dhuhr.getTime();c.dataset.de=T.asr.getTime();c.dataset.key=key;
var top=pxEl("div","hm-top");top.appendChild(pxEl("small",null,"শুক্রবার"));top.appendChild(pxEl("small",null,"জুমার দিন"));c.appendChild(top);
c.appendChild(pxEl("b","pz-jt","জুমা মুবারক"));
c.appendChild(pxEl("div","pz-cnt pz-num","")).dataset.px="jmcnt";
c.appendChild(pxEl("small","pz-js","")).dataset.px="jmlab";
c.appendChild(pxEl("small","pz-js","জুমার ওয়াক্ত: ("+prFmt(T.dhuhr,PR_DEF.tz)+" থেকে আসরের আগে)"));
if(home){
var n=pxJmCount(key);
c.appendChild(pxEl("div","pz-sum","জুমার সুন্নাত "+prBn(n)+"/"+prBn(PX_JM.length)+" · সব দেখুন"))}
else{
var ul=pxEl("div","pz-jl");
PX_JM.forEach(function(x){
if(PX.jm[key]&&PX.jm[key][x[0]])return; /* করা হয়ে গেলে তালিকায় থাকে না */
var b=pxEl("button","pz-jr");b.type="button";b.setAttribute("aria-pressed","false");
b.appendChild(pxEl("i","pz-jck"));b.appendChild(pxEl("span",null,x[1]));
b.onclick=function(){var o=PX.jm[key]||(PX.jm[key]={});o[x[0]]=1;pxSave();b.remove();
var s=c.querySelector(".pz-sum");if(s)s.textContent="জুমার সুন্নাত "+prBn(pxJmCount(key))+"/"+prBn(PX_JM.length);
if(typeof toast==="function")toast(x[1]+" হয়েছে","পূর্বাবস্থায় ফেরান",function(){if(PX.jm[key])delete PX.jm[key][x[0]];pxSave();if(typeof pxReload==="function")pxReload()})};
ul.appendChild(b)});
c.appendChild(ul);
c.appendChild(pxEl("div","pz-sum","জুমার সুন্নাত "+prBn(pxJmCount(key))+"/"+prBn(PX_JM.length)));
c.appendChild(pxEl("small","pz-js","আসরের পর থেকে মাগরিব পর্যন্ত সময়টি দোয়া কবুলের সময় বলে এক মতে আছে।"))}
pxJmTick(c,new Date());
return c}
function pxJmTick(c,now){
var ds=+c.dataset.ds,de=+c.dataset.de,t=now.getTime(),C=c.querySelector('[data-px="jmcnt"]'),L=c.querySelector('[data-px="jmlab"]');
if(!C||!L)return;
if(t<ds){L.textContent="জুমার ওয়াক্ত শুরু হতে বাকি";pzText(C,prLeft(ds-t,true))}
else if(t<de){L.textContent="জুমার ওয়াক্ত চলছে, আসর শুরু হতে বাকি";pzText(C,prLeft(de-t,true))}
else{L.textContent="আজকের জুমার ওয়াক্ত শেষ";pzText(C,"")}}

function pxIsFri(day){return day.getDay()===5}
function pxTop(day,today){
var o={rz:null,jm:null};
try{
if(pxRzOn(day,today))o.rz=pxRzCard(day,today);
if(pxIsFri(day))o.jm=pxJmCard(day,false)
}catch(e){logErr("নামাজের অতিরিক্ত কার্ড",e)}
return o}
function pxHome(){
var o={rz:null,jm:null},now=new Date(),day=pxDay0(now);
try{
if(homeOn("ramadan")&&pxRzOn(day,true))o.rz=pxRzCard(day,true);
if(homeOn("jumah")&&pxIsFri(day))o.jm=pxJmCard(day,true)
}catch(e){logErr("হোমের নামাজের কার্ড",e)}
return o}
function pxTick(now){
document.querySelectorAll('[data-px="rz"]').forEach(function(c){pxRzTick(c,now)});
document.querySelectorAll('[data-px="jm"]').forEach(function(c){pxJmTick(c,now)})}

/* ---------- আজকের দোয়া/আয়াত ----------
   [আরবি, অর্থ, সূত্র]। দিনের ক্রমে একটি করে ঘোরে। নির্ভরযোগ্য কোনো বই থেকে মিলিয়ে নেওয়া ভালো। */
var PX_DUA=[
["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","হে আমাদের রব, আমাদের দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আগুনের শাস্তি থেকে বাঁচান।","সূরা বাকারা ২:২০১"],
["رَبِّ زِدْنِي عِلْمًا","হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।","সূরা ত্বা-হা ২০:১১৪"],
["حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ","আল্লাহই আমাদের জন্য যথেষ্ট, তিনি কতই না উত্তম কর্মবিধায়ক।","সূরা আলে ইমরান ৩:১৭৩"],
["إِنَّ مَعَ الْعُسْرِ يُسْرًا","নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি।","সূরা ইনশিরাহ ৯৪:৬"],
["فَاذْكُرُونِي أَذْكُرْكُمْ","তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব।","সূরা বাকারা ২:১৫২"],
["رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي","হে আমার রব, আমার বক্ষ প্রশস্ত করে দিন এবং আমার কাজ সহজ করে দিন।","সূরা ত্বা-হা ২০:২৫-২৬"],
["وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ","যে আল্লাহর ওপর ভরসা করে, তার জন্য তিনিই যথেষ্ট।","সূরা তালাক ৬৫:৩"],
["أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ","জেনে রাখো, আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়।","সূরা রা'দ ১৩:২৮"],
["إِنَّ اللَّهَ مَعَ الصَّابِرِينَ","নিশ্চয়ই আল্লাহ ধৈর্যশীলদের সাথে আছেন।","সূরা বাকারা ২:১৫৩"],
["رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا","হে আমাদের রব, হেদায়েত দেওয়ার পর আমাদের অন্তর বাঁকা করে দেবেন না।","সূরা আলে ইমরান ৩:৮"],
["رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ","হে আমাদের রব, আমাদের থেকে কবুল করুন; নিশ্চয়ই আপনি সর্বশ্রোতা, সর্বজ্ঞ।","সূরা বাকারা ২:১২৭"],
["رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ","হে আমার রব, আপনি আমার প্রতি যে কল্যাণ নাজিল করবেন, আমি তার মুখাপেক্ষী।","সূরা কাসাস ২৮:২৪"],
["لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ","আপনি ছাড়া কোনো ইলাহ নেই, আপনি পবিত্র; নিশ্চয়ই আমি জালিমদের অন্তর্ভুক্ত ছিলাম।","সূরা আম্বিয়া ২১:৮৭"],
["رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ","হে আমার রব, ক্ষমা করুন ও দয়া করুন; আপনিই সর্বশ্রেষ্ঠ দয়ালু।","সূরা মুমিনুন ২৩:১১৮"],
["وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَى","আর অচিরেই আপনার রব আপনাকে দেবেন, ফলে আপনি সন্তুষ্ট হবেন।","সূরা দুহা ৯৩:৫"],
["رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ","হে আমাদের রব, হিসাব কায়েমের দিনে আমাকে, আমার পিতা-মাতাকে ও মুমিনদের ক্ষমা করুন।","সূরা ইবরাহীম ১৪:৪১"],
["وَقُلْ رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا","বলুন, হে আমার রব, তাঁদের দুজনের প্রতি দয়া করুন, যেভাবে তাঁরা শৈশবে আমাকে লালন-পালন করেছেন।","সূরা বনী ইসরাঈল ১৭:২৪"],
["حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ","আল্লাহই আমার জন্য যথেষ্ট, তিনি ছাড়া কোনো ইলাহ নেই; তাঁরই ওপর আমি ভরসা করলাম।","সূরা তাওবা ৯:১২৯"],
["وَاصْبِرْ وَمَا صَبْرُكَ إِلَّا بِاللَّهِ","আর আপনি ধৈর্য ধরুন; আপনার ধৈর্য তো আল্লাহরই সাহায্যে।","সূরা নাহল ১৬:১২৭"],
["اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي","হে আল্লাহ, আপনি ক্ষমাশীল, ক্ষমা করতে ভালোবাসেন; আমাকে ক্ষমা করুন।","হাদিস · তিরমিজি"],
["يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ","হে অন্তরের পরিবর্তনকারী, আমার অন্তরকে আপনার দ্বীনের ওপর দৃঢ় রাখুন।","হাদিস · তিরমিজি"],
["اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ","হে আল্লাহ, আপনার জিকির, শোকর ও সুন্দরভাবে ইবাদত করতে আমাকে সাহায্য করুন।","হাদিস · আবু দাউদ"],
["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ","আল্লাহ পবিত্র, তাঁরই প্রশংসা; মহান আল্লাহ পবিত্র।","হাদিস · বুখারি ও মুসলিম"],
["لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","আল্লাহর সাহায্য ছাড়া কোনো উপায় বা শক্তি নেই।","হাদিস · বুখারি ও মুসলিম"],
["رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا","হে আমাদের রব, আমরা ভুলে গেলে বা ভুল করলে আমাদের পাকড়াও করবেন না।","সূরা বাকারা ২:২৮৬"],
["وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ","তোমরা যেখানেই থাকো, তিনি তোমাদের সাথে আছেন।","সূরা হাদীদ ৫৭:৪"],
["فَإِنِّي قَرِيبٌ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ","আমি তো নিকটেই; প্রার্থনাকারী যখন আমাকে ডাকে, আমি তার ডাকে সাড়া দিই।","সূরা বাকারা ২:১৮৬"]];
var pxDuaOff=0;
function pxDuaIdx(){var n=new Date(),doy=Math.floor((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(n.getFullYear(),0,0))/86400000);
return ((doy+pxDuaOff)%PX_DUA.length+PX_DUA.length)%PX_DUA.length}
function pxDuaCard(){
var c=pxEl("div","card hm pz-duacard");c.dataset.px="dua";
function fill(){
c.textContent="";var d=PX_DUA[pxDuaIdx()];
var top=pxEl("div","hm-top");top.appendChild(pxEl("b",null,"আজকের দোয়া/আয়াত"));top.appendChild(pxEl("small",null,d[2]));c.appendChild(top);
var ar=pxEl("div","pz-ar2",d[0]);ar.lang="ar";ar.dir="rtl";c.appendChild(ar);
c.appendChild(pxEl("p","pz-mn",d[1]));
var a=pxEl("div","acts");
var nb=pxEl("button","ghost","আরেকটি");nb.type="button";nb.onclick=function(){pxDuaOff++;fill()};a.appendChild(nb);
var cb=pxEl("button","ghost","কপি");cb.type="button";cb.onclick=function(){
var tx=d[0]+"\n"+d[1]+" ("+d[2]+")";
try{navigator.clipboard.writeText(tx).then(function(){toast("কপি হয়েছে")},function(){toast("কপি করা যায়নি")})}catch(e){toast("কপি করা যায়নি")}};a.appendChild(cb);
c.appendChild(a)}
fill();return c}

/* ---------- কিবলার দিক ---------- */
var PX_KAABA=[21.4225,39.8262];
function pxQibla(lat,lng){
var r=Math.PI/180,p1=lat*r,p2=PX_KAABA[0]*r,dl=(PX_KAABA[1]-lng)*r;
var b=Math.atan2(Math.sin(dl)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl))/r;
var a=Math.sin((p2-p1)/2)*Math.sin((p2-p1)/2)+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)*Math.sin(dl/2);
return {deg:(b+360)%360,km:6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))}}
var pxCmpOn=false,pxCmpFn=null,pxCmpEv=null,pxCmpSin=0,pxCmpCos=0,pxCmpHit=false;
function pxCmpStop(){
if(pxCmpFn){removeEventListener("deviceorientationabsolute",pxCmpFn,true);removeEventListener("deviceorientation",pxCmpFn,true)}
pxCmpFn=null;pxCmpOn=false}
function pxQiblaCard(){
var d=prDistrictFind(PR_SET.dist),q=pxQibla(d.lat,d.lng),NS="http://www.w3.org/2000/svg";
var c=pxEl("div","card pz-qb");c.id="pxQ";
c.appendChild(pxEl("b",null,"কিবলার দিক"));
c.appendChild(pxEl("small",null,d.bn+" থেকে কাবা "+prBn(Math.round(q.km))+" কিমি দূরে। কিবলা উত্তর থেকে ঘড়ির কাঁটার দিকে "+prBn(q.deg.toFixed(1))+"°"));
var box=pxEl("div","pz-cmp");
var s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 200 200");s.setAttribute("aria-hidden","true");
function mk(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
var dial=mk("g",{"class":"pz-dial"},s);dial.id="pxDial";
mk("circle",{cx:100,cy:100,r:92,"class":"pz-c1"},dial);mk("circle",{cx:100,cy:100,r:70,"class":"pz-c2"},dial);
for(var i=0;i<72;i++){var a=i*5,l=i%9===0?10:(i%3===0?6:3.5),r=i*5*Math.PI/180;
mk("line",{x1:100+Math.sin(r)*92,y1:100-Math.cos(r)*92,x2:100+Math.sin(r)*(92-l),y2:100-Math.cos(r)*(92-l),"class":"pz-tk"},dial)}
[["উ",0],["পূ",90],["দ",180],["প",270]].forEach(function(x){var r=x[1]*Math.PI/180,t=mk("text",{x:100+Math.sin(r)*56,y:100-Math.cos(r)*56+5,"text-anchor":"middle","class":x[1]===0?"pz-n":"pz-w"},dial);t.textContent=x[0]});
var kg=mk("g",{transform:"rotate("+q.deg.toFixed(1)+" 100 100)"},dial);
mk("line",{x1:100,y1:100,x2:100,y2:22,"class":"pz-ql"},kg);
var kb=mk("g",{transform:"translate(100 16)"},kg);mk("rect",{x:-9,y:-9,width:18,height:18,rx:2,"class":"pz-kb"},kb);mk("path",{d:"M-9 -3h18",stroke:"#d9b24a","stroke-width":2},kb);
mk("path",{d:"M100 2 L94 -6 L106 -6Z","class":"pz-mk",transform:"translate(0 6)"},s);
box.appendChild(s);c.appendChild(box);
var st=pxEl("div","pz-qs","");st.id="pxQs";st.setAttribute("aria-live","polite");c.appendChild(st);
var bt=pxEl("button","rs","কম্পাস চালু করুন");bt.type="button";bt.id="pxQb";
function setS(t){st.textContent=t}
setS("ফোন সমতলে ধরে কম্পাস চালু করুন। উপরের তীরচিহ্ন ফোনের মুখ দেখায়; কাবার ঘর ওই তীরের নিচে এলে সেটাই কিবলা। কম্পাস না চললে ওপরের কোণ ধরে আসল কম্পাসে মিলিয়ে নিন।");
bt.onclick=function(){
if(pxCmpOn){pxCmpStop();bt.textContent="কম্পাস চালু করুন";dial.style.transform="";setS("কম্পাস বন্ধ।");return}
var go=function(){
pxCmpOn=true;pxCmpSin=0;pxCmpCos=0;pxCmpHit=false;bt.textContent="কম্পাস বন্ধ করুন";setS("সেন্সর থেকে দিক নেওয়া হচ্ছে… ফোনটি ৮-এর মতো ঘুরিয়ে নিলে সঠিক হয়।");
var got=false;
pxCmpFn=function(ev){
if(!document.getElementById("pxQ")){pxCmpStop();return}
var h=null;
if(typeof ev.webkitCompassHeading==="number")h=ev.webkitCompassHeading;
else if(ev.absolute===true&&typeof ev.alpha==="number")h=(360-ev.alpha)%360;
else if(ev.type==="deviceorientationabsolute"&&typeof ev.alpha==="number")h=(360-ev.alpha)%360;
if(h==null)return;
got=true;
var r=h*Math.PI/180;pxCmpSin=pxCmpSin*.8+Math.sin(r)*.2;pxCmpCos=pxCmpCos*.8+Math.cos(r)*.2;
var hd=(Math.atan2(pxCmpSin,pxCmpCos)*180/Math.PI+360)%360;
dial.style.transformOrigin="100px 100px";dial.style.transform="rotate("+(-hd).toFixed(1)+"deg)";
var df=Math.abs(((q.deg-hd+540)%360)-180),ok=df<=4;
c.classList.toggle("pz-hit",ok);
setS(ok?"আপনি কিবলার দিকে মুখ করে আছেন ✓":"কিবলা থেকে "+prBn(Math.round(df))+"° দূরে। ফোন ঘুরিয়ে কাবার ঘর ওপরের তীরের নিচে আনুন।");
if(ok&&!pxCmpHit){try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
pxCmpHit=ok};
addEventListener("deviceorientationabsolute",pxCmpFn,true);addEventListener("deviceorientation",pxCmpFn,true);
setTimeout(function(){if(pxCmpOn&&!got){pxCmpStop();bt.textContent="কম্পাস চালু করুন";setS("এই ফোন বা ব্রাউজার থেকে কম্পাসের তথ্য পাওয়া গেল না। ওপরের কোণ (উত্তর থেকে "+prBn(q.deg.toFixed(0))+"°) আসল কম্পাসে মিলিয়ে নিন।")}},3500)};
try{
if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==="function"){
DeviceOrientationEvent.requestPermission().then(function(r){if(r==="granted")go();else setS("কম্পাসের অনুমতি দেওয়া হয়নি।")}).catch(function(){setS("কম্পাসের অনুমতি পাওয়া যায়নি।")})}
else go()}catch(e){logErr("কিবলা কম্পাস",e);setS("কম্পাস চালু করা যায়নি।")}};
c.appendChild(bt);
return c}

/* ---------- এই ফিচারগুলোর সেটিং ---------- */
function pxSettingsCard(redraw){
var c=pxEl("div","card pz-set");c.appendChild(pxEl("b",null,"তারিখ ও রমজানের সেটিং"));
c.appendChild(pxEl("small",null,"হিজরি তারিখ চাঁদ দেখার ওপর নির্ভর করে, তাই আপনার এলাকার সঙ্গে না মিললে দিন মিলিয়ে নিন। আজকের হিজরি তারিখ: "+pxHj(pxDay0(new Date()),true)));
var s1=pxEl("div","seg");
[-2,-1,0,1,2].forEach(function(n){var b=pxEl("button",null,n===0?"ঠিক আছে":(n>0?"+":"−")+prBn(Math.abs(n)));b.type="button";b.setAttribute("aria-pressed",String(PX.hj===n));
b.onclick=function(){PX.hj=n;pxSave();redraw()};s1.appendChild(b)});
c.appendChild(s1);
c.appendChild(pxEl("small",null,"রমজান মোড (সেহরি-ইফতার বড় করে দেখানো)"));
var s2=pxEl("div","seg");
[["auto","রমজানে নিজে চালু"],["on","সবসময়"],["off","বন্ধ"]].forEach(function(x){var b=pxEl("button",null,x[1]);b.type="button";b.setAttribute("aria-pressed",String(PX.rz===x[0]));
b.onclick=function(){PX.rz=x[0];pxSave();redraw()};s2.appendChild(b)});
c.appendChild(s2);return c}

function pxBottom(R,day,redraw){
try{
R.appendChild(pxEl("h2",null,"কিবলা"));R.appendChild(pxQiblaCard());
R.appendChild(pxEl("h2",null,"আজকের দোয়া/আয়াত"));R.appendChild(pxDuaCard());
R.appendChild(pxSettingsCard(redraw))
}catch(e){logErr("নামাজের অতিরিক্ত অংশ",e)}}

/* ---------- ব্যাকআপ: নামাজ-সংক্রান্ত সব ডেটা ----------
   ব্যাকআপ ফাইলের "namaz" অংশ। ফোনের localStorage-এর এই চাবিগুলো যায়: */
var PX_BK=[["salat","amarKajSalat","day"],["qaza","amarKajQaza","day"],["nafl","amarKajNafl","day"],["from","amarKajSalatFrom","str"],["set","amarKajPrayer","obj"],["rm","amarKajPrayerRm","obj"],["x","amarKajPrayerX","obj"],["home","amarKajHome","obj"]];
function pxRead(key){try{return localStorage.getItem(key)}catch(e){return null}}
function pxBackup(){
var o={};
PX_BK.forEach(function(k){var raw=pxRead(k[1]);if(raw==null)return;
if(k[2]==="str"){o[k[0]]=raw;return}
try{o[k[0]]=JSON.parse(raw)}catch(e){}});
return o}
/* ফাইল থেকে আসা তথ্য ছেঁকে নেওয়া: শুধু সংখ্যা/সত্য-মিথ্যা/ছোট লেখা/ছোট বস্তু, সীমিত গভীরতা */
function pxSan(v,depth,cnt){
if(typeof v==="number")return isFinite(v)?v:undefined;
if(typeof v==="boolean"||v===null)return v;
if(typeof v==="string")return v.length<=200?v:undefined;
if(depth>4||cnt.n>6000)return undefined;
if(Array.isArray(v)){if(v.length>100)return undefined;var a=[];v.forEach(function(x){cnt.n++;var y=pxSan(x,depth+1,cnt);if(y!==undefined)a.push(y)});return a}
if(typeof v==="object"){var o={},ks=Object.keys(v);if(ks.length>1000)return undefined;
ks.forEach(function(k){cnt.n++;if(k.length>40||k==="__proto__"||k==="constructor"||k==="prototype")return;var y=pxSan(v[k],depth+1,cnt);if(y!==undefined)o[k]=y});return o}
return undefined}
function pxBackupClean(n){
if(!n||typeof n!=="object"||Array.isArray(n))return null;
var o={},cnt={n:0},any=0;
PX_BK.forEach(function(k){var v=n[k[0]];if(v===undefined)return;
if(k[2]==="str"){if(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)){o[k[0]]=v;any=1}return}
if(!v||typeof v!=="object"||Array.isArray(v))return;
v=pxSan(v,0,cnt);if(!v)return;
if(k[2]==="day"){var d={};Object.keys(v).forEach(function(x){if(/^\d{4}-\d{2}-\d{2}$/.test(x)&&v[x]&&typeof v[x]==="object"&&!Array.isArray(v[x]))d[x]=v[x]});v=d}
o[k[0]]=v;any=1});
return any?o:null}
function pxSnap(){var s={};PX_BK.forEach(function(k){s[k[1]]=pxRead(k[1])});return s}
function pxReload(){
try{if(typeof prSetLoad==="function")prSetLoad()}catch(e){}
try{if(typeof prmLoad==="function")prmLoad()}catch(e){}
pxLoad();
try{if(typeof homeDraw==="function")homeDraw()}catch(e){}
try{var v=document.getElementById("namaz");if(v&&v.classList.contains("on")&&typeof nzDraw==="function")nzDraw()}catch(e){}}
function pxUnsnap(s){
try{Object.keys(s).forEach(function(k){if(s[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,s[k])})}catch(e){logErr("নামাজের তথ্য ফেরানো",e)}
pxReload()}
/* mode: "merge" = দিনের টিক মিলিয়ে নেওয়া (দুই দিকের টিকই থাকে), সেটিং যা আছে তা-ই থাকে, না থাকলে ফাইল থেকে;
   "replace" = ফাইলের তথ্য দিয়ে বদলে দেওয়া। ফল: কয়টি জিনিস বদলাল */
function pxRestore(n,mode){
if(!n)return 0;var ch=0;
PX_BK.forEach(function(k){
if(n[k[0]]===undefined)return;
var cur=null;
try{cur=pxRead(k[1]);if(k[2]!=="str"&&cur)cur=JSON.parse(cur)}catch(e){cur=null}
var out;
if(mode==="replace"||cur==null||cur===""){out=n[k[0]]}
else if(k[2]==="day"){out=cur&&typeof cur==="object"?cur:{};
Object.keys(n[k[0]]).forEach(function(d){var a=out[d]&&typeof out[d]==="object"?out[d]:{},b=n[k[0]][d];Object.keys(b).forEach(function(f){if(!a[f])a[f]=b[f]});out[d]=a})}
else out=cur;
try{localStorage.setItem(k[1],k[2]==="str"?String(out):JSON.stringify(out));ch++}catch(e){logErr("নামাজের তথ্য ফেরানো",e)}});
pxReload();return ch}
