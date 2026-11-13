/* speedo-batt.js — ৭.১২.৯ ব্যাটারি কম হলে বার্তা, আর কম-খরচের মোড
   ঐচ্ছিক ফাইল: না থাকলে speedo-page.js-এর typeof পরীক্ষায় কিছুই ঘটে না, পাতা আগের মতোই।
   ব্যাটারির খবর navigator.getBattery() থেকে। আইফোনের Safari ও কয়েকটি ব্রাউজারে এটি নেই: তখন চুপচাপ কিছুই হয় না (বার্তা আসে না, "অটো" মোডে কম-খরচের মোড নিজে চালু হয় না; "চালু" বেছে নিলে হাতে চালানো যায়)।
   বিশুদ্ধ অংশ (DOM ছাড়াই পরীক্ষা চলে):
     spBattWatch() → {feed(level, charging) → {pct, low, crit, event}, low(), crit(), reset()}
       level = ০..১ (BatteryManager.level), charging = বুলিয়ান। অবৈধ level কিছু বদলায় না।
       চার্জে থাকলে কিছুই "কম" নয়। চার্জে না থাকলে: ≤ SB_LOW (২০%) হলে low, ≤ SB_CRIT (১০%) হলে crit।
       ঝিলমিল ঠেকাতে ফেরা কঠিন: low থেকে ফিরতে SB_LOW + SB_BACK (৫) পার হতে হয় (বা চার্জে দিলে), crit থেকে ফিরতে SB_CRIT + SB_BACK।
       event: "low" (এইমাত্র কম হলো), "crit" (এইমাত্র খুব কম, সোজা ১০%-এর নিচে নামলেও এটিই), "ok" (এইমাত্র কম থেকে ফিরল), নইলে null।
     spBattLiteOf(mode, low) → কম-খরচের মোড চালু কি না: "on" সবসময়, "off" কখনো না, "auto" (শুরুর মান) কেবল low হলে।
     spBattText(pct, crit, lite) → পাতার লাইনের বাংলা লেখা (বাংলা অঙ্কে)।
     spBattModeClean(x) → "auto"|"on"|"off" (অবৈধ হলে "auto")।
   পাতার জন্য (P = spPage()-এর বস্তু, P.batt = বার্তার লাইন, শুরুতে লুকানো):
     spBattStart(P) → ব্যাটারি পড়া শুরু ও পরিবর্তন শুনতে থাকা। সুবিধা না থাকলে false। শুধু সর্বশেষ P-তে বসে।
     spBattPaint(P) → লাইন ও কম-খরচের অবস্থা এখনকার মান থেকে বসায় (spPaintPage ডাকে, তাই পাতা খোলায় spMotionApply-এর পরেও মোড টিকে থাকে)।
     spBattIsLite() → এখন কম-খরচের মোড কি না।
     spBattRouteSkip(shown, now) → পথের রেখা এবার আঁকা বাদ দেব কি না (কম-খরচের মোডে ও কার্ড আগেই দেখা গেলে SB_ROUTE_MS (১০ সেকেন্ড) এর মধ্যে আবার আঁকা নয়; নইলে সময় মনে রেখে false)।
     spBattMode() · spBattSetMode(m) (নিজের চাবিতে amarKajSpeedoBatt, লেখা গেল কি না true/false) · spBattRow(opts) → সেটিংয়ে বসানোর "অটো / চালু / বন্ধ" সারি (opts.onChange(নতুন মোড))।
   কম-খরচের মোডে যা হয়: গতিমিটারের নড়াচড়া ও অ্যানিমেশন বন্ধ (spMotionApply-এর "নড়াচড়া কমানো"-র মতো, কিন্তু সেটিংয়ে কিছু লেখা হয় না), root-এ data-lite="1", পথের রেখা ১০ সেকেন্ডে একবার আঁকা।
   যা বদলায় না: জিপিএসের নির্ভুলতা (enableHighAccuracy)। গতির জন্য এটি জরুরি, তাই ইচ্ছে করেই ছোঁয়া হয়নি। ত্রুটি ছোড়ে না। */
(function (root) {
  "use strict";
  var LS = "amarKajSpeedoBatt", MODES = ["auto", "on", "off"];
  var SB_LOW = 20, SB_CRIT = 10, SB_BACK = 5, SB_ROUTE_MS = 10000, SB_BUZZ = [200, 100, 200];
  var TXT = {
    label: "কম-খরচের মোড",
    group: "কম-খরচের মোড বাছুন",
    modes: { auto: "অটো", on: "চালু", off: "বন্ধ" },
    hint: {
      auto: "ব্যাটারি ২০%-এর নিচে নামলে (চার্জে না থাকলে) নিজে চালু হবে: নড়াচড়া বন্ধ, পথের রেখা কম আঁকা। জিপিএস আগের মতোই নির্ভুল।",
      on: "সবসময় চালু: নড়াচড়া বন্ধ, পথের রেখা কম আঁকা। জিপিএস আগের মতোই নির্ভুল।",
      off: "বন্ধ। ব্যাটারি কম হলে শুধু বার্তা আসবে।"
    },
    fail: "সেটিং ফোনে রাখা গেল না (জায়গা ভরা মনে হচ্ছে), তাই আগের অবস্থাই থাকছে।"
  };
  var S = { P: null, w: null, pct: null, charging: false, lite: false, mgr: null, lastRoute: 0, started: false };

  function err(what, e) { try { if (typeof spErr === "function") spErr(what, e); } catch (_) {} }
  function bn(s) { return String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯".charAt(d); }); }

  /* ───── বিশুদ্ধ অংশ ───── */
  function modeClean(x) { return MODES.indexOf(x) >= 0 ? x : "auto"; }
  function liteOf(mode, low) {
    mode = modeClean(mode);
    return mode === "on" ? true : mode === "off" ? false : !!low;
  }
  function text(pct, crit, lite) {
    var p = bn(Math.round(pct)) + "%";
    if (crit) return "ব্যাটারি " + p + " · প্রায় শেষ, এখনই চার্জে দিন";
    return "ব্যাটারি " + p + " · চার্জ কম" + (lite ? ", কম-খরচের মোডে চলছে" : ", চার্জে দিন");
  }
  function watch() {
    var low = false, crit = false;
    return {
      low: function () { return low; },
      crit: function () { return crit; },
      reset: function () { low = false; crit = false; },
      feed: function (level, charging) {
        var r = { pct: null, low: low, crit: crit, event: null };
        try {
          if (typeof level !== "number" || !isFinite(level) || level < 0 || level > 1) return r;
          var pct = Math.round(level * 100), wasLow = low, wasCrit = crit;
          r.pct = pct;
          if (charging === true) { low = false; crit = false; }
          else {
            if (crit) { if (pct >= SB_CRIT + SB_BACK) crit = false; }
            else if (pct <= SB_CRIT) crit = true;
            if (low) { if (pct >= SB_LOW + SB_BACK) low = false; }
            else if (pct <= SB_LOW) low = true;
            if (crit) low = true;
          }
          if (crit && !wasCrit) r.event = "crit";
          else if (low && !wasLow) r.event = "low";
          else if (!low && wasLow) r.event = "ok";
          r.low = low; r.crit = crit;
        } catch (e) { err("ব্যাটারি পাহারা", e); }
        return r;
      }
    };
  }

  /* ───── সংরক্ষণ ───── */
  function modeGet() {
    try { return modeClean(root.localStorage && root.localStorage.getItem(LS)); } catch (_) { return "auto"; }
  }
  function modeSet(m) {
    m = modeClean(m);
    try { root.localStorage.setItem(LS, m); return root.localStorage.getItem(LS) === m; } catch (_) { return false; }
  }

  /* ───── পাতা ───── */
  function css() {
    if (typeof document === "undefined" || document.getElementById("spBattCss")) return;
    var s = document.createElement("style");
    s.id = "spBattCss";
    s.textContent = ".sp-batt{margin-top:8px;padding:8px 12px;border-radius:10px;font-weight:600;background:rgba(234,88,12,.15);color:#c2410c}" +
      ".sp-batt[hidden]{display:none}.sp-batt[data-crit=\"1\"]{background:rgba(220,38,38,.18);color:#b91c1c}" +
      ".sp-page[data-lite=\"1\"] *{animation:none!important;transition:none!important}";
    (document.head || document.documentElement).appendChild(s);
  }
  function lineSet(P, show) {
    if (!P || !P.batt) return;
    if (!show || S.pct === null) { P.batt.hidden = true; P.batt.textContent = ""; P.batt.removeAttribute("data-crit"); return; }
    P.batt.textContent = text(S.pct, S.w.crit(), S.lite);
    P.batt.setAttribute("data-crit", S.w.crit() ? "1" : "0");
    P.batt.hidden = false;
  }
  function paint(P) {
    try {
      if (!P) return false;
      if (!S.w) S.w = watch();
      var lite = liteOf(modeGet(), S.w.low());
      var was = S.lite;
      S.lite = lite;
      var r = P.root;
      if (r && typeof r.setAttribute === "function") {
        if (lite) {
          r.setAttribute("data-lite", "1"); r.setAttribute("data-calm", "");
          if (typeof sgCalmSet === "function") sgCalmSet(true);
        } else {
          r.removeAttribute("data-lite");
          // সেটিংয়ের "নড়াচড়া কমানো"-র মান ফিরিয়ে দেওয়া (spMotionApply এটাই করে)
          if (was && typeof spMotionApply === "function") spMotionApply(r);
        }
      }
      lineSet(P, S.w.low());
      return lite;
    } catch (e) { err("ব্যাটারি লাইন বসানো", e); return false; }
  }
  function feedPage(P, level, charging) {
    try {
      if (!S.w) S.w = watch();
      var r = S.w.feed(level, charging);
      if (r.pct === null) return false;
      S.pct = r.pct; S.charging = charging === true;
      paint(P);
      if ((r.event === "low" || r.event === "crit") && typeof sgBuzz === "function") sgBuzz(SB_BUZZ);
      return r.low;
    } catch (e) { err("ব্যাটারি জানানো", e); return false; }
  }
  function start(P) {
    try {
      if (typeof navigator === "undefined" || typeof navigator.getBattery !== "function") return false;
      css();
      S.P = P;
      if (!S.w) S.w = watch();
      if (S.started) { paint(P); return true; }
      S.started = true;
      navigator.getBattery().then(function (b) {
        S.mgr = b;
        var go = function () { feedPage(S.P, b.level, b.charging); };
        b.addEventListener("levelchange", go);
        b.addEventListener("chargingchange", go);
        go();
      }, function () { S.started = false; });
      return true;
    } catch (e) { err("ব্যাটারি পড়া শুরু", e); S.started = false; return false; }
  }
  function routeSkip(shown, now) {
    var t = typeof now === "number" && isFinite(now) ? now : Date.now();
    if (S.lite && shown === true && t - S.lastRoute < SB_ROUTE_MS) return true;
    S.lastRoute = t;
    return false;
  }

  function row(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    css();
    var cur = modeGet();
    var r = document.createElement("div"); r.className = "sp-batt-row";
    var l = document.createElement("span"); l.className = "sp-batt-l"; l.textContent = TXT.label; r.appendChild(l);
    var g = document.createElement("div"); g.className = "chips sp-batt-c";
    g.setAttribute("role", "group"); g.setAttribute("aria-label", TXT.group);
    var hint = document.createElement("p"); hint.className = "sp-batt-h";
    var btns = {};
    function say(m) { hint.textContent = m || TXT.hint[cur]; }
    function mark() { MODES.forEach(function (k) { btns[k].setAttribute("aria-pressed", k === cur ? "true" : "false"); }); }
    MODES.forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.className = "sp-batt-b"; b.textContent = TXT.modes[k];
      b.addEventListener("click", function () {
        if (k === cur) return;
        if (!modeSet(k)) { say(TXT.fail); return; }
        cur = k; mark(); say();
        if (S.P) paint(S.P);
        try { if (typeof o.onChange === "function") o.onChange(cur); } catch (e) { err("কম-খরচের সুইচের কলব্যাক", e); }
      });
      btns[k] = b; g.appendChild(b);
    });
    r.appendChild(g); r.appendChild(hint);
    mark(); say();
    return r;
  }

  root.spBattWatch = watch;
  root.spBattLiteOf = liteOf;
  root.spBattText = text;
  root.spBattModeClean = modeClean;
  root.spBattStart = start;
  root.spBattPaint = paint;
  root.spBattIsLite = function () { return S.lite; };
  root.spBattRouteSkip = routeSkip;
  root.spBattMode = modeGet;
  root.spBattSetMode = modeSet;
  root.spBattRow = row;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { spBattWatch: watch, spBattLiteOf: liteOf, spBattText: text, spBattModeClean: modeClean,
                       spBattPaint: paint, spBattIsLite: function () { return S.lite; }, spBattRouteSkip: routeSkip,
                       _feedPage: feedPage };
  }
})(typeof window !== "undefined" ? window : globalThis);
