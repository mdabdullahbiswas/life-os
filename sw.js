// আমার কাজ: ইন্টারনেট ছাড়া খোলার জন্য Service Worker
// নতুন সংস্করণ ছাড়লে V-এর সংখ্যা বাড়ান, পুরোনো ক্যাশ নিজে থেকে মুছে যাবে।
const V = "amar-kaj-v86";
// অ্যাপ চালানোর সব ফাইল। নতুন ফাইল যোগ করলে এখানে আর index.html-এ দুই জায়গাতেই লিখতে হবে।
const CODE = [
  "./index.html", "./styles.css", "./manifest.webmanifest",
  "./lock.js",
  "./errlog.js",
  "./core.js",
  "./schedule.js",
  "./find-stats.js",
  "./calendar.js",
  "./sectors.js",
  "./task-form.js",
  "./storage.js",
  "./account.js",
  "./pull.js",
  "./hisab.js",
  "./hisab-entry.js",
  "./hisab-search.js",
  "./checklist.js",
  "./health.js",
  "./add-menu.js",
  "./prayer.js",
  "./prayer-set.js",
  "./nafl.js",
  "./tracker.js",
  "./prayer-rm.js",
  "./prayer-push.js",
  "./prayer-art.js",
  "./prayer-extra.js",
  "./daysync.js",
  "./prayer-sync.js",
  "./namaz.js",
  "./zikr.js",
  "./roza.js",
  "./books.js",
  "./bag.js",
  "./speedo-core.js",
  "./speedo-data.js",
  "./speedo-gps.js",
  "./speedo-trip.js",
  "./speedo-modes.js",
  "./speedo-page.js",
  "./speedo-history.js",
  "./speedo-art.js",
  "./speedo-mile.js",
  "./speedo-elev.js",
  "./speedo-hud.js",
  "./speedo-batt.js",
  "./home.js",
  "./khatm.js",
  "./mh-core.js",
  "./mh-vault.js",
  "./mh-meet.js",
  "./mh-items.js",
  "./mh-study.js",
  "./mh-wallet.js",
  "./mh-ibadat.js",
  "./mh-home.js",
  "./mh-lang.js",
  "./app.js"
];
const ASSETS = ["./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./inter-400.woff", "./inter-600.woff"];
const CORE = ["./"].concat(CODE, ASSETS);
const NET_MS = 4000; // নেট ধীর হলে এর বেশি অপেক্ষা না করে ক্যাশের কপি দেখানো

// কোড ও পাতা: আগে ইন্টারনেট (সব ফাইল একই সংস্করণের পাওয়া যায়), নেট না থাকলে বা ৪ সেকেন্ডে না এলে ক্যাশ
function netFirst(r, key) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (res) => { if (!done) { done = true; resolve(res); } };
    const cached = () => caches.match(key || r);
    const timer = setTimeout(() => { cached().then((hit) => { if (hit) finish(hit); }); }, NET_MS);
    fetch(r).then((res) => {
      clearTimeout(timer);
      if (res && res.ok) {
        const cp = res.clone(); caches.open(V).then((c) => c.put(key || r, cp));
        finish(res);
      } else {
        cached().then((hit) => finish(hit || res));
      }
    }).catch(() => { clearTimeout(timer); cached().then((hit) => finish(hit || Response.error())); });
  });
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const ok = u.origin === location.origin || u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com";
  if (!ok) return;

  // পাতা খোলা: আগে ইন্টারনেট, না থাকলে ক্যাশ
  if (r.mode === "navigate") {
    e.respondWith(netFirst(r, "./index.html"));
    return;
  }

  // নিজের কোড (js, css, html, manifest): আগে ইন্টারনেট, না থাকলে ক্যাশ
  if (u.origin === location.origin && /\.(js|css|html|webmanifest)$/.test(u.pathname)) {
    e.respondWith(netFirst(r));
    return;
  }

  // ফন্ট, আইকন ও অন্য ফাইল: ক্যাশ থেকে দ্রুত দেখিয়ে আড়ালে নতুনটা এনে রাখা
  e.respondWith(
    caches.match(r).then((hit) => {
      const net = fetch(r)
        .then((res) => {
          if (res && (res.ok || res.type === "opaque")) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});

// সার্ভার থেকে আসা পুশ (ধাপ ৪৬)। আইফোনে প্রতিটি পুশে নোটিফিকেশন দেখাতেই হয়, তাই সবসময় একটা দেখানো হয়।
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { try { d = { body: e.data.text() }; } catch (__) {} }
  const title = (typeof d.title === "string" && d.title) || "আমার কাজ";
  const body = typeof d.body === "string" ? d.body : "";
  const tag = typeof d.tag === "string" && d.tag ? d.tag : "server-push";
  e.waitUntil(self.registration.showNotification(title, { body, tag, silent: true, requireInteraction: false, icon: "icon-192.png", data: { url: typeof d.url === "string" ? d.url : "./" } }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  let u = self.registration.scope;
  try { const t = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope); if (t.origin === location.origin) u = t.href; } catch (_) {}
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ("focus" in c) return c.focus(); }
    return clients.openWindow(u);
  }));
});
