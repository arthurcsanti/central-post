// Central Post no celular - o que fica guardado no aparelho (IndexedDB). Daqui só sai para o Google Drive da própria pessoa, se ela ligar (nuvem.js).
(function () {
  'use strict';
  const LOJAS = ['cfg', 'perfis', 'pecas', 'fotos', 'fontes'];
  let db = null, mem = null;
  function abrir() {
    if (db) return Promise.resolve(db);
    return new Promise((ok, no) => {
      const r = indexedDB.open('centralpost', 1);
      r.onupgradeneeded = () => LOJAS.forEach(l => { if (!r.result.objectStoreNames.contains(l)) r.result.createObjectStore(l, { keyPath: 'id' }); });
      r.onsuccess = () => { db = r.result; db.onclose = () => { db = null; }; db.onversionchange = () => { db.close(); db = null; }; ok(db); };
      r.onerror = () => no(r.error); r.onblocked = () => no(new Error('ocupado'));
    });
  }
  function uma(loja, modo, f) {
    return abrir().then(d => new Promise((ok, no) => { const t = d.transaction(loja, modo), r = f(t.objectStore(loja)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error || r.error || new Error('falhou')); }));
  }
  // o iPhone às vezes derruba a ligação com o banco quando o app fica no fundo: abre de novo e repete uma vez
  const pedir = (l, m, f) => uma(l, m, f).catch(e => { if (e && e.name === 'QuotaExceededError') throw e; try { if (db) db.close(); } catch (x) { } db = null; return uma(l, m, f); });
  const B = PO.banco = {
    // devolve false quando o aparelho não deixa guardar: segue só na memória
    iniciar: () => abrir().then(() => true, () => { mem = {}; LOJAS.forEach(l => { mem[l] = new Map(); }); return false; }),
    todos: l => mem ? Promise.resolve([...mem[l].values()]) : pedir(l, 'readonly', s => s.getAll()),
    ids: l => mem ? Promise.resolve([...mem[l].keys()]) : pedir(l, 'readonly', s => s.getAllKeys()),
    ler: (l, id) => mem ? Promise.resolve(mem[l].get(id)) : pedir(l, 'readonly', s => s.get(id)),
    por: (l, o) => mem ? Promise.resolve(void mem[l].set(o.id, o.buf ? o : JSON.parse(JSON.stringify(o)))) : pedir(l, 'readwrite', s => s.put(o)),
    tirar: (l, id) => mem ? Promise.resolve(void mem[l].delete(id)) : pedir(l, 'readwrite', s => s.delete(id))
  };
})();
