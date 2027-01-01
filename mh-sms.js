/* আমার কাজ · mh-sms.js — সব SMS একটা একটা করে pending, AI বিশ্লেষণ, অনুমোদনে হিসাব।
   Forwarder /api/sms → Supabase sms_inbox (প্রতিটি মেসেজ আলাদা সারি)।
   এখানে parser (বিকাশ/নগদ/রকেট/ব্যাংক, বাংলা সংখ্যাসহ) + Gemini বিশ্লেষণ (key থাকলে);
   রাজন "খাতায় তুলুন" দিলেই ওয়ালেটে এন্ট্রি, "বাদ দিন" দিলে pending থেকে মুছে যায়। */
function mhSmsBnDigits(s){return String(s||"").replace(/[০-৯]/g,function(d){return "০১২৩৪৫৬৭৮৯".indexOf(d)})}
function mhSmsParse(sender,body){
var s=String(sender||"").toLowerCase(),b=mhSmsBnDigits(body);
var wal=null;
if(/bkash|16247/.test(s)||/\bbkash\b/i.test(b))wal="bkash";
else if(/nagad/.test(s)||/\bnagad\b/i.test(b))wal="nagad";
else if(/roket|rocket|16216|dbbl/.test(s)||/\b(roket|rocket)\b/i.test(b))wal="rocket";
else if(/bank|islami|dutch|brac|city|eastern|pubali|sonali|janata|agrani|IFIC|UCB|AB ?Bank/i.test(s+" "+b))wal="bank";
function num(re){var m=b.match(re);return m?parseFloat(m[1].replace(/,/g,"")):null}
var M="([\\d,]+(?:\\.\\d{1,2})?)";
var fee=num(new RegExp("(?:Fee|Charge|Comm(?:ission)?)[:\\s]*(?:Tk\\.?|BDT|টাকা)\\s*"+M,"i"))||0;
var bal=num(new RegExp("(?:Balance|NetBal|Bal|A/C balance(?: is)?|available balance)[:\\s]*(?:Tk\\.?|BDT|টাকা)\\s*"+M,"i"));
var amt=num(new RegExp("Amount[:\\s]*(?:Tk\\.?|BDT|টাকা)\\s*"+M,"i"));
if(amt==null)amt=num(new RegExp("(?:received|sent|Cash[- ]?In|Cash[- ]?Out|Payment|Recharge|deposit(?:ed)?|credited|debited|withdrawn|transfer(?:red)?|Add Money|refund(?:ed)?|salary|paid|purchase)[^0-9]{0,30}(?:Tk\\.?|BDT|টাকা)\\s*"+M,"i"));
if(amt==null)amt=num(new RegExp(M+"\\s*টাকা","i"));
if(amt==null){ /* প্রথম টাকার অঙ্ক যেটা balance/fee নয় */
var re=new RegExp("(?:Tk\\.?|BDT|টাকা)\\s*"+M,"gi"),m;
while((m=re.exec(b))){var v=parseFloat(m[1].replace(/,/g,""));
var before=b.slice(Math.max(0,m.index-25),m.index);
if(/balance|netbal|fee|charge|comm/i.test(before))continue;
if(v>0){amt=v;break}}}
if(amt==null||!(amt>0))return null;
var trx=(b.match(/(?:TrxID|TxnID|TxnId|Txn ID|Transaction ID|Trans ID)[:\s]*([A-Za-z0-9]{6,24})/i)||[])[1]||"";
var dir=null;
if(/received|Cash[- ]?In|Money Received|deposit|credited|refund|salary|interest|Add Money|জমা|পেয়েছেন/i.test(b))dir="in";
else if(/sent|Send Money|Cash[- ]?Out|Payment|Recharge|Purchase|Money Sent|paid|transfer|debited|withdraw|খরচ|পাঠিয়েছেন|কাটা/i.test(b))dir="out";
if(!dir)return null;
if(!wal)wal="cash";
var who=(b.match(/(?:from|to|Sender:|Uddokta:|Customer:|A\/C)[:\s]*([0-9]{11,16})/i)||[])[1]||"";
return{wal:wal,dir:dir,amt:amt,fee:fee,bal:bal,trx:trx,who:who};
}
var mhSmsList=null;
function mhSmsFetch(cb){
if(typeof getToken!=="function"||!au){mhSmsList=[];cb&&cb();return}
getToken().then(function(tok){
if(!tok){mhSmsList=[];cb&&cb();return}
sbCall("/rest/v1/rpc/sms_list",{},tok).then(function(r){
var rows=(r.ok&&Array.isArray(r.j))?r.j:[];
/* একই TrxID/একই লেখা দুইবার এলে একটাই দেখাও (সার্ভারেও dedupe) */
var seen={};mhSmsList=rows.filter(function(x){
var p=mhSmsParse(x.sender,x.body);
var k=(p&&p.trx)?"t:"+p.trx:"b:"+x.sender+"|"+x.body;
if(seen[k])return false;seen[k]=1;return true});
mhSmsBadge();mhSmsAiQueue();
cb&&cb();
}).catch(function(){mhSmsList=[];cb&&cb()});
});
}
function mhSmsDone(id){
getToken().then(function(tok){if(tok)sbCall("/rest/v1/rpc/sms_done",{p_id:id},tok)});
mhSmsList=(mhSmsList||[]).filter(function(x){return x.id!==id});mhSmsBadge();
}
/* ---- AI বিশ্লেষণ: একটা একটা করে, ফলাফল এই ডিভাইসে জমা ---- */
function mhSmsAiCache(){try{return JSON.parse(localStorage.getItem("amarKajSmsAi")||"{}")}catch(e){return{}}}
var mhSmsAiBusy=false;
function mhSmsAiQueue(){
if(mhSmsAiBusy||typeof mhAiKey!=="function"||!mhAiKey())return;
var cache=mhSmsAiCache();
var next=(mhSmsList||[]).filter(function(x){return !cache[x.id]})[0];
if(!next)return;
mhSmsAiBusy=true;
var prompt="তুমি Life OS-এর SMS বিশ্লেষক। এই SMS পড়ে শুধু JSON দাও: {\"category\":\"বাংলা খাত, যেমন বাজার/যাতায়াত/রিচার্জ/বেতন/ধার ফেরত/অন্যান্য\",\"note\":\"ছোট বাংলা নোট\",\"isMoney\":true/false}\n"+
"টাকার লেনদেন না হলে (OTP/বিজ্ঞাপন/ব্যালেন্স জানা) isMoney false। অনুমানে সংখ্যা বানাবে না।\nপ্রেরক: "+(next.sender||"")+"\nSMS: "+String(next.body||"").slice(0,800);
fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(mhAiKey()),{
method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json"}})
}).then(function(r){return r.json()}).then(function(j){
var t=j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts&&j.candidates[0].content.parts[0].text;
var a=null;try{a=JSON.parse(t)}catch(e){}
var c=mhSmsAiCache();
c[next.id]=a&&typeof a==="object"?{category:String(a.category||"").slice(0,40),note:String(a.note||"").slice(0,120),isMoney:a.isMoney!==false}:{category:"",note:"",isMoney:true};
try{localStorage.setItem("amarKajSmsAi",JSON.stringify(c))}catch(e){}
}).catch(function(){}).then(function(){mhSmsAiBusy=false;mhSmsAiQueue();
if(typeof mhWalletDraw==="function"&&location.hash==="#money")mhWalletDraw()});
}
function mhSmsApprove(item,p){
var w=mhWalletData();
var names={bkash:"বিকাশ",nagad:"নগদ",rocket:"রকেট",bank:"ব্যাংক",cash:"SMS"};
var ai=mhSmsAiCache()[item.id]||{};
var walId=w.wal.some(function(x){return x.id===p.wal})?p.wal:"cash";
var note=(names[p.wal]||"")+" SMS"+(ai.note?" · "+ai.note:"")+(p.who?" · "+p.who:"")+(p.trx?" · "+p.trx:"");
var cat=ai.category||(p.dir==="in"?"SMS আয়":"SMS খরচ");
var today=mhToday();
w.fin.push({t:p.dir,c:"sms",cn:cat,a:p.amt,n:note,d:today,w:walId,trx:p.trx});
if(p.dir==="out"&&p.fee>0)w.fin.push({t:"out",c:"sms",cn:"SMS ফি",a:p.fee,n:note,d:today,w:walId,trx:p.trx});
mhSet("wallet",w);
mhSmsDone(item.id);
toast("খাতায় উঠেছে ✓");
mhWalletDraw();
}
function mhSmsBox(R){
var card=mhCard("SMS থেকে আসা হিসাব","সব মেসেজ · অনুমোদন দিলে খাতায় উঠবে");
var body=mhEl("div",null,"দেখা হচ্ছে…");card.appendChild(body);R.appendChild(card);
function draw(){
body.textContent="";
var list=mhSmsList||[];
if(!list.length){body.appendChild(mhEl("small",null,"নতুন মেসেজ নেই। টাকা এলে/গেলে এখানে দেখাবে।"));return}
var w=mhWalletData(),kh=mhKhataData(),bal=mhWalBalances(w,kh);
var names={bkash:"বিকাশ",nagad:"নগদ",rocket:"রকেট",bank:"ব্যাংক",cash:"SMS"};
var cache=mhSmsAiCache();
list.forEach(function(item){
var p=mhSmsParse(item.sender,item.body);
var ai=cache[item.id];
var row=mhEl("div","mh-sms-row");
if(!p||(ai&&ai.isMoney===false)){
row.appendChild(mhEl("div",null,(ai&&ai.isMoney===false?"🤖 টাকার লেনদেন নয়: ":"বোঝা যায়নি: ")+String(item.body||"").slice(0,160)));
var acts0=mhEl("div","acts");
acts0.appendChild(mhBtn("বাদ দিন","ghost",function(){mhSmsDone(item.id);draw()}));
row.appendChild(acts0);body.appendChild(row);return;
}
var dup=w.fin.some(function(f){return p.trx&&f.trx===p.trx});
var head=(names[p.wal]||p.wal)+" · "+(p.dir==="in"?"আয় ":"খরচ ")+mhMoney(p.amt)+(p.fee>0?" · ফি "+mhMoney(p.fee):"");
row.appendChild(mhEl("b",null,head));
var sub=[];
if(ai&&(ai.category||ai.note))sub.push("🤖 "+[ai.category,ai.note].filter(Boolean).join(" · "));
else if(typeof mhAiKey==="function"&&mhAiKey())sub.push("🤖 বিশ্লেষণ হচ্ছে…");
if(p.who)sub.push(p.who);
if(p.trx)sub.push(p.trx);
if(p.bal!=null&&bal[p.wal]!=null){
var after=(bal[p.wal]||0)+(p.dir==="in"?p.amt:-(p.amt+p.fee));
sub.push("মেসেজে ব্যালেন্স "+mhMoney(p.bal));
sub.push(Math.abs(after-p.bal)<0.01?"খাতার সাথে মিলবে ✓":"খাতায় হবে "+mhMoney(after)+" — মিলছে না, দেখে নিন");
}
if(dup)sub.push("এই TrxID আগেই খাতায় আছে");
row.appendChild(mhEl("small",null,sub.join(" · ")));
var acts=mhEl("div","acts");
if(!dup)acts.appendChild(mhBtn("খাতায় তুলুন","primary",function(){mhSmsApprove(item,p)}));
acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhSmsDone(item.id);draw()}));
row.appendChild(acts);
body.appendChild(row);
});
}
draw();mhSmsFetch(draw);
}
function mhSmsBadge(){
var a=document.querySelector('nav a[data-v="money"]');if(!a)return;
var b=a.querySelector(".bd");if(!b){b=document.createElement("span");b.className="bd";a.appendChild(b)}
var n=(mhSmsList||[]).length;
b.textContent=typeof Bn==="function"?Bn(n):n;b.hidden=!n;
}
setTimeout(function(){mhSmsFetch()},3000);
setInterval(function(){if(!document.hidden)mhSmsFetch()},60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)mhSmsFetch()});
