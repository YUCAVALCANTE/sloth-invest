// Eel.grid: projeto final, "A vila acesa". Escolhe-se uma comunidade e o plano é provado em três dias (comum, nublado e com a linha caída).
// Nove passos sem dica: bancadas e contas (algumas essenciais) e decisões. No fim, o parecer por dimensão da rubrica e um relatório curto,
// com as premissas e as palavras de quem fez, para baixar ou imprimir. Aprovado, entra em missoes['projeto-final'] = { concluida, nota }.
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar, rodape, mundo } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { num, kh, reais } from './bancada.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const DIM = () => ({ calculos: L('Cálculos e premissas', 'Sums and assumptions'), seguranca: L('Segurança e essencial', 'Safety and essentials'), dias: L('Três dias de teste', 'Three test days'), explicacao: L('Explicação', 'Explanation') });
const prova = d => (d.lab?.tipo === 'lab' ? 'bancada' : d.lab ? 'conta' : null);
const marca = d => (prova(d) ? h('small', {}, prova(d) === 'bancada' ? L('bancada', 'bench') : L('conta', 'sum')) : null);

export function telaProjeto(C, raiz) {
  const P = C.projeto, N = P.passos;
  if (totalFeitas(C) < C.ordem.length) { fechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const G = guia(limpar, rico), dizer = G.dizer; F.lado.append(G.el);
  const escolhas = [], antes = idsGanhas(C, E.estado()); let i = -1, com = P.comunidades[0], D9 = com.decisoes;
  const foco = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  function abertura() {
    F.progresso(0, { atual: 0, total: N });
    const ops = h('fieldset', { class: 'comunidades' }, h('legend', {}, L('Escolha a comunidade do seu plano', 'Choose the community for your plan')), P.comunidades.map((c, k) => { const r = h('input', { type: 'radio', name: 'com', id: `com-${k}`, class: 'visualmente-oculto', onchange: () => { com = c; D9 = c.decisoes; } }); r.checked = c === com; return h('label', { for: `com-${k}`, class: 'comu' }, r, h('span', {}, h('img', { src: `img/com-${c.id}.webp`, alt: '', width: 340, height: 204 }), h('b', {}, tx(c.nome)), h('small', {}, tx(c.desc)))); }));
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)), fala('jacana', rico(P.cenario)), ops,
      h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), rico(P.como), h('ol', { class: 'pf-passos' }, D9.map(d => h('li', {}, tx(d.tema), marca(d))))));
    dizer(L('Agora quem mede é você. Eu fico olhando.', 'Now you do the measuring. I\'ll watch.')); G.reagir('feliz');
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn laranja', onclick: () => { i = 0; passo(); } }, L('Começar o projeto', 'Start the project'))); foco();
  }
  function passo() {
    F.progresso(i / N, { atual: i + 1, total: N }); F.pedirConfirmacao(true); G.reagir(null);
    const d = D9[i], x = montarExercicio(d.lab || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes });
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${tx(com.nome)} · ${tx(d.tema)}`), rico(d.enunciado, 'h1', { tabindex: '-1' }), (d.contexto || d.lab?.contexto || []).map(contexto), x.el, aviso);
    dizer(prova(d) === 'bancada' ? L('Quando as metas estiverem marcadas, registre.', 'When the goals are ticked, record it.') : prova(d) ? L('Confira a unidade antes de registrar.', 'Check the unit before recording.') : L('Pense em quem vai morar com essa decisão.', 'Think of the people who will live with this decision.'));
    limpar(F.botoes).append(x.recomecar || null, h('button', { type: 'button', class: 'btn laranja', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { aviso.hidden = false; aviso.textContent = r.vazio; return; }
      escolhas[i] = d.lab ? { ok: !!r.ok, v: x.valores?.(), o: x.saida?.() } : [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(y => y.checked);
      i++; i < N ? passo() : parecer();
    } }, L('Registrar', 'Record'))); foco();
  }
  function relatorio() {
    const k = D9.findIndex(d => d.lab?.modelo === 'plano'), { v, o } = escolhas[k], c = D9[k].lab.cenario;
    const dias = o.dias.map(d => [tx(d.nome), kh(d.r.kCarga), kh(d.r.kSol), kh(d.r.kImporta), d.r.kFaltaEss > .005 ? kh(d.r.kFaltaEss, 2) : L('nada', 'none')]);
    const prem = [L(`Placas: ${num(v.kwp)} kWp. Bateria: ${num(v.bat)} kWh, ${num(c.pot)} kW.`, `Panels: ${num(v.kwp)} kWp. Battery: ${num(v.bat)} kWh, ${num(c.pot)} kW.`), L(`Reserva guardada para falha: ${num(v.reserva)}%.`, `Reserve kept for outages: ${num(v.reserva)}%.`), v.cortar ? L('Na queda da linha, só o essencial fica ligado.', 'When the line is down, only essentials stay on.') : L('Na queda da linha, nada é desligado.', 'When the line is down, nothing is turned off.'),
      L(`Sol pleno: ${num(c.hsp, 1)} h por dia; dia nublado: 20% disso. Perdas do sistema: ${num((1 - c.pr) * 100)}%.`, `Full sun: ${num(c.hsp, 1)} h a day; cloudy day: 20% of that. System losses: ${num((1 - c.pr) * 100)}%.`), L(`Custo didático: ${reais(o.custo)}. Não é orçamento.`, `Didactic cost: ${reais(o.custo)}. Not a quote.`), L('Simulação de estudo: a instalação exige projeto e execução de profissional habilitado.', 'Study simulation: a real installation needs design and work by a qualified professional.')];
    const rejeitada = D9.map((d, j) => [d, j]).filter(([d]) => d.dimensao === 'explicacao').map(([d, j]) => tx(d.opcoes[escolhas[j]].texto));
    const cab = [L('Dia', 'Day'), L('Consumo', 'Use'), L('Sol', 'Sun'), L('Da rede', 'From grid'), L('Faltou no essencial', 'Missing on essentials')], txt = h('textarea', { id: 'pf-tx', rows: '4', maxlength: '900' });
    const nome = h('p', { class: 'ft-fala' }); txt.addEventListener('input', () => { nome.textContent = txt.value; });
    const baixar = () => { const l = [`# ${tx(P.titulo)}: ${tx(com.nome)}`, '', `| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...dias.map(d => `| ${d.join(' | ')} |`), '', `## ${L('Premissas', 'Assumptions')}`, ...prem.map(x => `- ${x}`), '', `## ${L('Para os moradores', 'For the residents')}`, ...rejeitada.map(x => `- ${x.replace(/\*/g, '')}`), '', txt.value.trim()];
      const u = URL.createObjectURL(new Blob([l.join('\n')], { type: 'text/markdown;charset=utf-8' })), a = h('a', { href: u, download: L('plano-de-energia.md', 'energy-plan.md') }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
    return [h('section', { class: 'folha-plano' }, h('p', { class: 'ft-tit' }, `${tx(P.titulo)}: ${tx(com.nome)}`), h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Os três dias', 'The three days') }, h('table', { class: 'tab-papel' }, h('thead', {}, h('tr', {}, cab.map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, dias.map(d => h('tr', {}, d.map((x, j) => h(j ? 'td' : 'th', j ? {} : { scope: 'row' }, x))))))),
      h('h2', {}, L('Premissas', 'Assumptions')), h('ul', {}, prem.map(x => h('li', {}, x))), h('h2', {}, L('Para os moradores', 'For the residents')), rejeitada.map(x => rico(x)), nome),
    h('div', { class: 'pf-escreve' }, h('label', { for: 'pf-tx' }, L('Explique o plano com as suas palavras (opcional, só entra no relatório):', 'Explain the plan in your own words (optional, only goes into the report):')), txt, h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn amarelo', onclick: baixar }, L('Baixar relatório', 'Download report')), h('button', { type: 'button', class: 'btn branco', onclick: () => print() }, L('Imprimir', 'Print'))))];
  }
  function parecer() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Plano entregue', 'Plan delivered') }); F.pedirConfirmacao(false);
    const max = d => d.pontos || Math.max(...d.opcoes.map(o => o.pontos)), pts = (d, k) => (d.lab ? (escolhas[k].ok ? d.pontos : 0) : d.opcoes[escolhas[k]].pontos);
    const nota = D9.reduce((s, d, k) => s + pts(d, k), 0), essenciais = D9.every((d, k) => !d.essencial || pts(d, k) === max(d)), ok = nota >= P.minimo && essenciais;
    ev('resposta', { licao: 'projeto-final', acertou: ok, detalhe: `nota ${nota}` });
    if (ok) { const m = E.missao('projeto-final'); m.nota = Math.max(m.nota || 0, nota); E.concluirMissao('projeto-final'); E.registrarAtividade(); E.salvar(); som.fim(); }
    G.reagir(ok ? 'feliz' : 'preocupa');
    const novas = novasDesde(C, E.estado(), antes), D = DIM();
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${tx(com.nome)}`), h('h1', { tabindex: '-1' }, ok ? L('A vila está acesa!', 'The village is lit up!') : L('Quase: o plano volta para a oficina', 'Almost: the plan goes back to the workshop')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100 (mínimo ${P.minimo})`, `Score: ${nota} out of 100 (minimum ${P.minimo})`)),
      essenciais ? null : fala('jacana', h('p', {}, L('Um passo essencial não passou. Segurança e serviço essencial não se compensam com outros acertos: refaça os marcados abaixo.', 'An essential step didn\'t pass. Safety and essential services aren\'t offset by other right answers: redo the ones marked below.'))), avisoNovas(novas),
      h('ul', { class: 'rubrica' }, Object.keys(D).map(dim => { const ds = D9.map((d, k) => [d, k]).filter(([d]) => d.dimensao === dim); return h('li', {}, h('span', {}, D[dim]), h('b', {}, `${ds.reduce((s, [d, k]) => s + pts(d, k), 0)}/${ds.reduce((s, [d]) => s + max(d), 0)}`)); })),
      ok ? relatorio() : null,
      h('ol', { class: 'parecer' }, D9.map((d, k) => { const p = pts(d, k), m = max(d); return h('li', { class: p === m ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, h('b', {}, tx(d.tema), d.essencial ? h('small', {}, L(' (essencial)', ' (essential)')) : null), h('span', {}, `${p === m ? '✓ ' : '✕ '}${p}/${m}`)), rico(d.lab ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque)); })));
    dizer(ok ? L('Dona Ciça, Tuim e a Mestra aprovaram. Que tal montar a sua vila na oficina livre?', 'Dona Ciça, Tuim and the Mestra approve. How about building your own village in the open workshop?') : L('Leia o parecer de cada passo e tente de novo. Vale a melhor nota.', 'Read the verdict on each step and try again. Your best score counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn branco', onclick: () => { escolhas.length = 0; abertura(); } }, L('Refazer', 'Redo')), ok ? h('a', { class: 'btn laranja', href: '#/certificado' }, t('certificado')) : null);
    foco(); anunciar(F.corpo.querySelector('h1').textContent);
  }
  abertura();
}

function fechado(C, raiz) {
  const P = C.projeto, falta = C.ordem.length - totalFeitas(C), prox = proximaMissao(C);
  limpar(raiz).append(h('div', { class: 'pagina' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('section', { class: 'papel' }, h('div', { class: 'cena-topo' }, mundo(12, 'aberto')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
    h('p', { class: 'lead' }, L(`Abre quando as ${C.ordem.length} missões estiverem prontas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.`, `Opens when all ${C.ordem.length} missions are done. ${falta} to go.`)), fala('jacana', rico(P.cenario)),
    h('ol', { class: 'pf-passos' }, P.comunidades[0].decisoes.map(d => h('li', {}, tx(d.tema), marca(d)))),
    prox ? h('p', { class: 'acoes' }, h('a', { class: 'btn laranja', href: `#/missao/${prox}` }, L('Ir para a próxima missão', 'Go to the next mission'))) : null), rodape()));
  raiz.querySelector('h1').focus();
}
