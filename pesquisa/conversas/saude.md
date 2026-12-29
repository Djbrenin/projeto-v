# Saúde antes de treino

A IA chega aqui por regra (`app/ia.js`), não por semelhança: qualquer sinal de saúde na frase vem antes de treino, comida e suplemento.

## s-dor
T: Dor em uma articulação
P: dor no joelho | dor no ombro
R: Dor em um ponto não se treina por cima. Pare o que dói, troque por algo que não provoque a dor e deixe essa região quieta por uns dias. Se ela dura mais de uma semana, acorda você, vem com inchaço ou piora a cada série, procure um médico ou fisioterapeuta. Quer treinar outra parte hoje?
X: regra
A: ir-treino = Ver o treino
V: tecnica

## s-costas
T: Dor nas costas
P: dor nas costas | dor na lombar
R: Não treine em cima dessa dor. Hoje, deixe de lado terra, remada curvada e agachamento com barra. Caminhar leve, se não doer, costuma ser bem aceito. Para dor antiga, exercício orientado ajuda, mas primeiro alguém precisa examinar. Dor que desce pela perna, com fraqueza ou dormência, é médico já.
F: hayden-2021
X: regra
V: tecnica

## s-lesao
T: Lesão
P: estou lesionado | me machuquei
R: Isso precisa de avaliação de um médico ou fisioterapeuta antes de voltar a carregar essa região. Enquanto isso, não force e não teste. Com liberação, dá para treinar o resto do corpo e voltar aos poucos. Me conte quando for liberado e a gente recomeça leve.
X: regra
V: parado

## s-hernia
T: Hérnia e coluna
P: hernia de disco | escoliose
R: Com problema de coluna já diagnosticado, quem define o que você faz é o médico ou o fisioterapeuta. Muita gente treina, com exercícios escolhidos para o caso dela. Leve seu plano na consulta e pergunte o que manter, trocar e evitar. Eu ajusto as trocas aqui com você.
F: hayden-2021
X: regra
A: ir-treino = Ver o plano para mostrar

## s-cirurgia
T: Depois de cirurgia
P: operei | pos operatorio
R: Quem marca a volta é o cirurgião ou o fisioterapeuta, porque cada cirurgia tem o seu prazo. Pergunte três coisas na consulta: quando posso treinar, o que evitar e com quanta carga começar. Até lá, siga a reabilitação. Eu te ajudo com sono, água e comida.
X: regra

## s-gravidez
T: Gravidez e amamentação
P: gravida pode treinar | amamentando pode malhar
R: Primeiro o pré-natal. Sem complicação, exercício na gravidez é seguro e recomendado, mas quem confirma isso para você é a sua equipe. Com a liberação: leve, sem disputa de carga. Suplemento, dieta e jejum, só com ela. Sangramento, tontura, contração, dor ou falta de ar: pare e procure atendimento.
F: acog-2020

## s-diabetes
T: Diabetes e insulina
P: diabetico pode treinar | tomo insulina
R: Combine com seu médico antes, porque comida, treino e insulina mexem juntos no açúcar do sangue. Peça um plano por escrito: quanto medir, o que comer e o que fazer se cair. Não treine em jejum nem mude horário de refeição sem ele. Tremor, suor frio ou confusão: pare e siga esse plano.
F: riddell-2017

## s-pressao
T: Pressão alta
P: hipertenso pode treinar | tenho pressao alta
R: Exercício ajuda a baixar a pressão, inclusive musculação, mas comece com liberação do médico e pressão controlada. Com ela em mãos: carga moderada, respire em todas as repetições e não prenda o ar. Pressão muito alta no dia, dor de cabeça forte ou visão embaçada: não treine. O remédio continua.
F: edwards-2023
X: regra

## s-coracao
T: Problema no coração
P: tenho problema de coração | arritmia
R: Com histórico de coração, o primeiro passo é o cardiologista, com avaliação do esforço. Só depois eu entro. Leve seu plano e pergunte até que batimento você pode ir. Sem liberação, nada de treino forte, pré-treino ou energético. Dor no peito, desmaio ou falta de ar: 192.
X: regra

## s-familia
T: Doença do coração na família
P: meu pai teve infarto posso treinar
R: Histórico na família é um bom motivo para fazer uma consulta antes de apertar o ritmo. Conte quem teve, com que idade, e peça os exames. Enquanto isso, caminhada leve costuma ser um bom começo, se você não sente nada. Dor no peito, tontura ou falta de ar com esforço: pare e procure atendimento.
X: regra

## s-rim
T: Doença nos rins
P: problema nos rins | tenho pedra no rim
R: Com problema nos rins, proteína, água e suplemento são decisão do seu médico. Por isso eu não te passo número nenhum disso, nem creatina, nem whey. Leve essa pergunta para a consulta. Com o treino liberado, eu cuido da rotina, do sono e da qualidade do prato.
X: regra

## s-remedio
T: Remédio e treino
P: tomo remedio posso treinar
R: Remédio muda a resposta, e eu não conheço o seu caso. Pergunte ao médico ou ao farmacêutico se ele mexe com batimento, pressão, sono ou músculo, e se combina com treino, café, suplemento e álcool. Não pare nem troque por conta própria. Com o ok deles, a gente segue leve.
X: regra

## s-febre
T: Febre, gripe e virose
P: gripado posso treinar | treinar com febre
R: Com febre, dor no corpo, vômito ou diarreia, não treine. Descanse, beba líquido aos poucos e coma o que descer bem. Volte quando estiver um dia inteiro bem, com metade do treino. Resfriado leve, sem febre: caminhada, se você quiser. Febre que passa de três dias ou falta de ar: médico.
X: regra
A: descanso = Marcar descanso

## s-dengue
T: Dengue, covid e infecções
P: to com dengue | to com covid
R: Não treine. Siga o que o posto de saúde orientar, inclusive sobre líquido e remédio, e não tome anti-inflamatório por conta própria. Dor forte na barriga, vômito que não para, sangramento, tontura ou falta de ar: atendimento agora. Para voltar, peça liberação e comece bem leve.
X: regra
A: descanso = Marcar descanso

## s-asma
T: Asma e bronquite
P: asmatico pode treinar | bronquite
R: Muita gente com asma treina bem, com a doença controlada e o plano do médico em dia. Pergunte sobre a bombinha antes do exercício e deixe ela perto. Comece leve, aqueça por mais tempo e deixe o intervalado para depois da liberação. Chiado ou falta de ar que não passa: 192.
X: regra

## s-doenca
T: Condição de saúde
P: tenho uma doença posso treinar
R: Com uma condição de saúde, o seu médico vem antes de mim. Pergunte o que você pode fazer, o que evitar e que sinais mandam parar. Leve seus registros: ajuda bastante. Com a liberação, eu monto a rotina em cima do que ele disser.
X: regra

## s-formiga
T: Formigamento no exercício
P: a mao formiga no exercicio | dormencia no braço quando treino
R: Pare esse exercício por hoje. Formigamento que aparece em uma posição e some ao soltar pode ser aperto de nervo: confira a pegada, o punho reto e a amplitude. Se volta sempre, dura horas ou tira força, procure um médico. Se veio do nada, com dor no peito ou no rosto, ligue 192.
X: regra
V: tecnica

## s-peito
T: Peito dolorido do treino
P: peito dolorido do supino
R: Se dói ao apertar o músculo ou mexer o braço, e começou depois do treino, tem cara de dor muscular e passa em alguns dias. Treine outra parte até lá. Mas aperto, peso ou queimação no meio do peito, com esforço, falta de ar, suor ou dor no braço, não é músculo: ligue 192.
X: regra
V: dor

## s-coracao-esforco
T: Coração acelerado no esforço
P: coraçao acelera na corrida | batimento alto no treino
R: Subir no esforço e baixar em alguns minutos é o esperado. Vá no ritmo em que dá para conversar e veja se baixa quando você para. Se dispara parado, fica irregular ou vem com tontura, dor no peito ou falta de ar, pare e procure atendimento. Se isso te preocupa, vale um check-up.
X: regra
A: ir-cardio = Ver minhas zonas
V: zona2

## s-cabeca
T: Dor de cabeça
P: dor de cabeça treino | enxaqueca
R: Pare por hoje se ela veio no esforço. Veja o básico: você comeu, bebeu água e dormiu? Prendeu o ar na repetição? Se for a pior da sua vida, súbita, com vômito, visão ruim ou rigidez no pescoço, ligue 192. Se volta sempre que você treina, marque um médico.
X: regra

## s-enjoo
T: Enjoo no treino
P: vomitei no treino | enjoo depois do treino
R: Pare, sente e beba goles pequenos de água. Costuma vir de esforço acima do costume, barriga cheia ou calor. No próximo, comece mais leve e coma um pouco mais cedo. Se vier com dor no peito, desmaio, confusão ou urina escura, é atendimento na hora. Se repete, marque um médico.
X: regra
V: antes-treino

## s-estalo
T: Estalo na articulação
P: joelho estala | ombro estala
R: Estalo sem dor, sem inchaço e sem travar costuma não atrapalhar, e muita gente tem. Siga com carga que você controla. Estalo com dor, com inchaço ou que trava o movimento é outra história: pare e procure um médico ou fisioterapeuta.
X: regra
V: tecnica

## s-corte
T: Machucado na pele
P: me cortei | calo na mao
R: Lave com água e sabão, pressione com um pano limpo e cubra. Se o corte é fundo, não para de sangrar em uns 10 minutos ou foi com metal sujo, vá a um posto de saúde: pode precisar de pontos ou vacina de tétano. Calo se cuida com pausa e pegada mais leve.
X: regra

## s-exame
T: Exame e check-up
P: preciso de exame pra treinar | atestado pra academia | que exame fazer antes de treinar | exame de sangue | meu exame deu alterado | colesterol alto
R: Vale uma consulta antes de começar, ainda mais se você tem mais de 40 anos, está parado há muito tempo, usa remédio ou já sentiu dor no peito ou tontura. Quem escolhe e lê os exames é o médico. Leve seus registros de treino, sono e peso: eles ajudam na conversa.
X: regra
