"""Compara o visual desta versão com o de outra pasta do projeto (já construída): 8 poses do avatar e 4 telas, ponto a ponto.

    python3 testes/desempenho_fotos.py /pasta/da/outra/versao [poses|telas]

Mostra a diferença média (0 a 255), a parte dos pontos que mudou mais de 8 níveis e o maior desvio, e grava as folhas
antes | depois | diferença x8 em testes/saida/comp_*.png. Não reprova sozinho: a folha é para olhar."""
from comum import *
import os,numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
OUTRA=pathlib.Path(sys.argv[1]).resolve(); O=sys.argv[2] if len(sys.argv)>2 else ''
POSES=[('0_idle',.0,None,[],[]),('supino',.3,None,['peitoral'],['triceps','ombro']),('agachamento',.5,None,['quadriceps','gluteos'],['posterior']),('legpress',.5,None,['quadriceps'],['gluteos']),('0_dorme',.3,None,[],[]),('al_cobra',.4,None,['abdomen'],[]),('1_beber',.45,None,['biceps'],[]),('f_0_idle',.2,20,[],[])]
def poses(p,raiz):
    b=p.chromium.launch(args=NAVEGADOR); pg=b.new_page(viewport={'width':400,'height':400},device_scale_factor=2); pg.goto((raiz/'ferramentas'/'sheet.html').as_uri()); pg.evaluate('A.carrega'); o=[]
    for i,ph,az,pr,se in POSES:
        pg.evaluate('([i,p,z,a,b])=>shot(i,p,z,a,b)',[i,ph,az,pr,se]); o.append((i,Image.open(io.BytesIO(pg.screenshot())).convert('RGB')))
    b.close(); return o
PARA="""()=>{const a=PV.av;if(!a)return;a.stop();a.start=()=>{};a.pausa&&(a.pausa=()=>{});Object.assign(a,{time:3,phase:.3,resp:0,rf:0,pis:0,ato:.6,mt:1,de:null,pt:2,od:[0,0],agua:a.aguaAlvo||0,goal:null});if(a.home)a.cam={...a.home,c:[...a.home.c]};a.rim=[...(a.rimAlvo||a.rim)];a.raf=0;a.draw()}"""
def telas(p,raiz):
    global ENTREGA; import comum; comum.ENTREGA=raiz/'entrega'; o=[]; b=p.chromium.launch(args=NAVEGADOR)
    with servidor() as sv:
        cx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,reduced_motion='reduce',locale='pt-BR',timezone_id='America/Sao_Paulo'); pg=cx.new_page(); pg.add_init_script(SH%off(10,12))
        s=estado(None); s['perfil']={**PERF,'turno':'dia','acorda':'07:00','dorme':'23:00'}; s['perfil'].pop('escala',None); s['diario']={hojek():dict(check=dict(sono=7,dor=0,energia=4),agua=[dict(t=1,ml=900,k='a')])}; semeia(cx,s); pg.goto(sv.url)
        pg.wait_for_function("window.PV&&PV.av&&PV.av.ok&&PV.av.pronto===1",timeout=60000)
        def foto(n): pg.wait_for_timeout(500); pg.evaluate(PARA); pg.evaluate('document.fonts.ready'); o.append((n,Image.open(io.BytesIO(pg.screenshot())).convert('RGB')))
        foto('hoje'); pg.click('nav [data-aba=nutri]'); foto('nutricao'); pg.click('nav [data-aba=treino]'); pg.click('.sub [data-aba=exercicios]'); foto('exercicios'); pg.click('[data-id=supino]'); foto('ficha')
    b.close(); return o
def folha(nome,A,B):
    ls=[]
    for (n,a),(_,b) in zip(A,B):
        d=ImageChops.difference(a,b); x=np.asarray(d).astype(int); m=x.max(2); print(f'{nome:6} {n:14} média {x.mean():.3f}   pontos com mais de 8: {100*(m>8).mean():.2f}%   maior {m.max()}'); w=a.width//2; h=a.height//2; L=Image.new('RGB',(w*3+8,h)); L.paste(a.resize((w,h)),(0,0)); L.paste(b.resize((w,h)),(w+4,0)); L.paste(d.point(lambda v:min(255,v*8)).resize((w,h)),(2*w+8,0)); ls.append(L)
    c=2 if nome=='telas' else 4; ls=ls if nome=='telas' else ls; H=max(i.height for i in ls); W=ls[0].width; S=Image.new('RGB',((W+10)*2,(H+10)*-(-len(ls)//2)),'#777')
    for k,i in enumerate(ls): S.paste(i,(k%2*(W+10),k//2*(H+10)))
    S.save(SAIDA/f'comp_{nome}.png')
with sync_playwright() as p:
    if O!='telas': folha('poses',poses(p,OUTRA),poses(p,RAIZ))
    if O!='poses': folha('telas',telas(p,OUTRA),telas(p,RAIZ))
