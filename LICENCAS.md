# Licenças

Uma **licença** é o papel que diz o que os outros podem fazer com um trabalho. Este arquivo lista o que o Projeto V usa de outras pessoas e explica a escolha que falta fazer.

Conferido em 30/12/2026. Isto é um resumo para o dono do projeto, não um parecer de advogado.

## A licença do próprio projeto: ainda não escolhida

Sem um arquivo `LICENSE`, a regra geral é "todos os direitos reservados": mesmo com o código à vista, ninguém ganha permissão para copiar, mudar ou distribuir. No GitHub público, outras pessoas ainda podem ver e fazer uma cópia dentro do próprio GitHub (Fork), porque isso está nos termos do site.

| Escolha | O que os outros podem fazer | Quando faz sentido |
|---|---|---|
| **Nenhuma** | Só olhar. Para usar, precisam pedir a você. | Você ainda não decidiu. Dá para escolher uma depois. |
| **MIT** | Quase tudo, inclusive vender e fechar o código, desde que mantenham seu nome e o texto da licença. | Você quer que o máximo de gente aproveite, sem exigências. |
| **GPL** (versão 3) | Usar, mudar e até vender, mas quem distribuir uma versão modificada tem de abrir o código dela também, sob GPL. | Você quer que as melhorias continuem abertas. Atenção: há conflito conhecido entre a GPL e as regras da loja da Apple; confira antes de pensar em App Store. |
| **Sem uso comercial** (por exemplo PolyForm Noncommercial) | Usar e mudar para fins não comerciais. Vender, não. | Combina com "sem fins lucrativos". Não é considerada "código aberto" no sentido oficial, e "comercial" às vezes gera dúvida. |

Dois cuidados:

- Uma licença dada vale para quem já recebeu aquela versão. Você pode mudar nas próximas versões, mas não retira o que já saiu.
- A licença escolhida vale para o que é do projeto. O que veio de fora (abaixo) continua com a licença de origem.

## O que vem de fora e vai dentro do app

| O que | Uso | Licença | Situação |
|---|---|---|---|
| MakeHuman, malha base e formas do corpo | o boneco em 3D | CC0 1.0 (domínio público) | Confirmado, em `dados/avatar/makehuman/LICENSE.ASSETS.md` e na página do projeto. O programa MakeHuman é AGPL, mas o código dele não está aqui. |
| Fonte Barlow | letras do app | SIL Open Font License 1.1 (OFL) | Confirmado, em `ferramentas/fontes/LICENCA-Barlow.txt` |
| Fonte Saira Condensed | títulos e números | OFL 1.1 | Licença confirmada. **Uso do nome não confirmado**, veja abaixo. |
| TACO, a tabela de alimentos (NEPA/UNICAMP, 4ª edição, 2011) | calorias e nutrientes | A publicação permite reprodução total ou parcial com a fonte citada | Confirmado no [PDF da NEPA](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf). O texto não fala em mudança nem em venda: para uso comercial, pergunte à NEPA. |
| taco-api (Raul de Melo), as planilhas organizadas da TACO | origem dos `.csv` em `dados/taco/` | MIT, para o trabalho dele | Confirmado, em `dados/taco/LICENCA-taco-api.md`. A MIT não muda as condições da tabela original. |

### Dois pontos das fontes para resolver

1. A Saira reserva o nome "Saira". A OFL diz que uma versão modificada não pode usar o nome reservado, e a [pergunta 2.6 do guia oficial](https://openfontlicense.org/ofl-faq/) conta a retirada de letras como modificação. As fontes daqui são versões com menos letras e continuam chamadas "Saira Condensed". Saídas: usar o arquivo completo sem mudar (o app fica maior), trocar o nome da versão reduzida ou pedir autorização aos autores.
2. A OFL pede que o aviso de autoria e a licença acompanhem cada cópia. O app pronto cita a OFL, mas não leva o texto dela. Falta incluir os dois arquivos `LICENCA-*.txt` em `entrega/projeto-v/`.

## O que só vai na versão nativa (`ios-nativo/`, nunca compilada)

| O que | Licença, segundo o `package-lock.json` |
|---|---|
| Capacitor (núcleo, iOS, linha de comando, arquivos, notificações, compartilhar) | MIT |
| `@capacitor-community/bluetooth-le` e `keep-awake` | MIT |
| `@capacitor/synapse` | ISC |
| `@capgo/capacitor-health` | MPL-2.0: se você mudar os arquivos dele, precisa abrir essas mudanças |

As demais peças trazidas pelo npm aparecem lá como MIT, ISC, BlueOak-1.0.0, Unlicense, Apache-2.0 e 0BSD. Os textos de cada uma não foram revisados um a um.

## Ferramentas usadas para construir e testar (não vão dentro do app)

| Ferramenta | Licença |
|---|---|
| esbuild | MIT |
| Playwright | Apache-2.0 |
| Pillow | MIT-CMU |
| NumPy | BSD-3-Clause e outras permissivas |
| Blender (`bpy`), para refazer o corpo | GPL; usar o programa não põe o resultado sob GPL |

## Estudos citados

O app cita estudos e diretrizes (lista em `pesquisa/`). Os artigos pertencem aos autores e às revistas. O projeto guarda referência, link e um resumo com palavras próprias, sem copiar o texto. As fichas não foram revisadas uma a uma para conferir isso: **não confirmado**.

## Desenhos do próprio projeto

Ícones, telas de abertura, poses, animações e interface foram feitos para o Projeto V. Não há registro de origem externa; **não confirmado** além disso.
