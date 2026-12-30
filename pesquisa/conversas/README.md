# Base de conversas do V

Aqui ficam as perguntas que as pessoas fazem e as respostas da IA local. `ferramentas/ia_base.py` junta estes arquivos com as fichas de `../estudos/` e gera `app/ia_base.js`.

As perguntas e respostas foram escritas com a ajuda do Claude Opus 5.6. Toda afirmação de saúde aponta para uma ficha. O que é escolha do projeto leva `X: regra`, e o app mostra isso.

## Formato

```
## id-da-resposta
T: título curto
P: jeito de perguntar | outro jeito | outro
R: resposta, com até 400 letras
S: resposta para quem não vê números (só se R tiver kcal, gramas, litros ou peso)
Q: o porquê, quando a pessoa pergunta "por quê?"
F: fichas de estudos, separadas por vírgula
X: regra
A: acao:valor = texto do botão
H: complemento com os dados da pessoa
C: quem recebe outra resposta (supl, jejum, adulto, peso)
V: respostas parecidas
Fn: função do app que responde (em sistema.md)
```

O gerador para se uma resposta não tiver fonte nem `X: regra`, se passar de 400 letras, se citar ficha que não existe ou se um estudo de `CIENCIA` ficar de fora.
Perguntas de `testes/ia_frases.json` não entram aqui: elas servem de prova.
