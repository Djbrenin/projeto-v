"""Passo 4. Junta malha, pesos e texturas. Usa só arquivos que estão no git; não precisa do Blender.
  app/body.js   medidas do corpo (pequeno, carrega antes da primeira tela)
  app/malha.js  malha compactada e texturas (grande, carrega depois da primeira tela)

    python3 ferramentas/avatar/mh_pack.py [pasta de saída]"""
import numpy as np,json,base64,io
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from caminhos import APP,avatar,grava
from mh_extra import extra
from mh_malha import compacta
from PIL import Image
d=np.load(avatar('low.npz'),allow_pickle=True); q=np.load(avatar('lowdisp.npz'))
P=d['P'].copy(); F=d['F'];FT=d['FT'];G=d['G']; P[np.unique(F[G=='body'])]=q['P']; VT=d['VT'];W=d['W'];names=list(d['names'])
eye=G!='body'; key=np.stack([F.ravel(),FT.ravel()],1); uq,inv=np.unique(key,axis=0,return_inverse=True); Q=inv.reshape(F.shape); tri=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]); tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
kind=np.zeros(len(uq),'u1'); kind[np.unique(Q[eye])]=255
v=P[uq[:,0]]; uv=VT[uq[:,1]]; w=W[uq[:,0]]; o=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,o,1); ww[ww<.02]=0; ww/=ww.sum(1,keepdims=True); wi=np.floor(ww*255).astype(int); wi[:,0]+=255-wi.sum(1)
# relevo dos músculos e normais
m_,w_,N_=extra(P,F,uq,VT,np.array(Image.open(avatar('id.png')))); mi=m_[uq[:,0]].astype('u1'); mw=np.round(w_[uq[:,0]]*255).astype('u1'); nn=np.round(N_[uq[:,0]]*127).astype('i1')
lo=v.min(0);hi_=v.max(0); u16=lambda a:np.round(np.clip(a,0,1)*65535).astype('<u2')
z,num,_,_=compacta(u16((v-lo)/(hi_-lo)),u16(uv),o.astype('u1'),wi.astype('u1'),kind,mi,mw,nn,tri)
R=lambda a:np.round(np.atleast_1d(a),5).tolist()
MUS=['none','peitoral','ombro','ombro_post','trapezio','dorsal','costas_medias','lombar','abdomen','obliquos','biceps','triceps','antebraco','gluteos','quadriceps','posterior','adutores','panturrilha']
meta=dict(**num,lo=R(lo),hi=R(hi_),bones=[str(x) for x in names],mus=MUS,J={k[2:]:(R(d[k]) if d[k].ndim else round(float(d[k]),5)) for k in d.files if k.startswith('J_')})
def img(f,fmt,size=None,rs=Image.LANCZOS,**k):
    im=Image.open(avatar(f)); im=im.resize((size,size),rs) if size else im; b=io.BytesIO(); im.save(b,fmt,**k); print(f,len(b.getvalue())//1024,'KB'); return f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
tex=dict(cor=img('cor.png','WEBP',quality=82,method=6),nor=img('nor.png','WEBP',quality=84,method=6),ao=img('ao.png','WEBP',quality=80,method=6),id=img('id.png','WEBP',1024,Image.NEAREST,lossless=True,quality=100,method=6))
D=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else APP; C='/* Corpo do avatar. Malha base: MakeHuman (domínio público, CC0). Músculos, relevo e texturas gerados para o Projeto V\n   por ferramentas/avatar/mh_*.py com Blender. %s */\n'
grava(D/'body.js',C%'Este arquivo traz só as medidas; a malha e as texturas estão em malha.js.'+'window.BODY='+json.dumps(meta,separators=(',',':'))+';\n')
grava(D/'malha.js',C%'Malha compactada por mh_malha.py; engine.js abre.'+'window.BODY.z="'+base64.b64encode(z).decode()+'";\nwindow.BODY.tex='+json.dumps(tex,separators=(',',':'))+';\nif(window.BODY.chegou)window.BODY.chegou();\n')
print('verts',len(v),'tris',len(tri),names)
