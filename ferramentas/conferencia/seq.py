"""Sequência de fases de várias poses em uma folha.

    python3 ferramentas/conferencia/seq.py saida.png colunas largura altura modo pose:fase:tempo[:azimute:distância:altura_do_olhar] ..."""
import io,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[1])); from caminhos import FOLHA,NAVEGADOR,SAIDA
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out,cols,w,h,modo=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
with sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR); pg=b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e:print('ERR',str(e)[:600])); pg.on('console',lambda m:None if 'Driver' in m.text else print(m.text[:600]))
    pg.goto(FOLHA); pg.evaluate("c.style.width='%dpx';c.style.height='%dpx'"%(w,h)); pg.evaluate('A.carrega'); ims=[]
    for it in sys.argv[6:]:
        q=it.split(':'); f=lambda i,d:float(q[i]) if len(q)>i and q[i] else d
        pg.evaluate("([id,ph,t,az,d,cy,m])=>{const p=POSES[id];A.setExercise(p.cam?p:{...p,cam:POSES.idle.cam},true);A.ex=p;A.modo=m;A.setMuscles([],[]);A.phase=ph;A.time=t;A.pis=typeof p.pis=='function'?p.pis(ph,t):p.pis||0;A.resp=0;if(az!=null)A.cam.az=az;if(d)A.cam.d=d;if(cy)A.cam.c=[0,cy,0];A.draw()}",[q[0],f(1,0),f(2,1),f(3,None),f(4,0),f(5,0),int(modo)])
        im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); ImageDraw.Draw(im).text((6,6),it,fill='white'); ims.append(im)
    r=-(-len(ims)//cols); W=Image.new('RGB',(cols*w,r*h))
    for i,im in enumerate(ims): W.paste(im,(i%cols*w,i//cols*h))
    W.save(out); b.close()
