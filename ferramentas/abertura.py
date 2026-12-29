"""Telas de abertura do iPhone (apple-touch-startup-image): uma por tamanho de tela, em pé, no fundo do app.

    python3 ferramentas/abertura.py      refaz ferramentas/icones/abertura/ (precisa do Pillow)

A construção usa links() e arquivos(). Aparelho fora da lista: app/ios.js desenha a tela na hora."""
import sys
from caminhos import ICONES
PASTA=ICONES/'abertura'
# largura, altura (pontos), densidade: aparelhos
TELAS=[(375,667,2),  # 8, SE de 2ª e 3ª geração
 (375,812,3),        # X, XS, 11 Pro, 12 mini, 13 mini
 (414,896,2),        # XR, 11
 (414,896,3),        # XS Max, 11 Pro Max
 (390,844,3),        # 12, 13, 14, 16e
 (393,852,3),        # 14 Pro, 15, 15 Pro, 16
 (402,874,3),        # 16 Pro, 17, 17 Pro
 (420,912,3),        # Air
 (428,926,3),        # 12 e 13 Pro Max, 14 Plus
 (430,932,3),        # 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus
 (440,956,3)]        # 16 e 17 Pro Max
nome=lambda w,h,d: f'{w*d}x{h*d}.png'
def arquivos():
    f=[PASTA/nome(*t) for t in TELAS]; assert all(x.exists() for x in f),'faltam telas de abertura: python3 ferramentas/abertura.py'
    return f
def links():
    return ''.join(f'\n<link rel="apple-touch-startup-image" media="screen and (device-width:{w}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:{d}) and (orientation:portrait)" href="abertura/{nome(w,h,d)}">' for w,h,d in TELAS)
def desenha(w,h,d):
    from PIL import Image,ImageDraw
    k=3; lado=120*d; s=lado*k; im=Image.new('RGB',(s,s),'#04090b'); g=ImageDraw.Draw(im); c=s/2; u=s/150
    for r,e,cor in((62,1.2,'#1d5a68'),): g.ellipse([c-r*u,c-r*u,c+r*u,c+r*u],outline=cor,width=round(e*u))
    for a,b in((178,278),(300,336),(0,96),(118,154)): g.arc([c-72*u,c-72*u,c+72*u,c+72*u],a,b,fill='#45dcf2',width=round(3.4*u))
    # a mesma marca do cabeçalho do app (MARCA em app/app.js), em quadro de 32
    m=lambda pts: [(c+(x-16)*2.65*u,c+(y-16.8)*2.65*u) for x,y in pts]
    g.polygon(m([(2,4),(10.2,4),(17.2,21.2),(13.4,29.5)]),fill='#7feaf8'); g.polygon(m([(30,4),(22.6,4),(17.3,16.6),(20.6,24.8)]),fill='#3fb4c8')
    t=Image.new('RGB',(w*d,h*d),'#04090b'); t.paste(im.resize((lado,lado),Image.LANCZOS),((w*d-lado)//2,(h*d-lado)//2))
    return t.quantize(8,dither=Image.Dither.NONE)
if __name__=='__main__':
    PASTA.mkdir(parents=True,exist_ok=True)
    for f in PASTA.glob('*.png'): f.unlink()
    for t in TELAS: desenha(*t).save(PASTA/nome(*t),optimize=True)
    print(len(TELAS),'telas,',sum(f.stat().st_size for f in arquivos())//1024,'KB')
