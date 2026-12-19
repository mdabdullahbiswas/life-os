/* mh-test.js — MyHayat অংশের হিসাব পরীক্ষা (node mh-test.js) */
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const store={};
const ctx={
console,setTimeout,setInterval:()=>0,clearInterval:()=>{},
localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
document:{createElement:()=>({style:{},appendChild(){},setAttribute(){},querySelectorAll:()=>[]}),addEventListener(){},documentElement:{dataset:{}}},
navigator:{},location:{},confirm:()=>true,
ymd:d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),
toast:()=>{},logErr:(w,e)=>{throw e},tasks:[],save:()=>{},render:()=>{}
};
ctx.window=ctx;vm.createContext(ctx);
for(const f of["mh-core.js","mh-items.js","mh-study.js","mh-wallet.js","mh-meet.js"])
vm.runInContext(fs.readFileSync(__dirname+"/"+f,"utf8"),ctx,{filename:f});

/* সংখ্যা ও তারিখ */
assert.strictEqual(ctx.mhNum("১,২৫০.৫০"),1250.5);
assert.strictEqual(ctx.mhNum("৳300"),300);
assert.strictEqual(ctx.mhDaysBetween("2026-12-19","2026-12-26"),7);
assert.strictEqual(ctx.mhAddDays("2026-12-31",1),"2027-01-01");

/* ওয়ালেট ব্যালান্স: শুরুর হিসাব + আয়-ব্যয় + খাতা + ট্রান্সফার */
const w=ctx.mhWalletData();
w.wal.find(x=>x.id==="cash").o=1000;
w.fin.push({t:"out",cn:"খাবার",a:200,d:"2026-12-19",w:"cash"});
w.fin.push({t:"in",cn:"বেতন",a:500,d:"2026-12-19",w:"bkash"});
w.tf.push({id:"tf1",from:"bkash",to:"cash",a:100,fee:0,d:"2026-12-19"});
const kh={led:[{id:"l1",p:"করিম",t:"give",a:300,d:"2026-12-19",hs:1,w:"cash"},
{id:"l2",p:"করিম",t:"recv",a:100,d:"2026-12-19",hs:1,w:"cash"},
{id:"l3",p:"রহিম",t:"give",a:999,d:"2026-12-19",hs:0,w:"cash"}],ppl:{}};
const bal=ctx.mhWalBalances(w,kh);
assert.strictEqual(bal.cash,1000-200+100-300+100);
assert.strictEqual(bal.bkash,500-100);
assert.strictEqual(ctx.mhKhataBal(kh,"করিম"),200);

/* স্বয়ংক্রিয় দান: বাদ পড়া দিন পূরণ */
const w2=ctx.mhWalletData();
w2.auto={on:1,a:10,t:"06:00",last:ctx.mhAddDays(ctx.mhToday(),-3),w:"cash"};
assert.strictEqual(ctx.mhWalAutoRun(w2),3);
assert.strictEqual(w2.fin.filter(f=>f.au).length,3);

/* জিনিসের মেয়াদ */
assert.strictEqual(ctx.mhItemStatus({end:ctx.mhToday()}).d,0);
assert.strictEqual(ctx.mhItemStatus({}).d,null);

/* পড়াশোনা */
const st=ctx.mhStudyData();
ctx.mhStudyCredit(st,ctx.mhToday(),0,45);
assert.strictEqual(ctx.mhStudyDay(st,ctx.mhToday()),45);
assert.ok(ctx.mhStudyStreak(st)>=1);

/* MyHayat ব্যাকআপ আনা */
const counts=ctx.mhImportMyHayat({
pplInfo:[{name:"পরীক্ষা মানুষ",phone:"01",edu:{ssc:{year:"2020",verified:1}}}],
people:[{id:"p1",name:"করিম"}],meets:[{id:"m1",pid:"p1",date:"2026-12-20",say:[{t:"কথা",k:false}]}],
pc:[{id:"pc1",t:"কাজ",m:30,u:1,k:0}],
items:[{id:"i1",name:"প্যাকেজ",cat:"সাবস্ক্রিপশন",start:"2026-12-01",end:"2027-01-01"}],
st:{subj:[{id:5,name:"অর্থনীতি"}],log:{},goal:90,exams:[{id:"e1",n:"অর্থনীতি",d:"2026-12-25"}]},
fin:[{t:"out",cn:"খাবার",a:50,d:"2026-12-19",w:"cash"}],wal:ctx.MH_WAL_DEF,
led:kh.led,ppl:{করিম:{ph:"02"}},myName:"রাজন",
rf:{"2026-02-19":1},rq:3,
tasks:[{title:"পুরনো কাজ",start:"2026-12-20",type:"daily",sub:[{t:"উপকাজ",k:true}]}]
});
assert.strictEqual(counts["তথ্যভান্ডার"],1);
assert.strictEqual(counts["খাতা"],3);
assert.strictEqual(ctx.tasks.length,1);
assert.strictEqual(ctx.tasks[0].t,"পুরনো কাজ");
assert.strictEqual(ctx.tasks[0].st[0],"1উপকাজ");
assert.strictEqual(ctx.mhExtra().ram.rq,3);

/* ব্যাকআপ → মোছা → ফেরানো */
const bk=ctx.mhBackup();
assert.ok(bk.vault&&bk.wallet&&bk.khata);
ctx.mhWipe();
assert.strictEqual(ctx.mhGet("vault",null),null);
ctx.mhRestore(ctx.mhBackupClean(bk),"replace");
assert.strictEqual(ctx.mhGet("vault",{}).p.length,1);

/* ভুল ফাইল */
assert.strictEqual(ctx.mhImportMyHayat(null),null);
assert.strictEqual(ctx.mhBackupClean("x"),null);

console.log("mh-test: সব পরীক্ষা পাস");
