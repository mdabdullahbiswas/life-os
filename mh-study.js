/* আমার কাজ · mh-study.js — পড়াশোনা (MyHayat study থেকে)
   ফোকাস টাইমার, দৈনিক লক্ষ্য, বিষয়, পরীক্ষা, দৈনিক রুটিন, সাপ্তাহিক হিসাব।
   বই পড়া Life OS-এর #books পাতাতেই আছে, এখান থেকে লিংক।
   ডাটা: amarKajStudy — MyHayat-এর st-এর একই ঘর (rt = রুটিন)। */
var mhStudyTimer=null,mhExamEdit=null,mhRoutineEdit=null;
function mhStudyData(){
var o=mhGet("study",{});
if(!Array.isArray(o.subj))o.subj=[];
if(!o.log)o.log={};if(!o.ses)o.ses={};if(!Array.isArray(o.exams))o.exams=[];
if(!Array.isArray(o.rt))o.rt=[];if(!o.rd)o.rd={};
if(!o.hons3){o.hons3=1;var hs=[[232201,"মধ্যবর্তী সামষ্টিক অর্থনীতি"],[232203,"অর্থনীতির জন্য পরিসংখ্যান"],[232205,"বাংলাদেশের অর্থনীতি অধ্যয়ন"],[232207,"উন্নয়ন অর্থনীতি"],[232209,"আন্তর্জাতিক অর্থনীতি-১"],[232211,"সরকারি অর্থব্যবস্থা"],[232213,"নগর অর্থনীতি"],[232215,"কৃষি ও গ্রামীণ অর্থনীতি"]],hc=["#6b4fd8","#ec4899","#3b82f6","#22a55b","#0f9f7a","#e5484d","#f08a24","#a8741a"];
hs.forEach(function(h,i){if(!o.subj.some(function(x){return x.code===h[0]||x.name===h[1]}))o.subj.push({id:h[0],code:h[0],name:h[1],c:hc[i]})});
try{mhSet("study",o)}catch(e){}}
if(!(+o.goal>0))o.goal=120;if(!o.pre||!(+o.pre.f>0)||!(+o.pre.b>0))o.pre={f:25,b:5};o.pre={f:+o.pre.f,b:+o.pre.b};if(!o.mode)o.mode="f";
return o;
}
function mhStudySave(o){return mhSet("study",o)}
function mhStudySubjects(o){
var list=[];
if(!o.gdel)list.push({id:0,name:o.gname||"সাধারণ",c:"#6b4fd8"});
o.subj.forEach(function(s){list.push(s)});
return list;
}
function mhStudyDay(o,day){var t=0,d=o.log[day]||{};Object.keys(d).forEach(function(k){t+=+d[k]||0});return t}
function mhStudyCredit(o,day,subj,mins){
o.log[day]=o.log[day]||{};o.log[day][subj]=(+o.log[day][subj]||0)+mins;
if(o.log[day][subj]<=0)delete o.log[day][subj];
}
function mhStudyStreak(o){
var n=0,day=mhToday();
if(!mhStudyDay(o,day))day=mhAddDays(day,-1);
while(mhStudyDay(o,day)>0){n++;day=mhAddDays(day,-1);if(n>400)break}
return n;
}
function mhFmtMin(m){m=Math.max(0,Math.round(+m||0));if(m<60)return mhBn(m)+" মিনিট";return mhBn(Math.floor(m/60))+" ঘণ্টা"+(m%60?" "+mhBn(m%60)+" মিনিট":"")}
function mhStudyOpen(){mhStudyDraw()}
var mhStudyTab="study";
function mhStudyDraw(){
var R=document.getElementById("studyRoot");if(!R)return;R.textContent="";
R.appendChild(mhSeg([["study","পড়াশোনা"],["books","বইয়ের তালিকা"]],mhStudyTab,function(v){mhStudyTab=v;mhStudyDraw()}));
if(mhStudyTab==="books"){var bk=mhEl("div");bk.id="bkRoot";R.appendChild(bk);if(typeof kbOpen==="function")kbOpen();return}
var o=mhStudyData(),today=mhToday(),todayMin=mhStudyDay(o,today);
var week=0;for(var i=0;i<7;i++)week+=mhStudyDay(o,mhAddDays(today,-i));
var nextExam=o.exams.filter(function(e){return!e.done&&e.d>=today}).sort(function(a,b){return a.d<b.d?-1:1})[0];
var hero=mhCard("আজকের পড়া "+mhFmtMin(todayMin),
"লক্ষ্য "+mhFmtMin(o.goal)+" · "+mhBn(Math.min(999,Math.round(todayMin/o.goal*100)))+"% · টানা "+mhBn(mhStudyStreak(o))+" দিন · সপ্তাহে "+mhFmtMin(week)+(nextExam?" · পরের পরীক্ষা "+nextExam.n+" ("+mhDateBn(nextExam.d)+")":""));
var bar=mhEl("div","bar");var bi=document.createElement("i");bi.style.width=Math.min(100,todayMin/o.goal*100)+"%";bar.appendChild(bi);hero.appendChild(bar);
var gacts=mhEl("div","acts");
gacts.appendChild(mhBtn("লক্ষ্য −১৫","ghost",function(){o.goal=Math.max(15,o.goal-15);mhStudySave(o);mhStudyDraw()}));
gacts.appendChild(mhBtn("লক্ষ্য +১৫","ghost",function(){o.goal=Math.min(720,o.goal+15);mhStudySave(o);mhStudyDraw()}));
var bk=mhEl("a","rs mh-link","বই পড়ার তালিকা");bk.href="#books";gacts.appendChild(bk);
hero.appendChild(gacts);hero.classList.add("mh-hero");R.appendChild(hero);
R.appendChild(mhFocusCard(o));
R.appendChild(mhRoutineCard(o));
R.appendChild(mhManualCard(o));
R.appendChild(mhSubjectsCard(o));
R.appendChild(mhExamsCard(o));
R.appendChild(mhWeekCard(o));
}
/* ফোকাস টাইমার */
function mhFocusCard(o){
var c=mhCard("ফোকাস টাইমার",o.mode==="f"?"এখন ফোকাসের সময়":"এখন বিরতির সময়");
var presets=mhSeg([["25/5","২৫/৫"],["50/10","৫০/১০"],["90/15","৯০/১৫"]],o.pre.f+"/"+o.pre.b,function(v){var p=v.split("/");o.pre={f:+p[0],b:+p[1]};mhStudySave(o);mhStudyDraw()});
c.appendChild(presets);
var subs=mhStudySubjects(o);
var sel=mhSelect(subs.map(function(s){return[s.id,s.name]}),o.sel==null?subs[0].id:o.sel);
sel.onchange=function(){o.sel=+sel.value;if(o.run)o.run.subj=o.sel;mhStudySave(o)};
c.appendChild(mhField("বিষয়",sel));
var big=mhEl("div","mh-timer","--:--");c.appendChild(big);
var acts=mhEl("div","acts");
function totalMins(){return o.mode==="f"?o.pre.f:o.pre.b}
function paint(){
var left;
if(o.run&&o.run.endAt)left=Math.max(0,Math.round((o.run.endAt-Date.now())/1000));
else if(o.run&&o.run.left!=null)left=o.run.left;
else left=(+totalMins()||0)*60;if(!(left>=0))left=0;
big.textContent=mhBn(String(Math.floor(left/60)).padStart(2,"0"))+":"+mhBn(String(left%60).padStart(2,"0"));
return left;
}
function stopTick(){if(mhStudyTimer){clearInterval(mhStudyTimer);mhStudyTimer=null}}
function finish(early){
stopTick();
var run=o.run||{},mins=run.mins||totalMins();
if(early&&run.endAt)mins=Math.max(0,Math.round(mins-(run.endAt-Date.now())/60000));
else if(early&&run.left!=null)mins=Math.max(0,Math.round(mins-run.left/60));
var wasFocus=o.mode==="f";
delete o.run;
if(wasFocus&&mins>0){mhStudyCredit(o,mhToday(),run.subj==null?(o.sel||0):run.subj,mins);o.ses[mhToday()]=(o.ses[mhToday()]||0)+1}
o.mode=wasFocus?"b":"f";mhStudySave(o);
try{var AC=window.AudioContext||window.webkitAudioContext;if(AC){var ac=new AC(),osc=ac.createOscillator(),g=ac.createGain();osc.frequency.value=880;g.gain.value=0.08;osc.connect(g);g.connect(ac.destination);osc.start();osc.stop(ac.currentTime+0.4)}}catch(e){}
mhNotify(wasFocus?"ফোকাস শেষ":"বিরতি শেষ",wasFocus?mhFmtMin(mins)+" পড়া যোগ হয়েছে":"আবার ফোকাস শুরু করুন","mh-focus-"+Date.now());
toast(wasFocus?"ফোকাস শেষ, "+mhFmtMin(mins)+" যোগ হয়েছে":"বিরতি শেষ");
mhStudyDraw();
}
function tick(){if(paint()<=0)finish(false)}
if(o.run&&o.run.endAt){paint();stopTick();mhStudyTimer=setInterval(tick,1000);
acts.appendChild(mhBtn("থামান","ghost",function(){o.run.left=Math.max(0,Math.round((o.run.endAt-Date.now())/1000));delete o.run.endAt;mhStudySave(o);stopTick();mhStudyDraw()}));
acts.appendChild(mhBtn("এখনই শেষ","primary",function(){finish(true)}));
}else if(o.run&&o.run.left!=null){paint();
acts.appendChild(mhBtn("আবার চালু","primary",function(){o.run.endAt=Date.now()+o.run.left*1000;delete o.run.left;mhStudySave(o);mhStudyDraw()}));
acts.appendChild(mhBtn("এখনই শেষ","ghost",function(){finish(true)}));
acts.appendChild(mhBtn("বাদ দিন","del",function(){delete o.run;mhStudySave(o);mhStudyDraw()}));
}else{paint();
acts.appendChild(mhBtn(o.mode==="f"?"ফোকাস শুরু":"বিরতি শুরু","primary",function(){
o.run={endAt:Date.now()+totalMins()*60000,mins:totalMins(),subj:o.sel==null?subs[0].id:o.sel};
mhStudySave(o);mhStudyDraw()}));
acts.appendChild(mhBtn(o.mode==="f"?"বিরতিতে যান":"ফোকাসে যান","ghost",function(){o.mode=o.mode==="f"?"b":"f";mhStudySave(o);mhStudyDraw()}));
}
c.appendChild(acts);
c.appendChild(mhEl("small",null,"আজ "+mhBn(o.ses[mhToday()]||0)+"টি ফোকাস শেষ হয়েছে। টাইমার চললে পেজ বদলালেও সময় মনে থাকে।"));
return c;
}
/* দৈনিক রুটিন */
function mhRoutineCard(o){
var today=mhToday(),wd=new Date().getDay();
var due=o.rt.filter(function(r){return(r.wd||[]).indexOf(wd)>=0});
var done=due.filter(function(r){return o.rd[today]&&o.rd[today][r.id]}).length;
var c=mhCard("দৈনিক রুটিন",due.length?"আজ "+mhBn(done)+"/"+mhBn(due.length)+" সম্পন্ন":"আজ রুটিনে কিছু নেই");
due.forEach(function(r){
var row=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";
cb.checked=!!(o.rd[today]&&o.rd[today][r.id]);
cb.onchange=function(){
o.rd[today]=o.rd[today]||{};
if(cb.checked){o.rd[today][r.id]={s:r.s,m:r.m};mhStudyCredit(o,today,r.s,r.m)}
else{var prev=o.rd[today][r.id];if(prev)mhStudyCredit(o,today,prev.s,-prev.m);delete o.rd[today][r.id]}
mhStudySave(o);mhStudyDraw()};
row.appendChild(cb);row.appendChild(mhEl("span",cb.checked?"mh-done":null,r.n+" · "+mhFmtMin(r.m)+(r.t?" · "+r.t:"")));
c.appendChild(row)});
o.rt.forEach(function(r){
var row=mhRow(r.n,null,(r.wd||[]).map(function(d){return["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"][d]}).join(", ")+" · "+mhFmtMin(r.m));
row.appendChild(mhBtn("মুছুন","rs",function(){if(!confirm("রুটিন মুছে ফেলবেন?"))return;o.rt=o.rt.filter(function(x){return x.id!==r.id});mhStudySave(o);mhStudyDraw()}));
c.appendChild(row)});
var name=mhInput("text","রুটিনের নাম"),mins=mhInput("number","মিনিট");mins.inputMode="numeric";
var subs=mhStudySubjects(o),sel=mhSelect(subs.map(function(s){return[s.id,s.name]}),subs[0].id);
var time=mhInput("time","");
var days=mhEl("div","chips"),chosen={};
["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"].forEach(function(d,i){
var b=mhBtn(d,"",function(){chosen[i]=!chosen[i];b.setAttribute("aria-pressed",String(!!chosen[i]))});days.appendChild(b)});
c.appendChild(mhField("নতুন রুটিন",name));c.appendChild(mhField("বিষয়",sel));c.appendChild(mhField("মিনিট",mins));c.appendChild(mhField("সময় (ঐচ্ছিক)",time));c.appendChild(days);
c.appendChild(mhBtn("রুটিন যোগ করুন","primary",function(){
if(!name.value.trim()){toast("রুটিনের নাম লিখুন");return}
var wdList=Object.keys(chosen).filter(function(k){return chosen[k]}).map(Number);
if(!wdList.length){toast("কোন কোন বার বাছুন");return}
o.rt.push({id:mhId("rt"),n:name.value.trim(),s:+sel.value,m:Math.max(1,Math.min(600,Math.round(mhNum(mins.value))||30)),t:time.value,wd:wdList});
mhStudySave(o);mhStudyDraw()}));
return c;
}
function mhManualCard(o){
var c=mhCard("হাতে পড়া যোগ করুন","টাইমার ছাড়া পড়লে এখানে বসান।");
var subs=mhStudySubjects(o),sel=mhSelect(subs.map(function(s){return[s.id,s.name]}),subs[0].id);
var mins=mhInput("number","মিনিট");mins.inputMode="numeric";
c.appendChild(mhField("বিষয়",sel));c.appendChild(mhField("মিনিট",mins));
c.appendChild(mhBtn("যোগ করুন","primary",function(){
var m=Math.round(mhNum(mins.value));if(m<1||m>600){toast("১ থেকে ৬০০ মিনিট বসান");return}
mhStudyCredit(o,mhToday(),+sel.value,m);mhStudySave(o);toast(mhFmtMin(m)+" যোগ হয়েছে");mhStudyDraw()}));
return c;
}
function mhSubjectsCard(o){
var c=mhCard("বিষয়সমূহ",mhBn(mhStudySubjects(o).length)+"টি বিষয়");
var today=mhToday();
mhStudySubjects(o).forEach(function(s){
var wk=0;for(var i=0;i<7;i++)wk+=(o.log[mhAddDays(today,-i)]||{})[s.id]||0;
var row=mhRow(s.name,mhFmtMin(wk),"আজ "+mhFmtMin((o.log[today]||{})[s.id]||0)+" · সপ্তাহে");
if(s.id!==0)row.appendChild(mhBtn("মুছুন","rs",function(){
if(!confirm(s.name+" মুছে ফেলবেন? আগের পড়া সাধারণ বিষয়ে যাবে।"))return;
Object.keys(o.log).forEach(function(d){if(o.log[d][s.id]){o.log[d][0]=(o.log[d][0]||0)+o.log[d][s.id];delete o.log[d][s.id]}});
o.subj=o.subj.filter(function(x){return x.id!==s.id});mhStudySave(o);mhStudyDraw()}));
c.appendChild(row)});
var name=mhInput("text","বিষয়ের নাম");
c.appendChild(mhField("নতুন বিষয়",name));
c.appendChild(mhBtn("বিষয় যোগ করুন","primary",function(){
if(!name.value.trim()){toast("বিষয়ের নাম লিখুন");return}
var cols=["#6b4fd8","#ec4899","#3b82f6","#22a55b","#0f9f7a","#e5484d","#f08a24","#a8741a"];
o.subj.push({id:Date.now(),name:name.value.trim(),c:cols[o.subj.length%cols.length]});
mhStudySave(o);mhStudyDraw()}));
return c;
}
function mhExamsCard(o){
var today=mhToday();
var up=o.exams.filter(function(e){return!e.done&&e.d>=today}).sort(function(a,b){return a.d<b.d?-1:1});
var c=mhCard("পরীক্ষা",up.length?mhBn(up.length)+"টি বাকি":"সামনে পরীক্ষা নেই");
var prev=null;
up.forEach(function(e){
if(prev){var gap=mhDaysBetween(prev,e.d)-1;if(gap>0)c.appendChild(mhEl("small","mh-gap","মাঝে "+mhBn(gap)+" দিন ছুটি"))}
prev=e.d;
var left=mhDaysBetween(today,e.d);
var row=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!e.done;
cb.onchange=function(){e.done=cb.checked?1:0;mhStudySave(o);mhStudyDraw()};
row.appendChild(cb);
row.appendChild(mhEl("span",null,e.n+" · "+mhDateBn(e.d)+(e.t?" · "+e.t:"")+(e.r?" · রুম "+e.r:"")+" · "+(left===0?"আজই":mhBn(left)+" দিন বাকি")));
c.appendChild(row);
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("এডিট","ghost",function(){mhExamEdit=e;mhStudyDraw()}));
acts.appendChild(mhBtn("মুছুন","del",function(){o.exams=o.exams.filter(function(x){return x.id!==e.id});mhStudySave(o);mhStudyDraw()}));
c.appendChild(acts)});
var e=mhExamEdit||{};
var name=mhInput("text","যেমন: অর্থনীতি",e.n||""),date=mhInput("date","",e.d||today),time=mhInput("time","",e.t||""),room=mhInput("text","যেমন: ২০৩ বা ক-১২",e.r||"");
c.appendChild(mhField(mhExamEdit?"পরীক্ষা বদলান":"নতুন পরীক্ষা",name));
c.appendChild(mhField("তারিখ",date));c.appendChild(mhField("সময়",time));c.appendChild(mhField("রুম নং (ঐচ্ছিক)",room));
var acts=mhEl("div","acts");
if(mhExamEdit)acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhExamEdit=null;mhStudyDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
if(!name.value.trim()||!date.value){toast("পরীক্ষার নাম ও তারিখ লিখুন");return}
if(mhExamEdit){e.n=name.value.trim();e.d=date.value;e.t=time.value;e.r=room.value.trim();mhExamEdit=null}
else o.exams.push({id:mhId("ex"),n:name.value.trim(),d:date.value,t:time.value,r:room.value.trim(),done:0});
mhStudySave(o);mhStudyDraw()}));
c.appendChild(acts);return c;
}
function mhWeekCard(o){
var today=mhToday(),days=[],total=0,mx=1;
for(var i=6;i>=0;i--){var d=mhAddDays(today,-i),m=mhStudyDay(o,d);days.push([d,m]);total+=m;if(m>mx)mx=m}
var c=mhCard("সাপ্তাহিক পড়া","মোট "+mhFmtMin(total)+" · গড়ে দিনে "+mhFmtMin(total/7));
days.forEach(function(x){
var label=mhParseDay(x[0]).toLocaleDateString("bn-BD",{weekday:"short"});
var r=mhEl("div","mrow");r.appendChild(mhEl("span",null,label));
var tr=mhEl("div","tr"),fi=document.createElement("i");fi.style.width=Math.max(x[1]?3:0,Math.round(x[1]/mx*100))+"%";
if(x[1]>=o.goal)fi.style.background="var(--s-money)";
tr.appendChild(fi);r.appendChild(tr);r.appendChild(mhEl("span",null,mhFmtMin(x[1])));c.appendChild(r)});
return c;
}
