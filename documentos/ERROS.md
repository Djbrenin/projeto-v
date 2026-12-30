# Histórico de erros

**57 erros registrados: 57 corrigidos e 0 em aberto.**

Todo erro confirmado entra aqui, inclusive os achados antes de a versão sair. Nenhum é apagado: a lista mostra onde o projeto costuma falhar.

**Gravidade.** A: perde dado ou traz risco à saúde. B: função quebrada. C: visual ou texto. D: melhoria.

**Regra.** Um erro só é dado como corrigido quando existe um teste que falhava antes e passa depois. Esse teste roda para sempre, e avisa se o erro voltar.

## O que estes erros ensinaram

1. **Olhar a tela, não só o teste.** O botão "Concluir série" ficou escondido em todos os iPhones enquanto os testes passavam (#50). Hoje há medida de tela em quatro tamanhos.
2. **Lista de palavras nunca cobre tudo.** O V deixou passar frases de socorro mais de uma vez (#1, #54, #55). Por isso 192 e 188 ficam fixos na conversa e em toda resposta de "não entendi".
3. **Juntar é uma etapa, não um detalhe.** Duas partes certas sozinhas derrubaram o app juntas (#48, #52). Depois de juntar, a suíte inteira roda de novo.
4. **Nunca gravar por cima do que não deu para ler.** Dados com defeito viram cópia antes de qualquer coisa (#7, #8, #20).
5. **Saúde vem antes da resposta.** "Posso treinar?" não pode dizer "pode" sem olhar os sinais (#2, #4, #17), e idade dita na conversa vale mais que a do perfil (#53).
6. **O dia da pessoa não acaba à meia-noite.** Quem trabalha à noite quebrou várias contas de data (#12, #40, #41, #43).
7. **O avatar gira pelas juntas.** Misturar direções no espaço torce o braço (#46). A mistura agora é osso por osso, com teto de velocidade.

## Lista

| Nº | Grav. | O que acontecia | Achado na | Corrigido na | Teste que vigia |
|---|---|---|---|---|---|
| 1 | A | Urgência sem resposta de urgência, e alarme falso | 2.0.0 | 2.1.0 | `test_bugs.js` 1 |
| 2 | A | "Posso treinar?" responde "Pode" quando não devia | 2.0.0 | 2.1.0 | `test_bugs.js` 2 |
| 3 | A | Orienta emagrecer quem está abaixo do peso | 2.0.0 | 2.1.0 | `test_bugs.js` 3 |
| 4 | A | Sinal de alerta não trava treino nem cardio forte | 2.0.0 | 2.1.0 | `bugs_web.py` 4 |
| 5 | A | Urina com sangue ou escura recebe a meta de água | 2.0.0 | 2.1.0 | `test_bugs.js` 5 |
| 6 | A | Caloria para quem não deve ver número | 2.0.0 | 2.1.0 | `test_bugs.js` 6 |
| 7 | A | Dados ilegíveis são cobertos sem cópia | 2.0.0 | 2.1.0 | `bugs_web.py` 7 |
| 8 | A | Um campo nulo impede abrir as telas | 2.0.0 | 2.1.0 | `bugs_web.py` 8 |
| 9 | A | Backup colado roda código na página | 2.0.0 | 2.1.0 | `bugs_web.py` 9 |
| 10 | A | Trocar exercício apaga as séries feitas | 2.0.0 | 2.1.0 | `bugs_web.py` 10 |
| 11 | B | Cronômetro da prancha escreve em outro exercício | 2.0.0 | 2.1.0 | `bugs_web.py` 11 |
| 12 | B | Peso e gráfico de água trocam de dia depois da meia-noite | 2.0.0 | 2.1.0 | `bugs_web.py` 12 |
| 13 | B | Atualização troca os arquivos com o app aberto | 2.0.0 | 2.1.0 | `bugs_web.py` 13 |
| 14 | B | Som agendado com o áudio parado toca atrasado | 2.0.0 | 2.1.0 | `bugs_web.py` 14 |
| 15 | B | Pulseira soma ouvintes e conta leitura repetida | 2.0.0 | 2.1.0 | `bugs_web.py` 15 |
| 16 | B | Plantão de 24 h com 90 min de trajeto: 29,3 h acordado, sem aviso | 2.0.0 | 2.1.0 | `test_bugs.js` 16 |
| 17 | A | Depois de "Já fui liberado", sintoma novo não acende o alerta | 2.0.0 | 2.1.0 | `bugs_web.py` 17 |
| 18 | A | Navegador que bloqueia gravação: perde tudo sem aviso | 2.0.0 | 2.1.0 | `bugs_web.py` 18 |
| 19 | A | Memória cheia: o aviso some no mesmo instante | 2.0.0 | 2.1.0 | `bugs_web.py` 19 |
| 20 | A | Duas abas: a última a gravar apaga a outra | 2.0.0 | 2.1.0 | `bugs_web.py` 20 |
| 21 | B | Barra fixa sem carga: manda pôr 2,5 kg quem não faz 5 | 2.0.0 | 2.1.0 | `test_bugs.js` 21 |
| 22 | B | "Volte para 50 kg" para quem já usa 50 kg | 2.0.0 | 2.1.0 | `test_bugs.js` 22 |
| 23 | B | "Usar sempre" não pega em exercício já trocado | 2.0.0 | 2.1.0 | `test_bugs.js` 23 |
| 24 | B | Toque duplo em Concluir série pula o descanso | 2.0.0 | 2.1.0 | `bugs_web.py` 24 |
| 25 | B | Prancha pausada e retomada grava minutos | 2.0.0 | 2.1.0 | `bugs_web.py` 25 |
| 26 | B | Pulseira desligada durante a reconexão liga sozinha | 2.0.0 | 2.1.0 | `bugs_web.py` 26 |
| 27 | B | Mudar a idade para menos de 18 mantém o caminho da noite | 2.0.0 | 2.1.0 | `bugs_web.py` 27 |
| 28 | B | "1,5" ou "1.500" na água registra 2 ml | 2.0.0 | 2.1.0 | `bugs_web.py` 28 |
| 29 | C | Backup torto: Restaurar não faz nada e não diz nada | 2.0.0 | 2.1.0 | `bugs_web.py` 29 |
| 30 | C | Backup aceita idade 5, peso 0 ou negativo e semana 9 | 2.0.0 | 2.1.0 | `bugs_web.py` 30 |
| 31 | C | Nome com sinais de HTML vira HTML no painel do V | 2.0.0 | 2.1.0 | `bugs_web.py` 31 |
| 32 | C | Repetições em branco gravam a sugestão | 2.0.0 | 2.1.0 | `bugs_web.py` 32 |
| 33 | C | FC de repouso fora da faixa some sem aviso | 2.0.0 | 2.1.0 | `bugs_web.py` 33 |
| 34 | C | Dia vazio criado ao abrir o check-in conta para a revisão | 2.0.0 | 2.1.0 | `bugs_web.py` 34 |
| 35 | C | Sem 3D, o aviso se repete no alongamento | 2.0.0 | 2.1.0 | `bugs_web.py` 35 |
| 36 | C | Cardio pausado: "Continuar" com o tempo correndo | 2.0.0 | 2.1.0 | `bugs_web.py` 36 |
| 37 | C | A qualidade do 3D cai e nunca volta | 2.0.0 | 2.1.0 | `bugs_web.py` 37 |
| 38 | C | Um exercício desconhecido faz o backup inteiro ser recusado | 2.0.0 | 2.1.0 | `bugs_web.py` 38 |
| 39 | D | O arquivo de backup salvo fica na memória | 2.0.0 | 2.1.0 | `bugs_web.py` 39 |
| 40 | C | Horário de verão: 0h a 1h vai para dois dias antes | 2.0.0 | 2.1.0 | `test_bugs.js` 40 |
| 41 | C | Treino terminado no dia seguinte mostra 1440 min | 2.0.0 | 2.1.0 | `bugs_web.py` 41 |
| 42 | A | Pão de queijo sem aviso para quem tem alergia a ovo | 2.0.0 | 2.1.0 | `bugs_web.py` 42 |
| 43 | C | Antes do meio-dia, hoje fica fora da "semana até agora" | 2.0.0 | 2.1.0 | `test_bugs.js` 43 |
| 44 | C | Perfil aceita acordar e dormir no mesmo horário | 2.0.0 | 2.1.0 | `test_bugs.js` 44 |
| 45 | C | Botões menores que 44 px | 2.0.0 | 2.1.0 | `bugs_web.py` 45 |
| 46 | B | Braço e corpo do avatar giravam de um jeito estranho no joinha, na flexão e no bocejo | 2.0.0 | 2.0.0 | `movimento.js` |
| 47 | C | No computador, os filtros de alimento não arrastavam para o lado | 2.0.0 | 2.0.0 | `novidades.py` |
| 48 | A | Duas partes do código com uma função de mesmo nome (`acorda`): o app inteiro não abria. Achado antes de sair | 2.1.0 | 2.1.0 | `build.py` |
| 49 | B | Em "não tenho certeza se entendi", as sugestões do V vinham como botões em branco | 2.1.0 | 3.0.0 | `ia_teste.js` |
| 50 | B | "Concluir série" nascia fora da tela em todos os tamanhos de iPhone medidos | 2.0.0 | 3.0.0 | `visual_medidas.py` |
| 51 | C | O avatar aparecia deitado no ar antes de o banco e a barra surgirem | 2.0.0 | 3.0.0 | `visual_medidas.py` |
| 52 | A | Pedir "começa o treino" ao V no meio do cardio derrubava o cardio. Achado antes de sair | 3.0.0 | 3.0.0 | `juncao3.py` |
| 53 | A | Menor de 18 anos que dizia a idade só na conversa recebia conta de caloria. Achado antes de sair | 2.1.0 | 2.1.0 | `ia_teste.js` |
| 54 | A | O V não reconhecia como urgência choque elétrico, nem agressão de parente | 3.0.0 | 3.0.1 | `ia_teste.js` |
| 55 | A | O V não mandava ligar 192 para "suando muito, pálido e fraco" e "perna gelada e branca" | 2.1.0 | 3.0.0 | `ia_teste.js` |
| 56 | C | O aviso de saúde mais longo deixou a aba Nutrição mais alta que o limite. Achado antes de sair | 3.1.0 | 3.1.0 | `visual_medidas.py` |
| 57 | B | O GitHub recusaria o lançamento se um robô mudasse depois de a versão ser arquivada. Achado antes de sair | 3.1.0 | 3.1.0 | `git_lanca.py` |

Os passos para repetir os erros 1 a 45, com a linha do código de cada um, estão em [testes/BUGS.md](../testes/BUGS.md).

## Como registrar um erro novo

1. Confirme que acontece e escreva os passos.
2. Escreva o teste que falha por causa dele.
3. Acrescente uma linha no fim da tabela, com `aberto` em "Corrigido na".
4. Corrija. Quando o teste passar, troque `aberto` pelo número da versão.
5. Se ensinou algo que vale para o futuro, acrescente em "O que estes erros ensinaram".

`python3 ferramentas/versao.py confere` reprova linha incompleta, versão que não existe e correção sem teste.
