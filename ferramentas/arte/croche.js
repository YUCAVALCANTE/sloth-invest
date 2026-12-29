// Sloth.invest: crochê em canvas. Tudo nasce de um só laço de fio (lobo): dois laços fazem um ponto, pontos fazem fileiras,
// fileiras fazem tubos (bichos), panos (folhas, botões, letras) e quadrados (o mapa). Roda no Chromium, por ferramentas/arte/render.mjs.
const TAU = Math.PI * 2;
let _s = 7; const semear = n => { _s = n >>> 0 || 1; }; const sorte = () => { _s ^= _s << 13; _s >>>= 0; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { a = Array.isArray(a) ? a : hex(a); b = Array.isArray(b) ? b : hex(b); return a.map((x, i) => x + (b[i] - x) * k); };
const rgb = (c, a = 1) => { c = Array.isArray(c) ? c : hex(c); return `rgba(${c.map(x => Math.round(Math.max(0, Math.min(255, x)))).join(',')},${a})`; };
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const K = 4; // resolução do carimbo do laço
const cache = new Map();
// um laço de fio torcido: folha gorda, com luz em cima, sombra embaixo e as pernas do fio cruzando em diagonal
function carimbo(cor, luz, var_) {
  const k = `${cor}|${luz}|${var_}`; if (cache.has(k)) return cache.get(k);
  const W = 30 * K, H = 15 * K, c = tela(W, H), x = c.getContext('2d'), base = hex(cor), esc = mix(base, [28, 16, 14], .62), cl = mix(base, [255, 246, 226], .42);
  const L = luz / 10; const tom = v => mix(mix(esc, base, Math.min(1, v * 1.5)), cl, Math.max(0, v - .62) * 1.7);
  const forma = () => { x.beginPath(); x.moveTo(1 * K, 7.5 * K); x.bezierCurveTo(4 * K, .2 * K, 21 * K, -.6 * K, 29 * K, 6.2 * K); x.bezierCurveTo(29.6 * K, 8 * K, 28 * K, 9.6 * K, 26 * K, 10.4 * K); x.bezierCurveTo(16 * K, 16.4 * K, 4 * K, 14.6 * K, 1 * K, 7.5 * K); x.closePath(); };
  forma(); const g = x.createLinearGradient(0, 0, 4 * K, H); g.addColorStop(0, rgb(tom(L + .16))); g.addColorStop(.38, rgb(tom(L))); g.addColorStop(.8, rgb(tom(L - .3))); g.addColorStop(1, rgb(tom(L - .5))); x.fillStyle = g; x.fill();
  x.save(); forma(); x.clip(); x.lineCap = 'round';
  for (let i = -2; i < 9; i++) { const a = (i * 4.1 + var_ * 1.3) * K; x.beginPath(); x.moveTo(a, 15 * K); x.quadraticCurveTo(a + 4 * K, 8 * K, a + 9.5 * K, 0); x.lineWidth = 1.05 * K; x.strokeStyle = rgb(tom(L - .48), .6); x.stroke(); x.beginPath(); x.moveTo(a + 1.5 * K, 14 * K); x.quadraticCurveTo(a + 5.6 * K, 7.6 * K, a + 11 * K, .4 * K); x.lineWidth = .8 * K; x.strokeStyle = rgb(tom(L + .3), .5); x.stroke(); }
  for (let i = 0; i < 26; i++) { const a = Math.abs(Math.sin(i * 12.9 + var_ * 7)) * 30 * K, b = Math.abs(Math.sin(i * 7.7 + var_)) * 15 * K; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 3 * K, b - 1.6 * K); x.lineWidth = .3 * K; x.strokeStyle = rgb(i % 2 ? cl : esc, .32); x.stroke(); }
  x.restore(); forma(); x.lineWidth = .8 * K; x.strokeStyle = rgb(mix(esc, [20, 10, 10], .3), .55); x.stroke();
  cache.set(k, c); return c;
}
const q = l => Math.max(1, Math.min(10, Math.round(l * 10)));
// desenha um laço centrado em x,y; c = comprimento, g = grossura, a = ângulo
function laco(ctx, x, y, c, g, a, cor, luz) { const im = carimbo(cor, q(luz), (sorte() * 4) | 0); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(im, -c / 2, -g / 2, c, g); ctx.restore(); }
// ponto baixo visto de frente: um V com o bico para onde a peça cresce ao contrário (a = direção da fileira)
function ponto(ctx, x, y, w, h, a, cor, luz, ap = 1) {
  const ca = Math.cos(a), sa = Math.sin(a), e = (dx, dy) => [x + dx * ca - dy * sa, y + dx * sa + dy * ca], ab = .98; // abertura do V
  const L1 = Math.hypot(w * .5 * ap, h) * 1.12, t = Math.atan2(h, w * .5 * ap) ;
  let p = e(-w * .245 * ap, 0); laco(ctx, p[0], p[1], L1, Math.max(w * .5 * Math.max(ap, .4), h * .46), a + t * ab, cor, luz + .03);
  p = e(w * .245 * ap, 0); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a - t * ab); ctx.scale(-1, 1); const im = carimbo(cor, q(luz - .06), (sorte() * 4) | 0), g = Math.max(w * .5 * Math.max(ap, .4), h * .46); ctx.drawImage(im, -L1 / 2, -g / 2, L1, g); ctx.restore();
}
function fiapos(ctx, x, y, r, cor, n = 3) { for (let i = 0; i < n; i++) { const a = sorte() * TAU, l = r * (.5 + sorte() * .9); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * .7 + (sorte() - .5) * r, y + Math.sin(a) * l * .7 + (sorte() - .5) * r, x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l * 1.2); ctx.lineWidth = .55; ctx.strokeStyle = rgb(mix(cor, '#fff6e0', .35), .5); ctx.stroke(); } }
// curva suave por pontos
function curva(pts, n = 80) { const o = []; const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))]; for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < n / (pts.length - 1); j++) { const t = j / (n / (pts.length - 1)), [a, b, c, d] = [P(k - 1), P(k), P(k + 1), P(k + 2)]; const f = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3); o.push([f(0), f(1)]); } o.push(pts[pts.length - 1]); return o; }
const LUZ = [-.46, -.62, .64];
// peça roliça recheada (amigurumi): espinha, raio ao longo dela e cor por ponto. Cada fileira dá a volta e some na borda.
function tubo(ctx, { pts, r, cor, w = 13, h = 10.5, vira = .3, sombra = 1, gira = 0, claro = 0, pontas = 0 }) {
  const esp = curva(pts, 160), comp = [0]; for (let i = 1; i < esp.length; i++) comp.push(comp[i - 1] + Math.hypot(esp[i][0] - esp[i - 1][0], esp[i][1] - esp[i - 1][1]));
  const tot = comp[comp.length - 1], em = d => { let i = 1; while (i < comp.length - 1 && comp[i] < d) i++; const k = (d - comp[i - 1]) / (comp[i] - comp[i - 1] || 1); return [esp[i - 1][0] + (esp[i][0] - esp[i - 1][0]) * k, esp[i - 1][1] + (esp[i][1] - esp[i - 1][1]) * k]; };
  const R0 = typeof r === 'function' ? r : () => r, cap = pontas / tot, R = t => R0(t) * (cap ? Math.sqrt(Math.max(.06, 1 - Math.max(0, 1 - t / cap) ** 2)) * Math.sqrt(Math.max(.06, 1 - Math.max(0, 1 - (1 - t) / cap) ** 2)) : 1), C = typeof cor === 'function' ? cor : () => cor;
  const c = tela(ctx.canvas.width, ctx.canvas.height), x = c.getContext('2d'); x.setTransform(ctx.getTransform());
  const rows = [], inc = t => (R(Math.min(1, t + .012)) - R(Math.max(0, t - .012))) / (tot * (Math.min(1, t + .012) - Math.max(0, t - .012)));
  const ds = []; for (let d = 0; d < tot;) { ds.push(d); d += h * Math.max(.2, 1 / Math.hypot(1, inc(d / tot))); } if (tot - ds[ds.length - 1] > h * .15) ds.push(tot);
  for (const d of ds) { const p = em(d), a = em(Math.max(0, d - 2)), b = em(Math.min(tot, d + 2)), T = Math.atan2(b[1] - a[1], b[0] - a[0]), t = d / tot, dr = inc(t); { let k = Math.atan2(em(Math.min(tot, d + 9))[1] - p[1], em(Math.min(tot, d + 9))[0] - p[0]) - Math.atan2(p[1] - em(Math.max(0, d - 9))[1], p[0] - em(Math.max(0, d - 9))[0]); k = Math.atan2(Math.sin(k), Math.cos(k)) / 9; rows.push({ p, T, t, r: Math.max(1, R(t)), dr, k: d > 9 && d < tot - 9 ? k : 0 }); } }
  // miolo escuro, para o vão entre os pontos
  x.beginPath(); rows.forEach((o, i) => { const X = o.p[0] - Math.sin(o.T) * o.r * .96, Y = o.p[1] + Math.cos(o.T) * o.r * .96; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); [...rows].reverse().forEach(o => x.lineTo(o.p[0] + Math.sin(o.T) * o.r * .96, o.p[1] - Math.cos(o.T) * o.r * .96)); x.closePath(); x.fillStyle = rgb(mix(C(.5, 0), [30, 16, 14], .66)); x.fill();
  for (const o of rows) {
    const n = Math.max(3, Math.round(Math.PI * o.r / w)), lista = []; for (let j = -1; j <= n + 1; j++) { const f = ((j + .5 + (gira + o.t * 2.3) % 1) / n - .5) * Math.PI; if (Math.abs(f) < 1.5) lista.push(f); }
    lista.sort((a, b) => Math.abs(b) - Math.abs(a));
    for (const f of lista) {
      const s = Math.sin(f), k = Math.cos(f), nx = -Math.sin(o.T), ny = Math.cos(o.T), tx = Math.cos(o.T), ty = Math.sin(o.T), X = o.p[0] + nx * o.r * s + tx * vira * o.r * .5 * (k - .6), Y = o.p[1] + ny * o.r * s + ty * vira * o.r * .5 * (k - .6);
      const dd = Math.max(-2.2, Math.min(2.2, o.dr)), m = Math.hypot(1, dd), N3 = [(nx * s - tx * dd) / m, (ny * s - ty * dd) / m, k / m], l = Math.max(0, N3[0] * LUZ[0] + N3[1] * LUZ[1] + N3[2] * LUZ[2]);
      const cc = C(o.t, f, X, Y); if (!cc) continue; ponto(x, X, Y, w * Math.max(.34, k) * 1.06, h * 1.22 * Math.max(.75, Math.min(2.4, 1 - o.k * o.r * s)), o.T - Math.PI / 2, cc, .2 + l * .72 + claro + (sorte() - .5) * .07, 1);
      if (k < .3 && sorte() < .5) fiapos(x, X, Y, w * .7, cc, 1);
    }
  }
  if (sombra) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowColor = `rgba(24,14,10,${.5 * sombra})`; ctx.shadowBlur = 16 * sombra; ctx.shadowOffsetX = 5 * sombra; ctx.shadowOffsetY = 9 * sombra; ctx.drawImage(c, 0, 0); ctx.restore(); } else { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore(); }
}
const bola = (ctx, x, y, rx, ry, cor, o = {}) => tubo(ctx, { pts: [[x, y - ry * .985], [x, y], [x, y + ry * .985]], r: t => rx * Math.sqrt(Math.max(.012, 1 - (2 * t - 1) ** 2)), cor, ...o });
// correntinha ao longo de um caminho: elos que se cobrem (contornos, cipós, arremates)
function corrente(ctx, pts, { cor, w = 11, luz = .72, sombra = .6, fechado = false, suave = true }) {
  const e = suave ? curva(fechado ? [...pts, pts[0]] : pts, Math.max(160, pts.length * 10)) : fechado ? [...pts, pts[0]] : pts, c = tela(ctx.canvas.width, ctx.canvas.height), x = c.getContext('2d'); x.setTransform(ctx.getTransform());
  let falta = 0, passo = w * .82; for (let i = 1; i < e.length; i++) { let [ax, ay] = e[i - 1], [bx, by] = e[i], d = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax), k = falta; while (k < d) { const X = ax + (bx - ax) * k / d, Y = ay + (by - ay) * k / d, cc = typeof cor === 'function' ? cor(X, Y) : cor; ponto(x, X, Y, w, w * .95, a - Math.PI / 2, cc, luz + (sorte() - .5) * .08); k += passo; } falta = k - d; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (sombra) { ctx.shadowColor = `rgba(24,14,10,${.55 * sombra})`; ctx.shadowBlur = 8; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5; } ctx.drawImage(c, 0, 0); ctx.restore();
}
// fio solto, torcido
function fio(ctx, pts, { cor, g = 7, sombra = .7, luz = .74 }) {
  const e = curva(pts, Math.max(120, pts.length * 40)), c = tela(ctx.canvas.width, ctx.canvas.height), x = c.getContext('2d'); x.setTransform(ctx.getTransform());
  let falta = 0; for (let i = 1; i < e.length; i++) { const [ax, ay] = e[i - 1], [bx, by] = e[i], d = Math.hypot(bx - ax, by - ay) || .01, a = Math.atan2(by - ay, bx - ax); let k = falta; while (k < d) { laco(x, ax + (bx - ax) * k / d, ay + (by - ay) * k / d, g * 2.1, g, a + .42, cor, luz); k += g * .62; } falta = k - d; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (sombra) { ctx.shadowColor = `rgba(24,14,10,${.55 * sombra})`; ctx.shadowBlur = 7; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5; } ctx.drawImage(c, 0, 0); ctx.restore();
}
// pano: fileiras retas dentro de um contorno (Path2D). cor(x, y) escolhe o fio de cada ponto
function pano(ctx, dentro, caixa, { cor, w = 12, h = 10, a = 0, luz = .62, sombra = 1, relevo = null }) {
  const [x0, y0, x1, y1] = caixa, c = tela(ctx.canvas.width, ctx.canvas.height), x = c.getContext('2d'); x.setTransform(ctx.getTransform());
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + w, C = typeof cor === 'function' ? cor : () => cor, ca = Math.cos(a), sa = Math.sin(a), prova = tela(1, 1).getContext('2d');
  if (dentro instanceof Path2D) { x.fillStyle = rgb(mix(C(cx, cy) || '#7a5a40', [26, 16, 12], .5)); x.fill(dentro); }
  for (let v = -R; v < R; v += h) for (let u = -R; u < R; u += w) { const X = cx + u * ca - v * sa, Y = cy + u * sa + v * ca; if (X < x0 - w || X > x1 + w || Y < y0 - h || Y > y1 + h || !(dentro instanceof Path2D ? prova.isPointInPath(dentro, X, Y) : dentro(X, Y))) continue; const cc = C(X, Y); if (cc) ponto(x, X, Y, w * 1.08, h * 1.28, a, cc, luz + (relevo ? relevo(X, Y) : 0) + (sorte() - .5) * .07); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (sombra) { ctx.shadowColor = `rgba(24,14,10,${.5 * sombra})`; ctx.shadowBlur = 14 * sombra; ctx.shadowOffsetX = 4 * sombra; ctx.shadowOffsetY = 7 * sombra; } ctx.drawImage(c, 0, 0); ctx.restore();
}
// folha: duas metades com fileiras em espinha a partir da nervura
function folha(ctx, x, y, comp, larg, ang, cor, { w = 10, nerv, sombra = .8 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const c = tela(ctx.canvas.width, ctx.canvas.height), k = c.getContext('2d'); k.setTransform(ctx.getTransform());
  const L = t => larg * Math.sin(Math.PI * Math.min(1, t * .92 + .06)) ** .8; const n = Math.round(comp / (w * .72));
  for (const lado of [-1, 1]) for (let i = 0; i < n; i++) { const t = i / n, l = L(t), m = Math.max(1, Math.round(l / (w * .92))); for (let j = m; j >= 0; j--) { const d = j / m * l; laco(k, t * comp + d * .55, lado * (d + 2), w * 1.6, w * .84, lado * .98, cor, .66 - j / m * .12 + (lado < 0 ? .1 : -.07) + (sorte() - .5) * .07); } }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowColor = `rgba(20,14,10,${.5 * sombra})`; ctx.shadowBlur = 9; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6; ctx.drawImage(c, 0, 0); ctx.restore();
  corrente(ctx, [[-w, 0], [comp * .5, 0], [comp * 1.02, 0]], { cor: nerv || rgbHex(mix(cor, '#fff4cf', .28)), w: w * .72, sombra: .3 }); ctx.restore();
}
const rgbHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
// novelo: feixes de fio enrolados em direções diferentes sobre uma esfera
function novelo(ctx, x, y, R, cor, { g = 7, ponta = null } = {}) {
  const c = tela(ctx.canvas.width, ctx.canvas.height), k = c.getContext('2d'); k.setTransform(ctx.getTransform()); k.beginPath(); k.arc(x, y, R, 0, TAU); k.fillStyle = rgb(mix(cor, [30, 16, 14], .55)); k.fill();
  k.save(); k.beginPath(); k.arc(x, y, R + 1.5, 0, TAU); k.clip();
  for (const [ang, de, ate, ab] of [[.2, -1, 1, .25], [1.5, -.72, .25, .5], [-.75, -.4, .5, .55], [.62, -.3, .34, .7]]) for (let o = de; o <= ate; o += g * .86 / R) { const raio = Math.sqrt(Math.max(0, 1 - o * o)) * R, n = Math.max(4, Math.round(raio * Math.PI / (g * .7))); for (let i = 0; i <= n; i++) { const f = i / n * Math.PI, u = -Math.cos(f) * raio, v = o * R + Math.sin(f) * raio * ab * .5 * (o < 0 ? 1 : 1) - raio * ab * .25, ca = Math.cos(ang), sa = Math.sin(ang), X = x + u * ca - v * sa, Y = y + u * sa + v * ca, dx = (X - x) / R, dy = (Y - y) / R, z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)), l = Math.max(0, dx * LUZ[0] + dy * LUZ[1] + z * LUZ[2]); laco(k, X, Y, g * 2, g, ang + Math.atan2(Math.cos(f) * ab * .5, Math.sin(f) + .001) + .4, cor, .16 + l * .76); } }
  k.restore(); if (ponta) fio(ctx, ponta, { cor, g }); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowColor = 'rgba(24,14,10,.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 9; ctx.drawImage(c, 0, 0); ctx.restore();
}
// quadrado da vovó: voltas de grupinhos de três pontos altos em torno de um miolo
function quadrado(ctx, x, y, lado, voltas, { gr = 17, miolo = null, ate = null, fundo = null } = {}) {
  const c = tela(ctx.canvas.width, ctx.canvas.height), k = c.getContext('2d'); k.setTransform(ctx.getTransform()); const dentro = lado / 2 - voltas.length * gr;
  if (fundo) { k.fillStyle = fundo; k.fillRect(x - lado / 2 + 3, y - lado / 2 + 3, lado - 6, lado - 6); }
  voltas.forEach((cor, v) => { if (!cor) return; const m = dentro + gr * (v + .5), grupos = Math.max(3, Math.round(2 * m / (gr * 1.32))); for (let l = 0; l < 4; l++) for (let g = 0; g < grupos; g++) { const f = (v * 4 + l + g / grupos) / (voltas.length * 4); if (ate != null && f > ate) continue; const u = -m + (g + .5) * 2 * m / grupos; for (const d of [-1, 0, 1]) { const du = u + d * gr * .36, a = l * Math.PI / 2, X = x + du * Math.cos(a) + m * Math.sin(a), Y = y + du * Math.sin(a) - m * Math.cos(a), lz = .66 - l % 4 * .035 + (l === 0 || l === 3 ? .06 : -.05); laco(k, X, Y, gr * 1.34, gr * .52, a - Math.PI / 2 + d * .2, cor, lz + (sorte() - .5) * .08); }
      // os cantos: um leque
      if (g === 0) for (const d of [-.5, 0, .5]) { const a = l * Math.PI / 2 - Math.PI * .75, rr = m * Math.SQRT2 * .97, b = a + Math.PI / 2; laco(k, x + Math.cos(a) * rr + Math.cos(b) * d * gr * .8, y + Math.sin(a) * rr + Math.sin(b) * d * gr * .8, gr * 1.5, gr * .56, a + d * .75, cor, .64); } } });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowColor = 'rgba(24,14,10,.5)'; ctx.shadowBlur = 9; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 5; ctx.drawImage(c, 0, 0); ctx.restore(); if (miolo) miolo(dentro);
}
// franja: fios compridos (a coleira da preguiça, os tufos do sagui, a crina da anta)
function franja(ctx, lista, { cor, g = 6, sombra = .5 }) { for (const pts of lista) fio(ctx, pts, { cor: Array.isArray(cor) ? cor[(sorte() * cor.length) | 0] : cor, g: g * (.85 + sorte() * .3), sombra, luz: .5 + sorte() * .25 }); }
// agulha de crochê de metal ou madeira
function agulha(ctx, x, y, comp, ang, cor = '#b98146') { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.shadowColor = 'rgba(24,14,10,.5)'; ctx.shadowBlur = 9; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 8; const g = ctx.createLinearGradient(0, -8, 0, 9); g.addColorStop(0, rgb(mix(cor, '#fff3d6', .55))); g.addColorStop(.35, cor); g.addColorStop(1, rgb(mix(cor, '#2a1408', .55))); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(comp * .3, -8.5); ctx.lineTo(comp * .9, -5.4); ctx.quadraticCurveTo(comp * .935, -5.5, comp * .945, -1); ctx.lineTo(comp * .958, 1); ctx.quadraticCurveTo(comp * .955, -7.5, comp * .975, -7.5); ctx.quadraticCurveTo(comp * 1.012, -6, comp * 1.008, 1); ctx.quadraticCurveTo(comp, 7, comp * .96, 5.6); ctx.lineTo(comp * .3, 8.5); ctx.lineTo(0, 7); ctx.quadraticCurveTo(-8, 0, 0, -7); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,248,226,.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -3.6); ctx.lineTo(comp * .88, -2.8); ctx.stroke(); ctx.restore(); }
// olho de botão de segurança: preto, brilhante, com pálpebra opcional de fio
function olho(ctx, x, y, r, { cor = '#1d120e', palpebra = null, abre = 1 } = {}) { ctx.save(); ctx.shadowColor = 'rgba(20,10,6,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; const g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#6d5142'); g.addColorStop(.35, cor); g.addColorStop(1, '#0a0504'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(x - r * .32, y - r * .36, r * .24, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x + r * .34, y + r * .36, r * .15, 0, TAU); ctx.fill(); ctx.restore(); }
