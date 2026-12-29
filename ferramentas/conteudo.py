"""Sloth.invest: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json."""

def L(pt, en):
    return {"pt": pt, "en": en}
def br(x, c=0): return f"{x:,.{c}f}".replace(",", "_").replace(".", ",").replace("_", ".")
def us(x, c=0): return f"{x:,.{c}f}"
def rs(x, c=0): return L(f"R$ {br(x, c)}", f"R$ {us(x, c)}")

# ---------- contextos ----------
def recibos(*itens):
    return {"tipo": "recibos", "itens": [{"rot": r, "val": v} for r, v in itens]}
def tabela(colunas, linhas, legenda=None):
    return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None):
    return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}
def ficha(titulo, *linhas):
    return {"tipo": "ficha", "titulo": titulo, "linhas": [list(x) for x in linhas]}
def fluxo(colunas, legenda=None):
    """colunas = [[nó, nó], [nó], ...]; nó = L(...) ou (L(...), True) para destacar"""
    cols = [[{"t": n[0], "destaque": True} if isinstance(n, tuple) else {"t": n} for n in c] for c in colunas]
    return {"tipo": "fluxo", "colunas": cols, **({"legenda": legenda} if legenda else {})}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas.
    Sem isso, quem escreve tende a pôr a certa sempre no começo."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

def meta(t, c, erro=None):
    """Uma meta da bancada: c = [saída do modelo, operador, valor] (js/jogo/contas.js); erro = o que dizer quando falta."""
    d = {"t": t, "c": list(c)}
    if erro: d["erro"] = erro
    return d

MODELOS = {"crescer", "futuros", "comparar", "marcacao", "empresa", "cesta", "cambio", "tesoura", "tempestade", "politica"}
def din(id, rot, ini, passo=0.1, **k): return {"id": id, "rot": rot, "tipo": "dinheiro", "ini": ini, "passo": passo, **k}
def qtd(id, rot, ini, passo=1, un=None, **k): return {"id": id, "rot": rot, "tipo": "num", "ini": ini, "passo": passo, **({"un": un} if un else {}), **k}
def opc(id, rot, ini, ops, **k): return {"id": id, "rot": rot, "tipo": "opc", "ini": ini, "ops": [list(o) for o in ops], **k}
def pc(id, rot, ini, passo=10, **k): return qtd(id, rot, ini, passo, "%", **{"max": 100, **k})
def duv(id, rot, texto): return {"id": id, "rot": rot, "tipo": "duvida", "ini": False, "texto": texto}  # item da letra pequena que precisa ser lido
def liga(id, rot, ini=False): return {"id": id, "rot": rot, "tipo": "liga", "ini": ini}

def lab(enunciado, modelo, cenario, metas, solucao, explica, pistas, apoio=None):
    """A bancada: um modelo de contas.js com campos para mexer. solucao = {campo: valor} que cumpre as metas (o CI confere)."""
    assert modelo in MODELOS, modelo
    ids = {c["id"] for c in cenario["campos"]}
    assert set(solucao) <= ids, (enunciado, set(solucao) - ids)
    return _base("lab", enunciado, explica, pistas, None, apoio=apoio, modelo=modelo, cenario=cenario, metas=metas, solucao=solucao)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia,
                 rotulo=rotulo, dicaErro=dica_erro)

def termo(t, d):
    return {"t": t, "d": d}

def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, resumo=None, desafio=False, aparte=None):
    assert quem in ("sloth", "ze", "anta")
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if resumo: d["resumo"] = resumo
    if desafio: d["desafio"] = True
    if aparte:  # uma fala curta de outro personagem na abertura (quem é dono do caso e ainda não apareceu)
        assert aparte[0] in ("sloth", "ze", "anta") and aparte[0] != quem, id
        d["aparte"] = {"quem": aparte[0], "texto": aparte[1]}
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Fio", "Yarn")},
    {"nome": L("Ponto", "Stitch")},
    {"nome": L("Trama", "Weave")},
    {"nome": L("Manta", "Blanket")},
]
MUNDOS = [
    (1, "Yarn", "novelo", L("Objetivo, prazo, reserva e dívida", "Goal, timeframe, reserve and debt")),
    (2, "Loop", "laco", L("Juros compostos, inflação e tempo", "Compound interest, inflation and time")),
    (3, "Tension", "tensao", L("Os riscos, inclusive o de ficar parado", "The risks, including standing still")),
    (4, "Chain", "corrente", L("Renda fixa: Tesouro, bancos e empresas", "Fixed income: Treasury, banks and companies")),
    (5, "Branch", "galho", L("Ações: a empresa e o preço dela", "Shares: the company and its price")),
    (6, "Basket", "cesto", L("Fundos: o que há dentro", "Funds: what is inside")),
    (7, "Far Woods", "mata", L("Exterior, câmbio e previdência", "Abroad, currency and pensions")),
    (8, "Pattern", "padrao", L("Diversificar de verdade", "Real diversification")),
    (9, "Scissors", "tesoura", L("Taxas, impostos e quem vende", "Fees, taxes and who is selling")),
    (10, "Storm", "tempestade", L("Quedas, euforia e a própria cabeça", "Falls, euphoria and your own mind")),
    (11, "Label", "etiqueta", L("Conferir a oferta e quem oferece", "Checking the offer and who makes it")),
    (12, "Blanket", "manta", L("A política de investimento", "The investment policy")),
]
# ---------- nomes dos tipos de investimento usados nas bancadas ----------
TN = {"caixa": L("Fio de resgate diário", "Daily-access yarn"), "pre": L("Título prefixado", "Fixed-rate bond"), "ipca": L("Título de inflação", "Inflation-linked bond"),
      "imob": L("Fundo imobiliário amplo", "Broad property fund"), "ext": L("Índice do exterior", "Foreign index"), "acoes": L("Índice de ações", "Share index")}
def ps(**k): return [pc("p_" + i, TN[i], v) for i, v in k.items()]
SOMA = meta(L("A manta soma **100%**", "The blanket adds up to **100%**"), ["soma", "=", 100], L("As partes da manta precisam somar 100%.", "The parts of the blanket must add up to 100%."))

T_FIO = termo(L("Fio de resgate diário", "Daily-access yarn"), L("Investimento pós-fixado que sai no mesmo dia ou no dia seguinte e quase não oscila: Tesouro Selic, CDB com resgate diário, fundo DI simples. São tipos, não indicações.", "A floating-rate investment you can withdraw the same or next day and that hardly swings: Tesouro Selic, a daily-access CDB, a simple DI fund. These are types, not recommendations."))
