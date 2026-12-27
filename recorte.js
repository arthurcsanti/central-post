// Acha o assunto da foto (IA) numa linha de trabalho à parte, dentro do aparelho: a foto não vai para a internet.
// Entra a foto em 320 x 320 (RGBA) e sai a máscara do mesmo tamanho. Modelo U2-Net pequeno e ONNX Runtime Web, em ia\.
'use strict';
const LADO = 320, IA = u => new URL('ia/' + u + '?i=' + new URL(self.location.href).searchParams.get('i'), self.location.href).href;
let pronta = null;
function abrir() {
  importScripts(IA('ort.wasm.min.js')); ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
  ort.env.wasm.wasmPaths = { mjs: IA('ort-wasm-simd-threaded.mjs'), wasm: IA('ort-wasm-simd-threaded.wasm') };
  return ort.InferenceSession.create(IA('u2netp.onnx'), { executionProviders: ['wasm'] });
}
function entrada(px) {
  const n = LADO * LADO, x = new Float32Array(n * 3), me = [0.485, 0.456, 0.406], de = [0.229, 0.224, 0.225]; let mx = 1;
  for (let i = 0; i < n * 4; i++) if (i % 4 < 3 && px[i] > mx) mx = px[i];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (px[i * 4 + c] / mx - me[c]) / de[c]; return x;
}
// tapa o buraco cercado pelo assunto (o fundo do prato), firma a borda e diz quanto da foto ficou
function mascara(y) {
  const n = LADO * LADO, fora = new Uint8Array(n), fila = new Int32Array(n), m = new Uint8ClampedArray(n); let q = 0, min = 1, max = 0, soma = 0;
  for (let i = 0; i < n; i++) { if (y[i] < min) min = y[i]; if (y[i] > max) max = y[i]; }
  if (!(max > 0.3)) return { m, parte: 0 };
  const v = i => (y[i] - min) / (max - min || 1), entra = i => { if (!fora[i] && v(i) < 0.5) { fora[i] = 1; fila[q++] = i; } };
  for (let i = 0; i < LADO; i++) { entra(i); entra(n - 1 - i); entra(i * LADO); entra(i * LADO + LADO - 1); }
  for (let p = 0; p < q; p++) { const i = fila[p], c = i % LADO; if (i >= LADO) entra(i - LADO); if (i < n - LADO) entra(i + LADO); if (c) entra(i - 1); if (c < LADO - 1) entra(i + 1); }
  for (let i = 0; i < n; i++) { const t = !fora[i] ? 1 : Math.max(0, Math.min(1, (v(i) - 0.15) / 0.45)); m[i] = 255 * t * t * (3 - 2 * t); soma += m[i]; }
  return { m, parte: soma / n / 255 };
}
self.onmessage = async e => {
  try {
    if (!pronta) { pronta = abrir(); pronta.catch(() => { pronta = null; }); } const s = await pronta;
    const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', entrada(e.data.px), [1, 3, LADO, LADO]) }), o = mascara(r[s.outputNames[0]].data);
    self.postMessage({ n: e.data.n, m: o.m, parte: o.parte });
  } catch (x) { self.postMessage({ n: e.data.n, erro: String(x && x.message || x).slice(0, 200) }); }
};
