"""Caminhos do repositório, calculados a partir deste arquivo. Nenhum script deve ter caminho fixo.

Uso em qualquer script de ferramentas/ ou testes/:
    import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'ferramentas')); from caminhos import *
"""
import os,re,sys
from pathlib import Path
RAIZ=Path(__file__).resolve().parents[1]
APP=RAIZ/'app'; FERRAMENTAS=RAIZ/'ferramentas'; FONTES=FERRAMENTAS/'fontes'; ICONES=FERRAMENTAS/'icones'
DADOS=RAIZ/'dados'; TACO=DADOS/'taco'; PESQUISA=RAIZ/'pesquisa'
ENTREGA=Path(os.environ.get('PROJETOV_ENTREGA') or RAIZ/'entrega'); SAIDA=RAIZ/'testes'/'saida'
# onde os scripts do avatar gravam; PROJETOV_AVATAR troca o lugar (para testar sem estragar os originais)
AVATAR=Path(os.environ.get('PROJETOV_AVATAR') or DADOS/'avatar'); MAKEHUMAN=DADOS/'avatar'/'makehuman'
FOLHA=(FERRAMENTAS/'sheet.html').as_uri()   # página que desenha o avatar fora do app
NAVEGADOR=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def principal():
    """Raiz da cópia principal quando este repositório é um worktree do git; senão, a própria raiz."""
    g=RAIZ/'.git'
    if g.is_file():
        m=re.match(r'gitdir: (.+)[/\\]\.git[/\\]worktrees[/\\]',g.read_text(encoding='utf-8'))
        if m: return Path(m[1])
    return RAIZ
def avatar(nome):
    """Arquivo de dados do avatar para leitura. Os grandes não vão para o git: num worktree, lê os da cópia principal."""
    for d in(AVATAR,DADOS/'avatar',principal()/'dados'/'avatar'):
        if (d/nome).exists(): return d/nome
    raise FileNotFoundError(f'{nome}: não está em dados/avatar. Veja dados/LEIA-ME.md para gerar de novo.')
def le(p): return Path(p).read_text(encoding='utf-8')
def grava(p,s):
    """Texto sempre em UTF-8 e com fim de linha do Unix, também no Windows (a construção tem de sair igual em todo lugar)."""
    Path(p).parent.mkdir(parents=True,exist_ok=True)
    with open(p,'w',encoding='utf-8',newline='\n') as f: f.write(s)
for _s in(sys.stdout,sys.stderr):
    if hasattr(_s,'reconfigure'): _s.reconfigure(encoding='utf-8',errors='replace')
