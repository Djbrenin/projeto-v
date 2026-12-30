"""Constrói o app a partir de app/ e grava em entrega/.

    python3 ferramentas/build.py             menor possível, com o esbuild
    python3 ferramentas/build.py --legivel   sem reduzir, para depurar (o que sai é o texto de app/)

O esbuild é opcional: sem ele a entrega sai igual, só que uns 35 KB maior. Para instalar, na raiz do projeto:
    npm install --no-save esbuild@0.28.2

  entrega/artifact/          versão que abre dentro do Claude (sem service worker, Bluetooth nem download)
  entrega/projeto-v/         o app de verdade (PWA)
  entrega/projeto-v-app.zip  o mesmo, compactado
  entrega/mapas/             mapas para ler erros da versão reduzida (não vão para o app)
"""
import base64,shutil,os,re,sys,hashlib,zipfile,subprocess
from caminhos import APP,FONTES,TACO,ICONES,ENTREGA,RAIZ,principal,le,grava
import abertura,versao,json
b=lambda p:base64.b64encode(p.read_bytes()).decode()
ff=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b(FONTES/(f+'.woff2'))}) format('woff2')}}\n" for n,w,f in(('V Texto',500,'b500'),('V Texto',600,'b600'),('V Titulo',500,'s500'),('V Titulo',600,'s600')))
css=le(APP/'style.css').replace('/*FONTES*/',ff)
# a ordem é a de carregamento; precisa ser a mesma de app/index.html e a lista de app/sw.js
JS=['body.js','engine.js','poses.js','poses_vida.js','poses_alo.js','alim.js','data.js','logic.js','nutri.js','escala.js','along.js','guia.js','ia_base.js','ia.js','ia_faz.js','ios.js','app.js','malha.js','thumbs.js']
# entram dentro de app.js, no marcador /*TELAS*/
TELAS=['toque.js','telas.js','telas_noite.js','telas_ia.js']
PRONTOS={'malha.js','thumbs.js'}   # já vêm compactados
def esbuild():
    for d in(RAIZ,principal()):
        if e:=shutil.which('esbuild',path=str(d/'node_modules'/'.bin')): return e
    return shutil.which('esbuild')
def reduz(pasta):
    """Tira espaços e encurta nomes internos. Os nomes globais (BODY, Motor, EX, PV...) ficam como estão. Sem o esbuild a entrega sai sem reduzir; erro de sintaxe para tudo."""
    e=None if '--legivel' in sys.argv else esbuild()
    if not e:
        if n:=shutil.which('node'):   # sem esbuild, ao menos confere a sintaxe
            for f in JS:
                r=subprocess.run([n,'--check',str(pasta/f)],capture_output=True,text=True,encoding='utf-8')
                if r.returncode: sys.exit('FALHOU  a construção: erro de sintaxe em '+f+'\n'+r.stderr[:600])
        return False
    m=ENTREGA/'mapas'; shutil.rmtree(m,ignore_errors=True); fs=[f for f in JS if f not in PRONTOS]+['style.css']
    r=subprocess.run([e,*fs,'--minify','--target=safari16','--charset=utf8','--sourcemap=external',f'--outdir={m}','--log-level=error'],cwd=pasta,capture_output=True,text=True,encoding='utf-8')
    if r.returncode: sys.exit('FALHOU  a construção: o esbuild achou erro no código.\n'+r.stderr[:900])   # erro aqui é erro no iPhone também
    for f in fs: shutil.move(m/f,pasta/f)
    return True
def creditos():
    """app/creditos.txt com o texto das licenças no fim. A OFL é a mesma para as duas fontes: entra uma vez, com os dois avisos de autoria."""
    ls=[le(FONTES/f).strip().split('\n',1) for f in('LICENCA-Barlow.txt','LICENCA-Saira-Condensed.txt')]; assert ls[0][1].strip()==ls[1][1].strip(),'as duas licenças de fonte ficaram diferentes'
    return le(APP/'creditos.txt').replace('[OFL]','\n'.join(l[0] for l in ls)+'\n'+ls[0][1].strip()).replace('[MIT]',re.sub(r'^#.*\n','',le(TACO/'LICENCA-taco-api.md')).strip())
html=le(APP/'index.html')
assert re.findall(r'<script src="([^"]+)"',html)==JS,'a lista de scripts de app/index.html não bate com JS'
_arq=set(re.findall(r"'([^']+)'",re.search(r'const ARQ=\[(.*?)\]',le(APP/'sw.js'),re.S)[1]))
assert not (f:=set(JS)-_arq),f'faltam no ARQ de app/sw.js (o app abriria sem eles no modo avião): {f}'
pwa='<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Projeto V">\n<meta name="versao" content="VERSAO">\n'+abertura.links()
for d,is_pwa in(('artifact',0),('projeto-v',1)):
    o=ENTREGA/d; shutil.rmtree(o,ignore_errors=True); os.makedirs(o,exist_ok=True)
    for j in JS: shutil.copyfile(APP/j,o/j)
    a=le(APP/'app.js'); assert a.count('/*TELAS*/')==1,'app.js precisa de um marcador /*TELAS*/'; assert a.count('/*NOVIDADES*/[]')==1,'app.js precisa do marcador /*NOVIDADES*/[]'; grava(o/'app.js',a.replace('/*NOVIDADES*/[]',json.dumps(versao.para_app(),ensure_ascii=False)).replace('/*TELAS*/',''.join(le(APP/t) for t in TELAS)))
    grava(o/'style.css',css); grava(o/'creditos.txt',creditos()); curto=reduz(o)
    h=html.replace('<!--PWA-->',pwa if is_pwa else '')
    if is_pwa: h=h.replace([l for l in h.splitlines() if 'claude:search' in l][0]+'\n','<meta name="description" content="Guia de treino, água, alimentação, alongamento e trabalho noturno, com avatar 3D. Funciona sem internet.">\n')
    grava(o/'index.html',h)
    if is_pwa:
        shutil.copyfile(APP/'manifest.webmanifest',o/'manifest.webmanifest')
        for s in(180,192,512): shutil.copyfile(ICONES/f'icon-{s}.png',o/f'icon-{s}.png')
        # a versão muda sozinha quando qualquer arquivo muda, inclusive o próprio sw.js
        sw=le(APP/'sw.js'); nomes=sorted(os.listdir(o)); v=hashlib.sha1(b''.join((o/f).read_bytes() for f in nomes)+sw.encode()).hexdigest()[:8]
        grava(o/'index.html',h.replace('content="VERSAO"',f'content="{v}"'))
        # soma de cada arquivo: o sw.js só aceita uma versão nova se todos chegarem certos
        somas=','.join(f"'{f}':'{hashlib.sha256((o/f).read_bytes()).hexdigest()[:16]}'" for f in nomes)
        assert sw.count("'projetov-VERSAO'")==1 and sw.count('/*SOMAS*/')==1,'app/sw.js perdeu as marcas que a construção preenche'
        grava(o/'sw.js',sw.replace("'projetov-VERSAO'",f"'projetov-{v}'").replace('/*SOMAS*/',somas))
        # telas de abertura: o iPhone baixa só a do tamanho dele, ao instalar. Ficam fora do modo avião
        for f in abertura.arquivos(): os.makedirs(o/'abertura',exist_ok=True); shutil.copyfile(f,o/'abertura'/f.name)
P=ENTREGA/'projeto-v'; shutil.copyfile(APP/'LEIA-ME.txt',P/'LEIA-ME.txt')
with zipfile.ZipFile(ENTREGA/'projeto-v-app.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in sorted(x for x in P.rglob('*') if x.is_file()): z.write(f,'projeto-v/'+f.relative_to(P).as_posix())
print('reduzido com esbuild' if curto else 'sem reduzir',{d:sum(f.stat().st_size for f in (ENTREGA/d).rglob('*') if f.is_file())//1024 for d in('artifact','projeto-v')},'KB em',ENTREGA)
