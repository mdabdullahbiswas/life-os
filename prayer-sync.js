/* আমার কাজ · prayer-sync.js — নামাজের টিক ও সেটিং এক ডিভাইস থেকে সব ডিভাইসে মেলানো (লগইন করা থাকলে)
   মেলানোর ইঞ্জিন এখন daysync.js-এ (dsMake); এই ফাইলে শুধু নামাজের নিজস্ব অংশ: কোন চাবিতে টিক থাকে, কোন সেটিং মেলে, কীভাবে ফোনে বসে।
   সার্ভারে বিশেষ আইডির রো থাকে:
     "__nz-২০২৬-১১-১১"  একটি দিনের সব টিক (ওয়াক্ত salat, কাজা qaza, নফল nafl, জুমা jm)
     "__nzs"            নামাজের সেটিং (জেলা/পদ্ধতি/আসর/মিনিট মেলানো = set, হিজরি মেলানো = hj, রমজান মোড = rz, ট্র্যাকিং শুরুর তারিখ = from)
   রিমাইন্ডার (amarKajPrayerRm) ও হোমের পছন্দ (amarKajHome) ইচ্ছা করেই সিঙ্ক হয় না, ওগুলো ডিভাইসভেদে আলাদা হতে পারে।
   নতুন ধরনের টিক যোগ করলে NZ_KS বা nzState-এ আর nzWrite-এ যোগ করুন। */

var NZ_KS=[["salat","amarKajSalat"],["qaza","amarKajQaza"],["nafl","amarKajNafl"]];
var NZ_FD={set:"{}",from:'""',hj:"0",rz:'"auto"'}; /* সেটিং-ঘর ও তাদের ডিফল্ট মানের ছাপ */

/* ফোনে এখন যে টিকগুলো আছে: {দিন:{"salat.fajr":1,...}} */
function nzState(){
var s={};
NZ_KS.forEach(function(kk){var o=dsLs(kk[1]);Object.keys(o).forEach(function(d){
if(!dsDayOk(d)||!o[d]||typeof o[d]!=="object")return;
Object.keys(o[d]).forEach(function(k){if(o[d][k]&&dsKeyOk(k))(s[d]=s[d]||{})[kk[0]+"."+k]=1})})});
var jm=dsLs("amarKajPrayerX").jm;
if(jm&&typeof jm==="object"&&!Array.isArray(jm))Object.keys(jm).forEach(function(d){
if(!dsDayOk(d)||!jm[d]||typeof jm[d]!=="object")return;
Object.keys(jm[d]).forEach(function(k){if(jm[d][k]&&dsKeyOk(k))(s[d]=s[d]||{})["jm."+k]=1})});
return s}

/* সময়-ছাপ অনুযায়ী ফোনের টিক বসানো (শুধু এই একটি দিন); m = {"salat.fajr": ±সময়} */
function nzWrite(d,m){
NZ_KS.concat([["jm","amarKajPrayerX"]]).forEach(function(kk){
var o=dsLs(kk[1]),isx=kk[0]==="jm",before=JSON.stringify(o),pre=kk[0]+".",tgt,day;
if(isx){if(!o.jm||typeof o.jm!=="object"||Array.isArray(o.jm))o.jm={};tgt=o.jm}else tgt=o;
day=tgt[d]&&typeof tgt[d]==="object"&&!Array.isArray(tgt[d])?tgt[d]:{};
Object.keys(m).forEach(function(k){if(k.indexOf(pre)!==0)return;var n=k.slice(pre.length);if(m[k]>0)day[n]=1;else delete day[n]});
if(Object.keys(day).length)tgt[d]=day;else delete tgt[d];
var after=JSON.stringify(o);if(after!==before)localStorage.setItem(kk[1],after)})}

/* সেটিংয়ের চারটি ঘর, ফোনে এখন যা আছে */
function nzFields(){
var x=dsLs("amarKajPrayerX"),f=null;try{f=localStorage.getItem("amarKajSalatFrom")}catch(e){}
return{set:dsLs("amarKajPrayer"),from:dsDayOk(f)?f:"",hj:typeof x.hj==="number"&&isFinite(x.hj)?x.hj:0,rz:x.rz==="on"||x.rz==="off"?x.rz:"auto"}}
function nzFieldClean(f,v){
if(f==="set"){var c=typeof pxSan==="function"?pxSan(v,0,{n:0}):null;return c&&typeof c==="object"&&!Array.isArray(c)?c:undefined}
if(f==="from")return v===""||dsDayOk(v)?v:undefined;
if(f==="hj")return typeof v==="number"&&isFinite(v)?Math.max(-2,Math.min(2,Math.round(v))):undefined;
return v==="on"||v==="off"||v==="auto"?v:undefined}
function nzFieldWrite(f,val){
if(f==="set")localStorage.setItem("amarKajPrayer",JSON.stringify(val));
else if(f==="from"){
var fin=val,lf=null;try{lf=localStorage.getItem("amarKajSalatFrom")}catch(e){}
if(dsDayOk(lf)&&(!val||lf<val))fin=lf; /* ট্র্যাকিং শুরুর তারিখ: আগেরটি */
if(fin)localStorage.setItem("amarKajSalatFrom",fin);else localStorage.removeItem("amarKajSalatFrom")}
else{var x=dsLs("amarKajPrayerX");x[f]=val;localStorage.setItem("amarKajPrayerX",JSON.stringify(x))}}
function nzWipe(){
["amarKajSalat","amarKajQaza","amarKajNafl","amarKajSalatFrom"].forEach(function(k){localStorage.removeItem(k)});
var x=dsLs("amarKajPrayerX");delete x.jm;localStorage.setItem("amarKajPrayerX",JSON.stringify(x))}

var NZE=dsMake({
name:"নামাজ",id:"__nz",st:"amarKajNzSync",fd:NZ_FD,
keyRe:/^(salat|qaza|nafl|jm)\.[A-Za-z0-9_]{1,24}$/,
state:nzState,write:nzWrite,fields:nzFields,fieldClean:nzFieldClean,fieldWrite:nzFieldWrite,wipe:nzWipe,
watch:["amarKajSalat","amarKajQaza","amarKajNafl","amarKajSalatFrom","amarKajPrayer","amarKajPrayerX"],
redraw:function(){if(typeof pxReload==="function")pxReload()}
});

/* বাকি অ্যাপ (app.js, storage.js, pull.js, account.js) আগের নামেই ডাকে */
function nzScan(){return NZE.scan()}
function nzSeed(){return NZE.seed()}
function nzReset(){return NZE.reset()}
function nzRemote(r){return NZE.remote(r)}
