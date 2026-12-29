// Eel.grid: as figuras vivas da bancada, em SVG: o móbile (discos de metal em hastes) e o gráfico das 24 horas.
// Tamanho do disco = potência ou energia; barra inclinada = falta de equilíbrio. Toda figura tem o mesmo conteúdo em texto ao lado.
import { L, getLang } from './i18n.js';
import { h, s } from './ui.js';
const loc = () => (getLang() === 'en' ? 'en-US' : 'pt-BR');
export const num = (v, c = 0) => (Number.isFinite(v) ? v.toLocaleString(loc(), { maximumFractionDigits: c, minimumFractionDigits: 0 }) : '—');
export const reais = v => (Number.isFinite(v) ? `${v < -0.004 ? '−' : ''}R$\u00a0${Math.abs(v).toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—');
export const hora = x => `${((x % 24) + 24) % 24}\u00a0h`;
const COR = { sol: ['#f2b522', '#2b2413'], bat: ['#e0622a', '#1d0f07'], rede: ['#8d979a', '#1c2324'], casa: ['#2f4a4d', '#ffffff'], ess: ['#5f8f3d', '#0f1a08'], vai: ['#b9c0c1', '#1c2324'], falta: ['#8c3b22', '#ffffff'], a: ['#e0622a', '#1d0f07'], b: ['#f2b522', '#2b2413'], c: ['#2f4a4d', '#ffffff'], d: ['#8d979a', '#1c2324'], e: ['#5f8f3d', '#0f1a08'], f: ['#4b382c', '#ffffff'] };
// desenhos de 24 × 24 pintados no disco
const DISCO = new URL('../../img/disco.webp', import.meta.url).pathname;
export const DES = {
  sol: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1', bat: 'M7 6h10v15H7zM10 3h4v3h-4M10 17h4M10 13h4', rede: 'M12 2v20M5 7h14M7 12h10M5 7l2 5M19 7l-2 5M8 22l4-6 4 6', casa: 'M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6',
  conta: 'M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8', ess: 'M12 4v16M4 12h16', vai: 'M4 12h14M13 6l6 6-6 6', falta: 'M12 4v10M12 18.5v.5', chuveiro: 'M5 21V6a4 4 0 0 1 8 0M9 9h8M10 13v2M13 13v5M16 13v2', gela: 'M6 3h12v18H6zM6 10h12M9 6v2M9 13v3', luz: 'M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11M10 21h4', tv: 'M3 5h18v12H3zM8 21h8', ar: 'M3 5h18v7H3zM6 9h12M7 16v3M12 16v4M17 16v3', forno: 'M4 4h16v16H4zM4 9h16M8 13h8v4H8', roupa: 'M5 3h14v18H5zM12 9a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M8 6h2', bomba: 'M5 12a6 6 0 1 0 12 0 6 6 0 0 0-12 0M17 10h5M2 14h3M11 9v6M8 12h6', ferro: 'M3 18h18c0-6-4-9-9-9H8M3 18c0-4 3-6 6-6', vent: 'M12 12c-4-2-4-8 0-8 3 0 3 5 0 8M12 12c4-2 9 1 7 4-1 3-6 0-7-4M12 12c0 4-5 7-7 4-1-3 3-5 7-4', pc: 'M4 5h16v11H4zM2 20h20', gelo: 'M12 2v20M3.500 7l17 10M20.500 7l-17 10', radio: 'M3 8h18v12H3zM7 14h.01M12 12h6M12 16h6M6 8l10-5', vacina: 'M6 3h12v18H6zM6 9h12M12 11.500v6M9 14.500h6', letreiro: 'M3 6h18v9H3zM7 15v6M17 15v6M7 10.500h10', cafe: 'M5 9h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h2a2 2 0 0 1 0 5h-2M9 3v3M12 3v3', porta: 'M5 21V5h14v16M5 9h14M9 9v12M15 9v12', micro: 'M3 6h18v12H3zM6 9h9v6H6zM18 9v.01M18 12v.01', carga: 'M7 3v5M17 3v5M5 8h14v4a7 7 0 0 1-14 0zM12 19v3',
};
function disco(x, y0, y, r, tipo, des, txt, cls = '', nome = '') {
  const [fundo, tinta] = COR[tipo] || COR.casa, k = r / 15;
  return s('g', { class: `mv-peca ${cls}` }, s('path', { d: `M${x} ${y0}V${y - r}`, stroke: '#23282a', 'stroke-width': 1.6 }), s('g', { class: 'mv-disco' }, s('circle', { cx: x + 4, cy: y + 6, r, fill: '#1a2526', opacity: .16 }), s('circle', { cx: x + .8, cy: y + 1.4, r, fill: '#0f1a1b' }), s('circle', { cx: x, cy: y, r, fill: fundo }),
    s('image', { href: DISCO, x: x - r * 1.13, y: y - r * 1.13, width: r * 2.26, height: r * 2.26 }),
    r > 7 ? s('path', { d: DES[des] || DES.carga, fill: 'none', stroke: tinta, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: `translate(${x - 12 * k * .75} ${y - 12 * k * .75}) scale(${k * .75})` }) : null),
    txt ? s('text', { x, y: y + r + 16, class: 'mv-tx' }, txt) : null, nome ? s('text', { x, y: y + r + 31, class: 'mv-nome' }, nome) : null);
}
const raio = (v, max, a = 7, b = 32) => (max > 0 ? a + (b - a) * Math.sqrt(Math.max(0, v) / max) : a);

// pesos de uma casa: um disco por aparelho; quanto mais energia no mês, maior e mais baixo
export function pesos(itens, rotulo) {
  const W = 440, max = Math.max(...itens.map(i => i.v), .001), n = itens.length, passo = (W - 60) / n;
  const ys = itens.map((i, k) => 92 + 84 * Math.sqrt(i.v / max) - (i.v > 0 ? raio(i.v, max, 8, Math.min(34, passo * (n > 5 ? .36 : .45))) : 5) * .2 + (k % 2 ? 0 : 6)), rs = itens.map(i => i.v > 0 ? raio(i.v, max, 8, Math.min(34, passo * (n > 5 ? .36 : .45))) : 5), pe = k => (ys[k] ?? 0) + (rs[k] ?? 0);
  if (n > 5) ys.forEach((y, k) => { if (k % 2) ys[k] = Math.max(y, Math.max(pe(k - 1), k + 1 < n ? pe(k + 1) : 0) + 42 - rs[k]); }); // muitos discos: os rótulos vizinhos ficam em alturas diferentes
  const H = Math.max(...itens.map((_, k) => pe(k))) + 42;
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: n > 5 ? 'movel muitos' : 'movel', role: 'img', 'aria-label': rotulo }, s('path', { d: 'M220 0V22', stroke: '#23282a', 'stroke-width': 2 }), s('path', { d: `M24 40Q220 4 ${W - 24} 40`, stroke: '#23282a', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }),
    itens.map((i, k) => { const x = 30 + passo * (k + .5), yb = 40 - 18 * (1 - ((x - 220) / 196) ** 2); return disco(x, yb, ys[k], rs[k], i.cor || 'abcdef'[k % 6], i.des, i.txt, '', i.nome); }));
}
// balança: de um lado o que chega, do outro o que se gasta; em equilíbrio a barra fica reta
export function balanca(esq, dir, torto, rotulo, max) {
  const W = 440, H = 268, ang = Math.max(-13, Math.min(13, torto)), lado = (its, sx) => { its = its.filter(i => i.v > .004); const n = its.length, larg = 172; return its.map((i, k) => { const dx = sx * (22 + larg * (k + .5) / Math.max(n, 1)), y = 46 + Math.sin(ang * Math.PI / 180) * dx - Math.abs(dx) * 0; return disco(220 + dx, y, y + 62 + (k % 2 ? 44 : 0), raio(i.v, max, 9, 33), i.tipo, i.des || i.tipo, i.txt); }); };
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'movel', role: 'img', 'aria-label': rotulo }, s('path', { d: 'M220 0V44', stroke: '#23282a', 'stroke-width': 2 }), s('text', { x: 14, y: H - 10, class: 'mv-lado' }, L('chega', 'comes in')), s('text', { x: W - 14, y: H - 10, class: 'mv-lado fim' }, L('é usado', 'is used')),
    s('path', { d: 'M26 46H414', stroke: Math.abs(ang) > .5 ? '#8c3b22' : '#23282a', 'stroke-width': 6, 'stroke-linecap': 'round', transform: `rotate(${ang} 220 46)` }), s('circle', { cx: 220, cy: 46, r: 6, fill: '#f2b522', stroke: '#23282a', 'stroke-width': 2 }), lado(esq, -1), lado(dir, 1));
}
// gráfico das 24 horas: barras empilhadas do que atendeu o consumo, linha do sol e linha tracejada da bateria
export function grafico(o, t, rotulo, larg = 440) {
  const W = larg, H = 220, X0 = 34, Y0 = 188, pw = (W - X0 - 8) / 24, tot = h => o.direto[h] + o.usa[h] + (o.importa[h] - Math.max(0, Math.min(o.guarda[h], o.importa[h]) * (o.sol[h] > 0 ? 0 : 1))) + o.falta[h];
  const max = Math.max(...o.sol, ...o.carga, ...o.importa, ...Array.from({ length: 24 }, (_, h) => o.carga[h] + o.falta[h] * 0), .5) * 1.08, y = v => Y0 - v / max * 164, passo = max > 40 ? 20 : max > 20 ? 10 : max > 8 ? 4 : max > 4 ? 2 : max > 1.6 ? 1 : .5;
  const g = []; for (let v = passo; v < max; v += passo) g.push(s('path', { d: `M${X0} ${y(v)}H${W - 6}`, stroke: '#23282a', opacity: .14 }), s('text', { x: X0 - 5, y: y(v) + 4, class: 'gr-n fim' }, num(v, 1)));
  const barras = []; for (let k = 0; k < 24; k++) { let b = 0; const x = X0 + k * pw + pw * .12, w = pw * .76, seg = (v, c) => { if (v > .001) { barras.push(s('rect', { x, y: y(b + v), width: w, height: Math.max(.5, y(b) - y(b + v)), class: `gr-${c}` })); b += v; } }; seg(o.direto[k], 'sol'); seg(o.usa[k], 'bat'); seg(o.importa[k], 'rede'); seg(o.falta[k], 'falta'); }
  const temSol = o.sol.some(x => x > 0), pts = o.sol.map((v, k) => `${X0 + (k + .5) * pw} ${y(v)}`).join('L');
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'grafico', role: 'img', 'aria-label': rotulo }, [...o.queda].map(k => s('rect', { x: X0 + k * pw, y: 14, width: pw + .4, height: Y0 - 14, class: 'gr-queda' })), g, s('text', { x: 4, y: 12, class: 'gr-n' }, 'kW'), barras,
    temSol ? s('path', { d: `M${pts}`, class: 'gr-lsol' }) : null, o.cap ? s('path', { d: `M${o.soc.map((v, k) => `${X0 + (k + 1) * pw} ${Y0 - v / o.cap * 164}`).join('L')}`, class: 'gr-lbat' }) : null,
    s('path', { d: `M${X0} ${Y0}H${W - 6}`, stroke: '#23282a', 'stroke-width': 1.5 }), [0, 6, 12, 18, 23].map(k => s('text', { x: X0 + (k + .5) * pw, y: Y0 + 16, class: 'gr-n meio' }, hora(k))), t == null ? null : s('path', { d: `M${X0 + (t + .5) * pw} 14V${Y0 + 4}`, class: 'gr-agora' }));
}
export function legenda(o) {
  const l = [['sol', L('do sol, na hora', 'from the sun, right away'), o.kDireto > 0], ['bat', L('da bateria', 'from the battery'), o.kUsa > 0], ['rede', L('da rede', 'from the grid'), o.kImporta > 0], ['falta', L('faltou', 'missing'), o.kFalta > .001], ['lsol', L('geração do sol', 'solar output'), o.kSol > 0], ['lbat', L('carga da bateria (topo = cheia)', 'battery level (top = full)'), o.cap > 0], ['queda', L('linha principal caída', 'main line down'), o.queda.size > 0]].filter(x => x[2]);
  return h('ul', { class: 'gr-leg' }, l.map(([c, x]) => h('li', {}, h('i', { class: `lg-${c}` }), x)));
}
export function tabelaDia(o) {
  const col = [[L('Hora', 'Hour'), (_, k) => hora(k)], [L('Consumo', 'Use'), (_, k) => num(o.carga[k], 2)], ...(o.kSol > 0 ? [[L('Sol', 'Sun'), (_, k) => num(o.sol[k], 2)]] : []), ...(o.cap ? [[L('Bateria (kWh)', 'Battery (kWh)'), (_, k) => num(o.soc[k], 1)]] : []), [L('Da rede', 'From grid'), (_, k) => num(o.importa[k], 2)], ...(o.kExporta > 0 ? [[L('Para a rede', 'To grid'), (_, k) => num(o.exporta[k], 2)]] : []), ...(o.kFalta > .001 ? [[L('Faltou', 'Missing'), (_, k) => num(o.falta[k], 2)]] : [])];
  return h('details', { class: 'gr-tab' }, h('summary', {}, L('Ver hora a hora em tabela', 'See it hour by hour in a table')), h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Tabela das 24 horas', '24-hour table') }, h('table', { class: 'tab-papel' }, h('thead', {}, h('tr', {}, col.map(c => h('th', { scope: 'col' }, c[0])))), h('tbody', {}, o.carga.map((_, k) => h('tr', {}, col.map((c, i) => h(i ? 'td' : 'th', i ? {} : { scope: 'row' }, c[1](0, k)))))))));
}
// linha da frequência nos 60 segundos depois da nuvem
export function linhaHz(o, lim, rotulo) {
  const W = 440, H = 200, X0 = 40, lo = Math.min(lim - .5, Math.max(o.fmin - .2, lim - 1.5)), y = f => 14 + (60.4 - Math.max(lo, f)) / (60.4 - lo) * 158, x = t => X0 + t / 60 * (W - X0 - 10);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'grafico', role: 'img', 'aria-label': rotulo }, s('rect', { x: X0, y: y(lim), width: W - X0 - 10, height: 172 - y(lim), class: 'gr-queda' }), s('path', { d: `M${X0} ${y(60)}H${W - 10}`, stroke: '#23282a', opacity: .35, 'stroke-dasharray': '4 4' }), s('text', { x: 4, y: y(60) + 4, class: 'gr-n' }, '60 Hz'), s('text', { x: 4, y: y(lim) + 4, class: 'gr-n' }, `${num(lim, 1)}`), s('path', { d: `M${o.f.map((f, i) => `${x(o.tm[i]).toFixed(1)} ${y(f).toFixed(1)}`).join('L')}`, class: 'gr-hz' }), [0, 15, 30, 45, 60].map(k => s('text', { x: x(k), y: 190, class: `gr-n ${k === 60 ? 'fim' : 'meio'}` }, `${k} s`)));
}

// quadro de disjuntores: um barramento, um disjuntor por circuito e os aparelhos pendurados no fio dele. Alavanca para baixo = desarmou.
const DQ = { mic: 'micro', caf: 'cafe', fer: 'ferro', fre: 'gela', som: 'radio', ref: 'luz', cha: 'forno', ven: 'vent', chu: 'chuveiro', for: 'forno', ar: 'ar', sal: 'tv', bom: 'bomba', gel: 'gela', luz: 'luz', cop: 'forno', com: 'pc', aer: 'bomba', ofi: 'ferro', por: 'porta', aca: 'vent' };
export const desenhoDe = id => DQ[id] || 'carga';
export function quadroVivo(circ, nomes, rotulo) {
  const W = 440, H = 306, n = circ.length, larg = (W - 24) / n, max = Math.max(...circ.flatMap(k => k.apa.map(a => a.w / a.v)), 1);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'movel', role: 'img', 'aria-label': rotulo }, s('path', { d: `M14 20H${W - 14}`, stroke: '#23282a', 'stroke-width': 8, 'stroke-linecap': 'round' }), circ.map((k, i) => {
    const cx = 12 + larg * (i + .5), ok = k.estado === 'ok', cai = k.estado === 'desarma', cor = ok ? '#5f8f3d' : cai ? '#d2541d' : '#f2b522', m = k.apa.length, vao = Math.min(66, (larg - 8) / Math.max(m, 1)), fio = k.estado === 'perigo' ? '#c8320a' : '#23282a', x0 = cx - vao * (m - 1) / 2;
    return s('g', {}, s('path', { d: `M${cx} 20V132`, stroke: fio, 'stroke-width': Math.max(2, k.fio / 9), class: k.estado === 'perigo' ? 'fio-quente' : '' }), s('rect', { x: cx - 27, y: 38, width: 58, height: 72, rx: 6, fill: '#1a2526', opacity: .2 }), s('rect', { x: cx - 30, y: 34, width: 60, height: 72, rx: 6, fill: '#f6f3e8', stroke: '#8b8878', 'stroke-width': 1.5 }), s('circle', { cx: cx - 23, cy: 41, r: 2.4, fill: '#8d979a' }), s('circle', { cx: cx + 23, cy: 41, r: 2.4, fill: '#8d979a' }),
      s('rect', { x: cx - 10, y: 46, width: 20, height: 36, rx: 4, fill: '#23282a' }), s('rect', { x: cx - 8, y: cai ? 64 : 48, width: 16, height: 16, rx: 3, fill: cor, class: 'alavanca' }), s('text', { x: cx, y: 100, class: 'mv-tx' }, `${k.disj} A`),
      m ? s('path', { d: `M${x0 - 8} 132H${x0 + vao * (m - 1) + 8}`, stroke: '#23282a', 'stroke-width': 5, 'stroke-linecap': 'round' }) : s('text', { x: cx, y: 156, class: 'mv-nome' }, L('sem carga', 'no load')),
      s('g', { class: cai ? 'apagado' : '' }, k.apa.map((a, j) => { const A = a.w / a.v; return disco(x0 + vao * j, 132, 186 + (j % 2 ? 26 : 0), raio(A, max, 11, Math.min(27, vao * .46)), 'abcdef'[nomes.indexOf(a.id) % 6], desenhoDe(a.id), `${num(A, 1)} A`); })),
      s('text', { x: cx, y: H - 24, class: 'mv-tx' }, k.nome2), s('text', { x: cx, y: H - 8, class: 'mv-nome' }, `${num(k.a, 1)} A ${L('de', 'of')} ${k.disj} A`)); }));
}
// proteção: as peças ligadas pendem da haste e cada acidente fica preso na peça que o interrompe; o que ninguém segura cai no chão
export function escudo(casos, pecas, rotulo) {
  const W = 440, H = 262, larg = 420 / pecas.length, soltos = casos.filter(a => !a.quem);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'movel', role: 'img', 'aria-label': rotulo }, s('path', { d: 'M220 0V22', stroke: '#23282a', 'stroke-width': 2 }), s('path', { d: 'M20 34Q220 8 420 34', stroke: '#23282a', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }), pecas.map((p, i) => {
    const x = 10 + larg * (i + .5), meus = casos.filter(a => a.quem === p.id), yb = 34 - 13 * (1 - ((x - 220) / 200) ** 2);
    return s('g', {}, s('path', { d: `M${x} ${yb}V60`, stroke: '#23282a', 'stroke-width': 2 }), s('rect', { x: x - 41, y: 63, width: 86, height: 40, rx: 5, fill: '#1a2526', opacity: .2 }), s('rect', { x: x - 44, y: 59, width: 88, height: 40, rx: 5, fill: p.on ? '#f2b522' : '#cfcbbd', stroke: p.on ? '#7c5a05' : '#9a9788', 'stroke-width': 1.5 }), s('text', { x, y: 84, class: 'mv-tx' }, p.nome),
      meus.map((a, j) => { const n = meus.length, xx = x + (j - (n - 1) / 2) * 38; return s('g', {}, s('path', { d: `M${xx} 99V128`, stroke: '#23282a', 'stroke-width': 1.6 }), s('circle', { cx: xx + 2, cy: 145, r: 16, fill: '#1a2526', opacity: .25 }), s('circle', { cx: xx, cy: 142, r: 16, fill: '#5f8f3d' }), s('text', { x: xx, y: 148, class: 'mv-num' }, String(a.n))); })); }),
    s('path', { d: `M14 ${H - 34}H426`, stroke: '#b9b2a0', 'stroke-width': 3 }), soltos.map((a, j) => { const x = 40 + j * 46; return s('g', {}, s('circle', { cx: x, cy: H - 52, r: 16, fill: '#a33a0b' }), s('text', { x, y: H - 46, class: 'mv-num' }, String(a.n))); }), s('text', { x: 20, y: H - 12, class: 'mv-lado' }, soltos.length ? L('No chão: ninguém interrompe', 'On the floor: nobody stops it') : L('Tudo seguro no ar', 'All held up')));
}
