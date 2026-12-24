# The modelling bench for San Antonio's art, on Blender's Python (pip install bpy). Metres, +y up, front +z, base at y = 0.
# A Model is a heap of parts. Every part has a colour (or a tint zone), maybe a surface from tiles/surf.py, and is shaded by what stands round it (ao.c).
#   m=Model('veh_x'); m.col(0xb03a30); m.box((1,.5,2),(0,.25,0),bevel=.03); m.save()
# Zones, kept in the alpha of the colour: 255 painted | 0..7 takes a tint (colour holds brightness/2) | 8..15 the same, and stirs in the wind | 240 glass | 249 painted, indoors under electric light | 250 a sign: painted by day, lit by night | 251 chrome | 252 painted, stirs in the wind | 253 always shines | 254 shines by night
import bpy, bmesh, math, random, ctypes, os, json, struct, sys
import numpy as np
from mathutils import Vector, Matrix, Euler, noise as MN
HERE=os.path.dirname(os.path.abspath(__file__)); TAU=math.tau; RAW=os.environ.get('ART_RAW','/home/claude/work/raw')
_ao=ctypes.CDLL(HERE+'/ao.so'); _fp=np.ctypeslib.ndpointer(np.float32,flags='C'); _ip=np.ctypeslib.ndpointer(np.int32,flags='C')
_ao.ao.argtypes=[_fp,ctypes.c_int,_ip,ctypes.c_int,_fp,_fp,ctypes.c_int,ctypes.c_int,ctypes.c_float,ctypes.c_float,ctypes.c_float,_fp]
LAYERS=['brick','brickmix','limestone','ashlar','rubble','stucco','adobe','concrete','block','siding','batten','corrugate','rust','seam','shingle','tileroof','flatroof','planks','deck','fence','woodfloor','tilefloor','saltillo','vct','subway','polished','carpet','drywall','ceiling','serape','cloth','bark','leaf','garage','glass','windows','books','goods']
METRES=dict(brick=1.92,brickmix=2.4,limestone=2.4,ashlar=2.4,rubble=3,stucco=2,adobe=2.5,concrete=3,block=1.6,siding=1.6,batten=1.6,corrugate=1.8,rust=1.8,seam=1.6,shingle=2,tileroof=1.8,flatroof=4,planks=2,deck=1.6,fence=1.8,woodfloor=2,tilefloor=2,saltillo=1.8,vct=2.4,subway=1.2,polished=4,carpet=1,drywall=2,ceiling=2.4,serape=2,cloth=1,bark=1.2,leaf=1.6,garage=2,glass=2,windows=2,books=2,goods=2)
GLASS,INSIDE,SIGN,CHROME,WIND,SHINE,NIGHT,PAINT=240,249,250,251,252,253,254,255
def rgb(h):
    if isinstance(h,(int,np.integer)): return np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
    return np.asarray(h,float)
def lerp(a,b,t): return a+(b-a)*t
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/((b-a) or 1e-9),0,1); return t*t*(3-2*t)
def rnd(*k): return random.Random(repr(k))
def rot(rx=0,ry=0,rz=0): return Euler((rx,ry,rz),'XYZ').to_matrix()
def nz(P,f=1.,o=(0,0,0)): return np.array([MN.noise(Vector((p[0]*f+o[0],p[1]*f+o[1],p[2]*f+o[2]))) for p in P])
def spline(P,n):      # Catmull-Rom through points of any dimension
    P=[np.asarray(p,float) for p in P]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n): t=k/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
def arc(cx,cy,r,a0,a1,n): return [(cx+r*math.cos(a0+(a1-a0)*k/n),cy+r*math.sin(a0+(a1-a0)*k/n)) for k in range(n+1)]
def rrect(w,h,r,n=3):      # an oblong with round corners, anticlockwise, about the middle
    r=min(r,w/2-1e-4,h/2-1e-4); o=[]
    for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,math.pi/2),(-w/2+r,-h/2+r,math.pi),(w/2-r,-h/2+r,1.5*math.pi)): o+=arc(cx,cy,r,a,a+math.pi/2,n)
    return o
class Part: pass
LITE=[0]      # 1: no round edges, no rims, few sides, nothing small. For seeing from the other side of the street
LAMPS={'head','tail','turn','rev','fog','red','blue','amber','green','white','sign'}
def tiny(node,P):
    if not LITE[0]: return False
    d=float(np.linalg.norm(P.max(0)-P.min(0))) if len(P) else 0; return d<(.05 if node in LAMPS else .13)
class Model:
    def __init__(s,name): s.name=name; s.parts=[]; s.C=rgb(0xcccccc); s.zone=PAINT; s.layer=None; s.M=Matrix.Identity(4); s.stack=[]; s.nodes={'':(None,Matrix.Identity(4))}; s.node=''; s.uvs=1.; s.ao=1.; s.smooth=38; s.hold=None; s.meta={}; s.segs=2
    # ---- what the next parts are made of, and where they stand
    def col(s,c,zone=PAINT,layer=None,uvs=1.,ao=None): s.C=c if callable(c) else rgb(c); s.zone=zone; s.layer=layer; s.uvs=uvs; s.ao=1. if ao is None else ao; return s
    def tint(s,z=0,k=1.,layer=None,uvs=1.): s.C=rgb((k/2,)*3); s.zone=z; s.layer=layer; s.uvs=uvs; s.ao=1.; return s
    def surf(s,layer,c=0xffffff,uvs=1.,zone=PAINT): return s.col(c,zone,layer,uvs)
    def push(s,at=(0,0,0),r=(0,0,0),k=1.): s.stack.append(s.M.copy()); kk=(k,)*3 if isinstance(k,(int,float)) else k; s.M=s.M@Matrix.Translation(at)@Euler(r,'YXZ').to_matrix().to_4x4()@Matrix.Diagonal((*kk,1)); return s
    def pop(s): s.M=s.stack.pop(); return s
    def part(s,name,at=(0,0,0),parent=''): s.nodes[name]=(parent,Matrix.Translation(s.M@Vector(at))); s.node=name; return s      # what follows moves by itself about `at` (in the model's own metres)
    def body(s): s.node=''; return s
    # ---- shapes
    def mesh(s,V,F,bevel=0,segs=None,uv=None,angle=None,bang=30,sub=0,flip=False,col=None,keep=False):      # keep: the faces look the way they are listed; otherwise outward is worked out (sure only for closed shapes)
        if LITE[0]: bevel=0; sub=0
        if tiny(s.node,np.array([tuple(s.M@Vector(tuple(map(float,v)))) for v in V])): return None
        me=bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(f) for f in F]); bm=bmesh.new(); bm.from_mesh(me); UV=None
        if uv is not None:
            UV=bm.loops.layers.uv.new('u')
            for f,q in zip(bm.faces,uv):
                for l,t in zip(f.loops,q): l[UV].uv=t
        if uv is None:
            bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6)
            if not keep: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if flip: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        if bevel:
            E=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>math.radians(bang)]
            if E: bmesh.ops.bevel(bm,geom=E,offset=bevel,segments=segs or s.segs,profile=.62,affect='EDGES',clamp_overlap=True)
        if sub: bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=sub,use_grid_fill=True)
        return s.bm(bm,UV,angle,col)
    def bm(s,bm,UV=None,angle=None,col=None):
        M=s.M; bmesh.ops.transform(bm,matrix=M,verts=bm.verts)
        if M.determinant()<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        bmesh.ops.triangulate(bm,faces=bm.faces)
        for f in bm.faces: f.smooth=True
        me=bpy.data.meshes.new('m'); bm.to_mesh(me); uvn=UV.name if UV else None; bm.free(); me.set_sharp_from_angle(angle=math.radians(s.smooth if angle is None else angle))
        p=Part(); n=len(me.loops); vi=np.empty(n,np.int32); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); cn=np.empty(n*3,np.float32); me.corner_normals.foreach_get('vector',cn); p.P=co.reshape(-1,3)[vi]; p.N=cn.reshape(-1,3); p.F=np.arange(n,dtype=np.int32).reshape(-1,3); fn=np.empty(len(me.polygons)*3,np.float32); me.polygons.foreach_get('normal',fn); p.fn=np.repeat(fn.reshape(-1,3),3,0)
        if uvn: q=np.empty(n*2,np.float32); me.uv_layers[uvn].data.foreach_get('uv',q); p.U=q.reshape(-1,2)
        else: p.U=None
        bpy.data.meshes.remove(me); p.C=col if col is not None else s.C; p.zone=s.zone; p.layer=s.layer; p.uvs=s.uvs; p.node=s.node; p.ao=s.ao; p.cast=True; s.parts.append(p); return p
    def box(s,size,at=(0,0,0),bevel=0,segs=None,r=(0,0,0),taper=None,**k):
        x,y,z=[q/2 for q in size]; tx,tz=taper or (1,1); V=[(a*(tx if b>0 else 1),b,c*(tz if b>0 else 1)) for a in(-x,x) for b in(-y,y) for c in(-z,z)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
        s.push(at,r); p=s.mesh(V,F,bevel=bevel,segs=segs,**k); s.pop(); return p
    def slab(s,x0,x1,y0,y1,z0,z1,bevel=0,**k): return s.box((x1-x0,y1-y0,z1-z0),((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),bevel,**k)
    def quad(s,a,b,c,d,uv=None,**k): return s.mesh([a,b,c,d],[(0,1,2,3)],uv=[uv or ((0,0),(1,0),(1,1),(0,1))],**k)
    def loft(s,R,caps=True,closed=True,**k):
        n=len(R[0]); V=[p for r in R for p in r]; F=[]
        for i in range(len(R)-1):
            for j in range(n if closed else n-1): a=i*n+j; b=i*n+(j+1)%n; F.append((a,b,b+n,a+n))
        if caps: F+=[tuple(range(n))[::-1],tuple(range(len(V)-n,len(V)))]
        return s.mesh(V,F,**k)
    def lathe(s,prof,n=16,at=(0,0,0),r=(0,0,0),caps=True,a0=0,**k):      # [(radius, y)...]
        if LITE[0]: n=max(5,min(n,12)) if n>8 else min(n,6)
        s.push(at,r); p=s.loft([[(q*math.sin(a0+TAU*j/n),y,q*math.cos(a0+TAU*j/n)) for j in range(n)] for q,y in prof],caps=caps,**({} if caps else {'keep':True}),**k); s.pop(); return p      # without caps the list decides: from below upward it faces out, from above downward in
    def cyl(s,r0,h,at=(0,0,0),r1=None,n=16,r=(0,0,0),bevel=0,**k):      # standing on `at`
        r1=r0 if r1 is None else r1; b=bevel; prof=[(r0,0),(r1,h)] if not b else [(r0-b,0),(r0,b),(r1,h-b),(r1-b,h)]; return s.lathe(prof,n,at,r,**k)
    def ball(s,r,at=(0,0,0),n=14,m=8,k=(1,1,1),**kw):
        if LITE[0]: n=min(n,7); m=min(m,4)
        s.push(at,k=k); p=s.lathe([(r*math.sin(math.pi*(j+.0001)/m) if 0<j<m else r*.0005,-r*math.cos(math.pi*j/m)) for j in range(m+1)],n,**kw); s.pop(); return p
    def tube(s,path,r,n=8,caps=True,sq=1.,**k):
        if LITE[0]:
            if not callable(r) and r<.0125: return None
            n=min(n,4); caps=False
            if len(path)>6: path=[path[0]]+list(path[2:-2:3])+[path[-1]]
        P=[Vector(p) for p in path]; R=[]; up=None; m=len(P)
        for i,p in enumerate(P):
            t=(P[min(m-1,i+1)]-P[max(0,i-1)]).normalized()
            if up is None: up=t.orthogonal().normalized()
            up=(up-t*up.dot(t)).normalized(); sd=t.cross(up); q=r(i/(m-1)) if callable(r) else r; R.append([p+(up*math.cos(TAU*j/n)+sd*math.sin(TAU*j/n)*sq)*q for j in range(n)])
        return s.loft(R,caps=caps,**k)
    def sweep(s,prof,path,up=(0,1,0),caps=True,closed=True,**k):      # a flat outline carried along a line; x of the outline to the right of travel, y up
        P=[Vector(p) for p in path]; m=len(P); R=[]; U0=Vector(up)
        for i,p in enumerate(P):
            a=(p-P[i-1]).normalized() if i else (P[1]-P[0]).normalized(); b=(P[i+1]-p).normalized() if i<m-1 else a; t=(a+b).normalized(); sd=t.cross(U0).normalized(); u=sd.cross(t); k_=1/max(.35,t.dot(a)); R.append([p+sd*x*k_+u*y for x,y in prof])
        return s.loft(R,caps=caps,closed=closed,**k)
    def extrude(s,poly,z0,z1,bevel=0,axis='z',holes=None,**k):       # a flat outline given thickness; axis: which way it is thick
        from mathutils.geometry import tessellate_polygon
        n=len(poly); f={'z':lambda x,y,z:(x,y,z),'y':lambda x,y,z:(x,z,-y),'x':lambda x,y,z:(z,y,-x)}[axis]; V=[f(x,y,z0) for x,y in poly]+[f(x,y,z1) for x,y in poly]; F=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        if holes:
            L=[[Vector((x,y,0)) for x,y in q] for q in [poly]+holes]; T=tessellate_polygon(L); A=[(v.x,v.y) for q in L for v in q]; m=len(A); V=[f(x,y,z0) for x,y in A]+[f(x,y,z1) for x,y in A]; F=[]; o=0
            for q in L: c=len(q); F+=[(o+i,o+(i+1)%c,o+(i+1)%c+m,o+i+m) for i in range(c)]; o+=c
            F+=[tuple(t)[::-1] for t in T]+[tuple(i+m for i in t) for t in T]
        else: F+=[tuple(range(n))[::-1],tuple(range(n,2*n))]
        return s.mesh(V,F,bevel=bevel,**k)
    def sheet(s,f,nu,nv,uv=None,two=False,**k):      # f(u,v) -> point; a cloth, a leaf, a hill
        V=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; U=None
        if uv: U=[[uv(q%(nu+1)/nu,q//(nu+1)/nv) for q in f_] for f_ in F]
        elif two: U=[[(0,0)]*4 for f_ in F]      # keeps both sides as they are given
        p=s.mesh(V,F,uv=U,**k)
        if two: s.mesh(V,[g[::-1] for g in F],uv=[u[::-1] for u in U] if U else None,**k)
        return p
    def mirror(s,fn): fn(); s.push(k=(-1,1,1)); fn(); s.pop()
    # ---- all of it shaded and joined
    def bake(s,rays=64,reach=None,strength=.62,floor=0.,rough=.0):
        P=np.concatenate([p.P for p in s.parts]); N=np.concatenate([p.N for p in s.parts]); n=len(P); size=P.max(0)-P.min(0); reach=reach or max(.10,min(1.6,float(size.max())*.28)); cast=np.concatenate([np.full(len(p.P),p.cast and p.zone!=GLASS) for p in s.parts]).reshape(-1,3)[:,0]; Fc=np.arange(n,dtype=np.int32).reshape(-1,3)[cast]
        key=np.round(np.concatenate([P*2e3,N*24],1)).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); q=np.empty(len(ix),np.float32); nn=N[ix]/np.maximum(np.linalg.norm(N[ix],axis=1,keepdims=True),1e-6)
        _ao.ao(np.ascontiguousarray(P,np.float32),n,np.ascontiguousarray(Fc,np.int32),len(Fc),np.ascontiguousarray(P[ix],np.float32),np.ascontiguousarray(nn,np.float32),len(ix),rays,reach,reach*.004,-1e9 if floor is None else floor-.002,q); A=q[inv.ravel()]; o=0; out={}
        for p in s.parts:
            m=len(p.P); a=A[o:o+m]; o+=m; c=p.C(p.P,p.N) if callable(p.C) else np.broadcast_to(p.C,(m,3)); k=1-strength*p.ao*(1-a); c=np.asarray(c,float)*np.stack([k**.86,k,k**.94],1) if p.zone in(PAINT,WIND,INSIDE) else np.asarray(c,float)*k[:,None] if p.zone<16 else np.asarray(c,float)
            if p.U is not None: U=p.U*p.uvs
            elif p.layer:
                S=METRES[p.layer]*p.uvs; an=np.abs(p.fn); X,Y,Z=p.P.T; up=an[:,1]>.72; sd=(an[:,0]>an[:,2])&~up; U=np.stack([np.where(up,X,np.where(sd,-Z*np.sign(p.fn[:,0]),X*np.sign(p.fn[:,2]+1e-9))),np.where(up,-Z,Y)],1)/S
                sl=(~up)&(an[:,1]>.12)      # on a slope the pattern runs up the slope
                if sl.any(): h=np.maximum(np.hypot(p.fn[:,0],p.fn[:,2]),1e-6); t=np.where(sl,Y/np.maximum(h,.2),0); U[:,1]=np.where(sl,t/S,U[:,1])
                if p.layer=='bark': U[:,1]*=.40      # furrows run up a trunk
            else: U=np.zeros((m,2))
            out.setdefault(p.node,[]).append((p.P,p.N,np.clip(c,0,1),np.full(m,p.zone,np.uint8),np.full(m,255 if not p.layer else 99 if p.layer=='card' else LAYERS.index(p.layer),np.uint8),U))
        s.out={}
        for k,L in out.items():
            P,N,C,Zn,Ly,U=[np.concatenate([l[i] for l in L]) for i in range(6)]; N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6); key=np.concatenate([np.round(P*1e4),np.round(N*48),np.round(C*160),Zn[:,None],Ly[:,None],np.round(U*2048)],1).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); I=inv.ravel().reshape(-1,3); a=I[:,0]!=I[:,1]; b=I[:,1]!=I[:,2]; c=I[:,0]!=I[:,2]; I=I[a&b&c]
            s.out[k]=dict(P=P[ix].astype(np.float32),N=N[ix].astype(np.float32),C=np.concatenate([(C[ix]*255+.5).astype(np.uint8),Zn[ix][:,None]],1),L=Ly[ix],U=U[ix].astype(np.float32),I=I.astype(np.uint32),uv=bool((Ly!=255).any()))
        return s
    def tris(s): return sum(len(q['I']) for q in s.out.values())
    def save(s,path=None,**k):
        if not hasattr(s,'out'): s.bake(**k)
        os.makedirs(RAW,exist_ok=True); path=path or f'{RAW}/{s.name}.glb'; write_glb(path,s); print(s.name,'tris',s.tris(),'size',[round(float(x),2) for x in (np.max([q['P'].max(0) for q in s.out.values()],0)-np.min([q['P'].min(0) for q in s.out.values()],0))],flush=True); return s
def write_glb(path,m):
    B=bytearray(); views=[]; acc=[]; meshes=[]; nodes=[]; order=[k for k in m.nodes if k in m.out or k]
    def put(a,ty,ct,norm=False,target=None,mm=False):
        while len(B)%4: B.append(0)
        d=a.tobytes(); v=dict(buffer=0,byteOffset=len(B),byteLength=len(d)); 
        if target: v['target']=target
        views.append(v); B.extend(d); q=dict(bufferView=len(views)-1,componentType=ct,count=len(a) if a.ndim>1 or ty=='SCALAR' else len(a),type=ty)
        if norm: q['normalized']=True
        if mm: q['min']=[float(x) for x in a.min(0)]; q['max']=[float(x) for x in a.max(0)]
        acc.append(q); return len(acc)-1
    idx={}
    for k in ['']+[k for k in m.nodes if k]:
        par,M=m.nodes[k]; nd=dict(name=k or m.name)
        if k: nd['extras']=dict(at=[round(float(x),4) for x in M.translation],**({'parent':par} if par else {}))
        if k in m.out:
            q=m.out[k]; at=dict(POSITION=put(q['P'],'VEC3',5126,target=34962,mm=True),NORMAL=put(q['N'],'VEC3',5126,target=34962),COLOR_0=put(q['C'],'VEC4',5121,True,34962))
            if q['uv']: at['TEXCOORD_0']=put(q['U'],'VEC2',5126,target=34962); at['_LAYER']=put(np.stack([q['L']]*1,1).astype(np.float32),'SCALAR',5126,target=34962)
            meshes.append(dict(name=k or m.name,primitives=[dict(attributes=at,indices=put(q['I'].reshape(-1),'SCALAR',5125,target=34963),material=0)])); nd['mesh']=len(meshes)-1
        idx[k]=len(nodes); nodes.append(nd)
    for k,(par,M) in m.nodes.items():
        if k: nodes[0].setdefault('children',[]).append(idx[k])
    ex=dict(m.meta); 
    if m.hold: ex['hold']=m.hold
    nodes[0]['extras']=ex
    J=dict(asset=dict(version='2.0',generator='San Antonio art'),scene=0,scenes=[dict(nodes=[0])],nodes=nodes,meshes=meshes,materials=[dict(name='art',doubleSided=False,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(B))]); j=json.dumps(J,separators=(',',':')).encode()
    while len(j)%4: j+=b' '
    while len(B)%4: B.append(0)
    with open(path,'wb') as f: f.write(struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+bytes(B))
