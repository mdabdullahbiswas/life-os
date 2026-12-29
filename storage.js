/* আমার কাজ · storage.js — থিম, ফোনের ডাটাবেস (IndexedDB), সিঙ্কের অপেক্ষা-তালিকা ও সিঙ্ক কার্ড */
var root=document.documentElement,seg=document.getElementById("themeSeg"),cur="auto";
function paint(){
if(cur==="auto")root.removeAttribute("data-theme");else root.setAttribute("data-theme",cur);
seg.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.t===cur)});
}
seg.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;cur=b.dataset.t;paint();try{localStorage.setItem("amarKajTheme",JSON.stringify({t:cur}))}catch(e){}save()});
var db=null,loaded=false,saveT;setTimeout(function(){document.body.classList.remove("loading")},3000);
function idb(cb){try{var r=indexedDB.open("amar-kaj",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){cb(r.result)};r.onerror=function(){logErr("ডাটাবেস খোলা",r.error);cb(null)}}catch(e){logErr("ডাটাবেস খোলা",e);cb(null)}}
var outbox=[],snap={},sync={send:null},syncing=false;
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function sig(k){var c={};for(var p in k)if(p!=="u")c[p]=k[p];return JSON.stringify(c)}
function addOp(o){outbox=outbox.filter(function(x){return x.id!==o.id});outbox.push(o)}
function diffOps(){var seen={};tasks.forEach(function(k){if(!k.id)k.id=uid();seen[k.id]=1;var s=sig(k);if(snap[k.id]!==s){k.u=Date.now();snap[k.id]=s;addOp({id:k.id,ts:k.u,type:"upsert",task:JSON.parse(JSON.stringify(k))})}});
Object.keys(snap).forEach(function(id){if(!seen[id]){delete snap[id];addOp({id:id,ts:Date.now(),type:"delete"})}})}
function syncUI(){var c=document.getElementById("syncCard");if(!c)return;c.textContent="";var a=document.createElement("div");a.className="row";var s1=document.createElement("span");s1.textContent=navigator.onLine?"ইন্টারনেট আছে":"ইন্টারনেট নেই";var b=document.createElement("b");b.textContent=outbox.length?Bn(outbox.length)+"টি পরিবর্তন অপেক্ষায়":"অপেক্ষায় কোনো পরিবর্তন নেই";a.appendChild(s1);a.appendChild(b);var p=document.createElement("small");p.textContent=!au?"লগইন করলে পরিবর্তনগুলো সার্ভারে জমা হবে। আপাতত শুধু এই ফোনে আছে।":syncErr?"সার্ভারের সিঙ্ক সেটআপ অসম্পূর্ণ। সর্বশেষ supabase-sync.sql চালান, তারপর নিজে থেকে চলবে।":outbox.length?(navigator.onLine?"সার্ভারে পাঠানো হচ্ছে, না গেলে নিজে থেকে আবার চেষ্টা হবে।":"ইন্টারনেট এলে নিজে থেকে সার্ভারে চলে যাবে।"):lastSync?"শেষ সিঙ্ক: "+new Date(lastSync).toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"}):"সব পরিবর্তন সার্ভারে আছে।";c.appendChild(a);c.appendChild(p);if(au&&!syncErr&&typeof rtLive!=="undefined"&&rtLive){var q=document.createElement("small");q.textContent="তাৎক্ষণিক সংযোগ চালু: অন্য ডিভাইসের পরিবর্তন সঙ্গে সঙ্গে আসবে।";c.appendChild(q)}}
var su="",syncFail=0,syncNext=0,syncT=null,lastSync=0,syncErr="";
function seedSync(){if(!au||!au.uid||su===au.uid)return;tasks.forEach(function(k){if(!k.id)k.id=uid();addOp({id:k.id,ts:k.u||1,type:"upsert",task:JSON.parse(JSON.stringify(k))})});if(secTs)addOp({id:"__sec",ts:secTs,type:"upsert",task:{secs:JSON.parse(JSON.stringify(SECT))}});if(typeof dsSeedAll==="function")dsSeedAll();su=au.uid}
function trySync(){if(!loaded||syncing||!navigator.onLine||!sync.send||!au)return;seedSync();if(!outbox.length||Date.now()<syncNext)return;syncing=true;var batch=outbox.slice(0,100);sync.send(batch).then(function(acked){outbox=outbox.filter(function(o){return acked.indexOf(o.id+":"+o.ts)<0});syncing=false;syncFail=0;syncNext=0;syncErr="";lastSync=Date.now();save()}).catch(function(e){logErr("সার্ভারে সিঙ্ক",e);syncing=false;syncFail++;var w=Math.min(60000,2000*Math.pow(2,syncFail-1));syncNext=Date.now()+w;syncErr=e&&(e.message==="http404"||e.message==="http400")?"সেটআপ":"";clearTimeout(syncT);syncT=setTimeout(trySync,w+50);syncUI()})}
addEventListener("online",function(){syncNext=0;syncUI();trySync();pushOn()});addEventListener("offline",syncUI);
