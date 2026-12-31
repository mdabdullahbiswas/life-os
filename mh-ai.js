/* আমার কাজ · mh-ai.js — Gemini AI সহকারী।
   বললে (ভয়েস রেকর্ড সরাসরি Gemini শোনে) বা লিখলে অ্যাপের কাজ করে দেয়:
   কাজ যোগ/সম্পন্ন/মোছা, খরচ-আয়, খাতা, জিনিসের মেয়াদ, জন্মদিন,
   নামাজের টিক, রোজা, জিকির, বইয়ের পৃষ্ঠা, ওষুধ খাওয়া, তথ্যভান্ডারে নোট,
   পড়ার হিসাব ও পরীক্ষা যোগ (পড়াশোনার কোচ), গত ৭ দিনের নামাজ দেখে যত্নের
   পরামর্শ, বড় লক্ষ্য ছোট ধাপের কাজে ভেঙে দেওয়া (লক্ষ্য স্মৃতিতে থাকে)।
   API key amarKajGemCfg-তে থাকে, আলাদা সিঙ্কে সব ডিভাইসে যায়। */
function mhAiKey(){
try{var c=JSON.parse(localStorage.getItem("amarKajGemCfg")||"{}");if(c.k)return c.k}catch(e){}
var x=mhExtra();if(x.gemKey){mhAiSaveKey(x.gemKey);return x.gemKey}
try{var k=localStorage.getItem("amarKajGemKey")||"";if(k)mhAiSaveKey(k);return k}catch(e){return""}}
function mhAiSaveKey(k){
try{localStorage.setItem("amarKajGemCfg",JSON.stringify({k:k}))}catch(e){}
if(typeof dsKick==="function")dsKick();}
if(typeof dsReg==="function")dsReg({id:"mhg",name:"AI key",ls:"amarKajGemCfgDays",
cfg:{ls:"amarKajGemCfg",def:{},clean:function(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}},
merge:function(loc,rem){return rem&&rem.k?rem:loc}}});
var mhAiRec=null,mhAiChunks=[],mhAiStream=null,mhAiTimer=null;
function mhAiOpen(){
var old=document.getElementById("mhAiSheet");if(old)old.remove();
var sh=mhEl("div","mh-ai-sheet");sh.id="mhAiSheet";
var box=mhEl("div","mh-ai-box card");
box.appendChild(mhEl("b",null,"🤖 AI সহকারী"));
box.appendChild(mhEl("small",null,"বলুন বা লিখুন — যেমন: “আগামীকাল সকাল ৯টায় বাজার”, “যোহরের নামাজ পড়েছি”, “আজ ২০০ টাকা খরচ বিকাশ থেকে”, “আজ ২ ঘণ্টা অর্থনীতি পড়েছি”"));
var saved=mhAiKey();
var key=mhInput("password","Gemini API key বসান","");
if(saved){var kr=mhEl("div","acts");kr.appendChild(mhEl("small",null,"🔑 API key সংরক্ষিত আছে ✓ (সব ডিভাইসে সিঙ্ক হয়)"));
kr.appendChild(mhBtn("বদলান","ghost",function(){kr.replaceWith(mhField("নতুন API key",key))}));
box.appendChild(kr)}else box.appendChild(mhField("API key",key));
var ta=document.createElement("textarea");ta.rows=3;ta.placeholder="এখানে লিখুন…";
box.appendChild(ta);
var out=mhEl("div","mh-ai-out");box.appendChild(out);
function getKey(){
var k=key.value.trim()||mhAiKey();
if(key.value.trim())mhAiSaveKey(key.value.trim());
if(!k)out.textContent="আগে Gemini API key বসান (aistudio.google.com থেকে ফ্রি)";
return k}
var acts=mhEl("div","acts");
var mic=mhBtn("🎤 বলুন","ghost",function(){
if(mhAiRec&&mhAiRec.state==="recording"){mhAiRec.stop();return}
var k=getKey();if(!k)return;
if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){out.textContent="এই ব্রাউজারে ভয়েস নেই, লিখে দিন";return}
var r=new SR();r.lang="bn-BD";r.onresult=function(e){ta.value=e.results[0][0].transcript};
r.onerror=function(){out.textContent="শোনা যায়নি, আবার বলুন"};r.start();out.textContent="শুনছি…";return}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
mhAiStream=stream;mhAiChunks=[];
var mime="";
["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"].forEach(function(m){
if(!mime&&MediaRecorder.isTypeSupported(m))mime=m});
mhAiRec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
mhAiRec.ondataavailable=function(e){if(e.data&&e.data.size)mhAiChunks.push(e.data)};
mhAiRec.onstop=function(){
clearInterval(mhAiTimer);mic.textContent="🎤 বলুন";
if(mhAiStream)mhAiStream.getTracks().forEach(function(t){t.stop()});
mhAiStream=null;
var type=(mhAiRec&&mhAiRec.mimeType)||mime||"audio/webm";
mhAiRec=null;
var blob=new Blob(mhAiChunks,{type:type});mhAiChunks=[];
if(blob.size<1000){out.textContent="কিছু শোনা যায়নি, আবার বলুন";return}
out.textContent="শুনছি বুঝছি…";
var fr=new FileReader();
fr.onload=function(){
var b64=String(fr.result).split(",")[1]||"";
mhAiSend(k,[{text:mhAiPrompt(null)},{inlineData:{mimeType:type.split(";")[0],data:b64}}],out)};
fr.onerror=function(){out.textContent="রেকর্ড পড়া যায়নি, আবার বলুন"};
fr.readAsDataURL(blob)};
mhAiRec.start();
var sec=0;mic.textContent="⏹ থামুন (০)";
out.textContent="রেকর্ড হচ্ছে… বলা শেষ হলে থামুন চাপুন";
mhAiTimer=setInterval(function(){sec++;mic.textContent="⏹ থামুন ("+mhBn(sec)+")";
if(sec>=60&&mhAiRec&&mhAiRec.state==="recording")mhAiRec.stop()},1000);
}).catch(function(){out.textContent="মাইকের অনুমতি পাওয়া যায়নি — ব্রাউজারে মাইক চালু করে আবার চেষ্টা করুন, নয়তো লিখে দিন"})});
acts.appendChild(mic);
acts.appendChild(mhBtn("পাঠান","primary",function(){
var k=getKey();if(!k)return;
if(!ta.value.trim()){out.textContent="কিছু লিখুন বা বলুন";return}
out.textContent="ভাবছি…";
mhAiLastText=ta.value.trim();mhAiSend(k,[{text:mhAiPrompt(ta.value.trim())}],out);}));
acts.appendChild(mhBtn("বন্ধ","ghost",function(){
if(mhAiRec&&mhAiRec.state==="recording")mhAiRec.stop();
sh.remove()}));
box.appendChild(acts);sh.appendChild(box);document.body.appendChild(sh);
sh.onclick=function(e){if(e.target===sh)sh.remove()};
}
function mhAiHist(){try{var c=JSON.parse(localStorage.getItem("amarKajAiChat")||"{}");return c.h||[]}catch(e){return[]}}
function mhAiHistSave(u,a){var h=mhAiHist();h.push({u:u,a:a});if(h.length>30)h=h.slice(-30);
try{localStorage.setItem("amarKajAiChat",JSON.stringify({h:h}))}catch(e){}
if(typeof dsKick==="function")dsKick();}
if(typeof dsReg==="function")dsReg({id:"mhc",name:"AI কথাবার্তা",ls:"amarKajAiChatDays",
cfg:{ls:"amarKajAiChat",def:{},clean:function(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}},
merge:function(loc,rem){var a=(loc&&loc.h)||[],b=(rem&&rem.h)||[];return{h:b.length>=a.length?b:a}}}});
function mhAiMem(){try{var c=JSON.parse(localStorage.getItem("amarKajAiMem")||"{}");return c.m||[]}catch(e){return[]}}
function mhAiMemAdd(list){if(!list||!list.length)return;var m=mhAiMem();
list.forEach(function(x){if(x&&m.indexOf(x)<0)m.push(x)});if(m.length>200)m=m.slice(-200);
try{localStorage.setItem("amarKajAiMem",JSON.stringify({m:m}))}catch(e){}
if(typeof dsKick==="function")dsKick();}
if(typeof dsReg==="function")dsReg({id:"mhm2",name:"AI স্মৃতি",ls:"amarKajAiMemDays",
cfg:{ls:"amarKajAiMem",def:{},clean:function(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}},
merge:function(loc,rem){var a=(loc&&loc.m)||[],b=(rem&&rem.m)||[],o=b.slice();
a.forEach(function(x){if(o.indexOf(x)<0)o.push(x)});return{m:o}}}});
function mhAiPrompt(text){
var today=mhToday(),ctx="";
try{var occ=(typeof occs==="function")?occs().filter(function(o){return o.d===today}):[];
var td=occ.filter(function(o){return !o.done}).map(function(o){return o.t+(o.tm?" ("+o.tm+")":"")}).join(", ");
var tdDone=occ.filter(function(o){return o.done}).map(function(o){return o.t}).join(", ");
var w0=mhWalletData(),bal=mhWalBalances(w0,mhKhataData());
ctx="আজকের বাকি কাজ (টিক দেওয়া বাদে): "+(td||"নেই")+"। আজ শেষ করা কাজ (টিক দেওয়া, বাকি নয়): "+(tdDone||"নেই")+"। "+
"বাকি কাজ জিজ্ঞেস করলে শুধু বাকি তালিকার কাজ বলবে, শেষ করা কাজ বাকি হিসেবে বলবে না। "+"ব্যালেন্স: "+w0.wal.map(function(x){return x.n+" "+mhMoney(bal[x.id]||0)}).join(", ")+"। ";
var meds=(mhExtra().meds||[]).map(function(m){return m.name}).join(", ");
if(meds)ctx+="ওষুধ: "+meds+"। ";
if(typeof kbLoad==="function"){var bk=kbLoad().filter(function(b){return b.st==="now"}).map(function(b){return b.n}).join(", ");
if(bk)ctx+="পড়ছেন: "+bk+"। "}}catch(e){}
try{if(typeof trLoad==="function"&&typeof TR_KEYS!=="undefined"){
var sal=trLoad(),wn2={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"},per=[];
TR_KEYS.forEach(function(k){var n=0;
for(var i=1;i<=7;i++){var d=mhAddDays(today,-i);if(sal[d]&&sal[d][k])n++}
per.push(wn2[k]+" "+mhBn(n)+"/৭")});
var tcnt=TR_KEYS.filter(function(k){return sal[today]&&sal[today][k]}).length;
ctx+="নামাজ: গত ৭ দিনে (আজ বাদে) "+per.join(", ")+"। আজ এখন পর্যন্ত "+mhBn(tcnt)+"/৫ ওয়াক্তে টিক। ";
if(typeof trStreak==="function")ctx+="টানা পাঁচ ওয়াক্ত পড়ার ধারা "+mhBn(trStreak().cur)+" দিন। ";
if(typeof trQazaList==="function"){var pend=0;
trQazaList().forEach(function(g){g.items.forEach(function(x){if(!x.done)pend++})});
ctx+="কাজা বাকি "+mhBn(pend)+" ওয়াক্ত (গত ৩০ দিনের হিসাব)। "}}}catch(e){}
try{if(typeof mhStudyData==="function"){
var so=mhStudyData(),smin=mhStudyDay(so,today),swk=0;
for(var j=0;j<7;j++)swk+=mhStudyDay(so,mhAddDays(today,-j));
ctx+="পড়াশোনা: আজ "+mhFmtMin(smin)+" (দৈনিক লক্ষ্য "+mhFmtMin(so.goal)+"), সপ্তাহে "+mhFmtMin(swk)+
", টানা "+mhBn(mhStudyStreak(so))+" দিন। বিষয়: "+
mhStudySubjects(so).map(function(s){return s.name}).join(", ")+"। ";
var nex=so.exams.filter(function(e){return!e.done&&e.d>=today}).sort(function(a,b){return a.d<b.d?-1:1})[0];
if(nex)ctx+="পরের পরীক্ষা: "+nex.n+" "+nex.d+" তারিখে। "}}catch(e){}
var mm=mhAiMem();if(mm.length)ctx+="ব্যবহারকারীর সম্পর্কে মনে রাখা তথ্য:\n- "+mm.join("\n- ")+"\n";
var hh=mhAiHist();if(hh.length)ctx+="আগের কথাবার্তা (মনে রেখে উত্তর দাও):\n"+hh.map(function(x){return "ব্যবহারকারী: "+x.u+"\nAI: "+x.a}).join("\n")+"\n";
var head=text==null?
"তুমি Life OS অ্যাপের সহকারী। আজ "+today+"। "+ctx+"সঙ্গে দেওয়া অডিওতে ব্যবহারকারী বাংলায় বলেছে — মন দিয়ে শুনে ঠিক যা বলেছে তাই বোঝো, অনুমান করে বদলিও না।\n"+
"শুধু JSON দাও, অন্য কিছু নয়। আকার: {\"heard\":\"যা শুনলে হুবহু বাংলায়\",\"reply\":\"বাংলায় ছোট উত্তর\",\"actions\":[...]}\n":
"তুমি Life OS অ্যাপের সহকারী। আজ "+today+"। "+ctx+"ব্যবহারকারী বলেছে: \""+text+"\"\n"+
"শুধু JSON দাও, অন্য কিছু নয়। আকার: {\"reply\":\"বাংলায় ছোট উত্তর\",\"actions\":[...]}\n";
return head+
"ব্যবহারকারী যা করতে বলেছে ঠিক সেটাই actions-এ দাও, একসঙ্গে অনেক কাজ বললে সবগুলো দাও। action হতে পারে:\n"+
"{\"type\":\"task\",\"title\":\"কাজের নাম\",\"date\":\"YYYY-MM-DD\",\"time\":\"HH:MM বা খালি\"}\n"+
"{\"type\":\"task_done\",\"title\":\"কাজের নামের অংশ\"} — কাজ সম্পন্ন হলে\n"+
"{\"type\":\"task_delete\",\"title\":\"কাজের নামের অংশ\"} — কাজ মুছতে বললে\n"+
"{\"type\":\"money\",\"dir\":\"out বা in\",\"amount\":সংখ্যা,\"note\":\"বিবরণ\",\"wallet\":\"cash/bkash/nagad/rocket\"}\n"+
"{\"type\":\"khata\",\"person\":\"নাম\",\"dir\":\"give বা recv\",\"amount\":সংখ্যা}\n"+
"{\"type\":\"item\",\"name\":\"জিনিস\",\"end\":\"YYYY-MM-DD\"}\n"+
"{\"type\":\"birthday\",\"name\":\"নাম\",\"date\":\"MM-DD\"}\n"+
"{\"type\":\"namaz\",\"waqt\":\"fajr/dhuhr/asr/maghrib/isha\"} — নামাজ পড়েছি বললে\n"+
"{\"type\":\"roza\"} — আজ রোজা রেখেছি বললে\n"+
"{\"type\":\"zikr\",\"id\":\"subhanallah/alhamdulillah/allahuakbar/istighfar/durud\",\"count\":সংখ্যা}\n"+
"{\"type\":\"book\",\"title\":\"বইয়ের নামের অংশ\",\"page\":কত পৃষ্ঠা পর্যন্ত পড়া} অথবা {\"type\":\"book\",\"title\":\"...\",\"add\":আজ কত পৃষ্ঠা পড়া}\n"+
"{\"type\":\"medicine\",\"name\":\"ওষুধের নামের অংশ\"} — ওষুধ খেয়েছি বললে\n"+
"{\"type\":\"note\",\"person\":\"নাম\",\"text\":\"নোট\"} — কারো তথ্য/নোট রাখতে বললে\n"+
"{\"type\":\"study\",\"minutes\":সংখ্যা,\"subject\":\"বিষয়ের নাম বা খালি\"} — পড়েছি বললে (ঘণ্টা বললে মিনিটে বদলে দাও)\n"+
"{\"type\":\"exam\",\"name\":\"পরীক্ষার নাম\",\"date\":\"YYYY-MM-DD\",\"time\":\"HH:MM বা খালি\"} — পরীক্ষার তারিখ জানালে\n"+
"JSON-এ \"memory\":[]-ও দাও — ব্যবহারকারীর সম্পর্কে নতুন স্থায়ী তথ্য (পছন্দ, নিয়ম, তারিখ, মানুষ, সিদ্ধান্ত) থাকলে ছোট বাক্যে লেখো, না থাকলে খালি।\n"+
"আগের কথা/স্মৃতির সঙ্গে এখনকার নির্দেশ মিল না খেলে বা ভুল মনে হলে কাজ করার আগে reply-তে জিজ্ঞেস করো: আগে এভাবে বলেছিলেন, এখন এভাবে বলছেন — কোনটা করব? তখন actions খালি রাখো।\n"+
"পরিকল্পনা/পরামর্শ চাইলে মানুষের মতো প্রফেশনালভাবে বিস্তারিত পরিকল্পনা দাও reply-তে: ধাপে ধাপে, সময়, খরচ, ঝুঁকি ও বিকল্পসহ; স্মৃতি ও আগের কথা মিলিয়ে। পরিকল্পনার কাজগুলো চাইলে task action-এও যোগ করো।\n"+
"পড়াশোনার কোচ হিসেবে: পরীক্ষা সামনে বললে বিষয় অনুযায়ী দিন ধরে পড়ার রুটিন বানিয়ে reply-তে দাও এবং প্রতিটি পড়ার সেশন task action-এ তারিখ-সময়সহ যোগ করো (নামাজ ও ঘুমের সময় বাদ রেখে, একদিনে অতিরিক্ত চাপ নয়); পরীক্ষার তারিখ জানা গেলে exam action-ও দাও। পড়ার হিসাব এলে আজকের লক্ষ্যের সঙ্গে মিলিয়ে ছোট উৎসাহ বা পরামর্শ দাও।\n"+
"নামাজের যত্ন: উপরের গত ৭ দিনের হিসাব দেখো — কোনো ওয়াক্ত বারবার বাদ গেলে নামাজ প্রসঙ্গ এলে বা জিজ্ঞেস করলে নরমভাবে সেটা ধরিয়ে দিয়ে বাস্তবসম্মত পরামর্শ দাও (যেমন আগের ওয়াক্তের সঙ্গে জুড়ে দেওয়া, রিমাইন্ডার), কাজা বাকি থাকলে আদায়ের কথা মনে করিয়ে দাও। কখনো বকা বা লজ্জা দিও না, উৎসাহ দাও।\n"+
"লক্ষ্য: বড় লক্ষ্য বললে memory-তে \"লক্ষ্য: ...\" লিখে রাখো, সেটাকে ছোট ছোট ধাপে ভেঙে প্রথম ধাপগুলো task action-এ তারিখসহ যোগ করো, reply-তে ধাপগুলো বুঝিয়ে দাও। পরে অগ্রগতি জিজ্ঞেস করলে স্মৃতির লক্ষ্য আর আজকের কাজ/পড়া/নামাজের হিসাব মিলিয়ে কোথায় এগিয়েছেন বলো ও পরের ধাপ সাজেস্ট করো।\n"+
"কোনো কাজের কথা না থাকলে actions খালি রাখো, reply-তে উত্তর দাও। তারিখ আপেক্ষিক হলে আজ থেকে হিসাব করো। সংখ্যা বাংলায় বললেও ঠিক সংখ্যা বসাও।";
}
var mhAiLastText="";
function mhAiSend(key,parts,out){
fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(key),{
method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({contents:[{parts:parts}],
generationConfig:{responseMimeType:"application/json"}})})
.then(function(r){return r.json()}).then(function(j){
var t=((j.candidates||[])[0]||{}).content;var raw=t&&t.parts&&t.parts[0]&&t.parts[0].text;
if(!raw){out.textContent="AI উত্তর দেয়নি: "+((j.error&&j.error.message)||"key ঠিক আছে কিনা দেখুন");return}
var o;try{o=JSON.parse(raw)}catch(e){out.textContent=raw;return}
var done=mhAiApply(o.actions||[]);
mhAiMemAdd(o.memory);mhAiHistSave(o.heard||mhAiLastText||"",o.reply||"");
out.textContent=(o.heard?"🎤 শুনেছি: “"+o.heard+"”\n":"")+(o.reply||"")+(done.length?"\n✓ "+done.join("\n✓ "):"");
}).catch(function(){out.textContent="ইন্টারনেট সমস্যা, আবার চেষ্টা করুন"});
}
function mhAiFindTask(title){
if(typeof tasks==="undefined"||!title)return null;
var q=String(title).toLowerCase(),hit=null;
tasks.forEach(function(t){if(!hit&&t.t&&t.t.toLowerCase().indexOf(q)>=0)hit=t});
return hit}
function mhAiApply(actions){
var today=mhToday(),done=[];
actions.forEach(function(a){
if(!a||!a.type)return;
if(a.type==="task"&&a.title&&typeof tasks!=="undefined"){
tasks.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:a.title,s:"personal",
d:a.date||today,tm:a.time||"",rm:a.time?"10":"",rep:"once",wd:[],c:today,u:Date.now()});
if(typeof save==="function")save();if(typeof render==="function")render();
done.push("কাজ যোগ: "+a.title);}
if(a.type==="task_done"&&a.title){
var k=mhAiFindTask(a.title);
if(k){if(k.rep&&k.rep!=="once"){k.dd=k.dd||{};k.dd[today]=today}
else{k.done=true;k.dn=today}
k.u=Date.now();
if(typeof save==="function")save();if(typeof render==="function")render();
done.push("কাজ সম্পন্ন: "+k.t)}
else done.push("⚠️ এই নামে কাজ পাইনি: "+a.title);}
if(a.type==="task_delete"&&a.title){
var k2=mhAiFindTask(a.title);
if(k2){tasks.splice(tasks.indexOf(k2),1);
if(typeof save==="function")save();if(typeof render==="function")render();
done.push("কাজ মোছা: "+k2.t)}
else done.push("⚠️ এই নামে কাজ পাইনি: "+a.title);}
if(a.type==="money"&&+a.amount>0){
var w=mhWalletData();
w.fin.push({t:a.dir==="in"?"in":"out",c:"ai",cn:a.dir==="in"?"AI আয়":"AI খরচ",
a:+a.amount,n:a.note||"AI এন্ট্রি",d:today,w:a.wallet||"cash"});
mhSet("wallet",w);done.push((a.dir==="in"?"আয় ":"খরচ ")+mhMoney(a.amount));}
if(a.type==="khata"&&a.person&&+a.amount>0){
var kh=mhKhataData();kh.led=kh.led||[];kh.ppl=kh.ppl||{};
kh.led.push({id:Date.now().toString(36),p:a.person,t:a.dir==="recv"?"recv":"give",a:+a.amount,d:today,n:"AI এন্ট্রি"});
if(!kh.ppl[a.person])kh.ppl[a.person]={};
mhSet("khata",kh);done.push("খাতা: "+a.person+" "+mhMoney(a.amount));}
if(a.type==="item"&&a.name){
var it=mhItemsData();it.items.push({id:Date.now().toString(36),name:a.name,cat:"অন্যান্য",start:today,end:a.end||"",note:"AI এন্ট্রি"});
mhSet("items",it);done.push("জিনিস যোগ: "+a.name);}
if(a.type==="birthday"&&a.name&&a.date){
var e=mhExtra();e.bdays=e.bdays||[];e.bdays.push({n:a.name,d:a.date,g:""});mhExtraSave(e);
done.push("জন্মদিন যোগ: "+a.name);}
if(a.type==="namaz"&&a.waqt){
var wn={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"}[a.waqt];
if(wn&&typeof trToggle==="function"){
var fut=false;
try{if(typeof prNowSet==="function"){var st=prNowSet(new Date()).today[a.waqt];
fut=!!(st&&st.getTime()>Date.now())}}catch(e2){}
if(fut)done.push("⚠️ "+wn+" ওয়াক্ত এখনো শুরু হয়নি, টিক দেওয়া যায়নি");
else if(typeof trDone==="function"&&trDone(today,a.waqt))done.push(wn+" নামাজে আগেই টিক ছিল");
else{trToggle(today,a.waqt);done.push(wn+" নামাজে টিক ✓")}}}
if(a.type==="roza"&&typeof rzTick==="function"){
var forb=null;
try{if(typeof rzInfo==="function"){var inf=rzInfo(today);forb=inf&&inf.forbid}}catch(e3){}
if(forb)done.push("⚠️ আজ রোজা রাখা নিষিদ্ধ ("+forb.bn+"), টিক দেওয়া যায়নি");
else if(rzTick(today,true)===true)done.push("আজকের রোজায় টিক ✓");
else done.push("⚠️ রোজার টিক দেওয়া যায়নি");}
if(a.type==="zikr"&&a.id&&typeof zkAdd==="function"){
var zn={subhanallah:"সুবহানাল্লাহ",alhamdulillah:"আলহামদুলিল্লাহ",allahuakbar:"আল্লাহু আকবার",
istighfar:"ইস্তিগফার",durud:"দরুদ"}[a.id]||a.id;
var nv=zkAdd(today,a.id,+a.count>0?+a.count:1);
if(nv!=null)done.push("জিকির "+zn+": আজ মোট "+mhBn(nv));
else done.push("⚠️ জিকির যোগ করা যায়নি");}
if(a.type==="book"&&a.title&&typeof kbLoad==="function"&&typeof kbSave==="function"){
var list=kbLoad(),q=String(a.title).toLowerCase(),bk=null;
list.forEach(function(b){if(!bk&&b.n&&b.n.toLowerCase().indexOf(q)>=0)bk=b});
if(bk){
var old=bk.p||0,np=+a.page>0?+a.page:(+a.add>0?old+(+a.add):old);
if(bk.t&&np>bk.t)np=bk.t;
bk.p=np;bk.l=bk.l||{};
if(np>old)bk.l[today]=(bk.l[today]||0)+(np-old);
if(bk.st==="want")bk.st="now";
if(bk.t&&np>=bk.t){bk.st="done";bk.e=today}
bk.u=Date.now();kbSave(list);
done.push("বই "+bk.n+": "+mhBn(np)+" পৃষ্ঠা পর্যন্ত")}
else done.push("⚠️ এই নামে বই পাইনি: "+a.title);}
if(a.type==="medicine"&&a.name){
var x=mhExtra(),q2=String(a.name).toLowerCase(),md=null;
(x.meds||[]).forEach(function(m){if(!md&&m.name.toLowerCase().indexOf(q2)>=0)md=m});
if(md){x.medDone=x.medDone||{};x.medDone[today]=x.medDone[today]||{};
x.medDone[today][md.name+md.time]=1;mhExtraSave(x);
done.push("ওষুধ খাওয়া হয়েছে: "+md.name)}
else done.push("⚠️ এই নামে ওষুধ পাইনি: "+a.name);}
if(a.type==="note"&&a.person&&a.text){
var v=mhGet("vault",{p:[]});if(!Array.isArray(v.p))v.p=[];
var pr=null;
v.p.forEach(function(p){if(!pr&&p.name&&p.name.indexOf(a.person)>=0)pr=p});
if(!pr){pr={id:"vp_"+Date.now().toString(36),name:a.person};v.p.push(pr)}
pr.note=(pr.note?pr.note+"\n":"")+a.text;
mhSet("vault",v);done.push("নোট রাখা: "+a.person);}
if(a.type==="study"&&+a.minutes>0&&typeof mhStudyData==="function"){
var so2=mhStudyData(),mins=Math.max(1,Math.min(600,Math.round(+a.minutes))),sid=0,sname="সাধারণ",made=false;
if(a.subject){
var q3=String(a.subject).toLowerCase(),hit=null;
mhStudySubjects(so2).forEach(function(s){if(!hit&&s.name.toLowerCase().indexOf(q3)>=0)hit=s});
if(hit){sid=hit.id;sname=hit.name}
else{var cols=["#6b4fd8","#ec4899","#3b82f6","#22a55b","#0f9f7a","#e5484d","#f08a24","#a8741a"];
sid=Date.now();sname=String(a.subject);
so2.subj.push({id:sid,name:sname,c:cols[so2.subj.length%cols.length]});made=true}}
mhStudyCredit(so2,today,sid,mins);mhStudySave(so2);
done.push("পড়া যোগ: "+sname+" "+mhFmtMin(mins)+(made?" (নতুন বিষয়)":"")+
" — আজ মোট "+mhFmtMin(mhStudyDay(so2,today))+" / লক্ষ্য "+mhFmtMin(so2.goal));}
if(a.type==="exam"&&a.name&&a.date&&typeof mhStudyData==="function"){
var so3=mhStudyData(),dup=so3.exams.some(function(e){return e.n===a.name&&e.d===a.date});
if(dup)done.push("পরীক্ষা আগেই আছে: "+a.name);
else{so3.exams.push({id:mhId("ex"),n:a.name,d:a.date,t:a.time||"",r:"",done:0});
mhStudySave(so3);done.push("পরীক্ষা যোগ: "+a.name+" ("+mhDateBn(a.date)+")");}}
});
if(done.length&&typeof dsKick==="function")dsKick();
return done}
setTimeout(function(){
var b=document.createElement("button");b.className="mh-ai-fab";b.textContent="🤖 AI";
b.title="AI সহকারী";b.onclick=mhAiOpen;document.body.appendChild(b);
},1500);
