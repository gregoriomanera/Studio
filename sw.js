// Studio in Tasca – funziona anche senza connessione. Cambia VERSION a ogni aggiornamento.
const VERSION = 'sit-2026-12-08-24';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-180.png', './icons/favicon-64.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || new URL(r.url).searchParams.has('check')) return; // il controllo aggiornamenti va sempre in rete
  if (r.mode === 'navigate') { // pagina: prima la rete (sempre aggiornata), poi la copia salvata
    e.respondWith(fetch(r).then(res => { if(res.ok){ const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => (m && !(/\.pdf$/i.test(new URL(r.url).pathname) && /html/.test(m.headers.get('content-type')||''))) ? m : fetch(r).then(res => { if(res.ok){ const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; })));
});
