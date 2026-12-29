"""Folha de poses: um quadro por item.

    python3 ferramentas/conferencia/shot.py saida.png colunas id:fase:azimute:principais:secundários ...
    ex.: shot.py testes/saida/supino.png 2 supino:0::peitoral:triceps supino:0.5::peitoral:triceps
Prefixo 0_, 1_ ou 2_ no id escolhe o modo de cor; f_ aproxima o rosto."""
import sys,json,io
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[1])); from caminhos import FOLHA,NAVEGADOR,SAIDA
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
def run(out,cols,items,size=400):
    """Grava a folha e devolve a lista de problemas (erro de página, aviso do WebGL, pose que não desenha)."""
    er=[]; ruim=lambda *a:(print(*a),er.append(' '.join(map(str,a))))
    with sync_playwright() as p:
        b=p.chromium.launch(args=NAVEGADOR)
        pg=b.new_page(viewport={'width':size,'height':size}); pg.on('console',lambda m:None if 'Driver' in m.text else ruim('LOG',m.text)); pg.on('pageerror',lambda e:ruim('ERR',e))
        pg.goto(FOLHA); ims=[]; pg.evaluate('A.carrega')
        for it in items:
            f=(it.split(':')+['']*5)[:5]; id,ph,az,pr,se=f
            g=pg.evaluate('([a,b,c,d,e])=>shot(a,b,c,d,e)',[id,float(ph or 0),float(az) if az else None,pr.split(',') if pr else [],se.split(',') if se else []])
            if g: ruim('GL',it,g)
            im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); ImageDraw.Draw(im).text((8,8),it[:60],fill='white'); ims.append(im)
        b.close()
    rows=-(-len(ims)//cols); W=Image.new('RGB',(size*cols,size*rows))
    for i,im in enumerate(ims): W.paste(im,(i%cols*size,i//cols*size))
    W.save(out); return er
if __name__=='__main__': sys.exit(bool(run(sys.argv[1],int(sys.argv[2]),sys.argv[3:])))
