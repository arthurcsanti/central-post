// Guarda o app no aparelho para abrir sem internet. Fotos e peças não passam por aqui: ficam no banco do aparelho e, com o Drive ligado, no Drive.
// O endereço é dividido com outros apps: só mexe nos caches que começam com centralpost- e só responde pela própria pasta.
const V = '40a7546d81e5', NOME = 'centralpost-' + V, IA = 'centralpost-ia-ac1fa6c7', A = ["icones.js?v=40a7546d81e5", "motor.js?v=40a7546d81e5", "desenhos.js?v=40a7546d81e5", "modelos.js?v=40a7546d81e5", "perfis.js?v=40a7546d81e5", "comuns.js?v=40a7546d81e5", "config.js?v=40a7546d81e5", "temas.js?v=40a7546d81e5", "visual.js?v=40a7546d81e5", "dados.js?v=40a7546d81e5", "nuvem.js?v=40a7546d81e5", "app.js?v=40a7546d81e5", "app.css?v=40a7546d81e5", "fontes/Inter.woff2?v=40a7546d81e5", "fontes/Caveat.woff?v=40a7546d81e5", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png", "recorte.js?v=40a7546d81e5&i=ac1fa6c7"];   // montar.py troca pela versão e pela lista de arquivos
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
