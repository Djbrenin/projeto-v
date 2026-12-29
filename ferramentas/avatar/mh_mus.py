"""Atlas muscular: curvas de fibra por músculo -> identidade, direção, tendão, relevo e cor por ponto."""
import numpy as np
from mh_build import U,M,S,E,Wr as W,HIP,KNE,ANK
f4='f4'
MUS=['none','peitoral','ombro','ombro_post','trapezio','dorsal','costas_medias','lombar','abdomen','obliquos','biceps','triceps','antebraco','gluteos','quadriceps','posterior','adutores','panturrilha']
from caminhos import avatar
_h=np.load(avatar('hi.npz')); HP=_h['HP']; HN=_h['HN']; L=HP[:,0]>-.004; HP=HP[L]; HN=HN[L]
ang=lambda c,s:np.degrees(np.arctan2(s,c))%360
_r=np.linalg.norm(np.cross(HP-S,U),axis=1); _s=(HP-S)@U
armv=(_r<.085)&(_s>-.02)&(HP@M*0+HP[:,0]>.17)
legv=(HP[:,1]<.93)&~((_s>.1)&(_r<.09))
torv=(HP[:,1]>.84)&(HP[:,1]<1.50)&~((_s>.045)&(_r<.075)&(HP[:,0]>.20))
def pick(mask,co,c0,a,a0,tol):
    m=mask&(np.abs(co-c0)<tol); i=np.where(m)[0]; da=np.abs((a[i]-a0+180)%360-180); j=i[np.lexsort((-np.linalg.norm(HP[i],axis=1)*0,da.round(0)))[:12]]; return HP[j].mean(0)
def pt(x,y,z): return HP[np.linalg.norm(HP-np.array([x,y,z]),axis=1).argmin()]
_as=np.where(_s<.285,_s/.285,1+(_s-.285)/.255); _aa=ang((HP-S)[:,2],-(HP-S)@M)
def arm(s,a): return pick(armv,_as,s,_aa,a,.02)
def _leg():
    y=HP[:,1]; s=np.where(y>KNE[1],(HIP[1]-y)/(HIP[1]-KNE[1]),1+(KNE[1]-y)/(KNE[1]-ANK[1])); t=np.clip(s,0,1)[:,None]; t2=np.clip(s-1,0,1.2)[:,None]
    c=np.where(s[:,None]<1,HIP+(KNE-HIP)*t,KNE+(ANK-KNE)*t2); return s,ang(HP[:,2]-c[:,2],HP[:,0]-c[:,0])
_ls,_la=_leg()
def leg(s,a): return pick(legv,_ls,s,_la,a,.02)
_ta=ang(HP[:,2]-.02,HP[:,0])
def tor(y,a): return pick(torv,HP[:,1],y,_ta,a,.008)
L_=[]
TA={'peitoral esternal':.012,'latissimo':.20,'gluteo maximo':.035,'trapezio medio':.12,'trapezio inferior':.05,'temporal':0,'gastrocnemio medial':.03,'gastrocnemio lateral':.03}
TB={'peitoral esternal':1,'peitoral clavicular':1,'deltoide anterior':1,'deltoide lateral':1,'deltoide posterior':1,'trapezio superior':1,'trapezio medio':.93,'trapezio inferior':.93,'infraespinhal':.93,'redondo maior':1,'romboide':1,'latissimo':1,'serratil':1,'obliquo externo':.86,'esternocleido':.94,'escalenos':1,'infra-hioideos':1,'masseter':1,'temporal':.85,'frontal':.80,'zigomatico':1,'mento':1,
 'biceps':.86,'braquial':1,'triceps lateral':.74,'triceps longo':.76,'triceps medial':.9,'braquiorradial':.70,'ext radial':.64,'ext dedos':.66,'ext ulnar':.70,'ancôneo':1,'flex ulnar':.74,'palmar':.62,'flex radial':.64,'pronador':1,'flex polegar':.75,
 'gluteo maximo':.93,'gluteo medio':1,'tensor fascia lata':.92,'sartorio':.93,'reto femoral':.84,'vasto lateral':.89,'vasto medial':.95,'adutores':1,'gracil':.88,'biceps femoral':.85,'semitendineo':.74,'semimembranoso':.92,'gastrocnemio medial':.88,'gastrocnemio lateral':.88,'soleo':.90,'tibial anterior':.66,'ext longo':.66,'fibular':.70}
def m(n,g,r,ten,*G):
    k=n; ten=(1.,1.) if ten[0]>=1 else ((.075,.93) if n.startswith('reto ') and n!='reto femoral' else (TA.get(k,0.),TB.get(k,ten[1]))); L_.append((n,MUS.index(g),r,ten,[np.array(q,f4) for q in G]))
# ---- tronco frente
ins=[pt(.207,1.352,.052),pt(.214,1.338,.045),pt(.220,1.325,.035)]
for i,(y,a) in enumerate(((1.405,6),(1.375,5),(1.345,5),(1.315,5),(1.290,7),(1.276,14))): L0=(pt(.012+.004*i if i<5 else .05,y,.13)); q=pt(.105+.012*(i<3),1.37-.020*i if i<5 else 1.290,.12); m('pecE',"peitoral",.017,(.05,.93),[L0,q,ins[min(2,i//2)]]) if 0 else None
m('peitoral esternal','peitoral',.024,(.04,.90),[pt(.006,1.392,.10),pt(.10,1.385,.10),ins[0]],[pt(.005,1.355,.12),pt(.095,1.350,.12),ins[1]],[pt(.005,1.318,.12),pt(.095,1.318,.12),ins[1]],[pt(.007,1.288,.12),pt(.090,1.290,.12),ins[2]],[pt(.040,1.272,.12),pt(.115,1.284,.10),ins[2]])
m('peitoral clavicular','peitoral',.022,(.06,.90),[pt(.030,1.437,.08),pt(.115,1.412,.08),ins[0]],[pt(.075,1.452,.06),pt(.140,1.425,.07),ins[0]],[pt(.112,1.460,.045),pt(.165,1.420,.06),ins[0]])
di=arm(.54,75)
m('deltoide anterior','ombro',.019,(.05,.88),[pt(.135,1.468,.030),pt(.190,1.430,.060),arm(.30,35),di],[pt(.160,1.474,.015),pt(.215,1.440,.045),arm(.30,55),di])
m('deltoide lateral','ombro',.020,(.05,.88),[pt(.182,1.482,.0),pt(.240,1.435,.010),arm(.32,80),di],[pt(.190,1.480,-.020),pt(.242,1.430,-.020),arm(.32,100),di])
m('deltoide posterior','ombro_post',.020,(.10,.88),[pt(.176,1.468,-.045),pt(.222,1.425,-.050),arm(.32,122),di],[pt(.140,1.448,-.075),pt(.195,1.405,-.075),arm(.30,150),di])
m('trapezio superior','trapezio',.022,(.04,.92),[pt(.018,1.610,-.050),pt(.050,1.525,-.050),pt(.110,1.492,-.030),pt(.160,1.478,-.015)],[pt(.012,1.550,-.055),pt(.060,1.495,-.070),pt(.165,1.470,-.035)])
m('trapezio medio','trapezio',.022,(.14,.90),[pt(.008,1.495,-.080),pt(.080,1.470,-.085),pt(.158,1.460,-.055)],[pt(.008,1.445,-.10),pt(.070,1.438,-.10),pt(.140,1.446,-.075)])
m('trapezio inferior','trapezio',.022,(.10,.84),[pt(.008,1.385,-.11),pt(.050,1.408,-.11),pt(.105,1.432,-.09)],[pt(.008,1.300,-.11),pt(.040,1.365,-.11),pt(.098,1.426,-.09)],[pt(.008,1.205,-.10),pt(.026,1.300,-.11),pt(.085,1.412,-.10)])
m('infraespinhal','costas_medias',.019,(.04,.82),[pt(.088,1.395,-.11),pt(.135,1.408,-.09),pt(.190,1.395,-.065)],[pt(.082,1.355,-.11),pt(.140,1.378,-.09),pt(.198,1.378,-.055)],[pt(.092,1.322,-.11),pt(.150,1.352,-.085),pt(.202,1.362,-.045)])
m('redondo maior','costas_medias',.015,(.04,.86),[pt(.100,1.296,-.11),pt(.158,1.326,-.075),pt(.202,1.342,-.030)])
m('romboide','costas_medias',.014,(.10,.90),[pt(.045,1.345,-.11),pt(.080,1.310,-.11)],[pt(.036,1.305,-.11),pt(.070,1.278,-.11)])
la=pt(.196,1.325,-.020)
m('latissimo','dorsal',.030,(.20,.95),[pt(.022,1.235,-.11),pt(.090,1.262,-.11),pt(.155,1.300,-.07),la],[pt(.026,1.165,-.10),pt(.090,1.205,-.10),pt(.155,1.270,-.06),la],[pt(.034,1.100,-.09),pt(.095,1.150,-.08),pt(.155,1.235,-.04),la],[pt(.060,1.055,-.08),pt(.120,1.110,-.05),pt(.158,1.200,-.015),pt(.190,1.305,.0)])
m('fascia lombar','lombar',.022,(1.0,1.0),[pt(.012,.985,-.10),pt(.018,1.080,-.09),pt(.014,1.190,-.10)],[pt(.045,1.010,-.10),pt(.052,1.075,-.09),pt(.034,1.150,-.10)])
for y,a in((1.292,66),(1.262,62),(1.230,60),(1.198,59)): m('serratil','obliquos',.0125,(.10,.95),[tor(y,a-10),tor(y+.018,a+8),tor(y+.040,a+26)])
m('obliquo externo','obliquos',.024,(.05,.80),[tor(1.236,54),tor(1.170,47),tor(1.100,42)],[tor(1.212,68),tor(1.130,56),tor(1.050,43)],[tor(1.180,82),tor(1.095,66),tor(1.010,46)],[tor(1.150,98),tor(1.080,86),tor(1.030,72)])
m('aponeurose','obliquos',.015,(1.0,1.0),[tor(1.020,44),tor(.975,36),tor(.930,25)])
for i,(a,b) in enumerate(((1.268,1.222),(1.214,1.168),(1.160,1.112),(1.104,.925))): m('reto %d'%i,'abdomen',.0185,(.09,.92),[tor(a,10),tor((a+b)/2,10),tor(b,10 if i<3 else 5)],[tor(a,27),tor((a+b)/2,29),tor(b,29 if i<3 else 13)])
# ---- pescoço e cabeça
m('esternocleido','none',.013,(.12,.86),[pt(.016,1.462,.075),pt(.042,1.540,.045),pt(.066,1.622,-.010)])
m('escalenos','none',.016,(.1,.9),[pt(.080,1.490,.020),pt(.058,1.560,.0),pt(.058,1.610,-.020)])
m('infra-hioideos','none',.014,(.1,.9),[pt(.008,1.465,.075),pt(.010,1.520,.070),pt(.012,1.565,.095)],[pt(.024,1.500,.065),pt(.026,1.560,.090)])
m('masseter','none',.020,(.2,.9),[pt(.066,1.648,.070),pt(.060,1.612,.060),pt(.054,1.588,.065)],[pt(.055,1.645,.095),pt(.052,1.610,.085)])
m('temporal','none',.020,(.55,1.),[pt(.074,1.660,.050),pt(.076,1.695,.045),pt(.070,1.722,.040)],[pt(.066,1.672,.085),pt(.068,1.700,.075),pt(.062,1.722,.065)])
m('frontal','none',.016,(.05,.70),[pt(.012,1.690,.135),pt(.013,1.722,.130),pt(.014,1.752,.112)],[pt(.036,1.692,.125),pt(.037,1.724,.118),pt(.036,1.750,.100)])
m('zigomatico','none',.013,(.2,.9),[pt(.058,1.655,.095),pt(.040,1.628,.118),pt(.026,1.606,.128)],[pt(.036,1.640,.120),pt(.024,1.615,.130)])
m('mento','none',.016,(.1,.9),[pt(.022,1.596,.128),pt(.020,1.572,.125)],[pt(.036,1.600,.112),pt(.034,1.574,.105)])
m('nariz','none',.009,(1.,1.),[pt(.002,1.685,.138),pt(.004,1.640,.150)],[pt(.014,1.632,.138),pt(.010,1.655,.138)])
# ---- braço
m('biceps','biceps',.0175,(.12,.83),[arm(.14,352),arm(.55,8),arm(1.03,350)],[arm(.16,322),arm(.55,335),arm(1.03,340)])
m('braquial','biceps',.013,(.05,.85),[arm(.52,52),arm(.75,45),arm(.98,38)],[arm(.62,296),arm(.98,310)])
m('triceps lateral','triceps',.017,(.05,.66),[arm(.24,128),arm(.55,122),arm(.92,158)],[arm(.36,98),arm(.60,96),arm(.92,140)])
m('triceps longo','triceps',.018,(.05,.68),[pt(.196,1.365,-.045),arm(.35,205),arm(.65,205),arm(.95,180)],[arm(.18,235),arm(.50,232),arm(.90,205)])
m('triceps medial','triceps',.012,(.05,.8),[arm(.60,258),arm(.80,252),arm(.97,228)])
m('braquiorradial','antebraco',.014,(.04,.60),[arm(.80,72),arm(1.12,48),arm(1.50,22),arm(1.92,12)])
m('ext radial','antebraco',.0125,(.06,.52),[arm(.90,92),arm(1.18,74),arm(1.55,48),arm(1.94,38)])
m('ext dedos','antebraco',.0125,(.06,.55),[arm(1.00,112),arm(1.30,98),arm(1.60,82),arm(1.94,82)])
m('ext ulnar','antebraco',.0125,(.06,.60),[arm(1.03,140),arm(1.35,130),arm(1.65,122),arm(1.94,126)])
m('ancôneo','antebraco',.012,(.1,.9),[arm(1.00,165),arm(1.18,160),arm(1.42,158)])
m('flex ulnar','antebraco',.0135,(.06,.62),[arm(1.02,232),arm(1.35,215),arm(1.65,205),arm(1.94,210)])
m('palmar','antebraco',.0135,(.05,.50),[arm(1.02,268),arm(1.35,262),arm(1.65,262),arm(1.94,265)])
m('flex radial','antebraco',.0135,(.05,.50),[arm(1.02,298),arm(1.35,300),arm(1.65,300),arm(1.94,302)])
m('pronador','antebraco',.013,(.06,.85),[arm(.99,318),arm(1.18,338),arm(1.42,350)])
m('flex polegar','antebraco',.012,(.1,.62),[arm(1.45,332),arm(1.70,336),arm(1.94,338)])
# ---- quadril e perna
m('gluteo maximo','gluteos',.033,(.07,.88),[pt(.030,1.035,-.09),pt(.105,.985,-.10),pt(.166,.900,-.035)],[pt(.020,.995,-.10),pt(.090,.935,-.12),pt(.162,.862,-.045)],[pt(.016,.950,-.11),pt(.075,.890,-.12),pt(.150,.830,-.060)],[pt(.022,.905,-.11),pt(.070,.862,-.11),pt(.130,.812,-.075)])
m('gluteo medio','gluteos',.024,(.10,.86),[pt(.085,1.060,-.07),pt(.140,1.005,-.045),pt(.176,.925,-.005)],[pt(.130,1.050,-.02),pt(.162,.995,-.010),pt(.180,.925,.010)])
m('tensor fascia lata','none',.016,(.06,.88),[pt(.136,1.020,.055),pt(.165,.955,.050),pt(.180,.870,.030)])
m('trato iliotibial','none',.0115,(1.,1.),[pt(.182,.880,.0),leg(.45,95),leg(.75,92),leg(1.02,75)])
m('sartorio','none',.0115,(.05,.86),[pt(.122,1.005,.080),leg(.10,352),leg(.35,322),leg(.65,298),leg(.95,278),leg(1.10,300)])
m('reto femoral','quadriceps',.0205,(.10,.82),[pt(.128,.960,.080),leg(.25,8),leg(.55,4),leg(.88,2)])
m('vasto lateral','quadriceps',.023,(.06,.84),[leg(.10,62),leg(.35,42),leg(.65,36),leg(.92,24)],[leg(.18,84),leg(.45,70),leg(.72,60),leg(.94,42)])
m('vasto medial','quadriceps',.020,(.06,.88),[leg(.30,340),leg(.62,331),leg(.94,338)],[leg(.52,318),leg(.76,308),leg(.99,322)])
m('adutores','adutores',.022,(.08,.92),[pt(.030,.905,.060),leg(.18,318),leg(.42,308)],[pt(.018,.880,.030),leg(.20,292),leg(.52,288)])
m('gracil','adutores',.012,(.06,.80),[pt(.014,.868,-.01),leg(.30,266),leg(.65,258),leg(1.05,268)])
m('biceps femoral','posterior',.021,(.10,.78),[leg(.16,172),leg(.45,156),leg(.75,142),leg(1.06,112)],[leg(.30,132),leg(.55,128),leg(.88,122)])
m('semitendineo','posterior',.019,(.08,.66),[leg(.16,192),leg(.45,190),leg(.75,208),leg(1.08,250)])
m('semimembranoso','posterior',.017,(.10,.82),[leg(.22,222),leg(.50,226),leg(.80,234),leg(1.03,238)])
m('patela','none',.019,(1.,1.),[leg(.94,0),leg(1.03,0),leg(1.12,356)])
m('gastrocnemio medial','panturrilha',.024,(.07,.86),[leg(.96,200),leg(1.15,196),leg(1.38,194),leg(1.54,188)],[leg(1.04,232),leg(1.24,232),leg(1.46,212)])
m('gastrocnemio lateral','panturrilha',.022,(.07,.84),[leg(.96,164),leg(1.14,168),leg(1.32,168),leg(1.48,172)],[leg(1.04,132),leg(1.20,134),leg(1.40,150)])
m('soleo','panturrilha',.0135,(.05,.80),[leg(1.18,110),leg(1.45,122),leg(1.76,150)],[leg(1.26,258),leg(1.50,240),leg(1.78,212)])
m('tendao de aquiles','none',.013,(1.,1.),[leg(1.58,181),leg(1.78,180),leg(2.0,180)])
m('tibial anterior','none',.015,(.05,.56),[leg(1.06,36),leg(1.28,24),leg(1.55,10),leg(1.95,342)])
m('ext longo','none',.0115,(.05,.56),[leg(1.08,58),leg(1.35,48),leg(1.62,32),leg(1.96,14)])
m('fibular','none',.0125,(.05,.58),[leg(1.06,88),leg(1.35,82),leg(1.65,92),leg(1.96,118)])
m('tibia','none',.0085,(1.,1.),[leg(1.12,338),leg(1.38,328),leg(1.68,316),leg(1.95,306)])
m('olecrano','none',.012,(1.,1.),[arm(.97,182),arm(1.02,184),arm(1.10,186)])
m('orbicular olho','none',.010,(0,1),[pt(.012,1.652,.12),pt(.030,1.646,.12),pt(.050,1.652,.10)],[pt(.012,1.690,.13),pt(.030,1.694,.125),pt(.052,1.688,.10)])
m('orbicular boca','none',.008,(0,1),[pt(.002,1.617,.145),pt(.018,1.612,.138),pt(.030,1.602,.125)],[pt(.002,1.588,.138),pt(.018,1.590,.133),pt(.030,1.600,.125)])
def hashn(i,j,s):
    n=(i.astype('i8')*374761393+j.astype('i8')*668265263+s*1274126177)&0x7fffffff; n=((n^(n>>13))*1274126177)&0x7fffffff; return ((n^(n>>16))&0xffff).astype(f4)/65535
def noise(x,y,s=0):
    i=np.floor(x);j=np.floor(y);fx=x-i;fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy); a=hashn(i,j,s);b=hashn(i+1,j,s);c=hashn(i,j+1,s);d=hashn(i+1,j+1,s); return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smoothpoly(G,n=14): # Catmull-Rom
    P=np.vstack([2*G[0]-G[1],G,2*G[-1]-G[-2]]); o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,max(3,n//(len(G)-1)),endpoint=False): o.append(.5*((2*P[i])+(-P[i-1]+P[i+1])*t+(2*P[i-1]-5*P[i]+4*P[i+1]-P[i+2])*t*t+(-P[i-1]+3*P[i]-3*P[i+1]+P[i+2])*t**3))
    o.append(P[-2]); return np.array(o,f4)
def campo(p,n):
    """p,n: pontos e normais (lado esquerdo). devolve id, u, v, tendão, distâncias"""
    N=len(p); D1=np.full(N,9.,f4);D2=D1.copy();I1=np.full(N,-1,'i4');uu=np.zeros(N,f4);vv=np.zeros(N,f4)
    for k,(nm,g,r,ten,Gs) in enumerate(L_):
        Q=[smoothpoly(G) for G in Gs]; A=np.vstack(Q); lo=A.min(0)-.05-r;hi=A.max(0)+.05+r; ix=np.where(((p>lo)&(p<hi)).all(1))[0]
        if not len(ix): continue
        x=p[ix];nn=n[ix];best=[];tt=[];lat=[]
        for q in Q:
            a=q[:-1];b=q[1:]-a;l2=(b*b).sum(1); sl=np.r_[0,np.cumsum(np.sqrt(l2))]; bd=np.full(len(ix),9.,f4);bt=np.zeros(len(ix),f4);bl=np.zeros(len(ix),f4)
            for s in range(len(a)):
                w=x-a[s];t=np.clip((w@b[s])/l2[s],0,1);e=w-t[:,None]*b[s];d=np.linalg.norm(e,axis=1);c=d<bd;bd[c]=d[c];bt[c]=(sl[s]+t[c]*(sl[s+1]-sl[s]))/sl[-1];tg=b[s]/np.sqrt(l2[s]);bl[c]=(e[c]*np.cross(tg,nn[c])).sum(1)
            # pontas afinam e penalizam ponto além da extremidade
            best.append(bd);tt.append(bt);lat.append(bl)
        B=np.stack(best);w=1/(B+.002)**3;w/=w.sum(0);t=(w*np.stack(tt)).sum(0);sg=np.arange(len(Q))[:,None]*2.*r; 
        # sentido lateral entre guias
        if len(Q)>1:
            mid0=Q[0][len(Q[0])//2];mid1=Q[-1][len(Q[-1])//2]; j=len(Q[0])//2; tg=Q[0][min(j+1,len(Q[0])-1)]-Q[0][j-1]; nr=HN[np.linalg.norm(HP-mid0,axis=1).argmin()]; s_=np.sign((mid1-mid0)@np.cross(tg,nr)) or 1; sg=sg*s_
        v=(w*(np.stack(lat)+sg)).sum(0); width=r*(.62+.38*np.sin(np.pi*np.clip(t,.0,1.))); d=B.min(0)/width
        a1=D1[ix];a2=D2[ix];c=d<a1; D2[ix]=np.where(c,a1,np.minimum(a2,d)); 
        i=ix[c];D1[i]=d[c];I1[i]=k;uu[i]=t[c];vv[i]=v[c]
    return I1,uu,vv,D1,D2
def pinta(p,n,fibras=True):
    """cor do músculo, altura (m), id do grupo, peso"""
    q=p.copy();sg=q[:,0]<0;q[:,0]=np.abs(q[:,0]);m_=n.copy();m_[sg,0]*=-1
    I,u,v,d1,d2=campo(q,m_); K=np.array([l[1] for l in L_]+[0]); R=np.array([l[2] for l in L_]+[.02],f4); ta=np.array([l[3][0] for l in L_]+[1.]);tb=np.array([l[3][1] for l in L_]+[1.]); I=np.where(I<0,len(L_),I)
    Ls=np.array([np.linalg.norm(np.diff(smoothpoly(l[4][0]),axis=0),axis=1).sum() for l in L_]+[.1],f4)[I]
    sd=I*7+sg*3; ul=u*Ls; e=(d2-d1)*R[I]*.72; far=sst(1.15,1.75,d1)
    f1=noise(v*300,ul*9,1)*.5+noise(v*620,ul*16,2)*.32+noise(v*1300,ul*30,3)*.18; f0=noise(v*110,ul*6,4)
    jit=(noise(v*230,ul*0+3,5)-.5)*.22+(noise(v*700,ul*0+1,6)-.5)*.10; al=ta[I]>=1
    T=np.maximum((1-sst(ta[I]*.55,ta[I]*1.25+.02,u+jit*ta[I]*1.6))*(ta[I]>0),sst(tb[I]-.05,tb[I]+.10,u+jit*.8)*(tb[I]<1)); T=np.where(al,1.-.25*sst(.55,.8,f0),T)
    y=q[:,1];x=q[:,0];z=q[:,2]
    # regiões especiais: crânio, mãos, pés, linha alba, orelha
    cr=sst(1.728,1.752,y+.35*np.clip(.02-z,-.06,.1))*1.; cr=np.maximum(cr,sst(.01,-.02,z)*sst(1.625,1.66,y)); T=np.maximum(T,cr*.93)
    ey=np.stack([x-.030,y-1.668],1);re=np.hypot(ey[:,0]/1.25,ey[:,1]);orb=(1-sst(.017,.024,re))*(z>.09); T=T*(1-orb*.75); 
    mo=np.hypot(x/1.7,y-1.602);orl=(1-sst(.011,.016,mo))*(z>.10);T=T*(1-orl*.7)
    s=(q-S)@U;ra=np.linalg.norm(np.cross(q-S,U),axis=1); hand=(s>.530)&(ra<.13)&(x>.45); hh=sst(.528,.548,s)*hand
    zz=(q-S)@np.array([0,0,1.]);tl=np.minimum.reduce([np.abs(zz-c-(s-.6)*k_) for c,k_ in((.026,.16),(.008,.05),(-.010,-.05),(-.027,-.16))]); th=1-sst(.0025,.0055,tl); T=T*(1-hh)+hh*(.42+.50*th+.25*(f0-.5))
    foot=sst(.105,.075,y)*(y<.12); tl=np.minimum.reduce([np.abs(x-c-(z-.02)*k_) for c,k_ in((.098,-.12),(.112,0),(.124,.08),(.136,.16),(.148,.26))]); th=1-sst(.002,.005,tl); T=T*(1-foot)+foot*(.45+.48*th+.25*(f0-.5))
    lalba=(1-sst(.0025,.0065,x))*(z>0)*sst(.90,.93,y)*(1-sst(1.40,1.43,y)); T=np.maximum(T,lalba*.95); esp=(1-sst(.003,.009,x))*(z<-.02)*(y>.98)*(y<1.60);T=np.maximum(T,esp*.9)
    T=np.clip(T,0,1); gro=np.exp(-(np.clip(e,0,None)/.0024)**2)*(1-far)*(1-hh)*(1-foot)
    # cor
    c=lambda h:(np.array([int(h[i:i+2],16) for i in(0,2,4)],f4)/255)**2.2
    deep,mid_,lite,pink,ten,tens=c('4a0d0c'),c('96281f'),c('c4503f'),c('e8ac9c'),c('f1e8dd'),c('c4a692')
    g=(f1*.72+f0*.28); col=deep+(mid_-deep)*sst(.20,.50,g)[:,None]; col=col+(lite-col)*(sst(.48,.68,g)*.85)[:,None]; col=col+(pink-col)*(sst(.62,.80,f1)*.70)[:,None]; col=col*(1-far*.35)[:,None]
    tc=ten+(tens-ten)*(sst(.35,.7,f1)*.62)[:,None]; tc=tc+(lite-tc)*(sst(.62,.80,f0)*.16)[:,None]
    col=col+(tc-col)*T[:,None]; col=col*(1-.80*gro*(1-.55*T))[:,None]
    # relevo
    bul=1-np.exp(-(np.clip(e,0,None)/.0060)); w=R[I]/.02
    h=bul*.0036*np.clip(w,.6,1.35)*(1-.45*T)-gro*.0016; h=h*(1-far)*(1-hh)*(1-foot)*(1-.8*cr); h+=hh*th*0
    if fibras: h=h+(f1-.5)*.00042*(1-.55*T)*(1-.6*cr)
    h=np.where((y>1.57)&(z>.02),h*.35,h)
    return col,h.astype(f4),K[I],((1-far)*(1-hh)*(1-foot)).astype(f4)
