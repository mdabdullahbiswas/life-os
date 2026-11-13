/* আমার কাজ · speedo-modes.js — speedo.js-এর অংশ 4/6: বাহনের মোড, রং, আইকন, মোড বদল (৭.৭)। speedo-data.js-এর পরে, উপরের ক্রমে লোড হবে। */

/* ───── ধাপ ৭.৭.১: মোডের (বাহনের) তালিকা ─────
   আটটি মোড, এই ক্রমে (SP_MODES, ৭.১.১): walk হাঁটা · run দৌড় · cycle সাইকেল · moto মোটরসাইকেল · bus বাস · car গাড়ি · train ট্রেন · boat লঞ্চ। ক্রমটি ধীর থেকে দ্রুত, আর মোড বাছার সারিতে (৭.৭.৩) এই ক্রমেই দেখানো হবে।
   মোডের আইডি (ইংরেজি, ছোট) ফোনে ও ট্রিপের রো-তে থাকে, কখনো বদলাবে না (বদলালে পুরোনো ট্রিপ ভুল পড়া হবে)। বাংলা নাম শুধু দেখানোর জন্য, SP_MODE_BN-এ এক জায়গায়।
   spModeBn(m) → বাংলা নাম, মোড অচেনা বা না থাকলে "" (ডাকনেওয়ালা দরকারে SP_MODE_NONE "ঠিক হয়নি" দেখাবে: ট্রিপের রো-তে m না থাকা মানে মোড এখনো ঠিক হয়নি, ৭.১.১)।
   spModeList() → [{id, bn}, ...] আট মোড, ক্রম ঠিক রেখে, প্রতিবার নতুন কপি (বদলালেও আসল তালিকা অক্ষত)।
   রং, আইকন ও গতির সীমা ৭.৭.২-এ। ত্রুটি ছোড়ে না। */
var SP_MODE_BN={walk:"হাঁটা",run:"দৌড়",cycle:"সাইকেল",moto:"মোটরসাইকেল",bus:"বাস",car:"গাড়ি",train:"ট্রেন",boat:"লঞ্চ"};
var SP_MODE_NONE="ঠিক হয়নি";

function spModeBn(m){return spModeOk(m)?SP_MODE_BN[m]:""}

function spModeList(){return SP_MODES.map(function(m){return {id:m,bn:SP_MODE_BN[m]}})}

/* ───── ধাপ ৭.৭.২: প্রতিটি মোডের রং, আইকন ও সাধারণ গতিসীমা ─────
   রং: SP_MODE_COLOR (#rrggbb, ছোট হাতের)। আটটি রং আলাদা, আলো ও অন্ধকার দুই থিমেই পড়া যায় এমন মাঝারি টোন (সেক্টরের রঙের পরিবারের, sectors.js-এর PAL থেকে)। স্পিডোমিটারের পটভূমি ও পথের রেখা (৭.৯.৩, ৭.১০) এই রঙে বদলাবে। রং বদলাতে চাইলে শুধু এই এক তালিকা।
   spModeColor(m) → "#rrggbb", মোড অচেনা বা না থাকলে "" (ডাকনেওয়ালা তখন থিমের নিজের রং, যেমন var(--muted), ধরবে: ট্রিপে মোড "ঠিক হয়নি" হলে কোনো মোডের রং ধার করা ভুল হতো)।
   আইকন: প্রতিটির নিজের রঙে রঙিন ইনলাইন SVG (বাইরের ছবি বা ফাইল নেই, ফোনে অফলাইনেও চলে)। ২৪×২৪ ক্যানভাস, মোডের রঙের হালকা গোল পটভূমির ওপর একই রঙের রেখার ছবি। রং CSS color দিয়ে বসে (currentColor), তাই অচেনা মোডে রং না দিলে আইকন আশপাশের লেখার রং নেয় আর মাঝে "?" দেখায়।
   spModeIconSvg(m, size) → SVG-র লেখা (স্ট্রিং), size পিক্সেল (৮..২৫৬-এর বাইরে বা সংখ্যা না হলে ২৪)। আইকনে লেখা নেই, aria-hidden=true, কারণ পাশে বাংলা নাম (spModeBn) থাকবে। ছবির ভেতরের অংশ শুধু এই ফাইলের নিজের ধ্রুবক থেকে আসে, ব্যবহারকারীর কিছু ঢোকে না।
   spModeIcon(m, size) → একই আইকন DOM উপাদান হিসেবে (ক্লাস sp-mi), না বানানো গেলে (পর্দা নেই বা ত্রুটি) null। পর্দার ডাকনেওয়ালা এটা, পরীক্ষা ওপরেরটা ব্যবহার করে।
   গতিসীমা: SP_MODE_RANGE, কিমি/ঘণ্টায় [নিচ, ওপর], "চলার সময় সাধারণত এই ব্যান্ডে থাকে" (কম ও বেশি দুই প্রান্তে কিছুক্ষণ বাইরে যাওয়া স্বাভাবিক, যেমন জ্যামে বাস থেমে যায়)। ব্যান্ডগুলো ইচ্ছে করে কিছুটা ওভারল্যাপ করে (দৌড় আর সাইকেল, বাস আর গাড়ি), তাই শুধু গতি দিয়ে মোড ঠিক হয় না: এজন্যই অটো মোড (৭.৮) গতির সঙ্গে থামার ধরন, ওঠানামা ও দিক বদলও দেখে।
     হাঁটা ২–৭ · দৌড় ৭–১৮ · সাইকেল ৮–২৮ · মোটরসাইকেল ১৫–৮০ · বাস ১০–৭০ · গাড়ি ১৫–১০০ · ট্রেন ৩০–১১০ · লঞ্চ ১০–৩৫
   spModeRange(m) → {lo, hi} মি/সে-তে (ট্রিপের রো-তে গতি মি/সে-তে থাকে, ৭.১.১, তাই ঠিক সেই এককে; কিমি/ঘণ্টা ÷ ৩.৬, গোল করা নয়), প্রতিবার নতুন কপি। মোড অচেনা বা না থাকলে null।
   যা এই ধাপ করে না: মোডভেদে "এর বেশি হলে সন্দেহ" সর্বোচ্চ সীমা (৭.৭.৫, এটা সাধারণ ব্যান্ড থেকে অনেক ওপরে, আলাদা সংখ্যা), অটো মোডের আন্দাজ (৭.৮)। রং ও আইকনের পর্দায় বসানো ৭.৭.৩ (মোড বাছার সারি) ও ৭.৯-এ। ত্রুটি ছোড়ে না। */
var SP_MODE_COLOR={walk:"#22a55b",run:"#f08a24",cycle:"#14b8a6",moto:"#e5484d",bus:"#ec4899",car:"#3b82f6",train:"#8b5cf6",boat:"#0ea5e9"};
var SP_MODE_RANGE={walk:[2,7],run:[7,18],cycle:[8,28],moto:[15,80],bus:[10,70],car:[15,100],train:[30,110],boat:[10,35]};
var SP_MODE_ICON={
walk:'<circle cx="13" cy="5.6" r="1.6" fill="currentColor" stroke="none"/><path d="M13 9l-1.5 4 2.5 2.5.6 3.6M11.5 13l-2 5.6M13 9l3 2.2M13 9.4 10 11"/>',
run:'<circle cx="14.6" cy="5.6" r="1.6" fill="currentColor" stroke="none"/><path d="M13 9.4l-2.6 3.6 3 2-1 4.2M10.4 13l-3 1.2M13 9.4l3.6 1.4 1.6 2.6M13.4 15l3.6 1.4.5 2.8"/>',
cycle:'<circle cx="7" cy="15" r="3.2"/><circle cx="17" cy="15" r="3.2"/><path d="M7 15l3-5.5h5L17 15M10 9.5 12.6 15M8.6 9.5h3M15 9.5l-.8-2h2"/>',
moto:'<circle cx="6.6" cy="15.4" r="2.8"/><circle cx="17.4" cy="15.4" r="2.8"/><path d="M6.6 15.4 9 11h4.4l2 4.4M13.4 11l1.2-3H17M9 11 8.2 9H6M10.4 15.4h3.2"/>',
bus:'<rect x="5" y="5" width="14" height="12" rx="2.5"/><path d="M5 11h14M8 14.2h1M15 14.2h1M7.6 17v2.2M16.4 17v2.2"/>',
car:'<path d="M4.6 14.4V12l1.7-3.9a1.8 1.8 0 0 1 1.7-1.1h8a1.8 1.8 0 0 1 1.7 1.1L19.4 12v2.4a1 1 0 0 1-1 1H5.6a1 1 0 0 1-1-1zM4.6 12h14.8"/><circle cx="8" cy="17" r="1.5"/><circle cx="16" cy="17" r="1.5"/>',
train:'<path d="M8 4.5h8A2.5 2.5 0 0 1 18.5 7v8a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 15V7A2.5 2.5 0 0 1 8 4.5zM5.5 11h13M9 14.2h.01M15 14.2h.01M8.6 17.5 7 20M15.4 17.5 17 20"/>',
boat:'<path d="M4 14.5h16l-2.3 3.8H6.3zM7 14.5v-4h10v4M9.5 10.5v-3h5v3M12 7.5V5"/>'};
var SP_MODE_ICON_NONE='<circle cx="12" cy="12" r="5.5"/><path d="M10.4 10.2a1.7 1.7 0 1 1 2.4 1.5c-.6.3-.8.7-.8 1.3M12 15.6h.01"/>';

function spModeColor(m){return spModeOk(m)?SP_MODE_COLOR[m]:""}

function spModeRange(m){
if(!spModeOk(m))return null;
var r=SP_MODE_RANGE[m];return {lo:r[0]/3.6,hi:r[1]/3.6}}

function spIconSize(n){return typeof n==="number"&&isFinite(n)&&n>=8&&n<=256?n:24}

/* আইকনের ভেতরের অংশ: মোড চিনলে তার ছবি, নইলে "?"। ডাকনেওয়ালার হাতে কিছু ঢোকে না: শুধু ওপরের ধ্রুবক */
function spModeIconInner(m){return spModeOk(m)?SP_MODE_ICON[m]:SP_MODE_ICON_NONE}

function spModeIconSvg(m,size){
var n=spIconSize(size),c=spModeColor(m);
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" class="sp-mi" aria-hidden="true"'+(c?' style="color:'+c+'"':'')+'>'
+'<circle cx="12" cy="12" r="12" fill="currentColor" fill-opacity=".14" stroke="none"/>'
+'<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+spModeIconInner(m)+'</g></svg>'}

function spModeIcon(m,size){
if(typeof document==="undefined"||!document.createElementNS)return null;
try{
var NS="http://www.w3.org/2000/svg",n=spIconSize(size),c=spModeColor(m);
var s=document.createElementNS(NS,"svg");
s.setAttribute("viewBox","0 0 24 24");s.setAttribute("width",String(n));s.setAttribute("height",String(n));
s.setAttribute("class","sp-mi");s.setAttribute("aria-hidden","true");
if(c)s.style.color=c;
var bg=document.createElementNS(NS,"circle");
bg.setAttribute("cx","12");bg.setAttribute("cy","12");bg.setAttribute("r","12");bg.setAttribute("fill","currentColor");bg.setAttribute("fill-opacity",".14");bg.setAttribute("stroke","none");
s.appendChild(bg);
var g=document.createElementNS(NS,"g");
g.setAttribute("fill","none");g.setAttribute("stroke","currentColor");g.setAttribute("stroke-width","1.7");g.setAttribute("stroke-linecap","round");g.setAttribute("stroke-linejoin","round");
g.innerHTML=spModeIconInner(m);
s.appendChild(g);return s}
catch(e){spErr("মোডের আইকন",e);return null}}

/* ───── ধাপ ৭.৭.৩: হাতে মোড বাছার সারি (এক চাপে বদল) ─────
   spModePick(cur, id) → {mode, changed}: বাছাইয়ের নিয়ম, পর্দা ছাড়া। id চেনা মোড আর cur থেকে আলাদা হলে {mode:id, changed:true}, নইলে {mode:cur (চেনা হলে, না হলে null), changed:false}। অর্থাৎ বাছা মোডে আবার চাপলে কিছুই বদলায় না (চাপ দিয়ে "বাতিল" করা যায় না, কারণ "ঠিক হয়নি" ব্যবহারকারীর বাছার জিনিস নয়, ৭.৭.১)।
   spModeRow(opts) → div.chips.sp-modes (পাতায় বসানো ডাকনেওয়ালার কাজ)। আটটি বাটন, ক্রম SP_MODES-এর (ধীর থেকে দ্রুত), প্রতিটিতে মোডের আইকন (৭.৭.২) ও বাংলা নাম। বিদ্যমান chips ধাঁচ: বাছাটির aria-pressed="true", রং --c-তে মোডের রঙে। পর্দার জন্য আলাদা CSS লাগে না, ৭.৯-এ সারির মাপ ও স্ক্রল ঠিক হবে।
     opts.value     এখনকার মোড (SP_MODES-এর একটি)। না থাকলে বা ভুল হলে কোনোটাই বাছা নয় (মানে "ঠিক হয়নি")
     opts.onPick    onPick(নতুন মোড, আগের মোড বা null), শুধু যখন সত্যিই বদলায়। এটা false ফেরত দিলে (যেমন ট্রিপ শেষ, বদলানো যাবে না) বাছাই আগের অবস্থায় ফেরে। ত্রুটি ছুড়লে বাছাই থাকে, ত্রুটি লগে যায়। অন্য কিছু ফেরত দিলে বা কিছু না দিলে বাছাই বহাল
     opts.disabled  true হলে সব বাটন বন্ধ
   ফেরত উপাদানে তিনটি হাতিয়ার (ডাকনেওয়ালা ৭.৭.৪, ৭.৮-এ ব্যবহার করবে): spGet() এখনকার মোড বা null · spSet(id) পর্দার বাছাই বদলায় কিন্তু onPick ডাকে না (অটো মোড বা ফেরানো ট্রিপ নিজে বদলালে; ভুল id হলে "ঠিক হয়নি"-তে ফেরে) · spDisable(true/false)।
   এই ধাপ ট্রিপের রো-তে m লেখে না আর ট্রিপের মাঝে অংশ ভাগ করে না: সেটা ৭.৭.৪, onPick-এর ভেতরে। ত্রুটি ছোড়ে না। */
var SP_MODE_ROW_TXT={label:"বাহন বাছুন"};

function spModePick(cur,id){
var c=spModeOk(cur)?cur:null;
if(spModeOk(id)&&id!==c)return {mode:id,changed:true};
return {mode:c,changed:false}}

function spModeRow(opts){
var o=opts&&typeof opts==="object"?opts:{};
var cur=spModeOk(o.value)?o.value:null,off=o.disabled===true;
var row=spEl("div","chips sp-modes");
row.setAttribute("role","group");row.setAttribute("aria-label",SP_MODE_ROW_TXT.label);
var btns={};
function paint(){SP_MODES.forEach(function(m){
var b=btns[m];b.setAttribute("aria-pressed",m===cur?"true":"false");b.disabled=off})}
SP_MODES.forEach(function(m){
var b=spEl("button","sp-mode");b.type="button";
b.style.setProperty("--c",SP_MODE_COLOR[m]);
b.setAttribute("data-mode",m);
var ic=spModeIcon(m,22);if(ic)b.appendChild(ic);
b.appendChild(spEl("span",null,SP_MODE_BN[m]));
b.addEventListener("click",function(){
if(off)return;
var r=spModePick(cur,m);
if(!r.changed)return;
var prev=cur;cur=r.mode;paint();
var back=false;
try{if(typeof o.onPick==="function")back=o.onPick(m,prev)===false}
catch(e){spErr("মোড বাছার কলব্যাক",e)}
if(back){cur=prev;paint()}});
btns[m]=b;row.appendChild(b)});
row.spGet=function(){return cur};
row.spSet=function(id){cur=spModeOk(id)?id:null;paint()};
row.spDisable=function(v){off=v===true;paint()};
paint();return row}

/* ───── ধাপ ৭.৭.৪: ট্রিপের মাঝে মোড বদল, প্রতিটি অংশ আলাদা মনে রাখা ─────
   ট্রিপের রো-তে অংশ থাকে g-তে (৭.১.১): [[শুরুর সময় (ms), মোড], ...], প্রতিটি এন্ট্রি একটি অংশের শুরু, অংশ চলে পরের এন্ট্রির শুরু পর্যন্ত (শেষটি ট্রিপের শেষ বা এখন পর্যন্ত)। প্রথম এন্ট্রি ট্রিপের শুরুর সময়েই। হেঁটে বাসে উঠলে g = [[শুরু,"walk"],[ওঠার সময়,"bus"]]। একটি অংশই থাকলে g থাকে না, তখন সব m।
   spTripSetMode(মোড, {now}) → চলতি (চলছে বা বিরতির) ট্রিপের মোড বদল। ফল {ok:true, changed, replaced, retro, trip, saved, msg} বা {ok:false, why, msg}। ব্যর্থ হলে কিছু বদলায় না।
     why: "badmode" (অচেনা মোড) · "notrip" (চলতি ট্রিপ নেই, শেষ বা শুরু হয়নি) · "time" (সময় অবৈধ, ট্রিপের শুরুর বা এখনকার অংশের শুরুর আগে) · "full" (অংশ SP_SEG_MAX-এ পৌঁছেছে) · "state" (ভেতরের ত্রুটি)।
     এখনকার মোডেই আবার বাছলে {ok:true, changed:false}, কিছু লেখা হয় না।
     নিয়ম তিনটি:
       ১ ভুল চাপ শোধরানো: এখনকার অংশ SP_SEG_FIX (১০ সেকেন্ড)-এর কম পুরোনো হলে নতুন অংশ খোলা হয় না, ওই অংশের মোডই বদলে যায় (replaced:true)। এতে আগের অংশের মোডের সমান হলে দুই অংশ জুড়ে একটি হয়। নইলে ভুল চাপে ১ সেকেন্ডের অংশ জমত।
       ২ মোড তখনো ঠিক হয়নি (m নেই, অংশও নেই) হলে প্রথম বাছাই পুরো ট্রিপের মোড হয়ে যায়, আগের অংশ আলাদা করা হয় না (retro:true), কারণ আগে কিছু ঠিক ছিল না।
       ৩ নইলে এখনকার সময়ে নতুন অংশ খোলে।
     m (প্রধান মোড) প্রতিটি বদলে নতুন করে বসে: যে মোডে সবচেয়ে বেশি সময় (বিরতির সময়সহ) গেছে, সমান হলে পরেরটি। দূরত্ব দিয়ে নয়, কারণ অংশভেদে দূরত্ব এখানে হাতে নেই। ৭.১১-এর সারসংক্ষেপে দরকার হলে দূরত্ব দিয়ে আবার বের করা যাবে (spSegParts-এ অংশের সময়সীমা আছে)।
     রো মেমোরিতে বসে ও ফোনে লেখা হয়। লেখা না গেলে (জায়গা ভরা) বদল তবু কার্যকর, saved:false ও msg-তে সতর্কতা (বিরতির মতো, ৭.৬.৩)।
   spTripCurMode() → চলতি ট্রিপের এখনকার মোড (শেষ অংশের), না থাকলে বা ট্রিপ না থাকলে null।
   spSegParts(ট্রিপ, শেষ) → [{m, from, to}, ...], অংশগুলো সময়ের ক্রমে। শেষ ট্রিপের e, না থাকলে দেওয়া সময় (ms), তা-ও না থাকলে শুরু। m অংশের মোড, ঠিক না হলে null। পরে পথের রেখায় মোড বদলের চিহ্ন (৭.১০.৬), ইতিহাসে মোডভেদে হিসাব (৭.১১.৭) ও মোডভেদে গতিসীমা (৭.৭.৫) এটি ব্যবহার করবে। কিছু লেখে না।
   spMainMode(অংশের তালিকা) → সবচেয়ে বেশি সময়ের মোড (সমান হলে পরেরটি), মোড ঠিক না থাকলে null।
   spTripModeRow(opts) → ৭.৭.৩-এর সারি, চলতি ট্রিপের সঙ্গে জোড়া: শুরুর বাছাই এখনকার মোড, চাপলে spTripSetMode, ব্যর্থ হলে সারি আগের বাছাইয়ে ফেরে। opts.onResult(ফল) প্রতিবার ডাকা হয় (ব্যর্থ বা saved:false হলে পর্দা msg দেখাবে)। opts.now (পরীক্ষার জন্য), disabled।
   যা এই ধাপ করে না: অটো মোড (৭.৭.৫-এ সীমার সন্দেহ, ৭.৮-এ চেনা)। শুরুর আগে মোড বাছা spTripStart-এর mode দিয়ে, এখানে নয়। ত্রুটি ছোড়ে না। */
var SP_SEG_FIX=10000;
var SP_MODESET_TXT={
badmode:"এই বাহন চেনা গেল না।",
notrip:"এখন কোনো ট্রিপ চলছে না, তাই বাহন বদলানো যাবে না।",
time:"ফোনের ঘড়ি ঠিক নেই বা সময় আগের অংশের আগে পড়ে গেছে। ফোনের সেটিংয়ে ঘড়ি ঠিক করে আবার চেষ্টা করুন।",
full:"এই ট্রিপে বাহন বদলের সীমা শেষ। আগের বাহনেই ট্রিপ চলবে।",
state:"ভেতরের ত্রুটি: বাহন বদলানো যায়নি। আবার চেষ্টা করুন।",
save:"নতুন বাহন ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে)। ট্রিপ চলবে, কিন্তু অ্যাপ হঠাৎ বন্ধ হলে এই বদল ফিরবে না।"};

/* ট্রিপের রো থেকে অংশের তালিকা [[শুরু, মোড বা null], ...]। প্রথম এন্ট্রি সবসময় ট্রিপের শুরুতে। g প্রথমে শুরুর পরে এলে (পুরোনো বা বাইরের ডেটা) আগের অংশ m দিয়ে, m না থাকলে সেই অংশ পরের অংশে মিলিয়ে নেওয়া হয় (ঠিক না-হওয়া অংশ আলাদা রাখার মানে নেই) */
function spSegList(c){
var g=c.g||[];
if(!g.length)return [[c.s,spModeOk(c.m)?c.m:null]];
var L=g.map(function(x){return [x[0],x[1]]});
if(L[0][0]>c.s){
if(spModeOk(c.m))L.unshift([c.s,c.m]);
else L[0][0]=c.s}
return L}

function spPartsOf(L,end){
return L.map(function(x,i){
var to=i+1<L.length?L[i+1][0]:end;
return {m:x[1],from:x[0],to:to>x[0]?to:x[0]}})}

function spMainMode(parts){
if(!Array.isArray(parts))return null;
var tot={},idx={},best=null;
parts.forEach(function(p,i){
if(!p||!spModeOk(p.m))return;
var d=+p.to-+p.from;if(!isFinite(d)||d<0)d=0;
tot[p.m]=(tot[p.m]||0)+d;idx[p.m]=i});
Object.keys(tot).forEach(function(m){
if(best===null||tot[m]>tot[best]||(tot[m]===tot[best]&&idx[m]>idx[best]))best=m});
return best}

function spSegParts(trip,end){
var c=trip&&typeof trip==="object"?spCleanTrip(trip):null;
if(!c)return [];
var e=c.e||spTime(end)||c.s;
if(e<c.s)e=c.s;
return spPartsOf(spSegList(c),e)}

function spTripCurMode(){
var c=spTripCur();
if(!c)return null;
var L=spSegList(c);
return L[L.length-1][1]}

function spModeSetFail(why){return {ok:false,why:why,msg:SP_MODESET_TXT[why]}}

function spTripSetMode(mode,opts){
try{
var o=opts&&typeof opts==="object"?opts:{};
if(!spModeOk(mode))return spModeSetFail("badmode");
var row=spTripRow?spCleanTrip(spTripRow):null;
if(!row||(row.st!=="run"&&row.st!=="pause"))return spModeSetFail("notrip");
var t=spTime(o.now===undefined?Date.now():o.now);
if(!t||t<row.s)return spModeSetFail("time");
var L=spSegList(row),last=L[L.length-1];
if(t<last[0])return spModeSetFail("time");
if(last[1]===mode)return {ok:true,changed:false,replaced:false,retro:false,trip:row,saved:true,msg:""};
var replaced=false,retro=false;
if(L.length===1&&last[1]===null){last[1]=mode;retro=true}
else if(t-last[0]<SP_SEG_FIX){
last[1]=mode;replaced=true;
if(L.length>=2&&L[L.length-2][1]===mode)L.pop()}
else{
if(L.length>=SP_SEG_MAX)return spModeSetFail("full");
L.push([t,mode])}
var nr=Object.assign({},row);
if(L.length===1){nr.m=L[0][1];delete nr.g}
else{nr.g=L.map(function(x){return [x[0],x[1]]});nr.m=spMainMode(spPartsOf(L,t))}
nr.u=t;
var c=spCleanTrip(nr);
var good=!!c&&(L.length===1?(c.m===L[0][1]&&!c.g):(!!c.g&&c.g.length===L.length&&L.every(function(x,i){return c.g[i][0]===x[0]&&c.g[i][1]===x[1]})));
if(!good)return spModeSetFail("state");
spTripRow=c;spRec.dirty=true;
var saved=spTripPersist(c);
return {ok:true,changed:true,replaced:replaced,retro:retro,trip:spCleanTrip(c),saved:saved,msg:saved?"":SP_MODESET_TXT.save}}
catch(e){spErr("ট্রিপের মোড বদল",e);return spModeSetFail("state")}}

function spTripModeRow(opts){
var o=opts&&typeof opts==="object"?opts:{};
return spModeRow({value:spTripCurMode(),disabled:o.disabled===true,onPick:function(m){
var r=spTripSetMode(m,{now:o.now});
spSafeCb(o.onResult,r,"মোড বদলের কলব্যাক");
return r.ok}})}

/* ───── ধাপ ৭.৭.৫: মোডভেদে সর্বোচ্চ গতির যুক্তিসঙ্গত সীমা ─────
   SP_MODE_MAXV (কিমি/ঘণ্টা): মোডের সাধারণ ব্যান্ডের (SP_MODE_RANGE, ৭.৭.২) চেয়ে অনেক ওপরে একটি সীমা, "এর বেশি হলে মোডটি সম্ভবত ভুল (বা জিপিএসের গোলমাল)"। এটা সাধারণ ব্যান্ড নয়, আর কারও জন্য আইনি গতিসীমা নয়।
     হাঁটা ২০ · দৌড় ৩৫ · সাইকেল ৬০ · মোটরসাইকেল ১৬০ · বাস ১২০ · গাড়ি ২০০ · ট্রেন ১৬০ · লঞ্চ ৭০
   spModeMax(m) → সীমা মি/সে-তে (কিমি/ঘণ্টা ÷ ৩.৬, গোল করা নয়), মোড অচেনা বা না থাকলে null।
   spSpeedSuspect(মোড, v) → v (মি/সে) মোডের সীমার ঠিক বেশি হলে true (সীমার সমান হলে false), নইলে false। v অবৈধ (সংখ্যা না, ঋণাত্মক, NaN, অসীম) হলে null (বিচারের উপায় নেই)। মোড অচেনা বা না থাকলে (ঠিক হয়নি) সার্বজনীন SP_VMAX (১২০ মি/সে) দিয়ে বিচার, অর্থাৎ বাস্তবে কখনোই সন্দেহ নয়।
   এই সীমা দিয়ে গতির বিন্দু বাদ দেওয়া হয় না, কারণ মোড ভুল বাছা হলে (বাসে বসে "হাঁটা") সব বিন্দু বাদ পড়ে ট্রিপের দূরত্ব শূন্য হতো। সন্দেহ দুটি কাজে লাগে:
     ক সর্বোচ্চ গতির রেকর্ডে: ডাকনেওয়ালা (৭.৫.৪-এর স্পাইক-ছাঁকনির পরে) গতি রেকর্ডে দেওয়ার আগে দেখবে: if(spSpeedSuspect(মোড, c)!==true) max=scMaxSpeed(max,c);  সন্দেহের গতি "সর্বোচ্চ" হতে পারে না (scMaxSpeed কমে না, তাই একবার ঢুকলে চিরকালের ভুল রেকর্ড), ঝলকও (৭.৯.১১) আসবে না।
     খ ভুল মোডের হুঁশিয়ারি: spModeWatch (নিচে)।
   spModeWatch() → প্রতি ট্রিপে একটি পাহারাদার বস্তু (স্মৃতিসহ, spSpikeGuard-এর মতো, ডাকনেওয়ালা রাখবে):
     w.push(মোড, v, t) → null বা {mode, v, n, ms, cands}। v এই বিন্দুর ছাঁকা গতি (মি/সে), t বিন্দুর সময় (ms, বাড়ন্ত)। টানা SP_OVER_N (৬) বিন্দু আর কমপক্ষে SP_OVER_MS (৮ সেকেন্ড) ধরে প্রতিটি গতি মোডের সীমার ওপরে থাকলে একবার সেই হুঁশিয়ারি ফেরে। v সেই টানা বিন্দুগুলোর গড়, cands সেই গতিতে সম্ভব অন্য মোডগুলো (SP_MODES-এর ক্রমে; মোডের সাধারণ ব্যান্ডে গড় গতি পড়লে, বর্তমান মোড বাদ), খালিও হতে পারে। কোন মোড সুপারিশ হবে তা ডাকনেওয়ালা (৭.৮.৭) ঠিক করবে, লেখাও (SP_OVER_TXT.ask)।
     একবার ছাড়ার পর আর ছাড়ে না, যতক্ষণ না টানা SP_OVER_CALM (৬) বিন্দু সীমার নিচে ফেরে বা reset হয় বা মোড বদলায় (বদলালে সব স্মৃতি মোছে): ঘণ্টাভর একই কথা বিরক্ত করবে না।
     অবৈধ v বা t (সংখ্যা না, আগের t-র সমান বা আগের) টানা ধারা ভেঙে দেয় কিন্তু ছাড়া-হওয়ার অবস্থা বদলায় না। মোড অচেনা বা না থাকলে ধারা ভাঙে, কিছু ছাড়ে না।
     w.reset() স্মৃতি পুরো খালি (বিরতি, ফাঁকের পর, ৭.৬.৩, ৭.৬.৮: আগের ও পরের গতি টানা নয়)। w.state() → {n, fired} পরীক্ষা ও ডিবাগের জন্য।
   যা এই ধাপ করে না: ধীর গতির উল্টো ভুল ("বাস" অথচ হাঁটছেন) আর মোড চেনা (৭.৮), হুঁশিয়ারির পর্দা ও "হ্যাঁ/না" বাটন (৭.৮.৭), ব্যবহারকারী "না" বললে সেটা মনে রাখা (৭.৮.৮)। ত্রুটি ছোড়ে না। */
var SP_MODE_MAXV={walk:20,run:35,cycle:60,moto:160,bus:120,car:200,train:160,boat:70};
var SP_OVER_N=6,SP_OVER_MS=8000,SP_OVER_CALM=6;
var SP_OVER_TXT={ask:"এই গতি এই বাহনের জন্য অনেক বেশি। বাহন কি বদলেছেন?"};

function spModeMax(m){return spModeOk(m)?SP_MODE_MAXV[m]/3.6:null}

function spSpeedOk(v){return typeof v==="number"&&isFinite(v)&&v>=0}

function spSpeedSuspect(mode,v){
if(!spSpeedOk(v))return null;
var cap=spModeMax(mode);
if(cap===null)cap=SP_VMAX;
return v>cap}

/* গড় গতি v (মি/সে)-তে সম্ভব মোড: নিজের সাধারণ ব্যান্ডে পড়ে ও সীমার নিচে */
function spOverCands(cur,v){
return SP_MODES.filter(function(m){
if(m===cur)return false;
var r=spModeRange(m);
return v>=r.lo&&v<=r.hi&&v<=spModeMax(m)})}

function spModeWatch(){
var mode=null,n=0,sum=0,t0=null,tl=null,fired=false,calm=0;
function clear(){n=0;sum=0;t0=null}
return {
push:function(m,v,t){
try{
if(m!==mode){mode=spModeOk(m)?m:null;clear();tl=null;fired=false;calm=0}
var cap=spModeMax(mode),tm=typeof t==="number"&&isFinite(t)?t:null;
if(cap===null||!spSpeedOk(v)||tm===null||(tl!==null&&tm<=tl)){clear();return null}
tl=tm;
if(v>cap){
calm=0;
if(n===0)t0=tm;
n++;sum+=v;
if(!fired&&n>=SP_OVER_N&&tm-t0>=SP_OVER_MS){
fired=true;
var avg=sum/n;
return {mode:mode,v:avg,n:n,ms:tm-t0,cands:spOverCands(mode,avg)}}
return null}
clear();
if(fired){calm++;if(calm>=SP_OVER_CALM){fired=false;calm=0}}
return null}
catch(e){spErr("মোডের সীমার পাহারা",e);return null}},
reset:function(){mode=null;clear();tl=null;fired=false;calm=0},
state:function(){return {n:n,fired:fired}}}}

