// node speedo-batt.test.js
const assert = require("assert");
const B = require("./speedo-batt.js");
function run(n, f) { f(); console.log("ok -", n); }

run("২০%-এর নিচে নামলে একবারই low, ঝিলমিল নেই", () => {
  const w = B.spBattWatch();
  assert.strictEqual(w.feed(0.5, false).event, null);
  assert.strictEqual(w.feed(0.21, false).event, null);
  assert.strictEqual(w.feed(0.2, false).event, "low");
  assert.strictEqual(w.feed(0.19, false).event, null);
  assert.strictEqual(w.feed(0.22, false).low, true);   // ২৫-এর আগে ফেরে না
  assert.strictEqual(w.feed(0.25, false).event, "ok");
});
run("১০%-এ crit, সোজা ৮%-এ নামলে শুধু crit", () => {
  const w = B.spBattWatch();
  w.feed(0.15, false);
  const r = w.feed(0.1, false);
  assert.strictEqual(r.event, "crit"); assert.ok(r.crit && r.low);
  const w2 = B.spBattWatch();
  const r2 = w2.feed(0.08, false);
  assert.strictEqual(r2.event, "crit"); assert.ok(r2.low);
  assert.strictEqual(w2.feed(0.12, false).crit, true);
  assert.strictEqual(w2.feed(0.15, false).crit, false);
  assert.strictEqual(w2.low(), true);
});
run("চার্জে দিলে সঙ্গে সঙ্গে ok", () => {
  const w = B.spBattWatch();
  w.feed(0.1, false);
  const r = w.feed(0.1, true);
  assert.strictEqual(r.event, "ok"); assert.ok(!r.low && !r.crit);
  assert.strictEqual(w.feed(0.05, true).low, false);
});
run("অবৈধ মান কিছু বদলায় না", () => {
  const w = B.spBattWatch();
  w.feed(0.1, false);
  [null, NaN, -1, 2, "0.1", undefined].forEach(v => assert.strictEqual(w.feed(v, false).event, null));
  assert.strictEqual(w.low(), true);
});
run("কম-খরচের মোড: on/off/auto", () => {
  assert.strictEqual(B.spBattLiteOf("on", false), true);
  assert.strictEqual(B.spBattLiteOf("off", true), false);
  assert.strictEqual(B.spBattLiteOf("auto", true), true);
  assert.strictEqual(B.spBattLiteOf("auto", false), false);
  assert.strictEqual(B.spBattLiteOf("???", true), true);
  assert.strictEqual(B.spBattModeClean("x"), "auto");
});
run("বার্তার লেখা", () => {
  assert.ok(B.spBattText(18, false, true).includes("১৮%") && B.spBattText(18, false, true).includes("কম-খরচের"));
  assert.ok(B.spBattText(18, false, false).includes("চার্জে দিন"));
  assert.ok(B.spBattText(8, true, true).includes("প্রায় শেষ"));
});
run("পাতায় বসানো: লাইন, data-lite, ফেরা", () => {
  const attrs = {}; const calls = [];
  globalThis.sgCalmSet = v => calls.push(v);
  globalThis.spMotionApply = r => { r.removeAttribute("data-calm"); calls.push("restore"); };
  const P = {
    root: { setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: k => { delete attrs[k]; } },
    batt: { hidden: true, textContent: "", setAttribute() {}, removeAttribute() {} }
  };
  B._feedPage(P, 0.15, false);
  assert.strictEqual(attrs["data-lite"], "1"); assert.ok("data-calm" in attrs);
  assert.strictEqual(P.batt.hidden, false); assert.ok(P.batt.textContent.includes("১৫%"));
  assert.strictEqual(B.spBattIsLite(), true);
  B._feedPage(P, 0.15, true);
  assert.ok(!("data-lite" in attrs)); assert.strictEqual(P.batt.hidden, true);
  assert.ok(calls.includes("restore"));
});
run("পথের রেখা: কম-খরচে ১০ সেকেন্ডে একবার", () => {
  // আগের পরীক্ষা শেষে lite বন্ধ; চালু করে দেখি
  const P = { root: { setAttribute() {}, removeAttribute() {} }, batt: { hidden: true, textContent: "", setAttribute() {}, removeAttribute() {} } };
  B._feedPage(P, 0.1, false);
  assert.strictEqual(B.spBattRouteSkip(true, 100000), false);
  assert.strictEqual(B.spBattRouteSkip(true, 105000), true);
  assert.strictEqual(B.spBattRouteSkip(false, 106000), false);  // কার্ড লুকানো: আঁকতেই হবে
  assert.strictEqual(B.spBattRouteSkip(true, 117000), false);
  B._feedPage(P, 0.9, true);
  assert.strictEqual(B.spBattRouteSkip(true, 117100), false);
});
