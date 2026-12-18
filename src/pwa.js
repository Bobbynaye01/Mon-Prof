// Installation sur l'écran d'accueil et cours disponibles sans Internet.
export const pwa = { prompt: null, onChange: null, get installed() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }, ios: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), actif: false };
export function startPwa() {
  if (window.claude || !('serviceWorker' in navigator) || (location.hostname === 'localhost' && location.port === '5173')) return;
  navigator.serviceWorker.register('sw.js').then(() => { pwa.actif = true; pwa.onChange?.(); }).catch(() => {});
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pwa.prompt = e; pwa.onChange?.(); }); addEventListener('appinstalled', () => { pwa.prompt = null; pwa.onChange?.(); });
}
export async function installer() { const p = pwa.prompt; if (!p) return false; p.prompt(); const { outcome } = await p.userChoice; pwa.prompt = null; pwa.onChange?.(); return outcome === 'accepted'; }
// Garde une liste de fichiers sur l'appareil, en reprenant ce qui manque.
export async function garder(urls, onProgress) {
  const c = await caches.open('medias-1'); const la = new Set((await c.keys()).map((r) => r.url)); const reste = urls.map((u) => new URL(u, location.href).href).filter((u) => !la.has(u)); let fait = urls.length - reste.length; let rate = 0; onProgress(fait, urls.length);
  await navigator.storage?.persist?.().catch(() => {});
  await Promise.all(Array.from({ length: 6 }, async () => { while (reste.length && rate < 5) { const u = reste.pop(); try { const r = await fetch(u, { cache: 'no-store' }); if (r.status !== 200) throw r; await c.put(u, r); fait += 1; onProgress(fait, urls.length); } catch { rate += 1; } } })); return rate === 0;
}
export async function manquants(urls) { try { const c = await caches.open('medias-1'); const la = new Set((await c.keys()).map((r) => r.url)); return urls.filter((u) => !la.has(new URL(u, location.href).href)).length; } catch { return urls.length; } }
