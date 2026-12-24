# Vehicles. python3 m_veh.py [names]   then: node pack.mjs veh
# Every make and model here is invented. A body is one smooth surface wrapped round an outline seen from above, cut into panels with real gaps (lib/panel.py).
# Forward is +z, the driver sits on the left (+x). Parts that move: wheel_fl fr rl rr, door_fl fr rl rr, hood, trunk, steer. Lamps are parts too (head, tail, turn), so a game can light them.
# Tint 0: the paint. Tint 1: a second colour (two-tone, stripes). Everything else is painted as it is.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from panel import *
DARK=0x1b1d21; RUB=0x232326; TRIM=0x2c2e33
def chrome(P,N):      # bright metal the way a sign painter does it: sky above, a dark horizon, warm ground below
    y=N[:,1:2]; k=ss(-.12,.02,y); s=ss(.04,.45,y); return (1-k)*(np.array([.52,.49,.45])+(.16*ss(-1,-.2,y)))+k*((1-s)*np.array([.30,.33,.38])+s*np.array([.86,.90,.94]))
CH=251
def silver(P,N): y=N[:,1:2]; return np.array([.62,.64,.67])+.16*np.clip(y,-1,1)
class Car:
    D=dict(doorz=0,rtin=0,skirts=0,qpil=None,L=4.75,W=1.84,H=1.45,wb=2.78,fo=.92,wr=.335,tw=.225,gc=.20,rf=.62,nf=3.0,rr=.46,nr=3.4,tapf=.045,tapr=.05,line=[(0,.93),(.10,.97),(.30,.965),(.55,.93),(.66,.915),(.80,.86),(.93,.775),(1,.70)],hc=.055,dc=.03,zc=(.665,.13),zt=(.555,.255),wt=.585,sf=(.33,.20),sr=(.34,.17),roofc=.055,rdrop=.075,tuck=.05,tumble=.055,crease=.72,cr=.012,scoop=.012,lean=.05,nose=.045,doors=4,bpil=.455,cpil=None,rim='five',tint=.0,seat=0x4a4742,dash=0x2e2f33,trunk=1,hood=1,two=0,gb=.075,edge=.05,archr=.052,plate=1,mir=1,roofcol=None,lipf=.0)
    def __init__(s,name,**k): s.zq=None; s.__dict__.update(Car.D); s.__dict__.update(s.D); s.__dict__.update(k); s.name=name; s.m=Model('veh_'+name); s.m.smooth=34; s.m.segs=1; s.zf=s.L/2; s.zr=-s.L/2; s.fa=s.zf-s.fo; s.ra=s.fa-s.wb; s.outline(); s.glass0(); s.zq=s.Z(s.qpil) if s.qpil else None
    def Z(s,t): return s.zr+t*s.L
    # ---- the outline from above, half of it: from the middle of the tail (0) round the left side to the middle of the nose (s.S)
    def outline(s):
        hw=s.W/2; P=[]; 
        for a in np.linspace(math.pi/2,0,40): P.append(((hw-s.tapr)*max(0,math.cos(a))**(2/s.nr),s.zr+s.rr-s.rr*math.sin(a)**(2/s.nr)))
        zs=np.linspace(s.zr+s.rr,s.zf-s.rf,60)[1:-1]
        for z in zs: u=(z-zs[0])/(zs[-1]-zs[0]); P.append((hw-s.tapr*(1-u)**4-s.tapf*u**4,z))
        for a in np.linspace(0,math.pi/2,40): P.append(((hw-s.tapf)*max(0,math.cos(a))**(2/s.nf),s.zf-s.rf+s.rf*max(0,math.sin(a))**(2/s.nf)))
        P=np.array(P); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; q=np.linspace(0,d[-1],400); x=np.interp(q,d,P[:,0]); z=np.interp(q,d,P[:,1]); full=np.r_[-x[::-1][:-1],x,-x[::-1][1:]]
        ker=np.exp(-np.linspace(-2.2,2.2,15)**2); ker/=ker.sum(); xx=np.convolve(np.r_[-x[7:0:-1],x,-x[-2:-9:-1]],ker,'valid'); zz=np.convolve(np.r_[z[7:0:-1],z,z[-2:-9:-1]],ker,'valid'); s.sq=np.r_[0,np.cumsum(np.hypot(np.diff(xx),np.diff(zz)))]; s.S=s.sq[-1]; s.px,s.pz=xx,zz; t=np.stack([np.gradient(xx,s.sq),np.gradient(zz,s.sq)],1); t/=np.linalg.norm(t,axis=1,keepdims=True); s.nx,s.nz=t[:,1],-t[:,0]; s.nx[0]=s.nx[-1]=0; s.nz[0]=-1; s.nz[-1]=1
        T=np.array(s.line,float); zz2=spline([(s.Z(a),b) for a,b in T],8); s.sg=np.r_[np.arange(.10,1.12,.115),np.arange(1.25,s.S-1.2,.26),np.arange(s.S-1.12,s.S-.05,.115)] if not LITE[0] else np.r_[np.arange(.10,1.12,.23),np.arange(1.25,s.S-1.2,.60),np.arange(s.S-1.12,s.S-.05,.23)]; s.lz,s.ly=zz2[:,0],zz2[:,1]; s.lzm=np.maximum.accumulate(s.lz)
    def top(s,z): return np.interp(z,s.lzm,s.ly)
    def sz(s,z): i=slice(60,-60); return float(np.interp(z,s.pz[i],s.sq[i]))      # where along the outline the side is at z
    def zs(s,q): return np.interp(q,s.sq,s.pz)
    def off(s,S,y):
        z=np.interp(S,s.sq,s.pz); yt=s.top(z); y0=s.gc; q=(y-y0)/(yt-y0); q_=np.clip(q,0,1); wf=ss(s.S-1.05*s.W/2,s.S-.42*s.W/2,S); wr=1-ss(.42*s.W/2,1.0*s.W/2,S); ws=1-wf-wr
        side=-s.tuck*np.clip((.36-q_)/.36,0,1)**1.8-s.tumble*np.clip((q_-.45)/.55,0,1)**2-s.scoop*np.exp(-((q_-.24)/.11)**2)+s.cr*np.exp(-((q_-s.crease)/.10)**2)*(q_<=s.crease)+s.cr*np.exp(-((q_-s.crease)/.028)**2)*(q_>s.crease)
        nose=s.nose*ss(.0,.14,q_)*(1-ss(.40,.60,q_))-s.lean*q_**2-.05*np.clip((.10-q_)/.10,0,1); tail=.8*s.nose*ss(.04,.2,q_)*(1-ss(.42,.52,q_))-.35*s.lean*q_**2-.06*np.clip((.14-q_)/.14,0,1)
        r=s.edge; e=np.clip((y-(yt-r))/r,0,1); return ws*side+wf*nose+wr*tail-r*(1-np.sqrt(np.maximum(0,1-e*e)))
    def ring(s,S,y): S=np.asarray(S,float); y=np.asarray(y,float); o=s.off(S,y); sg=np.where(S<0,-1,1)*np.where(S>s.S,-1,1); T=np.where(S<0,-S,np.where(S>s.S,2*s.S-S,S)); o=s.off(T,y); return np.stack([(np.interp(T,s.sq,s.px)+np.interp(T,s.sq,s.nx)*o)*sg,y,np.interp(T,s.sq,s.pz)+np.interp(T,s.sq,s.nz)*o],1)
    # ---- the top: hood, deck and what is between, drawn in from the outline
    def rimline(s,n=90):      # the inner edge of the rounded shoulder, half, from tail to nose
        q=np.linspace(0,s.S,n); P=s.ring(q,s.top(s.zs(q))-1e-4); return P
    def lid(s,x,z):
        if not hasattr(s,'_rl'): P=s.rimline(240); s._rl=(P[:,2],P[:,0])
        zz,xx=s._rl; o=np.argsort(zz); X=np.maximum(np.interp(z,zz[o],np.maximum.accumulate(xx[o]) if 0 else xx[o]),.02); c=np.where(z>s.Z(s.zc[1]+.2),s.hc,s.dc)*ss(0,.55,s.zf-z)*ss(-.02,.35,z-s.zr); u=np.clip(np.abs(x)/X,0,1); return np.stack([x,s.top(z)+c*(1-u**2.4),z],1)
    # ---- the glasshouse: a second outline at its foot, a third at the roof
    def glass0(s):
        bw=float(np.interp(s.Z(.45),s.pz[60:-60],s.px[60:-60]))-s.gb; tw=s.wt; zb1,zb0=s.Z(s.zc[0]),s.Z(s.zc[1]); zt1,zt0=s.Z(s.zt[0]),s.Z(s.zt[1])
        def curve(w,z0,z1,a,b): return np.array([(0,z0),(w*.52,z0+a*.16),(w*.90,z0+a*.66),(w,z0+a+.05),(w,(z0+a+z1-b)/2),(w,z1-b-.05),(w*.92,z1-b*.70),(w*.54,z1-b*.20),(0,z1)])
        B=curve(bw,zb0,zb1,s.sr[0],s.sf[0]); T=curve(tw,zt0,zt1,s.sr[1],s.sf[1]); n=16
        def spl(C): full=np.concatenate([C[1:2]*(-1,1),C,C[-2:-1]*(-1,1)]); q=spline(full,n); return q[n:-n]
        s.gu=np.linspace(0,8,8*n+1); s.gB=spl(B); s.gT=spl(T); s.gB[0,0]=s.gB[-1,0]=s.gT[0,0]=s.gT[-1,0]=0; s.gh=1.; s.ztm=(zt0+zt1)/2; s.ztl=(zt1-zt0)/2
        s.gB[3*n:5*n+1,0]=bw; s.gT[3*n:5*n+1,0]=tw; s.bw,s.tw_=bw,tw
    def roofe(s,z): return s.H-s.roofc-s.rdrop*np.abs((z-s.ztm)/s.ztl)**2.2
    def roof(s,x,z): X=np.maximum(np.interp(z,s.gT[:,1],s.gT[:,0]),.05); u=np.clip(np.abs(x)/X,0,1); return np.stack([x,s.roofe(z)+s.roofc*(1-u**2.2)*ss(-.02,.3,s.ztl-np.abs(z-s.ztm)),z],1)
    def G(s,u,h):      # u 0..8 round the house (0 middle of the back glass, 3-5 the side, 8 middle of the windshield), h 0..1 up
        u=np.asarray(u,float); h=np.asarray(h,float); sg=np.where(u<0,-1,1)*np.where(u>8,-1,1); w=np.where(u<0,-u,np.where(u>8,16-u,u)); f=lambda C,i: np.interp(w,s.gu,C[:,i]); bx,bz,tx,tz=f(s.gB,0),f(s.gB,1),f(s.gT,0),f(s.gT,1); by=s.lid(bx,bz)[:,1]-.012; ty=s.roofe(tz); dx=np.gradient(s.gB[:,0],s.gu); dz=np.gradient(s.gB[:,1],s.gu); l=np.hypot(dx,dz)+1e-9; nx=np.interp(w,s.gu,dz/l); nz_=np.interp(w,s.gu,-dx/l); b=.030*4*h*(1-h)-.02*ss(.93,1.,h)*0
        return np.stack([(bx+(tx-bx)*h+nx*b)*sg,by+(ty-by)*h,bz+(tz-bz)*h+nz_*b],1)
    def uz(s,z): n=16; return float(np.interp(z,s.gB[3*n:5*n+1,1],s.gu[3*n:5*n+1]))
    # ---- helpers
    def paint(s,z=0,k=1.,ao=.22): y0,y1=s.gc,s.gc+.55; s.m.tint(z,k); s.m.C=lambda P,N: np.repeat((k/2*(.80+.20*ss(y0,y1,P[:,1])))[:,None],3,1); s.m.ao=ao; return s
    def rows(s,q):
        Y=float(s.top(s.zs(q))); h=Y-s.gc
        if LITE[0]: return [s.gc+h*f for f in((.10,.30,.55) if q>s.S-1.2 or q<1. else (.25,)) if h*(1-f)>s.edge*1.3]+[s.gc+h*s.crease]+[Y-s.edge,Y-s.edge*.2]
        end=q>s.S-1.2 or q<1.0; return [s.gc+h*f for f in((.06,.13,.20,.29,.38,.48,.58) if end else (.13,.26,.46)) if h*(1-f)>s.edge*1.3]+[s.gc+h*f for f in(s.crease,s.crease+.06) if h*(1-f)>s.edge*1.25]+[Y-s.edge*d for d in(1.,.66,.33,.10)]
    def body(s,poly,**k):      # upright edges get their points at the same heights as the columns inside, so that the light runs over a joint without a kink
        o=[]; n=len(poly)
        for i in range(n):
            a,b=poly[i],poly[(i+1)%n]; o.append(tuple(a))
            if abs(a[0]-b[0])<.03 and abs(a[1]-b[1])>.05: r=sorted(y for y in s.rows((a[0]+b[0])/2) if min(a[1],b[1])+.012<y<max(a[1],b[1])-.004); r=r if b[1]>a[1] else r[::-1]; o+=[(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y) for y in r]
        panel(s.m,o,s.ring,**{**dict(gu=99,gv=99,step=.30,sign=-1),**k})
    def on(s,poly,lift=.004,**k): panel(s.m,poly,s.ring,**{**dict(gu=.12,gv=.09,step=.09,rim=.010,lift=lift+.005,sign=-1),**k})      # something set on the body
    def topp(s,poly,holes=(),**k): panel(s.m,poly,s.lid,holes,**{**dict(gu=.22,gv=.26,step=.14,sign=-1,both=False),**k})
    def gl(s,poly,holes=(),**k): panel(s.m,poly,s.G,holes,**{**dict(gu=.7,gv=.5,step=.5,rim=.012,sign=-1),**k})
    def skin(s,poly,lift=.003): s.body(poly,extra=s.extra,rim=0,lift=lift)      # a colour laid on the body, bent exactly like it
    def groove(s,pts,fn=None,w=.007,lift=.0016,both=True,sign=-1,col=0x17181b):      # a shut line, drawn
        if LITE[0]: return
        p=dense(pts,.14,closed=False); q=LineString(p).buffer(w/2,cap_style=2,join_style=2); keep=(s.m.C,s.m.zone); s.m.col(col); panel(s.m,list(q.exterior.coords)[:-1],fn or s.ring,gu=99,gv=99,rim=0,lift=lift,both=both,sign=sign); s.m.C,s.m.zone=keep
    def arch(s,z,r=None): r=r or s.wr+s.archr; c=s.sz(z); return [(c+r*1.02,-.2)]+[(c+r*math.cos(a),s.wr+r*math.sin(a)) for a in np.linspace(-.12,math.pi+.12,17)]+[(c-r*1.02,-.2)]
    def edgepts(s,a,b,n=11): lo,hi=min(a,b),max(a,b); g=[q for q in s.sg if lo+.03<q<hi-.03]; q=[lo]+g+[hi]; q=q if a<b else q[::-1]; return [(v,float(s.top(s.zs(v)))) for v in q]
    # ---- the whole of it
    def make(s):
        m=s.m; S=s.S; y0=s.gc; fa,ra=s.sz(s.fa),s.sz(s.ra); AF,AR=Polygon(s.arch(s.fa)).buffer(0),Polygon(s.arch(s.ra)).buffer(0); zA=s.gB[5*16,1]; zC=s.gB[3*16,1]; n=s.doors//2; zB=s.Z(s.bpil) if n==2 else (zC+.12 if s.cpil is None else s.Z(s.cpil)); s1=s.sz(zA+.02); sB=s.sz(zB); s2=s.sz(max(zC-.02,s.ra-.12)) if n==2 else sB; rk=y0+.085; g=0. if LITE[0] else .0035
        def clean(p,*cuts):
            q=Polygon(p).buffer(0)
            for c in cuts: q=q.difference(c)
            if q.geom_type!='Polygon': q=max(q.geoms,key=lambda a:a.area)
            return list(q.exterior.coords)[:-1]
        hi=lambda a,b: s.edgepts(a,b)
        extra=s.extra=[(q,y) for q in s.sg for y in s.rows(q)]+([(0,0)]*0); g=0 if LITE[0] else g
        tl=s.trunk and s.trunkline()
        # rear quarter with the tail, front fender with the nose
        Q=clean([(0,y0+s.lipf)]+[(s2,y0)]+hi(s2,0),AR); s.paint(); 
        if tl: Q=clean(Q,Polygon(tl[1]).buffer(g,join_style=2))
        s.body(Q,extra=extra,gap=g*.5 if 0 else 0); F=clean([(s1,y0),(S,y0+s.lipf)]+hi(S,s1),AF); s.body(F,extra=extra)
        s.body(clean([(s2,y0),(s1,y0),(s1,rk),(s2,rk)],AF,AR),extra=extra,gap=0)      # the sill
        # top: hood, trunk lid, and the shoulders round the glasshouse
        R=s.rimline(70); full=[(x,z) for x,_,z in R]+[(-x,z) for x,_,z in R[::-1][1:-1]]; base=[(x,z) for x,z in s.gB[::4]]+[(-x,z) for x,z in s.gB[::-1][4:-4:4]]; holes=[inset(base,.02)]; hood=s.hoodline() if s.hood else None
        if hood: holes.append(inset(hood,-g))
        if tl: holes.append(inset(tl[0],-g))
        s.paint(); body_top=Polygon(full,holes=[]).buffer(0)
        for h in holes: body_top=body_top.difference(Polygon(h).buffer(0))
        for q in ([body_top] if body_top.geom_type=='Polygon' else body_top.geoms):
            if q.area>.004: s.topp(list(q.exterior.coords)[:-1],[list(r.coords)[:-1] for r in q.interiors],rim=.02)
        if hood: z0=min(p[1] for p in hood); m.part('hood',(0,float(s.top(z0)),z0)); s.paint(); s.topp(hood,rim=.02); s.hoodmore(); m.body()
        if tl: z0=max(p[1] for p in tl[0]); m.part('trunk',(0,float(s.top(z0)),z0)); s.paint(); s.topp(tl[0],rim=.02); s.body(tl[1],extra=extra); s.trunkmore(); m.body()
        # doors
        for i in range(n):
            a,b=((sB+g,s1-g) if i==0 else (s2+g,sB-g)); za,zb=float(s.zs(a)),float(s.zs(b)); nm='door_f' if i==0 else 'door_r'; ua,ub=(s.uz(zB)+.03,5.) if i==0 else (s.uz(s.zq)+.03 if s.zq else 3.,s.uz(zB)-.03); poly=clean([(a,rk+g),(b,rk+g)]+hi(b,a),AF.buffer(.02),AR.buffer(.02)); lo=.035; fr=.075
            for sd,ltr in((1,'l'),(-1,'r')):
                xh=float(np.interp(zb,s.pz[60:-60],s.px[60:-60]))-.04; m.part(nm+ltr,(sd*xh,.6,zb)); s.paint(s.doorz); s.body(poly,extra=extra,both=False,side=sd,rim=.05)
                frame=[(ua,-.02),(ub,-.02),(ub,.965),(ua,.965)]; win=[(ua+fr,lo+.035),(ub-fr,lo+.035),(ub-fr,.905),(ua+fr,.905)]; win=list(Polygon(win).buffer(-.04).buffer(.04,quad_segs=2).exterior.coords)[:-1]
                if s.roofcol is None: s.paint()
                else: m.col(s.roofcol)
                s.gl(frame,[win],both=False,side=sd,rim=.03); m.col(TRIM); s.gl(inset(win,-.012),[inset(win,.022)],both=False,side=sd,lift=.003,rim=0,gu=99); m.col((.30,.40,.46),GLASS); s.gl(inset(win,.01),both=False,side=sd,lift=-.010,rim=0)
                s.doorin(poly,sd,i); s.handle(a,b,sd)
                if i==0 and s.mir: s.mirror(sd,zb)
                m.body()
        # what is left of the glasshouse: pillars, windshield, back glass
        pa=6.12; pc=1.86; rf=(lambda: s.paint()) if s.roofcol is None else (lambda: m.col(s.roofcol)); rf(); pass
        def shell_(poly,win): 
            q=Polygon(poly).difference(Polygon(win)); 
            for p in ([q] if q.geom_type=='Polygon' else q.geoms): s.gl(list(p.exterior.coords)[:-1],rim=.03)
            m.col(TRIM); r=Polygon(win).buffer(.012,join_style=2).difference(Polygon(win).buffer(-.03,join_style=2)); r=r.intersection(Polygon([(0,-1),(8,-1),(8,2),(0,2)]))
            for p in ([r] if r.geom_type=='Polygon' else r.geoms): s.gl(list(p.exterior.coords)[:-1],lift=.003,rim=0,gu=99)
            m.col((.34,.45,.50),GLASS); s.gl(list(Polygon(win).intersection(Polygon([(0,-1),(8,-1),(8,2),(0,2)])).exterior.coords)[:-1],lift=-.008,rim=0,gu=.5); rf()
        shell_([(5.03,-.02),(8,-.02),(8,.985),(5.03,.985)],[(pa,.05),(8.6,.05),(8.6,.93),(pa,.93)]); shell_([(0,-.02),(2.97,-.02),(2.97,.985),(0,.985)],[(-.6,.06),(pc,.06),(pc,.92),(-.6,.92)]); s.side_glass(n,zB,rf)
        # roof
        m.col(0x1a1b1e)
        for u,q in ((5.015,.05),(2.985,.05))+(((s.uz(zB),.10),) if n==2 or s.uz(zB)-3>.35 else ())+(((s.uz(s.zq),.09),) if s.zq else ()): s.gl([(u-q,-.02),(u+q,-.02),(u+q,.975),(u-q,.975)],lift=-.022,rim=0,gu=99,gv=.4,step=.5)
        rf(); T=[(x,z) for x,z in s.gT[::4]]+[(-x,z) for x,z in s.gT[::-1][4:-4:4]]; panel(m,T,s.roof,gu=.2,gv=.24,sign=-1,both=False,rim=.03,step=.15); m.col(0xb8b4aa if s.seat!=0x2a2a2c else 0x55555a); P2,Fc,_=cut(inset(T,.03),(),.4,.4); P=s.roof(P2[:,0],P2[:,1])-(0,.035,0); raw(m,P,np.tile((0,-1.,0),(len(P),1)),Fc)
        m.meta.update(axles=[round(s.fa,3),round(s.ra,3)],wr=s.wr,track=round(s.W/2-s.tw/2-.028,3)); s.roofmore(); s.nose_(); s.tail_(); s.under(); s.inside(); s.wheels(); s.more(); return s
    # ---- parts a kind of car can have its own of
    def hoodline(s):
        z0,z1=s.gB[-1,1],s.zf; R=s.rimline(120); f=R[R[:,2]>z0-.35]; w=.115; P=[]; zfr=s.zf-s.rf*.40
        side=[(x-w,z) for x,_,z in f if z<zfr and x-w>0]; ws=s.gB[s.gB[:,1]>z0-s.sf[0]*.62]; back=[(x,z+.05) for x,z in ws[::3]]; xe=side[-1][0]; ed=[(xe*math.cos(a),side[-1][1]+(zfr+.10-side[-1][1])*math.sin(a)**.8) for a in np.linspace(.15,math.pi/2,7)]
        a=[p for p in side if p[1]>back[0][1]+.03]; H=[(a[0][0],back[0][1]+.02)]+a+ed; return H+[(-x,z) for x,z in H[::-1][1:]]+[(-x,z) for x,z in back]+[(x,z) for x,z in back[::-1][1:]]
    def trunkline(s):
        z1=s.gB[0,1]; w=.13; R=s.rimline(160); r=R[R[:,2]<z1+s.sr[0]*.4]; side=[(x-w,z) for x,_,z in r if z>s.zr+s.rr*.30 and x>w+.1]; xe=side[0][0]; back=[(x,z-.05) for x,z in s.gB[s.gB[:,1]<z1+s.sr[0]*.5][::3]]; ze=float(s.ring(np.array([0.]),np.array([s.top(s.zr)-.002]))[0,2])+.004; q=np.linspace(0,1,8); s0=float(np.interp(xe,s.px[:200],s.sq[:200])); yb=s.top(s.zr)-.30
        rearx=[(xe*(1-t),0) for t in q]; H=side+[(xe,min(back[-1][1],side[-1][1]+.02))]; ed=[]
        for t in np.linspace(0,1,9): sq=s0*(1-t); P=s.ring(np.array([sq]),np.array([float(s.top(s.zs(sq)))-1e-4]))[0]; ed.append((P[0],P[2]))
        top=[(0,back[0][1])]+back[1:]; top=[p for p in top if p[0]<xe-.02]; right=[(xe,top[-1][1]+.01)]+[p for p in side[::-1] if p[1]<top[-1][1]]; left=ed; H=top+right+left[0:]; full=H+[(-x,z) for x,z in H[::-1] if x>.001]; face=[(0,yb),(s0-.02,yb),(s0,yb+.03)]+s.edgepts(s0,0,9); return full,face
    def hoodmore(s): pass
    def trunkmore(s): pass
    def roofmore(s): pass
    def more(s): pass
    def side_glass(s,n,zB,rf):      # two-door cars have a fixed pane behind the door
        if s.zq or (n==1 and s.uz(zB)-3>.35):
            m=s.m; ub=s.uz(s.zq or zB)-.03; win=[(3.10,.07),(ub-.075,.07),(ub-.075,.905),(3.10,.905)]; q=Polygon([(2.97,-.02),(ub,-.02),(ub,.985),(2.97,.985)]); rf(); s.gl(list(q.exterior.coords)[:-1],[win],rim=.03); m.col(TRIM); s.gl(inset(win,-.012),[inset(win,.02)],lift=.003,rim=0,gu=99); m.col((.30,.40,.46),GLASS); s.gl(inset(win,.01),lift=-.01,rim=0)
    def handle(s,a,b,sd): 
        if LITE[0]: return
        m=s.m; y=s.gc+(s.top(s.zs(a))-s.gc)*.80; q=a+.16; P=s.ring(np.array([q]),np.array([y]))[0]; m.col(DARK); panel(m,rpoly(q,y,.20,.05,.022),s.ring,gu=99,gv=99,rim=0,lift=.0015,both=False,side=sd,sign=-1); s.paint(k=1.06); m.push((sd*(P[0]+.018),y+.004,P[2])); m.box((.018,.026,.185),(0,0,0),bevel=.008); m.pop()
    def doorin(s,poly,sd,i):
        if LITE[0]: return
        m=s.m; q=inset(poly,.05); m.col(s.dash); inn=lambda S_,y: s.ring(S_,y)-np.stack([np.interp(S_,s.sq,s.nx)*.085,np.zeros(len(S_)),np.interp(S_,s.sq,s.nz)*.085],1); panel(m,q,inn,gu=.5,gv=.5,rim=0,both=False,side=sd,sign=1); c=Polygon(poly).centroid; P=s.ring(np.array([c.x]),np.array([c.y]))[0]; m.col(s.seat); m.push((sd*(P[0]-.125),c.y+.10,P[2])); m.box((.07,.05,.52),bevel=.018); m.col(s.dash); m.box((.05,.22,.62),(0,-.20,0),bevel=.02); m.pop()
    def mirror(s,sd,zb):
        m=s.m; P=s.G(np.array([4.90]),np.array([.10]))[0]; m.push((sd*(P[0]+.10),P[1]+.055,P[2]-.02),(0,-sd*.12,0)); s.paint(); m.loft([[(x*k,y*k2,z) for x,y in rrect(.20,.135,.045,2)] for z,k,k2 in((-.045,.98,.98),(.02,.98,.96),(.065,.66,.62))]); m.col((.42,.52,.58)); m.quad((.085,-.055,-.047),(-.085,-.055,-.047),(-.085,.055,-.047),(.085,.055,-.047)); m.col(DARK); m.box((.10,.03,.05),(-sd*.12,-.045,0),bevel=.01); m.pop()
    def nose_(s):
        m=s.m; S=s.S; h=float(s.top(s.zf)); y0=s.gc
        # lamps wrap the corner; between them a dark grille
        def P(l): return [(S-a,b) for a,b in l]
        lam=P([(.36,h-.155),(.36,h-.085),(.62,h-.045),(.90,h-.02),(1.02,h-.005),(.93,h-.09),(.72,h-.145)]); m.col(DARK); s.on(inset(lam,-.012),lift=.002); m.part('head'); m.col(0xe9eef0); s.on(lam,lift=.005,gu=.12); m.body(); m.col(0x8fa3ad); 
        for a,b,r in((.50,h-.112,.032),(.66,h-.100,.034)): s.on([(S-a+r*math.cos(t),b+r*math.sin(t)) for t in np.linspace(0,TAU,13)[:-1]],lift=.008,gu=99,rim=.003)
        m.part('turn'); m.col(0xe08a2a); s.on(P([(.93,h-.085),(1.02,h-.012),(1.06,h-.02),(.98,h-.092)]),lift=.007,rim=.003); m.body()
        gr=P([(0,h-.175),(0,h-.06),(.28,h-.065),(.31,h-.105),(.27,h-.175)]); m.col(0x24262a); s.on(gr,lift=.003,rim=0); m.col(chrome,CH)
        for y in(.082,.112,.142): s.on(P([(0,h-y-.006),(0,h-y+.006),(.275,h-y+.006),(.275,h-y-.006)]),lift=.010,gu=99,rim=.008)
        lo=P([(0,y0+.055),(0,y0+.175),(.42,y0+.175),(.52,y0+.115),(.46,y0+.055)]); m.col(0x222428); s.on(lo,lift=.002,rim=0); m.col(0x44464c)
        for y in(.09,.135): s.on(P([(0,y0+y-.005),(0,y0+y+.005),(.44,y0+y+.005),(.44,y0+y-.005)]),lift=.008,gu=99,rim=.006)
        m.col(0x2a2c30); s.on(P([(.60,y0+.07),(.60,y0+.16),(.80,y0+.19),(.84,y0+.09)]),lift=.002,rim=0); m.part('fog'); m.col(0xe6e4d4); s.on([(S-.71+.036*math.cos(t),y0+.125+.036*math.sin(t)) for t in np.linspace(0,TAU,11)[:-1]],lift=.006,gu=99,rim=.004); m.body()
        if s.plate: s.plate_(s.zf+s.nose*.7+.004,y0+.255,1)
    def plate_(s,z,y,f): m=s.m; m.push((0,y,z),(0,0 if f>0 else math.pi,0)); m.col(0xf2f1ea); m.box((.31,.155,.010),bevel=.006); m.col(0x2a4a86); m.box((.28,.018,.003),(0,.052,.006)); m.col(0x26304a); [m.box((.028,.058,.003),(-.105+i*.035+(i>2)*.02,-.008,.006)) for i in range(7) if i!=3]; m.pop()
    def tail_(s):
        m=s.m; h=float(s.top(s.zr)); y0=s.gc; T=[(.34,h-.20),(.34,h-.085),(.60,h-.075),(.86,h-.075),(.98,h-.06),(.92,h-.165),(.74,h-.20)]; m.col(DARK); s.on(inset(T,-.010),lift=.002); m.part('tail'); m.col(0xb5241c); s.on(T,lift=.005,gu=.12); m.body(); m.part('rev'); m.col(0xeceae2); s.on([(.36,h-.175),(.36,h-.135),(.58,h-.135),(.58,h-.175)],lift=.008,gu=99,rim=.003); m.body(); m.col(0x8a1a14); s.on([(.62,h-.125),(.62,h-.118),(.90,h-.112),(.90,h-.119)],lift=.0075,gu=99,rim=.002)
        m.col(DARK); s.on([(0,y0+.04),(0,y0+.12),(.62,y0+.12),(.70,y0+.04)],lift=.002,rim=0); s.groove([(0,h-.42),(.75,h-.42),(.98,h-.39)]); m.col(0x9aa0a4); m.push((.52,y0+.02,s.zr+.05)); m.cyl(.034,.12,(0,0,.0),r=(math.pi/2,0,0),n=12); m.col(0x15151a); m.pop()
        if s.plate: s.plate_(float(s.ring(np.array([0.]),np.array([h-.36]))[0,2])-.006,h-.36,-1)
    def under(s):
        m=s.m; y0=s.gc; m.col(0x17181b,ao=.3); q=[(x*.93,z*.985) for x,z in zip(s.px[::8],s.pz[::8])]; q+=[(-x,z) for x,z in q[::-1]]; q=[p for i,p in enumerate(q) if i==0 or np.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1])>.01]; P2,F,_=cut(q,(),99,99); P=np.stack([P2[:,0],np.full(len(P2),y0+.03),P2[:,1]],1); raw(m,P,np.tile((0,-1.,0),(len(P),1)),F)
        for z in(s.fa,s.ra):      # wheel wells
            r=s.wr+s.archr+.006; x1=s.W/2-.055; x0=x1-s.tw-.10; A=np.linspace(-.32,math.pi+.32,12)
            for sd in(1,-1):
                ring=[(0,s.wr+r*math.sin(a),z+r*math.cos(a)) for a in A]; V=[(sd*x1,y,q_) for _,y,q_ in ring]+[(sd*x0,y,q_) for _,y,q_ in ring]; k=len(ring); F_=[(i,i+1,i+1+k,i+k) for i in range(k-1)]+[tuple(range(k,2*k))]; P=np.array(V); T=[]
                for f in F_:
                    for j in range(1,len(f)-1): T.append((f[0],f[j],f[j+1]) if sd<0 else (f[0],f[j+1],f[j]))
                c=np.array([0,s.wr,z]); N=c-P; N[:,0]=sd*.4; raw(m,P,N,T)
    def seat_(s,x,z,w=.50,h=.62,rec=.22,head=True,y=None):
        m=s.m; y=s.gc+.10 if y is None else y; m.col(s.seat); m.push((x,y,z)); m.box((w,.17,.50),(0,.16,0),bevel=.05); m.push((0,.20,-.24),(-rec,0,0)); m.box((w,h,.13),(0,h/2,0),bevel=.05,taper=(.86,.8)); 
        if head: m.box((w*.50,.17,.10),(0,h+.13,.02),bevel=.04); m.col(0x55565a); m.box((w*.3,.06,.02),(0,h+.02,.02))
        m.pop(); m.pop()
    def inside(s):
        if LITE[0]: zA=s.gB[5*16,1]; zC=s.gB[3*16,1]; m=s.m; m.col(0x26272b); m.box((2*s.bw-.10,.05,zA-zC+.3),(0,float(s.top(zA))-.07,(zA+zC)/2)); m.col(s.seat); [m.box((.46,.40,.14),(sd*s.W*.205,float(s.top(zA))+.10,zA-1.1)) for sd in(1,-1)]; return
        m=s.m; y0=s.gc; zA=s.gB[5*16,1]; zC=s.gB[3*16,1]; w=s.bw-.06; fl=y0+.075; zf=zA+.42; zr=zC-.05; m.col(0x34343a); m.box((2*w,.03,zf-zr),(0,fl,(zf+zr)/2)); hz=zA+.02; yb=float(s.top(zA)); m.col(s.dash)
        zc=s.gB[-1,1]; prof=[(-.30,yb-.02),(-.34,yb-.10),(-.30,yb-.22),(-.14,yb-.36),(.12,yb-.42),(.30,yb-.10),(.24,yb+.0)]; m.loft([[(x,y,zA+z+.16-.10*(abs(x)/w)**2) for z,y in prof[::-1]] for x in np.linspace(-w,w,7)]); m.col(0x15161a); m.push((s.W*.205,yb-.055,zA-.145)); m.box((.30,.10,.03),bevel=.015); m.col(0xd8d4c4); [m.cyl(.034,.004,(q,-.0,-.016),r=(-math.pi/2,0,0),n=12) for q in(-.07,.07)]; m.pop(); m.col(0x2a3038); m.box((.24,.14,.03),(0,yb-.09,zA-.16),bevel=.01); m.col(0x6a8894); m.box((.20,.10,.004),(0,yb-.085,zA-.178)); m.col(s.dash); m.box((.20,.28,.80),(0,fl+.15,zA-.62),bevel=.03); m.col(0x8a8c90); m.box((.03,.12,.03),(0,fl+.34,zA-.42),bevel=.008)
        m.part('steer',(s.W*.205,yb-.10,zA-.30)); m.push((s.W*.205,yb-.10,zA-.30),(.48,0,0)); m.col(DARK); m.tube([(.185*math.cos(a),.185*math.sin(a),0) for a in np.linspace(0,TAU,15)],.015,n=4,caps=False); m.box((.34,.04,.025),(0,-.01,.01),bevel=.01); m.box((.04,.16,.025),(0,-.09,.01),bevel=.01); m.box((.13,.10,.045),(0,-.01,.005),bevel=.02); m.pop(); m.body(); s.seats(zA,zC,w)
    def seats(s,zA,zC,w):
        z=zA-(.86 if s.doors==4 else .74); hr=lambda q: float(s.roofe(np.array([min(max(q,s.ztm-s.ztl),s.ztm+s.ztl)]))[0])
        m=s.m; m.meta['sit']=[round(s.W*.205,3),round(s.gc+.36,3),round(z,3)]
        for x in(1,-1): s.seat_(x*s.W*.205,z,h=min(.62,hr(z-.36)-s.gc-.10-.20-.27))
        zb=max(zA-1.60,zC+.18)
        if (s.doors==4 or zA-zC>1.7) and zb<z-.5: s.bench(zb,w,h=min(.50,hr(zb-.30)-s.gc-.42,float(s.top(zC))-s.gc-.10))
    def bench(s,z,w,h=.50): m=s.m; m.col(s.seat); y=s.gc+.10; m.box((2*w*.96,.18,.50),(0,y+.17,z),bevel=.05); m.push((0,y+.24,z-.22),(-.24,0,0)); m.box((2*w*.94,h,.13),(0,h/2,0),bevel=.05,taper=(.92,.8)); m.pop()
    # ---- wheels, standing for themselves (they turn about x)
    def wheels(s,rows=None):
        m=s.m; tr=s.W/2-s.tw/2-.028
        for nm,x,z in(('fl',tr,s.fa),('fr',-tr,s.fa),('rl',tr-s.rtin,s.ra),('rr',-tr+s.rtin,s.ra)): m.part('wheel_'+nm,(x,s.wr,z)); m.push((x,s.wr,z),(0,0 if x>0 else math.pi,0)); wheel(m,s.wr,s.tw,s.rim); m.pop(); m.body()
def wheel(m,r,w,style='five',col=None):      # its face to +x
    q=w/2; rr=r*.66; m.push(r=(0,0,-math.pi/2)); m.col(RUB,ao=.7); m.smooth=40; n=18
    m.lathe([(rr,-q*.80),(r*.93,-q*.98),(r,-q*.62),(r,q*.62),(r*.955,q*.90),(r*.86,q*.98),(rr-.002,q*.80)] if not LITE[0] else [(r,-q*.9),(r,q*.7),(r*.9,q*.98),(rr-.002,q*.9)],n,caps=False); m.col(silver if col is None else col); m.lathe([(rr+.004,q*.86),(rr-.022,q*.84),(rr-.04,-q*.2)],n,caps=False); m.col(0x1c1d20); m.lathe([(rr-.03,-q*.16),(.02,-q*.10)],n,caps=False); m.col(0x5a5c60); m.lathe([(rr*.60,-q*.06),(.02,-q*.02)],12,caps=False); m.pop()
    if LITE[0]:      # a painted disc will do
        m.push(r=(0,0,-math.pi/2)); m.col(0x2a2b2f); m.lathe([(rr,q*.55),(.001,q*.45)],n,caps=False); m.pop(); k={'five':5,'six':6,'ten':8,'split':5}.get(style,0); m.col(silver if col is None else col)
        if k:
            for i in range(k): a=TAU*i/k; c_,s_=math.cos(a),math.sin(a); R1=rr-.01; ww=.045; m.quad((q*.6,-ww*c_,ww*s_),(q*.6,ww*c_,-ww*s_),(q*.7,R1*s_+ww*.8*c_,R1*c_-ww*.8*s_),(q*.7,R1*s_-ww*.8*c_,R1*c_+ww*.8*s_),col=None) if 0 else m.mesh([(q*.6,-ww*c_,ww*s_),(q*.6,ww*c_,-ww*s_),(q*.7,R1*s_+ww*.8*c_,R1*c_-ww*.8*s_),(q*.7,R1*s_-ww*.8*c_,R1*c_+ww*.8*s_)],[(0,1,2,3)],uv=[((0,0),)*4])
        else: m.push(r=(0,0,-math.pi/2)); m.lathe([(rr-.012,q*(.60 if style!='dual' else -.1)),(rr*.5,q*(.72 if style!='dual' else -.3)),(.001,q*(.70 if style!='dual' else -.3))],n,caps=False); m.pop()
        m.smooth=34; return
    def spoke(a,w0,w1,d0,d1,t=.03): 
        c,s_=math.cos(a),math.sin(a); R0,R1=r*.10,rr-.022; V=[]
        for R,ww,d in((R0,w0,d0),(R1,w1,d1)):
            for sg in(-1,1):
                for k in(0,1): V.append((d-k*t,R*s_+sg*ww/2*c,R*c-sg*ww/2*s_))
        m.mesh(V,[(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6),(0,1,3,2),(4,6,7,5)])
    m.smooth=30; m.col(silver if col is None else col)
    if style in('five','six','ten','split'):
        k={'five':5,'six':6,'ten':10,'split':5}[style]
        for i in range(k):
            a=TAU*i/k
            if style=='split': spoke(a-.16,.05,.030,q*.52,q*.62); spoke(a+.16,.05,.030,q*.52,q*.62)
            else: spoke(a,{5:.085,6:.075,10:.045}[k],{5:.062,6:.055,10:.026}[k],q*.55,q*.66)
        m.push(r=(0,0,-math.pi/2)); m.cyl(r*.17,.035,(0,q*.40,0),n=14,bevel=.006); m.col(0x44464a); m.cyl(r*.085,.012,(0,q*.40+.034,0),n=12); m.pop()
    elif style=='cap':      # a plastic cover on a steel wheel
        m.push(r=(0,0,-math.pi/2)); m.lathe([(rr-.012,q*.62),(rr*.80,q*.74),(rr*.40,q*.78),(.001,q*.74)],16,caps=False); m.pop(); m.col(0x3a3c40); 
        for i in range(8): a=TAU*i/8; m.push((0,math.sin(a)*rr*.62,math.cos(a)*rr*.62),(-a,0,0)); m.box((.012,.028,.060),(q*.775,0,0),bevel=.004); m.pop()
    elif style in('steel','dual'):      # painted steel, holes round it, big nuts
        d=q*.42 if style=='steel' else -q*.25; m.push(r=(0,0,-math.pi/2)); m.lathe([(rr-.026,q*.50),(rr*.86,d+.05),(rr*.66,d+.055),(rr*.40,d),(.001,d)],18,caps=False); m.cyl(r*.17,.06,(0,d,0),n=12,bevel=.01); m.pop(); m.col(0x25262a)
        for i in range(8): a=TAU*i/8; m.push((d+.055,math.sin(a)*rr*.76,math.cos(a)*rr*.76),(0,0,0)); m.push(r=(0,0,-math.pi/2)); m.cyl(.026,.004,(0,0,0),n=8); m.pop(); m.pop()
        m.col(0xb8babd)
        for i in range(5): a=TAU*i/5+.2; m.push((d,math.sin(a)*rr*.32,math.cos(a)*rr*.32)); m.push(r=(0,0,-math.pi/2)); m.cyl(.014,.018,(0,0,0),n=6); m.pop(); m.pop()
    elif style=='wire':      # a hundred spokes, or as good as
        m.col(chrome,CH); 
        for i in range(26): a=TAU*i/26; b=a+(.28 if i%2 else -.28); m.tube([(q*.62,math.sin(a)*r*.12,math.cos(a)*r*.12),(q*.10 if i%4<2 else q*.66,math.sin(b)*(rr-.03),math.cos(b)*(rr-.03))],.0055,n=3,caps=False)
        m.push(r=(0,0,-math.pi/2)); m.cyl(r*.13,.05,(0,q*.42,0),n=12,bevel=.01); m.col(0xc8a040); m.cyl(.03,.06,(0,q*.60,0),n=8,bevel=.012); m.pop(); [m.box((.012,.022,.16),(q*.42+.085,0,0),bevel=.004,r=(k_,0,0)) for k_ in(0,math.pi/2)]
        m.push(r=(0,0,-math.pi/2)); m.col(0xf2efe6); m.lathe([(r*.80,q*.945),(r*.90,q*.99),(r*.90,q*.992),(r*.80,q*.96)],24,caps=False); m.pop()
    m.smooth=34
CARS={}
def car(name,cls=Car,paint=0xb03a30,two=None,title='',**k): CARS[name]=(cls,paint,two,title,k)
# ---- the smooth ones
class Hatch(Car):      # no trunk: the back glass comes down to a lid that opens as one with it
    D=dict(Car.D,trunk=0,qpil=.225,zc=(.70,.035),zt=(.575,.115),sr=(.26,.15),rdrop=.10,rr=.36,nr=3.8)
    def tail_(s):
        m=s.m; h=float(s.top(s.zr)); y0=s.gc; T=[(.40,h-.22),(.40,h-.06),(.62,h-.03),(.98,h-.015),(.93,h-.12),(.76,h-.23)]; m.col(DARK); s.on(inset(T,-.010),lift=.002); m.part('tail'); m.col(0xb5241c); s.on(T,lift=.005,gu=.12); m.body(); m.part('rev'); m.col(0xeceae2); s.on([(.43,h-.20),(.43,h-.155),(.62,h-.155),(.64,h-.20)],lift=.008,gu=99,rim=.003); m.body()
        m.col(DARK); s.on([(0,y0+.04),(0,y0+.16),(.62,y0+.16),(.72,y0+.04)],lift=.002,rim=0); s.groove([(0,y0+.27),(.66,y0+.27),(.70,y0+.31),(.71,h-.235)]); m.col(0x9aa0a4); m.push((.46,y0+.02,s.zr+.05)); m.cyl(.03,.12,(0,0,0),r=(math.pi/2,0,0),n=12); m.pop()
        if s.plate: s.plate_(float(s.ring(np.array([0.]),np.array([h-.30]))[0,2])-.006,h-.30,-1)
        m.col(DARK); P=s.G(np.array([.02]),np.array([.12]))[0]; m.push((0,P[1],P[2]-.02),(.35,0,0)); m.box((.05,.05,.03),(0,0,0),bevel=.01); m.box((.52,.022,.018),(.18,.03,-.008),(.004),r=(0,0,.12)); m.pop()
class Suv(Hatch):      # taller, dark skirts round the wheels and along the sill, rails on the roof
    D=dict(Hatch.D,qpil=.235,L=4.72,W=1.92,H=1.74,wb=2.80,fo=.90,wr=.375,tw=.245,gc=.255,rf=.52,nf=3.4,rr=.32,nr=4.2,line=[(0,1.10),(.10,1.13),(.30,1.12),(.55,1.095),(.68,1.085),(.80,1.05),(.93,.985),(1,.90)],zc=(.715,.03),zt=(.585,.075),wt=.66,sf=(.33,.19),sr=(.22,.13),rdrop=.055,hc=.06,archr=.062,crease=.70,tuck=.04,rim='six',skirt=1,rails=1)
    def more(s):
        m=s.m
        if s.skirt:
            m.col(0x26272b,ao=.7); S1,S2=s.sz(s.fa),s.sz(s.ra)
            for z in(s.fa,s.ra):
                c=s.sz(z); r=s.wr+s.archr; A=np.linspace(.02,math.pi-.02,15); q=[(c+(r+.055)*math.cos(a),s.wr+(r+.055)*math.sin(a)) for a in A]+[(c+(r-.004)*math.cos(a),s.wr+(r-.004)*math.sin(a)) for a in A[::-1]]; s.on(q,lift=.007,gu=99,gv=99,step=.12,rim=.016)
            r=s.wr+s.archr; s.on([(S2+r+.03,s.gc+.005),(S1-r-.03,s.gc+.005),(S1-r-.03,s.gc+.10),(S2+r+.03,s.gc+.10)],lift=.006,gu=.3,gv=99)
        if s.rails:
            m.col(0x2b2c30 if s.rails==1 else silver)
            for sd in(1,-1):
                z0,z1=s.ztm-s.ztl*.80,s.ztm+s.ztl*.62; P=[(sd*(s.wt-.045),s.roofe(np.array([z]))[0]+.052*(1 if 0<i<5 else 0)+.004,z) for i,z in enumerate(np.linspace(z0,z1,6))]; m.tube(P,.014,n=6)
class Two(Car):      # two doors
    D=dict(Car.D,doors=2)
class Low(Car):      # the long ones of the sixties: a chrome bumper at each end, fins as good as gone, skirts over the back wheels
    D=dict(Car.D,L=5.32,W=1.98,H=1.36,wb=3.02,fo=.86,wr=.315,tw=.185,gc=.145,rf=.22,nf=5.2,rr=.24,nr=5.2,tapf=.03,tapr=.06,line=[(0,.80),(.08,.845),(.25,.855),(.52,.84),(.64,.835),(.80,.825),(.94,.80),(1,.765)],hc=.045,dc=.03,zc=(.605,.225),zt=(.525,.325),wt=.62,sf=(.24,.16),sr=(.36,.20),roofc=.045,rdrop=.05,tuck=.05,tumble=.035,crease=.60,cr=.020,scoop=.018,lean=.0,nose=.0,doors=2,bpil=.40,rim='wire',edge=.03,archr=.035,rtin=.075,seat=0xd8cdb8,dash=0x5a2a30,lipf=.0,skirts=1)
    def nose_(s):
        m=s.m; S=s.S; h=float(s.top(s.zf)); y0=s.gc; P=lambda l:[(S-a,b) for a,b in l]; m.col(0x1c1d20); s.on(P([(0,h-.27),(0,h-.055),(.86,h-.06),(.88,h-.25)]),lift=.002,rim=0,gu=.2); m.col(chrome,CH)
        for k in range(5): y=h-.085-.038*k; s.on(P([(0,y-.006),(0,y+.006),(.46,y+.006),(.46,y-.006)]),lift=.010,gu=99,rim=.010)
        for x in np.linspace(.02,.44,8): s.on(P([(x-.004,h-.255),(x-.004,h-.07),(x+.004,h-.07),(x+.004,h-.255)]),lift=.012,gu=99,rim=.010)
        s.on(P([(0,h-.062),(0,h-.040),(.90,h-.046),(.90,h-.066)]),lift=.012,gu=.2,gv=99,rim=.012); 
        for a in(.575,.765):
            c=lambda r:[(S-a+r*math.cos(t),h-.155+r*math.sin(t)) for t in np.linspace(0,TAU,17)[:-1]]; m.col(chrome,CH); s.on(c(.088),lift=.014,gu=99,rim=.014); m.part('head'); m.col(0xeef1ee); s.on(c(.070),lift=.017,gu=99,rim=.004); m.body()
        s.bumper(s.zf,1); m.part('turn'); m.col(0xe08a2a); [m.box((.16,.045,.02),(sd*.62,y0+.20,s.zf+.10),bevel=.01) for sd in(1,-1)]; m.body()
        if s.plate: s.plate_(s.zf+.115,y0+.21,1)
    def bumper(s,z,f):
        m=s.m; y=s.gc+.20; w=s.W/2; m.col(chrome,CH); prof=[(-.02,-.075),(.055,-.070),(.085,-.03),(.090,.02),(.062,.062),(-.02,.068)]; path=[(sd*x,y,z+f*q) for sd,x,q in [(1,w+.022,-.42),(1,w+.022,-.16),(1,w-.03,-.01),(1,w-.22,.030),(1,.30,.040),(-1,.30,.040),(-1,w-.22,.030),(-1,w-.03,-.01),(-1,w+.022,-.16),(-1,w+.022,-.42)]]; path=path if f>0 else path[::-1]; m.sweep([(x,y_) for x,y_ in prof][::-1],path if 1 else path[::-1]); 
        for sd in(1,-1): m.push((sd*.40,y,z+f*.105)); m.box((.07,.17,.06),bevel=.022); m.pop()
    def tail_(s):
        m=s.m; h=float(s.top(s.zr)); y0=s.gc; m.col(chrome,CH); s.on([(0,h-.235),(0,h-.075),(.93,h-.075),(.93,h-.235)],lift=.003,rim=0,gu=.25,gv=99); m.col(0xc9c4b6); s.on([(0,h-.215),(0,h-.095),(.40,h-.095),(.40,h-.215)],lift=.006,rim=0,gu=99,gv=99)
        for i,a in enumerate((.50,.655,.81)):
            c=lambda r:[(a+r*math.cos(t),h-.155+r*math.sin(t)) for t in np.linspace(0,TAU,15)[:-1]]; m.col(chrome,CH); s.on(c(.072),lift=.012,gu=99,rim=.012); m.part('tail' if i!=1 else 'rev'); m.col(0xb5201a if i!=1 else 0xece6dc); s.on(c(.055),lift=.018,gu=99,rim=.01); m.body()
        s.bumper(s.zr,-1); 
        if s.plate: s.plate_(s.zr-.112,y0+.21,-1)
        m.col(0xa8acb0); [ (m.push((sd*.55,y0+.03,s.zr+.02)),m.cyl(.03,.16,(0,0,0),r=(math.pi/2,0,0),n=10),m.pop()) for sd in(1,-1)]
    def more(s):
        m=s.m; m.col(chrome,CH); ya=lambda q,f: s.gc+(float(s.top(s.zs(q)))-s.gc)*f; a,b=s.sz(s.zr+.35),s.sz(s.zf-.30)
        for f,w in((.655,.011),(.52,.006)): g=np.linspace(a,b,24); s.on([(q,ya(q,f)-w) for q in g]+[(q,ya(q,f)+w) for q in g[::-1]],lift=.004,gu=99,gv=99,rim=.008,step=.3)
        m.tint(1,1.); g=np.linspace(a,b,24); q=Polygon([(q,ya(q,.532)) for q in g]+[(q,ya(q,.642)) for q in g[::-1]])
        for z in(s.fa,s.ra): q=q.difference(Polygon(s.arch(z)).buffer(.004)) if z==s.fa or not s.skirts else q
        [s.skin(list(p.exterior.coords)[:-1],.0035) for p in ([q] if q.geom_type=='Polygon' else q.geoms)]      # the second colour between the two lines
        if s.skirts:
            s.paint(); c=s.sz(s.ra); r=s.wr+s.archr-.004; A=np.linspace(.0,math.pi,13); s.on([(c+r*math.cos(t),s.wr+r*math.sin(t)) for t in A]+[(c-r,s.gc+.0),(c+r,s.gc+.0)],lift=-.008,gu=.16,gv=.14,rim=.0); s.groove([(c+r*math.cos(t),s.wr+r*math.sin(t)) for t in A],col=0x202126,lift=.0)
        m.col(0x2a2c30); m.tube([(s.W/2-.30,float(s.top(s.fa))+.03,s.fa-.25),(s.W/2-.28,1.45,s.fa-.42)],.0035,n=4)
class Muscle(Two):
    D=dict(Two.D,L=4.82,W=1.94,H=1.36,wb=2.76,fo=.94,wr=.355,tw=.28,gc=.16,rf=.42,nf=3.8,rr=.36,nr=4.,line=[(0,.96),(.10,1.0),(.24,.985),(.38,.955),(.56,.925),(.66,.915),(.80,.89),(.93,.84),(1,.77)],hc=.06,zc=(.585,.155),zt=(.475,.275),wt=.57,sf=(.30,.20),sr=(.46,.20),crease=.66,cr=.022,scoop=.03,tuck=.055,bpil=.355,lean=-.015,nose=.03,rim='split',archr=.045,seat=0x2a2a2c)
    def nose_(s):
        m=s.m; S=s.S; h=float(s.top(s.zf)); y0=s.gc; P=lambda l:[(S-a,b) for a,b in l]; m.col(0x1d1e22); s.on(P([(0,h-.235),(0,h-.06),(.78,h-.075),(.86,h-.13),(.74,h-.225)]),lift=.002,rim=0,gu=.2); m.col(0x3a3c42)
        for k in range(4): y=h-.095-.035*k; s.on(P([(0,y-.004),(0,y+.004),(.42,y+.003),(.42,y-.005)]),lift=.008,gu=99,rim=.006)
        for a in(.56,.70):
            c=lambda r:[(S-a+r*math.cos(t),h-.145+r*math.sin(t)) for t in np.linspace(0,TAU,15)[:-1]]; m.col(0x55585e); s.on(c(.062),lift=.008,gu=99,rim=.008); m.part('head'); m.col(0xeef1f0); s.on(c(.048),lift=.011,gu=99,rim=.003); m.body()
        m.part('turn'); m.col(0xe08a2a); s.on(P([(.88,h-.17),(.88,h-.14),(1.04,h-.115),(1.04,h-.145)]),lift=.006,rim=.004,gu=99); m.body(); m.col(0x1d1e22); s.on(P([(0,y0+.05),(0,y0+.19),(.50,y0+.19),(.62,y0+.12),(.58,y0+.05)]),lift=.006,rim=0,gu=.08,gv=.03); m.col(0x26272b); g=np.linspace(0,1.0,8); q=[(x,0,float(s.ring(np.array([S-x]),np.array([y0+.02]))[0,2])+.035) for x in g*.80]; m.loft([[(x,y0+.005,z-.12),(x,y0+.005,z),(x,y0+.022,z),(x,y0+.022,z-.12)] for x,_,z in ([(-a,b,c) for a,b,c in q[::-1]]+q[1:])])
        if s.plate: s.plate_(s.zf+.028,y0+.27,1)
    def tail_(s):
        m=s.m; h=float(s.top(s.zr)); y0=s.gc; m.col(0x1d1e22); s.on([(0,h-.22),(0,h-.07),(.86,h-.075),(.90,h-.12),(.84,h-.22)],lift=.002,rim=0,gu=.2); m.part('tail'); m.col(0xb5201a)
        for a in(.42,.56,.70): s.on([(a-.052,h-.20),(a-.052,h-.09),(a+.050,h-.093),(a+.050,h-.20)],lift=.008,gu=99,rim=.008)
        m.body(); m.part('rev'); m.col(0xe8e4da); s.on([(.795,h-.20),(.795,h-.10),(.83,h-.10),(.83,h-.20)],lift=.008,gu=99,rim=.004); m.body(); m.col(0x1d1e22); s.on([(0,y0+.02),(0,y0+.15),(.74,y0+.15),(.82,y0+.02)],lift=.006,rim=0,gu=.08,gv=.03); m.col(0xb0b4b8)
        for sd in(1,-1):
            for q in(.50,.60): m.push((sd*q,y0+.09,s.zr+.02)); m.cyl(.04,.12,(0,0,0),r=(-math.pi/2,0,0),n=12); m.col(0x101114); m.cyl(.032,.004,(0,0,-.1205),r=(-math.pi/2,0,0),n=12); m.col(0xb0b4b8); m.pop()
        s.paint(); hh=[(x,z) for x,_,z in s.rimline(60)[:16]]; m.loft([[(x*sd_,s.top(s.zr)+.018,z+.17),(x*sd_,s.top(s.zr)+.060,z+.02),(x*sd_,s.top(s.zr)+.052,z-.012),(x*sd_,s.top(s.zr)-.002,z+.02)] for sd_,x,z in [(-1,.72,s.zr+.16),(-1,.55,s.zr+.08),(0,0,s.zr+.045),(1,.55,s.zr+.08),(1,.72,s.zr+.16)]])
        if s.plate: s.plate_(float(s.ring(np.array([0.]),np.array([y0+.26]))[0,2])-.006,y0+.28,-1)
    def more(s):      # two stripes over the hood, the roof and the trunk; a scoop
        m=s.m; m.tint(1,1.); 
        for sd in(1,-1):
            a,b=sorted((sd*.09,sd*.30)); 
            for z0,z1,f in((s.gB[-1,1]+.14,s.zf-.085,s.lid),(s.zr+.05,s.gB[0,1]-.075,s.lid),(s.gT[0,1]+.05,s.gT[-1,1]-.06,s.roof)): panel(m,[(a,z0),(b,z0),(b,z1),(a,z1)],f,gu=.2,gv=.16,step=.16,sign=-1,both=False,rim=0,lift=.0035)
        m.col(0x202126); z=s.gB[-1,1]+.52; y=float(s.lid(np.array([0.]),np.array([z]))[0,1]); s.paint(); m.loft([[(-.24,y-.02,z-.30),(.24,y-.02,z-.30),(.24,y-.018,z-.30),(-.24,y-.018,z-.30)],[(-.25,y-.02,z),(.25,y-.02,z),(.22,y+.045,z-.03),(-.22,y+.045,z-.03)],[(-.24,y-.03,z+.20),(.24,y-.03,z+.20),(.20,y+.028,z+.13),(-.20,y+.028,z+.13)]]); m.col(0x17181b); m.quad((-.19,y-.008,z+.182),(.19,y-.008,z+.182),(.175,y+.018,z+.150),(-.175,y+.018,z+.150))
class Ev(Car):      # no grille, one long lamp, the roof all glass
    D=dict(Car.D,L=4.82,W=1.90,H=1.43,wb=2.94,fo=.86,wr=.35,tw=.24,gc=.17,rf=.66,nf=2.7,rr=.50,nr=3.,line=[(0,1.0),(.10,1.02),(.30,.985),(.55,.93),(.66,.905),(.80,.84),(.93,.74),(1,.66)],zc=(.72,.10),zt=(.545,.25),sf=(.40,.24),sr=(.42,.20),rdrop=.09,crease=.62,cr=.010,rim='ten',roofcol=0x15171b,seat=0xe6e2da,dash=0xd8d4cb)
    def nose_(s):
        m=s.m; S=s.S; h=float(s.top(s.zf)); y0=s.gc; P=lambda l:[(S-a,b) for a,b in l]; m.part('head'); m.col(0xeef3f5); s.on(P([(.0,h-.052),(0,h-.036),(.60,h-.028),(.98,h-.004),(1.0,h-.026),(.62,h-.062)]),lift=.005,gu=.14); m.body(); m.col(0x26282d); s.on(P([(.52,h-.115),(.56,h-.075),(.92,h-.045),(.90,h-.11),(.74,h-.15)]),lift=.003,gu=.14); m.part('turn'); m.col(0xe08a2a); s.on(P([(.93,h-.05),(1.02,h-.028),(1.02,h-.045),(.94,h-.07)]),lift=.007,rim=.003,gu=99); m.body(); m.col(0x202226); s.on(P([(0,y0+.06),(0,y0+.16),(.56,y0+.16),(.70,y0+.20),(.76,y0+.11),(.60,y0+.06)]),lift=.006,rim=0,gu=.08,gv=.03); m.part('fog'); m.col(0xe6e4d4); s.on(P([(.60,y0+.115),(.60,y0+.135),(.72,y0+.165),(.72,y0+.145)]),lift=.006,rim=.003,gu=99); m.body()
        if s.plate: s.plate_(s.zf+s.nose*.7+.004,y0+.27,1)
    def tail_(s):
        m=s.m; h=float(s.top(s.zr)); y0=s.gc; m.part('tail'); m.col(0xc0241c); s.on([(0,h-.105),(0,h-.080),(.70,h-.080),(1.02,h-.050),(.98,h-.125),(.72,h-.125)],lift=.005,gu=.16); m.body(); m.part('rev'); m.col(0xece8e0); s.on([(.52,h-.150),(.52,h-.132),(.70,h-.132),(.70,h-.150)],lift=.005,gu=99,rim=.003); m.body(); m.col(0x202226); s.on([(0,y0+.02),(0,y0+.17),(.66,y0+.17),(.78,y0+.02)],lift=.006,rim=0,gu=.08,gv=.03)
        if s.plate: s.plate_(float(s.ring(np.array([0.]),np.array([h-.32]))[0,2])-.006,h-.32,-1)
class Old(Car):      # a square one from thirty years ago that is still going
    D=dict(Car.D,L=4.92,W=1.82,H=1.42,wb=2.76,fo=.94,wr=.318,tw=.20,gc=.19,rf=.26,nf=4.6,rr=.24,nr=4.6,line=[(0,.925),(.10,.945),(.30,.935),(.55,.915),(.66,.90),(.80,.88),(.94,.84),(1,.80)],zc=(.625,.205),zt=(.535,.30),wt=.62,sf=(.22,.13),sr=(.22,.12),roofc=.045,rdrop=.045,crease=.62,cr=.008,scoop=.004,tuck=.03,tumble=.04,lean=.012,nose=.0,rim='cap',edge=.032,archr=.045,seat=0x6a5a48,dash=0x5a4c3e)
    def nose_(s):
        m=s.m; S=s.S; h=float(s.top(s.zf)); y0=s.gc; P=lambda l:[(S-a,b) for a,b in l]; m.col(chrome,CH); s.on(P([(0,h-.185),(0,h-.055),(.88,h-.055),(.88,h-.185)]),lift=.002,rim=.004,gu=.25,gv=99); m.col(0x25262a); s.on(P([(0,h-.172),(0,h-.068),(.38,h-.068),(.38,h-.172)]),lift=.005,rim=0,gu=99,gv=99); m.col(chrome,CH); [s.on(P([(x-.004,h-.17),(x-.004,h-.07),(x+.004,h-.07),(x+.004,h-.17)]),lift=.010,gu=99,rim=.006) for x in np.linspace(.03,.35,7)]
        m.part('head'); m.col(0xeef0ea); [s.on(P([(a,h-.17),(a,h-.07),(a+.185,h-.07),(a+.185,h-.17)]),lift=.007,gu=99,gv=99,rim=.004) for a in(.42,.625)]; m.body(); m.part('turn'); m.col(0xe08a2a); s.on(P([(.90,h-.17),(.90,h-.07),(1.0,h-.066),(1.0,h-.17)]),lift=.007,gu=.1,gv=99,rim=.004); m.body(); s.bar(s.zf,1)
        if s.plate: s.plate_(s.zf+.115,y0+.21,1)
    def bar(s,z,f):      # a rubber strip along a painted bumper
        m=s.m; y=s.gc+.20; w=s.W/2; prof=[(-.02,-.085),(.070,-.080),(.092,-.05),(.092,.04),(.070,.066),(-.02,.070)]; path=[(sd*x,y,z+f*q) for sd,x,q in [(1,w+.012,-.52),(1,w+.012,-.16),(1,w-.035,-.02),(1,w-.18,.012),(-1,w-.18,.012),(-1,w-.035,-.02),(-1,w+.012,-.16),(-1,w+.012,-.52)]]; path=path if f>0 else path[::-1]; m.col(chrome,CH); m.sweep(prof[::-1],path); m.col(0x1f2023); m.sweep([(x+.005,y_*.42+.002) for x,y_ in prof][::-1],path)
    def tail_(s):
        m=s.m; h=float(s.top(s.zr)); y0=s.gc; T=[(.46,h-.22),(.46,h-.07),(.96,h-.07),(.96,h-.22)]; m.col(chrome,CH); s.on(inset(T,-.014),lift=.003,gu=.2,gv=99); m.part('tail'); m.col(0xa8211a); s.on(T,lift=.007,gu=.2,gv=99); m.body(); m.part('rev'); m.col(0xe9e5da); s.on([(.48,h-.20),(.48,h-.09),(.60,h-.09),(.60,h-.20)],lift=.010,gu=99,rim=.003); m.body(); m.col(0x5b2a22); s.on([(.62,h-.148),(.62,h-.142),(.95,h-.142),(.95,h-.148)],lift=.0095,gu=99,rim=.002); s.bar(s.zr,-1); m.col(0x7e8286); m.push((.50,y0+.02,s.zr+.0)); m.cyl(.026,.14,(0,0,0),r=(math.pi/2,0,0),n=10); m.pop()
        if s.plate: s.plate_(s.zr-.012,h-.145,-1)
class Police(Suv):
    D=dict(Suv.D,L=4.98,W=1.98,H=1.78,wb=2.92,fo=.94,wr=.385,tw=.26,rim='steel',rails=0,doorz=1,seat=0x2c2d31)
    def more(s):
        super().more(); m=s.m; z=s.ztm+.18; y=float(s.roofe(np.array([z]))[0])+s.roofc; m.col(0x1a1b1f); m.box((1.22,.035,.28),(0,y+.03,z),bevel=.014); [m.box((.05,.04,.16),(sd*.56,y+.005,z)) for sd in(1,-1)]; m.part('blue'); m.col(0x2a56c8); m.box((.54,.075,.27),(.32,y+.085,z),bevel=.026); m.part('red'); m.col(0xc42a24); m.box((.54,.075,.27),(-.32,y+.085,z),bevel=.026); m.body(); m.col(0xdfe3e4); m.box((.10,.07,.25),(0,y+.083,z),bevel=.02)
        m.col(0x1c1d21); zf=s.zf+s.nose+.045; pr=[(.0,-.0),(.035,-.0),(.035,.05),(.0,.05)]; yb=s.gc+.10
        for sd in(1,-1): m.tube([(sd*.30,yb,zf-.06),(sd*.30,yb+.10,zf+.03),(sd*.30,yb+.44,zf+.035),(sd*.30,yb+.50,zf-.0)],.026,n=8)
        for yy in(yb+.16,yb+.44): m.tube([(-.62,yy-.02,zf-.12),(-.52,yy,zf+.015),(0,yy,zf+.045),(.52,yy,zf+.015),(.62,yy-.02,zf-.12)],.022,n=8)
        m.col(silver); sx=s.G(np.array([5.05]),np.array([.06]))[0]; m.push((sx[0]+.03,sx[1]+.07,sx[2]+.06),(0,0,0)); m.cyl(.055,.11,(0,0,-.04),r=(math.pi/2,0,0),n=12,r1=.075); m.col(0xeef1ee); m.cyl(.068,.004,(0,0,.07),r=(math.pi/2,0,0),n=12); m.pop(); m.col(0x17181b); m.tube([(-.30,y+.02,s.ztm-.75),(-.30,y+.62,s.ztm-.98)],.006,n=4)
        # white doors with the word along them
        from type import say
        A,B=s.sz(s.Z(s.bpil)),s.sz(s.gB[5*16,1]+.02); C=s.sz(max(s.gB[3*16,1]-.02,s.ra-.12))
        for sd in(1,-1):
            zc=float(s.zs((A+C)/2))+.62; x=float(s.ring(np.array([(A+B)/2]),np.array([s.gc+.44]))[0,0]); m.col(0x1b2a4e); m.push((sd*(x+.010),s.gc+.36,zc),(0,sd*math.pi/2,0)); say(m,getattr(s,'word','POLICE'),(0,0,0),.21,'block',max=1.5); m.pop()
class Taxi(Car):
    D=dict(Car.D,rim='cap')
    def more(s):
        from type import say
        m=s.m; z=s.ztm; y=float(s.roofe(np.array([z]))[0])+s.roofc; m.col(0x1a1b1f); m.box((.46,.03,.17),(0,y+.012,z),bevel=.01); m.part('sign'); m.col(0xf2e9c4,SIGN); m.box((.42,.13,.13),(0,y+.09,z),bevel=.03); m.col(0x202226,SIGN); [ (m.push((0,y+.052,z+sd*.067),(0,0 if sd>0 else math.pi,0)),say(m,'TAXI',(0,0,0),.075,'block'),m.pop()) for sd in(1,-1)]; m.body(); a,b=s.sz(s.ra+.46),s.sz(s.fa-.46); yy=s.gc+.34; k=.075; n=int((b-a)/k)
        for r in(0,1): m.col(0x1d1e22); [s.on([(a+i*k,yy+r*k),(a+i*k+k,yy+r*k),(a+i*k+k,yy+r*k+k),(a+i*k,yy+r*k+k)],lift=-.004,gu=99,gv=99,rim=0) for i in range(n) if (i+r)%2==0]
car('sedan',title='Four-door sedan',paint=0x8c2f2a)
car('sedan2',Old,title='Old four-door sedan',paint=0x7a8794)
car('hatch',Hatch,title='Hatchback',paint=0x2f6f8f,L=4.10,W=1.76,H=1.50,wb=2.56,fo=.80,wr=.31,tw=.195,rf=.50,line=[(0,.98),(.12,1.02),(.35,.99),(.58,.95),(.70,.935),(.82,.89),(.94,.81),(1,.73)],wt=.60,rim='six')
car('coupe',Two,title='Sports coupe',paint=0xd0a020,L=4.42,W=1.86,H=1.27,wb=2.56,fo=.88,wr=.335,tw=.255,gc=.145,rf=.66,nf=2.6,rr=.46,nr=3.,line=[(0,.89),(.10,.915),(.24,.895),(.40,.825),(.56,.80),(.68,.815),(.80,.815),(.90,.735),(1,.60)],zc=(.625,.115),zt=(.455,.26),wt=.53,sf=(.40,.22),sr=(.44,.20),rdrop=.09,cr=.02,scoop=.03,crease=.64,bpil=.33,rim='split',seat=0x7a2a22,hc=.07)
car('muscle',Muscle,title='Muscle car',paint=0x1f3f8a,two=0xe9e7e0)
car('ev',Ev,title='Electric sedan',paint=0xdfe3e6)
car('suv',Suv,title='SUV',paint=0x39424c)
car('police',Police,title='Police car',paint=0x16181d,two=0xeceae4)
car('taxi',Taxi,title='Taxi',paint=0xe0b020)
car('lowrider',Low,title='Lowrider',paint=0x5a1f86,two=0xd8b25a)
class Conv(Two):      # the top is down: a windshield, and the cloth folded behind the seats
    D=dict(Two.D,L=4.42,W=1.80,H=1.24,wb=2.52,fo=.86,wr=.325,tw=.225,gc=.15,rf=.58,nf=2.8,rr=.44,nr=3.2,line=[(0,.86),(.10,.89),(.26,.88),(.42,.84),(.56,.815),(.68,.81),(.80,.80),(.90,.73),(1,.62)],zc=(.640,.180),zt=(.540,.330),wt=.55,sf=(.36,.22),sr=(.34,.20),cr=.016,scoop=.02,crease=.64,bpil=.36,rim='wire',seat=0xb08a5c,dash=0x8a6a44,mir=1)
    def gl(s,poly,holes=(),**k):
        if min(u for u,_ in poly)<4.9: return
        super().gl(poly,holes,**k)
    def roof(s,x,z): zC=s.gB[3*16,1]; t=(z-(s.ztm-s.ztl))/(2*s.ztl); w=np.clip(np.abs(x)/(s.tw_+.02),0,1); return np.stack([x*(s.bw-.02)/s.tw_,float(s.top(zC))+.03+.13*np.sin(np.clip(t,0,1)*math.pi)**.7*(1-.25*w**3),zC-.36+t*.46],1)
    def more(s):
        m=s.m; P=[s.G(np.array([u]),np.array([.975]))[0] for u in np.linspace(5.02,8,9)]; P=P+[p*(-1,1,1) for p in P[::-1][1:]]; m.col(chrome,CH); m.tube([tuple(p) for p in P],.018,n=6)
class Wagon(Hatch):      # a long roof over the load, rails on it
    D=dict(Hatch.D,L=4.88,W=1.82,H=1.50,wb=2.80,fo=.92,wr=.330,tw=.215,gc=.19,rf=.46,nf=3.4,rr=.30,nr=4.2,line=[(0,1.0),(.10,1.02),(.35,.99),(.58,.95),(.68,.93),(.80,.88),(.93,.80),(1,.72)],zc=(.672,.032),zt=(.565,.085),wt=.61,sf=(.32,.19),sr=(.22,.13),rdrop=.06,rim='six')
    def more(s): 
        m=s.m; m.col(0x2b2c30); [m.tube([(sd*(s.wt-.045),s.roofe(np.array([z]))[0]+.05*(1 if 0<i<5 else 0)+.004,z) for i,z in enumerate(np.linspace(s.ztm-s.ztl*.80,s.ztm+s.ztl*.60,6))],.013,n=6) for sd in(1,-1)]
class Sheriff(Police): word='SHERIFF'
car('convertible',Conv,title='Convertible',paint=0xb8261e)
car('wagon',Wagon,title='Station wagon',paint=0x6a4a30)
car('sheriff',Sheriff,title='Sheriff car',paint=0xe9e6da,two=0xb89a5a)
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if a in CARS] or list(CARS)
    for n,lv in [(n,l) for n in want for l in(0,1)]:
        LITE[0]=lv; cls,p,t,title,k=CARS[n]; c=cls(n,**{**cls.D,**k}).make(); c.m.name+='~1' if lv else ''; c.m.meta.update(paint=[dict(n='paint',c='#%06x'%p)]+([dict(n='second',c='#%06x'%t)] if t is not None else []),title=title,tone='#%06x'%p); c.m.bake(rays=48,reach=.55,strength=.60,floor=0); c.m.save(); LITE[0]=0
