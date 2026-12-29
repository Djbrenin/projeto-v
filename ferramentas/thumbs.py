"""Miniaturas dos exercícios, desenhadas uma vez e embutidas em app/thumbs.js. Rode de novo quando mudar pose, corpo ou exercício.

    python3 ferramentas/thumbs.py [saida.js]"""
import json,subprocess,io,base64,sys
from caminhos import APP,FOLHA,NAVEGADOR,grava
from playwright.sync_api import sync_playwright
from PIL import Image
ex=json.loads(subprocess.check_output(['node','-e',f"global.window=global;const A={json.dumps(APP.as_posix()+'/')};"+"require(A+'data.js');require(A+'along.js');console.log(JSON.stringify([...EX.map(e=>[e.id,e.prim,e.sec]),...ALO.map(a=>['al_'+a.id,a.mus.slice(0,1),a.mus.slice(1)])]))"]))
with sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR[:3]); pg=b.new_page(viewport={'width':400,'height':400}); pg.goto(FOLHA); pg.evaluate('A.carrega'); pg.evaluate("document.body.style.background='transparent';A.noFloor=1"); o={}
    for i,pr,se in ex:
        pg.evaluate("([i,p,s])=>{const f=A.draw.bind(A);A.draw=()=>{};shot(i,.5,null,p,s);A.embers=0;A.cam.d*=.74;A.draw=f;A.draw()}",[i,pr,se])
        # alpha_quality: contorno com menos níveis; tira metade do peso sem mudar o que se vê
        im=Image.open(io.BytesIO(pg.screenshot(omit_background=True))).resize((184,184),Image.LANCZOS); f=io.BytesIO(); im.save(f,'WEBP',quality=80,alpha_quality=50,method=6); o[i]='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
    b.close()
grava(sys.argv[1] if len(sys.argv)>1 else APP/'thumbs.js','/* Miniaturas geradas por ferramentas/thumbs.py */\nwindow.THUMB='+json.dumps(o,separators=(',\n',':'))+';\n'); print(len(o),sum(map(len,o.values()))//1024,'KB')
