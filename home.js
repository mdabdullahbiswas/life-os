/* আমার কাজ · home.js — হোম পাতা: আজকের কাজের কার্ড, "এখন কত টাকা আছে" কার্ড (পরের ধাপে টাকা লুকানো, কার্ড বাছাই ইত্যাদি এখানে আসবে) */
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
var homeMW=0;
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
var A=hsCalc(hsData()),bal=A.inn-A.out;
var a=E("a","card hm hm-money");a.href="#money";
var t=E("div","hm-top");t.appendChild(E("b",null,"এখন টাকা আছে"));
var up="";
if(HS.busy)up="হালনাগাদ হচ্ছে…";
else if(HS.at){var d=new Date(HS.at),td=ymd(new Date()),tm=d.toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"});up="শেষ হালনাগাদ: "+(ymd(d)===td?"":d.toLocaleDateString("bn-BD",{day:"numeric",month:"short"})+", ")+tm+(navigator.onLine?"":" (অফলাইন কপি)")}
t.appendChild(E("small",null,up));a.appendChild(t);
a.appendChild(E("strong","hm-amt "+(bal<0?"neg":"pos"),(bal<0?"−":"")+mny(Math.abs(bal))));
box.appendChild(a)}
/* হিসাব পাতার হালনাগাদ হলেই (শিট থেকে আনা, নতুন এন্ট্রি, মুছে ফেলা) হোমের টাকার কার্ডও নতুন হয় */
(function(){if(typeof hsDraw!=="function")return;var f=hsDraw;hsDraw=function(){var r=f.apply(this,arguments);try{homeMoney()}catch(e){logErr("হোমের টাকা",e)}return r}})();
/* হোম খুললে ফোনের কপি আগে দেখায়, তারপর (২ মিনিটের বেশি পুরোনো হলে) শিট থেকে নতুন আনে */
function homeOpen(){if(typeof hsInit!=="function")return;hsInit(function(){homeMoney();hsFetch(false)})}
homeOpen();
