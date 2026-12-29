// Sloth.invest: a Sloth viva. Três poses do mesmo bicho de crochê (calma, feliz e preocupada) que se trocam devagar; ela respira e balança
// de leve, no ritmo de uma preguiça. Com "reduzir movimento" fica parada. Ao lado (ou no retrato, no celular), o balão com a fala.
import { h, bicho, nomeQuem } from './ui.js';

const POSES = ['', '-feliz', '-preocupa'];
export function slothViva(classe = '') {
  const el = h('div', { class: `sloth-viva ${classe}`, 'aria-hidden': 'true' }, POSES.map(p => h('img', { class: `pose p${p || '-calma'}`, src: `img/sloth${p}.webp`, alt: '', width: 840, height: 924 })));
  let tempo = null;
  return { el, reagir(tipo) {
    clearTimeout(tempo); el.classList.remove('feliz', 'preocupa');
    if (!tipo) return;
    el.classList.add(tipo);
    if (!el.classList.contains('no-palco')) tempo = setTimeout(() => el.classList.remove(tipo), 4200);
  } };
}
// O guia das telas focadas: retrato (celular) ou corpo inteiro (computador) com o balão. dizer(texto) troca a fala.
export function guia(limpar, rico) {
  const vivo = slothViva('no-palco'), balao = h('div', { class: 'balao', role: 'status' });
  const ret = h('span', { class: 'guia-ret', 'aria-hidden': 'true' }, POSES.map(s => h('img', { class: `gr${s || '-normal'}`, src: `img/retrato-sloth${s}.webp`, alt: '', width: 280, height: 280 })));
  const el = h('div', { class: 'guia' }, h('div', { class: 'guia-fala' }, ret, balao), vivo.el);
  return { el, balao, dizer(txt) { limpar(balao).append(rico(txt)); }, reagir(x) { vivo.reagir(x); el.dataset.humor = x || ''; } };
}
export { bicho, nomeQuem };
