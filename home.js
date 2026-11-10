/* আমার কাজ · home.js — হোম পাতা: আজকের কাজের কার্ড, "এখন কত টাকা আছে" কার্ড (টাকা লুকানো ও মাত্রা বাছা সহ; পরের ধাপে কার্ড বাছাই এখানে আসবে) */
function homeDraw(){
var root=document.getElementById("hmRoot");if(!root)return;
var td=ymd(new Date()),L=occs(),t=0,dn=0,late=0;
L.forEach(function(k){if(k.d===td){t++;if(k.done)dn++}else if(k.d<td&&!k.done)late++});
var left=t-dn;
root.textContent="";
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
var a=el("a","card hm");a.href="#today";
var top=el("div","hm-top");
top.appendChild(el("b",null,"আজকের কাজ"));
top.appendChild(el("small",null,!t?"কোনো কাজ নেই":!left?"সব সম্পন্ন":Bn(left)+"টি বাকি"));
a.appendChild(top);
if(t){
var g=el("div","hm-n");
[[t,"মোট",""],[dn,"সম্পন্ন","pos"],[left,"বাকি",""]].forEach(function(x){var d=el("div");d.appendChild(el("strong",x[2],Bn(x[0])));d.appendChild(el("small",null,x[1]));g.appendChild(d)});
a.appendChild(g);
var bar=el("div","bar"),bi=document.createElement("i");bi.style.width=(dn*100/t)+"%";bar.appendChild(bi);a.appendChild(bar);
}else{
a.appendChild(el("small",null,"নতুন কাজ যোগ করতে নিচের + বোতাম চাপুন।"));
}
root.appendChild(a);
if(late){var l=el("a","hm-late","আগের "+Bn(late)+"টি কাজ জমে আছে");l.href="#pending";root.appendChild(l)}
var mb=el("div");mb.id="hmMoney";root.appendChild(mb);homeMoney();
}

/* এখন কত টাকা আছে: হিসাব পাতার ডেটা (HS) থেকে, ফোনের কপি থেকেই দেখায়। টাকা = দৈনন্দিনের জমা − খরচ (hsCalc), অপেক্ষায় থাকা এন্ট্রিসহ */
var homeMW=0,HM={hide:0,lvl:0,opt:0};
try{var _hp=JSON.parse(localStorage.getItem("amarKajHome")||"{}");HM.hide=_hp.hide?1:0;HM.lvl=_hp.lvl===1||_hp.lvl===2?_hp.lvl:0}catch(e){}
function homeSave(){try{localStorage.setItem("amarKajHome",JSON.stringify({hide:HM.hide,lvl:HM.lvl}))}catch(e){logErr("হোমের পছন্দ",e)}}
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
var a=E("div","card hm hm-money");
var t=E("div","hm-top");t.appendChild(E("b",null,"এখন টাকা আছে"));
var eye=E("button","hm-eye");eye.type="button";eye.setAttribute("aria-label",hd?"টাকা দেখান":"টাকা লুকান");eye.setAttribute("aria-pressed",String(!!hd));
eye.innerHTML=hd?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16s4.5-8 12-8 12 8 12 8-4.5 8-12 8S4 16 4 16z" fill="#e8e1ff" stroke="#6b4fd8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="4" fill="#6b4fd8"/><path d="M6 26L26 6" stroke="#e5484d" stroke-width="2.8" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16s4.5-8 12-8 12 8 12 8-4.5 8-12 8S4 16 4 16z" fill="#e8e1ff" stroke="#6b4fd8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="4" fill="#6b4fd8"/></svg>';
eye.onclick=function(){HM.hide=HM.hide?0:1;homeSave();homeMoney()};t.appendChild(eye);a.appendChild(t);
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
/* হিসাব পাতার হালনাগাদ হলেই (শিট থেকে আনা, নতুন এন্ট্রি, মুছে ফেলা) হোমের টাকার কার্ডও নতুন হয় */
(function(){if(typeof hsDraw!=="function")return;var f=hsDraw;hsDraw=function(){var r=f.apply(this,arguments);try{homeMoney()}catch(e){logErr("হোমের টাকা",e)}return r}})();
/* হোম খুললে ফোনের কপি আগে দেখায়, তারপর (২ মিনিটের বেশি পুরোনো হলে) শিট থেকে নতুন আনে */
function homeOpen(){if(typeof hsInit!=="function")return;hsInit(function(){homeMoney();hsFetch(false)})}
homeOpen();
