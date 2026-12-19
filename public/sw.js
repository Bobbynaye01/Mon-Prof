// Hors connexion : l'application s'ouvre sans réseau, et chaque leçon écoutée reste disponible.
const V = '__VERSION__'; const SOCLE = `socle-${V}`; const MEDIAS = 'medias-1';
const BASE = ['./', 'app.js', 'programme.json', 'programme.en.json', 'grandstander.woff2', 'texte-400.woff2', 'texte-700.woff2', 'manifest.webmanifest', 'icones/icone-192.png', ...['leo', 'mila', 'kai', 'ivy', 'ruby', 'rose'].map((a) => `avatars/${a}.jpg`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SOCLE).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('socle-') && x !== SOCLE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.(mp3|glb)$/.test(u.pathname)) { e.respondWith(media(e.request)); return; }
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(SOCLE).then((x) => x.put(cle(e.request), c))); } return r; }).catch(async () => await caches.match(cle(e.request)) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
const cle = (r) => (r.mode === 'navigate' ? new Request('./') : r);
// Sons et avatars : gardés après la première lecture. Safari demande des morceaux (Range).
async function media(req) {
  const c = await caches.open(MEDIAS); let r = await c.match(req.url);
  if (!r) { const n = await fetch(req.url); if (n.status !== 200) return n; r = n.clone(); await c.put(req.url, n).catch(() => {}); }
  const p = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); if (!p) return r;
  const b = await r.arrayBuffer(); const a = +p[1]; const z = p[2] ? Math.min(+p[2], b.byteLength - 1) : b.byteLength - 1;
  if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}
