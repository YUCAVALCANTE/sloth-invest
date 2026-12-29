// Desenha as peças de crochê no Chromium e grava em PNG. Uso: node ferramentas/arte/render.mjs <arquivo de cenas.js> <pasta de saída> [filtro]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , arq, saida, filtro] = process.argv, aqui = path.dirname(new URL(import.meta.url).pathname);
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => console.log(m.text()));
await p.setContent('<!doctype html><body></body>');
const fontes = path.join(aqui, '../../fontes'); if (fs.existsSync(fontes)) for (const f of fs.readdirSync(fontes).filter(f => /700|600/.test(f))) await p.evaluate(async ([n, d]) => { const x = new FontFace(n, `url(data:font/woff2;base64,${d})`); await x.load(); document.fonts.add(x); }, [f.split('-latin')[0], fs.readFileSync(path.join(fontes, f)).toString('base64')]);
for (const f of ['croche.js', 'bichos.js', 'pecas.js']) if (fs.existsSync(path.join(aqui, f))) await p.addScriptTag({ content: fs.readFileSync(path.join(aqui, f), 'utf8') });
if (arq !== '-') await p.addScriptTag({ content: fs.readFileSync(arq, 'utf8') });
fs.mkdirSync(saida, { recursive: true });
for (const n of await p.evaluate(() => Object.keys(CENAS))) { if (filtro && !new RegExp(filtro).test(n)) continue; const t = Date.now(); const d = await p.evaluate(n => { semear(11); const [w, h, f, e = 2] = CENAS[n], c = tela(w * e, h * e), x = c.getContext('2d'); x.scale(e, e); f(x, w, h); return c.toDataURL('image/png'); }, n); fs.writeFileSync(path.join(saida, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(n, Date.now() - t, 'ms'); }
await b.close();
