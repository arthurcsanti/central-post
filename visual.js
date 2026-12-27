// Central Post no celular - transforma o tema escolhido nas cores da tela. As cores prontas vêm de temas.js;
// o Liquid Glass é calculado das três cores do gradiente, sempre com contraste de leitura garantido.
var Visual = (function () {
  'use strict';
  var FUJI = TEMAS.vidros[0].slice(1), AREA = { claro: { prof: '#1D5FD1', pess: '#17805B', acad: '#7A3FC4', fin: '#9A5B12' }, escuro: { prof: '#6FA2FF', pess: '#54C799', acad: '#BE94F5', fin: '#E0A562' } };
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function hex(l) { return '#' + l.map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join('').toUpperCase(); }
  function lum(h) { return rgb(h).reduce(function (a, x, i) { x /= 255; return a + (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)) * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function con(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, p) { var y = rgb(b); return hex(rgb(a).map(function (x, i) { return x + (y[i] - x) * p; })); }
  // leva a cor até o alvo, só o quanto precisa para ler em todos os fundos
  function ate(cor, fundos, alvo, min) { var c = cor, i = 0; function falta(f) { return con(c, f) < min; } while (i < 1 && fundos.some(falta)) { i += 0.04; c = mix(cor, alvo, Math.min(1, i)); } return c; }
  function vidro(c, esc) {
    var K = esc ? '#0A0D1C' : '#FFFFFF', alvo = esc ? '#FFFFFF' : '#000000', o, a;
    var tx = ate(esc ? mix(c[1], '#F4F7FC', 0.92) : mix(c[1], '#0E1420', 0.85), [esc ? '#171C2B' : '#FFFFFF'], alvo, 13);
    var bg = ate(mix(c[0], K, esc ? 0.8 : 0.66), [tx], K, 7), cx = ate(mix(c[1], esc ? '#171C2B' : '#FFFFFF', esc ? 0.86 : 0.93), [tx], K, 9);
    var m = c.map(function (x) { return ate(x, [tx], K, 4.6); }), F = m.map(function (x) { return mix(x, esc ? '#14182C' : '#FFFFFF', 0.6); }).concat(cx), hv = mix(cx, tx, 0.07);
    o = { bg: bg, tx: tx, cx: cx, side: cx, bd: esc ? mix(cx, '#FFFFFF', 0.17) : mix(cx, tx, 0.16), hv: hv, mudo: ate(mix(tx, cx, 0.3), F.concat(hv, bg, m), alvo, 4.5), sobre: esc ? '#10141C' : '#FFFFFF', m1: m[0], m2: m[1], m3: m[2] };
    o.bd2 = o.bd; o.ac = ate(c[0], [cx], alvo, 4.6); o.acOn = con(o.ac, '#FFFFFF') >= con(o.ac, '#0E1420') ? '#FFFFFF' : '#0E1420'; o.acT = ate(o.ac, F.concat(hv), alvo, 4.5);
    o.okS = esc ? '#173528' : '#DDF2E7'; o.ok = ate(esc ? '#5FCB98' : '#17794F', [o.okS, cx], alvo, 4.5); o.errS = esc ? '#3E1F1D' : '#FBE3E0'; o.err = ate(esc ? '#F2928B' : '#B3261E', [o.errS, cx], alvo, 4.5); o.aviS = esc ? '#382C14' : '#FBEFD5'; o.avi = ate(esc ? '#E9B75A' : '#7A4F00', [o.aviS, cx], alvo, 4.5);
    for (a in AREA.claro) o[a] = ate(AREA[esc ? 'escuro' : 'claro'][a], [cx, o.sobre], alvo, 4.5);
    return o;
  }
  // cores do tema de data de um dia: [nome, cor 1, cor 2, cor 3]
  function data(iso) { var l = TEMAS.datas.dias[iso.slice(0, 4)], md = iso.slice(5), i, r = 0; if (!l) return null; for (i = 0; i < l.length && l[i][0] <= md; i++) r = l[i][1]; return r ? TEMAS.datas.cores[r] : null; }
  function cor(x) { return /^#[0-9A-F]{6}$/i.test(x || ''); }
  // o registro pode vir de outro aparelho: o que não for conhecido vira o padrão
  function arruma(t) { t = t || {}; return { d: t.d === 0 ? 0 : 1, p: Object.prototype.hasOwnProperty.call(TEMAS.lista, t.p || '') ? t.p : 'liquid', c: Array.isArray(t.c) && t.c.length === 3 && t.c.every(cor) ? t.c.map(function (x) { return x.toUpperCase(); }) : FUJI.slice() }; }
  // tema de data que vale no dia: o enviado pela Central Chaves (chega pelo Drive, registro temadata) entra no lugar do automático
  function doDia(iso, env) { if (env && !env.apagado && iso <= String(env.ate || '') && iso >= String(env.de || '') && Array.isArray(env.c) && env.c.length === 3 && env.c.every(cor)) return [String(env.nome || 'Tema da data').slice(0, 60)].concat(env.c.map(function (x) { return x.toUpperCase(); })); return data(iso); }
  function de(t, esc, iso, env) { t = arruma(t); var d = t.d && doDia(iso, env); if (!d && TEMAS.lista[t.p]) return { classe: 't-' + t.p, k: TEMAS.lista[t.p][esc ? 'escuro' : 'claro'] }; return { classe: 't-liquid', k: vidro(d ? d.slice(1) : t.c, esc) }; }
  return { arruma: arruma, de: de, data: data, doDia: doDia, con: con, cor: cor };
})();
