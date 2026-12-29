// Sloth.invest: os bichos em amigurumi. Sloth é uma preguiça-de-coleira-do-nordeste (Bradypus torquatus): pelo castanho sem máscara nos olhos,
// coleira preta de fios compridos no pescoço, focinho escuro e três garras em cada mão. Zé é um sagui-de-tufos-brancos (Callithrix jacchus). Dona Anta, Tapirus terrestris.
const manchado = (a, b, c) => { let n = 0; return () => { n++; const k = sorte(); return k < .62 ? a : k < .86 ? b : c; }; };
function garra(ctx, x, y, a, comp, cor = '#d9b06c') { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.shadowColor = 'rgba(24,14,10,.5)'; ctx.shadowBlur = 5; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 4; const g = ctx.createLinearGradient(0, -6, 0, 7); g.addColorStop(0, '#ecd09a'); g.addColorStop(.5, cor); g.addColorStop(1, '#8d5c28'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(comp * .6, -9, comp, comp * .26); ctx.quadraticCurveTo(comp * 1.03, comp * .36, comp * .93, comp * .33); ctx.quadraticCurveTo(comp * .5, 5, 0, 6.5); ctx.closePath(); ctx.fill(); ctx.restore(); }
const garras = (ctx, x, y, a, comp = 46, abre = .3) => [-1, 0, 1].forEach(d => garra(ctx, x + Math.cos(a + Math.PI / 2) * d * 12, y + Math.sin(a + Math.PI / 2) * d * 12, a + d * abre * .4, comp));
const PELO = ['#b27f52', '#c08d5e', '#9c6c43'], COLEIRA = ['#241a18', '#33241f', '#1a1312'];
// cabeça da Sloth em torno de 0,0 (raio ~110)
function cabecaSloth(ctx, humor) {
  const pelo = manchado(...PELO), face = manchado('#dcbb8a', '#d3af7c', '#e5c899');
  // a face clara é um coração largo, como na espécie; sem a faixa escura nos olhos das outras preguiças
  bola(ctx, 0, 0, 116, 100, (t, f, x, y) => { const dx = (Math.abs(x) - 36) / 58, dy = (y - 14) / 62; return dx * dx + dy * dy < 1 || (Math.abs(x) < 44 && y > -20 && y < 80) ? face() : pelo(); }, { w: 12.5, h: 10 });
  bola(ctx, 0, 34, 43, 28, manchado('#e9d0a6', '#e2c594', '#eed9b4'), { w: 10, h: 8, sombra: .35 });
  bola(ctx, 0, 17, 22, 13, '#2b1e1b', { w: 8, h: 6.5, sombra: .4, claro: .1 });
  if (humor === 'feliz') for (const s of [-1, 1]) fio(ctx, [[s * 62, 2], [s * 46, -12], [s * 30, 2]], { cor: '#2b1e1b', g: 7, sombra: .2 });
  else for (const s of [-1, 1]) { olho(ctx, s * 47, -3, 13.5); fio(ctx, humor === 'preocupa' ? [[s * 65, -14], [s * 48, -25], [s * 28, -30]] : [[s * 65, -9], [s * 47, -18], [s * 30, -10]], { cor: '#7a5233', g: 7.5, sombra: .3 }); }
  fio(ctx, humor === 'preocupa' ? [[-17, 51], [0, 44], [17, 51]] : humor === 'feliz' ? [[-36, 32], [-19, 48], [0, 53], [19, 48], [36, 32]] : [[-31, 38], [-15, 46], [0, 48], [15, 46], [31, 38]], { cor: '#3a2620', g: 5, sombra: .1 });
  if (humor === 'feliz') for (const s of [-1, 1]) { ctx.globalAlpha = .35; ctx.fillStyle = '#c2573a'; ctx.beginPath(); ctx.ellipse(s * 72, 26, 15, 10, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  const topo = []; for (let i = -5; i <= 5; i++) topo.push([[i * 9, -92 + Math.abs(i) * 2], [i * 12, -108 + Math.abs(i) * 3], [i * 16 + 4, -118 + Math.abs(i) * 5]]); franja(ctx, topo, { cor: PELO, g: 6.5, sombra: .25 });
}
function coleira(ctx, x, y, largo = 1, comp = 1) { const l = []; for (let k = 0; k < 2; k++) for (let i = -13; i <= 13; i++) { const a = i / 13, sx = x + a * 100 * largo, sy = y - Math.abs(a) * 26 + k * 10; l.push([[sx * 1, sy], [sx + a * 26, sy + 34 * comp], [sx + a * 40 + (sorte() - .5) * 14, sy + (64 + 30 * (1 - a * a) + sorte() * 14 - k * 16) * comp]]); } franja(ctx, l, { cor: COLEIRA, g: 7.5, sombra: .4 }); }
// a Sloth sentada, com o quadrado que está tecendo. Caixa de 600 × 640
function sloth(ctx, humor = '', { obra = true } = {}) {
  const pelo = manchado(...PELO), braco = o => tubo(ctx, { r: t => 33 - 6 * t + 3 * Math.sin(t * 3.1), cor: pelo, w: 12, h: 10, pontas: 26, ...o });
  for (const s of [-1, 1]) { tubo(ctx, { pts: [[300 + s * 80, 500], [300 + s * 150, 520], [300 + s * 158, 575]], r: t => 46 - 6 * t, cor: pelo, w: 12.5, h: 10, pontas: 20 }); }
  bola(ctx, 300, 432, 134, 142, pelo, { w: 13, h: 10.5 });
  for (const s of [-1, 1]) { garras(ctx, 300 + s * 160, 600, s > 0 ? .95 : Math.PI - .95, 44); bola(ctx, 300 + s * 152, 586, 45, 34, manchado('#9c6c43', '#8d5f3a', '#b27f52'), { w: 12, h: 9.5 }); }
  coleira(ctx, 300, 312, 1.12, 1.05);
  if (obra) { const X = 300, Y = 515; fio(ctx, [[340, 560], [358, 588], [362, 614], [344, 632], [300, 626], [262, 634]], { cor: '#c8902f', g: 7 }); quadrado(ctx, X, Y, 138, ['#efe3c6', '#b5532f', '#5d7f45', '#c8902f'], { gr: 15, ate: humor === 'feliz' ? 1 : .86, miolo: d => bola(ctx, X, Y, d, d, '#d9a63c', { w: 6, h: 5, sombra: 0 }) });  }
  if (humor === 'preocupa') { braco({ pts: [[190, 345], [128, 440], [170, 512], [232, 512]] }); garras(ctx, 236, 510, -.05, 42); braco({ pts: [[410, 345], [470, 402], [508, 372], [474, 316], [408, 292]] }); garras(ctx, 404, 292, Math.PI + .5, 40); }
  else if (humor === 'feliz') { braco({ pts: [[190, 345], [104, 300], [70, 210], [92, 130]] }); garras(ctx, 93, 126, -1.2, 46); braco({ pts: [[410, 345], [478, 440], [430, 520], [372, 516]] }); garras(ctx, 368, 514, Math.PI + .05, 42); }
  else { braco({ pts: [[190, 345], [122, 440], [166, 520], [232, 520]] }); garras(ctx, 236, 518, -.1, 42); braco({ pts: [[410, 345], [478, 440], [434, 512], [368, 500]] }); garras(ctx, 364, 498, Math.PI + .2, 46); }
  ctx.save(); ctx.translate(300, 214); ctx.rotate(humor === 'preocupa' ? .09 : humor === 'feliz' ? -.06 : -.03); cabecaSloth(ctx, humor); ctx.restore();
}
// Zé Sagui. Caixa de 420 × 520
function cabecaZe(ctx) {
  const cinza = manchado('#948a7f', '#a3998d', '#80766c');
  for (const s of [-1, 1]) { const t = []; for (let i = 0; i < 15; i++) { const a = (-.85 + i * .13) , l = 52 + sorte() * 18; t.push([[s * 62, -8], [s * (62 + Math.cos(a) * l * .6), -8 + Math.sin(a) * l * .7 - 6], [s * (62 + Math.cos(a) * l), -8 + Math.sin(a) * l * 1.1]]); } franja(ctx, t, { cor: ['#f6efe0', '#fffaf0', '#e6dcc8'], g: 7, sombra: .3 }); }
  bola(ctx, 0, 0, 74, 68, (t, f, x, y) => (y < -22 && Math.abs(x) < 17 + (-y - 22) * .16 ? '#f6efe0' : (x / 50) ** 2 + ((y - 16) / 44) ** 2 < 1 ? '#d8ae90' : cinza()), { w: 9.5, h: 7.8 });
  for (const s of [-1, 1]) { ctx.fillStyle = '#e9a13a'; ctx.beginPath(); ctx.arc(s * 24, 2, 14, 0, TAU); ctx.fill(); olho(ctx, s * 24, 2, 10); fio(ctx, [[s * 39, -15], [s * 25, -21], [s * 11, -14]], { cor: '#544a43', g: 5, sombra: .2 }); }
  bola(ctx, 0, 24, 13, 8, '#6b4a3c', { w: 6, h: 5, sombra: .3 }); fio(ctx, [[-20, 36], [0, 47], [22, 33]], { cor: '#46302a', g: 4.5, sombra: .1 });
}
function ze(ctx) {
  const pelo = manchado('#a29482', '#b5a48b', '#877a69'), anel = t => (Math.floor(t * 15) % 2 ? '#ddd3bf' : '#5b5148');
  tubo(ctx, { pts: [[250, 400], [330, 430], [380, 360], [345, 270], [385, 190]], r: t => 17 - 3 * t, cor: anel, w: 9, h: 7.5 });
  for (const s of [-1, 1]) { tubo(ctx, { pts: [[210 + s * 40, 405], [210 + s * 82, 430], [210 + s * 58, 482]], r: t => 25 - 8 * t, cor: pelo, w: 9.5, h: 8 }); bola(ctx, 210 + s * 62, 492, 27, 16, '#5b5148', { w: 8, h: 6.5 }); }
  bola(ctx, 210, 345, 72, 88, (t, f, x, y) => ((x - 210) / 40) ** 2 + ((y - 360) / 62) ** 2 < 1 ? '#dccdb0' : pelo(), { w: 10, h: 8 });
  tubo(ctx, { pts: [[155, 300], [90, 280], [62, 200], [78, 130]], r: t => 19 - 5 * t, cor: pelo, w: 9, h: 7.5, pontas: 14 }); bola(ctx, 80, 122, 18, 17, '#5b5148', { w: 7, h: 6 });
  // a “dica quente”: um bilhete de papel com ponto de exclamação
  ctx.save(); ctx.translate(70, 74); ctx.rotate(-.2); ctx.shadowColor = 'rgba(24,14,10,.45)'; ctx.shadowBlur = 7; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5; ctx.fillStyle = '#fffaf0'; ctx.fillRect(-46, -34, 92, 66); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#b0451f'; ctx.fillRect(-46, -34, 92, 12); ctx.font = '700 40px Mali, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!!!', 0, 22); ctx.restore();
  tubo(ctx, { pts: [[266, 300], [318, 340], [300, 400], [262, 412]], r: t => 19 - 5 * t, cor: pelo, w: 9, h: 7.5, pontas: 14 }); bola(ctx, 256, 412, 18, 15, '#5b5148', { w: 7, h: 6 });
  ctx.save(); ctx.translate(212, 190); ctx.scale(1.24, 1.24); ctx.rotate(.05); cabecaZe(ctx); ctx.restore();
}
// Dona Anta. Caixa de 500 × 540
function cabecaAnta(ctx) {
  const c = manchado('#97857a', '#a39084', '#88766b');
  for (const s of [-1, 1]) { tubo(ctx, { pts: [[s * 62, -62], [s * 88, -98], [s * 92, -130]], r: t => 26 * Math.sin(Math.PI * (.22 + t * .72)), cor: t => t > .74 ? '#f6efe0' : c(), w: 9.5, h: 8 }); tubo(ctx, { pts: [[s * 68, -72], [s * 88, -99], [s * 90, -114]], r: t => 11 * Math.sin(Math.PI * (.2 + t * .7)), cor: '#4f4139', w: 7, h: 6, sombra: 0 }); }
  bola(ctx, 0, 0, 98, 94, (t, f, x, y) => y > 26 ? manchado('#c2b1a2', '#cdbcad', '#b5a495')() : c(), { w: 11.5, h: 9.3 });
  const cr = []; for (let i = 0; i < 17; i++) cr.push([[(i - 8) * 3.2, -84 + Math.abs(i - 8) * .8], [(i - 8) * 5, -106], [(i - 8) * 7.5 + 4, -122 + Math.abs(i - 8) * 2.4]]); franja(ctx, cr, { cor: ['#3d302a', '#4b3b33'], g: 7, sombra: .3 });
  // a tromba curta, móvel, que passa da boca
  tubo(ctx, { pts: [[0, -26], [0, 30], [4, 82], [24, 122]], r: t => 40 - 15 * t, cor: manchado('#af9c8f', '#bba99b', '#a18e82'), w: 10.5, h: 8.4, vira: .5 });
  for (const s of [-1, 1]) { ctx.fillStyle = '#30241f'; ctx.beginPath(); ctx.ellipse(25 + s * 9, 126, 4.8, 6.5, s * .3, 0, TAU); ctx.fill(); }
  for (const s of [-1, 1]) { olho(ctx, s * 53, -16, 11.5); fio(ctx, [[s * 70, -30], [s * 54, -40], [s * 36, -44]], { cor: '#4f4139', g: 6, sombra: .25 }); }
}
function anta(ctx) {
  const c = manchado('#97857a', '#a39084', '#88766b');
  for (const s of [-1, 1]) { tubo(ctx, { pts: [[250 + s * 70, 440], [250 + s * 122, 462], [250 + s * 118, 500]], r: t => 47 - 8 * t, cor: c, w: 11.5, h: 9.5 }); bola(ctx, 250 + s * 116, 506, 42, 24, '#3d302a', { w: 9.5, h: 7.5 }); }
  bola(ctx, 250, 390, 128, 124, c, { w: 12, h: 9.8 });
  novelo(ctx, 250, 428, 66, '#7d93a0', { g: 7.5 });
  for (const s of [-1, 1]) { tubo(ctx, { pts: [[250 + s * 102, 330], [250 + s * 140, 400], [250 + s * 92, 456], [250 + s * 40, 452]], r: t => 33 - 6 * t, cor: c, w: 11, h: 9, pontas: 22 }); bola(ctx, 250 + s * 30, 452, 27, 24, '#3d302a', { w: 8.5, h: 7 }); }
  ctx.save(); ctx.translate(250, 200); ctx.rotate(-.04); ctx.scale(1.08, 1.08); cabecaAnta(ctx); ctx.restore();
}
