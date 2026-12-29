// Sloth.invest: o único módulo de conta do jogo (GDD, seção 8). Missões, bancada, oficina livre e testes usam estas funções.
// Futuros simulados saem de semente fixa: a mesma manta dá sempre a mesma faixa. São faixas de estudo, nunca previsão nem recomendação.
export const arred = (v, casas = 2) => { const f = 10 ** casas; return Math.round((v + Number.EPSILON * Math.sign(v)) * f) / f; };
const soma = a => a.reduce((s, x) => s + x, 0);
export const futuro = (v, taxa, anos) => v * (1 + taxa / 100) ** anos;                       // juros compostos
export const real = (nominal, inflacao) => ((1 + nominal / 100) / (1 + inflacao / 100) - 1) * 100;  // ganho acima da inflação
// tabela regressiva do imposto de renda sobre renda fixa (Lei 11.033/2004, art. 1º; ver parametros.js)
export const aliquota = dias => (dias <= 180 ? 22.5 : dias <= 360 ? 20 : dias <= 720 ? 17.5 : 15);
export function sorteio(semente) { let s = semente >>> 0 || 1; const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let g = null; return { u, z() { if (g != null) { const x = g; g = null; return x; } const r = Math.sqrt(-2 * Math.log(u() || 1e-9)), a = 2 * Math.PI * u(); g = r * Math.sin(a); return r * Math.cos(a); } }; }
export const quantil = (a, q) => { const b = [...a].sort((x, y) => x - y), i = (b.length - 1) * q, k = Math.floor(i); return b[k] + (b[Math.min(b.length - 1, k + 1)] - b[k]) * (i - k); };

// Premissas da simulação, em % ao ano acima da inflação: [ganho médio, oscilação, quanto segue o vento geral]. Escolhas nossas, não dado oficial.
export const TIPOS = { caixa: [3.5, 1, 0], pre: [4, 6, .5], ipca: [4.5, 7, .5], imob: [5.5, 13, .7], ext: [6, 17, .25], acoes: [7, 22, .85] };
const passo = (R, vento, id, n) => { const [m, d, k] = TIPOS[id]; return Math.max(-.7, m / 100 / n + d / 100 / Math.sqrt(n) * (k * vento + Math.sqrt(1 - k * k) * R.z())); };

// uma manta (pesos em %) em muitos futuros, por trimestre, em dinheiro de hoje
export function mantas({ pesos, ini = 0, aporte = 0, anos, custo = 0, semente = 7, n = 300 }) {
  const R = sorteio(semente), ids = Object.keys(TIPOS), T = Math.max(1, Math.round(anos * 4)), fins = [], quedas = [], linhas = Array.from({ length: anos + 1 }, () => []);
  for (let f = 0; f < n; f++) {
    let v = ini, cota = 1, topo = 1, pior = 0; linhas[0].push(ini);
    for (let k = 1; k <= T; k++) {
      const vento = R.z(); let r = -custo / 400; for (const id of ids) { const x = passo(R, vento, id, 4); r += (pesos[id] || 0) / 100 * x; } // sorteia todos, mesmo sem peso: mudar a manta não muda o futuro
      v = v * (1 + r) + aporte * 3; cota *= 1 + r; topo = Math.max(topo, cota); pior = Math.min(pior, cota / topo - 1); if (k % 4 === 0) linhas[k / 4].push(v);
    }
    fins.push(v); quedas.push(-pior * 100);
  }
  return { fins, quedas, faixas: linhas.map(a => [quantil(a, .1), quantil(a, .5), quantil(a, .9)]) };
}

// ---------- modelos da bancada: (cenario, valores) -> saídas ----------
export const MODELOS = {
  // crescer: uma ou mais pessoas; campos ini_X, ap_X (aporte por mês), de_X e ate_X (anos em que põe dinheiro), taxa, inf, anos
  crescer(c, v) {
    const taxa = v.taxa ?? c.taxa, inf = v.inf ?? c.inf ?? 0, anos = v.anos ?? c.anos, m = (1 + taxa / 100) ** (1 / 12) - 1, o = { ...v, taxa, inf, anos, taxaReal: real(taxa, inf) };
    o.linhas = c.pessoas.map(p => {
      const g = k => v[`${k}_${p.id}`] ?? p[k] ?? 0, ini = g('ini'), ap = g('ap'), de = g('de'), ate = v[`ate_${p.id}`] ?? p.ate ?? anos; let x = ini, posto = ini; const serie = [ini];
      for (let k = 1; k <= anos * 12; k++) { x *= 1 + m; if (k > de * 12 && k <= ate * 12) { x += ap; posto += ap; } if (k % 12 === 0) serie.push(x / (1 + inf / 100) ** (k / 12)); }
      const final = x, hoje = x / (1 + inf / 100) ** anos; Object.assign(o, { [`f_${p.id}`]: final, [`r_${p.id}`]: hoje, [`p_${p.id}`]: posto, [`j_${p.id}`]: final - posto }); return { ...p, ini, ap, de, ate, final, hoje, posto, juros: final - posto, serie };
    });
    if (o.linhas.length > 1) o.dif = o.linhas[0].hoje - o.linhas[1].hoje; return o;
  },
  // futuros: a manta. Campos p_<tipo> em %, custo, anos, ap
  futuros(c, v) {
    const pesos = Object.fromEntries(c.tipos.map(id => [id, v[`p_${id}`] ?? c.pesos?.[id] ?? 0])), o = { ...v, pesos, soma: soma(Object.values(pesos)) }, anos = v.anos ?? c.anos, ini = v.ini ?? c.ini ?? 0, aporte = v.ap ?? c.ap ?? 0;
    const m = mantas({ pesos, ini, aporte, anos, custo: v.custo ?? c.custo ?? 0, semente: c.semente ?? 7 });
    Object.assign(o, { anos, faixas: m.faixas, posto: ini + aporte * 12 * anos, ruim: quantil(m.fins, .1), comum: quantil(m.fins, .5), bom: quantil(m.fins, .9), queda: quantil(m.quedas, .9), quedaMeio: quantil(m.quedas, .5), rapido: pesos.caixa || 0, maior: Math.max(...Object.values(pesos)) });
    o.quedaR = (c.sobre ?? ini) * o.queda / 100; o.perde = m.fins.filter(x => x < o.posto).length / m.fins.length * 100; if (c.meta) o.chance = m.fins.filter(x => x >= c.meta).length / m.fins.length * 100; return o;
  },
  // comparar: ofertas de renda fixa na mesma medida. d_<id> = item da letra pequena já lido; esc = a escolhida
  comparar(c, v) {
    const o = { ...v }, dias = v.dias ?? c.dias, cdi = v.cdi ?? c.cdi, ipca = v.ipca ?? c.ipca, valor = v.valor ?? c.valor ?? 1000;
    o.dias = dias; o.duvidas = c.campos.filter(k => k.tipo === 'duvida' && !v[k.id]).length;
    o.linhas = c.ofertas.map(f => {
      const bruto = (f.tipo === 'cdi' ? cdi * f.taxa / 100 : f.tipo === 'ipca' ? ((1 + ipca / 100) * (1 + f.taxa / 100) - 1) * 100 : f.taxa) - (f.adm || 0), ir = f.ir ?? aliquota(dias), t = dias / 365, ganho = (1 + bruto / 100) ** t - 1, liq = ganho * (1 - ir / 100), aa = ((1 + liq) ** (1 / t) - 1) * 100;
      const cabe = f.livre <= dias; Object.assign(o, { [`b_${f.id}`]: bruto, [`l_${f.id}`]: aa, [`r_${f.id}`]: real(aa, ipca), [`v_${f.id}`]: valor * (1 + liq), [`cabe_${f.id}`]: cabe }); return { ...f, bruto, ir, aa, real: real(aa, ipca), final: valor * (1 + liq), cabe };
    });
    const boas = o.linhas.filter(f => f.cabe), E = o.linhas.find(f => f.id === v.esc); o.melhor = boas.length ? boas.reduce((a, b) => (b.aa > a.aa ? b : a)).id : null; o.escCabe = E ? E.cabe : false; o.escReal = E ? E.real : NaN; o.escMelhor = !!E && E.id === o.melhor; o.dif = o.linhas.length > 1 ? o.linhas[0].aa - o.linhas[1].aa : 0; return o;
  },
  // marcacao: um título prefixado que paga `valor` no fim; o preço do meio do caminho depende da taxa do dia
  marcacao(c, v) {
    const taxa = v.taxa ?? c.taxa, nova = v.nova ?? c.nova ?? taxa, anos = v.anos ?? c.anos, sai = Math.min(anos, v.sai ?? c.sai ?? anos), valor = c.valor ?? 1000, pago = valor / (1 + taxa / 100) ** anos, preco = valor / (1 + nova / 100) ** (anos - sai), curva = pago * (1 + taxa / 100) ** sai;
    const pr = (t, y) => valor / (1 + y / 100) ** (anos - t); return { ...v, taxa, nova, anos, sai, valor, pago, preco, curva, ganho: (preco / pago - 1) * 100, anual: sai ? ((preco / pago) ** (1 / sai) - 1) * 100 : 0, dif: preco - curva, serie: Array.from({ length: anos + 1 }, (_, t) => [pr(t, taxa), t ? pr(t, nova) : pago]) };
  },
  // empresa: uma página. semExtra tira do lucro o que só aconteceu uma vez
  empresa(c, v) {
    const E = { ...c.empresa, ...v }, lucro = E.lucro - (v.semExtra ? c.empresa.extra || 0 : 0), lpa = lucro / E.acoes, o = { ...E, lucro, lpa, pl: lpa > 0 ? E.preco / lpa : Infinity, retorno: lpa / E.preco * 100, dpa: E.dividendos / E.acoes, vm: E.preco * E.acoes, margem: lucro / E.receita * 100, dividaLucro: E.divida / lucro };
    o.dy = o.dpa / E.preco * 100; o.payout = E.dividendos / lucro * 100; const g = (v.cresce ?? c.cresce ?? 0) / 100; let a = 0, s = 0, l = lpa; while (s < E.preco && a < 60 && l > 0) { l *= 1 + g; s += l; a++; } o.anos = s >= E.preco ? a : Infinity; return o;
  },
  // cesta: o que há dentro dos fundos somados. f_<fundo> em %
  cesta(c, v) {
    const o = { ...v, expo: {}, custo: 0 }; o.pesos = c.fundos.map(f => ({ ...f, p: v[`f_${f.id}`] ?? f.p ?? 0 })); o.soma = soma(o.pesos.map(f => f.p)); o.nfundos = o.pesos.filter(f => f.p > 0).length;
    for (const f of o.pesos) { o.custo += f.p / 100 * (f.taxa || 0); for (const [k, q] of Object.entries(f.comp)) o.expo[k] = (o.expo[k] || 0) + f.p * q / 100; }
    for (const k of Object.keys(c.ativos)) o[`e_${k}`] = o.expo[k] || 0; const E = Object.entries(o.expo).sort((a, b) => b[1] - a[1]); o.maior = E[0]?.[1] ?? 0; o.maiorId = E[0]?.[0]; o.linhas = E; const q = soma(E.map(e => (e[1] / (o.soma || 1)) ** 2)); o.efetivos = q ? 1 / q : 0;
    if (c.grupos) { o.grupos = {}; for (const [k, p] of E) { const g = c.grupos[k]; o.grupos[g] = (o.grupos[g] || 0) + p; } for (const [g, p] of Object.entries(o.grupos)) o[`g_${g}`] = p; o.maiorGrupo = Math.max(...Object.values(o.grupos)); o.menorGrupo = Math.min(...[...new Set(Object.values(c.grupos))].map(g => o.grupos[g] || 0)); } o.maiorEmpresa = Math.max(0, ...E.filter(e => !(c.amplos || []).includes(e[0])).map(e => e[1])); return o;
  },
  // cambio: separa o que o investimento rendeu lá fora do que a moeda fez
  cambio(c, v) {
    const g = k => v[k] ?? c[k], valor = g('valor'), cot0 = g('cot0'), cot1 = g('cot1'), ret = g('ret'), usd = valor / cot0, usd1 = usd * (1 + ret / 100), fim = usd1 * cot1, cb = (cot1 / cot0 - 1) * 100;
    return { ...v, valor, cot0, cot1, ret, usd, usd1, fim, cambio: cb, total: (fim / valor - 1) * 100, gInv: valor * ret / 100, gCam: valor * cb / 100, gDois: valor * ret / 100 * cb / 100, ganho: fim - valor };
  },
  // tesoura: a mesma carteira com duas taxas (aproximação do GDD: a taxa sai direto do ganho anual)
  tesoura(c, v) {
    const g = k => v[k] ?? c[k] ?? 0, valor = g('valor'), bruto = g('bruto'), a = g('taxaA'), b = g('taxaB'), anos = g('anos'), ap = g('ap') * 12, entra = g('entrada');
    const brutoB = v.brutoB ?? bruto, l = x => x[x.length - 1], anda = (gan, ent = 0) => { let x = valor * (1 - ent / 100); const s = [x]; for (let k = 0; k < anos; k++) { x = x * (1 + gan / 100) + ap * (1 - ent / 100); s.push(x); } return s; };
    const zero = anda(bruto), SA = anda(bruto - a), SB = anda(brutoB - b, entra);
    const o = { ...v, valor, bruto, brutoB, entrada: entra, taxaA: a, taxaB: b, anos, sem: l(zero), fA: l(SA), fB: l(SB), series: [zero, SA, SB], posto: valor + ap * anos }; o.cA = o.sem - o.fA; o.cB = o.sem - o.fB; o.dif = o.fA - o.fB; o.ganho = o.sem - o.posto; o.comeB = o.ganho > 0 ? o.cB / o.ganho * 100 : 0; o.comeA = o.ganho > 0 ? o.cA / o.ganho * 100 : 0; o.precisa = bruto - a + b; return o;
  },
  // tempestade: dois anos ruins, mês a mês, em 200 futuros. regra: segura, v10, v20 (vende na queda) ou rebal
  tempestade(c, v) {
    const R = sorteio(c.semente ?? 11), M = c.meses ?? 24, N = 200, W = (v.acoes ?? c.acoes) / 100, regra = v.regra ?? c.regra ?? 'segura', volta = v.volta ?? c.volta ?? 12, ini = c.ini ?? 10000, gasto = c.gasto ?? 0, res0 = (v.reserva ?? c.reserva ?? 0) * gasto, D = c.desemprego, o = { ...v, futuros: [] };
    for (let f = 0; f < N; f++) {
      const de = 2 + Math.floor(R.u() * 4), dur = 2 + Math.floor(R.u() * 5), fundo = Math.log(1 - (.1 + .36 * R.u() ** 1.5)), rec = -fundo * .85 + .06 + .15 * R.z(), acao = [1], caixa = [1];
      for (let k = 1; k <= M; k++) { const q = k > de && k <= de + dur; acao.push(acao[k - 1] * Math.exp((q ? fundo / dur : k > de + dur ? (k <= de + dur + 3 ? rec * .6 / 3 : rec * .4 / Math.max(6, M - de - dur - 3)) : .004) + R.z() * .035)); caixa.push(caixa[k - 1] * 1.003); }
      const anda = rg => { let a = ini * W, b = ini * (1 - W), topo = ini, pior = 0, fora = 0, vendeu = 0, res = res0, forcado = 0, tirou = 0; const s = [ini];
        for (let k = 1; k <= M; k++) {
          a *= acao[k] / acao[k - 1]; b *= caixa[k] / caixa[k - 1];
          if (D && k > D.mes && k <= D.mes + D.dur) { const p = Math.min(res, gasto); res -= p; let falta = gasto - p; if (falta > 0) { const t = Math.min(falta, a + b); if (t > 0) { const x = Math.min(b, t); b -= x; a -= t - x; forcado++; tirou += t; } } }
          const tot = a + b + tirou; topo = Math.max(topo, tot); pior = Math.max(pior, 1 - tot / topo);
          if (rg[0] === 'v' && a > 0 && !fora && 1 - tot / topo >= +rg.slice(1) / 100) { b += a; a = 0; fora = volta; vendeu++; topo = tot; } else if (fora && fora < 90 && --fora === 0) { a = (a + b) * W; b = a / W * (1 - W); topo = tot; }
          if (rg === 'rebal' && k % 6 === 0) { const t = a + b; a = t * W; b = t - a; } s.push(a + b);
        } return { s, fim: a + b, pior: pior * 100, vendeu, forcado, res }; };
      const x = anda(regra), y = anda('segura'); o.futuros.push({ ...x, segura: y.fim, serieSegura: y.s });
    }
    const fins = o.futuros.map(x => x.fim), q = c => o.futuros.filter(c).length / N * 100; Object.assign(o, { ini, ruim: quantil(fins, .1), comum: quantil(fins, .5), bom: quantil(fins, .9), queda: quantil(o.futuros.map(x => x.pior), .9), forcado: q(x => x.forcado > 0), vendeu: q(x => x.vendeu > 0), ganhou: q(x => x.fim > x.segura + 1), perdeu: q(x => x.fim < x.segura - 1), regra, volta });
    o.dif = quantil(o.futuros.map(x => x.fim - x.segura), .5); o.quedaR = ini * o.queda / 100; return o;
  },
  // politica: a política de uma família em 200 futuros que ela não viu, com perda de emprego no caminho
  politica(c, v) {
    if (c.fixos) v = { ...c.fixos, ...v };
    const R = sorteio(c.semente ?? 23), N = 200, anos = Math.max(...c.metas.map(m => m.anos)), M = anos * 12, custo = v.custo ?? c.custo ?? .5, conc = v.conc ?? c.conc ?? 20, regra = v.regra ?? 'segura', o = { ...v }, sobra = c.renda - c.gasto, ids = Object.keys(TIPOS), alvoRes = (v.reserva ?? 0) * c.gasto, D = c.desemprego;
    o.soma = soma(c.metas.map(m => v[`a_${m.id}`] ?? 0)); const parte = m => (o.soma ? (v[`a_${m.id}`] ?? 0) / o.soma : 0), mix = m => c.misturas[v[`t_${m.id}`]] || { caixa: 100 };
    let forcados = 0, dividaMax = 0; const fins = c.metas.map(() => []), quedas = c.metas.map(() => []);
    for (let f = 0; f < N; f++) {
      let din = c.guardado, div = c.divida || 0, res = 0, teve = 0; const J = (c.juros || 0) / 100, S = c.metas.map(() => ({ v: 0, cota: 1, topo: 1, pior: 0, fora: 0 })), quebra = R.u() < .2 ? 1 + Math.floor(R.u() * M) : 0, atraso = Math.floor(R.u() * 10);
      const poe = x => { if (v.quita && div > 0) { const p = Math.min(div, x); div -= p; x -= p; } const r = Math.min(Math.max(0, alvoRes - res), x); res += r; x -= r; c.metas.forEach((m, i) => { if (!S[i].fim) S[i].v += x * parte(m); }); };
      poe(din); din = 0;
      for (let k = 1; k <= M; k++) {
        const vento = R.z(), r = {}; for (const id of ids) r[id] = passo(R, vento, id, 12);
        c.metas.forEach((m, i) => { const s = S[i], w = mix(m); if (s.fim) return; let g = -custo / 1200; for (const id of ids) g += (s.fora ? (id === 'caixa' ? 1 : 0) : (w[id] || 0) / 100) * r[id]; if (k === quebra) g -= conc / 100 * .5; s.v *= 1 + g; s.cota *= 1 + g; s.topo = Math.max(s.topo, s.cota); const q = 1 - s.cota / s.topo; s.pior = Math.max(s.pior, q); if (s.fora) { if (--s.fora === 0) s.topo = s.cota; } else if (regra === 'v15' && q >= .15) s.fora = 12; });
        res *= 1 + r.caixa; div *= 1 + J; dividaMax = Math.max(dividaMax, div);
        const sem = D && k > D.mes + atraso && k <= D.mes + atraso + D.dur, x = (sem ? D.renda : c.renda) - c.gasto;
        if (x >= 0) poe(x); else { let falta = -x; const p = Math.min(res, falta); res -= p; falta -= p; if (falta > .01) { teve = 1; for (let i = c.metas.length - 1; i >= 0 && falta > .01; i--) if (!S[i].fim) { const t = Math.min(S[i].v, falta); S[i].v -= t; falta -= t; } } }
        c.metas.forEach((m, i) => { if (k === m.anos * 12) { S[i].fim = 1; fins[i].push(S[i].v - (i === 0 ? div : 0)); quedas[i].push(S[i].pior * 100); if (i === 0) div = 0; } });
      }
      forcados += teve;
    }
    o.metas = c.metas.map((m, i) => ({ ...m, ruim: quantil(fins[i], .1), comum: quantil(fins[i], .5), bom: quantil(fins[i], .9), chance: fins[i].filter(x => x >= m.valor).length / N * 100, queda: quantil(quedas[i], .9), mistura: mix(m) })); for (const m of o.metas) Object.assign(o, { [`c_${m.id}`]: m.chance, [`q_${m.id}`]: m.queda, [`k_${m.id}`]: m.ruim / m.valor * 100 });
    if (o.metas.length > 2) o.minab = Math.min(o.metas[0].chance, o.metas[1].chance); o.forcado = forcados / N * 100; o.dividaMax = dividaMax; o.sobra = sobra; o.custo = custo; o.conc = conc; return o;
  },
};
const EPS = 1e-6;
// meta = [saída, operador, valor]
export function cumpre(m, o) {
  const [k, op, a, b] = m, x = o[k];
  if (typeof x === 'number' && !Number.isFinite(x)) return false;
  const v = typeof x === 'number' ? arred(x, 2) : x;
  return op === '>=' ? v >= a - EPS : op === '<=' ? v <= a + EPS : op === '=' ? v === a : op === 'entre' ? v >= a - EPS && v <= b + EPS : op === 'sim' ? !!x : op === 'nao' ? !x : op === 'dif' ? v !== a : false;
}
export const inicial = c => Object.fromEntries(c.campos.map(k => [k.id, k.ini]));
