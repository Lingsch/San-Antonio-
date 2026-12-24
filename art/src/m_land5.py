# m_land5.py [names]: the smaller sights of San Antonio, the ones people take a visitor to. Some stand on free ground, some are new walls on a real building (skin: 1 and bid in landdata.mjs; quick/lot.mjs measures one)
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land3 import rowwall,shopfront
from m_land2 import shaft,crown,ngon
import random
L={}
def land(f): L[f.__name__]=f; return f
def star(r,at=(0,0,0)): V=[(at[0]+math.sin(TAU*k/10)*(r if k%2==0 else r*.42),at[1]+math.cos(TAU*k/10)*(r if k%2==0 else r*.42),at[2]+.02) for k in range(10)]; V.append((at[0],at[1],at[2]+.12)); return V,[(10,(k+1)%10,k) for k in range(10)]
def pool(m,P,y,deep=1.,c0=0x6fd0cc,c1=0x17506e):      # still water: light at the rim, dark where it is deep
    n=len(P); cx=sum(p[0] for p in P)/n; cz=sum(p[1] for p in P)/n; R=(1.,.8,.55,.28,.0); mix=lambda t: tuple(int(((c0>>s)&255)*(1-t)+((c1>>s)&255)*t) for s in(16,8,0))
    for j in range(4):
        for i in range(n):
            a,b=P[i],P[(i+1)%n]; q=lambda p,r:(cx+(p[0]-cx)*r,y,cz+(p[1]-cz)*r); t=(j+.5)/4*deep+.05*((i*7+j*3)%3); r,g,b_=mix(min(1,t)); m.col(r<<16|g<<8|b_); m.quad(q(a,R[j]),q(b,R[j]),q(b,R[j+1]),q(a,R[j+1])) if R[j+1]>0 else m.mesh([q(a,R[j]),q(b,R[j]),q(a,0)],[(0,1,2)])
def eaves(m,W,D,rw,y0,rise,lift,c,over=0.,layer='tileroof',n=8,k=5,under=0x8a4a34,rd=0.,power=1.5):      # a hipped roof with a sag in it and corners that turn up: W by D at the eaves, a ridge rw long
    S=[((-W/2,D/2),(W/2,D/2),(-rw/2,rd),(rw/2,rd)),((W/2,D/2),(W/2,-D/2),(rw/2,rd),(rw/2,-rd)),((W/2,-D/2),(-W/2,-D/2),(rw/2,-rd),(-rw/2,-rd)),((-W/2,-D/2),(-W/2,D/2),(-rw/2,-rd),(-rw/2,rd))]; E=[]
    for a,b,c_,d in S:
        a,b,c_,d=[np.array(q,float) for q in(a,b,c_,d)]; G=[]
        for j in range(k+1):
            v=j/k; row=[]
            for i in range(n+1): u=i/n; p=(a*(1-u)+b*u)*(1-v)+(c_*(1-u)+d*u)*v; row.append((p[0],y0+rise*v**power+lift*abs(2*u-1)**3*(1-v)**2,p[1]))
            G.append(row)
        L_=np.linalg.norm(b-a); H_=math.hypot(np.linalg.norm((c_+d)/2-(a+b)/2),rise); m.surf(layer,c)
        for j in range(k):
            for i in range(n): m.quad(G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i],uv=[((i+q[0])/n*L_/1.8,(j+q[1])/k*H_/1.8) for q in((0,0),(1,0),(1,1),(0,1))])
        m.col(under); [m.quad(*[tuple(np.array(q)-(0,.10,0)) for q in(G[j][i+1],G[j][i],G[j+1][i],G[j+1][i+1])]) for j in range(1,k) for i in range(n)]
        m.col(under); [m.quad(tuple(np.array(G[0][i+1])-(0,.14,0)),tuple(np.array(G[0][i])-(0,.14,0)),(G[1][i][0],G[0][i][1]+.02,G[1][i][2]),(G[1][i+1][0],G[0][i+1][1]+.02,G[1][i+1][2])) for i in range(n)]; [m.quad(tuple(np.array(G[0][i])-(0,.14,0)),tuple(np.array(G[0][i+1])-(0,.14,0)),G[0][i+1],G[0][i]) for i in range(n)]; E.append(G)
    return E
# ============================================================ THE LOOKOUT: a tower of field stone on the fourth highest hill of the county, and the first courses of the castle that was to stand beside it
@land
def lookout():
    m=new('lookout'); lt=LITE[0]; RB=stains(0xc4b08c,.14,.6,401,.10); P=rect(4.9,5.3); Q=ccw(P); H=11.2; m.surf('rubble',RB); walls(m,off(Q,.12),-1.2,.35)
    for i in range(4):
        L_=edge(m,P,i); f=Q[i][1]>0 and Q[(i+1)%4][1]>0; big(m,'rubble',RB,1.4,.6); hs=[dict(p=arch(0,y,.95,1.7,.47),d=.42,fill=0x1c1a18,rev=0xb09c78) for y in(4.0,6.9)]+[dict(p=arch(q*.95,9.3,.5,.95,.25),d=.4,fill=0x1c1a18,rev=0xb09c78) for q in(-1,1)]
        if f: hs.append(dict(p=arch(0,0,3.3,2.6,.5),d=.3,fill=None,rev=0xb09c78,open=1))
        wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs if not lt else hs[:2])
        if not lt:
            m.surf('ashlar',0xd6c4a0,1.6); [trim(m,h['p'],.2,.08) for h in hs]; [m.slab(-L_/2-.03,L_/2+.03,y,y+.18,0,.10) for y in(3.3,6.2,8.8)]; R=random.Random(i*7+3); [m.slab(s*(L_/2-.32)-.32,s*(L_/2-.32)+.32,y,y+.42,0,.05) for s in(-1,1) for y in np.arange(.2,H-.5,.92)]
        m.surf('rubble',RB); n=4; w=L_/(2*n-1); [m.slab(-L_/2+2*k*w,-L_/2+(2*k+1)*w,H,H+.95,-.42,0) for k in range(n)]; m.surf('ashlar',0xd6c4a0,1.6); m.slab(-L_/2-.1,L_/2+.1,H-.2,H,-.42,.14); m.pop()
    m.surf('concrete',0xb8ac94); lid(m,off(Q,-.4),H-.25)
    if not lt:
        real_door(m,0,2.66,w=2.95,h=2.12,top=2.6,wide=3.3,c=0x5a4632); door_at(m,0,2.8,2.9,2.1,0,'open')
        for x0,z0,x1,z1,h in((2.6,-2.6,10.4,-2.6,1.1),(10.4,-2.6,10.4,5.4,.8),(10.4,5.4,6.6,5.4,.5),(4.,5.4,2.9,5.4,.7),(6.6,-2.6,6.6,1.6,.6)):      # what was to be the castle
            L_=math.hypot(x1-x0,z1-z0); m.push(((x0+x1)/2,0,(z0+z1)/2),(0,math.atan2(-(z1-z0),x1-x0),0)); k=max(2,int(L_/1.1)); R=random.Random(int(x0*10)); m.surf('rubble',RB,1.4); [m.slab(-L_/2+j*L_/k,-L_/2+(j+1)*L_/k+.02,-1.,h*(.55+.6*R.random()),-.28,.28) for j in range(k)]; sol(m,-L_/2,L_/2,-.3,.3,-.5,h*.8); m.pop()
        prop(m,'prop_bench',-4.6,3.4,.6); m.surf('planks',0x8a6a46); [m.box((.12,1.5,.12),(-3.2+q*.9,.75,4.8)) for q in(-1,1)]; m.col(0x5a3f2a); m.box((2.1,.9,.08),(-3.2,1.35,4.86)); m.col(0xf2e4c0); say(m,'COMANCHE LOOKOUT',(-3.2,1.52,4.91),.15,'slab',max=1.9); say(m,'1340 FEET',(-3.2,1.22,4.91),.13,'slab',max=1.9)
        lamp(m,0,2.4,3.6,0xffd8a0,7,.7)
    finish(m,reach=2.)
# ============================================================ CONFLUENCE PARK: petals of concrete, each on one foot, leaning together over the plaza; the rain runs down them into a cistern
@land
def confluence():
    m=new('confluence'); lt=LITE[0]; CN=stains(0xe6e0d2,.05,.35,411,.03); s_=6.2
    def petal(x,z,a,H,D,W,k=1.):      # from its foot at x, z it opens toward a
        nu,nv=(3,3) if lt else (7,7); G=[]
        for j in range(nv+1):
            v=j/nv; r=D*v**2.1; y=H*(1-(1-v)**2.0); w=(.42+(W-.42)*v**1.35); G.append([(r-abs(u)**2*(.55*v*D*.32),y+.55*v*v*abs(u)**2*k,u*w) for u in np.linspace(-1,1,nu+1)])
        T=lambda p,o=0.: (x+p[0]*math.sin(a)+p[2]*math.cos(a),p[1]+o,z+p[0]*math.cos(a)-p[2]*math.sin(a)); m.surf('concrete',CN,1.8); m.ao=.7
        for j in range(nv):
            for i in range(nu): q=[T(G[j][i]),T(G[j][i+1]),T(G[j+1][i+1]),T(G[j+1][i])]; uv_=[(g[2]/3,g[1]/3) for g in(G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i])]; m.quad(*q[::-1],uv=uv_[::-1]); q2=[(p[0]+math.sin(a)*.16*(1-j/nv),p[1]-.13,p[2]+math.cos(a)*.16*(1-j/nv)) for p in q]; m.quad(*q2,uv=uv_)
        e=[T(G[nv][i]) for i in range(nu+1)]; [m.quad((e[i+1][0],e[i+1][1]-.14,e[i+1][2]),(e[i][0],e[i][1]-.14,e[i][2]),e[i],e[i+1]) for i in range(nu)]
        for i,f in((0,1),(nu,0)): l=[T(G[j][i]) for j in range(nv+1)]; [ (lambda q: m.quad(*(q if f else q[::-1])))([(l[j][0]+math.sin(a)*.1*(1-j/nv),l[j][1]-.13,l[j][2]+math.cos(a)*.1*(1-j/nv)),l[j],l[j+1],(l[j+1][0]+math.sin(a)*.1*(1-j/nv),l[j+1][1]-.13,l[j+1][2]+math.cos(a)*.1*(1-j/nv))]) for j in range(nv)]
        m.lathe([(.75,-.6),(.75,.14),(.6,.2)],6 if lt else 10,(x,0,z),caps=False); sol(m,x-.45,x+.45,z-.45,z+.45,0,2.6)
    C=[(-s_*1.75,-s_*.52),(0,s_*.50),(s_*1.75,-s_*.52)]; n=0
    for cx,cz in C:
        for k in range(6): a=TAU*k/6+TAU/12; R_=s_; h=5.4+1.3*((k*5+int(cx))%3)/2; petal(cx+math.sin(a)*R_,cz+math.cos(a)*R_,a+math.pi,h,R_-.55,2.7+.3*(k%2)); n+=1
    # the ground under them, rings of paving, benches, plants of the river
    if not lt:
        m.surf('concrete',0xcfc6b2); lid(m,ccw([(-18.5,-11),(-9,-12.4),(9,-12.4),(18.5,-11),(18.5,4),(9,11.4),(-9,11.4),(-18.5,4)]),.06)
        for cx,cz in C: m.col(0x9fb4ac); m.lathe([(2.3,.075),(2.0,.075)],24,(cx,0,cz),caps=False); m.col(0xc88f5a); m.lathe([(.9,.08),(.01,.08)],12,(cx,0,cz),caps=False)
        for x,z,a in((-14,8.6,.4),(14,8.6,-.4),(-4,-10.8,0),(6,-10.8,0)): prop(m,'prop_bench',x,z,a+(math.pi if z<0 else 0))
        [prop(m,i,x,z,x,1.) for i,x,z in(('tree_agave',-17,-8),('tree_yucca',17,-8),('tree_grass_tall',-16,6.4),('tree_grass_tall',16.4,6.),('tree_sage1',-8,10.8),('tree_sage1',9,10.8))]
        m.surf('concrete',0xb8b0a0); m.slab(-3.2,3.2,0,1.1,12.6,12.9); m.col(0x2f6f7a); say(m,'CONFLUENCE PARK',(0,.62,12.92),.42,'round',max=5.8)
    [lamp(m,x,3.2,z,0xffe4b8,10,.8) for x,z in C]; finish(m,reach=2.,floor=None)
# ============================================================ A PAVILION FROM GWANGJU, put together by hand beside a duck pond
@land
def denman():
    m=new('denman'); lt=LITE[0]; ST=stains(0xc8c0ae,.07,.4,421,.06); RD=0x9c3b2c; GN=0x2f8a72; BL=0x2f5f9a; Y0=.95; W,D=8.4,5.6; X=(-W/2,-W/6,W/6,W/2); Z=(-D/2,D/2); m.surf('ashlar',ST); B=rect(W+3.2,D+3.2); walls(m,ccw(B),-1.2,Y0-.16); molding(m,B,Y0-.16,[(0,0),(.1,.02),(.1,.16),(-.5,.16)]); m.surf('ashlar',0xd6cebc); lid(m,ccw(off(ccw(B),-.4)),Y0); sol(m,-(W+3.2)/2,(W+3.2)/2,-(D+3.2)/2,(D+3.2)/2,-1,Y0,'floor')
    for k in range(4): m.surf('ashlar',ST); m.slab(-1.7,1.7,-.6,Y0*(4-k)/5,(D+3.2)/2+k*.34,(D+3.2)/2+(k+1)*.34); sol(m,-1.7,1.7,(D+3.2)/2+k*.34,(D+3.2)/2+(k+1)*.34,-.6,Y0*(4-k)/5,'step')
    for x in X:
        for z in Z: m.surf('ashlar',ST); m.box((.62,.34,.62),(x,Y0+.17,z)); m.col(RD); m.lathe([(.21,Y0+.34),(.19,Y0+3.3)],6 if lt else 12,(x,0,z),caps=False); m.col(GN); m.lathe([(.215,Y0+2.7),(.215,Y0+3.3)],6 if lt else 12,(x,0,z),caps=False); sol(m,x-.22,x+.22,z-.22,z+.22,0,4)
    y=Y0+3.3; m.col(GN); [m.slab(-W/2-.35,W/2+.35,y,y+.42,z-.13,z+.13) for z in Z]; [m.slab(x-.13,x+.13,y,y+.42,-D/2-.3,D/2+.3) for x in X]
    if not lt:      # the paint on the beams: bands of red, blue, white, gold
        for z,s in((D/2+.135,1),(-D/2-.135,-1)):
            m.push((0,0,z),(0,0 if s>0 else math.pi,0))
            for k in range(3):
                c=(-1+k)*W/3; [ (m.col(q),m.slab(c+u-.09,c+u+.09,y+.03,y+.39,0,.012)) for u,q in((-1.15,0xf0e8d0),(-.95,BL),(-.75,0xd8a53a),(-.55,RD),(.55,RD),(.75,0xd8a53a),(.95,BL),(1.15,0xf0e8d0))]; m.col(0xf0e8d0); m.mesh([(c+math.sin(t)*.17,y+.21+math.cos(t)*.17,.014) for t in np.linspace(0,TAU,9)[:-1]],[tuple(range(8))[::-1]]); m.col(0xd8428c); m.mesh([(c+math.sin(t)*.10,y+.21+math.cos(t)*.10,.018) for t in np.linspace(0,TAU,7)[:-1]],[tuple(range(6))[::-1]])
            for x in X: 
                for j,(w,q) in enumerate(((.55,BL),(.8,RD),(1.05,GN))): m.col(q); m.box((w,.13,.34),(x if s>0 else -x,y+.50+j*.15,.02)); m.col(0xf0e8d0); m.box((w+.03,.025,.36),(x if s>0 else -x,y+.555+j*.15,.02))
            m.pop()
        m.col(RD); [m.slab(-W/2+k*W/3+.3,-W/2+(k+1)*W/3-.3,Y0+.55,Y0+.62,z-.04,z+.04) for k in(0,2) for z in Z]; [m.slab(x-.03,x+.03,Y0+.02,Y0+.6,z-.03,z+.03) for z in Z for k in(0,2) for x in np.linspace(-W/2+k*W/3+.3,-W/2+(k+1)*W/3-.3,6)]; [m.slab(s*W/2-.04,s*W/2+.04,Y0+.55,Y0+.62,-D/2+.2,D/2-.2) for s in(-1,1)]; [m.slab(s*W/2-.03,s*W/2+.03,Y0+.02,Y0+.6,z-.03,z+.03) for s in(-1,1) for z in np.linspace(-D/2+.3,D/2-.3,9)]
        [sol(m,-W/2+k*W/3,-W/2+(k+1)*W/3,z-.1,z+.1,0,Y0+.62) for k in(0,2) for z in Z]; [sol(m,s*W/2-.1,s*W/2+.1,-D/2,D/2,0,Y0+.62) for s in(-1,1)]; [m.slab(-W/2-1.7,W/2+1.7,y+.95,y+1.02,z-.04,z+.04) or None for z in(-D/2-.9,D/2+.9)]
        m.col(0x7a5236); [m.tube([(x,y+1.02,s*.6),(x,y+1.0,s*(D/2+1.5))],.055,4) for x in np.arange(-W/2-1.4,W/2+1.5,.42) for s in(-1,1)]
    TL=0x555b60; E=eaves(m,W+4.4,D+4.4,4.6,y+.95,2.5,.75,TL,n=4 if lt else 10,k=3 if lt else 6,under=0x3f8f78,power=1.35)
    m.col(0x3f4448); m.slab(-2.5,2.5,y+3.35,y+3.85,-.17,.17); m.col(0xe8e2d2); m.slab(-2.55,2.55,y+3.42,y+3.52,-.19,.19); m.col(0x3f4448)
    for s in(-1,1): m.lathe([(.3,y+3.3),(.34,y+3.9),(.16,y+4.3),(.05,y+4.6)],6,(s*2.55,0,0),caps=False)
    if not lt:
        for G in E:      # the hips
            q=[G[j][0] for j in range(len(G))]; m.col(0x3f4448); m.tube([(p[0],p[1]+.08,p[2]) for p in q],.13,5); m.col(0xe8e2d2); m.ball(.17,(q[0][0],q[0][1]+.10,q[0][2]),6,4)
        m.col(0x2f5f9a); m.box((1.9,.62,.08),(0,y+.62,D/2+.42)); m.col(0xe8c86a); m.box((2.05,.06,.1),(0,y+.95,D/2+.42)); m.box((2.05,.06,.1),(0,y+.29,D/2+.42)); say(m,'GWANGJU',(0,y+.62,D/2+.47),.32,'serif',max=1.7); m.col(0xffd9a0,NIGHT); m.ball(.2,(0,y-.35,0),8,6); m.col(RD); m.cyl(.05,.5,(0,y-.2,0),n=5)
        for x in(-6.4,6.4): m.surf('ashlar',ST); m.lathe([(.34,-.4),(.34,.16),(.12,.25),(.12,1.0),(.36,1.12),(.36,1.2)],6,(x,0,6.),caps=False); m.col(0xffdca8,NIGHT); m.box((.34,.34,.34),(x,1.38,6.)); m.surf('ashlar',ST); m.lathe([(.55,1.55),(.12,1.85),(.02,2.0)],6,(x,0,6.),caps=False); sol(m,x-.35,x+.35,5.65,6.35,0,1.9); lamp(m,x,1.5,6.,0xffcf90,6,.7)
        prop(m,'tree_bush2',-8.4,2.,0,1.); prop(m,'tree_bush2',8.4,1.,1,1.1); prop(m,'tree_grass_tall',-8.,-3.6,0,1.); prop(m,'prop_bench',9.4,6.4,-.6)
    lamp(m,0,y-.4,0,0xffd9a0,10,1.); finish(m,reach=2.)
# ============================================================ THE BLUE HOLE: where the river begins, a ring of stone round a spring
@land
def bluehole():
    m=new('bluehole'); lt=LITE[0]; ST=stains(0xd2c4a4,.09,.5,431,.10); RB=stains(0xc0ae8a,.12,.6,432,.10); n=8; r=3.5; O=[(math.sin(TAU*(k+.5)/n)*r,math.cos(TAU*(k+.5)/n)*r) for k in range(n)]; I_=[(x*.84,z*.84) for x,z in O]
    m.surf('rubble',RB); walls(m,ccw(O),-.8,.62); Oi=ccw(I_)[::-1]; [m.quad((a[0],-2.6,a[1]),(b[0],-2.6,b[1]),(b[0],.62,b[1]),(a[0],.62,a[1])) for a,b in zip(Oi,Oi[1:]+Oi[:1])]
    m.surf('ashlar',ST,1.4); molding(m,O,.62,[(0,0),(.12,.02),(.12,.2),(-.68,.2),(-.68,0)]); pool(m,ccw(I_),.36,1.,0x64c8cc,0x0f3f66)
    for k in range(n): a,b=np.array(O[k]),np.array(O[(k+1)%n]); c=(a+b)/2; m.push((c[0]*.92,0,c[1]*.92),(0,math.atan2(c[0],c[1]),0)); sol(m,-1.4,1.4,-.3,.3,-.5,.82); m.pop()
    if not lt:
        m.surf('flatroof' if 0 else 'rubble',0xcdbd9a,1.2); Q=[(math.sin(TAU*(k+.5)/n)*6.1,math.cos(TAU*(k+.5)/n)*6.1) for k in range(n)]; [m.quad((O[k][0],.05,O[k][1]),(Q[k][0],.05,Q[k][1]),(Q[(k+1)%n][0],.05,Q[(k+1)%n][1]),(O[(k+1)%n][0],.05,O[(k+1)%n][1]),uv=((k,0),(k,1),(k+1,1),(k+1,0))) for k in range(n)]; m.surf('ashlar',ST); molding(m,Q,-.3,[(0,0),(.22,.0),(.22,.40),(-.02,.40)])
        m.push((4.9,0,4.9),(0,math.pi/4,0)); m.surf('limestone',0xdccaa4); m.box((1.7,1.25,.34),(0,.62,0)); m.col(0x4a3f30); m.box((1.35,.8,.04),(0,.72,.18)); m.col(0xe8d9a8); say(m,'THE BLUE HOLE',(0,.93,.205),.13,'slab',max=1.2); say(m,'SPRING OF THE',(0,.72,.205),.09,'slab',max=1.2); say(m,'SAN ANTONIO RIVER',(0,.55,.205),.09,'slab',max=1.2); sol(m,-.9,.9,-.3,.3,0,1.3); m.pop()
        for i in range(9): t=TAU*i/9+.2; R=random.Random(i); m.surf('rubble',RB); m.ball(.35+.3*R.random(),(math.sin(t)*7.1,.1,math.cos(t)*7.1),7,4,(1.3,.7,1.))
        [prop(m,i,x,z,x,k) for i,x,z,k in(('tree_cypress1',-8.4,-5.2,.9),('tree_fern',-6.9,2.,1.),('tree_fern',-7.2,-1.4,1.2),('tree_fern',2.2,-7.2,1.),('tree_bush1',6.8,-4.6,1.),('prop_bench',-5.2,7.6,0))]
    lamp(m,0,1.2,0,0x9fe0e8,8,.35); finish(m,reach=2.,floor=None)
# ============================================================ SAN PEDRO SPRINGS: the bandstand under the oaks, the old stone house
@land
def bandstand():
    m=new('bandstand'); lt=LITE[0]; WH=0xf2ecdc; n=8; r=4.6; O=[(math.sin(TAU*(k+.5)/n)*r,math.cos(TAU*(k+.5)/n)*r) for k in range(n)]; Y0=1.25; m.surf('limestone',stains(0xdccaa4,.08,.4,441,.08)); walls(m,ccw(O),-.8,Y0-.1); m.surf('planks',0xb49a72); lid(m,ccw(off(ccw(O),.15)),Y0); m.surf('ashlar',0xe0d2b0); molding(m,O,Y0-.14,[(0,0),(.16,.02),(.16,.14)]); sol(m,-3.9,3.9,-3.9,3.9,-.5,Y0,'floor')
    for k in range(5): m.surf('ashlar',0xd6c6a2); m.slab(-1.3,1.3,-.5,Y0*(5-k)/6,r*.924+k*.3,r*.924+(k+1)*.3); sol(m,-1.3,1.3,r*.924+k*.3,r*.924+(k+1)*.3,-.5,Y0*(5-k)/6,'step')
    for k,(x,z) in enumerate(O):
        m.col(WH); m.lathe([(.16,Y0),(.16,Y0+.5),(.09,Y0+.6),(.08,Y0+2.9),(.15,Y0+3.05)],5 if lt else 9,(x*.94,0,z*.94),caps=False); a,b=np.array(O[k])*.94,np.array(O[(k+1)%n])*.94; c=(a+b)/2; L_=np.linalg.norm(b-a); front=c[1]>r*.8 and abs(c[0])<.1
        m.push((c[0],0,c[1]),(0,math.atan2(c[0],c[1]),0)); m.col(WH); m.slab(-L_/2,L_/2,Y0+3.0,Y0+3.35,-.07,.07)
        if not lt: 
            if not front: m.slab(-L_/2,L_/2,Y0+.86,Y0+.93,-.05,.05); m.slab(-L_/2,L_/2,Y0+.12,Y0+.17,-.03,.03); [m.slab(q-.025,q+.025,Y0+.15,Y0+.88,-.02,.02) for q in np.linspace(-L_/2+.2,L_/2-.2,11)]; sol(m,-L_/2,L_/2,-.1,.1,0,Y0+.93)
            [m.mesh([(s*L_/2,Y0+3.,.03),(s*(L_/2-.75),Y0+3.,.03),(s*L_/2,Y0+2.3,.03)],[(0,1,2) if s>0 else (2,1,0)]) for s in(-1,1)]; [m.mesh([(s*L_/2,Y0+3.,-.03),(s*(L_/2-.75),Y0+3.,-.03),(s*L_/2,Y0+2.3,-.03)],[(2,1,0) if s>0 else (0,1,2)]) for s in(-1,1)]; m.col(0xffe6ae,NIGHT); [m.ball(.05,(q,Y0+2.96,.12),5,3) for q in np.linspace(-L_/2+.2,L_/2-.2,6)]
        m.pop()
    E=[(math.sin(TAU*(k+.5)/n)*(r+.75),math.cos(TAU*(k+.5)/n)*(r+.75)) for k in range(n)]; m.surf('seam',0x8f3a2e); prof=((r+.75,Y0+3.3),(r-.4,Y0+3.95),(1.9,Y0+5.0),(1.5,Y0+5.6),(.12,Y0+6.4)); 
    for (r0,y0),(r1,y1) in zip(prof,prof[1:]): [m.quad(*[(math.sin(TAU*(k+q+.5)/n)*rr,y,math.cos(TAU*(k+q+.5)/n)*rr) for q,rr,y in((0,r0,y0),(1,r0,y0),(1,r1,y1),(0,r1,y1))],uv=((k,0),(k+1,0),(k+1,1),(k,1))) for k in range(n)]
    m.col(0xe8dcc0); lid(m,ccw(off(ccw(O),.6)),Y0+3.3,False); m.col(0xc99a4a); m.ball(.17,(0,Y0+6.5,0),8,5); m.cyl(.03,.9,(0,Y0+6.5,0),n=5); lamp(m,0,Y0+2.9,0,0xffe0a8,11,1.1)
    if not lt: 
        for q in range(5): t=-1.2+q*.6; prop(m,'prop_bench',math.sin(t)*10.5,math.cos(t)*10.5,t+math.pi)
        prop(m,'prop_lampold',-6.4,5.6); prop(m,'prop_lampold',6.4,5.6)
    finish(m,reach=2.)
# ============================================================ KIDDIE PARK: a carousel that turns, a small wheel, cars that go round in circles, since 1925
@land
def kiddie():
    m=new('kiddie'); lt=LITE[0]; RD=0xc23a2f; YE=0xf0c23a; WH=0xf6efdc; TE=0x2f8f8a; BL=0x2f62a8; PK=0xd8588c; R=random.Random(9); cx,cz=-4.5,-1.
    m.surf('planks',0xb08a5e); m.lathe([(6.5,-.3),(6.5,.32),(.01,.32)],10 if lt else 28,(cx,0,cz),caps=False); sol(m,cx-5.6,cx+5.6,cz-5.6,cz+5.6,-.3,.32,'floor'); m.col(YE); m.cyl(.34,5.4,(cx,.3,cz),n=8 if lt else 14); sol(m,cx-.4,cx+.4,cz-.4,cz+.4,0,5)
    if not lt: m.part('carousel',(cx,0,cz))
    m.push((cx,0,cz)); n=8 if lt else 16
    for k in range(n):      # the top in stripes, a crown of round boards
        a0,a1=TAU*k/n,TAU*(k+1)/n; q=lambda a,r,y:(math.sin(a)*r,y,math.cos(a)*r); m.col((RD,WH)[k%2]); m.quad(q(a0,6.7,3.9),q(a1,6.7,3.9),q(a1,.5,6.1),q(a0,.5,6.1)); m.col((WH,YE)[k%2]); m.quad(q(a0,6.72,3.25),q(a1,6.72,3.25),q(a1,6.72,3.95),q(a0,6.72,3.95)); m.col(0xe8d8b0); m.quad(q(a1,6.7,3.27),q(a0,6.7,3.27),q(a0,.4,3.5),q(a1,.4,3.5))
        if not lt: m.push(q((a0+a1)/2,6.74,3.6),(0,(a0+a1)/2,0)); m.col((TE,PK,BL)[k%3]); m.mesh([(math.sin(t)*.42,math.cos(t)*.36,.02) for t in np.linspace(0,TAU,13)[:-1]],[tuple(range(12))[::-1]]); m.col(YE); m.mesh(*star(.22,(0,0,.03))); m.pop(); m.col(0xfff0b8,NIGHT); [m.ball(.055,q(a0+(a1-a0)*j/3,6.78,y),4,3) for j in range(3) for y in(3.28,3.92)]
    m.col(YE); m.ball(.35,(0,6.3,0),8,5); m.cyl(.04,1.1,(0,6.4,0),n=5); m.col(RD); m.mesh([(0,7.5,0),(0,7.1,0),(.8,7.25,0)],[(0,1,2),(2,1,0)])
    def horse(x,z,a,y,c,mane,saddle):
        m.push((x,y,z),(0,a,0)); m.col(0xd8b04a); m.cyl(.03,3.2-y,(0,0,0),n=5); 
        if lt: m.col(c); m.box((.34,.5,1.1),(0,.95,0)); m.pop(); return
        m.col(c); m.ball(.27,(0,1.0,0),9,6,(.86,.95,1.9)); m.tube([(0,1.1,.38),(0,1.42,.62),(0,1.62,.70)],.15,7,caps=True); m.tube([(0,1.66,.66),(0,1.58,.98)],.105,6); [m.mesh([(s*.05,1.74,.62),(s*.12,1.74,.64),(s*.08,1.9,.64)],[(0,1,2),(2,1,0)]) for s in(-1,1)]
        for s,zz,k1,k2 in((-1,.36,.34,.20),(1,.36,.42,.42),(-1,-.36,-.22,-.36),(1,-.36,-.40,-.62)): m.tube([(s*.13,.95,zz),(s*.14,.62,zz+k1*.6),(s*.14,.34,zz+k2*.8)],.055,5)
        m.col(mane); m.tube([(0,1.72,.58),(0,1.48,.50),(0,1.22,.30)],.07,5); m.tube([(0,1.08,-.48),(0,.98,-.74),(0,.62,-.80)],.07,5); m.col(saddle); m.ball(.29,(0,1.10,-.02),8,4,(.86,.72,.95)); m.col(YE); m.box((.50,.05,.10),(0,1.02,.34)); m.pop()
    P_=((0xf2ead8,0xc98a4a,RD),(0x6a4a34,0x2a2420,TE),(0xd8d4cc,0x6a6a70,BL),(0x2a2628,0xe8e0d0,PK),(0xc98f5a,0xf0e6cc,TE),(0xf2ead8,0x3a2f2a,BL))
    for k in range(6 if lt else 12): a=TAU*k/(6 if lt else 12); r=5.3 if k%2 else 3.9; horse(math.sin(a)*r,math.cos(a)*r,a+math.pi/2,.32+.34*(k%3),*P_[k%6])
    m.pop()
    if not lt: m.node=''
    # the little wheel
    wx,wz,cy,r=8.2,-3.,4.9,3.7; m.col(TE); [m.tube([(wx+s*2.,0,wz+q*.9),(wx,cy,wz+q*.75)],.08,5) for s in(-1,1) for q in(-1,1)]; m.tube([(wx,cy,wz-.8),(wx,cy,wz+.8)],.10,6); sol(m,wx-2.2,wx+2.2,wz-1.2,wz+1.2,0,2.4)
    if not lt: m.part('wheel',(wx,cy,wz))
    m.push((wx,cy,wz))
    for q in(-.42,.42): m.col(WH); m.tube([(math.sin(t)*r,math.cos(t)*r,q) for t in np.linspace(0,TAU,9 if lt else 21)],.05,4,caps=False); [m.tube([(0,0,q),(math.sin(t)*r,math.cos(t)*r,q)],.035,3,caps=False) for t in np.linspace(0,TAU,9)[:-1]]
    for k in range(8): t=TAU*k/8; m.col((RD,YE,TE,BL,PK,0xe8803a,0x6a9a3a,WH)[k]); m.box((.72,.5,.7),(math.sin(t)*r,math.cos(t)*r-.36,0)); m.box((.8,.06,.78),(math.sin(t)*r,math.cos(t)*r+.42,0))
    if not lt: m.col(0xfff0b8,NIGHT); [m.ball(.06,(math.sin(t)*(r+.05),math.cos(t)*(r+.05),q),4,3) for t in np.linspace(0,TAU,25)[:-1] for q in(-.46,.46)]
    m.pop()
    if not lt: m.node=''
    if not lt:
        # cars on a ring, the ticket booth, the arch, a picket fence
        ax,az=5.4,6.2; m.surf('concrete',0xc8bfae); m.lathe([(3.1,.05),(1.5,.05)],24,(ax,0,az),caps=False)
        for k in range(6): t=TAU*k/6+.3; m.push((ax+math.sin(t)*2.3,.05,az+math.cos(t)*2.3),(0,t+math.pi/2,0)); m.col((RD,BL,YE,TE,PK,0xe8803a)[k]); m.box((.56,.26,1.1),(0,.30,0),bevel=.06); m.box((.5,.2,.4),(0,.5,-.34),bevel=.05); m.col(0x2a2628); [m.lathe([(.13,-.05),(.13,.05)],8,(s*.29,.14,z),(0,0,math.pi/2)) for s in(-1,1) for z in(-.34,.34)]; m.col(0xf0e8c8,NIGHT); [m.ball(.05,(s*.18,.32,.55),5,3) for s in(-1,1)]; m.pop()
        m.col(YE); m.cyl(.3,.9,(ax,0,az),n=10); m.col(RD); m.lathe([(1.5,1.9),(.1,2.5)],10,(ax,0,az),caps=False); m.lathe([(.1,1.9),(1.5,1.9)],10,(ax,0,az),caps=False); m.col(WH); m.cyl(.06,1.2,(ax,.8,az),n=6); sol(m,ax-2.9,ax+2.9,az-2.9,az+2.9,0,.5)
        m.push((-9.6,0,8.4),(0,.5,0)); m.surf('planks',WH); m.box((1.8,2.3,1.8),(0,1.15,0)); m.col(0x2a3034); m.box((1.1,.8,.05),(0,1.5,.9)); m.col(TE); m.box((1.3,.08,.35),(0,1.06,.98)); [ (m.col((RD,WH)[j%2]),m.quad((-1.2+j*.4,2.3,1.35),(-.8+j*.4,2.3,1.35),(-.8+j*.4,2.95,-1.),(-1.2+j*.4,2.95,-1.))) for j in range(6)]; m.col(RD); say(m,'TICKETS',(0,2.05,.93),.26,'round',max=1.5); sol(m,-.9,.9,-.9,.9,0,2.6); m.pop()
        for s in(-1,1): m.col((RD,BL)[s>0]); m.cyl(.16,4.1,(s*3.,0,11.4),n=10); m.col(YE); m.ball(.26,(s*3.,4.3,11.4),8,5); sol(m,s*3.-.2,s*3.+.2,11.2,11.6,0,4)
        m.push((0,0,11.4)); m.col(TE); n=14; T=[math.pi*k/n for k in range(n+1)]; [m.quad((-math.cos(a)*3.1,3.5+math.sin(a)*1.5,.1),(-math.cos(b)*3.1,3.5+math.sin(b)*1.5,.1),(-math.cos(b)*3.1,4.5+math.sin(b)*1.6,.1),(-math.cos(a)*3.1,4.5+math.sin(a)*1.6,.1)) if 0 else m.quad((-math.cos(a)*3.1,3.3+math.sin(a)*1.2,.1),(-math.cos(b)*3.1,3.3+math.sin(b)*1.2,.1),(-math.cos(b)*3.1,4.3+math.sin(b)*1.7,.1),(-math.cos(a)*3.1,4.3+math.sin(a)*1.7,.1)) for a,b in zip(T,T[1:])]; [m.quad((-math.cos(b)*3.1,3.3+math.sin(b)*1.2,-.1),(-math.cos(a)*3.1,3.3+math.sin(a)*1.2,-.1),(-math.cos(a)*3.1,4.3+math.sin(a)*1.7,-.1),(-math.cos(b)*3.1,4.3+math.sin(b)*1.7,-.1)) for a,b in zip(T,T[1:])]
        for s in(1,-1): m.push((0,0,0),(0,0 if s>0 else math.pi,0)); m.col(0xffe9a0,SIGN); say(m,'KIDDIE PARK',(0,5.0,.12),.62,'round',max=4.4); say(m,'1925',(0,4.46+.08,.12),.30,'round') if s<0 else None; m.pop()
        m.col(0xfff0b8,NIGHT); [m.ball(.06,(-math.cos(a)*3.15,4.36+math.sin(a)*1.74,.0),4,3) for a in np.linspace(0,math.pi,17)]; m.pop()
        m.col(WH)
        for x0,x1 in((-13.5,-3.4),(3.4,13.5)): [m.slab(x0,x1,y,y+.08,11.34,11.40) for y in(.3,.75)]; [m.slab(x-.045,x+.045,.05,1.02,11.40,11.44) for x in np.arange(x0+.1,x1,.26)]; sol(m,x0,x1,11.3,11.5,0,1.)
        m.col(0x2a2628); X=[(-13,3.6,11.4),(-3,4.4,11.4),(cx,6.7,cz),(3,4.4,11.4),(13,3.6,11.4)]
        for a,b in((X[0],X[1]),(X[1],X[2]),(X[2],X[3]),(X[3],X[4])): P=[tuple(np.array(a)*(1-t)+np.array(b)*t-(0,math.sin(t*math.pi)*.8,0)) for t in np.linspace(0,1,9)]; m.col(0x2a2628); m.tube(P,.015,3,caps=False); [ (m.col((0xffd070,0xff8a7a,0x9fe0ff,0xb8f09a)[j%4],NIGHT),m.ball(.08,(p[0],p[1]-.1,p[2]),5,3)) for j,p in enumerate(P[1:-1])]
        [ (m.col(0x5a5f64),m.cyl(.05,3.7,(x,0,11.4),n=6)) for x in(-13,13)]; prop(m,'prop_popcorn',9.6,8.8,-.5); prop(m,'prop_bench',-11.6,3.,1.2); prop(m,'prop_bench',11.8,3.6,-1.4); prop(m,'prop_balloon' if 0 else 'prop_trashcan',10.9,9.6)
        m.meta['ride']=dict(wheel=dict(part='wheel',turn=.32),spin=[dict(part='carousel',turn=.42)])
    lamp(m,cx,4.6,cz+3.,0xffe0a0,12,1.2); lamp(m,wx,3.,wz+2,0xffd0b0,9,.8); lamp(m,0,4.,10.6,0xffe6a8,9,.8); finish(m,reach=2.)
# ============================================================ HAYS STREET BRIDGE: wrought iron of 1881, moved here in 1910; a tall truss, a lower one, planks underfoot
@land
def haysbridge():
    m=new('haysbridge'); lt=LITE[0]; IR=0x6a4438; IR2=0x7d5040; W=6.4; Y=5.6; CN=stains(0xcfc4ae,.09,.4,451,.10); SP=((-34.,26.,8.2,12),(26.,59.,6.4,7)); RL=0x8a8f92
    def bar(a,b,r=.09,c=IR): m.col(c); m.tube([a,b],r,3 if lt else 5,caps=False)
    for x0,x1,h,n in SP:
        bw=(x1-x0)/n; X=[x0+k*bw for k in range(n+1)]
        for z in(-W/2-.35,W/2+.35):
            m.col(IR); m.slab(x0,x1,Y-.42,Y-.10,z-.14,z+.14); m.slab(X[1],X[-2],Y+h-.16,Y+h+.16,z-.16,z+.16); bar((X[0],Y-.2,z),(X[1],Y+h,z),.17); bar((X[-1],Y-.2,z),(X[-2],Y+h,z),.17)
            for k in range(1,n): bar((X[k],Y-.2,z),(X[k],Y+h,z),.10,IR2)
            for k in range(1,n-1):
                if not lt: bar((X[k],Y+h,z),(X[k+1],Y-.2,z),.045); bar((X[k+1],Y+h,z),(X[k],Y-.2,z),.045)
            if h>8 and not lt: [bar((X[k],Y+h,z),(X[min(n,k+2)],Y-.2,z),.04) for k in range(1,n//2)]; [bar((X[k],Y+h,z),(X[max(0,k-2)],Y-.2,z),.04) for k in range(n-1,n//2,-1)]
        if not lt:
            for k in range(1,n): bar((X[k],Y+h,-W/2-.35),(X[k],Y+h,W/2+.35),.08); [bar((X[k],Y+h,s*(W/2+.35)),(X[k+1],Y+h,-s*(W/2+.35)),.035) for s in(-1,1) if k<n-1]
            for q in(1,-2):      # the portals: a lattice under a crest with the year on it
                x=X[q]; m.push((x,0,0),(0,math.pi/2 if q<0 else -math.pi/2,0)); m.col(IR); m.slab(-W/2-.3,W/2+.3,Y+h-1.1,Y+h-.98,-.05,.05); [m.tube([(u,Y+h-1.04,0),(u+.55*s,Y+h,0)],.03,3,caps=False) for u in np.arange(-W/2,W/2-.3,.55) for s in(1,)]; [m.tube([(u+.55,Y+h-1.04,0),(u,Y+h,0)],.03,3,caps=False) for u in np.arange(-W/2,W/2-.3,.55)]
                if q==1 and h>8 or q==-2 and h<8: m.col(IR); m.slab(-1.5,1.5,Y+h+.1,Y+h+.8,-.06,.06); m.col(0xe8dcc0); say(m,'1881',(0,Y+h+.45,.07),.42,'slab'); [m.mesh([(s*1.5,Y+h+.1,0),(s*1.5,Y+h+.8,0),(s*2.5,Y+h+.1,0)],[(0,1,2),(2,1,0)]) for s in(-1,1)]
                m.pop()
    x0,x1=-34.,59.; m.surf('planks',0x9a7c58); m.quad((x0,Y+.06,W/2),(x1,Y+.06,W/2),(x1,Y+.06,-W/2),(x0,Y+.06,-W/2),uv=((0,0),(50,0),(50,3.2),(0,3.2))); m.surf('planks',0x6e5840); m.quad((x0,Y-.12,-W/2),(x1,Y-.12,-W/2),(x1,Y-.12,W/2),(x0,Y-.12,W/2),uv=((0,0),(50,0),(50,3.2),(0,3.2))); m.col(IR); [m.slab(x-.09,x+.09,Y-.5,Y-.12,-W/2-.4,W/2+.4) for x in np.arange(x0,x1+.1,5.33 if not lt else 16)]; sol(m,x0,x1,-W/2,W/2,Y-.5,Y+.06,'floor')
    for x,w in((x0,2.6),(26.,1.6),(x1,2.6)):      # piers of concrete
        for s in(-1,1): m.surf('concrete',CN); m.lathe([(1.05,-3.),(.95,Y-1.5),(1.2,Y-1.3),(1.2,Y-.5)],8 if lt else 14,(x,0,s*(W/2+.1)),caps=False); lid(m,ccw([(x+math.sin(t)*1.2,s*(W/2+.1)+math.cos(t)*1.2) for t in np.linspace(0,TAU,13)[:-1]]),Y-.5); sol(m,x-1.,x+1.,s*(W/2+.1)-1.,s*(W/2+.1)+1.,-1,Y-.5)
        m.slab(x-.5,x+.5,Y-1.9,Y-.6,-W/2,W/2)
    # the ways up: concrete with a rail, a step every meter
    for s,xa,L_ in((-1,x0,30.),(1,x1,30.)):
        n=2 if lt else 30; X=[xa+s*L_*k/n for k in range(n+1)]; H=[(Y+.06)*(1-k/n)+(-1.2 if s<0 else 1.0)*(k/n) for k in range(n+1)]
        for k in range(n):
            a,b=(X[k],H[k]),(X[k+1],H[k+1]); q=[(a[0],a[1],W/2),(b[0],b[1],W/2),(b[0],b[1],-W/2),(a[0],a[1],-W/2)]; m.surf('concrete',0xbdb3a0); m.quad(*(q if s>0 else q[::-1]),uv=((0,0),(L_/n/3,0),(L_/n/3,2),(0,2)))
            m.surf('concrete',CN)
            for z in(-1,1): q=[(a[0],-3.,z*W/2+z*.3),(b[0],-3.,z*W/2+z*.3),(b[0],b[1]+.95,z*W/2+z*.3),(a[0],a[1]+.95,z*W/2+z*.3)]; m.quad(*(q if s*z>0 else q[::-1]),uv=((k*.4,0),(k*.4+.4,0),(k*.4+.4,(b[1]+4)/3),(k*.4,(a[1]+4)/3))); q=[(a[0],a[1],z*W/2),(b[0],b[1],z*W/2),(b[0],b[1]+.95,z*W/2),(a[0],a[1]+.95,z*W/2)]; m.quad(*(q[::-1] if s*z>0 else q)); q=[(a[0],a[1]+.95,z*W/2),(b[0],b[1]+.95,z*W/2),(b[0],b[1]+.95,z*(W/2+.3)),(a[0],a[1]+.95,z*(W/2+.3))]; m.quad(*(q[::-1] if s*z>0 else q))
            if not lt: u0,u1=min(a[0],b[0]),max(a[0],b[0]); sol(m,u0,u1,-W/2,W/2,-3,max(a[1],b[1])-.02,'step'); [sol(m,u0,u1,z*W/2+(0 if z>0 else -.3),z*W/2+(.3 if z>0 else 0),-3,max(a[1],b[1])+.95) for z in(-1,1)]
    for z in(-1,1):
        m.col(RL); [m.slab(x0,x1,Y+y,Y+y+.06,z*(W/2-.05)-.03,z*(W/2-.05)+.03) for y in((1.15,) if lt else (.35,.75,1.15))]; [m.slab(x-.03,x+.03,Y,Y+1.2,z*(W/2-.05)-.03,z*(W/2-.05)+.03) for x in np.arange(x0,x1+.1,2.667)] if not lt else None; sol(m,x0,x1,z*(W/2)-.08,z*(W/2)+.08,Y,Y+1.2)
    if not lt:
        for x in(-26,-11,4,19,34,49): m.col(0x2a2d30); m.cyl(.05,3.4,(x,Y,-W/2+.25),n=6); m.col(0xffe2ac,NIGHT); m.ball(.17,(x,Y+3.5,-W/2+.25),7,5); lamp(m,x,Y+3.3,-W/2+.6,0xffd89a,9,.9)
        [prop(m,'prop_bench',x,-W/2+.7,0,1.,Y+.06) for x in(-3,42)]
    finish(m,reach=2.)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
