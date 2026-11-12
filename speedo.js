/* আমার কাজ · speedo.js — জিপিএস স্পিডোমিটার
   ধাপ ৭.১.১: একটি ট্রিপের গঠন (একটি ট্রিপ = একটি রো)। ধাপ ৭.১.২: পথের একটি বিন্দুর গঠন। ধাপ ৭.১.৩: সীমা।
   নির্ভর করে: daysync.js (dsKeyOk, dsLs)। তাই index.html-এ এই ফাইল daysync.js-এর পরে বসবে (৭.১৩-এ)। ফাইলটি এখনো কোথাও জোড়া হয়নি। */

/* ───── ধাপ ৭.১.১: ট্রিপের গঠন ─────
   ফোনের localStorage-এর চাবি amarKajTrips: {"t":[ট্রিপ, ট্রিপ, ...]} (শুরুর ক্রমে, নতুন ট্রিপ শেষে)।
   ট্রিপ = একটি বস্তু, পুরোটা একটি রো, যাতে পরে একটি ট্রিপ সার্ভারে একটি রো হয়ে যেতে পারে (৭.১১.১০):
     id  "tp_" দিয়ে শুরু, একবার বানালে আর বদলায় না, সর্বোচ্চ ২৪ অক্ষর                          [আবশ্যক]
     s   শুরুর সময় (মিলিসেকেন্ড, Date.now())                                                       [আবশ্যক]
     st  অবস্থা: "run" = চলছে, "pause" = বিরতি, "done" = শেষ। ভুল বা না থাকলে: e থাকলে "done", নইলে "pause"
         (অ্যাপ হঠাৎ বন্ধ হলে চলতি ট্রিপ "run" বা "pause" হয়ে থাকে; পরের বার ফেরানোর প্রস্তাব আসবে, ৭.৬.৬)
     e   শেষের সময়, শুধু st="done" হলে থাকে (s-এর আগে বা s-এর ৩০ দিনের বেশি পরে হবে না)
     m   প্রধান মোড, SP_MODES-এর একটি: walk হাঁটা · run দৌড় · cycle সাইকেল · moto মোটরসাইকেল · bus বাস · car গাড়ি · train ট্রেন · boat লঞ্চ। না থাকলে বা ভুল হলে নেই (মানে "ঠিক হয়নি")
     g   মোডের অংশ (ট্রিপের মাঝে মোড বদলালে, ৭.৭.৪): [[সময়, "মোড"], ...], সময় বাড়ন্ত ক্রমে, ট্রিপের শুরুর আগে নয়, সর্বোচ্চ SP_SEG_MAX টি। হেঁটে বাসে উঠলে দুটি অংশ। না থাকলে পুরো ট্রিপ একই মোড (m)
     d   মোট দূরত্ব, মিটারে (০..SP_DIST_MAX, ১ মিটারে গোল)। ০ হলে থাকে না
     mv  চলার সময়, সেকেন্ডে (পূর্ণসংখ্যা)       pz  থামার সময়, সেকেন্ডে (পূর্ণসংখ্যা)। ০ হলে থাকে না
     x   সর্বোচ্চ গতি, মি/সে-তে (০.০১ পর্যন্ত, ০..SP_VMAX)। ০ হলে থাকে না
     n   ট্রিপের নাম (ঐচ্ছিক, সর্বোচ্চ SP_NAME অক্ষর)      c   ছোট নোট (ঐচ্ছিক, সর্বোচ্চ SP_NOTE অক্ষর)
     u   শেষ বদলানোর সময় (মিলিসেকেন্ড)। না থাকলে ১ (মানে "পুরোনো")। সিঙ্কের সময় দুই ডিভাইসে কোনটি নতুন তা বোঝার জন্য।
   গড় গতি রাখা হয় না: d÷mv (চলার সময় ধরে) আর d÷(mv+pz) (মোট সময় ধরে) থেকে যেকোনো সময় বের হয় (৭.৪.৮), রাখলে দূরত্ব বা সময় ঠিক করার পর গড় বেমিল হয়ে যেত।
   পথের বিন্দু এই রো-তে নেই: বিন্দু অনেক, তাই আলাদা জায়গায় থাকবে (৭.১.২, ৭.১.৩), ট্রিপের id দিয়ে মেলানো হবে। এতে ইতিহাসের তালিকা ও সারসংক্ষেপ হালকা থাকে।
   একটি তথ্যও অবৈধ হলে শুধু সেই ঘরটি বাদ যায়, ট্রিপ বাদ যায় না। ট্রিপ বাদ যায় কেবল id বা s ভুল হলে, আগের কোনো ট্রিপের একই id হলে, অথবা SP_MAX-এর বেশি হলে।
   সতর্কতা: নিজের ইচ্ছায় ফাইল সম্পাদনা করলে "t"-র বাইরের কিছু রাখা হবে না, পরের সংরক্ষণে মুছে যাবে। */
var SP_LS="amarKajTrips",SP_MAX=2000,SP_NAME=60,SP_NOTE=300,SP_SEG_MAX=50,SP_DIST_MAX=20000000,SP_VMAX=120,SP_SPAN=30*86400000,SP_T_MIN=946684800000;
var SP_MODES=["walk","run","cycle","moto","bus","car","train","boat"];
var SP_STATES=["run","pause","done"];

/* ছোট যাচাই-সহায়ক */
function spStr(v,max){
if(typeof v!=="string")return "";
v=v.replace(/[\u0000-\u001f\u007f]+/g," ").replace(/\s+/g," ").trim();
return v.length>max?v.slice(0,max).trim():v}
/* সংখ্যা: বৈধ হলে min..max-এর মধ্যে, dec দশমিক ঘরে গোল করে; নইলে 0 */
function spNum(v,max,dec){
v=+v;if(!isFinite(v)||v<=0)return 0;
if(v>max)v=max;
var k=Math.pow(10,dec||0);return Math.round(v*k)/k}
function spTime(v){v=Math.floor(+v);return isFinite(v)&&v>=SP_T_MIN&&v<=8640000000000000?v:0}
function spIdOk(id){return typeof id==="string"&&id.indexOf("tp_")===0&&id.length>3&&dsKeyOk(id)}
function spModeOk(m){return SP_MODES.indexOf(m)>=0}
function spStateOk(s){return SP_STATES.indexOf(s)>=0}
/* নতুন ট্রিপের id (৭.৬.২-এ শুরুর সময় ডাকা হবে)। "tp_" + সময় + এলোমেলো অক্ষর, ২৪ অক্ষরের মধ্যে */
function spNewId(){return "tp_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}

/* মোডের অংশের তালিকা বৈধ করা: [[সময়, মোড], ...]। খারাপ অংশ বাদ, বাড়ন্ত ক্রম না মানলে সেই অংশ বাদ, ট্রিপের শুরুর আগের অংশ বাদ। খালি হলে null */
function spCleanSeg(a,s){
if(!Array.isArray(a))return null;
var r=[],last=0;
for(var i=0;i<a.length&&r.length<SP_SEG_MAX;i++){
var x=a[i];if(!Array.isArray(x)||x.length<2)continue;
var t=spTime(x[0]);
if(!t||t<s||t<=last||!spModeOk(x[1]))continue;
last=t;r.push([t,x[1]])}
return r.length?r:null}

/* একটি ট্রিপকে বৈধ গঠনে আনা। ফেরত দেয় নতুন পরিষ্কার বস্তু (ইনপুট বদলায় না), id বা s ভুল হলে null। */
function spCleanTrip(o){
if(!o||typeof o!=="object"||Array.isArray(o))return null;
var s=spTime(o.s);
if(!s||!spIdOk(o.id))return null;
var t={id:o.id,s:s},v;
var e=spTime(o.e);
if(e&&(e<s||e-s>SP_SPAN))e=0;
t.st=spStateOk(o.st)?o.st:(e?"done":"pause");
/* শেষের সময় শুধু "শেষ" ট্রিপে; "শেষ" বলা অথচ বৈধ e নেই হলে অবস্থা "বিরতি" (ফেরানো যাবে) */
if(t.st==="done"){if(e)t.e=e;else t.st="pause"}
if(spModeOk(o.m))t.m=o.m;
if((v=spCleanSeg(o.g,s)))t.g=v;
if((v=spNum(o.d,SP_DIST_MAX,0)))t.d=v;
if((v=Math.floor(spNum(o.mv,SP_SPAN/1000,0))))t.mv=v;
if((v=Math.floor(spNum(o.pz,SP_SPAN/1000,0))))t.pz=v;
if((v=spNum(o.x,SP_VMAX,2)))t.x=v;
if((v=spStr(o.n,SP_NAME)))t.n=v;
if((v=spStr(o.c,SP_NOTE)))t.c=v;
v=Math.floor(+o.u);t.u=v>=1&&isFinite(v)?v:1;
return t}

/* ট্রিপের তালিকা (অ্যারে) থেকে বৈধ "t" অ্যারে: খারাপ ট্রিপ বাদ, একই id দ্বিতীয়বার এলে বাদ, SP_MAX-এর বেশি বাদ */
function spCleanList(a){
var r=[],seen={};
if(!Array.isArray(a))return r;
for(var i=0;i<a.length&&r.length<SP_MAX;i++){
var t=spCleanTrip(a[i]);
if(!t||seen[t.id])continue;
seen[t.id]=1;r.push(t)}
return r}

/* ───── ধাপ ৭.১.২: পথের বিন্দুর গঠন ─────
   একটি বিন্দু = ছোট অ্যারে [lat, lng, t, v]। ট্রিপের রো-তে নয়, আলাদা জায়গায় থাকবে (৭.১.৩-এ চাবি ও সীমা), ট্রিপের id দিয়ে মেলানো হবে।
     lat  অক্ষাংশ, -৯০..৯০, ৬ দশমিক ঘরে গোল (~০.১ মিটার)         [আবশ্যক]
     lng  দ্রাঘিমাংশ, -১৮০..১৮০, ৬ দশমিক ঘরে গোল                   [আবশ্যক]
     t    ট্রিপের শুরু (s) থেকে কত সেকেন্ড পরে, পূর্ণসংখ্যা, ০..SP_PT_T_MAX। পুরো সময় না রেখে দূরত্ব রাখায় প্রতি বিন্দুতে ~১০ অক্ষর বাঁচে [আবশ্যক]
     v    জিপিএসের নিজের গতি, মি/সে-তে, ১ দশমিক ঘরে (০.১ মি/সে = ০.৩৬ কিমি/ঘণ্টা)। জিপিএস গতি না দিলে (null) বা ০..SP_VMAX-এর বাইরে হলে ঘরটিই থাকে না, অ্যারে ৩ ঘরের হয়। ০ বৈধ (থেমে আছে)
   উদাহরণ: [23.810331,90.412521,3600,5.4]  অথবা গতি ছাড়া  [23.810331,90.412521,3600]
   যা বিন্দুতে রাখা হয় না: accuracy (খারাপ বিন্দু সংরক্ষণের আগেই ছাঁটা হয়, ৭.৫.১), দিক (দুই বিন্দু থেকে বের হয়, ৭.৪.২), মোড (ট্রিপের g থেকে, ৭.১.১)।
   বিন্দুর তালিকায় t কেবল বাড়বে। সমান বা কম হলে সেই বিন্দু বাদ (ইঞ্জিন আগেই ১ সেকেন্ডের কম ফাঁকের বিন্দু ফেলে, ৭.৩.৫)। ঠিক ০,০ বাদ (ফোন ভুল করে দেয়)।
   একটি বিন্দু অবৈধ হলে পুরো বিন্দুই বাদ (আংশিক বিন্দু দিয়ে রেখা আঁকা যায় না); ট্রিপ বা বাকি বিন্দু বাদ যায় না।
   আনুমানিক মাপ: ~৩০ বাইট/বিন্দু। প্রতি ২ সেকেন্ডে একটি ধরলে ১ ঘণ্টায় ~৫৪ কিলোবাইট (এ কারণেই ৭.১.৩-এ সীমা ও ৭.১১.৯-এ সংকোচন দরকার)। */
var SP_LL_DEC=6,SP_PT_T_MAX=SP_SPAN/1000;

/* অক্ষাংশ/দ্রাঘিমাংশ: সংখ্যা না হলে বা -max..max-এর বাইরে হলে null (সীমার বাইরেরটা ছোট করে আনা হয় না, ভুল জায়গা দেখানোর চেয়ে বাদ ভালো) */
function spCoord(v,max){
if(typeof v!=="number"||!isFinite(v)||v<-max||v>max)return null;
var k=Math.pow(10,SP_LL_DEC);return Math.round(v*k)/k||0}
/* বিন্দুর গতি: বৈধ হলে ১ দশমিক ঘরে গোল, নইলে null */
function spPtSpeed(v){
if(typeof v!=="number"||!isFinite(v)||v<0||v>SP_VMAX)return null;
return Math.round(v*10)/10}
/* সেকেন্ড (শুরু থেকে): পূর্ণসংখ্যায় গোল, বৈধ না হলে -1 */
function spPtT(v){
if(typeof v!=="number"||!isFinite(v))return -1;
v=Math.round(v)||0;return v>=0&&v<=SP_PT_T_MAX?v:-1}

/* একটি বিন্দুকে বৈধ গঠনে আনা (সংরক্ষণ থেকে পড়ার সময়ও ব্যবহার্য)। নতুন অ্যারে ফেরত দেয়, ইনপুট বদলায় না; অবৈধ হলে null */
function spCleanPt(a){
if(!Array.isArray(a)||a.length<3)return null;
var la=spCoord(a[0],90),lo=spCoord(a[1],180),t=spPtT(a[2]);
if(la===null||lo===null||t<0||(la===0&&lo===0))return null;
var v=spPtSpeed(a[3]);
return v===null?[la,lo,t]:[la,lo,t,v]}

/* জিপিএস থেকে আসা কাঁচা মান দিয়ে বিন্দু বানানো: ts = বিন্দুর সময় (ms, পরম), s = ট্রিপের শুরু (ms)। v = coords.speed (null হতে পারে)। অবৈধ হলে null */
function spPt(lat,lng,ts,v,s){
if(typeof ts!=="number"||typeof s!=="number"||!isFinite(ts)||!isFinite(s))return null;
return spCleanPt([lat,lng,(ts-s)/1000,v])}

/* বিন্দুর তালিকা বৈধ করা: খারাপ বিন্দু বাদ, t বাড়ন্ত না হলে সেই বিন্দু বাদ। সংখ্যার সীমা ৭.১.৩-এ */
function spCleanPts(a){
var r=[],last=-1;
if(!Array.isArray(a))return r;
for(var i=0;i<a.length;i++){
var p=spCleanPt(a[i]);
if(!p||p[2]<=last)continue;
last=p[2];r.push(p)}
return r}

/* ইঞ্জিনের জন্য বিন্দুকে পড়ার মতো বস্তুতে খোলা: {lat,lng,t (পরম ms), v (মি/সে বা null)}। s = ট্রিপের শুরু (ms) */
function spPtOut(p,s){
return {lat:p[0],lng:p[1],t:s+p[2]*1000,v:p.length>3?p[3]:null}}

/* ───── ধাপ ৭.১.৩: সীমা ─────
   ফোনের localStorage সীমিত (সাধারণত ~৫ MB, পুরো অ্যাপের সব চাবি মিলিয়ে), তাই তিনটি সীমা:
     SP_MAX (৭.১.১-এ ঠিক আছে)  ইতিহাসে সর্বোচ্চ ২০০০ ট্রিপ। সারসংক্ষেপের রো ~১৫০ বাইট, মোট ~৩০০ KB।
     SP_PTS_MAX = ৭২০০         এক ট্রিপে সর্বোচ্চ বিন্দু (প্রতি ২ সেকেন্ডে একটি ধরলে ~৪ ঘণ্টা, ~২১৬ KB)। বেশি হলে সমানভাবে পাতলা করা হয়, শুরু ও শেষের বিন্দু থাকে, পথের আকার প্রায় একই থাকে।
     SP_PTS_TOTAL = ৬০০০০      সব ট্রিপের বিন্দু মিলিয়ে সর্বোচ্চ (~১.৮ MB)। ছাড়ালে সবচেয়ে পুরোনো শেষ-হওয়া ট্রিপগুলোর পথ মোছা হয়; ট্রিপের সারসংক্ষেপ (দূরত্ব, সময়, গতি) থেকে যায়, শুধু পথের ছবি যায়। ৭.১১.৯-এ পুরোনো পথ সংকুচিত হলে আরও বেশি ট্রিপের পথ থাকবে।
   চলমান (run) বা বিরতির (pause) ট্রিপ কখনো বাদ বা মোছা হয় না। সংখ্যাগুলো বদলাতে হলে শুধু এই লাইনে বদলান।
   বিন্দু থাকবে ট্রিপ-পিছু আলাদা চাবিতে: "amarKajTp_" + ট্রিপের id, মান {"p":[বিন্দু, ...]}। এতে চলার সময় প্রতি কয়েক সেকেন্ডে (৭.৬.৫) শুধু চলতি ট্রিপের চাবি লেখা হয়, পুরো ইতিহাস নয়, আর একটি ট্রিপ মুছলে একটি চাবি মোছে।
   এই ধাপে শুধু হিসাবের ফাংশন; আসল পড়া-লেখা-মোছা ৭.১.৪-এ। */
var SP_PTS_MAX=7200,SP_PTS_TOTAL=60000,SP_PTS_LS="amarKajTp_";

/* ট্রিপের বিন্দুর চাবি। id ভুল হলে null */
function spPtsKey(id){return spIdOk(id)?SP_PTS_LS+id:null}

/* বিন্দুর (পরিষ্কার) তালিকা max-এর মধ্যে আনা: বেশি হলে সমান ব্যবধানে বেছে নেওয়া, প্রথম ও শেষ বিন্দু থাকে, t বাড়ন্ত থাকে। নতুন অ্যারে ফেরত দেয় */
function spLimitPts(a,max){
if(!Array.isArray(a))return [];
max=Math.floor(+max);if(!(max>=2))max=SP_PTS_MAX;
if(a.length<=max)return a.slice();
var r=[],n=a.length-1;
for(var i=0;i<max;i++)r.push(a[Math.round(i*n/(max-1))]);
return r}

/* ট্রিপের তালিকা (শুরুর ক্রমে, পুরোনো আগে) SP_MAX-এর মধ্যে আনা: বেশি হলে সবচেয়ে পুরোনো "শেষ" ট্রিপ বাদ। চলমান/বিরতির ট্রিপ বাদ যায় না।
   ফেরত: {keep:[নতুন তালিকা], gone:[বাদ পড়া ট্রিপের id]} (সংরক্ষণের স্তর gone-এর পথের চাবিও মুছবে) */
function spTrimTrips(list){
var gone=[],g={},need=Array.isArray(list)?list.length-SP_MAX:0;
if(!Array.isArray(list))return {keep:[],gone:gone};
for(var i=0;i<list.length&&need>0;i++){
if(list[i]&&list[i].st==="done"){gone.push(list[i].id);g[list[i].id]=1;need--}}
return {keep:list.filter(function(t){return !g[t&&t.id]}),gone:gone}}

/* সব ট্রিপের বিন্দু মিলিয়ে SP_PTS_TOTAL ছাড়ালে কোন ট্রিপগুলোর পথ মুছতে হবে। list = ট্রিপের তালিকা (পুরোনো আগে), counts = {id: সংরক্ষিত বিন্দুর সংখ্যা}।
   ফেরত: পথ মোছার id-র অ্যারে (পুরোনো "শেষ" ট্রিপ আগে)। ট্রিপ নিজে মোছা হয় না, শুধু পথ */
function spPtsOverBudget(list,counts){
var out=[],total=0,i,n;
if(!Array.isArray(list)||!counts||typeof counts!=="object")return out;
for(i=0;i<list.length;i++){n=list[i]&&counts[list[i].id];if(n>0)total+=n}
for(i=0;i<list.length&&total>SP_PTS_TOTAL;i++){
var t=list[i];n=t&&counts[t.id];
if(t&&t.st==="done"&&n>0){out.push(t.id);total-=n}}
return out}
