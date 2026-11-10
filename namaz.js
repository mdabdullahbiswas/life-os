/* আমার কাজ · namaz.js — নামাজ পাতা (#namaz): আজকের পাঁচ ওয়াক্ত
   prayer.js ও prayer-set.js-এর পরে লোড হয়। শুধু দেখানোর কাজ, গণনা ওই দুই ফাইলে।
   আজ ছাড়া অন্য দিন, সেহরি-ইফতার, নিষিদ্ধ সময় আসবে পরের ধাপগুলোতে। */

var NZ_FARZ=[["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]];
var nzTimer=null,nzT=null;

function nzEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

/* পাতা খোলা: আঁকা + প্রতি সেকেন্ডে কাউন্টডাউন হালনাগাদ */
function nzOpen(){
nzDraw();
clearInterval(nzTimer);
nzTimer=setInterval(function(){
var v=document.getElementById("namaz");
if(!v||!v.classList.contains("on")){clearInterval(nzTimer);nzTimer=null;return}
nzTick()},1000)}

function nzDraw(){
var R=document.getElementById("nzRoot");if(!R)return;
if(typeof prNowSet!=="function"){R.textContent="";R.appendChild(nzEl("div","empty","নামাজের হিসাব ফাইল লোড হয়নি। পাতাটি নতুন করে খুলুন।"));return}
R.textContent="";
var d=prDistrictFind(PR_SET.dist),tz=PR_DEF.tz;

/* জেলা বাছাই */
var top=nzEl("div","nz-top"),lab=nzEl("label",null,"জেলা");lab.setAttribute("for","nzDist");
var sel=document.createElement("select");sel.id="nzDist";
prDistricts().forEach(function(x){var o=document.createElement("option");o.value=x.id;o.textContent=x.bn;if(x.id===PR_SET.dist)o.selected=true;sel.appendChild(o)});
sel.onchange=function(){prSetDistrict(+sel.value);nzDraw()};
top.appendChild(lab);top.appendChild(sel);R.appendChild(top);
if(!PR_SET.chosen){R.appendChild(nzEl("small","nz-hint","এখন "+d.bn+" ধরে সময় দেখানো হচ্ছে। আপনার জেলা বেছে নিন।"))}

/* চলমান ওয়াক্ত ও কাউন্টডাউন */
var hero=nzEl("div","card nz-hero");hero.id="nzHero";
hero.appendChild(nzEl("small","nz-k","")).id="nzK";
hero.appendChild(nzEl("b","nz-n","")).id="nzN";
hero.appendChild(nzEl("div","nz-c","")).id="nzC";
hero.appendChild(nzEl("small","nz-s","")).id="nzS";
var bar=nzEl("div","bar");bar.appendChild(document.createElement("i"));bar.id="nzBar";
hero.appendChild(bar);
R.appendChild(hero);

/* পাঁচ ওয়াক্তের তালিকা */
R.appendChild(nzEl("h2",null,"আজকের নামাজের সময়"));
var T=prTimesSet(new Date()),P=prPeriods(T,prTimesSet(new Date(T.date.getFullYear(),T.date.getMonth(),T.date.getDate()+1))),list=nzEl("div","nz-list");list.id="nzList";
NZ_FARZ.forEach(function(f){
var p=P.filter(function(x){return x.key===f[0]})[0];
var r=nzEl("div","nz-row");r.dataset.k=f[0];
r.appendChild(nzEl("b",null,f[1]));
var t=nzEl("span","nz-t");
t.appendChild(nzEl("em",null,p?prFmt(p.start,tz):"—"));
t.appendChild(nzEl("small",null,p?"শেষ "+prFmt(p.end,tz):""));
r.appendChild(t);list.appendChild(r)});
R.appendChild(list);

/* সূর্যোদয় (ফজরের শেষ সীমা বোঝাতে) */
var sr=nzEl("div","nz-sun");
sr.appendChild(nzEl("span",null,"সূর্যোদয়"));
sr.appendChild(nzEl("em",null,prFmt(T.sunrise,tz)));
R.appendChild(sr);

/* সেহরি শেষ (= ফজর শুরু) ও ইফতার (= মাগরিব) */
nzT=T;
R.appendChild(nzEl("h2",null,"সেহরি ও ইফতার"));
var fg=nzEl("div","nz-fast");
[["sehri","সেহরি শেষ",T.sehriEnd],["iftar","ইফতার",T.iftar]].forEach(function(f){
var c=nzEl("div","card nz-fc");c.appendChild(nzEl("small",null,f[1]));c.appendChild(nzEl("b",null,prFmt(f[2],tz)));
var l=nzEl("small","nz-fl","");l.id="nzF_"+f[0];c.appendChild(l);fg.appendChild(c)});
R.appendChild(fg);

R.appendChild(nzEl("small","nz-foot",d.bn+" · "+PR_METHODS[PR_SET.method].name+" · আসর "+(PR_SET.asr===2?"হানাফি":"শাফেয়ি")));
nzTick()}

/* প্রতি সেকেন্ডে: চলমান ওয়াক্ত, বাকি সময়, রঙিন সারি */
function nzTick(){
var K=document.getElementById("nzK");if(!K||typeof prNowSet!=="function")return;
var now=new Date();
if(nzT&&now.getDate()!==nzT.date.getDate()){nzDraw();return}
var N=prNowSet(now),tz=PR_DEF.tz,
n=document.getElementById("nzN"),c=document.getElementById("nzC"),s=document.getElementById("nzS"),b=document.getElementById("nzBar");
var key=N.cur?N.cur.key:null;
if(N.cur){
K.textContent="এখন চলছে";
n.textContent=N.cur.name+" ওয়াক্ত";
c.textContent=prLeft(N.toEnd,true);
s.textContent="শেষ হবে "+prFmt(N.cur.end,tz)+" · এরপর "+(N.next?N.next.name:"—");
var tot=N.cur.end.getTime()-N.cur.start.getTime(),pass=now.getTime()-N.cur.start.getTime();
b.firstChild.style.width=Math.max(0,Math.min(100,pass/tot*100))+"%"}
else{
K.textContent="এখন ফরজ ওয়াক্ত নেই";
n.textContent=N.next?"পরের নামাজ: "+N.next.name:"";
c.textContent=prLeft(N.toNext,true);
s.textContent=N.next?"শুরু "+prFmt(N.next.start,tz):"";
b.firstChild.style.width="0%"}
[["sehri",nzT&&nzT.sehriEnd],["iftar",nzT&&nzT.iftar]].forEach(function(f){
var e=document.getElementById("nzF_"+f[0]);if(!e||!f[1])return;
var ms=f[1].getTime()-now.getTime();
e.textContent=ms>0?"বাকি "+prLeft(ms,true):"আজকের সময় পার হয়েছে"});
document.querySelectorAll("#nzList .nz-row").forEach(function(r){
r.classList.toggle("now",r.dataset.k===key);
r.classList.toggle("nxt",!key&&N.next&&r.dataset.k===N.next.key)})}

/* সরাসরি #namaz লিংকে খুললে (core.js আগে চলে, তখন এই ফাইল ছিল না) */
if(location.hash==="#namaz")nzOpen();
