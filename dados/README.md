# Dados de origem

## avatar/

O corpo do avatar nasce da malha do MakeHuman (licença CC0, domínio público) e passa por quatro passos em `ferramentas/avatar/`:

| Passo | Comando | Lê | Grava |
|---|---|---|---|
| 1 | `python3 ferramentas/avatar/mh_build.py` | `makehuman/` | `low.npz` |
| 2, Blender | `python3 ferramentas/avatar/mh_sub.py` | `low.npz` | `hi.npz`, `maps.npz` |
| 3, Blender | `python3 ferramentas/avatar/mh_bake.py` | `hi.npz`, `maps.npz` | `cor.png`, `nor.png`, `id.png`, `ao.png`, `lowdisp.npz`, `tex.npz` |
| 4 | `python3 ferramentas/avatar/mh_pack.py` | `low.npz`, `lowdisp.npz` e os quatro PNG | `app/body.js` (medidas) e `app/malha.js` (malha compactada e texturas) |

**Insubstituível:** `avatar/makehuman/` (14 arquivos do MakeHuman, versão do commit a8bc2d5, mais as licenças) e os scripts `mh_*.py`. Com isso refaz-se todo o resto. Conferido em 29/12/2026: os passos 1 a 3 foram rodados do zero, com Python 3.13 e bpy 5.3.1, e os valores saíram iguais aos guardados; o passo 4 gerou o `app/body.js` igual byte a byte.

| Arquivo | Tamanho | No git? | Observação |
|---|---|---|---|
| `makehuman/` | 5,0 MB | sim | origem |
| `low.npz` | 9,7 MB | sim | passo 1 |
| `cor.png`, `nor.png`, `ao.png`, `id.png`, `lowdisp.npz` | 8,3 MB | sim | bastam para refazer `body.js` sem o Blender |
| `hi.npz` | 62 MB | não | passo 2 |
| `maps.npz` | 122 MB | não | passo 2 |
| `tex.npz` | 105 MB | não | passo 3; nenhum script lê |
| `hipaint.npz` | 45 MB | não | sai de `mh_prev.py`, só para olhar; nenhum script lê |

Os quatro que não vão para o git ficam no disco, nesta pasta. Num worktree, os scripts leem os da cópia principal. Num clone novo, rode o passo 2: na máquina de teste, os passos 2 e 3 levaram uns 2 minutos juntos. Para gravar em outro lugar, sem mexer nos originais: `PROJETOV_AVATAR=/outra/pasta`.

## taco/

Tabela Brasileira de Composição de Alimentos, 4ª edição, NEPA/UNICAMP. `original-Taco_4a_edicao_2011.xls` é a planilha original; os `.csv` são a versão limpa do projeto taco-api (licença em `LICENCA-taco-api.md`, processo em `README.md`). `python3 ferramentas/alim.py` gera `app/alim.js` a partir de `food.csv` e `nutrients.csv`. Conferido: sai igual byte a byte.
