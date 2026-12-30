# Projeto V

App em português que guia treino de musculação, cardio, água, alimentação, alongamento e trabalho noturno, com avatar 3D próprio. Funciona sem internet no iPhone. Sem fins lucrativos. É um guia: não substitui médico, nutricionista, fisioterapeuta nem profissional de educação física.

## Comandos

```
python3 ferramentas/build.py            constrói em entrega/ (o app pronto é entrega/projeto-v/)
python3 testes/rodar.py rapido          testes sem navegador, menos de 2 min
python3 testes/rodar.py essencial       os que não podem falhar antes de lançar uma versão
python3 testes/rodar.py tudo            constrói e roda todos, um por vez
python3 testes/rodar.py lista           nomes dos testes; dá para rodar um só: rodar.py frame
python3 ferramentas/indice_pesquisa.py  confere as fichas de estudo e refaz o índice
python3 ferramentas/ia_base.py          refaz a base da IA do V a partir de pesquisa/
python3 ferramentas/confere_envio.py    procura segredo e dado pessoal antes de enviar ao GitHub
```

No Windows, troque `python3` por `py`.

## Do que precisa

- Construir: só Python 3.10 ou mais novo. Opcional: `npm install --no-save esbuild@0.28.2` deixa o app uns 40 KB menor.
- Testes rápidos: também o Node 20 ou mais novo.
- Testes de navegador, ícone, miniaturas e fotos do avatar: `pip install playwright pillow` e `playwright install chromium`.
- Refazer o corpo do avatar: `numpy`, e `bpy` (o Blender como biblioteca) nos passos 2 e 3. Veja `dados/README.md`.

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `app/` | código do app, em JavaScript puro |
| `ferramentas/` | construção, ícone, miniaturas, tabela de alimentos, fontes, corpo do avatar (`avatar/`) e folhas de foto (`conferencia/`) |
| `testes/` | testes; o que eles gravam vai para `testes/saida/`, fora do git |
| `dados/` | origem do avatar e da tabela TACO |
| `pesquisa/` | uma ficha por estudo, índice e a origem de cada regra |
| `documentos/` | arquitetura, decisões e histórico |
| `agentes/` | o que cada agente faz; as mesmas definições estão em `.claude/agents/` para o Claude Code |
| `ios-nativo/` | projeto Capacitor para virar aplicativo de verdade no iPhone; precisa de um Mac com Xcode e nunca foi compilado |
| `entrega/` | resultado da construção, fora do git |

Para pôr no iPhone, siga `app/LEIA-ME.txt`, que também vai dentro do zip.

## Git e versões

- O repositório tem uns 23 MB. O que mais pesa: `dados/avatar/low.npz` (9,4 MB), os PNG do avatar (7,5 MB) e a malha do MakeHuman. Nada passa de 20 MB.
- Versão é `vMAIOR.MENOR.CONSERTO`. MAIOR: os dados ou o backup antigo param de funcionar sem um passo da pessoa. MENOR: função nova. CONSERTO: só correção.
- Quem lança a versão é o botão **Lançar versão**, em Actions no GitHub. Ele cria a etiqueta e, com o Pages ligado, publica o app. Antes de qualquer envio: `python3 ferramentas/confere_envio.py`.
- O que já foi enviado não se reescreve.

## Agentes

Abra esta pasta no Claude Code e chame pelo nome, por exemplo: "use o agente testes para conferir a tela de água". São nove: coordenador, organizador, git, ia, visual, testes, bugs, desempenho e ios.
