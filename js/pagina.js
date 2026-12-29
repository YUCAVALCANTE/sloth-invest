// Sloth.invest: idioma das páginas de leitura (ementa, aulas e 404) e a pequena bancada das taxas, na ementa.
import { idiomaInicial, setLang, getLang, L } from './jogo/i18n.js';
import { fios, num, reais } from './jogo/figuras.js';
const prova = document.querySelector('[data-prova]');
function pintarProva() {
  if (!prova) return;
  const campo = prova.querySelector('input'), taxa = +campo.value, vira = t => { let v = 0; for (let k = 0; k < 360; k++) v = v * (1 + (8 - t) / 1200) + 200; return v; }, a = vira(0.2), b = vira(taxa), txt = `${num(taxa, 1)}%`;
  campo.setAttribute('aria-valuetext', txt); prova.querySelector('output').textContent = txt;
  const frase = L(`Em 30 anos, R$ 200 por mês viram ${reais(b, 0)}. Com taxa de 0,2%, virariam ${reais(a, 0)}.`, `In 30 years, R$ 200 a month becomes ${reais(b, 0)}. With a 0.2% fee, it would become ${reais(a, 0)}.`);
  document.querySelector('[data-fios]').replaceChildren(fios([{ nome: L('Posto do próprio bolso', 'Put in from own pocket'), v: 72000, txt: reais(72000, 0), cor: 'b' }, { nome: L('Com taxa de 0,2% ao ano', 'With a 0.2% yearly fee'), v: a, txt: reais(a, 0), cor: 'c' }, { nome: L(`Com taxa de ${txt} ao ano`, `With a ${txt} yearly fee`), v: b, txt: reais(b, 0), cor: 'a' }], frase));
  document.querySelector('[data-frase]').textContent = taxa <= .2 ? frase : `${frase} ${L(`A tesoura cortou ${reais(a - b, 0)}.`, `The scissors cut off ${reais(a - b, 0)}.`)}`;
}
const TITULO = document.title;
function pintar() {
  const l = getLang(); document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-l]').forEach(el => { el.hidden = el.dataset.l !== l; });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  // em português fica o título completo da página (é o que a busca mostra); em inglês, o do topo da página
  const h = document.querySelector('h1'); document.title = l === 'pt' || !h ? TITULO : `${[...h.querySelectorAll(`[data-l=${l}]`)].map(x => x.textContent).join(' ')} · Sloth.invest`;
  pintarProva();
}
setLang(idiomaInicial());
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang, true); pintar(); }));
prova?.querySelector('input').addEventListener('input', pintarProva);
pintar();
