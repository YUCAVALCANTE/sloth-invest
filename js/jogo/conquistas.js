// Sloth.invest: selos. Celebram o que o próprio jogo consegue observar (fechar uma parte, resolver situações novas
// sem ajuda, revisar, ter certeza e acertar). Não liberam nada: XP não substitui domínio (GDD).
import { L } from './i18n.js';
import { h } from './ui.js';

const feitas = (st, ids) => ids.filter(id => st.missoes[id]?.concluida).length;
const doAto = (n, nome, icon) => ({
  id: `ato-${n}`, icone: icon, nome,
  desc: { pt: `Concluir todas as missões da parte ${n}.`, en: `Complete every mission in part ${n}.` },
  medir: (C, st) => { const ids = C.mundos.filter(m => m.ato === n).flatMap(m => m.missoes); return [feitas(st, ids), ids.length]; },
});
const doMundo = (id, n, icone, nome, desc) => ({ id, icone, nome, desc, medir: (C, st) => { const ids = C.mundos[n - 1]?.missoes || []; return [feitas(st, ids), ids.length || 3]; } });
export const CONQUISTAS = [
  { id: 'primeira', icone: 'lupa', nome: { pt: 'Primeiro passo', en: 'First step' }, desc: { pt: 'Concluir a primeira missão.', en: 'Complete the first mission.' },
    medir: (C, st) => [Math.min(1, feitas(st, C.ordem)), 1] },
  doAto(1, { pt: 'Fio firme', en: 'Steady yarn' }, 'olho'),
  doAto(2, { pt: 'Ponto certo', en: 'Right stitch' }, 'blocos'),
  doAto(3, { pt: 'Trama fechada', en: 'Tight weave' }, 'alvo'),
  doAto(4, { pt: 'Manta costurada', en: 'Blanket sewn' }, 'alvo'),
  { id: 'transferir', icone: 'pena', nome: { pt: 'Situação nova, sem ajuda', en: 'New situation, no help' }, desc: { pt: 'Resolver 6 situações novas sem pedir dica.', en: 'Solve 6 new situations without a hint.' },
    medir: (C, st) => [Math.min(6, Object.values(st.missoes).filter(m => m.transf && !m.transf.demo && !m.transf.pista).length), 6] },
  { id: 'calibrado', icone: 'alvo', nome: { pt: 'Certeza calibrada', en: 'Calibrated confidence' }, desc: { pt: 'Marcar “Tenho certeza” e acertar 5 vezes.', en: 'Pick “I\'m sure” and be right 5 times.' },
    medir: (C, st) => [Math.min(5, Object.values(st.missoes).flatMap(m => Object.values(m.previsoes || {})).filter(p => p?.certeza === 3 && p.acertou).length), 5] },
  { id: 'revisao', icone: 'relogio', nome: { pt: 'Revisão em dia', en: 'Review up to date' }, desc: { pt: 'Fazer a revisão em 5 dias diferentes.', en: 'Do the review on 5 different days.' },
    medir: (C, st) => [Math.min(5, (st.revisoes || []).length), 5] },
  { id: 'sequencia', icone: 'fogo', nome: { pt: 'Três dias seguidos', en: 'Three days in a row' }, desc: { pt: 'Jogar em 3 dias seguidos.', en: 'Play on 3 days in a row.' },
    medir: (C, st) => { let m = 0, run = 0, ant = null; for (const d of st.dias) { run = ant === d - 1 ? run + 1 : 1; ant = d; m = Math.max(m, run); } return [Math.min(3, m), 3]; } },
  { id: 'projeto', icone: 'balanca', nome: { pt: 'Projeto final aprovado', en: 'Final project passed' }, desc: { pt: 'Entregar a manta de uma família.', en: 'Deliver a family\'s blanket.' },
    medir: (C, st) => [st.missoes['projeto-final']?.concluida ? 1 : 0, 1] },
  doMundo('tesoura', 9, 'lupa', { pt: 'Tesoura guardada', en: 'Scissors put away' }, { pt: 'Concluir o mundo das taxas e dos impostos.', en: 'Complete the world of fees and taxes.' }),
  doMundo('firme', 10, 'escudo', { pt: 'Aguentou firme', en: 'Held on' }, { pt: 'Concluir o mundo das quedas e da euforia.', en: 'Complete the world of falls and euphoria.' }),
  doMundo('regras', 11, 'olho', { pt: 'Leu a etiqueta', en: 'Read the label' }, { pt: 'Concluir o mundo de quem vende e do que oferece.', en: 'Complete the world of who sells and what they offer.' }),
  { id: 'mesa', icone: 'pena', nome: { pt: 'Decisão escrita', en: 'Written decision' }, desc: { pt: 'Escrever uma decisão completa no caderno da oficina livre.', en: 'Write a complete decision in the open workshop notebook.' },
    medir: (C, st) => [Math.min(1, st.ajustes.oficina || 0), 1] },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => { const [a, b] = c.medir(C, st); return { ...c, a, b, ganha: b > 0 && a >= b }; });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// cada selo é uma roda de crochê (img/selo-*, de ferramentas/arte/pecas.js); o que falta aparece sem cor
export const selo = (c, ganha = true) => h('img', { class: `selo${ganha ? ' ganho' : ''}`, src: `img/selo-${c.id}.webp`, alt: '', width: 240, height: 240, loading: 'lazy' });
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'novas' }, h('p', { class: 'retorno-tit' }, L('Selo novo!', 'New badge!')),
    h('ul', { class: 'novas-lista' }, novas.map(c => h('li', {}, h('span', { class: 'carimbo' }, selo(c)), h('span', { class: 'novas-nome' }, h('b', {}, L(c.nome.pt, c.nome.en)), c.desc ? h('small', {}, L(c.desc.pt, c.desc.en)) : null)))));
}
