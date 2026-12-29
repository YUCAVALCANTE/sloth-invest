// Eel.grid: telas de leitura (o poraquê de verdade; regras e fontes) e a oficina livre: a casa de quem joga, uma vila e uma escultura.
// O que se escreve na oficina fica só neste aparelho: não vai para a conta, nem para as métricas.
import { t, tx, L, getLang } from './i18n.js';
import { h, s, limpar, rico, rodape } from './ui.js';
import * as E from './estado.js';
import { REGRAS, PREMISSAS, CONFERIDO } from './parametros.js';
import { kwh } from './contas.js';
import { bancada, reais, num, kh, lerNumero } from './bancada.js';
import { DES } from './movel.js';

const dataCurta = d => new Intl.DateTimeFormat(getLang() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
const voltar = () => h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante'));
const fonte = ([n, u]) => h('p', { class: 'fonte' }, L('Fonte: ', 'Source: '), h('a', { href: u, rel: 'noopener' }, n));

export function telaRegras(raiz) {
  limpar(raiz).append(h('div', { class: 'pagina' }, voltar(), h('article', { class: 'papel' }, h('h1', { tabindex: '-1' }, t('regras')),
    h('p', { class: 'lead' }, L('Tarifa e regra mudam. As missões usam valores redondos para ensinar; aqui está o que valia no dia da conferência, com a fonte. A versão em inglês também usa as regras do Brasil.', 'Tariffs and rules change. The missions use round numbers to teach; here is what applied on the day we checked, with the source. The English version uses Brazilian rules too.')),
    h('p', { class: 'lembrete' }, h('b', {}, L('Conferido em ', 'Checked on '), dataCurta(CONFERIDO), '. '), L('O jogo não calcula a sua conta nem substitui a distribuidora ou um profissional habilitado.', 'The game does not work out your bill or replace your distributor or a qualified professional.')),
    REGRAS.map(g => h('section', {}, h('h2', { class: 'sep' }, tx(g.g)), g.itens.map(x => h('section', { class: 'verbete' }, h('h3', {}, tx(x.t)), rico(x.d), fonte(x.f))))),
    h('h2', { class: 'sep' }, L('Premissas do jogo', 'The game\'s assumptions')), h('p', {}, L('Estes números são escolhas nossas para a simulação, não dados oficiais:', 'These numbers are our choices for the simulation, not official data:')), h('ul', { class: 'lista-leis' }, PREMISSAS.map(x => h('li', {}, tx(x))))), rodape()));
  raiz.querySelector('h1').focus();
}

export function telaPoraque(raiz) {
  const V = [
    [L('Não é uma enguia', 'It isn\'t an eel'), L('Apesar do nome em inglês, *electric eel*, o poraquê é um peixe do grupo dos gimnotiformes, parente mais próximo do bagre que da enguia.', 'Despite its English name, the electric eel is a gymnotiform fish, a closer relative of catfish than of true eels.')],
    [L('A espécie do Eel', 'Eel\'s species'), L('*Electrophorus voltai* foi descrita em 2019. Um exemplar registrou **860 volts**, a maior descarga já medida em um animal.', '*Electrophorus voltai* was described in 2019. One specimen reached **860 volts**, the strongest discharge ever measured in an animal.')],
    [L('Tensão sozinha não conta a história toda', 'Voltage alone doesn\'t tell the whole story'), L('A corrente fica por volta de 1 ampere e vem em pulsos muito curtos. Mesmo assim o choque é perigoso: pode derrubar uma pessoa na água. Ninguém deve tocar num poraquê.', 'The current is around 1 ampere and comes in very short pulses. The shock is still dangerous: it can knock a person down in the water. Nobody should touch an electric eel.')],
    [L('Um corpo que mede', 'A body that measures'), L('Ele tem três órgãos elétricos e enxerga pouco. Descargas fracas funcionam como um sentido: mostram o que está em volta. Por isso o Eel pergunta tanto “o que você mediu?”.', 'It has three electric organs and poor eyesight. Weak discharges work as a sense: they show what is around. That\'s why Eel keeps asking “what did you measure?”.')],
    [L('Onde ele vive, com franqueza', 'Where it lives, frankly'), L('*E. voltai* vive em rios de água clara e agitada do Escudo Brasileiro, no sul da Amazônia. O igapó, floresta alagada de água escura, é o cenário da nossa vila inventada, não a casa típica dessa espécie.', '*E. voltai* lives in clear, fast rivers of the Brazilian Shield, in the southern Amazon. The igapó, a dark-water flooded forest, is the setting of our made-up village, not this species\' typical home.')]];
  limpar(raiz).append(h('div', { class: 'pagina' }, voltar(), h('article', { class: 'papel' }, h('p', { class: 'kicker' }, 'Electrophorus voltai'), h('h1', { tabindex: '-1' }, t('poraque')), h('div', { class: 'por-topo' }, h('img', { src: 'img/eel-firme.webp', alt: '', width: 700, height: 359 })),
    V.map(([a, b]) => h('section', { class: 'verbete' }, h('h2', {}, a), rico(b))), fonte(['Agência FAPESP, setembro de 2019', 'https://agencia.fapesp.br/31422']), h('p', { class: 'fonte' }, L('Conferido em ', 'Checked on '), dataCurta(CONFERIDO), '.')), rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- oficina livre ----------
const CHAVE = 'eel-grid:oficina';
const base = () => ({ itens: [], tarifa: 0.9, esc: { p: ['disco', 'folha', 'peixe', 'disco', 'gota'], c: ['laranja', 'amarelo', 'igapo', 'branco', 'verde'] } });
const ler = () => { try { const j = JSON.parse(localStorage.getItem(CHAVE)); if (j && Array.isArray(j.itens)) return { ...base(), ...j }; } catch { /* sem armazenamento */ } return base(); };
const COR = { laranja: ['#e0622a', 'Laranja', 'Orange'], amarelo: ['#f2b522', 'Amarelo', 'Yellow'], igapo: ['#2f4a4d', 'Água escura', 'Dark water'], branco: ['#f3eee0', 'Branco', 'White'], verde: ['#5f8f3d', 'Verde', 'Green'], aco: ['#8d979a', 'Aço', 'Steel'] };
// forma: [pt, en, mundos prontos para liberar, desenho em volta de 0,0]
const FORMA = { disco: ['Disco', 'Disc', 0, 'M0 -34A34 34 0 1 1 0 34A34 34 0 1 1 0 -34Z'], folha: ['Folha', 'Leaf', 0, 'M0 -42C30 -22 32 16 0 44C-32 16 -30 -22 0 -42Z'], peixe: ['Peixe', 'Fish', 0, 'M-44 0C-24 -28 14 -26 30 -4L48 -22L46 22L30 6C14 28 -24 28 -44 0Z'], gota: ['Gota', 'Drop', 0, 'M0 -44C10 -18 30 -4 30 14A30 30 0 1 1 -30 14C-30 -4 -10 -18 0 -44Z'],
  casa: ['Casa', 'House', 2, 'M-34 -4L0 -38L34 -4V36H-34Z'], raia: ['Asa', 'Wing', 4, 'M-48 -14C-18 -34 26 -30 50 6C20 -4 -8 6 -20 30C-22 8 -30 -6 -48 -14Z'], sol: ['Sol', 'Sun', 5, Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 26 : 42, a = i * Math.PI / 12; return `${i ? 'L' : 'M'}${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join('') + 'Z'], lua: ['Lua', 'Moon', 8, 'M10 -40A40 40 0 1 0 40 14A32 32 0 1 1 10 -40Z'], onda: ['Onda', 'Wave', 10, 'M-50 4C-36 -26 -16 -26 0 0C16 26 36 20 50 -8C44 34 10 46 -8 18C-22 -4 -36 0 -50 4Z'] };
const POS = [[92, 150], [196, 236], [300, 130], [404, 246], [508, 168]];
function escultura(e, sel, toca) {
  return s('svg', { viewBox: '0 0 600 330', class: 'escultura', role: 'img', 'aria-label': L(`Móbile com ${e.p.map((p, i) => `${FORMA[p][0].toLowerCase()} ${COR[e.c[i]][1].toLowerCase()}`).join(', ')}`, `Mobile with ${e.p.map((p, i) => `${COR[e.c[i]][2].toLowerCase()} ${FORMA[p][1].toLowerCase()}`).join(', ')}`) },
    s('path', { d: 'M300 0V38', class: 'fio' }), s('g', { class: 'balanco' }, s('path', { d: 'M66 72Q300 4 534 72', class: 'viga' }), POS.map(([x, y], i) => { const yb = 72 - 34 * (1 - ((x - 300) / 234) ** 2), d = FORMA[e.p[i]][3], cor = COR[e.c[i]][0];
      return s('g', { class: `pendulo p${i}${i === sel ? ' sel' : ''}`, onclick: () => toca(i) }, s('path', { d: `M${x} ${yb}V${y - 22}`, class: 'fio' }), s('path', { d, transform: `translate(${x + 10} ${y + 16})`, fill: '#1a2526', opacity: .15 }), s('path', { d, transform: `translate(${x + 1.4} ${y + 2.6})`, fill: '#1b2526' }), s('path', { d, transform: `translate(${x} ${y})`, fill: cor }), s('path', { d, transform: `translate(${x - .6} ${y - 1})`, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .4 }), s('circle', { cx: x, cy: y - 22, r: 3, fill: '#b9c0c1', stroke: '#23282a' })); })));
}
// [nome, potência média em W, horas por dia, desenho]
const CATALOGO = () => [[L('Geladeira', 'Fridge'), 45, 24, 'gela'], [L('Chuveiro', 'Shower'), 5500, .5, 'chuveiro'], [L('Televisão', 'TV'), 100, 4, 'tv'], [L('Lâmpadas', 'Light bulbs'), 40, 5, 'luz'], [L('Ventilador', 'Fan'), 60, 8, 'vent'], [L('Ferro', 'Iron'), 1200, .2, 'ferro'], [L('Micro-ondas', 'Microwave'), 1300, .3, 'micro'], [L('Computador', 'Computer'), 90, 5, 'pc'], [L('Ar-condicionado', 'Air conditioner'), 700, 6, 'ar'], [L('Cafeteira', 'Coffee maker'), 600, .3, 'cafe'], [L('Bomba d\'água', 'Water pump'), 370, 1, 'bomba']];
const desenho = d => s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: DES[d] || DES.carga }));

export function telaOficina(C, raiz) {
  const K = ler(), feitos = C.mundos.filter(m => m.missoes.every(id => E.estado().missoes[id]?.concluida)).length, novo = ([nome, w, hr, des], meu) => ({ nome, w, h: hr, des, meu });
  let sel = 0, fio = 0;
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(K)); } catch { /* sem armazenamento */ } const n = K.itens.filter(i => i.meu && i.nome && i.w > 0 && i.h > 0).length; if (n > (E.estado().ajustes.oficina || 0)) E.ajustar('oficina', n); };
  if (!K.itens.length) K.itens = CATALOGO().slice(0, 5).map(c => novo(c));
  const varal = h('div', { class: 'of-varal', role: 'group', 'aria-label': L('Aparelhos pendurados. Toque em um para mexer nele.', 'Hanging appliances. Tap one to change it.') }), editor = h('div', { class: 'of-editor' }), saida = h('div', { class: 'of-saida', 'aria-live': 'polite' });
  const numero = (id, rot, v, un, fn) => { const i = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', value: String(v).replace('.', L(',', '.')), oninput: () => { const x = lerNumero(i.value); fn(Number.isFinite(x) ? Math.max(0, x) : 0); guardar(); pintar(); } }); return h('div', { class: 'of-campo' }, h('label', { for: id }, rot), h('span', { class: 'bn-caixa' }, i, h('span', { class: 'bn-un' }, un))); };
  const kDe = i => kwh(i.w, i.h);
  function pintar() {
    const max = Math.max(...K.itens.map(kDe), 1), tot = K.itens.reduce((a, i) => a + kDe(i), 0), top = [...K.itens].sort((a, b) => kDe(b) - kDe(a))[0];
    varal.replaceChildren(...K.itens.map((i, n) => { const d = h('i', { class: `of-disco cor-${'abcdef'[n % 6]}` }, desenho(i.des)); d.style.width = `${(46 + 66 * Math.sqrt(kDe(i) / max)).toFixed(0)}px`;
      return h('button', { type: 'button', class: 'of-peca', 'aria-pressed': String(n === sel), onclick: () => { sel = n; pintar(); editar(); varal.children[n]?.focus({ preventScroll: true }); } }, d, h('b', {}, i.nome || L('Sem nome', 'No name')), h('small', {}, kh(kDe(i), kDe(i) < 10 ? 1 : 0))); }));
    saida.replaceChildren(...(tot ? [h('p', { class: 'of-total' }, h('b', {}, kh(tot, 0)), L(' por mês, cerca de ', ' a month, about '), h('b', {}, reais(tot * K.tarifa)), L(' de energia', ' of energy')), h('p', { class: 'small' }, L(`Mais pesado: ${top.nome || 'sem nome'}, com ${num(kDe(top) / tot * 100)}% do total. A geladeira liga e desliga: por isso a potência média dela é baixa.`, `Heaviest: ${top.nome || 'no name'}, with ${num(kDe(top) / tot * 100)}% of the total. A fridge cycles on and off, so its average power is low.`))] : [h('p', {}, L('Pendure um aparelho para ver o peso dele.', 'Hang an appliance to see how much it weighs.'))]));
  }
  function editar() {
    const i = K.itens[sel];
    if (!i) { editor.replaceChildren(); return; }
    const nome = h('input', { id: 'of-n', type: 'text', maxlength: '30', autocomplete: 'off', value: i.nome, oninput: () => { i.nome = nome.value; i.meu = true; guardar(); pintar(); } }), rot = h('output', { for: 'of-h' }), diz = () => { rot.textContent = i.h < 1 ? `${num(i.h * 60)}\u00a0min` : `${num(i.h, i.h % 1 ? 1 : 0)}\u00a0h`; }, P = [...[1, 2, 3, 4, 5, 6, 8, 9].map(x => x / 10), ...Array.from({ length: 47 }, (_, j) => 1 + j / 2)];
    const barra = h('input', { id: 'of-h', type: 'range', min: 0, max: P.length - 1, step: 1, value: P.reduce((m, x, j) => Math.abs(x - i.h) < Math.abs(P[m] - i.h) ? j : m, 0), oninput: () => { i.h = P[Number(barra.value)]; i.meu = true; diz(); barra.setAttribute('aria-valuetext', rot.textContent); guardar(); pintar(); } }); diz(); barra.setAttribute('aria-valuetext', rot.textContent);
    editor.replaceChildren(h('div', { class: 'of-campo of-nome' }, h('label', { for: 'of-n' }, L('Aparelho', 'Appliance')), h('span', { class: 'bn-caixa' }, nome)), numero('of-w', L('Potência na etiqueta', 'Power on the label'), i.w, 'W', x => { i.w = x; i.meu = true; }),
      h('div', { class: 'of-campo of-horas' }, h('label', { for: 'of-h' }, L('Ligado por dia: ', 'On per day: '), rot), barra), h('button', { type: 'button', class: 'btn mini branco', onclick: () => { K.itens.splice(sel, 1); sel = Math.max(0, sel - 1); guardar(); pintar(); editar(); varal.children[sel]?.focus(); } }, L('Tirar do fio', 'Take it down')));
  }
  const pendura = (c, foco) => { K.itens.push(novo(c, true)); sel = K.itens.length - 1; guardar(); pintar(); editar(); if (foco) editor.querySelector('input').focus(); };
  const estoque = h('div', { class: 'of-estoque' }, h('h2', {}, L('Pendurar mais um', 'Hang another')), h('div', {}, CATALOGO().map((c, n) => h('button', { type: 'button', onclick: () => pendura(c) }, h('i', { class: `of-disco cor-${'abcdef'[n % 6]}` }, desenho(c[3])), h('span', {}, c[0]))), h('button', { type: 'button', onclick: () => pendura(['', 0, 1, 'carga'], true) }, h('i', { class: 'of-disco cor-d' }, desenho('carga')), h('span', {}, L('Outro', 'Other')))));
  // vila: a mesma bancada das missões, sem metas
  const vila = bancada({ modelo: 'dia', metas: [], cenario: { titulo: L('Sua vila', 'Your village'), essencial: Array(24).fill(1.2), base: [2, 1.6, 1.5, 1.5, 1.6, 2.4, 3.6, 4, 4.2, 4.4, 4.6, 5, 5, 4.8, 4.6, 4.8, 5.2, 6.4, 9.5, 11, 10.5, 8, 5, 3], hora: 19, pot: 8, campos: [
    { id: 'kwp', rot: L('Placas solares', 'Solar panels'), un: 'kWp', ini: 10, passo: 5, max: 80 }, { id: 'bat', rot: L('Bateria', 'Battery'), un: 'kWh', ini: 10, passo: 5, max: 150 },
    { id: 'clima', rot: L('Tempo', 'Weather'), tipo: 'opc', ini: 1, ops: [[1, L('Dia aberto', 'Clear day')], [.5, L('Meio nublado', 'Partly cloudy')], [.2, L('Muito nublado', 'Very cloudy')]] }, { id: 'semRede', rot: L('Linha principal caída o dia todo', 'Main line down all day'), tipo: 'liga', ini: false }, { id: 'cortar', rot: L('Na queda, desligar o que não é essencial', 'In an outage, turn off what isn\'t essential'), tipo: 'liga', ini: true }] } });
  const arte = h('div', { class: 'of-arte' }), pecas = h('div', { class: 'of-pecas' }), forma = d => s('svg', { viewBox: '-54 -50 108 100', 'aria-hidden': 'true' }, s('path', { d }));
  const pintaArte = () => arte.replaceChildren(escultura(K.esc, fio, i => { fio = i; pintaArte(); mexe(); }));
  // um grupo de plaquinhas de escolha única; depois de tocar, o foco volta para a escolhida
  const grupo = (nome, rot, ops, atual, fn) => h('fieldset', { class: `of-grupo g-${nome}` }, h('legend', {}, rot), ops.map(([v, x, el, trava], n) => h('label', { class: trava ? 'trava' : '' }, h('input', { type: 'radio', name: `esc-${nome}`, id: `esc-${nome}-${n}`, class: 'visualmente-oculto', checked: v === atual, disabled: !!trava, onchange: () => { fn(v); guardar(); pintaArte(); mexe(); document.getElementById(`esc-${nome}-${n}`)?.focus({ preventScroll: true }); } }), el, h('span', {}, x, trava ? h('small', {}, trava) : null))));
  function mexe() {
    pecas.replaceChildren(grupo('fio', L('Qual fio?', 'Which wire?'), K.esc.p.map((p, i) => { const f = forma(FORMA[p][3]); f.style.fill = COR[K.esc.c[i]][0]; return [i, L(`Fio ${i + 1}`, `Wire ${i + 1}`), f]; }), fio, v => { fio = v; }),
      grupo('forma', L('Forma', 'Shape'), Object.entries(FORMA).map(([k, f]) => [k, L(f[0], f[1]), forma(f[3]), f[2] > feitos ? L(`com ${f[2]} mundos`, `with ${f[2]} worlds`) : null]), K.esc.p[fio], v => { K.esc.p[fio] = v; }),
      grupo('cor', L('Cor', 'Colour'), Object.entries(COR).map(([k, c]) => { const i = h('i', { 'aria-hidden': 'true' }); i.style.backgroundColor = c[0]; return [k, L(c[1], c[2]), i]; }), K.esc.c[fio], v => { K.esc.c[fio] = v; }));
  }
  limpar(raiz).append(h('div', { class: 'pagina larga' }, voltar(), h('article', { class: 'papel' }, h('h1', { tabindex: '-1' }, t('oficina')), h('p', { class: 'lead' }, L('Agora com a sua casa. Leia a potência na etiqueta de cada aparelho, estime as horas e veja o que pesa. Tudo fica só neste aparelho.', 'Now with your own home. Read the power on each appliance\'s label, estimate the hours and see what weighs. Everything stays on this device only.')), h('p', { class: 'lembrete' }, h('b', {}, L('Só pela etiqueta: ', 'Label only: ')), t('avisoSeguranca')),
    varal, h('div', { class: 'of-duas' }, h('div', {}, editor, saida, numero('of-tar', L('Preço do kWh na sua conta', 'Price per kWh on your bill'), K.tarifa, 'R$', x => { K.tarifa = x; })), estoque)),
  h('article', { class: 'papel' }, h('h2', {}, L('Uma vila para mexer sem meta', 'A village to play with, no goals')), h('p', {}, L('Mude placas, bateria e tempo. Rode o dia. Derrube a linha principal e veja quem fica no escuro.', 'Change panels, battery and weather. Play the day. Bring down the main line and see who is left in the dark.')), vila.el),
  h('article', { class: 'papel' }, h('h2', {}, L('Sua escultura', 'Your sculpture')), h('p', {}, L('Cinco fios, uma haste. Toque numa peça e troque a forma e a cor. Mundos concluídos liberam formas novas.', 'Five wires, one rod. Tap a piece and change its shape and colour. Completed worlds unlock new shapes.')), arte, pecas)), rodape());
  pintar(); editar(); pintaArte(); mexe(); raiz.querySelector('h1').focus();
}
