// 一度開けば、圏外でもコースマップを開けるようにする
const C = 'ehime-golf-3d-v5';
const CDN = ['https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js'];
const OWN = ['./', 'data.json', 'photo.jpg', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll([...OWN, ...CDN])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ehime-golf-3d') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const own = q.url.startsWith(self.registration.scope);
  if (!own && !CDN.includes(q.url)) return;
  const saved = () => caches.match(q, { ignoreSearch: true });
  if (!own) { e.respondWith(saved().then(r => r || fetch(q))); return; }
  // 電波があれば新しい物を、4秒待っても来なければ保存した物を使う
  const net = fetch(q).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(q, k)); } return r; });
  const late = new Promise(ok => setTimeout(ok, 4000)).then(saved);
  e.respondWith(Promise.race([net, late.then(r => r || net)]).catch(() => saved().then(r => r || Response.error())));
});
