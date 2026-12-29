"""Opcional, Blender. Mostra a pintura dos músculos sem assar: grava hipaint.npz e três imagens em testes/saida/."""
import numpy as np,sys
from mh_mus import *
import mh_view
from caminhos import AVATAR,SAIDA,avatar
SAIDA.mkdir(parents=True,exist_ok=True)
d=np.load(avatar('hi.npz')); P,N,F=d['HP'],d['HN'],d['hF']
col,h,g,w=pinta(P,N); Q=P+N*h[:,None]; np.savez(AVATAR/'hipaint.npz',col=col,h=h,g=g,w=w,Q=Q)
mh_view.shoot(Q,F,str(SAIDA/'avatar_corpo.png'),col,scale=2.9,sp=1.0,w=1700,h=1080,samp=20)

mh_view.shoot(Q,F,str(SAIDA/'avatar_rosto.png'),col,views=(15,),scale=.62,c=(0,1.52),w=800,h=900,samp=24)
mh_view.shoot(Q,F,str(SAIDA/'avatar_tronco.png'),col,views=(20,),scale=.75,c=(0,1.18),w=800,h=900,samp=24)
