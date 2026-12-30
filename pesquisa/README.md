# Biblioteca de estudos

Cada estudo que o app usa tem uma ficha em `estudos/<autor-ano>.md`. O arquivo `indice.json` junta o cabeçalho de todas e é gerado: não edite à mão. `regras-do-app.md` diz de onde vem cada número do app e o que é só regra prática.

## Acrescentar um estudo

1. Ache o artigo no PubMed (ou o documento oficial) e abra a página dele. Copie título, autores e DOI de lá, nunca de memória.
2. Crie `estudos/autor-ano.md` copiando uma ficha pronta. O `id` é o nome do arquivo. Dois do mesmo autor e ano: `autor-ano-assunto`.
3. Escreva as três partes com suas palavras, em frases curtas: **O que mostrou**, **Limites**, **O que o app usa**. Se o app ainda não usa, diga isso.
4. Rode `python3 ferramentas/indice_pesquisa.py`. Ele confere os campos e refaz o índice.
5. Se o estudo aparece para quem usa o app, ponha também em `CIENCIA`, no fim de `app/data.js`. O programa reclama se os dois não baterem.

## Campos do cabeçalho

| Campo | O que é |
|---|---|
| `id`, `titulo`, `autores`, `ano`, `revista` | identificação; título no idioma original |
| `doi` ou `url` | um dos dois é obrigatório |
| `pmid`, `pmc`, `avisos` | números do PubMed e correções publicadas, quando existem |
| `tema` | `treino`, `nutricao`, `alongamento` ou `noite` |
| `tipo` | ensaio, revisão, diretriz, consenso... |
| `quanto_lido` | o quanto alguém do projeto leu de verdade (lista abaixo) |
| `conferido` | onde e quando a referência foi conferida, ou `não confirmado` |
| `nome_no_app` | como aparece em `CIENCIA` |
| `palavras` | termos que uma pessoa usaria para perguntar |

`quanto_lido` aceita: `texto completo`; `texto completo, trechos principais`; `versão preliminar, texto completo`; `resumo`; `resumo e tabela de horários`; `documento oficial, em parte`; `tabela de terceiros`; `tabela original`. É a mesma informação que o app mostra entre parênteses.

## Regras

- Não confirmou? Escreva que não confirmou. Nunca invente número, título ou DOI.
- Não copie trechos do artigo. Uma citação só, com menos de 15 palavras, se fizer falta.
- Leu só o resumo? O número que não está no resumo precisa dizer de onde veio.
- O app é um guia. Ficha não vira conselho médico.
