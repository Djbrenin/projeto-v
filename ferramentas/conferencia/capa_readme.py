"""Capa e animação do README, em documentos/fotos/: capa.jpg (1280x640, serve também para o Social preview do GitHub) e movimentos.gif.

    python3 ferramentas/build.py && python3 ferramentas/conferencia/fotos_readme.py && python3 ferramentas/conferencia/capa_readme.py [capa|gif]"""
import base64,io,json,re,sys,pathlib
RAIZ=pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0,str(RAIZ/'ferramentas'))
from caminhos import FOLHA,NAVEGADOR,FONTES,ICONES,APP,le
from playwright.sync_api import sync_playwright
from PIL import Image
OUT=RAIZ/'documentos'/'fotos'; b64=lambda p:base64.b64encode(p.read_bytes()).decode(); quer=sys.argv[1:] or['capa','gif']
CAPA=f'''<!doctype html><meta charset="utf-8"><style>
{''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b64(FONTES/(f+'.woff2'))})}}" for n,w,f in(('T',500,'s500'),('T',600,'s600'),('X',500,'b500'),('X',600,'b600')))}
*{{margin:0;box-sizing:border-box}}body{{width:1280px;height:640px;overflow:hidden;background:#030b10;color:#eafcff;font:500 24px/1.4 X;position:relative}}
body:before{{content:"";position:absolute;inset:0;background:radial-gradient(760px 520px at 74% 46%,#0f4453 0,#06202b 46%,transparent 76%)}}
.e{{position:absolute;left:72px;top:0;height:640px;width:560px;display:flex;flex-direction:column;justify-content:center}}
h1{{font:600 104px/1 T;letter-spacing:-1px}}h1 i{{font-style:normal;color:#56e3f8}}
.s{{font-size:27px;color:#b7d5dc;margin-top:20px;max-width:500px}}
.d{{margin-top:36px;padding-left:20px;border-left:4px solid #56e3f8;font:600 30px/1.36 T;color:#eafcff}}
.n{{font-size:21px;color:#8fb4bd;margin-top:26px}}
.c{{position:absolute;border-radius:34px;overflow:hidden;border:2px solid #2b6a78;box-shadow:0 30px 70px #000a}}.c img{{display:block;width:100%}}
</style><div class="e"><h1>Projeto <i>V</i></h1><p class="s">Guia de treino, água, alimentação e trabalho noturno, com avatar 3D.</p><p class="d">Feito com inteligência artificial.<br>Sem fins lucrativos.<br>Não coleta dados.</p><p class="n">Feito para guiar as pessoas. Nunca vai substituir<br>um profissional de saúde.</p></div>
<div class="c" style="width:240px;left:664px;top:104px"><img src="data:image/jpeg;base64,{b64(OUT/'treino.jpg')}"></div>
<div class="c" style="width:240px;left:1000px;top:104px"><img src="data:image/jpeg;base64,{b64(OUT/'conversa.jpg')}"></div>
<div class="c" style="width:284px;left:810px;top:40px"><img src="data:image/jpeg;base64,{b64(OUT/'hoje.jpg')}"></div>'''
TRES=[('agachamento',35),('supino',None),('remada_curvada',None)]; N,LW,LH=30,320,360
with sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR)
    if 'capa' in quer:
        pg=b.new_page(viewport={'width':1280,'height':640}); pg.set_content(CAPA); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
        Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(OUT/'capa.jpg',quality=90,optimize=True); print('capa',(OUT/'capa.jpg').stat().st_size//1024,'KB'); pg.close()
    if 'gif' in quer:
        pg=b.new_page(viewport={'width':LW,'height':LH}); pg.on('pageerror',lambda e:print('ERR',str(e)[:300])); pg.goto(FOLHA); pg.evaluate("([w,h])=>{c.style.width=w+'px';c.style.height=h+'px'}",[LW,LH]); pg.evaluate('A.carrega')
        qs=[]
        for id_,az in TRES:
            m=re.search(r"E\('"+id_+r"',.*?(\[[^\]]*\]),(\[[^\]]*\])",le(APP/'data.js')); mu=[json.loads(x.replace("'",'"')) for x in m.groups()]
            pg.evaluate("([id,az,mu])=>{const q=POSES[id];A.setExercise(q,true);A.ex=q;A.modo=2;A.ato=1;A.setMuscles(mu[0],mu[1]);if(az!=null)A.cam.az=az}",[id_,az,mu]); l=[]
            for i in range(N):
                pg.evaluate("([f,i])=>{A.phase=f;A.time=i*.1;const q=A.ex;A.pis=typeof q.pis=='function'?q.pis(f,A.time):q.pis||0;A.draw()}",[i/N,i]); l.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
            qs.append(l)
        f=[Image.new('RGB',(LW*3,LH)) for _ in range(N)]
        for i in range(N):
            for k in range(3): f[i].paste(qs[k][i],(k*LW,0))
        f[0].save('/tmp/mov_0.png'); f[N//2].save('/tmp/mov_1.png')
        pal=f[N//4].quantize(128,method=Image.Quantize.MEDIANCUT); g=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in f]
        g[0].save(OUT/'movimentos.gif',save_all=True,append_images=g[1:],duration=100,loop=0,optimize=True); print('gif',(OUT/'movimentos.gif').stat().st_size//1024,'KB')
    b.close()
