# Two-One-Oh and Last Flight Out: what San Antonio's walls, roofs and floors are covered with. Squares seen straight on (z towards you, y up),
# modelled in Blender so that they repeat without a seam and photographed: colour, lean, height. Same bench as Wayfarer's (g_bake.py, g_wall.py).
#   python3 g_bake.py NAME[,NAME] 512 surf
from g_bake import *
from g_wall import an, grain, boards, back, dents
from g_tiles import rects, facets
SIZE={}     # metres that one square covers
def S_(n,s): SIZE[n]=s; return s
def cr(i,j,seed,k=0):       # a number of its own for every cell
    h=np.sin(np.asarray(i,float)*127.1+np.asarray(j,float)*311.7+seed*74.7+k*19.19)*43758.5453; return h-np.floor(h)
def pick(C,r):      # a colour for each cell from a list
    C=np.array([H(c) for c in C]); return C[np.minimum((r*len(C)).astype(int),len(C)-1)]
def bond(u,v,nx,ny,off=.5):     # courses of nx by ny: which brick, and where in it (0..1)
    y=v*ny; j=np.floor(y).astype(int); x=u*nx+(j%2)*off; i=np.floor(x).astype(int); return i%nx,j%ny,x-i,y-j
def seg(u,v,R,S):       # ragged courses from rows(): which block, and how far its edges are, in metres
    X=(u-.5)*S; Y=(v-.5)*S; ID=np.zeros(u.shape,int); D=np.full(u.shape,-1.); A=np.zeros(u.shape); B=np.zeros(u.shape)
    for k,(x,y,w,h) in enumerate(R):
        for ox in(-S,0,S):
            for oy in(-S,0,S):
                a=X-(x+ox); b=Y-(y+oy); m=(a>=0)&(a<w)&(b>=0)&(b<h)
                if m.any(): d=np.minimum(np.minimum(a,w-a),np.minimum(b,h-b)); ID=np.where(m,k,ID); D=np.where(m,d,D); A=np.where(m,a/w,A); B=np.where(m,b/h,B)
    return ID,D,A,B
def wob(u,v,n,seed,k): return k*(fbm(u,v,n,seed,3)-.5)
def field(name,res,S,Z,C,lo,hi,n=1000,ao=(.30,.10),edge=.14,spp=(36,12,8)):
    T=Tile(S_(name,S)); T.ground(Z,C,n); T.build(); shoot(T,name,lo,hi,res,spp,ao,edge)
memo={}
def once(k,f):
    def g(u,v):
        q=(k,u.shape)
        if q not in memo: memo[q]=f(u,v)
        return memo[q]
    return g
# ---------- brick and stone ----------
def brickwork(name,S,nx,ny,tones,mortar,joint,seed,rough=1.,mix=1.,off=.5):
    def f(u,v):
        U=u+wob(u,v,9,seed,.006); V=v+wob(u,v,7,seed+3,.004); i,j,a,b=bond(U,V,nx,ny,off); w,h=S/nx,S/ny
        d=np.minimum(np.minimum(a,1-a)*w,np.minimum(b,1-b)*h)-joint/2+.0022*(fbm(u,v,60,seed+5,2)-.5)*2; r=cr(i,j,seed); r2=cr(i,j,seed,1); r3=cr(i,j,seed,2)
        chip=ss(.66,.80,fbm(u,v,26,seed+8,3))*ss(.012,.0,d)*(r3>.45); k=ss(0,.007,d)*(1-chip); return i,j,a,b,d,r,r2,r3,k
    f=once(name,f)
    def Z(u,v): i,j,a,b,d,r,r2,r3,k=f(u,v); return k*(.011+.004*(r-.5)+.006*(r2-.5)*(a-.5)+.005*(r3-.5)*(b-.5)+rough*.0030*(fbm(u,v,48,seed+1,3)-.5)*2)+.0016*fbm(u,v,80,seed+2,2)
    def C(u,v,z):
        i,j,a,b,d,r,r2,r3,k=f(u,v); c=pick(tones,r2)*(1+mix*.22*(r-.5))[...,None]*(.86+.28*fbm(u,v,40,seed+4,3))[...,None]*(1-.20*ss(.60,.75,fbm(u,v,18,seed+6,3))*(r3>.5))[...,None]
        c=c*(1-.10*(1-b))[...,None]; m=H(mortar)*(.86+.26*fbm(u,v,60,seed+7,2))[...,None]; return lerp(m,c,k[...,None])
    return lambda res:field(name,res,S,Z,C,-.002,.020,1100,(.34,.05),.16)
brick=brickwork('brick',1.92,8,24,(0xa85a42,0x9c5040,0xb0654a,0x8f463a,0xb8704e,0xa45644,0x984c3c),0xcfc2ae,.011,11)
brickmix=brickwork('brickmix',2.4,8,25,(0xc49a78,0xb88868,0xd4b090,0xa87860,0xdcc0a0,0x9c8478,0xc8a488,0xb47c60),0xe4dac8,.013,23,1.2,1.3)
block=brickwork('block',1.6,4,8,(0xd8d6d0,0xd0cec8,0xdedcd6),0xc4c2ba,.012,31,.7,.35)
def limestone(res):     # chopped Hill Country stone in ragged courses, split faces, buff and cream with a rust stain here and there
    S=2.4; from g_deep import rows
    R=rows(S,61,(.10,.30),(.16,.62)); tones=(0xe6dcc4,0xdccfae,0xefe8d6,0xd6c49e,0xe2d6ba,0xcdbd9c,0xeae0c8,0xd8ccb4)
    def f(u,v):
        ID,D,A,B=seg((u+wob(u,v,8,5,.010))%1,(v+wob(u,v,8,6,.010))%1,R,S); d=D-.009+.006*(fbm(u,v,40,7,3)-.5)*2; r=cr(ID,3,7); return ID,d,A,B,r,ss(0,.016,d),facets(u,v,13,13,9,1.0,.9)+facets(u,v,34,34,19,1.2,1.0)
    f=once('limestone',f)
    def Z(u,v): ID,d,A,B,r,k,F=f(u,v); return k*(.030+.016*(r-.5)+.022*np.clip(F[0],-.6,1)*.6+.012*F[3]*.5+.006*(fbm(u,v,46,3,3)-.5)*2-.010*(1-ss(0,.05,d)))+.002*fbm(u,v,60,2,2)
    def C(u,v,z): ID,d,A,B,r,k,F=f(u,v); c=pick(tones,cr(ID,5,9))*(.86+.24*fbm(u,v,20,14,3))[...,None]*(.92+.14*F[2])[...,None]; c=lerp(c,c*np.array([1.02,.84,.60]),(.55*ss(.56,.74,fbm(u,v,7,41,3))*(cr(ID,8,3)>.55))[...,None]); return lerp(H(0xd8cfbc)*(.84+.24*fbm(u,v,50,8,2))[...,None],c,k[...,None])
    field('limestone',res,S,Z,C,-.002,.075,1100,(.30,.10),.18)
def ashlar(res):        # cut blocks with thin joints and a dressed face: courthouses, old downtown, King William
    S=2.4; nx,ny=4,8
    def f(u,v): i,j,a,b=bond(u+wob(u,v,6,3,.002),v+wob(u,v,6,4,.002),nx,ny); w,h=S/nx,S/ny; d=np.minimum(np.minimum(a,1-a)*w,np.minimum(b,1-b)*h)-.004; return i,j,a,b,d,cr(i,j,4),cr(i,j,4,1),ss(0,.010,d)
    f=once('ashlar',f)
    def Z(u,v): i,j,a,b,d,r,r2,k=f(u,v); t=an(u*2+v*.6,v,60,9,31)*.6+an(u-v*.7,v,50,11,32)*.4; return k*(.014+.004*(r-.5)+.0045*(t-.5)*ss(.012,.03,d)+.004*(fbm(u,v,30,7,3)-.5)*2-.0025*(1-ss(.010,.026,d)))
    def C(u,v,z): i,j,a,b,d,r,r2,k=f(u,v); c=pick((0xe4d8bc,0xdccfb0,0xeadfc8,0xd6c8a8,0xe0d2b2),r2)*(.88+.22*fbm(u,v,16,9,4))[...,None]*(1-.16*ss(.62,.76,fbm(u,v,30,17,3)))[...,None]; return lerp(H(0xb8ac94)*np.ones(u.shape+(3,)),c,k[...,None])
    field('ashlar',res,S,Z,C,0,.020,1000,(.34,.05),.16)
def rubble(res):        # mission walls: stones of every size in a great deal of lime, old plaster holding on in places
    S=3; O=cells(S,96,17,3,1.35); from matplotlib.path import Path
    def f(u,v):
        U=(u+wob(u,v,7,5,.016)-.5)*S; V=(v+wob(u,v,7,6,.016)-.5)*S; ID=np.zeros(u.shape); D=np.full(u.shape,-1.); r=random.Random(5)
        for k,o in enumerate(O):
            c=o.mean(0); g=.018+.030*r.random()**2; e=[(o[i],o[(i+1)%len(o)]) for i in range(len(o))]
            for ox in(-S,0,S):
                for oy in(-S,0,S):
                    X=U-ox; Y=V-oy
                    if (np.hypot(X-c[0],Y-c[1])<.6).sum()==0: continue
                    d=np.full(u.shape,9.)
                    for p,q in e: n=np.array([-(q-p)[1],(q-p)[0]]); n=n/(np.linalg.norm(n)+1e-9); s=(X-p[0])*n[0]+(Y-p[1])*n[1]; s=s if ((c-p)@n)>0 else -s; d=np.minimum(d,s)
                    d=d-g; m=d>D; ID=np.where(m&(d>-.02),k,ID); D=np.maximum(D,d)
        pl=ss(.60,.655,fbm(u,v,4,33,4)); return ID,D+.010*(fbm(u,v,30,8,3)-.5)*2,cr(ID,2,5),pl
    f=once('rubble',f)
    def Z(u,v): ID,d,r,pl=f(u,v); k=ss(-.004,.030,d); s=k*(.030+.020*(r-.5)+.018*(fbm(u,v,14,4,4)-.5)*2)+.006*fbm(u,v,40,3,3); return lerp(s,.040+.006*fbm(u,v,20,9,3),pl)
    def C(u,v,z):
        ID,d,r,pl=f(u,v); k=ss(-.002,.012,d)[...,None]; c=pick((0xcdb98e,0xd9c8a2,0xb8a47c,0xe0d3b4,0xc2ae88,0xa99672,0xd2bf98),cr(ID,7,3))*(.80+.36*fbm(u,v,18,12,4))[...,None]; m=H(0xd6cab0)*(.82+.28*fbm(u,v,34,14,3))[...,None]; w=lerp(m,c,k)*(1-.22*ss(.58,.74,fbm(u,v,6,51,4)))[...,None]; return lerp(w,H(0xe9dfc8)*(.88+.18*fbm(u,v,14,16,3))[...,None],pl[...,None])
    field('rubble',res,S,Z,C,0,.075,900,(.28,.14),.16)
def stucco(res):        # sand finish with the sweep of the float still in it, a hair crack
    def crk(u,v): f1,f2,_=worley(u+wob(u,v,8,3,.05),v+wob(u,v,8,13,.05),5,9); return (1-ss(0,.012,f2-f1))*ss(.56,.66,fbm(u,v,4,14,2))
    crk=once('stc',crk)
    Z=lambda u,v:.0040*fbm(u,v,5,1,3)+.0022*np.sin(TAU*(2*u+3*v+2.6*fbm(u,v,3,2,2)))*.5+.0040*(fbm(u,v,70,5,2)**1.4)+.0014*fbm(u,v,150,6,1)-.003*crk(u,v)
    C=lambda u,v,z:H(0xe6dac4)*(.90+.14*fbm(u,v,6,8,3)+.10*(fbm(u,v,70,5,2)-.5))[...,None]*(1-.26*crk(u,v))[...,None]
    field('stucco',res,2,Z,C,0,.014,1000,(.62,.03),.06)
def adobe(res):         # smooth old lime plaster, patched
    from g_wall import plaster
    globals()['_n']='adobe'; plaster(res); import shutil; shutil.copy(OUT+'w_plaster.npz',OUT+'adobe.npz'); S_('adobe',2.5)
def concrete(res):      # poured or tilted up: faint boards, tie holes, streaks from the rain
    S=3
    def hol(u,v):
        q=np.zeros(u.shape)
        for a in(.25,.75):
            for b in(.25,.75): q=np.maximum(q,1-ss(.007,.011,np.hypot(u-a,v-b)))
        return q
    jt=lambda u,v:1-ss(.0015,.0040,np.minimum(np.minimum(u,1-u),np.minimum(v,1-v)))
    st=lambda u,v:ss(.50,.80,an(u,v,22,2,5)*.7+an(u,v,60,3,6)*.3)*ss(.35,.65,fbm(u,v,4,8,2))
    Z=lambda u,v:.0030*fbm(u,v,5,1,4)+.0010*fbm(u,v,90,3,2)-.006*hol(u,v)-.006*jt(u,v)-.0020*ss(.74,.86,fbm(u,v,60,9,2))
    C=lambda u,v,z:H(0xc4c0b6)*(.86+.22*fbm(u,v,5,2,4)+.08*(fbm(u,v,60,4,2)-.5))[...,None]*(1-.16*st(u,v))[...,None]*(1-.40*hol(u,v))[...,None]*(1-.35*jt(u,v))[...,None]*(1-.18*ss(.74,.86,fbm(u,v,60,9,2)))[...,None]
    field('concrete',res,S,Z,C,-.006,.006,1000,(.5,.03),.08)
# ---------- wood, metal ----------
def siding(res):        # lap boards, painted, with a butt joint now and then and paint coming away along a lower edge
    S=1.6; n=12
    def f(u,v):
        y=v*n; j=np.floor(y).astype(int); b=y-j; x=u+cr(j%n,1,7); d=np.abs((x+.5)%1-.5)*S; d2=np.abs((x+.5+.37+.2*cr(j%n,2,7))%1-.5)*S; jo=1-ss(.0012,.0030,np.minimum(d,np.where(cr(j%n,3,7)>.55,d2,9))); return j%n,b,jo,grain((u*.7+cr(j%n,4,7))%1,v,9)
    f=once('siding',f)
    def Z(u,v): j,b,jo,g=f(u,v); return .017*(1-b)-.004*ss(.05,.0,b)+.0010*(an(u,v,9,150,3)-.5)-.005*jo+.0012*(cr(j,5,7)-.5)
    def C(u,v,z): j,b,jo,g=f(u,v); p=ss(.70,.80,fbm(u*1.0,v,16,19,3))*ss(.30,.05,b); c=H(0xe8e6de)*(.93+.10*cr(j,6,7)+.10*(an(u,v,7,120,5)-.5)-.07*ss(.80,1,b))[...,None]*(1-.45*jo)[...,None]; return lerp(c,H(0xa89880)*(.8+.4*an(u,v,8,140,6))[...,None],.75*p[...,None])
    field('siding',res,S,Z,C,-.004,.019,1000,(.32,.05),.10)
def batten(res):        # board and batten, painted
    S=1.6; n=4
    def f(u,v): x=u*n; i=np.floor(x).astype(int); a=(x-i-.5)*S/n; return i%n,np.abs(a),ss(.030,.024,np.abs(a))
    def Z(u,v): i,a,k=f(u,v); return .020*k+.0014*(an(u,v,120,4,3)-.5)-.004*ss(.192,.20,a)
    def C(u,v,z): i,a,k=f(u,v); return H(0xe6e4dc)*(.92+.08*cr(i,1,3)+.12*(an(u,v,100,4,5)-.5)+.05*k)[...,None]
    field('batten',res,S,Z,C,-.004,.022,900,(.34,.07),.14)
def ribs(name,S,n,minor,tones,rust,seed,scr=True):
    def f(u,v):
        x=u*n; i=np.floor(x).astype(int); a=np.abs(x-i-.5)*S/n; k=ss(.042,.022,a); m=np.zeros(u.shape)
        for q in minor: m=np.maximum(m,ss(.016,.008,np.abs(a-q)))
        s=np.zeros(u.shape)
        if scr:
            for y in(.12,.62): s=np.maximum(s,1-ss(.005,.009,np.hypot((x-i-.5)*S/n-.062,(v-y)*S)))
        r=np.clip(ss(.46,.66,fbm(u,v,5,seed,4)*.7+an(u,v,34,2,seed+3)*.3)*rust,0,1); return i%n,a,k,m,s,r
    f=once(name,f)
    def Z(u,v): i,a,k,m,s,r=f(u,v); return .022*k+.005*m+.006*s+.0016*(fbm(u,v,4,seed+1,2)-.5)+.0012*r*fbm(u,v,70,seed+2,2)
    def C(u,v,z):
        i,a,k,m,s,r=f(u,v); c=H(tones[0])*(.94+.08*(fbm(u,v,7,seed+4,3)-.5)*2+.05*k)[...,None]*(1-.10*an(u,v,40,2,seed+5))[...,None]; q=lerp(H(0x8a4a28),H(0xb8703c),fbm(u,v,24,seed+6,3)[...,None])*(.80+.4*fbm(u,v,60,seed+7,2))[...,None]; return lerp(c,q,r[...,None])*(1-.20*s)[...,None]
    return lambda res:field(name,res,S,Z,C,-.001,.026,900,(.36,.07),.14)
corrugate=ribs('corrugate',1.8,6,(.10,.14),(0xc8ccce,),.10,3)
rust=ribs('rust',1.8,6,(.10,.14),(0xb4aca0,),1.6,13)
def seam(res):          # a standing-seam roof
    S=1.6; n=4
    def f(u,v): x=u*n; i=np.floor(x).astype(int); a=np.abs(x-i-.5)*S/n; return i%n,a,ss(.011,.006,a),ss(.020,.011,a)
    def Z(u,v): i,a,k,q=f(u,v); return .034*k+.004*q+.0030*(fbm(u,v,3,4,2)-.5)
    def C(u,v,z): i,a,k,q=f(u,v); return H(0xc4c8ca)*(.94+.05*(cr(i,1,2)-.5)+.10*(fbm(u,v,5,6,3)-.5)+.06*k-.05*an(u,v,60,2,9))[...,None]
    field('seam',res,S,Z,C,-.001,.036,900,(.30,.09),.16)
def corten(res): pass
# ---------- roofs ----------
def shingle(res):       # laminated asphalt shingles: thick and thin tabs in every course, all of it grit
    S=2; ny=14
    def f(u,v):
        y=v*ny; j=np.floor(y).astype(int)%ny; b=y-np.floor(y); L=[];H_=[];T_=[]
        for q in range(ny):
            r=random.Random(900+q); x=[]; t=0
            while t<S: w=r.uniform(.09,.26); x.append((t,r.random()<.5,r.random())); t+=w
            L.append(x)
        X=u*S; thick=np.zeros(u.shape); tone=np.zeros(u.shape); ed=np.full(u.shape,9.)
        for q in range(ny):
            m=j==q
            if not m.any(): continue
            xs=np.array([a[0] for a in L[q]]+[S]); k=np.clip(np.searchsorted(xs,X[m],side='right')-1,0,len(L[q])-1); thick[m]=np.array([a[1] for a in L[q]],float)[k]; tone[m]=np.array([a[2] for a in L[q]])[k]; ed[m]=np.minimum(X[m]-xs[k],xs[k+1]-X[m])
        return j,b,thick,tone,ed
    f=once('shingle',f)
    def Z(u,v): j,b,th,to,ed=f(u,v); return .010*(1-b)+.007*th*ss(0,.004,ed)*ss(1.0,.93,b)+.0022*fbm(u,v,150,3,1)+.002*(fbm(u,v,5,7,2)-.5)
    def C(u,v,z): j,b,th,to,ed=f(u,v); g=fbm(u,v,170,5,1); c=pick((0x8a7f76,0x7c736c,0x968a7e,0x6f6862,0xa09484,0x82766a),to)*(.78+.44*g)[...,None]*(1-.30*ss(.86,1.0,b)-.10*(1-th))[...,None]*(.92+.16*fbm(u,v,4,9,3))[...,None]; return c
    field('shingle',res,S,Z,C,0,.024,1100,(.34,.05),.08)
def tileroof(res):      # clay barrel tiles: covers and pans, each course lying over the one below
    S=1.8; nx,ny=6,5
    def f(u,v): x=u*nx; i=np.floor(x).astype(int); a=x-i; y=v*ny; j=np.floor(y).astype(int); b=y-j; return i%nx,j%ny,a,b
    def Z(u,v): i,j,a,b=f(u,v); q=np.abs(a-.5)*2; cov=np.sqrt(np.clip(1-(q/.62)**2,0,1))*.075; pan=.020*np.clip((q-.62)/.38,0,1)**2*.0; t=np.where(q<.62,cov+.012,-.012*np.cos((1-q)/.38*math.pi/2)); return t+.030*(1-b)+.006*(cr(i,j,3)-.5)+.004*(fbm(u,v,20,5,3)-.5)-.010*ss(.04,.0,b)
    def C(u,v,z): i,j,a,b=f(u,v); q=np.abs(a-.5)*2; c=pick((0xc8704a,0xb8603c,0xd8845c,0xa85436,0xcc7c50,0xe09468,0xb46a4c),cr(i+(q>.62)*17,j,5))*(.80+.36*fbm(u,v,16,6,4))[...,None]*(1-.18*ss(.55,.72,fbm(u,v,9,14,3)))[...,None]*(1-.30*ss(.90,1,b))[...,None]; return c
    field('tileroof',res,S,Z,C,-.02,.125,1000,(.22,.16),.14)
def flatroof(res):      # tar and gravel, seams of the felt showing, a patch
    S=4
    def seam_(u,v): return 1-ss(.004,.010,np.abs((v*4+.5+.06*(fbm(u,v,6,3,2)-.5))%1-.5)/4*1.0)
    T=Tile(S_('flatroof',S)); T.ground(lambda u,v:.010*fbm(u,v,5,1,3)+.008*seam_(u,v),lambda u,v,z:lerp(H(0xbab4a8),H(0xa39c90),fbm(u,v,6,2,4)[...,None])*(.72+.56*fbm(u,v,190,4,1))[...,None]*(1-.28*seam_(u,v))[...,None]*(1-.22*ss(.60,.66,fbm(u,v,3,24,2)))[...,None],1100); r=random.Random(4)
    for i in range(2600): x,y=(r.random()-.5)*S,(r.random()-.5)*S; pebble(T,x,y,.010,.010+.012*r.random()**2,H((0xd8d0c0,0xb8b0a4,0x9c948a,0xe6e0d4)[i%4])*r.uniform(.85,1.1),i,.6,1,.3)
    T.build(); shoot(T,'flatroof',0,.04,res,(36,12,8),(.45,.05),.06)
def deck(res):          # boards laid flat with gaps: porches, docks, decks
    S=1.6; T=Tile(S_('deck',S)); r=random.Random(12); back(T,0x1c140e,32,-.04); L=[]; n=12; h=S/n
    for j in range(n):
        cut=r.uniform(-S/2,S/2); c=H((0xb09478,0xa48a70,0xbca084,0x9a8068)[r.randrange(4)])*r.uniform(.88,1.08)
        L.append((cut-S+.002,cut-.002,-S/2+j*h+.004,-S/2+j*h+h-.004,r.uniform(-.003,.003),c,'x'))
    boards(T,S,L,seed=15,bev=.006,knots=.4,relief=.7,nail=0x7a746c); T.build(); shoot(T,'deck',-.04,.012,res,(36,12,8),(.28,.05),.10)
def fence(res):         # cedar pickets gone grey
    S=1.8; T=Tile(S_('fence',S)); r=random.Random(13); back(T,0x18120c,32,-.05); L=[]; n=13; w=S/n
    for i in range(n): L.append((-S/2+i*w+.003,-S/2+(i+1)*w-.003,-S/2-.6,S/2+.6,r.uniform(-.006,.006),H((0xa89076,0x9a8468,0xb49a7c,0x8c7a66,0xaa8c6a)[r.randrange(5)])*r.uniform(.84,1.10),'y'))
    boards(T,S,L,seed=16,bev=.007,knots=.8,relief=1.2,nail=None); T.build(); shoot(T,'fence',-.05,.014,res,(36,12,8),(.28,.05),.12)
def planks(res):
    from g_wall import planks as p; p(res); import shutil; shutil.copy(OUT+'w_planks.npz',OUT+'planks.npz'); S_('planks',2)
# ---------- floors and ceilings ----------
def woodfloor(res):
    S=2; T=Tile(S_('woodfloor',S)); r=random.Random(45); back(T,0x20140c); L=[]; n=18; h=S/n; tones=(0xc08e58,0xb4824c,0xcc9c66,0xa87644,0xbc8a54)
    for j in range(n):
        x=-S/2+r.uniform(0,1.2); w=[r.uniform(.5,1.2) for _ in range(3)]; q=S/sum(w)
        for a in w: a*=q; L.append((x+.0008,x+a-.0008,-S/2+j*h+.0008,-S/2+j*h+h-.0008,r.uniform(-.0008,.0010),H(tones[r.randrange(5)])*r.uniform(.90,1.08),'x')); x+=a
    boards(T,S,L,seed=7,knots=.12,relief=.25,bev=.003,nail=None); T.build(); shoot(T,'woodfloor',-.012,.006,res,(36,12,8),(.5,.02),.05)
def tiles(name,S,n,joint,tones,grout,seed,dome=.002,mott=.2,spk=0,rnd=.004,bond_=0):
    def f(u,v): i,j,a,b=bond(u,v,n,n,bond_); w=S/n; return i,j,a,b,np.minimum(np.minimum(a,1-a),np.minimum(b,1-b))*w-joint/2+.0008*(fbm(u,v,50,seed,2)-.5)
    f=once(name,f)
    def Z(u,v): i,j,a,b,d=f(u,v); return ss(0,rnd,d)*(.005+.0014*(cr(i,j,seed)-.5)+dome*(1-4*((a-.5)**2+(b-.5)**2))*.5+.0010*(cr(i,j,seed,1)-.5)*(a-.5)*2)+.0006*fbm(u,v,60,seed+1,2)
    def C(u,v,z):
        i,j,a,b,d=f(u,v); c=pick(tones,cr(i,j,seed,2))*(1-mott/2+mott*fbm(u,v,22,seed+2,4))[...,None]
        if spk: c=c*(1-spk*ss(.62,.72,fbm(u,v,120,seed+3,1)))[...,None]*(1+spk*.5*ss(.64,.74,fbm(u,v,110,seed+4,1)))[...,None]
        return lerp(H(grout)*(.85+.3*fbm(u,v,70,seed+5,2))[...,None],c,ss(-.0005,.0015,d)[...,None])
    return lambda res:field(name,res,S,Z,C,-.001,.010,900,(.5,.02),.10)
tilefloor=tiles('tilefloor',2,6,.006,(0xe6dfd0,0xded6c4,0xebe5d8),0xb8ae9c,71)
saltillo=tiles('saltillo',1.8,6,.014,(0xcc7a4c,0xc06c40,0xd88c5c,0xb8643c,0xd2845a),0xb09c84,73,.006,.44,0,.012)
vct=tiles('vct',2.4,8,.0015,(0xe8e4d8,0xe2ddd0,0xecE9de),0xa8a294,75,0,.06,.16,.001)
subway=tiles('subway',1.2,8,.004,(0xf2f1ec,0xeeede6,0xf6f5f0),0xc8c4ba,77,.002,.05,0,.003,.5)
def polished(res):      # a ground and polished slab with a saw cut
    S=4; jt=lambda u,v:1-ss(.0006,.0018,np.minimum(np.minimum(u,1-u),np.minimum(v,1-v)))
    Z=lambda u,v:.001*fbm(u,v,4,1,2)-.004*jt(u,v)
    C=lambda u,v,z:H(0xc8c2b6)*(.82+.32*fbm(u+wob(u,v,4,8,.06),v,6,2,5))[...,None]*(1-.10*ss(.62,.70,fbm(u,v,130,4,1)))[...,None]*(1-.5*jt(u,v))[...,None]
    field('polished',res,S,Z,C,-.004,.001,900,(.7,.01),.0)
def carpet(res):
    S=1; Z=lambda u,v:.006*(fbm(u,v,64,3,2)**1.3)+.003*fbm(u,v,8,4,2); C=lambda u,v,z:H(0xb8b0a4)*(.62+.72*fbm(u,v,64,3,2))[...,None]*(.94+.12*fbm(u,v,5,6,2))[...,None]; field('carpet',res,S,Z,C,0,.009,900,(.5,.012),.0)
def drywall(res):
    S=2; Z=lambda u,v:.0016*ss(.42,.62,fbm(u,v,44,3,2))+.0008*fbm(u,v,6,4,2); C=lambda u,v,z:H(0xeeeae0)*(.965+.05*fbm(u,v,4,6,3)+.02*ss(.42,.62,fbm(u,v,44,3,2)))[...,None]; field('drywall',res,S,Z,C,0,.003,900,(.75,.01),.0)
def ceiling(res):       # drop ceiling: grid and pitted tiles
    S=2.4; n=4
    def f(u,v): x,y=u*n,v*n; a,b=x-np.floor(x),y-np.floor(y); d=np.minimum(np.minimum(a,1-a),np.minimum(b,1-b))*S/n; return ss(.014,.011,d),ss(.018,.026,d),ss(.63,.70,fbm(u,v,130,5,1)),cr(np.floor(x),np.floor(y),2)
    f=once('ceiling',f)
    def Z(u,v): g,t,p,r=f(u,v); return .010*g+.004*t-.003*p*t
    def C(u,v,z): g,t,p,r=f(u,v); return H(0xeceae2)*(.95+.05*r+.04*g)[...,None]*(1-.34*p*t)[...,None]*(1-.10*(1-t)*(1-g))[...,None]
    field('ceiling',res,S,Z,C,-.003,.011,1000,(.55,.02),.05)
def serape(res):        # a blanket in bands
    S=2; B=[(0,.06,0xc8322a),(.06,.09,0xf0c23a),(.09,.17,0x2a6cb0),(.17,.20,0xf4ead6),(.20,.30,0xd8582a),(.30,.33,0x1c1c28),(.33,.42,0x2f9a5a),(.42,.45,0xf4ead6),(.45,.55,0xb8285a),(.55,.58,0xf0c23a),(.58,.68,0x3aa0b8),(.68,.71,0x1c1c28),(.71,.82,0xe88a2a),(.82,.85,0xf4ead6),(.85,.95,0x7a3a9a),(.95,1,0xf0c23a)]
    def col(u,v,z):
        c=np.zeros(u.shape+(3,)); y=(v+.004*np.sin(TAU*u*24))%1
        for a,b,h in B: c=np.where(((y>=a)&(y<b))[...,None],H(h),c)
        return c*(.70+.42*np.abs(np.sin(TAU*v*64))*.6+.24*an(u,v,120,5,4))[...,None]
    field('serape',res,S,lambda u,v:.0030*np.abs(np.sin(TAU*v*64))+.004*fbm(u,v,4,2,3),col,0,.008,1000,(.6,.02),.0)
def cloth(res):
    from g_wall import weave; weave(res); import shutil; shutil.copy(OUT+'w_weave.npz',OUT+'cloth.npz'); S_('cloth',1)
# ---------- trees ----------
def bark(res):          # live oak: dark blocky plates with deep furrows
    S=1.2
    def f(u,v): f1,f2,i=worley(u+wob(u,v,6,3,.10),v*1.0+wob(u,v,6,4,.06),9,7,1.0); g1,g2,k=worley(u*1.0+wob(u,v,9,5,.05),v,17,8,1.0); return ss(.02,.26,f2-f1),i,ss(.02,.22,g2-g1),k
    f=once('bark',f)
    Z=lambda u,v:(lambda q:.034*q[0]+.010*q[2]+.006*q[1]+.004*fbm(u,v,50,6,2))(f(u,v))
    C=lambda u,v,z:(lambda q:lerp(H(0x40362c),lerp(H(0x7c6e5e),H(0x968878),q[1][...,None]),(q[0]*.75+.25*q[2])[...,None])*(.80+.40*fbm(u,v,30,9,3))[...,None])(f(u,v))
    field('bark',res,S,Z,C,0,.055,900,(.26,.08),.14)
def leaf_(res):         # a wall of small dark oak leaves
    S=1.6; T=Tile(S_('leaf',S)); R=np.random.RandomState(49); back(T,0x1a2c14,64,-.12)
    for i in range(4200):
        x,y=(R.rand(2)-.5)*S; t=R.rand()**.8; z=-.11+.17*t; q=R.uniform(.034,.058); leaf(T,x,y,z,R.uniform(0,TAU),q*1.5,q*.72,lerp(H(0x2c4a22),H((0x8aa84c,0x7a9a48,0x9cb858,0x6e8e40)[i%4]),t)*R.uniform(.86,1.12),R.uniform(.2,.9))
    T.build(); shoot(T,'leaf',-.12,.09,res,(30,12,8),(.22,.13),.0)
# ---------- one by one: doors, windows, far fronts ----------
def garage(res):        # a sectional garage door, one by one (stretched to its true shape)
    S=2
    def f(u,v):
        y=v*4; j=np.floor(y); b=y-j; x=u*4; i=np.floor(x); a=x-i; ed=np.minimum(np.minimum(a,1-a)*S/4*1.4,np.minimum(b,1-b)*S/4); gr=1-ss(.006,.014,np.minimum(b,1-b)*S/4); p=ss(.050,.066,ed)*(1-ss(.074,.094,ed)); q=ss(.094,.120,ed); return gr,p,q
    Z=lambda u,v:(lambda q:.014-.012*q[0]-.012*q[1]+.002*q[2]+.0010*an(u,v,5,130,3))(f(u,v)); C=lambda u,v,z:(lambda q:H(0xeceae2)*(.95+.04*q[2]-.18*q[0]-.05*q[1]+.05*an(u,v,5,120,4))[...,None])(f(u,v)); field('garage',res,S,Z,C,0,.018,900,(.36,.05),.12)
def glass(res):         # curtain wall, one bay of two lights and one storey: vision glass, the band between floors, mullions
    S=2
    def f(u,v): x=u*2; a=np.abs(x-np.round(x))*S/2; m=1-ss(.022,.030,a); tr=np.maximum(1-ss(.020,.028,np.abs(v-.26)*S),1-ss(.020,.028,np.minimum(v,1-v)*S)); return np.maximum(m,tr),v<.26,(u*2)%1
    def C(u,v,z): m,sp,a=f(u,v); d=(u*.8+v*1.0)*2.2; sh=ss(.30,.40,d%1.1)*(1-ss(.62,.72,d%1.1)); g=lerp(H(0x5a7484),H(0x9cc0d0),np.clip((v-.26)/.74,0,1)[...,None]**.8)*(1+.22*sh)[...,None]; s=H(0x48606c)*(.92+.10*fbm(u,v,6,3,2))[...,None]; c=np.where(sp[...,None],s,g); return lerp(c,H(0xb8bec0)*np.ones(u.shape+(3,)),m[...,None])
    field('glass',res,S,lambda u,v:.030*f(u,v)[0]+.0010*fbm(u,v,3,2,2),C,-.001,.034,900,(.45,.06),.10)
def windows(res):       # one bay and one storey of a plain front seen from far off: a window set back in the wall
    S=2
    def f(u,v): x,y=(u-.5)*S,(v-.5)*S-.10; w=np.maximum(np.abs(x)-.46,np.abs(y)-.60); fr=np.maximum(np.abs(x)-.41,np.abs(y)-.55); bar=np.minimum(np.abs(x),np.abs(y+.02)); sill=np.maximum(np.abs(x)-.56,np.abs(y+.68)-.05); return w,fr,bar,sill,x,y
    Z=lambda u,v:(lambda q:np.where(q[3]<0,.05,ss(-.004,.004,q[0])*.030+np.where(q[1]<0,np.where(q[2]<.018,.008,0),np.where(q[0]<0,.010,0)))+.0016*fbm(u,v,50,3,2))(f(u,v))
    def C(u,v,z): w,fr,bar,sill,x,y=f(u,v); d=(x+y)*.9+.3; sh=ss(.30,.36,d%1.2)*(1-ss(.60,.66,d%1.2)); g=lerp(H(0x3c4c58),H(0x86a4b4),np.clip((y+.6)/1.2,0,1)[...,None])*(1+.26*sh)[...,None]; wall=H(0xdcd4c4)*(.93+.12*fbm(u,v,9,5,3))[...,None]; c=np.where((w>0)[...,None],wall,np.where(((fr>0)|(bar<.018))[...,None],H(0xeeece4),g)); return np.where((sill<0)[...,None],H(0xe8e0d0),c)
    field('windows',res,S,Z,C,0,.055,900,(.36,.10),.10)
def books(res):
    from g_wall import books as b; b(res); import shutil; shutil.copy(OUT+'w_books.npz',OUT+'books.npz'); S_('books',2)
def goods(res):         # store shelves, one by one: three shelves of boxes, cans and jars, no names on any of them
    S=2; T=Tile(S_('goods',S)); r=random.Random(77); back(T,0x34363a,32,-.34); cols=(0xc83a30,0xe8a828,0x2f6cb0,0x3a9a58,0xf2e6c8,0x7a4aa0,0xe0702a,0x36a0b0,0xf0f0ea,0x8a4a2c,0xd84a78,0x284a7a)
    for y in(-1.0,-.36,.30,.96): T.add([(-1,y-.02,.04),(1,y-.02,.04),(1,y+.03,.04),(-1,y+.03,.04),(-1,y+.03,-.34),(1,y+.03,-.34)],[(0,1,2,3),(3,2,5,4)],H(0xd8d6ce),wrap=False)
    def boxy(x,y,w,h,z,c,b=.006):
        P=np.array([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]); V=[]; C=[]
        for off,zz in((0,-.30),(0,z-b),(b,z)): V+=[(x+off,y+off,zz),(x+w-off,y+off,zz),(x+w-off,y+h-off,zz),(x+off,y+h-off,zz)]; C+=[c*.8]*4 if off==0 else [c]*4
        T.add(V,[(k*4+i,k*4+(i+1)%4,(k+1)*4+(i+1)%4,(k+1)*4+i) for k in range(2) for i in range(4)]+[(8,9,10,11)],C,smooth=False,wrap=False)
    def can(x,y,w,h,z,c,lid):
        n=9; V=[]; C=[]
        for a,q,cc in((0,1,c),(.86,1,c),(.90,.92,lid),(1,.90,lid)):
            for k in range(n+1): g=math.pi*k/n; V.append((x+w/2-math.cos(g)*w*.49*q,y+a*h,z-w*.5+math.sin(g)*w*.5*q)); C.append(cc*(.78+.3*math.sin(g)))
        T.add(V,[(m*(n+1)+k,m*(n+1)+k+1,(m+1)*(n+1)+k+1,(m+1)*(n+1)+k) for m in range(3) for k in range(n)],C,wrap=False)
    for y in(-.97,-.33,.33):
        x=-.98
        while x<.94:
            c=H(cols[r.randrange(12)])*r.uniform(.86,1.1); c2=H(cols[r.randrange(12)]); k=r.randrange(3); w=r.uniform(.09,.20) if k else r.uniform(.08,.11); h=r.uniform(.30,.56) if k else r.uniform(.14,.24); n=r.randrange(2,4)
            for q in range(n):
                if x+w>.985: break
                if k: boxy(x+.004,y,w-.008,h,.0+r.uniform(-.02,.01),c); boxy(x+w*.16,y+h*.30,w*.68,h*.34,.004+r.uniform(-.015,.008)+.006,c2,.002)
                else:
                    for s in range(2 if h<.2 else 1): can(x,y+s*h,w,h,.02,c,H(0xd0d0cc)); 
                x+=w
            x+=.006
    T.build(); shoot(T,'goods',-.34,.05,res,(36,12,8),(.22,.16),.08)
ORDER=['brick','brickmix','limestone','ashlar','rubble','stucco','adobe','concrete','block','siding','batten','corrugate','rust','seam','shingle','tileroof','flatroof','planks','deck','fence','woodfloor','tilefloor','saltillo','vct','subway','polished','carpet','drywall','ceiling','serape','cloth','bark','leaf','garage','glass','windows','books','goods']
leaf__=leaf_
if __name__=='__main__': print(len(ORDER))
