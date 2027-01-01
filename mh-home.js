/* আমার কাজ · mh-home.js — হোমে শুভেচ্ছা ও আবহাওয়া, ব্যাগের বাড়তি অংশ, সেটিং কার্ড
   (MyHayat home/bags/settings থেকে; ডিজাইন Life OS-এর) */
function mhGreeting(){
var h=new Date().getHours();
var g=h<5?"শুভ রাত্রি":h<12?"শুভ সকাল":h<16?"শুভ দুপুর":h<19?"শুভ বিকাল":"শুভ সন্ধ্যা";
return g;
}
var MH_WX_LABEL={0:"পরিষ্কার আকাশ",1:"প্রায় পরিষ্কার",2:"আংশিক মেঘলা",3:"মেঘলা",45:"কুয়াশা",48:"কুয়াশা",51:"গুঁড়ি বৃষ্টি",53:"গুঁড়ি বৃষ্টি",55:"গুঁড়ি বৃষ্টি",61:"বৃষ্টি",63:"বৃষ্টি",65:"ভারী বৃষ্টি",80:"বৃষ্টি",81:"বৃষ্টি",82:"ভারী বৃষ্টি",95:"বজ্রসহ বৃষ্টি",96:"বজ্রসহ বৃষ্টি",99:"বজ্রসহ বৃষ্টি"};

/* ব্যালেন্স ক্যাপসুল — MyHayat-এর হোমের মতো: চাপ দিলে অঙ্ক, কয়েক সেকেন্ডে ঢেকে যায় */
function mhBalCapsule(){
var wrap=mhEl("div","hbal");
var v=0;try{var w=mhWalletData();v=mhWalBalances(w,mhKhataData()).cash||0}catch(e){}
var txt="৳"+mhBn((Math.round(v*100)/100).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}));
var b=mhEl("button","bpill");b.type="button";b.setAttribute("aria-label","ব্যালেন্স দেখতে ট্যাপ করুন");
b.innerHTML='<span class="brp"></span><span class="bcoin">৳</span><span class="bl"><em>ব্যালেন্স দেখুন</em></span><span class="bv"><b class="'+(v<0?"neg ":"")+(txt.length>10?"lg":"")+'">'+txt+'</b></span>';
var t=null;
b.onclick=function(ev){
if(b.classList.contains("open")){b.classList.remove("open");clearTimeout(t);return}
b.classList.add("open");clearTimeout(t);
var r=b.querySelector(".brp");
if(r&&ev){var q=b.getBoundingClientRect();r.style.setProperty("--rx",(ev.clientX-q.left)+"px");r.style.setProperty("--ry",(ev.clientY-q.top)+"px");r.classList.remove("go");void r.offsetWidth;r.classList.add("go")}
t=setTimeout(function(){b.classList.remove("open")},2800)};
document.addEventListener("visibilitychange",function(){if(document.hidden){clearTimeout(t);b.classList.remove("open")}});
wrap.appendChild(b);
var go=mhEl("a","hbtn","→");go.href="#money";go.setAttribute("aria-label","হিসাব");
wrap.appendChild(go);
return wrap;
}
function mhWxIcon(code,size){var s=size||26,k=code===0?"sun":(code===1||code===2)?"part":code===3?"cloud":(code>=51&&code<=67)||(code>=80&&code<=82)?"rain":(code>=71&&code<=77)?"snow":code>=95?"storm":"cloud";
var inner={sun:'<circle cx="16" cy="16" r="7" fill="#f59e0b"/><g stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"><path d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M25 7l-2 2M9 23l-2 2"/></g>',
part:'<circle cx="12" cy="12" r="5.5" fill="#f59e0b"/><path d="M10 26h13a5 5 0 0 0 .8-9.9A7 7 0 0 0 10.4 18 4.5 4.5 0 0 0 10 26z" fill="#94a3b8"/>',
cloud:'<path d="M8 25h16a6 6 0 0 0 .9-11.9A8.5 8.5 0 0 0 8.6 15 5.5 5.5 0 0 0 8 25z" fill="#94a3b8"/>',
rain:'<path d="M8 21h16a6 6 0 0 0 .9-11.9A8.5 8.5 0 0 0 8.6 11 5.5 5.5 0 0 0 8 21z" fill="#94a3b8"/><g stroke="#3b82f6" stroke-width="2.4" stroke-linecap="round"><path d="M11 25l-1.5 3M17 25l-1.5 3M23 25l-1.5 3"/></g>',
snow:'<path d="M8 21h16a6 6 0 0 0 .9-11.9A8.5 8.5 0 0 0 8.6 11 5.5 5.5 0 0 0 8 21z" fill="#94a3b8"/><g fill="#38bdf8"><circle cx="11" cy="26" r="1.8"/><circle cx="17" cy="27" r="1.8"/><circle cx="23" cy="26" r="1.8"/></g>',
storm:'<path d="M8 20h16a6 6 0 0 0 .9-11.9A8.5 8.5 0 0 0 8.6 10 5.5 5.5 0 0 0 8 20z" fill="#64748b"/><path d="M17 20l-4 7h4l-2 5 7-8h-4l2-4z" fill="#f59e0b"/>'}[k];
return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 32 32" aria-hidden="true">'+inner+'</svg>'}
function mhWeatherCard(){
var x=mhExtra();if(!x.homeWx)return null;
var c=mhCard(null,null);
var head=mhEl("div","mh-home-head");
var gt=mhEl("div");gt.appendChild(mhEl("b",null,mhGreeting()));gt.appendChild(mhEl("small",null,"আসসালামু আলাইকুম · "+mhWxLoc().name));
head.appendChild(gt);head.appendChild(mhBalCapsule());c.appendChild(head);
var body=mhEl("div");body.appendChild(mhEl("small",null,"লোড হচ্ছে…"));c.appendChild(body);
function paint(d){
body.textContent="";
if(!d||!d.current){body.appendChild(mhEl("small",null,"আবহাওয়া পাওয়া যায়নি।"));
body.appendChild(mhBtn("আবার চেষ্টা","rs",function(){localStorage.removeItem("amarKajWx");mhWeatherLoad(body,paint)}));return}
var cur=d.current,line=mhEl("button","mh-wx-line");
var rain=d.daily&&d.daily.precipitation_probability_max?d.daily.precipitation_probability_max[0]||0:0;
var mm=d.daily?mhBn(Math.round(d.daily.temperature_2m_min[0]))+"°–"+mhBn(Math.round(d.daily.temperature_2m_max[0]))+"°":"";
line.innerHTML=mhWxIcon(cur.weather_code,30)+'<span class="mh-wx-temp">'+mhBn(Math.round(cur.temperature_2m))+'°</span><span class="mh-wx-meta">'+(MH_WX_LABEL[cur.weather_code]||"আবহাওয়া")+" · "+mm+" · বৃষ্টি "+mhBn(rain)+'%</span><span class="mh-wx-go">›</span>';
line.onclick=function(){location.hash="#weather"};
body.appendChild(line)
}
mhWeatherLoad(body,paint);
return c;
}
function mhWxLoc(){var x=mhExtra();return x.wxLoc&&x.wxLoc.lat?x.wxLoc:{name:"ঢাকা",lat:23.8103,lon:90.4125}}
function mhWeatherLoad(body,paint){
var loc=mhWxLoc(),ck="amarKajWx:"+loc.lat+","+loc.lon;
try{var cache=JSON.parse(localStorage.getItem(ck)||"null");
if(cache&&Date.now()-cache.at<1800000){paint(cache.d);return}}catch(e){}
if(!navigator.onLine||typeof fetch!=="function"){paint(null);return}
fetch("https://api.open-meteo.com/v1/forecast?latitude="+loc.lat+"&longitude="+loc.lon+"&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7")
.then(function(r){return r.json()}).then(function(d){
try{localStorage.setItem(ck,JSON.stringify({at:Date.now(),d:d}))}catch(e){}
paint(d)}).catch(function(){paint(null)});
}
function mhHomeExtras(){
var root=document.getElementById("hmRoot");if(!root||root.querySelector(".mh-home-top"))return;
var card=mhWeatherCard();if(!card)return;
card.classList.add("mh-home-top","hm");
root.insertBefore(card,root.firstChild);
}
if(typeof homeDraw==="function"){var mhOrigHomeDraw=homeDraw;homeDraw=function(){mhOrigHomeDraw();mhHomeExtras()}}

/* ব্যাগের বাড়তি অংশ: গন্তব্যের আবহাওয়া, ঋতুর প্যাক, ফেরার মিলন, শেয়ার */
var MH_SEASON_PACKS={
winter:["শীত","চাদর","মাফলার","গরম কাপড়","মোজা"],
rain:["বর্ষা","ছাতা","রেইনকোট","প্লাস্টিক ব্যাগ","অতিরিক্ত জুতা"],
kids:["বাচ্চা","বাচ্চার কাপড়","খাবার","ওষুধ","খেলনা"]};
function mhBagExtras(){
var sec=document.getElementById("bag");if(!sec)return;
var old=document.getElementById("mhBagExtra");if(old)old.remove();
var wrap=mhEl("div");wrap.id="mhBagExtra";
var x=mhExtra();
var wx=mhCard("গন্তব্যের আবহাওয়া","জায়গার নাম দিলে আবহাওয়া দেখে দরকারি জিনিসের পরামর্শ দেওয়া হবে।");
var place=mhInput("text","জেলা/উপজেলা বা শহরের নাম");
var wxOut=mhEl("div");
wx.appendChild(mhField("গন্তব্য",place));wx.appendChild(wxOut);
wx.appendChild(mhBtn("আবহাওয়া দেখুন","primary",function(){
var q=place.value.trim();if(!q){toast("জায়গার নাম লিখুন");return}
wxOut.textContent="খোঁজা হচ্ছে…";
fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=1&language=bn")
.then(function(r){return r.json()}).then(function(g){
if(!g.results||!g.results.length){wxOut.textContent="জায়গাটি খুঁজে পাওয়া যায়নি";return}
var p=g.results[0];
return fetch("https://api.open-meteo.com/v1/forecast?latitude="+p.latitude+"&longitude="+p.longitude+"&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7")
.then(function(r){return r.json()}).then(function(d){
wxOut.textContent="";
wxOut.appendChild(mhEl("b",null,p.name));
var suggest=[];
if(!d.daily||!d.daily.time){wxOut.textContent="আবহাওয়া পাওয়া যায়নি";return}d.daily.time.forEach(function(day,i){
wxOut.appendChild(mhRow(mhDateBn(day),mhBn(Math.round(d.daily.temperature_2m_min[i]))+"°–"+mhBn(Math.round(d.daily.temperature_2m_max[i]))+"°",
"বৃষ্টির সম্ভাবনা "+mhBn(d.daily.precipitation_probability_max[i]||0)+"%"));
var rain=d.daily.precipitation_probability_max[i]||0;
if(rain>=50&&suggest.indexOf("ছাতা")<0)suggest.push("ছাতা");
if(rain>=70&&suggest.indexOf("রেইনকোট")<0)suggest.push("রেইনকোট");
if(d.daily.temperature_2m_max[i]>=35){if(suggest.indexOf("পানির বোতল")<0)suggest.push("পানির বোতল");if(suggest.indexOf("টুপি")<0)suggest.push("টুপি")}
if(d.daily.temperature_2m_min[i]<=15){if(suggest.indexOf("চাদর")<0)suggest.push("চাদর");if(suggest.indexOf("মাফলার")<0)suggest.push("মাফলার")}
});
wxOut.appendChild(mhEl("p","mh-note",suggest.length?"পরামর্শ: "+suggest.join(", "):"আবহাওয়া স্বাভাবিক — বাড়তি কিছু লাগবে না।"));
})}).catch(function(){wxOut.textContent="আবহাওয়া আনা যায়নি, ইন্টারনেট দেখুন"});
}));
wrap.appendChild(wx);
var season=mhCard("স্মার্ট অপশন","ঋতু অনুযায়ী বাড়তি জিনিসের তালিকা।");
Object.keys(MH_SEASON_PACKS).forEach(function(key){
var pack=MH_SEASON_PACKS[key];
var det=mhEl("details","hp mh-det");det.appendChild(mhEl("summary",null,pack[0]+" প্যাক"));
x.bagX.season[key]=x.bagX.season[key]||{};
pack.slice(1).forEach(function(item){
var row=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!x.bagX.season[key][item];
cb.onchange=function(){x.bagX.season[key][item]=cb.checked?1:0;mhExtraSave(x)};
row.appendChild(cb);row.appendChild(mhEl("span",null,item));det.appendChild(row)});
season.appendChild(det)});
wrap.appendChild(season);
var ret=mhCard("গ্রাম থেকে ফেরার মিলন","যা নিয়ে গিয়েছিলেন, ফিরেছে কিনা মিলিয়ে নিন।");
(x.bagX.ret||[]).forEach(function(item,i){
var row=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!item.k;
cb.onchange=function(){item.k=cb.checked?1:0;mhExtraSave(x);mhBagExtras()};
row.appendChild(cb);row.appendChild(mhEl("span",item.k?"mh-done":null,item.t+(item.k?" · ফিরেছে":" · ফেরেনি")));
row.appendChild(mhBtn("✕","rs",function(){x.bagX.ret.splice(i,1);mhExtraSave(x);mhBagExtras()}));
ret.appendChild(row)});
var retIn=mhInput("text","জিনিসের নাম");
ret.appendChild(mhField("নতুন জিনিস",retIn));
ret.appendChild(mhBtn("যোগ করুন","primary",function(){
if(!retIn.value.trim())return;x.bagX.ret=x.bagX.ret||[];x.bagX.ret.push({t:retIn.value.trim(),k:0});
mhExtraSave(x);mhBagExtras()}));
wrap.appendChild(ret);
var share=mhCard("তালিকা শেয়ার");
share.appendChild(mhBtn("ব্যাগের তালিকা শেয়ার করুন","ghost",function(){
var txt="সফরের ব্যাগ\n";
try{var bag=JSON.parse(localStorage.getItem("amarKajBag")||"{}");
(bag.v||[]).forEach(function(v){txt+="\n"+(v.n||"সফর")+"\n";(v.g||[]).forEach(function(cat){(cat.i||[]).forEach(function(it){txt+="☐ "+it.n+"\n"})})});
(bag.t||[]).forEach(function(t){txt+="\n"+(t.n||"ছাঁচ")+"\n";(t.g||[]).forEach(function(cat){(cat.i||[]).forEach(function(it){txt+="☐ "+it.n+"\n"})})});
}catch(e){}
if(navigator.share)navigator.share({title:"সফরের ব্যাগ",text:txt}).catch(function(){});
else mhCopyText(txt,"তালিকা কপি হয়েছে");
}));
wrap.appendChild(share);
sec.appendChild(wrap);
}
if(typeof bgOpen==="function"){var mhOrigBgOpen=bgOpen;bgOpen=function(){mhOrigBgOpen();mhBagExtras()}}

/* সেটিং কার্ড (#more) */
function mhSettingsDraw(){
var look=document.getElementById("mhSetLook"),notify=document.getElementById("mhSetNotify"),
account=document.getElementById("mhSetAccount"),work=document.getElementById("mhSetWork"),
app=document.getElementById("mhSetApp");
if(!look||!notify||!account||!work||!app)return;
[look,notify,account,work,app].forEach(function(c){c.textContent=""});
var x=mhExtra();
/* চেহারা: ভাষা ও রঙ */
look.appendChild(mhEl("div","gh","ভাষা"));
look.appendChild(mhSeg([["bn","বাংলা"],["en","English"]],x.lang,function(v){x.lang=v;mhExtraSave(x);toast("ভাষা বদলাতে পেজ আবার লোড হচ্ছে");setTimeout(function(){location.reload()},600)}));
look.appendChild(mhEl("div","gh","রঙের সেট"));
var thSeg=mhSeg([["os","Life OS"],["gold","শ্যাম্পেইন গোল্ড"],["emerald","গোল্ড + এমারেল্ড"],["navy","গোল্ড + নেভি"],["burgundy","গোল্ড + বারগান্ডি"]],x.accent,function(v){x.accent=v;mhExtraSave(x);mhApplyAccent()});
var thDots={os:"linear-gradient(135deg,#6b4fd8,#f59e0b)",gold:"linear-gradient(135deg,#b8892b,#f5d78e)",emerald:"linear-gradient(135deg,#0f9f7a,#f5d78e)",navy:"linear-gradient(135deg,#1e3a5f,#f5d78e)",burgundy:"linear-gradient(135deg,#7f1d3a,#f5d78e)"};
Array.prototype.forEach.call(thSeg.querySelectorAll("button"),function(b,i){var k=["os","gold","emerald","navy","burgundy"][i];var d=mhEl("i","mh-swatch");d.style.background=thDots[k];b.insertBefore(d,b.firstChild)});
look.appendChild(thSeg);
/* নোটিফিকেশন ও রিমাইন্ডার */
notify.appendChild(mhEl("div","gh","অবস্থা"));
var perm=("Notification" in window)?Notification.permission:"unsupported";
notify.appendChild(mhEl("small",null,perm==="granted"?"✓ অনুমতি দেওয়া আছে। অ্যাপ বন্ধ থাকলেও আসবে (লগইন থাকলে)।":perm==="denied"?"✗ অনুমতি ব্লক — ব্রাউজারের সাইট সেটিংস থেকে দিন।":"অনুমতি দেওয়া হয়নি।"));
if(perm==="default")notify.appendChild(mhBtn("নোটিফিকেশন চালু করুন","primary",function(){
Notification.requestPermission().then(function(r){toast(r==="granted"?"নোটিফিকেশন চালু হয়েছে":"নোটিফিকেশন চালু হয়নি");
if(r==="granted"&&typeof pushOn==="function")pushOn(true);mhSettingsDraw()})}));
var sndWrap=mhEl("label","mh-check");var snd=document.createElement("input");snd.type="checkbox";snd.checked=x.ntSound!==0;
snd.onchange=function(){x.ntSound=snd.checked?1:0;mhExtraSave(x);toast(snd.checked?"শব্দ ও কম্পন চালু":"নীরব নোটিফিকেশন")};
sndWrap.appendChild(snd);sndWrap.appendChild(mhEl("span",null,"শব্দ ও কম্পন"));notify.appendChild(sndWrap);
try{
var upcoming=(typeof mhPushEvents==="function"?mhPushEvents():[]).filter(function(e){return e.at>Date.now()}).sort(function(a,b){return a.at-b.at}).slice(0,6);
if(upcoming.length){notify.appendChild(mhEl("div","gh","পরের রিমাইন্ডার"));
upcoming.forEach(function(e){var d=new Date(e.at);
notify.appendChild(mhEl("small",null,"• "+e.title+" — "+d.toLocaleDateString("bn-BD",{day:"numeric",month:"long"})+" "+d.toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"})))})}
}catch(e){}
notify.appendChild(mhEl("div","gh","দৈনিক সারাংশ (দিনে দুইবার)"));
var dgOn=x.digest.on?1:0;
notify.appendChild(mhSeg([[0,"বন্ধ"],[1,"চালু"]],dgOn,function(v){dgOn=+v}));
var am=mhInput("time","",x.digest.am),pm=mhInput("time","",x.digest.pm);
notify.appendChild(mhField("প্রথম সময় — আজকের কাজ",am));notify.appendChild(mhField("দ্বিতীয় সময় — বাকি কাজ",pm));
notify.appendChild(mhEl("div","gh","রোজার রিমাইন্ডার"));
var rzOn=x.rozaRm.on?1:0;
notify.appendChild(mhSeg([[0,"বন্ধ"],[1,"চালু"]],rzOn,function(v){rzOn=+v}));
var sh=mhSelect([[0,"সেহরি শেষে"],[10,"১০ মিনিট আগে"],[20,"২০ মিনিট আগে"],[30,"৩০ মিনিট আগে"],[45,"৪৫ মিনিট আগে"],[60,"১ ঘণ্টা আগে"]],x.rozaRm.sh);
var ni=mhInput("time","",x.rozaRm.ni||"21:00");
notify.appendChild(mhField("সেহরির আগে মনে করানো",sh));notify.appendChild(mhField("আগের রাতে মনে করানো",ni));
var wkWrap=mhEl("label","mh-check");var wk=document.createElement("input");wk.type="checkbox";wk.checked=!!x.rozaRm.wk;
wkWrap.appendChild(wk);wkWrap.appendChild(mhEl("span",null,"সোম–বৃহস্পতিবারও ধরুন"));notify.appendChild(wkWrap);
notify.appendChild(mhEl("div","gh","রাতের খরচ-চেক"));
var ntOn=x.night.on?1:0;
notify.appendChild(mhSeg([[0,"বন্ধ"],[1,"চালু"]],ntOn,function(v){ntOn=+v}));
var nt=mhInput("time","",x.night.time);notify.appendChild(mhField("খরচ-চেকের সময়",nt));
notify.appendChild(mhBtn("সংরক্ষণ","primary",function(){
x.digest={on:dgOn,am:am.value||"07:00",pm:pm.value||"22:00"};
x.rozaRm={on:rzOn,sh:+sh.value,ift:1,ni:ni.value,wk:wk.checked?1:0};
x.night.on=ntOn;x.night.time=nt.value||"21:00";
mhExtraSave(x);toast("সংরক্ষণ হয়েছে");
try{if(typeof ntH!=="undefined"){ntH=parseInt(x.digest.am,10)||8;if(typeof save==="function")save();if(typeof pushOn==="function")pushOn(true)}}catch(e){}
if((dgOn||rzOn||ntOn)&&typeof Notification!=="undefined"&&Notification.permission==="default")Notification.requestPermission();
mhSettingsDraw()}));
notify.appendChild(mhBtn("রিমাইন্ডার পরীক্ষা","ghost",function(){
if(typeof Notification!=="undefined"&&Notification.permission!=="granted"){Notification.requestPermission().then(function(){mhNotify("পরীক্ষা","রিমাইন্ডার ঠিকমতো কাজ করছে","mh-test-"+Date.now())})}
else mhNotify("পরীক্ষা","রিমাইন্ডার ঠিকমতো কাজ করছে","mh-test-"+Date.now())}));
/* কাজের সেটিং: হোমের আবহাওয়া */
var wxWrap=mhEl("label","mh-check");var wx=document.createElement("input");wx.type="checkbox";wx.checked=!!x.homeWx;
wx.onchange=function(){x.homeWx=wx.checked?1:0;mhExtraSave(x);toast(wx.checked?"হোমে আবহাওয়া দেখানো হবে":"হোমে আবহাওয়া লুকানো হলো")};
wxWrap.appendChild(wx);wxWrap.appendChild(mhEl("span",null,"হোমে আবহাওয়া কার্ড দেখান"));work.appendChild(wxWrap);
var locNow=mhWxLoc();
work.appendChild(mhEl("small",null,"আবহাওয়ার এলাকা: "+locNow.name));
var locIn=mhInput("text","","এলাকার নাম লিখুন (যেমন: বরিশাল)");
work.appendChild(locIn);
var locActs=mhEl("div","acts");
locActs.appendChild(mhBtn("এলাকা সংরক্ষণ","primary",function(){var q=locIn.value.trim();if(!q){toast("এলাকার নাম লিখুন");return}
fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=1&language=bn").then(function(r){return r.json()}).then(function(g){
var p=g&&g.results&&g.results[0];if(!p){toast("এলাকা পাওয়া যায়নি");return}
x.wxLoc={name:p.name,lat:p.latitude,lon:p.longitude};mhExtraSave(x);toast("আবহাওয়ার এলাকা: "+p.name);mhSettingsDraw()}).catch(function(){toast("ইন্টারনেট দেখুন")})}));
locActs.appendChild(mhBtn("আমার লোকেশন","ghost",function(){
if(!navigator.geolocation){toast("লোকেশন পাওয়া যায়নি");return}
navigator.geolocation.getCurrentPosition(function(pos){
x.wxLoc={name:"আমার এলাকা",lat:+pos.coords.latitude.toFixed(4),lon:+pos.coords.longitude.toFixed(4)};
mhExtraSave(x);toast("লোকেশন সংরক্ষণ হয়েছে");mhSettingsDraw()},function(){toast("লোকেশনের অনুমতি দিন")})}));
work.appendChild(locActs);
/* ইন্টারনেট (AloBD): মেয়াদ শেষের দিন সন্ধ্যা ৬টায় বিলের কাজ */
work.appendChild(mhEl("small",null,"ইন্টারনেট (AloBD)"+(x.aloExp?" · মেয়াদ শেষ: "+x.aloExp:"")));
var aloU=mhInput("text",x.aloU||"","AloBD ইউজারনেম");work.appendChild(aloU);
var aloP=mhInput("password",x.aloP||"","AloBD পাসওয়ার্ড");
var aloPw=mhEl("div","mh-pw");aloPw.appendChild(aloP);
var eye=mhBtn("দেখুন","ghost",function(){aloP.type=aloP.type==="password"?"text":"password";eye.textContent=aloP.type==="password"?"দেখুন":"লুকান"});
aloPw.appendChild(eye);work.appendChild(aloPw);
var aloActs=mhEl("div","acts");
aloActs.appendChild(mhBtn("সংরক্ষণ ও মেয়াদ দেখুন","primary",function(){
x.aloU=aloU.value.trim();x.aloP=aloP.value;mhExtraSave(x);mhAloCheck(true)}));
work.appendChild(aloActs);
/* অ্যাকাউন্ট ও সিঙ্ক: MyHayat থেকে ডাটা আনা */
account.appendChild(mhEl("small",null,"MyHayat-এর ব্যাকআপ ফাইল দিন — সব ডাটা চলে আসবে।"));
var file=document.createElement("input");file.type="file";file.accept="application/json,.json";
file.onchange=function(){
var f=file.files&&file.files[0];if(!f)return;
var r=new FileReader();r.onload=function(){
var doImport=function(){
try{var dl=JSON.parse(r.result);var counts=mhImportMyHayat(dl);
if(!counts){toast("ফাইলটি MyHayat ব্যাকআপ নয়");return}
var parts=Object.keys(counts).map(function(k){return k+" "+mhBn(counts[k])+"টি"});
toast(parts.length?"আনা হয়েছে: "+parts.join(", "):"আনার মতো ডাটা পাওয়া যায়নি");
mhSettingsDraw();
}catch(e){toast("ফাইল পড়া যায়নি")}};
if(typeof mhLazyAll==="function")mhLazyAll().then(doImport,doImport);else doImport()};
r.readAsText(f)};
file.className="mh-file";var fw=mhEl("label","mh-file-wrap");fw.appendChild(mhEl("span",null,"📁 ব্যাকআপ ফাইল বেছে নিন"));fw.appendChild(file);account.appendChild(fw);
/* অ্যাপ */
var a2=mhEl("div","acts");
a2.appendChild(mhBtn("আপডেট ও ক্যাশ পরিষ্কার","ghost",function(){
if(!confirm("ক্যাশ পরিষ্কার করে অ্যাপ আবার লোড হবে। ডাটা থাকবে।"))return;
var jobs=[];
if(window.caches)jobs.push(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}));
if(navigator.serviceWorker)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}));
Promise.all(jobs).then(function(){location.reload()}).catch(function(){location.reload()})}));
app.appendChild(a2);
app.appendChild(mhEl("div","gh","বিপজ্জনক"));
app.appendChild(mhBtn("সব তথ্য মুছুন","del",function(){
if(!confirm("এই ডিভাইসের সব তথ্য মুছে যাবে। নিশ্চিত?"))return;
if(!confirm("সত্যিই সব মুছবেন? ব্যাকআপ না থাকলে ফেরানো যাবে না।"))return;
Object.keys(localStorage).filter(function(k){return k.indexOf("amarKaj")===0&&k!=="amarKajLock"}).forEach(function(k){localStorage.removeItem(k)});
if(typeof localWipe==="function")localWipe();
toast("সব তথ্য মোছা হয়েছে");setTimeout(function(){location.reload()},800)}));
}
/* সেটিংয়ের ভাগ খোলা-বন্ধ; শেষ খোলা ভাগ মনে থাকে */
function mhAccInit(){
var x=mhExtra();var open=x.setOpen||"";
document.querySelectorAll(".mh-acc").forEach(function(acc){
var key=acc.dataset.acc,head=acc.querySelector(".mh-acc-head"),body=acc.querySelector(".mh-acc-body");
if(!head||!body||head.dataset.wired)return;head.dataset.wired="1";
function paint(){var on=open===key;body.style.display=on?"":"none";acc.classList.toggle("open",on);head.setAttribute("aria-expanded",String(on))}
paint();
head.onclick=function(){open=open===key?"":key;x.setOpen=open;mhExtraSave(x);
document.querySelectorAll(".mh-acc").forEach(function(a){
var b=a.querySelector(".mh-acc-body"),h=a.querySelector(".mh-acc-head"),on=open===a.dataset.acc;
if(b)b.style.display=on?"":"none";a.classList.toggle("open",on);if(h)h.setAttribute("aria-expanded",String(on))})};
});
}
document.addEventListener("DOMContentLoaded",function(){mhSettingsDraw();mhAccInit()});
setTimeout(function(){mhSettingsDraw();mhAccInit()},800);

/* "আরও" পাতার ওপরের অংশ: খোঁজা ও প্রিয় জিনিস (পিন করা) */
var mhFavEdit=0;

/* আরও পেজ: অ্যাপের মতো আইকন গ্রিড */
var MH_GRID=[["ইবাদত", [["namaz", "নামাজ", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#d1f5ea\"/><path d=\"M21 9.5a7.5 7.5 0 1 0 0 13 6 6 0 0 1 0-13z\" fill=\"#0f9f7a\"/><circle cx=\"22\" cy=\"10\" r=\"1.6\" fill=\"#fbbf24\"/></svg>"], ["zikr", "জিকির", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#ede9fe\"/><circle cx=\"16\" cy=\"8.5\" r=\"2.4\" fill=\"#6b4fd8\"/><circle cx=\"22.6\" cy=\"12.3\" r=\"2.4\" fill=\"#6b4fd8\"/><circle cx=\"22.6\" cy=\"19.7\" r=\"2.4\" fill=\"#8b6fe8\"/><circle cx=\"16\" cy=\"23.5\" r=\"2.4\" fill=\"#8b6fe8\"/><circle cx=\"9.4\" cy=\"19.7\" r=\"2.4\" fill=\"#a78bfa\"/><circle cx=\"9.4\" cy=\"12.3\" r=\"2.4\" fill=\"#a78bfa\"/></svg>"], ["roza", "নফল রোজা", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#fef3c7\"/><path d=\"M19.5 9a7.5 7.5 0 1 0 0 14 6 6 0 0 1 0-14z\" fill=\"#d97706\"/><circle cx=\"22.5\" cy=\"11\" r=\"1.6\" fill=\"#6b4fd8\"/></svg>"], ["ramadan", "রমজান", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#e0e7ff\"/><path d=\"M20 9a7.5 7.5 0 1 0 0 14 6 6 0 0 1 0-14z\" fill=\"#4338ca\"/><circle cx=\"22\" cy=\"11\" r=\"1.6\" fill=\"#fbbf24\"/></svg>"], ["khatm", "কুরআন খতম", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 6h13a3 3 0 0 1 3 3v17H11a3 3 0 0 1-3-3z\" fill=\"#0f9f7a\"/><path d=\"M8 23a3 3 0 0 1 3-3h13\" fill=\"none\" stroke=\"#d1f5ea\" stroke-width=\"2\"/></svg>"], ["learn", "নামাজ শেখা", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#d1f5ea\"/><path d=\"M11 22V13a5 5 0 0 1 10 0v9\" fill=\"none\" stroke=\"#0f9f7a\" stroke-width=\"2.4\"/><path d=\"M16 6v3\" stroke=\"#0f9f7a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>"]]], ["কাজ ও পরিকল্পনা", [["pending", "বাকি কাজ", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#fde7c8\"/><path d=\"M16 9v8l5 3\" fill=\"none\" stroke=\"#f08a24\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"], ["meet", "সাক্ষাৎ", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"13\" r=\"5\" fill=\"#dbeafe\"/><circle cx=\"21\" cy=\"13\" r=\"5\" fill=\"#bfdbfe\"/><path d=\"M5 26c1.5-4 4-6 7-6s5.5 2 7 6M16 26c1-3 2.5-4.5 5-4.5s4 1.5 5 4.5\" fill=\"#3b82f6\"/></svg>"], ["pc", "কম্পিউটার", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"7\" width=\"22\" height=\"15\" rx=\"3\" fill=\"#e0e7ff\"/><rect x=\"8\" y=\"10\" width=\"16\" height=\"9\" rx=\"2\" fill=\"#6b4fd8\"/><path d=\"M12 26h8\" stroke=\"#6b4fd8\" stroke-width=\"2.5\" stroke-linecap=\"round\"/></svg>"], ["find", "খুঁজুন", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"14\" cy=\"14\" r=\"8\" fill=\"#e0e7ff\" stroke=\"#6b4fd8\" stroke-width=\"2.5\"/><path d=\"M20 20l7 7\" stroke=\"#6b4fd8\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>"], ["stats", "পরিসংখ্যান", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"4\" y=\"16\" width=\"6\" height=\"11\" rx=\"2\" fill=\"#a78bfa\"/><rect x=\"13\" y=\"8\" width=\"6\" height=\"19\" rx=\"2\" fill=\"#6b4fd8\"/><rect x=\"22\" y=\"12\" width=\"6\" height=\"15\" rx=\"2\" fill=\"#c4b5fd\"/></svg>"]]], ["টাকা", [["money", "হিসাব", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"3\" y=\"8\" width=\"26\" height=\"18\" rx=\"5\" fill=\"#22a55b\"/><circle cx=\"16\" cy=\"17\" r=\"5\" fill=\"#bbf7d0\"/><path d=\"M16 14.5v5M14.3 16h3.4\" stroke=\"#14804a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>"]]], ["পড়াশোনা", [["study", "পড়াশোনা", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#fef3c7\"/><path d=\"M16 10v6l4 3\" fill=\"none\" stroke=\"#d97706\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></svg>"]]], ["ব্যক্তিগত", [["vault", "তথ্যভান্ডার", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#ede9fe\"/><circle cx=\"16\" cy=\"13\" r=\"4\" fill=\"#6b4fd8\"/><path d=\"M8 25c2-4 5-6 8-6s6 2 8 6\" fill=\"#a78bfa\"/></svg>"], ["items", "জিনিসের মেয়াদ", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"9\" width=\"20\" height=\"16\" rx=\"4\" fill=\"#ffedd5\"/><path d=\"M6 15h20\" stroke=\"#ea580c\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"20\" r=\"2.4\" fill=\"#ea580c\"/></svg>"], ["bag", "সফরের ব্যাগ", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#ffedd5\"/><rect x=\"9\" y=\"12\" width=\"14\" height=\"11\" rx=\"2\" fill=\"#ea580c\"/><path d=\"M13 12v-1.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5V12\" fill=\"none\" stroke=\"#9a3412\" stroke-width=\"1.4\"/><path d=\"M9 17h14\" stroke=\"#fed7aa\" stroke-width=\"1.2\"/></svg>"]]], ["সেটিং", [["grp-settings", "সেটিং", "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#e5e7eb\"/><path d=\"M16 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z\" fill=\"#6f6a82\"/></svg>"]]]];
function mhGridDraw(top){
MH_GRID.forEach(function(g){
var card=mhCard(g[0]);card.classList.add("mh-grid-card");
var grid=mhEl("div","mh-grid");
g[1].forEach(function(it){
var a=mhEl("a","mh-grid-item");a.href="#"+it[0];
a.innerHTML=it[2];
a.appendChild(mhEl("span",null,it[1]));
grid.appendChild(a)});
card.appendChild(grid);top.appendChild(card)});
}
function mhMoreOpen(){
var top=document.getElementById("mhMoreTop");if(!top)return;top.textContent="";
var x=mhExtra();
if(!Array.isArray(x.fav))x.fav=["namaz","wallet","study","meet"];
var c=mhCard("প্রিয়");
var favRow=mhEl("div","mh-fav");
x.fav.forEach(function(id){
var page=MH_PAGES.find(function(p){return p[0]===id});if(!page)return;
var a=mhEl("a",null,page[1]);a.href="#"+id;favRow.appendChild(a)});
if(!x.fav.length)favRow.appendChild(mhEl("small",null,"কিছু পিন করা নেই"));
c.appendChild(favRow);
c.appendChild(mhBtn(mhFavEdit?"সাজানো শেষ":"প্রিয় সাজান","ghost",function(){mhFavEdit=mhFavEdit?0:1;mhMoreOpen()}));
if(mhFavEdit){
c.appendChild(mhEl("small",null,"সর্বোচ্চ ৬টি পিন করা যাবে। চাপলেই যোগ বা বাদ হবে।"));
var chips=mhEl("div","chips");
MH_PAGES.filter(function(p){return["home","today","more"].indexOf(p[0])<0}).forEach(function(p){
var on=x.fav.indexOf(p[0])>=0;
var b=mhBtn((on?"★ ":"")+p[1],"",function(){
var i=x.fav.indexOf(p[0]);
if(i>=0)x.fav.splice(i,1);
else if(x.fav.length>=6){toast("সর্বোচ্চ ৬টি পিন করা যাবে");return}
else x.fav.push(p[0]);
mhExtraSave(x);mhMoreOpen()});
b.setAttribute("aria-pressed",String(on));chips.appendChild(b)});
c.appendChild(chips);
}
top.appendChild(c);
var searchCard=mhCard("পেজ খুঁজুন");
var inp=mhInput("search","পেজের নাম লিখুন…");
var results=mhEl("div","mh-fav");
inp.oninput=function(){
results.textContent="";var q=inp.value.trim().toLowerCase();if(!q)return;
MH_PAGES.filter(function(p){return p[1].toLowerCase().indexOf(q)>=0||p[0].indexOf(q)>=0}).forEach(function(p){
var a=mhEl("a",null,p[1]);a.href="#"+p[0];results.appendChild(a)});
if(!results.children.length)results.appendChild(mhEl("small",null,"কোনো পেজ মিলল না"))};
searchCard.appendChild(inp);searchCard.appendChild(results);
top.appendChild(searchCard);mhGridDraw(top);
}

function mhWeatherOpen(){var R=document.getElementById("wxRoot");if(!R)return;R.textContent="";
var back=mhEl("a","mh-back","‹ হোম");back.href="#home";R.appendChild(back);
var loc=mhWxLoc(),hero=mhCard(loc.name+" · আবহাওয়া","আজসহ আগামী ৭ দিন");hero.classList.add("mh-hero","mh-wx-hero");R.appendChild(hero);
var body=mhEl("div");body.appendChild(mhEl("small",null,"লোড হচ্ছে…"));R.appendChild(body);
mhWeatherLoad(body,function(d){body.textContent="";
if(!d||!d.current){body.appendChild(mhEmpty("আবহাওয়া পাওয়া যায়নি"));return}
var cur=d.current,c=mhCard("এখন");c.classList.add("mh-wx-now");var bt=mhEl("div","mh-wx-big",mhBn(Math.round(cur.temperature_2m))+"°C");c.appendChild(bt);c.appendChild(mhEl("small",null,MH_WX_LABEL[cur.weather_code]||""));
c.appendChild(mhRow("অনুভূত",mhBn(Math.round(cur.apparent_temperature))+"°C"));
c.appendChild(mhRow("আর্দ্রতা",mhBn(cur.relative_humidity_2m)+"%"));
c.appendChild(mhRow("বাতাস",mhBn(Math.round(cur.wind_speed_10m))+" কিমি/ঘণ্টা"));
body.appendChild(c);
if(d.daily&&d.daily.time)d.daily.time.forEach(function(day,i){
var card=mhEl("div","mh-card mh-wx-day");
card.innerHTML=mhWxIcon(d.daily.weather_code[i],34)+'<div class="mh-wx-day-main"><b>'+(i===0?"আজ":mhParseDay(day).toLocaleDateString("bn-BD",{weekday:"long",day:"numeric",month:"long"}))+'</b><small>'+(MH_WX_LABEL[d.daily.weather_code[i]]||"")+" · বৃষ্টি "+mhBn(d.daily.precipitation_probability_max[i]||0)+'%</small></div><b class="mh-wx-day-temp">'+mhBn(Math.round(d.daily.temperature_2m_min[i]))+"°–"+mhBn(Math.round(d.daily.temperature_2m_max[i]))+'°</b>';
body.appendChild(card)})})}

/* AloBD মেয়াদ: দিনে একবার দেখে, শেষের দিন সন্ধ্যা ৬টায় কাজ যোগ করে */
function mhAloCheck(force){
try{var x=mhExtra();if(!x.aloU||!x.aloP)return;
var today=mhToday();if(!force&&x.aloDay&&(new Date(today)-new Date(x.aloDay))<10*864e5)return;
fetch("/api/alo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({u:x.aloU,p:x.aloP})})
.then(function(r){return r.json()}).then(function(j){
if(!j||!j.ok){if(force)toast(j&&j.error?j.error:"AloBD থেকে ডাটা আসেনি");return}
var dt=new Date(j.expiry);if(isNaN(dt))return;
var exp=dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(dt.getDate()).padStart(2,"0");
x=mhExtra();x.aloDay=today;x.aloExp=exp;mhExtraSave(x);
var title="ইন্টারনেট বিল দিন (AloBD)";
var exists=(typeof tasks!=="undefined"?tasks:[]).some(function(t){return t.t===title&&t.d===exp});
if(!exists&&exp>=today&&typeof tasks!=="undefined"){
tasks.push({id:mhId("t"),t:title,s:"personal",rep:"once",d:exp,tm:"18:00",rm:"60",nt:(j.package||"")+(j.rate?" · "+j.rate+" টাকা":""),c:today,u:Date.now()});
if(typeof save==="function")save();if(typeof render==="function")render()}
if(force)toast("মেয়াদ শেষ: "+exp+" · সন্ধ্যা ৬টায় কাজ যোগ হয়েছে")})
.catch(function(){if(force)toast("ইন্টারনেট দেখুন")})}catch(e){}}
setTimeout(function(){mhAloCheck(false)},4000);


/* ওষুধ বিভাগ (জিনিস পেজে): প্রতিদিনের, নির্দিষ্ট দিন পর পর, রক্তদান, মেয়াদ */
function mhMedSection(R){
var x=mhExtra(),today=mhToday();
mhHead(R,"ওষুধ");
var c1=mhCard("প্রতিদিনের ওষুধ / ভিটামিন");
(x.meds||[]).forEach(function(m,i){var row=mhEl("div","mh-row");
row.appendChild(mhEl("span",null,m.name+" · "+m.time));
row.appendChild(mhBtn("মুছুন","ghost",function(){var y=mhExtra();y.meds.splice(i,1);mhExtraSave(y);mhItemsDraw()}));
c1.appendChild(row)});
if(!(x.meds||[]).length)c1.appendChild(mhEl("small",null,"কোনো ওষুধ যোগ করা নেই"));
var mn=mhInput("text","","ওষুধের নাম"),mt=mhInput("time","08:00");
c1.appendChild(mn);c1.appendChild(mt);
var a1=mhEl("div","acts");a1.appendChild(mhBtn("যোগ করুন","primary",function(){
if(!mn.value.trim()){toast("ওষুধের নাম লিখুন");return}
var y=mhExtra();y.meds=y.meds||[];y.meds.push({name:mn.value.trim(),time:mt.value||"08:00"});
y.meds.sort(function(a,b){return a.time<b.time?-1:1});mhExtraSave(y);mhItemsDraw();toast("যোগ হয়েছে")}));
c1.appendChild(a1);R.appendChild(c1);
var c2=mhCard("নির্দিষ্ট দিন পর পর খাওয়ার ওষুধ","যেমন কৃমির ওষুধ — শেষ কবে খেয়েছেন আর কত দিন পর পর, দিলেই পরের তারিখ মনে করিয়ে দেবে");
(x.medInt||[]).forEach(function(m,i){
var due=mhAddDays(m.last,m.days),left=mhDaysBetween(today,due);
var row=mhEl("div","mh-row");
row.appendChild(mhEl("span",null,m.name+" · শেষ "+mhDateBn(m.last)+" · প্রতি "+mhBn(m.days)+" দিনে · "+
(left>0?mhBn(left)+" দিন বাকি ("+mhDateBn(due)+")":left===0?"আজ খাওয়ার দিন":"⚠️ "+mhBn(-left)+" দিন পেরিয়ে গেছে")));
row.appendChild(mhBtn("আজ খেয়েছি","primary",function(){var y=mhExtra();y.medInt[i].last=today;mhExtraSave(y);mhItemsDraw();toast("লিখে রাখা হলো")}));
row.appendChild(mhBtn("মুছুন","ghost",function(){var y=mhExtra();y.medInt.splice(i,1);mhExtraSave(y);mhItemsDraw()}));
c2.appendChild(row)});
var in1=mhInput("text","","ওষুধের নাম (যেমন: কৃমির ওষুধ)"),in2=mhInput("number","","কত দিন পর পর (যেমন: ৯০)"),in3=mhInput("date","",today);
c2.appendChild(in1);c2.appendChild(in2);c2.appendChild(mhField("শেষ খাওয়ার তারিখ",in3));
var a2=mhEl("div","acts");a2.appendChild(mhBtn("যোগ করুন","primary",function(){
var d=parseInt(in2.value,10);
if(!in1.value.trim()||!d||d<1){toast("নাম আর কত দিন পর পর লিখুন");return}
var y=mhExtra();y.medInt=y.medInt||[];y.medInt.push({name:in1.value.trim(),days:d,last:in3.value||today});
mhExtraSave(y);mhItemsDraw();toast("যোগ হয়েছে")}));
c2.appendChild(a2);R.appendChild(c2);
var c3=mhCard("রক্তদান");
if(x.blood&&x.blood.last){var bd=mhDaysBetween(x.blood.last,today);
c3.appendChild(mhEl("p",null,"শেষ রক্ত দিয়েছেন "+mhDateBn(x.blood.last)+" — "+mhBn(bd)+" দিন হলো"+(bd>=90?"। আবার দেওয়ার সময় হয়েছে (সাধারণত ৩ মাস পর)":"")))}
else c3.appendChild(mhEl("small",null,"শেষ রক্ত দেওয়ার তারিখ দিন, প্রতিদিন হিসাব দেখাবে"));
var bl=mhInput("date","",(x.blood&&x.blood.last)||today);c3.appendChild(mhField("শেষ রক্তদানের তারিখ",bl));
var a3=mhEl("div","acts");a3.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
var y=mhExtra();y.blood={last:bl.value||today};mhExtraSave(y);mhItemsDraw();toast("সংরক্ষণ হয়েছে")}));
c3.appendChild(a3);R.appendChild(c3);
var c4=mhCard("বাসায় থাকা ওষুধের মেয়াদ","মেয়াদ শেষের ৩০, ১৫, ১০ ও ৫ দিন আগে মনে করিয়ে দেবে");
(x.medExp||[]).slice().sort(function(a,b){return a.exp<b.exp?-1:1}).forEach(function(m){
var d=mhDaysBetween(today,m.exp),row=mhEl("div","mh-row");
var sp=mhEl("span",null,m.name+" · মেয়াদ "+mhDateBn(m.exp)+" · "+
(d<0?"⛔ মেয়াদ শেষ — এই ওষুধ খাওয়া উচিত নয়":d===0?"আজই মেয়াদ শেষ":mhBn(d)+" দিন বাকি"));
if(d<0)sp.style.color="#d33";else if(d<=30)sp.style.color="#e07b00";
row.appendChild(sp);
row.appendChild(mhBtn("মুছুন","ghost",function(){var y=mhExtra();y.medExp=y.medExp.filter(function(z){return z!==m&&!(z.name===m.name&&z.exp===m.exp)});mhExtraSave(y);mhItemsDraw()}));
c4.appendChild(row)});
if(!(x.medExp||[]).length)c4.appendChild(mhEl("small",null,"কোনো ওষুধের মেয়াদ লেখা নেই"));
var en=mhInput("text","","ওষুধের নাম"),ee=mhInput("date","",today);
c4.appendChild(en);c4.appendChild(mhField("মেয়াদ শেষের তারিখ",ee));
var a4=mhEl("div","acts");a4.appendChild(mhBtn("যোগ করুন","primary",function(){
if(!en.value.trim()||!ee.value){toast("নাম আর মেয়াদের তারিখ দিন");return}
var y=mhExtra();y.medExp=y.medExp||[];y.medExp.push({name:en.value.trim(),exp:ee.value});
mhExtraSave(y);mhItemsDraw();toast("যোগ হয়েছে")}));
c4.appendChild(a4);R.appendChild(c4);
}


/* ব্যবহারের হিসাব: কতদিন ব্যবহার হলো, কবে বদলাতে হবে (যেমন এয়ার ফ্রেশনার) */

/* দাঁত ও চোখের চেকআপ: ৬ মাস পর মনে করানো */
function mhHealthSection(R){
var x=mhExtra();x.health=x.health||{};
var c=mhCard("দাঁত ও চোখের চেকআপ","৬ মাস পর পর মনে করিয়ে দেবে");
[["teeth","🦷 দাঁতের চেকআপ"],["eye","👁️ চোখের পরীক্ষা"]].forEach(function(k){
var last=x.health[k[0]]||"",next=last?mhAddDays(last,180):"",left=next?mhDaysBetween(mhToday(),next):null;
var row=mhRow(k[1],last?(left>0?mhBn(left)+" দিন বাকি":"সময় হয়ে গেছে ⚠️"):"তারিখ দেওয়া নেই",
last?("শেষ: "+mhDateBn(last)+" · পরের: "+mhDateBn(next)):"");
row.appendChild(mhBtn("আজ করেছি","rs",function(){var e=mhExtra();e.health=e.health||{};e.health[k[0]]=mhToday();mhExtraSave(e);toast("লেখা হয়েছে ✓");mhItemsDraw()}));
c.appendChild(row)});
R.appendChild(c);
}
/* প্রিয়জনের জন্মদিন/বিশেষ দিন */
function mhBdaySection(R){
var x=mhExtra();x.bdays=x.bdays||[];
var c=mhCard("জন্মদিন ও বিশেষ দিন","৭ দিন আগে ও আগের দিন মনে করিয়ে দেবে");
x.bdays.slice().sort(function(a,b){return mhBdayLeft(a.d)-mhBdayLeft(b.d)}).forEach(function(b,i){
var left=mhBdayLeft(b.d);
var row=mhRow(b.n,left===0?"আজই 🎉":mhBn(left)+" দিন বাকি",mhDateBn(mhToday().slice(0,5)+b.d)+(b.g?" · উপহার: "+b.g:""));
row.appendChild(mhBtn("মুছুন","rs",function(){var e=mhExtra();e.bdays.splice(e.bdays.indexOf(b),1);mhExtraSave(e);mhItemsDraw()}));
c.appendChild(row)});
var nn=mhInput("text","নাম"),dd=mhInput("date",""),gg=mhInput("text","উপহারের নোট (ঐচ্ছিক)");
c.appendChild(mhField("নাম",nn));c.appendChild(mhField("জন্মদিন",dd));c.appendChild(mhField("উপহারের নোট",gg));
c.appendChild(mhBtn("যোগ করুন","primary",function(){
if(!nn.value.trim()||!dd.value){toast("নাম ও তারিখ দিন");return}
var e=mhExtra();e.bdays=e.bdays||[];e.bdays.push({n:nn.value.trim(),d:dd.value.slice(5),g:gg.value.trim()});
mhExtraSave(e);toast("যোগ হয়েছে ✓");mhItemsDraw()}));
R.appendChild(c);
}
function mhBdayLeft(md){
var t=mhToday(),y=+t.slice(0,4),cand=y+"-"+md;
if(cand<t)cand=(y+1)+"-"+md;
return mhDaysBetween(t,cand);
}
function mhUseSection(R){
var x=mhExtra(),today=mhToday();
mhHead(R,"ব্যবহারের হিসাব");
var c=mhCard("কতদিন ব্যবহার হলো","শুরু করার তারিখ দিলে কতদিন হলো দেখাবে; বদলানোর দিন আর নোটিফিকেশন চাইলে তাও দেওয়া যাবে");
(x.useTrack||[]).forEach(function(m,i){
var used=mhDaysBetween(m.start,today),row=mhEl("div","mh-row"),txt=m.name+" · "+mhBn(used)+" দিন ব্যবহার হলো";
if(m.days){var due=mhAddDays(m.start,m.days),left=mhDaysBetween(today,due);
txt+=" · "+(left>0?"বদলাতে "+mhBn(left)+" দিন বাকি ("+mhDateBn(due)+")":left===0?"আজ বদলানোর দিন":"⚠️ বদলানোর সময় "+mhBn(-left)+" দিন পেরিয়ে গেছে")}
row.appendChild(mhEl("span",null,txt));
row.appendChild(mhBtn("আজ বদলেছি","primary",function(){var y=mhExtra();y.useTrack[i].start=today;mhExtraSave(y);mhItemsDraw();toast("নতুন করে হিসাব শুরু")}));
row.appendChild(mhBtn("মুছুন","ghost",function(){var y=mhExtra();y.useTrack.splice(i,1);mhExtraSave(y);mhItemsDraw()}));
c.appendChild(row)});
if(!(x.useTrack||[]).length)c.appendChild(mhEl("small",null,"কিছু যোগ করা নেই"));
var un=mhInput("text","","জিনিসের নাম (যেমন: এয়ার ফ্রেশনার)"),us=mhInput("date","",today),ud=mhInput("number","","কত দিন পর বদলাতে হয় (না দিলেও চলবে)");
var ul=mhEl("label","mh-check");var uc=document.createElement("input");uc.type="checkbox";
ul.appendChild(uc);ul.appendChild(document.createTextNode(" বদলানোর দিনে নোটিফিকেশন দেবে"));
c.appendChild(un);c.appendChild(mhField("ব্যবহার শুরুর তারিখ",us));c.appendChild(ud);c.appendChild(ul);
var a=mhEl("div","acts");a.appendChild(mhBtn("যোগ করুন","primary",function(){
if(!un.value.trim()){toast("জিনিসের নাম লিখুন");return}
var y=mhExtra();y.useTrack=y.useTrack||[];
y.useTrack.push({name:un.value.trim(),start:us.value||today,days:parseInt(ud.value,10)||0,notify:uc.checked?1:0});
mhExtraSave(y);mhItemsDraw();toast("যোগ হয়েছে")}));
c.appendChild(a);R.appendChild(c);
}

/* ওষুধের হোম কার্ড + সময়ে মনে করানো */
function mhMedCard(){try{var x=mhExtra();var hasInt=(x.medInt||[]).some(function(m){return mhDaysBetween(mhToday(),mhAddDays(m.last,m.days))<=0});var hasExp=(x.medExp||[]).some(function(m){return mhDaysBetween(mhToday(),m.exp)<0});if((!x.meds||!x.meds.length)&&!hasInt&&!hasExp)return null;
var today=mhToday();x.medDone=x.medDone||{};var done=x.medDone[today]||{};
var c=mhCard("আজকের ওষুধ");var any=false;
(x.meds||[]).forEach(function(m){any=true;var row=mhEl("div","mh-row");
row.appendChild(mhEl("span",null,m.name+" · "+m.time));
var b=mhBtn(done[m.name+m.time]?"খেয়েছি ✓":"খেয়েছি",done[m.name+m.time]?"ghost":"primary",function(){
var y=mhExtra();y.medDone=y.medDone||{};y.medDone[today]=y.medDone[today]||{};
y.medDone[today][m.name+m.time]=y.medDone[today][m.name+m.time]?0:1;mhExtraSave(y);
if(typeof homeDraw==="function")homeDraw()});
row.appendChild(b);c.appendChild(row)});
(x.medInt||[]).forEach(function(m){var due=mhAddDays(m.last,m.days);
if(mhDaysBetween(today,due)<=0){any=true;var r=mhEl("div","mh-row");
r.appendChild(mhEl("span",null,"⚠️ "+m.name+" খাওয়ার সময় হয়েছে"));c.appendChild(r)}});
(x.medExp||[]).forEach(function(m){if(mhDaysBetween(today,m.exp)<0){any=true;var r=mhEl("div","mh-row");
var sp=mhEl("span",null,"⛔ "+m.name+" — মেয়াদ শেষ, খাওয়া উচিত নয়");sp.style.color="#d33";r.appendChild(sp);c.appendChild(r)}});
return any?c:null}catch(e){return null}}
setInterval(function(){try{var x=mhExtra();if(!x.meds)return;
var now=new Date(),hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
var today=mhToday();x.medFired=x.medFired||{};var changed=false;
x.meds.forEach(function(m){var k=today+"-"+m.name+m.time;
if(m.time===hm&&!x.medFired[k]&&!(x.medDone&&x.medDone[today]&&x.medDone[today][m.name+m.time])){
x.medFired[k]=1;changed=true;
if(typeof mhNotify==="function")mhNotify("ওষুধ খাওয়ার সময়",m.name+" খেয়ে নিন","mh-med-"+k)}});
x.medFired=x.medFired||{};
(x.medInt||[]).forEach(function(m){var due=mhAddDays(m.last,m.days),left=mhDaysBetween(today,due),k="int-"+m.name+"-"+due;
if(left<=0&&!x.medFired[k]){x.medFired[k]=1;changed=true;
if(typeof mhNotify==="function")mhNotify("ওষুধ খাওয়ার সময় হয়েছে",m.name+" খাওয়ার তারিখ "+mhDateBn(due)+" ছিল","mh-"+k)}});
(x.medExp||[]).forEach(function(m){var d=mhDaysBetween(today,m.exp);
[30,15,10,5].forEach(function(st){var k="exp-"+m.name+"-"+m.exp+"-"+st;
if(d===st&&!x.medFired[k]){x.medFired[k]=1;changed=true;
if(typeof mhNotify==="function")mhNotify("ওষুধের মেয়াদ শেষ হতে "+mhBn(st)+" দিন বাকি",m.name+" · মেয়াদ "+mhDateBn(m.exp),"mh-"+k)}})});
(x.useTrack||[]).forEach(function(m){if(!m.days||!m.notify)return;
var due=mhAddDays(m.start,m.days),k="use-"+m.name+"-"+due;
if(mhDaysBetween(today,due)<=0&&!x.medFired[k]){x.medFired[k]=1;changed=true;
if(typeof mhNotify==="function")mhNotify("বদলানোর সময় হয়েছে",m.name+" বদলানোর তারিখ "+mhDateBn(due)+" ছিল","mh-"+k)}});
if(x.health){["teeth","eye"].forEach(function(k){var last=x.health[k];if(!last)return;
var left=mhDaysBetween(today,mhAddDays(last,180));
if(left<=0&&x["hl-"+k]!==today){x["hl-"+k]=today;changed=true;
if(typeof mhNotify==="function")mhNotify(k==="teeth"?"দাঁতের চেকআপের সময়":"চোখের পরীক্ষার সময়","৬ মাস হয়ে গেছে, চেকআপ করে নিন","mh-hl-"+k+"-"+last)}})}
(x.bdays||[]).forEach(function(b){var left=mhBdayLeft(b.d);
if((left===7||left===1||left===0)&&x["bd-"+b.n+"-"+b.d+"-"+left]!==today){x["bd-"+b.n+"-"+b.d+"-"+left]=today;changed=true;
if(typeof mhNotify==="function")mhNotify(b.n+"-এর জন্মদিন "+(left===0?"আজই 🎉":left===1?"আগামীকাল":"৭ দিন পর"),b.g?("উপহার: "+b.g):"মনে করে শুভেচ্ছা জানান","mh-bd-"+b.n+"-"+b.d+"-"+left)}});
if(x.reconDay&&mhDaysBetween(x.reconDay,today)>=7&&x.reconRm!==today){x.reconRm=today;changed=true;
if(typeof mhNotify==="function")mhNotify("ব্যালেন্স মিলিয়ে নিন","এক সপ্তাহ হলো ব্যালেন্স মিলানো হয়নি — হিসাব পেজে গিয়ে মিলিয়ে নিন","mh-recon-"+x.reconDay)}
if(changed)mhExtraSave(x)}catch(e){}},30000);
