/* আমার কাজ · mh-wallet.js — ওয়ালেট ও খাতা (MyHayat hisab/invoice থেকে)
   শিটের হিসাব (#money) আগের মতোই; এখানে MyHayat-এর ওয়ালেট হিসাব:
   হাতে/বিকাশ/নগদ/রকেট/জমা, ট্রান্সফার।
   খাতা: মানুষভিত্তিক লেনদেন, বিবরণী, প্রিন্ট/শেয়ার, হিসাব মিটিয়ে দেওয়া।
   টাকার অঙ্ক Latin সংখ্যায় (MyHayat হিসাবের নিয়ম)। */
var MH_WAL_DEF=[
{id:"cash",n:"হাতে",k:"cash",c:"#b8892b",o:0},
{id:"bkash",n:"বিকাশ",k:"bkash",c:"#e2136e",o:0},
{id:"nagad",n:"নগদ",k:"nagad",c:"#ee4023",o:0},
{id:"rocket",n:"রকেট",k:"rocket",c:"#8c3494",o:0},
{id:"save",n:"জমা",k:"save",c:"#0f9f7a",o:0}];
var mhWalEdit=null,mhWalType="out",mhKhataSel="",mhKhataFilter="all",mhKhataEdit=null;
function mhWalletData(){
var o=mhGet("wallet",{});
if(!Array.isArray(o.wal)||!o.wal.length)o.wal=JSON.parse(JSON.stringify(MH_WAL_DEF));
if(!Array.isArray(o.fin))o.fin=[];if(!Array.isArray(o.tf))o.tf=[];
if(!o.goal)o.goal={n:"",a:0};
if(!o.open)o.open={job:0,edu:0};
return o;
}
function mhKhataData(){var o=mhGet("khata",{});if(!Array.isArray(o.led))o.led=[];if(!o.ppl)o.ppl={};return o}
function mhWalBalances(w,kh){
var bal={};w.wal.forEach(function(x){bal[x.id]=+x.o||0});
function add(id,amt){if(bal[id]==null)bal[id]=0;bal[id]+=amt}
w.fin.forEach(function(f){if(f.hist)return;add(f.w||"cash",(f.t==="in"?1:-1)*(+f.a||0))});
(kh.led||[]).forEach(function(e){if(!e.hs)return;var out=e.t==="give"||e.t==="repay";add(e.w||"cash",(out?-1:1)*(+e.a||0))});
w.tf.forEach(function(t){add(t.from,-(+t.a||0));add(t.to,+(+t.a||0))});
return bal;
}
function mhWalletOpen(){mhWalletDraw()}
function mhWalletDraw(){
var R=document.getElementById("walletRoot");if(!R)return;R.textContent="";
var w=mhWalletData(),kh=mhKhataData();
var bal=mhWalBalances(w,kh);
var total=w.wal.reduce(function(s,x){return s+(bal[x.id]||0)},0);
var month=mhToday().slice(0,7);
var mIn=0,mOut=0;w.fin.forEach(function(f){if(!f.hist&&(f.d||"").slice(0,7)===month){if(f.t==="in")mIn+=+f.a||0;else mOut+=+f.a||0}});
var hero=mhCard(null,"সব ওয়ালেট মিলিয়ে");hero.classList.add("mh-hero");
var tot=mhEl("div","mh-total"+(w.hide?" mh-blur":""),mhMoney(total));hero.appendChild(tot);
hero.appendChild(mhEl("small",null,"এ মাসে আয় "+mhMoney(mIn)+" · খরচ "+mhMoney(mOut)));
var hacts=mhEl("div","acts");
hacts.appendChild(mhBtn(w.hide?"অঙ্ক দেখান":"অঙ্ক লুকান","ghost",function(){w.hide=w.hide?0:1;mhSet("wallet",w);mhWalletDraw()}));
hero.appendChild(hacts);
var grid=mhEl("div","mh-wal-grid");
w.wal.filter(function(x){return!x.h}).forEach(function(x){
var t=mhEl("button","mh-wal-tile");t.type="button";
var dot=mhEl("span","mh-wal-dot");dot.style.background=x.c||"var(--accent)";dot.innerHTML=mhWalIcon(x.id);
t.appendChild(dot);t.appendChild(mhEl("b",null,x.n));
var amt=mhEl("span","mh-wal-amt"+((bal[x.id]||0)<0?" mh-neg":"")+(w.hide?" mh-blur":""),mhMoney(bal[x.id]||0));t.appendChild(amt);
t.onclick=function(){amt.classList.remove("mh-blur");setTimeout(function(){if(w.hide)amt.classList.add("mh-blur")},5000)};
grid.appendChild(t)});
hero.appendChild(grid);R.appendChild(hero);
if(typeof mhSmsBox==="function")mhSmsBox(R);
mhUnified(R,w,kh);
R.appendChild(mhWalForm(w));
R.appendChild(mhWalManage(w,bal));
if(w.tf.length){mhHead(R,"ট্রান্সফার");
w.tf.slice().reverse().slice(0,10).forEach(function(t){
var from=w.wal.find(function(x){return x.id===t.from}),to=w.wal.find(function(x){return x.id===t.to});
R.appendChild(mhCard((from?from.n:t.from)+" → "+(to?to.n:t.to),mhDateBn(t.d)+(t.fee?" · চার্জ "+mhMoney(t.fee):"")+(t.n?" · "+t.n:"")+" · "+mhMoney(t.a)))})}
var csv=mhCard("রপ্তানি");csv.appendChild(mhBtn("CSV নামান","ghost",function(){mhWalCsv(w)}));R.appendChild(csv);
}
function mhWalForm(w){
var editing=mhWalEdit!=null?w.fin[mhWalEdit]:null;
var c=mhCard(editing?"হিসাব বদলান":"নতুন হিসাব");
c.appendChild(mhSeg([["out","খরচ"],["in","আয়"],["tf","ট্রান্সফার"]],mhWalType,function(v){mhWalType=v;mhWalletDraw()}));
var amt=mhInput("text","টাকা",editing?editing.a:"");amt.inputMode="decimal";
var cat=mhInput("text","ক্যাটাগরি (যেমন: খাবার)",editing?(editing.cn||""):"");
var note=mhInput("text","বিবরণ (ঐচ্ছিক)",editing?(editing.n||""):"");
var date=mhInput("date","",editing?editing.d:mhToday());
var walSel=mhSelect(w.wal.map(function(x){return[x.id,x.n]}),editing?(editing.w||"cash"):"cash");
var purpose=mhSelect([["","সাধারণ"],["edu","পড়াশোনা"],["job","চাকরি"]],editing?(editing.p||""):"");
if(mhWalType==="tf"){
var from=mhSelect(w.wal.map(function(x){return[x.id,x.n]}),"cash");
var to=mhSelect(w.wal.map(function(x){return[x.id,x.n]}),w.wal[1]?w.wal[1].id:"cash");
var fee=mhInput("text","চার্জ (ঐচ্ছিক — যেমন ক্যাশ-আউট ফি)");fee.inputMode="decimal";
c.appendChild(mhField("কোন ওয়ালেট থেকে",from));c.appendChild(mhField("কোন ওয়ালেটে",to));
c.appendChild(mhField("টাকা",amt));c.appendChild(mhField("চার্জ",fee));c.appendChild(mhField("তারিখ",date));c.appendChild(mhField("বিবরণ",note));
c.appendChild(mhBtn("ট্রান্সফার করুন","primary",function(){
var a=mhNum(amt.value);if(a<=0){toast("টাকার অঙ্ক লিখুন");return}
if(from.value===to.value){toast("দুই ওয়ালেট আলাদা হতে হবে");return}
var id=mhId("tf"),f=mhNum(fee.value);
w.tf.push({id:id,from:from.value,to:to.value,a:a,fee:f,d:date.value||mhToday(),n:note.value.trim()});
if(f>0)w.fin.push({t:"out",c:"o",cn:"ট্রান্সফার চার্জ",a:f,n:"",d:date.value||mhToday(),w:from.value,tid:id});
if(mhSet("wallet",w)){toast("ট্রান্সফার হয়েছে");mhWalletDraw()}}));
return c;
}
c.appendChild(mhField("টাকা",amt));c.appendChild(mhField("ক্যাটাগরি",cat));
c.appendChild(mhField("ওয়ালেট",walSel));c.appendChild(mhField("খাত",purpose));
c.appendChild(mhField("তারিখ",date));c.appendChild(mhField("বিবরণ",note));
var acts=mhEl("div","acts");
if(editing)acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhWalEdit=null;mhWalletDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
var a=mhNum(amt.value);if(a<=0){toast("টাকার অঙ্ক লিখুন");return}
var out={t:mhWalType,c:"o",cn:cat.value.trim()||(mhWalType==="in"?"আয়":"খরচ"),a:a,n:note.value.trim(),d:date.value||mhToday(),w:walSel.value};
if(purpose.value)out.p=purpose.value;
if(editing)w.fin[mhWalEdit]=out;else w.fin.push(out);
mhWalEdit=null;
if(mhSet("wallet",w)){toast("সংরক্ষণ হয়েছে");mhWalletDraw()}}));
c.appendChild(acts);return c;
}

/* ব্যালেন্স মিলানো: আসল ব্যালেন্স লিখলেই পার্থক্য "হিসাব মিলানো" এন্ট্রি হয়ে বসে */
/* ব্যালেন্স মিলান + ওয়ালেট সাজান — এক কার্ডে, ভাঁজ করা থাকে */
function mhWalManage(w,bal){
var x=mhExtra(),last=x.reconDay||"",days=last?mhDaysBetween(last,mhToday()):null;
var c=mhEl("details","card mh-fold");
var sum=mhEl("summary",null,"⚙️ ব্যালেন্স মিলান ও ওয়ালেট সাজান");
c.appendChild(sum);
c.appendChild(mhEl("small",null,last?("শেষ ব্যালেন্স মিলিয়েছেন "+mhDateBn(last)+" ("+mhBn(days)+" দিন আগে)"):"আসল ব্যালেন্স লিখে মিলান চাপলেই গরমিল মিলে যাবে"));
w.wal.forEach(function(y){
var row=mhRow(y.n,mhMoney(bal[y.id]||0),y.h?"লুকানো":"");row.classList.add("mh-wal-row");
var inp=mhInput("text","আসলে কত আছে");inp.inputMode="decimal";inp.className="mh-mini";
row.appendChild(inp);
row.appendChild(mhBtn("মিলান","rs",function(){
if(inp.value.trim()===""){toast("আসলে কত আছে লিখুন");return}
var real=mhNum(inp.value),diff=Math.round((real-(bal[y.id]||0))*100)/100;
var e=mhExtra();e.reconDay=mhToday();mhExtraSave(e);
if(Math.abs(diff)<0.01){toast(y.n+"-এর ব্যালেন্স ঠিকই আছে ✓");mhWalletDraw();return}
w.fin.push({t:diff>0?"in":"out",c:"recon",cn:"হিসাব মিলানো",a:Math.abs(diff),
n:y.n+" ব্যালেন্স মিলানো ("+mhMoney(bal[y.id]||0)+" → "+mhMoney(real)+")",d:mhToday(),w:y.id});
if(mhSet("wallet",w)){toast(y.n+" মিলে গেছে ✓");mhWalletDraw()}}));
row.appendChild(mhBtn(y.h?"দেখান":"লুকান","rs",function(){
if(!y.h&&w.wal.filter(function(z){return!z.h}).length<=1){toast("অন্তত একটা ওয়ালেট দেখাতে হবে");return}
y.h=y.h?0:1;mhSet("wallet",w);mhWalletDraw()}));
if(y.id!=="cash")row.appendChild(mhBtn("মুছুন","rs",function(){
if(!confirm(y.n+" ওয়ালেট মুছে ফেলবেন?"))return;
w.wal=w.wal.filter(function(z){return z.id!==y.id});mhSet("wallet",w);mhWalletDraw()}));
c.appendChild(row)});
var nn=mhInput("text","নাম (যেমন: ব্যাংক)"),nb=mhInput("text","এখন কত আছে");nb.inputMode="decimal";
c.appendChild(mhField("নতুন ওয়ালেট",nn));c.appendChild(mhField("শুরুর ব্যালেন্স",nb));
c.appendChild(mhBtn("ওয়ালেট যোগ করুন","primary",function(){
var name=nn.value.trim();if(!name){toast("ওয়ালেটের নাম লিখুন");return}
if(w.wal.some(function(y){return y.n===name})){toast("এই নামের ওয়ালেট আগেই আছে");return}
w.wal.push({id:"w"+Date.now().toString(36),n:name.slice(0,20),k:"bank",c:"hsl("+(name.length*47%360)+" 52% 46%)",o:mhNum(nb.value)});
if(mhSet("wallet",w)){toast("ওয়ালেট যোগ হয়েছে");mhWalletDraw()}}));
return c;
}
function mhDownload(name,content,type){
var b=new Blob([content],{type:type||"text/plain;charset=utf-8"}),u=URL.createObjectURL(b),a=document.createElement("a");
a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},1000);
}
function mhWalCsv(w){
var rows=[["date","type","category","amount","note","wallet","purpose"]];
w.fin.forEach(function(f){rows.push([f.d,f.t,f.cn||f.c||"",f.a,f.n||"",f.w||"cash",f.p||""])});
w.tf.forEach(function(t){rows.push([t.d,"transfer",t.from+"->"+t.to,t.a,t.n||"","",""])});
var csv="\ufeff"+rows.map(function(r){return r.map(function(x){return'"'+String(x==null?"":x).replace(/"/g,'""')+'"'}).join(",")}).join("\n");
mhDownload("wallet.csv",csv,"text/csv;charset=utf-8");toast("CSV নামানো হয়েছে");
}

/* খাতা */
function mhKhataBal(kh,name){
var s=0;kh.led.forEach(function(e){if(e.p!==name)return;var give=e.t==="give"||e.t==="owe";s+=(give?1:-1)*(+e.a||0)});return Math.round(s*100)/100;
}
function mhKhataOpen(){mhKhataDraw()}
function mhKhataDraw(){
var R=document.getElementById("khataRoot");if(!R)return;R.textContent="";
var kh=mhKhataData(),w=mhWalletData();
var names=Object.keys(kh.ppl||{});
kh.led.forEach(function(e){if(e.p&&names.indexOf(e.p)<0)names.push(e.p)});
var recv=0,pay=0;names.forEach(function(n){var b=mhKhataBal(kh,n);if(b>0)recv+=b;else pay+=-b});
var hero=mhCard(null,"আমি পাব "+mhMoney(recv)+" · আমি দেব "+mhMoney(pay));
hero.classList.add("mh-hero");hero.appendChild(mhBtn("＋ নতুন লেনদেন","primary",function(){mhKhataEdit={};mhKhataDraw()}));
R.appendChild(hero);
if(mhKhataEdit!==null)R.appendChild(mhKhataForm(kh,w));
var q=mhInput("search","নাম বা ফোন দিয়ে খুঁজুন");q.id="mhKhataQ";R.appendChild(q);
var chips=mhEl("div","chips");
[["all","সবাই"],["recv","আমি পাব"],["pay","আমি দেব"],["done","মিটে গেছে"]].forEach(function(f){
var b=mhBtn(f[1],"",function(){mhKhataFilter=f[0];mhKhataDraw()});if(mhKhataFilter===f[0])b.setAttribute("aria-pressed","true");chips.appendChild(b)});
R.appendChild(chips);
var list=mhEl("div");R.appendChild(list);
function drawList(){
list.textContent="";var needle=q.value.trim().toLowerCase();
var people=names.filter(function(n){
var b=mhKhataBal(kh,n);
if(mhKhataFilter==="recv"&&b<=0)return false;
if(mhKhataFilter==="pay"&&b>=0)return false;
if(mhKhataFilter==="done"&&Math.abs(b)>0.005)return false;
if(needle&&n.toLowerCase().indexOf(needle)<0&&String((kh.ppl[n]||{}).ph||"").indexOf(needle)<0)return false;
return true}).sort(function(a,b){return Math.abs(mhKhataBal(kh,b))-Math.abs(mhKhataBal(kh,a))});
if(!people.length){list.appendChild(mhEmpty("কেউ নেই"));return}
people.forEach(function(n){var b=mhKhataBal(kh,n);
var c=mhEl("button","card mh-person");c.type="button";
var tx=mhEl("span","mh-person-tx");tx.appendChild(mhEl("b",null,n));
tx.appendChild(mhEl("small",null,(kh.ppl[n]&&kh.ppl[n].ph?kh.ppl[n].ph+" · ":"")+(Math.abs(b)<0.005?"হিসাব মিটেছে":b>0?"আমি পাব "+mhMoney(b):"আমি দেব "+mhMoney(-b))));
c.appendChild(tx);c.appendChild(mhEl("span","mh-person-go","বিবরণী ›"));
c.onclick=function(){mhKhataSel=n;mhKhataDraw();window.scrollTo(0,document.body.scrollHeight)};
list.appendChild(c)});
}
q.oninput=drawList;drawList();
if(mhKhataSel&&names.indexOf(mhKhataSel)>=0)R.appendChild(mhKhataPerson(kh,w,mhKhataSel));
var tools=mhCard("রপ্তানি");
var tacts=mhEl("div","acts");
tacts.appendChild(mhBtn("CSV নামান","ghost",function(){
var rows=[["date","person","type","amount","note"]];
kh.led.forEach(function(e){rows.push([e.d,e.p,e.t,e.a,e.n||""])});
mhDownload("khata.csv","\ufeff"+rows.map(function(r){return r.map(function(x){return'"'+String(x==null?"":x).replace(/"/g,'""')+'"'}).join(",")}).join("\n"),"text/csv;charset=utf-8")}));
tacts.appendChild(mhBtn("ব্যাকআপ নামান","ghost",function(){mhDownload("khata-backup.json",JSON.stringify({led:kh.led,ppl:kh.ppl},null,2),"application/json")}));
tools.appendChild(tacts);R.appendChild(tools);
}
function mhKhataForm(kh,w){
var e=mhKhataEdit||{},isNew=!e.id;
var c=mhCard(isNew?"নতুন লেনদেন":"লেনদেন বদলান");
var dir=(e.t==="recv"||e.t==="repay")?"recv":"give";
c.appendChild(mhSeg([["give","আমি দিলাম"],["recv","সে দিল"]],dir,function(v){dir=v}));
var name=mhInput("text","নাম",e.p||mhKhataSel||"");
var dl=document.createElement("datalist");dl.id="mhKhataNames";
Object.keys(kh.ppl||{}).forEach(function(n){var o=document.createElement("option");o.value=n;dl.appendChild(o)});
name.setAttribute("list","mhKhataNames");
var phone=mhInput("tel","ফোন (ঐচ্ছিক)",e.p&&kh.ppl[e.p]?kh.ppl[e.p].ph||"":"");
var date=mhInput("date","",e.d||mhToday());
c.appendChild(mhField("নাম",name));c.appendChild(dl);c.appendChild(mhField("ফোন",phone));c.appendChild(mhField("তারিখ",date));
var itemsBox=mhEl("div");c.appendChild(itemsBox);
var itemRows=[];
function addItemRow(n,a){
var row=mhEl("div","mh-item-row");
var ni=mhInput("text","বাবদ",n||""),ai=mhInput("text","টাকা",a||"");ai.inputMode="decimal";
var del=mhBtn("✕","rs",function(){row.remove();itemRows=itemRows.filter(function(r){return r.row!==row});paintTotal()});
row.appendChild(ni);row.appendChild(ai);row.appendChild(del);itemsBox.appendChild(row);
itemRows.push({row:row,n:ni,a:ai});ni.oninput=ai.oninput=paintTotal;
}
var total=mhEl("p","mh-amt","মোট "+mhMoney(0));
function paintTotal(){var s=itemRows.reduce(function(x,r){return x+mhNum(r.a.value)},0);total.textContent="মোট "+mhMoney(s)}
addItemRow(e.n||"",e.a||"");paintTotal();
c.appendChild(mhBtn("＋ আরেকটা বাবদ","ghost",function(){addItemRow("","")}));
c.appendChild(total);
var hsWrap=mhEl("label","mh-check");var hs=document.createElement("input");hs.type="checkbox";hs.checked=e.hs!==0;
hsWrap.appendChild(hs);hsWrap.appendChild(mhEl("span",null,"আয়-খরচের হিসাবেও রাখুন (ওয়ালেটে গণনা হবে)"));c.appendChild(hsWrap);
var walSel=mhSelect(w.wal.map(function(x){return[x.id,x.n]}),e.w||"cash");
c.appendChild(mhField("ওয়ালেট",walSel));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhKhataEdit=null;mhKhataDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
var nm=name.value.trim();if(!nm){toast("নাম লিখুন");return}
var rows=itemRows.map(function(r){return{n:r.n.value.trim(),a:mhNum(r.a.value)}}).filter(function(r){return r.a>0});
if(!rows.length){toast("টাকার অঙ্ক লিখুন");return}
kh.ppl[nm]=kh.ppl[nm]||{};if(phone.value.trim())kh.ppl[nm].ph=phone.value.trim();
rows.forEach(function(r,i){
if(!isNew&&i===0){e.p=nm;e.t=dir;e.a=r.a;e.d=date.value||mhToday();e.n=r.n;e.hs=hs.checked?1:0;e.w=walSel.value}
else kh.led.push({id:mhId("ld"),p:nm,t:dir,a:r.a,d:date.value||mhToday(),n:r.n,hs:hs.checked?1:0,w:walSel.value})});
mhKhataSel=nm;mhKhataEdit=null;
if(mhSet("khata",kh)){toast("সংরক্ষণ হয়েছে");mhKhataDraw()}}));
c.appendChild(acts);return c;
}
function mhKhataPerson(kh,w,name){
var wrap=mhEl("div");
var entries=kh.led.filter(function(e){return e.p===name}).slice().sort(function(a,b){return(a.d||"")<(b.d||"")?-1:1});
var bal=mhKhataBal(kh,name);
mhHead(wrap,name+"-এর খাতা");
var paper=mhEl("div","card mh-paper");paper.id="mhPaper";
var myName=mhInput("text","আমার নাম",kh.myName||"");
paper.appendChild(mhEl("b",null,"হিসাব বিবরণী"));
paper.appendChild(mhEl("small",null,(kh.myName?kh.myName+" · ":"")+name+((kh.ppl[name]||{}).ph?" · "+kh.ppl[name].ph:"")+" · "+mhDateBn(mhToday())));
var table=mhEl("table","mh-table");
var thead=mhEl("tr");["তারিখ","বাবদ","আমি দিয়েছি","আপনি দিয়েছেন"].forEach(function(h){thead.appendChild(mhEl("th",null,h))});table.appendChild(thead);
var run=0;
entries.forEach(function(e){var give=e.t==="give"||e.t==="owe";run+=(give?1:-1)*(+e.a||0);
var tr=mhEl("tr");tr.appendChild(mhEl("td",null,mhDateBn(e.d)));tr.appendChild(mhEl("td",null,e.n||"—"));
tr.appendChild(mhEl("td",null,give?mhMoney(e.a):""));tr.appendChild(mhEl("td",null,give?"":mhMoney(e.a)));table.appendChild(tr)});
paper.appendChild(table);
paper.appendChild(mhEl("p","mh-amt",Math.abs(bal)<0.005?"হিসাব মিটেছে, জাযাকাল্লাহু খাইরান":bal>0?"আমি পাব "+mhMoney(bal):"আমি দেব "+mhMoney(-bal)));
wrap.appendChild(paper);
var setCard=mhCard("বিবরণী সাজান");
setCard.appendChild(mhField("আমার নাম",myName));
setCard.appendChild(mhBtn("নাম সংরক্ষণ","ghost",function(){kh.myName=myName.value.trim();mhSet("khata",kh);mhKhataDraw()}));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("মেমো ছবি শেয়ার","primary",function(){mhKhataShareImage(kh,name,entries,bal,"share")}));
acts.appendChild(mhBtn("মেমো ছবি নামান","ghost",function(){mhKhataShareImage(kh,name,entries,bal,"download")}));
acts.appendChild(mhBtn("লেখা শেয়ার","ghost",function(){
var txt="হিসাব বিবরণী — "+name+"\n"+entries.map(function(e){return mhDateBn(e.d)+" · "+(e.n||"—")+" · "+((e.t==="give"||e.t==="owe")?"আমি দিয়েছি ":"আপনি দিয়েছেন ")+mhMoney(e.a)}).join("\n")+"\n"+(Math.abs(bal)<0.005?"হিসাব মিটেছে":bal>0?"আমি পাব "+mhMoney(bal):"আমি দেব "+mhMoney(-bal));
if(navigator.share)navigator.share({title:"হিসাব বিবরণী",text:txt}).catch(function(){});
else mhCopyText(txt,"বিবরণী কপি হয়েছে")}));
acts.appendChild(mhBtn("প্রিন্ট / PDF","ghost",function(){document.body.classList.add("mh-printing");window.print();setTimeout(function(){document.body.classList.remove("mh-printing")},500)}));
if(Math.abs(bal)>0.005)acts.appendChild(mhBtn("হিসাব মিটিয়ে দিন","rs",function(){
if(!confirm(name+"-এর হিসাব মিটিয়ে দেবেন?"))return;
kh.led.push({id:mhId("ld"),p:name,t:bal>0?"recv":"give",a:Math.abs(bal),d:mhToday(),n:"হিসাব মিটল",hs:1,w:"cash"});
mhSet("khata",kh);toast("হিসাব মিটেছে");mhKhataDraw()}));
setCard.appendChild(acts);wrap.appendChild(setCard);
mhHead(wrap,"লেনদেনসমূহ");
entries.slice().reverse().forEach(function(e){
var give=e.t==="give"||e.t==="owe";
var c=mhCard((e.n||"লেনদেন")+" · "+(give?"আমি দিলাম":"সে দিল"),mhDateBn(e.d)+" · "+mhMoney(e.a)+(e.hs?" · হিসাবে আছে":""));
var a2=mhEl("div","acts");
a2.appendChild(mhBtn(e.hs?"হিসাব থেকে সরান":"হিসাবে তুলুন","rs",function(){e.hs=e.hs?0:1;mhSet("khata",kh);mhKhataDraw()}));
a2.appendChild(mhBtn("এডিট","ghost",function(){mhKhataEdit=e;mhKhataDraw();window.scrollTo(0,0)}));
a2.appendChild(mhBtn("মুছুন","del",function(){if(!confirm("এই লেনদেন মুছে ফেলবেন?"))return;kh.led=kh.led.filter(function(x){return x.id!==e.id});mhSet("khata",kh);mhKhataDraw()}));
c.appendChild(a2);wrap.appendChild(c)});
var danger=mhCard("পুরো খাতা");
danger.appendChild(mhBtn(name+"-এর পুরো খাতা মুছুন","del",function(){
if(!confirm(name+"-এর সব লেনদেন মুছে ফেলবেন?"))return;
kh.led=kh.led.filter(function(e){return e.p!==name});delete kh.ppl[name];mhKhataSel="";
mhSet("khata",kh);mhKhataDraw()}));
wrap.appendChild(danger);
return wrap;
}
function mhKhataShareImage(kh,name,entries,bal,mode){
try{
var W=1080,pad=64,rowH=58,headH=300;
var H=headH+120+entries.length*rowH+370;
var cv=document.createElement("canvas");cv.width=W;cv.height=H;
var x=cv.getContext("2d");
function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);
x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function txt(t,px,py,font,color,align){x.font=font;x.fillStyle=color;
x.textAlign=align||"left";x.fillText(t,px,py);x.textAlign="left"}
var F='"Noto Serif Bengali","Hind Siliguri",sans-serif';
x.fillStyle="#f6f3ff";x.fillRect(0,0,W,H);
var g=x.createLinearGradient(0,0,W,headH);
g.addColorStop(0,"#5b3fd6");g.addColorStop(0.6,"#6b4fd8");g.addColorStop(1,"#9a5fd0");
x.fillStyle=g;x.fillRect(0,0,W,headH);
x.fillStyle="rgba(255,215,130,.9)";x.fillRect(0,headH,W,6);
txt("হিসাব বিবরণী",pad,105,"bold 64px "+F,"#ffffff");
txt(name,pad,175,"bold 44px "+F,"#ffe9b8");
var sub=(kh.myName?kh.myName+"  ·  ":"")+((kh.ppl[name]||{}).ph?(kh.ppl[name].ph+"  ·  "):"")+mhDateBn(mhToday());
txt(sub,pad,232,"34px "+F,"rgba(255,255,255,.88)");
txt("Life OS",W-pad,105,"bold 36px "+F,"rgba(255,255,255,.85)","right");
var y=headH+78;
txt("তারিখ",pad,y,"bold 30px "+F,"#7a7396");
txt("বাবদ",pad+250,y,"bold 30px "+F,"#7a7396");
txt("আমি দিয়েছি",W-pad-270,y,"bold 30px "+F,"#7a7396","right");
txt("আপনি দিয়েছেন",W-pad,y,"bold 30px "+F,"#7a7396","right");
y+=26;x.fillStyle="#ddd3f5";x.fillRect(pad,y,W-pad*2,3);y+=rowH-8;
var totGive=0,totRecv=0;
entries.forEach(function(e,i){var give=e.t==="give"||e.t==="owe";
if(give)totGive+=+e.a||0;else totRecv+=+e.a||0;
if(i%2===0){x.fillStyle="#ffffff";rr(pad-18,y-40,W-pad*2+36,rowH-6,16);x.fill()}
txt(mhDateBn(e.d),pad,y,"32px "+F,"#4a4560");
var note=e.n||"—";while(note.length>4&&x.measureText(note).width>330)note=note.slice(0,-2);
txt(note,pad+250,y,"32px "+F,"#231f33");
if(give)txt(mhMoney(e.a),W-pad-270,y,"bold 34px "+F,"#c0392b","right");
else txt(mhMoney(e.a),W-pad,y,"bold 34px "+F,"#1e8e5a","right");
y+=rowH});
y+=14;x.fillStyle="#ddd3f5";x.fillRect(pad,y,W-pad*2,3);y+=62;
txt("মোট আমি দিয়েছি",pad,y,"34px "+F,"#4a4560");
txt(mhMoney(totGive),W-pad,y,"bold 36px "+F,"#c0392b","right");y+=56;
txt("মোট আপনি দিয়েছেন",pad,y,"34px "+F,"#4a4560");
txt(mhMoney(totRecv),W-pad,y,"bold 36px "+F,"#1e8e5a","right");y+=44;
var balTxt=Math.abs(bal)<0.005?"হিসাব মিটেছে, জাযাকাল্লাহু খাইরান":
bal>0?"আমি পাব  "+mhMoney(bal):"আমি দেব  "+mhMoney(-bal);
var bg=x.createLinearGradient(pad,0,W-pad,0);
bg.addColorStop(0,"#6b4fd8");bg.addColorStop(1,"#9a5fd0");
x.fillStyle=bg;rr(pad,y,W-pad*2,104,26);x.fill();
txt(balTxt,W/2,y+68,"bold 46px "+F,"#ffffff","center");
cv.toBlob(function(blob){
if(!blob){toast("ছবি বানানো যায়নি");return}
var fname="Hisab_"+name+"_"+mhToday()+".jpg";
var file=null;try{file=new File([blob],fname,{type:"image/jpeg"})}catch(e){}
if(mode!=="download"&&file&&navigator.canShare&&navigator.canShare({files:[file]}))
navigator.share({files:[file],title:"হিসাব বিবরণী — "+name}).catch(function(){});
else{var u=URL.createObjectURL(blob),a=document.createElement("a");
a.href=u;a.download=fname;document.body.appendChild(a);a.click();a.remove();
setTimeout(function(){URL.revokeObjectURL(u)},1500);toast("মেমো ছবি নামানো হয়েছে")}
},"image/jpeg",0.92);
}catch(e){if(typeof logErr==="function")logErr("খাতার ছবি",e);toast("ছবি বানানো যায়নি")}
}

/* ওয়ালেট + শিটের হিসাব এক পেজে */
function mhMoneyOpen(){
var hr=document.getElementById("hsRoot");
if(hr&&!window._sheetOpen)hr.style.display="none";
mhWalletDraw();
setTimeout(function(){mhSheetBackup(false)},1500);
}

function mhWalIcon(id){
if(id==="bkash")return '<img src="logo-bkash.png" alt="বিকাশ">';
if(id==="nagad")return '<img src="logo-nagad.png" alt="নগদ">';
if(id==="rocket")return '<img src="logo-rocket.png" alt="রকেট">';
var s='width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6b4fd8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
if(id==="cash")return '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6cf0"/><stop offset="1" stop-color="#5b3df0"/></linearGradient></defs><rect x="2.5" y="5.5" width="19" height="14" rx="3.5" fill="url(#wg)"/><path d="M2.5 9.5h19" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.4"/><rect x="14.5" y="12" width="7" height="4.6" rx="2.3" fill="#ffffff" fill-opacity=".92"/><circle cx="17" cy="14.3" r="1.15" fill="#5b3df0"/></svg>';
return '<svg '+s+'><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="15" r="1.2" fill="#6b4fd8"/></svg>';
}

/* এক হিসাব: দৈনন্দিন, দেনা-পাওনা, খাত — সব ওয়ালেটের এন্ট্রি থেকে */
var mhUniTab="daily";
function mhUnified(R,w,kh){
var card=mhCard("এক হিসাব","এক এন্ট্রিতেই ব্যালেন্স আর মাসের হিসাব");
card.appendChild(mhSeg([["daily","দৈনন্দিন"],["debts","দেনা-পাওনা"],["khat","খাত"]],mhUniTab,function(v){mhUniTab=v;window._uniLim=10;mhWalletDraw()}));
var month=mhToday().slice(0,7);
if(mhUniTab==="daily"){
var months=[];w.fin.forEach(function(f){var m=(f.d||"").slice(0,7);if(m&&months.indexOf(m)<0)months.push(m)});months.sort();
if(!window._uniMon||months.indexOf(window._uniMon)<0)window._uniMon=months.indexOf(month)>=0?month:months[months.length-1]||month;
var mi=months.indexOf(window._uniMon);
var nav=mhEl("div","mnav");
var pv=mhBtn("‹","ghost",function(){window._uniMon=months[mi-1];mhWalletDraw()});pv.disabled=mi<=0;
var nx=mhBtn("›","ghost",function(){window._uniMon=months[mi+1];mhWalletDraw()});nx.disabled=mi>=months.length-1;
nav.appendChild(pv);nav.appendChild(mhEl("b",null,new Date(window._uniMon+"-01T00:00").toLocaleDateString("bn-BD",{month:"long",year:"numeric"})));nav.appendChild(nx);card.appendChild(nav);
var _seen={},rows=[];
w.fin.filter(function(f){return (f.d||"").slice(0,7)===window._uniMon}).sort(function(a,b){return (a.hist?1:0)-(b.hist?1:0)}).forEach(function(f){
var k=(f.d||"")+"|"+f.t+"|"+(+f.a||0)+"|"+(f.cn||"")+"|"+(f.n||"");
if(_seen[k])return;_seen[k]=1;rows.push(f)});
if(!rows.length)card.appendChild(mhEl("small",null,"এই মাসে কোনো হিসাব নেই"));
var byDay={};rows.forEach(function(f){(byDay[f.d]=byDay[f.d]||[]).push(f)});
var _lim=window._uniLim||10,_shown=0;
Object.keys(byDay).sort().reverse().slice(0,31).forEach(function(d){
var dayOut=byDay[d].filter(function(f){return f.t==="out"}).reduce(function(s,f){return s+(+f.a||0)},0);
card.appendChild(mhEl("div","gh",mhDateBn(d)+(dayOut?" · খরচ "+mhMoney(dayOut):"")));
byDay[d].forEach(function(f){if(_shown>=_lim)return;_shown++;
var wal=w.wal.find(function(x){return x.id===(f.w||"cash")});
var row=mhRow((f.cn||"হিসাব")+(f.n?" · "+f.n:""),(f.t==="in"?"+":"−")+mhMoney(f.a),(wal?wal.n:"")+(f.p==="edu"?" · পড়াশোনা":f.p==="job"?" · চাকরি":""));
var _y=new Date();_y.setDate(_y.getDate()-1);var _yd=_y.getFullYear()+"-"+String(_y.getMonth()+1).padStart(2,"0")+"-"+String(_y.getDate()).padStart(2,"0");
if(!f.hist&&(f.d||"")>=_yd){var idx=w.fin.indexOf(f);
var eb=mhBtn("","rs mh-icbtn",function(){mhWalEdit=idx;mhWalType=f.t;mhWalletDraw();window.scrollTo(0,0)});
eb.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';eb.title="এডিট";row.appendChild(eb);
var db=mhBtn("","rs mh-icbtn",function(){if(!confirm("এই হিসাব মুছে ফেলবেন?"))return;w.fin.splice(idx,1);mhSet("wallet",w);mhWalletDraw()});
db.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';db.title="মুছুন";row.appendChild(db);}
row.classList.add(f.t==="in"?"mh-pos-row":"mh-neg-row");card.appendChild(row);
});});
if(rows.length>_lim){var mb=mhBtn("আরও দেখুন ("+mhBn(rows.length-_lim)+"টি বাকি)","ghost",function(){window._uniLim=_lim+10;mhWalletDraw()});mb.style.width="100%";card.appendChild(mb)}
}else if(mhUniTab==="debts"){
var ppl={};(kh.led||[]).forEach(function(e){ppl[e.p]=(ppl[e.p]||0)+((e.t==="give"||e.t==="repay")?1:-1)*(+e.a||0)});
var names=Object.keys(ppl).filter(function(n){return Math.abs(ppl[n])>0.004});
if(!names.length)card.appendChild(mhEl("small",null,"দেনা-পাওনা নেই"));
names.sort(function(a,b){return Math.abs(ppl[b])-Math.abs(ppl[a])}).forEach(function(n){
var dr=mhRow(n,(ppl[n]>0?"আমি পাব ":"আমি দেব ")+mhMoney(Math.abs(ppl[n])));dr.classList.add(ppl[n]>0?"mh-pos-row":"mh-neg-row");card.appendChild(dr);
});
var a=mhEl("a","mh-more-link","খাতায় যান ›");a.href="#khata";card.appendChild(a);
}else{
[["edu","পড়াশোনা"],["job","চাকরি"]].forEach(function(k){
var tot=w.fin.filter(function(f){return f.p===k[0]&&f.t==="out"}).reduce(function(s,f){return s+(+f.a||0)},0);
var mtot=w.fin.filter(function(f){return f.p===k[0]&&f.t==="out"&&(f.d||"").slice(0,7)===month}).reduce(function(s,f){return s+(+f.a||0)},0);
card.appendChild(mhRow(k[1],mhMoney(tot),"এ মাসে "+mhMoney(mtot)));
});
var cats={};w.fin.filter(function(f){return f.t==="out"&&(f.d||"").slice(0,7)===month}).forEach(function(f){cats[f.cn||"খরচ"]=(cats[f.cn||"খরচ"]||0)+(+f.a||0)});
Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]}).slice(0,8).forEach(function(cn){
card.appendChild(mhRow(cn,mhMoney(cats[cn]),"এ মাসে"));
});
}
card.appendChild(mhBtn("এখনই শিটে ব্যাকআপ পাঠান","ghost",function(){mhSheetBackup(true)}));
card.appendChild(mhBtn("শিটের পুরনো ডাটা আনুন","ghost",function(){mhSheetImport()}));
var sh=mhBtn(window._sheetOpen?"গুগল শিট লুকান":"গুগল শিট (ব্যাকআপ)","ghost",function(){
window._sheetOpen=!window._sheetOpen;
var hr=document.getElementById("hsRoot");
if(hr){hr.style.display=window._sheetOpen?"":"none";if(window._sheetOpen&&typeof hisabOpen==="function")hisabOpen()}
mhWalletDraw();
});
card.appendChild(sh);
R.appendChild(card);
}

function mhSheetImport(){
if(typeof HS==="undefined"||!HS.d){toast("আগে গুগল শিট (ব্যাকআপ) খুলে ডাটা আনুন");return}
var w=mhWalletData(),seen={},added=0;
w.fin.forEach(function(f){if(f.hist){var k=(f.d||"")+"|"+f.t+"|"+(+f.a||0)+"|"+(f.n||f.cn||"");seen[k]=(seen[k]||0)+1}});
function push(f){var k=(f.d||"")+"|"+f.t+"|"+(+f.a||0)+"|"+(f.n||f.cn||"");if(seen[k]>0){seen[k]--;return}w.fin.push(f);added++}
(HS.d.daily||[]).forEach(function(x){
if(x.j>0)push({t:"in",c:"o",cn:x.c||"জমা",a:+x.j,n:x.b||"",d:x.d||"",w:"cash",hist:1});
if(x.k>0)push({t:"out",c:"o",cn:x.c||"খরচ",a:+x.k,n:x.b||"",d:x.d||"",w:"cash",hist:1});
});
[["study","পড়াশোনা","edu"],["job","চাকরি","job"]].forEach(function(k){
(HS.d[k[0]]||[]).forEach(function(x){if(x.a>0)push({t:"out",c:"o",cn:k[1],a:+x.a,n:x.b||x.p||"",d:x.d||"",w:"cash",p:k[2],hist:1})});
});
if(added&&mhSet("wallet",w)){toast(mhBn(added)+"টি পুরনো হিসাব আনা হয়েছে");mhWalletDraw()}
else toast("নতুন কিছু নেই — সব আগেই আছে");
}

/* অ্যাপের নতুন এন্ট্রি শিটে ব্যাকআপ: হিসাব পেজ খুললেই, দিনে অন্তত একবার */
function mhSheetBackup(manual){
if(typeof HS==="undefined"||!HS.ready||!HS.u)return;
var w=mhWalletData(),n=0;
w.fin.forEach(function(f){
if(f.hist||f.sh||!(+f.a>0)||!f.d)return;
var wal=w.wal.find(function(x){return x.id===(f.w||"cash")});
var b=((f.cn||"হিসাব")+(f.n?" · "+f.n:"")+" ("+(wal?wal.n:"")+")").slice(0,200);
HS.q.push({op:{kind:"daily",id:(typeof hsRid==="function"?hsRid():mhId("op")),d:f.d,tm:"",b:b,dan:0,j:f.t==="in"?+f.a:0,k:f.t==="out"?+f.a:0},ok:0,at:Date.now()});
f.sh=1;n++;
});
if(n){mhSet("wallet",w);if(typeof hsSave==="function")hsSave();if(typeof hsFlush==="function")hsFlush();
if(manual)toast(mhBn(n)+"টি এন্ট্রি শিটে পাঠানো হচ্ছে")}
else if(manual)toast("শিটে পাঠানোর মতো নতুন এন্ট্রি নেই");
}
