/* আমার কাজ · speedo-share.js — ট্রিপের ছবি শেয়ার (ধাপ ৭.১২.২)
   ভাগ ১: ক্যানভাসে আলাদা শেয়ার কার্ড রেন্ডার (shCardMake)। অ্যাপের নাম ও লোগো, ট্রিপের নাম ও তারিখ, মোড, মোট দূরত্ব, সময়, সর্বোচ্চ গতি ও গড় গতি।
   ভাগ ২ (পথের রেখা আঁকা), ভাগ ৩ (PNG ব্লব), ভাগ ৪ (শেয়ার/ডাউনলোড) এই ফাইলেই পরে যোগ হবে।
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
