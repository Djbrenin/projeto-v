# Do zero ao app no iPhone, passo a passo

Para quem cuida do projeto e não programa. Faça na ordem. Os nomes dos botões do GitHub estão em inglês e podem mudar de lugar com o tempo.

Conferido na documentação em 30/12/2026. Ninguém percorreu estes passos neste projeto ainda: nada foi enviado ao GitHub.

**Palavras que aparecem aqui**

- **GitHub:** um site que guarda o projeto e o histórico de mudanças.
- **Repositório:** a pasta do projeto dentro do GitHub.
- **Pages:** a parte do GitHub que publica uma pasta como site, em um endereço `https`.
- **Actions:** robôs do GitHub que montam, testam e publicam sozinhos.
- **Etiqueta:** um selo de versão, como `v1.0.0`.

## 1. Decidir antes: público ou privado

| | Público | Privado |
|---|---|---|
| Quem vê o código e o histórico | qualquer pessoa | você e quem você convidar |
| Pages | de graça (conta GitHub Free) | precisa de plano pago (GitHub Pro ou acima) |
| Quem abre o app publicado | qualquer pessoa com o endereço | **também qualquer pessoa com o endereço** |

Fontes: [criar um site no Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) e [limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

Seus registros de treino **não** vão para o GitHub em nenhum dos dois casos: ficam no aparelho.

**Atenção antes de escolher público.** O histórico antigo do projeto tem, em dois arquivos de teste, um nome próprio ao lado de idade, altura e peso. Peça ao Claude: "rode a conferência de envio e me explique os achados". Você pode:

- enviar como está;
- pedir para limpar o histórico **antes do primeiro envio** (depois de enviado, não se reescreve);
- começar o repositório com uma foto só do projeto atual, sem o histórico.

Decida também a licença (veja `LICENCAS.md`). Dá para decidir depois; até lá ninguém tem permissão para reaproveitar o projeto.

## 2. Criar a conta no GitHub

1. Abra https://github.com/signup.
2. Digite e-mail, senha e nome de usuário. A senha é só sua: não mande para o Claude.
3. Confirme o e-mail.

O nome de usuário aparece no endereço do app.

## 3. Criar o repositório

1. No canto de cima, à direita, clique no **+** e depois em **New repository**.
2. **Repository name:** por exemplo `projeto-v`. Esse nome também aparece no endereço.
3. Escolha **Public** ou **Private** (item 1).
4. **Não marque** README, .gitignore nem license. O repositório precisa nascer vazio.
5. Clique em **Create repository**.

## 4. Ligar o GitHub ao Claude

Trabalhar com repositórios no Claude pede um plano pago do Claude (Pro, Max, Team ou acima).

1. Abra https://claude.ai/customize/connectors/integration-github.
2. Clique para conectar e, na página do GitHub, aprove o acesso.
3. Instale o **Claude GitHub App**: https://github.com/apps/claude/installations/new. Necessário para repositório privado e para o Claude enviar as mudanças.
4. Quando perguntar quais repositórios, escolha **Only select repositories** e marque só o `projeto-v`.

Fonte: [começar com o Claude Code na nuvem](https://code.claude.com/docs/en/web-quickstart).

## 5. Enviar o projeto

Peça ao Claude, com o seu usuário no lugar de `USUARIO`:

> Rode a conferência de envio e, se eu aprovar os achados, envie o ramo main para USUARIO/projeto-v.

"Ramo main" é a versão principal do projeto. O envio só acontece quando você pedir.

## 6. Ligar o Pages

1. No repositório, clique em **Settings** (Configurações).
2. À esquerda, clique em **Pages**.
3. Em **Build and deployment**, na opção **Source**, escolha **GitHub Actions**.
4. À esquerda, clique em **Environments** e depois em **github-pages**. Se não existir, clique em **New environment** e use exatamente esse nome.
5. Em **Deployment branches and tags** (ou **Deployment branches**), escolha **Selected branches and tags**.
6. Clique em **Add deployment branch or tag rule**. Deixe o tipo **Branch**, escreva `main` e clique em **Add rule** (se a regra `main` já existir, pule).
7. Clique de novo, escolha o tipo **Tag**, escreva `v*` e clique em **Add rule**.

Sem o passo 7, o GitHub recusa a publicação feita por etiqueta. Fonte: [ambientes de publicação](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

## 7. Publicar

1. Clique na aba **Actions**. Se o GitHub pedir para ligar os fluxos, confirme.
2. À esquerda, clique em **Publicar o app**.
3. Clique em **Run workflow**, deixe `main` e confirme.

Antes de publicar, o robô roda todos os testes. Pode demorar mais de uma hora. Bolinha verde: publicou. Bolinha vermelha: algo falhou e **nada mudou** no app publicado; copie o nome do passo que falhou e peça ajuda ao Claude.

Nas próximas versões, criar uma etiqueta `v1.0.1`, `v1.1.0` e assim por diante também publica.

O endereço aparece em **Settings > Pages**. Ele tem este formato:

```
https://USUARIO.github.io/projeto-v/
```

## 8. Instalar no iPhone

1. No **Safari**, abra o endereço.
2. Toque em **Compartilhar** (o quadrado com a seta para cima). Se não aparecer, toque antes no botão de menu ao lado do endereço.
3. Toque em **Adicionar à Tela de Início**. Se não achar, no fim da lista toque em **Editar Ações**.
4. Toque em **Adicionar**.
5. Abra pelo ícone uma vez, com internet. Depois funciona no modo avião.

## 9. Trazer os dados do endereço antigo

O iPhone guarda os dados separado para cada endereço. O app no endereço novo começa vazio. **Não apague o app antigo antes de conferir o novo.**

1. No app **antigo**, abra **Ajustes** (a engrenagem), depois **Backup**.
2. Toque em **Salvar arquivo de backup** e guarde em **Arquivos**. Ou toque em **Copiar backup** e cole em uma nota.
3. Abra o app **novo** pelo ícone da Tela de Início.
4. Na primeira tela, toque em **Já uso o V: trazer meus dados**. Se já passou dela, vá em **Ajustes > Backup**.
5. Escolha o arquivo ou cole o texto e toque em **Restaurar backup**.
6. Confira treinos, peso e água. Só então apague o ícone antigo.
7. Apague o arquivo ou a nota do backup, ou guarde em lugar só seu. Ele tem dados de saúde. **Nunca** o envie ao GitHub.

## Depois

- Quem já instalou vê "Nova versão pronta" e escolhe quando atualizar.
- Publicou algo errado? Peça ao Claude para desfazer com um commit novo e publicar uma versão nova.
- Repositório privado: o Actions tem uma cota mensal de minutos, e os testes completos gastam bastante. Confira em **Settings > Billing** da sua conta.
