// Sloth.invest: a bancada. De um lado o que se mexe; do outro a mesma situação em figura e em números, refeitas a cada toque.
// A conta vem sempre de contas.js. Nada exige arrastar: tudo é botão, campo, lista ou caixa de marcar.
import { t, tx, L, getLang } from './i18n.js';
import { h, rico, tabela } from './ui.js';
import { MODELOS, cumpre, inicial, arred } from './contas.js';
import { num, reais, pct, sinal, fios, linhas, leque, manta, varanda, legenda, NOME } from './figuras.js';
export { num, reais, pct };
const loc = () => (getLang() === 'en' ? 'en-US' : 'pt-BR');
export function lerNumero(s) {
  s = String(s).replace(/[^\d.,-]/g, '');
  if (/,\d{1,3}$/.test(s) && /\./.test(s)) s = s.replace(/\./g, ''); else if (/\.\d{1,2}$/.test(s) && /,/.test(s)) s = s.replace(/,/g, '');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s.replace(',', '.'));
}
let serie = 0;
const linha = (rot, val, cls = '') => h('div', { class: `cx-linha ${cls}` }, h('dt', {}, rot), h('dd', {}, val));
export const placaNum = (tit, ...ls) => h('div', { class: 'numeros' }, tit ? h('p', { class: 'num-tit' }, tit) : null, h('dl', {}, ls));

const resumo = x => h('p', { class: 'resumo' }, x), por = (v, c = 0) => pct(v, c);
const anosTx = n => L(`${num(n, 1)} ${n === 1 ? 'ano' : 'anos'}`, `${num(n, 1)} ${n === 1 ? 'year' : 'years'}`);
const partes = (pesos, nomes) => Object.entries(pesos).filter(([, v]) => v > .004).map(([k, v]) => ({ v, cor: k, nome: nomes[k], txt: por(v, 1) }));
const tresFuturos = o => [linha(L('Futuro ruim (1 em 10 fica abaixo)', 'Bad future (1 in 10 is below)'), reais(o.ruim)), linha(L('Futuro comum', 'Ordinary future'), reais(o.comum), 'total'), linha(L('Futuro bom (1 em 10 fica acima)', 'Good future (1 in 10 is above)'), reais(o.bom))];
const letras = (c, o) => h('details', { class: 'fg-tab' }, h('summary', {}, L('Ver ano a ano em tabela', 'See it year by year in a table')), c);

const VISTAS = {
  crescer: (c, o) => { const v = o.linhas, cores = ['a', 'b', 'c'], fim = p => reais(p.hoje), rs = o.inf ? L('em dinheiro de hoje', 'in today\'s money') : L('no fim', 'at the end');
    const frase = v.length > 1 ? L(`Depois de ${o.anos} anos, ${v.map(p => `${tx(p.nome)} tem ${fim(p)}`).join(' e ')} ${rs}.`, `After ${o.anos} years, ${v.map(p => `${tx(p.nome)} has ${fim(p)}`).join(' and ')} ${rs}.`) : L(`Depois de ${o.anos} anos: ${fim(v[0])} ${rs}. Você pôs ${reais(v[0].posto)}.`, `After ${o.anos} years: ${fim(v[0])} ${rs}. You put in ${reais(v[0].posto)}.`);
    const series = v.map((p, i) => ({ nome: tx(p.nome), cor: cores[i], pontos: p.serie })); if (v.length === 1) { const p = v[0]; series.push({ nome: L('só o que foi posto', 'only what was put in'), cor: 'b', fina: 1, pontos: p.serie.map((_, k) => p.ini + p.ap * 12 * Math.max(0, Math.min(k, p.ate) - p.de)) }); }
    return { fig: [linhas(series, frase), legenda(series.map(x => ({ nome: x.nome, cor: x.cor, traco: x.fina ? 'fina' : 'la' }))), resumo(frase)],
      nums: v.map(p => placaNum(v.length > 1 ? tx(p.nome) : L('A conta', 'The sum'), linha(L('Posto do próprio bolso', 'Put in from own pocket'), reais(p.posto)), linha(L('Rendimento', 'Return'), sinal(p.juros), 'pos'), linha(L('Total no fim', 'Total at the end'), reais(p.final), o.inf ? '' : 'total'), o.inf ? linha(L('O mesmo em dinheiro de hoje', 'The same in today\'s money'), reais(p.hoje), 'total') : null)).concat(o.inf && v.length === 1 ? placaNum(null, linha(L('Ganho acima da inflação', 'Gain above inflation'), `${sinal(o.taxaReal, x => pct(x, 2))} ${L('ao ano', 'a year')}`, o.taxaReal < -.004 ? 'neg' : 'pos')) : []) }; },
  futuros: (c, o) => { const N = NOME(), ps = partes(o.pesos, N), frase = L(`Em 8 de cada 10 futuros, a manta termina entre ${reais(o.ruim)} e ${reais(o.bom)}. Uma queda de ${por(o.queda)} ou mais aparece em 1 de cada 10.`, `In 8 of 10 futures, the blanket ends between ${reais(o.ruim)} and ${reais(o.bom)}. A fall of ${por(o.queda)} or more shows up in 1 of 10.`), dizManta = L(`Manta com ${ps.map(p => `${p.txt} de ${p.nome}`).join(', ')}.`, `Blanket with ${ps.map(p => `${p.txt} ${p.nome}`).join(', ')}.`);
    return { manta: [manta(ps, dizManta), legenda(ps, 'cheia'), Math.abs(o.soma - 100) > .01 ? h('p', { class: 'resumo alerta-tx' }, L(`As partes somam ${por(o.soma)}. Uma manta tem 100 pontos.`, `The parts add up to ${por(o.soma)}. A blanket has 100 stitches.`)) : null],
      fig: [leque(o.faixas, frase, { meta: c.meta }), legenda([{ nome: L('futuro comum', 'ordinary future'), cor: 'c', traco: 'la' }, { nome: L('8 de cada 10 futuros', '8 of 10 futures'), cor: 'd', traco: 'area' }, ...(c.meta ? [{ nome: L('meta', 'goal'), cor: '#7c2f16', traco: 'fina' }] : [])]), resumo(frase), letras(tabela([L('Ano', 'Year'), L('Ruim', 'Bad'), L('Comum', 'Ordinary'), L('Bom', 'Good')], o.faixas.map((f, k) => [String(k), ...f.map(x => reais(x, 0))]), L('Futuros ano a ano', 'Futures year by year')))],
      nums: [placaNum(L(`Depois de ${anosTx(o.anos)}, em dinheiro de hoje`, `After ${anosTx(o.anos)}, in today's money`), tresFuturos(o), linha(L('Posto do próprio bolso', 'Put in from own pocket'), reais(o.posto)), linha(L('Queda forte no caminho (1 em 10 é pior)', 'Strong fall along the way (1 in 10 is worse)'), `−${por(o.queda)}${c.ini ? ` · −${reais(o.quedaR, 0)}` : ''}`), c.meta ? linha(L(`Futuros que chegam a ${reais(c.meta)}`, `Futures that reach ${reais(c.meta)}`), por(o.chance), 'total') : null)] }; },
  comparar: (c, o, v) => { const rico2 = c.ofertas.some(f => f.emissor), cab = ['', ...o.linhas.map(f => tx(f.nome))], ls = [];
    if (rico2) ls.push([L('Quem deve a você', 'Who owes you'), ...o.linhas.map(f => tx(f.emissor))], [L('Quando sai', 'When you can leave'), ...o.linhas.map(f => tx(f.sai))], [L('Garantia', 'Guarantee'), ...o.linhas.map(f => tx(f.garantia))]);
    ls.push([L('Rende por ano, antes do imposto', 'Yearly return, before tax'), ...o.linhas.map(f => pct(f.bruto, 2))], [L('Imposto sobre o ganho', 'Tax on the gain'), ...o.linhas.map(f => pct(f.ir))], [L('Rende por ano, depois do imposto', 'Yearly return, after tax'), ...o.linhas.map(f => pct(f.aa, 2))], [L('Acima da inflação', 'Above inflation'), ...o.linhas.map(f => pct(f.real, 2))], [L(`Vira, em ${num(o.dias)} dias`, `Becomes, in ${num(o.dias)} days`), ...o.linhas.map(f => reais(f.final, 2))]); if (rico2) ls.push([L('Sai a tempo?', 'Out in time?'), ...o.linhas.map(f => (f.cabe ? L('✓ sim', '✓ yes') : L('✕ não', '✕ no')))]);
    const frase = o.linhas.map(f => `${tx(f.nome)}: ${pct(f.aa, 2)}`).join('; ');
    return { fig: [fios(o.linhas.map((f, i) => ({ nome: tx(f.nome), v: f.aa, txt: `${pct(f.aa, 2)} ${L('ao ano', 'a year')}`, cor: 'abc'[i] })), L(`Rendimento por ano depois do imposto. ${frase}.`, `Yearly return after tax. ${frase}.`), { max: 16 }), resumo(L('Fio = rendimento por ano, já sem imposto.', 'Yarn = yearly return, after tax.'))], nums: [h('div', { class: 'mesa-comp' }, tabela(cab, ls, L('A mesma régua para todas', 'The same ruler for all')))], largo: rico2 }; },
  marcacao: (c, o) => { const cai = o.preco < o.pago - .005, frase = o.sai >= o.anos ? L(`No vencimento, o título paga ${reais(o.valor)}: a taxa combinada, ${pct(o.taxa)} ao ano.`, `At maturity, the bond pays ${reais(o.valor)}: the agreed rate, ${pct(o.taxa)} a year.`) : L(`Vendendo no fim do ano ${o.sai}, você recebe ${reais(o.preco, 2)}, contra ${reais(o.curva, 2)} na conta combinada.`, `Selling at the end of year ${o.sai}, you get ${reais(o.preco, 2)}, against ${reais(o.curva, 2)} on the agreed path.`);
    return { fig: [linhas([{ cor: 'b', fina: 1, pontos: o.serie.map(x => x[0]) }, { cor: 'a', pontos: o.serie.map(x => x[1]) }], frase, { base0: false }), legenda([{ nome: L('preço de venda no mercado', 'market selling price'), cor: 'a', traco: 'la' }, { nome: L('caminho combinado', 'agreed path'), cor: 'b', traco: 'fina' }]), resumo(frase)],
      nums: [placaNum(L('O título', 'The bond'), linha(L('Preço pago', 'Price paid'), reais(o.pago, 2)), linha(L('Recebido na venda', 'Received on sale'), reais(o.preco, 2), 'total'), linha(cai ? L('Perda', 'Loss') : L('Ganho', 'Gain'), sinal(o.preco - o.pago, x => reais(x, 2)), cai ? 'neg' : 'pos'), o.sai ? linha(L('Isso dá, por ano', 'That is, per year'), sinal(o.anual, x => pct(x, 1))) : null)] }; },
  empresa: (c, o) => { const mi = x => `${reais(x, 0)} ${L('milhões', 'million')}`, frase = Number.isFinite(o.anos) ? L(`Mantido o lucro${c.campos.some(k => k.id === 'cresce') ? ' crescendo nesse ritmo' : ' de hoje'}, são ${o.anos} anos para os lucros somarem o preço.`, `If profit ${c.campos.some(k => k.id === 'cresce') ? 'keeps growing at this pace' : 'stays as today'}, it takes ${o.anos} years for profits to add up to the price.`) : L('Nesse ritmo, os lucros não chegam ao preço em 60 anos.', 'At this pace, profits don\'t reach the price in 60 years.');
    return { fig: [fios([{ nome: L('Preço da ação', 'Share price'), v: o.preco, txt: reais(o.preco, 2), cor: 'a' }, { nome: L('Lucro por ação, em um ano', 'Profit per share, in a year'), v: o.lpa, txt: reais(o.lpa, 2), cor: 'c' }, { nome: L('Dividendo por ação, em um ano', 'Dividend per share, in a year'), v: o.dpa, txt: reais(o.dpa, 2), cor: 'd' }], frase), resumo(frase)],
      nums: [placaNum(L('A empresa', 'The company'), linha(L('Receita', 'Revenue'), mi(o.receita)), linha(L('Lucro', 'Profit'), mi(o.lucro)), linha(L('Dívida', 'Debt'), mi(o.divida)), linha(L('Vale na bolsa', 'Market value'), mi(o.vm))), placaNum(L('Por ação', 'Per share'), linha(L('Preço ÷ lucro (P/L)', 'Price ÷ profit (P/E)'), num(o.pl, 1), 'total'), linha(L('Dividendo sobre o preço', 'Dividend over price'), pct(o.dy)), linha(L('Parte do lucro distribuída', 'Share of profit paid out'), pct(o.payout)))] }; },
  cesta: (c, o) => { const nomes = Object.fromEntries(Object.entries(c.ativos).map(([k, x]) => [k, tx(x)])), ks = Object.keys(c.ativos), ps = o.linhas.filter(([, x]) => x > .004).map(([k, x]) => ({ v: x, cor: 'abcdefg'[ks.indexOf(k) % 7], nome: nomes[k], txt: por(x, 1) })), diz = L(`Aberta, a manta tem ${ps.map(p => `${p.txt} de ${p.nome}`).join(', ')}.`, `Opened up, the blanket has ${ps.map(p => `${p.txt} ${p.nome}`).join(', ')}.`);
    return { manta: [h('p', { class: 'num-tit' }, L('O que há dentro dos cestos', 'What is inside the baskets')), manta(ps, diz), legenda(ps, 'cheia'), Math.abs(o.soma - 100) > .01 ? h('p', { class: 'resumo alerta-tx' }, L(`As partes somam ${por(o.soma)}. A manta tem 100 pontos.`, `The parts add up to ${por(o.soma)}. The blanket has 100 stitches.`)) : null],
      fig: o.grupos ? [h('p', { class: 'num-tit' }, L('O que faria cada parte cair', 'What would make each part fall')), fios(Object.entries(c.rotGrupos || {}).map(([g, n], i) => ({ nome: tx(n), v: o.grupos[g] || 0, txt: por(o.grupos[g] || 0, 1), cor: 'abd'[i] })), L('Partes por motivo de queda.', 'Shares by reason to fall.'), { max: 100 })] : null,
      nums: [tabela([L('Fundo', 'Fund'), L('Parte', 'Share'), L('Taxa ao ano', 'Yearly fee'), L('Dentro dele', 'Inside it')], o.pesos.map(f => [tx(f.nome), por(f.p), f.taxa == null ? '—' : pct(f.taxa, 2), Object.entries(f.comp).map(([k, q]) => `${nomes[k]} ${por(q)}`).join(', ')]), L('Os cestos', 'The baskets')), placaNum(null, linha(L('Custo médio por ano', 'Average yearly cost'), pct(o.custo, 2), 'total'), linha(L('Fundos em uso', 'Funds in use'), num(o.nfundos)), linha(L('Maior parte num só lugar', 'Largest share in one place'), `${nomes[o.maiorId] || '—'}: ${por(o.maior, 1)}`))] }; },
  cambio: (c, o) => { const itens = [[L('O investimento lá fora', 'The investment abroad'), o.gInv, 'c'], [L('A mudança do dólar', 'The dollar\'s move'), o.gCam, 'b'], [L('Um agindo sobre o outro', 'One acting on the other'), o.gDois, 'd']], frase = L(`De ${reais(o.valor)} para ${reais(o.fim)}: ${sinal(o.ganho)}, ou ${sinal(o.total, x => pct(x, 1))}.`, `From ${reais(o.valor)} to ${reais(o.fim)}: ${sinal(o.ganho)}, or ${sinal(o.total, x => pct(x, 1))}.`);
    return { fig: [fios(itens.map(([n, v, cor]) => ({ nome: n, v, txt: `${sinal(v)} ${v < -.005 ? L('(perda)', '(loss)') : v > .005 ? L('(ganho)', '(gain)') : ''}`, cor })), frase), resumo(frase)], nums: [placaNum(L('Passo a passo', 'Step by step'), linha(L(`Compra de dólares a ${reais(o.cot0, 2)}`, `Dollars bought at ${reais(o.cot0, 2)}`), `US$\u00a0${num(o.usd, 2)}`), linha(L('Depois do rendimento', 'After the return'), `US$\u00a0${num(o.usd1, 2)}`), linha(L(`Venda a ${reais(o.cot1, 2)}`, `Sold at ${reais(o.cot1, 2)}`), reais(o.fim), 'total'), linha(o.ganho < 0 ? L('Perda', 'Loss') : L('Ganho', 'Gain'), sinal(o.ganho), o.ganho < 0 ? 'neg' : 'pos'))] }; },
  tesoura: (c, o) => { const na = L(`Taxa de ${pct(o.taxaA, 2)}`, `${pct(o.taxaA, 2)} fee`), nb = L(`Taxa de ${pct(o.taxaB, 2)}`, `${pct(o.taxaB, 2)} fee`), frase = L(`Em ${anosTx(o.anos)}: ${reais(o.fA)} contra ${reais(o.fB)}. Diferença: ${reais(Math.abs(o.dif))}.`, `In ${anosTx(o.anos)}: ${reais(o.fA)} against ${reais(o.fB)}. Difference: ${reais(Math.abs(o.dif))}.`);
    return { fig: [linhas([{ cor: 'c', pontos: o.series[1] }, { cor: 'a', pontos: o.series[2] }], frase), legenda([{ nome: na, cor: 'c', traco: 'la' }, { nome: nb, cor: 'a', traco: 'la' }]), resumo(frase)],
      nums: [placaNum(L('O que a taxa cortou', 'What the fee cut'), linha(L('Sem taxa nenhuma', 'With no fee at all'), reais(o.sem)), linha(na, reais(o.fA)), linha(nb, reais(o.fB)), linha(L('Diferença entre os dois', 'Difference between them'), reais(o.dif), 'total'), linha(L('Do ganho, a taxa maior levou', 'Of the gain, the higher fee took'), por(o.comeB)))] }; },
  tempestade: (c, o, v, est, rp) => { const ord = [...o.futuros].sort((a, b) => a.fim - b.fim), k = est.f ?? 1, fut = ord[[20, 100, 180][k]], regras = o.regra !== 'segura', nomes = [L('Futuro ruim', 'Bad future'), L('Futuro comum', 'Ordinary future'), L('Futuro bom', 'Good future')], frase = L(`${nomes[k]}: começa em ${reais(o.ini)}, chega a cair ${por(fut.pior)} e termina em ${reais(fut.fim)}${regras ? `; sem vender, terminaria em ${reais(fut.segura)}` : ''}.`, `${nomes[k]}: it starts at ${reais(o.ini)}, falls as much as ${por(fut.pior)} and ends at ${reais(fut.fim)}${regras ? `; without selling, it would end at ${reais(fut.segura)}` : ''}.`);
    return { fig: [h('div', { class: 'vis-fut', role: 'group', 'aria-label': L('Qual futuro ver', 'Which future to see') }, nomes.map((n, i) => h('button', { type: 'button', 'aria-pressed': String(i === k), onclick: () => { est.f = i; rp(); } }, n))), varanda(fut, o.ini, frase), legenda([{ nome: regras ? L('com a regra', 'with the rule') : L('a manta, sem vender', 'the blanket, without selling'), cor: 'a', traco: 'la' }, ...(regras ? [{ nome: L('sem vender', 'without selling'), cor: 'b', traco: 'fina' }] : [])]), resumo(frase)],
      nums: [placaNum(L('Nos 200 futuros, depois de 2 anos', 'Across 200 futures, after 2 years'), tresFuturos(o), linha(L('Queda forte (1 em 10 é pior)', 'Strong fall (1 in 10 is worse)'), `−${por(o.queda)} · −${reais(o.quedaR, 0)}`), c.desemprego ? linha(L('Futuros em que vendeu para pagar contas', 'Futures where it sold to pay bills'), por(o.forcado), o.forcado > 0 ? 'neg' : 'pos') : null),
        regras ? placaNum(L('Comparada a não vender', 'Compared with not selling'), linha(L('Terminou com mais', 'Ended with more'), por(o.ganhou, 1)), linha(L('Terminou com menos', 'Ended with less'), por(o.perdeu, 1)), linha(L('Ficou igual', 'Ended the same'), por(Math.max(0, 100 - o.ganhou - o.perdeu), 1)), linha(L('Diferença no futuro do meio', 'Difference in the middle future'), sinal(o.dif), 'total')) : null] }; },
  politica: (c, o, v) => { const N = NOME();
    return { manta: o.metas.map(m => { const ps = partes(m.mistura, N); return h('section', { class: 'pol-meta' }, h('h2', { class: 'num-tit' }, tx(m.nome), h('small', {}, `${reais(m.valor)} · ${anosTx(m.anos)}`)), manta(ps, `${tx(m.nome)}: ${ps.map(p => `${p.txt} ${p.nome}`).join(', ')}`), legenda(ps, 'cheia'), h('div', { class: 'pol-res' }, h('p', {}, h('b', {}, por(m.chance)), ' ', L('dos futuros chegam lá', 'of futures get there')), h('p', {}, L('Queda forte: ', 'Strong fall: '), h('b', {}, `−${por(m.queda)}`)))); }),
      nums: [placaNum(L('A casa nos 200 futuros', 'The household in 200 futures'), linha(L('Sobra por mês', 'Left over each month'), reais(o.sobra)), linha(L('Venda forçada por falta de reserva', 'Forced sale for lack of reserve'), por(o.forcado), o.forcado > 0 ? 'neg' : 'pos'), c.divida ? linha(L('Maior valor da dívida', 'Largest debt'), reais(o.dividaMax), v.quita ? 'pos' : 'neg') : null, linha(L('Partes da sobra somam', 'Shares of savings add up to'), por(o.soma))),
        tabela([L('Objetivo', 'Goal'), L('Ruim', 'Bad'), L('Comum', 'Ordinary'), L('Bom', 'Good')], o.metas.map(m => [tx(m.nome), reais(m.ruim, 0), reais(m.comum, 0), reais(m.bom, 0)]), L('Quanto cada objetivo teria, em dinheiro de hoje', 'What each goal would have, in today\'s money'))] }; },
};

const NOMEVISTA = () => ({ manta: L('Manta', 'Blanket'), fig: L('Desenho', 'Picture'), nums: L('Números', 'Numbers') });
export function bancada(ex) {
  const c = ex.cenario, modelo = MODELOS[ex.modelo], id = `bn${++serie}`;
  let v = inicial(c), mexeu = false, travado = false;
  const est = { aba: null }, entradas = {}, marcas = [];
  const saida = h('div', { class: 'bn-saida' }), metas = h('ul', { class: 'bn-metas' });
  const calc = () => modelo(c, v);

  function campo(k) {
    // a letra pequena: "não entendi este item" abre a explicação e conta como lida
    if (k.tipo === 'duvida') {
      const cx = h('p', { id: `${id}-${k.id}-t`, class: 'dv-tx', hidden: true }), b = h('button', { type: 'button', class: 'dv-btn', 'aria-expanded': 'false', 'aria-controls': cx.id, onclick: () => { const abre = cx.hidden; mostra(abre); if (abre && !v[k.id]) muda(k, true); } }, L('Não entendi', 'I don\'t get it'), h('span', { class: 'visualmente-oculto' }, `: ${tx(k.rot)}`));
      const mostra = x => { cx.hidden = !x; b.setAttribute('aria-expanded', String(!!x)); };
      cx.append(rico(k.texto, 'span')); entradas[k.id] = x => { mostra(!!x); el2.classList.toggle('lida', !!x); };
      const el2 = h('div', { class: 'bn-duvida' }, h('p', { class: 'dv-rot' }, h('span', { class: 'mt-m', 'aria-hidden': 'true' }), h('span', {}, tx(k.rot))), b, cx); marcas.push(() => el2.classList.toggle('lida', !!v[k.id])); return el2;
    }
    // poucas opções: retalhos à vista; muitas ou compridas: lista
    if (k.tipo === 'opc' && k.ops.length <= 4) {
      const nm = `${id}-${k.id}`, rs = k.ops.map(([a], j) => h('input', { type: 'radio', name: nm, id: `${nm}-${j}`, class: 'visualmente-oculto', onchange: () => muda(k, a) }));
      entradas[k.id] = x => { rs.forEach((r, j) => { r.checked = k.ops[j][0] === x; }); };
      return h('fieldset', { class: 'bn-placas' }, h('legend', {}, tx(k.rot), k.nota ? h('small', {}, tx(k.nota)) : null), h('span', { class: 'pl-ops' }, k.ops.map(([, b], j) => h('label', { for: `${nm}-${j}`, class: 'pl-op' }, rs[j], h('span', {}, tx(b))))));
    }
    const cid = `${id}-${k.id}`, nota = k.nota ? h('small', { id: `${cid}-n` }, tx(k.nota)) : null, desc = k.nota ? `${cid}-n` : null;
    if (k.tipo === 'liga') { const i = h('input', { type: 'checkbox', id: cid, 'aria-describedby': desc, onchange: () => muda(k, i.checked) }); entradas[k.id] = x => { i.checked = !!x; }; return h('div', { class: 'bn-liga' }, i, h('label', { for: cid }, tx(k.rot), nota)); }
    if (k.tipo === 'opc') { const i = h('select', { id: cid, 'aria-describedby': desc, onchange: () => muda(k, k.ops[i.selectedIndex][0]) }, k.ops.map(([a, b]) => h('option', { value: String(a) }, tx(b)))); entradas[k.id] = x => { i.selectedIndex = Math.max(0, k.ops.findIndex(y => y[0] === x)); }; return h('div', { class: 'bn-campo' }, h('label', { for: cid }, tx(k.rot), nota), i); }
    const casas = k.casas ?? 0, mostra = x => x.toLocaleString(loc(), { maximumFractionDigits: casas, useGrouping: false });
    const min = k.min ?? 0, max = k.max ?? 1e6, prende = x => Math.min(max, Math.max(min, x));
    const i = h('input', { type: 'text', inputmode: 'decimal', id: cid, autocomplete: 'off', 'aria-describedby': desc, oninput: () => { const x = lerNumero(i.value); if (Number.isFinite(x)) muda(k, prende(x)); }, onblur: () => { i.value = mostra(v[k.id]); } });
    const passo = d => () => { const x = arred(prende(v[k.id] + d * (k.passo ?? 1)), 4); i.value = mostra(x); muda(k, x); };
    entradas[k.id] = x => { i.value = mostra(x); };
    return h('div', { class: 'bn-campo' }, h('label', { for: cid }, tx(k.rot), nota), h('span', { class: 'bn-num' }, h('button', { type: 'button', class: 'bn-mm', 'aria-label': `${L('Menos', 'Less')}: ${tx(k.rot)}`, onclick: passo(-1) }, '−'), h('span', { class: 'bn-caixa' }, k.tipo === 'dinheiro' ? h('span', { class: 'bn-un' }, 'R$') : null, i, k.un ? h('span', { class: 'bn-un' }, tx(k.un)) : null), h('button', { type: 'button', class: 'bn-mm', 'aria-label': `${L('Mais', 'More')}: ${tx(k.rot)}`, onclick: passo(1) }, '+')));
  }
  function muda(k, x) { v[k.id] = x; mexeu = true; pinta(); el.dispatchEvent(new CustomEvent('bancada-mudou', { bubbles: true })); }

  function pinta() {
    const f = document.activeElement, dentro = saida.contains(f) ? [...saida.querySelectorAll('button,input,summary')].indexOf(f) : -1, abertos = [...saida.querySelectorAll('details')].map(d => d.open), desl = [...saida.querySelectorAll('.tab-rolagem')].map(d => d.scrollTop);
    const o = calc(), V = VISTAS[ex.modelo](c, o, v, est, pinta), chaves = ['manta', 'fig', 'nums'].filter(k => V[k]);
    if (!chaves.includes(est.aba)) est.aba = chaves[0];
    const nomes = NOMEVISTA(), abas = chaves.length > 1 ? h('div', { class: 'vis-abas', role: 'group', 'aria-label': L('Visões da bancada', 'Bench views') }, chaves.map(k => h('button', { type: 'button', 'aria-pressed': String(k === est.aba), onclick: () => { est.aba = k; pinta(); } }, nomes[k]))) : null;
    saida.replaceChildren(...[abas, ...chaves.map(k => h('div', { class: `vista v-${k}${k === est.aba ? ' na-aba' : ''}` }, V[k]))].filter(Boolean));
    marcas.forEach(m => m());
    saida.querySelectorAll('details').forEach((d, i) => { d.open = !!abertos[i]; }); saida.querySelectorAll('.tab-rolagem').forEach((d, i) => { d.scrollTop = desl[i] || 0; });
    if (dentro >= 0) [...saida.querySelectorAll('button,input,summary')][dentro]?.focus({ preventScroll: true });
    metas.replaceChildren(...ex.metas.map(m => { const ok = mexeu && cumpre(m.c, o); return h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'mt-m', 'aria-hidden': 'true' }), h('span', {}, rico(m.t, 'span'), h('span', { class: 'visualmente-oculto' }, ok ? L(' (feito)', ' (done)') : L(' (falta)', ' (to do)')))); }));
  }
  const el = h('div', { class: `bancada bn-${ex.modelo}` },
    h('div', { class: 'bn-papel' }, h('p', { class: 'bn-tit' }, tx(c.titulo)), c.nota ? rico(c.nota, 'p', { class: 'bn-nota' }) : null, h('div', { class: 'bn-campos' }, c.campos.map(campo)), h('div', { class: 'bn-fazer' }, h('p', { class: 'bn-tit' }, L('O que fazer', 'What to do')), metas)),
    h('div', { class: 'bn-lado' }, saida));
  const aplica = nv => { v = { ...nv }; for (const [k, p] of Object.entries(entradas)) p(v[k]); };
  const resolver = s => { mexeu = true; aplica({ ...v, ...s }); pinta(); el.dispatchEvent(new CustomEvent('bancada-mudou', { bubbles: true })); };
  el.resolver = resolver; // os testes usam para aplicar a solução do conteúdo
  aplica(v); pinta();
  return {
    el, focar: () => el.querySelector('input,select'), resolver,
    recomecar: h('button', { type: 'button', class: 'btn cru', onclick: () => { if (travado) return; mexeu = false; aplica(inicial(c)); pinta(); } }, L('Recomeçar', 'Start over')),
    conferir() {
      if (!mexeu) return { vazio: L('Mexa na bancada antes de verificar.', 'Change something on the bench before checking.') };
      const o = calc();
      const falta = ex.metas.filter(m => !cumpre(m.c, o)); if (!falta.length) return { ok: true, detalhe: 'bancada' };
      return { ok: false, quase: falta.length === 1, porque: falta[0].erro, msg: L(`Falta: ${falta.map(m => tx(m.t).replace(/\*/g, '')).join('; ')}.`, `Still to do: ${falta.map(m => tx(m.t).replace(/\*/g, '')).join('; ')}.`), detalhe: `metas ${falta.length}` };
    },
    valores: () => ({ ...v }), saida: calc,
    travar() { travado = true; el.querySelectorAll('.bn-campos input,.bn-campos select,.bn-campos .bn-mm').forEach(x => { x.disabled = true; }); },
  };
}

