// Central Post no celular - as telas. O desenho e a montagem são os do computador (motor.js, desenhos.js, modelos.js).
(function () {
  'use strict';
  const P = PO, B = P.banco, esc = P.esc, pl = P.pl, $ = i => document.getElementById(i);
  const IC = { montar: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15.5 9h.01', modelos: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z', pecas: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', marca: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', tema: 'M12 3a9 9 0 1 0 0 18c1.7 0 2.2-1.2 1.6-2.4-.7-1.5.3-3.1 2-3.1H18a3 3 0 0 0 3-3C21 7 17 3 12 3zM7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01' };
  const LETRAS = ['Inter', 'Red Hat Display', 'Annie Use Your Telescope', 'Caveat', 'Arial', 'Georgia', 'Trebuchet MS', 'Verdana', 'Times New Roman', 'Courier New'], MAXFOTOS = 20, MAXTELAS = 18;
  const zero = () => ({ fotos: [], modo: 'continuo', estilo: 'faixa', esq: 'escuro', formato: 'post', titulo: '', apoio: '', textos: '', fim: '', chamada: '' });
  Object.assign(P, { perfis: [], pecas: [], fontes: [], cfg: { id: 'cfg' }, perfil: null, tudo: [], aba: 'montar', E: null, G: zero(), telas: {}, acoes: Object.assign({}, P.nuvem.acoes), muda: {} });
  const icone = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const campo = (r, h) => '<label class="campo"><span>' + esc(r) + '</span>' + h + '</label>';
  const opcoes = (l, at) => l.map(o => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(at) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('');
  const fichas = (l, at, a) => l.map(o => '<button type="button" data-a="' + a + '" data-p="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(at)) + '" class="' + (String(o[0]) === String(at) ? 'on' : '') + '">' + esc(o[1]) + '</button>').join('');
  const bt = (a, t, c, p) => '<button type="button" class="bt ' + (c || '') + '" data-a="' + a + '" data-p="' + esc(p || '') + '">' + esc(t) + '</button>';
  const limpo = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const respira = ms => new Promise(ok => setTimeout(ok, ms || 0));

  // ---------- avisos e janelas ----------
  let tT = 0, sim = null, antes = null;
  P.aviso = (t, bot, fn) => { const e = $('aviso'); e.innerHTML = '<span>' + esc(t) + '</span>' + (bot ? '<button type="button" data-a="avisoSim">' + esc(bot) + '</button>' : ''); e.className = 'aviso on'; P.avisoSim = fn; clearTimeout(tT); tT = bot ? 0 : setTimeout(() => { e.className = 'aviso'; }, 5000); };
  P.acoes.avisoSim = () => { $('aviso').className = 'aviso'; if (P.avisoSim) P.avisoSim(); };
  function abreFolha(tit, corpo, pe) { const e = $('folha'); if (e.className.indexOf('on') < 0) antes = document.activeElement; e.innerHTML = '<div class="caixa" role="dialog" aria-modal="true" aria-label="' + esc(tit) + '"><header><b>' + esc(tit) + '</b><button type="button" data-a="fecha" aria-label="Fechar">&times;</button></header><div class="corpo">' + corpo + '</div>' + (pe ? '<footer>' + pe + '</footer>' : '') + '</div>'; e.className = 'veu on'; document.body.className = 'preso'; }
  function fecha() { const e = $('folha'); if (e.className.indexOf('on') < 0) return false; e.className = 'veu'; e.innerHTML = ''; document.body.className = ''; sim = null; S.vez++; soltaSaida(); try { if (antes) antes.focus(); } catch (x) { } return true; }
  P.acoes.fecha = fecha; P.acoes.sim = () => { const f = sim; fecha(); if (f) return f(); };
  const confirma = P.confirma = (t, bot, fn) => { abreFolha('Confirmar', '<p>' + esc(t) + '</p>', bt('fecha', 'Cancelar', 'sec') + bt('sim', bot)); sim = fn; };

  // ---------- tema: só a tela do app; a arte usa sempre as cores da marca ----------
  const CHAVE_TEMA = 'centralpost_tema', PAPEIS = { bg: 'bg', sf: 'cx', sf2: 'hv', side: 'side', bd: 'bd', bd2: 'bd2', tx: 'tx', tx2: 'mudo', pri: 'ac', priOn: 'acOn', priInk: 'acT', avi: 'aviS', aviInk: 'avi', err: 'err', errS: 'errS', m1: 'm1', m2: 'm2', m3: 'm3' };
  let TM = {}; try { TM = JSON.parse(localStorage.getItem(CHAVE_TEMA) || '{}') || {}; } catch (e) { } TM = Object.assign(Visual.arruma(TM), { escuro: TM.escuro ? 1 : 0 });
  const hoje = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  function pintaTela() {
    const x = Visual.de(TM, !!TM.escuro, hoje()), r = document.documentElement, tc = document.querySelector('meta[name=theme-color]'); r.className = x.classe + (TM.escuro ? ' escuro' : '');
    for (const k in PAPEIS) if (x.k[PAPEIS[k]]) r.style.setProperty('--' + k, x.k[PAPEIS[k]]); else r.style.removeProperty('--' + k); if (tc) tc.setAttribute('content', x.k.side); return x;
  }
  function poeTema(o) { Object.assign(TM, o); TM = Object.assign(Visual.arruma(TM), { escuro: TM.escuro ? 1 : 0 }); let ok = true; try { localStorage.setItem(CHAVE_TEMA, JSON.stringify(TM)); } catch (e) { ok = false; } pintaTela(); folhaTema(); if (!ok) P.aviso('O tema mudou, mas o aparelho não deixou guardar a escolha.'); else if ((o.p || o.c) && TM.d && Visual.data(hoje())) P.aviso('Guardado. Hoje vale o tema da data; o seu volta depois.'); }
  function folhaTema() {
    const d = Visual.data(hoje()), m = TM.escuro ? 'escuro' : 'claro', velho = document.querySelector('#folha .corpo'), y = velho ? velho.scrollTop : 0;
    const op = (a, v, on, c, n) => '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '" data-a="' + a + '" data-p="' + esc(v) + '"><i class="bola" style="background:linear-gradient(135deg,' + c.join(',') + ')"></i><span>' + esc(n) + '</span></button>';
    const l = [['liquid', 'Liquid Glass', TM.c]].concat(Object.keys(TEMAS.lista).map(k => { const x = TEMAS.lista[k][m]; return [k, TEMAS.lista[k].nome, [x.ac, x.cx, x.bg]]; }));
    abreFolha('Tema', '<div class="op">' + fichas([['', 'Claro'], ['1', 'Escuro']], TM.escuro ? '1' : '', 'temaEscuro') + '</div><h3>Temas das datas</h3><div class="op">' + fichas([['1', 'Ligados'], ['', 'Desligados']], TM.d ? '1' : '', 'temaData') + '</div><p class="mudo">' + (!TM.d ? 'Fica sempre o seu tema.' : d ? 'Hoje: ' + esc(d[0]) + '. O seu tema volta quando a data passar.' : 'Hoje não há data: vale o seu tema.') + '</p><h3>Seu tema</h3><div class="temas">' + l.map(x => op('temaUsar', x[0], TM.p === x[0], x[2], x[1])).join('') + '</div>' +
      (TM.p === 'liquid' ? '<h3>Cores do vidro</h3><div class="temas">' + TEMAS.vidros.map(x => op('temaVidro', x.slice(1).join(','), x.slice(1).join() === TM.c.join(), x.slice(1), x[0])).join('') + '</div><div class="c3">' + TM.c.map((x, i) => '<label class="campo"><span>Cor ' + (i + 1) + '</span><input type="color" data-m="temaCor" data-p="' + i + '" value="' + x.toLowerCase() + '"></label>').join('') + '</div>' : '') + '<p class="mudo">Muda só a tela do app, neste aparelho. As artes continuam com as cores da marca.</p>', bt('fecha', 'Pronto'));
    const c = document.querySelector('#folha .corpo'); if (c) c.scrollTop = y;
  }
  P.acoes.tema = () => folhaTema(); P.acoes.temaEscuro = v => poeTema({ escuro: v ? 1 : 0 }); P.acoes.temaData = v => poeTema({ d: v ? 1 : 0 }); P.acoes.temaUsar = v => poeTema({ p: v }); P.acoes.temaVidro = v => poeTema({ c: v.split(',') });
  P.muda.temaCor = (v, i) => { if (!Visual.cor(v)) return; const c = TM.c.slice(); c[+i] = v.toUpperCase(); poeTema({ c }); };
  pintaTela(); document.addEventListener('visibilitychange', () => { if (!document.hidden) pintaTela(); });   // a data pode ter virado

  // ---------- gravar ----------
  const sujos = new Map(); let tG = 0, tentou = 0, vezG = Promise.resolve(true);
  function guardar(loja, o) { sujos.set(loja + '/' + o.id, [loja, o]); clearTimeout(tG); tG = setTimeout(gravarJa, 600); if (loja !== 'cfg') P.nuvem.mudou(); }
  const gravarJa = P.gravarJa = () => vezG = vezG.then(gravarTudo); P.sujo = () => sujos.size > 0;   // uma gravação por vez: quem espera sabe que está no banco
  async function gravarTudo() {
    clearTimeout(tG); const l = [...sujos]; sujos.clear(); let ruim = null;
    for (const [k, x] of l) try { await B.por(x[0], MO.copia(x[1])); } catch (e) { ruim = e; if (!sujos.has(k)) sujos.set(k, x); }
    if (!ruim) { tentou = 0; return true; }
    P.aviso(ruim.name === 'QuotaExceededError' ? 'O aparelho está sem espaço. Apague peças ou fotos para continuar guardando.' : 'Não consegui guardar agora. Vou tentar de novo.'); if (++tentou < 20) tG = setTimeout(gravarJa, 5000); return false;
  }
  const guardaCfg = () => { P.cfg.montagem = P.G; if (P.perfil) P.cfg.perfil = P.perfil.id; guardar('cfg', P.cfg); };

  // ---------- fotos ----------
  const cache = new Map(), indo = new Map(), minis = new Map();
  const imagem = url => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
  const paraBlob = (c, tipo, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('sem memória para a imagem')), tipo, q));
  const solta = c => { c.width = c.height = 0; };   // devolve a memória do desenho na hora: no iPhone ela é pouca
  const emUso = () => new Set([].concat(P.G.fotos, P.E ? MO.fotosDe(P.E).map(f => f.foto) : [], P.perfil ? [P.perfil.logo, P.perfil.logoEscura] : []));
  function foto(id) {
    if (cache.has(id)) return Promise.resolve(cache.get(id).im); if (indo.has(id)) return indo.get(id);
    const p = B.ler('fotos', id).then(async r => { if (!r) return null; minis.set(id, r.mini); const url = URL.createObjectURL(new Blob([r.buf], { type: r.tipo })), im = await imagem(url); if (!im) { URL.revokeObjectURL(url); return null; } cache.set(id, { im, url }); return im; }).catch(() => null).then(im => { indo.delete(id); return im; });
    indo.set(id, p); return p;
  }
  async function recursos(pc) {
    const R = { fotos: {}, logo: null, logoEscura: null }, pf = P.perfil, ids = [...new Set(MO.fotosDe(pc).map(f => f.foto).filter(Boolean))];
    await Promise.all(ids.map(async id => { R.fotos[id] = await foto(id); })); if (pf.logo) R.logo = await foto(pf.logo); if (pf.logoEscura) R.logoEscura = await foto(pf.logoEscura);
    if (cache.size > 24) { const u = emUso(); for (const [id, x] of cache) if (cache.size > 24 && !u.has(id) && !(id in R.fotos)) { URL.revokeObjectURL(x.url); cache.delete(id); } }
    return R;
  }
  async function verMinis(ids) { await Promise.all(ids.filter(i => i && !minis.has(i)).map(async i => { const r = await B.ler('fotos', i).catch(() => null); if (r) minis.set(i, r.mini); })); }
  const imgMini = (id, alt) => id && minis.has(id) ? '<img src="' + esc(minis.get(id)) + '" alt="' + esc(alt) + '">' : '<span class="vaz"></span>';
  function encolhe(im, tam) { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, s = Math.min(1, tam / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
  // reduz a foto e guarda uma cópia no aparelho; imagem com fundo transparente continua PNG
  async function guardarFoto(arq, tam) {
    const url = URL.createObjectURL(arq); let c = null, m = null;
    try {
      const im = await imagem(url); if (!im || !(im.naturalWidth || im.width)) return null;
      c = encolhe(im, tam || 1920); m = encolhe(im, 220); let alfa = false;
      if (!/jpe?g/i.test(arq.type)) { const d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { alfa = true; break; } }
      const tipo = alfa ? 'image/png' : 'image/jpeg', b = await paraBlob(c, tipo, 0.92), id = P.id('f'), mini = m.toDataURL(tipo, 0.8); await B.por('fotos', { id, tipo, buf: await b.arrayBuffer(), mini }); minis.set(id, mini); return id;
    } finally { URL.revokeObjectURL(url); if (c) solta(c); if (m) solta(m); }
  }
  // foto que veio do Drive: já vem no tamanho certo, só falta a miniatura
  P.fotoDoDrive = async (id, buf, tipo) => {
    const url = URL.createObjectURL(new Blob([buf], { type: tipo })); let m = null;
    try { const im = await imagem(url); if (!im || !(im.naturalWidth || im.width)) return false; m = encolhe(im, 220); const mini = m.toDataURL(tipo, 0.8); await B.por('fotos', { id, tipo, buf, mini }); minis.set(id, mini); return true; } finally { URL.revokeObjectURL(url); if (m) solta(m); }
  };
  // ---------- tirar o fundo: a foto recortada é outra foto, com o nome da primeira e -r no fim; a original fica guardada para voltar ----------
  const RECORTE = '-r', LADO = 320, recortada = id => id.endsWith(RECORTE), original = id => recortada(id) ? id.slice(0, -RECORTE.length) : id;
  P.comOriginal = ids => [...new Set([].concat(...ids.filter(Boolean).map(i => recortada(i) ? [i, original(i)] : [i])))];
  let obreiro = null, nR = 0, tIA = 0; const semIA = () => { if (obreiro) obreiro.terminate(); obreiro = null; };
  const pedeMascara = px => new Promise((ok, no) => {
    clearTimeout(tIA); if (!obreiro) obreiro = new Worker('recorte.js?v=' + P.versao + '&i=' + P.ia); const n = ++nR, fim = (f, x) => { clearTimeout(t); f(x); }, t = setTimeout(() => { semIA(); no(new Error('demorou')); }, 240000);
    obreiro.onmessage = e => { if (e.data.n !== n) return; if (e.data.erro) { semIA(); fim(no, new Error(e.data.erro)); } else fim(ok, e.data); }; obreiro.onerror = e => { if (e && e.preventDefault) e.preventDefault(); semIA(); fim(no, new Error('não abriu')); }; obreiro.postMessage({ n, px });
  });
  async function recortar(id) {
    const novo = id + RECORTE; if (await B.ler('fotos', novo)) { await verMinis([novo]); return novo; }
    const im = await foto(id); if (!im) return ''; const telas = [], tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; telas.push(c); return c; };
    try {
      const p = tela(LADO, LADO), cp = p.getContext('2d'); cp.imageSmoothingQuality = 'high'; cp.drawImage(im, 0, 0, LADO, LADO);
      const r = await pedeMascara(cp.getImageData(0, 0, LADO, LADO).data); if (r.parte < 0.01 || r.parte > 0.985) return 'nada';
      const d = cp.createImageData(LADO, LADO); for (let i = 0; i < r.m.length; i++) d.data[i * 4 + 3] = r.m[i]; cp.putImageData(d, 0, 0);
      const c = encolhe(im, 1600); telas.push(c); const cx = c.getContext('2d'); cx.globalCompositeOperation = 'destination-in'; cx.imageSmoothingQuality = 'high'; cx.drawImage(p, 0, 0, c.width, c.height);
      const m = encolhe(c, 220); telas.push(m); const b = await paraBlob(c, 'image/png'), mini = m.toDataURL('image/png'); await B.por('fotos', { id: novo, tipo: 'image/png', buf: await b.arrayBuffer(), mini }); minis.set(novo, mini); return novo;
    } finally { telas.forEach(solta); }
  }
  // poe(novo) só roda se deu certo; no primeiro uso avisa do tamanho do que vai baixar
  function semFundo(id, poe) {
    if (ocupado) { P.aviso('Espere terminar a foto de antes.'); return; }
    const vai = async () => {
      if (ocupado) return; ocupado = true; const diz = () => P.aviso(P.cfg.ia === P.ia ? 'Tirando o fundo...' : 'Baixando a IA e tirando o fundo. Só demora na primeira vez.'), t = setInterval(diz, 2500); diz(); let r = '', falha = null;
      try { r = await recortar(id); } catch (e) { falha = e; } finally { clearInterval(t); ocupado = false; tIA = setTimeout(semIA, 60000); }
      if (r) { if (P.cfg.ia !== P.ia) { P.cfg.ia = P.ia; guardaCfg(); } if (r === 'nada') P.aviso('Não achei o assunto desta foto. Ela ficou como estava.'); else { poe(r); P.aviso('Fundo tirado. Para desfazer, toque em Voltar o fundo.'); } return; }
      P.aviso(falha && falha.name === 'QuotaExceededError' ? 'O aparelho está sem espaço para guardar o recorte.' : navigator.onLine === false && P.cfg.ia !== P.ia ? 'Sem internet. Na primeira vez a IA precisa ser baixada.' : 'Não consegui tirar o fundo. A foto ficou como estava.');
    };
    if (P.cfg.ia === P.ia) vai(); else confirma('Na primeira vez o app baixa a IA, cerca de 20 MB. Prefira o Wi-Fi. Depois funciona sem internet, e a foto não sai do aparelho.', 'Baixar e tirar', vai);
  }
  async function comFundo(id, poe) { const o = original(id); if (await B.ler('fotos', o).catch(() => null)) { await verMinis([o]); poe(o); } else P.aviso('A foto original não está mais neste aparelho.'); }
  const btFundo = (a, id, i, r) => '<button type="button" class="' + r + '" data-a="' + a + '" data-p="' + i + '">' + (recortada(id) ? 'Voltar o fundo' : 'Tirar o fundo') + '</button>';
  let ocupado = false;
  async function receber(arqs, tam) {
    const ids = [], ruins = []; let cheio = false; ocupado = true;
    try { for (let i = 0; i < arqs.length; i++) { if (arqs.length > 1) P.aviso('Preparando a foto ' + (i + 1) + ' de ' + arqs.length + '.'); try { const id = await guardarFoto(arqs[i], tam); if (id) ids.push(id); else ruins.push(arqs[i].name); } catch (e) { if (e && e.name === 'QuotaExceededError') { cheio = true; break; } ruins.push(arqs[i].name); } await respira(); } } finally { ocupado = false; }
    if (cheio) P.aviso('O aparelho está sem espaço para mais fotos.'); else if (ruins.length) P.aviso('Não abri: ' + ruins.join(', ') + '.'); else if (arqs.length > 1) P.aviso(pl(ids.length, 'foto pronta.', 'fotos prontas.'));
    if (ids.length && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => 0); return ids;
  }
  function escolher(aceita, varios, cb) { if (ocupado) { P.aviso('Espere terminar as fotos de antes.'); return; } const e = $('arq'); e.accept = aceita; e.multiple = !!varios; e.value = ''; e.onchange = () => { const l = [...e.files]; if (l.length) Promise.resolve(cb(l)).catch(falhou); }; e.click(); }
  function falhou(e) { console.error(e); P.aviso('Não deu certo. Tente de novo.'); }

  // ---------- prévia grande, que desliza para o lado ----------
  const V = { vez: 0, cvs: [], falta: new Set(), t: 0 };
  function pinta(i) { const c = V.cvs[i]; if (!c || !V.pc) return; V.falta.delete(i); const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); MO.pagina(g, V.pc, P.perfil, i, c.width / V.pc.w, V.R); }
  function pintaVistas() { const el = $('previa'); if (!el || !V.cvs.length) return; const a = el.scrollLeft - 60, b = a + el.clientWidth + 120; [...V.falta].forEach(i => { const d = V.cvs[i] && V.cvs[i].parentNode; if (d && d.offsetLeft < b && d.offsetLeft + d.offsetWidth > a) pinta(i); }); }
  async function previa(pc) {
    const vez = ++V.vez, R = await recursos(pc), el = $('previa'); if (vez !== V.vez || !el) return;
    const chave = [pc.w, pc.h, pc.n, pc.continuo, el.clientHeight].join(), alt = Math.max(80, el.clientHeight - 24), r = Math.min(2, window.devicePixelRatio || 1); V.pc = pc; V.R = R;
    if (V.chave !== chave || V.el !== el) {
      V.cvs.forEach(solta); V.cvs = []; V.chave = chave; V.el = el; el.innerHTML = ''; el.className = pc.continuo ? 'cola' : '';
      for (let i = 0; i < pc.n; i++) { const d = document.createElement('div'), c = document.createElement('canvas'); c.width = Math.round(alt * r * pc.w / pc.h); c.height = Math.round(alt * r); c.style.width = Math.round(alt * pc.w / pc.h) + 'px'; c.style.height = Math.round(alt) + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Tela ' + (i + 1) + ' de ' + pc.n); if (pc.vazado) d.className = 'xad'; d.setAttribute('data-a', 'vaiCampo'); d.setAttribute('data-p', i); d.appendChild(c); el.appendChild(d); V.cvs.push(c); }
      el.onscroll = pintaVistas;
    }
    V.falta = new Set(V.cvs.map((c, i) => i)); pintaVistas(); clearTimeout(V.t); V.t = setTimeout(function resto() { const i = [...V.falta][0]; if (i === undefined) return; pinta(i); V.t = setTimeout(resto, 0); }, 180);
  }
  function largaPrevia() { V.vez++; clearTimeout(V.t); V.cvs.forEach(solta); V.cvs = []; V.chave = ''; V.pc = V.R = V.el = null; }

  // ---------- miniaturas: só existe o desenho das que estão perto da tela ----------
  let obs = null, fila = [], rodando = false;
  function miniaturas(acha) {
    soltaMinis(); obs = new IntersectionObserver(l => l.forEach(x => { const e = x.target; e.perto = x.isIntersecting; if (e.perto) { if (!e.firstChild && !fila.some(f => f.e === e)) { fila.push({ e, acha }); roda(); } } else { fila = fila.filter(f => f.e !== e); if (e.firstChild) { solta(e.firstChild); e.innerHTML = ''; } } }), { rootMargin: '350px' });
    document.querySelectorAll('[data-mini]').forEach(e => obs.observe(e));
  }
  function soltaMinis() { if (obs) obs.disconnect(); obs = null; fila = []; document.querySelectorAll('[data-mini] canvas').forEach(solta); }
  async function roda() {
    if (rodando) return; rodando = true;
    try { while (fila.length) { const { e, acha } = fila.shift(), pc = acha(e.getAttribute('data-mini')); if (pc) try { const R = await recursos(pc); if (e.isConnected && e.perto && !e.firstChild) e.appendChild(MO.canvas(pc, P.perfil, 0, 340 / pc.w, R)); } catch (x) { console.error(x); } await respira(); } } finally { rodando = false; }
  }

  // ---------- telas ----------
  P.ir = t => { P.aba = t; P.E = null; fecha(); des(1); P.nuvem.saiu(); };
  P.acoes.ir = P.ir;
  function des(topo) {
    const y = window.scrollY, t = P.telas[P.E ? 'editor' : P.aba]; soltaMinis(); largaPrevia();
    $('topo').innerHTML = P.E ? '<button type="button" class="bt sec mini" data-a="voltar">Voltar</button><input type="text" data-i="edNome" value="' + esc(P.E.nome) + '" aria-label="Nome da peça" maxlength="80">' : '<h1>' + esc(t.nome) + '</h1>' + (P.perfis.length > 1 ? '<select data-m="marca" aria-label="Marca em uso">' + opcoes(P.perfis.map(x => [x.id, x.nome]), P.perfil.id) + '</select>' : '<span class="mudo">' + esc(P.perfil.nome) + '</span>') + '<button type="button" class="ic" data-a="tema" aria-label="Tema">' + icone(IC.tema) + '</button>';
    $('abas').className = P.E ? 'acao' : ''; $('abas').innerHTML = P.E ? bt('edSalvar', 'Salvar ou compartilhar') : ['montar', 'modelos', 'pecas', 'marca'].map(k => '<button type="button" data-a="ir" data-p="' + k + '" class="' + (P.aba === k ? 'on' : '') + '"' + (P.aba === k ? ' aria-current="page"' : '') + '>' + icone(IC[k]) + esc(P.telas[k].aba) + '</button>').join('');
    $('tela').innerHTML = t.fn(); window.scrollTo(0, topo ? 0 : y); if (t.depois) t.depois();
  }
  P.des = des;

  // ---------- montar com fotos ----------
  let tV = 0;
  const estilos = () => CAT.ESTILOS[P.G.modo === 'continuo' ? 'continuo' : 'normal'];
  function montada() { const g = P.G, pc = CAT.montar({ fotos: g.fotos, unico: g.modo === 'unico', continuo: g.modo === 'continuo', estilo: g.estilo, esq: g.esq, formato: g.formato, titulo: g.titulo, apoio: g.apoio, textos: g.textos.split('\n'), fim: g.fim, chamada: g.chamada }, P.perfil); pc.nome = nome(pc.nome); return pc; }
  function sobras(pc) { const g = P.G, u = new Set(MO.fotosDe(pc).map(f => f.foto)), f = g.fotos.filter(i => !u.has(i)).length, t = g.modo === 'unico' ? 0 : Math.max(0, g.textos.split('\n').filter(x => x.trim()).length - MAXTELAS), o = []; if (f && g.modo !== 'unico') o.push(pl(f, 'foto fica de fora', 'fotos ficam de fora') + ': o limite é de 20 telas'); if (t) o.push(pl(t, 'linha de texto fica de fora', 'linhas de texto ficam de fora') + ': o limite é de ' + MAXTELAS + ' telas no meio'); return o; }
  function ver() { clearTimeout(tV); tV = setTimeout(() => { if (P.aba !== 'montar' || P.E) return; const pc = montada(), s = sobras(pc), n = $('mt_n'); if (n) n.innerHTML = s.length ? '<div class="nota">' + s.map(esc).join('<br>') + '</div>' : ''; previa(pc).catch(falhou); }, 150); }
  P.telas.montar = {
    nome: 'Montar com fotos', aba: 'Montar', fn() {
      const g = P.G, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone, passo = (n, t, h) => '<section class="cx"><h2>' + n + '. ' + t + '</h2>' + h + '</section>', tx = (k, r, d) => campo(r, '<input type="text" data-i="mt" data-p="' + k + '" value="' + esc(g[k]) + '" placeholder="' + esc(d || '') + '">');
      return '<div id="previa"></div>' + P.nuvem.cartao('montar') + (P.semBanco ? '<div class="nota">Não consegui abrir o que está guardado neste aparelho. Feche e abra o app de novo. O que você fizer agora não fica guardado.</div>' : '') +
        (ios && !P.cfg.dica ? '<div class="nota">Para usar como app: toque em Compartilhar e em Adicionar à Tela de Início. Depois abra sempre pelo ícone, porque as peças ficam guardadas nele.<br>' + bt('dica', 'Entendi', 'sec mini') + '</div>' : '') +
        (P.cfg.neutra === P.perfil.id ? '<div class="nota">Falta a sua marca: nome, cores e letras.<div class="linha" style="margin-top:8px">' + bt('importar', 'Importar arquivo da marca', 'mini') + bt('ir', 'Preencher', 'sec mini', 'marca') + '</div></div>' : '') + '<div id="mt_n"></div>' +
        passo(1, 'Fotos', '<button type="button" class="solta" data-a="mtFotos">Escolher as fotos</button><div class="miu">' + g.fotos.map((id, i) => '<figure>' + imgMini(id, 'Foto ' + (i + 1)) + '<div><button type="button" data-a="fotoAntes" data-p="' + i + '" aria-label="Foto ' + (i + 1) + ': mais para o começo"' + (i ? '' : ' disabled') + '>&#8249;</button><button type="button" data-a="fotoTira" data-p="' + i + '" aria-label="Tirar a foto ' + (i + 1) + '">&times;</button><button type="button" data-a="fotoDepois" data-p="' + i + '" aria-label="Foto ' + (i + 1) + ': mais para o fim"' + (i < g.fotos.length - 1 ? '' : ' disabled') + '>&#8250;</button></div>' + btFundo('mtFundo', id, i, 'fundo') + '</figure>').join('') + '</div>') +
        passo(2, 'Tipo', '<div class="op">' + fichas([['continuo', 'Carrossel contínuo'], ['normal', 'Carrossel normal'], ['unico', 'Uma imagem só']], g.modo, 'mtModo') + '</div><p class="mudo" style="margin-top:8px">' + ({ continuo: 'As fotos atravessam de uma tela para a outra.', normal: 'Cada foto numa tela, com uma tela de fim.', unico: 'Usa a primeira foto.' })[g.modo] + '</p>') +
        passo(3, 'Estilo', '<div class="op" style="margin-bottom:14px">' + fichas(estilos(), g.estilo, 'mtEstilo') + '</div><div class="c2">' + campo('Cores', '<select data-m="mt" data-p="esq">' + opcoes(Object.entries(MO.ESQ), g.esq) + '</select>') + campo('Formato', '<select data-m="mt" data-p="formato">' + opcoes(Object.keys(CAT.FORMATOS).map(k => [k, CAT.FORMATOS[k][0]]), g.formato) + '</select>') + '</div>') +
        passo(4, 'Textos', tx('titulo', 'Título (*palavra* sai na cor de destaque)') + tx('apoio', 'Apoio', g.modo === 'unico' ? '' : 'Arraste para o lado') + (g.modo === 'unico' ? '' : campo('Uma tela por linha: Título | texto', '<textarea rows="5" data-i="mt" data-p="textos" placeholder="De manhã | O fogo começa cedo&#10;No almoço | A mesa enche">' + esc(g.textos) + '</textarea>') + tx('fim', 'Título do fim', 'Vem com a gente') + tx('chamada', 'Apoio do fim', P.perfil.arroba))) +
        bt('mtSalvar', 'Salvar ou compartilhar', 'toda') + '<div class="c2" style="margin-top:10px">' + bt('mtAbrir', 'Guardar e ajustar', 'sec mini') + bt('mtLimpar', 'Começar de novo', 'sec mini') + '</div>';
    }, depois() { ver(); const f = P.G.fotos.filter(i => !minis.has(i)); if (f.length) verMinis(f).then(() => { if (P.aba === 'montar' && !P.E && f.some(i => minis.has(i))) des(); }); }
  };
  const mudaG = () => { guardaCfg(); des(); };
  P.muda.mt = (v, k) => { P.G[k] = v; guardaCfg(); ver(); };
  P.acoes.mtFotos = () => escolher('image/*', 1, async l => { const cabe = MAXFOTOS - P.G.fotos.length, tira = l.length - cabe; if (cabe <= 0) { P.aviso('O limite é de ' + MAXFOTOS + ' fotos.'); return; } const g = P.G, ids = await receber(l.slice(0, cabe)); if (g !== P.G) return; g.fotos = g.fotos.concat(ids); guardaCfg(); if (P.aba === 'montar' && !P.E) des(); if (tira > 0) P.aviso(pl(tira, 'foto ficou de fora', 'fotos ficaram de fora') + ': o limite é de ' + MAXFOTOS + '.'); });
  const troca = (i, j) => { const f = P.G.fotos; if (j < 0 || j >= f.length) return; [f[i], f[j]] = [f[j], f[i]]; mudaG(); };
  P.acoes.fotoAntes = i => troca(+i, +i - 1); P.acoes.fotoDepois = i => troca(+i, +i + 1); P.acoes.fotoTira = i => { P.G.fotos.splice(+i, 1); mudaG(); };
  P.acoes.mtModo = m => { P.G.modo = m; if (!estilos().some(e => e[0] === P.G.estilo)) P.G.estilo = estilos()[0][0]; mudaG(); }; P.acoes.mtEstilo = e => { P.G.estilo = e; mudaG(); };
  P.acoes.mtFundo = i => { const g = P.G, id = g.fotos[+i]; if (!id) return; (recortada(id) ? comFundo : semFundo)(id, n => { const k = g.fotos.indexOf(id); if (g !== P.G || k < 0) return; g.fotos[k] = n; if (P.aba === 'montar' && !P.E) mudaG(); else guardaCfg(); }); };
  P.acoes.mtLimpar = () => confirma('Tirar as fotos e os textos desta tela? As peças guardadas continuam.', 'Começar de novo', () => { P.G = zero(); guardaCfg(); des(1); });
  const vazia = () => { if (P.G.fotos.length || P.G.titulo.trim()) return false; P.aviso('Escolha as fotos ou escreva um título.'); return true; };
  P.acoes.mtSalvar = () => { if (!vazia()) saida(montada(), sobras(montada())); };
  P.acoes.mtAbrir = () => { if (!vazia()) nova(montada()); };
  P.acoes.dica = () => { P.cfg.dica = 1; mudaG(); };

  // ---------- modelos ----------
  const F = { tipo: 'post', grupo: '', busca: '' }; let prontos = new Map();
  const doTipo = () => P.tudo.filter(m => m.tipo === F.tipo);
  function modelo(id) { if (!prontos.has(id)) { const m = P.tudo.find(x => x.id === id); if (!m) return null; prontos.set(id, CAT.preencher(m.criar(), P.perfil)); } return prontos.get(id); }
  const cartao = (pc, id, nome, linha, acao, extra) => '<div class="mod"><button type="button" class="abre" data-a="' + acao + '" data-p="' + esc(id) + '"><div class="img' + (pc.vazado ? ' xad' : '') + '" data-mini="' + esc(id) + '" style="aspect-ratio:' + pc.w + '/' + pc.h + '"></div><b>' + esc(nome) + '</b><i>' + esc(linha) + '</i></button>' + (extra || '') + '</div>';
  function grade() { const l = doTipo().filter(m => (!F.grupo || m.grupo === F.grupo) && (!F.busca || limpo(m.nome + ' ' + m.grupo).includes(limpo(F.busca)))); return l.length ? '<div class="grade' + (F.tipo === 'slide' ? ' larga' : '') + '">' + l.map(m => { const pc = modelo(m.id); return cartao(pc, m.id, m.nome, pc.n > 1 ? pl(pc.n, 'página', 'páginas') : m.grupo, 'usar'); }).join('') + '</div>' : '<div class="nada">Nenhum modelo com essa busca.</div>'; }
  P.telas.modelos = {
    nome: 'Modelos', aba: 'Modelos', fn() {
      const tipos = CAT.TIPOS.filter(t => P.tudo.some(m => m.tipo === t[0])); if (!tipos.some(t => t[0] === F.tipo)) { F.tipo = tipos[0][0]; F.grupo = ''; } const gs = [...new Set(doTipo().map(m => m.grupo))];
      return '<div class="fil">' + fichas(tipos, F.tipo, 'tipo') + '</div>' + (gs.length > 1 ? '<div class="fil">' + fichas([['', 'Todos']].concat(gs.map(g => [g, g])), F.grupo, 'grupo') + '</div>' : '') + '<label class="campo"><input type="search" data-i="busca" value="' + esc(F.busca) + '" placeholder="Buscar modelo" aria-label="Buscar modelo"></label><div id="md_g">' + grade() + '</div>';
    }, depois() { miniaturas(modelo); const f = document.querySelector('.fil .on'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  };
  P.acoes.tipo = t => { F.tipo = t; F.grupo = ''; des(1); }; P.acoes.grupo = g => { F.grupo = g; des(1); };
  P.muda.busca = v => { F.busca = v; soltaMinis(); $('md_g').innerHTML = grade(); miniaturas(modelo); };
  // cardápio de evento: o nome é opcional, e sem ele o desenho se ajusta
  let esperando = null; const comNome = pc => pc.tipo === 'cardapio' && pc.ger && pc.ger.d !== 'plaquinha';
  P.acoes.usar = id => {
    const pc = MO.copia(modelo(id)); delete pc.id; delete pc.grupo; if (!comNome(pc)) { nova(pc); return; } esperando = pc;
    abreFolha('O evento tem nome?', campo('Nome do evento', '<input type="text" id="cd_n" maxlength="60" placeholder="Ex.: Jantar de aniversário">') + campo('Data (se quiser)', '<input type="text" id="cd_d" maxlength="40" placeholder="Ex.: 10 de janeiro">') + '<p class="mudo">Sem nome, a logo cresce e os pratos ganham o espaço. Dá para trocar depois, dentro da peça.</p>', bt('cdSem', 'Sem nome', 'sec') + bt('cdCom', 'Usar este nome'));
  };
  const criaCardapio = n => { const pc = esperando, d = $('cd_d').value; if (!pc) return; esperando = null; fecha(); nova(CAT.nomeiaCardapio(pc, n, d)); };
  P.acoes.cdSem = () => criaCardapio(''); P.acoes.cdCom = () => { const n = $('cd_n').value.trim(); if (!n) { P.aviso('Escreva o nome ou toque em Sem nome.'); return; } criaCardapio(n); };
  function nova(pc) { pc = MO.copia(pc); pc.id = P.id('c'); pc.perfil = P.perfil.id; pc.alt = Date.now(); P.pecas.unshift(pc); guardar('pecas', pc); P.E = pc; des(1); }

  // ---------- minhas peças ----------
  const minhas = () => P.pecas.filter(x => !x.perfil || x.perfil === P.perfil.id).sort((a, b) => (b.alt || 0) - (a.alt || 0)), acha = id => P.pecas.find(x => x.id === id);
  P.telas.pecas = {
    nome: 'Minhas peças', aba: 'Peças', fn() { const l = minhas(); return P.nuvem.cartao('pecas') + (l.length ? '<div class="grade">' + l.map(m => cartao(m, m.id, m.nome, new Date(m.alt || 0).toLocaleDateString('pt-BR') + (m.n > 1 ? ' · ' + pl(m.n, 'página', 'páginas') : ''), 'abrir', bt('apagarPeca', 'Apagar', 'sec mini ruim', m.id))).join('') + '</div>' : '<div class="nada">Nada por aqui ainda. Monte com as suas fotos ou escolha um modelo.<br><br>' + bt('ir', 'Ver os modelos', '', 'modelos') + '</div>'); },
    depois() { miniaturas(acha); }
  };
  P.acoes.abrir = id => { const pc = acha(id); if (pc) { P.E = pc; des(1); } };
  P.acoes.apagarPeca = id => { const pc = acha(id); if (pc) confirma('Apagar "' + pc.nome + '"? ' + (P.nuvem.ligado() ? 'A cópia do Drive vai para a lixeira dele.' : 'Não dá para desfazer.'), 'Apagar', async () => { await P.nuvem.tirou('pecas', id); await P.tirarItem('pecas', id); des(); }); };
  // ---------- o que vem do Drive ----------
  P.tirarItem = async (l, id) => { sujos.delete(l + '/' + id); await vezG; await B.tirar(l, id); P[l] = P[l].filter(x => x.id !== id); if (P.E && !P.pecas.includes(P.E)) { P.E = null; P.aba = 'pecas'; } };
  P.porItem = async (l, o) => { const i = P[l].findIndex(x => x.id === o.id); if (i >= 0) P[l][i] = o; else P[l].push(o); sujos.set(l + '/' + o.id, [l, o]); if (l === 'perfis' && P.perfil.id === o.id) await usarPerfil(o.id); if (!await gravarJa()) { const e = new Error('sem espaço'); e.tipo = 'aparelho'; throw e; } };
  async function tiraNeutra(menos) { const n = P.cfg.neutra; if (n && n !== menos && !P.pecas.some(x => x.perfil === n)) { await P.nuvem.tirou('perfis', n); await P.tirarItem('perfis', n); } }
  P.atualizou = async ja => {
    if (P.cfg.neutra && P.perfis.length > 1) { await tiraNeutra(); if (!P.perfis.some(p => p.id === P.cfg.neutra)) delete P.cfg.neutra; }
    if (!P.perfis.length) { P.perfis = [neutro()]; P.cfg.neutra = P.perfis[0].id; guardar('perfis', P.perfis[0]); } await usarPerfil(P.perfil.id); guardaCfg();
    // não troca a tela embaixo de quem está escrevendo, editando ou com uma janela aberta
    const a = document.activeElement; if (ja || (!P.E && $('folha').className.indexOf('on') < 0 && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))) des();
  };

  // ---------- editar textos e fotos ----------
  const placas = pc => !!(pc.ger && pc.ger.d === 'plaquinha');
  const pagDe = (pc, e) => pc.continuo ? Math.max(0, Math.min(pc.n - 1, Math.floor((e.x + e.w / 2) / pc.w))) : e.p || 0;
  let abertas = '';   // peça com as combinações abertas: continuam abertas depois de escolher
  function campos() {
    const pc = P.E, g = Array.from({ length: pc.n }, () => ''); let nf = 0;
    pc.els.forEach((e, i) => {
      const p = pagDe(pc, e);
      if ((e.k === 't' || e.k === 'm') && e.id !== 'pagina' && !placas(pc) && !(comNome(pc) && (e.id === 'titulo' || e.id === 'data'))) g[p] += campo(P.rot(e), '<textarea rows="' + (e.k === 'm' ? 10 : e.txt.length > 60 ? 3 : 2) + '" data-i="edTxt" data-p="' + i + '">' + esc(e.txt) + '</textarea>') + (e.k === 'm' ? '<p class="mudo" style="margin:-6px 0 12px"># abre uma seção. Cada linha: prato | descrição | preço.</p>' : '');
      if (e.k === 'f') { nf++; const r = (k, t, a, b, v) => campo(t, '<input type="range" data-i="edFoto" data-p="' + i + ' ' + k + '" min="' + a + '" max="' + b + '" step="0.02" value="' + v + '">'); g[p] += '<div class="foto">' + imgMini(e.foto, 'Foto ' + nf) + bt('edFoto', e.foto ? 'Trocar a foto' : 'Escolher a foto', 'sec mini', String(i)) + (e.foto ? btFundo('edFundo', e.foto, i, 'bt sec mini') : '') + '</div>' + (e.foto ? '<details style="margin-bottom:12px"><summary class="mudo" style="padding:10px 0">Ajustar a posição da foto</summary>' + r('zoom', 'Aproximar', 1, 4, e.zoom || 1) + r('dx', 'Mover para os lados', -1, 1, e.dx || 0) + r('dy', 'Mover para cima ou para baixo', -1, 1, e.dy || 0) + '</details>' : ''); }
    });
    return '<details class="cx jg"' + (abertas === pc.id ? ' open' : '') + '><summary>Cores e letras desta peça</summary><h3>Combinação de cores</h3>' + P.jogoCores(pc.jogo, 'edJogo', [['', 'Da marca'], ['modelo', 'Do modelo']]) + '<h3>Combinação de letras</h3>' + P.jogoLetras(pc.letras, 'edLetras', [['', 'Da marca']]) + '</details>' + (pc.tipo === 'cardapio' && pc.ger ? '<section class="cx">' + campo('Tamanho', '<select data-m="edFolha">' + opcoes(Object.keys(CAT.TAMANHOS).filter(k => +k !== 8 || placas(pc) || +pc.porFolha === 8).map(k => [k, CAT.TAMANHOS[k][0]]), pc.porFolha) + '</select>') + (placas(pc) ? '' : campo('Nome do evento (em branco, sem nome)', '<input type="text" data-m="edCdNome" maxlength="60" value="' + esc(CAT.textosCardapio(pc).t) + '">') + campo('Data (em branco, sem data)', '<input type="text" data-m="edCdData" maxlength="40" value="' + esc(CAT.textosCardapio(pc).a) + '">')) + (placas(pc) ? campo('Uma plaquinha por linha: prato | descrição', '<textarea rows="8" data-m="edPlacas">' + esc(CAT.textosCardapio(pc).c) + '</textarea>') : '') + '<p class="mudo">Ao salvar, sai o PDF da folha A4 já cheia, com as marcas de corte.</p></section>' : '') +
      g.map((h, i) => h ? '<section class="cx" id="pg' + i + '">' + (pc.n > 1 ? '<h2>Tela ' + (i + 1) + '</h2>' : '') + h + '</section>' : '').join('');
  }
  P.telas.editor = { nome: 'Peça', fn: () => '<div id="previa"></div><div id="ed_c">' + campos() + '</div>', depois() { const pc = P.E; previa(pc).catch(falhou); const f = MO.fotosDe(pc).map(x => x.foto).filter(i => i && !minis.has(i)); if (f.length) verMinis(f).then(() => { if (P.E === pc) $('ed_c').innerHTML = campos(); }); } };
  let tE = 0; function mudou() { const pc = P.E; pc.alt = Date.now(); guardar('pecas', pc); clearTimeout(tE); tE = setTimeout(() => { if (P.E === pc) previa(pc).catch(falhou); }, 60); }
  P.acoes.voltar = () => { P.aba = 'pecas'; P.E = null; des(1); P.nuvem.saiu(); };
  P.muda.edNome = v => { P.E.nome = v.trim().slice(0, 80) || 'Sem nome'; mudou(); };
  P.muda.edTxt = (v, i) => { P.E.els[+i].txt = v.slice(0, 6000); mudou(); };
  P.muda.edFoto = (v, q) => { const [i, k] = q.split(' '); P.E.els[+i][k] = +v; mudou(); };
  P.acoes.edFoto = i => { const pc = P.E; escolher('image/*', 1, async l => {
    const vagos = pc.els.filter((x, n) => x.k === 'f' && !x.foto && n !== +i), ids = await receber(l.slice(0, vagos.length + 1)); if (!ids.length || P.pecas.indexOf(pc) < 0) return;
    const e = pc.els[+i]; e.foto = ids[0]; delete e.zoom; delete e.dx; delete e.dy; ids.slice(1).forEach((id, n) => { vagos[n].foto = id; }); pc.alt = Date.now(); guardar('pecas', pc); if (l.length > vagos.length + 1) P.aviso(pl(l.length - vagos.length - 1, 'foto ficou de fora: não há mais lugar vazio.', 'fotos ficaram de fora: não há mais lugar vazio.')); if (P.E === pc) { $('ed_c').innerHTML = campos(); previa(pc).catch(falhou); } }); };
  const poeJogo = (k, v) => { const pc = P.E; if (v) pc[k] = v; else delete pc[k]; abertas = pc.id; mudou(); $('ed_c').innerHTML = campos(); }; P.acoes.edJogo = v => poeJogo('jogo', v); P.acoes.edLetras = v => poeJogo('letras', v);
  P.acoes.edFundo = i => { const pc = P.E, e = pc.els[+i], id = e && e.foto; if (!id) return; (recortada(id) ? comFundo : semFundo)(id, n => {
    if (e.foto !== id || P.pecas.indexOf(pc) < 0 || pc.els.indexOf(e) < 0) return; e.foto = n; pc.alt = Date.now(); guardar('pecas', pc); if (P.E === pc) { $('ed_c').innerHTML = campos(); previa(pc).catch(falhou); } }); };
  function trocaPeca(n) { const v = P.E; n.id = v.id; n.perfil = v.perfil; n.alt = Date.now(); P.pecas[P.pecas.indexOf(v)] = n; P.E = n; guardar('pecas', n); des(); }
  // espera o toque no campo seguinte terminar, para o teclado não fechar
  const poeNome = (k, v) => { const pc = P.E; setTimeout(() => { if (P.E !== pc) return; const t = CAT.textosCardapio(pc), a = document.activeElement, m = a && a.getAttribute && a.getAttribute('data-m'); t[k] = v; trocaPeca(CAT.nomeiaCardapio(pc, t.t, t.a)); const f = /^edCd/.test(m || '') && document.querySelector('[data-m="' + m + '"]'); if (f && f.focus) f.focus(); }, 0); };
  P.muda.edCdNome = v => poeNome('t', v); P.muda.edCdData = v => poeNome('a', v);
  P.muda.edFolha = v => trocaPeca(CAT.refazCardapio(P.E, +v)); P.muda.edPlacas = v => trocaPeca(CAT.refazCardapio(P.E, P.E.porFolha, { c: v }));
  P.acoes.vaiCampo = i => { const s = $('pg' + i), t = $('topo'), p = $('previa'); if (s && P.E) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - t.offsetHeight - p.offsetHeight - 10, behavior: 'smooth' }); };
  P.acoes.edSalvar = () => saida(P.E, []);
  // quem escreve vê a tela que está mudando
  document.addEventListener('focusin', ev => { const e = ev.target, k = e.getAttribute && e.getAttribute('data-i'), pc = P.E; if (!pc || k !== 'edTxt') return; const c = V.cvs[pagDe(pc, pc.els[+e.getAttribute('data-p')])], p = $('previa'); if (c && c.parentNode && p) p.scrollLeft = c.parentNode.offsetLeft - (p.clientWidth - c.parentNode.offsetWidth) / 2; });

  // ---------- salvar ou compartilhar ----------
  const S = { vez: 0, arqs: [], urls: [], pc: null, k: '', avisos: [] };
  const nome = t => MO.semMarca(t).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').trim().slice(0, 80) || 'arte';
  function soltaSaida() { S.urls.forEach(u => URL.revokeObjectURL(u)); S.urls = []; S.arqs = []; }
  function tipos(pc) { const a = pc.mm && pc.porFolha ? MO.arranjo(pc.mm) : null, img = pc.vazado ? [['png', 'PNG sem fundo']] : [['jpg', pc.n > 1 ? 'Imagens JPG' : 'Imagem JPG'], ['png', pc.n > 1 ? 'Imagens PNG' : 'Imagem PNG']]; if (a) return [['folha', 'PDF da folha A4']].concat(img, [['pdf', 'PDF de uma unidade']]); if (pc.mm || pc.tipo === 'slide') return [['pdf', 'PDF']].concat(img); return pc.vazado ? img : img.concat([['pdf', 'PDF']]); }
  function saida(pc, avisos) { S.pc = MO.copia(pc); S.avisos = (avisos || []).concat(P.pendencias(pc, P.perfil)); return preparar(tipos(pc)[0][0]); }
  function binario(s) { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  // o PDF desenha todas as páginas numa tela só: uma tela por página estoura a memória do iPhone
  function emUmaTela(f) { const era = MO.canvas, c = document.createElement('canvas'); MO.canvas = (pc, pf, i, esc_, R) => { c.width = Math.round(pc.w * esc_); c.height = Math.round(pc.h * esc_); MO.pagina(c.getContext('2d'), pc, pf, i, esc_, R); return c; }; try { return f(); } finally { MO.canvas = era; solta(c); } }
  // os arquivos ficam prontos antes: o iPhone só abre o Compartilhar logo depois do toque
  async function preparar(k) {
    const vez = ++S.vez, pc = S.pc, base = nome(pc.nome); S.k = k; soltaSaida();
    const quadro = (h, pe) => abreFolha('Salvar ou compartilhar', (S.avisos.length ? '<div class="nota"><b>Antes de publicar, confira:</b><br>' + S.avisos.map(esc).join('<br>') + '</div>' : '') + '<div class="op" style="margin-bottom:14px">' + fichas(tipos(pc), k, 'saiTipo') + '</div><div id="sai_c">' + h + '</div>', pe);
    quadro('<p>Preparando...</p><div class="barra"><i style="width:4%"></i></div>', bt('fecha', 'Cancelar', 'sec')); await respira(60);
    const arqs = [];
    try {
      const R = await recursos(pc);
      if (k === 'jpg' || k === 'png') for (let i = 0; i < pc.n; i++) {
        if (vez !== S.vez) return; const c = MO.canvas(pc, P.perfil, i, 1, R), tipo = k === 'png' ? 'image/png' : 'image/jpeg'; let b; try { b = await paraBlob(c, tipo, 0.94); } finally { solta(c); }
        arqs.push(new File([b], base + (pc.n > 1 ? ' ' + String(i + 1).padStart(2, '0') : '') + '.' + k, { type: tipo })); if (vez !== S.vez) return; const r = document.querySelector('#sai_c .barra i'); if (r) r.style.width = Math.round((i + 1) / pc.n * 100) + '%'; await respira();
      } else { if (vez !== S.vez) return; const s = emUmaTela(() => k === 'folha' ? MO.pdfFolha(pc, P.perfil, R, 0) : MO.pdfDaPeca(pc, P.perfil, R)); arqs.push(new File([binario(s)], base + (k === 'folha' ? ' para recortar' : '') + '.pdf', { type: 'application/pdf' })); }
    } catch (e) { console.error(e); if (vez === S.vez) quadro('<p>Não consegui montar o arquivo. Feche outros apps e tente de novo.</p>', bt('saiTipo', 'Tentar de novo', '', k)); return; }
    if (vez !== S.vez) return; S.arqs = arqs; S.urls = arqs.map(a => URL.createObjectURL(a)); const img = k !== 'pdf' && k !== 'folha', comp = podeCompartilhar(arqs);
    quadro(img ? '<div class="sai">' + arqs.map((a, i) => '<figure><img src="' + S.urls[i] + '" alt="Imagem ' + (i + 1) + '" class="' + (pc.vazado ? 'xad' : '') + '">' + (i + 1) + (arqs.length > 1 ? bt('baixar', 'Baixar', 'sec mini', String(i)) : '') + '</figure>').join('') + '</div><p class="mudo" style="margin-top:12px">' + (comp ? 'Em Compartilhar, no iPhone, escolha Salvar ' + (arqs.length > 1 ? 'Imagens' : 'Imagem') + ' para ir para o app Fotos, na ordem.' : 'Para guardar no app Fotos, segure o dedo na imagem.') + '</p>' : '<p><b>' + esc(arqs[0].name) + '</b></p><p class="mudo">' + (k === 'folha' ? 'Imprima em A4, em tamanho real (100%), e recorte pelas marcas.' : pl(pc.n, 'página', 'páginas')) + '</p>',
      (comp ? bt('baixarTudo', 'Baixar', 'sec') + bt('compartilhar', 'Compartilhar') : bt('baixarTudo', arqs.length > 1 ? 'Baixar uma a uma' : 'Baixar')));
  }
  const podeCompartilhar = l => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: l })); } catch (e) { return false; } };
  function baixa(url, n) { const a = document.createElement('a'); a.href = url; a.download = n; a.rel = 'noopener'; document.body.appendChild(a); a.click(); document.body.removeChild(a); }
  async function compartilha(l) { try { await navigator.share({ files: l }); return true; } catch (e) { if (e && e.name === 'AbortError') return true; console.warn(e); return false; } }
  P.acoes.saiTipo = k => preparar(k);
  P.acoes.compartilhar = async () => { if (S.arqs.length && !await compartilha(S.arqs)) P.aviso('O aparelho não abriu o Compartilhar. Use Baixar.'); };
  P.acoes.baixar = i => { if (S.arqs[+i]) baixa(S.urls[+i], S.arqs[+i].name); };
  P.acoes.baixarTudo = async () => { const vez = S.vez, l = S.arqs.slice(); for (let i = 0; i < l.length; i++) { if (vez !== S.vez) return; baixa(S.urls[i], l[i].name); if (i < l.length - 1) await respira(700); } };

  // ---------- marca ----------
  const prontas = new Set();
  async function letra(n) { if (prontas.has(n)) return true; const f = P.fontes.find(x => x.nome === n); try { if (f) { const r = await B.ler('fontes', f.id), x = await new FontFace(n, r.buf, { weight: '100 900' }).load(); document.fonts.add(x); } else if (/^(Inter|Caveat|Red Hat Display|Annie Use Your Telescope)$/.test(n)) await Promise.all([300, 400, 600, 700, 800].map(w => document.fonts.load(w + ' 20px "' + n + '"'))); else return LETRAS.includes(n); prontas.add(n); return true; } catch (e) { console.warn(e); return false; } }
  P.letrasDe = p => [...new Set(['titulo', 'texto', 'extra'].flatMap(k => p.fontes[k] ? [p.fontes[k].familia, p.fontes[k].reserva] : []).filter(Boolean))];   // a reserva entra quando falta o arquivo da principal
  async function usarPerfil(id) { const p = P.perfis.find(x => x.id === id) || P.perfis[0]; await Promise.all(['Inter'].concat(P.letrasDe(p)).map(letra)); await verMinis([p.logo, p.logoEscura]); P.perfil = p; P.tudo = CAT.todos(p); prontos = new Map(); }
  P.muda.marca = async v => { P.E = null; await usarPerfil(v); guardaCfg(); des(1); };
  const neutro = () => P.arrumarPerfil({ id: 'minha', nome: 'Minha marca', ramo: '' });
  const listaLetras = at => { const l = [...new Set(LETRAS.concat(P.fontes.map(f => f.nome)))]; return l.map(f => [f, f]).concat(l.includes(at) ? [] : [[at, at + ' (falta o arquivo)']]); };
  // amostras das combinações, iguais às do computador (telas.js): servem em Marca e no editor
  const amostra = (acao, v, at, nomeA, estilo, dentro, cls) => '<button type="button" class="' + (cls || '') + (at === v ? ' on' : '') + '" aria-pressed="' + (at === v) + '" aria-label="' + esc(nomeA) + '" data-a="' + acao + '" data-p="' + v + '"' + (estilo ? ' style="' + estilo + '"' : '') + '>' + dentro + '</button>';
  const soltas = (acao, at, l) => l.map(x => amostra(acao, x[0], at, x[1], '', esc(x[1]), 'txt')).join('');
  P.jogoCores = (at, acao, antes) => { const pf = MO.copia(P.perfil); at = at || ''; return '<div class="jogos">' + soltas(acao, at, antes) + MO.jogos().map(x => { pf.jogo = x[0]; const q = MO.paleta(pf, 'escuro'); return amostra(acao, x[0], at, x[1], 'background:' + q.fundo + ';color:' + q.texto, '<b>Aa</b><i style="background:' + q.destaque + '"></i>'); }).join('') + '</div>'; };
  P.jogoLetras = (at, acao, antes) => {
    const pf = MO.copia(P.perfil), est = k => { const f = MO.fonte(pf, k); return esc("font-family:'" + f.fam.replace(/["'\\;{}<>]/g, '') + "'" + (f.reserva ? ",'" + f.reserva + "'" : '') + ',Inter,sans-serif;font-weight:' + f.peso); }; at = at || '';
    return '<div class="jogos letras">' + soltas(acao, at, antes || []) + MO.combinaLetras(pf).map(x => { pf.letras = x[0]; return amostra(acao, x[0], at, x[1], '', '<b style="' + est('titulo') + '">Título</b><span style="' + est('texto') + '">Texto de apoio</span>'); }).join('') + '</div>';
  };
  P.telas.marca = {
    nome: 'Marca', aba: 'Marca', fn() {
      const p = P.perfil, tx = (k, r, d, t) => campo(r, '<input type="' + (t || 'text') + '" data-i="mc" data-p="' + k + '" value="' + esc(p[k]) + '" placeholder="' + esc(d || '') + '">'), cor = (k, r) => campo(r, '<input type="color" data-m="mcCor" data-p="' + k + '" value="' + p.cores[k].toLowerCase() + '">');
      const fam = (k, r) => { const at = p.fontes[k].familia; return campo(r, '<select data-m="mcLetra" data-p="' + k + '">' + opcoes(listaLetras(at), at) + '</select>') + campo('Peso', '<select data-m="mcPeso" data-p="' + k + '">' + opcoes([[400, 'Normal'], [600, 'Médio'], [700, 'Negrito'], [800, 'Extra negrito']], p.fontes[k].peso) + '</select>'); };
      const logo = (k, r, f) => '<div class="campo"><span>' + r + '</span><div class="logo" style="background:' + f + '">' + (minis.has(p[k]) ? imgMini(p[k], r) : 'sem arquivo') + '</div><div class="linha">' + bt('mcLogo', 'Escolher', 'sec mini', k) + (p[k] ? bt('mcTira', 'Tirar', 'sec mini', k) : '') + '</div></div>';
      return P.nuvem.cartao('marca') + '<div class="cx"><div class="linha">' + bt('importar', 'Importar marca', 'mini') + bt('exportar', 'Exportar esta', 'sec mini') + bt('mcNova', 'Nova', 'sec mini') + (P.perfis.length > 1 ? bt('mcApagar', 'Apagar', 'sec mini ruim') : '') + '</div></div>' +
        '<section class="cx"><h2>Dados</h2>' + tx('nome', 'Nome') + campo('Ramo', '<select data-m="mcRamo">' + opcoes([['', 'Outro'], ['restaurante', 'Restaurante'], ['loja', 'Loja'], ['servico', 'Serviço'], ['pessoa', 'Perfil pessoal']], p.ramo) + '</select>') + '<p class="mudo" style="margin:-6px 0 12px">Restaurante libera o cardápio de evento.</p>' + tx('arroba', 'Perfil no Instagram', '@marca') + tx('telefone', 'Telefone', '', 'tel') + tx('endereco', 'Endereço') + tx('cidade', 'Cidade') + tx('horario', 'Horário') + tx('site', 'Site') + tx('frase', 'Frase da marca') + '</section>' +
        '<section class="cx"><h2>Cores</h2><div class="c2">' + cor('escuro', 'Escura') + cor('claro', 'Clara') + cor('destaque', 'Destaque') + cor('apoio', 'Segunda cor') + '</div><h3>Combinação de cores</h3>' + P.jogoCores(p.jogo, 'mcJogo', [['', 'Do modelo']]) + '<p class="mudo">Do modelo: cada arte com as suas cores. Escolhendo uma, todas saem com esse fundo e esse destaque. Dentro da peça dá para trocar só nela.</p></section>' +
        '<section class="cx"><h2>Estilo</h2><div class="c2">' + campo('Fundo', '<select data-m="mcTextura">' + opcoes([[0, 'Liso'], [1, 'Com textura']], p.estilo.textura) + '</select>') + campo('Cantos', '<select data-m="mcBorda">' + opcoes([['', 'Retos e arredondados'], ['rasgada', 'Papel rasgado']], p.estilo.borda) + '</select>') + '</div></section>' +
        '<section class="cx"><h2>Letras</h2><div class="c2">' + fam('titulo', 'Títulos') + fam('texto', 'Textos') + '</div><label><input type="checkbox" data-m="mcCaixa"' + (p.fontes.titulo.caixa ? ' checked' : '') + '>Títulos em maiúsculas</label><div style="margin-top:14px">' + campo('Terceira letra, para as combinações', '<select data-m="mcExtra">' + opcoes([['', 'Nenhuma']].concat(listaLetras(p.fontes.extra ? p.fontes.extra.familia : 'Inter')), p.fontes.extra ? p.fontes.extra.familia : '') + '</select>') + '</div><h3>Combinação de letras</h3>' + P.jogoLetras(p.letras, 'mcLetras') + '<div style="margin-top:12px">' + bt('mcArq', 'Adicionar arquivo de letra', 'sec mini') + '</div></section>' +
        '<section class="cx"><h2>Logo</h2><div class="c2">' + logo('logo', 'Fundo escuro', p.cores.escuro) + logo('logoEscura', 'Fundo claro', p.cores.claro) + '</div>' + campo('Sem arquivo, símbolo ao lado do nome', '<select data-m="mcSimbolo">' + opcoes([['', 'Só o nome']].concat(Object.keys(ICONES).map(k => [k, ICONES[k].n])), p.simbolo) + '</select>') + '</section>' +
        '<p class="mudo">' + (P.nuvem.ligado() ? 'Marcas, peças, fotos e letras ficam neste aparelho e na pasta Central Post do seu Google Drive.' : 'Marcas, fotos e peças ficam só neste aparelho. Apagar o app da Tela de Início apaga tudo.') + '<br>Versão ' + esc(P.versao) + '</p>';
    }
  };
  function salvaMarca(re) { const p = P.perfil; if (P.cfg.neutra === p.id) { delete P.cfg.neutra; guardaCfg(); } prontos = new Map(); P.tudo = CAT.todos(p); guardar('perfis', p); if (re) des(); }
  P.muda.mc = (v, k) => { if (k === 'nome' && !v.trim()) return; P.perfil[k] = v.slice(0, 600); salvaMarca(); };
  P.muda.mcRamo = v => { P.perfil.ramo = v; salvaMarca(); }; P.muda.mcSimbolo = v => { P.perfil.simbolo = v; salvaMarca(); }; P.muda.mcCaixa = v => { P.perfil.fontes.titulo.caixa = v; salvaMarca(); }; P.muda.mcPeso = (v, k) => { P.perfil.fontes[k].peso = +v; salvaMarca(1); };
  P.acoes.mcJogo = v => { P.perfil.jogo = v; salvaMarca(1); }; P.acoes.mcLetras = v => { P.perfil.letras = v; salvaMarca(1); }; P.muda.mcTextura = v => { P.perfil.estilo.textura = +v; salvaMarca(); }; P.muda.mcBorda = v => { P.perfil.estilo.borda = v; salvaMarca(); };
  P.muda.mcExtra = async v => { const p = P.perfil; if (v && !await letra(v)) { P.aviso('Essa letra não abriu.'); des(); return; } if (P.perfil !== p) return; if (v) p.fontes.extra = { familia: v, peso: 400, caixa: 0, escala: 1, reserva: '', espaco: 0 }; else delete p.fontes.extra; p.letras = MO.arrumaLetras(p.letras, p.fontes); salvaMarca(1); };
  P.muda.mcCor = (v, k) => { if (/^#[0-9a-f]{6}$/i.test(v)) { P.perfil.cores[k] = v.toUpperCase(); salvaMarca(1); } };
  P.muda.mcLetra = async (v, k) => { if (!await letra(v)) { P.aviso('Essa letra não abriu.'); des(); return; } P.perfil.fontes[k].familia = v; salvaMarca(P.aba === 'marca' && !P.E); };
  P.acoes.mcLogo = k => { const p = P.perfil; escolher('image/png,image/webp,image/jpeg', 0, async l => { const [id] = await receber(l, 1200); if (id && P.perfil === p) { p[k] = id; salvaMarca(P.aba === 'marca' && !P.E); } }); };
  P.acoes.mcTira = k => { P.perfil[k] = ''; salvaMarca(1); };
  async function porLetra(n, buf) { n = String(n).replace(/["'\\;{}<>]/g, '').trim().slice(0, 50); if (!n) return ''; if (LETRAS.concat(P.fontes.map(f => f.nome)).some(x => x.toLowerCase() === n.toLowerCase())) return n; try { await new FontFace('teste', buf).load(); } catch (e) { return ''; } const f = { id: P.id('t'), nome: n, buf }; await B.por('fontes', f); P.fontes.push({ id: f.id, nome: n }); P.nuvem.mudou(); return n; }
  P.acoes.mcArq = () => escolher('.ttf,.otf,.woff,.woff2', 0, async l => { const n = await porLetra(l[0].name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' '), await l[0].arrayBuffer()); if (!n) { P.aviso('Esse arquivo não é uma letra que eu consiga abrir.'); return; } await P.muda.mcLetra(n, 'titulo'); if (P.aba === 'marca' && !P.E) des(); P.aviso('A letra ' + n + ' está nos títulos. Confira se a licença permite usar em arte.'); });
  P.acoes.mcNova = () => abreFolha('Nova marca', campo('Nome', '<input type="text" id="nv_n" maxlength="60">'), bt('fecha', 'Cancelar', 'sec') + bt('mcNovaOk', 'Criar'));
  async function entra(p) { const i = P.perfis.findIndex(x => x.id === p.id); if (i >= 0) P.perfis[i] = p; else P.perfis.push(p); await P.nuvem.voltou('perfis', p.id); guardar('perfis', p); await usarPerfil(p.id); guardaCfg(); }
  P.acoes.mcNovaOk = async () => { const n = $('nv_n').value.trim(); if (!n) { $('nv_n').focus(); return; } await entra(P.arrumarPerfil({ id: P.id('p'), nome: n })); P.ir('marca'); };
  P.acoes.mcApagar = () => { const p = P.perfil; confirma('Apagar a marca ' + p.nome + '? As peças dela somem da lista.' + (P.nuvem.ligado() ? ' A cópia do Drive vai para a lixeira dele.' : ''), 'Apagar', async () => { await P.nuvem.tirou('perfis', p.id); await P.tirarItem('perfis', p.id); if (P.cfg.neutra === p.id) delete P.cfg.neutra; await usarPerfil(''); guardaCfg(); des(1); }); };

  // ---------- importar e exportar a marca ----------
  const deUrl = u => { const m = /^data:([\w/+.-]+);base64,/.exec(u || ''); return m ? new Blob([binario(MO.deB64(u))], { type: m[1] }) : null; };
  const paraUrl = r => { const u = new Uint8Array(r.buf), o = []; for (let i = 0; i < u.length; i += 8190) o.push(btoa(String.fromCharCode.apply(null, u.subarray(i, i + 8190)))); return 'data:' + (r.tipo || 'application/octet-stream') + ';base64,' + o.join(''); };
  P.acoes.importar = () => escolher('.json,application/json', 0, async l => {
    let d = null, p = null; try { d = JSON.parse((await l[0].text()).replace(/^\uFEFF/, '')); } catch (e) { }
    if (d && typeof d === 'object' && d.nome && d.cores && !d.els) { if (!d.id) d.id = P.id('p'); p = P.arrumarPerfil(d); }
    if (!p) { P.aviso('Esse arquivo não é de uma marca.'); return; } const velho = P.perfis.find(x => x.id === p.id), vai = () => receberMarca(p, d, velho).catch(falhou);
    if (velho && velho.id !== P.cfg.neutra) confirma('A marca ' + velho.nome + ' já está aqui. Trocar pela do arquivo?', 'Trocar', vai); else await vai();
  });
  async function receberMarca(p, d, velho) {
    const a = d.arquivos && typeof d.arquivos === 'object' ? d.arquivos : {}, tem = new Set(await B.ids('fotos')), falta = [];
    for (const k of ['logo', 'logoEscura']) { const b = p[k] && deUrl(a[p[k]]); if (b && /^image\/(png|jpeg|webp)$/.test(b.type)) p[k] = await guardarFoto(b, 1200) || ''; else if (!tem.has(p[k])) { if (p[k]) falta.push('a logo'); p[k] = velho ? velho[k] : ''; } }
    const al = d.arqLetras instanceof Array ? d.arqLetras : d.letras instanceof Array ? d.letras : [];   // letras em lista: arquivo exportado antes de 27/12/2026
    for (const f of al.slice(0, 6)) { const b = f && deUrl(f.dados); if (b) await porLetra(f.nome, await b.arrayBuffer()); }
    ['titulo', 'texto', 'extra'].forEach(k => { const n = p.fontes[k] ? p.fontes[k].familia : 'Inter'; if (!LETRAS.includes(n) && !P.fontes.some(f => f.nome === n)) falta.push('a letra ' + n); });
    // a marca neutra do primeiro uso sai de cena se ninguém usou
    await tiraNeutra(p.id); delete P.cfg.neutra;
    await entra(p); if (P.E) P.E = null; des(1); P.aviso('Marca ' + p.nome + ' pronta.' + (falta.length ? ' Não veio no arquivo: ' + [...new Set(falta)].join(', ') + '. Dá para pôr em Marca.' : ''));
  }
  P.acoes.exportar = async () => {
    const p = MO.copia(P.perfil); p.arquivos = {}; p.arqLetras = [];
    for (const id of [p.logo, p.logoEscura]) if (id && !p.arquivos[id]) { const r = await B.ler('fotos', id); if (r) p.arquivos[id] = paraUrl(r); }
    for (const n of new Set(P.letrasDe(p))) { const f = P.fontes.find(x => x.nome === n), r = f && await B.ler('fontes', f.id); if (r) p.arqLetras.push({ nome: n, dados: paraUrl(r) }); }
    const q = new File([JSON.stringify(p, null, 1)], 'marca ' + nome(p.nome) + '.json', { type: 'application/json' }); if (podeCompartilhar([q]) && await compartilha([q])) return; const u = URL.createObjectURL(q); baixa(u, q.name); setTimeout(() => URL.revokeObjectURL(u), 60000);
  };

  // ---------- eventos ----------
  function chama(f, a) { try { const r = f.apply(null, a); if (r && r.catch) r.catch(falhou); } catch (e) { falhou(e); } }
  document.addEventListener('click', ev => { const e = ev.target.closest && ev.target.closest('[data-a]'); if (e) { const f = P.acoes[e.getAttribute('data-a')]; if (f && !e.disabled) chama(f, [e.getAttribute('data-p') || '', e]); } else if (ev.target === $('folha')) fecha(); });
  [['input', 'data-i'], ['change', 'data-m']].forEach(x => document.addEventListener(x[0], ev => { const e = ev.target, k = e.getAttribute && e.getAttribute(x[1]), f = k && P.muda[k]; if (f) chama(f, [e.type === 'checkbox' ? (e.checked ? 1 : 0) : e.value, e.getAttribute('data-p') || '']); }));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fecha(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) gravarJa(); }); window.addEventListener('pagehide', () => { gravarJa(); });
  let tR = 0; window.addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { if (P.E) previa(P.E).catch(falhou); else if (P.aba === 'montar' && P.perfil) ver(); }, 200); });

  // versão nova: baixa sozinha e entra quando a pessoa tocar em Atualizar (ou na próxima abertura)
  function atualizacao() {
    if (!('serviceWorker' in navigator)) return; let trocou = false;
    const oferece = w => P.aviso('Tem versão nova do app.', 'Atualizar', async () => { if (!await gravarJa()) return; trocou = true; w.postMessage('trocar'); });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (trocou) location.reload(); });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { if (r.waiting && navigator.serviceWorker.controller) oferece(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) oferece(w); }); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => 0); }); }).catch(e => console.warn(e));
  }

  // foto que nenhuma peça, marca ou montagem usa há mais de um dia sai do aparelho
  async function faxina() { const u = new Set(P.comOriginal([].concat(P.G.fotos, ...P.perfis.map(p => [p.logo, p.logoEscura].concat(p.proprios)), ...P.pecas.map(x => MO.fotosDe(x).map(f => f.foto))))), lim = Date.now() - 864e5; for (const id of await B.ids('fotos')) if (!u.has(id) && parseInt(id.slice(1, 9), 36) < lim) await B.tirar('fotos', id); }

  P.pronto = (async function comecar() {
    const v = document.querySelector('meta[name=versao]'); P.versao = v ? v.getAttribute('content') : ''; const ia = document.querySelector('meta[name=ia]'); P.ia = ia ? ia.getAttribute('content') : '';
    P.semBanco = !await B.iniciar(); let inteiro = true;
    try {
      const [cfg, perfis, pecas, fontes] = await Promise.all([B.ler('cfg', 'cfg'), B.todos('perfis'), B.todos('pecas'), B.todos('fontes')]);
      if (cfg) P.cfg = cfg; P.perfis = perfis.map(P.arrumarPerfil).filter(Boolean); P.pecas = pecas.map(MO.validar).filter(x => x && x.id); P.fontes = fontes.map(f => ({ id: f.id, nome: f.nome })); inteiro = P.perfis.length === perfis.length && P.pecas.length === pecas.length;
    } catch (e) { console.error(e); $('tela').innerHTML = '<div class="nada"><b>O que está guardado não abriu.</b><br>Nada foi apagado. Feche o app e abra de novo.</div>'; return; }
    const m = P.cfg.montagem, z = zero(); if (m && typeof m === 'object') { Object.keys(z).forEach(k => { if (typeof m[k] === typeof z[k]) z[k] = m[k]; }); z.fotos = m.fotos instanceof Array ? m.fotos.filter(i => typeof i === 'string') : []; } P.G = z; if (!CAT.FORMATOS[z.formato]) z.formato = 'post'; if (!MO.ESQ[z.esq]) z.esq = 'escuro'; if (!estilos().some(e => e[0] === z.estilo)) z.estilo = estilos()[0][0];
    if (!P.perfis.length) { P.perfis = (typeof PERFIS_INICIAIS !== 'undefined' ? PERFIS_INICIAIS : []).map(P.arrumarPerfil).filter(Boolean); if (!P.perfis.length) { P.perfis = [neutro()]; P.cfg.neutra = P.perfis[0].id; } P.perfis.forEach(p => guardar('perfis', p)); }
    await usarPerfil(P.cfg.perfil); guardaCfg(); des(1); atualizacao(); if (inteiro && !P.semBanco) await faxina().catch(() => 0); await P.nuvem.iniciar();
  })().catch(e => { console.error(e); $('tela').innerHTML = '<div class="nada"><b>O app não abriu direito.</b><br>Feche e abra de novo.</div>'; });
})();
