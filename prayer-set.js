/* আমার কাজ · prayer-set.js — নামাজের জেলা তালিকা (৬৪ জেলা) ও নামাজের সেটিংস
   prayer.js-এর পরে লোড হয়। ফোনের localStorage-এর amarKajPrayer-এ পছন্দ জমা থাকে।

   মূল ফাংশন
   prDistricts()            → সব জেলা [{id,bn,en,div,lat,lng}]
   prDistrictFind(id)       → একটি জেলা
   prDistrictSearch(লেখা)   → বাংলা বা ইংরেজি নাম দিয়ে খোঁজা (জেলা বাছার তালিকার জন্য)
   prSetDistrict(id)        → জেলা বদল ও সংরক্ষণ
   prSetAdj(ওয়াক্ত,মিনিট)  → একটি ওয়াক্তের সময় কয়েক মিনিট এগোনো/পেছানো
   prSetMethod(নাম), prSetAsr(1|2)
   prOptFromSet()           → prTimes/prNow-এ দেওয়ার পছন্দ
   prTimesSet(তারিখ)        → সংরক্ষিত জেলা ও পছন্দ ধরে সেই দিনের সময়
   prNowSet(এখন)            → সংরক্ষিত জেলা ধরে চলমান ওয়াক্ত */

var PR_DIST=[
["ঢাকা","Dhaka","ঢাকা",23.8103,90.4125],
["গাজীপুর","Gazipur","ঢাকা",23.9999,90.4203],
["নারায়ণগঞ্জ","Narayanganj","ঢাকা",23.6238,90.5],
["নরসিংদী","Narsingdi","ঢাকা",23.9322,90.7151],
["মানিকগঞ্জ","Manikganj","ঢাকা",23.8617,90.0003],
["মুন্সিগঞ্জ","Munshiganj","ঢাকা",23.5422,90.5305],
["কিশোরগঞ্জ","Kishoreganj","ঢাকা",24.4449,90.7766],
["টাঙ্গাইল","Tangail","ঢাকা",24.2513,89.9167],
["ফরিদপুর","Faridpur","ঢাকা",23.607,89.8429],
["গোপালগঞ্জ","Gopalganj","ঢাকা",23.0051,89.8266],
["মাদারীপুর","Madaripur","ঢাকা",23.1641,90.1896],
["রাজবাড়ী","Rajbari","ঢাকা",23.7574,89.6445],
["শরীয়তপুর","Shariatpur","ঢাকা",23.2423,90.4348],
["চট্টগ্রাম","Chattogram","চট্টগ্রাম",22.3569,91.7832],
["কক্সবাজার","Coxs Bazar","চট্টগ্রাম",21.4272,92.0058],
["কুমিল্লা","Cumilla","চট্টগ্রাম",23.4607,91.1809],
["ব্রাহ্মণবাড়িয়া","Brahmanbaria","চট্টগ্রাম",23.9571,91.1119],
["চাঁদপুর","Chandpur","চট্টগ্রাম",23.2333,90.6713],
["নোয়াখালী","Noakhali","চট্টগ্রাম",22.8696,91.0995],
["ফেনী","Feni","চট্টগ্রাম",23.0159,91.3976],
["লক্ষ্মীপুর","Lakshmipur","চট্টগ্রাম",22.9425,90.8412],
["খাগড়াছড়ি","Khagrachhari","চট্টগ্রাম",23.1193,91.9847],
["রাঙ্গামাটি","Rangamati","চট্টগ্রাম",22.6574,92.1735],
["বান্দরবান","Bandarban","চট্টগ্রাম",22.1953,92.2184],
["রাজশাহী","Rajshahi","রাজশাহী",24.3745,88.6042],
["বগুড়া","Bogura","রাজশাহী",24.8465,89.3776],
["জয়পুরহাট","Joypurhat","রাজশাহী",25.0968,89.0227],
["নওগাঁ","Naogaon","রাজশাহী",24.7936,88.9318],
["নাটোর","Natore","রাজশাহী",24.4206,89.0],
["চাঁপাইনবাবগঞ্জ","Chapainawabganj","রাজশাহী",24.5965,88.2775],
["পাবনা","Pabna","রাজশাহী",24.0064,89.2372],
["সিরাজগঞ্জ","Sirajganj","রাজশাহী",24.4534,89.7007],
["খুলনা","Khulna","খুলনা",22.8456,89.5403],
["বাগেরহাট","Bagerhat","খুলনা",22.6602,89.7856],
["সাতক্ষীরা","Satkhira","খুলনা",22.7185,89.0705],
["যশোর","Jashore","খুলনা",23.1664,89.2081],
["ঝিনাইদহ","Jhenaidah","খুলনা",23.5448,89.1726],
["মাগুরা","Magura","খুলনা",23.4873,89.4199],
["নড়াইল","Narail","খুলনা",23.1725,89.5126],
["কুষ্টিয়া","Kushtia","খুলনা",23.9013,89.12],
["চুয়াডাঙ্গা","Chuadanga","খুলনা",23.6402,88.8418],
["মেহেরপুর","Meherpur","খুলনা",23.7622,88.6318],
["বরিশাল","Barishal","বরিশাল",22.701,90.3535],
["ভোলা","Bhola","বরিশাল",22.6859,90.6482],
["পটুয়াখালী","Patuakhali","বরিশাল",22.3596,90.3299],
["পিরোজপুর","Pirojpur","বরিশাল",22.5791,89.9759],
["ঝালকাঠি","Jhalokati","বরিশাল",22.6406,90.1987],
["বরগুনা","Barguna","বরিশাল",22.159,90.1121],
["সিলেট","Sylhet","সিলেট",24.8949,91.8687],
["মৌলভীবাজার","Moulvibazar","সিলেট",24.4829,91.7774],
["হবিগঞ্জ","Habiganj","সিলেট",24.3745,91.4156],
["সুনামগঞ্জ","Sunamganj","সিলেট",25.0658,91.395],
["রংপুর","Rangpur","রংপুর",25.7439,89.2752],
["দিনাজপুর","Dinajpur","রংপুর",25.6217,88.6354],
["গাইবান্ধা","Gaibandha","রংপুর",25.3288,89.528],
["কুড়িগ্রাম","Kurigram","রংপুর",25.8054,89.6361],
["লালমনিরহাট","Lalmonirhat","রংপুর",25.9923,89.2847],
["নীলফামারী","Nilphamari","রংপুর",25.9318,88.856],
["পঞ্চগড়","Panchagarh","রংপুর",26.3411,88.5541],
["ঠাকুরগাঁও","Thakurgaon","রংপুর",26.0337,88.4617],
["ময়মনসিংহ","Mymensingh","ময়মনসিংহ",24.7471,90.4203],
["জামালপুর","Jamalpur","ময়মনসিংহ",24.9375,89.9372],
["নেত্রকোণা","Netrokona","ময়মনসিংহ",24.8705,90.7279],
["শেরপুর","Sherpur","ময়মনসিংহ",25.0204,90.0153]
].map(function(r,i){return{id:i,bn:r[0],en:r[1],div:r[2],lat:r[3],lng:r[4]}});

var PR_KEY="amarKajPrayer",
PR_SET={dist:0,chosen:false,method:"karachi",asr:2,adj:{fajr:0,sunrise:0,dhuhr:0,asr:0,maghrib:0,isha:0}};

function prDistricts(){return PR_DIST}
function prDistrictFind(id){return PR_DIST[id]||null}

/* খোঁজা: ইংরেজি ছোট-বড় হাতের পার্থক্য নেই, নামের যেকোনো অংশ মিললেই চলবে */
function prDistrictSearch(q){
q=String(q||"").trim().toLowerCase();
if(!q)return PR_DIST.slice();
return PR_DIST.filter(function(d){return d.bn.indexOf(q)>-1||d.en.toLowerCase().indexOf(q)>-1||d.div.indexOf(q)>-1})}

function prSetLoad(){
try{
var raw=localStorage.getItem(PR_KEY);
if(!raw)return;
var o=JSON.parse(raw);
if(typeof o.dist==="number"&&PR_DIST[o.dist])PR_SET.dist=o.dist;
if(o.chosen===true)PR_SET.chosen=true;
if(o.method&&PR_METHODS[o.method])PR_SET.method=o.method;
if(o.asr===1||o.asr===2)PR_SET.asr=o.asr;
if(o.adj)for(var k in PR_SET.adj)if(typeof o.adj[k]==="number")PR_SET.adj[k]=Math.max(-30,Math.min(30,Math.round(o.adj[k])));
}catch(e){if(typeof logErr==="function")logErr("নামাজের সেটিংস পড়া",e)}}

function prSetSave(){
try{localStorage.setItem(PR_KEY,JSON.stringify(PR_SET))}catch(e){if(typeof logErr==="function")logErr("নামাজের সেটিংস সংরক্ষণ",e)}}

function prSetDistrict(id){
if(!PR_DIST[id])return false;
PR_SET.dist=id;PR_SET.chosen=true;prSetSave();return true}

/* মিনিট সামঞ্জস্য: -৩০ থেকে +৩০-এর মধ্যে */
function prSetAdj(key,min){
if(!(key in PR_SET.adj)||typeof min!=="number"||isNaN(min))return false;
PR_SET.adj[key]=Math.max(-30,Math.min(30,Math.round(min)));prSetSave();return true}

function prSetMethod(m){if(!PR_METHODS[m])return false;PR_SET.method=m;prSetSave();return true}
function prSetAsr(a){if(a!==1&&a!==2)return false;PR_SET.asr=a;prSetSave();return true}

function prOptFromSet(){
return{method:PR_SET.method,asr:PR_SET.asr,tz:PR_DEF.tz,adj:PR_SET.adj}}

function prTimesSet(date){
var d=PR_DIST[PR_SET.dist];
return prTimes(date||new Date(),d.lat,d.lng,prOptFromSet())}

function prNowSet(now){
var d=PR_DIST[PR_SET.dist];
return prNow(now||new Date(),d.lat,d.lng,prOptFromSet())}

prSetLoad();
