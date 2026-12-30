<p align="center">
  <img src="documentos/fotos/capa.jpg" alt="Projeto V: um guia de treino, água, alimentação e trabalho noturno para iPhone, com avatar 3D. Feito com inteligência artificial, sem fins lucrativos, não coleta dados e não substitui nenhum profissional de saúde." width="100%">
</p>

<p align="center">
  <a href="https://github.com/Djbrenin/projeto-v/releases"><img alt="Versão mais nova" src="https://img.shields.io/github/v/release/Djbrenin/projeto-v?label=vers%C3%A3o&color=0b7285"></a>
  <a href="https://github.com/Djbrenin/projeto-v/actions/workflows/testes.yml"><img alt="Resultado dos testes" src="https://github.com/Djbrenin/projeto-v/actions/workflows/testes.yml/badge.svg?branch=main"></a>
  <img alt="Feito com inteligência artificial" src="https://img.shields.io/badge/feito_com-intelig%C3%AAncia_artificial-6741d9">
  <img alt="Sem fins lucrativos" src="https://img.shields.io/badge/sem-fins_lucrativos-2b8a3e">
  <img alt="Não coleta dados" src="https://img.shields.io/badge/n%C3%A3o-coleta_dados-1864ab">
  <img alt="Funciona sem internet" src="https://img.shields.io/badge/funciona-sem_internet-495057">
</p>

# Projeto V

<h3 align="center">Feito pensando em guiar as pessoas. Nunca vai substituir um profissional.</h3>

> [!IMPORTANT]
> ### Leia antes
>
> | | |
> |---|---|
> | **É só um guia** | Foi feito para guiar, e **nunca vai substituir um profissional de saúde**: médico, nutricionista, psicólogo, fisioterapeuta, enfermeiro ou educador físico. Não faz diagnóstico e não receita. |
> | **Não coleta dados** | Não há servidor, cadastro nem medição de uso. O que a pessoa registra fica só no aparelho dela. |
> | **Feito com inteligência artificial** | O código, os textos e as telas foram feitos com o Claude, da Anthropic, guiado por uma pessoa, [Djbrenin](https://github.com/Djbrenin). A IA erra: por isso há testes, fontes e um [histórico de erros](documentos/ERROS.md) aberto. |
> | **Feito para aprender** | Nasceu para estudar como se constrói um sistema com IA, do começo ao fim. |
> | **Sem fins lucrativos** | Não tem anúncio, venda nem assinatura. Ninguém ganha dinheiro com ele. |
>
> Este projeto não é da Anthropic, e ela não é responsável por ele.

**O que é:** um app para iPhone, em português, que guia treino, água, comida, alongamento e a rotina de quem trabalha à noite. Um avatar em 3D mostra cada movimento, e o assistente V conversa com você. Funciona sem internet, e seus dados ficam só no seu aparelho.

<p align="center"><img src="documentos/fotos/movimentos.gif" alt="Avatar em 3D fazendo agachamento, supino e remada, com os músculos usados em vermelho" width="100%"></p>

## Aviso de saúde

> [!WARNING]
> Converse com um profissional de saúde antes de começar a treinar ou mudar a alimentação, principalmente se você tem doença, lesão, está grávida, toma remédio ou tem menos de 18 anos. Se o app e o profissional disserem coisas diferentes, **vale o profissional**.
>
> Emergência: **192** (SAMU). Sofrimento emocional: **188** (CVV).

## Veja o app

| Hoje | Treino | Nutrição | Conversa com o V |
|---|---|---|---|
| ![Tela Hoje, com o avatar em 3D e o próximo passo do dia](documentos/fotos/hoje.jpg) | ![Série de agachamento, com os músculos usados em vermelho](documentos/fotos/treino.jpg) | ![Água e refeições do dia](documentos/fotos/comida.jpg) | ![Conversa com o assistente V](documentos/fotos/conversa.jpg) |

As fotos usam uma pessoa inventada.

## O que ele faz

| | |
|---|---|
| **Hoje** | Mostra um passo de cada vez, do acordar ao dormir. |
| **Treino** | Guia série por série, com descanso, carga sugerida e o avatar fazendo o exercício. |
| **Nutrição** | Metas de água, calorias e proteína, com alimentos da tabela brasileira TACO. |
| **Trabalho à noite** | Reorganiza sono, comida, café e treino para escalas como 12x36. |
| **V, o assistente** | Responde, registra o que você conta e muda o plano. Roda dentro do aparelho. |
| **Base científica** | Mostra os estudos por trás das contas e o quanto de cada um foi lido. |

## Seus dados

- Ficam **só no seu aparelho**. O app não envia nada para ninguém, e funciona sem internet.
- Se você apagar o app, os registros vão junto. Guarde uma cópia em Ajustes > Backup, de vez em quando.
- O arquivo de backup tem dados de saúde. Não mande para ninguém.
- Quem hospeda o endereço do app pode registrar que ele foi aberto, como em qualquer site. Seus registros não passam por lá.
- Dentro do Claude existe uma ajuda extra, que vem desligada e não funciona no app instalado. Só se a pessoa ligar, a pergunta dela vai para o Claude responder.

## Como instalar no iPhone

1. Abra o endereço do app no **Safari**.
2. Toque em **Compartilhar** (o quadrado com a seta para cima).
3. Toque em **Adicionar à Tela de Início** e em **Adicionar**.
4. Abra pelo ícone uma vez com internet. Depois funciona no modo avião.

Ainda não tem o endereço? O [passo a passo](documentos/GITHUB.md) mostra como colocar o app no ar, do zero.

## Onde está cada coisa

Cada pasta tem uma explicação dentro dela.

| Quero... | Onde |
|---|---|
| baixar o app ou uma versão antiga | [Releases](https://github.com/Djbrenin/projeto-v/releases) |
| saber o que mudou em cada versão | [CHANGELOG.md](CHANGELOG.md) |
| ver como o app era e como ficou | [documentos/EVOLUCAO.md](documentos/EVOLUCAO.md) |
| ver os erros que já aconteceram | [documentos/ERROS.md](documentos/ERROS.md) |
| saber o que vem depois | [ROADMAP.md](ROADMAP.md) |
| entender como uma ideia vira versão | [documentos/EVOLUIR.md](documentos/EVOLUIR.md) |
| ler os estudos usados | [pesquisa/](pesquisa) |
| ver o código do app | [app/](app) |
| programar | [documentos/PROGRAMAR.md](documentos/PROGRAMAR.md) |
| conhecer os agentes de IA que trabalham aqui | [agentes/](agentes) |

## O que ainda não foi testado

- **iPhone de verdade.** Os testes usam um navegador no computador, que imita o tamanho da tela.
- **Pulseira Huawei.** O caminho está pronto, mas ninguém conectou uma. No Safari, sites não podem usar Bluetooth: é preciso o navegador Bluefy.
- **Aplicativo da App Store.** A base está em [ios-nativo/](ios-nativo), sem compilar.

## Quer ajudar?

Avisar um erro já ajuda muito: [abra um aviso](https://github.com/Djbrenin/projeto-v/issues/new/choose). Não cole dados de saúde nem o backup do app. Para mudar o código, leia [CONTRIBUTING.md](CONTRIBUTING.md).

## Créditos e licença

- Alimentos: Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição, NEPA/UNICAMP, 2011. Planilhas do projeto taco-api, de Raul de Melo (MIT).
- Corpo do avatar: malha base do MakeHuman (domínio público, CC0).
- Letras: Barlow e Saira Condensed (licença aberta OFL).

Detalhes em [LICENCAS.md](LICENCAS.md). **O projeto em si ainda não tem licença:** dá para ver e estudar o código, mas peça antes de reaproveitar.
