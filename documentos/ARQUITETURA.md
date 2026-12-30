# Arquitetura

O app é uma página só, sem framework. Os arquivos carregam nesta ordem e cada um publica um nome global:

| Arquivo | Global | O que faz |
|---|---|---|
| `thumbs.js` | `THUMB` | miniaturas dos exercícios (gerado) |
| `body.js` | `BODY` | medidas e ossos do corpo (gerado; carrega antes da primeira tela) |
| `malha.js` | `BODY.z`, `BODY.tex` | malha compactada e texturas (gerado; carrega depois da primeira tela, com `thumbs.js`) |
| `engine.js` | `Motor` | esqueleto, cinemática inversa, WebGL2 e a classe `Avatar` |
| `poses.js`, `poses_vida.js`, `poses_alo.js` | `POSES` | exercícios; gestos e reações; alongamentos |
| `alim.js` | `ALIM`, `ALI` | alimentos da TACO (gerado) |
| `data.js` | `EX`, `EXI`, `ROTINAS`, `MUSCULOS`, `CIENCIA` | exercícios, rotinas e estudos. Declara também `E`: não crie outro |
| `logic.js` | `L` | progressão, volume, XP, zonas, leitura de batimentos |
| `nutri.js` | `N` | água, energia, refeições; `N.modo` decide quem pode ver números |
| `escala.js` | `TN` | trabalho noturno: plano do dia, agenda e diário que atravessa a madrugada |
| `along.js` | `Z`, `ALO`, `AL` | rotinas de alongamento |
| `guia.js` | `G` | o V: `ctx`, `rota`, `proximo`, `semana`, `pergunta` |
| `ia_base.js`, `ia.js` | `IAB`, `IA` | base de estudos da conversa (gerada por `ferramentas/ia_base.py`) e a IA do V, que roda no aparelho |
| `ia_faz.js` | `IAF` | registro por conversa, mudança de plano e o que o V lembra: só contas |
| `ios.js` | `IOS` | atualização, instalação, som, teclado, gesto de voltar, lembrete de cópia e ponte com o aplicativo nativo |
| `app.js` | `PV` (depuração) | estado, telas, avatar, pulseira, cardio, backup |

`toque.js` (folhas, transições e movimento), `telas.js`, `telas_noite.js` e `telas_ia.js` não carregam sozinhos: a construção cola os quatro dentro de `app.js`, no marcador `/*TELAS*/`. Por isso enxergam as funções internas dele.

## Quem depende de quem

De `alim.js` a `guia.js` são contas puras, sem tela, e por isso rodam no Node nos testes. `app.js` e as telas chamam essas contas e desenham. O avatar é um só `canvas`, que muda de tela em tela.

## Estado

Um objeto `S`, guardado em `localStorage['projetov.v1']`. O formato nasce em `L.novo()`. Dados antigos em `forja.v1` são lidos na primeira vez. Campo novo precisa de padrão em `L.novo()` e de passar por `junta()`, que confere todo estado lido, e pela `limpa()` do backup.

`S.mem` guarda o que a pessoa contou ao V (gostos, limites, combinados): até 40 frases curtas, nada de saúde. Quem escreve é `ia_faz.js`; `N.fora()` leva os "não gosto" para os pratos.

## Tela e movimento

- Letra, canto, espaço e tempo saem das variáveis de `:root`, em `style.css`. `testes/visual_medidas.py` reprova valor solto.
- `toque.js` move folhas, telas e números só com `transform` e `opacity`. Funções dele começam com `tq`.
- Número com `data-a="explica" data-k="chave"` abre a conversa com `IA.explica(S,chave,agora)`. As chaves estão em `testes/juncao3.py`.
- Com treino ou cardio aberto, a conversa vem por cima e não troca de tela (`iaPreso`, em `telas_ia.js`).

## Construção (`ferramentas/build.py`)

Coloca as fontes e a arte (`arte.py`) dentro do CSS, junta as telas, monta `creditos.txt` com o texto das licenças e gera duas versões:

- `entrega/projeto-v/`: o app, com manifesto, ícones e `sw.js`. A versão do cache é calculada do conteúdo, então muda sozinha.
- `entrega/artifact/`: a mesma coisa para abrir dentro do Claude, sem service worker.

Arquivo novo em `app/` entra em três lugares: `JS` (ou `TELAS`) no `build.py`, `app/index.html` e a lista `ARQ` de `app/sw.js`. A construção para se eles não baterem.

## Testes

`testes/rodar.py` conhece todos. Os de navegador usam `testes/comum.py`: porta livre, relógio falso, estado de exemplo e placar de falhas.
