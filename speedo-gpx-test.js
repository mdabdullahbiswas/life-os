const fs=require('fs'),vm=require('vm');
const errs=[];const made=[],revoked=[],clicks=[];
const store={};const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i]||null,get length(){return Object.keys(store).length}};
function mkEl(tag){const e={tag,children:[],style:{},hidden:false,listeners:{},textContent:'',className:'',
 appendChild(c){this.children.push(c);c.parentNode=this;return c},removeChild(c){this.children=this.children.filter(x=>x!==c)},
 addEventListener(n,f){this.listeners[n]=f},click(){clicks.push(this);if(this.listeners.click)this.listeners.click()},setAttribute(){}};
 if(tag==='a')e.download=undefined;return e}
const body=mkEl('body');
const ctx={dsKeyOk:k=>typeof k==="string"&&/^[A-Za-z0-9_]{1,24}$/.test(k),dsLs:k=>{try{return JSON.parse(store[k]||'{}')}catch(e){return {}}},localStorage:ls,logErr:w=>errs.push(w),console,Date,Math,JSON,Blob,Promise,setTimeout:(f)=>{f()},
 URL:{createObjectURL(b){made.push(b);return 'blob:t/'+made.length},revokeObjectURL(u){revoked.push(u)}},
 document:{createElement:mkEl,body}};
vm.createContext(ctx);
['speedo.js','speedo-art.js','speedo-gpx.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),ctx));
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};
let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const S=1762900000000;
const trip={id:'tp_g1',s:S,e:S+600000,st:'done',m:'bus',d:1200,mv:500,pz:100,x:12,n:'অফিস & <বাড়ি>',c:'নোট "১"',gp:[[100,200]]};
const pts=[[23.7,90.4,0,1.2],[23.7001,90.4001,50,5.55],[23.7002,90.4002,90],[23.71,90.41,300,8],[23.7101,90.4101,330,7]];
const x=run('gxBuild(__v[0],__v[1])',[trip,pts]);
chk('builds a string with XML header and gpx 1.1',typeof x==='string'&&x.startsWith('<?xml version="1.0" encoding="UTF-8"?>')&&x.includes('<gpx version="1.1"'));
chk('5 trkpt, all with lat/lon',(x.match(/<trkpt /g)||[]).length===5&&x.includes('lat="23.7" lon="90.4"'));
chk('gap 100-200 s splits into 2 trkseg (points at 90 s and 300 s)',(x.match(/<trkseg>/g)||[]).length===2&&(x.match(/<\/trkseg>/g)||[]).length===2);
chk('time is UTC ISO from start + t',x.includes('<time>'+new Date(S).toISOString().replace(/\.\d{3}Z/,'Z')+'</time>')&&x.includes(new Date(S+50000).toISOString().replace(/\.\d{3}Z/,'Z')));
chk('speed extension only on points that have speed (3 of 5 -> 4 with speed)',(x.match(/<gpxtpx:speed>/g)||[]).length===4&&x.includes('<gpxtpx:speed>5.6</gpxtpx:speed>')||x.includes('<gpxtpx:speed>5.5</gpxtpx:speed>'));
chk('name/note escaped (& < > ")',x.includes('অফিস &amp; &lt;বাড়ি&gt;')&&x.includes('নোট &quot;১&quot;')&&!x.includes('& <'));
chk('type = mode id, desc has Bangla mode',x.includes('<type>bus</type>')&&x.includes('বাস'));
chk('trip without name -> default title',run('gxBuild(__v[0],__v[1])',[{id:'tp_g2',s:S},pts]).includes('<name>আমার ট্রিপ</name>'));
chk('no points / bad trip -> null',run('gxBuild(__v[0],__v[1])',[trip,[]])===null&&run('gxBuild(__v,[])',null)===null&&run('gxBuild(__v[0],__v[1])',[null,pts])===null);
chk('bad points dropped (0,0 and out of range)',(run('gxBuild(__v[0],__v[1])',[trip,[[0,0,1],[200,5,2],[23.7,90.4,3]]]).match(/<trkpt /g)||[]).length===1);
chk('input not mutated',pts.length===5&&trip.gp.length===1);
chk('control chars stripped from XML',run('gxEsc(__v)','a\u0001b\u0008c')==='abc');
chk('file name ascii, mode and date',/^amar-kaj-bus-\d{8}-\d{4}\.gpx$/.test(run('gxFileName(__v)',trip))&&/^amar-kaj-\d{8}-\d{4}\.gpx$/.test(run('gxFileName(__v)',{s:S})));
chk('file name safe even if Bangla name',!/[^\x00-\x7f]/.test(run('gxFileName(__v)',trip)));

/* ডাউনলোড */
store['amarKajTp_tp_g1']=JSON.stringify({p:pts});
let r=run('gxDownload(__v)',trip);
chk('download ok via anchor click, Blob type gpx, url revoked',r.ok&&r.status==='ok'&&made.length===1&&made[0].type==='application/gpx+xml'&&clicks.length===1&&clicks[0].tag==='a'&&revoked.length===1);
chk('download: file name set and count 5',clicks[0].download===r.name&&/\.gpx$/.test(r.name)&&r.count===5&&r.msg.includes(r.name));
chk('anchor removed from body after click',body.children.length===0);
r=run('gxDownload(__v)',{id:'tp_none',s:S,st:'done'});
chk('trip without saved points -> nopts with Bangla message, nothing made',!r.ok&&r.reason==='nopts'&&r.msg.includes('পথের বিন্দু')&&made.length===1);
r=run('gxDownload(__v)',null);
chk('bad trip -> bad',!r.ok&&r.reason==='bad');
r=run('gxDownload(__v[0],__v[1])',[trip,{pts:[[23.7,90.4,0]]}]);
chk('opts.pts used directly',r.ok&&r.count===1);
r=run('gxDownload(__v[0],__v[1])',[trip,{getPts:()=>{throw new Error('x')}}]);
chk('getPts throws -> no crash, nopts, error logged',!r.ok&&r.reason==='nopts'&&errs.length>0);

/* বোতাম ও বিস্তারিত */
const row=run('gxRow(__v)',trip);
chk('row has button, hint (privacy), hidden msg',row&&row.btn.textContent==='GPX ফাইল নামান'&&row.hint.textContent.includes('কোথাও পাঠানো হয় না')&&row.msg.hidden===true);
const before=clicks.length;row.btn.click();
chk('click downloads (anchor clicked again) and no error message shown',clicks.length===before+2&&row.msg.hidden===false&&row.msg.textContent.includes('GPX ফাইল নামানো হয়েছে'));
const row2=run('gxRow(__v)',()=>({id:'tp_none',s:S,st:'done'}));row2.btn.click();
chk('row uses latest trip via function; missing points -> message',row2.msg.hidden===false&&row2.msg.textContent.includes('পথের বিন্দু'));
store['amarKajTrips']=JSON.stringify({t:[trip]});
const D=run('spDetail(__v)',trip);
chk('spDetail has GPX row after delete box and before list',D&&D.gpx&&D.root.children.indexOf(D.gpx.root)>D.root.children.indexOf(D.delBox)&&D.root.children.indexOf(D.gpx.root)<D.root.children.indexOf(D.list));
const D2=run('spDetail(__v[0],__v[1])',[trip,{gpx:false}]);
chk('opts.gpx=false -> no GPX row',D2&&D2.gpx===null);
chk('no unexpected errors logged except the deliberate one',errs.length===1);
console.log(ok?'ALL PASS':'SOME FAILED');process.exit(ok?0:1)
