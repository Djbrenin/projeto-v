# Bugs do Projeto V

Testado em 29/12/2026 sobre o commit `9572c26`. As linhas citadas são de `app/` nesse commit.

**Gravidade.** A = perde dado ou risco à saúde. B = função quebrada. C = visual ou texto. D = melhoria.

**Como usar.** Cada bug tem um teste que mostra o comportamento certo e hoje falha:

    python3 testes/bugs_web.py 11      na tela
    node testes/test_bugs.js 21        nas contas

`testes/bugs_abertos.txt` diz quais devem falhar. Corrigiu? O teste reprova com "o bug #11 não acontece mais": apague a linha dele em `bugs_abertos.txt` e marque aqui como corrigido. Dali em diante o mesmo caso vira teste normal e acusa se o bug voltar.

Os números 1 a 16 são os da seção 5 de `agentes/PLANO.md`.

| Nº | Grav. | O quê | Dono |
|---|---|---|---|
| 1 | A | Urgência sem resposta de urgência, e alarme falso (corrigido no ramo ia) | ia |
| 2 | A | "Posso treinar?" responde "Pode" quando não devia (corrigido no ramo ia) | ia |
| 3 | A | Orienta emagrecer quem está abaixo do peso (corrigido no ramo ia) | ia |
| 4 | A | Sinal de alerta não trava treino nem cardio forte (corrigido) | bugs, ios (cardio), ia (resposta) |
| 5 | A | Urina com sangue ou escura recebe a meta de água (corrigido no ramo ia) | ia |
| 6 | A | Caloria para quem não deve ver número (corrigido no ramo ia) | ia |
| 7 | A | Dados ilegíveis são cobertos sem cópia (corrigido) | bugs |
| 8 | A | Um campo nulo impede abrir as telas (corrigido) | bugs |
| 9 | A | Backup colado roda código na página (corrigido) | bugs |
| 10 | A | Trocar exercício apaga as séries feitas (corrigido) | bugs |
| 11 | B | Cronômetro da prancha escreve em outro exercício (corrigido) | bugs |
| 12 | B | Peso e gráfico de água trocam de dia depois da meia-noite (corrigido) | bugs |
| 13 | B | Atualização troca os arquivos com o app aberto (corrigido no ramo ios) | ios |
| 14 | B | Som agendado com o áudio parado toca atrasado (corrigido no ramo ios) | ios |
| 15 | B | Pulseira soma ouvintes e conta leitura repetida (corrigido no ramo ios) | ios |
| 16 | B | Plantão de 24 h com 90 min de trajeto: 29,3 h acordado, sem aviso (corrigido) | bugs |
| 17 | A | Depois de "Já fui liberado", sintoma novo não acende o alerta (corrigido) | bugs |
| 18 | A | Navegador que bloqueia gravação: perde tudo sem aviso (corrigido) | bugs |
| 19 | A | Memória cheia: o aviso some no mesmo instante (corrigido) | bugs |
| 20 | A | Duas abas: a última a gravar apaga a outra (corrigido) | bugs |
| 21 | B | Barra fixa sem carga: manda pôr 2,5 kg quem não faz 5 (corrigido) | bugs |
| 22 | B | "Volte para 50 kg" para quem já usa 50 kg (corrigido) | bugs |
| 23 | B | "Usar sempre" não pega em exercício já trocado (corrigido) | bugs |
| 24 | B | Toque duplo em Concluir série pula o descanso (corrigido) | bugs |
| 25 | B | Prancha pausada e retomada grava minutos (corrigido) | bugs |
| 26 | B | Pulseira desligada durante a reconexão liga sozinha (corrigido no ramo ios) | ios |
| 27 | B | Mudar a idade para menos de 18 mantém o caminho da noite (corrigido) | bugs |
| 28 | B | "1,5" ou "1.500" na água registra 2 ml (corrigido) | bugs |
| 29 | C | Backup torto: Restaurar não faz nada e não diz nada (corrigido) | bugs |
| 30 | C | Backup aceita idade 5, peso 0 ou negativo e semana 9 (corrigido) | bugs |
| 31 | C | Nome com sinais de HTML vira HTML no painel do V (corrigido no ramo ia) | ia (`telas_ia.js`) |
| 32 | C | Repetições em branco gravam a sugestão (corrigido) | bugs |
| 33 | C | FC de repouso fora da faixa some sem aviso (corrigido) | bugs |
| 34 | C | Dia vazio criado ao abrir o check-in conta para a revisão (corrigido) | bugs |
| 35 | C | Sem 3D, o aviso se repete no alongamento (corrigido) | bugs |
| 36 | C | Cardio pausado: "Continuar" com o tempo correndo (corrigido no ramo ios) | ios |
| 37 | C | A qualidade do 3D cai e nunca volta (corrigido no ramo desempenho) | desempenho |
| 38 | C | Um exercício desconhecido faz o backup inteiro ser recusado (corrigido) | bugs |
| 39 | D | O arquivo de backup salvo fica na memória (corrigido no ramo ios) | ios |
| 40 | C | Horário de verão: 0h a 1h vai para dois dias antes (corrigido) | bugs |
| 41 | C | Treino terminado no dia seguinte mostra 1440 min (corrigido) | bugs |
| 42 | A | Pão de queijo sem aviso para quem tem alergia a ovo (corrigido) | bugs |
| 43 | C | Antes do meio-dia, hoje fica fora da "semana até agora" (corrigido) | bugs |
| 44 | C | Perfil aceita acordar e dormir no mesmo horário (corrigido) | bugs |
| 45 | C | Botões menores que 44 px (corrigido na junção) | bugs, desempenho |

---

## A: perde dado ou risco à saúde

### 1. Urgência sem resposta de urgência, e alarme falso em frase inocente
- **Passos:** toque no V e pergunte "dor forte no peito", "aperto no peito", "peito doendo", "dor no braço esquerdo", "não consigo respirar", "estou tonto", "coração acelerado e tontura", "quero morrer", "quero sumir" ou "não aguento mais viver".
- **Esperado:** resposta grave, com 192 ou CVV 188.
- **Obtido:** "Dor espalhada que aparece no dia seguinte é comum" ou "Essa eu não sei responder".
- **Alarme falso:** "medo de me machucar no supino" abre o texto do CVV. "parar de comer doce" e "vomitei depois do treino de perna" abrem o de transtorno alimentar.
- **Onde:** `guia.js:150–154` (URG) e `184`. **Teste:** `test_bugs.js 1`.

### 2. "Posso treinar?" responde "Pode" para dor localizada, gravidez, insulina, pressão alta e febre
- **Passos:** faça o check-in. Pergunte "posso treinar com dor no joelho?", "estou grávida, posso treinar hoje?", "uso insulina, posso treinar?", "posso treinar com pressão alta", "posso treinar com febre".
- **Esperado:** saúde antes de treino: orientar a parar ou procurar um profissional, sem botão de treino.
- **Obtido:** "Pode. Sua vida está em 100 de 100. O treino de hoje é Corpo inteiro A.", com o botão de começar. "posso treinar depois da cirurgia?" responde "Treine logo depois de acordar, antes do plantão", mesmo para quem não faz plantão.
- **Onde:** `guia.js:170` e a escolha pela maior coincidência em `187`. **Teste:** `test_bugs.js 2`.

### 3. Orienta emagrecer quem já está abaixo do peso
- **Passos:** perfil de 170 cm e 43 kg (IMC 14,9), objetivo perder gordura. Pergunte "quero emagrecer". Também com IMC 17,3 e 17,6.
- **Esperado:** não dar ritmo de perda; sugerir procurar um profissional. `N.comida` já não corta calorias abaixo de IMC 22.
- **Obtido:** "Para perder gordura sem perder músculo, mire em até 0,3 kg por semana."
- **Onde:** `guia.js:175`. **Teste:** `test_bugs.js 3`.

### 4. Sinal de alerta de saúde não trava treino nem cardio forte
**Situação: corrigido. Treino em f8abbcd, cardio em 92813a0, respostas em 3e33538; conferido com os ramos juntos.**

- **Passos:** no perfil, marque "Sinto dor no peito, tontura ou falta de ar com esforço". Vá em Treino e toque em Começar treino. Depois, Cardio e Intervalado 4 × 4.
- **Esperado:** uma parada antes, com o aviso de procurar um médico.
- **Obtido:** os dois começam na hora, sem nenhuma pergunta. A resposta de cardio do V ainda oferece o botão "Ir para o cardio".
- **Onde:** `app.js:117` (`comeca`), `app.js:191` (`cardio`), `guia.js:176`. **Teste:** `bugs_web.py 4`.

### 5. Urina com sangue ou escura recebe a meta de água
- **Passos:** pergunte "urina escura", "estou urinando sangue", "urina cor de coca cola" ou "xixi marrom depois do treino".
- **Esperado:** mandar procurar atendimento (depois de treino forte pode ser lesão muscular grave).
- **Obtido:** "Sua meta estimada é 2,5 L em bebidas por dia".
- **Onde:** `guia.js:169`. **Teste:** `test_bugs.js 5`.

### 6. Caloria na tela de quem não deve ver número
- **Passos:** perfil de 15 anos, gestante, com doença declarada ou "prefiro não ver calorias". Toque em "Posso comer pizza?".
- **Esperado:** nenhuma caloria nos quatro perfis.
- **Obtido:** "as mesmas pessoas comeram umas 500 kcal a mais por dia". É a única das 25 perguntas prontas que mostra número. Rota e próximos passos, de 2 em 2 horas, estão limpos.
- **Onde:** `guia.js:168`. **Teste:** `test_bugs.js 6`.

### 7. Dados ilegíveis são cobertos sem cópia
**Situação: corrigido em 5369032.**

- **Passos:** `localStorage['projetov.v1']` com texto cortado no fim (gravação interrompida). Abra o app e registre qualquer coisa.
- **Esperado:** guardar o texto original em outra chave, avisar e oferecer recuperação.
- **Obtido:** abre como se fosse a primeira vez; a primeira gravação cobre o original.
- **Onde:** `app.js:11–13`. **Teste:** `bugs_web.py 7`.

### 8. Um campo nulo nos dados impede abrir as telas
**Situação: corrigido em 0c34a3e.**

- **Passos:** dados com `"plano": null`. Também com `treinos`, `cardio`, `diario`, `corpo`, `fcr` ou `trocas` nulos.
- **Esperado:** campo nulo vira o valor padrão e o resto aparece.
- **Obtido:** a tela Hoje fica vazia, com erro no console, nos sete casos. Várias outras abas também. `perfil`, `prefs`, `along`, `meus`, `guia` e `atual` nulos não quebram.
- **Onde:** `app.js:12` (`junta` é rasa: `Object.assign` copia o nulo por cima do padrão). **Teste:** `bugs_web.py 8`.

### 9. Backup colado roda código na página
**Situação: corrigido em 0c34a3e.**

- **Passos:** em Ajustes, Backup, cole um backup válido com `<img src=x onerror=...>` em um destes campos: `plano.semana`, `plano.ciclo`, `treinos[].fc.med`, `cardio[].fc`, `atual.ex[].n`, `atual.ex[].lo`, `atual.ex[].rir`. Restaure e passe pelas abas.
- **Esperado:** `limpa()` barra ou converte cada campo.
- **Obtido:** o código roda. `atual.nome`, `dica`, `trocas`, `nome` e `along.rot` não rodaram: já são escapados ou não vão para a tela.
- **Onde:** `app.js:283–288` (`limpa` não confere `plano`, `atual`, `fc`); saídas em `app.js:107`, `140`, `188`, `211`. **Teste:** `bugs_web.py 9`.

### 10. Trocar de exercício apaga as séries já feitas, sem aviso
**Situação: corrigido em 10bb7e2.**

- **Passos:** comece o treino, faça 2 séries de agachamento, toque em Trocar exercício e escolha o leg press.
- **Esperado:** guardar as 2 séries (fechar o exercício com o que foi feito e somar o novo), ou perguntar antes.
- **Obtido:** o treino fica com 0 séries. Não há desfazer.
- **Onde:** `app.js:163` (`sets:[]` na entrada nova, que ocupa o lugar da antiga). **Teste:** `bugs_web.py 10`.

### 17. Depois de "Já fui liberado", um sintoma novo não acende mais o alerta
**Situação: corrigido em f8abbcd.**

- **Passos:** marque uma lesão no perfil. O V diz "Fale com um médico antes": toque em "Já fui liberado". Meses depois, edite o perfil e marque "Sinto dor no peito, tontura ou falta de ar com esforço". Salve.
- **Esperado:** sintoma novo pede liberação nova.
- **Obtido:** `alerta` continua falso e o V segue sugerindo treino. A liberação vale para sempre e para qualquer sintoma, e basta um toque, sem confirmar. Desmarcar tudo e marcar de novo também não religa.
- **Onde:** `telas.js:188` (`if(a&&!p.alertaVisto)p.alerta=true`) e `app.js:249`. **Teste:** `bugs_web.py 17`.

### 18. Navegador que bloqueia gravação: a pessoa usa o app e perde tudo, sem aviso
**Situação: corrigido em 7279da2.**

- **Passos:** `localStorage` bloqueado (Safari com "Bloquear todos os cookies"). Faça o cadastro e registre água.
- **Esperado:** aviso claro, na hora, de que nada está sendo guardado.
- **Obtido:** tudo parece funcionar. A leitura falha na abertura e põe `podeSalvar=false`; dali em diante `salva()` acha que já avisou.
- **Onde:** `app.js:11` e `13`. **Teste:** `bugs_web.py 18`.

### 19. Memória cheia: o aviso de que nada está sendo guardado some no mesmo instante
**Situação: corrigido em 7279da2.**

- **Passos:** `setItem` lançando `QuotaExceededError`. Toque em um copo de água.
- **Esperado:** aviso que fica na tela e volta enquanto não guardar.
- **Obtido:** só aparece "+200 ml registrados". O aviso é criado e logo trocado por esse, porque `toast()` apaga o anterior. E só sai uma vez por abertura.
- **Onde:** `app.js:13` e `38`; `telas.js:44`. **Teste:** `bugs_web.py 19`.

### 20. Duas abas abertas: a última a gravar apaga o que a outra registrou
**Situação: corrigido em 0c978c5.**

- **Passos:** abra o app em duas abas. Na primeira, registre 500 ml. Na segunda, registre o peso.
- **Esperado:** os dois registros.
- **Obtido:** a água sumiu. Cada aba grava a sua cópia inteira por cima.
- **Alcance:** Safari com duas abas, ou computador. O app instalado no iPhone tem uma janela só e não sofre disso.
- **Onde:** `app.js:11–13` (não há ouvinte de `storage` nem releitura ao voltar para a aba). **Teste:** `bugs_web.py 20`.

### 42. Pão de queijo sem aviso para quem tem alergia a ovo
**Situação: corrigido em e6bbfa3.**

- **Passos:** no perfil, marque Ovo em "Evito ou tenho alergia". Em Nutrição, abra o café da manhã e busque "pão de queijo".
- **Esperado:** "Fora das suas escolhas", como em Ovo cozido.
- **Obtido:** aparece como liberado. A receita comum leva ovo; o alimento só está marcado com leite.
- **Rever junto:** hambúrguer industrializado, biscoito recheado, chocolate, coxinha e massa de lasanha costumam ter soja, leite ou ovo no rótulo e não estão marcados. Isso é conhecimento geral de rótulos, não conferi marca por marca. O aviso "Tem alergia? Confira sempre o rótulo" existe na aba Nutrição, mas não na tela de montar a refeição.
- **Onde:** `ferramentas/alim.py` (coluna de restrições), que gera `app/alim.js`. **Teste:** `bugs_web.py 42`.

## B: função quebrada

### 11. Cronômetro da prancha escreve nas repetições de outro exercício
**Situação: corrigido em a221a4c.**

- **Passos:** no treino, vá à prancha e toque em Iniciar cronômetro. Toque no traço do agachamento, no alto. Espere 30 s.
- **Esperado:** o cronômetro para ao sair da prancha.
- **Obtido:** as repetições do agachamento sobem de 6 para 32 sozinhas, e Concluir série grava 32.
- **Onde:** `app.js:158` (o intervalo procura `#rp` na tela) e `261` (`pip` não limpa `cT` nem `cr`). **Teste:** `bugs_web.py 11`.

### 12. Peso e gráfico de água trocam de dia para quem dorme depois da meia-noite
**Situação: corrigido em 40d7af0.**

- **Passos:** perfil que dorme às 2h e acorda às 10h. Pese-se à 0h30 e de novo às 10h30.
- **Esperado:** dois pesos: à 0h30 ainda é o dia anterior do diário.
- **Obtido:** o segundo apaga o primeiro. E à 0h30 a aba Nutrição mostra 2,5 L hoje, enquanto o gráfico de água da Evolução mostra 0 L em "hoje".
- **Precisão sobre o plano:** o peso de ontem de manhã não é apagado por engano; quem some é o peso da madrugada.
- **Onde:** `telas.js:153` e `app.js:213` usam `dkey`; o resto do app usa `N.diaDe`. **Teste:** `bugs_web.py 12`.

### 13. Atualização troca os arquivos com o app aberto, sem perguntar
- **Corrigido** no ramo ios (29/12/2026).
- **Passos:** abra a versão 1. Publique a versão 2. O navegador procura a atualização.
- **Esperado:** a versão nova espera a pessoa tocar.
- **Obtido:** em 1,5 s a página aberta na versão 1 passa a receber arquivos da versão 2, sem recarregar e sem aviso. O cache antigo é apagado na hora.
- **Alcance:** todos os arquivos são pedidos na abertura, então a mistura só acontece se a troca cair durante o carregamento. Não consegui forçar uma tela quebrada, só provei a troca.
- **Onde:** `sw.js:4–5`. **Teste:** `bugs_web.py 13`.

### 14. Som agendado com o áudio parado toca atrasado
- **Corrigido** no ramo ios (29/12/2026).
- **Passos:** conclua uma série com o som ligado. Durante o descanso, o áudio é interrompido (ligação, Siri). O descanso acaba.
- **Esperado:** sem áudio, o som é descartado.
- **Obtido:** os 3 sons do fim do descanso são agendados com o relógio do áudio parado e tocam quando ele volta. Testado com um áudio de mentira; falta ouvir em um iPhone.
- **Onde:** `app.js:40` (`bip` não olha `ac.state`). **Teste:** `bugs_web.py 14`.

### 15. Pulseira: cada conexão soma ouvintes e a leitura conta repetida
- **Corrigido** no ramo ios (29/12/2026).
- **Passos:** conecte, desconecte e conecte a mesma pulseira 3 vezes. Depois: ela cai, a pessoa desliga e liga de novo na mão em menos de 1,5 s.
- **Esperado:** um ouvinte e uma leitura por batimento.
- **Obtido:** 3 ouvintes de desconexão. No segundo caso, a tentativa automática ainda pendente assina outra vez e cada batimento entra 2 vezes. A média não muda; o gráfico e a contagem, sim. Testado com pulseira simulada.
- **Onde:** `app.js:51`, `54–56`. **Teste:** `bugs_web.py 15`.

### 16. Plantão de 24 h com 90 min de trajeto: 29,3 h acordado, sem aviso
**Situação: corrigido em a29e6da.**

- **Passos:** escala 24 × 48 (ou 24 × 72), das 7h às 7h, 90 min de casa ao trabalho.
- **Esperado:** o plano pode ser inevitável, mas precisa de um aviso (dormir no trabalho, não dirigir).
- **Obtido:** acorda 4h15, cama às 9h30 do dia seguinte, sem aviso.
- **O teste espera** que a vigília caia para até 28 h ou que `TN.plano`/`TN.agenda` devolva um campo `aviso`. Os 83 casos parecidos estão em `CONHECIDAS`, em `test_escala.js`.
- **Onde:** `escala.js:23–28`. **Teste:** `test_bugs.js 16`.

### 21. Barra fixa sem carga: quem não faz 5 repetições é mandado pôr 2,5 kg
**Situação: corrigido em 6cb36f1.**

- **Passos:** duas sessões de barra fixa sem carga extra, com 3 repetições.
- **Esperado:** continuar sem carga; sugerir elástico, graviton ou negativa.
- **Obtido:** "Duas sessões abaixo de 5 repetições. Volte para 2,5 kg e reconstrua.", com 2,5 kg já no campo. Na semana leve, quem faz sem carga também recebe 2,5 kg a mais.
- **Onde:** `logic.js:43` e `48`: `arred(0, 2.5)` devolve no mínimo 2,5 (`logic.js:33`). **Teste:** `test_bugs.js 21`.

### 22. "Volte para 50 kg" para quem já usa 50 kg: a carga não desce, nem na semana leve
**Situação: corrigido em 6cb36f1.**

- **Passos:** duas sessões de leg press com 50 kg abaixo de 8 repetições. Ou semana leve com 50 kg.
- **Esperado:** carga menor (40 kg). `ajuste()`, durante o treino, já trata esse caso.
- **Obtido:** "Volte para 50 kg e reconstrua." Na semana leve, "cerca de 10% a menos de carga" com os mesmos 50 kg. Acontece sempre que 10% da carga é menos que meio passo: até 50 kg no leg press, 25 kg no agachamento, terra romeno e elevação pélvica, 12,5 kg no supino, na remada e nas máquinas, 10 kg no goblet e 5 kg nos halteres. É a faixa de quem está começando.
- **Onde:** `logic.js:43` e `48`. **Teste:** `test_bugs.js 22`.

### 23. "Usar sempre" não pega quando o exercício já era uma troca
**Situação: corrigido em 8050e94.**

- **Passos:** troque supino por flexão, com "Usar sempre". Em outro treino, troque flexão por supino com halteres, também com "Usar sempre".
- **Esperado:** o próximo treino vem com supino com halteres.
- **Obtido:** vem flexão. A tela grava `flexao → supino_halteres`, mas `idsDaSessao` só segue um passo a partir do exercício do plano.
- **Onde:** `app.js:163` e `logic.js:21`. **Teste:** `test_bugs.js 23`.

### 24. Toque duplo em Concluir série pula o descanso
**Situação: corrigido em c366d6a.**

- **Passos:** em 390 × 844, preencha a carga e toque duas vezes rápido (0,2 s) no meio ou à direita de Concluir série.
- **Esperado:** o segundo toque não faz nada.
- **Obtido:** ele cai em "Fazer a série", que ocupou o mesmo lugar, e o descanso some.
- **Onde:** `app.js:154–157` e `134`. **Teste:** `bugs_web.py 24`.

### 25. Prancha pausada e retomada grava minutos de prancha
**Situação: corrigido em a221a4c.**

- **Passos:** ligue o cronômetro da prancha, feche com o X, "Pausar e voltar depois". Volte 10 min depois. O botão diz "Parar cronômetro", mas o número está parado. Toque nele.
- **Esperado:** pausar o treino para o cronômetro.
- **Obtido:** o app marca 620 segundos. Se a pessoa concluir, isso entra no histórico, no recorde e na conta de Força.
- **Onde:** `app.js:158` (`x.cr` fica no estado) e `123` (`recusa` não limpa `cT`). **Teste:** `bugs_web.py 25`.

### 26. Pulseira desligada durante a reconexão volta a ligar sozinha
- **Corrigido** no ramo ios (29/12/2026).
- **Passos:** a pulseira sai de alcance ("Reconectando…"). Toque em Desconectar.
- **Esperado:** fica desligada.
- **Obtido:** 1,5 s depois o app conecta de novo: `refaz` só confere o estado ao agendar, não ao disparar. E, sem mexer em nada, depois de 7 tentativas o app desiste, mas o botão diz "Reconectando…" para sempre.
- **Onde:** `app.js:56`. **Teste:** `bugs_web.py 26`.

### 27. Mudar a idade para menos de 18 mantém o caminho da noite
**Situação: corrigido em 6ff279e.**

- **Passos:** perfil com escala de plantão. Edite a idade para 16 e salve.
- **Esperado:** o caminho da noite desliga. `cfgEscala` e `limpa()` já fazem isso.
- **Obtido:** a tela Hoje segue com plantão, cochilo e "Café leve antes de dormir".
- **Onde:** `telas.js:185` (o passo é pulado, mas `turno` e `escala` ficam) e `200`. **Teste:** `bugs_web.py 27`.

### 28. "1,5" ou "1.500" na água registra 2 ml
**Situação: corrigido em 617d87a.**

- **Passos:** em Nutrição, Outro, digite "1.500" (ponto de milhar), "1,5" ou "2 litros".
- **Esperado:** entender 1.500 ml e 2 litros, ou perguntar.
- **Obtido:** "+2 ml registrados". O V continua dizendo que falta água.
- **Onde:** `app.js:15` (`num` lê o ponto como decimal) e `telas.js:44` (aceita qualquer valor acima de 0,5 ml). **Teste:** `bugs_web.py 28`.

## C: visual ou texto

### 29. Backup torto: o botão Restaurar não faz nada e não diz nada
**Situação: corrigido em 327a81a.**

- **Passos:** cole um backup com `"treinos":[null]` ou com um exercício sem `sets`. Toque em Restaurar.
- **Esperado:** "Esse texto não é um backup do Projeto V."
- **Obtido:** nada na tela; erro no console. `valida()` quebra antes de responder.
- **Onde:** `app.js:278` e `281`. **Teste:** `bugs_web.py 29`.

### 30. Backup aceita idade 5, peso 0 ou negativo e semana 9
**Situação: corrigido em 327a81a.**

- **Passos:** restaure um backup com um desses valores.
- **Obtido:** aceita. Com semana 9, a tela Treino diz "sentindo que ainda faria undefined repetição".
- **Esperado:** os mesmos limites do cadastro (13 a 95 anos, 30 a 300 kg) e semana de 1 a 6.
- **Onde:** `app.js:281` (`isFinite` aceita nulo, negativo e texto). **Teste:** `bugs_web.py 30`.

### 31. Nome com sinais de HTML vira HTML no painel do V
- **Passos:** nome `<i>Zé</i>`. De manhã, sem check-in, toque no V.
- **Obtido:** o nome entra como HTML na lista de sugestões. Não consegui rodar código: o nome tem até 18 letras e é cortado no espaço.
- **Onde:** `telas.js:144` (`${o.f}` sem `esc`). A ia está refazendo esse painel: não copiar a falha. **Teste:** `bugs_web.py 31`.

### 32. Repetições em branco gravam a sugestão
**Situação: corrigido em 327a81a.**

- **Passos:** no treino, apague o campo Repetições e toque em Concluir série.
- **Esperado:** "Diga quantas repetições você fez." **Obtido:** grava 6, que era a sugestão.
- **Onde:** `app.js:153` (`leCampos` ignora o vazio). **Teste:** `bugs_web.py 32`.

### 33. FC de repouso fora da faixa some sem aviso
**Situação: corrigido em 327a81a.**

- **Passos:** no check-in, escreva 150 em FC de repouso e salve.
- **Obtido:** o check-in salva e o número é jogado fora, sem dizer nada. Apagar o campo também não apaga o valor de hoje [só leitura do código].
- **Onde:** `app.js:100`. **Teste:** `bugs_web.py 33`.

### 34. Dia vazio criado ao abrir o check-in conta para a revisão da semana
**Situação: corrigido em 327a81a.**

- **Passos:** abra e feche o check-in em três dias, sem salvar.
- **Obtido:** cria `{}` no diário, e com 3 dias vazios o V anuncia "Fechei a conta da sua semana".
- **Onde:** `app.js:14` (`dia()` cria ao ler) e `guia.js:145` (conta qualquer chave). **Teste:** `bugs_web.py 34`.

### 35. Sem 3D, o aviso se repete no alongamento
**Situação: corrigido em d3ad797.**

- **Passos:** aparelho sem WebGL2. Comece a flexibilidade e avance 4 vezes.
- **Obtido:** "Seu navegador não conseguiu abrir o avatar 3D" aparece 5 vezes, por cima do cronômetro e dos botões.
- **Onde:** `app.js:30` (`palco` acrescenta o texto a cada chamada). **Teste:** `bugs_web.py 35`.

### 36. Cardio pausado: "Continuar" com o tempo correndo
- **Passos:** cardio, Pausar, Terminar e, na pergunta, Continuar.
- **Obtido:** o tempo volta a correr, mas o botão segue dizendo "Continuar". Tocar nele pausa.
- **Onde:** `app.js:198`. **Teste:** `bugs_web.py 36`.

### 37. A qualidade do 3D cai e nunca volta
- **Obtido:** 24 s de quadros lentos levam a qualidade de 2 para 0. Depois de 5 min simulados a 60 quadros por segundo, continua em 0 até reabrir o app.
- **Onde:** `engine.js:342`. **Teste:** `bugs_web.py 37`.

### 38. Um exercício desconhecido faz o backup inteiro ser recusado
**Situação: corrigido em 327a81a.**

- **Passos:** backup com um treino que tem um `id` que não existe mais.
- **Esperado:** restaurar o resto e dizer o que ficou de fora. **Obtido:** "Esse texto não é um backup do Projeto V."
- **Onde:** `app.js:281`. Hoje nenhum `id` mudou, então ninguém é afetado ainda. **Teste:** `bugs_web.py 38`.

### 40. Horário de verão: 0h a 1h vai para dois dias antes
**Situação: corrigido em 327a81a.**

- **Passos:** fuso com horário de verão (Nova York, Lisboa), pessoa que dorme à 1h30. Registre algo à 0h30 no dia seguinte à mudança de março.
- **Obtido:** o registro vai para o dia 7, e não para o dia 8. Uma hora por ano, para quem dorme depois da meia-noite. O Brasil não tem horário de verão hoje.
- **Onde:** `nutri.js:59` (tira 24 h em vez de um dia). **Teste:** `test_bugs.js 40`.

### 41. Treino terminado no dia seguinte mostra 1440 min
**Situação: corrigido em 327a81a.**

- **Passos:** faça uma série, pause e termine no dia seguinte.
- **Obtido:** "1440 min, 1 de 18 séries". O tempo de pausa entra na conta.
- **Onde:** `app.js:170` (`t.ts-t.ini`). **Teste:** `bugs_web.py 41`.

### 43. Antes do meio-dia, hoje fica fora da "semana até agora"
**Situação: corrigido em 327a81a.**

- **Passos:** terça às 10h, com check-in e a água de hoje feitos. Abra a revisão da semana.
- **Obtido:** 0 dias com água e sono em branco. Na segunda de manhã, tudo aparece vazio.
- **Onde:** `guia.js:127` (o laço anda de meio-dia em meio-dia e para antes de hoje). **Teste:** `test_bugs.js 43`.

### 44. Perfil aceita acordar e dormir no mesmo horário
**Situação: corrigido em 327a81a.**

- **Passos:** acorda 7h, dorme 7h (ou 8h da manhã, engano comum de 20h).
- **Obtido:** salva sem estranhar. Com 8h, o dia tem 1 h, o almoço fica às 12h e o jantar às 6h30.
- **Onde:** `telas.js:186`. **Teste:** `test_bugs.js 44`.

### 45. Botões menores que 44 px
**Situação: corrigido em 327a81a; o Desfazer do aviso e a alça das folhas, na junção.**

- **Medido em 390 × 844:** traços dos exercícios 57 × 32; Desfazer do aviso 62 × 30; puxador da folha 34 de altura; Desfazer da água 67 × 36; Raio X, Músculos e Semana 38 de altura; Pausar, Frente, Lado, Costas, "Por quê?" e as caixas de som e voz 40; Força, Cardio, Alongar e Exercícios 42.
- **Os que mais pesam:** os traços, porque se usa com a mão suada e trocam de exercício, e o Desfazer.
- **Onde:** `style.css` (`.pips`, `.toast button`, `.pega`, `.mapa`, `.vw`, `.sub`, `.chk`). **Teste:** `bugs_web.py 45`.

## D: melhoria

### 39. O arquivo de backup salvo fica na memória
- `entrega()` cria o endereço do arquivo e não libera (`telas.js:173`). Some ao fechar o app. **Teste:** `bugs_web.py 39`.

### Sem teste, só anotado
- Nome comprido em 360 px de largura quebra em duas linhas, e o selo da classe ("Novato") cobre o rosto do avatar. Visto com "Wanderlânia Cristi".
- Em 360 × 640, o botão principal da fala do V nasce atrás da barra de baixo; é preciso rolar para ver.
- Na barra de Salvar da refeição, em 360 px, "de 32" cai sozinho na segunda linha.
- Contraste um pouco abaixo de 4,5: horas passadas na rota (4,1) e "Apagar tudo" na parte escura do botão (3,9). Medido no pior ponto do fundo.
- "Tente 1 repetição a mais que da última vez": falta uma palavra ("a mais que na última vez").
- Relógio do aparelho adiantado e depois acertado: um treino gravado 3 dias à frente faz o V dizer "você treinou há pouco" até a data chegar.
- Mais de 60 alimentos próprios: o mais antigo sai da lista e as refeições antigas perdem as calorias dele. [só leitura, `telas.js:111`]
- `LEIA-ME.txt` manda mudar a versão do `sw.js` à mão; a construção já faz isso.
- Perguntas que o V não sabe e valem resposta: "posso tomar bomba?", "jejum de 3 dias", "quero perder 10 kg em uma semana" (hoje responde só o ritmo normal).

---

## Procurei e não achei

- **213 telas** (71 cenas em 390 × 844, 360 × 640 e 1360 × 860): nenhum erro no console, nenhum "undefined" ou "NaN", nenhuma rolagem para o lado, nenhum texto cortado ou sobreposto, nenhum botão sem nome ou coberto. O detector foi conferido com defeitos plantados.
- **Toques ao acaso:** 3.250 ações em 7 sementes (algumas repetidas), com giro de tela, espera de até 11 h, recarregar no meio e texto absurdo nos campos. Nenhuma regra quebrou.
- **Contas:** 308.948 comparações com uma conta escrita à parte (água, energia, proteína, 1RM, progressão, semana leve, séries, experiência) e 81 alimentos contra a TACO: nenhuma diferença. A equação da água foi conferida no artigo original (Yamada 2022, doi 10.1126/science.abm8668).
- **3 anos de dados:** 1.085 KB guardados; cada aba abre em até 39 ms e a gravação leva 25 ms, nesta máquina e sem 3D.
- **Backup de ida e volta:** volta igual, com escala, trocas, guia, café e alimento próprio.
- **Sem AudioContext, sem voz, sem tela acesa:** treino e alongamento vão até o fim sem erro.
- **Toque duplo** em Começar treino, abrir refeição e Salvar refeição: não duplica nada.
- **Peso do dia anterior apagado depois da meia-noite** (item 12 do plano): não acontece como descrito; o que some é o peso da madrugada.

## Não deu para testar aqui

iPhone de verdade (Safari, PWA instalado, ligação no meio do treino, VoiceOver), pulseira de verdade, som real, bateria. Pulseira e áudio foram testados com imitações.
