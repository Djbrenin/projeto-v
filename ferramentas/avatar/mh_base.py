"""Lê a malha base, os alvos de forma e os pesos do MakeHuman (CC0) guardados em dados/avatar/makehuman."""
import numpy as np, json
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from caminhos import MAKEHUMAN
R=str(MAKEHUMAN)+'/'
def load():
    V=[];VT=[];F=[];FT=[];G=[];g=None
    for l in open(R+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]
        elif p[0]=='f':
            a=[x.split('/') for x in p[1:]]; F.append([int(x[0])-1 for x in a]); FT.append([int(x[1])-1 for x in a]); G.append(g)
    return np.array(V),np.array(VT),np.array(F),np.array(FT),np.array(G)
def target(V,name,w):
    for l in open(R+'targets/macrodetails/'+name):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split(); V[int(i)]+=w*np.array([float(x),float(y),float(z)])
def body():
    V,VT,F,FT,G=load()
    for r in('caucasian','african','asian'): target(V,f'{r}-male-young.target',1/3)
    m=.95   # entre músculo médio e máximo
    for mw,wt in(('maxmuscle',m),('averagemuscle',1-m)):
        for bw,ww in(('averageweight',.80),('minweight',.20)):
            target(V,f'universal-male-young-{mw}-{bw}.target',wt*ww)
            target(V,f'proportions/male-young-{mw}-{bw}-idealproportions.target',wt*ww*.85)
    sk=json.load(open(R+'rigs/default.mhskel')); J={k:V[i].mean(0) for k,i in sk['joints'].items()}
    B={k:(J[b['head']],J[b['tail']],b['parent']) for k,b in sk['bones'].items()}
    W=json.load(open(R+'rigs/default_weights.mhw'))['weights']
    return V,VT,F,FT,G,B,W
if __name__=='__main__':
    V,VT,F,FT,G,B,W=body(); b=G=='body'; vi=np.unique(F[b]); P=V[vi]; lo,hi=P.min(0),P.max(0); s=1.78/(hi[1]-lo[1]); print('n',len(vi),'quads',b.sum(),'esc',s,lo,hi)
    o=np.array([0,lo[1],0])
    f=lambda k,e=0:np.round((B[k][e]-o)*s,3)
    for k in('root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','clavicle.L','shoulder01.L','upperarm01.L','upperarm02.L','lowerarm01.L','lowerarm02.L','wrist.L','metacarpal2.L','finger3-1.L','finger3-2.L','finger3-3.L','pelvis.L','upperleg01.L','upperleg02.L','lowerleg01.L','lowerleg02.L','foot.L','toe1-1.L'): print(k,f(k),f(k,1),'pai',B[k][2])
    c=np.array([0,0,(B['spine03'][0][2])]);print('uv',VT[np.unique(FT[b])].min(0),VT[np.unique(FT[b])].max(0))
