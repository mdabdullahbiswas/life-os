/* আমার কাজ · health.js (ধাপ ৫৪) — দীর্ঘদিন টিকিয়ে রাখা
   ১) সার্ভারে নিয়মিত ছোঁয়া: Supabase-এর বিনামূল্যের প্রকল্প এক সপ্তাহ ডেটাবেসে কাজ না হলে বিরতিতে (paused) চলে যায়
   ২) সার্ভার সাড়া না দিলে বোঝানো ও উদ্ধারের পথ দেখানো
   ৩) ৩০ দিনের বেশি ব্যাকআপ না নিলে "আজ" পাতায় নরম মনে করানো
   ৪) ফোনের ডেটা ব্রাউজার মুছে ফেলার ঝুঁকিতে আছে কিনা দেখানো */
var HLK="amar-kaj-lastok",HLS="amar-kaj-bksnooze",hlBusy=false,hlMsg="",hlDown=false,hlPers=null,hlLast=0;
function hlGet(k){try{return +localStorage.getItem(k)||0}catch(e){return 0}}
function hlSet(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}
/* সিঙ্ক বা সার্ভার থেকে আনা সফল হলে (storage.js, pull.js) এটা ডাকা হয় */
function srvOk(){var n=Date.now();hlDown=false;if(n-hlLast<60000)return;hlLast=n;hlSet(HLK,n);hlUI()}
function hlPing(manual){
if(hlBusy||!sbOk())return;
if(!navigator.onLine){if(manual){hlMsg="ইন্টারনেট নেই, ইন্টারনেট এলে আবার চাপুন।";hlUI()}return}
hlBusy=true;if(manual){hlMsg="পরীক্ষা চলছে…";hlUI()}
var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){try{if(ctl)ctl.abort()}catch(e){}},12000);
fetch(SB.url+"/rest/v1/tasks?select=id&limit=1",{headers:{apikey:SB.key},signal:ctl?ctl.signal:undefined}).then(function(r){
clearTimeout(tm);hlBusy=false;
if(r.status<500){hlDown=false;hlLast=0;srvOk();hlMsg=manual?"সার্ভার সাড়া দিচ্ছে।":"";hlUI()}
else{hlDown=true;logErr("সার্ভার সাড়া দেয় না",new Error("http"+r.status));hlMsg=manual?"সার্ভার ঠিকমতো সাড়া দিচ্ছে না (কোড "+r.status+")।":"";hlUI()}
}).catch(function(e){
clearTimeout(tm);hlBusy=false;
if(navigator.onLine){hlDown=true;logErr("সার্ভারে পৌঁছানো যায়নি",e)}
hlMsg=manual?(navigator.onLine?"সার্ভারে পৌঁছানো যায়নি।":"ইন্টারনেট নেই।"):"";hlUI()
})
}
function hlAuto(){if(document.hidden||!sbOk()||!navigator.onLine)return;if(Date.now()-hlGet(HLK)>86400000)hlPing(false)}
function hlDate(t){return new Date(t).toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"})}
function hlUI(){
var c=document.getElementById("hlCard");if(!c)return;c.textContent="";
function sm(t){var x=document.createElement("small");x.textContent=t;x.style.display="block";return x}
function row(a,b){var r=document.createElement("div");r.className="row";var l=document.createElement("span"),v=document.createElement("b");l.textContent=a;v.textContent=b;r.appendChild(l);r.appendChild(v);return r}
function bt(t,cl,fn){var b=document.createElement("button");b.type="button";b.className=cl;b.textContent=t;b.onclick=fn;return b}
var ok=hlGet(HLK),age=ok?Date.now()-ok:0;
c.appendChild(row("সার্ভার",!sbOk()?"সেটআপ নেই":hlDown?"সাড়া দিচ্ছে না":ok?"শেষ সাড়া "+hlDate(ok):"এখনো পরীক্ষা হয়নি"));
c.appendChild(sm(hlMsg||(!sbOk()?"সার্ভারের ঠিকানা বসানো নেই।":hlDown?"সার্ভারে পৌঁছানো যায়নি। ইন্টারনেট ঠিক থাকলে Supabase-এর বিনামূল্যের প্রকল্প বিরতিতে (paused) চলে গিয়ে থাকতে পারে। Supabase-এ গিয়ে প্রকল্প খুলে \"Restore project\" চাপুন। ডেটা এক বছর পর্যন্ত থাকে।":age>432000000?"৫ দিনের বেশি সার্ভারে ছোঁয়া পড়েনি। এক সপ্তাহ কাজ না হলে বিনামূল্যের প্রকল্প বিরতিতে চলে যায়। নিচের বোতাম চাপলেই চলবে।":"ঠিক আছে। অ্যাপ খুললে সার্ভারে নিজে থেকে ছোঁয়া পড়ে। এক সপ্তাহের বেশি অ্যাপ না খুললে প্রকল্প বিরতিতে যেতে পারে।")));
if(sbOk()){var a=document.createElement("div");a.className="acts";a.appendChild(bt("এখনই পরীক্ষা করুন","rs",function(){hlPing(true)}));if(hlDown){var l=document.createElement("a");l.href="https://supabase.com/dashboard";l.target="_blank";l.rel="noopener noreferrer";l.className="rs";l.style.cssText="text-decoration:none;display:inline-block;margin-top:8px;background:transparent;color:var(--text);border:1px solid var(--line)";l.textContent="Supabase খুলুন";a.appendChild(l)}c.appendChild(a)}
var old=!bk||Date.now()-bk>2592000000,r2=row("শেষ ব্যাকআপ",bk?hlDate(bk):"নেওয়া হয়নি");r2.style.marginTop="14px";c.appendChild(r2);
c.appendChild(sm(old&&tasks.length?"৩০ দিনের বেশি হয়েছে। বিনামূল্যের Supabase-এ নিজে থেকে ব্যাকআপ হয় না, তাই এই ফাইলই আপনার শেষ ভরসা।":"মাসে একবার ব্যাকআপ নেওয়ার অভ্যাস করুন।"));
var b2=document.createElement("div");b2.className="acts";b2.appendChild(bt("এখনই ব্যাকআপ নিন","rs",function(){bkDl();hlUI();hlNudge()}));c.appendChild(b2);
var r3=row("ফোনের ডেটা",hlPers===null?"…":hlPers?"স্থায়ী":"মুছতে পারে");r3.style.marginTop="14px";c.appendChild(r3);
c.appendChild(sm(hlPers===false?"ব্রাউজার জায়গা কমলে বা অনেকদিন না খুললে (আইফোনের Safari-তে ৭ দিন) এই ডেটা মুছে ফেলতে পারে। হোম স্ক্রিনে যোগ করা অ্যাপে ঝুঁকি কম। লগইন থাকলে ডেটা সার্ভার থেকে ফিরে আসে, না থাকলে ব্যাকআপ ফাইল লাগবে।":hlPers?"ব্রাউজার এই ডেটা নিজে থেকে মুছবে না।":"যাচাই হচ্ছে…"))
}
function hlNudge(){
var t=document.getElementById("today"),b=document.getElementById("bkBan");if(!t)return;
var need=loaded&&tasks.length>=3&&(!bk||Date.now()-bk>2592000000)&&Date.now()>hlGet(HLS);
if(!need){if(b)b.remove();return}
if(b)return;
b=document.createElement("div");b.className="banner";b.id="bkBan";b.setAttribute("role","status");
var p=document.createElement("p");p.textContent=bk?"শেষ ব্যাকআপের পর ৩০ দিনের বেশি হয়ে গেছে। এখন একটি ব্যাকআপ ফাইল নামিয়ে রাখবেন?":"এখনো কোনো ব্যাকআপ নেওয়া হয়নি। কাজগুলোর একটি ব্যাকআপ ফাইল নামিয়ে রাখবেন?";
var d=document.createElement("div");d.className="acts";
var n=document.createElement("button");n.type="button";n.className="ghost";n.textContent="পরে";n.onclick=function(){hlSet(HLS,Date.now()+604800000);b.remove()};
var y=document.createElement("button");y.type="button";y.className="primary";y.textContent="ব্যাকআপ নিন";y.onclick=function(){bkDl();hlUI();hlNudge()};
d.appendChild(n);d.appendChild(y);b.appendChild(p);b.appendChild(d);t.insertBefore(b,t.firstChild)
}
try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(function(v){hlPers=!!v;hlUI()}).catch(function(){hlPers=false;hlUI()});else hlPers=false}catch(e){hlPers=false}
document.addEventListener("visibilitychange",function(){if(!document.hidden){hlAuto();hlNudge()}});
addEventListener("online",hlAuto);
setInterval(hlNudge,60000);
setTimeout(function(){hlAuto();hlNudge();hlUI()},4000);
hlUI();
