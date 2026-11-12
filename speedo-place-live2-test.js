/* speedo-place.js ভাগ ৪.৩.২ (লাইভ হেডারে লেখা) পরীক্ষা: node speedo-place-live2-test.js */
const fs=require('fs'),vm=require('vm');
const errs=[],store={};
function node(tag,ns){return {tag,ns,attrs:{},children:[],className:'',hidden:false,textContent:'',
 setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},appendChild(c){this.children.push(c);return c}}}
const doc={createElement:t=>node(t),createElementNS:(n,t)=>node(t,n)};
const ctx={document:doc,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
 navigator:{onLine:true},window:{addEventListener(){},removeEventListener(){}},fetch:()=>Promise.reject(new Error('no')),logErr:w=>errs.push(w),console,Date,Math,JSON};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);
const run=(c,v,w)=>{ctx.__v=v;ctx.__w=w;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const good={ok:true,name:'ধানমন্ডি, ঢাকা',full:'ধানমন্ডি, ঢাকা, বাংলাদেশ'};
const L=run('plLiveMake()');

chk('set: shows name, unhides, data-on=1, title=full',run('plLiveSet(__v,__w)',L,good)===true&&L.txt.textContent==='ধানমন্ডি, ঢাকা'&&L.el.hidden===false&&L.el.attrs['data-on']==='1'&&L.el.attrs.title==='ধানমন্ডি, ঢাকা, বাংলাদেশ');
chk('set: no full -> title is the name',run('plLiveSet(__v,__w)',L,{ok:true,name:'মিরপুর'})===true&&L.el.attrs.title==='মিরপুর');
chk('set: name trimmed and cut at 120 chars (text stays safe; CSS adds the …)',run('plLiveSet(__v,__w)',L,{ok:true,name:'  '+'ক'.repeat(300)+' '})===true&&L.txt.textContent.length===120);
chk('set: uses textContent only (no HTML injected)',(()=>{run('plLiveSet(__v,__w)',L,{ok:true,name:'<b>x</b>'});return L.txt.textContent==='<b>x</b>'&&L.txt.children.length===0})());
chk('set: same name again does not rewrite DOM text',(()=>{run('plLiveSet(__v,__w)',L,good);let w=0;const d=Object.getOwnPropertyDescriptor(L.txt,'textContent');let v=L.txt.textContent;Object.defineProperty(L.txt,'textContent',{get:()=>v,set:x=>{w++;v=x},configurable:true});run('plLiveSet(__v,__w)',L,good);return w===0&&v==='ধানমন্ডি, ঢাকা'})());

chk('fail (offline/timeout/limit/empty/net) keeps the old name, returns false',['offline','timeout','limit','empty','net','http','bad','coord'].every(w=>run('plLiveSet(__v,__w)',L,{ok:false,why:w,msg:'x'})===false&&L.txt.textContent==='ধানমন্ডি, ঢাকা'&&L.el.hidden===false));
chk('fail why=off hides and empties (user switched feature off)',run('plLiveSet(__v,__w)',L,{ok:false,why:'off'})===false&&L.el.hidden===true&&L.txt.textContent===''&&L.el.attrs['data-on']==='0'&&!('title' in L.el.attrs));
run('plLiveSet(__v,__w)',L,good);
chk('fail why=consent hides too',run('plLiveSet(__v,__w)',L,{ok:false,why:'consent'})===false&&L.el.hidden===true&&L.txt.textContent==='');
const L0=run('plLiveMake()');
chk('fail on a never-shown header leaves it hidden',run('plLiveSet(__v,__w)',L0,{ok:false,why:'net'})===false&&L0.el.hidden===true);
chk('bad input: no throw, false, nothing shown',[[null,good],[{},good],[L0,null],[L0,'x'],[L0,{ok:true,name:''}],[L0,{ok:true,name:'   '}],[L0,{ok:true,name:5}],[L0,{ok:'true',name:'x'}]].every(a=>run('plLiveSet(__v,__w)',a[0],a[1])===false)&&L0.el.hidden===true&&errs.length===0);

run('plLiveSet(__v,__w)',L,good);
chk('clear: empties, hides, drops title',run('plLiveClear(__v)',L)===true&&L.el.hidden===true&&L.txt.textContent===''&&L.el.attrs['data-on']==='0'&&!('title' in L.el.attrs));
chk('clear: bad input -> false',run('plLiveClear(__v)',null)===false&&run('plLiveClear(__v)',{})===false);

/* plLiveUpdate: plPlace को नकल করে নিয়ন্ত্রিত দেরি */
let pend=[];
run('plPlace=function(lat,lng){return new Promise(function(res){__q.push({lat:lat,res:res})})}');
ctx.__q=pend;
const U=run('plLiveMake()');
const p1=run('plLiveUpdate(__v,1,1)',U);
chk('update: nothing shown until the answer arrives',U.el.hidden===true&&pend.length===1);
pend[0].res({ok:true,name:'এক',full:'এক, দেশ',src:'net'});
p1.then(r=>{
 chk('update: answer shown, and caller gets plPlace result unchanged',U.txt.textContent==='এক'&&U.el.hidden===false&&r.src==='net'&&r.name==='এক');
 pend.length=0;
 const a=run('plLiveUpdate(__v,2,2)',U),b=run('plLiveUpdate(__v,3,3)',U);
 pend[1].res({ok:true,name:'নতুন'});
 return b.then(()=>{
  const afterB=U.txt.textContent;
  pend[0].res({ok:true,name:'পুরোনো ধীর'});
  return a.then(r=>{
   chk('update: slow old answer arriving late does NOT overwrite the newer name',afterB==='নতুন'&&U.txt.textContent==='নতুন'&&r.name==='পুরোনো ধীর')})})})
.then(()=>{
 pend.length=0;
 const c=run('plLiveUpdate(__v,4,4)',U);
 run('plLiveClear(__v)',U);
 pend[0].res({ok:true,name:'বাতিল'});
 return c.then(()=>chk('update: answer after clear() is dropped (trip ended)',U.el.hidden===true&&U.txt.textContent===''))})
.then(()=>{
 pend.length=0;
 const d=run('plLiveUpdate(__v,5,5)',U);
 pend[0].res({ok:false,why:'offline',msg:'x'});
 return d.then(r=>chk('update: failed lookup returns the failure, no throw (header now shows the 4.3.4 coordinate fallback)',r.ok===false&&r.why==='offline'&&U.el.hidden===false&&U.fb===true))})
.then(()=>{
 run('plPlace=function(){return Promise.reject(new Error("boom"))}');
 errs.length=0;
 return run('plLiveUpdate(__v,6,6)',U).then(r=>chk('update: plPlace rejecting -> failure result, error logged, no throw',r.ok===false&&errs.length===1))})
.then(()=>run('plLiveUpdate(__v,1,1)',null)).then(r=>{
 chk('update: no header -> failure result, no throw',r.ok===false);
 chk('this part makes no direct network call; still exactly one fetch( in code',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1})());
 console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)});
