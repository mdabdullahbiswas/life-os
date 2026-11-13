/* আমার কাজ · speedo-trip.js — speedo.js-এর অংশ 3/6: ট্রিপ চালানো: শুরু, বিরতি, শেষ, সেভ, ফেরানো, ফাঁক (৭.৬)। speedo-data.js-এর পরে, উপরের ক্রমে লোড হবে। */

/* ───── ধাপ ৭.৬.১: ট্রিপ চালানোর অবস্থা (থামা → চলছে → বিরতি → শেষ) ─────
   শুধু অবস্থার নিয়ম, কোনো জিপিএস, পর্দা বা সংরক্ষণ নেই। বাটন (৭.৬.২-৭.৬.৪) ও সংরক্ষণ (৭.৬.৫) এই নিয়ম মেনে চলবে, তাই ভুল ক্রমে চাপলে (দুইবার শুরু, থামা অবস্থায় বিরতি) কিছু ভাঙে না: শুধু false ফেরে।
   চারটি অবস্থা (SP_FLOW, বাংলা নাম SP_FLOW_BN):
     idle  থেমে আছে (থামা): চলতি ট্রিপ নেই। অ্যাপ খুললে এখানে। ট্রিপের রো-তে এই অবস্থা রাখা হয় না (রো-ই নেই)।
     run   চলছে        pause  বিরতি        done  শেষ
   ট্রিপের রো-র st (৭.১.১, SP_STATES) এর সঙ্গে মিল: run/pause/done একই নাম। শুধু idle-এর রো নেই, তাই f.st() idle-এ null ফেরে।
   অনুমোদিত পথ (SP_FLOW_NEXT), বাকি সব false:
     start   idle → run          pause   run → pause       resume  pause → run
     finish  run বা pause → done          reset   done → idle (সারসংক্ষেপ দেখার পর, নতুন ট্রিপের জন্য)
   শেষ হওয়া ট্রিপ আর চলে না: done থেকে সরাসরি start নেই, আগে reset। এতে শেষের পর হঠাৎ চাপে ট্রিপ আবার না চলে।
   spFlow() → অবস্থা বস্তু (একটি অ্যাপে একটি, ডাকনেওয়ালা রাখবে):
     f.start(now) f.pause(now) f.resume(now) f.finish(now)  → true (বদল হলো) বা false (এই অবস্থায় অনুমোদিত নয়, বা সময় অবৈধ)। now মিলিসেকেন্ড, না দিলে Date.now()।
        now অবৈধ (সংখ্যা না, ২০০০ সালের আগে, ইত্যাদি, spTime-এর নিয়ম) হলে false: ভুল সময় ট্রিপে ঢোকার চেয়ে বদল না হওয়া ভালো। শুরুর পরের বদলে now শুরুর সময়ের আগে হলে, বা আগের বিরতির সময়ের আগে হলে (resume/finish) false: ঘড়ি পিছিয়ে গেলেও সময় উল্টো যাবে না।
     f.reset() → done হলে idle (সব সময় ভুলে), true; নইলে false।
     f.restore(st, s) → অসমাপ্ত ট্রিপ ফেরানোর জন্য (৭.৬.৬): শুধু idle থেকে, st "run" বা "pause" (done ফেরানো যায় না) আর বৈধ শুরু s হলে সেই অবস্থায় যায়, true; নইলে false। run হলেও ফেরানো ট্রিপ নতুনভাবে শুরু হয় না, s আগেরই থাকে।
     f.state() → "idle"|"run"|"pause"|"done"    f.bn() → বাংলা নাম    f.st() → রো-র st বা null (idle)
     f.can(action) → এখন এই কাজটি অনুমোদিত কি না (বাটন চালু/বন্ধ দেখানোর জন্য): "start","pause","resume","finish","reset"। অচেনা কাজে false।
     f.info() → {state, s, e, p} নতুন বস্তু: s শুরুর সময়, e শেষের সময় (শুধু done), p শেষ বিরতির সময় (শুধু pause, restore-এ জানা না থাকলে null)। না থাকলে null।
     f.on(fn) → শুনুন: প্রতিটি সফল বদলের পর fn({from, to, act, t}) ডাকা হয় (act: start/pause/resume/finish/reset/restore, t: সময় বা restore-এ s)। ফেরত দেয় বন্ধ করার ফাংশন। শ্রোতার ত্রুটি অন্য শ্রোতা বা অবস্থা ভাঙে না (logErr-এ যায়); ডাকার সময় শ্রোতা যোগ-বাদ দিলে সেই ডাকে প্রভাব নেই।
   অবস্থা এই ধাপে ফোনে লেখা হয় না: ট্রিপের রো সংরক্ষণ ৭.৬.২ (শুরু) ও ৭.৬.৫ (চলার সময়) করবে, আর অ্যাপ বন্ধ হলে মেমোরির অবস্থা হারায়, ট্রিপের রো থেকে restore-এ ফেরে। ত্রুটি ছোড়ে না। */
var SP_FLOW=["idle","run","pause","done"];
var SP_FLOW_BN={idle:"থেমে আছে",run:"চলছে",pause:"বিরতি",done:"শেষ"};
var SP_FLOW_NEXT={start:{idle:"run"},pause:{run:"pause"},resume:{pause:"run"},finish:{run:"done",pause:"done"},reset:{done:"idle"}};

function spFlow(){
var st="idle",s=null,e=null,p=null,ls=[];
function tm(now){return spTime(now===undefined?Date.now():now)}
function go(act,to,t){
var from=st;st=to;
var a=ls.slice();
for(var i=0;i<a.length;i++){try{a[i]({from:from,to:to,act:act,t:t})}catch(x){spErr("spFlow.on",x)}}
return true}
function act(name,now){
var to=SP_FLOW_NEXT[name]&&SP_FLOW_NEXT[name][st];
if(!to)return false;
var t=tm(now);
if(!t)return false;
if(name!=="start"){
if(s!==null&&t<s)return false;
if(p!==null&&t<p)return false}
if(name==="start"){s=t;e=null;p=null}
else if(name==="pause")p=t;
else if(name==="resume")p=null;
else if(name==="finish"){e=t;p=null}
return go(name,to,t)}
return {
start:function(now){return act("start",now)},
pause:function(now){return act("pause",now)},
resume:function(now){return act("resume",now)},
finish:function(now){return act("finish",now)},
reset:function(){
if(!(SP_FLOW_NEXT.reset[st]))return false;
s=e=p=null;return go("reset","idle",null)},
restore:function(rs,rt){
if(st!=="idle"||(rs!=="run"&&rs!=="pause"))return false;
var t=spTime(rt);if(!t)return false;
s=t;e=null;p=null;return go("restore",rs,t)},
state:function(){return st},
bn:function(){return SP_FLOW_BN[st]},
st:function(){return st==="idle"?null:st},
can:function(name){return typeof name==="string"&&Object.prototype.hasOwnProperty.call(SP_FLOW_NEXT,name)&&!!SP_FLOW_NEXT[name][st]},
info:function(){return {state:st,s:s,e:e,p:p}},
on:function(fn){
if(typeof fn!=="function")return function(){};
ls.push(fn);
return function(){var i=ls.indexOf(fn);if(i>=0)ls.splice(i,1)}}}}

/* ───── ধাপ ৭.৬.২: শুরু (জিপিএস চালু, স্ক্রিন জাগানো, ট্রিপের রো তৈরি) ─────
   "শুরু" বাটন চাপলে যা ঘটবে তার পুরো যুক্তি এক জায়গায়। বাটনের চেহারা ৭.৯-এ, এখানে শুধু কাজ: spTripStart(opts) ডাকলে একসঙ্গে তিনটি জিনিস চালু হয়, কোনোটি ব্যর্থ হলে আগেরগুলো ফিরিয়ে নেওয়া হয় (অর্ধেক শুরু হওয়া ট্রিপ থাকে না)।
   spTripStart(opts) → {ok:true, trip, wake, msg} বা {ok:false, why, msg}। opts:
     flow     spFlow() বস্তু (৭.৬.১), আবশ্যক। এখনকার অবস্থা idle না হলে শুরু হয় না।
     onPos    প্রতিটি নতুন অবস্থানে ডাকা হয় (কাঁচা GeolocationPosition, spGpsStart-এর মতো)। ফিল্টার ও হিসাবের সারি (৭.৫-এর ক্রম) ডাকনেওয়ালার, ৭.৬.৫-এ জোড়া হবে।
     onErr    জিপিএসের কাঁচা ত্রুটিতে (spGpsStart-এর মতো, ধরন চেনা spGpsErr, ৭.৩.৩)।
     onWake   স্ক্রিন জাগানোর অবস্থা বদলালে (নিচে)।
     onBreak  বিরতি ও আবার শুরুতে ডাকা হয় (৭.৬.৩): onBreak("pause") বা onBreak("resume"), যাতে মালিক ফিল্টারের স্মৃতি (gate, স্পাইক-ছাঁকনি, মসৃণকারী, শেষ বিন্দু) মুছে ফেলে। শুরুর কলব্যাকগুলো (onPos, onErr, onWake, onBreak) মনে রাখা হয়, আবার শুরুতে লাগে।
     mode     ট্রিপের মোড (SP_MODES-এর একটি), ঐচ্ছিক। না দিলে বা ভুল হলে রো-তে m থাকে না (মানে ঠিক হয়নি, অটো মোড ৭.৮ পরে ঠিক করবে)।
     now      শুরুর সময় (মিলিসেকেন্ড), না দিলে Date.now()।
   কাজের ক্রম (প্রতিটি ধাপ ব্যর্থ হলে আগের ধাপ ফেরানো):
     ১ যাচাই: flow বৈধ ও অবস্থা idle (না হলে why "busy"/"noflow"); spGpsProblem() (why "insecure"/"nogps", msg তাদের বার্তা); সময় বৈধ (why "time")।
     ২ জিপিএস চালু: spGpsStart(onPos, onErr)। না হলে why "gps" (ব্রাউজার ত্রুটি দিলে বা অন্য নজর আগে থেকেই চললে)।
     ৩ ট্রিপের রো বানিয়ে ফোনে রাখা: {id, s, st "run", u, m} spCleanTrip দিয়ে বৈধ, id তালিকার কোনোটির সঙ্গে না মেলা (মিললে নতুন id, ৫ বার চেষ্টা)। লেখা ব্যর্থ হলে বা সংরক্ষণের পর তালিকায় না পেলে (জায়গা ভরা, পুরোনো ট্রিপের সীমা) জিপিএস বন্ধ, why "save"। শুরুতেই রো সংরক্ষণ হয় বলে অ্যাপ হঠাৎ বন্ধ হলেও ট্রিপ ফেরানো যায় (৭.৬.৬)।
     ৪ অবস্থা: flow.start(সময়) → run। ব্যর্থ হলে জিপিএস বন্ধ ও রো মোছা, why "flow"।
     ৫ স্ক্রিন জাগানো (সেটিংয়ের wl, ৭.১.৫; ট্রিপ শুরু আটকায় না, শুধু সতর্কতা)। ফেরা wake:
        "off"       সেটিংয়ে বন্ধ (ব্যবহারকারী নিজে বেছেছেন)।
        "nosupport" ব্রাউজারে নেই (msg = SP_MSG_NOWAKE, ৭.২.৩)।
        "pending"   অনুরোধ গেছে, ফল পরে onWake-এ: "on" পেয়েছে · "denied" পায়নি (ব্যাটারি সেভার, পাতা লুকানো থাকলে এমন হয়; ডাকনেওয়ালা SP_MSG_WAKEDENY দেখাবে) · "lost" মাঝপথে ব্রাউজার কেড়ে নিয়েছে (পাতা লুকালে, ৭.৬.৭-এ আবার চাওয়া)।
   trip: তৈরি রো-র নতুন কপি (বদলালে ট্রিপে প্রভাব নেই)। ফোনে ও মেমোরিতে (spTripCur()) আসলটা থাকে।
   ব্যর্থ ফলে msg সবসময় ব্যবহারকারীর জন্য বাংলা বার্তা (SP_START_TXT বা জিপিএসের কারণ)।
   এই ধাপ করে না: পথের বিন্দু সংরক্ষণ (৭.৬.৫), বিরতি-শুরু (৭.৬.৩), শেষ ও স্ক্রিন ছাড়া (৭.৬.৪), "অসমাপ্ত ট্রিপ আছে" যাচাই (৭.৬.৬): আগের অসমাপ্ত ট্রিপ (st run/pause) থাকলেও নতুন ট্রিপ শুরু হয়, তার ভাগ্য ৭.৬.৬ ঠিক করবে।
   স্ক্রিন জাগানোর আলাদা ফাংশন (শুরু/ছাড়া/দেখা): spWakeAcquire(cb), spWakeRelease(), spWakeOn()। ছাড়লে "lost" ডাকা হয় না (নিজে ছাড়লে হারানো নয়)। ত্রুটি ছোড়ে না। */
var SP_START_TXT={
busy:"একটি ট্রিপ আগে থেকেই চলছে বা শেষ হওয়ার অপেক্ষায়। আগে সেটি শেষ করুন।",
noflow:"ভেতরের ত্রুটি: ট্রিপের অবস্থা পাওয়া যায়নি। অ্যাপটি আবার খুলে চেষ্টা করুন।",
time:"ফোনের ঘড়ি ঠিক নেই (তারিখ-সময় ভুল)। ফোনের সেটিংয়ে ঘড়ি ঠিক করে আবার চেষ্টা করুন।",
gps:"জিপিএস চালু করা যায়নি। ফোনের লোকেশন চালু আছে কি না দেখে আবার চেষ্টা করুন।",
save:"ট্রিপ ফোনে রাখা গেল না, জায়গা ভরে গেছে মনে হচ্ছে। পুরোনো কিছু ট্রিপ মুছে আবার চেষ্টা করুন।",
flow:"ভেতরের ত্রুটি: ট্রিপ শুরু করা যায়নি। আবার চেষ্টা করুন।"};
var SP_MSG_WAKEDENY="স্ক্রিন জাগিয়ে রাখার অনুমতি পাওয়া যায়নি (ব্যাটারি সেভার চালু থাকলে এমন হয়)। ট্রিপ চলার সময় ফোনের স্ক্রিন নিজে চালু রাখুন, নইলে রেকর্ড থেমে যেতে পারে।";

var spWakeSent=null,spWakeGen=0,spTripRow=null,spTripCb=null;

function spWakeOn(){return spWakeSent!==null}
function spWakeSay(cb,st){try{if(typeof cb==="function")cb(st)}catch(e){spErr("স্ক্রিন জাগানোর কলব্যাক",e)}}

/* স্ক্রিন জাগানোর অনুরোধ। অনুরোধ গেলে true (ফল cb-তে), না গেলে false: আগে থেকেই ধরা আছে (cb ডাকা হয় না), বা সমর্থন নেই (cb("nosupport")), বা request ছুঁড়ল (cb("denied")) */
function spWakeAcquire(cb){
if(spWakeSent!==null)return false;
if(!spHasWakeLock()){spWakeSay(cb,"nosupport");return false}
var gen=++spWakeGen;
try{
navigator.wakeLock.request("screen").then(function(sn){
if(gen!==spWakeGen){try{sn.release()}catch(e){}return}
spWakeSent=sn;
try{sn.addEventListener("release",function(){if(spWakeSent===sn){spWakeSent=null;spWakeSay(cb,"lost")}})}catch(e){}
spWakeSay(cb,"on")},function(){if(gen!==spWakeGen)return;spWakeSay(cb,"denied")});
return true}
catch(e){spWakeSay(cb,"denied");return false}}

/* স্ক্রিন ছাড়া (অপেক্ষারত অনুরোধও বাতিল)। ধরা ছিল হলে true */
function spWakeRelease(){
spWakeGen++;
var sn=spWakeSent;spWakeSent=null;
if(!sn)return false;
try{var r=sn.release();if(r&&typeof r.catch==="function")r.catch(function(){})}
catch(e){spErr("স্ক্রিন ছাড়া",e)}
return true}

/* চলতি ট্রিপের রো (মেমোরিতে): নতুন কপি বা null। ৭.৬.৩-৭.৬.৫ এটি ধরে কাজ করবে */
function spTripCur(){return spTripRow?spCleanTrip(spTripRow):null}
function spTripClear(){spTripRow=null;spTripCb=null;spRecReset()}

/* নতুন ট্রিপের রো: শুরুর সময় t (বৈধ), মোড ঐচ্ছিক। ফেরত spCleanTrip-এর ফল (m ভুল হলে বাদ), অথবা null */
function spTripNew(t,mode,ids){
var tm=spTime(t);if(!tm)return null;
var taken={};if(Array.isArray(ids))ids.forEach(function(i){taken[i]=1});
for(var k=0;k<5;k++){
var id=spNewId();
if(taken[id])continue;
return spCleanTrip({id:id,s:tm,st:"run",u:tm,m:mode})}
return null}

function spStartFail(why,msg){return {ok:false,why:why,msg:msg}}

function spTripStart(o){
o=o&&typeof o==="object"?o:{};
var f=o.flow;
if(!f||typeof f.can!=="function"||typeof f.start!=="function")return spStartFail("noflow",SP_START_TXT.noflow);
if(!f.can("start"))return spStartFail("busy",SP_START_TXT.busy);
var pr=spGpsProblem();
if(pr)return spStartFail(pr.code,pr.msg);
var t=spTime(o.now===undefined?Date.now():o.now);
if(!t)return spStartFail("time",SP_START_TXT.time);
if(!spGpsStart(o.onPos,o.onErr))return spStartFail("gps",SP_START_TXT.gps);
var list=spLoad(),trip=spTripNew(t,o.mode,list.map(function(x){return x.id}));
if(!trip){spGpsStop();return spStartFail("save",SP_START_TXT.save)}
var all=list.slice();all.push(trip);
var saved=spSave(all)&&spLoad().some(function(x){return x.id===trip.id});
if(!saved){spGpsStop();return spStartFail("save",SP_START_TXT.save)}
if(!f.start(t)){
spGpsStop();
spSave(list);
return spStartFail("flow",SP_START_TXT.flow)}
spTripRow=trip;
spTripCb={onPos:o.onPos,onErr:o.onErr,onWake:o.onWake,onBreak:o.onBreak,onBg:o.onBg};
spRecReset();spRecRun();
var w=spTripWake(o.onWake);
return {ok:true,trip:spCleanTrip(trip),wake:w.wake,msg:w.msg}}

/* ───── ধাপ ৭.৬.৩: বিরতি ও আবার শুরু ─────
   spTripPause(opts) · spTripResume(opts) → {ok:true, trip, saved, ...} বা {ok:false, why, msg}। opts: flow (spFlow, আবশ্যক), now (মিলিসেকেন্ড, না দিলে Date.now()); resume-এ ঐচ্ছিক onPos/onErr/onWake (না দিলে শুরুর সময়ের কলব্যাক, ৭.৬.২)।
   বিরতি (run → pause):
     জিপিএস নজর বন্ধ, স্ক্রিন ছাড়া (বিরতিতে ব্যাটারি বাঁচে, স্ক্রিন ঘুমাতে পারে), ট্রিপের রো-তে st "pause" ও u = এখন লেখা। চলতি ট্রিপ, আগের দূরত্ব, সময়, সর্বোচ্চ গতি ও পথ যেমন ছিল তেমন থাকে (বিরতির সময় চলা ও থামার সময়ে যোগ হয় না, কারণ তখন কোনো বিন্দু আসে না)।
   আবার শুরু (pause → run):
     আগে জিপিএস আবার চালু (spGpsStart)। না হলে (অনুমতি তুলে নেওয়া, সিগন্যাল সমর্থন চলে যাওয়া, অন্য নজর চলছে) ট্রিপ বিরতিতেই থাকে, why "gps" বা spGpsProblem-এর কোড, কিছু বদলায় না: ব্যর্থ আবার শুরু ট্রিপকে নষ্ট করে না, ব্যবহারকারী আবার চেষ্টা করতে পারেন। তারপর flow.resume, রো-তে st "run", u, আর স্ক্রিন জাগানো (সেটিং ও সমর্থন মেনে, শুরুর মতো wake: "off"/"nosupport"/"pending")।
   দুই ক্ষেত্রেই onBreak("pause") বা onBreak("resume") ডাকা হয়, ফল দেখে (ফোনে লেখা ইত্যাদি সেরে) সবশেষে। মালিক সেখানে ফিল্টারের স্মৃতি মুছবে, কারণ বিরতির আগের শেষ বিন্দু থেকে পরের প্রথম বিন্দু পর্যন্ত সোজা রেখা টানলে ভুল দূরত্ব ও গতি আসত (৭.৬.৮-এ পথে ফাঁকের চিহ্ন বসবে)।
   saved: রো ফোনে লেখা গেল কি না। না গেলে (জায়গা ভরা) বিরতি বা আবার শুরু তবু কার্যকর হয় (ব্যবহারকারীর কাজ আটকায় না), ফলে saved false ও msg-তে সতর্কতা (SP_PAUSE_TXT.save)। আসল অবস্থা মেমোরিতে ঠিক থাকে, ফোনে পুরোনোটা: এই অবস্থায় হঠাৎ বন্ধ হলে ফেরানোর সময় (৭.৬.৬) আগের অবস্থা দেখাবে, বড় ক্ষতি নয়।
   ব্যর্থ ফল (why): "state" (এই অবস্থায় অনুমোদিত নয়, যেমন বিরতিতে আবার বিরতি), "time" (সময় অবৈধ বা শুরুর/আগের বিরতির আগে), "gps"/"insecure"/"nogps" (শুধু আবার শুরুতে), "flow" (ভেতরের ত্রুটি)। ব্যর্থ হলে কিছু বদলায় না।
   spTripPersist(row) → ট্রিপের রো ফোনে তার id-র জায়গায় বদলে দেওয়া (তালিকার বাকি অক্ষত, না থাকলে false: মুছে ফেলা ট্রিপ ফিরে আসে না)। ৭.৬.৪ ও ৭.৬.৫-ও এটি ব্যবহার করবে। ত্রুটি ছোড়ে না।
   spTripWake(cb) → শুরু ও আবার শুরুর সাধারণ স্ক্রিন-জাগানো যুক্তি: {wake, msg}। */
var SP_PAUSE_TXT={
state:"ট্রিপ এখন এই কাজের মতো অবস্থায় নেই।",
time:"ফোনের ঘড়ি ঠিক নেই (তারিখ-সময় ভুল)। ফোনের সেটিংয়ে ঘড়ি ঠিক করে আবার চেষ্টা করুন।",
gps:"জিপিএস আবার চালু করা যায়নি। ফোনের লোকেশন চালু আছে কি না দেখে আবার চেষ্টা করুন, ট্রিপ বিরতিতেই আছে।",
save:"বিরতি বা শুরুর অবস্থা ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে)। ট্রিপ চলবে, কিন্তু অ্যাপ হঠাৎ বন্ধ হলে সর্বশেষ অবস্থা ফিরবে না।",
flow:"ভেতরের ত্রুটি: কাজটি করা যায়নি। আবার চেষ্টা করুন।"};

function spSafeCb(fn,arg,w){try{if(typeof fn==="function")fn(arg)}catch(e){spErr(w,e)}}

function spTripWake(cb){
if(!spCfgLoad().wl)return {wake:"off",msg:""};
if(!spHasWakeLock())return {wake:"nosupport",msg:SP_MSG_NOWAKE};
spWakeAcquire(cb);
return {wake:"pending",msg:""}}

function spTripPersist(row){
try{
var c=spCleanTrip(row);if(!c)return false;
var list=spLoad(),hit=false;
for(var i=0;i<list.length;i++)if(list[i].id===c.id){list[i]=c;hit=true;break}
if(!hit)return false;
return spSave(list)}
catch(e){spErr("ট্রিপের রো বদলানো",e);return false}}

function spBreakCheck(o,name,txt){
o=o&&typeof o==="object"?o:{};
var f=o.flow;
if(!f||typeof f.can!=="function"||typeof f.pause!=="function"||typeof f.resume!=="function")return {fail:spStartFail("flow",SP_PAUSE_TXT.flow)};
if(!f.can(name))return {fail:spStartFail("state",SP_PAUSE_TXT.state)};
var t=spTime(o.now===undefined?Date.now():o.now);
if(!t)return {fail:spStartFail("time",SP_PAUSE_TXT.time)};
return {o:o,f:f,t:t}}

function spBreakRow(st,t){
var row=spTripRow?spCleanTrip(spTripRow):null;
if(!row)return null;
row.st=st;row.u=t;
spTripRow=row;
return row}

function spTripPause(opts){
var c=spBreakCheck(opts,"pause");
if(c.fail)return c.fail;
if(!c.f.pause(c.t))return spStartFail("time",SP_PAUSE_TXT.time);
spGpsStop();
spWakeRelease();
var pw=spRecHalt();
var row=spBreakRow("pause",c.t);
var saved=(row?spTripPersist(row):false)&&pw;
var cb=spTripCb;
if(cb)spSafeCb(cb.onBreak,"pause","বিরতির কলব্যাক");
return {ok:true,trip:row?spCleanTrip(row):null,saved:saved,msg:saved?"":SP_PAUSE_TXT.save}}

function spTripResume(opts){
var c=spBreakCheck(opts,"resume");
if(c.fail)return c.fail;
var cb=spTripCb||{};
var pr=spGpsProblem();
if(pr)return spStartFail(pr.code,pr.msg);
var on=typeof c.o.onPos==="function"?c.o.onPos:cb.onPos,er=typeof c.o.onErr==="function"?c.o.onErr:cb.onErr,wk=typeof c.o.onWake==="function"?c.o.onWake:cb.onWake;
if(!spGpsStart(on,er))return spStartFail("gps",SP_PAUSE_TXT.gps);
var inf=typeof c.f.info==="function"?c.f.info():null,pf=inf&&typeof inf.p==="number"?inf.p:null;
if(!c.f.resume(c.t)){spGpsStop();return spStartFail("time",SP_PAUSE_TXT.time)}
if(spTripRow){
var gf=pf!==null?pf:(spRec.buf.length?spTripRow.s+spRec.buf[spRec.buf.length-1][2]*1000:spTripRow.s);
spGapMem(gf,c.t)}
var row=spBreakRow("run",c.t);
var saved=row?spTripPersist(row):false;
spRecRun();
spTripCb={onPos:on,onErr:er,onWake:wk,onBreak:cb.onBreak,onBg:typeof c.o.onBg==="function"?c.o.onBg:cb.onBg};
var w=spTripWake(wk);
spSafeCb(cb.onBreak,"resume","আবার শুরুর কলব্যাক");
return {ok:true,trip:row?spCleanTrip(row):null,saved:saved,wake:w.wake,msg:saved?w.msg:SP_PAUSE_TXT.save}}

/* ───── ধাপ ৭.৬.৪: শেষ (দুই ধাপে নিশ্চিত, ভুলে চাপ এড়াতে) ─────
   "শেষ" বাটন একবার চাপলে ট্রিপ শেষ হয় না, শুধু নিশ্চিত করার অপেক্ষা শুরু হয়। SP_END_WAIT (৫ সেকেন্ড) এর মধ্যে আবার চাপলে তবেই শেষ। সময় পার হলে আগের চাপ বাতিল, আবার প্রথম চাপ থেকে। বাটনের লেখা ও চেহারা ৭.৯-এ ("শেষ" → "নিশ্চিত? আবার চাপুন"), এখানে শুধু নিয়ম।
   spEndGuard(wait) → ঢাল বস্তু (একটি ট্রিপে একটি):
     g.press(now) → "ask" (প্রথম চাপ বা সময় পার, এখন নিশ্চিত করার অপেক্ষা) বা "confirm" (অপেক্ষার মধ্যে দ্বিতীয় চাপ, ঢাল আবার খালি)। now অবৈধ হলে "ask" ফেরে ও কিছু ধরা হয় না: ভুল সময়ে ভুলে শেষ হওয়ার চেয়ে আবার চাপা ভালো। ঘড়ি পিছিয়ে গেলে (now আগের চাপের আগে) আগের চাপ বাতিল, "ask"।
     g.armed(now) → এখন অপেক্ষা চলছে কি না (বাটনে "নিশ্চিত?" দেখানোর জন্য)।   g.left(now) → বাকি মিলিসেকেন্ড (০ = অপেক্ষা নেই)।   g.cancel() → চাপ বাতিল (বিরতি, পাতা বদল ইত্যাদিতে)।
   spTripFinish(opts) → {ok:true, trip, saved, pruned, msg} বা {ok:false, why, msg}। opts: flow (spFlow, আবশ্যক), guard (spEndGuard, আবশ্যক), now (মিলিসেকেন্ড, না দিলে Date.now())।
     প্রথম চাপে why "confirm" (ok false, কিছু বদলায় না, msg = SP_END_TXT.confirm) আর দ্বিতীয় চাপে সত্যিকারের শেষ। আগে থেকে অবস্থা যাচাই: why "state" (চলছে বা বিরতি ছাড়া শেষ হয় না), "time" (সময় অবৈধ বা শুরু/বিরতির আগে), "long" (শুরু থেকে ৩০ দিনের বেশি, ট্রিপের রো এমন ট্রিপ রাখে না, তাই শেষ না করে ছেড়ে দেওয়া হয়)। যাচাই ব্যর্থ হলে ঢালও খালি হয়, আর কিছুই বদলায় না।
     শেষের কাজের ক্রম: flow.finish → জিপিএস বন্ধ → স্ক্রিন ছাড়া → রো-তে st "done", e = এখন, u = এখন → ফোনে লেখা → spPrune() (মোট সীমা ছাড়ালে সবচেয়ে পুরোনো শেষ-হওয়া ট্রিপের পথ যায়) → onBreak("finish") (মালিক ফিল্টারের স্মৃতি মুছবে)। শেষের পর কলব্যাক ভুলে যাওয়া হয় (আর কোনো অবস্থান আসবে না)।
     saved: রো ফোনে লেখা গেল কি না। না গেলে (জায়গা ভরা) ট্রিপ তবু শেষ হয় (জিপিএস বন্ধ হওয়া জরুরি, ব্যাটারি ও গোপনীয়তার জন্য), saved false ও msg-তে সতর্কতা। pruned: মোছা পথের id-র তালিকা।
   শেষের পর মেমোরিতে শেষ-হওয়া রো থাকে (spTripCur() st "done" দেখায়, সারসংক্ষেপ ৭.১১.১-এর জন্য)। নতুন ট্রিপের আগে ডাকনেওয়ালা flow.reset() ও spTripClear() করবে। ত্রুটি ছোড়ে না। */
var SP_END_WAIT=5000;
var SP_END_TXT={
confirm:"ট্রিপ শেষ করবেন? নিশ্চিত করতে আবার চাপুন।",
state:"শেষ করার মতো কোনো চলমান ট্রিপ নেই।",
time:"ফোনের ঘড়ি ঠিক নেই (তারিখ-সময় ভুল)। ফোনের সেটিংয়ে ঘড়ি ঠিক করে আবার চেষ্টা করুন।",
long:"এই ট্রিপ ৩০ দিনের বেশি পুরোনো, শেষ করা যাচ্ছে না। অসমাপ্ত ট্রিপটি বাদ দিয়ে নতুন ট্রিপ শুরু করুন।",
save:"ট্রিপ শেষ হয়েছে, কিন্তু ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে)। পুরোনো কিছু ট্রিপ মুছে ফেলুন, নইলে এই ট্রিপ হারাতে পারে।",
flow:"ভেতরের ত্রুটি: ট্রিপ শেষ করা যায়নি। আবার চেষ্টা করুন।"};

function spEndGuard(wait){
if(!(typeof wait==="number"&&isFinite(wait)&&wait>0))wait=SP_END_WAIT;
var at=null;
function tm(now){return spTime(now===undefined?Date.now():now)}
function live(t){return at!==null&&t>=at&&t-at<=wait}
return {
press:function(now){
var t=tm(now);
if(!t){at=null;return "ask"}
if(live(t)){at=null;return "confirm"}
at=t;return "ask"},
armed:function(now){var t=tm(now);return !!t&&live(t)},
left:function(now){var t=tm(now);return t&&live(t)?wait-(t-at):0},
cancel:function(){at=null}}}

function spTripFinish(opts){
var o=opts&&typeof opts==="object"?opts:{};
var f=o.flow,g=o.guard;
if(!f||typeof f.can!=="function"||typeof f.finish!=="function"||typeof f.info!=="function"||!g||typeof g.press!=="function")return spStartFail("flow",SP_END_TXT.flow);
if(!f.can("finish")){try{g.cancel()}catch(e){}return spStartFail("state",SP_END_TXT.state)}
var t=spTime(o.now===undefined?Date.now():o.now);
var inf=f.info();
var bad=!t||(inf&&inf.s!==null&&t<inf.s)||(inf&&inf.p!==null&&t<inf.p);
if(bad){try{g.cancel()}catch(e){}return spStartFail("time",SP_END_TXT.time)}
if(inf&&inf.s!==null&&t-inf.s>SP_SPAN){try{g.cancel()}catch(e){}return spStartFail("long",SP_END_TXT.long)}
if(g.press(t)!=="confirm")return spStartFail("confirm",SP_END_TXT.confirm);
if(!f.finish(t))return spStartFail("flow",SP_END_TXT.flow);
spGpsStop();
spWakeRelease();
var pw=spRecHalt();
var row=spTripRow?spCleanTrip(spTripRow):null,saved=false,pruned=[];
if(row){row.st="done";row.e=t;row.u=t;row=spCleanTrip(row);spTripRow=row;saved=spTripPersist(row)&&pw}
spRecReset();
try{pruned=spPrune()}catch(e){spErr("শেষের ছাঁটাই",e)}
var cb=spTripCb;spTripCb=null;
if(cb)spSafeCb(cb.onBreak,"finish","শেষের কলব্যাক");
return {ok:true,trip:row?spCleanTrip(row):null,saved:saved,pruned:pruned,msg:saved?"":SP_END_TXT.save}}

/* ───── ধাপ ৭.৬.৫: চলার সময় প্রতি কয়েক সেকেন্ডে সেভ ─────
   ট্রিপ চলার সময় অ্যাপ বন্ধ বা ফোন বন্ধ হলেও যেন পথ ও হিসাব না হারায়। দুটি জিনিস ফোনে রাখা হয়: ট্রিপের রো (দূরত্ব d, চলার সময় mv, থামার সময় pz, সর্বোচ্চ গতি x, শেষ বদল u) আর পথের বিন্দু (amarKajTp_<id>, ৭.১.৩)। শুরুতেই রো একবার সেভ হয় (৭.৬.২), এই ধাপ বাকি পথ চালু রাখে।
   spTripAdd(pt, stats) → true/false: ডাকনেওয়ালা (৭.৫-এর ফিল্টার ও ৭.৪-এর হিসাবের পর) প্রতিটি রাখা-বিন্দু ও এখনকার হিসাব এখানে দেবে।
     pt     [lat,lng,t,v] (spPt-র ফল, t = ট্রিপের শুরু থেকে সেকেন্ড)। অবৈধ বা আগের বিন্দুর সমান/আগের t হলে false।
     stats  {d, mv, pz, x} (সব ঐচ্ছিক, মেমোরির ট্রিপের রোতে বসে spCleanTrip-এর নিয়মে; অবৈধ ঘর বাদ)। না দিলে শুধু বিন্দু।
     ট্রিপ চলছে না (বিরতি, শেষ, শুরু হয়নি) হলে false: বিরতির পরে আসা দেরি-করা বিন্দু ঢোকে না।
   সেভ কখন হয় (spTripSaveNow):
     ১ প্রতি SP_SAVE_EVERY (৫ সেকেন্ড) টাইমারে, কিছু বদলালে তবেই (কিছু না বদলালে ফোনে লেখা হয় না, ব্যাটারি ও ফ্ল্যাশ বাঁচে)।
     ২ পাতা লুকালে (visibilitychange → hidden) আর পাতা বন্ধ হলে (pagehide): সঙ্গে সঙ্গে, টাইমারের অপেক্ষা না করে। ব্যাকগ্রাউন্ডে ব্রাউজার টাইমার থামিয়ে দিতে পারে বলে এটাই আসল রক্ষা।
     ৩ বিরতি ও শেষে (৭.৬.৩, ৭.৬.৪): টাইমার থামিয়ে শেষবারের মতো।
   ব্যর্থ হলে (জায়গা ভরা): মেমোরির বিন্দু ও হিসাব থাকে, পরের টাইমারে আবার চেষ্টা, ট্রিপ থামে না। spTripSaveInfo() → {on, n, dirty, fail, last}: on টাইমার চলছে কি না, n মেমোরির বিন্দুর সংখ্যা, dirty লেখা বাকি আছে কি না, fail পরপর কতবার ব্যর্থ (পর্দা ৩ বা বেশি হলে সতর্কতা দেখাবে, ৭.৯-এ), last শেষ সফল লেখার সময় (ms বা null)।
   মেমোরির বিন্দু SP_PTS_MAX-এর দ্বিগুণ হলে সমানভাবে SP_PTS_MAX-এ পাতলা করা হয় (শুরু ও শেষ থাকে), যাতে বহু ঘণ্টার ট্রিপে মেমোরি না ফোলে।
   এই ধাপ করে না: অসমাপ্ত ট্রিপের বিন্দু মেমোরিতে ফেরানো (৭.৬.৬), ব্যাকগ্রাউন্ডের সতর্কতা বার্তা (৭.৬.৭), পথের ফাঁক চিহ্ন (৭.৬.৮)। ত্রুটি ছোড়ে না। */
var SP_SAVE_EVERY=5000;
var spRec={buf:[],dirty:false,timer:null,fail:0,last:null,bound:false,gaps:[],hid:null};

function spRecReset(){
spRecStopTimer();
spRec.buf=[];spRec.dirty=false;spRec.fail=0;spRec.last=null;spRec.gaps=[];spRec.hid=null}

function spRecStopTimer(){
if(spRec.timer!==null){try{if(typeof clearInterval==="function")clearInterval(spRec.timer)}catch(e){}spRec.timer=null}}

function spRecRun(){
spRecBind();
spRecStopTimer();
try{if(typeof setInterval==="function")spRec.timer=setInterval(function(){spTripSaveNow()},SP_SAVE_EVERY)}
catch(e){spErr("সেভের টাইমার",e);spRec.timer=null}}

/* বিরতি/শেষের আগে: টাইমার থামিয়ে শেষবার লেখা। সব লেখা গেলে true */
function spRecHalt(){
spRecStopTimer();spRec.hid=null;
var r=spTripSaveNow();
return r.pts&&r.row}

function spRecBind(){
if(spRec.bound)return;
try{
var ok=false;
if(typeof document!=="undefined"&&document&&typeof document.addEventListener==="function"){
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){spTripSaveNow();spBgVis(true)}else spBgVis(false)});ok=true}
if(typeof addEventListener==="function"){addEventListener("pagehide",function(){spTripSaveNow()});ok=true}
spRec.bound=ok}
catch(e){spErr("সেভের শ্রোতা",e)}}

function spTripAdd(pt,stats){
try{
if(!spTripRow||spRec.timer===null)return false;
var p=spCleanPt(pt);if(!p)return false;
var n=spRec.buf.length;
if(n&&p[2]<=spRec.buf[n-1][2])return false;
spRec.buf.push(p);
if(spRec.buf.length>=SP_PTS_MAX*2)spRec.buf=spLimitPts(spRec.buf,SP_PTS_MAX);
if(stats&&typeof stats==="object"){
var cur=spCleanTrip(spTripRow);
["d","mv","pz","x"].forEach(function(k){
if(stats[k]===undefined)return;
var m=Object.assign({},cur);m[k]=stats[k];
var c=spCleanTrip(m);
/* অবৈধ মান হলে আগের মান থাকে; ০ বৈধ (রোতে ঘরটি না থাকাই ০) */
if(c&&c[k]!==undefined)cur=c;
else if(stats[k]===0){delete cur[k]}});
if(cur)spTripRow=cur}
spRec.dirty=true;
return true}
catch(e){spErr("ট্রিপের বিন্দু যোগ",e);return false}}

/* এখনই ফোনে লেখা। ফেরত {pts, row, wrote}: pts পথ লেখা গেল (বা লেখার কিছু ছিল না), row রো লেখা গেল (বা কিছু ছিল না), wrote কিছু লেখার চেষ্টা হয়েছিল। now (ms) না দিলে Date.now() */
function spTripSaveNow(now){
var res={pts:true,row:true,wrote:false};
try{
if(!spTripRow)return res;
if(!spRec.dirty)return res;
var t=spTime(now===undefined?Date.now():now)||spTime(Date.now());
res.wrote=true;
res.pts=spRec.buf.length?spPtsSave(spTripRow.id,spRec.buf):true;
var row=spCleanTrip(spTripRow);
if(row){if(t&&t>row.u)row.u=t;spTripRow=row;res.row=spTripPersist(row)}
if(res.pts&&res.row){spRec.dirty=false;spRec.fail=0;spRec.last=t||null}
else spRec.fail++}
catch(e){spErr("ট্রিপ সেভ",e);res.pts=false;res.row=false;spRec.fail++}
return res}

function spTripSaveInfo(){
return {on:spRec.timer!==null,n:spRec.buf.length,dirty:spRec.dirty,fail:spRec.fail,last:spRec.last}}

/* ───── ধাপ ৭.৬.৬: অ্যাপ হঠাৎ বন্ধ হলে "অসমাপ্ত ট্রিপ ফেরান?" ─────
   ট্রিপ চলার সময় অ্যাপ বা ফোন বন্ধ হলে ফোনে রো (st "run" বা "pause") ও পথ থেকে যায় (৭.৬.২, ৭.৬.৫)। পরের বার অ্যাপ খুললে ডাকনেওয়ালা (৭.১৩-এ অ্যাপ চালুর সময়) নিচের ফাংশনে এমন ট্রিপ খুঁজে ব্যবহারকারীকে তিন পথ দেখাবে: ফেরান / শেষ করে রাখুন / বাদ দিন। প্রশ্নের লেখা SP_RESTORE_TXT.ask, বাটন ও কার্ড ৭.৯-এ।
   spUnfinished(now) → [{trip, pts, ageMs}] নতুন ট্রিপ আগে। trip = ফোনের রো (st run/pause), pts = সংরক্ষিত বিন্দুর সংখ্যা, ageMs = শেষ সেভের (u) কত আগে। এখন মেমোরিতে চলতি ট্রিপের id বাদ (চলতি ট্রিপকে "অসমাপ্ত" বলা হয় না)। ভুল বা খালি হলে []। কিছু লেখে না।
   spTripRestore(opts) → {ok:true, trip, pts, saved, msg} বা {ok:false, why, msg}। opts: flow (spFlow, আবশ্যক, idle হতে হবে), id (আবশ্যক), now (ms), onPos/onErr/onWake/onBreak (শুরুর মতো, মনে রাখা হয়, আবার শুরুতে লাগে)।
     ফেরানো ট্রিপ সবসময় "বিরতি" অবস্থায় ওঠে, চলমান হয় না: ক্র্যাশের পর জিপিএস বন্ধ, আর ব্যবহারকারীর জানা দরকার যে ট্রিপ আছে। "আবার শুরু" চাপলে spTripResume জিপিএস চালু করে চলবে (৭.৬.৩)। ক্র্যাশ থেকে এখন পর্যন্ত সময়ে কোনো বিন্দু আসেনি, তাই সেই ফাঁকে দূরত্ব ও চলার সময় যোগ হয় না (ফাঁকের চিহ্ন ৭.৬.৮)।
     কাজ: ফোনের পথ মেমোরিতে ফেরানো (spPtsLoad), রো-তে st "pause" ও u = এখন লেখা, flow.restore("pause", s), শুরুর কলব্যাক মনে রাখা। টাইমার চালু হয় না (আবার শুরুতে হবে)।
     ব্যর্থ (কিছু বদলায় না): "busy" (flow idle না, বা মেমোরিতে অন্য ট্রিপ আছে), "none" (এই id-র অসমাপ্ত ট্রিপ নেই), "time" (সময় অবৈধ বা শুরুর আগে), "long" (শুরু থেকে ৩০ দিনের বেশি, ফেরানো যায় না; শেষ করে রাখুন বা বাদ দিন), "flow" (ভেতরের ত্রুটি)। রো ফোনে লেখা না গেলে (জায়গা ভরা) ফেরানো তবু হয়, saved false।
   spTripSettle(id, now) → {ok:true, trip, saved} বা {ok:false, why, msg}: অসমাপ্ত ট্রিপ "শেষ" করে ইতিহাসে রাখা। শেষের সময় e = শুরু + শেষ সংরক্ষিত বিন্দুর t (জানা শেষ মুহূর্ত), এর পর ক্র্যাশের সময় ধরা হয় না, ৩০ দিনের মধ্যে আটকানো। পথে কোনো বিন্দু না থাকলে why "empty" (বাদ দেওয়াই ভালো)। চলতি (মেমোরির) ট্রিপে why "current", অসমাপ্ত নয় এমনে "none"। এরপর spPrune() ডাকা হয়।
   spTripDrop(id) → {ok:true} বা {ok:false, why, msg}: অসমাপ্ত ট্রিপ ও তার পথ মুছে ফেলা (শুধু run/pause ট্রিপ; শেষ-হওয়া ট্রিপ মোছা ৭.১১.৫-এর কাজ)। তালিকা লেখা সফল হলে তবেই পথ মোছা হয়, তাই ব্যর্থ হলে কিছু হারায় না (why "save")। চলতি ট্রিপে "current"।
   ত্রুটি ছোড়ে না। */
var SP_RESTORE_TXT={
ask:"আগের একটি ট্রিপ শেষ হয়নি (অ্যাপ হঠাৎ বন্ধ হয়েছিল)। ট্রিপটি ফেরাবেন?",
busy:"একটি ট্রিপ আগে থেকেই চলছে বা শেষ হওয়ার অপেক্ষায়। আগে সেটি শেষ করুন।",
none:"অসমাপ্ত ট্রিপটি আর পাওয়া যাচ্ছে না।",
time:"ফোনের ঘড়ি ঠিক নেই (তারিখ-সময় ভুল)। ফোনের সেটিংয়ে ঘড়ি ঠিক করে আবার চেষ্টা করুন।",
long:"ট্রিপটি ৩০ দিনের বেশি পুরোনো, ফেরানো যাচ্ছে না। শেষ করে রাখুন বা বাদ দিন।",
empty:"ট্রিপটির পথে কোনো বিন্দু জমা হয়নি, তাই রাখার মতো কিছু নেই। বাদ দিন।",
current:"এটি এখন চলতি ট্রিপ, অসমাপ্ত নয়।",
save:"ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে)। পুরোনো কিছু ট্রিপ মুছে আবার চেষ্টা করুন, ট্রিপটি যেমন ছিল তেমনই আছে।",
flow:"ভেতরের ত্রুটি: কাজটি করা যায়নি। আবার চেষ্টা করুন।"};

function spUnfinished(now){
var out=[];
try{
var t=spTime(now===undefined?Date.now():now);
var cur=spTripRow?spTripRow.id:null,counts=spPtsCounts();
spLoad().forEach(function(r){
if((r.st==="run"||r.st==="pause")&&r.id!==cur)out.push({trip:r,pts:counts[r.id]||0,ageMs:t&&t>=r.u?t-r.u:0})});
out.sort(function(a,b){return b.trip.s-a.trip.s})}
catch(e){spErr("অসমাপ্ত ট্রিপ খোঁজা",e);return[]}
return out}

function spFindUnfinished(id){
var l=spLoad();
for(var i=0;i<l.length;i++)if(l[i].id===id)return (l[i].st==="run"||l[i].st==="pause")?l[i]:null;
return null}

function spTripRestore(opts){
var o=opts&&typeof opts==="object"?opts:{};
var f=o.flow,id=o.id;
if(!f||typeof f.can!=="function"||typeof f.restore!=="function")return spStartFail("flow",SP_RESTORE_TXT.flow);
try{
if(!f.can("start")||spTripRow)return spStartFail("busy",SP_RESTORE_TXT.busy);
var row=spFindUnfinished(id);
if(!row)return spStartFail("none",SP_RESTORE_TXT.none);
var t=spTime(o.now===undefined?Date.now():o.now);
if(!t||t<row.s)return spStartFail("time",SP_RESTORE_TXT.time);
if(t-row.s>SP_SPAN)return spStartFail("long",SP_RESTORE_TXT.long);
if(!f.restore("pause",row.s))return spStartFail("flow",SP_RESTORE_TXT.flow);
row.st="pause";row.u=t;
spRecReset();
spRec.buf=spPtsLoad(row.id);
spTripRow=row;
spTripCb={onPos:o.onPos,onErr:o.onErr,onWake:o.onWake,onBreak:o.onBreak,onBg:o.onBg};
var saved=spTripPersist(row);
return {ok:true,trip:spCleanTrip(row),pts:spRec.buf.length,saved:saved,msg:saved?"":SP_PAUSE_TXT.save}}
catch(e){spErr("ট্রিপ ফেরানো",e);return spStartFail("flow",SP_RESTORE_TXT.flow)}}

function spTripSettle(id,now){
try{
if(spTripRow&&spTripRow.id===id)return spStartFail("current",SP_RESTORE_TXT.current);
var row=spFindUnfinished(id);
if(!row)return spStartFail("none",SP_RESTORE_TXT.none);
var pts=spPtsLoad(id);
if(!pts.length)return spStartFail("empty",SP_RESTORE_TXT.empty);
var t=spTime(now===undefined?Date.now():now);
if(!t)return spStartFail("time",SP_RESTORE_TXT.time);
var e=row.s+pts[pts.length-1][2]*1000;
e=Math.min(Math.max(e,row.s),row.s+SP_SPAN);
row.st="done";row.e=e;row.u=Math.max(t,row.u);
var c=spCleanTrip(row);
if(!c||c.st!=="done")return spStartFail("flow",SP_RESTORE_TXT.flow);
var saved=spTripPersist(c);
if(!saved)return spStartFail("save",SP_RESTORE_TXT.save);
spPrune();
return {ok:true,trip:spCleanTrip(c),saved:true}}
catch(e){spErr("অসমাপ্ত ট্রিপ শেষ করা",e);return spStartFail("flow",SP_RESTORE_TXT.flow)}}

function spTripDrop(id){
try{
if(spTripRow&&spTripRow.id===id)return spStartFail("current",SP_RESTORE_TXT.current);
if(!spFindUnfinished(id))return spStartFail("none",SP_RESTORE_TXT.none);
var rest=spLoad().filter(function(r){return r.id!==id});
if(!spSave(rest))return spStartFail("save",SP_RESTORE_TXT.save);
spPtsDel(id);
return {ok:true}}
catch(e){spErr("অসমাপ্ত ট্রিপ বাদ",e);return spStartFail("flow",SP_RESTORE_TXT.flow)}}

/* ───── ধাপ ৭.৬.৭: ব্যাকগ্রাউন্ডে গেলে সতর্কতা ─────
   ওয়েব অ্যাপে স্ক্রিন বন্ধ বা অন্য অ্যাপে গেলে ব্রাউজার জিপিএস থামিয়ে দিতে পারে (এটাই এই পদ্ধতির সবচেয়ে বড় সীমা)। তাই ট্রিপ চলার সময় পাতা লুকালে ও ফিরলে এখানে দেখা হয়, আর ফিরলে ব্যবহারকারীকে জানানো হয় যে মাঝের সময়ের রেকর্ড অসম্পূর্ণ হতে পারে। পাতা লুকানোর মুহূর্তে সেভ ৭.৬.৫ আগেই করে রাখে।
   spBgVis(hidden, now) → ঘটনা বস্তু বা null। ৭.৬.৫-এর visibilitychange শ্রোতা ডাকে, হাতে ডাকার দরকার নেই (পরীক্ষার জন্য খোলা)। hidden true = পাতা লুকাল, false = ফিরল। now (ms) না দিলে Date.now()। ট্রিপ চলছে না (বিরতি, শেষ, শুরু হয়নি) হলে কিছু করে না, null।
   ঘটনা আসে শুরুর (৭.৬.২) বা ফেরানোর (৭.৬.৬) onBg(e) কলব্যাকে (আবার শুরুতে না দিলে আগেরটাই থাকে; কলব্যাকের ত্রুটি logErr-এ):
     {type:"hide", t}   পাতা লুকাল। পর্দায় এখন কিছু দেখানোর নেই (ব্যবহারকারী পর্দায় নেই), ডাকনেওয়ালা চাইলে শুধু নিজের হিসাব সেরে রাখবে।
     {type:"back", t, from, away, warn, msg, wake, gps}   ফিরল। from = লুকানোর সময়, away = কতক্ষণ বাইরে (ms), warn = away ≥ SP_BG_MIN (৫ সেকেন্ড) কি না, msg = দেখানোর বাংলা বার্তা (warn না হলে ""), wake = স্ক্রিন জাগানোর অবস্থা (শুরুর wake-এর মতো: "off"/"nosupport"/"pending"/"on"), gps = জিপিএস নজর ঠিকঠাক চালু কি না।
   ফিরলে যা করা হয়:
     ১ স্ক্রিন জাগানো আবার চাওয়া (সেটিংয়ে চালু, সমর্থন আছে, আর ব্রাউজার কেড়ে নিয়ে থাকলে): পাতা লুকালে ব্রাউজার নিজেই Wake Lock ছেড়ে দেয়, এটা না করলে ফেরার পর স্ক্রিন আবার ঘুমিয়ে যেত।
     ২ বাইরে SP_BG_MIN বা বেশি থাকলে: জিপিএস নজর বন্ধ করে নতুন করে চালু (ব্রাউজার চুপচাপ নজর মেরে দিলে এতে ফেরে), ফাঁকের সময় [লুকানো, ফেরা] spTripGaps()-এ জমা। ৭.৬.৮ ওটা দিয়ে পথে ফাঁক চিহ্নিত করবে ও ফিল্টারের স্মৃতি মুছবে। নজর নতুন করে চালু না হলে gps false ও msg-এ সেটির কথা: ট্রিপ চলতি অবস্থায় আছে, তবে ব্যবহারকারী বিরতি ও আবার শুরু চেপে ঠিক করতে পারেন (৭.৬.৩)।
     ৩ ৫ সেকেন্ডের কম বাইরে থাকলে (নোটিফিকেশন নামানো, ছোট অ্যাপ বদল) কোনো সতর্কতা বা নজর পুনঃচালু নেই, শুধু (১)।
   spTripGaps() → [[from, to], ...] ফাঁকের নতুন কপি (পরম ms), সর্বোচ্চ SP_BG_GAPS_MAX (১০০) টি, পুরোনো আগে, বেশি হলে সবচেয়ে পুরোনোটি বাদ। বিরতি ও আবার শুরুর ফাঁক এখানে ধরা হয় না (সেটা ইচ্ছাকৃত, ৭.৬.৩)। ট্রিপ শেষ বা spTripClear-এ খালি।
   spBgHint() → ট্রিপ চলছে অথচ স্ক্রিন জাগানো নেই হলে SP_BG_TXT.hint ("স্ক্রিন জাগিয়ে রাখুন..."), নইলে "": চলার সময় পর্দায় স্থায়ী ছোট সতর্কতার জন্য (৭.৯-এ)।
   ফাঁক পথে বসানো ও ফিল্টারের স্মৃতি মোছা ৭.৬.৮-এ (spTripGapAdd, onBreak("gap")), এই ধাপ করে না: সতর্কতার চেহারা (৭.৯)। ত্রুটি ছোড়ে না। */
var SP_BG_MIN=5000,SP_BG_GAPS_MAX=100;
var SP_BG_TXT={
hint:"স্ক্রিন জাগিয়ে রাখুন। অ্যাপ থেকে বেরোলে বা স্ক্রিন বন্ধ হলে রেকর্ড থেমে থাকতে পারে।",
back:"অ্যাপ কিছুক্ষণ বাইরে ছিল, এই সময়ে রেকর্ড থেমে থাকতে পারে। ট্রিপ চলার সময় স্ক্রিন জাগিয়ে রাখুন।",
gps:"অ্যাপ কিছুক্ষণ বাইরে ছিল, আর জিপিএস আবার চালু করা যায়নি। ফোনের লোকেশন চালু আছে কি না দেখুন, তারপর বিরতি দিয়ে আবার শুরু করুন।"};

function spTripRunning(){return !!spTripRow&&spRec.timer!==null}

function spBgVis(hidden,now){
try{
if(!spTripRunning()){spRec.hid=null;return null}
var t=spTime(now===undefined?Date.now():now);
if(!t)return null;
var cb=spTripCb||{};
if(hidden){
if(spRec.hid===null)spRec.hid=t;
var h={type:"hide",t:t};
spSafeCb(cb.onBg,h,"ব্যাকগ্রাউন্ড কলব্যাক");
return h}
if(spRec.hid===null)return null;
var from=spRec.hid;spRec.hid=null;
if(t<from)return null;
var away=t-from,far=away>=SP_BG_MIN;
var wake="off";
if(spCfgLoad().wl){
if(!spHasWakeLock())wake="nosupport";
else if(spWakeOn())wake="on";
else{spWakeAcquire(cb.onWake);wake="pending"}}
var gps=true;
if(far){
spRec.gaps.push([from,t]);
if(spRec.gaps.length>SP_BG_GAPS_MAX)spRec.gaps.shift();
if(spGpsOn()){spGpsStop();gps=!!spGpsStart(cb.onPos,cb.onErr)}
spTripGapAdd(from,t);
spSafeCb(cb.onBreak,"gap","ফাঁকের কলব্যাক")}
var e={type:"back",t:t,from:from,away:away,warn:far,msg:far?(gps?SP_BG_TXT.back:SP_BG_TXT.gps):"",wake:wake,gps:gps};
spSafeCb(cb.onBg,e,"ব্যাকগ্রাউন্ড কলব্যাক");
return e}
catch(x){spErr("ব্যাকগ্রাউন্ড যাচাই",x);return null}}

function spTripGaps(){return spRec.gaps.map(function(g){return [g[0],g[1]]})}

function spBgHint(){return spTripRunning()&&!spWakeOn()?SP_BG_TXT.hint:""}

/* ───── ধাপ ৭.৬.৮: পথের ফাঁক চিহ্নিত করা ─────
   যে সময়ে রেকর্ড ছিল না, সেই সময়ের আগের শেষ বিন্দু আর পরের প্রথম বিন্দুর মাঝে সোজা রেখা টানলে পথ বেঁকে যায়, আর সেই দূরত্ব ও গতি ভুল ধরা হয়। তাই ফাঁক চিহ্নিত রাখা হয়, আর ফাঁক শুরু হওয়ার সময় ফিল্টারের স্মৃতি মুছতে ডাকনেওয়ালাকে বলা হয়।
   ফাঁক তিন কারণে হয়, তিনটিই এখানে ধরা হয়:
     ১ বিরতি → আবার শুরু (৭.৬.৩): ফাঁক = [বিরতির সময়, আবার শুরুর সময়]। spTripResume নিজে বসায়, ডাকনেওয়ালার কিছু করার নেই। বিরতি ইচ্ছাকৃত, তবু মাঝের পথ অজানা, তাই রেখা ভাঙে।
     ২ ব্যাকগ্রাউন্ডে ৫ সেকেন্ড বা বেশি (৭.৬.৭): ফাঁক = [লুকানোর সময়, ফেরার সময়]। spBgVis নিজে বসায় আর onBreak("gap") ডাকে।
     ৩ অ্যাপ বন্ধ হয়ে ফেরানো ট্রিপ (৭.৬.৬): আবার শুরুর সময় ফাঁক = [শেষ সংরক্ষিত বিন্দুর সময়, আবার শুরুর সময়], বিন্দু একটিও না থাকলে ট্রিপের শুরু থেকে। ফেরানো ট্রিপ বিরতি অবস্থায় ওঠে (pause-এর সময় জানা থাকে না), তাই (১)-এর পথেই আসে।
   ২ সেকেন্ডের (SP_GAP_MIN) কম ফাঁক ধরা হয় না (সোজা রেখায় ক্ষতি নেই)। ফাঁক ট্রিপের রো-র gp ঘরে (৭.১.১), ফোনে সেভ ৭.৬.৫-এর নিয়মে: ব্যাকগ্রাউন্ডের ফাঁক বসার সঙ্গে সঙ্গে সেভ, আবার শুরুর ফাঁক সেই লেখার সঙ্গেই।
   onBreak কলব্যাকের তৃতীয় ধরন: onBreak("gap") (আগের "pause"/"resume"-র পাশে, ৭.৬.২): ব্যাকগ্রাউন্ড থেকে ফিরে ডাকা হয়। মালিক সেখানে একই কাজ করবে: ফিল্টারের স্মৃতি (gate, স্পাইক-ছাঁকনি, মসৃণকারী, শেষ বিন্দু) মুছবে, যাতে ফাঁকের আগের শেষ বিন্দু থেকে পরের প্রথম বিন্দু পর্যন্ত দূরত্ব না যোগ হয়। (ফাঁকের পর প্রথম বিন্দু ঢোকে কোনো দূরত্ব ছাড়াই, কারণ আগের বিন্দু নেই।)
   spTripGapAdd(fromMs, toMs) → true/false: হাতে ফাঁক বসানো (ট্রিপ থাকতে হবে; এখনই সেভ)। ২ সেকেন্ডের কম, অবৈধ বা উল্টো সময়ে false। spBgVis ও spTripResume ভেতরে এটাই (বা সেভ ছাড়া রূপ spGapMem) ব্যবহার করে।
   spSplitPts(pts, gp) → [[বিন্দু...], ...]: পথকে ফাঁকে ভেঙে নিরবচ্ছিন্ন টুকরো করে (৭.১০-এ রেখা আঁকা ও দূরত্ব নতুন করে হিসাবে এটাই কাজে লাগবে)। দুই পরপর বিন্দু a, b-র মাঝে কোনো ফাঁক [g1, g2] পড়লে (g1 < b.t আর g2 > a.t) সেখানে ভাঙে। gp না থাকলে একটিই টুকরো। pts খালি বা ভুল হলে []। ইনপুট বদলায় না। ত্রুটি ছোড়ে না। */
function spGapMem(fromMs,toMs){
try{
if(!spTripRow)return false;
var a0=+fromMs,b0=+toMs;
if(!isFinite(a0)||!isFinite(b0)||!(b0-a0>=SP_GAP_MIN))return false;
var s0=spTripRow.s;
var a=Math.max(0,Math.floor((a0-s0)/1000)),b=Math.ceil((b0-s0)/1000);
var gp=(spTripRow.gp||[]).map(function(g){return [g[0],g[1]]});
gp.push([a,b]);
gp.sort(function(x,y){return x[0]-y[0]});
var row=spCleanTrip(Object.assign({},spTripRow,{gp:gp}));
if(!row||!row.gp)return false;
spTripRow=row;spRec.dirty=true;
return true}
catch(e){spErr("ফাঁক বসানো",e);return false}}

function spTripGapAdd(fromMs,toMs){
if(!spGapMem(fromMs,toMs))return false;
spTripSaveNow();
return true}

function spSplitPts(pts,gp){
var out=[];
try{
if(!Array.isArray(pts)||!pts.length)return out;
var gs=spCleanGaps(gp)||[],cur=[pts[0]];
for(var i=1;i<pts.length;i++){
var a=pts[i-1],b=pts[i],cut=false;
for(var k=0;k<gs.length;k++){if(gs[k][0]<b[2]&&gs[k][1]>a[2]){cut=true;break}}
if(cut){out.push(cur);cur=[b]}else cur.push(b)}
out.push(cur)}
catch(e){spErr("পথ ভাঙা",e);return[]}
return out}

