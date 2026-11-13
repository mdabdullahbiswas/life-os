/* speedo-hud.js — ৭.১২.৮ HUD মোড (ফোন ড্যাশবোর্ডে শুইয়ে রেখে ওয়ার্ডশিল্ডে প্রতিফলন দেখার জন্য উল্টো পর্দা)
   ঐচ্ছিক ফাইল: না থাকলে speedo-page.js-এর typeof পরীক্ষায় কিছুই ঘটে না, পাতা আগের মতোই।
   পুরো পর্দা কালো, তার ওপর শুধু বড় গতি, একক, (গতিসীমা ছাড়ালে লাল) ও এক লাইন দূরত্ব · সময়। ছবিটি আয়নার মতো উল্টানো।
   গতি বসাতে আলাদা কিছু ডাকতে হয় না: পাতার P.num, P.unit, P.over, P.stats ও P.root-এর data-over দেখে নিজে মেলায় (MutationObserver, প্রতি ফ্রেমে একবার)।
   উল্টানোর ধরন (গাড়ি ও ফোন রাখার ভঙ্গিতে আলাদা লাগে), বাটনে ঘুরে ঘুরে বদলায়:
     "h" আয়না বাম-ডান (শুরুর মান), "v" ওপর-নিচ উল্টো, "n" সোজা (পরীক্ষার জন্য)। বাছাই নিজের চাবিতে (amarKajSpeedoHud) মনে থাকে।
   ব্যবহার (বিশুদ্ধ অংশ, DOM ছাড়াই পরীক্ষা চলে):
     spHudFlipClean(x) → "h"|"v"|"n" (অবৈধ হলে "h")
     spHudFlipNext(x)  → পরের ধরন (h → v → n → h)
     spHudTransform(f) → CSS transform লেখা ("scaleX(-1)", "scaleY(-1)", "none")
     spHudRead(P)      → {num, unit, over, overText, dist, time} (P থেকে লেখা তুলে, না থাকলে ফাঁকা)
     spHudSub(snap)    → "২.৪ কিমি · ১২:০৫" (\"—\" ও ফাঁকা বাদ), কিছু না থাকলে ""
   পাতার জন্য:
     spHudBtn(P) → "HUD মোড" বাটন (ctl-এ বসানো ডাকনেওয়ালার কাজ)। চাপলে spHudOpen(P)
     spHudOpen(P) · spHudClose() · spHudOn()
   পর্দা-ছাড়ানো সুরক্ষা: দুর্ঘটনায় বন্ধ না হওয়ার জন্য পর্দায় ট্যাপ করলে কিছু হয় না, শুধু "বের হন" বাটন বা Esc বন্ধ করে। পাতা বদলালে (#speedo ছাড়লে) নিজে বন্ধ হয়।
   চালু থাকতে পর্দা জাগিয়ে রাখার চেষ্টা (navigator.wakeLock, না থাকলে চুপচাপ বাদ)। ত্রুটি ছোড়ে না। */
(function (root) {
  "use strict";
  var LS = "amarKajSpeedoHud", FLIPS = ["h", "v", "n"];
  var TXT = {
    open: "HUD মোড",
    close: "বের হন",
    label: "HUD মোড: ওয়ার্ডশিল্ডে প্রতিফলনের জন্য উল্টো গতি",
    flip: { h: "আয়না: বাম-ডান", v: "আয়না: ওপর-নিচ", n: "সোজা" },
    flipHint: "উল্টানোর ধরন বদলান"
  };
  var CSS =
    ".sp-hud-open{margin:8px 0 0;padding:10px 16px;border:1px solid currentColor;border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer}" +
    ".sp-hud{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}" +
    ".sp-hud[hidden]{display:none}" +
    ".sp-hud-face{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}" +
    ".sp-hud-num{font-size:min(44vw,52vh);line-height:1.05;font-weight:700;letter-spacing:0}" +
    ".sp-hud-unit{font-size:min(8vw,10vh);opacity:.85}" +
    ".sp-hud-over{font-size:min(7vw,9vh);font-weight:700;margin-top:.2em;color:#ff453a}" +
    ".sp-hud-over[hidden],.sp-hud-sub[hidden]{display:none}" +
    ".sp-hud-sub{font-size:min(6vw,8vh);opacity:.75;margin-top:.3em}" +
    ".sp-hud[data-over=\"1\"] .sp-hud-num,.sp-hud[data-over=\"1\"] .sp-hud-unit{color:#ff453a}" +
    ".sp-hud-bar{position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;gap:12px;justify-content:center}" +
    ".sp-hud-bar button{padding:10px 16px;border:1px solid #666;border-radius:12px;background:#111;color:#ddd;font:inherit;font-size:15px;cursor:pointer}";

  var S = { el: null, face: null, num: null, unit: null, over: null, sub: null, flipBtn: null, P: null,
            obs: null, raf: 0, flip: null, opener: null, lock: null, bound: false };

  function err(what, e) { try { if (typeof spErr === "function") spErr(what, e); } catch (_) {} }

  /* ───── বিশুদ্ধ অংশ ───── */
  function flipClean(x) { return FLIPS.indexOf(x) >= 0 ? x : "h"; }
  function flipNext(x) { return FLIPS[(FLIPS.indexOf(flipClean(x)) + 1) % FLIPS.length]; }
  function transform(f) {
    f = flipClean(f);
    return f === "h" ? "scaleX(-1)" : f === "v" ? "scaleY(-1)" : "none";
  }
  function txt(o) { return o && typeof o.textContent === "string" ? o.textContent : ""; }
  function read(P) {
    var over = !!(P && P.root && typeof P.root.getAttribute === "function" && P.root.getAttribute("data-over") === "1");
    var st = P && P.stats ? P.stats : {};
    return {
      num: txt(P && P.num) || "০",
      unit: txt(P && P.unit),
      over: over,
      overText: over ? txt(P.over) : "",
      dist: txt(st.dist && st.dist.val),
      time: txt(st.time && st.time.val)
    };
  }
  function sub(s) {
    var a = [s && s.dist, s && s.time].filter(function (x) { return typeof x === "string" && x.trim() && x.trim() !== "—"; });
    return a.join(" · ");
  }

  /* ───── সংরক্ষণ ───── */
  function flipLoad() {
    try { return flipClean(root.localStorage && root.localStorage.getItem(LS)); } catch (_) { return "h"; }
  }
  function flipSave(f) {
    try { root.localStorage.setItem(LS, f); return true; } catch (_) { return false; }
  }

  /* ───── DOM ───── */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function css() {
    if (document.getElementById("spHudCss")) return;
    var s = document.createElement("style");
    s.id = "spHudCss"; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function paintFlip() {
    if (!S.face) return;
    S.face.style.transform = transform(S.flip);
    S.face.setAttribute("data-flip", S.flip);
    if (S.flipBtn) S.flipBtn.textContent = TXT.flip[S.flip];
  }
  function sync() {
    S.raf = 0;
    if (!S.el || !S.P) return;
    try {
      var s = read(S.P), t = sub(s);
      S.num.textContent = s.num;
      S.unit.textContent = s.unit;
      S.el.setAttribute("data-over", s.over ? "1" : "0");
      S.over.hidden = !s.over; S.over.textContent = s.overText;
      S.sub.hidden = t === ""; S.sub.textContent = t;
    } catch (e) { err("HUD মেলানো", e); }
  }
  function schedule() {
    if (S.raf) return;
    var f = root.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
    S.raf = f(sync) || 1;
  }
  function build() {
    css();
    var e = el("div", "sp-hud");
    e.hidden = true;
    e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", TXT.label);
    e.setAttribute("data-over", "0");
    S.face = el("div", "sp-hud-face");
    S.num = el("b", "sp-hud-num", "০");
    S.unit = el("span", "sp-hud-unit", "");
    S.over = el("div", "sp-hud-over", ""); S.over.hidden = true;
    S.sub = el("div", "sp-hud-sub", ""); S.sub.hidden = true;
    S.face.appendChild(S.num); S.face.appendChild(S.unit); S.face.appendChild(S.over); S.face.appendChild(S.sub);
    e.appendChild(S.face);
    // বাটনের সারি উল্টানো অংশের বাইরে, তাই লেখা সোজা পড়া যায়
    var bar = el("div", "sp-hud-bar");
    S.flipBtn = el("button", null, ""); S.flipBtn.type = "button"; S.flipBtn.setAttribute("aria-label", TXT.flipHint);
    S.flipBtn.addEventListener("click", function () { S.flip = flipNext(S.flip); flipSave(S.flip); paintFlip(); });
    var x = el("button", "sp-hud-x", TXT.close); x.type = "button";
    x.addEventListener("click", close);
    bar.appendChild(S.flipBtn); bar.appendChild(x);
    e.appendChild(bar);
    S.el = e;
    document.body.appendChild(e);
  }

  function wakeGet() {
    try {
      if (!navigator.wakeLock || S.lock) return;
      navigator.wakeLock.request("screen").then(function (l) { if (S.el && !S.el.hidden) S.lock = l; else l.release(); }, function () {});
    } catch (_) {}
  }
  function wakeDrop() {
    try { if (S.lock) { S.lock.release(); S.lock = null; } } catch (_) { S.lock = null; }
  }
  function onKey(ev) { if (ev && ev.key === "Escape" && on()) close(); }
  function onHash() { if (on() && !/^#?speedo/.test(root.location.hash || "")) close(); }
  function onVis() { if (on() && document.visibilityState === "visible") { S.lock = null; wakeGet(); } }

  function on() { return !!(S.el && !S.el.hidden); }

  function open(P) {
    try {
      if (typeof document === "undefined" || !document.body || !P) return false;
      if (!S.el) build();
      S.P = P; S.flip = flipLoad();
      paintFlip(); sync();
      S.el.hidden = false;
      if (typeof MutationObserver === "function" && P.root) {
        if (S.obs) S.obs.disconnect();
        S.obs = new MutationObserver(schedule);
        S.obs.observe(P.root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-over"] });
      }
      if (!S.bound) {
        S.bound = true;
        document.addEventListener("keydown", onKey);
        document.addEventListener("visibilitychange", onVis);
        root.addEventListener("hashchange", onHash);
      }
      S.opener = document.activeElement || null;
      wakeGet();
      var x = S.el.querySelector(".sp-hud-x"); if (x) x.focus();
      return true;
    } catch (e) { err("HUD মোড খোলা", e); return false; }
  }

  function close() {
    try {
      if (S.obs) { S.obs.disconnect(); S.obs = null; }
      if (S.el) S.el.hidden = true;
      wakeDrop();
      S.P = null;
      if (S.opener && typeof S.opener.focus === "function") { try { S.opener.focus(); } catch (_) {} }
      S.opener = null;
      return true;
    } catch (e) { err("HUD মোড বন্ধ", e); return false; }
  }

  function btn(P) {
    try {
      if (typeof document === "undefined") return null;
      css();
      var b = el("button", "sp-hud-open", TXT.open);
      b.type = "button";
      b.addEventListener("click", function () { open(P); });
      return b;
    } catch (e) { err("HUD বাটন", e); return null; }
  }

  root.spHudFlipClean = flipClean;
  root.spHudFlipNext = flipNext;
  root.spHudTransform = transform;
  root.spHudRead = read;
  root.spHudSub = sub;
  root.spHudBtn = btn;
  root.spHudOpen = open;
  root.spHudClose = close;
  root.spHudOn = on;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { spHudFlipClean: flipClean, spHudFlipNext: flipNext, spHudTransform: transform,
                       spHudRead: read, spHudSub: sub };
  }
})(typeof window !== "undefined" ? window : globalThis);
