// AloBD selfcare: লগইন করে মেয়াদ শেষের তারিখ আনে। পাসওয়ার্ড সংরক্ষণ হয় না।
export async function onRequestPost(ctx){
  var j={};try{j=await ctx.request.json()}catch(e){}
  var u=String(j.u||"").slice(0,60),p=String(j.p||"").slice(0,120);
  if(!u||!p)return Response.json({ok:false,error:"ইউজারনেম ও পাসওয়ার্ড দিন"},{status:400});
  var UA={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36","Accept":"text/html,application/xhtml+xml","Accept-Language":"en-US,en;q=0.9"};
  function cookies(h){return (h.getSetCookie?h.getSetCookie():[h.get("set-cookie")||""]).map(function(c){return c.split(";")[0]}).filter(Boolean).join("; ")}
  var g=await fetch("https://selfcare.alobd.com/customer/login",{redirect:"manual",headers:UA});
  var c0=cookies(g.headers);
  var body=new URLSearchParams({USERNAME:u,PASS:p});
  var r=await fetch("https://selfcare.alobd.com/customer/login",{method:"POST",headers:Object.assign({},UA,{"Content-Type":"application/x-www-form-urlencoded",Cookie:c0,Referer:"https://selfcare.alobd.com/customer/login",Origin:"https://selfcare.alobd.com"}),body:body.toString(),redirect:"manual"});
  var cookie=cookies(r.headers)||c0;
  var loc=r.headers.get("location")||"";
  if(loc.indexOf("logout")>=0||loc.indexOf("login")>=0)return Response.json({ok:false,error:"লগইন হয়নি, ইউজারনেম বা পাসওয়ার্ড মেলেনি",debug:{loc:loc.slice(0,80),status:r.status}});
  if(!cookie)return Response.json({ok:false,error:"লগইন হয়নি, ইউজারনেম বা পাসওয়ার্ড মেলেনি"});
  var d=await fetch(loc&&loc.indexOf("dashboard")>=0?new URL(loc,"https://selfcare.alobd.com/customer/").href:"https://selfcare.alobd.com/customer/dashboard",{headers:Object.assign({},UA,{Cookie:cookie})});
  var html=await d.text();
  function grab(re){var m=html.match(re);return m?m[1].replace(/<[^>]+>/g,"").trim():""}
  var expiry=grab(/Expiry Date[\s\S]{0,400}?([A-Za-z]{3,9}\s+\d{1,2},\s*\d{4})/)||grab(/([A-Za-z]{3,9}\s+\d{1,2},\s*\d{4})/);
  var pkg=grab(/(Package[0-9A-Za-z_]+)/);
  var rate=grab(/Plan rate[\s\S]{0,200}?>([^<]*\d[\d,.]*)</);
  var status=grab(/Account Status[\s\S]{0,200}?>(Active|Inactive|Expired)</i);
  if(!expiry)return Response.json({ok:false,error:"মেয়াদ পাওয়া যায়নি",debug:{len:html.length,title:grab(/<title>([^<]*)</),hasExpiry:html.indexOf("Expiry")>=0,hasLogin:html.toLowerCase().indexOf("password")>=0,snip:html.replace(/<[^>]+>/g," ").replace(/\s+/g," ").slice(0,300)}});
  return Response.json({ok:true,expiry:expiry,package:pkg,rate:rate,status:status});
}
