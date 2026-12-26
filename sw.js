/* Service worker: cangkang aplikasi tampil seketika & tersedia offline. Data API TIDAK pernah di-cache di sini (selalu dari server). */
const V = 'spip-v1.2.2', Q = '?v=1.2.2';
const ASET = ['./', 'index.html', 'manifest.json', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png']
  .concat(['css/style.css', 'js/config.js', 'js/ikon.js', 'js/core.js', 'js/ui.js', 'js/pages-a.js', 'js/pages-b.js', 'js/pages-c.js', 'js/app.js'].map((u) => u + Q));
const simpan = (req, res) => { if (res.ok) { const k = res.clone(); caches.open(V).then((c) => c.put(req, k)); } return res; };
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(ASET.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => {
    const lama = ks.filter((k) => k !== V && k.startsWith('spip-'));
    return Promise.all(lama.map((k) => caches.delete(k))).then(() => self.clients.claim()).then(() => {
      // peningkatan versi (bukan pemasangan pertama): muat ulang jendela terbuka sekali agar langsung memakai versi baru
      if (lama.length) self.clients.matchAll({ type: 'window' }).then((cs) => cs.forEach((c) => c.navigate(c.url).catch(() => { })));
    });
  }));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                                                     // POST ke Apps Script tidak disentuh
  if (u.hostname.endsWith('google.com') || u.hostname === 'script.googleusercontent.com') return;   // API Apps Script: langsung jaringan
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith(caches.open(V).then((c) => c.match(r).then((h) => h || fetch(r).then((n) => { c.put(r, n.clone()); return n; }).catch(() => h)))); return; }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {   // cangkang tampil SEKETIKA dari cache; versi terbaru diambil di latar
    e.respondWith(caches.match('./').then((h) => { const net = fetch(r).then((n) => simpan('./', n)).catch(() => h); return h || net; })); return;
  }
  if (u.pathname.endsWith('/js/config.js')) { e.respondWith(fetch(r).then((n) => simpan(r, n)).catch(() => caches.match(r, { ignoreSearch: true }))); return; }   // alamat server selalu terbaru
  e.respondWith(caches.match(r).then((h) => { const net = fetch(new Request(r, { cache: 'no-cache' })).then((n) => simpan(r, n)).catch(() => h || caches.match(r, { ignoreSearch: true })); return h || net; }));
});
