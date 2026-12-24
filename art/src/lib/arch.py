# Building bench for the landmarks: walls with openings, bays, cornices, columns, domes, towers. Everything works in the model's present frame (push / pop): a wall stands in the
# plane z = 0, seen from +z, x to the right as seen from there, the floor at y = 0.
# LITE[0] = 1 builds the same thing for seeing from far: no reveals, painted windows, few sides.
from kit import *
from type import say, quads
from mathutils.geometry import tessellate_polygon
import shapely
from shapely.geometry import Polygon
HOME,SHOP,OFFICE,EMPTY,HALL=0,1,2,3,4
class Land(Model):
    def __init__(s,name): super().__init__(name+('~1' if LITE[0] else '')); s.cols=[]; s.lamps=[]; s.doors=[]; s.props=[]; s.segs=1; s.smooth=30; s.fast={}; s.ins=0
    def col(s,c,zone=PAINT,layer=None,uvs=1.,ao=None): return super().col(c,INSIDE if s.ins and zone==PAINT else zone,layer,uvs,ao)      # m.ins = 1: from here on everything is indoors
    def quad(s,a,b,c,d,uv=None,**k):      # thousands of plain faces: straight into the heap
        if k: return super().quad(a,b,c,d,uv,**k)
        key=(id(s.C) if callable(s.C) else tuple(np.round(s.C,5)),s.zone,s.layer,s.uvs,s.node,s.ao); q=s.fast.get(key)
        if q is None: q=s.fast[key]=(s.C,[],[])
        M=s.M; P=[M@Vector(tuple(map(float,v))) for v in (a,b,c,d)]
        if M.determinant()<0: P=P[::-1]; uv=uv[::-1] if uv else None
        q[1].append([tuple(p) for p in P]); q[2].append(uv or ((0,0),(1,0),(1,1),(0,1)))
    def lathe(s,prof,n=16,at=(0,0,0),r=(0,0,0),caps=True,a0=0,**k):      # an open profile, listed from below and outside upward, faces out
        if caps: return super().lathe(prof,n,at,r,caps,a0,**k)
        S=METRES[s.layer] if s.layer else 1.; s.push(at,r); V=[(q*math.sin(a0+TAU*j/n),y,q*math.cos(a0+TAU*j/n)) for q,y in prof for j in range(n)]; F=[]; U=[]; h=[0]; rm=max(q for q,y in prof); w=max(1,round(TAU*rm/S))
        for i in range(1,len(prof)): h.append(h[-1]+math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1])/S)
        for i in range(len(prof)-1):
            for j in range(n): a=i*n+j; b=i*n+(j+1)%n; F.append((a,b,b+n,a+n)); U.append(((j/n*w,h[i]),((j+1)/n*w,h[i]),((j+1)/n*w,h[i+1]),(j/n*w,h[i+1])))
        k.pop('bevel',None); p=s.mesh(V,F,uv=U,**{'angle':50,**k}); s.pop(); return p
    def flush(s):
        for (ci,zone,layer,uvs,node,ao),(C,L,U) in s.fast.items():
            P=np.array(L,np.float32); n1=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); n2=np.cross(P[:,2]-P[:,0],P[:,3]-P[:,0]); n=n1+n2; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); T=[0,1,2,0,2,3]; p=Part(); p.P=P[:,T].reshape(-1,3); p.N=np.repeat(n,6,0).astype(np.float32); p.fn=p.N.copy(); p.F=np.arange(len(p.P),dtype=np.int32).reshape(-1,3); p.U=np.array(U,np.float32)[:,T].reshape(-1,2); p.C=C; p.zone=zone; p.layer=layer; p.uvs=uvs; p.node=node; p.ao=ao; p.cast=True; s.parts.append(p)
        s.fast={}
    def bake(s,**k): s.flush(); return super().bake(**k)
def within(m,at,r,*fs):      # push, do, pop, in one breath
    m.push(at,r)
    for f in fs: f()
    m.pop()
def sol(m,x0,x1,z0,z1,y0,y1,kind='',a=0.):      # something you can't walk through (or walk on: kind 'floor', 'step')
    c=m.M@Vector(((x0+x1)/2,0,(z0+z1)/2)); f=m.M.to_3x3()@Vector((0,0,1)); m.cols.append([round(c.x,2),round(c.z,2),round(abs(x1-x0),2),round(abs(z1-z0),2),round(math.atan2(f.x,f.z)+a,4),round(c.y+y0,2),round(c.y+y1,2),kind])
def lamp(m,x,y,z,c=0xffd08a,r=9.,k=1.): p=m.M@Vector((x,y,z)); m.lamps.append([round(p.x,2),round(p.y,2),round(p.z,2),c,r,k])
def prop(m,id,x,z,yaw=0.,k=1.,y=0.): p=m.M@Vector((x,y,z)); f=m.M.to_3x3()@Vector((math.sin(yaw),0,math.cos(yaw))); m.props.append([id,round(p.x,2),round(p.y,2),round(p.z,2),round(math.atan2(f.x,f.z),3),k])      # one of our other models put beside it: a tree, a bench
def door_at(m,x,z,w,h,yaw=0.,kind=''): p=m.M@Vector((x,0,z)); f=m.M.to_3x3()@Vector((math.sin(yaw),0,math.cos(yaw))); m.doors.append([round(p.x,2),round(p.z,2),round(p.y,2),round(w,2),round(h,2),round(math.atan2(f.x,f.z),4),kind])
# ---- a pane with a room behind it
def pane(m,x0,x1,y0,y1,z=0.,kind=OFFICE,fl=None):
    keep=(m.C,m.zone,m.layer,m.uvs,m.ao); fl=y0-.9 if fl is None else fl; hw=(x1-x0)/2; a,b=y0-fl,y1-fl; m.col((min(1,hw/4),min(1,max(0,a)/4),min(1,b/8)),GLASS,LAYERS[kind]); m.quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),uv=((-hw,a),(hw,a),(hw,b),(-hw,b))); m.C,m.zone,m.layer,m.uvs,m.ao=keep
def flat(m,P,z=0.,uv=None):      # a flat outline in the plane z, seen from +z
    P=[tuple(p) for p in P]; T=tessellate_polygon([[Vector((x,y,0)) for x,y in P]]); F=[]
    for t in T:
        a,b,c=[P[i] for i in t]; F.append(t if (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0 else t[::-1])
    V=[(x,y,z) for x,y in P]; return m.mesh(V,F,uv=[[uv(*P[i]) if uv else (0,0) for i in f] for f in F] if uv else [[(0,0)]*3 for f in F]) if uv or not m.layer else m.mesh(V,F,uv=[[(P[i][0]/METRES[m.layer],P[i][1]/METRES[m.layer]) for i in f] for f in F])
def arch(x,y,w,h,rise=None,n=None,point=0.):      # outline of an opening: foot at y, h high in all, round top `rise` high (w/2 if not given; 0: square)
    r=w/2 if rise is None else rise; n=n or (3 if LITE[0] else 7 if w<1.6 else 11)
    if r<=0: return [(x-w/2,y),(x+w/2,y),(x+w/2,y+h),(x-w/2,y+h)]
    o=[(x-w/2,y),(x+w/2,y)]
    for k in range(n+1): t=math.pi*k/n; c,s=math.cos(t),math.sin(t); s_=s**(1-.35*point) if point else s; o.append((x+c*w/2,y+h-r+r*(s_ if not point else (1-(abs(c))**(1+.9*point)))))
    return o
def ring(x,y,r,n=None,ry=None): n=n or (8 if LITE[0] else 16); return [(x+r*math.cos(TAU*k/n),y+(ry or r)*math.sin(TAU*k/n)) for k in range(n)]
# ---- a wall with openings. holes: [dict(p=outline, d=depth, fill=..., frame=colour, room=(kind, floor))]; fill: None open, 'glass', 'dark', 'door', a colour, 'stained'
def wall(m,P,holes=(),z=0.,thick=0.,back=False):
    keep=(m.C,m.zone,m.layer,m.uvs,m.ao)
    def mat(): m.C,m.zone,m.layer,m.uvs,m.ao=keep
    H=[h for h in holes if not (LITE[0] and h.get('small'))]
    if LITE[0]:
        flat(m,P,z)
        for h in H:
            if h.get('fill') is None and not h.get('d'): continue
            fillin(m,h,z+.03); mat()
        return
    S=METRES[m.layer] if m.layer else 1.; Q=Polygon(P); G=[]
    for h in H:
        q=Polygon(h['p']).buffer(0)
        if q.is_empty: continue
        G.append(q)
    U=Q.difference(shapely.unary_union(G)) if G else Q
    for pg in (U.geoms if hasattr(U,'geoms') else [U]):
        if pg.is_empty: continue
        pg=shapely.geometry.polygon.orient(pg,1.); L=[[Vector((x,y,0)) for x,y in r.coords[:-1]] for r in [pg.exterior]+list(pg.interiors)]; A=[(v.x,v.y) for q in L for v in q]; T=tessellate_polygon(L); F=[]
        for t in T:
            a,b,c=[A[i] for i in t]; s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            if abs(s)<1e-9: continue
            F.append(tuple(t) if s>0 else tuple(t)[::-1])
        uv=[[(A[i][0]/S,A[i][1]/S) for i in f] for f in F]; m.mesh([(x,y,z) for x,y in A],F,uv=uv)
        if thick and back: m.mesh([(x,y,z-thick) for x,y in A],[f[::-1] for f in F],uv=[u[::-1] for u in uv])
    for h in H:
        p=h['p']; d=h.get('d',.25); n=len(p); ar=sum(p[i][0]*p[(i+1)%n][1]-p[(i+1)%n][0]*p[i][1] for i in range(n)); p=p if ar>0 else p[::-1]; mat()
        if h.get('rev') is not None: m.col(h['rev'],layer=h.get('revl'))
        else: m.C=(lambda c0:(lambda P_,N_:np.asarray(c0(P_,N_) if callable(c0) else np.broadcast_to(c0,(len(P_),3)))*.86))(keep[0])
        s=0.
        for i in range(n):
            a,b=p[i],p[(i+1)%n]; L_=math.hypot(b[0]-a[0],b[1]-a[1])
            if h.get('open') and i==0: s+=L_; continue
            m.quad((a[0],a[1],z),(b[0],b[1],z),(b[0],b[1],z-d),(a[0],a[1],z-d),uv=((s/S,0),((s+L_)/S,0),((s+L_)/S,d/S),(s/S,d/S))); s+=L_
        fillin(m,h,z-d+.002); mat()
    mat()
def fillin(m,h,z):
    p=h['p']; f=h.get('fill'); xs=[q[0] for q in p]; ys=[q[1] for q in p]; x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); cx=(x0+x1)/2
    if f is None: return
    if f=='glass':
        k,fl=h.get('room',(OFFICE,y0-.9)); hw=(x1-x0)/2; keep=(m.C,m.zone,m.layer,m.uvs,m.ao); m.col((min(1,hw/4),min(1,max(0,y0-fl)/4),min(1,(y1-fl)/8)),GLASS,LAYERS[k]); flat(m,p,z,uv=lambda x,y:(x-cx,y-fl)); m.C,m.zone,m.layer,m.uvs,m.ao=keep
    elif f=='dark': m.col(0x2a2724); flat(m,p,z)
    elif f=='stained': stained(m,p,z,h.get('seed',1),h.get('pal'))
    elif f=='door': plank_door(m,x0,x1,y0,y1,z,h.get('col',0x5a3a22),p,h.get('leaf',2),h.get('iron',0x2a2624))
    else: m.col(f); flat(m,p,z)
    fr=h.get('frame')
    if fr is not None and not LITE[0]:
        t=h.get('ft',.07); q=Polygon(p).buffer(-t,join_style=2)
        if not q.is_empty and q.geom_type=='Polygon': m.col(fr); band(m,p,list(shapely.geometry.polygon.orient(q,1.).exterior.coords)[:-1],z+.03)
        for v in h.get('bars',(1,1)) and [cx+(x1-x0)*(i/h.get('bars',(1,1))[0]-.5) for i in range(1,h.get('bars',(1,1))[0])]: m.slab(v-.025,v+.025,y0,top_at(p,v),z,z+.03)
        nb=h.get('bars',(1,1))[1]
        for j in range(1,nb): y=y0+(y1-y0)*j/nb; a,b=side_at(p,y); m.slab(a,b,y-.025,y+.025,z,z+.032)
def top_at(p,x):
    t=-1e9; n=len(p)
    for i in range(n):
        a,b=p[i],p[(i+1)%n]
        if (a[0]-x)*(b[0]-x)<=0 and abs(b[0]-a[0])>1e-9: t=max(t,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))
    return t
def side_at(p,y):
    X=[]; n=len(p)
    for i in range(n):
        a,b=p[i],p[(i+1)%n]
        if (a[1]-y)*(b[1]-y)<=0 and abs(b[1]-a[1])>1e-9: X.append(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))
    return (min(X),max(X)) if X else (0,0)
def band(m,p,q,z,d=0.):      # flat strip between two outlines (p outside, q inside)
    A=Polygon(p).difference(Polygon(q)); 
    for pg in (A.geoms if hasattr(A,'geoms') else [A]):
        if pg.is_empty: continue
        pg=shapely.geometry.polygon.orient(pg,1.); L=[[Vector((x,y,0)) for x,y in r.coords[:-1]] for r in [pg.exterior]+list(pg.interiors)]; V=[(v.x,v.y) for r in L for v in r]; F=[]
        for t in tessellate_polygon(L):
            a,b,c=[V[i] for i in t]; s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            if abs(s)>1e-9: F.append(tuple(t) if s>0 else tuple(t)[::-1])
        S=METRES[m.layer] if m.layer else 1.; m.mesh([(x,y,z) for x,y in V],F,uv=[[(V[i][0]/S,V[i][1]/S) for i in f] for f in F])
def trim(m,p,t,d,z=0.,open_=False):      # a raised band round an opening: t wide, d thick
    q=[c for c in shapely.geometry.polygon.orient(Polygon(p).buffer(t,join_style=2,mitre_limit=2),1.).exterior.coords][:-1]
    if open_: y0=min(c[1] for c in p); q=[(x,max(y,y0)) for x,y in q]
    if LITE[0]: band(m,q,p,z+.02); return
    band(m,q,p,z+d); n=len(q)
    for i in range(n): a,b=q[i],q[(i+1)%n]; m.quad((a[0],a[1],z),(b[0],b[1],z),(b[0],b[1],z+d),(a[0],a[1],z+d))
    P=p if Polygon(p).exterior.is_ccw else p[::-1]
    for i in range(len(P)): a,b=P[i],P[(i+1)%len(P)]; m.quad((b[0],b[1],z),(a[0],a[1],z),(a[0],a[1],z+d),(b[0],b[1],z+d))
def stained(m,p,z,seed=1,pal=None):      # leaded glass: a mosaic, painted by day and lit from inside by night
    r=rnd('st',seed); pal=pal or (0x2f5fa8,0xc23a34,0xe2b23c,0x3a8a58,0x6a3f92,0x3a9ab0,0xe8d9a0); Q=Polygon(p); x0,y0,x1,y1=Q.bounds
    if LITE[0]: m.col(0x5a6a94,SIGN); flat(m,p,z); return
    m.col(0x24222a); flat(m,p,z); nx=max(2,int((x1-x0)/.34)); ny=max(3,int((y1-y0)/.42)); sx=(x1-x0)/nx; sy=(y1-y0)/ny
    for j in range(ny):
        for i in range(nx):
            c=((i+.5)*sx+x0,(j+.5)*sy+y0); k=[(c[0]-sx*.44,c[1]),(c[0],c[1]-sy*.46),(c[0]+sx*.44,c[1]),(c[0],c[1]+sy*.46)] if (i+j)%2 else [(c[0]-sx*.44,c[1]-sy*.44),(c[0]+sx*.44,c[1]-sy*.44),(c[0]+sx*.44,c[1]+sy*.44),(c[0]-sx*.44,c[1]+sy*.44)]; q=Polygon(k).intersection(Q.buffer(-.02))
            if q.is_empty or q.geom_type!='Polygon' or q.area<.01: continue
            m.col(pal[(i*3+j*5+r.randrange(2))%len(pal)],SIGN); flat(m,list(shapely.geometry.polygon.orient(q,1.).exterior.coords)[:-1],z+.012)
def plank_door(m,x0,x1,y0,y1,z,col,p=None,leaf=2,iron=0x2a2624):
    c=rgb(col); m.col(c*.9); flat(m,p or [(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z)
    if LITE[0]: return
    n=max(4,int((x1-x0)/.22)); 
    for i in range(n): a=x0+(x1-x0)*(i+.06)/n; b=x0+(x1-x0)*(i+.94)/n; t=min(top_at(p,a+.01),top_at(p,b-.01)) if p else y1; m.col(c*(.94+.12*(i%3)/2)); m.slab(a,b,y0,t-.02,z,z+.045)
    if leaf>1: m.col(c*.5); m.slab((x0+x1)/2-.012,(x0+x1)/2+.012,y0,top_at(p,(x0+x1)/2)-.02 if p else y1,z+.03,z+.052)
    m.col(iron)
    for s in(-1,1): m.ball(.05,((x0+x1)/2+s*.14,y0+1.05,z+.07),8,5)
# ---- a front of many equal windows: nb bays by nf storeys between piers. d: how deep the panes lie behind the piers
def bays(m,w,y0,y1,nb,nf,pier=.6,sp=1.1,d=.35,wallc=None,layer=None,spc=None,spl=None,kind=OFFICE,sill=True,mull=0,frame=None,arch_top=False,solid=True,seed=0,sd=.12,gap=0):
    wallc=wallc if wallc is not None else 0xd8c8a8; spc=wallc if spc is None else spc; fh=(y1-y0)/nf; bw=w/nb
    if LITE[0]:
        m.col(wallc,layer='windows'); u=seed*7+3; m.quad((-w/2,y0,0),(w/2,y0,0),(w/2,y1,0),(-w/2,y1,0),uv=((u,seed),(u+nb,seed),(u+nb,seed+nf),(u,seed+nf))); return
    for i in range(nb+1):
        x=-w/2+i*bw; a=x-(pier/2 if 0<i<nb else 0 if i==0 else pier/2); b=x+(pier/2 if 0<i<nb else pier/2 if i==0 else 0); m.col(wallc,layer=layer); S=METRES[layer] if layer else 1.
        m.quad((a,y0,0),(b,y0,0),(b,y1,0),(a,y1,0),uv=((a/S,y0/S),(b/S,y0/S),(b/S,y1/S),(a/S,y1/S)))
        for q,s in((a,-1),(b,1)):
            if (i==0 and s<0) or (i==nb and s>0): continue
            P=[(q,y0,0),(q,y0,-d),(q,y1,-d),(q,y1,0)]; m.quad(*(P if s>0 else P[::-1]),uv=((0,y0/S),(d/S,y0/S),(d/S,y1/S),(0,y1/S)) if s>0 else ((0,y1/S),(d/S,y1/S),(d/S,y0/S),(0,y0/S)))
    for i in range(nb):
        a=-w/2+i*bw+pier/2; b=-w/2+(i+1)*bw-pier/2; m.col(spc,layer=spl or layer); S=METRES[spl or layer] if (spl or layer) else 1.
        for j in range(nf):
            y=y0+j*fh; yb=y+sp; zz=-d+sd if sp>0 else -d
            if sp>0:
                m.col(spc,layer=spl or layer); m.quad((a,y,zz),(b,y,zz),(b,yb,zz),(a,yb,zz),uv=((a/S,y/S),(b/S,y/S),(b/S,yb/S),(a/S,yb/S))); m.quad((a,yb,zz),(b,yb,zz),(b,yb,-d),(a,yb,-d),uv=((0,0),(1,0),(1,.1),(0,.1)))
                if j: m.quad((a,y,-d),(b,y,-d),(b,y,zz),(a,y,zz),uv=((0,0),(1,0),(1,.1),(0,.1)))
            top=y+fh; k=mull+1
            for q in range(k):
                p0=a+(b-a)*q/k; p1=a+(b-a)*(q+1)/k; pane(m,p0+(.04 if q else 0),p1-(.04 if q<k-1 else 0),yb,top,-d,kind,fl=yb-.85 if sp>.5 else y)
            if frame is not None:
                m.col(frame)
                for q in range(1,k): x=a+(b-a)*q/k; m.quad((x-.05,yb,-d+.03),(x+.05,yb,-d+.03),(x+.05,top,-d+.03),(x-.05,top,-d+.03))
                m.quad((a,(yb+top)/2-.03,-d+.02),(b,(yb+top)/2-.03,-d+.02),(b,(yb+top)/2+.03,-d+.02),(a,(yb+top)/2+.03,-d+.02))
def glassface(m,A,B,C,D,nu,nv,kind=OFFICE,mull=0xb8bec0,mw=.07,band=None,bh=.26,out=.0,seed=0,mz=.05):      # a flat glazed face A B (foot, left to right) C D (top, right to left): nu panes by nv storeys, a band between storeys
    A,B,C,D=[np.array(p,float) for p in (A,B,C,D)]; at=lambda u,v:(A*(1-u)+B*u)*(1-v)+(D*(1-u)+C*u)*v; n=np.cross(B-A,D-A); n/=np.linalg.norm(n); hh=np.linalg.norm((D+C)/2-(A+B)/2)/nv
    if LITE[0]:
        m.col(0x8fa9b6,layer='glass'); m.quad(A,B,C,D,uv=((seed,seed),(seed+nu/2,seed),(seed+nu/2,seed+nv),(seed,seed+nv))); return
    for j in range(nv):
        v0,v1=j/nv,(j+1)/nv; vb=v0+(v1-v0)*bh
        if bh>0: m.col(band if band is not None else 0x48606c); m.quad(at(0,v0),at(1,v0),at(1,vb),at(0,vb))
        for i in range(nu):
            u0,u1=i/nu,(i+1)/nu; hw=np.linalg.norm(at(u1,vb)-at(u0,vb))/2; keep=(m.C,m.zone,m.layer,m.uvs,m.ao); a,b=bh*hh,hh; m.col((min(1,hw/4),min(1,a/4),min(1,b/8)),GLASS,LAYERS[kind]); m.quad(at(u0,vb),at(u1,vb),at(u1,v1),at(u0,v1),uv=((-hw,a),(hw,a),(hw,b),(-hw,b))); m.C,m.zone,m.layer,m.uvs,m.ao=keep
    m.col(mull); w=(B-A)/np.linalg.norm(B-A)*mw/2; up=(D-A)/np.linalg.norm(D-A)*mw/2; o=n*mz
    for i in range(nu+1): p,q=at(i/nu,0),at(i/nu,1); m.quad(p-w+o,p+w+o,q+w+o,q-w+o)
    for j in range(nv+1): p,q=at(0,j/nv),at(1,j/nv); m.quad(p-up+o*.8,q-up+o*.8,q+up+o*.8,p+up+o*.8)
# ---- things that run round an outline (given anticlockwise as seen from above: x right, z toward you ... any way round will do)
def ccw(P): a=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))); return P if a<0 else P[::-1]      # so that the outside is to the right of travel as seen with z down
def off(P,d):      # the outline moved out by d, corner by corner
    n=len(P); o=[]
    for i in range(n):
        a,b,c=[np.array(P[(i+k)%n],float) for k in(-1,0,1)]; u=(b-a)/max(1e-9,np.hypot(*(b-a))); v=(c-b)/max(1e-9,np.hypot(*(c-b))); n1=np.array((-u[1],u[0])); n2=np.array((-v[1],v[0])); t=n1+n2; k=np.dot(t,t); t=t*(2/k) if k>.1 else n1; o.append(tuple(b+t*d))
    return o
def molding(m,P,y,prof,**k):      # prof: [(out, up)...] from below to above, seen in section; carried round the outline with mitred corners
    P=ccw(P); n=len(P); R=[[(x,y+up,z) for x,z in off(P,ou)] for ou,up in prof]; V=[p for r in R for p in r]; F=[]
    for j in range(len(R)-1):
        for i in range(n): a=j*n+i; b=j*n+(i+1)%n; F.append((a,b,b+n,a+n))
    if m.layer:
        S=METRES[m.layer]; L=[0]; 
        for i in range(n): L.append(L[-1]+math.hypot(P[(i+1)%n][0]-P[i][0],P[(i+1)%n][1]-P[i][1]))
        h=[0]
        for j in range(1,len(prof)): h.append(h[-1]+math.hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]))
        U=[]
        for j in range(len(R)-1):
            for i in range(n): U.append(((L[i]/S,h[j]/S),(L[i+1]/S,h[j]/S),(L[i+1]/S,h[j+1]/S),(L[i]/S,h[j+1]/S)))
        return m.mesh(V,F,uv=U,**k)
    U=[((0,0),)*4 for f in F]; return m.mesh(V,F,uv=U,**k)
CORNICE=[(0,0),(.10,.02),(.12,.16),(.30,.24),(.34,.42),(.46,.46),(.46,.60),(0,.66)]
def lid(m,P,y,up=True):      # a flat roof or floor over an outline
    P=ccw(P); L=[[Vector((x,z,0)) for x,z in P]]; F=[]
    for t in tessellate_polygon(L):
        a,b,c=[P[i] for i in t]; s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); F.append(tuple(t) if (s<0)==up else tuple(t)[::-1])
    S=METRES[m.layer] if m.layer else 1.; return m.mesh([(x,y,z) for x,z in P],F,uv=[[(P[i][0]/S,-P[i][1]/S) for i in f] for f in F])
def walls(m,P,y0,y1):      # plain upright walls round an outline
    return molding(m,P,0,[(0,y0),(0,y1)])
def parapet(m,P,y,h=.9,t=.3,cap=0xe8e0d0,ov=.05):
    molding(m,P,y,[(0,0),(0,h)]); molding(m,P,y,[(-t,h),(-t,0)]); c=(m.C,m.zone,m.layer,m.uvs,m.ao); m.col(cap); molding(m,P,y,[(ov,h),(ov,h+.12),(-t-ov,h+.12),(-t-ov,h)]); m.C,m.zone,m.layer,m.uvs,m.ao=c
def rect(w,d,x=0,z=0): return [(x-w/2,z-d/2),(x+w/2,z-d/2),(x+w/2,z+d/2),(x-w/2,z+d/2)]
def ngon(n,r,a0=0.,x=0,z=0): return [(x+r*math.sin(a0+TAU*k/n),z+r*math.cos(a0+TAU*k/n)) for k in range(n)]
def edge(m,P,i):      # stand at the middle of edge i, looking at it from outside; returns its length (then pop)
    P=ccw(P); a,b=P[i],P[(i+1)%len(P)]; L=math.hypot(b[0]-a[0],b[1]-a[1]); dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L; nx,nz=-dz,dx; m.push(((a[0]+b[0])/2,0,(a[1]+b[1])/2),(0,math.atan2(nx,nz),0)); return L
# ---- columns, domes, crosses
def column(m,x,z,y,h,r,style='tuscan',n=None):
    n=n or (6 if LITE[0] else 14)
    if style=='solomonic':
        if LITE[0]: m.cyl(r,h,(x,y,z),n=5); return
        b=.13*h; k=22; m.lathe([(r*1.5,0),(r*1.5,b*.35),(r*1.25,b*.45),(r*1.35,b*.8),(r*1.05,b)],n,(x,y,z)); R=[]
        for j in range(k+1): t=j/k; R.append([(x+r*(1+.17*math.cos(3*TAU*i/12+t*TAU*2.2))*math.sin(TAU*i/12),y+b+(h-2*b)*t,z+r*(1+.17*math.cos(3*TAU*i/12+t*TAU*2.2))*math.cos(TAU*i/12)) for i in range(12)])
        m.loft(R,caps=False); m.lathe([(r*1.05,0),(r*1.3,b*.15),(r*1.05,b*.3),(r*1.5,b*.8),(r*1.62,b*.82),(r*1.62,b)],n,(x,y+h-b,z)); return
    if style=='corinth': m.lathe([(r*1.4,0),(r*1.4,.05*h),(r*1.2,.06*h),(r*1.28,.08*h),(r,.1*h),(r*1.02,.4*h),(r*.88,.84*h),(r*.98,.85*h),(r*.9,.86*h),(r*1.0,.92*h),(r*1.4,.975*h)],n,(x,y,z)); m.box((r*2.9,.03*h,r*2.9),(x,y+.985*h,z)); return
    m.lathe([(r*1.35,0),(r*1.35,.05*h),(r*1.12,.06*h),(r,.08*h),(r*1.02,.4*h),(r*.88,.90*h),(r*1.05,.905*h),(r*.92,.92*h),(r*1.2,.965*h)],n,(x,y,z)); m.box((r*2.6,.04*h,r*2.6),(x,y+.98*h,z))
def dome(m,r,x,y,z,k=1.,n=None,m_=None,ribs=0,ribc=None):
    n=n or (10 if LITE[0] else 28); q=m_ or (4 if LITE[0] else 8); m.lathe([(r*math.cos(math.pi/2*j/q),r*k*math.sin(math.pi/2*j/q)) for j in range(q)]+[(.01,r*k)],n,(x,y,z),caps=False,angle=60)
    if ribs and not LITE[0]:
        if ribc is not None: m.col(ribc)
        for i in range(ribs): a=TAU*i/ribs; m.tube([(x+math.sin(a)*(r+.02)*math.cos(math.pi/2*j/10),y+(r*k+.02)*math.sin(math.pi/2*j/10),z+math.cos(a)*(r+.02)*math.cos(math.pi/2*j/10)) for j in range(11)],.05*r**.5+.02,5)
def cross(m,x,y,z,h,c=0x3a3632,t=None,ry=0.):
    t=t or h*.07; m.col(c); m.push((x,y,z),(0,ry,0)); m.box((t,h,t),(0,h/2,0)); m.box((h*.62,t,t),(0,h*.66,0)); m.pop()
def pyramid(m,w,d,y,h,x=0,z=0,over=0.,flare=0.):      # a hipped spire on an oblong
    P=rect(w+2*over,d+2*over,x,z); prof=[P]
    V=[(a,y,b) for a,b in P]+[(x,y+h,z)]
    if flare: Q=rect((w)*.62,(d)*.62,x,z); V=[(a,y,b) for a,b in P]+[(a,y+h*.30,b) for a,b in Q]+[(x,y+h,z)]; F=[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)]+[(4+i,4+(i+1)%4,8) for i in range(4)]
    else: F=[(i,(i+1)%4,4) for i in range(4)]
    m.mesh(V,[f[::-1] for f in F]+([] ),angle=20)
def gable(m,w,d,y,h,over=.4,x=0,z=0,ends=None,rake=.12):      # ridge along z
    hw=w/2+over; s=h/(w/2); yl=y-over*s; c=(m.C,m.zone,m.layer,m.uvs,m.ao); z0,z1=z-d/2-over*.6,z+d/2+over*.6; L=math.hypot(hw,h+over*s); S=METRES[m.layer] if m.layer else 1.
    m.quad((x+hw,yl,z1),(x+hw,yl,z0),(x,y+h,z0),(x,y+h,z1),uv=((-z1/S,0),(-z0/S,0),(-z0/S,L/S),(-z1/S,L/S))); m.quad((x-hw,yl,z0),(x-hw,yl,z1),(x,y+h,z1),(x,y+h,z0),uv=((z0/S,0),(z1/S,0),(z1/S,L/S),(z0/S,L/S)))
    if not LITE[0]:
        m.col(rgb(ends if ends is not None else 0xd8d0c0)*.8)
        for a,b in(((x+hw,yl),(x,y+h)),((x,y+h),(x-hw,yl))):
            m.quad((a[0],a[1]-rake,z1),(a[0],a[1],z1),(b[0],b[1],z1),(b[0],b[1]-rake,z1)); m.quad((b[0],b[1]-rake,z0),(b[0],b[1],z0),(a[0],a[1],z0),(a[0],a[1]-rake,z0)); m.quad((a[0],a[1]-rake,z1),(b[0],b[1]-rake,z1),(b[0],b[1]-rake,z0),(a[0],a[1]-rake,z0))
    m.C,m.zone,m.layer,m.uvs,m.ao=c
    if ends is not None:
        m.col(ends,layer=c[2] if False else None)
def plinth(m,P,y0=-4.,y1=.0,c=0xb8ae98,layer='concrete',top=None,tl=None):      # what the whole thing stands on; goes deep, the ground is not level
    m.col(c,layer=layer); walls(m,P,y0,y1); m.col(top if top is not None else c,layer=tl or layer); lid(m,P,y1)
def stairs(m,w,n,rise,run,x=0,z=0,y=0.,c=0xd0c6b0,layer='concrete',solid=True):      # n steps coming down toward +z, their top at y + n * rise, back edge at z
    m.col(c,layer=layer)
    for i in range(n): m.slab(x-w/2,x+w/2,y-.4 if i==0 else y,y+(n-i)*rise,z,z+(i+1)*run) if not LITE[0] or i in(0,n-1) else None
    if solid:
        for i in range(n): sol(m,x-w/2,x+w/2,z+i*run,z+(i+1)*run,y-.4,y+(n-i)*rise,'step')
def stains(c,amt=.10,f=.35,seed=0,low=.12,y0=0.,drip=.0):      # old stone: uneven, darker near the ground
    c=rgb(c)
    def g(P,N):
        q=P*np.array((f,f*.7,f)); n=nz(q[::1],1.,(seed*3.1,seed*1.7,seed)) if len(P) else 0; k=1+amt*n*2; k=k*(1-low*(1-ss(0,1.6,P[:,1]-y0))); 
        if drip: k=k*(1-drip*np.clip(nz(P*np.array((1.7,.12,1.7)),1.,(9,seed,2)),0,1)*2)
        return np.clip(c[None]*k[:,None],0,1)
    return g
def finish(m,**k):
    m.meta.update(cols=m.cols,lamps=m.lamps,doors=m.doors,props=m.props) if not LITE[0] else None; m.save(floor=k.pop('floor',-1.),reach=k.pop('reach',2.2),rays=k.pop('rays',40),strength=k.pop('strength',.55),**k)
