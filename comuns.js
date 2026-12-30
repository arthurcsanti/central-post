// Gerado por montar.py com pedaços de app\base.js e app\editor.js: corrigir lá.
var PO = {};
(function () {
  var P = PO;
  P.esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
  P.pl = function (n, um, varios) { return n + ' ' + (n === 1 ? um : varios); };
  P.id = function (p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); };
  P.arrumarPerfil = function (p) {
    if (!p || typeof p !== 'object' || !p.id) return null; function c(v, d) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v.toUpperCase() : d; } function f(x, d, peso) { x = x || {}; return { familia: String(x.familia || d).slice(0, 60), peso: Math.max(100, Math.min(900, +x.peso || peso)), caixa: x.caixa ? 1 : 0, escala: Math.max(0.5, Math.min(2, +x.escala || 1)), reserva: String(x.reserva || '').replace(/["'\\;{}<>]/g, '').slice(0, 60), espaco: Math.max(-10, Math.min(40, +x.espaco || 0)) }; }
    var o = { v: 1, id: String(p.id).replace(/[^\w-]/g, '').slice(0, 40), cores: {}, fontes: {} }, k = p.cores || {}, t = p.fontes || {};
    ['nome', 'ramo', 'simbolo', 'frase', 'arroba', 'endereco', 'cidade', 'telefone', 'site', 'horario', 'tom', 'logo', 'logoEscura'].forEach(function (n) { o[n] = String(p[n] || '').slice(0, 600); }); if (!o.nome) o.nome = 'Marca'; if (!ICONES[o.simbolo]) o.simbolo = '';
    o.cores = { escuro: c(k.escuro, '#151515'), claro: c(k.claro, '#F5F2EF'), destaque: c(k.destaque, '#F05252'), apoio: c(k.apoio, '#FFD166') }; ['papel', 'faixa', 'tinta', 'linha', 'faixaEscura'].forEach(function (n) { var v = c(k[n], ''); if (v) o.cores[n] = v; }); if (p.legenda !== undefined) o.legenda = String(p.legenda || '').slice(0, 3000); o.fontes = { titulo: f(t.titulo, 'Inter', 700), texto: f(t.texto, 'Inter', 400) };
    o.icones = (p.icones instanceof Array ? p.icones : []).filter(function (i) { return ICONES[i]; }); o.proprios = (p.proprios instanceof Array ? p.proprios : []).filter(function (i) { return /^[\w-]{1,60}$/.test(i); }); 
    // estilo da marca e desenho oficial em vetor: só caminhos SVG simples entram
    var es = p.estilo || {}, v = p.vetor; o.estilo = { textura: es.textura ? 1 : 0, borda: es.borda === 'rasgada' ? 'rasgada' : '' };
    if (v && typeof v === 'object') { o.vetor = {}; ['simbolo', 'nome', 'frase'].forEach(function (n) { var q = v[n]; if (!q || !(q.d instanceof Array) || !(q.w > 0) || !(q.h > 0)) return; var d = q.d.filter(function (s) { return typeof s === 'string' && s.length < 200000 && /^M[MLCHVZ\d .,-]+$/.test(s); }).slice(0, 60); if (d.length) o.vetor[n] = { x: +q.x || 0, y: +q.y || 0, w: +q.w, h: +q.h, d: d }; }); if (!o.vetor.nome && !o.vetor.simbolo) delete o.vetor; }
    if (t.extra && t.extra.familia) o.fontes.extra = f(t.extra, 'Inter', 400); var pr = String(p.letras === 'titulo' || p.letras === 'texto' ? p.letras + '.' + p.letras : p.letras || '').split('.'); o.letras = pr.length === 2 && o.fontes[pr[0]] && o.fontes[pr[1]] ? pr.join('.') : 'titulo.texto'; pr = String(p.jogo || '').split('.'); o.jogo = pr.length === 2 && pr[0] !== pr[1] && o.cores[pr[0]] && o.cores[pr[1]] ? pr.join('.') : ''; return o.id ? o : null;
  };
  var NOMES = { titulo: 'Título', olho: 'Linha de cima', apoio: 'Apoio', corpo: 'Texto', chamada: 'Chamada', numero: 'Número', assinatura: 'Assinatura', cardapio: 'Cardápio', data: 'Data', rodape: 'Rodapé', preco: 'Preço', pagina: 'Contador', horario: 'Horário', mes: 'Mês', regra: 'Regra', faixa: 'Faixa' };
  function rot(e) { return e.id ? NOMES[e.id] || (/^(item|fala|dia|hora|lado|texto|num|prato|descricao|preco|etapa)(\d+)$/.test(e.id) ? { item: 'Item ', fala: 'Fala ', dia: 'Dia ', hora: 'Hora ', lado: 'Lado ', texto: 'Texto ', num: 'Número ', prato: 'Prato ', descricao: 'Descrição ', preco: 'Preço ', etapa: 'Etapa ' }[RegExp.$1] + RegExp.$2 : 'Texto') : MO.TIPOS[e.k]; }
  P.pendencias = function (pc, perfil) {
    perfil = MO.perfilDa(pc, perfil);
    var o = [], ctx = document.createElement('canvas').getContext('2d'), ex = 0, cab = 0, ft = 0, corte = 0;
    pc.els.forEach(function (e) { if (e.k === 'f' && !e.foto) ft++; if ((e.k === 't' || e.k === 'm') && e.txt) { if (/\[[^\]]+\]|\{\w+\}|00\/00|R\$ ?00\b|\b00h|\b00 (de|dias|pessoas)|00%|Nome d[aeo]|o que vem nele|^(Escreva|Conte|Cole aqui|Explique|Descreva|Responda)\b/i.test(e.txt)) ex++; if (e.k === 't' ? MO.ajustar(ctx, perfil, e).passou : MO.ajustarCardapio(ctx, perfil, e).passou) cab++; if (pc.continuo && !e.trava && Math.floor((e.x + 2) / pc.w) !== Math.floor((e.x + e.w - 2) / pc.w)) corte++; } });
    if (ex) o.push(P.pl(ex, 'texto ainda parece de exemplo', 'textos ainda parecem de exemplo')); if (ft) o.push(P.pl(ft, 'lugar de foto está vazio', 'lugares de foto estão vazios')); if (cab) o.push(P.pl(cab, 'texto não coube na caixa', 'textos não couberam na caixa')); if (corte) o.push(P.pl(corte, 'texto passa de uma tela para outra', 'textos passam de uma tela para outra')); return o;
  };
  P.rot = rot;
})();
