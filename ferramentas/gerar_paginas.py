"""Gera as páginas do Eel.grid a partir do conteúdo: index.html (a casca do jogo), ementa/, aulas/ e 404.html.
As páginas estáticas trazem português e inglês (data-l); js/pagina.js mostra o idioma escolhido. Sem JavaScript, fica o português.
Uso: python3 ferramentas/gerar_paginas.py [--conferir]"""
import html, json, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
S = json.loads((RAIZ / "conteudo/site.json").read_text(encoding="utf-8"))["mundos"]
V = 2  # versão do CSS: suba ao mudar css/
URL = "https://yucavalcante.com/eel-grid/"
HORAS = 16
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")
e = lambda s: html.escape(str(s), quote=False)
def neg(s): return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", re.sub(r"(\d) (?=(?:k?Wh?p?|kVA|V|A|mA|Hz|m²|mm²|h|min|mil|reais|%)(?!\w))", "\\1\u00a0", e(s))).replace("R$ ", "R$\u00a0")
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
QUEM = {"eel": ("Eel", "Eel"), "cica": ("Dona Ciça", "Dona Ciça"), "tuim": ("Tuim", "Tuim"), "jacana": ("Mestra Jaçanã", "Mestra Jaçanã")}
ATO = [("Casa", "Home", "Medir, entender a conta e não se machucar.", "Measure, understand the bill and stay safe."), ("Sol", "Sun", "Gerar, trocar com a rede e guardar.", "Generate, trade with the grid and store."), ("Rede", "Grid", "Equilibrar a cada instante, no pico e na previsão.", "Balance at every instant, at the peak and in the forecast."), ("Vila", "Village", "Atravessar uma falha e defender um plano.", "Get through a failure and defend a plan.")]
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
<meta name="theme-color" content="#1c3033">
<link rel="canonical" href="{u}">
<link rel="icon" href="{r}img/favicon-32.png" type="image/png" sizes="32x32">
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
<link rel="preload" href="{r}fontes/jost-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/base.css?v={V}">
<link rel="stylesheet" href="{r}css/{"jogo" if jogo else "paginas"}.css?v={V}">
{"".join(f'<link rel="preload" href="img/{i}.webp" as="image">' for i in ("btn-laranja", "logo")) if jogo else ""}{f'<link rel="modulepreload" href="{r}js/jogo/app.js">' if jogo else f'<script src="{r}js/pagina.js" type="module"></script>'}
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
'''
def topo(r):
    return f'''<body>
<a class="pular" href="#conteudo">{vai("Pular para o conteúdo", "Skip to content")}</a>
<header class="topo"><div class="topo-in">
  <a class="voltar-cf" href="/code-fauna/" aria-label="Code Fauna"><span aria-hidden="true">‹</span><span class="vt">Code Fauna</span></a>
  <a class="marca" href="{r}">Eel.grid</a>
  <div class="lang" role="group" aria-label="Idioma / Language"><button type="button" data-lang="pt" aria-pressed="true" aria-label="PT, português">PT</button><button type="button" data-lang="en" aria-pressed="false" aria-label="EN, English">EN</button></div>
</div></header>
<main id="conteudo" tabindex="-1">
'''
def pe(r):
    return f'''</main>
<footer class="rodape">
  <p>{vai("Eel.grid faz parte da Code Fauna: jogos educacionais gratuitos e de código aberto, por Yury Cavalcante.", "Eel.grid is part of Code Fauna: free, open source educational games by Yury Cavalcante.")}</p>
  <p class="links"><a href="{r}">{vai("Jogar", "Play")}</a><a href="{r}ementa/">{vai("Ementa", "Syllabus")}</a><a href="{r}aulas/">{vai("Aulas para ler", "Lessons to read")}</a><a href="/code-fauna/">{vai("Todos os jogos", "All games")}</a><a href="https://github.com/YUCAVALCANTE/eel-grid">GitHub</a><a href="/code-fauna/privacidade/">{vai("Privacidade", "Privacy")}</a><a href="/code-fauna/termos/">{vai("Termos", "Terms")}</a></p>
</footer>
</body>
</html>
'''
def curso(u):
    return {"@context": "https://schema.org", "@type": "Course", "name": "Eel.grid · Curso de energia elétrica grátis", "url": u, "image": URL + "img/og.jpg",
      "description": "Energia elétrica do zero, jogando: potência e kWh, conta de luz, proteção contra choque, circuitos, energia solar, créditos e Fio B, baterias, frequência, pico, previsão, microrredes e um plano de energia completo.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
      "teaches": ["potência e energia", "conta de luz e bandeiras", "segurança elétrica", "energia solar", "Lei 14.300 e Fio B", "baterias", "curva de carga", "redes inteligentes e microrredes"],
      "provider": PROV, "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"},
      "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {S[m['numero'] - 1]['nome_pt']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}

saida = {}
# ---------- o jogo
lista = "\n".join(f'      <li><a href="aulas/{m["numero"]:02d}/">{e(S[m["numero"] - 1]["nome_pt"])}: {e(m["tema"]["pt"])}</a> ' + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
saida["index.html"] = cabeca("", "", "Curso de energia elétrica grátis, do zero · Eel.grid", "Entenda a conta de luz, a energia solar, as baterias e a rede elétrica jogando com o Eel, um poraquê. 12 mundos, em português e inglês. Grátis.", curso(URL), jogo=True) + f'''<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Eel.grid: curso de energia elétrica grátis, do zero e jogando</h1>
    <p>Em Igapó Claro a luz falha quando todo mundo chega em casa. Com o Eel, um poraquê, você mede, protege, gera, guarda e equilibra a energia da vila inteira: conta de luz, segurança, painel solar, bateria e rede. São {len(C["mundos"])} mundos, {len(C["ordem"])} missões, um projeto final e certificado gratuito, em português e inglês, sem instalar nada.</p>
    <p>Pendurando o móbile…</p>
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
# ---------- a ementa: uma parede com o grande móbile; cada mundo pende do fio, com o texto direto na parede
def peca(m):
    n = m["numero"]; w = S[n - 1]
    itens = "".join(f"<li>{d('span', C['missoes'][i]['titulo'])}</li>" for i in m["missoes"])
    return f'''<li class="em-peca" id="mundo-{n}">
  <div class="em-arte"><i class="em-luz luz-{(n - 1) % 4}"></i>{img("../", f"mundo-{n:02d}.webp", 370, 336)}</div>
  <div class="em-tx"><h3><span class="em-n">{n:02d}</span> {vai(w["nome_pt"], w["nome"])}</h3>
    {duas("p", m["tema"]["pt"], m["tema"]["en"], "em-tema")}
    {d("p", m["sabe"], "em-sabe")}
    <ul class="em-missoes">{itens}</ul>
    <a class="em-aula" href="../aulas/{n:02d}/">{vai(f"Ler a aula de {w['nome_pt']}", f"Read the {w['nome']} lesson")}</a>
  </div></li>'''
partes = ""
for a in (1, 2, 3, 4):
    ms = [m for m in C["mundos"] if m["ato"] == a]
    partes += f'<section class="em-ato" aria-labelledby="ato-{a}"><h2 id="ato-{a}"><span>{vai(f"Parte {a}", f"Part {a}")}</span> {vai(ATO[a-1][0], ATO[a-1][1])}</h2>{duas("p", ATO[a-1][2], ATO[a-1][3], "em-frase")}<ol class="em-pecas" start="{ms[0]["numero"]}">{"".join(peca(m) for m in ms)}</ol></section>'
gente = [("cica", 320, 480, "Dona Ciça, a ariranha", "Dona Ciça, the giant otter", "Cuida da casa e das contas. Desconfia de número sem explicação.", "Runs the home and the bills. Distrusts figures with no explanation."),
 ("tuim", 270, 310, "Tuim, o periquito", "Tuim, the parrotlet", "Instala, testa e tem pressa. Aprende errando, na simulação.", "Installs, tests and is always in a hurry. Learns by getting it wrong, in the simulation."),
 ("jacana", 390, 430, "Mestra Jaçanã", "Mestra Jaçanã, the jacana", "Olha a vila de cima e para tudo quando alguém corre perigo.", "Watches the village from above and stops everything when someone is in danger.")]
cast = "".join(f'<li>{img("../", f"{g[0]}.webp", g[1], g[2])}<div><h3>{vai(g[3], g[4])}</h3>{duas("p", g[5], g[6])}</div></li>' for g in gente)
perg = [("Preciso saber física ou matemática?", "Do I need physics or maths?", "Não. Somar, multiplicar e dividir bastam, e cada palavra nova é explicada na hora. A bancada faz as contas longas com você.", "No. Adding, multiplying and dividing are enough, and each new word is explained on the spot. The bench does the long sums with you."),
 ("Vou aprender a mexer na instalação de casa?", "Will I learn to work on my home's wiring?", "Não, e é de propósito. Você aprende a entender, medir pela etiqueta, conversar com o eletricista e reconhecer perigo. Abrir quadro, trocar fio ou disjuntor é trabalho de profissional habilitado.", "No, and that's on purpose. You learn to understand, read labels, talk to an electrician and recognise danger. Opening panels and changing wires or breakers is work for a qualified professional."),
 ("As regras de energia solar estão atualizadas?", "Are the solar rules up to date?", "Estão com data e fonte: conferimos em 29/12/2026 a Lei 14.300 e as mudanças de 2026. Regra muda, então o jogo mostra onde confirmar a de hoje.", "They carry a date and source: we checked Law 14,300 and the 2026 changes on 29 December 2026. Rules change, so the game shows where to confirm today's."),
 ("Posso usar com a minha casa?", "Can I use it with my own home?", "Pode. Na Oficina livre você põe os seus aparelhos e vê o que mais pesa. O que você escreve fica só no seu aparelho.", "Yes. In the Open workshop you enter your appliances and see what weighs most. What you type stays only on your device."),
 ("Tem certificado?", "Is there a certificate?", f"Tem, gratuito, de {HORAS} horas, depois das {len(C['ordem'])} missões e do projeto final. Com a conta opcional, ele ganha um código de verificação.", f"Yes, a free {HORAS}-hour one, after the {len(C['ordem'])} missions and the final project. With the optional account it gets a verification code.")]
saida["ementa/index.html"] = cabeca("../", "ementa/", "Ementa do curso de energia elétrica grátis · Eel.grid", "Os 12 mundos do Eel.grid: kWh, conta de luz, segurança, circuitos, energia solar, Fio B, baterias, pico, previsão e microrredes.", curso(URL + "ementa/")) + topo("../") + f'''<section class="capa">
  <div class="capa-tx">
    <h1>{img("../", "logo.webp", 900, 360, "capa-logo", "")}<span class="visualmente-oculto">Eel.grid: </span><span class="capa-h1">{vai("Curso de energia elétrica, do zero", "Electricity course, from scratch")}</span></h1>
    {duas("p", "Perceba. Guarde. Compartilhe.", "Sense it. Store it. Share it.", "slogan")}
    {duas("p", "Para onde vai cada quilowatt-hora? Em Igapó Claro, a luz falha quando todo mundo chega em casa. Com o Eel, um poraquê curioso, você vai do chuveiro da Dona Ciça até o plano de energia de uma vila inteira.", "Where does every kilowatt-hour go? In Igapó Claro the lights fail when everyone gets home. With Eel, a curious electric eel, you go from Dona Ciça's shower to the energy plan of a whole village.", "lead")}
    <p class="acoes"><a class="btn laranja grande" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn branco" href="#mobile">{vai("Ver os 12 mundos", "See the 12 worlds")}</a></p>
    <ul class="fatos"><li><b>{len(C["ordem"])}</b> {vai("missões", "missions")}</li><li><b>{HORAS} h</b> {vai("de curso", "of course")}</li><li><b>PT · EN</b> {vai("nos dois idiomas", "in both languages")}</li><li><b>R$ 0</b> {vai("com certificado", "certificate included")}</li></ul>
  </div>
  <div class="capa-peca">{img("../", "eel.webp", 600, 302, "capa-eel", "")}</div>
</section>
<section class="prova" aria-labelledby="prova-t"><div class="prova-tx">
  <h2 id="prova-t">{vai("Mexa: o que mais pesa nesta casa?", "Try it: what weighs most in this home?")}</h2>
  {duas("p", "A televisão fica ligada 5 horas; o chuveiro, bem menos. Mude o tempo do banho da casa e veja o móbile descer.", "The TV is on for 5 hours; the shower, much less. Change the household's shower time and watch the mobile drop.")}
  <div class="prova-caixa" data-prova><label for="prova-min">{vai("Chuveiro ligado por dia", "Shower on per day")}</label><input id="prova-min" type="range" min="0" max="60" step="5" value="30"></div></div>
  <div class="prova-arte"><div data-movel></div><p data-frase aria-live="polite"></p></div>
  <noscript><p>5.500 W × 0,5 h × 30 ÷ 1.000 = <strong>82,5 kWh</strong></p></noscript>
</section>
<div id="mobile" class="em-mobile">{partes}</div>
<section class="projeto-em"><div>
  <p class="kicker">{vai("Projeto final", "Final project")}</p><h2>{vai("A vila acesa", "The village lit up")}</h2>
  {duas("p", "Escolha uma comunidade (vila, escola, sítio ou condomínio) e monte o plano de energia dela em nove passos sem dica. Ele é testado em **três dias**: um comum, um nublado e um com a linha principal caída. Com 75 pontos e nenhum erro de segurança, o certificado é seu.", "Choose a community (village, school, farm or condominium) and build its energy plan in nine steps with no hints. It's tested on **three days**: an ordinary one, a cloudy one and one with the main line down. With 75 points and no safety failure, the certificate is yours.")}
  {duas("p", "**E a sua casa?** Na Oficina livre você põe os seus aparelhos, brinca com uma vila sem metas e monta a sua própria escultura.", "**What about your home?** In the Open workshop you enter your own appliances, play with a village with no goals and build your own sculpture.")}</div>
  {img("../", "mundo-12.webp", 370, 336)}
</section>
<section class="turma" aria-labelledby="turma-t"><h2 id="turma-t">{vai("Quem vive em Igapó Claro", "Who lives in Igapó Claro")}</h2><ul>{cast}</ul></section>
<section class="perguntas"><h2>{vai("Perguntas", "Questions")}</h2>{"".join(f"<details><summary>{vai(q[0], q[1])}</summary>{duas('p', q[2], q[3])}</details>" for q in perg)}
  <p class="acoes"><a class="btn laranja grande" href="../">{vai("Começar pelo mundo 1", "Start with world 1")}</a></p></section>
''' + pe("../")

# ---------- aulas para ler
AVISO = f'<p class="lembrete">{vai("**Só para estudar.** Nada aqui pede para abrir quadro, tomada ou aparelho. Instalação e conserto são trabalho de profissional habilitado. Em emergência no Brasil: **193**, sem tocar em quem está em contato com a energia.", "**For study only.** Nothing here asks you to open a panel, socket or appliance. Installation and repair are work for a qualified professional. In an emergency in Brazil: **193**, without touching anyone in contact with the electricity.")}</p>'
def aula(m):
    n = m["numero"]; w = S[n - 1]; nome = w["nome_pt"]; corpo = ""
    for k, i in enumerate(m["missoes"], 1):
        x = C["missoes"][i]; q = x["quem"]
        et = next(t for t in x["etapas"] if t["tipo"] == "escolha" or t["tipo"] == "lab" or t["tipo"] == "numero")
        termos = "".join(f'<dt>{d("span", t["t"])}</dt><dd>{d("span", t["d"])}</dd>' for t in x["termos"])
        corpo += f'''<section class="papel aula-parte" id="{i}">
  <p class="kicker">{vai(f"Parte {k} de {len(m['missoes'])}", f"Part {k} of {len(m['missoes'])}")}</p><h2>{d("span", x["titulo"])}</h2>
  <div class="fala"><img class="fala-ret" src="../../img/retrato-{q}.webp" alt="" width="200" height="200" loading="lazy"><div class="fala-papel"><p class="fala-quem">{vai(*QUEM[q])}</p>{d("div", x["abertura"], "", rico)}</div></div>
  {d("div", x["ideia"], "aula-ideia", rico)}
  <details class="aula-conta"><summary>{vai("Tente antes de abrir: ", "Try before opening: ")}{d("span", et["enunciado"])}</summary>{d("div", et["explica"], "", rico)}</details>
  <div class="aula-termos"><h3>{vai("Palavras novas", "New words")}</h3><dl>{termos}</dl></div>
  <p class="aula-regra"><b>{vai("Para levar no bolso", "To keep in your pocket")}</b> {d("span", x["regra"])}</p>
  <p><a class="btn branco mini" href="../../#/missao/{i}">{vai("Fazer esta missão no jogo", "Do this mission in the game")}</a></p>
</section>'''
    ant = f'<a class="btn branco" href="../{n-1:02d}/">{vai("‹ " + S[n-2]["nome_pt"], "‹ " + S[n-2]["nome"])}</a>' if n > 1 else ""
    prox = f'<a class="btn laranja" href="../{n+1:02d}/">{vai(S[n]["nome_pt"] + " ›", S[n]["nome"] + " ›")}</a>' if n < 12 else f'<a class="btn laranja" href="../../">{vai("Ir para o jogo", "Go to the game")}</a>'
    u = f"aulas/{n:02d}/"
    ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": f"{nome}: {m['tema']['pt']}", "url": URL + u, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "learningResourceType": "Aula", "teaches": m["tema"]["pt"], "image": URL + "img/og.jpg",
          "isPartOf": {"@type": "Course", "name": "Eel.grid · Curso de energia elétrica grátis", "url": URL, "description": "Curso gratuito de energia elétrica, do zero.", "provider": PROV}, "provider": PROV}
    tit = f"{nome}: {m['tema']['pt'].rstrip('.')} · Eel.grid"
    if len(tit) > 60: tit = f"{nome} · Aula de energia elétrica · Eel.grid"
    desc = f"Aula grátis de energia elétrica, {n} de 12. " + w["missao"]["pt"].replace("**", "")
    saida[u + "index.html"] = cabeca("../../", u, tit, desc[:155], ld, "article") + topo("../../") + f'''<div class="pagina larga">
  <a class="voltar" href="../">{vai("‹ Todas as aulas", "‹ All lessons")}</a>
  <header class="aula-capa papel"><div><p class="kicker">{vai(f"Aula {n} de 12", f"Lesson {n} of 12")}</p><h1>{vai(nome, w["nome"])}</h1>{duas("p", m["tema"]["pt"], m["tema"]["en"], "lead")}{d("p", w["missao"])}</div>{img("../../", f"mundo-{n:02d}.webp", 370, 336, "", "")}</header>
{AVISO if n in (3, 4, 7, 11) else ""}{corpo}
  <p class="acoes aula-nav">{ant}{prox}</p>
</div>''' + pe("../../")
for m in C["mundos"]: aula(m)
indice = "".join(f'<li><a href="{m["numero"]:02d}/">{img("../", f"mundo-{m['numero']:02d}.webp", 370, 336)}<b>{m["numero"]}. {vai(S[m["numero"]-1]["nome_pt"], S[m["numero"]-1]["nome"])}</b>{duas("small", m["tema"]["pt"], m["tema"]["en"])}</a></li>' for m in C["mundos"])
saida["aulas/index.html"] = cabeca("../", "aulas/", "Aulas grátis de energia elétrica para ler · Eel.grid", "As 12 aulas do Eel.grid em texto: kWh, conta de luz, segurança, energia solar, Fio B, baterias, pico, previsão e microrredes.",
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Aulas do Eel.grid", "itemListElement": [{"@type": "ListItem", "position": m["numero"], "name": S[m["numero"]-1]["nome_pt"], "url": f"{URL}aulas/{m['numero']:02d}/"} for m in C["mundos"]]}) + topo("../") + f'''<div class="pagina larga"><header class="papel"><h1>{vai("O caderno de medidas do Eel", "Eel's measurement notebook")}</h1>{duas("p", "As mesmas lições do jogo, para ler com calma ou imprimir. As contas de verdade você faz na bancada.", "The same lessons as the game, to read at your own pace or print. The real sums happen at the bench.", "lead")}<p class="acoes"><a class="btn laranja" href="../">{vai("Ir para o jogo", "Go to the game")}</a><a class="btn branco" href="../ementa/">{vai("Ver a ementa", "See the syllabus")}</a></p></header>
<ol class="indice">{indice}</ol></div>''' + pe("../")
# ---------- 404 (caminhos absolutos: ela aparece em qualquer endereço)
B = "/eel-grid/"
saida["404.html"] = cabeca(B, "404.html", "Página não encontrada · Eel.grid", "Esta página não existe.", {"@context": "https://schema.org", "@type": "WebPage", "name": "404"}).replace('<link rel="canonical" href="' + URL + '404.html">', '<meta name="robots" content="noindex">') + topo(B) + f'''<div class="pagina"><section class="papel perdida">{img(B, "eel-solto.webp", 700, 404, "", "")}<div><p class="kicker">404</p><h1>{vai("Este fio não leva a lugar nenhum", "This wire leads nowhere")}</h1>{duas("p", "O endereço pode ter um erro de digitação. O Eel procurou no igapó inteiro e não sentiu nada.", "There may be a typo in the address. Eel searched the whole flooded forest and sensed nothing.")}<p class="acoes"><a class="btn laranja" href="{B}">{vai("Voltar ao móbile", "Back to the mobile")}</a><a class="btn branco" href="{B}aulas/">{vai("Ver as aulas", "See the lessons")}</a></p></div></section></div>''' + pe(B)

errado = []
for cam, txt in saida.items():
    f = RAIZ / cam
    if "--conferir" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != txt: errado.append(cam)
    else:
        f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(errado))
print(f"{len(saida)} páginas " + ("em dia" if "--conferir" in sys.argv else "geradas"))
