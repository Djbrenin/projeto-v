"""Compacta a malha do avatar sem perder nenhum bit. O contrário (abrir) está em app/engine.js, função abreMalha.

1. Triângulos em ordem de vizinhança: a placa de vídeo reaproveita vértices já calculados, e o índice fica previsível.
2. Vértices na ordem em que aparecem. Cada um é previsto pelo triângulo ao lado (paralelogramo a+b-c); guarda-se só a diferença.
3. Bytes separados por tipo e deflate (zopfli, se estiver instalado: pip install zopfli; senão zlib, uns 4% maior)."""
import zlib,numpy as np
ARE,VER=15,14   # janelas de arestas e de vértices recentes; os mesmos números estão em engine.js
def ordena(I,n,C=16):
    ed={}
    for k,t in enumerate(I.tolist()):
        for r in range(3): ed.setdefault((t[r],t[(r+1)%3]),[]).append(k)
    T=I.tolist(); feito=[False]*len(T); viz=lambda e:[k for k in ed.get((e[1],e[0]),()) if not feito[k]]; val=[0]*n; saida=[]; ativas=[]; cache=[]; prox=0
    for t in T:
        for v in t: val[v]+=1
    while len(saida)<len(T):
        melhor=None; nota=-1e9
        for e in reversed(ativas[-24:]):
            ks=viz(e)
            if not ks: continue
            s=0
            for v in(*e,next((v for v in T[ks[0]] if v not in e),e[0])):
                if v in cache: q=cache.index(v); s+=.75 if q<3 else max(0,1-(q-3)/(C-3))**1.5
                s+=2*max(val[v],1)**-.5
            if s>nota: nota=s; melhor=ks[0]
        if melhor is None:
            while ativas and not viz(ativas[-1]): ativas.pop()
            if ativas: continue
            while feito[prox]: prox+=1
            melhor=prox
        t=T[melhor]; feito[melhor]=True; saida.append(melhor)
        for v in t:
            val[v]-=1
            if v in cache: cache.remove(v)
            cache.insert(0,v)
        del cache[C+3:]
        ativas=ativas[:-64]+[e for e in(ativas+[(t[0],t[1]),(t[1],t[2]),(t[2],t[0])])[-67:] if viz(e)] if len(ativas)>=64 else [e for e in ativas+[(t[0],t[1]),(t[1],t[2]),(t[2],t[0])] if viz(e)]
    return I[saida]
def cache(I,C=16):
    """Vértices calculados por triângulo com uma memória de C vértices (0,5 é o ideal; 3 é o pior)."""
    q=[]; m=0
    for v in I.ravel().tolist():
        if v not in q: m+=1; q.append(v); del q[:-C]
    return m/len(I)
def compacta(P,UV,BI,BW,K,MI,MW,N,tri):
    """Devolve (bytes compactados, dados para abrir, vértices intercalados, índices)."""
    n=len(P); J=ordena(tri.astype(int),n); E=[];V=[];ce=[];cv=[];ex=[];novo={};pred=[];X=[]
    def ref(v,p):
        if v not in novo: novo[v]=len(novo); pred.append(p); cv.append(0)
        elif v in V: cv.append(V.index(v)+1)
        else: cv.append(VER+1); ex.append(len(novo)-novo[v])
        if v in V: V.remove(v)
        V.insert(0,v); del V[VER:]
    for t in J.tolist():
        ac=next(((i,t[r],t[(r+1)%3],t[(r+2)%3],c) for i,(a,b,c) in enumerate(E) for r in range(3) if t[r]==b and t[(r+1)%3]==a),None)
        if ac: i,x,y,w,c=ac; ce.append(i); ref(w,(novo[x],novo[y],novo[c])); del E[i]
        else:
            x,y,w=t; ce.append(ARE)
            for v in t: u=max(0,len(novo)-1); ref(v,(u,u,u))
            E.insert(0,(x,y,w))
        E.insert(0,(y,w,x)); E.insert(0,(w,x,y)); del E[ARE:]; X+=[novo[x],novo[y],novo[w]]
    o=np.argsort([novo.get(v,1<<30) for v in range(n)],kind='stable')[:len(novo)]; m=len(o); a,b,c=np.array(pred).T; ex=np.array(ex,int)
    def dif(C,bits,par):
        C=C[o].astype(int); p=C[a]+C[b]-C[c] if par else C[b]; p[0]=0; h=1<<(bits-1); d=((C-p+h)%(1<<bits))-h; z=np.where(d<0,-2*d-1,2*d); return z.astype('u1').tobytes() if bits==8 else (z&255).astype('u1').tobytes()+(z>>8).astype('u1').tobytes()
    u8=lambda A:(A.reshape(n,-1)).view('u1') if A.dtype!=np.uint8 else A.reshape(n,-1)
    partes=[bytes(ce),bytes(cv),(ex&255).astype('u1').tobytes(),(ex>>8).astype('u1').tobytes()]+[dif(P[:,k],16,1) for k in range(3)]+[dif(UV[:,k],16,1) for k in range(2)]
    for A,par in((BI,0),(BW,1),(K,0),(MI,0),(MW,1),(N,1)): A=u8(A); partes+=[dif(A[:,k],8,par) for k in range(A.shape[1])]
    cru=b''.join(partes)
    try: import zopfli.zlib as Z; z=Z.compress(cru,numiterations=30)[2:-4]   # sem o cabeçalho do zlib
    except ImportError: d=zlib.compressobj(9,zlib.DEFLATED,-15); z=d.compress(cru)+d.flush()
    assert zlib.decompress(z,-15)==cru
    # como a placa de vídeo vai receber: 28 bytes por vértice, cada dado começando em múltiplo de 4
    B=np.zeros((m,28),'u1'); B[:,0:6]=P[o].astype('<u2').view('u1').reshape(m,6); B[:,8]=u8(K)[o,0]; B[:,9]=u8(MI)[o,0]; B[:,10]=u8(MW)[o,0]; B[:,12:16]=UV[o].astype('<u2').view('u1').reshape(m,4); B[:,16:20]=BI[o]; B[:,20:24]=BW[o]; B[:,24:27]=u8(N)[o]; X=np.array(X,'<u2')
    print('malha:',len(cru)//1024,'KB em',len(z)//1024,'KB; vértices calculados por triângulo: de',round(cache(tri),2),'para',round(cache(X.reshape(-1,3)),2))
    return z,dict(n=m,t=len(X)//3,cv=len(cv),ex=len(ex),cru=len(cru),soma=zlib.crc32(B.tobytes()+X.tobytes())),B,X
