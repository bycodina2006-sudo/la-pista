// Desxifra la web al navegador de qui té la clau. Al servidor només hi ha fitxers xifrats a f/.
const BASE = new URL(self.registration.scope).pathname, STORE = 'clau:' + BASE;
const TYPE = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', avif: 'image/avif', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', mp4: 'video/mp4' };
const getRaw = async () => { const r = await (await caches.open(STORE)).match(BASE + 'clau'); return r && new Uint8Array(await r.arrayBuffer()); };
async function file(raw, path) {
  const p = new TextEncoder().encode(path), b = new Uint8Array(raw.length + p.length); b.set(raw); b.set(p, raw.length);
  const name = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
  const r = await fetch(BASE + 'f/' + name); if (!r.ok) return null;
  const d = await r.arrayBuffer(), k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12));
}
async function answer(req, path) {
  const raw = await getRaw(); if (!raw) return fetch(req);
  const send = (body, p, status = 200) => new Response(body, { status, headers: { 'Content-Type': TYPE[p.split('.').pop()] || 'application/octet-stream' } });
  const body = await file(raw, path); if (body) return send(body, path);
  if (req.mode !== 'navigate') return new Response('', { status: 404 });
  const lost = path !== 'index.html' && await file(raw, '404.html'); if (lost) return send(lost, '404.html', 404);
  await caches.delete(STORE); return fetch(req); // la clau ja no val: torna a la porta
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  let p = decodeURIComponent(u.pathname.slice(BASE.length)); if (/^(porta\.|sw\.js|f\/)/.test(p)) return;
  if (!p || p.endsWith('/')) p += 'index.html';
  e.respondWith(answer(e.request, p));
});
