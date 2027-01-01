/* আমার কাজ · prayer.js — নামাজের সময় গণনার ইঞ্জিন (শুধু হিসাব, কোনো ডিজাইন নেই)
   ইন্টারনেট ছাড়াই চলে। সূর্যের অবস্থান থেকে ফজর, সূর্যোদয়, যোহর, আসর, মাগরিব, এশা,
   সেহরি শেষ, ইফতার ও নিষিদ্ধ সময় বের করে। পরের ধাপের পাতাগুলো এই ফাইলের ফাংশনই ডাকবে।

   মূল ফাংশন
   prTimes(তারিখ, অক্ষাংশ, দ্রাঘিমাংশ, পছন্দ)  → সেই দিনের সব সময় (Date অবজেক্ট)
   prNow(এখন, অক্ষাংশ, দ্রাঘিমাংশ, পছন্দ)       → চলমান ওয়াক্ত, পরের ওয়াক্ত, নিষিদ্ধ সময় চলছে কি না
   prFmt(Date) / prLeft(মিলিসেকেন্ড)             → "৫:০৫ PM" / "২ঘ ১৪মি ৩০সে" লেখা */

var PR_NAME={fajr:"ফজর",sunrise:"সূর্যোদয়",dhuhr:"যোহর",asr:"আসর",maghrib:"মাগরিব",isha:"এশা"};
/* ওয়াক্তের দেখানো নাম: শুক্রবারে যোহরের বদলে জুমা (ডাটার কী dhuhr-ই থাকে)।
   date = Date বা "YYYY-MM-DD"; না দিলে আজ। ভবিষ্যৎ/অতীত দিনের তালিকায় সেই দিনটাই দিতে হবে। */
function prName(key,date){
if(key!=="dhuhr")return PR_NAME[key]||key;
var d=date;
if(typeof d==="string"){var p=d.split("-");d=new Date(+p[0],+p[1]-1,+p[2])}
if(!d||isNaN(d.getTime()))d=new Date();
return d.getDay()===5?"জুমা":PR_NAME.dhuhr}

/* গণনা পদ্ধতি: ফজর ও এশার সূর্য-কোণ (ডিগ্রি)। বাংলাদেশে সাধারণত করাচি পদ্ধতি */
var PR_METHODS={
karachi:{name:"করাচি (বাংলাদেশে প্রচলিত)",fajr:18,isha:18},
mwl:{name:"মুসলিম ওয়ার্ল্ড লিগ",fajr:18,isha:17},
isna:{name:"উত্তর আমেরিকা (ISNA)",fajr:15,isha:15},
makkah:{name:"উম্মুল কুরা, মক্কা",fajr:18.5,ishaMin:90}
};

/* ডিফল্ট পছন্দ। adj = প্রতি ওয়াক্তে মিনিট কমবেশি (মসজিদের সময়ের সঙ্গে মেলাতে)।
   asr: 2 = হানাফি, 1 = শাফেয়ি/অন্য। tz = ঘণ্টায় সময় অঞ্চল (বাংলাদেশ +৬, দিন-আলো সঞ্চয় নেই) */
var PR_DEF={method:"karachi",asr:2,tz:6,adj:{fajr:0,sunrise:0,dhuhr:0,asr:0,maghrib:0,isha:0},
/* নিষিদ্ধ সময়ের দৈর্ঘ্য (মিনিট) */
forbid:{sunrise:15,noon:6,sunset:15}};

function prOpt(o){
var r={method:PR_DEF.method,asr:PR_DEF.asr,tz:PR_DEF.tz,adj:{},forbid:{}},k;
o=o||{};
for(k in PR_DEF.adj)r.adj[k]=(o.adj&&typeof o.adj[k]==="number")?o.adj[k]:0;
for(k in PR_DEF.forbid)r.forbid[k]=(o.forbid&&typeof o.forbid[k]==="number")?o.forbid[k]:PR_DEF.forbid[k];
if(o.method&&PR_METHODS[o.method])r.method=o.method;
if(o.asr===1||o.asr===2)r.asr=o.asr;
if(typeof o.tz==="number")r.tz=o.tz;
return r}

/* ---- জ্যোতির্বিজ্ঞানের ছোট সহায়ক (ডিগ্রি ও রেডিয়ান) ---- */
function prRad(d){return d*Math.PI/180}
function prDeg(r){return r*180/Math.PI}
function prFix(a,b){a=a-b*Math.floor(a/b);return a<0?a+b:a}

/* জুলিয়ান দিন (দুপুর ১২টা UT) */
function prJulian(y,m,d){
if(m<=2){y-=1;m+=12}
var A=Math.floor(y/100),B=2-A+Math.floor(A/4);
return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}

/* সূর্যের বিচ্যুতি (declination) ও সময় সমীকরণ (equation of time, ঘণ্টায়) */
function prSun(jd){
var D=jd-2451545.0,
g=prFix(357.529+0.98560028*D,360),
q=prFix(280.459+0.98564736*D,360),
L=prFix(q+1.915*Math.sin(prRad(g))+0.020*Math.sin(prRad(2*g)),360),
e=23.439-0.00000036*D,
RA=prDeg(Math.atan2(Math.cos(prRad(e))*Math.sin(prRad(L)),Math.cos(prRad(L))))/15;
var eq=q/15-prFix(RA,24);
if(eq<-12)eq+=24;else if(eq>12)eq-=24;
return{dec:prDeg(Math.asin(Math.sin(prRad(e))*Math.sin(prRad(L)))),eqt:eq}}

/* সূর্য একটি নির্দিষ্ট কোণে (angle ডিগ্রি দিগন্তের নিচে) পৌঁছানোর সময়, ঘণ্টায়। না পৌঁছালে null */
function prAngleTime(angle,noon,dec,lat,ccw){
var c=(-Math.sin(prRad(angle))-Math.sin(prRad(lat))*Math.sin(prRad(dec)))/(Math.cos(prRad(lat))*Math.cos(prRad(dec)));
if(c>1||c<-1)return null;
var t=prDeg(Math.acos(c))/15;
return noon+(ccw?-t:t)}

/* আসরের সময়: ছায়া = (factor × বস্তুর উচ্চতা) + দুপুরের ছায়া */
function prAsrTime(factor,noon,dec,lat){
var a=-prDeg(Math.atan(1/(factor+Math.tan(prRad(Math.abs(lat-dec))))));
return prAngleTime(a,noon,dec,lat,false)}

/* ঘণ্টা-সংখ্যা → সেই দিনের Date (পরম সময়, ডিভাইসের সময় অঞ্চল যাই হোক) */
function prToDate(y,m,d,hours,tz){
if(hours==null||isNaN(hours))return null;
return new Date(Date.UTC(y,m-1,d)+(hours-tz)*3600000)}

/* কোনো দিনের সব সময়। date = Date (শুধু বছর-মাস-দিন নেওয়া হয়, ডিভাইসের স্থানীয় তারিখ হিসেবে) */
function prTimes(date,lat,lng,opt){
var o=prOpt(opt),M=PR_METHODS[o.method],
y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate(),
jd=prJulian(y,m,d)-lng/(15*24),
s=prSun(jd),
noon=12+o.tz-lng/15-s.eqt,
dec=s.dec,
H={};
/* দিনের সূর্যোদয়-সূর্যাস্তে বায়ুমণ্ডলীয় প্রতিসরণ ধরে ০.৮৩৩° */
H.sunrise=prAngleTime(0.833,noon,dec,lat,true);
H.sunset=prAngleTime(0.833,noon,dec,lat,false);
H.dhuhr=noon;
H.fajr=prAngleTime(M.fajr,noon,dec,lat,true);
H.asr=prAsrTime(o.asr,noon,dec,lat);
H.maghrib=H.sunset;
H.isha=M.ishaMin!=null?(H.maghrib==null?null:H.maghrib+M.ishaMin/60):prAngleTime(M.isha,noon,dec,lat,false);
/* বেশি উঁচু অক্ষাংশে ফজর/এশা না মিললে রাতের সাত ভাগের এক ভাগ নিয়ম (বাংলাদেশে লাগে না, শুধু নিরাপত্তা) */
if(H.sunrise!=null&&H.sunset!=null){
var night=prFix(H.sunrise-H.sunset,24);
if(H.fajr==null)H.fajr=H.sunrise-night/7;
if(H.isha==null)H.isha=H.sunset+night/7}
var T={},k,keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
keys.forEach(function(k){
var h=H[k];
if(h!=null)h+=o.adj[k]/60;
T[k]=prToDate(y,m,d,h,o.tz)});
/* সেহরি শেষ = ফজর শুরু, ইফতার = মাগরিব */
T.sehriEnd=T.fajr;
T.iftar=T.maghrib;
/* নিষিদ্ধ সময়: এই সময়গুলোতে নামাজ পড়া মাকরুহ/নিষেধ */
T.forbidden=[];
function ad(dt,min){return dt?new Date(dt.getTime()+min*60000):null}
if(T.sunrise)T.forbidden.push({key:"sunrise",name:"সূর্যোদয়ের সময়",from:T.sunrise,to:ad(T.sunrise,o.forbid.sunrise)});
if(T.dhuhr)T.forbidden.push({key:"noon",name:"দুপুরে সূর্য মাথার ওপর",from:ad(T.dhuhr,-o.forbid.noon),to:T.dhuhr});
if(T.maghrib)T.forbidden.push({key:"sunset",name:"সূর্যাস্তের সময়",from:ad(T.maghrib,-o.forbid.sunset),to:T.maghrib});
T.date=new Date(y,m-1,d);
T.lat=lat;T.lng=lng;
return T}

/* ওয়াক্তের সময়সীমা: কোন নামাজ কখন শুরু ও কখন শেষ */
function prPeriods(T,Tnext){
var P=[];
if(!T.fajr||!T.sunrise||!T.dhuhr||!T.asr||!T.maghrib||!T.isha)return P;
P.push({key:"fajr",name:PR_NAME.fajr,start:T.fajr,end:T.sunrise});
P.push({key:"dhuhr",name:prName("dhuhr",T.date),start:T.dhuhr,end:T.asr});
P.push({key:"asr",name:PR_NAME.asr,start:T.asr,end:T.maghrib});
P.push({key:"maghrib",name:PR_NAME.maghrib,start:T.maghrib,end:T.isha});
P.push({key:"isha",name:PR_NAME.isha,start:T.isha,end:Tnext&&Tnext.fajr?Tnext.fajr:new Date(T.isha.getTime()+6*3600000)});
return P}

/* এখন কোন ওয়াক্ত চলছে, পরেরটা কোনটা, আর নিষিদ্ধ সময় চলছে কি না।
   now = Date। ফল:
   { cur: {key,name,start,end}|null,   // null মানে এখন কোনো ফরজ ওয়াক্ত চলছে না (সূর্যোদয় থেকে যোহরের মাঝে)
     next: {key,name,start},
     forbidden: {key,name,from,to}|null,
     toEnd: মিলিসেকেন্ড (চলমান ওয়াক্ত শেষ হতে)|null,
     toNext: মিলিসেকেন্ড (পরের ওয়াক্ত শুরু হতে),
     today: আজকের সময়, yesterday, tomorrow } */
function prNow(now,lat,lng,opt){
var d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),
Ty=prTimes(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-1),lat,lng,opt),
T=prTimes(d0,lat,lng,opt),
Tn=prTimes(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+1),lat,lng,opt),
Tn2=prTimes(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+2),lat,lng,opt),
all=prPeriods(Ty,T).concat(prPeriods(T,Tn),prPeriods(Tn,Tn2)),
t=now.getTime(),cur=null,next=null,i;
for(i=0;i<all.length;i++){
var p=all[i];
if(t>=p.start.getTime()&&t<p.end.getTime()){cur=p;break}}
for(i=0;i<all.length;i++){
if(all[i].start.getTime()>t){next=all[i];break}}
var fb=null;
[Ty,T,Tn].forEach(function(X){
X.forbidden.forEach(function(f){
if(t>=f.from.getTime()&&t<f.to.getTime())fb=f})});
return{cur:cur,next:next,forbidden:fb,
toEnd:cur?cur.end.getTime()-t:null,
toNext:next?next.start.getTime()-t:null,
today:T,yesterday:Ty,tomorrow:Tn}}

/* ---- লেখা সাজানোর সহায়ক ---- */
function prBn(s){return String(s).replace(/[0-9]/g,function(c){return"০১২৩৪৫৬৭৮৯".charAt(+c)})}
function prPad(n){return n<10?"0"+n:""+n}

/* সময় → "৫:০৫ PM" (ডিভাইসের সময় অঞ্চল নয়, সব সময় tz অনুযায়ী) */
function prFmt(dt,tz,h24){
if(!dt)return"—";
if(typeof tz!=="number")tz=PR_DEF.tz;
var u=new Date(dt.getTime()+tz*3600000),h=u.getUTCHours(),mi=u.getUTCMinutes();
if(h24)return prBn(prPad(h)+":"+prPad(mi));
var ap=h>=12?"PM":"AM";h=h%12;if(h===0)h=12;
return prBn(h+":"+prPad(mi))+" "+ap}

/* মিলিসেকেন্ড → "২ঘ ১৪মি ৩০সে" (secs=false হলে সেকেন্ড বাদ) */
function prLeft(ms,secs){
if(ms==null)return"";
if(ms<0)ms=0;
var s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),x=s%60,r=[];
if(h)r.push(prBn(h)+"ঘ");
if(h||m||!secs)r.push(prBn(m)+"মি");
if(secs)r.push(prBn(x)+"সে");
return r.join(" ")}
