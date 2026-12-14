'use strict';
// La porta: comprova la clau, la desa en aquest navegador i obre la web.
const BASE = new URL('.', document.currentScript.src).pathname, STORE = 'clau:' + BASE;
const form = document.querySelector('form'), input = form.clau, out = document.querySelector('output'), enc = new TextEncoder();
async function open(clau) {
  out.textContent = 'Obrint…';
  if (!('serviceWorker' in navigator) || !crypto.subtle) { out.textContent = 'Aquest navegador no la pot obrir. Prova-ho amb Safari o Chrome. / Ábrela con Safari o Chrome.'; return; }
  try {
    const k = await crypto.subtle.importKey('raw', enc.encode(clau.trim().toLowerCase()), 'PBKDF2', false, ['deriveBits']);
    const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('studio-codina:' + BASE), iterations: 600000 }, k, 256));
    const p = enc.encode('index.html'), b = new Uint8Array(32 + p.length); b.set(raw); b.set(p, 32);
    const name = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
    const r = await fetch(BASE + 'f/' + name);
    if (r.status === 404) { out.textContent = 'Aquesta clau no és correcta. / Esta clave no es correcta.'; input.select(); return; }
    if (!r.ok) throw r.status;
    await (await caches.open(STORE)).put(BASE + 'clau', new Response(raw));
    await navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }); await navigator.serviceWorker.ready;
    history.replaceState(null, '', location.pathname + location.search); location.reload(); // la clau no queda a l'adreça
  } catch { out.textContent = 'No s’ha pogut obrir. Comprova la connexió i torna-ho a provar. / Comprueba la conexión.'; }
}
form.addEventListener('submit', e => { e.preventDefault(); if (input.value.trim()) open(input.value); });
const start = () => { const c = location.hash.match(/^#clau=(.+)/); if (c) { input.value = decodeURIComponent(c[1]); open(input.value); } };
addEventListener('hashchange', start); start();
