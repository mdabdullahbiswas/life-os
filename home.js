/* আমার কাজ · home.js — হোম পাতা: আজকের কাজের কার্ড (পরের ধাপে টাকার কার্ড, বাছাই ইত্যাদি এখানে আসবে) */
function homeDraw(){
var root=document.getElementById("hmRoot");if(!root)return;
var td=ymd(new Date()),L=occs(),t=0,dn=0,late=0;
L.forEach(function(k){if(k.d===td){t++;if(k.done)dn++}else if(k.d<td&&!k.done)late++});
var left=t-dn;
root.textContent="";
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
var a=el("a","card hm");a.href="#today";
var top=el("div","hm-top");
top.appendChild(el("b",null,"আজকের কাজ"));
top.appendChild(el("small",null,!t?"কোনো কাজ নেই":!left?"সব সম্পন্ন":Bn(left)+"টি বাকি"));
a.appendChild(top);
if(t){
var g=el("div","hm-n");
[[t,"মোট",""],[dn,"সম্পন্ন","pos"],[left,"বাকি",""]].forEach(function(x){var d=el("div");d.appendChild(el("strong",x[2],Bn(x[0])));d.appendChild(el("small",null,x[1]));g.appendChild(d)});
a.appendChild(g);
var bar=el("div","bar"),bi=document.createElement("i");bi.style.width=(dn*100/t)+"%";bar.appendChild(bi);a.appendChild(bar);
}else{
a.appendChild(el("small",null,"নতুন কাজ যোগ করতে নিচের + বোতাম চাপুন।"));
}
root.appendChild(a);
if(late){var l=el("a","hm-late","আগের "+Bn(late)+"টি কাজ জমে আছে");l.href="#pending";root.appendChild(l)}
}
