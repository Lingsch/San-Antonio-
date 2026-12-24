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
    D=dict(L=4.75,W=1.84,H=1.45,wb=2.78,fo=.92,wr=.335,tw=.225,gc=.20,rf=.62,nf=3.0,rr=.46,nr=3.4,tapf=.045,tapr=.05,line=[(0,.93),(.10,.97),(.30,.965),(.55,.93),(.66,.915),(.80,.86),(.93,.775),(1,.70)],hc=.055,dc=.03,zc=(.665,.13),zt=(.555,.255),wt=.585,sf=(.33,.20),sr=(.34,.17),roofc=.055,rdrop=.075,tuck=.05,tumble=.055,crease=.72,cr=.012,scoop=.012,lean=.05,nose=.045,doors=4,bpil=.455,cpil=None,rim='five',tint=.0,seat=0x4a4742,dash=0x2e2f33,trunk=1,hood=1,two=0,gb=.075,edge=.05,archr=.052,plate=1,mir=1,roofcol=None,lipf=.0)
    def __init__(s,name,**k): s.__dict__.update(s.D); s.__dict__.update(k); s.name=name; s.m=Model('veh_'+name); s.m.smooth=34; s.m.segs=1; s.zf=s.L/2; s.zr=-s.L/2; s.fa=s.zf-s.fo; s.ra=s.fa-s.wb; s.outline(); s.glass0()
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
        T=np.array(s.line,float); zz2=spline([(s.Z(a),b) for a,b in T],8); s.sg=np.r_[np.arange(.10,1.12,.115),np.arange(1.25,s.S-1.2,.26),np.arange(s.S-1.12,s.S-.05,.115)]; s.lz,s.ly=zz2[:,0],zz2[:,1]; s.lzm=np.maximum.accumulate(s.lz)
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
    def rows(s,q): Y=float(s.top(s.zs(q))); h=Y-s.gc; end=q>s.S-1.2 or q<1.0; return [s.gc+h*f for f in((.06,.13,.20,.29,.38,.48,.58) if end else (.13,.26,.46)) if h*(1-f)>s.edge*1.3]+[s.gc+h*f for f in(s.crease,s.crease+.06) if h*(1-f)>s.edge*1.25]+[Y-s.edge*d for d in(1.,.66,.33,.10)]
    def body(s,poly,**k):      # upright edges get their points at the same heights as the columns inside, so that the light runs over a joint without a kink
        o=[]; n=len(poly)
        for i in range(n):
            a,b=poly[i],poly[(i+1)%n]; o.append(tuple(a))
            if abs(a[0]-b[0])<.03 and abs(a[1]-b[1])>.05: r=sorted(y for y in s.rows((a[0]+b[0])/2) if min(a[1],b[1])+.012<y<max(a[1],b[1])-.004); r=r if b[1]>a[1] else r[::-1]; o+=[(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y) for y in r]
        panel(s.m,o,s.ring,**{**dict(gu=99,gv=99,step=.30,sign=-1),**k})
    def on(s,poly,lift=.004,**k): panel(s.m,poly,s.ring,**{**dict(gu=.12,gv=.09,step=.09,rim=.010,lift=lift+.005,sign=-1),**k})      # something set on the body
    def topp(s,poly,holes=(),**k): panel(s.m,poly,s.lid,holes,**{**dict(gu=.22,gv=.26,step=.14,sign=-1,both=False),**k})
    def gl(s,poly,holes=(),**k): panel(s.m,poly,s.G,holes,**{**dict(gu=.7,gv=.5,step=.5,rim=.012,sign=-1),**k})
    def groove(s,pts,fn=None,w=.007,lift=.0016,both=True,sign=-1,col=0x17181b):      # a shut line, drawn
        p=dense(pts,.14,closed=False); q=LineString(p).buffer(w/2,cap_style=2,join_style=2); keep=(s.m.C,s.m.zone); s.m.col(col); panel(s.m,list(q.exterior.coords)[:-1],fn or s.ring,gu=99,gv=99,rim=0,lift=lift,both=both,sign=sign); s.m.C,s.m.zone=keep
    def arch(s,z,r=None): r=r or s.wr+s.archr; c=s.sz(z); return [(c+r*1.02,-.2)]+[(c+r*math.cos(a),s.wr+r*math.sin(a)) for a in np.linspace(-.12,math.pi+.12,17)]+[(c-r*1.02,-.2)]
    def edgepts(s,a,b,n=11): lo,hi=min(a,b),max(a,b); g=[q for q in s.sg if lo+.03<q<hi-.03]; q=[lo]+g+[hi]; q=q if a<b else q[::-1]; return [(v,float(s.top(s.zs(v)))) for v in q]
    # ---- the whole of it
    def make(s):
        m=s.m; S=s.S; y0=s.gc; fa,ra=s.sz(s.fa),s.sz(s.ra); AF,AR=Polygon(s.arch(s.fa)).buffer(0),Polygon(s.arch(s.ra)).buffer(0); zA=s.gB[5*16,1]; zC=s.gB[3*16,1]; n=s.doors//2; zB=s.Z(s.bpil) if n==2 else (zC+.12 if s.cpil is None else s.Z(s.cpil)); s1=s.sz(zA+.02); sB=s.sz(zB); s2=s.sz(max(zC-.02,s.ra-.12)) if n==2 else sB; rk=y0+.085; g=.0035
        def clean(p,*cuts):
            q=Polygon(p).buffer(0)
            for c in cuts: q=q.difference(c)
            if q.geom_type!='Polygon': q=max(q.geoms,key=lambda a:a.area)
            return list(q.exterior.coords)[:-1]
        hi=lambda a,b: s.edgepts(a,b)
        extra=[(q,y) for q in s.sg for y in s.rows(q)]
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
            a,b=((sB+g,s1-g) if i==0 else (s2+g,sB-g)); za,zb=float(s.zs(a)),float(s.zs(b)); nm='door_f' if i==0 else 'door_r'; ua,ub=(s.uz(zB)+.03,5.) if i==0 else (3.,s.uz(zB)-.03); poly=clean([(a,rk+g),(b,rk+g)]+hi(b,a),AF.buffer(.02),AR.buffer(.02)); lo=.035; fr=.075
            for sd,ltr in((1,'l'),(-1,'r')):
                xh=float(np.interp(zb,s.pz[60:-60],s.px[60:-60]))-.04; m.part(nm+ltr,(sd*xh,.6,zb)); s.paint(); s.body(poly,extra=extra,both=False,side=sd,rim=.05)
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
        rf(); T=[(x,z) for x,z in s.gT[::4]]+[(-x,z) for x,z in s.gT[::-1][4:-4:4]]; panel(m,T,s.roof,gu=.2,gv=.24,sign=-1,both=False,rim=.03,step=.15); m.col(0xb8b4aa if s.seat!=0x2a2a2c else 0x55555a); P2,Fc,_=cut(inset(T,.03),(),.4,.4); P=s.roof(P2[:,0],P2[:,1])-(0,.035,0); raw(m,P,np.tile((0,-1.,0),(len(P),1)),Fc)
        s.roofmore(); s.nose_(); s.tail_(); s.under(); s.inside(); s.wheels(); s.more(); return s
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
        if n==1 and s.uz(zB)-3>.35:
            m=s.m; ub=s.uz(zB)-.03; win=[(3.10,.07),(ub-.075,.07),(ub-.075,.905),(3.10,.905)]; q=Polygon([(2.97,-.02),(ub,-.02),(ub,.985),(2.97,.985)]); rf(); s.gl(list(q.exterior.coords)[:-1],[win],rim=.03); m.col(TRIM); s.gl(inset(win,-.012),[inset(win,.02)],lift=.003,rim=0,gu=99); m.col((.30,.40,.46),GLASS); s.gl(inset(win,.01),lift=-.01,rim=0)
    def handle(s,a,b,sd): 
        m=s.m; y=s.gc+(s.top(s.zs(a))-s.gc)*.80; q=a+.16; P=s.ring(np.array([q]),np.array([y]))[0]; m.col(DARK); panel(m,rpoly(q,y,.20,.05,.022),s.ring,gu=99,gv=99,rim=0,lift=.0015,both=False,side=sd,sign=-1); s.paint(k=1.06); m.push((sd*(P[0]+.018),y+.004,P[2])); m.box((.018,.026,.185),(0,0,0),bevel=.008); m.pop()
    def doorin(s,poly,sd,i):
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
        m=s.m; y0=s.gc; zA=s.gB[5*16,1]; zC=s.gB[3*16,1]; w=s.bw-.06; fl=y0+.075; zf=zA+.42; zr=zC-.05; m.col(0x34343a); m.box((2*w,.03,zf-zr),(0,fl,(zf+zr)/2)); hz=zA+.02; yb=float(s.top(zA)); m.col(s.dash)
        zc=s.gB[-1,1]; prof=[(-.30,yb-.02),(-.34,yb-.10),(-.30,yb-.22),(-.14,yb-.36),(.12,yb-.42),(.30,yb-.10),(.24,yb+.0)]; m.loft([[(x,y,zA+z+.16-.10*(abs(x)/w)**2) for z,y in prof[::-1]] for x in np.linspace(-w,w,7)]); m.col(0x15161a); m.push((s.W*.205,yb-.055,zA-.145)); m.box((.30,.10,.03),bevel=.015); m.col(0xd8d4c4); [m.cyl(.034,.004,(q,-.0,-.016),r=(-math.pi/2,0,0),n=12) for q in(-.07,.07)]; m.pop(); m.col(0x2a3038); m.box((.24,.14,.03),(0,yb-.09,zA-.16),bevel=.01); m.col(0x6a8894); m.box((.20,.10,.004),(0,yb-.085,zA-.178)); m.col(s.dash); m.box((.20,.28,.80),(0,fl+.15,zA-.62),bevel=.03); m.col(0x8a8c90); m.box((.03,.12,.03),(0,fl+.34,zA-.42),bevel=.008)
        m.part('steer',(s.W*.205,yb-.10,zA-.30)); m.push((s.W*.205,yb-.10,zA-.30),(.48,0,0)); m.col(DARK); m.tube([(.185*math.cos(a),.185*math.sin(a),0) for a in np.linspace(0,TAU,15)],.015,n=4,caps=False); m.box((.34,.04,.025),(0,-.01,.01),bevel=.01); m.box((.04,.16,.025),(0,-.09,.01),bevel=.01); m.box((.13,.10,.045),(0,-.01,.005),bevel=.02); m.pop(); m.body(); s.seats(zA,zC,w)
    def seats(s,zA,zC,w):
        for x in(1,-1): s.seat_(x*s.W*.205,zA-.86)
        if s.doors==4 or zA-zC>1.7: s.bench(zA-1.52,w)
    def bench(s,z,w): m=s.m; m.col(s.seat); y=s.gc+.10; m.box((2*w*.96,.18,.50),(0,y+.17,z),bevel=.05); m.push((0,y+.24,z-.22),(-.24,0,0)); m.box((2*w*.94,.50,.13),(0,.25,0),bevel=.05,taper=(.92,.8)); m.pop()
    # ---- wheels, standing for themselves (they turn about x)
    def wheels(s,rows=None):
        m=s.m; tr=s.W/2-s.tw/2-.028
        for nm,x,z in(('fl',tr,s.fa),('fr',-tr,s.fa),('rl',tr,s.ra),('rr',-tr,s.ra)): m.part('wheel_'+nm,(x,s.wr,z)); m.push((x,s.wr,z),(0,0 if x>0 else math.pi,0)); wheel(m,s.wr,s.tw,s.rim); m.pop(); m.body()
def wheel(m,r,w,style='five',col=None):      # its face to +x
    q=w/2; rr=r*.66; m.push(r=(0,0,-math.pi/2)); m.col(RUB,ao=.7); m.smooth=40; n=18
    m.lathe([(rr,-q*.80),(r*.93,-q*.98),(r,-q*.62),(r,q*.62),(r*.955,q*.90),(r*.86,q*.98),(rr-.002,q*.80)],n,caps=False); m.col(silver if col is None else col); m.lathe([(rr+.004,q*.86),(rr-.022,q*.84),(rr-.04,-q*.2)],n,caps=False); m.col(0x1c1d20); m.lathe([(rr-.03,-q*.16),(.02,-q*.10)],n,caps=False); m.col(0x5a5c60); m.lathe([(rr*.60,-q*.06),(.02,-q*.02)],12,caps=False); m.pop()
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
car('sedan',title='Four-door sedan',paint=0x8c2f2a)
if __name__=='__main__':
    want=sys.argv[1:] or list(CARS)
    for n in want:
        cls,p,t,title,k=CARS[n]; c=cls(n,**k).make(); c.m.meta.update(paint=[dict(n='paint',c='#%06x'%p)]+([dict(n='second',c='#%06x'%t)] if t is not None else []),title=title,tone='#%06x'%p); c.m.bake(rays=48,reach=.55,strength=.60,floor=0); c.m.save()
