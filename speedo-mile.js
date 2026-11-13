/* speedo-mile.js — ৭.১২.৬ প্রতিটি পূর্ণ কিমি/মাইলে ছোট বার্তা
   ঐচ্ছিক ফাইল: না থাকলে speedo-page.js-এর typeof পরীক্ষায় কিছুই ঘটে না।
   ব্যবহার:
     spMileReset(unit, totalM, nowMs)       // ট্রিপ শুরু/নতুন হলে
     spMileFeed(totalM, nowMs, unit, say)   // জিপিএসের প্রতিটি নতুন বিন্দুতে
   unit: "km" বা "mi"; totalM: ট্রিপের মোট দূরত্ব মিটারে; say(text): বার্তা দেখানোর ফাংশন (toast) */
(function (root) {
  "use strict";
  var M = { km: 1000, mi: 1609.344 };
  var st = null;

  function bn(s) {
    return String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯".charAt(d); });
  }
  function clock(sec) {
    sec = Math.round(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return bn(m + ":" + (s < 10 ? "0" + s : s));
  }
  function label(unit) { return unit === "mi" ? "মাইল" : "কিমি"; }

  function reset(unit, d, t) {
    var u = M[unit] || M.km;
    st = {
      unit: M[unit] ? unit : "km",
      prevD: d, prevT: t,          // আগের বিন্দু
      segT: t, segD: d,            // বর্তমান অংশ কোথা থেকে শুরু
      next: Math.floor(d / u) + 1  // পরের সীমা (১, ২, ৩ ...)
    };
  }

  function message(n, unit, secs, full) {
    var L = label(unit);
    var head = bn(n) + " " + L + " পূর্ণ";
    if (!full) return head;
    return head + " · " + clock(secs) + " · পেস " + clock(secs) + "/" + L;
  }

  function feed(d, t, unit, say) {
    if (!isFinite(d) || !isFinite(t)) return;
    // প্রথম ডাক, ইউনিট বদল, বা দূরত্ব কমে যাওয়া (নতুন ট্রিপ) হলে নতুন করে শুরু
    if (!st || st.unit !== unit || d < st.prevD - 1) { reset(unit, d, t); return; }
    var u = M[st.unit];
    while (d >= st.next * u) {
      var b = st.next * u;
      var span = d - st.prevD;
      // সীমা ঠিক কখন পার হয়েছে তা দুই বিন্দুর মাঝে মেপে নেওয়া
      var tc = span > 0 ? st.prevT + ((b - st.prevD) / span) * (t - st.prevT) : t;
      var full = Math.abs(st.segD - (st.next - 1) * u) < 1; // অংশটা পুরো ১ কিমি/মাইল কি না
      if (typeof say === "function") say(message(st.next, st.unit, (tc - st.segT) / 1000, full));
      st.segT = tc; st.segD = b; st.next++;
    }
    st.prevD = d; st.prevT = t;
  }

  root.spMileReset = function (unit, d, t) {
    reset(unit, isFinite(d) ? d : 0, isFinite(t) ? t : Date.now());
  };
  root.spMileFeed = feed;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { spMileReset: root.spMileReset, spMileFeed: feed, _msg: message };
  }
})(typeof window !== "undefined" ? window : globalThis);
