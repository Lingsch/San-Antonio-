# the surfaces that walls, roofs, floors and furniture are covered with (atlas.js, TILE): squares seen straight on, z towards you, y up
from g_bake import *
from g_tiles import at, moss_joints, rects, facets
from g_deep import rows, grit, crack
def an(u,v,nx,ny,seed):      # noise stretched one way, wrapping round: nx by ny cells to the square
    r=np.random.RandomState(seed).rand(nx,ny);x=np.asarray(u)*nx;y=np.asarray(v)*ny;i=np.floor(x).astype(int);j=np.floor(y).astype(int);fx=x-i;fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);i%=nx;j%=ny;a=(i+1)%nx;b=(j+1)%ny
    return (r[i,j]*(1-fx)+r[a,j]*fx)*(1-fy)+(r[i,b]*(1-fx)+r[a,b]*fx)*fy
def grain(u,v,seed,k=1): return an(u,v,48*k,3,seed)*.45+an(u,v,110*k,6,seed+1)*.35+an(u,v,220*k,9,seed+2)*.20      # wood, running up the picture
def boards(T,S,L,n=(10,150),seed=0,knots=.5,nail=0x5a5450,relief=1.0,bev=.010,topf=None):      # L: [x0, x1, y0, y1, z, colour, along] boards; along 'y' or 'x'
    r=random.Random(seed)
    for i,(x0,x1,y0,y1,z,c,d) in enumerate(L):
        if d=='x':a0,a1,b0,b1=y0,y1,x0,x1
        else:a0,a1,b0,b1=x0,x1,y0,y1
        W,H_=a1-a0,b1-b0;nx,ny=max(8,int(W/.012)),max(10,int(H_/.020));p=np.linspace(0,1,nx+1);q=np.linspace(0,1,ny+1);A,B=np.meshgrid(p,q,indexing='ij');o=r.random()*7
        kn=[(r.uniform(.2,.8),r.uniform(.08,.92),r.uniform(.012,.024)) for _ in range(3) if r.random()<knots];U=A.copy();G=np.zeros_like(A);kd=np.zeros_like(A)
        for ka,kb,ks in kn:dx=(A-ka)*W;dy=(B-kb)*H_*.42;q_=np.hypot(dx,dy);U+=np.sign(dx+1e-9)*np.exp(-(q_/(ks*2.2))**2)*ks/W*1.3;kd=np.maximum(kd,np.exp(-(q_/ks)**4))
        g=grain((U*W*.9+o)%1,(B*H_*.5+o*.37)%1,seed+3);ed=np.minimum(np.minimum(A,1-A)*W,np.minimum(B,1-B)*H_);Z=z+.0055*relief*(g-.5)-.012*(1-ss(0,bev,ed))-.004*kd+.003*np.sin(A*math.pi)*relief;Z=np.where(ed<=1e-9,-.03,Z)
        C=c*(.74+.52*g)[...,None]*(1-.42*kd)[...,None]*(1-.16*(1-ss(0,bev*1.3,ed)))[...,None];X=a0+A*W;Y=b0+B*(H_ if topf is None else np.vectorize(topf)(X)-b0);P=np.stack([Y,X,Z],-1) if d=='x' else np.stack([X,Y,Z],-1);k=np.arange((nx+1)*(ny+1)).reshape(nx+1,ny+1);F=np.stack([k[:-1,:-1],k[1:,:-1],k[1:,1:],k[:-1,1:]],-1).reshape(-1,4)
        if d=='x':F=F[:,::-1]
        T.add(P.reshape(-1,3),F,C.reshape(-1,3))
        if nail is not None:
            for e in(b0+.05,b1-.05):
                for f in((a0+W*.24,a0+W*.76) if W>.14 else (a0+W*.5,)):pebble(T,*((e,f) if d=='x' else (f,e)),z+.001,.0085,H(nail)*r.uniform(.8,1.1),i,.55,1,.05)
def back(T,c,n=64,z=-.03): T.ground(lambda u,v:0*u+z,lambda u,v,Z:H(c)[None,None]*(.8+.4*fbm(u,v,20,4,2)[...,None]),n)
def stone(res):         # dressed blocks in courses, 2.5 m
    S=2.5;T=Tile(S);r=random.Random(41);T.ground(lambda u,v:.008*fbm(u,v,24,2,3),lambda u,v,z:H(0x8a8478)[None,None]*(.72+.5*fbm(u,v,34,4,2)[...,None]),420);h=S/5;tones=(0xa8a6a2,0x9c9a9a,0xb4aea4,0x96989e,0xaea89e,0xa09c94,0xbab4a8)
    for j in range(5):
        x=-S/2+r.uniform(0,.5);e=[];w=[r.uniform(.40,.82) for _ in range(4)];q=S/sum(w)
        for i,a in enumerate(w):
            a*=q;P=np.array([(x,j*h-S/2),(x+a,j*h-S/2),(x+a,j*h+h-S/2),(x,j*h+h-S/2)]);x+=a;c=H(tones[r.randrange(7)])*r.uniform(.88,1.06);Q=[P] if r.random()>.12 else crack(P,r)
            for k,p in enumerate(Q):
                if r.random()<.18:m=r.randrange(len(p));A,B,D=p[m-1],p[m],p[(m+1)%len(p)];t=r.uniform(.04,.10);p=np.insert(np.delete(p,m,0),m,[B+(A-B)/np.linalg.norm(A-B)*t,B+(D-B)/np.linalg.norm(D-B)*t],0)
                p=fit(p,.011 if len(Q)==1 else .004,.022)
                if p is not None:slab(T,p,-.02,.058+r.uniform(-.012,.012),c,.026,j*9+i*3+k,.008,(r.uniform(-.03,.03),r.uniform(-.03,.03)),.010,.045,.8,.20)
    T.build();shoot(T,'w_stone',-.02,.10,res,(40,14,8),(.28,.14),.18)
def crypt(res):         # old wet blocks, moss at the joints, cracks, 2.5 m
    S=2.5;T=Tile(S);r=random.Random(42);T.ground(lambda u,v:.010*fbm(u,v,24,2,3),lambda u,v,z:lerp(H(0x5a5a50),H(0x54683c),ss(.45,.6,fbm(u,v,5,8,2))[...,None])*(.7+.5*fbm(u,v,34,4,2)[...,None]),420);h=S/4;tones=(0x8c8e94,0x80848a,0x969490,0x7c8086,0x8e8c84)
    for j in range(4):
        x=-S/2+r.uniform(0,.5);w=[r.uniform(.5,1.0) for _ in range(3+(j%2))];q=S/sum(w)
        for i,a in enumerate(w):
            a*=q;P=np.array([(x,j*h-S/2),(x+a,j*h-S/2),(x+a,j*h+h-S/2),(x,j*h+h-S/2)]);x+=a;c=H(tones[r.randrange(5)])*r.uniform(.86,1.06)*(np.array([.92,1.06,.88]) if r.random()<.3 else 1);Q=[P] if r.random()>.34 else crack(P,r)
            for k,p in enumerate(Q):
                p=fit(p,.014 if len(Q)==1 else .005,.034)
                if p is not None:slab(T,p,-.02,.070+r.uniform(-.018,.014),c,.036,j*9+i*3+k,.012,(r.uniform(-.04,.04),r.uniform(-.04,.04)),.014,.045,1.0,.28)
    moss_joints(T,S,1500,5,.03,.48,(0x36502a,0x84a850),(.02,.045));T.build();shoot(T,'w_crypt',-.02,.12,res,(40,14,8),(.24,.16),.18)
def flag(res):          # floor flags, 2 m
    S=2;T=Tile(S);r=random.Random(43);T.ground(lambda u,v:.008*fbm(u,v,24,2,3),lambda u,v,z:H(0x6e665a)[None,None]*(.7+.5*fbm(u,v,34,4,2)[...,None]),360);tones=(0xa8a49c,0x9a9a9c,0xb2aa9c,0x94969c)
    for k,(x,y,w,h) in enumerate(rows(S,53,(.42,.58),(.42,.78))):
        p=fit([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],.009,.016);slab(T,p,-.02,.050+r.uniform(-.006,.006),H(tones[r.randrange(4)])*r.uniform(.9,1.05),.020,k,-.003,(r.uniform(-.018,.018),r.uniform(-.018,.018)),.006,.04,.9,.18)
    T.build();shoot(T,'w_flag',-.02,.07,res,(40,14,8),(.28,.12),.16)
def planks(res):        # boards standing up side by side, 2 m
    S=2;T=Tile(S);r=random.Random(44);back(T,0x2a1c12);L=[];x=-S/2;w=[r.uniform(.20,.34) for _ in range(8)];q=S/sum(w);tones=(0xb08a62,0xa07a54,0xbc9870,0x967250,0xa88460)
    for a in w:
        a*=q;c=H(tones[r.randrange(5)])*r.uniform(.88,1.08);z=r.uniform(-.004,.006);cut=r.uniform(-S/2+.3,S/2-.3) if r.random()<.45 else None
        if cut is None:o=r.uniform(-.6,.6);L.append((x+.003,x+a-.003,-S/2+o,S/2+o-.004,z,c,'y'))
        else:L+=[(x+.003,x+a-.003,cut-S+.0,cut-.003,z,c,'y')]
        x+=a
    boards(T,S,L,seed=5,bev=.012);T.build();shoot(T,'w_planks',-.03,.02,res,(40,14,8),(.30,.05),.10)
def floorwood(res):     # floorboards, 2 m, laid across, worn smooth
    S=2;T=Tile(S);r=random.Random(45);back(T,0x20140c);L=[];n=8;h=S/n;tones=(0xb08658,0xa47c52,0xba9264,0x9a744c,0xac845a)
    for j in range(n):
        x=-S/2+r.uniform(0,1.2);w=[r.uniform(.8,1.3) for _ in range(2)];q=S/sum(w)
        for a in w:a*=q;L.append((x+.002,x+a-.002,-S/2+j*h+.002,-S/2+j*h+h-.002,r.uniform(-.002,.003),H(tones[r.randrange(5)])*r.uniform(.90,1.08),'x'));x+=a
    boards(T,S,L,seed=7,knots=.35,relief=.6,bev=.006);T.build();shoot(T,'w_floorwood',-.03,.015,res,(40,14,8),(.34,.04),.08)
def shingle(res):       # a roof of small tiles, 2 m: each course lies over the one below
    S=2;T=Tile(S);r=random.Random(46);back(T,0x3a3430);R=10;n=8;h=S/R;w=S/n;tones=(0xb4aaa4,0xa89e98,0xc0b6ae,0x9c948e,0xb8aca0)
    for j in range(R+2):
        y=S/2-j*h+h
        for i in range(-1,n+1):
            r=random.Random(4600+(j%R)*n+i%n);I=i%n;J=j%R      # what hangs over one edge of the square is the same tile as at the other
            x=(i+(j%2)*.5)*w-S/2+w/2+r.uniform(-.008,.008);c=H(tones[r.randrange(5)])*r.uniform(.84,1.10);a=w*.475*r.uniform(.96,1.0);L=h*1.62+r.uniform(-.012,.012);t=r.uniform(-.03,.03);K=9;m=7;V=[];C=[]
            low=[(-a+2*a*k/(K-1)) for k in range(K)]
            for jj in range(m+1):
                f=jj/m
                for k,dx in enumerate(low):
                    e=abs(dx)/a;yy=-L*f*(1-.16*e**3);z=.010+.055*f+.010*(1-e*e)-.012*ss(.80,1,e)-.010*ss(.90,1,f);V.append((x+dx+t*yy,y+yy,z+.002*MN.noise(V3((dx*30+I*7,yy*24+J*5,J)))));C.append(c*(.80+.26*f)*(1+.12*MN.noise(V3((dx*16+I*3,yy*12+J*9,3)))))
            b=len(V);V+=[(q[0],q[1],q[2]-.022) for q in V[m*K:(m+1)*K]];C+=[c*.5]*K
            if (i+n)%n==0 and i>=n:pass
            T.add(V,[(jj*K+k+1,jj*K+k,(jj+1)*K+k,(jj+1)*K+k+1) for jj in range(m) for k in range(K-1)]+[(m*K+k+1,m*K+k,b+k,b+k+1) for k in range(K-1)],C,wrap=False)
    T.build();shoot(T,'w_shingle',-.0,.08,res,(40,14,8),(.28,.10),.14)
def thatch(res):        # straw in courses, 2 m
    S=2;T=Tile(S);R=np.random.RandomState(47);back(T,0x5a4826);n=4;h=S/n
    for j in range(n):
        y=S/2-j*h+h
        for i in range(1400):
            x=(R.rand()-.5)*S;L=h*R.uniform(1.0,1.5);a=-math.pi/2+R.normal(0,.10);w=R.uniform(.006,.011);z0=.01+.02*R.rand();c=H((0xd8b870,0xc4a058,0xe4c884,0xb08c48,0xccac66)[R.randint(5)])*R.uniform(.80,1.12);y0=y-R.uniform(0,h*.5);d=np.array([math.cos(a),math.sin(a)]);V=[];C=[]
            for k in range(4):t=k/3;p=np.array([x,y0])+d*L*t;q=w*(1-.5*t)*.5;V+=[(p[0]-q,p[1],z0+.055*t),(p[0]+q,p[1],z0+.055*t)];C+=[c*(.72+.36*t)]*2
            T.add(V,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(3)],C)      # what sticks out over one edge comes in at the other
    T.build();shoot(T,'w_thatch',0,.09,res,(32,14,8),(.30,.07),.0)
def bark(res):          # 1.6 m: long ridges that part and meet again
    S=1.6;T=Tile(S)
    def f(u,v):w=(an(u,v,5,2,4)-.5)*.06+(an(u,v,11,5,5)-.5)*.022;a=abs(an(u+w,v,18,3,1)-.5)*2;b=abs(an(u+w*1.3,v,34,7,2)-.5)*2;return np.clip(a*1.5,0,1),np.clip(b*1.4,0,1)
    T.ground(lambda u,v:.050*f(u,v)[0]**.7+.018*f(u,v)[1]+.006*fbm(u,v,40,7,2),lambda u,v,z:lerp(H(0x5c4632),H(0xa88c6c),(f(u,v)[0]**.7*.75+f(u,v)[1]*.25)[...,None])*(.78+.44*fbm(u,v,14,5,3)[...,None]),900);T.build();shoot(T,'w_bark',0,.07,res,(40,14,8),(.28,.09),.16)
def leaf_(res):         # a wall of leaves, 2 m
    S=2;T=Tile(S);R=np.random.RandomState(49);back(T,0x1e3a16,64,-.1)
    for i in range(2600):
        x,y=(R.rand(2)-.5)*S;t=R.rand();z=-.09+.17*t;q=R.uniform(.06,.115);leaf(T,x,y,z,R.uniform(0,TAU),q*1.3,q*.8,lerp(H(0x3a6a2c),H((0x9ccc58,0x86bc50,0xb0d868)[i%3]),t)*R.uniform(.86,1.1),R.uniform(.2,.9))
    T.build();shoot(T,'w_leaf',-.10,.12,res,(32,14,8),(.26,.16),.0)
def plaster(res):       # lime plaster over rough wall, 2.5 m: the trowel's sweeps, hair cracks, a place or two where it has come away
    S=2.5;T=Tile(S)
    def f(u,v):f1,f2,i=worley(u+.03*fbm(u,v,8,3,2),v+.03*fbm(u,v,8,13,2),7,9);g=(1-ss(0,.016,f2-f1))*ss(.55,.66,fbm(u,v,4,14,2));return g,ss(.765,.78,fbm(u,v,5,24,3))
    def Z(u,v):g,o=f(u,v);return .016*fbm(u,v,6,1,3)+.005*np.sin(TAU*(3*u+2*v+3*fbm(u,v,3,2,2)))*.5+.003*fbm(u,v,60,5,2)-.004*g-.012*o
    def col(u,v,z):g,o=f(u,v);return lerp(H(0xdcd6c8),H(0xf0ece0),fbm(u,v,7,5,3)[...,None])*(.93+.12*fbm(u,v,40,6,2)[...,None])*(1-.22*g)[...,None]*(1-.20*o)[...,None]
    T.ground(Z,col,800);T.build();shoot(T,'w_plaster',-.005,.03,res,(32,14,8),(.62,.06),.05)
def rocky(name,lo,hi,seed,ao): 
    def go(res):
        S=2.5;T=Tile(S)
        def f(u,v):w1=fbm(u,v,5,seed,3)-.5;w2=fbm(u,v,5,seed+9,3)-.5;return facets(u+w1*.06,v+w2*.06,4,4,seed+2,1.0,.9)+facets(u+w2*.03,v+w1*.03,11,11,seed+5,1.2,1.0)
        def Z(u,v):a,ea,ia,b,eb,ib=f(u,v);return .16*np.clip(a+.3,0,1.2)+.045*b-.014*(1-ss(0,.06,ea))+.05*fbm(u,v,4,seed+3,3)+.008*fbm(u,v,40,7,2)
        def col(u,v,z):a,ea,ia,b,eb,ib=f(u,v);return lerp(H(lo),H(hi),(.5*ia+.5*ib)[...,None])*(.80+.40*fbm(u,v,14,5,3)[...,None])*(1-.22*(1-ss(0,.06,ea)))[...,None]
        T.ground(Z,col,800);T.build();shoot(T,'w_'+name,0,.34,res,(40,14,8),ao,.18)
    return go
rock_=rocky('rock',0x9a9ca2,0xc0bfba,61,(.34,.22)); cave=rocky('cave',0x7a7068,0xa49a8c,71,(.26,.26))
def cloth(res):         # woven stuff in broad stripes, 2 m to eight stripes
    S=2;T=Tile(S)
    def Z(u,v):a=np.sin(TAU*u*64);b=np.sin(TAU*v*64);return .0030*np.maximum(a*np.sign(np.sin(TAU*v*32)+1e-9),b*np.sign(np.sin(TAU*u*32)+1e-9))+.012*fbm(u,v,4,2,3)
    T.ground(Z,lambda u,v,z:np.where((np.floor(u*8)%2==0)[...,None],H(0xf4f0e8),H(0xc8c2b6))*(.88+.20*an(u,v,128,9,4)*.5+.20*an(u,v,9,128,5)*.5)[...,None],1000);T.build();shoot(T,'w_cloth',-.004,.016,res,(24,12,8),(.6,.02),.0)
def metal(res):         # plates riveted at the corners, 2 m
    S=2;T=Tile(S);r=random.Random(50);back(T,0x30343a)
    for i in range(2):
        for j in range(2):
            x,y=i-1,j-1;c=H((0xb0b4ba,0xa6acb4)[(i+j)%2]);p=fit([(x,y),(x+1,y),(x+1,y+1),(x,y+1)],.006,.02);slab(T,p,-.02,.022+r.uniform(-.003,.003),c,.014,i*2+j,.004,(0,0),.0025,.05,0,.12)
            for a in(.07,.5,.93):
                for b in(.07,.5,.93):
                    if a==.5 and b==.5:continue
                    pebble(T,x+a,y+b,.024,.022,H(0xc0c4c8),i,.55,2,.02)
    T.build();shoot(T,'w_metal',-.03,.045,res,(40,14,8),(.36,.08),.14)
def door(res):          # a whole door, one by one (stretched to its true shape in the game): boards under a round head, straps, studs, a ring
    S=2;T=Tile(S);r=random.Random(51);back(T,0x2c1e14,32,-.05);L=[];w=1.66/5
    arch=lambda x:.36+.52*math.sqrt(max(0,1-(x/.83)**2))
    for i in range(5):x=-.83+i*w;L.append((x+.004,x+w-.004,-1.0,.92,r.uniform(-.004,.004),H((0xb48c60,0xa67e54,0xbe966a)[i%3])*r.uniform(.92,1.06),'y'))
    boards(T,S,L,seed=8,knots=.4,nail=None,bev=.014,topf=lambda x:arch(x)+.05)
    # the frame round it
    for s in(-1,1):boards(T,S,[(s*.915-.085,s*.915+.085,-1.0,.36,.05,H(0x8a6440),'y')],seed=9+s,nail=None,knots=0)
    K=22;V=[];C=[]
    for k in range(K+1):
        a=math.pi*k/K
        for q,z in((.83,.0),(.835,.055),(.99,.055),(1.0,-.03)):V.append((-math.cos(a)*q,.36+math.sin(a)*q*.63,z));C.append(H(0x8a6440)*(.85+.25*(k%3==0)))
    T.add(V,[(k*4+j,k*4+j+1,(k+1)*4+j+1,(k+1)*4+j) for k in range(K) for j in range(3)],C,wrap=False)
    for y in(-.62,.18):
        q=fit([(-.80,y-.055),(.62,y-.055),(.74,y),(.62,y+.055),(-.80,y+.055)],.0,.012);slab(T,q,-.01,.030,H(0x5c5c64),.010,3,0,(0,0),.002,.05,0,.14)
        for x in(-.70,-.35,0,.35,.60):pebble(T,x,y,.032,.026,H(0x8a8a92),1,.6,2,.02)
    n=26;V=[];C=[]
    for k in range(n):
        a=TAU*k/n
        for m in range(8):b=TAU*m/8;q=.085+.016*math.cos(b);V.append((.56+math.cos(a)*q,-.20+math.sin(a)*q,.050+.016*math.sin(b)));C.append(H(0x8c8c94))
    T.add(V,[(k*8+m,k*8+(m+1)%8,((k+1)%n)*8+(m+1)%8,((k+1)%n)*8+m) for k in range(n) for m in range(8)],C);pebble(T,.56,-.105,.036,.034,H(0x74747c),2,.6,2,.02);T.build();shoot(T,'w_door',-.05,.09,res,(40,14,8),(.30,.10),.12)
def window(res):        # a window, one by one: frame, cross-bars, small panes that are not quite flat
    S=2;T=Tile(S);r=random.Random(52);back(T,0x3a2a1c,32,-.05);F=H(0x9a7248)
    for a in((-1,1,-1,-.84,.04,F,'x'),(-1,1,.84,1,.04,F,'x'),(-1,-.84,-.84,.84,.05,F*1.05,'y'),(.84,1,-.84,.84,.05,F*1.05,'y'),(-.055,.055,-.84,.84,.03,F*.96,'y'),(-.84,-.055,-.04,.04,.026,F,'x'),(.055,.84,-.04,.04,.026,F,'x')):boards(T,S,[a],seed=int(a[0]*9+a[2]*7+40),nail=None,knots=0,bev=.02)
    for i in range(2):
        for j in range(2):
            x0,x1=(-.84,-.055) if i==0 else (.055,.84);y0,y1=(-.84,-.04) if j==0 else (.04,.84);n=18;g=np.linspace(0,1,n+1);A,B=np.meshgrid(g,g,indexing='ij');X=x0+A*(x1-x0);Y=y0+B*(y1-y0);Z=-.03+.010*np.array([[MN.noise(V3((x*2.6+i*9,y*2.6+j*7,1))) for x,y in zip(p,q)] for p,q in zip(X,Y)])+r.uniform(-.01,.01)*(A-.5)+r.uniform(-.01,.01)*(B-.5);d=(X+Y)*.9+.25;sh=ss(.25,.32,d%1.3)*(1-ss(.62,.70,d%1.3));C=lerp(H(0xe8e8e4),H(0xffffff),sh[...,None]*.9)*(.90+.10*B[...,None]);k=np.arange((n+1)**2).reshape(n+1,n+1);T.add(np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([k[:-1,:-1],k[1:,:-1],k[1:,1:],k[:-1,1:]],-1).reshape(-1,4),C.reshape(-1,3))
    T.build();shoot(T,'w_window',-.05,.07,res,(40,14,8),(.42,.10),.06)
def books(res):         # three shelves of books, one by one
    S=2;T=Tile(S);r=random.Random(53);back(T,0x2a1c12,32,-.30);W=H(0x8a6038);cols=(0xa83a34,0x2f5f94,0x3a7a48,0xc08a34,0x6a4488,0x9a5a30,0xcabfa4,0x2a6468,0x5a2a30,0x44505e)
    for y in(-1.0,-.35,.31,.97):boards(T,S,[(-1,1,y-.03,y+.035,.03,W,'x')],seed=int(y*50+60),nail=None,knots=0,bev=.01)
    for j,y in enumerate((-.965,-.315,.345)):
        x=-.97
        while x<.93:
            if r.random()<.07:x+=r.uniform(.05,.14);continue
            w=r.uniform(.055,.12);h=r.uniform(.40,.565);c=H(cols[r.randrange(10)])*r.uniform(.8,1.12);t=r.uniform(-.06,.0) if r.random()<.18 else 0;z=r.uniform(-.06,.0);K=7;V=[];C=[]
            if x+w>.97:break
            for a,q in((0,1),(1,1)):
                for k in range(K+1):g=math.pi*k/K;V.append((x+w/2-math.cos(g)*w*.48+t*a*h,y+a*h,z+math.sin(g)*w*.32));C.append(c*(.8+.3*math.sin(g)))
            F=[(k,k+1,K+1+k+1,K+1+k) for k in range(K)];T.add(V,F,C,wrap=False);T.add([(x+w*.03+t*h,y+h,z),(x+w*.97+t*h,y+h,z),(x+w*.97+t*h,y+h,-.28),(x+w*.03+t*h,y+h,-.28)],[(0,1,2,3)],H(0xe0d8c0)*.9,wrap=False)
            for q in(.14,.80,.86):
                if r.random()<.75:
                    V=[]
                    for a in(q*h-.010,q*h+.010):
                        for k in range(K+1):g=math.pi*k/K;V.append((x+w/2-math.cos(g)*w*.49+t*a,y+a,z+.004+math.sin(g)*w*.335))
                    T.add(V,F,H(0xe0b860) if r.random()<.6 else c*.6,wrap=False)
            x+=w+.004+abs(t)*h
    T.build();shoot(T,'w_books',-.30,.08,res,(40,14,8),(.20,.22),.06)
def crate_(res):        # the side of a crate, one by one
    S=2;T=Tile(S);r=random.Random(54);back(T,0x20160e,32,-.05);W=(0xb8925e,0xa88250,0xc49e6a)
    boards(T,S,[(-1,1,-1+i*.4+.006,-1+i*.4+.394,r.uniform(-.006,.004),H(W[i%3])*r.uniform(.92,1.05),'x') for i in range(5)],seed=11,nail=None)
    c=H(0x9a7244);a=math.pi/4;n=60;V=[];C=[]
    for k in range(n+1):
        t=k/n*2-1
        for q,z in((-.10,.0),(-.095,.045),(.095,.045),(.10,.0)):x=t*.92;y=t*.92;V.append((x-q*.7071,y+q*.7071,z+.004*MN.noise(V3((t*9,q*40,1)))));C.append(c*(.86+.3*MN.noise(V3((t*3,q*60,2)))))
    T.add(V,[(k*4+j+1,k*4+j,(k+1)*4+j,(k+1)*4+j+1) for k in range(n) for j in range(3)],C,wrap=False)
    boards(T,S,[(-1,1,-1,-.80,.055,H(0xa87c4a),'x'),(-1,1,.80,1,.055,H(0xa87c4a),'x'),(-1,-.80,-.80,.80,.060,H(0xb08450),'y'),(.80,1,-.80,.80,.060,H(0xb08450),'y')],seed=12,nail=0x54504c);T.build();shoot(T,'w_crate',-.05,.08,res,(40,14,8),(.30,.10),.12)
def rug(res):           # a rug, one by one: border, corners and a medallion, in wool
    S=2;T=Tile(S)
    def pat(X,Y):
        a=np.maximum(abs(X),abs(Y));b=((a>.80)&(a<.90))*1.;b2=((a>.66)&(a<.70))*1.;g=np.floor((X+Y+4)*9)%2;b3=((a>.70)&(a<.80))*g;d=abs(X)+abs(Y);m=((d<.46)&(d>.36))*1.+((d<.22))*1.;q=np.maximum(abs(abs(X)-.45),abs(abs(Y)-.45));m2=((q<.10)&(abs(abs(X)-.45)+abs(abs(Y)-.45)<.12))*1.;return np.clip(b+b2+b3*.7+m+m2,0,1)
    T.ground(lambda u,v:.010*np.maximum(np.sin(TAU*u*70),np.sin(TAU*v*70))*.5+.006*fbm(u,v,30,3,2),lambda u,v,z:lerp(H(0xf0ece4),H(0xa49a90),pat(u*2-1,v*2-1)[...,None])*(.86+.28*fbm(u,v,70,4,2)[...,None]),900,0);T.build();shoot(T,'w_rug',-.01,.02,res,(24,12,8),(.6,.02),.0)
def crops(res):         # a field in rows, 2 m: turned earth and green shoots
    S=2;T=Tile(S);R=np.random.RandomState(56);T.ground(lambda u,v:.05*(np.sin(TAU*u*4-math.pi/2)*.5+.5)+.03*fbm(u,v,26,3,3),lambda u,v,z:H(0x8a6644)[None,None]*(.65+.7*fbm(u,v,20,5,3)[...,None]),500)
    for i in range(4):
        for j in range(26):
            x,y=(i+.5)*S/4-S/2+R.normal(0,.02),(j+R.rand()*.7)*S/26-S/2
            for k in range(7):blade(T,x+R.normal(0,.012),y+R.normal(0,.012),.05,R.uniform(0,TAU),R.uniform(.12,.22),.028,R.uniform(.3,.85),H(0x4a7a2c),H((0x9cc84c,0xb0d860)[k%2]),4,.4)
    T.build();shoot(T,'w_crops',0,.22,res,(32,14,8),(.28,.14),.0)

def timber(res):        # one face of an old beam, 1.2 m: grain, knots, long drying cracks; no joints, so that it can lie on any piece of wood
    S=1.2;T=Tile(S);r=random.Random(57);K=[(r.random(),r.random(),r.uniform(.016,.028)) for _ in range(4)]
    def f(u,v):
        U=u+.035*(an(u,v,3,3,4)-.5);kd=np.zeros(np.shape(u))
        for a,b,s_ in K:
            dx=(u-a+.5)%1-.5;dy=((v-b+.5)%1-.5)*.40;q=np.hypot(dx,dy);U=U+np.sign(dx+1e-9)*np.exp(-(q/(s_*2.4))**2)*s_*.9;kd=np.maximum(kd,np.exp(-(q/s_)**4))
        g=an(U,v,22,2,11)*.40+an(U,v,56,4,12)*.35+an(U,v,120,7,13)*.25;ck=ss(.80,.93,an(U,v,64,2,21))*ss(.52,.70,an(u,v,6,4,22));return g,kd,ck
    T.ground(lambda u,v:.012*f(u,v)[0]-.006*f(u,v)[1]-.010*f(u,v)[2]+.004*fbm(u,v,5,1,2),lambda u,v,z:H(0xb08860)[None,None]*(.66+.68*f(u,v)[0])[...,None]*(1-.45*f(u,v)[1])[...,None]*(1-.42*f(u,v)[2])[...,None],900);T.build();shoot(T,'w_timber',-.01,.02,res,(32,14,8),(.5,.03),.08)
def hewn(res):          # one face of cut stone, 1.5 m: the marks of the chisel, small hollows of every size, stains; no joints, so that it can lie on any pier, step or urn
    S=1.5;T=Tile(S)
    def f(u,v):
        w=.03*(fbm(u,v,4,2,3)-.5);a=an(u+v+w,v,46,9,31);b=an(2*u-v+w,v,50,11,32);m=ss(.40,.60,fbm(u,v,4,9,3));st=(a*(1-m)+b*m-.5)*(.35+.9*ss(.35,.65,fbm(u,v,6,14,3)))+.5;big=fbm(u,v,5,3,4);fine=fbm(u,v,44,5,3);pit=ss(.63,.80,fbm(u,v,22,17,3,.62))*(.4+.6*ss(.4,.6,fbm(u,v,3,19,2)));return st,big,fine,pit
    T.ground(lambda u,v:(lambda q:.0055*(q[0]-.5)+.020*q[1]+.0050*q[2]-.0085*q[3])(f(u,v)),lambda u,v,z:(lambda q:lerp(H(0x98948c),H(0xc0bcb2),(.40*q[0]+.60*q[1])[...,None])*(.80+.40*q[2])[...,None]*(1-.30*q[3])[...,None])(f(u,v)),900);T.build();shoot(T,'w_hewn',0,.026,res,(36,14,8),(.5,.03),.10)
def dents(u,v,n,seed):  # blows of a hammer, one over another, wrapping round: how deep the iron lies at each spot
    r=np.random.RandomState(seed);J=r.rand(n,n,2);A=.35+.65*r.rand(n,n);W=.42+.30*r.rand(n,n);x=np.asarray(u)*n;y=np.asarray(v)*n;i=np.floor(x).astype(int);j=np.floor(y).astype(int);o=0.
    for a in range(-2,3):
        for b in range(-2,3):
            ii,jj=(i+a)%n,(j+b)%n;d2=(i+a+J[ii,jj,0]-x)**2+(j+b+J[ii,jj,1]-y)**2;o=o+A[ii,jj]*np.exp(-(d2/W[ii,jj]**2)**1.6)
    return o
def forged(res):        # beaten iron, .8 m: the blows of the hammer over each other, scale, scratches and a breath of rust; no seams, so that it can lie on any strap, hoop or pot
    S=.8;T=Tile(S)
    def f(u,v):return dents(u,v,10,6)+.45*dents(u,v,19,7),fbm(u,v,44,6,3),ss(.60,.80,fbm(u,v,7,12,4)),an(u+v,v,90,5,8)
    T.ground(lambda u,v:(lambda q:-.0052*q[0]+.0014*q[1]+.0008*q[3])(f(u,v)),lambda u,v,z:(lambda q:lerp(H(0xacb0b6)*np.ones(np.shape(u)+(3,)),H(0x9a8878),(.42*q[2])[...,None])*(.92-.10*q[0]+.22*(q[1]-.5)+.10*(q[3]-.5))[...,None])(f(u,v)),900);T.build();shoot(T,'w_forged',-.012,.004,res,(32,14,8),(.5,.02),.12)
def weave(res):         # plain coarse canvas, 1 m: every thread over and under, thick and thin places, soft creases; for sails, tents, sacks, bedding
    S=1;T=Tile(S);n=88
    def th(u,v):a=np.sin(TAU*u*n);b=np.sin(TAU*v*n);s=np.sign(np.sin(TAU*v*n/2)+1e-9)*np.sign(np.sin(TAU*u*n/2)+1e-9);return np.where(s>0,np.abs(a)*(.8+.5*an(u,v,n,5,3)),np.abs(b)*(.8+.5*an(v,u,n,5,4)))
    def fold(u,v):w=.05*(fbm(u,v,3,6,3)-.5);return .5+.5*np.sin(TAU*(u*2+v+w*4))*ss(.35,.7,fbm(u,v,3,8,2))
    T.ground(lambda u,v:.0022*th(u,v)+.010*fbm(u,v,3,2,3)+.006*fold(u,v),lambda u,v,z:H(0xd8d0c0)[None,None]*(.74+.30*th(u,v))[...,None]*(.88+.24*fbm(u,v,6,7,3))[...,None],1000);T.build();shoot(T,'w_weave',0,.018,res,(28,14,8),(.6,.02),.0)
