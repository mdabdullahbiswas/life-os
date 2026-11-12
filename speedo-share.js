/* আমার কাজ · speedo-share.js — ট্রিপের ছবি শেয়ার (ধাপ ৭.১২.২)
   ভাগ ১: ক্যানভাসে আলাদা শেয়ার কার্ড রেন্ডার (shCardMake)। অ্যাপের নাম ও লোগো, ট্রিপের নাম ও তারিখ, মোড, মোট দূরত্ব, সময়, সর্বোচ্চ গতি ও গড় গতি।
   ভাগ ২.১ (shBounds, স্থানাঙ্ক বাউন্ডারি) তৈরি; ২.২ (shRouteFit, স্কেল ও মাঝে বসানো) তৈরি; ২.৩ (shRouteDraw/shRouteHook, পথ আঁকা) তৈরি; ২.৪ (shRouteMarkers, শুরু-শেষের মার্কার) তৈরি, ভাগ ২ সম্পূর্ণ। ভাগ ৩ (PNG ব্লব), ভাগ ৪ (শেয়ার/ডাউনলোড) এই ফাইলেই পরে যোগ হবে।
   নির্ভর করে (সবই ঐচ্ছিক, না থাকলে নিজস্ব বিকল্প): speedo.js-এর spCleanTrip, spSumMain, spModeBn, spModeColor, spCfgLoad, spBn; speedo-art.js-এর sgFmtDist, sgFmtSpeed, sgFmtTime।
   লোড হবে speedo.js ও speedo-art.js-এর পরে (index.html ও sw.js-এ জোড়া হবে ৭.১৩.৪-এ, এখনো কোথাও জোড়া হয়নি)।

   ───── ধাপ ৭.১২.২ ভাগ ১: শেয়ার কার্ড ─────
   shCardMake(trip, opts) → {canvas, w, h, size, route:{x,y,w,h}, data} অথবা null (ট্রিপ ভুল, পর্দা নেই, ক্যানভাস বানানো বা আঁকা গেল না)। ত্রুটি ছোড়ে না।
     trip       একটি ট্রিপের রো (spCleanTrip দিয়ে পরিষ্কার হয়, ইনপুট বদলায় না)।
     opts.size  "story" (১০৮০×১৯২০, ইনস্টাগ্রাম স্টোরি, শুরুর মান) বা "square" (১০৮০×১০৮০)। অন্য কিছু হলে story।
     opts.unit  "kmh" বা "mph"; না দিলে সেটিং (spCfgLoad().un), তাও না থাকলে kmh।
     opts.panel false দিলে পথের জায়গার প্যানেল আঁকা হয় না (পথ নেই এমন ট্রিপের জন্য, ভাগ ২ ব্যবহার করবে)। শুরুর মান: আঁকা হয়।
     opts.route ফাংশন (ctx, box, data), ঐচ্ছিক: প্যানেলের ভেতরে ডাকা হয়, box = {x,y,w,h} (ক্যানভাসের পিক্সেলে, প্যানেলের কিনারা থেকে ভেতরে সরানো)। ভাগ ২-এর পথ আঁকা এখানেই বসবে। ত্রুটি ছুড়লে ধরা পড়ে, কার্ড বাকিটা ঠিকই আঁকা থাকে।
     opts.canvas পরীক্ষার জন্য: তৈরি ক্যানভাস দেওয়া যায়। না দিলে document.createElement("canvas")।
   ক্যানভাসের মাপ ছবির আসল পিক্সেল (devicePixelRatio ধরা হয় না), কারণ ছবি ফাইল হয়ে বের হবে (ভাগ ৩)।
   লেখা কাটা পড়ে না: লম্বা নাম ও বড় সংখ্যা জায়গায় না ধরলে ছোট হয় (shFit), তারপরও না ধরলে শেষে "…"।
   যে তথ্য নেই (দূরত্ব, গতি ইত্যাদি) সেখানে "—"; কোনো তথ্য বানিয়ে বসানো হয় না।
   shCardData(trip, opts) → কার্ডের সব লেখা ও রং, কিছু আঁকে না (পরীক্ষা সহজ)। shCardLayout(size) → জায়গার ভাগ। shFit, shRRect, shMix, shRgba ছোট সহায়ক। */

var SH_SIZES={story:{w:1080,h:1920},square:{w:1080,h:1080}};
var SH_BASE="#12101c",SH_ACCENT="#6b4fd8",SH_INK="#f4f1ff",SH_MUTE="#a9a3c2",SH_LINE="rgba(255,255,255,0.14)";
var SH_SERIF='"Noto Serif Bengali","SolaimanLipi",Inter,serif';
var SH_SANS='Inter,"Noto Sans Bengali","Noto Serif Bengali","SolaimanLipi",sans-serif';
var SH_DASH="—";
var SH_TXT={app:"আমার কাজ",sub:"স্পিডোমিটার",dist:"মোট দূরত্ব",time:"সময়",max:"সর্বোচ্চ গতি",avg:"গড় গতি",title:"আমার ট্রিপ",none:"ঠিক হয়নি"};
var SH_MONTH=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
var SH_DIG="০১২৩৪৫৬৭৮৯";

function shErr(w,e){try{if(typeof logErr==="function")logErr(w,e)}catch(x){}}
function shBn(v){return String(v).replace(/[0-9]/g,function(d){return SH_DIG.charAt(+d)})}
function shHexOk(c){return typeof c==="string"&&/^#[0-9a-fA-F]{6}$/.test(c)}

/* ───── রং সহায়ক ───── */
function shRgb(hex){
if(!shHexOk(hex))hex=SH_ACCENT;
return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]}
/* rgba(r,g,b,a): a ০..১-এর বাইরে গেলে সীমায় আনা */
function shRgba(hex,a){
var c=shRgb(hex),n=typeof a==="number"&&isFinite(a)?Math.max(0,Math.min(1,a)):1;
return "rgba("+c[0]+","+c[1]+","+c[2]+","+(Math.round(n*1000)/1000)+")"}
/* দুই রং মেশানো: t=০ → a, t=১ → b; ফেরত #rrggbb */
function shMix(a,b,t){
var x=shRgb(a),y=shRgb(b),k=typeof t==="number"&&isFinite(t)?Math.max(0,Math.min(1,t)):0;
function h(i){var n=Math.round(x[i]+(y[i]-x[i])*k).toString(16);return n.length<2?"0"+n:n}
return "#"+h(0)+h(1)+h(2)}

/* ───── জায়গার ভাগ (সব পিক্সেলে) ─────
   প্রতিটি ভাগ {x,y,w,h}। পথের জায়গা (route) ভাগ ২-এর জন্য রাখা, প্যানেলের বাইরের মাপ। */
function shSizeKey(k){return k==="square"?"square":"story"}
function shCardLayout(size){
var k=shSizeKey(size),S=SH_SIZES[k],m=80,W=S.w-2*m;
if(k==="square")return {size:k,w:S.w,h:S.h,m:m,
head:{x:m,y:56,w:W,h:84},title:{x:m,y:160,w:W,h:96},hero:{x:m,y:276,w:W,h:190},
route:{x:m,y:490,w:W,h:310},stats:{x:m,y:830,w:W,h:130},foot:{x:m,y:990,w:W,h:44},
f:{title:50,chip:28,heroLb:28,heroNum:170,heroUnit:56,stNum:46,stLb:24,app:34,sub:22,date:26}};
return {size:k,w:S.w,h:S.h,m:m,
head:{x:m,y:96,w:W,h:96},title:{x:m,y:250,w:W,h:130},hero:{x:m,y:430,w:W,h:360},
route:{x:m,y:830,w:W,h:600},stats:{x:m,y:1480,w:W,h:230},foot:{x:m,y:1780,w:W,h:56},
f:{title:72,chip:32,heroLb:34,heroNum:270,heroUnit:84,stNum:60,stLb:28,app:40,sub:26,date:30}}}

/* ───── কার্ডের লেখা ও রং (কিছু আঁকে না) ───── */
function shDateText(ms){
var d=new Date(ms);
if(isNaN(d.getTime()))return "";
return shBn(d.getDate())+" "+SH_MONTH[d.getMonth()]+" "+shBn(d.getFullYear())}

function shDistTxt(m,un){
if(!(typeof m==="number"&&isFinite(m)&&m>0))return null;
if(typeof sgFmtDist==="function"){var r=sgFmtDist(m,un);if(r&&r.n)return r}
return un==="mph"?{n:shBn((m/1609.344).toFixed(2)),u:"মাইল"}:m<999.5?{n:shBn(Math.round(m)),u:"মিটার"}:{n:shBn((m/1000).toFixed(m<10000?2:1)),u:"কিমি"}}

function shSpeedTxt(ms,un){
if(!(typeof ms==="number"&&isFinite(ms)&&ms>0))return null;
if(typeof sgFmtSpeed==="function"){var r=sgFmtSpeed(ms,un);if(r&&r.n)return r}
var mph=un==="mph",v=ms*(mph?3600/1609.344:3.6);
return {n:shBn(v.toFixed(v<100?1:0)),u:mph?"মাইল/ঘণ্টা":"কিমি/ঘণ্টা"}}

function shTimeTxt(s){
if(!(typeof s==="number"&&isFinite(s)&&s>0))return null;
if(typeof sgFmtTime==="function"){var r=sgFmtTime(s);if(r)return r}
s=Math.floor(s);var h=Math.floor(s/3600),mi=Math.floor(s%3600/60),se=s%60;
function p(n){return n<10?"0"+n:String(n)}
return shBn(h>0?h+":"+p(mi)+":"+p(se):p(mi)+":"+p(se))}

/* মোট সময় (সেকেন্ড): চলার + থামার; দুটোই না থাকলে শুরু-শেষের ব্যবধান; তাও না হলে 0 */
function shTotalSec(c){
var t=(c.mv||0)+(c.pz||0);
if(t>0)return t;
return c.e&&c.e>c.s?Math.round((c.e-c.s)/1000):0}

function shModeKey(c){
if(typeof spSumMain==="function"){try{var m=spSumMain(c);if(m)return m}catch(e){shErr("শেয়ার কার্ডের মোড",e)}}
return typeof spModeOk==="function"&&spModeOk(c.m)?c.m:null}

function shCardData(trip,opts){
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var c=typeof spCleanTrip==="function"?spCleanTrip(trip):null;
if(!c)return null;
var un=o.unit==="mph"||o.unit==="kmh"?o.unit:(typeof spCfgLoad==="function"?(spCfgLoad()||{}).un:null);
un=un==="mph"?"mph":"kmh";
var mk=shModeKey(c),col=mk&&typeof spModeColor==="function"?spModeColor(mk):"";
if(!shHexOk(col))col=SH_ACCENT;
var d=shDistTxt(c.d,un),tm=shTimeTxt(shTotalSec(c)),mx=shSpeedTxt(c.x,un);
var avgMs=c.d>0&&c.mv>0?c.d/c.mv:0,av=shSpeedTxt(avgMs,un);
return {un:un,color:col,
title:c.n||SH_TXT.title,
date:shDateText(c.s),
modeKey:mk,
mode:mk&&typeof spModeBn==="function"?spModeBn(mk):(mk?mk:SH_TXT.none),
dist:d?{n:d.n,u:d.u}:{n:SH_DASH,u:""},
stats:[
{lb:SH_TXT.time,n:tm||SH_DASH,u:""},
{lb:SH_TXT.max,n:mx?mx.n:SH_DASH,u:mx?mx.u:""},
{lb:SH_TXT.avg,n:av?av.n:SH_DASH,u:av?av.u:""}]}}

/* ───── আঁকার সহায়ক ───── */
function shRRect(c,x,y,w,h,r){
r=Math.max(0,Math.min(r,w/2,h/2));
c.beginPath();c.moveTo(x+r,y);
c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r);
c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);
c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);
c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);
c.closePath()}

/* লেখা জায়গায় না ধরলে ছোট করা: ফেরত {size, text}। min মাপেও না ধরলে শেষে "…" দিয়ে কাটা */
function shFit(c,text,maxW,size,weight,family,minSize){
text=String(text);
var min=typeof minSize==="number"&&minSize>0?minSize:Math.max(12,Math.round(size*0.55)),s=size;
function w(){c.font=weight+" "+s+"px "+family;return c.measureText(text).width}
while(s>min&&w()>maxW)s-=2;
if(s<min)s=min;
if(w()<=maxW)return {size:s,text:text};
var t=text;
while(t.length>1&&(function(){c.font=weight+" "+s+"px "+family;return c.measureText(t+"…").width})()>maxW)t=t.slice(0,-1);
return {size:s,text:t.trim()+"…"}}

function shText(c,text,x,y,size,weight,family,color,align,maxW){
var f=maxW>0?shFit(c,text,maxW,size,weight,family):{size:size,text:String(text)};
c.font=weight+" "+f.size+"px "+family;c.fillStyle=color;c.textAlign=align||"left";c.textBaseline="alphabetic";
c.fillText(f.text,x,y);
return f}

/* ───── লোগো: গোল পটভূমি, নীল চাপ, কমলা কাঁটা (index.html-এর স্পিডোমিটার আইকনের মতো) ───── */
function shLogo(c,cx,cy,r){
c.save();
c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fillStyle="rgba(255,255,255,0.10)";c.fill();
var k=r/16;
c.lineCap="round";
c.beginPath();c.arc(cx,cy+2.4*k,9*k,Math.PI*0.88,Math.PI*2.12,false);
c.strokeStyle="#60a5fa";c.lineWidth=2.6*k;c.stroke();
c.beginPath();c.moveTo(cx,cy+4*k);c.lineTo(cx+5*k,cy-3*k);
c.strokeStyle="#fb923c";c.lineWidth=2.4*k;c.stroke();
c.beginPath();c.arc(cx,cy+4*k,2*k,0,Math.PI*2);c.fillStyle="#f4f1ff";c.fill();
c.restore()}

/* ───── পটভূমি: গাঢ় রং, মোডের রঙের আভা ওপরের ডানে, নিচে হালকা ঘনত্ব ───── */
function shBackground(c,L,col){
var g=c.createLinearGradient(0,0,L.w*0.4,L.h);
g.addColorStop(0,shMix(SH_BASE,col,0.22));
g.addColorStop(0.55,shMix(SH_BASE,col,0.07));
g.addColorStop(1,SH_BASE);
c.fillStyle=g;c.fillRect(0,0,L.w,L.h);
var rg=c.createRadialGradient(L.w*0.92,L.h*0.04,0,L.w*0.92,L.h*0.04,L.w*0.85);
rg.addColorStop(0,shRgba(col,0.42));rg.addColorStop(1,shRgba(col,0));
c.fillStyle=rg;c.fillRect(0,0,L.w,L.h)}

/* ───── কার্ডের অংশগুলো ───── */
function shDrawHead(c,L,D){
var b=L.head,F=L.f,r=b.h*0.42,cy=b.y+b.h/2;
shLogo(c,b.x+r,cy,r);
var tx=b.x+r*2+22;
shText(c,SH_TXT.app,tx,cy-2,F.app,"600",SH_SERIF,SH_INK,"left",b.w*0.5);
shText(c,SH_TXT.sub,tx,cy+F.sub+6,F.sub,"400",SH_SANS,SH_MUTE,"left",b.w*0.5);
if(D.date)shText(c,D.date,b.x+b.w,cy+F.date*0.35,F.date,"400",SH_SANS,SH_MUTE,"right",b.w*0.42)}

function shDrawTitle(c,L,D){
var b=L.title,F=L.f;
var chipH=F.chip+30,chipY=b.y+b.h-chipH;
/* ট্রিপের নাম */
shText(c,D.title,b.x,b.y+F.title,F.title,"600",SH_SERIF,SH_INK,"left",b.w);
/* মোডের চিপ: মোডের রঙের ফোঁটা + নাম */
c.font="600 "+F.chip+"px "+SH_SANS;
var tw=Math.min(c.measureText(D.mode).width,b.w*0.6),cw=tw+F.chip+64;
shRRect(c,b.x,chipY,cw,chipH,chipH/2);
c.fillStyle=shRgba(D.color,0.22);c.fill();
c.lineWidth=2;c.strokeStyle=shRgba(D.color,0.65);c.stroke();
c.beginPath();c.arc(b.x+chipH*0.55,chipY+chipH/2,F.chip*0.26,0,Math.PI*2);c.fillStyle=D.color;c.fill();
shText(c,D.mode,b.x+chipH*0.55+F.chip*0.26+16,chipY+chipH/2+F.chip*0.35,F.chip,"600",SH_SANS,SH_INK,"left",b.w*0.6)}

/* মূল সংখ্যা: দূরত্ব, বড় করে। সংখ্যা ও একক এক সারিতে, একক ছোট ও নিচের রেখায় */
function shDrawHero(c,L,D){
var b=L.hero,F=L.f;
shText(c,SH_TXT.dist,b.x,b.y+F.heroLb,F.heroLb,"400",SH_SANS,SH_MUTE,"left",b.w);
var unit=D.dist.u,gap=unit?24:0;
c.font="600 "+F.heroUnit+"px "+SH_SERIF;
var uw=unit?c.measureText(unit).width:0;
var f=shFit(c,D.dist.n,b.w-uw-gap,F.heroNum,"600",SH_SERIF,Math.round(F.heroNum*0.4));
c.font="600 "+f.size+"px "+SH_SERIF;
var nw=c.measureText(f.text).width;
var base=b.y+b.h-Math.round(F.heroNum*0.12);
c.fillStyle=SH_INK;c.textAlign="left";c.textBaseline="alphabetic";c.fillText(f.text,b.x,base);
if(unit){
var us=Math.min(F.heroUnit,Math.round(f.size*0.34)+14);
c.font="600 "+us+"px "+SH_SERIF;c.fillStyle=D.color===SH_ACCENT?"#b6a4ff":shMix(D.color,"#ffffff",0.45);
c.fillText(unit,b.x+nw+gap,base)}}

/* পথের জায়গার প্যানেল (ভাগ ২ এর ভেতরে আঁকবে)। ফেরত: ভেতরের box */
function shDrawPanel(c,L,D){
var b=L.route,pad=Math.round(b.h>400?28:20);
shRRect(c,b.x,b.y,b.w,b.h,36);
c.fillStyle="rgba(255,255,255,0.05)";c.fill();
c.lineWidth=2;c.strokeStyle=SH_LINE;c.stroke();
return {x:b.x+pad,y:b.y+pad,w:b.w-2*pad,h:b.h-2*pad}}

function shDrawStats(c,L,D){
var b=L.stats,F=L.f,n=D.stats.length,cw=b.w/n,i;
c.strokeStyle=SH_LINE;c.lineWidth=2;
c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+b.w,b.y);c.stroke();
for(i=0;i<n;i++){
var s=D.stats[i],x=b.x+cw*i+(i?28:0),w=cw-(i?28:0)-(i<n-1?28:0);
if(i){c.beginPath();c.moveTo(b.x+cw*i,b.y+28);c.lineTo(b.x+cw*i,b.y+b.h-8);c.stroke()}
shText(c,s.lb,x,b.y+28+F.stLb,F.stLb,"400",SH_SANS,SH_MUTE,"left",w);
var ny=b.y+28+F.stLb+18+F.stNum;
var f=shText(c,s.n,x,ny,F.stNum,"600",SH_SERIF,SH_INK,"left",w);
if(s.u)shText(c,s.u,x,ny+Math.round(F.stLb*1.35),Math.round(F.stLb*0.92),"400",SH_SANS,SH_MUTE,"left",w)}}

function shDrawFoot(c,L,D){
var b=L.foot;
c.fillStyle=shRgba(D.color,0.9);
shRRect(c,b.x,b.y+b.h/2-3,72,6,3);c.fill();
shText(c,SH_TXT.app+" · "+SH_TXT.sub,b.x+b.w,b.y+b.h/2+L.f.sub*0.35,L.f.sub,"400",SH_SANS,SH_MUTE,"right",b.w-110)}

/* ───── ধাপ ৭.১২.২ ভাগ ২.১: স্থানাঙ্ক বাউন্ডারি (Bounding Box) ─────
   shBounds(pts) → {minLat,maxLat,minLng,maxLng,n,dLat,dLng,cLat,cLng,wM,hM} অথবা null (একটিও বৈধ বিন্দু নেই)। কিছু আঁকে না, ত্রুটি ছোড়ে না, ইনপুট বদলায় না।
     pts   বিন্দুর তালিকা। দুই রকম বিন্দুই চলে: ফোনে রাখা [অক্ষাংশ, দ্রাঘিমাংশ, সময়, গতি] (spPtsLoad) ও spPtOut-এর {lat,lng}। দুই রকম মেশানোও যায়।
     বাদ পড়ে: সংখ্যা নয়, সীমার (-৯০..৯০, -১৮০..১৮০) বাইরে, বা ঠিক ০,০ (ফোনের ভুল মান, spCleanPt-এর মতোই)। n = কতটি বৈধ বিন্দু গোনা হলো।
     dLat, dLng  বিস্তার (ডিগ্রিতে, max - min)। cLat, cLng  বাউন্ডারির মাঝের বিন্দু।
     wM, hM  এলাকার চওড়া (পূর্ব-পশ্চিম) ও উঁচু (উত্তর-দক্ষিণ) মিটারে, মাঝের অক্ষাংশে cos ধরে: দ্রাঘিমাংশের ১ ডিগ্রি মেরুর দিকে ছোট হয়, তাই ২.২-এর স্কেলে ডিগ্রি নয়, এই মিটার ব্যবহার হবে। একটি বিন্দু বা সব বিন্দু এক জায়গায় হলে wM = hM = 0 (ডাকনেওয়ালা ভাগ ২.২-এ শূন্য মাপ সামলাবে)।
     সীমা: আন্তর্জাতিক তারিখরেখা (±১৮০°) পেরোনো পথ আলাদা করে ধরা হয় না (বাংলাদেশের ট্রিপে অপ্রযোজ্য)। */
var SH_M_DEG=111320;
function shPtLL(p){
var la,lo;
if(Array.isArray(p)){la=p[0];lo=p[1]}
else if(p&&typeof p==="object"){la=p.lat;lo=p.lng}
else return null;
if(typeof la!=="number"||typeof lo!=="number"||!isFinite(la)||!isFinite(lo))return null;
if(la<-90||la>90||lo<-180||lo>180||(la===0&&lo===0))return null;
return [la,lo]}

function shBounds(pts){
try{
if(!Array.isArray(pts))return null;
var a=Infinity,b=-Infinity,c=Infinity,d=-Infinity,n=0;
for(var i=0;i<pts.length;i++){
var q=shPtLL(pts[i]);
if(!q)continue;
n++;
if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];
if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}
if(!n)return null;
var cl=(a+b)/2,cg=(c+d)/2,dl=b-a,dg=d-c;
return {minLat:a,maxLat:b,minLng:c,maxLng:d,n:n,dLat:dl,dLng:dg,cLat:cl,cLng:cg,
wM:dg*SH_M_DEG*Math.cos(cl*Math.PI/180),hM:dl*SH_M_DEG}}
catch(e){shErr("পথের বাউন্ডারি",e);return null}}

/* ───── ধাপ ৭.১২.২ ভাগ ২.২: স্কেল ও মাঝে বসানো (Scaling & Centering) ─────
   shRouteFit(bounds, box, opts) → {scale, cx, cy, cLat, cLng, kx, w, h, project} অথবা null (বাউন্ডারি বা box ভুল)। কিছু আঁকে না, ত্রুটি ছোড়ে না।
     bounds  shBounds-এর ফল (২.১)।
     box     {x,y,w,h} পিক্সেলে, শেয়ার কার্ডের প্যানেলের ভেতরের জায়গা (shCardMake-এর route hook-এর box)।
     opts.pad    box-এর কিনারা থেকে ভেতরে ফাঁক, পিক্সেলে। শুরুর মান box-এর ছোট দিকের ৮%, যাতে মোটা রেখা ও মার্কার কাটা না পড়ে। এত বড় দিলে যে জায়গা থাকে না, তখন সীমায় আনা হয়।
     opts.minM   পথের মাপের নিচের সীমা, মিটারে (শুরুর মান ৩০)। একটি বিন্দু বা খুব ছোট ঘোরাঘুরির পথ এর চেয়ে ছোট ধরলে অসীম বড় করে দেখানো হতো; এখন সর্বোচ্চ এই মাপের এলাকা পুরো জায়গা ভরে দেখায়।
   স্কেল (scale, পিক্সেল প্রতি মিটার) একটাই, দুই দিকেই সমান, তাই পথের আকার বেঁকে না: min(ভেতরের চওড়া ÷ পথের চওড়া মিটার, ভেতরের উচ্চতা ÷ পথের উচ্চতা মিটার)। পথ বাউন্ডারির মাঝের বিন্দু (cLat, cLng) ধরে box-এর ঠিক মাঝে (cx, cy) বসে, দুই দিকেই সমান ফাঁক রেখে।
   project(lat, lng) → {x, y} ক্যানভাসের পিক্সেলে। উত্তর ওপরে (y উল্টো), পূর্ব ডানে। দ্রাঘিমাংশের পার্থক্য kx (= cos মাঝের অক্ষাংশ) দিয়ে মিটারে আনা হয়, ২.১-এর wM-এর মতো। অবৈধ বিন্দুতে null।
   w, h = স্কেলের পর পথের আঁকা মাপ (পিক্সেলে, ফাঁক বাদে), ২.৩ ও ২.৪ চাইলে ব্যবহার করতে পারে। */
function shRouteFit(bd,box,opts){
try{
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
function num(v){return typeof v==="number"&&isFinite(v)}
if(!bd||typeof bd!=="object"||!num(bd.cLat)||!num(bd.cLng)||!num(bd.wM)||!num(bd.hM)||bd.wM<0||bd.hM<0)return null;
if(!box||typeof box!=="object"||!num(box.x)||!num(box.y)||!(box.w>0)||!(box.h>0))return null;
var pad=num(o.pad)&&o.pad>=0?o.pad:Math.round(Math.min(box.w,box.h)*0.08);
pad=Math.min(pad,Math.min(box.w,box.h)*0.45);
var minM=num(o.minM)&&o.minM>0?o.minM:30;
var iw=box.w-2*pad,ih=box.h-2*pad;
var ww=Math.max(bd.wM,minM),hh=Math.max(bd.hM,minM);
var sc=Math.min(iw/ww,ih/hh);
var cx=box.x+box.w/2,cy=box.y+box.h/2,kx=Math.cos(bd.cLat*Math.PI/180);
function project(lat,lng){
if(!num(lat)||!num(lng))return null;
return {x:cx+(lng-bd.cLng)*SH_M_DEG*kx*sc,y:cy-(lat-bd.cLat)*SH_M_DEG*sc}}
return {scale:sc,cx:cx,cy:cy,cLat:bd.cLat,cLng:bd.cLng,kx:kx,w:bd.wM*sc,h:bd.hM*sc,project:project}}
catch(e){shErr("পথের স্কেল",e);return null}}

/* ───── ধাপ ৭.১২.২ ভাগ ২.৩: ক্যানভাসে পাথ বা লাইন ড্র (Path Rendering) ─────
   shRouteSegs(pts, gaps) → [[[lat,lng],...], ...] পথের টুকরোর তালিকা। অবৈধ বিন্দু বাদ। gaps (spCleanGaps-এর মতো [[শুরু,শেষ],...] সেকেন্ডে, ট্রিপের শুরু থেকে) দিলে ও spSplitPts থাকলে ফাঁকের জায়গায় পথ ভাঙে, যাতে ফিরে আসার পর আগের বিন্দুর সঙ্গে ভুল সোজা রেখা না টানে (৭.৬.৮)। ফাঁক শুধু [lat,lng,সময়] বিন্দুতে কাজ করে ({lat,lng} বিন্দুতে সময় নেই, ভাঙা হয় না)। ত্রুটি ছোড়ে না, ইনপুট বদলায় না।
   shRouteDraw(c, fit, pts, opts) → {segs, lines, pts} অথবা null (c বা fit ভুল)। c = 2D context, fit = shRouteFit-এর ফল (২.২)। কার্ডের বাকি আঁকা বিগড়ায় না: শুরুতে save, শেষে restore।
     প্রতিটি টুকরো fit.project দিয়ে পিক্সেলে এনে moveTo + lineTo দিয়ে একটি রেখা। দুই স্তর: নিচে চওড়া হালকা আভা (glow), ওপরে আসল রেখা। কোণ ও মাথা গোল (lineJoin/lineCap round)।
     opts.color  রেখার রং #rrggbb (শুরুর মান শেয়ার কার্ডের অ্যাকসেন্ট), opts.width রেখার পুরুত্ব পিক্সেলে (শুরুর মান ৮), opts.gaps ফাঁকের তালিকা।
     একটির বেশি বিন্দু নেই এমন টুকরো আলাদা রেখা পায় না। পুরো পথে একটিও রেখা না হলে (একটি বিন্দু বা সব এক জায়গায়) মাঝে একটি ছোট বৃত্ত আঁকা হয়, যাতে কার্ড খালি না দেখায়।
     ফেরত: segs = টুকরোর সংখ্যা, lines = সত্যিই আঁকা রেখা, pts = ব্যবহৃত বিন্দু।
   shRouteHook(pts, gaps) → ফাংশন (c, box, D), shCardMake-এর opts.route-তে সরাসরি বসানো যায়: shBounds → shRouteFit → shRouteDraw, রং D.color। বৈধ বিন্দু না থাকলে কিছু আঁকে না। শেষে shRouteMarkers (২.৪) দিয়ে শুরু-শেষের মার্কার বসায়। */
function shRouteSegs(pts,gaps){
try{
if(!Array.isArray(pts))return [];
var good=[],i;
for(i=0;i<pts.length;i++){
var q=shPtLL(pts[i]);
if(!q)continue;
good.push(Array.isArray(pts[i])?pts[i]:q)}
if(!good.length)return [];
var hasT=good.every(function(p){return Array.isArray(p)&&typeof p[2]==="number"});
var parts=hasT&&gaps&&typeof spSplitPts==="function"?spSplitPts(good,gaps):[good];
if(!Array.isArray(parts)||!parts.length)parts=[good];
return parts.map(function(a){return a.map(function(p){var q=shPtLL(p);return [q[0],q[1]]})})}
catch(e){shErr("পথের টুকরো",e);return []}}

function shRouteDraw(c,fit,pts,opts){
try{
if(!c||typeof c.beginPath!=="function"||!fit||typeof fit.project!=="function")return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var col=shHexOk(o.color)?o.color:SH_ACCENT;
var w=typeof o.width==="number"&&isFinite(o.width)&&o.width>0?o.width:8;
var segs=shRouteSegs(pts,o.gaps),lines=0,n=0,i,k,paths=[];
for(i=0;i<segs.length;i++){
var path=[];
for(k=0;k<segs[i].length;k++){var p=fit.project(segs[i][k][0],segs[i][k][1]);if(p&&isFinite(p.x)&&isFinite(p.y))path.push(p)}
n+=path.length;
if(path.length>=2)paths.push(path)}
c.save();
try{
c.lineCap="round";c.lineJoin="round";
function stroke(ps,color,lw){
c.strokeStyle=color;c.lineWidth=lw;
for(var a=0;a<ps.length;a++){
c.beginPath();c.moveTo(ps[a][0].x,ps[a][0].y);
for(var b=1;b<ps[a].length;b++)c.lineTo(ps[a][b].x,ps[a][b].y);
c.stroke()}}
if(paths.length){
stroke(paths.map(function(x){return x}),shRgba(col,0.28),w*2.6);
stroke(paths,col,w);
lines=paths.length}
else if(n>=1){
var d=null;for(i=0;i<segs.length&&!d;i++)if(segs[i].length)d=fit.project(segs[i][0][0],segs[i][0][1]);
if(d){c.beginPath();c.arc(d.x,d.y,w*1.2,0,Math.PI*2);c.fillStyle=col;c.fill()}}}
finally{c.restore()}
return {segs:segs.length,lines:lines,pts:n}}
catch(e){shErr("পথ আঁকা",e);return null}}

function shRouteHook(pts,gaps){
return function(c,box,D){
var bd=shBounds(pts);
if(!bd)return;
var f=shRouteFit(bd,box,{});
if(!f)return;
var w=Math.max(5,Math.round(Math.min(box.w,box.h)*0.014));
shRouteDraw(c,f,pts,{color:D&&D.color,gaps:gaps,width:w});
shRouteMarkers(c,f,pts,{r:Math.max(9,Math.round(w*1.6))})}}

/* ───── ধাপ ৭.১২.২ ভাগ ২.৪: শুরু ও শেষের মার্কার (Start & End Markers) ─────
   shRouteMarkers(c, fit, pts, opts) → {start:{x,y}, end:{x,y}, same} অথবা null (c, fit ভুল বা একটিও বৈধ বিন্দু নেই)। কিছু ছোড়ে না, ইনপুট বদলায় না।
     শুরু = তালিকার প্রথম বৈধ বিন্দু (সবুজ বৃত্ত), শেষ = শেষ বৈধ বিন্দু (লাল বৃত্ত)। দুটোরই চারপাশে সাদা কিনারা, যাতে রেখা ও গাঢ় পটভূমিতে স্পষ্ট দেখায়। বিন্দু ট্রিপের সময়ের ক্রমে থাকা ধরা হয় (spPtsLoad তাই দেয়)।
     opts.r  বৃত্তের ব্যাসার্ধ পিক্সেলে (শুরুর মান ১১)।
     শুরু ও শেষ প্রায় এক জায়গায় হলে (ঘুরে এসে একই জায়গায় থামা, বা একটি বিন্দু; দূরত্ব < ২ × ব্যাসার্ধ) same: true। তখন শুরুর সবুজ বৃত্ত একটু বড় আঁকা হয় ও শেষের লাল তার ওপরে বসে, ফলে সবুজ বলয় দেখা যায় এবং দুটোই বোঝা যায়।
     আঁকা শুরু ও শেষ রেখার ওপরে হতে হয়, তাই shRouteDraw-এর পরে ডাকতে হবে (shRouteHook তাই করে)। save/restore মেলানো। */
var SH_START="#22c55e",SH_END="#ef4444";
function shRouteMarkers(c,fit,pts,opts){
try{
if(!c||typeof c.beginPath!=="function"||!fit||typeof fit.project!=="function"||!Array.isArray(pts))return null;
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var r=typeof o.r==="number"&&isFinite(o.r)&&o.r>0?o.r:11;
var a=null,b=null,i,q,p;
for(i=0;i<pts.length;i++){
q=shPtLL(pts[i]);
if(!q)continue;
p=fit.project(q[0],q[1]);
if(!p||!isFinite(p.x)||!isFinite(p.y))continue;
if(!a)a=p;
b=p}
if(!a)return null;
var dx=b.x-a.x,dy=b.y-a.y,same=Math.sqrt(dx*dx+dy*dy)<2*r;
function dot(pt,rad,col){
c.beginPath();c.arc(pt.x,pt.y,rad,0,Math.PI*2);
c.fillStyle=col;c.fill();
c.lineWidth=Math.max(2,rad*0.3);c.strokeStyle="#ffffff";c.stroke()}
c.save();
try{
dot(a,same?r*1.45:r,SH_START);
dot(b,r,SH_END)}
finally{c.restore()}
return {start:{x:a.x,y:a.y},end:{x:b.x,y:b.y},same:same}}
catch(e){shErr("শুরু-শেষের মার্কার",e);return null}}

/* ───── মূল ফাংশন ───── */
function shCardMake(trip,opts){
try{
var o=opts&&typeof opts==="object"&&!Array.isArray(opts)?opts:{};
var D=shCardData(trip,o);
if(!D)return null;
var L=shCardLayout(o.size);
var cv=o.canvas&&typeof o.canvas==="object"?o.canvas:(typeof document!=="undefined"&&document&&typeof document.createElement==="function"?document.createElement("canvas"):null);
if(!cv)return null;
cv.width=L.w;cv.height=L.h;
var c=typeof cv.getContext==="function"?cv.getContext("2d"):null;
if(!c)return null;
shBackground(c,L,D.color);
shDrawHead(c,L,D);
shDrawTitle(c,L,D);
shDrawHero(c,L,D);
var box={x:L.route.x,y:L.route.y,w:L.route.w,h:L.route.h};
if(o.panel!==false){
box=shDrawPanel(c,L,D);
if(typeof o.route==="function"){
c.save();
try{c.beginPath();c.rect(box.x,box.y,box.w,box.h);c.clip();o.route(c,{x:box.x,y:box.y,w:box.w,h:box.h},D)}
catch(e){shErr("শেয়ার কার্ডে পথের রেখা",e)}
c.restore()}}
shDrawStats(c,L,D);
shDrawFoot(c,L,D);
return {canvas:cv,w:L.w,h:L.h,size:L.size,route:box,data:D}}
catch(e){shErr("শেয়ার কার্ড আঁকা",e);return null}}
