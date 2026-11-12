/* আমার কাজ · speedo.js — জিপিএস স্পিডোমিটার
   ধাপ ৭.১.১: একটি ট্রিপের গঠন (একটি ট্রিপ = একটি রো)।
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
