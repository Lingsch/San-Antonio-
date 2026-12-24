# What the ground of San Antonio is made of, seen from straight above (same bench as Wayfarer's g_tiles.py). python3 g_bake.py NAME 1024 ground
from g_bake import *
from g_wall import an
from g_tiles import at, moss_joints, rects, facets, dirt, sand, rock
from g_deep import grit, crack
from surf import cr, bond, wob, once, pick
def field(name,S,Z,C,lo,hi,res,n=1000,ao=(.36,.10),edge=.08,more=None,spp=(36,12,8)):
    T=Tile(S); T.ground(Z,C,n)
    if more: more(T,at(Z,S))
    T.build(); shoot(T,name,lo,hi,res,spp,ao,edge)
def grass(res):         # St. Augustine, mown: broad short blades lying every way, darker where it is thick
    S=4; T=Tile(S); R=np.random.RandomState(3); Z=lambda u,v:.030*fbm(u,v,7,3,2)-.02; T.ground(Z,lambda u,v,z:H(0x2c4a1e)[None,None]*(.80+.5*fbm(u,v,16,5,2)[...,None]),400); zz=at(Z,S)
    A=[H(0x2f5f22),H(0x396a26),H(0x2a5520),H(0x447428)]; B=[H(0x86bc48),H(0x74ac3e),H(0x98c850),H(0x68a03c),H(0xb0d060)]; f=at(lambda u,v:fbm(u,v,6,9,3),S); g=at(lambda u,v:fbm(u,v,11,29,2),S)
    P=(R.rand(24000,2)-.5)*S
    for i,(x,y) in enumerate(P):
        t=i/len(P); q=f(x,y); a=TAU*g(x,y)*2.2+R.normal(0,1.3); u=R.rand(); L=R.uniform(.085,.165); w=R.uniform(.020,.034); blade(T,x,y,zz(x,y)+.020*t,a,L,w,R.uniform(.72,.96),A[int(u*4)]*(.80+.4*q)*(.75+.35*t),B[int(R.rand()*5)]*(.78+.40*q)*(.80+.26*t)*R.uniform(.92,1.08),3,.35)
    T.build(); shoot(T,'grass',-.02,.12,res,(30,12,8),(.30,.10),.0)
def drygrass(res):      # Bermuda in August: straw, thin places with caliche showing, a little green holding on
    S=4; T=Tile(S); R=np.random.RandomState(5); Z=lambda u,v:.030*fbm(u,v,6,3,3)-.01; T.ground(Z,lambda u,v,z:lerp(H(0x9a7c56),H(0xc8ae84),fbm(u,v,9,5,3)[...,None])*(.75+.5*fbm(u,v,60,7,2))[...,None],700); zz=at(Z,S); f=at(lambda u,v:fbm(u,v,5,19,3),S); r=random.Random(6)
    for i in range(420): x,y=(r.random()-.5)*S,(r.random()-.5)*S; pebble(T,x,y,zz(x,y),.010+.022*r.random()**3,H((0xe0d4bc,0xc8b89c,0xd6c8ac)[i%3])*r.uniform(.86,1.06),i,.55,1)
    for i,(x,y) in enumerate((R.rand(17000,2)-.5)*S):
        q=f(x,y)
        if R.rand()>float(ss(.32,.52,q))+.10: continue
        gr=R.rand()<.16*(q>.55)+.03; blade(T,x,y,zz(x,y)+.012*R.rand(),R.uniform(0,TAU),R.uniform(.07,.17),R.uniform(.012,.022),R.uniform(.70,.97),(H(0x5a6a2c) if gr else H(0x8a6e3c))*R.uniform(.85,1.1),(H(0x9cb050) if gr else H((0xe0c888,0xd2b670,0xecd8a0,0xc8a860)[i%4]))*R.uniform(.88,1.08),3,.35)
    T.build(); shoot(T,'drygrass',-.02,.11,res,(30,12,8),(.36,.10),.0)
def caliche(res):       # white road base, packed, dust and small stones
    S=4; Z=lambda u,v:.040*fbm(u,v,4,1,3)+.010*fbm(u,v,40,5,3); C=lambda u,v,z:lerp(H(0xcdbb98),H(0xe8dcc0),fbm(u,v,6,8,4)[...,None])*(.80+.34*fbm(u,v,50,9,3))[...,None]
    def more(T,zz):
        r=random.Random(3)
        for i in range(2600): x,y=(r.random()-.5)*S,(r.random()-.5)*S; s=.008+.030*r.random()**4; pebble(T,x,y,zz(x,y)+s*.05,s,H((0xf0e8d4,0xdccfb4,0xc8b898,0xe6dac0,0xb8a888)[i%5])*r.uniform(.86,1.06),i,.55,2 if s>.02 else 1,.32)
    field('caliche',S,Z,C,0,.07,res,800,(.40,.08),.08,more)
def gravel(res):        # river rock and crushed stone
    S=2.4; Z=lambda u,v:.012*fbm(u,v,5,1,3)
    def more(T,zz):
        r=random.Random(8)
        for i in range(5200): x,y=(r.random()-.5)*S,(r.random()-.5)*S; s=.014+.024*r.random()**2; pebble(T,x,y,.004+.016*i/5200,s,H((0xd8ccb4,0xb8ac98,0xa89c8c,0xc8b89c,0xe4dcc8,0x9a9086,0xccb48e)[i%7])*r.uniform(.80,1.08),i,.62,1,.32)
    field('gravel',S,Z,lambda u,v,z:H(0x6a5e4c)*(.8+.4*fbm(u,v,40,3,2))[...,None],0,.06,res,300,(.26,.06),.0,more)
def cracks(u,v,n,seed,w,th): f1,f2,i=worley(u+wob(u,v,7,seed,.05),v+wob(u,v,7,seed+9,.05),n,seed+2); return (1-ss(0,w,f2-f1))*ss(th,th+.08,fbm(u,v,4,seed+5,2))
def asphalt(res):       # an old street: worn stone in it, cracks sealed with tar, one patch
    S=6
    def f(u,v): c=cracks(u,v,7,3,.022,.47); fine=cracks(u,v,16,13,.030,.60); p=ss(-.004,.004,np.minimum(.16-np.abs(u-.68+wob(u,v,9,4,.01)),.11-np.abs(v-.30+wob(u,v,9,5,.01)))); return c,fine,p,fbm(u,v,200,6,1),fbm(u,v,5,7,4)
    f=once('asphalt',f)
    def Z(u,v): c,fi,p,g,b=f(u,v); return .012*b+.0065*g*(1-c)+.006*p-.010*fi*(1-p)+.003*c
    def C(u,v,z): c,fi,p,g,b=f(u,v); s=ss(.60,.74,fbm(u,v,150,16,1)); k=lerp(H(0x74757a),H(0x8a8a8a),b[...,None])*(.80+.32*g)[...,None]; k=lerp(k,H(0xb8b2a4)*np.ones(k.shape),(.55*s)[...,None]); k=lerp(k,H(0x72737a)*(.86+.28*g)[...,None],p[...,None]); k=k*(1-.46*fi*(1-p))[...,None]; return lerp(k,H(0x34343a)*(.9+.2*g)[...,None],(.86*c*(1-p))[...,None])
    field('asphalt',S,Z,C,0,.030,res,1100,(.44,.04),.06)
def lot(res):           # a parking lot: sealed black not long ago, wearing grey
    S=6
    def f(u,v): return cracks(u,v,6,23,.016,.56),fbm(u,v,210,6,1),fbm(u,v,4,27,4),ss(.62,.70,fbm(u,v,7,37,3))
    f=once('lot',f)
    def Z(u,v): c,g,b,o=f(u,v); return .010*b+.0040*g-.008*c
    def C(u,v,z): c,g,b,o=f(u,v); k=lerp(H(0x56565a),H(0x74727a)*.98,ss(.35,.65,b)[...,None])*(.80+.34*g)[...,None]; return k*(1-.40*c)[...,None]*(1-.26*o)[...,None]
    field('lot',S,Z,C,-.004,.020,res,1100,(.5,.04),.05)
def sidewalk(res):      # brushed concrete, a tooled joint every five feet, gum, and grass finding the cracks
    S=3
    def f(u,v): d=np.minimum(np.abs(((u*2+.5)%1)-.5),np.abs(((v*2+.5)%1)-.5))*S/2; i=np.floor(u*2)+2*np.floor(v*2); return d,i,cracks(u,v,4,33,.010,.60),an(u,v,4,170,5)
    f=once('sidewalk',f)
    def Z(u,v): d,i,c,b=f(u,v); return .010*ss(.004,.020,d)+.0022*b*ss(.03,.05,d)+.004*fbm(u,v,5,1,3)-.006*c+.003*(cr(i,1,3)-.5)
    def C(u,v,z): d,i,c,b=f(u,v); k=H(0xc8c0b0)*(.88+.10*(cr(i,2,3)-.5)*2+.16*(fbm(u,v,7,2,4)-.5)+.10*(b-.5))[...,None]; k=k*(1-.42*(1-ss(.003,.012,d)))[...,None]*(1-.34*c)[...,None]*(1-.10*ss(.55,.75,fbm(u,v,3,18,3)))[...,None]; q=ss(.0,.003,.028-np.hypot((u-.31)*S,(v-.22)*S))+ss(0,.003,.020-np.hypot((u-.77)*S,(v-.64)*S)); return k*(1-.45*np.clip(q,0,1))[...,None]
    def more(T,zz):
        R=np.random.RandomState(4)
        for i in range(360):
            k=R.randint(2); t=(R.rand()-.5)*S; e=(-.75,.75)[R.randint(2)]*S/3*1.0+R.normal(0,.004); x,y=(t,e) if k else (e,t)
            if fbm(np.array([x/S+.5]),np.array([y/S+.5]),5,44,2)[0]<.50: continue
            blade(T,x,y,.004,R.uniform(0,TAU),R.uniform(.03,.09),.010,R.uniform(.5,.95),H(0x4a7a2c),H(0x9cc856),3,.3)
    field('sidewalk',S,Z,C,0,.026,res,1000,(.44,.05),.10,more)
def slab(res):          # a drive or a plaza: large pours, sawn joints, tire marks and stains
    S=6
    def f(u,v): d=np.minimum(np.abs(((u*2+.5)%1)-.5),np.abs(((v*2+.5)%1)-.5))*S/2; i=np.floor(u*2)+2*np.floor(v*2); return d,i,cracks(u,v,5,43,.010,.55)
    f=once('gslab',f)
    def Z(u,v): d,i,c=f(u,v); return .006*ss(.003,.010,d)+.004*fbm(u,v,5,1,3)+.0014*fbm(u,v,160,3,1)-.006*c
    def C(u,v,z): d,i,c=f(u,v); return H(0xd0c8b8)*(.86+.08*(cr(i,2,5)-.5)*2+.24*(fbm(u,v,5,2,4)-.5)+.10*(fbm(u,v,150,3,1)-.5))[...,None]*(1-.44*(1-ss(.003,.009,d)))[...,None]*(1-.32*c)[...,None]*(1-.20*ss(.62,.72,fbm(u,v,6,28,3)))[...,None]
    field('slab',S,Z,C,0,.016,res,1100,(.5,.04),.06)
def flagstone(res):     # irregular limestone, joints of decomposed granite
    S=4; T=Tile(S); r=random.Random(7); T.ground(lambda u,v:.016*fbm(u,v,10,2,3),lambda u,v,z:lerp(H(0xa08a66),H(0xc0a880),fbm(u,v,8,4,3)[...,None])*(.7+.55*fbm(u,v,60,5,2)[...,None]),560); tones=(0xe0d6c0,0xd2c6aa,0xeae2d0,0xc6b898,0xdccca8,0xccc4b4)
    for i,o in enumerate(cells(S,46,14,3)):
        for k,p in enumerate([o] if r.random()>.25 else crack(o,r)):
            p=fit(p,.020 if k==0 else .010,.030)
            if p is not None: slab_(T,p,-.02,.062+r.uniform(-.010,.010),H(tones[r.randrange(6)])*r.uniform(.90,1.06),.026,i*5+k,.004,(r.uniform(-.014,.014),r.uniform(-.014,.014)),.010,.06,.8,.20)
    moss_joints(T,S,1300,5,.008,.55,(0x4a6a2c,0x94b450)); T.build(); shoot(T,'flagstone',-.02,.09,res,(36,12,8),(.32,.12),.14)
from g_bake import slab as slab_
def pavers(res):        # clay pavers, herringbone
    S=2.4; n=6; w=S/n/2; T=Tile(S); r=random.Random(9); T.ground(lambda u,v:.004*fbm(u,v,20,2,2),lambda u,v,z:H(0xa89474)*(.7+.5*fbm(u,v,70,5,2))[...,None],300); N=2*n
    tones=(0xb06848,0xa05a40,0xbc7450,0x984e3a,0xc4805a,0xa86248)
    for i in range(N):
        for j in range(N):
            k=(i-j)%4
            if k==0: P=[(i,j),(i+2,j),(i+2,j+1),(i,j+1)]
            elif k==3: P=[(i,j),(i+1,j),(i+1,j+2),(i,j+2)]
            else: continue
            p=fit([(x*w-S/2,y*w-S/2) for x,y in P],.004,.008); slab_(T,p,-.02,.040+r.uniform(-.003,.003),H(tones[r.randrange(6)])*r.uniform(.86,1.10),.010,i*31+j,.002,(r.uniform(-.02,.02),r.uniform(-.02,.02)),.004,.06,.5,.18)
    T.build(); shoot(T,'pavers',-.01,.048,res,(36,12,8),(.36,.05),.14)
def litter(res):        # under a live oak: small leathery leaves, twigs, acorns
    S=3; T=Tile(S); R=np.random.RandomState(11); r=random.Random(11); Z=lambda u,v:.030*fbm(u,v,6,3,3); T.ground(Z,lambda u,v,z:H(0x6a5238)*(.70+.6*fbm(u,v,30,5,3))[...,None],500); zz=at(Z,S); cols=(0x9a7648,0x86623a,0xb08c58,0x74542f,0xc09c64,0x8c7040,0xa88650)
    for i in range(9000): x,y=(R.rand(2)-.5)*S; q=R.uniform(.030,.052); leaf(T,x,y,zz(x,y)+.004+.026*i/9000,R.uniform(0,TAU),q*1.5,q*.66,H(cols[i%7])*R.uniform(.80,1.12) if R.rand()>.05 else H(0x7a9a44)*R.uniform(.9,1.1),R.uniform(-.3,.9))
    for i in range(70):
        x,y,a=(r.random()-.5)*S,(r.random()-.5)*S,r.uniform(0,TAU); L=r.uniform(.08,.30); d=np.array([math.cos(a),math.sin(a)]); V=[];C=[]
        for k in range(6): t=k/5; b=.012*math.sin(t*5+i); p=np.array([x,y])+d*L*t+np.array([-d[1],d[0]])*b; w=.005*(1-.5*t); s=np.array([-d[1],d[0]])*w; V+=[(p[0]-s[0],p[1]-s[1],zz(x,y)+.034),(p[0],p[1],zz(x,y)+.040),(p[0]+s[0],p[1]+s[1],zz(x,y)+.034)]; C+=[H(0x5a4634),H(0x8a7258),H(0x5a4634)]
        T.add(V,[q for k in range(5) for q in((3*k,3*k+1,3*k+4,3*k+3),(3*k+1,3*k+2,3*k+5,3*k+4))],C)
    for i in range(46): x,y=(r.random()-.5)*S,(r.random()-.5)*S; pebble(T,x,y,zz(x,y)+.036,.012,H(0x7a5a30),i,.9,1,.05)
    T.build(); shoot(T,'litter',0,.07,res,(30,12,8),(.26,.08),.0)
def mulch(res):         # shredded bark in a flower bed
    S=2; T=Tile(S); R=np.random.RandomState(12); T.ground(lambda u,v:.02*fbm(u,v,8,3,2),lambda u,v,z:H(0x3a261a)*(.7+.5*fbm(u,v,30,5,2))[...,None],300); cols=(0x7a4a2c,0x5e3822,0x8c5836,0x4c2e1e,0x9a6640)
    for i in range(7000):
        x,y=(R.rand(2)-.5)*S; a=R.uniform(0,TAU); L=R.uniform(.03,.085); w=R.uniform(.007,.016); d=np.array([math.cos(a),math.sin(a)]); s=np.array([-d[1],d[0]])*w/2; z=.012+.026*i/7000; t=R.uniform(-.008,.008); p=np.array([x,y]); e=d*L/2; c=H(cols[i%5])*R.uniform(.8,1.15); V=[(*(p-e-s),z-t),(*(p-e+s),z-t),(*(p+e*.9-s),z+t),(*(p+e+s*.6),z+t),(*(p-e*.9),z+.006-t),(*(p+e*.85),z+.006+t)]; T.add(V,[(0,2,5,4),(4,5,3,1)],[c*.8,c*.8,c*.8,c*.8,c*1.15,c*1.15])
    T.build(); shoot(T,'mulch',0,.055,res,(30,12,8),(.24,.06),.0)
def creek(res):         # a creek bed on limestone: smooth shelves, pools of gravel, pale silt
    S=5
    def f(u,v): return facets(u+wob(u,v,5,3,.06),v+wob(u,v,5,13,.06),5,5,7,.45,.7)+(ss(.50,.60,fbm(u,v,4,24,3)),)
    f=once('creek',f)
    def Z(u,v): h,e,i,p=f(u,v); return np.clip(.10*h+.05,0,.2)*(1-p)+.012*fbm(u,v,18,5,3)-.018*(1-ss(0,.05,e))*(1-p)
    def C(u,v,z): h,e,i,p=f(u,v); return lerp(lerp(H(0xd8ccb0),H(0xeae2cc),i[...,None])*(.80+.32*fbm(u,v,14,6,4))[...,None]*(1-.22*(1-ss(0,.05,e)))[...,None],H(0xb8a686)*(.8+.4*fbm(u,v,40,7,2))[...,None],p[...,None])*(1-.14*ss(.55,.7,fbm(u,v,6,38,3))[...,None]*np.array([1.2,.6,1.3]))
    def more(T,zz):
        r=random.Random(9); g=at(lambda u,v:fbm(u,v,4,24,3),S)
        for i in range(2600):
            x,y=(r.random()-.5)*S,(r.random()-.5)*S
            if g(x,y)<.52+.04*r.random() and r.random()>.03: continue
            s=.016+.050*r.random()**3; pebble(T,x,y,zz(x,y)+s*.1,s,H((0xe6dcc8,0xc8b89c,0xa89a88,0xd4c4a4,0x98908a,0xb8a080)[i%6])*r.uniform(.84,1.08),i,.6,2 if s>.03 else 1,.24)
    field('creek',S,Z,C,0,.20,res,900,(.34,.20),.12,more)
def crops(res):         # rows of young plants in dark blackland earth
    S=4; T=Tile(S); R=np.random.RandomState(56); T.ground(lambda u,v:.07*(np.sin(TAU*u*4-math.pi/2)*.5+.5)+.04*fbm(u,v,26,3,3),lambda u,v,z:H(0x5a4434)[None,None]*(.65+.7*fbm(u,v,30,5,3)[...,None]),700)
    for i in range(4):
        for j in range(26):
            x,y=(i+.5)*S/4-S/2+R.normal(0,.02),(j+R.rand()*.7)*S/26-S/2
            for k in range(8): blade(T,x+R.normal(0,.014),y+R.normal(0,.014),.06,R.uniform(0,TAU),R.uniform(.16,.34),.042,R.uniform(.4,.9),H(0x3e6e28),H((0x8cc04c,0xa4cc58)[k%2]),4,.4)
    T.build(); shoot(T,'crops',0,.26,res,(30,12,8),(.28,.14),.0)
def brush(res):         # the ground under mesquite and cedar: straw, green forbs, bare caliche, small prickly things
    S=4; T=Tile(S); R=np.random.RandomState(15); Z=lambda u,v:.05*fbm(u,v,5,3,3)-.01; T.ground(Z,lambda u,v,z:lerp(H(0x8a6c48),H(0xc0a478),fbm(u,v,8,5,3)[...,None])*(.72+.5*fbm(u,v,50,7,2))[...,None],700); zz=at(Z,S); f=at(lambda u,v:fbm(u,v,6,19,3),S); r=random.Random(16)
    for i in range(520): x,y=(r.random()-.5)*S,(r.random()-.5)*S; pebble(T,x,y,zz(x,y),.012+.05*r.random()**4,H((0xe0d4bc,0xb8a88c,0xccbc9c)[i%3])*r.uniform(.84,1.06),i,.55,1)
    for i,(x,y) in enumerate((R.rand(9000,2)-.5)*S):
        q=f(x,y); gr=q>.52
        if R.rand()>abs(q-.5)*5+.25: continue
        blade(T,x,y,zz(x,y)+.01*R.rand(),R.uniform(0,TAU),R.uniform(.10,.30),R.uniform(.012,.024),R.uniform(.45,.95),(H(0x4e6a2c) if gr else H(0x8a7040))*R.uniform(.85,1.1),(H((0x92ac50,0x7e9c46,0xa8bc64)[i%3]) if gr else H((0xdcc484,0xccb068,0xe6d29a)[i%3]))*R.uniform(.88,1.08),4,.4)
    for i in range(260):
        x,y=(r.random()-.5)*S,(r.random()-.5)*S
        if f(x,y)<.5: continue
        for k in range(r.randrange(4,9)): leaf(T,x+r.gauss(0,.05),y+r.gauss(0,.05),zz(x,y)+.06+.05*r.random(),r.uniform(0,TAU),.05,.026,H((0x7c9a50,0x94b060,0x688848)[k%3])*r.uniform(.9,1.1),.3)
    T.build(); shoot(T,'brush',-.01,.20,res,(30,12,8),(.30,.14),.0)
