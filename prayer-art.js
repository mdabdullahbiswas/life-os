/* আমার কাজ · prayer-art.js — নামাজের পাতা ও হোম কার্ডের সাজ (ধাপ ৯)
   ওয়াক্তভিত্তিক রং, সময়ের সঙ্গে সরতে থাকা গ্র্যাডিয়েন্ট, কাউন্টডাউনের প্রগ্রেস রিং, সংখ্যা বদলের স্মুথ ট্রানজিশন, ওয়াক্তের আইকন।
   শুধু দেখানোর কাজ, গণনা নেই। namaz.js ও home.js-এর আগে লোড হয়। ডিজাইনের CSS styles.css-এর শেষে (ধাপ ৯ অংশ)।
   "অ্যানিমেশন: কম" বা ডিভাইসের "motion কমান" চালু থাকলে সব নড়াচড়া CSS-এ ও এখানে বন্ধ থাকে।
   ব্যবহার:
     pzKey(N)                    → এখনকার ওয়াক্তের রঙের চাবি (fajr/duha/dhuhr/asr/maghrib/isha)
     pzIcon(key)                 → ওয়াক্তের আইকন (SVG উপাদান)
     pzRingMake()                → {box, inner} ; box-এ রিং, inner-এ লেখা বসান
     pzRingSet(box, 0..1)        → রিং ভরা
     pzSkin(card, key, frac, forb) → কার্ডে রং ও গ্র্যাডিয়েন্টের অবস্থান
     pzText(el, text)            → বদলানো অক্ষর/সংখ্যাটুকুতেই ছোট অ্যানিমেশন */
var PZ_C=2*Math.PI*90;

function pzMotionOff(){
try{if(document.documentElement.hasAttribute("data-lite"))return true;
return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}}

/* এখন কোন রঙের ওয়াক্ত: চলমান ওয়াক্ত; না থাকলে (সূর্যোদয়-যোহরের মাঝে = সকালের আলো, এশার পর-ফজরের আগে = রাত) */
function pzKey(N){
if(N&&N.cur)return N.cur.key;
if(N&&N.next){var k=N.next.key;return k==="dhuhr"?"duha":k==="fajr"?"isha":k}
return "isha"}

/* ওয়াক্তের আইকন: সবই ২৪×২৪ রেখার আইকন, রং currentColor */
var PZ_ICONS={
fajr:'<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M5.2 9.2l1.8 1.8M18.8 9.2 17 11"/><path d="M15.5 3.5a2.6 2.6 0 1 0 2.6 3.6 3 3 0 0 1-2.6-3.6z" fill="currentColor" stroke="none"/>',
duha:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M4.6 10.6l2 1.5M19.4 10.6l-2 1.5"/>',
dhuhr:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
asr:'<circle cx="9" cy="10" r="3.6"/><path d="M9 3.4v1.4M2.6 10h1.4M4.4 5.4l1 1M13.6 5.4l-1 1M3 20h18M12 20c0-3 2.5-5 5-5s5 2 5 5" transform="translate(-1 0)"/>',
maghrib:'<path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 7v3M4.8 11.8l1.7 1.2M19.2 11.8 17.5 13M8 4.5l4 3 4-3"/>',
isha:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3v3M15.5 4.5h3" />'};
function pzIcon(key){
var s=document.createElementNS("http://www.w3.org/2000/svg","svg");
s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","pz-i");s.setAttribute("aria-hidden","true");
s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","1.8");
s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");
s.innerHTML=PZ_ICONS[key]||PZ_ICONS.dhuhr;return s}

/* কাউন্টডাউনের চারপাশে প্রগ্রেস রিং */
function pzRingMake(){
var NS="http://www.w3.org/2000/svg",box=document.createElement("div");box.className="pz-ring";
var s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 200 200");s.setAttribute("class","pz-rsvg");s.setAttribute("aria-hidden","true");
function mk(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
s.appendChild(mk("circle",{"class":"pz-rt",cx:100,cy:100,r:90}));
var arc=mk("circle",{"class":"pz-ra",cx:100,cy:100,r:90,"stroke-dasharray":PZ_C.toFixed(2),"stroke-dashoffset":PZ_C.toFixed(2),transform:"rotate(-90 100 100)"});
s.appendChild(arc);
var g=mk("g",{"class":"pz-rd",transform:"rotate(0 100 100)"});g.appendChild(mk("circle",{cx:100,cy:10,r:5.5}));
s.appendChild(g);box.appendChild(s);
var inner=document.createElement("div");inner.className="pz-in";box.appendChild(inner);
box._arc=arc;box._dot=g;
return {box:box,inner:inner}}
function pzRingSet(box,f){
if(!box||!box._arc)return;
f=Math.max(0,Math.min(1,f||0));
box._arc.setAttribute("stroke-dashoffset",(PZ_C*(1-f)).toFixed(2));
box._dot.setAttribute("transform","rotate("+(f*360).toFixed(1)+" 100 100)")}

/* কার্ডের রং: data-wk = ওয়াক্ত, --gp = গ্র্যাডিয়েন্ট কতটা সরেছে (ওয়াক্তের কত অংশ পার) */
function pzSkin(card,key,frac,forb){
if(!card)return;
if(card.dataset.wk!==key)card.dataset.wk=key;
card.style.setProperty("--gp",(Math.max(0,Math.min(1,frac||0))*100).toFixed(1)+"%");
card.classList.toggle("pz-forb",!!forb)}

/* চলমান ওয়াক্ত কত অংশ পার (০–১); চলমান না থাকলে সূর্যোদয় থেকে যোহর বা শেষ ওয়াক্ত থেকে পরের পর্যন্ত */
function pzFrac(N,now){
try{
var a,b;
if(N.cur){a=N.cur.start.getTime();b=N.cur.end.getTime()}
else if(N.next&&N.today&&N.next.key==="dhuhr"&&N.today.sunrise){a=N.today.sunrise.getTime();b=N.next.start.getTime()}
else return 0;
return b>a?(now.getTime()-a)/(b-a):0}catch(e){return 0}}

/* সংখ্যা ধরে হালনাগাদ: শুধু যে অঙ্ক বদলেছে সেটাতেই ছোট ওঠানামা। (ঘ/মি/সে-র মতো বাংলা অক্ষর ভাঙা যায় না, তাই আস্ত একটি টুকরো) */
function pzText(el,text){
if(!el)return;
if(el._pz===text)return;
var ch=text.match(/[০-৯0-9]|[^০-৯0-9]+/g)||[],old=el._pz,spans=el.children;
if(old==null||spans.length!==ch.length){
el.textContent="";
ch.forEach(function(c){var s=document.createElement("span");s.className="pz-d";s.setAttribute("aria-hidden","true");s.textContent=c;el.appendChild(s)})}
else{
var off=pzMotionOff();
ch.forEach(function(c,i){
var s=spans[i];if(s.textContent===c)return;
s.textContent=c;
if(!off&&s.animate)s.animate([{transform:"translateY(.45em)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"})})}
el._pz=text;el.setAttribute("aria-label",text)}
