"""Cuida das versões do projeto.

    python3 ferramentas/versao.py                 mostra a versão atual
    python3 ferramentas/versao.py nova 3.2.0 "título"   abre a próxima versão no CHANGELOG.md
    python3 ferramentas/versao.py confere [v3.2.0]     tudo bate? (com a etiqueta, confere também o número dela)
    python3 ferramentas/versao.py notas [3.2.0]        o texto da versão, para a página de Releases
    python3 ferramentas/versao.py arquiva pasta        guarda o app montado na cópia do ramo "versoes" (faça antes de lançar)
    python3 ferramentas/versao.py lanca pasta          cria as páginas que faltam em Releases (só o botão "Lançar versão" usa)

A versão fica em VERSAO. O texto de cada uma fica em CHANGELOG.md; o que está em "### No app" aparece dentro do app, em Ajustes.
"""
import re,sys,json,shutil,datetime,subprocess
from pathlib import Path
from caminhos import RAIZ,ENTREGA,le,grava
CASA='https://github.com/Djbrenin/projeto-v'
RODAPE='\n\n---\n\nO Projeto V foi feito pensando em guiar as pessoas e **nunca vai substituir um profissional de saúde**. Feito com inteligência artificial, para aprender. Sem fins lucrativos. Não coleta dados.\n\nPara instalar no iPhone, veja o [passo a passo]('+CASA+'/blob/main/documentos/GITHUB.md).'
CAB=re.compile(r'^## \[(\d+)\.(\d+)\.(\d+)\] (\d{2}/\d{2}/\d{4}): (.+)$',re.M)
def atual(): return le(RAIZ/'VERSAO').strip()
def versoes():
    """[{v,d,t,texto,app}], da mais nova para a mais antiga"""
    s=le(RAIZ/'CHANGELOG.md'); ms=list(CAB.finditer(s)); r=[]
    for i,m in enumerate(ms):
        c=s[m.end():ms[i+1].start() if i+1<len(ms) else len(s)].strip(); a=re.search(r'### No app\n(.*?)(?=\n### |\Z)',c,re.S)
        r.append({'v':'.'.join(m.groups()[:3]),'d':m[4],'t':m[5],'texto':c,'app':[re.sub(r' \(erros? \d[^)]*\)','',x[2:]).strip() for x in (a[1] if a else '').splitlines() if x.startswith('- ')]})
    return r
def para_app(n=4): return [{k:x[k] for k in('v','d','t','app')} for x in versoes() if x['app']][:n]
def erros():
    """linhas da tabela de documentos/ERROS.md: (número, gravidade, o quê, achado, corrigido, teste)"""
    return [tuple(c.strip() for c in l.strip().strip('|').split('|')) for l in le(RAIZ/'documentos/ERROS.md').splitlines() if re.match(r'\| ?\d+ ?\|',l)]
def links():
    """links para arquivos do projeto que não existem, nas páginas em Markdown"""
    r=[]
    for p in [*RAIZ.glob('*.md'),*(q for d in('app','agentes','dados','documentos','ferramentas','ios-nativo','pesquisa','testes','.github') for q in (RAIZ/d).glob('*.md')),RAIZ/'pesquisa/conversas/README.md']:
        for a in re.findall(r'(?:\]\(|src=")([^)"\s]+)',le(p)):
            if not re.match(r'(https?:|mailto:|#)',a) and not (p.parent/a.split('#')[0]).exists(): r.append(f'{p.relative_to(RAIZ).as_posix()} aponta para {a}, que não existe')
    return r
def confere(etiqueta=None):
    f=[]; vs=versoes(); num=[tuple(map(int,x['v'].split('.'))) for x in vs]; v=atual()
    if not vs or vs[0]['v']!=v: f.append(f'VERSAO diz {v}, e a primeira do CHANGELOG.md é {vs[0]["v"] if vs else "nenhuma"}')
    if selo(v) not in le(RAIZ/'README.md'): f.append(f'o selo de versão do README.md não diz {v}')
    if num!=sorted(set(num),reverse=True): f.append('versões repetidas ou fora de ordem no CHANGELOG.md')
    f+=[f'{x["v"]} está sem texto' for x in vs if not re.search(r'^- .',x['texto'],re.M)]+[f'{x["v"]} ainda tem texto de modelo' for x in vs if 'ESCREVA' in x['texto']]
    if etiqueta and etiqueta.lstrip('v')!=v: f.append(f'a etiqueta é {etiqueta}, e VERSAO diz {v}')
    es=erros(); ns=[int(e[0]) for e in es]; conhecidas={x['v'] for x in vs}
    if ns!=list(range(1,len(ns)+1)): f.append('os erros precisam estar numerados em ordem, sem pular')
    for e in es:
        if len(e)!=6: f.append(f'erro {e[0]}: a linha precisa de 6 colunas'); continue
        if e[1] not in 'ABCD': f.append(f'erro {e[0]}: gravidade {e[1]}')
        for c in e[3:5]:
            if c!='aberto' and c not in conhecidas: f.append(f'erro {e[0]}: a versão {c} não está no CHANGELOG.md')
        t=re.findall(r'`([\w-]+\.(?:py|js))',e[5])
        if e[4]!='aberto' and not t: f.append(f'erro {e[0]}: corrigido sem teste que o vigie')
        f+=[f'erro {e[0]}: não existe o teste {x}' for x in t if not (RAIZ/'testes'/x).exists() and not (RAIZ/'ferramentas'/x).exists()]
    ab=sum(e[4:5]==('aberto',) for e in es); resumo=f'**{len(es)} erros registrados: {len(es)-ab} corrigidos e {ab} em aberto.**'
    if resumo not in le(RAIZ/'documentos/ERROS.md'): f.append(f'o resumo no topo de ERROS.md precisa ser: {resumo}')
    citados={int(n) for x in vs for a,b in re.findall(r'\berros? (\d+)(?: a (\d+))?',x['texto']) for n in range(int(a),int(b or a)+1)}
    f+=links()+[f'o CHANGELOG.md cita o erro #{n}, que não está em ERROS.md' for n in sorted(citados-set(ns))]
    return f
def selo(v): return f'vers%C3%A3o-{v}-0b7285'
def git(*a): return subprocess.run(['git',*a],cwd=RAIZ,capture_output=True,text=True,encoding='utf-8',check=True).stdout.strip()
def arquiva(pasta):
    """põe o app montado e o ponto do git desta versão na pasta (uma cópia do ramo versoes) e refaz a página dela"""
    p=Path(pasta); v=atual(); f=confere()
    if f: sys.exit('Antes, resolva:\n'+'\n'.join(f))
    if git('status','--porcelain'): sys.exit('Há mudança sem commit. A versão precisa apontar para um commit pronto.')
    l=json.loads(le(p/'lista.json')) if (p/'lista.json').exists() else []
    if any(x['v']==v for x in l): sys.exit(f'A {v} já está arquivada. O que saiu não se troca: abra outra versão.')
    (p/v).mkdir(parents=True,exist_ok=True); shutil.copyfile(ENTREGA/'projeto-v-app.zip',p/v/'projeto-v-app.zip'); l.append({'v':v,'commit':git('rev-parse','HEAD'),'zip':'projeto-v-app.zip'}); pagina(p,l); print(f'{v} arquivada.')
def pagina(p,l):
    vs={x['v']:x for x in versoes()}; l.sort(key=lambda x:tuple(map(int,x['v'].split('.')))); grava(p/'lista.json',json.dumps(l,ensure_ascii=False,indent=1)+'\n')
    o='# Versões do Projeto V\n\nO app de cada versão, pronto para baixar. Esta página fica no ramo `versoes`; o projeto está no [ramo principal]('+CASA+').\n\n| Versão | O que trouxe | App | Código |\n|---|---|---|---|\n'
    for i,x in enumerate(l[::-1]): o+=f"| **{x['v']}**{' (atual)' if not i else ''} | {vs[x['v']]['t'][0].upper()+vs[x['v']]['t'][1:]} | [baixar]({CASA}/raw/versoes/{x['v']}/{x['zip']}) | [ver]({CASA}/tree/{x['commit']}) |\n"
    grava(p/'README.md',o+'\nO que mudou em cada uma: [CHANGELOG]('+CASA+'/blob/main/CHANGELOG.md). Como o app era e como ficou, com fotos: [EVOLUCAO]('+CASA+'/blob/main/documentos/EVOLUCAO.md).\n\n**Antes de voltar para uma versão antiga, salve um backup.** Ela pode não entender dados gravados por uma mais nova.'+RODAPE+'\n')
def notas(t):
    """texto da versão para a página dela no GitHub: links completos, e cada erro citado leva ao histórico"""
    t=re.sub(r'\]\((?!https?:)([^)]+)\)',rf']({CASA}/blob/main/\1)',t); return re.sub(r'\berros? \d+(?: a \d+)?',lambda m:f'[{m[0]}]({CASA}/blob/main/documentos/ERROS.md)',t)+RODAPE+'\n'
def mudou(c):
    """o que mudou no app depois do ponto arquivado; textos e robôs podem mudar"""
    if subprocess.run(['git','cat-file','-e',c+'^{commit}'],cwd=RAIZ,capture_output=True).returncode: git('fetch','-q','--depth=1','origin',c)
    return [x for x in git('diff','--name-only',c,'HEAD','--','app','ferramentas/build.py').splitlines() if not x.endswith('.md')]
def lanca(pasta):
    """a atual sai no ponto de agora, porque o GitHub recusa ao robô um ponto antigo com arquivos de .github/workflows diferentes dos da ponta de um ramo; as antigas saem no ponto delas"""
    p=Path(pasta); vs={x['v']:x for x in versoes()}; l=json.loads(le(p/'lista.json')); tem=lambda v:subprocess.run(['gh','release','view','v'+v],cwd=RAIZ,capture_output=True).returncode==0; ruim=[]
    if atual() not in [x['v'] for x in l]: sys.exit(f'A {atual()} ainda não foi arquivada no ramo versoes. Rode "versao.py arquiva" antes de lançar.')
    m=mudou(next(x['commit'] for x in l if x['v']==atual())); agora=git('rev-parse','HEAD')
    if m: sys.exit(f'O app mudou depois de a {atual()} ser arquivada ({", ".join(m[:5])}). Abra uma versão nova, arquive e lance.')
    for x in l:
        v=x['v']
        if tem(v): print(f'{v}: já existe'); continue
        n=RAIZ/'notas.md'; grava(n,notas(vs[v]['texto']))
        r=subprocess.run(['gh','release','create','v'+v,str(p/v/x['zip']),'--target',agora if v==atual() else x['commit'],'--title',f"Projeto V {v}: {vs[v]['t']}",'--notes-file',str(n),*(['--latest'] if v==atual() else ['--latest=false'])],cwd=RAIZ,capture_output=True,text=True)
        print(f'{v}: '+('criada' if not r.returncode else 'NÃO criada. '+r.stderr.strip()[:300]))
        if r.returncode: ruim.append(v); print(f'::warning::A página da versão {v} não foi criada: {r.stderr.strip()[:200]}')
    if atual() in ruim: sys.exit('A versão atual não foi lançada.')
def nova(v,titulo):
    if not re.fullmatch(r'\d+\.\d+\.\d+',v): sys.exit('Use três números, como 3.2.0')
    if tuple(map(int,v.split('.')))<=tuple(map(int,atual().split('.'))): sys.exit(f'A versão atual já é {atual()}')
    p=RAIZ/'CHANGELOG.md'; s=le(p); m=CAB.search(s)
    grava(p,s[:m.start()]+f'## [{v}] {datetime.date.today():%d/%m/%Y}: {titulo}\n\n### No app\n- ESCREVA aqui, em linguagem simples, o que a pessoa vai notar.\n\n### No projeto\n- ESCREVA aqui o que mudou por dentro, ou apague esta parte.\n\n'+s[m.start():]); grava(RAIZ/'README.md',le(RAIZ/'README.md').replace(selo(atual()),selo(v))); grava(RAIZ/'VERSAO',v+'\n')
    print(f'Aberta a {v}. Escreva o texto dela em CHANGELOG.md.')
if __name__=='__main__':
    a=sys.argv[1:]
    if not a: print(atual())
    elif a[0]=='nova' and len(a)==3: nova(a[1],a[2])
    elif a[0]=='notas':
        x=next((x for x in versoes() if x['v']==(a[1].lstrip('v') if len(a)>1 else atual())),None); print(notas(x['texto']) if x else sys.exit('versão não encontrada'))
    elif a[0]=='arquiva' and len(a)==2: arquiva(a[1])
    elif a[0]=='lanca' and len(a)==2: lanca(a[1])
    elif a[0]=='confere':
        f=confere(a[1] if len(a)>1 else None); print('\n'.join('FALHOU  '+x for x in f) or f'Tudo bate: versão {atual()}, {len(versoes())} versões e {len(erros())} erros registrados.'); sys.exit(bool(f))
    else: print(__doc__); sys.exit(2)
