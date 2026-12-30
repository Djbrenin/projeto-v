# Agentes de IA

Este projeto é feito com inteligência artificial. O trabalho é dividido entre agentes: cada um é o Claude com uma tarefa, um limite e um jeito de provar que terminou.

| Agente | Cuida de |
|---|---|
| [coordenador](coordenador.md) | divide o trabalho, junta as partes e roda a prova final |
| [organizador](organizador.md) | pastas, pesquisa e documentos |
| [git](git.md) | histórico, versões e GitHub |
| [ia](ia.md) | a conversa com o V |
| [visual](visual.md) | telas, movimento e avatar |
| [testes](testes.md) | usar o app e achar erros |
| [bugs](bugs.md) | corrigir os erros achados |
| [desempenho](desempenho.md) | rapidez, tamanho e bateria |
| [ios](ios.md) | tudo do iPhone |

**Como usar:** abra a pasta do projeto no Claude Code e peça, por exemplo, "use o agente testes para conferir a tela de água". As definições prontas para ele estão em `.claude/agents/`.

[PLANO.md](PLANO.md) guarda o plano de cada rodada: quem fez o quê, em que ordem as partes foram juntadas e o que ficou aberto.

**Regra de todos:** nenhum agente envia nada para fora sem o dono pedir, e número de saúde só entra com fonte.
