/* আমার কাজ · speedo-page.js — speedo.js-এর অংশ 5/6: #speedo পাতা ও গতিসীমা সতর্কতা (৭.৯.১, ৭.১২.১)। speedo-data.js-এর পরে, উপরের ক্রমে লোড হবে। */

/* ───── ধাপ ৭.৯.১: পাতার কাঠামো ও #speedo পাতা ─────
   index.html-এ <section class="view" id="speedo"><div id="spRoot"></div></section> (বাকি পাতার ধাঁচে), core.js-এর titles-এ speedo, আর show()-এ spOpen() ডাক। আরও পাতায় কার্ড #speedo-তে নিয়ে যায়।
   spPage() → {root, problem, gauge, digital, num, unit, compass, signal, stats:{max, dist, time, avg}, modes, ctl, note} (সবই DOM উপাদান, root বাদে ভেতরের জায়গাগুলো খালি পাত্র)। প্রতিবার নতুন গাছ বানায়, কিছু লেখে না, পাতায় বসায় না। পরের ধাপগুলো এই পাত্রে ঢোকাবে, এই ধাপে ভেতরে কিছু আঁকা হয় না:
     problem  জিপিএস চালানোর বাধার কার্ড (৭.২.২), শুরুতে লুকানো (hidden)। আসল ফাংশন spOpen-এ।
     gauge    গোল গতিমিটারের জায়গা (৭.৯.২), গোল, aria-label সহ role=img। ভেতরে digital (৭.৯.৬) মাঝখানে বসে।
     num, unit  digital-এর ভেতরে বড় সংখ্যা (শুরুতে \"০\") ও এখনকার এককের নাম (সেটিংয়ের un থেকে, spOpen-এ বসে)।
     compass  দিকের কম্পাসের জায়গা (৭.৯.৮), signal  সিগন্যালের তিন দাগের জায়গা (৭.৯.৯), দুটি একই সারিতে।
     stats    চার ঘর: max (সর্বোচ্চ গতি), dist (দূরত্ব), time (সময়), avg (গড় গতি) (৭.৯.৭)। প্রতিটি ঘরে লেবেল ও মান (শুরুতে \"—\"), stats.max.val ইত্যাদি মান-উপাদান।
     modes    বাহন বাছার সারির জায়গা (৭.৭.৩ spTripModeRow বসবে), ctl  শুরু/বিরতি/শেষ বাটনের জায়গা (৭.৬, ৭.৯.১০)।
     note     নিচের ছোট মুছে যাওয়ার মতো লেখা: পাতাটি এখনো তৈরি হচ্ছে। শেষ ধাপে মুছবে।
   ধাপ ৭.১২.৪ (ভাগ ৪.৩.১): speedo-place.js লোড থাকলে (typeof plLiveMake) হিরো কার্ডের সবার ওপরে এলাকার নামের ঘর বসে, P.livePlace = {el, pin, txt} (শুরুতে লুকানো ও ফাঁকা)। না থাকলে P.livePlace null, পাতা আগের মতোই।
   spOpen() → পাতা খোলার ডাক (show() ডাকে, প্রতিবার #speedo-তে ঢুকলে)। #spRoot না থাকলে বা document না থাকলে null। প্রথমবার spPage() বানিয়ে #spRoot-এ বসায়, পরের বার একই গাছ রাখে (পরের ধাপের অবস্থা হারায় না), তবে প্রতিবার দুটি জিনিস নতুন করে মেলায়: জিপিএস চালানোর বাধা (spGpsProblem, নিরাপদ ঠিকানা বা জিপিএস নেই) থাকলে problem কার্ডে বাংলা কারণ ও root-এ data-blocked=\"1\", নইলে কার্ড লুকানো ও data-blocked=\"0\"; আর এককের নাম (সেটিং বদলে থাকতে পারে)। ফেরত spPage-এর বস্তু। ত্রুটি ছোড়ে না (লগে যায়, null ফেরে)।
   ধাপ ৭.৯.২: gauge-এর ভেতরে গোল গতিমিটার (speedo-art.js-এর sgMake, দাগ, সংখ্যা ও কাঁটা) বসে, digital-এর নিচে (আগে)। spPage-এর বস্তুতে P.g (হাতিয়ার: set(গতি), setScale, ...), speedo-art.js না থাকলে null। কাঁটা সরাতে জিপিএসের প্রতিটি গতিতে P.g.glide(গতি) (মসৃণ, ৭.৯.৪), শুরুতে P.g.set(০), পাতা ছাড়লে P.g.stop(); spOpen প্রতিবার স্কেল মেলায় (এককের ও চলতি ট্রিপের মোডের সর্বোচ্চ, sgMax)।
   ধাপ ৭.৯.৬: বড় সংখ্যা P.num-এ বাংলা অঙ্কে, sgMake-এর opts.num দিয়ে কাঁটার (দেখানো) গতির সঙ্গে গুনে গুনে বদলায়, আলাদা কিছু ডাকতে হয় না।\n   ধাপ ৭.৯.৭: spPaintPage প্রতিবার spStatsPaint(P, spTripCur(), একক) ডাকে: সর্বোচ্চ গতি, দূরত্ব, সময় (চলার+থামার), গড় গতি (চলার সময় ধরে); ট্রিপ না থাকলে সব "—"। লেখা বানায় speedo-art.js-এর sgFmtSpeed/sgFmtDist/sgFmtTime।\n   ধাপ ৭.৯.৮: P.compass-এর ভেতরে কম্পাস (speedo-art.js-এর sgCompassMake, P.cmp; না থাকলে null)। দিক জানাতে P.cmp.set(ডিগ্রি) (জিপিএসের heading, উত্তর থেকে ঘড়ির কাঁটার দিকে), অজানা হলে P.cmp.set(null)। শুরুতে নাম "—"।\n   ধাপ ৭.৯.৯: P.signal-এ সিগন্যালের সূচক (sgSignalMake, P.sig; না থাকলে null)। জিপিএসের প্রতিটি নতুন বিন্দুতে spSigPaint(P, acc) ডাকলে তিন দাগ ও নাম মেলে (ভালো ৩, মোটামুটি ২, দুর্বল ১); শুরুতে "—", ০ দাগ।\n   ধাপ ৭.৯.১০: P.ctl-এ শুরু/বিরতি বাটন ও "শেষ" বাটন (sgCtlMake, P.go; না থাকলে null)। অবস্থা বসাতে P.go.set("idle"|"run"|"pause"|"off", {ask}), চাপার কাজ P.go.on({main, end}) (পরের ধাপে ৭.৬-এর spTripStart/Pause/Resume ও শেষের দুই ধাপের সঙ্গে জোড়া)। চলার সময় স্পন্দন CSS-এর।\n   ধাপ ৭.৯.১১: P.rec (sgRecMake)। spRecordFeed(P, গতি, ms) জিপিএসের প্রতিটি গতিতে; নতুন সর্বোচ্চ হলে P.stats.max ও P.gauge-এ ঝলক (data-flash) ও কম্পন।\n   ধাপ ৭.৯.৩: spPaintPage চলতি ট্রিপের মোডের রং (spModeColor) P.root-এ বসায় (sgSkin), মোড ঠিক না হলে থিমের রং। মোড বদলালে (৭.৭.৪) spPaintPage(spUi) আবার ডাকলে পটভূমি, কাঁটা ও স্কেল একসঙ্গে মেলে।\n   spUi এখনকার পাতার বস্তু (বা null), পরের ধাপ spOpen() ফেরত থেকে নেবে। */
var SP_PAGE_TXT={
gauge:"গতিমিটার",
problem:"জিপিএস চালানো যাচ্ছে না",
stats:{max:"সর্বোচ্চ গতি",dist:"দূরত্ব",time:"সময়",avg:"গড় গতি"},
compass:"দিক",signal:"সিগন্যাল",route:"পথের রেখা",
note:"স্পিডোমিটার পাতাটি তৈরি হচ্ছে। শুরু বাটন, গতিমিটার ও পথের রেখা একটি একটি করে আসছে।"};
var SP_STAT_KEYS=["max","dist","time","avg"];
var spUi=null;

function spPage(){
var T=SP_PAGE_TXT,P={};
var root=spEl("div","sp-page");root.setAttribute("data-blocked","0");
P.root=root;
P.problem=spEl("div","card sp-problem");P.problem.hidden=true;
root.appendChild(P.problem);
var hero=spEl("div","card sp-hero");
P.livePlace=typeof plLiveMake==="function"?plLiveMake():null;
if(P.livePlace)hero.appendChild(P.livePlace.el);
P.gauge=spEl("div","sp-gauge");P.gauge.setAttribute("role","img");P.gauge.setAttribute("aria-label",T.gauge);
P.digital=spEl("div","sp-digital");
P.num=spEl("b","sp-num","০");P.unit=spEl("span","sp-unit",SP_UNIT_BN.kmh);
P.digital.appendChild(P.num);P.digital.appendChild(P.unit);
P.g=typeof sgMake==="function"?sgMake({mode:spTripCurMode(),unit:spCfgLoad().un,num:P.num}):null;
if(P.g)P.gauge.appendChild(P.g.el);
P.gauge.appendChild(P.digital);hero.appendChild(P.gauge);
var meta=spEl("div","sp-meta");
P.compass=spEl("div","sp-compass");P.compass.setAttribute("aria-label",T.compass);
P.cmp=typeof sgCompassMake==="function"?sgCompassMake():null;
if(P.cmp)P.compass.appendChild(P.cmp.el);
P.signal=spEl("div","sp-signal");P.signal.setAttribute("aria-label",T.signal);
P.sig=typeof sgSignalMake==="function"?sgSignalMake():null;
if(P.sig)P.signal.appendChild(P.sig.el);
meta.appendChild(P.compass);meta.appendChild(P.signal);hero.appendChild(meta);
P.lim=spLimWatch();P.over=spEl("div","sp-over");P.over.hidden=true;P.over.setAttribute("role","status");hero.appendChild(P.over);
P.mile=spEl("div","sp-mile");P.mile.hidden=true;P.mile.setAttribute("role","status");hero.appendChild(P.mile);
P.elev=spEl("div","sp-elev");P.elev.hidden=true;hero.appendChild(P.elev);
P.batt=spEl("div","sp-batt");P.batt.hidden=true;P.batt.setAttribute("role","status");hero.appendChild(P.batt);
root.appendChild(hero);
P.stats={};
var grid=spEl("div","sp-stats");
SP_STAT_KEYS.forEach(function(k){
var tile=spEl("div","sp-tile");tile.setAttribute("data-stat",k);
tile.appendChild(spEl("span",null,T.stats[k]));
var v=spEl("b","sp-val","—");tile.appendChild(v);
P.stats[k]=tile;tile.val=v;grid.appendChild(tile)});
root.appendChild(grid);
P.routeBox=spEl("div","card sp-route-card");P.routeBox.hidden=true;
P.route=typeof sgRouteMake==="function"?sgRouteMake({marks:true}):null;
if(P.route)P.routeBox.appendChild(P.route.el);
P.routeDir=spEl("div","sp-route-dir");P.routeDir.hidden=true;P.routeBox.appendChild(P.routeDir);
root.appendChild(P.routeBox);
P.modes=spEl("div","sp-modes-box");root.appendChild(P.modes);
P.ctl=spEl("div","sp-ctl");root.appendChild(P.ctl);
P.rec=typeof sgRecMake==="function"?sgRecMake():null;
P.go=typeof sgCtlMake==="function"?sgCtlMake():null;
if(P.go)P.ctl.appendChild(P.go.el);
P.hud=typeof spHudBtn==="function"?spHudBtn(P):null;
if(P.hud)P.ctl.appendChild(P.hud);
if(typeof spBattStart==="function")spBattStart(P);
P.note=spEl("p","sp-note",T.note);root.appendChild(P.note);
return P}

/* ধাপ ৭.৯.৭: নিচের চার ঘরে চলতি ট্রিপের তথ্য। t = spTripCur() বা null (ট্রিপ নেই: সব "—"), un = "kmh"/"mph"।
   সর্বোচ্চ গতি = t.x (মি/সে), দূরত্ব = t.d (মিটার), সময় = চলার + থামার (mv+pz, সেকেন্ড), গড় গতি = চলার সময় ধরে d÷mv (scAvgTrip, ৭.৪.৮)। ট্রিপ আছে অথচ কোনো মান নেই (শুরুতেই) হলে সর্বোচ্চ ও দূরত্ব ও সময় ০, গড় "—" (ভাগ করা যায় না)।
   ঘরের লেখা: বড় সংখ্যা + ছোট একক (span.sp-u)। speedo-art.js না থাকলে বা ঘর না থাকলে চুপচাপ কিছু করে না। ত্রুটি ছোড়ে না। জিপিএসের প্রতিটি নতুন বিন্দুর পর এটি ডাকা হবে (পরের ধাপে সংযোগ)। */
function spStatsPaint(P,t,un){
try{
if(!P||!P.stats||typeof sgFmtSpeed!=="function")return false;
var u=un==="mph"?"mph":"kmh",mv=t&&t.mv?t.mv:0,pz=t&&t.pz?t.pz:0;
var av=t&&typeof scAvgTrip==="function"?scAvgTrip(t).mov:null;
var f={
max:t?sgFmtSpeed(t.x||0,u):null,
dist:t?sgFmtDist(t.d||0,u):null,
avg:av===null||av===undefined?null:sgFmtSpeed(av,u)};
var tm=t?sgFmtTime(mv+pz):null;
spStatSet(P.stats.max,f.max);spStatSet(P.stats.dist,f.dist);
spStatSet(P.stats.avg,f.avg);
spStatSet(P.stats.time,tm===null?null:{n:tm,u:""});
return true}
catch(e){spErr("তথ্যের সারি",e);return false}}
function spStatSet(tile,o){
if(!tile||!tile.val)return;
var v=tile.val;
v.textContent=o?o.n:"—";
if(o&&o.u){var s=spEl("span","sp-u",o.u);v.appendChild(s)}}

/* ধাপ ৭.৯.৯: সিগন্যালের সূচক বসানো। acc = এখনকার বিন্দুর accuracy (মিটার, spFix-এর acc: সংখ্যা বা null = জানা নেই)। undefined (এখনো কোনো বিন্দু আসেনি, বা জিপিএস বন্ধ) হলে "খবর নেই" (০ দাগ, "—"); null হলে spSigQ(null) = "দুর্বল" (বিন্দু এসেছে কিন্তু মাপ জানা নেই)। P বা P.sig না থাকলে false, ত্রুটি ছোড়ে না। */
function spSigPaint(P,acc){
try{
if(!P||!P.sig)return false;
P.sig.set(acc===undefined?null:spSigQ(acc));
return true}
catch(e){spErr("সিগন্যালের সূচক",e);return false}}

/* ধাপ ৭.৯.১১: জিপিএসের নতুন গতি v (মি/সে) জানানো; নতুন সর্বোচ্চ গতি হলে (sgRecMake-এর নিয়মে) সর্বোচ্চ-গতির ঘর ও গতিমিটারে ঝলক ও ছোট কম্পন। true = ঘটনা হয়েছে। P.rec বা P না থাকলে false। ট্রিপ শুরু/ফেরানোর সময় P.rec.reset(০ বা ট্রিপের x) ডাকতে হবে (পরের ধাপে সংযোগ)। */
function spRecordFeed(P,v,now){
try{
if(!P||!P.rec)return false;
if(!P.rec.feed(v,now))return false;
if(P.stats&&P.stats.max&&typeof sgFlash==="function")sgFlash(P.stats.max);
if(P.gauge&&typeof sgFlash==="function")sgFlash(P.gauge);
if(typeof sgBuzz==="function")sgBuzz();
return true}
catch(e){spErr("নতুন সর্বোচ্চ গতি",e);return false}}

/* ───── ধাপ ৭.১২.১: গতিসীমা সতর্কতা ─────
   সেটিংয়ে ঠিক করা গতিসীমা (lim, কিমি/ঘণ্টায় রাখা, ৭.১.৫) ছাড়ালে গতিমিটার ও সংখ্যা লাল হয়, পাশে "গতিসীমা ছাড়িয়েছে" লেখা আসে, ফোন কাঁপে (কম্পন থাকলে)। lim ০ = বন্ধ, কিছুই হয় না।
   spLimWatch() → {feed(v, lim, now), over(), lim(), reset()}। বিশুদ্ধ অবস্থা-যন্ত্র, কিছু লেখে না, ত্রুটি ছোড়ে না। v = মি/সে, lim = কিমি/ঘণ্টা, now = ms (না দিলে Date.now())।
     feed ফেরত {over, event, buzz}: event "enter" (এইমাত্র ছাড়াল) বা "leave" (এইমাত্র নেমে এল) বা null; buzz = এই বিন্দুতে কাঁপাতে হবে কি না।
     ১ ছাড়ানো মানে গতি lim-এর চেয়ে বেশি (সমান হলে নয়)। টানা SP_LIM_N (২) বিন্দুতে বেশি হলে তবেই "enter": জিপিএসের একটি ভুল স্পাইকে সতর্কতা বাজে না।
     ২ নামা মানে গতি lim - SP_LIM_BACK (২ কিমি/ঘণ্টা) বা কম। সীমার ঠিক ওপর-নিচে দুলতে থাকলে লাল-সাদা ঝিলমিল করে না।
     ৩ কাঁপুনি: "enter"-এ একবার। এরপর গতি সীমার ওপরে থাকলে প্রতি SP_LIM_REPEAT (২০ সেকেন্ড) পরপর আবার, নামলে আর না।
     ৪ অবৈধ v (সংখ্যা নয়, ঋণাত্মক) কিছু বদলায় না। lim ০ বা অবৈধ হলে (সেটিং বন্ধ করা হলো) চলতি সতর্কতা "leave" হয়ে মুছে যায়।
   spLimitFeed(P, v, now, lim) → এখন সীমার ওপরে কি না (true/false)। জিপিএসের প্রতিটি নতুন গতিতে ডাকা হবে (spRecordFeed-এর মতো, সংযোগ ৭.১৩-এ)। lim না দিলে সেটিং থেকে পড়ে। বদল হলে P.root-এ data-over="1"/"0" ও P.over-এর লেখা, কাঁপুনি লাগলে sgBuzz(SP_LIM_BUZZ) (নড়াচড়া কমানো চালু থাকলে কাঁপে না, রং ও লেখা তবুও থাকে)। P বা P.lim না থাকলে false।
   spLimitPaint(P) → data-over ও লেখা এখনকার অবস্থা থেকে বসায় (পাতা খোলা ও একক বদলের সময়)। spLimitReset(P) → অবস্থা শূন্য, লাল ও লেখা মোছা (ট্রিপ শুরু, বিরতি, শেষ)।
   spLimRow(opts) → div.sp-lim, সেটিংয়ে বসানোর সারি (spAutoRow-এর ধাঁচে)। chips: "বন্ধ" ও এখনকার এককের কয়েকটি বাঁধা মান (কিমি/ঘণ্টা: ৩০ ৪০ ৬০ ৮০ ১০০ ১২০; মাইল/ঘণ্টা: ২০ ২৫ ৪০ ৫০ ৬০ ৭০), নিচে এক লাইনের ব্যাখ্যা। opts.value (কিমি/ঘণ্টায়, না দিলে সেটিং), opts.unit (না দিলে সেটিং), opts.onChange(নতুন lim কিমি/ঘণ্টায়)।
     বাটন চাপলে এখনকার সমান হলে কিছু না। নইলে spCfgSet({lim}) লিখে ফোন থেকে পড়ে মেলায়; মিললে বদলায় ও onChange ডাকে, না মিললে আগের অবস্থা ও ব্যাখ্যায় সতর্কতা। মাইলের মান কিমি/ঘণ্টায় গোল করে রাখা হয় (২৫ মাইল = ৪০)।
     সেটিংয়ে বাঁধা মানের বাইরের সংখ্যা থাকলে কোনো বাটন বাছা দেখায় না, ব্যাখ্যায় সংখ্যাটি লেখা থাকে। ফেরত উপাদানে spGet() (lim, কিমি/ঘণ্টা) · spSet(lim) (পর্দা মেলানো, কিছু লেখে না) · spUnit(একক) (একক বদলালে বাটনের সংখ্যা নতুন করে)।
   ধাপ ৭.১২.৬: প্রতিটি পূর্ণ কিমি/মাইলে ছোট বার্তা (speedo-mile.js, ঐচ্ছিক: না থাকলে typeof spMileFeed ভেতরে কিছুই হয় না, পাতা আগের মতোই)। P.mile = বার্তার লাইন (hero-তে P.over-এর নিচে, শুরুতে লুকানো, role=status)।
   spMileFeedPage(P, now) → জিপিএসের প্রতিটি নতুন বিন্দুতে ডাকা হবে (spLimitFeed-এর পাশে, সংযোগ ৭.১৩-এ)। spTripCur().d (মিটার) ও সেটিংয়ের একক (kmh→কিমি, mph→মাইল) দিয়ে speedo-mile.js-এর spMileFeed ডাকে; সীমা পার হলে P.mile-এ বার্তা বসে ও SP_MILE_SHOW (৬ সেকেন্ড) পরে নিজে লুকায়। ট্রিপ না থাকলে কিছু করে না।
   spMileResetPage(P) → অবস্থা শূন্য ও লাইন মোছা (ট্রিপ শুরু, শেষ; spLimitReset-এর পাশে)। বিরতির সময় ডাকার দরকার নেই: speedo-mile.js ঘড়ির সময় ধরে, তাই বিরতিও অংশের সময়ে ধরা পড়ে।
   ধাপ ৭.১২.৭: উচ্চতা ও মোট ওঠা-নামা (speedo-elev.js, ঐচ্ছিক: না থাকলে বা জিপিএস উচ্চতা না দিলে P.elev লুকানো থাকে, পাতা আগের মতোই)। P.elev = এক লাইন (hero-তে P.mile-এর নিচে), যেমন "উচ্চতা ১২ মি · ওঠা ৪৫ মি · নামা ৩০ মি" (মাইল/ঘণ্টা সেটিংয়ে ফুট)।
   spElevFeedPage(P, alt, acc) → জিপিএসের প্রতিটি নতুন বিন্দুতে (সংযোগ ৭.১৩-এ), alt = coords.altitude, acc = coords.altitudeAccuracy (না থাকলে null/undefined দিলেই হয়)। spElevPaint(P) → লাইন এখনকার মান থেকে বসায় (পাতা খোলা ও একক বদলের সময়, spPaintPage ডাকে)। spElevResetPage(P) → শূন্য, লাইন লুকানো (ট্রিপ শুরু, শেষ)।
   মোট ওঠা-নামা এখন শুধু চলতি পাতার অবস্থায় থাকে। ট্রিপের রেকর্ডে ও ইতিহাসে সংরক্ষণ speedo-trip.js/speedo-history.js ছুঁতে হবে, তাই আলাদা ধাপে।
   ধাপ ৭.১২.৮: HUD মোড (speedo-hud.js, ঐচ্ছিক: না থাকলে typeof spHudBtn ভেতরে কিছুই হয় না, P.hud null, পাতা আগের মতোই)। P.hud = \"HUD মোড\" বাটন (P.ctl-এ শুরু/বিরতির পাশে)। চাপলে পুরো পর্দা কালো করে শুধু বড় গতি, একক, গতিসীমা ছাড়ালে লাল সতর্কতা ও \"দূরত্ব · সময়\" দেখায়, ছবিটি আয়নার মতো উল্টানো (ওয়ার্ডশিল্ডে প্রতিফলনের জন্য)। P.num, P.unit, P.over, P.stats ও P.root-এর data-over দেখে নিজে মেলায়, তাই জিপিএস-সংযোগে (৭.১৩) আলাদা ডাক লাগে না। উল্টানোর ধরন (বাম-ডান / ওপর-নিচ / সোজা) পর্দার বাটনে বদলায় ও মনে থাকে। \"বের হন\" বাটন, Esc বা পাতা ছাড়লে বন্ধ। নিজের CSS নিজেই বসায়, styles.css ছুঁতে হয় না।
   ধাপ ৭.১২.৯: ব্যাটারি কম হলে বার্তা ও কম-খরচের মোড (speedo-batt.js, ঐচ্ছিক: না থাকলে typeof ভেতরে কিছুই হয় না, P.batt লুকানো থাকে, পাতা আগের মতোই)। P.batt = বার্তার লাইন (hero-তে P.elev-এর নিচে, role=status)। spPage শেষে spBattStart(P) ব্যাটারির খবর শোনা শুরু করে (navigator.getBattery না থাকলে, যেমন আইফোনের Safari-তে, চুপচাপ কিছু হয় না)। চার্জে না থাকা অবস্থায় ২০%-এ \"চার্জ কম\", ১০%-এ \"প্রায় শেষ\" বার্তা ও কম্পন, চার্জে দিলে বা ২৫%-এ ফিরলে মুছে যায়। কম-খরচের মোড (অটো/চালু/বন্ধ, spBattRow সেটিংয়ে বসানোর সারি): চালু হলে root-এ data-lite=\"1\", নড়াচড়া ও অ্যানিমেশন বন্ধ (সেটিংয়ে কিছু লেখে না), আর spRoutePaint কম-খরচে ১০ সেকেন্ডে একবার আঁকে (spBattRouteSkip; বাদ গেলে ০ ফেরে)। spPaintPage শেষে spBattPaint(P) ডাকে, তাই spMotionApply-এর পরেও মোড টিকে থাকে। জিপিএসের নির্ভুলতা ছোঁয়া হয়নি।
   গতিমিটারের লাল রং ও লেখার চেহারা styles.css-এ (.sp-page[data-over="1"], .sp-over)। */
var SP_LIM_N=2,SP_LIM_BACK=2,SP_LIM_REPEAT=20000,SP_LIM_BUZZ=[200,100,200];
var SP_LIM_PRESETS={kmh:[30,40,60,80,100,120],mph:[20,25,40,50,60,70]};
var SP_LIM_TXT={
label:"গতিসীমার সতর্কতা",
group:"গতিসীমা বাছুন",
off:"বন্ধ",
over:"গতিসীমা ছাড়িয়েছে",
hintOff:"গতিসীমা ঠিক করা নেই, কোনো সতর্কতা আসবে না।",
fail:"সেটিং ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে), তাই আগের অবস্থাই থাকছে।"};
var SP_MPH_KMH=1.609344;

/* সেটিংয়ের কিমি/ঘণ্টা থেকে দেখানোর এককে (পূর্ণসংখ্যা) */
function spLimShow(lim,un){
var n=spLimOk(lim);
if(!n)return 0;
return un==="mph"?Math.round(n/SP_MPH_KMH):n}
/* দেখানো এককের সংখ্যা থেকে সেটিংয়ের কিমি/ঘণ্টা (বৈধ না হলে ০) */
function spLimStore(n,un){
if(typeof n!=="number"||!isFinite(n))return 0;
return spLimOk(un==="mph"?Math.round(n*SP_MPH_KMH):n)}

function spLimWatch(){
var over=false,n=0,last=null,cur=0;
return {
over:function(){return over},
lim:function(){return cur},
reset:function(){over=false;n=0;last=null;cur=0},
feed:function(v,lim,now){
var r={over:over,event:null,buzz:false};
try{
var L=spLimOk(lim),t=typeof now==="number"&&isFinite(now)?now:Date.now();
if(!L){
if(over){over=false;r.event="leave"}
n=0;last=null;cur=0;r.over=over;return r}
if(!spSpeedOk(v))return r;
var k=Math.round(v*36)/10;
if(!over){
if(k>L){n++;if(n>=SP_LIM_N){over=true;n=0;last=t;cur=L;r.event="enter";r.buzz=true}}
else n=0}
else if(k<=L-SP_LIM_BACK){over=false;n=0;last=null;cur=0;r.event="leave"}
else if(k>L&&t-last>=SP_LIM_REPEAT){last=t;r.buzz=true}
r.over=over}
catch(e){spErr("গতিসীমা পাহারা",e)}
return r}}}

function spLimitPaint(P){
try{
if(!P||!P.root||typeof P.root.setAttribute!=="function")return false;
var on=!!(P.lim&&P.lim.over());
P.root.setAttribute("data-over",on?"1":"0");
if(P.over){
P.over.hidden=!on;
if(on){
var c=spCfgLoad(),u=c.un==="mph"?"mph":"kmh";
P.over.textContent=SP_LIM_TXT.over+" · "+spBn(spLimShow(P.lim.lim()||c.lim,u))+" "+SP_UNIT_BN[u]}
else P.over.textContent=""}
return on}
catch(e){spErr("গতিসীমার রং বসানো",e);return false}}

function spLimitReset(P){
try{if(P&&P.lim)P.lim.reset();spLimitPaint(P)}
catch(e){spErr("গতিসীমা শূন্য করা",e)}}

function spLimitFeed(P,v,now,lim){
try{
if(!P||!P.lim)return false;
var L=lim===undefined?spCfgLoad().lim:lim;
var r=P.lim.feed(v,L,now);
if(r.event)spLimitPaint(P);
if(r.buzz&&typeof sgBuzz==="function")sgBuzz(SP_LIM_BUZZ);
return r.over}
catch(e){spErr("গতিসীমা সতর্কতা",e);return false}}

var SP_MILE_SHOW=6000,spMileTimer=null;
function spMileHide(P){
try{
if(spMileTimer){clearTimeout(spMileTimer);spMileTimer=null}
if(P&&P.mile){P.mile.hidden=true;P.mile.textContent=""}}
catch(e){spErr("কিমি বার্তা মোছা",e)}}
function spMileSay(P,msg){
try{
if(!P||!P.mile||typeof msg!=="string"||!msg)return false;
P.mile.textContent=msg;P.mile.hidden=false;
if(spMileTimer)clearTimeout(spMileTimer);
spMileTimer=setTimeout(function(){spMileHide(P)},SP_MILE_SHOW);
return true}
catch(e){spErr("কিমি বার্তা",e);return false}}
function spMileFeedPage(P,now){
try{
if(typeof spMileFeed!=="function"||!P)return false;
var t=spTripCur();
if(!t||typeof t.d!=="number"||!isFinite(t.d))return false;
var un=spCfgLoad().un==="mph"?"mi":"km";
spMileFeed(t.d,typeof now==="number"&&isFinite(now)?now:Date.now(),un,function(m){spMileSay(P,m)});
return true}
catch(e){spErr("কিমি পূর্ণ পাহারা",e);return false}}
function spMileResetPage(P){
try{
spMileHide(P);
if(typeof spMileReset==="function"){
var t=spTripCur();
spMileReset(spCfgLoad().un==="mph"?"mi":"km",t&&typeof t.d==="number"&&isFinite(t.d)?t.d:0,Date.now())}}
catch(e){spErr("কিমি পাহারা শূন্য",e)}}

var SP_ELEV_TXT={cur:"উচ্চতা",up:"ওঠা",down:"নামা"};
function spElevPaint(P){
try{
if(!P||!P.elev)return false;
if(typeof spElevGet!=="function"||typeof spElevFmt!=="function"){P.elev.hidden=true;return false}
var g=spElevGet();
if(!g.has){P.elev.hidden=true;P.elev.textContent="";return false}
var u=spCfgLoad().un==="mph"?"mph":"kmh",T=SP_ELEV_TXT;
P.elev.textContent=T.cur+" "+spElevFmt(g.cur,u)+" · "+T.up+" "+spElevFmt(g.up,u)+" · "+T.down+" "+spElevFmt(g.down,u);
P.elev.hidden=false;
return true}
catch(e){spErr("উচ্চতার লাইন",e);return false}}
function spElevFeedPage(P,alt,acc){
try{
if(typeof spElevFeed!=="function"||!P)return false;
spElevFeed(alt,acc);
return spElevPaint(P)}
catch(e){spErr("উচ্চতা পাহারা",e);return false}}
function spElevResetPage(P){
try{
if(typeof spElevReset==="function")spElevReset();
if(P&&P.elev){P.elev.hidden=true;P.elev.textContent=""}}
catch(e){spErr("উচ্চতা শূন্য করা",e)}}

function spLimRow(opts){
var o=opts&&typeof opts==="object"?opts:{};
var T=SP_LIM_TXT,cfg=spCfgLoad();
var cur=spLimOk(o.value!==undefined?o.value:cfg.lim),un=o.unit==="mph"||o.unit==="kmh"?o.unit:cfg.un;
var row=spEl("div","sp-lim");
row.appendChild(spEl("span","sp-lim-l",T.label));
var grp=spEl("div","chips sp-lim-c");
grp.setAttribute("role","group");grp.setAttribute("aria-label",T.group);
var hint=spEl("p","sp-lim-h");
function say(msg){
hint.textContent=msg||(cur?"গতি "+spBn(spLimShow(cur,un))+" "+SP_UNIT_BN[un]+" ছাড়ালে গতিমিটার লাল হবে, ফোন কাঁপবে (কাঁপার সুবিধা থাকলে)।":T.hintOff)}
var btns=[],vals=[];
function mark(){
btns.forEach(function(b,i){b.setAttribute("aria-pressed",vals[i]===cur?"true":"false")})}
function pick(v){
if(v===cur)return;
var saved=false;
try{spCfgSet({lim:v});saved=spCfgLoad().lim===v}catch(e){spErr("গতিসীমা সুইচ",e)}
if(!saved){say(T.fail);return}
cur=v;mark();say();
try{if(typeof o.onChange==="function")o.onChange(cur)}
catch(e){spErr("গতিসীমা সুইচের কলব্যাক",e)}}
function label(){
var ns=SP_LIM_PRESETS[un];
btns.forEach(function(b,i){
if(i===0){vals[0]=0;b.textContent=T.off}
else{vals[i]=spLimStore(ns[i-1],un);b.textContent=spBn(ns[i-1])}
b.setAttribute("data-lim",String(vals[i]))});
mark();say()}
for(var bi=0;bi<=SP_LIM_PRESETS.kmh.length;bi++)(function(i){
var b=spEl("button","sp-lim-b","");b.type="button";
b.addEventListener("click",function(){pick(vals[i])});
btns.push(b);vals.push(0);grp.appendChild(b)})(bi);
row.appendChild(grp);row.appendChild(hint);
row.spGet=function(){return cur};
row.spSet=function(v){cur=spLimOk(v);mark();say()};
row.spUnit=function(u){if(u==="mph"||u==="kmh"){un=u;label()}};
label();return row}

function spPaintPage(P){
spMotionApply(P&&P.root?P.root:null);
var pr=spGpsProblem();
P.problem.textContent="";
if(pr){
P.problem.appendChild(spEl("b",null,SP_PAGE_TXT.problem));
P.problem.appendChild(spEl("p",null,pr.msg));
P.problem.hidden=false;P.root.setAttribute("data-blocked","1")}
else{P.problem.hidden=true;P.root.setAttribute("data-blocked","0")}
var un=spCfgLoad().un;
P.unit.textContent=SP_UNIT_BN[un]||SP_UNIT_BN.kmh;
var md=spTripCurMode();
if(P.g)P.g.setScale(sgMax(md,un));
if(typeof sgSkin==="function")sgSkin(P.root,spModeColor(md));
spStatsPaint(P,spTripCur(),un);
spLimitPaint(P);
spElevPaint(P);
spRoutePaint(P);
if(typeof spBattPaint==="function")spBattPaint(P)}

/* ধাপ ৭.১০.৬: ট্রিপের মোড বদলের জায়গার তালিকা পথের রেখার জন্য: [{t, c}, ...], t = ট্রিপের শুরু থেকে সেকেন্ড (পথের বিন্দুর t-র মতো), c = নতুন মোডের রং। প্রথম অংশ শুরুর মোড, বদল নয়, তাই বাদ; মোড একটাই (বা ট্রিপ অবৈধ) হলে খালি। */
function spRouteSwitches(trip){
var c=trip&&typeof trip==="object"?spCleanTrip(trip):null;
if(!c)return [];
var L=spSegList(c),r=[];
for(var i=1;i<L.length;i++)r.push({t:Math.max(0,(L[i][0]-c.s)/1000),c:spModeColor(L[i][1])||null});
return r}

/* ধাপ ৭.১০.৮: "কোন দিকে গিয়েছি" লেখা। r = speedo-core.js-এর scRouteDirs-এর ফল। ফেরত: লেখা (এক বা দুই লাইন, \n দিয়ে), অথবা "" (দেখানোর মতো কিছু নেই: r অবৈধ, ok না, বা দিক-পর্ব কিছুই নেই)।
   প্রথম লাইন: "শুরু থেকে শেষ: উত্তর-পূর্ব দিকে", আর শুরুর কাছেই ফিরলে (loop) "শুরুর কাছেই ফিরে এসেছেন"।
   দ্বিতীয় লাইন, শুধু দুই বা বেশি পর্ব থাকলে (এক পর্ব হলে প্রথম লাইনেরই পুনরাবৃত্তি হতো): "পথে: উত্তর → পূর্ব → উত্তর"। এক পর্ব ও loop (বিরল) হলে শুধু প্রথম লাইন। সামগ্রিক দিক নেই (name null) ও loop নয়, এমন হলে প্রথম লাইন বাদ, দ্বিতীয়টিই (থাকলে) দেখায়। কিছু লেখে না, ত্রুটি ছোড়ে না। */
function spRouteDirText(r){
try{
if(!r||typeof r!=="object"||r.ok!==true)return "";
var legs=Array.isArray(r.legs)?r.legs.filter(function(l){return l&&typeof l.name==="string"&&l.name}):[];
var out=[];
if(r.loop===true)out.push("শুরুর কাছেই ফিরে এসেছেন");
else if(typeof r.name==="string"&&r.name)out.push("শুরু থেকে শেষ: "+r.name+" দিকে");
if(legs.length>=2)out.push("পথে: "+legs.map(function(l){return l.name}).join(" → "));
return out.join("\n")}
catch(e){spErr("পথের দিকের লেখা",e);return ""}}

/* ধাপ ৭.১০.১: চলতি ট্রিপের পথের রেখা পাতায়। ধাপ ৭.১০.৬: আঁকার আগে মোড বদলের জায়গাও (spRouteSwitches) রেখাকে দেওয়া হয়, তাই হেঁটে বাসে উঠলে সেখানে বাসের রঙের ছোট আংটি পড়ে। ধাপ ৭.১০.৫: কার্ড লুকানো থাকা অবস্থা থেকে প্রথমবার দেখা দিলে (ট্রিপ চলাকালীন পাতা খুললে) চতুর্থ আর্গুমেন্ট true, মানে রেখা ধীরে আঁকা হয়ে ওঠে; কার্ড আগে থেকে দেখা গেলে স্থির আঁকা, যাতে প্রতিটি নতুন বিন্দুতে অ্যানিমেশন না চলে। ধাপ ৭.১০.৪: spPage রেখা বানানোর সময় marks:true দেয়, তাই শুরুর সবুজ ও এখনকার জ্বলজ্বলে চিহ্ন থাকে। ধাপ ৭.১০.৩: আঁকার আগে মোডের গতিমাপ (sgMax) আর একক রেখাকে দেওয়া হয়, তাই রেখার রং গতিমিটারের মতোই গতি অনুযায়ী। ধাপ ৭.১০.২: তৃতীয় আর্গুমেন্ট true, মানে চলতি ট্রিপে ফ্রেম স্থির থাকে (নতুন বিন্দুতে ছবি লাফায় না, ফ্রেম ছাড়ালে তবেই বাড়ে); বিন্দু spRec.buf (মেমোরির বিন্দু, ৭.৬.৫), ফাঁক spTripGaps() (৭.৬.৮); ট্রিপ না থাকলে খালি। ২টির কম বিন্দু আঁকা গেলে কার্ড লুকানো (একটি ফোঁটা দেখানোর মানে নেই)। ধাপ ৭.১০.৮: রেখার নিচে P.routeDir-এ দিকের লেখা (spRouteDirText(scRouteDirs(বিন্দু, ফাঁক))), প্রতিবার আঁকার সময় নতুন; কার্ড লুকানো (২টির কম বিন্দু), speedo-core.js না থাকলে বা হিসাবে ত্রুটি হলে খালি ও লুকানো (ত্রুটি আলাদা ধরা, তাই রেখা আঁকা ও ফেরত সংখ্যা ভাঙে না); P.routeDir না থাকলে এই অংশ বাদ। ফেরত: আঁকা বিন্দুর সংখ্যা। speedo-art.js না থাকলে ০। জিপিএসের নতুন বিন্দুতে ডাকার সংযোগ পরের ধাপে (৭.৯.৭-এর spStatsPaint-এর মতো)। ত্রুটি ছোড়ে না। */
function spRoutePaint(P){
try{
if(!P||!P.route||!P.routeBox)return 0;
if(typeof spBattRouteSkip==="function"&&spBattRouteSkip(P.routeBox.hidden!==true,Date.now()))return 0;
if(spTripCur()&&typeof P.route.setScale==="function"&&typeof sgMax==="function")P.route.setScale(sgMax(spTripCurMode(),spCfgLoad().un),spCfgLoad().un);
if(spTripCur()&&typeof P.route.setSwitches==="function")P.route.setSwitches(spRouteSwitches(spTripCur()));
var first=P.routeBox.hidden===true;
var n=spTripCur()?P.route.draw(spRec.buf,spTripGaps(),true,first):P.route.clear()&&0;
P.routeBox.hidden=!(n>=2);
if(P.routeDir){
var dt="";
try{if(n>=2&&typeof scRouteDirs==="function")dt=spRouteDirText(scRouteDirs(spRec.buf,spTripGaps()))}
catch(x){spErr("পথের দিক পাতায়",x);dt=""}
P.routeDir.textContent=dt;P.routeDir.hidden=dt===""}
return n}
catch(e){spErr("পথের রেখা পাতায় আঁকা",e);return 0}}

