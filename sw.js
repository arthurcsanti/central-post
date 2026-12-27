// Guarda o app no aparelho para abrir sem internet. Fotos e peças não passam por aqui: ficam no banco do aparelho e, com o Drive ligado, no Drive.
// O endereço é dividido com outros apps: só mexe nos caches que começam com centralpost- e só responde pela própria pasta.
const V = '10d2c7f7549f', NOME = 'centralpost-' + V, IA = 'centralpost-ia-ac1fa6c7', A = ["icones.js?v=10d2c7f7549f", "motor.js?v=10d2c7f7549f", "desenhos.js?v=10d2c7f7549f", "modelos.js?v=10d2c7f7549f", "perfis.js?v=10d2c7f7549f", "comuns.js?v=10d2c7f7549f", "config.js?v=10d2c7f7549f", "temas.js?v=10d2c7f7549f", "visual.js?v=10d2c7f7549f", "dados.js?v=10d2c7f7549f", "nuvem.js?v=10d2c7f7549f", "app.js?v=10d2c7f7549f", "app.css?v=10d2c7f7549f", "fontes/Inter.woff2?v=10d2c7f7549f", "fontes/Caveat.woff?v=10d2c7f7549f", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png", "recorte.js?v=10d2c7f7549f&i=ac1fa6c7"];   // montar.py troca pela versão e pela lista de arquivos
async function guardar() {
  const c = await caches.open(NOME), r = await fetch('./?v=' + V, { cache: 'reload' });
  // página de outra versão (o servidor ainda trocando): desiste, e o navegador tenta de novo depois
  if (!r.ok || (await r.clone().text()).indexOf('content="' + V + '"') < 0) throw new Error('versão ainda não chegou');
  await c.addAll(A.map(u => new Request(u, { cache: 'reload' }))); await c.put('./', r);
}
self.addEventListener('install', e => e.waitUntil(guardar()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('centralpost-') && x !== NOME && x !== IA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'trocar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // a IA de tirar o fundo é grande: só desce no primeiro uso e fica guardada mesmo quando o app muda de versão
  if (e.request.url.startsWith(self.registration.scope + 'ia/')) {
    e.respondWith(caches.open(IA).then(async c => { const g = await c.match(e.request); if (g) return g; const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone()).catch(() => 0)); return r; })); return;
  }
  e.respondWith(caches.open(NOME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request)).then(r => r || fetch(e.request)));
});
