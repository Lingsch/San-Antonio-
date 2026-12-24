# the floors of the places underground, each a square that repeats (see g_bake.py): colours are the stone's own; torches do the rest
from g_bake import *
from g_tiles import at, moss_joints, rects, facets
def rows(S,seed,hs,ws):        # courses of stones across the square: heights that add up to S, and in each course lengths that do too, never two joints in line
    r=random.Random(seed);out=[];h=[];
    while True:
        h=[r.uniform(*hs) for _ in range(int(S/((hs[0]+hs[1])/2)+.5))]
        if abs(sum(h)/S-1)<.12:break
    k=S/sum(h);y=-S/2;last=[]
    for a in h:
        a*=k
        for _ in range(200):
            w=[r.uniform(*ws) for _ in range(max(2,int(S/((ws[0]+ws[1])/2)+.5+r.uniform(-.6,.6))))];q=S/sum(w);x=-S/2+r.uniform(0,S);e=[]
            for b in w:e.append((x,b*q));x+=b*q
            if all(min(abs((p-l+S/2)%S-S/2) for l in last)>.12 for p,_ in e) if last else True:break
        last=[p for p,_ in e];out+=[(p,y,b,a) for p,b in e];y+=a
    return out
def grit(T,S,n,seed,z,tones,s0=.006,s1=.02,where=None):
    r=random.Random(seed)
    for i in range(n):
        x,y=(r.random()-.5)*S,(r.random()-.5)*S
        if where and r.random()>where(x,y):continue
        s=s0+(s1-s0)*r.random()**3;pebble(T,x,y,z(x,y) if callable(z) else z,s,H(tones[r.randrange(len(tones))])*r.uniform(.85,1.1),i,.6,1,.35)
def crack(P,r):        # a stone broken across: two outlines
    c=P.mean(0);a=r.uniform(0,math.pi);n=np.array([-math.sin(a),math.cos(a)]);from_=lambda q:(q-c)@n
    from shapely.geometry import Polygon,LineString
    from shapely.ops import split
    L=3;d=np.array([math.cos(a),math.sin(a)]);pts=[c-d*L]+[c+d*t+n*r.uniform(-.05,.05) for t in(-.35,-.15,0,.15,.35)]+[c+d*L]
    g=split(Polygon(P),LineString(pts));return [np.array(q.exterior.coords)[:-1] for q in g.geoms if q.area>.004]
def flags(res):         # an old stone floor, 4 m: long flags in courses, worn hollow by feet, cracked, sunk, two of them gone
    S=4;T=Tile(S);r=random.Random(21);Z=lambda u,v:.020*fbm(u,v,9,2,3)-.004
    T.ground(Z,lambda u,v,z:lerp(H(0x4a4036),H(0x6a5c4a),fbm(u,v,14,4,3)[...,None])*(.7+.6*fbm(u,v,40,5,2)[...,None]),560);zz=at(Z,S)
    tones=(0x9a948a,0x8c8a88,0xa69c8c,0x86888e,0xa29a92,0x928878,0xaca698);R=rows(S,33,(.46,.78),(.52,1.18));gone=set(r.sample(range(len(R)),2))
    for i,(x,y,w,h) in enumerate(R):
        c=H(tones[r.randrange(7)])*r.uniform(.88,1.06);z=.085+r.uniform(-.014,.010);P=np.array([(x,y),(x+w,y),(x+w,y+h),(x,y+h)])
        if i in gone:
            for k in range(7):a,b=x+r.uniform(.12,.88)*w,y+r.uniform(.15,.85)*h;pebble(T,a,b,.03,r.uniform(.035,.085),c*r.uniform(.8,1.05),i*9+k,.5,2,.35)
            continue
        Q=[P] if r.random()>.30 else crack(P,r)
        for k,q in enumerate(Q):
            if r.random()<.22:      # a corner knocked off
                j=r.randrange(len(q));a,b,d=q[j-1],q[j],q[(j+1)%len(q)];t=r.uniform(.07,.17);q=np.insert(np.delete(q,j,0),j,[b+(a-b)/np.linalg.norm(a-b)*t,b+(d-b)/np.linalg.norm(d-b)*t*r.uniform(.6,1.4)],0)
            q=fit(q,.011 if len(Q)==1 else .006,.022)
            if q is not None:slab(T,q,-.02,z+r.uniform(-.006,.004)*(len(Q)>1),c,.030,i*7+k,-.010,(r.uniform(-.022,.022),r.uniform(-.022,.022)),.009,.05,1.0,.20)
    grit(T,S,900,5,lambda x,y:zz(x,y)+.006,(0x8a8074,0x6e665c,0xa09684,0x5a5248),.006,.022);grit(T,S,120,6,.088,(0x8a8074,0x6e665c,0xa09684),.006,.016);moss_joints(T,S,700,7,.016,.60,(0x3a4a24,0x7a9048),(.03,.06))
    T.build();shoot(T,'flags',-.02,.12,res,(40,14,8),(.22,.16),.16)
def cavern(res):        # the floor of a mine, 5 m: bare rock trodden level, gravel in the dips, dust over all
    S=5;T=Tile(S)
    def f(u,v):
        w1=fbm(u,v,5,9,3)-.5;w2=fbm(u,v,5,19,3)-.5;a,ea,ia=facets(u+w1*.06,v+w2*.06,5,5,13,.7,.8);b,eb,ib=facets(u+w2*.03,v+w1*.03,15,15,15,1.1,1.0);return a,ea,ia,b,eb,ib
    fl=lambda u,v:ss(.44,.60,fbm(u,v,4,61,3))
    def Z(u,v):a,ea,ia,b,eb,ib=f(u,v);o=fl(u,v);return (1-o)*(.085*np.clip(a+.3,0,1)+.030*b-.012*(1-ss(0,.08,ea)))+o*.040+.030*fbm(u,v,4,31,3)+.006*fbm(u,v,40,7,2)
    def col(u,v,z):a,ea,ia,b,eb,ib=f(u,v);o=fl(u,v)[...,None];k=lerp(H(0x7a6c5e),H(0xa08f7c),(.5*ia+.5*ib)[...,None])*(1-.22*(1-ss(0,.07,ea))[...,None]);return lerp(k,H(0x94806a),o*.85)*(.78+.44*fbm(u,v,16,5,4)[...,None])
    T.ground(Z,col,1000);zz=at(Z,S);d=at(fl,S);grit(T,S,1500,3,lambda x,y:zz(x,y)+.002,(0x8a7a68,0x6a5e52,0xa8967e,0x5c5650,0x7c7068),.008,.050,lambda x,y:.12+.88*d(x,y));T.build();shoot(T,'cavern',-.01,.17,res,(40,14,8),(.24,.20),.16)
def tomb(res):          # the floor of a crypt, 4 m: dark stones set cornerwise with a pale one at every crossing, bone dust in the joints
    S=4;T=Tile(S);r=random.Random(23);Z=lambda u,v:.014*fbm(u,v,10,2,3);T.ground(Z,lambda u,v,z:H(0x8a8478)[None,None]*(.6+.6*fbm(u,v,34,4,2)[...,None]),420);n=4;U=S/n;A=(0x6c7080,0x747684,0x62667a,0x7c7a86);B=(0xb8b2a4,0xaaa598,0xc4bcaa);g=.125;h=U/2;k=0
    for i in range(n):
        for j in range(n):
            for hx in(0,.5):
                x,y=(i+hx)*U-S/2+U/4,(j+hx)*U-S/2+U/4;P=np.array([(x+h-g,y-g),(x+h-g,y+g),(x+g,y+h-g),(x-g,y+h-g),(x-h+g,y+g),(x-h+g,y-g),(x-g,y-h+g),(x+g,y-h+g)]);c=H(A[r.randrange(4)])*r.uniform(.88,1.08)
                for q in([P] if r.random()>.28 else crack(P,r)):
                    k+=1;q=fit(q,.008,.012)
                    if q is not None:slab(T,q,-.02,.070+r.uniform(-.010,.008),c,.020,k,-.004,(r.uniform(-.02,.02),r.uniform(-.02,.02)),.005,.05,.8,.20)
                x,y=(i+.5-hx)*U-S/2+U/4,(j+hx)*U-S/2+U/4
                if r.random()<.05:continue
                k+=1;q=fit([(x+g,y+g),(x-g,y+g),(x-g,y-g),(x+g,y-g)],.009,.012);slab(T,q,-.02,.074+r.uniform(-.008,.008),H(B[r.randrange(3)])*r.uniform(.9,1.06),.016,900+k,0,(r.uniform(-.02,.02),r.uniform(-.02,.02)),.004,.05,.8,.16)
    grit(T,S,1000,5,.012,(0xc8c0ac,0xa8a090,0x8a8478),.004,.014);grit(T,S,160,8,.074,(0xd0c8b4,0xb4ac9a),.005,.013);T.build();shoot(T,'tomb',-.02,.10,res,(40,14,8),(.24,.14),.14)
def marble(res):        # the White's halls, 4 m: broad pale squares, a line of brass let in between, sand blown into the corners
    S=4;T=Tile(S);r=random.Random(24);T.ground(lambda u,v:.010*fbm(u,v,10,2,3)+.030,lambda u,v,z:H(0xb09050)[None,None]*(.8+.4*fbm(u,v,30,4,2)[...,None]),420);n=3;U=S/n
    def add(P,c,z,s):
        q=fit(P,.010,.010)
        if q is not None:slab(T,q,-.02,z,c,.014,s,-.003,(r.uniform(-.010,.010),r.uniform(-.010,.010)),.004,.045,.5,.10)
    W=(0xe4e0d4,0xdcdad4,0xe8e2d0,0xd4d4d2);D=(0x8c98a4,0x7e8c9a)
    for i in range(n):
        for j in range(n):
            x,y=i*U-S/2,j*U-S/2;m=.20;c=H(W[r.randrange(4)])*r.uniform(.94,1.03);P=np.array([(x+m,y),(x+U-m,y),(x+U,y+m),(x+U,y+U-m),(x+U-m,y+U),(x+m,y+U),(x,y+U-m),(x,y+m)]);Q=[P] if r.random()>.35 else crack(P,r)
            for k,q in enumerate(Q):add(q,c,.066+r.uniform(-.005,.005),i*20+j*5+k)
            add(np.array([(x+m,y),(x,y+m),(x-m,y),(x,y-m)]),H(D[(i+j)%2])*r.uniform(.94,1.05),.068,500+i*9+j)
    grit(T,S,500,5,.045,(0xe0d4b0,0xc8b890),.004,.012);grit(T,S,420,6,.068,(0xe8dcb8,0xd4c498),.003,.009,at(lambda u,v:ss(.55,.75,fbm(u,v,4,9,2)),S));T.build();shoot(T,'marble',-.0,.09,res,(40,14,8),(.34,.12),.10)
def drowned(res):       # a floor the sea has had, 5 m: slabs half under silt, shells, weed lying where the tide left it
    S=5;T=Tile(S);r=random.Random(25);Z=lambda u,v:.110*fbm(u,v,4,2,4)+.010*np.sin(TAU*(14*v+2*fbm(u,v,3,3,2)))*ss(.5,.6,fbm(u,v,4,2,4))+.004
    T.ground(Z,lambda u,v,z:lerp(H(0x5e6a58),H(0x9a9a7c),ss(.045,.075,z)[...,None])*(.76+.48*fbm(u,v,26,5,3)[...,None]),900);zz=at(Z,S);tones=(0x5a7074,0x64787a,0x50666c,0x6c7c78,0x58706a)
    for i,(x,y,w,h) in enumerate(rows(S,43,(.62,1.0),(.7,1.4))):
        q=fit([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],.016,.030)
        if q is not None:slab(T,q,-.02,.070+r.uniform(-.016,.014),H(tones[r.randrange(5)])*r.uniform(.86,1.08),.034,i,-.006,(r.uniform(-.03,.03),r.uniform(-.03,.03)),.010,.05,1.0,.24)
    grit(T,S,420,5,lambda x,y:max(zz(x,y),.066),(0x8a8c78,0xb0ac94,0x5c6458,0xd8d0bc),.006,.026)
    for i in range(70):        # barnacles, in patches
        x,y=(r.random()-.5)*S,(r.random()-.5)*S
        for k in range(r.randrange(4,12)):a,b=x+r.gauss(0,.05),y+r.gauss(0,.05);s=r.uniform(.008,.017);V=[(a+math.cos(q*TAU/7)*s*t,b+math.sin(q*TAU/7)*s*t,max(zz(a,b),.072)+z*s) for t,z in((1,0),(.62,.9),(.30,.5)) for q in range(7)];T.add(V,[(j*7+q,j*7+(q+1)%7,(j+1)*7+(q+1)%7,(j+1)*7+q) for j in range(2) for q in range(7)],[H(0xd8d4c4)*(1 if t<2 else .5) for t in range(3) for q in range(7)])
    for i in range(34):        # weed
        x,y,a=(r.random()-.5)*S,(r.random()-.5)*S,r.uniform(0,TAU)
        for k in range(r.randrange(3,7)):
            b=a+r.uniform(-.6,.6);L=r.uniform(.25,.7);n=9;V=[];C=[];c=H((0x4a6a2c,0x5e7a34,0x3c5a3a,0x7a7a34)[r.randrange(4)]);ph=r.uniform(0,6)
            for j in range(n+1):t=j/n;d=b+.7*math.sin(t*4+ph);p=np.array([x+math.cos(b)*L*t-math.sin(b)*.05*math.sin(t*7+ph),y+math.sin(b)*L*t+math.cos(b)*.05*math.sin(t*7+ph)]);w=.014*(1-t*.6)*(1+.3*math.sin(t*20));z=max(zz(*p),.074)+.008;V+=[(p[0]-math.sin(b)*w,p[1]+math.cos(b)*w,z),(p[0],p[1],z+.006),(p[0]+math.sin(b)*w,p[1]-math.cos(b)*w,z)];C+=[c*.9,c*1.15,c*.9]
            T.add(V,[q for j in range(n) for q in((3*j,3*j+1,3*j+4,3*j+3),(3*j+1,3*j+2,3*j+5,3*j+4))],C)
    T.build();shoot(T,'drowned',-.01,.14,res,(40,14,8),(.26,.16),.12)
def works(res):         # the Hum, 4 m: iron plates bolted down over the works, a grating, a brass channel
    S=4;T=Tile(S);r=random.Random(26);T.ground(lambda u,v:0*u-.06,lambda u,v,z:H(0x20242a)[None,None]*(.8+.4*fbm(u,v,20,4,2)[...,None]),64);U=S/8
    def box(x0,y0,x1,y1,z0,z1,c,b=.010,s=0):
        t=min(x1-x0,y1-y0);q=fit([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],min(.004,t*.05),min(.012,t*.18))
        if q is not None:slab(T,q,z0,z1,c,min(b,t*.2),s,0,(0,0),.0015,.10,.0,.10)
    k=0
    for i,j,w,h in rects(8,13,((2,2),(3,2),(2,3),(2,1),(1,2))):
        k+=1;x0,y0,x1,y1=i*U-S/2,j*U-S/2,(i+w)*U-S/2,(j+h)*U-S/2;grate=k%5==2 and w*h>=4
        if grate:
            for a,b,c_,d in((x0,y0,x1,y0+.07),(x0,y1-.07,x1,y1),(x0,y0,x0+.07,y1),(x1-.07,y0,x1,y1)):box(a,b,c_,d,-.03,.040,H(0x6a7078),.008,k)
            m=int((x1-x0-.14)/.075)
            for q in range(m):a=x0+.07+(q+.5)*(x1-x0-.14)/m;box(a-.013,y0+.05,a+.013,y1-.05,-.02,.026,H(0x545a64),.005,k*30+q)
            m=max(1,int((y1-y0)/.32))
            for q in range(1,m):b=y0+(y1-y0)*q/m;box(x0+.05,b-.012,x1-.05,b+.012,-.03,.018,H(0x484e58),.004,k*50+q)
        else:
            c=H((0x6c7680,0x646e7a,0x747c84,0x5c6672)[r.randrange(4)])*r.uniform(.9,1.08);box(x0,y0,x1,y1,-.02,.036+r.uniform(-.003,.003),c,.012,k)
            for a in(x0+.055,x1-.055):
                for b in(y0+.055,y1-.055):pebble(T,a,b,.038,.017,H(0xb08a4a),k,.6,2,.02)
            if w*h>=4:         # raised studs for the foot
                for a in np.arange(x0+.16,x1-.12,.105):
                    for b in np.arange(y0+.16,y1-.12,.105):q=.030;f=(int(round((a-x0)/.105))+int(round((b-y0)/.105)))%2;dx,dy=(q,q*.32) if f else (q*.32,q);V=[(a-dx,b-dy,.037),(a+dx,b-dy,.037),(a+dx,b+dy,.037),(a-dx,b+dy,.037),(a-dx*.7,b-dy*.6,.043),(a+dx*.7,b-dy*.6,.043),(a+dx*.7,b+dy*.6,.043),(a-dx*.7,b+dy*.6,.043)];T.add(V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],c*1.12)
    T.build();shoot(T,'works',-.06,.06,res,(40,14,8),(.30,.12),.16)
def roots(res):         # under the great oak, 4 m: black earth, roots that cross and dive, moss on their backs, leaves
    S=4;T=Tile(S);r=random.Random(27);R=np.random.RandomState(27);Z=lambda u,v:.09*fbm(u,v,5,1,4)+.012*fbm(u,v,30,4,2);T.ground(Z,lambda u,v,z:lerp(H(0x3e3022),H(0x6c5238),fbm(u,v,8,6,3)[...,None])*(.70+.60*fbm(u,v,36,5,2)[...,None]),700);zz=at(Z,S)
    def root(p,b,L,w,depth=0):       # one root: thick where it comes in, thinning, rising and diving, and now and then sending off another
        m=max(8,int(L/.07));K=10;V=[];C=[];ph=r.uniform(0,9);bend=r.uniform(-.5,.5);kids=[]
        for j in range(m+1):
            t=j/m;b+=r.uniform(-.13,.13)+bend*.05;p=p+np.array([math.cos(b),math.sin(b)])*L/m;q=w*(1-.80*t**.8)*(1+.10*math.sin(t*19+ph));z=zz(*p)+q*(.10+.62*math.sin(t*4.2+ph));q=q if j<m else q*.15
            for k in range(K):g=TAU*k/K;s_=q*(1+.12*math.sin(g*3+t*7+ph)+.05*math.sin(g*7+t*31));V.append((p[0]-math.sin(b)*s_*math.cos(g),p[1]+math.cos(b)*s_*math.cos(g),z+s_*math.sin(g)));u=max(0,math.sin(g));C.append(lerp(H(0x4a3422),H(0x8e6c48),u)*(1+.20*math.sin(g*6+t*26+ph))*(.9+.2*MN.noise(V3((p[0]*9,p[1]*9,g)))))
            if depth<2 and .12<t<.7 and r.random()<.16:kids.append((p.copy(),b+r.choice((-1,1))*r.uniform(.5,1.1),L*(1-t)*r.uniform(.5,.9),q*.7))
        T.add(V,[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k) for j in range(m) for k in range(K)],C)
        for k in kids:root(*k,depth+1)
    for i in range(7):root(np.array([(r.random()-.5)*S,(r.random()-.5)*S]),.5+r.uniform(-.5,.5)+(math.pi if i%2 else 0),r.uniform(2.6,4.2),r.uniform(.055,.115))
    for i in range(3600):
        x,y=(R.rand()-.5)*S,(R.rand()-.5)*S
        if float(fbm(np.array([x/S+.5]),np.array([y/S+.5]),6,16,2)[0])<.56:continue
        blade(T,x,y,zz(x,y),R.uniform(0,TAU),R.uniform(.03,.07),.014,R.uniform(.3,.8),H(0x34582a),H(0x86b04c),2,.3)
    for i in range(420):x,y=(R.rand()-.5)*S,(R.rand()-.5)*S;q=R.uniform(.05,.11);leaf(T,x,y,zz(x,y)+.012+.03*R.rand(),R.uniform(0,TAU),q,q*R.uniform(.4,.6),H((0x9a6a34,0xb0803e,0x7a5a30,0x86703a)[R.randint(4)])*R.uniform(.8,1.1),R.uniform(.1,1.4))
    grit(T,S,260,5,lambda x,y:zz(x,y),(0x7a6a58,0x5a5048,0x94846c),.008,.030);T.build();shoot(T,'roots',-.02,.18,res,(40,14,8),(.24,.18),.06)
