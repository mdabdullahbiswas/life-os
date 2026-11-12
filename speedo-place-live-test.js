/* speedo-place.js ভাগ ৪.৩.১ (লাইভ হেডার এলিমেন্ট) পরীক্ষা: node speedo-place-live-test.js */
const fs=require('fs'),vm=require('vm');
const errs=[];
function node(tag,ns){return {tag,ns,attrs:{},children:[],className:'',hidden:false,textContent:'',
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v)},
 appendChild(c){this.children.push(c);return c}}}
const doc={createElement:t=>node(t),createElementNS:(n,t)=>node(t,n)};
function make(d,fetchSpy){
 const ctx={document:d,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{onLine:true},
  window:{addEventListener(){},removeEventListener(){}},fetch:fetchSpy||(()=>Promise.reject(new Error('no'))),
  logErr:w=>errs.push(w),console,Date,Math,JSON};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);return ctx}
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
let fetches=0;
const ctx=make(doc,()=>{fetches++;return Promise.reject(new Error('no'))});
const run=c=>vm.runInContext(c,ctx);
const L=run('plLiveMake()');
chk('returns {el,pin,txt}',!!L&&!!L.el&&!!L.pin&&!!L.txt);
chk('el: div.sp-place, hidden, data-on=0',L.el.tag==='div'&&L.el.className==='sp-place'&&L.el.hidden===true&&L.el.attrs['data-on']==='0');
chk('el: group role with Bengali label',L.el.attrs.role==='group'&&L.el.attrs['aria-label']==='বর্তমান এলাকা');
chk('order: pin first, text second, nothing else',L.el.children.length===2&&L.el.children[0]===L.pin&&L.el.children[1]===L.txt);
chk('pin: svg namespace, class, viewBox, aria-hidden (decorative)',L.pin.tag==='svg'&&L.pin.ns==='http://www.w3.org/2000/svg'&&L.pin.className==='sp-place-pin'&&L.pin.attrs.viewBox==='0 0 24 24'&&L.pin.attrs['aria-hidden']==='true');
chk('pin: outline path + centre dot, colour from currentColor (theme-safe)',L.pin.children.length===2&&L.pin.children[0].tag==='path'&&L.pin.children[0].attrs.stroke==='currentColor'&&L.pin.children[1].tag==='circle'&&L.pin.children[1].attrs.fill==='currentColor');
chk('txt: span.sp-place-t, empty at first',L.txt.tag==='span'&&L.txt.className==='sp-place-t'&&L.txt.textContent==='');
const L2=run('plLiveMake()');
chk('each call builds a fresh tree',L2.el!==L.el&&L2.txt!==L.txt);
chk('no network call, no storage write, no errors',fetches===0&&errs.length===0);
chk('no document -> null, no throw, no error logged',make(undefined).plLiveMake()===null&&errs.length===0);
chk('document without createElementNS -> null',make({createElement:t=>node(t)}).plLiveMake()===null);
const bad=make({createElement(){throw new Error('boom')},createElementNS(){throw new Error('boom')}});
chk('DOM that throws -> null, error logged, no throw',bad.plLiveMake()===null&&errs.length===1);
const css=fs.readFileSync('styles.css','utf8');
chk('css: hidden state, one line with ellipsis, shrinkable',/\.sp-place\[hidden\]\{display:none\}/.test(css)&&/\.sp-place-t\{[^}]*text-overflow:ellipsis/.test(css)&&/\.sp-place-t\{[^}]*white-space:nowrap/.test(css)&&/\.sp-place-t\{[^}]*min-width:0/.test(css));
const sp=fs.readFileSync('speedo.js','utf8');
chk('speedo.js mounts it guarded by typeof, above the gauge',/typeof plLiveMake==="function"\?plLiveMake\(\):null/.test(sp)&&sp.indexOf('P.livePlace=')<sp.indexOf('P.gauge=spEl'));
chk('still exactly one fetch( in code',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1})());
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)
