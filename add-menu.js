/* আমার কাজ · add-menu.js — মাঝের + বোতামের ছোট মেনু: নতুন কাজ, খরচ/জমা, দেনা-পাওনা। যেকোনো পাতা থেকে খোলে। খরচ/জমার ফর্ম হিসাব পাতার নিজের ফর্মই (hsOpenAdd), তাই হিসাব পাতায় না গিয়েই খোলে। দেনা-পাওনার ফর্মও হিসাব পাতার নিজের ফর্মই (hsOpenDebt), amDebt থেকে খোলে */
(function(){
var add=document.getElementById("add");if(!add)return;
var sh=document.createElement("div");sh.className="sheet";sh.id="amSheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");sh.setAttribute("aria-labelledby","amT");
var h=document.createElement("h2");h.id="amT";h.textContent="কী যোগ করবেন?";sh.appendChild(h);
var first=null;
function opt(t,s,fn){var b=document.createElement("button");b.type="button";b.className="opt";var x=document.createElement("b");x.textContent=t;var y=document.createElement("small");y.textContent=s;b.appendChild(x);b.appendChild(y);b.onclick=fn;sh.appendChild(b);if(!first)first=b;return b}
/* keep=true হলে পরের ফর্ম খোলার জন্য পর্দার আবছা পর্দা (scrim) রেখে দেয়, নইলে ঝিলিক দেখা যায় */
function amClose(keep){sh.classList.remove("on");if(!keep&&!document.querySelector(".sheet.on"))scrim.classList.remove("on")}
function amOpen(){if(document.querySelector(".sheet.on"))return;sh.classList.add("on");scrim.classList.add("on");setTimeout(function(){if(first)first.focus()},320)}
/* হিসাব পাতার ডেটা ফোন থেকে তুলে (hsInit) তারপর ফর্ম খোলে। লগইন বা গুগল শিট না থাকলে ফর্ম না খুলে বলে দেয় কোথায় যেতে হবে। সংরক্ষণের পর হিসাব ও হোমের টাকা নিজে হালনাগাদ হয় (hsGo → hsDraw) */
function amBail(m,h){if(!document.querySelector(".sheet.on"))scrim.classList.remove("on");toast(m);if(h)location.hash=h}
/* খরচ/জমা আর দেনা-পাওনা, দুটোর আগেই একই পাহারা: ফর্ম খোলার আগে ফোনের ডেটা তোলা, লগইন ও শিট আছে কিনা দেখা */
function amGuard(open){
if(typeof hsInit!=="function"||typeof open!=="function"){amBail("হিসাবের অংশ এখনও চালু হয়নি");return}
hsInit(function(){
if(typeof au==="undefined"||!au){amBail("এন্ট্রি দিতে আগে লগইন করুন","#more");return}
if(!HS.u){amBail("আগে হিসাব পাতায় গুগল শিট যুক্ত করুন","#money");return}
open()})}
function amMoney(){amGuard(typeof hsOpenAdd==="function"?function(){hsOpenAdd()}:null)}
/* হিসাব পাতার নিজের দেনা-পাওনা ফর্মই (hsOpenDebt): ধার দিলাম, আদায়, ধার নিলাম, পরিশোধ। নাম ফাঁকা থাকে, ফর্মে লিখতে হবে */
function amDebt(){amGuard(typeof hsOpenDebt==="function"?function(){hsOpenDebt("")}:null)}
opt("নতুন কাজ","আজকের বা সামনের কাজের তালিকায়",function(){amClose(true);openSheet()});
opt("খরচ / জমা","হিসাবে নতুন এন্ট্রি",function(){amClose(true);amMoney()});
opt("দেনা-পাওনা","ধার দিলাম, আদায়, ধার নিলাম, পরিশোধ",function(){amClose(true);amDebt()});
var acts=document.createElement("div");acts.className="acts";var cx=document.createElement("button");cx.type="button";cx.className="ghost";cx.textContent="থাক";cx.onclick=function(){amClose()};acts.appendChild(cx);sh.appendChild(acts);
document.body.appendChild(sh);
scrim.addEventListener("click",function(){if(sh.classList.contains("on"))amClose()});
add.onclick=amOpen;add.setAttribute("aria-haspopup","dialog");add.setAttribute("aria-label","যোগ করুন");
})();
