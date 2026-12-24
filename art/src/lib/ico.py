# Drawing bench for the pictographs: shapes on a 24 x 24 grid (y down), put together and cut apart, written out as one path each (even-odd), like engine/icons.js wants them.
import math, json
import numpy as np
from shapely.geometry import Polygon, Point, LineString, MultiPolygon, box as _box
from shapely import affinity as AF
from shapely.ops import unary_union
import shapely
TAU=math.tau; ICONS={}
def C(x,y,r): return Point(x,y).buffer(r,quad_segs=12)
def E(x,y,rx,ry,a=0): return AF.rotate(AF.scale(Point(x,y).buffer(1,quad_segs=12),rx,ry,origin=(x,y)),a,origin=(x,y))
def R(x0,y0,x1,y1,r=0):
    b=_box(min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1)); return b if not r else _box(b.bounds[0]+r,b.bounds[1]+r,b.bounds[2]-r,b.bounds[3]-r).buffer(r,quad_segs=8)
def P(*p): 
    q=Polygon(p); return q if q.is_valid else q.buffer(0)
def L(p,w=2.,cap='round',join='round'): return LineString(p).buffer(w/2,cap_style=cap,join_style=join,quad_segs=8)
def arcp(x,y,r,a0,a1,n=18,ry=None): return [(x+r*math.cos(math.radians(a0+(a1-a0)*k/n)),y+(ry or r)*math.sin(math.radians(a0+(a1-a0)*k/n))) for k in range(n+1)]      # degrees, 0 right, 90 down
def A(x,y,r,a0,a1,w=2.,cap='round',ry=None): return L(arcp(x,y,r,a0,a1,18,ry),w,cap)
def O(x,y,r,w=2.): return C(x,y,r).difference(C(x,y,r-w))
def S(p,closed=True,n=8):      # a smooth outline through points
    p=[np.array(q,float) for q in p]; m=len(p); o=[]; g=(lambda i:p[i%m]) if closed else (lambda i:p[max(0,min(m-1,i))])
    for i in range(m if closed else m-1):
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n): t=k/n; o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    if not closed: return o+[tuple(p[-1])]
    q=Polygon(o); return q if q.is_valid else q.buffer(0)
def SL(p,w=2.,cap='round'): return L(S(p,False),w,cap)      # a smooth line
def U(*s): return unary_union([q for q in s if q is not None])
def D(a,*b): return a.difference(unary_union(list(b)))
def X(a,b): return a.symmetric_difference(b)
def N(a,b): return a.intersection(b)
def G(a,b,g=.9): return U(D(a,b.buffer(g)),b)      # b on top of a with a gap round it
def T(s,a,x=12,y=12): return AF.rotate(s,a,origin=(x,y))
def Z(s,k,x=12,y=12,ky=None): return AF.scale(s,k,ky or k,origin=(x,y))
def V(s,dx=0,dy=0): return AF.translate(s,dx,dy)
def M(s,x=12): return AF.scale(s,-1,1,origin=(x,0))
def MM(s,x=12): return U(s,M(s,x))
def star(x,y,r,r2=None,n=5,a=-90): r2=r2 or r*.42; return P(*[(x+(r if k%2==0 else r2)*math.cos(math.radians(a+180*k/n)),y+(r if k%2==0 else r2)*math.sin(math.radians(a+180*k/n))) for k in range(2*n)])
def ng(x,y,r,n,a=-90): return P(*[(x+r*math.cos(math.radians(a+360*k/n)),y+r*math.sin(math.radians(a+360*k/n))) for k in range(n)])
def drop(x,y,r): return U(C(x,y,r),P((x-r*.9,y-r*.45),(x,y-r*2.1),(x+r*.9,y-r*.45)))
def heart(x,y,k=1.): return S([(x,y+7.4*k),(x-4.6*k,y+3.6*k),(x-7.6*k,y-.2*k),(x-7.4*k,y-4.2*k),(x-4.*k,y-6.2*k),(x-1.2*k,y-5.2*k),(x,y-3.6*k),(x+1.2*k,y-5.2*k),(x+4.*k,y-6.2*k),(x+7.4*k,y-4.2*k),(x+7.6*k,y-.2*k),(x+4.6*k,y+3.6*k)])
def bolt(x,y,k=1.): return P(*[(x+a*k,y+b*k) for a,b in((1.6,-8),(-4.4,1.2),(-.6,1.2),(-1.8,8),(4.6,-1.8),(.7,-1.8),(3.4,-8))])
def cross_(x,y,r,w): return U(R(x-w/2,y-r,x+w/2,y+r),R(x-r,y-w/2,x+r,y+w/2))
def dollar(x,y,k=1.): return U(SL([(x+2.4*k,y-2.3*k),(x+.6*k,y-3.3*k),(x-1.8*k,y-2.9*k),(x-2.3*k,y-1.2*k),(x,y),(x+2.3*k,y+1.3*k),(x+1.8*k,y+3.*k),(x-.8*k,y+3.4*k),(x-2.5*k,y+2.2*k)],1.5*k,'flat'),R(x-.6*k,y-4.9*k,x+.6*k,y+4.9*k))
def quest(x,y,k=1.): return U(SL([(x-2.6*k,y-2.2*k),(x-1.8*k,y-4.4*k),(x+.4*k,y-4.9*k),(x+2.6*k,y-3.4*k),(x+2.*k,y-1.2*k),(x+.2*k,y+.2*k),(x,y+2.*k)],1.7*k,'flat'),C(x,y+4.2*k,1.15*k))
def excl(x,y,k=1.): return U(P((x-1.3*k,y-5*k),(x+1.3*k,y-5*k),(x+.7*k,y+1.6*k),(x-.7*k,y+1.6*k)),C(x,y+4.*k,1.25*k))
def gear(x,y,r,n=8,h=.42,tw=.5): 
    t=U(C(x,y,r*.76),*[T(P((x-r*tw*.52,y-r*.6),(x-r*tw*.36,y-r),(x+r*tw*.36,y-r),(x+r*tw*.52,y-r*.6)),360*k/n,x,y) for k in range(n)]); return D(t,C(x,y,r*h))
# a person the way signs draw one: head, trunk, limbs. Points on the grid; la, ra, ll, rl: elbow and hand, knee and foot
def man(h,n,p,la=None,ra=None,ll=None,rl=None,w=2.1,t=3.3,hr=2.05,gap=0):
    s=[C(*h,hr),L([n,p],t)]
    for q,o in((la,n),(ra,n)):
        if q: s.append(L([o]+list(q),w*.92))
    for q in(ll,rl):
        if q: s.append(L([p]+list(q),w))
    return U(*s)
def path(g,tol=.022):
    g=N(g,_box(0,0,24,24)).buffer(0); L_=list(g.geoms) if hasattr(g,'geoms') else [g]; o=[]
    for q in L_:
        if q.is_empty or q.geom_type!='Polygon' or q.area<.05: continue
        for r in [q.exterior]+list(q.interiors):
            c=list(r.simplify(tol).coords)[:-1]
            if len(c)<3 or (r is not q.exterior and Polygon(c).area<.06): continue
            I=[(round(x*20),round(y*20)) for x,y in c]; f=lambda v:('%g'%(v/20)).replace('0.','.') if abs(v)<20 else '%g'%(v/20); s='M'+f(I[0][0])+' '+f(I[0][1]); px,py=I[0]; first=True; s+='l'
            for x,y in I[1:]:
                a,b=f(x-px),f(y-py); 
                if a=='0' and b=='0': continue
                s+=(a if first or a[0]=='-' else ' '+a)+(b if b[0]=='-' else ' '+b); first=False; px,py=x,y
            o.append(s+'z')
    return ''.join(o)
def icon(name,g,*also):
    if g is None or g.is_empty: raise ValueError(name)
    ICONS[name]=path(g)
    for a in also: ICONS[a]='='+name
def fit(g,m=1.2,x0=None):      # to the middle of the grid, as large as it goes
    x,y,X_,Y_=g.bounds; k=min((24-2*m)/(X_-x),(24-2*m)/(Y_-y)); g=AF.scale(g,k,k,origin=(x,y)); return AF.translate(g,12-x-(X_-x)*k/2,12-y-(Y_-y)*k/2)
