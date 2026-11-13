/* speedo-elev.js — ৭.১২.৭ উচ্চতা (জিপিএস দিলে) ও মোট ওঠা-নামা
   ঐচ্ছিক ফাইল: না থাকলে speedo-page.js-এর typeof পরীক্ষায় কিছুই ঘটে না।
   ব্যবহার:
     spElevReset()                      // ট্রিপ শুরু/শেষে
     spElevFeed(alt, acc)               // জিপিএসের প্রতিটি নতুন বিন্দুতে
                                        // alt = coords.altitude (মিটার, না থাকলে null), acc = coords.altitudeAccuracy (মিটার, না থাকলে null)
     spElevGet() → {has, cur, up, down} // cur = এখনকার উচ্চতা, up/down = মোট ওঠা/নামা (সবই মিটারে)
     spElevFmt(m, unit)                 // "১২ মি" বা ("mph" হলে) "৪০ ফুট", বাংলা অঙ্কে
   জিপিএসের উচ্চতা কাঁপে, তাই: খারাপ নির্ভুলতার (SE_BAD মিটারের বেশি) বিন্দু বাদ, মসৃণ করা (SE_K), আর
   আগের গোনা উচ্চতা থেকে SE_STEP মিটার না সরলে ওঠা-নামা গোনা হয় না (জমে জমে ভুয়া ওঠা-নামা বাড়ে না)। */
(function (root) {
  "use strict";
  var SE_BAD = 25, SE_K = 0.3, SE_STEP = 3, FT = 3.28084;
  var st = null;

  function fresh() { return { s: null, anchor: null, up: 0, down: 0 }; }
  function bn(s) { return String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯".charAt(d); }); }

  function reset() { st = fresh(); }

  function feed(alt, acc) {
    if (!st) st = fresh();
    if (typeof alt !== "number" || !isFinite(alt)) return get();
    if (typeof acc === "number" && isFinite(acc) && acc > SE_BAD) return get();
    st.s = st.s === null ? alt : st.s + SE_K * (alt - st.s);
    if (st.anchor === null) { st.anchor = st.s; return get(); }
    var diff = st.s - st.anchor;
    if (diff >= SE_STEP) { st.up += diff; st.anchor = st.s; }
    else if (-diff >= SE_STEP) { st.down += -diff; st.anchor = st.s; }
    return get();
  }

  function get() {
    if (!st || st.s === null) return { has: false, cur: 0, up: 0, down: 0 };
    return { has: true, cur: st.s, up: st.up, down: st.down };
  }

  function fmt(m, unit) {
    if (typeof m !== "number" || !isFinite(m)) return "—";
    var ft = unit === "mph" || unit === "mi";
    return bn(Math.round(ft ? m * FT : m)) + (ft ? " ফুট" : " মি");
  }

  root.spElevReset = reset;
  root.spElevFeed = feed;
  root.spElevGet = get;
  root.spElevFmt = fmt;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { spElevReset: reset, spElevFeed: feed, spElevGet: get, spElevFmt: fmt };
  }
})(typeof window !== "undefined" ? window : globalThis);
