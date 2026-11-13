/* আমার কাজ · speedo-history.js — speedo.js-এর অংশ 6/6: সারসংক্ষেপ, ইতিহাস, পরিসংখ্যান, রেকর্ড, সিঙ্ক (৭.১১)। speedo-data.js-এর পরে, উপরের ক্রমে লোড হবে। */

/* ───── ধাপ ৭.১১.১: ট্রিপ শেষের সারসংক্ষেপ পর্দা ─────
   spSummary(trip, pts, opts) → S বা null। ট্রিপের রো (৭.১.১) ও পথের বিন্দু (৭.১.২) থেকে একটি কার্ড বানায়: বাহন (আইকনসহ), চার ঘর (সর্বোচ্চ গতি, দূরত্ব, সময়, গড় গতি), পথের ছবি ও দিকের লেখা। আলাদা কার্ড, চলতি পাতার (spPage) অংশ নয়, তাই শেষের পরে পাতার জায়গায় বা তার ওপরে বসানো যায়। এই ধাপে কোথাও জোড়া হয়নি: শেষ বাটনের সঙ্গে সংযোগ ও ইতিহাস থেকে খোলা পরের ধাপের কাজ (৭.১১.২, ৭.১১.৩, ৭.১৩)।
     trip   ট্রিপের রো (spCleanTrip দিয়ে যাচাই হয়, ইনপুট বদলায় না)। অবৈধ হলে null। শেষ নয় (st "done" নয়) এমন ট্রিপও দেখায় (শিরোনাম শুধু "ট্রিপ")।
     pts    পথের বিন্দু [[lat,lng,t,(v)], ...] (spCleanPts দিয়ে যাচাই)। না দিলে (অ্যারে না হলে) ফোন থেকে ট্রিপের id দিয়ে পড়া হয় (spPtsLoad); সেখানেও না থাকলে পথের কার্ড লুকানো।
     opts.unit    "kmh"/"mph" (না দিলে সেটিংয়ের)।   opts.anim  false দিলে পথের রেখা স্থির আঁকা, নইলে ধীরে আঁকা হয়ে ওঠে (সেটিংয়ে নড়াচড়া কম থাকলে আপনিই স্থির, ৭.৯.১২)।
     opts.note    একটি ছোট সতর্কতা-লেখা (যেমন spTripFinish-এর msg: সেভ হয়নি), খালি বা না থাকলে লুকানো।
     opts.onClose  দিলে "ঠিক আছে" বাটন বসে, চাপলে onClose(ট্রিপের রো) ডাকে; না দিলে বাটন নেই। ত্রুটি ছুড়লে লগে যায়।
   S: root (div.card.sp-sum), place (ধাপ ৭.১২.৪ ভাগ ৪.৩.৩: শুরু ও শেষের ঠিকানা কার্ড, speedo-place.js-এর plSumMake, না থাকলে null; শেষ-হওয়া ট্রিপে নাম এলে দেখায়), title (ট্রিপের নাম, নেই হলে "ট্রিপ শেষ"), mode (বাহনের নাম, ঠিক না থাকলে "ঠিক হয়নি"), parts ("হাঁটা → বাস", শুধু দুই বা বেশি আলাদা বাহন থাকলে, নইলে লুকানো), stats {max, dist, time, avg} (spPage-এর ঘরের একই গঠন, spStatsPaint দিয়ে ভরা, তাই লেখা চলতি পাতার সঙ্গে হুবহু মেলে: সময় = চলার + থামার, গড় = চলার সময় ধরে), routeBox, route (sgRouteMake বা null), routeDir, note, close, id, un, mid (বাহনের id বা null)।
   বাহন: ট্রিপের m, না থাকলে অংশগুলোর মধ্যে সবচেয়ে বেশি সময়ের (spMainMode), তাও না থাকলে নেই (আইকনে "?")। রং বাহনের রঙে (sgSkin), না থাকলে থিমের রং।
   পথের ছবি: ট্রিপের ফাঁক (gp, ৭.৬.৮) কেটে, গতির রঙে (বাহনের স্কেল), মোড বদলের চিহ্নসহ, শুরু ও শেষের চিহ্নসহ। ২টির কম বিন্দু আঁকা গেলে কার্ড (ছবি ও দিকের লেখা) লুকানো। speedo-art.js বা speedo-core.js না থাকলে সংশ্লিষ্ট অংশ চুপচাপ বাদ, বাকিটা চলে।
   এই ধাপ করে না: ট্রিপের নাম বদল ও নোট (৭.১১.৪), মোছা (৭.১১.৫), ইতিহাসের তালিকা (৭.১১.২)। ফোনে কিছু লেখে না। ত্রুটি ছোড়ে না (লগে যায়, null ফেরে)। */
var SP_SUM_TXT={title:"ট্রিপ শেষ",title_open:"ট্রিপ",close:"ঠিক আছে",arrow:" → "};

/* ট্রিপের বাহনের তালিকা, পরপর একই বাহন একটি, অচেনা বাদ: ["walk","bus"] */
function spSumModes(c){
var L=spSegList(c),r=[];
for(var i=0;i<L.length;i++){
var m=L[i][1];
if(!spModeOk(m)||r[r.length-1]===m)continue;
r.push(m)}
return r}

/* প্রধান বাহন: ট্রিপের m, না থাকলে অংশগুলোর মধ্যে সবচেয়ে বেশি সময়ের, তাও না থাকলে null */
function spSumMain(c){
if(spModeOk(c.m))return c.m;
return spMainMode(spSegParts(c))}

/* পথের কার্ড ভরা (S.route, S.routeBox, S.routeDir লাগে)। ফেরত: আঁকা বিন্দুর সংখ্যা। ত্রুটি ছোড়ে না */
function spSumRoute(S,c,pts,anim){
try{
if(!S||!S.route||!S.routeBox)return 0;
var r=S.route,gaps=c.gp||[];
if(typeof r.setScale==="function"&&typeof sgMax==="function")r.setScale(sgMax(S.mid,S.un),S.un);
if(typeof r.setSwitches==="function")r.setSwitches(spRouteSwitches(c));
var n=r.draw(pts,gaps,false,anim===true);
S.routeBox.hidden=!(n>=2);
if(S.routeDir){
var dt="";
try{if(n>=2&&typeof scRouteDirs==="function")dt=spRouteDirText(scRouteDirs(pts,gaps))}
catch(x){spErr("সারসংক্ষেপের পথের দিক",x);dt=""}
S.routeDir.textContent=dt;S.routeDir.hidden=dt===""}
return n}
catch(e){spErr("সারসংক্ষেপের পথের রেখা",e);return 0}}

function spSummary(trip,pts,opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var c=spCleanTrip(trip);
if(!c)return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var un=o.unit==="mph"||o.unit==="kmh"?o.unit:spCfgLoad().un;
var T=SP_SUM_TXT,S={id:c.id,un:un};
var mid=spSumMain(c);S.mid=mid;
var root=spEl("div","card sp-sum");S.root=root;
var head=spEl("div","sp-sum-head");
S.title=spEl("b","sp-sum-title",c.n||(c.st==="done"?T.title:T.title_open));
head.appendChild(S.title);
var mrow=spEl("div","sp-sum-mode");
var ic=spModeIcon(mid,28);if(ic)mrow.appendChild(ic);
S.mode=spEl("span","sp-sum-mname",mid?spModeBn(mid):SP_MODE_NONE);
mrow.appendChild(S.mode);head.appendChild(mrow);
var ms=spSumModes(c);
var pt=ms.length>=2?ms.map(spModeBn).join(T.arrow):"";
S.parts=spEl("div","sp-sum-parts",pt);S.parts.hidden=pt==="";
head.appendChild(S.parts);root.appendChild(head);
S.stats={};
var grid=spEl("div","sp-stats sp-sum-stats");
SP_STAT_KEYS.forEach(function(k){
var tile=spEl("div","sp-tile");tile.setAttribute("data-stat",k);
tile.appendChild(spEl("span",null,SP_PAGE_TXT.stats[k]));
var v=spEl("b","sp-val","—");tile.appendChild(v);
S.stats[k]=tile;tile.val=v;grid.appendChild(tile)});
root.appendChild(grid);
spStatsPaint(S,c,un);
S.routeBox=spEl("div","sp-sum-route");S.routeBox.hidden=true;
S.route=typeof sgRouteMake==="function"?sgRouteMake({marks:true}):null;
if(S.route)S.routeBox.appendChild(S.route.el);
S.routeDir=spEl("div","sp-route-dir");S.routeDir.hidden=true;
S.routeBox.appendChild(S.routeDir);root.appendChild(S.routeBox);
S.place=typeof plSumMake==="function"?plSumMake():null;
if(S.place)root.appendChild(S.place.el);
var note=spStr(o.note,200);
S.note=spEl("p","sp-sum-note",note);S.note.hidden=note==="";root.appendChild(S.note);
S.close=null;
if(typeof o.onClose==="function"){
var cb=o.onClose;
S.close=spEl("button","sp-end sp-sum-close",T.close);S.close.type="button";
S.close.addEventListener("click",function(){spSafeCb(cb,spCleanTrip(c),"সারসংক্ষেপ বন্ধ")});
root.appendChild(S.close)}
if(typeof sgSkin==="function")sgSkin(root,spModeColor(mid));
spMotionApply(root);
var P0=Array.isArray(pts)?spCleanPts(pts):spPtsLoad(c.id);
spSumRoute(S,c,P0,o.anim!==false);
if(S.place&&c.st==="done"&&P0.length>=2)plSumUpdate(S.place,P0[0],P0[P0.length-1]);
return S}
catch(e){spErr("ট্রিপের সারসংক্ষেপ",e);return null}}

/* ───── ধাপ ৭.১১.২: ইতিহাসের তালিকা ─────
   spHistory(opts) → H বা null। শেষ-হওয়া ট্রিপগুলো নতুন থেকে পুরোনো ক্রমে, তারিখ ধরে ভাগ করে ("আজ", "গতকাল", তারপর "১২ নভেম্বর", অন্য বছর হলে সঙ্গে বছর), প্রতিটি সারিতে ছোট পথের ছবি, বাহনের নাম (বা ট্রিপের নাম), সময়, দূরত্ব ও চলার+থামার সময়। এই ধাপে কোথাও জোড়া হয়নি: "আরও" পাতায় বসানো ও সারি চাপলে বিস্তারিত খোলা পরের ধাপের কাজ (৭.১১.৩, ৭.১৩)।
     opts.list    ট্রিপের তালিকা (spCleanList দিয়ে যাচাই)। না দিলে (অ্যারে না হলে) ফোন থেকে spLoad()। শেষ নয় (st "done" নয়) এমন ট্রিপ বাদ: অসমাপ্ত ট্রিপের জায়গা ফেরানোর প্রস্তাব (৭.৬.৬)।
     opts.unit    "kmh"/"mph" (না দিলে সেটিংয়ের)।   opts.now  "আজ/গতকাল" ঠিক করার সময় (ms, না দিলে এখন)।
     opts.page    একবারে কয়টি সারি (১..২০০, শুরুর মান ৩০)। ফোনে ২০০০ ট্রিপ থাকলেও একসঙ্গে সবার পথ পড়া ও আঁকা হয় না: শুধু দেখানো সারির, বাকিটা "আরও দেখান" চাপলে।
     opts.onOpen  সারি চাপলে onOpen(ট্রিপের রো) (৭.১১.৩ বিস্তারিত খুলবে)। ত্রুটি ছুড়লে লগে যায়।
     opts.getPts  getPts(id) → পথের বিন্দু। না দিলে spPtsLoad (ফোন থেকে)।
   H: root (div.sp-hist), list (সারির জায়গা), empty ("এখনো কোনো ট্রিপ নেই", ট্রিপ থাকলে লুকানো), more ("আরও দেখান (বাকি সংখ্যা)" বাটন, সব দেখানো হলে লুকানো), un, page,
     add(n) → কয়টি সারি যোগ হলো (পরের n টি; শেষ দলের তারিখ একই হলে সেই দলেই বসে, নতুন তারিখ হলে নতুন দল),
     refresh(list?) → সব মুছে শুরু থেকে (list না দিলে আগের মতো opts.list বা ফোন থেকে আবার পড়া), প্রথম page টি সারি আঁকে,
     total() মোট শেষ-হওয়া ট্রিপ, shown() এখন দেখানো সারি, groups() এখন দেখানো তারিখ-দল।
   ছোট ছবি: ৯৬×৭২, বাহনের রঙে, চিহ্ন ও অ্যানিমেশন ছাড়া, ফাঁক কাটা (ট্রিপের gp)। ২টির কম বিন্দু আঁকা গেলে (পথ নেই, বা speedo-art.js নেই) ছবির জায়গায় বাহনের আইকন।
   তারিখ ও সময় ফোনের নিজের সময়-অঞ্চলে (ট্রিপ যে দিন শুরু হয়েছে সেই দিনে)। সময়ের নাম: ভোর ৪–৬, সকাল ৬–১২, দুপুর ১২–৩, বিকেল ৩–৫, সন্ধ্যা ৫–৭, রাত ৭–৪।
   সহায়ক (পরীক্ষা সহজ রাখতে আলাদা): spBn(সংখ্যা) বাংলা অঙ্কে · spDayLabel(ms, now) · spClockBn(ms) · spHistSort(list) · spHistGroups(list, now) → [{key,label,trips}]।
   ধাপ ৭.১১.৬: ছাঁকনি। opts.mode (বাহনের id, না দিলে সব)। H.filter (spHistFilterRow, সবার ওপরে; শেষ-হওয়া ট্রিপ একটিও না থাকলে লুকানো), H.setMode(m) → দেখানো মোট সারি সংখ্যা, m null/"all" = সব, অচেনা হলে false আর কিছু বদলায় না; বদলালে শুরু থেকে আবার আঁকে (প্রথম page টি) ও সারিও মেলে। H.mode() এখনকার বাহন বা null, H.all() ছাঁকার আগের মোট শেষ-হওয়া ট্রিপ। H.total() এখন ছাঁকার পরের সংখ্যা। ছাঁকলে কিছু না মিললে ও ট্রিপ থাকলে খালি-লেখা "এই বাহনে কোনো ট্রিপ নেই"। refresh(list) বর্তমান ছাঁকনি রেখেই আবার পড়ে। ছাঁকনি ফোনে রাখা হয় না (পাতা আবার খুললে সব)।
   ফোনে কিছু লেখে না। ত্রুটি ছোড়ে না (লগে যায়, null ফেরে)। */
var SP_MONTH_BN=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
var SP_DIG_BN="০১২৩৪৫৬৭৮৯";
var SP_HIST_PAGE=30,SP_HIST_PAGE_MAX=200,SP_HIST_TXT={today:"আজ",yday:"গতকাল",empty:"এখনো কোনো ট্রিপ নেই",more:"আরও দেখান",dot:" · ",emptyMode:"এই বাহনে কোনো ট্রিপ নেই",all:"সব",filter:"বাহন ধরে ছাঁকা"};

function spBn(v){return String(v).replace(/[0-9]/g,function(d){return SP_DIG_BN.charAt(+d)})}
function spDayKey(ms){var d=new Date(ms);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function spDayLabel(ms,now){
var k=spDayKey(ms),n=spTime(now)||Date.now();
if(k===spDayKey(n))return SP_HIST_TXT.today;
var y=new Date(n);y.setDate(y.getDate()-1);
if(k===spDayKey(y.getTime()))return SP_HIST_TXT.yday;
var d=new Date(ms),s=spBn(d.getDate())+" "+SP_MONTH_BN[d.getMonth()];
if(d.getFullYear()!==new Date(n).getFullYear())s+=" "+spBn(d.getFullYear());
return s}
function spClockBn(ms){
var d=new Date(ms),h=d.getHours(),m=d.getMinutes();
var p=h<4?"রাত":h<6?"ভোর":h<12?"সকাল":h<15?"দুপুর":h<17?"বিকেল":h<19?"সন্ধ্যা":"রাত";
return p+" "+spBn(h%12||12)+":"+spBn(m<10?"0"+m:m)}

/* শেষ-হওয়া ট্রিপ, শুরুর সময়ে নতুন আগে (সমান হলে id দিয়ে, যাতে ক্রম স্থির থাকে)। নতুন তালিকা, ইনপুট বদলায় না */
function spHistSort(list){
var a=spCleanList(list).filter(function(t){return t.st==="done"});
a.sort(function(x,y){return y.s-x.s||(x.id<y.id?-1:x.id>y.id?1:0)});
return a}
function spHistGroups(list,now){
var a=spHistSort(list),r=[],last=null;
a.forEach(function(t){
var k=spDayKey(t.s);
if(!last||last.key!==k){last={key:k,label:spDayLabel(t.s,now),trips:[]};r.push(last)}
last.trips.push(t)});
return r}

/* ধাপ ৭.১১.৬: মোড ধরে ছাঁকা। spHistFilter(list, mode) → নতুন তালিকা (ক্রম ঠিক রেখে): mode চেনা হলে শুধু সেই ট্রিপ যার কোনো অংশে (spSumModes) এই বাহন ছিল, তাই হেঁটে বাসে উঠলে "হাঁটা" ও "বাস" দুটি ছাঁকনিতেই আসে। বাহন ঠিক না হওয়া ট্রিপ কোনো নির্দিষ্ট বাহনের ছাঁকনিতে আসে না। mode null/অচেনা হলে সব (ছাঁকা নয়)। ইনপুট বদলায় না। */
function spHistFilter(list,mode){
var a=Array.isArray(list)?list:[];
if(!spModeOk(mode))return a.slice();
return a.filter(function(t){return t&&spSumModes(t).indexOf(mode)>=0})}

/* spHistFilterRow(cur, onPick) → div.chips.sp-hfilter: "সব" ও আটটি বাহনের বাটন (ক্রম SP_MODES-এর), বাছাটির aria-pressed="true", রং --c-তে বাহনের রঙে ("সব"-এর থিমের accent)। cur = এখনকার বাহন বা null (সব)। চাপলে onPick(বাহন বা null) শুধু সত্যিই বদলালে; ত্রুটি ছুড়লে লগে যায়। row.spSet(m) পর্দা মেলায়, onPick ডাকে না। */
function spHistFilterRow(cur,onPick){
var row=spEl("div","chips sp-hfilter");
row.setAttribute("role","group");row.setAttribute("aria-label",SP_HIST_TXT.filter);
var now=spModeOk(cur)?cur:null,btns=[];
function paint(){btns.forEach(function(b){b.el.setAttribute("aria-pressed",b.m===now?"true":"false")})}
[null].concat(SP_MODES).forEach(function(m){
var b=spEl("button","sp-hf");b.type="button";
b.setAttribute("data-mode",m===null?"all":m);
b.style.setProperty("--c",m===null?"var(--accent)":SP_MODE_COLOR[m]);
if(m!==null){var ic=spModeIcon(m,20);if(ic)b.appendChild(ic)}
b.appendChild(spEl("span",null,m===null?SP_HIST_TXT.all:SP_MODE_BN[m]));
b.addEventListener("click",function(){
if(m===now)return;
now=m;paint();
spSafeCb(onPick,m,"ছাঁকনির কলব্যাক")});
btns.push({m:m,el:b});row.appendChild(b)});
row.spSet=function(m){now=spModeOk(m)?m:null;paint()};
paint();return row}

function spHistRow(c,H){
var mid=spSumMain(c);
var row=spEl("button","sp-hist-row");row.type="button";
var th=spEl("span","sp-hist-th");
if(typeof sgRouteMake==="function"){
try{
var r=sgRouteMake({w:96,h:72,marks:false,color:spModeColor(mid)||undefined});
var pts=H.getPts(c.id);
if(r.draw(Array.isArray(pts)?pts:[],c.gp||[],false,false)>=2)th.appendChild(r.el)}
catch(e){spErr("ইতিহাসের ছোট ছবি",e)}}
if(!th.children||!th.children.length){var ic=spModeIcon(mid,28);if(ic)th.appendChild(ic)}
row.appendChild(th);
var body=spEl("span","sp-hist-info");
body.appendChild(spEl("b","sp-hist-title",c.n||(mid?spModeBn(mid):SP_MODE_NONE)));
var sub=[spClockBn(c.s)];
var dist=c.d&&typeof sgFmtDist==="function"?sgFmtDist(c.d,H.un):null;
if(dist)sub.push(dist.n+" "+dist.u);
var tm=typeof sgFmtTime==="function"&&(c.mv||c.pz)?sgFmtTime((c.mv||0)+(c.pz||0)):null;
if(tm)sub.push(tm);
body.appendChild(spEl("span","sp-hist-sub",sub.join(SP_HIST_TXT.dot)));
row.appendChild(body);
row.addEventListener("click",function(){if(typeof H.onOpen==="function")spSafeCb(H.onOpen,spCleanTrip(c),"ইতিহাসের ট্রিপ খোলা")});
return row}

function spHistory(opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var H={};
H.un=o.unit==="mph"||o.unit==="kmh"?o.unit:spCfgLoad().un;
var pg=Math.floor(+o.page);H.page=pg>=1?Math.min(pg,SP_HIST_PAGE_MAX):SP_HIST_PAGE;
H.now=spTime(o.now)||0;
H.getPts=typeof o.getPts==="function"?o.getPts:spPtsLoad;
H.onOpen=typeof o.onOpen==="function"?o.onOpen:null;
var src=Array.isArray(o.list)?o.list:null,every=[],items=[],shown=0,nG=0,last=null,mode=spModeOk(o.mode)?o.mode:null;
H.root=spEl("div","sp-hist");
H.empty=spEl("p","sp-hist-empty",SP_HIST_TXT.empty);H.empty.hidden=true;
H.list=spEl("div","sp-hist-list");
H.more=spEl("button","sp-hist-more",SP_HIST_TXT.more);H.more.type="button";H.more.hidden=true;
H.filter=spHistFilterRow(mode,function(m){H.setMode(m)});H.filter.hidden=true;
H.root.appendChild(H.filter);H.root.appendChild(H.empty);H.root.appendChild(H.list);H.root.appendChild(H.more);
function sync(){
H.empty.hidden=items.length>0;
H.empty.textContent=every.length>0&&items.length===0?SP_HIST_TXT.emptyMode:SP_HIST_TXT.empty;
H.filter.hidden=every.length===0;
var left=items.length-shown;
H.more.hidden=left<=0;
if(left>0)H.more.textContent=SP_HIST_TXT.more+" ("+spBn(left)+")"}
H.add=function(n){
n=Math.floor(+n);if(!(n>0))return 0;
var end=Math.min(items.length,shown+n),added=0,now=H.now||Date.now();
for(;shown<end;shown++){
var c=items[shown],k=spDayKey(c.s);
if(!last||last.key!==k){
var g=spEl("div","sp-hist-group");
g.appendChild(spEl("h3","sp-hist-day",spDayLabel(c.s,now)));
var b=spEl("div","sp-hist-body");g.appendChild(b);H.list.appendChild(g);
last={key:k,body:b};nG++}
last.body.appendChild(spHistRow(c,H));added++}
sync();return added};
function build(){
items=spHistFilter(every,mode);shown=0;nG=0;last=null;
H.list.textContent="";
H.add(H.page);sync();return shown}
H.refresh=function(list){
if(Array.isArray(list))src=list;
every=spHistSort(src||spLoad());
return build()};
H.setMode=function(m){
var n=m===null||m==="all"||m===undefined?null:(spModeOk(m)?m:false);
if(n===false)return false;
mode=n;H.filter.spSet(mode);
return build()};
H.mode=function(){return mode};H.all=function(){return every.length};
H.more.addEventListener("click",function(){H.add(H.page)});
H.total=function(){return items.length};H.shown=function(){return shown};H.groups=function(){return nG};
H.refresh();
return H}
catch(e){spErr("ইতিহাসের তালিকা",e);return null}}

/* ───── ধাপ ৭.১১.৩: এক ট্রিপ খুলে বিস্তারিত দেখা ─────
   spDetail(trip, opts) → D বা null। ইতিহাসের সারি চাপলে (spHistory-র onOpen) এটি খোলার কথা। ওপরে ৭.১১.১-এর সারসংক্ষেপ কার্ড (বাহন, চার ঘর, পথের ছবি, দিক), নিচে বিস্তারিতের সারি:
     শুরু · শেষ (একই দিন হলে শুধু সময়) · মোট সময় (শুরু থেকে শেষ) · চলার সময় · থামার সময় · গড় গতি, মোট সময় ধরে (সারসংক্ষেপের ঘরে আছে চলার সময় ধরে) · পথের বিন্দু (সংখ্যা) · রেকর্ড-না-হওয়া ফাঁক (সংখ্যা ও মোট সময়, ৭.৬.৮) · নোট (থাকলে)।
     যে মান নেই (যেমন থামার সময় ০, ফাঁক নেই, নোট নেই, ট্রিপ চলছে বলে শেষ নেই) সেই সারিই বসে না। দুই বা বেশি বাহনের অংশ থাকলে (৭.৭.৪) "বাহনের অংশ" তালিকা: প্রতিটি অংশের বাহন ও সময়।
     trip   ট্রিপের রো (spCleanTrip দিয়ে যাচাই, ইনপুট বদলায় না)। অবৈধ হলে null।
     opts.unit, opts.anim, opts.getPts   spSummary ও spHistory-র মতোই (getPts না দিলে spPtsLoad; একবারই পড়া হয়, সারসংক্ষেপ ও বিন্দুর সংখ্যা একই বিন্দু থেকে)।
     opts.onBack  দিলে ওপরে "← ইতিহাস" বাটন, চাপলে onBack(ট্রিপের রো) (ত্রুটি ছুড়লে লগে যায়)। না দিলে বাটন নেই।
   D: root (div.sp-det), back, sum (spSummary-র S, null হলে এই কার্ডও null), list (div.sp-det-list), rows {start,end,total,mov,stop,avg,pts,gaps,note} (যেগুলো বসেছে শুধু সেগুলোর চাবি; প্রতিটি {row, val}), parts (বাহনের অংশের তালিকা বা null), id।
   সময়ের লেখা speedo-art.js-এর sgFmtTime, গতি sgFmtSpeed (না থাকলে ওই সারি বাদ); তারিখ ফোনের সময়-অঞ্চলে বাংলায় (spDateBn)। ফোনে কিছু লেখে না। ত্রুটি ছোড়ে না (লগে যায়, null ফেরে)।
   ধাপ ৭.১১.৪: সারসংক্ষেপের নিচে "নাম ও নোট বদলান" বাটন (D.edit)। চাপলে ফর্ম (D.form: D.nameIn নামের ঘর, D.noteIn নোটের ঘর, D.msg ভুলের লেখা, D.save, D.cancel) খোলে, ঘরে এখনকার নাম ও নোট বসানো। "সংরক্ষণ" চাপলে spTripEdit ফোনে লেখে; সফল হলে শিরোনাম (S.title) ও নোটের সারি সঙ্গে সঙ্গে বদলায় (নোট খালি করলে সারি লুকায়, আবার লিখলে ফিরে আসে), ফর্ম বন্ধ, আর opts.onEdit(নতুন ট্রিপের রো) ডাকা হয় (মালিক ইতিহাসের তালিকা spHistory-র refresh() করবে, নইলে সারিতে পুরোনো নাম থাকবে)। ব্যর্থ হলে ফর্ম খোলা থাকে ও D.msg-এ বাংলা কারণ, কিছু বদলায় না। "বাতিল" চাপলে লেখা ফেলে দিয়ে ফর্ম বন্ধ। opts.edit === false হলে বাটন ও ফর্ম নেই (D.edit, D.form null)। D.get() এখনকার (সংরক্ষিত) রো। কিছু না বদলে "সংরক্ষণ" চাপলে ফোনে কিছু লেখা হয় না।
   এই ধাপ করে না: মোছা (৭.১১.৫)। */
function spDateBn(ms){
var d=new Date(ms);
return spBn(d.getDate())+" "+SP_MONTH_BN[d.getMonth()]+" "+spBn(d.getFullYear())+", "+spClockBn(ms)}

var SP_DET_TXT={back:"← ইতিহাস",start:"শুরু",end:"শেষ",total:"মোট সময়",mov:"চলার সময়",stop:"থামার সময়",avg:"গড় গতি (মোট সময় ধরে)",pts:"পথের বিন্দু",gaps:"রেকর্ড-না-হওয়া ফাঁক",note:"নোট",parts:"বাহনের অংশ",dash:" — "};

function spDetRow(D,key,label,val){
if(val===null||val===undefined||val==="")return;
var row=spEl("div","sp-det-row");
row.appendChild(spEl("span",null,label));
var v=spEl("b","sp-det-val",val);row.appendChild(v);
D.list.appendChild(row);D.rows[key]={row:row,val:v}}

function spDetail(trip,opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var c=spCleanTrip(trip);
if(!c)return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var un=o.unit==="mph"||o.unit==="kmh"?o.unit:spCfgLoad().un;
var getPts=typeof o.getPts==="function"?o.getPts:spPtsLoad,pts=[];
try{var gp0=getPts(c.id);if(Array.isArray(gp0))pts=spCleanPts(gp0)}catch(x){spErr("বিস্তারিতের পথ পড়া",x)}
var sum=spSummary(c,pts,{unit:un,anim:o.anim});
if(!sum)return null;
var T=SP_DET_TXT,D={id:c.id,sum:sum,rows:{},parts:null};
var root=spEl("div","sp-det");D.root=root;
D.back=null;
if(typeof o.onBack==="function"){
var cb=o.onBack;
D.back=spEl("button","sp-end sp-det-back",T.back);D.back.type="button";
D.back.addEventListener("click",function(){spSafeCb(cb,spCleanTrip(c),"বিস্তারিত থেকে ফেরা")});
root.appendChild(D.back)}
root.appendChild(sum.root);
D.edit=null;D.form=null;D.nameIn=D.noteIn=D.save=D.cancel=D.msg=null;
if(o.edit!==false){
var E=SP_EDIT_TXT;
D.edit=spEl("button","sp-end sp-det-edit",E.btn);D.edit.type="button";root.appendChild(D.edit);
D.form=spEl("div","card sp-det-form");D.form.hidden=true;
D.form.appendChild(spEl("label",null,E.nameL));
D.nameIn=spEl("input",null);D.nameIn.type="text";D.nameIn.setAttribute("maxlength",String(SP_NAME));D.nameIn.setAttribute("placeholder",E.nameP);
D.form.appendChild(D.nameIn);
D.form.appendChild(spEl("small",null,E.nameH+spBn(SP_NAME)+" অক্ষর"));
D.form.appendChild(spEl("label",null,E.noteL));
D.noteIn=spEl("textarea",null);D.noteIn.setAttribute("maxlength",String(SP_NOTE));D.noteIn.setAttribute("rows","3");
D.form.appendChild(D.noteIn);
D.form.appendChild(spEl("small",null,E.noteH+spBn(SP_NOTE)+" অক্ষর"));
D.msg=spEl("p","sp-det-msg","");D.msg.hidden=true;D.form.appendChild(D.msg);
var acts=spEl("div","acts");
D.cancel=spEl("button","ghost",E.cancel);D.cancel.type="button";
D.save=spEl("button","primary",E.save);D.save.type="button";
acts.appendChild(D.cancel);acts.appendChild(D.save);D.form.appendChild(acts);
root.appendChild(D.form)}
D.del=null;D.delBox=null;D.delAsk=D.delMsg=D.delYes=D.delNo=null;D.deleted=false;
if(o.del!==false){
var X=SP_DEL_TXT;
D.del=spEl("button","sp-end sp-det-del",X.btn);D.del.type="button";root.appendChild(D.del);
D.delBox=spEl("div","card sp-det-delbox");D.delBox.hidden=true;
D.delAsk=spEl("p",null,X.ask);D.delBox.appendChild(D.delAsk);
D.delMsg=spEl("p","sp-det-msg","");D.delMsg.hidden=true;D.delBox.appendChild(D.delMsg);
var dacts=spEl("div","acts");
D.delNo=spEl("button","ghost",X.no);D.delNo.type="button";
D.delYes=spEl("button","del",X.yes);D.delYes.type="button";
dacts.appendChild(D.delNo);dacts.appendChild(D.delYes);D.delBox.appendChild(dacts);
root.appendChild(D.delBox)}
/* ধাপ ৭.১২.৩: GPX নামানোর বোতাম (speedo-gpx.js থাকলে)। ক্লিকের সময়ের সর্বশেষ ট্রিপ (নাম বদলালে নতুন নাম) */
D.gpx=null;
if(o.gpx!==false&&typeof gxRow==="function"){D.gpx=gxRow(function(){return D.get()},{getPts:getPts});if(D.gpx)root.appendChild(D.gpx.root)}
D.list=spEl("div","card sp-det-list");root.appendChild(D.list);
var dur=function(s){return typeof sgFmtTime==="function"?sgFmtTime(s):null};
spDetRow(D,"start",T.start,spDateBn(c.s));
if(c.e)spDetRow(D,"end",T.end,spDayKey(c.e)===spDayKey(c.s)?spClockBn(c.e):spDateBn(c.e));
if(c.e)spDetRow(D,"total",T.total,dur((c.e-c.s)/1000));
spDetRow(D,"mov",T.mov,c.mv?dur(c.mv):null);
spDetRow(D,"stop",T.stop,c.pz?dur(c.pz):null);
var at=typeof scAvgTrip==="function"?scAvgTrip(c).tot:null,sp=at===null||at===undefined||typeof sgFmtSpeed!=="function"?null:sgFmtSpeed(at,un);
spDetRow(D,"avg",T.avg,sp?sp.n+" "+sp.u:null);
spDetRow(D,"pts",T.pts,pts.length?spBn(pts.length):null);
if(c.gp&&c.gp.length){
var gs=0;c.gp.forEach(function(g){gs+=g[1]-g[0]});
var gt=dur(gs);
spDetRow(D,"gaps",T.gaps,spBn(c.gp.length)+(gt?" ("+gt+")":""))}
spDetRow(D,"note",T.note,c.c||null);
var parts=spSegParts(c).filter(function(p){return spModeOk(p.m)});
if(spSumModes(c).length>=2&&typeof sgFmtTime==="function"){
var box=spEl("div","card sp-det-parts");
box.appendChild(spEl("b","sp-det-ph",T.parts));
parts.forEach(function(p){
var r=spEl("div","sp-det-part");
var ic=spModeIcon(p.m,22);if(ic)r.appendChild(ic);
r.appendChild(spEl("span",null,spModeBn(p.m)));
r.appendChild(spEl("b",null,sgFmtTime((p.to-p.from)/1000)));
box.appendChild(r)});
D.parts=box;root.appendChild(box)}
var cur=c,hiddenNote=null,busy=false;
D.get=function(){return spCleanTrip(cur)};
function noteSet(txt){
if(txt){
if(D.rows.note){D.rows.note.val.textContent=txt;D.rows.note.row.hidden=false}
else if(hiddenNote){hiddenNote.val.textContent=txt;hiddenNote.row.hidden=false;D.rows.note=hiddenNote}
else spDetRow(D,"note",T.note,txt)}
else if(D.rows.note){D.rows.note.row.hidden=true;hiddenNote=D.rows.note;delete D.rows.note}}
function show(on){D.form.hidden=!on;D.edit.hidden=on}
function msg(t){D.msg.textContent=t||"";D.msg.hidden=!t}
function val(x){return x&&typeof x.value==="string"?x.value:""}
if(D.edit){
D.edit.addEventListener("click",function(){
D.nameIn.value=cur.n||"";D.noteIn.value=cur.c||"";msg("");show(true);
try{D.nameIn.focus()}catch(x){}});
D.cancel.addEventListener("click",function(){msg("");show(false)});
D.save.addEventListener("click",function(){
if(busy)return;busy=true;
try{
var r=spTripEdit(cur.id,{n:val(D.nameIn),c:val(D.noteIn)},{now:o.now});
if(!r.ok){msg(r.msg);return}
msg("");
if(r.changed){
cur=r.trip;
D.sum.title.textContent=cur.n||(cur.st==="done"?SP_SUM_TXT.title:SP_SUM_TXT.title_open);
noteSet(cur.c||"");
if(typeof o.onEdit==="function")spSafeCb(o.onEdit,spCleanTrip(cur),"নাম বদলের কলব্যাক")}
show(false)}
catch(x){spErr("ট্রিপের নাম সংরক্ষণ",x);msg(SP_EDIT_TXT.state)}
finally{busy=false}})}
if(D.del){
var dbusy=false;
function dmsg(t){D.delMsg.textContent=t||"";D.delMsg.hidden=!t}
D.del.addEventListener("click",function(){
if(D.deleted)return;
if(D.form)show(false);
dmsg("");D.delBox.hidden=false;D.del.hidden=true});
D.delNo.addEventListener("click",function(){
if(D.deleted)return;
dmsg("");D.delBox.hidden=true;D.del.hidden=false});
D.delYes.addEventListener("click",function(){
if(dbusy||D.deleted)return;dbusy=true;
try{
var r=spTripDelete(cur.id);
if(!r.ok){dmsg(r.msg);return}
D.deleted=true;
D.delAsk.textContent=SP_DEL_TXT.done;dmsg("");
D.delYes.hidden=true;D.delNo.hidden=true;D.del.hidden=true;
if(D.edit)D.edit.hidden=true;
if(D.form)D.form.hidden=true;
if(D.gpx)D.gpx.root.hidden=true;
D.delBox.hidden=false;
if(typeof o.onDelete==="function")spSafeCb(o.onDelete,spCleanTrip(cur),"ট্রিপ মোছার কলব্যাক")}
catch(x){spErr("ট্রিপ মোছা",x);dmsg(SP_DEL_TXT.state)}
finally{dbusy=false}})}
return D}
catch(e){spErr("ট্রিপের বিস্তারিত",e);return null}}

/* ───── ধাপ ৭.১১.৪: ট্রিপের নাম বদলানো ও নোট লেখা ─────
   spTripEdit(id, patch, opts) → {ok:true, changed, trip, saved, msg} বা {ok:false, why, msg}।
     id      ট্রিপের id। patch  {n: নাম, c: নোট}, দুটির একটি বা দুটিই। যেটি নেই (undefined) সেটি যেমন আছে তেমন থাকে; দেওয়া হলে স্ট্রিং হতে হবে (নইলে why "bad"), খালি স্ট্রিং মানে সেই ঘর মুছে ফেলা।
     opts.now  এখনকার সময় (ms, না দিলে Date.now(), পরীক্ষার জন্য)।
   লেখা ট্রিপের রো-র নিয়মে পরিষ্কার হয় (spStr): অতিরিক্ত ফাঁকা ও লাইন-বদল একটি ফাঁকায়, নাম সর্বোচ্চ SP_NAME ও নোট SP_NOTE অক্ষর (বেশি হলে কেটে)। অর্থাৎ নোট এক লাইনের লেখা, লাইন ভাঙা থাকে না (ট্রিপের রো-র নিয়ম ৭.১.১ বদলাইনি)।
   কিছু না বদলালে (পরিষ্কার করার পর আগের সমান) {ok:true, changed:false}, ফোনে কিছু লেখা হয় না, u বদলায় না। বদলালে শুধু n, c ও u (শেষ বদলানোর সময়, আগের u-র চেয়ে সবসময় বড়, সিঙ্কের জন্য) বদলায়, বাকি ঘর (দূরত্ব, সময়, মোড, ফাঁক) যেমন ছিল।
   ব্যর্থ ফল (ফোনে ও মেমোরিতে কিছু বদলায় না): "bad" (patch ভুল, বা n/c স্ট্রিং নয়, বা কোনোটিই দেওয়া নেই) · "none" (id ভুল বা এই ট্রিপ ফোনে নেই) · "current" (এই ট্রিপ এখন চলছে বা বিরতিতে মেমোরিতে খোলা, শেষ করার পর বদলান: চলার সময় নিজের সেভ রো-টি আবার লিখে এই বদল মুছে দিত) · "time" (ফোনের ঘড়ি অবৈধ) · "save" (ফোনে লেখা গেল না, জায়গা ভরা) · "state" (ভেতরের ত্রুটি)।
   লেখা সফল হয়েছে কি না লেখার পর ফোন থেকে পড়ে মিলিয়ে দেখা হয় (spSave সীমার কারণে রো বাদ দিতে পারে)। ত্রুটি ছোড়ে না। */
var SP_EDIT_TXT={
btn:"নাম ও নোট বদলান",
nameL:"ট্রিপের নাম",nameP:"যেমন: অফিস থেকে বাড়ি",nameH:"ফাঁকা রাখলে নাম থাকবে না। সর্বোচ্চ ",
noteL:"নোট",noteH:"এক লাইনের নোট। সর্বোচ্চ ",
save:"সংরক্ষণ",cancel:"বাতিল",
bad:"নাম বা নোটের লেখা ঠিক নেই। আবার লিখুন।",
none:"ট্রিপটি আর ফোনে পাওয়া যাচ্ছে না।",
current:"ট্রিপটি এখনো চলছে বা বিরতিতে আছে। শেষ করার পর নাম ও নোট বদলান।",
time:"ফোনের ঘড়ি ঠিক নেই (তারিখ-সময় ভুল)। ফোনের সেটিংয়ে ঘড়ি ঠিক করে আবার চেষ্টা করুন।",
save_fail:"ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে)। পুরোনো কিছু ট্রিপ মুছে আবার চেষ্টা করুন, নাম ও নোট যেমন ছিল তেমনই আছে।",
state:"ভেতরের ত্রুটি: সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।"};

function spEditFail(why){return {ok:false,why:why,msg:why==="save"?SP_EDIT_TXT.save_fail:SP_EDIT_TXT[why]}}

function spTripEdit(id,patch,opts){
try{
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
if(!patch||typeof patch!=="object"||Array.isArray(patch))return spEditFail("bad");
var want={},any=false,keys=["n","c"],i;
for(i=0;i<keys.length;i++){
var k=keys[i],v=patch[k];
if(v===undefined)continue;
if(typeof v!=="string")return spEditFail("bad");
want[k]=spStr(v,k==="n"?SP_NAME:SP_NOTE);any=true}
if(!any)return spEditFail("bad");
if(!spIdOk(id))return spEditFail("none");
if(spTripRow&&spTripRow.id===id)return spEditFail("current");
var t=spTime(o.now===undefined?Date.now():o.now);
if(!t)return spEditFail("time");
var list=spLoad(),row=null;
for(i=0;i<list.length;i++)if(list[i].id===id){row=list[i];break}
if(!row)return spEditFail("none");
var nr=Object.assign({},row),changed=false;
keys.forEach(function(k){
if(!(k in want))return;
if((row[k]||"")===want[k])return;
changed=true;
if(want[k])nr[k]=want[k];else delete nr[k]});
if(!changed)return {ok:true,changed:false,trip:spCleanTrip(row),saved:true,msg:""};
nr.u=t>row.u?t:row.u+1;
var c=spCleanTrip(nr);
if(!c||("n" in want&&(c.n||"")!==want.n)||("c" in want&&(c.c||"")!==want.c))return spEditFail("state");
if(!spTripPersist(c))return spEditFail("save");
var back=null,l2=spLoad();
for(i=0;i<l2.length;i++)if(l2[i].id===id){back=l2[i];break}
if(!back||(back.n||"")!==(c.n||"")||(back.c||"")!==(c.c||"")||back.u!==c.u)return spEditFail("save");
return {ok:true,changed:true,trip:spCleanTrip(back),saved:true,msg:""}}
catch(e){spErr("ট্রিপের নাম ও নোট",e);return spEditFail("state")}}

/* ───── ধাপ ৭.১১.৫: ট্রিপ মোছা ─────
   spTripDelete(id) → {ok:true, trip} বা {ok:false, why, msg}। শেষ-হওয়া (st "done") ট্রিপ ও তার পথের বিন্দু ফোন থেকে মোছে। ট্রিপের তালিকা আগে লেখা হয়, সফল হলে (ফোন থেকে পড়ে মিলিয়ে) তবেই পথ মোছা হয়, তাই লেখা ব্যর্থ হলে কিছু হারায় না (spTripDrop-এর মতো)।
   ব্যর্থ (কিছু বদলায় না): "none" (id ভুল বা ট্রিপ ফোনে নেই) · "current" (এখন মেমোরিতে চলতি) · "open" (শেষ হয়নি, run/pause: অসমাপ্ত ট্রিপ বাদ দেওয়া spTripDrop, ৭.৬.৬) · "save" (ফোনে লেখা গেল না) · "state" (ভেতরের ত্রুটি)।
   spDetail-এ "ট্রিপ মুছুন" বাটন (D.del) চাপলে নিশ্চিত করার বাক্স (D.delBox: প্রশ্ন, D.delNo "থাক", D.delYes "মুছে ফেলুন") খোলে; "মুছে ফেলুন" না চাপা পর্যন্ত কিছু মোছে না। সফল হলে বাক্সে "ট্রিপ মোছা হয়েছে" দেখায়, সব বাটন লুকায় (D.deleted true), opts.onDelete(মোছা ট্রিপের রো) ডাকা হয়: মালিক ইতিহাসের তালিকায় ফিরে refresh() করবে। ব্যর্থ হলে বাক্স খোলা থাকে ও D.delMsg-এ কারণ। opts.del === false হলে বাটন ও বাক্স নেই। ত্রুটি ছোড়ে না। */
var SP_DEL_TXT={
btn:"ট্রিপ মুছুন",ask:"এই ট্রিপ ও তার পথ ফোন থেকে মুছে যাবে। এটি আর ফেরানো যাবে না। মুছবেন?",
yes:"মুছে ফেলুন",no:"থাক",done:"ট্রিপ মোছা হয়েছে।",
none:"ট্রিপটি আর ফোনে পাওয়া যাচ্ছে না।",
current:"ট্রিপটি এখনো চলছে বা বিরতিতে আছে, তাই মোছা যাবে না। আগে শেষ করুন।",
open:"ট্রিপটি শেষ হয়নি। অসমাপ্ত ট্রিপ বাদ দেওয়ার পথ আলাদা।",
save:"ফোনে লেখা গেল না (জায়গা ভরা মনে হচ্ছে), তাই ট্রিপটি যেমন ছিল তেমনই আছে। আবার চেষ্টা করুন।",
state:"ভেতরের ত্রুটি: মোছা যায়নি। আবার চেষ্টা করুন।"};

function spDelFail(why){return {ok:false,why:why,msg:SP_DEL_TXT[why]}}

function spTripDelete(id){
try{
if(!spIdOk(id))return spDelFail("none");
if(spTripRow&&spTripRow.id===id)return spDelFail("current");
var list=spLoad(),row=null,i;
for(i=0;i<list.length;i++)if(list[i].id===id){row=list[i];break}
if(!row)return spDelFail("none");
if(row.st!=="done")return spDelFail("open");
var rest=list.filter(function(t){return t.id!==id});
if(!spSave(rest))return spDelFail("save");
if(spLoad().some(function(t){return t.id===id}))return spDelFail("save");
spPtsDel(id);
return {ok:true,trip:spCleanTrip(row)}}
catch(e){spErr("ট্রিপ মোছা",e);return spDelFail("state")}}

/* ───── ধাপ ৭.১১.৭: মোট পরিসংখ্যান ─────
   spStats(opts) → ST বা null। শেষ-হওয়া ট্রিপগুলো থেকে একটি সময়ের (সপ্তাহ / মাস / বছর) মোট দূরত্ব, ট্রিপ সংখ্যা, মোট সময়, দিন বা মাস ধরে স্তম্ভের ছবি, আর বাহন ধরে কত কিমি (বা মাইল) ও কত শতাংশ। এই ধাপে কোথাও জোড়া হয়নি: "আরও" পাতায় বসানো ৭.১৩-এর কাজ।
     opts.list    ট্রিপের তালিকা (spCleanList দিয়ে যাচাই)। না দিলে ফোন থেকে spLoad()। শেষ নয় (st "done" নয়) এমন ট্রিপ বাদ।
     opts.period  "week" / "month" / "year" (শুরুর মান week)।   opts.unit  "kmh"/"mph" (না দিলে সেটিংয়ের; mph হলে মাইল)।
     opts.now     "এখন" ঠিক করার সময় (ms, না দিলে Date.now())।   opts.weekStart  সপ্তাহ কোন বার থেকে (০ রবি … ৬ শনি, শুরুর মান ০: অ্যাপের ক্যালেন্ডার ও রোজার সপ্তাহের মতো রবি-শনি)।
     opts.getPts  getPts(id) → পথের বিন্দু। না দিলে spPtsLoad। শুধু সেই ট্রিপের পড়া হয় যা দেখানো সময়ে পড়ে আর যাতে একাধিক বাহন ছিল (নিচের নিয়ম), তাই একসঙ্গে সব ট্রিপের পথ পড়া হয় না।
   ST: root (div.card.sp-tot), tabs (সপ্তাহ/মাস/বছর, aria-pressed), prev / next (আগের / পরের সময়, নেই-এর দিকে যাওয়ার মতো ট্রিপ না থাকলে বা ভবিষ্যতের দিকে হলে disabled), label (যেমন "৮ – ১৪ নভেম্বর", "নভেম্বর ২০২৬", "২০২৬ সাল"), val ও unit (মোট দূরত্ব), meta (কয়টি ট্রিপ · মোট সময়), empty ("এই সময়ে কোনো ট্রিপ নেই", ট্রিপ থাকলে লুকানো; তখন ছবি ও বাহনের তালিকাও লুকানো), chart (সপ্তাহে ৭ দিন, মাসে প্রতিদিন, বছরে ১২ মাস; প্রতি স্তম্ভ বাহনের রঙে ভাগ করা), modes (বাহন ধরে সারি: আইকন, নাম, দূরত্ব, শতাংশ, দূরত্ব অনুযায়ী ভরা দাগ; বেশি দূরত্ব আগে), note (আন্দাজের সতর্কতা, না লাগলে লুকানো)।
     setPeriod(p) → true/false (অচেনা হলে false, কিছু বদলায় না; বদলালে ওই ধরনের চলতি সময়ে ফিরে যায়, আগের দেখা সময়ে নয়: তাই সপ্তাহ থেকে মাসে গেলে সবসময় এই মাস)। go(n) → true/false: n সপ্তাহ/মাস/বছর পিছনে (ঋণাত্মক) বা সামনে। যে সময়ে আর কোনো শেষ-হওয়া ট্রিপ নেই তার আগে যাওয়া বা এখনের পরে যাওয়া যায় না (false)। today() চলতি সময়ে ফেরে। refresh(list?) আবার পড়ে ও আঁকে, দেখা সময় একই থাকে। period() / range() / data() এখনকার অবস্থা।
   নিয়ম:
     ১ কোন সময়ে পড়ে: ট্রিপ যে মুহূর্তে শুরু হয়েছে সেই সময়ে (ইতিহাসের তারিখ-ভাগের মতো ফোনের নিজের সময়-অঞ্চলে), পুরো দূরত্বসহ। রাত ১১:৩০-এ শুরু হয়ে পরের দিনে গড়ানো ট্রিপ শুরুর দিনেই। সময়ের শুরু ধরা হয়, শেষ ধরা হয় না: [from, to)।
     ২ বাহন ধরে দূরত্ব (spStatSplit): এক বাহনের ট্রিপে (বেশিরভাগ) পুরো দূরত্ব সেই বাহনে, পথের বিন্দু না থাকলেও সঠিক। বাহন ঠিক হয়নি এমন ট্রিপ "ঠিক হয়নি" সারিতে। একাধিক বাহনের ট্রিপে (হেঁটে বাসে) পথের বিন্দু থেকে প্রতিটি অংশের পথের দৈর্ঘ্য মেপে (ফাঁক বাদ দিয়ে, সময়ের অংশ ধরে) ট্রিপের নিজের মোট দূরত্বে মিলিয়ে ভাগ করা হয়, তাই বাহনের যোগফল সবসময় ট্রিপের দূরত্বের সমান। বিন্দু না থাকলে (পথ মুছে গেছে, বা speedo-core.js নেই) অংশগুলোর চলমান সময়ের (ফাঁক বাদে) অনুপাতে আন্দাজ করা হয় ও note দেখায়।
     ৩ দূরত্ব ০ বা না থাকা ট্রিপ সংখ্যা ও সময়ে গোনা হয়, কিন্তু কোনো বাহনের সারিতে আসে না (দূরত্ব ছাড়া দেখানোর কিছু নেই)।
   সহায়ক (পরীক্ষা সহজ রাখতে আলাদা): spStatRange(period, ms, weekStart, now) → {period, from, to, label, buckets:[{from,to,label,show}]} · spStatShift(range, n, weekStart, now) · spStatSplit(trip, getPts) → {m:{walk:মিটার,…,none:মিটার}, approx} · spStatCalc(list, range, getPts) · spStatDist(মিটার, unit) → {n,u} · spStatDur(সেকেন্ড)।
   ফোনে কিছু লেখে না। ত্রুটি ছোড়ে না (লগে যায়, null ফেরে)। */
var SP_TOT_PERIODS=["week","month","year"];
var SP_TOT_WD=["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"];
var SP_TOT_MON=["জানু","ফেব","মার্চ","এপ্র","মে","জুন","জুল","আগ","সেপ","অক্টো","নভে","ডিসে"];
var SP_TOT_TXT={
tabs:{week:"সপ্তাহ",month:"মাস",year:"বছর"},aria:"সময়ের ভাগ",
prev:"আগের সময়",next:"পরের সময়",
trip:"টি ট্রিপ",dot:" · ",year:" সাল",dash:" – ",
empty:"এই সময়ে কোনো ট্রিপ নেই",modes:"বাহন ধরে",
chart:{week:"প্রতিদিনের দূরত্ব",month:"প্রতিদিনের দূরত্ব",year:"প্রতি মাসের দূরত্ব"},
approx:"কিছু ট্রিপে বাহন বদল হয়েছিল কিন্তু পথের বিন্দু নেই, তাই সেই ট্রিপের বাহনভেদে ভাগ আন্দাজে (সময়ের অনুপাতে)। মোট দূরত্ব ঠিকই আছে।",
small:"<১%",under:"১ মিনিটের কম",hour:" ঘণ্টা",min:" মিনিট"};

/* সময়ের সীমা। ms-এর সময়-অঞ্চলের স্থানীয় তারিখ ধরে: সপ্তাহ (ws বার থেকে ৭ দিন), মাস, বছর। to সীমার বাইরে (পরের সময়ের শুরু)। */
function spStatLabel(R,now){
var n=new Date(spTime(now)||Date.now()).getFullYear(),T=SP_TOT_TXT,f=new Date(R.from),y=f.getFullYear();
if(R.period==="month")return SP_MONTH_BN[f.getMonth()]+" "+spBn(y);
if(R.period==="year")return spBn(y)+T.year;
var l=new Date(f.getFullYear(),f.getMonth(),f.getDate()+6),span=f.getFullYear()!==l.getFullYear(),cross=f.getMonth()!==l.getMonth();
var a=spBn(f.getDate())+(cross||span?" "+SP_MONTH_BN[f.getMonth()]:"")+(span?" "+spBn(f.getFullYear()):"");
var b=spBn(l.getDate())+" "+SP_MONTH_BN[l.getMonth()]+(span||l.getFullYear()!==n?" "+spBn(l.getFullYear()):"");
return a+T.dash+b}

function spStatRange(period,ms,ws,now){
if(SP_TOT_PERIODS.indexOf(period)<0)period="week";
ms=spTime(ms)||Date.now();
ws=Math.floor(+ws);if(!(ws>=0&&ws<=6))ws=0;
var d=new Date(ms),y=d.getFullYear(),m=d.getMonth(),dd=d.getDate(),R={period:period,buckets:[]},i,a,b;
if(period==="week"){
var sd=dd-((d.getDay()-ws+7)%7);
R.from=new Date(y,m,sd).getTime();R.to=new Date(y,m,sd+7).getTime();
for(i=0;i<7;i++){
a=new Date(y,m,sd+i);b=new Date(y,m,sd+i+1);
R.buckets.push({from:a.getTime(),to:b.getTime(),label:SP_TOT_WD[a.getDay()],tip:spBn(a.getDate())+" "+SP_MONTH_BN[a.getMonth()],show:true})}}
else if(period==="month"){
R.from=new Date(y,m,1).getTime();R.to=new Date(y,m+1,1).getTime();
var n=new Date(y,m+1,0).getDate();
for(i=1;i<=n;i++){
R.buckets.push({from:new Date(y,m,i).getTime(),to:new Date(y,m,i+1).getTime(),label:spBn(i),tip:spBn(i)+" "+SP_MONTH_BN[m],show:i===1||i%5===0})}}
else{
R.from=new Date(y,0,1).getTime();R.to=new Date(y+1,0,1).getTime();
for(i=0;i<12;i++){
R.buckets.push({from:new Date(y,i,1).getTime(),to:new Date(y,i+1,1).getTime(),label:SP_TOT_MON[i],tip:SP_MONTH_BN[i]+" "+spBn(y),show:true})}}
R.label=spStatLabel(R,now);
return R}

function spStatShift(R,n,ws,now){
n=Math.floor(+n);if(!isFinite(n))n=0;
var d=new Date(R.from),t;
if(R.period==="week")t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+7*n);
else if(R.period==="month")t=new Date(d.getFullYear(),d.getMonth()+n,1);
else t=new Date(d.getFullYear()+n,0,1);
return spStatRange(R.period,t.getTime(),ws,now)}

/* ফাঁকের (gp, ট্রিপের শুরু থেকে সেকেন্ড) সঙ্গে [a, b] সেকেন্ডের ধাপ ছেদ করলে true */
function spStatGapCut(gp,a,b){
if(!Array.isArray(gp))return false;
for(var i=0;i<gp.length;i++)if(gp[i][0]<b&&gp[i][1]>a)return true;
return false}

/* একটি ট্রিপের দূরত্ব বাহন ধরে ভাগ। ফেরত {m:{বাহনের id বা "none": মিটার}, approx}। যোগফল = c.d (c.d না থাকলে খালি) */
function spStatSplit(c,getPts){
var r={m:{},approx:false},d=c&&c.d>0?c.d:0;
if(!(d>0))return r;
var parts=spSegParts(c),keys=[],i,j,k;
parts.forEach(function(p){k=spModeOk(p.m)?p.m:"none";if(keys.indexOf(k)<0)keys.push(k)});
if(keys.length<=1){r.m[keys.length?keys[0]:"none"]=d;return r}
var raw={},tot=0,pts=[],gp=c.gp||[];
try{pts=typeof getPts==="function"?spCleanPts(getPts(c.id)):[]}
catch(e){spErr("পরিসংখ্যানের পথ পড়া",e);pts=[]}
if(typeof scDist==="function"&&pts.length>=2){
var pi=0;
for(i=1;i<pts.length;i++){
var a=pts[i-1],b=pts[i];
if(spStatGapCut(gp,a[2],b[2]))continue;
var at=c.s+b[2]*1000;
while(pi+1<parts.length&&at>=parts[pi+1].from)pi++;
k=spModeOk(parts[pi].m)?parts[pi].m:"none";
var v=scDist(a[0],a[1],b[0],b[1]);
if(typeof v==="number"&&isFinite(v)&&v>0){raw[k]=(raw[k]||0)+v;tot+=v}}}
if(tot>0){
Object.keys(raw).forEach(function(x){r.m[x]=raw[x]*d/tot});
return r}
r.approx=true;
var w=parts.map(function(p){
var ms=p.to-p.from;
for(j=0;j<gp.length;j++){
var ov=Math.min(p.to,c.s+gp[j][1]*1000)-Math.max(p.from,c.s+gp[j][0]*1000);
if(ov>0)ms-=ov}
return ms>0?ms:0});
var sum=w.reduce(function(x,y){return x+y},0);
if(!(sum>0)){
w=parts.map(function(p){return p.to-p.from>0?p.to-p.from:0});
sum=w.reduce(function(x,y){return x+y},0)}
if(!(sum>0)){
var last=parts[parts.length-1];
r.m[spModeOk(last.m)?last.m:"none"]=d;return r}
parts.forEach(function(p,x){
if(!(w[x]>0))return;
k=spModeOk(p.m)?p.m:"none";
r.m[k]=(r.m[k]||0)+d*w[x]/sum});
return r}

/* একটি সময়ের হিসাব। list-এর শেষ-হওয়া ট্রিপ, R = spStatRange-এর ফল। ইনপুট বদলায় না */
function spStatCalc(list,R,getPts){
var out={period:R.period,from:R.from,to:R.to,label:R.label,trips:0,dist:0,time:0,max:0,approx:false,modes:[],buckets:[]},by={},cnt={},tot=0;
R.buckets.forEach(function(b){out.buckets.push({from:b.from,to:b.to,label:b.label,tip:b.tip,show:b.show,dist:0,modes:{}})});
spHistSort(list).forEach(function(c){
if(c.s<R.from||c.s>=R.to)return;
out.trips++;out.time+=(c.mv||0)+(c.pz||0);
var sp=spStatSplit(c,getPts),bk=null,i;
if(sp.approx)out.approx=true;
for(i=0;i<out.buckets.length;i++)if(c.s>=out.buckets[i].from&&c.s<out.buckets[i].to){bk=out.buckets[i];break}
Object.keys(sp.m).forEach(function(k){
var v=sp.m[k];if(!(v>0))return;
by[k]=(by[k]||0)+v;cnt[k]=(cnt[k]||0)+1;tot+=v;
if(bk){bk.dist+=v;bk.modes[k]=(bk.modes[k]||0)+v}})});
out.dist=Math.round(tot);
out.buckets.forEach(function(b){if(b.dist>out.max)out.max=b.dist});
SP_MODES.concat(["none"]).forEach(function(k){
if(!(by[k]>0))return;
out.modes.push({key:k,m:k==="none"?null:k,dist:Math.round(by[k]),trips:cnt[k],share:tot>0?by[k]/tot:0})});
out.modes=out.modes.map(function(x,i){return {x:x,i:i}}).sort(function(a,b){return b.x.dist-a.x.dist||a.i-b.i}).map(function(o){return o.x});
return out}

/* মিটার → {n: বাংলা অঙ্কে সংখ্যা, u: "কিমি"/"মাইল"}। সবসময় কিমি বা মাইলে (মিটারে নয়), যাতে এক তালিকায় একক মিশে না যায়। ১০-এর নিচে ২, ১০০-র নিচে ১, তার বেশি হলে ০ দশমিক (গোল করার পরের মান দেখে বাছা হয়, তাই ৯.৯৯৯ কিমি "১০.০০" নয়, "১০.০")। */
function spStatDist(m,un){
if(typeof m!=="number"||!isFinite(m)||m<0)m=0;
var mi=un==="mph",v=m/(mi?1609.344:1000),s;
if(m<=0)s="0";else if(v<0.01)s="0.01";else{s=v.toFixed(2);if(+s>=10)s=v.toFixed(1);if(+s>=100)s=v.toFixed(0)}
return {n:spBn(s),u:mi?"মাইল":"কিমি"}}

/* সেকেন্ড → "৩ ঘণ্টা ১০ মিনিট" / "২৫ মিনিট" / "১ মিনিটের কম"; ০ বা অবৈধ হলে "" */
function spStatDur(s){
s=Math.floor(+s);if(!(s>0))return "";
var T=SP_TOT_TXT,h=Math.floor(s/3600),mi=Math.floor(s%3600/60);
if(h<=0)return mi<1?T.under:spBn(mi)+T.min;
return spBn(h)+T.hour+(mi?" "+spBn(mi)+T.min:"")}

function spStatPct(share){
var p=Math.round(share*100);
return p<1?SP_TOT_TXT.small:spBn(p)+"%"}

function spStatTxt(m,un){var f=spStatDist(m,un);return f.n+" "+f.u}

/* ছবির একটি স্তম্ভ: নিচে দিন/মাসের নাম, ওপরে বাহনের রঙে ভাগ করা স্তূপ (উচ্চতা সবচেয়ে লম্বা স্তম্ভের অনুপাতে, ছোট হলেও অন্তত ৫%) */
function spStatCol(b,max,un){
var col=spEl("div","sp-tot-col"),plot=spEl("div","sp-tot-plot");
col.setAttribute("title",(b.tip||b.label)+": "+spStatTxt(b.dist,un));
if(b.dist>0&&max>0){
var st=spEl("div","sp-tot-stack");
st.style.height=Math.max(5,Math.round(b.dist/max*100))+"%";
SP_MODES.concat(["none"]).forEach(function(k){
if(!(b.modes[k]>0))return;
var sg=spEl("span","sp-tot-seg");
sg.setAttribute("data-mode",k);
sg.style.setProperty("--c",k==="none"?"var(--muted)":SP_MODE_COLOR[k]);
sg.style.flexGrow=String(Math.round(b.modes[k]*100)/100);
st.appendChild(sg)});
plot.appendChild(st)}
col.appendChild(plot);
col.appendChild(spEl("span","sp-tot-lab",b.show?b.label:""));
return col}

/* বাহনের একটি সারি: আইকন, নাম, দূরত্ব ও শতাংশ, নিচে ভরা দাগ */
function spStatModeRow(x,un){
var row=spEl("div","sp-tot-mode");row.setAttribute("data-mode",x.key);
row.style.setProperty("--c",x.m?SP_MODE_COLOR[x.m]:"var(--muted)");
var ic=x.m?spModeIcon(x.m,28):null;
row.appendChild(ic||spEl("span","sp-tot-dot"));
var body=spEl("div","sp-tot-minfo"),top=spEl("div","sp-tot-mtop");
top.appendChild(spEl("b","sp-tot-mname",x.m?spModeBn(x.m):SP_MODE_NONE));
top.appendChild(spEl("span","sp-tot-mval",spStatTxt(x.dist,un)+SP_TOT_TXT.dot+spStatPct(x.share)));
body.appendChild(top);
var track=spEl("div","sp-tot-track"),fill=spEl("span","sp-tot-fill");
fill.style.width=Math.max(2,Math.round(x.share*100))+"%";
track.appendChild(fill);body.appendChild(track);row.appendChild(body);
return row}

function spStats(opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var T=SP_TOT_TXT,ST={};
var un=o.unit==="mph"||o.unit==="kmh"?o.unit:spCfgLoad().un;
var ws=Math.floor(+o.weekStart);if(!(ws>=0&&ws<=6))ws=0;
var fixed=spTime(o.now)||0;
function nowMs(){return fixed||Date.now()}
var getPts=typeof o.getPts==="function"?o.getPts:spPtsLoad;
var src=Array.isArray(o.list)?o.list:null,every=[],minS=0,data=null;
var per=SP_TOT_PERIODS.indexOf(o.period)>=0?o.period:"week";
var range=spStatRange(per,nowMs(),ws,nowMs());
ST.un=un;ST.root=spEl("div","card sp-tot");
ST.tabs=spEl("div","chips sp-tot-tabs");
ST.tabs.setAttribute("role","group");ST.tabs.setAttribute("aria-label",T.aria);
var tabBtns=[];
SP_TOT_PERIODS.forEach(function(p){
var b=spEl("button","sp-tot-tab",T.tabs[p]);b.type="button";
b.setAttribute("data-period",p);b.style.setProperty("--c","var(--accent)");
b.addEventListener("click",function(){ST.setPeriod(p)});
tabBtns.push({p:p,el:b});ST.tabs.appendChild(b)});
ST.root.appendChild(ST.tabs);
var nav=spEl("div","sp-tot-nav");
ST.prev=spEl("button","sp-tot-step","‹");ST.prev.type="button";ST.prev.setAttribute("aria-label",T.prev);
ST.next=spEl("button","sp-tot-step","›");ST.next.type="button";ST.next.setAttribute("aria-label",T.next);
ST.label=spEl("span","sp-tot-label","");ST.label.setAttribute("aria-live","polite");
nav.appendChild(ST.prev);nav.appendChild(ST.label);nav.appendChild(ST.next);ST.root.appendChild(nav);
var head=spEl("div","sp-tot-head"),big=spEl("div","sp-tot-big");
ST.val=spEl("b","sp-tot-val","০");ST.unit=spEl("span","sp-tot-unit","");
big.appendChild(ST.val);big.appendChild(ST.unit);head.appendChild(big);
ST.meta=spEl("div","sp-tot-meta","");head.appendChild(ST.meta);ST.root.appendChild(head);
ST.empty=spEl("p","sp-tot-empty",T.empty);ST.empty.hidden=true;ST.root.appendChild(ST.empty);
ST.chartBox=spEl("div","sp-tot-chartbox");
ST.chart=spEl("div","sp-tot-chart");ST.chart.setAttribute("role","img");
ST.chartBox.appendChild(ST.chart);ST.root.appendChild(ST.chartBox);
ST.modesBox=spEl("div","sp-tot-modesbox");
ST.modesBox.appendChild(spEl("h3","sp-tot-h",T.modes));
ST.modes=spEl("div","sp-tot-modes");ST.modesBox.appendChild(ST.modes);ST.root.appendChild(ST.modesBox);
ST.note=spEl("p","sp-tot-note",T.approx);ST.note.hidden=true;ST.root.appendChild(ST.note);
function limits(){
var now=nowMs();
ST.prev.disabled=!(minS>0&&range.from>minS);
ST.next.disabled=!(spStatShift(range,1,ws,now).from<=now)}
function paint(){
data=spStatCalc(every,range,getPts);
tabBtns.forEach(function(b){b.el.setAttribute("aria-pressed",b.p===range.period?"true":"false")});
ST.label.textContent=range.label;
var f=spStatDist(data.dist,un);ST.val.textContent=f.n;ST.unit.textContent=f.u;
var has=data.trips>0;
var meta=[spBn(data.trips)+T.trip],dur=spStatDur(data.time);
if(dur)meta.push(dur);
ST.meta.textContent=has?meta.join(T.dot):"";ST.meta.hidden=!has;
ST.empty.hidden=has;ST.chartBox.hidden=!has;ST.modesBox.hidden=!has;
ST.note.hidden=!(has&&data.approx);
ST.chart.setAttribute("aria-label",T.chart[range.period]);
ST.chart.setAttribute("data-period",range.period);
ST.chart.textContent="";ST.modes.textContent="";
if(has){
data.buckets.forEach(function(b){ST.chart.appendChild(spStatCol(b,data.max,un))});
data.modes.forEach(function(x){ST.modes.appendChild(spStatModeRow(x,un))})}
limits()}
ST.refresh=function(list){
if(Array.isArray(list))src=list;
every=spHistSort(src||spLoad());
minS=0;every.forEach(function(c){if(!minS||c.s<minS)minS=c.s});
paint();return data.trips};
ST.setPeriod=function(p){
if(SP_TOT_PERIODS.indexOf(p)<0)return false;
range=spStatRange(p,nowMs(),ws,nowMs());paint();return true};
ST.today=function(){range=spStatRange(range.period,nowMs(),ws,nowMs());paint();return true};
ST.go=function(n){
n=Math.floor(+n);if(!isFinite(n)||n===0)return false;
var now=nowMs(),t=spStatShift(range,n,ws,now);
if(n<0&&!(minS>0&&t.to>minS))return false;
if(n>0&&!(t.from<=now))return false;
range=t;paint();return true};
ST.prev.addEventListener("click",function(){ST.go(-1)});
ST.next.addEventListener("click",function(){ST.go(1)});
ST.period=function(){return range.period};
ST.range=function(){return range};
ST.data=function(){return data};
ST.refresh();
return ST}
catch(e){spErr("মোট পরিসংখ্যান",e);return null}}

/* ───── ধাপ ৭.১১.৮: ব্যক্তিগত রেকর্ড ─────
   spRecords(opts) → RC বা null। শেষ-হওয়া সব ট্রিপের মধ্যে দুটি সর্বকালের রেকর্ড: সর্বোচ্চ গতি আর সবচেয়ে লম্বা ট্রিপ (দূরত্বে)। প্রতিটি সারিতে মান, বাহন (আইকনসহ), তারিখ; সবচেয়ে লম্বা ট্রিপে সঙ্গে সময়ও। এই ধাপে কোথাও জোড়া হয়নি: "আরও" পাতায় বসানো ৭.১৩-এর কাজ।
     opts.list    ট্রিপের তালিকা (spCleanList দিয়ে যাচাই)। না দিলে (অ্যারে না হলে) ফোন থেকে spLoad()। শেষ নয় (st "done" নয়) এমন ট্রিপ বাদ।
     opts.unit    "kmh"/"mph" (না দিলে সেটিংয়ের)।   opts.now  তারিখে বছর দেখানো ঠিক করার সময় (ms, না দিলে এখন)।
     opts.onOpen  দিলে সারি বোতাম হয়, চাপলে onOpen(রেকর্ডধারী ট্রিপের রো) (৭.১১.৩ বিস্তারিত খুলবে)। না দিলে সারি শুধু লেখা। ত্রুটি ছুড়লে লগে যায়।
   RC: root (div.card.sp-rec), title ("ব্যক্তিগত রেকর্ড"), empty ("এখনো কোনো রেকর্ড নেই…", শেষ-হওয়া ট্রিপ থাকলে লুকানো), list (দুই সারির জায়গা, ট্রিপ না থাকলে লুকানো), speed ও dist (দুই সারি: বাহনের আইকন, নাম, বড় মান ও একক, নিচে "বাহন · তারিখ" (লম্বা ট্রিপে " · সময়"ও, ট্রিপের নাম থাকলে শেষে)), note (সন্দেহের গতি বাদ পড়লে ব্যাখ্যা, নইলে লুকানো), un,
     refresh(list?) → শেষ-হওয়া ট্রিপের সংখ্যা: আবার পড়ে ও আঁকে (list দিলে সেটি পরের বারের উৎসও)। data() → {trips, skipped, speed: ট্রিপের রো বা null, dist: ট্রিপের রো বা null} (কপি, বদলালে কিছু হয় না)।
   নিয়ম:
     ১ সর্বোচ্চ গতি = ট্রিপের x (৭.১.১)। যে ট্রিপে x নেই (০) সে প্রতিযোগী নয়। সন্দেহের গতি রেকর্ড হতে পারে না (spSpeedSuspect, ৭.৭.৫): ট্রিপের সব বাহনের সীমার ওপরে হলে তবেই সন্দেহ (হেঁটে বাসে উঠলে বাসের সীমা ধরা হয়, কারণ গতিটা কোন অংশের তা ট্রিপের রো-তে নেই)। বাহন ঠিক না হওয়া ট্রিপে সার্বজনীন সীমা (১২০ মি/সে), মানে বাস্তবে কখনো সন্দেহ নয়। বাদ পড়া ট্রিপ গোনা হয় (skipped) আর note দেখায়, কিন্তু ট্রিপটি অন্য রেকর্ডে (লম্বা ট্রিপ) আগের মতোই যোগ্য।
     ২ সবচেয়ে লম্বা ট্রিপ = সবচেয়ে বড় d। d না থাকা ট্রিপ (০) প্রতিযোগী নয়।
     ৩ সমান হলে আগের ট্রিপ রেকর্ডধারী (নতুনকে রেকর্ড ছাড়াতে হয়, ছুঁলে নয়), সেটি যে ট্রিপ আগে শুরু হয়েছে।
     ৪ বাহন = ট্রিপের প্রধান বাহন (spSumMain, সারসংক্ষেপের মতো), না থাকলে "ঠিক হয়নি" ও আইকনের জায়গায় বিন্দু। রং বাহনের রঙে (--c), না থাকলে থিমের muted।
     ৫ তারিখ ফোনের নিজের সময়-অঞ্চলে ট্রিপ যে দিন শুরু হয়েছে সেই দিন ("১২ নভেম্বর", অন্য বছর হলে সঙ্গে বছর)। "আজ"/"গতকাল" নয়, কারণ রেকর্ডের তারিখ স্থির থাকা দরকার।
     ৬ শেষ-হওয়া ট্রিপ আছে অথচ একটিতেও গতি বা দূরত্ব নেই হলে সেই সারিতে "—" (সারি থাকে, কিছু লুকায় না)।
   সহায়ক (পরীক্ষা সহজ রাখতে আলাদা): spRecCalc(list) → {trips, skipped, speed, dist} · spRecSuspect(trip) · spRecDate(ms, now) · spRecSpeed(মি/সে, unit) → {n,u}।
   ফোনে কিছু লেখে না। ত্রুটি ছোড়ে না (লগে যায়, null ফেরে)। speedo-art.js না থাকলেও চলে (গতির লেখা নিজেই বানায়, আইকন না থাকলে বিন্দু)। */
var SP_REC_TXT={title:"ব্যক্তিগত রেকর্ড",speed:"সর্বকালের সর্বোচ্চ গতি",dist:"সবচেয়ে লম্বা ট্রিপ",
empty:"এখনো কোনো রেকর্ড নেই। একটি ট্রিপ শেষ করলে এখানে আসবে।",none:"—",dot:" · ",
skipped:"কিছু ট্রিপের গতি বাহনের তুলনায় অসম্ভব বেশি ছিল (বাহন ভুল বাছা বা জিপিএসের গোলমাল হতে পারে), তাই সেগুলো সর্বোচ্চ গতির রেকর্ডে ধরা হয়নি।"};

/* তারিখ: "১২ নভেম্বর", এখনের বছরের না হলে "১২ নভেম্বর ২০২৫" */
function spRecDate(ms,now){
var d=new Date(ms),n=new Date(spTime(now)||Date.now());
var s=spBn(d.getDate())+" "+SP_MONTH_BN[d.getMonth()];
if(d.getFullYear()!==n.getFullYear())s+=" "+spBn(d.getFullYear());
return s}

/* গতি মি/সে → {n, u}। speedo-art.js থাকলে তার লেখাই (অন্য পর্দার সঙ্গে হুবহু মেলে), নইলে একই নিয়মে নিজে */
function spRecSpeed(v,un){
if(typeof sgFmtSpeed==="function"){var f=sgFmtSpeed(v,un);if(f)return f}
if(!spSpeedOk(v))return null;
var mph=un==="mph",x=v*(mph?3600/1609.344:3.6);
return {n:spBn(x<100?x.toFixed(1):x.toFixed(0)),u:mph?"মাইল/ঘণ্টা":"কিমি/ঘণ্টা"}}

/* ট্রিপের সর্বোচ্চ গতি সন্দেহের কি না: ট্রিপের সব বাহনের সীমার ওপরে হলে true। বাহন না থাকলে সার্বজনীন সীমা দিয়ে। x অবৈধ হলে false (রেকর্ডের প্রতিযোগীই নয়) */
function spRecSuspect(c){
if(!c||!(c.x>0))return false;
var ms=spSumModes(c),i;
if(!ms.length)return spSpeedSuspect(null,c.x)===true;
for(i=0;i<ms.length;i++)if(spSpeedSuspect(ms[i],c.x)!==true)return false;
return true}

/* হিসাব। ইনপুট বদলায় না। সবচেয়ে পুরোনো আগে ঘুরি, তাই সমান হলে আগের ট্রিপ ধরে রাখে (শুধু বেশি হলে বদলায়) */
function spRecCalc(list){
var out={trips:0,skipped:0,speed:null,dist:null};
spHistSort(list).reverse().forEach(function(c){
out.trips++;
if(c.x>0){
if(spRecSuspect(c))out.skipped++;
else if(!out.speed||c.x>out.speed.x)out.speed=c}
if(c.d>0&&(!out.dist||c.d>out.dist.d))out.dist=c});
return out}

/* একটি রেকর্ডের সারি। kind "speed"/"dist"; c = রেকর্ডধারী ট্রিপ বা null (এখনো নেই: "—")। onOpen থাকলে ও ট্রিপ থাকলে বোতাম */
function spRecRow(kind,c,un,now,onOpen){
var T=SP_REC_TXT,mid=c?spSumMain(c):null,btn=!!(c&&onOpen);
var row=spEl(btn?"button":"div","sp-rec-row");
if(btn)row.type="button";
row.setAttribute("data-rec",kind);
row.style.setProperty("--c",spModeColor(mid)||"var(--muted)");
var ic=mid?spModeIcon(mid,28):null;
row.appendChild(ic||spEl("span","sp-rec-dot"));
var body=spEl("span","sp-rec-info");
body.appendChild(spEl("span","sp-rec-lab",T[kind]));
var big=spEl("span","sp-rec-big"),val=spEl("b","sp-rec-val",T.none),unit=spEl("span","sp-rec-unit","");
var f=null;
if(c)f=kind==="speed"?spRecSpeed(c.x,un):spStatDist(c.d,un);
if(f){val.textContent=f.n;unit.textContent=f.u}
big.appendChild(val);big.appendChild(unit);body.appendChild(big);
var sub=[];
if(c){
sub.push(mid?spModeBn(mid):SP_MODE_NONE);
sub.push(spRecDate(c.s,now));
if(kind==="dist"){var du=spStatDur((c.mv||0)+(c.pz||0));if(du)sub.push(du)}
if(c.n)sub.push(c.n)}
var st=spEl("span","sp-rec-sub",sub.join(T.dot));st.hidden=sub.length===0;
body.appendChild(st);row.appendChild(body);
if(btn){var keep=spCleanTrip(c);row.addEventListener("click",function(){spSafeCb(onOpen,spCleanTrip(keep),"রেকর্ডের ট্রিপ খোলা")})}
return row}

function spRecords(opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var T=SP_REC_TXT,RC={};
var un=o.unit==="mph"||o.unit==="kmh"?o.unit:spCfgLoad().un;
var fixed=spTime(o.now)||0;
var onOpen=typeof o.onOpen==="function"?o.onOpen:null;
var src=Array.isArray(o.list)?o.list:null,data=null;
RC.un=un;RC.root=spEl("div","card sp-rec");
RC.title=spEl("h3","sp-rec-title",T.title);RC.root.appendChild(RC.title);
RC.empty=spEl("p","sp-rec-empty",T.empty);RC.empty.hidden=true;RC.root.appendChild(RC.empty);
RC.list=spEl("div","sp-rec-list");RC.root.appendChild(RC.list);
RC.note=spEl("p","sp-rec-note",T.skipped);RC.note.hidden=true;RC.root.appendChild(RC.note);
RC.speed=null;RC.dist=null;
function paint(){
var has=data.trips>0,now=fixed||Date.now();
RC.empty.hidden=has;RC.list.hidden=!has;
RC.note.hidden=!(has&&data.skipped>0);
RC.list.textContent="";RC.speed=null;RC.dist=null;
if(!has)return;
RC.speed=spRecRow("speed",data.speed,un,now,onOpen);
RC.dist=spRecRow("dist",data.dist,un,now,onOpen);
RC.list.appendChild(RC.speed);RC.list.appendChild(RC.dist)}
RC.refresh=function(list){
if(Array.isArray(list))src=list;
data=spRecCalc(src||spLoad());
paint();return data.trips};
RC.data=function(){return {trips:data.trips,skipped:data.skipped,speed:data.speed?spCleanTrip(data.speed):null,dist:data.dist?spCleanTrip(data.dist):null}};
RC.refresh();
return RC}
catch(e){spErr("ব্যক্তিগত রেকর্ড",e);return null}}

/* ───── ধাপ ৭.১১.৯: পুরোনো ট্রিপের বিন্দু সংকুচিত করা ─────
   ফোনের জায়গা ফুরোয় না যাতে, তাই পুরোনো শেষ-হওয়া ট্রিপের পথ থেকে সোজা অংশের বাড়তি বিন্দু ফেলা হয়। সারসংক্ষেপ (দূরত্ব, সময়, গতি) ট্রিপের রো-তে আলাদা থাকে, তাই একটুও বদলায় না; শুধু পথের ছবির বিন্দু কমে। এতে ৭.১.৩-এর মোট বিন্দু-সীমায় (SP_PTS_TOTAL) বেশি ট্রিপের পথ জায়গা পায়, তাই সীমা ছাড়িয়ে পথ মোছার ঘটনা কমে।
   spZipOld(opts) → {zipped:[id], failed:[id], skipped, before, after, more}। ফোন থেকে ট্রিপের তালিকা পড়ে, যোগ্য ট্রিপের পথ ছোট করে ফেরত লেখে। শুধু পথের চাবি (amarKajTp_<id>) লেখে, ট্রিপের তালিকা নয়। অ্যাপ চালুর সময় (৭.১৩), spPrune (৭.১.৪)-এর আগে ডাকবেন, যাতে ছাঁটাই ছোট হয়ে যাওয়া মাপ দেখে।
     opts.list   ট্রিপের তালিকা (spCleanList দিয়ে যাচাই)। না দিলে spLoad()।
     opts.now    "পুরোনো" ঠিক করার সময় (ms, না দিলে Date.now())।   opts.days  কত দিনের পুরোনো (১..৩৬৫০, শুরুর মান SP_ZIP_DAYS = ৩০)।
     opts.eps    পথ কতটা বদলাতে দেওয়া যাবে, মিটারে (০.৫..৫০, শুরুর মান SP_ZIP_EPS = ৪)। জিপিএসের সাধারণ ভুলের (৫–১০ মিটার) সমান বা কম, তাই পর্দার ছবিতে ফারাক ধরা পড়ে না।
     opts.max    একবারে সর্বোচ্চ কয়টি ট্রিপ (১..২০০০, শুরুর মান SP_ZIP_BATCH = ২০), যাতে অ্যাপ চালুর সময় আটকে না যায় (প্রথমবার পুরোনো ট্রিপ বেশি জমে থাকে)। বাকি থাকলে more true, পরের বার চালুর সময় বাকিটা হয়।
   নিয়ম:
     ১ যোগ্য = শেষ-হওয়া (st "done") ট্রিপ, শুরু opts.days দিনের আগে, পথ ফোনে আছে, আর আগে সংকুচিত নয়। চলমান ও বিরতির ট্রিপে কখনো হাত পড়ে না।
     ২ সংকুচিত পথ চিহ্নিত: পথের চাবির মানে {"p":[...], "z":১}। চিহ্ন থাকলে আবার ছোঁয়া হয় না (skipped)। চিহ্ন ট্রিপের রো-তে নয়, যাতে ট্রিপের গঠন (৭.১.১) আর সিঙ্ক বদলাতে না হয়। পথ spPtsSave দিয়ে নতুন করে লিখলে চিহ্ন যায়, তখন পরের বার আবার সংকুচিত হয় (ক্ষতি নেই)।
     ৩ কী ফেলা হয়: Douglas–Peucker (spZipRun)। কোনো বিন্দু তার দুই পাশের রেখা থেকে eps মিটারের বেশি দূরে না থাকলে সেটি বাদ। প্রতিটি টুকরোর প্রথম ও শেষ বিন্দু থাকে।
     ৪ যা কখনো ফেলা হয় না: (ক) পথের ফাঁকের (gp, ৭.৬.৮) দুই পাশের বিন্দু, তাই ফাঁকের ওপর সোজা রেখা পড়ে না ও দূরত্ব ভুল ধরা হয় না। (খ) বাহন বদলের (g, ৭.৭.৪) দুই পাশের বিন্দু, তাই পরিসংখ্যানে (৭.১১.৭) বাহনভেদে ভাগ আগের মতো থাকে। এই দুই জায়গায় পথকে আলাদা টুকরো করে প্রতিটিকে নিজের মতো ছোট করা হয়।
     ৫ গতির রং ও সময় টিকিয়ে রাখা: সোজা পথেও অন্তত প্রতি SP_ZIP_STEP (৬০) সেকেন্ডে একটি বিন্দু থাকে (সব ফেললে ট্রেনের লম্বা সোজা পথের গতির রং এক হয়ে যেত)। বিন্দু আগের মতোই [lat, lng, t, v], v আর t বদলায় না।
     ৬ লেখা ব্যর্থ হলে (ভরা জায়গা) সেই ট্রিপের পুরোনো পথ অক্ষত থাকে, ট্রিপ failed-এ যায়, বাকিদের কাজ চলে।
   সহায়ক (পরীক্ষা সহজ রাখতে আলাদা): spZipRun(টুকরো, eps) → রাখা-না-রাখার অ্যারে · spZipPts(ট্রিপ, বিন্দু, eps) → নতুন বিন্দুর অ্যারে (ইনপুট বদলায় না)।
   যা এই ধাপ করে না: ৭.১০.৭-এর লাইভ পথের সরলীকরণ (সেখানে আলাদা ছোট হিসাব, আর এই spZipRun কাজে লাগানো যাবে), অ্যাপ চালুর সময় ডাকা (৭.১৩)। ত্রুটি ছোড়ে না (লগে যায়)। */
var SP_ZIP_DAYS=30,SP_ZIP_EPS=4,SP_ZIP_STEP=60,SP_ZIP_BATCH=20,SP_ZIP_Z=1;

/* বিন্দু p থেকে রেখাংশ a–b পর্যন্ত দূরত্ব (সমতলে, মিটারে) */
function spZipDist(px,py,ax,ay,bx,by){
var dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,t=0;
if(l2>0){t=((px-ax)*dx+(py-ay)*dy)/l2;t=t<0?0:t>1?1:t}
var ex=ax+t*dx-px,ey=ay+t*dy-py;
return Math.sqrt(ex*ex+ey*ey)}

/* একটি নিরবচ্ছিন্ন টুকরো (পরিষ্কার বিন্দুর অ্যারে) → রাখা-না-রাখার অ্যারে (true = রাখো)। প্রথম ও শেষ সবসময় রাখা। ছোট এলাকা ধরে lat/lng-কে মিটারে বদলায় (গড় অক্ষাংশের cos দিয়ে)। রিকার্সন নয়, তাই ৭২০০ বিন্দুতেও স্ট্যাক ভরে না */
function spZipRun(run,eps){
var n=run.length,keep=[],i;
for(i=0;i<n;i++)keep.push(false);
if(!n)return keep;
keep[0]=true;keep[n-1]=true;
if(n<3)return keep;
if(!(eps>0))eps=SP_ZIP_EPS;
var la=0;
for(i=0;i<n;i++)la+=run[i][0];
la/=n;
var kx=111320*Math.cos(la*Math.PI/180),ky=110540,xs=[],ys=[];
for(i=0;i<n;i++){xs.push(run[i][1]*kx);ys.push(run[i][0]*ky)}
var st=[[0,n-1]];
while(st.length){
var r=st.pop(),a=r[0],b=r[1],mx=-1,mi=-1;
for(i=a+1;i<b;i++){
var d=spZipDist(xs[i],ys[i],xs[a],ys[a],xs[b],ys[b]);
if(d>mx){mx=d;mi=i}}
if(mi>=0&&mx>eps){keep[mi]=true;st.push([a,mi]);st.push([mi,b])}}
var last=run[0][2];
for(i=1;i<n;i++){
if(keep[i])last=run[i][2];
else if(run[i][2]-last>=SP_ZIP_STEP){keep[i]=true;last=run[i][2]}}
return keep}

/* ট্রিপ c-র পথ pts থেকে সংকুচিত নতুন পথ। ফাঁক (gp) ও বাহন বদলের জায়গায় টুকরো ভেঙে প্রতিটি আলাদা ছোট করা। c অবৈধ হলে ফাঁক ও বদলের খবর ছাড়াই (পুরো পথ একটি টুকরো)। ইনপুট বদলায় না */
function spZipPts(c,pts,eps){
var P=spCleanPts(pts);
if(P.length<3)return P;
var t=c&&typeof c==="object"?spCleanTrip(c):null,gp=t&&t.gp?t.gp:[],cuts=[],i,j;
if(t){
try{
var parts=spSegParts(t);
for(i=1;i<parts.length;i++)cuts.push((parts[i].from-t.s)/1000)}
catch(e){spErr("সংকোচনে বাহনের অংশ",e);cuts=[]}}
var runs=[],cur=[P[0]];
for(i=1;i<P.length;i++){
var a=P[i-1],b=P[i],cut=spStatGapCut(gp,a[2],b[2]);
if(!cut)for(j=0;j<cuts.length;j++)if(cuts[j]>a[2]&&cuts[j]<=b[2]){cut=true;break}
if(cut){runs.push(cur);cur=[]}
cur.push(b)}
runs.push(cur);
var out=[];
runs.forEach(function(run){
var keep=spZipRun(run,eps);
for(var k=0;k<run.length;k++)if(keep[k])out.push(run[k])});
return out}

function spZipOld(opts){
var out={zipped:[],failed:[],skipped:0,before:0,after:0,more:false};
try{
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var days=+o.days;if(!(days>=1&&days<=3650))days=SP_ZIP_DAYS;
var eps=+o.eps;if(!(eps>=0.5&&eps<=50))eps=SP_ZIP_EPS;
var max=Math.floor(+o.max);if(!(max>=1&&max<=SP_MAX))max=SP_ZIP_BATCH;
var now=spTime(o.now)||Date.now(),edge=now-days*86400000;
var list=Array.isArray(o.list)?spCleanList(o.list):spLoad(),done=0;
for(var i=0;i<list.length;i++){
var c=list[i];
if(c.st!=="done"||!(c.s<edge))continue;
var k=spPtsKey(c.id);if(!k)continue;
try{
var rec=dsLs(k);
if(rec.z===SP_ZIP_Z){out.skipped++;continue}
if(!Array.isArray(rec.p)||!rec.p.length)continue;
var pts=spCleanPts(rec.p);
if(!pts.length)continue;
if(done>=max){out.more=true;break}
var z=spZipPts(c,pts,eps);
localStorage.setItem(k,JSON.stringify({p:z,z:SP_ZIP_Z}));
done++;out.zipped.push(c.id);out.before+=pts.length;out.after+=z.length}
catch(e){spErr("পুরোনো পথ সংকুচিত করা",e);out.failed.push(c.id)}}}
catch(e){spErr("পুরোনো পথ সংকুচিত করা",e)}
return out}

/* ───── ধাপ ৭.১১.১০: সিঙ্কের সিদ্ধান্ত (শুধু সারসংক্ষেপ সিঙ্ক, পথের বিন্দু ফোনেই) ─────
   সিদ্ধান্ত: লগইন থাকলে শুধু শেষ-হওয়া ট্রিপের সারসংক্ষেপ-রো সব ফোনে মেলে। অবস্থানের তথ্য সংবেদনশীল, তাই পথের বিন্দু (কোনো স্থানাঙ্কই) ফোন ছেড়ে যায় না।
   যায় (SP_SYNC_KEYS, একটি ট্রিপ = একটি রো, ~১৫০ বাইট): id, s, st (সবসময় "done"), e, m, g, d, mv, pz, x, n, c, u।
   কখনো যায় না:
     ক পথের বিন্দু (চাবি amarKajTp_<id>) ও যেকোনো স্থানাঙ্ক। তালিকা তৈরির সময় সাদা-তালিকা (শুধু উপরের ঘর) ব্যবহার হয়, তাই ভবিষ্যতে ট্রিপে নতুন ঘর যোগ হলেও সেটি নিজে থেকে সিঙ্কে ঢোকে না।
     খ পথের ফাঁক (gp): সেটি পথের বিন্দুর সময়ের হিসাব, বিন্দু ছাড়া অর্থহীন। অন্য ফোনে মেলানোর সময় ওই ফোনের নিজের gp থাকে।
     গ চলমান (run) ও বিরতির (pause) ট্রিপ: অসমাপ্ত ট্রিপ ফেরানো (৭.৬.৬) ফোনের নিজের পথ দিয়ে হয়, তাই সেটা ওই ফোনেরই।
     ঘ সেটিং (amarKajSpeedo): একক, গতিসীমা, স্ক্রিন জাগানো, অনুমতির কার্ড দেখা হয়েছে কি না, সবই প্রতিটি ফোনের নিজস্ব। সেটিংয়ের u ঘর পরে সিদ্ধান্ত বদলালে কাজে লাগবে।
   ফলে অন্য ফোনে পৌঁছানো ট্রিপে দূরত্ব, সময়, গতি, বাহন, নাম ও নোট থাকে, পথের ছবি থাকে না (ছবির জায়গা ফাঁকা, ইতিহাস ও পরিসংখ্যান আগের মতোই চলে, বাহনভেদে ভাগ আনুমানিক)।
   spSyncRow(ট্রিপ) → সিঙ্কের রো বা null (শেষ-হওয়া নয় বা অবৈধ হলে null)। ইনপুট বদলায় না।   spSyncRows(তালিকা) → রোয়ের অ্যারে।
   spSyncMerge(স্থানীয়, দূরের) → {list, added:[id], updated:[id], kept, skipped}। বিশুদ্ধ হিসাব, কিছু লেখে না, ইনপুট বদলায় না।
   spSyncApply(দূরের) → {ok, added, updated, kept, skipped}। ফোন থেকে পড়ে মিলিয়ে বদল থাকলে spSave-এ লেখে (সীমা spSave-ই মানে)। লেখা ব্যর্থ হলে ok false, কিছু বদলায় না।
   মেলানোর নিয়ম:
     ১ দূরের রো spSyncRow দিয়ে আবার ছেঁকে নেওয়া হয়; অবৈধ বা শেষ-হওয়া নয় এমন রো skipped।
     ২ স্থানীয়ভাবে নেই এমন ট্রিপ যোগ হয় (পথ ছাড়া)।
     ৩ দুই জায়গাতেই থাকলে u বড়টি জেতে (নাম বা নোট বদলালে u বাড়ে, ৭.১১.৪); সমান হলে স্থানীয়টি থাকে। দূরেরটি জিতলে স্থানীয় gp থেকে যায়।
     ৪ স্থানীয়ভাবে চলমান বা বিরতির ট্রিপে, বা একই id-তে ভিন্ন শুরুর সময় থাকলে, স্থানীয়টিই থাকে (kept)।
   যা এই ধাপ করে না: সার্ভারে পাঠানো ও নামানো (৭.১৩-এ daysync-এর পথে জোড়া হবে), ট্রিপ মোছার খবর (মোছা ট্রিপ অন্য ফোন থেকে ফিরে না আসতে মোছার চিহ্ন লাগবে, সিঙ্ক জোড়ার সময়ই ঠিক হবে), পর্দায় সিঙ্ক কার্ড। ত্রুটি ছোড়ে না (লগে যায়)। */
var SP_SYNC_KEYS=["id","s","st","e","m","g","d","mv","pz","x","n","c","u"];
var SP_SYNC_TXT={note:"লগইন থাকলে ট্রিপের সারসংক্ষেপ (দূরত্ব, সময়, গতি) সব ফোনে মেলে। পথ ও অবস্থান শুধু এই ফোনে থাকে, কোথাও যায় না।"};

function spSyncRow(trip){
if(!trip||typeof trip!=="object"||Array.isArray(trip))return null;
var c=spCleanTrip(trip);
if(!c||c.st!=="done")return null;
var r={};
SP_SYNC_KEYS.forEach(function(k){if(c[k]!==undefined)r[k]=c[k]});
return r}

function spSyncRows(list){
var out=[];
if(!Array.isArray(list))return out;
var c=spCleanList(list);
for(var i=0;i<c.length;i++){var r=spSyncRow(c[i]);if(r)out.push(r)}
return out}

function spSyncMerge(local,remote){
var out={list:[],added:[],updated:[],kept:0,skipped:0};
try{
var L=spCleanList(local),ix={},i;
for(i=0;i<L.length;i++)ix[L[i].id]=i;
var R=Array.isArray(remote)?remote:[];
for(i=0;i<R.length;i++){
var r=spSyncRow(R[i]);
if(!r){out.skipped++;continue}
var j=ix[r.id];
if(j===undefined){L.push(r);ix[r.id]=L.length-1;out.added.push(r.id);continue}
var cur=L[j];
if(cur.st!=="done"||cur.s!==r.s||!(r.u>cur.u)){out.kept++;continue}
var n=Object.assign({},r);
if(cur.gp)n.gp=cur.gp;
L[j]=n;
if(out.added.indexOf(r.id)<0&&out.updated.indexOf(r.id)<0)out.updated.push(r.id)}
if(out.added.length){
var pos={};L.forEach(function(t,k){pos[t.id]=k});
L.sort(function(a,b){return a.s-b.s||pos[a.id]-pos[b.id]})}
out.list=L}
catch(e){spErr("ট্রিপের সারসংক্ষেপ মেলানো",e);out={list:spCleanList(local),added:[],updated:[],kept:0,skipped:0}}
return out}

function spSyncApply(remote){
var res={ok:true,added:[],updated:[],kept:0,skipped:0};
try{
var m=spSyncMerge(spLoad(),remote);
res.added=m.added;res.updated=m.updated;res.kept=m.kept;res.skipped=m.skipped;
if(m.added.length||m.updated.length){
if(!spSave(m.list)){res.ok=false;res.added=[];res.updated=[]}}}
catch(e){spErr("ট্রিপের সারসংক্ষেপ বসানো",e);res.ok=false;res.added=[];res.updated=[]}
return res}

function spOpen(){
try{
if(typeof document==="undefined"||!document||typeof document.getElementById!=="function")return null;
var host=document.getElementById("spRoot");
if(!host)return null;
if(!spUi||spUi.root.parentNode!==host){
spUi=spPage();host.textContent="";host.appendChild(spUi.root)}
spPaintPage(spUi);
return spUi}
catch(e){spErr("স্পিডোমিটার পাতা খোলা",e);return null}}
