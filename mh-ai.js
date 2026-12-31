/* আমার কাজ · mh-ai.js — Gemini AI সহকারী।
   বললে/লিখলে কাজ যোগ, খরচ/আয় বসানো, প্রশ্নের উত্তর।
   API key শুধু এই ডিভাইসে থাকে (amarKajGemKey), সিঙ্ক হয় না। */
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
function mhAiOpen(){
var old=document.getElementById("mhAiSheet");if(old)old.remove();
var sh=mhEl("div","mh-ai-sheet");sh.id="mhAiSheet";
var box=mhEl("div","mh-ai-box card");
box.appendChild(mhEl("b",null,"🤖 AI সহকারী"));
box.appendChild(mhEl("small",null,"বলুন বা লিখুন — যেমন: “আগামীকাল সকাল ৯টায় বাজার”, “আজ ২০০ টাকা খরচ বিকাশ থেকে”"));
var saved=mhAiKey();
var key=mhInput("password","Gemini API key বসান","");
if(saved){var kr=mhEl("div","acts");kr.appendChild(mhEl("small",null,"🔑 API key সংরক্ষিত আছে ✓ (সব ডিভাইসে সিঙ্ক হয়)"));
kr.appendChild(mhBtn("বদলান","ghost",function(){kr.replaceWith(mhField("নতুন API key",key))}));
box.appendChild(kr)}else box.appendChild(mhField("API key",key));
var ta=document.createElement("textarea");ta.rows=3;ta.placeholder="এখানে লিখুন…";
box.appendChild(ta);
var out=mhEl("div","mh-ai-out");box.appendChild(out);
var acts=mhEl("div","acts");
var mic=mhBtn("🎤 বলুন","ghost",function(){
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){out.textContent="এই ব্রাউজারে ভয়েস নেই, লিখে দিন";return}
var r=new SR();r.lang="bn-BD";r.onresult=function(e){ta.value=e.results[0][0].transcript};
r.onerror=function(){out.textContent="শোনা যায়নি, আবার বলুন"};r.start();out.textContent="শুনছি…";});
acts.appendChild(mic);
acts.appendChild(mhBtn("পাঠান","primary",function(){
var k=key.value.trim()||mhAiKey();
if(key.value.trim())mhAiSaveKey(key.value.trim())
if(!k){out.textContent="আগে Gemini API key বসান (aistudio.google.com থেকে ফ্রি)";return}
if(!ta.value.trim()){out.textContent="কিছু লিখুন বা বলুন";return}
out.textContent="ভাবছি…";mhAiAsk(k,ta.value.trim(),out);}));
acts.appendChild(mhBtn("বন্ধ","ghost",function(){sh.remove()}));
box.appendChild(acts);sh.appendChild(box);document.body.appendChild(sh);
sh.onclick=function(e){if(e.target===sh)sh.remove()};
}
function mhAiAsk(key,text,out){
var today=mhToday();
var ctx="";
try{var td=(typeof tasks!=="undefined"?tasks:[]).filter(function(t){return t.d===today}).map(function(t){return t.t}).join(", ");
var w0=mhWalletData(),bal=mhWalBalances(w0,mhKhataData());
ctx="আজকের কাজ: "+(td||"নেই")+"। ব্যালেন্স: "+w0.wal.map(function(x){return x.n+" "+mhMoney(bal[x.id]||0)}).join(", ")+"। "}catch(e){}
var prompt="তুমি Life OS অ্যাপের সহকারী। আজ "+today+"। "+ctx+"ব্যবহারকারী বলেছে: \""+text+"\"\n"+
"শুধু JSON দাও, অন্য কিছু নয়। আকার: {\"reply\":\"বাংলায় ছোট উত্তর\",\"actions\":[...]}\n"+
"action হতে পারে:\n"+
"{\"type\":\"task\",\"title\":\"কাজের নাম\",\"date\":\"YYYY-MM-DD\",\"time\":\"HH:MM বা খালি\"}\n"+
"{\"type\":\"money\",\"dir\":\"out বা in\",\"amount\":সংখ্যা,\"note\":\"বিবরণ\",\"wallet\":\"cash/bkash/nagad/rocket\"}\n"+
"{\"type\":\"khata\",\"person\":\"নাম\",\"dir\":\"give বা recv\",\"amount\":সংখ্যা}\n"+
"{\"type\":\"item\",\"name\":\"জিনিস\",\"end\":\"YYYY-MM-DD\"}\n"+
"{\"type\":\"birthday\",\"name\":\"নাম\",\"date\":\"MM-DD\"}\n"+
"কাজ যোগ/খরচের কথা না থাকলে actions খালি রাখো, reply-তে উত্তর দাও। তারিখ আপেক্ষিক হলে আজ থেকে হিসাব করো।";
fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(key),{
method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({contents:[{parts:[{text:prompt}]}],
generationConfig:{responseMimeType:"application/json"}})})
.then(function(r){return r.json()}).then(function(j){
var t=((j.candidates||[])[0]||{}).content;var raw=t&&t.parts&&t.parts[0]&&t.parts[0].text;
if(!raw){out.textContent="AI উত্তর দেয়নি: "+((j.error&&j.error.message)||"key ঠিক আছে কিনা দেখুন");return}
var o;try{o=JSON.parse(raw)}catch(e){out.textContent=raw;return}
var done=[];
(o.actions||[]).forEach(function(a){
if(a.type==="task"&&a.title&&typeof tasks!=="undefined"){
tasks.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:a.title,s:"personal",
d:a.date||today,tm:a.time||"",rm:a.time?"10":"",rep:"once",wd:[],c:today,u:Date.now()});
if(typeof save==="function")save();if(typeof render==="function")render();
done.push("কাজ যোগ: "+a.title);}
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
});
out.textContent=(o.reply||"")+(done.length?"\n✓ "+done.join("\n✓ "):"");
}).catch(function(){out.textContent="ইন্টারনেট সমস্যা, আবার চেষ্টা করুন"});
}
setTimeout(function(){
var b=document.createElement("button");b.className="mh-ai-fab";b.textContent="🤖 AI";
b.title="AI সহকারী";b.onclick=mhAiOpen;document.body.appendChild(b);
},1500);
