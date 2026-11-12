/* আমার কাজ · speedo-gpx.js — ট্রিপ GPX ফাইল হিসেবে নামানো (ধাপ ৭.১২.৩)
   GPX = জিপিএস পথের সাধারণ ফাইল (XML)। Google Earth, Strava, Garmin, Komoot, GPX Viewer ইত্যাদি সবই খোলে।
   নির্ভর করে (সবই ঐচ্ছিক, না থাকলে নিজস্ব বিকল্প): speedo.js-এর spCleanTrip, spCleanPts, spPtsLoad, spSplitPts, spModeBn, spEl, spErr।
   লোড হবে speedo.js-এর পরে (index.html ও sw.js-এ জোড়া হবে ৭.১৩.৪-এ, এখনো কোথাও জোড়া হয়নি)। স্পিডোমিটারের বিস্তারিত পর্দা (spDetail) ফাংশনটি থাকলেই বোতাম বসায়।

   ফাইলের গঠন (GPX 1.1):
     metadata  নাম, নোট, ট্রিপ শুরুর সময়।
     trk       একটিই। name = ট্রিপের নাম (না থাকলে "আমার ট্রিপ"), desc = বাহন + নোট, type = বাহনের ইংরেজি আইডি (walk, bus ...)।
     trkseg    পথের ফাঁক (রেকর্ড-না-হওয়া সময়, ৭.৬.৮) যেখানে, সেখানে নতুন trkseg, তাই অ্যাপ সেই ফাঁকে সোজা রেখা টানে না, দূরত্বও ধরে না।
     trkpt     lat, lon, time (ইউটিসি, ISO ৮৬০১)। গতি থাকলে extensions-এ Garmin TrackPointExtension-এর speed (মি/সে)।
   উচ্চতা (ele) নেই: ফোনে উচ্চতা রাখা হয় না (৭.১২.৭-এ আলাদা ধাপ)।

   গোপনীয়তা: ফাইলে সঠিক অবস্থান থাকে। এটি শুধু ফোনে নামে, অ্যাপ কোথাও পাঠায় না। অন্য কাউকে দিলে সে আপনার পথ দেখবে, বোতামের নিচের লেখায় তা বলা আছে। */

var GX_NS="http://www.topografix.com/GPX/1/1",GX_TPX="http://www.garmin.com/xmlschemas/TrackPointExtension/v1";
var GX_TXT={btn:"GPX ফাইল নামান",hint:"ফাইলে পথের সঠিক অবস্থান থাকে। এটি শুধু আপনার ফোনে নামে, কোথাও পাঠানো হয় না। অন্য কাউকে দিলে সে আপনার পথ দেখতে পাবে।",title:"আমার ট্রিপ",
 ok:"GPX ফাইল নামানো হয়েছে: ",opened:"ফাইলটি নতুন ট্যাবে খুলেছে, সেখান থেকে সংরক্ষণ করুন।",
 bad:"এই ট্রিপ থেকে ফাইল বানানো গেল না।",nopts:"এই ট্রিপের পথের বিন্দু ফোনে নেই (জায়গা বাঁচাতে পুরোনো পথ মোছা হয়ে থাকতে পারে), তাই GPX বানানো যায় না।",
 nodoc:"এই পাতা থেকে ফাইল নামানো যাচ্ছে না।",nourl:"ফাইল বানাতে ব্রাউজারে জায়গা পাওয়া গেল না।",blocked:"ব্রাউজার ডাউনলোড আটকে দিয়েছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।",error:"ফাইল নামাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"};
var GX_MIME="application/gpx+xml";

function gxErr(w,e){try{if(typeof spErr==="function")spErr(w,e);else if(typeof logErr==="function")logErr(w,e)}catch(x){}}

/* XML-এর জন্য লেখা নিরাপদ করা: & < > " ' বদলানো, XML-এ অবৈধ নিয়ন্ত্রণ অক্ষর বাদ */
function gxEsc(v){
return String(v===null||v===undefined?"":v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,"")
.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}

/* ms → "2026-11-12T10:05:03Z" (ইউটিসি, মিলিসেকেন্ড ছাড়া)। ভুল হলে "" */
function gxIso(ms){
if(typeof ms!=="number"||!isFinite(ms))return "";
var d=new Date(ms);if(isNaN(d.getTime()))return "";
return d.toISOString().replace(/\.\d{3}Z$/,"Z")}

/* স্থানাঙ্ক লেখা: ৬ দশমিক ঘর (~০.১ মি), অকারণ শূন্য ছাড়া */
function gxNum(v,dec){return String(Math.round(v*Math.pow(10,dec))/Math.pow(10,dec))}

/* পথ ফাঁক ধরে ভাঙা। spSplitPts থাকলে সেটি, না থাকলে একটি টুকরো */
function gxSegs(pts,gp){
try{
if(typeof spSplitPts==="function"){var r=spSplitPts(pts,gp);if(Array.isArray(r))return r.filter(function(s){return Array.isArray(s)&&s.length})}
}catch(e){gxErr("GPX-এর পথ ভাঙা",e)}
return pts.length?[pts]:[]}

/* gxBuild(trip, pts) → GPX লেখা (স্ট্রিং) অথবা null (ট্রিপ ভুল বা একটিও বৈধ বিন্দু নেই)। ইনপুট বদলায় না, ত্রুটি ছোড়ে না।
   pts = পথের বিন্দু [অক্ষাংশ, দ্রাঘিমাংশ, সময়(শুরু থেকে সেকেন্ড), গতি?] (spPtsLoad যেমন দেয়) */
function gxBuild(trip,pts){
try{
var c=typeof spCleanTrip==="function"?spCleanTrip(trip):(trip&&typeof trip==="object"&&typeof trip.s==="number"?trip:null);
if(!c||typeof c.s!=="number")return null;
var P=typeof spCleanPts==="function"?spCleanPts(pts):(Array.isArray(pts)?pts:[]);
if(!P.length)return null;
var segs=gxSegs(P,c.gp);
if(!segs.length)return null;
var name=c.n||GX_TXT.title,bits=[];
var mb=c.m&&typeof spModeBn==="function"?spModeBn(c.m):"";
if(mb)bits.push(mb);if(c.c)bits.push(c.c);
var desc=bits.join(" · ");
var o=['<?xml version="1.0" encoding="UTF-8"?>',
'<gpx version="1.1" creator="আমার কাজ" xmlns="'+GX_NS+'" xmlns:gpxtpx="'+GX_TPX+'">',
'<metadata><name>'+gxEsc(name)+'</name>'+(desc?'<desc>'+gxEsc(desc)+'</desc>':'')+'<time>'+gxIso(c.s)+'</time></metadata>',
'<trk><name>'+gxEsc(name)+'</name>'+(desc?'<desc>'+gxEsc(desc)+'</desc>':'')+(c.m?'<type>'+gxEsc(c.m)+'</type>':'')];
segs.forEach(function(sg){
o.push('<trkseg>');
sg.forEach(function(p){
var t=gxIso(c.s+p[2]*1000);
var s='<trkpt lat="'+gxNum(p[0],6)+'" lon="'+gxNum(p[1],6)+'">'+(t?'<time>'+t+'</time>':'');
if(p.length>3&&typeof p[3]==="number"&&isFinite(p[3]))s+='<extensions><gpxtpx:TrackPointExtension><gpxtpx:speed>'+gxNum(p[3],1)+'</gpxtpx:speed></gpxtpx:TrackPointExtension></extensions>';
o.push(s+'</trkpt>')});
o.push('</trkseg>')});
o.push('</trk>','</gpx>');
return o.join("\n")}
catch(e){gxErr("GPX বানানো",e);return null}}

/* ফাইলের নাম: শুধু ইংরেজি অক্ষর-অঙ্ক (বাংলা নাম ফাইলে ভাঙতে পারে), স্থানীয় সময়ে: amar-kaj-bus-20261112-1005.gpx */
function gxFileName(trip){
try{
var s=trip&&typeof trip.s==="number"&&isFinite(trip.s)?trip.s:Date.now();
var d=new Date(s),p=function(n){return n<10?"0"+n:String(n)};
var m=trip&&typeof trip.m==="string"&&/^[a-z]{2,12}$/.test(trip.m)?trip.m+"-":"";
return "amar-kaj-"+m+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+"-"+p(d.getHours())+p(d.getMinutes())+".gpx"}
catch(e){return "amar-kaj-trip.gpx"}}

/* gxDownload(trip, opts) → {ok, status, reason, name, count, msg}। ত্রুটি ছোড়ে না।
   opts.getPts ফাংশন (id → বিন্দু), না দিলে spPtsLoad। opts.pts সরাসরি বিন্দু দিলে সেটিই। */
function gxDownload(trip,opts){
var r={ok:false,status:"failed",reason:"error",name:"",count:0,msg:GX_TXT.error};
function fin(ok,key){r.ok=ok;r.status=ok?key:"failed";r.reason=key;r.msg=ok?(key==="opened"?GX_TXT.opened:GX_TXT.ok+r.name):(GX_TXT[key]||GX_TXT.error);return r}
var u=null;
try{
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var c=typeof spCleanTrip==="function"?spCleanTrip(trip):null;
if(!c)return fin(false,"bad");
var pts=[];
if(Array.isArray(o.pts))pts=o.pts;
else{
var get=typeof o.getPts==="function"?o.getPts:(typeof spPtsLoad==="function"?spPtsLoad:null);
if(get){try{var g=get(c.id);if(Array.isArray(g))pts=g}catch(x){gxErr("GPX-এর জন্য পথ পড়া",x)}}}
var txt=gxBuild(c,pts);
if(!txt)return fin(false,pts.length?"bad":"nopts");
r.count=(typeof spCleanPts==="function"?spCleanPts(pts):pts).length;
r.name=gxFileName(c);
if(typeof document==="undefined"||!document||typeof document.createElement!=="function"||typeof Blob==="undefined")return fin(false,"nodoc");
var b=new Blob([txt],{type:GX_MIME});
if(typeof URL==="undefined"||!URL||typeof URL.createObjectURL!=="function")return fin(false,"nourl");
u=URL.createObjectURL(b);
if(typeof u!=="string"||u.indexOf("blob:")!==0)return fin(false,"nourl");
var a=document.createElement("a");
var drop=function(ms){
var url=u;u=null;
var go=function(){try{URL.revokeObjectURL(url)}catch(x){}};
if(ms>0&&typeof setTimeout==="function")setTimeout(go,ms);else go()};
if(a&&"download" in a){
a.href=u;a.download=r.name;a.rel="noopener";
if(a.style)a.style.display="none";
var host=document.body||document.documentElement;
if(host&&typeof host.appendChild==="function")host.appendChild(a);
try{a.click()}
finally{try{if(a.parentNode&&typeof a.parentNode.removeChild==="function")a.parentNode.removeChild(a)}catch(x){}}
fin(true,"ok");drop(4000);return r}
var w=typeof window!=="undefined"&&window&&typeof window.open==="function"?window.open(u,"_blank"):null;
if(!w){fin(false,"blocked");drop(0);return r}
fin(true,"opened");drop(60000);return r}
catch(e){
gxErr("GPX নামানো",e);
if(u){try{URL.revokeObjectURL(u)}catch(x){}}
return fin(false,"error")}}

/* gxRow(trip, opts) → {root, btn, hint, msg} অথবা null (পর্দা নেই)। বিস্তারিত পর্দায় বসে।
   trip = ট্রিপ, অথবা ফাংশন (ক্লিকের সময়ের সর্বশেষ ট্রিপ ফেরত দেয়, নাম বদলালে ফাইলে নতুন নাম যাবে)। opts = gxDownload-এর opts। */
function gxRow(trip,opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var mk=typeof spEl==="function"?spEl:function(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
var root=mk("div","sp-det-gpx");
var btn=mk("button","sp-end sp-det-gpxbtn",GX_TXT.btn);btn.type="button";
var hint=mk("small","sp-det-gpxhint",GX_TXT.hint);
var msg=mk("p","sp-det-msg","");msg.hidden=true;
root.appendChild(btn);root.appendChild(hint);root.appendChild(msg);
btn.addEventListener("click",function(){
try{
var t=typeof trip==="function"?trip():trip;
var r=gxDownload(t,opts);
msg.textContent=r.msg;msg.hidden=!r.msg}
catch(e){gxErr("GPX বোতাম",e);msg.textContent=GX_TXT.error;msg.hidden=false}});
return {root:root,btn:btn,hint:hint,msg:msg}}
catch(e){gxErr("GPX সারি",e);return null}}
