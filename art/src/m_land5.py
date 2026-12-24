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
        [prop(m,i,x,z,x,1.) for i,x,z in(('tree_agave',-17,-8),('tree_yucca',17,-8),('tree_bluestem',-16,6.4),('tree_bluestem',16.4,6.),('tree_sage',-8,10.8),('tree_sage',9,10.8))]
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
        prop(m,'tree_shrub2',-8.4,2.,0,1.); prop(m,'tree_shrub2',8.4,1.,1,1.1); prop(m,'tree_bluestem',-8.,-3.6,0,1.); prop(m,'prop_bench',9.4,6.4,-.6)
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
        [prop(m,i,x,z,x,k) for i,x,z,k in(('tree_cypress1',-8.4,-5.2,.9),('tree_fern',-6.9,2.,1.),('tree_fern',-7.2,-1.4,1.2),('tree_fern',2.2,-7.2,1.),('tree_shrub1',6.8,-4.6,1.),('prop_bench',-5.2,7.6,0))]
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
def carousel(m,cx,cz,pal):      # twelve horses under a striped top; it turns by itself (part carousel)
    lt=LITE[0]; RD,WH,YE,TE,PK,BL=pal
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
# ============================================================ KIDDIE PARK: a carousel that turns, a small wheel, cars that go round in circles, since 1925
@land
def kiddie():
    m=new('kiddie'); lt=LITE[0]; RD=0xc23a2f; YE=0xf0c23a; WH=0xf6efdc; TE=0x2f8f8a; BL=0x2f62a8; PK=0xd8588c; R=random.Random(9); cx,cz=-4.5,-1.
    carousel(m,cx,cz,(RD,WH,YE,TE,PK,BL))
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
        n=2 if lt else 30; X=[xa+s*L_*k/n for k in range(n+1)]; H=[(Y+.06)*(1-k/n)+(-2.42 if s<0 else 1.0)*(k/n) for k in range(n+1)]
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
def sides(P): Q=ccw(P); return [(i,'f' if Q[i][1]>0 and Q[(i+1)%4][1]>0 else 'b' if Q[i][1]<0 and Q[(i+1)%4][1]<0 else 'r' if Q[i][0]>0 else 'l') for i in range(4)]
def box(m,L_,y0,y1,layer,c,uvs=2.4): big(m,layer,c); m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,y1,0),(-L_/2,y1,0),uv=((0,0),(L_/uvs,0),(L_/uvs,(y1-y0)/uvs),(0,(y1-y0)/uvs)))
# ============================================================ THE SPANISH GOVERNOR'S PALACE: one long low house of whitewashed adobe, walls a meter thick, the date over the door
@land
def palace():
    m=new('palace'); lt=LITE[0]; WW=stains(0xf0e8d6,.05,.5,461,.12,0,.05); ST=0xcdb890; WD=0x5a3f28; P=rect(30.2,15.4); H=5.1; m.surf('adobe',WW); walls(m,off(ccw(P),.1),-1.6,.02)
    for i,s_ in sides(P):
        L_=edge(m,P,i); big(m,'adobe',WW,1.4); hs=[]; X=[]
        if s_=='f': X=[-11.8,-7.4,7.2,11.6]; hs=[dict(p=arch(0,0,4.4,3.15,.9),d=.2,fill=None,rev=ST,open=1)]+[dict(p=arch(x,1.05,1.5,2.1,0),d=.45,fill='glass',room=(HOME,.0),frame=WD,bars=(1,1),rev=0xe4dac4) for x in X]
        else: X=[-L_/2+(k+.5)*L_/max(2,round(L_/6)) for k in range(max(2,round(L_/6)))]; hs=[dict(p=arch(x,1.2,1.2,1.7,0),d=.42,fill='glass',room=(HOME,.0),frame=WD,bars=(2,2),rev=0xe4dac4) for x in X]
        wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs if not lt else hs[:1] if s_=='f' else [])
        if not lt:
            m.col(WD)
            for x in X:      # bars of turned wood, a lintel of one beam
                w=.75 if s_=='f' else .6; y0,y1=(1.05,3.15) if s_=='f' else (1.2,2.9); m.surf('planks',WD); m.slab(x-w-.35,x+w+.35,y1,y1+.26,-.2,.05); m.col(WD); [m.lathe([(.035,y0),(.05,y0+.3),(.03,(y0+y1)/2),(.05,y1-.3),(.035,y1)],5,(q,0,-.12),caps=False) for q in np.linspace(x-w+.14,x+w-.14,5 if s_=='f' else 4)]; m.surf('ashlar',ST); m.slab(x-w-.12,x+w+.12,y0-.14,y0,-.3,.10)
            m.surf('planks',0x7a5a3c); [m.slab(x-.11,x+.11,H-.95,H-.73,0,.62) for x in np.arange(-L_/2+1.2,L_/2-.8,2.35 if s_=='f' else 2.9)]
        if s_=='f':
            m.surf('ashlar',ST,1.4); trim(m,arch(0,0,4.4,3.15,.9),.5,.16,0,True); m.slab(-.62,.62,3.05,4.35,0,.26); m.col(0xe6d6b2); m.slab(-.48,.48,3.2,4.2,.26,.30)
            if not lt:
                real_door(m,0,-.02,w=4.1,h=2.27,top=2.35,wide=4.4,c=WD); m.surf('planks',WD); m.quad((-2.2,2.35,-.1),(2.2,2.35,-.1),(2.2,3.2,-.1),(-2.2,3.2,-.1)) if 0 else None; pane(m,-2.1,2.1,2.4,3.05,-.17,HALL,0); m.col(WD); [m.slab(x-.04,x+.04,2.35,3.1,-.17,-.08) for x in(-1.4,-.7,0,.7,1.4)]
                m.col(0x6a5236); [m.mesh([(sx*.05,3.72,.31),(sx*.36,3.95,.31),(sx*.40,3.62,.31),(sx*.18,3.40,.31),(0,3.36,.31)],[(0,1,2,3,4) if sx<0 else (4,3,2,1,0)]) for sx in(-1,1)]; m.ball(.06,(-.05,3.98,.32),6,4); m.ball(.06,(.05,3.98,.32),6,4); m.col(0x4a3826); say(m,'1749',(0,3.27,.31),.13,'slab'); door_at(m,0,.1,4.1,2.27,0,'open')
                for q in(-1,1): m.col(0x2a2622); m.box((.10,.10,.4),(q*2.95,2.75,.2)); m.box((.26,.4,.26),(q*2.95,2.5,.42)); m.col(0xffd9a0,NIGHT); m.box((.2,.3,.2),(q*2.95,2.5,.42)) if 0 else m.ball(.12,(q*2.95,2.46,.42),6,4); lamp(m,q*2.95,2.4,.9,0xffcf90,7,.8)
                m.col(0xd8c49a); m.box((1.0,.7,.05),(4.2,1.65,.03)); m.col(0x4a3a28); say(m,'SPANISH GOVERNORS',(4.2,1.78,.06),.085,'slab',max=.9); say(m,'PALACE',(4.2,1.6,.06),.10,'slab',max=.9)
        m.surf('adobe',WW); m.slab(-L_/2-.05,L_/2+.05,H,H+.42,-.5,.05,.06); m.pop()
    m.surf('flatroof',0xb8a888); lid(m,off(ccw(P),-.4),H+.05)
    if not lt: prop(m,'prop_bench',-9.6,9.4,0); prop(m,'tree_agave',-13.4,9.2,0,1.); prop(m,'tree_yucca',13.2,9.2,0,1.); prop(m,'prop_lampold',6.4,10.2)
    finish(m,reach=2.)
# ============================================================ A MANSION IN KING WILLIAM: cream plaster, a tower, porches on two floors with white iron, tall windows with green shutters
@land
def villa():
    m=new('villa'); lt=LITE[0]; CR=stains(0xeedcb2,.05,.35,471,.08,0,.04); WH=0xf8f2e4; GR=0x3f6450; FR=0x4a3a2c; P=rect(30.,16.2); H=9.0; TX0,TX1=-14.9,-9.2; m.surf('limestone',0xcdbb94); walls(m,off(ccw(P),.12),-1.8,.5)
    for i,s_ in sides(P):
        L_=edge(m,P,i); n=round(L_/3.3); bw=L_/n; X=[-L_/2+(k+.5)*bw for k in range(n)]; big(m,'stucco',CR); front=s_=='f'; hs=[]
        for x in X:
            for y,h in((.75,2.75),(5.05,2.6)):
                if front and abs(x)<2.9 and y<2: continue
                hs.append(dict(p=arch(x,y,1.15,h,.3 if s_!='f' else .575),d=.3,fill='glass',room=(HOME,y-.7),frame=FR,bars=(2,2),rev=0xe0cfa6))
        if front: hs.append(dict(p=arch(0,0,4.5,3.2,.5),d=.2,fill=None,rev=0xe0cfa6,open=1))
        if lt: rowwall(m,L_,0,H,n,[(1,1,1,0,HOME),(5,1,1,0,HOME)],'stucco',CR,u=i*7)
        else:
            wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.surf('ashlar',WH)
            for h in hs:
                if h['fill']: trim(m,h['p'],.16,.08); a=h['p'][0][0]; b=h['p'][1][0]; y=h['p'][0][1]; m.surf('ashlar',WH); m.slab(a-.2,b+.2,y-.16,y,0,.16); m.col(GR); [m.slab(q0,q0+.42,y+.02,y+2.05,.01,.07) for q0 in(a-.62,b+.2)]; m.surf('ashlar',WH)
            m.surf('ashlar',0xe6d8b6); m.slab(-L_/2,L_/2,4.35,4.62,0,.14); [m.slab(q*(L_/2-.3)-.3,q*(L_/2-.3)+.3,0,H-.4,0,.10) for q in(-1,1)]
        m.col(WH); m.slab(-L_/2,L_/2,H-.55,H-.1,0,.12); m.slab(-L_/2-.7,L_/2+.7,H-.1,H+.14,-.4,.85)
        if not lt: [m.slab(x-.07,x+.07,H-.6,H-.1,.1,.62) for x in np.linspace(-L_/2+.4,L_/2-.4,int(L_/.95))]
        if front:
            x0,x1=-2.9,14.6; D=2.9; n2=6; Xp=np.linspace(x0+.2,x1-.2,n2+1); m.col(WH)
            for y0,y1 in((.12,4.1),(4.5,8.1)):
                [m.lathe([(.17,y0),(.17,y0+.3),(.10,y0+.45),(.085,y1-.4),(.17,y1-.2),(.17,y1)],4 if lt else 8,(x,0,D-.25),caps=False) for x in Xp]; m.slab(x0,x1,y1,y1+.4,0,D)
                if not lt:
                    for a,b in zip(Xp,Xp[1:]):
                        [m.mesh([(a+(b-a)*(.5+s*.5),y1,D-.25),(a+(b-a)*(.5+s*.16),y1,D-.25),(a+(b-a)*(.5+s*.5),y1-.8,D-.25)],[(0,1,2),(2,1,0)]) for s in(-1,1)]
                        if y0>4 or abs((a+b)/2)>2.6: m.slab(a,b,y0+.82,y0+.90,D-.29,D-.21); [m.slab(q-.02,q+.02,y0,y0+.84,D-.27,D-.23) for q in np.linspace(a+.15,b-.15,10)]
            m.surf('planks',0xb9a27c); m.slab(x0,x1,-.8,.12,0,D); m.surf('seam',0x7d8a86); m.quad((x0-.3,8.5,D+.35),(x1+.3,8.5,D+.35),(x1+.3,9.0,0),(x0-.3,9.0,0)); [m.surf('ashlar',0xd8c8a2) or m.slab(-2.2,2.2,-1.2,.12*(3-k)/4-.0,D+k*.32,D+(k+1)*.32) for k in range(3)]
            if not lt: real_door(m,0,-.02,w=4.1,h=2.27,top=2.9,wide=4.5,c=0x5a3a24); door_at(m,0,.1,4.1,2.27,0,'open'); lamp(m,0,3.4,1.5,0xffe0a8,9,1.); lamp(m,9,3.4,1.5,0xffe0a8,8,.7); m.col(0xffe2ac,NIGHT); m.ball(.13,(0,3.5,1.5),6,4)
            # the tower
            tx=(TX0+TX1)/2; tw=TX1-TX0; m.push((tx,0,-tw/2+.55)); T=ccw(rect(tw,tw)); HT=13.4
            for j in range(4):
                l_=edge(m,rect(tw,tw),j); y0=0 if ccw(rect(tw,tw))[j][1]>0 and ccw(rect(tw,tw))[(j+1)%4][1]>0 else H-.4; big(m,'stucco',CR); th=[dict(p=arch(q*1.05,10.1,1.0,2.3,.5),d=.3,fill='glass',room=(HOME,9.4),frame=FR,bars=(2,2),rev=0xe0cfa6) for q in(-1,1)]
                if y0==0: th+=[dict(p=arch(0,.75,1.7,2.95,.85),d=.3,fill='glass',room=(HOME,0),frame=FR,bars=(3,3),rev=0xe0cfa6),dict(p=arch(0,5.05,1.5,2.7,.75),d=.3,fill='glass',room=(HOME,4.4),frame=FR,bars=(2,2),rev=0xe0cfa6)]
                wall(m,[(-l_/2,y0),(l_/2,y0),(l_/2,HT),(-l_/2,HT)],th if not lt else []); m.surf('ashlar',WH); [trim(m,h['p'],.18,.09) for h in th] if not lt else None; m.surf('ashlar',0xe6d8b6); [m.slab(-l_/2-.05,l_/2+.05,y,y+.26,0,.18) for y in(9.2,)+((4.35,) if y0==0 else ())]; m.col(WH); m.slab(-l_/2-.5,l_/2+.5,HT,HT+.24,-.4,.62); [m.slab(x-.07,x+.07,HT-.5,HT,.0,.5) for x in np.linspace(-l_/2+.3,l_/2-.3,6)] if not lt else None; m.pop()
            m.surf('shingle',0x5f6468); hipped(m,rect(tw+1.,tw+1.),rect(2.6,2.6),HT+.2,HT+3.0); m.surf('shingle',0x5f6468); lid(m,ccw(rect(2.6,2.6)),HT+3.); m.col(0x2f3438)
            if not lt: [m.slab(x-.02,x+.02,HT+3.,HT+3.55,z-.02,z+.02) for x in np.linspace(-1.2,1.2,7) for z in(-1.2,1.2)]; [m.slab(x-.02,x+.02,HT+3.,HT+3.55,z-.02,z+.02) for z in np.linspace(-1.2,1.2,7) for x in(-1.2,1.2)]; [m.slab(-1.25,1.25,HT+3.4,HT+3.45,z-.025,z+.025) for z in(-1.2,1.2)]; [m.slab(x-.025,x+.025,HT+3.4,HT+3.45,-1.25,1.25) for x in(-1.2,1.2)]; m.lathe([(.12,HT+3.),(.05,HT+3.9),(.02,HT+5.)],5,(0,0,0),caps=False)
            m.pop()
        m.pop()
    m.surf('seam',0x7d8a86); hipped(m,off(ccw(P),.7),rect(17.,4.),H+.12,H+2.5) if 0 else hipped(m,[(-15.7,8.8),(15.7,8.8),(15.7,-8.8),(-15.7,-8.8)],[(-8.5,2.),(8.5,2.),(8.5,-2.),(-8.5,-2.)],H+.12,H+2.4); lid(m,ccw(rect(17.,4.)),H+2.4)
    if not lt: m.surf('brick',0xa8604a); [m.box((.9,2.6,.7),(x,H+2.2,-4.6)) for x in(-6,7)]; [prop(m,'tree_rosebush' if 0 else 'tree_shrub1',x,12.2,x,1.) for x in(5.,9.5,14.)]; prop(m,'tree_palm1',-17.5,11.5); prop(m,'prop_lampold',-4.6,13.2)
    finish(m,reach=2.)
# ============================================================ THE ART MUSEUM IN THE OLD MANSION: tile roofs and arches in the middle, a wing of glass on the right
@land
def mcnay():
    m=new('mcnay'); lt=LITE[0]; CR=stains(0xf0e4c8,.05,.35,481,.08,0,.04); ST=0xd8c49a; WD=0x5a3f28; TR=0xb5623f; P=rect(125.7,61.8); H=5.6; V=30.9
    for i,s_ in sides(P):
        L_=edge(m,P,i)
        if s_!='f': rowwall(m,L_,0,H,round(L_/8.4),[(1.1,1.6,2.3,.4,OFFICE)],'stucco',CR,WD,0xe0d0ac,0xe8dcc0,i*9,trims=1); m.surf('tileroof',TR); m.slab(-L_/2,L_/2,H,H+.18,-.5,.28); m.pop(); continue
        # left: a long wing with arches. right: glass and thin steel under a roof of louvers
        m.push((-41.5,0,0)); rowwall(m,42.6,0,H,9,[(.7,2.5,3.2,1,HALL)],'stucco',CR,WD,0xe0d0ac,0xe8dcc0,3,trims=2); m.surf('tileroof',TR); m.slab(-21.3,21.3,H,H+.18,-.5,.28); m.pop()
        m.push((41.5,0,0)); glassface(m,(-21.3,.2,0),(21.3,.2,0),(21.3,H+.9,0),(-21.3,H+.9,0),15,1,HALL,0xe8ecec,.09,0x9fc4c0,.0,seed=9); m.col(0xe6e8e4); m.slab(-21.4,21.4,0,.2,-.2,.1); m.slab(-21.9,21.9,H+.9,H+1.2,-9.,3.2,.03)
        if not lt: [m.slab(x-.05,x+.05,H+1.2,H+1.62,-9.,3.1) for x in np.arange(-21.5,21.6,.9)]; [m.cyl(.09,H+.9,(x,0,2.9),n=6) for x in np.linspace(-20.6,20.6,7)]
        m.pop(); m.pop()
    m.surf('flatroof',0xc0b59c); lid(m,off(ccw(P),-.4),H+.05)
    # the mansion: two floors round the entrance, a tower with a balcony
    def house(x0,x1,z0,z1,h,roof,win=True,wd=1.2):
        W_,D_=x1-x0,z1-z0; m.push(((x0+x1)/2,0,(z0+z1)/2)); R_=rect(W_,D_)
        for i,s_ in sides(R_):
            L_=edge(m,R_,i); y0=0. if s_=='f' and z1>V-.2 else H; n=max(1,round(L_/3.7)); bw=L_/n; big(m,'stucco',CR); hs=[]
            for k in range(n):
                x=-L_/2+(k+.5)*bw; wx=x+(x0+x1)/2 if s_=='f' else 99
                if h>7.5: hs.append(dict(p=arch(x,H+.55 if h<9 else H+1.0,wd,2.0,wd/2),d=.35,fill='glass',room=(OFFICE,H),frame=WD,bars=(2,2),rev=0xe0d0ac))
                if y0==0 and abs(wx)>3.2: hs.append(dict(p=arch(x,.7,min(2.3,bw-.9),3.3,min(2.3,bw-.9)/2),d=.45,fill='glass',room=(HALL,.1),frame=WD,bars=(3,3),rev=0xe0d0ac))
            if y0==0 and x0<0<x1: hs.append(dict(p=arch(-(x0+x1)/2,0,4.5,3.7,1.4),d=.2,fill=None,rev=ST,open=1))
            wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,h),(-L_/2,h)],hs if not lt else []) if not lt else rowwall(m,L_,y0,h,n,[(1,1,1,0,0)],'stucco',CR,u=i*5)
            if not lt: m.surf('ashlar',ST); [trim(m,q['p'],.2,.1,0,not q['fill']) for q in hs]; m.surf('planks',WD); [m.slab(x-.08,x+.08,h-.34,h-.1,0,.75) for x in np.arange(-L_/2+.3,L_/2,.9)]
            m.pop()
        m.surf('tileroof',TR); hipped(m,[(-W_/2-.9,D_/2+.9),(W_/2+.9,D_/2+.9),(W_/2+.9,-D_/2-.9),(-W_/2-.9,-D_/2-.9)],[(-max(.2,W_/2-D_/2),.1),(max(.2,W_/2-D_/2),.1),(max(.2,W_/2-D_/2),-.1),(-max(.2,W_/2-D_/2),-.1)],h-.08,h+roof); m.col(WD); lid(m,ccw(rect(W_+1.8,D_+1.8)),h-.1,False); m.pop()
    house(-20.2,-7.2,V-14.,V+.05,8.9,3.1); house(7.2,20.2,V-14.,V+.05,8.9,3.1); house(-7.3,7.3,V-9.,V+.06,7.4,2.); house(-13.4,-7.4,V-22.,V-15.8,13.2,2.6,True,1.4)
    if not lt:
        m.push((0,0,V+.06)); real_door(m,0,-.02,w=4.1,h=2.27,top=2.4,wide=4.5,c=WD); pane(m,-2.2,2.2,2.45,3.6,-.17,HALL,0); door_at(m,0,.1,4.1,2.27,0,'open'); m.surf('ashlar',ST); m.slab(-3.,3.,3.9,4.2,0,.5); [column(m,q*2.75,.35,0,3.9,.2,'solomonic',8) for q in(-1,1)]; m.col(0x3a2c20); [m.box((.25,.42,.25),(q*3.8,2.8,.3)) for q in(-1,1)]; m.col(0xffd9a0,NIGHT); [m.ball(.13,(q*3.8,2.5,.3),6,4) for q in(-1,1)]; lamp(m,-3.8,2.5,1.,0xffcf90,9,.9); lamp(m,3.8,2.5,1.,0xffcf90,9,.9)
        m.surf('planks',WD); m.slab(-13.5+3,-13.5+7.,4.55,4.75,0,1.4) if 0 else None; m.pop()
        prop(m,'prop_fountain',0,V+13.,0,1.4); [prop(m,'tree_italian' if 0 else 'tree_cypress1',q*11.,V+8.,q,.75) for q in(-1,1)]; [prop(m,'prop_bench',q*6.4,V+13.,-q*math.pi/2) for q in(-1,1)]; [prop(m,'prop_lampold',q*7.6,V+5.) for q in(-1,1)]; [prop(m,'tree_palm1',q*26.,V+7.,q,1.) for q in(-1,1)]
        m.push((36.,0,V+11.)); m.col(0xc23a2f); m.surf('concrete',0xcfc6b4); m.box((2.2,.4,2.2),(0,.2,0)); m.col(0xc9452f); [m.tube([(math.sin(a)*1.0,.4,math.cos(a)*1.0),(math.sin(a+1.7)*.5,2.6,math.cos(a+1.7)*.5),(math.sin(a+3.)*1.4,4.4,math.cos(a+3.)*1.4)],.16,6) for a in(0,2.1,4.2)]; m.pop()
    lamp(m,41,3.,V+2.4,0xfff0d0,14,.8); finish(m,reach=2.)
# ============================================================ THE MUSEUM EVERY FOURTH GRADER KNOWS: two houses of limestone, a hall of glass between them, something large and extinct on the lawn
def dino(m,x,z,a,k,c):      # a hunter on two legs, cast in bronze
    m.push((x,0,z),(0,a,0)); m.M=m.M@Matrix.Scale(k,4); m.col(c); S=[((0,2.05,-4.3),.05),((0,2.15,-3.4),.13),((0,2.3,-2.4),.26),((0,2.45,-1.3),.44),((0,2.5,-.3),.62),((0,2.65,.7),.66),((0,3.0,1.5),.50),((0,3.5,2.1),.36),((0,3.85,2.5),.34)]
    n=10; V=[]; F=[]
    for j,(p,r) in enumerate(S):
        for i in range(n): t=TAU*i/n; V.append((math.sin(t)*r*.80,p[1]+math.cos(t)*r*(1.12 if j<7 else 1.),p[2]))
    for j in range(len(S)-1):
        for i in range(n): a_,b_=j*n+i,j*n+(i+1)%n; F.append((a_,a_+n,b_+n,b_))
    m.mesh(V,F); m.mesh([V[i] for i in range(n)],[tuple(range(n))])
    def lump(S,n=12):      # sections (height of the middle, half height, half width, how far forward), closed at both ends
        V=[(math.sin(TAU*i/n)*w,y+math.cos(TAU*i/n)*h,z_) for y,h,w,z_ in S for i in range(n)]; m.mesh(V,[(a*n+i,(a+1)*n+i,(a+1)*n+(i+1)%n,a*n+(i+1)%n) for a in range(len(S)-1) for i in range(n)][0:0]+[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i)[::-1] for a in range(len(S)-1) for i in range(n)]+[tuple(range(n)),tuple((len(S)-1)*n+i for i in range(n))[::-1]])
    lump([(3.90,.30,.26,2.15),(4.02,.40,.33,2.45),(4.08,.42,.35,2.8),(4.04,.34,.28,3.2),(3.98,.29,.24,3.6),(3.93,.23,.21,3.95),(3.90,.12,.13,4.15)]); lump([(3.62,.16,.22,2.4),(3.52,.17,.27,2.75),(3.44,.14,.22,3.25),(3.42,.11,.17,3.7),(3.44,.05,.09,3.98)]); [m.tube([(s*.22,4.40,2.72),(s*.24,4.42,2.95),(s*.18,4.30,3.2)],.06,5) for s in(-1,1)]
    m.col(0xe8dcc0); [m.mesh([(s*(.25-.02*q),3.76-.015*q,2.95+q*.16),(s*(.25-.02*q),3.76-.015*q,3.06+q*.16),(s*(.235-.02*q),3.62-.015*q,3.0+q*.16)],[(0,1,2),(2,1,0)]) for s in(-1,1) for q in range(7)]; [m.mesh([(s*(.20-.02*q),3.55-.01*q,3.0+q*.16),(s*(.20-.02*q),3.55-.01*q,3.09+q*.16),(s*(.20-.02*q),3.66-.01*q,3.05+q*.16)],[(0,1,2),(2,1,0)]) for s in(-1,1) for q in range(6)]; m.col(0xf0c860); [m.ball(.06,(s*.29,4.20,2.92),6,4) for s in(-1,1)]; m.col(c)
    for s,f in((-1,.5),(1,-.45)): m.tube([(s*.42,2.3,-.1),(s*.52,1.55,.35+f*.3),(s*.50,.80,-.35+f*.7),(s*.50,.16,.0+f)],.17,7); m.tube([(s*.40,2.4,-.1),(s*.50,1.6,.33+f*.3)],.30,7); [m.tube([(s*.50,.12,f),(s*.50+q*.17,.05,f+.55)],.075,5) for q in(-1,0,1)]
    [m.tube([(s*.38,2.75,1.35),(s*.52,2.35,1.7),(s*.46,2.3,2.0)],.075,5) for s in(-1,1)]; m.pop()
@land
def witte():
    m=new('witte'); lt=LITE[0]; LS=stains(0xe6d6b2,.07,.3,491,.08); ST=0xf0e6cc; FR=0x4a3a2c; P=rect(36.5,54.); V=27.; H=5.6; TR=0xa85a3a
    for i,s_ in sides(P):
        L_=edge(m,P,i)
        if s_!='f': rowwall(m,L_,0,H,round(L_/6.),[(1.1,1.5,2.3,0,OFFICE)],'limestone',LS,FR,0xd2c29c,ST,i*9,trims=1); m.surf('ashlar',ST); m.slab(-L_/2,L_/2,H,H+.4,-.4,.18)
        m.pop()
    m.surf('flatroof',0xc0b59c); lid(m,off(ccw(P),-.4),H+.05)
    for s in(-1,1):      # the two houses
        W_,D_,h=11.6,15.,9.4; m.push((s*(18.25-W_/2),0,V-D_/2+.05)); R_=rect(W_,D_)
        for i,s_ in sides(R_):
            L_=edge(m,R_,i); y0=0 if s_=='f' else H-.1; n=3 if s_=='f' else 3; bw=L_/n; big(m,'limestone',LS); hs=[dict(p=arch(-L_/2+(k+.5)*bw,6.1,1.3,2.0,0 if k!=1 or s_!='f' else .65),d=.32,fill='glass',room=(OFFICE,5.2),frame=FR,bars=(2,2),rev=0xd2c29c) for k in range(n)]+([dict(p=arch(-L_/2+(k+.5)*bw,.8,1.9,3.5,.95),d=.38,fill='glass',room=(HALL,.1),frame=FR,bars=(3,3),rev=0xd2c29c) for k in range(n)] if y0==0 else [])
            if lt: rowwall(m,L_,y0,h,3,[(1,1,1,0,0)],'limestone',LS,u=i*5)
            else: wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,h),(-L_/2,h)],hs); m.surf('ashlar',ST); [trim(m,q['p'],.2,.1) for q in hs]; [m.slab(q*(L_/2-.35)-.35,q*(L_/2-.35)+.35,y0,h-.3,0,.12) for q in(-1,1)]
            m.surf('ashlar',ST); m.slab(-L_/2-.1,L_/2+.1,h-.35,h,0,.32); m.slab(-L_/2,L_/2,5.0,5.25,0,.14) if y0==0 else None; m.pop()
        m.surf('tileroof',TR); hipped(m,[(-W_/2-.6,D_/2+.6),(W_/2+.6,D_/2+.6),(W_/2+.6,-D_/2-.6),(-W_/2-.6,-D_/2-.6)],[(-.1,1.7),(.1,1.7),(.1,-1.7),(-.1,-1.7)],h,h+3.2); m.pop()
    w=6.75; HG=10.6; glassface(m,(-w,2.9,V+.02),(w,2.9,V+.02),(w,HG,V+.02),(-w,HG,V+.02),8,3,HALL,0xe8ecea,.09,0x9fc0bc,.0,seed=4); [glassface(m,(q*w-1.0*0+(-w if q<0 else 2.35) if 0 else (-w if q<0 else 2.3),.1,V+.02),((-2.3 if q<0 else w),.1,V+.02),((-2.3 if q<0 else w),2.9,V+.02),((-w if q<0 else 2.3),2.9,V+.02),3,1,HALL,0xe8ecea,.09,0x9fc0bc,.0,seed=6) for q in(-1,1)]
    m.col(0xeceeea); m.slab(-w-.1,w+.1,HG,HG+.35,V-17.,V+3.6,.03); m.slab(-w,w,2.75,2.95,V-.1,V+2.8,.02); m.slab(-w,w,H,HG,V-17.,V-16.8)
    if not lt:
        m.push((0,0,V)); real_door(m,0,-.02,w=4.1,h=2.27,top=2.75,wide=4.6,c=0x3a4246); door_at(m,0,.1,4.1,2.27,0,'open'); lamp(m,0,2.6,1.4,0xffe8c0,10,1.); m.pop(); [m.cyl(.11,HG,(q*w*.93,0,V+3.2),n=8) for q in(-1,1)]
        m.col(0x7a2f26); m.push((0,HG-1.3,V+.12)); m.slab(-5.2,5.2,-.62,.62,0,.10); m.col(0xfff4d8,SIGN); say(m,'WITTE MUSEUM',(0,0,.115),.82,'slab',max=9.6); m.pop()
        m.surf('concrete',0xc8bfa8); m.lathe([(3.0,-.4),(3.0,.35),(2.8,.42),(.01,.42)],20,(12.,0,V+11.),caps=False); sol(m,9.6,14.4,V+8.6,V+13.4,-.4,.42,'floor'); m.push((0,.42,0)); dino(m,12.,V+10.6,-.5,1.12,0x6a7a54); m.pop(); sol(m,11.2,12.8,V+9.6,V+12.2,0,3.4)
        m.push((12.,0,V+14.4)); m.surf('limestone',0xdccaa4); m.box((1.9,.75,.3),(0,.37,0)); m.col(0x3a3226); say(m,'STAY WITH YOUR BUDDY',(0,.42,.16),.12,'slab',max=1.7); m.pop()
        [prop(m,'prop_bench',x,V+8.,0 if x<0 else 0) for x in(-9.,-5.)]; [prop(m,'prop_bikerack',-13.,V+7.)]; [prop(m,'tree_agave',x,V+3.2,x,1.) for x in(-15.,-11.,11.,15.)]
    lamp(m,0,6,V+3,0xfff0d0,15,.7); finish(m,reach=2.)
# ============================================================ THE THEATER ON GUADALUPE STREET: a stepped front in rose and turquoise, a blade of neon, a marquee
@land
def guadalupe():
    m=new('guadalupe'); lt=LITE[0]; PK=stains(0xd9806a,.05,.35,501,.08); TQ=0x2f9a94; CR=0xf4e8cc; BR=stains(0xb8866a,.09,.4,502,.10); GD=0xe0a83a; P=rect(25.6,35.4); H=8.9; HF=11.6; V=17.7
    for i,s_ in sides(P):
        L_=edge(m,P,i)
        if s_ in 'lr': rowwall(m,L_,0,H,round(L_/6),[(1.6,1.2,1.7,0,OFFICE)],'brick',BR,0x3a342c,0x8a6a50,0xc8b090,i*7,trims=1); m.surf('ashlar',0xc8b898); m.slab(-L_/2,L_/2,H,H+.2,-.3,.12); m.pop(); continue
        if s_=='b': big(m,'brick',BR); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],[dict(p=arch(x,0,1.7,2.6,0),d=.16,fill=None,rev=0x8a6a50,open=1) for x in(-8.33,0,8.33)] if not lt else []); [real_door(m,x,-.02,w=1.05,h=2.12,top=2.6,wide=1.7,c=0x4a4640) for x in(-8.33,0,8.33)] if not lt else None; m.pop(); continue
        w=L_/2; G=[(-w,0),(w,0),(w,8.),(w-3.2,8.),(w-3.2,9.6),(w-6.4,9.6),(w-6.4,HF),(-w+6.4,HF),(-w+6.4,9.6),(-w+3.2,9.6),(-w+3.2,8.),(-w,8.)]; big(m,'stucco',PK)
        for (x0,x1,y0,y1) in((-w,w,0,8.),(-w+3.2,w-3.2,8.,9.6),(-w+6.4,w-6.4,9.6,HF)): wall(m,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],([dict(p=arch(x,0,2.7,3.0,0),d=.16,fill=None,rev=TQ,open=1) for x in(-8.33,0,8.33)] if y0==0 and not lt else []))
        m.col(TQ); [m.slab(a,b,y-.04,y+.22,-.4,.18) for a,b,y in((-w-.1,-w+3.3,8.),(w-3.3,w+.1,8.),(-w+3.1,-w+6.5,9.6),(w-6.5,w-3.1,9.6),(-w+6.3,w-6.3,HF))]; m.col(CR); [m.slab(x-.34,x+.34,3.9,t,0,.22) for x,t in((-11.9,8.),(11.9,8.),(-8.8,9.6),(8.8,9.6),(-5.6,HF),(5.6,HF))]
        if not lt:
            m.col(GD); [m.slab(x-.09,x+.09,4.2,t-.4,.22,.27) for x,t in((-11.9,8.),(11.9,8.),(-8.8,9.6),(8.8,9.6),(-5.6,HF),(5.6,HF))]; m.col(TQ); [m.slab(-w+.2,w-.2,y,y+.10,0,.05) for y in(.9,1.1,1.3)] if 0 else None
            for k in range(9): t=math.pi*(k+.5)/9; m.push((0,7.0,.03),(0,0,math.pi/2-t)); m.col((GD,CR,TQ)[k%3]); m.mesh([(-.20,1.1,0),(.20,1.1,0),(.42,3.1,.02),(-.42,3.1,.02)],[(0,1,2,3)]); m.pop()
            m.col(0xc23a5a); m.mesh([(math.sin(t)*1.0,7.0+math.cos(t)*1.0,.05) for t in np.linspace(0,TAU,17)[:-1]],[tuple(range(16))[::-1]]); m.col(GD); m.mesh(*star(.72,(0,7.0,.07)))
            for x in(-8.33,0,8.33): real_door(m,x,-.02,top=2.5,wide=2.7,c=0x7a2f3a); pane(m,x-1.3,x+1.3,2.55,2.95,-.14,HALL,0); door_at(m,x,.1,1.9,2.15,0,'open')
            for x in(-4.2,4.2): m.col(CR); m.slab(x-1.2,x+1.2,.7,3.1,0,.08); [ (m.col(c),m.slab(x-1.05+k*1.08,x-.05+k*1.08,.85,2.95,.08,.11)) for k,c in enumerate((0x2f62a8,0xe8803a) if x<0 else (0x6a9a3a,0xd8588c))]; [ (m.col(CR),m.mesh(*star(.32,(x-.55+k*1.08,2.2,.12)))) for k in(0,1)]
        m.col(TQ); m.slab(-6.2,6.2,3.3,4.5,0,2.7,.04); m.col(0xfff6dc,SIGN); m.slab(-5.9,5.9,3.45,4.35,2.7,2.74); m.col(GD); m.slab(-6.3,6.3,4.5,4.62,-.02,2.8); 
        if not lt: m.col(0xb0243a,SIGN); say(m,'CONJUNTO TONIGHT',(0,3.9,2.75),.58,'block',max=11.2); m.col(0xffe6ae,NIGHT); [m.ball(.055,(x,3.28,z),4,3) for x in np.linspace(-5.8,5.8,13) for z in(.5,1.3,2.1)]; [m.ball(.055,(x,3.38,2.76),4,3) for x in np.linspace(-6.,6.,25)]
        m.push((0,0,0)); m.col(0x1f3f5a); m.slab(-.26,.26,5.2,15.2,.4,2.2,.06); m.col(GD); m.slab(-.3,.3,15.2,15.5,.3,2.3); m.slab(-.3,.3,5.,5.2,.3,2.3)
        if not lt: [within(m,(q*.275,0,1.3),(0,q*math.pi/2,0),lambda: [(m.col((0xff7a9a,0xffe08a,0x8ff0e0)[j%3],SIGN),say(m,ch,(0,14.4-j*.93,.02),.86,'block')) for j,ch in enumerate('GUADALUPE')]) for q in(-1,1)]; m.col(0xffe08a,NIGHT); m.mesh(*star(.8,(0,16.2,1.3))); m.push((0,16.2,1.3),(0,math.pi,0)); m.mesh(*star(.8,(0,0,0))); m.pop()
        m.pop(); lamp(m,0,3.1,1.6,0xffe0a8,13,1.3); lamp(m,0,10,3.6,0xffa8b8,12,.6); lamp(m,-8.3,2.9,1.2,0xffe0a8,7,.6); lamp(m,8.3,2.9,1.2,0xffe0a8,7,.6); m.pop()
    m.surf('flatroof',0xb2a894); lid(m,off(ccw(P),-.3),H-.1)
    if not lt: big(m,'brick',BR); m.push((0,0,V-.45),(0,math.pi,0)); m.quad((-9.6,H-.1,0),(9.6,H-.1,0),(9.6,9.6,0),(-9.6,9.6,0)); m.quad((-6.4,9.6,0),(6.4,9.6,0),(6.4,HF,0),(-6.4,HF,0)); m.pop(); [prop(m,'kit_rtu_l',x,-4,0,1.,H-.1) for x in(-5,5)]
    finish(m,reach=2.)
# ============================================================ THE ARTS COMPLEX SOUTH OF DOWNTOWN: old warehouses of brick, a roof like a saw, doors in every color, a blue star of neon
@land
def bluestar():
    m=new('bluestar'); lt=LITE[0]; BR=stains(0xa85c42,.09,.4,511,.09,0,.05); B2=stains(0xc08a62,.09,.4,512,.09); FR=0x2a2c2e; P=rect(70.6,22.8); H=5.8; V=11.4; CL=(0x2f62a8,0xd8a53a,0x2f8f7a,0xc2452f,0x6a4a8a,0xe0803a); NS=7; sw=70.6/NS
    for i,s_ in sides(P):
        L_=edge(m,P,i); n=round(L_/5.05); bw=L_/n; X=[-L_/2+(k+.5)*bw for k in range(n)]; big(m,'brick',BR); hs=[]
        for k,x in enumerate(X):
            if s_=='f' and abs(x)<3.4: continue
            hs.append(dict(p=arch(x,1.0,3.1,2.9,.35),d=.3,fill='glass',room=(SHOP if s_=='f' else OFFICE,.1),frame=FR,bars=(4,3),rev=0x8a4a36) if (k%3!=1 or s_!='f') else dict(p=arch(x,0,2.9,3.3,.3),d=.22,fill=CL[k%6],rev=0x8a4a36))
        if s_=='f': hs.append(dict(p=arch(0,0,4.6,3.5,.5),d=.2,fill=None,rev=0x8a4a36,open=1))
        if lt: rowwall(m,L_,0,H,n,[(1,1,1,0,0)],'brick',BR,u=i*9)
        else:
            wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.surf('brick',B2); [m.slab(-L_/2+k*bw-.32,-L_/2+k*bw+.32,0,H,0,.16) for k in range(0,n+1)]; m.surf('ashlar',0xd6c6a2); [m.slab(h['p'][0][0]-.15,h['p'][1][0]+.15,h['p'][0][1]-.18,h['p'][0][1],0,.12) for h in hs if h['fill']=='glass']
            for h in hs:      # painted doors with a band of color
                if isinstance(h['fill'],int) and h['fill']>255: x=(h['p'][0][0]+h['p'][1][0])/2; m.col(CR_:=0xf0e8d0); m.slab(x-1.2,x+1.2,1.4,1.55,-.2,-.16); m.mesh([(x+math.sin(t)*.5,2.3+math.cos(t)*.5,-.18) for t in np.linspace(0,TAU,13)[:-1]],[tuple(range(12))[::-1]]); m.col(0x2a2c2e); m.box((.3,.18,.3),(x,3.75,.2)); m.col(0xffe2ac,NIGHT); m.ball(.10,(x,3.62,.24),5,3)
        m.surf('ashlar',0xd6c6a2); m.slab(-L_/2,L_/2,H,H+.22,-.35,.2); 
        if s_=='f' and not lt:
            real_door(m,0,-.02,w=4.1,h=2.27,top=2.5,wide=4.6,c=0x2f62a8); pane(m,-2.2,2.2,2.55,3.35,-.17,HALL,0); door_at(m,0,.1,4.1,2.27,0,'open'); m.col(FR); m.slab(-3.2,3.2,3.75,3.95,0,2.3,.02); [m.tube([(q*3.,3.9,2.2),(q*3.,5.4,.05)],.04,4) for q in(-1,1)]; lamp(m,0,3.4,1.4,0xffe0a8,10,1.1); [lamp(m,x,3.3,1.4,0xffd8a0,7,.5) for x in(-22,-12,12,22)]
        m.pop()
    # the saw: each tooth has its glass to the north and its slope to the south
    for k in range(NS):
        x0=-35.3+k*sw; x1=x0+sw; m.surf('corrugate',0xb6bcbc); hi=H+3.1; m.quad((x0,H+.2,V-.4),(x1,hi,V-.4),(x1,hi,-V+.4),(x0,H+.2,-V+.4),uv=((0,0),(0,3),(12,3),(12,0)))
        m.push((x1,0,0),(0,math.pi/2,0)); glassface(m,(-V+.4,H+.2,0),(V-.4,H+.2,0),(V-.4,hi,0),(-V+.4,hi,0),9,1,HALL,0x3a3e40,.08,0x6a4a3a,.12,seed=k); m.pop(); m.surf('brick',B2)
        for s in(-1,1): t=[(x0,H+.2,s*(V-.4)),(x1,H+.2,s*(V-.4)),(x1,hi,s*(V-.4))]; m.mesh(t,[(0,1,2) if s>0 else (2,1,0)])
        if not lt: m.col(0x6a6e70); m.slab(x1-.08,x1+.14,hi-.05,hi+.12,-V+.3,V-.3)
    # the star
    m.push((0,H+5.6,V-.9)); R0=3.4; pts=[(math.sin(TAU*k/10)*(R0 if k%2==0 else R0*.42),math.cos(TAU*k/10)*(R0 if k%2==0 else R0*.42)) for k in range(10)]; m.col(0x2f62a8); m.mesh([(x,y,0) for x,y in pts]+[(0,0,.5)],[(10,(k+1)%10,k) for k in range(10)]); m.mesh([(x,y,0) for x,y in pts]+[(0,0,-.5)],[(10,k,(k+1)%10) for k in range(10)])
    if not lt: m.col(0x8fd0ff,NIGHT); m.tube([(x*1.03,y*1.03,.16) for x,y in pts+pts[:1]],.07,5,caps=False); m.tube([(x*.62,y*.62,.42) for x,y in pts+pts[:1]],.05,4,caps=False)
    m.pop(); m.col(0x3a3e40); [m.tube([(q*1.6,H+.2,V-1.1),(q*1.2,H+4.4,V-1.0)],.09,5) for q in(-1,1)]; [m.tube([(q*1.6,H+.2,V-4.),(q*1.2,H+4.2,V-1.1)],.06,4) for q in(-1,1)]; lamp(m,0,H+5.,V+1.6,0x9fd0ff,14,1.); m.surf('flatroof',0xb2a894); lid(m,ccw(P),H+.02)
    if not lt: [prop(m,'prop_bench',x,V+3.4,0) for x in(-8.,8.)]; [prop(m,'prop_planter',x,V+2.4,0,1.) for x in(-4.6,4.6)]; prop(m,'prop_bikerack',14.,V+3.)
    finish(m,reach=2.)
# ============================================================ THE ROCK PILE: a high school stadium of 1940, limestone cut from the quarry it stands in
@land
def rockpile():
    m=new('rockpile'); lt=LITE[0]; LS=stains(0xd8c59c,.09,.4,521,.10); ST=0xe6d6b0; CN=stains(0xcfc6b2,.06,.35,522,.04); UP_=.34; F0,F1=-55.,55.; W2=24.4; GR=(0x4f8a3c,0x5a9844)
    # the field
    n=11 if not lt else 5; 
    C=lambda c: m.col(c,ao=0.)
    C(0x4c853a); m.quad((-31,UP_-.03,F1+6),(31,UP_-.03,F1+6),(31,UP_-.03,F0-6),(-31,UP_-.03,F0-6))
    for k in range(n): a=F0+9.1+k*(F1-F0-18.2)/n; b=a+(F1-F0-18.2)/n; C(GR[k%2]); m.quad((-W2,UP_,b),(W2,UP_,b),(W2,UP_,a),(-W2,UP_,a))
    for a,b,t in((F0,F0+9.1,'ALAMO'),(F1-9.1,F1,'STADIUM')):
        C(0x8a2f3a if a<0 else 0x2f5a8a); m.quad((-W2,UP_,b),(W2,UP_,b),(W2,UP_,a),(-W2,UP_,a))
        if not lt: m.push((0,UP_+.012,(a+b)/2),(0,0 if a>0 else math.pi,0)); m.push((0,0,0),(-math.pi/2,0,0)); C(0xf4efe0); say(m,t,(0,0,0),5.2,'block',max=42); m.pop(); m.pop()
    if not lt:
        C(0xf4f4ec); L2=lambda x0,x1,z0,z1: m.quad((x0,UP_+.014,z1),(x1,UP_+.014,z1),(x1,UP_+.014,z0),(x0,UP_+.014,z0)); [L2(-W2,W2,z-.06,z+.06) for z in np.linspace(F0+9.1,F1-9.1,21)]; [L2(s*W2-.12,s*W2+.12,F0,F1) for s in(-1,1)]; [L2(-W2,W2,z-.12,z+.12) for z in(F0,F1)]; [L2(s*8.-.3,s*8.+.3,z-.05,z+.05) for s in(-1,1) for z in np.linspace(F0+9.1,F1-9.1,41)]
        for j in range(1,10): z=F0+9.1+j*(F1-F0-18.2)/10; q=str(min(j,10-j)*10); [ (m.push((s*15.5,UP_+.014,z),(0,s*math.pi/2,0)),m.push((0,0,0),(-math.pi/2,0,0)),say(m,q,(0,0,0),1.9,'block'),m.pop(),m.pop()) for s in(-1,1)]
    # the track round it
    K=8 if lt else 18; R0,R1,SZ=33.,40.,42.
    def oval(r): return [(math.cos(t)*r,SZ+math.sin(t)*r) for t in np.linspace(0,math.pi,K+1)]+[(-math.cos(t)*r,-SZ-math.sin(t)*r) for t in np.linspace(0,math.pi,K+1)]
    A,B_=oval(R0),oval(R1); N=len(A); m.surf('stucco',0xb5553f); m.ao=0.
    for k in range(N): a,b,c,d=A[k],B_[k],B_[(k+1)%N],A[(k+1)%N]; m.quad((a[0],UP_,a[1]),(d[0],UP_,d[1]),(c[0],UP_,c[1]),(b[0],UP_,b[1]))
    if not lt:
        C(0xf4efe0)
        for j in range(0,7): C,D=oval(R0+.5+j*1.0),oval(R0+.57+j*1.0); [m.quad((C[k][0],UP_+.012,C[k][1]),(C[(k+1)%N][0],UP_+.012,C[(k+1)%N][1]),(D[(k+1)%N][0],UP_+.012,D[(k+1)%N][1]),(D[k][0],UP_+.012,D[k][1])) for k in range(N)]
        for s in(-1,1): z=s*(F1+.4); m.col(0xf0c23a); m.cyl(.11,3.05,(0,0,z+s*1.4),n=8); m.tube([(0,3.05,z+s*1.4),(0,3.1,z)],.09,6); m.tube([(-2.82,3.1,z),(2.82,3.1,z)],.08,6); [m.tube([(q*2.82,3.1,z),(q*2.82,9.4,z)],.06,6) for q in(-1,1)]; sol(m,-.2,.2,z+s*1.2,z+s*1.6,0,3)
    m.surf('concrete',CN); [m.quad((b[0],-.6,b[1]),(c[0],-.6,c[1]),(c[0],UP_,c[1]),(b[0],UP_,b[1])) for b,c in((B_[k],B_[(k+1)%N]) for k in range(N))]
    if not lt: sol(m,-40,40,-42,42,-1,UP_,'floor'); [sol(m,-x,x,q*(42+a),q*(42+b),-1,UP_,'floor') if q>0 else sol(m,-x,x,q*(42+b),q*(42+a),-1,UP_,'floor') for a,b,x in((0,12,38.),(12,22,33.4),(22,30,26.5),(30,36,17.4),(36,39.4,7.)) for q in(-1,1)]
    # the stands
    for s,z0,z1 in((-1,-74.,78.),(1,-66.,66.)):
        n=18 if not lt else 5; xa=44.6; run,rise=.86*18/n,.42*18/n; ns=6; Y0=1.1
        m.push((0,0,(z0+z1)/2),(0,s*math.pi/2*-1.,0)); L_=z1-z0      # in here z runs away from the field, x along it
        fl=lambda q: q
        m.surf('concrete',CN); m.quad((-L_/2,0,-xa),(L_/2,0,-xa),(L_/2,Y0,-xa),(-L_/2,Y0,-xa)); 
        for k in range(n): y=Y0+k*rise; z=-xa-k*run; m.surf('concrete',CN); m.quad((-L_/2,y,z),(L_/2,y,z),(L_/2,y,z-run),(-L_/2,y,z-run),uv=((0,k*.3),(L_/3,k*.3),(L_/3,k*.3+.3),(0,k*.3+.3))); m.quad((-L_/2,y,z-run),(L_/2,y,z-run),(L_/2,y+rise,z-run),(-L_/2,y+rise,z-run),uv=((0,0),(L_/3,0),(L_/3,.15),(0,.15))) if k<n-1 else None
        if not lt:
            sw=L_/ns
            for k in range(n):
                y=Y0+k*rise; z=-xa-k*run; sol(m,-L_/2,L_/2,z-run,z,-1,y,'step')
                for q in range(ns): a=-L_/2+q*sw+.75; b=a+sw-1.5; m.col((0x9a2f38,0xc4cacc,0xc4cacc)[0 if k<4 else 1]); m.slab(a,b,y+.36,y+.42,z-run+.08,z-run+.40)
            for q in range(ns+1):      # stairs between the blocks, a rail in each
                x=-L_/2+q*sw; m.surf('concrete',0xe0d8c4); [m.slab(max(-L_/2,x-.6),min(L_/2,x+.6),Y0+k*rise-.02,Y0+k*rise+rise/2,-xa-k*run-run,-xa-k*run-run/2) for k in range(n-1)]; m.col(0x8a9094); m.tube([(x,Y0+.95,-xa),(x,Y0+(n-1)*rise+.95,-xa-(n-1)*run)],.03,4)
            GT=[-L_/2+q*sw for q in(1,3,5)]; ED=[-L_/2]+[v for g_ in GT for v in(g_-.75,g_+.75)]+[L_/2]      # three ways up from the track, each at the foot of a stair
            for a,b in zip(ED[::2],ED[1::2]): m.col(0x8a9094); [m.tube([(a,y,-xa+.05),(b,y,-xa+.05)],.03,4) for y in(Y0+.5,Y0+1.)]; [m.cyl(.03,1.,(x,Y0,-xa+.05),n=4) for x in np.linspace(a,b,max(2,round((b-a)/5)+1))]; sol(m,a,b,-xa,-xa+.12,0,Y0+1.)
            for g_ in GT:
                for j in range(3): y=UP_+(j+1)*(Y0-UP_)/4; z=-xa+1.05-j*.35; m.surf('concrete',0xe0d8c4); m.slab(g_-.75,g_+.75,-.2,y,-xa,z); sol(m,g_-.75,g_+.75,z-.35,z,-1,y,'step')
                m.col(0x8a9094); [(m.tube([(g_+e*.72,UP_,-xa+1.1),(g_+e*.72,UP_+1.05,-xa+1.1),(g_+e*.72,Y0+1.,-xa+.05)],.03,4)) for e in(-1,1)]
            for q in range(1,ns):      # half steps on the stairs, to walk on too
                x=-L_/2+q*sw; [sol(m,x-.6,x+.6,-xa-k*run-run,-xa-k*run-run/2,-1,Y0+k*rise+rise/2,'step') for k in range(n-1)]
        # behind: a wall of quarry stone with arches
        HT=Y0+(n-1)*rise+1.3; zb=-xa-n*run-.15; m.push((0,0,zb),(0,math.pi,0)); na=round(L_/9.5); aw=L_/na; big(m,'rubble',LS,1.5,.6); hs=[dict(p=arch(-L_/2+(k+.5)*aw,0,3.6,4.6,1.8),d=1.1,fill=0x3a3630 if k%3 else 0x4a3a2c,rev=0xc4b088) for k in range(na)]; wall(m,[(-L_/2,-2.5),(L_/2,-2.5),(L_/2,HT),(-L_/2,HT)],hs if not lt else [])
        if not lt: m.surf('ashlar',ST,1.4); [trim(m,h['p'],.42,.14,0,True) for h in hs]; [m.slab(-L_/2+k*aw-.55,-L_/2+k*aw+.55,-2.5,HT+.2,0,.45) for k in range(na+1)]
        m.surf('ashlar',ST,1.4); m.slab(-L_/2-.2,L_/2+.2,HT,HT+.35,-.7,.3); m.pop(); m.push((0,0,zb+.62)); m.surf('rubble',LS); m.quad((-L_/2,Y0+(n-1)*rise,0),(L_/2,Y0+(n-1)*rise,0),(L_/2,HT,0),(-L_/2,HT,0)); m.pop(); sol(m,-L_/2,L_/2,zb-.4,zb+.62,-2,HT)
        for q in(-1,1):      # the ends
            V=[(0,-2.5),(0,Y0)]+sum([[(k*run,Y0+k*rise),((k+1)*run,Y0+k*rise)] for k in range(n)],[])+[(n*run+.15,HT),(n*run+.15,-2.5)]; m.push((q*L_/2,0,-xa),(0,q*math.pi/2,0)); m.surf('rubble',LS,1.5); flat(m,[(u*q,y) for u,y in (V if q<0 else V)][::1 if q>0 else -1],0.); m.pop()
        if s<0:      # the press box
            y=HT+.35; m.surf('stucco',0xe8e0cc); zz=zb+1.9; m.slab(-17,17,y,y+3.6,zz-4.4,zz); [pane(m,x-1.55,x+1.55,y+1.,y+2.7,zz+.02,OFFICE,y) for x in np.arange(-15,15.1,3.3)] if not lt else None; m.col(0x3a4046); m.slab(-17.6,17.6,y+3.6,y+3.85,zz-4.8,zz+1.1); 
            if not lt: m.col(0x8a2f3a); m.slab(-15,15,y+3.95,y+5.6,zz-.3,zz-.1); m.col(0xfff4d8,SIGN); say(m,'ALAMO STADIUM',(0,y+4.78,zz-.08),1.25,'block',max=28); [m.slab(x-.1,x+.1,HT-3,y,zz-.3,zz-.1) for x in np.linspace(-16.6,16.6,8)]
        m.pop()
    # the gate to the north, the board to the south, the lights
    m.push((0,0,-97.),(0,math.pi,0)); L_=44.; big(m,'rubble',LS,1.5,.6); A_=[dict(p=arch(x,0,3.4,4.4,1.7),d=1.4,fill=None,rev=0xc4b088,open=1) for x in(-10.4,-5.2,0,5.2,10.4)]
    for q in(0,1): m.push((0,0,0 if q==0 else -1.4),(0,q*math.pi,0)); big(m,'rubble',LS,1.5,.6); wall(m,[(-L_/2,-1.5),(L_/2,-1.5),(L_/2,6.2),(-L_/2,6.2)],A_ if not lt else []); m.pop()
    m.surf('ashlar',ST,1.4); m.slab(-L_/2-.2,L_/2+.2,6.2,6.6,-1.6,.25); m.slab(-7.6,7.6,6.6,8.9,-1.4,.1); m.slab(-7.9,7.9,8.9,9.2,-1.6,.25); [m.slab(q*(L_/2+.1)-.02,q*(L_/2+.1)+.02,-1.5,6.2,-1.4,0) for q in(-1,1)]
    if not lt: [trim(m,h['p'],.4,.14,0,True) for h in A_]; m.col(0x4a2a22); say(m,'ALAMO STADIUM',(0,8.05,.12),1.0,'slab',max=13.8); say(m,'1940',(0,7.12,.12),.62,'slab'); m.col(0x3a3f44); [m.slab(q*18.2-.9,q*18.2+.9,1.2,2.6,0,.06) for q in(-1,1)]; m.col(0xe8dcc0); [say(m,'TICKETS',(q*18.2,2.85,.08),.34,'slab') for q in(-1,1)]
    X=[-L_/2,-12.1,-8.7,-6.9,-3.5,-1.7,1.7,3.5,6.9,8.7,12.1,L_/2]; [sol(m,a,b,-1.4,0,-1,6.) for a,b in zip(X[::2],X[1::2])]; lamp(m,-5.2,4.6,2.,0xffe0a8,12,1.); lamp(m,5.2,4.6,2.,0xffe0a8,12,1.); m.pop()
    m.push((-22.,0,96.),(0,math.pi,0)); m.col(0x5a6064); [m.slab(x-.2,x+.2,0,5.,-.4,0) for x in(-7,0,7)]; m.col(0x1c2a3a); m.slab(-9,9,4.,11.,-.5,.05,.06)
    if not lt: m.col(0xf0e8d0,SIGN); say(m,'HOME',(-5.6,9.6,.07),.8,'block'); say(m,'GUEST',(5.6,9.6,.07),.8,'block'); m.col(0xffc23a,SIGN); say(m,'21',(-5.6,7.6,.07),1.9,'block'); say(m,'17',(5.6,7.6,.07),1.9,'block'); say(m,'4:12',(0,8.4,.07),1.6,'block'); m.col(0xf0e8d0,SIGN); say(m,'QTR 4',(0,6.2,.07),.7,'block'); m.col(0xc23a2f); m.slab(-9,9,11.,12.2,-.5,.05); m.col(0xfff4d8); say(m,'FRIDAY NIGHT',(0,11.6,.07),.8,'block')
    sol(m,-7.4,7.4,-.5,.1,0,5); m.pop()
    for x,z in((-58.,-52.),(-58.,52.),(57.5,-44.),(57.5,44.)):
        y0=8.; m.col(0x9aa2a6); m.lathe([(.42,-1.),(.22,31.)],5 if lt else 9,(x,0,z),caps=False); m.push((x,31.,z),(0,math.atan2(-x,-z*.35),0)); m.col(0x6a7276); [m.slab(-2.6,2.6,y-.07,y+.07,-.1,.1) for y in(0,1.3,2.6)]; m.slab(-.1,.1,-.5,2.7,-.1,.1); m.col(0xfff6dc,NIGHT); [m.slab(u-.42,u+.42,y-.42,y+.42,.14,.34) for u in(-2.1,-1.05,0,1.05,2.1) for y in(0,1.3,2.6)] if not lt else m.slab(-2.5,2.5,-.4,3.,.1,.3); m.pop(); sol(m,x-.5,x+.5,z-.5,z+.5,0,30); lamp(m,x*.62,15.,z*.7,0xfff2d8,46,1.2)
    finish(m,reach=2.,floor=None)
# ============================================================ THE TOWER AT THE TOP OF THE TRAIL: five decks of timber, stairs between them, the whole city below
@land
def eisentower():
    m=new('eisentower'); lt=LITE[0]; WD=0xa07c56; W2=0x7d5f42; r=2.6; H=2.9; N=4
    for x in(-r,r):
        for z in(-r,r): m.surf('concrete',0xc4baa6); m.box((.7,.5,.7),(x,.1,z)); m.surf('planks',W2); m.box((.28,N*H+3.4,.28),(x,(N*H+3.4)/2+.2,z)); sol(m,x-.2,x+.2,z-.2,z+.2,0,N*H+3)
    for k in range(1,N+1):
        y=k*H; m.surf('planks',W2); [m.slab(-r-.2,r+.2,y-.42,y-.14,z-.08,z+.08) for z in(-r,r)]; [m.slab(x-.08,x+.08,y-.42,y-.14,-r-.2,r+.2) for x in(-r,r)]; m.surf('planks',WD,1.4); s=1 if k%2 else -1
        # a deck with a hole for the stairs
        if k<N or 1:
            a0,a1=(-r-.35,r+.35); hz0,hz1=(-r+.1,r-1.15) ; hx=(1.15 if s>0 else -2.25,2.25 if s>0 else -1.15)
            for x0,x1,z0,z1 in((a0,a1,hz1,a1),(a0,a1,a0,hz0),(a0,hx[0],hz0,hz1),(hx[1],a1,hz0,hz1)): m.slab(x0,x1,y-.14,y,z0,z1); sol(m,x0,x1,z0,z1,y-.14,y,'floor')
        # the flight up to it
        sx=(hx[0]+hx[1])/2; n=11; z0=r-1.15 if 1 else 0; 
        for j in range(n): yy=(k-1)*H+(j+1)*H/(n+0); zz=hz1-.02-(n-j)*((hz1-hz0)/n) if s<0 else hz0+(n-j)*((hz1-hz0)/n); m.surf('planks',WD); z_a,z_b=(zz,zz+.36) if s<0 else (zz-.36,zz); m.slab(hx[0]+.06,hx[1]-.06,yy-.07,yy,z_a,z_b) if not lt else None; sol(m,hx[0],hx[1],z_a,z_b,yy-.1,yy,'step') if j<n-1 else None
        if not lt: 
            for q in hx: A=(q,(k-1)*H+.0,hz1 if s>0 else hz0); B=(q,k*H-.1,hz0 if s>0 else hz1); m.surf('planks',W2); m.tube([A,B],.09,4); m.tube([(A[0],A[1]+.95,A[2]),(B[0],B[1]+.95,B[2])],.04,4)
            for a,b,c,d in((a0,a1,a0,a0),(a0,a1,a1,a1),(a0,a0,a0,a1),(a1,a1,a0,a1)): L_=max(abs(b-a),abs(d-c)); m.surf('planks',W2); [m.slab(min(a,b)-.04,max(a,b)+.04,y+q,y+q+.09,min(c,d)-.04,max(c,d)+.04) for q in(.35,.65,.98)]; sol(m,min(a,b)-.05,max(a,b)+.05,min(c,d)-.05,max(c,d)+.05,y,y+1.05)
            for s2 in(-1,1): m.surf('planks',W2); m.tube([(-r,y-H+.2,s2*r),(r,y-.5,s2*r)],.06,4); m.tube([(s2*r,y-H+.2,r),(s2*r,y-.5,-r)],.06,4)
    y=N*H; m.surf('seam',0x6f7f74); hipped(m,[(-r-1.1,r+1.1),(r+1.1,r+1.1),(r+1.1,-r-1.1),(-r-1.1,-r-1.1)],[(-.1,.1),(.1,.1),(.1,-.1),(-.1,-.1)],y+3.3,y+4.9); m.surf('planks',WD); lid(m,ccw(rect(2*r+2.1,2*r+2.1)),y+3.28,False)
    if not lt: 
        m.surf('planks',W2); m.box((.14,1.9,.14),(-5.2,.95,4.4)); m.box((.14,1.9,.14),(-3.4,.95,4.4)); m.col(0x5a3f2a); m.box((2.1,.8,.08),(-4.3,1.5,4.46)); m.col(0xf2e4c0); say(m,'TOP OF THE TRAIL',(-4.3,1.64,4.51),.15,'slab',max=1.9); say(m,'1.9 MILES',(-4.3,1.36,4.51),.12,'slab',max=1.8); prop(m,'prop_bench',4.6,4.4,-.4); prop(m,'prop_trashcan',6.,3.4)
    finish(m,reach=1.6)
# ============================================================ WHERE A TRAIL BEGINS: a shelter of stone and timber, a map on a board, a rail to lean on
@land
def trailhead():
    m=new('trailhead'); lt=LITE[0]; LS=stains(0xd8c59c,.09,.4,531,.10); WD=0xa07c56; W2=0x76593e; m.surf('concrete',0xcabfa8); m.slab(-4.4,4.4,-.5,.10,-3.2,3.2); sol(m,-4.4,4.4,-3.2,3.2,-.5,.1,'floor')
    for x in(-3.6,3.6):
        for z in(-2.4,2.4): m.surf('limestone',LS); m.box((.7,1.5,.7),(x,.75,z)); m.surf('planks',W2); m.box((.26,1.4,.26),(x,2.1,z)); sol(m,x-.35,x+.35,z-.35,z+.35,0,2.8)
    m.surf('planks',W2); [m.slab(-4.7,4.7,2.75,3.0,z-.1,z+.1) for z in(-2.4,2.4)]; m.surf('seam',0x6f8076); 
    for s in(-1,1): q=[(-5.2,2.72,s*3.5),(5.2,2.72,s*3.5),(5.2,4.3,0),(-5.2,4.3,0)]; m.quad(*(q if s>0 else q[::-1])); m.surf('planks',WD); q=[(-5.2,2.64,s*3.5),(5.2,2.64,s*3.5),(5.2,4.2,0),(-5.2,4.2,0)]; m.quad(*(q[::-1] if s>0 else q)); m.surf('seam',0x6f8076)
    m.surf('planks',WD); [m.mesh([(s*4.6,2.98,2.4),(s*4.6,2.98,-2.4),(s*4.6,4.15,0)],[(0,1,2) if s>0 else (2,1,0)]) for s in(-1,1)]; [m.mesh([(s*4.56,2.98,2.4),(s*4.56,2.98,-2.4),(s*4.56,4.15,0)],[(2,1,0) if s>0 else (0,1,2)]) for s in(-1,1)]
    if not lt:
        m.push((0,0,-2.1)); m.surf('planks',W2); [m.box((.14,2.2,.14),(x,1.1,0)) for x in(-1.6,1.6)]; m.col(0x3f5f4a); m.slab(-1.5,1.5,.85,2.2,-.04,.04); m.col(0xe8dcb8); m.slab(-1.35,.35,.98,2.07,.04,.06); m.col(0x8fae7a); m.mesh([(-1.25,1.1,.065),(.2,1.05,.065),(.25,1.9,.065),(-.6,2.0,.065),(-1.2,1.7,.065)],[(0,1,2,3,4)]); m.col(0xb5432f); m.tube([(-1.1,1.2,.07),(-.7,1.5,.07),(-.3,1.35,.07),(0,1.75,.07)],.015,4); m.col(0x4a8fb0); m.tube([(-1.2,1.55,.07),(-.6,1.75,.07),(.2,1.5,.07)],.02,4); m.col(0xf2e4c0); [m.slab(.5,1.35,y,y+.05,.04,.055) for y in(1.9,1.78,1.66,1.54,1.42,1.3)]; say(m,'TRAILS',(.92,2.05,.05),.13,'slab'); m.pop()
        for z in(.6,): m.surf('planks',WD); m.box((2.2,.09,.8),(0,.85,z)); [m.box((2.2,.07,.3),(0,.5,z+s*.75)) for s in(-1,1)]; m.surf('planks',W2); [m.box((.12,.8,1.5),(x,.42,z)) for x in(-.8,.8)]; sol(m,-1.1,1.1,z-.9,z+.9,0,.88)
        m.surf('planks',W2); [m.tube([(x,0,z),(x,1.05,z)],.08,6) for x,z in((-9,4),(-7,4.2),(-5,4.1),(5,4.1),(7,4.2),(9,4))]; [m.tube([(a,y,4.1),(b,y,4.1)],.06,6) for a,b in((-9.3,-4.7),(4.7,9.3)) for y in(.5,.92)]; prop(m,'prop_trashcan',4.9,-1.2); prop(m,'tree_agave',-6.4,2.6); prop(m,'tree_yucca',6.6,2.4); prop(m,'tree_prickly1',-7.6,-2.2) if 0 else None; m.surf('rubble',LS); [m.ball(.5+.2*(k%2),(-6.4+k*.9,.1,-3.4-.3*(k%2)),7,4,(1.2,.7,1.)) for k in range(3)]
    finish(m,reach=1.6)
# ============================================================ THE STOCKYARDS: a gate, pens of plank and pipe, a chute, one bull who has not heard that they closed
@land
def stockyards():
    m=new('stockyards'); lt=LITE[0]; WD=0x9a7c5c; W2=0x6f563c; R=random.Random(5)
    for s in(-1,1): m.surf('planks',W2); m.lathe([(.26,-.6),(.22,5.6)],6 if lt else 10,(s*4.2,0,0),caps=False); sol(m,s*4.2-.25,s*4.2+.25,-.25,.25,0,5)
    m.surf('planks',W2); m.slab(-5.4,5.4,5.5,5.85,-.2,.2); m.col(0x5a2f22); m.slab(-3.9,3.9,4.35,5.45,-.06,.06)
    if not lt:
        for q in(0,1): m.push((0,0,0),(0,q*math.pi,0)); m.col(0xf0e2bc); say(m,'UNION STOCK YARDS',(0,5.05,.07),.52,'slab',max=7.2); say(m,'1889',(0,4.58,.07),.26,'slab'); m.pop()
        m.col(0xe8dcc0); m.ball(.34,(0,6.35,0),9,6,(.9,1.15,.8)); m.tube([(-.25,6.5,0),(-.95,6.55,0),(-1.35,7.0,.05)],.10,6); m.tube([(.25,6.5,0),(.95,6.55,0),(1.35,7.0,.05)],.10,6); m.col(0x2a2420); [m.ball(.07,(s*.14,6.4,.25),5,3) for s in(-1,1)]
    # pens: 3 by 2, a lane down the middle
    X=(-19.,-11.,-3.); Z0=5.
    def fence(x0,z0,x1,z1,gate=0):
        L_=math.hypot(x1-x0,z1-z0); m.push(((x0+x1)/2,0,(z0+z1)/2),(0,math.atan2(-(z1-z0),x1-x0),0)); n=max(1,round(L_/2.6)); m.surf('planks',W2); [m.box((.18,1.75,.18),(-L_/2+k*L_/n,.8,0)) for k in range(n+1)]; m.surf('planks',WD,1.6)
        [m.slab(-L_/2,L_/2,y,y+.17,.09,.14) for y in((.4,.95,1.4) if not lt else (.6,1.3))]; [m.slab(-L_/2,L_/2,y,y+.17,-.14,-.09) for y in(.4,1.4)] if not lt else None; sol(m,-L_/2,L_/2,-.14,.14,0,1.6); m.pop()
    for s in(-1,1):
        a,b=s*1.9,s*19.; 
        for z in(Z0,Z0+9.,Z0+18.): fence(a,z,b,z)
        fence(b,Z0,b,Z0+18.); fence(s*10.5,Z0,s*10.5,Z0+18.); [ (fence(a,Z0+z_,a,Z0+z_+5.6)) for z_ in(0,9.)]; [fence(a,Z0+z_+8.4,a,Z0+z_+9.) for z_ in(0,9.)]
    if not lt:
        for z_ in(5.6,14.6):      # gates of pipe, one of them open
            for s in(-1,1): m.push((s*1.9,0,Z0+z_),(0,(-.9 if (s>0 and z_>9) else 0)+math.pi/2*1,0)); m.col(0x4f6a5a); [m.tube([(0,y,0),(-2.7,y,0)],.035,5) for y in(.35,.7,1.05,1.4)]; [m.tube([(x,.35,0),(x,1.4,0)],.035,5) for x in(0,-1.35,-2.7)]; m.pop()
        # the chute
        m.push((0,0,Z0+20.4)); m.surf('planks',WD); m.quad((-.8,.02,-2.),(.8,.02,-2.),(.8,1.15,2.),(-.8,1.15,2.)) if 0 else m.quad((-.8,1.15,2.),(.8,1.15,2.),(.8,.02,-2.),(-.8,.02,-2.)); [m.slab(-.8,.8,.06+k*.14,.12+k*.14,-1.8+k*.5,-1.72+k*.5) for k in range(8)]; m.surf('planks',W2); [m.box((.14,2.7,.14),(s*.9,1.3,z)) for s in(-1,1) for z in(-2.,0.,2.)]; m.surf('planks',WD); [m.quad(*(f if s>0 else f[::-1])) for s in(-1,1) for y in(.35,.9,1.45) for f in([(s*.98,y-.3+.0,2.0+.0),(s*.98,y-.6+.0-.55,-2.),(s*.98,y-.42-.55,-2.),(s*.98,y-.12,2.0)],)] if 0 else [m.tube([(s*.9,y,-2.),(s*.9,y+1.13,2.)],.07,4) for s in(-1,1) for y in(.35,.8,1.25)]; sol(m,-1.1,-.8,-2.,2.,0,2.2); sol(m,.8,1.1,-2.,2.,0,2.2); [sol(m,-.8,.8,-2.+k*.5,-1.5+k*.5,-.2,.08+k*.14,'step') for k in range(8)]; m.pop()
        # a trough, hay, the bull
        prop(m,'prop_stocktank',-14.6,Z0+4.4,0,1.); prop(m,'prop_hay',15.6,Z0+3.2,.4); prop(m,'prop_hay',14.,Z0+13.8,1.2); prop(m,'prop_hay',-6.4,Z0+15.,.2)
        m.push((6.2,0,Z0+4.6),(0,-.7,0)); BK=0x2c2624; m.col(BK); S=[(1.02,.36,.24,-1.15),(1.12,.52,.42,-.8),(1.12,.56,.50,-.2),(1.20,.62,.52,.35),(1.34,.60,.44,.75),(1.36,.40,.32,1.05),(1.30,.30,.24,1.25)]; n=11; V=[(math.sin(TAU*i/n)*w,y+math.cos(TAU*i/n)*h,z_) for y,h,w,z_ in S for i in range(n)]; m.mesh(V,[(a*n+i,(a+1)*n+i,(a+1)*n+(i+1)%n,a*n+(i+1)%n) for a in range(len(S)-1) for i in range(n)]+[tuple(range(n))[::-1] if 0 else tuple(range(n))])
        S=[(1.28,.26,.22,1.2),(1.18,.25,.22,1.45),(1.04,.19,.17,1.7),(.96,.15,.15,1.86)]; V=[(math.sin(TAU*i/n)*w,y+math.cos(TAU*i/n)*h,z_) for y,h,w,z_ in S for i in range(n)]; m.mesh(V,[(a*n+i,(a+1)*n+i,(a+1)*n+(i+1)%n,a*n+(i+1)%n) for a in range(len(S)-1) for i in range(n)]+[tuple((len(S)-1)*n+i for i in range(n))[::-1]]); [m.tube([(s*.30,.95,z),(s*.30,.5,z+.02),(s*.30,.04,z)],.10,6) for s in(-1,1) for z in(-.85,.62)]; m.tube([(0,1.3,-1.15),(0,.9,-1.3),(0,.45,-1.28)],.035,5); m.col(0xe8dcc0); [m.tube([(s*.18,1.42,1.38),(s*.62,1.46,1.42),(s*.85,1.74,1.55)],.06,6) for s in(-1,1)]; m.col(0xc9a24a); [m.ball(.035,(s*.17,1.24,1.62),5,3) for s in(-1,1)]; sol(m,-.5,.5,-1.2,1.8,0,1.6); m.pop()
        m.push((-6.4,0,1.2),(0,.3,0)); m.surf('planks',W2); [m.box((.12,1.5,.12),(x,.7,0)) for x in(-.9,.9)]; m.col(0xf0e2bc); m.slab(-1.05,1.05,.75,1.45,-.03,.03); m.col(0x5a2f22); say(m,'SALE EVERY WEDNESDAY',(0,1.22,.04),.13,'slab',max=1.9); say(m,'1889 - 2001',(0,.96,.04),.15,'slab',max=1.7); m.pop()
    finish(m,reach=1.8)
# ============================================================ THE AQUEDUCT ON THE OLD DITCH: two arches of the 1740s, and the water still goes where they told it to
@land
def aqueduct():
    m=new('aqueduct'); lt=LITE[0]; RB=stains(0xc4b08c,.13,.6,541,.10); W=2.0; H=3.1; L_=26.
    for s in(-1,1): m.push((0,0,s*W/2),(0,0 if s>0 else math.pi,0)); big(m,'rubble',RB,1.5,.7); wall(m,[(-L_/2,-1.5),(L_/2,-1.5),(L_/2,H),(-L_/2,H)],[dict(p=arch(q*3.4,-1.4,4.6,3.6,2.1),d=W/2,fill=None,rev=0xa8946e,open=1) for q in(-1,1)]); m.pop()
    m.surf('ashlar',0xd6c6a2,1.5); [m.slab(-L_/2,L_/2,H,H+.55,s*W/2-(.42 if s>0 else 0),s*W/2+(.42 if s<0 else 0)) for s in(-1,1)]; [m.slab(s*(L_/2-.2)-.2,s*(L_/2-.2)+.2,-1.5,H+.2,-W/2,W/2) for s in(-1,1)]
    for k in range(4 if lt else 13): a=-L_/2+k*L_/(4 if lt else 13); b=a+L_/(4 if lt else 13); m.col((0x3f8f9a,0x4a9ca4,0x3a8691)[k%3]); m.quad((a,H+.34,W/2-.42),(b,H+.34,W/2-.42),(b,H+.34,-W/2+.42),(a,H+.34,-W/2+.42))
    sol(m,-L_/2,L_/2,-W/2,W/2,1.9,H+.55,'floor'); [sol(m,a,b,-W/2,W/2,-1.5,H) for a,b in((-L_/2,-5.7),(-1.1,1.1),(5.7,L_/2))]
    # the creek under it, stones, reeds, the ditch on both sides
    n=6 if lt else 22; w=lambda z: (5.0+.6*math.sin(z*.6))*math.sqrt(max(.0,1-(abs(z)/11.7)**5)); Rw=random.Random(3); WC=stains(0x4b979f,.13,.55,542,.0); nc=2 if lt else 7
    for k in range(n):
        z0=-11+k*22/n; z1=z0+22/n
        for c in range(nc): u0,u1=-1+2*c/nc,-1+2*(c+1)/nc; m.col(WC); m.ao=.25; m.quad((w(z1)*u0,.05,z1),(w(z1)*u1,.05,z1),(w(z0)*u1,.05,z0),(w(z0)*u0,.05,z0))
        if not lt and k%2: m.col(0xb9dcdc,ao=0.); u=Rw.uniform(-.6,.6); zm=(z0+z1)/2; m.quad((w(zm)*u-.55,.058,zm),(w(zm)*u+.0,.058,zm+.045),(w(zm)*u+.55,.058,zm),(w(zm)*u+.0,.058,zm-.045))
    if not lt:
        R=random.Random(8); m.surf('rubble',RB)
        for k in range(34): z=R.uniform(-11,11); s=R.choice((-1,1)); q=.25+.4*R.random(); m.ball(q,(s*(5.1+.7*math.sin(z*.6)+R.uniform(-.2,.6)),.02,z),6,4,(1.2,.7,1.))
        [prop(m,'tree_bluestem',s*6.4,z,z,1.) for s in(-1,1) for z in(-8.,-4.4,5.,9.)]; [prop(m,'tree_fern',s*5.9,z,z,1.) for s in(-1,1) for z in(-2.2,2.4)]; prop(m,'tree_cypress1',-9.4,6.8,0,.9); prop(m,'tree_pecan1',10.6,-6.4,0,.8); prop(m,'prop_bench',10.2,7.4,-2.2)
        m.push((8.4,0,9.8),(0,.2,0)); m.surf('limestone',0xdccaa4); m.box((1.5,1.05,.3),(0,.52,0)); m.col(0x4a3f30); m.box((1.2,.62,.04),(0,.62,.16)); m.col(0xe8d9a8); say(m,'ACEQUIA',(0,.76,.185),.14,'slab'); say(m,'1745',(0,.5,.185),.14,'slab'); m.pop()
    finish(m,reach=1.8,floor=None)
# ============================================================ THE LAND BRIDGE: a hill with trees on it goes over the parkway, so that the deer can, too. The road runs along x, the way over it along z
@land
def landbridge():
    m=new('landbridge'); lt=LITE[0]; CN=stains(0xcbbfa6,.08,.35,551,.08); LS=stains(0xd2bf98,.12,.5,552,.10); GR=0x6f9048; U=19.; H=8.6; V=64.; A=((-6.9,11.2),(6.9,11.2)); 
    top=lambda z: H*(1-max(0.,(abs(z)-21.)/(V-21.))**1.25) if abs(z)<V else 0.
    # two mouths on each side, faced with stone
    for s in(-1,1):
        m.push((s*U,0,0),(0,s*math.pi/2,0)); hs=[dict(p=arch(-z*s,-.3,w,6.9,3.1,n=8 if lt else 18),d=2.6,fill=None,rev=0xb5a98e,open=1) for z,w in A]; Z=np.linspace(-26,26,5 if lt else 13); P_=[(-26.,-2.),(26.,-2.)]+[(z,top(z)+.5) for z in Z[::-1]]; big(m,'limestone',LS,1.5,.6)
        # the face in strips, so that the arches cut cleanly
        wall(m,[(-26.,-2.),(26.,-2.),(26.,top(26)+.4),(-26.,top(26)+.4)],hs); m.surf('ashlar',0xddcba4,1.5); [trim(m,h['p'],.75,.25,0,True) for h in hs]
        for a,b in zip(Z,Z[1:]): m.surf('limestone',LS); m.quad((a,top(26)+.4,0),(b,top(26)+.4,0),(b,max(top(26)+.41,top(b)+.9),0),(a,max(top(26)+.41,top(a)+.9),0)); m.surf('ashlar',0xddcba4); q=[(a,top(a)+.9,.2),(b,top(b)+.9,.2),(b,top(b)+.9,-.6),(a,top(a)+.9,-.6)]; m.quad(*q); m.quad((a,top(a)+.55,.2),(b,top(b)+.55,.2),(b,top(b)+.9,.2),(a,top(a)+.9,.2)); q=[(b,top(b)-.4,-.6),(a,top(a)-.4,-.6),(a,top(a)+.9,-.6),(b,top(b)+.9,-.6)]; m.surf('limestone',LS); m.quad(*q)
        if not lt: m.col(0x5a4632); say(m,'DEER CROSSING',(0,top(0)-.55,.05),.62,'slab')
        # wing walls going down with the ground
        for q in(-1,1): 
            R_=[(26+k*(V-26)/(3 if lt else 8)) for k in range((3 if lt else 8)+1)]; m.surf('limestone',LS)
            for a,b in zip(R_,R_[1:]): f=[(q*a,-2.5,0),(q*b,-2.5,0),(q*b,top(b)+.55,0),(q*a,top(a)+.55,0)]; m.quad(*(f if q>0 else f[::-1])); f=[(q*a,top(a)+.55,0),(q*b,top(b)+.55,0),(q*b,top(b)+.55,-.5),(q*a,top(a)+.55,-.5)]; m.quad(*(f if q>0 else f[::-1]))
        m.pop()
    # the vaults, walls between them
    n=8 if lt else 18
    for z,w in A:
        P_=arch(z,-.3,w,6.9,3.1,n=n); m.surf('concrete',CN,1.8)
        for a,b in zip(P_[1:],P_[2:]+P_[:1]): 
            if abs(a[1]-b[1])<1e-6 and a[1]<0: continue
            f=[(-U+2.6,b[1],b[0]),(U-2.6,b[1],b[0]),(U-2.6,a[1],a[0]),(-U+2.6,a[1],a[0])]; m.quad(*f[::-1],uv=((0,0),(12,0),(12,.4),(0,.4)))
        if not lt: m.col(0xffe6b8,NIGHT); [m.box((.7,.08,.25),(x,6.45,z)) for x in np.linspace(-13,13,6)]; [lamp(m,x,5.6,z,0xffe0b0,13,.9) for x in(-10,0,10)]
        [sol(m,-U,U,z+s*w/2-(.2 if s>0 else .8),z+s*w/2+(.8 if s>0 else .2),-1,5.) for s in(-1,1)]
    # earth and grass on top, a path, trees
    GS=stains(0x7f9c4e,.22,.16,553,.0); K=8 if lt else 32; Z=np.linspace(-V,V,K+1); X=np.linspace(-U+.5,U-.5,3 if lt else 9); hump=lambda x,z: top(z)+(.55*math.sin(x*.32+1)*math.sin(z*.21)+.25*math.sin(x*.9+z*.5))*(1 if abs(z)<V-8 else 0)+.02
    for a,b in zip(Z,Z[1:]):
        for x0,x1 in zip(X,X[1:]): t=.5+.5*math.sin(x0*1.3+a*.7); path=abs((x0+x1)/2-3*math.sin(a*.06))<2.0 and not lt; m.surf('adobe',0xc9b083,1.) if path else m.surf('carpet',GS,1.); m.ao=.3; m.quad((x0,hump(x0,b),b),(x1,hump(x1,b),b),(x1,hump(x1,a),a),(x0,hump(x0,a),a),uv=((x0/1.7,-b/1.7),(x1/1.7,-b/1.7),(x1/1.7,-a/1.7),(x0/1.7,-a/1.7)))
    if not lt:
        ZS=[round(float(v),3) for v in np.linspace(-V,V,129)]; [sol(m,-U+.4,U-.4,a,b,max(6.9,top((a+b)/2)-1.2) if abs((a+b)/2)<17 else -2,top((a+b)/2)+.05,'step') for a,b in zip(ZS,ZS[1:])]      # a meter each, none higher than .3
        for s in(-1,1): 
            for a,b in zip(Z[::2],Z[2::2]): sol(m,s*(U-.3)-.35,s*(U-.3)+.35,a,b,-2 if abs((a+b)/2)>17 else 6.9,top((a+b)/2)+1.1)
        R=random.Random(12)
        for k in range(15): z=-46+k*6.6+R.uniform(-2,2); x=R.choice((-1,1))*R.uniform(6.5,15.5); prop(m,('tree_mesquite1','tree_liveoak1','tree_yucca','tree_shrub1','tree_bluestem','tree_prickly' if 0 else 'tree_agave')[k%6],round(x,1),round(z,1),k,.62 if k%6<2 else 1.,round(hump(x,z)-.05,2))
        m.push((6.,hump(6,2),2.),(0,.6,0)); deer_(m,0xa9825a); m.pop(); m.push((8.6,hump(8.6,5),5.),(0,-.9,0),.82); deer_(m,0xb58e64,0); m.pop()
    finish(m,reach=2.,floor=None)
def deer_(m,c,horns=1):      # white-tailed, standing still, ears up
    n=9; S=[(.98,.16,.10,-.62),(1.0,.24,.17,-.45),(.98,.26,.19,0),(1.02,.25,.18,.35),(1.12,.20,.13,.52)]; loft=lambda S: m.mesh([(math.sin(TAU*i/n)*w,y+math.cos(TAU*i/n)*h,z_) for y,h,w,z_ in S for i in range(n)],[(a*n+i,(a+1)*n+i,(a+1)*n+(i+1)%n,a*n+(i+1)%n) for a in range(len(S)-1) for i in range(n)]+[tuple(range(n)),tuple((len(S)-1)*n+i for i in range(n))[::-1]])
    m.col(c); loft(S); m.tube([(0,1.08,.46),(0,1.36,.66),(0,1.55,.74)],.095,7); loft([(1.62,.09,.075,.66),(1.63,.10,.085,.78),(1.58,.065,.05,.98),(1.56,.04,.035,1.06)]); [m.tube([(s*.09,.86,z),(s*.09,.48,z+(.05 if z<0 else -.02)),(s*.09,.02,z)],.042,5) for s in(-1,1) for z in(-.44,.38)]; [m.mesh([(s*.05,1.70,.70),(s*.20,1.82,.66),(s*.08,1.66,.64)],[(0,1,2),(2,1,0)]) for s in(-1,1)]; m.col(0xf4efe4); m.ball(.09,(0,1.0,-.66),6,4,(.7,1.2,.6)); m.col(0x1c1614); m.ball(.022,(0,1.57,1.08),5,3); [m.ball(.018,(s*.075,1.65,.84),5,3) for s in(-1,1)]
    if horns: m.col(0xc9b48a); [(m.tube([(s*.05,1.71,.74),(s*.17,1.92,.66),(s*.20,2.10,.80)],.018,4),m.tube([(s*.17,1.92,.66),(s*.27,2.06,.60)],.014,4),m.tube([(s*.19,2.02,.73),(s*.11,2.16,.74)],.012,4)) for s in(-1,1)]
# ============================================================ THE POWER STATION AT CALAVERAS LAKE: boilers as tall as a cathedral, two stacks that one can see from half the county
@land
def powerplant():
    m=new('powerplant'); lt=LITE[0]; C1=stains(0xc2ccd0,.05,.12,561,.05); C2=stains(0x9fb0ba,.06,.12,562,.05); DK=0x59666e; ST=0x7d8a90; CN=stains(0xd4cdbf,.07,.2,563,.05); WH=0xeae6da; RD=0xb83a2c
    def hall(cx,cz,w,d,h,c,rib=5.,band=None,y0=0.):
        P=[(cx-w/2,cz-d/2),(cx+w/2,cz-d/2),(cx+w/2,cz+d/2),(cx-w/2,cz+d/2)]
        for i in range(4):
            L_=edge(m,P,i); big(m,'corrugate',c); m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,h,0),(-L_/2,h,0),uv=((0,0),(L_/3.,0),(L_/3.,(h-y0)/6),(0,(h-y0)/6)))
            if band and not lt or band and lt: [ (m.col(q),m.slab(-L_/2,L_/2,a,b,0,.12)) for a,b,q in band]
            if not lt: m.col(DK); [m.slab(x-.16,x+.16,y0,h,0,.3) for x in np.linspace(-L_/2,L_/2,max(2,round(L_/rib))+1)]
            m.pop()
        m.surf('flatroof',0xa8a69c); lid(m,ccw(P),h); m.col(DK); molding(m,P,h,[(0,-.4),(.4,-.35),(.4,.6),(0,.6)]); 
        if y0==0: sol(m,cx-w/2,cx+w/2,cz-d/2,cz+d/2,-2,h)
    # turbine hall, two boiler houses of steps, the filters behind, ducts to the stacks
    hall(2.,24.,96.,30.,27.,C1,6.,((1.,4.,0x4a5a62),(19.,22.6,0x6f8c96)))
    if not lt:
        for s in(1,): m.push((2.,0,39.2)); [pane(m,x-1.9,x+1.9,19.2,22.4,.14,HALL,14.) for x in np.arange(-45,45.1,4.4)]; [ (m.col(0x4a5560),m.slab(x-3.2,x+3.2,0,6.6,0,.16),m.col(0x8a959b),[m.slab(x-3.1,x+3.1,y,y+.12,.16,.22) for y in np.arange(.5,6.5,.7)]) for x in(-30,0,30)]; m.pop()
        m.col(0xf2efe4); m.push((2.,0,39.36)); say(m,'CALAVERAS LAKE',(-26.,12.6,.0),3.0,'block',max=40); say(m,'POWER STATION',(-26.,8.9,.0),2.4,'block',max=40); m.pop()
    for cx,h,c in((-24.,60.,C2),(27.,69.,C1)):
        hall(cx,-16.,42.,40.,h*.62,c,7.); hall(cx,-18.,34.,32.,h,C1 if c is C2 else C2,7.,((h*.62+4,h*.62+7,0x4a5a62),(h-6,h-3.5,RD if cx>0 else 0x2f5f8a)),h*.62)
        m.surf('corrugate',0xaab4b6); hall(cx,-52.,30.,14.,24.,C2,5.,None,8.); m.col(ST); [m.slab(cx+x-.5,cx+x+.5,-1,8.2,-52+z-.5,-52+z+.5) for x in(-13,-4.4,4.4,13) for z in(-6,6)]; [sol(m,cx+x-.6,cx+x+.6,-52+z-.6,-52+z+.6,0,8) for x in(-13,-4.4,4.4,13) for z in(-6,6)]
        if not lt: m.col(0x9aa6aa); [m.lathe([(3.2,3.),(.5,8.2)][::1],8,(cx+x,0,-52.+z),caps=False) for x in(-9,0,9) for z in(-3,3)] if 0 else [m.mesh([(cx+x-3.6,8.1,-52+z-3.),(cx+x+3.6,8.1,-52+z-3.),(cx+x+3.6,8.1,-52+z+3.),(cx+x-3.6,8.1,-52+z+3.),(cx+x,3.4,-52+z)],[(1,0,4),(2,1,4),(3,2,4),(0,3,4)]) for x in(-11,-3.7,3.7,11) for z in(-3.2,3.2)]
        m.surf('corrugate',0xb0babd); m.push((cx,0,-40.)); q=[(-5,18,0),(5,18,0),(5,28,0),(-5,28,0)]; m.box((10.,8.5,10.),(0,22.,.5)); m.pop(); m.box((7.,7.,16.),(cx,19.,-66.))
        # the stack
        H_=(156.,214.)[cx>0]; r0,r1=(6.2,4.0) if cx<0 else (8.,4.8); n=10 if lt else 24; m.surf('concrete',CN,3.); rr=lambda y: r0+(r1-r0)*(y/H_)**.8; Y=[0,H_*.3,H_*.6,H_*.80]; m.lathe([(rr(y),y-(1 if y==0 else 0)) for y in Y],n,(cx,0,-80.),caps=False); nb=5
        for k in range(nb): a,b=H_*(.80+.20*k/nb),H_*(.80+.20*(k+1)/nb); m.surf('concrete',(RD,WH)[(k+1)%2],3.); m.lathe([(rr(a),a),(rr(b),b)],n,(cx,0,-80.),caps=False)
        m.col(0x2a2c2e); m.lathe([(r1,H_),(r1-.8,H_),(r1-.8,H_-3)],n,(cx,0,-80.),caps=False); sol(m,cx-r0*.8,cx+r0*.8,-80-r0*.8,-80+r0*.8,-1,60)
        if not lt:
            m.col(ST); [m.lathe([(rr(y)+.1,y),(rr(y)+1.3,y),(rr(y)+1.3,y+.15),(rr(y)+.1,y+.15)],n,(cx,0,-80.),caps=False) for y in(H_*.5,H_*.8,H_-4)]; [m.lathe([(rr(y)+1.28,y+1.1),(rr(y)+1.28,y+1.2)],n,(cx,0,-80.),caps=False) for y in(H_*.5,H_*.8,H_-4)]
        for y in(H_*.5,H_*.8,H_-3.4): m.col(0xff4a3c,NIGHT); [m.ball(.75 if lt else .55,(cx+math.sin(t)*(rr(y)+1.3),y+1.4,-80+math.cos(t)*(rr(y)+1.3)),5,3) for t in(0,TAU/3,2*TAU/3)]
        if not lt: 
            for k in range(7): a=k*h*.62/7; b=(k+1)*h*.62/7; zz=4.8; xx=cx+(-1 if cx<0 else 1)*21.4; m.col(ST); m.tube([(xx,a,zz-9*(k%2)),(xx,b,zz-9*((k+1)%2))],.18,4); m.slab(xx-1.2,xx+1.2,b-.15,b,zz-10,zz+1)      # stairs on the outside
            m.col(0xffe6b0,NIGHT); [m.box((.5,.3,.3),(cx+x,y,-16+20.35)) for x in(-17,-6,6,17) for y in(8,20,32)]
    # the belt that brings the coal, the coal, the yard of transformers
    A_,B_=np.array((-60.,4.,62.)),np.array((-24.,52.,-4.)); d=B_-A_; L_=np.linalg.norm(d); yaw=math.atan2(-d[2],d[0]); pit=math.atan2(d[1],math.hypot(d[0],d[2])); m.push(tuple((A_+B_)/2),(0,yaw,pit)); m.surf('corrugate',0xb7bfc0); m.box((L_,3.2,3.4),(0,0,0)); m.pop()
    if not lt:
        for t in(.18,.42,.66): p=A_+d*t; m.col(ST); [m.tube([(p[0]+q*2.2,-1,p[2]+q*1.4),(p[0]+q*.8,p[1]-1.4,p[2]+q*.5)],.3,5) for q in(-1,1)]; m.slab(p[0]-1.6,p[0]+1.6,p[1]*.5,p[1]*.5+.3,p[2]-.3,p[2]+.3)
    m.col(0x26282a); [m.lathe([(r,-.3),(r*.62,h*.55),(r*.2,h)],8 if lt else 18,(x,0,z),caps=False) for x,z,r,h in((-62,74,13,8.),(-46,82,11,6.6),(-78,84,12,7.))]; [m.ball(1.8,(x,h-.3,z),7,4,(1,.5,1)) for x,z,h in((-62,74,8),(-46,82,6.6),(-78,84,7.))]; [sol(m,x-r*.6,x+r*.6,z-r*.6,z+r*.6,-1,3) for x,z,r in((-62,74,13),(-46,82,11),(-78,84,12))]
    if not lt:
        for x in range(4): prop(m,'prop_transformer',18+x*9.,52.,0,2.4)
        for x in(13.,29.,45.,54.): m.col(0xa8b0b2); [m.slab(x+q*.8-.12,x+q*.8+.12,0,14.,58.,58.24) for q in(-1,1)]; m.slab(x-1.,x+1.,13.8,14.1,57.9,58.3)
        m.slab(12,55,13.4,13.8,57.9,58.3); m.col(0x3a3f44); [m.tube([(x,13.4,58.1),(x,9.,55.),(x,4.,52.)],.06,3) for x in np.arange(17,48,3.)]; [prop(m,'prop_powertower',62.,z,0,1.) for z in(66.,)]
        for x in np.arange(-44,50,11.): lamp(m,x,7,42.,0xffd8a0,15,.8)
        m.col(0xffe6b0,NIGHT); [m.box((.6,.3,.3),(x,7.4,39.4)) for x in np.arange(-44,50,11.)]
    finish(m,reach=4.,floor=None)
# ============================================================ THE TRUCK PLANT on the south side: a hall as long as two blocks, a water tower, a lot full of trucks that nobody has driven yet
def truck_(m,x,z,a,c):
    m.push((x,0,z),(0,a,0))
    if LITE[0]: m.col(c); m.box((1.95,.8,5.6),(0,.85,0)); m.box((1.7,.7,1.9),(0,1.55,.35)); m.pop(); return
    m.col(c); m.box((1.96,.62,5.6),(0,.88,0),bevel=.05); m.mesh([(sx*.93,1.19,z_) for z_ in(1.55,-.75) for sx in(-1,1)]+[(sx*.76,1.86,z_) for z_ in(.85,-.55) for sx in(-1,1)],[(0,1,5,4),(3,2,6,7),(4,5,7,6),(2,0,4,6),(1,3,7,5)]); m.box((1.9,.28,.10),(0,1.32,-2.74)); [m.box((.10,.28,1.95),(s*.92,1.32,-1.75)) for s in(-1,1)]
    m.col(0x22282e); m.quad((-.80,1.27,1.50),(.80,1.27,1.50),(.70,1.80,.93),(-.70,1.80,.93)); m.quad((.72,1.80,-.56),(-.72,1.80,-.56),(-.82,1.27,-.74),(.82,1.27,-.74))if 0 else None; [m.quad(*(q if s>0 else q[::-1])) for s in(-1,1) for q in([(s*.925,1.25,1.25),(s*.925,1.25,-.62),(s*.785,1.79,-.48),(s*.785,1.79,.74)],)]; m.box((1.6,.03,1.9),(0,1.18,-1.75)); m.box((1.7,.20,.06),(0,.92,2.80)); [m.lathe([(.37,-.12),(.37,.12)],9,(s*.88,.37,z_),(0,0,math.pi/2)) for s in(-1,1) for z_ in(1.75,-1.65)]; m.col(0xc8ccd0); m.box((1.98,.16,.10),(0,.62,2.80)); m.box((1.98,.16,.10),(0,.62,-2.80)); [m.lathe([(.2,-.13),(.2,.13)],7,(s*.88,.37,z_),(0,0,math.pi/2)) for s in(-1,1) for z_ in(1.75,-1.65)]; m.col(0xf6f2e2); [m.box((.34,.16,.05),(s*.76,.98,2.80)) for s in(-1,1)]; m.pop()
@land
def truckplant():
    m=new('truckplant'); lt=LITE[0]; WH=stains(0xe6e6e0,.04,.10,571,.05); RD=0xb8322a; DK=0x4a5258; H=13.; X0,X1,Z0,Z1=-115.,115.,-231.,-33.; R=random.Random(21); P=[(X0,Z0),(X1,Z0),(X1,Z1),(X0,Z1)]
    for i,s_ in sides([(x,z+132.) for x,z in P]):
        L_=edge(m,P,i); big(m,'corrugate',WH); n=4 if lt else 16; [m.quad((-L_/2+k*L_/n,-1.,0),(-L_/2+(k+1)*L_/n,-1.,0),(-L_/2+(k+1)*L_/n,H,0),(-L_/2+k*L_/n,H,0),uv=((k*L_/n/3,0),((k+1)*L_/n/3,0),((k+1)*L_/n/3,3),(k*L_/n/3,3))) for k in range(n)]; m.col(RD); m.slab(-L_/2,L_/2,9.6,10.5,0,.08); m.col(DK); m.slab(-L_/2,L_/2,-1.,1.1,0,.10); m.slab(-L_/2-.1,L_/2+.1,H,H+.5,-.4,.2)
        if s_=='f':
            for k,x in enumerate(np.arange(-108,-30,6.5)): m.col(0xc2c8ca); m.slab(x-1.9,x+1.9,1.1,5.,0,.12); m.col(DK); m.slab(x-2.2,x+2.2,1.0,5.3,0,.06); m.col(0x2a2c2e); [m.slab(x+q*1.5-.2,x+q*1.5+.2,.5,1.2,.1,.4) for q in(-1,1)] if not lt else None
            if not lt:
                for x in(52.,66.,80.): m.col(0x59656c); m.slab(x-4.6,x+4.6,0,8.2,0,.14); m.col(0x8a959b); [m.slab(x-4.5,x+4.5,y,y+.14,.14,.2) for y in np.arange(.6,8.,.8)]; m.col(0xf0c23a); [m.lathe([(.14,0),(.14,1.1)],7,(x+q*4.9,0,.9),caps=False) for q in(-1,1)]
                m.col(DK); say(m,'TRUCK PLANT',(-66.,7.6,.12),3.2,'block',max=44) if 0 else None
        elif not lt: m.col(DK); [m.slab(x-1.,x+1.,0,2.6,0,.12) for x in np.linspace(-L_/2+12,L_/2-12,5)]
        m.pop()
    m.surf('flatroof',0xc6c2b6); lid(m,ccw(P),H+.05); sol(m,X0,X1,Z0,Z1,-1,H)
    for z in np.linspace(Z0+22,Z1-26,3 if lt else 6):      # long lanterns on the roof
        m.surf('seam',0xb4babc); q=[(X0+8,H+.05,z-6),(X0+8,H+3.4,z-2.4),(X0+8,H+3.4,z+2.4),(X0+8,H+.05,z+6)]; w_=X1-X0-16; [m.quad(q[k+1],(q[k+1][0]+w_,)+q[k+1][1:],(q[k][0]+w_,)+q[k][1:],q[k]) for k in range(3)]; m.col(DK); m.mesh(q,[(3,2,1,0)] if 0 else [(0,1,2,3)]); m.mesh([(a+w_,b,c) for a,b,c in q],[(3,2,1,0)])
        if not lt: m.col(0x9fc0c8); [m.quad((x,H+.9,z+5.12),(x+9,H+.9,z+5.12),(x+9,H+2.9,z+2.96),(x,H+2.9,z+2.96)) for x in np.arange(X0+14,X1-20,14)]; [prop(m,'kit_rtu_l',x,z+10,0,1.,H+.05) for x in(-70,0,70)] if z<-60 else None
    # offices of glass at the corner, the name on the roof edge
    m.push((78.,0,-33.)); [glassface(m,(-16,.2,9.),(16,.2,9.),(16,9.,9.),(-16,9.,9.),12,2,OFFICE,0xdfe4e4,.09,0x5a6a72,.24,seed=3)]; [glassface(m,A,B,C,D,4,2,OFFICE,0xdfe4e4,.09,0x5a6a72,.24,seed=5) for A,B,C,D in(((-16,.2,0),(-16,.2,9.),(-16,9.,9.),(-16,9.,0)),((16,.2,9.),(16,.2,0),(16,9.,0),(16,9.,9.)))]; m.col(0xe6e6e0); m.slab(-16.4,16.4,9.,9.7,-.2,9.8,.04); sol(m,-16,16,0,9,0,9); m.pop() if 1 else None
    if not lt:
        m.push((-20.,H+.6,-33.6)); m.col(DK); [m.slab(x-.1,x+.1,0,5.4,-.1,.1) for x in np.linspace(-24,24,9)]; m.slab(-25,25,1.,1.2,-.1,.1); m.slab(-25,25,5.2,5.4,-.1,.1); m.col(RD,SIGN); say(m,'TRUCK PLANT',(0,3.2,.14),3.5,'block',max=48); m.pop()
        for x,id_ in((40.,'prop_flag_tx'),(46.,'prop_flag_us')): prop(m,'prop_flagpole',x,-16.); prop(m,id_,x,-16.,0,1.3,8.5)
    # the water tower
    tx,tz=-92.,-8.; m.col(0xd4d8d8); [m.tube([(tx+math.sin(t)*6.4,-.5,tz+math.cos(t)*6.4),(tx+math.sin(t)*5.2,27.,tz+math.cos(t)*5.2)],.36,4 if lt else 7) for t in np.linspace(0,TAU,7)[:-1]]; m.cyl(.8,27.,(tx,0,tz),n=8); m.surf('stucco',0xe9ece8); m.lathe([(.8,25.),(5.,27.),(6.6,29.6),(6.6,34.),(5.2,36.6),(2.,38.4),(.2,39.)],10 if lt else 24,(tx,0,tz),caps=False); m.col(RD); m.lathe([(6.65,30.6),(6.65,31.4)],10 if lt else 24,(tx,0,tz),caps=False); [sol(m,tx+math.sin(t)*6.3-.5,tx+math.sin(t)*6.3+.5,tz+math.cos(t)*6.3-.5,tz+math.cos(t)*6.3+.5,0,26) for t in np.linspace(0,TAU,7)[:-1]]
    if not lt: [(m.push((tx,33.,tz),(0,a,0)),m.col(0x2f5f9a),m.mesh(*star(1.5,(0,0,6.62))),m.pop()) for a in(0,TAU/3,2*TAU/3)]; [m.tube([(tx+math.sin(t)*5.8,13.6,tz+math.cos(t)*5.8),(tx+math.sin(t+TAU/6)*5.8,13.6,tz+math.cos(t+TAU/6)*5.8)],.14,4) for t in np.linspace(0,TAU,7)[:-1]]; m.col(0xff4a3c,NIGHT); m.ball(.3,(tx,39.3,tz),6,4)
    # the lot
    m.surf('concrete',0x6a6a66,2.); m.quad((-62,.04,92),(62,.04,92),(62,.04,31),(-62,.04,31),uv=((0,0),(40,0),(40,20),(0,20))); CL=(0xf2f0ea,0xf2f0ea,0xb9bec2,0x2a2d32,0x8f1f22,0x24467a,0x6d7276,0xc9a24a,0x3f5a48)
    for r,z in enumerate((37.4,45.4,57.4,65.4,77.4,85.4)):
        for k in range(17):
            x=-56+k*7.; 
            if R.random()<.10: continue
            truck_(m,x,z,(0 if r%2 else math.pi)+R.uniform(-.02,.02),CL[R.randrange(9)]); sol(m,x-1.,x+1.,z-2.8,z+2.8,0,1.8) if not lt else None
            if not lt: m.col(0xf0ece0); m.quad((x+3.44,.055,z+3.),(x+3.56,.055,z+3.),(x+3.56,.055,z-3.),(x+3.44,.055,z-3.))
    if not lt: [ (prop(m,'prop_lamp_twin',x,z)) for x in(-40.,0.,40.) for z in(51.4,71.4)]; [prop(m,'prop_fence_panel',x,94.,0) for x in np.arange(-60,61,3.) if abs(x)>5]; prop(m,'prop_boomgate',-2.,94.)
    for x in(-90,-60,-30,60,80): lamp(m,x,6.,-29.,0xffe0b0,16,.8)
    finish(m,reach=3.,floor=None)
# ============================================================ A PARK WHERE EVERYBODY CAN RIDE: a butterfly for a gate, a carousel with places for wheelchairs, sails for shade
@land
def morgan():
    m=new('morgan'); lt=LITE[0]; PU=0x7a4aa0; YE=0xf0c23a; TE=0x2f9a94; PK=0xe0608c; BL=0x3a7ac0; OR=0xe8803a; WH=0xf6efdc; GN=0x6ab04a; m.surf('concrete',0xd2c8b4); lid(m,ccw([(-17,-13),(17,-13),(17,14),(-17,14)]),.05); carousel(m,-6.,-3.,(PU,WH,YE,TE,PK,BL))
    # the butterfly over the way in: four wings, each with eyes of color
    m.push((0,0,13.)); [m.lathe([(.28,-.4),(.22,3.4)],6 if lt else 10,(s*3.6,0,0),caps=False) or sol(m,s*3.6-.3,s*3.6+.3,-.3,.3,0,4) for s in(-1,1)]; m.col(0x3a3350); m.slab(-3.9,3.9,3.3,3.6,-.2,.2)
    for s in(-1,1):
        for (cx,cy,rx,ry,tilt,c0,c1,c2) in((s*2.9,6.6,2.7,1.75,s*.55,PU,PK,YE),(s*2.1,4.75,1.75,1.2,-s*.45,TE,BL,WH)):
            for k,(f,c) in enumerate(((1.,c0),(.74,c1),(.36,c2))):
                n=10 if lt else 26; V=[(cx+math.cos(t)*rx*f*math.cos(tilt)-math.sin(t)*ry*f*math.sin(tilt),cy+math.cos(t)*rx*f*math.sin(tilt)+math.sin(t)*ry*f*math.cos(tilt)) for t in np.linspace(0,TAU,n+1)[:-1]]; m.col(c); m.mesh([(x,y,.10+.03*k) for x,y in V],[tuple(range(n))]); m.mesh([(x,y,-.10-.03*k) for x,y in V],[tuple(range(n))[::-1]])
                if k==0: [m.quad((V[i][0],V[i][1],-.1),(V[(i+1)%n][0],V[(i+1)%n][1],-.1),(V[(i+1)%n][0],V[(i+1)%n][1],.1),(V[i][0],V[i][1],.1)) for i in range(n)]
    m.col(0x3a3350); m.tube([(0,3.6,0),(0,7.4,0)],.24,8); m.ball(.36,(0,7.6,0),8,6); [m.tube([(s*.1,7.8,0),(s*.5,8.7,0),(s*.95,9.0,0)],.05,5) for s in(-1,1)]
    m.col(0x4a3a78); m.slab(-3.4,3.4,2.55,3.3,-.08,.08)
    if not lt: m.col(YE,SIGN); say(m,'EVERYBODY RIDES',(0,2.93,.095),.55,'round',max=6.4); m.push((0,2.93,-.095),(0,math.pi,0)); say(m,'EVERYBODY RIDES',(0,0,0),.55,'round',max=6.4); m.pop(); m.col(0xfff0b8,NIGHT); [m.ball(.07,(s*(3.9-.0),y,.2),5,3) for s in(-1,1) for y in np.arange(.6,3.3,.5)]
    m.pop()
    # sails
    for (x,z,c,h) in((8.,-6.,YE,4.6),(11.4,1.6,TE,4.1),(6.4,5.2,PK,3.8)):
        Q=[(x-3.6,h+.9,z-3.),(x+3.6,h-.3,z-3.4),(x+3.2,h+.8,z+3.2),(x-3.4,h-.4,z+3.)]; c_=(x,h-.15,z); m.col(c); [m.mesh([Q[i],Q[(i+1)%4],c_],[(1,0,2)]) for i in range(4)]; [m.mesh([(a[0],a[1]-.03,a[2]) for a in(Q[i],Q[(i+1)%4],c_)],[(0,1,2)]) for i in range(4)]; m.col(0xe8e6de); [m.tube([(q[0]*1.0+(q[0]-x)*.06,0,q[2]+(q[2]-z)*.06),q],.07,5) for q in Q]
    if not lt:
        # a swing for a wheelchair, a xylophone as tall as a child, benches
        m.push((9.6,0,-6.)); m.col(BL); [m.tube([(s*1.7,0,q*1.0),(s*1.7,3.,0)],.06,6) for s in(-1,1) for q in(-1,1)]; m.tube([(-1.8,3.,0),(1.8,3.,0)],.07,6); m.col(OR); m.box((1.3,.08,1.5),(0,.42,0)); [m.box((.06,.6,1.5),(s*.62,.72,0)) for s in(-1,1)]; m.col(0x8a9094); [m.tube([(s*.62,.46,q*.7),(s*.62,2.96,0)],.02,4) for s in(-1,1) for q in(-1,1)]; sol(m,-.8,.8,-.9,.9,0,1.1); m.pop()
        m.push((12.,0,3.),(0,-.8,0)); [ (m.col((PK,OR,YE,GN,TE,BL,PU)[k]),m.box((.16,1.5-.12*k,.05),(-.75+k*.25,.95,0))) for k in range(7)]; m.col(0xa07c56); m.box((2.1,.1,.12),(0,.35,-.05)); m.box((2.1,.1,.12),(0,1.4,-.05)); [m.box((.1,1.6,.1),(s*1.,.8,-.05)) for s in(-1,1)]; sol(m,-1.,1.,-.15,.1,0,1.6); m.pop()
        [prop(m,'prop_bench',x,z,a) for x,z,a in((-14.6,3.,1.4),(3.4,-11.4,0),(15.2,-1.,-1.5),(-9.,10.,math.pi))]; prop(m,'prop_popcorn',-12.6,9.4,2.6); [prop(m,'prop_planter',s*5.4,12.2,0,1.) for s in(-1,1)]; [prop(m,'prop_lamp_park',x,z) for x,z in((-15,-10),(2.6,-3),(15,10))]
        m.meta['ride']=dict(spin=[dict(part='carousel',turn=.30)])
    lamp(m,-6,4.6,0,0xffe0a0,12,1.2); lamp(m,0,3.,12.,0xffe0c0,9,.9); finish(m,reach=2.,floor=None)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
