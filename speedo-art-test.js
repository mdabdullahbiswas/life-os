const fs=require('fs'),vm=require('vm');
const errs=[];
/* ছোট নকল DOM: শুধু createElementNS, setAttribute, appendChild, removeChild, firstChild, textContent */
function el(tag){const e={tag,attrs:{},kids:[],textContent:'',
setAttribute(k,v){this.attrs[k]=String(v)},
appendChild(c){this.kids.push(c);return c},
removeChild(c){this.kids.splice(this.kids.indexOf(c),1)},
get firstChild(){return this.kids[0]||null}};return e}
const doc={createElementNS:(ns,t)=>el(t)};
const ctx={logErr:(w)=>errs.push(w),console,Math,Object,String,Number,isFinite,Array,document:doc};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('speedo-art.js','utf8'),ctx);
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const walk=(e,f)=>{f(e);e.kids.forEach(k=>walk(k,f))};
const all=(e,cls)=>{const r=[];walk(e,x=>{if((x.attrs['class']||'').split(' ').includes(cls))r.push(x)});return r};

/* স্কেলের সর্বোচ্চ */
const modes=['walk','run','cycle','moto','bus','car','train','boat'];
chk('max kmh table',JSON.stringify(modes.map(m=>run('sgMax(__v,"kmh")',m)))===JSON.stringify([12,24,48,120,120,160,160,60]));
chk('max mph table',JSON.stringify(modes.map(m=>run('sgMax(__v,"mph")',m)))===JSON.stringify([8,16,32,80,80,100,100,40]));
chk('no/unknown mode -> unset value (120 / 80)',run('sgMax(null,"kmh")')===120&&run('sgMax("plane","kmh")')===120&&run('sgMax(undefined,"mph")')===80);
chk('unknown unit -> kmh',run('sgMax("walk","x")')===12&&run('sgMax("walk")')===12);
chk('prototype names are not modes',run('sgMax("toString","kmh")')===120&&run('sgMax("none","kmh")')===120&&run('sgMax("constructor","mph")')===80);

/* বড় দাগ ≤ ৮ ঘর, সংখ্যা পূর্ণ */
const maxes=[12,24,48,120,160,60,8,16,32,80,100,40];
chk('every scale: 3..8 major cells',maxes.every(m=>{const s=run('sgStep(__v)',m),n=m/s.major;return Number.isInteger(n)&&n>=3&&n<=8}));
chk('step table (12→2, 24→4, 48→8, 120→20, 160→20, 60→10, 8→1, 80→10, 100→20, 40→5)',JSON.stringify([12,24,48,120,160,60,8,80,100,40].map(m=>run('sgStep(__v)',m).major))===JSON.stringify([2,4,8,20,20,10,1,10,20,5]));
chk('minor per major: step1→1, step 2/4/8→2, step 5/10/20/25/40→5',JSON.stringify([1,2,4,8,5,10,20,25,40].map(s=>{const m=run('sgStep(__v)',s*6);return m.per}))===JSON.stringify([1,2,2,2,5,5,5,5,5]));
chk('step of bad max is safe',run('sgStep(__v)',0).major===1&&run('sgStep(__v)',NaN).major===1&&run('sgStep(__v)',"x").major===1&&run('sgStep(__v)',-5).per===1);
chk('step: a max no table step fits (9) falls back to a quarter; 7 fits step 1',run('sgStep(__v)',9).major===9/4&&run('sgStep(__v)',9).per===1&&run('sgStep(__v)',7).major===1);

/* দাগ */
let tk=run('sgTicks(__v)',120);
chk('ticks 120: first v=0 at -135, last v=120 at +135',tk[0].v===0&&tk[0].a===-135&&tk[tk.length-1].v===120&&tk[tk.length-1].a===135);
chk('ticks 120: 7 major (0..120 by 20), 4 minor between each? count 31',tk.filter(t=>t.major).length===7&&tk.length===31);
chk('ticks 120: majors are multiples of 20, increasing angles',tk.filter(t=>t.major).every(t=>t.v%20===0)&&tk.every((t,i)=>i===0||t.a>tk[i-1].a));
chk('ticks 12 (step 2, per 2): 13 ticks, majors at even values',(()=>{const t=run('sgTicks(__v)',12);return t.length===13&&t.filter(x=>x.major).map(x=>x.v).join()==="0,2,4,6,8,10,12"})());
chk('ticks 8 (step 1, per 1): all major, 9 ticks',(()=>{const t=run('sgTicks(__v)',8);return t.length===9&&t.every(x=>x.major)})());
chk('all tick values are whole numbers for every scale',maxes.every(m=>run('sgTicks(__v)',m).every(t=>Number.isInteger(t.v))));
chk('ticks bad max -> []',run('sgTicks(__v)',0).length===0&&run('sgTicks(__v)',"a").length===0&&run('sgTicks(__v)',NaN).length===0);

/* কোণ */
chk('angle 0/half/max',run('sgAngle(0,120)')===-135&&run('sgAngle(60,120)')===0&&run('sgAngle(120,120)')===135);
chk('angle clamps above max, negative, NaN, string, bad max',run('sgAngle(500,120)')===135&&run('sgAngle(-3,120)')===-135&&run('sgAngle(NaN,120)')===-135&&run('sgAngle("5",120)')===-135&&run('sgAngle(5,0)')===-135&&run('sgAngle(5,NaN)')===-135);
chk('angle is linear (30/120 = -67.5)',run('sgAngle(30,120)')===-67.5);

/* জ্যামিতি */
const p0=run('sgPolar(10,0)'),p90=run('sgPolar(10,90)'),p180=run('sgPolar(10,180)'),pm=run('sgPolar(10,-90)');
chk('polar: 0° up, 90° right, 180° down, -90° left',p0[0]===100&&p0[1]===90&&p90[0]===110&&p90[1]===100&&p180[0]===100&&p180[1]===110&&pm[0]===90&&pm[1]===100);
chk('arc path: big arc flag 1, clockwise',/^M[\d. -]+ A94 94 0 1 1 [\d. -]+$/.test(run('sgArc(94,-135,135)')));
chk('arc path: short arc flag 0',/ 0 0 1 /.test(run('sgArc(94,0,90)')));
chk('arc starts bottom-left, ends bottom-right (y>100, x<100 then x>100)',(()=>{const m=run('sgArc(94,-135,135)').match(/^M([\d.]+) ([\d.]+) A94 94 0 1 1 ([\d.]+) ([\d.]+)$/);return +m[1]<100&&+m[2]>100&&+m[3]>100&&+m[4]>100})());

/* বাংলা অঙ্ক */
chk('bn digits',run('sgBn(120)')==='১২০'&&run('sgBn(0)')==='০'&&run('sgBn(48)')==='৪৮'&&run('sgBn("a1")')==='a১');

/* গতিমিটার বানানো */
let g=run('sgMake({mode:"car",unit:"kmh"})');
chk('make returns handle with svg element',g&&g.el&&g.el.tag==='svg'&&g.el.attrs.viewBox==='0 0 200 200'&&g.el.attrs['aria-hidden']==='true');
chk('make: car kmh scale max 160',g.max()===160&&g.value()===0&&g.angle()===-135);
chk('make: track, scale, needle, hub in order, then the speed arc (7.9.5)',g.el.kids.map(k=>k.attrs['class']).join()==='sp-g-track,sp-g-scale,sp-g-needle,sp-g-hub,sp-g-val');
chk('make: track arc path from -135 to +135',/ A94 94 0 1 1 /.test(g.el.kids[0].attrs.d));
const labels=()=>all(g.el,'sp-g-lb').map(x=>x.textContent);
chk('make: labels are Bengali, 0..160 by 20 (9 labels)',labels().join()==='০,২০,৪০,৬০,৮০,১০০,১২০,১৪০,১৬০');
chk('make: ticks count 9 major + 4*8 minor lines = 41',all(g.el,'sp-g-tk').length===41&&all(g.el,'maj').length===9);
chk('make: needle at 0 rotated -135 around the centre',g.el.kids[2].attrs.transform==='rotate(-135 100 100)');
chk('needle hand is a polygon pointing up from the centre',(()=>{const h=g.el.kids[2].kids[0];return h.tag==='polygon'&&/^96\.8,100 100,44 103\.2,100 100,112$/.test(h.attrs.points)})());
g.set(80);
chk('set(80) on 160 -> rotate(0)',g.angle()===0&&g.el.kids[2].attrs.transform==='rotate(0 100 100)'&&g.value()===80);
g.set(400);
chk('set beyond max sticks at the end, value kept',g.angle()===135&&g.el.kids[2].attrs.transform==='rotate(135 100 100)'&&g.value()===400);
g.set(-4);chk('set negative -> 0',g.value()===0&&g.angle()===-135);
g.set(NaN);chk('set NaN -> 0',g.value()===0);g.set("9");chk('set string -> 0',g.value()===0);g.set(null);chk('set null -> 0',g.value()===0&&g.angle()===-135);
g.set(40);
g.setScale(12);
chk('setScale(12): scale redrawn (labels 0..12 by 2), no leftover old ticks',labels().join()==='০,২,৪,৬,৮,১০,১২'&&all(g.el,'sp-g-tk').length===13&&g.el.kids[1].kids.length===13+7);
chk('setScale keeps the speed: 40 on max 12 sticks at the end',g.max()===12&&g.value()===40&&g.angle()===135);
g.set(6);g.setScale(120);
chk('setScale back to 120: 6 -> -135+270*6/120 = -121.5',g.angle()===-121.5&&g.el.kids[2].attrs.transform==='rotate(-121.5 100 100)');
const before=labels().join();g.setScale(0);g.setScale(NaN);g.setScale("5");g.setScale(-1);
chk('setScale with bad max changes nothing',g.max()===120&&labels().join()===before);
chk('make: explicit opts.max wins over mode/unit',run('sgMake(__v)',{max:60,mode:"car",unit:"kmh"}).max()===60);
chk('make: bad opts.max falls back to mode scale',run('sgMake(__v)',{max:-5,mode:"walk",unit:"mph"}).max()===8&&run('sgMake(__v)',{max:"x",mode:"bus"}).max()===120);
chk('make: no opts -> unset kmh scale',run('sgMake()').max()===120&&run('sgMake(5)').max()===120&&run('sgMake(null)').max()===120);
chk('make: opts.value sets the starting needle',(()=>{const h=run('sgMake(__v)',{max:120,value:60});return h.value()===60&&h.angle()===0})());
chk('make: bad opts.value -> 0',run('sgMake(__v)',{value:-3}).value()===0&&run('sgMake(__v)',{value:"x"}).value()===0&&run('sgMake(__v)',{value:NaN}).value()===0);
chk('two gauges are independent',(()=>{const a=run('sgMake(__v)',{max:120}),b=run('sgMake(__v)',{max:60});a.set(60);return a.angle()===0&&b.angle()===-135&&a.max()===120&&b.max()===60})());
chk('mph unit scale for car is 100 with labels 0..100 by 20',(()=>{const h=run('sgMake(__v)',{mode:"car",unit:"mph"});return h.max()===100&&all(h.el,'sp-g-lb').map(x=>x.textContent).join()==='০,২০,৪০,৬০,৮০,১০০'})());
chk('no errors were logged so far',errs.length===0);

/* document নেই বা অচল হলে */
chk('no document -> null, no throw',(()=>{const d=ctx.document;delete ctx.document;const r=run('sgMake()');ctx.document=d;return r===null})());
chk('document without createElementNS -> null',(()=>{const d=ctx.document;ctx.document={};const r=run('sgMake()');ctx.document=d;return r===null})());
chk('createElementNS that throws -> null and logged',(()=>{const d=ctx.document,n=errs.length;ctx.document={createElementNS:()=>{throw new Error('boom')}};const r=run('sgMake()');ctx.document=d;return r===null&&errs.length===n+1})());
chk('set/setScale errors are logged, not thrown',(()=>{const h=run('sgMake()'),n=errs.length;h.el.kids[2].setAttribute=()=>{throw new Error('x')};h.set(5);h.setScale(60);return errs.length===n+2})());
chk('works when logErr is missing',(()=>{const l=ctx.logErr;delete ctx.logErr;const d=ctx.document;ctx.document={createElementNS:()=>{throw new Error('b')}};const r=run('sgMake()');ctx.document=d;ctx.logErr=l;return r===null})());

/* ফাইলের মিল */
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),css=fs.readFileSync('styles.css','utf8'),spjs=fs.readFileSync('speedo.js','utf8');
const scripts=[...idx.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>m[1]);
chk('wiring: speedo-art.js loads right after speedo.js, before home.js and app.js',(()=>{const i=scripts.indexOf('speedo.js'),j=scripts.indexOf('speedo-art.js');return i>=0&&j===i+1&&j<scripts.indexOf('home.js')&&j<scripts.indexOf('app.js')})());
chk('wiring: speedo-art.js is cached by sw.js and the version is past v72',sw.includes('"./speedo-art.js"')&&+sw.match(/const V = "amar-kaj-v(\d+)"/)[1]>=73);
chk('wiring: stylesheet has every gauge class the drawing uses',['.sp-g-svg','.sp-g-track','.sp-g-tk','.sp-g-lb','.sp-g-hand','.sp-g-hub'].every(k=>css.includes(k)));
chk('wiring: the placeholder dashed border is gone',!/\.sp-gauge\{[^}]*dashed/.test(css));
chk('wiring: spPage inserts the gauge before the digital and spPaintPage syncs the scale',/P\.g=typeof sgMake==="function"/.test(spjs)&&/P\.gauge\.insertBefore|P\.gauge\.appendChild\(P\.g\.el\)/.test(spjs)&&/P\.g\.setScale\(sgMax\(md,un\)\)/.test(spjs));
chk('wiring: every class the file draws exists in the stylesheet (scale/needle are unstyled groups)',[...fs.readFileSync('speedo-art.js','utf8').matchAll(/"(sp-g-[a-z]+)(?: (?:maj|min))?"/g)].map(m=>m[1]).filter(c=>c!=='sp-g-scale'&&c!=='sp-g-needle').every(c=>css.includes('.'+c)));

/* ধাপ ৭.৯.৩: পটভূমির রং */
chk('rgb: hex -> r,g,b (both cases)',run('sgRgb("#22a55b")')==='34,165,91'&&run('sgRgb("#E5484D")')==='229,72,77'&&run('sgRgb("#000000")')==='0,0,0');
chk('rgb: bad input -> null',['','#fff','22a55b','#22a55','#22a55bb','#gggggg',null,undefined,5,{},'red'].every(v=>run('sgRgb(__v)',v)===null));
const styleOf=()=>{const m={};return {m,style:{setProperty:(k,v)=>{m[k]=v},removeProperty:k=>{delete m[k]}},attrs:{},setAttribute(k,v){this.attrs[k]=v}}};
chk('skin: valid colour sets --sp-c, --sp-rgb, data-skin=1',(()=>{const e=styleOf();const r=run('sgSkin(__v[0],__v[1])',[e,'#3b82f6']);return r===true&&e.m['--sp-c']==='#3b82f6'&&e.m['--sp-rgb']==='59,130,246'&&e.attrs['data-skin']==='1'})());
chk('skin: empty/invalid colour clears both, data-skin=0 (no borrowed mode colour)',(()=>{const e=styleOf();run('sgSkin(__v[0],__v[1])',[e,'#3b82f6']);const r=run('sgSkin(__v[0],__v[1])',[e,'']);return r===false&&!('--sp-c' in e.m)&&!('--sp-rgb' in e.m)&&e.attrs['data-skin']==='0'})());
chk('skin: bad element -> false, no throw',run('sgSkin(null,"#3b82f6")')===false&&run('sgSkin({},"#3b82f6")')===false&&run('sgSkin(5,"#3b82f6")')===false);
chk('skin: throwing element is logged, false',(()=>{const n=errs.length;const e={style:{setProperty(){throw new Error('x')}},setAttribute(){}};const r=run('sgSkin(__v,"#3b82f6")',e);return r===false&&errs.length===n+1})());
chk('skin: all eight mode colours from speedo.js are valid',(()=>{const m=fs.readFileSync('speedo.js','utf8').match(/var SP_MODE_COLOR=\{([^}]*)\}/)[1].match(/#[0-9a-f]{6}/g);return m.length===8&&m.every(c=>run('sgRgb(__v)',c)!==null)})());
chk('wiring: spPaintPage sets the mode colour on the page root, guarded',/typeof sgSkin==="function"\)sgSkin\(P\.root,spModeColor\(md\)\)/.test(spjs));
chk('wiring: css has hero gradient and gauge glow driven by --sp-rgb with a theme default',/\.sp-hero\{--sp-def:[^}]*radial-gradient[^}]*var\(--sp-rgb,var\(--sp-def\)\)/.test(css)&&/\.sp-gauge::before\{[^}]*var\(--sp-rgb,var\(--sp-def\)\)/.test(css)&&(css.match(/--sp-def:157,134,255/g)||[]).length>=2);

/* ধাপ ৭.৯.৪: কাঁটার মসৃণ ছুটে চলা */
chk('ease: moves toward the target, never past it, one frame < full gap',(()=>{const n=run('sgEase(0,100,16,120)');return n>0&&n<100})());
chk('ease: frame-rate independent (60 x 16.667ms ≈ 30 x 33.333ms ≈ 1 x 100ms chained)',(()=>{let a=0,b=0;for(let i=0;i<30;i++)a=run('sgEase(__v[0],100,16.6667,120)',[a]);for(let i=0;i<15;i++)b=run('sgEase(__v[0],100,33.3333,120)',[b]);return Math.abs(a-b)<0.01})());
chk('ease: 220ms time constant -> about 63% of the gap after 220ms (two 100ms + one 20ms step)',(()=>{let v=0;[100,100,20].forEach(d=>v=run('sgEase(__v[0],100,__v[1],120)',[v,d]));return v>62&&v<64.5})());
chk('ease: works downward too and never goes below the target',(()=>{let v=100;for(let i=0;i<500;i++)v=run('sgEase(__v[0],20,16,120)',[v]);return v===20})());
chk('ease: snaps to target when the gap < 0.05% of the scale',run('sgEase(99.99,100,16,120)')===100&&run('sgEase(0,0.05,16,120)')===0.05);
chk('ease: dt clamped to 100ms (a 5 s pause moves the same as 100ms)',run('sgEase(0,100,5000,120)')===run('sgEase(0,100,100,120)'));
chk('ease: negative/NaN dt -> no movement; bad values -> jump to target',run('sgEase(10,100,-5,120)')===10&&run('sgEase(10,100,NaN,120)')===10&&run('sgEase(NaN,100,16,120)')===100&&run('sgEase(10,100,16,0)')===100&&run('sgEase(10,"x",16,120)')===0);
chk('ease: converges in well under 2 s at 60 fps',(()=>{let v=0,n=0;while(v!==100&&n<1000){v=run('sgEase(__v[0],100,16.6667,120)',[v]);n++}return n<120})());
const mkRaf=()=>{const q=[];let nid=1;return {q,raf:f=>{const id=nid++;q.push([id,f]);return id},caf:id=>{const i=q.findIndex(x=>x[0]===id);if(i>=0)q.splice(i,1)},step:ts=>{const c=q.splice(0);c.forEach(x=>x[1](ts))}}};
const mk=(o)=>{const r=mkRaf();const h=run('sgMake(__v)',Object.assign({max:120,raf:r.raf,caf:r.caf},o||{}));return {r,h}};
chk('glide: needle does not jump, steps towards the target over frames',(()=>{const {r,h}=mk();h.glide(60);const a0=h.angle();r.step(1000);const a1=h.angle();r.step(1016);const a2=h.angle();return a0===-135&&a1>-135&&a2>a1&&a2<0&&h.animating()&&h.value()===60&&h.shown()>0&&h.shown()<60})());
chk('glide: first frame uses a 16 ms step (no huge first jump from an arbitrary timestamp)',(()=>{const {r,h}=mk();h.glide(60);r.step(987654);return h.shown()>0&&h.shown()<60*0.1})());
chk('glide: arrives exactly at the target and stops the loop',(()=>{const {r,h}=mk();h.glide(60);let ts=1000;for(let i=0;i<200&&h.animating();i++){r.step(ts);ts+=16.67}return h.shown()===60&&h.angle()===0&&!h.animating()&&r.q.length===0})());
chk('glide: new target mid-way continues from where the needle is (no restart, one loop only)',(()=>{const {r,h}=mk();h.glide(100);r.step(0);r.step(50);const m=h.shown();h.glide(20);h.glide(30);return r.q.length===1&&h.shown()===m&&h.value()===30})());
chk('glide: slowing down moves the needle back smoothly',(()=>{const {r,h}=mk({value:100});h.glide(0);r.step(0);r.step(16);return h.shown()<100&&h.shown()>0&&h.angle()<sgA(100)})());
function sgA(v){return run('sgAngle(__v,120)',v)}
chk('glide: same value as shown -> no loop started',(()=>{const {r,h}=mk({value:50});h.glide(50);return !h.animating()&&r.q.length===0})());
chk('glide: bad values glide to 0 (like set)',(()=>{const {r,h}=mk({value:60});h.glide(NaN);const a=h.value()===0;h.glide("x");h.glide(-5);h.glide(null);return a&&h.value()===0&&h.animating()})());
chk('set: cancels animation and jumps',(()=>{const {r,h}=mk();h.glide(100);r.step(0);h.set(30);return !h.animating()&&r.q.length===0&&h.shown()===30&&h.value()===30&&h.angle()===run('sgAngle(30,120)')})());
chk('stop: cancels the loop, needle sits at the target',(()=>{const {r,h}=mk();h.glide(90);r.step(0);h.stop();return !h.animating()&&r.q.length===0&&h.shown()===90&&h.angle()===run('sgAngle(90,120)')})());
chk('stop/set twice is harmless',(()=>{const {h}=mk();h.stop();h.stop();h.set(5);h.set(5);return h.shown()===5})());
chk('setScale mid-glide keeps shown/target and the loop keeps running',(()=>{const {r,h}=mk();h.glide(100);r.step(0);r.step(40);const d=h.shown();h.setScale(160);const ok=h.shown()===d&&h.value()===100&&h.animating();r.step(60);return ok&&h.shown()>d&&h.max()===160})());
chk('setScale re-angles the needle at once (shown value on the new scale)',(()=>{const {h}=mk({value:60});h.setScale(12);return h.angle()===135&&h.shown()===60})());
chk('no raf available -> glide behaves like set',(()=>{const h=run('sgMake(__v)',{max:120});h.glide(60);return !h.animating()&&h.shown()===60&&h.angle()===0})());
chk('reduced motion (data-lite on <html>) -> glide jumps, no loop',(()=>{const {r,h}=mk();const d=ctx.document;ctx.document=Object.assign({},d,{documentElement:{hasAttribute:k=>k==='data-lite'}});h.glide(60);ctx.document=d;return !h.animating()&&r.q.length===0&&h.shown()===60})());
chk('reduced motion (prefers-reduced-motion media) -> glide jumps',(()=>{const {r,h}=mk();ctx.matchMedia=q=>({matches:/reduce/.test(q)});h.glide(60);delete ctx.matchMedia;return h.shown()===60&&!h.animating()})());
chk('matchMedia throwing -> motion stays on',(()=>{ctx.matchMedia=()=>{throw new Error('m')};const r=run('sgMotionOff()');delete ctx.matchMedia;return r===false})());
chk('motion off is false by default (no <html>, no matchMedia)',run('sgMotionOff()')===false);
chk('a throwing raf is logged; needle lands on the target',(()=>{const n=errs.length;const h=run('sgMake(__v)',{max:120,raf:()=>{throw new Error('r')},caf:()=>{}});h.glide(60);return errs.length===n+1&&h.shown()===60&&!h.animating()})());
chk('a throwing frame is logged; loop stops; needle lands on the target',(()=>{const {r,h}=mk();h.glide(60);r.step(0);const n=errs.length;const orig=h.el.kids[2].setAttribute;h.el.kids[2].setAttribute=()=>{throw new Error('p')};r.step(16);h.el.kids[2].setAttribute=orig;return errs.length>=n+1&&!h.animating()&&h.shown()===60})());
chk('opts.raf non-function is ignored (falls back to global/none)',(()=>{const h=run('sgMake(__v)',{max:120,raf:"x",caf:5});h.glide(60);return h.shown()===60})());
chk('two gauges animate independently',(()=>{const a=mk(),b=mk();a.h.glide(100);a.r.step(0);a.r.step(30);return b.h.shown()===0&&a.h.shown()>0})());
chk('wiring: speedo.js documents glide/set/stop for the page gauge',/P\.g\.glide\(/.test(spjs)&&/P\.g\.stop\(\)/.test(spjs));

/* ধাপ ৭.৯.৫: গতির রং */
const sc=(v,m)=>run('sgSpeedColor(__v[0],__v[1])',[v,m]);
chk('color: 0 blue, 1/3 green, 2/3 orange, max red',sc(0,120)==='#3b82f6'&&sc(40,120)==='#22c55e'&&sc(80,120)==='#f97316'&&sc(120,120)==='#ef4444');
chk('color: over max stays red, bad v/max -> blue',sc(500,120)==='#ef4444'&&sc(-3,120)==='#3b82f6'&&sc(NaN,120)==='#3b82f6'&&sc('x',120)==='#3b82f6'&&sc(50,0)==='#3b82f6'&&sc(50,NaN)==='#3b82f6');
chk('color: relative to the scale (walk 12 = car 160 at full; same fraction same colour)',sc(12,12)===sc(160,160)&&sc(6,12)===sc(80,160));
chk('color: midpoints blend smoothly (all valid hex, channels monotone blue->green on 0..1/3)',(()=>{let p=null;for(let i=0;i<=40;i++){const c=sc(i,120);if(!/^#[0-9a-f]{6}$/.test(c))return false;const g=parseInt(c.slice(3,5),16);if(p!==null&&g<p)return false;p=g}return true})());
chk('color: every step of 0..120 is a valid hex',(()=>{for(let i=0;i<=120;i++)if(!/^#[0-9a-f]{6}$/.test(sc(i,120)))return false;return true})());
chk('gauge color(): follows set, blue at 0, red at max',(()=>{const h=run('sgMake(__v)',{max:120});const a=h.color();h.set(120);const b=h.color();h.set(40);return a==='#3b82f6'&&b==='#ef4444'&&h.color()==='#22c55e'})());
chk('gauge: colour & arc follow the shown value, not the target (glide)',(()=>{const r=(()=>{const q=[];return {q,raf:f=>{q.push(f);return q.length},caf:()=>{q.length=0},step:t=>{const f=q.shift();if(f)f(t)}}})();const h=run('sgMake(__v)',{max:120,raf:r.raf,caf:r.caf});h.glide(120);r.step(0);r.step(16);return h.color()!==sc(120,120)&&h.color()===sc(h.shown(),120)})());
chk('gauge: setScale recolours at once (60 of 120 -> 60 of 60 = red)',(()=>{const h=run('sgMake(__v)',{max:120,value:60});const a=h.color();h.setScale(60);return a===sc(60,120)&&h.color()==='#ef4444'})());
chk('value arc is the last child, hidden at 0, shown with a path otherwise',(()=>{const h=run('sgMake(__v)',{max:120});const arc=h.el.kids[h.el.kids.length-1];const z=arc.attrs['data-on']==='0';h.set(60);return z&&(arc.attrs['class']||'')==='sp-g-val'&&arc.attrs['data-on']==='1'&&/^M/.test(arc.attrs.d)&&h.el.kids.length===5})());
chk('--sp-s is set on the svg and its parent when they have a style',(()=>{const h=run('sgMake(__v)',{max:120});const m={};const st={setProperty:(k,v)=>{m[k]=v}};h.el.style=st;const pm={};h.el.parentNode={style:{setProperty:(k,v)=>{pm[k]=v}}};h.set(120);return m['--sp-s']==='#ef4444'&&pm['--sp-s']==='#ef4444'})());
chk('a throwing style never breaks painting',(()=>{const h=run('sgMake(__v)',{max:120});h.el.style={setProperty:()=>{throw new Error('s')}};const n=errs.length;h.set(60);return h.shown()===60&&errs.length===n})());
chk('css: hand, hub, arc and number use --sp-s',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-g-hand\{fill:var\(--sp-s,/.test(css)&&/\.sp-g-hub\{[^}]*stroke:var\(--sp-s,/.test(css)&&/\.sp-g-val\{[^}]*stroke:var\(--sp-s,/.test(css)&&/\.sp-num\{[^}]*color:color-mix\(in srgb,var\(--sp-s,/.test(css)})());

/* ধাপ ৭.৯.৬: বড় সংখ্যা */
chk('sgShow rounds, bad/<=0 -> 0, never -0',run('sgShow(46.7)')===47&&run('sgShow(46.4)')===46&&run('sgShow(-3)')===0&&run('sgShow(NaN)')===0&&run('sgShow("x")')===0&&Object.is(run('sgShow(-0.2)'),0)&&run('sgShow(0.4)')===0);
chk('sgNumText in Bengali digits',run('sgNumText(46.7)')==='৪৭'&&run('sgNumText(0)')==='০'&&run('sgNumText(120)')==='১২০');
chk('num element follows set/glide frames (shown value)',(()=>{const num={textContent:'০'};const q=[];const h=run('sgMake(__v)',{max:120,num,raf:f=>{q.push(f);return 1},caf:()=>{q.length=0}});h.set(60);const a=num.textContent;h.glide(100);q.shift()(0);q.shift()(16);const mid=num.textContent;let g=0;while(q.length&&g++<200)q.shift()(g*100);return a==='৬০'&&mid!==a&&mid!=='১০০'&&num.textContent==='১০০'})());
chk('num starts at the initial value; bad num option ignored',(()=>{const num={textContent:''};run('sgMake(__v)',{max:120,value:30,num});const h=run('sgMake(__v)',{max:120,num:"x"});h.set(5);return num.textContent==='৩০'})());
chk('num is not rewritten when text is unchanged',(()=>{let w=0,t='০';const num={get textContent(){return t},set textContent(x){w++;t=x}};const h=run('sgMake(__v)',{max:120,num});const n=w;h.set(0);h.set(0);return w===n})());
chk('num reduced motion: glide lands at once',(()=>{const num={textContent:''};const h=run('sgMake(__v)',{max:120,num,raf:()=>1});ctx.matchMedia=()=>({matches:true});h.glide(80);delete ctx.matchMedia;return num.textContent==='৮০'})());
chk('wiring: speedo.js passes num:P.num to sgMake',/num:P\.num/.test(spjs));

/* ধাপ ৭.৯.৭: তথ্যের সারির লেখা */
const fs_=(v,u)=>JSON.stringify(run('sgFmtSpeed(__v[0],__v[1])',[v,u]));
chk('speed kmh: 6.25 m/s -> 22.5',fs_(6.25,'kmh')===JSON.stringify({n:'২২.৫',u:'কিমি/ঘণ্টা'}));
chk('speed mph: 10 m/s -> 22.4',fs_(10,'mph')===JSON.stringify({n:'২২.৪',u:'মাইল/ঘণ্টা'}));
chk('speed unknown/missing unit -> kmh; >=100 whole number',run('sgFmtSpeed(1,"x")').u==='কিমি/ঘণ্টা'&&run('sgFmtSpeed(30,"kmh")').n==='১০৮'&&run('sgFmtSpeed(0,"kmh")').n==='০.০');
chk('speed bad -> null',run('sgFmtSpeed(-1,"kmh")')===null&&run('sgFmtSpeed(NaN,"kmh")')===null&&run('sgFmtSpeed("x","kmh")')===null&&run('sgFmtSpeed(Infinity,"kmh")')===null&&run('sgFmtSpeed(null,"kmh")')===null);
const fd=(v,u)=>JSON.stringify(run('sgFmtDist(__v[0],__v[1])',[v,u]));
chk('dist km: <1 km in metres',fd(850,'kmh')===JSON.stringify({n:'৮৫০',u:'মিটার'})&&fd(0,'kmh')===JSON.stringify({n:'০',u:'মিটার'}));
chk('dist km: 999.6 m is 1.00 km (no "1000 m")',fd(999.6,'kmh')===JSON.stringify({n:'১.০০',u:'কিমি'}));
chk('dist km decimals: 2 (<10), 1 (<100), 0',fd(1234,'kmh').includes('১.২৩')&&fd(12345,'kmh').includes('১২.৩')&&fd(123456,'kmh').includes('"১২৩"'));
chk('dist mph: always miles (1609.344 m = 1.00)',fd(1609.344,'mph')===JSON.stringify({n:'১.০০',u:'মাইল'})&&fd(100,'mph').includes('০.০৬'));
chk('dist bad -> null',run('sgFmtDist(-5,"kmh")')===null&&run('sgFmtDist(NaN,"mph")')===null&&run('sgFmtDist(undefined,"kmh")')===null);
chk('time: mm:ss under an hour, h:mm:ss otherwise, Bengali',run('sgFmtTime(320)')==='০৫:২০'&&run('sgFmtTime(3920)')==='১:০৫:২০'&&run('sgFmtTime(0)')==='০০:০০'&&run('sgFmtTime(3599.9)')==='৫৯:৫৯'&&run('sgFmtTime(36000)')==='১০:০০:০০');
chk('time bad -> null',run('sgFmtTime(-1)')===null&&run('sgFmtTime(NaN)')===null&&run('sgFmtTime("5")')===null);

/* ধাপ ৭.৯.৮: কম্পাস */
chk('sgDirName: 8 directions at 0,45,..315',JSON.stringify([0,45,90,135,180,225,270,315].map(d=>run('sgDirName(__v)',d)))===JSON.stringify(["উত্তর","উত্তর-পূর্ব","পূর্ব","দক্ষিণ-পূর্ব","দক্ষিণ","দক্ষিণ-পশ্চিম","পশ্চিম","উত্তর-পশ্চিম"]));
chk('sgDirName: boundaries 22.4 vs 22.5, 337.4 vs 337.5, 359.9',run('sgDirName(22.4)')==='উত্তর'&&run('sgDirName(22.5)')==='উত্তর-পূর্ব'&&run('sgDirName(337.4)')==='উত্তর-পশ্চিম'&&run('sgDirName(337.5)')==='উত্তর'&&run('sgDirName(359.9)')==='উত্তর');
chk('sgDirName: wraps (360, 450, -90), bad -> null',run('sgDirName(360)')==='উত্তর'&&run('sgDirName(450)')==='পূর্ব'&&run('sgDirName(-90)')==='পশ্চিম'&&run('sgDirName(NaN)')===null&&run('sgDirName("x")')===null&&run('sgDirName(null)')===null&&run('sgDirName(Infinity)')===null);
const dsave=ctx.document;ctx.document={createElementNS:(ns,t)=>el(t),createElement:t=>el(t)};
const cm=()=>run('sgCompassMake()');
chk('compass: starts unknown (dash, dim, no name)',(()=>{const c=cm();const lb=c.el.kids[1];return c.el.attrs['class']==='sp-cmp'&&c.el.attrs['data-on']==='0'&&lb.textContent==='—'&&!c.has()&&c.deg()===null&&c.name()===null})());
chk('compass: set(90) -> east, arrow at 90, on',(()=>{const c=cm();c.set(90);return c.name()==='পূর্ব'&&c.angle()===90&&c.el.attrs['data-on']==='1'&&c.el.kids[1].textContent==='পূর্ব'&&c.has()})());
chk('compass: arrow transform follows (attribute fallback without style)',(()=>{const c=cm();c.set(45);const rot=c.el.kids[0].kids.find(k=>k.attrs['class']==='sp-c-rot');return rot.attrs.transform==='rotate(45 50 50)'})());
chk('compass: style transform used when style exists',(()=>{const c=cm();const rot=c.el.kids[0].kids.find(k=>k.attrs['class']==='sp-c-rot');rot.style={};c.set(200);return rot.style.transform==='rotate(200deg)'})());
chk('compass: shortest turn 358 -> 2 goes +4 (no spin back)',(()=>{const c=cm();c.set(358);c.set(2);return c.angle()===362&&c.deg()===2})());
chk('compass: shortest turn 2 -> 358 goes -4',(()=>{const c=cm();c.set(2);c.set(358);return c.angle()===-2})());
chk('compass: 180 degree turn is stable, repeated same value no move',(()=>{const c=cm();c.set(10);c.set(10);const a=c.angle();c.set(190);return a===10&&Math.abs(c.angle()-10)===180})());
chk('compass: many wraps stay continuous (full circle in 10 steps = +360)',(()=>{const c=cm();c.set(0);for(let i=1;i<=10;i++)c.set(i*36);return Math.abs(c.angle()-360)<1e-9})());
chk('compass: input beyond 360 / negative normalised in deg()',(()=>{const c=cm();c.set(-90);const a=c.deg();c.set(450);return a===270&&c.deg()===90})());
chk('compass: unknown keeps last angle, dims, dash; next valid turns from there',(()=>{const c=cm();c.set(100);c.set(null);const a=c.angle(),on=c.el.attrs['data-on'],t=c.el.kids[1].textContent;c.set(NaN);c.set("x");c.set(110);return a===100&&on==='0'&&t==='—'&&c.angle()===110&&c.el.attrs['data-on']==='1'})());
chk('compass: no document -> null, no throw',(()=>{const d=ctx.document;delete ctx.document;const r=run('sgCompassMake()');ctx.document=d;return r===null})());
chk('compass: error is logged, never thrown',(()=>{const c=cm();const n=errs.length;Object.defineProperty(c.el.kids[1],'textContent',{set(x){throw new Error('t')},get(){return''}});c.set(10);return errs.length===n+1})());
ctx.document=dsave;
chk('css: compass pieces and reduced motion',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-cmp\{/.test(css)&&/\.sp-c-rot\{[^}]*transition/.test(css)&&/prefers-reduced-motion:reduce\)\{\.sp-c-rot\{transition:none/.test(css)&&/data-lite\] \.sp-c-rot\{transition:none/.test(css)})());
chk('wiring: speedo.js puts the compass in P.compass',/sgCompassMake\(\)/.test(spjs)&&/P\.compass\.appendChild\(P\.cmp\.el\)/.test(spjs));

/* ধাপ ৭.৯.৯: সিগন্যালের সূচক */
{const d0=ctx.document;ctx.document={createElementNS:(ns,t)=>el(t),createElement:t=>el(t)};
const sg=()=>run('sgSignalMake()');
const barsOn=c=>c.el.kids[0].kids.filter(b=>b.attrs['class']==='sp-sg-b on').length;
chk('signal: starts with no info (0 bars, dash, data-q none, label)',(()=>{const c=sg();return c.el.attrs['data-q']==='none'&&barsOn(c)===0&&c.el.kids[1].textContent==='—'&&c.el.attrs['aria-label']==='সিগন্যাল: জানা নেই'&&c.el.attrs.role==='img'&&c.el.kids[0].kids.length===3&&c.code()===null&&c.bars()===0})());
chk('signal: good -> 3 bars, fair -> 2, weak -> 1 (names, data-q)',(()=>{const c=sg(),r=[];[['good','ভালো',3],['fair','মোটামুটি',2],['weak','দুর্বল',1]].forEach(([k,n,b])=>{c.set({code:k,bn:'x',bars:b});r.push(barsOn(c)===b&&c.el.attrs['data-q']===k&&c.el.kids[1].textContent===n&&c.name()===n&&c.bars()===b&&c.el.attrs['aria-label']==='সিগন্যাল: '+n)});return r.every(Boolean)})());
chk('signal: works with the real spSigQ shape (via set)',(()=>{const c=sg();c.set({code:'fair',bn:'মোটামুটি',bars:2});return barsOn(c)===2})());
chk('signal: lit bars are the first ones (small to large)',(()=>{const c=sg();c.set({code:'fair',bars:2});return c.el.kids[0].kids.map(b=>b.attrs['class']).join()==='sp-sg-b on,sp-sg-b on,sp-sg-b'})());
chk('signal: bars clamped 0..3, floored; missing bars use the code default',(()=>{const c=sg();c.set({code:'good',bars:9});const a=barsOn(c);c.set({code:'good',bars:-4});const b=barsOn(c);c.set({code:'good',bars:1.9});const d=barsOn(c);c.set({code:'fair'});return a===3&&b===0&&d===1&&barsOn(c)===2})());
chk('signal: unknown/bad q -> back to no info',['good','x',null,undefined,5,{},{code:'toString'},{code:'constructor'}].every(q=>{const c=sg();c.set({code:'good',bars:3});c.set(q);return q==='good'?true:(barsOn(c)===0&&c.el.attrs['data-q']==='none'&&c.name()===null)}));
chk('signal: name comes from own table, not an untrusted q.bn',(()=>{const c=sg();c.set({code:'weak',bn:'<b>hack</b>',bars:1});return c.name()==='দুর্বল'&&c.el.kids[1].textContent==='দুর্বল'})());
chk('signal: no document -> null; error logged not thrown',(()=>{const c=sg();const n=errs.length;Object.defineProperty(c.el.kids[1],'textContent',{set(x){throw new Error('t')},get(){return''}});c.set({code:'good',bars:3});const e=errs.length===n+1;const dd=ctx.document;delete ctx.document;const r=run('sgSignalMake()');ctx.document=dd;return e&&r===null})());
chk('css: signal bars and reduced motion',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-sg-b\.on\{background:var\(--q\)\}/.test(css)&&/data-q="good"\]\{--q:#22c55e\}/.test(css)&&/prefers-reduced-motion:reduce\)\{\.sp-sg-b\{transition:none/.test(css)})());
chk('wiring: speedo.js puts the indicator in P.signal and has spSigPaint',/sgSignalMake\(\)/.test(spjs)&&/P\.signal\.appendChild\(P\.sig\.el\)/.test(spjs)&&/function spSigPaint\(/.test(spjs));
ctx.document=d0}

/* ধাপ ৭.৯.১০: শুরু/থামা বাটন */
{const d0=ctx.document;ctx.document={createElementNS:(ns,t)=>el(t),createElement:t=>{const e=el(t);e.hidden=false;e.disabled=false;e.listeners={};e.addEventListener=(n,f)=>{e.listeners[n]=f};return e}};
const cm2=o=>run('sgCtlMake(__v)',o);
const go=c=>c.el.kids[0],en=c=>c.el.kids[1];
chk('ctl: starts off (disabled, grey, no end button)',(()=>{const c=cm2();return c.el.attrs['class']==='sp-ctl-row'&&go(c).attrs['data-st']==='off'&&go(c).disabled===true&&go(c).attrs['aria-disabled']==='true'&&en(c).hidden===true&&c.state()==='off'})());
chk('ctl: texts per state (idle শুরু, run বিরতি, pause আবার শুরু), aria-label same',(()=>{const c=cm2();return [['idle','শুরু'],['run','বিরতি'],['pause','আবার শুরু']].every(([s,t])=>{c.set(s);return go(c).textContent===t&&go(c).attrs['aria-label']===t&&go(c).attrs['data-st']===s&&go(c).disabled===false})})());
chk('ctl: end button only in run/pause',(()=>{const c=cm2();return ['idle','off','x',null].every(s=>{c.set(s);return en(c).hidden===true})&&['run','pause'].every(s=>{c.set(s);return en(c).hidden===false})})());
chk('ctl: bad state -> off (safe side)',(()=>{const c=cm2();c.set('run');c.set('toString');const a=c.state();c.set('run');c.set(undefined);return a==='off'&&c.state()==='off'&&go(c).disabled===true})());
chk('ctl: ask shows confirm text + red flag only on run/pause',(()=>{const c=cm2();c.set('run',{ask:true});const a=en(c).textContent==='নিশ্চিত করুন'&&en(c).attrs['data-ask']==='1'&&c.ask();c.set('run');const b=en(c).textContent==='শেষ'&&en(c).attrs['data-ask']==='0'&&!c.ask();c.set('idle',{ask:true});return a&&b&&!c.ask()&&en(c).attrs['data-ask']==='0'&&en(c).textContent==='শেষ'})());
chk('ctl: ask must be exactly true',(()=>{const c=cm2();c.set('run',{ask:1});const a=c.ask();c.set('run',{ask:'yes'});return !a&&!c.ask()})());
chk('ctl: tapMain calls main(state); off does nothing',(()=>{const r=[];const c=cm2({onMain:s=>r.push(s)});const a=c.tapMain();c.set('idle');c.tapMain();c.set('run');c.tapMain();c.set('pause');c.tapMain();return a===false&&r.join()==='idle,run,pause'})());
chk('ctl: tapEnd only in run/pause',(()=>{let n=0;const c=cm2({onEnd:()=>n++});const a=[c.tapEnd()];c.set('idle');a.push(c.tapEnd());c.set('run');a.push(c.tapEnd());c.set('pause');a.push(c.tapEnd());return a.join()==='false,false,true,true'&&n===2})());
chk('ctl: on({main,end}) replaces handlers; bad values clear',(()=>{const r=[];const c=cm2({onMain:()=>r.push('old')});c.on({main:()=>r.push('m'),end:()=>r.push('e')});c.set('run');c.tapMain();c.tapEnd();c.on({main:5,end:'x'});c.tapMain();c.tapEnd();c.on(null);return r.join()==='m,e'})());
chk('ctl: clicks reach the taps',(()=>{const r=[];const c=cm2({onMain:s=>r.push('m'+s),onEnd:()=>r.push('e')});c.set('run');go(c).listeners.click();en(c).listeners.click();return r.join()==='mrun,e'})());
chk('ctl: handler error logged, never thrown, tap still true',(()=>{const n=errs.length;const c=cm2({onMain:()=>{throw new Error('x')},onEnd:()=>{throw new Error('y')}});c.set('run');const a=c.tapMain(),b=c.tapEnd();return a&&b&&errs.length===n+2})());
chk('ctl: no document -> null',(()=>{const d=ctx.document;delete ctx.document;const r=run('sgCtlMake()');ctx.document=d;return r===null})());
chk('css: pulse keyframes, two speeds, reduced motion + lite off',(()=>{const css=fs.readFileSync('styles.css','utf8');return /@keyframes spPulse\{/.test(css)&&/\.sp-go\[data-st="idle"\]::before\{animation:spPulse 2s/.test(css)&&/\.sp-go\[data-st="run"\]::before\{animation:spPulse 1\.4s/.test(css)&&/prefers-reduced-motion:reduce\)\{\.sp-go::before\{animation:none/.test(css)&&/data-lite\] \.sp-go::before\{animation:none/.test(css)&&/\.sp-go\[data-st="pause"\]::before/.test(css)===false})());
chk('wiring: speedo.js puts the buttons in P.ctl',/sgCtlMake\(\)/.test(spjs)&&/P\.ctl\.appendChild\(P\.go\.el\)/.test(spjs));
ctx.document=d0}

/* ধাপ ৭.৯.১১: নতুন সর্বোচ্চ গতির ঝলক ও কম্পন */
const rm=o=>run('sgRecMake(__v)',o);
chk('rec: ramp-up from zero never fires (best below minV)',(()=>{const r=rm();return [0.2,0.5,0.9,0.99].every((v,i)=>r.feed(v,i*1000)===false)&&r.best()===0.99})());
chk('rec: fires on a new max once best >= minV (1 m/s)',(()=>{const r=rm();r.feed(1,0);return r.feed(1.5,1000)===true&&r.best()===1.5})());
chk('rec: not a new max (equal/lower) -> false, best kept',(()=>{const r=rm({best:5});return r.feed(5,0)===false&&r.feed(4,1000)===false&&r.best()===5})());
chk('rec: cooldown 8 s between events, best still rises',(()=>{const r=rm({best:5});const a=r.feed(6,0),b=r.feed(7,1000),c=r.feed(8,7999),d=r.feed(9,8000);return a&&!b&&!c&&d&&r.best()===9})());
chk('rec: custom minV/gapMs; bad ones fall back',(()=>{const r=rm({best:3,minV:5,gapMs:10});const a=r.feed(4,0);const r2=rm({best:5,gapMs:10});const b=r2.feed(6,0),c=r2.feed(7,5),d=r2.feed(8,10);const r3=rm({minV:-1,gapMs:'x',best:'q'});return !a&&b&&!c&&d&&r3.best()===0&&r3.feed(0.5,0)===false})());
chk('rec: bad v ignored (no change, false)',(()=>{const r=rm({best:5});return [NaN,-1,'x',null,undefined,Infinity].every(v=>r.feed(v,0)===false)&&r.best()===5})());
chk('rec: now missing/bad uses clock; a clock going backwards does not lock events',(()=>{const r=rm({best:5});const a=r.feed(6);const b=r.feed(7,NaN);r.reset(5);r.feed(6,10000);const c=r.feed(7,100);return a===true&&b===false&&c===true})());
chk('rec: reset(best) clears cooldown and sets the baseline',(()=>{const r=rm({best:5});r.feed(6,0);r.reset(2);const a=r.best()===2&&r.feed(3,1)===true;r.reset();return a&&r.best()===0&&r.feed(5,2)===false})());
chk('flash: toggles data-flash a/b (restarts the animation each time)',(()=>{const e={a:{},setAttribute(k,v){this.a[k]=v},getAttribute(k){return this.a[k]??null}};const r=[];for(let i=0;i<3;i++){run('sgFlash(__v)',e);r.push(e.a['data-flash'])}return r.join()==='a,b,a'})());
chk('flash: element without getAttribute still gets "a"; bad element false',(()=>{const e={a:{},setAttribute(k,v){this.a[k]=v}};return run('sgFlash(__v)',e)===true&&e.a['data-flash']==='a'&&run('sgFlash(__v)',null)===false&&run('sgFlash(__v)',{})===false})());
chk('buzz: vibrates two short pulses when available',(()=>{let got=null;ctx.navigator={vibrate:p=>{got=p;return true}};const r=run('sgBuzz()');delete ctx.navigator;return r===true&&JSON.stringify(got)==='[30,40,30]'})());
chk('buzz: no vibrate API / throwing / reduced motion -> false, no throw',(()=>{const a=run('sgBuzz()');ctx.navigator={};const b=run('sgBuzz()');ctx.navigator={vibrate(){throw new Error('v')}};const c=run('sgBuzz()');ctx.navigator={vibrate:()=>true};ctx.matchMedia=()=>({matches:true});const d=run('sgBuzz()');delete ctx.matchMedia;delete ctx.navigator;return a===false&&b===false&&c===false&&d===false})());
chk('buzz: vibrate returning false -> false',(()=>{ctx.navigator={vibrate:()=>false};const r=run('sgBuzz()');delete ctx.navigator;return r===false})());
chk('css: flash keyframes on tile and gauge, off for reduced motion and lite',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-tile\[data-flash="a"\]\{animation:spFlashA/.test(css)&&/\.sp-tile\[data-flash="b"\]\{animation:spFlashB/.test(css)&&/@keyframes spFlashA/.test(css)&&/@keyframes spFlashB/.test(css)&&/\.sp-gauge\[data-flash="a"\]::before\{animation:spGlowA/.test(css)&&/@keyframes spGlowB/.test(css)&&/prefers-reduced-motion:reduce\)\{\.sp-tile\[data-flash\]/.test(css)&&/data-lite\] \.sp-tile\[data-flash\]/.test(css)})());
chk('wiring: speedo.js creates P.rec and has spRecordFeed',/P\.rec=typeof sgRecMake/.test(spjs)&&/function spRecordFeed\(/.test(spjs));
/* ধাপ ৭.৯.১২: স্পিডোমিটারের নিজের "সবসময় কম" সুইচ (sgCalmSet) */
chk('calm: sgCalmSet(true) -> sgMotionOff true; sgCalmSet(false) -> back to false',(()=>{run('sgCalmSet(true)');const a=run('sgMotionOff()');run('sgCalmSet(false)');return a===true&&run('sgMotionOff()')===false})());
chk('calm: only true turns it on (1, "true", null, undefined, objects -> off)',(()=>{const r=[1,"true","x",null,undefined,{},[],0].every(v=>{run('sgCalmSet(__v)',v);return run('sgMotionOff()')===false});run('sgCalmSet(false)');return r})());
chk('calm: glide jumps with no loop (needle and shown value land on the target)',(()=>{const {r,h}=mk();run('sgCalmSet(true)');h.glide(60);run('sgCalmSet(false)');return !h.animating()&&r.q.length===0&&h.shown()===60})());
chk('calm: off again -> glide animates as before',(()=>{const {r,h}=mk();run('sgCalmSet(true)');run('sgCalmSet(false)');h.glide(60);return h.animating()&&r.q.length===1})());
chk('calm: buzz is silent (no vibrate call) while calm is on',(()=>{let n=0;ctx.navigator={vibrate:()=>{n++;return true}};run('sgCalmSet(true)');const r=run('sgBuzz()');run('sgCalmSet(false)');const r2=run('sgBuzz()');delete ctx.navigator;return r===false&&r2===true&&n===1})());
chk('calm: sgCalmSet is remembered, no storage read per frame (needs no localStorage in the art file)',!/localStorage|spCfgLoad/.test(fs.readFileSync('speedo-art.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'')));
chk('css: data-calm switches off transitions, pulse and flashes on the speedo page',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-page\[data-calm\] \.sp-c-rot,\.sp-page\[data-calm\] \.sp-sg-b,\.sp-page\[data-calm\] \.sp-go\{transition:none\}/.test(css)&&/\.sp-page\[data-calm\] \.sp-go::before\{animation:none!important\}/.test(css)&&/\.sp-page\[data-calm\] \.sp-tile\[data-flash\],\.sp-page\[data-calm\] \.sp-gauge\[data-flash\]::before\{animation:none!important\}/.test(css)})());
chk('css: every speedo animation/transition selector has a data-calm twin',(()=>{const css=fs.readFileSync('styles.css','utf8');const need=['.sp-c-rot','.sp-sg-b','.sp-go','.sp-go::before','.sp-tile[data-flash]','.sp-gauge[data-flash]::before'];const calm=css.slice(css.indexOf('/* ৭.৯.১২'));return need.every(n=>calm.indexOf('.sp-page[data-calm] '+n)>=0)})());
chk('wiring: speedo.js calls sgCalmSet through spMotionApply',/typeof sgCalmSet==="function"\)sgCalmSet\(rm\)/.test(spjs));

/* ধাপ ৭.৯.১৩: আলো/অন্ধকার থিম */
chk('theme: big number mixes the speed colour with the theme text colour',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-num\{[^}]*color:color-mix\(in srgb,var\(--sp-s,var\(--text\)\) 72%,var\(--text\)\)\}/.test(css)})());
chk('theme: start button background is the mode colour darkened 20%, text stays white, off state keeps its own look',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-go\{[^}]*color:#fff;background:color-mix\(in srgb,var\(--sp-c,var\(--accent\)\) 80%,#000\)/.test(css)&&/\.sp-go\[data-st="off"\]\{background:var\(--line\)/.test(css)})());
chk('theme: the speedo css uses theme variables only (no hardcoded white/black surfaces or text except the button label and sheen)',(()=>{const css=fs.readFileSync('styles.css','utf8');const i=css.indexOf('/* ধাপ ৭.৯.১: স্পিডোমিটার'),j=css.indexOf('.sp-note{');const sp=css.slice(i,j);const bad=sp.match(/(background|color|fill|stroke)\s*:\s*#(fff|ffffff|000|000000|1e1b2b|f6f4fb|231f33)\b/gi)||[];return bad.length>0&&bad.every(b=>/^color\s*:\s*#fff$/i.test(b))})());
chk('theme: hero has dark overrides for both auto (media) and forced dark, and none for forced light',(()=>{const css=fs.readFileSync('styles.css','utf8');return /prefers-color-scheme:dark\)\{:root:not\(\[data-theme="light"\]\) \.sp-hero\{--sp-def:157,134,255\}/.test(css)&&/:root\[data-theme="dark"\] \.sp-hero\{--sp-def:157,134,255\}/.test(css)&&!/data-theme="light"\] \.sp-hero\{/.test(css)})());
chk('theme: contrast of big number >= 3:1 for every speed colour and mode colour on light and dark surfaces',(()=>{const lin=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};const Lm=r=>.2126*lin(r[0])+.7152*lin(r[1])+.0722*lin(r[2]);const cr=(a,b)=>{let x=Lm(a),y=Lm(b);if(x<y){const t=x;x=y;y=t}return(x+.05)/(y+.05)};const mix=(a,b,p)=>a.map((v,i)=>v*p+b[i]*(1-p));const H=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const cols=[[59,130,246],[34,197,94],[249,115,22],[239,68,68]].concat(Object.values(new Function('return '+/var SP_MODE_COLOR=(\{[^}]*\})/.exec(spjs)[1])()).map(H));return cols.every(c=>cr(mix(c,H('#231f33'),.72),[255,255,255])>=3&&cr(mix(c,H('#f0edfa'),.72),H('#1e1b2b'))>=3)})());
chk('theme: white button label >= 3:1 on every darkened mode colour',(()=>{const lin=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};const Lm=r=>.2126*lin(r[0])+.7152*lin(r[1])+.0722*lin(r[2]);const H=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return Object.values(new Function('return '+/var SP_MODE_COLOR=(\{[^}]*\})/.exec(spjs)[1])()).every(h=>{const c=H(h).map(v=>v*.8);return 1.05/(Lm(c)+.05)>=3})})());

/* ধাপ ৭.৯.১৪: ছোট ও বড় ফোনের মাপ */
chk('size: gauge shrinks with viewport width and height (vh fallback, then svh), capped at 340px, centred',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-gauge\{width:min\(100%,340px,56vh\);width:min\(100%,340px,56svh\);margin-inline:auto;container-type:inline-size\}/.test(css)&&/\.sp-gauge\{position:relative;width:min\(100%,340px\);aspect-ratio:1\/1\}/.test(css)})());
chk('size: big number scales with the gauge (cqw) inside @supports, 56px base kept as fallback',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-num\{font-size:56px/.test(css)&&/@supports \(font-size:1cqw\)\{\.sp-num\{font-size:clamp\(34px,17cqw,64px\)\}\}/.test(css)})());
chk('size: the big number stays inside the gauge on every width (34px..64px, ~3 Bengali digits)',(()=>{const f=w=>Math.min(64,Math.max(34,w*.17));return [200,256,288,340].every(w=>f(w)*3*.62<w*.62)})());
chk('size: meta, control row wrap; stat tiles can shrink and wrap long values; end button >=44px',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-meta\{flex-wrap:wrap;/.test(css)&&/\.sp-ctl-row\{flex-wrap:wrap\}/.test(css)&&/\.sp-tile\{min-width:0\}/.test(css)&&/\.sp-tile b\{overflow-wrap:anywhere\}/.test(css)&&/\.sp-end\{min-height:44px\}/.test(css)})());
chk('size: small phone (<=359px) tighter hero, tiles and start button',(()=>{const css=fs.readFileSync('styles.css','utf8');const m=/@media \(max-width:359px\)\{([\s\S]*?)\n\}/.exec(css);return !!m&&/\.sp-hero\{padding:14px 10px\}/.test(m[1])&&/\.sp-tile b\{font-size:17px\}/.test(m[1])&&/\.sp-go\{width:84px;height:84px/.test(m[1])})());
chk('size: tablet/large (>=600px) bigger tiles; landscape short screens smaller gauge',(()=>{const css=fs.readFileSync('styles.css','utf8');return /@media \(min-width:600px\)\{\.sp-tile b\{font-size:22px\}/.test(css)&&/@media \(orientation:landscape\) and \(max-height:520px\)\{\n\.sp-gauge\{width:min\(100%,260px,70vh\);width:min\(100%,260px,70svh\)\}/.test(css)})());
chk('size: start button never below 84px (touch target)',(()=>{const css=fs.readFileSync('styles.css','utf8');return [...css.matchAll(/\.sp-go\{width:(\d+)px/g)].every(m=>+m[1]>=84)})());

/* ধাপ ৭.১০.১: পথের রেখা ক্যানভাসে (sgRtSegs, sgRtFit, sgRouteMake) */
(()=>{
const J=JSON.stringify;
const P0=(la,lo,t)=>[la,lo,t];
chk('route segs: valid points kept as [lat,lng]; extra v ignored',J(run('sgRtSegs(__v)',[[23.8,90.4,0,1.5],[23.9,90.5,5]]))===J([[[23.8,90.4],[23.9,90.5]]]));
chk('route segs: bad points dropped (non-array, short, NaN, out of range, 0/0), non-increasing t dropped',(()=>{const r=run('sgRtSegs(__v)',[null,'x',[1,2],[NaN,2,3],[91,2,3],[1,181,3],[0,0,3],[23,90,10],[23.1,90.1,10],[23.2,90.2,9],[23.3,90.3,11]]);return J(r)===J([[[23,90],[23.3,90.3]]])})());
chk('route segs: not an array -> []',[null,undefined,5,'x',{}].every(v=>J(run('sgRtSegs(__v)',v))==='[]'));
chk('route segs: a gap between two points cuts the line into two parts',(()=>{ctx.__p=[P0(1,1,0),P0(1,2,2),P0(1,3,30),P0(1,4,32)];ctx.__g=[[5,25]];return J(run('sgRtSegs(__p,__g)'))===J([[[1,1],[1,2]],[[1,3],[1,4]]])})());
chk('route segs: gap overlapping one interval cuts only there; gap outside the points cuts nothing; bad gaps ignored',(()=>{ctx.__p=[P0(1,1,0),P0(1,2,10),P0(1,3,20)];ctx.__g=[[12,18]];const a=run('sgRtSegs(__p,__g)');ctx.__g=[[100,200]];const b=run('sgRtSegs(__p,__g)');ctx.__g=[[5,5],[9,1],null,'x',[NaN,3]];const c=run('sgRtSegs(__p,__g)');return J(a)===J([[[1,1],[1,2]],[[1,3]]])&&b.length===1&&b[0].length===3&&c.length===1})());
chk('route fit: all points inside the frame with the 14px padding, uniform scale, centred',(()=>{const f=run('sgRtFit(__v,300,220,14)',[[[23.8,90.4],[23.81,90.43],[23.82,90.41]]]);const xs=f.segs[0].map(p=>p[0]),ys=f.segs[0].map(p=>p[1]);const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);return f.n===3&&mnx>=13.99&&mxx<=286.01&&mny>=13.99&&mxy<=206.01&&Math.abs((mnx+mxx)/2-150)<.02&&Math.abs((mny+mxy)/2-110)<.02&&(Math.abs(mxx-mnx-272)<.05||Math.abs(mxy-mny-192)<.05)})());
chk('route fit: north is up (larger latitude -> smaller y), east is right',(()=>{const f=run('sgRtFit(__v,300,220,14)',[[[10,20],[11,21]]]);const [a,b]=f.segs[0];return b[1]<a[1]&&b[0]>a[0]})());
chk('route fit: longitude is shrunk by cos(latitude) (60° north: 1° east is half as long as 1° north)',(()=>{const f=run('sgRtFit(__v,400,400,0)',[[[60,10],[61,11]]]);const [a,b]=f.segs[0];const dx=b[0]-a[0],dy=a[1]-b[1];const k=Math.cos(60.5*Math.PI/180);return Math.abs(dx/dy-k)<.02})());
chk('route fit: single point / all-same points -> centred, scale 0; no points -> null',(()=>{const f=run('sgRtFit(__v,300,220,14)',[[[5,5]]]);const g=run('sgRtFit(__v,300,220,14)',[[[5,5],[5,5]]]);return J(f.segs)===J([[[150,110]]])&&f.scale===0&&J(g.segs)===J([[[150,110],[150,110]]])&&run('sgRtFit(__v,300,220,14)',[])===null})());
chk('route fit: a straight east-west line sits on the middle row; north-south on the middle column',(()=>{const f=run('sgRtFit(__v,300,220,14)',[[[5,1],[5,2]]]);const g=run('sgRtFit(__v,300,220,14)',[[[1,5],[2,5]]]);return f.segs[0].every(p=>p[1]===110)&&g.segs[0].every(p=>p[0]===150)})());
chk('route fit: input not mutated; tiny frame does not divide by zero',(()=>{const s=[[[1,1],[2,2]]];const c=J(s);const f=run('sgRtFit(__v,10,10,14)',s);return J(s)===c&&f.segs[0].every(p=>isFinite(p[0])&&isFinite(p[1]))})());
/* ক্যানভাসের নকল */
const mkCv=(over)=>{const calls=[];const c={calls,setTransform:(...a)=>calls.push(['T',...a]),clearRect:(...a)=>calls.push(['C',...a]),beginPath:()=>calls.push(['B']),moveTo:(...a)=>calls.push(['M',...a]),lineTo:(...a)=>calls.push(['L',...a]),stroke:()=>calls.push(['S']),fill:()=>calls.push(['F']),arc:(...a)=>calls.push(['A',...a])};Object.assign(c,over||{});const el={attrs:{},className:'',width:0,height:0,setAttribute(k,v){this.attrs[k]=String(v)},getContext(t){return t==='2d'?c:null}};return {c,el,calls}};
const withCv=(cv,fn)=>{const d=ctx.document;ctx.document={createElement:t=>t==='canvas'?cv.el:null};try{return fn()}finally{ctx.document=d}};
chk('route make: canvas element with class, role, label, size (default 300x220, dpr 1)',(()=>{const cv=mkCv();const h=withCv(cv,()=>run('sgRouteMake()'));return h.el===cv.el&&cv.el.className==='sp-route'&&cv.el.attrs.role==='img'&&cv.el.attrs['aria-label']==='পথের রেখা'&&cv.el.width===300&&cv.el.height===220})());
chk('route make: opts.w/h/dpr (dpr capped at 3, bad values -> defaults)',(()=>{const a=mkCv(),b=mkCv(),c=mkCv();withCv(a,()=>run('sgRouteMake(__v)',{w:200,h:100,dpr:2}));withCv(b,()=>run('sgRouteMake(__v)',{w:200,h:100,dpr:9}));withCv(c,()=>run('sgRouteMake(__v)',{w:-1,h:'x',dpr:0.5}));return a.el.width===400&&a.el.height===200&&b.el.width===600&&c.el.width===300&&c.el.height===220})());
chk('route draw: clears, scales by dpr, strokes one polyline (moveTo + lineTo per point), round caps, colour from opts',(()=>{const cv=mkCv();const n=withCv(cv,()=>{const h=run('sgRouteMake(__v)',{dpr:2,color:'#22a55b'});return h.draw([[23.8,90.4,0],[23.81,90.42,2],[23.82,90.41,4]])});const k=cv.calls.map(x=>x[0]).join('');return n===3&&J(cv.calls[0])===J(['T',2,0,0,2,0,0])&&J(cv.calls[1])===J(['C',0,0,300,220])&&k==='TCBMLLS'&&cv.c.strokeStyle==='#22a55b'&&cv.c.lineCap==='round'&&cv.c.lineJoin==='round'&&cv.c.lineWidth===4})());
chk('route draw: gap -> two strokes, no line across the gap',(()=>{const cv=mkCv();const n=withCv(cv,()=>{const h=run('sgRouteMake()');return h.draw([P0(1,1,0),P0(1,2,2),P0(1,3,30),P0(1,4,32)],[[5,25]])});const k=cv.calls.map(x=>x[0]).join('');return n===4&&k==='TCBMLSBMLS'})());
chk('route draw: a one-point part is a dot (arc + fill), a stationary trip is one dot',(()=>{const cv=mkCv();const n=withCv(cv,()=>{const h=run('sgRouteMake()');return h.draw([P0(5,5,0),P0(5,5,2)])});const cv2=mkCv();withCv(cv2,()=>{const h=run('sgRouteMake()');h.draw([P0(1,1,0),P0(1,2,2),P0(1,3,30)],[[5,25]])});const k2=cv2.calls.map(x=>x[0]).join('');return n===2&&k2==='TCBMLSBAF'})());
chk('route draw: nothing valid -> 0, canvas cleared, count 0; redraw repeats the last draw; clear forgets it',(()=>{const cv=mkCv();return withCv(cv,()=>{const h=run('sgRouteMake()');const a=h.draw([]);const b=h.draw([P0(1,1,0),P0(1,2,2)]);const c=h.count();cv.calls.length=0;const d=h.redraw();const e=h.clear();const f=h.redraw();return a===0&&b===2&&c===2&&d===2&&e===true&&f===0&&h.count()===0})})());
chk('route draw: colour falls back to --sp-c then --accent (computed style), then #6b4fd8',(()=>{const mk=(vars)=>{const cv=mkCv();ctx.getComputedStyle=()=>({getPropertyValue:k=>vars[k]||''});withCv(cv,()=>{const h=run('sgRouteMake()');h.draw([P0(1,1,0),P0(1,2,2)])});delete ctx.getComputedStyle;return cv.c.strokeStyle};return mk({'--sp-c':' #14b8a6 ','--accent':'#9d86ff'})==='#14b8a6'&&mk({'--accent':'#9d86ff'})==='#9d86ff'&&mk({})==='#6b4fd8'})());
chk('route draw: opts.color not #rrggbb -> ignored (computed style / default)',(()=>{const cv=mkCv();withCv(cv,()=>{const h=run('sgRouteMake(__v)',{color:'red'});h.draw([P0(1,1,0),P0(1,2,2)])});return cv.c.strokeStyle==='#6b4fd8'})());
chk('route draw: no 2d context -> 0 and no throw; throwing context logged and 0',(()=>{const cv=mkCv();cv.el.getContext=()=>null;const a=withCv(cv,()=>run('sgRouteMake()').draw([P0(1,1,0),P0(1,2,2)]));const cv2=mkCv({stroke(){throw new Error('s')}});const n=errs.length;const b=withCv(cv2,()=>run('sgRouteMake()').draw([P0(1,1,0),P0(1,2,2)]));return a===0&&b===0&&errs.length===n+1})());
chk('route: art file reads no storage and is drawn with the speedo palette only (no map, no network)',!/fetch\(|XMLHttpRequest|localStorage|tile/i.test(fs.readFileSync('speedo-art.js','utf8').split('ধাপ ৭.১০.১')[1].replace(/\/\*[\s\S]*?\*\//g,'')));
chk('route css: card hidden state, canvas fills width, keeps ratio',(()=>{const css=fs.readFileSync('styles.css','utf8');return /\.sp-route-card\[hidden\]\{display:none\}/.test(css)&&/\.sp-route\{display:block;width:100%;height:auto;/.test(css)})());
})();

console.log(ok?'ALL OK':'SOME FAILED');
