# Clothes for everybody in San Antonio. python3 m_wear.py [names]   writes art/wear/wear_NAME.bin
# Every piece is cut from the plain body's skin (lib/tailor.py), so it fits men and women, tall and broad, old people and children.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from tailor import *
ALL={}
def wear(name,title='',slot='chest',layer=2,**k):
    def d(f): ALL[name]=(f,title,slot,layer,k); return f
    return d
FR=lambda s: s.P[:,2]>0
def rho(s,z0=-.018): return np.where(s.P[:,1]<1.08,9.,np.hypot(s.P[:,0]/1.02,s.P[:,2]-z0))
def neck_crew(R=.066,a=.004,b=.0):      # how the hole for the head is cut: round, a deeper than the back in front
    return lambda s: rho(s)-R-a*np.maximum(0,np.cos(np.arctan2(s.P[:,0],s.P[:,2]+.018)))-b*np.maximum(0,-np.cos(np.arctan2(s.P[:,0],s.P[:,2]+.018)))
def neck_v(yv=1.10,k=.62,R=.064): return lambda s: np.minimum(np.where((s.P[:,2]<-.012)&(s.P[:,1]<1.172),9.,rho(s)-R),      # behind, the cloth goes up to the neck
                                                                     np.where((s.P[:,2]>.0),np.abs(s.P[:,0])-(s.P[:,1]-yv)*k,9)+np.where(s.P[:,1]<yv,9,0))
def neck_scoop(R=.078,a=.034): return neck_crew(R,a)
def loosen(sh,d,loose,k,sl,flare=0,ys=.70,puff=0):      # how the cloth stands off: d on the shoulders and chest, falling from there; sl on the arms, wider towards the hem
    P=sh.P; S=P.copy(); N=sh.SN; a=ss(.25,.75,sh.arm); th=np.arctan2(P[:,0],P[:,2]-ZC); r=np.hypot(P[:,0],P[:,2]-ZC); y=P[:,1]; dd=d(y) if callable(d) else d; want=np.maximum(r+dd,look(falls(k),th,y)*loose+(1-loose)*r+dd); t=ss(1.12,1.04,y)[:,None]; H=np.stack([np.sin(th),0*th,np.cos(th)],1); T=(P+H*(want-r)[:,None])*t+(P+N*np.broadcast_to(dd,r.shape)[:,None])*(1-t)
    sd=np.where(P[:,0]>=0,1,-1); c=np.where((sd>0)[:,None],ax(1,y),ax(-1,y)); u=np.clip((1.12-y)/(1.12-ys),0,1.); q=N*(sl+puff*np.sin(pi*np.clip(u,0,1))**1.0*ss(1.16,1.10,y))[:,None] if puff else N*np.full(len(P),sl)[:,None]; A=P+q; A[:,[0,2]]+=(A[:,[0,2]]-c)*(flare*u)[:,None]; A[:,0]=np.where(a>.5,sd*np.maximum(np.abs(A[:,0]),.128),A[:,0]); sh.P=T*(1-a)[:,None]+A*a[:,None]; return sh
def hemline(sh,y0,ys,arm=True): return lambda s: np.minimum(s.P[:,1]-y0+(s.arm>.35)*9.,np.where(s.arm>.35,s.P[:,1]-ys,9.)) if arm else s.P[:,1]-y0
HIPJ=lambda r: np.stack([np.zeros(len(r),int),np.where(r[:,0]>=0,9,12)],1)
def hang(sh,loop,y1,d,flare=0,wav=0,fold=9,rows=3,leg=.55,cl=.12,y0=None,k=.02,R=None,sx=1.):      # cloth below the waist: rings from the open edge down to y1
    P=sh.P[loop]; y0=P[:,1].mean() if y0 is None else y0; th=np.arctan2(P[:,0],P[:,2]-ZC); r0=np.hypot(P[:,0],P[:,2]-ZC); G=falls(k,top=y0) if R is None else R; o=[]
    for i in range(1,rows+1):
        u=i/rows; y=y0+(y1-y0)*u; e=y1-y0; r=np.maximum(look(G,th,max(y,.52)),look(RH,th,max(y,.52)))+d+flare*u; r=np.maximum(r,r0-(.02+.0*u)); r=r*(1+wav*u*np.cos(th*fold)); o.append(np.stack([np.sin(th)*r*sx,np.full(len(th),y),np.cos(th)*r+ZC],1))
    jw=lambda r: leg*(1-ss(min(max(y1,.40),.60) if leg>.7 else min(y1,.60),.78,r[:,1]))*ss(0,.065 if leg>.7 else .10,np.abs(r[:,0])); cw=lambda r: cl*np.clip((.80-r[:,1])/.42,0,1); return sh.extend(loop,o,HIPJ,jw,cw)
def low_loop(sh): return min(sh.loops(),key=lambda l: sh.P[l][:,1].mean()+9*(sh.arm[l].mean()>.4))
def neck_loop(sh): return max(sh.loops(),key=lambda l: sh.P[l][:,1].mean())
def arm_loops(sh): return [l for l in sh.loops() if sh.arm[l].mean()>.4]
def neckring(sh,R=.0645,y=1.197,dip=.026,nape=.004,on=True):
    l=neck_loop(sh); P=sh.P[l]; th=np.arctan2(P[:,0],P[:,2]+.018); f=np.maximum(0,np.cos(th)); b=np.maximum(0,-np.cos(th)); t=np.stack([np.sin(th)*R*1.0,y-dip*f**1.3+nape*b,np.cos(th)*R*.98-.018+.006*f],1); w=ss(.35,-.25,np.cos(th))[:,None] if not on else 1.; T=P*(1-w)+t*w; m=(P+T)/2+np.stack([np.sin(th),0*th,np.cos(th)],1)*.002; sh.extend(l,[m,T],lambda r: joints(*pick((ARM<.5)|(B[:,1]>1.10),r,6,.014))[0],lambda r: joints(*pick((ARM<.5)|(B[:,1]>1.10),r,6,.014))[1],lambda r: np.zeros(len(r)),sel=(ARM<.5)|(B[:,1]>1.10)); return sh
def make_top(neck=neck_crew(),ys=1.0,hem=.715,d=.010,loose=.75,k=.10,sl=.010,flare=.16,sm=5,cut=.80,hemd=None,wav=0,puff=0,rows=3,fine=False,flh=0,ring=True):
    make_top.neck=[1.188,.030] if ring else [1.178,.10] if ring is not None else None; sh=region('top')
    if fine: sh=sh.fine()
    c=max(hem,cut) if hem<cut else hem; sh=sh.clip(neck).clip(hemline(sh,c,ys)); sh=loosen(sh,d,loose,k,sl,flare,ys,puff); 
    if hem<cut: sh=hang(sh,low_loop(sh),hem,(d if not callable(d) else .010) if hemd is None else hemd,flh,wav,rows=rows,k=k)
    sh=neckring(sh,on=ring) if ring is not None else sh; return sh.smooth(sm,.5,min(.006,sl*.6))
def folds(s,sleeves=True,ys=1.0,waist=True,seed=1,c=.72):      # a few creases where cloth always creases
    r=rnd('folds',seed)
    for q,sd in((1,'L'),(-1,'R')):
        if sleeves:
            for a,y,l in((q*.35,1.085,.05),(q*1.3,1.06,.045),(q*2.5,1.075,.05)): s.fold('arm'+sd,a,y+r.uniform(-.008,.008),l,q*r.uniform(-.7,-.3),c=c)
            if ys<.86: [s.fold('arm'+sd,a+r.uniform(-.2,.2),y,l,q*r.uniform(-.35,.35),c=c) for a,y,l in((0,.955,.05),(.6,.925,.055),(-.6,.905,.05),(0.2,.885,.045),(pi,.95,.05),(pi+.5,.915,.05))]
        if waist: [s.fold('T',q*a,y,l,q*b,c=c) for a,y,l,b in((.95,.905,.075,1.0),(1.25,.86,.07,1.2),(2.3,.90,.075,1.9),(.62,1.055,.05,.5))]
def ribs(s,sh,loop,h,dark=.82,lift=.0012,n=None,up=1):      # the knitted edge of a neck, a cuff, a hem: a band that hugs
    P=sh.P[loop]; vn=vnormals(sh.P,sh.F)[loop]; keep=s.col0; s.col0=(keep[0]*dark,keep[1]); g=np.roll(P,-1,0)-np.roll(P,1,0); d=np.cross(vn,g); d/=np.maximum(np.linalg.norm(d,axis=1),1e-9)[:,None]; c0=sh.P[np.unique(sh.F)].mean(0); near=sh.P[np.unique(sh.F)]; 
    a=np.median([np.min(np.linalg.norm(near-(p+q*.015),axis=1)) for p,q in zip(P,d)]); b=np.median([np.min(np.linalg.norm(near-(p-q*.015),axis=1)) for p,q in zip(P,d)]); d=d if a<b else -d      # d points into the cloth
    I,W=sh.I[loop],sh.W[loop]; V=np.concatenate([P+d*h*.5+vn*(lift+.0028),P+vn*(lift+.0040),P-d*h*.5*up+vn*(lift-.0005),P-d*h*.35*up-vn*.004]); m=len(P); i=np.arange(m); j=(i+1)%m; F=np.concatenate([np.concatenate([np.stack([i+m*q,i+m*(q+1),j+m*q],1),np.stack([j+m*q,i+m*(q+1),j+m*(q+1)],1)]) for q in range(3)]); f=F[0]; nn=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); F=F if nn@vn[0]>0 else F[:,::-1]; k={}
    if hasattr(sh,'J') and len(sh.J)==len(sh.P): k=dict(J=np.concatenate([sh.J[loop]]*4),jw=np.concatenate([sh.jw[loop]]*4),cw=np.concatenate([sh.cw[loop]]*4))
    s.add(V,F,np.concatenate([I]*4),np.concatenate([W]*4),sharp=60,cover=False,**k); s.col0=keep
# ------------------------------------------------------------------ shirts
@wear('tee','T-shirt')
def tee(s,ys=1.005,neck=None,d=.011):
    s.zone(0); sh=make_top(neck or neck_crew(),ys=ys,d=d); s.sheet(sh); ribs(s,sh,neck_loop(sh),.016); s.lip(sh,low_loop(sh)); [s.lip(sh,l) for l in arm_loops(sh)]; folds(s,ys=ys)
    s.zone(0,.80); s.line([(u,0) for u in np.linspace(-pi,pi,30)],'T',0,.727,.0028,rad=1,step=0); [s.line([(u,0) for u in np.linspace(-pi,pi,16)],'arm'+q,0,ys+.011,.0026,rad=1,step=0) for q in 'LR']
@wear('longsleeve','Long-sleeved shirt')
def longsleeve(s): tee(s,ys=.700)
# ------------------------------------------------------------------ trousers
def make_legs(hem=.075,d=.008,wide=.012,shin=.006,flare=0,waist=.806,sm=4,crotch=.0,fine=False):      # d at the hip, wide: how much straighter than the leg, shin and flare: at the hem
    sh=region('low'); 
    if fine: sh=sh.fine()
    sh=sh.clip(lambda s: waist-s.P[:,1]).clip(lambda s: s.P[:,1]-hem); P=sh.P; N=sh.SN; y=P[:,1]; sd=np.where(P[:,0]>=0,1,-1); c=np.where((sd>0)[:,None],lx(1,y),lx(-1,y)); q=P[:,[0,2]]-c; r=np.maximum(np.hypot(q[:,0],q[:,1]),1e-6); u=np.clip((.60-y)/(.60-hem),0,1); r1=np.maximum(r+d,.058+wide*.5)*ss(.62,.50,y)+(r+d)*(1-ss(.62,.50,y)); r1=r1+wide*ss(.58,.30,y)+shin*u+flare*u**3; Q=P+N*d; Q2=P.copy(); Q2[:,[0,2]]=c+q/r[:,None]*r1[:,None]; t=ss(.66,.56,y)[:,None]; sh.P=Q*(1-t)+Q2*t; sh.P[:,0]=np.where((y<.665),sd*np.maximum(np.abs(sh.P[:,0]),.0035),sh.P[:,0]); return sh.smooth(sm,.5,.004)
def leg_loops(sh): return [l for l in sh.loops() if sh.P[l][:,1].mean()<.6]
def waistband(s,sh,y=.806,h=.024,d=.0035,dark=.86):
    th=np.linspace(-pi,pi,27)[:-1]; s.target(sh); R=[]; keep=s.col0; s.col0=(keep[0]*dark,keep[1]); P,N,I,W=s.at('T',th,y-h); 
    for dy,o in((-h-.0005,.0004),(-h,d),(.001,d),(.002,d-.0022),(-.006,-.0035)): Q=P+N*o; Q=Q.copy(); Q[:,1]=y+dy; r=look(RH,th,y+dy)*.0; R.append(Q)
    P2,N2,_,_=s.at('T',th,y-.004); R[2]=P2+N2*d; R[2][:,1]=y+.001; R[3]=P2+N2*(d-.0025); R[3][:,1]=y+.002; R[4]=P2-N2*.005; R[4][:,1]=y-.008; s.loft(R,sharp=60); s.col0=keep
def fly(s,y=.795,l=.085,z=.72): s.zone(s.col0[1],z) if s.col0[1]<255 else None; s.line([(.013,-.028),(.013,-l*.75),(.006,-l),(0,-l-.006)],'T',0,y,.0026); s.line([(0,-.026),(0,-l-.004)],'T',0,y,.0030)
def pockets(s,k=.70,back=True,style='jeans'):
    z=s.col0[1]; s.zone(z,k) if z<255 else None
    for q in(1,-1):
        s.line([(q*.040,-.030),(q*.046,-.052),(q*.066,-.070),(q*.095,-.074)] if style=='jeans' else [(q*.052,-.028),(q*.080,-.095)],'T',0,.800,.0034)
        if back:
            if style=='jeans': s.line([(q*.028,-.074),(q*.030,-.140),(q*.058,-.158),(q*.086,-.140),(q*.088,-.074)],'T',pi,.800,.0030,closed=True); s.line([(q*.032,-.110),(q*.058,-.122),(q*.084,-.110)],'T',pi,.800,.0026)
            else: s.line([(q*.032,-.075),(q*.082,-.075)],'T',pi,.800,.0036)
def seams(s,hem,k=.76,out=True):
    z=s.col0[1]; s.zone(z,k) if z<255 else None; ys=np.linspace(.60,hem+.012,9)
    for q,sd in((1,'L'),(-1,'R')):
        if out: s.line([(0,y-.4) for y in ys],'leg'+sd,q*pi/2,.4,.0026,step=0); s.line([(0,y-.70) for y in np.linspace(.60,.775,5)],'T',q*pi/2,.70,.0026,step=0)
        s.line([(u,0) for u in np.linspace(-pi,pi,15)],'leg'+sd,0,hem+.013,.0026,rad=1,step=0)
def knees(s,hem=.07,c=.74,seed=3):
    r=rnd('knee',seed)
    for q,sd in((1,'L'),(-1,'R')):
        for a,y,l,b in((.5,.70,.06,.5),(-.45,.665,.055,-.4),(.2,.43,.05,.12),(-.3,.405,.055,-.15),(.35,.375,.05,.18),(pi,.41,.06,.1),(pi+.4,.385,.055,-.15)): s.fold('leg'+sd if y<.6 else 'T',q*a if y<.6 else q*abs(a),y+r.uniform(-.006,.006),l,q*b,c=c)
        if hem<.12: [s.fold('leg'+sd,q*a,y,l,q*b,c=c) for a,y,l,b in((.3,.135,.045,.2),(-.5,.115,.045,-.25),(pi-.3,.125,.045,.2))]
@wear('jeans','Jeans','legs',1)
def jeans(s,hem=.055,d=.0085,wide=.008,shin=.006,flare=0):
    s.zone(0); s.nz=.05; sh=make_legs(hem,d,wide,shin,flare); s.sheet(sh); waistband(s,sh); [s.lip(sh,l) for l in leg_loops(sh)]; s.tone(lambda P,N: 1+.42*np.exp(-((np.abs(P[:,0])-.082)/.034)**2)*np.exp(-((P[:,1]-.52)/.10)**2)*(N[:,2]>.2)+.22*np.exp(-((np.abs(P[:,0])-.078)/.034)**2)*np.exp(-((P[:,1]-.36)/.05)**2)*(N[:,2]>.2)-.14*ss(.62,.76,P[:,1])*(np.abs(P[:,0])>.10)); fly(s); pockets(s); seams(s,hem); knees(s,hem); s.paint(0xc88a3a); s.button('T',0,.795,.0060,.0022)
    s.zone(0,.70); [s.patch(rrect(.009,.030,.002,1),'T',a,.795,lift=.0060,g=1) for a in(.42,-.42,1.35,-1.35,2.3,-2.3,pi)]
# ------------------------------------------------------------------ shoes
def foot_out(sd,o=0,n=26):      # the sole's outline, by angle about the middle of the foot
    from shapely.geometry import MultiPoint
    P=B[(JB[:,JO.index('foot'+sd)]>.45)&(B[:,1]<.06)]; q=MultiPoint(P[:,[0,2]]).convex_hull.buffer(o+.004).buffer(-.004); L=np.array(q.exterior.coords)[:-1]; d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[L,L[:1]],axis=0).T))]; t=np.linspace(0,d[-1],n+1)[:-1]; L=np.r_[L,L[:1]]; o_=np.stack([np.interp(t,d,L[:,0]),np.interp(t,d,L[:,1])],1); c=o_.mean(0); a=np.arctan2(o_[:,0]-c[0],o_[:,1]-c[1]); i=np.argsort(a); return o_[i]
def shoe_upper(top,d,toe=.0,sm=3):
    sh=region('feet').clip(lambda s: top(s)-s.P[:,1] if callable(top) else top-s.P[:,1]); y=sh.P[:,1]; z=sh.P[:,2]; sh.P=sh.P+sh.SN*(d+toe*ss(.09,.16,z))[:,None]; sh.P[:,1]=np.maximum(sh.P[:,1],.004); return sh.smooth(sm,.45,.003)
def sole(s,sd,o=.010,h=.022,heel=.0,col=0xf2efe8,edge=None,toe=.0):
    L=foot_out(sd,o); c=L.mean(0); zz=(L[:,1]-L[:,1].min())/(L[:,1].max()-L[:,1].min()); r=lambda k,y: [(c[0]+(p[0]-c[0])*k,y+heel*ss(.45,.20,z_)*(1 if y>.004 else 0)+toe*ss(.7,1.,z_),c[1]+(p[1]-c[1])*k) for p,z_ in zip(L,zz)]; s.paint(col); w='leg'+sd; keep=s.hang; s.hang=w; R=[r(.93,.000),r(1.0,.003),r(1.0,h),r(.97,h+.003),r(.80,h+.0035)]; m=len(L); foot=JO.index('foot'+sd); n=5*m; s.loft(R,sharp=45,J=np.tile([foot,foot],(n,1)),jw=np.zeros(n)); s.add(np.array(R[0]),[(0,i+1,i) for i in range(1,m-1)],sharp=30,J=np.tile([foot,foot],(m,1)),jw=np.zeros(m),cover=False); s.hang=keep; return L
@wear('sneakers','Sneakers','feet',1)
def sneakers(s):
    for q,sd in((1,'L'),(-1,'R')):
        s.zone(0); up=shoe_upper(lambda c: .078+.018*ss(.02,-.05,c.P[:,2])-.0*c.P[:,2],.0075,.004); up=up.clip(lambda c: c.P[:,0]*q); s.sheet(up); l=max(up.loops(),key=lambda l: up.P[l][:,1].mean()); ribs(s,up,l,.012,dark=.7,lift=.003); sole(s,sd,.0095,.020,.004)
        f=lambda x,z: up_hit(s,up,x,z); s.paint(0xf2efe8); 
        for z in(.050,.066,.082,.098): a=[f(q*.076+dx,z+.006*(1 if dx>0 else -1)) for dx in(-.020,-.007,.007,.020)]; s.ribbon3(a,.0062,.0022)
        s.zone(1,1.); [s.ribbon3([f(q*.076+dx,z) for dx,z in((e*.026,.082),(e*.036,.060),(e*.041,.030),(e*.040,.0))],.0085,.0016) for e in(1,-1)]
def up_hit(s,sh,x,z,off=0):      # straight down onto the shoe
    s.target(sh); c=.076 if x>0 else -.076
    for k in(1.,.93,.86,.78,.7,.6,.5,.35,.2,0.):
        try: P,N,I,W=s.hit(np.array([[c+(x-c)*k,.30,z]]),np.array([[0,-1.,0]]),far=False); return P[0],N[0],I[0],W[0]
        except ValueError: pass
    raise ValueError(f'no shoe at {x:.3f} {z:.3f}')
def ribbon3(s,H,w,lift=.002):      # a band through places found with up_hit()
    P=np.array([h_[0]+h_[1]*lift for h_ in H]); N=np.array([h_[1] for h_ in H]); t=np.gradient(P,axis=0); t/=np.maximum(np.linalg.norm(t,axis=1),1e-9)[:,None]; q=np.cross(N,t); I=np.array([h_[2] for h_ in H]); W=np.array([h_[3] for h_ in H]); n=len(P); V=np.concatenate([P+q*w/2,P-q*w/2]); i=np.arange(n-1); F=np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)]); f=F[0]; F=F if np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])@N[0]>0 else F[:,::-1]; s.add(V,F,np.concatenate([I,I]),np.concatenate([W,W]),N=np.concatenate([N,N]),cover=False)
Wear.ribbon3=ribbon3
def tone(s,fn,i=-1): p=s.parts[i]; p['C']=p['C']*np.asarray(fn(p['P'],p['N']))[:,None]
Wear.tone=tone
# ---- collars, plackets, pockets, cuffs
NECKAX=lambda y: np.array([0,-.020+.10*(1.21-y)*0])
def ringN(y,rx,rz,z0=-.016,n=22,dip=0,a0=None,a1=None,lift=0):      # a ring round the neck; dip: how much lower it lies in front
    th=np.linspace(-pi,pi,n+1)[:-1] if a0 is None else np.linspace(a0,a1,n); return np.stack([np.sin(th)*rx,y-dip*np.maximum(0,np.cos(th))**2+lift*np.maximum(0,-np.cos(th)),np.cos(th)*rz+z0],1)
def collar(s,r=.062,y=1.196,h=.026,open_=.20,fold=.030,tip=.045,n=17,dip=.030,stand=True,dark=1.,k=1.):      # a turned-down shirt collar: it stands round the neck, then folds over
    a=open_; th=np.linspace(a,TAU-a,n); f=np.maximum(0,np.cos(th)); g=lambda y_,rr,dp,z0=-.018: np.stack([np.sin(th)*rr,y_-dp*f**1.4,np.cos(th)*rr*.98+z0+.010*f],1); pt=np.exp(-((th-a)/.42)**2)+np.exp(-((TAU-a-th)/.42)**2)
    R=[g(y-.008,r+.002,dip),g(y+h*.7,r-.002,dip*.75),g(y+h,r+.003,dip*.72),g(y+h*.86,r+.010,dip*.74),g(y+h-fold*.55-tip*.25*pt,r+.017+.004*pt,dip*.9),g(y+h-fold-tip*.75*pt,r+.022+.010*pt,dip*1.0)]; s.zone(s.col0[1],dark) if s.col0[1]<255 else None; s.loft([q for q in R],closed=False,sharp=70,flip=True); q=[R[-1],R[-1]-(0,.0005,0)+np.stack([-np.sin(th)*.004,0*th,-np.cos(th)*.004],1),R[3]-np.stack([np.sin(th)*.004,0*th+.004,np.cos(th)*.004],1)]; s.loft(q,closed=False,sharp=70,flip=True)
def stand(s,r=.060,y=1.190,h=.030,open_=.10,n=17,dip=.026,t=.005): a=open_; th=np.linspace(a,TAU-a,n); f=np.maximum(0,np.cos(th)); g=lambda y_,rr,dp: np.stack([np.sin(th)*rr,y_-dp*f**1.4,np.cos(th)*rr*.98-.018+.008*f],1); s.loft([g(y-.010,r+.004,dip),g(y+h*.5,r+.004,dip*.8),g(y+h,r+.005,dip*.75),g(y+h+.001,r,dip*.75),g(y+h*.3,r-.002,dip*.8)],closed=False,sharp=60)
def placket(s,y1=1.165,y0=.735,w=.026,n=6,k=.93,btn=0xf2efe8,x=0,snaps=False,edge=True):
    z=s.col0[1]; keep=s.col0; s.zone(z,k) if z<255 else None; s.line([(x,y0-.95),(x,y1-.95)],'T',0,.95,w,lift=.0030,step=.035); s.zone(z,.68) if z<255 else None; edge and s.line([(x+w*.5,y0-.95),(x+w*.5,y1-.95)],'T',0,.95,.0022,lift=.0034,step=.05); s.paint(btn); [s.button('T',x/.085,y,.0050 if not snaps else .0055,.0022,lift=.0030) for y in np.linspace(y1-.018,y0+.035,n)]; s.col0=keep
def pocket(s,x,y,w=.046,h=.052,flap=0,k=.90,base='T',th0=0,btn=None,point=.008,pleat=False,pen=None):
    z=s.col0[1]; keep=s.col0; s.zone(z,k) if z<255 else None; r=s.rad(base,th0,y); th=th0+x/r; s.patch([(-w/2,h/2),(-w/2,-h/2+point),(0,-h/2),(w/2,-h/2+point),(w/2,h/2)],base,th,y,lift=.0032,g=.05,edge=.0034); 
    if pleat: s.zone(z,k*.8) if z<255 else None; s.line([(0,-h/2+.004),(0,h/2)],base,th,y,.010,lift=.0045,step=0)
    s.zone(z,k*1.06) if z<255 else None
    if flap: s.patch([(-w/2-.002,h/2+.006),(-w/2-.002,h/2-flap),(0,h/2-flap-.006),(w/2+.002,h/2-flap),(w/2+.002,h/2+.006)],base,th,y,lift=.0058,g=.05,edge=.0030); s.zone(z,.62) if z<255 else None; s.line([(-w/2-.002,h/2-flap),(0,h/2-flap-.006),(w/2+.002,h/2-flap)],base,th,y,.0020,lift=.0063,step=0)
    else: s.zone(z,.66) if z<255 else None; s.line([(-w/2,h/2),(w/2,h/2)],base,th,y,.0030,lift=.0040,step=0)
    if btn is not None: s.paint(btn); s.button(base,th,y+h/2-max(flap,.012)+.002,.0046,.0020,lift=.0060)
    if pen is not None: s.paint(pen); P,N,I,W=s.at(base,[th+.012/r],y+h/2+.004); s.box((.005,.026,.004),(P[0]+N[0]*.007,N[0],(0,1,0)),at=(np.tile(I[0],(8,1)),np.tile(W[0],(8,1))))
    s.col0=keep
def cuffs(s,y=.712,h=.034,k=.95,btn=0xf2efe8,d=.0025):
    keep=s.col0; z=keep[1]
    for q in 'LR':
        th=np.linspace(-pi,pi,15)[:-1]; s.zone(z,k) if z<255 else None; R=[]; I=W=None
        for y_,o in((y+h+.001,-.001),(y+h,d+.0015),(y+.001,d+.001),(y,d-.001),(y+.004,-.005)): P,N,I,W=s.at('arm'+q,th,max(y_,y+.0022)); P=P+N*o; P[:,1]=y_; R.append(P)
        keep_h=s.hang; s.hang='arm'+q; s.loft(R,sharp=50,cover=False); s.hang=keep_h; s.paint(btn); s.button('arm'+q,(1 if q=='L' else -1)*2.3,y+h*.5,.0040,.0018,lift=d+.001)
    s.col0=keep
def yoke(s,k=.80,front=True,back=True,west=False,w=.0030):
    z=s.col0[1]; keep=s.col0; s.zone(z,k) if z<255 else None
    if west:
        for q in(1,-1): s.line([(q*.012,.040),(q*.026,-.004),(q*.046,.016),(q*.066,-.006),(q*.088,.030)],'T',0,1.10,w,step=0,lift=.0032)
        s.line([(-.105,.020),(-.055,-.004),(-.028,.010),(0,-.022),(.028,.010),(.055,-.004),(.105,.020)],'T',pi,1.09,w,step=0,lift=.0032)
    else:
        if back: s.line([(-.10,.0),(0,-.004),(.10,.0)],'T',pi,1.10,w)
        if front: [s.line([(q*.035,.004),(q*.095,-.004)],'T',0,1.135,w) for q in(1,-1)]
    s.col0=keep
def shirt(s,ys=.700,hem=.785,d=.0095,loose=.55,neck=None,col=True,n=7,btn=0xf2efe8,sl=.010,flare=0,y1=1.172,cuff=True,tuck=True,wav=0,**k):      # the plain button-up everything else is made from
    s.layer=.5 if tuck else s.layer; s.zone(0); sh=make_top(neck or neck_crew(R=.064,a=.006),ys=ys,hem=hem,d=(lambda y: d*ss(.775,.86,y)*.55+d*.45) if tuck else d,loose=loose,sl=sl,flare=flare,k=.16 if tuck else .06,wav=wav); s.sheet(sh); [s.lip(sh,l) for l in arm_loops(sh)]; 
    if not tuck: s.lip(sh,low_loop(sh))
    folds(s,ys=ys,seed=s.name); s.zone(0); placket(s,y1,hem+.004,n=n,btn=btn); s.zone(0)
    if cuff and ys<.8: cuffs(s,ys,.034,btn=btn); s.zone(0)
    if col: s.zone(0,1.03); collar(s); s.zone(0)
    return sh
@wear('buttonup','Button-up shirt')
def buttonup(s): shirt(s); yoke(s); pocket(s,.050,1.050)
@wear('buttonup_short','Short-sleeved shirt')
def buttonup_short(s): shirt(s,ys=.985,hem=.715,tuck=False,flare=.16,n=6,sl=.011); yoke(s); pocket(s,.050,1.050)
@wear('polo','Polo shirt')
def polo(s):
    s.zone(0); sh=make_top(neck_crew(R=.064,a=.006),ys=.995,hem=.715,d=.0105); s.sheet(sh); s.lip(sh,low_loop(sh)); folds(s,ys=.995,seed='polo'); s.zone(0); [ribs(s,sh,l,.016,dark=.84) for l in arm_loops(sh)]; placket(s,1.168,1.070,.024,3); s.zone(0,1.02); collar(s,fold=.026,tip=.034,h=.022)
@wear('jersey','Jersey')
def jersey(s,num='21',word='SAN ANTONIO'):
    s.zone(0); sh=make_top(neck_v(1.128,.80),ring=False,ys=.985,hem=.705,d=.0125,loose=.85,k=.05,flare=.22); s.sheet(sh); s.lip(sh,low_loop(sh)); folds(s,ys=.985,seed='j'); s.zone(1); ribs(s,sh,neck_loop(sh),.015,dark=1.); [ribs(s,sh,l,.013,dark=1.) for l in arm_loops(sh)]; [s.line([(u,y) for u in np.linspace(-pi,pi,30)],'T',0,.735,.007,rad=1,step=0) for y in(0,.014)]; s.words(num,'T',0,.985,.085,'block',.12); s.words(num,'T',pi,.965,.125,'block',.17); s.words(word,'T',0,1.062,.020,'block',.13)
@wear('tank','Tank top')
def tank(s):
    s.zone(0); sh=region('trunk').clip(neck_scoop(.074,.036)).clip(lambda c: (.122-np.abs(c.P[:,0])+.40*np.maximum(0,1.085-c.P[:,1]))*1.0).clip(lambda c: c.P[:,1]-.80); sh=loosen(sh,.0095,.6,.10,.009); sh=hang(sh,low_loop(sh),.715,.0095,k=.02).smooth(5,.5,.004); s.sheet(sh); L=[l for l in sh.loops()]; low=low_loop(sh); s.lip(sh,low); [ribs(s,sh,l,.011,dark=.86,up=.6) for l in L if len(l)!=len(low) or not (l==low).all()]; folds(s,sleeves=False,seed='tank')
@wear('sweater','Sweater',layer=3)
def sweater(s):
    s.zone(0); s.nz=.06; sh=make_top(neck_crew(R=.066,a=.008),ys=.704,hem=.715,d=.0150,loose=.85,k=.07,sl=.0145,hemd=.012); s.sheet(sh); ribs(s,sh,neck_loop(sh),.024,dark=.88,lift=.003); ribs(s,sh,low_loop(sh),.034,dark=.86,lift=.0015); [ribs(s,sh,l,.032,dark=.86) for l in arm_loops(sh)]; folds(s,ys=.70,seed='sw',c=.80); s.zone(0,.86)
    for y in(1.02,.985,.95): s.line([(u,.006*(1 if i%2 else -1)) for i,u in enumerate(np.linspace(-1.35,1.35,24))],'T',0,y,.0032,rad=1,step=0)
def hood(s,k=1.):      # a hood lying down on the shoulders
    keep=s.col0; z=keep[1]; s.zone(z,k); n=19; th=np.linspace(.62,TAU-.62,n); b=np.maximum(0,-np.cos(th)); g=lambda r,y,z0,bk,dn: np.stack([np.sin(th)*(r+bk*.6*b),y-dn*b-.030*np.maximum(0,np.cos(th)),np.cos(th)*(r+bk*b)+z0],1); s.loft([g(.066,1.190,-.018,.004,0.),g(.074,1.226,-.018,.016,.004),g(.090,1.232,-.020,.030,.010),g(.108,1.212,-.022,.034,.030),g(.112,1.180,-.022,.030,.058),g(.100,1.160,-.020,.020,.066)],closed=False,sharp=80,flip=True); s.zone(z,.62); s.loft([g(.066,1.190,-.018,.004,0.)-(0,.0,0),g(.070,1.205,-.018,.018,.022),g(.074,1.226,-.018,.016,.004)],closed=False,sharp=80,flip=True); s.col0=keep
@wear('hoodie','Hoodie',layer=4)
def hoodie(s,zip_=False):
    s.zone(0); s.nz=.04; sh=make_top(neck_crew(R=.064,a=.010),ys=.704,hem=.700,d=.0185,loose=.92,k=.04,sl=.0175,hemd=.015); s.sheet(sh); ribs(s,sh,low_loop(sh),.036,dark=.84,lift=.0015); [ribs(s,sh,l,.034,dark=.84) for l in arm_loops(sh)]; folds(s,ys=.70,seed='hd',c=.78); s.zone(0); hood(s); s.zone(0,.92); s.patch([(-.060,-.050),(.060,-.050),(.060,-.018),(.040,.038),(-.040,.038),(-.060,-.018)],'T',0,.800,lift=.0050,g=.04,edge=.004); s.zone(0,.64); [s.line([(q*.060,-.018),(q*.040,.038)],'T',0,.800,.0040,lift=.0062) for q in(1,-1)]; s.paint(0xe9e5da)
    for q in(1,-1): P,N,I,W=s.at('T',[q*.22,q*.24,q*.23,q*.26],[1.150,1.115,1.080,1.050]); s.tube([P[i]+N[i]*.006 for i in range(4)],.0026,5)
@wear('scrubtop','Scrub top')
def scrubtop(s):
    s.zone(0); sh=make_top(neck_v(1.105,.62,.068),ring=False,ys=.985,hem=.695,d=.0130,loose=.95,k=.03,flare=.22,sl=.0125); s.sheet(sh); s.lip(sh,low_loop(sh)); ribs(s,sh,neck_loop(sh),.014,dark=.80); [s.lip(sh,l) for l in arm_loops(sh)]; folds(s,ys=.985,seed='sc'); s.zone(0); pocket(s,.052,1.035,.050,.054,pen=0x22242a); [pocket(s,q*.062,.760,.056,.056) for q in(1,-1)]; s.zone(0,.76); s.line([(u,0) for u in np.linspace(-pi,pi,30)],'T',0,.707,.0028,rad=1,step=0)
@wear('blouse','Blouse')
def blouse(s):
    s.zone(0); sh=make_top(neck_v(1.118,.55,.064),ring=False,ys=.706,hem=.785,d=lambda y:.011*ss(.775,.88,y)*.6+.0045,loose=.55,k=.12,sl=.012,puff=.012); s.sheet(sh); [ribs(s,sh,l,.030,dark=.92) for l in arm_loops(sh)]; folds(s,ys=.70,seed='bl',c=.80); s.zone(0); ribs(s,sh,neck_loop(sh),.013,dark=.88); s.zone(0,1.05)
    c=np.array(s.at('T',[0.],1.112)[0][0])+(0,0,.010)
    for q in(1,-1): s.loft([[c+(q*x,y+dy,.004+.004*math.sin(pi*u)) for dy in(.010,.0,-.010)] for u,x,y in((0,.004,0),(.35,.026,.008),(.7,.036,.002),(1,.030,-.006))],closed=False,sharp=80,cover=False); s.loft([[c+(q*(x+w),y,z) for w in(-.006,.006)] for x,y,z in((.003,0,.004),(.010,-.032,.002),(.014,-.070,-.002))],closed=False,sharp=80,cover=False); s.loft([[c+(q*(x-w),y,z) for w in(-.006,.006)] for x,y,z in((.003,0,.003),(.010,-.032,.001),(.014,-.070,-.003))],closed=False,sharp=80,cover=False)
    s.zone(0,.84); s.box((.014,.016,.012),(c+(0,0,.004),(0,0,1.),(0,1,0)),bevel=.004); s.zone(0,.75); s.line([(0,-.02),(0,-.32)],'T',0,1.112,.0026)
@wear('guayabera','Guayabera')
def guayabera(s):
    shirt(s,ys=.985,hem=.680,tuck=False,flare=.18,n=6,sl=.0115,loose=.95,d=.0115); 
    for q in(1,-1):
        s.zone(0,.84); [s.line([(q*(.044+.0065*i),y-.95) for y in np.linspace(.69,1.135,12)],'T',0,.95,.0024,step=0,lift=.0026) for i in range(3)]; s.zone(0); pocket(s,q*.054,1.052,.044,.048,flap=.014,btn=0xf2efe8); pocket(s,q*.060,.775,.048,.052,flap=.014,btn=0xf2efe8)
    s.zone(0,.84); [s.line([(.0065*i,y-.95) for y in np.linspace(.69,1.12,12)],'T',pi,.95,.0024,step=0) for i in(-4,-3,-2,2,3,4)]
@wear('westernshirt','Western shirt')
def westernshirt(s):
    shirt(s,btn=0xf6f2e6,n=7); s.zone(1,.9); yoke(s,k=1.,west=True,w=.0042); s.zone(0); [pocket(s,q*.050,1.040,.046,.050,flap=.016,btn=0xf6f2e6) for q in(1,-1)]
def plaid(s,sh,c1=.62,c2=1.30,step=.050):      # checks: the cloth cut along its lines, so that they stay sharp
    parts=[(sh,1.)]; 
    def bands(L,f,w,k):
        o=[]
        for q,v in L:
            a=f(q); g=np.abs(((a/step+.5)%1)-.5)*step; 
            A,Bb=q.clip(w/2-g,both=True) if len(q.F) else (q,None); 
            if len(A.F): o.append((A,v))
            if Bb is not None and len(Bb.F): o.append((Bb,v*k))
        return o
    return parts
@wear('flannel','Plaid shirt')
def flannel(s):
    sh=shirt(s,btn=0x3a3632); z=0
    for k,(w,v,z_) in enumerate(((.017,.60,0),(.0035,1.,1))):
        s.zone(z_,v)
        for y in np.arange(.80,1.13,.052): s.line([(u,0) for u in np.linspace(-pi,pi,34)],'T',0,y+(.026 if k else 0),w,rad=1,step=0,lift=.0010+.0004*k)
        for i in range(12): a=TAU*(i+.5*k)/12+.26; s.line([(0,y-.95) for y in np.linspace(.79,1.125,12)],'T',a,.95,w,step=0,lift=.0012+.0004*k)
        for q in 'LR':
            for y in np.arange(.76,1.06,.052): s.line([(u,0) for u in np.linspace(-pi,pi,14)],'arm'+q,0,y+(.026 if k else 0),w,rad=1,step=0,lift=.0010+.0004*k)
            for i in range(4): a=TAU*(i+.5*k)/4+.4; s.line([(0,y-.9) for y in np.linspace(.75,1.06,10)],'arm'+q,a,.9,w,step=0,lift=.0012+.0004*k)
    s.zone(0); [pocket(s,q*.050,1.045,.046,.050,flap=.014,btn=0x3a3632) for q in(1,-1)]
@wear('workshirt','Work shirt')
def workshirt(s,name=None):
    shirt(s,ys=.985,flare=.14,n=6,btn=0x3a3632,sl=.011); yoke(s); [pocket(s,q*.050,1.040,.050,.056,flap=.015,btn=0x3a3632) for q in(1,-1)]; s.paint(0xf2efe8); s.patch(rrect(.044,.018,.006,2),'T',-.62,1.082,lift=.0068,g=1); s.paint(0x8c2f2c); s.line([(-.014,.0),(-.006,.003),(.002,-.003),(.010,.003),(.015,0)],'T',-.62,1.082,.0026,lift=.0078,step=0); s.zone(1); s.patch(rrect(.044,.018,.004,1),'T',.62,1.082,lift=.0068,g=1)
@wear('uniformshirt','Uniform shirt')
def uniformshirt(s):
    shirt(s,ys=.985,flare=.12,n=6,btn=0xc9ccd0,sl=.011); [pocket(s,q*.050,1.040,.050,.054,flap=.016,btn=0xc9ccd0,pleat=True) for q in(1,-1)]; s.zone(0,.88)
    for q,sd in((1,'L'),(-1,'R')):
        P,N,I,W=s.hit(np.array([[q*x,1.40,-.012] for x in(.075,.100,.125,.150)]),np.tile((0,-1.,0),(4,1)),far=False); s.ribbon3([(P[i],N[i],I[i],W[i]) for i in range(4)],.024,.0035); s.paint(0xc9ccd0); s.disc(P[0]+N[0]*.005,N[0],.0045,.002,7,I[0],W[0]); s.zone(0,.88); s.paint(0x2a4a86); s.patch([(-.016,.018),(-.016,-.006),(0,-.020),(.016,-.006),(.016,.018)],'arm'+sd,q*pi/2,1.075,lift=.0026,g=1); s.paint(0xe3b341); s.patch([(.008*math.sin(TAU*i/10)*(1 if i%2==0 else .42),.001+.008*math.cos(TAU*i/10)*(1 if i%2==0 else .42)) for i in range(10)],'arm'+sd,q*pi/2,1.075,lift=.0036,g=1); s.zone(0,.88)
@wear('chefcoat','Chef coat')
def chefcoat(s):
    s.zone(0); sh=make_top(neck_crew(R=.062,a=.004),ys=.760,hem=.690,d=.0135,loose=.9,k=.04,sl=.0130); s.sheet(sh); s.lip(sh,low_loop(sh)); folds(s,ys=.76,seed='ch'); [ribs(s,sh,l,.036,dark=.95,lift=.004) for l in arm_loops(sh)]; s.zone(0,1.03); stand(s,h=.026); s.zone(0,.72); s.line([(.052,.165),(.040,.02),(.034,-.25)],'T',0,.95,.0030); s.paint(0x22242a); [s.button('T',q*x,y,.0062,.0030) for y,x in((1.10,.52),(1.05,.46),(1.00,.42),(.95,.40)) for q in(1,-1)]
@wear('smock','Smock',layer=4)
def smock(s):
    s.zone(0); sh=make_top(neck_v(1.13,.45,.066),ring=False,ys=.95,hem=.640,d=.0165,loose=1.,k=.0,flare=.26,sl=.014,flh=.012,wav=.02); s.sheet(sh); s.lip(sh,low_loop(sh)); ribs(s,sh,neck_loop(sh),.014,dark=.7); [s.lip(sh,l) for l in arm_loops(sh)]; folds(s,ys=.95,seed='sm'); s.zone(0,.7); s.line([(0,.16),(0,-.30)],'T',0,.95,.0032); s.zone(0); [pocket(s,q*.066,.755,.060,.064) for q in(1,-1)]; s.paint(0xc9ccd0); [s.button('T',.10,y,.0040,.0018) for y in(1.08,1.0,.92,.84,.76)]
# ---- patches of another colour: camouflage
def camo(s,sh,dark=.62,light=1.28,seed=1,f=17.):
    vn=vnormals(sh.P,sh.F); q=sh; L=[()]*len(sh.F)
    for i,t in enumerate((.06,.13)): q,L=q.split(nz(q.P*(1,1.45,1),f*(1+.25*i),(seed+i*5.1,2.3+i*7,1.7))-t,L)
    T=cKDTree(sh.P); d,i=T.query(q.P,k=3); w=1/(d+1e-5); N=(vn[i]*w[:,:,None]).sum(1); N/=np.linalg.norm(N,axis=1)[:,None]; k=dict(J=q.J,jw=q.jw,cw=q.cw) if hasattr(q,'J') else {}; L=np.array(L); lab=np.where(L[:,0],1,np.where(L[:,1],2,0))
    for c in(0,1,2):
        s.zone(0,[1.,1.,dark][c]) if c!=1 else s.zone(1); m=lab==c; u,inv=np.unique(q.F[m],return_inverse=True); s.add(q.P[u],inv.reshape(-1,3),q.I[u],q.W[u],N=N[u],**{a_:b_[u] for a_,b_ in k.items()})
    s.last=s.tg=sh
@wear('camo','Camouflage blouse')
def camotop(s):
    s.zone(0); sh=make_top(neck_crew(R=.063,a=.006),ys=.702,hem=.690,d=.0125,loose=.9,k=.05,sl=.0125); camo(s,sh); s.zone(0,.7); s.lip(sh,low_loop(sh)); s.zone(0,.92); stand(s,h=.024); s.zone(0,.72); s.line([(0,.20),(0,-.25)],'T',0,.95,.0030); s.zone(0,.92); [pocket(s,q*.052,1.040,.054,.056,flap=.016) for q in(1,-1)]; s.zone(0,.9); cuffs(s,.702,.030,btn=0x4a4838); s.paint(0x3a3a2c); s.patch(rrect(.050,.012,.002,1),'T',.60,1.082,lift=.0045,g=1); s.patch(rrect(.050,.012,.002,1),'T',-.60,1.082,lift=.0045,g=1); folds(s,ys=.70,seed='ca')
# ------------------------------------------------------------------ more trousers
def belt(s,sh,c=0x2a1c14,buck=0xc9ccd0,y=.794,h=.020,big=False,d=.0062):
    s.target(sh); th=np.linspace(-pi,pi,27)[:-1]; R=[]; s.paint(c)
    for dy,o in((-h/2-.001,.001),(-h/2,d),(h/2,d),(h/2+.001,.0015)): P,N,I,W=s.at('T',th,min(y+dy,.804)); P=P+N*o; P[:,1]=y+dy; R.append(P)
    s.loft(R,sharp=50,cover=False); P,N,I,W=s.at('T',[0.],y); c0=P[0]+N[0]*(d+.0015); t=(np.tile(I[0],(60,1)),np.tile(W[0],(60,1))); s.paint(buck)
    if big: s.disc2(c0,N[0],.021,.015,.004); s.paint(0xc89a3a); s.disc2(c0+N[0]*.004,N[0],.012,.008,.002)
    else: s.box((.026,.022,.004),(c0,N[0],(0,1,0)),bevel=.003); s.paint(c); s.box((.016,.013,.0046),(c0,N[0],(0,1,0)),bevel=.001)
def disc2(s,c,nrm,rx,ry,h,n=14):
    z=nrm/np.linalg.norm(nrm); x=np.cross((0,1,0),z); x/=np.linalg.norm(x); y_=np.cross(z,x); A=np.linspace(0,TAU,n+1)[:-1]; R=lambda k,d:[c+x*math.cos(a)*rx*k+y_*math.sin(a)*ry*k+z*d for a in A]; V=np.array(R(1,0)+R(.88,h)+[c+z*h*1.3]); F=[t for i in range(n) for j in[(i+1)%n] for t in((i,j,n+j),(i,n+j,n+i),(n+i,n+j,2*n))]; s.add(V,F,sharp=45,cover=False)
Wear.disc2=disc2
def crease(s,k=1.16):
    z=s.col0[1]; keep=s.col0; s.zone(z,k); [s.line([(0,y-.4) for y in np.linspace(.62,.07,10)],'leg'+q,0,.4,.0026,step=0,lift=.0016) for q in 'LR']; s.zone(z,k*.98); [s.line([(0,y-.4) for y in np.linspace(.60,.07,10)],'leg'+q,pi,.4,.0022,step=0,lift=.0014) for q in 'LR']; s.col0=keep
def pants(s,hem=.055,d=.0085,wide=.014,shin=.010,flare=0,band=True,kn=True,**k):
    s.zone(0); sh=make_legs(hem,d,wide,shin,flare,**k); s.sheet(sh); band and waistband(s,sh); [s.lip(sh,l) for l in leg_loops(sh)]; s.zone(0); kn and knees(s,hem,seed=s.name); s.zone(0); return sh
@wear('slacks','Slacks','legs',1)
def slacks(s): sh=pants(s,wide=.016,shin=.012); fly(s); s.zone(0); pockets(s,style='slash'); s.zone(0); crease(s); belt(s,sh)
@wear('jeans_belt','Jeans and a buckle','legs',1)
def jeans_belt(s): jeans(s,hem=.050,flare=.010); belt(s,s.tg,0x4a2a18,0xc9ccd0,big=True)
@wear('jeans_slim','Slim jeans','legs',1)
def jeans_slim(s): jeans(s,hem=.070,d=.0065,wide=-.002,shin=.000)
@wear('leggings','Leggings','legs',1)
def leggings(s): pants(s,hem=.078,d=.0042,wide=-.012,shin=-.006,sm=2); s.zone(0,.8); [s.line([(0,y-.4) for y in np.linspace(.76,.10,12)],'leg'+q,(1 if q=='L' else -1)*pi/2,.4,.0024,step=0) for q in 'LR'] if 0 else None
@wear('trackpants','Track pants','legs',1)
def trackpants(s):
    pants(s,hem=.062,d=.0100,wide=.016,shin=.006); s.zone(1); [ [s.line([(u,y-.4) for y in np.linspace(.60,.075,11)],'leg'+q,(1 if q=='L' else -1)*pi/2,.4,.0065,step=0,lift=.0020) for u in(-.007,.007)] for q in 'LR']; [ [s.line([(u,y-.70) for y in np.linspace(.60,.775,5)],'T',(1 if q=='L' else -1)*pi/2,.70,.0065,step=0,lift=.0020) for u in(-.007,.007)] for q in 'LR']; s.paint(0xe9e5da); [s.line([(x,-.024),(x*2.2,-.080)],'T',0,.800,.0042,lift=.004,step=0) for x in(.006,-.006)]
@wear('pajamas','Pajama bottoms','legs',1)
def pajamas(s):
    pants(s,hem=.060,d=.0110,wide=.022,shin=.012); s.zone(0,.72)
    for y in np.arange(.10,.60,.045): [s.line([(u,0) for u in np.linspace(-pi,pi,15)],'leg'+q,0,y,.0040,rad=1,step=0) for q in 'LR']
    for a in(.5,1.57,2.6,-.5,-1.57,-2.6): [s.line([(0,y-.4) for y in np.linspace(.60,.075,9)],'leg'+q,a,.4,.0040,step=0) for q in 'LR']
    s.paint(0xe9e5da); [s.line([(x,-.024),(x*2.2,-.070)],'T',0,.800,.0042,lift=.004,step=0) for x in(.006,-.006)]
@wear('scrubpants','Scrub pants','legs',1)
def scrubpants(s): pants(s,d=.0105,wide=.022,shin=.016); s.zone(0); pocket(s,.0,.46,.05,.055,base='legL',th0=pi/2); s.zone(0,.74); seams(s,.055,out=False); s.paint(0xe9e5da); [s.line([(x,-.024),(x*2.4,-.070)],'T',0,.800,.0042,lift=.004,step=0) for x in(.006,-.006)]
def cargo(s): 
    for q,sd in((1,'L'),(-1,'R')): s.zone(0,.95); pocket(s,0,.455,.062,.074,flap=.018,base='leg'+sd,th0=q*pi/2,btn=0x3a3632)
@wear('workpants','Work pants','legs',1)
def workpants(s): sh=pants(s,wide=.016,shin=.014); fly(s); s.zone(0); pockets(s,style='slash'); seams(s,.055); cargo(s); s.zone(0,.86); [s.patch(rrect(.056,.10,.006,1),'leg'+q,0,.385,lift=.0032,g=.03,edge=.003) for q in 'LR']; belt(s,sh,0x3a2a1c)
@wear('uniformpants','Uniform pants','legs',1)
def uniformpants(s): sh=pants(s,wide=.016,shin=.012); fly(s); s.zone(0); pockets(s,style='slash'); s.zone(0); cargo(s); crease(s); belt(s,sh,0x15161a,0x15161a,h=.024)
@wear('uniformpants_stripe','Uniform pants with a stripe','legs',1)
def uniformpants_stripe(s): sh=pants(s,wide=.016,shin=.012); fly(s); s.zone(0); pockets(s,style='slash'); s.zone(1); [s.line([(0,y-.4) for y in np.linspace(.60,.07,10)],'leg'+q,(1 if q=='L' else -1)*pi/2,.4,.012,step=0) for q in 'LR']; [s.line([(0,y-.70) for y in np.linspace(.60,.775,5)],'T',q*pi/2,.70,.012,step=0) for q in(1,-1)]; belt(s,sh,0x15161a,0xc9ccd0,h=.022)
@wear('camopants','Camouflage trousers','legs',1)
def camopants(s): s.zone(0); sh=make_legs(.050,.0095,.018,.012); camo(s,sh,seed=9); s.zone(0,.9); waistband(s,sh); s.zone(0,.7); [s.lip(sh,l) for l in leg_loops(sh)]; cargo(s); knees(s,.05,seed=4); belt(s,sh,0x5a5038,0x3a3a2c)
@wear('checks','Kitchen checks','legs',1)
def checks(s):
    s.paint(0xe9e7e0); sh=make_legs(.055,.0105,.022,.014); s.sheet(sh); waistband(s,sh); [s.lip(sh,l) for l in leg_loops(sh)]; s.zone(0,1.); V=[]; F=[]; I=[]; W=[]; N=[]; n=14
    for q in 'LR':
        for i,y in enumerate(np.arange(.078,.612,.025)):
            a=(np.arange(n)+.5*0)/n*TAU+(i%2)*TAU/n/2; h=TAU/n/4
            try: P,Nn,I_,W_=s.at('leg'+q,np.concatenate([a-h,a+h,a+h,a-h]),np.concatenate([np.full(2*n,y),np.full(2*n,y+.0125)]))
            except ValueError: continue
            o=len(V); 
            for j in range(n):
                k=[j,j+n,j+2*n,j+3*n]; Q=P[k]
                if np.linalg.norm(Q[0]-Q[1])>.045 or np.linalg.norm(Q[1]-Q[2])>.030: continue
                m=len(V); V+=list(Q+Nn[k]*.0018); I+=list(I_[k]); W+=list(W_[k]); N+=list(Nn[k]); F+=[(m,m+1,m+2),(m,m+2,m+3)]
    s.add(np.array(V),np.array(F),np.array(I),np.array(W),N=np.array(N),cover=False,flat=True); s.zone(0,.9)
@wear('shorts','Shorts','legs',1)
def shorts(s): sh=pants(s,hem=.425,d=.0100,wide=.016,shin=.010,kn=False); fly(s); s.zone(0); pockets(s); s.zone(0,.76); [s.line([(u,0) for u in np.linspace(-pi,pi,15)],'leg'+q,0,.440,.0028,rad=1,step=0) for q in 'LR']; [s.fold('leg'+q,a,.56,.06,(1 if q=='L' else -1)*b) for q in 'LR' for a,b in((.4,.5),(-.5,-.3),(pi,.4))]; belt(s,sh,0x5a3a24)
@wear('sportshorts','Sport shorts','legs',1)
def sportshorts(s): pants(s,hem=.445,d=.0125,wide=.026,shin=.018,kn=False); s.zone(1); [s.line([(0,y-.53) for y in np.linspace(.615,.45,5)],'leg'+q,(1 if q=='L' else -1)*pi/2,.53,.016,step=0) for q in 'LR']; [s.line([(u,0) for u in np.linspace(-pi,pi,15)],'leg'+q,0,.456,.007,rad=1,step=0) for q in 'LR']
@wear('swimtrunks','Swim trunks','legs',1)
def swimtrunks(s): pants(s,hem=.455,d=.0100,wide=.018,shin=.012,kn=False); s.zone(1); r_=rnd('swim'); [s.patch([(r_.uniform(.8,1.1)*.018*math.sin(a)*(1 if i%2 else .55),.018*math.cos(a)*(1 if i%2 else .55)) for i,a in enumerate(np.linspace(0,TAU,11)[:-1])],'leg'+q,a0,y,lift=.0018,g=.02) for q in 'LR' for a0,y in((.4,.56),(1.9,.50),(-1.2,.53),(3.1,.57))]; s.paint(0xe9e5da); [s.line([(x,-.024),(x*2.4,-.070)],'T',0,.800,.0042,lift=.004,step=0) for x in(.006,-.006)]
# ------------------------------------------------------------------ skirts and dresses
def skirtsheet(y0=.806,hem=.40,d=.008,flare=.03,wav=.0,fold=9,rows=6,leg=.62,cl=.45,k=0.,top=None):
    sh=region('low').clip(lambda s: y0-s.P[:,1]).clip(lambda s: s.P[:,1]-.775); sh.P=sh.P+sh.SN*(d*.8); sh=hang(sh,low_loop(sh),hem,d,flare,wav,fold,rows,leg,cl,k=k); return sh.smooth(2,.4,.004)
@wear('skirt','Skirt','legs',1)
def skirt_(s): s.zone(0); sh=skirtsheet(hem=.385,flare=.012,d=.0085,cl=.25,leg=.66); s.sheet(sh); waistband(s,sh); s.lip(sh,low_loop(sh)); s.zone(0,.8); s.line([(0,-.02),(0,-.38)],'T',pi,.80,.0024); [s.fold('T',a,.60,.10,b) for a,b in((.7,1.3),(-.7,1.8),(2.4,1.5))]
@wear('skirt_flared','Flared skirt','legs',1)
def skirt_flared(s): s.zone(0); sh=skirtsheet(hem=.36,flare=.105,wav=.05,fold=9,rows=7,cl=.6,leg=.5); s.sheet(sh); waistband(s,sh); s.lip(sh,low_loop(sh)); s.zone(1); s.line([(u,0) for u in np.linspace(-pi,pi,40)],'T',0,.385,.012,rad=1,step=0)
@wear('skirt_long','Long skirt','legs',1)
def skirt_long(s): s.zone(0); sh=skirtsheet(hem=.13,flare=.095,wav=.045,fold=8,rows=9,cl=.5,leg=.86); s.sheet(sh); waistband(s,sh); s.lip(sh,low_loop(sh))
def dress(s,neck,ys,hem,flare,wav=0,fold=9,rows=8,sl=.010,d=.0085,ring=True,sleeveless=False,leg=.6,cl=.5,waist=.835,loose=.25,puff=0):      # one piece from the shoulders to the hem
    s.zone(0); s.slot='gown'; s.layer=2
    if sleeveless: sh=region('trunk').clip(neck).clip(lambda c: (.120-np.abs(c.P[:,0])+.42*np.maximum(0,1.085-c.P[:,1])))
    else: sh=region('top').clip(neck).clip(lambda c: np.where(c.arm>.35,c.P[:,1]-ys,9.))
    sh=sh.clip(lambda c: c.P[:,1]-waist+(c.arm>.35)*9.) if not sleeveless else sh.clip(lambda c: c.P[:,1]-waist); sh=loosen(sh,d,loose,.20,sl,.10,ys,puff); l=low_loop(sh); sh=hang(sh,l,hem,d,flare,wav,fold,rows,leg,cl,k=.0); 
    if ring is not None and not sleeveless: sh=neckring(sh,on=ring)
    s.neck=[1.186,.03] if ring else [1.176,.10]; sh=sh.smooth(3,.45,.004); s.sheet(sh); s.lip(sh,low_loop(sh)); return sh
def sash(s,y=.835,h=.022,k=.72,z=0,d=.0035): s.zone(z,k); s.line([(u,0) for u in np.linspace(-pi,pi,34)],'T',0,y,h,rad=1,step=0,lift=d)
@wear('dress_long','Long dress','gown')
def dress_long(s): sh=dress(s,neck_scoop(.072,.020),.99,.14,.095,.045,8,10,sl=.0105,ring=None,leg=.86); s.zone(0); [ribs(s,sh,l,.012,dark=.84) for l in arm_loops(sh)]; ribs(s,sh,neck_loop(sh),.012,dark=.84); sash(s); folds(s,ys=1.,seed='dl'); [s.fold('T',a,.60,.16,1.57+b,w=.007) for a,b in((.5,.1),(-.6,-.1),(1.4,.12),(-1.5,-.1),(2.6,.05),(3.5,0))]
@wear('sundress','Sundress','gown')
def sundress(s):
    sh=dress(s,neck_scoop(.080,.040),1.,.33,.090,.05,9,8,sleeveless=True,ring=None); low=low_loop(sh); s.zone(0); [ribs(s,sh,l,.010,dark=.84,up=.6) for l in sh.loops() if len(l)!=len(low) or not (l==low).all()]; sash(s,z=1,k=1.); s.zone(1); r_=rnd('sun')
    for i in range(34):      # flowers all over
        a=r_.uniform(-pi,pi); y=r_.uniform(.36,1.03); c=[]; q=r_.uniform(.010,.016)
        try: s.patch([(q*(1 if j%2 else .5)*math.sin(t),q*(1 if j%2 else .5)*math.cos(t)) for j,t in enumerate(np.linspace(0,TAU,11)[:-1])],'T',a,y,lift=.0020,g=1)
        except ValueError: pass
@wear('uniformdress','Uniform dress','gown')
def uniformdress(s): sh=dress(s,neck_crew(R=.064,a=.006),.99,.40,.030,.0,9,7,sl=.0105); s.zone(0); placket(s,1.168,.44,.024,9); s.zone(1); [ribs(s,sh,l,.018,dark=1.) for l in arm_loops(sh)]; collar(s,fold=.028,tip=.040); s.zone(1); [pocket(s,q*.058,.70,.054,.058) for q in(1,-1)]; sash(s,z=1,k=1.); folds(s,ys=1.,seed='ud')
@wear('gown','Evening gown','gown')
def gown(s): sh=dress(s,neck_scoop(.090,.044),1.,.045,.110,.05,7,12,sleeveless=True,ring=None,cl=.5,leg=.90); low=low_loop(sh); s.zone(1); [ribs(s,sh,l,.012,dark=1.,up=.6) for l in sh.loops() if len(l)!=len(low) or not (l==low).all()]; sash(s,z=1,k=1.,h=.030)
@wear('fiestadress','Fiesta dress','gown')
def fiestadress(s):      # white, tiered, flowers sewn along the yoke
    sh=dress(s,neck_crew(R=.080,a=.006),1.02,.22,.150,.06,10,10,ring=None,puff=.02,sl=.014,leg=.78); s.zone(0); [ribs(s,sh,l,.012,dark=.9) for l in arm_loops(sh)]; ribs(s,sh,neck_loop(sh),.014,dark=.9); cs=(0xd8322e,0xf0b428,0x2f9a58,0xe0588c,0x2f7fc0,0xf07a2a)
    for k,(y,n) in enumerate(((1.115,9),(.62,16),(.40,20),(.25,24))):
        s.paint(cs[k]); s.line([(u,0) for u in np.linspace(-pi if k else -1.2,pi if k else 1.2,40)],'T',0,y,.010 if k else .006,rad=1,step=0,lift=.003)
        for i in range(n):
            a=(i+.5)/n*TAU-pi if k else lerp(-1.1,1.1,i/(n-1)); s.paint(cs[(i+k)%6])
            try: s.patch([(.013*(1 if j%2 else .6)*math.sin(t),.013*(1 if j%2 else .6)*math.cos(t)) for j,t in enumerate(np.linspace(0,TAU,13)[:-1])],'T',a,y+.022 if k else y-.028,lift=.004,g=1); s.paint(0xf6e6a0); s.button('T',a,y+.022 if k else y-.028,.004,.001,lift=.0045,n=6)
            except ValueError: pass
@wear('robe','Judge\'s robe','gown',4)
def robe(s): sh=dress(s,neck_v(1.12,.36,.066),.735,.11,.070,.035,8,12,sl=.026,d=.016,ring=False,waist=.90,loose=1.,leg=.88); s.layer=4; s.zone(0,.72); s.line([(0,.17),(0,-.75)],'T',0,.95,.0035); [s.lip(sh,l) for l in arm_loops(sh)]; ribs(s,sh,neck_loop(sh),.016,dark=.8); folds(s,ys=.74,seed='rb')
# ------------------------------------------------------------------ more shoes
def shoes(s,fn): [fn(q,sd) for q,sd in((1,'L'),(-1,'R'))]
def shaft(s,sd,top,d,z=0,k=1.,flare=.004,bot=.075,cut=None,n=15,rows=4):      # the leg of a boot
    s.zone(z,k) if z is not None else None; sh=region('low').clip(lambda c: c.P[:,0]*(1 if sd=='L' else -1)).clip(lambda c: c.P[:,1]-bot).clip(cut or (lambda c: top-c.P[:,1])); u=np.clip((sh.P[:,1]-bot)/(top-bot),0,1); sh.P=sh.P+sh.SN*(d+flare*u)[:,None]; sh=sh.smooth(4,.5,.004); s.sheet(sh); return sh
@wear('boots_work','Work boots','feet',2)
def boots_work(s,top=.185,col=0x2a2420):
    def f(q,sd):
        s.zone(0); up=shoe_upper(.088,.0095,.005).clip(lambda c: c.P[:,0]*q); s.sheet(up); sh=shaft(s,sd,top,.0115,0,1.,.004,.072); l=max(sh.loops(),key=lambda l: sh.P[l][:,1].mean()); ribs(s,sh,l,.016,dark=.72,lift=.004); s.zone(0); sole(s,sd,.0120,.024,.010,col); s.paint(0xc89a5a); s.target(up); s.hang='foot'; [s.ribbon3([up_hit(s,up,q*.076+dx,z+.005*(1 if dx>0 else -1)) for dx in(-.020,-.007,.007,.020)],.0058,.0024) for z in(.050,.068,.086)]; s.hang=None; s.target(sh); [s.line([(-.020,-.004),(0,.0),(.020,.004)],'leg'+sd,0,y,.0056,lift=.0030,step=0) for y in np.linspace(.105,top-.018,4)]
    shoes(s,f)
@wear('boots_combat','Combat boots','feet',2)
def boots_combat(s): boots_work(s,top=.215,col=0x1c1c1e)
@wear('boots_cowboy','Cowboy boots','feet',0)
def boots_cowboy(s):
    def f(q,sd):
        s.zone(0); up=region('feet').clip(lambda c: .090-c.P[:,1]).clip(lambda c: c.P[:,0]*q); z=up.P[:,2]; t=ss(.05,.17,z); up.P=up.P+up.SN*.0085; up.P[:,0]=q*.076+(up.P[:,0]-q*.076)*(1-.26*t); up.P[:,2]+=.016*t; up.P[:,1]=np.maximum(up.P[:,1],.004); up=up.smooth(4,.5,.002); s.sheet(up); sh=shaft(s,sd,.31,.0115,0,1.,.012,.074,cut=lambda c: .300+.030*np.cos(2*(np.arctan2(c.P[:,0]-q*.076,c.P[:,2])-pi/2))-c.P[:,1]); l=max(sh.loops(),key=lambda l: sh.P[l][:,1].mean()); ribs(s,sh,l,.010,dark=.70,lift=.003); s.target(sh); s.zone(1); 
        for a in(0,pi): [s.line([(e*.004,-.055),(e*.020,-.020),(e*.010,.012),(e*.024,.045),(e*.006,.080)],'leg'+sd,a,.20,.0030,lift=.0018,step=0) for e in(1,-1)]
        s.zone(1); s.target(up); [s.ribbon3([up_hit(s,up,q*.076+dx*.9,z) for dx,z in((-.022,.115),(-.008,.128),(.0,.118),(.008,.128),(.022,.115))],.0030,.0018)]
        L=foot_out(sd,.0105); L[:,0]=q*.076+(L[:,0]-q*.076)*(1-.26*ss(.05,.17,L[:,1])); L[:,1]+=.016*ss(.05,.17,L[:,1]); c=L.mean(0); s.paint(0x2a1c14); n=len(L); foot=JO.index('foot'+sd); r=lambda k,y: [(c[0]+(p[0]-c[0])*k,y,c[1]+(p[1]-c[1])*k) for p in L]; s.loft([r(.97,.008),r(1.02,.010),r(1.02,.016),r(.9,.017)],sharp=45,J=np.tile([foot,foot],(4*n,1)),jw=np.zeros(4*n)); H=[(q*.076+.026*math.cos(a),-.045+.026*math.sin(a)) for a in np.linspace(0,TAU,13)[:-1]]; s.loft([[(x,0,z) for x,z in H],[(q*.076+(x-q*.076)*1.12,.030,-.045+(z+.045)*1.12) for x,z in H]],sharp=40,J=np.tile([foot,foot],(24,1)),jw=np.zeros(24),flip=False)
    shoes(s,f)
@wear('dressshoes','Dress shoes','feet',1)
def dressshoes(s):
    def f(q,sd):
        s.zone(0); up=shoe_upper(lambda c: .064+.022*ss(.03,-.05,c.P[:,2]),.0070,.003).clip(lambda c: c.P[:,0]*q); s.sheet(up); s.tone(lambda P,N: 1+.5*np.exp(-((P[:,2]-.145)/.03)**2)*np.exp(-((P[:,1]-.05)/.016)**2)); l=max(up.loops(),key=lambda l: up.P[l][:,1].mean()); ribs(s,up,l,.007,dark=.6,lift=.002); s.zone(0,.62); s.ribbon3([up_hit(s,up,q*.076+dx,.118+.010*(dx/.03)**2) for dx in(-.030,-.015,0,.015,.030)],.0030,.0016); s.paint(0x17120e); [s.ribbon3([up_hit(s,up,q*.076+dx,z) for dx in(-.012,0,.012)],.0036,.0022) for z in(.060,.074,.088)]; sole(s,sd,.0075,.012,.008,0x17120e)
    shoes(s,f)
@wear('flats','Flats','feet',1)
def flats(s):
    def f(q,sd): s.zone(0); up=shoe_upper(lambda c: .036+.024*ss(.07,.11,c.P[:,2])+.022*ss(-.02,-.06,c.P[:,2]),.0055,.002).clip(lambda c: c.P[:,0]*q); s.sheet(up); l=max(up.loops(),key=lambda l: up.P[l][:,1].mean()); ribs(s,up,l,.006,dark=.7,lift=.0016); sole(s,sd,.0050,.008,.004,0x2a2018)
    shoes(s,f)
@wear('heels','Heels','feet',1)
def heels(s):
    def f(q,sd): s.zone(0); up=shoe_upper(lambda c: .036+.024*ss(.07,.11,c.P[:,2])+.026*ss(-.02,-.06,c.P[:,2]),.0055,.002).clip(lambda c: c.P[:,0]*q); s.sheet(up); l=max(up.loops(),key=lambda l: up.P[l][:,1].mean()); ribs(s,up,l,.006,dark=.7,lift=.0016); sole(s,sd,.0048,.008,.010,0x2a2018); foot=JO.index('foot'+sd); H=[(math.cos(a),math.sin(a)) for a in np.linspace(0,TAU,9)[:-1]]; s.zone(0,.8); s.loft([[(q*.076+x*.007,0,-.058+z*.007) for x,z in H],[(q*.076+x*.017,.018,-.052+z*.017) for x,z in H]],sharp=60,J=np.tile([foot,foot],(16,1)),jw=np.zeros(16))
    shoes(s,f)
@wear('sandals','Sandals','feet',1)
def sandals(s):
    def f(q,sd):
        L=sole(s,sd,.0060,.013,.002,0x8a6440); up=shoe_upper(.075,.0036,.001).clip(lambda c: c.P[:,0]*q); s.target(up); s.zone(0); g=lambda pts: s.ribbon3([up_hit(s,up,q*.076+dx,z) for dx,z in pts],.013,.0022); g([(-.036,.098),(-.020,.104),(0,.106),(.020,.104),(.036,.098)]); g([(-.036,.040),(-.022,.044),(0,.046),(.022,.044),(.036,.040)]); s.cl=np.zeros(2*NB,bool)
    shoes(s,f)
@wear('clogs','Clogs','feet',1)
def clogs(s):
    def f(q,sd): s.zone(0); up=shoe_upper(lambda c: .058+.016*ss(.02,.06,c.P[:,2]),.0100,.006).clip(lambda c: c.P[:,0]*q); s.sheet(up); l=max(up.loops(),key=lambda l: up.P[l][:,1].mean()); ribs(s,up,l,.010,dark=.75,lift=.003); sole(s,sd,.0120,.020,.006,0x2a2b2f); s.paint(0x1a1b1e); [s.disc(*(lambda h: (h[0]+h[1]*.0012,h[1],.0040,.0006,6,h[2],h[3]))(up_hit(s,up,q*.076+dx,z))) for dx,z in((-.016,.12),(.0,.13),(.016,.12),(-.018,.095),(0,.10),(.018,.095))]
    shoes(s,f)
@wear('socks','Socks','feet',0)
def socks(s): s.zone(0); s.paint(0xf2efe8) if 0 else None; sh=region('low').clip(lambda c: .16-c.P[:,1]); sh.P=sh.P+sh.SN*.0034; s.sheet(sh); [ribs(s,sh,l,.014,dark=.88,lift=.001) for l in sh.loops()]
# ------------------------------------------------------------------ worn over the rest
def jacket(s,ys=.700,hem=.700,d=.0185,loose=.92,k=.03,sl=.0175,open_=0.,sleeves=True,flare=.05,cut=.80,rows=3,flh=0,ring=True,neck=None,lining=.62,sm=5):      # open_: how far apart the fronts stand (an angle); 0 is shut
    s.zone(0); sh=region('top') if sleeves else region('trunk'); neck=neck or neck_crew(R=.068,a=.004); sh=sh.clip(neck); sh=sh if sleeves else sh.clip(lambda c: (.126-np.abs(c.P[:,0])+.34*np.maximum(0,1.085-c.P[:,1])))
    c=max(hem,cut) if hem<cut else hem; sh=sh.clip(hemline(sh,c,ys)); sh=loosen(sh,d,loose,k,sl,flare,ys); 
    if hem<cut: sh=hang(sh,low_loop(sh),hem,d,flh,0,rows=rows,k=k)
    if ring is not None and sleeves: sh=neckring(sh,R=.069,y=1.200,on=ring)
    s.neck=[1.190,.030] if not open_ else [1.180,.10]; sh=sh.smooth(sm,.5,.008)
    if open_:
        a=open_ if callable(open_) else (lambda y: np.full(np.shape(y),open_)); v=lambda c: np.where((c.P[:,2]<=0)|(c.arm>.35),9.,np.abs(np.arctan2(c.P[:,0],np.maximum(c.P[:,2]-ZC,1e-4)))-a(c.P[:,1])); J=getattr(sh,'J',None)
        if J is not None: jj=(sh.P.copy(),sh.J,sh.jw,sh.cw)
        sh=sh.clip(v)
        if J is not None: d_,i=cKDTree(jj[0]).query(sh.P); sh.J,sh.jw,sh.cw=jj[1][i],jj[2][i],jj[3][i]
        s.open=True
    s.sheet(sh)
    if open_:      # the inside, seen where it falls open
        s.zone(0,lining); m=(sh.P[sh.F][:,:,2].mean(1)>-.02)&(sh.arm[sh.F].mean(1)<.3); f=sh.F[m]; vn=vnormals(sh.P,sh.F); u,inv=np.unique(f,return_inverse=True); kw={}
        if hasattr(sh,'J') and len(sh.J)==len(sh.P): kw=dict(J=sh.J[u],jw=sh.jw[u],cw=sh.cw[u])
        s.add(sh.P[u]-vn[u]*.0035,inv.reshape(-1,3)[:,::-1],sh.I[u],sh.W[u],N=-vn[u],cover=False,**kw); s.zone(0)
    return sh
def edges(s,sh,w=.004,k=.72,lift=.003):      # a line along the open fronts
    for l in sh.loops():
        P=sh.P[l]; m=(P[:,2]>.01)&(np.abs(P[:,0])<.10)&(P[:,1]<1.19)
def front(s,x,ys,base='T'): return x/s.rad(base,0,.95)
def lapels(s,a,y0=.90,w=.040,k=.86,notch=True):      # turned back from the throat down to the first button
    s.zone(0,k)
    for q in(1,-1):
        L=[]; 
        for y,e in((1.150,1.),(1.115,1.),(1.112,.72),(1.07,.80),(1.00,.55),(y0+.02,.20),(y0,.02)):
            r=s.rad('T',q*.6,y); A0=a(np.array([y]))[0]; pts=[]
            for u in(0,.5,1.): P,N,I,W=s.at('T',[q*(A0+.02+u*w*e/r)],y); pts.append(P[0]+N[0]*(.0045+.004*math.sin(pi*u)))
            L.append(pts)
        s.loft(L if q<0 else L,closed=False,sharp=70,flip=q<0,cover=False)
@wear('suitjacket','Suit jacket',layer=4)
def suitjacket(s):
    a=lambda y: .10+.62*ss(.90,1.16,np.asarray(y,float))+.10*ss(.84,.70,np.asarray(y,float)); sh=jacket(s,ys=.712,hem=.665,d=.0170,loose=.72,k=.07,sl=.0150,open_=a,flare=.02,neck=neck_crew(R=.066,a=.004)); [s.lip(sh,l) for l in arm_loops(sh)]; lapels(s,a,y0=.895); s.zone(0,.92); collar(s,open_=.62,h=.022,fold=.026,tip=.010,r=.068,y=1.190); s.zone(0,.72); [s.line([(-.026,0),(.026,0)],'T',q*.86,.785,.0050) for q in(1,-1)]; s.line([(-.018,0),(.018,.002)],'T',.62,1.045,.0040); s.zone(0,.55); [s.button('T',-.10,y,.0058,.0026) for y in(.880,.835)]; [s.button('arm'+q,(1 if q=='L' else -1)*2.3,y,.0036,.0016) for q in 'LR' for y in(.722,.734)]; folds(s,ys=.70,seed='su'); s.zone(1); s.patch([(-.012,-.004),(-.008,.012),(.0,.004),(.008,.013),(.012,-.004)],'T',.62,1.050,lift=.0035,g=1)
@wear('labcoat','Lab coat',layer=4)
def labcoat(s):
    a=lambda y: .12+.55*ss(.98,1.17,np.asarray(y,float))+.12*ss(.80,.45,np.asarray(y,float)); sh=jacket(s,ys=.712,hem=.420,d=.0180,loose=.95,k=.0,sl=.0160,open_=a,rows=7,flh=.028); [s.lip(sh,l) for l in arm_loops(sh)]; lapels(s,a,y0=.965,w=.034,k=.94); s.zone(0,.97); collar(s,open_=.56,h=.022,fold=.026,tip=.012,r=.069,y=1.190); s.zone(0); [pocket(s,q*.078,.700,.064,.070) for q in(1,-1)]; pocket(s,.060,1.030,.044,.048,pen=0x2a4a86); s.paint(0xd8d6ce); [s.button('T',-.14,y,.0052,.0022) for y in(.94,.87,.80,.72)]; folds(s,ys=.70,seed='lb')
@wear('jacket','Zip jacket',layer=4)
def jacket_(s): sh=jacket(s,hem=.705,d=.0175); ribs(s,sh,low_loop(sh),.022,dark=.80); [ribs(s,sh,l,.022,dark=.80) for l in arm_loops(sh)]; s.zone(0); stand(s,r=.066,h=.034,y=1.192); s.paint(0xb8bcc0); s.line([(0,.235),(0,-.24)],'T',0,.95,.0050,lift=.0034); s.box((.006,.016,.004),(s.at('T',[0.],1.150)[0][0]+(0,0,.006),(0,0,1.),(0,1,0))); s.zone(0,.70); [s.line([(-.020,-.026),(.012,.026)],'T',q*.78,.800,.0046) if q>0 else s.line([(.020,-.026),(-.012,.026)],'T',q*.78,.800,.0046) for q in(1,-1)]; s.zone(1); [s.line([(0,y-.95) for y in np.linspace(.735,1.05,8)],'arm'+q,(1 if q=='L' else -1)*pi/2,.95,.009,step=0) for q in 'LR']; folds(s,ys=.70,seed='jk')
@wear('bomber','Bomber jacket',layer=4)
def bomber(s): sh=jacket(s,hem=.725,d=.0215,loose=1.,k=.0,sl=.0205); ribs(s,sh,low_loop(sh),.034,dark=.62); [ribs(s,sh,l,.030,dark=.62) for l in arm_loops(sh)]; s.zone(0,.62); stand(s,r=.066,h=.026); s.paint(0xc9a24a); s.line([(0,.235),(0,-.215)],'T',0,.95,.0052,lift=.0034); s.zone(0,.72); [s.line([(q*-.016,-.024),(q*.014,.024)],'T',q*.80,.810,.0070) for q in(1,-1)]; pocket(s,0,1.02,.040,.036,base='armL',th0=pi/2); folds(s,ys=.70,seed='bo')
@wear('denimjacket','Denim jacket',layer=4)
def denimjacket(s):
    a=lambda y: .10+.45*ss(1.05,1.17,np.asarray(y,float))+.06*ss(.86,.72,np.asarray(y,float)); sh=jacket(s,ys=.712,hem=.745,d=.0165,loose=.85,k=.05,sl=.0155,open_=a); s.nz=.07; [ribs(s,sh,l,.026,dark=.88) for l in arm_loops(sh)]; s.zone(0,.96); collar(s,open_=.50,h=.024,fold=.030,tip=.036,r=.069,y=1.190); s.paint(0xc88a3a); [[s.line([(q*(.030+.012*i),.118),(q*(.026+.006*i),-.18)],'T',0,.95,.0022) for i in(0,2)] for q in(1,-1)]; [s.line([(q*.030,.085),(q*.120,.082)],'T',0,.95,.0024) for q in(1,-1)]; s.line([(-.12,.0),(.12,.0)],'T',pi,1.040,.0024); s.zone(0); [pocket(s,q*.064,1.028,.044,.046,flap=.015,btn=0xb87a34) for q in(1,-1)]; s.paint(0xb87a34); [s.button('T',-.125,y,.0050,.0022) for y in(1.09,1.03,.97,.91,.85,.79)]; folds(s,ys=.70,seed='dj')
@wear('leatherjacket','Leather jacket',layer=4)
def leatherjacket(s):
    a=lambda y: .16+.60*ss(.94,1.16,np.asarray(y,float))+.10*ss(.86,.72,np.asarray(y,float)); sh=jacket(s,ys=.708,hem=.735,d=.0165,loose=.80,k=.05,sl=.0150,open_=a); s.tone(lambda P,N: 1+.55*np.exp(-((N[:,1]-.55)/.25)**2)); [s.lip(sh,l) for l in arm_loops(sh)]; lapels(s,a,y0=.930,w=.050,k=1.15); s.zone(0,1.12); collar(s,open_=.60,h=.024,fold=.030,tip=.016,r=.069,y=1.190); s.paint(0xc9ccd0); [s.line([(-.022,-.012),(.018,.014)] if q>0 else [(.022,-.012),(-.018,.014)],'T',q*.78,y,.0042) for q in(1,-1) for y in(.815,)]; s.line([(-.022,.0),(.020,.010)],'T',.70,1.020,.0042); s.zone(0); belt_=[(u,0) for u in np.linspace(.35,TAU-.35,30)]; s.line(belt_,'T',0,.752,.024,rad=1,step=0,lift=.004); folds(s,ys=.70,seed='lj',c=1.5)
@wear('coat','Winter coat',layer=4)
def coat(s): sh=jacket(s,ys=.700,hem=.470,d=.0235,loose=1.,k=.0,sl=.0215,rows=6,flh=.02); s.lip(sh,low_loop(sh)); [ribs(s,sh,l,.022,dark=.86) for l in arm_loops(sh)]; s.zone(0,.98); collar(s,open_=.30,h=.030,fold=.040,tip=.030,r=.071,y=1.190); s.zone(0,.7); s.line([(.030,.20),(.030,-.47)],'T',0,.95,.0036); s.paint(0x2a2420); [s.button('T',q*.17,y,.0078,.0030) for y in(1.08,.99,.90,.81,.70) for q in(1,-1)]; s.zone(0); [pocket(s,q*.082,.700,.062,.066,flap=.018) for q in(1,-1)]; folds(s,ys=.70,seed='ct')
@wear('raincoat','Raincoat',layer=4)
def raincoat(s): sh=jacket(s,ys=.700,hem=.430,d=.0225,loose=1.,k=.0,sl=.0215,rows=7,flh=.045); s.tone(lambda P,N: 1+.25*np.exp(-((N[:,1]-.45)/.2)**2)); s.lip(sh,low_loop(sh)); [s.lip(sh,l) for l in arm_loops(sh)]; hood(s); s.zone(0,.72); s.line([(.0,.22),(.0,-.50)],'T',0,.95,.0040); s.paint(0xe9e5da); [s.button('T',.0,y,.0056,.0022) for y in(1.08,.99,.90,.81,.70,.6)]; s.zone(0); [pocket(s,q*.080,.700,.062,.060,flap=.020) for q in(1,-1)]; folds(s,ys=.70,seed='rc')
@wear('vest','Vest',layer=3)
def vest(s): sh=jacket(s,hem=.745,d=.0120,loose=.55,k=.10,sleeves=False,neck=neck_v(1.045,.62,.080),ring=None,flare=0); low=low_loop(sh); s.lip(sh,low); [ribs(s,sh,l,.007,dark=.8) for l in sh.loops() if len(l)!=len(low) or not (l==low).all()]; s.zone(0,.72); s.line([(0,.090),(0,-.205)],'T',0,.95,.0028); s.paint(0x2a2420); [s.button('T',.0,y,.0052,.0022) for y in np.linspace(1.025,.80,5)]; s.zone(0,.74); [s.line([(-.020,0),(.020,0)],'T',q*.80,y,.0050) for q in(1,-1) for y in(.80,)]; s.neck=None
def vestshell(s,hem=.72,d=.0230,neck=None,arm=.128,loose=1.,k=0.): sh=region('trunk').clip(neck or neck_v(1.10,.55,.074)).clip(lambda c: (arm-np.abs(c.P[:,0])+.34*np.maximum(0,1.085-c.P[:,1]))); sh=sh.clip(lambda c: c.P[:,1]-.80); sh=loosen(sh,d,loose,k,.02); sh=hang(sh,low_loop(sh),hem,d,0,0,rows=3,k=k) if hem<.80 else sh; sh=sh.smooth(4,.5,.010); s.sheet(sh); return sh
def outs(s,sh,h=.009,dark=.7): low=low_loop(sh); [ribs(s,sh,l,h,dark=dark,up=.7) for l in sh.loops() if len(l)!=len(low) or not (l==low).all()]; s.lip(sh,low)
@wear('vest_hivis','High-visibility vest',layer=5)
def vest_hivis(s):
    s.zone(0); s.lo=1.0; sh=vestshell(s,.700,.0235); outs(s,sh); s.zone(0,.7); s.line([(0,.14),(0,-.25)],'T',0,.95,.0040); s.zone(1); [s.line([(u,0) for u in np.linspace(-pi,pi,32)],'T',0,y,.021,rad=1,step=0,lift=.0024) for y in(.760,.860)]; [s.line([(q*.058,.205),(q*.060,-.10)],'T',a,.95,.019,lift=.0028) for q in(1,-1) for a in(0,pi)]
@wear('dutyvest','Duty vest',layer=5)
def dutyvest(s,word='POLICE'):
    s.zone(0); sh=vestshell(s,.800,.0220,neck=neck_crew(R=.080,a=.030),arm=.118,loose=.8,k=.06); outs(s,sh,.010,.8); s.zone(0,.84); [pocket(s,x,y,w,h,flap=.016) for x,y,w,h in((-.056,.880,.038,.062),(-.012,.880,.038,.062),(.050,.880,.050,.058))]; s.zone(0,1.2); [s.line([(-.09,0),(.09,0)],'T',0,y,.0044) for y in(.935,.960)]; s.box((.026,.052,.018),(lambda h: (h[0][0]+h[1][0]*.010,h[1][0],(0,1,0)))(s.at('T',[-.62],1.030)),at=None,bevel=.004)
    if word: s.paint(0xe9e5da); s.words(word,'T',0,1.035,.026,'block',.12); s.words(word,'T',pi,1.030,.040,'block',.17)
@wear('dutyvest_plain','Plate carrier',layer=5)
def dutyvest_plain(s): dutyvest(s,None)
@wear('apron','Apron',layer=5)
def apron(s,leather=False,hem=.36):
    s.zone(0); s.open=False; sh=region('trunk').clip(lambda c: c.P[:,2]*1.+.012).clip(lambda c: 1.075-c.P[:,1]).clip(lambda c: c.P[:,1]-.80).clip(lambda c: (.60+.75*ss(1.02,.86,c.P[:,1]))-np.abs(np.arctan2(c.P[:,0],np.maximum(c.P[:,2]-ZC,1e-4)))); sh=loosen(sh,.0245,1.,0.,.02).smooth(3,.5,.014); s.sheet(sh)
    th=np.linspace(-1.35,1.35,13); R=[]; G=falls(0.,top=.82)
    for y in np.linspace(.802,hem,7): u=(.80-y)/(.80-hem); r=np.maximum(look(G,th,max(y,.53)),look(RH,th,max(y,.53)))+.0245+.020*u; R.append(np.stack([np.sin(th)*r,np.full(13,y),np.cos(th)*r+ZC],1))
    V=np.concatenate(R); I,W=pick((ARM<.5)&OUT&(B[:,1]>.10),V,8,.030); J=HIPJ(V); jw=.58*(1-ss(.50,.78,V[:,1]))*ss(0,.10,np.abs(V[:,0])); cw=.35*np.clip((.80-V[:,1])/.42,0,1); F=[]
    for i in range(6):
        for j in range(12): a=i*13+j; F+=[(a,a+13,a+1),(a+1,a+13,a+14)]
    F=np.array(F); s.add(V,F,I,W,J=J,jw=jw,cw=cw,sharp=80); s.zone(0,.62); vn=vnormals(V,F); s.add(V-vn*.003,F[:,::-1],I,W,J=J,jw=jw,cw=cw,sharp=80,cover=False); sk=Sheet(V,I,W,F); s.zone(0,.9); keep=s.tg; s.tg=sk; P,N,I2,W2=s.at('T',[0.],.60); 
    if not leather: s.patch([(-.070,.045),(-.070,-.045),(.070,-.045),(.070,.045)],'T',0,.640,lift=.0045,g=.04,edge=.004); s.zone(0,.66); s.line([(-.070,.045),(.070,.045)],'T',0,.640,.0034,lift=.0052); s.line([(0,.045),(0,-.045)],'T',0,.640,.0028,lift=.0052)
    s.tg=keep; s.zone(1) if leather else s.zone(0,.84)
    for q in(1,-1): Q=[s.at('T',[q*.50],1.068)[0][0]+(0,0,.004),(q*.078,1.150,.052),(q*.070,1.205,-.004),(q*.045,1.200,-.066),(0,1.190,-.090)]; s.tube(spline(Q,3),.0050,5)
    Q=[]; s.last=s.tg=sh
    for a in np.linspace(1.25,TAU-1.25,16): r=look(RH,np.array([a if a<pi else a-TAU]),.815)[0]+.0235; Q.append((math.sin(a)*r,.812,math.cos(a)*r+ZC))
    s.tube(Q,.0048,5); c=np.array([0,.812,-look(RH,np.array([pi-.001]),.815)[0]-.026+ZC]); [s.tube([c,c+(q*.030,.016,-.008),c+(q*.046,-.004,-.006),c],.0042,5) for q in(1,-1)]; [s.tube([c,c+(q*.012,-.06,-.008),c+(q*.020,-.13,-.004)],.0040,5) for q in(1,-1)]
@wear('leatherapron','Leather apron',layer=5)
def leatherapron(s): apron(s,True,.34); s.paint(0xc89a5a); s.target(s.last); [s.button('T',a,1.050,.0050,.0024) for a in(.46,-.46)]
@wear('halfapron','Waist apron',layer=5)
def halfapron(s):
    s.zone(0); th=np.linspace(-1.30,1.30,13); R=[]; G=falls(0.,top=.82)
    for y in np.linspace(.815,.50,6): u=(.815-y)/.315; r=np.maximum(look(G,th,max(y,.53)),look(RH,th,max(y,.53)))+.0215+.012*u; R.append(np.stack([np.sin(th)*r,np.full(13,y),np.cos(th)*r+ZC],1))
    V=np.concatenate(R); I,W=pick((ARM<.5)&OUT&(B[:,1]>.10),V,8,.030); J=HIPJ(V); jw=.58*(1-ss(.50,.78,V[:,1]))*ss(0,.10,np.abs(V[:,0])); cw=.30*np.clip((.80-V[:,1])/.42,0,1); F=[]
    for i in range(5):
        for j in range(12): a=i*13+j; F+=[(a,a+13,a+1),(a+1,a+13,a+14)]
    F=np.array(F); s.add(V,F,I,W,J=J,jw=jw,cw=cw,sharp=80); s.zone(0,.6); vn=vnormals(V,F); s.add(V-vn*.003,F[:,::-1],I,W,J=J,jw=jw,cw=cw,sharp=80,cover=False); s.last=s.tg=Sheet(V,I,W,F); s.zone(0,.88); [s.line([(x,.034),(x,-.040)],'T',0,.680,.0030,lift=.0050) for x in(-.030,.030)]; s.line([(-.080,.034),(.080,.034)],'T',0,.680,.0034,lift=.0046); s.zone(0,.8); Q=[]
    for a in np.linspace(0,TAU,29)[:-1]: r=look(RH,np.array([a if a<pi else a-TAU]),.812)[0]+.0215; Q.append((math.sin(a)*r,.812,math.cos(a)*r+ZC))
    s.tube(Q,.0062,5,closed=True)
@wear('overalls','Overalls','legs',3)
def overalls(s):
    s.nz=.05; sh=pants(s,hem=.050,d=.0135,wide=.020,shin=.014,waist=.83,band=False); s.slot='legs'; pockets(s); s.zone(0); bb=region('trunk').clip(lambda c: c.P[:,2]+.004).clip(lambda c: 1.060-c.P[:,1]).clip(lambda c: c.P[:,1]-.815).clip(lambda c: (.52+.95*ss(.98,.84,c.P[:,1]))-np.abs(np.arctan2(c.P[:,0],np.maximum(c.P[:,2]-ZC,1e-4)))); bb=loosen(bb,.0165,.8,0.,.02).smooth(3,.5,.010); s.sheet(bb); [ribs(s,bb,l,.006,dark=.8) for l in bb.loops()]; s.zone(0,.92); pocket(s,0,.985,.078,.070); s.zone(0,.9)
    for q in(1,-1): Q=[s.at('T',[q*.46],1.045)[0][0]+(0,0,.005),(q*.075,1.140,.062),(q*.082,1.205,-.012),(q*.070,1.130,-.088),(q*.030,.980,-.094),(q*.020,.850,-.094)]; s.strap(spline(Q,3),.024); s.paint(0xc9a24a); P,N,I,W=s.at('T',[q*.46],1.040); s.disc(P[0]+N[0]*.008,N[0],.0085,.003,8,I[0],W[0]); s.zone(0,.9)
    s.target(sh); s.paint(0xc88a3a); [s.line([(u,0) for u in np.linspace(-pi,pi,30)],'T',0,y,.0024,rad=1,step=0) for y in(.800,)]
def strap(s,Q,w,t=.004,side=None):      # a flat band through space, its face away from the body
    Q=np.asarray(Q,float); n=len(Q); T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; C=np.stack([0*Q[:,1],np.clip(Q[:,1],.3,1.12),0*Q[:,1]+ZC],1); O=Q-C; O[Q[:,1]>1.17]=(0,1,0); O-=T*(O*T).sum(1)[:,None]; O/=np.maximum(np.linalg.norm(O,axis=1),1e-6)[:,None]; S=np.cross(T,O); R=[[q+a*w/2,q+a*w/2*.9+o*t,q-a*w/2*.9+o*t,q-a*w/2] for q,a,o in zip(Q,S,O)]; s.loft(R,closed=False,sharp=50,cover=False); V=np.array(R); f=np.cross(V[0][1]-V[0][0],V[1][0]-V[0][0])
    p=s.parts[-1]; m=((p['P']-C.mean(0))*p['N']).sum(1).mean(); 
    if m<0: p['F']=p['F'][:,::-1]; p['N']=-p['N']
Wear.strap=strap
@wear('firecoat','Turnout coat',layer=4)
def firecoat(s):
    sh=jacket(s,ys=.700,hem=.600,d=.0260,loose=1.,k=.0,sl=.0240,rows=4,flh=.012); s.lip(sh,low_loop(sh)); [ribs(s,sh,l,.018,dark=.5) for l in arm_loops(sh)]; s.zone(0,.9); stand(s,r=.070,h=.044,y=1.190); 
    for c,w,l in((0xe8d44a,.030,.0026),(0xd8dce0,.013,.0034)): s.paint(c); [s.line([(u,0) for u in np.linspace(-pi,pi,34)],'T',0,y,w,rad=1,step=0,lift=l) for y in(.640,.905)]; [s.line([(u,0) for u in np.linspace(-pi,pi,16)],'arm'+q,0,y,w*.9,rad=1,step=0,lift=l) for q in 'LR' for y in(.745,.960)]
    s.zone(0,.55); s.line([(.0,.21),(.0,-.33)],'T',0,.95,.0060); s.paint(0xc9ccd0); [s.box((.030,.012,.005),(lambda h:(h[0][0]+h[1][0]*.005,h[1][0],(0,1,0)))(s.at('T',[.0],y)),bevel=.002) for y in(1.06,.98,.83,.75)]; s.paint(0xe8d44a); s.words('FIRE','T',pi,1.045,.046,'block',.17); s.zone(0); [pocket(s,q*.085,.705,.064,.060,flap=.020) for q in(1,-1)]
@wear('firepants','Turnout pants','legs',1)
def firepants(s):
    pants(s,hem=.060,d=.0150,wide=.034,shin=.020)
    for c,w,l in((0xe8d44a,.030,.0026),(0xd8dce0,.013,.0034)): s.paint(c); [s.line([(u,0) for u in np.linspace(-pi,pi,17)],'leg'+q,0,.155,w,rad=1,step=0,lift=l) for q in 'LR']
    s.zone(0); cargo(s)
@wear('charro','Charro jacket',layer=4)
def charro(s):      # a mariachi's short jacket, with its silver
    a=lambda y: .20+.40*ss(.95,1.16,np.asarray(y,float))+.16*ss(.90,.78,np.asarray(y,float)); sh=jacket(s,ys=.706,hem=.805,cut=.80,d=.0160,loose=.55,k=.12,sl=.0145,open_=a); [s.lip(sh,l) for l in arm_loops(sh)]; s.zone(0,.95); collar(s,open_=.55,h=.020,fold=.024,tip=.012,r=.068,y=1.190); s.zone(1)
    for q in(1,-1):
        s.line([(q*(a(np.array([y]))[0]+.075)*.09,y-.95) for y in np.linspace(.825,1.13,10)],'T',0,.95,.0060,step=0)
        for y in(1.075,1.02): s.line([(q*(.050+.018*math.sin(t)),y-.95+.016*math.cos(t)) for t in np.linspace(0,TAU,13)],'T',0,.95,.0034,step=0,lift=.003)
        [s.line([(0,y-.9),(q*.012,y-.888),(0,y-.876)],'arm'+('L' if q>0 else 'R'),q*pi/2,.9,.0040,step=0) for y in np.arange(.74,1.03,.040)]; [s.button('T',q*(a(np.array([y]))[0]+.05),y,.0062,.0034) for y in(.985,.93,.875)]
    s.line([(-.09,.02),(-.05,.05),(0,.03),(.05,.05),(.09,.02)],'T',pi,1.02,.0050); s.line([(-.06,-.02),(0,-.05),(.06,-.02)],'T',pi,1.02,.0050); folds(s,ys=.70,seed='cj',waist=False)
@wear('charropants','Charro trousers','legs',1)
def charropants(s): sh=pants(s,hem=.040,d=.0075,wide=.004,shin=.004,flare=.016); s.zone(1); [[s.line([(e*.009,y-.4) for y in np.linspace(.60,.055,11)],'leg'+q,(1 if q=='L' else -1)*pi/2,.4,.0030,step=0) for e in(1,-1)] for q in 'LR']; [s.button('leg'+q,(1 if q=='L' else -1)*pi/2,y,.0070,.0034,lift=.002) for q in 'LR' for y in np.arange(.09,.60,.042)]; belt(s,sh,0x2a1c14,0xd8dce0,big=True)
# ------------------------------------------------------------------ on the head
def hl(f=.605,b=.530,q=.565,p=1.2): return lambda th: np.where(np.cos(th)>0,q+(f-q)*np.abs(np.cos(th))**p,q+(b-q)*np.abs(np.cos(th))**p)
def under(s,L,e=.012): D_=K.HP-HC; l=np.linalg.norm(D_,axis=1); s.ch_=(np.arccos(np.clip(-D_[:,1]/l,-1,1))/pi>L(np.arctan2(D_[:,0],D_[:,2]))+e); s.hatl=[round(float(x),3) for x in L(np.linspace(-pi,pi,33)[:-1])]      # all the hair above the hat line lies flat
RD=lambda n=28: np.linspace(-pi,pi,n+1)[:-1]
def dome(s,L,d=(.012,.016),rows=6,n=28,top=.982,lipd=.001,H=H_,**k):      # a shell over the head from a line up to the crown; gives back its own surface: f(th,u,e)
    under(s,L); th=RD(n); D=lambda u: np.interp(u,np.linspace(0,1,len(d)),d); f=lambda th,u,e=0.: H(np.asarray(th,float),L(np.asarray(th,float))+(top-L(np.asarray(th,float)))*np.asarray(u,float)**.9,D(u)+e); R=([f(th,0.,lipd-D(0.))] if lipd is not None else [])+[f(th,u) for u in np.linspace(0,1,rows)]; s.loft(R,kind=1,cap=True,**{**dict(sharp=62),**k}); return f
def hstrip(s,P,w,lift=0.,c=None,N=None,**k):      # a flat band along points that already lie on the hat
    P=np.asarray(P,float); n=len(P); T=np.gradient(P,axis=0) if n>2 else np.tile(P[1]-P[0],(2,1)); T/=np.maximum(np.linalg.norm(T,axis=1),1e-9)[:,None]; N=P-(HC if c is None else np.asarray(c)) if N is None else np.broadcast_to(np.asarray(N,float),P.shape).copy(); N=N-T*(N*T).sum(1)[:,None]; N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]; S=np.cross(T,N); w=np.broadcast_to(np.asarray(w,float),(n,))[:,None]; V=np.concatenate([P+S*w/2+N*lift,P-S*w/2+N*lift]); i=np.arange(n-1); F=np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)]); m=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])@N[0]; F=F if m>0 else F[:,::-1]; s.add(V,F,kind=1,N=np.concatenate([N,N]),cover=False,flat=True,**k)
def bill(s,L,a=1.02,ln=.085,drop=.010,curve=.030,d=.012,t=.005,n=13,out=.30,p=.55,H=H_,lift=0.):      # the peak of a cap
    R=[]
    for th in np.linspace(-a,a,n):
        q=max(math.cos(th/a*pi/2),0)**p; p0=H(np.array([th]),L(np.array([th])),d)[0]+(0,lift,0); X=[]
        for u in(0,.36,.72,1.): X.append(p0+np.array([math.sin(th)*ln*q*out*u,-(drop*u+curve*(th/a)**2*u**1.2)*min(1,q*1.5),ln*q*u]))
        R.append(X+[x-(0,t,0) for x in X[::-1]])
    s.loft(R,kind=1,sharp=45,cover=False)
def hwords(s,text,f,h,u0,face='block',mx=0,e=.0030,r=.175,span=.21):
    from type import quads; w,hh,Q=quads(text,face,h,mx)
    for q in Q:
        q=np.array(q,float); c=[]; m=len(q)
        for i in range(m): a,b=q[i],q[(i+1)%m]; k=max(1,int(np.hypot(*(b-a))/.016)); c+=[a+(b-a)*j/k for j in range(k)]
        c=np.array(c); V=f((c[:,0]-w/2)/r,u0+(c[:,1]-hh/2)/span,e); g=V.mean(0); F=[(i,(i+1)%len(V),len(V)) for i in range(len(V))]; V=np.vstack([V,f((q[:,0].mean()-w/2)/r,u0+(q[:,1].mean()-hh/2)/span,e)]); n0=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]]); F=np.array(F); F=F if n0@(g-HC)>0 else F[:,::-1]; s.add(V,F,kind=1,cover=False,flat=True)
def blots(s,f,n,z,k,seed,r=(.16,.30),e=.0016,u=(.06,.92)):      # camouflage on a hat
    r_=rnd(seed); s.zone(z,k)
    for i in range(n):
        a=r_.uniform(-pi,pi); b=r_.uniform(*u); q=r_.uniform(*r); m=9; A=np.linspace(0,TAU,m+1)[:-1]; w=np.array([q*r_.uniform(.55,1.15) for _ in A]); x=a+np.cos(A)*w*1.5/max(.35,math.sin(pi*(.56+.42*b))); y=np.clip(b+np.sin(A)*w*.55,.015,.985); V=np.vstack([f(x,y,e),f(np.array([a]),np.array([b]),e)]); F=np.array([(j,(j+1)%m,m) for j in range(m)]); F=F if np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])@(V[m]-HC)>0 else F[:,::-1]; s.add(V,F,kind=1,cover=False,flat=True)
def capseams(s,f,n=6,k=.78,w=.0032,z=0,u1=.97): s.zone(z,k); [hstrip(s,f(np.full(8,a),np.linspace(.01,u1,8),.0012),w) for a in np.arange(n)/n*TAU+(0 if n%2 else 0)]
def crownbutton(s,f,z=1,r=.010,h=.005): p=f(np.array([0.]),np.array([1.]))[0]; p=np.array([0,p[1]-.001,HC[2]]); s.zone(z); s.disc(p,np.array([0,1.,0]),r,h,8,kind=1,up=(0,0,1))
@wear('cap','Ball cap','hat',5)
def cap(s,word=None):
    L=hl(.612,.535,.565); s.zone(0); f=dome(s,L,(.013,.017),6); capseams(s,f); crownbutton(s,f); s.zone(1); bill(s,L); s.zone(1,.8); [hstrip(s,[(x_,y_+.0026,z_) for x_,y_,z_ in B_],.0024,N=(0,1,.15)) for B_ in [[H_(np.array([th]),L(np.array([th])),.013)[0]+np.array([math.sin(th)*.085*max(math.cos(th/1.02*pi/2),0)**.55*.30*u,-(.010*u+.030*(th/1.02)**2*u**1.2)*min(1,1.5*max(math.cos(th/1.02*pi/2),0)**.55),.085*max(math.cos(th/1.02*pi/2),0)**.55*u]) for th in np.linspace(-.86,.86,11)] for u in(.45,.82)]]
    s.zone(0,.62); hstrip(s,f(np.linspace(pi-.42,pi+.42,9),.045,.0016),.012); s.dt=[None,None]
    if word: s.zone(1,1.); hwords(s,word,f,.052,.40,'block',.12)
@wear('cap_210','Ball cap with 210','hat',5)
def cap_210(s): cap(s,'210')
@wear('visor','Sun visor','hat',5)
def visor(s): L=hl(.612,.535,.565); s.zone(0); th=RD(28); s.loft([H_(th,L(th),.010),H_(th,L(th)+.004,.0125),H_(th,L(th)+.075*(.45+.55*np.maximum(0,np.cos(th))),.0125),H_(th,L(th)+.079*(.45+.55*np.maximum(0,np.cos(th))),.009)],kind=1,sharp=50,cover=False); s.zone(1); bill(s,L)
@wear('beanie','Knit cap','hat',5)
def beanie(s):
    L=hl(.625,.500,.545); s.zone(0); f=dome(s,L,(.017,.019,.021,.020),7); s.zone(0,.80); [hstrip(s,f(np.full(9,a),np.linspace(.20,.96,9),.0010),np.linspace(.0050,.0016,9)) for a in RD(26)]; s.zone(0,1.04); th=RD(28); s.loft([f(th,0.,.001),f(th,.004,.010),f(th,.09,.011),f(th,.185,.010),f(th,.20,.001)],kind=1,sharp=60,cover=False); s.zone(0,.82); [hstrip(s,f(np.full(3,a),np.array([.02,.10,.18]),.0118),.0050) for a in RD(34)]
def brimhat(s,L,Hc=.12,taper=.12,dtop=None,W=None,rise=None,d=.012,n=32,rows=5,t=.0045,pinch=0.,us=(0,.3,.6,.85,1.),tops=(.94,.80,.58,.34,.10),zc=0,zb=0,kb=1.):      # a crown and a brim; gives back both surfaces
    under(s,L); th=RD(n); B0=H_(th,L(th),d); cz=float(B0[:,2].mean()); yt=float(B0[:,1].max())+Hc
    def Cr(a,u,e=0.):
        a=np.asarray(a,float); u=np.broadcast_to(np.asarray(u,float),a.shape); b=H_(a,L(a),d); k=u**1.4; x=b[...,0]*(1-taper*k)*(1-pinch*u*ss(-.2,.95,np.cos(a))); z=cz+(b[...,2]-cz)*(1-taper*.6*k); y=b[...,1]+(yt-b[...,1])*u; o=np.stack([x,0*x,z-cz],-1); o/=np.maximum(np.linalg.norm(o,axis=-1),1e-9)[...,None]; return np.stack([x,y,z],-1)+o*e
    def Br(a,u,e=0.):
        a=np.asarray(a,float); u=np.broadcast_to(np.asarray(u,float),a.shape); b=Cr(a,0.*u); o=np.stack([b[...,0],0*b[...,0],b[...,2]-cz],-1); o/=np.linalg.norm(o,axis=-1)[...,None]; p=b+o*(W(a)*u)[...,None]; p[...,1]+=rise(a,u)+e; return p
    s.zone(zc); E=Cr(th,1.); R=[Cr(th,u) for u in np.linspace(0,1,rows)]
    for r in tops: x=E[:,0]*r; z=cz+(E[:,2]-cz)*r; R.append(np.stack([x,np.full(n,yt)+(dtop(x,z-cz,r) if dtop else .012*(1-r*r)),z],1))
    s.loft(R,kind=1,cap=True,sharp=58); s.zone(zb,kb); Rb=[[*(Br(np.full(len(us),a),np.array(us))),*(Br(np.full(len(us),a),np.array(us[::-1]),-t))] for a in np.append(th,th[0])]; s.loft(Rb,kind=1,sharp=62,cover=False); return Cr,Br
def hatband(s,Cr,h=.17,z=1,k=1.,n=32,buckle=None): th=RD(n); s.zone(z,k); s.loft([Cr(th,.004,.0004),Cr(th,.012,.0034),Cr(th,h,.0034),Cr(th,h+.02,.0004)],kind=1,sharp=50,cover=False); buckle and (s.paint(buckle),[s.box((.020,.022,.004),(Cr(np.array([a]),h*.55,.005)[0],(math.sin(a),0,math.cos(a)),(0,1,0)),kind=1,bevel=.003) for a in(1.35,)])
CAT=lambda x,z,r: .010-.050*np.exp(-(x/.030)**2)*ss(1.02,.86,r)*(1-.35*ss(.02,.12,z))-.020*np.exp(-((np.abs(x)-.070)/.022)**2)*np.exp(-((z-.07)/.045)**2)-.020*ss(.0,-.14,z)
@wear('cowboyhat','Cowboy hat','hat',5)
def cowboyhat(s): Cr,Br=brimhat(s,hl(.632,.555,.580),.118,.10,CAT,lambda a: .082+.022*np.cos(a)**2,lambda a,u: .060*np.sin(a)**2*u**1.7-.016*np.abs(np.cos(a))**1.5*u**1.3,pinch=.20); hatband(s,Cr,.16,1,buckle=0xc9ccd0); s.zone(0,.80); hstrip(s,Br(np.linspace(-pi,pi,41),.965,.0012),.0040,N=(0,1,0)); s.dt=[0xc8a878,0x3a2418]
def weave(s,Cr,Br,k=.86): s.zone(0,k); [hstrip(s,Br(np.linspace(-pi,pi,33),u,.0010),.0042,N=(0,1,0)) for u in(.22,.44,.66,.90)]; [hstrip(s,Cr(np.linspace(-pi,pi,33),u,.0010),.0042) for u in(.34,.52,.70,.88)]
@wear('strawhat','Straw hat','hat',5)
def strawhat(s): Cr,Br=brimhat(s,hl(.632,.555,.580),.110,.10,CAT,lambda a: .080+.022*np.cos(a)**2,lambda a,u: .044*np.sin(a)**2*u**1.7-.016*np.abs(np.cos(a))**1.5*u**1.3,pinch=.16); weave(s,Cr,Br); hatband(s,Cr,.17,1); s.dt=[0xe0c483,0x5a3a24]
@wear('sunhat','Sun hat','hat',5)
def sunhat(s): Cr,Br=brimhat(s,hl(.632,.545,.575),.080,.16,lambda x,z,r: .020*(1-r*r),lambda a: .118+0*a,lambda a,u: -.030*u**1.5+.012*u**2*np.sin(5*a+.6),d=.014); weave(s,Cr,Br,.88); hatband(s,Cr,.30,1); s.dt=[0xead7a4,0xa83a32]
@wear('bushhat','Bush hat','hat',5)
def bushhat(s): Cr,Br=brimhat(s,hl(.625,.535,.568),.074,.07,lambda x,z,r: .008*(1-r*r),lambda a: .066+0*a,lambda a,u: -.026*u**1.2+.006*u*np.sin(4*a),d=.013); hatband(s,Cr,.28,0,.78); s.zone(0,.82); [hstrip(s,Br(np.linspace(-pi,pi,33),u,.0010),.0026,N=(0,1,0)) for u in(.35,.65,.95)]
@wear('rangerhat','Campaign hat','hat',5)
def rangerhat(s): Cr,Br=brimhat(s,hl(.628,.575,.592),.128,.20,lambda x,z,r: .018*(1-r)-.040*(np.exp(-((np.abs(x)-.075)/.030)**2-(np.abs(z)-.075)**2/.0014))+.0,lambda a: .100+0*a,lambda a,u: -.004*u,t=.0050); hatband(s,Cr,.15,1); s.dt=[0xb89a6a,0x3a2418]; s.paint(0xd8b04a); [s.disc(Cr(np.array([a]),.09,.004)[0],np.array([math.sin(a),0,math.cos(a)]),.006,.005,7,kind=1) for a in(-.10,.10)]
@wear('sombrero','Sombrero','hat',5)
def sombrero(s):
    Cr,Br=brimhat(s,hl(.640,.570,.590),.165,.52,lambda x,z,r: .022*(1-r*r)-.012*np.exp(-(x/.02)**2)*ss(.02,.05,z),lambda a: .185+0*a,lambda a,u: -.020*np.sin(pi*np.minimum(u*1.4,1))+.085*ss(.55,1.,u)**1.4,us=(0,.2,.4,.6,.78,.92,1.),rows=6); s.zone(1); t_=np.linspace(-pi,pi,73)
    [hstrip(s,Br(t_[::2],u,.0014),w,N=(0,1,0)) for u,w in((.985,.012),(.30,.005))]; hstrip(s,Br(t_,.60+.10*np.abs(np.sin(t_*6)),.0016),.0055,N=(0,1,0)); hstrip(s,Br(t_,.80-.08*np.abs(np.sin(t_*6)),.0016),.0055,N=(0,1,0)); [s.disc(Br(np.array([a]),.70,.0010)[0],np.array([-math.sin(a)*.5,1,-math.cos(a)*.5]),.010,.004,7,kind=1) for a in RD(12)+pi/12]
    [hstrip(s,Cr(t_,u+.10*np.abs(np.sin(t_*4)),.0014),.0050) for u in(.30,.55)]; hatband(s,Cr,.12,1); s.dt=[0x17171b,0xe6e8ea]
@wear('hardhat','Hard hat','hat',5)
def hardhat(s):
    L=hl(.620,.545,.572); s.zone(0); f=dome(s,L,(.020,.026,.030),6); bill(s,L,1.15,.052,.006,.012,.019,.006,p=.7); th=RD(28); s.loft([f(th,0.,-.003),f(th,-.0,.010),f(th,.035,.010),f(th,.05,.0)],kind=1,sharp=50,cover=False)
    for x,w in((0,.026),(-.052,.012),(.052,.012)):      # the ribs, front to back
        P=[]; 
        for a in np.linspace(-1.05,1.05,13): y=math.cos(a); z=math.sin(a); r=skull(np.array([math.atan2(x,z*.15) if abs(z)>1e-3 else pi/2]),.8)[0]; D_=np.array([x/.16,y,z]); D_/=np.linalg.norm(D_); v=math.acos(-D_[1])/pi; P.append(H_(np.array([math.atan2(D_[0],D_[2])]),v,.0315)[0])
        P=np.array(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=P-HC; N/=np.linalg.norm(N,axis=1)[:,None]; S=np.cross(T,N); s.loft([[p-q*w/2-n*.004,p-q*w*.36+n*.005,p+q*w*.36+n*.005,p+q*w/2-n*.004] for p,q,n in zip(P,S,N)],closed=False,kind=1,sharp=40,cover=False)
    s.zone(1); s.disc(f(np.array([0.]),.19,.012)[0],np.array([0,.30,1.]),.019,.005,10,kind=1); s.dt=[0xf2efe8,0x2f5f9a]
@wear('firehelmet','Fire helmet','hat',5)
def firehelmet(s):
    L=hl(.622,.520,.560); Cr=None; s.zone(0); f=dome(s,L,(.022,.030,.036),6); th=RD(32); W=lambda a: .034+.075*ss(-.1,-1.,np.cos(a)); us=(0,.5,1.); g=lambda a,u,e: (lambda b: b+np.stack([np.sin(a),0*a,np.cos(a)],-1)*(W(a)*u)[...,None]+np.stack([0*a,-.020*u-.030*u*ss(-.1,-1.,np.cos(a))+e,0*a],-1))(f(a,0.)); s.zone(0,.94); s.loft([[*g(np.full(3,a),np.array(us),0.),*g(np.full(3,a),np.array(us[::-1]),-.006)] for a in np.append(th,th[0])],kind=1,sharp=50,cover=False)
    s.zone(0,1.10); [hstrip(s,f(np.full(7,a),np.linspace(.04,.95,7),.0040),np.linspace(.014,.004,7)) for a in RD(8)+pi/8]; s.paint(0xe8d44a); [hstrip(s,f(np.linspace(a-.16,a+.16,4),.13,.0050),.024) for a in(1.2,-1.2,2.0,-2.0,2.8,-2.8)]
    s.zone(1); c=f(np.array([0.]),.10,.010)[0]; s.loft([[(x*.7,c[1]-.012,c[2]+.004),(x*1.,c[1]+.030,c[2]+.004),(x*1.06,c[1]+.066,c[2]-.006),(x*.5,c[1]+.090,c[2]-.018)] for x in(-.036,-.018,0,.018,.036)],closed=False,kind=1,cover=False,sharp=80,flip=True); s.loft([[(x*.7,c[1]-.012,c[2]+.000),(x*1.,c[1]+.030,c[2]+.000),(x*1.06,c[1]+.066,c[2]-.010),(x*.5,c[1]+.090,c[2]-.022)] for x in(-.036,-.018,0,.018,.036)],closed=False,kind=1,cover=False,sharp=80,flip=False); s.dt=[0xe3b341,0xb03a32]
    s.paint(0x1a1a1e); [chin(s,q) for q in(1,-1)]
def chin(s,q,w=.014,v0=.50,d=.014): P=[Hm(np.array([q*a]),v,d-.004*i/6)[0] for i,(a,v) in enumerate(((1.42,v0),(1.34,.40),(1.20,.31),(.95,.225),(.60,.165),(.25,.140),(0.,.134)))]; hstrip(s,P,w)
@wear('helmet_army','Combat helmet','hat',5)
def helmet_army(s):
    L=lambda th: .600-.120*ss(.35,1.05,np.abs(th))-.030*ss(1.9,2.8,np.abs(th)); s.zone(0); f=dome(s,L,(.026,.030,.034,.034),7,H=Hm,n=30); blots(s,f,20,1,1.,'ha1'); blots(s,f,14,0,.62,'ha2',(.10,.20),.0024); th=np.linspace(-pi,pi,37); s.zone(0,.55); hstrip(s,f(th,.012,.0030),.010); s.paint(0x26282a); p=f(np.array([0.]),.30,.004)[0]; s.box((.040,.036,.010),(p,(0,.35,1),(0,1,0)),kind=1,bevel=.004); [s.box((.012,.085,.010),(f(np.array([a]),.16,.005)[0],(math.sin(a),.15,math.cos(a)),(0,.25,1)),kind=1,bevel=.003) for a in(1.55,-1.55)]; [chin(s,q,.013,.46,.016) for q in(1,-1)]; s.dt=[0x8a8a68,0x6a5a40]
@wear('helmet_moto','Motorcycle helmet','hat',6)
def helmet_moto(s):
    L=lambda th: .150+.045*ss(.7,2.4,np.abs(th)); D=.030; th=RD(32); d_=lambda a,v: D+.020*np.maximum(0,np.cos(a))**2*ss(.50,.30,v); f=lambda a,v,e=0.: Hm(np.asarray(a,float),np.asarray(v,float),d_(np.asarray(a,float),np.asarray(v,float))+e); s.zone(0); R=[Hm(th,L(th),.004)]+[f(th,L(th)+(.982-L(th))*u) for u in np.linspace(0,1,11)]; s.loft(R,kind=1,cap=True,sharp=70); s.ch_=np.ones(len(K.HP),bool)
    s.paint(0x14181e); A=np.linspace(-1.12,1.12,15); s.loft([f(A,.355+.05*(np.abs(A)/1.12)**2,.0030),f(A,.42+0*A,.0050),f(A,.50+0*A,.0055),f(A,.575+0*A,.0050),f(A,.625-.05*(np.abs(A)/1.12)**2,.0030)],closed=False,kind=1,sharp=80,cover=False); s.paint(0x5a7086); hstrip(s,f(np.linspace(-.85,-.20,6),np.linspace(.545,.575,6),.0075),.012); s.zone(1); [hstrip(s,f(np.full(9,x),np.linspace(.68,.985,9),.0022),np.linspace(.030,.014,9)) for x in(0.,)]; [hstrip(s,f(np.linspace(q*1.25,q*2.9,9),np.linspace(.40,.56,9),.0022),np.linspace(.050,.016,9)) for q in(1,-1)]; s.paint(0x26282a); [hstrip(s,f(np.linspace(-.22,.22,5),v,.0030),.008) for v in(.215,.25)]; s.dt=[0xa83a32,0xf2efe8]
@wear('helmet_bike','Bicycle helmet','hat',5)
def helmet_bike(s):
    L=hl(.648,.600,.612); s.zone(0); f=dome(s,L,(.024,.036,.040),6); s.paint(0x1c1d21); 
    for a in RD(8)+pi/8: A=np.linspace(.18,.80,6); hstrip(s,f(np.full(6,a),A,.0018),.022*np.sin(np.linspace(.35,pi-.35,6))); 
    for a in RD(8): A=np.linspace(.40,.86,5); hstrip(s,f(np.full(5,a),A,.0018),.015*np.sin(np.linspace(.35,pi-.35,5)))
    s.zone(1); hstrip(s,f(np.linspace(-pi,pi,33),.055,.0018),.014); s.paint(0x26282a); [chin(s,q,.010,.52,.012) for q in(1,-1)]; s.dt=[0x3a7ac0,0xf2efe8]
@wear('policecap','Peaked cap','hat',5)
def policecap(s,gold=False):
    L=hl(.622,.565,.585); under(s,L); th=RD(32); b=H_(th,L(th),.012); cz=b[:,2].mean(); o=np.stack([b[:,0],0*th,b[:,2]-cz],1); o/=np.linalg.norm(o,axis=1)[:,None]; up=lambda q,y: b+o*q+np.stack([0*th,y,0*th],1); c=np.cos(th); s.zone(1); s.loft([H_(th,L(th),.002),up(0,0*th),up(.002,.034+0*th),up(.0,.036+0*th)],kind=1,sharp=45); s.zone(0); R=[up(.0,.034+0*th),up(.030,.060+.012*c),up(.040,.078+.020*c),up(.030,.090+.022*c)]; t0=R[-1]
    for r in(.7,.4,.1): R.append(np.stack([t0[:,0]*r,(t0[:,1]-(.090+.022*c)*(1-r)*.0)-.010*(1-r),cz+(t0[:,2]-cz)*r],1))
    s.loft(R,kind=1,cap=True,sharp=50); s.zone(1,.7); s.paint(0x121316); bill(s,L,.98,.062,.022,.026,.012,.005); s.paint(0xd8b04a); p=up(.006,.064+.012*c); i=int(np.argmin(np.abs(th))); P0=p[i]; s.disc(P0+(0,.004,.010),np.array([0,.2,1.]),.020,.006,8,kind=1); s.paint(0xf0d484); s.disc(P0+(0,.004,.017),np.array([0,.2,1.]),.009,.003,6,kind=1); s.paint(0xd8b04a); A=np.linspace(-1.0,1.0,11); q=H_(A,L(A),.0160); hstrip(s,q+(0,.008,0),.007); s.dt=[0x22304a,0x15161a]
@wear('cookcap','Cook\'s cap','hat',5)
def cookcap(s):
    L=hl(.612,.545,.570); under(s,L); th=RD(28); b=H_(th,L(th),.012); cz=b[:,2].mean(); s.zone(0); R=[H_(th,L(th),.002),b]; top=lambda r,y: np.stack([b[:,0]*r,b[:,1]*0+y,cz+(b[:,2]-cz)*r],1); y0=b[:,1].max(); R+=[b+(0,.036,0)]; R+=[top(1.0,y0+.070),top(.96,y0+.082),top(.7,y0+.088),top(.35,y0+.090),top(.06,y0+.091)]; s.loft(R,kind=1,cap=True,sharp=45); s.zone(0,.84); hstrip(s,np.vstack([b,b[:1]])+(0,.030,0),.0030,.0014); s.dt=[0xf2efe8]
@wear('toque','Chef\'s hat','hat',5)
def toque(s):
    L=hl(.612,.545,.570); under(s,L); th=RD(36); b=H_(th,L(th),.012); cz=b[:,2].mean(); s.zone(0); o=lambda r,y,w=0.: (lambda k: np.stack([b[:,0]*k,b[:,1]*(1-min(1,max(0,(y-.05)/.05)))+(b[:,1].mean())*min(1,max(0,(y-.05)/.05))+y,cz+(b[:,2]-cz)*k],1))(r+w*np.cos(th*12)); s.loft([H_(th,L(th),.002),b,o(1.0,.052)],kind=1,sharp=45); s.zone(0,.98); s.loft([o(.985,.050),o(1.02,.075,.012),o(1.16,.120,.030),o(1.22,.160,.034),o(1.10,.192,.034),o(.80,.206,.022),o(.40,.205,.01),o(.08,.200)],kind=1,cap=True,sharp=70); s.dt=[0xf6f4ee]
@wear('patrolcap','Patrol cap','hat',5)
def patrolcap(s):
    L=hl(.612,.535,.565); under(s,L); th=RD(28); b=H_(th,L(th),.013); cz=b[:,2].mean(); y0=b[:,1].max(); s.zone(0); R=[H_(th,L(th),.002),b,b*(1,0,1)+np.stack([0*th,(b[:,1]+y0+.066)/2,0*th],1),b*(1,0,1)+(0,y0+.066,0)]+[np.stack([b[:,0]*r,np.full(28,y0+.066+h),cz+(b[:,2]-cz)*r],1) for r,h in((.95,.007),(.6,.010),(.2,.011))]; s.loft(R,kind=1,cap=True,sharp=45)
    def f(a,u,e=0.): a=np.asarray(a,float); u=np.broadcast_to(np.asarray(u,float),a.shape); p=H_(a,L(a),.013); r=np.where(u>.55,1-(u-.55)/.45,1.); y=np.where(u>.55,y0+.066+.0105*(1-r)+e,p[...,1]+(y0+.066-p[...,1])*np.minimum(u/.55,1)); k=r+np.where(u>.55,0,e/.16); return np.stack([p[...,0]*k,y,cz+(p[...,2]-cz)*k],-1)
    blots(s,f,16,1,1.,'pc1',(.12,.22),.0030,(.05,.5)); blots(s,f,9,0,.62,'pc2',(.08,.15),.0040,(.05,.5)); s.zone(0); bill(s,L,.98,.068,.010,.026); s.dt=[0x8a8a68,0x6a5a40]
@wear('santahat','Santa hat','hat',5)
def santahat(s):
    L=hl(.620,.540,.572); under(s,L); s.zone(0); th=RD(24); R=[H_(th,L(th)+.02,.012),H_(th,L(th)+(.80-L(th))*.5,.020),H_(th,.79+0*th,.026)]; C=[((.008,1.668,-.012),.110,(.10,1,-.05)),((.026,1.712,-.020),.086,(.30,1,-.1)),((.058,1.748,-.030),.064,(.75,.85,-.15)),((.100,1.760,-.040),.045,(1,.05,-.2)),((.138,1.738,-.050),.031,(.85,-.75,-.2)),((.162,1.694,-.056),.018,(.25,-1,-.1))]
    for c,r,t in C: t=np.array(t,float); t/=np.linalg.norm(t); x=np.cross((0,0,1.),t)*-1 if 0 else np.cross(t,(0,0,1.)); x=x/np.linalg.norm(x)*-1; z=np.cross(x,t); R.append([np.array(c)+(x*-math.sin(a)*-1+z*math.cos(a))*r for a in th])
    s.loft(R,kind=1,cap=True,sharp=80); s.paint(0xf6f4ee); a=np.linspace(-pi,pi,25)[:-1]; s.tube(H_(a,L(a)+.012,.020),lambda u: .024+.002*math.sin(u*60),7,kind=1,closed=True); s.ball(np.array((.168,1.664,-.058)),.030)
def ball(s,c,r,kind=1,n=8): s.loft([[c+np.array([math.sin(a)*math.sin(b),-math.cos(b),math.cos(a)*math.sin(b)])*r for a in np.linspace(-pi,pi,n+1)[:-1]] for b in np.linspace(.12,pi-.12,6)],kind=kind,cap=True,sharp=90,cover=False)
Wear.ball=ball
PETALS=(0xd8322e,0xf0b428,0xe0588c,0x2f7fc0,0xf07a2a,0xf6f1e4,0x9a4ab0)
def flower3(s,p,n,r,c,kind=1,k=6): n=np.asarray(n,float); n/=np.linalg.norm(n); x=np.cross((0,1.,.01),n); x/=np.linalg.norm(x); y=np.cross(n,x); s.paint(c); V=[p+n*.004]; F=[]; [V.append(p+(x*math.cos(a)+y*math.sin(a))*r*(1 if i%2 else .70)+n*(.014 if i%2 else .004)) for i,a in enumerate(np.linspace(0,TAU,2*k+1)[:-1])]; m=2*k; F=[(0,1+i,1+(i+1)%m) for i in range(m)]; s.add(np.array(V),F+[f[::-1] for f in F],kind=kind,cover=False,sharp=20); s.paint(0xf6e6a0 if c!=0xf0b428 else 0x8a4a1a); s.disc(p+n*.005,n,r*.30,r*.22,6,kind=kind)
@wear('flowercrown','Flower crown','hat',5)
def flowercrown(s):
    L=hl(.705,.640,.665); s.paint(0x3a7a3a); a=RD(24); s.tube(H_(a,L(a),.018),.008,5,kind=1,closed=True); r_=rnd('fc')
    for i,t in enumerate(RD(13)): v=float(L(np.array([t]))[0]); p=H_(np.array([t]),v+(.016 if i%2 else -.006),.028)[0]; n=p-HC; flower3(s,p,n+(0,.05,0),.047 if i%2 else .038,PETALS[i%7])
@wear('bandana','Bandana','hat',5)
def bandana(s):
    L=hl(.640,.480,.560); s.zone(0); f=dome(s,L,(.010,.014,.013),6); s.zone(1); r_=rnd('bd')
    for i,u in enumerate((.10,.26,.44,.64)):
        for a in RD(int(20*(1-u*.6)))+i*.2: p=np.array([a+x for x in(0,.045,0,-.045)]),np.array([u-.022,u,u+.022,u]); V=f(p[0],p[1],.0014); s.add(V,[(0,1,2),(0,2,3)],kind=1,cover=False,flat=True)
    s.zone(0,.92); k=f(np.array([pi]),.05,.010)[0]; s.ball(k,.020); [s.loft([[k+(q*.004,-.004,-.004),k+(q*.016,.004,-.006)],[k+(q*.020,-.040,-.018),k+(q*.044,-.030,-.016)],[k+(q*.026,-.090,-.016),k+(q*.036,-.086,-.014)]],closed=False,kind=1,cover=False,flip=g) for q in(1,-1) for g in(0,1)]; s.dt=[0xa83a32,0xf2efe8]
@wear('bandana_face','Bandana over the face','face',5)
def bandana_face(s):
    s.zone(0); A=np.linspace(-pi,pi,29)[:-1]; top=lambda a: .405-.02*(np.abs(a)/pi); bot=lambda a: .300-.255*np.exp(-(a/.75)**2); f=lambda a,u,e=0.: Hm(np.asarray(a,float),top(np.asarray(a,float))+(bot(np.asarray(a,float))-top(np.asarray(a,float)))*np.asarray(u,float),.010+e+.018*np.asarray(u,float)*np.maximum(0,np.cos(np.asarray(a,float)))); s.loft([f(A,u) for u in(1.,.75,.5,.25,0.)],kind=1,sharp=80); s.zone(1); [s.add(f(np.array([a,a+.04,a,a-.04]),np.array([u+.04,u,u-.04,u]),.0014),[(0,1,2),(0,2,3)],kind=1,cover=False,flat=True) for u in(.25,.5,.75) for a in np.arange(-1.2,1.21,.24)+(.12 if u==.5 else 0)]; s.zone(0,.92); k=Hm(np.array([pi]),.36,.018)[0]; s.ball(k,.016); s.dt=[0xa83a32,0xf2efe8]
@wear('mask','Surgical mask','face',5)
def mask(s):
    s.zone(0); A=np.linspace(-.80,.80,11); f=lambda a,v,e=0.: Hm(np.asarray(a,float),np.asarray(v,float),.0085+e); q=1-(np.abs(A)/.80)**3; s.loft([f(A,.195-.055*q+.05*(1-q)),f(A,.215-.02*q+.05*(1-q),.003),f(A,.280+0*A,.003),f(A,.345+0*A,.003),f(A,.385+.022*q,.0)],closed=False,kind=1,sharp=80); s.zone(0,.82); [hstrip(s,f(A[1:-1],v,.0042),.0040) for v in(.262,.300,.338)]; s.paint(0xf2f2ee); [s.tube([f(np.array([g*.78]),v)[0],Hm(np.array([g*1.15]),w,.010)[0],Hm(np.array([g*1.62]),.49,.010)[0]],.0022,4,kind=1) for g in(1,-1) for v,w in((.375,.43),(.235,.33))]; s.dt=[0x8fc0d8]
_fx=None
def facez(x):      # how far forward the face stands at eye height, x metres off its middle
    global _fx
    if _fx is None: A=np.linspace(-1.45,1.45,59); Q=np.array([Hm(A,v,0.) for v in(.42,.45,.48)]).max(0); o=np.argsort(Q[:,0]); _fx=(Q[o,0],Q[o,2])
    return np.interp(x,*_fx)
def frames(s,w=.104,h=.080,r=.026,x0=.073,y=1.420,t=.0050,lens=None,z=0,bridge=.012,th=.0056,out=.012):      # spectacles
    zz=lambda x: float(.55*facez(x)+.45*facez(.03)-.10*max(0,abs(x)-.09))+out
    for q in(1,-1):
        O=rrect(w,h,r,3); g=lambda u,v,k=1.: np.array([q*x0+u*k,y+v*k,zz(q*x0+u*k)]); R=[[g(u,v,k)+(0,0,e) for u,v in O] for k,e in((1.,-.003),(1.,.004),(1-2*th/h,.004),(1-2*th/h,-.003))]; s.zone(z); s.loft(R+[R[0]],kind=1,sharp=40,cover=False)
        if lens is not None: s.paint(lens); V=[g(u,v,.96) for u,v in O]; m=len(V); s.add(np.array(V+[g(0,0)]),[(i,(i+1)%m,m) for i in range(m)],kind=1,cover=False,flat=True); s.paint(0x6a7c8c if lens<0x404040 else 0xffffff); a=[g(-w*.30,h*.10)+(0,0,.0012),g(-w*.14,h*.32)+(0,0,.0012)]; hstrip(s,a,.0060,N=(0,0,1.))
        s.zone(z); e=g(q*w*.49,h*.18); s.tube([e,Hm(np.array([q*1.22]),.500,.007)[0],Hm(np.array([q*1.40]),.508,.007)[0],H_(np.array([q*1.62]),.512,.008)[0]],.0034,4,kind=1)
    a=x0-w*.47; s.tube([(-a,y+bridge,zz(a)),(0,y+bridge+.006,zz(0)+.006),(a,y+bridge,zz(a))],.0036,5,kind=1)
@wear('glasses','Glasses','face',5)
def glasses(s): frames(s); s.dt=[0x2a2420]
@wear('glasses_round','Round glasses','face',5)
def glasses_round(s): frames(s,.092,.092,.046,.070,1.420,.004,None,0,.008,.0046); s.dt=[0xc89a3a]
@wear('sunglasses','Sunglasses','face',5)
def sunglasses(s): frames(s,.106,.074,.026,.072,1.422,.005,0x15181c); s.dt=[0x1a1a1e]
@wear('safetyglasses','Safety glasses','face',5)
def safetyglasses(s): frames(s,.118,.082,.030,.070,1.420,.004,0xc4d6de,0,.012,.0040); s.dt=[0xe3b341]
def cups(s,r=.040,mic=False,z=0,t=.026):
    s.paint(0x26282a); A=np.linspace(-pi/2,pi/2,15); P=[]; 
    for a in A: D_=np.array([math.sin(a),math.cos(a),-.06]); D_/=np.linalg.norm(D_); P.append(H_(np.array([math.atan2(D_[0],D_[2])]),math.acos(-D_[1])/pi,.040)[0])
    s.loft([[p+(0,0,g*.012)+(p-HC)/np.linalg.norm(p-HC)*e for g,e in((-1,-.003),(-1,.003),(1,.003),(1,-.003))] for p in P]+[],kind=1,sharp=40,cover=False)
    for q in(1,-1): c=np.array([q*.168,1.440,-.012]); s.paint(0x1a1b1e); s.disc(c-(q*.004,0,0),np.array([q,0,0]),r,t*.55,14,kind=1,dome=0); s.zone(z); s.disc(c+(q*t*.45,0,0),np.array([q,0,0]),r*.88,t*.62,14,kind=1)
    if mic: s.paint(0x26282a); s.tube(spline([(.172,1.425,.010),(.172,1.375,.075),(.140,1.345,.140),(.085,1.338,.178)],4),.0032,5,kind=1); s.ball(np.array((.078,1.338,.182)),.011)
@wear('headset','Phone headset','hat',5)
def headset(s): cups(s,.032,True,0,.020); s.dt=[0x3a7ac0]
@wear('earmuffs','Hearing protection','hat',5)
def earmuffs(s): cups(s,.046,False,0,.036); s.dt=[0xe3b341]
@wear('headphones','Headphones','hat',5)
def headphones(s): cups(s,.042,False,0,.026); s.dt=[0xf2efe8]
# ------------------------------------------------------------------ worn on the rest
def skinof(s,what='trunk',d=0.): sh=region(what); sh.P=sh.P+sh.SN*d; s.tg=sh; return sh
def tryat(s,*a):
    try: return s.at(*a)
    except ValueError: return None
@wear('tie','Tie','extra',2.5)
def tie(s):
    skinof(s,'trunk',.0125); s.zone(0); f=lambda x,y,e: (lambda q: q[0][0]+q[1][0]*e)(s.at('T',[x/.09],y)); R=[]
    for y,w,e in((1.150,.013,.0010),(1.110,.016,.0014),(1.02,.0205,.0016),(.93,.0245,.0020),(.872,.0270,.0030),(.845,.0010,.0030)): R.append([f(x,y,e+.0025*(1-abs(x)/w)) for x in(-w,0,w)])
    s.loft(R[::-1],closed=False,cover=False,sharp=80); s.zone(0,.9); s.loft([[f(x,y,.0030+.006*(1-abs(x)/.020)) for x in(-w,0,w)] for y,w in((1.146,.0115),(1.182,.0185))],closed=False,cover=False,sharp=80); s.zone(1,1.); [s.line([(-w,-.010),(w,.010)],'T',0,y,.0040,lift=.0052,step=0) for y,w in((1.08,.015),(1.04,.017),(1.0,.019),(.96,.020),(.92,.021))]; s.dt=[0x8c2f2c,None]
@wear('bowtie','Bow tie','extra',2.5)
def bowtie(s): skinof(s,'trunk',.0125); s.zone(0); p=s.at('T',[0.],1.172)[0][0]+(0,0,.007); s.ball(p,.008,kind=0); [s.loft([[p+(q*x,h,z+.006*g) for g,h in((0,-a),(1,0),(0,a))] for x,a,z in((.004,.006,0),(.020,.015,-.001),(.036,.018,-.005))],closed=False,cover=False,flip=(q<0)) for q in(1,-1)]
@wear('suspenders','Suspenders','extra',2.6)
def suspenders(s):
    skinof(s,'trunk',.0150); s.zone(0)
    for q in(1,-1): Q=[s.at('T',[q*a],y)[0][0] for a,y in((.62,.815),(.60,.92),(.58,1.03))]+[np.array((q*.068,1.140,.064)),np.array((q*.076,1.212,-.010)),np.array((q*.066,1.140,-.086))]+[s.at('T',[pi-q*a],y)[0][0]-(0,0,.002) for a,y in((.40,1.02),(.10,.93),(.14,.815))]; s.zone(0); s.strap(spline(Q,3),.022,.003); s.paint(0xc9ccd0); [s.box((.020,.026,.005),(Q[i],Q[i]-(0,Q[i][1],ZC),(0,1,0)),bevel=.003) for i in(0,-1)]
@wear('badge','Badge','extra',6)
def badge(s):
    skinof(s,'trunk',.012); s.paint(0x1a1a1e); q=s.at('T',[.66],1.092); p,n=q[0][0],q[1][0]; s.box((.034,.042,.018),(p+n*.007,n,(0,1,0)),bevel=.004); s.zone(0); x=np.cross((0,1,0),n); x/=np.linalg.norm(x); y=np.cross(n,x); c=p+n*.0165; V=[c+n*.004]; m=14; [V.append(c+(x*math.sin(a)+y*math.cos(a))*(.0195 if i%2==0 else .0105)) for i,a in enumerate(np.linspace(0,TAU,m+1)[:-1])]; s.add(np.array(V),[(0,1+(i+1)%m,1+i) for i in range(m)],cover=False,sharp=20); s.zone(0,1.3); s.disc(c+n*.003,n,.0075,.003,8); s.dt=[0xe3b341]
@wear('nametag','Name tag','extra',6)
def nametag(s): skinof(s,'trunk',.013); q=s.at('T',[.58],1.060); s.zone(0); s.box((.044,.018,.005),(q[0][0]+q[1][0]*.001,q[1][0],(0,1,0)),bevel=.003); s.paint(0x3a3a3e); s.words('HELLO','T',.58,1.0605,.007,'block',.034,lift=.0042); s.dt=[0xf2efe8]
def vee(s,y,w,z=0,d=.018,spread=.052):
    skinof(s,'trunk',d); s.zone(z)
    for q in(1,-1): Q=[s.at('T',[q*.03],y)[0][0],s.at('T',[q*.30],(y+1.13)/2+.01)[0][0],np.array((q*spread,1.150,.058+d*.4)),np.array((q*(spread+.012),1.206,-.010)),np.array((q*.040,1.206,-.068-d*.3)),np.array((0,1.192,-.090-d*.4))]; s.strap(spline(Q,3),w,.0025)
@wear('lanyard','Lanyard and card','extra',3.5)
def lanyard(s): vee(s,.985,.012,0,.0185); q=s.at('T',[0.],.940); p,n=q[0][0]+q[1][0]*.004,q[1][0]; s.paint(0xc9ccd0); s.box((.010,.018,.005),(s.at('T',[0.],.978)[0][0]+n*.004,n,(0,1,0))); s.paint(0xf6f4ee); s.box((.052,.070,.004),(p,n,(0,1,0)),bevel=.004); s.zone(0); s.box((.050,.016,.0046),(p+(0,.024,0),n,(0,1,0))); s.paint(0x8a9098); s.box((.020,.022,.0050),(p+(-.010,-.006,0),n,(0,1,0))); [s.box((.016,.003,.0050),(p+(.012,-.002-.007*i,0),n,(0,1,0))) for i in range(3)]; s.dt=[0x3a7ac0]
@wear('stethoscope','Stethoscope','extra',6)
def stethoscope(s):
    skinof(s,'trunk',.030); s.zone(0); g=lambda a,y: s.at('T',[a],y)[0][0]; A=[np.array((0,1.200,-.104)),np.array((.056,1.216,-.070)),np.array((.080,1.218,-.004)),np.array((.074,1.160,.074)),g(.62,1.06),g(.50,.985)]; B_=[a*(-1,1,1) for a in A[:4]]+[g(-.62,1.05),g(-.56,.96),g(-.40,.915),g(-.16,.93),g(-.06,.965)]; s.tube(spline(A,4),.0052,6); s.tube(spline(B_,4),.0052,6); s.paint(0xc9ccd0); e=s.at('T',[.50],.970); s.disc(e[0][0]-e[1][0]*.004,e[1][0],.0205,.009,12); s.zone(0); s.disc(e[0][0]+e[1][0]*.005,e[1][0],.014,.003,10); s.paint(0xc9ccd0); p=g(-.06,.965); [s.tube([p,p+(q*.010,.022,.002),p+(q*.017,.046,.0)],.0028,5) for q in(1,-1)]; s.dt=[0x22242a]
@wear('scarf','Scarf','extra',5)
def scarf(s):
    s.zone(0); a=RD(20); P=np.stack([np.sin(a)*(.092+.004*np.cos(a)),1.198+.022*-np.cos(a),np.cos(a)*.090-.012],1); s.tube(P,lambda u: .030+.003*math.sin(u*31),8,closed=True); skinof(s,'trunk',.026); R=[]
    for y,w in((1.180,.026),(1.10,.030),(1.02,.031),(.94,.032),(.880,.033)): q=[s.at('T',[t/.09],y) for t in(.030-w,.030,.030+w)]; R.append([x[0][0]+x[1][0]*(.006 if i==1 else 0) for i,x in enumerate(q)])
    s.loft(R[::-1],closed=False,cover=False,sharp=80); s.loft([[p-(0,0,.006) for p in r] for r in R],closed=False,cover=False,sharp=80); s.zone(1); [s.line([(-.032,0),(.032,0)],'T',.030/.09,y,.009,lift=.0075,step=0) for y in(1.0,.965,.93,.90)]; s.dt=[0xa83a32,0xf2efe8]
@wear('bandana_neck','Neckerchief','extra',5)
def bandana_neck(s):
    s.zone(0); a=RD(20); P=np.stack([np.sin(a)*.082,1.200+.014*-np.cos(a),np.cos(a)*.080-.012],1); s.tube(P,.015,6,closed=True); skinof(s,'trunk',.020); g=lambda x,y,e=0.: (lambda q: q[0][0]+q[1][0]*e)(s.at('T',[x/.09],y)); s.loft([[g(x,y,.004*(1-abs(x)/max(w,1e-4))) for x in(-w,-w/2,0,w/2,w)] for y,w in((1.055,.001),(1.09,.024),(1.13,.046),(1.165,.060))],closed=False,cover=False,sharp=80); s.zone(1); [s.line([(-.004,0),(.004,0)],'T',x/.09,y,.008,lift=.0050,step=0) for x,y in((-.030,1.145),(0,1.145),(.030,1.145),(-.015,1.120),(.015,1.120),(0,1.092))]; s.dt=[0xa83a32,0xf2efe8]
@wear('necklace','Necklace','extra',3.5)
def necklace(s): skinof(s,'trunk',.006); s.zone(0); A=np.linspace(-1,1,13); s.tube([s.at('T',[a*.62],1.105+.055*a*a)[0][0] for a in A]+[np.array((.070,1.196,-.010)),np.array((.044,1.205,-.062)),np.array((0,1.198,-.082)),np.array((-.044,1.205,-.062)),np.array((-.070,1.196,-.010))],.0020,4,closed=True); q=s.at('T',[0.],1.098); s.ball(q[0][0]+q[1][0]*.002,.0065,kind=0); s.dt=[0xd8b04a]
def bagbox(s,c,out,size,z=0,flap=.45,round_=.020,k=1.):      # a bag: c its middle, out the way it faces
    out=np.asarray(out,float); out/=np.linalg.norm(out); w,h,d=size; s.zone(z,k); x=np.cross((0,1.,0),out); x/=np.linalg.norm(x); y=np.cross(out,x); O=rrect(w,h,round_,2); m=len(O); sec=lambda q,t: [c+x*u*q+y*v*q+out*t for u,v in O]; s.loft([sec(.94,-d/2),sec(1.,-d*.30),sec(1.,d*.28),sec(.92,d/2)],cover=False,sharp=50,cap=True); s.add(np.array(sec(.94,-d/2)),[(0,i+1,i) for i in range(1,m-1)],cover=False)
    if flap: s.zone(z,k*.84); V=lambda u,v,t: c+x*u+y*v+out*t; e=d/2+.004; s.loft([[V(-w*.47,h*.46,d*.1),V(w*.47,h*.46,d*.1)],[V(-w*.48,h*.42,e),V(w*.48,h*.42,e)],[V(-w*.46,h*(.5-flap)+.01,e+.001),V(w*.46,h*(.5-flap)+.01,e+.001)],[V(-w*.36,h*(.5-flap)-.004,e),V(w*.36,h*(.5-flap)-.004,e)]],closed=False,cover=False,sharp=40,flip=True)
    return x,y,out
@wear('purse','Purse','extra',6)
def purse(s):
    skinof(s,'low',.030); a=2.05; q=s.at('T',[a],.700); c=q[0][0]+np.array([math.sin(a),0,math.cos(a)])*.040; x,y,o=bagbox(s,c,(math.sin(a),0,math.cos(a)),(.165,.120,.058)); s.paint(0xd8b04a); s.disc(c+o*.034+y*-.006,o,.008,.004,8); s.zone(0,.85); T=[c+x*.07+y*.055,np.array((.150,.900,-.075)),np.array((.112,1.12,-.066)),np.array((.106,1.222,-.012)),np.array((.112,1.12,.050)),np.array((.150,.900,.020)),c-x*.07+y*.055]; s.strap(spline(T,3),.012,.003); s.dt=[0x5a2f2a]
@wear('satchel','Satchel','extra',6)
def satchel(s):
    skinof(s,'low',.030); a=-2.05; q=s.at('T',[a],.680); c=q[0][0]+np.array([math.sin(a),0,math.cos(a)])*.044; x,y,o=bagbox(s,c,(math.sin(a),0,math.cos(a)),(.215,.165,.066),flap=.62); s.paint(0xc9a24a); [s.box((.012,.018,.006),(c+o*.040+x*u-y*.030,o,(0,1,0)),bevel=.002) for u in(-.055,.055)]; skinof(s,'trunk',.026); g=lambda t,yy: s.at('T',[t],yy)[0][0]; s.zone(0,.85); T=[c+x*.09+y*.07 if (x@np.array([0,0,1.]))>0 else c-x*.09+y*.07,g(-1.05,.86),g(-.35,.97),g(.25,1.07),np.array((.066,1.150,.074)),np.array((.082,1.226,-.008)),np.array((.060,1.150,-.100)),g(pi-.25,1.06),g(-pi+.45,.95),g(-pi+.95,.84),c-x*.09+y*.07 if (x@np.array([0,0,1.]))>0 else c+x*.09+y*.07]; s.strap(spline(T,3),.022,.004); s.dt=[0x7a4a2a]
@wear('backpack','Backpack','extra',6)
def backpack(s,big=False):
    skinof(s,'trunk',.026); w,h,d=(.240,.330,.120) if not big else (.280,.430,.170); y0=.985 if not big else 1.02; zb=s.at('T',[pi],1.0)[0][0][2]; c=np.array([0,y0,zb-d/2+.006]); s.zone(0); O=rrect(w,h,.050,3); m=len(O); sec=lambda q,t,e=0.: [c+np.array([-u*q,v*q+e,-t]) for u,v in O]; s.loft([sec(.94,-d/2),sec(1.,-d*.34),sec(1.,d*.22),sec(.90,d*.44),sec(.74,d*.52)],cover=False,sharp=55,cap=True); s.zone(0,.92); O2=rrect(w*.78,h*.42,.034,3); s.loft([[c+np.array([-u*q,v*q-h*.20,-t]) for u,v in O2] for q,t in((1.02,d*.36),(1.,d*.60),(.90,d*.74))],cover=False,sharp=55,cap=True); s.zone(1); A=np.linspace(0,pi,13); s.strap3([c+np.array([math.cos(a)*w*.44,h*.12+math.sin(a)*h*.30,-d*.475]) for a in A],.007); s.strap3([c+np.array([x,-h*.02,-d*.735]) for x in np.linspace(w*.30,-w*.30,5)],.006); s.zone(0,.8); s.tube(spline([c+(.030,h*.49,d*.40),c+(.020,h*.58,d*.36),c+(-.020,h*.58,d*.36),c+(-.030,h*.49,d*.40)],3),.006,5)
    g=lambda t,yy: s.at('T',[t],yy)[0][0]
    for q in(1,-1): s.zone(0,.84); T=[c+(q*w*.30,h*.40,d*.45),np.array((q*.086,1.196,-.080)),np.array((q*.092,1.232,-.010)),np.array((q*.084,1.160,.070)),g(q*.78,1.04),g(q*1.05,.94),g(q*1.65,.875),c+(q*w*.44,-h*.36,d*.44)]; s.strap(spline(T,3),.030,.006)
    s.dt=[0x3a5a7a,0xe3b341]
def strap3(s,P,w,n=(0,0,-1.)): P=np.asarray(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.broadcast_to(np.asarray(n,float),P.shape); S=np.cross(T,N); V=np.concatenate([P+S*w/2,P-S*w/2]); m=len(P); i=np.arange(m-1); F=np.concatenate([np.stack([i,i+m,i+1],1),np.stack([i+1,i+m,i+m+1],1)]); F=F if np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])@N[0]>0 else F[:,::-1]; s.add(V,F,N=np.concatenate([N,N]),cover=False,flat=True)
Wear.strap3=strap3
@wear('rucksack','Rucksack','extra',6)
def rucksack(s): backpack(s,True); s.zone(1); c=np.array([0,1.26,-.18]); s.loft([[c+np.array([x,math.cos(a)*.048,math.sin(a)*.048]) for a in np.linspace(0,TAU,11)[:-1]] for x in(-.150,-.145,.145,.150)],cover=False,sharp=45,flip=True); s.zone(1,.7); [s.disc(c+(q*.150,0,0),np.array([q,0,0.]),.047,.003,10,dome=0) for q in(1,-1)]; s.dt=[0x5a5f3c,0x8a7250]
def beltring(s,h,d,z=0,k=1.,y=.800): s.zone(z,k); s.last=skinof(s,'low',0.); Q=[]; th=RD(28); R=[]; [R.append((lambda q: q[0]*(1,0,1)+q[1]*e*(1,0,1)+np.stack([0*th,np.full(28,y+dy),0*th],1))(s.at('T',th,min(y,.800)))) for dy,e in((-h/2,d-.006),(-h/2,d),(h/2,d),(h/2,d-.006))]; s.loft(R,cover=False,sharp=45)
def onbelt(s,a,size,y,d,z=None,k=1.,b=.004): q=s.at('T',[a],min(y,.79)); n=np.array([math.sin(a),0,math.cos(a)]); c=q[0][0]*(1,0,1)+(0,y,0)+n*(d+size[2]/2); s.zone(z,k) if z is not None else None; s.box(size,(c,n,(0,1,0)),bevel=b); return c,n
@wear('dutybelt','Duty belt','extra',5.5)
def dutybelt(s):
    beltring(s,.034,.020); s.paint(0xc9ccd0); onbelt(s,0,(.036,.030,.004),.800,.020); D=.021; [onbelt(s,a,(.030,.046,.022),.796,D,0,.9) for a in(.42,.74)]; onbelt(s,1.45,(.040,.052,.028),.794,D,0,.9); s.paint(0x26282a); c,n=onbelt(s,2.1,(.034,.076,.026),.800,D); s.tube([c+(0,.036,0),c+(0,.085,-.002)],.004,5); c,n=onbelt(s,-1.72,(.040,.110,.030),.752,D,0,.8); s.paint(0x1c1d21); s.box((.024,.050,.030),(c+(0,.072,-.006),n,(0,1,.25)),bevel=.005); s.paint(0xc9ccd0); [s.tube([c+np.array([math.sin(t)*.013,-.012+math.cos(t)*.013,0]) for t in np.linspace(0,TAU,9)[:-1]],.0022,4,closed=True) for c in(s.at('T',[pi-.5],.785)[0][0]*(1,0,1)+(0,.785,0)+np.array([math.sin(pi-.5),0,math.cos(pi-.5)])*.030,)]; s.dt=[0x1a1b1f]
@wear('toolbelt','Tool belt','extra',5.5)
def toolbelt(s):
    beltring(s,.032,.020); s.paint(0xc9ccd0); onbelt(s,0,(.034,.030,.004),.800,.020); 
    for q in(1,-1): c,n=onbelt(s,q*1.05,(.092,.088,.040),.758,.018,0,1.04,.012); onbelt(s,q*1.05,(.070,.050,.030),.742,.050,0,.88,.008)
    c,n=onbelt(s,-1.75,(.020,.030,.010),.785,.020,0,.7); s.paint(0x8a5a34); s.tube([c+n*.014+(0,-.130,0),c+n*.014+(0,.030,0)],.0085,6); s.paint(0x5a6068); s.box((.070,.026,.026),(c+n*.014+(0,.044,0),n,(0,1,0)),bevel=.005); s.paint(0xe3b341); onbelt(s,1.75,(.045,.045,.030),.775,.020,b=.008); s.dt=[0x8a5a34]
@wear('fannypack','Belt bag','extra',5.5)
def fannypack(s): beltring(s,.018,.020); c,n=onbelt(s,.25,(.150,.080,.050),.790,.020,0,1.,.022); s.zone(1); s.strap3([c+n*.026+(x,.014,0) for x in np.linspace(-.055,.055,5)],.006,n); s.dt=[0x3a7ac0,0xf2efe8]
@wear('gloves','Gloves','hands',3)
def gloves(s,top=.715,d=.0050): s.zone(0); s.glove=dict(z=0,c=[.5,.5,.5]); sh=region('arms').clip(lambda c: top-c.P[:,1]).clip(lambda c: c.P[:,1]-.655); u=np.clip((sh.P[:,1]-.66)/(top-.66),0,1); sh.P=sh.P+sh.SN*(.0026+(d-.0026)*u)[:,None]; s.sheet(sh); [ribs(s,sh,l,.008,dark=.8,lift=.002) for l in sh.loops() if sh.P[l][:,1].mean()>top-.01]
@wear('gloves_work','Work gloves','hands',3)
def gloves_work(s): gloves(s,.770,.0170); s.dt=[0xc89a5a]
@wear('gloves_medical','Medical gloves','hands',3)
def gloves_medical(s): gloves(s,.730,.0030); s.dt=[0x5a8fc0]
@wear('watch','Watch','extra',3)
def watch(s): sh=region('arms').clip(lambda c: c.P[:,0]); sh.P=sh.P+sh.SN*.002; s.tg=sh; s.zone(0); s.line([(u,0) for u in np.linspace(-pi,pi,15)],'armL',0,.712,.014,rad=1,step=0,lift=.0030); q=s.at('armL',[pi/2],.712); s.paint(0xc9ccd0); s.disc(q[0][0],q[1][0],.0125,.007,10,q[2][0],q[3][0]); s.paint(0xf6f4ee); s.disc(q[0][0]+q[1][0]*.0062,q[1][0],.0095,.0012,10,q[2][0],q[3][0]); s.dt=[0x2a1c14]
# ------------------------------------------------------------------ wounds, blood, bandages (dark flat colours, painted; for the dead, and bandages for the living)
BLOOD=(0x4a0d10,0x6e1417,0x2c0709)
def blob(seed,r,n=13,rough=.38,stretch=(1,1)): q=rnd(seed); return [(math.sin(a)*r*stretch[0]*(1-rough*q.random()),math.cos(a)*r*stretch[1]*(1-rough*q.random())) for a in np.linspace(0,TAU,n+1)[:-1]]
def gash(s,base,th,y,r,seed,lift=.0030,st=(1,1),teeth=0):      # torn skin: a dark rim, red inside, darker still in the middle
    def lay(p,l,c):
        s.paint(c)
        try: s.patch(p,base,th,y,lift=l,g=max(.02,r*.7))
        except ValueError: pass
    lay(blob(seed,r,15,.34,st),lift,BLOOD[0]); lay(blob(str(seed)+'m',r*.72,13,.30,st),lift+.0014,BLOOD[1]); lay(blob(str(seed)+'i',r*.36,9,.30,st),lift+.0026,BLOOD[2]); q=rnd(str(seed)+'t'); s.paint(BLOOD[0])
    for k in range(teeth):
        a=k/teeth*TAU
        try: s.patch(blob(f'{seed}{k}',r*.13,6,.2),base,th+math.sin(a)*r*1.35*st[0]/s.rad(base,th,y),y+math.cos(a)*r*1.25*st[1],lift=lift,g=1)
        except ValueError: pass
def runs(s,base,th,y,n,ln,seed,lift=.0026,w=.006,spread=.05):      # what has run down from it
    q=rnd(seed); s.paint(BLOOD[0])
    for k in range(n):
        u=(k-(n-1)/2)*spread/max(1,n-1)*2+q.uniform(-.006,.006); l=ln*q.uniform(.45,1.)
        try: s.line([(u,0),(u+q.uniform(-.004,.004),-l*.5),(u+q.uniform(-.006,.006),-l)],base,th,y,w*q.uniform(.7,1.2),lift=lift,taper=False,step=.04)
        except ValueError: pass
def wound(name,title,base,th,y,r,st=(1,1),teeth=0,run=0,ln=.10,what='trunk',lift=.0030):
    def f(s): s.lo=1.; s.hi=1.; skinof(s,what,0.); s.hang=None; run and runs(s,base,th,y-r*.6,run,ln,name,spread=r*.8); gash(s,base,th,y,r,name,lift,st,teeth)
    wear(name,title,'wound',.2)(f)
wound('wound_shoulder','Bite, shoulder','T',1.15,1.135,.036,(1.1,.8),9,3,.09); wound('wound_chest','Wound, chest','T',-.45,1.02,.050,(1.1,1.),0,4,.13); wound('wound_belly','Wound, belly','T',.30,.90,.058,(1.2,.85),0,4,.12); wound('wound_back','Wound, back','T',pi-.4,1.03,.052,(1.,1.2),0,3,.14)
wound('wound_arm_l','Bite, left arm','armL',1.2,.800,.030,(1.1,1.),8,2,.06,'arms'); wound('wound_arm_r','Bite, right arm','armR',-1.2,.990,.030,(1.1,1.),8,3,.10,'arms'); wound('wound_leg_l','Gash, left leg','legL',.5,.50,.036,(.7,1.5),0,3,.12,'low'); wound('wound_leg_r','Gash, right leg','legR',-.6,.26,.030,(.7,1.4),0,3,.09,'low')
def hblob(s,p,th,v,d,c,H=Hm): s.paint(c); P=np.array(p); V=H(th+P[:,0]/(.165*max(.4,math.sin(v*pi))),v+P[:,1]/(.165*pi),d); V=np.vstack([V,H(np.array([th]),np.array([v]),d)]); n=len(P); F=np.array([(i,(i+1)%n,n) for i in range(n)]); F=F if np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])@(V[n]-HC)>0 else F[:,::-1]; s.add(V,F,kind=1,cover=False,flat=True)
def hgash(s,th,v,r,seed,d=.0030,st=(1,1)): hblob(s,blob(seed,r,15,.34,st),th,v,d,BLOOD[0],H_); hblob(s,blob(str(seed)+'m',r*.70,13,.3,st),th,v,d+.0016,BLOOD[1],H_); hblob(s,blob(str(seed)+'i',r*.34,9,.3,st),th,v,d+.0028,BLOOD[2],H_)
def hruns(s,pts,w=.006,d=.0026,c=0): s.paint(BLOOD[c]); [hstrip(s,H_(np.linspace(a[0],b[0],5),np.linspace(a[1],b[1],5),d),np.linspace(w,w*.6,5)) for a,b in pts]
@wear('wound_cheek','Torn cheek','wound',5)
def wound_cheek(s):
    s.lo=1.; s.hi=1.; hgash(s,.92,.330,.044,'ck',st=(1.2,.85)); s.paint(0xd8cfb0); [hstrip(s,H_(np.array([a,a+.012]),np.array([.332,.332]),.0070),.017) for a in np.linspace(.80,1.02,6)]; hruns(s,[((.86,.29),(.84,.20)),((.98,.29),(1.0,.21)),((.92,.28),(.92,.16))])
@wear('wound_brow','Cut over the eye','wound',5)
def wound_brow(s): s.lo=1.; s.hi=1.; hgash(s,-.42,.635,.034,'bw',st=(1.4,.6)); hruns(s,[((-.36,.61),(-.62,.40)),((-.44,.61),(-.74,.36)),((-.50,.61),(-.88,.42))],.0065)
@wear('wound_scalp','Wound on the head','wound',5)
def wound_scalp(s): s.lo=1.; s.hi=1.; hgash(s,1.1,.760,.046,'sc',.020); hruns(s,[((1.12,.70),(1.18,.50)),((1.02,.70),(.98,.44)),((1.22,.70),(1.34,.52))],.007,.006)
@wear('wound_throat','Bite, throat','wound',5)
def wound_throat(s): s.lo=1.; s.hi=1.; skinof(s,'trunk',0.); a=np.linspace(-.1,1.2,9); hgash(s,.55,.120,.036,'th',st=(1.3,.8)); runs(s,'T',.45,1.150,5,.17,'thr',spread=.055)
@wear('blood_mouth','Blood, mouth','wound',5)
def blood_mouth(s):
    s.lo=1.; s.hi=1.; s.paint(BLOOD[0]); q=rnd('bm'); n=26; A=np.linspace(0,TAU,n+1)[:-1]; O=np.array([(math.sin(a)*(.40+.10*q.random()),.268+math.cos(a)*(.062+.030*q.random())-(.045*q.random() if math.cos(a)<-.3 else 0)) for a in A]); I=np.array([(math.sin(a)*.17,.292+math.cos(a)*.018) for a in A]); d=.0022; V=np.vstack([H_(O[:,0],O[:,1],d),H_(I[:,0],I[:,1],d)]); F=np.array([t for i in range(n) for j in[(i+1)%n] for t in((i,j,n+j),(i,n+j,n+i))]); F=F if np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])@(V[0]-HC)>0 else F[:,::-1]; s.add(V,F,kind=1,cover=False,flat=True); hruns(s,[((.10,.22),(.10,.13)),((-.12,.22),(-.13,.11)),((-.02,.22),(-.02,.15)),((.24,.24),(.27,.17))],.008,.0024)
def splash(s,base,th,y,R,seed,lift,n=9):      # over whatever is worn: one large stain and drops round it
    q=rnd(seed); s.paint(BLOOD[0])
    for k in range(n):
        a=q.uniform(0,TAU); d=0 if k==0 else R*q.uniform(.75,1.7); r=R if k==0 else R*q.uniform(.06,.24)
        try: s.patch(blob(f'{seed}{k}',r,17 if k==0 else 8,.45 if k==0 else .3,(1.,1.25) if k==0 else (1,1.3)),base,th+math.sin(a)*d/s.rad(base,th,y),y+math.cos(a)*d*1.1,lift=lift,g=.03)
        except ValueError: pass
@wear('blood_front','Blood, front','wound',3.4)
def blood_front(s): s.lo=1.; s.hi=1.; skinof(s,'trunk',.0135); splash(s,'T',.10,1.060,.066,'bf',.0024,12); runs(s,'T',.10,1.03,5,.15,'bfr',.0024,.009,.07)
@wear('blood_side','Blood, side','wound',3.4)
def blood_side(s): s.lo=1.; s.hi=1.; skinof(s,'trunk',.0135); splash(s,'T',-1.1,.930,.060,'bs',.0024,10); runs(s,'T',-1.0,.90,4,.10,'bsr',.0024,.009,.06)
@wear('blood_legs','Blood, legs','wound',1.4)
def blood_legs(s): s.lo=1.; s.hi=1.; skinof(s,'low',.0150); splash(s,'legL',.3,.50,.044,'bl',.0024,7); splash(s,'legR',-.4,.34,.036,'bm2',.0024,6); splash(s,'legR',.5,.56,.030,'bm3',.0024,4)
@wear('blood_hands','Blood, hands','wound',.3)
def blood_hands(s): s.lo=1.; s.hi=1.; s.glove=dict(z=255,c=[.62,.13,.12]); s.paint(BLOOD[0]); sh=region('arms').clip(lambda c: .770-.022*np.sin(np.arctan2(c.P[:,0]-np.sign(c.P[:,0])*.17,c.P[:,2])*5)-c.P[:,1]).clip(lambda c: c.P[:,1]-.655); sh.P=sh.P+sh.SN*.0016; s.sheet(sh,cover=False)
def wrap(s,base,y0,y1,d,th0=.4,tilt=.012,z=0xf0ebdc,n=None):      # a bandage: turns of cloth, one over the other
    s.paint(z); w=.017; m=max(3,int((y1-y0)/(w*.72)))
    for k in range(m):
        y=y0+(y1-y0)*k/(m-1); a=np.linspace(-pi,pi,17); s.paint(z if k%2 else 0xe4dcc8); s.line([(u,tilt*math.sin(u+th0+k*.5)) for u in a],base,0,y,w,rad=1,step=0,lift=d+(k%2)*.0010)
@wear('bandage_arm_l','Bandage, left arm','bandage',.4)
def bandage_arm_l(s): skinof(s,'arms',0.); wrap(s,'armL',.765,.865,.0040); s.paint(BLOOD[1]); s.patch(blob('ba',.014,9),'armL',1.3,.815,lift=.0066,g=1)
@wear('bandage_arm_r','Bandage, right arm','bandage',.4)
def bandage_arm_r(s): skinof(s,'arms',0.); wrap(s,'armR',.955,1.040,.0040); s.paint(BLOOD[1]); s.patch(blob('bb',.014,9),'armR',-1.3,.995,lift=.0066,g=1)
@wear('bandage_leg_l','Bandage, left leg','bandage',1.5)
def bandage_leg_l(s): skinof(s,'low',.0120); wrap(s,'legL',.455,.560,.0040); s.paint(BLOOD[1]); s.patch(blob('bc',.016,9),'legL',.4,.51,lift=.0066,g=1)
@wear('bandage_leg_r','Bandage, right leg','bandage',1.5)
def bandage_leg_r(s): skinof(s,'low',.0120); wrap(s,'legR',.200,.300,.0040); s.paint(BLOOD[1]); s.patch(blob('bd',.016,9),'legR',-.4,.25,lift=.0066,g=1)
@wear('bandage_head','Bandage, head','bandage',5)
def bandage_head(s):
    L=hl(.655,.560,.600); a=np.linspace(-pi,pi,33)
    for k in range(4): s.paint(0xf0ebdc if k%2 else 0xe4dcc8); hstrip(s,H_(a,L(a)+.012+k*.022+.010*np.sin(a+k*.8),.0060+(k%2)*.0012),.022)
    s.paint(BLOOD[1]); hblob(s,blob('bh',.018,10),.55,.70,.0095,BLOOD[1],H_)
@wear('bandage_chest','Bandage, chest','bandage',.4)
def bandage_chest(s): skinof(s,'trunk',0.); wrap(s,'T',.900,1.040,.0042); s.paint(BLOOD[1]); s.patch(blob('be',.022,11),'T',-.45,.99,lift=.0070,g=1)
@wear('splint_leg','Splint','bandage',1.6)
def splint_leg(s): skinof(s,'low',.0130); s.paint(0xa8804e); [s.box((.026,.34,.010),(lambda q:(q[0][0]+q[1][0]*.007,q[1][0],(0,1,0)))(s.at('legR',[a],.33)),bevel=.003) for a in(pi/2,-pi/2)]; [wrap(s,'legR',y,y+.026,.0120) for y in(.20,.32,.44)]
@wear('sling','Arm sling','bandage',3.6)
def sling(s): skinof(s,'trunk',.020); s.paint(0xe8e0cc); T=[np.array((.060,1.208,.020)),s.at('T',[.35],1.10)[0][0],s.at('T',[.80],.98)[0][0]]; s.strap(spline(T,4),.040,.003); s.strap(spline([np.array((.060,1.208,.020)),np.array((0,1.204,-.088)),np.array((-.062,1.205,-.030)),s.at('T',[-.5],1.09)[0][0],s.at('T',[.1],.97)[0][0]],4),.040,.003)
@wear('boils','Boils','wound',.1)
def boils(s):
    s.lo=1.; s.hi=1.; q=rnd('boils')
    def dome_(p,n,r,c,I,W): s.paint(0x7c7a48); s.disc(p-n*.002,n,r*1.35,r*.25,9,I,W); s.paint(c); s.disc(p,n,r,r*.75,9,I,W,dome=1.2)
    for what,base,ths,ys,m in(('trunk','T',(-1.3,1.3),(.84,1.10),13),('arms','armL',(0,2.4),(.74,1.06),6),('arms','armR',(-2.4,0),(.74,1.06),6)):
        skinof(s,what,0.)
        for k in range(m):
            try: P,N,I,W=s.at(base,[q.uniform(*ths)],q.uniform(*ys))
            except ValueError: continue
            dome_(P[0],N[0],q.uniform(.008,.021),(0xa9ad62,0x9aa35a,0xb8b074)[k%3],I[0],W[0])
    for k in range(7): a=q.uniform(-1.3,1.3); v=q.uniform(.22,.74); r=q.uniform(.008,.017); p=H_(np.array([a]),v,0.)[0]; n=(p-HC)/np.linalg.norm(p-HC); s.paint(0x7c7a48); s.disc(p-n*.002,n,r*1.35,r*.25,9,kind=1); s.paint((0xa9ad62,0x9aa35a,0xb8b074)[k%3]); s.disc(p,n,r,r*.75,9,kind=1,dome=1.2)
#--more--
def main(want):
    for n in want or list(ALL):
        f,title,slot,layer,k=ALL[n]; s=Wear('wear_'+n,title,slot,layer)
        make_top.neck=None
        try: f(s,**k); s.neck=s.neck or make_top.neck; s.finish()
        except Exception as e: import traceback; print('FAIL',n,e); traceback.print_exc(limit=6)
if __name__=='__main__': main(sys.argv[1:])
