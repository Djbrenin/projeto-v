# Projeto V: regras para quem trabalha aqui com o Claude

O Projeto V foi feito pensando em guiar as pessoas e **nunca vai substituir um profissional**. Feito com inteligência artificial, para aprender, sem fins lucrativos. Não coleta dados.

Comece por [documentos/PROGRAMAR.md](documentos/PROGRAMAR.md) e, para lançar versão, [documentos/EVOLUIR.md](documentos/EVOLUIR.md).

## Sempre

- Texto que a pessoa lê: português do Brasil, frases curtas, sem jargão, sem emoji e sem travessão longo.
- O app funciona sem internet, guarda os dados só no aparelho e não tem chave de acesso no código.
- Número de saúde só entra com fonte em `pesquisa/`. Referência de memória não vale.
- Urgência vem antes de qualquer resposta do V: 192 e 188 não podem sumir.
- Menor de 18 anos, gestante e doença declarada não recebem meta de caloria.
- Erro confirmado entra em `documentos/ERROS.md` com o teste que o vigia. Não afrouxe teste para passar.
- O topo do `README.md` mantém em destaque: é só um guia, não coleta dados, feito com IA, feito para aprender, sem fins lucrativos.

## Antes de enviar

```
python3 ferramentas/build.py
python3 testes/rodar.py rapido
python3 ferramentas/versao.py confere
python3 ferramentas/confere_envio.py
```

Mudou tela ou conversa: rode também `python3 testes/rodar.py essencial`. Antes de lançar versão: `python3 testes/rodar.py tudo`.

## Só o dono decide

Lançar versão (o botão em Actions), publicar o app, licença, tornar privado e responder a outras pessoas.

## Agentes

As definições estão em `agentes/`, e as prontas para uso em `.claude/agents/`. O coordenador divide o trabalho e junta as partes.
