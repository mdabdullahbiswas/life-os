/* আমার কাজ · speedo-wire.js — ধাপ ৭.১৩: শুরু/বিরতি/শেষ বাটন, জিপিএস, ট্রিপ সংরক্ষণ ও পাতা জোড়া।
   লোড ক্রম: সব speedo-*.js ফাইলের পরে, সবার শেষে। spOpen মুড়ে দেয়, তাই show()-এ কিছু বদলাতে হয় না।
   ব্যবহার করে: spFlow, spEndGuard, spTripStart/Pause/Resume/Finish, spTripAdd, spTripCur, spTripClear (speedo-trip.js),
   spFix, spGate, spGpsErr (speedo-gps.js), scAccOk, scJumpOk, scSpeed, scAddMove, scStill, scAddTime, scSpikeGuard, scMaxSpeed, scSmoother (speedo-core.js). */

var SP_WIRE_TXT={wait:"জিপিএস অবস্থান খোঁজা হচ্ছে, খোলা আকাশের নিচে থাকুন…",done:"ট্রিপ শেষ হয়েছে।"};
var SP_WIRE_GAP_MAX=15000; /* এর বেশি ফাঁকে চলা/থামার সময় যোগ হয় না (৭.৪.৯-এর নিয়ম) */

function spWire(P){
 if(!P||!P.go||P._wired)return false;
 P._wired=true;
 var flow=spFlow(),guard=spEndGuard();
 var gate=spGate(),spike=scSpikeGuard(),smooth=scSmoother();
 var anchor=null,lastPt=null,askTimer=null;

 function log(w,e){if(typeof spErr==="function")spErr(w,e)}
 function msg(t){try{if(P.note){P.note.textContent=t||"";P.note.hidden=!t}}catch(e){}}
 function unit(){return spCfgLoad().un==="mph"?"mph":"kmh"}
 function resetFilters(){gate.reset();spike.reset();smooth.reset();anchor=null;lastPt=null}
 function zeroGauge(){
  try{if(P.g&&P.g.set)P.g.set(0)}catch(e){}
  try{if(P.cmp)P.cmp.set(null)}catch(e){}
  try{spSigPaint(P,undefined)}catch(e){}}
 function resetWidgets(){
  try{spLimitReset(P)}catch(e){}
  try{spMileResetPage(P)}catch(e){}
  try{spElevResetPage(P)}catch(e){}}
 function paintAll(){
  try{spStatsPaint(P,spTripCur(),unit())}catch(e){}
  try{spRoutePaint(P)}catch(e){}}
 /* বাটনের অবস্থা flow থেকে মেলানো */
 function sync(ask){
  var s=flow.state();
  try{P.go.set(s==="run"?"run":s==="pause"?"pause":"idle",{ask:!!ask})}catch(e){log("বাটনের অবস্থা",e)}}
 P.wireSync=function(){sync(guard.armed(Date.now()))};

 /* ───── প্রতিটি জিপিএস বিন্দু ───── */
 function onPos(raw){
  var f=spFix(raw);
  if(!f||flow.state()!=="run")return;
  if(!scAccOk(f.acc)||!scJumpOk(lastPt,f)||!gate.ok(f.t))return;
  msg("");
  var row=spTripCur();
  if(!row)return;
  var sp=scSpeed(lastPt,{lat:f.lat,lng:f.lng,t:f.t,v:f.v});
  var v=sp?sp.v:null;
  var d=row.d||0,mv=row.mv||0,pz=row.pz||0,x=row.x||0;
  if(anchor)d=scAddMove(d,anchor,f);
  if(!anchor||scStill(anchor,f)!==true)anchor={lat:f.lat,lng:f.lng,t:f.t,v:f.v,acc:f.acc};
  if(lastPt){
   var dt=f.t-lastPt.t;
   if(dt>0&&dt<=SP_WIRE_GAP_MAX&&v!==null){var tm=scAddTime(mv,pz,dt,v);mv=tm.mv;pz=tm.pz}}
  var top=spike.push(v);
  if(top!==null)x=scMaxSpeed(x,top);
  lastPt={lat:f.lat,lng:f.lng,t:f.t,v:f.v,acc:f.acc};
  var pt=spPt(f.lat,f.lng,f.t,v===null?f.v:v,row.s);
  if(pt)spTripAdd(pt,{d:d,mv:mv,pz:pz,x:x});
  /* পর্দা */
  var shown=smooth.push(v),un=unit();
  try{if(P.g){var dv=shown===null?0:scToUnit(shown,un);if(P.g.glide)P.g.glide(dv);else P.g.set(dv)}}catch(e){log("কাঁটা",e)}
  try{if(P.cmp)P.cmp.set(f.hd)}catch(e){}
  try{spSigPaint(P,f.acc)}catch(e){}
  if(v!==null){
   try{spRecordFeed(P,top!==null?top:v,f.t)}catch(e){}
   try{spLimitFeed(P,v,f.t)}catch(e){}}
  try{spMileFeedPage(P,f.t)}catch(e){}
  try{spElevFeedPage(P,f.alt,null)}catch(e){}
  paintAll()}

 function onErr(er){
  var r=spGpsErr(er);
  msg(r.msg);
  if(r.fatal&&flow.state()==="run"){
   try{spTripPause({flow:flow})}catch(e){log("অনুমতি নেই, বিরতি",e)}
   zeroGauge();sync(false);
   try{if(typeof spOffCard==="function"&&P.problem){P.problem.textContent="";P.problem.appendChild(spOffCard());P.problem.hidden=false}}catch(e){}}}

 function onWake(st){
  if(st==="denied"&&typeof SP_MSG_WAKEDENY==="string")msg(SP_MSG_WAKEDENY);
  else if(st==="nosupport"&&typeof SP_MSG_NOWAKE==="string")msg(SP_MSG_NOWAKE)}
 function onBreak(kind){
  /* বিরতি, আবার শুরু, শেষ, ফাঁক: সবখানে ফিল্টারের স্মৃতি মোছা */
  resetFilters()}
 function onBg(e){
  if(e&&e.type==="back"&&e.warn&&e.msg)msg(e.msg)}

 /* ───── বাটন ───── */
 function begin(){
  if(flow.state()==="done"){flow.reset();try{spTripClear()}catch(e){}}
  var mode;try{mode=typeof spTripCurMode==="function"?spTripCurMode():undefined}catch(e){}
  resetFilters();
  var r=spTripStart({flow:flow,mode:mode,onPos:onPos,onErr:onErr,onWake:onWake,onBreak:onBreak,onBg:onBg});
  if(!r||!r.ok){
   msg(r&&r.msg?r.msg:"ট্রিপ শুরু করা যায়নি।");
   try{spPaintPage(P)}catch(e){}
   sync(false);return}
  resetWidgets();
  try{if(P.rec)P.rec.reset(0)}catch(e){}
  try{spRoutePaint(P)}catch(e){}
  msg(r.msg||SP_WIRE_TXT.wait);
  paintAll();sync(false)}

 function main(){
  try{
   var s=flow.state();
   if(s==="idle"||s==="done")begin();
   else if(s==="run"){
    guard.cancel();
    var r=spTripPause({flow:flow});
    if(r.ok){zeroGauge();resetWidgets();msg(r.msg)}else msg(r.msg);
    sync(false)}
   else if(s==="pause"){
    var q=spTripResume({flow:flow});
    msg(q.ok?(q.msg||SP_WIRE_TXT.wait):q.msg);
    sync(false)}}
  catch(e){log("শুরু বাটন",e)}}

 function end(){
  try{
   var r=spTripFinish({flow:flow,guard:guard});
   if(r.ok){
    if(askTimer){clearTimeout(askTimer);askTimer=null}
    zeroGauge();resetWidgets();
    msg(r.msg||SP_WIRE_TXT.done);
    paintAll();sync(false);return}
   if(r.why==="confirm"){
    msg(r.msg);sync(true);
    if(askTimer)clearTimeout(askTimer);
    askTimer=setTimeout(function(){askTimer=null;if(!guard.armed(Date.now())){sync(false);if(flow.state()!=="idle")msg("")}},(typeof SP_END_WAIT==="number"?SP_END_WAIT:5000)+100);
    return}
   msg(r.msg);sync(false)}
  catch(e){log("শেষ বাটন",e)}}

 try{P.go.on({main:main,end:end})}catch(e){log("বাটন জোড়া",e);return false}
 sync(false);
 return true}

/* spOpen মুড়ে দেওয়া: পাতা বসার পর একবার spWire, পরের বার শুধু বাটনের অবস্থা মেলানো */
(function(){
 var old=typeof spOpen==="function"?spOpen:null;
 spOpen=function(){
  var P=null;
  try{
   if(old)P=old.apply(this,arguments);
   else{
    var host=typeof document!=="undefined"?document.getElementById("spRoot"):null;
    if(!host)return null;
    if(!spUi){spUi=spPage();host.appendChild(spUi.root)}
    P=spUi;spPaintPage(P)}
   if(P&&!spUi)spUi=P;
   if(P){spWire(P);if(P.wireSync)P.wireSync()}}
  catch(e){if(typeof spErr==="function")spErr("পাতা খোলা",e)}
  return P}})();
