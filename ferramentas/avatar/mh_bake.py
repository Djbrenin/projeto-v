"""Passo 3, Blender. Lê maps.npz e hi.npz; pinta os músculos e grava cor.png, nor.png, id.png, ao.png, lowdisp.npz e tex.npz."""
import numpy as np,bpy,time,sys
from mh_mus import pinta
from caminhos import AVATAR,avatar
from PIL import Image
t0=time.time(); m=np.load(avatar('maps.npz')); pm,nm,cov=m['pm'],m['nm'],m['cov']; T=pm.shape[0]
p=pm[cov];n=nm[cov]; C=[];H=[];G=[];Wt=[]
for i in range(0,len(p),400000): a=pinta(p[i:i+400000],n[i:i+400000]); [x.append(y) for x,y in zip((C,H,G,Wt),a)]
print('pintura',time.time()-t0)
def back(a,ch=None):
    o=np.zeros((T,T)+(() if ch is None else (ch,)),a.dtype); o[cov]=a; return o
col=back(np.concatenate(C).astype('f4'),3); h=back(np.concatenate(H)); g=back(np.concatenate(G).astype('u1')); w=back(np.concatenate(Wt)); g[(w<.5)]=0
Q=pm+nm*h[...,None]
def grad(ax):
    f=np.roll(Q,-1,ax)-Q; b=Q-np.roll(Q,1,ax); cf=np.roll(cov,-1,ax)&cov; cb=np.roll(cov,1,ax)&cov
    big=lambda d:np.linalg.norm(d,axis=2)<.012
    cf&=big(f);cb&=big(b); s=cf.astype('f4')+cb; return (f*cf[...,None]+b*cb[...,None])/np.maximum(s,1)[...,None],s>0
du,a=grad(1);dv,b=grad(0); N=np.cross(du,dv); l=np.linalg.norm(N,axis=2); ok=a&b&(l>1e-12); N/=l[...,None]+1e-20; s=np.sign((N*nm).sum(2)); N*=s[...,None]; N=np.where((ok&((N*nm).sum(2)>.2))[...,None],N,nm)
# dilata para fora das ilhas
def dil(img,it=40):
    img=img.copy(); c=cov.copy()
    for _ in range(it):
        acc=np.zeros_like(img,dtype='f4'); k=np.zeros((T,T),'f4')
        for d,ax in((1,0),(-1,0),(1,1),(-1,1)):
            r=np.roll(c,d,ax); acc+=np.roll(img,d,ax)*(r[...,None] if img.ndim==3 else r); k+=r
        new=(~c)&(k>0); img[new]=(acc[new]/(k[new][:,None] if img.ndim==3 else k[new])); c|=new
    return img
def diln(img,it=40):
    img=img.copy(); c=cov.copy()
    for _ in range(it):
        for d,ax in((1,0),(-1,0),(1,1),(-1,1)):
            r=np.roll(c,d,ax)&~c; img[r]=np.roll(img,d,ax)[r]; c|=r
    return img
col=dil(col);N=dil(N);g=diln(g); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
srgb=lambda x:np.clip(x,0,1)**(1/2.2)
np.savez(AVATAR/'tex.npz',col=col,N=N,g=g)
Image.fromarray((srgb(col)*255+.5).astype('u1')).save(AVATAR/'cor.png'); Image.fromarray(((N*.5+.5)*255+.5).astype('u1')).save(AVATAR/'nor.png'); Image.fromarray(g).save(AVATAR/'id.png'); print('mapas',time.time()-t0)
# AO no Blender (Cycles)
d=np.load(avatar('hi.npz')); P,HN,F,UV=d['HP'],d['HN'],d['hF'],d['hUV']; _,hh,_,_=pinta(P,HN,False); P2=P+HN*hh[:,None]
np.savez(AVATAR/'lowdisp.npz',P=P2[:int(d['nlow'])],h=hh[:int(d['nlow'])])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.cycles.device='CPU'
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.light_settings.distance=.16
me=bpy.data.meshes.new('b'); me.from_pydata(P2.tolist(),[],F.tolist()); me.shade_smooth(); uv=me.uv_layers.new(name='UV'); uv.data.foreach_set('uv',UV.ravel()); ob=bpy.data.objects.new('b',me); sc.collection.objects.link(ob)
mt=bpy.data.materials.new('m'); mt.use_nodes=True; im=bpy.data.images.new('ao',1024,1024); nd=mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image=im; mt.node_tree.nodes.active=nd; me.materials.append(mt)
bpy.context.view_layer.objects.active=ob; ob.select_set(True); bpy.ops.object.bake(type='AO',margin=24)
px=np.empty(1024*1024*4,'f4'); im.pixels.foreach_get(px); ao=px.reshape(1024,1024,4)[...,0]; print('ao',np.percentile(ao[ao>0],[5,50,95])); Image.fromarray((np.clip(ao,0,1)*255).astype('u1')).save(AVATAR/'ao.png'); print('fim',time.time()-t0)
