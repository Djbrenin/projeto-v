"""Ensaio do botão "Lançar versão": roda versao.py arquiva e lanca em um projeto de mentira, com um GitHub de mentira.

    python3 testes/git_lanca.py

O gh falso segue a regra do GitHub de verdade: o robô só cria etiqueta em um ponto cujos arquivos de .github/workflows sejam iguais aos da ponta de algum ramo."""
import json,os,re,shutil,subprocess,sys,tempfile
from pathlib import Path
RAIZ=Path(__file__).resolve().parents[1]
falhas=[]
def confere(ok,msg):
    if not ok: falhas.append(msg); print('FALHOU:',msg)
GH='''import json,os,subprocess,sys
from pathlib import Path
a=sys.argv[1:]; d=os.environ['GH_FALSO']; p=Path(d)/'paginas.json'; l=json.loads(p.read_text('utf-8')) if p.exists() else {}
g=lambda *x:subprocess.run(['git','-C',os.environ['GH_REPO_FALSO'],*x],capture_output=True,text=True,check=True).stdout
robos=lambda c:{tuple(x.split()[2:4]) for x in g('ls-tree','-r',c,'--','.github/workflows').splitlines()}
if a[:2]==['release','view']: sys.exit(a[2] not in l)
o=dict(zip(a,a[1:])); c=o['--target']
if robos(c)-set().union(*[robos(r) for r in g('for-each-ref','--format=%(objectname)','refs/heads').split()]): sys.exit('HTTP 403: Resource not accessible by integration')
l[a[2]]={'alvo':c,'titulo':o['--title'],'texto':Path(o['--notes-file']).read_text('utf-8'),'atual':'--latest' in a,'pacote':Path(a[3]).read_text('utf-8')}; p.write_text(json.dumps(l),'utf-8')
'''
def erros(n): return '# Erros\n\n**'+f'{n} erros registrados: {n} corrigidos e 0 em aberto.**\n\n| Nº | Grav. | O quê | Achado | Corrigido | Teste |\n|---|---|---|---|---|---|\n'+''.join(f'| {i+1} | B | algo | 1.0.0 | 1.0.0 | `x.py` |\n' for i in range(n))
with tempfile.TemporaryDirectory() as tmp:
    tmp=Path(tmp).resolve(); P=tmp/'projeto'; A=tmp/'versoes'; B=tmp/'bin'; G=tmp/'github'
    for d in(P/'ferramentas',P/'testes',P/'entrega',P/'app',P/'.github/workflows',P/'documentos',P/'pesquisa/conversas',A,B,G): d.mkdir(parents=True)
    for n in('versao.py','caminhos.py'): shutil.copy(RAIZ/'ferramentas'/n,P/'ferramentas'/n)
    (P/'testes/x.py').write_text(''); (P/'pesquisa/conversas/README.md').write_text(''); (P/'.gitignore').write_text('entrega/\n__pycache__/\nnotas.md\n'); (B/'gh.py').write_text(GH,'utf-8')
    f=B/('gh.cmd' if os.name=='nt' else 'gh'); f.write_text(f'@"{sys.executable}" "{B/"gh.py"}" %*\r\n' if os.name=='nt' else f'#!/bin/sh\nexec "{sys.executable}" "{B/"gh.py"}" "$@"\n'); f.chmod(0o755)
    def git(*a): return subprocess.run(['git','-C',str(P),'-c','user.name=Teste','-c','user.email=teste@local','-c','commit.gpgsign=false',*a],check=True,capture_output=True,text=True).stdout.strip()
    def versao(*a):
        r=subprocess.run([sys.executable,str(P/'ferramentas/versao.py'),*map(str,a)],capture_output=True,text=True,encoding='utf-8',env={**os.environ,'PATH':str(B)+os.pathsep+os.environ['PATH'],'GH_FALSO':str(G),'GH_REPO_FALSO':str(P)}); return r.returncode,r.stdout+r.stderr
    def commit(**arq):
        for n,c in arq.items(): (P/{'robo':'.github/workflows/a.yml','app':'app/app.js','doc':'documentos/NOTA.md','leia':'app/README.md'}[n]).write_text(c,'utf-8')
        git('add','-A'); git('commit','-qm','x','--allow-empty'); return git('rev-parse','HEAD')
    git('init','-q','-b','main'); log='# Versões\n\n'; pontos={}
    def abre(v,**arq):
        global log
        log='# Versões\n\n'+f'## [{v}] 30/12/2026: tema {v}\n\n### No app\n- Conserto da {v} (erro 1).\n- Veja o [plano](documentos/NOTA.md).\n\n'+log.split('\n\n',1)[1]
        (P/'CHANGELOG.md').write_text(log,'utf-8'); (P/'VERSAO').write_text(v+'\n'); (P/'README.md').write_text(f'vers%C3%A3o-{v}-0b7285'); (P/'documentos/ERROS.md').write_text(erros(1),'utf-8'); (P/'entrega/projeto-v-app.zip').write_text('app '+v)
        pontos[v]=commit(app=v,doc='nota',**arq); r=versao('arquiva',A); confere(r[0]==0,f'não arquivou a {v}: {r[1]}')
    paginas=lambda:json.loads((G/'paginas.json').read_text('utf-8')) if (G/'paginas.json').exists() else {}
    abre('1.0.0'); abre('1.1.0',robo='antigo')
    r=versao('arquiva',A); confere(r[0]==1 and 'já está arquivada' in r[1],'arquivou a mesma versão duas vezes: '+r[1])
    # versão aberta e ainda não arquivada: o botão para antes de criar qualquer página
    l=(A/'lista.json').read_text('utf-8'); abre('1.2.0',robo='novo'); inteira=(A/'lista.json').read_text('utf-8'); (A/'lista.json').write_text(l,'utf-8')
    r=versao('lanca',A); confere(r[0]==1 and not paginas(),'lançou sem arquivar: '+r[1]); (A/'lista.json').write_text(inteira,'utf-8')
    # depois de arquivar, mudaram um robô e textos: a atual sai no ponto de agora, e a antiga que o GitHub recusa só gera aviso
    agora=commit(robo='mais novo',doc='outra nota',leia='texto'); r=versao('lanca',A); p=paginas()
    confere(r[0]==0,'um robô mudado depois de arquivar impediu o lançamento: '+r[1]); confere(set(p)=={'v1.0.0','v1.2.0'},f'páginas criadas: {sorted(p)}'); confere('::warning::' in r[1] and '1.1.0' in r[1],'a versão recusada não gerou aviso')
    if 'v1.2.0' in p:
        a=p['v1.2.0']; confere(a['alvo']==agora,'a versão atual não aponta para o ponto lançado'); confere(a['atual'] and not p['v1.0.0']['atual'],'a versão marcada como atual está errada'); confere(a['pacote']=='app 1.2.0' and p['v1.0.0']['pacote']=='app 1.0.0','o pacote não é o da versão')
        confere('[erro 1](https://' in a['texto'] and 'documentos/ERROS.md)' in a['texto'] and '](documentos/' not in a['texto'] and not re.search(r'#\d',a['texto']),'os links do texto não funcionam fora da pasta: '+a['texto'][:200]); confere('nunca vai substituir um profissional' in a['texto'],'a página da versão está sem o aviso')
    confere(p.get('v1.0.0',{}).get('alvo')==pontos['1.0.0'],'a versão antiga não aponta para o código dela')
    # com um ramo na ponta da versão antiga, o GitHub aceita; o que já existe não se repete
    git('branch','1.1.x',pontos['1.1.0']); r=versao('lanca',A); q=paginas(); confere(r[0]==0 and q.get('v1.1.0',{}).get('alvo')==pontos['1.1.0'] and all(q[k]==p[k] for k in p),'a segunda rodada não completou as páginas: '+r[1])
    # o app mudou e o número não: para, para o pacote e o site não ficarem diferentes
    commit(app='1.2.0 mexido'); (G/'paginas.json').unlink(); r=versao('lanca',A); confere(r[0]==1 and 'app/app.js' in r[1] and not paginas(),'lançou com o app diferente do arquivado: '+r[1])
print('PASSOU' if not falhas else f'{len(falhas)} FALHA(S)'); sys.exit(bool(falhas))
