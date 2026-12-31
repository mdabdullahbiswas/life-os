/* আমার কাজ · mh-core.js — MyHayat (life) থেকে আনা ফিচারগুলোর ভিত্তি
   ডিজাইন Life OS-এরই; এখানে শুধু ডাটা রাখা, ব্যাকআপ, MyHayat ব্যাকআপ আনা,
   পেজ খোঁজা আর বাড়তি রিমাইন্ডারের সাধারণ অংশ। প্রতিটি ফিচারের নিজের ফাইল:
   mh-vault.js (তথ্যভান্ডার), mh-meet.js (সাক্ষাৎ ও কম্পিউটারের কাজ),
   mh-items.js (জিনিসের মেয়াদ), mh-study.js (পড়াশোনা),
   mh-wallet.js (ওয়ালেট ও খাতা), mh-ibadat.js (রমজান, শেখা, জামাত),
   mh-home.js (হোমের আবহাওয়া, ব্যাগের বাড়তি অংশ, সেটিং কার্ড), mh-lang.js (English)।
   সব ডাটা localStorage-এ আলাদা চাবিতে থাকে; ব্যাকআপ ফাইলে "mh" অংশে যায়,
   অন্য অ্যাকাউন্টে গেলে mhWipe() দিয়ে মুছে যায়। */
var MH_KEYS={vault:"amarKajVault",meet:"amarKajMeet",items:"amarKajItems",study:"amarKajStudy",wallet:"amarKajWallet",khata:"amarKajKhata",extra:"amarKajExtra"};
function mhGet(k,def){try{var o=JSON.parse(localStorage.getItem(MH_KEYS[k])||"null");return o&&typeof o==="object"?o:def}catch(e){return def}}
function mhSet(k,v){try{localStorage.setItem(MH_KEYS[k],JSON.stringify(v));return true}catch(e){if(typeof logErr==="function")logErr("MyHayat অংশ সংরক্ষণ",e);if(typeof toast==="function")toast("সংরক্ষণ করা যায়নি, জায়গা ভরে গেছে?");return false}}
function mhEl(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function mhBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
function mhNum(s){if(typeof s==="number")return isFinite(s)?s:0;var t=String(s==null?"":s).replace(/[০-৯]/g,function(c){return"০১২৩৪৫৬৭৮৯".indexOf(c)}).replace(/[,৳\s]/g,"");var n=parseFloat(t);return isFinite(n)?n:0}
function mhMoney(n){var v=Math.round((+n||0)*100)/100;return"৳"+v.toLocaleString("en-US",{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})}
function mhToday(){return typeof ymd==="function"?ymd(new Date()):new Date().toISOString().slice(0,10)}
function mhParseDay(d){var p=String(d||"").split("-");return p.length===3?new Date(+p[0],+p[1]-1,+p[2]):null}
function mhAddDays(d,n){var x=mhParseDay(d)||new Date();x.setDate(x.getDate()+n);return typeof ymd==="function"?ymd(x):x.toISOString().slice(0,10)}
function mhDaysBetween(a,b){var x=mhParseDay(a),y=mhParseDay(b);if(!x||!y)return 0;return Math.round((y-x)/86400000)}
function mhDateBn(d){var x=mhParseDay(d);if(!x)return d||"";return x.toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"})}
function mhId(p){return p+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function mhCard(title,sub){var c=mhEl("div","card mh-card");if(title)c.appendChild(mhEl("b",null,title));if(sub)c.appendChild(mhEl("small",null,sub));return c}
function mhBtn(txt,cls,fn){var b=mhEl("button",cls||"rs",txt);b.type="button";if(fn)b.onclick=fn;return b}
function mhField(label,input){var w=mhEl("div","mh-field");w.appendChild(mhEl("label",null,label));w.appendChild(input);return w}
function mhInput(type,ph,val){var i=document.createElement("input");i.type=type||"text";if(ph)i.placeholder=ph;if(val!=null)i.value=val;i.autocomplete="off";return i}
function mhArea(ph,val,rows){var t=document.createElement("textarea");if(ph)t.placeholder=ph;if(val!=null)t.value=val;t.rows=rows||3;return t}
function mhSelect(opts,val){var s=document.createElement("select");opts.forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];if(String(o[0])===String(val))op.selected=true;s.appendChild(op)});return s}
function mhSeg(opts,val,fn){var g=mhEl("div","seg mh-seg");opts.forEach(function(o){var b=mhEl("button",null,o[1]);b.type="button";b.setAttribute("aria-pressed",String(String(o[0])===String(val)));b.onclick=function(){g.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true");fn(o[0])};g.appendChild(b)});return g}
function mhRow(left,right,sub){var r=mhEl("div","hrow mh-row"),l=mhEl("span",null,left);if(sub)l.appendChild(mhEl("small",null,sub));r.appendChild(l);if(right!=null)r.appendChild(typeof right==="string"?mhEl("em",null,right):right);return r}
function mhEmpty(txt){return mhEl("div","empty mh-empty",txt)}
function mhHead(root,txt){root.appendChild(mhEl("h2",null,txt))}

/* বাড়তি সেটিং ও ছোট ডাটা (রমজান, জামাত, রিমাইন্ডার, ভাষা, রঙ) */
function mhExtraDef(){return{lang:"bn",accent:"os",digest:{on:1,am:"07:00",pm:"22:00"},rozaRm:{on:0,sh:30,ift:1,ni:"21:00",wk:0},night:{on:1,time:"21:00",last:""},homeWx:1,ram:{rf:{},rq:0,ram:{}},naflX:{},jamaat:{},bagX:{ret:[],season:{}},fired:{},fav:["namaz","wallet","study","meet"],setOpen:"",ntSound:1,qazaManual:{}}}
function mhExtra(){var d=mhExtraDef(),o=mhGet("extra",{}),r=Object.assign({},o);Object.keys(d).forEach(function(k){if(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k]))r[k]=Object.assign({},d[k],o[k]);else if(o[k]==null)r[k]=d[k]});return r}
function mhExtraSave(x){return mhSet("extra",x)}
function mhApplyAccent(){try{var a=mhExtra().accent;if(a&&a!=="os")document.documentElement.dataset.accent=a;else delete document.documentElement.dataset.accent}catch(e){}}

/* ব্যাকআপ / ফেরানো / মোছা (account.js ডাকে) */
function mhBackup(){var o={};Object.keys(MH_KEYS).forEach(function(k){var v=mhGet(k,null);if(v&&Object.keys(v).length)o[k]=v});
try{var kh={},a=localStorage.getItem("amarKajKhatm"),b=localStorage.getItem("amarKajKhatmCfg");if(a)kh.log=JSON.parse(a);if(b)kh.cfg=JSON.parse(b);if(Object.keys(kh).length)o.khatm=kh}catch(e){}
return o}
function mhBackupClean(o){if(!o||typeof o!=="object"||Array.isArray(o))return null;var r={},any=0;Object.keys(MH_KEYS).forEach(function(k){if(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k])){r[k]=o[k];any=1}});if(o.khatm&&typeof o.khatm==="object"){r.khatm=o.khatm;any=1}return any?r:null}
function mhMergeArr(a,b){var m={},out=[];(a||[]).concat(b||[]).forEach(function(x){if(!x||typeof x!=="object")return;var id=x.id||x.name||JSON.stringify(x).slice(0,80);if(m[id]){var i=m[id]-1;if((x.u||0)>=(out[i].u||0))out[i]=x}else{m[id]=out.length+1;out.push(x)}});return out}
function mhRestore(o,mode){if(!o)return;Object.keys(MH_KEYS).forEach(function(k){if(!o[k])return;if(mode!=="merge"){mhSet(k,o[k]);return}var cur=mhGet(k,{}),nxt=Object.assign({},cur);Object.keys(o[k]).forEach(function(f){var a=cur[f],b=o[k][f];if(Array.isArray(a)&&Array.isArray(b))nxt[f]=mhMergeArr(a,b);else if(a&&b&&typeof a==="object"&&typeof b==="object"&&!Array.isArray(a)&&!Array.isArray(b))nxt[f]=Object.assign({},a,b);else nxt[f]=b});mhSet(k,nxt)});
if(o.khatm){try{if(o.khatm.log)localStorage.setItem("amarKajKhatm",JSON.stringify(o.khatm.log));if(o.khatm.cfg)localStorage.setItem("amarKajKhatmCfg",JSON.stringify(o.khatm.cfg))}catch(e){}}
mhApplyAccent()}
function mhSnap(){var o={};Object.keys(MH_KEYS).forEach(function(k){o[k]=localStorage.getItem(MH_KEYS[k])});o.__books=localStorage.getItem("amarKajBooks");o.__bag=localStorage.getItem("amarKajBag");return o}
function mhUnsnap(o){if(!o)return;Object.keys(o).forEach(function(k){var key=k==="__books"?"amarKajBooks":k==="__bag"?"amarKajBag":MH_KEYS[k];if(!key)return;if(o[k]==null)localStorage.removeItem(key);else localStorage.setItem(key,o[k])});mhApplyAccent()}
function mhWipe(){Object.keys(MH_KEYS).forEach(function(k){localStorage.removeItem(MH_KEYS[k])});["amarKajBooks","amarKajBag","amarKajBagRm","amarKajBagRmFired"].forEach(function(k){localStorage.removeItem(k)});mhApplyAccent()}

/* MyHayat ব্যাকআপ (dl) আনা — পুরনো ডাটা একবারে নতুন জায়গায় */
function mhImportMyHayat(dl){
if(!dl||typeof dl!=="object"||Array.isArray(dl))return null;
var counts={},done=function(k,n){if(n)counts[k]=n};
if(Array.isArray(dl.pplInfo)&&dl.pplInfo.length){var v=mhGet("vault",{p:[]});v.p=mhMergeArr(v.p||[],dl.pplInfo.map(function(p,i){var x=Object.assign({},p);if(!x.id)x.id="vp_"+(x.name||i)+"_"+i;return x}));mhSet("vault",v);done("তথ্যভান্ডার",dl.pplInfo.length)}
var mt=mhGet("meet",{people:[],meets:[],pc:[]});
if(Array.isArray(dl.people))mt.people=mhMergeArr(mt.people||[],dl.people);
if(Array.isArray(dl.meets))mt.meets=mhMergeArr(mt.meets||[],dl.meets);
if(Array.isArray(dl.pc))mt.pc=mhMergeArr(mt.pc||[],dl.pc);
mhSet("meet",mt);done("সাক্ষাৎ",(dl.meets||[]).length);done("কম্পিউটারের কাজ",(dl.pc||[]).length);
if(Array.isArray(dl.items)&&dl.items.length){var it=mhGet("items",{items:[]});it.items=mhMergeArr(it.items||[],dl.items);mhSet("items",it);done("জিনিস",dl.items.length)}
if(dl.st&&typeof dl.st==="object"){var st=mhGet("study",{});["subj","log","ses","goal","exams","pre","mode","sel","rt","rd","exn","exc","gname","gdel"].forEach(function(f){if(dl.st[f]!=null)st[f]=dl.st[f]});mhSet("study",st);done("পড়াশোনা",(dl.st.exams||[]).length+(dl.st.subj||[]).length)}
var w=mhGet("wallet",{});
["fin","wal","tf","bud","goal","auto","hide","open","cats"].forEach(function(f){if(dl[f]!=null)w[f]=dl[f]});
mhSet("wallet",w);done("ওয়ালেটের হিসাব",(dl.fin||[]).length);
var kh=mhGet("khata",{});
["led","ppl","myName","invAcc"].forEach(function(f){if(dl[f]!=null)kh[f]=dl[f]});
mhSet("khata",kh);done("খাতা",(dl.led||[]).length);
var x=mhExtra();
if(dl.rf)x.ram.rf=Object.assign({},x.ram.rf,dl.rf);
if(typeof dl.rq==="number")x.ram.rq=dl.rq;
if(dl.ram)x.ram.ram=Object.assign({},x.ram.ram,dl.ram);
if(dl.loc&&dl.loc.jm)x.jamaat=Object.assign({},x.jamaat,dl.loc.jm);
if(dl.lang==="en"||dl.lang==="bn")x.lang=dl.lang;
if(dl.xt)x.night.time=dl.xt;
if(dl.dg){if(dl.dg.am)x.digest.am=dl.dg.am;if(dl.dg.pm)x.digest.pm=dl.dg.pm;x.digest.on=dl.dg.on?1:0}
mhExtraSave(x);mhApplyAccent();
/* কাজ: Life OS-এর কাজের তালিকায় মিলিয়ে আনা (একই নাম+তারিখ থাকলে বাদ) */
try{
if(Array.isArray(dl.tasks)&&dl.tasks.length&&typeof tasks!=="undefined"){
var have={};tasks.forEach(function(t){have[(t.t||"")+"|"+(t.d||"")]=1});
var added=0;
dl.tasks.forEach(function(t){if(!t||!t.title)return;var day=t.start||t.day||mhToday();if(have[t.title+"|"+day])return;
var rep={once:"once",daily:"daily",weekly:"weekly",wday:"weekly",wday2:"weekly",every:"every",monthly:"monthly",mevery:"monthly",mwday:"monthly",yearly:"yearly"}[t.type]||"once";
var nt={id:mhId("t"),t:String(t.title).slice(0,80),s:"personal",rep:rep,d:day,tm:t.time||"",nt:t.note||"",rm:t.time&&t.rm!=null?String(t.rm):"",c:mhToday(),u:Date.now()};
if(rep==="every")nt.iv=Math.max(2,+t.n||2);
if(rep==="weekly"&&Array.isArray(t.wd))nt.wd=t.wd;
if(Array.isArray(t.sub)&&t.sub.length)nt.st=t.sub.slice(0,20).map(function(s){return(s&&s.k?"1":"0")+String((s&&s.t)||s)});
tasks.push(nt);added++});
if(added){if(typeof save==="function")save();if(typeof render==="function")render();done("কাজ",added)}
}}catch(e){if(typeof logErr==="function")logErr("MyHayat কাজ আনা",e)}
return counts;
}

/* পেজ খোঁজা (Ctrl/⌘+K বা সেটিং কার্ড থেকে) */
var MH_PAGES=[["home","হোম"],["today","আজকের কাজ"],["pending","বাকি কাজ"],["namaz","নামাজ"],["zikr","জিকির ও তাসবিহ"],["roza","নফল রোজা"],["ramadan","রমজান ও কাযা রোজা"],["khatm","কুরআন খতম"],["learn","নামাজ শেখা ও জামাত"],["books","বই পড়ার তালিকা"],["study","পড়াশোনা"],["bag","সফরের ব্যাগ"],["items","জিনিসের মেয়াদ"],["meet","সাক্ষাৎ"],["pc","কম্পিউটারের কাজ"],["vault","ব্যক্তিগত তথ্যভান্ডার"],["money","হিসাব"],["wallet","ওয়ালেট"],["khata","খাতা"],["find","খুঁজুন"],["stats","পরিসংখ্যান"],["check","পরীক্ষার তালিকা"],["more","আরও ও সেটিং"]];
function mhSearchOpen(){
var old=document.getElementById("mhSearch");if(old)old.remove();
var box=mhEl("div","mh-search");box.id="mhSearch";
var card=mhEl("div","card mh-search-card");
var inp=mhInput("search","পেজের নাম লিখুন…");inp.setAttribute("aria-label","পেজ খুঁজুন");
var list=mhEl("div","mh-search-list");
function draw(){var q=inp.value.trim().toLowerCase();list.textContent="";MH_PAGES.filter(function(p){return!q||p[1].toLowerCase().indexOf(q)>=0||p[0].indexOf(q)>=0}).forEach(function(p){var b=mhBtn(p[1],"opt mh-search-item",function(){box.remove();location.hash="#"+p[0]});list.appendChild(b)});if(!list.children.length)list.appendChild(mhEmpty("কোনো পেজ মিলল না"))}
inp.oninput=draw;draw();
card.appendChild(inp);card.appendChild(list);
card.appendChild(mhBtn("বন্ধ করুন","ghost",function(){box.remove()}));
box.appendChild(card);box.onclick=function(e){if(e.target===box)box.remove()};
document.body.appendChild(box);setTimeout(function(){inp.focus()},50);
}
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){e.preventDefault();mhSearchOpen()}if(e.key==="Escape"){var b=document.getElementById("mhSearch");if(b)b.remove()}});

/* বাড়তি রিমাইন্ডার: দিনে দুইবার সারাংশ, সেহরি/ইফতার, রাতের খরচ-চেক,
   জিনিসের মেয়াদ, সাক্ষাৎ, পরীক্ষা — অ্যাপ খোলা থাকলে নোটিফিকেশন যায়।
   একই রিমাইন্ডার একদিনে একবারই (extra.fired)। */
function mhNotify(title,body,tag){
if(!tag)tag="mh-"+title+"|"+body;
var x=mhExtra(),today=mhToday();
if(x.fired[tag]===today)return false;
if(typeof Notification!=="undefined"&&Notification.permission==="granted"&&typeof showNt==="function"){
x.fired[tag]=today;var ks=Object.keys(x.fired);while(ks.length>80)delete x.fired[ks.shift()];mhExtraSave(x);
showNt(title,body,tag)}
else if(tag.indexOf("mh-test")===0&&typeof toast==="function")toast(title+" — "+body);
else return false;
return true;
}
/* নির্ভরযোগ্য কপি: আগে সরাসরি পদ্ধতি, তারপর clipboard */
function mhCopyText(txt,okMsg){
function done(){toast(okMsg||"কপি হয়েছে")}
try{
var ta=document.createElement("textarea");ta.value=txt;ta.setAttribute("readonly","");
ta.style.cssText="position:fixed;left:0;top:0;opacity:0";
document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,txt.length);
var ok=document.execCommand&&document.execCommand("copy");ta.remove();
if(ok){done();return}
}catch(e){}
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done).catch(function(){toast("কপি করা যায়নি")});
else toast("কপি করা যায়নি");
}
function mhHm(d){return("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function mhReminderTick(){
try{
var now=new Date(),hm=mhHm(now),today=mhToday(),x=mhExtra();
if(x.digest.on){
if(hm>=x.digest.am&&hm<x.digest.pm){var left=0,tot=0;if(typeof occs==="function")occs().forEach(function(k){if(k.d===today){tot++;if(!k.done)left++}});mhNotify("আজকের কাজ",tot?("আজ "+mhBn(tot)+"টি কাজ, বাকি "+mhBn(left)+"টি"):"আজ কোনো কাজ নেই","mh-dg-am|"+x.digest.am)}
if(hm>=x.digest.pm){var left2=0;if(typeof occs==="function")occs().forEach(function(k){if(k.d===today&&!k.done)left2++});if(left2)mhNotify("আজ এখনো বাকি",mhBn(left2)+"টি কাজ বাকি আছে","mh-dg-pm|"+x.digest.pm)}
}
if(x.rozaRm.on&&typeof prTimesSet==="function"&&typeof pxHijri==="function"){
var h=pxHijri(now,0),isRam=h.m===9,wd=now.getDay(),isWk=wd===1||wd===4;
if(isRam||(x.rozaRm.wk&&isWk)){
var T=prTimesSet(new Date(now.getFullYear(),now.getMonth(),now.getDate()));
if(T.sehriEnd){var sh=new Date(T.sehriEnd.getTime()-(+x.rozaRm.sh||0)*60000);if(now>=sh&&now<T.sehriEnd)mhNotify("সেহরির সময় শেষ হতে চলেছে","সেহরি শেষ "+(typeof prFmt==="function"?prFmt(T.sehriEnd):mhHm(T.sehriEnd)),"mh-sehri|"+x.rozaRm.sh)}
if(x.rozaRm.ift&&T.iftar&&now>=T.iftar&&now.getTime()-T.iftar.getTime()<3600000)mhNotify("ইফতারের সময় হয়েছে","আলহামদুলিল্লাহ","mh-iftar");
}
if(x.rozaRm.ni&&hm>=x.rozaRm.ni){var tm=pxHijri(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),0);if(tm.m===9)mhNotify("কাল রোজা","নিয়ত ও সেহরির কথা মনে রাখুন","mh-roza-night|"+x.rozaRm.ni)}
}
if(x.night.on&&hm>=x.night.time&&x.night.last!==today+"|"+x.night.time){x.night.last=today+"|"+x.night.time;mhExtraSave(x);mhNotify("খরচের হিসাব","আজ কোনো খরচের হিসাব আছে? হিসাব পাতায় যোগ করে নিন","mh-night|"+x.night.time)}
var items=(mhGet("items",{items:[]}).items||[]);
items.forEach(function(it){if(!it.end)return;var d=mhDaysBetween(today,it.end);if(d===7||d===1||d===0)mhNotify("জিনিসের মেয়াদ",it.name+" — "+(d===0?"আজই মেয়াদ শেষ":mhBn(d)+" দিন বাকি"),"mh-item-"+it.id+"-"+it.end+"-"+d)});
var meets=(mhGet("meet",{meets:[]}).meets||[]);
meets.forEach(function(m){if(m.fin||m.date!==today||!m.time)return;var p=m.time.split(":"),at=new Date(now.getFullYear(),now.getMonth(),now.getDate(),+p[0],+p[1]);var diff=at-now;if(diff>0&&diff<=3600000)mhNotify("সাক্ষাৎ আসছে",(m.name||"সাক্ষাৎ")+" "+m.time+"-এ"+(m.place?" · "+m.place:""),"mh-meet-"+m.id+"|"+m.date+"|"+m.time)});
var exams=((mhGet("study",{}).exams)||[]);
exams.forEach(function(ex){if(ex.d===today&&!ex.done)mhNotify("আজ পরীক্ষা",ex.n+(ex.t?" · "+ex.t:"")+(ex.r?" · রুম "+ex.r:""),"mh-exam-"+ex.id+"|"+ex.d+"|"+(ex.t||""))});
}catch(e){if(typeof logErr==="function")logErr("বাড়তি রিমাইন্ডার",e)}
}

/* সব রিমাইন্ডারের সার্ভার-সময়সূচি: অ্যাপ বন্ধ থাকলেও আসার জন্য prayer-push-এর একই পথে যায় */
function mhPushEvents(){
var out=[],x=mhExtra(),now=new Date();
function at(day,hm){var p=String(hm||"").split(":");return new Date(day.getFullYear(),day.getMonth(),day.getDate(),+p[0]||0,+p[1]||0).getTime()}
for(var o=0;o<=2;o++){
var day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+o),ds=(typeof ymd==="function"?ymd(day):day.toISOString().slice(0,10));
if(x.digest.on){
out.push({id:"mh-dg-am",at:at(day,x.digest.am),until:at(day,x.digest.am)+3600000,title:"আজকের কাজ",body:"আজকের কাজগুলো দেখে নিন",tag:"mh-dg-am|"+ds+"|"+x.digest.am});
out.push({id:"mh-dg-pm",at:at(day,x.digest.pm),until:at(day,x.digest.pm)+3600000,title:"আজ এখনো বাকি",body:"বাকি কাজগুলো দেখে নিন",tag:"mh-dg-pm|"+ds+"|"+x.digest.pm})}
if(x.night.on)out.push({id:"mh-night",at:at(day,x.night.time),until:at(day,x.night.time)+3600000,title:"খরচের হিসাব",body:"আজ কোনো খরচের হিসাব আছে? হিসাব পাতায় যোগ করে নিন",tag:"mh-night|"+ds+"|"+x.night.time});
if(x.rozaRm.on&&typeof prTimesSet==="function"&&typeof pxHijri==="function"){
var h=pxHijri(day,0),wd=day.getDay();
if(h.m===9||(x.rozaRm.wk&&(wd===1||wd===4))){
var T=prTimesSet(day);
if(T.sehriEnd)out.push({id:"mh-sehri",at:T.sehriEnd.getTime()-(+x.rozaRm.sh||0)*60000,until:T.sehriEnd.getTime(),title:"সেহরির সময় শেষ হতে চলেছে",body:"সেহরি শেষ "+(typeof prFmt==="function"?prFmt(T.sehriEnd):mhHm(T.sehriEnd)),tag:"mh-sehri|"+ds+"|"+x.rozaRm.sh});
if(x.rozaRm.ift&&T.iftar)out.push({id:"mh-iftar",at:T.iftar.getTime(),until:T.iftar.getTime()+3600000,title:"ইফতারের সময় হয়েছে",body:"আলহামদুলিল্লাহ",tag:"mh-iftar|"+ds})}
var tm=pxHijri(new Date(day.getFullYear(),day.getMonth(),day.getDate()+1),0);
if(tm.m===9&&x.rozaRm.ni)out.push({id:"mh-roza-night",at:at(day,x.rozaRm.ni),until:at(day,x.rozaRm.ni)+3600000,title:"কাল রোজা",body:"নিয়ত ও সেহরির কথা মনে রাখুন",tag:"mh-roza-night|"+ds+"|"+x.rozaRm.ni})}
if(typeof occs==="function")occs().forEach(function(k){
if(k.d!==ds||k.done||!k.tm||!k.src||k.src.rm==null||k.src.rm==="")return;
var ev=at(day,k.tm);
out.push({id:"task-"+(k.src.id||k.t),at:ev-(+k.src.rm)*60000,until:ev+1800000,title:k.t,body:+k.src.rm?mhBn(+k.src.rm)+" মিনিট পরে":"এখন",tag:"rm-"+(k.src.id||k.t)+"-"+ds+"|"+k.tm+"|"+k.src.rm})});
(mhGet("meet",{meets:[]}).meets||[]).forEach(function(m){
if(m.fin||m.date!==ds||!m.time)return;var t=at(day,m.time);
out.push({id:"mh-meet-"+m.id,at:t-3600000,until:t,title:"সাক্ষাৎ আসছে",body:(m.name||"সাক্ষাৎ")+" "+m.time+"-এ"+(m.place?" · "+m.place:""),tag:"mh-meet-"+m.id+"|"+ds+"|"+m.time})});
((mhGet("study",{}).exams)||[]).forEach(function(ex){
if(ex.d!==ds||ex.done)return;var t=ex.t?at(day,ex.t):at(day,"07:00");
out.push({id:"mh-exam-"+ex.id,at:t-3600000,until:t+3600000,title:"আজ পরীক্ষা",body:ex.n+(ex.t?" · "+ex.t:"")+(ex.r?" · রুম "+ex.r:""),tag:"mh-exam-"+ex.id+"|"+ds+"|"+(ex.t||"")})});
}
(mhGet("items",{items:[]}).items||[]).forEach(function(it){
if(!it.end)return;var d=mhDaysBetween(mhToday(),it.end);
if(d===7||d===1||d===0){var t=at(now,"09:00");
out.push({id:"mh-item-"+it.id,at:t,until:t+86400000,title:"জিনিসের মেয়াদ",body:it.name+" — "+(d===0?"আজই মেয়াদ শেষ":mhBn(d)+" দিন বাকি"),tag:"mh-item-"+it.id+"-"+it.end+"-"+d})}});
return out.filter(function(e){return e.until>Date.now()-60000});
}
mhApplyAccent();
setInterval(mhReminderTick,30000);
setTimeout(mhReminderTick,4000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)mhReminderTick()});

/* MyHayat ডাটার সিঙ্ক: পুরো বস্তু এক ঘর হিসেবে, নতুন বদল জেতে (daysync cfg পথ) */
function mhSyncRedraw(){try{var th=JSON.parse(localStorage.getItem("amarKajTheme")||"{}");
if(th.t&&(th.t==="auto"||th.t==="light"||th.t==="dark")&&typeof cur!=="undefined"&&cur!==th.t){cur=th.t;if(typeof paint==="function")paint()}}catch(e){}
var h=(location.hash||"#home").slice(1);
var map={vault:"mhVaultOpen",meet:"mhMeetOpen",pc:"mhPcOpen",items:"mhItemsOpen",study:"mhStudyOpen",wallet:"mhWalletOpen",khata:"mhKhataOpen",ramadan:"mhRamOpen",learn:"mhLearnOpen",more:"mhMoreOpen"};
var f=map[h];if(f&&typeof window[f]==="function")window[f]();
if(h==="home"&&typeof homeDraw==="function")homeDraw();
try{var mu=JSON.parse(localStorage.getItem("amarKajHisabUrl")||"{}");
if(mu.u&&typeof HS!=="undefined"&&mu.u!==HS.u){HS.u=mu.u;HS.at=0;if(typeof hsSave==="function")hsSave();
if(h==="money"&&typeof hisabOpen==="function")hisabOpen()}}catch(e){}}
if(typeof dsReg==="function"){
[["mhv","তথ্যভান্ডার","amarKajVault"],["mhm","সাক্ষাৎ","amarKajMeet"],["mhi","জিনিসের মেয়াদ","amarKajItems"],
["mhs","পড়াশোনা","amarKajStudy"],["mhw","ওয়ালেট","amarKajWallet"],["mhk","খাতা","amarKajKhata"],
["mhx","MyHayat সেটিং","amarKajExtra"],["mhh","হিসাবের শিট ঠিকানা","amarKajHisabUrl"],
["mhb","সফরের ব্যাগ","amarKajBag"],["mhbk","বইয়ের তালিকা","amarKajBooks"],
["mhhm","হোমের পছন্দ","amarKajHome"],["mhpr","নামাজের রিমাইন্ডার","amarKajPrayerRm"],
["mhrs","রোজা রাখিনি","amarKajRozaSkip"],["mhth","থিম","amarKajTheme"]].forEach(function(r){
dsReg({id:r[0],name:r[1],ls:r[2]+"Days",redraw:mhSyncRedraw,
cfg:{ls:r[2],def:{},clean:function(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}},merge:mhSyncMerge}})})}
function mhSyncMerge(loc,rem){loc=loc&&typeof loc==="object"?loc:{};rem=rem&&typeof rem==="object"?rem:{};
var out={},k;for(k in loc)out[k]=loc[k];for(k in rem)out[k]=rem[k];
Object.keys(out).forEach(function(key){var a=loc[key],b=rem[key];
if(Array.isArray(a)&&Array.isArray(b)){var seen={},merged=[];
b.concat(a).forEach(function(x){var id=x&&typeof x==="object"?(x.id!=null?"i"+x.id:(x.name?"n"+x.name:JSON.stringify(x))):JSON.stringify(x);
if(!seen[id]){seen[id]=1;merged.push(x)}});out[key]=merged}});
return out}
