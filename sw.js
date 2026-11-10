// আমার কাজ: ইন্টারনেট ছাড়া খোলার জন্য Service Worker
// নতুন সংস্করণ ছাড়লে V-এর সংখ্যা বাড়ান, পুরোনো ক্যাশ নিজে থেকে মুছে যাবে।
const V = "amar-kaj-v14";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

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
    e.respondWith(
      fetch(r)
        .then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put("./index.html", cp)); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // ফন্ট ও অন্য ফাইল: ক্যাশ থেকে দ্রুত দেখিয়ে আড়ালে নতুনটা এনে রাখা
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
