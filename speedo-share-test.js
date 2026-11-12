const fs=require('fs'),vm=require('vm');
const errs=[];
const FAKEURL={made:[],revoked:[],createObjectURL(b){const u='blob:test/'+(this.made.length+1);this.made.push(b);return u},revokeObjectURL(u){this.revoked.push(u)}};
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
Blob,atob,Uint8Array,Promise,File,URL:FAKEURL,document:{createElement:t=>t==='canvas'?mkCanvas():{}}};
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

/* ২.১ বাউন্ডারি */
chk('bounds: min/max of lat and lng, count, centre, spans',(()=>{const b=run('shBounds(__v)',[[23.80,90.40,0,1],[23.90,90.30,5],[23.85,90.50,9,2]]);return b&&b.n===3&&b.minLat===23.80&&b.maxLat===23.90&&b.minLng===90.30&&b.maxLng===90.50&&Math.abs(b.cLat-23.85)<1e-9&&Math.abs(b.cLng-90.40)<1e-9&&Math.abs(b.dLat-0.10)<1e-9&&Math.abs(b.dLng-0.20)<1e-9})());
chk('bounds: metres use cos(latitude) for width, plain 111320 m/deg for height',(()=>{const b=run('shBounds(__v)',[[23,90,0],[24,91,5]]);const w=1*111320*Math.cos(23.5*Math.PI/180);return Math.abs(b.hM-111320)<1&&Math.abs(b.wM-w)<1&&b.wM<b.hM})());
chk('bounds: object points {lat,lng} work, and mix with arrays',(()=>{const b=run('shBounds(__v)',[{lat:10,lng:20,t:1,v:null},[12,19,3]]);return b.n===2&&b.minLat===10&&b.maxLat===12&&b.minLng===19&&b.maxLng===20})());
chk('bounds: bad points skipped (NaN, text, out of range, 0/0, null, short array)',(()=>{const b=run('shBounds(__v)',[[23.8,90.4,0],[NaN,90,1],['a',90,2],[95,90,3],[10,181,4],[0,0,5],null,[1],{lat:1},undefined,[Infinity,5,6],[24.1,90.6,7]]);return b.n===2&&b.minLat===23.8&&b.maxLat===24.1&&b.maxLng===90.6})());
chk('bounds: single point -> zero spans/size; same point repeated likewise',(()=>{const a=run('shBounds(__v)',[[23.8,90.4,0]]),b=run('shBounds(__v)',[[23.8,90.4,0],[23.8,90.4,3]]);return a.n===1&&a.dLat===0&&a.dLng===0&&a.wM===0&&a.hM===0&&b.n===2&&b.wM===0&&b.hM===0})());
chk('bounds: no usable point / not an array -> null, no throw',run('shBounds(__v)',[])===null&&run('shBounds(__v)',[[0,0,1],[999,1,2]])===null&&run('shBounds(__v)',null)===null&&run('shBounds(__v)','abc')===null&&run('shBounds(__v)',{length:2})===null);
chk('bounds: negative (south/west) coordinates and input untouched',(()=>{const pts=[[-33.9,151.2,0],[-34.0,151.0,4]];const snap=JSON.stringify(pts);const b=run('shBounds(__v)',pts);return b.minLat===-34.0&&b.maxLat===-33.9&&b.minLng===151.0&&b.maxLng===151.2&&JSON.stringify(pts)===snap})());
chk('bounds: works with real stored points (spCleanPts output)',(()=>{const b=run('shBounds(spCleanPts(__v))',[[23.81,90.41,0,3],[23.82,90.42,5,4]]);return b&&b.n===2&&b.maxLat===23.82})());

/* ২.২ স্কেল ও মাঝে বসানো */
const BX={x:100,y:200,w:800,h:500};
const fit=(pts,box,o)=>{ctx.__a=[pts,box,o];return vm.runInContext('shRouteFit(shBounds(__a[0]),__a[1],__a[2])',ctx)};
const ext=(f,pts)=>{const q=pts.map(p=>f.project(p[0],p[1]));return {x0:Math.min(...q.map(a=>a.x)),x1:Math.max(...q.map(a=>a.x)),y0:Math.min(...q.map(a=>a.y)),y1:Math.max(...q.map(a=>a.y))}};
const WIDE=[[23.80,90.30,0],[23.82,90.40,5],[23.81,90.50,9]];
chk('fit: all points land inside the box with the padding kept, route centred',(()=>{const f=fit(WIDE,BX,{pad:40});const e=ext(f,WIDE);return e.x0>=140-1e-6&&e.x1<=860+1e-6&&e.y0>=240-1e-6&&e.y1<=660+1e-6&&Math.abs((e.x0+e.x1)/2-500)<1e-6&&Math.abs((e.y0+e.y1)/2-450)<1e-6})());
chk('fit: wide route fills the width, tall route fills the height (one limiting side)',(()=>{const f=fit(WIDE,BX,{pad:40}),e=ext(f,WIDE);const T=[[23.7,90.4,0],[23.9,90.41,5]],g=fit(T,BX,{pad:40}),h=ext(g,T);return Math.abs(e.x1-e.x0-720)<1e-6&&Math.abs(h.y1-h.y0-420)<1e-6})());
chk('fit: shape not distorted - pixel aspect equals metre aspect (cos lat), north up, east right',(()=>{const f=fit(WIDE,BX,{pad:40}),b=run('shBounds(__v)',WIDE);const e=ext(f,WIDE);const a=f.project(23.80,90.30),c=f.project(23.82,90.30),d=f.project(23.80,90.50);return Math.abs((e.x1-e.x0)/(e.y1-e.y0)-b.wM/b.hM)<1e-6&&c.y<a.y&&d.x>a.x&&Math.abs(f.w/f.h-b.wM/b.hM)<1e-9})());
chk('fit: single point -> centred in box, finite scale (minM 30 m)',(()=>{const f=fit([[23.8,90.4,0]],BX,{pad:40});const p=f.project(23.8,90.4);return isFinite(f.scale)&&f.scale>0&&Math.abs(p.x-500)<1e-9&&Math.abs(p.y-450)<1e-9})());
chk('fit: straight east-west line (hM=0) uses width only and sits on the vertical centre',(()=>{const L=[[23.8,90.30,0],[23.8,90.40,5]];const f=fit(L,BX,{pad:40}),e=ext(f,L);return Math.abs(e.x1-e.x0-720)<1e-6&&Math.abs(e.y0-450)<1e-9&&Math.abs(e.y1-450)<1e-9})());
chk('fit: tiny wander (5 m) is not blown up past minM scale',(()=>{const f=fit([[23.8,90.4,0],[23.80004,90.40004,3]],BX,{pad:40});return Math.abs(f.scale-Math.min(720/30,420/30))<1e-9})());
chk('fit: default padding is 8% of the short side; huge pad is capped, never negative space',(()=>{const f=fit(WIDE,BX),e=ext(f,WIDE);const g=fit(WIDE,BX,{pad:9999}),k=ext(g,WIDE);return Math.abs(e.x0-(100+(500*0.08)))<1e-6||e.x0>=100+40-1e-6?e.x0>=140-1e-6&&g.scale>0&&k.x0>=100&&k.x1<=900:false})());
chk('fit: bad bounds or box -> null, no throw; project rejects non-numbers',(()=>{const g=fit(WIDE,BX,{pad:40});return run('shRouteFit(null,__v)',BX)===null&&run('shRouteFit(shBounds(__v[0]),__v[1])',[WIDE,{x:0,y:0,w:0,h:10}])===null&&run('shRouteFit(shBounds(__v[0]),__v[1])',[WIDE,null])===null&&run('shRouteFit({cLat:NaN,cLng:1,wM:1,hM:1},__v)',BX)===null&&g.project('a',1)===null&&g.project(NaN,1)===null})());
chk('fit: works inside shCardMake route hook box, route stays inside the panel',(()=>{let inside=false;const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:(c,b)=>{const f=run('shRouteFit(shBounds(__v[0]),__v[1])',[WIDE,b]);const e=ext(f,WIDE);inside=e.x0>=b.x&&e.x1<=b.x+b.w&&e.y0>=b.y&&e.y1<=b.y+b.h}}]);return r&&inside})());

/* ২.৩ পথ আঁকা */
const RP=[[23.80,90.30,0],[23.81,90.35,5],[23.82,90.40,10],[23.83,90.45,15]];
const drawIt=(pts,o,box)=>{const cv=mkCanvas(),c=cv.ctx;ctx.__a=[pts,box||BX];const f=vm.runInContext('shRouteFit(shBounds(__a[0]),__a[1],{pad:40})',ctx);ctx.__b=[c,f,pts,o];const r=vm.runInContext('shRouteDraw(__b[0],__b[1],__b[2],__b[3])',ctx);return {c,f,r,log:c.log}};
chk('draw: one moveTo then lineTo per point at the projected pixels, then stroke (main line)',(()=>{const d=drawIt(RP,{});const mv=d.log.filter(l=>l[0]==='moveTo'),lt=d.log.filter(l=>l[0]==='lineTo');const p0=d.f.project(23.80,90.30),p3=d.f.project(23.83,90.45);return d.r.lines===1&&d.r.segs===1&&d.r.pts===4&&mv.length===2&&lt.length===6&&Math.abs(mv[1][1]-p0.x)<1e-9&&Math.abs(lt[5][2]-p3.y)<1e-9&&d.log.filter(l=>l[0]==='stroke').length===2})());
chk('draw: save/restore balanced, round cap and join, colour and width applied',(()=>{const d=drawIt(RP,{color:'#ff0000',width:10});return d.c.saved===d.c.restored&&d.c.saved===1&&d.c.lineCap==='round'&&d.c.lineJoin==='round'&&d.c.strokeStyle==='#ff0000'&&d.c.lineWidth===10})());
chk('draw: bad colour falls back to accent; bad width to 8',(()=>{const d=drawIt(RP,{color:'red',width:-3});return d.c.strokeStyle==='#6b4fd8'&&d.c.lineWidth===8})());
chk('draw: gap splits the route into two lines (no straight line across the gap)',(()=>{const d=drawIt(RP,{gaps:[[6,9]]});const lt=d.log.filter(l=>l[0]==='lineTo');return d.r.segs===2&&d.r.lines===2&&lt.length===4})());
chk('draw: segment with a single point gets no line of its own',(()=>{const d=drawIt(RP,{gaps:[[1,4],[6,9]]});return d.r.segs===3&&d.r.lines===1})());
chk('draw: single point route -> one dot (arc+fill), no line',(()=>{const d=drawIt([[23.8,90.4,0]],{});return d.r.lines===0&&d.r.pts===1&&d.log.some(l=>l[0]==='arc')&&d.log.some(l=>l[0]==='fill')&&!d.log.some(l=>l[0]==='lineTo')})());
chk('draw: object points {lat,lng} drawn (no gap splitting)',(()=>{const d=drawIt([{lat:23.8,lng:90.3},{lat:23.9,lng:90.4}],{gaps:[[0,100]]});return d.r.lines===1&&d.r.segs===1})());
chk('draw: bad points skipped, bad c/fit -> null, no throw',(()=>{const d=drawIt([[0,0,1],[999,1,2],[23.8,90.3,3],[23.9,90.4,6]],{});ctx.__z=[null,d.f];const a=vm.runInContext('shRouteDraw(__z[0],__z[1],[])',ctx);ctx.__z=[d.c,null];const b=vm.runInContext('shRouteDraw(__z[0],__z[1],[])',ctx);return d.r.pts===2&&a===null&&b===null})());
chk('segs: input not changed; empty/non-array -> []',(()=>{const snap=JSON.stringify(RP);const s=run('shRouteSegs(__v)',RP);return JSON.stringify(RP)===snap&&s.length===1&&s[0].length===4&&run('shRouteSegs(__v)',null).length===0&&run('shRouteSegs(__v)',[]).length===0})());
const mkHook=pts=>{ctx.__h=pts;return vm.runInContext('shRouteHook(__h)',ctx)};
const LT=r=>r.canvas.ctx.log.filter(l=>l[0]==='lineTo');
chk('hook: plugs into shCardMake, draws route inside the panel, card still complete',(()=>{const base=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas()}]);const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:mkHook(RP)}]);const seen=new Set(LT(base).map(l=>l[1]+','+l[2]));const mine=LT(r).filter(l=>!seen.has(l[1]+','+l[2]));const b=r.route;return LT(r).length-LT(base).length===6&&mine.length===6&&mine.every(l=>l[1]>=b.x&&l[1]<=b.x+b.w&&l[2]>=b.y&&l[2]<=b.y+b.h)&&texts(r).includes('গড় গতি')&&r.canvas.ctx.saved===r.canvas.ctx.restored})());
chk('hook: no usable points -> nothing drawn, no error',(()=>{errs.length=0;const base=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas()}]);const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:mkHook([])}]);return r&&LT(r).length===LT(base).length&&errs.length===0})());

/* ২.৪ শুরু ও শেষের মার্কার */
const mark=(pts,o)=>{const cv=mkCanvas(),c=cv.ctx;ctx.__a=[pts,BX];const f=vm.runInContext('shRouteFit(shBounds(__a[0]),__a[1],{pad:40})',ctx);ctx.__b=[c,f,pts,o];const r=vm.runInContext('shRouteMarkers(__b[0],__b[1],__b[2],__b[3])',ctx);return {c,f,r,log:c.log}};
chk('markers: green circle at first point, red at last, white outline, drawn start then end',(()=>{const m=mark(RP,{r:12});const arcs=m.log.filter(l=>l[0]==='arc');const p0=m.f.project(23.80,90.30),p3=m.f.project(23.83,90.45);return m.r&&arcs.length===2&&Math.abs(arcs[0][1]-p0.x)<1e-9&&Math.abs(arcs[0][2]-p0.y)<1e-9&&arcs[0][3]===12&&Math.abs(arcs[1][1]-p3.x)<1e-9&&Math.abs(arcs[1][2]-p3.y)<1e-9&&arcs[1][3]===12&&m.r.same===false&&m.log.filter(l=>l[0]==='fill').length===2&&m.log.filter(l=>l[0]==='stroke').length===2})());
chk('markers: colours are green (start) and red (end), white ring; save/restore balanced',(()=>{const cv=mkCanvas(),c=cv.ctx,seq=[];c.fill=()=>seq.push(c.fillStyle);c.stroke=()=>seq.push(c.strokeStyle);ctx.__a=[RP,BX];const f=vm.runInContext('shRouteFit(shBounds(__a[0]),__a[1],{pad:40})',ctx);ctx.__b=[c,f,RP];vm.runInContext('shRouteMarkers(__b[0],__b[1],__b[2])',ctx);return seq.join()==='#22c55e,#ffffff,#ef4444,#ffffff'&&c.saved===1&&c.restored===1})());
chk('markers: default radius 11; bad radius ignored',(()=>{const a=mark(RP,{}),b=mark(RP,{r:-5});return a.log.filter(l=>l[0]==='arc')[0][3]===11&&b.log.filter(l=>l[0]==='arc')[0][3]===11})());
chk('markers: round trip (start ~ end) -> same:true, bigger green ring under the red',(()=>{const L=[[23.80,90.30,0],[23.85,90.35,5],[23.80,90.30001,10]];const m=mark(L,{r:12});const arcs=m.log.filter(l=>l[0]==='arc');return m.r.same===true&&arcs.length===2&&arcs[0][3]>arcs[1][3]&&arcs[1][3]===12})());
chk('markers: single point -> both at the same place, same:true',(()=>{const m=mark([[23.8,90.4,0]],{});return m.r.same===true&&m.r.start.x===m.r.end.x&&Math.abs(m.r.start.x-500)<1e-9})());
chk('markers: first/last VALID point used (bad ends skipped); objects work',(()=>{const m=mark([[0,0,0],[23.80,90.30,1],[23.83,90.45,2],[999,1,3]],{});const m2=mark([{lat:23.8,lng:90.3},{lat:23.9,lng:90.4}],{});const p=m.f.project(23.80,90.30),q=m.f.project(23.83,90.45);return Math.abs(m.r.start.x-p.x)<1e-9&&Math.abs(m.r.end.y-q.y)<1e-9&&m2.r&&m2.r.same===false})());
chk('markers: no valid point / bad c or fit / non-array -> null, no throw',(()=>{const d=mark(RP,{});ctx.__z=[d.c,d.f];const a=vm.runInContext('shRouteMarkers(__z[0],__z[1],[[0,0,1],[300,1,2]])',ctx);const b=vm.runInContext('shRouteMarkers(null,__z[1],[[23.8,90.3,1]])',ctx);const c2=vm.runInContext('shRouteMarkers(__z[0],null,[[23.8,90.3,1]])',ctx);const e=vm.runInContext('shRouteMarkers(__z[0],__z[1],null)',ctx);return a===null&&b===null&&c2===null&&e===null})());
chk('hook: markers sit on the route ends inside the panel (arcs at project(first), project(last))',(()=>{const base=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas()}]);const r=run('shCardMake(__v[0],__v[1])',[trip,{canvas:mkCanvas(),route:mkHook(RP)}]);const n=a=>a.canvas.ctx.log.filter(l=>l[0]==='arc').length;const b=r.route;const f=run('shRouteFit(shBounds(__v[0]),__v[1])',[RP,b]);const p0=f.project(23.80,90.30),p3=f.project(23.83,90.45);const arcs=r.canvas.ctx.log.filter(l=>l[0]==='arc');const a0=arcs.find(l=>Math.abs(l[1]-p0.x)<1e-6&&Math.abs(l[2]-p0.y)<1e-6),a3=arcs.find(l=>Math.abs(l[1]-p3.x)<1e-6&&Math.abs(l[2]-p3.y)<1e-6);return n(r)-n(base)===2&&a0&&a3&&r.canvas.ctx.saved===r.canvas.ctx.restored})());

/* ৩.১: ডেটা ইউআরএল */
const png='data:image/png;base64,iVBORw0KGgo=';
const urlCv=(over)=>Object.assign({width:1080,height:1920,calls:[],toDataURL(t,q){this.calls.push([t,q]);return png}},over||{});
chk('url: card result -> PNG data URL, default type image/png, no quality arg',(()=>{const cv=urlCv();const u=run('shCardURL(__v)',{canvas:cv});return u===png&&cv.calls.length===1&&cv.calls[0][0]==='image/png'&&cv.calls[0][1]===undefined})());
chk('url: a bare canvas works too',run('shCardURL(__v)',urlCv())===png);
chk('url: real card from shCardMake (fake canvas) -> string',(()=>{const r=run('shCardMake(__v)',trip);r.canvas.toDataURL=()=>png;return run('shCardURL(__v)',r)===png})());
chk('url: jpeg/webp pass type and clamped quality (default 0.92)',(()=>{const a=urlCv(),b=urlCv(),c=urlCv();run('shCardURL(__v[0],__v[1])',[a,{type:'image/jpeg'}]);run('shCardURL(__v[0],__v[1])',[b,{type:'image/webp',quality:5}]);run('shCardURL(__v[0],__v[1])',[c,{type:'image/jpeg',quality:-1}]);return a.calls[0][1]===0.92&&b.calls[0][0]==='image/webp'&&b.calls[0][1]===1&&c.calls[0][1]===0})());
chk('url: unknown type -> png',(()=>{const cv=urlCv();run('shCardURL(__v[0],__v[1])',[cv,{type:'image/gif'}]);return cv.calls[0][0]==='image/png'})());
chk('url: bad src, zero size -> null',run('shCardURL(__v)',null)===null&&run('shCardURL(__v)',{})===null&&run('shCardURL(__v)',urlCv({width:0}))===null&&run('shCardURL(__v)',urlCv({height:0}))===null);
chk('url: empty canvas result "data:," / non-string / non-image -> null',run('shCardURL(__v)',urlCv({toDataURL:()=>'data:,'}))===null&&run('shCardURL(__v)',urlCv({toDataURL:()=>null}))===null&&run('shCardURL(__v)',urlCv({toDataURL:()=>'data:text/plain;base64,QQ=='}))===null);
chk('url: tainted canvas (toDataURL throws) -> null, logged, no throw',(()=>{const n=errs.length;const u=run('shCardURL(__v)',urlCv({toDataURL(){throw new Error('SecurityError')}}));return u===null&&errs.length===n+1})());
chk('url: shUrlMime reads the mime',run('shUrlMime(__v)',png)==='image/png'&&run('shUrlMime(__v)','data:image/jpeg;base64,xx')==='image/jpeg'&&run('shUrlMime(__v)','nope')===null&&run('shUrlMime(__v)',5)===null);

/* রং */
chk('colour: mix, rgba, bad input safe',run('shMix("#000000","#ffffff",0.5)')==='#808080'&&run('shRgba("#ff0000",2)')==='rgba(255,0,0,1)'&&run('shRgba("zzz",0.5)')==='rgba(107,79,216,0.5)'&&run('shMix("#000000","#ffffff",NaN)')==='#000000');

/* ৩.২: ব্লব */
const blobCv=(over)=>Object.assign({width:1080,height:1920,calls:[],toBlob(cb,t,q){this.calls.push([t,q]);cb(new Blob(['abc'],{type:t}))}},over||{});
const pBlob=(v)=>{ctx.__v=v;return vm.runInContext('shCardBlob(__v[0],__v[1])',ctx)};
const pBlob2=(v)=>{ctx.__v=v;return vm.runInContext('shCardObjectURL(__v[0],__v[1])',ctx)};
(async()=>{
const R=[];const t=(n,c)=>R.push([n,c]);
{const cv=blobCv();const b=await pBlob([{canvas:cv}]);t('blob: card result -> Blob (png default, no quality)',b instanceof Blob&&b.size===3&&cv.calls[0][0]==='image/png'&&cv.calls[0][1]===undefined)}
t('blob: bare canvas works',(await pBlob([blobCv()])) instanceof Blob);
{const a=blobCv(),b=blobCv();await pBlob([a,{type:'image/jpeg'}]);await pBlob([b,{type:'image/webp',quality:9}]);t('blob: jpeg default 0.92, webp quality clamped to 1',a.calls[0][1]===0.92&&b.calls[0][0]==='image/webp'&&b.calls[0][1]===1)}
{const cv=blobCv();await pBlob([cv,{type:'image/gif'}]);t('blob: unknown type -> png',cv.calls[0][0]==='image/png')}
t('blob: bad src / zero size -> null',(await pBlob([null]))===null&&(await pBlob([{}]))===null&&(await pBlob([blobCv({width:0})]))===null);
t('blob: null / empty blob from toBlob -> null',(await pBlob([blobCv({toBlob(cb){cb(null)}})]))===null&&(await pBlob([blobCv({toBlob(cb){cb(new Blob([]))}})]))===null);
{const n=errs.length;const b=await pBlob([blobCv({toBlob(){throw new Error('SecurityError')}})]);t('blob: toBlob throws (tainted) -> null, logged, resolves',b===null&&errs.length===n+1)}
t('blob: callback called twice -> first wins',(await pBlob([blobCv({toBlob(cb,ty){cb(new Blob(['a'],{type:ty}));cb(null)}})])) instanceof Blob);
{const cv={width:10,height:10,toDataURL:()=>'data:image/png;base64,QUJD'};const b=await pBlob([cv]);t('blob: no toBlob -> fallback via data URL, bytes ABC, type png',b instanceof Blob&&b.size===3&&b.type==='image/png'&&(await b.text())==='ABC')}
t('blob: no toBlob and no toDataURL result -> null',(await pBlob([{width:5,height:5,toDataURL:()=>'data:,'}]))===null);
t('blob: shDataToBlob rejects non-base64 / non-image / junk',run('shDataToBlob(__v)','data:image/png,abc')===null&&run('shDataToBlob(__v)','data:text/plain;base64,QQ==')===null&&run('shDataToBlob(__v)',7)===null&&run('shDataToBlob(__v)','data:image/png;base64,')===null);

/* ৩.৩: মেমোরি ইউআরএল */
{const b=new Blob(['abc'],{type:'image/png'});
const u=run('shBlobURL(__v)',b);
t('url3: Blob -> blob: string, createObjectURL got that blob',u==='blob:test/1'&&FAKEURL.made[0]===b);
t('url3: bad / empty blob -> null, nothing created',run('shBlobURL(__v)',null)===null&&run('shBlobURL(__v)',{})===null&&run('shBlobURL(__v)',new Blob([]))===null&&run('shBlobURL(__v)','blob:x')===null&&FAKEURL.made.length===1);
t('url3: createObjectURL throws / returns junk -> null',(()=>{const f=FAKEURL.createObjectURL;const n=errs.length;FAKEURL.createObjectURL=()=>{throw new Error('x')};const a=run('shBlobURL(__v)',b);FAKEURL.createObjectURL=()=>'http://x';const c=run('shBlobURL(__v)',b);FAKEURL.createObjectURL=f;return a===null&&c===null&&errs.length===n+1})());
t('url3: revoke only blob: strings',run('shBlobRevoke(__v)',u)===true&&FAKEURL.revoked[0]===u&&run('shBlobRevoke(__v)','http://a')===false&&run('shBlobRevoke(__v)',null)===false&&FAKEURL.revoked.length===1);
const o=await pBlob2([blobCv()]);
t('url3: shCardObjectURL -> {url, blob, mime}',o&&o.url.indexOf('blob:')===0&&o.blob instanceof Blob&&o.mime==='image/png');
t('url3: shCardObjectURL bad src -> null; blob null -> null',(await pBlob2([null]))===null&&(await pBlob2([blobCv({toBlob(cb){cb(null)}})]))===null);
t('url3: shCardObjectURL mime follows opts.type',(await pBlob2([blobCv(),{type:'image/jpeg'}])).mime==='image/jpeg')}

/* ৪.১: শেয়ার সমর্থন */
{const sup=(nav,o,secure)=>{ctx.navigator=nav;if(secure===undefined)delete ctx.isSecureContext;else ctx.isSecureContext=secure;const r=run('shShareSupport(__v)',o);delete ctx.navigator;delete ctx.isSecureContext;return r};
const full=()=>({share(){},canShare(d){return !!(d&&d.files&&d.files.length&&d.files[0] instanceof File)}});
let r=sup(full());
t('sup: share + canShare(files) true -> ok',r.ok&&r.reason==='ok'&&r.share&&r.canShare&&r.files===true&&r.secure&&r.msg.length>0);
t('sup: probe file sent to canShare is a tiny PNG File',(()=>{let got=null;sup({share(){},canShare(d){got=d.files[0];return true}});return got instanceof File&&got.type==='image/png'&&got.size>0})());
t('sup: opts.file is the one tested',(()=>{let got=null;const mine=new File(['x'],'a.png',{type:'image/png'});sup({share(){},canShare(d){got=d.files[0];return true}},{file:mine});return got===mine})());
t('sup: no navigator at all -> nonav',(()=>{const r=sup(undefined);return !r.ok&&r.reason==='nonav'&&!r.share&&r.msg.length>0})());
t('sup: navigator without share -> noshare',(()=>{const r=sup({});return !r.ok&&r.reason==='noshare'&&!r.share})());
t('sup: share but no canShare (old browser) -> nofiles, files=false',(()=>{const r=sup({share(){}});return !r.ok&&r.reason==='nofiles'&&r.share&&!r.canShare&&r.files===false})());
t('sup: canShare says false -> nofiles',(()=>{const r=sup({share(){},canShare:()=>false});return !r.ok&&r.reason==='nofiles'&&r.files===false})());
t('sup: canShare throws -> treated as false, no throw',(()=>{const r=sup({share(){},canShare(){throw new TypeError('x')}});return !r.ok&&r.reason==='nofiles'&&r.files===false})());
t('sup: canShare returning truthy non-true (e.g. 1) -> not ok',!sup({share(){},canShare:()=>1}).ok);
t('sup: insecure context -> insecure (even if API present)',(()=>{const r=sup(full(),undefined,false);return !r.ok&&r.reason==='insecure'&&!r.secure})());
t('sup: isSecureContext true / unknown -> secure',sup(full(),undefined,true).secure===true&&sup(full()).secure===true);
t('sup: no File constructor -> nofile (files null)',(()=>{const F=ctx.File;delete ctx.File;ctx.navigator=full();const r=run('shShareSupport()');delete ctx.navigator;ctx.File=F;return !r.ok&&r.reason==='nofile'&&r.files===null})());
t('sup: bad opts ignored; never throws',(()=>{const a=sup(full(),null),b=sup(full(),[1]),c=sup(full(),5);return a.ok&&b.ok&&c.ok})())}

/* ৪.২: শেয়ার পেলোড */
{const bl=new Blob(['abc'],{type:'image/png'});
const pl=run('shSharePayload(__v[0],__v[1],__v[2])',[trip,bl,{}]);
t('pay: files=[File], title = trip name, mime png',pl&&pl.files.length===1&&pl.files[0] instanceof File&&pl.title==='অফিস যাত্রা'&&pl.mime==='image/png'&&pl.files[0].type==='image/png'&&pl.files[0].size===3);
t('pay: file name ASCII amar-kaj-trip-YYYYMMDD.png',/^amar-kaj-trip-\d{8}\.png$/.test(pl.name)&&pl.files[0].name===pl.name);
const lines=pl.text.split('\n');
t('pay: caption lines: title · mode / date / distance · time / max · avg / app',lines.length===5&&lines[0]==='অফিস যাত্রা · বাস'&&/^[০-৯]+ \S+ ২০২৫$/.test(lines[1])&&lines[2]==='মোট দূরত্ব: ১২.৩ কিমি · সময়: ১:০২:০৫'&&lines[3]==='সর্বোচ্চ গতি: ৮০.৯ কিমি/ঘণ্টা · গড় গতি: ১৪.৮ কিমি/ঘণ্টা'&&lines[4]==='আমার কাজ · স্পিডোমিটার');
t('pay: missing data omitted, nothing invented, no dashes',(()=>{const q=run('shSharePayload(__v[0],__v[1],__v[2])',[{id:'tp_s2',s:S},bl,{}]);return q&&q.text.indexOf('—')<0&&q.text.indexOf('মোট দূরত্ব')<0&&q.text.indexOf('সময়')<0&&q.text.split('\n').length===3&&q.text.split('\n')[0]==='আমার ট্রিপ'})());
t('pay: mph unit flows into caption',run('shSharePayload(__v[0],__v[1],__v[2])',[trip,bl,{unit:'mph'}]).text.indexOf('মাইল/ঘণ্টা')>0);
t('pay: jpeg / webp blob -> extension and File type follow blob',(()=>{const j=run('shSharePayload(__v[0],__v[1],__v[2])',[trip,new Blob(['a'],{type:'image/jpeg'}),{}]),w=run('shSharePayload(__v[0],__v[1],__v[2])',[trip,new Blob(['a'],{type:'image/webp'}),{}]);return /\.jpg$/.test(j.name)&&j.files[0].type==='image/jpeg'&&/\.webp$/.test(w.name)})());
t('pay: blob without type -> opts.type, else png',run('shSharePayload(__v[0],__v[1],__v[2])',[trip,new Blob(['a']),{type:'image/webp'}]).mime==='image/webp'&&run('shSharePayload(__v[0],__v[1],__v[2])',[trip,new Blob(['a']),{}]).mime==='image/png');
t('pay: shFileName without a trip has no date part',(()=>{const q=run('shSharePayload(__v[0],__v[1],__v[2])',[{id:'tp_s9',s:S},bl,{}]);return /^amar-kaj-trip-\d{8}\.png$/.test(q.name)&&run('shFileName(__v[0],__v[1])',[null,'image/png'])==='amar-kaj-trip.png'})());
t('pay: bad trip / bad or empty blob / no File -> null, no throw',run('shSharePayload(__v[0],__v[1],__v[2])',[null,bl,{}])===null&&run('shSharePayload(__v[0],__v[1],__v[2])',[trip,null,{}])===null&&run('shSharePayload(__v[0],__v[1],__v[2])',[trip,new Blob([]),{}])===null&&run('shSharePayload(__v[0],__v[1],__v[2])',[trip,{},{}])===null&&(()=>{const F=ctx.File;delete ctx.File;const r=run('shSharePayload(__v[0],__v[1],__v[2])',[trip,bl,{}]);ctx.File=F;return r===null})());
t('pay: input trip not mutated; caption of bad D empty',trip.d===12345&&trip.n==='অফিস যাত্রা'&&run('shCaption(__v)',null)==='')}

/* ৪.৩: ওয়েব শেয়ার ট্রিগার */
{const bl=new Blob(['abc'],{type:'image/png'});
const mk=()=>run('shSharePayload(__v[0],__v[1],__v[2])',[trip,bl,{}]);
const go=(nav,pl,secure)=>{ctx.navigator=nav;if(secure===undefined)delete ctx.isSecureContext;else ctx.isSecureContext=secure;ctx.__v=pl;const p=vm.runInContext('shShareNow(__v)',ctx);delete ctx.navigator;delete ctx.isSecureContext;return p};
const nav=(shareImpl,calls)=>({canShare:d=>!!(d&&d.files&&d.files.length),share(d){calls.push(d);return shareImpl(d)}});
const reset=()=>{vm.runInContext('shShareAt=0',ctx)};
{reset();const calls=[],pl=mk();const r=await go(nav(()=>Promise.resolve(),calls),pl);
t('now: success -> shared, ok, no fallback',r.ok&&r.status==='shared'&&!r.fallback&&r.msg.length>0);
t('now: navigator.share got only files, title, text (same File)',calls.length===1&&Object.keys(calls[0]).sort().join()==='files,text,title'&&calls[0].files[0]===pl.files[0]&&calls[0].title===pl.title&&calls[0].text===pl.text);
t('now: payload not mutated (extra name/mime kept)',pl.name&&pl.mime==='image/png'&&pl.files.length===1)}
{reset();const calls=[];let startedSync=false;const pl=mk();ctx.navigator=nav(()=>{startedSync=true;return Promise.resolve()},calls);ctx.__v=pl;const p=vm.runInContext('shShareNow(__v)',ctx);const syncNow=startedSync;delete ctx.navigator;await p;
t('now: navigator.share is called synchronously (keeps tap permission)',syncNow===true)}
{reset();const calls=[];const r=await go(nav(()=>Promise.reject(Object.assign(new Error('x'),{name:'AbortError'})),calls),mk());const n=errs.length;
t('now: user closes popup (AbortError) -> cancelled, no fallback, not logged',r.status==='cancelled'&&!r.ok&&!r.fallback&&errs.length===n)}
{reset();const r=await go(nav(()=>Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'})),[]),mk());
t('now: NotAllowedError -> failed/gesture, fallback, logged',r.status==='failed'&&r.reason==='gesture'&&r.fallback&&r.msg.length>0)}
{reset();const r=await go(nav(()=>Promise.reject(Object.assign(new Error('x'),{name:'DataError'})),[]),mk());
t('now: DataError -> failed/data, fallback',r.status==='failed'&&r.reason==='data'&&r.fallback)}
{reset();const r=await go(nav(()=>Promise.reject(new Error('boom')),[]),mk());
t('now: other rejection -> failed/error, fallback',r.status==='failed'&&r.reason==='error'&&r.fallback)}
{reset();const r=await go(nav(()=>Promise.reject(Object.assign(new Error('x'),{name:'InvalidStateError'})),[]),mk());
t('now: InvalidStateError -> busy, no fallback',r.status==='busy'&&!r.fallback&&!r.ok)}
{reset();const r=await go(nav(()=>{throw new TypeError('sync')},[]),mk());
t('now: share throws synchronously -> failed, resolves, lock released',r.status==='failed'&&r.fallback&&vm.runInContext('shShareAt',ctx)===0)}
{reset();let release;const calls=[];const n1=nav(()=>new Promise(res=>{release=res}),calls);const p1=go(n1,mk());const r2=await go(n1,mk());release();const r1=await p1;
t('now: second tap while popup open -> busy, share called once',r2.status==='busy'&&!r2.fallback&&calls.length===1&&r1.status==='shared')}
{reset();const calls=[];await go(nav(()=>Promise.resolve(),calls),mk());const r=await go(nav(()=>Promise.resolve(),calls),mk());
t('now: lock released after finish -> next share works',r.status==='shared'&&calls.length===2)}
{reset();vm.runInContext('shShareAt=Date.now()-61000',ctx);const r=await go(nav(()=>Promise.resolve(),[]),mk());
t('now: stale lock (>60 s, popup never answered) is ignored',r.status==='shared')}
{reset();const r=await go(undefined,mk());
t('now: no navigator -> unsupported/nonav, fallback',r.status==='unsupported'&&r.reason==='nonav'&&r.fallback&&r.msg.length>0)}
{reset();const r=await go({canShare:()=>true},mk());
t('now: no share function -> unsupported/noshare',r.status==='unsupported'&&r.reason==='noshare'&&r.fallback)}
{reset();const r=await go({share(){}},mk());
t('now: share without canShare -> unsupported/nofiles',r.status==='unsupported'&&r.reason==='nofiles'&&r.fallback)}
{reset();const calls=[];const r=await go(nav(()=>Promise.resolve(),calls),mk(),false);
t('now: insecure page -> unsupported/insecure, share never called',r.status==='unsupported'&&r.reason==='insecure'&&calls.length===0)}
{reset();const calls=[];const r=await go({canShare:()=>false,share(d){calls.push(d)}},mk());
t('now: canShare false for this file -> unsupported, share never called',r.status==='unsupported'&&r.fallback&&calls.length===0)}
{reset();const r=await go(nav(()=>Promise.resolve(),[]),null);const r2=await go(nav(()=>Promise.resolve(),[]),{files:[]});const r3=await go(nav(()=>Promise.resolve(),[]),{files:[new File([],'e.png')]});const r4=await go(nav(()=>Promise.resolve(),[]),'x');
t('now: bad / empty payload -> failed/nopayload, fallback, no throw',[r,r2,r3,r4].every(x=>x.status==='failed'&&x.reason==='nopayload'&&x.fallback))}
{reset();const calls=[];const pl=mk();delete pl.title;pl.text='';await go(nav(()=>Promise.resolve(),calls),pl);
t('now: empty title/text are left out of the share data',Object.keys(calls[0]).join()==='files')}
{reset();const r=await go(nav(()=>({}),[]),mk());
t('now: share returning non-promise -> treated as shared',r.status==='shared')}
{reset();const r=await go(nav(()=>Promise.resolve(),[]),mk());
t('now: result shape {ok,status,reason,fallback,msg}',['ok','status','reason','fallback','msg'].every(k=>k in r)&&r.reason==='shared')}
}
/* ৪.৪: ফলব্যাক ডাউনলোড */
{const bl=new Blob(['abc'],{type:'image/png'});
const mk=()=>run('shSharePayload(__v[0],__v[1],__v[2])',[trip,bl,{}]);
const timers=[];ctx.setTimeout=(f,ms)=>{timers.push([f,ms]);return timers.length};
const mkDoc=(over)=>{const d={anchors:[],appended:[],removed:[],body:{appendChild(a){d.appended.push(a);a.parentNode=d.body},removeChild(a){d.removed.push(a);a.parentNode=null}},
createElement(t){const a={tag:t,style:{},clicks:0,href:'',download:'',click(){this.clicks++;if(d.clickThrows)throw new Error('click')}};d.anchors.push(a);return a}};return Object.assign(d,over||{})};
const dl=(doc,win,v,o)=>{const od=ctx.document;ctx.document=doc;if(win)ctx.window=win;else delete ctx.window;ctx.__v=[v,o];const r=vm.runInContext('shDownloadNow(__v[0],__v[1])',ctx);ctx.document=od;delete ctx.window;return r};
const reset=()=>{timers.length=0;FAKEURL.made.length=0;FAKEURL.revoked.length=0};

{reset();const d=mkDoc();const pl=mk();const r=dl(d,null,pl);const a=d.anchors[0];
t('dl: payload -> downloaded, ok, msg, name from payload',r.ok&&r.status==='downloaded'&&r.reason==='downloaded'&&r.name===pl.name&&r.msg.length>0);
t('dl: hidden <a download href> clicked once, href is the blob url',d.anchors.length===1&&a.tag==='a'&&a.clicks===1&&a.download===pl.name&&a.href==='blob:test/1'&&a.style.display==='none');
t('dl: anchor appended then removed again',d.appended[0]===a&&d.removed[0]===a&&a.parentNode===null);
t('dl: createObjectURL got the same file; revoke is delayed 4 s, not immediate',FAKEURL.made[0]===pl.files[0]&&FAKEURL.revoked.length===0&&timers.length===1&&timers[0][1]===4000);
timers[0][0]();t('dl: after the delay the url is revoked',FAKEURL.revoked[0]==='blob:test/1')}
{reset();const d=mkDoc();const r=dl(d,null,bl);
t('dl: plain Blob works, name falls back to amar-kaj-trip.png',r.ok&&r.name==='amar-kaj-trip.png'&&d.anchors[0].download==='amar-kaj-trip.png')}
{reset();const d=mkDoc();const r=dl(d,null,{blob:new Blob(['x'],{type:'image/jpeg'}),url:'blob:x',mime:'image/jpeg'});
t('dl: shCardObjectURL-style result uses its blob, jpeg -> .jpg',r.ok&&/\.jpg$/.test(r.name))}
{reset();const d=mkDoc();const r=dl(d,null,mk(),{name:'আমার ট্রিপ.png'});
t('dl: non-ASCII custom name is cleaned to a safe ASCII name',r.ok&&/^[A-Za-z0-9._-]+$/.test(r.name)&&/\.png$/.test(r.name))}
{reset();const d=mkDoc();const r=dl(d,null,mk(),{name:'my-run'});
t('dl: custom name without extension gets the right one',r.name==='my-run.png')}
{reset();const d=mkDoc();const r=dl(d,null,mk(),{name:'../../x/evil'});
t('dl: path characters stripped from the name',r.ok&&r.name.indexOf('/')<0&&r.name.indexOf('..')<0)}
{reset();const d=mkDoc();const o={name:'a.png'};const pl=mk();const before=JSON.stringify([pl.name,pl.files.length,o]);dl(d,null,pl,o);
t('dl: input payload and opts not mutated',JSON.stringify([pl.name,pl.files.length,o])===before)}

/* ভুল ইনপুট */
{reset();const d=mkDoc();const rs=[null,undefined,'x',{},{files:[]},{files:[new File([],'e.png')]},new Blob([]),{blob:new Blob([])}].map(v=>dl(d,null,v));
t('dl: bad / empty source -> failed/nofile, no anchor, no url made',rs.every(r=>!r.ok&&r.status==='failed'&&r.reason==='nofile'&&r.msg.length>0)&&d.anchors.length===0&&FAKEURL.made.length===0)}
{reset();const od=ctx.document;ctx.document=undefined;ctx.__v=[mk(),{}];const r=vm.runInContext('shDownloadNow(__v[0],__v[1])',ctx);ctx.document=od;
t('dl: no document -> failed/nodoc, no url made',!r.ok&&r.reason==='nodoc'&&FAKEURL.made.length===0)}
{reset();const f=FAKEURL.createObjectURL;FAKEURL.createObjectURL=()=>{throw new Error('x')};const n=errs.length;const r=dl(mkDoc(),null,mk());FAKEURL.createObjectURL=f;
t('dl: createObjectURL fails -> failed/nourl, no throw',!r.ok&&r.reason==='nourl'&&errs.length===n+1)}
{reset();const d=mkDoc({clickThrows:true});const n=errs.length;const r=dl(d,null,mk());
t('dl: click throws -> failed/error, logged, anchor removed, url revoked at once',!r.ok&&r.status==='failed'&&r.reason==='error'&&errs.length===n+1&&d.removed.length===1&&FAKEURL.revoked.length===1&&timers.length===0)}
{reset();const d=mkDoc({createElement(){return null}});const r=dl(d,null,mk());
t('dl: createElement returns nothing -> failed, url revoked',!r.ok&&r.status==='failed'&&FAKEURL.revoked.length===1)}
{reset();const d=mkDoc({body:null,documentElement:{appendChild(a){d.appended.push(a)}}});const r=dl(d,null,mk());
t('dl: no document.body -> uses documentElement',r.ok&&d.appended.length===1)}

/* download অ্যাট্রিবিউট না মানা ব্রাউজার */
{reset();const opened=[];const d=mkDoc({createElement(t){const a={tag:t,style:{}};d.anchors.push(a);return a}});
const r=dl(d,{open(u,w){opened.push([u,w]);return {}}},mk());
t('dl: no download attribute -> opened in a new tab, ok, no click',r.ok&&r.status==='opened'&&opened.length===1&&opened[0][0]==='blob:test/1'&&opened[0][1]==='_blank'&&d.appended.length===0);
t('dl: opened url is kept for 60 s, not 4 s',timers.length===1&&timers[0][1]===60000&&FAKEURL.revoked.length===0)}
{reset();const d=mkDoc({createElement(t){const a={tag:t,style:{}};d.anchors.push(a);return a}});const r=dl(d,{open(){return null}},mk());
t('dl: popup blocked -> failed/blocked, url revoked at once',!r.ok&&r.reason==='blocked'&&FAKEURL.revoked.length===1&&timers.length===0)}
{reset();const d=mkDoc({createElement(t){const a={tag:t,style:{}};d.anchors.push(a);return a}});const r=dl(d,null,mk());
t('dl: no download attribute and no window.open -> failed/blocked',!r.ok&&r.reason==='blocked'&&FAKEURL.revoked.length===1)}

/* শেয়ারের সঙ্গে জোড়া */
{reset();const calls=[];ctx.navigator={};delete ctx.isSecureContext;ctx.__v=mk();const sr=await vm.runInContext('shShareNow(__v)',ctx);delete ctx.navigator;
const d=mkDoc();const r=sr.fallback?dl(d,null,mk()):null;
t('dl: unsupported share result (fallback true) -> download works end to end',sr.status==='unsupported'&&sr.fallback&&r&&r.ok&&d.anchors[0].clicks===1)}
{reset();ctx.navigator={canShare:()=>true,share(){const e=new Error('c');e.name='AbortError';return Promise.reject(e)}};ctx.__v=mk();vm.runInContext('shShareAt=0',ctx);const sr=await vm.runInContext('shShareNow(__v)',ctx);delete ctx.navigator;
t('dl: cancelled share has fallback false, so the caller must not download',sr.status==='cancelled'&&sr.fallback===false)}
{reset();const r=dl(mkDoc(),null,mk());t('dl: result shape {ok,status,reason,name,msg}',['ok','status','reason','name','msg'].every(k=>k in r))}
}
R.forEach(([n,c])=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false});
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)})();

