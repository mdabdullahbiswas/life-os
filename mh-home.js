/* আমার কাজ · mh-home.js — হোমে শুভেচ্ছা ও আবহাওয়া, ব্যাগের বাড়তি অংশ, সেটিং কার্ড
   (MyHayat home/bags/settings থেকে; ডিজাইন Life OS-এর) */
function mhGreeting(){
var h=new Date().getHours();
var g=h<5?"শুভ রাত্রি":h<12?"শুভ সকাল":h<16?"শুভ দুপুর":h<19?"শুভ বিকাল":"শুভ সন্ধ্যা";
return g+", আসসালামু আলাইকুম";
}
var MH_WX_LABEL={0:"পরিষ্কার আকাশ",1:"প্রায় পরিষ্কার",2:"আংশিক মেঘলা",3:"মেঘলা",45:"কুয়াশা",48:"কুয়াশা",51:"গুঁড়ি বৃষ্টি",53:"গুঁড়ি বৃষ্টি",55:"গুঁড়ি বৃষ্টি",61:"বৃষ্টি",63:"বৃষ্টি",65:"ভারী বৃষ্টি",80:"বৃষ্টি",81:"বৃষ্টি",82:"ভারী বৃষ্টি",95:"বজ্রসহ বৃষ্টি",96:"বজ্রসহ বৃষ্টি",99:"বজ্রসহ বৃষ্টি"};
function mhWeatherCard(){
var x=mhExtra();if(!x.homeWx)return null;
var c=mhCard(mhGreeting(),"ঢাকা · আবহাওয়া");
var body=mhEl("div");body.appendChild(mhEl("small",null,"লোড হচ্ছে…"));c.appendChild(body);
function paint(d){
body.textContent="";
if(!d||!d.current){body.appendChild(mhEl("small",null,"আবহাওয়া পাওয়া যায়নি।"));
body.appendChild(mhBtn("আবার চেষ্টা","rs",function(){localStorage.removeItem("amarKajWx");mhWeatherLoad(body,paint)}));return}
var cur=d.current;
body.appendChild(mhRow(MH_WX_LABEL[cur.weather_code]||"আবহাওয়া",mhBn(Math.round(cur.temperature_2m))+"°C",
"অনুভূত "+mhBn(Math.round(cur.apparent_temperature))+"° · আর্দ্রতা "+mhBn(cur.relative_humidity_2m)+"% · বাতাস "+mhBn(Math.round(cur.wind_speed_10m))+" কিমি/ঘ"));
if(d.daily&&d.daily.time){d.daily.time.slice(0,5).forEach(function(day,i){
body.appendChild(mhRow(mhParseDay(day).toLocaleDateString("bn-BD",{weekday:"short",day:"numeric",month:"short"}),
mhBn(Math.round(d.daily.temperature_2m_min[i]))+"°–"+mhBn(Math.round(d.daily.temperature_2m_max[i]))+"°",
(MH_WX_LABEL[d.daily.weather_code[i]]||"")+" · বৃষ্টির সম্ভাবনা "+mhBn(d.daily.precipitation_probability_max[i]||0)+"%"))})}
}
mhWeatherLoad(body,paint);
return c;
}
function mhWeatherLoad(body,paint){
try{var cache=JSON.parse(localStorage.getItem("amarKajWx")||"null");
if(cache&&Date.now()-cache.at<1800000){paint(cache.d);return}}catch(e){}
if(!navigator.onLine||typeof fetch!=="function"){paint(null);return}
fetch("https://api.open-meteo.com/v1/forecast?latitude=23.8103&longitude=90.4125&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FDhaka&forecast_days=5")
.then(function(r){return r.json()}).then(function(d){
try{localStorage.setItem("amarKajWx",JSON.stringify({at:Date.now(),d:d}))}catch(e){}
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
else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){toast("তালিকা কপি হয়েছে")});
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
look.appendChild(mhSeg([["os","Life OS"],["gold","শ্যাম্পেইন গোল্ড"],["emerald","গোল্ড + এমারেল্ড"],["navy","গোল্ড + নেভি"],["burgundy","গোল্ড + বারগান্ডি"]],x.accent,function(v){x.accent=v;mhExtraSave(x);mhApplyAccent()}));
/* নোটিফিকেশন ও রিমাইন্ডার */
notify.appendChild(mhEl("div","gh","অবস্থা"));
var perm=("Notification" in window)?Notification.permission:"unsupported";
notify.appendChild(mhEl("small",null,perm==="granted"?"✓ নোটিফিকেশনের অনুমতি দেওয়া আছে। অ্যাপ বন্ধ থাকলেও রিমাইন্ডার সার্ভার থেকে আসবে (লগইন থাকলে)।":perm==="denied"?"✗ অনুমতি ব্লক করা আছে — ব্রাউজারের সাইট সেটিংস থেকে অনুমতি দিন, নইলে কোনো রিমাইন্ডারই আসবে না।":"অনুমতি দেওয়া হয়নি — চালু না করলে কোনো রিমাইন্ডারই আসবে না।"));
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
notify.appendChild(mhBtn("রিমাইন্ডার সংরক্ষণ করুন","primary",function(){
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
/* অ্যাকাউন্ট ও সিঙ্ক: MyHayat থেকে ডাটা আনা */
account.appendChild(mhEl("small",null,"MyHayat-এর সেটিং থেকে ব্যাকআপ ফাইল নামিয়ে এখানে দিন। তথ্যভান্ডার, সাক্ষাৎ, জিনিস, পড়াশোনা, ওয়ালেট, খাতা ও কাজ চলে আসবে।"));
var file=document.createElement("input");file.type="file";file.accept="application/json,.json";
file.onchange=function(){
var f=file.files&&file.files[0];if(!f)return;
var r=new FileReader();r.onload=function(){
try{var dl=JSON.parse(r.result);var counts=mhImportMyHayat(dl);
if(!counts){toast("ফাইলটি MyHayat ব্যাকআপ নয়");return}
var parts=Object.keys(counts).map(function(k){return k+" "+mhBn(counts[k])+"টি"});
toast(parts.length?"আনা হয়েছে: "+parts.join(", "):"আনার মতো ডাটা পাওয়া যায়নি");
mhSettingsDraw();
}catch(e){toast("ফাইল পড়া যায়নি")}};
r.readAsText(f)};
account.appendChild(file);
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
function mhMoreOpen(){
var top=document.getElementById("mhMoreTop");if(!top)return;top.textContent="";
var x=mhExtra();
if(!Array.isArray(x.fav))x.fav=["namaz","wallet","study","meet"];
var c=mhCard("প্রিয়","বেশি ব্যবহারের জিনিস এক চাপে");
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
MH_PAGES.filter(function(p){return["home","today","upcoming","more"].indexOf(p[0])<0}).forEach(function(p){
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
top.appendChild(searchCard);
}
