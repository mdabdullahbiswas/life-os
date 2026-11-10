/* আমার কাজ · add-menu.js — মাঝের + বোতামের ছোট মেনু: নতুন কাজ, খরচ/জমা, দেনা-পাওনা। যেকোনো পাতা থেকে খোলে। খরচ/জমা আর দেনা-পাওনার ফর্ম পরের দুই ধাপে এখানে জুড়বে (amMoney, amDebt) */
(function(){
var add=document.getElementById("add");if(!add)return;
var sh=document.createElement("div");sh.className="sheet";sh.id="amSheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");sh.setAttribute("aria-labelledby","amT");
var h=document.createElement("h2");h.id="amT";h.textContent="কী যোগ করবেন?";sh.appendChild(h);
var first=null;
function opt(t,s,fn){var b=document.createElement("button");b.type="button";b.className="opt";var x=document.createElement("b");x.textContent=t;var y=document.createElement("small");y.textContent=s;b.appendChild(x);b.appendChild(y);b.onclick=fn;sh.appendChild(b);if(!first)first=b;return b}
/* keep=true হলে পরের ফর্ম খোলার জন্য পর্দার আবছা পর্দা (scrim) রেখে দেয়, নইলে ঝিলিক দেখা যায় */
function amClose(keep){sh.classList.remove("on");if(!keep&&!document.querySelector(".sheet.on"))scrim.classList.remove("on")}
function amOpen(){if(document.querySelector(".sheet.on"))return;sh.classList.add("on");scrim.classList.add("on");setTimeout(function(){if(first)first.focus()},320)}
function amMoney(){toast("খরচ/জমা যোগের ফর্ম পরের ধাপে আসছে")}
function amDebt(){toast("দেনা-পাওনার ফর্ম পরের ধাপে আসছে")}
opt("নতুন কাজ","আজকের বা সামনের কাজের তালিকায়",function(){amClose(true);openSheet()});
opt("খরচ / জমা","হিসাবে নতুন এন্ট্রি",function(){amClose();amMoney()});
opt("দেনা-পাওনা","ধার দিলাম, আদায়, ধার নিলাম, পরিশোধ",function(){amClose();amDebt()});
var acts=document.createElement("div");acts.className="acts";var cx=document.createElement("button");cx.type="button";cx.className="ghost";cx.textContent="থাক";cx.onclick=function(){amClose()};acts.appendChild(cx);sh.appendChild(acts);
document.body.appendChild(sh);
scrim.addEventListener("click",function(){if(sh.classList.contains("on"))amClose()});
add.onclick=amOpen;add.setAttribute("aria-haspopup","dialog");add.setAttribute("aria-label","যোগ করুন");
})();
