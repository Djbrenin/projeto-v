# Diário

Anotações de cada rodada de trabalho, da mais nova para a mais antiga. Para um resumo, veja o [CHANGELOG](../CHANGELOG.md).

## 30/12/2026, versão 3.1.0

Pedido do dono: enviar tudo ao GitHub, com histórico de erros e versões anteriores, com cara profissional, fácil de entender, dizendo com destaque que é feito com inteligência artificial, para aprender, sem fins lucrativos, sem coletar dados, e que é um guia que não substitui nenhum profissional de saúde.

- **Histórico:** a Forja virou o primeiro ponto do git. Cada versão ganhou etiqueta. Antes do primeiro envio, o histórico foi limpo: um nome próprio que aparecia em dois testes antigos virou "Ana", e um caminho de pasta virou `/projeto`. O conteúdo dos arquivos atuais não mudou.
- **Erros:** `ERROS.md` junta os 45 da rodada de testes e mais 10 achados antes e depois.
- **Versão:** o número mora em `VERSAO`, o texto em `CHANGELOG.md`, e `ferramentas/versao.py confere` reprova se não baterem. O app mostra as duas coisas em Ajustes, O que mudou.
- **Nomes trocados:** `LEIA-ME.md` virou `documentos/PROGRAMAR.md`, `CONTRIBUINDO.md` virou `CONTRIBUTING.md` (o nome que o GitHub reconhece), `HISTORICO.md` virou este diário, e as explicações das pastas viraram `README.md`, que o GitHub mostra sozinho.


## 30/12/2026, versão 3.0.0

Pedido: mais bonito e fluido, um V que ajuda de verdade e um agente para git e GitHub. Plano em `agentes/PLANO.md`, rodada 3. Ordem da junção: git, visual, ia3.

- **visual:** uma moldura por tela. A série inteira cabe sem rolar, com o botão no pé. Hoje mostra a janela de status, a fala do V e os quatro medidores na primeira tela. Folhas seguem o dedo, telas entram e saem, números contam do valor antigo, o músculo acende a cada série, o orbe do V é um só. No computador, a barra fica na lateral.
- **ia:** o V registra treino, cardio, refeição e peso por conversa, com o cartão "Entendi isto" e Desfazer. Corrige, apaga, troca exercício, muda dias e horários, lembra gostos, monta o dia, a semana e a lista de compras, explica os números e ajuda no meio do treino.
- **git:** agente novo, README com fotos, guia do zero ao iPhone (`documentos/GITHUB.md`), licenças, testes no GitHub, publicação no Pages e conferência antes de enviar.
- **junção:** a conversa aberta durante o cardio falava da revisão da semana, e "começa o treino" derrubaria o cardio; "quanto falta de cardio?" respondia outra pergunta. As fontes ganharam nome próprio e o app leva o texto das licenças. `testes/juncao3.py` confere a costura.

**Continua sem teste:** iPhone real, Safari, pulseira, `ios-nativo/` e os fluxos do GitHub, que só rodam lá.

## 29 e 30/12/2026, trabalho dos agentes

O coordenador dividiu o trabalho (`agentes/PLANO.md`) e juntou os ramos nesta ordem: testes, desempenho, ios, ia, bugs.

- **testes:** 45 bugs registrados em `testes/BUGS.md`, cada um com um caso que falhava antes.
- **desempenho:** o app aparece antes do avatar; malha do corpo em `malha.js`; peças iguais em um desenho só; 30 quadros por segundo parado e 60 em movimento.
- **ios:** atualização inteira e com toque, cardio que sobrevive ao fechamento, som, pulseira, áreas seguras, letra grande, telas de abertura, `ios-nativo/`.
- **ia:** o V conversa sem internet, com base em 103 fichas de `pesquisa/estudos/`, e faz ações com Desfazer. A ajuda extra do Claude é opcional, desligada, só para maiores de 18 e só com o app aberto dentro do Claude.
- **bugs:** dados com defeito, cópia de segurança, duas abas, troca de exercício, cronômetro, sinais de alerta.
- **junção:** `ios` e `desempenho` criaram a mesma função `acorda`, o que derrubava o app inteiro; uma foi renomeada, e a construção agora para em erro de sintaxe. `testes/juncao.py` confere o que só aparece com tudo junto.

**Pendente de fonte ou de aparelho**

- Os alérgenos acrescentados em 12 alimentos vieram de conhecimento geral de receitas e rótulos, sem fonte consultada.
- iPhone real, Safari, pulseira Huawei e compilação do `ios-nativo/` nunca foram testados.
- A conversa pode não reconhecer um pedido de socorro dito de forma indireta. Por isso 192 e 188 ficam fixos no topo, e toda resposta de "não entendi" traz os dois.

## 29/12/2026, organização

Raiz nova criada a partir da pasta antiga do app, que ficou intacta.

**Para onde foi**

| Antes | Agora |
|---|---|
| `src/` | `app/` |
| `build/build.py`, `icon.py`, `thumbs.py`, `alim.py`, `arte.py`, `sheet.html` | `ferramentas/` |
| `build/f/` | `ferramentas/fontes/` |
| `build/icon-*.png`; `icon.html` e `cena.svg` (desenhos antigos, sem uso) | `ferramentas/icones/`; `ferramentas/icones/antigos/` |
| `build/shot.py`, `/tmp/big.py`, `/tmp/seq.py`, `/tmp/filme.py` | `ferramentas/conferencia/` |
| `build/mh_*.py`, `gen_body.py` | `ferramentas/avatar/` |
| `build/test_*.js`, `movimento.js`, `mov_ex.js` e os testes `.py` | `testes/` |
| `build/vol.js` | `testes/test_volume.js` |
| `build/mh/` | `dados/avatar/` |
| arquivos usados do repositório do MakeHuman | `dados/avatar/makehuman/` |
| `/tmp/taco/references/csv` e a planilha original | `dados/taco/` |
| `dist/` | `entrega/` |

**Ficou de fora** (continua na pasta antiga)

- `build/src_v1/`: a Forja, primeira versão do app; `dist/forja/` e `dist/forja-app.zip`, a construção dela.
- `build/build/`: 13 imagens de teste repetidas.
- 94 imagens de teste e ícones em `build/*.png` e os registros `build/*.log`.
- `build/body.npz`: malha da Forja; `gen_body.py` gera de novo (não rodei).
- `node_modules/`, `package.json` e `package-lock.json`: só serviram para baixar as fontes. `three` e `esbuild` não são usados.
- Fontes sem uso: `a500`, `a700`, `b700`, `j` e `m`.
- De `/tmp`: `ab.py`, `ov.py`, `blend.py`, `tune.py`, `tune2.py`, `build_engine_NAO_RODAR.py`, `ed_guia.py`, `ed_telas.py`, `gl.js`, `*_v2.js`, `nutri_x.js`, `pv_base.js` e `src_antes/`: rascunhos e versões intermediárias, anteriores ao código atual. `ta.js`, `tg.js`, `tn.js` e `nt.js`: consultas soltas; o que `nt.js` conferia está em `test_guia.js`.
- `bpy-5.3.1` (428 MB): vem de `pip install bpy`.
- Resto do MakeHuman (106 MB de alvos sem uso) e do projeto taco-api, inclusive o PDF da TACO.

**Conferido**

- A construção nova saiu igual byte a byte a `dist/artifact` e `dist/projeto-v` (commit `a6e5cf0`). O zip tem os mesmos arquivos; só as datas internas mudam.
- `alim.js`, `body.js`, os três ícones e todos os dados do avatar foram refeitos dos originais e saíram iguais.

**Achados que ficaram para os donos**

- 17 das 49 miniaturas de `thumbs.js` estão velhas: foram feitas antes da última mudança de poses e do motor. `python3 ferramentas/thumbs.py` refaz (dono: desempenho). As outras 32 saem iguais.
- `test_escala.js`: 83 casos raros conhecidos, em três tipos (dono: bugs).
- Yamada 2022: o app diz 26 países, como o texto completo; o resumo no PubMed diz 23. A equação do código bate com a do artigo.
- Quatro artigos têm correção publicada que ninguém leu: Morton 2018, Thomas 2016, Reynolds 2019 e Hall 2019 (duas).

## Antes

O app nasceu como Forja, só treino. Virou Projeto V com o guia, água, comida, alongamento e, depois, o caminho de quem trabalha à noite. Os dados da Forja ainda são lidos.
