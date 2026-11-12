/* speedo-place.js ভাগ ৪.৩.৪ (অফলাইন/ফলব্যাক চেহারা) পরীক্ষা: node speedo-place-fb-test.js */
const fs=require('fs'),vm=require('vm');
const errs=[],store={};
function node(tag,ns){return {tag,ns,attrs:{},children:[],className:'',hidden:false,textContent:'',
 setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},appendChild(c){this.children.push(c);return c}}}
const ctx={document:{createElement:t=>node(t),createElementNS:(n,t)=>node(t,n)},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
 navigator:{onLine:true},window:{addEventListener(){},removeEventListener(){}},fetch:()=>Promise.reject(new Error('no')),logErr:w=>errs.push(w),console,Date,Math,JSON,Promise};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('speedo-place.js','utf8'),ctx);
const run=(c,a,b,d,e)=>{ctx.__a=a;ctx.__b=b;ctx.__d=d;ctx.__e=e;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const F=(why)=>({ok:false,why,msg:'x'});

chk('info: offline -> "অফলাইন · " + Bangla coords, kind offline',(()=>{const i=run('plFbInfo(__a,__b,__d)',F('offline'),23.7512,90.3908);return i.text==='অফলাইন · ২৩.৭৫১, ৯০.৩৯১'&&i.kind==='offline'&&/অফলাইন অবস্থান/.test(i.title)})());
chk('info: timeout/limit/net/http/bad/empty/nofetch -> plain coords, kind coord',['timeout','limit','net','http','bad','empty','nofetch'].every(w=>{const i=run('plFbInfo(__a,__b,__d)',F(w),23.7512,90.3908);return i&&i.text==='২৩.৭৫১, ৯০.৩৯১'&&i.kind==='coord'}));
chk('info: negative and zero coords are clean',run('plFbInfo(__a,__b,__d)',F('net'),-0.0001,-33.8688).text==='০.০০০, -৩৩.৮৬৯');
chk('info: off/consent/coord -> null (feature off: no coordinates shown)',['off','consent','coord'].every(w=>run('plFbInfo(__a,__b,__d)',F(w),1,1)===null));
chk('info: success result, bad coords, bad input -> null, no throw',run('plFbInfo(__a,__b,__d)',{ok:true,name:'x'},1,1)===null&&run('plFbInfo(__a,__b,__d)',F('net'),999,1)===null&&run('plFbInfo(__a,__b,__d)',F('net'),'1',1)===null&&run('plFbInfo(__a,__b,__d)',null,1,1)===null&&errs.length===0);

/* live header */
const L=run('plLiveMake()');
chk('live: failure without coordinates (old call style) shows nothing',run('plLiveSet(__a,__b)',L,F('net'))===false&&L.el.hidden===true);
chk('live: failure with coordinates on an empty header shows the fallback (returns false = no name)',run('plLiveSet(__a,__b,__d,__e)',L,F('offline'),23.75,90.39)===false&&L.el.hidden===false&&L.fb===true&&L.txt.textContent==='অফলাইন · ২৩.৭৫০, ৯০.৩৯০'&&L.el.attrs['data-fb']==='1'&&L.el.attrs['data-on']==='1'&&/অফলাইন/.test(L.el.attrs.title));
chk('live: next failure updates the coordinates',(run('plLiveSet(__a,__b,__d,__e)',L,F('timeout'),23.8,90.4),L.txt.textContent==='২৩.৮০০, ৯০.৪০০'&&L.fb===true));
chk('live: real name replaces the fallback and clears data-fb',run('plLiveSet(__a,__b)',L,{ok:true,name:'ধানমন্ডি',full:'ধানমন্ডি, ঢাকা'})===true&&L.fb===false&&!('data-fb' in L.el.attrs)&&L.txt.textContent==='ধানমন্ডি'&&L.el.attrs.title==='ধানমন্ডি, ঢাকা');
chk('live: a later failure does NOT replace a real name with coordinates',(run('plLiveSet(__a,__b,__d,__e)',L,F('offline'),1,1),L.txt.textContent==='ধানমন্ডি'&&L.fb===false));
chk('live: off hides everything including fallback',(run('plLiveSet(__a,__b,__d,__e)',L,F('off'),1,1),L.el.hidden===true&&L.txt.textContent===''&&!('data-fb' in L.el.attrs)&&L.fb===false));
run('plLiveSet(__a,__b,__d,__e)',L,F('net'),2,2);
chk('live: consent revoked hides the fallback',(run('plLiveSet(__a,__b,__d,__e)',L,F('consent'),2,2),L.el.hidden===true&&L.fb===false));
run('plLiveSet(__a,__b,__d,__e)',L,F('net'),2,2);
chk('live: clear() removes fallback',(run('plLiveClear(__a)',L),L.el.hidden===true&&L.fb===false&&L.txt.textContent===''));

/* summary */
const S=run('plSumMake()');
chk('sum: failure without coordinates shows nothing',run('plSumSet(__a,"start",__b)',S,F('net'))===false&&S.el.hidden===true);
chk('sum: failure with coordinates -> row + card shown with fallback',run('plSumSet(__a,"start",__b,__d,__e)',S,F('offline'),23.75,90.39)===false&&S.start.row.hidden===false&&S.el.hidden===false&&S.start.fb===true&&S.start.txt.textContent==='অফলাইন · ২৩.৭৫০, ৯০.৩৯০'&&S.start.row.attrs['data-fb']==='1'&&S.end.row.hidden===true);
chk('sum: end row fallback independent of start',(run('plSumSet(__a,"end",__b,__d,__e)',S,F('net'),23.8,90.4),S.end.txt.textContent==='২৩.৮০০, ৯০.৪০০'&&S.end.fb===true));
chk('sum: real name replaces that row’s fallback only',run('plSumSet(__a,"start",__b)',S,{ok:true,name:'শুরু'})===true&&S.start.fb===false&&!('data-fb' in S.start.row.attrs)&&S.end.fb===true);
chk('sum: later failure does not overwrite a real name',(run('plSumSet(__a,"start",__b,__d,__e)',S,F('offline'),9,9),S.start.txt.textContent==='শুরু'&&S.start.fb===false));
chk('sum: off hides everything',(run('plSumSet(__a,"end",__b,__d,__e)',S,F('off'),1,1),S.el.hidden&&S.start.row.hidden&&S.end.row.hidden&&S.end.fb===false&&S.start.txt.textContent===''));

/* end to end through plSumUpdate / plLiveUpdate with plPlace failing */
run('plPlace=function(){return Promise.resolve({ok:false,why:"offline",msg:"x"})}');
const U=run('plSumMake()'),V=run('plLiveMake()');
Promise.all([run('plSumUpdate(__a,__b,__d)',U,[23.75,90.39,1],{lat:23.78,lng:90.41}),run('plLiveUpdate(__a,__b,__d)',V,23.7,90.3)]).then(()=>{
 chk('e2e: summary shows both coordinate rows when offline and nothing cached',U.el.hidden===false&&U.start.txt.textContent==='অফলাইন · ২৩.৭৫০, ৯০.৩৯০'&&U.end.txt.textContent==='অফলাইন · ২৩.৭৮০, ৯০.৪১০');
 chk('e2e: live header shows coordinates when offline',V.el.hidden===false&&V.txt.textContent==='অফলাইন · ২৩.৭০০, ৯০.৩০০');
 chk('no new fetch( in the file; no errors logged',(()=>{const c=fs.readFileSync('speedo-place.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');return (c.match(/\bfetch\s*\(/g)||[]).length===1})()&&errs.length===0);
 console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)});
