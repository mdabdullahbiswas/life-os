/* speedo-place.js ভাগ ৪.৩.৩ (সারসংক্ষেপের শুরু ও শেষের ঠিকানা কার্ড) পরীক্ষা: node speedo-place-sum-test.js */
const fs=require('fs'),vm=require('vm');
const errs=[],store={};
function node(tag,ns){return {tag,ns,attrs:{},children:[],className:'',hidden:false,textContent:'',
 setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},appendChild(c){this.children.push(c);return c}}}
const doc={createElement:t=>node(t),createElementNS:(n,t)=>node(t,n)};
const ctx={document:doc,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
 navigator:{onLine:true},window:{addEventListener(){},removeEventListener(){}},fetch:()=>Promise.reject(new Error('no')),logErr:w=>errs.push(w),console,Date,Math,JSON,Promise};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);
const run=(c,a,b,d)=>{ctx.__a=a;ctx.__b=b;ctx.__d=d;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const A={ok:true,name:'ধানমন্ডি, ঢাকা',full:'ধানমন্ডি, ঢাকা, বাংলাদেশ'},B={ok:true,name:'গুলশান, ঢাকা'};

const S=run('plSumMake()');
chk('make: card hidden, data-on 0, group role + Bangla label',S.el.hidden===true&&S.el.attrs['data-on']==='0'&&S.el.attrs.role==='group'&&S.el.attrs['aria-label']==='যাত্রার শুরু ও শেষের জায়গা');
chk('make: two rows (start/end), hidden, empty text, labels শুরু/শেষ, each has a pin svg',S.start.row.hidden&&S.end.row.hidden&&S.start.txt.textContent===''&&S.end.txt.textContent===''&&S.start.lab.textContent==='শুরু'&&S.end.lab.textContent==='শেষ'&&S.start.row.children[0].tag==='svg'&&S.end.row.children[0].attrs['aria-hidden']==='true');
chk('make: class names for CSS',S.el.className==='sp-place-sum'&&S.start.row.className==='sp-ps-row sp-ps-start'&&S.end.row.className==='sp-ps-row sp-ps-end');
chk('make: no document -> null, no throw',(()=>{const c2={logErr:()=>{},console,Date,Math,JSON,localStorage:ctx.localStorage,navigator:{}};vm.createContext(c2);vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),c2);return vm.runInContext('plSumMake()',c2)===null})());

chk('set start: shows row and card, title=full',run('plSumSet(__a,"start",__b)',S,A)===true&&S.start.txt.textContent==='ধানমন্ডি, ঢাকা'&&S.start.row.hidden===false&&S.el.hidden===false&&S.start.row.attrs.title==='ধানমন্ডি, ঢাকা, বাংলাদেশ'&&S.el.attrs['data-on']==='1');
chk('set start only: end row stays hidden',S.end.row.hidden===true);
chk('set end: no full -> title is name',run('plSumSet(__a,"end",__b)',S,B)===true&&S.end.txt.textContent==='গুলশান, ঢাকা'&&S.end.row.attrs.title==='গুলশান, ঢাকা');
chk('set: trims to 120 chars, textContent only',(()=>{run('plSumSet(__a,"end",__b)',S,{ok:true,name:' <b>'+'ক'.repeat(300)});return S.end.txt.textContent.length===120&&S.end.txt.children.length===0})());
chk('set: same name again does not rewrite DOM text',(()=>{run('plSumSet(__a,"start",__b)',S,A);let w=0,v=S.start.txt.textContent;Object.defineProperty(S.start.txt,'textContent',{get:()=>v,set:x=>{w++;v=x},configurable:true});run('plSumSet(__a,"start",__b)',S,A);return w===0})());
chk('fail (offline/timeout/limit/empty/net/http/bad/coord) keeps names, returns false',['offline','timeout','limit','empty','net','http','bad','coord'].every(w=>run('plSumSet(__a,"start",__b)',S,{ok:false,why:w})===false&&S.start.txt.textContent==='ধানমন্ডি, ঢাকা'&&S.start.row.hidden===false&&S.el.hidden===false));
run('plSumSet(__a,"end",__b)',S,B);
chk('fail why=off hides both rows and card',run('plSumSet(__a,"start",__b)',S,{ok:false,why:'off'})===false&&S.el.hidden&&S.start.row.hidden&&S.end.row.hidden&&S.start.txt.textContent===''&&S.end.txt.textContent===''&&!('title' in S.start.row.attrs));
run('plSumSet(__a,"start",__b)',S,A);
chk('fail why=consent hides too',run('plSumSet(__a,"end",__b)',S,{ok:false,why:'consent'})===false&&S.el.hidden&&S.start.row.hidden);
const S0=run('plSumMake()');
chk('fail on never-shown card leaves it hidden',run('plSumSet(__a,"end",__b)',S0,{ok:false,why:'net'})===false&&S0.el.hidden===true);
errs.length=0;
chk('bad input: no throw, false, nothing shown',[[null,'start',A],[{},'start',A],[S0,'middle',A],[S0,'start',null],[S0,'start','x'],[S0,'start',{ok:true,name:''}],[S0,'start',{ok:true,name:'  '}],[S0,'start',{ok:true,name:5}],[S0,'end',{ok:'true',name:'x'}]].every(a=>run('plSumSet(__a,__b,__d)',a[0],a[1],a[2])===false)&&S0.el.hidden===true&&errs.length===0);
run('plSumSet(__a,"start",__b)',S,A);
chk('clear: empties, hides, drops titles',run('plSumClear(__a)',S)===true&&S.el.hidden&&S.start.row.hidden&&S.end.row.hidden&&S.start.txt.textContent===''&&!('title' in S.start.row.attrs)&&S.el.attrs['data-on']==='0');
chk('clear: bad input -> false',run('plSumClear(__a)',null)===false&&run('plSumClear(__a)',{})===false);

/* plSumUpdate with a controlled plPlace */
const pend=[];ctx.__q=pend;
run('plPlace=function(lat,lng){return new Promise(function(res){__q.push({lat:lat,lng:lng,res:res})})}');
const U=run('plSumMake()');
const p1=run('plSumUpdate(__a,__b,__d)',U,[23.75,90.39,1,2],{lat:23.78,lng:90.41});
chk('update: calls plPlace for start (array point) and end (object point)',pend.length===2&&pend[0].lat===23.75&&pend[0].lng===90.39&&pend[1].lat===23.78&&pend[1].lng===90.41&&U.el.hidden===true);
pend[1].res({ok:true,name:'শেষ জায়গা'});
Promise.resolve().then(()=>{});
setTimeout(()=>{
 chk('update: end row appears as soon as its answer arrives, start still hidden',U.end.txt.textContent==='শেষ জায়গা'&&U.end.row.hidden===false&&U.start.row.hidden===true&&U.el.hidden===false);
 pend[0].res({ok:true,name:'শুরু জায়গা',full:'শুরু জায়গা, দেশ',src:'net'});
 p1.then(r=>{
  chk('update: both shown; result carries each plPlace result unchanged',U.start.txt.textContent==='শুরু জায়গা'&&U.start.row.hidden===false&&r.start.src==='net'&&r.end.name==='শেষ জায়গা');
  pend.length=0;
  const a=run('plSumUpdate(__a,__b,__d)',U,[1,1],[1,1]),b=run('plSumUpdate(__a,__b,__d)',U,[2,2],[3,3]);
  pend[2].res({ok:true,name:'নতুন শুরু'});pend[3].res({ok:true,name:'নতুন শেষ'});
  return b.then(()=>{
   pend[0].res({ok:true,name:'পুরোনো ধীর শুরু'});pend[1].res({ok:true,name:'পুরোনো ধীর শেষ'});
   return a.then(r2=>{chk('update: slow old answers do NOT overwrite newer names',U.start.txt.textContent==='নতুন শুরু'&&U.end.txt.textContent==='নতুন শেষ'&&r2.start.name==='পুরোনো ধীর শুরু')})})})
 .then(()=>{
  pend.length=0;
  const c=run('plSumUpdate(__a,__b,__d)',U,[5,5],[6,6]);
  run('plSumClear(__a)',U);
  pend[0].res({ok:true,name:'বাতিল'});pend[1].res({ok:true,name:'বাতিল'});
  return c.then(()=>chk('update: answers after clear() are dropped',U.el.hidden===true&&U.start.txt.textContent===''))})
 .then(()=>{
  pend.length=0;errs.length=0;
  return run('plSumUpdate(__a,__b,__d)',U,[200,5],null).then(r=>chk('update: bad coordinates -> coord failure for each, no plPlace call, no throw',r.start.ok===false&&r.start.why==='coord'&&r.end.why==='coord'&&pend.length===0&&errs.length===0))})
 .then(()=>{
  const d=run('plSumUpdate(__a,__b,__d)',U,[7,7],[8,8]);
  pend[0].res({ok:false,why:'offline',msg:'x'});pend[1].res({ok:true,name:'শুধু শেষ'});
  return d.then(r=>chk('update: one fails, other succeeds -> only the successful row is shown',r.start.why==='offline'&&U.start.row.hidden===true&&U.end.txt.textContent==='শুধু শেষ'&&U.end.row.hidden===false))})
 .then(()=>{
  run('plPlace=function(){return Promise.reject(new Error("boom"))}');errs.length=0;
  return run('plSumUpdate(__a,__b,__d)',U,[1,1],[2,2]).then(r=>chk('update: plPlace rejecting -> net failure, errors logged, no throw',r.start.ok===false&&r.end.ok===false&&errs.length===2))})
 .then(()=>run('plSumUpdate(__a,__b,__d)',null,[1,1],[2,2])).then(r=>{
  chk('update: no card -> failure results, no throw',r.start.ok===false&&r.end.ok===false);
  chk('still exactly one fetch( in the whole file (this part makes no network call)',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1})());
  console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)})
},0);
