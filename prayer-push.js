/* আমার কাজ · prayer-push.js (ধাপ ৮) — অ্যাপ পুরো বন্ধ থাকলেও নামাজের রিমাইন্ডার (সার্ভার-পুশ)
   prayer-rm.js-এর পরে লোড হয়। account.js-এর ps, pushOn(), getToken(), sbCall() ব্যবহার করে (ওগুলোতে হাত দেওয়া হয়নি)।

   কাজ: রিমাইন্ডারের সেটিং ও টিকের অবস্থা ধরে আগামী কয়েক দিনের রিমাইন্ডারের সময়সূচি বানিয়ে সার্ভারে
   (register_prayer_push) পাঠায়। সার্ভার ঠিক সময়ে ওই ডিভাইসে পুশ পাঠায়, sw.js-এর push হ্যান্ডলার সেটা দেখায়।
   সার্ভারের অংশ: supabase-prayer-push.sql ও prayer-push-function.ts (অ্যাপের ফোল্ডারে বসে না)।

   কখন পাঠায়: সময়সূচি বদলালে (সেটিং বদল, টিক দেওয়া/তোলা, তারিখ বদল), আর ১২ ঘণ্টা পর পর নতুন করে।
   ফোনে নিজে ঠিক সময়ে দেখানোর কাজ prayer-rm.js-ই করে। দুটো একসঙ্গে এলে একই tag-এর কারণে একটাই দেখায়।

   মূল ফাংশন
   prsTick()  → সময়সূচি দেখে দরকার হলে সার্ভারে পাঠায় (৩০ সেকেন্ডে একবার, আর ক্লিক/বদলের ১.৫ সেকেন্ড পর)
   prsLine()  → সেটিং-এর পাতার অবস্থার লাইন (prayer-rm.js ডাকে)
   অবস্থা PRS.st: ok, off, wait, noauth, novapid, setup, fail, noperm, nopush */

var PRS_KEY="amarKajPrayerPush";
var PRS={st:"wait"},PRS_BUSY=false,PRS_RETRY=0,PRS_PUSHTRY=0,PRS_T=0;
var PRS_TEXT={
ok:"অ্যাপ পুরো বন্ধ থাকলেও রিমাইন্ডার আসবে (সার্ভারে সময়সূচি জমা আছে)।",
off:"রিমাইন্ডার চালু করলে অ্যাপ বন্ধ থাকলেও আসার ব্যবস্থা নিজে থেকে হবে।",
wait:"সার্ভারের সঙ্গে যোগ হচ্ছে…",
noauth:"অ্যাপ বন্ধ থাকলেও রিমাইন্ডার পেতে লগইন করুন।",
novapid:"অ্যাপ বন্ধ অবস্থার পুশের চাবি (VAPID) বসানো হয়নি।",
setup:"সার্ভারের নামাজ-পুশ সেটআপ বাকি। supabase-prayer-push.sql চালান।",
fail:"সার্ভারে সময়সূচি পাঠানো যায়নি, পরে নিজে থেকে আবার চেষ্টা হবে।",
noperm:"",
nopush:"এই ব্রাউজারে অ্যাপ-বন্ধ অবস্থার পুশ চলে না, শুধু অ্যাপ খোলা থাকলে রিমাইন্ডার আসবে।"};

function prsLoad(){
try{var o=JSON.parse(localStorage.getItem(PRS_KEY)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}
catch(e){return{}}}
function prsSave(o){
try{localStorage.setItem(PRS_KEY,JSON.stringify(o))}
catch(e){if(typeof logErr==="function")logErr("পুশ সময়সূচির অবস্থা সংরক্ষণ",e)}}

function prsSet(st){
PRS.st=st;
var e=document.getElementById("prsLine");if(e)e.textContent=PRS_TEXT[st]||""}

function prsLine(){
var e=document.createElement("small");e.id="prsLine";e.className="prm-push";
e.textContent=PRS_TEXT[PRS.st]||"";return e}

/* গতকাল থেকে আগামী ২ দিনের রিমাইন্ডার (গতকালেরটা এশার শেষের রিমাইন্ডার মাঝরাত পেরোলে লাগে) */
function prsEvents(){
var out=[],b=new Date(),o,day,ds;
for(o=-1;o<=2;o++){
day=new Date(b.getFullYear(),b.getMonth(),b.getDate()+o);ds=ymd(day);
prmEvents(day).forEach(function(e){
out.push({id:e.id,at:e.at,until:e.until,title:e.title,body:e.body,tag:"prm-"+ds+"|"+e.id+"|"+e.at})})}
if(typeof mhPushEvents==="function")try{out=out.concat(mhPushEvents())}catch(e){}
return out}

function prsUpload(ev,sig,n){
PRS_BUSY=true;
navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){
if(!sub)throw new Error("nosub");
var j=sub.toJSON();
if(!j.endpoint||!j.keys||!j.keys.p256dh||!j.keys.auth)throw new Error("badsub");
return getToken().then(function(tok){
if(!tok)throw new Error("noauth");
return sbCall("/rest/v1/rpc/register_prayer_push",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_events:ev},tok)})
}).then(function(r){
PRS_BUSY=false;
if(r.s===401&&typeof au!=="undefined"&&au)au.exp=0;
if(r.ok){prsSave({sig:sig,t:Date.now(),n:n});PRS_RETRY=0;prsSet(n?"ok":"off")}
else{PRS_RETRY=Date.now()+600000;prsSet(r.s===404?"setup":"fail")}
}).catch(function(e){
PRS_BUSY=false;PRS_RETRY=Date.now()+600000;
prsSet(e&&e.message==="noauth"?"noauth":"fail")})}

function prsTick(){
if(PRS_BUSY||typeof prmEvents!=="function"||typeof prmCount!=="function")return;
if(!("Notification" in window)||!("serviceWorker" in navigator)||!("PushManager" in window)){prsSet("nopush");return}
if(Notification.permission!=="granted"){prsSet("noperm");return}
var n=prmCount()+(typeof mhPushEvents==="function"?mhPushEvents().length:0),last=prsLoad();
/* রিমাইন্ডার কখনো চালু হয়নি আর সার্ভারেও কিছু পাঠানো নেই: কিছু করার নেই */
if(!n&&!last.n&&!last.sig){prsSet("off");return}
if(!navigator.onLine)return;
/* এই ডিভাইসের পুশ নিবন্ধন (account.js) ঠিক না থাকলে আগে সেটা, ১০ মিনিটে একবারের বেশি নয় */
if(typeof ps==="undefined"||ps.st!=="ok"){
var st=typeof ps!=="undefined"?ps.st:"";
if(st==="noauth"||st==="novapid"||st==="setup"||st==="fail"){prsSet(st==="fail"?"fail":st)}
else prsSet("wait");
if(typeof pushOn==="function"&&Date.now()>PRS_PUSHTRY){PRS_PUSHTRY=Date.now()+600000;pushOn()}
return}
if(Date.now()<PRS_RETRY)return;
var full=prsEvents(),sig=JSON.stringify(full),now=Date.now();
if(sig===last.sig&&now-(last.t||0)<12*3600000){prsSet(n?"ok":"off");return}
var ev=full.filter(function(e){return e.until>now-60000});
prsUpload(ev,sig,n)}

/* সেটিং বা টিক বদলের পর তাড়াতাড়ি পাঠানো: যেকোনো ক্লিক বা পছন্দ বদলের ১.৫ সেকেন্ড পর আবার দেখা */
function prsSoon(){clearTimeout(PRS_T);PRS_T=setTimeout(prsTick,1500)}
document.addEventListener("click",prsSoon,true);
document.addEventListener("change",prsSoon,true);
document.addEventListener("visibilitychange",function(){if(!document.hidden)prsTick()});
setInterval(prsTick,30000);
setTimeout(prsTick,6000);
