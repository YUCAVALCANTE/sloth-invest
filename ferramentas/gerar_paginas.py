"""Gera as páginas do Sloth.invest a partir do conteúdo: index.html (a casca do jogo), ementa/, aulas/ e 404.html.
As páginas estáticas trazem português e inglês (data-l); js/pagina.js mostra o idioma escolhido. Sem JavaScript, fica o português.
Uso: python3 ferramentas/gerar_paginas.py [--conferir]"""
import html, json, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
S = json.loads((RAIZ / "conteudo/site.json").read_text(encoding="utf-8"))["mundos"]
V = 1  # versão do CSS: suba ao mudar css/
URL = "https://yucavalcante.com/sloth-invest/"
HORAS = 16
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")
e = lambda s: html.escape(str(s), quote=False)
def neg(s): return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", re.sub(r"(\d) (?=(?:h|min|mil|milhões|reais|%)(?!\w))", "\\1\u00a0", e(s))).replace("R$ ", "R$\u00a0")
def rico(s):
    sai, lista = [], []
    for l in s.split("\n") + [""]:
        if l.startswith("- "): lista.append(f"<li>{neg(l[2:])}</li>"); continue
        if lista: sai.append("<ul>" + "".join(lista) + "</ul>"); lista = []
        if l.strip(): sai.append(f"<p>{neg(l)}</p>")
    return "".join(sai)
def duas(tag, pt, en, cls="", f=neg):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c} data-l="pt">{f(pt)}</{tag}><{tag}{c} data-l="en" lang="en" hidden>{f(en)}</{tag}>'
def d(tag, o, cls="", f=neg):
    if isinstance(o, str): return f"<{tag}>{f(o)}</{tag}>"
    return duas(tag, o["pt"], o["en"], cls, f)
vai = lambda pt, en: f'<span data-l="pt">{neg(pt)}</span><span data-l="en" lang="en" hidden>{neg(en)}</span>'
QUEM = {"sloth": ("Sloth", "Sloth"), "ze": ("Zé Sagui", "Zé Sagui"), "anta": ("Dona Anta", "Dona Anta")}
ATO = [(a["nome"]["pt"], a["nome"]["en"], f[0], f[1]) for a, f in zip(C["atos"], [("Ter objetivo, entender os juros e conhecer os riscos.", "Set a goal, understand interest and know the risks."), ("Ler renda fixa, ações, fundos e o exterior por dentro.", "Read fixed income, shares, funds and foreign markets from the inside."), ("Combinar, cortar taxas e aguentar a queda.", "Combine, cut fees and hold on through a fall."), ("Conferir quem vende e escrever a própria regra.", "Check who is selling and write your own rule.")])]
img = lambda r, nome, w, h, cls="", extra=' loading="lazy"': f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="{r}img/{nome}" alt="" width="{w}" height="{h}"{extra}>'
PROV = {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}

def cabeca(r, cam, titulo, desc, ld, tipo="website", jogo=False):
    assert len(titulo) <= 60 and len(desc) <= 155, (titulo, len(titulo), len(desc))
    u = URL + cam
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{e(titulo)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#2b4424">
<link rel="canonical" href="{u}">
<link rel="icon" href="{r}img/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="{r}img/apple-touch-icon.png">
<link rel="manifest" href="{r}manifest.webmanifest">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="preload" href="{r}fontes/mali-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/base.css?v={V}">
<link rel="stylesheet" href="{r}css/{"jogo" if jogo else "paginas"}.css?v={V}">
{"".join(f'<link rel="preload" href="img/{i}.webp" as="image">' for i in ("btn-telha", "logo")) if jogo else ""}{f'<link rel="modulepreload" href="{r}js/jogo/app.js">' if jogo else f'<script src="{r}js/pagina.js" type="module"></script>'}
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
'''
def topo(r):
    return f'''<body>
<a class="pular" href="#conteudo">{vai("Pular para o conteúdo", "Skip to content")}</a>
<header class="topo"><div class="topo-in">
  <a class="voltar-cf" href="/code-fauna/" aria-label="Code Fauna"><span aria-hidden="true">‹</span><span class="vt">Code Fauna</span></a>
  <a class="marca" href="{r}">Sloth.invest</a>
  <div class="lang" role="group" aria-label="Idioma / Language"><button type="button" data-lang="pt" aria-pressed="true" aria-label="PT, português">PT</button><button type="button" data-lang="en" aria-pressed="false" aria-label="EN, English">EN</button></div>
</div></header>
<main id="conteudo" tabindex="-1">
'''
def pe(r):
    return f'''</main>
<footer class="rodape">
  <p>{vai("Sloth.invest faz parte da Code Fauna: jogos educacionais gratuitos e de código aberto, por Yury Cavalcante.", "Sloth.invest is part of Code Fauna: free, open source educational games by Yury Cavalcante.")}</p>
  <p class="links"><a href="{r}">{vai("Jogar", "Play")}</a><a href="{r}ementa/">{vai("Ementa", "Syllabus")}</a><a href="{r}aulas/">{vai("Aulas para ler", "Lessons to read")}</a><a href="/code-fauna/">{vai("Todos os jogos", "All games")}</a><a href="https://github.com/YUCAVALCANTE/sloth-invest">GitHub</a><a href="/code-fauna/privacidade/">{vai("Privacidade", "Privacy")}</a><a href="/code-fauna/termos/">{vai("Termos", "Terms")}</a></p>
</footer>
</body>
</html>
'''
def curso(u):
    return {"@context": "https://schema.org", "@type": "Course", "name": "Sloth.invest · Curso de investimentos para iniciantes grátis", "url": u, "image": URL + "img/og.jpg",
      "description": "Investimentos do zero, jogando: objetivos e reserva, juros compostos, inflação, risco, Tesouro Direto, CDB, ações, fundos, ETF, exterior, diversificação, taxas, impostos, quedas e uma política de investimento de uma página. Não recomenda produtos.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
      "teaches": ["objetivos e reserva de emergência", "juros compostos e inflação", "Tesouro Direto, CDB, LCI e debênture", "marcação a mercado", "ações, dividendos e P/L", "fundos, ETF e fundos imobiliários", "diversificação", "taxas e imposto de renda", "golpes de investimento"],
      "provider": PROV, "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"},
      "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {S[m['numero'] - 1]['nome_pt']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}

saida = {}
# ---------- o jogo
lista = "\n".join(f'      <li><a href="aulas/{m["numero"]:02d}/">{e(S[m["numero"] - 1]["nome_pt"])}: {e(m["tema"]["pt"])}</a> ' + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
saida["index.html"] = cabeca("", "", "Curso de investimentos grátis, do zero · Sloth.invest", "Aprenda a investir jogando: Tesouro Direto, CDB, ações, fundos, ETF, risco, taxas e golpes. 12 mundos com a Sloth, uma preguiça de crochê. Grátis.", curso(URL), jogo=True) + f'''<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Sloth.invest: curso de investimentos para iniciantes, grátis e jogando</h1>
    <p>Investir pode ser calmo. Com a Sloth, uma preguiça-de-coleira que faz crochê, você aprende a ter objetivo, comparar ofertas pela mesma régua, conhecer os riscos, fugir das taxas e aguentar firme nas quedas. São {len(C["mundos"])} mundos, {len(C["ordem"])} missões, um projeto final e certificado gratuito, em português e inglês, sem instalar nada. O jogo ensina a decidir; não recomenda investimentos.</p>
    <p>Desenrolando o novelo…</p>
    <ol>
{lista}
    </ol>
    <p><a href="ementa/">Ver a ementa completa</a></p>
  </div>
</main>
<noscript><p class="carregando">O jogo precisa de JavaScript. As <a href="aulas/">aulas para ler</a> funcionam sem ele.</p></noscript>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''
# ---------- a ementa: a manta desenrolada; um fio desce pela página e passa por cada quadrado
def peca(m):
    n = m["numero"]; w = S[n - 1]
    itens = "".join(f"<li>{d('span', C['missoes'][i]['titulo'])}</li>" for i in m["missoes"])
    return f'''<li class="em-peca" id="mundo-{n}">
  {img("../", f"mundo-{n:02d}.webp", 420, 420, "em-quadro")}
  <div class="em-tx papel"><h3><span class="em-n">{n:02d}</span> {vai(w["nome_pt"], w["nome"])}</h3>
    {duas("p", m["tema"]["pt"], m["tema"]["en"], "em-tema")}
    {d("p", m["sabe"], "em-sabe")}
    <ul class="em-missoes">{itens}</ul>
    <a class="em-aula" href="../aulas/{n:02d}/">{vai(f"Ler a aula de {w['nome_pt']}", f"Read the {w['nome']} lesson")}</a>
  </div></li>'''
partes = ""
for a in (1, 2, 3, 4):
    ms = [m for m in C["mundos"] if m["ato"] == a]
    partes += f'<section class="em-ato" aria-labelledby="ato-{a}"><div class="em-ato-tit"><h2 id="ato-{a}"><span>{vai(f"Parte {a}", f"Part {a}")}</span> {vai(ATO[a-1][0], ATO[a-1][1])}</h2>{duas("p", ATO[a-1][2], ATO[a-1][3], "em-frase")}</div><ol class="em-pecas" start="{ms[0]["numero"]}">{"".join(peca(m) for m in ms)}</ol></section>'
gente = [("sloth", 840, 924, "Sloth, a preguiça-de-coleira", "Sloth, the maned sloth", "Faz crochê e investe do mesmo jeito: ponto por ponto. Nunca tem pressa, sempre tem pergunta.", "Crochets and invests the same way: stitch by stitch. Never in a hurry, always has a question."),
 ("ze", 572, 702, "Zé Sagui", "Zé Sagui, the marmoset", "Chega correndo com a oferta do dia. Quer tudo para ontem e aprende a parar e ler.", "Comes running with the offer of the day. Wants it all yesterday, and learns to stop and read."),
 ("anta", 650, 715, "Dona Anta", "Dona Anta, the tapir", "Tem medo de perder e guarda tudo parado. Descobre que ficar parada também custa.", "Afraid of losing, she keeps everything still. She finds out that standing still has a cost too.")]
cast = "".join(f'<li>{img("../", f"{g[0]}.webp", g[1], g[2])}<div><h3>{vai(g[3], g[4])}</h3>{duas("p", g[5], g[6])}</div></li>' for g in gente)
perg = [("Preciso ter dinheiro para começar?", "Do I need money to start?", "Não. O jogo é um lugar para treinar antes. E ele mostra quando ainda **não** é hora de investir: com dívida cara ou sem reserva.", "No. The game is a place to practise first. And it shows when it's **not** time to invest yet: with expensive debt or no reserve."),
 ("O jogo diz onde investir?", "Does the game say where to invest?", "Não. Bancos, empresas e fundos são inventados. Você aprende a comparar, a perguntar e a escrever a sua regra. Para uma recomendação, procure um profissional registrado na CVM.", "No. Banks, companies and funds are made up. You learn to compare, to ask and to write your own rule. For a recommendation, look for a professional registered with the CVM."),
 ("Preciso saber matemática?", "Do I need maths?", "Somar, multiplicar e porcentagem bastam. A bancada faz as contas longas com você e mostra o passo a passo.", "Adding, multiplying and percentages are enough. The bench does the long sums with you and shows the steps."),
 ("As regras de imposto estão atualizadas?", "Are the tax rules up to date?", "Estão com data e fonte: conferimos em 29/12/2026, incluindo os 5% de imposto sobre LCI e LCA a partir de 2027. Regra muda, então o jogo mostra onde confirmar.", "They carry a date and source: we checked on 29 December 2026, including the 5% tax on LCI and LCA from 2027. Rules change, so the game shows where to confirm."),
 ("Posso usar com as minhas contas?", "Can I use it with my own figures?", "Pode. Na Oficina livre você compara as suas ofertas, simula a sua manta e anota as suas decisões. O que você escreve fica só no seu aparelho.", "Yes. In the Open workshop you compare your own offers, simulate your blanket and note your decisions. What you type stays only on your device."),
 ("Tem certificado?", "Is there a certificate?", f"Tem, gratuito, de {HORAS} horas, depois das {len(C['ordem'])} missões e do projeto final. Com a conta opcional, ele ganha um código de verificação.", f"Yes, a free {HORAS}-hour one, after the {len(C['ordem'])} missions and the final project. With the optional account it gets a verification code.")]
saida["ementa/index.html"] = cabeca("../", "ementa/", "Ementa do curso de investimentos grátis · Sloth.invest", "Os 12 mundos do Sloth.invest: reserva, juros compostos, Tesouro Direto, CDB, LCI, ações, fundos, ETF, diversificação, taxas, quedas e golpes.", curso(URL + "ementa/")) + topo("../") + f'''<section class="capa"><div class="capa-mata" aria-hidden="true">{img("../", "sloth.webp", 840, 924, "capa-sloth", "")}</div>
  <div class="capa-tx papel">
    <h1>{img("../", "logo.webp", 1260, 266, "capa-logo", "")}<span class="visualmente-oculto">Sloth.invest: </span><span class="capa-h1">{vai("Curso de investimentos para iniciantes", "Investing course for beginners")}</span></h1>
    {duas("p", "Vá devagar. Compare. Aguente firme.", "Slow down. Compare. Hold on.", "slogan")}
    {duas("p", "Uma manta fica pronta ponto por ponto. Com a Sloth, você vai do primeiro objetivo até uma política de investimento de uma página, sem pressa e sem dica quente.", "A blanket gets done stitch by stitch. With Sloth, you go from your first goal to a one-page investment policy, with no rush and no hot tips.")}
    <p class="acoes"><a class="btn telha grande" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn cru" href="#manta">{vai("Ver os 12 mundos", "See the 12 worlds")}</a></p>
    <ul class="fatos"><li><b>{len(C["ordem"])}</b> {vai("missões", "missions")}</li><li><b>{HORAS} h</b> {vai("de curso", "of course")}</li><li><b>PT · EN</b> {vai("dois idiomas", "two languages")}</li><li><b>R$ 0</b> {vai("com certificado", "with certificate")}</li></ul>
  </div>
</section>
<section class="prova" aria-labelledby="prova-t"><div class="prova-in"><div class="prova-tx">
  <h2 id="prova-t">{vai("Mexa: quanto a tesoura corta?", "Try it: how much do the scissors cut?")}</h2>
  {duas("p", "Duas pessoas põem R$ 200 por mês, no mesmo investimento, durante 30 anos. Só a taxa cobrada por ano é diferente. Mude a taxa de uma delas.", "Two people put in R$ 200 a month, in the same investment, for 30 years. Only the yearly fee differs. Change one person's fee.")}
  <div data-prova><label for="prova-taxa">{vai("Taxa por ano: ", "Yearly fee: ")}<output for="prova-taxa">2%</output></label><input id="prova-taxa" type="range" min="0.2" max="4" step="0.2" value="2"></div>
  <p class="prova-frase" data-frase aria-live="polite"></p>
  {duas("p", "Conta de exemplo: rendimento de 8% ao ano antes da taxa, sem imposto.", "Example sum: an 8% yearly return before the fee, no tax.", "small")}</div>
  <div class="prova-arte" data-fios></div>
  <noscript><p>{vai("Com 0,2% ao ano, cerca de R$ 286 mil; com 2%, cerca de R$ 201 mil.", "")}</p></noscript></div>
</section>
<div id="manta" class="em-manta">{partes}</div>
<section class="projeto-em papel"><div>
  <p class="kicker">{vai("Projeto final", "Final project")}</p><h2>{d("span", C["projeto"]["titulo"])}</h2>
  {duas("p", "Escolha uma de quatro famílias e escreva a política de investimento dela em dez passos sem dica: o que vem antes, a reserva, a mistura de cada objetivo, o limite de queda e o que fazer no dia do susto. A manta é testada em **200 futuros**. Com 75 pontos e nenhum erro essencial, o certificado é seu.", "Choose one of four families and write its investment policy in ten steps with no hints: what comes first, the reserve, the mix for each goal, the fall limit and what to do on a scary day. The blanket is tested in **200 futures**. With 75 points and no essential mistake, the certificate is yours.")}
  {duas("p", "**E o seu dinheiro?** Na Oficina livre você compara as suas ofertas, simula a sua manta e guarda um caderno de decisões.", "**What about your money?** In the Open workshop you compare your own offers, simulate your blanket and keep a decision notebook.")}</div>
  {img("../", "selo-projeto.webp", 240, 240)}
</section>
<section class="turma papel" aria-labelledby="turma-t"><h2 id="turma-t">{vai("Quem vive na mata de lã", "Who lives in the woollen forest")}</h2><ul>{cast}</ul></section>
<section class="perguntas papel"><h2>{vai("Perguntas", "Questions")}</h2>{"".join(f"<details><summary>{vai(q[0], q[1])}</summary>{duas('p', q[2], q[3])}</details>" for q in perg)}
  <p class="acoes"><a class="btn telha grande" href="../">{vai("Começar pelo mundo 1", "Start with world 1")}</a></p></section>
''' + pe("../")

# ---------- aulas para ler
AVISO = f'<p class="lembrete">{vai("**Regras conferidas em 29/12/2026.** Imposto, garantia e limite mudam. O jogo mostra as fontes em Regras e fontes. Isto é estudo, não recomendação de investimento.", "**Rules checked on 29 December 2026.** Taxes, guarantees and limits change. The game shows the sources under Rules and sources. This is study material, not investment advice.")}</p>'
def aula(m):
    n = m["numero"]; w = S[n - 1]; nome = w["nome_pt"]; corpo = ""
    for k, i in enumerate(m["missoes"], 1):
        x = C["missoes"][i]; q = x["quem"]
        et = next(t for t in x["etapas"] if t["tipo"] == "escolha" or t["tipo"] == "lab" or t["tipo"] == "numero")
        termos = "".join(f'<dt>{d("span", t["t"])}</dt><dd>{d("span", t["d"])}</dd>' for t in x["termos"])
        corpo += f'''<section class="papel aula-parte" id="{i}">
  <p class="kicker">{vai(f"Parte {k} de {len(m['missoes'])}", f"Part {k} of {len(m['missoes'])}")}</p><h2>{d("span", x["titulo"])}</h2>
  <div class="fala"><img class="fala-ret" src="../../img/retrato-{q}.webp" alt="" width="280" height="280" loading="lazy"><div class="fala-papel"><p class="fala-quem">{vai(*QUEM[q])}</p>{d("div", x["abertura"], "", rico)}</div></div>
  {d("div", x["ideia"], "aula-ideia", rico)}
  <details class="aula-conta"><summary>{vai("Tente antes de abrir: ", "Try before opening: ")}{d("span", et["enunciado"])}</summary>{d("div", et["explica"], "", rico)}</details>
  <div class="aula-termos"><h3>{vai("Palavras novas", "New words")}</h3><dl>{termos}</dl></div>
  <p class="aula-regra"><b>{vai("Para levar no bolso", "To keep in your pocket")}</b> {d("span", x["regra"])}</p>
  <p><a class="btn cru mini" href="../../#/missao/{i}">{vai("Fazer esta missão no jogo", "Do this mission in the game")}</a></p>
</section>'''
    ant = f'<a class="btn cru" href="../{n-1:02d}/">{vai("‹ " + S[n-2]["nome_pt"], "‹ " + S[n-2]["nome"])}</a>' if n > 1 else ""
    prox = f'<a class="btn telha" href="../{n+1:02d}/">{vai(S[n]["nome_pt"] + " ›", S[n]["nome"] + " ›")}</a>' if n < 12 else f'<a class="btn telha" href="../../">{vai("Ir para o jogo", "Go to the game")}</a>'
    u = f"aulas/{n:02d}/"
    ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": f"{nome}: {m['tema']['pt']}", "url": URL + u, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "learningResourceType": "Aula", "teaches": m["tema"]["pt"], "image": URL + "img/og.jpg",
          "isPartOf": {"@type": "Course", "name": "Sloth.invest · Curso de investimentos para iniciantes grátis", "url": URL, "description": "Curso gratuito de investimentos, do zero.", "provider": PROV}, "provider": PROV}
    tit = f"{nome}: {m['tema']['pt'].rstrip('.')} · Sloth.invest"
    if len(tit) > 60: tit = f"{nome} · Aula de investimentos · Sloth.invest"
    desc = f"Aula grátis de investimentos, {n} de 12. " + w["missao"]["pt"].replace("**", "")
    saida[u + "index.html"] = cabeca("../../", u, tit, desc[:155], ld, "article") + topo("../../") + f'''<div class="pagina larga">
  <a class="voltar" href="../">{vai("‹ Todas as aulas", "‹ All lessons")}</a>
  <header class="aula-capa papel"><div><p class="kicker">{vai(f"Aula {n} de 12", f"Lesson {n} of 12")}</p><h1>{vai(nome, w["nome"])}</h1>{duas("p", m["tema"]["pt"], m["tema"]["en"], "lead")}{d("p", w["missao"])}</div>{img("../../", f"mundo-{n:02d}.webp", 420, 420, "", "")}</header>
{AVISO if n in (4, 5, 6, 7, 9, 11) else ""}{corpo}
  <p class="acoes aula-nav">{ant}{prox}</p>
</div>''' + pe("../../")
for m in C["mundos"]: aula(m)
indice = "".join(f'<li><a href="{m["numero"]:02d}/">{img("../", f"mundo-{m['numero']:02d}.webp", 420, 420)}<span class="ind-papel"><b>{m["numero"]}. {vai(S[m["numero"]-1]["nome_pt"], S[m["numero"]-1]["nome"])}</b>{duas("small", m["tema"]["pt"], m["tema"]["en"])}</span></a></li>' for m in C["mundos"])
saida["aulas/index.html"] = cabeca("../", "aulas/", "Aulas grátis de investimentos para ler · Sloth.invest", "As 12 aulas do Sloth.invest em texto: reserva, juros, risco, Tesouro Direto, CDB, ações, fundos, ETF, diversificação, taxas, quedas e golpes.",
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Aulas do Sloth.invest", "itemListElement": [{"@type": "ListItem", "position": m["numero"], "name": S[m["numero"]-1]["nome_pt"], "url": f"{URL}aulas/{m['numero']:02d}/"} for m in C["mundos"]]}) + topo("../") + f'''<div class="pagina larga"><header class="papel"><h1>{vai("O caderno da Sloth", "Sloth's notebook")}</h1>{duas("p", "As mesmas lições do jogo, para ler com calma ou imprimir. As contas de verdade você faz na bancada.", "The same lessons as the game, to read at your own pace or print. The real sums happen at the bench.", "lead")}<p class="acoes"><a class="btn telha" href="../">{vai("Ir para o jogo", "Go to the game")}</a><a class="btn cru" href="../ementa/">{vai("Ver a ementa", "See the syllabus")}</a></p></header>
<ol class="indice">{indice}</ol></div>''' + pe("../")
# ---------- 404 (caminhos absolutos: ela aparece em qualquer endereço)
B = "/sloth-invest/"
saida["404.html"] = cabeca(B, "404.html", "Página não encontrada · Sloth.invest", "Esta página não existe.", {"@context": "https://schema.org", "@type": "WebPage", "name": "404"}).replace('<link rel="canonical" href="' + URL + '404.html">', '<meta name="robots" content="noindex">') + topo(B) + f'''<div class="pagina"><section class="papel perdida">{img(B, "sloth-preocupa.webp", 840, 924, "", "")}<div><p class="kicker">404</p><h1>{vai("Este fio não leva a lugar nenhum", "This yarn leads nowhere")}</h1>{duas("p", "O endereço pode ter um erro de digitação. A Sloth puxou o fio até o fim, devagar, e não havia nada na ponta.", "There may be a typo in the address. Sloth pulled the yarn all the way, slowly, and there was nothing at the end.")}<p class="acoes"><a class="btn telha" href="{B}">{vai("Voltar à manta", "Back to the blanket")}</a><a class="btn cru" href="{B}aulas/">{vai("Ver as aulas", "See the lessons")}</a></p></div></section></div>''' + pe(B)

errado = []
for cam, txt in saida.items():
    f = RAIZ / cam
    if "--conferir" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != txt: errado.append(cam)
    else:
        f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(errado))
print(f"{len(saida)} páginas " + ("em dia" if "--conferir" in sys.argv else "geradas"))
