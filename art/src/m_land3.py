# m_land3.py [names]: landmarks of San Antonio, third part. python3 m_land3.py cityhall && node pack.mjs bld bld_cityhall && node landdata.mjs
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from arch import *
from m_land2 import shaft,crown
L={}
def land(f): L[f.__name__]=f; return f
def new(n): return Land('bld_'+n)
def big(m,layer,c,uvs=1.,ao=.35): m.surf(layer,c,uvs); m.ao=ao      # a large wall: its few corners lie in the shade of windows and ledges, so shade counts less
def wedge(m,x,y,w,h,d,z=0.):      # a small gable over a window
    m.mesh([(x-w/2,y,z),(x+w/2,y,z),(x,y+h,z),(x-w/2,y,z+d),(x+w/2,y,z+d),(x,y+h,z+d)],[(3,4,5),(4,1,2,5),(0,3,5,2)])
def hipped(m,A,B,y0,y1):      # a roof between two outlines of four corners each
    A=ccw(A); B=ccw(B); B=[min(B,key=lambda q:math.hypot(q[0]-a[0],q[1]-a[1])) for a in A]; S=METRES[m.layer] if m.layer else 1.
    for i in range(4):
        a,b,c,d=A[i],A[(i+1)%4],B[(i+1)%4],B[i]; l=math.hypot(b[0]-a[0],b[1]-a[1]); t=math.hypot(y1-y0,(math.hypot(d[0]-a[0],d[1]-a[1])**2/2)**.5); u=(l-math.hypot(c[0]-d[0],c[1]-d[1]))/2
        m.quad((a[0],y0,a[1]),(b[0],y0,b[1]),(c[0],y1,c[1]),(d[0],y1,d[1]),uv=((0,0),(l/S,0),((l-u)/S,t/S),(u/S,t/S)))
def ball_rail(m,P,y,step=.46,h=.72,r=.07,ped=None):      # a balustrade round an outline
    molding(m,P,y,[(.13,-.05),(.13,.14),(-.17,.14),(-.17,-.05)]); molding(m,P,y+.14+h,[(-.18,0),(.12,0),(.17,.05),(.17,.17),(-.22,.17),(-.22,0)])
    if LITE[0]: molding(m,P,y+.14,[(-.05,0),(-.05,h)]); molding(m,P,y+.14,[(-.06,h),(-.06,0)]); return
    Q=ccw(P)
    for i in range(len(Q)):
        l=edge(m,P,i); n=max(1,int(l/step))
        for k in range(n):
            x=-l/2+(k+.5)*l/n
            if ped and min(abs(x-q) for q in ped(l))<.42: continue
            m.lathe([(r*.7,0),(r*1.25,h*.32),(r*.75,h)],4,(x,y+.14,-.02),caps=False)
        if ped: [m.slab(q-.34,q+.34,y,y+.14+h+.02,-.24,.20,0) for q in ped(l)]
        m.pop()
# ============================================================ CITY HALL on its plaza: an arcade below, two storeys of pilasters, a loggia of little arches, red tile
@land
def cityhall():
    m=new('cityhall'); lt=LITE[0]; W,D=26.4,40.2; ST=stains(0xe6d8b8,.08,.35,121,.06,0,.06); BS=stains(0xcfbf9c,.08,.4,122,.14); TR=stains(0xf0e7d2,.05,.4,123,.03); FR=0x3b3a36; P=rect(W,D); Q=ccw(P); h1,h2,h3=4.9,14.,18.6; DOOR=0x5a3820; REV=0xc9b896
    m.surf('ashlar',BS); molding(m,P,0,[(.30,-4.),(.30,.02),(0,.02)])
    for i in range(4):
        L_=edge(m,P,i); a,b=Q[i],Q[(i+1)%4]; mz=(a[1]+b[1])/2; mx=(a[0]+b[0])/2; face='s' if mz>D/2-1 else 'n' if mz<1-D/2 else 'e' if mx>0 else 'w'; nb=7 if L_<30 else 11; bw=L_/nb; port=face in 'se'; mid=(nb-1)//2; X=[-L_/2+(k+.5)*bw for k in range(nb)]; mids=X[mid-1:mid+2]; wp=3*bw+1.1; dp=2.9
        if lt:
            m.col(BS,layer='windows'); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,h1,0),(-L_/2,h1,0),uv=((i,0),(i+nb,0),(i+nb,1),(i,1))); m.col(ST,layer='windows'); m.quad((-L_/2,h1,0),(L_/2,h1,0),(L_/2,h3,0),(-L_/2,h3,0),uv=((i,1),(i+nb,1),(i+nb,4),(i,4)))
        else:
            hs=[]
            for k,x in enumerate(X):
                if port and abs(k-mid)<2: hs.append(dict(p=arch(x,0,2.5,4.0,1.25),d=.16 if face=='s' and k==mid else .34,fill=None if face=='s' and k==mid else DOOR,rev=REV,**(dict(open=1) if face=='s' and k==mid else {})))
                elif k==mid: hs.append(dict(p=arch(x,0,2.3,3.7,1.15),d=.40,fill=DOOR,rev=REV))
                else: hs.append(dict(p=arch(x,1.25,1.7,2.85,.85),d=.45,fill='glass',room=(OFFICE,.3),frame=FR,bars=(2,3),rev=REV))
            big(m,'ashlar',BS); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h1),(-L_/2,h1)],hs); m.surf('ashlar',BS); dr=sorted((h['p'][0][0]-.3,h['p'][1][0]+.3) for h in hs if h['p'][0][1]<.1); xs=[-L_/2-.3]+[v for q in dr for v in q]+[L_/2+.3]      # the foot of the wall stops at every door
            for a_,b_ in zip(xs[::2],xs[1::2]):
                if b_-a_>.1: m.slab(a_,b_,0,.55,0,.30); m.slab(a_,b_,.55,.75,0,.10)
            m.surf('ashlar',TR)
            for k,x in enumerate(X): p=hs[k]['p']; y=max(q[1] for q in p); trim(m,p,.28,.09,0,p[0][1]<.1); m.slab(x-.17,x+.17,y-.12,y+.42,0,.20,0)
            for k,x in enumerate(X):
                if (port and abs(k-mid)<2 and not(face=='s' and k==mid)) or (not port and k==mid): p=hs[k]['p']; w_=(p[1][0]-p[0][0])/2; plank_door(m,x-w_,x+w_,.02,3.6,-.33 if port else -.39,DOOR,p)
            if face=='s': m.col(DOOR); [m.slab(x0,x1,.02,2.32,-.13,-.04) for x0,x1 in((-1.25,-1.02),(1.02,1.25))]; m.slab(-1.25,1.25,2.30,2.50,-.14,.05,.02); m.col(0xffdc9a,SIGN); flat(m,arch(0,2.5,2.44,1.46,1.2),-.11); m.col(DOOR); [m.slab(q-.035,q+.035,2.5,3.9-abs(q)*.55,-.11,-.05) for q in(-.6,0,.6)]
            hs=[]
            for k,x in enumerate(X):
                hs+=[dict(p=arch(x,6.0,1.55,3.2,0),d=.42,fill='glass',room=(OFFICE,5.2),frame=FR,bars=(2,3),rev=REV),dict(p=arch(x,10.75,1.4,2.1,0),d=.38,fill='glass',room=(OFFICE,9.8),frame=FR,bars=(2,2),rev=REV)]
                if not(port and abs(k-mid)<2): hs+=[dict(p=arch(x+s*.64,15.75,.9,2.05,.45),d=.40,fill='glass',room=(OFFICE,14.8),frame=FR,bars=(1,2),rev=REV) for s in(-1,1)]
            big(m,'ashlar',ST); wall(m,[(-L_/2,h1),(L_/2,h1),(L_/2,h3),(-L_/2,h3)],hs); m.surf('ashlar',TR)
            for h in hs: p=h['p']; trim(m,p,.17 if p[0][1]>15 else .2,.09)
            for k,x in enumerate(X):
                m.slab(x-1.12,x+1.12,9.42,9.60,0,.36,0); (wedge(m,x,9.6,2.3,.62,.30) if (k-mid)%2==0 else m.mesh([(x+1.12*math.cos(math.pi*j/8),9.6+.55*math.sin(math.pi*j/8),z) for z in(0,.30) for j in range(9)],[tuple(9+j for j in range(9))]+[(j,9+j,10+j,1+j)[::-1] for j in range(8)])); m.slab(x-1.0,x+1.0,5.72,5.98,0,.28,0); [m.slab(x+s*.78-.10,x+s*.78+.10,5.35,5.72,0,.20,0) for s in(-1,1)]; m.slab(x-.86,x+.86,10.52,10.73,0,.20,0)
            for k in range(nb+1):
                x=max(-L_/2+.36,min(L_/2-.36,-L_/2+k*bw)); m.ao=.2; m.slab(x-.34,x+.34,h1+.4,h2-.6,0,.24,0); m.ao=1.; m.slab(x-.43,x+.43,h1+.3,h1+.82,0,.33,0); m.slab(x-.40,x+.40,h2-.98,h2-.80,0,.29,0); m.slab(x-.45,x+.45,h2-.62,h2-.30,0,.40,0); setattr(m,'ao',.25) or m.slab(x-.30,x+.30,h2+1.15,h3-.05,0,.14,0) and setattr(m,'ao',1.)
            [m.slab(x-.13,x+.13,h3+.02,h3+.60,0,.80,0) for x in np.linspace(-L_/2+.3,L_/2-.3,int(L_/1.05))]
        if port:      # three arches step forward and carry four columns and a pediment
            y0=h1+.42; big(m,'ashlar',BS); m.push((0,0,dp)); wall(m,[(-wp/2,0),(wp/2,0),(wp/2,h1),(-wp/2,h1)],[dict(p=arch(x,0,2.5,4.0,1.25),d=.8,fill=None,rev=REV,open=1) for x in mids]); 
            if not lt: m.surf('ashlar',TR); [trim(m,arch(x,0,2.5,4.0,1.25),.28,.10,0,True) for x in mids]; [m.slab(x-.18,x+.18,3.9,4.45,0,.22,.02) for x in mids]
            m.pop()
            for s in(-1,1):
                m.push((s*wp/2,0,dp/2),(0,s*math.pi/2,0)); big(m,'ashlar',BS); wall(m,[(-dp/2,0),(dp/2,0),(dp/2,h1),(-dp/2,h1)],[dict(p=arch(0,0,1.3,3.5,.65),d=.6,fill=None,rev=REV,open=1)]); m.pop()
            if not lt:      # inside the arcade
                big(m,'ashlar',BS); m.push((0,0,dp-.8),(0,math.pi,0)); wall(m,[(-wp/2,0),(wp/2,0),(wp/2,h1),(-wp/2,h1)],[dict(p=arch(-x,0,2.5,4.0,1.25),d=.01,fill=None,rev=REV,open=1) for x in mids]); m.pop()
                m.surf('stucco',0xe8dcc0); m.quad((-wp/2,h1-.35,0),(wp/2,h1-.35,0),(wp/2,h1-.35,dp),(-wp/2,h1-.35,dp),uv=((0,0),(5,0),(5,1.2),(0,1.2))); m.surf('polished',0xb8a888); m.quad((-wp/2,.05,dp),(wp/2,.05,dp),(wp/2,.05,0),(-wp/2,.05,0),uv=((0,0),(5,0),(5,1.2),(0,1.2)))
                for s in(-1,1): m.col(0x2a2620); m.tube([(s*bw*.5,h1-.35,1.3),(s*bw*.5,3.75,1.3)],.02,4); m.col(0xffe2ac,NIGHT); m.ball(.17,(s*bw*.5,3.6,1.3),8,6)
                lamp(m,0,3.5,1.4,0xffd890,11,1.2)
            R3=rect(wp,dp,0,dp/2); m.surf('ashlar',TR); molding(m,R3,h1-.25,[(0,0),(.22,.05),(.22,.35),(.36,.45),(.36,.62),(0,.68)]); m.surf('flatroof',0xc9bda4); lid(m,R3,y0); m.surf('ashlar',TR)
            for k in range(4): x=(k-1.5)*bw; column(m,x,dp-.62,y0,h2-.28-y0,.47,'corinth',12); sol(m,x-.62,x+.62,dp-.85,dp,0,h1) if True else None
            if not lt:
                for k in range(3): x=mids[k]; [m.lathe([(.05,0),(.09,.22),(.045,.46),(.065,.72)],5,(x+q*.36,y0,dp-.5),caps=False) for q in range(-3,4)]; m.slab(x-1.45,x+1.45,y0+.72,y0+.88,dp-.62,dp-.38,.02)
            molding(m,R3,h2-.28,[(-.35,0),(.26,0),(.26,.30),(.34,.36),(.34,.80),(.62,.98),(.62,1.15),(0,1.25)]); m.quad((-wp/2,h2-.28,0),(wp/2,h2-.28,0),(wp/2,h2-.28,dp),(-wp/2,h2-.28,dp),uv=((0,0),(4,0),(4,1),(0,1)))
            hp=2.35; y=h2+.95; big(m,'ashlar',ST,1.,.2); flat(m,[(-wp/2-.3,y),(wp/2+.3,y),(0,y+hp)],dp+.06); m.surf('ashlar',TR); al=math.atan2(hp,wp/2+.6); ln=math.hypot(hp,wp/2+.6)
            for s in(-1,1): within(m,(s*(wp/4+.3),y+hp/2,0),(0,0,-s*al),lambda: m.slab(-ln/2-.1,ln/2+.05,-.02,.34,0,dp+.62,.03))
            m.surf('seam',0x7a8a84); [m.quad(*((((0,y+hp+.36,dp+.6),(s*(wp/2+.7),y+.36,dp+.6),(s*(wp/2+.7),y+.36,0),(0,y+hp+.36,0)))[::1 if s>0 else -1]),uv=((0,0),(3,0),(3,2),(0,2))) for s in(-1,1)]
            m.col(0xb9863a); 
            if not lt: m.push((0,y+1.0,dp+.08)); star=[(.62*(1 if j%2==0 else .42)*math.sin(TAU*j/10),.62*(1 if j%2==0 else .42)*math.cos(TAU*j/10)) for j in range(10)][::-1]; flat(m,star,.10); m.surf('ashlar',TR); trim(m,ring(0,0,.82,18),.14,.10); m.pop()
            m.col(0x33261a); say(m,'CITY HALL' if face=='s' else 'CIUDAD DE SAN ANTONIO',(0,h2+.30,dp+.352),.42 if face=='s' else .34,'slab',max=wp-1.2)
        elif not lt: m.surf('ashlar',TR); m.slab(-1.9,1.9,4.05,4.35,0,.55,.03); wedge(m,0,4.35,3.8,.5,.5)
        m.pop()
    m.surf('ashlar',TR); molding(m,P,h1-.25,[(0,0),(.22,.05),(.22,.35),(.36,.45),(.36,.62),(0,.70)]); molding(m,P,h2-.28,[(0,0),(.26,0),(.26,.30),(.34,.36),(.34,.80),(.62,.98),(.62,1.15),(0,1.25)]); molding(m,P,h3-.12,[(0,0),(.16,.04),(.16,.20),(0,.24)]); molding(m,P,h3+.5,[(0,0),(.85,.10),(1.0,.36),(1.0,.52),(.1,.64)])
    y=h3+1.12; m.surf('flatroof',0xb8ae9c); lid(m,off(ccw(P),.9),y); m.surf('ashlar',TR); ball_rail(m,P,y,ped=lambda l:[-l/2+k*l/(7 if l<30 else 11) for k in range((7 if l<30 else 11)+1)])
    A=rect(W-3.6,D-3.6); B=rect(3.4,D-3.6-19.4); m.surf('ashlar',ST); walls(m,A,y-.1,y+.7); m.surf('tileroof',0xb4583a); hipped(m,off(ccw(A),.35),B,y+.62,y+6.2); m.surf('flatroof',0xa89c88); lid(m,B,y+6.22)
    if not lt:
        m.col(0x96452c); AA=ccw(off(ccw(A),.35)); BB=ccw(B); BB=[min(BB,key=lambda q:math.hypot(q[0]-a[0],q[1]-a[1])) for a in AA]
        for a,b in zip(AA,BB): m.tube([(a[0],y+.68,a[1]),(b[0],y+6.26,b[1])],.11,6)
        for i in range(4): a,b=BB[i],BB[(i+1)%4]; m.tube([(a[0],y+6.26,a[1]),(b[0],y+6.26,b[1])],.10,6)
        for s in(-1,1): prop(m,'prop_flagpole',s*8.6,D/2+7.2); prop(m,'prop_flag_us' if s<0 else 'prop_flag_tx',s*8.6,D/2+7.2,0,1.35,8.5); prop(m,'prop_lampold',s*4.6,D/2+5.2); prop(m,'prop_bench',s*10.6,D/2+3.4,0); prop(m,'prop_planter',s*7.6,D/2+2.1); prop(m,'prop_lampold',W/2+5.2,s*7.2,math.pi/2); prop(m,'prop_planter',W/2+2.1,s*8.4)
    door_at(m,0,D/2+.1,2.0,2.3,0,'open')
    finish(m)
def veil(m,L_,y0,y1,seed,cell=3.3,deep=1.15,glow=.24,pal=(0xd9cfb8,0xcec6b4,0xc6c1b8,0xe2dac8,0xbab6ae),lit=(0xcfc0e2,0xbdd0e6,0xe6c6d0,0xe8d8b4),ends=None):      # folded sheets of pale metal hung before a wall; some of them glow by night
    r=rnd('veil',seed); k=3 if LITE[0] else 1; nu=max(1,round(L_/cell/k)); nv=max(1,round((y1-y0)/cell/k)); V=[[None]*(nu+1) for _ in range(nv+1)]; xa,xb=ends or (-L_/2,L_/2)
    for j in range(nv+1):
        for i in range(nu+1): side=i in(0,nu); V[j][i]=(xa+i*(xb-xa)/nu+(0 if side else r.uniform(-.28,.28)*L_/nu),y0+(j+(0 if not 0<j<nv else r.uniform(-.25,.25)))*(y1-y0)/nv+(0 if side or 0<j<nv else r.uniform(-.9,.9)),.42 if side else .42+r.random()*deep)
    G={}
    for j in range(nv):
        for i in range(nu):
            a,b,c,d=V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]
            for t in (((a,b,c),(a,c,d)) if (i+j)%2 else ((a,b,d),(b,c,d))): g=r.random()<glow; G.setdefault((g,r.choice(lit if g else pal)),[]).append(t)
    for (g,c),T in G.items(): m.surf('seam',c,1.,SIGN if g else PAINT); m.ao=.5; VV=[p for t in T for p in t]; S=METRES['seam']; m.mesh(VV,[(3*q,3*q+1,3*q+2) for q in range(len(T))],uv=[[(VV[3*q+e][0]/S,VV[3*q+e][1]/S) for e in range(3)] for q in range(len(T))],angle=1)
    m.ao=1.
def ends_of(P,i,d=.42):      # where a sheet hung d before edge i meets its neighbors, along the edge from its middle
    Q=ccw(P); n=len(Q); a,b=np.array(Q[i],float),np.array(Q[(i+1)%n],float); u=(b-a)/np.hypot(*(b-a)); O=off(Q,d); return tuple(float(np.dot(np.array(O[k%n])-(a+b)/2,u)) for k in(i,i+1))
def real_door(m,x,z=0.,w=2.,h=2.24,top=3.2,wide=2.7,c=0x3a2c20,lit=0xffdc9a):      # a frame that fills the gap between the building's own pair of doors and the opening in my wall
    m.col(c); [m.slab(a,b,.02,h+.08,z-.13,z-.04) for a,b in((x-wide/2,x-w/2-.02),(x+w/2+.02,x+wide/2))]; m.slab(x-wide/2,x+wide/2,h+.06,h+.24,z-.14,z+.05); m.col(lit,SIGN); m.quad((x-wide/2,h+.24,z-.11),(x+wide/2,h+.24,z-.11),(x+wide/2,top,z-.11),(x-wide/2,top,z-.11)); m.col(c); [m.slab(x+q*wide/3-.03,x+q*wide/3+.03,h+.24,top,z-.11,z-.05) for q in(-.5,.5)]
# ============================================================ TOBIN CENTER: the auditorium of 1926, and behind it the new hall in its veil of metal
@land
def tobin():
    m=new('tobin'); lt=LITE[0]; ST=stains(0xeadec4,.07,.3,131,.08,0,.05); TR=stains(0xf4ecd8,.04,.4,132,.03); BZ=0x6a4a26; FR=0x3a3026; REV=0xd2c4a4; W=37.4; zf=2.; hw=10.8
    FB=rect(2*W,zf+13,0,(zf-13)/2); m.surf('ashlar',ST); molding(m,FB,0,[(.25,-4.),(.25,.7),(.08,.9),(0,.9)])
    def side(L_,nb,u=0):
        bw=L_/nb; X=[-L_/2+(k+.5)*bw for k in range(nb)]
        if lt: m.col(ST,layer='windows'); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,hw,0),(-L_/2,hw,0),uv=((u,0),(u+nb,0),(u+nb,2),(u,2))); return
        hs=[dict(p=arch(x,1.15,2.0,3.9,1.0),d=.5,fill='glass',room=(OFFICE,.2),frame=FR,bars=(2,4),rev=REV) for x in X]+[dict(p=arch(x,7.0,1.35,2.0,0),d=.4,fill='glass',room=(OFFICE,6.1),frame=FR,bars=(2,2),rev=REV) for x in X]
        big(m,'ashlar',ST); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hw),(-L_/2,hw)],hs); m.surf('ashlar',TR); [trim(m,h['p'],.24,.10) for h in hs]; m.slab(-L_/2,L_/2,6.0,6.3,0,.18); [m.slab(x-.15,x+.15,4.95,5.4,0,.2) for x in X]
    for s in(-1,1):
        m.push((s*(23.3+W)/2,0,zf)); side(W-23.3,4,3+s); m.pop(); m.push((s*W,0,(zf-13)/2),(0,s*math.pi/2,0)); side(zf+13,4,9+s); m.pop()
        m.push((s*(28.2+W)/2,0,-13),(0,math.pi,0)); big(m,'ashlar',ST); L_=W-28.2; m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,hw,0),(-L_/2,hw,0),uv=((0,0),(L_/2.4,0),(L_/2.4,4.5),(0,4.5))); m.pop()
    m.surf('ashlar',TR); molding(m,FB,hw-.15,[(0,0),(.16,.04),(.16,.3),(.62,.55),(.66,.85),(0,.95)]); m.surf('tileroof',0xb4583a); hipped(m,off(ccw(FB),.5),rect(2*W-13,2.,0,(zf-13)/2),hw+.75,hw+4.4)
    # the middle: three great arches, twisted columns between them, a scalloped gable
    zp=3.5; wp=13.7; hp=14.4; X=(-8.1,0,8.1); big(m,'ashlar',ST); m.push((0,0,zp)); G=[(-wp,0),(wp,0),(wp,hp+.8),(9.6,hp+.8)]+[(9.6-3.4*math.sin(math.pi/2*k/4),hp+.8+1.7*(1-math.cos(math.pi/2*k/4))) for k in range(1,5)]+[(4.6,hp+2.5)]+[(4.6-4.6*math.sin(math.pi/2*k/6),hp+2.5+2.3*(1-math.cos(math.pi/2*k/6))**.8) for k in range(1,6)]; G+=[(0,hp+5.0)]+[(-x,y) for x,y in G[::-1] if x>0]
    wall(m,G,[dict(p=arch(x,0,5.0,9.4,2.5),d=2.4,fill=None,rev=REV,open=1) for x in X]+([dict(p=ring(0,hp+1.4,1.0),d=.5,fill='glass',room=(OFFICE,hp),frame=FR,rev=REV)] if not lt else [])); m.surf('ashlar',TR)
    if not lt: [trim(m,arch(x,0,5.0,9.4,2.5),.5,.22,0,True) for x in X]; [trim(m,arch(x,0,5.0,9.4,2.5),.22,.36,0,True) for x in X]; trim(m,ring(0,hp+1.4,1.0),.34,.2)
    for x in X: m.slab(x-.3,x+.3,9.2,10.3,0,.5,.05)
    q=[p for p in G if p[1]>hp]; 
    for a,b in zip(q,q[1:]): l=math.hypot(b[0]-a[0],b[1]-a[1]); within(m,((a[0]+b[0])/2,(a[1]+b[1])/2,0),(0,0,math.atan2(b[1]-a[1],b[0]-a[0])),lambda: m.slab(-l/2-.06,l/2+.06,-.30,.12,-.7,.30))
    for x in(-12.15,-4.05,4.05,12.15): m.slab(x-.62,x+.62,0,1.9,0,.95,.05); column(m,x,.48,1.9,6.6,.30,'solomonic',12); m.slab(x-.6,x+.6,8.5,9.0,0,.92,.04); m.lathe([(.36,0),(.42,.25),(.16,.5),(.34,.85),(.22,1.2),(.02,1.5)],8,(x,9.0,.48))
    m.slab(-12.9,12.9,10.75,12.15,0,.24,.03); m.slab(-13.3,13.3,12.15,12.4,0,.5,.04); m.slab(-13.3,13.3,10.55,10.75,0,.42,.03); m.col(0x4a3a26); say(m,'TOBIN CENTER',(0,11.62,.255),.62,'slab',max=20); say(m,'MUNICIPAL AUDITORIUM  1926',(0,11.02,.255),.30,'slab',max=20)
    m.surf('ashlar',TR); star=[((1. if j%2==0 else .42)*.8*math.sin(TAU*j/10),hp+3.35+(1. if j%2==0 else .42)*.8*math.cos(TAU*j/10)) for j in range(10)][::-1]; flat(m,star,.16) if not lt else None
    m.pop()
    m.push((0,0,zp-2.4))
    for x in X:      # bronze and glass behind the arches: the lobby is lit all evening
        if lt: m.col(0x8fa9b6,layer='glass'); m.quad((x-2.5,0,0),(x+2.5,0,0),(x+2.5,9.4,0),(x-2.5,9.4,0)); continue
        m.col(BZ); flat(m,arch(x,0,5.0,9.4,2.5),-.04)
        for k in range(4):
            a=x-2.4+k*1.2; pane(m,a+.08,a+1.12,.35,2.55,.0,HALL,0.); pane(m,a+.06,a+1.14,2.85,5.9,.0,HALL,0.); y1=6.05; t=lambda q:6.9+math.sqrt(max(0,2.5**2-(q-x)**2))-.18; keep=1; m.col((.26,min(1,(6.05-3.8)/4),min(1,(t(a+.6)-3.8)/8)),GLASS,LAYERS[HALL]); m.mesh([(a+.06,6.05,0),(a+1.14,6.05,0),(a+1.14,t(a+1.14),0),(a+.06,t(a+.06),0)],[(0,1,2,3)],uv=[[(-.54,2.25),(.54,2.25),(.54,t(a+1.14)-3.8),(-.54,t(a+.06)-3.8)]])
            m.col(BZ); m.slab(a+.02,a+.10,.05,2.7,0,.07); m.slab(a+1.10,a+1.18,.05,2.7,0,.07); m.col(0xc99a4a); m.slab(a+.55,a+.61,1.0,1.5,.05,.12) if k%2 else None
        m.col(BZ); m.slab(x-2.5,x+2.5,2.6,2.8,0,.16); m.slab(x-2.45,x+2.45,5.92,6.05,0,.12); m.col(0xffe2ac,NIGHT); m.ball(.24,(x,7.0,1.2),8,6); m.col(0x2a2620); m.tube([(x,7.2,1.2),(x,9.35,1.2)],.03,4)
    m.pop(); [lamp(m,x,6.2,2.4,0xffd890,13,1.2) for x in X]
    big(m,'ashlar',ST)
    for s in(-1,1): m.quad(*[(s*wp,y,z) for y,z in(((0,zp),(0,-13),(hp,-13),(hp,zp)) if s>0 else ((0,-13),(0,zp),(hp,zp),(hp,-13)))],uv=((0,0),(6.9,0),(6.9,6),(0,6)))
    m.surf('flatroof',0xbdb2a0); lid(m,rect(2*wp,zp+12.4,0,(zp-13.6)/2),hp-.1)
    # two towers with tiled domes
    for s in(-1,1):
        tw=9.4; T=rect(tw,tw); cz=4.-tw/2; m.push((s*18.6,0,cz)); H=16.6
        for i in range(4):
            L_=edge(m,T,i); fr=abs(math.cos(m.M.to_euler('YXZ').y)-1)<.01
            hs=[dict(p=arch(0,1.0,2.4,5.4,1.2),d=.6,fill='glass',room=(OFFICE,.2),frame=FR,bars=(2,5),rev=REV)] if fr else []
            hs+=[dict(p=arch(0,9.0,2.0,4.4,1.0),d=.6,fill='glass',room=(OFFICE,8.2),frame=FR,bars=(2,4),rev=REV)]; big(m,'ashlar',ST); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs if not lt else [])
            if not lt:
                m.surf('ashlar',TR); [trim(m,h['p'],.34,.14) for h in hs]; m.slab(-1.7,1.7,8.45,8.75,0,.95,.04); [m.lathe([(.05,0),(.09,.2),(.05,.45),(.07,.7)],5,(x*.3,8.75,.8),caps=False) for x in range(-5,6)]; m.slab(-1.7,1.7,9.45,9.58,.68,.95); [m.slab(x-.12,x+.12,7.9,8.45,0,.6) for x in(-1.2,1.2)]; m.slab(-1.4,1.4,13.75,14.0,0,.4); wedge(m,0,14.0,2.8,.8,.35)
                for q in(-1,1): m.ao=.2; m.slab(q*(L_/2-.55)-.5,q*(L_/2-.55)+.5,.9,H-.1,0,.16); m.ao=1.
            m.pop()
        m.surf('ashlar',TR); molding(m,T,H-.2,[(0,0),(.2,.05),(.2,.35),(.7,.6),(.75,.95),(-.6,1.05)]); m.surf('flatroof',0xc9bda4); lid(m,off(ccw(T),-.5),H+.86)
        B=rect(7.2,7.2); y=H+.86; hb=5.0
        for i in range(4):
            L_=edge(m,B,i); big(m,'ashlar',ST); wall(m,[(-L_/2,y),(L_/2,y),(L_/2,y+hb),(-L_/2,y+hb)],[dict(p=arch(q*1.55,y+.9,1.7,3.3,.85),d=.7,fill=None,rev=REV,open=1) for q in(-1,1)],thick=.7,back=True)
            if not lt: m.surf('ashlar',TR); [trim(m,arch(q*1.55,y+.9,1.7,3.3,.85),.2,.1) for q in(-1,1)]; [m.slab(q-.28,q+.28,y,y+hb,0,.2) for q in(-3.2,0,3.2)]
            m.pop()
        m.surf('ashlar',TR); molding(m,B,y+hb-.15,[(0,0),(.16,.05),(.16,.3),(.6,.5),(.62,.8),(-.6,.9)]); lid(m,off(ccw(B),-.3),y+hb+.72)
        for a in range(4): t=math.pi/4+a*math.pi/2; m.lathe([(.32,0),(.38,.2),(.18,.45),(.34,.9),(.24,1.3),(.02,1.9)],6 if not lt else 4,(4.4*math.sin(t),y+hb+.7,4.4*math.cos(t)))
        yd=y+hb+.7; m.lathe([(3.35,0),(3.35,1.0),(3.55,1.1),(3.55,1.3),(3.3,1.3)],8 if lt else 16,(0,yd,0),caps=False); n=8 if lt else 24; q=4 if lt else 8
        for j in range(q):      # bands of glazed tile
            m.col((0x2f7f86,0xe2b23c,0x2f7f86,0x24606c)[j%4] if not lt else 0x2f7f86); f=lambda j:(3.3*math.cos(math.pi/2*j/q) if j<q else .02,1.3+3.3*1.15*math.sin(math.pi/2*j/q)); m.lathe([f(j),f(j+1)],n,(0,yd,0),caps=False,angle=60)
        m.surf('ashlar',TR); m.lathe([(.75,5.0),(.75,5.3),(.5,5.4),(.5,6.5),(.72,6.6),(.72,6.8),(.05,7.7)],6 if lt else 10,(0,yd,0)); m.col(0xc99a4a); m.ball(.2,(0,yd+7.85,0),8,6); m.tube([(0,yd+7.8,0),(0,yd+9.2,0)],.04,4); lamp(m,0,y+2.2,0,0xffd49a,9,1.) if not lt else None; m.col(0xffe2ac,NIGHT); m.ball(.3,(0,y+3.4,0),6,4); m.pop()
        sol(m,s*18.6-4.7,s*18.6+4.7,-5.4,4.,0,24)
    sol(m,-wp,wp,-13,zp-2.4,0,hp); [sol(m,x-1.5,x+1.5,zp-2.4,zp+.9,0,10) for x in(-4.05,4.05)]; [sol(m,s*12.2-1.5,s*12.2+1.5,zp-2.4,zp+.9,0,10) for s in(-1,1)]; sol(m,-W,W,-13,zf,0,hw)
    # the hall behind: a base of stone and glass, folded metal above it, the stage house over all
    O=[(-28.2,-13),(-28.2,-16.6),(-35.9,-30),(-35.6,-47.2),(-44.6,-47.6),(-38.5,-58.2),(-14.5,-56.3),(-7.7,-85.6),(27.9,-85.3),(54.4,-77.6),(54.0,-52.3),(34.5,-46.9),(36.1,-30.4),(28.2,-13)]; Au=[(-28.2,-13),(-28.2,-16.6),(-35.9,-30),(-35.6,-47.2),(34.5,-46.9),(36.1,-30.4),(28.2,-13)]; DS=stains(0xb8a888,.08,.3,133,.1); hb=5.0; Q=ccw(O); dr=(-35.75,-38.44)
    m.surf('ashlar',DS); walls(m,O,-4.,.04)
    for i in range(len(O)):
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%len(O)]); md=(a+b)/2; ud=float(np.dot(np.array(dr)-md,(b-a)/L_)); on=abs(np.cross(np.append(np.array(dr)-md,0),np.append((b-a)/L_,0))[2])<1 and abs(ud)<L_/2
        if abs(md[1]+13)<.2: m.pop(); continue      # behind the old front
        if L_>5 or on:
            nb=max(1,int((L_-1.2)/4.6)); X=[-L_/2+(k+.5)*L_/nb for k in range(nb)]; hs=[dict(p=arch(x,.6,L_/nb-1.1,3.6,0),d=.4,fill='glass',room=(HALL if md[1]<-60 or on else OFFICE,0.),frame=FR,bars=(3,1),rev=REV) for x in X if not(on and abs(x-ud)<L_/nb/2+1.6)]+([dict(p=arch(ud,0,2.7,3.3,0),d=.16,fill=None,rev=REV,open=1)] if on else [])
        else: hs=[]
        big(m,'ashlar',DS); wall(m,[(-L_/2,.3 if not on else 0,),(L_/2,.3 if not on else 0),(L_/2,hb+.6),(-L_/2,hb+.6)],hs if not lt else [])
        if on and not lt: real_door(m,ud,0.,top=3.3); m.surf('seam',0xc9c1ae); m.slab(ud-3.4,ud+3.4,3.7,3.95,0,3.0,.03); m.col(0xffe2ac,NIGHT); m.slab(ud-2.6,ud+2.6,3.66,3.70,.6,2.4); lamp(m,ud,3.3,1.8,0xffd890,10,1.1); m.col(0x33261a,SIGN); say(m,'TOBIN CENTER',(ud,4.18,2.6),.36,'thin',max=6); door_at(m,ud,.1,2.,2.3,0,'open')
        aud=md[1]>-47.5 and abs(md[0])<37; veil(m,L_,hb-.3,20.6 if aud else 15.6,i+1,ends=ends_of(O,i))
        if not lt and L_>8: m.col(0xe4dcff,NIGHT); m.slab(-L_/2+.4,L_/2-.4,hb-.62,hb-.54,.05,.3); lamp(m,0,hb+3,3.2,(0x9a7aff,0x6aa0ff,0xff8ac0,0xffc87a)[i%4],15,.8) if L_>14 else None
        m.pop()
    m.surf('flatroof',0xb0a898); lid(m,ccw(O),14.8); lid(m,ccw(Au),20.2); m.push((0,0,-47.0),(0,math.pi,0)); m.surf('seam',0xb9b2a2); m.quad((-35,14.8,0),(35,14.8,0),(35,20.4,0),(-35,20.4,0),uv=((0,0),(20,0),(20,3),(0,3))); m.pop()
    T=[(-6.5,-83.5),(-6.5,-50.5),(31,-50.5),(31,-83.5)]
    for i in range(4): L_=edge(m,T,i); m.surf('seam',0xa8a294); m.quad((-L_/2,14.8,0),(L_/2,14.8,0),(L_/2,33.,0),(-L_/2,33.,0),uv=((0,0),(L_/1.6,0),(L_/1.6,11),(0,11))); veil(m,L_,17.,33.6,30+i,3.8,1.5,.30,ends=ends_of(T,i)); m.pop()
    m.surf('flatroof',0xb0a898); lid(m,ccw(T),32.6)
    if not lt:
        for x in(-31,-24.6,24.6,31): prop(m,'tree_palm2' if abs(x)>28 else 'tree_palm1',x,9.5,x,1.05)
        for x in(-12,-4,4,12): prop(m,'prop_lampold',x,10.5); 
        for s in(-1,1): prop(m,'prop_flagpole',s*8.,12.5); prop(m,'prop_flag_us' if s<0 else 'prop_flag_tx',s*8.,12.5,0,1.35,8.5); prop(m,'prop_bench',s*16.5,9.,math.pi); prop(m,'prop_planter',s*12.2,6.4)
    finish(m,reach=2.4)
# ============================================================ ALAMEDA THEATRE, 1949: a blade of neon over Houston Street, a marquee, terrazzo, a painted wall toward the creek
@land
def alameda():
    m=new('alameda'); lt=LITE[0]; W,D=47.3,71.9; H=17.4; CR=stains(0xf1e4c6,.05,.3,141,.08,0,.05); GN=0x2f8a6e; PK=0xe0608c; AQ=0x48b8b0; GD=0xe8b43c; TL=0x246e58; DK=0x26302e; BR=stains(0xc8a078,.08,.4,142,.1); P=rect(W,D); u0=-.065
    m.surf('concrete',0xa9a090); walls(m,P,-4.,.06)
    m.push((0,0,D/2))
    # ---- the street floor: shops left and right, a lobby set back under the marquee
    lob=8.2; hs=[]
    for s_ in(-1,1):
        for k in range(3): x=s_*(lob+2.9+k*4.9); hs.append(dict(p=arch(x,.75,4.1,2.75,0),d=.35,fill='glass',room=(SHOP,.05),frame=0xb8bec0,bars=(2,1),rev=0x1f5a48))
        hs.append(dict(p=arch(s_*(lob+2.9+3*4.9-.9),.06,1.5,3.1,0),d=.5,fill=0x2a4a40,rev=0x1f5a48))
    m.surf('subway',TL); wall(m,[(-W/2,0),(-lob,0),(-lob,4.3),(-W/2,4.3)],[h for h in hs if h['p'][0][0]<0]); wall(m,[(lob,0),(W/2,0),(W/2,4.3),(lob,4.3)],[h for h in hs if h['p'][0][0]>0])
    # the wall above: fluted in the middle, smooth beside it with green lines, round windows
    ho=[] if lt else [dict(p=ring(s_*(12.2+k*4.0),9.6,.85,14),d=.35,fill='glass',room=(OFFICE,8.6),frame=GN,rev=GN) for s_ in(-1,1) for k in range(3)]+[dict(p=arch(s_*(12.2+k*4.0),12.3,2.2,1.7,0),d=.3,fill='glass',room=(OFFICE,11.4),frame=0xd8d0c0,bars=(3,1),rev=0xe4d6b4) for s_ in(-1,1) for k in range(3)]
    big(m,'stucco',CR); wall(m,[(-W/2,4.3),(W/2,4.3),(W/2,H-2.2),(12.6,H-2.2),(12.6,H-1.1),(9.6,H-1.1),(9.6,H),(-9.6,H),(-9.6,H-1.1),(-12.6,H-1.1),(-12.6,H-2.2),(-W/2,H-2.2)],ho)
    if not lt:
        for h in ho[:]: 
            m.col(GN if len(h['p'])>6 else 0xe4d6b4); trim(m,h['p'],.16,.07)
        m.col(GN); [m.slab(s_*17.9-5.75,s_*17.9+5.75,y,y+.16,0,.07) for s_ in(-1,1) for y in(7.4,7.75,8.1,14.55)]; m.col(PK); [m.slab(s_*17.9-5.75,s_*17.9+5.75,y,y+.09,0,.09) for s_ in(-1,1) for y in(7.62,7.97)]
    m.surf('stucco',0xf6ecd4); m.ao=.4; [m.slab(-9.2+k*1.02,-9.2+k*1.02+.62,6.4,H-.35,0,.34) for k in range(19)] if not lt else m.slab(-9.2,9.2,6.4,H-.35,0,.3); m.ao=1.
    m.col(GN); [m.slab(a,b,y-.02,y+.24,-.35,.42) for a,b,y in((-W/2,-12.5,H-2.2),(12.5,W/2,H-2.2),(-12.75,-9.5,H-1.1),(9.5,12.75,H-1.1),(-9.75,9.75,H))]; m.col(PK,SIGN); [m.slab(a,b,y+.06,y+.14,.42,.47) for a,b,y in((-W/2,-12.5,H-2.2),(12.5,W/2,H-2.2),(-12.75,-9.5,H-1.1),(9.5,12.75,H-1.1),(-9.75,9.75,H))]
    m.col(CR); m.slab(-W/2,-lob,4.3,4.75,0,.25); m.slab(lob,W/2,4.3,4.75,0,.25)
    for s_ in(-1,1):
        for k,(t,c) in enumerate((('DISCOS',PK),('ZAPATOS',AQ),('CAFÉ',GD)) if s_<0 else (('JOYERÍA',GD),('LIBROS',AQ),('FLORES',PK))): x=s_*(lob+2.9+k*4.9); m.col(c,SIGN); say(m,t,(x,3.95,.07),.40,('neon','round','slab')[k],max=3.8)
    # ---- the way in, flush with the wall: four pairs of brass doors, the building's own in the middle, terrazzo under the marquee
    m.surf('polished',0xe0c8b8); m.quad((-lob,.05,3.6),(lob,.05,3.6),(lob,.05,0),(-lob,.05,0),uv=((0,0),(4,0),(4,1),(0,1)))
    if lt: m.surf('stucco',0xf0dcc0); m.quad((-lob,0,0),(lob,0,0),(lob,4.3,0),(-lob,4.3,0)); m.col(0x6a5a3a); m.quad((-7.5,0,.02),(7.5,0,.02),(7.5,2.9,.02),(-7.5,2.9,.02))
    else:
        for k in range(7): a=-lob+.9+k*2.25; m.col((GN,PK,GD)[k%3]); m.mesh([(a,.06,3.55),(a+.5,.06,3.55),(a+1.3,.06,.05),(a+.8,.06,.05)],[(0,1,2,3)])
        XD=(-4.9,-2.65,2.65,4.9); m.surf('stucco',0xf0dcc0); m.ao=.5; wall(m,[(-lob,0),(lob,0),(lob,4.3),(-lob,4.3)],[dict(p=arch(u0,0,2.7,3.0,0),d=.16,fill=None,rev=0xb8bec0,open=1)]+[dict(p=arch(x,.02,2.05,2.9,0),d=.12,fill=0x9a7a3a,rev=0xb8bec0) for x in XD]); real_door(m,u0,0.,top=3.0,c=0x9a7a3a,lit=0xffe0a0)
        for x in XD: [pane(m,x+q*.5-.40,x+q*.5+.40,.45,2.7,-.08,HALL,0) for q in(-1,1)]; m.col(0xd8b04a); [m.slab(x+q*.10-.03,x+q*.10+.03,1.0,1.6,-.08,.0) for q in(-1,1)]; m.slab(x-.03,x+.03,.02,2.9,-.1,-.03)
        m.col(PK,SIGN); m.slab(-lob+.2,lob-.2,3.45,3.53,0,.06); m.col(AQ,SIGN); m.slab(-lob+.2,lob-.2,3.68,3.76,0,.06)
        for s_ in(-1,1):
            m.push((s_*(lob-1.0),0,0)); m.col(0xb8bec0); m.slab(-.72,.72,.75,3.1,0,.09); m.col((0x2f5fa8,0xb2452f)[s_>0],SIGN); m.slab(-.62,.62,.85,3.0,.09,.11); m.col(0xf6ead0,SIGN); say(m,'PRÓXIMO',(0,2.72,.12),.19,'block',max=1.1); [m.slab(-.46+q*.09,.46-q*.09,1.1+q*.34,1.2+q*.34,.11,.12) for q in range(4)]; m.pop()
    # the box office, round, out on the terrazzo
    m.push((6.3,.05,2.1)); m.col(TL); m.lathe([(.86,0),(.86,1.0),(.95,1.08),(.95,1.14)],14 if not lt else 7)
    if not lt: m.col(0x9ab8bc,GLASS); m.lathe([(.82,1.14),(.82,2.4)],14,caps=False); m.col(0xb8bec0); m.lathe([(1.0,2.4),(1.0,2.62),(.75,2.8),(.02,2.85)],14); m.col(GD,SIGN); say(m,'BOLETOS',(0,2.51,1.01),.14,'block'); sol(m,-.8,.8,-.8,.8,0,3)
    m.pop()
    # ---- marquee: a wedge with bulbs below and letters on its two long sides
    zf=5.0; y0,y1=4.55,6.5; Q=[(-8.6,.05),(-3.2,zf),(3.2,zf),(8.6,.05)]; m.col(GN)
    for a,b in zip(Q,Q[1:]):
        l=math.hypot(b[0]-a[0],b[1]-a[1]); m.push(((a[0]+b[0])/2,0,(a[1]+b[1])/2),(0,math.atan2(-(b[1]-a[1]),b[0]-a[0]),0)); m.col(GN); m.slab(-l/2-.1,l/2+.1,y0,y1,-.2,0); m.col(0xf8f2de,SIGN); m.slab(-l/2+.25,l/2-.25,y0+.42,y1-.42,0,.04); m.col(PK,SIGN); [m.slab(-l/2,l/2,y,y+.09,0,.09) for y in(y0+.1,y1-.19)]; m.col(AQ,SIGN); [m.slab(-l/2,l/2,y,y+.06,0,.07) for y in(y0+.27,y1-.33)]
        m.col(0x2a2420,SIGN); T=('MÚSICA EN VIVO','SÁBADO A LAS 8') if a[0]<-5 or a[0]>0 else ('ALAMEDA','LA CASA DE TODOS'); say(m,T[0],(0,5.76,.05),.40,'block',max=l-.9); say(m,T[1],(0,5.22,.05),.30,'block',max=l-.9); m.pop()
    m.surf('stucco',0xf0e4cc); m.mesh([(x,y0+.02,z) for x,z in Q],[(0,3,2,1)[::-1]]); m.surf('flatroof',0xa8a090); m.mesh([(x,y1-.05,z) for x,z in Q],[(0,3,2,1)])
    if not lt:
        m.col(0xffe6ae,NIGHT)
        for j in range(5):
            z=.6+j*1.0; w_=8.6-5.4*z/zf-.5; n=max(2,int(w_*2/1.15)); [m.ball(.075,(-w_+2*w_*k/(n-1),y0-.03,z),5,3) for k in range(n)]
        lamp(m,0,4.0,2.2,0xffe0a0,13,1.4); lamp(m,-7.5,6.9,2.,PK,9,.8); lamp(m,7.5,6.9,2.,AQ,9,.8)
    # ---- the blade
    bx=0.; yb,yt=6.4,31.; z0,z1=.4,3.7; m.push((bx,0,0)); m.col(TL); m.slab(-.38,.38,yb,yt-3.4,z0,z1,.06); m.col(GD); [m.slab(-.44,.44,yb,yt-3.3,z-.08,z+.08) for z in(z0,z1)]
    n=5 if lt else 10; arc=[(z0-.15+(z1-z0+.3)*(.5-.5*math.cos(math.pi*k/n)),yt-3.4+3.4*math.sin(math.pi*k/n)) for k in range(n+1)]; V=[(x,y,z) for x in(-.42,.42) for z,y in arc]; k=n+1; m.col(PK); m.mesh(V,[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(j,k+j,k+j+1,j+1) for j in range(n)],angle=40)
    for s_ in(-1,1):
        m.push((s_*.39,0,(z0+z1)/2),(0,s_*math.pi/2,0)); m.col(PK,SIGN); [m.slab(q*1.42-.05,q*1.42+.05,yb+.3,yt-3.6,0,.06) for q in(-1,1)]; m.col(AQ,SIGN); [m.slab(q*1.24-.035,q*1.24+.035,yb+.3,yt-3.6,0,.05) for q in(-1,1)]
        for j,ch in enumerate('ALAMEDA'): m.col(0xfff2d0,SIGN); say(m,ch,(0,yt-5.3-j*2.92,.03),2.1,'neon' if not lt else 'block')
        m.col(GD,SIGN); star=[((1. if j%2==0 else .42)*1.0*math.sin(TAU*j/10),yt-2.1+(1. if j%2==0 else .42)*1.0*math.cos(TAU*j/10)) for j in range(10)][::-1]; flat(m,star,.08); 
        if not lt: m.col(AQ,SIGN); [m.tube([(math.sin(t)*1.18,yt-2.1+math.cos(t)*1.18,.07),(math.sin(t)*1.5,yt-2.1+math.cos(t)*1.5,.07)],.04,4) for t in [TAU*(q+.5)/10 for q in range(10)]]
        m.pop()
    if not lt: m.col(0x5a6462); [m.tube([(0,y,.4),(q*2.6,y+1.4,-.1)],.05,4) for y in(9.,14.) for q in(-1,1)]; [lamp(m,q*2.2,y,2.2,c,14,.9) for q,y,c in((-1,12,0xff8ab0),(1,18,0x7ae0d8),(-1,25,0xffd890))]
    m.pop(); m.pop()
    # ---- the other three sides: plain walls with office windows, and toward the creek a painting of our own
    for i in range(4):
        L_=edge(m,P,i); a,b=np.array(ccw(P)[i]),np.array(ccw(P)[(i+1)%4]); md=(a+b)/2
        if md[1]>D/2-1: m.pop(); continue
        ht=H-2.2; creek=md[0]<0; nb=max(3,round(L_/5.2)); bw=L_/nb
        if lt: m.col(BR,layer='windows'); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,ht,0),(-L_/2,ht,0),uv=((i,0),(i+nb,0),(i+nb,4),(i,4)))
        else:
            hs=[dict(p=arch(-L_/2+(k+.5)*bw,1.1+f*3.6,1.7,1.9,0),d=.25,fill='glass',room=(OFFICE,.2+f*3.6),frame=0x4a4a44,bars=(2,2),rev=0xb89068) for k in range(nb) for f in range(4) if not(creek and 1<k<nb-2) and not(f==0 and creek)]; big(m,'brick',BR); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,ht),(-L_/2,ht)],hs)
        if creek:      # bands of a serape, a river, seven moons
            c0=L_*.0; w_=L_*.52; m.col(0x1f4a6a); m.slab(c0-w_/2,c0+w_/2,1.2,ht-1.2,0,.06); 
            if not lt:
                cols=(0xd8502f,0xe8b43c,0x2f8a8e,0xe0608c,0x3a5fa8,0xe07a2f,0x4aa06a)
                for j in range(7):
                    y=1.5+j*.42; m.col(cols[j]); m.slab(c0-w_/2+.2,c0+w_/2-.2,y,y+.40,.06,.075)
                for j in range(26): x=c0-w_/2+.9+j*(w_-1.8)/25; m.col(cols[(j*3)%7]); m.mesh([(x-.62,4.5,.08),(x+.62,4.5,.08),(x,5.9,.08)],[(0,1,2)]); m.col(cols[(j*3+2)%7]); m.mesh([(x-.3,4.5,.09),(x+.3,4.5,.09),(x,5.2,.09)],[(0,1,2)])
                for r_ in range(4): m.col((0x3f8fb0,0x6ab8c4,0x2f6f98,0x9ad0d0)[r_]); PT=[(c0-w_/2+.2+(w_-.4)*k/40,7.0+r_*.55+.7*math.sin(k/40*TAU*2.2+r_*.35)) for k in range(41)]; [m.quad((p[0],p[1]-.2,.08+r_*.002),(q[0],q[1]-.2,.08+r_*.002),(q[0],q[1]+.2,.08+r_*.002),(p[0],p[1]+.2,.08+r_*.002)) for p,q in zip(PT,PT[1:])]
                for j in range(7): x=c0-w_/2+2.4+j*(w_-4.8)/6; y=11.6+.9*math.sin(j*1.1); R_=.95; m.col(0xf2e6c0); flat(m,ring(x,y,R_,18),.08); f=(j-3)/3.6; m.col(0x1f4a6a); flat(m,ring(x+f*R_*1.9,y,R_*1.02,18),.09) if abs(f)>.05 and abs(f)*1.9<1.98 else None
            m.surf('concrete',0xd8d0be); [m.slab(c0+q*w_/2-.12,c0+q*w_/2+.12,1.1,ht-1.1,0,.12) for q in(-1,1)]; m.slab(c0-w_/2-.12,c0+w_/2+.12,ht-1.25,ht-1.05,0,.12); m.slab(c0-w_/2-.12,c0+w_/2+.12,1.05,1.25,0,.12)
        m.surf('concrete',0xd8d0be); m.slab(-L_/2,L_/2,ht-.05,ht+.25,-.3,.16); m.pop()
    m.surf('flatroof',0xaca494); lid(m,P,H-2.6); m.surf('brick',BR); T=rect(20,16,0,-24); walls(m,T,H-2.6,H+3.4); m.surf('flatroof',0xb0a898); lid(m,T,H+3.4)
    if not lt: prop(m,'kit_rtu_l',-10,4,0,1.,H-2.6); prop(m,'kit_rtu_l',8,-2,.0,1.,H-2.6); prop(m,'kit_rtu_s',14,12,0,1.,H-2.6); prop(m,'prop_newsbox',-12.5,D/2+1.1); prop(m,'prop_bench',14.5,D/2+1.4)
    finish(m,reach=2.2)
# ============================================================ MUSEUM OF ART in the old brewery: two towers of buff brick with battlements, a bridge of glass between them
@land
def artmuseum():
    m=new('artmuseum'); lt=LITE[0]; BB=stains(0xd9b87e,.09,.35,151,.10,0,.05); BT=stains(0xe6cc98,.07,.4,152,.05); DB=stains(0xb98f5c,.08,.4,153,.1); FR=0x2f3a36; REV=0xb8935c; GN=0x2f5a4c
    O=[(96,0),(-96,0),(-96,-7.1),(-85.1,-7.2),(-84.8,-20.3),(-64.3,-20.1),(-64.3,-14.3),(-37.4,-14.8),(-36.9,-44.2),(11.7,-43.6),(11.7,-29.8),(-27.8,-29.),(-28.3,-16.1),(15.7,-12.5),(16.2,-23.7),(46.6,-22.7),(46.9,-12.8),(53.7,-12.8),(53.9,-44.1),(68.3,-44.4),(69.1,-12.1),(95.,-11.5)]
    m.surf('ashlar',0xb8a888); walls(m,O,-4.,.04)
    def front(L_,y0,y1,nb,rows,u=0,wc=BB,small=0,skip=()):      # a wall of brick between flat piers: rows [(foot, width, height, arch), ...]
        bw=L_/nb; X=[-L_/2+(k+.5)*bw for k in range(nb)]
        if lt: nf=max(1,len(rows)); m.col(wc,layer='windows'); m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,y1,0),(-L_/2,y1,0),uv=((u,0),(u+nb,0),(u+nb,nf),(u,nf))); return X,bw
        hs=[dict(p=arch(x,y,min(w,bw-1.2),h,(min(w,bw-1.2)/2 if a==1 else .28 if a else 0),n=5 if a==1 else 3),d=.42,fill='glass',room=(OFFICE,y-.9),frame=FR,bars=(2,3 if h>2.4 else 2),rev=REV) for k,x in enumerate(X) if k not in skip for y,w,h,a in rows]
        big(m,'brick',wc,1.3); wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,y1),(-L_/2,y1)],hs)
        for h in hs:
            p=h['p']; x0,x1=p[0][0],p[1][0]; m.surf('ashlar',BT); m.slab(x0-.14,x1+.14,p[0][1]-.2,p[0][1],0,.16)
            if small: continue
            m.surf('brick',DB); q=[c for c in p if c[1]>p[0][1]+.05]; 
            if len(p)>4: trim(m,[(x0,min(c[1] for c in q)-.02),(x1,min(c[1] for c in q)-.02)]+q,.22,.07,0,True)
            else: m.slab(x0-.1,x1+.1,p[2][1],p[2][1]+.28,0,.07)
        return X,bw
    def crenel(L_,y,h=.9,w=1.0,g=.75,t=.45,z=0.):      # battlements
        n=max(2,round((L_+g)/(w+g))); s_=(L_+g)/n; big(m,'brick',BB,1.3)
        if lt: m.slab(-L_/2,L_/2,y,y+h*.7,z-t,z); return
        for k in range(n): x=-L_/2+k*s_; m.surf('brick',BB,1.3); m.ao=.4; m.slab(x,x+s_-g,y,y+h,z-t,z); m.surf('ashlar',BT); m.slab(x-.05,x+s_-g+.05,y+h,y+h+.13,z-t-.05,z+.05)
    def corbels(L_,y,z=0.):      # little arches of brick under the battlements
        m.surf('brick',DB,1.3); m.slab(-L_/2,L_/2,y+.55,y+.95,z,z+.28)
        if not lt: [m.slab(-L_/2+(k+.5)*L_/max(1,round(L_/1.0))-.17,-L_/2+(k+.5)*L_/max(1,round(L_/1.0))+.17,y,y+.55,z,z+.24) for k in range(max(1,round(L_/1.0)))]; m.surf('ashlar',BT); m.slab(-L_/2,L_/2,y+.95,y+1.1,z-.02,z+.34)
    Q=ccw(O); tw=16.5; tu=18.2; HT=27.; hall=9.2
    for i in range(len(Q)):
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%len(Q)]); md=(a+b)/2
        if abs(md[1])<.1 and L_>100:      # the street front: two long wings; the towers and the hall between them stand before it
            for s_ in(-1,1):
                w_=96-(tu+tw/2); m.push((s_*(96+tu+tw/2)/2,0,0)); H=11.4; X,bw=front(w_,0,H,13,[(1.0,1.9,3.2,1),(6.6,1.6,2.8,1)],40+s_*9,skip=())
                if not lt: m.surf('brick',BB,1.3); m.ao=.25; [m.slab(-w_/2+k*bw-.34,-w_/2+k*bw+.34,.5,H-.6,0,.22) for k in range(14)]; m.surf('ashlar',BT); m.slab(-w_/2,w_/2,5.3,5.6,0,.24)
                corbels(w_,H-.65); m.push((0,0,.28)); crenel(w_,H+.42); m.pop(); m.pop()
        elif L_>5:
            nb=max(1,round(L_/4.6)); H=11.4 if abs(md[1])<16 and L_>9 else 9.6; front(L_,0,H,nb,[(1.0,1.8,3.0,.4),(5.9,1.6,2.6,.4)],i*5,small=1); m.surf('ashlar',BT); m.slab(-L_/2,L_/2,H-.02,H+.28,-.4,.18)
        else: big(m,'brick',BB,1.3); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,9.6,0),(-L_/2,9.6,0),uv=((0,0),(L_/2.5,0),(L_/2.5,3.8),(0,3.8)))
        m.pop()
    m.surf('flatroof',0xb8ae9c); lid(m,ccw(O),9.55); 
    for s_ in(-1,1): w_=96-(tu+tw/2); R=rect(w_,11.2,s_*(96+tu+tw/2)/2,-5.7); lid(m,R,11.35); m.push((s_*(96+tu+tw/2)/2,0,-11.3),(0,math.pi,0)); big(m,'brick',BB,1.3); m.quad((-w_/2,9.5,0),(w_/2,9.5,0),(w_/2,11.6,0),(-w_/2,11.6,0),uv=((0,0),(28,0),(28,.9),(0,.9))); m.pop()
    # skylights over the galleries in the back wings
    if not lt:
        for x,z,w_,d_ in((-12,-36.8,34,7.),(31,-18,22,6.),(61,-28,7,20.),(-74,-14,14,6.)): m.push((x,9.6,z)); m.col(0xe8ecea); m.slab(-w_/2,w_/2,0,.7,-d_/2,d_/2); m.col(0xb8d4dc,GLASS); [m.quad((-w_/2+.2,.72,d_/2-.2),(w_/2-.2,.72,d_/2-.2),(w_/2-.2,2.2,0),(-w_/2+.2,2.2,0)),m.quad((w_/2-.2,.72,-d_/2+.2),(-w_/2+.2,.72,-d_/2+.2),(-w_/2+.2,2.2,0),(w_/2-.2,2.2,0))]; m.pop()
    # ---- the towers
    for s_ in(-1,1):
        T=rect(tw,17.4); cz=1.2-17.4/2; m.push((s_*tu,0,cz)); H=HT-(0 if s_<0 else 2.6)
        for i in range(4):
            L_=edge(m,T,i); X,bw=front(L_,0,H,3,[(1.0,2.6,4.6,1),(7.6,2.2,3.2,.4),(12.4,2.2,3.2,.4),(17.0,2.2,3.0,.4),(21.4,1.7,2.6,1)] if s_<0 else [(1.0,2.6,4.6,1),(7.6,2.2,3.2,.4),(12.4,2.2,3.2,.4),(17.6,1.9,3.0,1)],60+i*3+s_)
            if not lt:
                m.surf('brick',BB,1.3); m.ao=.2; [m.slab(x-.62,x+.62,.5,H-.7,0,.36) for x in(-L_/2+.62,L_/2-.62)]; [m.slab(-L_/2+k*bw-.4,-L_/2+k*bw+.4,.5,H-.7,0,.26) for k in(1,2)]; m.surf('ashlar',BT); [m.slab(-L_/2,L_/2,y,y+.34,0,.42) for y in(6.4,16.1)]; m.slab(-L_/2-.1,L_/2+.1,0,.85,0,.5)
            corbels(L_,H-.7,.10); m.push((0,0,.4)); crenel(L_+.8,H+.38,1.25,1.25,.9,.5); m.pop(); m.pop()
        m.surf('flatroof',0xb0a490); lid(m,T,H+.1)
        for a in range(4):      # round turrets at the corners
            t=(1 if a%2 else -1,1 if a<2 else -1); m.surf('brick',BB,1.3); m.ao=.5; m.lathe([(.2,H-3.4),(.95,H-1.9),(.95,H+1.7),(1.15,H+1.9),(1.15,H+2.9),(.9,H+2.9),(.9,H+2.2)],6 if lt else 12,(t[0]*(tw/2+.1),0,t[1]*(17.4/2+.1)),caps=False); m.surf('seam',0x4f7a6c); m.lathe([(1.05,H+2.3),(.02,H+4.4)],6 if lt else 12,(t[0]*(tw/2+.1),0,t[1]*(17.4/2+.1)),caps=False) if s_<0 else None
        if s_<0 and not lt: m.col(0x5a6460); m.cyl(.07,7.5,(0,H,0),n=6); prop(m,'prop_flag_tx',0,0,0,1.5,H+7.3)
        m.pop(); sol(m,s_*tu-tw/2,s_*tu+tw/2,0,1.7,0,H)
    # ---- the hall of glass between them, and the bridge above
    g=(tu-tw/2)*2; 
    if lt: m.col(0x8fa9b6,layer='glass'); m.quad((-g/2,0,0),(g/2,0,0),(g/2,hall,0),(-g/2,hall,0),uv=((0,0),(6,0),(6,3),(0,3)))
    else:
        m.surf('ashlar',BT); wall(m,[(-g/2,0),(g/2,0),(g/2,4.2),(-g/2,4.2)],[dict(p=arch(0,0,2.7,3.2,0),d=.16,fill=None,rev=REV,open=1)]+[dict(p=arch(q*(g/4+.85),.35,g/2-2.6,3.4,0),d=.4,fill='glass',room=(HALL,0),frame=GN,bars=(4,1),rev=REV) for q in(-1,1)]); real_door(m,0,0.,top=3.2,c=0x2a4a40); m.push((0,0,-.02)); glassface(m,(-g/2,4.2,0),(g/2,4.2,0),(g/2,hall,0),(-g/2,hall,0),8,2,HALL,GN,.14,0xd8c49a,.05,mz=.1); m.pop()
        m.surf('seam',0x4f7a6c); m.slab(-3.4,3.4,3.55,3.75,0,3.0); m.col(GN); [m.cyl(.09,3.55,(x,0,2.8),n=8) for x in(-3.2,3.2)]; m.col(0xffe2ac,NIGHT); m.slab(-2.6,2.6,3.51,3.55,.6,2.4); lamp(m,0,3.2,1.6,0xffd890,10,1.1); m.col(0xf2e2b8,SIGN); say(m,'MUSEUM OF ART',(0,5.65,.10),.80,'slab',max=g-1.6)
    m.surf('ashlar',BT); m.slab(-g/2,g/2,hall,hall+.5,-.5,.3); m.surf('flatroof',0xb0a490); m.quad((-g/2,hall+.4,0),(g/2,hall+.4,0),(g/2,hall+.4,-14),(-g/2,hall+.4,-14),uv=((0,0),(4,0),(4,3),(0,3))); m.push((0,0,-14),(0,math.pi,0)); big(m,'brick',BB,1.3); m.quad((-g/2,9.,0),(g/2,9.,0),(g/2,hall+.45,0),(-g/2,hall+.45,0)); m.pop()
    y0,y1=16.6,20.4; zc=-7.; hw=1.7      # the bridge
    for q in(-1,1):
        m.push((0,0,zc+q*hw),(0,0 if q>0 else math.pi,0)); glassface(m,(-g/2,y0,0),(g/2,y0,0),(g/2,y1,0),(-g/2,y1,0),10,2,HALL,0xe8ecea,.09,0xe8ecea,.08,mz=.06); m.pop()
    m.col(0xe8ecea); m.slab(-g/2,g/2,y0-.45,y0,zc-hw-.12,zc+hw+.12); m.col(0xb8d4dc,GLASS); m.quad((-g/2,y1,zc+hw),(g/2,y1,zc+hw),(g/2,y1+.9,zc),(-g/2,y1+.9,zc)); m.quad((g/2,y1,zc-hw),(-g/2,y1,zc-hw),(-g/2,y1+.9,zc),(g/2,y1+.9,zc)); m.col(0xffe9c0,NIGHT); m.slab(-g/2,g/2,y0-.5,y0-.45,zc-hw,zc+hw); lamp(m,0,y0-1.,zc,0xffe4b8,14,.9)
    door_at(m,0,.1,2.,2.3,0,'open')
    if not lt:
        # lawn, trees and lamps toward the street
        for x in(-86,-70,-54,-38,38,54,70,86): prop(m,'tree_liveoak1' if int(x)%4 else 'tree_elm1',x,5.2,x,.9)
        for x in(-12,12,-46,46): prop(m,'prop_lampold',x,5.8)
        for x in(-6.4,6.4): prop(m,'prop_planter',x,2.6); 
        [prop(m,'prop_bench',x,4.0,0) for x in(-28,28)]; prop(m,'tree_agave_blue',-9,3.4); prop(m,'tree_agave_blue',9,3.4); prop(m,'tree_redyucca',-10.5,3.2); prop(m,'tree_redyucca',10.5,3.2)
    finish(m,reach=2.4)
# ============================================================ WESTON CENTRE: thirty two storeys of rose granite and glass over the river, stepping back toward a lantern of light
@land
def weston():
    m=new('weston'); lt=LITE[0]; GR=0xd8b8a4; ST=stains(0xe2c6b2,.06,.3,161,.08); TR=0xeedccb; DK=0x3a3436; GL=0x9fb8c4
    O=[(32.1,-19.9),(23.4,-19.5),(23.1,-24.),(-33.,-21.6),(-32.3,-2.8),(-27.5,-2.9),(-27.4,2.2),(-22.8,2.),(-2.9,23.9),(11.,23.2),(28.,-.6),(32.9,-.9)]; Q=ccw(O); dr=(4.06,23.47); hb=9.6
    m.surf('ashlar',ST); walls(m,O,-5.,.04)
    for i in range(len(O)):      # the foot: tall openings between piers of granite, the lobby lit all evening
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%len(Q)]); md=(a+b)/2; u=(b-a)/L_; ud=float(np.dot(np.array(dr)-md,u)); on=np.hypot(*(np.array(dr)-md-u*ud))<1 and abs(ud)<L_/2
        nb=max(1,round(L_/5.2)); bw=L_/nb; X=[-L_/2+(k+.5)*bw for k in range(nb)]; hs=[]
        if L_>4.5: hs=[dict(p=arch(x,.5,bw-1.7,7.4,(bw-1.7)/2 if L_>12 else 0),d=.9,fill='glass',room=(HALL,0.),frame=DK,bars=(3,4),rev=0xc8a894) for x in X if not(on and abs(x-ud)<bw/2+1.45)]+([dict(p=arch(ud,0,2.7,3.6,0),d=.16,fill=None,rev=0xc8a894,open=1)] if on else [])
        big(m,'ashlar',ST); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hb),(-L_/2,hb)],hs if not lt else [])
        if not lt:
            m.surf('ashlar',TR); [trim(m,h['p'],.3,.14) for h in hs if h['fill']]; m.slab(-L_/2,L_/2,8.55,8.8,0,.2)
            if on: real_door(m,ud,0.,top=3.6); m.col(DK); m.slab(ud-3.2,ud+3.2,4.0,4.3,0,2.8,.03); m.col(0xffe2ac,NIGHT); m.slab(ud-2.6,ud+2.6,3.96,4.0,.5,2.3); lamp(m,ud,3.6,1.7,0xffd890,10,1.1); m.surf('ashlar',TR); m.col(0x33261a); say(m,'WESTON CENTRE',(ud,4.95,.16),.44,'slab',max=4.6); door_at(m,ud,.1,2.,2.3,0,'open')
        m.pop()
    m.surf('ashlar',TR); molding(m,O,hb-.2,[(0,0),(.3,.06),(.3,.5),(.75,.8),(.75,1.15),(-1.6,1.15)])
    # three bodies, each a little smaller, ribs of granite running up to stone points
    A=[(31.,-19.4),(-31.6,-20.6),(-31.,-3.6),(-22.4,1.2),(-3.,22.6),(10.6,22.),(27.4,-1.6),(31.4,-1.8)]
    shaft(m,A,hb+.9,88.,24,GL,3.1,GR,.42,.62,1,3,TR,seed=11,fin=2.2,layer='glass'); m.surf('concrete',TR,1.6); molding(m,A,88.,[(0,-.4),(.55,-.1),(.55,.9),(-2.6,.9)]); 
    B=off(ccw(A),-2.6); shaft(m,B,88.8,108.,6,GL,3.1,GR,.42,.62,1,1,TR,seed=12,fin=2.2,layer='glass'); m.surf('concrete',TR,1.6); molding(m,B,108.,[(0,-.4),(.55,-.1),(.55,.9),(-3.,.9)])
    C=off(ccw(B),-3.0); shaft(m,C,108.8,119.,3,GL,3.1,GR,.42,.62,1,1,TR,seed=13,fin=1.8,layer='glass'); m.surf('concrete',TR,1.6); molding(m,C,119.,[(0,-.4),(.5,-.1),(.5,.8),(-2.4,.8)]); D=off(ccw(C),-2.4); crown(m,D,119.8,5.2,TR)
    m.surf('seam',0x6f8a86); E=off(ccw(D),-.4); molding(m,E,125.4,[(0,0),(-4.6,5.2)]); lid(m,off(ccw(E),-4.6),130.6); m.col(0x8c9498); m.cyl(.22,13.,(-2,130.6,-6),n=6); m.col(0xff5a4a,SHINE); m.ball(.4,(-2,143.9,-6),6,4); lamp(m,0,122,4,0xffe2b8,30,.8); lamp(m,-12,122,-8,0xffe2b8,30,.8)
    if not lt:
        for x,z in((-16,16.5),(18.5,18.8),(33.5,8.)): pass
        [prop(m,'prop_planter',ex,ez) for ex,ez in((-.6,27.2),(8.9,26.9))]
    finish(m,reach=2.4)
def outside(P,p):      # which edge of the outline a point (a door) lies on: number, how far along from the middle
    Q=ccw(P); best=None
    for i in range(len(Q)):
        a,b=np.array(Q[i],float),np.array(Q[(i+1)%len(Q)],float); l=np.hypot(*(b-a)); u=(b-a)/l; w=np.array(p)-(a+b)/2; t=float(np.dot(w,u)); d=np.hypot(*(w-u*t))
        if abs(t)<l/2 and (best is None or d<best[2]): best=(i,t,d)
    return best[:2]
# ============================================================ SAINT JOSEPH'S: the stone church on Commerce Street that would not move, a mall built round three sides of it
@land
def stjoseph():
    m=new('stjoseph'); lt=LITE[0]; ST=stains(0xd8cbaa,.09,.10,171,.10,0,.06); TR=0xeee4cc; RF=0x565e66; CU=0x5f8f7e; REV=0xddd0b2; DK=0x3a2c22
    O=[(-14.28,-30.28),(-13.84,-26.09),(-8.19,-26.89),(-8.63,0),(8.63,0),(9.37,-30.39),(11.82,-30.31),(11.75,-32.43),(9.39,-32.53),(9.46,-35.58),(5.31,-35.56),(2.48,-38.31),(-.97,-38.31),(-3.08,-35.91),(-12.22,-37.04),(-12.3,-31.75),(-8.12,-31.67)]; Q=ccw(O)
    m.surf('ashlar',ST); walls(m,O,-4.,.04); HN=9.6
    for i in range(len(O)):
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%len(Q)]); md=(a+b)/2; nave=L_>20; front=abs(md[1])<.1 and L_>15; H=HN if nave or front else 7.2
        if front: m.pop(); continue
        n=max(1,round(L_/5.)) if nave else 1; bw=L_/n; hs=[dict(p=arch(-L_/2+(k+.5)*bw,2.1,1.5,5.2,1.35,point=1),d=.42,fill='stained',seed=k+i,rev=REV) for k in range(n)] if nave else [dict(p=arch(0,2.1,1.1,3.2,.95,point=1),d=.4,fill='stained',seed=i,rev=REV)] if L_>3.4 else []
        big(m,'ashlar',ST,1.1); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs if not lt else [h for h in hs if nave]); m.surf('ashlar',TR); m.slab(-L_/2,L_/2,H-.35,H+.05,0,.26)
        if not lt: [trim(m,h['p'],.2,.09) for h in hs]; m.slab(-L_/2,L_/2,.0,.8,0,.16)
        if nave and not lt:
            for k in range(n+1): x=-L_/2+k*bw; m.surf('ashlar',ST,1.1); m.ao=.5; m.slab(x-.42,x+.42,0,5.6,0,1.05); m.slab(x-.36,x+.36,5.6,8.4,0,.6); m.surf('ashlar',TR); m.quad((x-.45,5.6,1.08),(x+.45,5.6,1.08),(x+.45,6.3,.55),(x-.45,6.3,.55)); m.quad((x-.4,8.4,.63),(x+.4,8.4,.63),(x+.4,9.0,0),(x-.4,9.0,0)); m.ao=1.
        m.pop()
    # roofs: a steep one of slate over the nave, low ones behind
    m.surf('shingle',RF); zr=-34.5; rg=18.4
    for s_ in(-1,1): e=9.55; A=[(s_*e,HN-.35,.35),(s_*(e+(.6 if s_>0 else -.2)),HN-.35,zr),(0,rg,zr),(0,rg,.35)]; l=math.hypot(e,rg-HN); m.quad(*(A if s_>0 else A[::-1]),uv=((0,0),(17,0),(17,l/2),(0,l/2)) if s_>0 else ((0,l/2),(17,l/2),(17,0),(0,0)))
    big(m,'ashlar',ST,1.1); m.push((0,0,zr),(0,math.pi,0)); wall(m,[(-9.4,7.),(9.4,7.),(9.4,HN),(0,rg-.1),(-9.4,HN)],[]); m.pop()
    m.surf('shingle',RF); A=[(-13.2,7.1,-26.4),(-13.2,7.1,-37.3),(-3.,7.1,-37.3),(-3.,7.1,-26.4)]; m.mesh([(-14.4,7.15,-26.),(-12.6,7.15,-37.3),(-2.6,7.15,-36.2),(-7.9,7.15,-26.6),(-8.6,11.6,-31.5)],[(1,0,4),(2,1,4),(3,2,4),(0,3,4)],keep=True) if not lt else None; lid(m,O,7.1); m.surf('shingle',RF); m.mesh([(-3.1,7.2,-36.),(-1.,7.2,-38.5),(2.5,7.2,-38.5),(5.4,7.2,-35.8),(.6,12.4,-34.4)],[(1,0,4),(2,1,4),(3,2,4)],keep=True)
    if not lt: m.surf('ashlar',TR); m.slab(-.16,.16,rg-.1,rg+.25,zr,.35); [m.lathe([(.3,HN-.2),(.3,HN+1.4),(.42,HN+1.5),(.02,HN+3.4)],6,(s_*8.5,0,.35)) for s_ in(-1,1)]
    # the front: a gable, a tower in the middle of it with a deep pointed porch, a spire of green copper
    m.push((0,0,0)); big(m,'ashlar',ST,1.1); wall(m,[(-8.75,0),(8.75,0),(8.75,HN),(0,rg+.5),(-8.75,HN)],[dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=REV,open=1)]+([dict(p=arch(s_*6.0,2.2,1.5,5.2,1.35,point=1),d=.42,fill='stained',seed=31+s_,rev=REV) for s_ in(-1,1)]))
    if not lt:
        real_door(m,0,0.,top=3.0,c=0x5a3422,lit=0xffd890); m.surf('ashlar',TR); [trim(m,arch(s_*6.0,2.2,1.5,5.2,1.35,point=1),.22,.10) for s_ in(-1,1)]; [m.slab(min(q*3.4,q*8.75),max(q*3.4,q*8.75),0,.8,0,.16) for q in(-1,1)]
        al=math.atan2(rg+.5-HN,8.75); ln=math.hypot(rg+.5-HN,8.75)
        for s_ in(-1,1): within(m,(s_*4.375,(rg+.5+HN)/2,0),(0,0,-s_*al),lambda: m.slab(-ln/2,ln/2,-.12,.26,-.4,.26))
    m.pop(); tw=6.8; dp=1.5; zt=dp-tw/2; HT=25.; m.push((0,0,zt)); P=rect(tw,tw)
    for i in range(4):
        L_=edge(m,P,i); fr=abs(math.cos(m.M.to_euler('YXZ').y)-1)<.01; hs=[dict(p=arch(q*1.25,17.2,1.35,5.6,1.2,point=1),d=.5,fill=0x3c3a34,rev=REV) for q in(-1,1)]
        if fr: hs+=[dict(p=arch(0,0,3.3,6.2,2.7,point=1),d=1.42,fill=None,rev=REV,open=1),dict(p=ring(0,10.2,1.65),d=.5,fill='stained',seed=5,rev=REV)]
        big(m,'ashlar',ST,1.1); wall(m,[(-L_/2,0 if fr else HN),(L_/2,0 if fr else HN),(L_/2,HT),(-L_/2,HT)],hs if not lt else hs[2:])
        if not lt:
            m.surf('ashlar',TR); [trim(m,h['p'],.2,.1) for h in hs[:2]]; [m.slab(-L_/2,L_/2,y-.2,y+.2,0,.22) for y in(8.0,15.6,HT-.3)] if fr else [m.slab(-L_/2,L_/2,y-.2,y+.2,0,.22) for y in(15.6,HT-.3)]; m.col(0x2c2a28); [m.slab(q*1.25-.62,q*1.25+.62,y,y+.1,-.46,-.18) for q in(-1,1) for y in np.arange(17.6,21.9,.62)]; m.surf('ashlar',ST,1.1); m.ao=.5
            for q in(-1,1): [m.slab(q*(L_/2-.42)-.5,q*(L_/2-.42)+.5,0 if fr else HN,y,0,d_) for y,d_ in((8.,.75),(15.6,.5),(HT-.5,.28))]
            m.ao=1.
            if fr: m.surf('ashlar',TR); trim(m,arch(0,0,3.3,6.2,2.7,point=1),.36,.22,0,True); trim(m,arch(0,0,4.1,6.8,3.0,point=1),.2,.12,0,True); trim(m,ring(0,10.2,1.65),.28,.16); m.col(TR); [m.tube([(0,10.2,-.3),(math.sin(TAU*k/8)*1.6,10.2+math.cos(TAU*k/8)*1.6,-.3)],.055,4) for k in range(8)]
            m.surf('ashlar',TR); trim(m,ring(0,13.6,.95),.22,.14); m.col(0xf4eedc,SIGN); flat(m,ring(0,13.6,.95,18),.05); m.col(0x2a2622); within(m,(0,13.6,.07),(0,0,-.7),lambda: m.slab(-.035,.035,0,.62,0,.02)); within(m,(0,13.6,.07),(0,0,-3.4),lambda: m.slab(-.03,.03,0,.8,0,.02))
        m.pop()
    m.surf('ashlar',TR); molding(m,P,HT-.05,[(0,0),(.3,.1),(.3,.5),(-.5,.55)]); lid(m,P,HT+.42)
    for a in(-1,1):
        for b in(-1,1): m.surf('ashlar',TR); m.lathe([(.55,HT+.2),(.55,HT+2.2),(.75,HT+2.35),(.02,HT+5.6)],4 if lt else 8,(a*2.95,0,b*2.95),caps=False,a0=math.pi/8)
    m.surf('seam',CU,1.1); m.lathe([(3.1,HT+.4),(2.5,HT+3.4),(.10,HT+25.)],4 if lt else 8,(0,0,0),caps=False,a0=math.pi/8); cross(m,0,HT+24.7,0,2.7,0xc9a24a)
    if not lt: m.surf('ashlar',TR); [(m.push((0,0,0),(0,k*math.pi/2,0)),m.mesh([(-.85,HT+2.,2.75),(.85,HT+2.,2.75),(0,HT+6.2,2.3),(-.85,HT+2.,1.),(.85,HT+2.,1.),(0,HT+6.2,1.)],[(0,1,2),(1,4,5,2),(3,0,2,5)]),m.col(0x2c2a28),m.mesh([(-.4,HT+2.6,2.72),(.4,HT+2.6,2.72),(0,HT+4.7,2.5)],[(0,1,2)]),m.surf('ashlar',TR),m.pop()) for k in range(4)]; m.surf('seam',CU)
    m.pop(); [sol(m,q-.85,q+.85,0,dp+.7,-1,20) for q in(-2.55,2.55)]; lamp(m,0,4.6,.9,0xffd890,9,1.2); lamp(m,0,9.,6.,0xffe8c4,14,.7); lamp(m,0,HT+4,4.4,0xffe2b0,16,.6); door_at(m,0,.1,2.,2.3,0,'church')
    if not lt: m.col(0xffe2ac,NIGHT); m.ball(.17,(0,4.9,.75),8,6); prop(m,'prop_shrine',-6.2,2.3,0,1.); prop(m,'prop_bench',6.2,2.2,0,1.); prop(m,'tree_rose',-7.6,2.0); prop(m,'tree_rose',-4.9,2.0); prop(m,'prop_lampold',4.,4.6)
    finish(m,reach=2.2)
# ============================================================ THE OLD NATIONAL BANK: a limestone tower of 1929 with a lantern on top, a hotel now
@land
def drury():
    m=new('drury'); lt=LITE[0]; ST=stains(0xe6d9be,.06,.25,181,.08); TR=0xf1e8d4; DK=0x2e2a28; REV=0xd2c4a6; C=0xe0d2b4
    O=[(-21.45,-21.55),(-15.15,21.6),(18.5,21.6),(18.1,-21.7)]; Q=ccw(O); m.surf('ashlar',ST); walls(m,O,-4.,.04); hb=13.4; ed,ud=outside(O,(1.72,21.43))
    for i in range(4):
        L_=edge(m,O,i); nb=max(3,round(L_/6.7)); nb+=(nb+1)%2; bw=L_/nb; X=[-L_/2+(k+.5)*bw for k in range(nb)]; on=i==ed; hs=[]
        for x in X:
            if on and abs(x-ud)<bw*.5+.2: hs.append(dict(p=arch(ud,0,2.7,3.4,0),d=.16,fill=None,rev=REV,open=1)); hs.append(dict(p=arch(x,4.7,3.6,6.2,1.8),d=.8,fill='glass',room=(HALL,.2),frame=DK,bars=(3,4),rev=REV)); continue
            hs.append(dict(p=arch(x,1.2,3.6,9.7,1.8),d=.8,fill='glass',room=(HALL if on else OFFICE,.2),frame=DK,bars=(3,6),rev=REV))
        big(m,'ashlar',ST); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hb),(-L_/2,hb)],hs if not lt else [])
        if lt: m.col(ST,layer='windows'); m.quad((-L_/2,.4,.02),(L_/2,.4,.02),(L_/2,hb-1,.02),(-L_/2,hb-1,.02),uv=((i,0),(i+nb,0),(i+nb,3),(i,3)))
        else:
            m.surf('ashlar',TR); [trim(m,h['p'],.36,.16) for h in hs if h['fill']]; [m.slab(-L_/2+k*bw-.55,-L_/2+k*bw+.55,.4,hb-1.2,0,.34) for k in range(1,nb)]; [m.slab(x-.24,x+.24,10.6,11.6,0,.36) for x in X]; m.slab(-L_/2,L_/2,11.9,12.2,0,.4)
            if on: real_door(m,ud,0.,top=3.4,c=0x5a4020); m.col(0x5a4020); m.slab(ud-3.,ud+3.,3.75,4.05,0,2.7,.03); m.col(0xffe2ac,NIGHT); m.slab(ud-2.5,ud+2.5,3.71,3.75,.5,2.2); lamp(m,ud,3.4,1.6,0xffd890,11,1.2); m.col(0xe9c46a,SIGN); say(m,'HOTEL',(ud,4.32,2.5),.5,'block'); door_at(m,ud,.1,2.,2.3,0,'open'); m.col(0x4a3c28); say(m,'NATIONAL BANK  1929',(0,12.72,.12),.62,'slab',max=L_-6)
        m.pop()
    m.surf('ashlar',TR); molding(m,O,hb-.3,[(0,0),(.3,.08),(.3,.5),(.8,.8),(.8,1.15),(-.4,1.15)])
    shaft(m,O,hb+.8,64.,14,C,3.3,ST,.30,.70,1,0,TR,seed=21,fin=1.3); m.surf('concrete',TR,1.6); molding(m,O,64.,[(0,-.4),(.5,-.1),(.5,.8),(-4.9,.8)])
    B=[(-14.6,-15.4),(-11.6,15.),(12.6,15.),(12.2,-15.4)]; shaft(m,B,64.8,86.,6,C,3.3,ST,.30,.70,1,0,TR,seed=22,fin=1.6); m.surf('concrete',TR,1.6); molding(m,B,86.,[(0,-.4),(.5,-.1),(.5,.8),(-2.4,.8)]); D=off(ccw(B),-2.4)
    for i in range(4):      # the lantern: tall arches with light behind them
        L_=edge(m,D,i); n=max(3,round(L_/3.4)); bw=L_/n; m.surf('concrete',TR,1.6); wall(m,[(-L_/2,86.8),(L_/2,86.8),(L_/2,94.),(-L_/2,94.)],[dict(p=arch(-L_/2+(k+.5)*bw,87.8,bw-1.2,5.,(bw-1.2)/2,n=5),d=.7,fill=0xffe4ac,rev=0xe8d8b0,zone=NIGHT) for k in range(n)] if not lt else []); 
        m.col(0xffe4ac,NIGHT); [flat(m,arch(-L_/2+(k+.5)*bw,87.8,bw-1.2,5.,(bw-1.2)/2,n=4),-.66 if not lt else .04) for k in range(n)]; m.pop()
    m.surf('concrete',TR,1.6); molding(m,D,94.,[(0,-.3),(.5,0),(.5,.7),(-.4,.7)]); lid(m,D,94.6); E=off(ccw(D),-2.); m.surf('seam',0x5f8f80); molding(m,E,94.6,[(0,0),(-3.4,2.6),(-6.6,6.6)]); m.col(0x8c9498); m.cyl(.2,11.,(-.6,100.8,0),n=6); m.col(0xff5a4a,SHINE); m.ball(.36,(-.6,112.,0),6,4); lamp(m,0,90,12,0xffe2b0,26,.9); lamp(m,0,66,20,0xffe2b0,22,.6)
    if not lt: [prop(m,'prop_planter',ud+q*4.2,23.6) for q in(-1,1)]
    finish(m,reach=2.4)
# ============================================================ THE AZTEC: a movie palace of 1926 at the river, stepped frets in colored stone, a sun over the doors
@land
def aztec():
    m=new('aztec'); lt=LITE[0]; BR=stains(0xc79a68,.08,.35,191,.10); ST=stains(0xe8d4a8,.07,.3,192,.06); TQ=0x2f8f8c; RD=0xb8442c; OC=0xe0a838; BK=0x2c2624; GN=0x4a8a4e; REV=0xb88a58; H=20.6; u0=-2.72
    O=[(26.29,22.49),(33.31,-12.05),(-24.78,-24.45),(-33.33,16.35),(-30.41,16.73),(-31.66,22.49)]; Q=ccw(O); m.surf('ashlar',ST); walls(m,O,-4.,.04); ed,ud=outside(O,(u0,22.4))
    def fret(x0,x1,y,h,z,c1,c2,back):      # the stepped fret, over and over
        m.col(back); m.slab(x0,x1,y,y+h,0,z); n=max(1,round((x1-x0)/(h*1.55))); w=(x1-x0)/n; q=h/7
        if lt: return
        for k in range(n):
            a=x0+k*w; m.col(c1 if k%2==0 else c2)
            for j in range(4): m.slab(a+w*.06+j*q*.95,a+w*.06+(j+1)*q*.95,y+q*.5,y+q*(2.0+j*1.3),z,z+.05)
            m.slab(a+w*.50,a+w*.93,y+q*5.4,y+q*6.4,z,z+.05); m.slab(a+w*.84,a+w*.93,y+q*1.6,y+q*6.4,z,z+.05); m.slab(a+w*.60,a+w*.93,y+q*1.6,y+q*2.6,z,z+.05); m.slab(a+w*.60,a+w*.69,y+q*1.6,y+q*4.4,z,z+.05)
    for i in range(len(O)):
        L_=edge(m,O,i); front=i==ed; nb=max(1,round(L_/4.8)); bw=L_/nb; X=[-L_/2+(k+.5)*bw for k in range(nb)]
        if L_<8: big(m,'brick',BR); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,H,0),(-L_/2,H,0),uv=((0,0),(L_/2,0),(L_/2,10),(0,10))); m.pop(); continue
        hs=[dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=REV,open=1)] if front else []; pw=7.4
        for x in X:
            mid_=front and abs(x-ud)<pw+.9
            if not mid_: hs.append(dict(p=arch(x,.8 if front else 1.2,3.5 if front else 2.0,2.9 if front else 2.2,0),d=.4,fill='glass',room=(SHOP if front else OFFICE,.1),frame=0x3a4a44,bars=(3,1) if front else (2,2),rev=REV))
            if not(front and abs(x-ud)<4.4): hs+=[dict(p=arch(x,5.9+f*3.7,2.1,2.2,0),d=.35,fill='glass',room=(OFFICE,5.+f*3.7),frame=0x3a4a44,bars=(2,2),rev=REV) for f in range(3)]
        big(m,'brick',BR); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H-1.4),(-L_/2,H-1.4)],hs if not lt else [])
        if lt: m.col(BR,layer='windows'); m.quad((-L_/2,.3,.02),(L_/2,.3,.02),(L_/2,H-4,.02),(-L_/2,H-4,.02),uv=((i,0),(i+nb,0),(i+nb,4),(i,4)))
        fret(-L_/2,L_/2,H-3.6,1.5,.14,TQ,RD,0xe8d4a8); m.surf('ashlar',ST); m.slab(-L_/2,L_/2,H-2.1,H-1.7,0,.34); m.slab(-L_/2,L_/2,H-3.9,H-3.6,0,.24); m.slab(-L_/2,L_/2,H-1.7,H,-.45,.18)
        if not lt:
            m.surf('ashlar',ST); [m.slab(h['p'][0][0]-.16,h['p'][1][0]+.16,h['p'][0][1]-.22,h['p'][0][1],0,.16) for h in hs if h['fill']]; [m.slab(x-.62-j*.0,x+.62,H+j*.55,H+(j+1)*.55,-.40,.12-j*.02) if j==0 else m.slab(x-.62+j*.2,x+.62-j*.2,H+j*.55,H+(j+1)*.55,-.38,.10) for x in [-L_/2+k*bw for k in range(nb+1)] for j in range(3)]
            for x in [-L_/2+k*bw for k in range(nb+1)]:
                if front and abs(x-ud)<pw: continue
                m.surf('ashlar',ST); m.ao=.4; m.slab(max(-L_/2,x-.42),min(L_/2,x+.42),4.6,H-3.9,0,.2); m.ao=1.; m.col((TQ,RD,OC)[int(abs(x)*3)%3]); [m.slab(max(-L_/2,x-.3),min(L_/2,x+.3),y,y+.34,.2,.25) for y in(8.6,12.3,16.)]
        if front:
            fret(-L_/2,ud-pw-.2,4.15,.75,.12,OC,RD,0x2f6f6c); fret(ud+pw+.2,L_/2,4.15,.75,.12,OC,RD,0x2f6f6c)
            # the temple front round the doors: a wall that steps in upward, a sun above it, two columns of stacked faces of stone
            m.surf('ashlar',ST); G=[(-pw,0),(-pw,5.2),(-pw+1.0,5.2),(-pw+1.0,8.4),(-pw+2.0,8.4),(-pw+2.0,11.6),(-pw+3.0,11.6),(-pw+3.0,14.6)]; P_=[(ud+x,y) for x,y in G]+[(ud-x,y) for x,y in G[::-1]]
            m.push((0,0,.55)); big(m,'ashlar',ST); door=[(ud-2.6,0),(ud+2.6,0),(ud+2.6,2.6),(ud+2.1,3.2),(ud+1.6,3.8),(ud-1.6,3.8),(ud-2.1,3.2),(ud-2.6,2.6)]; wall(m,P_,[dict(p=door,d=.54,fill=None,rev=0xd8c090,open=1)]+[dict(p=arch(ud+q*4.55,.05,2.2,2.9,0),d=.4,fill=0x6a3a24,rev=0xd8c090) for q in(-1,1)])
            for a,b in zip(P_[1:],P_[2:-1]): m.quad((a[0],a[1],0),(a[0],a[1],-.55),(b[0],b[1],-.55),(b[0],b[1],0)) if False else None
            m.surf('ashlar',ST); [m.slab(ud+q*x0-.0 if q>0 else ud-x1,ud+x1 if q>0 else ud-x0,y0,y1,-.55,-.01) for q in(-1,1) for x0,x1,y0,y1 in((pw-1.,pw,5.0,5.2),(pw-2.,pw-1.,8.2,8.4),(pw-3.,pw-2.,11.4,11.6))]; m.slab(ud-pw+3.,ud+pw-3.,14.4,14.6,-.55,-.01)
            for q in(-1,1):
                m.push((ud+q*(pw),0,-.275),(0,q*math.pi/2,0)); m.quad((-.275,0,0),(.275,0,0),(.275,5.2,0),(-.275,5.2,0)); m.pop(); m.push((ud+q*(pw-1),0,-.275),(0,q*math.pi/2,0)); m.quad((-.275,5.2,0),(.275,5.2,0),(.275,8.4,0),(-.275,8.4,0)); m.pop(); m.push((ud+q*(pw-2),0,-.275),(0,q*math.pi/2,0)); m.quad((-.275,8.4,0),(.275,8.4,0),(.275,11.6,0),(-.275,11.6,0)); m.pop(); m.push((ud+q*(pw-3),0,-.275),(0,q*math.pi/2,0)); m.quad((-.275,11.6,0),(.275,11.6,0),(.275,14.6,0),(-.275,14.6,0)); m.pop()
            if not lt:
                for q in(-1,1):
                    [pane(m,ud+q*4.55+a-.46,ud+q*4.55+a+.46,.4,2.7,-.36,HALL,0) for a in(-.55,.55)]
                    for k in range(5):      # blocks of stone with eyes and teeth, colored
                        y=.3+k*.92; x=ud+q*(pw-.62); m.col((RD,TQ,OC,GN,RD)[k]); m.slab(x-.5,x+.5,y,y+.84,0,.30); m.col(0xf2e4c0); [m.slab(x+e*.24-.13,x+e*.24+.13,y+.42,y+.68,.30,.34) for e in(-1,1)]; [m.slab(x-.38+j*.2,x-.24+j*.2,y+.12,y+.26,.30,.35) for j in range(4)]; m.col(BK); [m.slab(x+e*.24-.05,x+e*.24+.05,y+.47,y+.62,.34,.36) for e in(-1,1)]
                    m.push((ud+q*4.55,0,0)); trim(m,arch(0,.05,2.2,2.9,0),.2,.08); m.pop()
                m.col(TQ); trim(m,door,.24,.10,0,True); m.col(RD); trim(m,[(x+(.3 if x>ud else -.3),y+(.3 if y>0 else 0)) for x,y in door],.14,.07,0,True)
                # the sun: rings of rays, our own
                m.push((ud,10.1,0)); m.col(TQ); flat(m,ring(0,0,2.45,28),.10); trim(m,ring(0,0,2.45,28),.16,.14); m.col(OC)
                for k in range(16): t=TAU*k/16; m.push((0,0,.12),(0,0,-t)); m.mesh([(-.26,1.45,0),(.26,1.45,0),(0,2.32,0)],[(0,1,2)]); m.pop()
                m.col(RD); flat(m,ring(0,0,1.42,24),.13); m.col(OC); 
                for k in range(8): t=TAU*(k+.5)/8; m.push((0,0,.15),(0,0,-t)); m.slab(-.16,.16,.86,1.26,0,.03); m.pop()
                m.col(0xf2d27a); flat(m,ring(0,0,.74,20),.17); m.col(BK); [m.slab(e*.27-.10,e*.27+.10,.08,.26,.17,.20) for e in(-1,1)]; m.slab(-.26,.26,-.34,-.24,.17,.20); m.pop()
                fret(ud-pw+3.2,ud+pw-3.2,13.1,.95,.12,OC,TQ,RD)
            m.pop(); 
            if not lt: real_door(m,ud,0.,top=3.0,c=0x5a3422); m.surf('brick',BR); 
            # marquee and a small blade
            y0,y1=4.4,5.75; zf=3.6; m.push((ud,0,.55)); m.col(0x7a2a20); m.slab(-5.6,5.6,y0,y1,0,zf,.04); m.col(OC); m.slab(-5.75,5.75,y0-.1,y0+.08,0,zf+.12); m.slab(-5.75,5.75,y1-.08,y1+.1,0,zf+.12); m.col(0xf8f0d8,SIGN); m.slab(-5.2,5.2,y0+.22,y1-.2,zf,zf+.04); m.col(0x2a2420,SIGN); say(m,'LUCHA LIBRE',(0,5.28,zf+.05),.42,'block',max=9.6); say(m,'VIERNES A LAS 9',(0,4.80,zf+.05),.27,'block',max=9.6)
            for q in(-1,1): m.push((q*5.6,0,zf/2),(0,q*math.pi/2,0)); m.col(0xf8f0d8,SIGN); m.slab(-1.5,1.5,y0+.22,y1-.2,0,.04); m.col(0x2a2420,SIGN); say(m,'AZTEC',(0,5.08,.05),.56,'slab',max=2.7); m.pop()
            if not lt: m.col(0xffe6ae,NIGHT); [m.ball(.07,(-5.2+k*.8,y0-.12,z),5,3) for k in range(14) for z in(.7,1.7,2.7)]; lamp(m,0,4.,2.,0xffe0a0,12,1.3); lamp(m,0,8.6,4.6,0xffd08a,13,.9)
            m.pop(); m.push((ud+pw+1.3,0,0)); m.col(0x7a2a20); m.slab(-.22,.22,6.2,17.6,.3,2.3,.05); m.col(TQ); [m.slab(-.27,.27,6.1,17.7,z-.07,z+.07) for z in(.3,2.3)]
            for q in(-1,1):
                m.push((q*.225,0,1.3),(0,q*math.pi/2,0)); [ (m.col((OC,0xf6e6c0,RD,0xf6e6c0,OC)[j],SIGN),say(m,ch,(0,16.3-j*2.05,.02),1.5,'slab')) for j,ch in enumerate('AZTEC')]; m.col(TQ,SIGN); [m.slab(a*.86-.035,a*.86+.035,6.4,17.4,0,.04) for a in(-1,1)]; m.pop()
            m.pop(); door_at(m,ud,.6,2.,2.3,0,'open'); [sol(m,ud+q*x-w,ud+q*x+w,0,1.,0,5) for q in(-1,1) for x,w in((5.0,2.4),)]
        m.pop()
    m.surf('flatroof',0xaca290); lid(m,O,H-2.); m.surf('brick',BR); T=rect(22,15,-2,-10); walls(m,T,H-2,H+4.4); m.surf('flatroof',0xb0a898); lid(m,T,H+4.4)
    if not lt: prop(m,'kit_rtu_l',16,6,0,1.,H-2.); prop(m,'kit_rtu_l',-20,8,0,1.,H-2.); prop(m,'prop_newsbox',9.5,23.9); prop(m,'prop_lampold',-16,25.6)
    finish(m,reach=2.2)
# ============================================================ THE CONVENTION CENTER on Market Street: a hall of glass under a white wing of a roof, stone to one side, copper to the other, fins in the colors of Fiesta
@land
def convention():
    m=new('convention'); lt=LITE[0]; ST=stains(0xe8dabc,.07,.3,201,.07); CP=0xa8583a; WH=0xeeebe2; DK=0x2f3a3e; CC=stains(0xc9c2b2,.05,.12,202,.05); FI=(0xc2356e,0xe0762c,0xe8b43c,0x4f9a4e,0x2a8f9a,0x3a5fa8,0x7a3f92)
    A=[(-72.6,-80.4),(3.6,-80.4),(3.6,-46.4),(72.6,-46.4),(72.6,0),(-72.6,0)]; m.surf('concrete',0xb8b0a0); walls(m,A,-5.,.08); m.surf('slab' if 'slab' in LAYERS else 'concrete',0xcfc6b2); hw,he,hc,hb=13.6,15.2,18.6,13.
    # ---- west: blocks of limestone with tall slots of glass and fins of colored glass standing out from them
    x0,x1=30.5,72.6; w=x1-x0; m.push(((x0+x1)/2,0,0)); nb=9; bw=w/nb; X=[-w/2+(k+.5)*bw for k in range(nb)]
    if lt: m.col(ST,layer='windows'); m.quad((-w/2,0,0),(w/2,0,0),(w/2,hw,0),(-w/2,hw,0),uv=((0,0),(nb,0),(nb,3),(0,3)))
    else:
        big(m,'ashlar',ST); wall(m,[(-w/2,0),(w/2,0),(w/2,hw),(-w/2,hw)],[dict(p=arch(x,.8,2.1,10.6,0),d=.7,fill='glass',room=(HALL if k%3==1 else OFFICE,.1),frame=DK,bars=(2,5),rev=0xd8c8a4) for k,x in enumerate(X)])
        for k,x in enumerate(X):
            for q in(-1,1): m.col(FI[(k*2+(q>0))%7],SIGN); m.slab(x+q*1.2-.05,x+q*1.2+.05,.8,11.9,.02,1.05)
    m.surf('ashlar',ST); m.slab(-w/2,w/2,hw-.5,hw,-.3,.35); m.pop()
    # ---- east: copper panels, folded, over a glazed foot
    x0,x1=-72.6,-27.; w=x1-x0; m.push(((x0+x1)/2,0,0)); r=rnd('copper',7)
    if lt: m.surf('seam',CP); m.quad((-w/2,0,0),(w/2,0,0),(w/2,he,0),(-w/2,he,0),uv=((0,0),(20,0),(20,7),(0,7)))
    else:
        glassface(m,(-w/2,0,-.9),(w/2,0,-.9),(w/2,4.6,-.9),(-w/2,4.6,-.9),14,1,HALL,DK,.12,DK,.06,mz=.1); m.surf('concrete',WH); [m.cyl(.28,4.6,(x,0,-.4),n=10) for x in np.linspace(-w/2+1.5,w/2-1.5,7)]; m.quad((-w/2,4.6,-.9),(w/2,4.6,-.9),(w/2,4.6,.5),(-w/2,4.6,.5))
        n=18; bw=w/n
        for k in range(n):
            a=-w/2+k*bw; z0,z1=(.1,.95) if k%2 else (.95,.1); c=CP if r.random()<.72 else r.choice((0x8f4a34,0xc07a4e,0x9a6a4a)); m.surf('seam',c,1.); m.ao=.4; S=1.6; m.quad((a,4.6,z0),(a+bw,4.6,z1),(a+bw,he,z1),(a,he,z0),uv=((0,0),(bw/S,0),(bw/S,6.6),(0,6.6))); m.quad((a,4.6,-.9),(a+bw,4.6,-.9),(a+bw,4.6,z1),(a,4.6,z0)) if False else None
            if k%4==2: m.col(0xffdca0,NIGHT); m.quad((a+bw*.48,5.2,(z0+z1)/2+.02),(a+bw*.52,5.2,(z0+z1)/2+.02),(a+bw*.52,he-.8,(z0+z1)/2+.02),(a+bw*.48,he-.8,(z0+z1)/2+.02))
        m.surf('concrete',WH); m.mesh([(-w/2,4.6,-.9),(w/2,4.6,-.9)]+[(-w/2+k*bw,4.6,(.95 if k%2==0 else .1)) for k in range(n,-1,-1)],[tuple(range(n+3))[::-1]])
        m.col(0x23282c); m.slab(-7.,7.,7.0,12.6,.98,1.25); m.col(0x2f7f9a,SIGN); m.slab(-6.8,6.8,7.2,12.4,1.25,1.28); m.col(0xe8b43c,SIGN); m.quad((-6.8,7.2,1.29),(6.8,7.2,1.29),(6.8,8.1,1.29),(-6.8,8.1,1.29)); m.col(0xfff6e0,SIGN); say(m,'BIENVENIDOS',(0,10.7,1.30),1.15,'block',max=12.4); say(m,'WELCOME',(0,9.2,1.30),.75,'round',max=12)
    m.surf('concrete',WH); m.slab(-w/2,w/2,he,he+.5,-.6,1.15); m.pop()
    # ---- the hall: 57 meters of glass, white trees of steel, the wing
    x0,x1=-27.,30.5; w=x1-x0; cx=(x0+x1)/2; m.push((cx,0,-2.2)); glassface(m,(-w/2,0,0),(w/2,0,0),(w/2,hc-1.4,0),(-w/2,hc-1.4,0),24 if not lt else 8,5,HALL,0xdfe3e2,.13,0xdfe3e2,.05,mz=.16)
    if not lt:
        for x in(-14,-7,0,7,14): m.col(0xdfe3e2); m.slab(x-1.6,x+1.6,0,3.2,0,.5); pane(m,x-1.4,x-.05,.12,2.7,.52,HALL,0); pane(m,x+.05,x+1.4,.12,2.7,.52,HALL,0); m.col(0x8a9296); [m.slab(x+q*.16-.03,x+q*.16+.03,1.,1.6,.52,.6) for q in(-1,1)]; door_at(m,x,.55,2.6,2.6,0,'convention')
    m.pop()
    for s_ in(-1,1): m.push((x0 if s_<0 else x1,0,-1.1),(0,-s_*math.pi/2,0)); m.surf('ashlar',ST); m.quad((-1.1,0,0),(1.1,0,0),(1.1,hc-1.4,0),(-1.1,hc-1.4,0),uv=((0,0),(.9,0),(.9,7),(0,7))); m.pop()
    k=5 if lt else 14; prof=lambda t: hc-1.2+2.6*math.sin(math.pi*(t*.92+.04))+.9*t      # the wing: low at one end, high at the other, thin at its edge
    zf,zb=8.2,-15.; V=[(x0-2.5+(w+5)*t,prof(t)+d+(0 if z<0 else .55),z) for d in(0,.62) for z in(zf,zb) for t in [j/k for j in range(k+1)]]; n=k+1; m.col(WH); m.ao=.5
    F=[(j+1,j,n+j,n+j+1) for j in range(k)]+[(2*n+j,2*n+j+1,3*n+j+1,3*n+j) for j in range(k)]+[(j,j+1,2*n+j+1,2*n+j) for j in range(k)]+[(n+j+1,n+j,3*n+j,3*n+j+1) for j in range(k)]+[(0,2*n,3*n,n),(k,n+k,3*n+k,2*n+k)]; m.mesh(V,[f[::-1] if False else f for f in F],keep=False,angle=30)
    m.ao=1.
    for x in np.linspace(x0+3.5,x1-3.5,6 if not lt else 3):
        t=(x-x0+2.5)/(w+5); top=prof(t); m.col(WH); m.cyl(.30,7.6,(x,0,5.0),n=10 if not lt else 5); sol(m,x-.35,x+.35,4.6,5.4,0,8)
        if not lt: [m.tube([(x,7.4,5.0),(x+a*2.6,prof((x+a*2.6-x0+2.5)/(w+5))+.05+.45*(1 if b>0 else .2),5.0+b*2.6)],.11,6) for a in(-1,1) for b in(-1,1)]; m.col(0xffe6b8,NIGHT); m.lathe([(.34,7.3),(.34,7.5)],10,(x,0,5.0)); lamp(m,x,7.0,6.2,0xffe2b0,12,.9) if int(x*10)%2==0 or True else None
    m.col(0x2b3338); m.slab(cx-13.5,cx+13.5,3.55,5.25,-2.1,-1.5); m.col(0xfff2d0,SIGN); say(m,'CONVENTION CENTER',(cx,4.4,-1.48),1.05,'block',max=25) if not lt else None
    # ---- sides, back, roofs
    Q=ccw(A)
    for i in range(6):
        L_=edge(m,A,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%6]); md=(a+b)/2
        if abs(md[1])<.1: m.pop(); continue
        big(m,'concrete',CC); nb=max(2,round(L_/9.)); bw=L_/nb; back=md[1]<-40 and abs(b[1]-a[1])<1; hs=[dict(p=arch(-L_/2+(k+.5)*bw,1.1 if back else .2,3.6,3.8,0),d=.35,fill=0x8c9498 if back else 0x6a7478,rev=0xaaa294) for k in range(nb) if back or k%3==1]; wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hb),(-L_/2,hb)],hs if not lt else [])
        if not lt: m.surf('concrete',CC); [m.slab(-L_/2+k*bw-.35,-L_/2+k*bw+.35,0,hb,0,.4) for k in range(1,nb)]; m.col(FI[i]); m.slab(-L_/2,L_/2,hb-1.6,hb-1.1,0,.12); [ (m.col(0x2a2c30),m.slab(h['p'][0][0]-.1,h['p'][1][0]+.1,.5,1.1,0,.35)) for h in hs if back]
        m.surf('concrete',WH); m.slab(-L_/2,L_/2,hb,hb+.45,-.4,.15); m.pop()
    m.surf('flatroof',0xc6beae); lid(m,ccw(A),hb-.05); P=[(-72.6,-14.),(-27.,-14.),(-27.,0),(-72.6,0)]; lid(m,ccw(P),he+.1); m.surf('ashlar',ST); P2=[(30.5,-12.),(72.6,-12.),(72.6,0),(30.5,0)]; lid(m,ccw(P2),hw-.05)
    for P_,y0,y1 in((P,hb-.1,he+.45),(P2,hb-.1,hw)): m.surf('concrete',CC); molding(m,P_,0,[(-.02,y0),(-.02,y1)])
    G=[(x0,-16.),(x1,-16.),(x1,-2.3),(x0,-2.3)]; m.surf('concrete',WH); molding(m,G,0,[(-.02,hb-.1),(-.02,hc-1.3)]); lid(m,ccw(G),hc-1.35)
    if not lt:
        for k in range(5): x=-62+k*13.5; m.push((x,hb,-52.)); m.col(0xdfe3e0); m.slab(-4.2,4.2,0,.6,-20,20); m.col(0xb8d4dc,GLASS); m.quad((-4.,.62,20),(0,2.4,20),(0,2.4,-20),(-4.,.62,-20)); m.quad((0,2.4,20),(4.,.62,20),(4.,.62,-20),(0,2.4,-20)); m.col(0xdfe3e0); [m.mesh([(-4.,.6,z),(4.,.6,z),(0,2.4,z)],[(0,1,2)] if z>0 else [(1,0,2)]) for z in(20,-20)]; m.pop()
        for x,z in((-50,-24),(-20,-26),(12,-30),(40,-28),(58,-30)): prop(m,'kit_rtu_l',x,z,0,1.,hb)
        for q in range(7): x=-66+q*6.6; prop(m,'prop_flagpole',x,5.6); prop(m,('prop_flag_us','prop_flag_tx')[q%2],x,5.6,0,1.3,8.5) if q<2 else None
        for q in range(8): prop(m,'tree_palm2',34+q*5.2,5.2,q*1.3,1.); prop(m,'tree_redyucca',36.6+q*5.2,4.9) if q<7 else None
        [prop(m,'prop_planter',x,6.9,0,1.2) for x in(-19.5,23.)]; [prop(m,'prop_bench',x,6.4,0) for x in(-10.,12.)]; [prop(m,'prop_lampold',x,9.4) for x in(-44,-24,28,50,70)]
    sol(m,-72.6,72.6,-46.4,-2.,-3,hc); sol(m,-72.6,3.6,-80.4,-46.4,-3,hb); sol(m,30.5,72.6,-2.,1.1,-3,hw); sol(m,-72.6,-27.,-1.,1.,4.6,he) 
    finish(m,reach=2.4)
def rowwall(m,L_,y0,y1,nb,rows,layer,wc,FR=0x3a3632,REV=0xc8b898,tc=0xe8dcc0,u=0,d=.4,skip=None,trims=True,x0=0.,uvs=1.,bars=None):      # a wall with rows of equal windows: rows [(foot, width, height, 0 square 1 round .3 flat arch, room), ...]
    lt=LITE[0]; bw=L_/nb; X=[x0-L_/2+(k+.5)*bw for k in range(nb)]
    if lt: nf=max(1,len(rows)); m.col(wc,layer='windows'); m.quad((x0-L_/2,y0,0),(x0+L_/2,y0,0),(x0+L_/2,y1,0),(x0-L_/2,y1,0),uv=((u,0),(u+nb,0),(u+nb,nf),(u,nf))); return X,bw,[]
    hs=[dict(p=arch(x,y,min(w,bw-.5),h,(min(w,bw-.5)/2 if a==1 else a),n=6 if a==1 else 3),d=d,fill='glass',room=(kd,y-.9),frame=FR,bars=bars or (2,3 if h>2.6 else 2),rev=REV) for k,x in enumerate(X) for y,w,h,a,kd in rows if not(skip and skip(x,y))]
    big(m,layer,wc,uvs); wall(m,[(x0-L_/2,y0),(x0+L_/2,y0),(x0+L_/2,y1),(x0-L_/2,y1)],hs)
    if trims:
        m.surf('ashlar',tc)
        for h in hs: p=h['p']; m.slab(p[0][0]-.14,p[1][0]+.14,p[0][1]-.2,p[0][1],0,.16); trim(m,p,.18,.09) if trims>1 else m.slab(p[0][0]-.1,p[1][0]+.1,max(c[1] for c in p)-.02,max(c[1] for c in p)+.24,0,.10)
    return X,bw,hs
def shopfront(m,x0,x1,h,col,sign,sc,awn=None,seed=0,glass=SHOP,door=None):      # iron columns, tall panes, a lettered band over them; an awning in stripes
    lt=LITE[0]; w=x1-x0; n=max(2,round(w/2.3)); bw=w/n
    if lt: m.col(0x5a6a70,layer='glass'); m.quad((x0,.0,.02),(x1,.0,.02),(x1,h-.9,.02),(x0,h-.9,.02)); m.col(col); m.slab(x0,x1,h-.9,h,0,.15); return
    m.col(col); [m.slab(a_,b_,0,.55,-.32,-.12) for a_,b_ in(((x0,x1),) if door is None or not x0<door<x1 else ((x0,door-1.55),(door+1.55,x1))) if b_-a_>.1]
    for k in range(n):
        a=x0+k*bw; 
        if door is not None and a-.3<door<a+bw+.3 and abs(door-(a+bw/2))<bw/2+.01: continue
        pane(m,a+.12,a+bw-.12,.58,h-1.55,-.22,glass,0.); pane(m,a+.12,a+bw-.12,h-1.42,h-.98,-.22,glass,0.); m.col(col); m.slab(a+.06,a+bw-.06,h-1.55,h-1.42,-.28,-.12)
    m.col(col); [m.slab(x0+k*bw-.07,x0+k*bw+.07,0,h-.9,-.3,.02) for k in range(n+1) if not(door is not None and abs(x0+k*bw-door)<1.2)]; m.slab(x0,x1,h-.95,h-.05,-.3,.12); m.slab(x0-.05,x1+.05,h-.05,h+.12,-.3,.30)
    if sign: m.col(sc,SIGN); say(m,sign,((x0+x1)/2,h-.5,.135),.46,('slab','block','round','narrow')[seed%4],max=w-.8)
    if awn:
        k=max(4,round(w/.55)); q=w/k
        for j in range(k): m.col(awn[j%2]); a=x0+j*q; m.quad((a,h-1.75,1.55),(a+q,h-1.75,1.55),(a+q,h-.98,.12),(a,h-.98,.12)); m.quad((a+q,h-1.75,1.55),(a,h-1.75,1.55),(a,h-.98,.12),(a+q,h-.98,.12)); m.quad((a,h-2.05,1.56),(a+q,h-2.05,1.56),(a+q,h-1.75,1.56),(a,h-1.75,1.56))
# ============================================================ THE OLD ROW ON ALAMO PLAZA: five limestone fronts of 1882 with iron below, a picture palace, a five and dime at the corner
@land
def plazawest():
    m=new('plazawest'); lt=LITE[0]; LS=stains(0xe6d6b2,.08,.35,211,.08,0,.05); L2=stains(0xd9b98c,.08,.35,212,.08,0,.05); BB=stains(0xd2a672,.07,.4,213,.07); WS=stains(0xf0e8d8,.04,.3,214,.06); SB=stains(0xb8886a,.09,.4,215,.10); FR=0x3a342c
    O=[(-22.66,0),(22.66,0),(22.67,3.42),(55.34,3.73),(58.72,1.71),(54.34,-31.41),(52.84,-31.33),(51.21,-42.41),(8.89,-35.82),(4.22,-31.93),(-19.52,-33.41),(-19.53,-25.05),(-22.03,-24.95)]; Q=ccw(O); m.surf('ashlar',0xb0a488); walls(m,O,-4.,.04); H=15.6
    # ---- the five fronts
    uw=45.32/5; IR=(0x2f5a4c,0x7a2f2a,0x24303a,0x3a4a6a,0x5a3a22); TX=('HATS & BOOTS','CURIOS','',"SALTWATER TAFFY",'SOUVENIRS'); AW=((0xb8442c,0xf0e6d0),None,None,(0x2f7f86,0xf0e6d0),(0xd89a30,0xf0e6d0))
    for k in range(5):
        x=(k-2)*uw; wc=LS if k%2==0 else L2; m.push((x,0,0)); rowwall(m,uw,4.75,H-1.1,3,[(5.7,1.35,3.7,1,OFFICE),(10.6,1.3,3.0,.35,OFFICE)],'ashlar',wc,FR,0xd2c29c,0xf0e6cc,k*7,trims=2)
        if k!=2: shopfront(m,-uw/2+.35,uw/2-.35,4.6,IR[k],TX[k],0xf4e6b8,AW[k],k)
        else:      # the way into the building
            shopfront(m,-uw/2+.35,-1.5,4.6,IR[k],'',0,None,k); shopfront(m,1.5,uw/2-.35,4.6,IR[k],'',0,None,k)
            if not lt: real_door(m,0,-.02,top=3.4,wide=3.0,c=IR[k]); m.col(IR[k]); m.slab(-1.5,1.5,3.4,4.62,-.3,.12); m.slab(-1.9,1.9,3.35,3.55,0,1.8,.03); m.col(0xffe2ac,NIGHT); m.slab(-1.5,1.5,3.31,3.35,.3,1.5); lamp(m,0,3.1,1.2,0xffd890,9,1.); m.col(0xf4e6b8,SIGN); say(m,'VISITOR CENTER',(0,4.08,.135),.38,'slab',max=2.8); door_at(m,0,.1,2.,2.3,0,'open')
        if not lt:
            m.surf('ashlar',0xf0e6cc); [m.slab(a-.32,a+.32,0,H-1.1,0,.24) for a in(-uw/2+.02,uw/2-.02)]; [m.slab(-uw/2,uw/2,y,y+.24,0,.2) for y in(5.25,10.1)]; [m.slab(a-.13,a+.13,9.3,9.95,0,.26) for a in(-uw/3,0,uw/3)]
        cc=(0xe8dcc0,0x4f6a58,0xe8dcc0,0x8a3f30,0xe8dcc0)[k]; m.col(cc); m.slab(-uw/2,uw/2,H-1.15,H-.7,0,.34); m.slab(-uw/2,uw/2,H-.7,H-.15,0,.18); m.slab(-uw/2,uw/2,H-.15,H+.12,-.3,.78); m.slab(-uw/2,uw/2,H+.12,H+.3,-.3,.62)
        if not lt: [m.slab(a-.09,a+.09,H-.72,H-.15,.1,.62) for a in np.linspace(-uw/2+.3,uw/2-.3,11)]
        if k%2==0: wedge(m,0,H+.3,4.4,1.5,.5); m.col(0xf4ecd8); wedge(m,0,H+.52,3.2,1.0,.56); m.col(0x4a3c28); say(m,'1882',(0,H+.82,.57),.42,'slab') if not lt else None
        elif not lt: m.col(cc); [m.lathe([(.14,H+.3),(.2,H+.5),(.1,H+.8),(.18,H+1.1),(.02,H+1.5)],6,(a,0,.2)) for a in(-uw/2+.3,0,uw/2-.3)]
        m.pop()
    # ---- the picture palace and the five and dime
    i=[k for k in range(len(Q)) if abs(Q[k][1]-3.4)<.6 and abs(Q[(k+1)%len(Q)][1]-3.4)<.6][0]; L_=edge(m,O,i); a0=-L_/2; pw=10.4
    m.push((a0+pw/2,0,0)); HP=16.6; G=[(-pw/2,0),(pw/2,0),(pw/2,HP-3.2)]+[(pw/2-1.2*math.sin(math.pi/2*t/3),HP-3.2+1.3*(1-math.cos(math.pi/2*t/3))) for t in(1,2,3)]+[(2.6,HP-1.9),(2.6-1.0*.7,HP-.6),(0,HP),(-1.9,HP-.6),(-2.6,HP-1.9)]+[(-pw/2+1.2*math.sin(math.pi/2*t/3),HP-3.2+1.3*(1-math.cos(math.pi/2*t/3))) for t in(3,2,1)]+[(-pw/2,HP-3.2)]
    big(m,'stucco',WS); wall(m,G,[dict(p=arch(0,.05,6.0,5.4,2.4),d=1.3,fill=None,rev=0xe8d8b8,open=1)]+[dict(p=arch(q*2.7,7.0,1.5,3.6,.75),d=.5,fill='glass',room=(HOME,6.),frame=0x5a3a28,bars=(2,3),rev=0xe0d0b0) for q in(-1,0,1)]+([dict(p=ring(0,13.2,.9,16),d=.4,fill='stained',seed=8,rev=0xe0d0b0)] if not lt else []))
    m.push((0,0,-1.3)); m.col(0x8a2f3a); m.quad((-3.0,0,0),(3.0,0,0),(3.0,5.5,0),(-3.0,5.5,0)); 
    if not lt:
        for q in range(4): x=-2.25+q*1.5; m.col(0xc99a4a); m.slab(x-.7,x+.7,.05,2.75,.01,.08); pane(m,x-.58,x-.05,.35,2.6,.09,HALL,0); pane(m,x+.05,x+.58,.35,2.6,.09,HALL,0)
        m.col(0xffe6ae,NIGHT); [m.ball(.06,(math.sin(t)*2.75,3.05+max(0,math.cos(t))*2.2,1.32),5,3) for t in np.linspace(-1.5,1.5,19)]
    m.pop(); m.surf('stucco',0xe8c890); 
    if not lt: trim(m,arch(0,.05,6.0,5.4,2.4),.45,.2,0,True); [trim(m,arch(q*2.7,7.0,1.5,3.6,.75),.24,.12) for q in(-1,0,1)]; trim(m,ring(0,13.2,.9,16),.3,.16); [column(m,q*4.35,.3,.0,6.2,.24,'solomonic',10) for q in(-1,1)]; m.slab(-pw/2,pw/2,6.2,6.5,0,.5,.03)
    m.col(0x24606c); m.slab(-3.6,3.6,5.6,6.6,.3,2.6,.04) if not lt else None; m.col(0xf8f0d8,SIGN); m.slab(-3.4,3.4,5.75,6.45,2.6,2.64) if not lt else None; m.col(0x2a2420,SIGN); say(m,'FIESTA TONIGHT',(0,6.1,2.65),.40,'block',max=6.4) if not lt else None
    m.push((-pw/2+.7,0,0)); m.col(0x8a2f3a); m.slab(-.18,.18,7.2,15.4,.3,1.8,.04); [ (m.push((q*.19,0,1.05),(0,q*math.pi/2,0)),[(m.col((0xffe08a,0xfff2cc)[j%2],SIGN),say(m,ch,(0,14.4-j*1.28,.02),1.06,'block')) for j,ch in enumerate('PALACE')],m.pop()) for q in(-1,1)] if not lt else None; m.pop(); lamp(m,0,4.6,1.6,0xffd890,11,1.2); lamp(m,0,10,4,0xffd8a8,11,.7); m.pop()
    dw=L_-pw; m.push((a0+pw+dw/2,0,0)); HD=14.2
    def dime(w,nb,u):
        rowwall(m,w,4.75,HD-1.0,nb,[(5.6,3.0,2.5,0,OFFICE),(9.4,3.0,2.5,0,OFFICE)],'brick',BB,0x2f4a40,0xc09a68,0x3f7a62,u,trims=2)
        m.surf('ashlar',0xe9dcc0); m.slab(-w/2,w/2,HD-1.0,HD+.1,0,.24); m.slab(-w/2,w/2,HD+.1,HD+.4,-.35,.5); m.col(0x3f7a62); m.slab(-w/2,w/2,4.5,4.8,0,.2); 
        if not lt: [m.slab(-w/2+k*w/nb-.12,-w/2+k*w/nb+.12,HD-.9,HD,.24,.32) for k in range(nb+1)]
    dime(dw,5,31); shopfront(m,-dw/2+.2,dw/2-.2,4.5,0x2f4a40,'FIVE AND DIME',0xffe08a,(0x9a2f2a,0xf0e6d0),1); m.pop(); m.pop()
    for i in range(len(O)):
        L_=edge(m,O,i); md=(np.array(Q[i])+np.array(Q[(i+1)%len(Q)]))/2
        if abs(md[1])<.05 or abs(md[1]-3.58)<.1: m.pop(); continue
        if md[0]>55.5 and md[1]>-31:      # the corner and Houston Street
            dime(L_,max(1,round(L_/4.6)),40+i)
            if L_>10: shopfront(m,-L_/2+.2,L_/2-.2,4.5,0x2f4a40,'SODA FOUNTAIN',0xffe08a,(0x9a2f2a,0xf0e6d0),2)
            else: shopfront(m,-L_/2+.1,L_/2-.1,4.5,0x2f4a40,'',0,None,2)
        elif L_>7: rowwall(m,L_,0,13.8,max(2,round(L_/4.8)),[(1.4,1.3,2.0,.25,OFFICE),(5.4,1.3,2.0,.25,OFFICE),(9.4,1.3,2.0,.25,OFFICE)],'brick',SB,FR,0x9a7458,0xc8b090,50+i,trims=1); m.surf('ashlar',0xc8b898); m.slab(-L_/2,L_/2,13.8,14.05,-.3,.1)
        else: big(m,'brick',SB); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,13.9,0),(-L_/2,13.9,0),uv=((0,0),(L_/2,0),(L_/2,7),(0,7)))
        m.pop()
    m.surf('flatroof',0xb2a894); lid(m,O,13.5); P=[(-22.6,-9.),(22.6,-9.),(22.6,-.1),(-22.6,-.1)]; m.surf('brick',SB); molding(m,P,0,[(0,13.4),(0,14.6)]); m.surf('flatroof',0xb2a894); lid(m,P,14.4)
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,13.5) for x,z in((-10,-20),(14,-24),(34,-14),(44,-26))]; prop(m,'prop_newsbox',-16,2.6); prop(m,'prop_bench',14.,3.4,0); prop(m,'prop_planter',-5.6,2.6,0,.9); prop(m,'prop_planter',5.6,2.6,0,.9); prop(m,'prop_lampold',30.,9.)
    finish(m,reach=2.2)
# ============================================================ THE OLD OPERA HOUSE at the corner of Crockett Street: red brick and brownstone, a round tower with a copper hat. Wax figures live in it now
@land
def waxworks():
    m=new('waxworks'); lt=LITE[0]; RB=stains(0xb0563e,.09,.35,221,.09,0,.05); BS=stains(0xc89a74,.08,.4,222,.08); FR=0x2c2622; O=[(-12.58,-3.11),(-8.91,0),(8.91,0),(-2.72,-66.31),(-22.96,-62.92)]; Q=ccw(O); m.surf('ashlar',BS); walls(m,O,-4.,.04); H=16.8; ed,ud=outside(O,(-17.62,-33.03))
    for i in range(5):
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%5]); md=(a+b)/2
        if L_<6: big(m,'brick',RB); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,H,0),(-L_/2,H,0),uv=((0,0),(L_/2,0),(L_/2,8),(0,8))); m.pop(); continue
        north=md[1]>-40 and md[0]>0 and L_>40; nb=max(3,round(L_/4.4)); front=L_<20 and md[1]>-1; bw=L_/nb
        if north or md[1]<-60: rowwall(m,L_,0,H-1.,nb,[(1.4,1.3,2.2,.25,OFFICE),(5.6,1.3,2.2,.25,OFFICE),(9.9,1.3,2.2,.25,OFFICE)],'brick',RB,FR,0x8a4a36,0xc89a74,i*9,trims=1)
        else:
            on=i==ed; rowwall(m,L_,4.9,H-1.4,nb,[(5.8,1.7,4.0,1,OFFICE),(11.1,1.4,2.9,1,OFFICE)],'brick',RB,FR,0x8a4a36,0xd8b088,i*9,trims=2)
            if front: shopfront(m,-L_/2+.5,L_/2-.5,4.75,0x3a2a4a,'WAX MUSEUM',0xffd97a,(0x5a2f7a,0xe8c86a),0)
            else:
                shopfront(m,-L_/2+.5,ud-1.5,4.75,0x5a2f26,'',0,(0x7a2f2a,0xf0e6d0),0); shopfront(m,ud+1.5,L_/2-.5,4.75,0x5a2f26,'',0,(0x7a2f2a,0xf0e6d0),0)
                if not lt: real_door(m,ud,-.02,top=3.4,wide=3.0,c=0x5a2f26); m.col(0x5a2f26); m.slab(ud-1.5,ud+1.5,3.4,4.8,-.3,.12); m.slab(ud-2.,ud+2.,3.4,3.62,0,1.9,.03); m.col(0xffe2ac,NIGHT); m.slab(ud-1.6,ud+1.6,3.36,3.4,.3,1.6); lamp(m,ud,3.1,1.3,0xffd890,9,1.); m.col(0xffd97a,SIGN); say(m,'WAX MUSEUM',(ud,4.2,.135),.44,'slab',max=2.8); door_at(m,ud,.1,2.,2.3,0,'open'); m.col(0xf4e6b8,SIGN); [say(m,t,(x,4.25,.135),.46,f,max=9) for t,x,f in(('TAMALES',ud-14,'brush'),('POSTCARDS',ud+13,'slab'))]
            if not lt:
                m.surf('ashlar',BS); [m.slab(-L_/2+k*bw-.26,-L_/2+k*bw+.26,4.9,H-1.4,0,.26) for k in range(0,nb+1)]; [m.slab(-L_/2,L_/2,y,y+.3,0,.3) for y in(5.0,10.3)]; [m.slab(-L_/2+(k+.5)*bw-.12,-L_/2+(k+.5)*bw+.12,H-1.35,H-.4,0,.5) for k in range(nb)]
        m.surf('ashlar',BS); m.slab(-L_/2,L_/2,H-1.4,H-.9,0,.24); m.slab(-L_/2,L_/2,H-.4,H,-.3,.62); m.slab(-L_/2,L_/2,H,H+.9,-.3,.1)
        if front and not lt: wedge(m,0,H+.9,6.,1.9,.5); m.col(0x4a2a20); say(m,'1886',(0,H+1.5,.52),.6,'slab')
        m.pop()
    m.surf('flatroof',0xa89c88); lid(m,O,H-.2)
    m.push((-10.4,0,-1.9)); n=8 if lt else 20; m.surf('brick',RB); m.ao=.4; m.lathe([(2.6,0),(2.6,19.8)],n,caps=False); m.surf('ashlar',BS); [m.lathe([(2.6,y),(2.85,y+.05),(2.85,y+.35),(2.6,y+.42)],n,caps=False) for y in(4.7,10.2,15.8)]; m.lathe([(2.6,19.3),(3.15,19.7),(3.15,20.1),(2.4,20.15)],n,caps=False); m.surf('seam',0x4f8a76); m.lathe([(3.1,20.1),(2.75,21.4),(1.5,23.4),(.55,25.2),(.1,28.2)],n,caps=False); m.col(0xc99a4a); m.ball(.22,(0,28.3,0),8,5)
    if not lt:
        for y,h in((6.,3.4),(11.4,3.2),(16.7,2.2)):
            for t in(-1.9,-1.0,-.1,.8): m.push((math.sin(t-.55)*2.58,0,math.cos(t-.55)*2.58),(0,t-.55,0)); m.surf('ashlar',BS); trim(m,arch(0,y,1.05,h,.52,n=5),.16,.12); pane(m,-.52,.52,y,y+h-.35,.06,OFFICE,y-.9); m.pop()
    m.pop()
    if not lt: prop(m,'prop_lampold',4.,3.4); prop(m,'prop_planter',-4.,2.4,0,.9); prop(m,'kit_rtu_s',-10,-30,0,1.,H-.2); prop(m,'kit_rtu_s',-14,-50,0,1.,H-.2)
    finish(m,reach=2.2)
# ============================================================ THE HOUSE OF ODDITIES: eleven meters wide, every meter painted
@land
def oddities():
    m=new('oddities'); lt=LITE[0]; TQ=stains(0x2f8f8c,.06,.3,231,.08); BR=stains(0xb8886a,.09,.4,232,.10); O=[(5.13,-27.68),(-10.7,-24.08),(-5.52,0),(5.52,0)]; Q=ccw(O); H=17.2; m.surf('ashlar',0xb0a488); walls(m,O,-4.,.04); ed,ud=outside(O,(.03,-.1))
    for i in range(4):
        L_=edge(m,O,i)
        if i!=ed: rowwall(m,L_,0,H-1.6,max(2,round(L_/5.)),[(1.4,1.2,2.0,.25,EMPTY),(5.6,1.2,2.0,.25,OFFICE),(9.8,1.2,2.0,.25,OFFICE)],'brick',BR,0x3a342c,0x8a6a50,0xc8b090,i*5,trims=1); m.pop(); continue
        G=[(-L_/2,4.7),(L_/2,4.7),(L_/2,H-2.2),(L_/2-1.4,H-2.2),(L_/2-1.4,H-1.1),(L_/2-2.8,H-1.1),(L_/2-2.8,H),(-L_/2+2.8,H),(-L_/2+2.8,H-1.1),(-L_/2+1.4,H-1.1),(-L_/2+1.4,H-2.2),(-L_/2,H-2.2)]
        big(m,'stucco',TQ); wall(m,G,[dict(p=ring(0,11.4,2.1,24 if not lt else 8),d=.45,fill=0xf4ecd8,rev=0xe8b43c)]+([dict(p=arch(q*3.9,6.2,1.5,2.6,.75),d=.4,fill='glass',room=(HOME,5.3),frame=0xe8b43c,bars=(2,2),rev=0xe8b43c) for q in(-1,1)]))
        if not lt:      # an eye as tall as a man, looking at the Alamo
            m.col(0xe8b43c); trim(m,ring(0,11.4,2.1,24),.42,.24); m.col(0x2f6f9a); flat(m,ring(.15,11.4,1.1,20),-.42); m.col(0x1a1c22); flat(m,ring(.2,11.4,.52,16),-.40); m.col(0xffffff); flat(m,ring(.45,11.75,.17,10),-.38); m.col(0xc2356e); [within(m,(0,11.4,.05),(0,0,-t),lambda: m.slab(-.13,.13,2.7,3.5,0,.14)) for t in [TAU*k/16 for k in range(16)]]
            m.col(0xe8b43c); [m.slab(a,b,y-.02,y+.2,-.3,.3) for a,b,y in((-L_/2,-L_/2+1.5,H-2.2),(L_/2-1.5,L_/2,H-2.2),(-L_/2+1.3,-L_/2+2.9,H-1.1),(L_/2-2.9,L_/2-1.3,H-1.1),(-L_/2+2.7,L_/2-2.7,H))]; m.col(0xffe6ae,NIGHT); [m.ball(.07,(math.sin(t)*2.32,11.4+math.cos(t)*2.32,.26),5,3) for t in [TAU*k/20 for k in range(20)]]
            shopfront(m,-L_/2+.2,ud-1.45,4.7,0x7a2f6a,'',0,None,0,HOME); shopfront(m,ud+1.45,L_/2-.2,4.7,0x7a2f6a,'',0,None,0,HOME); real_door(m,ud,-.02,top=3.4,wide=2.9,c=0x7a2f6a); m.col(0x7a2f6a); m.slab(-L_/2,L_/2,3.75,4.75,-.3,.5); m.col(0xffd97a,SIGN); say(m,'ODDITIES',(0,4.25,.52),.74,'slab',max=L_-1.2); m.slab(ud-1.46,ud+1.46,3.4,3.8,-.3,.1); lamp(m,ud,3.2,1.2,0xffd890,9,1.1); lamp(m,0,11,3.2,0xffd0a0,10,.8); door_at(m,ud,.1,2.,2.3,0,'open')
        else: m.col(0x5a3a5a); m.quad((-L_/2,0,.02),(L_/2,0,.02),(L_/2,4.7,.02),(-L_/2,4.7,.02))
        m.pop()
    m.surf('flatroof',0xb0a490); lid(m,O,H-2.4); finish(m,reach=2.2)
# ============================================================ THE GRAND OLD HOTEL beside the Alamo: cream plaster, green shutters, galleries of white iron over the plaza
@land
def menger():
    m=new('menger'); lt=LITE[0]; CR=stains(0xf0e2c0,.05,.3,241,.07,0,.05); WH=0xf6f1e4; GR=0x3f6a54; FR=0x4a3a2c; REV=0xe0d0ac; O=[(32.8,0),(30.68,-105.53),(-47.52,-92.39),(-32.8,0)]; Q=ccw(O); H=17.4; m.surf('ashlar',0xc8b894); walls(m,O,-4.,.04); ed,ud=outside(O,(.01,-.15))
    def gallery(x0,x1,y,dep=2.4,roof=False):      # an iron gallery: thin posts, lace, a rail
        w=x1-x0; n=max(2,round(w/3.05)); m.col(WH); m.slab(x0,x1,y-.2,y,0,dep); 
        if lt: return
        for k in range(n+1): x=x0+k*w/n; m.cyl(.055,3.55,(x,y,dep-.08),n=6); [m.tube([(x,y+2.9,dep-.08),(x+q*.42,y+3.35,dep-.08)],.025,4) for q in(-1,1) if x0-.01<=x+q*.42<=x1+.01]
        m.slab(x0,x1,y+3.45,y+3.62,dep-.14,dep-.02); m.slab(x0,x1,y+.98,y+1.05,dep-.12,dep-.04); m.slab(x0,x1,y+.12,y+.17,dep-.10,dep-.06); s_=.42; q=int(w/s_)
        for j in range(q): a=x0+(j+.5)*w/q; m.quad((a-.02,y+.15,dep-.08),(a+.02,y+.15,dep-.08),(a+.02,y+1.,dep-.08),(a-.02,y+1.,dep-.08)); 
        for j in range(int(w/.76)): a=x0+(j+.5)*w/int(w/.76); m.mesh([(a-.34,y+3.45,dep-.07),(a+.34,y+3.45,dep-.07),(a,y+3.06,dep-.07)],[(1,0,2)]); m.mesh([(a-.34,y+3.45,dep-.09),(a+.34,y+3.45,dep-.09),(a,y+3.06,dep-.09)],[(0,1,2)])
    for i in range(4):
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%4]); md=(a+b)/2; front=i==ed; plaza=front or md[0]<-20; nb=round(L_/(3.55 if plaza else 4.7)); nb+=(nb+1)%2 if front else 0; bw=L_/nb
        rows=[(5.6,1.15,2.7,0,HOME),(9.5,1.15,2.6,0,HOME),(13.3,1.1,1.9,.3,HOME)]; rowwall(m,L_,4.8,H-1.,nb,rows,'stucco',CR,FR,REV,0xf6f1e4,i*11,trims=1 if plaza else 0,bars=None if plaza else (1,2))
        X=[-L_/2+(k+.5)*bw for k in range(nb)]
        if plaza: 
            hs=[dict(p=arch(x,.55,2.1,3.4,1.05),d=.45,fill='glass',room=(HALL if front else SHOP,.1),frame=FR,bars=(2,3),rev=REV) for x in X if not(front and abs(x-ud)<bw*.6)]+([dict(p=arch(ud,0,2.7,3.5,0),d=.16,fill=None,rev=REV,open=1)] if front else [])
            big(m,'ashlar',stains(0xe6d6b2,.06,.35,242,.08)); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,4.8),(-L_/2,4.8)],hs if not lt else [])
            if not lt: m.surf('ashlar',WH); [trim(m,h['p'],.2,.1) for h in hs if h['fill']]
        else: rowwall(m,L_,0,4.8,nb,[(1.4,1.1,2.1,0,OFFICE)],'stucco',CR,FR,REV,0xf6f1e4,i*11+5,trims=0,bars=(1,2))
        if not lt and plaza:      # shutters
            m.col(GR)
            for x in X:
                for y,w_,h,_,_k in rows:
                    for q in(-1,1): m.slab(x+q*(w_/2+.32)-.26,x+q*(w_/2+.32)+.26,y,y+h-.1,.01,.07)
        m.surf('ashlar',WH); m.slab(-L_/2,L_/2,4.6,4.95,0,.3); m.col(WH); m.slab(-L_/2,L_/2,H-1.,H-.5,0,.22); m.slab(-L_/2,L_/2,H-.2,H+.1,-.3,.8); m.slab(-L_/2,L_/2,H-.5,H-.2,0,.4)
        if not lt and plaza: [m.slab(x-.08,x+.08,H-.62,H-.2,.1,.66) for x in np.linspace(-L_/2+.3,L_/2-.3,int(L_/.95))]
        if front:
            gallery(-13.6,13.6,5.0); gallery(-13.6,13.6,8.9); m.col(0x6a8a7a); m.quad((-13.9,12.6,2.75),(13.9,12.6,2.75),(13.9,13.25,0),(-13.9,13.25,0)); m.col(WH); m.slab(-13.7,13.7,12.45,12.62,2.2,2.55)
            if not lt:
                m.col(WH); [m.cyl(.13,4.8,(x,0,2.3),n=10) for x in np.linspace(-13.4,13.4,10)]; [sol(m,x-.15,x+.15,2.15,2.45,0,5) for x in np.linspace(-13.4,13.4,10)]; real_door(m,ud,0.,top=3.5,c=0x5a3a22); lamp(m,ud,3.6,1.3,0xffd890,11,1.2); lamp(m,-9,3.8,1.3,0xffd890,9,.8); lamp(m,9,3.8,1.3,0xffd890,9,.8); door_at(m,ud,.1,2.,2.3,0,'open'); m.col(0xffe2ac,NIGHT); [m.ball(.13,(x,4.0,1.3),6,4) for x in(-9,-4.5,0,4.5,9)]
                m.col(WH); wedge(m,0,H+.1,11.,2.6,.6); m.col(0x4a3a28); say(m,'GRAND HOTEL',(0,H+.72,.62),.72,'slab',max=7.6); say(m,'1859',(0,H+1.55,.62),.42,'slab')
        elif plaza: gallery(-8.,8.,5.0); gallery(-8.,8.,8.9); m.col(0x6a8a7a); m.quad((-8.3,12.6,2.75),(8.3,12.6,2.75),(8.3,13.25,0),(-8.3,13.25,0)); [m.cyl(.13,4.8,(x,0,2.3),n=8) for x in np.linspace(-7.8,7.8,5)] if not lt else None
        m.pop()
    m.surf('flatroof',0xc0b49c); lid(m,O,H-.3); C=[(-22,-26),(12,-24),(10,-72),(-28,-68)]
    if not lt:
        for z in(-30,-52,-74): prop(m,'kit_rtu_s',18,z,0,1.,H-.3); prop(m,'kit_rtu_s',-26,z,0,1.,H-.3)
        for q in(-1,1): prop(m,'tree_palm2',q*18.5,4.6,q,1.); prop(m,'tree_palm1',q*27,4.6,q,1.); prop(m,'prop_planter',q*3.4,3.4,0,.9); prop(m,'prop_bench',q*9.,3.6,0); prop(m,'prop_lampold',q*14.8,4.8); prop(m,'prop_flagpole',q*22.5,4.8) ; prop(m,'prop_flag_tx' if q>0 else 'prop_flag_us',q*22.5,4.8,0,1.3,8.5)
    finish(m,reach=2.2)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
