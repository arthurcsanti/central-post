// Guarda o app no aparelho para abrir sem internet. Fotos e peças não passam por aqui: ficam no banco do aparelho.
const V = 'f5cf1e5ced80', NOME = 'centralpost-' + V, A = ["icones.js?v=f5cf1e5ced80", "motor.js?v=f5cf1e5ced80", "desenhos.js?v=f5cf1e5ced80", "modelos.js?v=f5cf1e5ced80", "perfis.js?v=f5cf1e5ced80", "comuns.js?v=f5cf1e5ced80", "dados.js?v=f5cf1e5ced80", "app.js?v=f5cf1e5ced80", "app.css?v=f5cf1e5ced80", "fontes/Inter.woff2?v=f5cf1e5ced80", "fontes/Caveat.woff?v=f5cf1e5ced80", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png"];
async function guardar() {
  const c = await caches.open(NOME), r = await fetch('./?v=' + V, { cache: 'reload' });
  // página de outra versão (o servidor ainda trocando): desiste, e o navegador tenta de novo depois
  if (!r.ok || (await r.clone().text()).indexOf('content="' + V + '"') < 0) throw new Error('versão ainda não chegou');
  await c.addAll(A.map(u => new Request(u, { cache: 'reload' }))); await c.put('./', r);
}
self.addEventListener('install', e => e.waitUntil(guardar()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('centralpost-') && x !== NOME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'trocar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NOME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request)).then(r => r || fetch(e.request)));
});
