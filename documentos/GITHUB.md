# Do GitHub ao iPhone, passo a passo

Para quem cuida do projeto e não programa. Os nomes dos botões do GitHub estão em inglês e podem mudar de lugar com o tempo.

O projeto mora em https://github.com/Djbrenin/projeto-v. Ele é público: qualquer pessoa vê o código e o histórico. Seus registros de treino **não** vão para lá: ficam no seu aparelho.

**Estado:** os passos 1 e 2 ainda não foram percorridos neste projeto. O passo 3 não foi testado em um iPhone de verdade.

## 1. Dar um endereço ao app

O iPhone só instala um app da web que tenha endereço. O **Pages** é a parte do GitHub que faz isso, de graça em repositório público.

1. Abra https://github.com/Djbrenin/projeto-v/settings/pages.
2. Em **Build and deployment**, na opção **Source**, escolha **GitHub Actions**.
3. À esquerda, clique em **Environments** e depois em **github-pages**. Se não existir, clique em **New environment** e use exatamente esse nome.
4. Em **Deployment branches and tags**, escolha **Selected branches and tags**.
5. Clique em **Add deployment branch or tag rule**, deixe o tipo **Branch**, escreva `main` e confirme (se já existir, pule).
6. Repita com o tipo **Tag** e escreva `v*`. Sem isso, o GitHub recusa a publicação feita por etiqueta.

Fontes: [criar um site no Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) e [ambientes de publicação](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

## 2. Publicar

1. Abra https://github.com/Djbrenin/projeto-v/actions e, à esquerda, clique em **Publicar o app**.
2. Clique em **Run workflow**, deixe `main` e confirme.

O robô roda todos os testes antes. Pode passar de uma hora.

- **Bolinha verde:** publicou. O endereço é `https://djbrenin.github.io/projeto-v/`.
- **Bolinha vermelha:** algo falhou e **nada mudou** no app publicado. Copie o nome do passo que falhou e peça ajuda ao Claude.

Depois disso, cada versão nova é publicada sozinha.

## 3. Instalar no iPhone

1. No **Safari**, abra o endereço.
2. Toque em **Compartilhar** (o quadrado com a seta para cima). Se não aparecer, toque antes no botão de menu ao lado do endereço.
3. Toque em **Adicionar à Tela de Início**. Se não achar, no fim da lista toque em **Editar Ações**.
4. Toque em **Adicionar**.
5. Abra pelo ícone uma vez, com internet. Depois funciona no modo avião.

## 4. Trazer os dados de outro endereço

O iPhone guarda os dados separados para cada endereço. O app no endereço novo começa vazio. **Não apague o app antigo antes de conferir o novo.**

1. No app **antigo**, abra **Ajustes** (a engrenagem), depois **Backup**.
2. Toque em **Salvar arquivo de backup** e guarde em **Arquivos**. Ou toque em **Copiar backup** e cole em uma nota.
3. Abra o app **novo** pelo ícone da Tela de Início.
4. Na primeira tela, toque em **Já uso o V: trazer meus dados**. Se já passou dela, vá em **Ajustes > Backup**.
5. Escolha o arquivo ou cole o texto e toque em **Restaurar backup**.
6. Confira treinos, peso e água. Só então apague o ícone antigo.
7. Apague o arquivo ou a nota do backup. Ele tem dados de saúde. **Nunca** o envie ao GitHub.

## 5. No dia a dia

- **Achou um erro ou teve uma ideia:** abra uma [Issue](https://github.com/Djbrenin/projeto-v/issues/new/choose).
- **Quer mudar algo com o Claude:** peça, por exemplo, "use o agente coordenador para resolver a tarefa 3 do GitHub".
- **Quer lançar uma versão:** o caminho está em [EVOLUIR.md](EVOLUIR.md).
- **Quem já instalou** vê "Nova versão pronta" e escolhe quando atualizar.
- **Publicou algo errado:** não apague a versão. Peça ao Claude para corrigir e lançar a seguinte.

## Usar outro lugar em vez do Pages

A pasta de dentro do `projeto-v-app.zip`, que está em cada [versão](https://github.com/Djbrenin/projeto-v/releases), é o app pronto. Dá para colocar em qualquer hospedagem com `https`.
