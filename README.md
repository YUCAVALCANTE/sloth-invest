![Sloth, uma preguiça-de-coleira de crochê, sentada num galho da mata com uma manta nas mãos, ao lado do nome Sloth.invest](img/og.jpg)

# Sloth.invest

**Vá devagar. Compare. Aguente firme.** · *Slow down. Compare. Hold on.*

Jogo gratuito para aprender a **investir com calma**: objetivos, juros, risco, renda fixa, ações, fundos, taxas, impostos, quedas e golpes, com Sloth, uma preguiça-de-coleira (*Bradypus torquatus*) que faz crochê. Faz parte da [Code Fauna](https://yucavalcante.com/code-fauna/).

[Jogar](https://yucavalcante.com/sloth-invest/) · [Ementa](https://yucavalcante.com/sloth-invest/ementa/) · [Aulas para ler](https://yucavalcante.com/sloth-invest/aulas/) · [In English](#in-english)

## O que tem

- **12 mundos, 36 missões e um projeto final**: reserva, juros compostos e inflação, os quatro riscos, renda fixa e marcação a mercado, ações, fundos e ETFs, exterior e previdência, diversificação, taxas e impostos, comportamento nas quedas, conferência de ofertas e a política de investimento de uma família.
- **Dez bancadas** em que a conta vira fio, linha de lã, leque de futuros ou manta de cem pontos.
- **Oficina livre**: mesa de comparação com as ofertas de quem joga, simulação da própria manta e caderno de decisões. Tudo fica no aparelho.
- **Quadrados de crochê** que se completam: ao fim, a manta tem os doze.
- Português e inglês, celular e computador, teclado e leitor de tela, sem instalar nada. Certificado gratuito de 16 horas.

> O jogo ensina a comparar e a decidir. **Não recomenda investimentos.** Pessoas, empresas, bancos e fundos são fictícios. Impostos, garantias e taxas têm fonte e data de conferência em `js/jogo/parametros.js`. O conteúdo ainda não foi revisado por um profissional registrado na CVM.

## Como rodar

```sh
python3 -m http.server 8765
# abra http://localhost:8765/
```

## Como é feito

HTML, CSS e JavaScript puros, sem etapa de build. O conteúdo é escrito em Python e vira JSON e páginas.

| Pasta | O que tem |
| --- | --- |
| `ferramentas/ato1.py` a `ato4.py`, `projeto_final.py` | missões e projeto, em PT e EN |
| `ferramentas/gerar_conteudo.py` | gera `conteudo/jogo.json` |
| `ferramentas/gerar_paginas.py` | gera `index.html`, `ementa/`, `aulas/` e `404.html` |
| `ferramentas/arte/` | a arte em crochê, desenhada ponto a ponto por código |
| `js/jogo/contas.js` | as contas e as simulações, em funções puras |
| `js/jogo/parametros.js` | impostos, garantias, fontes e data de conferência |
| `supabase/esquema.sql` | tabela do progresso para quem usa a conta opcional |

## Testes

```sh
python3 ferramentas/gerar_conteudo.py --conferir
python3 ferramentas/gerar_paginas.py --conferir
python3 ferramentas/conferir_respostas.py
node testes/contas.mjs    # os números do GDD e as 32 bancadas
node testes/textos.mjs
node testes/esquema.mjs
npm install --no-save playwright axe-core
node testes/jogo.mjs http://localhost:8765/
node testes/conta.mjs http://localhost:8765/
node testes/acessibilidade.mjs http://localhost:8765/
```

## In English

**Sloth.invest** is a free game that teaches calm investing with Sloth, a maned sloth who crochets. Twelve worlds, 36 missions and a final project go from setting a goal to writing a one-page investment policy for a family, using Brazilian rules and their sources. It never recommends a product: every company, bank and fund is made up. Play at <https://yucavalcante.com/sloth-invest/?lang=en>.

## Licença

Código sob [AGPL-3.0](LICENSE). Textos e imagens sob [CC BY-NC-SA 4.0](LICENSE-CONTEUDO). Criado por [Yury Cavalcante](https://yucavalcante.com/).
