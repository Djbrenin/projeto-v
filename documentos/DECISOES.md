# Decisões

Só o que dá para comprovar no código, nos comentários ou nos testes.

| Decisão | Por quê | Onde se vê |
|---|---|---|
| JavaScript puro, sem biblioteca em uso | funcionar sem internet e sem manutenção de dependência | `app/index.html`; comentário de `engine.js` |
| Dados só no aparelho | nada vai para servidor | `app.js`, linha 1; `app/LEIA-ME.txt` |
| Contas separadas das telas | testar no Node e garantir limites de segurança | comentários de `logic.js` e `nutri.js` ("sem tela") |
| Sem caloria para menor de 18, gestante, doença declarada ou quem pediu | nesses casos a orientação é de um profissional | `N.modo`; `testes/perfis.py` reprova se aparecer |
| O diário não vira à meia-noite para quem dorme tarde ou trabalha à noite | o dia da pessoa só acaba quando ela dorme | `N.diaDe`, `TN.diaDe`; `test_escala.js` confere que o dia nunca volta |
| O V é um conjunto de regras no aparelho | responder sem internet e sempre do mesmo jeito | comentário de `guia.js` |
| Todo número de saúde diz o quanto foi lido | não parecer mais certo do que é | `CIENCIA`; tela "Base científica"; `pesquisa/` |
| Backup só aceita o formato certo | texto colado pode ter lixo ou HTML | comentário de `limpa()`; `noite2.py` e `desk.py` testam |
| Menos água sugerida perto da cama, com sono de dia | não acordar para ir ao banheiro | `ritmo`, em `nutri.js` |
| O avatar troca de cena entre em pé e deitado | não girar o corpo no ar | comentário de `palco`, em `app.js` |
| A passagem entre poses gira osso por osso | não encolher os membros | comentário de `engine.js` |
| Perde efeitos quando o aparelho não acompanha | melhor simples do que travado | comentário de `engine.js` |
| Corpo atual a partir do MakeHuman | licença CC0; trocou a malha própria da Forja | cabeçalho de `body.js`; `ferramentas/avatar/gen_body.py` é a antiga |
| Leite calculado do leite em pó | o leite líquido está em reavaliação na TACO | comentário de `ferramentas/alim.py` |
| Duas versões na construção | dentro do Claude não há service worker, Bluetooth nem download | `build.py`; `testes/frame.py` |

## Decisões da organização (29/12/2026)

- **Nenhum caminho fixo.** Tudo parte de `ferramentas/caminhos.py`. Serve para worktrees e para o computador do dono, inclusive Windows (texto sempre em UTF-8 e com o mesmo fim de linha).
- **Porta livre em cada teste.** Dois agentes podem testar ao mesmo tempo.
- **Teste que acha problema reprova.** Antes, vários só imprimiam.
- **Falhas conhecidas ficam à vista.** `test_escala.js` tem 83 casos raros que já furavam o limite. Estão listados no próprio teste, com o tipo e a quantidade; qualquer caso novo reprova. Corrigiu? Apague a linha.
- **Teto do movimento do avatar.** `movimento.js` aceita sete movimentos rápidos de propósito até o valor medido, com folga. Piorou, reprova.
- **`mh_pack.py` não lê mais `hi.npz`.** A lista de vértices que ele usava sai de `low.npz`. Assim o corpo é refeito só com o que está no git, e o resultado não mudou.
- **Comentários antigos.** Os arquivos gerados `alim.js`, `thumbs.js` e `body.js` ainda dizem "gerado por build/...". `build/` é hoje `ferramentas/`. Ficou assim para a construção sair igual à anterior.
- **Fontes reduzidas.** As de `ferramentas/fontes/` são versões com menos letras das do pacote `@fontsource` (Barlow e Saira Condensed, licença OFL). O comando que as reduziu não foi guardado. Desde a 3.0.0 elas se chamam V Texto e V Titulo por dentro e no CSS, porque a OFL reserva o nome Saira (veja `LICENCAS.md`).
