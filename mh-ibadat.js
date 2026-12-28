/* আমার কাজ · mh-ibadat.js — রমজান ও কাযা রোজা, নামাজ শেখা, বাড়তি নফল, জামাতের সময়
   (MyHayat roza/namaz থেকে; নামাজের সময় ও হিজরি Life OS-এর নিজের ইঞ্জিন থেকে) */
function mhRamOpen(){mhRamDraw()}
function mhRamDraw(){
var R=document.getElementById("ramadanRoot");if(!R)return;R.textContent="";
var x=mhExtra(),today=mhToday(),now=new Date();
var h=typeof pxHijri==="function"?pxHijri(now,0):{y:0,m:0,d:0,txt:""};
var isRam=h.m===9;
var hero=mhCard(isRam?"রমজান চলছে — "+mhBn(h.d)+" রমজান":null,h.txt||"");hero.classList.add("mh-hero");
if(typeof prTimesSet==="function"){
var T=prTimesSet(new Date(now.getFullYear(),now.getMonth(),now.getDate()));
if(T.sehriEnd)hero.appendChild(mhRow("সেহরি শেষ",typeof prFmt==="function"?prFmt(T.sehriEnd):mhHm(T.sehriEnd)));
if(T.iftar)hero.appendChild(mhRow("ইফতার",typeof prFmt==="function"?prFmt(T.iftar):mhHm(T.iftar)));
}
var rfOn=!!x.ram.rf[today];
var row=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";cb.checked=rfOn;
cb.onchange=function(){if(cb.checked)x.ram.rf[today]=1;else delete x.ram.rf[today];mhExtraSave(x);mhRamDraw()};
row.appendChild(cb);row.appendChild(mhEl("span",null,isRam?"আজকের ফরজ রোজা রেখেছি":"আজ রোজা রেখেছি (রমজানের বাইরে)"));hero.appendChild(row);
if(isRam){
x.ram.ram[h.y]=x.ram.ram[h.y]||{f:{},t:{}};
var tr=mhEl("label","mh-check");var tcb=document.createElement("input");tcb.type="checkbox";tcb.checked=!!x.ram.ram[h.y].t[h.d];
tcb.onchange=function(){if(tcb.checked)x.ram.ram[h.y].t[h.d]=1;else delete x.ram.ram[h.y].t[h.d];mhExtraSave(x);mhRamDraw()};
tr.appendChild(tcb);tr.appendChild(mhEl("span",null,"আজ তারাবিহ পড়েছি"));hero.appendChild(tr);
var dots=mhEl("div","mh-dots");
for(var d=1;d<=30;d++){var dot=mhEl("span","mh-dot"+(x.ram.rf[Object.keys(x.ram.rf).find(function(k){return typeof pxHijri==="function"&&pxHijri(mhParseDay(k),0).y===h.y&&pxHijri(mhParseDay(k),0).m===9&&pxHijri(mhParseDay(k),0).d===d})||""]?" on":""),mhBn(d));dots.appendChild(dot)}
hero.appendChild(dots);
}
R.appendChild(hero);
var qaza=mhCard("রমজানের কাযা রোজা","বাকি "+mhBn(x.ram.rq||0)+"টি");
var qacts=mhEl("div","acts");
qacts.appendChild(mhBtn("− কমান","ghost",function(){x.ram.rq=Math.max(0,(x.ram.rq||0)-1);mhExtraSave(x);mhRamDraw()}));
qacts.appendChild(mhBtn("+ বাড়ান","primary",function(){x.ram.rq=(x.ram.rq||0)+1;mhExtraSave(x);mhRamDraw()}));
qaza.appendChild(qacts);R.appendChild(qaza);
var stats=mhCard("আমার পরিসংখ্যান");
var nafl={};try{nafl=JSON.parse(localStorage.getItem("amarKajRoza")||"{}")}catch(e){}
var naflTotal=Object.keys(nafl).length,ramTotal=Object.keys(x.ram.rf).length;
stats.appendChild(mhRow("মোট নফল রোজা",mhBn(naflTotal)+"টি"));
stats.appendChild(mhRow("মোট রমজানের রোজা",mhBn(ramTotal)+"টি"));
stats.appendChild(mhRow("কাযা বাকি",mhBn(x.ram.rq||0)+"টি"));
stats.appendChild(mhBtn("শেয়ার কার্ড বানান","ghost",function(){mhRozaShare(naflTotal,ramTotal,x.ram.rq||0)}));
R.appendChild(stats);
var up=mhCard("সামনের রোজার দিন");
var found=[];
if(typeof pxHijri==="function"){
for(var i=1;i<=400&&found.length<8;i++){
var day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),hh=pxHijri(day,0),label="";
if(hh.m===9&&hh.d===1)label="রমজান শুরু";
else if(hh.m===1&&hh.d===10)label="আশুরা";
else if(hh.m===12&&hh.d===9)label="আরাফার দিন";
else if(hh.m===10&&hh.d===2)label="শাওয়ালের ছয় রোজা শুরু";
else if(hh.d===13&&hh.m!==9)label="আইয়ামে বীজ (১৩–১৫)";
if(label)found.push([label,day,i]);
}}
if(!found.length)up.appendChild(mhEmpty("সামনে কিছু পাওয়া যায়নি"));
found.forEach(function(f){up.appendChild(mhRow(f[0],mhBn(f[2])+" দিন পর",mhDateBn(ymd(f[1]))))});
R.appendChild(up);
var dua=mhCard("দোয়া ও নিয়ত");
[["রোজার নিয়ত","نَوَيْتُ أَنْ أَصُومَ غَدًا مِنْ شَهْرِ رَمَضَانَ","আমি আগামীকাল রমজান মাসের রোজা রাখার নিয়ত করলাম। (নিয়ত মনে মনে করলেই হয়)"],
["ইফতারের দোয়া","اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ","হে আল্লাহ, আপনার জন্যই রোজা রেখেছি, আপনার রিজিক দিয়েই ইফতার করছি। (আবু দাউদ)"],
["লাইলাতুল কদরের দোয়া","اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي","হে আল্লাহ, আপনি ক্ষমাশীল, ক্ষমা পছন্দ করেন, আমাকে ক্ষমা করুন। (তিরমিজি)"]].forEach(function(d){
var det=mhEl("details","hp mh-det");det.appendChild(mhEl("summary",null,d[0]));
var ar=mhEl("p","mh-ar",d[1]);ar.lang="ar";ar.dir="rtl";det.appendChild(ar);
det.appendChild(mhEl("p","mh-note",d[2]));dua.appendChild(det)});
R.appendChild(dua);
}
function mhRozaShare(nafl,ram,qaza){
try{
var cv=document.createElement("canvas");cv.width=1080;cv.height=1350;
var x=cv.getContext("2d");
var g=x.createLinearGradient(0,0,0,1350);g.addColorStop(0,"#1e1b4b");g.addColorStop(1,"#6b4fd8");
x.fillStyle=g;x.fillRect(0,0,1080,1350);
x.fillStyle="#fbbf24";x.beginPath();x.arc(840,220,90,0,7);x.fill();
x.fillStyle="#1e1b4b";x.beginPath();x.arc(880,195,80,0,7);x.fill();
x.fillStyle="#ffffff";x.font="bold 72px sans-serif";x.fillText("আমার রোজা",80,300);
x.font="44px sans-serif";
x.fillText("নফল রোজা: "+mhBn(nafl)+"টি",80,520);
x.fillText("রমজানের রোজা: "+mhBn(ram)+"টি",80,640);
x.fillText("কাযা বাকি: "+mhBn(qaza)+"টি",80,760);
x.font="36px sans-serif";x.fillText(mhDateBn(mhToday()),80,980);
cv.toBlob(function(blob){if(!blob){toast("কার্ড বানানো যায়নি");return}
var file=new File([blob],"roza.png",{type:"image/png"});
if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file],title:"আমার রোজা"}).catch(function(){});
else{var u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="roza.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},1000);toast("কার্ড নামানো হয়েছে")}},"image/png");
}catch(e){toast("কার্ড বানানো যায়নি")}
}

/* নামাজ শেখা ও বাড়তি নফল */
var MH_LEARN=[
["তাহাজ্জুদ","রাতের শেষ তৃতীয়াংশে পড়া নফল নামাজ। কমপক্ষে ২ রাকাত, যত ইচ্ছা পড়া যায়। রাসূলুল্লাহ ﷺ নিয়মিত পড়তেন এবং এর ফজিলত অনেক। (বুখারি, মুসলিম)"],
["ইশরাক","সূর্যোদয়ের প্রায় ১৫–২০ মিনিট পর থেকে পড়া যায়, ২ বা ৪ রাকাত। ফজর জামাতে পড়ে সূর্যোদয় পর্যন্ত বসে জিকির করে ইশরাক পড়লে পূর্ণ হজ-উমরার সওয়াবের কথা এসেছে। (তিরমিজি)"],
["চাশত (দুহা)","সূর্য ওঠার পর থেকে দ্বিপ্রহরের আগ পর্যন্ত, ২–১২ রাকাত। প্রতিদিনের সদকার বদলে দুই রাকাত চাশতই যথেষ্ট বলা হয়েছে। (মুসলিম)"],
["আওয়াবিন","মাগরিবের পর থেকে এশা পর্যন্ত নফল নামাজ, সাধারণত ৬ রাকাত পড়া হয়।"],
["সালাতুত তাসবিহ","৪ রাকাত নামাজে মোট ৩০০ বার তাসবিহ পড়া হয়। পদ্ধতি নির্ভরযোগ্য বই থেকে শিখে নেওয়া ভালো। (আবু দাউদ, তিরমিজি)"],
["ইস্তিখারা","কোনো সিদ্ধান্তে আল্লাহর কাছে কল্যাণ চাওয়া। ২ রাকাত নামাজের পর নির্দিষ্ট দোয়া পড়া হয়। (বুখারি)"],
["হাজাতের নামাজ","প্রয়োজনের সময় ২ রাকাত পড়ে আল্লাহর কাছে দোয়া করা।"],
["তওবার নামাজ","গুনাহ হয়ে গেলে ওজু করে ২ রাকাত পড়ে ক্ষমা চাওয়া। (আবু দাউদ)"],
["শুকরানার নামাজ","নিয়ামত পেলে কৃতজ্ঞতায় ২ রাকাত পড়া।"],
["তাহিয়াতুল ওজু ও মসজিদ","ওজুর পর ২ রাকাত, মসজিদে ঢুকে বসার আগে ২ রাকাত। (বুখারি, মুসলিম)"],
["নিষিদ্ধ সময়","সূর্যোদয়ের সময়, দ্বিপ্রহরে সূর্য ঠিক মাথার ওপরে থাকলে এবং সূর্যাস্তের সময় নফল নামাজ পড়া নিষেধ। (মুসলিম) নামাজ পাতায় এই সময়গুলো সবসময় দেখানো হয়।"],
["জুমা","শুক্রবার যোহরের বদলে জুমার নামাজ। গোসল, আগে যাওয়া, সূরা কাহফ পড়া ও বেশি দরুদ পাঠ সুন্নাত। (বুখারি, মুসলিম)"]
];
var MH_EXTRA_NAFL=[["wudu","তাহিয়াতুল ওজু"],["masjid","তাহিয়াতুল মসজিদ"],["tasbih","সালাতুত তাসবিহ"],["istikhara","ইস্তিখারা"],["hajat","হাজাত"],["tawba","তওবা"],["shukr","শুকরানা"],["dukhul","দুখুলুল মানজিল"],["khuruj","খুরুজুল মানজিল"],["zawal","যাওয়ালের নফল"]];
function mhLearnOpen(){mhLearnDraw()}
function mhLearnDraw(rootId){
var R=document.getElementById(rootId||"learnRoot");if(!R)return;R.textContent="";
var x=mhExtra(),today=mhToday();
x.naflX[today]=x.naflX[today]||{};
var c=mhCard("আজকের বাড়তি নফল","পড়লে টিক দিন। এগুলো ফরজের হিসাবে গণনা হয় না।");
MH_EXTRA_NAFL.forEach(function(n){
var row=mhEl("label","mh-check");var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!x.naflX[today][n[0]];
cb.onchange=function(){if(cb.checked)x.naflX[today][n[0]]=1;else delete x.naflX[today][n[0]];mhExtraSave(x)};
row.appendChild(cb);row.appendChild(mhEl("span",null,n[1]));c.appendChild(row)});
R.appendChild(c);
var q=mhCard("কাযা নামাজের হিসাব (হাতে গণনা)","বাকি থাকলে +, আদায় করলে − চাপুন।");
x.qazaManual=x.qazaManual||[0,0,0,0,0,0];
["ফজর","যোহর","আসর","মাগরিব","এশা","বিতর"].forEach(function(name,i){
var row=mhRow(name,mhBn(x.qazaManual[i]||0)+"টি");
row.appendChild(mhBtn("−","rs",function(){x.qazaManual[i]=Math.max(0,(x.qazaManual[i]||0)-1);mhExtraSave(x);mhLearnDraw()}));
row.appendChild(mhBtn("+","rs",function(){x.qazaManual[i]=(x.qazaManual[i]||0)+1;mhExtraSave(x);mhLearnDraw()}));
q.appendChild(row)});
q.appendChild(mhBtn("সবগুলোতে +১","ghost",function(){x.qazaManual=x.qazaManual.map(function(v){return(v||0)+1});mhExtraSave(x);mhLearnDraw()}));
R.appendChild(q);
var j=mhCard("আজান ও জামাতের সময়","নিজের মসজিদের আজান ও জামাতের সময় বসান, নামাজের পেজে দেখা যাবে।");
x.azan=x.azan||{};x.jamaat=x.jamaat||{};
var waqts=[["fajr","ফজর"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"],["jumma","জুমা"]];
var azIn={},jmIn={};
waqts.forEach(function(wq){
var ai=mhInput("time","",x.azan[wq[0]]||"");azIn[wq[0]]=ai;
var ji=mhInput("time","",x.jamaat[wq[0]]||"");jmIn[wq[0]]=ji;
j.appendChild(mhEl("div","gh",wq[1]));
j.appendChild(mhField("আজান",ai));j.appendChild(mhField("জামাত",ji))});
var rmSel=mhSelect([[0,"নোটিফিকেশন নয়"],[5,"৫ মিনিট আগে"],[10,"১০ মিনিট আগে"],[15,"১৫ মিনিট আগে"],[20,"২০ মিনিট আগে"],[30,"৩০ মিনিট আগে"]],x.jamaatRm==null?10:x.jamaatRm);
j.appendChild(mhField("জামাত শুরুর কত আগে নোটিফিকেশন",rmSel));
j.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
waqts.forEach(function(wq){
if(azIn[wq[0]].value)x.azan[wq[0]]=azIn[wq[0]].value;else delete x.azan[wq[0]];
if(jmIn[wq[0]].value)x.jamaat[wq[0]]=jmIn[wq[0]].value;else delete x.jamaat[wq[0]]});
x.jamaatRm=+rmSel.value;
mhExtraSave(x);toast("আজান ও জামাতের সময় সংরক্ষণ হয়েছে");mhLearnDraw(document.getElementById("learnRoot2")?"learnRoot2":undefined)}));
R.appendChild(j);
mhHead(R,"নামাজ শেখা");
MH_LEARN.forEach(function(item){
var det=mhEl("details","hp mh-det card mh-card");det.appendChild(mhEl("summary",null,item[0]));
det.appendChild(mhEl("p","mh-note",item[1]));R.appendChild(det)});
}

/* জামাতের আগে নোটিফিকেশন (অ্যাপ খোলা থাকলে) */
setInterval(function(){try{
if(typeof mhExtra!=="function"||typeof showNt!=="function")return;
if(!("Notification" in window)||Notification.permission!=="granted")return;
var x=mhExtra(),rm=x.jamaatRm==null?10:+x.jamaatRm;if(!rm||!x.jamaat)return;
var now=new Date(),td=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
var names={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা",jumma:"জুমা"};
Object.keys(x.jamaat).forEach(function(k){
var p=String(x.jamaat[k]).split(":");if(p.length<2)return;
var jt=new Date(now.getFullYear(),now.getMonth(),now.getDate(),+p[0],+p[1]);
var diff=(jt-now)/60000;
var key="jm-"+td+"-"+k;
if(diff<=rm&&diff>rm-1.2&&!(x.fired&&x.fired[key])){
x.fired=x.fired||{};x.fired[key]=1;mhExtraSave(x);
showNt((names[k]||k)+" জামাত "+rm+" মিনিটে","জামাত শুরু "+x.jamaat[k],key)}});
}catch(e){}},30000);

/* ওয়াক্ত শেষের ৩০ ও ১৫ মিনিট আগে মনে করিয়ে দেওয়া (টিক না থাকলে) */
var MH_WAQT_UPDESH=[
"নামাজ মুমিনের মিরাজ, দেরি না করে পড়ে নিন।",
"আল্লাহর ডাকে সাড়া দিন, নামাজই জান্নাতের চাবি।",
"কাজ ফুরাবে না, কিন্তু ওয়াক্ত ফুরিয়ে যাবে, এখনই পড়ুন।",
"নামাজ ছাড়া ঈমানের স্বাদ পাওয়া যায় না।",
"একটু থামুন, আল্লাহর সামনে দাঁড়ান, মন শান্ত হবে ইন-শা-আল্লাহ।",
"যে নামাজকে হেফাজত করে, আল্লাহ তাকে হেফাজত করেন।"];
setInterval(function(){try{
if(typeof prNowSet!=="function"||typeof showNt!=="function"||typeof trDone!=="function")return;
if(!("Notification" in window)||Notification.permission!=="granted")return;
var now=new Date(),N=prNowSet(now);
if(!N||!N.cur||N.toEnd==null)return;
var mins=N.toEnd/60000;
var td=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
if(trDone(td,N.cur.key))return;
[30,15].forEach(function(m){
if(mins<=m&&mins>m-1.2){
var key="wq-"+td+"-"+N.cur.key+"-"+m;
var x=mhExtra();x.fired=x.fired||{};
if(x.fired[key])return;
x.fired[key]=1;mhExtraSave(x);
var up=MH_WAQT_UPDESH[Math.floor(Math.random()*MH_WAQT_UPDESH.length)];
showNt(N.cur.name+" নামাজের আর "+m+" মিনিট বাকি","না পড়ে থাকলে দ্রুত পড়ে নিন। "+up,key)}});
}catch(e){}},30000);
