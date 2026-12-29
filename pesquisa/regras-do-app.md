# De onde vem cada regra do app

"Regra prática" quer dizer escolha do projeto, sem estudo que prove aquele número. O app diz isso para quem usa.

## Água e comida (`app/nutri.js`)

| Regra | Base |
|---|---|
| Água renovada por dia: equação com peso, idade, sexo, atividade, calor e umidade | yamada-2022 |
| 85% disso vem de fora do corpo; 80% da parte de fora é bebida | yamada-2022; efsa-2010 |
| Piso de 1,6 L (mulher) e 2 L (homem) em bebidas | efsa-2010 |
| Teto de 4 L e metas arredondadas | regra prática |
| No máximo 500 ml por sugestão; aviso acima de 1 L em uma hora | hew-butler-2017 (o ritmo dos rins); o limite de 500 ml é regra prática |
| 5 a 10 ml por kg antes do treino; 1,5 L por kg perdido depois | thomas-2016, acsm-2007 |
| Gasto em repouso | mifflin-1990, frankenfield-2005 |
| Sexo não informado: meio-termo entre as duas contas | regra prática |
| Multiplicador de 1,4 a 2 pela rotina | fao-2004; somar 0,024 por dia de treino é conta do projeto |
| Ganhar músculo: 10% acima do gasto, 5% para avançados | slater-2019, helms-2023, iraki-2019; a porcentagem exata é regra prática |
| Perder gordura: até 15% abaixo e nunca mais de 500 kcal | murphy-2022, garthe-2011; os 15% são regra prática |
| Sem excedente com IMC de 30 ou mais; sem corte com IMC abaixo de 22; piso de calorias; peso de referência no IMC 27 | regra prática |
| Proteína de 1,6 g por kg | morton-2018 |
| Proteína de 2 g por kg ao perder gordura | issn-2017 indica mais proteína em déficit; o 2 é regra prática |
| 0,4 g de proteína por kg em cada refeição | schoenfeld-aragon-2018 |
| Gordura em 28% das calorias; 25 g de fibra; 400 g de frutas e verduras | oms-alimentacao, reynolds-2019 |
| Parte de cada refeição no dia; ajuste de até −200 a +300 kcal | regra prática |
| Sem números para menor de 18, gestante, lactante, doença declarada ou quem pediu | cuidado do projeto |

## Treino (`app/logic.js`, `app/data.js`)

| Regra | Base |
|---|---|
| Série direta vale 1, indireta vale 0,5 | pelland-2025 |
| Cada músculo pelo menos duas vezes por semana | acsm-2026 |
| 1 a 3 repetições na reserva | robinson-2024, acsm-2026; o número de cada semana é regra prática |
| Primeiro repetições, depois carga | plotkin-2022; o tamanho do aumento é regra prática |
| Descanso acima de 60 s | singer-2024; 2 a 2,5 min nos pesados é regra prática |
| 6ª semana leve | regra prática; coleman-2024 mostra só que parar de vez não ajuda |
| Frequência máxima: 208 menos 0,7 vezes a idade | tanaka-2001; os cortes das zonas são convenção |
| 150 min de cardio por semana, intenso vale por dois | oms-2020 |
| XP, nível, "Vida" e recordes | jogo, regra prática |

## Alongamento (`app/along.js`)

| Regra | Base |
|---|---|
| Antes do treino, só em movimento | behm-2016, warneke-lohmann-2024 |
| 10 minutos por músculo por semana | ingram-2025 |
| Séries de 30 a 60 segundos | warneke-2025 |
| Depois do treino é opcional | afonso-2021-recuperacao |

## Trabalho noturno (`app/escala.js`)

| Regra | Base |
|---|---|
| Sono de 7 a 9 horas em 24, de uma vez ou em duas partes; cochilo antes do plantão | shriane-2023; o encaixe dos horários é regra prática |
| Folga no meio-termo: dormir das 3 h ao meio-dia | smith-eastman-2008, smith-fogg-eastman-2009 |
| Lanche da madrugada com 10% da energia | gupta-2019, gupta-2021, chellappa-2021, grant-2017 |
| Refeição leve antes do sono de dia | nogueira-2021, shriane-2023 |
| Último café 8 h 48 min antes da cama | gardiner-2023 |
| Treino logo depois de acordar | craven-2022 |
| Não dirigir com sono depois do plantão | lee-2015 |
| Contar ao médico que trabalha à noite | torquati-2018, torquati-2019 |

## Fichas que sustentam texto, não número

schumann-2022 (cardio não rouba músculo), henselmans-2022 (carboidrato antes do treino), hall-2019 e guia-alimentar-2014 (comida de verdade), taco-2011 (valores dos alimentos), afonso-2021-forca (musculação e flexibilidade), slanger-2016 (provas fracas sobre cochilo e luz), algharbi-2026 (exercício para quem faz turno), efsa-2015 (400 mg de cafeína por dia, citado só na tela de estudos).
