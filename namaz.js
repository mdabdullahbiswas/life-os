/* আমার কাজ · namaz.js — নামাজ পাতা (#namaz)
   পাঁচ ওয়াক্ত, সেহরি-ইফতার, নিষিদ্ধ সময়; তারিখ বদলে আগামী বা আগের দিনের সময়ও দেখা যায়।
   prayer.js ও prayer-set.js-এর পরে লোড হয়। শুধু দেখানোর কাজ, গণনা ওই দুই ফাইলে।
   কাউন্টডাউন ও "এখন চলছে" শুধু আজকের দিনে দেখায়। */

var NZ_FARZ=[["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]];
var nzTimer=null,nzT=null,nzOff=0;

function nzEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function nzDay(off){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()+off)}

/* পাতা খোলা: সব সময় আজ থেকে শুরু + প্রতি সেকেন্ডে কাউন্টডাউন হালনাগাদ */
function nzOpen(){
nzOff=0;nzDraw();
clearInterval(nzTimer);
nzTimer=setInterval(function(){
var v=document.getElementById("namaz");
if(!v||!v.classList.contains("on")){clearInterval(nzTimer);nzTimer=null;return}
nzTick()},1000)}

function nzGo(n){nzOff=Math.max(-400,Math.min(400,nzOff+n));nzDraw()}

function nzDraw(){
var R=document.getElementById("nzRoot");if(!R)return;
if(typeof prNowSet!=="function"){R.textContent="";R.appendChild(nzEl("div","empty","নামাজের হিসাব ফাইল লোড হয়নি। পাতাটি নতুন করে খুলুন।"));return}
R.textContent="";
var d=prDistrictFind(PR_SET.dist),tz=PR_DEF.tz,day=nzDay(nzOff),today=nzOff===0;

/* জেলা বাছাই */
var top=nzEl("div","nz-top"),lab=nzEl("label",null,"জেলা");lab.setAttribute("for","nzDist");
var sel=document.createElement("select");sel.id="nzDist";
prDistricts().forEach(function(x){var o=document.createElement("option");o.value=x.id;o.textContent=x.bn;if(x.id===PR_SET.dist)o.selected=true;sel.appendChild(o)});
sel.onchange=function(){prSetDistrict(+sel.value);nzDraw()};
top.appendChild(lab);top.appendChild(sel);R.appendChild(top);
if(!PR_SET.chosen){R.appendChild(nzEl("small","nz-hint","এখন "+d.bn+" ধরে সময় দেখানো হচ্ছে। আপনার জেলা বেছে নিন।"))}

/* তারিখ বদল: আগের দিন / আগামী দিন */
var nav=nzEl("div","mnav nz-nav"),pv=nzEl("button",null,"‹"),nx=nzEl("button",null,"›"),mid=nzEl("div","nz-day");
pv.type="button";nx.type="button";pv.setAttribute("aria-label","আগের দিন");nx.setAttribute("aria-label","আগামী দিন");
pv.onclick=function(){nzGo(-1)};nx.onclick=function(){nzGo(1)};
mid.appendChild(nzEl("b",null,day.toLocaleDateString("bn-BD",{weekday:"long",day:"numeric",month:"long",year:"numeric"})));
mid.appendChild(nzEl("small",null,(today?"আজ":nzOff===1?"আগামীকাল":nzOff===-1?"গতকাল":prBn(Math.abs(nzOff))+" দিন "+(nzOff>0?"পরে":"আগে"))+(typeof pxHj==="function"?" · "+pxHj(day,today):"")));
nav.appendChild(pv);nav.appendChild(mid);nav.appendChild(nx);R.appendChild(nav);
if(!today){var bk=nzEl("button","rs nz-back","আজকে ফিরুন");bk.type="button";bk.onclick=function(){nzOff=0;nzDraw()};R.appendChild(bk)}

var T=prTimesSet(day),P=prPeriods(T,prTimesSet(nzDay(nzOff+1)));nzT=T;

var PXT=typeof pxTop==="function"?pxTop(day,today):{};
if(PXT.rz)R.appendChild(PXT.rz);
/* চলমান ওয়াক্ত ও কাউন্টডাউন (শুধু আজ) */
if(today){
var hero=nzEl("div","card nz-hero pz-sky");hero.id="nzHero";
hero.appendChild(nzEl("small","nz-k","")).id="nzK";
var rg=pzRingMake();rg.box.id="nzRing";
rg.inner.appendChild(nzEl("span","pz-ic","")).id="nzI";
rg.inner.appendChild(nzEl("b","nz-n","")).id="nzN";
rg.inner.appendChild(nzEl("div","nz-c pz-num","")).id="nzC";
hero.appendChild(rg.box);
hero.appendChild(nzEl("small","nz-s","")).id="nzS";
var w=nzEl("div","nz-warn","");w.id="nzW";w.hidden=true;hero.appendChild(w);
R.appendChild(hero)}
if(PXT.jm)R.appendChild(PXT.jm);

/* পাঁচ ওয়াক্তের তালিকা */
R.appendChild(nzEl("h2",null,today?"আজকের নামাজের সময়":"নামাজের সময়"));
var list=nzEl("div","nz-list");list.id="nzList";
NZ_FARZ.forEach(function(f){
var p=P.filter(function(x){return x.key===f[0]})[0];
var fname=typeof prName==="function"?prName(f[0],day):f[1];
var r=nzEl("div","nz-row");r.dataset.k=f[0];
if(typeof trCheck==="function"&&p)trCheck(r,ymd(day),f[0],fname,nzOff,p.start,p.end);
var nb=nzEl("b");nb.appendChild(pzIcon(f[0]));nb.appendChild(document.createTextNode(fname));r.appendChild(nb);
var t=nzEl("span","nz-t");
t.appendChild(nzEl("em",null,p?prFmt(p.start,tz):"—"));
t.appendChild(nzEl("small",null,p?"শেষ "+prFmt(p.end,tz):""));
try{var _x=typeof mhExtra==="function"?mhExtra():{};var _aj=[];
if(_x.azan&&_x.azan[f[0]])_aj.push("আজান "+_x.azan[f[0]]);
if(_x.jamaat&&_x.jamaat[f[0]])_aj.push("জামাত "+_x.jamaat[f[0]]);
if(_aj.length)t.appendChild(nzEl("small",null,_aj.join(" · ")))}catch(e){}
r.appendChild(t);
r.onclick=function(ev){if(ev.target.closest("button,input,label"))return;
var ex=r.nextSibling;if(ex&&ex.className==="nz-aj"){ex.remove();return}
var old=list.querySelector(".nz-aj");if(old)old.remove();
var x=typeof mhExtra==="function"?mhExtra():{};x.azan=x.azan||{};x.jamaat=x.jamaat||{};
var pn=nzEl("div","nz-aj");
var ai=document.createElement("input");ai.type="time";ai.value=x.azan[f[0]]||"";
var ji=document.createElement("input");ji.type="time";ji.value=x.jamaat[f[0]]||"";
var sel=document.createElement("select");
[[0,"নোটিফিকেশন নয়"],[5,"৫ মিনিট আগে"],[10,"১০ মিনিট আগে"],[15,"১৫ মিনিট আগে"],[20,"২০ মিনিট আগে"],[30,"৩০ মিনিট আগে"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent="জামাতের "+o[1];sel.appendChild(op)});
sel.value=x.jamaatRm==null?10:x.jamaatRm;
var sv=nzEl("button","primary","সংরক্ষণ করুন");sv.type="button";
sv.onclick=function(){if(ai.value)x.azan[f[0]]=ai.value;else delete x.azan[f[0]];
if(ji.value)x.jamaat[f[0]]=ji.value;else delete x.jamaat[f[0]];
x.jamaatRm=+sel.value;mhExtraSave(x);toast(fname+"র আজান ও জামাত সংরক্ষণ হয়েছে");nzDraw()};
[["আজান",ai],["জামাত",ji],["নোটিফিকেশন",sel]].forEach(function(fd){var lb=nzEl("label","nz-aj-f");lb.appendChild(nzEl("span",null,fd[0]));lb.appendChild(fd[1]);pn.appendChild(lb)});
try{if(typeof PRM!=="undefined"&&PRM.farz[f[0]]){
var rc=PRM.farz[f[0]];
var on=document.createElement("input");on.type="checkbox";on.checked=!!rc.on;
var st=document.createElement("select");
[[0,"শুরুতে"],[5,"শুরুর ৫ মিনিট আগে"],[10,"শুরুর ১০ মিনিট আগে"],[15,"শুরুর ১৫ মিনিট আগে"],[30,"শুরুর ৩০ মিনিট আগে"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];st.appendChild(op)});
st.value=rc.st==null?0:rc.st;
var en=document.createElement("select");
[["","শেষের রিমাইন্ডার নয়"],[10,"শেষের ১০ মিনিট আগে"],[15,"শেষের ১৫ মিনিট আগে"],[20,"শেষের ২০ মিনিট আগে"],[30,"শেষের ৩০ মিনিট আগে"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];en.appendChild(op)});
en.value=rc.en==null?"":rc.en;
var lb=nzEl("label","nz-aj-f");lb.appendChild(nzEl("span",null,"রিমাইন্ডার চালু"));lb.appendChild(on);pn.appendChild(lb);
[["শুরুর রিমাইন্ডার",st],["শেষের রিমাইন্ডার",en]].forEach(function(fd){var l2=nzEl("label","nz-aj-f");l2.appendChild(nzEl("span",null,fd[0]));l2.appendChild(fd[1]);pn.appendChild(l2)});
var apply=function(){rc.on=on.checked;rc.st=+st.value;rc.en=en.value===""?null:+en.value;if(typeof prmSave==="function")prmSave()};
on.onchange=apply;st.onchange=apply;en.onchange=apply}}catch(e){}
pn.appendChild(sv);
try{var g=(typeof NF_SUN!=="undefined"?NF_SUN:[]).filter(function(z){return z[0]===f[0]})[0];
if(g){var rk=nzEl("div","nz-rk");rk.appendChild(nzEl("b",null,"রাকাতের ধারাবাহিকতা"));
var rrows=(f[0]==="dhuhr"&&day.getDay()===5)?[["s","সুন্নাত (মুয়াক্কাদা), ফরজের আগে",4],["f","ফরজ (খুতবাসহ)",2],["s","সুন্নাত (মুয়াক্কাদা), ফরজের পরে",4]]:g[2];
rrows.forEach(function(rr){var h=nzEl("div","nz-rk-row nf-k-"+rr[0]);
h.appendChild(nzEl("span",null,rr[1]));h.appendChild(nzEl("em",null,(typeof prBn==="function"?prBn(rr[2]):rr[2])+" রাকাত"));rk.appendChild(h)});
rk.appendChild(nzEl("small",null,"হানাফি মাযহাব অনুযায়ী।"));pn.appendChild(rk)}}catch(e){}
r.after(pn)};
list.appendChild(r)});
R.appendChild(list);
if(typeof trSum==="function")trSum(R,ymd(day),today);

var sr=nzEl("div","nz-sun");
sr.appendChild(nzEl("span",null,"সূর্যোদয়"));
sr.appendChild(nzEl("em",null,prFmt(T.sunrise,tz)));
R.appendChild(sr);

/* সেহরি শেষ (= ফজর শুরু) ও ইফতার (= মাগরিব) */
R.appendChild(nzEl("h2",null,"সেহরি ও ইফতার"));
var fg=nzEl("div","nz-fast");
[["sehri","সেহরি শেষ",T.sehriEnd],["iftar","ইফতার",T.iftar]].forEach(function(f){
var c=nzEl("div","card nz-fc");c.appendChild(nzEl("small",null,f[1]));c.appendChild(nzEl("b",null,prFmt(f[2],tz)));
var l=nzEl("small","nz-fl","");l.id="nzF_"+f[0];c.appendChild(l);fg.appendChild(c)});
R.appendChild(fg);

/* নিষিদ্ধ সময়: এই সময়ে নফল নামাজ পড়া নিষেধ। (ওই দিনের তিনটি) */
R.appendChild(nzEl("h2",null,"নিষিদ্ধ সময়"));
var fb=nzEl("div","nz-list");
T.forbidden.forEach(function(x){
var r=nzEl("div","nz-row nz-fb");r.id="nzFb_"+x.key;
var l=nzEl("span");l.appendChild(nzEl("b",null,x.name));
l.appendChild(nzEl("small",null,prBn(Math.round((x.to.getTime()-x.from.getTime())/60000))+" মিনিট"));
r.appendChild(l);
var t=nzEl("span","nz-t");t.appendChild(nzEl("em",null,prFmt(x.from,tz)+" – "+prFmt(x.to,tz)));
r.appendChild(t);fb.appendChild(r)});
R.appendChild(fb);
R.appendChild(nzEl("small","nz-foot","এই তিন সময়ে নামাজ শুরু করা নিষেধ। সূর্যাস্তের আগে সেদিনের আসর তখনও না পড়া থাকলে পড়ে নেওয়া যায়।"));

if(typeof nfDraw==="function")nfDraw(R,day,nzOff,T);
if(typeof pxBottom==="function")pxBottom(R,day,nzDraw);
R.appendChild(nzEl("small","nz-foot",d.bn+" · "+PR_METHODS[PR_SET.method].name+" · আসর "+(PR_SET.asr===2?"হানাফি":"শাফেয়ি")));
var _lr=nzEl("div");_lr.id="learnRoot2";R.appendChild(_lr);if(typeof mhLearnDraw==="function")mhLearnDraw("learnRoot2");
nzTick()}

/* প্রতি সেকেন্ডে: চলমান ওয়াক্ত, বাকি সময়, রঙিন সারি, নিষিদ্ধ সময় (শুধু আজ) */
function nzTick(){
var now=new Date();
if(nzOff!==0||!nzT||typeof prNowSet!=="function")return;
if(now.getDate()!==nzT.date.getDate()){nzDraw();return}
var K=document.getElementById("nzK");if(!K)return;
var N=prNowSet(now),tz=PR_DEF.tz,
n=document.getElementById("nzN"),c=document.getElementById("nzC"),s=document.getElementById("nzS"),rg=document.getElementById("nzRing"),ic=document.getElementById("nzI"),w=document.getElementById("nzW");
var key=N.cur?N.cur.key:null;
if(N.cur){
K.textContent="এখন চলছে";
n.textContent=N.cur.name+" ওয়াক্ত";
pzText(c,prLeft(N.toEnd,true));
s.textContent="শেষ হবে "+prFmt(N.cur.end,tz)+" · এরপর "+(N.next?N.next.name:"—");
}
else{
K.textContent="এখন ফরজ ওয়াক্ত নেই";
n.textContent=N.next?"পরের নামাজ: "+N.next.name:"";
pzText(c,prLeft(N.toNext,true));
s.textContent=N.next?"শুরু "+prFmt(N.next.start,tz):""}
/* নিষিদ্ধ সময় চললে কার্ডে সতর্কতা */
w.hidden=!N.forbidden;
if(N.forbidden)w.textContent="এখন নিষিদ্ধ সময় ("+N.forbidden.name+"), "+prFmt(N.forbidden.to,tz)+" পর্যন্ত। এ সময় নামাজ শুরু করবেন না।";
var hero=document.getElementById("nzHero");hero.classList.toggle("nz-forb",!!N.forbidden);
var wk=pzKey(N),fr=pzFrac(N,now);
pzSkin(hero,wk,fr,!!N.forbidden);pzRingSet(rg,fr);
if(ic&&ic.dataset.k!==wk){ic.dataset.k=wk;ic.textContent="";ic.appendChild(pzIcon(wk))}
[["sehri",nzT.sehriEnd],["iftar",nzT.iftar]].forEach(function(f){
var e=document.getElementById("nzF_"+f[0]);if(!e||!f[1])return;
var ms=f[1].getTime()-now.getTime();
e.textContent=ms>0?"বাকি "+prLeft(ms,true):"আজকের সময় পার হয়েছে"});
document.querySelectorAll("#nzList .nz-row").forEach(function(r){
r.classList.toggle("now",r.dataset.k===key);
r.classList.toggle("nxt",!key&&N.next&&r.dataset.k===N.next.key)});
nzT.forbidden.forEach(function(x){
var r=document.getElementById("nzFb_"+x.key);if(r)r.classList.toggle("now-fb",!!(N.forbidden&&N.forbidden.key===x.key))});
if(typeof trTick==="function")trTick(now);
if(typeof nfTick==="function")nfTick(now,N);
if(typeof pxTick==="function")pxTick(now)}

/* সরাসরি #namaz লিংকে খুললে (core.js আগে চলে, তখন এই ফাইল ছিল না) */
if(location.hash==="#namaz")nzOpen();
