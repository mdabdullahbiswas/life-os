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
var rg=pzRingMake();rg.box.id="hmNzRing";
rg.inner.appendChild(el("span","pz-ic","")).id="hmNzI";
rg.inner.appendChild(el("b","hm-nz-n","")).id="hmNzN";
rg.inner.appendChild(el("div","hm-nz-c pz-num","")).id="hmNzC";
nz.appendChild(rg.box);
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
if(homeOn("money")){any=1;var mb=el("div");mb.id="hmMoney";root.appendChild(mb);homeMoney()}
if(homeOn("recent")){any=1;var rb=el("div");rb.id="hmRecent";root.appendChild(rb);homeRecent()}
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
b.onclick=function(){var i=HM.off.indexOf(x[0]);if(i<0)HM.off.push(x[0]);else HM.off.splice(i,1);homeSave();homeDraw();if(i>=0&&(x[0]==="money"||x[0]==="recent"))homeOpen()};sg.appendChild(b)});
c.appendChild(sg);c.appendChild(el("small",null,"রঙিন বোতামের কার্ডগুলো হোমে দেখাচ্ছে। চাপলে চালু বা বন্ধ হবে। পছন্দ এই ফোনে সংরক্ষিত থাকে।"));
root.appendChild(c)}
/* এখন কত টাকা আছে: হিসাব পাতার ডেটা (HS) থেকে, ফোনের কপি থেকেই দেখায়। টাকা = দৈনন্দিনের জমা − খরচ (hsCalc), অপেক্ষায় থাকা এন্ট্রিসহ */
/* হোমের কার্ডের তালিকা: নতুন কার্ড এলে এখানে এক লাইন যোগ করলেই বাছাইয়ে আসবে। বন্ধ করা কার্ডের নাম HM.off-এ থাকে, তাই নতুন কার্ড নিজে থেকে চালু থাকে */
var HCARDS=[["namaz","চলমান নামাজ"],["work","আজকের কাজ"],["money","এখন টাকা আছে"],["recent","সাম্প্রতিক এন্ট্রি"],["ramadan","রমজান সেহরি-ইফতার"],["jumah","জুমার কার্ড"],["dua","আজকের দোয়া/আয়াত"],["zikr","আজকের জিকির"],["roza","আজকের নফল রোজা"],["books","বই পড়া"],["bag","সফরের ব্যাগ"]];
var homeMW=0,homeRW=0,HM={hide:0,lvl:0,opt:0,ed:0,off:[]};
try{var _hp=JSON.parse(localStorage.getItem("amarKajHome")||"{}");HM.hide=_hp.hide?1:0;HM.lvl=_hp.lvl===1||_hp.lvl===2?_hp.lvl:0;if(Array.isArray(_hp.off))HM.off=_hp.off.filter(function(x){return typeof x==="string"})}catch(e){}
function homeOn(id){return HM.off.indexOf(id)<0}
function homeSave(){try{localStorage.setItem("amarKajHome",JSON.stringify({hide:HM.hide,lvl:HM.lvl,off:HM.off}))}catch(e){logErr("হোমের পছন্দ",e)}}
function homeMoneyCard(href,title,sub){
var a=E("a","card hm hm-money");a.href=href;
var t=E("div","hm-top");t.appendChild(E("b",null,title));a.appendChild(t);
if(sub)a.appendChild(E("small",null,sub));
return a}
function homeMoney(){
var box=document.getElementById("hmMoney");if(!box)return;
if(typeof HS==="undefined"||typeof hsInit!=="function")return;
if(!HS.ready){if(!homeMW){homeMW=1;hsInit(function(){homeMW=0;homeMoney()})}return}
box.textContent="";
if(typeof au==="undefined"||!au){box.appendChild(homeMoneyCard("#more","টাকার হিসাব দেখতে লগইন করুন","“আরও” পাতার অ্যাকাউন্ট অংশ থেকে লগইন হয়।"));return}
if(!HS.u){box.appendChild(homeMoneyCard("#money","গুগল শিট যুক্ত করুন","হিসাব পাতায় গিয়ে শিটের Web app ঠিকানা বসালে এখানে টাকা দেখা যাবে।"));return}
if(!HS.d){box.appendChild(homeMoneyCard("#money","এখন টাকা আছে",HS.busy?"শিট থেকে আনা হচ্ছে…":HS.err?HS.err:navigator.onLine?"হিসাব এখনও আসেনি।":"অফলাইন, আর ফোনে কোনো কপি নেই। ইন্টারনেট এলে আনুন।"));return}
var A=hsCalc(hsData()),bal=A.inn-A.out,hd=HM.hide,mo=A.mon[ymNow()]||{j:0,k:0};
var a=E("div","card hm hm-money hm-prem");
var t=E("div","hm-top");t.appendChild(E("b",null,"এখন টাকা আছে"));
var eye=E("button","hm-eye");eye.type="button";eye.setAttribute("aria-label",hd?"টাকা দেখান":"টাকা লুকান");eye.setAttribute("aria-pressed",String(!!hd));
eye.innerHTML=hd?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16s4.5-8 12-8 12 8 12 8-4.5 8-12 8S4 16 4 16z" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="4" fill="#fff"/><path d="M6 26L26 6" stroke="#ffb4b8" stroke-width="2.8" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16s4.5-8 12-8 12 8 12 8-4.5 8-12 8S4 16 4 16z" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="4" fill="#fff"/></svg>';
eye.onclick=function(){HM.hide=HM.hide?0:1;homeSave();homeMoney();homeRecent()};t.appendChild(eye);a.appendChild(t);
var up="";
if(HS.busy)up="হালনাগাদ হচ্ছে…";
else if(HS.at){var d=new Date(HS.at),td=ymd(new Date()),tm=d.toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"});up="শেষ হালনাগাদ: "+(ymd(d)===td?"":d.toLocaleDateString("bn-BD",{day:"numeric",month:"short"})+", ")+tm+(navigator.onLine?"":" (অফলাইন কপি)")}
var go=E("a","hm-go");go.href="#money";
go.appendChild(E("strong","hm-amt "+(hd?"":bal<0?"neg":"pos"),hd?"৳ ••••":(bal<0?"−":"")+mny(Math.abs(bal))));
if(HM.lvl>0){
var cells=[["এ মাসে জমা",mo.j,"pos"],["এ মাসে খরচ",mo.k,"neg"]];
if(HM.lvl>1)cells.push(["পাওনা (পাব)",A.pa,"pos"],["দেনা (দেব)",A.de,"neg"]);
var g=E("div","hm-n c2");
cells.forEach(function(x){var c=E("div");c.appendChild(E("strong",hd?"":x[2],hd?"••••":mny(x[1])));c.appendChild(E("small",null,x[0]));g.appendChild(c)});
go.appendChild(g)}
if(up)go.appendChild(E("small",null,up));
a.appendChild(go);
var ob=E("button","hm-opt",HM.opt?"বন্ধ করুন":"কী কী দেখাবেন");ob.type="button";ob.onclick=function(){HM.opt=HM.opt?0:1;homeMoney()};a.appendChild(ob);
if(HM.opt){var sg=E("div","seg");[["শুধু টাকা",0],["+ এ মাসের জমা-খরচ",1],["+ পাওনা-দেনা",2]].forEach(function(o){var b=E("button",null,o[0]);b.type="button";b.setAttribute("aria-pressed",String(HM.lvl===o[1]));b.onclick=function(){HM.lvl=o[1];homeSave();homeMoney()};sg.appendChild(b)});a.appendChild(sg)}
box.appendChild(a)}
/* সাম্প্রতিক এন্ট্রি: দৈনন্দিনের শেষ ৫টি (ধার-আদায়, পড়াশোনা, চাকরির এন্ট্রিও দৈনন্দিনে আসে, তাই সবই এক তালিকায়)। বাতিল সারি বাদ। অপেক্ষায় থাকা এন্ট্রিও দেখায়। টাকা লুকানো থাকলে অঙ্ক ঢাকা থাকে */
var HREC=5;
function homeRecent(){
var box=document.getElementById("hmRecent");if(!box)return;
if(typeof HS==="undefined"||typeof hsInit!=="function")return;
if(!HS.ready){if(!homeRW){homeRW=1;hsInit(function(){homeRW=0;homeRecent()})}return}
box.textContent="";
/* লগইন, শিট বা ডেটা না থাকলে নির্দেশ টাকার কার্ড আগেই দেখায়, দুবার দেখাই না। টাকার কার্ড বন্ধ থাকলে এখানে দেখাই */
if(typeof au==="undefined"||!au||!HS.u||!HS.d){
if(homeOn("money"))return;
if(typeof au==="undefined"||!au)box.appendChild(homeMoneyCard("#more","সাম্প্রতিক এন্ট্রি দেখতে লগইন করুন","“আরও” পাতার অ্যাকাউন্ট অংশ থেকে লগইন হয়।"));
else if(!HS.u)box.appendChild(homeMoneyCard("#money","গুগল শিট যুক্ত করুন","হিসাব পাতায় গিয়ে শিটের Web app ঠিকানা বসালে এখানে এন্ট্রি দেখা যাবে।"));
else box.appendChild(homeMoneyCard("#money","সাম্প্রতিক এন্ট্রি",HS.busy?"শিট থেকে আনা হচ্ছে…":navigator.onLine?"হিসাব এখনও আসেনি।":"অফলাইন, আর ফোনে কোনো কপি নেই।"));
return}
var rows=(hsData().daily||[]).filter(function(x){return x.d&&!hsIsCan(x)});
rows.sort(function(a,b){if(a.d!==b.d)return a.d<b.d?1:-1;var at=a.t||"",bt=b.t||"";if(at!==bt)return at<bt?1:-1;return b.r-a.r});
rows=rows.slice(0,HREC);
var hd=HM.hide,a=E("div","card hm hm-rec"),t=E("div","hm-top");t.appendChild(E("b",null,"সাম্প্রতিক এন্ট্রি"));a.appendChild(t);
if(!rows.length)a.appendChild(E("small",null,"এখনও কোনো এন্ট্রি নেই। নিচের + থেকে যোগ করুন।"));
rows.forEach(function(x){
var net=x.j-x.k,r=E("div","hrow "+(net<0?"out":"in")),l=E("span",null,x.b==="*"?"দান":(x.b||"—"));
l.appendChild(E("small",null,[dName(x.d),x.t?tName(x.t):"",x.pend?"শিটে যায়নি এখনও":""].filter(Boolean).join(" · ")));
r.appendChild(l);
r.appendChild(E("em",hd?"":net<0?"neg":"pos",hd?"৳ ••••":(net<0?"−":"+")+mny(Math.abs(x.j&&x.k?net:(x.j||x.k)))));
a.appendChild(r)});
var more=E("a","hm-more","সব এন্ট্রি দেখুন");more.href="#money";a.appendChild(more);
box.appendChild(a)}
/* হিসাব পাতার হালনাগাদ হলেই (শিট থেকে আনা, নতুন এন্ট্রি, মুছে ফেলা) হোমের টাকার কার্ডও নতুন হয় */
(function(){if(typeof hsDraw!=="function")return;var f=hsDraw;hsDraw=function(){var r=f.apply(this,arguments);try{homeMoney();homeRecent()}catch(e){logErr("হোমের টাকা",e)}return r}})();
/* হোম খুললে ফোনের কপি আগে দেখায়, তারপর (২ মিনিটের বেশি পুরোনো হলে) শিট থেকে নতুন আনে */
function homeOpen(){if(!(homeOn("money")||homeOn("recent"))||typeof hsInit!=="function")return;hsInit(function(){homeMoney();homeRecent();hsFetch(false)})}
/* চলমান নামাজের ওয়াক্ত: প্রতি সেকেন্ডে হালনাগাদ। গণনা prayer.js-এ (prNowSet), এখানে শুধু দেখানো।
   কার্ডের উপাদান homeDraw একবার আঁকে, এই ফাংশন শুধু লেখা ও রং বদলায়। হোম পাতা খোলা না থাকলে কিছু করে না */
var homeNzTimer=null;
function homeNzStart(){
if(homeNzTimer)return;
homeNzTimer=setInterval(function(){
var h=document.getElementById("home");
if(!h||!h.classList.contains("on"))return;
homeNzTick()},1000)}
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
s.textContent="শেষ হতে বাকি · শেষ "+prFmt(N.cur.end,tz);
x.textContent=N.next?"পরের নামাজ: "+N.next.name+" · "+prFmt(N.next.start,tz)+" · বাকি "+prLeft(N.toNext,false):""}
else{
K.textContent="এখন ফরজ ওয়াক্ত নেই";
n.textContent=N.next?"পরের নামাজ: "+N.next.name:"";
pzText(c,prLeft(N.toNext,true));
s.textContent=N.next?"শুরু হতে বাকি · শুরু "+prFmt(N.next.start,tz):"";
x.textContent=""}
x.hidden=!x.textContent;
w.hidden=!N.forbidden;
if(N.forbidden)w.textContent="এখন নিষিদ্ধ সময় ("+N.forbidden.name+"), "+prFmt(N.forbidden.to,tz)+" পর্যন্ত। এ সময় নামাজ শুরু করবেন না।";
card.classList.toggle("hm-nz-forb",!!N.forbidden);
var key=pzKey(N),fr=pzFrac(N,now);
pzSkin(card,key,fr,!!N.forbidden);pzRingSet(rg,fr);
if(ic&&ic.dataset.k!==key){ic.dataset.k=key;ic.textContent="";ic.appendChild(pzIcon(key))}
if(typeof pxTick==="function")pxTick(now)
}catch(e){logErr("হোমের নামাজ কার্ড",e)}}
homeOpen();
