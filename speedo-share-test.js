const fs=require('fs'),vm=require('vm');
const errs=[];
/* নকল ২ডি ক্যানভাস: সব ডাক লিখে রাখে, measureText = অক্ষর × মাপ × 0.55 */
function mkCtx(){const log=[];const c={log,font:'',fillStyle:'',strokeStyle:'',lineWidth:0,textAlign:'',textBaseline:'',lineCap:'',saved:0,restored:0};
['beginPath','moveTo','lineTo','arcTo','arc','closePath','fill','stroke','fillRect','rect','clip'].forEach(n=>c[n]=(...a)=>{log.push([n,...a])});
c.save=()=>{c.saved++};c.restore=()=>{c.restored++};
c.fillText=(t,x,y)=>{log.push(['fillText',t,x,y,c.font,c.fillStyle,c.textAlign])};
c.measureText=t=>{const m=/(\d+)px/.exec(c.font);return {width:String(t).length*(m?+m[1]:10)*0.55}};
c.createLinearGradient=()=>({addColorStop(){}});c.createRadialGradient=()=>({addColorStop(){}});return c}
function mkCanvas(){const c=mkCtx();return {width:0,height:0,getContext:()=>c,ctx:c}}
const store={};const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i]||null,get length(){return Object.keys(store).length}};
const ctx={dsKeyOk:k=>typeof k==="string"&&/^[A-Za-z0-9_]{1,24}$/.test(k),dsLs:()=>({}),localStorage:ls,logErr:(w)=>errs.push(w),console,Date,Math,JSON,
document:{createElement:t=>t==='canvas'?mkCanvas():{}}};
vm.createContext(ctx);
['speedo.js','speedo-art.js','speedo-share.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx));
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const S=1762900000000; /* ১২ নভেম্বর ২০২৫, ইউটিসি */
const trip={id:'tp_s1',s:S,e:S+3725000,st:'done',m:'bus',d:12345,mv:3000,pz:725,x:22.46,n:'অফিস যাত্রা'};
const texts=r=>r.canvas.ctx.log.filter(x=>x[0]==='fillText').map(x=>x[1]);

/* ডেটা */
let D=run('shCardData(__v)',trip);
chk('data: title, mode name, mode colour from the mode list',D.title==='অফিস যাত্রা'&&D.mode==='বাস'&&D.color==='#ec4899'&&D.modeKey==='bus');
chk('data: distance 12.3 কিমি (Bangla digits)',D.dist.n==='১২'+'.'+'৩'&&D.dist.u==='কিমি');
chk('data: time = moving + stopped = 3725 s -> ১:০২:০৫',D.stats[0].n==='১:০২:০৫');
chk('data: max speed 22.46 m/s -> ৮০.৯ কিমি/ঘণ্টা',D.stats[1].n==='৮০.৯'&&D.stats[1].u==='কিমি/ঘণ্টা');
chk('data: avg speed = d / moving time (4.115 m/s -> ১৪.৮)',D.stats[2].n==='১৪.৮');
chk('data: mph unit switches distance, speeds',(()=>{const d=run('shCardData(__v[0],__v[1])',[trip,{unit:'mph'}]);return d.dist.u==='মাইল'&&d.stats[1].u==='মাইল/ঘণ্টা'})());
chk('data: missing values show a dash, never invented',(()=>{const d=run('shCardData(__v)',{id:'tp_s2',s:S});return d.dist.n==='—'&&d.stats.every(x=>x.n==='—')&&d.title==='আমার ট্রিপ'&&d.mode==='ঠিক হয়নি'&&d.color==='#6b4fd8'})());
chk('data: time falls back to end - start when no moving/stop time',run('shCardData(__v)',{id:'tp_s3',s:S,e:S+90000,st:'done'}).stats[0].n==='১:৩০'.replace('১:৩০','০১:৩০')||run('shCardData(__v)',{id:'tp_s3',s:S,e:S+90000,st:'done'}).stats[0].n==='০১:৩০');
chk('data: bad trip -> null; input not mutated',run('shCardData(__v)',null)===null&&run('shCardData(__v)',{id:'x',s:1})===null&&trip.d===12345&&trip.n==='অফিস যাত্রা');
chk('data: date in Bangla',/^[০-৯]+ \S+ ২০২৫$/.test(D.date));

/* জায়গার ভাগ */
for(const k of ['story','square']){
const L=run('shCardLayout(__v)',k);
const parts=['head','title','hero','route','stats','foot'].map(n=>L[n]);
chk(k+': every block inside the canvas and inside the side margins',parts.every(b=>b.x>=L.m&&b.x+b.w<=L.w-L.m&&b.y>=0&&b.y+b.h<=L.h));
chk(k+': blocks stacked top-to-bottom with no overlap',parts.every((b,i)=>i===0||b.y>=parts[i-1].y+parts[i-1].h));
}
chk('size: story 1080x1920, square 1080x1080, junk -> story',(()=>{const a=run('shCardLayout(__v)','story'),b=run('shCardLayout(__v)','square'),c=run('shCardLayout(__v)','x');return a.w===1080&&a.h===1920&&b.h===1080&&c.h===1920})());

/* আঁকা */
const R=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas()}]);
chk('make: returns canvas with story size set',R&&R.w===1080&&R.h===1920&&R.canvas.width===1080&&R.canvas.height===1920&&R.size==='story');
const T=texts(R);
chk('make: app name, sub-title, trip name, mode, distance number and unit, three stat labels all drawn',['আমার কাজ','স্পিডোমিটার','অফিস যাত্রা','বাস','১২.৩','কিমি','মোট দূরত্ব','সময়','সর্বোচ্চ গতি','গড় গতি'].every(t=>T.includes(t)));
chk('make: stat values drawn',['১:০২:০৫','৮০.৯','১৪.৮'].every(t=>T.includes(t)));
chk('make: no text drawn outside the canvas',R.canvas.ctx.log.filter(x=>x[0]==='fillText').every(x=>x[2]>=0&&x[2]<=1080&&x[3]>0&&x[3]<=1920));
chk('make: square size',(()=>{const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),size:'square'}]);return r&&r.h===1080&&r.size==='square'})());
chk('make: panel drawn by default; opts.panel=false skips it and route hook',(()=>{let called=0;const a=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:()=>{called++}}]);const b=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),panel:false,route:()=>{called+=10}}]);return called===1&&b&&b.canvas.ctx.log.filter(x=>x[0]==='clip').length===0&&a.canvas.ctx.log.filter(x=>x[0]==='clip').length===1})());
chk('make: route hook gets a box inside the panel (inset) and a clipped, saved/restored context',(()=>{let box=null;const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:(c,b)=>{box=b}}]);const L=run('shCardLayout(__v)','story');return box&&box.x>L.route.x&&box.y>L.route.y&&box.x+box.w<L.route.x+L.route.w&&box.y+box.h<L.route.y+L.route.h&&r.canvas.ctx.saved===r.canvas.ctx.restored&&r.canvas.ctx.saved>=1})());
chk('make: a throwing route hook is logged, card still complete',(()=>{errs.length=0;const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:()=>{throw new Error('x')}}]);return r&&texts(r).includes('গড় গতি')&&errs.length===1&&r.canvas.ctx.saved===r.canvas.ctx.restored})());
chk('make: bad trip, no canvas, canvas without 2d context -> null, no throw',(()=>{errs.length=0;const a=run('shCardMake(__v[0],__v[1])',[null,{canvas:mkCanvas()}]);const noDoc=vm.runInContext('(function(){var d=document;document=undefined;try{return shCardMake(__v)}finally{document=d}})()',(ctx.__v=trip,ctx));const b=run('shCardMake(__v[0],__v[1])',[trip,{canvas:{getContext:()=>null}}]);return a===null&&noDoc===null&&b===null})());
chk('make: uses document.createElement when no canvas given',(()=>{const r=run('shCardMake(__v)',trip);return r&&r.canvas.width===1080})());
chk('make: input trip not changed',trip.d===12345&&trip.x===22.46);

/* লম্বা লেখা কাটা পড়ে না */
chk('fit: long name shrinks, and still too long -> ends with …',(()=>{const c=mkCtx();const f=run('shFit(__v[0],__v[1],__v[2],__v[3],__v[4],__v[5],__v[6])',[c,'অ'.repeat(80),920,72,'600','serif',0]);const w=c.measureText(f.text).width;return f.size<72&&f.text.endsWith('…')&&(c.font=`600 ${f.size}px x`,c.measureText(f.text).width<=920)})());
chk('fit: short text keeps its size and text',(()=>{const f=run('shFit(__v[0],__v[1],__v[2],__v[3],__v[4],__v[5])',[mkCtx(),'ছোট',920,72,'600','serif']);return f.size===72&&f.text==='ছোট'})());
chk('make: a 60-char name stays inside the title width',(()=>{const t=Object.assign({},trip,{n:'ক'.repeat(60)});const r=run('shCardMake(__v[0],__v[1])',[t,{canvas:mkCanvas()}]);const x=r.canvas.ctx.log.find(l=>l[0]==='fillText'&&l[1].indexOf('ক')===0);const sz=+/(\d+)px/.exec(x[4])[1];return x&&x[1].length*sz*0.55<=920+1})());

/* রং */
chk('colour: mix, rgba, bad input safe',run('shMix("#000000","#ffffff",0.5)')==='#808080'&&run('shRgba("#ff0000",2)')==='rgba(255,0,0,1)'&&run('shRgba("zzz",0.5)')==='rgba(107,79,216,0.5)'&&run('shMix("#000000","#ffffff",NaN)')==='#000000');

console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1);
