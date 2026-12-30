# Como o projeto evolui

O caminho de uma ideia até virar versão. Vale para pessoas e para os agentes de IA.

```mermaid
flowchart LR
  A[Ideia ou erro] --> B[Tarefa nas Issues]
  B --> C[Ramo de trabalho]
  C --> D[Teste que falha]
  D --> E[Mudança]
  E --> F[Pedido de mudança]
  F --> G[Testes automáticos]
  G --> H[Versão nova]
  H --> I[App para baixar]
```

## Palavras do GitHub, em português

| Palavra | O que é |
|---|---|
| Issue | uma tarefa ou um aviso de erro |
| Milestone | a versão em que a tarefa vai entrar |
| Branch (ramo) | uma cópia para trabalhar sem mexer na principal |
| Commit | uma foto das mudanças, com um recado |
| Pull request | o pedido para juntar um ramo à principal |
| Tag (etiqueta) | o selo com o número da versão |
| Release | a página da versão, com o app para baixar |
| Actions | os robôs que testam e publicam |

## Passo a passo

1. **Registrar.** Erro ou ideia vira uma Issue, com a versão em que deve entrar. Erro confirmado entra também em [ERROS.md](ERROS.md).
2. **Separar.** Crie um ramo com nome curto, como `conserto-cronometro`.
3. **Provar antes.** Escreva o teste que falha. No V, escreva as frases da prova antes de mexer nas regras.
4. **Mudar.** Uma coisa por vez, com commits pequenos em português.
5. **Conferir.**
   ```
   python3 ferramentas/build.py
   python3 testes/rodar.py rapido
   python3 ferramentas/confere_envio.py
   ```
6. **Pedir para juntar.** Abra o pull request. Os testes de navegador rodam sozinhos. Só junta se tudo passar.
7. **Abrir a versão.** O comando muda o número e abre o texto em [CHANGELOG.md](../CHANGELOG.md):
   ```
   python3 ferramentas/versao.py nova 3.2.0 "no iPhone de verdade"
   ```
   Escreva o que mudou, em linguagem simples. A parte "No app" aparece dentro do app, em Ajustes.
8. **Provar e arquivar.** Com tudo juntado na principal:
   ```
   python3 ferramentas/versao.py confere
   python3 testes/rodar.py tudo
   git clone -b versoes https://github.com/Djbrenin/projeto-v ../versoes
   python3 ferramentas/versao.py arquiva ../versoes
   ```
   Envie a principal e o ramo `versoes`.
9. **Lançar.** No GitHub, abra [Actions, Lançar versão](https://github.com/Djbrenin/projeto-v/actions/workflows/lancar.yml) e clique em **Run workflow**. O robô testa, cria a etiqueta e a página da versão e, com o Pages ligado, publica o app. Esse clique é só do dono.

Quem usa o Claude Code não precisa digitar nada disso: peça "use o agente git para lançar a versão 3.2.0" e faça só o clique do passo 9.

## Que número usar

| Mudou | Exemplo | Sobe |
|---|---|---|
| Só consertos | 3.1.0 para 3.1.1 | o último |
| Algo novo | 3.1.1 para 3.2.0 | o do meio |
| Um passo é necessário para não perder dados, ou muda o jeito de usar | 3.2.0 para 4.0.0 | o primeiro |

## O que nunca se faz

- Apagar um erro do histórico ou afrouxar um teste para ele passar.
- Mudar número de saúde sem fonte em [pesquisa/](../pesquisa).
- Enviar backup, dado de saúde, senha ou nome completo.
- Reescrever o que já foi enviado.

## Se uma versão sair com problema

Não apague a versão. Registre o erro, corrija e lance a seguinte. Quem usa pode voltar baixando a anterior no [arquivo das versões](https://github.com/Djbrenin/projeto-v/tree/versoes).
