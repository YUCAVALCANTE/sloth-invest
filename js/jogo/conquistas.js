// Eel.grid: selos. Celebram o que o próprio jogo consegue observar (fechar uma parte, resolver situações novas
// sem ajuda, revisar, ter certeza e acertar). Não liberam nada: XP não substitui domínio (GDD).
import { L } from './i18n.js';
import { h } from './ui.js';

const feitas = (st, ids) => ids.filter(id => st.missoes[id]?.concluida).length;
const doAto = (n, nome, icon) => ({
  id: `ato-${n}`, icone: icon, nome,
  desc: { pt: `Concluir todas as missões da parte ${n}.`, en: `Complete every mission in part ${n}.` },
  medir: (C, st) => { const ids = C.mundos.filter(m => m.ato === n).flatMap(m => m.missoes); return [feitas(st, ids), ids.length]; },
});
export const CONQUISTAS = [
  { id: 'primeira', icone: 'lupa', nome: { pt: 'Primeiro passo', en: 'First step' }, desc: { pt: 'Concluir a primeira missão.', en: 'Complete the first mission.' },
    medir: (C, st) => [Math.min(1, feitas(st, C.ordem)), 1] },
  doAto(1, { pt: 'Casa protegida', en: 'Protected home' }, 'olho'),
  doAto(2, { pt: 'Sol guardado', en: 'Stored sun' }, 'blocos'),
  doAto(3, { pt: 'Rede em equilíbrio', en: 'Balanced grid' }, 'alvo'),
  doAto(4, { pt: 'Vila acesa', en: 'Village lit up' }, 'alvo'),
  { id: 'transferir', icone: 'pena', nome: { pt: 'Situação nova, sem ajuda', en: 'New situation, no help' }, desc: { pt: 'Resolver 6 situações novas sem pedir dica.', en: 'Solve 6 new situations without a hint.' },
    medir: (C, st) => [Math.min(6, Object.values(st.missoes).filter(m => m.transf && !m.transf.demo && !m.transf.pista).length), 6] },
  { id: 'calibrado', icone: 'alvo', nome: { pt: 'Certeza calibrada', en: 'Calibrated confidence' }, desc: { pt: 'Marcar “Tenho certeza” e acertar 5 vezes.', en: 'Pick “I\'m sure” and be right 5 times.' },
    medir: (C, st) => [Math.min(5, Object.values(st.missoes).flatMap(m => Object.values(m.previsoes || {})).filter(p => p?.certeza === 3 && p.acertou).length), 5] },
  { id: 'revisao', icone: 'relogio', nome: { pt: 'Revisão em dia', en: 'Review up to date' }, desc: { pt: 'Fazer a revisão em 5 dias diferentes.', en: 'Do the review on 5 different days.' },
    medir: (C, st) => [Math.min(5, (st.revisoes || []).length), 5] },
  { id: 'sequencia', icone: 'fogo', nome: { pt: 'Três dias seguidos', en: 'Three days in a row' }, desc: { pt: 'Jogar em 3 dias seguidos.', en: 'Play on 3 days in a row.' },
    medir: (C, st) => { let m = 0, run = 0, ant = null; for (const d of st.dias) { run = ant === d - 1 ? run + 1 : 1; ant = d; m = Math.max(m, run); } return [Math.min(3, m), 3]; } },
  { id: 'projeto', icone: 'balanca', nome: { pt: 'Projeto final aprovado', en: 'Final project passed' }, desc: { pt: 'Entregar o plano de energia da vila.', en: 'Deliver the village energy plan.' },
    medir: (C, st) => [st.missoes['projeto-final']?.concluida ? 1 : 0, 1] },
  { id: 'seguro', icone: 'escudo', nome: { pt: 'Quadro seguro', en: 'Safe panel' }, desc: { pt: 'Concluir as missões de proteção e de circuitos (mundos 3 e 4).', en: 'Complete the protection and circuit missions (worlds 3 and 4).' },
    medir: (C, st) => { const ids = C.mundos.filter(m => m.numero === 3 || m.numero === 4).flatMap(m => m.missoes); return [feitas(st, ids), ids.length || 6]; } },
  { id: 'oficina', icone: 'pena', nome: { pt: 'Casa medida', en: 'Measured home' }, desc: { pt: 'Anotar 5 aparelhos da sua casa na oficina livre.', en: 'List 5 of your own appliances in the open workshop.' },
    medir: (C, st) => [Math.min(5, st.ajustes.oficina || 0), 5] },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => { const [a, b] = c.medir(C, st); return { ...c, a, b, ganha: b > 0 && a >= b }; });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// cada selo é uma peça de metal pintado (img/selos, de ferramentas/arte/pecas.py); o que falta aparece sem cor
export const selo = (c, ganha = true) => h('img', { class: `selo${ganha ? ' ganho' : ''}`, src: `img/selos/${c.id}.webp`, alt: '', width: 160, height: 160, loading: 'lazy' });
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'novas' }, h('p', { class: 'retorno-tit' }, L('Selo novo!', 'New badge!')),
    h('ul', { class: 'novas-lista' }, novas.map(c => h('li', {}, h('span', { class: 'carimbo' }, selo(c)), h('span', { class: 'novas-nome' }, h('b', {}, L(c.nome.pt, c.nome.en)), c.desc ? h('small', {}, L(c.desc.pt, c.desc.en)) : null)))));
}
