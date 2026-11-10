/* আমার কাজ · tracker.js (ধাপ ৬) — নামাজ ট্র্যাকার: প্রতি ওয়াক্তে "পড়েছি" টিক
   namaz.js-এর পাঁচ ওয়াক্তের সারিতে টিক বোতাম বসায়। nafl.js-এর পরে, namaz.js-এর আগে লোড হয়।
   (এখনকার ধাপে শুধু টিক। টানা দিন, সপ্তাহের সারসংক্ষেপ ও কাজা পরে এই ফাইলেই যোগ হবে।)

   মূল ফাংশন
   trCheck(সারি, তারিখ, ওয়াক্তের কী, নাম, দিন-বদল, ওয়াক্ত শুরুর সময়) → namaz.js ডাকে, সারিতে টিক বসায়
   trSum(R, তারিখ, আজ-কি-না)                                       → namaz.js ডাকে, "৩/৫ ওয়াক্ত" লাইন আঁকে
   trTick(এখন)                                                      → namaz.js প্রতি সেকেন্ডে ডাকে (ওয়াক্ত শুরু হলে টিক চালু হয়)
   trDone(তারিখ, ওয়াক্ত) / trToggle(তারিখ, ওয়াক্ত) / trCount(তারিখ)    → পড়া, বদলানো, গোনা (পরের ধাপের টানা-দিন এগুলো ব্যবহার করবে)

   টিক ফোনের localStorage-এর amarKajSalat-এ জমা হয়: {"২০২৬-১১-১০":{"fajr":1,"dhuhr":1}}, সর্বোচ্চ ৪০০ দিন।
   ওয়াক্ত শুরুর আগে টিক বন্ধ থাকে, আগামী দিনেরও বন্ধ। গত দিনের টিক দেওয়া ও তোলা যায়। */

var TR_KEY="amarKajSalat";
var TR_KEYS=["fajr","dhuhr","asr","maghrib","isha"];

function trLoad(){
try{
var o=JSON.parse(localStorage.getItem(TR_KEY)||"{}");
return o&&typeof o==="object"&&!Array.isArray(o)?o:{}
}catch(e){if(typeof logErr==="function")logErr("নামাজের টিক পড়া",e);return{}}}

function trSave(o){
try{
var ks=Object.keys(o).sort();
while(ks.length>400)delete o[ks.shift()];
localStorage.setItem(TR_KEY,JSON.stringify(o))
}catch(e){if(typeof logErr==="function")logErr("নামাজের টিক সংরক্ষণ",e)}}

function trDone(d,k){var o=trLoad();return !!(o[d]&&o[d][k])}

/* টিক বদলায়, নতুন অবস্থা (true/false) ফেরত দেয় */
function trToggle(d,k){
var o=trLoad(),on;
if(!o[d])o[d]={};
on=!o[d][k];
if(on)o[d][k]=1;else{delete o[d][k];if(!Object.keys(o[d]).length)delete o[d]}
trSave(o);return on}

function trCount(d){
var o=trLoad(),n=0;
TR_KEYS.forEach(function(k){if(o[d]&&o[d][k])n++});
return n}

function trSumDraw(ds,today){
var s=document.getElementById("trSum");if(!s)return;
s.textContent=(today?"আজ ":"এই দিনে ")+prBn(trCount(ds))+"/"+prBn(TR_KEYS.length)+" ওয়াক্তের নামাজ পড়া হয়েছে"}

/* সারিতে টিক বসানো। সারির প্রথম সন্তান হিসেবে যায়, তাই নাম ও সময়ের আগে আঁকতে হবে */
function trCheck(row,ds,k,name,off,start){
var on=trDone(ds,k),ck=document.createElement("button");
ck.type="button";ck.className="nf-ck nz-ck";ck.dataset.k=k;
ck.setAttribute("aria-pressed",on?"true":"false");
ck.setAttribute("aria-label",name+" পড়েছি");
if(on)row.classList.add("nz-done");
/* আগামী দিন বা এখনও শুরু না হওয়া ওয়াক্তে টিক বন্ধ */
if(off>0)ck.disabled=true;
else if(off===0&&start){row.dataset.s=String(start.getTime());if(Date.now()<start.getTime())ck.disabled=true}
ck.onclick=function(){
var v=trToggle(ds,k);
ck.setAttribute("aria-pressed",v?"true":"false");
row.classList.toggle("nz-done",v);
trSumDraw(ds,off===0)};
row.appendChild(ck)}

function trSum(R,ds,today){
var s=document.createElement("div");s.className="sum nz-sum";s.id="trSum";
R.appendChild(s);trSumDraw(ds,today)}

/* প্রতি সেকেন্ডে: ওয়াক্ত শুরু হলে (আজকের) টিক চালু */
function trTick(now){
var t=now.getTime();
document.querySelectorAll("#nzList .nz-row[data-s]").forEach(function(r){
var b=r.querySelector(".nz-ck");if(!b)return;
var off=t<+r.dataset.s;
if(b.disabled!==off)b.disabled=off})}
