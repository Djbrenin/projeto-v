# Versões

Tudo o que mudou, da mais nova para a mais antiga. Cada versão tem uma etiqueta no git e um pacote em [Releases](https://github.com/Djbrenin/projeto-v/releases), com o app pronto para baixar.

O número é `MAIOR.MENOR.CONSERTO`:

- **MAIOR:** muda o jeito de usar ou pede um passo seu para não perder dados.
- **MENOR:** traz algo novo.
- **CONSERTO:** só corrige.

Os números com `#` são os do [histórico de erros](documentos/ERROS.md).

## [3.1.0] 30/12/2026: casa no GitHub

### No app
- Ajustes mostra a versão do app e o que mudou nas últimas versões.
- Nova tela Sobre o projeto: é um guia, não coleta dados, é feito com inteligência artificial, para aprender, e sem fins lucrativos.
- O aviso de saúde ficou mais claro: o app não substitui nenhum profissional de saúde.

### No projeto
- O projeto passa a morar no GitHub, com versões anteriores, histórico de erros e plano das próximas.
- `ferramentas/versao.py` abre e confere cada versão: número, texto deste arquivo, erros e testes têm que bater.
- Os testes rodam sozinhos a cada envio, e cada etiqueta nova gera um pacote para baixar.

## [3.0.1] 30/12/2026: o V entende melhor o dia a dia

### No app
- O V responde "o que eu fiz ontem", diz se um exercício está evoluindo e monta um treino mais leve.
- Sanduíche e vitamina de fruta entram inteiros no registro da refeição.
- Choque elétrico e agressão de parente passam a mostrar o telefone de ajuda (#54).

## [3.0.0] 30/12/2026: visual novo e V assistente

### No app
- Telas mais limpas: uma janela por tela, menos rolagem e avatar maior.
- A série inteira cabe na tela, com o botão de concluir sempre à vista (#50).
- As folhas seguem o dedo, os números contam e o músculo acende a cada série.
- O V registra treino, cardio, refeição e peso pela conversa, sempre com Desfazer.
- O V lembra gostos, muda o plano, monta o dia e a semana e explica os números da tela.
- No computador, o menu fica na lateral.

### No projeto
- Agentes de visual e de git, licenças conferidas e guia do GitHub.

## [2.1.0] 30/12/2026: conversa com o V e 45 erros corrigidos

### No app
- O V conversa sem internet, com base em 103 fichas de estudo, e mostra a fonte.
- Emergência (192) e CVV (188) ficam fixos no topo da conversa.
- A primeira tela aparece antes do avatar e abre mais rápido.
- O cardio continua depois de fechar o app, e a atualização só entra com o seu toque.
- 45 erros corrigidos (#1 a #45), 15 deles graves.

### No projeto
- Pasta organizada, biblioteca de estudos, suíte de testes e sete agentes.
- `ios-nativo/`: base para virar aplicativo da App Store, ainda sem compilar.

## [2.0.0] 29/12/2026: a Forja vira Projeto V

### No app
- Guia V, com o próximo passo do dia.
- Água, alimentação com a tabela TACO e alongamentos.
- Caminho para quem trabalha à noite ou em escala.
- Corpo novo do avatar, com músculos, luz e reações.
- Braço e corpo do avatar deixam de girar de um jeito estranho (#46).

## [1.0.0] 29/12/2026: Forja, a primeira versão

### No app
- Treino progressivo para quem treina sem hormônios, com sugestão de carga.
- Janela de status no estilo de RPG.
- Avatar em 3D mostrando os exercícios.
- Funciona sem internet, instalado pelo Safari.
