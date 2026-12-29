// Eel.grid: idioma das páginas de leitura (ementa, aulas e 404) e o pequeno móbile de mexer da ementa.
import { idiomaInicial, setLang, getLang, L } from './jogo/i18n.js';
import { pesos, num } from './jogo/movel.js';
const prova = document.querySelector('[data-prova]');
function pintarProva() {
  if (!prova) return;
  const campo = prova.querySelector('input'), min = +campo.value, chuveiro = 5.5 * min / 60 * 30, casa = [[chuveiro, 'chuveiro'], [32.4, 'gela'], [15, 'tv'], [9, 'luz']];
  campo.setAttribute('aria-valuetext', L(`${min} minutos`, `${min} minutes`));
  document.querySelector('[data-movel]').replaceChildren(pesos(casa.map(([v, des]) => ({ v, des, txt: `${num(v)} kWh` })), L('Móbile com chuveiro, geladeira, televisão e lâmpadas. O mais pesado fica mais baixo.', 'Mobile with shower, fridge, TV and light bulbs. The heaviest hangs lowest.')));
  const t = L(`Chuveiro por ${min} min ao dia: ${num(chuveiro, 1)} kWh no mês. `, `Shower for ${min} min a day: ${num(chuveiro, 1)} kWh a month. `);
  document.querySelector('[data-frase]').textContent = t + (chuveiro > 32.4 ? L('É o que mais pesa.', 'It weighs the most.') : L('Agora quem mais pesa é a geladeira.', 'Now the fridge weighs the most.'));
}
const TITULO = document.title;
function pintar() {
  const l = getLang(); document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-l]').forEach(el => { el.hidden = el.dataset.l !== l; });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  // em português fica o título completo da página (é o que a busca mostra); em inglês, o do topo da página
  const h = document.querySelector('h1'); document.title = l === 'pt' || !h ? TITULO : `${[...h.querySelectorAll(`[data-l=${l}]`)].map(x => x.textContent).join(' ')} · Eel.grid`;
  pintarProva();
}
setLang(idiomaInicial());
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang, true); pintar(); }));
prova?.querySelector('input').addEventListener('input', pintarProva);
pintar();
