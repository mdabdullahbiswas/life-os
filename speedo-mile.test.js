// node speedo-mile.test.js
const assert = require("assert");
const { spMileReset, spMileFeed } = require("./speedo-mile.js");

function run(name, fn) { fn(); console.log("ok -", name); }

run("১ কিমি পার হলে একবারই বার্তা, সময় ও পেস সহ", () => {
  const out = [];
  spMileReset("km", 0, 0);
  spMileFeed(500, 150000, "km", m => out.push(m));   // ২:৩০ এ ৫০০ মি
  assert.strictEqual(out.length, 0);
  spMileFeed(1100, 330000, "km", m => out.push(m));  // সীমা ঠিক ৩০০ সেকেন্ডে
  assert.strictEqual(out.length, 1);
  assert.ok(out[0].includes("১ কিমি পূর্ণ") && out[0].includes("৫:০০"));
  spMileFeed(1200, 360000, "km", m => out.push(m));  // একই সীমায় আবার নয়
  assert.strictEqual(out.length, 1);
});

run("একসাথে দুই সীমা পার হলে দুটো বার্তা", () => {
  const out = [];
  spMileReset("km", 0, 0);
  spMileFeed(2100, 600000, "km", m => out.push(m));
  assert.strictEqual(out.length, 2);
});

run("মাইলে ১৬০৯.৩৪৪ মিটারে বার্তা", () => {
  const out = [];
  spMileReset("mi", 0, 0);
  spMileFeed(1600, 500000, "mi", m => out.push(m));
  assert.strictEqual(out.length, 0);
  spMileFeed(1620, 510000, "mi", m => out.push(m));
  assert.strictEqual(out.length, 1);
  assert.ok(out[0].includes("১ মাইল পূর্ণ"));
});

run("মাঝপথ থেকে শুরু করলে প্রথম বার্তায় পেস নেই", () => {
  const out = [];
  spMileReset("km", 400, 0);
  spMileFeed(1050, 200000, "km", m => out.push(m));
  assert.strictEqual(out.length, 1);
  assert.ok(!out[0].includes("পেস"));
});

run("দূরত্ব কমে গেলে (নতুন ট্রিপ) নতুন করে শুরু", () => {
  const out = [];
  spMileReset("km", 0, 0);
  spMileFeed(900, 300000, "km", m => out.push(m));
  spMileFeed(0, 400000, "km", m => out.push(m));
  spMileFeed(1010, 700000, "km", m => out.push(m));
  assert.strictEqual(out.length, 1);
});
