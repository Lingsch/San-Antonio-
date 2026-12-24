# m_land.py [names]: the landmarks of San Antonio, true to size, made by hand. python3 m_land.py alamo && node pack.mjs bld bld_alamo && node landdata.mjs
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from arch import *
STONE=0xf4e6c8; PALE=0xead9b6; DARK=0x8f7e62; WOOD=0x5c3a22; IRON=0x2a2724; TILE=0xb4552f
L={}
def land(f): L[f.__name__]=f; return f
def new(n): return Land('bld_'+n)
# ============================================================ THE ALAMO
@land
def alamo():
    m=new('alamo'); S=stains(STONE,.13,.42,1,.20,0,.10); W=19.4; D=32.; zf=16.; H=7.05
    # what it all stands on
    plinth(m,rect(W+2.6,D+2.4,0,.6),-3.,.12,0xb9aa8a,'ashlar',0xcabb9c)
    # ---- the front
    hump=[(5.25,7.05),(4.92,7.22),(4.68,7.55),(4.55,7.96),(4.42,8.40),(4.12,8.88),(3.60,9.32),(2.88,9.69),(2.0,9.95),(1.02,10.11),(0,10.17)]
    P=[(-W/2,0),(W/2,0),(W/2,H)]+hump+[(-x,y) for x,y in hump[-2::-1]]+[(-W/2,H)]
    m.push((0,.12,zf)); m.surf('ashlar',S,1.35)
    holes=[dict(p=arch(0,0,2.25,3.62,.92),d=1.05,fill=None,rev=0xd2bf98,open=1),
           dict(p=arch(0,5.12,1.35,1.72,.42),d=.7,fill='glass',room=(HOME,4.),frame=0x4a3424,bars=(3,4),rev=0xc9b48c),
           *[dict(p=arch(s*3.22,1.35,.98,2.35),d=.52,fill=0x9c8a68,rev=0xb7a37c) for s in(-1,1)],
           *[dict(p=arch(s*3.22,5.30,.80,1.45),d=.42,fill=0x9c8a68,rev=0xb7a37c) for s in(-1,1)],
           *[dict(p=arch(s*7.15,4.55,1.02,1.62,.16),d=.75,fill='glass',room=(HOME,3.6),frame=0x4a3424,bars=(2,3),rev=0xc9b48c) for s in(-1,1)]]
    wall(m,P,holes,0)
    # carved bands, cornices, pedestals
    m.surf('ashlar',stains(PALE,.10,.6,2,.16)); 
    for s in(-1,1):
        m.slab(min(s*1.95,s*4.52),max(s*1.95,s*4.52),0,1.02,0,.62,.04); m.slab(min(s*1.9,s*4.57),max(s*1.9,s*4.57),1.02,1.14,0,.68,.02)
        m.slab(min(s*2.0,s*4.47),max(s*2.0,s*4.47),4.72,5.02,0,.52,.03)
        for q in(2.32,4.12): m.slab(s*q-.28,s*q+.28,4.24,4.74,0,.62,.03)
    def band_(y,h,o,x0=-W/2-.02,x1=W/2+.02): m.slab(x0,x1,y,y+h*.55,-.02,o*.7,.02); m.slab(x0-.04,x1+.04,y+h*.55,y+h,-.02,o,.02)
    band_(4.42,.32,.72,-4.62,4.62); band_(0,.30,.20)
    for s in(-1,1): m.slab(min(s*5.0,s*(W/2+.10)),max(s*5.0,s*(W/2+.10)),6.86,7.02,-.9,.20,.02); m.slab(min(s*5.0,s*(W/2+.20)),max(s*5.0,s*(W/2+.20)),7.02,7.20,-1.,.32,.02)
    for y0,h,o in((7.02,.13,.24),): m.slab(-5.0,5.0,y0,y0+h,-.02,o,.02)
    # the edge of the hump, moulded
    path=[(x,y) for x,y in hump]+[(-x,y) for x,y in hump[-2::-1]]
    if not LITE[0]: m.sweep([(-.10,-.16),(.12,-.16),(.12,.02),(.22,.06),(.22,.16),(-.42,.16),(-.42,-.10),(-.10,-.10)],[(x,y,0) for x,y in path[::-1]],up=(0,0,1),caps=True,angle=30) if False else None
    m.surf('ashlar',stains(PALE,.12,.5,3,0))
    for i in range(len(path)-1):
        a,b=path[i],path[i+1]; n=np.array((b[1]-a[1],-(b[0]-a[0]))); n=n/np.hypot(*n); n=-n if n[1]<-.2 and False else n
        n=n if (n[0]*a[0]+n[1]*(a[1]-6)>0) else -n; o=.17; A=(a[0]+n[0]*o,a[1]+n[1]*o); B=(b[0]+n[0]*o,b[1]+n[1]*o)
        for z0,z1 in((.26,-1.0),): m.quad((B[0],B[1],z0),(A[0],A[1],z0),(A[0],A[1],z1),(B[0],B[1],z1),uv=((0,0),(.4,0),(.4,.5),(0,.5))); m.quad((a[0]-n[0]*.10,a[1]-n[1]*.10,z0),(A[0],A[1],z0),(B[0],B[1],z0),(b[0]-n[0]*.10,b[1]-n[1]*.10,z0)); m.quad((b[0]-n[0]*.10,b[1]-n[1]*.10,z0),(b[0]-n[0]*.10,b[1]-n[1]*.10,0),(a[0]-n[0]*.10,a[1]-n[1]*.10,0),(a[0]-n[0]*.10,a[1]-n[1]*.10,z0))
        m.quad((A[0],A[1],-1.),(a[0],a[1]-.8,-1.),(b[0],b[1]-.8,-1.),(B[0],B[1],-1.)) if not LITE[0] else None
    # twisted columns in pairs, above them the plain small ones that were never finished
    m.col(stains(PALE,.14,.9,4,.1))
    for s in(-1,1):
        for q in(2.32,4.12): column(m,s*q,.36,1.14,3.12,.225,'solomonic'); column(m,s*q,.24,5.02,1.75,.17,'corinth')
    # the carved arch: a broad band with blossoms in it, and the shell heads of the niches
    m.surf('ashlar',stains(0xe2cfa8,.10,.8,5,.1)); a0=arch(0,0,2.25,3.62,.92); trim(m,a0,.62,.10,0,True); trim(m,a0,.16,.20,0,True); 
    if not LITE[0]:
        m.col(0xcdb78c); 
        for k in range(17):
            t=math.pi*k/16; x=math.cos(t)*1.46; y=2.70+math.sin(t)*(.92+.34); m.ball(.115,(x,y,.12),7,4,(1,1,.55))
        for s in(-1,1):
            for j in range(9): m.ball(.105,(s*1.45,.42+j*.27,.12),7,4,(1,1,.55))
        for s in(-1,1):
            for y0,r in((3.70-.49,.47),(6.75-.40,.38)):
                for k in range(9): t=math.pi*k/8; m.tube([(s*3.22,y0,-.32),(s*3.22+math.cos(t)*r*.6,y0+math.sin(t)*r*.6,-.42),(s*3.22+math.cos(t)*r*.97,y0+math.sin(t)*r*.97,-.02)],.05,5)
    m.surf('ashlar',stains(PALE,.1,.8,6,.0))
    for s in(-1,1): trim(m,arch(s*3.22,1.35,.98,2.35),.13,.12); trim(m,arch(s*3.22,5.30,.80,1.45),.10,.09); trim(m,arch(s*7.15,4.55,1.02,1.62,.16),.17,.08); m.slab(s*3.22-.66,s*3.22+.66,1.16,1.34,0,.36,.03); m.slab(s*3.22-.5,s*3.22+.5,5.16,5.30,0,.26,.02)
    trim(m,arch(0,5.12,1.35,1.72,.42),.24,.14); m.slab(-1.05,1.05,4.98,5.12,0,.30,.02); m.slab(-.42,.42,3.80,4.40,.0,.30,.05)
    if not LITE[0]: m.ball(.24,(0,4.10,.26),9,6,(1,1.25,.6)); [m.ball(.13,(s*.62,7.35,.10),8,5) for s in(-1,1)]; m.lathe([(.3,0),(.3,.10),(.16,.2),(.22,.34),(.02,.5)],10,(0,7.16,.12))
    # doors stand open inward
    m.col(WOOD)
    for s in(-1,1): m.push((s*1.08,0,-1.05),(0,s*1.45,0)); plank_door(m,-1.08 if s>0 else 0,0 if s>0 else 1.08,0,2.95,0,0x5c3a22,None,1); m.pop()
    door_at(m,0,-1.,2.25,3.4,0,'open')
    # flagstones worn before the door
    m.surf('ashlar',0xc4b490); m.slab(-1.9,1.9,-.14,.02,.2,1.7,.03) 
    # the back of the front
    m.surf('ashlar',S,1.35); m.push((0,0,-1.),(0,math.pi,0)); wall(m,[(-W/2,4.6),(W/2,4.6),(W/2,H)]+[(x,y-.0) for x,y in hump]+[(-x,y) for x,y in hump[-2::-1]]+[(-W/2,H)],[],0); m.pop()
    m.pop()
    # ---- the sides: nave, transepts, apse; buttresses; an old vault of concrete behind the hump
    m.push((0,.12,0)); hw=5.0; tw=9.7; hn=6.7; zt0,zt1=-9.5,-1.5; zb=-15.4
    out=[(-W/2,zf),(-W/2,zf-7.6),(-hw,zf-7.6),(-hw,zt1),(-tw,zt1),(-tw,zt0),(-hw,zt0),(-hw,zb),(hw,zb),(hw,zt0),(tw,zt0),(tw,zt1),(hw,zt1),(hw,zf-7.6),(W/2,zf-7.6),(W/2,zf)]
    Q=ccw(out); n=len(Q)
    for i in range(n):
        a,b=Q[i],Q[(i+1)%n]
        if abs(a[1]-zf)<.01 and abs(b[1]-zf)<.01: continue
        Ln=edge(m,Q,i); m.surf('limestone' if Q[i][1]<8 or Q[(i+1)%n][1]<8 else 'ashlar',S,1.35); hs=[]; hh=hn if Ln<30 else hn
        if 6<Ln<9.5: hs=[dict(p=arch(0,3.6,.95,1.7),d=.9,fill='glass',room=(HOME,2.6),frame=0x4a3424,bars=(2,4),rev=0xc9b48c)]
        if Ln>9.6: hs=[dict(p=arch(0,3.9,1.1,1.7),d=.9,fill='glass',room=(HOME,2.6),frame=0x4a3424,bars=(2,4),rev=0xc9b48c)]
        wall(m,[(-Ln/2,0),(Ln/2,0),(Ln/2,hh),(-Ln/2,hh)],hs); m.pop()
    m.surf('ashlar',stains(PALE,.12,.5,7,0)); molding(m,Q,hn,[(0,-.12),(.12,-.10),(.16,.12),(.16,.24),(-.7,.24),(-.7,0)]); m.surf('flatroof',0xb8ac94); lid(m,Q,hn+.02)
    m.surf('concrete',0xc9bda2)      # barrel vaults
    def vault(w,z0,z1,x0=0,turn=0):
        m.push((x0,hn-.1,0),(0,turn,0)); k=5 if LITE[0] else 12; r=w/2; pts=[(-r*math.cos(math.pi*j/k),1.75*math.sin(math.pi*j/k)) for j in range(k+1)]; 
        for j in range(k): a,b=pts[j],pts[j+1]; m.quad((a[0],a[1],z1),(b[0],b[1],z1),(b[0],b[1],z0),(a[0],a[1],z0),uv=((z1/3,j*.3),(z1/3,j*.3+.3),(z0/3,j*.3+.3),(z0/3,j*.3)))
        flat(m,[(x,y) for x,y in pts],z1); m.push((0,0,z0),(0,math.pi,0)); flat(m,[(-x,y) for x,y in pts][::-1],0); m.pop(); m.pop()
    vault(7.6,zb+.9,zf-1.1); vault(6.2,-8.6,8.6,turn=math.pi/2) if False else None
    m.push((0,0,(zt0+zt1)/2)); vault(6.0,-9.0,9.0,turn=math.pi/2); m.pop()
    m.surf('limestone',S)
    for s in(-1,1):
        for z in(4.6,1.2): m.mesh([(s*hw,0,z-.55),(s*(hw+1.5),0,z-.55),(s*hw,5.4,z-.55),(s*hw,0,z+.55),(s*(hw+1.5),0,z+.55),(s*hw,5.4,z+.55)],[(0,1,2),(3,5,4),(1,4,5,2),(0,3,4,1)])
    # what stands in the way
    for s in(-1,1):
        sol(m,min(s*1.12,s*W/2),max(s*1.12,s*W/2),zf-1.05,zf,0,7); sol(m,min(s*(W/2-1.1),s*W/2),max(s*(W/2-1.1),s*W/2),zf-7.6,zf,0,7); sol(m,min(s*3.8,s*W/2),max(s*3.8,s*W/2),zf-8.7,zf-7.6,0,7); sol(m,min(s*3.8,s*5),max(s*3.8,s*5),zt1,zf-7.6,0,7); sol(m,min(s*8.6,s*tw),max(s*8.6,s*tw),zt0,zt1,0,7); sol(m,min(s*5,s*tw),max(s*5,s*tw),zt1-1.1,zt1,0,7); sol(m,min(s*5,s*tw),max(s*5,s*tw),zt0,zt0+1.1,0,7); sol(m,min(s*3.8,s*5),max(s*3.8,s*5),zb,zt0,0,7)
    sol(m,-5,5,zb,zb+1.1,0,7)
    inner_alamo(m,zf-1.05,zt0,zt1,zb) if not LITE[0] else None
    m.pop()
    barrack(m,S); cenotaph(m); grounds(m,S)
    finish(m,reach=2.6)
def inner_alamo(m,z1,zt0,zt1,zb):      # a high bare hall: stone floor, flags, bronze names on tables, candles
    S=stains(0xd8c8a6,.08,.5,11,.10); hi=6.4; w=3.85; m.ins=1
    m.surf('ashlar',0xb9a582); m.quad((-w,.02,zb+1.1),(-w,.02,z1),(w,.02,z1),(w,.02,zb+1.1),uv=((-w/2.4,0),(-w/2.4,12),(w/2.4,12),(w/2.4,0)))
    for s in(-1,1): m.quad((s*w,.02,zt0+1.1),(s*w,.02,zt1-1.1),(s*8.6,.02,zt1-1.1),(s*8.6,.02,zt0+1.1),uv=((0,0),(0,2.5),(2,2.5),(2,0))[::1]) if s>0 else m.quad((-8.6,.02,zt0+1.1),(-8.6,.02,zt1-1.1),(-w,.02,zt1-1.1),(-w,.02,zt0+1.1),uv=((0,0),(0,2.5),(2,2.5),(2,0)))
    m.surf('limestone',S)
    for s in(-1,1):
        for a,b in((zt1-1.1,z1),(zb+1.1,zt0+1.1)): Q=[(s*w,0,b),(s*w,0,a),(s*w,hi,a),(s*w,hi,b)]; m.quad(*(Q if s<0 else Q[::-1]),uv=((b/2.4,0),(a/2.4,0),(a/2.4,hi/2.4),(b/2.4,hi/2.4)) if s<0 else ((b/2.4,hi/2.4),(a/2.4,hi/2.4),(a/2.4,0),(b/2.4,0)))
        for z,f in((zt1-1.1,-1),(zt0+1.1,1)): Q=[(s*w,0,z),(s*8.6,0,z),(s*8.6,hi,z),(s*w,hi,z)]; m.quad(*(Q if s*f>0 else Q[::-1]),uv=((0,0),(2,0),(2,2.6),(0,2.6)) if s*f>0 else ((0,2.6),(2,2.6),(2,0),(0,0)))
        Q=[(s*8.6,0,zt1-1.1),(s*8.6,0,zt0+1.1),(s*8.6,hi,zt0+1.1),(s*8.6,hi,zt1-1.1)]; m.quad(*(Q if s<0 else Q[::-1]),uv=((0,0),(2.4,0),(2.4,2.6),(0,2.6)) if s<0 else ((0,2.6),(2.4,2.6),(2.4,0),(0,0)))
    m.quad((-w,0,zb+1.1),(w,0,zb+1.1),(w,hi,zb+1.1),(-w,hi,zb+1.1),uv=((0,0),(3.2,0),(3.2,2.6),(0,2.6)))
    k=8
    for a,b,q0,q1 in((-w,w,zb+1.1,z1),):
        P=[(-w*math.cos(math.pi*j/k),hi+1.55*math.sin(math.pi*j/k)) for j in range(k+1)]; m.surf('stucco',0xd9cbb0)
        for j in range(k): c,d=P[j],P[j+1]; m.quad((c[0],c[1],q0),(d[0],d[1],q0),(d[0],d[1],q1),(c[0],c[1],q1),uv=((0,j*.5),(0,j*.5+.5),(8,j*.5+.5),(8,j*.5)))
        for z,r in((q0+.01,0),(q1,math.pi)): m.push((0,0,z),(0,r,0)); flat(m,[(x,y) for x,y in P[::-1]]); m.pop()      # the two ends under the vault
        m.surf('limestone',S); m.push((0,0,z1),(0,math.pi,0)); wall(m,[(-w,0),(w,0),(w,hi),(-w,hi)],[dict(p=arch(0,0,2.25,3.62,.92),d=0,fill=None)]); m.pop()
    m.surf('stucco',0xcfc0a4)
    for s in(-1,1): m.quad(*[(min(s*w,s*8.6),hi,zt0+1.1),(max(s*w,s*8.6),hi,zt0+1.1),(max(s*w,s*8.6),hi,zt1-1.1),(min(s*w,s*8.6),hi,zt1-1.1)],uv=((0,0),(2,0),(2,3),(0,3)))
    FL=((0x2a4a8a,0xf0ece0,0xb23a30),(0xb23a30,0xf0ece0,0x2f7a4a),(0x2f6cb0,0xf0ece0,0xe0b040),(0x20305a,0xc23a34,0xf0ece0),(0x2f7a4a,0xf0ece0,0xc23a34),(0xe0b040,0xc23a34,0x20305a))
    for s in(-1,1):
        for i in range(6):
            z=z1-1.6-i*1.55; m.col(0x8a6a3a); m.tube([(s*(w-.1),3.2,z),(s*(w-1.0),4.1,z)],.025,5); c=FL[(i*2+(s>0))%6]
            for j in range(3): m.col(c[j]); y1=3.95-.42*j; Q=[(s*(w-.95),y1-.42,z),(s*(w-.22),y1-.42-.55,z),(s*(w-.22),y1-.55,z),(s*(w-.95),y1,z)]; m.quad(*Q); m.quad(*Q[::-1])
    for s in(-1,1):
        for z in(zt1-3.2,zt1+4.4): m.col(0x6a4a2c); m.box((.9,.12,2.0),(s*(w-.75),.98,z),.03); m.box((.7,.92,1.7),(s*(w-.75),.46,z),.03); m.col(0x9a7a42); m.box((.72,.05,1.7),(s*(w-.75),1.065,z),.01,r=(0,0,s*.10)); sol(m,s*(w-.75)-.45,s*(w-.75)+.45,z-1,z+1,0,1.05)
    m.surf('ashlar',0xcdbb96); m.box((2.6,.95,1.0),(0,.475,zb+2.6),.05); m.box((2.9,.12,1.25),(0,1.0,zb+2.6),.03); sol(m,-1.45,1.45,zb+2,zb+3.2,0,1.05); m.col(0x9a7a42); m.box((1.9,1.2,.08),(0,2.4,zb+1.16),.02); m.col(0x2f2a22); [m.box((1.6,.03,.02),(0,1.98+j*.11,zb+1.21)) for j in range(9)]
    for s in(-1,1): m.col(0x9a7a42); m.lathe([(.16,0),(.05,.08),(.035,.5),(.05,.95),(.09,1.0)],8,(s*1.0,1.06,zb+2.6)); m.col(0xfff0c8,SHINE); m.lathe([(.03,0),(.05,.06),(.004,.18)],6,(s*1.0,2.06,zb+2.6)); lamp(m,s*1.0,2.2,zb+2.7,0xffc070,7)
    for z in(zt1+6.5,zt1+1.0,(zt0+zt1)/2): m.col(IRON); m.tube([(0,hi+1.5,z),(0,4.3,z)],.02,4); m.lathe([(.62,0),(.66,.04),(.62,.08)],14,(0,4.2,z),caps=False); [(m.col(0xffe2a8,NIGHT),m.ball(.075,(math.sin(TAU*j/8)*.64,4.36,z+math.cos(TAU*j/8)*.64),6,4)) for j in range(8)]; lamp(m,0,4.2,z,0xffcf8a,10)
    m.ins=0
def barrack(m,S):      # the long barrack, north of the church: a low wall of old stone with doors, an arcade on the court behind
    x0,x1=-47.,-12.5; z0,z1=11.5,18.6; h=5.1; n=len(range(8)); c=(x0+x1)/2; w=x1-x0; m.push((c,.0,(z0+z1)/2)); d=z1-z0
    plinth(m,rect(w+1.2,d+4.4,0,-1.6),-3.,.12,0xb9aa8a,'ashlar',0xc2b08c); m.push((0,.12,0)); S=stains(0xd6c096,.17,.5,21,.22,0,.12)
    hs=[]
    for i in range(9):
        x=-w/2+3.2+i*(w-6.4)/8
        if i%2==0: hs.append(dict(p=arch(x,0,1.35,2.75,.22),d=.75,fill='door',leaf=2,col=0x6a4528,rev=0xc9b48c)); door_at(m,x,d/2,1.35,2.6,0,'shut')
        else: hs.append(dict(p=arch(x,1.25,1.1,1.5,.18),d=.7,fill='glass',room=(HOME,0),frame=0x5a3a22,bars=(2,3),rev=0xc9b48c))
    m.push((0,0,d/2)); m.surf('rubble',S); top=[(w/2,h)]+[(w/2-(i+1)*w/14,h+(.10 if i%3 else -.06)) for i in range(13)]+[(-w/2,h)]; wall(m,[(-w/2,0),(w/2,0)]+top,hs); m.surf('ashlar',stains(PALE,.12,.6,22)); [trim(m,q['p'],.18,.05,0,q['fill']=='door') for q in hs]; m.pop()
    for i,(a,b) in enumerate(((w/2,d),(-w/2,d))): m.push((a,0,0),(0,math.pi/2 if a>0 else -math.pi/2,0)); m.surf('rubble',S); wall(m,[(-d/2,0),(d/2,0),(d/2,h),(-d/2,h)],[dict(p=arch(0,1.4,.9,1.4,.2),d=.7,fill='glass',room=(HOME,0),frame=0x5a3a22,bars=(2,3),rev=0xc9b48c)] if a<0 else []); m.pop()
    m.push((0,0,-d/2),(0,math.pi,0)); m.surf('rubble',S); wall(m,[(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)],[dict(p=arch(-w/2+4+i*(w-8)/6,0,1.3,2.6,.2),d=.7,fill='door',col=0x6a4528,rev=0xc9b48c) for i in range(7)]); m.pop()
    m.surf('flatroof',0xb7a98c); lid(m,rect(w,d),h-.45); m.surf('ashlar',stains(PALE,.14,.5,23)); molding(m,rect(w,d),h,[(0,-.02),(.08,0),(.08,.14),(-.72,.14),(-.72,-.5)])
    # arcade on the court
    aw=w; bay=aw/9; m.push((0,0,-d/2-3.1)); m.surf('limestone',stains(0xdcc8a0,.14,.5,24,.2)); hol=[arch(-aw/2+bay*(i+.5),0,bay-.95,3.05) for i in range(9)]
    for z,r in((-.30,math.pi),(.30,0)): m.push((0,0,z),(0,r,0)); wall(m,[(-aw/2,0),(aw/2,0),(aw/2,3.9),(-aw/2,3.9)],[dict(p=q,d=.60 if r else 0.001,fill=None,open=1,rev=0xcab58e) for q in hol]); m.pop()
    m.surf('ashlar',PALE); m.slab(-aw/2-.1,aw/2+.1,3.9,4.06,-.42,.42,.02); m.surf('tileroof',TILE); m.quad((-aw/2-.2,4.02,-.6),(aw/2+.2,4.02,-.6)[::1],(aw/2+.2,4.75,3.05),(-aw/2-.2,4.75,3.05),uv=((0,0),(aw/1.8,0),(aw/1.8,2.1),(0,2.1))) if False else m.quad((aw/2+.2,4.02,-.6),(-aw/2-.2,4.02,-.6),(-aw/2-.2,4.75,3.05),(aw/2+.2,4.75,3.05),uv=((0,0),(aw/1.8,0),(aw/1.8,2.1),(0,2.1)))
    [sol(m,-aw/2+bay*i-.48,-aw/2+bay*i+.48,-.3,.3,0,3.9) for i in range(10)]; m.pop()
    sol(m,-w/2,w/2,-d/2,d/2,0,h); m.pop(); m.pop()
def cenotaph(m):      # the Spirit of Sacrifice: a tall slab of pale marble on a stepped base, figures round its foot (no faces: they are nobody in particular)
    m.push((-6.9,.05,51.4),(0,0,0)); M=0xe6e2da; plinth(m,rect(13.4,5.6),-3.,.14,0xa89a92,'polished',0xb8a8a0)
    m.col(0xb89c90,layer='polished'); m.slab(-6.1,6.1,.14,.62,-2.2,2.2,.04); m.col(M,layer='polished'); m.slab(-5.4,5.4,.62,1.25,-1.75,1.75,.05); m.slab(-4.6,4.6,1.25,1.5,-1.35,1.35,.04)
    m.slab(-2.4,2.4,1.5,17.2,-.78,.78,.10); m.slab(-1.75,1.75,17.2,17.9,-.6,.6,.08); m.slab(-1.2,1.2,17.9,18.3,-.45,.45,.05); m.slab(-3.7,3.7,1.5,4.9,-.95,.95,.06)
    if not LITE[0]:
        m.col(0xdcd6ca)
        for zz,r in((.95,0),(-.95,math.pi)):
            m.push((0,0,0),(0,r,0)); 
            for i in range(9):
                x=-3.25+i*.81; h=1.72+.10*((i*5)%3); m.lathe([(.27,0),(.22,.35*h),(.17,.55*h),(.25,.74*h),(.26,.80*h),(.09,.85*h)],8,(x,1.52,1.10)); m.ball(.125,(x,1.52+.92*h,1.10),8,6,(1,1.2,1)); m.tube([(x-.24,1.52+.78*h,1.10),(x-.30,1.52+.6*h,1.24),(x-.05,1.52+.60*h,1.36)],.055,5)
            m.lathe([(.46,0),(.34,2.2),(.24,3.4),(.40,4.6),(.44,5.0),(.14,5.35)],10,(0,5.0,.72)); m.ball(.24,(0,10.75,.76),9,7,(1,1.2,1)); [m.tube([(s*.40,9.9,.72),(s*.78,10.8,.80),(s*.42,12.2,.86)],.12,6) for s in(-1,1)]; m.pop()
    sol(m,-5.4,5.4,-1.75,1.75,0,17); m.pop()
def grounds(m,S):      # walls of the court, the gate beside the church, cannons, flags, oaks
    G=stains(0xcfba92,.16,.5,31,.2)
    def low(x0,z0,x1,z1,h=2.6,t=.6,gate=()):
        L_=math.hypot(x1-x0,z1-z0)+t*.98; m.push(((x0+x1)/2,0,(z0+z1)/2),(0,math.atan2(-(z1-z0),x1-x0),0)); m.surf('rubble',G)
        for r in(0,math.pi):
            m.push((0,0,0),(0,r,0)); s=1 if r==0 else -1; wall(m,[(-L_/2,-2.5),(L_/2,-2.5),(L_/2,h),(-L_/2,h)],[dict(p=arch(s*g,0,2.4,min(h-.35,3.0),.9),d=t,fill=None,open=1,rev=0xcab58e) for g in gate],t/2); m.pop()
        m.surf('ashlar',PALE); m.slab(-L_/2,L_/2,h,h+.16,-t/2-.08,t/2+.08,.02); a=-L_/2
        for g in sorted(gate): sol(m,a,g-1.2,-t/2,t/2,0,h); a=g+1.2
        sol(m,a,L_/2,-t/2,t/2,0,h); m.pop()
    low(-12.5,15.4,-9.7,15.4,4.0); low(-47,8.4,-47,-26,2.7); low(-47,-26,-9,-26,2.7,gate=(0,)); low(-9,-26,-4.9,-15.4,2.7); low(9.7,14,25,14,2.4,gate=(0,)); low(25,14,25,-22,2.2); low(25,-22,4.9,-15.4,2.4)
    for x,z,a in((-7.4,20.4,.5),(7.6,20.4,-.5),(-30,24,.2),(-42,24,-.2),(15.5,2,2.2)): cannon(m,x,z,a)
    for x,k in((-13.0,0),(-10.6,1)): m.col(0xd8d8d4); m.cyl(.07,12.,(x,0,24.2),.04,8); m.ball(.12,(x,12.1,24.2),8,6); flagcloth(m,x,11.7,24.2,k)
    for x,z,k in((-20,-8,1.25),(-36,-12,1.4),(-44,-4,1.1),(-28,-20,1.1),(16,-6,1.35),(17,8,1.0),(-46,2,1.0)): prop(m,'tree_liveoak%d'%(1+int(abs(x))%3),x,z,x*.7,k)
    for x,z in((-24,-3),(-41,-2),(-33,-22),(-43,-20),(20,-14)): prop(m,'prop_bench',x,z,x*.3)
    for x,z in((-12.4,26),(5,27),(-26,26.5),(-40,26.5),(18,26)): prop(m,'prop_lamp',x,z)
    if not LITE[0]:
        m.surf('ashlar',0xcdbf9e)
        for a in((-58.5,-24.5,-13.5,5.2),): m.quad((-27,.06,-25.6),(-29,.06,-25.6),(-29,.06,8.6),(-27,.06,8.6),uv=((0,0),(.8,0),(.8,14),(0,14))[::1]); m.quad((-46.5,.05,-9.5),(-46.5,.05,-7.5),(-11,.05,-7.5),(-11,.05,-9.5),uv=((0,0),(0,.8),(19,.8),(19,0)))
def cannon(m,x,z,a):
    if LITE[0]: return
    m.push((x,0,z),(0,a,0)); m.col(0x33413a); m.push((0,.86,0),(-.07,0,0)); m.lathe([(.0,-.86),(.09,-.84),(.05,-.76),(.17,-.70),(.185,-.60),(.165,-.55),(.15,.35),(.13,.95),(.165,1.02),(.165,1.10),(.07,1.105),(.065,.9)],12,(0,0,0),(math.pi/2,0,0),caps=False); m.pop(); m.col(0x7a5030)
    for s in(-1,1): m.mesh([(s*.20,.55,.42),(s*.20,.95,.30),(s*.20,.80,-.4),(s*.16,.10,-1.6),(s*.16,.0,-1.5),(s*.28,.55,.42),(s*.28,.95,.30),(s*.28,.80,-.4),(s*.22,.10,-1.6),(s*.22,.0,-1.5)],[(0,1,2,3,4),(9,8,7,6,5),(0,5,6,1),(1,6,7,2),(2,7,8,3),(3,8,9,4),(4,9,5,0)])
    for s in(-1,1):
        m.col(0x7a5030); m.push((s*.52,.56,.1),(0,0,math.pi/2)); m.lathe([(.56,-.04),(.56,.04),(.49,.04),(.49,-.04),(.56,-.04)],16,caps=False,angle=30); m.cyl(.10,.16,(0,-.08,0),n=8)
        for i in range(8): m.box((.045,.05,.44),(math.sin(TAU*i/8)*.29,0,math.cos(TAU*i/8)*.29),r=(0,TAU*i/8,0))
        m.pop()
    m.col(0x3a3a38); m.cyl(.045,1.2,(-.6,.56,.1),n=6,r=(0,0,-math.pi/2)); m.pop(); m.push((x,0,z),(0,a,0)); sol(m,-.6,.6,-1.4,1.1,0,1.0); m.pop()
def flagcloth(m,x,y,z,k,w=2.7,h=1.7):      # 0 Texas, 1 the United States (plain: canton and stripes); it hangs out to +x and stirs
    n=2 if LITE[0] else 9; f=lambda u:(x+.08+u*w,0,z+.16*math.sin(u*5.4)*u)
    def strip(u0,u1,v0,v1,c):
        m.col(c,WIND)
        for i in range(n):
            a=u0+(u1-u0)*i/n; b=u0+(u1-u0)*(i+1)/n; A,B=f(a),f(b); dy=lambda u:-.12*u*u; Q=[(A[0],y-v1*h+dy(a),A[2]),(B[0],y-v1*h+dy(b),B[2]),(B[0],y-v0*h+dy(b),B[2]),(A[0],y-v0*h+dy(a),A[2])]; m.quad(*Q); m.quad(*Q[::-1])
    if k==0:
        strip(0,.333,0,1,0x23407e); strip(.333,1,0,.5,0xf0ece4); strip(.333,1,.5,1,0xb8323a)
        if not LITE[0]:
            m.col(0xf0ece4,WIND); c=(x+.08+.166*w,y-.5*h)
            for s in(1,-1):
                P=[(c[0]+(.36 if j%2==0 else .145)*math.sin(TAU*j/10),c[1]+(.36 if j%2==0 else .145)*math.cos(TAU*j/10)) for j in range(10)]
                for j in range(10): a,b=P[j],P[(j+1)%10]; zz=z+.03*0+s*.035+.05; m.mesh([(c[0],c[1],zz),(b[0],b[1],zz),(a[0],a[1],zz)] if s>0 else [(c[0],c[1],zz-.06),(a[0],a[1],zz-.06),(b[0],b[1],zz-.06)],[(0,1,2)],uv=[[(0,0)]*3])
    else:
        for j in range(13): strip(.4 if j<7 else 0,1,j/13,(j+1)/13,0xb8323a if j%2==0 else 0xf0ece4) if not LITE[0] or j%3==0 else None
        strip(0,.4,0,7/13,0x2a3f78)
        if not LITE[0]:
            m.col(0xf0ece4,WIND)
            for r in range(5):
                for q in range(6-r%2):
                    u=(.034+.066*q+(.033 if r%2 else 0)); A=f(u); yy=y-(.055+.108*r)*h
                    for s in(1,-1): Q=[(A[0]-.03,yy,A[2]+s*.02),(A[0],yy-.03,A[2]+s*.02),(A[0]+.03,yy,A[2]+s*.02),(A[0],yy+.03,A[2]+s*.02)]; m.quad(*(Q if s>0 else Q[::-1]))
# ============================================================ TOWER OF THE AMERICAS (229 m)
@land
def tower_americas():
    m=new('tower_americas'); C=stains(0xd9d0bd,.07,.08,41,.05,0,.10); C2=stains(0xe6dfd0,.05,.2,42,0); lt=LITE[0]
    # the round house at its foot: glass to the garden, a terrace on top, water round it
    plinth(m,ngon(28 if not lt else 12,22.6),-4.,.12,0xb5ab98,'concrete',0xc8bda6,'ashlar')
    N=24 if not lt else 12; R=17.4; P=ngon(N,R,math.pi/N)
    for i in range(N):
        L_=edge(m,P,i); a=(i+.5)*TAU/N; m.push((0,.12,0)); door=i in(0,1) if False else False
        if not lt: glassface(m,(-L_/2,0,0),(L_/2,0,0),(L_/2,3.9,0),(-L_/2,3.9,0),3,1,SHOP,0x8a9094,.08,0x9a917e,.12)
        else: m.col(0x4a6270); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,3.9,0),(-L_/2,3.9,0))
        m.pop(); m.pop()
    m.surf('concrete',C2); molding(m,P,4.02,[(.0,-.02),(1.6,.06),(1.75,.10),(1.75,.80),(1.5,.86),(-.3,.86),(-.3,.06)]); m.surf('concrete',0xbfb59f); lid(m,ngon(N,R-.25,math.pi/N),4.14)
    for i in range(N): a=(i)*TAU/N+math.pi/N*0; m.surf('concrete',C2); m.push((0,0,0),(0,a,0)); m.slab(-.32,.32,.1,4.1,R-.2,R+1.25); m.pop()
    if not lt:      # a rail of thin bars round the terrace
        m.col(0x6d7276)
        for y in(4.98+.45,4.98+.95): m.tube([(math.sin(TAU*k/48)*(R+1.4),y,math.cos(TAU*k/48)*(R+1.4)) for k in range(49)],.03,4,caps=False)
        for k in range(48): m.box((.04,.95,.04),(math.sin(TAU*k/48)*(R+1.4),5.4,math.cos(TAU*k/48)*(R+1.4)))
        m.col(0x5fa3b4); 
        for k in range(20): a0,a1=TAU*(k+2.5)/25-.6,TAU*(k+3.5)/25-.6; f=lambda a,r:(math.sin(a)*r,.17,math.cos(a)*r); m.quad(f(a0,19.4),f(a1,19.4),f(a1,22.0),f(a0,22.0))
    # twelve pylons round a round core, spread at the foot
    core=[(7.6,0),(6.2,9),(5.4,22),(5.2,60),(5.1,165)]; m.surf('concrete',C); m.lathe(core,24 if not lt else 10,caps=False)
    prof=[(0,12.6,2.6),(4.9,10.4,2.4),(12,8.8,2.1),(24,7.7,1.8),(48,7.25,1.65),(100,7.05,1.6),(164.5,6.95,1.55)]
    for i in range(12):
        m.push((0,0,0),(0,TAU*(i+.5)/12,0)); m.surf('concrete',C)
        for q in range(len(prof)-1):
            y0,r0,w0=prof[q]; y1,r1,w1=prof[q+1]; rr=4.9; S_=3.
            if lt and q in(1,3): pass
            m.quad((-w0/2,y0,r0),(w0/2,y0,r0),(w1/2,y1,r1),(-w1/2,y1,r1),uv=((-w0/6,y0/S_),(w0/6,y0/S_),(w1/6,y1/S_),(-w1/6,y1/S_)))
            for s in(-1,1): Q=[(s*w0/2,y0,r0),(s*w0/2,y0,rr),(s*w1/2,y1,rr),(s*w1/2,y1,r1)]; U=[(r0/S_,y0/S_),(rr/S_,y0/S_),(rr/S_,y1/S_),(r1/S_,y1/S_)]; m.quad(*(Q if s>0 else Q[::-1]),uv=U if s>0 else U[::-1])
        m.pop()
    for i,yy in((0,62.),(4,118.),(8,20.)):      # three lifts of glass between the pylons
        a=TAU*i/12; m.push((0,0,0),(0,a,0)); m.col(0x5c6266); [m.slab(s*.85-.05,s*.85+.05,4.9,164,5.5,5.62) for s in(-1,1)] if not lt else None; m.col(0xd8d4c8); m.slab(-.95,.95,yy,yy+.25,5.6,7.3); m.slab(-.95,.95,yy+2.9,yy+3.2,5.6,7.3)
        if not lt: pane(m,-.9,.9,yy+.25,yy+2.9,7.25,HOME,yy); [within(m,(s*.92,0,6.45),(0,s*math.pi/2,0),lambda: pane(m,-.8,.8,yy+.25,yy+2.9,0,HOME,yy)) for s in(-1,1)]
        m.pop()
    # ---- the house on top
    n=48 if not lt else 16; Y=163.2
    m.surf('stucco',stains(0xd6cdb9,.06,.3,43,0)); m.lathe([(7.0,Y),(8.2,Y+.8),(12.8,Y+3.0),(17.0,Y+5.4)],n,caps=False,angle=50)
    for i in range(24 if not lt else 0): m.push((0,0,0),(0,TAU*i/24,0)); m.surf('concrete',C2); m.mesh([(-.22,Y-.6,7.0),(-.16,Y+4.7,17.4),(-.16,Y+5.6,17.4),(-.22,Y+.6,7.0),(.22,Y-.6,7.0),(.16,Y+4.7,17.4),(.16,Y+5.6,17.4),(.22,Y+.6,7.0)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2)]); m.pop()
    def belt(r,y0,y1,c=C2,o=.0): m.surf('concrete',c); m.lathe([(r-1.2,y0),(r,y0),(r+o,y1),(r-1.6,y1)],n,caps=False,angle=30)
    def glass_ring(r,y0,y1,k,kind=SHOP):
        P=ngon(k,r)
        for i in range(k):
            L_=edge(m,P,i)
            if lt: m.col(0x3f5866); m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,y1,0),(-L_/2,y1,0))
            else: pane(m,-L_/2+.05,L_/2-.05,y0,y1,0,kind,y0-.1); m.col(0x4c5458); m.quad((-L_/2-.06,y0,.03),(-L_/2+.06,y0,.03),(-L_/2+.06,y1,.03),(-L_/2-.06,y1,.03))
            m.pop()
    belt(17.6,Y+5.2,Y+6.6); glass_ring(17.0,Y+6.6,Y+9.6,n); belt(18.1,Y+9.6,Y+10.7); glass_ring(16.5,Y+10.7,Y+13.6,n); belt(17.2,Y+13.6,Y+14.6)
    dk=Y+14.62; m.surf('concrete',0xb8ae9a); m.lathe([(17.1,dk),(11.6,dk+.01)],n,caps=False); m.surf('stucco',C2); m.lathe([(11.8,dk),(11.8,dk+3.4)],n,caps=False)
    if not lt:
        m.col(0x5c6266); 
        for y in(.45,.95,1.4,2.0,2.7): m.tube([(math.sin(TAU*k/48)*16.7,dk+y,math.cos(TAU*k/48)*16.7) for k in range(49)],.028,4,caps=False)
        for k in range(48): m.box((.05,3.3,.05),(math.sin(TAU*k/48)*16.7,dk+1.65,math.cos(TAU*k/48)*16.7))
        for k in range(12): a=TAU*(k+.5)/12; m.push((0,0,0),(0,a,0)); m.col(0x5a4632); m.slab(-.5,.5,dk,dk+2.2,11.75,11.85); m.pop()
    belt(17.3,dk+3.4,dk+4.4); m.surf('flatroof',0xcfc8b8); m.lathe([(16.4,dk+4.38),(10.0,dk+4.40)],n,caps=False); m.surf('stucco',C2); m.lathe([(10.4,dk+4.3),(10.4,dk+7.2)],n,caps=False); belt(11.0,dk+7.2,dk+8.2); m.surf('flatroof',0xcfc8b8); m.lathe([(10.6,dk+8.18),(.01,dk+8.3)],n,caps=False); m.surf('concrete',C2); m.lathe([(4.6,dk+8.2),(4.6,dk+11.1),(.01,dk+11.2)],16 if not lt else 8,caps=False)
    top=189.6; 
    for i in range(9): m.col(0xc8342c if i%2==0 else 0xf0ece4); r0,r1=.95-.085*i,.95-.085*(i+1); m.lathe([(r0,top-1+i*4.45),(r1,top-1+(i+1)*4.45)],8 if not lt else 4,caps=False)
    m.col(0xff5a48,NIGHT); [m.ball(.35 if y<228 else .5,(0,y,0),6,4) for y in(228.6,)]; [m.ball(.4,(math.sin(a)*11.2,dk+8.6,math.cos(a)*11.2),6,4) for a in(0,TAU/3,2*TAU/3)]
    if not lt:
        for r,y in((10.5,dk+8.3),): 
            for k in range(6): m.col(0x9aa0a4); m.cyl(.05,3.4+k%3,(math.sin(k*1.05)*8,y,math.cos(k*1.05)*8),n=5)
    m.col(0xffe6b0,NIGHT); [m.lathe([(18.12,y),(18.16,y+.12),(18.12,y+.24)],n,caps=False) for y in(Y+10.0,)]; m.lathe([(17.22,Y+14.0),(17.26,Y+14.1),(17.22,Y+14.2)],n,caps=False)
    for k in range(8): a=TAU*k/8; sol(m,-6.6,6.6,-2.6,2.6,0,160,'',a) if k<4 else None
    for k in range(4): sol(m,-R,R,-R*.42,R*.42,0,4.9,'',TAU*k/8)
    for k in range(4): sol(m,-15.4,15.4,-7,7,dk-.8,dk,'floor',TAU*k/8)
    door_at(m,0,R,2.4,2.6,0,'lift'); lamp(m,0,3.6,R+1,0xffd8a0,14)
    for k in range(10): a=TAU*k/10+.3; prop(m,('tree_liveoak1','tree_cypress1','tree_liveoak3','tree_palm1','tree_myrtle1')[k%5],math.sin(a)*29,math.cos(a)*29,k,1.15); prop(m,'prop_lamp_park',math.sin(a+.31)*25.5,math.cos(a+.31)*25.5); prop(m,'prop_bench',math.sin(a+.15)*24.6,math.cos(a+.15)*24.6,a+.15)
    finish(m,reach=3.0)
# ============================================================ ALAMODOME (four masts, 91 m)
@land
def alamodome():
    m=new('alamodome'); lt=LITE[0]; W,D=152.,196.; c=22.; hb=9.5; H=33.; ST=stains(0xd9c39a,.08,.06,51,.05); PC=stains(0xe8e0d0,.05,.1,52,0); TEAL=0x2f7f86
    def octo(w,d,c): return [(-w/2+c,-d/2),(w/2-c,-d/2),(w/2,-d/2+c),(w/2,d/2-c),(w/2-c,d/2),(-w/2+c,d/2),(-w/2,d/2-c),(-w/2,-d/2+c)]
    P0=octo(W+26,D+22,c); P1=octo(W,D,c-4)
    plinth(m,octo(W+36,D+34,c),-5.,.10,0xb6ab98,'concrete',0xc6bba6)
    Q=ccw(P0); m.push((0,.1,0))
    for i in range(8):
        L_=edge(m,P0,i); mid=(np.array(Q[i])+np.array(Q[(i+1)%8]))/2; end=abs(mid[1])>D/2; 
        if end and L_>80:      # lobbies north and south: tall glass between stone piers
            g=46.; m.surf('ashlar',ST,1.6); hs=[dict(p=arch(s*(g/2+10+j*9.),2.2,5.4,5.0,0),d=.5,fill='glass',room=(OFFICE,0),frame=TEAL,bars=(4,2),rev=0xcdb78f) for s in(-1,1) for j in range(3) if g/2+10+j*9.+4<L_/2]
            for s in(-1,1): wall(m,[(s*g/2,0),(s*L_/2,0),(s*L_/2,hb),(s*g/2,hb)][::s],[h for h in hs if (h['p'][0][0]+h['p'][1][0])*s>0])
            glassface(m,(-g/2,0,-1.2),(g/2,0,-1.2),(g/2,hb+7,-1.2),(-g/2,hb+7,-1.2),18,4,SHOP,TEAL,.22,TEAL,.10,mz=.25)
            m.surf('concrete',PC); [m.slab(x-.8,x+.8,0,hb+8,-1.6,.8) for x in(-g/2,-g/6,g/6,g/2)]; m.slab(-g/2-2,g/2+2,hb+7,hb+9.2,-6,3.4); m.col(TEAL); m.slab(-g/2-2.1,g/2+2.1,hb+8.6,hb+9.0,3.4,3.5); m.col(0x1f5a60,SIGN); say(m,'ALAMODOME',(0,hb+7.95,3.52),1.35,'block'); m.surf('concrete',PC); m.slab(-g/2-1,g/2+1,3.9,4.3,.2,5.2); [door_at(m,x,0,2.4,2.6,0,'open') for x in(-12,-4,4,12)]
            m.col(0xffe2ac,NIGHT); [m.slab(x-.5,x+.5,3.84,3.9,2,3.2) for x in range(-20,21,8)]
        elif L_>80: bays(m,L_,0,hb,22,1,1.5,2.0,.6,ST,'ashlar',PC,'concrete',OFFICE,mull=3,frame=TEAL,seed=3)
        else: m.surf('ashlar',ST,1.6); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hb),(-L_/2,hb)],[dict(p=arch(0,0,6,4.6,0),d=.8,fill=0x5a6468)])
        m.pop()
    m.surf('concrete',PC); molding(m,P0,hb,[(0,0),(.4,.1),(.4,1.1),(-.5,1.1),(-.5,.1)]); m.surf('flatroof',0xc9c1b2); lid(m,P0,hb+.12)
    # ramps up the four corners, open between their slabs
    for sx in(-1,1):
        for sz in(-1,1):
            m.push((sx*(W/2-3),0,sz*(D/2-3)))
            for k in range(6 if not lt else 3): y=hb+(k*3.6 if not lt else k*7.2); m.surf('concrete',PC); m.lathe([(8.6,y),(9.0,y+.05),(9.0,y+1.25),(8.7,y+1.25),(8.7,y+.35),(.3,y+.35)],20 if not lt else 8,caps=False); m.col(0x3a4246); m.lathe([(7.6,y+1.2),(7.6,y+3.6)],16 if not lt else 8,caps=False)
            m.pop()
    # the hall: stone, a belt of glass, a blue green line, pale panels
    Q=ccw(P1)
    for i in range(8):
        L_=edge(m,P1,i); nb=max(2,int(L_/7.6)); m.surf('ashlar',ST,2.); wall(m,[(-L_/2,hb),(L_/2,hb),(L_/2,19),(-L_/2,19)],[])
        m.push((0,19,0)); glassface(m,(-L_/2,0,-.4),(L_/2,0,-.4),(L_/2,3.6,-.4),(-L_/2,3.6,-.4),nb*3,1,OFFICE,TEAL,.14,TEAL,.08); m.pop(); m.surf('concrete',PC); wall(m,[(-L_/2,22.6),(L_/2,22.6),(L_/2,H),(-L_/2,H)],[])
        if not lt:
            for k in range(nb+1): x=-L_/2+k*L_/nb; m.surf('concrete',PC); m.slab(x-.45,x+.45,hb,H,-.2,.55)
            for k in range(nb): x=-L_/2+(k+.5)*L_/nb; m.col(0x8d8674); [m.slab(x-2.2,x+2.2,25.2+q*1.1,25.55+q*1.1,0,.18) for q in range(4)]
        m.col(TEAL); m.slab(-L_/2,L_/2,H-1.6,H-1.0,0,.12); m.pop()
    m.surf('concrete',PC); molding(m,P1,H,[(0,-.4),(1.3,0),(1.3,1.2),(-.6,1.2)])
    # the roof: four slopes of pale metal to a long flat back, its trusses showing
    P2=octo(W-54,D-60,8); y1=H+10.5; A=ccw(P1); B=ccw(P2); m.surf('seam',0xe6e4dc)
    for i in range(8): a,b,c_,d=A[i],A[(i+1)%8],B[(i+1)%8],B[i]; L_=math.hypot(b[0]-a[0],b[1]-a[1]); R_=math.hypot((d[0]+c_[0]-a[0]-b[0])/2,(d[1]+c_[1]-a[1]-b[1])/2,y1-H); l2=math.hypot(c_[0]-d[0],c_[1]-d[1]); m.quad((a[0],H+1.1,a[1]),(b[0],H+1.1,b[1]),(c_[0],y1,c_[1]),(d[0],y1,d[1]),uv=((-L_/3.2,0),(L_/3.2,0),(l2/3.2,R_/1.6),(-l2/3.2,R_/1.6)))
    m.surf('seam',0xefeee8); lid(m,P2,y1); m.col(0xc9cdce)
    for s in(-1,1): m.slab(s*34-.9,s*34+.9,y1,y1+1.6,-D/2+34,D/2-34); m.slab(-W/2+30,W/2-30,y1,y1+1.6,s*48-.9,s*48+.9)
    if not lt: 
        m.push((0,y1+.12,0),(-math.pi/2,0,0)); m.col(0x2f7f86); say(m,'ALAMODOME',(0,0,0),11.,'block'); m.pop()
        m.col(0xb4b2a8); [m.slab(x-2.2,x+2.2,y1,y1+1.9,z-1.4,z+1.4) for x in(-18,0,18) for z in(-58,58,-26,26)]
    # masts and stays
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=sx*(W/2+1.5),sz*(D/2-17); m.surf('concrete',PC); R=[]
            for y,w,d in((0,5.4,6.6),(H+4,4.6,5.6),(74,3.5,4.3),(86,3.3,4.0)): R.append([(x+a*w/2,y,z+b*d/2) for a,b in((-.62,-1),(.62,-1),(1,-.62),(1,.62),(.62,1),(-.62,1),(-1,.62),(-1,-.62))][::-1])
            m.loft(R,caps=True); m.col(TEAL); m.loft([[(x+a*w/2,y,z+b*d/2) for a,b in((-.62,-1),(.62,-1),(1,-.62),(1,.62),(.62,1),(-.62,1),(-1,.62),(-1,-.62))][::-1] for y,w,d in((86,3.7,4.4),(90.2,2.9,3.5),(91.4,.5,.5))]); m.col(0xff5a48,NIGHT); m.ball(.45,(x,91.8,z),6,4); sol(m,x-2.7,x+2.7,z-3.3,z+3.3,0,60)
            m.col(0xd4d8d8); rr=.16 if not lt else .3; nn=5 if not lt else 3
            T=[(sx*34,sz*q) for q in(8,24,40,56,72)]+[(sx*q,sz*48) for q in(50,20)]
            for k,(a,b) in enumerate(T if not lt else T[::2]): m.tube([(x-sx*1.6,84-k*1.7*(2 if lt else 1),z),(a,y1+1.5,b)],rr,nn,caps=False)
            for k in range(3): m.tube([(x+sx*1.4,84-k*2.6,z),(sx*(W/2+15.5),hb+1.0 if k<2 else 1.5,z+(k-1)*9)],rr,nn,caps=False)
            m.surf('concrete',PC); m.slab(sx*(W/2+15.5)-1.6,sx*(W/2+15.5)+1.6,0,hb+1.8,z-12,z+12)
    sol(m,-W/2-13+c,W/2+13-c,-D/2-11,D/2+11,0,H); sol(m,-W/2-13,W/2+13,-D/2-11+c,D/2+11-c,0,H)
    for s in(-1,1): 
        for k in range(9): prop(m,'prop_lamp_twin',s*(W/2+30),-D/2+k*D/8,math.pi/2 if s<0 else -math.pi/2); prop(m,'tree_liveoak%d'%(1+k%3),s*(W/2+21.5),-D/2+(k+.5)*D/8,k,1.); prop(m,'tree_palm1',-48+k*12,s*(D/2+23),k,1.) if abs(-48+k*12)>13 else None
    m.pop(); finish(m,reach=4.)
# ============================================================ FROST TOWER (118 m)
@land
def frost():
    m=new('frost'); lt=LITE[0]; ST=stains(0xd8ccb4,.06,.2,61,.05); fh=4.45
    sec=lambda a,c:[(-a+c,-a),(a-c,-a),(a,-a+c),(a,a-c),(a-c,a),(-a+c,a),(-a,a-c),(-a,-a+c)]
    plinth(m,sec(24.5,6),-4.,.12,0xb7ae9c,'concrete',0xcfc6b2,'ashlar'); m.push((0,.12,0)); P=sec(20.6,3.6)
    # a stone foot with tall shop windows, doors in the middle of each side
    for i in range(8):
        L_=edge(m,P,i); m.surf('ashlar',ST,1.4)
        if L_>12:
            nb=6; bw=L_/nb; hs=[dict(p=arch(-L_/2+(j+.5)*bw,.0 if j in(2,3) else .7,bw-1.5,7.2 if j in(2,3) else 6.5,0),d=.7,fill='glass',room=(SHOP,0),frame=0x6d757a,bars=(3,3),rev=0xc9bda4) for j in range(nb)]; wall(m,[(-L_/2,0),(L_/2,0),(L_/2,9.0),(-L_/2,9.0)],hs); m.col(0x5f676c); m.slab(-bw-.4,bw+.4,3.5,3.8,0,2.4,.02); m.col(0xffe6b4,NIGHT); m.slab(-bw,bw,3.46,3.5,.4,2.1); door_at(m,0,0,3.0,2.8,0,'open')
        else: wall(m,[(-L_/2,0),(L_/2,0),(L_/2,9.0),(-L_/2,9.0)],[dict(p=arch(0,.7,L_-2.2,6.5,0),d=.6,fill='glass',room=(SHOP,0),frame=0x6d757a,bars=(2,3),rev=0xc9bda4)] if L_>3.2 else [])
        m.pop()
    m.surf('ashlar',ST); molding(m,P,9.0,[(0,0),(.35,.1),(.35,.9),(-.8,.9)]); m.surf('flatroof',0xb8b2a4); lid(m,P,9.6)
    # glass folded like paper: the corners open as it climbs, then close to a crown
    K=[(9.6,18.8,3.4),(9.6+fh*8,20.9,12.6),(9.6+fh*16,19.8,6.6),(9.6+fh*21,17.6,12.0),(118.,14.2,5.2)]; NF=[8,8,5,3]
    for q in range(4):
        y0,a0,c0=K[q]; y1,a1,c1=K[q+1]; A=ccw(sec(a0,c0)); B=ccw(sec(a1,c1))
        for i in range(8):
            a,b=A[i],A[(i+1)%8]; d,c_=B[i],B[(i+1)%8]; La=math.hypot(b[0]-a[0],b[1]-a[1]); Lb=math.hypot(c_[0]-d[0],c_[1]-d[1]); nu=max(2,round((La+Lb)/2/2.5)); nu+=nu%2 if lt else 0
            glassface(m,(a[0],y0,a[1]),(b[0],y0,b[1]),(c_[0],y1,c_[1]),(d[0],y1,d[1]),nu,NF[q],OFFICE,0xa9bcc6,.10,0x5b7f92,.20,seed=i*5+q*11)
            if not lt: m.col(0xdfe8ec); e=lambda p,y:(p[0]*1.004,y,p[1]*1.004); m.tube([e(a,y0),e(d,y1)],.13,4,caps=False)
    T=sec(14.2,5.2); m.col(0xcfdde2); molding(m,T,118.,[(0,-.3),(.25,-.2),(.25,.5),(-.4,.5),(-.4,-2.4)]); m.surf('flatroof',0x9aa0a0); lid(m,sec(13.6,5.0),115.6); m.col(0xeaf6ff,NIGHT); molding(m,T,118.,[(.26,-.1),(.30,.1),(.26,.3)]); molding(m,sec(17.6,12.0),K[3][0],[(.12,-.12),(.2,0),(.12,.12)])
    m.col(0x8d9496); m.slab(-5,5,115.6,119.,-4,4); m.col(0xff5a48,NIGHT); m.ball(.35,(4.6,119.5,3.6),6,4)
    for k in range(2): sol(m,-20.6,20.6,-17,17,0,100,'',k*math.pi/2)
    sol(m,-24,24,-7.6,7.6,0,40,'',math.pi/4) if False else None
    for s in(-1,1):
        for q in(-14,14): prop(m,'tree_liveoak1',s*28,q,q,.75); prop(m,'tree_myrtle1',q,s*27,q,.9); prop(m,'prop_planter',s*24.4,q*.45,0)
    m.pop(); finish(m,reach=3.)
# ============================================================ MAJESTIC THEATRE (1929; its fronts run along Houston Street, which lies to the north)
@land
def majestic():
    m=new('majestic'); lt=LITE[0]; BR=stains(0xc9a27a,.07,.2,71,.06); TC=stains(0xe9d8b8,.07,.4,72,.08); W=60.9; D=49.; fh=3.7
    plinth(m,rect(W+.4,D+.4),-4.,.1,0xa9a090,'concrete'); m.push((0,.1,0)); zf=D/2; tx=-8.; tw=36.; td=17.; H=9.6
    # ---- the street front: a tall theatre floor of cast stone with an arch over the doors, shops beside it
    m.push((0,0,zf)); m.surf('ashlar',TC); hs=[]
    for i in range(7):
        x=-W/2+4.4+i*(W-8.8)/6
        if abs(x-tx)<7: continue
        hs.append(dict(p=arch(x,.35,5.6,4.2,0),d=.6,fill='glass',room=(SHOP,0),frame=0x4a3a2c,bars=(3,2),rev=0xc9b896)); hs.append(dict(p=arch(x,5.5,4.4,2.9,1.2),d=.6,fill='glass',room=(OFFICE,4.6),frame=0x4a3a2c,bars=(3,2),rev=0xc9b896))
    hs+=[dict(p=arch(tx,0,11.4,4.6,0),d=3.6,fill=None,open=1,rev=0x7a2f2a),dict(p=arch(tx,5.7,9.6,3.3,1.0),d=.8,fill='glass',room=(HOME,5.),frame=0x5a4632,bars=(6,2),rev=0xc9b896)]
    wall(m,[(-W/2,0),(W/2,0),(W/2,H),(-W/2,H)],hs)
    if not lt: [trim(m,h['p'],.28,.12,0,h['p'][0][1]<.1) for h in hs[:-2]]; trim(m,hs[-1]['p'],.4,.2)
    m.surf('ashlar',TC); m.slab(-W/2-.1,W/2+.1,H-.4,H+.1,-.5,.55,.04); m.slab(-W/2-.05,W/2+.05,4.85,5.15,-.1,.25,.03)
    for k in range(int(W/1.5) if not lt else 0): m.slab(-W/2+.4+k*1.5,-W/2+.75+k*1.5,H-.8,H-.4,0,.42)
    # lobby in the back of the arch: six brass doors, a ticket booth, posters without anybody on them
    m.col(0x7a2f2a); m.quad((tx-5.7,0,-3.6),(tx+5.7,0,-3.6),(tx+5.7,4.6,-3.6),(tx-5.7,4.6,-3.6)); m.surf('polished',0x4a2a2a); m.quad((tx-5.7,.03,0),(tx+5.7,.03,0),(tx+5.7,.03,-3.6),(tx-5.7,.03,-3.6),uv=((0,0),(3,0),(3,1),(0,1)))
    if not lt:
        for i in range(6): x=tx-4.6+i*1.84; m.col(0xb8893a); m.slab(x-.80,x+.80,.05,2.75,-3.58,-3.50); pane(m,x-.68,x-.05,.35,2.6,-3.49,SHOP,0); pane(m,x+.05,x+.68,.35,2.6,-3.49,SHOP,0)
        m.col(0xb8893a); m.lathe([(1.0,0),(1.0,1.05),(1.08,1.1)],12,(tx,.05,-1.3)); m.col(0x7a9aa8,GLASS); m.lathe([(.96,1.1),(.96,2.35)],12,(tx,.05,-1.3),caps=False); m.col(0xc23a34); m.lathe([(1.2,2.35),(1.2,2.7),(.5,3.0),(.02,3.05)],12,(tx,.05,-1.3))
        for s in(-1,1): m.push((tx+s*5.68,0,-1.8),(0,-s*math.pi/2,0)); m.col(0xb8893a); m.slab(-.95,.95,.8,3.3,0,.08); m.col((0x2f5fa8,0xc0562c)[s>0],SIGN); m.slab(-.8,.8,.95,3.15,.08,.1); m.col(0xf2e6c0,SIGN); say(m,'TONIGHT',(0,2.8,.11),.24); [m.slab(-.5+q*.1,.5-q*.1,1.2+q*.3,1.3+q*.3,.1,.11) for q in range(4)]; m.pop()
    door_at(m,tx,-3.4,1.7,2.6,0,'open')
    # marquee: a deep box of bulbs over the walk with changeable letters, and the tall sign
    m.col(0x9a2f28); m.slab(tx-7.2,tx+7.2,4.55,6.0,.1,4.9,.05); m.col(0xe2b23c); m.slab(tx-7.4,tx+7.4,4.45,4.65,.05,5.1,.03); m.slab(tx-7.4,tx+7.4,5.9,6.1,.05,5.1,.03)
    m.col(0xf6f0dc,SIGN); m.slab(tx-6.7,tx+6.7,4.8,5.75,4.9,4.96); [m.slab(tx+s*7.2-.03,tx+s*7.2+.06*s if s>0 else tx-7.17,4.8,5.75,.6,4.5) if False else None for s in(-1,1)]
    m.col(0x2a2420,SIGN); say(m,'MARIACHI CHRISTMAS',(tx,5.48,4.98),.42,max=12.8); say(m,'TONIGHT AT 8',(tx,5.03,4.98),.30)
    if not lt:
        for k in range(30): x=tx-7.1+k*14.2/29; m.col(0xffe2a0,NIGHT); m.ball(.06,(x,4.42,4.9),5,3); m.ball(.06,(x,4.42,2.5),5,3)
        for s in(-1,1):
            m.push((tx+s*7.21,0,2.6),(0,s*math.pi/2,0)); m.col(0xf6f0dc,SIGN); m.slab(-2.1,2.1,4.8,5.75,0,.05); m.col(0x2a2420,SIGN); say(m,'MAJESTIC',(0,5.27,.06),.5,max=3.8); m.pop()
    lamp(m,tx,4.3,3,0xffd890,12,1.3); lamp(m,tx,3.8,-1.6,0xffc070,8)
    m.push((tx+9.6,0,1.55)); m.col(0x7a2a26); m.slab(-.22,.22,7.4,25.6,-1.25,1.25,.05); m.col(0xe2b23c); [m.slab(-.26,.26,7.2,25.8,z-.08,z+.08) for z in(-1.3,1.3)]; m.slab(-.26,.26,7.1,7.4,-1.35,1.35); m.slab(-.26,.26,25.6,25.9,-1.35,1.35)
    for s in(-1,1):
        m.push((s*.24,0,0),(0,s*math.pi/2,0)); m.col(0xfff2cc,SIGN); [say(m,c,(0,23.6-i*2.0,0.),1.55) for i,c in enumerate('MAJESTIC')]; m.pop()
    if not lt:      # a fan of feathers in colored tubes on top
        for i in range(9): a=math.pi*(i/8*.8+.1); c=(0x2f9ab0,0x3aa860,0xe2b23c)[i%3]; m.col(c,SIGN); m.push((0,25.9,0),(0,math.pi/2,0)); m.tube([(0,0,0),(math.cos(a)*1.9,math.sin(a)*2.9,0)],.085,5); m.lathe([(.05,0),(.30,.35),(.05,.75)],7,(math.cos(a)*1.85,math.sin(a)*2.8,0),(0,0,a-math.pi/2)); m.pop()
        m.col(0x2f6cb0,SIGN); m.ball(.36,(0,26.5,0),9,6); m.tube([(0,26.6,0),(0,27.6,.3),(0,28.1,.55)],.10,6); m.ball(.17,(0,28.15,.6),7,5)
    m.col(IRON); [m.slab(-.06,.06,y-.06,y+.06,-1.9,-1.2) for y in(8.5,14,20,25)]; m.pop()
    m.pop()
    # ---- the tower of offices over the front
    m.push((tx,0,zf-td/2-1.2)); y0=H+.1; nf=14; y1=y0+nf*fh; P=ccw(rect(tw,td))
    for i in range(4):
        L_=edge(m,P,i); nb=9 if L_>20 else 4; bays(m,L_,y0,y1,nb,nf,1.35,1.35,.28,BR,'brick',0xb98f66,'brick',OFFICE,mull=1,frame=0x4a3e34,seed=i*3+1)
        m.surf('ashlar',TC); m.slab(-L_/2-.1,L_/2+.1,y0+fh*2-.3,y0+fh*2+.1,-.2,.3,.03) if not lt else None
        bays(m,L_,y1+.6,y1+.6+fh*1.5,nb,1,1.35,1.2,.5,TC,'ashlar',TC,'ashlar',OFFICE,frame=0x4a3e34,seed=i+9); m.surf('ashlar',TC); m.slab(-L_/2-.15,L_/2+.15,y1,y1+.6,-.3,.4,.03); m.pop()
    yt=y1+.6+fh*1.5; m.surf('ashlar',TC); molding(m,P,yt,[(0,0),(.2,.1),(.25,.4),(.8,.7),(.95,1.2),(.95,1.5),(-.4,1.5)]); m.surf('flatroof',0xb8b0a0); lid(m,P,yt+.6)
    if not lt:
        for i in range(4):
            L_=edge(m,P,i); k=int(L_/2.2)
            for q in range(k): x=-L_/2+(q+.5)*L_/k; m.surf('ashlar',TC); m.slab(x-.35,x+.35,yt+.05,yt+.9,0,.7,.03)
            for q in(-1,1): m.push((q*(L_/2-.4),yt+1.5,-.4)); m.lathe([(.5,0),(.42,.6),(.5,.7),(.28,1.0),(.34,1.5),(.03,2.9)],8); m.pop()
            m.pop()
    m.surf('brick',BR); m.slab(-7,7,yt+.6,yt+6.2,-5,4); m.surf('tileroof',0xa8502e); m.push((0,yt+6.2,-.5)); pyramid(m,14,9,0,3.4,over=.8); m.pop(); m.pop()
    # ---- the house behind: plain brick, the fly tower at the back
    for (x0,x1,z0,z1,h) in((-W/2,W/2,-D/2,zf-.02,H),(-W/2+1,W/2-14,-D/2+.01,zf-td-1.2,20.),(-W/2+1,W/2-14,-D/2+.02,-D/2+12,29.)):
        Q=ccw(rect(x1-x0,z1-z0,(x0+x1)/2,(z0+z1)/2)); m.surf('brick',stains(0xb58a68,.10,.15,75,.08,0,.10))
        for i in range(4):
            L_=edge(m,Q,i); a=Q[i]; b=Q[(i+1)%4]
            if not(h==H and abs(a[1]-zf)<.1 and abs(b[1]-zf)<.1): 
                y=0 if h==H else H; wall(m,[(-L_/2,y),(L_/2,y),(L_/2,h),(-L_/2,h)],[dict(p=arch(q*7.-L_/2+6,1.0 if q%3 else 0,1.6,2.6,0),d=.3,fill=0x4a4038) for q in range(int((L_-6)/7))] if h==H else [])
            m.pop()
        m.surf('flatroof',0xa9a294); lid(m,Q,h-.35); m.surf('brick',BR); parapet(m,Q,h-.4,.7,.3,0xd8ccb4)
    if not lt: m.col(0x3a332c); [m.slab(-W/2+.6,-W/2+1.0,9.+q*4.2,9.15+q*4.2,-20,-8) for q in range(3)]
    m.push((0,0,-D/2),(0,math.pi,0)); m.col(0x4a4a4c); m.slab(6,12,0,4.6,0,.1); m.pop()
    sol(m,-W/2,tx-5.7,zf-1,zf,0,9); sol(m,tx+5.7,W/2,zf-1,zf,0,9); sol(m,-W/2,-W/2+.6,-D/2,zf,0,9); sol(m,W/2-.6,W/2,-D/2,zf,0,9); sol(m,-W/2,W/2,-D/2,-D/2+.6,0,9)
    m.pop(); finish(m,reach=2.6)
# ============================================================ SAN FERNANDO CATHEDRAL (front to the east, on Main Plaza; the old church of 1738 is its west end)
def buttress(m,x,z,w,d,h,c,layer='limestone',yaw=0.,steps=3):
    m.push((x,0,z),(0,yaw,0))
    for i in range(steps): y0,y1=h*i/steps,h*(i+1)/steps; dd=d*(1-i*.24); m.surf(layer,c); m.slab(-w/2,w/2,y0,y1-.25*dd,-.05,dd); Q=[(-w/2-.04,y1-.25*dd,dd+.05),(w/2+.04,y1-.25*dd,dd+.05),(w/2+.04,y1+.12,dd*.72),(-w/2-.04,y1+.12,dd*.72)]; m.quad(*Q); m.slab(-w/2,w/2,y1-.25*dd,y1+.1,-.05,dd*.72)
    m.pop()
def pinnacle(m,x,y,z,r,h,n=4,c=None):
    if c is not None: m.col(c)
    m.lathe([(r,0),(r,h*.34),(r*1.25,h*.36),(r*1.25,h*.42),(r*.8,h*.44),(r*.07,h*.94),(r*.24,h*.955),(.01,h)],n if not LITE[0] else 4,(x,y,z),(0,math.pi/4 if n==4 else 0,0))
@land
def sanfernando():
    m=new('sanfernando'); lt=LITE[0]; S=stains(0xf4ecd8,.12,.35,81,.14,0,.14); T=stains(0xf0e6cc,.09,.6,82,.06); W=22.; zf=27.; tw=6.4; hn=13.2; wn=13.6
    plinth(m,rect(W+3,57,0,-1.),-4.,.45,0xb7ab93,'ashlar',0xcfc2a6); stairs(m,14,3,.15,.42,0,zf+1.2,0,0xd2c6ac,'ashlar'); m.push((0,.45,0))
    # ---- between the towers: three pointed doors, the rose, a gable with a cross
    g=W/2-tw; m.push((0,0,zf-1.0)); m.surf('limestone',S); hs=[dict(p=arch(0,0,2.3,4.6,1.7,point=1),d=.9,fill='door',col=0x6a3a22,rev=0xd8ccb0)]+[dict(p=arch(s*3.15,0,1.5,3.7,1.25,point=1),d=.8,fill='door',col=0x6a3a22,rev=0xd8ccb0) for s in(-1,1)]+[dict(p=ring(0,9.1,1.9,20),d=.7,fill='stained',seed=2,rev=0xd8ccb0)]+[dict(p=arch(s*3.2,7.4,.95,3.2,.9,point=1),d=.6,fill='stained',seed=4+s,rev=0xd8ccb0) for s in(-1,1)]
    wall(m,[(-g,0),(g,0),(g,13.2),(0,17.8),(-g,13.2)],hs); m.surf('ashlar',T)
    if not lt:
        for h in hs[:3]: trim(m,h['p'],.34,.22,0,True); trim(m,h['p'],.12,.34,0,True)
        trim(m,hs[3]['p'],.34,.2); [trim(m,h['p'],.2,.14) for h in hs[4:]]
        for k in range(8): a=TAU*k/8; m.col(0xe6dcc4); m.tube([(math.cos(a)*.45,9.1+math.sin(a)*.45,-.62),(math.cos(a)*1.88,9.1+math.sin(a)*1.88,-.62)],.07,5); m.tube([(math.cos(a+q*.2)*1.35,9.1+math.sin(a+q*.2)*1.35,-.6) for q in range(3)],.05,4)
        m.lathe([(.5,-.05),(.5,.05),(.38,.05),(.38,-.05),(.5,-.05)],14,(0,9.1,-.62),(math.pi/2,0,0),caps=False)
    m.surf('ashlar',T); m.slab(-g,g,5.9,6.25,0,.34,.03)
    for s in(-1,1): m.push((s*g/2,15.55,.1),(0,0,-s*math.atan2(4.6,g))); m.slab(-math.hypot(g,4.6)/2,math.hypot(g,4.6)/2,-.05,.32,-.9,.35,.03); m.pop()
    cross(m,0,17.9,0,2.3,0xd8d2c2,.2); m.surf('ashlar',T); pinnacle(m,0,17.3,0,.3,.8); m.pop()
    # ---- the towers
    for s in(-1,1):
        m.push((s*(W/2-tw/2),0,zf-tw/2)); P=ccw(rect(tw,tw)); m.surf('limestone',S)
        for i in range(4):
            L_=edge(m,P,i); hs=[dict(p=arch(0,1.6,1.05,3.1,.9,point=1),d=.5,fill='stained',seed=i+7,rev=0xd8ccb0),dict(p=arch(0,8.0,1.05,3.2,.9,point=1),d=.5,fill='stained',seed=i+9,rev=0xd8ccb0),*[dict(p=arch(q*1.25,15.0,1.25,4.4,1.05,point=1),d=.7,fill=0x3a352e,rev=0xcfc3a8) for q in(-1,1)]]; m.surf('limestone',S); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,20.9),(-L_/2,20.9)],hs)
            if not lt:
                m.surf('ashlar',T); [trim(m,h['p'],.18,.12) for h in hs]
                for q in(-1,1): m.col(0x5a5044); [within(m,(q*1.25,15.4+j*.55,-.45),(.6,0,0),lambda: m.slab(-.6,.6,-.02,.02,-.2,.2)) for j in range(6)]
            m.pop()
        m.surf('ashlar',T)
        for y,o in((6.1,.22),(13.6,.30),(20.7,.45)): molding(m,P,y,[(0,-.25),(o*.6,-.1),(o,.1),(o,.34),(0,.42)])
        for a in(-1,1):
            for b in(-1,1):
                for h_,dd in((13.4,1.0),): buttress(m,a*(tw/2-.45),b*(tw/2-.05) ,.9,dd,h_,S,'limestone',0 if b>0 else math.pi); buttress(m,a*(tw/2-.05),b*(tw/2-.45),.9,dd,h_,S,'limestone',a*math.pi/2)
                m.surf('ashlar',T); pinnacle(m,a*(tw/2-.35),21.0,b*(tw/2-.35),.42,4.2)
        if not lt:
            for i in range(4):
                L_=edge(m,P,i); m.surf('ashlar',T); [m.slab(-L_/2+1.1+q*.98,-L_/2+1.6+q*.98,21.1,22.0,-.35,.1) for q in range(5)]; m.slab(-L_/2,L_/2,21.0,21.35,-.4,.12); m.pop()
        m.surf('flatroof',0xa9a08c); lid(m,P,21.1); m.surf('seam',0x8a9a92); m.push((0,21.1,0)); pyramid(m,tw-1.4,tw-1.4,0,3.4); m.pop(); cross(m,0,24.3,0,1.6,0x4a453c); m.pop()
        sol(m,s*(W/2-tw/2)-tw/2-.4,s*(W/2-tw/2)+tw/2+.4,zf-tw,zf+.4,0,20)
    # ---- the nave: a steep roof between buttressed walls with tall windows
    zb=-8.; Ln=zf-tw-zb; zc=(zf-tw+zb)/2
    for s in(-1,1):
        m.push((s*wn/2+s*2.2,0,zc),(0,s*math.pi/2,0)); nb=6; bw=Ln/nb; hs=[dict(p=arch(-Ln/2+(i+.5)*bw,2.4,1.35,6.0,1.3,point=1),d=.6,fill='stained',seed=20+i+s,rev=0xd8ccb0) for i in range(nb)]; m.surf('limestone',S); wall(m,[(-Ln/2,0),(Ln/2,0),(Ln/2,hn-2.2),(-Ln/2,hn-2.2)],hs)
        if not lt: m.surf('ashlar',T); [trim(m,h['p'],.2,.12) for h in hs]
        m.surf('ashlar',T); m.slab(-Ln/2,Ln/2,hn-2.3,hn-1.8,-.4,.4,.03); [buttress(m,-Ln/2+i*bw,0,.85,1.5,hn-2.6,S) for i in range(1,nb+1)]
        if not lt: [pinnacle(m,-Ln/2+i*bw,hn-1.9,.2,.26,1.9) for i in range(1,nb+1)]
        m.pop(); sol(m,min(s*(wn/2+1.4),s*(wn/2+3.6)),max(s*(wn/2+1.4),s*(wn/2+3.6)),zb,zf-tw,0,10)
    w2=wn+4.4; m.surf('shingle',0x7d7a78); gable(m,w2,Ln+.2,hn-1.9,6.6,.35,0,zc,ends=None)
    for zz,r in((zb,math.pi),): m.push((0,0,zz),(0,r,0)); m.surf('limestone',S); wall(m,[(-w2/2,6),(w2/2,6),(w2/2,hn-1.9),(0,hn+4.7),(-w2/2,hn-1.9)],[]); m.pop()
    # ---- the old church behind it: thick plain walls, a low dome of eight sides with a lantern
    S2=stains(0xdccba4,.16,.45,85,.2,0,.16); m.surf('rubble',S2); R=8.9; zc2=zb-R*.86; P=ngon(8,R,math.pi/8,0,zc2)
    PP=ccw(P)
    for i in range(8): L_=edge(m,P,i); m.surf('rubble',S2); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,8.4),(-L_/2,8.4)],[dict(p=arch(0,4.2,.9,2.0,.45),d=.8,fill='stained',seed=40+i,rev=0xcdbd98)] if PP[i][1]<zb-2 else []); m.pop()
    m.surf('ashlar',T); molding(m,P,8.4,[(0,-.1),(.28,.1),(.28,.45),(-.5,.45)]); m.surf('flatroof',0xb8ab90); lid(m,P,8.6); m.surf('stucco',S2); m.lathe([(6.6,8.6),(6.6,10.6),(6.9,10.7),(6.9,11.0),(6.4,11.1)],8 if not lt else 8,(0,0,zc2),caps=False,a0=math.pi/8,angle=20)
    m.surf('stucco',stains(0xe2d6bc,.08,.5,86,0,0,.14)); dome(m,6.3,0,11.0,zc2,.62,8 if lt else 24); m.col(0xe6dcc4); m.lathe([(1.2,14.6),(1.2,16.6),(1.4,16.7),(1.4,16.95),(.9,17.6),(.05,18.2)],8,(0,0,zc2)); [within(m,(0,15.7,zc2),(0,TAU*k/4,0),lambda: m.col(0xffdf9a,NIGHT),lambda: m.slab(-.28,.28,-.6,.7,1.12,1.16)) for k in range(4)]; cross(m,0,18.1,zc2,1.3,0x4a453c)
    for a in(-1,1): buttress(m,a*(R-1.1),zc2+2.5,1.1,2.2,7.6,S2,'rubble',a*math.pi/2); buttress(m,a*4.2,zc2-R+1.9,1.1,2.4,7.6,S2,'rubble',math.pi+a*-.5)
    for k in range(4): sol(m,-R,R,zc2-R*.42,zc2+R*.42,0,9) if k==0 else sol(m,-R*.42,R*.42,zc2-R,zc2+R,0,9) if k==1 else None
    sol(m,-g,g,zf-1.9,zf-1.,0,13); door_at(m,0,zf-1.,2.2,3.0,0,'church'); lamp(m,0,4.2,zf+.6,0xffc880,10)
    m.col(IRON); [m.lathe([(.14,0),(.2,.25),(.2,.7),(.05,.95)],6,(s*1.85,3.5,zf-.4)) for s in(-1,1)] if not lt else None
    for s in(-1,1): prop(m,'prop_bench',s*6.5,zf+5.5,0); prop(m,'tree_liveoak2',s*13.5,zf+8,s,.8); prop(m,'prop_lamp_park',s*9,zf+5,0)
    m.pop(); finish(m,reach=2.4)
# ============================================================ BEXAR COUNTY COURTHOUSE (1896, red sandstone; its rooms and doors are the city's, only the walls are new)
@land
def courthouse():
    m=new('courthouse'); lt=LITE[0]; R=stains(0xb86a50,.12,.3,91,.06,0,.08); G=stains(0xa79a90,.10,.6,92,.10); Tc=stains(0xc97e60,.08,.5,93,0); TG=0x3f7f5e
    P=[(11.02,-58.0),(11.08,-62.24),(-9.71,-62.37),(-9.66,-58.04),(-15.11,-58.14),(-15.63,58.2),(-12.61,58.21),(-12.58,62.34),(9.91,62.34),(9.89,58.31),(15.64,58.27),(15.87,7.32),(20.32,7.34),(20.35,-6.37),(16.01,-6.42),(16.17,-57.97)]; Q=ccw(P); H=19.6; dx=-1.34
    m.surf('ashlar',G); molding(m,Q,0,[(.35,-3.5),(.35,.9),(.12,1.1),(0,1.1)])
    for i in range(16):
        L_=edge(m,Q,i); a,b=Q[i],Q[(i+1)%16]; front=a[1]>62 and b[1]>62; nb=max(1,round(L_/4.3)); bw=L_/nb
        if front:      # the great arch, a balcony on brackets over it, three tall windows, a gable
            x0=dx; hs=[dict(p=arch(x0,0,3.6,5.2,1.8),d=.16,fill=None,rev=0x8a5a48,open=1)]+[dict(p=arch(x0+s*q,1.9,1.5,2.9,.75),d=.6,fill='glass',room=(OFFICE,0.),frame=0x4a2a22,bars=(2,3),rev=0x9a5a46) for s in(-1,1) for q in(4.2,7.6) if abs(x0+s*q)<9.6]+[dict(p=arch(x0+q*2.7,7.6,1.9,4.2,.95),d=.8,fill='glass',room=(OFFICE,6.6),frame=0x4a2a22,bars=(2,4),rev=0x9a5a46) for q in(-1,0,1)]+[dict(p=arch(x0+q*1.5,14.0,1.05,3.0,.52),d=.6,fill='glass',room=(OFFICE,13.),frame=0x4a2a22,bars=(1,3),rev=0x9a5a46) for q in(-2,-1,0,1,2)]; m.surf('ashlar',R); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(x0+6.4,H),(x0,H+6.4),(x0-6.4,H),(-L_/2,H)],hs)
            m.surf('ashlar',Tc); trim(m,arch(x0,0,3.6,5.2,1.8),1.0,.30,0,True); trim(m,arch(x0,0,3.6,5.2,1.8),.45,.46,0,True); [trim(m,h['p'],.26,.14) for h in hs[1:]] if not lt else None
            m.col(0x4a2a1e); m.slab(x0-1.8,x0-1.02,.1,2.5,-.12,-.05); m.slab(x0+1.02,x0+1.8,.1,2.5,-.12,-.05); m.col(0xffdc9a,SIGN); flat(m,[p for p in arch(x0,2.6,3.4,2.5,1.7)],-.10); m.surf('ashlar',Tc); m.slab(x0-1.9,x0+1.9,2.45,2.65,-.12,.1)
            m.surf('ashlar',Tc); m.slab(x0-5.0,x0+5.0,6.2,6.6,0,1.7,.04); [m.slab(x0+q*2.2-.25,x0+q*2.2+.25,5.4,6.2,0,1.3,.05) for q in(-2,-1,1,2)]; [m.slab(x0-4.9+k*.7,x0-4.65+k*.7,6.6,7.35,1.35,1.6) for k in range(15)] if not lt else None; m.slab(x0-5.0,x0+5.0,7.35,7.55,1.25,1.7,.03)
            m.surf('ashlar',Tc); 
            for s in(-1,1): within(m,(x0+s*3.2,H+3.3,.1),(0,0,-s*math.pi/4),lambda: m.slab(-4.7,4.7,-.1,.4,-.8,.4,.03))
            trim(m,ring(x0,H+2.4,.95,14),.25,.16); m.col(0xf6eed6,SIGN); flat(m,ring(x0,H+2.4,.95,16),.05); m.col(0x2a2420); within(m,(x0,H+2.4,.08),(0,0,-.5),lambda: m.slab(-.04,.04,0,.75,0,.02)); within(m,(x0,H+2.4,.08),(0,0,-2.4),lambda: m.slab(-.05,.05,0,.5,0,.02)); cross(m,x0,H+6.3,0,.01)
        else:
            m.surf('ashlar',R); hs=[]
            for k in range(nb):
                x=-L_/2+(k+.5)*bw; w=min(1.7,bw*.44); hs.append(dict(p=arch(x,1.7,w,2.3,.28,n=3),d=.45,fill='glass',room=(OFFICE,0),frame=0x4a2a22,bars=(2,2),rev=0x9a5a46)); hs.append(dict(p=arch(x,6.0,w,2.7,0),d=.4,fill='glass',room=(OFFICE,5.),frame=0x4a2a22,bars=(2,2),rev=0x9a5a46)); hs.append(dict(p=arch(x,10.4,w,2.7,0),d=.4,fill='glass',room=(OFFICE,9.4),frame=0x4a2a22,bars=(2,2),rev=0x9a5a46)); hs.append(dict(p=arch(x,14.7,w,2.9,w/2,n=5),d=.45,fill='glass',room=(OFFICE,13.7),frame=0x4a2a22,bars=(2,2),rev=0x9a5a46))
            if lt: m.col(R,layer='windows'); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,H,0),(-L_/2,H,0),uv=((i,0),(i+nb,0),(i+nb,4),(i,4)))
            else:
                wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs)
                for k in range(nb+1): x=-L_/2+k*bw; m.surf('ashlar',R); m.slab(max(-L_/2,x-.35),min(L_/2,x+.35),1.1,14.1,0,.28)
        m.surf('ashlar',Tc)
        if not front or lt:
            for y,o in((5.2,.22),(13.9,.22)): m.slab(-L_/2,L_/2,y,y+.35,0,o+.12,.02)
        m.pop()
    m.surf('ashlar',Tc); molding(m,Q,H-.5,[(0,-.2),(.25,0),(.35,.35),(.75,.6),(.75,.95),(0,1.0)])
    # roofs of red tile over the wings, a flat middle
    m.surf('flatroof',0x9a8c80); lid(m,Q,H+.3); m.surf('tileroof',0xa8482e)
    for (x0,x1,z0,z1) in((-15.4,15.6,-58,58),):
        I=(x0+4.6,x1-4.6,z0+5,z1-5); A=[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]; Bq=[(I[0],I[2]),(I[1],I[2]),(I[1],I[3]),(I[0],I[3])]; A=ccw(A); Bq=ccw(Bq)
        Bq=[min(Bq,key=lambda q:math.hypot(q[0]-a_[0],q[1]-a_[1])) for a_ in A]
        for i in range(4): a_,b_,c_,d_=A[i],A[(i+1)%4],Bq[(i+1)%4],Bq[i]; L_=math.hypot(b_[0]-a_[0],b_[1]-a_[1]); m.quad((a_[0],H+.45,a_[1]),(b_[0],H+.45,b_[1]),(c_[0],H+5.0,c_[1]),(d_[0],H+5.0,d_[1]),uv=((0,0),(L_/1.8,0),(L_/1.8-2.6,3.8),(2.6,3.8)))
        m.surf('flatroof',0x9a8c80); lid(m,[(I[0],I[2]),(I[1],I[2]),(I[1],I[3]),(I[0],I[3])],H+5.0)
    if not lt: 
        for z in range(-50,51,14):
            for s in(-1,1): m.push((s*11.2,H+1.2,z),(0,s*math.pi/2,0)); m.surf('ashlar',Tc); m.slab(-1.3,1.3,0,2.6,-3,1.6); pane(m,-.8,.8,.7,2.1,1.62,OFFICE,0); m.surf('tileroof',0xa8482e); gable(m,2.6,4.6,2.6,1.3,.25,0,-.7,ends=0xb86a50); m.pop()
    # two towers at the front: a tall one with a beehive of tiles, a square one with a green pyramid
    def tw(x,z,w,h,k):
        m.push((x,0,z)); Pq=ccw(rect(w,w)); m.surf('ashlar',R)
        for i in range(4):
            L_=edge(m,Pq,i); hs=[dict(p=arch(0,1.8,1.2,2.4,.6,n=5),d=.4,fill='glass',room=(OFFICE,0),frame=0x4a2a22,bars=(1,3),rev=0x9a5a46),dict(p=arch(0,8.6,1.2,3.4,.6,n=5),d=.4,fill='glass',room=(OFFICE,7),frame=0x4a2a22,bars=(1,3),rev=0x9a5a46),dict(p=arch(0,14.8,1.2,3.2,.6,n=5),d=.4,fill='glass',room=(OFFICE,13),frame=0x4a2a22,bars=(1,3),rev=0x9a5a46)]+[dict(p=arch(q*w*.27,h-5.6,w*.2,4.0,w*.1,n=5),d=.7,fill=0x3a2a26,rev=0x9a5a46) for q in(-1,0,1)]; m.surf('ashlar',R); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs); m.surf('ashlar',Tc)
            if not lt: [trim(m,h_['p'],.2,.12) for h_ in hs]
            m.pop()
        m.surf('ashlar',Tc); [molding(m,Pq,y,[(0,-.2),(.28,0),(.28,.3),(0,.4)]) for y in(5.2,13.9,h-6.4)]; molding(m,Pq,h,[(0,-.4),(.5,0),(.65,.5),(.65,.85),(-.4,.85)]); lid(m,Pq,h+.4)
        for a in(-1,1):
            for c in(-1,1): m.surf('ashlar',Tc); m.push((a*w/2,h-6.2,c*w/2)); m.lathe([(.05,-1.4),(.55,0),(.55,7.0),(.7,7.2),(.6,7.5),(.03,9.4)],10 if not lt else 5,caps=False); m.pop()
        if k: m.surf('tileroof',0xa04a34,.7); m.lathe([(w*.50,h+.8),(w*.52,h+2.6),(w*.46,h+5.2),(w*.33,h+7.6),(w*.15,h+9.2),(.02,h+9.8)],20 if not lt else 8,caps=False); m.col(TG); [m.lathe([(r+.03,y),(r+.08,y+.25),(r-.02,y+.5)],20,caps=False) for r,y in((w*.52,h+2.5),(w*.44,h+5.4))] if not lt else None; m.lathe([(.3,0),(.12,.4),(.18,.9),(.02,2.4)],8,(0,h+9.6,0))
        else: m.surf('tileroof',TG,.7); m.push((0,h+.8,0)); pyramid(m,w+.4,w+.4,0,8.0,over=.3); m.pop(); m.col(0xc8a850); m.lathe([(.2,0),(.08,.4),(.12,.8),(.02,2.0)],8,(0,h+8.6,0))
        m.pop()
    tw(-12.0,58.9,7.4,30.5,1); tw(9.6,58.9,6.4,24.8,0)
    stairs(m,6.4,4,.24,.4,dx,62.5,-.0,0xa79a90,'ashlar',False)
    lamp(m,dx,4.2,64,0xffd08a,10); finish(m,reach=2.4)
# ============================================================ TOWER LIFE BUILDING (1929, eight sides, a green roof, 123 m)
@land
def towerlife():
    m=new('towerlife'); lt=LITE[0]; BR=stains(0xbb8f68,.08,.12,101,.05); TC=stains(0xe6d2ac,.08,.4,102,.06); P=[(-26.5,-22.8),(-13.1,14.3),(-6.2,20.8),(14.0,26.8),(25.8,-15.2),(-23.4,-25.5)]; Q=ccw(P); h0=5.4; H=23.0; door=(-19.79,-4.29)
    m.surf('ashlar',stains(0x8f8478,.1,.5,103)); molding(m,Q,0,[(.18,-3.5),(.18,.55),(0,.7)])
    for i in range(6):
        L_=edge(m,Q,i); nb=max(1,round(L_/4.6)); bw=L_/nb; a,b_=Q[i],Q[(i+1)%6]; ed=np.array(b_)-np.array(a); t=np.dot(np.array(door)-np.array(a),ed)/np.dot(ed,ed); on=0<t<1 and np.linalg.norm(np.array(a)+ed*t-np.array(door))<1.
        dxx=(t-.5)*L_ if on else None; m.surf('ashlar',TC); hs=[]
        for k in range(nb):
            x=-L_/2+(k+.5)*bw
            if on and abs(x-dxx)<bw*.75: continue
            hs.append(dict(p=arch(x,.8,bw-1.5,4.0,.9 if bw>3 else .3,n=5),d=.45,fill='glass',room=(SHOP,0),frame=0x3a4a40,bars=(3,2),rev=0xd8c49c))
        if on: hs.append(dict(p=arch(dxx,0,2.3,3.9,1.15,point=.8),d=.16,fill=None,open=1,rev=0xd8c49c))
        wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h0),(-L_/2,h0)],hs)
        if not lt: [trim(m,h['p'],.2,.12,0,h['p'][0][1]<.1) for h in hs]
        if on: m.surf('ashlar',TC); trim(m,hs[-1]['p'],.7,.35,0,True); m.col(0xffdc9a,SIGN); flat(m,arch(dxx,2.5,2.2,1.3,1.05,point=.8),-.1); m.surf('ashlar',TC); m.slab(dxx-2.6,dxx+2.6,4.6,5.0,0,.8,.04)
        m.surf('ashlar',TC); m.slab(-L_/2,L_/2,h0-.05,h0+.45,-.1,.4,.03); m.push((0,h0+.4,0)); bays(m,L_,0,H-h0-2.4,max(2,round(L_/2.5)),4,1.05,1.35,.3,BR,'brick',0xa87e5c,'brick',HOME,frame=0x3a4a40,seed=i*4+2); m.pop(); m.surf('ashlar',TC); wall(m,[(-L_/2,H-2.0),(L_/2,H-2.0),(L_/2,H),(-L_/2,H)],[])
        if not lt:
            for k in range(int(L_/1.7)): x=-L_/2+(k+.5)*L_/int(L_/1.7); m.surf('ashlar',TC); trim(m,arch(x,H-1.8,.9,1.5,.45,n=5),.12,.12)
        m.pop()
    m.surf('ashlar',TC); molding(m,Q,H,[(0,-.2),(.3,0),(.3,.4),(.05,.5),(.05,1.3),(-.35,1.3),(-.35,0)]); m.surf('flatroof',0xa89e8e); lid(m,Q,H+.05)
    # the shaft: long and short sides in turn, piers that run up without a break, gargoyles at the first ledge
    def oct8(r,k=.40): return [(-r*k,-r),(r*k,-r),(r,-r*k),(r,r*k),(r*k,r),(-r*k,r),(-r,r*k),(-r,-r*k)]
    m.push((0,0,0)); T=[(H,13.4,79.6,16),(79.6,11.7,94.4,4),(94.4,9.9,103.6,2)]
    for q,(y0,r,y1,nf) in enumerate(T):
        O=ccw(oct8(r)); 
        for i in range(8):
            L_=edge(m,O,i); nb=4 if L_>8.8 else 3; nb=3 if q==2 else nb; bays(m,L_,y0+.02,y1-1.2,nb,nf,1.25,1.15,.45,BR if q<2 else TC,'brick' if q<2 else 'ashlar',0xa87e5c if q<2 else TC,'brick' if q<2 else 'ashlar',OFFICE,frame=0x3a4a40,seed=q*9+i+20); m.surf('ashlar',TC); wall(m,[(-L_/2,y1-1.2),(L_/2,y1-1.2),(L_/2,y1),(-L_/2,y1)],[])
            if not lt:
                for k in range(nb+1): x=-L_/2+k*L_/nb; m.surf('ashlar',TC); m.slab(max(-L_/2,x-.35),min(L_/2,x+.35),y1-1.4,y1+1.6,-.3,.4,.03); m.lathe([(.3,0),(.02,1.1)],4,(max(-L_/2+.3,min(L_/2-.3,x)),y1+1.6,.05),(0,math.pi/4,0))
            m.pop()
        m.surf('ashlar',TC); molding(m,O,y1-.2,[(0,-.3),(.42,0),(.42,.5),(.1,.6),(.1,1.2),(-.3,1.2),(-.3,.1)]); m.surf('flatroof',0xa89e8e); lid(m,O,y1+.05)
        if q==0 and not lt:
            for (x,z) in O: a=math.atan2(x,z); m.push((x,y1-.3,z),(0,a,0)); m.surf('ashlar',TC); m.mesh([(-.3,-.5,0),(.3,-.5,0),(.3,.4,0),(-.3,.4,0),(-.16,.1,2.0),(.16,.1,2.0),(.18,.45,1.8),(-.18,.45,1.8)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]); m.ball(.28,(0,.3,2.05),7,5,(1,.9,1.2)); [m.lathe([(.09,0),(.01,.4)],4,(q_*.16,.45,2.0)) for q_ in(-1,1)]; m.pop()
    O=ccw(oct8(8.6)); y=103.6; m.surf('seam',0x4f8f78); A=[(x,z) for x,z in O]; B2=[(x*.30,z*.30) for x,z in O]
    for i in range(8): a,b_,c_,d_=A[i],A[(i+1)%8],B2[(i+1)%8],B2[i]; L_=math.hypot(b_[0]-a[0],b_[1]-a[1]); m.quad((a[0],y+1.0,a[1]),(b_[0],y+1.0,b_[1]),(c_[0],y+12.5,c_[1]),(d_[0],y+12.5,d_[1]),uv=((-L_/3.2,0),(L_/3.2,0),(L_/3.2*.3,8.6),(-L_/3.2*.3,8.6)))
    m.surf('ashlar',TC); walls(m,O,y,y+1.05); m.col(0x4f8f78); m.lathe([(2.9,y+12.4),(2.9,y+13.4),(3.2,y+13.5),(2.0,y+15.6),(.3,y+17.4)],8,caps=False,a0=math.pi/8); m.col(0xffdf9a,NIGHT); m.lathe([(2.92,y+12.5),(2.94,y+13.3)],8,caps=False,a0=math.pi/8); m.col(0xd8d4c8); m.cyl(.12,11,(0,y+17.2,0),.05,6); flagcloth(m,.05,y+27.8,0,1,3.4,2.0); m.col(0xff5a48,NIGHT); m.ball(.25,(0,y+28.3,0),6,4)
    if not lt:
        for i in range(0,8,2): L_=edge(m,O,i); m.push((0,y+2.6,-1.2)); m.col(0x4f8f78); m.slab(-1.1,1.1,0,2.6,-2,.6); pane(m,-.75,.75,.4,2.2,.62,HOME,0); m.surf('seam',0x4f8f78); gable(m,2.2,3.0,2.6,1.5,.2,0,-.6,ends=0x4f8f78); m.pop(); m.pop()
    m.pop(); lamp(m,-20.4,3.4,-4.1,0xffd08a,9); finish(m,reach=2.4)
# ============================================================ CENTRAL LIBRARY (1995): red walls cut like paper, yellow and violet inside the cuts
@land
def library():
    m=new('library'); lt=LITE[0]; RD=stains(0xc4452c,.05,.1,111,.03); YL=0xe8a82a; VI=0x7a4a92; P=[(42.5,12.5),(44.2,-43.4),(-10.9,-43.7),(-47.5,42.9),(21.0,42.8),(33.4,12.9)]; Q=ccw(P); H=12.6; dx=-13.25
    m.surf('concrete',0xb8a898); molding(m,Q,0,[(.15,-3.5),(.15,.2),(0,.25)])
    for i in range(6):
        L_=edge(m,Q,i); a,b_=Q[i],Q[(i+1)%6]; fr=a[1]>42 and b_[1]>42; m.surf('stucco',RD); nb=max(2,int(L_/6)); bw=L_/nb; hs=[]
        o=(dx-(a[0]+b_[0])/2)*(1 if b_[0]>a[0] else -1)
        for k in range(nb):
            x=-L_/2+(k+.5)*bw
            if fr and abs(x-o)<9: continue
            if k%4==3: hs.append(dict(p=arch(x,2.0,2.6,8.4,0),d=1.0,fill='glass',room=(OFFICE,0),frame=0x3a3a40,bars=(2,6),rev=VI))
            else: hs+=[dict(p=arch(x+q*1.45,y,1.3,1.3,0),d=.6,fill='glass',room=(OFFICE,y-1),frame=0x3a3a40,bars=(1,1),rev=YL if (k+j)%3==0 else 0xa83a24) for q in(-1,1) for j,y in enumerate((1.6,5.6,9.4))]
        if fr: hs+=[dict(p=[(o-7.5,0),(o+7.5,0),(o+7.5,10.4),(o-2.5,10.4),(o-7.5,5.4)],d=.17,fill=None,rev=YL,open=1)]
        wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs)
        if fr:      # a cut across the corner over the way in, yellow behind
            m.col(YL); wall(m,[(o-7.5,0),(o+7.5,0),(o+7.5,10.4),(o-7.5,10.4)],[dict(p=arch(o,0,2.2,2.7,0),d=.02,fill=None,open=1)]+[dict(p=arch(o+q*4.4,.4,4.6,2.6,0),d=.1,fill='glass',room=(SHOP,0),frame=0x3a3a40,bars=(3,1)) for q in(-1,1)],-.17); m.col(0x3a3a40,SIGN); say(m,'CENTRAL LIBRARY',(o+1,5.4,-.12),.9,max=11); m.col(VI); m.slab(o-7.6,o+7.6,3.05,3.3,-.2,2.6)
        m.pop()
    m.surf('flatroof',0xb89c8c); lid(m,Q,H-.5); m.surf('stucco',RD); molding(m,Q,H,[(0,0),(-.5,0),(-.5,-.6)])
    def block(poly,y0,y1,c,n=0,seed=0,kind='grid'):
        O=ccw(poly)
        for i in range(len(O)):
            L_=edge(m,O,i); m.surf('stucco',c); nb=max(1,int(L_/4.2)); bw=L_/nb; nf=max(1,int((y1-y0)/4.2)); fh=(y1-y0)/nf
            hs=[dict(p=arch(-L_/2+(k+.5)*bw,y0+j*fh+1.0,1.9,1.9,0),d=.8,fill='glass',room=(OFFICE,y0+j*fh),frame=0x3a3a40,bars=(2,1),rev=(YL,VI,0xa83a24,0xa83a24)[(k*3+j+seed)%4]) for k in range(nb) for j in range(nf) if (k*7+j*5+i*3+seed)%5!=0] if n else []
            wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,y1),(-L_/2,y1)],hs); m.pop()
        m.surf('flatroof',0xb89c8c); lid(m,O,y1-.5); m.surf('stucco',c); molding(m,O,y1,[(0,0),(-.4,0),(-.4,-.6)])
    block([(-16,-36),(34,-36),(34,2),(14,26),(-22,26),(-28,2)],H-.6,27.5,RD,1,3); block([(-8,-28),(18,-28),(18,6),(-8,6)],27.0,33.5,RD,1,1); m.surf('stucco',YL); m.lathe([(8.2,H-.6),(8.2,31.0),(7.8,31.0),(7.8,30.2)],32 if not lt else 12,(-24,0,18),caps=False); m.surf('flatroof',0xb89c8c); m.lathe([(7.9,30.4),(.02,30.5)],32 if not lt else 12,(-24,0,18),caps=False)
    if not lt:
        for k in range(12): within(m,(-24,0,18),(0,TAU*k/12,0),lambda: m.col(0xa8741a),lambda: m.slab(-.55,.55,16,28,8.15,8.25),lambda: pane(m,-.45,.45,16.2,27.8,8.27,OFFICE,15))
    m.surf('stucco',VI); m.slab(26,27.2,H-.6,24,2,24); m.surf('stucco',0xd8602c); m.slab(-40,-39,H-.6,20,4,30)
    for x,z in((-34,34),(-28,36),(4,36),(12,34),(30,6),(36,-2)): prop(m,'tree_palm1',x,z,x,.6,H-.5)
    lamp(m,dx,3.0,44,0xffd8a0,12); finish(m,reach=2.6)
# ============================================================ THE PEARL: the brewhouse of 1894, now a hotel
@land
def pearl():
    m=new('pearl'); lt=LITE[0]; BF=stains(0xe0c08a,.09,.2,121,.08,0,.08); RB=0xa8523a; TC=stains(0xead9b4,.08,.5,122,.05); W=39.4; D=47.6
    plinth(m,rect(W+1.6,D+1.6),-4.,.12,0xa89c88,'concrete',0xb8ac96); m.push((0,.12,0)); FR=0x3f5a4c
    def brick_front(w,h,nf,nb,big=False,x0=0.,seed=0,door=None):      # floors of arched windows between brick piers, red arches over them
        hs=[]; fh=(h-1.2)/nf; bw=w/nb
        for j in range(nf):
            for k in range(nb):
                x=x0-w/2+(k+.5)*bw; ww=min(bw*.56,2.6)
                if door is not None and j==0 and abs(x-door)<bw*.5: hs.append(dict(p=arch(x,0,ww+.4,fh*.86,(ww+.4)/2,n=7),d=.6,fill='door',col=0x3f5a4c,rev=0xcaa66c)); continue
                hs.append(dict(p=arch(x,j*fh+(.9 if j else .7),ww,fh*.68,ww/2 if j in(0,nf-1) else ww*.18,n=3 if j else 5),d=.45,fill='glass',room=((SHOP if j==0 else HOME),j*fh),frame=FR if j<2 or seed%4==0 else None,bars=(2,3) if j<1 else (1,2),rev=0xcaa66c))
        return hs
    def mass(x0,x1,z0,z1,h,nf,front=None,seed=0,roof=True):
        Q=ccw(rect(x1-x0,z1-z0,(x0+x1)/2,(z0+z1)/2))
        for i in range(4):
            L_=edge(m,Q,i); nb=max(1,round(L_/4.4)); f=front if (Q[i][1]>z1-.1 and Q[(i+1)%4][1]>z1-.1) else None; hs=brick_front(L_,h,nf,nb,door=f,seed=seed+i); 
            if lt: m.col(BF,layer='windows'); m.quad((-L_/2,0,0),(L_/2,0,0),(L_/2,h,0),(-L_/2,h,0),uv=((i*3+seed,0),(i*3+seed+nb,0),(i*3+seed+nb,nf),(i*3+seed,nf)))
            else:
                m.surf('brick',BF); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs); m.surf('brick',RB); [band(m,[c for c in shapely.geometry.polygon.orient(Polygon(q['p']).buffer(.24,join_style=2,mitre_limit=2),1.).exterior.coords][:-1],q['p'],.03) for q in hs]
                m.surf('brick',BF); [m.slab(max(-L_/2,-L_/2+k*L_/nb-.4),min(L_/2,-L_/2+k*L_/nb+.4),0,h-.6,-.1,.24) for k in range(nb+1)]; m.surf('ashlar',TC); m.slab(-L_/2,L_/2,(h-1.2)/nf-.1,(h-1.2)/nf+.2,-.1,.34,.02)
                for k in range(int(L_/1.9)): m.surf('brick',RB); m.slab(-L_/2+k*1.9+.6,-L_/2+k*1.9+1.3,h-1.1,h-.5,0,.32)
            m.pop()
        m.surf('ashlar',TC); molding(m,Q,h-.4,[(0,-.1),(.35,.05),(.5,.4),(.5,.75),(-.3,.75)]); m.surf('flatroof',0x9f9688)
        if roof: lid(m,Q,h)
    zf=D/2; mass(-W/2,-7.4,-D/2+14,zf-2.2,18.6,4,seed=1); mass(7.4,W/2,-D/2+6,zf-2.2,22.4,5,seed=2); mass(-7.4,7.4,-D/2+3,zf-6,25.6,6,seed=3); mass(-W/2+2,8,-D/2,-D/2+14,13.6,3,seed=4)
    # the middle pavilion: arches three floors high, round windows, a roof of slate with dormers and a lantern
    Hp=28.8; Q=ccw(rect(14.8,9.6,0,zf-4.8))
    for i in range(4):
        L_=edge(m,Q,i); fr=Q[i][1]>zf-.1 and Q[(i+1)%4][1]>zf-.1; hs=[]
        if fr: hs=[dict(p=arch(0,0,3.6,6.0,1.8),d=.9,fill='door',col=0x3f5a4c,rev=0xcaa66c)]+[dict(p=arch(s*4.9,.8,2.4,5.0,1.2),d=.5,fill='glass',room=(SHOP,0),frame=FR,bars=(2,4),rev=0xcaa66c) for s in(-1,1)]+[dict(p=arch(q*4.6,8.2,2.9,11.0,1.45),d=.6,fill='glass',room=(HOME,7.),frame=FR,bars=(2,8),rev=0xcaa66c) for q in(-1,0,1)]+[dict(p=ring(q*4.6,22.6,1.15,14),d=.5,fill='glass',room=(HOME,21),frame=FR,bars=(2,2),rev=0xcaa66c) for q in(-1,0,1)]
        else: hs=[dict(p=arch(q*2.6,y,1.7,3.0,.85),d=.5,fill='glass',room=(HOME,y-1),frame=FR,bars=(2,3),rev=0xcaa66c) for q in(-1,1) for y in(19.,23.6)]
        m.surf('brick',BF); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,Hp),(-L_/2,Hp)],hs)
        if not lt: m.surf('brick',RB); [trim(m,h['p'],.34,.12,0,h['fill']=='door') for h in hs]
        m.surf('ashlar',TC); [m.slab(-L_/2-.05,L_/2+.05,y,y+.4,-.1,.4,.03) for y in(6.9,20.6)]
        if fr:
            m.surf('brick',BF); [m.slab(x-.55,x+.55,7.3,Hp-1.4,-.1,.45) for x in(-6.8,-2.3,2.3,6.8)]; m.surf('ashlar',TC); [m.slab(x-.75,x+.75,Hp-1.9,Hp-1.2,-.1,.65,.03) for x in(-6.8,-2.3,2.3,6.8)]; m.col(0x2a3a34,SIGN); say(m,'PEARL',(0,25.55,.50),2.0,'block'); m.col(0x3f5a4c); m.slab(-3.4,3.4,6.15,6.4,0,2.6,.03); door_at(m,0,0,3.0,3.4,0,'hotel')
        m.pop()
    m.surf('ashlar',TC); molding(m,Q,Hp-.6,[(0,-.2),(.4,.1),(.55,.5),(.95,.9),(.95,1.3),(-.3,1.3)]); m.push((0,Hp+.7,zf-4.8)); m.surf('shingle',0x5c6670); A=ccw(rect(14.8,9.6)); B2=ccw(rect(10.4,5.6)); B2=[min(B2,key=lambda q:math.hypot(q[0]-a_[0],q[1]-a_[1])) for a_ in A]
    for i in range(4): a_,b_,c_,d_=A[i],A[(i+1)%4],B2[(i+1)%4],B2[i]; L_=math.hypot(b_[0]-a_[0],b_[1]-a_[1]); m.quad((a_[0],0,a_[1]),(b_[0],0,b_[1]),(c_[0],6.6,c_[1]),(d_[0],6.6,d_[1]),uv=((0,0),(L_/2,0),(L_/2-1,3.4),(1,3.4)))
    m.surf('ashlar',TC); molding(m,B2,6.6,[(0,-.1),(.35,.1),(.35,.5),(-.2,.5)]); m.surf('flatroof',0x9f9688); lid(m,B2,6.9)
    if not lt:
        for x in(-3.4,0,3.4): m.push((x,.8,3.1)); m.surf('ashlar',TC); m.slab(-1.05,1.05,0,2.7,-1.8,1.5); m.push((0,0,1.52)); fillin(m,dict(p=arch(0,.5,1.3,1.9,.65),fill='glass',room=(HOME,-.4),frame=FR,bars=(2,2)),0); m.pop(); m.surf('shingle',0x5c6670); gable(m,2.1,3.4,2.7,1.2,.2,0,-.2,ends=0xead9b4); m.pop()
        for k in range(12): m.col(0x3a4248); m.box((.06,1.1,.06),(-5+k*.91,7.6,2.75)); m.box((.06,1.1,.06),(-5+k*.91,7.6,-2.75))
        m.box((10.2,.06,.06),(0,8.1,2.75)); m.box((10.2,.06,.06),(0,8.1,-2.75))
    m.surf('ashlar',TC); m.lathe([(1.9,6.9),(1.9,10.0),(2.2,10.1),(2.2,10.5)],8,caps=False,a0=math.pi/8); m.col(0xffdf9a,NIGHT); [within(m,(0,8.6,0),(0,TAU*k/8,0),lambda: m.slab(-.45,.45,-1.1,1.0,1.70,1.79)) for k in range(8)] if not lt else None; m.surf('seam',0x5f8f7c); m.lathe([(2.3,10.45),(2.0,11.6),(1.2,12.9),(.3,14.2),(.02,16.4)],16 if not lt else 8,caps=False); m.pop()
    # chimney with the name down its side, a tank on legs
    m.push((12.6,0,-D/2+3.5)); m.surf('brick',BF); m.lathe([(2.5,0),(2.35,13),(1.75,41),(2.1,41.4),(2.1,42.4),(1.7,42.6),(1.5,42.6)],20 if not lt else 8,caps=False); m.surf('brick',RB); [m.lathe([(r+.05,y),(r+.1,y+.4),(r+.03,y+.8)],20 if not lt else 8,caps=False) for r,y in((2.38,12),(1.80,40.2))]; m.col(0xf4efe2)
    for i,c in enumerate('PEARL'): [within(m,(0,38.0-i*3.35,0),(0,r_,0),lambda: say(m,c,(0,0,1.90+i*.062),2.5)) for r_ in(0,math.pi/2,math.pi)]
    m.pop(); m.push((-13,18.6,4)); m.col(0x5a5f62); [m.tube([(sx*1.9,0,sz*1.9),(sx*1.5,5.2,sz*1.5)],.12,5) for sx in(-1,1) for sz in(-1,1)]; [m.tube([(sx*1.8,.6,-1.8*sx),(-sx*1.5,5,-1.5*sx)],.05,4) for sx in(-1,1)] if not lt else None; m.surf('planks',0x9a7450); m.cyl(2.3,4.2,(0,5.2,0),n=18 if not lt else 8); m.surf('seam',0x6a7074); m.lathe([(2.55,9.4),(.05,11.4)],18 if not lt else 8,caps=False); m.pop()
    sol(m,-W/2,W/2,-D/2,zf-2.2,0,18); sol(m,-7.4,7.4,zf-3,zf,0,28)
    for x in(-14,14): prop(m,'tree_liveoak2',x,zf+6,x,.8); prop(m,'prop_bench',x*.6,zf+3.4,0); prop(m,'prop_planter',x*.38,zf+1.4,0)
    lamp(m,0,4.6,zf+1.6,0xffd08a,12); m.pop(); finish(m,reach=2.4)
# ============================================================ THE MISSIONS
MS=lambda k: stains(0xe0cfa8,.17,.45,k,.18,0,.16)
def plaster(m,x0,x1,y0,y1,z,seed=0,c=0xd8c59e,n=7,avoid=()):      # what is left of the painted plaster: ragged patches on the stone
    if LITE[0]: return
    r=rnd('pl',seed); 
    for i in range(n):
        x=x0+(x1-x0)*r.random(); y=y0+(y1-y0)*r.random(); w=.5+r.random()*1.1; h=.4+r.random()*.9; P=[(x+w*math.cos(TAU*k/11)*(.6+.5*r.random()),y+h*math.sin(TAU*k/11)*(.6+.5*r.random())) for k in range(11)]; P=[(min(max(p[0],x0),x1),min(max(p[1],y0),y1)) for p in P]
        if any(abs(x-a)<w+.7 and abs(y-b_)<h+.8 for a,b_ in avoid): continue
        if not Polygon(P).is_valid or Polygon(P).area<.1: continue
        m.surf('stucco',rgb(c)*(.95+.08*r.random())); flat(m,P,z+.018+.001*i)
def mtower(m,x,z,w,h,S,T,tiers,seed=0,cap='pyr'):      # a bell tower: [(foot, top, half width, opening width, opening height)]
    lt=LITE[0]
    for (y0,y1,hw,ow,oh,n) in tiers:
        P=ccw(rect(hw*2,hw*2,x,z)) if n==4 else ccw(ngon(8,hw/math.cos(math.pi/8),math.pi/8,x,z))
        for i in range(n):
            if n==8 and lt and i%2: pass
            L_=edge(m,P,i); m.surf('rubble' if n==4 else 'ashlar',S); hs=[dict(p=arch(0,y0+.55,ow,oh,ow/2,n=7),d=.75,fill=None if not lt else 0x3a322a,rev=0xcab68e)] if ow and (n==4 or i%2==0) else []; wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,y1),(-L_/2,y1)],hs)
            if hs and not lt: m.surf('ashlar',T); trim(m,hs[0]['p'],.14,.10)
            m.pop()
        m.surf('ashlar',T); molding(m,P,y1-.1,[(0,-.25),(.18,-.1),(.30,.12),(.30,.34),(-.35,.36)]); m.surf('stucco',0xc9b88f); lid(m,P,y1+.1); 
        if ow and not lt: m.col(0x6a5a30); m.lathe([(.02,.62),(.16,.60),(.24,.42),(.27,.18),(.40,0)],10,(x,y0+1.0+oh*.25,z),caps=False); m.col(WOOD); m.box((hw*1.8,.14,.14),(x,y0+1.72+oh*.25,z)); m.surf('rubble',S)
    y1=tiers[-1][1]; hw=tiers[-1][2]
    if cap=='pyr':
        m.surf('stucco',stains(0xd9c69c,.14,.5,seed)); m.push((x,y1+.25,z)); pyramid(m,hw*2-.2,hw*2-.2,0,hw*1.5) if tiers[-1][5]==4 else m.lathe([(hw*1.02,0),(.05,hw*1.7)],8,caps=False,a0=math.pi/8,angle=20); m.surf('ashlar',T); m.lathe([(.18,0),(.10,.25),(.2,.5),(.02,.8)],8,(0,hw*1.5 if tiers[-1][5]==4 else hw*1.65,0)); m.pop()
        for a in(-1,1):
            for b in(-1,1): m.surf('ashlar',T); m.lathe([(.26,0),(.18,.35),(.24,.42),(.02,1.25)],4,(x+a*(tiers[0][2]-.35),tiers[0][1]+.3,z+b*(tiers[0][2]-.35)),(0,math.pi/4,0)) if tiers[-1][2]<tiers[0][2]-.3 else None
@land
def concepcion():
    m=new('concepcion'); lt=LITE[0]; S=MS(131); T=stains(PALE,.13,.5,132,.1); W=17.4; zf=17.; tw=5.4; H=9.4
    plinth(m,rect(W+3,zf+17.5,0,-.2),-4.,.18,0xb4a688,'ashlar',0xc2b28e); m.push((0,.18,0)); g=W/2-tw
    m.push((0,0,zf-.7)); m.surf('rubble',S); hs=[dict(p=[(-1.15,0),(1.15,0),(1.15,2.5),(.72,3.35),(-.72,3.35),(-1.15,2.5)],d=.9,fill='door',col=0x6a4a2c,rev=0xd2be94),dict(p=arch(0,5.9,1.25,1.9,.4),d=.7,fill='glass',room=(HOME,5),frame=0x5a3a22,bars=(2,3),rev=0xd2be94)]; wall(m,[(-g,0),(g,0),(g,H),(1.6,H+.5),(0,H+1.5),(-1.6,H+.5),(-g,H)],hs); m.surf('ashlar',T)
    for s in(-1,1): column(m,s*1.75,.16,0,3.7,.22,'corinth'); m.slab(min(s*1.2,s*2.1),max(s*1.2,s*2.1),3.7,4.0,0,.34,.03)
    m.slab(-2.2,2.2,3.9,4.15,0,.36,.03); [within(m,(s*1.1,4.95,.05),(0,0,-s*.60),lambda: m.slab(-1.4,1.4,-.1,.18,0,.30,.02)) for s in(-1,1)]; m.ball(.42,(0,4.75,.1),10,6,(1,1.1,.4)) if not lt else None; trim(m,hs[1]['p'],.2,.12); m.slab(-g,g,H-.1,H+.2,-.4,.25,.03); cross(m,0,H+1.5,0,1.1,0x4a4238); plaster(m,-g+.2,g-.2,4.8,8.8,0,3,avoid=((0,6.8),(0,4.6))); m.pop(); door_at(m,0,zf-.7,2.0,3.0,0,'church')
    for s in(-1,1):
        mtower(m,s*(W/2-tw/2),zf-tw/2,tw,0,S,T,[(0,9.6,tw/2,0,0,4),(9.9,14.1,tw/2-.5,1.25,2.7,4)],133)
        for y in(2.6,6.2): m.push((s*(W/2-tw/2),0,zf)); m.surf('ashlar',T); q=arch(0,y,.8,1.25,.12); m.col(0x3a322a); flat(m,q,.02); m.surf('ashlar',T); trim(m,q,.16,.08); m.pop()
        m.push((s*(W/2-tw/2),0,zf)); plaster(m,-tw/2+.2,tw/2-.2,.8,9.,0,10+s,0xd6bd8e,14,((0,3.2),(0,6.8))); m.pop(); sol(m,s*(W/2-tw/2)-tw/2,s*(W/2-tw/2)+tw/2,zf-tw,zf,0,9)
    # nave, crossing, dome, apse
    hw=4.7; zt1,zt0=-3.6,-11.2; zb=-15.8; out=[(-hw,zf-tw),(-hw,zt1),(-8.3,zt1),(-8.3,zt0),(-hw,zt0),(-hw,zb),(hw,zb),(hw,zt0),(8.3,zt0),(8.3,zt1),(hw,zt1),(hw,zf-tw)]; Q=ccw(out)
    for i in range(12):
        a,b_=Q[i],Q[(i+1)%12]
        if a[1]>zf-tw-.1 and b_[1]>zf-tw-.1: continue
        L_=edge(m,Q,i); m.surf('rubble',S); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,8.8),(-L_/2,8.8)],[dict(p=arch(q,5.0,.9,1.7,.45),d=.8,fill='glass',room=(HOME,4),frame=0x5a3a22,bars=(2,3),rev=0xd2be94) for q in((-L_/4,L_/4) if L_>12 else (0,))] if L_>5 else []); plaster(m,-L_/2+.3,L_/2-.3,.6,8,0,20+i,n=5); m.pop()
    m.surf('ashlar',T); molding(m,Q,8.8,[(0,-.15),(.25,0),(.25,.3),(-.6,.3)]); m.surf('stucco',0xcabb96); lid(m,Q,8.9); m.surf('stucco',S)
    def vault(w,z0,z1,h=1.5,y=8.9):
        k=5 if lt else 10; p=[(-w/2*math.cos(math.pi*j/k),y+h*math.sin(math.pi*j/k)) for j in range(k+1)]
        for j in range(k): a,b_=p[j],p[j+1]; m.quad((a[0],a[1],z1),(b_[0],b_[1],z1),(b_[0],b_[1],z0),(a[0],a[1],z0))
        flat(m,p,z1); within(m,(0,0,z0),(0,math.pi,0),lambda: flat(m,[(-q[0],q[1]) for q in p][::-1]))
    vault(7.8,zt1+.5,zf-tw-.2); vault(7.8,zb+.5,zt0); zc=(zt0+zt1)/2; m.surf('ashlar',S); m.lathe([(4.25,8.8),(4.25,11.4),(4.5,11.5),(4.5,11.8),(4.0,11.9)],8,(0,0,zc),caps=False,a0=math.pi/8,angle=20); m.surf('stucco',stains(0xd8c8a2,.12,.5,139)); dome(m,4.0,0,11.8,zc,.78,8 if lt else 20); m.surf('ashlar',T); m.lathe([(.75,14.7),(.75,16.1),(.95,16.2),(.9,16.4),(.5,16.9),(.03,17.4)],8,(0,0,zc)); cross(m,0,17.3,zc,1.0,0x3a3632)
    sol(m,-hw,hw,zb,zf-tw,0,8.8); sol(m,-8.3,8.3,zt0,zt1,0,8.8); sol(m,-g,g,zf-1.6,zf-.7,0,9)
    # the convento: rooms behind a gallery of arches, on the south side
    m.push((17.6,0,5.4)); w,d,h=18.2,9.6,4.3; plinth(m,rect(w+.8,d+.8),-4,.0,0xb4a688,'ashlar',0xb9a884); Pq=ccw(rect(w,d))
    for i in range(4):
        L_=edge(m,Pq,i); fr=Pq[i][1]>d/2-.1 and Pq[(i+1)%4][1]>d/2-.1; nb=4; hs=[dict(p=arch(-L_/2+(k+.5)*L_/nb,0,2.7,3.2,1.2),d=.8,fill=None,open=1,rev=0xcab68e) for k in range(nb)] if fr else [dict(p=arch(0,1.4,.9,1.3,.15),d=.6,fill=0x3a322a,rev=0xcab68e)]; m.surf('rubble',S); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs); plaster(m,-L_/2,L_/2,3.4,4.2,0,60+i,n=3); m.pop()
    m.surf('ashlar',T); molding(m,Pq,h,[(0,-.05),(.12,0),(.12,.18),(-.6,.18),(-.6,-.4)]); m.surf('stucco',0xbfae88); lid(m,Pq,h-.3); m.surf('stucco',MS(66)); m.quad((-w/2+.5,0,d/2-3.2),(w/2-.5,0,d/2-3.2),(w/2-.5,h-.4,d/2-3.2),(-w/2+.5,h-.4,d/2-3.2)); m.surf('stucco',0x9f9070); m.quad((-w/2,h-.42,d/2-3.2),(w/2,h-.42,d/2-3.2),(w/2,h-.42,d/2),(-w/2,h-.42,d/2)); m.surf('ashlar',0xb0a07c); m.quad((-w/2,.03,d/2),(w/2,.03,d/2),(w/2,.03,d/2-3.2),(-w/2,.03,d/2-3.2),uv=((0,0),(7,0),(7,1.3),(0,1.3)))
    if not lt: [m.col(0x5a3a22) or None for _ in ()]; m.col(0x5a3a22); [m.slab(x-.55,x+.55,0,2.3,d/2-3.22,d/2-3.12) for x in(-5.4,.4,6.2)]
    for k in range(5): sol(m,-w/2+k*w/4-.7 if k else -w/2,-w/2+k*w/4+.7 if k<4 else w/2,d/2-.8,d/2,0,4)
    sol(m,-w/2,w/2,-d/2,d/2-3.2,0,4); m.pop()
    for x,z,k in((-14,10,1.2),(26,15,1.1),(-13,-9,.9),(20,-9,1.2)): prop(m,'tree_liveoak%d'%(1+int(abs(x))%3),x,z,x,k)
    prop(m,'prop_bench',-7,zf+4,.1); m.pop(); finish(m,reach=2.4)
def quarters(name,w,d,h=3.1,seed=0):      # a stretch of the mission's outer wall: rooms in a row, doors to the court, flat roof on beams
    m=new(name); lt=LITE[0]; S=MS(140+seed); T=stains(PALE,.13,.5,141,.1); nb=max(1,round(w/8.5)); plinth(m,rect(w+.4,d+.4),-3.,.05,0xb0a284,'rubble',0xb0a284); hs=[]
    for k in range(nb):
        x=-w/2+(k+.5)*w/nb; hs+=[dict(p=arch(x-1.2,0,1.05,2.05,.1,n=3),d=.55,fill='door',leaf=1,col=0x6a4a2c,rev=0xcab68e),dict(p=arch(x+1.5,1.1,.7,.8,0),d=.5,fill=0x2e2822,rev=0xcab68e)]
    m.push((0,0,d/2)); m.surf('rubble',S); wall(m,[(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)],hs); m.pop(); m.push((0,0,-d/2),(0,math.pi,0)); m.surf('rubble',S); wall(m,[(-w/2,0),(w/2,0),(w/2,h+.9),(-w/2,h+.9)],[]); m.pop()
    for s_ in(-1,1): m.push((s_*w/2,0,0),(0,s_*math.pi/2,0)); m.surf('rubble',S); wall(m,[(-d/2,0),(d/2,0),(d/2,h+(.9 if s_>0 else 0)),(-d/2,h+(0 if s_>0 else .9))],[]); m.pop()
    m.surf('stucco',0xbfae88); m.quad((-w/2,h,d/2),(w/2,h,d/2),(w/2,h+.02,-d/2),(-w/2,h+.02,-d/2),uv=((0,0),(w/2,0),(w/2,d/2),(0,d/2))); m.surf('rubble',S); m.quad((w/2,h,-d/2+.02),(-w/2,h,-d/2+.02),(-w/2,h+.9,-d/2+.02),(w/2,h+.9,-d/2+.02)[::1]) if False else None
    m.surf('rubble',S); m.quad((-w/2,h,-d/2+.02),(w/2,h,-d/2+.02),(w/2,h+.9,-d/2+.02),(-w/2,h+.9,-d/2+.02),uv=((0,0),(w/3,0),(w/3,.3),(0,.3)))
    if not lt: m.col(0x6a4e32); [m.cyl(.075,.5,(-w/2+.8+k*1.25,h-.22,d/2-.05),n=6,r=(math.pi/2,0,0)) for k in range(int((w-1)/1.25))]
    sol(m,-w/2,w/2,-d/2,d/2,0,h); finish(m,reach=1.8)
@land
def quarters_long(): quarters('quarters_long',34.4,4.7,seed=1)
@land
def quarters_short(): quarters('quarters_short',17.,5.2,seed=2)
@land
def granary():      # long, with a round vault and leaning buttresses
    m=new('granary'); lt=LITE[0]; S=MS(145); T=stains(PALE,.13,.5,146,.1); w,d,h=34.,9.2,4.4; plinth(m,rect(w+.6,d+.6),-3.,.08,0xb0a284,'rubble',0xb8aa88)
    for r,q in((0,d/2),(math.pi,d/2)): m.push((0,0,0),(0,r,0)); m.push((0,0,q)); m.surf('rubble',S); wall(m,[(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)],[dict(p=arch(0,0,2.0,3.0,.9),d=.7,fill='door',col=0x6a4a2c,rev=0xcab68e)]+[dict(p=arch(x,2.6,.6,.8,0),d=.6,fill=0x2e2822,rev=0xcab68e) for x in(-12,-6,6,12)]); m.pop(); m.pop()
    k=6 if lt else 14; p=[(-d/2*math.cos(math.pi*j/k),h+3.0*math.sin(math.pi*j/k)) for j in range(k+1)]; m.surf('stucco',stains(0xd6c69e,.14,.4,147))
    for j in range(k): a,b_=p[j],p[j+1]; m.quad((w/2,a[1],-a[0]),(w/2,b_[1],-b_[0]),(-w/2,b_[1],-b_[0]),(-w/2,a[1],-a[0]),uv=((w/2,j*.5),(w/2,j*.5+.5),(0,j*.5+.5),(0,j*.5)))
    for s_ in(-1,1): m.push((s_*w/2,0,0),(0,s_*math.pi/2,0)); m.surf('rubble',S); wall(m,[(-d/2,0),(d/2,0)]+[(-q[0],q[1]) for q in p],[dict(p=arch(0,3.6,.9,1.2,.45),d=.6,fill=0x2e2822,rev=0xcab68e)]); m.pop()
    for x in(-14.5,-8.7,-2.9,2.9,8.7,14.5):
        for s_ in(-1,1): m.surf('rubble',S); z0,z1=s_*d/2,s_*(d/2+2.6); m.mesh([(x-.55,0,z0),(x-.55,0,z1),(x-.55,.9,z1),(x-.55,h+.4,z0),(x+.55,0,z0),(x+.55,0,z1),(x+.55,.9,z1),(x+.55,h+.4,z0)],[(0,1,2,3),(7,6,5,4),(1,5,6,2),(2,6,7,3)]) if abs(x)>2.5 else None
    sol(m,-w/2,w/2,-d/2,d/2,0,h+1); finish(m,reach=2.)
@land
def sanjose():
    m=new('sanjose'); lt=LITE[0]; S=MS(151); T=stains(PALE,.13,.5,152,.1); W=18.; zf=14.6; H=10.6
    plinth(m,rect(W+3,32,0,-.2),-4.,.18,0xb4a688,'ashlar',0xc2b28e); m.push((0,.18,0))
    # the front: a tower at the right, a plain base for the one never built at the left, between them the carved door
    tx=6.1; tw=5.8; gx=-1.6; g=4.4; m.push((0,0,zf-.6)); m.surf('rubble',S); hs=[dict(p=arch(gx,0,2.2,3.9,.9),d=.9,fill='door',col=0x6a3f24,rev=0xd2be94),dict(p=ring(gx,7.7,.95,16,1.25),d=.6,fill='glass',room=(HOME,6),frame=0x5a3a22,bars=(2,2),rev=0xd2be94)]; wall(m,[(-W/2,0),(tx-tw/2,0),(tx-tw/2,H),(gx+3.9,H),(gx+2.6,H+.9),(gx,H+1.4),(gx-2.6,H+.9),(gx-3.9,H),(-W/2,H)],hs); m.surf('ashlar',T)
    if not lt:
        for s in(-1,1):
            for q,k in((1.75,1),(3.05,0)): column(m,gx+s*q,.22,.7,3.6,.19,'corinth'); m.slab(gx+s*q-.33,gx+s*q+.33,0,.7,0,.5,.03); column(m,gx+s*q*.92,.18,5.3,3.4,.15,'corinth')
            m.col(0xe6d4ac); 
            for y0,h_ in((1.25,1.75),(5.9,1.6)): x=gx+s*2.4*(1 if y0<3 else .92); m.lathe([(.30,0),(.24,.4*h_),(.17,.62*h_),(.23,.78*h_),(.08,.86*h_)],8,(x,y0,.30)); m.ball(.125,(x,y0+.93*h_,.30),7,5,(1,1.2,1)); m.surf('ashlar',T); trim(m,arch(x,y0-.1,.7,h_+.4,.35),.10,.12); m.slab(x-.42,x+.42,y0-.3,y0-.08,0,.45,.02); m.col(0xe6d4ac)
            for k in range(26):
                r=rnd('c',s,k); y=.9+r.random()*8.4; x=gx+s*(1.35+r.random()*2.1); m.ball(.10+.09*r.random(),(x,y,.04),6,4,(1.2,1,.6))
        m.col(0xe6d4ac); [m.ball(.13,(gx+math.cos(math.pi*k/14)*1.5,3.0+math.sin(math.pi*k/14)*1.35,.12),6,4,(1,1,.6)) for k in range(15)]; [m.ball(.14,(gx+math.cos(TAU*k/16)*1.32,7.7+math.sin(TAU*k/16)*1.62,.10),6,4,(1,1,.6)) for k in range(16)]
        m.lathe([(.30,0),(.26,.5),(.18,1.0),(.24,1.35),(.08,1.5)],8,(gx,4.35,.32)); m.ball(.14,(gx,5.98,.32),7,5)
    m.surf('ashlar',T); trim(m,hs[0]['p'],.3,.16,0,True); trim(m,hs[1]['p'],.28,.18); m.slab(gx-3.6,gx+3.6,4.3,4.62,0,.52,.03); m.slab(gx-3.4,gx+3.4,9.3,9.65,0,.45,.03); m.slab(-W/2-.1,tx-tw/2,H-.05,H+.22,-.5,.25,.03) if False else None; cross(m,gx,H+1.4,0,1.3,0x3a3632); m.pop(); door_at(m,gx,zf-.6,2.0,3.4,0,'church')
    mtower(m,tx,zf-tw/2,tw,0,S,T,[(0,10.6,tw/2,0,0,4),(10.9,15.4,tw/2-.45,1.2,2.8,8),(15.7,18.9,tw/2-.95,.9,1.9,8)],153)
    if not lt: m.push((tx,0,zf)); [flat(m.col(0x2e2822) and m,arch(0,y,.7,1.1,.1),.02) for y in(3.0,7.2)]; m.surf('ashlar',T); [trim(m,arch(0,y,.7,1.1,.1),.14,.08) for y in(3.0,7.2)]; m.pop()
    m.push((-W/2+2.6,0,zf-2.4)); m.pop()
    # body with a high dome, the sacristy with its rose window on the south side
    hw=5.2; zb=-14.4; Q=ccw([(-W/2,zf-.6),(-W/2,zf-5.4),(-hw-.9,zf-5.4),(-hw-.9,zb),(hw,zb),(hw,zf-tw),(tx-tw/2,zf-tw),(tx-tw/2,zf-.6)])
    for i in range(len(Q)):
        a,b_=Q[i],Q[(i+1)%len(Q)]
        if a[1]>zf-.7 and b_[1]>zf-.7: continue
        L_=edge(m,Q,i); m.surf('rubble',S); hh=H; wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hh),(-L_/2,hh)],[dict(p=arch(q,6.4,1.0,1.9,.5),d=.8,fill='glass',room=(HOME,5),frame=0x5a3a22,bars=(2,3),rev=0xd2be94) for q in((-L_/4,L_/4) if L_>12 else ())]); plaster(m,-L_/2+.3,L_/2-.3,.6,H-1,0,70+i,n=5) if L_>5 else None; m.pop()
    m.surf('ashlar',T); molding(m,Q,H,[(0,-.15),(.25,0),(.25,.3),(-.6,.3),(-.6,-.2)]); m.surf('stucco',0xcabb96); lid(m,Q,H+.05); zc=-6.2; xc=-.35; m.surf('ashlar',S); m.lathe([(5.0,H),(5.0,H+2.4),(5.25,H+2.5),(5.25,H+2.85),(4.8,H+2.95)],8 if lt else 24,(xc,0,zc),caps=False); m.surf('stucco',stains(0xddcda6,.12,.5,159)); dome(m,4.75,xc,H+2.9,zc,.86,8 if lt else 24); m.surf('ashlar',T); m.lathe([(.85,H+6.8),(.85,H+8.6),(1.05,H+8.7),(1.0,H+8.9),(.55,H+9.6),(.03,H+10.1)],8,(xc,0,zc)); cross(m,xc,H+10,zc,1.1,0x3a3632)
    k=5 if lt else 10; p=[(-4.6*math.cos(math.pi*j/k)+xc,H+1.5*math.sin(math.pi*j/k)) for j in range(k+1)]; m.surf('stucco',S)
    for j in range(k): a,b_=p[j],p[j+1]; m.quad((a[0],a[1],zf-6.5),(b_[0],b_[1],zf-6.5),(b_[0],b_[1],zc),(a[0],a[1],zc))
    flat(m,p,zf-6.5)
    m.push((hw+1.9,0,-4.6)); Pq=ccw(rect(3.9,13.6)); h=6.0
    for i in range(4):
        L_=edge(m,Pq,i); fr=L_>10 and Pq[i][0]>0 and Pq[(i+1)%4][0]>0; m.surf('rubble',S); hs=[dict(p=arch(-1.2,1.9,1.5,2.3,.62),d=.6,fill='glass',room=(HOME,1),frame=0x3a3632,bars=(4,6),rev=0xd2be94),dict(p=arch(3.6,0,1.1,2.4,.3),d=.6,fill='door',leaf=1,col=0x6a4a2c,rev=0xd2be94)] if fr else []; wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs)
        if fr:
            m.surf('ashlar',T); trim(m,hs[0]['p'],.26,.14); trim(m,hs[1]['p'],.2,.08,0,True)
            if not lt: m.col(0xe6d4ac); [m.ball(.17,(-1.2+math.cos(t)*1.12,3.05+math.sin(t)*1.55,.10),7,4,(1,1,.55)) for t in [TAU*q/18 for q in range(18)]]; [m.ball(.11,(-1.2+math.cos(t)*1.42,3.05+math.sin(t)*1.85,.06),6,4,(1.5,.8,.5)) for t in [TAU*(q+.5)/18 for q in range(18)]]; m.lathe([(.5,0),(.62,.12),(.2,.6),(.02,.75)],8,(-1.2,4.75,.1))
        m.pop()
    m.surf('ashlar',T); molding(m,Pq,h,[(0,-.1),(.2,0),(.2,.25),(-.5,.25),(-.5,-.2)]); m.surf('stucco',0xcabb96); lid(m,Pq,h); [dome(m,1.5,0,h,z,.7,8 if lt else 16) for z in(-4.4,0,4.4)]; m.pop()
    sol(m,-W/2,W/2-.4,zb,zf-.6,0,10)
    # ruins of the convento behind: two rows of arches open to the sky
    m.push((-12.5,0,-27.)); 
    for q,z in enumerate((0,-7.)):
        n=7; bay=3.5; w=n*bay; m.surf('rubble',S); top=[(w/2-j*w/14,(6.6 if q else 4.4)+(.5*math.sin(j*1.9+q)+(.9 if (j+q)%5==0 else 0))) for j in range(15)]
        for zz,r in((z+.35,0),(z-.35,math.pi)): m.push((0,0,zz),(0,r,0)); wall(m,[(-w/2,-1.),(w/2,-1.)]+(top if r==0 else [(-x,y) for x,y in top[::-1]]),[dict(p=arch(-w/2+(k+.5)*bay,0,2.2,3.0,1.1),d=.7 if r==0 else .001,fill=None,open=1,rev=0xcab68e) for k in range(n)]+([dict(p=arch(-w/2+(k+.5)*bay,4.1,1.8,1.7,.8),d=.7 if r==0 else .001,fill=None,rev=0xcab68e) for k in range(n)] if q else [])); m.pop()
        m.surf('stucco',S); [m.quad((top[j+1][0],top[j+1][1],z+.35),(top[j][0],top[j][1],z+.35),(top[j][0],top[j][1],z-.35),(top[j+1][0],top[j+1][1],z-.35)) for j in range(14)]; [sol(m,-w/2+k*bay-.65,-w/2+k*bay+.65,z-.4,z+.4,0,4) for k in range(n+1)]
    m.pop()
    for (id_,x,z,y) in(('bld_quarters_long',36.5,71.6,0),('bld_quarters_long',71.2,70.8,0),('bld_quarters_long',106.,69.6,0),('bld_quarters_long',140.8,68.6,0),('bld_granary',-6.9,75.5,0),('bld_quarters_short',-22.2,38,math.pi/2),('bld_quarters_long',-20.4,12.6,math.pi/2),('bld_quarters_long',158.8,38,-math.pi/2),('bld_quarters_long',158.4,2.6,-math.pi/2),('bld_quarters_long',158.,-33,-math.pi/2),('bld_quarters_short',157.,-60,-math.pi/2),('bld_quarters_long',40,-70,math.pi),('bld_quarters_long',75,-70,math.pi),('bld_quarters_short',148,-73,math.pi)): prop(m,id_,x,z,y+(math.pi if y==0 else 0))
    for x,z,k in((20,34,1.3),(60,20,1.2),(90,-20,1.3),(30,-34,1.1),(110,30,1.1),(-16,54,1.0),(130,-40,1.2)): prop(m,'tree_liveoak%d'%(1+int(abs(x))%3),x,z,x,k)
    m.pop(); finish(m,reach=2.4)
@land
def sanjuan():
    m=new('sanjuan'); lt=LITE[0]; WH=stains(0xf6efe0,.07,.35,161,.16,0,.10); T=stains(0xeadfc8,.10,.5,162,.1); W,D,H=23.,8.4,5.3; bx=6.4
    plinth(m,rect(W+1.6,D+3.,0,.5),-3.,.12,0xb4a688,'ashlar',0xc2b28e); m.push((0,.12,0)); m.push((0,0,D/2)); m.surf('stucco',WH)
    hs=[dict(p=arch(bx,0,1.7,2.9,.85),d=.8,fill='door',col=0x5a3a22,rev=0xeee4d0)]+[dict(p=arch(x,2.1,.8,1.5,.4),d=.6,fill='glass',room=(HOME,1),frame=0x5a3a22,bars=(2,2),rev=0xeee4d0) for x in(-8.6,-4.0,.6)]
    bell=[dict(p=arch(bx+s*1.05,6.1,1.15,1.9,.57),d=.6,fill=None,rev=0xeee4d0) for s in(-1,1)]+[dict(p=arch(bx,8.95,1.05,1.7,.52),d=.6,fill=None,rev=0xeee4d0)]
    out=[(-W/2,0),(W/2,0),(W/2,H),(bx+2.7,H),(bx+2.7,8.4),(bx+2.1,8.7),(bx+1.35,8.75),(bx+1.35,11.0),(bx+.9,11.5),(bx,11.9),(bx-.9,11.5),(bx-1.35,11.0),(bx-1.35,8.75),(bx-2.1,8.7),(bx-2.7,8.4),(bx-2.7,H),(-W/2,H)]
    wall(m,out,hs+bell); m.push((0,0,-.6),(0,math.pi,0)); m.surf('stucco',WH); wall(m,[(-x,y) for x,y in out[3:16]][::-1],[dict(p=[(-x,y) for x,y in h['p']],d=.001,fill=None) for h in bell]); m.pop()
    P=out[3:16]
    for i in range(len(P)-1): a,b_=P[i],P[i+1]; m.surf('stucco',T); m.quad((a[0],a[1],0),(a[0],a[1],-.6),(b_[0],b_[1],-.6),(b_[0],b_[1],0))
    if not lt:
        for h in bell: x=sum(q[0] for q in h['p'][:2])/2; y=h['p'][0][1]; m.col(0x7a6632); B_=[(.38,0),(.25,.18),(.22,.42),(.15,.60),(.02,.62)]; m.lathe(B_,10,(x,y+.55,-.3),caps=False); m.col(0x3e3418); m.lathe([(r*.93,h_-.02) for r,h_ in B_[::-1]],10,(x,y+.57,-.3),caps=False); m.col(WOOD); m.box((1.2,.10,.10),(x,y+1.25,-.3))
        m.surf('stucco',T); trim(m,hs[0]['p'],.2,.07,0,True); [trim(m,h['p'],.14,.06) for h in hs[1:]]; m.slab(bx-2.85,bx+2.85,H-.1,H+.16,-.7,.14,.02); m.slab(bx-2.85,bx+2.85,8.62,8.80,-.7,.12,.02)
        for x in(-10.6,-6.3,-1.7,2.6): m.surf('stucco',WH); m.mesh([(x-.45,0,0),(x+.45,0,0),(x+.45,0,1.1),(x-.45,0,1.1),(x-.45,4.2,0),(x+.45,4.2,0)],[(0,3,4),(1,5,2),(3,2,5,4)])
    cross(m,bx,11.85,-.3,1.3,0x2e2a26); m.pop(); door_at(m,bx,D/2,1.6,2.6,0,'church')
    m.push((0,0,-D/2),(0,math.pi,0)); m.surf('stucco',WH); wall(m,[(-W/2,0),(W/2,0),(W/2,H),(-W/2,H)],[dict(p=arch(x,2.1,.8,1.5,.4),d=.6,fill='glass',room=(HOME,1),frame=0x5a3a22,bars=(2,2),rev=0xeee4d0) for x in(-6,0,6)]); m.pop()
    for s in(-1,1): m.push((s*W/2,0,0),(0,s*math.pi/2,0)); m.surf('stucco',WH); wall(m,[(-D/2,0),(D/2,0),(D/2,H),(0,H+1.3),(-D/2,H)],[]); m.pop()
    m.surf('tileroof',0xa8603c); m.push((0,0,0),(0,math.pi/2,0)); gable(m,D,W,H,1.3,.3,ends=0x8a6a48); m.pop(); sol(m,-W/2,W/2,-D/2,D/2,0,H)
    for x,z,k in((-15,5,1.2),(15,-3,1.0),(-6,12,.8)): prop(m,'tree_liveoak%d'%(1+int(abs(x))%3),x,z,x,k)
    prop(m,'prop_bench',-2,D/2+3.4,0); m.pop(); finish(m,reach=2.)
@land
def espada():
    m=new('espada'); lt=LITE[0]; S=MS(171); T=stains(PALE,.13,.5,172,.1); W,Ln,H=8.6,21.,6.3; zf=9.5
    plinth(m,rect(W+7.5,Ln+3,0,-1.),-3.,.15,0xb4a688,'ashlar',0xc2b28e); m.push((0,.15,0)); m.push((0,0,zf)); m.surf('rubble',S)
    door=[(-.95,0),(.95,0),(.95,2.05),(1.28,2.05),(1.32,2.5),(1.02,2.95),(.62,3.05),(.45,3.42),(0,3.62),(-.45,3.42),(-.62,3.05),(-1.02,2.95),(-1.32,2.5),(-1.28,2.05),(-.95,2.05)]
    hs=[dict(p=door,d=.8,fill='door',col=0x5a3a22,rev=0xd2be94)]; bell=[dict(p=arch(s*1.25,6.7,1.25,2.0,.62),d=.65,fill=None,rev=0xd2be94) for s in(-1,1)]+[dict(p=arch(0,9.7,1.1,1.8,.55),d=.65,fill=None,rev=0xd2be94)]
    out=[(-W/2,0),(W/2,0),(W/2,H),(W/2-.9,H+.1),(2.7,H+.5),(2.7,9.1),(2.2,9.5),(1.35,9.55),(1.35,11.6),(.8,12.1),(0,12.4),(-.8,12.1),(-1.35,11.6),(-1.35,9.55),(-2.2,9.5),(-2.7,9.1),(-2.7,H+.5),(-W/2+.9,H+.1),(-W/2,H)]
    wall(m,out,hs+bell); m.push((0,0,-.65),(0,math.pi,0)); m.surf('rubble',S); wall(m,[(-x,y) for x,y in out[2:]][::-1],[dict(p=[(-x,y) for x,y in h['p']],d=.001,fill=None) for h in bell]); m.pop(); P=out[2:]
    for i in range(len(P)-1): a,b_=P[i],P[i+1]; m.surf('ashlar',T); m.quad((a[0]*1.0,a[1],.05),(a[0],a[1],-.7),(b_[0],b_[1],-.7),(b_[0],b_[1],.05))
    if not lt:
        for h in bell: x=sum(q[0] for q in h['p'][:2])/2; y=h['p'][0][1]; m.col(0x7a6632); B_=[(.42,0),(.27,.18),(.24,.44),(.16,.64),(.02,.66)]; m.lathe(B_,10,(x,y+.55,-.32),caps=False); m.col(0x3e3418); m.lathe([(r*.93,h_-.02) for r,h_ in B_[::-1]],10,(x,y+.57,-.32),caps=False); m.col(WOOD); m.box((1.3,.10,.10),(x,y+1.3,-.32))
        m.surf('ashlar',T); trim(m,door,.42,.12,0,True); m.slab(-2.9,2.9,H+.35,H+.6,-.75,.16,.02); m.slab(-2.9,2.9,9.42,9.62,-.75,.14,.02); plaster(m,-W/2+.3,W/2-.3,.6,5.9,0,5,n=6,avoid=((0,2.),(0,3.4)))
        m.surf('ashlar',T); trim(m,arch(-2.9,3.6,.6,.9,.3),.12,.08); m.col(0x2e2822); flat(m,arch(-2.9,3.6,.6,.9,.3),.02)
    m.col(0x2e2a26); m.box((.06,1.7,.06),(0,13.2,-.3)); m.box((.9,.06,.06),(0,13.5,-.3)); cross(m,3.3,.3,1.3,2.6,0x4a3626,.16); m.pop(); door_at(m,0,zf,1.8,2.6,0,'church')
    Q=ccw([(-W/2,zf-.01),(-W/2,-2.),(-W/2-3.,-2.),(-W/2-3.,-7.4),(-W/2,-7.4),(-W/2,zf-Ln),(W/2,zf-Ln),(W/2,-7.4),(W/2+3,-7.4),(W/2+3,-2.),(W/2,-2.),(W/2,zf-.01)])
    for i in range(12):
        a,b_=Q[i],Q[(i+1)%12]
        if a[1]>zf-.1 and b_[1]>zf-.1: continue
        L_=edge(m,Q,i); m.surf('rubble',S); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H-.3),(-L_/2,H-.3)],[dict(p=arch(0,2.7,.8,1.3,.4),d=.6,fill='glass',room=(HOME,1.6),frame=0x5a3a22,bars=(2,2),rev=0xd2be94)] if L_>5 else []); m.pop()
    m.surf('ashlar',T); molding(m,Q,H-.3,[(0,-.05),(.14,0),(.14,.2),(-.6,.2),(-.6,-.4)]); m.surf('stucco',0xcabb96); lid(m,Q,H-.6); sol(m,-W/2,W/2,zf-Ln,zf,0,H); sol(m,-W/2-3,W/2+3,-7.4,-2,0,H)
    def low(x0,z0,x1,z1,h=1.7,t=.6):
        L_=math.hypot(x1-x0,z1-z0)+t; m.push(((x0+x1)/2,0,(z0+z1)/2),(0,math.atan2(-(z1-z0),x1-x0),0)); top=[(L_/2-j*L_/10,h+.45*math.sin(j*2.3+x0)*(.6 if j%3 else 1)) for j in range(11)]; m.surf('rubble',S)
        for r in(0,math.pi): m.push((0,0,0),(0,r,0)); wall(m,[(-L_/2,-1.5),(L_/2,-1.5)]+(top if r==0 else [(-x,y) for x,y in top[::-1]]),[],t/2); m.pop()
        m.surf('stucco',S); [m.quad((top[j+1][0],top[j+1][1],t/2),(top[j][0],top[j][1],t/2),(top[j][0],top[j][1],-t/2),(top[j+1][0],top[j+1][1],-t/2)) for j in range(10)]; sol(m,-L_/2,L_/2,-t/2,t/2,0,h); m.pop()
    low(-5,8,-13.4,8); low(-13.4,8,-13.4,-13); low(-13.4,-13,-4.4,-13); low(5,8,13.4,8); low(13.4,8,13.4,-6)
    for x,z,k in((-9,12.5,.9),(10,-10,1.1),(-9.6,-9,.8)): prop(m,'tree_mesquite1',x,z,x,k)
    m.pop(); finish(m,reach=2.)
# ============================================================ two small ones
@land
def lighthouse():
    m=new('lighthouse'); lt=LITE[0]; WH=stains(0xf2eee4,.06,.6,181,.16); n=8; m.surf('concrete',0xbdb4a4); m.lathe([(3.3,-2.),(3.3,.5),(3.1,.6),(.01,.6)],16 if not lt else 8,caps=False); m.surf('stucco',WH); m.lathe([(2.0,.6),(1.95,1.2),(1.25,8.6)],n,caps=False,a0=math.pi/8,angle=20); m.col(0xc23a30); m.lathe([(1.97,1.2),(1.98,1.9)],n,caps=False,a0=math.pi/8,angle=20); m.lathe([(1.62,4.7),(1.53,5.7)],n,caps=False,a0=math.pi/8,angle=20); m.surf('concrete',0xe6e0d2); m.lathe([(1.2,8.5),(1.75,8.8),(1.75,9.0),(1.0,9.02)],n,caps=False,a0=math.pi/8,angle=20)
    m.col(0x3a4046); [m.box((.05,.8,.05),(math.sin(TAU*k/8+math.pi/8)*1.65,9.4,math.cos(TAU*k/8+math.pi/8)*1.65)) for k in range(8)]; m.tube([(math.sin(TAU*k/16)*1.62,9.8,math.cos(TAU*k/16)*1.62) for k in range(17)],.03,4,caps=False); m.col(0xffe6a0,NIGHT); m.lathe([(.55,9.0),(.55,10.4)],8,caps=False); m.col(0x8fb0c0,GLASS); m.lathe([(.85,9.0),(.85,10.5)],n,caps=False,a0=math.pi/8); m.col(0xc23a30); m.lathe([(1.1,10.5),(.7,11.1),(.12,11.6),(.10,11.9),(.02,12.4)],n,caps=False,a0=math.pi/8)
    m.col(0x5a3a22); m.push((0,.6,1.93),(-.10,0,0)); m.slab(-.45,.45,0,2.0,-.02,.05); m.pop(); lamp(m,0,9.7,0,0xffdf9a,26,1.6); sol(m,-1.9,1.9,-1.9,1.9,0,9); finish(m)
@land
def taj():      # the tower at Randolph: white, a lattice of concrete, a dome of blue and gold tile
    m=new('taj'); lt=LITE[0]; WH=stains(0xf2ead8,.05,.2,191,.08); T=stains(0xe6d8b8,.06,.5,192,.05); m.surf('stucco',WH); plinth(m,rect(41,41),-3.,.12,0xb9b0a0,'concrete',0xcfc6b4,'ashlar'); m.push((0,.12,0)); h=8.6
    out=[(-19,-7),(-7,-7),(-7,-19),(7,-19),(7,-7),(19,-7),(19,7),(7,7),(7,19),(-7,19),(-7,7),(-19,7)]; Q=ccw(out)
    for i in range(12):
        L_=edge(m,Q,i); a,b_=Q[i],Q[(i+1)%12]; end=L_>13; nb=3 if end else 3; bw=L_/nb; front=end and a[1]>18; hs=[]
        for k in range(nb): x=-L_/2+(k+.5)*bw; hs+=[dict(p=arch(x,0 if front else .9,2.0,3.5 if front else 2.6,1.0),d=.5,fill='door' if front and k==1 else 'glass',room=(OFFICE,0),frame=0x4a3a2c,bars=(2,3),col=0x5a3a22,rev=0xe0d4bc),dict(p=arch(x,5.2,1.4,1.9,0),d=.35,fill='glass',room=(OFFICE,4.4),frame=0x4a3a2c,bars=(2,2),rev=0xe0d4bc)]
        m.surf('stucco',WH); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs)
        if not lt: m.surf('ashlar',T); [trim(m,q['p'],.16,.07,0,q['p'][0][1]<.1) for q in hs]; m.slab(-L_/2,L_/2,4.3,4.6,-.1,.16,.02)
        m.pop()
    m.surf('ashlar',T); molding(m,Q,h-.2,[(0,-.1),(.4,.1),(.5,.4),(-.3,.45)]); m.surf('tileroof',TILE)
    for (x,z,w,d,r) in((0,0,14.,38.,0),(0,0,14.,38.,math.pi/2)): m.push((0,0,0),(0,r,0)); m.surf('tileroof',TILE); gable(m,w,d,h+.2,3.2,.7,ends=0xe6d8b8); [within(m,(0,h,s_*19),(0,0 if s_>0 else math.pi,0),lambda: m.surf('stucco',WH),lambda: flat(m,[(-7,0),(7,0),(0,3.4)])) for s_ in(-1,1)]; m.pop()
    P=ccw(rect(11,11)); m.surf('stucco',WH); walls(m,P,h,20.); m.surf('ashlar',T); molding(m,P,20.,[(0,-.3),(.4,0),(.4,.5),(-3.,.6)]); O=ccw(ngon(8,5.6,math.pi/8))
    for i in range(8):
        L_=edge(m,O,i); m.surf('stucco',WH); wall(m,[(-L_/2,20.3),(L_/2,20.3),(L_/2,36.),(-L_/2,36.)],[dict(p=arch(0,22,2.5,12.2,1.25),d=.5,fill=0x3a4a56,rev=0xe0d4bc)])
        if not lt:
            m.col(0xefe6d2)
            for j in range(11): [m.slab(-1.2+q*.6+(.3 if j%2 else 0)-.05,-1.2+q*.6+(.3 if j%2 else 0)+.05,22.1+j*1.02,23.1+j*1.02,-.4,-.3) for q in range(4)]; m.slab(-1.2,1.2,22.05+j*1.02,22.17+j*1.02,-.4,-.28)
            m.surf('ashlar',T); trim(m,arch(0,22,2.5,12.2,1.25),.2,.12)
        m.pop()
    for i in range(4): L_=edge(m,P,i); m.surf('stucco',WH); m.slab(-.0,.0,0,0,0,0) if False else None; wall(m,[(-1.6,h+1.5),(1.6,h+1.5),(1.6,18.6),(-1.6,18.6)],[dict(p=arch(0,h+2,2.0,8.6,1.0),d=.02,fill=0x3a4a56)],.03); m.pop()
    m.surf('ashlar',T); molding(m,O,36.,[(0,-.2),(.4,.1),(.5,.6),(-.4,.7)]); N=24 if not lt else 8; K=8 if not lt else 4; r0=5.3
    for j in range(K):
        a0,a1=math.pi/2*j/K,math.pi/2*(j+1)/K
        for i in range(N):
            c=0x2f62a8 if (i+j)%4<2 else (0xe0ac38 if (i+j)%4==2 else 0x3a8ab8); f=lambda t,a: (math.sin(t)*r0*math.cos(a),36.6+r0*1.05*math.sin(a),math.cos(t)*r0*math.cos(a)); t0,t1=TAU*i/N,TAU*(i+1)/N; m.col(c); m.quad(f(t0,a0),f(t1,a0),f(t1,a1),f(t0,a1))
    m.surf('ashlar',T); m.lathe([(.9,41.9),(.9,43.4),(1.1,43.5),(.5,44.3),(.05,46.5)],8); m.col(0xff5a48,NIGHT); m.ball(.2,(0,46.6,0),6,4); door_at(m,0,19,1.8,3.0,0,'office')
    for k in range(2): sol(m,-19 if k==0 else -7,19 if k==0 else 7,-7 if k==0 else -19,7 if k==0 else 19,0,h)
    for a in(-1,1):
        for b_ in(-1,1): prop(m,'tree_palm1',a*13,b_*13,a,.9); prop(m,'tree_liveoak1',a*25,b_*25,b_,1.)
    m.pop(); finish(m,reach=2.2)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
