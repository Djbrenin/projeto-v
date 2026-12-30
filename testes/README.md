# Testes

Cada erro corrigido ganha um teste, para não voltar. A lista dos erros está em [documentos/ERROS.md](../documentos/ERROS.md).

```
python3 testes/rodar.py rapido    menos de 2 minutos, sem navegador
python3 testes/rodar.py tudo      todos, uns 25 minutos
python3 testes/rodar.py lista     nome e assunto de cada um
python3 testes/rodar.py flow      um só, pelo nome
```

| Assunto | Testes |
|---|---|
| Contas de treino, água, comida e escala | `test_*.js` |
| Conversa com o V e segurança | `ia_teste.js`, `ia_faz_teste.js`, `ia_tela.py`, `ia_faz.py`, `bugs_saude.py` |
| Telas e uso do começo ao fim | `v1.py`, `flow.py`, `telas.py`, `perfis.py`, `noite.py`, `caos.py` |
| Aparência e gestos | `visual_medidas.py`, `visual_toque.py` |
| Avatar | `movimento.js`, `mov_ex.js`, `vida.py`, `todos.py` |
| Dados que não podem se perder | `bugs_estado.js`, `bugs_dados.py` |
| iPhone, modo avião e atualização | `ios_*.py`, `noite2.py` |
| Rapidez e tamanho | `desempenho_*` |
| Versão e GitHub | `novidades.py`, `git_confere.py`, `git_lanca.py`, `git_subpasta.py` |

Os arquivos `ia_*.json` são as frases usadas para dar nota ao V. As fotos e os registros vão para `testes/saida/`, que não entra no GitHub.
