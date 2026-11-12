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

/* ───── ধাপ ৭.২.১: জিপিএস আছে কি না ─────
   ব্রাউজারে navigator.geolocation আছে কি না দেখা। ট্রিপের জন্য তিনটি ফাংশন দরকার: watchPosition (চলার সময় বিন্দু পাওয়া, ৭.৩.১), clearWatch (থামানো), getCurrentPosition (শুরুর আগে অবস্থা যাচাই)।
   একটিও না থাকলে false: তখন স্পিডোমিটার চলবে না, পর্দায় বাংলায় কারণ দেখানো হবে (৭.২.২-এর বার্তার সঙ্গে)।
   এটা শুধু "ব্রাউজার জিপিএস চেনে কি না" বলে। ফোনের জিপিএস চালু আছে কি না, অনুমতি পাওয়া গেছে কি না, https কি না, তা আলাদা ধাপে (৭.২.২, ৭.২.৪)।
   কিছু গোপনীয়তার এক্সটেনশন বা সীমাবদ্ধ পরিবেশে navigator.geolocation পড়তেই ত্রুটি ছোড়ে, তাই try/catch: ত্রুটি হলে false। কিছু লেখে না, ত্রুটি logErr-এও জমে না (এটা ভুল নয়, অক্ষমতা)। */
function spHasGps(){
try{
var g=typeof navigator!=="undefined"&&navigator?navigator.geolocation:null;
return !!g&&typeof g.watchPosition==="function"&&typeof g.clearWatch==="function"&&typeof g.getCurrentPosition==="function"}
catch(e){return false}}

/* ───── ধাপ ৭.২.২: https বা localhost যাচাই, না চললে বাংলায় কারণ ─────
   ব্রাউজার জিপিএস শুধু "নিরাপদ প্রসঙ্গে" (secure context) দেয়: https ঠিকানা, অথবা localhost। সাধারণ http ঠিকানায় navigator.geolocation থাকে ঠিকই, কিন্তু চাইলেই ব্যর্থ হয়, তাই আগে থেকে ধরা দরকার।
   spSecure()     নিরাপদ কি না (true/false)। window.isSecureContext থাকলে সেটাই (https, localhost ও 127.0.0.1 ধরে), না থাকলে (পুরোনো ব্রাউজার) location দেখে নিজে মেলানো। ত্রুটি হলে false।
   spGpsProblem() জিপিএস চালানোর পথে বাধা থাকলে {code, msg}, নইলে null। code: "insecure" = নিরাপদ ঠিকানা নয়, "nogps" = ব্রাউজারে জিপিএস নেই। msg = পর্দায় দেখানোর বাংলা কারণ।
   আগে নিরাপদ কি না দেখা হয়, তারপর জিপিএস আছে কি না: কারণ http ঠিকানায় জিপিএস-এর বস্তু থাকে, তাই আসল কারণ "নিরাপদ নয়"।
   অনুমতির অবস্থা (দেওয়া/বন্ধ) এখানে নয়, সেটা ৭.২.৪-এ। */
var SP_MSG_INSECURE="জিপিএস শুধু নিরাপদ ঠিকানায় (https) চলে। এই পাতা নিরাপদ ঠিকানায় খোলা নেই। অ্যাপটি https দিয়ে শুরু হওয়া ঠিকানা থেকে খুলুন।";
var SP_MSG_NOGPS="এই ব্রাউজার বা ফোনে জিপিএস সমর্থন নেই। অন্য ব্রাউজারে (যেমন Chrome) খুলে দেখুন।";

function spSecure(){
try{
if(typeof isSecureContext==="boolean")return isSecureContext;
if(typeof location==="undefined"||!location)return false;
var h=location.hostname;
return location.protocol==="https:"||h==="localhost"||h==="127.0.0.1"||h==="[::1]"||h==="::1"}
catch(e){return false}}

function spGpsProblem(){
if(!spSecure())return {code:"insecure",msg:SP_MSG_INSECURE};
if(!spHasGps())return {code:"nogps",msg:SP_MSG_NOGPS};
return null}

/* ───── ধাপ ৭.২.৩: Wake Lock (স্ক্রিন জাগিয়ে রাখা) আছে কি না ─────
   ট্রিপ চলার সময় স্ক্রিন বন্ধ হলে ব্রাউজার জিপিএস থামিয়ে দেয়, তাই navigator.wakeLock দিয়ে স্ক্রিন জাগিয়ে রাখব (সেটিংয়ের wl, ৭.১.৫)। সব ব্রাউজারে এটা নেই (পুরোনো ব্রাউজার, কিছু সীমাবদ্ধ পরিবেশ), আর নিরাপদ ঠিকানা (https) ছাড়াও পাওয়া যায় না।
   spHasWakeLock()   navigator.wakeLock.request ফাংশন আছে কি না (true/false)। ত্রুটি হলে false।
   spWakeProblem()   না থাকলে {code:"nowake", msg} (msg = বিকল্প পথের বাংলা বার্তা), থাকলে null।
   এটা জিপিএসের মতো "চলবে না" নয়, শুধু সতর্কতা: ট্রিপ চলবে, কিন্তু স্ক্রিন নিজে চালু রাখতে হবে। তাই spGpsProblem-এর সঙ্গে মেশানো হয়নি।
   আসলে স্ক্রিন জাগানো (request) ও ছাড়া ৭.৬.২-এ। এখানে শুধু আছে কি না দেখা। */
var SP_MSG_NOWAKE="এই ব্রাউজারে স্ক্রিন জাগিয়ে রাখার সুবিধা নেই। ট্রিপ চলার সময় ফোনের স্ক্রিন নিজে চালু রাখুন (ফোনের সেটিংয়ে স্ক্রিন বন্ধ হওয়ার সময় বাড়িয়ে দিতে পারেন), নইলে রেকর্ড থেমে যেতে পারে।";

function spHasWakeLock(){
try{
var w=typeof navigator!=="undefined"&&navigator?navigator.wakeLock:null;
return !!w&&typeof w.request==="function"}
catch(e){return false}}

function spWakeProblem(){
return spHasWakeLock()?null:{code:"nowake",msg:SP_MSG_NOWAKE}}

/* ───── ধাপ ৭.২.৪: অনুমতির অবস্থা পড়া ─────
   অবস্থা চারটির একটি (কোড):
     "ok"      দেওয়া আছে (granted)
     "ask"     এখনো চাওয়া হয়নি (prompt): প্রথম ট্রিপে ব্রাউজার জিজ্ঞেস করবে, তার আগে ৭.২.৫-এর ব্যাখ্যার কার্ড দেখানো হবে
     "off"     বন্ধ করা আছে (denied): ব্রাউজার আর জিজ্ঞেস করবে না, ফোনের সেটিংয়ে চালু করতে হবে (৭.২.৬)
     "unknown" জানা যাচ্ছে না: ব্রাউজারে Permissions API নেই (কিছু পুরোনো iOS Safari) বা ত্রুটি/সময় শেষ। তখন "ask"-এর মতোই এগোনো, আসল ফল ট্রিপ শুরুর সময় জিপিএস ইঞ্জিন জানাবে (৭.৩.৩)।
   spPermState(cb)  অবস্থা ব্রাউজারের কাছে অ্যাসিঙ্ক জিজ্ঞেস করা হয়, তাই কলব্যাক: cb(কোড) ঠিক একবার ডাকা হয়, সবসময় (ত্রুটি বা ঝুলে গেলেও SP_PERM_WAIT ms পরে "unknown")। কখনো ত্রুটি ছোড়ে না, cb-তে ত্রুটি হলে logErr।
   spPermWatch(cb)  অনুমতি অ্যাপ খোলা থাকতেই বদলালে (ব্যবহারকারী সেটিংয়ে গিয়ে চালু করলেন) cb(নতুন কোড) ডাকে। ফেরত: থামানোর ফাংশন। Permissions API না থাকলে কিছু করে না।
   এই ধাপে অনুমতি চাওয়া হয় না, শুধু অবস্থা পড়া হয়। চাওয়া হবে ৭.৩.১-এ ট্রিপ শুরুর সময়। */
var SP_PERM_WAIT=3000;
var SP_PERM_BN={ok:"দেওয়া আছে",ask:"এখনো চাওয়া হয়নি",off:"বন্ধ করা আছে",unknown:"জানা যাচ্ছে না"};

function spPermMap(s){return s==="granted"?"ok":s==="prompt"?"ask":s==="denied"?"off":"unknown"}
/* Permissions API-তে geolocation জিজ্ঞেস করা: ফেরত thenable বা null (সমর্থন নেই/ত্রুটি) */
function spPermQuery(){
try{
var p=typeof navigator!=="undefined"&&navigator?navigator.permissions:null;
if(!p||typeof p.query!=="function")return null;
var q=p.query({name:"geolocation"});
return q&&typeof q.then==="function"?q:null}
catch(e){return null}}

function spPermState(cb){
var done=false,tm=null;
function fin(v){
if(done)return;done=true;
if(tm!==null&&typeof clearTimeout==="function")clearTimeout(tm);
try{cb(v)}catch(e){spErr("অনুমতির অবস্থা",e)}}
var q=spPermQuery();
if(!q){fin("unknown");return}
if(typeof setTimeout==="function")tm=setTimeout(function(){tm=null;fin("unknown")},SP_PERM_WAIT);
try{q.then(function(r){fin(spPermMap(r&&r.state))},function(){fin("unknown")})}
catch(e){fin("unknown")}}

function spPermWatch(cb){
var stopped=false,st=null,h=null,q=spPermQuery();
if(!q)return function(){};
try{
q.then(function(r){
if(stopped||!r)return;
st=r;h=function(){if(!stopped)try{cb(spPermMap(r.state))}catch(e){spErr("অনুমতির পরিবর্তন",e)}};
if(typeof r.addEventListener==="function")r.addEventListener("change",h);else r.onchange=h},function(){})}
catch(e){}
return function(){
stopped=true;
try{if(st&&h){if(typeof st.removeEventListener==="function")st.removeEventListener("change",h);else st.onchange=null}}catch(e){}}}

/* ───── ধাপ ৭.২.৫: অনুমতির আগের ব্যাখ্যার কার্ড ─────
   ব্রাউজারের অনুমতির প্রশ্ন একবার "না" বললে আর ফেরানো যায় না (৭.২.৬-এ সেটিংয়ে গিয়ে চালু করতে হয়), তাই প্রশ্নের আগে নিজেদের সহজ বাংলা কার্ড: কেন লাগবে, কোথাও পাঠানো হয় কি না, প্রশ্ন এলে কী বাছবেন।
   spPermCardNeeded(অবস্থা, সেটিং)  কার্ড দেখানো দরকার কি না: অবস্থা "ask" হলে হ্যাঁ। "unknown" হলে (জানার উপায় নেই) শুধু যতক্ষণ সেটিংয়ের ex false, অর্থাৎ একবারও "বুঝেছি" চাপা হয়নি। "ok" বা "off" হলে না (দেওয়া আছে, আর বন্ধ থাকলে কার্ড নয়, ৭.২.৬-এর নির্দেশ)।
   spPermCard(onGo, onNo)  কার্ডের উপাদান (div.card) বানিয়ে ফেরত দেয়, পাতায় বসানো ডাকনেওয়ালার কাজ। বাটন দুটি, বিদ্যমান ক্লাসেই (card, acts, primary, ghost), নতুন CSS লাগে না:
        "বুঝেছি, চালিয়ে যান" → সেটিংয়ে ex=true রেখে onGo() ডাকে (আসল অনুমতি চাওয়া ও ট্রিপ শুরু ডাকনেওয়ালার দায়, ৭.৩.১/৭.৬.২)
        "এখন নয়" → onNo() ডাকে, কিছু রাখে না (পরের বার আবার দেখাবে)
      যেকোনো একটি একবারই কাজ করে (দুবার চাপলেও), এরপর দুটি বাটনই বন্ধ।
   লেখার সত্যতা: "অবস্থান কোথাও পাঠানো হয় না" তখনই সত্য যতক্ষণ পথের বিন্দু ফোনেই থাকে (৭.১১.১০-এ ঠিক হয়েছে: শুধু সারসংক্ষেপ সিঙ্ক হয়, SP_SYNC_KEYS-এ কোনো স্থানাঙ্ক নেই, তাই লেখাটি সত্যই থাকে)। সিঙ্কে বিন্দু যোগ করলে বা ৭.১২.৪ (জায়গার নাম) চালু করলে এই লেখা বদলাতে হবে। */
var SP_PERM_TXT={
title:"জিপিএসের অনুমতি কেন লাগবে?",
why:"গতি, দূরত্ব আর পথ মাপতে ফোনের জিপিএস লাগে। এটা শুধু ট্রিপ চালু থাকার সময় ব্যবহার হয়।",
priv:"আপনার অবস্থান কোথাও পাঠানো হয় না। পথ শুধু এই ফোনে জমা থাকে।",
how:"পরের ধাপে ফোন জিজ্ঞেস করবে। \"অনুমতি দিন\" (Allow) চাপুন। \"সঠিক\" (Precise) অবস্থান বেছে নিন, \"আনুমানিক\" (Approximate) দিলে গতি ঠিক আসবে না।",
go:"বুঝেছি, চালিয়ে যান",no:"এখন নয়"};

function spPermCardNeeded(state,cfg){
if(state==="ask")return true;
return state==="unknown"&&!(cfg&&cfg.ex===true)}

function spEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

function spPermCard(onGo,onNo){
var T=SP_PERM_TXT,c=spEl("div","card sp-perm");
c.appendChild(spEl("h2",null,T.title));
c.appendChild(spEl("p",null,T.why));
c.appendChild(spEl("p",null,T.priv));
c.appendChild(spEl("p",null,T.how));
var a=spEl("div","acts"),no=spEl("button","ghost",T.no),go=spEl("button","primary",T.go);
no.type=go.type="button";
a.appendChild(no);a.appendChild(go);c.appendChild(a);
var used=false;
function lock(){used=true;no.disabled=go.disabled=true}
go.addEventListener("click",function(){
if(used)return;lock();
spCfgSet({ex:true});
if(typeof onGo==="function")onGo()});
no.addEventListener("click",function(){
if(used)return;lock();
if(typeof onNo==="function")onNo()});
return c}

/* ───── ধাপ ৭.২.৬: অনুমতি বন্ধ থাকলে ফোনের সেটিংয়ে চালুর নির্দেশ ─────
   অবস্থা "off" (৭.২.৪) হলে ব্রাউজার আর অনুমতি চাইবে না, ব্যবহারকারীকেই সেটিংয়ে গিয়ে চালু করতে হবে। তাই ধাপে ধাপে বাংলা নির্দেশের কার্ড।
   spPlatform()      "ios" | "android" | "other" (ব্রাউজারের userAgent দেখে; iPad যেটা Mac সেজে আসে সেটিও ধরা হয়)
   spOffSteps(প্ল্যাটফর্ম)  [{h: শিরোনাম, s: [ধাপ, ...]}, ...]। "ios" হলে শুধু iPhone, "android" হলে শুধু Android, "other" হলে দুটোই।
   spOffCard(onOk, onClose)  কার্ডের উপাদান (div.card) ফেরত দেয়, পাতায় বসানো ডাকনেওয়ালার কাজ (বিদ্যমান ক্লাস card, acts, primary, ghost, sum):
        "আবার যাচাই করুন" → অনুমতির অবস্থা আবার পড়ে (spPermState)। "off" না থাকলে onOk(অবস্থা) ডাকে; এখনো "off" হলে কার্ডেই "এখনো বন্ধ আছে" লেখা দেখায় আর বাটন আবার চালু হয়।
        "পরে করব" → onClose() ডাকে।
   ডাকনেওয়ালা চাইলে আগে spPermWatch (৭.২.৪) দিয়ে অনুমতি বদলালেই নিজে এগোতে পারে; বাটনটা তার বিকল্প, কারণ সব ব্রাউজার "change" ঘটনা দেয় না।
   ধাপগুলোর লেখা ব্রাউজার ও ফোনের সংস্করণভেদে সামান্য আলাদা হতে পারে (মেনুর নাম বদলায়), তাই প্রতিটি ইংরেজি নামও বন্ধনীতে। */
var SP_OFF_TXT={
title:"জিপিএসের অনুমতি বন্ধ আছে",
intro:"ফোন আপনার আগের উত্তর মনে রেখেছে, তাই আর জিজ্ঞেস করছে না। ফোনের সেটিং থেকে চালু করতে হবে।",
android:{h:"Android (Chrome)",s:[
"১. আগে ফোনের লোকেশন (জিপিএস) চালু আছে কি না দেখুন: উপরের পর্দা নামিয়ে \"লোকেশন\" বাটনটি চালু করুন।",
"২. Chrome-এ ঠিকানার বাঁ পাশের আইকনে চাপুন, তারপর \"অনুমতি\" (Permissions)।",
"৩. \"লোকেশন\" (Location) চালু করুন বা \"অনুমতি দিন\" (Allow) বেছে নিন।",
"না পেলে: Chrome-এর ⋮ মেনু → \"সেটিংস\" (Settings) → \"সাইট সেটিংস\" (Site settings) → \"লোকেশন\" (Location), তালিকা থেকে এই সাইট বেছে অনুমতি দিন।"]},
ios:{h:"iPhone (Safari বা Chrome)",s:[
"১. ফোনের \"সেটিংস\" (Settings) → \"গোপনীয়তা ও নিরাপত্তা\" (Privacy & Security) → \"লোকেশন সার্ভিস\" (Location Services) চালু করুন।",
"২. একই তালিকায় আপনার ব্রাউজার (\"Safari ওয়েবসাইট\" বা Chrome) বেছে \"অ্যাপ ব্যবহারের সময়\" (While Using the App) দিন। \"সঠিক অবস্থান\" (Precise Location) চালু রাখুন।"]},
foot:"তারপর এই পাতায় ফিরে \"আবার যাচাই করুন\" চাপুন।",
again:"আবার যাচাই করুন",later:"পরে করব",
still:"এখনো বন্ধ আছে। সেটিং বদলানোর পর আবার চেষ্টা করুন।"};

function spPlatform(){
try{
var u=typeof navigator!=="undefined"&&navigator&&navigator.userAgent?String(navigator.userAgent):"";
if(/iPhone|iPad|iPod/i.test(u))return "ios";
if(typeof navigator!=="undefined"&&navigator&&navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)return "ios";
if(/Android/i.test(u))return "android"}
catch(e){}
return "other"}

function spOffSteps(pl){
var T=SP_OFF_TXT;
if(pl==="ios")return [T.ios];
if(pl==="android")return [T.android];
return [T.android,T.ios]}

function spOffCard(onOk,onClose){
var T=SP_OFF_TXT,c=spEl("div","card sp-off");
c.appendChild(spEl("h2",null,T.title));
c.appendChild(spEl("p",null,T.intro));
spOffSteps(spPlatform()).forEach(function(g){
c.appendChild(spEl("b",null,g.h));
g.s.forEach(function(x){c.appendChild(spEl("p",null,x))})});
c.appendChild(spEl("p",null,T.foot));
var st=spEl("small","sum","");c.appendChild(st);
var a=spEl("div","acts"),later=spEl("button","ghost",T.later),again=spEl("button","primary",T.again);
later.type=again.type="button";
a.appendChild(later);a.appendChild(again);c.appendChild(a);
var busy=false;
again.addEventListener("click",function(){
if(busy)return;busy=true;again.disabled=true;st.textContent="";
spPermState(function(s){
busy=false;again.disabled=false;
if(s==="off"){st.textContent=T.still;return}
if(typeof onOk==="function")onOk(s)})});
later.addEventListener("click",function(){if(typeof onClose==="function")onClose()});
return c}

/* ───── ধাপ ৭.৩.১: watchPosition শুরু ও বন্ধ ─────
   জিপিএস ইঞ্জিনের প্রথম ধাপ: ব্রাউজারের কাছে "অবস্থান বদলালেই জানাও" বলা (watchPosition) আর থামানো (clearWatch)। একসঙ্গে একটিই জিপিএস নজর চলে।
   spGpsStart(onPos, onErr)  নজর শুরু। সফল হলে true। এগোয় না (false, কিছু ডাকে না) যদি: আগে থেকেই চলছে, বা spGpsProblem()-এ বাধা আছে (https নয়/জিপিএস নেই, ৭.২.২)। watchPosition ত্রুটি ছুঁড়লে logErr আর false।
        onPos(position)  প্রতিটি নতুন অবস্থানে, ব্রাউজারের কাঁচা GeolocationPosition দিয়ে। কাঁচা মান বস্তুতে রূপান্তর ৭.৩.২-এ।
        onErr(error)     ব্রাউজারের কাঁচা GeolocationPositionError দিয়ে (code ১ = অনুমতি নেই, ২ = সিগন্যাল নেই, ৩ = সময় শেষ)। ধরন আলাদা করা ৭.৩.৩-এ। ত্রুটির পরও নজর চলতে থাকে (সময় শেষ হলে পরেরটা আবার চেষ্টা হয়), থামাতে হলে spGpsStop।
        দুটি কলব্যাকের যেকোনোটিতে ত্রুটি হলে logErr, নজর ভাঙে না।
   spGpsStop()  নজর বন্ধ। চলছিল হলে true, নইলে false। বন্ধের পর আসা দেরির কলব্যাক উপেক্ষা করা হয়।
   spGpsOn()    নজর চলছে কি না।
   অনুমতি "ask" থাকলে ব্রাউজার spGpsStart-এর প্রথম watchPosition-এই প্রশ্ন করে (৭.২.৫-এর কার্ডের পর)। উত্তর "না" হলে onErr-এ code ১ আসে।
   সেটিংস: enableHighAccuracy: true (জিপিএস চিপ, বেশি ব্যাটারি কিন্তু গতির জন্য জরুরি), maximumAge: 0 (পুরোনো জমানো অবস্থান নয়), timeout: SP_GPS_TIMEOUT ms (দুর্বল সিগন্যালে অপেক্ষা)। */
var SP_GPS_TIMEOUT=20000;
var spGpsId=null,spGpsGen=0;

function spGpsOn(){return spGpsId!==null}

function spGpsStart(onPos,onErr){
if(spGpsId!==null||spGpsProblem())return false;
var gen=++spGpsGen;
function live(){return spGpsId!==null&&gen===spGpsGen}
try{
var id=navigator.geolocation.watchPosition(
function(p){if(!live())return;try{if(typeof onPos==="function")onPos(p)}catch(e){spErr("জিপিএসের অবস্থান",e)}},
function(er){if(!live())return;try{if(typeof onErr==="function")onErr(er)}catch(e){spErr("জিপিএসের ত্রুটি",e)}},
{enableHighAccuracy:true,maximumAge:0,timeout:SP_GPS_TIMEOUT});
spGpsId=(id===undefined||id===null)?-1:id;
return true}
catch(e){spErr("জিপিএস শুরু",e);return false}}

function spGpsStop(){
if(spGpsId===null)return false;
var id=spGpsId;spGpsId=null;spGpsGen++;
try{if(id!==-1)navigator.geolocation.clearWatch(id)}catch(e){spErr("জিপিএস বন্ধ",e)}
return true}

/* ───── ধাপ ৭.৩.২: প্রতিটি নতুন বিন্দু একটি পরিষ্কার অবজেক্টে ─────
   ব্রাউজারের কাঁচা GeolocationPosition (onPos-এ আসে, ৭.৩.১) থেকে সরল বস্তু বানানো, যাতে পরের সব ধাপ (সিগন্যালের মান ৭.৩.৪, ছাঁটাই ৭.৫, হিসাব ৭.৪, সংরক্ষণ ৭.১.২) কাঁচা বস্তুর অদ্ভুততা না জেনেই কাজ করে।
   spFix(position) → {lat, lng, t, acc, v, hd, alt} অথবা null। ইনপুট বদলায় না, প্রতিবার নতুন বস্তু।
     lat, lng  অক্ষাংশ/দ্রাঘিমাংশ, কাঁচা নির্ভুলতায় (গোল করা নয়; হিসাবের জন্য পুরো মান, ৬ ঘরে গোল সংরক্ষণের সময় spPt করে)   [আবশ্যক]
     t         বিন্দুর সময়, পরম মিলিসেকেন্ড। ব্রাউজারের timestamp বৈধ না হলে (অনুপস্থিত/অসম্ভব) এখনকার সময়
     acc       সঠিকতা, মিটারে (ঠিক কত মিটারের মধ্যে)। জানা না থাকলে বা ০/ঋণাত্মক/অসীম হলে null (খারাপ ধরে নেওয়া ৭.৩.৪-৭.৫.১-এর কাজ, এখানে নয়)
     v         জিপিএসের নিজের গতি, মি/সে-তে। null হলে (ফোন দেয়নি, বা iOS-এর -১) null; ০..SP_VMAX-এর বাইরে হলেও null। ০ বৈধ (থেমে আছে)
     hd        জিপিএসের দিক, ডিগ্রি ০..<৩৬০ (৩৬০ = ০)। থেমে থাকলে ব্রাউজার NaN/null দেয়, তখন null
     alt       উচ্চতা, মিটারে (-৫০০..৯০০০), না থাকলে বা সীমার বাইরে null (৭.১২.৭-এর জন্য)
   null ফেরত দেয় যদি: position বা coords না থাকে, lat/lng সংখ্যা না হয় বা সীমার (-৯০..৯০, -১৮০..১৮০) বাইরে হয়, অথবা ঠিক ০,০ হয় (ফোন ভুল করে দেয়, spCleanPt-এর মতোই)। কখনো ত্রুটি ছোড়ে না।
   null মানে "এই বিন্দু ব্যবহার করা যাবে না", ত্রুটি নয়, তাই logErr-এ যায় না। ডাকনেওয়ালা null পেলে বিন্দু ফেলে দেবে। */
var SP_ALT_MIN=-500,SP_ALT_MAX=9000;

/* সংখ্যা lo..hi-এর মধ্যে হলে সেটি (গোল না করে), নইলে null */
function spRange(v,lo,hi){return typeof v==="number"&&isFinite(v)&&v>=lo&&v<=hi?v:null}

function spFix(p){
try{
if(!p||typeof p!=="object")return null;
var c=p.coords;
if(!c||typeof c!=="object")return null;
var la=spRange(c.latitude,-90,90),lo=spRange(c.longitude,-180,180);
if(la===null||lo===null||(la===0&&lo===0))return null;
var acc=spRange(c.accuracy,0,Infinity);
var hd=spRange(c.heading,0,360);
return {lat:la,lng:lo,
t:spTime(p.timestamp)||Date.now(),
acc:acc>0?acc:null,
v:spRange(c.speed,0,SP_VMAX),
hd:hd===null?null:(hd===360?0:hd),
alt:spRange(c.altitude,SP_ALT_MIN,SP_ALT_MAX)}}
catch(e){return null}}

/* ───── ধাপ ৭.৩.৩: ত্রুটির ধরন আলাদা করা ─────
   ব্রাউজারের কাঁচা GeolocationPositionError (onErr-এ আসে, ৭.৩.১) থেকে তিন ধরনের পরিষ্কার ফল, কারণ প্রতিটিতে করণীয় আলাদা।
   spGpsErr(error) → {code, msg, fatal}। কখনো ত্রুটি ছোড়ে না, ইনপুট বদলায় না, সবসময় একটি বস্তু ফেরত দেয়।
     code   "denied"   (ব্রাউজারের code ১) অনুমতি নেই: ব্যবহারকারী "না" বলেছেন বা সেটিংয়ে বন্ধ। নিজে ঠিক হবে না।
            "nosignal" (code ২) সিগন্যাল নেই: ফোনের লোকেশন বন্ধ, বা সুড়ঙ্গ/ঘরের ভেতর/দুর্বল আকাশ। সিগন্যাল ফিরলে নিজেই ঠিক হবে।
            "timeout"  (code ৩) সময় শেষ: SP_GPS_TIMEOUT-এর মধ্যে অবস্থান মেলেনি। নজর চলতে থাকে, পরেরটা আবার চেষ্টা হয়।
            "unknown"  অন্য যেকোনো কিছু (code না থাকা, অচেনা সংখ্যা, ভুল ধরনের মান)।
     msg    পর্দায় দেখানোর ছোট বাংলা বার্তা (কারণ + কী করবেন)।
     fatal  true শুধু "denied"-এ। মানে অপেক্ষা করে লাভ নেই: ডাকনেওয়ালা spGpsStop করবে আর ৭.২.৬-এর spOffCard (সেটিংয়ে চালুর নির্দেশ) দেখাবে। বাকি তিনটিতে নজর চলে, ট্রিপ থামে না, শুধু বার্তা দেখানো আর (৭.৬-এ) চলতি ট্রিপে ফাঁক চিহ্নিত করা।
   ফাঁক ঠিক কখন ধরা হবে (কত সেকেন্ড বিন্দু না এলে) তা ৭.৬.৮-এর কাজ, এখানে শুধু ধরন চেনা।
   এই ফাংশন কিছু লেখে না, logErr-এও জমায় না: সিগন্যাল না থাকা বা সময় শেষ হওয়া ভুল নয়, স্বাভাবিক ঘটনা, আর ব্যবহারকারীর কিছু করার না থাকলে পর্দার বার্তাই যথেষ্ট। */
var SP_ERR_TXT={
denied:"জিপিএসের অনুমতি নেই। ফোনের সেটিংয়ে অনুমতি চালু করুন।",
nosignal:"জিপিএস সিগন্যাল পাওয়া যাচ্ছে না। ফোনের লোকেশন চালু আছে কি না দেখুন, আর খোলা আকাশের নিচে যান। সিগন্যাল ফিরলে নিজেই চলবে।",
timeout:"জিপিএস অবস্থান পেতে দেরি হচ্ছে। একটু অপেক্ষা করুন, আবার চেষ্টা চলছে।",
unknown:"জিপিএসে একটি সমস্যা হয়েছে। আবার চেষ্টা চলছে।"};
var SP_ERR_CODES={1:"denied",2:"nosignal",3:"timeout"};

function spGpsErr(er){
var k="unknown";
try{
var c=er&&typeof er==="object"?er.code:null;
if(typeof c==="number"&&SP_ERR_CODES.hasOwnProperty(c))k=SP_ERR_CODES[c]}
catch(e){}
return {code:k,msg:SP_ERR_TXT[k],fatal:k==="denied"}}

/* ───── ধাপ ৭.৩.৪: সিগন্যালের মান (ভালো / মোটামুটি / দুর্বল) ─────
   spSigQ(acc) → {code, bn, bars}। acc = spFix-এর acc (মিটার, বা null)।
     code "good"  ভালো       acc ≤ SP_ACC_GOOD (২০ মি)        bars ৩   গতি ও পথ নির্ভরযোগ্য
          "fair"  মোটামুটি   acc ≤ SP_ACC_FAIR (৫০ মি)        bars ২   চলে, তবে গতিতে সামান্য ভুল থাকতে পারে
          "weak"  দুর্বল     acc > ৫০ মি, বা acc জানা নেই (null/অবৈধ)   bars ১   জানা না থাকলে ভরসা করা যায় না, তাই দুর্বল ধরা হয়
     bn   পর্দার বাংলা নাম।   bars  ৭.৯.৯-এর তিন দাগের সূচকে কয়টি দাগ জ্বলবে (১..৩)।
   সীমা ঠিক ২০ বা ৫০ হলে ভালো পাশে পড়ে (≤)। SP_ACC_FAIR-ই ৭.৫.১-এর "এর বেশি হলে বিন্দু বাদ" সীমা, তাই "দুর্বল" মানেই ছাঁটাইয়ের যোগ্য; সংখ্যা বদলাতে হলে শুধু এই লাইনে।
   কিছু লেখে না, ত্রুটি ছোড়ে না, নতুন বস্তু ফেরত দেয়। এটা শুধু মান বলে; বিন্দু ফেলা ৭.৫.১-এর কাজ, আর "ক্ষণস্থায়ী খারাপ" না ধরে ঝিলমিল এড়ানো ডাকনেওয়ালার দায় (সূচক বদলাতে কয়েকটি টানা বিন্দুর অপেক্ষা)। */
var SP_ACC_GOOD=20,SP_ACC_FAIR=50;
var SP_SIG_BN={good:"ভালো",fair:"মোটামুটি",weak:"দুর্বল"};
var SP_SIG_BARS={good:3,fair:2,weak:1};

function spSigQ(acc){
var k="weak";
if(typeof acc==="number"&&isFinite(acc)&&acc>0){
if(acc<=SP_ACC_GOOD)k="good";
else if(acc<=SP_ACC_FAIR)k="fair"}
return {code:k,bn:SP_SIG_BN[k],bars:SP_SIG_BARS[k]}}

/* ───── ধাপ ৭.৩.৫: আসার হার সামলানো (খুব ঘন বিন্দু ফেলা) ─────
   কিছু ফোন সেকেন্ডে একাধিক অবস্থান দেয়। বাড়তি বিন্দু শুধু ব্যাটারি, মেমোরি ও জায়গা খায়; গতির হিসাবে ১ সেকেন্ডের কম ফাঁকে নতুন তথ্য নেই (আর বিন্দুর t পূর্ণ সেকেন্ডে গোল হয়, ৭.১.২, তাই কাছাকাছি দুটি একই t পেয়ে বাদ পড়ত)। তাই ঢোকার মুখেই ছাঁকনি।
   spRateOk(last, t, gap)  বিন্দুটি রাখা যাবে কি না (true/false)। last = শেষ রাখা বিন্দুর সময় (ms, বা null = এখনো কিছু রাখা হয়নি), t = নতুন বিন্দুর সময় (ms), gap = সর্বনিম্ন ফাঁক (ms, শুরুর মান SP_RATE_GAP = ১০০০)।
        প্রথম বিন্দু সবসময় রাখা হয়। t - last ≥ gap হলে রাখা। কম হলে বাদ। t ≤ last (একই সময় বা উল্টো ক্রম) হলে বাদ, ব্যতিক্রম: t, last-এর SP_RATE_BACK (৬০ সেকেন্ড)-এর বেশি পিছনে হলে ফোনের ঘড়ি পিছিয়েছে ধরে রাখা হয় (নইলে ঘড়ি সংশোধনের পর ট্রিপের বাকি সব বিন্দু বাদ পড়ত)।
        t বা last সংখ্যা না হলে (অবৈধ t) false; last অবৈধ হলে (null ছাড়া) ধরা হয় কিছু রাখা হয়নি।
   spGate(gap)  স্মৃতিসহ ছাঁকনি, প্রতি ট্রিপে একটি (৭.৬.২-এ ট্রিপ শুরুর সময় বানানো, থামা/শেষে ফেলা)। gap না দিলে বা অবৈধ হলে SP_RATE_GAP।
        g.ok(t)    spRateOk দিয়ে দেখে; রাখা হলে স্মৃতি এগোয় আর true, বাদ হলে স্মৃতি না বদলে false। বাদ পড়া বিন্দু পরের বিন্দুর ফাঁকে ধরা হয় না, তাই ঘন বিন্দুর স্রোতেও সর্বোচ্চ প্রতি gap-এ একটি আসে।
        g.last()   শেষ রাখা সময় বা null।   g.reset()  স্মৃতি মোছা (বিরতির পর আবার শুরুতে, ৭.৬.৩)।
   ডাকনেওয়ালার ব্যবহার: f=spFix(raw); if(f && gate.ok(f.t)) এগোও। ছাঁকনির আগে নয়, spFix-এর পরে, কারণ অবৈধ বিন্দু যেন স্মৃতি না সরায়।
   কিছু লেখে না, ত্রুটি ছোড়ে না। সংরক্ষণের ঘনত্ব (প্রতি ২ সেকেন্ডে একটি, ৭.১.২-এর আনুমানিক হিসাব) এই ধাপের কাজ নয়: ১ সেকেন্ডে রাখা বিন্দু বেশি হলে spLimitPts (৭.১.৩) সমানভাবে পাতলা করে। */
var SP_RATE_GAP=1000,SP_RATE_BACK=60000;

function spRateOk(last,t,gap){
if(typeof t!=="number"||!isFinite(t))return false;
if(typeof last!=="number"||!isFinite(last))return true;
if(!(typeof gap==="number"&&isFinite(gap)&&gap>0))gap=SP_RATE_GAP;
if(t<=last)return last-t>SP_RATE_BACK;
return t-last>=gap}

function spGate(gap){
var last=null;
if(!(typeof gap==="number"&&isFinite(gap)&&gap>0))gap=SP_RATE_GAP;
return {
ok:function(t){if(!spRateOk(last,t,gap))return false;last=t;return true},
last:function(){return last},
reset:function(){last=null}}}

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
spRoutePaint(P)}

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
