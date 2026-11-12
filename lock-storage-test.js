const fs=require('fs'),vm=require('vm');
const store={};const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},clear(){for(const k in store)delete store[k]}};
let reloads=0,unlocks=0,resets=0;
const doc={addEventListener(){},readyState:'complete',getElementById:()=>null,documentElement:{classList:{add(){},remove(){}}},body:{},createElement:()=>({style:{},appendChild(){},setAttribute(){}}),visibilityState:'visible'};
const ctx={document:doc,localStorage:ls,location:{reload(){reloads++}},addEventListener(){},crypto:globalThis.crypto,TextEncoder,console,Date,Math,JSON,Promise,setTimeout,clearTimeout,setInterval,clearInterval};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync('lock.js','utf8'),ctx);
vm.runInContext('var __u=0,__r=0;lkUnlock=function(){__u++};lkSettingsReset=function(){__r++};',ctx);
const run=c=>vm.runInContext(c,ctx);
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
(async()=>{
 chk('pin set',await run('lkSetPin("1357")'));
 chk('lock present',!!run('lkRead()'));
 // other tab removed lock while this tab shows lock screen
 run('lkScreen=function(){return {}}');
 ls.removeItem('amarKajLock');
 run('lkOnStorage({key:"amarKajLock"})');
 chk('screen removed when lock gone elsewhere',run('__u')===1);
 chk('settings redrawn',run('__r')===1);
 // lock still present -> screen must stay
 await run('lkSetPin("2468")');
 run('lkOnStorage({key:"amarKajLock"})');
 chk('screen stays when lock still set',run('__u')===1);
 chk('new pin verifies, old fails',(await run('lkCheckPin("2468")'))===true&&(await run('lkCheckPin("1357")'))===false);
 // unrelated key ignored
 run('lkOnStorage({key:"foo"})');chk('unrelated key ignored',run('__u')===1&&run('__r')===2);
 // clear event
 run('lkOnStorage({key:null})');chk('clear -> reload',reloads===1);
 // restore keys do not touch lock; leak check key absent from other storage
 chk('lock JSON has no plaintext pin',!/2468/.test(store['amarKajLock']));
 console.log(ok?'ALL OK':'SOME FAILED');
})();
