/* আমার কাজ · mh-ai.js — Gemini AI সহকারী।
   বললে (ভয়েস রেকর্ড সরাসরি Gemini শোনে) বা লিখলে অ্যাপের কাজ করে দেয়:
   কাজ যোগ/সম্পন্ন/মোছা, খরচ-আয়, খাতা, জিনিসের মেয়াদ, জন্মদিন,
   নামাজের টিক, রোজা, জিকির, বইয়ের পৃষ্ঠা, ওষুধ খাওয়া, তথ্যভান্ডারে নোট,
   পড়ার হিসাব ও পরীক্ষা যোগ (পড়াশোনার কোচ), পাতা খুলে সেখানে নিয়ে যাওয়া,
   গত ৭ দিনের নামাজ দেখে যত্নের
   পরামর্শ, বড় লক্ষ্য ছোট ধাপের কাজে ভেঙে দেওয়া (লক্ষ্য স্মৃতিতে থাকে)।
   ছবি বোঝা (রসিদ→খরচ, নোট→কাজ), সকালের সারাংশ ও বৃষ্টির সতর্কতা,
   কণ্ঠে উত্তর, স্মৃতি দেখা/মোছা, সাপ্তাহিক রিপোর্টও আছে।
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

/* API key সেটিংসে — AI শিটে নয়। সেটিং পাতার "🤖 AI (Gemini)" ভাগে বসে */
function mhAiKeySettings(){
var root=document.getElementById("mhSetAi");if(!root)return;
root.textContent="";
root.appendChild(mhEl("small",null,"Gemini API key এখানে বসান (aistudio.google.com থেকে ফ্রি)। সব ডিভাইসে সিঙ্ক হয়।"));
var saved=mhAiKey();
var key=mhInput("password","Gemini API key বসান","");
function saveRow(label){
var wrap=mhEl("div");
wrap.appendChild(mhField(label,key));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("সংরক্ষণ","primary",function(){
var v=key.value.trim();
if(!v){if(typeof toast==="function")toast("আগে API key বসান");return}
mhAiSaveKey(v);
if(typeof toast==="function")toast("API key সংরক্ষিত হয়েছে ✓");
mhAiKeySettings()}));
wrap.appendChild(acts);return wrap}
if(saved){
var kr=mhEl("div","acts");
var note=mhEl("small",null,"🔑 API key সংরক্ষিত আছে ✓ (সব ডিভাইসে সিঙ্ক হয়)");
note.style.flex="2";note.style.alignSelf="center";kr.appendChild(note);
kr.appendChild(mhBtn("বদলান","ghost",function(){kr.replaceWith(saveRow("নতুন API key"))}));
root.appendChild(kr);
}else root.appendChild(saveRow("API key"));
}
/* সময় বাংলায়: "20:00" নয়, "রাত ৮টা"; মিনিট থাকলে "রাত ৮টা ৩০" */
function mhAiTime(v){
if(v==null||v==="")return "";
var h,mi;
if(v instanceof Date){h=v.getHours();mi=v.getMinutes()}
else{var t=String(v).replace(/[০-৯]/g,function(c){return "০১২৩৪৫৬৭৮৯".indexOf(c)});
var m=t.match(/(\d{1,2})[:.](\d{2})/);if(!m)return String(v);
h=+m[1];mi=+m[2];
if(/PM/i.test(t)&&h<12)h+=12;if(/AM/i.test(t)&&h===12)h=0}
if(h>23||mi>59)return String(v);
var per=h<4?"রাত":h<6?"ভোর":h<12?"সকাল":h<15?"দুপুর":h<18?"বিকাল":h<20?"সন্ধ্যা":"রাত";
var h12=h%12;if(h12===0)h12=12;
return per+" "+mhBn(h12)+"টা"+(mi?" "+mhBn(mi):"")}
/* নামাজের Date (tz অনুযায়ী) → একই বাংলা স্টাইল */
function mhAiTimeDate(dt,tz){
if(!dt)return "";
if(typeof tz!=="number")tz=(typeof PR_DEF!=="undefined")?PR_DEF.tz:6;
var u=new Date(dt.getTime()+tz*3600000);
return mhAiTime(u.getUTCHours()+":"+("0"+u.getUTCMinutes()).slice(-2))}

/* শিট খোলা থাকলে পিছনের পাতা স্ক্রল বন্ধ (AI শিট + সব .sheet) */
var mhLockY=0,mhLocked=false;
function mhScrollLockCheck(){
var open=!!document.querySelector(".mh-ai-sheet,.sheet.on");
if(open&&!mhLocked){mhLocked=true;mhLockY=window.scrollY||0;
document.documentElement.classList.add("mh-lock");
document.body.classList.add("mh-lock");
document.body.style.top=(-mhLockY)+"px"}
else if(!open&&mhLocked){mhLocked=false;
document.documentElement.classList.remove("mh-lock");
document.body.classList.remove("mh-lock");
document.body.style.top="";
window.scrollTo(0,mhLockY)}}
try{new MutationObserver(mhScrollLockCheck).observe(document.documentElement,
{subtree:true,childList:true,attributes:true,attributeFilter:["class"]})}catch(e){}
var mhAiRec=null,mhAiWave=null,mhAiChunks=[],mhAiStream=null,mhAiTimer=null;

/* ভয়েস ওয়েভ — রেকর্ডের সময় কণ্ঠের ঢেউ ক্যানভাসে দেখায় */
function mhAiWaveStop(){
if(!mhAiWave)return;
var w=mhAiWave;mhAiWave=null;
if(w.raf)cancelAnimationFrame(w.raf);
try{if(w.src)w.src.disconnect()}catch(e){}
try{if(w.ctx&&w.ctx.close)w.ctx.close()}catch(e){}
if(w.wrap)w.wrap.style.display="none";
if(w.cv){var g=w.cv.getContext("2d");if(g)g.clearRect(0,0,w.cv.width,w.cv.height)}}
function mhAiWaveStart(stream,wrap,cv){
mhAiWaveStop();
try{
var AC=window.AudioContext||window.webkitAudioContext;
if(!AC||!cv)return;
var ctx=new AC();
if(ctx.resume)ctx.resume();
var src=ctx.createMediaStreamSource(stream);
var an=ctx.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=0.75;
src.connect(an);
var data=new Uint8Array(an.frequencyBinCount);
var w={ctx:ctx,src:src,an:an,wrap:wrap,cv:cv,raf:0};
mhAiWave=w;
if(wrap)wrap.style.display="";
function draw(){
if(mhAiWave!==w)return;
w.raf=requestAnimationFrame(draw);
var dpr=window.devicePixelRatio||1;
var cw=cv.clientWidth||300,ch=cv.clientHeight||56;
if(cv.width!==Math.round(cw*dpr)||cv.height!==Math.round(ch*dpr)){
cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}
var g=cv.getContext("2d");if(!g)return;
g.setTransform(dpr,0,0,dpr,0,0);
g.clearRect(0,0,cw,ch);
an.getByteFrequencyData(data);
var bars=36,gap=3,bw=(cw-gap*(bars-1))/bars,mid=ch/2;
var col=getComputedStyle(document.documentElement).getPropertyValue("--accent")||"#6b4fd8";
g.fillStyle=col.trim()||"#6b4fd8";
for(var i=0;i<bars;i++){
/* নিচের ফ্রিকোয়েন্সিতে কণ্ঠ বেশি — বাম থেকে ডানে সাজানো, মাঝখানে উঁচু */
/* কণ্ঠের ফ্রিকোয়েন্সি (৮০Hz–৬kHz) লগ স্কেলে সব বারে ছড়ানো */
var hz=80*Math.pow(6000/80,bars>1?i/(bars-1):0);
var idx=Math.min(data.length-1,Math.floor(hz/(ctx.sampleRate/2)*data.length));
var v=Math.min(1,Math.pow(data[idx]/255,0.65)*1.7);
var h=Math.max(4,Math.pow(v,1.2)*(ch-6));
var x=i*(bw+gap),y=mid-h/2,r=Math.min(bw/2,h/2);
g.beginPath();
if(g.roundRect)g.roundRect(x,y,bw,h,r);else g.rect(x,y,bw,h);
g.fill()}}
draw();
}catch(e){mhAiWave=null;if(wrap)wrap.style.display="none"}}
/* প্রিমিয়াম SVG আইকন (গ্রেডিয়েন্ট স্ট্রোক) — নিচের বাটনে লেখা নয়, শুধু আইকন */
var MH_AI_ICONS={
send:'<path d="M21.5 2.5 11 13"/><path d="M21.5 2.5 15 21.5l-4-8.5-8.5-4z"/>',
mic:'<path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4"/><path d="M8.5 22h7"/>',
stop:'<rect x="7" y="7" width="10" height="10" rx="2.5"/>',
camera:'<path d="M22.5 19a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h3.6l1.8-2.7a1 1 0 0 1 .8-.4h4.6a1 1 0 0 1 .8.4l1.8 2.7h3.6a2 2 0 0 1 2 2z"/><circle cx="12" cy="13.2" r="3.6"/>',
sunrise:'<path d="M6.5 18a5.5 5.5 0 0 1 11 0"/><path d="M12 3.5V7"/><path d="m5.4 7.4 2.1 2.1"/><path d="m18.6 7.4-2.1 2.1"/><path d="M2.5 18H5"/><path d="M19 18h2.5"/><path d="M3 21.5h18"/>',
chart:'<path d="M3 21h18"/><path d="M7 21v-6"/><path d="M12 21V7"/><path d="M17 21V11"/>',
memory:'<path d="M10.5 3.5 12 8l4.5 1.5L12 11l-1.5 4.5L9 11 4.5 9.5 9 8z"/><path d="M18 14.5l.9 2.6 2.6.9-2.6.9L18 21.5l-.9-2.6-2.6-.9 2.6-.9z"/><path d="M18.5 3v3.4M16.8 4.7h3.4"/>',
volume:'<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/><path d="M18.3 6a8.6 8.6 0 0 1 0 12"/>',
volumeX:'<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>',
close:'<path d="M6 6l12 12M18 6L6 18"/>'};
function mhAiIcon(n){
return '<svg viewBox="0 0 24 24" fill="none" stroke="url(#mhAiGrad)" stroke-width="1.9" '+
'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+
MH_AI_ICONS[n]+'</svg>'}
function mhAiIconBtn(icon,label,fn,cls){
var b=mhEl("button","mh-ai-ico"+(cls?" "+cls:""));b.type="button";
b.innerHTML=mhAiIcon(icon);b.setAttribute("aria-label",label);b.title=label;
if(fn)b.onclick=fn;return b}
function mhAiMicState(mic,on,sec){
mic.classList.toggle("rec",!!on);
mic.setAttribute("aria-label",on?"রেকর্ড থামান":"কথা বলুন");
mic.title=on?"রেকর্ড থামান":"কথা বলুন";
mic.innerHTML=mhAiIcon(on?"stop":"mic")+
(on?'<span class="mh-ai-badge" aria-hidden="true">'+mhBn(sec||0)+'</span>':"")}
function mhAiOpen(){
var old=document.getElementById("mhAiSheet");if(old)old.remove();
mhAiWaveStop();
var sh=mhEl("div","mh-ai-sheet");sh.id="mhAiSheet";
var gdefs=document.createElement("div");
gdefs.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
'<linearGradient id="mhAiGrad" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">'+
'<stop offset="0" class="mh-ai-g1"/><stop offset=".55" class="mh-ai-g2"/>'+
'<stop offset="1" class="mh-ai-g3"/></linearGradient></defs></svg>';
sh.appendChild(gdefs.firstChild);
var box=mhEl("div","mh-ai-box card");
/* শিট তিন ভাগে: মাথা ও নিচের ইনপুট আটকে থাকে, মাঝখান স্ক্রল হয় */
var head=mhEl("div","mh-ai-head");
head.appendChild(mhEl("b",null,"🤖 AI সহকারী"));
if(!mhAiKey())head.appendChild(mhEl("small","mh-ai-nokey","🔑 সেটিংসে API key বসান"));
box.appendChild(head);
var body=mhEl("div","mh-ai-body");box.appendChild(body);
var foot=mhEl("div","mh-ai-foot");box.appendChild(foot);
function closeSheet(){
if(mhAiRec&&mhAiRec.state==="recording")mhAiRec.stop();
mhAiWaveStop();mhAiSpeakStop();sh.remove();mhScrollLockCheck()}
window.mhAiCloseSheet=closeSheet;
var sumBox=mhEl("div","mh-ai-out mh-ai-msg ai mh-ai-wide");sumBox.textContent="🌅 আজকের সারাংশ বানাচ্ছি…";
body.appendChild(sumBox);
mhAiSummary(function(t){sumBox.textContent=t});
/* আসল চ্যাট: নিজের বার্তা ডানে, AI-এর উত্তর বামে; আগের কথাবার্তা থাকে */
var chat=mhEl("div","mh-ai-chat");body.appendChild(chat);
function scrollChat(){requestAnimationFrame(function(){body.scrollTop=body.scrollHeight})}
function bubble(side,text,before){
var b=mhEl("div","mh-ai-msg "+side);b.textContent=text||"";
if(before&&before.parentNode===chat)chat.insertBefore(b,before);else chat.appendChild(b);
if(side==="me")statusB=null;
scrollChat();return b}
try{mhAiHist().forEach(function(h){
if(h.u)bubble("me",h.u);
if(h.a)bubble("ai",h.a)})}catch(e){}
var out=null,statusB=null;
function showOut(t){
if(!statusB||!statusB.isConnected)statusB=bubble("ai","");
statusB.textContent=t;scrollChat();return statusB}
function newOut(t){statusB=null;out=bubble("ai",t||"");return out}
var waveWrap=mhEl("div","mh-ai-wave");waveWrap.style.display="none";
var waveCv=document.createElement("canvas");waveCv.setAttribute("aria-hidden","true");
waveWrap.appendChild(waveCv);
foot.appendChild(waveWrap);
var inRow=mhEl("div","mh-ai-inrow");foot.appendChild(inRow);
var ta=document.createElement("textarea");ta.rows=1;ta.placeholder="এখানে লিখুন…";
ta.setAttribute("aria-label","AI-কে লিখুন");
ta.oninput=function(){ta.style.height="auto";
ta.style.height=Math.min(96,ta.scrollHeight)+"px"};
function getKey(){
var k=mhAiKey();
if(!k)showOut("🔑 সেটিংসে API key বসান");
return k}
var imgIn=document.createElement("input");imgIn.type="file";imgIn.accept="image/*";
imgIn.style.display="none";foot.appendChild(imgIn);
inRow.appendChild(mhAiIconBtn("camera","ছবি পাঠান",function(){imgIn.click()}));
inRow.appendChild(ta);
var mic=mhAiIconBtn("mic","কথা বলুন",function(){
if(mhAiRec&&mhAiRec.state==="recording"){mhAiRec.stop();return}
var k=getKey();if(!k)return;
if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){showOut("এই ব্রাউজারে ভয়েস নেই, লিখে দিন");return}
var r=new SR();r.lang="bn-BD";r.onresult=function(e){ta.value=e.results[0][0].transcript};
r.onerror=function(){showOut("শোনা যায়নি, আবার বলুন")};r.start();showOut("শুনছি…");return}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
mhAiStream=stream;mhAiChunks=[];
var mime="";
["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"].forEach(function(m){
if(!mime&&MediaRecorder.isTypeSupported(m))mime=m});
mhAiRec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
mhAiRec.ondataavailable=function(e){if(e.data&&e.data.size)mhAiChunks.push(e.data)};
mhAiRec.onstop=function(){
clearInterval(mhAiTimer);mhAiMicState(mic,false);mhAiWaveStop();
if(mhAiStream)mhAiStream.getTracks().forEach(function(t){t.stop()});
mhAiStream=null;
var type=(mhAiRec&&mhAiRec.mimeType)||mime||"audio/webm";
mhAiRec=null;
var blob=new Blob(mhAiChunks,{type:type});mhAiChunks=[];
if(blob.size<1000){showOut("কিছু শোনা যায়নি, আবার বলুন");return}
showOut("শুনছি বুঝছি…");
var fr=new FileReader();
fr.onload=function(){
var b64=String(fr.result).split(",")[1]||"";
mhAiSend(k,function(){return[{text:mhAiPrompt(null)},{inlineData:{mimeType:type.split(";")[0],data:b64}}]},newOut("ভাবছি…"),
function(heard){bubble("me","🎤 "+heard,out)})};
fr.onerror=function(){showOut("রেকর্ড পড়া যায়নি, আবার বলুন")};
fr.readAsDataURL(blob)};
mhAiWaveStart(stream,waveWrap,waveCv);
mhAiRec.start();
var sec=0;mhAiMicState(mic,true,0);
showOut("রেকর্ড হচ্ছে… বলা শেষ হলে থামুন চাপুন");
mhAiTimer=setInterval(function(){sec++;mhAiMicState(mic,true,sec);
if(sec>=60&&mhAiRec&&mhAiRec.state==="recording")mhAiRec.stop()},1000);
}).catch(function(){mhAiWaveStop();showOut("মাইকের অনুমতি পাওয়া যায়নি — ব্রাউজারে মাইক চালু করে আবার চেষ্টা করুন, নয়তো লিখে দিন")})});
inRow.appendChild(mic);
inRow.appendChild(mhAiIconBtn("send","পাঠান",function(){
var k=getKey();if(!k)return;
if(!ta.value.trim()){showOut("কিছু লিখুন বা বলুন");return}
var msg=ta.value.trim();bubble("me",msg);ta.value="";
mhAiLastText=msg;ta.style.height="auto";
mhAiSend(k,function(){return[{text:mhAiPrompt(msg)}]},newOut("ভাবছি…"));},"mh-ai-send"));
imgIn.onchange=function(){
var f=imgIn.files&&imgIn.files[0];imgIn.value="";if(!f)return;
var k=getKey();if(!k)return;
mhAiImgData(f,function(mime,b64){
if(!b64){showOut("ছবিটা পড়া যায়নি, অন্য ছবি দিন");return}
bubble("me","📷 ছবি"+(ta.value.trim()?" — "+ta.value.trim():""));
mhAiLastText="[ছবি] "+ta.value.trim();
mhAiSend(k,function(){return[{text:mhAiPrompt(ta.value.trim()||null,"image")},
{inlineData:{mimeType:mime,data:b64}}]},newOut("ছবি দেখছি…"))})};
var acts2=mhEl("div","mh-ai-tools");
acts2.appendChild(mhAiIconBtn("sunrise","আজকের সারাংশ",function(){
var sb=newOut("সারাংশ বানাচ্ছি…");
mhAiSummary(function(t){sb.textContent=t;scrollChat()})}));
acts2.appendChild(mhAiIconBtn("chart","সাপ্তাহিক রিপোর্ট",function(){
var rep=mhAiWeeklyText();newOut(rep);
var k=mhAiKey();
if(k){var adv=bubble("ai","AI পরামর্শ ভাবছি…");
mhAiLastText="সাপ্তাহিক রিপোর্টের পরামর্শ";
mhAiSend(k,function(){return[{text:mhAiPrompt("এই সাপ্তাহিক রিপোর্ট দেখে ছোট করে পরামর্শ দাও, কোনো action দিও না:\n"+rep)}]},adv)}}));
var memBox=mhEl("div");memBox.style.display="none";body.appendChild(memBox);
acts2.appendChild(mhAiIconBtn("memory","স্মৃতি",function(){
if(memBox.style.display==="none"){memBox.style.display="";mhAiMemDraw(memBox);scrollChat()}
else memBox.style.display="none"}));
var vBtn=mhAiIconBtn("volumeX","কণ্ঠে উত্তর চালু করুন",function(){
var x=mhExtra();x.aiVoice=x.aiVoice?0:1;mhExtraSave(x);
if(!x.aiVoice)mhAiSpeakStop();vLabel()});
function vLabel(){var on=!!mhExtra().aiVoice;
vBtn.innerHTML=mhAiIcon(on?"volume":"volumeX");
vBtn.classList.toggle("on",on);vBtn.setAttribute("aria-pressed",on?"true":"false");
var lb=on?"কণ্ঠে উত্তর বন্ধ করুন":"কণ্ঠে উত্তর চালু করুন";
vBtn.setAttribute("aria-label",lb);vBtn.title=lb}
vLabel();acts2.appendChild(vBtn);
acts2.appendChild(mhAiIconBtn("close","বন্ধ করুন",closeSheet,"mh-ai-close"));
foot.appendChild(acts2);
sh.appendChild(box);document.body.appendChild(sh);mhScrollLockCheck();
sh.onclick=function(e){if(e.target===sh)closeSheet()};
scrollChat();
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
function mhAiPrompt(text,kind){
var today=mhToday(),ctx="";
var status="";
try{var allOcc=(typeof occs==="function")?occs():[];
var occ=allOcc.filter(function(o){return o.d===today});
function subNote(o){var st=o.src&&o.src.st;if(!st||!st.length)return "";
var dn=st.filter(function(x){return x.charAt(0)==="1"}).length;
return " [উপকাজ "+mhBn(dn)+"/"+mhBn(st.length)+" শেষ"+(dn===st.length?", মূল কাজে টিক বাকি":"")+"]"}
var td=occ.filter(function(o){return !o.done}).map(function(o){return "○ "+o.t+(o.tm?" ("+mhAiTime(o.tm)+")":"")+subNote(o)}).join(", ");
var tdDone=occ.filter(function(o){return o.done}).map(function(o){return "✓ "+o.t}).join(", ");
var overdue=allOcc.filter(function(o){return !o.done&&o.d<today})
.sort(function(a,b){return a.d<b.d?-1:1}).slice(0,10);
status+="আজ ("+today+") বাকি কাজ, শুধু এগুলোই বাকি: "+(td||"একটাও নেই")+"।\n"+
"আজ শেষ করা কাজ (টিক দেওয়া, সম্পূর্ণ — কখনো বাকি বলবে না): "+(tdDone||"নেই")+"।\n"+
(overdue.length?"আগের দিনের বাকি কাজ (তারিখসহ, আজকের নয়): "+overdue.map(function(o){return o.d+" ○ "+o.t}).join(", ")+"।\n":"আগের দিনের বাকি কাজ: নেই।\n");
var w0=mhWalletData(),bal=mhWalBalances(w0,mhKhataData());
ctx="ব্যালেন্স: "+w0.wal.map(function(x){return x.n+" "+mhMoney(bal[x.id]||0)}).join(", ")+"। ";
var medDone=(mhExtra().medDone||{})[today]||{};
var meds=(mhExtra().meds||[]).map(function(m){
return (medDone[m.name+m.time]?"✓ খাওয়া হয়েছে: ":"○ এখনো খাওয়া হয়নি: ")+m.name+(m.time?" ("+mhAiTime(m.time)+")":"")}).join(", ");
if(meds)status+="আজকের ওষুধ: "+meds+"।\n";
if(typeof kbLoad==="function"){var bk=kbLoad().filter(function(b){return b.st==="now"}).map(function(b){return b.n}).join(", ");
if(bk)ctx+="পড়ছেন: "+bk+"। "}}catch(e){}
try{if(typeof trLoad==="function"&&typeof TR_KEYS!=="undefined"){
var sal=trLoad(),wn2={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"},per=[];
TR_KEYS.forEach(function(k){var n=0;
for(var i=1;i<=7;i++){var d=mhAddDays(today,-i);if(sal[d]&&sal[d][k])n++}
per.push((typeof prName==="function"?prName(k,new Date()):wn2[k])+" "+mhBn(n)+"/৭")});
var ticked=TR_KEYS.filter(function(k){return sal[today]&&sal[today][k]});
var notTicked=TR_KEYS.filter(function(k){return !(sal[today]&&sal[today][k])});
function wn3(k){return typeof prName==="function"?prName(k,new Date()):wn2[k]}
status+="আজকের নামাজ — টিক দেওয়া (পড়া হয়েছে, বাকি নয়): "+(ticked.map(function(k){return "✓ "+wn3(k)}).join(", ")||"নেই")+
"; টিক নেই: "+(notTicked.map(function(k){return "○ "+wn3(k)}).join(", ")||"নেই")+"।\n";
ctx+="নামাজ: গত ৭ দিনে (আজ বাদে) "+per.join(", ")+"। ";
if(typeof trStreak==="function")ctx+="টানা পাঁচ ওয়াক্ত পড়ার ধারা "+mhBn(trStreak().cur)+" দিন। ";
if(typeof trQazaList==="function"){var pend=0;
trQazaList().forEach(function(g){g.items.forEach(function(x){if(!x.done)pend++})});
ctx+="কাজা বাকি "+mhBn(pend)+" ওয়াক্ত (গত ৩০ দিনের হিসাব)। "}}}catch(e){}
ctx+="ঢাকা সেন্ট্রাল ইউনিভার্সিটি অর্থনীতি অনার্স তৃতীয় বর্ষের বিষয়: 232201 মধ্যবর্তী সামষ্টিক অর্থনীতি (ছোট নাম: সামষ্টিক), 232203 অর্থনীতির জন্য পরিসংখ্যান (পরিসংখ্যান), 232205 বাংলাদেশের অর্থনীতি অধ্যয়ন (বাংলাদেশ অর্থনীতি), 232207 উন্নয়ন অর্থনীতি (উন্নয়ন), 232209 আন্তর্জাতিক অর্থনীতি-১ (আন্তর্জাতিক), 232211 সরকারি অর্থব্যবস্থা (সরকারি), 232213 নগর অর্থনীতি (নগর), 232215 কৃষি ও গ্রামীণ অর্থনীতি (কৃষি)। ছোট নাম বা কোড বললেই বুঝবে কোন বিষয়; study action-এ পুরো নামটাই subject হিসেবে দেবে। ";
try{if(typeof mhStudyData==="function"){
var so=mhStudyData(),smin=mhStudyDay(so,today),swk=0;
for(var j=0;j<7;j++)swk+=mhStudyDay(so,mhAddDays(today,-j));
ctx+="পড়াশোনা: আজ "+mhFmtMin(smin)+" (দৈনিক লক্ষ্য "+mhFmtMin(so.goal)+"), সপ্তাহে "+mhFmtMin(swk)+
", টানা "+mhBn(mhStudyStreak(so))+" দিন। বিষয়: "+
mhStudySubjects(so).map(function(s){return s.name}).join(", ")+"। ";
var nex=so.exams.filter(function(e){return!e.done&&e.d>=today}).sort(function(a,b){return a.d<b.d?-1:1})[0];
if(nex)ctx+="পরের পরীক্ষা: "+nex.n+" "+nex.d+" তারিখে"+(nex.t?", "+mhAiTime(nex.t):"")+"। "}}catch(e){}

try{var kh=mhKhataData(),kn=Object.keys(kh.ppl||{});
(kh.led||[]).forEach(function(e){if(e.p&&kn.indexOf(e.p)<0)kn.push(e.p)});
var kb=kn.map(function(n){return{n:n,b:typeof mhKhataBal==="function"?mhKhataBal(kh,n):0}})
.filter(function(x){return Math.abs(x.b)>0.004})
.sort(function(a,b){return Math.abs(b.b)-Math.abs(a.b)}).slice(0,12);
if(kb.length)ctx+="খাতা: "+kb.map(function(x){return x.n+" "+(x.b>0?"পাবেন ":"দেবেন ")+mhMoney(Math.abs(x.b))}).join(", ")+"। "}catch(e){}
try{if(typeof occs==="function"){var lim=mhAddDays(today,7);
var nx=occs().filter(function(o){return !o.done&&o.d>today&&o.d<=lim})
.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0}).slice(0,20);
if(nx.length)status+="সামনের ৭ দিনের কাজ (আগামী দিনের, আজকের বাকি নয় — প্রতিদিনের কাজ আগামীকাল আবার থাকলেও আজকেরটা শেষ হলে আজ বাকি নয়): "+nx.map(function(o){return o.d+" ○ "+o.t+(o.tm?" ("+mhAiTime(o.tm)+")":"")}).join("; ")+"।\n"}}catch(e){}
try{var mon=today.slice(0,7),cats={},mtot=0,mtin=0;
(mhWalletData().fin||[]).forEach(function(f){
if(f.hist||(f.d||"").slice(0,7)!==mon)return;
if(f.t==="in"){mtin+=+f.a||0;return}
if(f.c==="recon")return;
var cn=f.cn||f.c||"অন্যান্য";cats[cn]=(cats[cn]||0)+(+f.a||0);mtot+=+f.a||0});
var cl=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]}).slice(0,8);
ctx+="এ মাসের খরচ মোট "+mhMoney(mtot)+(cl.length?" ("+cl.map(function(c){return c+" "+mhMoney(cats[c])}).join(", ")+")":"")+
", আয় "+mhMoney(mtin)+"। "}catch(e){}
try{var its=(mhItemsData().items||[]).filter(function(it){return it.end})
.map(function(it){return{n:it.name,end:it.end,d:mhDaysBetween(today,it.end)}})
.filter(function(x){return x.d<=60})
.sort(function(a,b){return a.d-b.d}).slice(0,10);
if(its.length)ctx+="জিনিসের মেয়াদ: "+its.map(function(x){
return x.n+" "+x.end+(x.d<0?" (মেয়াদ শেষ "+mhBn(-x.d)+" দিন আগে)":x.d===0?" (আজই শেষ)":" ("+mhBn(x.d)+" দিন বাকি)")}).join(", ")+"। ";
var bds=(mhExtra().bdays||[]).slice();
if(typeof mhBdayLeft==="function")bds.sort(function(a,b){return mhBdayLeft(a.d)-mhBdayLeft(b.d)});
bds=bds.slice(0,10);
if(bds.length)ctx+="জন্মদিন: "+bds.map(function(b){
return b.n+" "+b.d+(typeof mhBdayLeft==="function"?" ("+mhBn(mhBdayLeft(b.d))+" দিন বাকি)":"")+(b.g?" উপহার: "+b.g:"")}).join(", ")+"। "}catch(e){}
try{if(typeof prTimesSet==="function"&&typeof prFmt==="function"){
var PT=prTimesSet(new Date()),tz=typeof PR_DEF!=="undefined"?PR_DEF.tz:undefined;
var pw=[["fajr","ফজর"],["sunrise","সূর্যোদয়"],["dhuhr","যোহর"],["asr","আসর"],["maghrib","মাগরিব"],["isha","এশা"]];
var pl=pw.filter(function(x){return PT[x[0]]}).map(function(x){return (typeof prName==="function"?prName(x[0],new Date()):x[1])+" "+mhAiTimeDate(PT[x[0]],tz)});
if(pl.length)ctx+="আজকের নামাজের সময়: "+pl.join(", ")+"। "}}catch(e){}
var mm=mhAiMem();if(mm.length)ctx+="ব্যবহারকারীর সম্পর্কে মনে রাখা তথ্য (স্থায়ী তথ্য; কাজ/নামাজ/ওষুধের অবস্থা এখান থেকে নেবে না):\n- "+mm.join("\n- ")+"\n";
var hh=mhAiHist().slice(-10);if(hh.length)ctx+="আগের কথাবার্তা (পুরনো — তখনকার অবস্থা এখন বদলে যেতে পারে; বাকি/শেষ কাজ, নামাজ, ওষুধের অবস্থা এখান থেকে কখনো নেবে না, আগের উত্তরে কোনো কাজ বাকি বলা থাকলেও তা এখন বাকি নাও থাকতে পারে):\n"+hh.map(function(x){return "ব্যবহারকারী: "+x.u+"\nAI: "+x.a}).join("\n")+"\n";
ctx+="\n★★ এখনকার আসল অবস্থা (এই মুহূর্তের সবশেষ তথ্য — আগের কথা, স্মৃতি বা আগের উত্তরের সঙ্গে মিল না খেলে এটাই একমাত্র ঠিক; ✓ মানে শেষ, ○ মানে বাকি):\n"+status+
"নিয়ম: বাকি কাজ জিজ্ঞেস করলে শুধু উপরের ○ তালিকার কাজ বলবে। ✓ তালিকার কাজ কখনো বাকি বলবে না, বাকি তালিকায় রাখবে না। আগের উত্তরে বাকি বলেছিলে বলে আবার বাকি বলবে না। অবস্থা বদলে যাওয়া কোনো বিরোধ নয়, জিজ্ঞেস না করে এখনকার অবস্থাই বলবে।\n";
var head;
if(kind==="image")head="তুমি Life OS অ্যাপের সহকারী। আজ "+today+"। "+ctx+
"সঙ্গে দেওয়া ছবিটা মন দিয়ে দেখো।"+(text?" ব্যবহারকারীর নির্দেশ: \""+text+"\"":"")+"\n"+
"ছবি রসিদ/বিল হলে মোট টাকা, দোকান ও তারিখ পড়ে money action দাও (খরচ)। "+
"ছবিতে হাতে লেখা নোট/কাজের তালিকা থাকলে প্রতিটি কাজ task action-এ দাও। "+
"ওষুধের পাতা/প্রেসক্রিপশন হলে ওষুধের নাম ও মেয়াদ পড়ে জানাও, মেয়াদ থাকলে item action দাও। "+
"অন্য ছবি হলে reply-তে ছবিতে যা আছে বাংলায় বর্ণনা দাও। সংখ্যা অনুমান করে বানিও না, পড়া না গেলে reply-তে বলো।\n"+
"শুধু JSON দাও, অন্য কিছু নয়। আকার: {\"reply\":\"বাংলায় ছোট উত্তর\",\"actions\":[...]}\n";
else if(text==null)head="তুমি Life OS অ্যাপের সহকারী। আজ "+today+"। "+ctx+"সঙ্গে দেওয়া অডিওতে ব্যবহারকারী বাংলায় বলেছে — মন দিয়ে শুনে ঠিক যা বলেছে তাই বোঝো, অনুমান করে বদলিও না।\n"+
"শুধু JSON দাও, অন্য কিছু নয়। আকার: {\"heard\":\"যা শুনলে হুবহু বাংলায়\",\"reply\":\"বাংলায় ছোট উত্তর\",\"actions\":[...]}\n";
else head="তুমি Life OS অ্যাপের সহকারী। আজ "+today+"। "+ctx+"ব্যবহারকারী বলেছে: \""+text+"\"\n"+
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
"{\"type\":\"namaz\",\"waqt\":\"fajr/dhuhr/asr/maghrib/isha\"} — নামাজ পড়েছি বললে (শুক্রবারে জুমা বললে waqt হবে dhuhr, reply-তে জুমা বলবে, যোহর নয়)\n"+
"{\"type\":\"roza\"} — আজ রোজা রেখেছি বললে\n"+
"{\"type\":\"zikr\",\"id\":\"subhanallah/alhamdulillah/allahuakbar/istighfar/durud\",\"count\":সংখ্যা}\n"+
"{\"type\":\"book\",\"title\":\"বইয়ের নামের অংশ\",\"page\":কত পৃষ্ঠা পর্যন্ত পড়া} অথবা {\"type\":\"book\",\"title\":\"...\",\"add\":আজ কত পৃষ্ঠা পড়া}\n"+
"{\"type\":\"medicine\",\"name\":\"ওষুধের নামের অংশ\"} — ওষুধ খেয়েছি বললে\n"+
"{\"type\":\"note\",\"person\":\"নাম\",\"text\":\"নোট\"} — কারো তথ্য/নোট রাখতে বললে\n"+
"{\"type\":\"study\",\"minutes\":সংখ্যা,\"subject\":\"বিষয়ের নাম বা খালি\"} — পড়েছি বললে (ঘণ্টা বললে মিনিটে বদলে দাও)\n"+
"{\"type\":\"exam\",\"name\":\"পরীক্ষার নাম\",\"date\":\"YYYY-MM-DD\",\"time\":\"HH:MM বা খালি\"} — পরীক্ষার তারিখ জানালে\n"+
"JSON-এ \"memory\":[]-ও দাও — ব্যবহারকারীর সম্পর্কে নতুন স্থায়ী তথ্য (পছন্দ, নিয়ম, তারিখ, মানুষ, সিদ্ধান্ত) থাকলে ছোট বাক্যে লেখো, না থাকলে খালি। কাজ বাকি/শেষ, নামাজ পড়া, ওষুধ খাওয়ার মতো বদলে যাওয়া অবস্থা memory-তে কখনো লিখবে না।\n"+
"আগের কথা/স্মৃতির সঙ্গে এখনকার নির্দেশ মিল না খেলে বা ভুল মনে হলে কাজ করার আগে reply-তে জিজ্ঞেস করো: আগে এভাবে বলেছিলেন, এখন এভাবে বলছেন — কোনটা করব? তখন actions খালি রাখো। তবে কাজ/নামাজ/ওষুধের অবস্থা বদলে যাওয়া বিরোধ নয় — এখনকার আসল অবস্থাই ধরবে, জিজ্ঞেস করবে না।\n"+
"পরিকল্পনা/পরামর্শ চাইলে মানুষের মতো প্রফেশনালভাবে বিস্তারিত পরিকল্পনা দাও reply-তে: ধাপে ধাপে, সময়, খরচ, ঝুঁকি ও বিকল্পসহ; স্মৃতি ও আগের কথা মিলিয়ে। পরিকল্পনার কাজগুলো চাইলে task action-এও যোগ করো।\n"+
"পড়াশোনার কোচ হিসেবে: পরীক্ষা সামনে বললে বিষয় অনুযায়ী দিন ধরে পড়ার রুটিন বানিয়ে reply-তে দাও এবং প্রতিটি পড়ার সেশন task action-এ তারিখ-সময়সহ যোগ করো (নামাজ ও ঘুমের সময় বাদ রেখে, একদিনে অতিরিক্ত চাপ নয়); পরীক্ষার তারিখ জানা গেলে exam action-ও দাও। পড়ার হিসাব এলে আজকের লক্ষ্যের সঙ্গে মিলিয়ে ছোট উৎসাহ বা পরামর্শ দাও।\n"+
"নামাজের যত্ন: উপরের গত ৭ দিনের হিসাব দেখো — কোনো ওয়াক্ত বারবার বাদ গেলে নামাজ প্রসঙ্গ এলে বা জিজ্ঞেস করলে নরমভাবে সেটা ধরিয়ে দিয়ে বাস্তবসম্মত পরামর্শ দাও (যেমন আগের ওয়াক্তের সঙ্গে জুড়ে দেওয়া, রিমাইন্ডার), কাজা বাকি থাকলে আদায়ের কথা মনে করিয়ে দাও। কখনো বকা বা লজ্জা দিও না, উৎসাহ দাও।\n"+
"লক্ষ্য: বড় লক্ষ্য বললে memory-তে \"লক্ষ্য: ...\" লিখে রাখো, সেটাকে ছোট ছোট ধাপে ভেঙে প্রথম ধাপগুলো task action-এ তারিখসহ যোগ করো, reply-তে ধাপগুলো বুঝিয়ে দাও। পরে অগ্রগতি জিজ্ঞেস করলে স্মৃতির লক্ষ্য আর আজকের কাজ/পড়া/নামাজের হিসাব মিলিয়ে কোথায় এগিয়েছেন বলো ও পরের ধাপ সাজেস্ট করো।\n"+
"{\"type\":\"open\",\"page\":\"পাতার নাম\"} — কোনো পাতা/জিনিস খুলতে, দেখাতে বা সেখানে নিয়ে যেতে বললে (যেমন: খাতা খোলো, নামাজে নিয়ে যাও, ওষুধ দেখাও)। page হতে পারে: home(হোম), today(আজকের কাজ/ক্যালেন্ডার), pending(বাকি কাজ), more(আরও), money(হিসাব), wallet(ওয়ালেট), khata(খাতা), namaz(নামাজ), zikr(জিকির), roza(নফল রোজা), ramadan(রমজান/কাযা রোজা), khatm(কুরআন খতম), learn(নামাজ শেখা/জামাত), study(পড়াশোনা), books(বই), items(জিনিসের মেয়াদ/ওষুধ/জন্মদিন), bag(সফরের ব্যাগ), vault(তথ্যভান্ডার/নোট), meet(সাক্ষাৎ), pc(কম্পিউটারের কাজ), weather(আবহাওয়া), find(খুঁজুন), stats(পরিসংখ্যান), check(পরীক্ষার তালিকা), settings(সেটিংস)। reply-তে ছোট করে খুলছি জাতীয় উত্তর দাও, পাতার ভিতরের তথ্য বর্ণনা করার দরকার নেই।\n"+
"{\"type\":\"setting\",\"key\":\"...\",\"value\":...} — সেটিং বদলাতে বললে। key হতে পারে: accent (os/gold/emerald/navy/burgundy), lang (bn/en), nt_sound (1/0), prayer_reminder (মিনিট, বা \"fajr 10\"), azan/jamaat (\"fajr 05:10\"), jamaat_rm (মিনিট), study_goal (মিনিট), wallet_amount_hide (1/0), wallet_hide/wallet_show (ওয়ালেটের নাম)\n"+
"সময় বলার নিয়ম: reply-তে সব সময় বাংলায় এই স্টাইলে বলবে — রাত ৮টা, সকাল ৯টা ৩০, দুপুর ১২টা, বিকাল ৪টা, সন্ধ্যা ৬টা ১৫, ভোর ৫টা। কখনো ২৪ ঘণ্টার ঘড়ির সংখ্যা বা PM/AM লিখবে না। তবে actions-এর time ঘরে আগের মতোই HH:MM (24 ঘণ্টা) দেবে।\n"+
"কোনো কাজের কথা না থাকলে actions খালি রাখো, reply-তে উত্তর দাও। তারিখ আপেক্ষিক হলে আজ থেকে হিসাব করো। সংখ্যা বাংলায় বললেও ঠিক সংখ্যা বসাও।";
}
var mhAiLastText="";
function mhAiSend(key,parts,out,onHeard){
var ready=(typeof mhLazyAll==="function")?mhLazyAll().catch(function(){}):Promise.resolve();
ready.then(function(){
if(typeof parts==="function")parts=parts();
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
if(o.heard&&onHeard)onHeard(o.heard);
out.textContent=(o.heard&&!onHeard?"🎤 শুনেছি: “"+o.heard+"”\n":"")+(o.reply||"")+(done.length?"\n✓ "+done.join("\n✓ "):"");
try{out.scrollIntoView({block:"end"})}catch(e){}
mhAiSpeak(o.reply||"");
if(mhAiPendingOpen){var goPg=mhAiPendingOpen;mhAiPendingOpen=null;
setTimeout(function(){
if(typeof window.mhAiCloseSheet==="function")window.mhAiCloseSheet();
else{var sh2=document.getElementById("mhAiSheet");if(sh2)sh2.remove();mhScrollLockCheck()}
mhAiGoPage(goPg);
if(typeof toast==="function")toast(goPg[1]+" খোলা হয়েছে");
},1100)}
}).catch(function(){out.textContent="ইন্টারনেট সমস্যা, আবার চেষ্টা করুন"});
});
}
function mhAiFindTask(title){
if(typeof tasks==="undefined"||!title)return null;
var q=String(title).toLowerCase(),hit=null;
tasks.forEach(function(t){if(!hit&&t.t&&t.t.toLowerCase().indexOf(q)>=0)hit=t});
return hit}
/* পাতা খোলা: "খাতা খোলো" বললে উত্তর দেখিয়ে শিট বন্ধ করে সেখানে নিয়ে যায়।
   নেভিগেশন হ্যাশ-ভিত্তিক (core.js show), lazy মডিউল show() নিজেই আনে। */
var MH_AI_PAGES=[
["home","হোম",["হোম","home","মূল পাতা"]],
["today","আজকের কাজ",["আজ","আজকের কাজ","ক্যালেন্ডার","calendar","today","কাজের তালিকা"]],
["pending","বাকি কাজ",["বাকি কাজ","বাকি","pending"]],
["more","আরও",["আরও","more","সব অপশন","মেনু"]],
["money","হিসাব",["হিসাব","খরচ","আয়","টাকা","money","hisab"]],
["wallet","ওয়ালেট",["ওয়ালেট","wallet","ব্যালেন্স"]],
["khata","খাতা",["খাতা","khata","দেনা","পাওনা","ধার"]],
["namaz","নামাজ",["নামাজ","জুমা","ওয়াক্ত","namaz","prayer"]],
["zikr","জিকির",["জিকির","তাসবিহ","zikr"]],
["roza","নফল রোজা",["নফল রোজা","roza"]],
["ramadan","রমজান",["রমজান","কাযা রোজা","ramadan"]],
["khatm","কুরআন খতম",["খতম","কুরআন","khatm"]],
["learn","নামাজ শেখা",["নামাজ শেখা","জামাত","আজান","learn"]],
["study","পড়াশোনা",["পড়াশোনা","পড়া","পরীক্ষা","study"]],
["books","বই",["বই","books"]],
["items","জিনিসের মেয়াদ",["জিনিস","মেয়াদ","ওষুধ","জন্মদিন","items","medicine"]],
["bag","সফরের ব্যাগ",["ব্যাগ","সফর","bag"]],
["vault","তথ্যভান্ডার",["তথ্যভান্ডার","নোট","vault","note","তথ্য"]],
["meet","সাক্ষাৎ",["সাক্ষাৎ","সাক্ষাত","meet","দেখা করা"]],
["pc","কম্পিউটারের কাজ",["কম্পিউটার","pc","computer"]],
["weather","আবহাওয়া",["আবহাওয়া","বৃষ্টি","weather"]],
["find","খুঁজুন",["খুঁজুন","খোঁজা","find","search"]],
["stats","পরিসংখ্যান",["পরিসংখ্যান","stats","রিপোর্ট"]],
["check","পরীক্ষার তালিকা",["পরীক্ষার তালিকা","চেকলিস্ট","check"]],
["grp-settings","সেটিংস",["সেটিংস","সেটিং","settings"]]];
function mhAiPageFind(page){
if(!page)return null;
var q=String(page).toLowerCase().trim(),i,j;
for(i=0;i<MH_AI_PAGES.length;i++)if(MH_AI_PAGES[i][0]===q)return MH_AI_PAGES[i];
for(i=0;i<MH_AI_PAGES.length;i++)for(j=0;j<MH_AI_PAGES[i][2].length;j++)
if(MH_AI_PAGES[i][2][j]===q)return MH_AI_PAGES[i];
for(i=0;i<MH_AI_PAGES.length;i++)for(j=0;j<MH_AI_PAGES[i][2].length;j++)
if(q.indexOf(MH_AI_PAGES[i][2][j])>=0||(q.length>=3&&MH_AI_PAGES[i][2][j].indexOf(q)>=0))return MH_AI_PAGES[i];
return null}
var mhAiPendingOpen=null;
function mhAiGoPage(p){
if(location.hash==="#"+p[0]){if(typeof show==="function")show()}
else location.hash="#"+p[0]}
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
var wn=typeof prName==="function"?prName(a.waqt,new Date()):{fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"}[a.waqt];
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
mhStudySubjects(so2).forEach(function(s){var sn=s.name.toLowerCase();if(!hit&&(sn.indexOf(q3)>=0||q3.indexOf(sn)>=0||(s.code&&q3.indexOf(String(s.code))>=0)))hit=s});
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

if(a.type==="open"&&a.page){
var pg=mhAiPageFind(a.page);
if(pg){mhAiPendingOpen=pg;done.push(pg[1]+" খুলছি")}
else done.push("⚠️ এই পাতা খুঁজে পাইনি: "+a.page);}
if(a.type==="setting"&&a.key){
var sk=String(a.key),sv=a.value,xs=mhExtra(),okS=false,msgS="";
try{
if(sk==="accent"&&["os","gold","emerald","navy","burgundy"].indexOf(sv)>=0){
xs.accent=sv;mhExtraSave(xs);if(typeof mhApplyAccent==="function")mhApplyAccent();okS=true;msgS="থিম বদলানো হয়েছে";}
else if(sk==="lang"&&(sv==="bn"||sv==="en")){
xs.lang=sv;mhExtraSave(xs);okS=true;msgS="ভাষা বদলানো হয়েছে (অ্যাপ আবার খুললে দেখা যাবে)";}
else if(sk==="nt_sound"){xs.ntSound=(sv===0||sv==="0"||sv===false||sv==="off")?0:1;
mhExtraSave(xs);okS=true;msgS=xs.ntSound?"নোটিফিকেশনের শব্দ চালু":"নোটিফিকেশনের শব্দ বন্ধ";}
else if(sk==="jamaat_rm"&&+sv>=0){xs.jamaatRm=+sv;mhExtraSave(xs);okS=true;msgS="জামাত রিমাইন্ডার "+mhBn(+sv)+" মিনিট আগে";}
else if((sk==="azan"||sk==="jamaat")){
var parts=String(sv).trim().split(/\s+/),wk2=parts[0],tm2=parts[1]||"";
if(["fajr","dhuhr","asr","maghrib","isha"].indexOf(wk2)>=0&&/^\d{1,2}:\d{2}$/.test(tm2)){
xs[sk]=xs[sk]||{};xs[sk][wk2]=tm2;mhExtraSave(xs);okS=true;
msgS=(sk==="azan"?"আজানের":"জামাতের")+" সময় বসানো হয়েছে: "+(typeof prName==="function"?prName(wk2,new Date()):{fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"}[wk2]||wk2)+" "+mhAiTime(tm2)}}
else if(sk==="prayer_reminder"&&typeof PRM!=="undefined"){
var pp=String(sv).trim().split(/\s+/),mins2,wk3=null;
if(pp.length>1){wk3=pp[0];mins2=+pp[1]}else mins2=+pp[0];
if(mins2>=0){var targets=wk3?[wk3]:["fajr","dhuhr","asr","maghrib","isha"];
targets.forEach(function(w){if(PRM.farz[w]){PRM.farz[w].on=true;PRM.farz[w].st=mins2}});
if(typeof prmSave==="function")prmSave();okS=true;
msgS="নামাজের রিমাইন্ডার "+mhBn(mins2)+" মিনিট আগে বসানো হয়েছে"}}
else if(sk==="study_goal"&&+sv>0&&typeof mhStudyData==="function"){
var so4=mhStudyData();so4.goal=Math.max(15,Math.min(720,Math.round(+sv)));
mhStudySave(so4);okS=true;msgS="পড়ার দৈনিক লক্ষ্য "+mhFmtMin(so4.goal)}
else if(sk==="wallet_amount_hide"){var w9=mhWalletData();
w9.hide=(sv===0||sv==="0"||sv===false||sv==="off"||sv==="show")?0:1;
mhSet("wallet",w9);if(typeof mhWalletDraw==="function")mhWalletDraw();okS=true;
msgS=w9.hide?"ওয়ালেটের অঙ্ক লুকানো হয়েছে":"ওয়ালেটের অঙ্ক দেখানো হচ্ছে"}
else if(sk==="wallet_hide"||sk==="wallet_show"){var w10=mhWalletData(),hitW=null;
w10.wal.forEach(function(y){if(!hitW&&(y.id===sv||(y.n&&y.n.indexOf(String(sv))>=0)))hitW=y});
if(hitW){hitW.h=sk==="wallet_hide"?1:0;mhSet("wallet",w10);
if(typeof mhWalletDraw==="function")mhWalletDraw();okS=true;
msgS=hitW.n+" ওয়ালেট "+(hitW.h?"লুকানো":"দেখানো")+" হয়েছে"}}
}catch(e){}
done.push(okS?msgS:"⚠️ এই সেটিং বদলাতে পারিনি: "+sk);}
});
if(done.length&&typeof dsKick==="function")dsKick();
return done}

/* ছবি ছোট করে base64 — বড় ছবি পাঠানোর আগে ১২৮০px-এ নামিয়ে আনা */
function mhAiImgData(file,cb){
var fr=new FileReader();
fr.onerror=function(){cb(null,null)};
fr.onload=function(){
var url=String(fr.result||"");
try{
var img=new Image();
img.onload=function(){
try{
var mx=1280,w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
if(!w||!h)throw 0;
var sc=Math.min(1,mx/Math.max(w,h));
var cv=document.createElement("canvas");
cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);
cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
var out=cv.toDataURL("image/jpeg",0.85);
cb("image/jpeg",out.split(",")[1]||null);
}catch(e){cb(file.type||"image/jpeg",url.split(",")[1]||null)}};
img.onerror=function(){cb(file.type||"image/jpeg",url.split(",")[1]||null)};
img.src=url;
}catch(e){cb(file.type||"image/jpeg",url.split(",")[1]||null)}};
fr.readAsDataURL(file);
}
/* কণ্ঠে উত্তর — সেটিং extra.aiVoice, বাংলা কণ্ঠ থাকলে সেটাই */
function mhAiSpeak(text){
try{
if(!text||!mhExtra().aiVoice)return;
if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")return;
var clean=String(text).replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").trim();
if(!clean)return;
speechSynthesis.cancel();
var u=new SpeechSynthesisUtterance(clean.slice(0,600));
u.lang="bn-BD";u.rate=0.95;
var vs=speechSynthesis.getVoices()||[];
for(var i=0;i<vs.length;i++)if(/^bn/i.test(vs[i].lang||"")){u.voice=vs[i];break}
speechSynthesis.speak(u);
}catch(e){}}
function mhAiSpeakStop(){try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
/* স্মৃতি দেখা ও মোছা */
function mhAiMemDel(i){
var m=mhAiMem();if(i<0||i>=m.length)return;
m.splice(i,1);
try{localStorage.setItem("amarKajAiMem",JSON.stringify({m:m}))}catch(e){}
if(typeof dsKick==="function")dsKick();}
function mhAiMemDraw(box){
box.textContent="";
var m=mhAiMem();
box.appendChild(mhEl("b",null,"🧠 AI যা মনে রেখেছে ("+mhBn(m.length)+"টি)"));
if(!m.length){box.appendChild(mhEl("small",null,"এখনো কিছু মনে রাখেনি — কথা বললেই স্থায়ী তথ্য নিজে রেখে দেবে।"));return}
m.forEach(function(x,i){
var row=mhEl("div","acts");
var t=mhEl("small",null,"• "+x);t.style.flex="1";row.appendChild(t);
row.appendChild(mhBtn("🗑 মুছুন","ghost",function(){mhAiMemDel(i);mhAiMemDraw(box)}));
box.appendChild(row)});
}
/* বৃষ্টির সতর্কতা — আবহাওয়ার সংরক্ষিত/লাইভ ডাটা থেকে */
function mhAiRainLine(d){
try{
if(!d||!d.daily)return "";
var code=(d.daily.weather_code||[])[0],prob=(d.daily.precipitation_probability_max||[])[0];
var rainCodes=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99];
var isRain=rainCodes.indexOf(code)>=0||(+prob>=50);
var tmax=(d.daily.temperature_2m_max||[])[0],tmin=(d.daily.temperature_2m_min||[])[0];
var line="";
if(tmax!=null)line+="🌡 আজ "+mhBn(Math.round(tmin))+"–"+mhBn(Math.round(tmax))+"°C";
if(prob!=null)line+=(line?" · ":"🌧 ")+"বৃষ্টির সম্ভাবনা "+mhBn(Math.round(prob))+"%";
if(isRain)line+="\n☔ আজ বৃষ্টি হতে পারে — বের হলে ছাতা নিন।";
return line;
}catch(e){return ""}}
/* সকালের সারাংশ — লোকাল হিসাব, API লাগে না; আবহাওয়া এলে যোগ হয় */
function mhAiSummary(cb){
var today=mhToday(),L=[];
try{
var occ=(typeof occs==="function")?occs().filter(function(o){return o.d===today}):[];
var left=occ.filter(function(o){return !o.done}),doneN=occ.length-left.length;
L.push("🌅 আজকের সারাংশ");
L.push(left.length?"📌 বাকি কাজ "+mhBn(left.length)+"টি: "+
left.slice(0,6).map(function(o){return o.t+(o.tm?" ("+mhAiTime(o.tm)+")":"")}).join(", ")+
(left.length>6?"…":""):"📌 আজ কোনো কাজ বাকি নেই।");
if(doneN)L.push("✅ শেষ হয়েছে "+mhBn(doneN)+"টি কাজ।");
}catch(e){}
try{
if(typeof trLoad==="function"&&typeof TR_KEYS!=="undefined"){
var sal=trLoad(),wn={fajr:"ফজর",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"};
var ticked=TR_KEYS.filter(function(k){return sal[today]&&sal[today][k]});
L.push("🕌 নামাজ: "+mhBn(ticked.length)+"/৫ ওয়াক্তে টিক"+
(ticked.length?" ("+ticked.map(function(k){return typeof prName==="function"?prName(k,new Date()):wn[k]}).join(", ")+")":"")+"।");
if(typeof prTimesSet==="function"&&typeof prFmt==="function"){
var PT=prTimesSet(new Date()),now=Date.now(),next=null;
TR_KEYS.forEach(function(k){if(!next&&PT[k]&&PT[k].getTime()>now)next=k});
if(next)L.push("⏰ পরের ওয়াক্ত: "+(typeof prName==="function"?prName(next,new Date()):wn[next])+" "+mhAiTimeDate(PT[next],typeof PR_DEF!=="undefined"?PR_DEF.tz:undefined)+"।");
else{var PT2=prTimesSet(new Date(now+86400000));
if(PT2&&PT2.fajr)L.push("⏰ পরের ওয়াক্ত: ফজর (আগামীকাল) "+mhAiTimeDate(PT2.fajr,typeof PR_DEF!=="undefined"?PR_DEF.tz:undefined)+"।");}
}}}catch(e){}
try{
if(typeof mhStudyData==="function"){
var so=mhStudyData();
L.push("📚 পড়া: আজ "+mhFmtMin(mhStudyDay(so,today))+" / লক্ষ্য "+mhFmtMin(so.goal)+"।");
var nex=so.exams.filter(function(e){return!e.done&&e.d>=today})
.sort(function(a,b){return a.d<b.d?-1:1})[0];
if(nex)L.push("📝 পরের পরীক্ষা: "+nex.n+(nex.t?" ("+mhAiTime(nex.t)+")":"")+" — "+mhBn(Math.max(0,mhDaysBetween(today,nex.d)))+" দিন বাকি।");
}}catch(e){}
try{
var w0=mhWalletData(),bal=mhWalBalances(w0,mhKhataData());
L.push("💰 ব্যালেন্স: "+w0.wal.filter(function(x){return !x.h})
.map(function(x){return x.n+" "+mhMoney(bal[x.id]||0)}).join(", ")+"।");
}catch(e){}
try{
var bds=(mhExtra().bdays||[]).filter(function(b){
return typeof mhBdayLeft==="function"&&mhBdayLeft(b.d)<=7});
if(bds.length)L.push("🎂 জন্মদিন কাছাকাছি: "+bds.map(function(b){
return b.n+" ("+mhBn(mhBdayLeft(b.d))+" দিন বাকি)"}).join(", ")+"।");
}catch(e){}
var base=L.join("\n");
if(typeof mhWeatherLoad==="function"){
var sent=false;
var timer=setTimeout(function(){if(!sent){sent=true;cb(base)}},4000);
try{mhWeatherLoad(null,function(d){
if(sent)return;sent=true;clearTimeout(timer);
var rl=mhAiRainLine(d);
cb(rl?base+"\n"+rl:base)})}catch(e){if(!sent){sent=true;cb(base)}}
}else cb(base);
}
/* সাপ্তাহিক রিপোর্ট — গত ৭ দিনের লোকাল হিসাব */
function mhAiWeeklyText(){
var today=mhToday(),from=mhAddDays(today,-6),L=["📊 সাপ্তাহিক রিপোর্ট (গত ৭ দিন)"];
try{
var cats={},tot=0,tin=0;
(mhWalletData().fin||[]).forEach(function(f){
if(f.hist||!f.d||f.d<from||f.d>today)return;
if(f.t==="in"){tin+=+f.a||0;return}
if(f.c==="recon")return;
var cn=f.cn||f.c||"অন্যান্য";cats[cn]=(cats[cn]||0)+(+f.a||0);tot+=+f.a||0});
var cl=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]}).slice(0,5);
L.push("💸 খরচ মোট "+mhMoney(tot)+(cl.length?" ("+cl.map(function(c){
return c+" "+mhMoney(cats[c])}).join(", ")+")":"")+" · আয় "+mhMoney(tin)+"।");
}catch(e){}
try{
if(typeof trLoad==="function"&&typeof TR_KEYS!=="undefined"){
var sal=trLoad(),n=0;
for(var i=0;i<7;i++){var d=mhAddDays(today,-i);
TR_KEYS.forEach(function(k){if(sal[d]&&sal[d][k])n++})}
L.push("🕌 নামাজ: "+mhBn(n)+"/৩৫ ওয়াক্তে টিক।");
}}catch(e){}
try{
if(typeof mhStudyData==="function"){
var so=mhStudyData(),wk=0;
for(var j=0;j<7;j++)wk+=mhStudyDay(so,mhAddDays(today,-j));
L.push("📚 পড়া: মোট "+mhFmtMin(wk)+" (দৈনিক লক্ষ্য "+mhFmtMin(so.goal)+")।");
}}catch(e){}
try{
var doneN=0;
if(typeof tasks!=="undefined")tasks.forEach(function(k){
if(k.dn&&k.dn>=from&&k.dn<=today)doneN++;
if(k.dd)Object.keys(k.dd).forEach(function(d){if(d>=from&&d<=today)doneN++})});
L.push("✅ শেষ করা কাজ: "+mhBn(doneN)+"টি।");
}catch(e){}
return L.join("\n");
}
/* দিনে একবার প্রথম খোলায় সারাংশের ডাক */
function mhAiMorning(){
try{
var today=mhToday();
if(localStorage.getItem("amarKajAiSumDay")===today)return;
localStorage.setItem("amarKajAiSumDay",today);
if(typeof toast==="function")
toast("🌅 আজকের সারাংশ তৈরি","দেখুন",function(){mhAiOpen()});
}catch(e){}}
setTimeout(function(){
var b=document.createElement("button");b.className="mh-ai-fab";b.textContent="🤖 AI";
b.title="AI সহকারী";b.onclick=mhAiOpen;document.body.appendChild(b);
mhAiMorning();mhAiKeySettings();
},1500);
mhAiKeySettings();
