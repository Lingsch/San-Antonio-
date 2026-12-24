# Panels: a smooth surface given as a function of two numbers, cut along any outline (doors, wheel arches, lamps) and laid out in triangles.
# Car bodies, boats and planes are made of these: the surface stays perfectly smooth however it is cut, and every shut line is a real gap.
from kit import *
from mathutils.geometry import delaunay_2d_cdt
from shapely.geometry import Polygon, Point, LineString
from shapely.prepared import prep
import shapely
def raw(m,P,N,F,mirror=False,cast=True):
    P=np.asarray(P,float)
    if LITE[0] and len(P) and tiny(m.node,P): return None
    P=np.asarray(P,float); N=np.asarray(N,float); F=np.asarray(F,int)
    if len(F)==0: return None
    if mirror: P=P*(-1,1,1); N=N*(-1,1,1); F=F[:,::-1]
    M=np.array(m.M); P=P@M[:3,:3].T+M[:3,3]; N=N@np.linalg.inv(M[:3,:3]); 
    if np.linalg.det(M[:3,:3])<0: F=F[:,::-1]
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); p=Part(); p.P=P[F].reshape(-1,3).astype(np.float32); p.N=N[F].reshape(-1,3).astype(np.float32); p.F=np.arange(len(p.P),dtype=np.int32).reshape(-1,3); a,b,c=[p.P.reshape(-1,3,3)[:,i] for i in range(3)]; fn=np.cross(b-a,c-a); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12); p.fn=np.repeat(fn,3,0).astype(np.float32); p.U=None; p.C=m.C; p.zone=m.zone; p.layer=m.layer; p.uvs=m.uvs; p.node=m.node; p.ao=m.ao; p.cast=cast; m.parts.append(p); return p
def dense(poly,step,closed=True):      # no edge longer than `step`
    o=[]; n=len(poly)
    for i in range(n if closed else n-1):
        a=np.asarray(poly[i],float); b=np.asarray(poly[(i+1)%n],float); k=max(1,int(math.ceil(np.hypot(*(b-a))/step))); o+=[tuple(a+(b-a)*j/k) for j in range(k)]
    if not closed: o.append(tuple(poly[-1]))
    return o
def inset(poly,d):      # the same outline drawn in by d (out when d < 0)
    if not d: return [tuple(p) for p in poly]
    q=Polygon(poly).buffer(-d,join_style=2,mitre_limit=2.5)
    if q.is_empty: return []
    if q.geom_type!='Polygon': q=max(q.geoms,key=lambda g:g.area)
    return list(shapely.geometry.polygon.orient(q,1.).exterior.coords)[:-1]
def cut(poly,holes=(),gu=.16,gv=.16,extra=()):      # 2D triangles of an outline with holes, with points inside so that a curved surface stays curved
    pg=shapely.geometry.polygon.orient(Polygon(poly,holes=[h for h in holes if len(h)>2]),1.)
    if not pg.is_valid: pg=pg.buffer(0); 
    if pg.geom_type!='Polygon': pg=max(pg.geoms,key=lambda g:g.area)
    V=[]; Fc=[]
    for r in [pg.exterior]+list(pg.interiors): c=list(r.coords)[:-1]; Fc.append(list(range(len(V),len(V)+len(c)))); V+=c
    nb=len(V); x0,y0,x1,y1=pg.bounds; core=prep(pg.buffer(-.32*min(gu,gv) if gu<90 else -.022))
    if gu<90: 
        for j in range(int((y1-y0)/gv)+2):
            for i in range(int((x1-x0)/gu)+2):
                p=(x0+(i+.5*(j%2))*gu,y0+(j+.31)*gv)
                if core.contains(Point(p)): V.append(p)
    for p in extra:
        if core.contains(Point(p)): V.append(tuple(p))
    r=delaunay_2d_cdt([Vector(p) for p in V],[],Fc,1,1e-6); P=np.array([tuple(v) for v in r[0]]); F=np.array([f for f in r[2] if len(f)==3],int); c=P[F].mean(1); F=F[shapely.contains_xy(pg,c[:,0],c[:,1])]
    A=P[F]; u,v=A[:,1]-A[:,0],A[:,2]-A[:,0]; ar=u[:,0]*v[:,1]-u[:,1]*v[:,0]; ok=np.abs(ar)>1e-10; F=F[ok]; ar=ar[ok]; F[ar<0]=F[ar<0][:,::-1]
    rings=[list(r.coords)[:-1] for r in [pg.exterior]+list(pg.interiors)]; return P,F,rings
def surf_n(fn,U,V,e=2e-3,sign=1):
    a=fn(U+e,V)-fn(U-e,V); b=fn(U,V+e)-fn(U,V-e); n=np.cross(a,b)*sign; l=np.linalg.norm(n,axis=1,keepdims=True); bad=(l<1e-12)[:,0]; n=n/np.maximum(l,1e-12)
    if bad.any(): n[bad]=(0,1,0)
    return n
# m: model; poly: outline in the surface's own two numbers; fn(U,V) -> points (n,3); sign: which way is out
def panel(m,poly,fn,holes=(),gu=.16,gv=.16,extra=(),gap=0,rim=.014,lift=0,sign=1,both=True,step=None,rimcol=None,side=None,norm=None):
    if LITE[0]:
        rim=0; extra=[e for i,e in enumerate(extra) if i%2==0] if len(extra)>12 else extra
        if gu<90: gu*=2.2; gv*=2.2
        if step: step*=2.2
    if gap: poly=inset(poly,gap); holes=[inset(h,-gap) for h in holes]
    if len(poly)<3: return
    if step: poly=dense(poly,step); holes=[dense(h,step) for h in holes]
    P2,F,R=cut(poly,holes,gu,gv,extra); f=fn; P=f(P2[:,0],P2[:,1]); N=norm(P2[:,0],P2[:,1]) if norm else surf_n(f,P2[:,0],P2[:,1],sign=sign); P=P+N*lift; F=F if sign>0 else F[:,::-1]; sides=[side] if side else ([1,-1] if both else [1])
    for s in sides: raw(m,P,N,F,mirror=s<0)
    if rim:
        keep=(m.C,m.zone,m.ao); 
        if rimcol is not None: m.C=rgb(rimcol) if not callable(rimcol) else rimcol; m.zone=PAINT
        for ring in R:
            q=np.array(ring); a=f(q[:,0],q[:,1]); n=norm(q[:,0],q[:,1]) if norm else surf_n(f,q[:,0],q[:,1],sign=sign); a=a+n*lift; b=a-n*rim; k=len(q); j=(np.arange(k)+1)%k; e=a[j]-a; w=np.cross(e,n)*sign; w/=np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-9); PP=np.concatenate([a,a[j],b[j],b]); NN=np.concatenate([w,w,w,w]); i=np.arange(k); FF=np.concatenate([np.stack([i,i+3*k,i+2*k],1),np.stack([i,i+2*k,i+k],1)])
            if sign<0: FF=FF[:,::-1]
            for s in sides: raw(m,PP,NN,FF,mirror=s<0)
        m.C,m.zone,m.ao=keep
def rpoly(cx,cy,w,h,r=.02,n=3,skew=0): return [(cx+x+skew*y,cy+y) for x,y in rrect(w,h,r,n)]

def count(m):
    d={}
    for p in m.parts: d[p.node]=d.get(p.node,0)+len(p.F)
    return d
