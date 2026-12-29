"""Quadros grandes com JavaScript livre antes de desenhar (A é o avatar).

    python3 ferramentas/conferencia/big.py saida.png largura altura "js1" "js2" ...
    ex.: big.py testes/saida/v.png 400 600 "A.setExercise(POSES.idle,true)" """
import io,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[1])); from caminhos import FOLHA,NAVEGADOR,SAIDA
from playwright.sync_api import sync_playwright
from PIL import Image
out,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
with sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR); pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2); pg.on('pageerror',lambda e:print('ERR',str(e)[:600])); pg.on('console',lambda m:None if 'Driver' in m.text else print(m.text[:600]))
    pg.goto(FOLHA); pg.evaluate("c.style.width='%dpx';c.style.height='%dpx'"%(w,h)); pg.evaluate('A.carrega'); ims=[]
    for js in sys.argv[4:]:
        pg.evaluate("(()=>{"+js+";A.draw()})()"); ims.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    W=Image.new('RGB',(sum(i.width for i in ims),ims[0].height)); x=0
    for i in ims: W.paste(i,(x,0)); x+=i.width
    W.save(out); b.close()
