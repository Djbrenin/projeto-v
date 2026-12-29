"""Passo 2, Blender (pip install bpy). Lê low.npz e grava hi.npz e maps.npz: subdivide a malha e assa mapas de posição e normal (float) no UV."""
import bpy,numpy as np
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from caminhos import AVATAR,avatar
d=np.load(avatar('low.npz'),allow_pickle=True); P,VT,F,FT,G=d['P'],d['VT'],d['F'],d['FT'],d['G']; b=G=='body'; F=F[b]; FT=FT[b]
u,inv=np.unique(F,return_inverse=True); F=inv.reshape(F.shape); P=P[u]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
me=bpy.data.meshes.new('b'); me.from_pydata(P.tolist(),[],F.tolist()); uv=me.uv_layers.new(name='UV'); uv.data.foreach_set('uv',VT[FT.ravel()].astype('f4').ravel())
ob=bpy.data.objects.new('b',me); sc.collection.objects.link(ob); m=ob.modifiers.new('s','SUBSURF'); m.levels=3; m.render_levels=3; m.uv_smooth='PRESERVE_BOUNDARIES'
bpy.context.view_layer.update(); ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); hm=bpy.data.meshes.new_from_object(ev); hm.shade_smooth()
n=len(hm.vertices); HP=np.empty(n*3,'f4'); hm.vertices.foreach_get('co',HP); HP=HP.reshape(-1,3); HN=np.empty(n*3,'f4'); hm.vertex_normals.foreach_get('vector',HN); HN=HN.reshape(-1,3)
print('hi',n,'orig dist',np.abs(HP[:len(P)]-P).max())
hF=np.empty(len(hm.polygons)*4,'i4'); hm.polygons.foreach_get('vertices',hF); hF=hF.reshape(-1,4); hUV=np.empty(len(hm.loops)*2,'f4'); hm.uv_layers[0].data.foreach_get('uv',hUV); hUV=hUV.reshape(-1,4,2)
# rasteriza posição e normal no espaço UV (2048)
T=2048; pm=np.zeros((T,T,3),'f4'); nm=np.zeros((T,T,3),'f4'); cov=np.zeros((T,T),bool); vid=np.zeros((T,T),'i4')
Q=hUV*T-.5
for tri in((0,1,2),(0,2,3)):
    q=Q[:,tri]; f=hF[:,tri]; lo=np.floor(q.min(1)).astype(int); hi=np.ceil(q.max(1)).astype(int); w=(hi-lo).max()+1; print('janela',w)
    a,b_,c=q[:,0],q[:,1],q[:,2]; den=(b_[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b_[:,0])*(a[:,1]-c[:,1]); den[np.abs(den)<1e-12]=1e-12
    for dy in range(w):
        for dx in range(w):
            x=lo[:,0]+dx; y=lo[:,1]+dy; l1=((b_[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b_[:,0])*(y-c[:,1]))/den; l2=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/den; l3=1-l1-l2
            k=(l1>-.02)&(l2>-.02)&(l3>-.02)&(x>=0)&(y>=0)&(x<T)&(y<T); i=np.where(k)[0]
            if not len(i): continue
            L=np.stack([l1[i],l2[i],l3[i]],1)[...,None]; pm[y[i],x[i]]=(HP[f[i]]*L).sum(1); nm[y[i],x[i]]=(HN[f[i]]*L).sum(1); cov[y[i],x[i]]=1; vid[y[i],x[i]]=f[i][np.arange(len(i)),L[...,0].argmax(1)]
nm/=np.linalg.norm(nm,axis=2,keepdims=True)+1e-9; print('cobertura',cov.mean())
np.savez(AVATAR/'hi.npz',HP=HP,HN=HN,hF=hF,hUV=hUV,nlow=len(P),u=u,F=F); np.savez(AVATAR/'maps.npz',pm=pm,nm=nm,cov=cov,vid=vid)
