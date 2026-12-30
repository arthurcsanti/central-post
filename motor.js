// Central Post - motor de desenho. O MESMO arquivo serve ao computador e ao celular: não fala com o AHK nem com a tela.
// Formato da peça, do modelo e do perfil em FORMATO.md. Sintaxe ES5. Precisa de icones.js antes.
var MO = (function () {
  var M = {}, IC = typeof ICONES !== 'undefined' ? ICONES : (typeof require !== 'undefined' ? require('./icones.js') : {});
  M.TIPOS = { t: 'Texto', f: 'Foto', r: 'Forma', i: 'Ícone', l: 'Logo', g: 'Degradê', b: 'Pincelada', o: 'Estampa', m: 'Cardápio' };
  M.ESQ = { escuro: 'Escuro', claro: 'Claro', marca: 'Cor da marca', painel: 'Neutro', papel: 'Papel' };

  // ---------- cores ----------
  function hex(c) { var m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (m) return [parseInt(m[1].substr(0, 2), 16), parseInt(m[1].substr(2, 2), 16), parseInt(m[1].substr(4, 2), 16)]; return null; }
  function paraHex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join('').toUpperCase(); }
  M.mistura = function (a, b, p) { var x = hex(a), y = hex(b); if (!x || !y) return a; return paraHex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * p; })); };
  function lum(c) { var h = hex(c) || [0, 0, 0], v = h.map(function (n) { n /= 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  M.contraste = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // entre escura (a) e clara (b), a que se lê melhor; quase empatadas, fica a clara, como em letra branca sobre vermelho
  function melhor(fundo, a, b) { return M.contraste(fundo, a) * 0.9 > M.contraste(fundo, b) ? a : b; }
  // sempre a clara da marca, mesmo que a escura se lesse um pouco melhor; só desiste quando ela some no fundo
  function clara(fundo, cl, senao) { return M.contraste(cl, fundo) >= 2.4 ? cl : senao; }
  // os papéis de cor mudam com o esquema; o desenho nunca usa cor fixa
  M.paleta = function (perfil, esq) {
    var c = perfil && perfil.cores || {}, e = c.escuro || '#151515', cl = c.claro || '#F5F2EF', d = c.destaque || '#F05252', p = {};
    // marca com cores de papel próprias: letra clara no destaque em todos os modelos, não só nos novos
    var letra = function (f) { var m = melhor(f, e, cl); return c.papel ? clara(f, cl, m) : m; };
    var jg = String(perfil && perfil.jogo || '').split('.');
    if (jg.length === 2 && NCOR[jg[0]] && NCOR[jg[1]] && jg[0] !== jg[1]) { var q = { escuro: e, claro: cl, destaque: d, apoio: c.apoio || '#D9C39A' }; p = { fundo: q[jg[0]], destaque: q[jg[1]] }; p.texto = letra(p.fundo); if (esq === 'painel') p.fundo = M.mistura(p.fundo, p.texto, 0.09); if (esq !== 'papel') esq = esq === 'painel' ? esq : 'jogo'; else esq = 'jogo'; }
    else if (esq === 'claro') p = { fundo: cl, texto: e, destaque: d };
    else if (esq === 'marca') { p = { fundo: d, texto: letra(d) }; p.destaque = p.texto === e ? cl : e; if (M.contraste(p.destaque, d) < 2.2) p.destaque = p.texto; }
    else if (esq === 'painel') p = { fundo: M.mistura(e, cl, 0.09), texto: cl, destaque: d };
    else if (esq === 'papel') p = { fundo: c.papel || M.mistura(cl, c.apoio || '#D9C39A', 0.34), texto: c.tinta || M.mistura(e, c.apoio || '#D9C39A', 0.2), destaque: d };
    else p = { fundo: e, texto: cl, destaque: d };
    p.painel = M.mistura(p.fundo, p.texto, esq === 'marca' ? 0.14 : 0.08); if (esq === 'papel') p.painel = c.faixa || M.mistura(p.fundo, c.apoio || '#D9C39A', 0.5);
    p.apoio = M.mistura(p.texto, p.fundo, esq === 'marca' ? 0.08 : 0.28);
    p.linha = esq === 'papel' && c.linha || M.mistura(p.fundo, p.texto, 0.28);
    // faixa: a pincelada larga do fundo, quase sem contraste. No papel é a cor de papel mais escura; no escuro, um tom acima
    p.faixa = esq === 'papel' ? p.painel : p.fundo === e && c.faixaEscura || M.mistura(p.fundo, p.texto, 0.045);
    p.sobre = letra(p.destaque); p.sobreclaro = clara(p.destaque, cl, p.sobre); p.fundoclaro = clara(p.fundo, cl, p.texto); p.marca = d; p.claro = cl; p.escuro = e; p.apoio2 = c.apoio || '#FFD166';
    p.tinta = M.contraste(p.destaque, p.fundo) >= 3 ? p.destaque : p.texto;   // destaque que dá para ler em cima do fundo
    return p;
  };
  function cor(P, n) { return /^#/.test(n || '') ? n : P[n] || P.texto; }

  // ---------- texto ----------
  // letras: 'principal.secundária', cada uma sendo titulo, texto ou extra (as três fontes da marca)
  var FT = { titulo: 1, texto: 1, extra: 1 };
  M.arrumaLetras = function (v, fs) { var p = String(v === 'titulo' || v === 'texto' ? v + '.' + v : v || '').split('.'); return p.length === 2 && FT[p[0]] && FT[p[1]] && (!fs || fs[p[0]] && fs[p[1]]) ? p.join('.') : 'titulo.texto'; };
  M.fonte = function (perfil, papel) {
    var fs = perfil && perfil.fontes || {}, tit = papel === 'titulo', k = M.arrumaLetras(perfil && perfil.letras, fs).split('.')[tit ? 0 : 1], f = fs[k] || {};
    if (k !== (tit ? 'titulo' : 'texto')) f = { familia: f.familia, reserva: f.reserva, escala: f.escala, peso: k === 'titulo' ? f.peso : tit ? Math.max(700, f.peso || 0) : 400 };
    return { fam: f.familia || 'Inter', peso: f.peso || (tit ? 700 : 400), esp: +f.espaco || 0, escala: +f.escala || 1, reserva: f.reserva || '', caixa: f.caixa ? 1 : 0 };
  };
  // combinações possíveis: fundo x destaque entre as cores da marca, e principal x secundária entre as fontes dela
  var NCOR = { escuro: 'Escuro', claro: 'Claro', destaque: 'Destaque', apoio: 'Segunda cor' };
  M.jogos = function () { var o = [], a, b; for (a in NCOR) for (b in NCOR) if (a !== b) o.push([a + '.' + b, 'Fundo: ' + NCOR[a] + ', destaque: ' + NCOR[b]]); return o; };
  M.combinaLetras = function (perfil) { var fs = perfil.fontes, l = ['titulo', 'texto', 'extra'].filter(function (k, i, t) { return fs[k] && !t.slice(0, i).some(function (q) { return fs[q] && fs[q].familia === fs[k].familia; }); }), o = []; l.forEach(function (a) { l.forEach(function (b) { o.push([a + '.' + b, a === b ? 'Só ' + fs[a].familia : fs[a].familia + ' + ' + fs[b].familia]); }); }); return o; };
  // a peça pode ter as próprias cores e letras; 'modelo' = as do desenho, mesmo que a marca tenha uma combinação fixa
  M.perfilDa = function (peca, perfil) { if (!peca || !perfil || !peca.jogo && !peca.letras) return perfil; var o = {}, k; for (k in perfil) o[k] = perfil[k]; if (peca.jogo) o.jogo = peca.jogo === 'modelo' ? '' : peca.jogo; if (peca.letras) o.letras = peca.letras; return o; };
  function fonteCss(perfil, el, tam) { var f = M.fonte(perfil, el.fonte); return (el.peso || f.peso) + ' ' + tam + 'px "' + f.fam.replace(/"/g, '') + '", ' + (f.reserva ? '"' + f.reserva.replace(/"/g, '') + '", ' : '') + 'Inter, "Segoe UI", Arial, sans-serif'; }
  // forte: a palavra entre asteriscos sai em negrito, na mesma cor. 1 = peso 800; número maior = o próprio peso (700)
  function forteCss(perfil, el, tam) { return fonteCss(perfil, { fonte: el.fonte, peso: el.forte > 1 ? el.forte : 800 }, tam); }
  // *palavra* sai na cor de destaque
  function pedacos(txt) { var o = [], on = false, i, l = String(txt).split(/(\*)/); for (i = 0; i < l.length; i++) { if (l[i] === '*') on = !on; else if (l[i]) o.push([l[i], on]); } return o; }
  M.semMarca = function (t) { return String(t || '').replace(/\*/g, ''); };
  function palavras(par) { var o = [], p = pedacos(par), i, j, w; for (i = 0; i < p.length; i++) { w = p[i][0].split(/(\s+)/); for (j = 0; j < w.length; j++) if (w[j]) o.push({ t: w[j], d: p[i][1], e: /^\s+$/.test(w[j]) }); } return o; }
  function medir(ctx, t, esp) { return ctx.measureText(t).width + (esp ? esp * t.length : 0); }
  function quebrar(ctx, txt, larg, esp, f1, f2) {
    var pars = String(txt).split('\n'), li = [], i, j, w, atual, lg, x, junto, larga = false;
    for (i = 0; i < pars.length; i++) {
      w = palavras(pars[i]); atual = []; lg = 0;
      for (j = 0; j < w.length; j++) {
        if (f2) ctx.font = w[j].d ? f2 : f1; x = medir(ctx, w[j].t, esp);
        if (w[j].e) { if (atual.length) { atual.push({ t: ' ', d: w[j].d, w: medir(ctx, esp ? w[j].t.slice(0, 4) : ' ', esp), e: 1 }); lg += atual[atual.length - 1].w; } continue; }
        junto = x; if (junto > larg + 0.5) larga = true;
        if (atual.length && lg + x > larg + 0.5 && atual[atual.length - 1].e) { while (atual.length && atual[atual.length - 1].e) lg -= atual.pop().w; li.push({ p: atual, w: lg }); atual = []; lg = 0; }
        atual.push({ t: w[j].t, d: w[j].d, w: x }); lg += x;
      }
      while (atual.length && atual[atual.length - 1].e) lg -= atual.pop().w;
      li.push({ p: atual, w: lg });
    }
    if (f2) ctx.font = f1; return { linhas: li, larga: larga };
  }
  // diminui a letra até caber na caixa; passou = nem no tamanho mínimo coube
  M.ajustar = function (ctx, perfil, el) {
    var f = M.fonte(perfil, el.fonte), txt = el.caixa || f.caixa ? String(el.txt || '').toUpperCase() : String(el.txt || ''), tam = (el.tam || 40) * (el.px ? 1 : f.escala), min = Math.max(el.min || 0, tam * 0.42), entre = el.entre || (el.fonte === 'titulo' ? 1.06 : 1.36), r, alt, esp;
    for (;;) {
      ctx.font = fonteCss(perfil, el, tam); esp = ((el.esp || 0) + f.esp) * tam; r = quebrar(ctx, txt, el.w, esp, ctx.font, el.forte ? forteCss(perfil, el, tam) : ''); alt = r.linhas.length * tam * entre;
      if ((!r.larga && alt <= el.h + 1) || tam <= min) break;
      tam = Math.max(min, tam * 0.95);
    }
    return { linhas: r.linhas, tam: tam, entre: entre, alt: alt, esp: esp, passou: r.larga || alt > el.h + tam * 0.25 };
  };
  // letra a letra, no mesmo lugar em que a palavra inteira a poria: somar as letras soltas invade o espaço seguinte
  function escreve(ctx, t, x, y, esp) { var i; if (!esp) { ctx.fillText(t, x, y); return; } for (i = 0; i < t.length; i++) ctx.fillText(t.charAt(i), x + (i ? ctx.measureText(t.slice(0, i)).width : 0) + esp * i, y); }
  function dTexto(ctx, el, P, perfil) {
    if (!String(el.txt || '').trim()) return;
    var a = M.ajustar(ctx, perfil, el), y = el.y, i, j, l, x, c = cor(P, el.cor || 'texto'), d = cor(P, el.cor2 || (el.cor === 'tinta' ? 'texto' : 'tinta')), f1 = ctx.font, f2 = el.forte ? forteCss(perfil, el, a.tam) : ''; if (f2) d = c;
    if (el.va === 'm') y += (el.h - a.alt) / 2; else if (el.va === 'b') y += el.h - a.alt;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    for (i = 0; i < a.linhas.length; i++) {
      l = a.linhas[i]; x = el.x + (el.al === 'c' ? (el.w - l.w) / 2 : el.al === 'r' ? el.w - l.w : 0);
      var cy = y + a.tam * a.entre * (i + 0.5);
      if (el.tarja && l.p.length) { ctx.fillStyle = cor(P, el.tarja); caixa(ctx, x - a.tam * 0.28, cy - a.tam * a.entre / 2 - 1, l.w + a.tam * 0.56, a.tam * a.entre + 2, el.raio || 0, rasgada(perfil) ? 'tblr' : ''); ctx.fill(); }
      if (el.contorno) { ctx.lineJoin = 'round'; ctx.lineWidth = a.tam * 0.16; ctx.strokeStyle = cor(P, el.contorno); }
      for (j = 0; j < l.p.length; j++) {
        if (el.contorno && !l.p[j].e) ctx.strokeText(l.p[j].t, x, cy + a.tam * 0.04);
        ctx.fillStyle = l.p[j].d ? d : c; if (f2) ctx.font = l.p[j].d ? f2 : f1;
        if (el.vazado) { ctx.lineWidth = Math.max(2, a.tam * 0.025); ctx.strokeStyle = ctx.fillStyle; ctx.strokeText(l.p[j].t, x, cy + a.tam * 0.04); }
        else escreve(ctx, l.p[j].t, x, cy + a.tam * 0.04, a.esp);
        x += l.p[j].w;
      }
    }
  }

  // ---------- cardápio: "# Seção", "Prato | descrição | R$ 00" ----------
  M.lerCardapio = function (txt) {
    return String(txt || '').split('\n').map(function (l) {
      l = l.trim(); if (!l) return null; if (l.charAt(0) === '#') return { sec: l.replace(/^#+\s*/, '') };
      var p = l.split('|').map(function (s) { return s.trim(); }); return { nome: p[0], desc: p.length > 2 ? p[1] : (p.length === 2 && !/^(R\$|\d)/.test(p[1]) ? p[1] : ''), preco: p.length > 2 ? p[2] : (p.length === 2 && /^(R\$|\d)/.test(p[1]) ? p[1] : '') };
    }).filter(function (x) { return x; });
  };
  M.ajustarCardapio = function (ctx, perfil, el) {
    var it = M.lerCardapio(el.txt), k = el.tam || 40, min = k * 0.36, r, i, y, x, a, cx = el.al === 'c';
    for (;;) {
      r = []; y = 0;
      for (i = 0; i < it.length; i++) {
        x = it[i];
        if (x.sec) { if (y) y += k * 0.7; a = { fonte: 'titulo', txt: x.sec, x: 0, y: y, w: el.w, h: 1e5, tam: k * 1.25, cor: 'tinta', al: el.al }; a.r = M.ajustar(ctx, perfil, a); r.push(a); y += a.r.alt + k * 0.3; continue; }
        var wp = 0; if (x.preco && !cx) { var fp = M.fonte(perfil, 'titulo'); ctx.font = fonteCss(perfil, { fonte: 'titulo' }, k * 1.1 * fp.escala); wp = medir(ctx, fp.caixa ? x.preco.toUpperCase() : x.preco, fp.esp * k * 1.1 * fp.escala) + k * 0.6; r.push({ fonte: 'titulo', txt: x.preco, x: el.w - wp, y: y, w: wp, h: k * 1.6, tam: k * 1.1, cor: 'tinta', al: 'r' }); }
        a = { fonte: 'texto', peso: 700, txt: x.nome + (cx && x.preco ? '  *' + x.preco + '*' : ''), x: 0, y: y, w: el.w - wp, h: 1e5, tam: k, cor: 'texto', al: el.al, entre: 1.25 }; a.r = M.ajustar(ctx, perfil, a); r.push(a); y += a.r.alt;
        if (x.desc) { a = { fonte: 'texto', txt: x.desc, x: 0, y: y, w: el.w - (cx ? 0 : wp * 0.5), h: 1e5, tam: k * 0.78, cor: 'apoio', al: el.al, entre: 1.3 }; a.r = M.ajustar(ctx, perfil, a); r.push(a); y += a.r.alt; }
        y += k * 0.55;
      }
      y -= k * 0.55;
      if (y <= el.h || k <= min) return { itens: r, alt: y, tam: k, passou: y > el.h + 2 };
      k = Math.max(min, k * 0.95);
    }
  };
  function dCardapio(ctx, el, P, perfil) {
    var a = M.ajustarCardapio(ctx, perfil, el), dy = el.va === 'm' ? Math.max(0, (el.h - a.alt) / 2) : 0;
    a.itens.forEach(function (t) { var n = {}, k; for (k in t) n[k] = t[k]; n.x += el.x; n.y += el.y + dy; n.h = t.r ? t.r.alt + 1 : t.h; dTexto(ctx, n, P, perfil); });
  }

  // ---------- formas ----------
  function rasgada(perfil) { return !!(perfil && perfil.estilo && perfil.estilo.borda === 'rasgada'); }
  // lados rasgados como papel (t cima, r direita, b baixo, l esquerda); o mesmo lugar rasga sempre igual, para o contínuo emendar
  // passo = tamanho de cada dente; sem ele, dentes curtos
  function rasga(ctx, x, y, w, h, lados, passo) {
    var r = sorte(Math.round(Math.abs(x) * 7 + Math.abs(y) * 3 + w + h) % 9973 + 1), a = Math.max(3, Math.min(Math.min(w, h) * 0.07, 24));
    function lado(x0, y0, x1, y1, nx, ny, on) { if (!on) { ctx.lineTo(x1, y1); return; } var n = Math.max(6, Math.round((Math.abs(x1 - x0) + Math.abs(y1 - y0)) / (passo || a * 0.9 + 3))), d = 0.5, i, f; for (i = 1; i <= n; i++) { d = Math.max(0, Math.min(1, d + (r() - 0.5) * 0.8)); f = i === n ? 0 : (d * 0.75 + r() * 0.25) * a; ctx.lineTo(x0 + (x1 - x0) * i / n + nx * f, y0 + (y1 - y0) * i / n + ny * f); } }
    function tem(l) { return lados.indexOf(l) >= 0; }
    ctx.beginPath(); ctx.moveTo(x, y); lado(x, y, x + w, y, 0, 1, tem('t')); lado(x + w, y, x + w, y + h, -1, 0, tem('r')); lado(x + w, y + h, x, y + h, 0, -1, tem('b')); lado(x, y + h, x, y, 1, 0, tem('l')); ctx.closePath();
  }
  // na marca de borda rasgada, canto arredondado e botão comprido viram papel rasgado; círculo e arco continuam
  function rasgoDe(el, perfil) { if (el.rasgo) return el.rasgo; if (!rasgada(perfil) || el.contorno) return ''; return typeof el.raio === 'number' && el.raio > 0 || el.raio === 'c' && el.w > el.h * 2 ? 'tblr' : ''; }
  // textura do fundo: mancha e grão, feita uma vez e repetida sem emenda. escuro = parede queimada, claro = papel, grao = papel sem mancha
  var TEX = {};
  function textura(tipo) {
    if (TEX[tipo] !== undefined) return TEX[tipo]; TEX[tipo] = null;
    var W = 432, H = 540, c = document.createElement('canvas'), g, im, r = sorte(tipo === 'escuro' ? 31 : 77), oit = tipo === 'escuro' ? [[5, 0.3], [14, 0.28], [36, 0.24], [108, 0.18]] : [[3, 0.3], [18, 0.25], [54, 0.25], [108, 0.2]], i, x, y, k; c.width = W; c.height = H; g = c.getContext('2d'); if (!g.createImageData) return null;
    oit = oit.map(function (o) { var t = [], n = o[0] * o[0]; for (i = 0; i < n; i++) t.push(r()); return { n: o[0], p: o[1], t: t }; }); im = g.createImageData(W, H);
    function v(o, fx, fy) { var a = fx * o.n, b = fy * o.n, x0 = Math.floor(a), y0 = Math.floor(b), u = a - x0, w = b - y0, x1 = (x0 + 1) % o.n, y1 = (y0 + 1) % o.n; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); return (o.t[y0 * o.n + x0] * (1 - u) + o.t[y0 * o.n + x1] * u) * (1 - w) + (o.t[y1 * o.n + x0] * (1 - u) + o.t[y1 * o.n + x1] * u) * w; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var s = 0.5; if (tipo !== 'grao') for (s = 0, k = 0; k < oit.length; k++) s += v(oit[k], x / W, y / H) * oit[k].p; s = (s - 0.5) * 2.4 + (tipo === 'grao' ? (Math.random() - 0.5) * 0.9 : 0) + (Math.random() - 0.5) * (tipo === 'escuro' ? 0.22 : 0.5); i = (y * W + x) * 4; if (tipo === 'escuro') { im.data[i] = s > 0 ? 176 : 0; im.data[i + 1] = s > 0 ? 138 : 0; im.data[i + 2] = s > 0 ? 118 : 0; im.data[i + 3] = Math.min(150, s > 0 ? s * 62 : -s * 130); } else { im.data[i] = s > 0 ? 92 : 255; im.data[i + 1] = s > 0 ? 66 : 255; im.data[i + 2] = s > 0 ? 38 : 255; im.data[i + 3] = Math.min(80, Math.abs(s) * 34); } }
    g.putImageData(im, 0, 0); return (TEX[tipo] = c);
  }
  function dTextura(ctx, el, P) { var t = textura(el.grao ? 'grao' : lum(cor(P, el.cor)) < 0.3 ? 'escuro' : 'claro'), w = el.h * 0.8, x; if (!t) return; if (el.cor === 'destaque' || P.fundo === P.marca) ctx.globalAlpha *= 0.45; for (x = el.x; x < el.x + el.w; x += w) ctx.drawImage(t, 0, 0, t.width, t.height, x, el.y, w + 0.5, el.h); }
  function caixa(ctx, x, y, w, h, r, rasgo, passo) {
    if (rasgo) { rasga(ctx, x, y, w, h, rasgo, passo); return; }
    var q = r instanceof Array ? r : [r, r, r, r], m = Math.min(w, h) / 2; q = q.map(function (v) { return Math.max(0, Math.min(v || 0, m)); });
    ctx.beginPath(); ctx.moveTo(x + q[0], y); ctx.lineTo(x + w - q[1], y); ctx.arcTo(x + w, y, x + w, y + q[1], q[1]); ctx.lineTo(x + w, y + h - q[2]); ctx.arcTo(x + w, y + h, x + w - q[2], y + h, q[2]); ctx.lineTo(x + q[3], y + h); ctx.arcTo(x, y + h, x, y + h - q[3], q[3]); ctx.lineTo(x, y + q[0]); ctx.arcTo(x, y, x + q[0], y, q[0]); ctx.closePath();
  }
  function sorte(n) { var s = (n || 1) * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  // pincelada: faixa de bordas irregulares, sempre igual para a mesma semente
  function pincel(ctx, el, w, h) {
    var r = sorte(el.sem || 7), n = Math.max(10, Math.round(w / 26)), i, a = Math.min(h * 0.22, 26);
    ctx.beginPath(); ctx.moveTo(0, h * 0.3 + r() * h * 0.3);
    for (i = 1; i < n; i++) ctx.lineTo(w * i / n, r() * a);
    ctx.lineTo(w, h * 0.18 + r() * h * 0.2); ctx.lineTo(w - r() * 18, h * 0.6);
    for (i = n; i > 0; i--) ctx.lineTo(w * i / n - r() * 10, h - r() * a);
    ctx.lineTo(r() * 14, h * 0.7); ctx.closePath();
  }
  function dIcone(ctx, nome, x, y, w, h, c, esp) {
    var ic = IC[nome]; if (!ic || typeof Path2D === 'undefined') return;
    var s = Math.min(w, h) / 100; ctx.save(); ctx.translate(x + (w - 100 * s) / 2, y + (h - 100 * s) / 2); ctx.scale(s, s); ctx.strokeStyle = c; ctx.lineWidth = esp || 6.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ic.d.forEach(function (d) { ctx.stroke(new Path2D(d)); }); ctx.restore();
  }
  M.icone = dIcone;
  // desenho oficial em vetor: partes = perfil.vetor.simbolo, .nome ou .frase, dentro da caixa pedida
  function dVetor(ctx, v, x, y, s, c) { if (typeof Path2D === 'undefined') return; ctx.save(); ctx.translate(x - v.x * s, y - v.y * s); ctx.scale(s, s); ctx.fillStyle = c; v.d.forEach(function (d) { ctx.fill(new Path2D(d)); }); ctx.restore(); }
  // 'marca' = o símbolo da marca, seja qual for; o ícone que é o símbolo também sai com o desenho oficial
  function dSimbolo(ctx, perfil, nome, x, y, w, h, c, esp) {
    var v = perfil.vetor && perfil.vetor.simbolo, s; if (v && (nome === 'marca' || nome === perfil.simbolo)) { s = Math.min(w / v.w, h / v.h); dVetor(ctx, v, x + (w - v.w * s) / 2, y + (h - v.h * s) / 2, s, c); return; }
    dIcone(ctx, nome === 'marca' ? perfil.simbolo || perfil.icones && perfil.icones[0] || 'estrela' : nome, x, y, w, h, c, esp);
  }
  function dFoto(ctx, el, P, R, perfil, semCam) {
    var rg = rasgoDe(el, perfil), im = el.foto && R && R.fotos && R.fotos[el.foto], w = el.w, h = el.h, m = Math.min(w, h);
    ctx.save(); if (el.moldura) { ctx.fillStyle = cor(P, el.moldura); var b = m * 0.045; caixa(ctx, el.x - b, el.y - b, w + 2 * b, h + (el.pe ? m * 0.2 : 2 * b), 4); ctx.fill(); }
    if (el.raio === 'c') caixa(ctx, el.x, el.y, w, h, m / 2); else if (el.raio === 'arco') caixa(ctx, el.x, el.y, w, h, [m / 2, m / 2, 0, 0]); else caixa(ctx, el.x, el.y, w, h, el.raio || 0, rg, el.passo);
    ctx.clip();
    if (im && im.width) {
      var z = Math.max(w / im.width, h / im.height) * (el.zoom || 1), iw = im.width * z, ih = im.height * z;
      ctx.drawImage(im, el.x + (w - iw) / 2 + (el.dx || 0) * (iw - w) / 2, el.y + (h - ih) / 2 + (el.dy || 0) * (ih - h) / 2, iw, ih);
    } else {
      var g = ctx.createLinearGradient(el.x, el.y, el.x + w * 0.4, el.y + h); g.addColorStop(0, M.mistura(P.escuro, P.claro, 0.2)); g.addColorStop(1, M.mistura(P.escuro, P.marca, 0.42)); ctx.fillStyle = g; ctx.fillRect(el.x, el.y, w, h);
      var q = lado(m); if (!semCam) { ctx.globalAlpha *= 0.5; dIcone(ctx, 'camera', el.x + (w - q) / 2, el.y + (h - q) / 2, q, q, P.claro); ctx.globalAlpha /= 0.5; }
    }
    if (el.escurece) { ctx.fillStyle = 'rgba(0,0,0,' + el.escurece + ')'; ctx.fillRect(el.x, el.y, w, h); }
    ctx.restore();
  }
  function lado(m) { return Math.min(m * 0.22, 150); }
  // a câmera do lugar vazio some quando outra parte passa por cima dela (foto de fundo com texto)
  M.cameraCoberta = function (els, i) { var f = els[i], q = lado(Math.min(f.w, f.h)) / 2 + 12, cx = f.x + f.w / 2, cy = f.y + f.h / 2; return els.slice(i + 1).some(function (e) { return /^[tmilfrb]$/.test(e.k) && !(/^[tm]$/.test(e.k) && !e.txt) && e.x < cx + q && e.x + e.w > cx - q && e.y < cy + q && e.y + e.h > cy - q; }); };
  function rgba(c, a) { var h = hex(c) || [0, 0, 0]; return 'rgba(' + h.join(',') + ',' + a + ')'; }

  // ---------- um elemento ----------
  M.desenharEl = function (ctx, el, perfil, R, semCam) {
    var P = M.paleta(perfil, el.e), g, i, j, c;
    ctx.save(); if (el.op !== undefined) ctx.globalAlpha = el.op;
    if (el.rot) { ctx.translate(el.x + el.w / 2, el.y + el.h / 2); ctx.rotate(el.rot * Math.PI / 180); ctx.translate(-el.x - el.w / 2, -el.y - el.h / 2); }
    if (el.k === 't') dTexto(ctx, el, P, perfil);
    else if (el.k === 'm') dCardapio(ctx, el, P, perfil);
    else if (el.k === 'f') dFoto(ctx, el, P, R, perfil, semCam);
    else if (el.k === 'r') {
      caixa(ctx, el.x, el.y, el.w, el.h, el.raio === 'c' ? 1e5 : el.raio || 0, rasgoDe(el, perfil), el.passo);
      if (el.contorno) { ctx.lineWidth = el.contorno; ctx.strokeStyle = cor(P, el.cor); if (el.traco) ctx.setLineDash([el.traco, el.traco]); ctx.stroke(); } else { ctx.fillStyle = cor(P, el.cor); ctx.fill(); if (el.trava && el.op === undefined && perfil.estilo && perfil.estilo.textura) { if (el.rasgo || el.rot) ctx.clip(); dTextura(ctx, el, P); } }
    } else if (el.k === 'b') { ctx.translate(el.x, el.y); pincel(ctx, el, el.w, el.h); ctx.fillStyle = cor(P, el.cor); ctx.fill(); }
    else if (el.k === 'g') {
      g = el.dir === 'h' ? ctx.createLinearGradient(el.x, 0, el.x + el.w, 0) : ctx.createLinearGradient(0, el.y, 0, el.y + el.h); c = cor(P, el.cor);
      if (el.inv) { g.addColorStop(0, rgba(c, el.forca || 0.95)); g.addColorStop(1, rgba(c, 0)); } else { g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.62, rgba(c, (el.forca || 0.95) * 0.86)); g.addColorStop(1, rgba(c, el.forca || 0.95)); }
      ctx.fillStyle = g; ctx.fillRect(el.x, el.y, el.w, el.h);
    } else if (el.k === 'i') dSimbolo(ctx, perfil, el.ic, el.x, el.y, el.w, el.h, cor(P, el.cor || 'tinta'), el.esp);
    else if (el.k === 'o') {
      var l = el.ics && el.ics.length ? el.ics : perfil.icones && perfil.icones.length ? perfil.icones : ['estrela'], ps = el.passo || 180, t = ps * 0.5, n = 0; ctx.beginPath(); ctx.rect(el.x, el.y, el.w, el.h); ctx.clip();
      for (j = 0; j * ps < el.h + ps; j++) for (i = 0; i * ps < el.w + ps; i++) dSimbolo(ctx, perfil, l[(n++ + j) % l.length], el.x + i * ps - (j % 2 ? ps / 2 : 0) + ps * 0.1, el.y + j * ps + ps * 0.1, t, t, cor(P, el.cor || 'texto'), 6);
    } else if (el.k === 'l') dLogo(ctx, el, P, perfil, R);
    ctx.restore();
  };
  // logo em PNG da marca; sem ele, o nome escrito com a fonte do título
  function dLogo(ctx, el, P, perfil, R) {
    var claroEmCima = lum(P.fundo) < 0.3, im = R && (claroEmCima ? R.logo : R.logoEscura || R.logo), s;
    if (im && im.width) { s = Math.min(el.w / im.width, el.h / im.height); ctx.drawImage(im, el.x + (el.al === 'c' ? (el.w - im.width * s) / 2 : el.al === 'r' ? el.w - im.width * s : 0), el.y + (el.h - im.height * s) / 2, im.width * s, im.height * s); return; }
    // com vetor: baixa = só o nome; média = nome e frase; alta = símbolo em cima do nome, como manda o manual. el.cor = numa cor só
    var v = perfil.vetor; if (v && v.nome) {
      var c1 = el.cor ? cor(P, el.cor) : P.fundo === P.marca ? P.texto : P.tinta, c2 = el.cor ? cor(P, el.cor) : P.texto, ps = [[v.nome, 0, c2]], alto = v.nome.h, vx = v.nome.x, vw = v.nome.w, dy = 0;
      if (v.frase && (el.h >= 250 || el.h >= 110 && el.h < 150)) { ps.push([v.frase, v.frase.y - v.nome.y, c2]); alto = v.frase.y + v.frase.h - v.nome.y; }
      if (v.simbolo && el.h >= 150) { dy = v.simbolo.h * 1.17; alto += dy; }
      s = Math.min(el.w / vw, el.h / alto); var lx = el.x + (el.al === 'c' ? (el.w - vw * s) / 2 : el.al === 'r' ? el.w - vw * s : 0), ly = el.y + (el.h - alto * s) / 2;
      ps.forEach(function (q) { dVetor(ctx, q[0], lx + (q[0].x - vx) * s, ly + (dy + q[1]) * s, s, q[2]); }); if (dy) dVetor(ctx, v.simbolo, lx + (vw - v.simbolo.w) / 2 * s, ly, s, c1); return;
    }
    var ic = perfil.simbolo && IC[perfil.simbolo] ? perfil.simbolo : '', nome = perfil.nome || 'Sua marca', tam = el.h * 0.62, f = { fonte: 'titulo', txt: nome, caixa: 1 };
    ctx.font = fonteCss(perfil, f, tam); var w = ctx.measureText(nome.toUpperCase()).width, wi = ic ? el.h * 1.12 : 0; if (w + wi > el.w) { tam *= el.w / (w + wi); wi *= el.w / (w + wi); ctx.font = fonteCss(perfil, f, tam); w = ctx.measureText(nome.toUpperCase()).width; }
    var x = el.x + (el.al === 'c' ? (el.w - w - wi) / 2 : el.al === 'r' ? el.w - w - wi : 0); if (ic) dIcone(ctx, ic, x, el.y, wi * 0.88, el.h, P.tinta, 7.5);
    ctx.fillStyle = P.texto; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nome.toUpperCase(), x + wi, el.y + el.h / 2 + tam * 0.05);
  }

  // ---------- página ----------
  M.daPagina = function (peca, pag) { return peca.els.filter(function (e) { return peca.continuo ? e.x + e.w > pag * peca.w - 60 && e.x < (pag + 1) * peca.w + 60 : (e.p || 0) === pag; }); };
  M.pagina = function (ctx, peca, perfil, pag, esc, R) {
    perfil = M.perfilDa(peca, perfil);
    ctx.save(); ctx.scale(esc, esc); ctx.beginPath(); ctx.rect(0, 0, peca.w, peca.h); ctx.clip();
    if (peca.continuo) ctx.translate(-pag * peca.w, 0);
    M.daPagina(peca, pag).forEach(function (e, i, l) { M.desenharEl(ctx, e, perfil, R, e.k === 'f' && !e.foto && M.cameraCoberta(l, i)); });
    ctx.restore();
  };
  M.canvas = function (peca, perfil, pag, esc, R) { var c = document.createElement('canvas'); c.width = Math.round(peca.w * esc); c.height = Math.round(peca.h * esc); M.pagina(c.getContext('2d'), peca, perfil, pag, esc, R); return c; };
  M.fotosDe = function (peca) { return peca.els.filter(function (e) { return e.k === 'f'; }); };
  M.copia = function (o) { return JSON.parse(JSON.stringify(o)); };
  // troca {nome}, {arroba}... pelos dados do perfil; o que o perfil não tem fica visível entre colchetes
  var FALTA = { nome: 'nome da marca', arroba: '@perfil', endereco: 'endereço', cidade: 'cidade', horario: 'horário', telefone: 'telefone', site: 'site', frase: 'frase da marca' };
  M.preencher = function (t, perfil) { return String(t).replace(/\{(\w+)\}/g, function (a, k) { return perfil && perfil[k] ? perfil[k] : FALTA[k] ? '[' + FALTA[k] + ']' : a; }); };

  // peça ou modelo vindo de fora (Claude, arquivo): só entra o que o motor conhece, com números dentro do papel
  M.validar = function (p) {
    if (!p || typeof p !== 'object' || !(p.els instanceof Array)) return null;
    function n(v, a, b, d) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
    var o = { v: 1, nome: String(p.nome || 'Modelo').slice(0, 80), tipo: String(p.tipo || 'post').slice(0, 20), w: Math.round(n(p.w, 200, 4000, 1080)), h: Math.round(n(p.h, 200, 4000, 1350)), n: Math.round(n(p.n, 1, 20, 1)), continuo: p.continuo ? 1 : 0, els: [] }, tot = o.w * (o.continuo ? o.n : 1), ok = /^(#[0-9a-f]{6}|[a-z0-9]{3,10})$/i;
    if (p.vazado) o.vazado = 1; if (p.jogo === 'modelo' || M.jogos().some(function (q) { return q[0] === p.jogo; })) o.jogo = p.jogo; if (p.letras && M.arrumaLetras(p.letras) === p.letras) o.letras = p.letras; if (p.mm instanceof Array && p.mm.length === 2) o.mm = [n(p.mm[0], 20, 1000, 210), n(p.mm[1], 20, 1000, 297)]; if (p.porFolha) o.porFolha = Math.round(n(p.porFolha, 1, 12, 1)); if (p.grupo) o.grupo = String(p.grupo).slice(0, 40); if (p.legenda) o.legenda = String(p.legenda).slice(0, 4000); if (p.perfil) o.perfil = String(p.perfil).replace(/[^\w-]/g, '').slice(0, 60); if (p.id) o.id = String(p.id).replace(/[^\w-]/g, '').slice(0, 60); if (p.ger && typeof p.ger === 'object') o.ger = p.ger; if (p.alt) o.alt = +p.alt || 0;
    p.els.slice(0, 400).forEach(function (e) {
      if (!e || !M.TIPOS[e.k]) return; var x = { k: e.k, x: n(e.x, -tot, tot * 2, 0), y: n(e.y, -o.h, o.h * 2, 0), w: n(e.w, 2, tot * 2, 100), h: n(e.h, 2, o.h * 2, 100) }, k;
      if (!o.continuo) x.p = Math.round(n(e.p, 0, o.n - 1, 0));
      ['tam', 'min', 'peso', 'entre', 'esp', 'rot', 'op', 'zoom', 'dx', 'dy', 'escurece', 'contorno', 'forca', 'passo', 'sem', 'traco', 'caixa', 'vazado', 'pe', 'inv', 'forte', 'px', 'grao', 'trava'].forEach(function (c) { if (typeof e[c] === 'number' && isFinite(e[c])) x[c] = e[c]; else if (e[c] === true) x[c] = 1; });
      ['cor', 'cor2', 'tarja', 'moldura'].forEach(function (c) { if (typeof e[c] === 'string' && ok.test(e[c])) x[c] = e[c]; }); if (e.k === 't' && typeof e.contorno === 'string' && ok.test(e.contorno)) x.contorno = e.contorno;
      if (M.ESQ[e.e]) x.e = e.e; if (e.fonte === 'titulo') x.fonte = 'titulo'; if (/^[tblr]{1,4}$/.test(e.rasgo || '')) x.rasgo = e.rasgo; if (/^[lcr]$/.test(e.al)) x.al = e.al; if (/^[tmb]$/.test(e.va)) x.va = e.va; if (e.dir === 'h') x.dir = 'h';
      if (typeof e.raio === 'number') x.raio = n(e.raio, 0, 4000, 0); else if (e.raio === 'c' || e.raio === 'arco') x.raio = e.raio;
      if (e.k === 't' || e.k === 'm') x.txt = String(e.txt === undefined ? '' : e.txt).slice(0, 6000); if (e.id) x.id = String(e.id).slice(0, 30);
      if (e.k === 'f') x.foto = /^[\w-]{1,60}$/.test(e.foto || '') ? e.foto : ''; if (e.k === 'i') { if (!IC[e.ic] && e.ic !== 'marca') return; x.ic = e.ic; } if (e.k === 'o' && e.ics instanceof Array) x.ics = e.ics.filter(function (i) { return IC[i] || i === 'marca'; });
      if (x.tam) x.tam = Math.max(6, Math.min(1200, x.tam)); if (x.op !== undefined) x.op = Math.max(0, Math.min(1, x.op)); o.els.push(x);
    });
    return o.els.length ? o : null;
  };

  // ---------- arquivos (texto binário: um caractere por byte) ----------
  function u8(s) { return unescape(encodeURIComponent(s)); }
  function s16(v) { return String.fromCharCode(v & 255, (v >>> 8) & 255); } function s32(v) { return s16(v & 65535) + s16(v >>> 16); }
  var TAB; function crc(s) { var i, k, c; if (!TAB) { TAB = []; for (i = 0; i < 256; i++) { c = i; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TAB.push(c >>> 0); } } c = -1; for (i = 0; i < s.length; i++) c = TAB[(c ^ s.charCodeAt(i)) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
  M.zip = function (arqs) {   // [[nome, texto binário]]
    var o = [], dir = [], pos = 0, i, n, d, c, cab;
    for (i = 0; i < arqs.length; i++) { n = u8(arqs[i][0]); d = arqs[i][1]; c = crc(d); cab = s16(20) + s16(0x800) + s16(0) + s16(0) + s16(0x21) + s32(c) + s32(d.length) + s32(d.length) + s16(n.length) + s16(0); o.push('PK\x03\x04' + cab + n, d); dir.push('PK\x01\x02' + s16(20) + cab + s16(0) + s16(0) + s16(0) + s32(0) + s32(pos) + n); pos += 30 + n.length + d.length; }
    d = dir.join(''); return o.join('') + d + 'PK\x05\x06' + s16(0) + s16(0) + s16(arqs.length) + s16(arqs.length) + s32(d.length) + s32(pos) + s16(0);
  };
  M.deB64 = function (u) { return atob(String(u).replace(/^data:[^,]*,/, '')); };
  // letras do PDF (WinAnsi): o texto vai invisível por cima da imagem, para poder copiar e buscar
  function winAnsi(t) { return String(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2022/g, '\xB7').replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/([\\()])/g, '\\$1'); }
  // paginas: [{jpg: texto binário, pw, ph (pixels), w, h (pontos), textos: [{t, x, y, tam}], linhas: [[x1,y1,x2,y2]]}] ; várias imagens: imgs [{jpg,pw,ph,x,y,w,h,gira}]
  M.pdf = function (paginas, titulo) {
    var obj = [], out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', pos = [], kids = [], i; function novo(s) { obj.push(s); return obj.length; }
    novo('<< /Type /Catalog /Pages 2 0 R >>'); novo(''); novo('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    var vistas = [];
    paginas.forEach(function (p) {
      var ims = p.imgs || [{ jpg: p.jpg, pw: p.pw, ph: p.ph, x: 0, y: 0, w: p.w, h: p.h }], c = '', nomes = '';
      ims.forEach(function (m, j) {
        var id = 0, v; for (v = 0; v < vistas.length; v++) if (vistas[v][0] === m.jpg) id = vistas[v][1];
        if (!id) { id = novo('<< /Type /XObject /Subtype /Image /Width ' + m.pw + ' /Height ' + m.ph + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + m.jpg.length + ' >>\nstream\n' + m.jpg + '\nendstream'); vistas.push([m.jpg, id]); }
        nomes += '/I' + j + ' ' + id + ' 0 R '; c += 'q ' + [m.w, 0, 0, m.h, m.x, p.h - m.y - m.h].map(num).join(' ') + ' cm /I' + j + ' Do Q\n';
      });
      if (p.linhas && p.linhas.length) { c += 'q 0.35 w 0.45 G\n'; p.linhas.forEach(function (l) { c += num(l[0]) + ' ' + num(p.h - l[1]) + ' m ' + num(l[2]) + ' ' + num(p.h - l[3]) + ' l S\n'; }); c += 'Q\n'; }
      if (p.textos && p.textos.length) { c += 'BT 3 Tr\n'; p.textos.forEach(function (t) { c += '/F1 ' + num(t.tam) + ' Tf 1 0 0 1 ' + num(t.x) + ' ' + num(p.h - t.y) + ' Tm (' + winAnsi(t.t) + ') Tj\n'; }); c += 'ET\n'; }
      var ct = novo('<< /Length ' + c.length + ' >>\nstream\n' + c + '\nendstream');
      kids.push(novo('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + num(p.w) + ' ' + num(p.h) + '] /Contents ' + ct + ' 0 R /Resources << /Font << /F1 3 0 R >> /XObject << ' + nomes + '>> >> >>'));
    });
    obj[1] = '<< /Type /Pages /Count ' + kids.length + ' /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] >>';
    var inf = novo('<< /Title (' + winAnsi(titulo || '') + ') /Producer (Central Post) >>'), partes = [out], t = out.length;
    for (i = 0; i < obj.length; i++) { pos.push(t); var s = (i + 1) + ' 0 obj\n' + obj[i] + '\nendobj\n'; partes.push(s); t += s.length; }
    var x = 'xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n'; for (i = 0; i < pos.length; i++) x += ('0000000000' + pos[i]).slice(-10) + ' 00000 n \n';
    partes.push(x + 'trailer\n<< /Size ' + (obj.length + 1) + ' /Root 1 0 R /Info ' + inf + ' 0 R >>\nstartxref\n' + t + '\n%%EOF'); return partes.join('');
  };
  function num(v) { return String(Math.round(v * 100) / 100); }
  // cada linha de texto da página, para a camada invisível do PDF
  M.textosDaPagina = function (peca, perfil, pag, fator) {
    perfil = M.perfilDa(peca, perfil);
    var ctx = document.createElement('canvas').getContext('2d'), o = [], dx = peca.continuo ? pag * peca.w : 0;
    function um(el) { var a = M.ajustar(ctx, perfil, el), y = el.y + (el.va === 'm' ? (el.h - a.alt) / 2 : el.va === 'b' ? el.h - a.alt : 0); a.linhas.forEach(function (l, i) { var s = l.p.map(function (q) { return q.t; }).join(''); if (s) o.push({ t: s, x: (el.x - dx + (el.al === 'c' ? (el.w - l.w) / 2 : el.al === 'r' ? el.w - l.w : 0)) * fator, y: (y + a.tam * a.entre * (i + 0.5) + a.tam * 0.35) * fator, tam: a.tam * fator }); }); }
    M.daPagina(peca, pag).forEach(function (e) {
      if (e.k === 't' && e.txt && !e.rot) um(e);
      if (e.k === 'm') { var a = M.ajustarCardapio(ctx, perfil, e), dy = e.va === 'm' ? Math.max(0, (e.h - a.alt) / 2) : 0; a.itens.forEach(function (t) { var n = M.copia(t); delete n.r; n.x += e.x; n.y += e.y + dy; um(n); }); }
    }); return o;
  };
  function jpgDe(peca, perfil, pag, esc, R, q) { var c = M.canvas(peca, perfil, pag, esc, R); return { jpg: M.deB64(c.toDataURL('image/jpeg', q || 0.93)), pw: c.width, ph: c.height }; }
  M.pdfDaPeca = function (peca, perfil, R) {
    var pg = [], i, wpt = peca.mm ? peca.mm[0] * 72 / 25.4 : peca.w * 0.75, f = wpt / peca.w, j;
    for (i = 0; i < peca.n; i++) { j = jpgDe(peca, perfil, i, peca.w < 1600 ? 1.5 : 1, R); pg.push({ jpg: j.jpg, pw: j.pw, ph: j.ph, w: wpt, h: peca.h * f, textos: M.textosDaPagina(peca, perfil, i, f) }); }
    return M.pdf(pg, peca.nome);
  };
  // folha A4 com várias cópias iguais para recortar: escolhe em pé ou deitada, o que couber mais; q = quantas a pessoa quer (0 = o máximo)
  M.arranjo = function (mm, q) {
    var marg = 6, melhorA = null; [[210, 297], [297, 210]].forEach(function (f) { var c = Math.floor((f[0] - 2 * marg + 0.01) / mm[0]), l = Math.floor((f[1] - 2 * marg + 0.01) / mm[1]), n = c * l; if (n && (!melhorA || n > melhorA.n)) melhorA = { fw: f[0], fh: f[1], c: c, l: l, n: n }; });
    if (!melhorA) return null; if (q && q < melhorA.n) melhorA.n = q; melhorA.x0 = (melhorA.fw - melhorA.c * mm[0]) / 2; melhorA.y0 = (melhorA.fh - melhorA.l * mm[1]) / 2; return melhorA;
  };
  // mm = peça igual repetida; com várias páginas (plaquinhas), uma de cada na mesma folha. Igual = 1: uma folha para cada página
  M.pdfFolha = function (peca, perfil, R, q, igual) {
    var mm = peca.mm || [97, 140], a = M.arranjo(mm, q), k = 72 / 25.4, pg = [], i, base = [], f = mm[0] * k / peca.w, folhas; if (!a) return M.pdfDaPeca(peca, perfil, R);
    for (i = 0; i < peca.n; i++) base.push({ j: jpgDe(peca, perfil, i, 1, R), tx: M.textosDaPagina(peca, perfil, i, f) });
    folhas = igual || peca.n === 1 ? peca.n : Math.ceil(peca.n / a.n);
    for (i = 0; i < folhas; i++) {
      var im = [], li = [], tx = [], n, c, l;
      for (n = 0; n < a.n; n++) {
        var b = base[igual || peca.n === 1 ? i : (i * a.n + n) % peca.n], x = (a.x0 + (n % a.c) * mm[0]) * k, y = (a.y0 + Math.floor(n / a.c) * mm[1]) * k;
        im.push({ jpg: b.j.jpg, pw: b.j.pw, ph: b.j.ph, x: x, y: y, w: mm[0] * k, h: mm[1] * k }); b.tx.forEach(function (t) { tx.push({ t: t.t, x: t.x + x, y: t.y + y, tam: t.tam }); });
      }
      for (c = 0; c <= a.c; c++) { var lx = (a.x0 + c * mm[0]) * k; li.push([lx, (a.y0 - 5) * k, lx, (a.y0 - 1) * k], [lx, (a.y0 + a.l * mm[1] + 1) * k, lx, (a.y0 + a.l * mm[1] + 5) * k]); }
      for (l = 0; l <= a.l; l++) { var ly = (a.y0 + l * mm[1]) * k; li.push([(a.x0 - 5) * k, ly, (a.x0 - 1) * k, ly], [(a.x0 + a.c * mm[0] + 1) * k, ly, (a.x0 + a.c * mm[0] + 5) * k, ly]); }
      pg.push({ imgs: im, w: a.fw * k, h: a.fh * k, linhas: li, textos: tx });
    }
    return M.pdf(pg, peca.nome);
  };

  // ---------- PowerPoint: texto e formas editáveis; foto, ícone, degradê e logo viram imagem ----------
  var XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', OD = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006/', NS = ' xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="' + OD + '" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  function x(s) { return String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rels(l) { return XML + '<Relationships xmlns="' + PK + 'relationships">' + l.map(function (r, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + (r[0].indexOf('http') === 0 ? r[0] : OD + '/' + r[0]) + '" Target="' + r[1] + '"/>'; }).join('') + '</Relationships>'; }
  M.pptx = function (peca, perfil, R) {
    perfil = M.perfilDa(peca, perfil);
    if (perfil.estilo && perfil.estilo.textura) { var pf = {}, kk; for (kk in perfil) pf[kk] = perfil[kk]; pf.estilo = { textura: 0, borda: perfil.estilo.borda }; perfil = pf; }   // fundo liso: a cor continua editável e o arquivo, leve
    var E = peca.w > 1300 ? 12192000 / peca.w : 9525 * 0.7, arq = [], imgs = 0, slides = [], ctx = document.createElement('canvas').getContext('2d'), i, W = Math.round(peca.w * E), H = Math.round(peca.h * E), pt = E / 12700;
    function xf(e, dx) { return '<a:xfrm' + (e.rot ? ' rot="' + Math.round(((e.rot % 360) + 360) % 360 * 60000) + '"' : '') + '><a:off x="' + Math.round((e.x - dx) * E) + '" y="' + Math.round(e.y * E) + '"/><a:ext cx="' + Math.round(e.w * E) + '" cy="' + Math.round(e.h * E) + '"/></a:xfrm>'; }
    function hx(c) { return '<a:srgbClr val="' + String(c).replace('#', '') + '"/>'; }
    function caixaT(e, dx, id) {
      var P = M.paleta(perfil, e.e), a = M.ajustar(ctx, perfil, e), f = M.fonte(perfil, e.fonte), c = cor(P, e.cor || 'texto'), d = cor(P, e.cor2 || (e.cor === 'tinta' ? 'texto' : 'tinta')), t = e.caixa || f.caixa ? String(e.txt).toUpperCase() : String(e.txt);
      return '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="Texto ' + id + '"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>' + xf(e, dx) + '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' + (e.tarja ? '<a:solidFill>' + hx(cor(P, e.tarja)) + '</a:solidFill>' : '<a:noFill/>') + '</p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="' + (e.va === 'm' ? 'ctr' : e.va === 'b' ? 'b' : 't') + '"/><a:lstStyle/>' + t.split('\n').map(function (l) {
        return '<a:p><a:pPr algn="' + (e.al === 'c' ? 'ctr' : e.al === 'r' ? 'r' : 'l') + '"><a:lnSpc><a:spcPct val="' + Math.round(a.entre * 84) * 1000 + '"/></a:lnSpc></a:pPr>' + pedacos(l).map(function (q) { return '<a:r><a:rPr lang="pt-BR" sz="' + Math.max(100, Math.round(a.tam * pt * 100)) + '"' + ((e.peso || f.peso) >= 600 || q[1] && e.forte ? ' b="1"' : '') + ' dirty="0"><a:solidFill>' + hx(q[1] && !e.forte ? d : c) + '</a:solidFill><a:latin typeface="' + x(f.fam) + '"/></a:rPr><a:t>' + x(q[0]) + '</a:t></a:r>'; }).join('') + '</a:p>'; }).join('') + '</p:txBody></p:sp>';
    }
    for (i = 0; i < peca.n; i++) (function (pg) {
      var dx = peca.continuo ? pg * peca.w : 0, corpo = '', rl = [['slideLayout', '../slideLayouts/slideLayout1.xml']], id = 2;
      M.daPagina(peca, pg).forEach(function (e) {
        var P = M.paleta(perfil, e.e);
        if (e.k === 't') { if (String(e.txt || '').trim()) corpo += caixaT(e, dx, id++); return; }
        if (e.k === 'm') { var a = M.ajustarCardapio(ctx, perfil, e), dy = e.va === 'm' ? Math.max(0, (e.h - a.alt) / 2) : 0; a.itens.forEach(function (t) { var n = M.copia(t); n.h = t.r ? t.r.alt : t.h; delete n.r; n.e = e.e; n.x += e.x; n.y += e.y + dy; corpo += caixaT(n, dx, id++); }); return; }
        if (e.k === 'r' && !e.contorno && !rasgoDe(e, perfil)) { var ra = e.raio === 'c' ? 50000 : Math.min(50000, Math.round((e.raio || 0) / Math.min(e.w, e.h) * 100000)); corpo += '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="Forma ' + id + '"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>' + xf(e, dx) + (ra ? '<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ' + ra + '"/></a:avLst></a:prstGeom>' : '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>') + '<a:solidFill><a:srgbClr val="' + cor(P, e.cor).replace('#', '') + '">' + (e.op !== undefined ? '<a:alpha val="' + Math.round(e.op * 100000) + '"/>' : '') + '</a:srgbClr></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>'; id++; return; }
        // o resto: desenhado sozinho, com folga para giro, moldura e traço
        var fo = Math.ceil((e.contorno || 0) + (e.moldura ? Math.min(e.w, e.h) * 0.22 : 0) + (e.rot ? Math.abs(Math.sin(e.rot * Math.PI / 180)) * Math.max(e.w, e.h) : 0) + 4), x0 = Math.max(e.x - fo, dx - 40), y0 = Math.max(e.y - fo, -40), x1 = Math.min(e.x + e.w + fo, dx + peca.w + 40), y1 = Math.min(e.y + e.h + fo, peca.h + 40);
        if (x1 - x0 < 2 || y1 - y0 < 2) return; var c = document.createElement('canvas'); c.width = Math.ceil(x1 - x0); c.height = Math.ceil(y1 - y0); var g = c.getContext('2d'); g.translate(-x0, -y0); M.desenharEl(g, e, perfil, R);
        imgs++; arq.push(['ppt/media/i' + imgs + '.png', M.deB64(c.toDataURL('image/png'))]); rl.push(['image', '../media/i' + imgs + '.png']);
        corpo += '<p:pic><p:nvPicPr><p:cNvPr id="' + id + '" name="' + M.TIPOS[e.k] + ' ' + id + '"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId' + rl.length + '"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>' + xf({ x: x0, y: y0, w: c.width, h: c.height }, dx) + '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>'; id++;
      });
      slides.push([corpo, rl]);
    })(i);
    var arv = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>', P0 = M.paleta(perfil, 'escuro'), tipos = '', ids = '', rp = [['slideMaster', 'slideMasters/slideMaster1.xml']];
    slides.forEach(function (s, j) { arq.push(['ppt/slides/slide' + (j + 1) + '.xml', u8(XML + '<p:sld' + NS + '><p:cSld><p:spTree>' + arv + s[0] + '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>')], ['ppt/slides/_rels/slide' + (j + 1) + '.xml.rels', rels(s[1])]); tipos += '<Override PartName="/ppt/slides/slide' + (j + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'; rp.push(['slide', 'slides/slide' + (j + 1) + '.xml']); ids += '<p:sldId id="' + (256 + j) + '" r:id="rId' + (j + 2) + '"/>'; });
    rp.push(['theme', 'theme/theme1.xml']);
    function cl(n, v) { return '<a:' + n + '>' + hx(v) + '</a:' + n + '>'; } function fo(n, v) { return '<a:' + n + '><a:latin typeface="' + x(v) + '"/><a:ea typeface=""/><a:cs typeface=""/></a:' + n + '>'; }
    var ln = '<a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>', sf = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', ef = '<a:effectStyle><a:effectLst/></a:effectStyle>';
    arq.push(['[Content_Types].xml', XML + '<Types xmlns="' + PK + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' + tipos + '</Types>'],
      ['_rels/.rels', rels([['officeDocument', 'ppt/presentation.xml']])], ['ppt/_rels/presentation.xml.rels', rels(rp)],
      ['ppt/presentation.xml', XML + '<p:presentation' + NS + '><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>' + ids + '</p:sldIdLst><p:sldSz cx="' + W + '" cy="' + H + '"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'],
      ['ppt/slideMasters/slideMaster1.xml', XML + '<p:sldMaster' + NS + '><p:cSld><p:bg><p:bgPr><a:solidFill>' + hx(P0.fundo) + '</a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>' + arv + '</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>'],
      ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['slideLayout', '../slideLayouts/slideLayout1.xml'], ['theme', '../theme/theme1.xml']])],
      ['ppt/slideLayouts/slideLayout1.xml', XML + '<p:sldLayout' + NS + ' type="blank"><p:cSld name="Em branco"><p:spTree>' + arv + '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'], ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['slideMaster', '../slideMasters/slideMaster1.xml']])],
      ['ppt/theme/theme1.xml', u8(XML + '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="' + x(perfil.nome || 'Marca') + '"><a:themeElements><a:clrScheme name="Marca">' + cl('dk1', P0.escuro) + cl('lt1', P0.claro) + cl('dk2', P0.painel) + cl('lt2', P0.apoio) + cl('accent1', P0.marca) + cl('accent2', P0.apoio2) + cl('accent3', P0.apoio) + cl('accent4', P0.painel) + cl('accent5', P0.escuro) + cl('accent6', P0.claro) + cl('hlink', P0.marca) + cl('folHlink', P0.apoio) + '</a:clrScheme><a:fontScheme name="Marca">' + fo('majorFont', M.fonte(perfil, 'titulo').fam) + fo('minorFont', M.fonte(perfil, 'texto').fam) + '</a:fontScheme><a:fmtScheme name="Marca"><a:fillStyleLst>' + sf + sf + sf + '</a:fillStyleLst><a:lnStyleLst>' + ln + ln + ln + '</a:lnStyleLst><a:effectStyleLst>' + ef + ef + ef + '</a:effectStyleLst><a:bgFillStyleLst>' + sf + sf + sf + '</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>')]);
    return M.zip(arq);
  };
  return M;
})();
if (typeof module !== 'undefined') module.exports = MO;
