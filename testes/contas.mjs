// Confere a conta: os números do GDD, todas as bancadas (a posição inicial não passa, a solução passa) e o projeto final.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { MODELOS, cumpre, inicial, futuro, real, aliquota } from '../js/jogo/contas.js';
const perto = (a, b, m, tol = 0.0051) => assert.ok(Math.abs(a - b) < tol, `${m || ''}: ${a} ≠ ${b}`);
perto(futuro(10000, 6, 20), 32071.35, 'sem taxa'); perto(futuro(10000, 4, 20), 21911.23, 'com taxa'); perto(real(12, 5), 6.6667, 'ganho real', .001);
assert.deepEqual([1, 180, 181, 360, 361, 720, 721].map(aliquota), [22.5, 22.5, 20, 20, 17.5, 17.5, 15], 'tabela regressiva');
const C = JSON.parse(fs.readFileSync(process.env.SLT_SAIDA || new URL('../conteudo/jogo.json', import.meta.url)));
const labs = [];
for (const m of Object.values(C.missoes)) for (const e of [...m.etapas, m.transf]) if (e.tipo === 'lab') labs.push([m.id, e]);
for (const c of C.projeto?.familias || []) for (const d of c.decisoes) if (d.lab?.tipo === 'lab') labs.push([`projeto ${c.id || ''} · ${d.tema.pt}`, d.lab]);
let falhas = 0; const usados = new Set();
for (const [id, e] of labs) {
  usados.add(e.modelo); const lidas = Object.fromEntries(e.cenario.campos.filter(k => k.tipo === 'duvida').map(k => [k.id, true]));
  const passa = v => { const o = MODELOS[e.modelo](e.cenario, v); return e.metas.filter(m => !cumpre(m.c, o)); };
  const ini = inicial(e.cenario), f0 = passa(ini), sol = { ...ini, ...lidas, ...e.solucao }, f1 = passa(sol);
  if (!f0.length) { falhas++; console.error(`${id}: a posição inicial já passa`); }
  const ver = () => JSON.stringify(MODELOS[e.modelo](e.cenario, sol), (k, x) => (Array.isArray(x) && x.length > 6 ? undefined : typeof x === 'number' ? Math.round(x * 100) / 100 : x)).slice(0, 900);
  if (f1.length) { falhas++; console.error(`${id}: a solução não cumpre ${JSON.stringify(f1.map(m => m.c))}`, ver()); }
  if (process.argv.includes('--ver')) console.log(id, ver());
}
// a missão de referência do GDD: 2% ao ano por 20 anos custam cerca de R$ 10.160
const ref = C.missoes.m09a?.etapas.find(e => e.tipo === 'lab');
if (ref) { const o = MODELOS.tesoura(ref.cenario, { ...inicial(ref.cenario), taxaA: 0, taxaB: 2, anos: 20 }); perto(o.dif, 10160.12, 'tesoura de 2%', .02); }
if (falhas) process.exit(1);
console.log(`contas ok: números do GDD e ${labs.length} bancadas (${usados.size} modelos).`);
