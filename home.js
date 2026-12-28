/* আমার কাজ · home.js — হোম পাতা: চলমান নামাজের ওয়াক্তের কার্ড, আজকের কাজের কার্ড, "এখন কত টাকা আছে" কার্ড (টাকা লুকানো ও মাত্রা বাছা সহ), সাম্প্রতিক এন্ট্রি, কোন কার্ড থাকবে তা বাছা */
function homeDraw(){
var root=document.getElementById("hmRoot");if(!root)return;
var td=ymd(new Date()),L=occs(),t=0,dn=0,late=0;
L.forEach(function(k){if(k.d===td){t++;if(k.done)dn++}else if(k.d<td&&!k.done)late++});
var left=t-dn;
root.textContent="";
var any=0;
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
var PXH=typeof pxHome==="function"?pxHome():{};
if(PXH.rz){any=1;root.appendChild(PXH.rz)}
if(homeOn("namaz")&&typeof prNowSet==="function"){any=1;
var nz=el("a","card hm hm-nz pz-sky");nz.href="#namaz";nz.id="hmNz";
var nt=el("div","hm-top");nt.appendChild(el("small",null,"")).id="hmNzK";nt.appendChild(el("small",null,"")).id="hmNzD";nz.appendChild(nt);
var ck=el("div","hm-clock");ck.id="hmNzRing";
["hm-hand hm-hh","hm-hand hm-mm","hm-hand hm-ss"].forEach(function(cn,i){var hd=el("i",cn);hd.id=["hmHH","hmMM","hmSS"][i];ck.appendChild(hd)});
ck.appendChild(el("i","hm-dot"));
nz.appendChild(ck);
nz.appendChild(el("b","hm-nz-n","")).id="hmNzN";
var fl=el("div","hm-flip");
[["hmFH","ঘণ্টা"],["hmFM","মিনিট"],["hmFS","সেকেন্ড"]].forEach(function(p){var bx=el("div","hm-fbox");var v=el("span","hm-fv","০০");v.id=p[0];bx.appendChild(v);bx.appendChild(el("small",null,p[1]));fl.appendChild(bx)});
nz.appendChild(fl);
var hid=el("div","hm-nz-c pz-num","");hid.id="hmNzC";hid.hidden=true;nz.appendChild(hid);
nz.appendChild(el("small","hm-nz-s","")).id="hmNzS";
var nw=el("div","hm-nz-w","");nw.id="hmNzW";nw.hidden=true;nz.appendChild(nw);
var nx=el("div","hm-nz-x","");nx.id="hmNzX";nz.appendChild(nx);
root.appendChild(nz);
homeNzTick();homeNzStart()}
if(PXH.jm){any=1;root.appendChild(PXH.jm)}
if(homeOn("zikr")&&typeof zkHomeCard==="function"){any=1;root.appendChild(zkHomeCard())}
if(homeOn("roza")&&typeof rzHomeCard==="function"){var rzc=rzHomeCard();if(rzc){any=1;root.appendChild(rzc)}}
if(homeOn("books")&&typeof kbHomeCard==="function"){any=1;root.appendChild(kbHomeCard())}
if(homeOn("bag")&&typeof bgHomeCard==="function"){var bgc=bgHomeCard();if(bgc){any=1;root.appendChild(bgc)}}
if(homeOn("work")){any=1;
var a=el("a","card hm hm-work");a.href="#today";
var top=el("div","hm-top");
top.appendChild(el("b",null,"আজকের কাজ"));
top.appendChild(el("small",null,!t?"কোনো কাজ নেই":!left?"সব সম্পন্ন":Bn(left)+"টি বাকি"));
a.appendChild(top);
if(t){
var g=el("div","hm-n");
[[t,"মোট","k1"],[dn,"সম্পন্ন","pos k2"],[left,"বাকি","k3"]].forEach(function(x){var d=el("div",x[2].split(" ").pop());d.appendChild(el("strong",x[2],Bn(x[0])));d.appendChild(el("small",null,x[1]));g.appendChild(d)});
a.appendChild(g);
var bar=el("div","bar"),bi=document.createElement("i");bi.style.width=(dn*100/t)+"%";bar.appendChild(bi);a.appendChild(bar);
}else{
a.appendChild(el("small",null,"নতুন কাজ যোগ করতে নিচের + বোতাম চাপুন।"));
}
root.appendChild(a);
if(late){var l=el("a","hm-late","আগের "+Bn(late)+"টি কাজ জমে আছে");l.href="#pending";root.appendChild(l)}
}
if(homeOn("dua")&&typeof pxDuaCard==="function"){any=1;root.appendChild(pxDuaCard())}
homeSet(root,any);
}

/* হোম সাজান: কোন কার্ড হোমে দেখাবে তা চালু/বন্ধ করা, পছন্দ ফোনে সংরক্ষিত থাকে। বন্ধ থাকা টাকার কার্ড শিট থেকে কিছু আনেও না */
function homeSet(root,any){
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
if(!any){var em=el("div","card hm");em.appendChild(el("b",null,"হোমে কোনো কার্ড নেই"));em.appendChild(el("small",null,"নিচের “হোম সাজান” থেকে যে কার্ড চান চালু করুন।"));root.appendChild(em)}
var ob=el("button","hm-opt",HM.ed?"বন্ধ করুন":"হোম সাজান");ob.type="button";ob.setAttribute("aria-expanded",String(!!HM.ed));
ob.onclick=function(){HM.ed=HM.ed?0:1;homeDraw()};root.appendChild(ob);
if(!HM.ed)return;
var c=el("div","card hm hm-set");c.appendChild(el("b",null,"হোমে কোন কার্ড দেখাবেন"));
var sg=el("div","seg");
HCARDS.forEach(function(x){var on=homeOn(x[0]),b=el("button",null,x[1]);b.type="button";b.setAttribute("aria-pressed",String(on));
b.onclick=function(){var i=HM.off.indexOf(x[0]);if(i<0)HM.off.push(x[0]);else HM.off.splice(i,1);homeSave();homeDraw();};sg.appendChild(b)});
c.appendChild(sg);c.appendChild(el("small",null,"রঙিন বোতামের কার্ডগুলো হোমে দেখাচ্ছে। চাপলে চালু বা বন্ধ হবে। পছন্দ এই ফোনে সংরক্ষিত থাকে।"));
root.appendChild(c)}
/* এখন কত টাকা আছে: হিসাব পাতার ডেটা (HS) থেকে, ফোনের কপি থেকেই দেখায়। টাকা = দৈনন্দিনের জমা − খরচ (hsCalc), অপেক্ষায় থাকা এন্ট্রিসহ */
/* হোমের কার্ডের তালিকা: নতুন কার্ড এলে এখানে এক লাইন যোগ করলেই বাছাইয়ে আসবে। বন্ধ করা কার্ডের নাম HM.off-এ থাকে, তাই নতুন কার্ড নিজে থেকে চালু থাকে */
var HCARDS=[["namaz","চলমান নামাজ"],["work","আজকের কাজ"],["ramadan","রমজান সেহরি-ইফতার"],["jumah","জুমার কার্ড"],["dua","আজকের দোয়া/আয়াত"],["zikr","আজকের জিকির"],["roza","আজকের নফল রোজা"],["books","বই পড়া"],["bag","সফরের ব্যাগ"]];
var homeMW=0,homeRW=0,HM={hide:0,lvl:0,opt:0,ed:0,off:[]};
try{var _hp=JSON.parse(localStorage.getItem("amarKajHome")||"{}");HM.hide=_hp.hide?1:0;HM.lvl=_hp.lvl===1||_hp.lvl===2?_hp.lvl:0;if(Array.isArray(_hp.off))HM.off=_hp.off.filter(function(x){return typeof x==="string"})}catch(e){}
function homeOn(id){return HM.off.indexOf(id)<0}
function homeSave(){try{localStorage.setItem("amarKajHome",JSON.stringify({hide:HM.hide,lvl:HM.lvl,off:HM.off}))}catch(e){logErr("হোমের পছন্দ",e)}}
function homeMoneyCard(href,title,sub){
var a=E("a","card hm hm-money");a.href=href;
var t=E("div","hm-top");t.appendChild(E("b",null,title));a.appendChild(t);
if(sub)a.appendChild(E("small",null,sub));
return a}
/* চলমান নামাজের ওয়াক্ত: প্রতি সেকেন্ডে হালনাগাদ। গণনা prayer.js-এ (prNowSet), এখানে শুধু দেখানো।
   কার্ডের উপাদান homeDraw একবার আঁকে, এই ফাংশন শুধু লেখা ও রং বদলায়। হোম পাতা খোলা না থাকলে কিছু করে না */
var homeNzTimer=null;
function homeNzStart(){
if(homeNzTimer)return;
var step=function(){var h=document.getElementById("home");
if(h&&h.classList.contains("on"))homeNzTick();
homeNzTimer=setTimeout(step,1000-(Date.now()%1000)+5)};
homeNzTimer=setTimeout(step,1000-(Date.now()%1000)+5)}
function homeNzTick(){
var card=document.getElementById("hmNz");if(!card)return;
if(typeof prNowSet!=="function")return;
try{
var now=new Date(),N=prNowSet(now),tz=PR_DEF.tz,
K=document.getElementById("hmNzK"),D=document.getElementById("hmNzD"),n=document.getElementById("hmNzN"),
c=document.getElementById("hmNzC"),s=document.getElementById("hmNzS"),rg=document.getElementById("hmNzRing"),ic=document.getElementById("hmNzI"),
w=document.getElementById("hmNzW"),x=document.getElementById("hmNzX");
if(!K||!n||!c||!s||!rg||!w||!x)return;
var d=prDistrictFind(PR_SET.dist);
D.textContent=typeof pxHj==="function"?pxHj(new Date(now.getFullYear(),now.getMonth(),now.getDate()),true):(d?d.bn:"");
if(N.cur){
K.textContent="এখন চলছে";
n.textContent=N.cur.name+" ওয়াক্ত";
pzText(c,prLeft(N.toEnd,true));
s.textContent="শেষ হতে বাকি · শেষ "+prFmt(N.cur.end,tz)}
else{
K.textContent="এখন ফরজ ওয়াক্ত নেই";
n.textContent=N.next?"পরের নামাজ: "+N.next.name:"";
pzText(c,prLeft(N.toNext,true));
s.textContent=N.next?"শুরু হতে বাকি · শুরু "+prFmt(N.next.start,tz):"";
}
x.hidden=false;
if(!x.dataset.wk){x.dataset.wk="1";x.textContent="";x.className="hm-nz-x hm-waqts";
[["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]].forEach(function(p){
var b=document.createElement("button");b.type="button";b.className="hm-wq";b.dataset.k=p[0];
b.innerHTML="<i>✓</i><span>"+p[1]+"</span>";
b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
if(typeof trToggle==="function")trToggle(ymd(new Date()),p[0]);homeNzTick()};
x.appendChild(b)})}
Array.prototype.forEach.call(x.querySelectorAll(".hm-wq"),function(b){
var on=typeof trDone==="function"&&trDone(ymd(new Date()),b.dataset.k);
b.classList.toggle("on",!!on);b.setAttribute("aria-pressed",String(!!on));
var st=N.today&&N.today[b.dataset.k];
var fut=st&&st.getTime()>now.getTime();
b.disabled=!!fut;b.classList.toggle("fut",!!fut)});
w.hidden=!N.forbidden;
if(N.forbidden)w.textContent="এখন নিষিদ্ধ সময় ("+N.forbidden.name+"), "+prFmt(N.forbidden.to,tz)+" পর্যন্ত। এ সময় নামাজ শুরু করবেন না।";
card.classList.toggle("hm-nz-forb",!!N.forbidden);
var key=pzKey(N),fr=pzFrac(N,now);
pzSkin(card,key,fr,!!N.forbidden);
var hh=document.getElementById("hmHH"),mm=document.getElementById("hmMM"),ss=document.getElementById("hmSS");
if(hh){var hr=now.getHours()%12,mi=now.getMinutes(),se=now.getSeconds();
hh.style.transform="rotate("+((hr+mi/60)*30)+"deg)";mm.style.transform="rotate("+((mi+se/60)*6)+"deg)";ss.style.transform="rotate("+(se*6)+"deg)"}
var _ms=(N.cur?N.toEnd:N.toNext)||0;
var _tgt=Math.floor((now.getTime()+_ms)/60000)*60000;
_ms=Math.max(0,_tgt-now.getTime());
var leftS=Math.max(0,now.getSeconds()===0?Math.ceil(_ms/1000):Math.floor((_ms-1)/1000));
[["hmFH",Math.floor(leftS/3600)],["hmFM",Math.floor(leftS%3600/60)],["hmFS",leftS%60]].forEach(function(p){
var e2=document.getElementById(p[0]);if(!e2)return;var v=Bn(p[1]);if(v.length<2)v="০"+v;
if(e2.textContent!==v){var old=e2.textContent;e2.textContent=v;
var bx=e2.parentNode;
var t1=document.createElement("span");t1.className="hm-ftop";t1.innerHTML="<i>"+old+"</i>";bx.appendChild(t1);
var b1=document.createElement("span");b1.className="hm-fbot";b1.innerHTML="<i>"+v+"</i>";bx.appendChild(b1);
setTimeout(function(){t1.remove();b1.remove()},700)}})
if(typeof pxTick==="function")pxTick(now)
}catch(e){logErr("হোমের নামাজ কার্ড",e)}}
