/* আমার কাজ · task-form.js — কাজ যোগ/সম্পাদনার ফর্ম: পুনরাবৃত্তি, রিমাইন্ডার, নোট ও উপকাজ, সংরক্ষণ */
function paintChips(){chips.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.s===sel)})}
chips.addEventListener("click",function(e){var b=e.target.closest("button");if(b){sel=b.dataset.s;paintChips()}});
var WD=[[6,"শনি"],[0,"রবি"],[1,"সোম"],[2,"মঙ্গল"],[3,"বুধ"],[4,"বৃহস্পতি"],[5,"শুক্র"]],wsel=[],wdc=document.getElementById("wdChips");
WD.forEach(function(w){var b=document.createElement("button");b.type="button";b.dataset.w=w[0];b.textContent=w[1];b.style.setProperty("--c","var(--accent)");wdc.appendChild(b)});
function paintWd(){wdc.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",wsel.indexOf(+b.dataset.w)>=0)})}
wdc.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var n=+b.dataset.w,i=wsel.indexOf(n);if(i<0)wsel.push(n);else wsel.splice(i,1);paintWd()});
var mday=document.getElementById("mday");for(var q=1;q<=31;q++){var o=document.createElement("option");o.value=q;o.textContent=Bn(q);mday.appendChild(o)}var ol=document.createElement("option");ol.value="last";ol.textContent="মাসের শেষ দিন";mday.appendChild(ol);
var rep="once";function paintRep(){document.getElementById("wdBox").hidden=rep!=="weekly";document.getElementById("mBox").hidden=rep!=="monthly";document.querySelectorAll("#repSeg button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.r===rep)});document.getElementById("dayL").textContent=rep==="yearly"?"প্রতি বছরের তারিখ":rep!=="once"?"শুরুর দিন":"দিন"}
document.getElementById("repSeg").addEventListener("click",function(e){var b=e.target.closest("button");if(b){rep=b.dataset.r;paintRep()}});
var rm=document.getElementById("rm"),rmBox=document.getElementById("rmBox");function rmShow(){rmBox.hidden=!tm.value;if(!tm.value)rm.value=""}tm.addEventListener("input",rmShow);tm.addEventListener("change",rmShow);var tkNt=document.getElementById("tkNt"),ukList=document.getElementById("ukList"),ukIn=document.getElementById("ukIn"),ukv=[];
function ukPaint(){ukList.textContent="";ukv.forEach(function(x,i){var dn=x.charAt(0)==="1",r=document.createElement("div");r.className="uk"+(dn?" dn":"");var c=document.createElement("button");c.type="button";c.className="uc";c.setAttribute("aria-pressed",dn?"true":"false");c.setAttribute("aria-label",dn?"আবার চালু করুন":"সম্পন্ন করুন");c.onclick=function(){ukv[i]=(dn?"0":"1")+x.slice(1);ukPaint()};var t=document.createElement("span");t.textContent=x.slice(1);var d=document.createElement("button");d.type="button";d.className="ux";d.textContent="×";d.setAttribute("aria-label","উপকাজ মুছুন");d.onclick=function(){ukv.splice(i,1);ukPaint()};r.appendChild(c);r.appendChild(t);r.appendChild(d);ukList.appendChild(r)})}
function ukAddFn(){var v=ukIn.value.trim();if(!v)return true;if(ukv.length>=20){toast("সর্বোচ্চ ২০টি উপকাজ রাখা যায়");return false}ukv.push("0"+v);ukIn.value="";ukPaint();return true}
document.getElementById("ukAdd").onclick=function(){if(ukAddFn())ukIn.focus()};
ukIn.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();if(ukAddFn())ukIn.focus()}});
function ukLoad(k){tkNt.value=k&&typeof k.nt==="string"?k.nt:"";ukv=k&&Array.isArray(k.st)?k.st.filter(function(x){return typeof x==="string"&&x.length>1}).slice(0,20):[];ukIn.value="";ukPaint()}
function ukApply(o){var n=tkNt.value.trim();if(n)o.nt=n;else delete o.nt;if(ukv.length)o.st=ukv.slice();else delete o.st}
function ukMeta(k){var a=[];if(k&&Array.isArray(k.st)&&k.st.length){var d=k.st.filter(function(x){return x.charAt(0)==="1"}).length;a.push(Bn(d)+"/"+Bn(k.st.length)+" উপকাজ")}if(k&&k.nt)a.push("নোট");return a.join(" · ")}
var freshT=null,justDone=null;var pendingEnd=null;var editing=null;function openSheet(k,nw){editing=nw?null:(k||null);document.getElementById("shT").textContent=k?"কাজ সম্পাদনা":"নতুন কাজ";document.getElementById("del").hidden=!k;document.getElementById("save").textContent=k?"সংরক্ষণ করুন":"যোগ করুন";if(k){sel=k.s;ttl.value=k.t;tm.value=k.tm||"";day.value=nw?ymd(new Date()):k.d;if(nw){document.getElementById("shT").textContent="নতুন নিয়ম";document.getElementById("del").hidden=true;document.getElementById("save").textContent="যোগ করুন"}}else{sel="personal";ttl.value="";tm.value="";day.value=ymd(new Date())}rep=k&&k.rep?k.rep:"once";mday.value=k&&k.md?String(k.md):String(new Date().getDate());rm.value=k&&!nw&&k.rm!=null?String(k.rm):"";rmShow();wsel=k&&k.wd?k.wd.slice():[];paintWd();paintRep();ukLoad(k);paintChips();sheet.classList.add("on");scrim.classList.add("on");setTimeout(function(){ttl.focus()},300)}
function closeSheet(){document.getElementById("ask").classList.remove("on");pendingEnd=null;sheet.classList.remove("on");scrim.classList.remove("on")}
document.getElementById("add").onclick=function(){openSheet()};
document.getElementById("cancel").onclick=closeSheet;scrim.onclick=closeSheet;document.getElementById("tmx").onclick=function(){tm.value="";rmShow()};
document.getElementById("del").onclick=function(){var k=editing;if(!k)return;if(k.rep&&k.rep!=="once"){closeSheet();openAsk(k)}else delTask(k)};
var ask=document.getElementById("ask"),askK=null;
function openAsk(k){askK=k;ask.classList.add("on");scrim.classList.add("on")}
document.getElementById("askX").onclick=closeSheet;paused();
document.getElementById("o1").onclick=function(){var k=askK,o=occs().filter(function(x){return x.src===k})[0];closeSheet();if(!o)return;var old=k.sf,x=new Date(o.od+"T00:00");x.setDate(x.getDate()+1);k.sf=ymd(x);k.sk=k.sk||{};k.sk[o.od]=true;render();toast("এবারেরটা বাদ গেছে","পূর্বাবস্থায় ফেরান",function(){k.sf=old;delete k.sk[o.od];render()})};
document.getElementById("o2").onclick=function(){var k=askK;closeSheet();delTask(k)};
document.getElementById("o3").onclick=function(){var k=askK;closeSheet();k.pz=true;render();toast("কাজটি স্থগিত হয়েছে","পূর্বাবস্থায় ফেরান",function(){k.pz=false;render()})};
document.getElementById("o4").onclick=function(){var k=askK;closeSheet();openSheet(k,true);pendingEnd=k};
function delTask(k){var i=tasks.indexOf(k);if(i<0)return;tasks.splice(i,1);closeSheet();render();toast("কাজ মুছে গেছে","পূর্বাবস্থায় ফেরান",function(){tasks.splice(Math.min(i,tasks.length),0,k);render()})};
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeSheet()});
document.getElementById("save").onclick=function(){
var t=ttl.value.trim();if(!t){toast("কাজের নাম লিখুন");ttl.focus();return}if(!ukAddFn())return;
if(!day.value)day.value=ymd(new Date());if(rep==="weekly"&&!wsel.length){toast("কমপক্ষে একটি বার বাছুন");return}
if(editing){editing.t=t;editing.s=sel;editing.d=day.value;if(editing.tm!==tm.value||String(editing.rm==null?"":editing.rm)!==(tm.value?rm.value:""))editing.rn={};editing.tm=tm.value;editing.rm=tm.value?rm.value:"";editing.rep=rep;editing.wd=wsel.slice();editing.md=mday.value;ukApply(editing);closeSheet();render();toast("কাজ বদলানো হয়েছে");return}
if(pendingEnd){var yd=new Date();yd.setDate(yd.getDate()-1);pendingEnd.ed=ymd(yd);pendingEnd=null}tasks.push(freshT={t:t,s:sel,d:day.value,tm:tm.value,rm:tm.value?rm.value:"",rep:rep,wd:wsel.slice(),md:mday.value,c:ymd(new Date())});ukApply(freshT);closeSheet();render();setTimeout(function(){freshT=null},700);toast("কাজ যোগ হয়েছে");
};
