/* আমার কাজ · speedo.js — জিপিএস স্পিডোমিটার
   ধাপ ৭.১.১: একটি ট্রিপের গঠন (একটি ট্রিপ = একটি রো)। ধাপ ৭.১.২: পথের একটি বিন্দুর গঠন। ধাপ ৭.১.৩: সীমা। ধাপ ৭.১.৪: সংরক্ষণের ফাংশন। ধাপ ৭.১.৫: সেটিংয়ের গঠন। ধাপ ৭.২.১: জিপিএস আছে কি না। ধাপ ৭.২.২: নিরাপদ ঠিকানা (https) যাচাই ও বাংলায় কারণ। ধাপ ৭.২.৩: Wake Lock আছে কি না। ধাপ ৭.২.৪: অনুমতির অবস্থা পড়া। ধাপ ৭.২.৫: অনুমতির আগের ব্যাখ্যার কার্ড। ধাপ ৭.২.৬: অনুমতি বন্ধ থাকলে চালুর নির্দেশ। ধাপ ৭.৩.১: জিপিএস শুরু ও বন্ধ (watchPosition)। ধাপ ৭.৩.২: কাঁচা অবস্থান থেকে পরিষ্কার বস্তু। ধাপ ৭.৩.৩: ত্রুটির ধরন আলাদা করা। ধাপ ৭.৩.৪: সিগন্যালের মান। ধাপ ৭.৩.৫: খুব ঘন বিন্দু ফেলা। ধাপ ৭.৬.১: ট্রিপের অবস্থা (থামা → চলছে → বিরতি → শেষ)। ধাপ ৭.৬.২: ট্রিপ শুরু (জিপিএস চালু, স্ক্রিন জাগানো, ট্রিপের রো তৈরি)। ধাপ ৭.৬.৩: বিরতি ও আবার শুরু। ধাপ ৭.৬.৪: শেষ (দুই ধাপে নিশ্চিত, জিপিএস ও স্ক্রিন ছাড়া, ছাঁটাই)। ধাপ ৭.৬.৫: চলার সময় প্রতি কয়েক সেকেন্ডে সেভ। ধাপ ৭.৬.৬: অসমাপ্ত ট্রিপ ফেরানোর প্রস্তাব। ধাপ ৭.৬.৭: ব্যাকগ্রাউন্ডে গেলে সতর্কতা। ধাপ ৭.৬.৮: পথের ফাঁক চিহ্নিত করা। ধাপ ৭.৭.১: মোডের (বাহনের) তালিকা। ধাপ ৭.৭.২: প্রতিটি মোডের রং, আইকন ও সাধারণ গতিসীমা। ধাপ ৭.৭.৩: হাতে মোড বাছার সারি (এক চাপে বদল)। ধাপ ৭.৭.৪: ট্রিপের মাঝে মোড বদল, প্রতিটি অংশ আলাদা মনে রাখা। ধাপ ৭.৭.৫: মোডভেদে সর্বোচ্চ গতির যুক্তিসঙ্গত সীমা ও সন্দেহের পাহারা। ধাপ ৭.১১.১: ট্রিপ শেষের সারসংক্ষেপ পর্দা (spSummary)। ধাপ ৭.১১.২: ইতিহাসের তালিকা (spHistory)। ধাপ ৭.১১.৩: এক ট্রিপের বিস্তারিত (spDetail)। ধাপ ৭.১১.৪: ট্রিপের নাম বদল ও নোট লেখা (spTripEdit, বিস্তারিতের ফর্ম)। ধাপ ৭.১১.৫: ট্রিপ মোছা (spTripDelete, বিস্তারিতের নিশ্চিত করার বাক্স)। ধাপ ৭.১১.৬: মোড ধরে ছাঁকা (spHistory-র ছাঁকনির সারি)। ধাপ ৭.১১.৭: মোট পরিসংখ্যান (spStats, সপ্তাহ/মাস/বছরে কত কিমি, কোন বাহনে কত)। ধাপ ৭.১১.৮: ব্যক্তিগত রেকর্ড (spRecords, সর্বকালের সর্বোচ্চ গতি ও সবচেয়ে লম্বা ট্রিপ)। ধাপ ৭.১১.৯: পুরোনো ট্রিপের পথ সংকুচিত করা (spZipOld)। ধাপ ৭.১১.১০: সিঙ্কের সিদ্ধান্ত, শুধু সারসংক্ষেপ (spSyncRow, spSyncRows, spSyncMerge, spSyncApply)। ধাপ ৭.১২.১: গতিসীমা সতর্কতা (spLimWatch, spLimitFeed, spLimRow)।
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
     gp  পথের ফাঁক (৭.৬.৮): যে সময়ে রেকর্ড ছিল না (বিরতি, ব্যাকগ্রাউন্ড, অ্যাপ বন্ধ)। [[শুরু, শেষ], ...], দুটোই ট্রিপের শুরু (s) থেকে সেকেন্ডে (পথের বিন্দুর t-র মতো), পূর্ণসংখ্যা, শুরু < শেষ, বাড়ন্ত ক্রমে, মিলে গেলে জোড়া, সর্বোচ্চ SP_GAP_MAX টি। এর মধ্যে পড়া দুই বিন্দুর মাঝে সোজা রেখা টানা বা দূরত্ব ধরা চলবে না। না থাকলে ফাঁক নেই
   n   ট্রিপের নাম (ঐচ্ছিক, সর্বোচ্চ SP_NAME অক্ষর)      c   ছোট নোট (ঐচ্ছিক, সর্বোচ্চ SP_NOTE অক্ষর)
     u   শেষ বদলানোর সময় (মিলিসেকেন্ড)। না থাকলে ১ (মানে "পুরোনো")। সিঙ্কের সময় দুই ডিভাইসে কোনটি নতুন তা বোঝার জন্য।
   গড় গতি রাখা হয় না: d÷mv (চলার সময় ধরে) আর d÷(mv+pz) (মোট সময় ধরে) থেকে যেকোনো সময় বের হয় (৭.৪.৮), রাখলে দূরত্ব বা সময় ঠিক করার পর গড় বেমিল হয়ে যেত।
   পথের বিন্দু এই রো-তে নেই: বিন্দু অনেক, তাই আলাদা জায়গায় থাকবে (৭.১.২, ৭.১.৩), ট্রিপের id দিয়ে মেলানো হবে। এতে ইতিহাসের তালিকা ও সারসংক্ষেপ হালকা থাকে।
   একটি তথ্যও অবৈধ হলে শুধু সেই ঘরটি বাদ যায়, ট্রিপ বাদ যায় না। ট্রিপ বাদ যায় কেবল id বা s ভুল হলে, অথবা আগের কোনো ট্রিপের একই id হলে। SP_MAX-এর বেশি হলে সবচেয়ে পুরোনো শেষ-হওয়া ট্রিপ যায় (spFit, ৭.১.৪)।
   সতর্কতা: নিজের ইচ্ছায় ফাইল সম্পাদনা করলে "t"-র বাইরের কিছু রাখা হবে না, পরের সংরক্ষণে মুছে যাবে। */
var SP_GAP_MAX=100,SP_GAP_MIN=2000;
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

/* ফাঁকের তালিকা বৈধ করা: [[শুরু, শেষ], ...] (ট্রিপের শুরু থেকে সেকেন্ড)। দশমিক হলে শুরু নিচে ও শেষ উপরে গোল (ফাঁক কখনো ছোট হয় না), খারাপ বা শুরু ≥ শেষ বা ০-র নিচে বা ৩০ দিনের বেশি হলে বাদ, আগের ফাঁকের শুরুর আগে এলে বাদ, আগেরটির সঙ্গে মিললে জোড়া, SP_GAP_MAX-এর বেশি হলে পুরোনো বাদ। খালি হলে null */
function spCleanGaps(a){
if(!Array.isArray(a))return null;
var r=[],max=SP_SPAN/1000;
for(var i=0;i<a.length;i++){
var x=a[i];if(!Array.isArray(x)||x.length<2)continue;
var lo=Math.floor(+x[0]),hi=Math.ceil(+x[1]);
if(!isFinite(lo)||!isFinite(hi)||lo<0||hi>max||hi<=lo)continue;
var pv=r.length?r[r.length-1]:null;
if(pv){if(lo<pv[0])continue;if(lo<=pv[1]){if(hi>pv[1])pv[1]=hi;continue}}
r.push([lo,hi])}
if(r.length>SP_GAP_MAX)r=r.slice(r.length-SP_GAP_MAX);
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
if((v=spCleanGaps(o.gp)))t.gp=v;
if((v=spNum(o.d,SP_DIST_MAX,0)))t.d=v;
if((v=Math.floor(spNum(o.mv,SP_SPAN/1000,0))))t.mv=v;
if((v=Math.floor(spNum(o.pz,SP_SPAN/1000,0))))t.pz=v;
if((v=spNum(o.x,SP_VMAX,2)))t.x=v;
if((v=spStr(o.n,SP_NAME)))t.n=v;
if((v=spStr(o.c,SP_NOTE)))t.c=v;
v=Math.floor(+o.u);t.u=v>=1&&isFinite(v)?v:1;
return t}

/* ট্রিপের তালিকা (অ্যারে) থেকে বৈধ "t" অ্যারে: খারাপ ট্রিপ বাদ, একই id দ্বিতীয়বার এলে বাদ। সংখ্যার সীমা এখানে নয়: সীমা ছাড়ালে কোনটি বাদ যাবে তা spFit ঠিক করে (৭.১.৪), যাতে নতুন ট্রিপ কখনো ভুলে বাদ না পড়ে */
function spCleanList(a){
var r=[],seen={};
if(!Array.isArray(a))return r;
for(var i=0;i<a.length;i++){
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

/* ───── ধাপ ৭.১.৪: সংরক্ষণ ─────
   আগের ফাইলগুলোর (khatm.js, nafl.js) নিয়মেই: পড়ার ফাংশন কখনো ত্রুটি ছোড়ে না আর কিছু লেখে না (লিখলে সিঙ্ক ধরে নেয়), লেখার আগে সবসময় যাচাই, লেখার ফাংশন সফল হলে true নইলে false (ভরা জায়গা বা বন্ধ স্টোরেজ ধরে), ত্রুটি logErr-এ।
   ট্রিপের তালিকা   spLoad() → [ট্রিপ...]          spSave(তালিকা) → true/false
   এক ট্রিপের পথ     spPtsLoad(id) → [বিন্দু...]    spPtsSave(id, বিন্দু) → true/false      spPtsDel(id)
   ছাঁটাই            spPrune() → পথ মোছা id-র তালিকা। এতিম পথ (ট্রিপ নেই) ও মোট সীমা ছাড়ানো পুরোনো পথ মোছে। ট্রিপ শেষ হলে (৭.৬.৪) আর অ্যাপ চালুর সময় (৭.১৩) ডাকবেন।
   spSave সীমা ছাড়ালে পুরোনো ট্রিপ বাদ দেয় আর তাদের পথের চাবিও মোছে। তালিকা লেখা সফল হওয়ার পরেই পথ মোছা হয়, তাই লেখা ব্যর্থ হলে কিছু হারায় না।
   spPrune: ট্রিপের তালিকা খালি এলে এতিম মোছে না (পড়ায় ভুল হলে সব পথ মুছে যেত), শুধু মোট সীমা দেখে। */

/* সীমা মানা: spTrimTrips (পুরোনো শেষ-হওয়া ট্রিপ আগে বাদ)। তবু বেশি থাকলে (অসম্ভব, হাতে ফাইল বদলালে) একদম পুরোনোগুলো বাদ। ফেরত {keep, gone} */
function spFit(list){
var tr=spTrimTrips(list);
if(tr.keep.length>SP_MAX){
var cut=tr.keep.length-SP_MAX;
tr.gone=tr.gone.concat(tr.keep.slice(0,cut).map(function(t){return t.id}));
tr.keep=tr.keep.slice(cut)}
return tr}

function spErr(w,e){if(typeof logErr==="function")logErr(w,e)}

/* ট্রিপের তালিকা পড়া: যাচাই করা, সীমার মধ্যে। ভুল বা খালি হলে [] */
function spLoad(){
try{return spFit(spCleanList(dsLs(SP_LS).t)).keep}
catch(e){spErr("ট্রিপের তালিকা পড়া",e);return[]}}

/* ট্রিপের তালিকা লেখা: যাচাই + সীমা মেনে। সফল হলে true */
function spSave(list){
try{
var tr=spFit(spCleanList(list));
localStorage.setItem(SP_LS,JSON.stringify({t:tr.keep}));
tr.gone.forEach(spPtsDel);
return true}
catch(e){spErr("ট্রিপের তালিকা সংরক্ষণ",e);return false}}

/* এক ট্রিপের পথ পড়া: যাচাই করা, সীমার মধ্যে। id ভুল, না থাকা বা ভুল ডেটা হলে [] */
function spPtsLoad(id){
var k=spPtsKey(id);if(!k)return[];
try{return spLimitPts(spCleanPts(dsLs(k).p))}
catch(e){spErr("ট্রিপের পথ পড়া",e);return[]}}

/* এক ট্রিপের পথ লেখা: যাচাই + SP_PTS_MAX-এ পাতলা করে। খালি হলে চাবিটাই মোছে। সফল হলে true */
function spPtsSave(id,pts){
var k=spPtsKey(id);if(!k)return false;
try{
var a=spLimitPts(spCleanPts(pts));
if(!a.length)localStorage.removeItem(k);
else localStorage.setItem(k,JSON.stringify({p:a}));
return true}
catch(e){spErr("ট্রিপের পথ সংরক্ষণ",e);return false}}

/* এক ট্রিপের পথ মোছা (ট্রিপের সারসংক্ষেপ থাকে)। id ভুল হলে কিছু করে না */
function spPtsDel(id){
var k=spPtsKey(id);if(!k)return;
try{localStorage.removeItem(k)}catch(e){spErr("ট্রিপের পথ মোছা",e)}}

/* ফোনে কোন ট্রিপের কতগুলো বিন্দু জমা: {id: সংখ্যা}। পুরো পথ যাচাই না করে অ্যারের দৈর্ঘ্য (আনুমানিক, বাজেটের হিসাবের জন্য যথেষ্ট) */
function spPtsCounts(){
var c={};
try{
var ks=[],i,k;
for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k.indexOf(SP_PTS_LS)===0)ks.push(k)}
ks.forEach(function(k){var p=dsLs(k).p;c[k.slice(SP_PTS_LS.length)]=Array.isArray(p)?p.length:0})}
catch(e){spErr("পথের গণনা",e)}
return c}

/* ছাঁটাই: এতিম পথ আর মোট-সীমা ছাড়ানো পুরোনো পথ মোছা। ফেরত: মোছা পথের id-র অ্যারে */
function spPrune(){
var gone=[];
try{
var list=spLoad(),counts=spPtsCounts(),ids={};
list.forEach(function(t){ids[t.id]=1});
if(list.length)Object.keys(counts).forEach(function(id){
if(!ids[id]){spPtsDel(id);gone.push(id);delete counts[id]}});
spPtsOverBudget(list,counts).forEach(function(id){spPtsDel(id);gone.push(id)})}
catch(e){spErr("পথ ছাঁটাই",e)}
return gone}

/* ───── ধাপ ৭.১.৫: সেটিংয়ের গঠন ─────
   ফোনের localStorage-এর চাবি amarKajSpeedo, পুরোটা একটি ঘর (ট্রিপের তালিকার মতো আলাদা চাবি, ইতিহাসের সঙ্গে মেশে না):
     {"un":"kmh", "lim":0, "wl":true, "au":true, "rm":false, "ex":false, "u":১}
     un   গতির একক: "kmh" = কিমি/ঘণ্টা, "mph" = মাইল/ঘণ্টা। শুরুর মান "kmh"। ভুল হলে "kmh"
     lim  গতিসীমার সতর্কতা, সবসময় কিমি/ঘণ্টায় রাখা (একক বদলালে সংখ্যা না নড়ে, দেখানোর সময় বদলানো হয়)। ০ = বন্ধ (শুরুর মান)। চালু হলে SP_LIM_MIN..SP_LIM_MAX পূর্ণসংখ্যা, এর বাইরে বা ভুল হলে ০ (বন্ধ)
     wl   ট্রিপ চলার সময় স্ক্রিন জাগিয়ে রাখা (Wake Lock)। শুরুর মান true, কারণ বন্ধ থাকলে ব্রাউজার জিপিএস থামিয়ে দেয়। true/false ছাড়া কিছু হলে true
     au   মোড স্বয়ংক্রিয়ভাবে চেনা (৭.৮)। শুরুর মান true। true/false ছাড়া কিছু হলে true
     rm   স্পিডোমিটারে নড়াচড়া সবসময় কম রাখা (৭.৯.১২)। শুরুর মান false = ডিভাইস ও অ্যাপের অ্যানিমেশন সেটিং যেমন আছে তেমন মানা। true হলে সেগুলো যা-ই হোক কাঁটা লাফিয়ে বসে, স্পন্দন-ঝলক-ঘোরা-কম্পন বন্ধ। true/false ছাড়া কিছু হলে false
     ex   অনুমতির আগের ব্যাখ্যার কার্ড (৭.২.৫) একবার দেখে "বুঝেছি" চাপা হয়েছে কি না। শুরুর মান false। true হলে অনুমতির অবস্থা "জানা যাচ্ছে না" থাকলেও কার্ড আর দেখানো হয় না
     u    শেষ বদলানোর সময় (ms)। না থাকলে ১ (মানে "পুরোনো")। সেটিং সিঙ্ক হয় না (৭.১১.১০ ঠিক করেছে, প্রতিটি ফোনের নিজস্ব); ঘরটি পরে সিদ্ধান্ত বদলালে কোন ডিভাইসের সেটিং নতুন তা বোঝার জন্য
   ঘরে সবসময় সব চাবি থাকে (শুরুর মান সহ), অচেনা চাবি বাদ। এতে পরে নতুন সেটিং যোগ করলেও পুরোনো ডেটা ঠিকঠাক পড়া যায়। */
var SP_CFG_LS="amarKajSpeedo",SP_UNITS=["kmh","mph"],SP_UNIT_BN={kmh:"কিমি/ঘণ্টা",mph:"মাইল/ঘণ্টা"},SP_LIM_MIN=5,SP_LIM_MAX=300;

function spUnitOk(u){return SP_UNITS.indexOf(u)>=0}
/* গতিসীমা যাচাই: SP_LIM_MIN..SP_LIM_MAX পূর্ণসংখ্যা (কিমি/ঘণ্টা), নইলে ০। দশমিক হলে নিচের পূর্ণসংখ্যা */
function spLimOk(n){
if(typeof n!=="number"||!isFinite(n))return 0;
n=Math.floor(n);return n>=SP_LIM_MIN&&n<=SP_LIM_MAX?n:0}

/* সেটিং যাচাই: সবসময় পুরো, বৈধ নতুন বস্তু ফেরত দেয় (ইনপুট বদলায় না)। ভুল ঘরে শুরুর মান */
function spCfgClean(o){
var r={un:"kmh",lim:0,wl:true,au:true,rm:false,ex:false,u:1};
if(!o||typeof o!=="object"||Array.isArray(o))return r;
if(spUnitOk(o.un))r.un=o.un;
r.lim=spLimOk(o.lim);
if(o.wl===false)r.wl=false;
if(o.au===false)r.au=false;
if(o.rm===true)r.rm=true;
if(o.ex===true)r.ex=true;
var v=Math.floor(+o.u);if(isFinite(v)&&v>=1)r.u=v;
return r}

/* সেটিং পড়া: যাচাই করা, কখনো ত্রুটি ছোড়ে না, কিছু লেখে না */
function spCfgLoad(){
try{return spCfgClean(dsLs(SP_CFG_LS))}
catch(e){spErr("স্পিডোমিটারের সেটিং পড়া",e);return spCfgClean(null)}}

/* সেটিং লেখা: যাচাই করে যেমন আছে তেমন (u বদলায় না)। সফল হলে true */
function spCfgSave(c){
try{localStorage.setItem(SP_CFG_LS,JSON.stringify(spCfgClean(c)));return true}
catch(e){spErr("স্পিডোমিটারের সেটিং সংরক্ষণ",e);return false}}

/* এক বা কয়েকটি সেটিং বদলানো (পর্দার সুইচ থেকে ডাকার জন্য): বর্তমানের সঙ্গে patch মিলিয়ে, u = এখন করে লেখে। ফেরত: নতুন সেটিং (লেখা ব্যর্থ হলেও), আর ব্যর্থ হলে ফোনে আগেরটাই থাকে */
function spCfgSet(patch){
var c=spCfgLoad();
if(patch&&typeof patch==="object"&&!Array.isArray(patch)){
["un","lim","wl","au","rm","ex"].forEach(function(k){if(k in patch)c[k]=patch[k]})}
c=spCfgClean(c);c.u=Date.now();
spCfgSave(c);
return c}

/* ───── ধাপ ৭.৮.৯: সেটিংয়ে অটো মোড চালু/বন্ধ সুইচ ─────
   সেটিংয়ের au (৭.১.৫) এখন পর্দায় বদলানো যাবে। হিসাবের দিক speedo-core.js-এর scModeAuto: তার opts.on-এ spAutoOn() দেবে, আর সুইচ বদলালে a.setOn(নতুন মান) ডাকবে (ট্রিপের মাঝেও চলে)।
   spAutoOn() → au এখন true কি না (সেটিং পড়ে, শুরুর মান true)। কিছু লেখে না, ত্রুটি ছোড়ে না।
   spAutoRow(opts) → div.sp-auto (পাতায় বসানোর কাজ ডাকনেওয়ালার)। ভেতরে একটি লেখা (শিরোনাম), \"চালু / বন্ধ\" নামের দুটি বাটনের chips সারি (বিদ্যমান ধাঁচ: বাছাটির aria-pressed=\"true\", আলাদা CSS লাগে না, spModeRow-এর মতো), আর নিচে এখনকার অবস্থার এক লাইনের ব্যাখ্যা।
     opts.value   শুরুর অবস্থা (true/false), না দিলে spAutoOn()।
     opts.onChange onChange(নতুন মান), শুধু সেটিং ফোনে সত্যিই লেখা হওয়ার পর। ত্রুটি ছুড়লে ধরা হয় ও লগে যায়, বাছাই থাকে।
   বাটন চাপলে: এখনকার অবস্থার সমান হলে কিছু না। নইলে spCfgSet({au}) দিয়ে লেখে, তারপর ফোন থেকে পড়ে মিলিয়ে দেখে। মিললে সুইচ বদলায় ও onChange ডাকে। না মিললে (জায়গা ভরা) সুইচ আগের অবস্থায় থাকে, ব্যাখ্যার লাইনে সতর্কতা দেখায়, onChange ডাকে না। ঠিক spTripSetMode-এর saved:false-এর মতো, তবে এখানে সেটিং না লেখা গেলে বদল না-করাই নিরাপদ: নইলে পর্দা বলত চালু, অথচ অ্যাপ খুললে আবার বন্ধ।
   ফেরত উপাদানে: spGet() এখনকার অবস্থা · spSet(true/false) পর্দার সুইচ বদলায়, কিছু লেখে না, onChange ডাকে না (অন্য জায়গা থেকে সেটিং বদলালে পর্দা মেলাতে)। বুলিয়ান না হলে spSet কিছু বদলায় না।
   ট্রিপের মাঝে সুইচ বন্ধ করলে চলতি ট্রিপের মোড যেমন আছে তেমনই থাকে (পিছনের অংশ বদলায় না), শুধু আর নতুন আন্দাজ বা প্রস্তাব আসে না। হাতে মোড বাছা সুইচ বন্ধ থাকলেও চলে (৭.৭.৩)। ত্রুটি ছোড়ে না। */
var SP_AUTO_TXT={
label:"বাহন নিজে চেনা",
group:"বাহন নিজে চেনা চালু না বন্ধ",
on:"চালু",off:"বন্ধ",
hintOn:"গতি, থামা ও মোড় দেখে বাহন আন্দাজ করা হবে। নিশ্চিত না হলে আপনাকে জিজ্ঞেস করবে। আপনি হাতে বাহন বদলালে সেই ট্রিপে এটি বন্ধ থাকবে।",
hintOff:"বাহন শুধু আপনিই বাছবেন, নিজে থেকে কিছু বদলাবে না।",
fail:"সেটিং ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে), তাই আগের অবস্থাই থাকছে।"};

function spAutoOn(){return spCfgLoad().au!==false}

function spAutoRow(opts){
var o=opts&&typeof opts==="object"?opts:{};
var T=SP_AUTO_TXT,cur=typeof o.value==="boolean"?o.value:spAutoOn();
var row=spEl("div","sp-auto");
row.appendChild(spEl("span","sp-auto-l",T.label));
var grp=spEl("div","chips sp-auto-c");
grp.setAttribute("role","group");grp.setAttribute("aria-label",T.group);
var hint=spEl("p","sp-auto-h"),btns={};
function paint(msg){
btns["1"].setAttribute("aria-pressed",cur?"true":"false");
btns["0"].setAttribute("aria-pressed",cur?"false":"true");
hint.textContent=msg||(cur?T.hintOn:T.hintOff)}
[[true,T.on],[false,T.off]].forEach(function(x){
var b=spEl("button","sp-auto-b",x[1]);b.type="button";
b.setAttribute("data-auto",x[0]?"1":"0");
b.addEventListener("click",function(){
if(x[0]===cur)return;
var saved=false;
try{spCfgSet({au:x[0]});saved=spCfgLoad().au===x[0]}catch(e){spErr("অটো মোড সুইচ",e)}
if(!saved){paint(T.fail);return}
cur=x[0];paint();
try{if(typeof o.onChange==="function")o.onChange(cur)}
catch(e){spErr("অটো মোড সুইচের কলব্যাক",e)}});
btns[x[0]?"1":"0"]=b;grp.appendChild(b)});
row.appendChild(grp);row.appendChild(hint);
row.spGet=function(){return cur};
row.spSet=function(v){if(typeof v==="boolean"){cur=v;paint()}};
paint();return row}

/* ───── ধাপ ৭.৯.১২: নড়াচড়া কমানো (prefers-reduced-motion মানা) ─────
   স্পিডোমিটারের সব নড়াচড়া (কাঁটার মসৃণ ছোটা, সংখ্যা গুনে বদলানো, কম্পাসের ঘোরা, সিগন্যালের দাগের রং বদল, বাটনের স্পন্দন, নতুন সর্বোচ্চের ঝলক ও কম্পন) তিন কারণের যেকোনো একটিতে বন্ধ থাকে:
     ১ ডিভাইসের \"অ্যানিমেশন কমান\" (prefers-reduced-motion: reduce), ২ অ্যাপের সেটিংয়ে অ্যানিমেশন \"কম\" (html-এ data-lite), ৩ স্পিডোমিটারের নিজের সুইচ rm (৭.১.৫)। প্রথম দুটি CSS ও speedo-art.js-এর sgMotionOff আগেই মানত; এই ধাপে তৃতীয়টি যোগ হলো। ডিভাইসের সেটিং এখান থেকে উল্টানো যায় না, তাই সুইচের দুই অবস্থা: \"ডিভাইস অনুযায়ী\" (rm:false) ও \"সবসময় কম\" (rm:true)।
   spMotionLess() → rm এখন true কি না (সেটিং পড়ে, শুরুর মান false)। কিছু লেখে না, ত্রুটি ছোড়ে না।
   spMotionApply(root) → সেটিং পড়ে দুই জায়গায় বসায়: root-এ (পাতার .sp-page) data-calm অ্যাট্রিবিউট (CSS এটা দেখে transition/animation বন্ধ করে), আর speedo-art.js-এর sgCalmSet(rm) (JS-এর কাঁটা, সংখ্যা ও কম্পনের জন্য, প্রতি ফ্রেমে ফোনের সেটিং না পড়ে মনে রাখা মান দেখে)। root না থাকলে শুধু sgCalmSet। ফেরত: rm। spPaintPage প্রতিবার পাতা খোলায় ডাকে, সুইচ বদলালেও ডাকা হয়। ত্রুটি ছোড়ে না।
   spMotionRow(opts) → div.sp-mo (পাতায় বসানোর কাজ ডাকনেওয়ালার, spAutoRow-এর মতো)। ভেতরে শিরোনাম, দুই বাটনের chips সারি (বাছাটির aria-pressed=\"true\"), নিচে এখনকার অবস্থার এক লাইনের ব্যাখ্যা। opts.value (বুলিয়ান, true = সবসময় কম), opts.onChange(নতুন মান)। বাটন চাপলে spCfgSet({rm}) লিখে ফোন থেকে পড়ে মিলিয়ে দেখে: মিললে সুইচ বদলায়, spMotionApply চলে (পাতা খোলা থাকলে সঙ্গে সঙ্গে প্রভাব), onChange ডাকে। না মিললে (জায়গা ভরা) সুইচ আগের অবস্থায়, ব্যাখ্যায় সতর্কতা, কিছু বদলায় না।
   ফেরত উপাদানে: spGet() · spSet(true/false) (পর্দা মেলানো, কিছু লেখে না, onChange ডাকে না)। নড়াচড়া বন্ধ থাকলেও তথ্য একই: কাঁটা ও সংখ্যা সঠিক গতিতে লাফিয়ে বসে, শুধু যাওয়ার পথের ছবি থাকে না। ত্রুটি ছোড়ে না। */
var SP_MO_TXT={
label:"নড়াচড়া",
group:"স্পিডোমিটারে নড়াচড়া কমানো",
auto:"ডিভাইস অনুযায়ী",less:"সবসময় কম",
hintAuto:"ফোনের \"অ্যানিমেশন কমান\" বা অ্যাপের অ্যানিমেশন \"কম\" চালু থাকলে তা মানা হবে, নইলে কাঁটা মসৃণভাবে চলবে।",
hintLess:"কাঁটা লাফিয়ে বসবে; স্পন্দন, ঝলক, ঘোরা ও কম্পন বন্ধ। গতি ও সংখ্যা একই সঠিক থাকবে।",
fail:"সেটিং ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে), তাই আগের অবস্থাই থাকছে।"};

function spMotionLess(){return spCfgLoad().rm===true}

function spMotionApply(root){
var rm=false;
try{
rm=spMotionLess();
if(typeof sgCalmSet==="function")sgCalmSet(rm);
if(root&&typeof root.setAttribute==="function"&&typeof root.removeAttribute==="function"){
if(rm)root.setAttribute("data-calm","");else root.removeAttribute("data-calm")}}
catch(e){spErr("নড়াচড়া কমানো বসানো",e)}
return rm}

function spMotionRow(opts){
var o=opts&&typeof opts==="object"?opts:{};
var T=SP_MO_TXT,cur=typeof o.value==="boolean"?o.value:spMotionLess();
var row=spEl("div","sp-mo");
row.appendChild(spEl("span","sp-mo-l",T.label));
var grp=spEl("div","chips sp-mo-c");
grp.setAttribute("role","group");grp.setAttribute("aria-label",T.group);
var hint=spEl("p","sp-mo-h"),btns={};
function paint(msg){
btns["0"].setAttribute("aria-pressed",cur?"false":"true");
btns["1"].setAttribute("aria-pressed",cur?"true":"false");
hint.textContent=msg||(cur?T.hintLess:T.hintAuto)}
[[false,T.auto],[true,T.less]].forEach(function(x){
var b=spEl("button","sp-mo-b",x[1]);b.type="button";
b.setAttribute("data-less",x[0]?"1":"0");
b.addEventListener("click",function(){
if(x[0]===cur)return;
var saved=false;
try{spCfgSet({rm:x[0]});saved=spCfgLoad().rm===x[0]}catch(e){spErr("নড়াচড়া সুইচ",e)}
if(!saved){paint(T.fail);return}
cur=x[0];paint();
spMotionApply(spUi&&spUi.root?spUi.root:null);
try{if(typeof o.onChange==="function")o.onChange(cur)}
catch(e){spErr("নড়াচড়া সুইচের কলব্যাক",e)}});
btns[x[0]?"1":"0"]=b;grp.appendChild(b)});
row.appendChild(grp);row.appendChild(hint);
row.spGet=function(){return cur};
row.spSet=function(v){if(typeof v==="boolean"){cur=v;paint()}};
paint();return row}

