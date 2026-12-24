# Boxy bodies: an outline seen from the side, given width, with a round edge all the way about. Vans, buses, cabs, truck beds, trailers.
# Two surfaces make it: the side, laid out in (z, y), and the strip that runs from the front bottom up over the roof and down the back, laid out in (s, c): s along the outline, c across.
#   h=Slab(m,[(z,y,radius)...],w)  the outline starts at the BACK BOTTOM, goes forward along the floor, up the front, back over the roof.   W: [(height, half width)...] for sides that lean in.   bow=(front, back): how far the middle stands out ahead of the corners
from panel import *
class Slab:
    def __init__(s,m,pts,w,r=.05,W=None,bow=(0,0),bowp=2.2,rad=.03,fine=22):
        s.m,s.w,s.r=m,w,r; s.W_=np.array(W,float) if W else None; s.bow=bow; s.bowp=bowp; P=[]; N=[]; s.k=[]; n=len(pts); s.z0=min(p[0] for p in pts); s.z1=max(p[0] for p in pts); s.y0=min(p[1] for p in pts); s.y1=max(p[1] for p in pts)
        for i,p in enumerate(pts):
            b=np.array(p[:2],float); a=np.array(pts[i-1][:2],float); c=np.array(pts[(i+1)%n][:2],float); q=p[2] if len(p)>2 else rad; la,lc=np.linalg.norm(a-b),np.linalg.norm(c-b); u=(a-b)/la; v=(c-b)/lc; co=float(np.clip(u@v,-1,1)); an=math.acos(co); na=np.array([-u[1],u[0]]); nc=np.array([v[1],-v[0]])
            if math.pi-an<.02: P.append(b); N.append(na); s.k.append(len(P)-1); continue
            t=min(max(q,.004)/math.tan(an/2),.48*la,.48*lc); k=max(1,int(math.ceil(math.degrees(math.pi-an)/fine))); rr=t*math.tan(an/2); ct=b+(u+v)/np.linalg.norm(u+v)*(rr/math.sin(an/2)); a0=b+u*t-ct; a1=b+v*t-ct; g0=math.atan2(a0[1],a0[0]); d=(math.atan2(a1[1],a1[0])-g0+math.pi)%TAU-math.pi; i0=len(P)
            for j in range(k+1): g=g0+d*j/k; e=np.array([math.cos(g),math.sin(g)]); P.append(ct+e*rr); f=na*(1-j/k)+nc*j/k; N.append(f/np.linalg.norm(f))
            s.k.append((i0+len(P)-1)/2)
        s.P=np.array(P+[P[0]]); s.N=np.array(N+[N[0]]); s.q=np.r_[0,np.cumsum(np.hypot(*np.diff(s.P,axis=0).T))]; s.L=s.q[-1]; s.C=w-r+r*math.pi/2; s.Q=[tuple(p-n_*r) for p,n_ in zip(s.P[:-1],s.N[:-1])]; s.poly=Polygon(s.Q).buffer(0); s.cols=None
    # ---- where things are on the strip
    def at(s,i): return float(np.interp(s.k[i],np.arange(len(s.q)),s.q))      # at the i-th corner of the outline
    def s_(s,z=None,y=None,front=True):      # on the front (or back) at height y, or on top at z
        best=None
        for j in range(len(s.P)-1):
            a,b=s.P[j],s.P[j+1]; i=1 if z is None else 0; v=y if z is None else z
            if (a[i]-v)*(b[i]-v)<=0 and abs(a[i]-b[i])>1e-9:
                t=(v-a[i])/(b[i]-a[i]); p=a+(b-a)*t; q=s.q[j]+(s.q[j+1]-s.q[j])*t; key=(p[0] if front else -p[0]) if z is None else p[1]
                if z is None and not front and q<s.L*.45: continue
                if best is None or key>best[0]: best=(key,q)
        return best[1] if best else s.L-.002
    def half(s,z,y): return np.full(np.shape(y),s.w,float) if s.W_ is None else np.interp(y,s.W_[:,0],s.W_[:,1])
    def warp(s,P):
        if not (s.bow[0] or s.bow[1]): return P
        P=np.array(P,float); u=np.abs(P[:,0])/s.w; k=np.clip(u,0,1.1)**s.bowp; l=min(1.2,(s.z1-s.z0)*.4); P[:,2]-=k*(s.bow[0]*ss(s.z1-l,s.z1-.0*l,P[:,2])-s.bow[1]*ss(s.z0+l,s.z0,P[:,2])); return P
    def side0(s,z,y): z=np.asarray(z,float); y=np.asarray(y,float); return np.stack([s.half(z,y),y,z],1)
    def side(s,z,y): return s.warp(s.side0(z,y))
    def strip0(s,q,c):
        q=np.asarray(q,float); c=np.asarray(c,float); pz,py=np.interp(q,s.q,s.P[:,0]),np.interp(q,s.q,s.P[:,1]); nz_,ny=np.interp(q,s.q,s.N[:,0]),np.interp(q,s.q,s.N[:,1]); u=np.abs(c); uf=s.w-s.r; a=np.clip((u-uf)/s.r,0,math.pi/2); hw=s.half(pz-nz_*s.r,py-ny*s.r); x=np.where(u<=uf,u*(hw-s.r)/uf,hw-s.r+s.r*np.sin(a)); d=np.where(u<=uf,0,s.r*(1-np.cos(a))); sg=np.sign(c); P=np.stack([x*sg,py-ny*d,pz-nz_*d],1); N=np.stack([np.sin(a)*sg,ny*np.cos(a),nz_*np.cos(a)],1); return P,N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    def strip(s,q,c): return s.warp(s.strip0(q,c)[0])
    def bend(s,P,N):
        if not (s.bow[0] or s.bow[1]): return N
        t=np.cross(N,np.array([.31,.92,.24])); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9); v=np.cross(N,t); e=2e-3; M=np.cross(s.warp(P+t*e)-s.warp(P-t*e),s.warp(P+v*e)-s.warp(P-v*e)); M/=np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-12); return M*np.where((M*N).sum(1)<0,-1,1)[:,None]
    def nstrip(s,q,c): P,N=s.strip0(q,c); return s.bend(P,N)
    def nside(s,z,y): P=s.side0(z,y); e=4e-3; dy=(s.half(z,P[:,1]+e)-s.half(z,P[:,1]-e))/(2*e); N=np.stack([np.ones(len(P)),-dy,np.zeros(len(P))],1); return s.bend(P,N/np.linalg.norm(N,axis=1,keepdims=True))
    # ---- cutting
    def rows(s): return [] if s.W_ is None else [float(y) for y in s.W_[:,0]]
    def edge(s,poly):      # upright edges bend where the side bends
        R=s.rows(); o=[]; n=len(poly)
        for i in range(n):
            a,b=poly[i],poly[(i+1)%n]; o.append(tuple(a))
            if abs(b[1]-a[1])>.03 and R: lo,hi=min(a[1],b[1]),max(a[1],b[1]); r=sorted(y for y in R if lo+.01<y<hi-.01); r=r if b[1]>a[1] else r[::-1]; o+=[(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y) for y in r]
        return o
    def sidep(s,poly,holes=(),both=True,side=None,rim=.02,lift=0,gu=99,gv=99,step=None):
        R=s.rows(); x=[(z,y) for y in R for z in np.arange(s.z0+.15,s.z1,.6)]+([(z,y) for z in (s.z1-.10,s.z1-.3,s.z1-.6,s.z0+.1,s.z0+.3,s.z0+.6) for y in (R[1:-1] or np.arange(s.y0+.2,s.y1,.5))] if s.bow[0] or s.bow[1] else []); panel(s.m,s.edge(poly),s.side,[s.edge(h) for h in holes],gu=gu,gv=gv,extra=x,rim=rim,lift=lift,sign=-1,both=both,side=side,norm=s.nside,step=step)
    def sides(s,cuts=(),holes=(),**k):      # both sides, less whatever is cut out
        q=s.poly
        for c in cuts: q=q.difference(Polygon(c).buffer(0) if not hasattr(c,'area') else c)
        for g in ([q] if q.geom_type=='Polygon' else q.geoms):
            if g.area>.002: s.sidep(list(g.exterior.coords)[:-1],[list(r.coords)[:-1] for r in g.interiors]+[h for h in holes if g.contains(Point(Polygon(h).centroid))],**k)
    def cross(s): w=s.w-s.r; a=[w,w+s.r*math.pi/4,s.C]; b=[w*k for k in(.28,.55,.80)] if s.bow[0] or s.bow[1] else []; return sorted([-x for x in a+b]+([0.] if b else [])+a+b)
    def run(s,a,b,holes=(),c=None,rim=0,lift=0,**k):      # the strip from s=a to s=b; c: only as wide as this
        Q=[a]+[float(q) for q in s.q if a+.004<q<b-.004]+[b]; X=[x for x in s.cross() if c is None or abs(x)<c-.004]; X=X if c is None else [-c]+X+[c]; C=X[-1]; P=[(q,C) for q in Q]+[(b,x) for x in X[::-1][1:-1]]+[(q,-C) for q in Q[::-1]]+[(a,x) for x in X[1:-1]]
        panel(s.m,P,s.strip,holes,gu=99,gv=99,extra=[(q,x) for q in Q[1:-1] for x in X[1:-1]],rim=rim,lift=lift,sign=-1,both=False,norm=s.nstrip,**k)
    def on(s,poly,lift=.004,rim=.010,gu=None,gv=None,step=.30,both=False,**k):
        cv=(s.bow[0] or s.bow[1]) and Polygon(poly).area>.012; gu=gu or (.15 if cv else 99); gv=gv or (.15 if cv else 99); panel(s.m,poly,s.strip,gu=gu,gv=gv,step=step if s.bow[0] or s.bow[1] else None,rim=rim,lift=lift,sign=-1,both=False,norm=s.nstrip,**k)      # set on the strip
    def ons(s,poly,lift=.004,rim=.010,**k): s.sidep(poly,lift=lift,rim=rim,**k)      # set on both sides
    def flat(s,lo,hi,c0,c1,r=.03,n=2,skew=0): return [((lo+hi)/2+y,(c0+c1)/2+x) for x,y in rrect(c1-c0,hi-lo,r,n)]
    def light(s,q,sd,c,part=None,lift=.012,edge=.014,back=0x1a1b1f,**k):      # a lamp on the strip: q for the left side, mirrored for the right, with a dark rim
        q=q if sd>0 else [(u,-x) for u,x in q[::-1]]; m=s.m; m.col(back); s.on(inset(q,-edge),lift=.004,rim=.004,**k); 
        if part: m.part(part)
        m.col(c); s.on(q,lift=lift,**k); 
        if part: m.body()
    # ---- glass, let in with a dark edge
    def pane(s,poly,on='side',col=(.30,.40,.46),both=True,side=None,trim=0x202226,t=.024,deep=.010,gu=99):
        m=s.m; keep=(m.C,m.zone,m.ao); f,nm=(s.side,s.nside) if on=='side' else (s.strip,s.nstrip); st=.3 if (s.bow[0] or s.bow[1]) and on!='side' else None; k=dict(gu=gu,gv=99,sign=-1,norm=nm,both=both and on=='side',side=side if on=='side' else None,step=st); poly=s.edge(poly) if on=='side' else poly; 
        if trim is not None: m.col(trim); panel(m,inset(poly,-t*.5),f,[inset(poly,t)],lift=.003,rim=.008,**k)
        m.col(col,GLASS); panel(m,inset(poly,t*.4),f,lift=-deep,rim=0,**k); m.C,m.zone,m.ao=keep
def rr(z0,z1,y0,y1,r=.04,n=2): return [((z0+z1)/2+a,(y0+y1)/2+b) for a,b in rrect(abs(z1-z0),abs(y1-y0),r,n)]
def disc(z,y,r,n=20,a0=-.12,a1=math.pi+.12): return [(z+r*math.cos(a),y+r*math.sin(a)) for a in np.linspace(a0,a1,n)]
def archp(z,wr,r,lo=-.3): return [(z+r*1.01,lo)]+disc(z,wr,r,15)+[(z-r*1.01,lo)]
