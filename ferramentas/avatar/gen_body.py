"""ANTIGO: primeiro corpo do avatar (Forja), malha própria por campos de distância. O app atual usa mh_*.py.
Guardado como referência; grava em testes/saida/body_v1.js e não mexe no app. Precisa de scikit-image e fast-simplification."""
import numpy as np, base64, json, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
f32=np.float32
def V(*a): return np.array(a,f32)
ANG=np.radians(42)
U=V(np.sin(ANG),-np.cos(ANG),0); M=V(-np.cos(ANG),-np.sin(ANG),0); Z=V(0,0,1)
S=V(.188,1.425,-.012); E=S+U*.285; W=E+U*.255
HIP=V(.095,.925,0); KNE=V(.105,.505,.008); ANK=V(.11,.09,-.022)
MUS=['none','peitoral','ombro','ombro_post','trapezio','dorsal','costas_medias','lombar','abdomen','obliquos','biceps','triceps','antebraco','gluteos','quadriceps','posterior','adutores','panturrilha']
mid={n:i for i,n in enumerate(MUS)}
def smin(a,b,k):
    h=np.clip(k-np.abs(a-b),0,None)/k
    return np.minimum(a,b)-h*h*k*.25
def cone(p,a,b,ra,rb):
    pa=p-a; ba=b-a; h=np.clip((pa@ba)/(ba@ba),0,1)
    return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def basis(ax,up=Z):
    ax=ax/np.linalg.norm(ax); s=np.cross(up,ax); s/=np.linalg.norm(s); u=np.cross(ax,s); return np.stack([s,ax,u])
def ell(p,c,r,B=None):
    q=p-c
    if B is not None: q=q@B.T.astype(f32)
    r=V(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)
    return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
def box(p,c,h,B,rad):
    q=np.abs((p-c)@B.T.astype(f32))-(V(*h)-rad)
    return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-rad
def rx(deg): a=np.radians(deg); return np.array([[1,0,0],[0,np.cos(a),np.sin(a)],[0,-np.sin(a),np.cos(a)]])
def rz(deg): a=np.radians(deg); return np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1]])
Barm=np.stack([M,U,Z])   # x=medial y=ao longo z=frente

def muscles(p):
    m=[]
    def a(n,d,k): m.append((mid[n],d,k))
    a('peitoral',ell(p,V(.080,1.342,.070),(.100,.058,.034),rz(-10)),.034)
    a('peitoral',cone(p,V(.035,1.385,.062),V(.150,1.398,.040),.030,.030),.040)
    a('ombro',ell(p,V(.206,1.400,.004),(.050,.092,.056),rz(-30)),.045)
    a('ombro_post',ell(p,V(.190,1.402,-.042),(.054,.066,.034),rz(-30)),.040)
    a('trapezio',cone(p,V(.018,1.535,-.028),V(.150,1.462,-.026),.034,.028),.035)
    a('trapezio',ell(p,V(.040,1.43,-.076),(.070,.075,.026)),.045)
    a('costas_medias',ell(p,V(.058,1.325,-.088),(.066,.085,.026)),.045)
    a('dorsal',ell(p,V(.112,1.225,-.058),(.056,.150,.056),rz(-9)),.045)
    a('lombar',cone(p,V(.030,.985,-.078),V(.032,1.19,-.090),.030,.026),.022)
    for y,ry,rx_ in((1.012,.040,.030),(1.082,.031,.033),(1.142,.029,.034),(1.198,.027,.033)):
        a('abdomen',ell(p,V(.032,y,.080),(rx_,ry,.019)),.020)
    a('obliquos',ell(p,V(.108,1.075,.028),(.036,.085,.060),rz(4)),.03)
    a('biceps',ell(p,S+U*.162+Z*.022,(.040,.092,.040),Barm),.022)
    a('triceps',ell(p,S+U*.140-Z*.026-M*.012,(.040,.108,.040),Barm),.022)
    a('triceps',ell(p,S+U*.165-Z*.022+M*.014,(.032,.092,.036),Barm),.018)
    a('antebraco',ell(p,E+U*.068+Z*.012-M*.010,(.037,.092,.037),Barm),.026)
    a('antebraco',ell(p,E+U*.072-Z*.012+M*.008,(.034,.090,.034),Barm),.022)
    a('gluteos',ell(p,V(.078,.925,-.070),(.080,.090,.064),rx(-8)),.030)
    a('quadriceps',cone(p,V(.100,.850,.036),V(.106,.600,.034),.056,.039),.024)
    a('quadriceps',ell(p,V(.138,.700,.018),(.042,.145,.052)),.024)
    a('quadriceps',ell(p,V(.076,.585,.028),(.034,.062,.036),rz(10)),.014)
    a('posterior',ell(p,V(.122,.690,-.036),(.036,.155,.044)),.018)
    a('posterior',ell(p,V(.080,.680,-.036),(.036,.150,.044)),.018)
    a('adutores',ell(p,V(.052,.800,-.004),(.042,.100,.052),rz(6)),.024)
    a('panturrilha',ell(p,V(.090,.372,-.034),(.040,.095,.043)),.022)
    a('panturrilha',ell(p,V(.130,.382,-.030),(.036,.088,.041)),.022)
    return m
def hand(p):
    d=box(p,W+U*.048,(.0155,.050,.041),Barm,.013)
    d=smin(d,cone(p,W-U*.02,W+U*.02,.025,.024),.02)
    for i,zz in enumerate((.031,.0105,-.0105,-.031)):
        L=(.078,.088,.084,.066)[i]
        d=smin(d,cone(p,W+U*.088+Z*zz,W+U*(.088+L)+Z*zz*.92,.0112,.0092),.006)
    d=smin(d,cone(p,W+U*.022+Z*.030+M*.004,W+U*.062+Z*.058+M*.018,.0155,.0125),.014)
    d=smin(d,cone(p,W+U*.062+Z*.058+M*.018,W+U*.096+Z*.060+M*.026,.0122,.0105),.006)
    return d
def body(pp):
    p=pp.copy(); p[...,0]=np.abs(p[...,0])
    d=ell(p,V(0,.955,-.004),(.158,.105,.100))
    d=smin(d,ell(p,V(0,1.085,0),(.128,.135,.088)),.05)
    d=smin(d,ell(p,V(0,1.268,-.004),(.154,.190,.108)),.05)
    d=smin(d,cone(p,V(0,1.405,-.018),V(.150,1.418,-.016),.066,.050),.05)
    d=smin(d,cone(p,V(0,1.44,-.024),V(0,1.585,-.006),.057,.049),.045)
    # pernas
    leg=cone(p,V(.096,.880,0),KNE,.082,.049)
    leg=smin(leg,cone(p,KNE,ANK+V(0,.02,.004),.046,.030),.03)
    leg=smin(leg,ell(p,V(.106,.497,.030),(.034,.044,.028)),.02)
    leg=smin(leg,cone(p,V(.112,.42,.018),V(.112,.20,.004),.024,.020),.02)
    d=smin(d,leg,.035)
    arm=cone(p,S,E,.050,.037); arm=smin(arm,cone(p,E,W,.037,.0265),.02)
    arm=smin(arm,ell(p,E-Z*.012,(.030,.036,.030),Barm),.015)
    d=smin(d,arm,.04)
    ms=muscles(p); 
    best={}
    for i,dd,k in ms:
        d=smin(d,dd,k); best[i]=np.minimum(best[i],dd) if i in best else dd
    ids=list(best); st=np.stack([best[i] for i in ids],-1)
    o=np.argsort(st,-1)[...,:2]; m1=np.take_along_axis(st,o[...,:1],-1)[...,0]; m2=np.take_along_axis(st,o[...,1:2],-1)[...,0]
    d=d+.0036*np.exp(-((m2-m1)/.006)**2)*np.exp(-(np.maximum(m1,0)/.014)**2)
    # linha média
    front=(p[...,2]>.02)&(p[...,1]>.96)&(p[...,1]<1.39)
    d=d+np.where(front,.004*np.exp(-(p[...,0]/.007)**2),0)
    back=(p[...,2]<-.03)&(p[...,1]>.98)&(p[...,1]<1.44)
    d=d+np.where(back,.006*np.exp(-(p[...,0]/.010)**2),0)
    d=smin(d,hand(p),.012)
    # tênis
    shoe=cone(p,V(.111,.042,-.050),V(.119,.030,.104),.036,.029)
    shoe=smin(shoe,ell(p,V(.118,.040,.050),(.038,.042,.080)),.02)
    shoe=smin(shoe,cone(p,V(.111,.06,-.03),V(.111,.105,-.022),.039,.037),.02)
    shoe=np.maximum(shoe,-p[...,1]+.0)
    d=smin(d,shoe,.008)
    # cabeça
    h=ell(p,V(0,1.682,.008),(.077,.098,.093))
    h=smin(h,ell(p,V(0,1.622,.036),(.054,.050,.056)),.035)
    h=smin(h,cone(p,V(.012,1.578,.072),V(.050,1.612,.016),.017,.018),.022)     # mandíbula
    h=smin(h,ell(p,V(0,1.577,.082),(.021,.015,.017)),.016)                        # queixo
    h=smin(h,ell(p,V(0,1.641,.101),(.0100,.021,.0155)),.012)
    h=smin(h,ell(p,V(0,1.6285,.105),(.0145,.0070,.0100)),.008)
    h=smin(h,ell(p,V(0,1.6030,.091),(.0210,.0062,.0072)),.008)
    h=smin(h,ell(p,V(.030,1.676,.086),(.026,.007,.012)),.012)
    h=smin(h,ell(p,V(.050,1.640,.058),(.018,.014,.020)),.022)                      # maçã do rosto
    h=h+.007*np.exp(-(((p[...,0]-.030)/.016)**2+((p[...,1]-1.655)/.010)**2+((p[...,2]-.092)/.022)**2))
    h=smin(h,ell(p,V(.077,1.645,.004),(.009,.026,.016)),.008)
    d=smin(d,h,.022)
    # cabelo: laterais curtas + mechas penteadas para cima e para trás (assimétrico)
    q=pp.copy(); side_=np.clip((p[...,0]-.045)/.03,0,1)
    cap=ell(p,V(0,1.700,-.008),(.0815,.0935,.0985))
    line=1.727-side_*.088*np.clip((.052-p[...,2])/.05,0,1)
    cap=np.maximum(cap,np.where(p[...,2]>-.012,line-p[...,1],1.604-p[...,1]))
    top=np.full(p.shape[:-1],9.,f32)
    rng=np.random.RandomState(4)
    for r_ in range(5):
        for c_ in range(5):
            x0=(c_-2)*.0265+(.006 if r_%2 else -.004)+rng.uniform(-.003,.003); z0=.072-r_*.034
            y0=1.768-.9*x0*x0*6-(max(0,-z0-.01))*.42-(.012 if r_==0 else 0)
            dx=.012+rng.uniform(-.006,.008); L_=.044 if r_<2 else .034
            a_=V(x0,y0-.010,z0); b_=V(x0+dx,y0+(.030 if r_==0 else .020 if r_==1 else .010),z0-L_*(.35 if r_==0 else .75))
            top=np.minimum(top,cone(q,a_,b_,.0200,.0085)) if r_==0 and c_==0 else smin(top,cone(q,a_,b_,.0200,.0085),.0075)
    hair=smin(cap,top,.012)
    d2=smin(d,hair,.006)
    return d2,best,hair,h,shoe
def evalgrid(h):
    xs=np.arange(-.80,.80+h,h,f32); ys=np.arange(-.012,1.86,h,f32); zs=np.arange(-.20,.24,h,f32)
    out=np.empty((len(xs),len(ys),len(zs)),f32)
    for i in range(0,len(xs),24):
        g=np.stack(np.meshgrid(xs[i:i+24],ys,zs,indexing='ij'),-1).astype(f32); out[i:i+24]=body(g)[0]
    return out,xs,ys,zs
h=.0055
g,xs,ys,zs=evalgrid(h)
v,f,_,_=marching_cubes(g,0,spacing=(h,h,h)); v=v+np.array([xs[0],ys[0],zs[0]]); print('mc',len(v),len(f))
v,f=fs.simplify(v.astype(f32),f.astype(np.int32),target_count=int(sys.argv[1]) if len(sys.argv)>1 else 29000,agg=4)
print('dec',len(v),len(f))
v=v.astype(f32)
# maior componente
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
e=np.concatenate([f[:,[0,1]],f[:,[1,2]]]); n,c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2),directed=False)
big=np.bincount(c).argmax(); keep=c==big; print('comp',n,keep.sum()); mp=-np.ones(len(v),int); mp[keep]=np.arange(keep.sum()); f=mp[f[keep[f[:,0]]]]; v=v[keep]
# normais pelo gradiente do campo
eps=.0022; N=np.zeros_like(v)
for a in range(3):
    dv=np.zeros(3,f32); dv[a]=eps; N[:,a]=body(v+dv)[0]-body(v-dv)[0]
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
tn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); 
if ((tn*N[f[:,0]]).sum(1)>0).mean()<.5: f=f[:,::-1]
_,best,hair,head,shoe=body(v)
ids=np.array(list(best)); st=np.stack([best[i] for i in ids],-1); j=st.argmin(1); mus=ids[j]; dm=st.min(1)
mem=np.clip(1-(dm-.004)/.016,0,1); mem=mem*mem*(3-2*mem)
ax=np.abs(v[:,0]); av=np.c_[ax,v[:,1:]].astype(f32)
armd=np.minimum(cone(av,S,E,.06,.05),cone(av,E,W+U*.2,.06,.07))
reg=np.where(v[:,1]>1.55,np.clip(.5-(hair-.0026)/.007,0,1),(armd<0)*1.)
mem[(v[:,1]>1.56)|(v[:,1]<.115)]=0
# oclusão ambiente a partir do próprio campo de distância
occ=np.zeros(len(v))
for st_,wt_ in((.010,1.),(.022,.8),(.045,.6),(.080,.42),(.13,.26)):
    occ+=wt_*np.clip(st_-body((v+N*st_).astype(f32))[0],0,None)/st_
ao=np.clip(1-occ*.42,0,1); print('ao',np.percentile(ao,[1,10,50,90]).round(2))
# ossos (nome, a, b, raio)
B=[]
def b(n,a,c,r): B.append((n,np.array(a,float),np.array(c,float),r))
b('pelvis',(0,.90,0),(0,1.0,0),.13); b('spine',(0,1.03,0),(0,1.15,0),.125); b('chest',(0,1.22,0),(0,1.42,-.01),.135)
b('neck',(0,1.49,-.015),(0,1.56,0),.055); b('head',(0,1.62,.01),(0,1.74,.01),.08)
mir=lambda q:(-q[0],q[1],q[2])
for s,mm in (('L',lambda q:tuple(q)),('R',mir)):
    b('clav'+s,mm((.06,1.43,-.01)),mm((.15,1.43,-.012)),.062)
    b('uarm'+s,mm(S+U*.03),mm(E-U*.012),.045); b('farm'+s,mm(E+U*.012),mm(W-U*.01),.033)
    b('hand'+s,mm(W+U*.012),mm(W+U*.078),.024); b('fing1'+s,mm(W+U*.100),mm(W+U*.122),.014); b('fing2'+s,mm(W+U*.140),mm(W+U*.175),.012)
    b('thigh'+s,mm(HIP+V(0,-.05,0)),mm(KNE+V(0,.02,0)),.070); b('shank'+s,mm(KNE-V(0,.02,0)),mm(ANK+V(0,.03,0)),.040)
    b('foot'+s,mm((.111,.05,-.04)),mm((.124,.04,.12)),.040)
names=[x[0] for x in B]
D=np.stack([np.linalg.norm((lambda pa,ba:pa-np.clip((pa@ba)/(ba@ba),0,1)[:,None]*ba)(v-a,c-a),axis=1)/r for _,a,c,r in B],1)
side=np.array([1 if n[-1]=='L' else -1 if n[-1]=='R' else 0 for n in names])
D+=np.where((side[None]*v[:,:1])<-.004,60,0)*(side[None]!=0)
# polegar pertence à mão
th=((np.c_[ax,v[:,1:]]-(W+U*.03+Z*.045))@Z>-.004)&(((np.c_[ax,v[:,1:]]-W)@U)>.0)&(((np.c_[ax,v[:,1:]]-W)@U)<.115)&(((np.c_[ax,v[:,1:]]-W)@Z)>.0425)
for i,n in enumerate(names):
    if n.startswith('fing'): D[th,i]+=30
armset=np.array([n[:4] in('uarm','farm','hand','fing') for n in names]); legset=np.array([n[:5] in('thigh','shank') or n[:4]=='foot' for n in names])
sh=np.where(armset,4.6,np.where(legset,3.6,4.2))
Wt=np.exp(-sh[None]*D**1.35)
# mãos/dedos: transição mais dura
o=np.argsort(-Wt,1)[:,:4]; w=np.take_along_axis(Wt,o,1); w[w<w[:,:1]*.03]=0; w/=w.sum(1,keepdims=True)
wi=np.floor(w*255).astype(int); wi[:,0]+=255-wi.sum(1)
print('verts',len(v),'faces',len(f),'bones',len(names))
lo=v.min(0); hi=v.max(0); q=np.round((v-lo)/(hi-lo)*65535).astype('<u2')
buf=b''.join([q.tobytes(),np.round(N*127).astype('i1').tobytes(),mus.astype('u1').tobytes(),np.round(mem*255).astype('u1').tobytes(),np.round(reg*255).astype('u1').tobytes(),o.astype('u1').tobytes(),wi.astype('u1').tobytes(),np.round(ao*255).astype('u1').tobytes()])
pad=(-len(buf))%2; buf+=b'\0'*pad; fo=len(buf); buf+=f.astype('<u2').tobytes()
meta=dict(n=len(v),t=len(f),fo=fo,lo=lo.tolist(),hi=hi.tolist(),bones=names,mus=MUS)
R=lambda a:[round(float(x),4) for x in a]
meta['J']=dict(U=R(U),M=R(M),S=R(S),E=R(E),W=R(W),HIP=R(HIP),KNE=R(KNE),ANK=R(ANK))
import os,pathlib; O=pathlib.Path(__file__).resolve().parents[2]/'testes'/'saida'; O.mkdir(parents=True,exist_ok=True)
open(O/'body_v1.js','w').write('// Malha original do avatar, gerada por build/gen_body.py (base64: posições, normais, músculos, pesos de ossos)\nwindow.BODY='+json.dumps(meta,separators=(',',':'))+';\nwindow.BODY.b64="'+base64.b64encode(buf).decode()+'";\n')
print(os.path.getsize(O/'body_v1.js')//1024,'KB'); np.savez(O/'body_v1.npz',v=v,f=f,mus=mus,mem=mem,reg=reg)
