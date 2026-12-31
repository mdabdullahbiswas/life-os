/* আমার কাজ · mh-items.js — জিনিসের মেয়াদ (MyHayat items থেকে)
   ডাটা: amarKajItems {items:[{id,name,cat,start,end,note,shop,price,web,ren}]} */
var MH_ITEM_CATS=["সাবস্ক্রিপশন","ডকুমেন্ট","খাবার ও ওষুধ","গ্যাজেট","অন্যান্য"];
var mhItemEdit=null,mhItemFilter="";
function mhItemsData(){var o=mhGet("items",{items:[]});if(!Array.isArray(o.items))o.items=[];return o}
function mhItemStatus(it){
if(!it.end)return{t:"মেয়াদ নেই",d:null,cls:""};
var d=mhDaysBetween(mhToday(),it.end);
if(d<0)return{t:"মেয়াদ শেষ "+mhBn(-d)+" দিন আগে",d:d,cls:"mh-bad"};
if(d===0)return{t:"আজই মেয়াদ শেষ",d:d,cls:"mh-bad"};
if(d<=7)return{t:mhBn(d)+" দিন বাকি",d:d,cls:"mh-bad"};
if(d<=30)return{t:mhBn(d)+" দিন বাকি",d:d,cls:"mh-warn"};
return{t:mhBn(d)+" দিন বাকি",d:d,cls:""};
}
function mhItemsOpen(){mhItemsDraw()}
function mhItemsDraw(){
var R=document.getElementById("itemsRoot");if(!R)return;R.textContent="";
var data=mhItemsData();
var urgent=data.items.filter(function(it){var s=mhItemStatus(it);return s.d!=null&&s.d<=30}).sort(function(a,b){return mhItemStatus(a).d-mhItemStatus(b).d});
var hero=mhCard("মেয়াদের দিকে নজর",urgent.length?mhBn(urgent.length)+"টি জিনিসের মেয়াদ ৩০ দিনের মধ্যে":"৩০ দিনের মধ্যে মেয়াদ শেষ হওয়ার কিছু নেই");
urgent.slice(0,3).forEach(function(it){hero.appendChild(mhRow(it.name,mhItemStatus(it).t))});
hero.appendChild(mhBtn("＋ নতুন জিনিস","primary",function(){mhItemEdit={start:mhToday()};mhItemsDraw()}));
hero.classList.add("mh-hero");R.appendChild(hero);
if(mhItemEdit!==null)R.appendChild(mhItemForm(data));
var chips=mhEl("div","chips");
[""].concat(MH_ITEM_CATS).forEach(function(cat){var b=mhBtn(cat||"সব","",function(){mhItemFilter=cat;mhItemsDraw()});if(cat===mhItemFilter)b.setAttribute("aria-pressed","true");chips.appendChild(b)});
R.appendChild(chips);
var list=data.items.filter(function(it){return!mhItemFilter||it.cat===mhItemFilter})
.sort(function(a,b){var da=mhItemStatus(a).d,db=mhItemStatus(b).d;if(da==null)return 1;if(db==null)return-1;return da-db});
mhHead(R,"সব জিনিস "+mhBn(list.length)+"টি");
if(!list.length)R.appendChild(mhEmpty("কোনো জিনিস নেই"));
list.forEach(function(it){R.appendChild(mhItemCard(data,it))});
if(typeof mhMedSection==="function")mhMedSection(R);
if(typeof mhUseSection==="function")mhUseSection(R);
if(typeof mhHealthSection==="function")mhHealthSection(R);
if(typeof mhBdaySection==="function")mhBdaySection(R);
}
function mhItemForm(data){
var it=mhItemEdit||{},isNew=!it.id;
var c=mhCard(isNew?"নতুন জিনিস":"জিনিস বদলান");
var name=mhInput("text","জিনিসের নাম (যেমন: ইন্টারনেট প্যাকেজ)",it.name||"");
var cat=mhSelect(MH_ITEM_CATS.map(function(x){return[x,x]}),it.cat||MH_ITEM_CATS[0]);
var start=mhInput("date","",it.start||mhToday()),end=mhInput("date","",it.end||"");
c.appendChild(mhField("নাম",name));c.appendChild(mhField("ধরন",cat));
c.appendChild(mhField("শুরু",start));c.appendChild(mhField("মেয়াদ শেষ (না থাকলে ফাঁকা)",end));
var presets=mhEl("div","chips");
[["+৩০ দিন",30],["+৬ মাস",182],["+১ বছর",365]].forEach(function(p){presets.appendChild(mhBtn(p[0],"",function(){var base=end.value||start.value||mhToday();end.value=mhAddDays(base,p[1])}))});
presets.appendChild(mhBtn("মেয়াদ নেই","",function(){end.value=""}));
c.appendChild(presets);
var shop=mhInput("text","দোকানের নাম (ঐচ্ছিক)",it.shop||""),price=mhInput("text","দাম ৳ (ঐচ্ছিক)",it.price||""),
web=mhInput("url","ওয়েবসাইট (ঐচ্ছিক)",it.web||""),note=mhArea("নোট (ঐচ্ছিক)",it.note||"",2);
c.appendChild(mhField("দোকান",shop));c.appendChild(mhField("দাম",price));c.appendChild(mhField("ওয়েবসাইট",web));c.appendChild(mhField("নোট",note));
var acts=mhEl("div","acts");
acts.appendChild(mhBtn("বাদ দিন","ghost",function(){mhItemEdit=null;mhItemsDraw()}));
acts.appendChild(mhBtn("সংরক্ষণ করুন","primary",function(){
if(!name.value.trim()){toast("নাম লিখুন");return}
if(end.value&&start.value&&end.value<start.value){toast("মেয়াদ শুরুর আগের তারিখ হতে পারে না");return}
var out=isNew?{id:mhId("it"),ren:0}:Object.assign({},it);
out.name=name.value.trim();out.cat=cat.value;out.start=start.value;out.end=end.value;
out.shop=shop.value.trim();out.price=price.value.trim();out.web=web.value.trim();out.note=note.value.trim();out.u=Date.now();
if(isNew)data.items.push(out);else{var i=data.items.findIndex(function(x){return x.id===it.id});if(i>=0)data.items[i]=out}
if(mhSet("items",data)){mhItemEdit=null;toast("সংরক্ষণ হয়েছে");mhItemsDraw()}
}));
c.appendChild(acts);return c;
}
function mhItemCard(data,it){
var s=mhItemStatus(it);
var used=it.start?Math.max(0,mhDaysBetween(it.start,mhToday())):0;
var sub=[it.cat,it.start?"শুরু "+mhDateBn(it.start):"",it.end?"মেয়াদ "+mhDateBn(it.end):"",used?"ব্যবহার "+mhBn(used)+" দিন":"",it.ren?"নবায়ন "+mhBn(it.ren)+" বার":""].filter(Boolean).join(" · ");
var c=mhCard(it.name,sub);
var st=mhEl("p","mh-status "+s.cls,s.t);c.appendChild(st);
if(it.start&&it.end&&it.end>it.start){var pct=Math.max(0,Math.min(100,Math.round(used/Math.max(1,mhDaysBetween(it.start,it.end))*100)));
var bar=mhEl("div","bar");var bi=document.createElement("i");bi.style.width=pct+"%";if(s.d!=null&&s.d<0)bi.style.background="#d33";else if(s.d!=null&&s.d<=30)bi.style.background="#e07b00";bar.appendChild(bi);c.appendChild(bar);
c.appendChild(mhEl("small",null,"মেয়াদের "+mhBn(pct)+"% পার হয়েছে"))}
if(it.shop||it.price)c.appendChild(mhRow(it.shop||"দাম",it.price?mhMoney(mhNum(it.price)):""));
if(it.web){var a=mhEl("a","rs mh-link","ওয়েবসাইট খুলুন");a.href=/^https?:\/\//.test(it.web)?it.web:"https://"+it.web;a.target="_blank";a.rel="noopener";c.appendChild(a)}
if(it.note)c.appendChild(mhEl("p","mh-note",it.note));
var acts=mhEl("div","acts");
if(it.end)acts.appendChild(mhBtn("↻ নবায়ন","rs",function(){
var span=Math.max(1,mhDaysBetween(it.start||mhToday(),it.end));
it.start=mhToday();it.end=mhAddDays(mhToday(),span);it.ren=(it.ren||0)+1;it.u=Date.now();
if(mhSet("items",data)){toast("নবায়ন হয়েছে, নতুন মেয়াদ "+mhDateBn(it.end));mhItemsDraw()}}));
acts.appendChild(mhBtn("এডিট","ghost",function(){mhItemEdit=it;mhItemsDraw();window.scrollTo(0,0)}));
acts.appendChild(mhBtn("মুছুন","del",function(){if(!confirm(it.name+" মুছে ফেলবেন?"))return;data.items=data.items.filter(function(x){return x.id!==it.id});mhSet("items",data);mhItemsDraw()}));
c.appendChild(acts);return c;
}
