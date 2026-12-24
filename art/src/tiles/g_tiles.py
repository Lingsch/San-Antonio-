# the squares of ground themselves (see g_bake.py). Colours are what the screen shows; the land's own colour is laid over them in the game.
from g_bake import *
def at(f,S): return lambda x,y:float(np.asarray(f(np.array([x/S+.5]),np.array([y/S+.5]))).ravel()[0])
def grass(res):         # a meadow, 4 m: grass growing in tufts, each one falling outward from its own middle, light on the tips and dark between
    T=Tile(4);r=random.Random(1);R=np.random.RandomState(1);S=4;Z=lambda u,v:fbm(u,v,6,3,2)*.06-.03
    T.ground(Z,lambda u,v,z:H(0x2a4a20)[None,None]*(.85+.4*fbm(u,v,14,5,2)[...,None]),400);zz=at(Z,S)
    A=[H(0x3a6e26),H(0x437a2a),H(0x35662a),H(0x4c842c)];B=[H(0x9ad04c),H(0x88c448),H(0x78ba50),H(0xaed85c),H(0xc0dc74)];O=cells(S,150,11,2);r.shuffle(O)
    for i,o in enumerate(O):
        c=o.mean(0);rad=np.linalg.norm(o-c,axis=1).mean();k=r.randrange(4);tone=r.uniform(.90,1.10);hue=r.randrange(4);n=int(46+190*rad);spin=r.uniform(-.5,.5);z0=zz(*c)+r.uniform(0,.03)
        for j in range(n):
            t=(j+.5)/n;a=j*2.39996+R.normal(0,.22);q=rad*.55*(1-t)**.8;L=(.62+.75*rad)*lerp(.50,.34,t)*R.uniform(.8,1.2);w=R.uniform(.030,.050)*lerp(1,.8,t);x,y=c[0]+q*math.cos(a),c[1]+q*math.sin(a);u=R.rand();c0=A[(k+(u<.2))%4]*tone*lerp(.80,1.05,t);c1=B[(hue+(u>.72)+(u>.93))%5]*tone*lerp(.84,1.08,t)*R.uniform(.93,1.06)
            blade(T,x,y,z0+.05*t,a+spin*(.4+R.rand()*.6),L,w,lerp(.965,.80,t)*R.uniform(.96,1.0),c0,c1,5,.35)
    for i in range(16):
        x,y=(r.random()-.5)*S,(r.random()-.5)*S
        for j in range(r.randrange(3,8)):
            px,py=x+r.gauss(0,.09),y+r.gauss(0,.09);z=.17+r.random()*.04;a=r.uniform(0,TAU);q=r.uniform(.034,.048);c=H((0x6cb44e,0x5ca452,0x7ec05a)[j%3])*r.uniform(.92,1.08)
            for k in range(3):b=a+k*TAU/3;leaf(T,px+math.cos(b)*q*.62,py+math.sin(b)*q*.62,z,b,q*1.25,q*1.15,c,.1)
    T.build();shoot(T,'grass',-.04,.26,res,(32,14,8),(.30,.20),.0)
def dirt(res):          # a trodden path, 4 m: packed earth, dried cracks here and there, small stones let into it, a little straw
    T=Tile(4);r=random.Random(2);S=4
    def crk(u,v):
        w=fbm(u,v,8,9,3)*.05;f1,f2,_=worley(u+w,v+w*.7,15,12);return (1-ss(.0,.060,f2-f1))*ss(.57,.68,fbm(u,v,5,14,2))
    Z=lambda u,v:.050*fbm(u,v,4,1,3)+.022*fbm(u,v,14,5,3)-.014*crk(u,v)
    def col(u,v,z):
        a=fbm(u,v,7,51,3)[...,None];b=fbm(u,v,22,61,3)[...,None];return lerp(lerp(H(0xa0764c),H(0xbd9060),ss(.35,.65,a)),H(0xd8b482),ss(.58,.72,fbm(u,v,10,71,3))[...,None]*.7)*(.86+.28*b)*(1-.24*crk(u,v)[...,None])
    T.ground(Z,col,900);zz=at(Z,S);dd=at(lambda u,v:fbm(u,v,7,71,2),S)
    for i in range(760):
        x,y=(r.random()-.5)*S,(r.random()-.5)*S
        if r.random()>float(ss(.40,.62,dd(x,y)))+.14:continue
        s=.013+.046*r.random()**3.4;pebble(T,x,y,zz(x,y)+s*.04,s,H((0xb8a890,0xa89c90,0xc8b498,0x968a7e,0xd0c4ac,0xb0906e)[i%6])*r.uniform(.88,1.06),i,.52,2 if s>.024 else 1)
    for i in range(80):x,y,a=(r.random()-.5)*S,(r.random()-.5)*S,r.uniform(0,TAU);blade(T,x,y,zz(x,y)+.006,a,r.uniform(.08,.2),.009,.995,H(0xa88c50),H(0xe0c888),3,.1)
    for i in range(26):      # small weeds that nobody has trodden on yet
        x,y=(r.random()-.5)*S,(r.random()-.5)*S
        for j in range(r.randrange(5,12)):a=r.uniform(0,TAU);blade(T,x+math.cos(a)*.012,y+math.sin(a)*.012,zz(x,y)+.002,a,r.uniform(.05,.12),.014,r.uniform(.5,.9),H(0x4a7a2c),H(0x9cc856),3,.3)
    T.build();shoot(T,'dirt',-.03,.10,res,(40,14,8),(.42,.16),.08)
def moss_joints(T,S,n,seed,z,th=.52,cc=(0x3e6a26,0x8abc48),L=(.03,.075)):
    R=np.random.RandomState(seed)
    for i in range(n):
        u,v=R.rand(2)
        if float(fbm(np.array([u]),np.array([v]),6,8,2)[0])<th:continue
        blade(T,(u-.5)*S,(v-.5)*S,z,R.uniform(0,TAU),R.uniform(*L),.014,R.uniform(.3,.8),H(cc[0]),H(cc[1]),2,.3)
def cobble(res):        # Halwick, 4 m: worn stones fitted to each other, sand and moss in the joints
    T=Tile(4);r=random.Random(3);S=4;T.ground(lambda u,v:.020*fbm(u,v,10,2,3),lambda u,v,z:lerp(H(0x7a6a54),H(0x5a7638),ss(.46,.60,fbm(u,v,6,8,2))[...,None])*(.75+.5*fbm(u,v,30,4,2)[...,None]),560)
    tones=(0xbdb6a8,0xaea89f,0xc8bfaa,0xa3a3a8,0xb6aa92,0xccc6b6,0xaa9d8e,0xbfb8b0)
    for i,o in enumerate(cells(S,118,4,4)):
        P=fit(o,.013,.055)
        if P is None:continue
        slab(T,P,-.02,.092+r.uniform(-.014,.014),H(tones[r.randrange(8)])*r.uniform(.90,1.06),.052,i,.024,(r.uniform(-.06,.06),r.uniform(-.06,.06)),.010,.05,0,.18)
    moss_joints(T,S,2200,5,.014,.50);T.build();shoot(T,'cobble',-.02,.14,res,(40,14,8),(.28,.14),.12)
def rects(n,seed,sizes):        # an n by n board filled with oblongs of whole squares, wrapping round
    r=random.Random(seed);B=-np.ones((n,n),int);out=[]
    for j in range(n):
        for i in range(n):
            if B[i,j]>=0:continue
            for w,h in sorted(sizes,key=lambda q:r.random()-.10*q[0]*q[1]):
                if all(B[(i+a)%n,(j+b)%n]<0 for a in range(w) for b in range(h)):
                    for a in range(w):
                        for b in range(h):B[(i+a)%n,(j+b)%n]=len(out)
                    out.append((i,j,w,h));break
    return out
def slabs(res):         # Saltmarrow, 5 m: broad flags of pale stone, no two rows alike, some cracked across
    S=5;T=Tile(S);r=random.Random(4);T.ground(lambda u,v:.018*fbm(u,v,10,2,3),lambda u,v,z:lerp(H(0x6c6a66),H(0x64764e),ss(.52,.64,fbm(u,v,6,8,2))[...,None])*(.75+.5*fbm(u,v,30,4,2)[...,None]),560)
    tones=(0xc9cdd4,0xbcc2cc,0xd6d4cc,0xb2b8c4,0xc6c2b8,0xdcdcd8,0xaeb6c0);U=S/10;k=0
    for i,j,w,h in rects(10,9,((3,2),(2,2),(2,1),(1,2),(2,3),(1,1))):
        x0,y0,x1,y1=i*U-S/2,j*U-S/2,(i+w)*U-S/2,(j+h)*U-S/2;c=H(tones[r.randrange(7)])*r.uniform(.92,1.05);z=.075+r.uniform(-.010,.010);Q=[[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]]
        if w*h>=4 and r.random()<.42:          # broken in two
            if w>=h:a,b=x0+(x1-x0)*r.uniform(.3,.7),x0+(x1-x0)*r.uniform(.3,.7);m=((a+b)/2+r.uniform(-.09,.09),(y0+y1)/2);Q=[[(x0,y0),(a,y0),m,(b,y1),(x0,y1)],[(a,y0),(x1,y0),(x1,y1),(b,y1),m]]
            else:a,b=y0+(y1-y0)*r.uniform(.3,.7),y0+(y1-y0)*r.uniform(.3,.7);m=((x0+x1)/2,(a+b)/2+r.uniform(-.09,.09));Q=[[(x0,y0),(x1,y0),(x1,b),m,(x0,a)],[(x0,a),m,(x1,b),(x1,y1),(x0,y1)]]
        for P in Q:
            k+=1;P=fit(P,.012 if len(Q)==1 else .006,.020)
            if P is not None:slab(T,P,-.02,z+r.uniform(-.006,.006),c,.026,k,.003,(r.uniform(-.018,.018),r.uniform(-.018,.018)),.006,.05,1.0,.14)
    moss_joints(T,S,1500,6,.012,.56,(0x4a6a3a,0x90b060),(.03,.06));T.build();shoot(T,'slabs',-.02,.11,res,(40,14,8),(.30,.12),.12)
def plaza(res):         # Itzala, 4 m: square stones a metre across, sun and step cut into them by turns, moss creeping in
    S=4;T=Tile(S);r=random.Random(5);T.ground(lambda u,v:.02*fbm(u,v,10,2,3),lambda u,v,z:H(0x4c7034)[None,None]*(.7+.6*fbm(u,v,30,4,2)[...,None]),400);n=110
    g=np.linspace(-.5,.5,n+1);X,Y=np.meshgrid(g,g,indexing='ij');rr=np.hypot(X,Y);th=np.arctan2(Y,X);ed=.5-np.maximum(abs(X),abs(Y));i=np.arange((n+1)**2).reshape(n+1,n+1);F=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
    line=lambda d,w:1-ss(w*.45,w,abs(d))
    def sun(X,Y,rr,th):p=line(rr-.31,.022)+line(rr-.10,.020)+line(((th*12/TAU+.5)%1-.5)*rr*TAU/12,.014)*(rr>.13)*(rr<.29);return np.clip(p,0,1)
    def step(X,Y,rr,th):
        a=np.maximum(abs(X),abs(Y));p=line(a-.36,.020);q=np.floor((abs(X)+.02)/.09);p=p+line(abs(Y)-.30+q*.075,.018)*(abs(X)<.33)*(abs(Y)<.33)+line((abs(X)+.02)%.09-.0,.010)*(abs(abs(Y)-.30+q*.075-.0375)<.045)*(abs(X)<.33)*(abs(X)>.03);return np.clip(p,0,1)
    for a in range(4):
        for b in range(4):
            k=a*4+b;cx,cy=a-1.5,b-1.5;t=r.randrange(4);x,y=(X,Y) if t==0 else (Y,-X) if t==1 else (-X,-Y) if t==2 else (-Y,X);o=V3((k*7.3,k*3.1,0));N=np.array([[MN.noise(V3((p*3,q*3,0))+o)*.6+MN.noise(V3((p*11,q*11,0))+o)*.4 for q in g] for p in g]);wear=np.array([[MN.noise(V3((p*2.4,q*2.4,9))+o) for q in g] for p in g])
            m=(sun if (a+b)%2 else step)(x,y,rr,th)*ss(-.42,.05,wear)*(ed>.06);cut=0
            if r.random()<.45:c0=r.choice(((.5,.5),(-.5,.5),(.5,-.5),(-.5,-.5)));cut=ss(0,.05,r.uniform(.16,.30)-(abs(X-c0[0])+abs(Y-c0[1])+.05*N*3))
            z=.10+.006*N-.030*m-.085*(1-ss(.006,.050,ed))-.13*cut+r.uniform(-.006,.006)+X*r.uniform(-.012,.012);z=np.where(ed<.010,-.03,z);c=H((0xb0b49a,0xa6ac96,0xbab8a0,0x9ea68c)[k%4])[None,None]*(1+.22*N)[...,None]*(1-.36*m)[...,None];ms=ss(.02,.35,wear+.25*(1-ss(.0,.16,ed))-.05)[...,None];c=lerp(c,H(0x6f9444)*(1+.4*N)[...,None],ms*.75)
            T.add(np.stack([X*.985+cx,Y*.985+cy,z],-1).reshape(-1,3),F,c.reshape(-1,3))
    moss_joints(T,S,3400,7,.015,.30,(0x3a6a24,0x8cc048),(.05,.11));T.build();shoot(T,'plaza',-.03,.16,res,(40,14,8),(.28,.14),.10)
def hexes(res):         # Cragholm, 4 m: the heads of basalt columns, cinders in the cracks
    S=4;T=Tile(S);r=random.Random(6);T.ground(lambda u,v:.02*fbm(u,v,10,2,3),lambda u,v,z:H(0x4a2a1c)[None,None]*(.7+.6*fbm(u,v,30,4,2)[...,None]),400)
    from scipy.spatial import Voronoi
    n=6;P=np.array([((i+(j%2)*.5+r.uniform(-.09,.09))*S/n,(j+r.uniform(-.09,.09))*S/n) for j in range(n) for i in range(n)]);Q=np.concatenate([P+np.array([a,b])*S for a in(0,-1,1) for b in(0,-1,1)]);v=Voronoi(Q);k=0
    for i in range(len(P)):
        o=v.vertices[v.regions[v.point_region[i]]]-S/2;c=o.mean(0);o=o[np.argsort(np.arctan2(o[:,1]-c[1],o[:,0]-c[0]))];q=fit(o,.015,.030);tone=H((0x5c5c66,0x52525c,0x666670,0x4c4c58)[r.randrange(4)])*r.uniform(.92,1.08);slab(T,q,-.05,.095+r.uniform(-.028,.022),tone,.034,i,-.012,(r.uniform(-.05,.05),r.uniform(-.05,.05)),.009,.05,.6,.20)
    for i in range(500):x,y=(r.random()-.5)*S,(r.random()-.5)*S;s=.010+.016*r.random()**2;pebble(T,x,y,.012+(.09 if r.random()<.10 else 0),s,H((0x3a3032,0x7a4a34,0x2c2628,0xa05a34)[i%4]),i,.8,1,.4)
    T.build();shoot(T,'hexes',-.05,.14,res,(40,14,8),(.26,.16),.14)
def sand(res):          # the beach, 4 m: ripples, a shell or two, small pebbles
    S=4;T=Tile(S);r=random.Random(7)
    def Z(u,v):w=fbm(u,v,3,3,3)*2.2+fbm(u,v,9,6,2)*.5;q=np.sin(TAU*(15*v+w));return .012*(q*.5+.5)**.8*(.5+.8*fbm(u,v,4,8,2))+.030*fbm(u,v,4,1,3)+.003*tnoise(u,v,120,4)
    T.ground(Z,lambda u,v,z:lerp(H(0xe2cc96),H(0xf4e6ba),ss(.02,.045,z)[...,None])*(.92+.16*fbm(u,v,40,5,2)[...,None]),900);zz=at(Z,S)
    for i in range(150):x,y=(r.random()-.5)*S,(r.random()-.5)*S;s=.008+.020*r.random()**3;pebble(T,x,y,zz(x,y),s,H((0xc8b8a0,0xa8a098,0xe8dcc8,0xb89a80)[i%4]),i,.5,1)
    for i in range(16):
        x,y,a=(r.random()-.5)*S,(r.random()-.5)*S,r.uniform(0,TAU);q=r.uniform(.026,.044);V=[];C=[];z=zz(x,y);m=11
        for t in(0,.5,1):
            for k in range(m):b=a+(k/(m-1)-.5)*2.2;V.append((x+math.cos(b)*q*t,y+math.sin(b)*q*t,z+.004+.016*math.sin(math.pi*min(1,t*.9+.05))*(1 if k%2 else .6)));C.append(H((0xf0c8b4,0xf4e8dc,0xe0a898)[i%3])*(1.02 if k%2 else .86))
        T.add(V,[(j*m+k,(j+1)*m+k,(j+1)*m+k+1,j*m+k+1) for j in range(2) for k in range(m-1)],C)
    T.build();shoot(T,'sand',-.01,.08,res,(32,14,8),(.55,.10),.06)
def redearth(res):      # the Red Reach, 5 m: clay dried into plates that curl at the edges, grit and small stones
    S=5;T=Tile(S);r=random.Random(8)
    def f(u,v):w=(fbm(u,v,7,9,3)-.5)*.055;f1,f2,i=worley(u+w,v-w,9,12,.85);g1,g2,k=worley(u-w*.6,v+w*.8,27,17);return f2-f1,i,g2-g1,k
    on=lambda u,v:ss(.40,.56,fbm(u,v,4,33,2))
    def Z(u,v):e,i,g,k=f(u,v);o=on(u,v);p=ss(.0,.10,e);return .035*fbm(u,v,4,1,3)+o*(.036*p+.012*(1-ss(.06,.26,e))*p+.010*(i-.5)-.010*(1-ss(0,.10,g)))+(1-o)*.030+.006*fbm(u,v,30,6,2)
    def col(u,v,z):e,i,g,k=f(u,v);o=on(u,v)[...,None];c=lerp(lerp(H(0xc27848),H(0xda9460),i[...,None]),H(0xe2a872),(1-o)*.8);return c*(.84+.30*fbm(u,v,16,5,3)[...,None])*(1-o*.55*(1-ss(0,.08,e))[...,None])*(1-o*.22*(1-ss(0,.09,g))[...,None])
    T.ground(Z,col,1000);zz=at(Z,S)
    for i in range(520):x,y=(r.random()-.5)*S,(r.random()-.5)*S;s=.011+.045*r.random()**4;pebble(T,x,y,zz(x,y)+s*.05,s,H((0xb86a44,0xd8a478,0x9a5a3e,0xc88a60)[i%4])*r.uniform(.9,1.1),i,.6,2 if s>.024 else 1)
    T.build();shoot(T,'redearth',-.01,.13,res,(40,14,8),(.36,.16),.10)
def litter(res):        # the floor of a wood, 4 m: moss, fallen leaves, twigs, a root or two
    S=4;T=Tile(S);r=random.Random(9);R=np.random.RandomState(9);Z=lambda u,v:.07*fbm(u,v,5,1,3)+.015*fbm(u,v,24,4,2)
    T.ground(Z,lambda u,v,z:lerp(H(0x5a4a2c),H(0x55803a),ss(.40,.58,fbm(u,v,7,6,3))[...,None])*(.72+.56*fbm(u,v,36,5,2)[...,None]),640);zz=at(Z,S);mo=at(lambda u,v:fbm(u,v,7,6,3),S)
    for i in range(5200):
        x,y=(R.rand()-.5)*S,(R.rand()-.5)*S
        if mo(x,y)<.50:continue
        blade(T,x,y,zz(x,y),R.uniform(0,TAU),R.uniform(.04,.10),R.uniform(.012,.020),R.uniform(.3,.8),H(0x3c6a28),H((0x8cc050,0x7ab04c,0xa4cc60)[i%3])*R.uniform(.85,1.1),2,.3)
    for i in range(1000):
        x,y=(R.rand()-.5)*S,(R.rand()-.5)*S;q=R.uniform(.05,.12);leaf(T,x,y,zz(x,y)+.012+.05*R.rand()**2,R.uniform(0,TAU),q,q*R.uniform(.4,.62),H((0xa87a3a,0xc0924a,0x8a6a34,0x6f8c3c,0xb8693a,0x94803e,0x7a9a48)[R.randint(7)])*R.uniform(.82,1.10),R.uniform(.1,1.6))
    for i in range(46):
        x,y,a=(r.random()-.5)*S,(r.random()-.5)*S,r.uniform(0,TAU);L=r.uniform(.16,.5);w=r.uniform(.006,.013);m=6;V=[];C=[]
        for j in range(m+1):
            t=j/m;p=np.array([x+math.cos(a)*L*(t-.5)-math.sin(a)*.05*L*math.sin(t*5),y+math.sin(a)*L*(t-.5)+math.cos(a)*.05*L*math.sin(t*5)]);b=zz(*p)+.022
            for k in range(6):q=TAU*k/6;V.append((p[0]-math.sin(a)*w*(1-.5*t)*math.cos(q),p[1]+math.cos(a)*w*(1-.5*t)*math.cos(q),b+w*math.sin(q)));C.append(H(0x7a5a3a)*(.75+.4*max(0,math.sin(q))))
        T.add(V,[(j*6+k,j*6+(k+1)%6,(j+1)*6+(k+1)%6,(j+1)*6+k) for j in range(m) for k in range(6)],C)
    T.build();shoot(T,'litter',-.01,.18,res,(40,14,8),(.28,.14),.0)
def ash(res):           # the Cinderlands, 5 m: a dark crust, broken into plates and strewn with cinders
    S=5;T=Tile(S);r=random.Random(10)
    def f(u,v):w=(fbm(u,v,6,9,4)-.5)*.09;f1,f2,i=worley(u+w,v-w,6,22,.9);g1,g2,k=worley(u-w,v+w*.7,19,27);return f2-f1,i,g2-g1,k
    def Z(u,v):e,i,g,k=f(u,v);return .05*fbm(u,v,5,1,4)+.045*ss(0,.09,e)+.016*(i-.5)+.014*ss(0,.12,g)+.012*fbm(u,v,34,6,2)
    def col(u,v,z):e,i,g,k=f(u,v);return lerp(H(0x706a6c),H(0x8c8484),i[...,None])*(.76+.48*fbm(u,v,18,5,3)[...,None])*(1-.62*(1-ss(0,.07,e))[...,None])*(1-.26*(1-ss(0,.10,g))[...,None])
    T.ground(Z,col,1000);zz=at(Z,S)
    for i in range(900):x,y=(r.random()-.5)*S,(r.random()-.5)*S;s=.010+.042*r.random()**4;pebble(T,x,y,zz(x,y)+s*.1,s,H((0x5a5456,0x8a8284,0x443e42,0xa09a98,0x7a5a50)[i%5])*r.uniform(.9,1.1),i,.8,2 if s>.026 else 1,.42)
    T.build();shoot(T,'ash',-.01,.17,res,(40,14,8),(.30,.18),.12)
def facets(u,v,nx,ny,seed,slope=.9,k=1.0):      # stone as a mason's hammer or the frost leaves it: the highest of many leaning planes, each holding only near its own middle. Gives the height, how near the next plane is, and which plane it is
    r=np.random.RandomState(seed);J=(r.rand(nx,ny,2)-.5)*.9+.5;O=r.rand(nx,ny);G=(r.rand(nx,ny,2)-.5)*2*slope;ID=r.rand(nx,ny);x,y=np.asarray(u)*nx,np.asarray(v)*ny;i,j=np.floor(x).astype(int),np.floor(y).astype(int);h1=np.full(x.shape,-9.);h2=np.full(x.shape,-9.);id_=np.zeros(x.shape)
    for a in range(-2,3):
        for b in range(-2,3):
            ii,jj=(i+a)%nx,(j+b)%ny;dx=x-(i+a+J[ii,jj,0]);dy=y-(j+b+J[ii,jj,1]);h=O[ii,jj]*.55+G[ii,jj,0]*dx+G[ii,jj,1]*dy-k*(dx*dx+dy*dy);c=h>h1;h2=np.where(c,h1,np.maximum(h2,h));id_=np.where(c,ID[ii,jj],id_);h1=np.where(c,h,h1)
    return h1,h1-h2,id_
def rock(res):          # a cliff, 6 m each way, seen straight on: great blocks shouldering out of it, split and chipped, ledges, and the stains rain has left
    S=6;T=Tile(S)
    def f(u,v):
        w1=fbm(u,v,5,9,3)-.5;w2=fbm(u,v,5,19,3)-.5;a,ea,ia=facets(u+w1*.05,v+w2*.05,4,7,3,.95,.95);b,eb,ib=facets(u+w2*.03,v+w1*.03,10,17,5,1.25,1.0);L=v*5+w1*1.3;t=L-np.floor(L);m=fbm(u,v,5,51,3);return a,ea/(.70+1.1*m),ia,b,eb/.62,ib,t,ss(.40,.62,fbm(u,v,4,52,2))      # a split grows shallow before it ends, not thin
    def Z(u,v):
        a,ea,ia,b,eb,ib,t,sb=f(u,v);led=ss(0,.16,t)*(1-t*.75)*(1-ss(.955,1,t));return .36*np.clip(a+.3,0,1.2)+.105*b+.11*led-.026*(1-ss(0,.07,ea))-.011*sb*(1-ss(0,.07,eb))+.10*fbm(u,v,3,31,3)+.016*fbm(u,v,36,7,3)
    def col(u,v,z):
        a,ea,ia,b,eb,ib,t,sb=f(u,v);st=tnoise(u+.02*fbm(u,v,6,3,2),np.full(np.shape(u),.31),26,77)*.6+tnoise(u,np.full(np.shape(u),.77),61,78)*.4;run=ss(.52,.80,st)*ss(.35,.65,fbm(u,v,4,41,2))
        return lerp(H(0x9a9ca2),H(0xc4c3c0),(.55*ia+.45*ib)[...,None])*(.86+.28*fbm(u,v,12,5,4)[...,None])*(1-.20*(1-ss(0,.06,ea))[...,None])*(1-.11*sb*(1-ss(0,.06,eb)))[...,None]*(1-.20*run)[...,None]
    T.ground(Z,col,1150,soft=True);T.build();shoot(T,'rock',0,.75,res,(40,14,8),(.34,.40),.22)
