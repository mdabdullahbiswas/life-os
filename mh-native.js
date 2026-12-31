/* আমার কাজ · mh-native.js — Android অ্যাপের ভিতরে চললে নেটিভ অ্যালার্ম/নোটিফিকেশন
   ব্রাউজারে কিছুই করে না (window.Capacitor না থাকলে পুরো বন্ধ)।
   অ্যাপে: কাজের রিমাইন্ডার (occs) + নামাজের রিমাইন্ডার (prmEvents, আগামী ৭ দিন)
   Android-এর exact alarm দিয়ে বসায় — অ্যাপ বন্ধ/ফোন লক থাকলেও বাজবে।
   অ্যাপ খুললেই ও সামনে এলেই আবার সাজায়, তাই টিক/বদল নিজে মিলে যায়। */
(function(){
"use strict";
var Cap=window.Capacitor;
if(!Cap||!Cap.isNativePlatform||!Cap.isNativePlatform())return;
var LN=Cap.Plugins&&Cap.Plugins.LocalNotifications;
if(!LN)return;
window.MH_NATIVE=true;

var ID_BASE=700000,ID_MAX=799999; /* এই সীমার আইডি শুধু আমাদের */
function idOf(s){var h=0,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
return ID_BASE+(h%(ID_MAX-ID_BASE))}

function channel(){
try{LN.createChannel({id:"lifeos-alarm",name:"Life OS অ্যালার্ম",
description:"নামাজ ও কাজের রিমাইন্ডার",importance:5,visibility:1,
vibration:true,sound:"default"})}catch(e){}}

function collect(){
var out=[],now=Date.now(),horizon=now+7*864e5;
try{ /* কাজের রিমাইন্ডার — app.js remind()-এর একই নিয়ম */
if(typeof occs==="function")occs().forEach(function(o){
var k=o.src;if(o.done||!o.tm)return;var rm=(k.rm==null||k.rm==="")?0:+k.rm;
var ev=new Date(o.d+"T"+o.tm).getTime(),f=ev-rm*60000;
if(isNaN(ev)||f<=now||f>horizon)return;
out.push({id:idOf("rm-"+(k.id||k.t)+"-"+o.d+"-"+o.tm+"-"+rm),title:k.t,
body:(rm?Bn(rm)+" মিনিট পরে":"এখন")+" — "+
new Date(ev).toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"}),
at:f})})}catch(e){}
try{ /* নামাজ/সেহরি/ইফতার/নফল — prayer-rm.js-এর নিজের তালিকা */
if(typeof prmEvents==="function")for(var d=0;d<7;d++){
prmEvents(new Date(now+d*864e5)).forEach(function(e){
var f=+e.at;if(!f||f<=now||f>horizon)return;
out.push({id:idOf("pr-"+e.id+"-"+e.at),title:e.title,body:e.body||"",at:f})})}}catch(e){}
var seen={},uniq=[];
out.forEach(function(n){if(!seen[n.id]){seen[n.id]=1;uniq.push(n)}});
return uniq.slice(0,450); /* Android-এর সীমার ভিতরে */
}

var busy=false,again=false,lastSig="",debT=null;
function schedule(){
if(busy){again=true;return}
var list=collect();
var sig=JSON.stringify(list.map(function(n){return[n.id,n.at,n.title,n.body]}));
if(sig===lastSig)return; /* কিছু বদলায়নি — পুরনো বাতিল/নতুন বসানোর দরকার নেই */
busy=true;
LN.getPending().then(function(p){
var old=(p.notifications||[]).filter(function(n){
return n.id>=ID_BASE&&n.id<=ID_MAX});
/* সব পুরনো বাতিল করে নতুন তালিকা বসানো: মুছে ফেলা/বদলানো কাজের
   পুরনো অ্যালার্ম থাকবে না, বদলানো সময়ে নতুন অ্যালার্ম বসবে */
var cancel=old.length?LN.cancel({notifications:old.map(function(n){
return{id:n.id}})}):Promise.resolve();
return cancel.then(function(){
if(!list.length){lastSig=sig;return}
return LN.schedule({notifications:list.map(function(n){
return{id:n.id,title:n.title,body:n.body,channelId:"lifeos-alarm",
schedule:{at:new Date(n.at),allowWhileIdle:true},
extra:{src:"lifeos"}}})}).then(function(){lastSig=sig})});
}).catch(function(){lastSig=""}).then(function(){
busy=false;
if(again){again=false;schedule()}});
}
/* কাজ/সেটিং বদলালেই সঙ্গে সঙ্গে আবার সাজানো (অল্প দেরি দিয়ে একসঙ্গে) */
function reschedule(){clearTimeout(debT);debT=setTimeout(schedule,600)}
window.mhNativeReschedule=reschedule;
function hook(name){
var fn=window[name];
if(typeof fn!=="function"||fn._mhNative)return;
var w=function(){var r=fn.apply(this,arguments);reschedule();return r};
w._mhNative=true;window[name]=w}
function hookAll(){
["save","render","prmSave","mhExtraSave"].forEach(hook)}

function exactCheck(){
try{if(LN.checkExactNotificationSetting)
LN.checkExactNotificationSetting().then(function(r){
if(r&&r.exact_alarm!=="granted"&&typeof toast==="function")
toast("ঠিক সময়ে অ্যালার্মের জন্য সেটিংসে অনুমতি দিন");
window.MH_EXACT=r&&r.exact_alarm}).catch(function(){})}catch(e){}
}
window.mhNativeExactSettings=function(){
try{if(LN.changeExactNotificationSetting)
LN.changeExactNotificationSetting()}catch(e){}};

function micAsk(){
try{if(localStorage.getItem("amarKajMicAsked"))return;
localStorage.setItem("amarKajMicAsked","1");
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)
navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
st.getTracks().forEach(function(t){t.stop()})}).catch(function(){});
}catch(e){}}
function start(){
hookAll();channel();
LN.requestPermissions().then(function(r){
if(r&&r.display==="granted"){schedule();exactCheck()}
micAsk();
}).catch(function(){micAsk()});
}
if(document.readyState==="loading")
document.addEventListener("DOMContentLoaded",function(){setTimeout(start,1500)});
else setTimeout(start,1500);
document.addEventListener("visibilitychange",function(){
if(!document.hidden){hookAll();setTimeout(schedule,800)}});
setInterval(function(){hookAll();schedule()},5*60000);
})();
