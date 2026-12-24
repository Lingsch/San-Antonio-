# m_land9.py [names]: the plaza in front of the Alamo, which was bare stone with two small offices on it: a bandstand in the south, a column with a star and a fountain in the north, live oaks in beds one can sit on
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
import random
L={}
def land(f): L[f.__name__]=f; return f
def new(n): return Land('bld_'+n)
ST=0xe0d2b0; CAP=0xeee4cc; IR=0x26302c; CREAM=0xf2ead8; COP=0x5f9a88; BR=0x9c5a42; SAGE=0x4a7a66
FLOWERS=(('tree_rose','tree_lantana'),('tree_sage','tree_lantana'),('tree_lantana','tree_wildflower'),('tree_sage','tree_rose'))
def bed(m,P,h=.46,trees=(),seed=0,flowers=0,grass=True):      # a bed with a rim of stone to sit on, lawn, flowers round the foot of a tree
    lt=LITE[0]; Q=ccw(P); m.surf('ashlar',ST,1.2); walls(m,Q,-.6,h-.07); m.surf('limestone',CAP); molding(m,Q,h-.07,[(0,0),(.07,.01),(.07,.07),(-.36,.07),(-.36,.0)]); I=off(Q,-.34); m.surf('carpet',0x6f9444 if grass else 0x5a4a38); lid(m,I,h-.10)
    if lt: return
    c=np.mean(np.array(Q),0); X=np.array(Q); R=random.Random(seed); x0,z0=X.min(0); x1,z1=X.max(0); sol(m,x0,x1,z0,z1,-.6,h,'step')
    for t,x,z,k in trees: prop(m,t,x,z,seed+x,k,h-.14)
    A,B=FLOWERS[flowers%4]
    for k in range(int((x1-x0)*(z1-z0)*.9)):
        x,z=R.uniform(x0+.6,x1-.6),R.uniform(z0+.6,z1-.6); d=min((math.hypot(x-t[1],z-t[2]) for t in trees),default=9.)
        if d<.7: continue
        if d<2.2 or not trees: prop(m,A if k%2 else B,round(x,2),round(z,2),R.random()*6,round(R.uniform(.55,.8),2),h-.13)
def ring(m,r0,r1,y,n,c,layer='brick',a0=0.):
    m.surf(layer,c,1.); w=TAU*r1/n
    for k in range(n): a,b=a0+TAU*k/n,a0+TAU*(k+1)/n; p=lambda r,t:(r*math.sin(t),y,r*math.cos(t)); m.quad(p(r1,a),p(r1,b),p(r0,b),p(r0,a),uv=((k*w/1.4,r1/1.4),((k+1)*w/1.4,r1/1.4),((k+1)*w/1.4,r0/1.4),(k*w/1.4,r0/1.4)))
def globe(m,x,y,z,r=.13,on=1): m.col(0xffe6b8,NIGHT); m.ball(r,(x,y,z),8 if r>.1 else 6,6 if r>.1 else 4)
# ============================================================ THE BANDSTAND: eight turned posts, lace of cut wood between them, a bell of copper on top, bulbs strung to eight poles
@land
def bandstand():
    m=new('bandstand'); lt=LITE[0]; n8=8; R0=4.5; F=.86; O=ngon(8,R0,math.pi/8); Q=ccw(O)
    # the ground round it: two rings of brick between borders of stone
    N=16 if lt else 48; ring(m,R0-.2,8.3,.035,N,0xa8644c); [ring(m,a,b,.045,N,ST,'ashlar') for a,b in((5.35,5.6),(8.2,8.55))];
    if not lt: [ring(m,6.7,6.95,.045,N,0x7c4434)]; sol(m,-8.4,8.4,-8.4,8.4,-.5,.04,'floor')
    # the platform
    m.surf('rubble',ST); walls(m,Q,-.6,F-.16); m.surf('limestone',CAP); molding(m,Q,F-.16,[(0,0),(.12,.03),(.12,.12),(0,.14)]); m.surf('planks',0xa87a50); lid(m,Q,F)
    fr=[i for i in range(8) if abs(((np.array(Q[i])+np.array(Q[(i+1)%8]))/2)[0])<.2]      # two ways up, in the front and in the back
    if not lt:
        sol(m,-3.4,3.4,-3.4,3.4,-.5,F,'floor'); [sol(m,*q,-.5,F,'floor') for q in((-1.7,1.7,-4.1,4.1),(-4.1,4.1,-1.7,1.7))]
        for s in(1,-1): m.push((0,0,0),(0,0 if s>0 else math.pi,0)); stairs(m,3.0,4,F/4-.004,.36,0,4.10,.0,ST,'ashlar'); m.surf('ashlar',ST); [m.slab(q*1.63-.13,q*1.63+.13,-.4,F+.02,4.05,5.6) for q in(-1,1)]; [(m.col(IR),m.lathe([(.05,F),(.05,F+.75),(.09,F+.80)],6,(q*1.63,0,5.4)),globe(m,q*1.63,F+.95,5.4,.14)) for q in(-1,1)]; [sol(m,q*1.63-.13,q*1.63+.13,4.3,5.6,-.4,F+.8) for q in(-1,1)]; m.pop()
    # posts, rails, lace
    PST=[np.array(p)*.93 for p in Q]; H=3.35
    for i in range(8):
        a,b=PST[i],PST[(i+1)%8]; d=b-a; L_=np.hypot(*d); u=d/L_; m.col(CREAM); m.lathe([(.13,F),(.13,F+.95),(.08,F+1.05),(.10,F+1.3),(.075,F+2.6),(.12,F+2.75),(.12,F+H)],8 if not lt else 4,(a[0],0,a[1]),caps=False)
        P3=lambda t,y,o=0.: (a[0]+u[0]*t-u[1]*o,y,a[1]+u[1]*t+u[0]*o)
        m.tube([P3(0,F+H-.06),P3(L_,F+H-.06)],.10,4);
        if lt: continue
        if i not in fr:
            m.col(CREAM); [m.tube([P3(.1,F+y),P3(L_-.1,F+y)],.035,4) for y in(.16,.92)]; k=9
            for j in range(1,k): t=L_*j/k; m.tube([P3(t,F+.16),P3(t,F+.92)],.02,4);
            m.col(SAGE); [m.ball(.045,P3(L_*(j+.5)/k,F+.54),6,4) for j in range(k)]; c=(a+b)/2; sol(m,c[0]-L_/2,c[0]+L_/2,c[1]-.07,c[1]+.07,F,F+1.,'',math.atan2(-d[1],d[0]))
        # brackets like fans, a row of spindles under the beam
        m.col(CREAM); m.tube([P3(.12,F+H-.55),P3(L_-.12,F+H-.55)],.03,4); [m.tube([P3(L_*j/12,F+H-.55),P3(L_*j/12,F+H-.12)],.017,3,caps=False) for j in range(1,12)]
        for e in(0,1): B=lambda t,y:P3(t if e==0 else L_-t,y); m.tube([B(.10,F+H-1.25),B(.30,F+H-.95),B(.58,F+H-.72),B(.98,F+H-.56)],.028,4); m.tube([B(.10,F+H-.95),B(.28,F+H-.74),B(.52,F+H-.57)],.02,3); m.col(SAGE); m.ball(.06,B(.27,F+H-.70),6,4); m.col(CREAM)
        g=(a+b)/2*.86; m.col(IR); m.tube([(g[0],F+H-.02,g[1]),(g[0],F+H-.35,g[1])],.012,3); globe(m,g[0],F+H-.46,g[1],.12)
    # the roof: a bell on eight sides, a lantern, a ball and a star of brass
    y0=F+H; PR=[(5.35,-.10),(5.25,.10),(4.4,.42),(3.4,.80),(2.45,1.35),(1.75,2.05),(1.25,2.75),(1.05,3.15)]; m.surf('planks',0xa9c4c6); lid(m,ccw(ngon(8,5.2,math.pi/8)),y0-.02,False); m.surf('seam',COP);
    for (r0,h0),(r1,h1) in zip(PR if not lt else PR[::2]+PR[-1:],PR[1:] if not lt else PR[2::2]+PR[-1:]):
        for k in range(8): a,b=TAU*(k-.5)/8,TAU*(k+.5)/8; p=lambda r,h,t:(r*math.sin(t),y0+h,r*math.cos(t)); s=math.hypot(r0-r1,h1-h0); w0,w1=r0*.765,r1*.765; m.quad(p(r0,h0,a),p(r0,h0,b),p(r1,h1,b),p(r1,h1,a),uv=((-w0/1.2,0),(w0/1.2,0),(w1/1.2,s/1.2),(-w1/1.2,s/1.2)))
    if not lt: m.col(0x4a7a6c); [m.tube([(r*math.sin(TAU*(k+.5)/8),y0+h+.03,r*math.cos(TAU*(k+.5)/8)) for r,h in PR],.05,4) for k in range(8)]; m.col(CREAM); molding(m,ccw(ngon(8,5.3,math.pi/8)),y0-.16,[(-.12,0),(.02,.02),(.05,.14),(-.12,.14)])
    m.col(CREAM); m.lathe([(1.02,y0+3.1),(1.02,y0+3.3),(.86,y0+3.35),(.86,y0+4.15),(1.12,y0+4.25)],8,caps=False); m.col(0xffdc9c,NIGHT);
    if not lt: [m.quad(*[((.875*math.cos(math.pi/8))*math.sin(t)+q*.22*math.cos(t),y,(.875*math.cos(math.pi/8))*math.cos(t)-q*.22*math.sin(t)) for q,y in((-1,y0+3.45),(1,y0+3.45),(1,y0+4.05),(-1,y0+4.05))]) for t in [TAU*k/8+math.pi/8*0 for k in range(8)]]
    m.surf('seam',COP); m.lathe([(1.15,y0+4.2),(1.05,y0+4.45),(.62,y0+4.8),(.20,y0+5.3),(.05,y0+5.6)],8 if not lt else 6,caps=False); m.col(0xc8983c); m.cyl(.03,.8,(0,y0+5.5,0),n=5); m.ball(.13,(0,y0+5.75,0),8,6); star(m,(0,y0+6.35,0),.34,.05)
    lamp(m,0,F+2.9,0,0xffdca8,13,1.1); lamp(m,0,y0+3.9,0,0xffdca8,8,.5)
    # poles with bulbs strung to the roof
    for k in range(8):
        t=TAU*(k+.5)/8; e=(9.1*math.sin(t),9.1*math.cos(t)); m.col(IR); m.lathe([(.14,-.3),(.12,.35),(.06,.45),(.05,4.4),(.08,4.45)],6 if not lt else 4,(e[0],0,e[1]))
        if lt: continue
        A=np.array((e[0],4.4,e[1])); B=np.array((5.2*math.sin(t),y0+.08,5.2*math.cos(t))); P_=[A+(B-A)*j/8-np.array((0,.30*4*(j/8)*(1-j/8),0)) for j in range(9)]; m.col(0x1c1c1c); m.tube([tuple(p) for p in P_],.010,3,caps=False); [globe(m,p[0],p[1]-.07,p[2],.055) for p in P_[1:-1]]; t2=TAU*(k+1.5)/8; C=np.array((9.1*math.sin(t2),4.4,9.1*math.cos(t2))); P_=[A+(C-A)*j/10-np.array((0,.42*4*(j/10)*(1-j/10),0)) for j in range(11)]; m.col(0x1c1c1c); m.tube([tuple(p) for p in P_],.010,3,caps=False); [globe(m,p[0],p[1]-.07,p[2],.055) for p in P_[1:-1]]; sol(m,e[0]-.1,e[0]+.1,e[1]-.1,e[1]+.1,-.3,4.4)
        if k%2==0: lamp(m,e[0]*.85,3.9,e[1]*.85,0xffd48e,8,.7)
    # four beds with live oaks, benches that look at the music
    for i,(s,q) in enumerate(((-1,-1),(1,-1),(-1,1),(1,1))): z0,z1=(-17.5,-11.) if q<0 else (11.,19.); x0,x1=(2.2,8.9); bed(m,rect(x1-x0,z1-z0,s*(x0+x1)/2,(z0+z1)/2),.46,((('tree_liveoak1','tree_liveoak2')[i%2],s*5.4,(z0+z1)/2,.62),),i*3+1,i)
    if not lt:
        for t in(45,135,225,315,90,270): a=math.radians(t); prop(m,'prop_bench',7.5*math.sin(a),7.5*math.cos(a),a+math.pi,1.,.04)
        [prop(m,'prop_lamp_park',s*1.5,z,0,1.,0) for s in(-1,1) for z in(-18.2,20.2)]; [prop(m,'prop_trashcan',s*9.6,z,0,1.,0) for s,z in((-1,-9.6),(1,9.9))]; prop(m,'prop_paletas',-9.2,3.2,1.2,1.,0)
    finish(m,reach=2.)
def star(m,c,r,th):      # five points, both sides
    x,y,z=c; V=[(x+math.sin(TAU*k/10)*(r if k%2==0 else r*.42),y+math.cos(TAU*k/10)*(r if k%2==0 else r*.42),z) for k in range(10)]+[(x,y,z+th),(x,y,z-th)]; m.mesh(V,[((k+1)%10,k,10) for k in range(10)]+[(k,(k+1)%10,11) for k in range(10)])
# ============================================================ THE COLUMN: gray granite, steps, a tall fluted shaft with the lone star, for the year the city began; a round fountain before it, beds along the walk
@land
def plazacolumn():
    m=new('plazacolumn'); lt=LITE[0]; GR=0xb8b2a6; GD=0x9c968c; BZ=0x7a5a34
    # the column stands in the middle of a round of brick
    N=16 if lt else 40; ring(m,0.,8.4,.035,N,0xa8644c); ring(m,8.3,8.7,.045,N,ST,'ashlar');
    if not lt: ring(m,5.4,5.7,.045,N,ST,'ashlar'); [ (m.surf('ashlar',ST),m.quad(*[(x*math.cos(t)+z*math.sin(t),.045,-x*math.sin(t)+z*math.cos(t)) for x,z in((-.22,8.3),(.22,8.3),(.16,3.6),(-.16,3.6))])) for t in [TAU*k/8+math.pi/8 for k in range(8)]]; sol(m,-8.4,8.4,-8.4,8.4,-.5,.04,'floor')
    for k,w in enumerate((6.4,5.4,4.4)): m.surf('ashlar',GD if k%2 else GR); y=.24*k; P=ccw(rect(w,w)); walls(m,P,y-.4 if k==0 else y,y+.24); lid(m,P,y+.24); sol(m,-w/2,w/2,-w/2,w/2,-.5,y+.24,'step') if not lt else None
    y=.72; P=ccw(rect(2.6,2.6)); m.surf('ashlar',GR,1.6); walls(m,P,y,y+3.3); m.surf('limestone',GR); molding(m,P,y,[(.34,0),(.34,.22),(.20,.30),(.08,.52),(0,.56)]); molding(m,P,y+3.0,[(0,0),(.10,.06),(.28,.22),(.30,.40),(-1.4,.46)]); lid(m,ccw(rect(2.9,2.9)),y+3.45); sol(m,-1.35,1.35,-1.35,1.35,y,y+3.4) if not lt else None
    if not lt:
        for i,(a,b) in enumerate((('SAN ANTONIO','1718'),('MISSIONS','AND RIVER'),('THREE HUNDRED','YEARS'),('PEOPLE OF MANY','NAMES'))):
            m.push((0,0,0),(0,i*math.pi/2,0)); m.surf('limestone',GD); m.slab(-1.0,1.0,y+.9,y+2.7,1.30,1.335); m.col(BZ); say(m,a,(0,y+2.05,1.34),.24,'block',max=1.8); say(m,b,(0,y+1.45,1.34),.40 if i==0 else .24,'block',max=1.8); [m.tube([(math.sin(t)*.0+x_,y+.98+q,1.345) for x_,q in((-.85,0),(.85,0))],.012,3) for t in(0,)]; m.pop()
    yb=y+3.45; n=8 if lt else 32; m.surf('limestone',GR); m.lathe([(1.02,yb),(1.02,yb+.18),(.92,yb+.30),(.98,yb+.42),(.80,yb+.55)],n,caps=False)
    H=8.6; rr=lambda t:.76-.13*t**1.4; V=[]; F_=[]; K=1 if lt else 5; M_=n*(1 if lt else 2)
    for j in range(K+1):
        t=j/K
        for k in range(M_): a=TAU*k/M_; r=rr(t)*(1 if lt or k%2==0 else .925); V.append((r*math.sin(a),yb+.55+H*t,r*math.cos(a)))
    for j in range(K):
        for k in range(M_): a,b=j*M_+k,j*M_+(k+1)%M_; F_.append((a,b,b+M_,a+M_))
    m.surf('limestone',GR); m.mesh(V,F_); yt=yb+.55+H; m.lathe([(.66,yt),(.72,yt+.08),(.66,yt+.16),(.70,yt+.55),(1.0,yt+.80),(1.05,yt+.98),(.4,yt+1.0)],n,caps=False)
    if not lt: m.col(BZ); [m.mesh([(math.sin(a)*.68-math.cos(a)*.13,yt+.18,math.cos(a)*.68+math.sin(a)*.13),(math.sin(a)*.68+math.cos(a)*.13,yt+.18,math.cos(a)*.68-math.sin(a)*.13),(math.sin(a)*1.02,yt+.82,math.cos(a)*1.02),(math.sin(a)*.78,yt+.60,math.cos(a)*.78)],[(0,1,2),(1,0,3),(2,1,3),(0,2,3)]) for a in [TAU*k/12 for k in range(12)]]
    m.surf('limestone',GD); m.lathe([(.44,yt+.98),(.40,yt+1.3),(.20,yt+1.5)],n,caps=False); m.col(0xc8983c); m.ball(.34,(0,yt+1.75,0),10,8); star(m,(0,yt+2.95,0),1.05,.20); m.push((0,0,0),(0,math.pi/2,0)); star(m,(0,yt+2.95,0),1.05,.20); m.pop()
    if not lt:
        for i in range(4): a=TAU*(i+.5)/4; x,z=4.4*math.sin(a),4.4*math.cos(a); m.col(IR); m.push((x,0,z),(0,a+math.pi,0)); m.box((.34,.26,.30),(0,.14,0)); m.col(0xffeccc,NIGHT); m.quad((-.13,.12,.151),(.13,.12,.151),(.13,.25,.151),(-.13,.25,.151)); m.pop(); lamp(m,x*.72,2.4,z*.72,0xffe6bc,9,1.)
        lamp(m,0,yt-1.,1.4,0xffe6bc,9,.9); lamp(m,0,yt-1.,-1.4,0xffe6bc,9,.9)
        for t in(45,135,225,315): a=math.radians(t); prop(m,'prop_bench',7.3*math.sin(a),7.3*math.cos(a),a+math.pi,1.,.04)
    # the fountain, on the side of the bandstand
    fz=21.5; m.push((0,-.45,fz)); W=0x5fa8b8; ring(m,3.4,5.2,.04,N,0xa8644c); ring(m,5.1,5.4,.05,N,ST,'ashlar'); m.surf('ashlar',ST,1.2); m.lathe([(3.55,-.5),(3.55,.12),(3.42,.18),(3.42,.50)],N,caps=False); m.surf('limestone',CAP); m.lathe([(3.42,.50),(3.58,.54),(3.58,.66),(3.05,.66),(3.05,.30)],N,caps=False); m.col(W); ring_=N; m.lathe([(3.06,.46),(.02,.47)],N,caps=False)
    m.surf('limestone',CAP); m.lathe([(.75,.2),(.62,.7),(.34,.95),(.30,1.35),(.7,1.5),(1.55,1.72),(1.62,1.84),(1.40,1.80),(.32,1.76),(.24,2.4),(.5,2.52),(.86,2.66),(.90,2.76),(.72,2.72),(.18,2.70),(.12,3.1),(.22,3.2),(.20,3.35),(.02,3.5)],12 if lt else 26,caps=False); m.col(W); m.lathe([(1.42,1.79),(.3,1.80)],12 if lt else 26,caps=False); m.lathe([(.74,2.71),(.17,2.72)],10 if lt else 20,caps=False)
    if not lt:
        m.col(0xc4e8ee); [m.tube([(math.sin(a)*1.58,1.83,math.cos(a)*1.58),(math.sin(a)*1.82,1.62,math.cos(a)*1.82),(math.sin(a)*2.0,.47,math.cos(a)*2.0)],lambda t:.022+.022*t,n=4,caps=False) for a in np.linspace(0,TAU,17)[:-1]]; [m.tube([(math.sin(a)*.86,2.75,math.cos(a)*.86),(math.sin(a)*1.02,2.60,math.cos(a)*1.02),(math.sin(a)*1.14,1.80,math.cos(a)*1.14)],lambda t:.016+.016*t,n=4,caps=False) for a in np.linspace(0,TAU,11)[:-1]]; m.tube([(0,3.4,0),(0,4.0,0)],.03,5); [m.tube([(0,3.95,0),(math.sin(a)*.18,4.05,math.cos(a)*.18),(math.sin(a)*.42,3.5,math.cos(a)*.42),(math.sin(a)*.5,2.74,math.cos(a)*.5)],.016,4,caps=False) for a in np.linspace(0,TAU,7)[:-1]]
        sol(m,-3.4,3.4,-3.4,3.4,-.5,.64); lamp(m,0,1.4,2.2,0xaee8f0,8,.8); lamp(m,0,1.4,-2.2,0xaee8f0,8,.8); [prop(m,'prop_bench',4.7*math.sin(a),4.7*math.cos(a),a+math.pi,1.,.04) for a in(math.pi/2,-math.pi/2)]
    m.pop()
    # beds with live oaks: two by the fountain, a double row up the walk
    for s in(-1,1): bed(m,rect(4.6,7.6,s*9.2,20.5),.46 if s<0 else .52,(('tree_liveoak2',s*9.2,20.5,.55),),7+s,1+s)
    for j,z in enumerate((-17.5,-31.)):
        for s in(-1,1): bed(m,rect(2.9,9.6,s*3.35-1.1*j,z),.46,((('tree_crape' if 0 else 'tree_myrtle1' if (j+s)%2 else 'tree_myrtle2'),s*3.35-1.1*j,z-2.4,.95),('tree_magnolia' if 0 else 'tree_myrtle2',s*3.35-1.1*j,z+2.4,.9)),11+j*3+s,j*2+(s>0))
    if not lt:
        [prop(m,'prop_lamp_park',x,z,0,1.,0) for x,z in((-6.2,-10.6),(6.0,-10.6),(-.5,-24.3),(-7.2,12.),(7.2,12.),(-6.,29.),(6.,29.))]; [prop(m,'prop_planter',s*3.0,9.3,0,1.,0) for s in(-1,1)]; prop(m,'prop_popcorn',7.6,-5.8,-.8,1.,0); prop(m,'prop_trashcan',-7.9,6.4,0,1.,0)
    finish(m,reach=2.)
# ============================================================ THE SQUARE BEFORE THE CATHEDRAL: water that jumps out of the pavement, trees in beds one can sit on, two kiosks with tables, two sloping lawns
@land
def mainplaza():      # x runs from the cathedral's steps toward the river
    m=new('mainplaza'); lt=LITE[0]; GR=0x8f8a82; GL=0xc9c2b4; RED=0x9c5a42
    def slab_(x0,x1,z0,z1,y,layer,c,s_=1.4): m.surf(layer,c,1.); m.quad((x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0),uv=((x0/s_,-z1/s_),(x1/s_,-z1/s_),(x1/s_,-z0/s_),(x0/s_,-z0/s_)))
    # bands of brick across the stone, one broad walk from the doors of the church to the river
    slab_(-33.5,28,-3.1,3.1,.030,'brick',0xa8644c); [slab_(-33.5,28,z-.22,z+.22,.045,'ashlar',GL) for z in(-3.3,3.3)]
    for k in range(9): x=-31.5+k*7.2; [slab_(x-.25,x+.25,a,b,.032,'brick',0x7c4434) for a,b in((-25,-3.5),(3.5,25))] if not lt else None
    # ---- the water: a floor of dark granite, jets in five rows, lit from below
    X0,X1,Z=-22.,-6.,8.; slab_(X0,X1,-Z,Z,.052,'tilefloor',GR,1.6); [slab_(a,b,c,d,.056,'ashlar',GL) for a,b,c,d in((X0-.5,X1+.5,-Z-.5,-Z),(X0-.5,X1+.5,Z,Z+.5),(X0-.5,X0,-Z,Z),(X1,X1+.5,-Z,Z))]; W=(0xc4e8ee,0xd6f0f4)
    if not lt:
        sol(m,X0-.5,X1+.5,-Z-.5,Z+.5,-.5,.055,'floor'); R=random.Random(4)
        for i in range(5):
            for j in range(5):
                x=X0+2.+i*3.; z=-6.+j*3.; h=(1.5,2.1,2.7,2.1,1.5)[j]*(1.,.8,1.1,.8,1.)[i]; m.col(0x3a3f42); m.lathe([(.16,.05),(.16,.075),(.05,.08)],8,(x,0,z)); m.col(W[(i+j)%2]); m.tube([(x,.06,z),(x+.02,h*.6,z),(x,h,z)],lambda t:.045-.02*t,n=5,caps=False)
                for q in range(5): a=TAU*q/5+i; r=.30+.10*R.random(); m.tube([(x,h*.96,z),(x+math.sin(a)*r*.4,h+.10,z+math.cos(a)*r*.4),(x+math.sin(a)*r,h*.72,z+math.cos(a)*r),(x+math.sin(a)*r*1.25,h*.35,z+math.cos(a)*r*1.25)],lambda t:.022-.012*t,n=3,caps=False)
                m.col((0x7fd8ff,0xffd890,0x9af0c8)[(i+2*j)%3],NIGHT); m.lathe([(.26,.056),(.17,.058)],8,(x,0,z),caps=False)
        for x,z,c in((-19,-4,0x8adcff),(-19,4,0xffd890),(-14,0,0x9af0c8),(-9,-4,0xffd890),(-9,4,0x8adcff)): lamp(m,x,.9,z,c,7,.9)
    # ---- beds with trees on both sides of it, benches in between
    T=('tree_liveoak1','tree_elm1','tree_pecan1','tree_liveoak2','tree_pecan2','tree_elm2')
    for i,(x,s) in enumerate(((-24,-1),(-13,-1),(-2,-1),(-24,1),(-13,1),(-2,1))): bed(m,rect(7.4,4.4,x,s*15.6),.46,((T[i],x,s*15.6,.72 if 'oak' in T[i] else .8),),i*5+2,i)
    if not lt:
        [prop(m,'prop_bench',x,s*12.,0 if s<0 else math.pi,1.,.03) for x in(-18.5,-7.5) for s in(-1,1)]; [prop(m,'prop_lamp_park',x,s*18.9,0,1.,0) for x in(-29.5,-18.5,-7.5,3.4) for s in(-1,1)]; [prop(m,'prop_planter',x,s*4.4,0,1.1,.03) for x in(-31,-3.2,4.5) for s in(-1,1)]; [prop(m,'prop_trashcan',x,z,0,1.,0) for x,z in((-28.6,11.6),(3.2,-11.9))]
    # ---- two kiosks, tables, bulbs over them
    for s,txt,c1 in((-1,'COFFEE',0x2f6a5c),(1,'FRUIT & ICE',0xb04a34)):
        m.push((13.,0,s*9.2),(0,0 if s<0 else math.pi,0)); P=ccw(rect(4.6,3.4)); m.surf('planks',0xd8c4a0); walls(m,P,-.3,1.05); m.surf('limestone',CAP); molding(m,P,1.05,[(0,0),(.22,.02),(.22,.09),(-.3,.09)]); m.col(c1); [m.slab(q*2.2-.09,q*2.2+.09,0,2.9,z-.09,z+.09) for q in(-1,1) for z in(-1.6,1.6)]; m.surf('planks',0xe8dcc0); m.quad((-2.2,1.,-1.5),(2.2,1.,-1.5),(2.2,2.8,-1.5),(-2.2,2.8,-1.5)); m.quad((2.2,1.,-1.52),(-2.2,1.,-1.52),(-2.2,2.8,-1.52),(2.2,2.8,-1.52))
        m.col(CREAM); lid(m,P,2.8,False); m.surf('seam',c1); O=ccw(rect(6.6,5.4)); 
        for i in range(4): a,b=O[i],O[(i+1)%4]; m.quad((a[0],2.72,a[1]),(b[0],2.72,b[1]),(b[0]*.18,3.75,b[1]*.10),(a[0]*.18,3.75,a[1]*.10)); m.quad((b[0],2.72,b[1]),(a[0],2.72,a[1]),(a[0]*.18,3.70,a[1]*.10),(b[0]*.18,3.70,b[1]*.10))
        m.surf('seam',c1); m.box((1.2,.12,.56),(0,3.76,0)); m.col(CREAM); m.slab(-1.9,1.9,2.30,2.74,1.62,1.70); m.col(c1,SIGN); say(m,txt,(0,2.52,1.71),.30,'slab',max=3.5)
        if not lt:
            sol(m,-2.4,2.4,-1.8,1.8,0,2.9); m.col(0x8a9094); m.box((.62,.46,.42),(-1.3,1.38,-.7)); m.col(0xc8a060); m.box((.5,.34,.36),(1.25,1.31,-.8)); m.col(0xf0e8d8); [m.lathe([(.045,1.14),(.055,1.27)],6,(x,0,.9),caps=False) for x in(-.4,-.25,.5)]; m.col(0x24282c); m.box((1.5,.9,.04),(0,2.05,-1.44)); m.col(0xf0e8d8); [m.box((1.0-.2*(k%2),.03,.01),(-.1,2.35-.16*k,-1.41)) for k in range(5)]; m.col(0xffe6b8,NIGHT); m.box((3.4,.05,.14),(0,2.74,0)); lamp(m,0,2.4,1.2,0xffdca8,9,1.)
        m.pop()
    if not lt:
        for i,(x,z) in enumerate(((8.6,-5.6),(17.6,-5.4),(8.4,5.6),(17.6,5.8),(20.6,-9.6),(20.6,9.8),(6.6,-10.2),(6.6,10.4))):
            prop(m,'prop_umbrella',x,z,i*.7,1.,.0); [prop(m,'prop_patiochair',x+math.sin(a+i)*1.15,z+math.cos(a+i)*1.15,a+i+math.pi,1.,.0) for a in(.4,2.5,4.6)]
        for s in(-1,1):      # poles and bulbs
            PO=[(4.,s*4.2),(13.,s*4.2),(23.,s*4.2),(4.,s*13.4),(13.,s*13.6),(23.,s*13.4)]; 
            for x,z in PO: m.col(IR); m.lathe([(.12,-.3),(.10,.3),(.05,.4),(.045,4.3)],6,(x,0,z)); sol(m,x-.08,x+.08,z-.08,z+.08,-.3,4.3)
            for a,b in((0,4),(1,3),(1,5),(2,4),(0,1),(1,2)): A=np.array((PO[a][0],4.28,PO[a][1])); C=np.array((PO[b][0],4.28,PO[b][1])); P_=[A+(C-A)*j/12-np.array((0,.55*4*(j/12)*(1-j/12),0)) for j in range(13)]; m.col(0x1c1c1c); m.tube([tuple(p) for p in P_[::2]],.010,3,caps=False); [globe(m,p[0],p[1]-.07,p[2],.055) for p in P_[1:-1]]
            [lamp(m,x,3.6,s*8.6,0xffd48e,9,.8) for x in(8.,18.)]
    # ---- two lawns that rise in steps, to lie on and look at the towers
    for s in(-1,1):
        for k in range(3): z0,z1=sorted((s*(16.2+k*2.2),s*23.6)); P=rect(20.-k*.0,z1-z0,14.,(z0+z1)/2); y=.42*(k+1); Q=ccw(P); m.surf('ashlar',ST,1.2); walls(m,Q,y-.62 if k==0 else y-.42,y-.05); m.surf('limestone',CAP); molding(m,Q,y-.05,[(0,0),(.03,.05),(-.34,.05)]); m.surf('carpet',0x73994a); lid(m,off(Q,-.32),y-.02); sol(m,4.,24.,z0,z1,-.5,y,'step') if not lt else None; h0,h1=sorted((s*(15.82+k*2.2),s*(16.2+k*2.2))); m.surf('ashlar',ST,1.2) if not lt else None; m.slab(4.3,23.7,y-.62,y-.21,h0,h1) if not lt else None; sol(m,4.3,23.7,h0,h1,-.5,y-.21,'step') if not lt else None      # a half step before each, or nobody gets up
        if not lt: [prop(m,t,x,s*22.4,x,k,1.24) for t,x,k in(('tree_redbud',6.4,.8),('tree_liveoak3',14.,.55),('tree_redbud',21.6,.8))]; [prop(m,'tree_sage' if i%2 else 'tree_lantana',4.9+i*1.55,s*23.1,i,.7,1.24) for i in range(12) if abs(4.9+i*1.55-14)>1.2]
    finish(m,reach=2.)
if __name__=='__main__':
    for n in sys.argv[1:] or list(L):
        for LITE[0] in(0,1): L[n]()
