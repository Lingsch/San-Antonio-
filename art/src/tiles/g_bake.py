# g_bake.py NAME [RES]: a square of ground, modelled in Blender so that it repeats without a seam, and photographed from straight above:
# its colour (with the shade in its hollows), which way every part of it faces, and how high it stands. Blender space: x right, y up the picture, z towards the lens.
import bpy, bmesh, sys, math, random, time
import numpy as np
from mathutils import Vector as V3, Matrix, noise as MN
TAU=math.tau; import os as _os; OUT=_os.environ.get('TILE_OUT','/home/claude/work/tiles/')
def H(h): return np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
def lerp(a,b,t): return a+(b-a)*t
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
# ---- noise that wraps round: value noise on a lattice of n by n over the tile
def tnoise(u,v,n,seed):
    r=np.random.RandomState(seed).rand(n,n); x=np.asarray(u)*n; y=np.asarray(v)*n; i=np.floor(x).astype(int); j=np.floor(y).astype(int); fx=x-i; fy=y-j; fx=fx*fx*fx*(fx*(fx*6-15)+10); fy=fy*fy*fy*(fy*(fy*6-15)+10); i%=n; j%=n; i1=(i+1)%n; j1=(j+1)%n
    return (r[i,j]*(1-fx)+r[i1,j]*fx)*(1-fy)+(r[i,j1]*(1-fx)+r[i1,j1]*fx)*fy
def fbm(u,v,n,seed,o=4,g=.5):
    s=0;a=1;t=0
    for k in range(o): s=s+a*tnoise(u,v,n*2**k,seed+k*17); t+=a; a*=g
    return s/t
class Tile:
    def __init__(s,S):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.S=S; s.col=bpy.context.scene.collection; s.V=[];s.F=[];s.C=[];s.sm=[];s.n=0;s.obs=[]
    # loose triangles/quads with a colour for every corner; everything that reaches over an edge is drawn again on the other side
    def add(s,V,F,C,smooth=True,wrap=True):
        V=np.asarray(V,float); C=np.asarray(C,float); C=np.broadcast_to(C,(len(V),3)); F=np.asarray(F,int); h=s.S/2; lo=V.min(0); hi=V.max(0)
        for ox in((-1,0,1) if wrap else (0,)):
            for oy in((-1,0,1) if wrap else (0,)):
                x0,x1,y0,y1=lo[0]+ox*s.S,hi[0]+ox*s.S,lo[1]+oy*s.S,hi[1]+oy*s.S
                if x1<-h-.02 or x0>h+.02 or y1<-h-.02 or y0>h+.02: continue
                s.V.append(V+np.array([ox*s.S,oy*s.S,0])); s.F.append(F+s.n); s.C.append(C); s.sm.append(np.full(len(F),smooth)); s.n+=len(V)
    def ground(s,z,c,n=640,pad=.04,soft=False):        # the ground itself: a sheet with height z(u,v) and colour c(u,v,z)
        h=s.S/2*(1+pad); g=np.linspace(-h,h,n+1); X,Y=np.meshgrid(g,g,indexing='ij'); u=X/s.S+.5; v=Y/s.S+.5; Z=z(u,v); Z=.5*Z+.125*(np.roll(Z,1,0)+np.roll(Z,-1,0)+np.roll(Z,1,1)+np.roll(Z,-1,1)) if soft else Z; C=c(u,v,Z).reshape(-1,3); V=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange((n+1)*(n+1)).reshape(n+1,n+1); F=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); s.add(V,F,C,True,False)
    def build(s):
        by={}
        for V,F,C,sm in zip(s.V,s.F,s.C,s.sm): by.setdefault(F.shape[1],[]).append((V,F,C,sm))
        me=bpy.data.meshes.new('t'); V=np.concatenate(s.V); C=np.concatenate(s.C); L=[];ST=[];LT=[];SM=[];o=0
        for V_,F,C_,sm in zip(s.V,s.F,s.C,s.sm): k=F.shape[1]; L.append(F.reshape(-1)); ST.append(o+np.arange(len(F))*k); LT.append(np.full(len(F),k)); SM.append(sm); o+=F.size
        L=np.concatenate(L);ST=np.concatenate(ST);LT=np.concatenate(LT);SM=np.concatenate(SM)
        me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(len(L)); me.loops.foreach_set('vertex_index',L.astype(np.int32)); me.polygons.add(len(ST)); me.polygons.foreach_set('loop_start',ST.astype(np.int32)); me.polygons.foreach_set('use_smooth',SM)
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel()); me.update(calc_edges=True); me.validate(); ob=bpy.data.objects.new('t',me); s.col.objects.link(ob); s.ob=ob; return len(V),len(ST)
def mat(kind,lo,hi,ao=(.32,.55),edge=.0):
    m=bpy.data.materials.new(kind); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; N.clear(); out=N.new('ShaderNodeOutputMaterial'); em=N.new('ShaderNodeEmission'); K.new(em.outputs[0],out.inputs[0])
    if kind=='a':
        c=N.new('ShaderNodeVertexColor'); c.layer_name='Col'; A=N.new('ShaderNodeAmbientOcclusion'); A.samples=12; A.inputs['Distance'].default_value=ao[1]; r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=ao[0]; r.inputs['To Max'].default_value=1; K.new(A.outputs['AO'],r.inputs['Value']); mu=N.new('ShaderNodeVectorMath'); mu.operation='SCALE'; K.new(c.outputs['Color'],mu.inputs[0]); last=r.outputs[0]
        if edge:
            g=N.new('ShaderNodeNewGeometry'); q=N.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value=.44; q.inputs['From Max'].default_value=.60; q.inputs['To Min'].default_value=1-edge; q.inputs['To Max'].default_value=1+edge; K.new(g.outputs['Pointiness'],q.inputs['Value']); x=N.new('ShaderNodeMath'); x.operation='MULTIPLY'; K.new(last,x.inputs[0]); K.new(q.outputs[0],x.inputs[1]); last=x.outputs[0]
        K.new(last,mu.inputs['Scale']); K.new(mu.outputs[0],em.inputs['Color'])
    elif kind=='n':
        g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeVectorMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=(.5,.5,.5); a.inputs[2].default_value=(.5,.5,.5); K.new(g.outputs['Normal'],a.inputs[0]); K.new(a.outputs[0],em.inputs['Color'])
    else:
        g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'],s.inputs[0]); r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=lo; r.inputs['From Max'].default_value=hi; K.new(s.outputs['Z'],r.inputs['Value']); K.new(r.outputs[0],em.inputs['Color'])
    return m
def shoot(T,name,lo,hi,res=1024,spp=(48,12,8),ao=(.32,.55),edge=0):
    sc=bpy.context.scene; cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=T.S; cam.clip_end=40; co=bpy.data.objects.new('c',cam); co.location=(0,0,12); T.col.objects.link(co); sc.camera=co
    sc.render.engine='CYCLES'; spp=tuple(max(6,int(n*.6)) for n in spp) if res>=1024 else spp; sc.cycles.device='CPU'; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.cycles.pixel_filter_type='BLACKMAN_HARRIS'; sc.render.resolution_x=sc.render.resolution_y=res; sc.render.resolution_percentage=100; sc.view_settings.view_transform='Raw'; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_depth='16'; sc.render.film_transparent=False; sc.render.threads_mode='FIXED'; import os as _o; sc.render.threads=int(_o.environ.get('G_THREADS','2'))
    R={}
    for k,n in zip('anh',spp):
        t=time.time(); T.ob.data.materials.clear(); T.ob.data.materials.append(mat(k,lo,hi,ao,edge)); sc.cycles.samples=n; f=f'{OUT}{name}_{k}.exr'; sc.render.filepath=f; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(f); im.colorspace_settings.name='Non-Color'; a=np.empty(res*res*4,np.float32); im.pixels.foreach_get(a); R[k]=a.reshape(res,res,4)[::-1,:,:3].copy(); print(name,k,round(time.time()-t,1),'s',R[k].mean((0,1)).round(3),flush=True)
    np.savez_compressed(f'{OUT}{name}.npz',**{k:v.astype(np.float16) for k,v in R.items()}); return R
# ---- the things ground is made of ----
def blade(T,x,y,z,a,L,w,lean,c0,c1,n=4,bend=.5):       # one blade of grass, from its root (x, y), leaning over along a
    d=np.array([math.cos(a),math.sin(a),0]);s=np.array([-d[1],d[0],0]);V=[];C=[]
    for i in range(n+1):
        t=i/n;p=np.array([x,y,z])+d*(L*lean*(t**(1+bend)))+np.array([0,0,L*math.sqrt(max(.02,1-lean*lean))*t*(1-.25*t*lean)]);q=w*(1-t**2.2)*.5+.0008;V+=[p-s*q,p+s*q];C+=[lerp(c0,c1,t**.8)]*2
    T.add(V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],C)
_ico={}
def ico(k):
    if k not in _ico:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=k,radius=1); bm.verts.ensure_lookup_table(); _ico[k]=(np.array([v.co[:] for v in bm.verts]),np.array([[v.index for v in f.verts] for f in bm.faces])); bm.free()
    return _ico[k]
def pebble(T,x,y,z,s,c,seed,flat=.6,k=2,rough=.22):      # a stone lying in the ground
    V,F=ico(k); r=random.Random(seed); o=V3((r.random()*50,r.random()*50,r.random()*50)); a=r.uniform(0,TAU); q=np.array([1+rough*(MN.noise(V3(v)*1.1+o)*1.3+MN.noise(V3(v)*2.7+o)*.5) for v in V])[:,None]*V; q=q*np.array([s*r.uniform(1.0,1.45),s*r.uniform(.75,1.05),s*flat]); ca,sa=math.cos(a),math.sin(a); P=np.stack([q[:,0]*ca-q[:,1]*sa+x,q[:,0]*sa+q[:,1]*ca+y,q[:,2]+z],-1); t=np.clip(V[:,2:3]*.5+.5,0,1); T.add(P,F,c*(.72+.42*t)*(1+.10*np.array([MN.noise(V3(v)*3+o) for v in V])[:,None]))
def leaf(T,x,y,z,a,L,w,c,curl=.25,tilt=0):       # a flat leaf
    n=5;V=[];C=[];d=np.array([math.cos(a),math.sin(a),0]);s=np.array([-d[1],d[0],0])
    for i in range(n+1):
        t=i/n;p=np.array([x,y,z+L*curl*(t-.5)**2])+d*L*(t-.5);q=w*math.sin(math.pi*min(1,.06+.94*t))**.8*.5+.001;up=np.array([0,0,q*.5]);V+=[p-s*q+up,p,p+s*q+up];C+=[c*(.92+.1*t),c*.74,c*(1.0+.1*t)]
    T.add(V,[f for i in range(n) for f in((3*i,3*i+1,3*i+4,3*i+3),(3*i+1,3*i+2,3*i+5,3*i+4))],C)
def slab(T,P,z0,z1,c,bev=.03,seed=0,dome=.0,tilt=(0,0),rough=.006,sub=.09,chip=.0,mott=.16):   # a flat stone with outline P, its top at z1, worn round at the edge; rings drawn in towards the middle
    r=random.Random(seed); P=np.array(P,float); cen=P.mean(0); o=V3((r.random()*90,r.random()*90,0)); ed=[]
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];n=max(1,int(np.hypot(*(b-a))/sub));ed+=[a+(b-a)*k/n for k in range(n)]
    ed=np.array(ed);n=len(ed);D=cen-ed;R=np.linalg.norm(D,axis=1)[:,None]+1e-9;D/=R;rad=R.max();w=np.array([1+chip*max(0,MN.noise(V3((p[0]*7,p[1]*7,seed*.7)))*2.4-.5)*4 for p in ed])[:,None];V=[];top=[]
    prof=[(0,z0-z1),(0,-bev*1.0),(.10,-bev*.62),(.36,-bev*.28),(.80,-bev*.06),(1.35,0)];m=max(2,int(rad/.09))
    for off,z in prof: q=ed+D*np.minimum(off*bev*w,R*.5);V+=[(p[0],p[1],z1+z) for p in q];top+=[off>.3]*n
    ins=ed+D*np.minimum(1.35*bev*w,R*.5)
    for j in range(1,m): t=j/m;V+=[(p[0],p[1],z1) for p in ins+(cen-ins)*t];top+=[1]*n
    V.append((cen[0],cen[1],z1));top.append(1);V=np.array(V);up=V[:,2]>z0+1e-6;d=np.linalg.norm(V[:,:2]-cen,axis=1)/rad;nz=np.array([MN.noise(V3((v[0]*3.1,v[1]*3.1,0))+o)*.65+MN.noise(V3((v[0]*9,v[1]*9,0))+o)*.35 for v in V]);V[:,2]+=np.where(up,dome*(1-d*d)+tilt[0]*(V[:,0]-cen[0])+tilt[1]*(V[:,1]-cen[1])+nz*rough,0)
    k=np.array([MN.noise(V3((v[0]*2.2,v[1]*2.2,3))+o)*.6+MN.noise(V3((v[0]*8,v[1]*8,5))+o)*.4 for v in V]);C=c*(1+mott*k[:,None])*np.where(np.array(top),1.0,.86)[:,None];R_=len(prof)+m-1;F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(R_-1) for i in range(n)];T.add(V,F,C);b=(R_-1)*n;T.add(np.concatenate([V[b:b+n],V[-1:]]),[(i,(i+1)%n,n) for i in range(n)],np.concatenate([C[b:b+n],C[-1:]]))
def worley(u,v,n,seed,jit=.9):       # wraps round: distance to the nearest point, to the next, and which cell it is
    r=np.random.RandomState(seed);J=(r.rand(n,n,2)-.5)*jit+.5;ID=r.rand(n,n);u,v=np.broadcast_arrays(np.asarray(u,float),np.asarray(v,float));x,y=u*n,v*n;i,j=np.floor(x).astype(int),np.floor(y).astype(int);f1=np.full(x.shape,9.);f2=np.full(x.shape,9.);id_=np.zeros(x.shape)
    for a in(-1,0,1):
        for b in(-1,0,1):
            ii,jj=(i+a)%n,(j+b)%n;p=J[ii,jj];d=np.hypot(i+a+p[...,0]-x,j+b+p[...,1]-y);c=d<f1;f2=np.where(c,f1,np.minimum(f2,d));id_=np.where(c,ID[ii,jj],id_);f1=np.where(c,d,f1)
    return f1,f2,id_
def cells(S,n,seed,relax=3,sq=1.0):     # n stones fitted to each other over the square, wrapping round it: outlines
    from scipy.spatial import Voronoi
    P=np.random.RandomState(seed).rand(n,2)*S
    def all9(P): return np.concatenate([P+np.array([a,b])*S for a in(0,-1,1) for b in(0,-1,1)])
    for _ in range(relax+1):
        Q=all9(P)*np.array([1,sq]);v=Voronoi(Q);O=[v.vertices[v.regions[v.point_region[i]]]/np.array([1,sq]) for i in range(n)]
        if _<relax:P=np.array([o.mean(0) for o in O])%S
    out=[]
    for o in O:
        c=o.mean(0);a=np.arctan2(o[:,1]-c[1],o[:,0]-c[0]);out.append(o[np.argsort(a)]-S/2)
    return out
def fit(P,gap,rd):       # an outline drawn in by half the joint, its corners rounded
    from shapely.geometry import Polygon
    q=Polygon(P).buffer(-gap).buffer(-rd).buffer(rd,quad_segs=4)
    if q.is_empty: return None
    if q.geom_type!='Polygon': q=max(q.geoms,key=lambda g:g.area)
    return np.array(q.exterior.coords)[:-1]
if __name__=='__main__':
    import importlib; M=importlib.import_module(sys.argv[3] if len(sys.argv)>3 else 'g_tiles'); names=sys.argv[1].split(','); res=int(sys.argv[2]) if len(sys.argv)>2 else 1024
    for n in names: t=time.time(); (getattr(M,n,None) or getattr(M,n+'_'))(res); print(n,'done',round(time.time()-t,1),'s',flush=True)
