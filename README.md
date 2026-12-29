![Eel, o poraquê de chapas de metal pintado, ao lado do móbile do sol e do nome Eel.grid pendurado em fios](img/og.jpg)

# Eel.grid

**Perceba. Guarde. Compartilhe.** · *Sense it. Store it. Share it.*

Jogo gratuito para aprender **energia elétrica, solar, baterias e microrredes** com Eel, um poraquê (*Electrophorus voltai*) da vila inventada de Igapó Claro. Faz parte da [Code Fauna](https://yucavalcante.com/code-fauna/).

[Jogar](https://yucavalcante.com/eel-grid/) · [Ementa](https://yucavalcante.com/eel-grid/ementa/) · [Aulas para ler](https://yucavalcante.com/eel-grid/aulas/) · [In English](#in-english)

## O que tem

- **12 mundos, 36 missões e um projeto final**: potência e energia, conta de luz, proteção, circuitos da casa, geração solar, Fio B e compensação, baterias, equilíbrio da rede, pico, previsão, operação em ilha e plano de energia da comunidade.
- **Dez bancadas em que a conta vira um móbile**: casa, conta, proteção, quadro, telhado, dia, bateria, equilíbrio, previsão e plano. O que pesa mais pende mais.
- **Oficina livre**: a casa de quem joga, uma vila sem metas e uma escultura. Tudo fica no aparelho.
- **Segurança primeiro**: nenhuma missão pede para abrir quadro, tomada ou aparelho. Decisão perigosa interrompe a simulação e mostra o risco.
- Português e inglês, celular e computador, teclado e leitor de tela, sem instalar nada. Certificado gratuito de 16 horas.

> O jogo não ensina a executar instalação elétrica, não substitui profissional habilitado e não promete economia. Tarifas e regras têm fonte e data de conferência em `js/jogo/parametros.js`. O conteúdo ainda não foi revisado por engenheiro eletricista.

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
| `ferramentas/arte/` | a arte de metal pintado, desenhada por código |
| `js/jogo/contas.js` | os modelos de energia, em funções puras |
| `js/jogo/parametros.js` | tarifas, leis, segurança, fontes e data de conferência |
| `supabase/esquema.sql` | tabela do progresso para quem usa a conta opcional |

## Testes

```sh
python3 ferramentas/gerar_conteudo.py --conferir
python3 ferramentas/gerar_paginas.py --conferir
python3 ferramentas/conferir_respostas.py
node testes/contas.mjs    # os números do GDD e as 47 bancadas
node testes/textos.mjs
npm install --no-save playwright axe-core
node testes/jogo.mjs http://localhost:8765/
node testes/conta.mjs http://localhost:8765/
node testes/acessibilidade.mjs http://localhost:8765/
```

## In English

**Eel.grid** is a free game that teaches **electricity, solar power, batteries and microgrids** with Eel, an electric eel in a made-up Amazon village. Twelve worlds, 36 missions and a final project go from reading an appliance label to defending an energy plan for a community, with Brazilian rules and their sources. It never asks you to open a panel or a socket. Play at <https://yucavalcante.com/eel-grid/?lang=en>.

## Licença

Código sob [AGPL-3.0](LICENSE). Textos e imagens sob [CC BY-NC-SA 4.0](LICENSE-CONTEUDO). Criado por [Yury Cavalcante](https://yucavalcante.com/).
