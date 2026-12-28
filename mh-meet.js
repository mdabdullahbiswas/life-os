/* আমার কাজ · mh-meet.js — সাক্ষাৎ ও কম্পিউটারের কাজ (MyHayat tasks থেকে)
   ডাটা: amarKajMeet {people:[{id,name,note}], meets:[{id,pid,name,date,time,place,
   say/do/take:[{t,k}],fin,res}], pc:[{id,t,m,u,k}]} — MyHayat-এর একই গঠন। */
var mhMeetEdit=null,mhPcEdit=null;
function mhMeetData(){var o=mhGet("meet",{people:[],meets:[],pc:[]});["people","meets","pc"].forEach(function(k){if(!Array.isArray(o[k]))o[k]=[]});return o}
function mhMeetSave(o){return mhSet("meet",o)}
function mhMeetName(data,m){if(m.name)return m.name;var p=data.people.find(function(x){return x.id===m.pid});return p?p.name:"নামহীন"}
function mhMeetPrep(m){var all=[].concat(m.say||[],m.do||[],m.take||[]);return{done:all.filter(function(x){return x.k}).length,total:all.length}}
function mhMeetOpen(){mhMeetDraw()}
function mhMeetDraw(){
var R=document.getElementById("meetRoot");if(!R)return;R.textContent="";
var data=mhMeetData(),today=mhToday();
var upcoming=data.meets.filter(function(m){return!m.fin&&m.date>=today}).sort(function(a,b){return(a.date+(a.time||""))<(b.date+(b.time||""))?-1:1});
if(upcoming.length){var n=upcoming[0],pr=mhMeetPrep(n);
var hero=mhCard("পরের সাক্ষাৎ — "+mhMeetName(data,n),mhDateBn(n.date)+(n.time?" · "+n.time:"")+(n.place?" · "+n.place:"")+(pr.total?" · প্রস্তুতি "+mhBn(pr.done)+"/"+mhBn(pr.total):""));
if(n.date===today)hero.appendChild(mhEl("small",null,"আজই সাক্ষাৎ"));
R.appendChild(hero)}
var top=mhCard(null,"কার সাথে, কখন, কোথায় — প্রস্তুতিসহ।");top.classList.add("mh-hero");
top.appendChild(mhBtn("＋ নতুন সাক্ষাৎ","primary",function(){mhMeetEdit={date:today};mhMeetDraw()}));
R.appendChild(top);
if(mhMeetEdit!==null)R.appendChild(mhMeetForm(data));
mhHead(R,"সব সাক্ষাৎ "+mhBn(data.meets.length)+"টি");
if(!data.meets.length)R.appendChild(mhEmpty("কোনো সাক্ষাৎ নেই"));
data.meets.slice().sort(function(a,b){return(a.date||"")<(b.date||"")?1:-1}).forEach(function(m){R.appendChild(mhMeetCard(data,m))});
mhHead(R,"পরিচিত মানুষ "+mhBn(data.people.length)+" জন");
if(!data.people.length)R.appendChild(mhEmpty("কেউ নেই — সাক্ষাৎ যোগ করলেই মানুষ যোগ হবে"));
data.people.slice().sort(function(a,b){return String(a.name).localeCompare(String(b.name),"bn")}).forEach(function(p){
var mine=data.meets.filter(function(m){return m.pid===p.id||m.name===p.name});
var last=mine.map(function(m){return m.date}).sort().pop();
var c=mhCard(p.name,mhBn(mine.length)+"টি সাক্ষাৎ"+(last?" · শেষ "+mhDateBn(last):"")+(p.note?" · "+p.note:""));
c.appendChild(mhBtn("＋ সাক্ষাৎ","rs",function(){mhMeetEdit={name:p.name,date:today};mhMeetDraw();window.scrollTo(0,0)}));
R.appendChild(c)});
}
function mhPrepParse(txt,old){
var oldMap={};(old||[]).forEach(function(x){oldMap[x.t]=x.k});
return String(txt||"").split("\n").map(function(s){return s.trim()}).filter(Boolean).map(function(t){return{t:t,k:!!oldMap[t]}});
}
function mhMeetForm(data){
var m=mhMeetEdit||{},isNew=!m.id;
var c=mhCard(isNew?"নতুন সাক্ষাৎ":"সাক্ষাৎ বদলান");
var name=mhInput("text","কার সাথে দেখা",mhMeetName(data,m)==="নামহীন"?"":mhMeetName(data,m));
var dl=document.createElement("datalist");dl.id="mhMeetNames";
data.people.forEach(function(p){var o=document.createElement("option");o.value=p.name;dl.appendChild(o)});
name.setAttribute("list","mhMeetNames");c.appendChild(mhField("নাম",name));c.appendChild(dl);
var recent=data.people.slice(-6).reverse();
if(recent.length){var chips=mhEl("div","chips");recent.forEach(function(p){var b=mhBtn(p.name,"",function(){name.value=p.name});chips.appendChild(b)});c.appendChild(chips)}
var date=mhInput("date","",m.date||mhToday()),time=mhInput("time","",m.time||""),place=mhInput("text","কোথায়",m.place||"");
c.appendChild(mhField("তারিখ",date));c.appendChild(mhField("সময়",time));c.appendChild(mhField("জায়গা",place));
var quick=mhEl("div","chips");
[["আজ",0],["আগামীকাল",1],["৭ দিন পর",7]].forEach(function(q){quick.appendChild(mhBtn(q[0],"",function(){date.value=mhAddDays(mhToday(),q[1])}))});
c.appendChild(quick);
function prepField(label,key){var t=mhArea("প্রতি লাইনে একটা করে",(m[key]||[]).map(function(x){return x.t}).join("\n"),3);c.appendChild(mhField(label,t));return t}
var say=prepField("যা বলব","say"),doF=prepField("যা করব","do"),take=prepField("যা নিব / দেব","take");
var note=mhArea("এই মানুষ সম্পর্কে মনে রাখার কথা",(data.people.find(function(p){return p.id===m.pid||p.name===name.value})||{}).note||"",2);
c.appendChild(mhField("মানুষের নোট",note));
var res=mhArea("সাক্ষাতের ফলাফল",m.res||"",2);if(!isNew)c.appendChild(mhField("ফলাফল",res));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhMeetEdit=null;mhMeetDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
var nm=name.value.trim();if(!nm){toast("নাম লিখুন");return}
var person=data.people.find(function(p){return p.name===nm});
if(!person){person={id:mhId("mp"),name:nm};data.people.push(person)}
if(note.value.trim())person.note=note.value.trim();
/* আগের সাক্ষাতের বাকি প্রস্তুতি টেনে আনা */
var carry=[];
if(isNew){var prev=data.meets.filter(function(x){return x.pid===person.id}).sort(function(a,b){return(a.date||"")<(b.date||"")?1:-1})[0];
if(prev)["say","do","take"].forEach(function(k){(prev[k]||[]).forEach(function(x){if(!x.k)carry.push(x.t)})})}
var out=isNew?{id:mhId("mt")}:Object.assign({},m);
out.pid=person.id;out.name=nm;out.date=date.value||mhToday();out.time=time.value;out.place=place.value.trim();
out.say=mhPrepParse(say.value,m.say);out.do=mhPrepParse(doF.value,m.do);out.take=mhPrepParse(take.value,m.take);
if(carry.length&&confirm("আগের সাক্ষাতের বাকি "+mhBn(carry.length)+"টি প্রস্তুতি যোগ করব?"))carry.forEach(function(t){if(!out.say.some(function(x){return x.t===t}))out.say.push({t:t,k:false})});
out.res=res.value.trim();out.u=Date.now();
if(isNew)data.meets.push(out);else{var i=data.meets.findIndex(function(x){return x.id===m.id});if(i>=0)data.meets[i]=out}
if(mhMeetSave(data)){mhMeetEdit=null;toast("সংরক্ষণ হয়েছে");mhMeetDraw()}
}));
c.appendChild(acts);return c;
}
function mhMeetCard(data,m){
var pr=mhMeetPrep(m);
var c=mhCard(mhMeetName(data,m)+(m.fin?" ✓":""),mhDateBn(m.date)+(m.time?" · "+m.time:"")+(m.place?" · "+m.place:"")+(pr.total?" · প্রস্তুতি "+mhBn(pr.done)+"/"+mhBn(pr.total):""));
[["say","যা বলব"],["do","যা করব"],["take","যা নিব / দেব"]].forEach(function(g){
if(!(m[g[0]]||[]).length)return;
c.appendChild(mhEl("div","gh",g[1]));
m[g[0]].forEach(function(x){var r=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!x.k;
cb.onchange=function(){x.k=cb.checked;m.u=Date.now();mhMeetSave(data);mhMeetDraw()};
r.appendChild(cb);r.appendChild(mhEl("span",x.k?"mh-done":null,x.t));c.appendChild(r)});
});
if(m.res)c.appendChild(mhEl("p","mh-note","ফলাফল: "+m.res));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn(m.fin?"আবার খুলুন":"শেষ হয়েছে","rs",function(){m.fin=m.fin?0:1;m.u=Date.now();mhMeetSave(data);mhMeetDraw()}));
acts.appendChild(mhBtn("এডিট","ghost",function(){mhMeetEdit=m;mhMeetDraw();window.scrollTo(0,0)}));
acts.appendChild(mhBtn("মুছুন","del",function(){if(!confirm("এই সাক্ষাৎ মুছে ফেলবেন?"))return;data.meets=data.meets.filter(function(x){return x.id!==m.id});mhMeetSave(data);mhMeetDraw()}));
c.appendChild(acts);return c;
}

/* কম্পিউটারের কাজ */
function mhPcOpen(){mhPcDraw()}
function mhPcDraw(){
var R=document.getElementById("pcRoot");if(!R)return;R.textContent="";
var data=mhMeetData(),open=data.pc.filter(function(x){return!x.k});
var mins=open.reduce(function(s,x){return s+(+x.m||0)},0);
var hero=mhCard("কম্পিউটারে আজ "+mhBn(open.length)+"টি কাজ বাকি",open.length?("মোট প্রায় "+mhBn(mins)+" মিনিট · জরুরি "+mhBn(open.filter(function(x){return x.u}).length)+"টি"):"কিছু বাকি নেই");
hero.appendChild(mhBtn("＋ নতুন কাজ","primary",function(){mhPcEdit={};mhPcDraw()}));
R.appendChild(hero);
if(mhPcEdit!==null){
var e=mhPcEdit,isNew=!e.id,c=mhCard(isNew?"নতুন কাজ":"কাজ বদলান");
var t=mhInput("text","কী করবেন?",e.t||""),min=mhInput("number","কত মিনিট",e.m||"");min.min="0";min.max="999";min.inputMode="numeric";
var urg=e.u?1:0;
c.appendChild(mhField("কাজ",t));c.appendChild(mhField("মিনিট (ঐচ্ছিক)",min));
c.appendChild(mhSeg([[0,"সাধারণ"],[1,"জরুরি"]],urg,function(v){urg=+v}));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhPcEdit=null;mhPcDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
if(!t.value.trim()){toast("কাজের নাম লিখুন");return}
var out=isNew?{id:mhId("pc"),k:0}:Object.assign({},e);
out.t=t.value.trim();out.m=Math.max(0,Math.min(999,Math.round(mhNum(min.value))));out.u=urg;out.up=Date.now();
if(isNew)data.pc.push(out);else{var i=data.pc.findIndex(function(x){return x.id===e.id});if(i>=0)data.pc[i]=out}
if(mhMeetSave(data)){mhPcEdit=null;mhPcDraw()}
}));
c.appendChild(acts);R.appendChild(c);
}
if(!open.length)R.appendChild(mhEmpty("কম্পিউটারের কোনো কাজ বাকি নেই"));
open.sort(function(a,b){return(b.u||0)-(a.u||0)}).forEach(function(x){
var c=mhCard((x.u?"জরুরি · ":"")+x.t,x.m?mhBn(x.m)+" মিনিট":"");
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("শেষ ✓","rs",function(){x.k=1;mhMeetSave(data);toast("শেষ হয়েছে");mhPcDraw()}));
acts.appendChild(mhBtn("এডিট","ghost",function(){mhPcEdit=x;mhPcDraw()}));
acts.appendChild(mhBtn("মুছুন","del",function(){data.pc=data.pc.filter(function(y){return y.id!==x.id});mhMeetSave(data);mhPcDraw()}));
c.appendChild(acts);R.appendChild(c)});
var done=data.pc.filter(function(x){return x.k});
if(done.length){var c2=mhCard("সম্পন্ন "+mhBn(done.length)+"টি");c2.appendChild(mhBtn("সম্পন্ন মুছুন","ghost",function(){data.pc=data.pc.filter(function(x){return!x.k});mhMeetSave(data);mhPcDraw()}));R.appendChild(c2)}
}
