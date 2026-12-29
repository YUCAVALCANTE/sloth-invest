// Eel.grid: a bancada. De um lado o que se mexe; do outro a mesma situação em três visões (móbile, gráfico e números), refeitas a cada toque.
// A conta vem sempre de contas.js. Nada exige arrastar: tudo é botão, campo, lista ou caixa de marcar. Decisão insegura interrompe a simulação.
import { t, tx, L, getLang } from './i18n.js';
import { h, s, rico, fala } from './ui.js';
import { MODELOS, cumpre, inicial, arred } from './contas.js';
import { num, reais, hora, pesos, balanca, grafico, legenda, tabelaDia, linhaHz, quadroVivo, escudo, desenhoDe, DES } from './movel.js';
export { num, reais, hora };
const loc = () => (getLang() === 'en' ? 'en-US' : 'pt-BR');
export const pct = v => (Number.isFinite(v) ? `${num(v, 1)}%` : '—');
export const kw = (v, c = 2) => `${num(v, c)}\u00a0kW`;
export const kh = (v, c = 1) => `${num(v, c)}\u00a0kWh`;
export function lerNumero(s) {
  s = String(s).replace(/[^\d.,-]/g, '');
  if (/,\d{1,3}$/.test(s) && /\./.test(s)) s = s.replace(/\./g, ''); else if (/\.\d{1,2}$/.test(s) && /,/.test(s)) s = s.replace(/,/g, '');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s.replace(',', '.'));
}
let serie = 0;
const linha = (rot, val, cls = '') => h('div', { class: `cx-linha ${cls}` }, h('dt', {}, rot), h('dd', {}, val));
export const placaNum = (tit, ...ls) => h('div', { class: 'numeros' }, tit ? h('p', { class: 'num-tit' }, tit) : null, h('dl', {}, ls));
const faixa = (v, max, cls = '') => { const i = h('i'); i.style.width = `${Math.max(0, Math.min(100, v / max * 100))}%`; return h('span', { class: `trilho ${cls}`, 'aria-hidden': 'true' }, i); };


// ---------- o dia de 24 horas: móbile com relógio, gráfico e números ----------
export function visoesDia(c, o, est, repinta) {
  const x = est.t ?? 12, r = v => kw(v, v < 1 ? 2 : 1), max = Math.max(...o.sol, ...o.carga, ...o.importa, .5);
  const esq = [{ tipo: 'sol', v: o.sol[x], txt: r(o.sol[x]) }, { tipo: 'bat', v: o.usa[x], txt: r(o.usa[x]) }, { tipo: 'rede', v: o.importa[x], txt: r(o.importa[x]) }];
  const dir = [{ tipo: 'ess', v: o.ess[x], txt: r(o.ess[x]) }, { tipo: 'casa', v: o.carga[x] - o.ess[x], txt: r(o.carga[x] - o.ess[x]) }, { tipo: 'bat', v: o.guarda[x], txt: r(o.guarda[x]) }, { tipo: 'vai', v: o.exporta[x], txt: r(o.exporta[x]) }];
  const diz = [`${L('Às', 'At')} ${hora(x)}: ${L('consumo', 'use')} ${r(o.carga[x])}`, o.sol[x] > .004 ? `${L('sol', 'sun')} ${r(o.sol[x])}` : L('sem sol', 'no sun'), o.usa[x] > .004 ? `${L('bateria entrega', 'battery gives')} ${r(o.usa[x])}` : o.guarda[x] > .004 ? `${L('bateria guarda', 'battery stores')} ${r(o.guarda[x])}` : null, o.queda.has(x) ? L('linha principal caída', 'main line down') : `${L('rede', 'grid')} ${r(o.importa[x])}`, o.exporta[x] > .004 ? `${L('vão para a rede', 'going to the grid')} ${r(o.exporta[x])}` : null, o.falta[x] > .004 ? `${L('FALTAM', 'MISSING')} ${r(o.falta[x])}` : null].filter(Boolean).join('; ') + '.';
  const anda = d => () => { est.t = (x + d + 24) % 24; repinta(); }, sl = h('input', { type: 'range', min: '0', max: '23', step: '1', value: String(x), 'aria-label': L('Hora do dia', 'Hour of the day'), 'aria-valuetext': hora(x), oninput: () => { est.t = +sl.value; repinta('hora'); } });
  const resumo = L(`No dia: consumo de ${kh(o.kCarga)}, ${kh(o.kSol)} do sol, ${kh(o.kImporta)} da rede. Maior puxada da rede: ${kw(o.pico, 1)} às ${hora(o.hPico)}.`, `Over the day: ${kh(o.kCarga)} used, ${kh(o.kSol)} from the sun, ${kh(o.kImporta)} from the grid. Largest draw from the grid: ${kw(o.pico, 1)} at ${hora(o.hPico)}.`);
  return {
    movel: [balanca(esq, dir, o.falta[x] > .004 ? 5 + o.falta[x] / max * 14 : 0, diz, max), h('div', { class: 'relogio' }, h('button', { type: 'button', class: 'bn-mm', 'aria-label': L('Uma hora antes', 'One hour earlier'), onclick: anda(-1) }, '‹'), sl, h('button', { type: 'button', class: 'bn-mm', 'aria-label': L('Uma hora depois', 'One hour later'), onclick: anda(1) }, '›'),
      h('button', { type: 'button', class: 'bn-mm bn-roda', 'aria-label': est.roda ? L('Parar o dia', 'Pause the day') : L('Rodar o dia', 'Play the day'), onclick: () => { est.roda = !est.roda; repinta('roda'); } }, est.roda ? '❚❚' : '►')), h('p', { class: 'agora' }, diz)],
    graf: [grafico(o, x, resumo), legenda(o), h('p', { class: 'resumo' }, resumo), tabelaDia(o)],
    nums: [placaNum(L('O dia inteiro', 'The whole day'), linha(L('Consumo', 'Use'), kh(o.kCarga)), o.kSol > 0 ? linha(L('Sol gerou', 'Sun produced'), kh(o.kSol)) : null, o.kSol > 0 ? linha(L('Usado na hora', 'Used right away'), `${kh(o.kDireto)} (${pct(o.auto)})`) : null, o.cap ? linha(L('Bateria entregou', 'Battery delivered'), kh(o.kUsa)) : null,
      o.kExporta > .004 ? linha(L('Foi para a rede', 'Went to the grid'), kh(o.kExporta)) : null, o.kPerdido > .004 ? linha(L('Sol sem uso', 'Unused sun'), kh(o.kPerdido)) : null, linha(L('Veio da rede', 'Came from the grid'), kh(o.kImporta)), linha(L('Pico na rede', 'Peak from the grid'), `${kw(o.pico, 1)} · ${hora(o.hPico)}`, 'total'), c.tarifa ? linha(L('Energia comprada', 'Energy bought'), reais(o.custo)) : null,
      c.noite ? linha(L('Pico da noite (17 às 22 h)', 'Evening peak (5 to 10 pm)'), kw(o.picoNoite, 1), 'total') : null, o.queda.size || o.kFalta > .001 ? linha(L('Faltou no essencial', 'Missing on essentials'), kh(o.kFaltaEss, 2), o.kFaltaEss > .001 ? 'neg' : 'pos') : null, o.queda.size && o.kFalta - o.kFaltaEss > .001 ? linha(L('Faltou no resto', 'Missing on the rest'), kh(o.kFalta - o.kFaltaEss, 2), 'neg') : null),
    c.fioB ? placaNum(L('No mês (30 dias iguais)', 'Over the month (30 equal days)'), linha(L('Consumo', 'Use'), kh(o.mConsumo, 0)), linha(L('Geração', 'Output'), kh(o.mGeracao, 0)), linha(L('Buscado na rede', 'Drawn from the grid'), kh(o.buscada, 0)), linha(L('Injetado', 'Injected'), kh(o.injetada, 0)), linha(L('Compensado', 'Offset'), kh(o.compensada, 0)), linha(L('Crédito que sobra', 'Credit left'), kh(o.credito, 0)), linha(L(`Fio B sobre o compensado (${o.pctFioB ?? c.pctFioB}%)`, `Fio B on the offset energy (${o.pctFioB ?? c.pctFioB}%)`), reais(o.vFioB), 'total')) : null],
  };
}
const regra = (c, v) => { // a mesma regra em frase e em código curto
  const frase = [v.carrega != null ? L(`Antes das 5 h, carregar da rede até ${num(v.carrega)}%.`, `Before 5 am, charge from the grid up to ${num(v.carrega)}%.`) : null, v.usaDe != null ? L(`Das ${hora(v.usaDe)} às ${hora(v.usaAte ?? 24)}, usar a bateria se ela tiver mais de ${num(v.reserva ?? c.reserva ?? 10)}%.`, `From ${hora(v.usaDe)} to ${hora(v.usaAte ?? 24)}, use the battery if it is above ${num(v.reserva ?? c.reserva ?? 10)}%.`) : L(`Se o consumo passar do sol, usar a bateria enquanto ela tiver mais de ${num(v.reserva ?? c.reserva ?? 10)}%.`, `If use exceeds the sun, use the battery while it is above ${num(v.reserva ?? c.reserva ?? 10)}%.`), v.limite != null ? L(`Cobrir só o que passar de ${num(v.limite, 1)} kW.`, `Cover only what goes above ${num(v.limite, 1)} kW.`) : null].filter(Boolean);
  const ls = []; if (v.carrega != null) ls.push(`if hour < 5 and battery < ${num(v.carrega)}%: charge_from_grid()`); ls.push(v.usaDe != null ? `if hour in [${v.usaDe}h, ${v.usaAte ?? 24}h) and battery > ${num(v.reserva ?? c.reserva ?? 10)}%: use_battery()` : `if load > sun and battery > ${num(v.reserva ?? c.reserva ?? 10)}%: use_battery()`);
  if (v.limite != null) ls.push(`battery_covers_above(${num(v.limite, 1)} kW)`); if (v.cortar != null) ls.push(v.cortar ? 'if grid_down: turn_off(comfort)' : '# grid_down: nothing is turned off');
  return h('div', { class: 'regra-cod' }, h('p', { class: 'num-tit' }, L('A regra, como código', 'The rule, as code')), h('pre', { tabindex: '0', role: 'region', 'aria-label': L('Regra em código', 'Rule as code') }, h('code', {}, ls.join('\n'))), h('p', { class: 'small' }, frase.join(' ')));
};
const PECA = () => ({ disj: L('Disjuntor', 'Circuit breaker'), dr: 'DR (RCD)', dps: L('DPS e aterramento', 'Surge protector and earthing'), ninguem: L('Ninguém', 'Nobody') });
const quadroDanger = () => fala('jacana', h('p', {}, h('b', {}, L('Parei a simulação.', 'I stopped the simulation.')), ' ', L('O disjuntor está maior do que o fio aguenta. Ele não desarma, o fio esquenta dentro da parede e pode começar um incêndio. Disjuntor se escolhe pelo fio; quem decide isso numa casa de verdade é um eletricista habilitado.', 'The breaker is larger than the wire can take. It won\'t trip, the wire heats up inside the wall and can start a fire. A breaker is chosen for the wire; in a real home, a qualified electrician decides that.')));

const VISTAS = {
  casa: (c, o) => ({ movel: [pesos(o.linhas.map(l => ({ v: l.k, des: l.des, nome: tx(l.nome).split(/[ ,(]/)[0], txt: kh(l.k, l.k < 10 ? 1 : 0) })), L('Um disco por aparelho: quanto maior e mais baixo, mais energia no mês.', 'One disc per appliance: the bigger and lower, the more energy a month.'))],
    nums: [placaNum(L('Energia no mês', 'Energy in the month'), o.linhas.map(l => linha([tx(l.nome), h('small', {}, `${num(l.w * (l.fator ?? 1))} W × ${num(l.h, 2)} h × ${l.dias ?? 30} ${L('dias', 'days')}`)], kh(l.k, 1), l.k ? '' : 'zero')), linha('Total', kh(o.kwh, 1), 'total'), c.tarifa ? linha(`× ${reais(c.tarifa)}`, reais(o.reais)) : null)] }),
  conta: (c, o) => { const ps = [[L('Energia (TE)', 'Energy (TE)'), o.energia, 'a'], [L('Uso da rede (TUSD)', 'Grid use (TUSD)'), o.rede, 'c'], [L('Bandeira', 'Flag surcharge'), o.vBandeira, 'b'], [L('Tributos', 'Taxes'), o.vTributos, 'd'], [L('Iluminação pública', 'Street lighting'), o.cosip, 'e']].filter(p => p[1] > .004);
    return { movel: [pesos(ps.map(p => ({ v: p[1], cor: p[2], des: ({ a: 'carga', c: 'rede', b: 'luz', d: 'conta', e: 'luz' })[p[2]], txt: reais(p[1]) })), L('Um disco por parcela da conta.', 'One disc per part of the bill.')), h('ul', { class: 'gr-leg' }, ps.map(p => h('li', {}, h('i', { class: `cor-${p[2]}` }), p[0])))],
      nums: [placaNum(L('A conta simulada', 'The simulated bill'), linha(L(`Consumo cobrado${o.faturado > o.kwh ? ' (mínimo)' : ''}`, `Billed use${o.faturado > o.kwh ? ' (minimum)' : ''}`), kh(o.faturado, 0)), ps.map(p => linha(p[0], reais(p[1]))), linha('Total', reais(o.total), 'total'), c.papel ? linha(L('Conta de papel', 'Paper bill'), reais(c.papel), Math.abs(o.total - c.papel) < .02 ? 'pos' : 'neg') : null, c.antes ? linha(L('Diferença do mês passado', 'Change since last month'), `${o.dif > 0 ? '+' : ''}${reais(o.dif)}`) : null)] }; },
  protecao: (c, o, est, rp, v) => ({ perigo: o.perigo, movel: [escudo(o.casos.map((a, i) => ({ ...a, n: i + 1 })), ['disj', 'dr', 'dps', 'terra'].map(k => ({ id: k, on: (v[`i_${k}`] ?? c[k]) === true, nome: ({ disj: L('Disjuntor', 'Breaker'), dr: L('DR', 'RCD'), dps: L('DPS', 'Surge'), terra: L('Terra', 'Earth') })[k] })), L(`${o.cobertos} de ${o.casos.length} acidentes interrompidos.`, `${o.cobertos} of ${o.casos.length} accidents interrupted.`))], nums: [h('ul', { class: 'casos' }, o.casos.map((a, i) => h('li', { class: a.quem ? 'ok' : 'nao' }, h('b', {}, `${i + 1}. `, tx(a.nome)), h('span', {}, a.quem ? h('b', {}, `✓ ${PECA()[a.quem]}. `) : h('b', {}, `✕ ${PECA().ninguem} ${L('interrompe', 'interrupts it')}. `), tx(a.quem ? (a.cedo && a.cedoTx) || a.ok : a.nao)))))] }),
  quadro: (c, o) => ({ perigo: o.perigo, movel: [quadroVivo(o.circ.map(k => ({ ...k, nome2: tx(k.nome) })), c.aparelhos.map(a => a.id), o.circ.map(k => `${tx(k.nome)}: ${num(k.a, 1)} A, ${L('disjuntor de', 'breaker of')} ${k.disj} A`).join('; '))], nums: [h('div', { class: 'quadro' }, o.circ.map(k => h('section', { class: `circ ${k.estado}` }, h('p', { class: 'circ-tit' }, h('b', {}, tx(k.nome)), h('span', {}, `${L('disjuntor', 'breaker')} ${k.disj} A · ${L('fio até', 'wire up to')} ${k.fio} A`)), faixa(k.a, k.disj, k.estado), h('p', { class: 'circ-tx' }, k.apa.length ? k.apa.map(a => tx(a.nome)).join(', ') : L('vazio', 'empty')), h('p', { class: 'circ-res' }, `${num(k.a, 1)} A · `, h('b', {}, k.estado === 'ok' ? L('✓ aguenta', '✓ holds') : k.estado === 'desarma' ? L('✕ desarma', '✕ trips') : L('✕ PERIGO', '✕ DANGER'))))))] }),
  telhado: (c, o) => ({ movel: [pesos([{ v: o.max, cor: 'b', des: 'sol', txt: `${L('até', 'up to')} ${num(o.max)} kWh` }, { v: o.min, cor: 'c', des: 'sol', txt: `${L('de', 'from')} ${num(o.min)} kWh` }], L('Dois discos: o mês ruim e o mês bom.', 'Two discs: the poor month and the good month.'))],
    nums: [placaNum(L('Estimativa do telhado', 'Roof estimate'), linha(L('Potência das placas', 'Panel power'), `${num(o.kwp, 2)} kWp`), linha(L('Área ocupada', 'Area used'), `${num(o.area, 1)} m²`), linha(L('Aproveitamento (lado, sombra e perdas)', 'Yield (side, shade and losses)'), pct(o.fator * 100)), linha(L(`Mês ruim (${num(c.hsp.ruim, 1)} h de sol pleno)`, `Poor month (${num(c.hsp.ruim, 1)} full-sun hours)`), kh(o.ruim, 0)), linha(L(`Mês bom (${num(c.hsp.bom, 1)} h de sol pleno)`, `Good month (${num(c.hsp.bom, 1)} full-sun hours)`), kh(o.bom, 0)), linha(L('Faixa com 10% de folga', 'Range with 10% slack'), `${num(o.min)} ${L('a', 'to')} ${kh(o.max, 0)}`, 'total'), c.consumo ? linha(L('No pior caso cobre', 'Worst case covers'), pct(o.cobre)) : null)] }),
  dia: (c, o, est, rp, v) => { const x = visoesDia(c, o, est, rp); if (c.regras) x.nums.unshift(regra(c, v)); return x; },
  plano: (c, o, est, rp, v) => { const k = est.d ?? 0, d = o.dias[k], x = visoesDia({ ...c, ...d }, d.r, est, rp);
    const abas = h('div', { class: 'dias-abas', role: 'group', 'aria-label': L('Dia de teste', 'Test day') }, o.dias.map((y, i) => h('button', { type: 'button', 'aria-pressed': String(i === k), onclick: () => { est.d = i; rp('dia'); } }, tx(y.nome), y.ini != null ? h('small', {}, L(`pior começo: ${hora(y.ini)}`, `worst start: ${hora(y.ini)}`)) : null, h('small', {}, y.r.kFaltaEss > .005 ? `✕ ${L('falta no essencial', 'essentials missing')}` : `✓ ${L('essencial atendido', 'essentials served')}`))));
    x.fora = abas; if (c.regras) x.nums.unshift(regra(c, v)); if (c.precoKwp) x.nums.push(placaNum(L('Custo didático do plano', 'Didactic plan cost'), linha(`${num(v.kwp ?? c.kwp)} kWp + ${num(v.bat ?? c.bat ?? 0)} kWh`, reais(o.custo), 'total'), linha(L('Vem da rede no dia comum', 'From the grid on the ordinary day'), pct(o.daRede)))); return x; },
  bateria: (c, o, est, rp, v) => ({ movel: [balanca([{ tipo: 'bat', v: o.util, txt: kh(o.util) }], [{ tipo: 'ess', des: 'vacina', v: o.precisa, txt: kh(o.precisa) }], Math.max(-12, Math.min(12, (o.precisa - o.util) / o.precisa * 26)), L(`Energia que a bateria entrega: ${kh(o.util)}. Energia pedida: ${kh(o.precisa)}.`, `Energy the battery delivers: ${kh(o.util)}. Energy asked for: ${kh(o.precisa)}.`), Math.max(o.util, o.precisa))],
    nums: [placaNum(L('Energia (quanto dura)', 'Energy (how long it lasts)'), linha(L('As cargas pedem', 'The loads ask for'), kh(o.precisa, 2)), linha(L(`Útil: ${num(v.kwh, 1)} kWh × ${num(v.prof ?? c.prof)}% × ${num((c.ef ?? .95) * 100)}%`, `Usable: ${num(v.kwh, 1)} kWh × ${num(v.prof ?? c.prof)}% × ${num((c.ef ?? .95) * 100)}%`), kh(o.util, 2)), linha(L('Folga', 'Margin'), pct(o.folga), o.folga < 0 ? 'neg' : 'pos')), placaNum(L('Potência (o que liga junto)', 'Power (what runs at once)'), linha(L('Pior momento, na partida', 'Worst moment, at start-up'), kw(o.pico)), linha(L('A bateria entrega até', 'The battery delivers up to'), kw(v.kw), o.potOk ? 'pos' : 'neg')), o.ciclos ? placaNum(L('Vida estimada', 'Estimated life'), linha(L(`Ciclos a ${num(v.prof)}%`, `Cycles at ${num(v.prof)}%`), num(o.ciclos)), linha(L('Um ciclo por dia', 'One cycle a day'), L(`${num(o.anos, 1)} anos`, `${num(o.anos, 1)} years`), 'total')) : null] }),
  equilibrio: (c, o) => ({ movel: [balanca([{ tipo: 'sol', v: Math.max(0, c.carga - c.perda), txt: kw(c.carga - c.perda, 0) }, { tipo: 'bat', v: o.b, txt: kw(o.b, 0) }, { tipo: 'rede', des: 'forno', v: o.g, txt: kw(o.g, 0) }], [{ tipo: 'casa', v: c.carga - o.d, txt: kw(c.carga - o.d, 0) }], o.caiu != null ? 11 : (60 - o.ffim) * 6, o.caiu != null ? L('O móbile cai para o lado do consumo.', 'The mobile drops to the side of use.') : L('No fim dos 60 segundos o móbile está nivelado.', 'After 60 seconds the mobile is level.'), c.carga), h('p', { class: 'agora' }, o.caiu != null ? L(`Aos ${num(o.caiu)} s a frequência passou do limite e a proteção desligou parte da vila.`, `At ${num(o.caiu)} s the frequency crossed the limit and protection cut off part of the village.`) : L(`Ao fim de 60 s: bateria ${kw(o.b, 0)}, gerador ${kw(o.g, 0)}, cargas desligadas ${kw(o.d, 0)}.`, `After 60 s: battery ${kw(o.b, 0)}, generator ${kw(o.g, 0)}, loads turned off ${kw(o.d, 0)}.`))],
    graf: [linhaHz(o, o.limite, L(`Frequência nos 60 segundos: mínima de ${num(o.fmin, 2)} Hz.`, `Frequency over 60 seconds: lowest ${num(o.fmin, 2)} Hz.`)), h('p', { class: 'resumo' }, L(`Modelo didático: abaixo de ${num(o.limite, 1)} Hz a proteção desliga parte da vila. A rede real tem limites e controles próprios.`, `Didactic model: below ${num(o.limite, 1)} Hz protection cuts off part of the village. The real grid has its own limits and controls.`))],
    nums: [placaNum(L('Um minuto depois da nuvem', 'One minute after the cloud'), linha(L('Consumo da vila', 'Village use'), kw(c.carga, 0)), linha(L('A nuvem tira', 'The cloud takes'), kw(c.perda, 0)), linha(L('Menor frequência', 'Lowest frequency'), `${num(o.fmin, 2)} Hz`, o.caiu != null ? 'neg' : 'pos'), linha(L('No fim', 'At the end'), o.caiu != null ? L('parte da vila sem luz', 'part of the village dark') : `${num(o.ffim, 2)} Hz`, 'total'))] }),
  previsao: (c, o) => ({ nums: [h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Previsão e realidade', 'Forecast and reality') }, h('table', { class: 'tab-papel' }, h('thead', {}, h('tr', {}, [L('Dia', 'Day'), L('Aconteceu', 'Actual'), L('Previsão', 'Forecast'), L('Erro', 'Error')].map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, o.dias.map(d => h('tr', {}, h('th', { scope: 'row' }, tx(c.nomes[d.i % 7])), h('td', {}, num(d.real)), h('td', {}, Number.isFinite(d.prev) ? num(d.prev) : '—'), h('td', {}, Number.isFinite(d.prev) ? num(Math.abs(d.prev - d.real)) : '—')))))),
    placaNum(null, linha(L('Erro médio por dia', 'Average error per day'), Number.isFinite(o.erro) ? kh(o.erro) : '—', 'total'))] }),
};

const NOMEVISTA = m => ({ movel: L('Móbile', 'Mobile'), graf: L('Gráfico', 'Chart'), nums: m === 'protecao' ? L('Casos', 'Cases') : L('Números', 'Numbers') });

export function bancada(ex) {
  const c = ex.cenario, modelo = MODELOS[ex.modelo], id = `bn${++serie}`;
  let v = inicial(c), mexeu = false, travado = false, tempo = null;
  const est = { t: c.hora ?? 12, aba: null }, entradas = {};
  const larga = matchMedia('(min-width: 901px)'), contas = h('div', { class: 'bn-contas' }), mes = h('div', { class: 'bn-mes' }), saida = h('div', { class: 'bn-saida' }), alerta = h('div', { class: 'bn-alerta', role: 'alert' }), metas = h('ul', { class: 'bn-metas' });
  const calc = () => modelo(c, v);

  function campo(k) {
    // poucas opções: plaquinhas à vista (no quadro, cada aparelho é um disco com os circuitos ao lado); muitas: lista
    if (k.tipo === 'opc' && k.ops.length <= 4) {
      const nm = `${id}-${k.id}`, plugue = ex.modelo === 'quadro' && k.id.startsWith('c_'), ap = plugue ? c.aparelhos.findIndex(a => `c_${a.id}` === k.id) : -1;
      const rs = k.ops.map(([a], j) => h('input', { type: 'radio', name: nm, id: `${nm}-${j}`, class: 'visualmente-oculto', onchange: () => muda(k, a) }));
      entradas[k.id] = x => { rs.forEach((r, j) => { r.checked = k.ops[j][0] === x; }); };
      const curto = plugue && k.ops.every(([, b]) => /^(Circuito|Circuit|Tomada|Linha) /.test(tx(b)) || tx(b).length > 14);
      return h('fieldset', { class: `bn-placas${plugue ? ' bn-plugue' : ''}` }, h('legend', {}, plugue ? h('i', { class: `pl-disco cor-${'abcdef'[ap % 6]}` }, s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: DES[desenhoDe(k.id.slice(2))] }))) : null, h('span', {}, tx(k.rot), k.nota ? h('small', {}, tx(k.nota)) : null)),
        h('span', { class: 'pl-ops' }, k.ops.map(([, b], j) => h('label', { for: `${nm}-${j}`, class: 'pl-op' }, rs[j], h('span', {}, curto ? tx(b).replace(/^(Circuito|Circuit) /, '').replace(/^(Tomada|Linha) d[ao] /, '').replace(/ (socket|line)$/, '').replace(/^./, y => y.toUpperCase()) : tx(b))))));
    }
    const cid = `${id}-${k.id}`, nota = k.nota ? h('small', { id: `${cid}-n` }, tx(k.nota)) : null, desc = k.nota ? `${cid}-n` : null;
    if (k.tipo === 'liga') { const i = h('input', { type: 'checkbox', id: cid, 'aria-describedby': desc, onchange: () => muda(k, i.checked) }); entradas[k.id] = x => { i.checked = !!x; }; return h('div', { class: 'bn-liga' }, i, h('label', { for: cid }, tx(k.rot), nota)); }
    if (k.tipo === 'opc') { const i = h('select', { id: cid, 'aria-describedby': desc, onchange: () => muda(k, k.ops[i.selectedIndex][0]) }, k.ops.map(([a, b]) => h('option', { value: String(a) }, tx(b)))); entradas[k.id] = x => { i.selectedIndex = Math.max(0, k.ops.findIndex(y => y[0] === x)); }; return h('div', { class: 'bn-campo' }, h('label', { for: cid }, tx(k.rot), nota), i); }
    const casas = k.casas ?? 0, ehHora = k.tipo === 'hora', mostra = x => (ehHora ? String(x) : x.toLocaleString(loc(), { maximumFractionDigits: casas, useGrouping: false }));
    const min = k.min ?? 0, max = ehHora ? 23 : k.max ?? 1e6, prende = x => (ehHora ? ((Math.round(x) % 24) + 24) % 24 : Math.min(max, Math.max(min, x)));
    const i = h('input', { type: 'text', inputmode: 'decimal', id: cid, autocomplete: 'off', 'aria-describedby': desc, oninput: () => { const x = lerNumero(i.value); if (Number.isFinite(x)) muda(k, prende(x)); }, onblur: () => { i.value = mostra(v[k.id]); } });
    const passo = d => () => { const x = arred(prende(v[k.id] + d * (k.passo ?? 1)), 4); i.value = mostra(x); muda(k, x); };
    entradas[k.id] = x => { i.value = mostra(x); };
    return h('div', { class: 'bn-campo' }, h('label', { for: cid }, tx(k.rot), nota), h('span', { class: 'bn-num' }, h('button', { type: 'button', class: 'bn-mm', 'aria-label': `${L('Menos', 'Less')}: ${tx(k.rot)}`, onclick: passo(-1) }, '−'), h('span', { class: 'bn-caixa' }, k.tipo === 'dinheiro' ? h('span', { class: 'bn-un' }, 'R$') : null, i, ehHora ? h('span', { class: 'bn-un' }, 'h') : k.un ? h('span', { class: 'bn-un' }, tx(k.un)) : null), h('button', { type: 'button', class: 'bn-mm', 'aria-label': `${L('Mais', 'More')}: ${tx(k.rot)}`, onclick: passo(1) }, '+')));
  }
  function muda(k, x) { v[k.id] = x; mexeu = true; pinta(); el.dispatchEvent(new CustomEvent('bancada-mudou', { bubbles: true })); }

  function repinta(q) {
    clearInterval(tempo); tempo = null;
    if (est.roda) tempo = setInterval(() => { if (!el.isConnected || document.hidden) { est.roda = false; clearInterval(tempo); return; } est.t = (est.t + 1) % 24; pinta(); }, 750);
    pinta(q);
  }
  function pinta() {
    const separa = larga.matches && ['dia', 'plano', 'equilibrio', 'telhado', 'bateria'].includes(ex.modelo); // no computador os números descem pela coluna dos controles
    const f = document.activeElement, dentro = saida.contains(f) ? [...saida.querySelectorAll('button,input,summary')].indexOf(f) : -1, abertos = [...saida.querySelectorAll('details')].map(d => d.open), desl = [...saida.querySelectorAll('.tab-rolagem')].map(d => d.scrollTop);
    const o = calc(), V = VISTAS[ex.modelo](c, o, est, repinta, v), chaves = ['movel', 'graf', 'nums'].filter(k => V[k]);
    if (!chaves.includes(est.aba)) est.aba = chaves[0];
    const nomes = NOMEVISTA(ex.modelo), abas = chaves.length > 1 ? h('div', { class: 'vis-abas', role: 'group', 'aria-label': L('Visões da bancada', 'Bench views') }, chaves.map(k => h('button', { type: 'button', 'aria-pressed': String(k === est.aba), onclick: () => { est.aba = k; pinta(); } }, nomes[k]))) : null;
    saida.replaceChildren(...[V.fora, abas, ...chaves.filter(k => !(separa && k === 'nums')).map(k => h('div', { class: `vista v-${k}${k === est.aba ? ' na-aba' : ''}` }, V[k]))].filter(Boolean));
    const ns = separa ? V.nums.filter(Boolean) : [], dois = ex.modelo === 'dia'; // no dia, a conta do mês ocupa a largura toda, embaixo
    contas.replaceChildren(...(dois ? ns.slice(0, 1) : ns)); mes.replaceChildren(...(dois ? ns.slice(1) : []));
    saida.querySelectorAll('details').forEach((d, i) => { d.open = !!abertos[i]; }); saida.querySelectorAll('.tab-rolagem').forEach((d, i) => { d.scrollTop = desl[i] || 0; });
    if (dentro >= 0) [...saida.querySelectorAll('button,input,summary')][dentro]?.focus({ preventScroll: true });
    if (!!V.perigo !== !!alerta.firstChild) alerta.replaceChildren(...(V.perigo ? [quadroDanger()] : []));
    el.classList.toggle('perigo', !!V.perigo);
    metas.replaceChildren(...ex.metas.map(m => { const ok = mexeu && cumpre(m.c, o) && !V.perigo; return h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'mt-m', 'aria-hidden': 'true' }), h('span', {}, rico(m.t, 'span'), h('span', { class: 'visualmente-oculto' }, ok ? L(' (feito)', ' (done)') : L(' (falta)', ' (to do)')))); }));
  }
  const el = h('div', { class: `bancada bn-${ex.modelo}` },
    h('div', { class: 'bn-papel' }, h('p', { class: 'bn-tit' }, tx(c.titulo)), c.nota ? rico(c.nota, 'p', { class: 'bn-nota' }) : null, h('div', { class: 'bn-campos' }, c.campos.map(campo)), h('div', { class: 'bn-fazer' }, h('p', { class: 'bn-tit' }, L('O que fazer', 'What to do')), metas), contas),
    h('div', { class: 'bn-lado' }, alerta, saida), mes);
  const por = nv => { v = { ...nv }; for (const [k, p] of Object.entries(entradas)) p(v[k]); };
  const resolver = s => { mexeu = true; por({ ...v, ...s }); pinta(); el.dispatchEvent(new CustomEvent('bancada-mudou', { bubbles: true })); };
  el.resolver = resolver; // os testes usam para aplicar a solução do conteúdo
  por(v); pinta(); larga.addEventListener('change', () => { if (el.isConnected) pinta(); });
  return {
    el, focar: () => el.querySelector('input,select'), resolver,
    recomecar: h('button', { type: 'button', class: 'btn branco', onclick: () => { if (travado) return; mexeu = false; por(inicial(c)); pinta(); } }, L('Recomeçar', 'Start over')),
    conferir() {
      if (!mexeu) return { vazio: L('Mexa na bancada antes de verificar.', 'Change something on the bench before checking.') };
      const o = calc(); if (o.perigo) return { ok: false, porque: { pt: 'A manobra é **insegura**: há um disjuntor maior do que o fio aguenta. Corrija isso antes de qualquer outra coisa.', en: 'This is **unsafe**: a breaker is larger than its wire can take. Fix that before anything else.' }, detalhe: 'inseguro' };
      const falta = ex.metas.filter(m => !cumpre(m.c, o)); if (!falta.length) return { ok: true, detalhe: 'bancada' };
      return { ok: false, quase: falta.length === 1, porque: falta[0].erro, msg: L(`Falta: ${falta.map(m => tx(m.t).replace(/\*/g, '')).join('; ')}.`, `Still to do: ${falta.map(m => tx(m.t).replace(/\*/g, '')).join('; ')}.`), detalhe: `metas ${falta.length}` };
    },
    valores: () => ({ ...v }), saida: calc,
    travar() { travado = true; el.querySelectorAll('.bn-campos input,.bn-campos select,.bn-campos .bn-mm').forEach(x => { x.disabled = true; }); },
  };
}

