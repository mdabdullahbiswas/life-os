/* আমার কাজ · checklist.js (ধাপ ৫৩) — পরীক্ষার তালিকা (#check পাতা) এবং "আরও" পাতার ত্রুটি কার্ড
   টিক এই ডিভাইসেই (localStorage) থাকে। প্রতিটি ঘরে চাপলে: খালি → ঠিক আছে → সমস্যা আছে → খালি */
var CKK="amar-kaj-chk",CKF="all";
/* d: p = ফোন, c = কম্পিউটার, b = দুটোতেই · [আইডি, ডিভাইস, কী করবেন, কী হওয়া উচিত] */
var CKL=[
["শুরু ও ইনস্টল",[
["i1","p","আইফোনে Safari-তে খুলে Share → Add to Home Screen চাপুন।","হোম স্ক্রিনে আইকন আসবে, সেখান থেকে খুললে ঠিকানা-বার ছাড়া অ্যাপের মতো খুলবে।"],
["i2","p","অ্যান্ড্রয়েডে Chrome-এর মেনু থেকে Install app বা Add to Home screen বেছে নিন।","হোম স্ক্রিনে আইকন আসবে, অ্যাপের মতো খুলবে।"],
["i3","c","Chrome বা Edge-এ ঠিকানা-বারের ডানে ইনস্টল আইকন (বা মেনুর Install) চাপুন।","আলাদা জানালায় অ্যাপ হিসেবে খুলবে।"],
["i4","b","অ্যাপ হিসেবে খুলে \"আরও\" পাতার \"হোম স্ক্রিনে যোগ করুন\" কার্ড দেখুন।","\"এটি এখন অ্যাপ হিসেবে চালু আছে\" লেখা থাকবে।"]
]],
["কাজ",[
["t1","b","+ চেপে একবারের কাজ যোগ করুন (নাম, সেক্টর, আজকের দিন)।","\"আজ\" পাতায় কাজটি সেক্টরের রঙে আসবে।"],
["t2","b","ডানের বৃত্তে টিক দিন, আবার টিক তুলুন।","টিক দিলে ঝাপসা ও দাগ-কাটা হবে, তুললে আগের মতো।"],
["t3","b","কাজে চেপে নাম বদলে সেভ করুন।","নতুন নাম দেখাবে।"],
["t4","b","প্রতিদিন, সাপ্তাহিক (দুটি বার বেছে), মাসিক ও বিশেষ দিনের কাজ একটা করে যোগ করুন।","প্রতিটি ঠিক দিনে \"আজ\" বা \"সামনে\" পাতায় আসবে।"],
["t5","b","একবারের একটি কাজ মুছুন।","নিচে \"ফিরিয়ে নিন\" বোতাম আসবে, চাপলে কাজ ফেরত আসবে।"],
["t6","b","প্রতিদিনের কাজে \"মুছে ফেলুন\" চাপুন।","চারটি বিকল্প আসবে: শুধু আজকেরটা বাদ, আর কখনো নয়, আপাতত থাক, নতুন নিয়মে চালাব।"],
["t7","b","\"পরে বদলাব, আপাতত থাক\" বেছে \"আরও\" পাতার \"স্থগিত কাজ\" দেখুন, আবার চালু করুন।","কাজটি স্থগিত তালিকায় থাকবে, চালু করলে ফিরবে।"],
["t8","b","নোট ও দুটি উপকাজ দিয়ে কাজ সেভ করুন, আবার খুলুন, একটি উপকাজে টিক দিন।","নোট ও উপকাজ থাকবে, টিক মনে থাকবে।"],
["t9","b","পুরোনো তারিখে একটি কাজ যোগ করুন।","\"বাকি\" পাতায় নীরবে জমা থাকবে, নিচের মেনুর \"বাকি\"-তে সংখ্যা দেখাবে।"]
]],
["সেক্টর, খোঁজা, ক্যালেন্ডার, পরিসংখ্যান",[
["s1","b","\"আরও\" পাতায় একটি সেক্টরে চেপে নাম ও রঙ বদলান।","কাজের তালিকা ও ফর্মে নতুন নাম-রঙ দেখাবে।"],
["s2","b","নতুন সেক্টর যোগ করুন, তাতে একটি কাজ রেখে সেক্টরটি মুছুন।","কাজগুলো কোথায় যাবে তা ঠিক করতে বলবে, কাজ হারাবে না।"],
["s3","b","\"আরও → খুঁজুন\"-এ নামের একটু অংশ লিখুন, তারপর সেক্টর ও পুনরাবৃত্তি দিয়ে ছাঁকুন।","শুধু মিলে যাওয়া কাজ দেখাবে, গোনা ঠিক থাকবে।"],
["s4","b","\"সামনে\" পাতায় ক্যালেন্ডারের কোনো দিনে চাপুন।","সেই দিনের কাজ খুলবে, কাজ থাকা দিনে রঙিন বিন্দু থাকবে।"],
["s5","b","\"আরও → পরিসংখ্যান ও ইতিহাস\" খুলুন।","সেক্টর অনুযায়ী সম্পন্ন কাজ, টানা দিন ও সপ্তাহের সারসংক্ষেপ দেখাবে।"]
]],
["ইন্টারনেট ছাড়া",[
["n1","p","একবার নেট-সহ খুলে রাখার পর Airplane mode চালু করে অ্যাপ খুলুন।","অ্যাপ খুলবে, কাজ দেখাবে।"],
["n2","p","নেট বন্ধ রেখে একটি কাজ যোগ করে \"আরও\" পাতার সিঙ্ক কার্ড দেখুন (লগইন করা থাকলে)।","\"ইন্টারনেট নেই\" ও অপেক্ষায় থাকা পরিবর্তনের সংখ্যা দেখাবে।"],
["n3","p","নেট ফিরিয়ে কয়েক সেকেন্ড অপেক্ষা করুন।","\"অপেক্ষায় কোনো পরিবর্তন নেই\" বা শেষ সিঙ্কের সময় দেখাবে।"],
["n4","c","F12 → Network → Offline চালু করে পাতা রিলোড করুন।","পাতা খুলবে, কাজ দেখাবে।"]
]],
["অ্যাকাউন্ট ও দুই ডিভাইস",[
["a1","b","ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।","অ্যাকাউন্ট কার্ডে আপনার ইমেইল দেখাবে।"],
["a2","b","একটিতে কাজ যোগ করুন, অন্যটিতে অ্যাপ খুলে রাখুন।","অন্যটিতে কাজটি সঙ্গে সঙ্গে (বড়জোর ১ মিনিটে) আসবে।"],
["a3","b","দুই ডিভাইসেই নেট বন্ধ করে একটিতে কাজের নাম, অন্যটিতে সময় বদলান। তারপর দুটোতেই নেট চালু করুন।","দুই ডিভাইসেই নতুন নাম আর নতুন সময় দুটোই থাকবে।"],
["a4","b","ইমেইল লিখে \"পাসওয়ার্ড ভুলে গেছেন?\" চাপুন, ইমেইলের লিংক একই ব্রাউজারে খুলুন।","নতুন পাসওয়ার্ডের ঘর আসবে, বদলানোর পর নতুন পাসওয়ার্ডে ঢোকা যাবে।"],
["a5","b","লগআউট চাপুন।","ফোনের কাজ রাখবেন না মুছবেন, তা জিজ্ঞাসা করবে।"],
["a6","b","(দ্বিতীয় ইমেইল থাকলে) কাজ মুছে লগআউট করে অন্য ইমেইলে ঢুকুন।","আগের অ্যাকাউন্টের কাজ নতুন অ্যাকাউন্টে আসবে না।"],
["a7","b","\"সব ডিভাইসে লগআউট\" চাপুন (নেট লাগবে)।","অন্য ডিভাইসেও লগআউট হয়ে যাবে।"]
]],
["ব্যাকআপ",[
["b1","b","\"ফাইল নামান\" চাপুন।","ব্যাকআপ ফাইল নামবে, \"শেষ ব্যাকআপ\"-এ আজকের তারিখ দেখাবে।"],
["b2","b","একটি কাজ মুছে \"ফাইল থেকে ফেরান\" দিয়ে ফাইলটি বেছে \"মিলিয়ে নিন\" চাপুন।","মোছা কাজ ফিরবে, বাকি কাজ অক্ষত থাকবে।"],
["b3","b","\"সব বদলে দিন\" চাপুন, তারপর টোস্টের \"ফিরিয়ে নিন\" চাপুন।","আগের অবস্থায় ফিরে আসবে।"],
["b4","p","\"শেয়ার করে সেভ করুন\" বোতাম থাকলে চেপে Files-এ সেভ করুন।","ফাইলটি ফোনে সেভ হবে।"]
]],
["নোটিফিকেশন",[
["o1","p","(আইফোনে আগে হোম স্ক্রিনের অ্যাপ থেকে) \"আরও → নোটিফিকেশন\"-এ চালু করে অনুমতি দিন।","\"অনুমতি দেওয়া আছে\" দেখাবে।"],
["o2","b","সারসংক্ষেপের সময় এখনকার ঘণ্টায় বদলান (কাজ থাকা অবস্থায়)।","আজকের সারসংক্ষেপ আসবে, শব্দ ছাড়া।"],
["o3","p","একটি কাজে ৫–১০ মিনিট পরের সময় ও \"ঠিক সময়ে\" রিমাইন্ডার দিন, অ্যাপ খোলা রেখে অপেক্ষা করুন।","সময়ে নরম নোটিফিকেশন আসবে, শব্দ ছাড়া।"],
["o4","p","রিমাইন্ডারসহ কাজটি নেটে সার্ভারে পৌঁছানোর পর অ্যাপটি পুরো বন্ধ করুন (সোয়াইপ করে)। সময় পর্যন্ত অপেক্ষা করুন।","সার্ভার থেকে নোটিফিকেশন আসবে (ডিভাইস সার্ভারে নিবন্ধিত থাকলে)।"],
["o5","p","আরেকটি রিমাইন্ডার দিয়ে সময়ের আগেই কাজটি টিক দিন বা মুছুন।","ওই রিমাইন্ডার আর আসবে না।"],
["o6","c","কম্পিউটারে নোটিফিকেশনের অনুমতি দিয়ে একই পরীক্ষা করুন।","ব্রাউজার খোলা থাকলে আসবে।"]
]],
["হোম ও + মেনু",[
["m1","b","সাইট খুলুন (ঠিকানায় # ছাড়া)।","\"হোম\" পাতা আগে আসবে, নিচের মেনুতে \"হোম\" চালু দেখাবে।"],
["m2","b","হোমে আজকের কাজের কার্ডে চাপুন।","\"আজ\" পাতায় যাবে, মোট, সম্পন্ন ও বাকির সংখ্যা মিলবে।"],
["m3","b","লগইন করা ও শিট যুক্ত অবস্থায় হোমের \"এখন টাকা আছে\" কার্ড দেখুন।","হিসাব পাতার \"হাতে আছে\"-র সাথে একই টাকা ও শেষ হালনাগাদের সময় দেখাবে।"],
["m4","b","কার্ডের চোখের বোতাম চাপুন, তারপর \"কী কী দেখাবেন\" থেকে তিন মাত্রা বেছে দেখুন।","টাকা ও সাম্প্রতিক এন্ট্রির অঙ্ক ঢাকা পড়বে, মাত্রা অনুযায়ী জমা-খরচ ও পাওনা-দেনা আসবে, রিলোডের পরও মনে থাকবে।"],
["m5","b","\"হোম সাজান\" থেকে একটি কার্ড বন্ধ করে রিলোড করুন।","কার্ডটি আর দেখাবে না, বন্ধ টাকার কার্ড শিট থেকে কিছু আনবে না।"],
["m6","b","হোম, আজ, আরও, হিসাব, প্রতিটি পাতা থেকে মাঝের + চাপুন।","\"নতুন কাজ\", \"খরচ / জমা\", \"দেনা-পাওনা\" মেনু আসবে, \"থাক\" চাপলে বন্ধ হবে।"],
["m7","b","+ থেকে একটি খরচ সংরক্ষণ করুন (হিসাব পাতায় না গিয়ে)।","ফর্ম খুলবে, সংরক্ষণের পর হোমের টাকা ও সাম্প্রতিক এন্ট্রি নিজে বদলাবে।"],
["m8","b","+ থেকে ধার দিলাম, আদায়, ধার নিলাম, পরিশোধ, চারটি লেনদেন পরীক্ষা করুন।","প্রতিটি সংরক্ষণ হবে, হিসাবে পাওনা-দেনা মিলবে।"],
["m9","b","লগআউট অবস্থায় হোম খুলে + থেকে খরচ বা দেনা-পাওনা চাপুন।","হোমে লগইনের নির্দেশ দেখাবে, + থেকে ফর্ম না খুলে \"আগে লগইন করুন\" বলবে।"],
["m10","p","নেট বন্ধ রেখে হোম খুলুন, একটি খরচ যোগ করুন।","ফোনের কপি থেকে টাকা দেখাবে (অফলাইন কপি লেখা থাকবে), নতুন এন্ট্রি \"শিটে যায়নি এখনও\" দেখাবে আর টাকায় ধরা পড়বে। নেট ফিরলে শিটে যাবে।"],
]],
["হিসাব",[
["h1","b","\"আরও → হিসাব\"-এ নতুন খরচ যোগ করুন।","তালিকায় দেখাবে, মোট বদলাবে।"],
["h2","b","একটি জমা ও একটি \"দান\" এন্ট্রি যোগ করুন।","জমা আলাদা হিসাবে ধরবে, দানে শিটে * যাবে।"],
["h3","b","দেনা-পাওনায় একটি নতুন লেনদেন যোগ করুন।","নামের হিসাবে যোগ হবে।"],
["h4","b","একটি এন্ট্রিতে চেপে \"বাতিল করুন\" দিন।","সারি মুছবে না, শিটে \"বাতিল\" লেখা থাকবে, মোট থেকে বাদ যাবে।"],
["h5","b","একটি এন্ট্রিতে \"ভুল শোধরান\" দিন।","পুরোনোটি বাতিল হবে, নতুন ফর্ম খুলবে।"],
["h6","b","হিসাবে খুঁজুন, ক্যাটাগরির চার্ট দেখুন, \"CSV ফাইল নামান\" চাপুন।","ফল মিলবে, CSV ফাইল নামবে।"]
]],
["সংস্করণ, থিম ও চেহারা",[
["v1","b","পুরোনো সংস্করণ খোলা রেখে নতুন সংস্করণ ছাড়ুন (sw.js-এর V বাড়িয়ে)।","\"নতুন সংস্করণ এসেছে\" ব্যানার আসবে, চাপলে নতুন কোড চলবে।"],
["v2","b","থিমে \"গাঢ়\" ও \"হালকা\" বেছে সব পাতা ঘুরে দেখুন।","সব লেখা পড়া যায়।"],
["v3","b","অ্যানিমেশন \"কম\" বেছে দেখুন।","নড়াচড়া কমবে, সব কাজ চলবে।"]
]],
["কম্পিউটারে বিশেষ",[
["c1","c","জানালা ছোট করে ফোনের মাপে (প্রায় ৩৬০ পিক্সেল) আনুন।","নিচের মেনু ও ফর্ম কাটা পড়ে না।"],
["c2","c","কীবোর্ডে Tab চেপে এগোন।","বোতাম ও লিংকে ঘেরা রেখা দেখা যায়।"],
["c3","c","ব্রাউজারের Back চাপুন।","আগের পাতায় ফিরবে।"],
["c4","c","F12 → Console খুলে রেখে এই পুরো তালিকা চালান।","লাল ত্রুটি আসে না। এলে নিচের \"পরীক্ষা ও ত্রুটি\" থেকে রিপোর্ট কপি করুন।"]
]],
["ত্রুটি ধরা",[
["e1","b","\"আরও → পরীক্ষা ও ত্রুটি\"-তে \"নকল ত্রুটি ঘটান\" চাপুন।","ত্রুটির সংখ্যা বাড়বে, তালিকায় \"পরীক্ষামূলক\" লেখা দুটি এন্ট্রি আসবে।"],
["e2","b","\"রিপোর্ট কপি করুন\" চেপে কোথাও পেস্ট করুন।","ত্রুটি ও সমস্যা-চিহ্নিত পরীক্ষার তালিকা পেস্ট হবে।"]
]]
];
function ckLoad(){try{var j=JSON.parse(localStorage.getItem(CKK)||"{}");if(j&&typeof j==="object"&&!Array.isArray(j))return j}catch(e){logErr("পরীক্ষার তালিকা পড়া",e)}return{}}
function ckSave(m){try{localStorage.setItem(CKK,JSON.stringify(m))}catch(e){logErr("পরীক্ষার তালিকা সেভ",e)}}
function ckVis(it){return CKF==="all"||it[1]==="b"||it[1]===CKF}
function ckTag(d){return d==="p"?"ফোন":d==="c"?"কম্পিউটার":"ফোন ও কম্পিউটার"}
function ckProb(){var m=ckLoad(),o=[];CKL.forEach(function(g){g[1].forEach(function(it){if(m[it[0]]===2)o.push(it)})});return o}
function ckDraw(){
var R=document.getElementById("ckRoot");if(!R)return;R.textContent="";var m=ckLoad(),tot=0,ok=0,bad=0;
CKL.forEach(function(g){g[1].forEach(function(it){if(!ckVis(it))return;tot++;if(m[it[0]]===1)ok++;else if(m[it[0]]===2)bad++})});
var seg=document.createElement("div");seg.className="seg";[["all","সব"],["p","ফোন"],["c","কম্পিউটার"]].forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x[1];b.setAttribute("aria-pressed",CKF===x[0]);b.onclick=function(){CKF=x[0];ckDraw()};seg.appendChild(b)});R.appendChild(seg);
var s=document.createElement("p");s.className="sum";s.textContent=Bn(ok)+"/"+Bn(tot)+"টি ঠিক আছে"+(bad?" · "+Bn(bad)+"টিতে সমস্যা":"");R.appendChild(s);
var br=document.createElement("div");br.className="bar";var bi=document.createElement("i");bi.style.width=(tot?Math.round(ok/tot*100):0)+"%";br.appendChild(bi);R.appendChild(br);
var n=document.createElement("small");n.className="ckn";n.textContent="ঘরে চাপুন: প্রথমবার ঠিক আছে, দ্বিতীয়বার সমস্যা আছে, তৃতীয়বার খালি। কিছু না মিললে সমস্যা চিহ্নিত করে নিচের ত্রুটি কার্ড থেকে রিপোর্ট কপি করে আমাকে দেখান।";R.appendChild(n);
CKL.forEach(function(g){var its=g[1].filter(ckVis);if(!its.length)return;var h=document.createElement("div");h.className="gh";h.textContent=g[0];R.appendChild(h);
its.forEach(function(it){var b=document.createElement("button");b.type="button";b.className="tl";b.dataset.s=m[it[0]]||0;b.setAttribute("aria-pressed",m[it[0]]===1?"true":m[it[0]]===2?"mixed":"false");
var i=document.createElement("i");i.setAttribute("aria-hidden","true");var w=document.createElement("span"),t=document.createElement("b"),e=document.createElement("small"),d=document.createElement("em");
t.textContent=it[2];e.textContent="হওয়া উচিত: "+it[3];d.textContent=ckTag(it[1]);w.appendChild(d);w.appendChild(t);w.appendChild(e);b.appendChild(i);b.appendChild(w);
b.onclick=function(){var q=ckLoad(),v=((q[it[0]]||0)+1)%3;if(v)q[it[0]]=v;else delete q[it[0]];ckSave(q);ckDraw()};R.appendChild(b)})});
var ac=document.createElement("div");ac.className="acts";var rb=document.createElement("button");rb.type="button";rb.className="ghost";rb.textContent="সব টিক মুছুন";
rb.onclick=function(){if(rb.dataset.c!=="1"){rb.dataset.c="1";rb.textContent="নিশ্চিত? আবার চাপুন";setTimeout(function(){if(rb.isConnected){rb.dataset.c="";rb.textContent="সব টিক মুছুন"}},4000);return}ckSave({});ckDraw()};ac.appendChild(rb);R.appendChild(ac)
}
var erShow="",erMsg="";
function erCopy(text){
function fall(){erShow=text;erMsg="নিজে থেকে কপি হয়নি। নিচের লেখাটি চেপে ধরে সব বেছে কপি করুন।";erUI()}
try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){erShow="";erMsg="রিপোর্ট কপি হয়েছে।";erUI();toast("রিপোর্ট কপি হয়েছে")}).catch(fall);return}}catch(e){}
fall()
}
function erFull(cb){erReport(function(t){var p=ckProb();if(p.length){t+="\n\nসমস্যা চিহ্নিত পরীক্ষা ("+p.length+"টি):";p.forEach(function(it){t+="\n- ["+ckTag(it[1])+"] "+it[2]+" → হওয়া উচিত ছিল: "+it[3]})}cb(t)})}
function erUI(){
var c=document.getElementById("erCard");if(!c)return;c.textContent="";var a=erLoad();
function sm(t){var x=document.createElement("small");x.textContent=t;x.style.display="block";return x}
function bt(t,cl,fn){var b=document.createElement("button");b.type="button";b.className=cl;b.textContent=t;b.onclick=fn;return b}
var real=a.filter(function(o){return!o.ts}).length,r=document.createElement("div");r.className="row";var l=document.createElement("span");l.textContent="ধরা পড়া ত্রুটি";var b=document.createElement("b");b.textContent=Bn(a.length)+"টি"+(a.length&&real<a.length?" ("+Bn(real)+"টি আসল)":"");r.appendChild(l);r.appendChild(b);c.appendChild(r);
c.appendChild(sm(erMsg||(a.length?"শেষটি: "+new Date(Math.max.apply(null,a.map(function(o){return o.t}))).toLocaleString("bn-BD",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"})+"। রিপোর্ট কপি করে আমাকে দেখান।":"কিছু ভাঙলে এখানে নীরবে জমা হবে। এগুলো শুধু এই ডিভাইসে থাকে, কোথাও পাঠানো হয় না, কাজের নাম বা টাকার অঙ্ক রাখা হয় না।")));
if(a.length){var d=document.createElement("details");d.className="hp";var su=document.createElement("summary");su.textContent="তালিকা দেখুন";d.appendChild(su);a.slice().reverse().slice(0,8).forEach(function(o){var h=document.createElement("div");h.className="hrow";var sp=document.createElement("span");sp.textContent=o.w+(o.n>1?" (×"+Bn(o.n)+")":"")+(o.ts?" · পরীক্ষামূলক":"");var s2=document.createElement("small");s2.textContent=o.m;sp.appendChild(s2);h.appendChild(sp);d.appendChild(h)});c.appendChild(d)}
if(erShow){var ta=document.createElement("textarea");ta.readOnly=true;ta.value=erShow;ta.rows=6;ta.setAttribute("aria-label","রিপোর্ট");ta.style.cssText="width:100%;margin-top:8px;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:inherit;font-size:13px";c.appendChild(ta);setTimeout(function(){try{ta.focus();ta.select()}catch(e){}},0)}
var x=document.createElement("div");x.className="acts";c.appendChild(x);
x.appendChild(bt("রিপোর্ট কপি করুন","primary",function(){erMsg="";erFull(erCopy)}));
if(a.length)x.appendChild(bt("মুছুন","ghost",function(){erMsg="";erShow="";erClear()}));
var y=document.createElement("div");y.className="acts";c.appendChild(y);
y.appendChild(bt("নকল ত্রুটি ঘটান","ghost",function(){erTest=true;erMsg="দুটি পরীক্ষামূলক ত্রুটি ঘটানো হয়েছে।";setTimeout(function(){throw new Error("পরীক্ষামূলক ত্রুটি (কোড)")},0);Promise.reject(new Error("পরীক্ষামূলক ত্রুটি (promise)"));setTimeout(function(){erTest=false},300)}));
}
erUI();
