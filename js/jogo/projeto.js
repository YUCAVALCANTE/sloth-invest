// Sloth.invest: projeto final, "A manta da família". Escolhe-se uma família; a política de uma página é provada em 200 futuros.
// Dez passos sem dica: bancadas, contas e decisões (alguns essenciais). No fim, o parecer por dimensão da rubrica e a política,
// com as palavras de quem fez, para baixar ou imprimir. Aprovado, entra em missoes['projeto-final'] = { concluida, nota }.
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar, rodape, mundo } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { num, reais, pct } from './bancada.js';
import { NOME } from './figuras.js';
import { tabela } from './ui.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const DIM = () => ({ objetivos: L('Objetivos e reserva', 'Goals and reserve'), calculos: L('Cálculos', 'Sums'), risco: L('Risco e regra', 'Risk and rule'), clareza: L('Clareza', 'Clarity') });
const prova = d => (d.lab?.tipo === 'lab' ? 'bancada' : d.lab ? 'conta' : null);
const marca = d => (prova(d) ? h('small', {}, prova(d) === 'bancada' ? L('bancada', 'bench') : L('conta', 'sum')) : null);

export function telaProjeto(C, raiz) {
  const P = C.projeto, N = P.passos;
  if (totalFeitas(C) < C.ordem.length) { fechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const G = guia(limpar, rico), dizer = G.dizer; F.lado.append(G.el);
  const escolhas = [], antes = idsGanhas(C, E.estado()); let i = -1, com = P.familias[0], D9 = com.decisoes;
  const foco = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  function abertura() {
    F.progresso(0, { atual: 0, total: N });
    const ops = h('fieldset', { class: 'familias' }, h('legend', {}, L('Para quem é a manta?', 'Who is the blanket for?')), P.familias.map((c, k) => { const r = h('input', { type: 'radio', name: 'com', id: `com-${k}`, class: 'visualmente-oculto', onchange: () => { com = c; D9 = c.decisoes; } }); r.checked = c === com; return h('label', { for: `com-${k}`, class: 'fam' }, r, h('span', {}, h('img', { src: `img/mundo-${{ feira: '06', ines: '01', casal: '04', zul: '12' }[c.id]}.webp`, alt: '', width: 420, height: 420 }), h('span', {}, h('b', {}, tx(c.nome)), h('small', {}, tx(c.desc))))); }));
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)), fala('sloth', rico(P.cenario)), ops,
      h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), rico(P.como), h('ol', { class: 'pf-passos' }, D9.map(d => h('li', {}, tx(d.tema), marca(d))))));
    dizer(L('Agora a agulha é sua. Eu só olho.', 'Now the hook is yours. I\'ll just watch.')); G.reagir('feliz');
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn telha', onclick: () => { i = 0; passo(); } }, L('Começar o projeto', 'Start the project'))); foco();
  }
  function passo() {
    F.progresso(i / N, { atual: i + 1, total: N }); F.pedirConfirmacao(true); G.reagir(null);
    const d = D9[i], x = montarExercicio(d.lab || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes });
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${tx(com.nome)} · ${tx(d.tema)}`), rico(d.enunciado, 'h1', { tabindex: '-1' }), (d.contexto || d.lab?.contexto || []).map(contexto), x.el, aviso);
    dizer(prova(d) === 'bancada' ? L('Quando as metas estiverem marcadas, registre.', 'When the goals are ticked, record it.') : prova(d) ? L('Confira a unidade antes de registrar.', 'Check the unit before recording.') : L('Pense em quem vai dormir debaixo desta manta.', 'Think of who will sleep under this blanket.'));
    limpar(F.botoes).append(x.recomecar || null, h('button', { type: 'button', class: 'btn telha', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { aviso.hidden = false; aviso.textContent = r.vazio; return; }
      escolhas[i] = d.lab ? { ok: !!r.ok, v: x.valores?.(), o: x.saida?.() } : [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(y => y.checked);
      i++; i < N ? passo() : parecer();
    } }, L('Registrar', 'Record'))); foco();
  }
  function relatorio() {
    const k = D9.findIndex(d => d.lab?.modelo === 'politica'), { v, o } = escolhas[k], c = D9[k].lab.cenario, N = NOME(), queda = D9.findIndex(d => d.dimensao === 'risco' && d.opcoes);
    const metas = o.metas.map(m => [tx(m.nome), reais(m.valor), L(`${m.anos} anos`, `${m.anos} years`), Object.entries(m.mistura).map(([a, p]) => `${N[a]} ${p}%`).join(', '), pct(m.chance, 0), `−${pct(m.queda, 0)}`]);
    const cab = [L('Objetivo', 'Goal'), L('Valor', 'Amount'), L('Prazo', 'Timeframe'), L('Tipos', 'Types'), L('Futuros que chegam', 'Futures that get there'), L('Queda forte', 'Strong fall')];
    const antes = [c.divida ? L(`Dívida de ${reais(c.divida)} a ${num(c.juros)}% ao mês: ${v.quita ? 'quitada primeiro' : 'mantida'}.`, `Debt of ${reais(c.divida)} at ${num(c.juros)}% a month: ${v.quita ? 'cleared first' : 'kept'}.`) : L('Sem dívida cara.', 'No expensive debt.'), L(`Reserva: ${num(v.reserva)} meses de gasto, ou ${reais(v.reserva * c.gasto)}, em lugar de resgate rápido.`, `Reserve: ${num(v.reserva)} months of spending, or ${reais(v.reserva * c.gasto)}, somewhere quick to withdraw.`)];
    const limites = [L(`Custo total: até ${pct(v.custo, 2)} ao ano.`, `Total cost: up to ${pct(v.custo, 2)} a year.`), v.conc < 100 ? L(`Em um só emissor: até ${num(v.conc)}%.`, `In a single issuer: up to ${num(v.conc)}%.`) : L('Em um só emissor: sem limite.', 'In a single issuer: no limit.')];
    const dito = j => tx(D9[j].opcoes[escolhas[j]].texto), regra = [dito(queda), L('Revisão: todo janeiro, ou quando mudar o emprego, a família, a saúde ou a lei.', 'Review: every January, or when job, family, health or the law changes.')], falas = D9.map((d, j) => [d, j]).filter(([d]) => d.dimensao === 'clareza').map(([, j]) => dito(j));
    const prem = [L('Valores de hoje, em 200 futuros simulados com premissas do jogo. Não é previsão nem recomendação de investimento.', 'Today\'s money, in 200 futures simulated with the game\'s assumptions. Not a forecast or investment advice.')];
    const txt = h('textarea', { id: 'pf-tx', rows: '4', maxlength: '900' }), nome = h('p', { class: 'ft-fala' }); txt.addEventListener('input', () => { nome.textContent = txt.value; });
    const partes = [[L('Antes de tudo', 'Before anything'), antes], [L('Limites', 'Limits'), limites], [L('Na queda e na revisão', 'In a fall and at review'), regra], [L('Para a família', 'For the family'), falas], [L('Premissas', 'Assumptions'), prem]], limpo = x => x.replace(/\*/g, '');
    const baixar = () => { const l = [`# ${tx(P.titulo)}: ${tx(com.nome)}`, '', `| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...metas.map(d => `| ${d.join(' | ')} |`), '', ...partes.flatMap(([a, xs]) => [`## ${a}`, ...xs.map(x => `- ${limpo(x)}`), '']), txt.value.trim()];
      const u = URL.createObjectURL(new Blob([l.join('\n')], { type: 'text/markdown;charset=utf-8' })), a = h('a', { href: u, download: L('politica-de-investimento.md', 'investment-policy.md') }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
    return [h('section', { class: 'folha-plano' }, h('p', { class: 'ft-tit' }, `${tx(P.titulo)}: ${tx(com.nome)}`), tabela(cab, metas, L('Para quê e para quando', 'What for and when')), partes.map(([a, xs]) => [h('h2', {}, a), h('ul', {}, xs.map(x => rico(x, 'li')))]), nome),
    h('div', { class: 'pf-escreve' }, h('label', { for: 'pf-tx' }, L('Explique a manta com as suas palavras (opcional, só entra na folha):', 'Explain the blanket in your own words (optional, only goes on the page):')), txt, h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn mostarda', onclick: baixar }, L('Baixar a política', 'Download the policy')), h('button', { type: 'button', class: 'btn cru', onclick: () => print() }, L('Imprimir', 'Print'))))];
  }
  function parecer() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Manta entregue', 'Blanket delivered') }); F.pedirConfirmacao(false);
    const max = d => d.pontos || Math.max(...d.opcoes.map(o => o.pontos)), pts = (d, k) => (d.lab ? (escolhas[k].ok ? d.pontos : 0) : d.opcoes[escolhas[k]].pontos);
    const nota = D9.reduce((s, d, k) => s + pts(d, k), 0), essenciais = D9.every((d, k) => !d.essencial || pts(d, k) === max(d)), ok = nota >= P.minimo && essenciais;
    ev('resposta', { licao: 'projeto-final', acertou: ok, detalhe: `nota ${nota}` });
    if (ok) { const m = E.missao('projeto-final'); m.nota = Math.max(m.nota || 0, nota); E.concluirMissao('projeto-final'); E.registrarAtividade(); E.salvar(); som.fim(); }
    G.reagir(ok ? 'feliz' : 'preocupa');
    const novas = novasDesde(C, E.estado(), antes), D = DIM();
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${tx(com.nome)}`), h('h1', { tabindex: '-1' }, ok ? L('A manta está costurada!', 'The blanket is sewn!') : L('Quase: a manta volta para a agulha', 'Almost: the blanket goes back on the hook')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100 (mínimo ${P.minimo})`, `Score: ${nota} out of 100 (minimum ${P.minimo})`)),
      essenciais ? null : fala('sloth', h('p', {}, L('Um passo essencial não passou. Ele não se compensa com outros acertos: refaça os marcados abaixo.', 'An essential step didn\'t pass. It isn\'t offset by other right answers: redo the ones marked below.'))), avisoNovas(novas),
      h('ul', { class: 'rubrica' }, Object.keys(D).map(dim => { const ds = D9.map((d, k) => [d, k]).filter(([d]) => d.dimensao === dim); return h('li', {}, h('span', {}, D[dim]), h('b', {}, `${ds.reduce((s, [d, k]) => s + pts(d, k), 0)}/${ds.reduce((s, [d]) => s + max(d), 0)}`)); })),
      ok ? relatorio() : null,
      h('ol', { class: 'parecer' }, D9.map((d, k) => { const p = pts(d, k), m = max(d); return h('li', { class: p === m ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, h('b', {}, tx(d.tema), d.essencial ? h('small', {}, L(' (essencial)', ' (essential)')) : null), h('span', {}, `${p === m ? '✓ ' : '✕ '}${p}/${m}`)), rico(d.lab ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque)); })));
    dizer(ok ? L('A família aprovou. Que tal escrever a sua decisão na oficina livre?', 'The family approves. How about writing your own decision in the open workshop?') : L('Leia o parecer de cada passo e tente de novo. Vale a melhor nota.', 'Read the verdict on each step and try again. Your best score counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn cru', onclick: () => { escolhas.length = 0; abertura(); } }, L('Refazer', 'Redo')), ok ? h('a', { class: 'btn telha', href: '#/certificado' }, t('certificado')) : null);
    foco(); anunciar(F.corpo.querySelector('h1').textContent);
  }
  abertura();
}

function fechado(C, raiz) {
  const P = C.projeto, falta = C.ordem.length - totalFeitas(C), prox = proximaMissao(C);
  limpar(raiz).append(h('div', { class: 'pagina' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('section', { class: 'papel' }, h('div', { class: 'cena-topo' }, mundo(12, 'aberto')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
    h('p', { class: 'lead' }, L(`Abre quando as ${C.ordem.length} missões estiverem prontas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.`, `Opens when all ${C.ordem.length} missions are done. ${falta} to go.`)), fala('sloth', rico(P.cenario)),
    h('ol', { class: 'pf-passos' }, P.familias[0].decisoes.map(d => h('li', {}, tx(d.tema), marca(d)))),
    prox ? h('p', { class: 'acoes' }, h('a', { class: 'btn telha', href: `#/missao/${prox}` }, L('Ir para a próxima missão', 'Go to the next mission'))) : null), rodape()));
  raiz.querySelector('h1').focus();
}
