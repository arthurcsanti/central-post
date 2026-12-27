// Central Post no celular - cópia no Google Drive do dono, direto do navegador (Google Identity Services, escopo só drive.file).
// O aparelho continua sendo o principal: sem internet ou sem ligar, tudo funciona igual. "Salvo" só existe depois da resposta do Drive.
// Pasta "Central Post": Marcas e Peças (um .json por item), Fotos e Fontes (o arquivo). O formato está no LEIA-ME.md.
// Cada item enviado tem uma ficha na loja cfg ("n/loja/id"): did = arquivo no Drive, md5 = versão de lá, h = versão daqui na última vez em que os dois lados eram iguais,
// cru = o mesmo, como está gravado no banco: serve para reconhecer o que ninguém mudou quando uma versão nova do app passa a arrumar os campos de outro jeito.
(function () {
  'use strict';
  const P = PO, B = P.banco, N = P.nuvem = {}, ESC = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com/drive/v3/', SOBE = 'https://www.googleapis.com/upload/drive/v3/files';
  const PASTA = 'application/vnd.google-apps.folder', JSONM = 'application/json', LIM = 4 * 1024 * 1024, DIA = 864e5, CHAVE = 'centralpost_acesso', CAMPOS = 'id,name,md5Checksum,size,createdTime,description';
  const PASTAS = { perfis: 'Marcas', pecas: 'Peças', fotos: 'Fotos', fontes: 'Fontes' }, NOMES = { perfis: ['marca', 'marcas'], pecas: ['peça', 'peças'], fotos: ['foto', 'fotos'], fontes: ['letra', 'letras'], tirar: ['item apagado', 'itens apagados'] };
  let M = { id: 'nuvem' }, recs = new Map(), tok = null, venc = 0, cli = null, carregando = null, rodando = null, denovo = false, problema = '', detalhe = '', espera = 0, tC = 0, relogio = 0, falhas = 0, ultima = 0, pend = {}, total = 0, adiado = false;
  let pastas = {}, L = {}, dir = {}, locais = new Set(), numeros = [], estranho = false, cheg = {}, dobradas = [], voltaram = 0, sumiram = 0;
  const agora = () => Date.now(), vale = () => !!tok && agora() < venc, temId = () => typeof CLIENT_ID === 'string' && !!CLIENT_ID, erro = (tipo, t) => { const e = new Error(t || tipo); e.tipo = tipo; return e; };
  function larga() { tok = null; venc = 0; try { localStorage.removeItem(CHAVE); } catch (e) { } }
  function vigia() { clearTimeout(relogio); if (tok) relogio = setTimeout(() => { if (!vale()) larga(); mostra(); }, Math.max(0, venc - agora()) + 50); }

  // ---------- acesso ----------
  const pronto = () => !!(window.google && google.accounts && google.accounts.oauth2);
  function carregar() {
    if (pronto()) return Promise.resolve();
    return carregando || (carregando = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => ok(); s.onerror = () => { carregando = null; s.remove(); no(erro('rede')); }; document.head.appendChild(s); }));
  }
  // tem de ser chamado direto do toque: o iPhone só abre a janela do Google assim
  function conectar(outra) {
    if (!pronto()) { carregar().catch(() => 0); P.aviso(navigator.onLine === false ? 'Sem internet. Tente quando ela voltar.' : 'Preparando a ligação com o Google. Toque de novo.'); return; }
    // include_granted_scopes desligado: o acesso da Post não carrega as permissões dadas a outro app do mesmo endereço
    if (!cli) cli = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: ESC, include_granted_scopes: false, callback: r => chegou(r).catch(falhou), error_callback: e => chegou({ error: e && e.type || 'erro' }).catch(falhou) });
    const q = { prompt: outra ? 'select_account' : '' }; if (M.email && !outra) q.login_hint = M.email; cli.requestAccessToken(q);
  }
  const falhou = e => { console.error(e); P.aviso('Não deu certo. Tente de novo.'); };
  async function chegou(r) {
    if (!r || r.error || !r.access_token) { P.aviso(r && r.error === 'popup_failed_to_open' ? 'O aparelho bloqueou a janela do Google. Libere as janelas e tente de novo.' : 'O Google não liberou o acesso. Tente de novo.'); return; }
    if ((' ' + (r.scope || '') + ' ').indexOf(' ' + ESC + ' ') < 0) { P.aviso('Faltou marcar a permissão do Google Drive. Tente de novo e deixe a caixa marcada.'); return; }
    tok = r.access_token; venc = agora() + (Number(r.expires_in) || 3600) * 1000 - 60000; problema = ''; try { localStorage.setItem(CHAVE, JSON.stringify({ t: tok, v: venc })); } catch (e) { }
    if (!M.ligado) { await poeMeta({ ligado: 1, versao: P.versao }); await contar(); if (!P.E) P.des(); } vigia(); await sincronizar();
  }

  // ---------- fichas ----------
  const ficha = (l, k) => recs.get('n/' + l + '/' + k);
  async function poeMeta(x) { Object.assign(M, x); await B.por('cfg', M); }
  async function poeFicha(l, k, x) { const id = 'n/' + l + '/' + k; let r = recs.get(id); if (!r) recs.set(id, r = { id, loja: l, k }); Object.assign(r, x); await B.por('cfg', r); return r; }
  async function tiraFicha(r) { recs.delete(r.id); await B.tirar('cfg', r.id); }
  // o mesmo item dá sempre o mesmo texto, em qualquer aparelho: arrumado e com os campos em ordem
  function estavel(o) { if (o instanceof Array) return '[' + o.map(x => x === undefined ? 'null' : estavel(x)).join(',') + ']'; if (o && typeof o === 'object') return '{' + Object.keys(o).filter(k => o[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + estavel(o[k])).join(',') + '}'; return JSON.stringify(o); }
  const arruma = (l, o) => { let c = null; try { c = JSON.parse(JSON.stringify(o)); } catch (e) { } return c && c.id ? (l === 'pecas' ? MO.validar(c) : P.arrumarPerfil(c)) : null; }, texto = (l, o) => estavel(arruma(l, o));
  const vezes = Math.imul; function marca(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = vezes(a ^ c, 2654435761); b = vezes(b ^ c, 1597334677); } a = vezes(a ^ (a >>> 16), 2246822507) ^ vezes(b ^ (b >>> 13), 3266489909); b = vezes(b ^ (b >>> 16), 2246822507) ^ vezes(a ^ (a >>> 13), 3266489909); return (b >>> 0).toString(36) + '.' + (a >>> 0).toString(36) + '.' + t.length.toString(36); }
  const cru = o => marca(estavel(JSON.parse(JSON.stringify(o)))), achar = (l, k) => P[l].find(x => x.id === k), refs = (l, o) => P.comOriginal(l === 'pecas' ? MO.fotosDe(o).map(f => f.foto) : [o.logo, o.logoEscura].concat(o.proprios || []));   // da foto sem fundo vai também a original
  const neutraSemUso = (l, k) => l === 'perfis' && P.cfg.neutra === k && !P.pecas.some(x => x.perfil === k);   // a marca vazia do primeiro uso não vai ao Drive

  // ---------- Drive ----------
  async function api(u, o, ms) {
    if (!vale()) { larga(); throw erro('renovar'); }
    o = Object.assign({}, o); o.headers = Object.assign({ Authorization: 'Bearer ' + tok }, o.headers); o.cache = 'no-store'; o.credentials = 'omit'; if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) o.signal = AbortSignal.timeout(ms || 60000);
    let r, c; try { r = await fetch(u, o); } catch (e) { throw erro('rede'); } if (r.ok) return r; if (r.status === 401) { larga(); throw erro('renovar'); }
    c = await r.json().catch(() => ({})); c = c && c.error || {}; const m = ((c.errors || [])[0] || {}).reason || '';
    if (m === 'storageQuotaExceeded') throw erro('cheio'); if (r.status === 404) throw erro('sumiu'); if (r.status === 409) throw erro('existe'); if (r.status === 429 || r.status >= 500 || /rateLimit/i.test(m)) throw erro('depois'); throw erro('recusou');
  }
  async function js(u, o) { try { return await (await api(u, o)).json(); } catch (e) { throw e.tipo ? e : erro('depois'); } }
  const aspas = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'", manda = (u, m, d) => js(u, { method: m, headers: { 'Content-Type': JSONM }, body: JSON.stringify(d) });
  async function listar(q, campos) { let l = [], p = '', r; do { r = await js(API + 'files?q=' + encodeURIComponent(q) + '&orderBy=createdTime&pageSize=1000&fields=' + encodeURIComponent('nextPageToken,files(' + campos + ')') + (p ? '&pageToken=' + encodeURIComponent(p) : '')); l = l.concat(r.files || []); p = r.nextPageToken; } while (p); return l; }
  // achada pela marca interna (vale mesmo se a pessoa mudar o nome) ou pelo nome; a mais antiga vence, para todo aparelho escolher a mesma
  async function pasta(nome, pai, sinal) {
    if (pastas[sinal]) return pastas[sinal]; const q = 'mimeType=' + aspas(PASTA) + ' and trashed=false and (name=' + aspas(nome) + " or appProperties has { key='centralpost' and value=" + aspas(sinal) + ' })' + (pai ? ' and ' + aspas(pai) + ' in parents' : '');
    const escolhe = l => l.find(x => x.appProperties && x.appProperties.centralpost === sinal) || l[0]; let a = escolhe(await listar(q, 'id,appProperties'));
    if (!a) { const d = { name: nome, mimeType: PASTA, appProperties: { centralpost: sinal } }; if (pai) d.parents = [pai]; const n = await manda(API + 'files?fields=id', 'POST', d); a = escolhe(await listar(q, 'id,appProperties')) || n; }
    return (pastas[sinal] = a.id);
  }
  async function numero() { if (!numeros.length) numeros = (await js(API + 'files/generateIds?count=20&fields=ids')).ids || []; if (!numeros.length) throw erro('depois'); return numeros.shift(); }
  const ver = id => js(API + 'files/' + encodeURIComponent(id) + '?fields=' + CAMPOS + ',trashed');
  const lixeira = id => manda(API + 'files/' + encodeURIComponent(id) + '?fields=id', 'PATCH', { trashed: true }).catch(e => { if (e.tipo !== 'sumiu') throw e; });
  async function baixar(f) { const b = await api(API + 'files/' + encodeURIComponent(f.id) + '?alt=media', {}, 300000).then(r => r.arrayBuffer()).catch(e => { throw e.tipo ? e : erro('rede'); }); if (f.size !== undefined && Number(f.size) !== b.byteLength) throw erro('depois'); return b; }
  // só devolve quando o Drive confirmou o mesmo tamanho que saiu daqui
  async function enviar(id, criar, md, buf, mime) {
    const u = SOBE + (criar ? '' : '/' + id) + '?fields=id,size,md5Checksum&uploadType=', m = criar ? 'POST' : 'PATCH', d = JSON.stringify(criar ? Object.assign({ id }, md) : { name: md.name }), n = buf.byteLength; let r;
    if (n > LIM) {
      r = await api(u + 'resumable', { method: m, headers: { 'Content-Type': JSONM + '; charset=UTF-8', 'X-Upload-Content-Type': mime }, body: d }); const onde = r.headers.get('Location'); if (!onde || onde.indexOf('https://www.googleapis.com/') !== 0) throw erro('depois');
      r = await api(onde, { method: 'PUT', headers: { 'Content-Type': mime }, body: buf }, 600000);
    } else { const b = 'post' + Math.random().toString(36).slice(2) + agora().toString(36); r = await api(u + 'multipart', { method: m, headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: new Blob(['--' + b + '\r\nContent-Type: ' + JSONM + '; charset=UTF-8\r\n\r\n' + d + '\r\n--' + b + '\r\nContent-Type: ' + mime + '\r\n\r\n', buf, '\r\n--' + b + '--']) }, 300000); }
    r = await r.json().catch(() => ({})); if (r.id !== id || Number(r.size) !== n || !r.md5Checksum) throw erro('depois'); return r;
  }

  // ---------- ida e volta ----------
  async function conferirConta() {
    const u = (await js(API + 'about?fields=' + encodeURIComponent('user(permissionId,emailAddress)'))).user || {}; if (!u.permissionId) throw erro('depois');
    if (M.conta && M.conta !== u.permissionId) throw erro('conta');
    if (!M.conta || (u.emailAddress && M.email !== u.emailAddress)) await poeMeta({ conta: u.permissionId, email: u.emailAddress || '' });   // o e-mail fica só neste aparelho
  }
  const idDe = (l, n) => ((l === 'fotos' ? /^([\w-]{1,60})\.(?:jpg|png)$/ : /\[([\w-]{1,60})\]\.\w+$/).exec(n) || [])[1];
  async function lista(l) { const m = new Map(); (await listar(aspas(dir[l]) + ' in parents and trashed=false and mimeType!=' + aspas(PASTA), CAMPOS)).forEach(f => { const k = idDe(l, f.name); if (!k) { if (l === 'perfis' || l === 'pecas') estranho = true; return; } if (m.has(k)) m.get(k).push(f); else m.set(k, [f]); }); L[l] = m; }
  // fora da lista não quer dizer apagado: pode ter mudado de pasta ou de nome. Pergunta pelo número antes de acreditar
  async function noDrive(l, k) {
    if (L[l].has(k)) return L[l].get(k); const r = ficha(l, k); if (!r || !r.posto || !r.did || r.sumiu) return [];
    let f = null; try { f = await ver(r.did); } catch (e) { if (e.tipo !== 'sumiu') throw e; } if (!f || f.trashed) return []; L[l].set(k, [f]); return [f];
  }
  async function subirArquivo(l, k, ler) {
    const f = (await noDrive(l, k))[0]; let r = ficha(l, k); if (f) { if (!r || !r.posto || r.did !== f.id || r.sumiu) await poeFicha(l, k, { did: f.id, md5: f.md5Checksum, posto: 1, sumiu: 0 }); return; }
    const a = await ler(); if (!a) return; if (r && r.posto) await poeFicha(l, k, { did: '', posto: 0, sumiu: 0 });
    // o número do arquivo é guardado antes de enviar: se a internet cair no meio, não sobe duas vezes
    if (!r || !r.did) r = await poeFicha(l, k, { did: await numero(), posto: 0 }); let v = null;
    try { v = await enviar(r.did, true, Object.assign({ parents: [dir[l]], mimeType: a.mime }, a.md), a.buf, a.mime); }
    catch (e) { if (e.tipo !== 'existe') throw e; v = await ver(r.did).catch(x => { if (x.tipo !== 'sumiu') throw x; return null; }); if (!v || v.trashed) { await poeFicha(l, k, { did: '' }); throw erro('depois'); } }
    await poeFicha(l, k, { md5: v.md5Checksum, posto: 1 }); L[l].set(k, [Object.assign({ createdTime: new Date().toISOString() }, v)]); if (pend[l]) pend[l]--; mostra();
  }
  const subirFoto = id => subirArquivo('fotos', id, async () => { const r = await B.ler('fotos', id); return r && { buf: r.buf, mime: r.tipo, md: { name: id + (r.tipo === 'image/png' ? '.png' : '.jpg') } }; });
  async function baixarFotos(ids) {
    for (const id of ids) { const f = !locais.has(id) && (await noDrive('fotos', id))[0]; if (!f) continue; const ok = await P.fotoDoDrive(id, await baixar(f), /\.png$/.test(f.name) ? 'image/png' : 'image/jpeg'); if (!ok) { ruim(f); continue; } locais.add(id); await poeFicha('fotos', id, { did: f.id, md5: f.md5Checksum, posto: 1, sumiu: 0 }); }
  }
  function ruim(f) { estranho = true; problema = 'ruim'; detalhe = f.name; }
  async function baixarItem(l, k, f) { let o = null; const b = await baixar(f); try { o = arruma(l, JSON.parse(new TextDecoder().decode(b).replace(/^\uFEFF/, ''))); } catch (e) { } if (!o || o.id !== k) { ruim(f); return null; } return o; }
  const limpa = t => String(t).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').trim().slice(0, 80), extensao = b => { const s = String.fromCharCode.apply(null, new Uint8Array(b.slice(0, 4))); return { wOFF: 'woff', wOF2: 'woff2', OTTO: 'otf' }[s] || 'ttf'; };

  async function subirItem(l, o, f) {
    const k = o.id; for (const id of refs(l, o)) await subirFoto(id);
    do { if (!await P.gravarJa()) throw erro('aparelho'); } while (P.sujo());
    const num = f || (ficha(l, k) || {}).did ? '' : await numero(); if (achar(l, k) !== o) { denovo = true; return; }
    const t = texto(l, o), h = marca(t), cr = cru(o), b = new TextEncoder().encode(t).buffer, md = { name: limpa(o.nome) + ' [' + k + '].json', parents: [dir[l]], mimeType: JSONM }; let v, did;
    if (f) {
      const m = await ver(f.id).catch(e => { if (e.tipo !== 'sumiu') throw e; return { trashed: true }; }); if (m.trashed || m.md5Checksum !== f.md5Checksum) { denovo = true; return; }   // mudou lá enquanto eu preparava: olha tudo de novo
      did = f.id; await poeFicha(l, k, { env: h }); v = await enviar(did, false, md, b, JSONM);
    } else {
      did = num || ficha(l, k).did; await poeFicha(l, k, { did, posto: 0, env: h, sumiu: 0 });
      try { v = await enviar(did, true, md, b, JSONM); } catch (e) { if (e.tipo !== 'existe') throw e; const m = await ver(did).catch(x => { if (x.tipo !== 'sumiu') throw x; return { trashed: true }; }); if (m.trashed) { await poeFicha(l, k, { did: '' }); throw erro('depois'); } v = await enviar(did, false, md, b, JSONM); }
    }
    await poeFicha(l, k, { did, md5: v.md5Checksum, h, cru: cr, posto: 1, env: '' }); L[l].set(k, [Object.assign({ name: md.name }, v)]); if (pend[l]) pend[l]--; mostra();
  }
  // mudou nos dois lados: a daqui continua no lugar e a de lá entra como outra
  async function guardarOutra(l, d) { await baixarFotos(refs(l, d)); const c = MO.copia(d); c.id = P.id(l === 'pecas' ? 'c' : 'p'); c.nome = d.nome.slice(0, 58) + ' (outro aparelho)'; await P.porItem(l, c); dobradas.push(d.nome); await item(l, c.id); }
  async function item(l, k) {
    const o = achar(l, k), fs = (await noDrive(l, k)).slice(), f = fs[0]; let r = ficha(l, k); if (r && r.tirar) return;
    if (!f) {
      if (!o || neutraSemUso(l, k)) return;
      // sumiu do Drive: se mudou aqui depois, volta para lá; se não, espera a pessoa decidir
      if (r && r.posto) { if (r.h === marca(texto(l, o))) { if (!r.sumiu) { await poeFicha(l, k, { sumiu: 1 }); sumiram++; } return; } await poeFicha(l, k, { did: '', md5: '', h: '', posto: 0, sumiu: 0 }); }
      return subirItem(l, o, null);
    }
    if (r && r.sumiu) await poeFicha(l, k, { sumiu: 0 });
    if (o) {
      const neutra = neutraSemUso(l, k), h = marca(texto(l, o)), base = r && r.posto && r.did === f.id ? r : null, la = !base || base.md5 !== f.md5Checksum, aqui = !base || base.h !== h;
      if (!la) { if (aqui) await subirItem(l, o, f); }
      else {
        if (!aqui && P.E === o) { adiado = true; return; }   // aberta no editor: troca quando a pessoa sair
        const d = await baixarItem(l, k, f); if (!d) return; const hd = marca(texto(l, d)), igual = { did: f.id, md5: f.md5Checksum, h: hd, cru: cru(d), posto: 1, env: '' };
        if (hd === h) await poeFicha(l, k, Object.assign(igual, { cru: cru(o) }));
        else if (r && r.env && r.env === hd) { await poeFicha(l, k, igual); await subirItem(l, o, f); }   // a versão de lá é a que saiu daqui antes da queda
        else if (!aqui || neutra) {
          await baixarFotos(refs(l, d)); const a = achar(l, k); if (a !== o || marca(texto(l, a)) !== h) { denovo = true; return; } if (P.E === a) { adiado = true; return; }
          if (neutra) delete P.cfg.neutra; await P.porItem(l, d); await poeFicha(l, k, igual); cheg[l] = (cheg[l] || 0) + 1;
        } else { await guardarOutra(l, d); await poeFicha(l, k, igual); await subirItem(l, o, f); }
      }
    } else {
      const d = await baixarItem(l, k, f); if (!d) return; await baixarFotos(refs(l, d)); r = ficha(l, k); if (achar(l, k) || (r && r.tirar)) { denovo = true; return; }
      await P.porItem(l, d); await poeFicha(l, k, { did: f.id, md5: f.md5Checksum, h: marca(texto(l, d)), cru: cru(d), posto: 1, env: '', sumiu: 0 }); cheg[l] = (cheg[l] || 0) + 1;
    }
    // dois aparelhos criaram o mesmo item ao mesmo tempo: fica um arquivo só, sem perder o conteúdo do outro
    for (const x of fs.slice(1)) { const d = await baixarItem(l, k, x), a = achar(l, k); if (!d || !a) continue; if (texto(l, d) !== texto(l, a)) await guardarOutra(l, d); await lixeira(x.id); }
  }
  async function apagados() {
    for (const r of [...recs.values()].filter(x => x.tirar)) {
      if (achar(r.loja, r.k)) continue; const f = (await noDrive(r.loja, r.k))[0];
      if (f && r.posto && f.md5Checksum !== r.md5) { await tiraFicha(r); voltaram++; continue; }   // outro aparelho mexeu depois: volta em vez de apagar
      const id = f ? f.id : r.did; if (id) await lixeira(id); L[r.loja].delete(r.k); await tiraFicha(r);
    }
  }
  async function letras() {
    const tem = new Set(P.fontes.map(f => f.id));
    for (const [k, fs] of L.fontes) if (!tem.has(k)) { const f = fs[0], n = String(f.description || f.name.replace(/ ?\[[\w-]+\]\.\w+$/, '')).replace(/["'\\;{}<>]/g, '').trim().slice(0, 50); if (!n) continue; await B.por('fontes', { id: k, nome: n, buf: await baixar(f) }); P.fontes.push({ id: k, nome: n }); await poeFicha('fontes', k, { did: f.id, md5: f.md5Checksum, posto: 1 }); cheg.fontes = (cheg.fontes || 0) + 1; }
    for (const x of P.fontes.slice()) { const r = ficha('fontes', x.id), usa = P.perfis.some(p => P.letrasDe(p).includes(x.nome)); if (r && r.posto && !usa && !(await noDrive('fontes', x.id)).length) { if (!r.sumiu) await poeFicha('fontes', x.id, { sumiu: 1 }); continue; }
      await subirArquivo('fontes', x.id, async () => { const a = await B.ler('fontes', x.id); return a && { buf: a.buf, mime: 'application/octet-stream', md: { name: limpa(x.nome) + ' [' + x.id + '].' + extensao(a.buf), description: x.nome } }; }); }
  }
  async function volta() {
    if (!await P.gravarJa()) throw erro('aparelho'); await conferirConta(); estranho = adiado = false; L = {}; const raiz = await pasta('Central Post', '', 'raiz'); for (const l in PASTAS) dir[l] = await pasta(PASTAS[l], raiz, l);
    await Promise.all(Object.keys(PASTAS).map(lista)); locais = new Set(await B.ids('fotos'));
    await apagados(); await letras(); for (const l of ['perfis', 'pecas']) for (const k of new Set(P[l].map(x => x.id).concat([...L[l].keys()]))) await item(l, k);
    // fotos que faltaram de um lado ou do outro
    const usadas = new Set(P.comOriginal(P.G.fotos)); for (const l of ['perfis', 'pecas']) for (const o of P[l].slice()) { const r = ficha(l, o.id), ids = refs(l, o); ids.forEach(i => usadas.add(i)); if ((r && r.sumiu) || neutraSemUso(l, o.id)) continue; await baixarFotos(ids); for (const i of ids) if (locais.has(i)) await subirFoto(i); }
    // foto que nada mais usa há mais de um dia vai para a lixeira. Com algum item sem ler, não mexe: ele pode usar a foto
    if (!estranho && !adiado && !denovo) for (const [k, fs] of L.fotos) if (!usadas.has(k)) for (const f of fs) if (Date.parse(f.createdTime) < agora() - DIA) { await lixeira(f.id); const r = ficha('fotos', k); if (r) await tiraFicha(r); }
  }
  function sincronizar() {
    if (rodando) { denovo = true; return rodando; } if (!M.ligado) return Promise.resolve(); if (!vale() || navigator.onLine === false) return contar().then(mostra);
    clearTimeout(espera); problema = detalhe = ''; cheg = {}; dobradas = []; voltaram = sumiram = 0; pastas = {};
    rodando = (async () => {
      mostra(); let n = 0;
      try { do { denovo = false; problema = detalhe = ''; await volta(); } while (denovo && vale() && M.ligado && ++n < 4); falhas = 0; ultima = agora(); await contar(); if (!soma() && !problema && M.ligado) await poeMeta({ salvoEm: agora() }); }
      catch (e) { problema = e.tipo || (e.name === 'QuotaExceededError' ? 'aparelho' : 'erro'); if (problema === 'erro') console.error(e); if (problema === 'renovar') problema = ''; if (/rede|depois|sumiu|existe/.test(problema)) espera = setTimeout(sincronizar, Math.min(300000, 5000 * Math.pow(2, falhas++))); }
      await contar().catch(() => 0); rodando = null; if (!problema && soma() && vale() && M.ligado) espera = setTimeout(sincronizar, 5000);
      const veio = frase(cheg), a = []; if (veio) a.push('Do Drive: ' + veio + '.'); if (dobradas.length) a.push('Mudou em dois aparelhos, guardei as duas versões: ' + [...new Set(dobradas)].join(', ') + '.'); if (voltaram) a.push('Um item apagado aqui foi mudado em outro aparelho e voltou.'); if (sumiram) a.push('Tem item que não está mais no Drive. Veja em Peças.');
      if (veio || dobradas.length) await P.atualizou(); mostra(); if (a.length) P.aviso(a.join(' '));
    })().catch(e => { console.error(e); rodando = null; mostra(); });
    return rodando;
  }

  // ---------- situação ----------
  const soma = () => Object.values(pend).reduce((a, b) => a + b, 0);
  function frase(c) { const l = ['perfis', 'pecas', 'fotos', 'fontes', 'tirar'].filter(k => c[k]).map(k => P.pl(c[k], NOMES[k][0], NOMES[k][1])); return l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || ''; }
  const sumidas = () => [...recs.values()].filter(r => r.sumiu && (r.loja === 'perfis' || r.loja === 'pecas') && achar(r.loja, r.k));
  async function contar() {
    if (!M.ligado) { pend = {}; return; } const p = {}, ids = new Set(await B.ids('fotos')), us = new Set(); total = 0;
    for (const l of ['perfis', 'pecas']) P[l].forEach(o => { const r = ficha(l, o.id); if (neutraSemUso(l, o.id)) return; total++; if (r && r.sumiu) return; if (!r || !r.posto || r.h !== marca(texto(l, o))) p[l] = (p[l] || 0) + 1; refs(l, o).forEach(i => us.add(i)); });
    const falta = (l, k) => { const r = ficha(l, k); if (!r || !r.posto) p[l] = (p[l] || 0) + 1; }; us.forEach(i => { if (ids.has(i)) falta('fotos', i); }); P.fontes.forEach(f => falta('fontes', f.id)); recs.forEach(r => { if (r.tirar) p.tirar = (p.tirar || 0) + 1; }); pend = p;
  }
  const TEXTOS = { rede: 'A internet falhou no meio. Tento de novo sozinho.', depois: 'O Google Drive não confirmou. Tento de novo sozinho.', sumiu: 'Algo mudou de lugar no Drive. Tento de novo sozinho.', existe: 'O Google Drive não confirmou. Tento de novo sozinho.', cheio: 'O Google Drive está cheio. Libere espaço para continuar.', conta: 'Você entrou com outra conta do Google. Nada foi enviado para ela.', recusou: 'O Google Drive recusou o pedido. Tente renovar o acesso.', aparelho: 'O aparelho está sem espaço para guardar o que veio do Drive.' };
  function estado() {
    const falta = frase(pend), quando = () => { const d = new Date(M.salvoEm), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return 'Salvo no Drive ' + (d.toDateString() === new Date().toDateString() ? '' : 'em ' + d.toLocaleDateString('pt-BR') + ' ') + 'às ' + h; }, f = falta ? 'Falta enviar ' + falta : '', ult = f || (M.salvoEm ? quando() : 'Nada enviado ainda');
    if (!temId() || P.semBanco) return { k: 'sem', t: '' }; if (!M.ligado) return { k: 'desligado', t: 'Tudo está só neste aparelho.' }; if (navigator.onLine === false) return { k: 'offline', t: 'Sem internet. ' + ult + '.' };
    if (rodando) return { k: 'enviando', t: f ? f + '...' : 'Conferindo o Drive...' }; if (problema) return { k: problema === 'conta' ? 'conta' : 'erro', t: (problema === 'ruim' ? 'Não consegui ler "' + detalhe + '" no Drive. Não mexi nele.' : TEXTOS[problema] || 'Não deu certo. Tente de novo.') + (f ? ' ' + f + '.' : '') };
    if (!vale()) return { k: 'renovar', t: ult + '. O Google pede para renovar o acesso.' }; if (f) return { k: 'espera', t: f + '.' }; return { k: 'salvo', t: total || P.fontes.length ? quando() + '.' : 'Drive ligado. Nada para enviar ainda.' };
  }
  const bt = (a, t, c) => '<button type="button" class="bt mini ' + (c || '') + '" data-a="' + a + '">' + t + '</button>', visivel = () => [...document.querySelectorAll('[data-nuv]')];
  function corpo(onde) {
    const e = estado(), s = M.ligado ? sumidas() : [], grave = /renovar|erro|conta/.test(e.k) || s.length, b = []; if (e.k === 'sem' || (onde === 'montar' && !grave)) return '';
    if (/desligado|renovar|conta/.test(e.k) && navigator.onLine !== false) carregar().catch(() => 0);
    if (e.k === 'desligado') b.push(bt('nuvLigar', 'Ligar o Google Drive')); if (e.k === 'renovar' || problema === 'recusou') b.push(bt('nuvLigar', 'Renovar acesso')); if (e.k === 'conta') b.push(bt('nuvOutra', 'Entrar com a de sempre'), bt('nuvConta', 'Usar esta conta', 'sec')); if (e.k === 'erro' && problema !== 'recusou') b.push(bt('nuvAgora', 'Tentar de novo', 'sec')); if (onde === 'marca' && /salvo|espera/.test(e.k)) b.push(bt('nuvAgora', 'Conferir agora', 'sec')); if (onde === 'marca' && M.ligado && e.k !== 'enviando') b.push(bt('nuvDesligar', 'Desligar', 'sec ruim'));
    const nomes = s.slice(0, 3).map(r => '"' + P.esc(achar(r.loja, r.k).nome) + '"').join(', ') + (s.length > 3 ? ' e mais ' + (s.length - 3) : ''), linha = '<p' + (e.k === 'desligado' && onde === 'marca' ? '' : ' role="status"') + '>' + P.esc(e.t) + (e.k === 'desligado' ? (onde === 'marca' ? ' Ligue o seu Google Drive para guardar marcas, peças, fotos e letras na pasta Central Post e receber tudo em outro aparelho.' : '') : '') + '</p>';
    return (s.length ? '<div class="nota"><b>' + (s.length === 1 ? 'Não está mais no Drive: ' : 'Não estão mais no Drive: ') + nomes + '.</b><br>Foi apagado em outro aparelho ou no próprio Drive. Aqui continua guardado.<div class="linha" style="margin-top:8px">' + bt('nuvManter', 'Manter e enviar de novo') + bt('nuvTirar', 'Apagar aqui também', 'sec ruim') + '</div></div>' : '') +
      '<div class="' + (/renovar|erro|conta/.test(e.k) ? 'nota' : 'cx') + ' nuv">' + (onde === 'marca' ? '<h2>Google Drive</h2>' : '') + linha + (onde === 'marca' && M.ligado && M.email ? '<p class="mudo">' + P.esc(M.email) + '</p>' : '') + (b.length ? '<div class="linha" style="margin-top:8px">' + b.join('') + '</div>' : '') + '</div>';
  }
  function mostra() { visivel().forEach(e => { const h = corpo(e.getAttribute('data-nuv')); if (e._h !== h) { e.innerHTML = h; e._h = h; } }); }

  // ---------- para as telas ----------
  Object.assign(N, {
    cartao: onde => '<div data-nuv="' + onde + '">' + corpo(onde) + '</div>', ligado: () => !!M.ligado, estado, sincronizar,
    mudou() { if (!M.ligado) return; clearTimeout(espera); espera = setTimeout(sincronizar, 3000); clearTimeout(tC); tC = setTimeout(() => contar().then(mostra, () => 0), 400); },
    saiu() { if (adiado) { adiado = false; sincronizar(); } },
    // chamar ANTES de apagar do aparelho: se o app fechar no meio, o pedido continua anotado
    async tirou(l, k) { const r = ficha(l, k); if (!r) return; if (r.sumiu) await tiraFicha(r); else { await poeFicha(l, k, { tirar: 1 }); N.mudou(); } },
    // a marca apagada foi importada de novo antes de a cópia do Drive sair
    async voltou(l, k) { const r = ficha(l, k); if (r && r.tirar) await poeFicha(l, k, { tirar: 0 }); },
    async iniciar() {
      if (P.semBanco || !temId()) return; (await B.todos('cfg')).forEach(x => { if (x.id === 'nuvem') M = x; else if (x.id.indexOf('n/') === 0) recs.set(x.id, x); });
      if (recs.size && M.versao !== P.versao) for (const l of ['perfis', 'pecas']) for (const x of await B.todos(l)) { const r = ficha(l, x.id), o = achar(l, x.id); if (r && o && r.cru && r.cru === cru(x)) await poeFicha(l, x.id, { h: marca(texto(l, o)) }); }
      if (M.ligado && M.versao !== P.versao) await poeMeta({ versao: P.versao });
      try { const g = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (g && M.ligado && g.v > agora()) { tok = g.t; venc = g.v; vigia(); } } catch (e) { }
      window.addEventListener('online', () => { sincronizar(); mostra(); }); window.addEventListener('offline', mostra); document.addEventListener('visibilitychange', () => { if (!document.hidden && M.ligado && agora() - ultima > 30000) sincronizar(); });
      if (M.ligado) carregar().catch(() => 0); await contar(); mostra(); await sincronizar();
    }
  });
  N.acoes = {};
  N.acoes.nuvLigar = () => conectar(); N.acoes.nuvOutra = () => conectar(true); N.acoes.nuvAgora = () => sincronizar();
  N.acoes.nuvDesligar = () => P.confirma('Desligar o Google Drive neste aparelho? O que já está lá e aqui continua guardado; só para de enviar e receber.', 'Desligar', async () => { larga(); clearTimeout(espera); problema = ''; await poeMeta({ ligado: 0 }); await contar(); P.des(); });
  N.acoes.nuvConta = () => P.confirma('Passar a usar esta outra conta? Tudo deste aparelho será enviado para o Drive dela. O que está no Drive da conta de antes continua lá.', 'Usar esta conta', async () => { if (rodando) await rodando; for (const r of [...recs.values()]) await tiraFicha(r); await poeMeta({ conta: '', email: '', salvoEm: 0 }); await sincronizar(); });
  N.acoes.nuvManter = async () => { for (const r of sumidas()) await poeFicha(r.loja, r.k, { did: '', md5: '', h: '', posto: 0, sumiu: 0 }); await contar(); mostra(); await sincronizar(); };
  N.acoes.nuvTirar = () => { const l = sumidas(); if (l.length) P.confirma('Apagar deste aparelho ' + l.map(r => '"' + achar(r.loja, r.k).nome + '"').join(', ') + '? Aqui não dá para desfazer.', 'Apagar', async () => { for (const r of l) if (r.sumiu) { await P.tirarItem(r.loja, r.k); await tiraFicha(r); } await P.atualizou(1); }); };
})();
