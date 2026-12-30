"""Uma foto da tela inicial de cada versão, lado a lado, em documentos/fotos/evolucao.jpg.

    python3 ferramentas/conferencia/evolucao.py 1.0.0=pasta 2.0.0=pasta ...

Cada pasta é o app montado daquela versão (a pasta com index.html). Usa a mesma pessoa inventada das outras fotos."""
import io,sys,json,threading,functools,pathlib
RAIZ=pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0,str(RAIZ/'testes'))
from comum import *
from comum import _Quieto,Servidor
from caminhos import FONTES
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
import base64
W,H=390,844; ims=[]
S0=st(dict(nome='Ana Exemplo',treinoH='18:00'),diario=CK)
with sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    for a in sys.argv[1:]:
        v,d=a.split('=',1); s=Servidor(('127.0.0.1',0),functools.partial(_Quieto,directory=d)); threading.Thread(target=s.serve_forever,daemon=True).start()
        cx=b.new_context(viewport=dict(width=W,height=H),locale='pt-BR',timezone_id='America/Sao_Paulo',service_workers='block',has_touch=True); cx.add_init_script(SH%off(17,30)); ch='forja.v1' if v.startswith('1.') else 'projetov.v1'
        cx.add_init_script(f"if(!sessionStorage.x){{sessionStorage.x=1;localStorage.setItem('{ch}',{json.dumps(json.dumps(S0))})}}"); pg=cx.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.goto(f'http://localhost:{s.server_port}/'); pg.wait_for_timeout(14000)
        ims.append((v,Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))); print(v,er[:2]); cx.close()
    f=lambda n:base64.b64encode((FONTES/n).read_bytes()).decode(); j=lambda i:(lambda o:(i.save(o,'PNG'),base64.b64encode(o.getvalue()).decode())[1])(io.BytesIO())
    nomes=dict(zip([v for v,_ in ims],['Forja','Projeto V','V conversa','Visual novo','Visual novo']))
    pg=b.new_page(viewport=dict(width=1280,height=700)); pg.set_content(f"<style>@font-face{{font-family:T;src:url(data:font/woff2;base64,{f('s600.woff2')})}}body{{margin:0;background:#04131a;display:flex;justify-content:space-evenly;padding:28px 10px 0;height:672px;font:600 24px T;color:#eafcff;text-align:center}}img{{width:262px;border-radius:22px;border:1px solid #2b6a78;display:block}}p{{margin:14px 0 0}}i{{font-style:normal;color:#56e3f8}}</style>"+''.join(f'<div><img src="data:image/png;base64,{j(i)}"><p><i>{v}</i> {nomes[v]}</p></div>' for v,i in ims)); pg.wait_for_timeout(500)
    o=RAIZ/'documentos'/'fotos'/'evolucao.jpg'; Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(o,quality=86,optimize=True); print(o.stat().st_size//1024,'KB'); b.close()
