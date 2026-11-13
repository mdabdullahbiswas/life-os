// node speedo-hud.test.js
const assert = require("assert");
const H = require("./speedo-hud.js");
function run(n, f) { f(); console.log("ok -", n); }

run("উল্টানোর ধরন: অবৈধ হলে h, ঘুরে ঘুরে বদলায়", () => {
  assert.strictEqual(H.spHudFlipClean("x"), "h");
  assert.strictEqual(H.spHudFlipClean(null), "h");
  assert.strictEqual(H.spHudFlipClean("v"), "v");
  assert.strictEqual(H.spHudFlipNext("h"), "v");
  assert.strictEqual(H.spHudFlipNext("v"), "n");
  assert.strictEqual(H.spHudFlipNext("n"), "h");
  assert.strictEqual(H.spHudFlipNext("???"), "v");
});
run("transform লেখা", () => {
  assert.strictEqual(H.spHudTransform("h"), "scaleX(-1)");
  assert.strictEqual(H.spHudTransform("v"), "scaleY(-1)");
  assert.strictEqual(H.spHudTransform("n"), "none");
  assert.strictEqual(H.spHudTransform(undefined), "scaleX(-1)");
});
const fake = (o) => ({
  root: { getAttribute: (k) => (k === "data-over" ? o.over : null) },
  num: { textContent: o.num }, unit: { textContent: "কিমি/ঘণ্টা" },
  over: { textContent: "গতিসীমা ছাড়িয়েছে · ৬০" },
  stats: { dist: { val: { textContent: o.dist } }, time: { val: { textContent: o.time } } }
});
run("P থেকে পড়া: স্বাভাবিক", () => {
  const s = H.spHudRead(fake({ over: "0", num: "৪২", dist: "২.৪ কিমি", time: "১২:০৫" }));
  assert.deepStrictEqual(s, { num: "৪২", unit: "কিমি/ঘণ্টা", over: false, overText: "", dist: "২.৪ কিমি", time: "১২:০৫" });
});
run("P থেকে পড়া: সীমা ছাড়ালে লেখা আসে", () => {
  const s = H.spHudRead(fake({ over: "1", num: "৭০", dist: "—", time: "—" }));
  assert.ok(s.over && s.overText.includes("ছাড়িয়েছে"));
});
run("P না থাকলে ফাঁকা, ত্রুটি নয়", () => {
  const s = H.spHudRead(null);
  assert.strictEqual(s.num, "০"); assert.strictEqual(s.over, false); assert.strictEqual(s.dist, "");
});
run("নিচের লাইন: — ও ফাঁকা বাদ", () => {
  assert.strictEqual(H.spHudSub({ dist: "২.৪ কিমি", time: "১২:০৫" }), "২.৪ কিমি · ১২:০৫");
  assert.strictEqual(H.spHudSub({ dist: "—", time: "১২:০৫" }), "১২:০৫");
  assert.strictEqual(H.spHudSub({ dist: "—", time: "—" }), "");
  assert.strictEqual(H.spHudSub(null), "");
});
