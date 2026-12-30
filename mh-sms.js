/* আমার কাজ · mh-sms.js — বিকাশ/নগদ/রকেট SMS থেকে অটো হিসাব।
   ফোনের SMS Forwarder শুধু এই তিন প্রেরকের মেসেজ /api/sms-এ পাঠায়,
   সেখান থেকে Supabase-এ জমে। এখানে মেসেজ পড়ে যাচাই বাক্সে দেখায়;
   রাজন অনুমোদন দিলে ওয়ালেটে এন্ট্রি বসে। TrxID দিয়ে ডুপ্লিকেট ঠেকানো। */
function mhSmsParse(sender,body){
var s=String(sender||"").toLowerCase(),b=String(body||"");
var wal=null;
if(/bkash|16247/.test(s))wal="bkash";
else if(/nagad/.test(s))wal="nagad";
else if(/roket|rocket|16216|dbbl/.test(s))wal="rocket";
else if(/bkash/i.test(b))wal="bkash";
else if(/nagad/i.test(b))wal="nagad";
else if(/rocket/i.test(b))wal="rocket";
if(!wal)return null;
function num(re){var m=b.match(re);return m?parseFloat(m[1].replace(/,/g,"")):null}
var amt=num(/Amount:?\s*(?:Tk\.?|BDT)?\s*([\d,]+\.\d{2})/i);
if(amt==null)amt=num(/(?:received|sent|Cash In|Cash Out|Payment|Recharge|deposit of|Money Received|Money Sent)[^0-9]{0,20}(?:Tk\.?|BDT)?\s*([\d,]+\.\d{2})/i);
if(amt==null)amt=num(/(?:Tk\.?|BDT)\s*([\d,]+\.\d{2})/i);
if(amt==null||!(amt>0))return null;
var fee=num(/(?:Fee|Comm(?:ission)?):?\s*(?:Tk\.?|BDT)?\s*([\d,]+\.\d{2})/i)||0;
var bal=num(/(?:Balance|NetBal):?\s*(?:Tk\.?|BDT)?\s*([\d,]+\.\d{2})/i);
var trx=(b.match(/(?:TrxID|TxnID|TxnId)[:\s]*([A-Za-z0-9]{6,20})/)||[])[1]||"";
var dir=null;
if(/received|Cash[- ]?In|Money Received|deposit/i.test(b))dir="in";
else if(/sent|Send Money|Cash Out|Payment|Recharge|Purchase|Money Sent|paid|transferred|debited/i.test(b))dir="out";
if(!dir)return null;
var who=(b.match(/(?:from|to|Sender:|Uddokta:|Customer:)\s*([0-9]{11,13})/i)||[])[1]||"";
return{wal:wal,dir:dir,amt:amt,fee:fee,bal:bal,trx:trx,who:who};
}
var mhSmsList=null;
function mhSmsFetch(cb){
if(typeof getToken!=="function"||!au){mhSmsList=[];cb&&cb();return}
getToken().then(function(tok){
if(!tok){mhSmsList=[];cb&&cb();return}
sbCall("/rest/v1/rpc/sms_list",{},tok).then(function(r){
mhSmsList=(r.ok&&Array.isArray(r.j))?r.j:[];
mhSmsBadge();
cb&&cb();
}).catch(function(){mhSmsList=[];cb&&cb()});
});
}
function mhSmsDone(id){
getToken().then(function(tok){if(tok)sbCall("/rest/v1/rpc/sms_done",{p_id:id},tok)});
mhSmsList=(mhSmsList||[]).filter(function(x){return x.id!==id});mhSmsBadge();
}
function mhSmsApprove(item,p){
var w=mhWalletData();
var names={bkash:"বিকাশ",nagad:"নগদ",rocket:"রকেট"};
var note=(names[p.wal]||"")+" SMS"+(p.who?" · "+p.who:"")+(p.trx?" · "+p.trx:"");
var today=mhToday();
if(p.dir==="in"){
w.fin.push({t:"in",c:"sms",cn:"SMS আয়",a:p.amt,n:note,d:today,w:p.wal,trx:p.trx});
}else{
w.fin.push({t:"out",c:"sms",cn:"SMS খরচ",a:p.amt,n:note,d:today,w:p.wal,trx:p.trx});
if(p.fee>0)w.fin.push({t:"out",c:"sms",cn:"SMS ফি",a:p.fee,n:note,d:today,w:p.wal,trx:p.trx});
}
mhSet("wallet",w);
mhSmsDone(item.id);
toast("খাতায় উঠেছে ✓");
mhWalletDraw();
}
function mhSmsBox(R){
var card=mhCard("SMS থেকে আসা হিসাব","বিকাশ · নগদ · রকেট");
var body=mhEl("div",null,"দেখা হচ্ছে…");card.appendChild(body);R.appendChild(card);
function draw(){
body.textContent="";
var list=mhSmsList||[];
if(!list.length){body.appendChild(mhEl("small",null,"নতুন মেসেজ নেই। টাকা এলে/গেলে এখানে দেখাবে।"));return}
var w=mhWalletData(),kh=mhKhataData(),bal=mhWalBalances(w,kh);
var names={bkash:"বিকাশ",nagad:"নগদ",rocket:"রকেট"};
list.forEach(function(item){
var p=mhSmsParse(item.sender,item.body);
var row=mhEl("div","mh-sms-row");
if(!p){
row.appendChild(mhEl("div",null,"বোঝা যায়নি: "+String(item.body||"").slice(0,120)));
var acts0=mhEl("div","acts");
acts0.appendChild(mhBtn("বাদ দিন","ghost",function(){mhSmsDone(item.id);draw()}));
row.appendChild(acts0);body.appendChild(row);return;
}
var dup=w.fin.some(function(f){return p.trx&&f.trx===p.trx});
var head=(names[p.wal]||p.wal)+" · "+(p.dir==="in"?"আয় ":"খরচ ")+mhMoney(p.amt)+(p.fee>0?" · ফি "+mhMoney(p.fee):"");
row.appendChild(mhEl("b",null,head));
var sub=[];
if(p.who)sub.push(p.who);
if(p.trx)sub.push(p.trx);
if(p.bal!=null){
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

/* হিসাব বাটনে নতুন SMS-এর সংখ্যা; অ্যাপ খোলা থাকলে প্রতি মিনিটে খোঁজে */
function mhSmsBadge(){
var a=document.querySelector('nav a[data-v="money"]');if(!a)return;
var b=a.querySelector(".bd");if(!b){b=document.createElement("span");b.className="bd";a.appendChild(b)}
var n=(mhSmsList||[]).length;
b.textContent=typeof Bn==="function"?Bn(n):n;b.hidden=!n;
}
setTimeout(function(){mhSmsFetch()},3000);
setInterval(function(){if(!document.hidden)mhSmsFetch()},60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)mhSmsFetch()});
