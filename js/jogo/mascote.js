// Eel.grid: o Eel vivo. Uma tira de dez quadros da escultura (img/eel-normal-tira.webp e eel-feliz-tira.webp) que o CSS passa em passos,
// como animação de bonecos. Com "reduzir movimento" fica o primeiro quadro. Ao lado (ou no retrato, no celular), o balão com a fala.
import { h, bicho, nomeQuem } from './ui.js';

export function eelVivo(classe = '') {
  const el = h('div', { class: `eel-vivo ${classe}`, 'aria-hidden': 'true' }, h('i', { class: 'ev-normal' }), h('i', { class: 'ev-feliz' }), h('i', { class: 'ev-preocupa' }));
  let tempo = null;
  return { el, reagir(tipo) {
    clearTimeout(tempo); el.classList.remove('feliz', 'preocupa');
    if (!tipo) return;
    el.classList.add(tipo);
    if (tipo === 'preocupa' && !el.classList.contains('no-palco')) tempo = setTimeout(() => el.classList.remove(tipo), 2600);
  } };
}
// O guia das telas focadas: retrato (celular) ou corpo inteiro (computador) com o balão. dizer(texto) troca a fala.
export function guia(limpar, rico) {
  const vivo = eelVivo('no-palco'), balao = h('div', { class: 'balao', role: 'status' });
  const ret = h('span', { class: 'guia-ret', 'aria-hidden': 'true' }, ['', '-feliz', '-preocupa'].map(s => h('img', { class: `gr${s || '-normal'}`, src: `img/retrato-eel${s}.webp`, alt: '', width: 200, height: 200 })));
  const el = h('div', { class: 'guia' }, h('div', { class: 'guia-fala' }, ret, balao), vivo.el);
  return { el, balao, dizer(txt) { limpar(balao).append(rico(txt)); }, reagir(x) { vivo.reagir(x); el.dataset.humor = x || ''; } };
}
export { bicho, nomeQuem };
