"""Passo 1. Malha humana (MakeHuman, CC0) -> pose de bind e ossos do avatar. Grava low.npz. Não precisa do Blender."""
import numpy as np
from mh_base import body
from caminhos import AVATAR
n_=lambda v:v/np.linalg.norm(v)
ANG=np.radians(42); U=np.array([np.sin(ANG),-np.cos(ANG),0]); M=np.array([-np.cos(ANG),-np.sin(ANG),0]); Z=np.array([0,0,1.])
S=np.array([.198,1.428,-.008]); E=S+U*.285; Wr=E+U*.255
HIP=np.array([.100,.945,-.004]); KNE=np.array([.110,.515,.008]); ANK=np.array([.115,.090,-.022])
def fr(ax,ref):
    y=n_(ax); x=n_(ref-y*(ref@y)); return np.stack([x,y,np.cross(x,y)],1)
def build():
    V,VT,F,FT,G,B,W=body(); b=G=='body'; lo=V[np.unique(F[b])].min(0); hi=V[np.unique(F[b])].max(0); s=1.78/(hi[1]-lo[1])
    o=np.array([0,lo[1],.022/s]); V=(V-o)*s; Bp={k:((h-o)*s,(t-o)*s) for k,(h,t,_) in B.items()}
    nv=len(V); T={}   # osso MH -> (R 3x3, t)
    I=np.eye(3)
    def rig(a0,F0,a1,F1,sc=1.,iso=1.): # escala sc ao longo do eixo, iso nas outras
        R=F1@np.diag([iso,sc,iso])@F0.T; return R,a1-R@a0
    for k in Bp: T[k]=(I,np.zeros(3))
    for sd,mx in(('L',1),('R',-1)):
        m=np.array([mx,1,1.]); h=lambda k,e=0:Bp[k+'.'+sd][e]
        Sm,Em,Wm=h('upperarm01'),h('lowerarm01'),h('wrist'); u=Em-Sm; f=Wm-Em; hx=np.cross(u,f)
        U_,S_,E_,W_=U*m,S*m,E*m,Wr*m; Hb=np.cross(U_,Z)
        for k in('clavicle','shoulder01'):
            w={'clavicle':.35,'shoulder01':.9}[k]; T[k+'.'+sd]=(I,(S_-Sm)*w)
        a=rig(Sm,fr(u,hx),S_,fr(U_,Hb),.285/np.linalg.norm(u)); T['upperarm01.'+sd]=T['upperarm02.'+sd]=a
        hd=h('finger3-1')-Wm; th=h('finger2-1')-h('finger5-1'); hm=np.cross(hd,th)
        T['lowerarm01.'+sd]=rig(Em,fr(f,hx),E_,fr(U_,Hb),.255/np.linalg.norm(f))
        mid=n_(n_(hx-n_(f)*(hx@n_(f)))+n_(hm-n_(f)*(hm@n_(f))))
        T['lowerarm02.'+sd]=rig(Em,fr(f,mid),E_,fr(U_,Hb),.255/np.linalg.norm(f))
        Hn=rig(Wm,fr(hd,hm),W_,fr(U_,Hb)); T['wrist.'+sd]=Hn
        for i in range(1,5): T[f'metacarpal{i}.{sd}']=Hn
        for j in(1,2,3): T[f'finger1-{j}.{sd}']=Hn
        for i in range(2,6):
            p=Hn[0]@h(f'finger{i}-1')+Hn[1]; ref=Hn[0].T@Z
            for j in(1,2,3):
                a0,a1=Bp[f'finger{i}-{j}.{sd}']; d=a1-a0; dr=n_(U_+Z*(.10,.03,-.04,-.12)[i-2])
                T[f'finger{i}-{j}.{sd}']=rig(a0,fr(d,ref),p,fr(dr,Z)); p=p+dr*np.linalg.norm(d)
        Hm,Km,Am=h('upperleg01'),h('lowerleg01'),h('foot'); H_,K_,A_=HIP*m,KNE*m,ANK*m; X=np.array([1.,0,0])
        Am=Am+np.array([0,.009,0])
        a=rig(Hm,fr(Km-Hm,X),H_,fr(K_-H_,X),np.linalg.norm(K_-H_)/np.linalg.norm(Km-Hm)); T['upperleg01.'+sd]=T['upperleg02.'+sd]=a
        a=rig(Km,fr(Am-Km,X),K_,fr(A_-K_,X),np.linalg.norm(A_-K_)/np.linalg.norm(Am-Km)); T['lowerleg01.'+sd]=T['lowerleg02.'+sd]=a
        sy=A_[1]/Am[1]; ft=(np.diag([1,sy,1.]),A_-np.diag([1,sy,1.])@Am); T['foot.'+sd]=ft
        for i in range(1,6):
            for j in(1,2,3):
                if f'toe{i}-{j}.{sd}' in T: T[f'toe{i}-{j}.{sd}']=ft
        T['pelvis.'+sd]=(I,(H_-Hm)*.5)
    acc=np.zeros((nv,3)); sw=np.zeros(nv)
    names=['pelvis','spine','chest','neck','head']+[a+s_ for s_ in'LR' for a in('clav','uarm','farm','hand',*[f'f{i}{j}' for i in(2,3,4,5) for j in(1,2,3)],'thumb','thigh','shank','foot')]
    def my(k):
        q,_,s_=k.partition('.')
        if q in('root','spine05','pelvis'): return 'pelvis'
        if q in('spine04','spine03'): return 'spine'
        if q in('spine02','spine01','breast'): return 'chest'
        if q.startswith('neck'): return 'neck'
        for a,b_ in(('clavicle','clav'),('shoulder','clav'),('upperarm','uarm'),('lowerarm','farm'),('wrist','hand'),('metacarpal','hand'),('finger1-1','hand'),('finger1','thumb'),('upperleg','thigh'),('lowerleg','shank'),('foot','foot'),('toe','foot')):
            if q.startswith(a): return b_+s_
        if q.startswith('finger'): return 'f'+q[6]+q[-1]+s_
        return 'head'
    WW=np.zeros((nv,len(names)))
    for k,l in W.items():
        i=np.array([x[0] for x in l]); w=np.array([x[1] for x in l]); R,t=T[k]; acc[i]+=w[:,None]*(V[i]@R.T+t); sw[i]+=w; WW[i,names.index(my(k))]+=w
    ok=sw>1e-6; P=V.copy(); P[ok]=acc[ok]/sw[ok,None]; WW[ok]/=sw[ok,None]
    use=b|np.isin(G,['helper-l-eye','helper-r-eye'])
    fk=T['finger3-1.L']; k1=np.linalg.norm(T['finger3-1.L'][0]@Bp['finger3-1.L'][0]+T['finger3-1.L'][1]-Wr); k2=k1+np.linalg.norm(Bp['finger3-1.L'][1]-Bp['finger3-1.L'][0])
    k3=k2+np.linalg.norm(Bp['finger3-2.L'][1]-Bp['finger3-2.L'][0]); th_=T['finger1-2.L'][0]@Bp['finger1-2.L'][0]+T['finger1-2.L'][1]
    DED=np.array([[T[f'finger{i}-{j}.L'][0]@Bp[f'finger{i}-{j}.L'][0]+T[f'finger{i}-{j}.L'][1] for j in(1,2,3)] for i in(2,3,4,5)])
    print('nós dos dedos',k1,k2,'sem peso',(~ok[np.unique(F[use])]).sum())
    return P,VT,F[use],FT[use],G[use],WW,names,dict(U=U,M=M,S=S,E=E,W=Wr,HIP=HIP,KNE=KNE,ANK=ANK,K1=k1,K2=k2,K3=k3,TH=th_,DED=DED)
if __name__=='__main__':
    P,VT,F,FT,G,WW,names,J=build(); u=np.unique(F); print(P[u].min(0),P[u].max(0)); np.savez(AVATAR/'low.npz',P=P,VT=VT,F=F,FT=FT,G=G,W=WW,names=np.array(names),**{'J_'+k:v for k,v in J.items()})
