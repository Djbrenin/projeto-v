"""Dados por vértice para o avatar vivo: músculo dominante, relevo da barriga do músculo (0 na borda, 1 no centro) e normal suave."""
import numpy as np
from PIL import Image
from collections import deque
def extra(P,F4,uq,VT,g):
    """P: vértices soldados; F4: faces quad; uq: pares (vértice, uv) finais; g: mapa de ids 2048"""
    n=len(P); tri=np.concatenate([F4[:,[0,1,2]],F4[:,[0,2,3]]]); a,b,c=P[tri[:,0]],P[tri[:,1]],P[tri[:,2]]; fn=np.cross(b-a,c-a); N=np.zeros((n,3)); [np.add.at(N,tri[:,k],fn) for k in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    T=g.shape[0]; uv=VT[uq[:,1]]; best=np.zeros((n,18)); 
    for dx in(-3,0,3):
        for dy in(-3,0,3):
            x=np.clip((uv[:,0]*T+dx).astype(int),0,T-1); y=np.clip((uv[:,1]*T+dy).astype(int),0,T-1); np.add.at(best,(uq[:,0],g[y,x]),1)
    m=best.argmax(1)
    ed=np.concatenate([F4[:,[0,1]],F4[:,[1,2]],F4[:,[2,3]],F4[:,[3,0]]]); ed=ed[ed[:,0]!=ed[:,1]]; ed=np.unique(np.sort(ed,1),axis=0); L=np.linalg.norm(P[ed[:,0]]-P[ed[:,1]],axis=1)
    adj=[[] for _ in range(n)]
    for (i,j),l in zip(ed,L): adj[i].append((j,l)); adj[j].append((i,l))
    import heapq
    D=np.full(n,np.inf); H=[]
    for i,j in ed:
        if m[i]!=m[j]:
            for k in(i,j):
                if D[k]>0: D[k]=0; H.append((0.,int(k)))
    D[m==0]=0; heapq.heapify(H)
    while H:
        d,i=heapq.heappop(H)
        if d>D[i]: continue
        for j,l in adj[i]:
            if m[j]==m[i] and d+l<D[j]: D[j]=d+l; heapq.heappush(H,(d+l,j))
    comp=np.full(n,-1); k=0
    for s in range(n):
        if comp[s]>=0 or m[s]==0: continue
        q=deque([s]); comp[s]=k
        while q:
            i=q.popleft()
            for j,_ in adj[i]:
                if comp[j]<0 and m[j]==m[i]: comp[j]=k; q.append(j)
        k+=1
    D[~np.isfinite(D)]=0; mx=np.zeros(k+1); np.maximum.at(mx,comp[comp>=0],D[comp>=0]); w=np.zeros(n); ok=comp>=0; w[ok]=D[ok]/np.maximum(np.minimum(mx[comp[ok]],.045)*.95,.008); w=np.clip(w,0,1); w=w*w*(3-2*w)
    deg=np.zeros(n); np.add.at(deg,ed[:,0],1); np.add.at(deg,ed[:,1],1)
    for _ in range(3):
        s=np.zeros(n); np.add.at(s,ed[:,0],w[ed[:,1]]); np.add.at(s,ed[:,1],w[ed[:,0]]); w=np.where(m==0,0,w*.5+s/np.maximum(deg,1)*.5)
    return m,w,N
