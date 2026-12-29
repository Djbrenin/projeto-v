"""Blender: fotografa uma malha.  python3 ferramentas/avatar/mh_view.py malha.npz saida.png"""
import bpy,sys,numpy as np,math
def setup(w=1500,h=900,samp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samp; sc.cycles.use_denoising=False; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.view_settings.view_transform='Standard'
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.35,.37,.40,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.7
    for loc,e,sz in(((2,-3,3.5),160,1.5),((-3,-1,2),50,2),((1,3,3),90,1.5)):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=sz; o=bpy.data.objects.new('l',l); o.location=loc; sc.collection.objects.link(o); d=np.array([0,0,1.])-np.array(loc); import mathutils; o.rotation_euler=mathutils.Vector(d).to_track_quat('-Z','Y').to_euler()
    return sc
def mesh(name,P,F,col=None):
    me=bpy.data.meshes.new(name); Q=np.c_[P[:,0],-P[:,2],P[:,1]]; me.from_pydata(Q.tolist(),[],F.tolist()); me.shade_smooth()
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f4').ravel())
    m=bpy.data.materials.new(name); m.use_nodes=True; bs=m.node_tree.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value=.55
    if col is not None: n=m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name='Col'; m.node_tree.links.new(n.outputs[0],bs.inputs[0])
    else: bs.inputs[0].default_value=(.42,.43,.45,1)
    me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def cam(sc,c,scale):
    ca=bpy.data.cameras.new('c'); ca.type='ORTHO'; ca.ortho_scale=scale; o=bpy.data.objects.new('c',ca); o.location=(c[0],-6,c[1]); o.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(o); sc.camera=o
def shoot(P,F,out,col=None,views=(0,180,90),scale=3.1,c=(0,.9),sp=1.05,w=1500,h=900,samp=24):
    sc=setup(w,h,samp); u,inv=np.unique(F,return_inverse=True); P=P[u]; F=inv.reshape(F.shape); col=None if col is None else col[u]
    for i,a in enumerate(views):
        o=mesh('m%d'%i,P,F,col); o.rotation_euler=(0,0,math.radians(-a)); o.location=((i-(len(views)-1)/2)*sp,0,0)
    cam(sc,c,scale); sc.render.filepath=out; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    d=np.load(sys.argv[1],allow_pickle=True); shoot(d['P'],d['F'],sys.argv[2])
