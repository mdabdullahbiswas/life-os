// SMS Forwarder webhook
var SB_URL="https://emwmqsnejngayqmmtxzx.supabase.co";
var SB_KEY="sb_publishable_Zs3Fb5nbrCLyUHlWn2mCbA_pwr0_PYJ";
export async function onRequestPost(ctx){
  var req=ctx.request;
  var secret=req.headers.get("x-api-key")||"";
  var j={};try{j=await req.json()}catch(e){}
  var sender=String(j.sender||j.from||"").slice(0,60);
  var body=String(j.message||j.content||j.body||j.text||"").slice(0,2000);
  if(!body)return Response.json({ok:false,error:"no message"},{status:400});
  var r=await fetch(SB_URL+"/rest/v1/rpc/sms_add",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({p_secret:secret,p_sender:sender,p_body:body})});
  var t=await r.text();
  return new Response(t||"{}",{status:r.status,headers:{"Content-Type":"application/json"}});
}
export async function onRequestGet(){
  return Response.json({ok:true,service:"life-os sms"});
}
