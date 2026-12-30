# Projeto V

Um guia de treino, água, alimentação, alongamento e trabalho noturno, em português, com um boneco em 3D que mostra cada movimento. Feito para o iPhone e para funcionar sem internet. Sem fins lucrativos: sem anúncio, sem assinatura e sem conta.

| Hoje | Treino | Nutrição | Conversa com o V |
|---|---|---|---|
| ![Tela Hoje, com o boneco em 3D e o próximo passo do dia](documentos/fotos/hoje.jpg) | ![Série de agachamento, com os músculos usados em vermelho](documentos/fotos/treino.jpg) | ![Água do dia e botões de copo, caneca e garrafa](documentos/fotos/comida.jpg) | ![Conversa com o assistente V](documentos/fotos/conversa.jpg) |

As fotos usam uma pessoa inventada.

## Aviso de saúde

**O app é um guia. Ele não substitui médico, nutricionista, fisioterapeuta nem profissional de educação física.** Antes de começar a treinar ou mudar a alimentação, converse com um profissional, principalmente se você tem doença, lesão, está grávida, toma remédio ou tem menos de 18 anos.

Emergência: ligue **192** (SAMU). Sofrimento emocional: **CVV 188**.

## Para quem é

Para quem quer um roteiro simples do dia: quem está começando ou já treina musculação sem hormônios, e também quem trabalha à noite ou em escala (12x36, 6x1, 5x2, 24x48 e outras).

## O que ele faz

- Mostra o próximo passo do dia.
- Guia a musculação série por série, com descanso e sugestão de carga.
- Mostra os exercícios e alongamentos no boneco em 3D.
- Sugere metas de água, calorias e proteína, com alimentos da tabela brasileira TACO.
- Reorganiza sono, comida, café e treino para quem trabalha à noite.
- O V é um assistente que responde dentro do próprio aparelho, com regras escritas para este app.
- Lista os estudos usados em Ajustes > Base científica, com o quanto de cada um foi lido.

## Seus dados

Ficam só no seu aparelho. Não há servidor nem cadastro. Se você apagar o app, os registros vão junto: guarde uma cópia de segurança em Ajustes > Backup, de vez em quando. O arquivo de backup tem dados de saúde; não mande para ninguém.

Dentro do Claude existe uma ajuda extra opcional. Ela não faz parte do app instalado no iPhone.

## Como pôr no iPhone

O app precisa estar em um endereço na internet (um endereço que começa com `https`). O passo a passo completo, com o que clicar, está em [documentos/GITHUB.md](documentos/GITHUB.md).

Com o endereço em mãos:

1. Abra o endereço no **Safari**.
2. Toque em **Compartilhar** (o quadrado com a seta para cima).
3. Toque em **Adicionar à Tela de Início** e depois em **Adicionar**.
4. Abra uma vez pelo ícone, com internet. Depois disso funciona no modo avião.

Instale antes de preencher o perfil: o ícone da Tela de Início guarda os dados separado do Safari.

## Como abrir no computador

Precisa do [Python](https://www.python.org/) 3.10 ou mais novo. Nesta pasta, digite (no Windows, `py` no lugar de `python3`):

```
python3 ferramentas/build.py
python3 -m http.server 8000 -d entrega/projeto-v
```

O primeiro comando monta o app. O segundo liga um pequeno servidor no seu computador. Depois abra `http://localhost:8000` no navegador.

## O que não foi testado ou tem limite

- **Não foi testado em um iPhone de verdade.** Os testes rodam em um navegador no computador, que imita o tamanho da tela. Velocidade, bateria e detalhes do Safari podem ser diferentes.
- **Não foi testado com a pulseira Huawei.** O caminho descrito no app segue o que a pulseira anuncia, mas ninguém conectou uma.
- O Safari não deixa sites usarem Bluetooth. Para ver os batimentos ao vivo é preciso outro navegador (o Bluefy).
- Um app instalado pela internet não toca alarme sozinho. Os lembretes vão para o Calendário do iPhone.
- A versão como aplicativo nativo (pasta `ios-nativo/`) nunca foi compilada.
- Os números de saúde são estimativas. Eles não são medida do seu corpo.

## Créditos

- Alimentos: Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição, NEPA/UNICAMP, 2011. Planilhas organizadas a partir do projeto taco-api, de Raul de Melo.
- Corpo do boneco: malha base do MakeHuman (domínio público, CC0).
- Fontes: Barlow e Saira Condensed (licença aberta OFL).

Detalhes em [LICENCAS.md](LICENCAS.md). O dono do projeto ainda não escolheu a licença do projeto em si.

## Quer ajudar ou avisar um problema?

Leia [CONTRIBUINDO.md](CONTRIBUINDO.md). Quem programa começa pelo [LEIA-ME.md](LEIA-ME.md).
