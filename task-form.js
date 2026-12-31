/* আমার কাজ · task-form.js — কাজ যোগ/সম্পাদনার ফর্ম: পুনরাবৃত্তি, রিমাইন্ডার, নোট ও উপকাজ, সংরক্ষণ */
function dateField(inp){var wrap=document.createElement("div");wrap.className="trow dfield";var tx=document.createElement("input");tx.type="text";tx.id=inp.id+"T";tx.inputMode="numeric";tx.autocomplete="off";tx.maxLength=10;tx.placeholder="দিন/মাস/বছর";var bt=document.createElement("button");bt.type="button";bt.textContent="\uD83D\uDCC5";bt.setAttribute("aria-label","ক্যালেন্ডার খুলুন");wrap.appendChild(tx);wrap.appendChild(bt);inp.parentNode.insertBefore(wrap,inp);inp.style.cssText="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none";inp.tabIndex=-1;inp.setAttribute("aria-hidden","true");var lb=document.querySelector('label[for="'+inp.id+'"]');if(lb)lb.htmlFor=tx.id;var vd=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");function toT(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?m[3]+"/"+m[2]+"/"+m[1]:""}Object.defineProperty(inp,"value",{configurable:true,get:function(){return vd.get.call(inp)},set:function(v){vd.set.call(inp,v);tx.value=toT(v)}});Object.defineProperty(inp,"hidden",{configurable:true,get:function(){return wrap.hidden},set:function(v){wrap.hidden=!!v}});tx.addEventListener("input",function(){var d=tx.value.replace(/[\u09E6-\u09EF]/g,function(c){return c.charCodeAt(0)-2534}).replace(/\D/g,"").slice(0,8),o=d.slice(0,2);if(d.length>2)o+="/"+d.slice(2,4);if(d.length>4)o+="/"+d.slice(4);tx.value=o;var iso="";if(d.length===8){var dd=+d.slice(0,2),mm=+d.slice(2,4),yy=+d.slice(4),t=new Date(yy,mm-1,dd);if(yy>=2000&&yy<=2100&&t.getFullYear()===yy&&t.getMonth()===mm-1&&t.getDate()===dd)iso=yy+"-"+d.slice(2,4)+"-"+d.slice(0,2)}tx.setCustomValidity("");vd.set.call(inp,iso)});tx.addEventListener("blur",function(){if(tx.value&&!inp.value)toast("তারিখ ঠিক নয়। দিন/মাস/বছর এভাবে লিখুন")});tx.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();inp.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"}))}});inp.addEventListener("change",function(){tx.value=toT(vd.get.call(inp))});bt.onclick=function(){try{inp.showPicker()}catch(e){inp.focus();inp.click()}};tx.value=toT(vd.get.call(inp))}
function paintChips(){chips.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.s===sel)})}
chips.addEventListener("click",function(e){var b=e.target.closest("button");if(b){sel=b.dataset.s;paintChips()}});
var WD=[[6,"শনি"],[0,"রবি"],[1,"সোম"],[2,"মঙ্গল"],[3,"বুধ"],[4,"বৃহস্পতি"],[5,"শুক্র"]],wsel=[],wdc=document.getElementById("wdChips");
WD.forEach(function(w){var b=document.createElement("button");b.type="button";b.dataset.w=w[0];b.textContent=w[1];b.style.setProperty("--c","var(--accent)");wdc.appendChild(b)});
function paintWd(){wdc.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",wsel.indexOf(+b.dataset.w)>=0)})}
wdc.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var n=+b.dataset.w,i=wsel.indexOf(n);if(i<0)wsel.push(n);else wsel.splice(i,1);paintWd()});
var mday=document.getElementById("mday");for(var q=1;q<=31;q++){var o=document.createElement("option");o.value=q;o.textContent=Bn(q);mday.appendChild(o)}var ol=document.createElement("option");ol.value="last";ol.textContent="মাসের শেষ দিন";mday.appendChild(ol);
var dsel=[],dsList=document.getElementById("dsList"),dsIn=document.getElementById("dsIn");function dsPaint(){dsList.textContent="";dsel.sort();dsel.forEach(function(d,i){var b=document.createElement("button");b.type="button";b.style.setProperty("--c","var(--accent)");b.setAttribute("aria-pressed","true");b.setAttribute("aria-label","তারিখ মুছুন");b.textContent=new Date(d+"T00:00").toLocaleDateString("bn-BD",{day:"2-digit",month:"2-digit",year:"numeric"})+" ×";b.onclick=function(){dsel.splice(i,1);dsPaint()};dsList.appendChild(b)})}
function dsAddFn(){var v=dsIn.value;if(!v)return true;if(dsel.indexOf(v)>=0){dsIn.value="";return true}if(dsel.length>=60){toast("সর্বোচ্চ ৬০টি তারিখ রাখা যায়");return false}dsel.push(v);dsIn.value="";dsPaint();return true}
document.getElementById("dsAdd").onclick=function(){if(dsAddFn())dsIn.focus()};
dsIn.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();if(dsAddFn())dsIn.focus()}});
var wkS=document.getElementById("wk"),ivN=document.getElementById("ivN"),mo=document.getElementById("mo"),mwn=document.getElementById("mwn"),mww=document.getElementById("mww"),mMode="date";
function paintMm(){document.getElementById("mdBox").hidden=mMode!=="date";document.getElementById("mwBox").hidden=mMode!=="wday";document.querySelectorAll("#mMode button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.m===mMode)})}
document.getElementById("mMode").addEventListener("click",function(e){var b=e.target.closest("button");if(b){mMode=b.dataset.m;paintMm()}});
function mdGet(){return mMode==="wday"?"w:"+mwn.value+":"+mww.value:mday.value}
function mdLoad(k){var m=k&&k.md?String(k.md):"";if(m.charAt(0)==="w"){var p=m.split(":");mMode="wday";mwn.value=p[1];mww.value=p[2];mday.value=String(new Date().getDate())}else{mMode="date";mday.value=m||String(new Date().getDate());mwn.value="1";mww.value="6"}mo.value=k&&k.mo?String(k.mo):"1";paintMm()}

dateField(day);dateField(dsIn);
var rep="once";function paintRep(){document.getElementById("ivBox").hidden=rep!=="every";document.getElementById("dsBox").hidden=rep!=="dates";document.getElementById("dayL").hidden=day.hidden=rep==="dates";document.getElementById("wdBox").hidden=rep!=="weekly";document.getElementById("mBox").hidden=rep!=="monthly";document.querySelectorAll("#repSeg button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.r===rep)});document.getElementById("dayL").textContent=rep==="yearly"?"প্রতি বছরের তারিখ":rep!=="once"?"শুরুর দিন":"দিন"}
document.getElementById("repSeg").addEventListener("click",function(e){var b=e.target.closest("button");if(b){rep=b.dataset.r;paintRep()}});
var rm=document.getElementById("rm"),rmBox=document.getElementById("rmBox");function rmShow(){rmBox.hidden=!tm.value;if(!tm.value)rm.value=""}tm.addEventListener("input",rmShow);tm.addEventListener("change",rmShow);var tkNt=document.getElementById("tkNt"),ukList=document.getElementById("ukList"),ukIn=document.getElementById("ukIn"),ukv=[];
function ukPaint(){ukList.textContent="";ukv.forEach(function(x,i){var dn=x.charAt(0)==="1",r=document.createElement("div");r.className="uk"+(dn?" dn":"");var c=document.createElement("button");c.type="button";c.className="uc";c.setAttribute("aria-pressed",dn?"true":"false");c.setAttribute("aria-label",dn?"আবার চালু করুন":"সম্পন্ন করুন");c.onclick=function(){ukv[i]=(dn?"0":"1")+x.slice(1);ukPaint()};var t=document.createElement("span");t.textContent=x.slice(1);var d=document.createElement("button");d.type="button";d.className="ux";d.textContent="×";d.setAttribute("aria-label","উপকাজ মুছুন");d.onclick=function(){ukv.splice(i,1);ukPaint()};r.appendChild(c);r.appendChild(t);r.appendChild(d);ukList.appendChild(r)})}
function ukAddFn(){var v=ukIn.value.trim();if(!v)return true;if(ukv.length>=20){toast("সর্বোচ্চ ২০টি উপকাজ রাখা যায়");return false}ukv.push("0"+v);ukIn.value="";ukPaint();return true}
document.getElementById("ukAdd").onclick=function(){if(ukAddFn())ukIn.focus()};
ukIn.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();if(ukAddFn())ukIn.focus()}});
function ukLoad(k){tkNt.value=k&&typeof k.nt==="string"?k.nt:"";ukv=k&&Array.isArray(k.st)?k.st.filter(function(x){return typeof x==="string"&&x.length>1}).slice(0,20):[];ukIn.value="";ukPaint()}
function ukApply(o){var n=tkNt.value.trim();if(n)o.nt=n;else delete o.nt;if(ukv.length)o.st=ukv.slice();else delete o.st}
function ukMeta(k){var a=[];if(k&&Array.isArray(k.st)&&k.st.length){var d=k.st.filter(function(x){return x.charAt(0)==="1"}).length;a.push(Bn(d)+"/"+Bn(k.st.length)+" উপকাজ")}if(k&&k.nt)a.push("নোট");return a.join(" · ")}
var freshT=null,justDone=null;var pendingEnd=null;var editing=null;function openSheet(k,nw){editing=nw?null:(k||null);document.getElementById("shT").textContent=k?"কাজ সম্পাদনা":"নতুন কাজ";document.getElementById("del").hidden=!k;document.getElementById("save").textContent=k?"সংরক্ষণ করুন":"যোগ করুন";if(k){sel=k.s;ttl.value=k.t;tm.value=k.tm||"";day.value=nw?ymd(new Date()):k.d;if(nw){document.getElementById("shT").textContent="নতুন নিয়ম";document.getElementById("del").hidden=true;document.getElementById("save").textContent="যোগ করুন"}}else{sel="personal";ttl.value="";tm.value="";day.value=ymd(new Date())}rep=k&&k.rep?k.rep:"once";mdLoad(k);rm.value=k&&!nw&&k.rm!=null?String(k.rm):"";rmShow();wsel=k&&k.wd?k.wd.slice():[];dsel=k&&Array.isArray(k.ds)?k.ds.slice():[];dsIn.value="";dsPaint();wkS.value=k&&k.wk?String(k.wk):"1";ivN.value=k&&k.iv?String(k.iv):"2";paintWd();paintRep();ukLoad(k);paintChips();sheet.classList.add("on");scrim.classList.add("on");setTimeout(function(){ttl.focus()},300)}
function closeSheet(){var dt=document.getElementById("dtSheet");if(dt)dt.classList.remove("on");document.getElementById("ask").classList.remove("on");pendingEnd=null;sheet.classList.remove("on");scrim.classList.remove("on")}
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
var ivv=parseInt(ivN.value,10);if(rep==="every"&&!(ivv>=2&&ivv<=365)){toast("২ থেকে ৩৬৫ এর মধ্যে দিন সংখ্যা দিন");ivN.focus();return}
if(rep==="dates"){if(!dsAddFn())return;if(!dsel.length){toast("কমপক্ষে একটি তারিখ বাছুন");dsIn.focus();return}dsel.sort();day.value=dsel[0]}
if(!day.value)day.value=ymd(new Date());if(rep==="weekly"&&!wsel.length){toast("কমপক্ষে একটি বার বাছুন");return}
if(editing){editing.t=t;editing.s=sel;editing.d=day.value;if(editing.d!==day.value||editing.tm!==tm.value||(editing.rep||"once")!==rep||String(editing.rm==null?"":editing.rm)!==(tm.value?rm.value:""))editing.rn={};editing.tm=tm.value;editing.rm=tm.value?rm.value:"";editing.rep=rep;editing.wd=wsel.slice();if(rep==="dates")editing.ds=dsel.slice();else delete editing.ds;if(rep==="weekly"&&+wkS.value>1)editing.wk=+wkS.value;else delete editing.wk;if(rep==="every")editing.iv=ivv;else delete editing.iv;editing.md=mdGet();if(rep==="monthly"&&+mo.value>1)editing.mo=+mo.value;else delete editing.mo;ukApply(editing);closeSheet();render();toast("কাজ বদলানো হয়েছে");return}
if(pendingEnd){var yd=new Date();yd.setDate(yd.getDate()-1);pendingEnd.ed=ymd(yd);pendingEnd=null}tasks.push(freshT={t:t,s:sel,d:day.value,tm:tm.value,rm:tm.value?rm.value:"",rep:rep,wd:wsel.slice(),md:mdGet(),c:ymd(new Date())});if(rep==="monthly"&&+mo.value>1)freshT.mo=+mo.value;if(rep==="dates")freshT.ds=dsel.slice();if(rep==="weekly"&&+wkS.value>1)freshT.wk=+wkS.value;if(rep==="every")freshT.iv=ivv;ukApply(freshT);closeSheet();render();setTimeout(function(){freshT=null},700);toast("কাজ যোগ হয়েছে");
};
/* কাজের বিবরণ — ক্লিকে আগে গুরুত্বপূর্ণ তথ্য, সম্পাদনা বাটনে পুরো ফর্ম */
var dtK=null;
function dtRow(l,v){var r=document.createElement("div");r.className="dt-row";var a=document.createElement("span");a.textContent=l;var b=document.createElement("b");b.textContent=v;r.appendChild(a);r.appendChild(b);return r}
function openDetail(k){if(!k)return;dtK=k;document.getElementById("dtT").textContent=k.t;var B=document.getElementById("dtBody");B.textContent="";
B.appendChild(dtRow("সেক্টর",sName(k.s)));
var dstr=new Date(k.d+"T00:00").toLocaleDateString("bn-BD",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
B.appendChild(dtRow("দিন",dstr));
if(k.tm)B.appendChild(dtRow("সময়",new Date(k.d+"T"+k.tm).toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"})));
var rp={once:"একবার",daily:"প্রতিদিন",weekly:"সাপ্তাহিক",monthly:"মাসিক",yearly:"বিশেষ দিন (বছরে একবার)",dates:"নির্দিষ্ট তারিখে",every:"কয়েক দিন পর পর"}[k.rep||"once"]||"একবার";
if(k.rep==="weekly"&&k.wd&&k.wd.length)rp+=" · "+WD.filter(function(w){return k.wd.indexOf(w[0])>=0}).map(function(w){return w[1]}).join(", ");
if(k.rep==="every"&&k.iv)rp="প্রতি "+Bn(k.iv)+" দিন পর পর";
B.appendChild(dtRow("পুনরাবৃত্তি",rp));
if(k.tm&&k.rm!=null&&k.rm!=="")B.appendChild(dtRow("রিমাইন্ডার",+k.rm===0?"ঠিক সময়ে":Bn(k.rm)+" মিনিট আগে"));
B.appendChild(dtRow("অবস্থা",k.done?"সম্পন্ন":"বাকি"));
if(k.nt){var n=document.createElement("div");n.className="dt-note";n.textContent=k.nt;B.appendChild(n)}
if(Array.isArray(k.st)&&k.st.length){var h=document.createElement("div");h.className="lbl";h.textContent="উপকাজ";B.appendChild(h);
k.st.forEach(function(x,i){var dn=x.charAt(0)==="1",r=document.createElement("button");r.type="button";r.className="dt-sub"+(dn?" dn":"");r.textContent=(dn?"✓ ":"○ ")+x.slice(1);
r.onclick=function(){k.st[i]=(dn?"0":"1")+x.slice(1);if(typeof render==="function")render();openDetail(k)};B.appendChild(r)})}
if(k.rep&&k.rep!=="once"&&typeof occOn==="function"){
var td0=ymd(new Date()),nx=null;
for(var i0=0;i0<400;i0++){var ds0=ymd(new Date(new Date(td0+"T00:00").getTime()+i0*864e5));
if(occOn(k,ds0)&&!(k.dd&&k.dd[ds0])){nx=ds0;break}}
if(nx){
var h2=document.createElement("div");h2.className="lbl";h2.textContent="পরের বার / তারিখ বদল";B.appendChild(h2);
B.appendChild(dtRow("এবারের তারিখ",new Date(nx+"T00:00").toLocaleDateString("bn-BD",{weekday:"long",day:"numeric",month:"long"})));
var nd=document.createElement("input");nd.type="date";nd.value=nx;nd.className="dt-in";B.appendChild(nd);
var ntm=document.createElement("input");ntm.type="time";ntm.value=k.tm||"";ntm.className="dt-in";B.appendChild(ntm);
var acts=document.createElement("div");acts.className="acts";
function dtBtn(lbl,cls,fn){var b=document.createElement("button");b.type="button";b.className=cls;b.textContent=lbl;b.onclick=fn;acts.appendChild(b)}
dtBtn("পরের বার","primary",function(){k.sk=k.sk||{};k.sk[nx]=1;render();closeDetail();toast("এবার বাদ, পরের বারে যাবে")});
dtBtn("শুধু এবার","ghost",function(){if(!nd.value)return;k.sk=k.sk||{};k.sk[nx]=1;
tasks.push({id:Date.now().toString(36),t:k.t,s:k.s,d:nd.value,tm:ntm.value||k.tm||"",rm:k.rm,rep:"once",wd:[],nt:k.nt,st:(k.st||[]).slice(),c:ymd(new Date())});
render();closeDetail();toast("শুধু এবারের তারিখ বদলেছে, নিয়ম একই")});
dtBtn("সবসময়ের জন্য","ghost",function(){if(!nd.value)return;
var diff=Math.round((new Date(nd.value+"T00:00")-new Date(nx+"T00:00"))/864e5);
var kd=new Date(k.d+"T00:00");kd.setDate(kd.getDate()+diff);k.d=ymd(kd);
if(ntm.value)k.tm=ntm.value;
if(k.rep==="weekly")k.wd=[new Date(nd.value+"T00:00").getDay()];
if(k.rep==="monthly")k.md=new Date(nd.value+"T00:00").getDate();
render();closeDetail();toast("নিয়মটাই নতুন তারিখে সরেছে")});
B.appendChild(acts)}}
document.getElementById("dtSheet").classList.add("on");scrim.classList.add("on")}
function closeDetail(){document.getElementById("dtSheet").classList.remove("on");if(!sheet.classList.contains("on"))scrim.classList.remove("on")}
document.getElementById("dtClose").onclick=closeDetail;
document.getElementById("dtEdit").onclick=function(){var k=dtK;closeDetail();openSheet(k)};
