// Sloth.invest: as figuras da bancada, em SVG: fios (barras), linhas de lã, o leque de futuros e a manta de cem pontos.
// Toda figura tem o mesmo conteúdo em texto ao lado. Cor nunca é a única pista: há rótulo, forma do traço ou sinal.
import { L, getLang } from './i18n.js';
import { h, s } from './ui.js';
const loc = () => (getLang() === 'en' ? 'en-US' : 'pt-BR');
export const num = (v, c = 0) => (Number.isFinite(v) ? v.toLocaleString(loc(), { maximumFractionDigits: c, minimumFractionDigits: 0 }) : '—');
export const reais = (v, c = Math.abs(v) < 1000 && Math.abs(v - Math.round(v)) > .004 ? 2 : 0) => (Number.isFinite(v) ? `${v < -0.004 ? '−' : ''}R$\u00a0${Math.abs(v).toLocaleString(loc(), { minimumFractionDigits: c, maximumFractionDigits: c })}` : '—');
export const pct = (v, c = 1) => (Number.isFinite(v) ? `${v < -0.004 ? '−' : ''}${num(Math.abs(v), c)}%` : '—');
export const sinal = (v, f = reais) => (Math.abs(v) < .005 ? f(0) : `${v > 0 ? '+' : ''}${f(v)}`);
const curto = v => (Math.abs(v) >= 1e6 ? `${num(v / 1e6, 1)}\u00a0mi` : Math.abs(v) >= 1000 ? `${num(v / 1000, Math.abs(v) < 1e5 ? 1 : 0)}\u00a0${L('mil', 'k')}` : num(v));
export const COR = { caixa: '#4f7440', pre: '#7d93a0', ipca: '#d0982f', imob: '#8a5a3a', ext: '#3f5a68', acoes: '#b5532f', a: '#b5532f', b: '#3f5a68', c: '#4f7440', d: '#d0982f', e: '#8a5a3a', f: '#7d93a0', g: '#35522f' };
export const NOME = () => ({ caixa: L('Fio de resgate diário', 'Daily-access yarn'), pre: L('Título prefixado', 'Fixed-rate bond'), ipca: L('Título de inflação', 'Inflation-linked bond'), imob: L('Fundo imobiliário amplo', 'Broad property fund'), ext: L('Índice do exterior', 'Foreign index'), acoes: L('Índice de ações', 'Share index') });
const clara = c => ({ '#4f7440': '#8fb079', '#d0982f': '#f0cc79', '#b5532f': '#e08e6a', '#3f5a68': '#8aa5b3', '#7d93a0': '#c0ced6', '#8a5a3a': '#c29470', '#35522f': '#7d9a72' }[c] || '#fff');
// um fio de lã: traço grosso com a torção por cima
const la = (d, cor, g = 6, extra = {}) => s('g', extra, s('path', { d, fill: 'none', stroke: '#33291f', 'stroke-width': g + 1.6, opacity: .28, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(1 2)' }), s('path', { d, fill: 'none', stroke: cor, 'stroke-width': g, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), s('path', { d, fill: 'none', stroke: clara(cor), 'stroke-width': g * .62, 'stroke-dasharray': `${g * .34} ${g * .52}`, 'stroke-linejoin': 'round', opacity: .75 }));
const novelo = (x, y, r, cor) => s('g', {}, s('circle', { cx: x + 1, cy: y + 2, r, fill: '#33291f', opacity: .28 }), s('circle', { cx: x, cy: y, r, fill: cor }), [-.55, -.15, .25, .62].map(k => s('path', { d: `M${x - r * Math.sqrt(1 - k * k) * .94} ${y + k * r - 2}Q${x} ${y + k * r + r * .34} ${x + r * Math.sqrt(1 - k * k) * .94} ${y + k * r - 2}`, fill: 'none', stroke: clara(cor), 'stroke-width': r * .12, opacity: .8 })));

// fios: uma barra de lã por item, com o nome em cima e o valor na ponta
export function fios(itens, rotulo, { max } = {}) {
  const W = 440, m = max || Math.max(...itens.map(i => Math.abs(i.v)), .001), H = itens.length * 58 + 6;
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'figura fios', role: 'img', 'aria-label': rotulo }, itens.map((i, k) => {
    const y = 38 + k * 58, larg = Math.max(2, Math.min(1, Math.abs(i.v) / m) * 388), cor = COR[i.cor] || COR['abcdefg'[k % 7]];
    return s('g', {}, s('text', { x: 12, y: y - 17, class: 'fg-nome' }, i.nome), s('text', { x: W - 10, y: y - 17, class: 'fg-val' }, i.txt), s('path', { d: `M14 ${y}H${W - 12}`, stroke: '#d9cba9', 'stroke-width': 3, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }), Math.abs(i.v) > 0 ? [la(`M16 ${y}Q${16 + larg / 2} ${y + 3} ${14 + larg} ${y}`, cor, 9), novelo(14 + larg, y, 10, cor)] : null);
  }));
}
// eixos comuns
function eixos(W, H, X0, Y0, lo, hi, y, anos, unX, ticks) {
  const vao = hi - lo, passo = [1, 2, 2.5, 5, 10].map(k => k * 10 ** Math.floor(Math.log10(vao / 3))).find(p => vao / p <= 4.6) || vao / 3, g = [];
  for (let v = Math.ceil(lo / passo) * passo; v <= hi + 1e-9; v += passo) g.push(s('path', { d: `M${X0} ${y(v)}H${W - 8}`, class: 'fg-grade' }), s('text', { x: X0 - 6, y: y(v) + 4, class: 'fg-n fim' }, curto(v)));
  const n = ticks || Math.min(anos, 5); for (let k = 0; k <= n; k++) { const a = Math.round(anos * k / n); g.push(s('text', { x: k === n ? W - 12 : X0 + a / anos * (W - X0 - 14), y: Y0 + 18, class: `fg-n ${k === n ? 'fim' : 'meio'}` }, k === n ? `${a} ${unX}` : String(a))); }
  g.push(s('path', { d: `M${X0} ${Y0}H${W - 8}`, class: 'fg-eixo' })); return g;
}
const UN = () => L('anos', 'years');
// linhas: séries com o mesmo eixo de tempo. {nome, cor, pontos:[v0..vn]}
export function linhas(series, rotulo, { unX = UN(), base0 = true } = {}) {
  const W = 440, H = 250, X0 = 78, Y0 = 216, n = Math.max(...series.map(x => x.pontos.length)) - 1 || 1, todos = series.flatMap(x => x.pontos), hi = Math.max(...todos) * 1.06, min = Math.min(...todos), lo = base0 ? Math.min(0, min) : min - (hi - min) * .12, y = v => Y0 - (v - lo) / (hi - lo || 1) * 196, x = k => X0 + k / n * (W - X0 - 14);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'figura', role: 'img', 'aria-label': rotulo }, eixos(W, H, X0, Y0, lo, hi, y, n, unX), series.map(q => { const d = `M${q.pontos.map((v, k) => `${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}`, u = q.pontos.length - 1; return q.fina ? s('path', { d, fill: 'none', stroke: COR[q.cor] || q.cor, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }) : [la(d, COR[q.cor], 6), novelo(x(u), y(q.pontos[u]), 8, COR[q.cor])]; }));
}
// leque: de cada 10 futuros, 8 ficam entre as duas bordas; o fio do meio é o futuro comum
export function leque(faixas, rotulo, { meta, posto } = {}) {
  const W = 440, H = 250, X0 = 78, Y0 = 216, n = faixas.length - 1 || 1, hi = Math.max(...faixas.map(f => f[2]), meta || 0) * 1.06, y = v => Y0 - v / hi * 196, x = k => X0 + k / n * (W - X0 - 14), ponto = i => faixas.map((f, k) => `${x(k).toFixed(1)} ${y(f[i]).toFixed(1)}`);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'figura', role: 'img', 'aria-label': rotulo }, eixos(W, H, X0, Y0, 0, hi, y, n, UN()), s('path', { d: `M${ponto(2).join('L')}L${ponto(0).reverse().join('L')}Z`, fill: '#d0982f', opacity: .34 }), s('path', { d: `M${ponto(2).join('L')}`, fill: 'none', stroke: '#8a6212', 'stroke-width': 2 }), s('path', { d: `M${ponto(0).join('L')}`, fill: 'none', stroke: '#8a6212', 'stroke-width': 2 }),
    meta ? [s('path', { d: `M${X0} ${y(meta)}H${W - 8}`, stroke: '#7c2f16', 'stroke-width': 2.5, 'stroke-dasharray': '3 5' }), s('text', { x: X0 + 6, y: y(meta) - 7, class: 'fg-n forte' }, L('meta', 'goal'))] : null, la(`M${ponto(1).join('L')}`, COR.caixa, 6), novelo(x(n), y(faixas[n][1]), 8, COR.caixa));
}
// manta: cem pontos de crochê, cada um vale 1%
export function manta(partes, rotulo) {
  const cel = []; let soma = 0; for (const p of partes) { soma += p.v; const ate = Math.min(100, Math.round(soma)); while (cel.length < ate) cel.push(COR[p.cor] || p.cor); }
  const P = 34, H = 5 * 38 + 24;
  return s('svg', { viewBox: `0 0 720 ${H}`, class: 'figura manta-fig', role: 'img', 'aria-label': rotulo }, s('rect', { x: 14, y: 6, width: 692, height: H - 14, rx: 10, fill: '#8a5a3a' }), Array.from({ length: 100 }, (_, i) => { const x = 20 + Math.floor(i / 5) * P, y = 12 + (i % 5) * 38, c = cel[i]; if (!c) return s('path', { d: `M${x + 8} ${y + 10}l18 18m0 -18l-18 18`, stroke: '#e7d9bd', 'stroke-width': 1.6, opacity: .55 });
    return s('g', { transform: `translate(${x} ${y})` }, s('rect', { width: P + .5, height: 38.5, fill: c }), s('rect', { width: P + .5, height: 38.5, fill: '#33291f', opacity: .28 }), [['M17 35C5 30 1 16 5 2C13 6 18 18 17 35Z', 0], ['M17 35C29 30 33 16 29 2C21 6 16 18 17 35Z', 1]].map(([d, k]) => s('path', { d, fill: k ? c : clara(c), stroke: '#33291f', 'stroke-width': .8, 'stroke-opacity': .35 })), s('path', { d: 'M8 8C10 16 13 24 16 31M26 8C24 16 21 24 18 31', fill: 'none', stroke: '#33291f', 'stroke-width': 1, opacity: .25 }), k0(c)); }));
}
const k0 = c => s('path', { d: 'M5 2C13 6 18 18 17 35C5 30 1 16 5 2Z', fill: c, opacity: .45 });
export const legenda = (itens, cls = '') => h('ul', { class: `fg-leg ${cls}` }, itens.map(i => { const b = h('i', { 'aria-hidden': 'true', class: i.traco ? `tr-${i.traco}` : '' }); b.style.setProperty('--c', COR[i.cor] || i.cor); return h('li', {}, b, h('span', {}, i.nome, i.txt ? [' ', h('b', {}, i.txt)] : null)); }));
// a varanda do tempo: três futuros da mesma queda, com e sem a regra
export function varanda(fut, ini, rotulo) {
  const W = 440, H = 250, X0 = 78, Y0 = 216, M = fut.s.length - 1, todos = [...fut.s, ...fut.serieSegura], hi = Math.max(...todos) * 1.05, lo = Math.min(...todos) * .9, y = v => Y0 - (v - lo) / (hi - lo) * 196, x = k => X0 + k / M * (W - X0 - 14), d = a => `M${a.map((v, k) => `${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}`, igual = fut.s.every((v, k) => Math.abs(v - fut.serieSegura[k]) < 1);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'figura', role: 'img', 'aria-label': rotulo }, eixos(W, H, X0, Y0, lo, hi, y, M, L('meses', 'months'), 4), igual ? null : s('path', { d: d(fut.serieSegura), fill: 'none', stroke: '#3f5a68', 'stroke-width': 3, 'stroke-dasharray': '8 5' }), la(d(fut.s), COR.acoes, 6), novelo(x(M), y(fut.s[M]), 8, COR.acoes));
}
