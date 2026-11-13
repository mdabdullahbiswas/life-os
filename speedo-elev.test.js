// node speedo-elev.test.js
const assert = require("assert");
const E = require("./speedo-elev.js");
function run(n, f) { f(); console.log("ok -", n); }

run("উচ্চতা না থাকলে has=false", () => {
  E.spElevReset();
  E.spElevFeed(null, null); E.spElevFeed(undefined, 5); E.spElevFeed(NaN, 5);
  assert.strictEqual(E.spElevGet().has, false);
});
run("কাঁপা জিপিএসে (±১ মি) ওঠা-নামা গোনা হয় না", () => {
  E.spElevReset();
  for (let i = 0; i < 40; i++) E.spElevFeed(10 + (i % 2 ? 1 : -1), 5);
  const g = E.spElevGet();
  assert.ok(g.has && g.up < 1 && g.down < 1);
});
run("টানা ২০ মি উঠলে মোট ওঠা প্রায় ২০, নামা প্রায় ০", () => {
  E.spElevReset();
  for (let a = 10; a <= 30; a += 1) E.spElevFeed(a, 5);
  for (let i = 0; i < 20; i++) E.spElevFeed(30, 5); // থিতু হতে দেওয়া
  const g = E.spElevGet();
  assert.ok(g.up > 15 && g.up <= 21, "up=" + g.up);
  assert.ok(g.down < 1);
});
run("উঠে নামলে দুটোই গোনা", () => {
  E.spElevReset();
  for (let a = 0; a <= 30; a++) E.spElevFeed(a, 5);
  for (let a = 30; a >= 10; a--) E.spElevFeed(a, 5);
  for (let i = 0; i < 20; i++) E.spElevFeed(10, 5);
  const g = E.spElevGet();
  assert.ok(g.up > 25 && g.down > 15, JSON.stringify(g));
});
run("খারাপ নির্ভুলতার বিন্দু বাদ", () => {
  E.spElevReset();
  E.spElevFeed(10, 5);
  E.spElevFeed(500, 80);
  assert.ok(Math.abs(E.spElevGet().cur - 10) < 0.01);
});
run("ফরম্যাট: মিটার ও ফুট", () => {
  assert.strictEqual(E.spElevFmt(12.4, "kmh"), "১২ মি");
  assert.strictEqual(E.spElevFmt(10, "mph"), "৩৩ ফুট");
  assert.strictEqual(E.spElevFmt(null, "kmh"), "—");
});
