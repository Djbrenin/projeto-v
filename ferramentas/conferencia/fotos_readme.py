"""Fotos do README: abre o app com uma pessoa de exemplo, inventada, e grava em documentos/fotos/.

    python3 ferramentas/build.py && python3 ferramentas/conferencia/fotos_readme.py

Nenhum dado real entra aqui. Rode de novo quando as telas mudarem."""
import sys,io,pathlib
RAIZ=pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0,str(RAIZ/'testes'))
from comum import *
from playwright.sync_api import sync_playwright
from PIL import Image
OUT=RAIZ/'documentos'/'fotos'; OUT.mkdir(parents=True,exist_ok=True)
W,H=390,844
# pessoa de exemplo: trabalha de dia, três treinos por semana
EXEMPLO=st(dict(nome='Ana Exemplo',treinoH='18:00'),diario=CK)
def foto(pg,nome):
    pg.clock.run_for(8000); pg.wait_for_timeout(1500)   # avisos curtos somem antes da foto
    confere(not pg.locator('text=não abriu').count(),f'o estado de exemplo abriu com defeito na foto {nome}')
    im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((W,H))
    im.save(OUT/f'{nome}.jpg',quality=82,optimize=True); print(nome,(OUT/f'{nome}.jpg').stat().st_size//1024,'KB')
def toca(pg,sel): pg.locator(sel).first.click(); pg.clock.run_for(800)
erros=[]
with segura(erros),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    with app(b,sv,EXEMPLO,quando=em(29,17,30),tresd=True) as pg:
        foto(pg,'hoje')
        toca(pg,'main [data-a=comeca]'); foto(pg,'treino'); erros+=pg.er
    with app(b,sv,EXEMPLO,quando=em(29,12,10),tresd=True) as pg:
        toca(pg,'nav [data-aba=nutri]'); foto(pg,'comida')
        toca(pg,'nav [data-a=v], nav [data-aba=v]'); pg.fill('#vt','almocei arroz, feijão, frango e salada'); pg.press('#vt','Enter'); foto(pg,'conversa'); erros+=pg.er
    b.close()
fim()
