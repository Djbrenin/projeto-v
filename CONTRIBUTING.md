# Como ajudar

Toda ajuda é bem-vinda, mesmo sem saber programar. Avisar um erro já ajuda muito.

O Projeto V foi feito pensando em guiar as pessoas e nunca vai substituir um profissional. Toda mudança precisa respeitar isso: o app orienta, mostra a fonte e manda procurar ajuda quando é caso de ajuda.

## Antes de tudo: não cole dados pessoais

O que você escreve no GitHub pode ser visto por outras pessoas. Nunca cole:

- o arquivo ou o texto do **backup** do app;
- peso, doença, remédio, lesão ou qualquer dado de saúde seu ou de outra pessoa;
- nome completo, e-mail, telefone, endereço ou senha;
- foto da tela que mostre algum desses dados.

Precisa mostrar um problema? Invente uma pessoa ("tem 30 anos e 70 kg") ou cubra os dados na foto. Colou sem querer: apague o quanto antes e avise o dono. Apagar pode não remover todas as cópias.

## Avisar um problema

No GitHub, abra a aba **Issues** (é a lista de assuntos), toque em **New issue** e escolha um modelo:

- **Defeito**: algo não funciona ou aparece errado.
- **Ideia**: algo que você gostaria que existisse.
- **Erro de saúde**: um número, conselho ou explicação que parece errado ou perigoso. Tem prioridade.

Se você está passando mal agora, não escreva aqui: ligue 192. Sofrimento emocional: CVV 188.

## Mudar o código

Um **pedido de mudança** (em inglês, pull request) é uma proposta de alteração que o dono pode aceitar ou não.

1. Faça uma cópia do projeto na sua conta (botão **Fork**) e crie um **ramo**, que é uma linha de trabalho separada, com nome curto.
2. Mude o código em `app/`. O guia de quem programa é o [documentos/PROGRAMAR.md](documentos/PROGRAMAR.md).
3. Construa e teste:
   ```
   python3 ferramentas/build.py
   python3 testes/rodar.py rapido
   python3 ferramentas/confere_envio.py
   ```
4. Faça **commits** (cada um é uma foto das mudanças) pequenos, com a mensagem em português.
5. Abra o pedido de mudança e preencha o modelo.

Regras:

- Texto que a pessoa lê: português do Brasil, frases curtas, sem jargão.
- O app funciona sem internet, guarda os dados só no aparelho e não tem chave de acesso no código.
- Mudou um número de saúde? Precisa de fonte em `pesquisa/` (veja `pesquisa/README.md`).
- Não afrouxe um teste para ele passar.
- Não edite à mão os arquivos gerados: `app/body.js`, `app/malha.js`, `app/thumbs.js`, `app/ia_base.js`, `app/alim.js`.

## Versões

Cada versão publicada tem um número `vMAIOR.MENOR.CONSERTO`. Quem cria a versão é quem cuida do projeto, não quem envia a mudança.

## Licença das contribuições

O projeto ainda não tem licença escolhida (veja [LICENCAS.md](LICENCAS.md)). Até o dono escolher, combine com ele antes de enviar um trabalho grande.
