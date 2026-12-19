/* আমার কাজ · mh-vault.js — ব্যক্তিগত তথ্যভান্ডার (MyHayat contacts থেকে)
   তালিকা প্রথমে লুকানো থাকে; খুঁজলে বা “সব দেখুন” চাপলে দেখা যায়।
   ডাটা: amarKajVault {p:[মানুষ]} — MyHayat-এর pplInfo-র একই ঘর, তাই
   ব্যাকআপ আনলে পুরনো তথ্য হুবহু বসে। */
var MH_VAULT_GROUPS=[
["ব্যক্তিগত",[["name","নাম *"],["nameEn","নাম (English)"],["nick","ডাকনাম"],["nickEn","ডাকনাম (English)"],["gender","লিঙ্গ"],["genderEn","Gender"],["dob","জন্ম তারিখ"],["nid","জাতীয় পরিচয়পত্র নম্বর"],["birthReg","জন্ম নিবন্ধন নম্বর"],["blood","রক্তের গ্রুপ"],["birthPlace","জন্মস্থান"],["birthPlaceEn","Birth place"],["nationality","জাতীয়তা"],["nationalityEn","Nationality"],["religion","ধর্ম"],["religionEn","Religion"],["marital","বৈবাহিক অবস্থা"],["maritalEn","Marital status"],["job","পেশা"],["jobEn","Occupation"]]],
["পরিবার",[["father","বাবার নাম"],["fatherEn","Father (English)"],["fatherPhone","বাবার ফোন"],["mother","মায়ের নাম"],["motherEn","Mother (English)"],["motherPhone","মায়ের ফোন"]]],
["যোগাযোগ",[["phone","ফোন"],["altPhone","বিকল্প ফোন"],["emergency","জরুরি যোগাযোগ"],["email","ইমেইল"],["email2","বিকল্প ইমেইল"],["facebook","Facebook"]]],
["স্থায়ী ঠিকানা",[["vVillage","গ্রাম"],["vVillageEn","Village"],["vPost","ডাকঘর"],["vPostEn","Post office"],["vThana","থানা/উপজেলা"],["vThanaEn","Thana"],["vDistrict","জেলা"],["vDistrictEn","District"],["addr","পুরো ঠিকানা"],["addrEn","Address (English)"]]],
["বর্তমান ঠিকানা",[["nowHouse","বাসা/হোল্ডিং"],["nowHouseEn","House"],["nowRoad","রোড"],["nowRoadEn","Road"],["nowArea","এলাকা"],["nowAreaEn","Area"],["nowThana","থানা"],["nowThanaEn","Thana"],["nowDistrict","জেলা"],["nowDistrictEn","District"],["addrNow","পুরো ঠিকানা"],["addrNowEn","Address (English)"]]],
["মোবাইল ব্যাংকিং",[["bkash","বিকাশ নম্বর"],["bkashOwner","বিকাশ কার নামে"],["nagad","নগদ নম্বর"],["nagadOwner","নগদ কার নামে"],["rocket","রকেট নম্বর"],["rocketOwner","রকেট কার নামে"],["upay","উপায় নম্বর"],["upayOwner","উপায় কার নামে"]]]
];
var MH_EDU_LEVELS=[["psc","PSC"],["jsc","JSC"],["ssc","SSC"],["hsc","HSC"],["degree","Degree"]];
var MH_EDU_FIELDS=[["year","সাল"],["board","বোর্ড"],["boardEn","Board"],["roll","রোল"],["reg","রেজিস্ট্রেশন"],["gpa","GPA"],["inst","প্রতিষ্ঠান"],["instEn","Institution"],["eiin","EIIN"],["group","বিভাগ"],["groupEn","Group"],["session","সেশন"],["sessionEn","Session"]];
var mhVaultShow=0,mhVaultEdit=null;
function mhVaultData(){var o=mhGet("vault",{p:[]});if(!Array.isArray(o.p))o.p=[];return o}
function mhVaultSave(o){return mhSet("vault",o)}
function mhVaultOpen(){mhVaultDraw()}
function mhVaultDraw(){
var R=document.getElementById("vaultRoot");if(!R)return;R.textContent="";
var data=mhVaultData();
var top=mhCard("ব্যক্তিগত তথ্যভান্ডার","নিজের ও পরিচিতদের তথ্য এক জায়গায়। তালিকা প্রথমে লুকানো থাকে।");
var acts=mhEl("div","acts");
acts.appendChild(mhBtn(mhVaultShow?"লুকান":"সব দেখুন","primary",function(){mhVaultShow=mhVaultShow?0:1;mhVaultDraw()}));
acts.appendChild(mhBtn("＋ নতুন মানুষ","ghost",function(){mhVaultEdit={};mhVaultDraw()}));
top.appendChild(acts);
var q=mhInput("search","নাম, নম্বর বা তথ্য খুঁজুন…");q.id="mhVaultQ";top.appendChild(q);
R.appendChild(top);
if(mhVaultEdit!==null)R.appendChild(mhVaultForm(data));
var list=mhEl("div");list.id="mhVaultList";R.appendChild(list);
function drawList(){
list.textContent="";var needle=q.value.trim().toLowerCase();
if(!mhVaultShow&&!needle){list.appendChild(mhEmpty("তালিকা লুকানো আছে। “সব দেখুন” চাপুন বা খুঁজুন।"));return}
var people=data.p.slice().sort(function(a,b){return String(a.name||"").localeCompare(String(b.name||""),"bn")});
if(needle)people=people.filter(function(p){return JSON.stringify(p).toLowerCase().indexOf(needle)>=0});
if(!people.length){list.appendChild(mhEmpty(needle?"কেউ মিলল না":"কেউ নেই। “নতুন মানুষ” থেকে যোগ করুন।"));return}
people.forEach(function(p){list.appendChild(mhVaultCard(data,p))});
}
q.oninput=drawList;drawList();
}
function mhVaultForm(data){
var p=mhVaultEdit||{},isNew=!p.id;
var c=mhCard(isNew?"নতুন মানুষ":"তথ্য বদলান","শুধু নাম লাগবেই, বাকি যা আছে তাই বসান।");
var inputs={};
MH_VAULT_GROUPS.forEach(function(g){
var det=mhEl("details","hp mh-det");if(g[0]==="ব্যক্তিগত"||g[0]==="যোগাযোগ")det.open=true;
det.appendChild(mhEl("summary",null,g[0]));
g[1].forEach(function(f){var i=mhInput("text",f[1],p[f[0]]||"");inputs[f[0]]=i;det.appendChild(mhField(f[1],i))});
c.appendChild(det);
});
var eduInputs={};
MH_EDU_LEVELS.forEach(function(lv){
var det=mhEl("details","hp mh-det");det.appendChild(mhEl("summary",null,"শিক্ষা — "+lv[1]));
var e=(p.edu&&p.edu[lv[0]])||{};eduInputs[lv[0]]={};
MH_EDU_FIELDS.forEach(function(f){var i=mhInput("text",lv[1]+" "+f[1],e[f[0]]||"");eduInputs[lv[0]][f[0]]=i;det.appendChild(mhField(f[1],i))});
c.appendChild(det);
});
var note=mhArea("আর যা তথ্য আছে…",p.note||"",4);c.appendChild(mhField("অন্যান্য নোট",note));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhVaultEdit=null;mhVaultDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
var name=inputs.name.value.trim();if(!name){toast("নাম লিখুন");inputs.name.focus();return}
var out=isNew?{id:mhId("vp")}:Object.assign({},p);
Object.keys(inputs).forEach(function(k){var v=inputs[k].value.trim();if(v)out[k]=v;else delete out[k]});
out.edu={};
MH_EDU_LEVELS.forEach(function(lv){var e={},any=0;Object.keys(eduInputs[lv[0]]).forEach(function(f){var v=eduInputs[lv[0]][f].value.trim();if(v){e[f]=v;any=1}});if(p.edu&&p.edu[lv[0]]&&p.edu[lv[0]].verified)e.verified=1;if(any||e.verified)out.edu[lv[0]]=e});
if(note.value.trim())out.note=note.value.trim();else delete out.note;
out.u=Date.now();
if(isNew)data.p.push(out);else{var i=data.p.findIndex(function(x){return x.id===p.id});if(i>=0)data.p[i]=out}
if(mhVaultSave(data)){mhVaultEdit=null;mhVaultShow=1;toast("সংরক্ষণ হয়েছে");mhVaultDraw()}
}));
c.appendChild(acts);return c;
}
function mhCopy(txt,btn){function ok(){var old=btn.textContent;btn.textContent="কপি ✓";setTimeout(function(){btn.textContent=old},1200)}
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok).catch(function(){toast("কপি করা যায়নি")});
else{var t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();try{document.execCommand("copy");ok()}catch(e){toast("কপি করা যায়নি")}t.remove()}}
function mhVaultCard(data,p){
var c=mhEl("div","card mh-card");
var verified=MH_EDU_LEVELS.some(function(lv){return p.edu&&p.edu[lv[0]]&&p.edu[lv[0]].verified});
var head=mhEl("div","mh-person");
var av=mhEl("span","mh-avatar",String(p.name||"?").trim().charAt(0)||"?");head.appendChild(av);
var mid=mhEl("span","mh-person-mid");mid.appendChild(mhEl("b",null,(p.name||"নামহীন")+(verified?" ✓":"")));
mid.appendChild(mhEl("small",null,[p.nameEn,p.phone].filter(Boolean).join(" · ")));
head.appendChild(mid);c.appendChild(head);
var det=mhEl("details","hp mh-det");det.appendChild(mhEl("summary",null,"সব তথ্য"));
MH_VAULT_GROUPS.forEach(function(g){
var rows=g[1].filter(function(f){return p[f[0]]});if(!rows.length)return;
det.appendChild(mhEl("div","gh",g[0]));
rows.forEach(function(f){var r=mhRow(f[1],null,p[f[0]]);var cp=mhBtn("কপি","rs",function(){mhCopy(String(p[f[0]]),cp)});r.appendChild(cp);det.appendChild(r)});
});
MH_EDU_LEVELS.forEach(function(lv){
var e=(p.edu&&p.edu[lv[0]])||{};var rows=MH_EDU_FIELDS.filter(function(f){return e[f[0]]});
if(!rows.length&&!e.verified)return;
det.appendChild(mhEl("div","gh","শিক্ষা — "+lv[1]+(e.verified?" ✓ যাচাই করা":"")));
rows.forEach(function(f){var r=mhRow(f[1],null,e[f[0]]);var cp=mhBtn("কপি","rs",function(){mhCopy(String(e[f[0]]),cp)});r.appendChild(cp);det.appendChild(r)});
var acts=mhEl("div","acts");
var a=mhEl("a","rs mh-link","বোর্ডের সাইটে যাচাই করুন");a.href="https://www.educationboardresults.gov.bd/";a.target="_blank";a.rel="noopener";acts.appendChild(a);
if(!e.verified)acts.appendChild(mhBtn("যাচাই হয়েছে ✓","ghost",function(){p.edu=p.edu||{};p.edu[lv[0]]=p.edu[lv[0]]||{};p.edu[lv[0]].verified=1;p.u=Date.now();if(mhVaultSave(data)){toast("যাচাই করা হিসেবে রাখা হলো");mhVaultDraw()}}));
det.appendChild(acts);
});
if(p.note){det.appendChild(mhEl("div","gh","অন্যান্য নোট"));det.appendChild(mhEl("p","mh-note",p.note))}
c.appendChild(det);
var acts=mhEl("div","acts");
if(p.phone){var tel=mhEl("a","rs mh-link","কল করুন");tel.href="tel:"+String(p.phone).replace(/[^0-9+]/g,"");acts.appendChild(tel);
var wa=mhEl("a","rs mh-link","WhatsApp");var num=String(p.phone).replace(/[^0-9]/g,"");if(num.charAt(0)==="0")num="880"+num.slice(1);wa.href="https://wa.me/"+num;wa.target="_blank";wa.rel="noopener";acts.appendChild(wa)}
acts.appendChild(mhBtn("এডিট","ghost",function(){mhVaultEdit=p;mhVaultDraw();window.scrollTo(0,0)}));
acts.appendChild(mhBtn("মুছুন","del",function(){if(!confirm((p.name||"এই মানুষ")+"-এর তথ্য মুছে ফেলবেন?"))return;data.p=data.p.filter(function(x){return x.id!==p.id});if(mhVaultSave(data)){toast("মুছে ফেলা হয়েছে");mhVaultDraw()}}));
c.appendChild(acts);return c;
}
