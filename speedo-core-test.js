const fs=require('fs'),vm=require('vm');
const ctx={console,Math,Date,JSON};vm.createContext(ctx);vm.runInContext(fs.readFileSync('speedo-core.js','utf8'),ctx);
const run=(c,v)=>{ctx.__v=v;return vm.runInContext(c,ctx)};let ok=true;const chk=(n,c)=>{console.log(c?'PASS':'FAIL',n);if(!c)ok=false};
const D=(a,b,c,d)=>run('scDist('+[a,b,c,d].map(x=>typeof x==='string'?JSON.stringify(x):String(x)).join(',')+')');
const near=(x,y,tol)=>typeof x==='number'&&Math.abs(x-y)<=tol;

/* ধাপ ৭.৪.১: haversine */
chk('dist: same point = 0',D(23.81,90.41,23.81,90.41)===0);
chk('dist: Dhaka-Chittagong ~213952 m (reference computed independently)',near(D(23.8103,90.4125,22.3569,91.7832),213952.4867,0.01));
chk('dist: Dhaka short hop ~3374 m',near(D(23.8103,90.4125,23.7806,90.4193),3374.1846,0.01));
chk('dist: 1 degree latitude ~111195 m',near(D(0,0,1,0),111194.93,0.5));
chk('dist: 1 degree longitude on equator same',near(D(0,0,0,1),111194.93,0.5));
chk('dist: longitude degree shrinks with latitude (cos 60 = 0.5)',near(D(60,0,60,1),111194.93*0.5,60));
chk('dist: antipodal = pi*R',near(D(0,0,0,180),20015114.44,0.01)&&near(D(90,0,-90,0),20015114.44,0.01));
chk('dist: crosses date line the short way',near(D(0,179.9,0,-179.9),22239.016,0.01));
chk('dist: symmetric',D(23.8103,90.4125,22.3569,91.7832)===D(22.3569,91.7832,23.8103,90.4125));
chk('dist: tiny hop 0.00001 deg lat ~1.11 m (no cancellation noise)',near(D(23.81,90.41,23.81001,90.41),1.1119,0.001));
chk('dist: result never negative or NaN over a grid',(()=>{for(let a=-90;a<=90;a+=15)for(let b=-180;b<=180;b+=30)for(let c=-90;c<=90;c+=45)for(let d=-180;d<=180;d+=60){const r=D(a,b,c,d);if(!(r>=0&&r<=20015114.45))return false}return true})());
chk('dist: poles fine (lng irrelevant)',near(D(90,0,90,123),0,1e-6));
chk('dist: edge values ok',D(90,180,-90,-180)>0&&D(-90,-180,90,180)>0);
chk('dist: out of range -> null',D(91,0,0,0)===null&&D(0,0,-91,0)===null&&D(0,181,0,0)===null&&D(0,0,0,-181)===null);
chk('dist: not numbers -> null',[null,undefined,NaN,Infinity,"23.8",{}].every(x=>run('scDist(__v,90,23,90)',x)===null&&run('scDist(23,90,23,__v)',x)===null&&run('scDist(23,__v,23,90)',x)===null&&run('scDist(23,90,__v,90)',x)===null));
chk('dist: missing args -> null',run('scDist()')===null&&run('scDist(23,90)')===null);
chk('dist: constant R = 6371008.8',run('SC_R')===6371008.8);
/* বস্তু দিয়ে */
const PD=(a,b)=>{ctx.__a=a;ctx.__b=b;return run('scDistPt(__a,__b)')};
chk('distPt: objects with lat/lng',near(PD({lat:0,lng:0},{lat:1,lng:0}),111194.93,0.5));
chk('distPt: extra keys ignored (spFix-like)',near(PD({lat:0,lng:0,t:1,acc:5,v:null},{lat:1,lng:0,t:9}),111194.93,0.5));
chk('distPt: bad objects -> null',[[null,{lat:1,lng:1}],[{lat:1,lng:1},undefined],["x",{lat:1,lng:1}],[{lat:1},{lat:1,lng:1}],[{lat:"1",lng:1},{lat:1,lng:1}],[5,5]].every(x=>PD(x[0],x[1])===null));
chk('distPt: input not mutated',(()=>{const a={lat:1,lng:2},b={lat:3,lng:4};PD(a,b);return JSON.stringify(a)==='{"lat":1,"lng":2}'&&JSON.stringify(b)==='{"lat":3,"lng":4}'})());
chk('no globals leaked besides sc*',(()=>{const k=Object.keys(ctx).filter(x=>!['console','Math','Date','JSON','__v','__a','__b'].includes(x));return k.every(x=>/^SC_|^sc/.test(x))})());
console.log(ok?'ALL OK':'SOME FAILED');
