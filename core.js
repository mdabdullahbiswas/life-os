/* আমার কাজ · core.js — শুরু: লগইন-লিংক ধরা, পাতা বদল (router), টোস্ট, সেক্টরের শুরুর তালিকা, কাজের তালিকা ও তারিখের সহায়ক */
var RC=null,RCerr="",RCsc=0;(function(){var h=location.hash;if(h.indexOf("access_token=")<0&&h.indexOf("error=")<0)return;var p=new URLSearchParams(h.slice(1));if(p.get("type")==="recovery"&&p.get("access_token")){RC={at:p.get("access_token"),rt:p.get("refresh_token")||"",ex:+p.get("expires_in")||3600}}else if(p.get("error")){RCerr="লিংকের মেয়াদ শেষ হয়েছে বা আগেই ব্যবহার হয়েছে। পাসওয়ার্ড বদলাতে চাইলে ইমেইল লিখে \"পাসওয়ার্ড ভুলে গেছেন?\" চাপুন।"}else return;try{history.replaceState(null,"",location.pathname+location.search+"#more")}catch(e){location.hash="#more"}})();
var titles={home:"হোম",today:"আজকের কাজ",upcoming:"সামনের কাজ",pending:"বাকি কাজ",more:"আরও",money:"হিসাব",find:"খুঁজুন",stats:"পরিসংখ্যান",check:"পরীক্ষার তালিকা",namaz:"নামাজ",zikr:"জিকির ও তাসবিহ",roza:"নফল রোজা",books:"বই পড়ার তালিকা",bag:"সফরের ব্যাগ",speedo:"স্পিডোমিটার"};
var views=document.querySelectorAll(".view"),links=document.querySelectorAll("nav a");
function show(){
var v=location.hash.slice(1);if(!titles[v])v="home";
views.forEach(function(s){s.classList.toggle("on",s.id===v)});
links.forEach(function(a){
if(a.dataset.v===v||((v==="pending"||v==="money"||v==="find"||v==="stats"||v==="check"||v==="namaz"||v==="zikr"||v==="roza"||v==="books"||v==="bag"||v==="speedo")&&a.dataset.v==="more"))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
});
document.getElementById("title").textContent=titles[v];
window.scrollTo(0,0);
if(v==="money"&&typeof hisabOpen==="function"&&typeof HS!=="undefined")hisabOpen();if(v==="find"&&typeof fdOpen==="function")fdOpen();if(v==="stats"&&typeof stDraw==="function")stDraw();if(v==="namaz"&&typeof nzOpen==="function")nzOpen();if(v==="zikr"&&typeof zkOpen==="function")zkOpen();if(v==="roza"&&typeof rzOpen==="function")rzOpen();if(v==="books"&&typeof kbOpen==="function")kbOpen();if(v==="bag"&&typeof bgOpen==="function")bgOpen();if(v==="speedo"&&typeof spOpen==="function")spOpen();if(v==="check"&&typeof ckDraw==="function")ckDraw();if(v==="upcoming"&&typeof calDraw==="function")calDraw();if(v==="home"&&typeof homeOpen==="function")homeOpen();
}
window.addEventListener("hashchange",show);show();
document.getElementById("date").textContent=new Date().toLocaleDateString("bn-BD",{weekday:"long",day:"numeric",month:"long"});
var tt;function toast(m,label,fn){var t=document.getElementById("toast");t.textContent=m;t.classList.toggle("act",!!label);if(label){var b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=function(){fn();t.classList.remove("on")};t.appendChild(b)}t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},label?6000:2200)}
var SDEF=[["personal","ব্যক্তিগত","#8b5cf6"],["family","পরিবার","#ec4899"],["business","ব্যবসা","#3b82f6"],["money","হিসাব/টাকা","#22a55b"],["ibadat","ইবাদত","#0f9f7a"],["health","স্বাস্থ্য","#e5484d"],["edu","শিক্ষা","#f08a24"],["bill","বিল/কিস্তি","#a8741a"]];var SECT=SDEF.map(function(x){return x.slice()}),secTs=0;
var tasks=[],sel="personal",sheet=document.getElementById("sheet"),scrim=document.getElementById("scrim"),chips=document.getElementById("chips"),ttl=document.getElementById("ttl"),day=document.getElementById("day"),tm=document.getElementById("tm");
function pad(n){return (n<10?"0":"")+n}
function ymd(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function chipsBuild(){chips.textContent="";SECT.forEach(function(s){var b=document.createElement("button");b.type="button";b.dataset.s=s[0];b.style.setProperty("--c","var(--s-"+s[0]+")");var i=document.createElement("i");i.style.background="var(--s-"+s[0]+")";b.appendChild(i);b.appendChild(document.createTextNode(s[1]));chips.appendChild(b)});if(!SECT.some(function(x){return x[0]===sel}))sel=SECT[0][0];paintChips()}
