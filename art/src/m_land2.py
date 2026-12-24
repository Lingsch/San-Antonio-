# m_land2.py [names]: more landmarks of San Antonio, true to size (the first sixteen are in m_land.py). python3 m_land2.py arena && node pack.mjs bld bld_arena && node landdata.mjs
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from arch import *
L={}
def land(f): L[f.__name__]=f; return f
def new(n): return Land('bld_'+n)
def cham(w,d,c): return [(-w/2+c,-d/2),(w/2-c,-d/2),(w/2,-d/2+c),(w/2,d/2-c),(w/2-c,d/2),(-w/2+c,d/2),(-w/2,d/2-c),(-w/2,-d/2+c)]
# ============================================================ THE ARENA: brick feet, a metal bowl, a roof like the back of an armadillo
@land
def arena():
    m=new('arena'); lt=LITE[0]; W,D=138.,108.; BR=stains(0xb98a64,.10,.05,71,.08); ST=stains(0xe2d2b0,.08,.08,72,.05); PC=stains(0xe6dfd0,.05,.1,73,0); ME=0xb9bfc2; DK=0x3d474c; RED=0x9a2f2a
    P0=cham(W,D,15); P1=cham(W-14,D-14,10); plinth(m,cham(W+34,D+34,24),-6.,.10,0xb6ab98,'concrete',0xc9beaa); m.push((0,.1,0)); hb=11.; H=23.; Q=ccw(P0)
    for i in range(8):
        L_=edge(m,P0,i); mid=(np.array(Q[i])+np.array(Q[(i+1)%8]))/2; ns=abs(mid[1])>D/2-1 and L_>60; ew=abs(mid[0])>W/2-1 and L_>60; front=ns and mid[1]>0
        if front or ns:      # north and south: a hall of glass, 58 m wide, between brick
            g=58.
            for s in(-1,1):
                a,b=sorted((s*g/2,s*L_/2)); m.surf('brick',BR,1.4); wall(m,[(a,0),(b,0),(b,hb),(a,hb)],[dict(p=arch((a+b)/2+q*8.6,1.0,4.6,6.6,0),d=.7,fill='glass',room=(OFFICE,0),frame=DK,bars=(4,3),rev=0xcdb78f) for q in(-1,0,1)]); m.surf('ashlar',ST,1.5); m.slab(a,b,0,1.0,0,.18,.03); m.slab(a,b,8.4,8.9,0,.16,.02)
            glassface(m,(-g/2,0,-3.),(g/2,0,-3.),(g/2,16.4,-3.),(-g/2,16.4,-3.),22 if not lt else 8,5,SHOP,DK,.16,DK,.05,mz=.12)
            m.surf('brick',BR,1.4)
            for s in(-1,1):      # the sides of the recess
                x=s*g/2; A=[(x,0,0),(x,0,-3.2),(x,16.4,-3.2),(x,16.4,0)]; U=[(0,0),(1.7,0),(1.7,8.5),(0,8.5)]; m.quad(*(A if s<0 else A[::-1]),uv=U if s<0 else U[::-1]); B=[(x,hb,-9),(x,hb,0),(x,16.4,0),(x,16.4,-9)]; m.quad(*(B if s>0 else B[::-1]),uv=((0,0),(4.6,0),(4.6,2.8),(0,2.8)) if s>0 else ((0,2.8),(4.6,2.8),(4.6,0),(0,0)))
            m.surf('concrete',PC); [m.cyl(.62,16.4,(x,0,-1.1),n=14 if not lt else 6) for x in np.linspace(-g/2+3,g/2-3,7)]; m.slab(-g/2-3,g/2+3,16.4,18.6,-9,3.6); m.col(0x2f3a40); m.slab(-g/2-3.02,g/2+3.02,16.55,18.45,3.6,3.72); m.col(RED); m.slab(-g/2-3.1,g/2+3.1,18.45,18.8,3.5,3.78); m.surf('concrete',PC); m.slab(-g/2+4,g/2-4,4.2,4.75,-2.4,5.4); m.col(DK); [m.tube([(x,4.6,5.0),(x,11.5,-2.0)],.05,n=4) for x in np.linspace(-g/2+6,g/2-6,8)] if not lt else None
            m.col(0xffe2ac,NIGHT); [m.slab(x-.6,x+.6,4.14,4.2,1.2,3.6) for x in range(-21,22,7)]; [m.slab(x-.5,x+.5,16.34,16.4,-.4,1.4) for x in range(-24,25,8)]
            m.col(0xffffff,SIGN); say(m,'THE ARENA' if front else 'NORTH HALL',(0,17.5,3.76),1.5 if front else 1.2,'block'); [door_at(m,x,-3.,2.4,2.6,0,'arena') for x in(-14,-7,0,7,14)]
        elif ew: bays(m,L_,0,hb,13,2,2.2,1.1,.6,BR,'brick',ST,'ashlar',OFFICE,mull=3,frame=DK,seed=5)
        else:        # the cut corners carry the stairs
            m.surf('brick',BR,1.4); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,hb),(-L_/2,hb)],[dict(p=arch(0,0,5.,4.2,0),d=.8,fill=0x4a5458)])
        m.pop()
    m.surf('ashlar',ST); molding(m,P0,hb,[(0,-.5),(.5,-.2),(.5,.9),(-.5,.9),(-.5,0)]); m.surf('flatroof',0xc9c1b2); lid(m,P0,hb+.02)
    # the bowl: ribs of pale metal leaning out, a belt of glass, a red line
    Q=ccw(P1)
    for i in range(8):
        L_=edge(m,P1,i); nb=max(2,int(L_/6.)); m.surf('seam',ME,1.2); m.quad((-L_/2,hb,0),(L_/2,hb,0),(L_/2+.9,H,2.2),(-L_/2-.9,H,2.2),uv=((0,0),(L_/1.6,0),(L_/1.6,7.5),(0,7.5)))
        m.push((0,0,.08)); glassface(m,(-L_/2+.6,hb+3.4,.64),(L_/2-.6,hb+3.4,.64),(L_/2-.5,hb+5.6,1.02),(-L_/2+.5,hb+5.6,1.02),nb*2,1,OFFICE,DK,.10,DK,.05); m.pop(); m.col(RED); m.quad((-L_/2-.7,H-1.7,2.0),(L_/2+.7,H-1.7,2.0),(L_/2+.75,H-1.0,2.14),(-L_/2-.75,H-1.0,2.14))
        if not lt:
            m.surf('concrete',PC)
            for k in range(nb+1): x=-L_/2+k*L_/nb; m.mesh([(x-.3,hb,0),(x+.3,hb,0),(x+.3,hb,1.3),(x-.3,hb,1.3),(x-.3,H,2.),(x+.3,H,2.),(x+.3,H,3.0),(x-.3,H,3.0)],[(3,2,6,7),(2,1,5,6),(0,3,7,4),(4,7,6,5)])
        m.pop()
    m.surf('concrete',PC); P2=off(ccw(P1),2.2); molding(m,P2,H,[(0,-.3),(1.2,0),(1.2,1.1),(-1.,1.1)])
    # the roof: five shells of metal, each higher than the one before, and the trusses that hold them, outside
    X=W-10.; Zr=(D-10.)/2; h0=H+1.0; rise=12.5; n=5; nz=14 if not lt else 6
    for k in range(n):
        x0,x1=-X/2+k*X/n,-X/2+(k+1)*X/n; up=[0,1.6,2.7,1.6,0][k]; f=lambda t:(Zr*math.cos(t),h0+up*math.sin(t)**.5+rise*math.sin(t)); T=[math.pi*j/nz for j in range(nz+1)]; m.surf('seam',0xc9cdcc if k%2 else 0xd6d8d4,1.6)
        for j in range(nz): (z0,y0),(z1,y1)=f(T[j]),f(T[j+1]); s0,s1=j*Zr*3.1/nz/1.6,(j+1)*Zr*3.1/nz/1.6; m.quad((x0,y0,z0),(x1,y0,z0),(x1,y1,z1),(x0,y1,z1),uv=((x0/1.6,s0),(x1/1.6,s0),(x1/1.6,s1),(x0/1.6,s1)))
        for x,s in((x0,-1),(x1,1)):      # the gable of each shell
            m.surf('seam',0xa9b0b2,1.2); q=[(z,y) for z,y in map(f,T)]
            for j in range(nz): a,b=q[j],q[j+1]; V=[(x,h0,a[0]),(x,h0,b[0]),(x,b[1],b[0]),(x,a[1],a[0])]; m.quad(*(V[::-1] if s<0 else V),uv=((a[0]/2,0),(b[0]/2,0),(b[0]/2,b[1]/2),(a[0]/2,a[1]/2))[::(-1 if s<0 else 1)])
    if not lt:
        for k in range(n+1):
            x=-X/2+k*X/n; up=[0,1.6,2.7,2.7,1.6,0][k]; T=[math.pi*j/16 for j in range(17)]; A=[(x,h0+up+(rise+3.0)*math.sin(t)+.6,(Zr+1.6)*math.cos(t)) for t in T]; B=[(x,h0+up+(rise+.9)*math.sin(t)+.3,(Zr+.6)*math.cos(t)) for t in T]; m.col(0xece8de); m.tube(A,.42,n=6); m.tube(B,.22,n=5); [m.tube([A[j],B[j]],.12,n=4) for j in range(1,16)]; [m.tube([B[j],A[j+1]],.10,n=4) for j in range(1,15)]
    # four towers for the stairs, brick with a slot of glass and a lit crown
    for sx in(-1,1):
        for sz in(-1,1):
            m.push((sx*(W/2-7.6),0,sz*(D/2-7.6)),(0,math.atan2(sx,sz),0)); R=ccw(rect(13,13)); 
            for i in range(4):
                L_=edge(m,R,i); fr=m.M.to_3x3()@Vector((0,0,1)); out=fr.x*sx>.3 or fr.z*sz>.3; m.surf('brick',BR,1.4); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,29),(-L_/2,29)],[dict(p=arch(0,12.4,3.2,14.6,0),d=.6,fill='glass',room=(OFFICE,12),frame=DK,bars=(2,8),rev=0xcdb78f)] if out else []); m.surf('ashlar',ST); [m.slab(-L_/2,L_/2,y,y+.5,0,.14,.02) for y in(10.6,28.2)]; m.pop()
            m.surf('ashlar',ST); molding(m,R,29,[(0,0),(.5,.3),(.5,1.0),(-.4,1.0),(-.4,.2)]); m.surf('flatroof',0xb8b0a2); lid(m,R,29.2); m.col(0xffe9bc,NIGHT); m.box((8,2.2,8),(0,30.3,0)); m.surf('seam',ME); m.box((9.4,.5,9.4),(0,31.7,0)); m.pop(); sol(m,sx*(W/2-7.6)-6.5,sx*(W/2-7.6)+6.5,sz*(D/2-7.6)-6.5,sz*(D/2-7.6)+6.5,0,30)
    # behind: where the trucks back in
    m.push((-W/2+30,0,-D/2),(0,math.pi,0)); m.surf('concrete',PC); m.slab(-16,16,0,1.15,0,3.2); m.col(0x7a8286); [m.slab(x-1.6,x+1.6,1.2,4.4,.05,.15) for x in(-12,-6,0,6,12)]; m.pop()
    sol(m,-W/2,W/2,-D/2+7,D/2-7,0,H+8); sol(m,-W/2+14,W/2-14,-D/2,-D/2+7,0,hb); [sol(m,*sorted((s*29.,s*(W/2-14))),D/2-7,D/2,0,hb) for s in(-1,1)]; sol(m,-29,29,D/2-7,D/2-3,0,16)
    for x in(-26,-13,0,13,26): lamp(m,x,4.0,D/2+2.4,0xffe2ac,11,1.); lamp(m,x,4.0,-D/2-2.4,0xffe2ac,11,.8)
    for i in range(9): a=-60+15*i; prop(m,'tree_liveoak1' if i%2 else 'tree_myrtle1',a,D/2+13,i,1.); prop(m,'prop_lamp_twin',a+7.5,D/2+15.4) if i<8 and i%2 else None
    for s in(-1,1): [prop(m,'tree_elm1',s*(W/2+12),z,z,1.) for z in(-36,-18,0,18,36)]
    prop(m,'prop_flagpole',-8,D/2+11); prop(m,'prop_flagpole',8,D/2+11); m.pop(); finish(m,reach=3.)
# ============================================================ ARNESON RIVER THEATER: the stage on one bank, the seats of stone and grass on the other, the boats between them
@land
def arneson():
    m=new('arneson'); lt=LITE[0]; WH=stains(0xe9dfc8,.07,.12,81,.06); ST=stains(0xcdbb95,.10,.12,82,.05); TILE=0xb5633c; IRON=0x2c2a28; GR=0x7c9a48
    def bell(x,y,z,r): m.col(0x9a7a3a); m.lathe([(r,0),(r*.86,r*.35),(r*.62,r*1.0),(r*.42,r*1.35),(.01,r*1.5)],8 if lt else 14,(x,y,z)); m.col(IRON); m.cyl(.02,r*.6,(x,y+r*1.4,z),n=4)
    # ---- the stage, facing the river (local z- is north; the front looks to +z)
    m.push((0,0,-15.6)); m.surf('ashlar',ST); m.slab(-9,9,-4.6,.55,-5.4,5.6); m.surf('saltillo',0xc58a62); m.quad((-9,.56,5.6),(9,.56,5.6),(9,.56,-5.4),(-9,.56,-5.4),uv=((-5,3.1),(5,3.1),(5,-3),(-5,-3))); m.surf('ashlar',0xd8c8a4); m.slab(-9.15,9.15,.42,.60,5.45,5.8)
    H=5.4; holes=[dict(p=arch(0,.55,3.2,4.0,1.6),d=.7,fill=0x3b2c22,rev=0xd8ccb2)]+[dict(p=arch(s*q,.55,1.7,2.9,.85),d=.7,fill=0x3b2c22,rev=0xd8ccb2) for s in(-1,1) for q in(3.5,6.3)]
    m.push((0,0,-4.4)); m.surf('stucco',WH); wall(m,[(-8.6,.5),(8.6,.5),(8.6,H),(-8.6,H)],holes); m.push((0,0,-1.),(0,math.pi,0)); wall(m,[(-8.6,-4.4),(8.6,-4.4),(8.6,H),(-8.6,H)],[]); m.pop()
    for s in(-1,1): q=[(s*8.6,-4.4,0),(s*8.6,-4.4,-1.),(s*8.6,H,-1.),(s*8.6,H,0)]; m.quad(*(q if s>0 else q[::-1]),uv=((0,0),(.5,0),(.5,5),(0,5)))
    m.surf('ashlar',ST); [trim(m,h['p'],.18,.06,0,True) for h in holes] if not lt else None; m.surf('tileroof',TILE,1.); m.quad((-8.9,H-.05,.45),(8.9,H-.05,.45),(8.9,H+.45,-.5),(-8.9,H+.45,-.5),uv=((-5,0),(5,0),(5,.6),(-5,.6))); m.quad((8.9,H-.05,-1.45),(-8.9,H-.05,-1.45),(-8.9,H+.45,-.5),(8.9,H+.45,-.5),uv=((-5,0),(5,0),(5,.6),(-5,.6)))
    # the wall of bells, over the middle
    m.surf('stucco',WH); hb=[dict(p=arch(x,H+.8,.95,1.65,.47),d=1.,fill=None,rev=0xd8ccb2) for x in(-2.6,-1.3,0,1.3,2.6)]; P=[(-3.6,H+.2),(3.6,H+.2),(3.6,H+2.7),(2.2,H+3.0),(1.2,H+3.5),(0,H+3.75),(-1.2,H+3.5),(-2.2,H+3.0),(-3.6,H+2.7)]; wall(m,P,hb,0); m.push((0,0,-1.),(0,math.pi,0)); wall(m,[(-x,y) for x,y in P[::-1]],[dict(p=arch(-h_,H+.8,.95,1.65,.47),d=.0,fill=None) for h_ in(-2.6,-1.3,0,1.3,2.6)],0); m.pop()
    m.surf('ashlar',ST); E=[(-3.75,H+2.72),(-2.25,H+3.05),(-1.22,H+3.55),(0,H+3.82),(1.22,H+3.55),(2.25,H+3.05),(3.75,H+2.72)]
    for a,b in zip(E,E[1:]): m.quad((a[0],a[1],.12),(b[0],b[1],.12),(b[0],b[1],-1.12),(a[0],a[1],-1.12)); m.quad((a[0],a[1]-.16,.12),(b[0],b[1]-.16,.12),(b[0],b[1],.12),(a[0],a[1],.12)); m.quad((b[0],b[1]-.16,-1.12),(a[0],a[1]-.16,-1.12),(a[0],a[1],-1.12),(b[0],b[1],-1.12))
    for s in(-1,1): q=[(s*3.6,H+.2,0),(s*3.6,H+.2,-1.),(s*3.6,H+2.7,-1.),(s*3.6,H+2.7,0)]; m.surf('stucco',WH); m.quad(*(q if s>0 else q[::-1]),uv=((0,0),(.5,0),(.5,1.2),(0,1.2)))
    [bell(x,H+1.25,-.5,.30 if x else .36) for x in(-2.6,-1.3,0,1.3,2.6)]
    if not lt:      # iron gates in the arches
        m.col(IRON); [m.slab(x-.018,x+.018,.6,2.9,-.40,-.36) for q in(-6.3,-3.5,3.5,6.3) for x in np.linspace(q-.72,q+.72,8)]; [m.slab(q-.85,q+.85,y,y+.05,-.42,-.35) for q in(-6.3,-3.5,3.5,6.3) for y in(1.0,2.6)]
    m.pop()
    for s in(-1,1):      # two low houses either side of the stage: dressing room, lights
        m.push((s*10.9,0,-2.6)); m.surf('stucco',WH); P=ccw(rect(4.2,5.4)); [ (lambda i:(edge(m,P,i),wall(m,[(-w/2,-4.4),(w/2,-4.4),(w/2,3.4),(-w/2,3.4)],[dict(p=arch(0,.55,1.1,2.2,.55),d=.35,fill='door',col=0x4a6a72,rev=0xd8ccb2)] if front else [dict(p=arch(0,1.4,.9,1.2,0),d=.3,fill='glass',room=(OFFICE,.5),frame=0x4a3322,bars=(2,2))]),m.pop()))(i) for i in range(4) for w in(math.hypot(P[i][0]-P[(i+1)%4][0],P[i][1]-P[(i+1)%4][1]),) for front in(P[i][1]>0 and P[(i+1)%4][1]>0,)]; m.surf('tileroof',TILE); pyramid(m,4.2,5.4,3.35,1.5,over=.45); m.pop(); sol(m,s*10.9-2.1,s*10.9+2.1,-5.3,.1,-4.4,4.4)
    sol(m,-9,9,-5.4,5.6,-4.4,.55,'floor'); sol(m,-8.6,8.6,-5.4,-4.4,0,H+3); m.pop()
    for x in(-7.5,7.5): stairs(m,1.6,3,.18,.34,x,-10.0,0.,0xcdbb95,'ashlar') if False else None
    m.surf('ashlar',ST); [ (m.slab(-11.2,-9,-1.2,(3-i)*.185,-14.6+i*.0,-13.0+i*.36),sol(m,-11.2+0,-9,-14.6,-13.0+i*.36,-1.2,(3-i)*.185,'step')) for i in range(3)]; [ (m.slab(9,11.2,-1.2,(3-i)*.185,-14.6,-13.0+i*.36),sol(m,9,11.2,-14.6,-13.0+i*.36,-1.2,(3-i)*.185,'step')) for i in range(3)]
    # ---- the seats: ten long steps, a stone edge and grass on every one, a stair up the middle
    n=10; tr,rs=1.02,.36; z0=13.6; w0=11.4
    for i in range(n):
        a=z0+i*tr; b=z0+n*tr+1.9; y=(i+1)*rs; w=w0+i*.12
        for s in(-1,1):
            x0,x1=sorted((s*.95,s*w)); m.surf('ashlar',ST); m.quad((x1,y-rs-(3.6 if i==0 else .02),a),(x0,y-rs-(3.6 if i==0 else .02),a),(x0,y,a),(x1,y,a),uv=((x1/2.4,0),(x0/2.4,0),(x0/2.4,.17),(x1/2.4,.17))); m.quad((x0,y,a+.34),(x1,y,a+.34),(x1,y,a),(x0,y,a),uv=((x0/2.4,.15),(x1/2.4,.15),(x1/2.4,0),(x0/2.4,0)))
            m.col(lambda P,N,G=GR,i=i:np.clip(np.tile(rgb(G),(len(P),1))*(1+.10*np.sin(P[:,:1]*1.7+i*2)),0,1)); 
            k=1 if lt else 5; [m.quad((x0+(x1-x0)*q/k,y+.02,a+tr+(.0 if i<n-1 else 1.9)),(x0+(x1-x0)*(q+1)/k,y+.02,a+tr+(.0 if i<n-1 else 1.9)),(x0+(x1-x0)*(q+1)/k,y+.02,a+.34),(x0+(x1-x0)*q/k,y+.02,a+.34)) for q in range(k)]
            sol(m,x0,x1,a,b,-4.4,y,'step')
        for h in(0,1): m.surf('ashlar',0xc2ae88); za=a+h*tr/2; yy=y-rs/2*(1-h); m.slab(-.95,.95,-.6 if i or h else -4.4,yy,za,za+tr/2+.01) if not lt else None; sol(m,-.95,.95,za,b,-4.4,yy,'step')
        if lt: m.surf('ashlar',0xc2ae88); m.quad((.95,y-rs,a),(-.95,y-rs,a),(-.95,y,a+tr),(.95,y,a+tr))
    top=n*rs; zb=z0+n*tr+1.9; m.surf('ashlar',ST); m.quad((-.95,top,zb),(.95,top,zb),(.95,top,zb-1.9),(-.95,top,zb-1.9))
    for s in(-1,1):      # the sides, and the wall behind with the gate to La Villita
        w=w0+n*.12; q=[(s*w,-4.4,z0),(s*w,-4.4,zb),(s*w,top+.02,zb),(s*w,top+.02,zb-2.),(s*w,rs,z0)]; m.surf('rubble',ST); V=[(s*(w0+.0),-4.4,z0),(s*(w0+n*.12),-4.4,zb),(s*(w0+n*.12),top+.03,zb),(s*(w0+n*.12),top+.03,zb-1.9),(s*w0,rs+.03,z0)]; m.mesh(V,[(4,3,2,1,0)[::(1 if s>0 else -1)]],uv=[[(p[2]/3,p[1]/3) for p in ([V[k] for k in (4,3,2,1,0)[::(1 if s>0 else -1)]])]])
    gate=dict(p=arch(0,top,2.2,3.0,1.1),d=.6,fill=None,rev=0xd8ccb2); W2=w0+n*.12; back=[(-W2,-4.4),(-4.0,-4.4),(4.0,-4.4),(W2,-4.4),(W2,top+1.1),(3.2,top+1.1),(3.0,top+3.6),(1.4,top+4.1),(0,top+4.4),(-1.4,top+4.1),(-3.0,top+3.6),(-3.2,top+1.1),(-W2,top+1.1)]
    m.push((0,0,zb+.6)); m.surf('stucco',WH); wall(m,back,[gate],0); m.pop(); m.push((0,0,zb),(0,math.pi,0)); f=[(-x,y) for x,y in [(-W2,top),(W2,top),(W2,top+1.1),(3.2,top+1.1),(3.0,top+3.6),(1.4,top+4.1),(0,top+4.4),(-1.4,top+4.1),(-3.0,top+3.6),(-3.2,top+1.1),(-W2,top+1.1)]][::-1]; m.surf('stucco',WH); wall(m,f,[dict(p=arch(0,top,2.2,3.0,1.1),d=0,fill=None)],0); m.pop()
    m.surf('ashlar',ST); C=[(-W2-.1,top+1.1),(-3.2,top+1.1),(-3.05,top+3.62),(-1.4,top+4.14),(0,top+4.46),(1.4,top+4.14),(3.05,top+3.62),(3.2,top+1.1),(W2+.1,top+1.1)]; [m.quad((a[0],a[1]+.1,zb+.72),(b[0],b[1]+.1,zb+.72),(b[0],b[1]+.1,zb-.12),(a[0],a[1]+.1,zb-.12)) for a,b in zip(C,C[1:])]; [ (m.quad((a[0],a[1]-.08,zb+.72),(b[0],b[1]-.08,zb+.72),(b[0],b[1]+.1,zb+.72),(a[0],a[1]+.1,zb+.72)),m.quad((b[0],b[1]-.08,zb-.12),(a[0],a[1]-.08,zb-.12),(a[0],a[1]+.1,zb-.12),(b[0],b[1]+.1,zb-.12))) for a,b in zip(C,C[1:])]
    sol(m,-W2,-1.1,zb,zb+.6,-4.4,top+1.1); sol(m,1.1,W2,zb,zb+.6,-4.4,top+1.1); sol(m,-1.1,1.1,zb-.1,zb+.7,-4.4,top,'floor'); stairs(m,3.2,15,top/15,.32,0,zb+.6,0.,0xcdbb95,'ashlar'); m.col(IRON); [m.tube([(s*1.55,top+.9,zb+.7),(s*1.55,.9,zb+.6+15*.32)],.035,n=5) for s in(-1,1)]; [m.tube([(s*1.55,top*(1-t),zb+.7+15*.32*t),(s*1.55,top*(1-t)+.9,zb+.7+15*.32*t)],.03,n=4) for s in(-1,1) for t in np.linspace(0,1,6)] if not lt else None
    m.col(0xffffff,SIGN); m.push((0,0,zb+.6)); say(m,'ARNESON RIVER THEATER',(0,top+3.35,.05),.30,'block'); m.pop()
    # ---- the arched bridge of stone, upstream
    m.push((-23.,0,-6.6),(0,math.atan2(-.39,.92),0)); L=12.4; W=1.35; k=8 if lt else 18; inn=lambda x: -3.5+3.35*math.sqrt(max(0,1-(x/9.4)**2)) if abs(x)<9.4 else -4.4; deck=lambda x: .05+1.15*math.cos(math.pi/2*min(1,abs(x)/L))
    X=sorted(set([-L,-9.4,9.4,L]+[round(v,3) for v in np.linspace(-9.39,9.39,k)])); m.surf('rubble',ST)
    for a,b in zip(X,X[1:]):
        for s in(-1,1):
            q=[(s*W,inn(a),a),(s*W,inn(b),b),(s*W,deck(b)+.95,b),(s*W,deck(a)+.95,a)]; q=q if s<0 else q[::-1]; m.quad(*q,uv=[(p[2]/3,p[1]/3) for p in q]); i_=[(s*(W-.32),deck(a),a),(s*(W-.32),deck(b),b),(s*(W-.32),deck(b)+.95,b),(s*(W-.32),deck(a)+.95,a)]; i_=i_ if s>0 else i_[::-1]; m.quad(*i_,uv=[(p[2]/3,p[1]/3) for p in i_]); t=[(s*W,deck(a)+.95,a),(s*W,deck(b)+.95,b),(s*(W-.32),deck(b)+.95,b),(s*(W-.32),deck(a)+.95,a)]; m.quad(*(t if s<0 else t[::-1]))
        if abs(a)<=9.4 and abs(b)<=9.4: m.quad((W,inn(a),a),(W,inn(b),b),(-W,inn(b),b),(-W,inn(a),a),uv=((0,a/3),(0,b/3),(.9,b/3),(.9,a/3)))
        m.surf('saltillo',0xb98a68); m.quad((-W,deck(b),b),(W,deck(b),b),(W,deck(a),a),(-W,deck(a),a),uv=((0,b/1.8),(1.5,b/1.8),(1.5,a/1.8),(0,a/1.8))); m.surf('rubble',ST)
    for j in range(14): a=-L+j*2*L/14; b=a+2*L/14; h=max(deck(a),deck(b)); sol(m,-W+.32,W-.32,a,b,h-.9,h,'step'); [sol(m,*sorted((s*W,s*(W-.32))),a,b,h-.9,h+.95) for s in(-1,1)]
    m.pop()
    # ---- strings of paper flags and of lamps from bank to bank
    cols=[0xd8427a,0xe8a02c,0x2f8f8a,0x7a4aa0,0xc83a30,0x3a78c0,0x5aa04a]
    for q,(xa,xb) in enumerate(((-7.8,-10.8),(-2.6,-3.9),(2.6,3.9),(7.8,10.8))):
        A=np.array((xa,5.2,-15.0)); B=np.array((xb,4.6,13.8)); N=8 if lt else 24; P=[A+(B-A)*t+np.array((0,-2.4*4*t*(1-t)*.5,0)) for t in np.linspace(0,1,N+1)]; m.col(IRON); m.tube(P,.012,n=3)
        for j in range(N):
            c=(P[j]+P[j+1])/2; d=(P[j+1]-P[j])*.40; m.col(cols[(j+q*2)%7],WIND); f=[c-d,c+d,c+d+np.array((0,-.42,0)),c-d+np.array((0,-.42,0))]; m.quad(*f); m.quad(*f[::-1])
            if j%2==0: m.col(0xffdf9c,NIGHT); m.ball(.055,tuple(P[j]-np.array((0,.08,0))),6,4)
        lamp(m,*(P[N//2]-np.array((0,.4,0))),0xffcf86,9,.8)
        m.col(IRON); m.cyl(.05,5.2,(xb,0 if False else .3,13.9),n=5)
    for s in(-1,1): lamp(m,s*6,4.2,-13.5,0xffd8a0,10,1.); lamp(m,s*8,3.4,18,0xffd8a0,9,.7); prop(m,'tree_cypress1',s*14.5,-12.8,s,.8); prop(m,'tree_liveoak1',s*15.4,20.5,s*2,1.)
    prop(m,'tree_bougain',-12.6,-9.6,1.,1.); prop(m,'tree_bougain',12.6,-9.6,2.,1.); prop(m,'tree_banana',-14.4,-17,0.,1.); prop(m,'tree_banana',14.6,-18,0.,1.); m.pop() if len(m.stack)>1 else None; finish(m,reach=1.4)
# ============================================================ MARKET SQUARE: the long hall of El Mercado, open to walk through, stalls in three rows, and the plaza with its bandstand
CLOTH=[0xc8423a,0xe0912c,0x2f8f8a,0x7a4aa0,0x3a6cb0,0x5a9a48,0xd8427a,0xe8c23c]
def awn(m,w,d,y,z,c1,c2,drop=.5,seg=8,x=0.):      # a striped awning sloping toward +z
    k=2 if LITE[0] else seg
    for i in range(k): a,b=x-w/2+w*i/k,x-w/2+w*(i+1)/k; m.col(c1 if i%2 else c2); q=[(a,y-drop,z+d),(b,y-drop,z+d),(b,y,z),(a,y,z)]; m.quad(*q); m.quad(*[(p[0],p[1]-.02,p[2]) for p in q[::-1]]); v=[(a,y-drop-.24,z+d),(b,y-drop-.24,z+d),(b,y-drop,z+d),(a,y-drop,z+d)]; m.quad(*v); m.quad(*v[::-1])
def block(m,x0,x1,y0,y1,z0,z1):      # a box without its bottom and back
    m.mesh([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1),(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)],[(0,1,2,3),(3,2,6,7),(1,5,6,2),(4,0,3,7)])
def goods(m,kind,w,R,y=.92,k=1.):      # what lies on a counter w wide, in front of the seller (z from -.4 to .4)
    n=max(3,int(w/.62*k)); X=[-w/2+.3+i*(w-.6)/max(1,n-1) for i in range(n)]
    if kind=='pots':
        for x in X: m.col(R.choice([0xb86a42,0xc87a4a,0x3a6cb0,0xe0b040,0x4a8a5a])); r=.13+.07*R.random(); m.lathe([(r*.6,0),(r*1.05,r*.9),(r*.55,r*1.8),(r*.66,r*2.)],6,(x,y,R.uniform(-.2,.2)),caps=False)
    elif kind=='hats':
        for x in X: m.col(R.choice([0xe2c890,0x3a2c24,0xd8b878,0xa8362c])); m.lathe([(.29,.02),(.14,.05),(.11,.19),(.01,.20)],7,(x,y,R.uniform(-.1,.1)),caps=False)
    elif kind=='cloth':
        for i,x in enumerate(X): m.col(R.choice(CLOTH)) if i%2 else m.surf('serape'); block(m,x-.24,x+.24,y,y+.10+.14*R.random(),-.26,.26)
    elif kind=='toys':
        for x in X: m.col(R.choice(CLOTH)); h=.14+.12*R.random(); block(m,x-.1,x+.1,y,y+h,-.08,.1); m.col(R.choice(CLOTH)); block(m,x-.05,x+.05,y+h,y+h+.09,-.05,.05)
    elif kind=='boots':
        for x in X: m.col(R.choice([0x6a3f24,0x2c2622,0x9a5a30,0xc89a5a])); block(m,x-.05,x+.05,y,y+.34,-.16,-.02); block(m,x-.05,x+.05,y,y+.10,-.02,.16)
    else:
        for x in X: m.col(0x9a7448); block(m,x-.27,x+.27,y,y+.12,-.3,.3); m.col([0xd83a30,0xe8a02c,0x7aa840,0xe8d048,0xb0402c][R.randrange(5)]); m.quad((x-.23,y+.16,.27),(x+.23,y+.16,.27),(x+.23,y+.16,-.27),(x-.23,y+.16,-.27))
def pinata(m,x,y,z,r,R):
    c=R.sample(CLOTH,3); m.col(c[0]); m.ball(r*.55,(x,y,z),6,4)
    for i,(a,b) in enumerate(((0,0),(TAU/5,0),(2*TAU/5,0),(3*TAU/5,0),(4*TAU/5,0),(0,1))):
        d=Vector((math.sin(a),math.cos(a),0)) if not b else Vector((0,0,b)); m.col(c[1+i%2]); e=(math.pi/2,0,0) if b else (0,0,-a); m.lathe([(r*.30,0),(.01,r*.8)],5,tuple(Vector((x,y,z))+d*r*.42),e,caps=False)
def stall(m,x,z,yaw,w,i,R):      # posts, a counter, a cloth above, goods in front and hanging
    K=['pots','cloth','hats','toys','boots','fruit'][i%6]; c=CLOTH[i%8]; m.ins=1; m.push((x,.12,z),(0,yaw,0)); m.surf('planks',R.choice([0xd8b07a,0xc89a68,0x58a8a4,0xd8685a,0xe8bc60])); m.slab(-w/2+.1,w/2-.1,0,.88,1.05,1.75); m.surf('planks',0xecc890); m.slab(-w/2+.02,w/2-.02,.88,.93,.95,1.85); m.surf('planks',[0xd8b88c,0x8cc4bc,0xe8c878,0xd89a84,0xb8c890][i%5]); m.slab(-w/2+.06,w/2-.06,0,2.5,-1.75,-1.66)
    if not LITE[0]:
        [m.slab(a-.05,a+.05,0,2.75,b-.05,b+.05) for a in(-w/2+.06,w/2-.06) for b in(1.72,)]; m.push((0,0,1.4)); goods(m,K,w-.3,R); m.pop(); [ (m.surf('planks',0xd0a874),block(m,-w/2+.15,w/2-.15,y,y+.04,-1.66,-1.25),m.push((0,y+.04-.92,-1.45)),goods(m,K if y>1.4 else ['toys','cloth','fruit'][i%3],w-.5,R,k=.62),m.pop()) for y in(.95,1.7)]
        if i%3==0: [pinata(m,a,2.35,1.3,.30,R) for a in (-w/2+.8,w/2-.8)]
        elif i%3==1: [ (m.surf('serape'),m.quad((a-.42,1.35,1.62),(a+.42,1.35,1.62),(a+.42,2.62,1.62),(a-.42,2.62,1.62),uv=((0,0),(.5,0),(.5,.7),(0,.7))),m.quad((a+.42,1.35,1.60),(a-.42,1.35,1.60),(a-.42,2.62,1.60),(a+.42,2.62,1.60),uv=((0,0),(.5,0),(.5,.7),(0,.7)))) for a in(-w/2+.5,w/2-.5)]
    awn(m,w,1.1,2.95,.95,c,0xf0e6d0,.35,6); m.pop(); m.push((x,.12,z),(0,yaw,0)); sol(m,-w/2,w/2,.95,1.85,0,.95); sol(m,-w/2,w/2,-1.76,-1.25,0,2.5); m.pop(); m.ins=0
@land
def marketsquare():
    m=new('marketsquare'); lt=LITE[0]; R=rnd('mercado'); OC=stains(0xe3b765,.07,.1,91,.06); CR=stains(0xefe3c8,.06,.1,92,.05); BR=stains(0xa8623f,.09,.08,93,.05); ST=stains(0xd8c7a0,.08,.1,94,.04); TILE=0xb2583a; TEAL=0x2f7f7c; IRON=0x2c2a28
    X=53.; Z0,Z1=-15.2,11.; ZA=15.6; H=6.2; m.surf('concrete',0xc4b79c); m.slab(-X-1.2,X+1.2,-4,.06,Z0-1,ZA+.6); m.surf('saltillo',0xd89874); m.quad((-X,.12,ZA),(X,.12,ZA),(X,.12,Z1-.3),(-X,.12,Z1-.3),uv=((-29,8.6),(29,8.6),(29,6),(-29,6))); m.surf('saltillo',0xcf8f6c,1.,INSIDE); m.quad((-X,.12,Z1-.3),(X,.12,Z1-.3),(X,.12,Z0),(-X,.12,Z0),uv=((-29,6),(29,6),(29,-8.4),(-29,-8.4))); sol(m,-X-1,X+1,Z0-1,ZA+.6,-4,.12,'floor')
    # the arcade on the south side: seventeen arches, the walk behind it, shop windows and three ways in
    nb=17; bw=2*X/nb; AR=[dict(p=arch(-X+(i+.5)*bw,.12,4.5,4.4,1.7),d=.55,fill=None,rev=0xe8d6b0) for i in range(nb)]; m.push((0,0,ZA)); m.surf('stucco',OC); wall(m,[(-X,.0),(X,0),(X,H),(-X,H)],AR); m.surf('ashlar',ST); [m.slab(-X+i*bw-(.42 if 0<i<nb else .3),-X+i*bw+(.42 if 0<i<nb else .3),.1,.75,-.56,.10,.02) for i in range(nb+1)] if not lt else None
    if not lt: [trim(m,a['p'],.16,.06,0,True) for a in AR]
    m.pop()
    if not lt: m.push((0,0,ZA-.55),(0,math.pi,0)); m.surf('stucco',CR); wall(m,[(-X,0),(X,0),(X,H),(-X,H)],[dict(p=arch(X-(i+.5)*bw,.12,4.5,4.4,1.7),d=0,fill=None) for i in range(nb)]); m.pop()
    for i in range(nb+1): sol(m,-X+i*bw-.8,-X+i*bw+.8,ZA-.55,ZA,0,H) if 0<i<nb else sol(m,*((-X,-X+.8) if i==0 else (X-.8,X)),ZA-.55,ZA,0,H)
    IN=[(-36,5.),(0,6.),(36,5.)]; ho=[]
    for i in range(nb):
        x=-X+(i+.5)*bw
        if any(abs(x-a)<w/2+2.2 for a,w in IN): continue
        ho.append(dict(p=arch(x,.75,3.7,2.5,0),d=.3,fill='glass',room=(SHOP,.12),frame=[TEAL,0xa8432f,0x3a5a8a,0x5a7a3a][i%4],bars=(3,1),rev=0xe8d6b0))
    ho2=[dict(p=arch(a,.12,w,4.2,1.4),d=.6,fill=None,rev=0xe8d6b0) for a,w in IN]; m.push((0,0,Z1)); m.surf('stucco',CR); wall(m,[(-X,0),(X,0),(X,H+1.3),(-X,H+1.3)],ho+ho2); 
    if not lt: m.push((0,0,-.6),(0,math.pi,0)); m.surf('stucco',0xf2e8d0,1.,INSIDE); wall(m,[(-X,0),(X,0),(X,H+1.3),(-X,H+1.3)],[dict(p=arch(-a,.12,w,4.2,1.4),d=0,fill=None) for a,w in IN]); m.pop()
    m.pop(); E=[-X]+[v for a,w in IN for v in(a-w/2,a+w/2)]+[X]; [sol(m,a,b,Z1-.6,Z1,0,H) for a,b in zip(E[::2],E[1::2])]
    m.surf('planks',0x8a6a46); m.quad((-X,H-.15,Z1),(X,H-.15,Z1),(X,H-.15,ZA-.55),(-X,H-.15,ZA-.55),uv=((0,0),(53,0),(53,2),(0,2))); m.surf('tileroof',TILE); m.quad((-X-.5,H-.1,ZA+.6),(X+.5,H-.1,ZA+.6),(X+.5,H+1.35,Z1-.05),(-X-.5,H+1.35,Z1-.05),uv=((-29,0),(29,0),(29,2.8),(-29,2.8))); [m.tri_((s*(X+.5),H-.1,ZA+.6),(s*(X+.5),H-.1,Z1),(s*(X+.5),H+1.35,Z1)) if hasattr(m,'tri_') else None for s in(-1,1)]
    # north side to Commerce Street, brick below, painted plaster above, tall windows with shutters
    m.push((0,0,Z0),(0,math.pi,0)); m.surf('brick',BR,1.3); NW=[dict(p=arch(-X+(i+.5)*bw,1.0,2.6,3.6,1.3),d=.35,fill='glass',room=(SHOP,.12),frame=TEAL,bars=(2,3),rev=0xd8c49a) for i in range(nb) if i!=8]; dr=[dict(p=arch(0,.12,5.4,4.4,1.6),d=.6,fill=None,rev=0xe8d6b0)]; wall(m,[(-X,0),(X,0),(X,H+1.2),(-X,H+1.2)],NW+dr); m.surf('ashlar',ST); [trim(m,a['p'],.2,.07) for a in NW+dr] if not lt else None; m.slab(-X,-2.7,0,.5,0,.12); m.slab(2.7,X,0,.5,0,.12); m.slab(-X-.2,X+.2,H+1.2,H+1.55,-.4,.25,.03); 
    if not lt: m.push((0,0,-.6),(0,math.pi,0)); m.surf('stucco',0xf2e8d0,1.,INSIDE); wall(m,[(-X,0),(X,0),(X,H+1.2),(-X,H+1.2)],[dict(p=arch(0,.12,5.4,4.4,1.6),d=0,fill=None)]); m.pop()
    m.pop(); sol(m,-X,-2.7,Z0,Z0+.6,0,H+1); sol(m,2.7,X,Z0,Z0+.6,0,H+1)
    # the two ends: a gable with a great arch
    zc=(Z0+Z1)/2; dz=Z1-Z0; hr=10.6
    for s in(-1,1):
        m.push((s*X,0,zc),(0,s*math.pi/2,0)); P=[(-dz/2,0),(dz/2,0),(dz/2,H+1.3),(0,hr),(-dz/2,H+1.3)]; g=[dict(p=arch(0,.12,6.,5.6,2.6),d=.7,fill=None,rev=0xe8d6b0)]+[dict(p=arch(q*8.2,1.0,2.8,3.2,1.4),d=.35,fill='glass',room=(SHOP,.12),frame=TEAL,bars=(2,3)) for q in(-1,1)]; m.surf('stucco',OC); wall(m,P,g); m.surf('ashlar',ST); [trim(m,a['p'],.24,.08) for a in g] if not lt else None; m.col(0x2d5f72,SIGN); say(m,'EL MERCADO',(0,7.15,.05),.85,'block')
        if not lt: m.push((0,0,-.7),(0,math.pi,0)); m.surf('stucco',0xf2e8d0,1.,INSIDE); wall(m,[(-x,y) for x,y in P[::-1]][::1],[dict(p=arch(0,.12,6.,5.6,2.6),d=0,fill=None)]); m.pop()
        m.pop(); sol(m,*sorted((s*X,s*(X-.7))),Z0,zc-3.,0,H+2); sol(m,*sorted((s*X,s*(X-.7))),zc+3.,Z1,0,H+2)
        lamp(m,s*(X+1.2),4.6,zc,0xffd08a,11,.9)
    # the roof: tiles, a long lantern of glass along the ridge, timber trusses below
    sl=(hr-H-1.3)/(dz/2); f=lambda z: hr-abs(z-zc)*sl; lw=2.6
    for s in(-1,1):
        za,zb=zc+s*(dz/2+.8),zc+s*lw; m.surf('tileroof',TILE); q=[(-X-.6,f(za),za),(X+.6,f(za),za),(X+.6,f(zb),zb),(-X-.6,f(zb),zb)]; L_=math.hypot(zb-za,f(zb)-f(za)); m.quad(*(q if s>0 else [q[1],q[0],q[3],q[2]]),uv=((-29,0),(29,0),(29,L_/1.8),(-29,L_/1.8)))
        if not lt: m.surf('planks',0xc8a070,1.,INSIDE); q=[(p[0],p[1]-.16,p[2]) for p in q]; m.quad(*([q[1],q[0],q[3],q[2]] if s>0 else q),uv=((0,0),(53,0),(53,L_/2),(0,L_/2)))
        g=[(-X+2,f(zb)+.0,zb),(X-2,f(zb)+.0,zb),(X-2,hr+.85,zb),(-X+2,hr+.85,zb)]; glassface(m,*(g if s>0 else [g[1],g[0],g[3],g[2]]),34 if not lt else 6,1,0,TEAL,.10,None,0)
        q=[(-X+1.6,hr+.75,zc+s*(lw+.5)),(X-1.6,hr+.75,zc+s*(lw+.5)),(X-1.6,hr+1.75,zc),(-X+1.6,hr+1.75,zc)]; m.surf('tileroof',TILE); m.quad(*(q if s>0 else [q[1],q[0],q[3],q[2]]),uv=((-29,0),(29,0),(29,1.6),(-29,1.6)))
        if not lt: m.surf('planks',0xc8a070,1.,INSIDE); q=[(p[0],p[1]-.12,p[2]) for p in q]; m.quad(*([q[1],q[0],q[3],q[2]] if s>0 else q),uv=((0,0),(53,0),(53,1.4),(0,1.4)))
        m.surf('stucco',OC); [m.mesh([(t*(X-2),f(zc+lw)-.1,zc-lw),(t*(X-2),f(zc+lw)-.1,zc+lw),(t*(X-2),hr+.8,zc+lw),(t*(X-2),hr+1.7,zc),(t*(X-2),hr+.8,zc-lw)],[(0,1,2,3,4)[::(-1 if t>0 else 1)]]) for t in(-1,1)] if s>0 else None
    if not lt:
        for i in range(1,nb): x=-X+i*bw; m.surf('planks',0x8f6a46,1.,INSIDE); m.slab(x-.12,x+.12,H+.7,H+1.0,Z0+.5,Z1-.5); [m.tube([(x,H+1.05,zc+s*(dz/2-.6)),(x,hr-1.1,zc+s*lw)],.13,n=4) for s in(-1,1)]; m.slab(x-.10,x+.10,H+1.0,hr-.9,zc-.10,zc+.10); [m.tube([(x,H+1.0,zc+s*4.),(x,hr-2.2,zc+s*2.7)],.08,n=4) for s in(-1,1)]
        for i in(2,5,8,11,14): 
            x=-X+(i+.5)*bw
            for z in(-8.4,3.6): m.col(IRON); m.tube([(x,H+.7,z),(x,4.4,z)],.02,n=4); m.lathe([(.34,0),(.30,.10),(.06,.24),(.03,.34)],10,(x,4.1,z)); m.col(0xffdca0,253); m.ball(.13,(x,4.08,z),8,6)
    for i in(2,5,8,11,14): [lamp(m,-X+(i+.5)*bw,3.9,z,0xffd9a0,12,1.) for z in(-8.4,3.6)]
    # the stalls: one row along each wall, two back to back down the middle
    n=0
    for i in range(16):
        x=-X+3.6+i*6.6+(.0); 
        if x>X-3: continue
        if abs(x)>4.4: stall(m,x,Z0+2.5,0,5.6,n,R); n+=1
        if all(abs(x-a)>w/2+2.7 for a,w in IN): stall(m,x,Z1-2.5,math.pi,5.6,n+2,R); n+=1
        if abs(x)>4.: [stall(m,x,-2.4+s*1.8,0 if s>0 else math.pi,5.6,n+3+s,R) for s in(-1,1)]; n+=1
    # over the middle door a wall with a curved top and the name
    m.push((0,0,ZA+.12)); P=[(-9,H-.2),(9,H-.2),(9,H+2.0),(6.8,H+2.3),(5.2,H+3.6),(2.6,H+4.0),(0,H+5.2),(-2.6,H+4.0),(-5.2,H+3.6),(-6.8,H+2.3),(-9,H+2.0)]; m.surf('stucco',CR); wall(m,P,[dict(p=ring(0,H+3.6,.7),d=.3,fill='glass',room=(OFFICE,H))]); m.push((0,0,-.7),(0,math.pi,0)); wall(m,[(-x,y) for x,y in P[::-1]],[]); m.pop(); m.surf('ashlar',ST); T=P[2:]; [m.quad((b[0],b[1],.08),(b[0],b[1],-.78),(a[0],a[1],-.78),(a[0],a[1],.08)) if False else m.quad((b[0],b[1]+.02,.1),(a[0],a[1]+.02,.1),(a[0],a[1]+.02,-.8),(b[0],b[1]+.02,-.8)) for a,b in zip(T,T[1:])]; [m.quad((b[0],b[1]-.2,.1),(a[0],a[1]-.2,.1),(a[0],a[1]+.02,.1),(b[0],b[1]+.02,.1)) for a,b in zip(T,T[1:])]
    for s in(-1,1): q=[(s*9,H-.2,0),(s*9,H-.2,-.7),(s*9,H+2.,-.7),(s*9,H+2.,0)]; m.surf('stucco',CR); m.quad(*(q if s>0 else q[::-1]))
    m.col(0x2d5f72,SIGN); say(m,'EL MERCADO',(0,H+1.9,.06),1.35,'block'); m.col(0xa8432f,SIGN); say(m,'MARKET SQUARE',(0,H+.85,.06),.55,'block'); m.pop()
    for i in range(nb):      # awnings and lamps in the arches
        x=-X+(i+.5)*bw; 
        if i%2==0 and abs(x)>9: m.push((0,0,ZA+.02)); awn(m,4.7,1.5,4.05,.02,CLOTH[i//2%8],0xf0e6d0,.55,8,x); m.pop()
        if i%2: lamp(m,x,3.9,13.4,0xffd08a,8,.8); m.col(IRON); m.cyl(.015,1.4,(x,4.45,13.2),n=4) if not lt else None; m.col(0xffe0a8,NIGHT); m.box((.24,.34,.24),(x,4.3,13.2)) if not lt else None
        if not lt and i<nb-1: m.col(IRON)
    if not lt:      # paper flags under the arcade
        for i in range(nb*4): x=-X+(i+.5)*bw/4; m.col(CLOTH[i*3%7],WIND); y=5.35-.25*abs(math.sin(i*math.pi/8)); f=[(x-.55,y-.55,14.1),(x+.55,y-.55,14.1),(x+.55,y,14.1),(x-.55,y,14.1)]; m.quad(*f); m.quad(*f[::-1])
    # ---- the plaza over the way: stone, a bandstand with a roof of tiles, a fountain, carts, tables, trees
    px,pz=-29.5,58.; m.push((px,0,pz)); m.surf('concrete',0xbfae90); P=ccw(rect(45,50)); walls(m,P,-2,.10); m.surf('saltillo',0xb8805e); lid(m,P,.10); m.surf('ashlar',0xd6c6a2,1.); molding(m,ccw(rect(44,49)),.10,[(0,0),(0,.02),(-1.2,.02)]); sol(m,-22.5,22.5,-25,25,-2,.10,'floor')
    for k in range(3): r=11.-k*.0; m.col([0x2f7f7c,0xd8a040,0xa8432f][k]); O=ngon(24 if not lt else 8,9.4+k*.34); I=ngon(24 if not lt else 8,9.4+k*.34-.24); n_=len(O); [m.quad((O[i][0],.115,O[i][1]),(O[(i+1)%n_][0],.115,O[(i+1)%n_][1]),(I[(i+1)%n_][0],.115,I[(i+1)%n_][1]),(I[i][0],.115,I[i][1])) for i in range(n_)]
    B=ccw(ngon(8,4.3,math.pi/8)); m.surf('ashlar',ST); walls(m,B,.0,1.0); m.surf('tilefloor',0xe0d0b0); lid(m,B,1.02); m.surf('ashlar',ST); molding(m,B,.9,[(0,0),(.14,.04),(.14,.14),(-.2,.14)]); m.col(IRON)
    for i in range(8):
        x,z=B[i]; x*=.93; z*=.93; m.col(0xefe6d2); m.cyl(.09,3.3,(x,1.0,z),n=8 if not lt else 4); m.col(0x2f7f7c); m.lathe([(.12,0),(.2,.2),(.2,.28)],8,(x,4.05,z)) if not lt else None; a,b=np.array(B[i])*.93,np.array(B[(i+1)%8])*.93; g=(i==(0))
        front=min(range(8),key=lambda k:-(B[k][1]+B[(k+1)%8][1]))==i; m.col(IRON)
        if not front: [m.tube([(a[0],y,a[1]),(b[0],y,b[1])],.03,n=4) for y in(1.12,1.95)]; [m.tube([(*(a+(b-a)*t),)[:1]+(1.12,)+(*(a+(b-a)*t),)[1:],(*(a+(b-a)*t),)[:1]+(1.95,)+(*(a+(b-a)*t),)[1:]],.012,n=3) for t in np.linspace(.08,.92,10)] if not lt else None; c=(a+b)/2; sol(m,c[0]-1.6,c[0]+1.6,c[1]-.08,c[1]+.08,1.0,2.0,'',math.atan2(-(b-a)[1],(b-a)[0]))
        m.col(0xefe6d2); m.tube([(a[0],4.3,a[1]),(b[0],4.3,b[1])],.10,n=4)
    m.surf('tileroof',TILE); O=ngon(8,5.2,math.pi/8); 
    for i in range(8): a,b=O[i],O[(i+1)%8]; L_=math.hypot(a[0]-b[0],a[1]-b[1]); m.quad((a[0],4.25,a[1]),(b[0],4.25,b[1]),(b[0]*.22,6.3,b[1]*.22),(a[0]*.22,6.3,a[1]*.22),uv=((-L_/3.6,0),(L_/3.6,0),(L_*.06,2.5),(-L_*.06,2.5)))
    m.surf('planks',0xb08a5c); lid(m,ccw(ngon(8,5.1,math.pi/8)),4.24,False); m.col(0xefe6d2); m.cyl(1.0,.7,(0,6.25,0),n=8); m.surf('tileroof',TILE); m.lathe([(1.35,6.9),(.05,7.9)],8,(0,0,0),caps=False); m.col(0xb08a3a); m.ball(.14,(0,8.0,0),6,4); sol(m,-3.9,3.9,-3.9,3.9,0,1.02,'floor'); stairs(m,2.,5,.18,.32,0,3.95,.1,0xd0c09a,'ashlar'); lamp(m,0,3.7,0,0xffdca8,12,1.); m.col(0xffe6b8,NIGHT); m.ball(.16,(0,4.0,0),8,6)
    for a in range(8):      # strings of lamps and flags from the bandstand to the poles
        t=TAU*a/8+.2; e=np.array((math.sin(t)*17.5,5.0,math.cos(t)*17.5)); b0=np.array((math.sin(t)*4.9,4.4,math.cos(t)*4.9)); m.col(0x2f3a3a); m.cyl(.06,5.0,(e[0],.1,e[2]),n=5); N=5 if lt else 14; Pq=[b0+(e-b0)*q+np.array((0,-1.1*4*q*(1-q)*.5,0)) for q in np.linspace(0,1,N+1)]; m.tube(Pq,.012,n=3)
        for j in range(N):
            c=(Pq[j]+Pq[j+1])/2; d=(Pq[j+1]-Pq[j])*.40; m.col(CLOTH[(j+a)%8],WIND); f=[c-d+np.array((0,-.4,0)),c+d+np.array((0,-.4,0)),c+d,c-d]; m.quad(*f); m.quad(*f[::-1]); 
            if j%3==1 and not lt: m.col(0xffdf9c,NIGHT); m.ball(.06,tuple(Pq[j]-np.array((0,.08,0))),6,4)
        lamp(m,e[0]*.62,3.6,e[2]*.62,0xffd48e,9,.7) if a%2 else None
    prop(m,'prop_fountain',0,-15.5,0.,1.); 
    for i,(id_,x,z,y) in enumerate((('prop_raspa',-14,13,.6),('prop_paletas',13,14,-.5),('prop_popcorn',15.5,-8,-1.3),('tree_pecan1',-18,-20,0),('tree_pecan2',18,-20,1),('tree_liveoak1',-18.5,20.5,2),('tree_liveoak2',18.5,20.5,3),('prop_planter',-7,-20,0),('prop_planter',7,-20,0),('prop_bench',-20,-6,math.pi/2),('prop_bench',-20,5,math.pi/2),('prop_bench',20,-3,-math.pi/2),('prop_bench',20,5,-math.pi/2),('prop_bench',-6,22.6,math.pi),('prop_bench',6,22.6,math.pi),('prop_trashcan',-20,0,0),('prop_trashcan',9,22.8,0),('prop_lamp_park',-12,-22,0),('prop_lamp_park',12,-22,0),('prop_lamp_park',-20.5,12,0),('prop_lamp_park',20.5,12,0))): prop(m,id_,x,z,y,1.,.1)
    for x,z in((-12,-9),(12,-11),(-13.5,2),(10.5,4)): prop(m,'prop_umbrella',x,z,x,1.,.1); [prop(m,'prop_patiochair',x+math.sin(a)*1.15,z+math.cos(a)*1.15,a+math.pi,1.,.1) for a in(.4,2.5,4.6)]
    m.pop(); [prop(m,'prop_planter',s*x,ZA+1.6,0,1.) for s in(-1,1) for x in(5.,26.)]; finish(m,reach=1.6)
# ============================================================ THE AIRPORT: a long terminal with waves for a roof, a curb with a canopy, bridges to the planes, the apron with its lines, the tower
@land
def terminal():
    m=new('terminal'); lt=LITE[0]; PC=stains(0xe4ddcc,.05,.1,101,0); ME=0xc4ccd0; DK=0x34424a; ST=stains(0xd9c6a0,.06,.08,102,.04); YE=0xe8b93c; BL=0x2a5a86; X=122.
    # what it stands on: the hall's floor level with the curb; behind it the apron, slabs of concrete with yellow lines
    m.surf('concrete',0xb9b4a6,2.); m.slab(-X-10,72,-3,.02,-20,44,0); m.slab(72,X+10,-3,.02,-20,21,0); m.surf('concrete',0xaca89c,3.); m.slab(-X-14,X+14,-3,.0,-134,-20,0); m.surf('concrete',0xd2c8b2); m.slab(-X-6,70,0,.16,20,31.5); m.slab(-X-6,66,0,.16,41.5,44)
    if not lt:
        m.col(0xe6e2d4); [m.quad((x,.035,36.4),(x+3,.035,36.4),(x+3,.035,36.25),(x,.035,36.25)) for x in np.arange(-X,66,7.)]
        for q in range(4): x=-88+q*44; [m.quad((x-3+i*1.0,.035,41.4),(x-2.5+i*1.0,.035,41.4),(x-2.5+i*1.0,.035,31.6),(x-3+i*1.0,.035,31.6)) for i in range(6)]
    # the main hall: glass 12 m high, a roof in three waves, held by slanting posts
    HX=62.; Z1=20.; Z0=-14.; m.surf('concrete',PC); m.slab(-HX,HX,0,.4,Z1-.1,Z1+.1); glassface(m,(-HX,.4,Z1),(HX,.4,Z1),(HX,11.,Z1),(-HX,11.,Z1),44 if not lt else 12,4,SHOP,0xd8dcdc,.14,DK,.07,mz=.12); m.surf('concrete',0x5a5f60); m.quad((-HX,.3,Z0),(HX,.3,Z0),(HX,.3,Z1),(-HX,.3,Z1)) if False else None
    n=3; nx=12 if not lt else 5; wv=lambda t: 3.6*abs(math.sin(math.pi*t))**.8
    for k in range(n):
        w=2*(HX+5)/n; x0=-HX-5+k*w
        for j in range(nx):
            a,b=j/nx,(j+1)/nx; xa,xb=x0+a*w,x0+b*w; ya,yb=11.4+wv(a),11.4+wv(b); m.surf('seam',ME,1.4); m.quad((xa,ya+.5,Z1+8.6),(xb,yb+.5,Z1+8.6),(xb,yb+.5,Z0-3),(xa,ya+.5,Z0-3),uv=((xa/2.2,0),(xb/2.2,0),(xb/2.2,20),(xa/2.2,20))); m.surf('planks',0xe0c498,2.); m.quad((xb,yb,Z1+8.6),(xa,ya,Z1+8.6),(xa,ya,Z0-3),(xb,yb,Z0-3),uv=((xb/4,0),(xa/4,0),(xa/4,11),(xb/4,11))); m.col(0xf2f0e8); m.quad((xa,ya,Z1+8.6),(xb,yb,Z1+8.6),(xb,yb+.5,Z1+8.6),(xa,ya+.5,Z1+8.6)); m.quad((xb,yb,Z0-3),(xa,ya,Z0-3),(xa,ya+.5,Z0-3),(xb,yb+.5,Z0-3))
            if abs((xa+xb)/2)<HX: glassface(m,(xa,11.,Z1),(xb,11.,Z1),(xb,yb,Z1),(xa,ya,Z1),2 if not lt else 1,1,OFFICE,0xd8dcdc,.10,None,0,mz=.1); glassface(m,(xb,11.,Z0),(xa,11.,Z0),(xa,ya,Z0),(xb,yb,Z0),2 if not lt else 1,1,OFFICE,0xd8dcdc,.10,None,0,mz=.1)
        m.col(0xf2f0e8); [m.tube([(x0+w*q,.2,Z1+4.6),(x0+w*q+s*3.4,11.4+wv(q+s*3.4/w),Z1+6.6)],.20,n=6) for q in((.02,.5,.98) if not lt else (.5,)) for s in(-1,1) if abs(x0+w*q)<HX+4]; [m.cyl(.34,1.2,(x0+w*q,.16,Z1+4.6),n=10) for q in(.02,.5,.98) if abs(x0+w*q)<HX+4] if not lt else None; [sol(m,x0+w*q-.35,x0+w*q+.35,Z1+4.3,Z1+4.9,0,4) for q in(.02,.5,.98) if abs(x0+w*q)<HX+4]
    for s in(-1,1): m.push((s*HX,0,(Z0+Z1)/2),(0,s*math.pi/2,0)); m.surf('ashlar',ST,1.4); wall(m,[(-(Z1-Z0)/2,0),((Z1-Z0)/2,0),((Z1-Z0)/2,11.6),(-(Z1-Z0)/2,11.6)],[]); m.pop()
    m.push((0,0,Z0),(0,math.pi,0)); glassface(m,(-HX,4.6,0),(HX,4.6,0),(HX,11.,0),(-HX,11.,0),40 if not lt else 10,2,SHOP,0xd8dcdc,.12,DK,.1,mz=.1); m.surf('concrete',PC); wall(m,[(-HX,0),(HX,0),(HX,4.6),(-HX,4.6)],[dict(p=arch(x,.1,4.6,3.6,0),d=.8,fill=0x39444a) for x in range(-54,60,12)]); m.pop()
    m.col(0x24526e,SIGN); m.push((0,0,Z1+8.7)); say(m,'SAN ANTONIO INTERNATIONAL AIRPORT',(0,11.62,.0),.0 or .62,'block') if False else None; m.pop(); m.col(BL); m.slab(-31,31,8.4,10.9,Z1+.3,Z1+.7); m.col(0xffffff,SIGN); say(m,'SAN ANTONIO INTERNATIONAL AIRPORT',(0,9.3,Z1+.74),1.35 if not lt else 1.35,'block')
    for i,x in enumerate((-45,-15,15,45)):      # doors, with the letters people look for
        m.col(DK); m.slab(x-3.2,x+3.2,.16,3.6,Z1+.0,Z1+1.6); m.col((.4,.0,.30),GLASS,LAYERS[SHOP]) if False else None; pane(m,x-2.9,x+2.9,.3,3.3,Z1+1.66,SHOP,.16); m.col(YE); m.slab(x-1.1,x+1.1,4.0,6.2,Z1+1.2,Z1+1.5); m.col(0x1c262c,SIGN); say(m,'1234'[i],(x,4.45,Z1+1.53),1.3,'block'); door_at(m,x,Z1+1.7,5.6,3.0,0,'airport')
    sol(m,-HX,HX,Z0,Z1+.1,0,15); m.surf('flatroof',0xb9b6aa); 
    # the two wings with their gates
    for s in(-1,1):
        a,b=sorted((s*HX,s*X)); zc0,zc1=-14.,10.; m.push(((a+b)/2,0,zc1)); L_=b-a; m.surf('ashlar',ST,1.3); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,9.2),(-L_/2,9.2)],[dict(p=arch(x,.9,5.,3.0,0),d=.4,fill='glass',room=(OFFICE,0),frame=DK,bars=(4,1)) for x in np.arange(-24,25,8.)]+[dict(p=arch(x,5.4,6.6,2.6,0),d=.4,fill='glass',room=(OFFICE,4.6),frame=DK,bars=(4,1)) for x in np.arange(-24,25,8.)]); m.surf('concrete',PC); m.slab(-L_/2,L_/2,4.5,4.9,0,.25); m.pop()
        m.push(((a+b)/2,0,zc0),(0,math.pi,0)); glassface(m,(-L_/2,4.6,0),(L_/2,4.6,0),(L_/2,8.6,0),(-L_/2,8.6,0),22 if not lt else 6,1,SHOP,0xd8dcdc,.12,DK,.1,mz=.1); m.surf('concrete',PC); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,4.6),(-L_/2,4.6)],[dict(p=arch(x,.1,4.4,3.6,0),d=.8,fill=0x39444a) for x in range(-24,28,10)]); m.slab(-L_/2,L_/2,8.6,9.2,-.1,.4); m.pop()
        m.push((s*X,0,(zc0+zc1)/2),(0,s*math.pi/2,0)); m.surf('ashlar',ST,1.3); wall(m,[(-12,0),(12,0),(12,9.2),(-12,9.2)],[dict(p=arch(0,5.2,14,2.8,0),d=.4,fill='glass',room=(OFFICE,4.6),frame=DK,bars=(6,1))]); m.pop()
        P=rect(L_,24,(a+b)/2,-2.); m.surf('flatroof',0xc8c4b6); lid(m,P,9.2); m.surf('concrete',PC); parapet(m,P,9.2,.8,.3,0xf0ece0)
        if not lt: [ (m.col(0xb8bcba),m.slab(x-1.6,x+1.6,9.3,11.0,-5,-1),m.col(0x7c8486),m.cyl(.6,.3,(x,11.0,-3),n=10)) for x in np.linspace(a+8,b-8,4)]
        sol(m,a,b,zc0,zc1,0,10); prop(m,'prop_bench',s*66,22,0,1.,.16); prop(m,'prop_bench',-88,22,0,1.,.16) if s<0 else None
    # the gates: bridges on wheels reaching to the planes, the yellow line to the stop, the number on the wall
    G=[-104,-62,-20,22,64,106]; PL=[1,1,0,1,1,1]
    for i,x in enumerate(G):
        z0=-14. ; m.surf('corrugate',0xd9dcd8,1.2); m.push((x+7.6,4.3,z0)); m.slab(-1.9,1.9,0,3.2,-9.,.2); m.pop(); m.col(0xf0f0ea); m.cyl(2.3,3.9,(x+7.6,4.0,z0-9.6),n=16 if not lt else 8); m.col(DK); m.cyl(.45,4.1,(x+7.6,0,z0-9.6),n=8)
        A=Vector((x+7.6,5.9,z0-10.)); B=Vector((x+2.4,5.35,z0-23.)); d=(B-A); yaw=math.atan2(d.x,d.z); L_=d.length; m.push(tuple(A),(math.asin(-d.y/L_)*1.,yaw,0)); m.surf('corrugate',0xe6e8e4,1.2); m.box((3.0,2.9,L_*.62),(0,0,L_*.31)); m.surf('corrugate',0xc9cecc,1.2); m.box((2.6,2.5,L_*.5),(0,0,L_*.75)); 
        for sx in(-1,1):
            if not lt: m.push((sx*1.52,.15,L_*.31),(0,sx*math.pi/2,0)); pane(m,-L_*.28,L_*.28,-.35,.75,0,OFFICE,-1.4); m.pop()
        m.col(DK); m.box((3.1,2.8,1.6),(0,-.1,L_)); m.pop(); m.col(0x8a9296); m.box((.5,4.6,.5),(B.x-.5+(A.x-B.x)*.34,2.3,B.z+(A.z-B.z)*.34)); m.col(0x1e2224); [m.cyl(.45,.4,(B.x-.5+(A.x-B.x)*.34+q*.9-.2,.45,B.z+(A.z-B.z)*.34),r=(0,0,math.pi/2),n=8) for q in(-1,1)]; sol(m,x+5.6,x+9.6,z0-12,z0-7,0,3.4); 
        m.col(YE); m.quad((x-.12,.03,-24.),(x+.12,.03,-24.),(x+.12,.03,-116),(x-.12,.03,-116)); m.quad((x-2.5,.03,-26.6),(x+2.5,.03,-26.6),(x+2.5,.03,-26.9),(x-2.5,.03,-26.9)); m.col(0xc8402e)
        if not lt: [ (lambda q0,q1: m.quad((q0[0]-.1,.03,q0[1]),(q0[0]+.1,.03,q0[1]),(q1[0]+.1,.03,q1[1]),(q1[0]-.1,.03,q1[1])))(q0,q1) for q0,q1 in(((x-19.6,-22),(x-19.6,-66)),((x+19.6,-22),(x+19.6,-66)))]; m.quad((x-19.6,.03,-66),(x+19.6,.03,-66),(x+19.6,.03,-66.2),(x-19.6,.03,-66.2))
        m.push((x-3.4,0,z0-.12),(0,math.pi,0)); m.col(YE); m.slab(-1.3,1.3,5.6-.2,7.6,.0,.3) if False else None; m.pop(); m.push((x-6.5,0,z0),(0,math.pi,0)); m.col(BL); m.slab(-1.7,1.7,1.0,3.6,.0,.35) if False else None; m.col(YE); m.slab(-1.5,1.5,9.4,11.8,.1,.4); m.col(0x1c262c,SIGN); say(m,'A%d'%(i+1),(0,9.95,.43),1.35,'block'); m.pop()
        if PL[i]: prop(m,'veh_airliner',x,-46.5,0,1.)
        prop(m,'veh_tug',x-9,-30,.4*i,1.); prop(m,'veh_baggage',x+13,-32,1.2+i,1.) if i%2 else prop(m,'veh_loader',x+12,-34,2.6,1.); lamp(m,x+3,6.5,-18,0xffe0ac,14,.9)
    m.col(YE); m.quad((-X-13,.03,-104),(X+13,.03,-104),(X+13,.03,-104.3),(-X-13,.03,-104.3)); 
    prop(m,'veh_stairs',-34,-40,.8,1.); prop(m,'veh_airliner',-20,-88,math.pi/2,1.); [prop(m,'prop_cone',-20+q*2.2,-27,0) for q in range(4)]
    for x in(-84,0,86):      # tall masts of light
        m.col(0x8c9498); m.cyl(.34,22,(x,0,-20.5 if x else -68.5),r1=.18,n=8); m.col(0xe8ecec); m.box((5,.5,.6),(x,22,-20.5 if x else -68.5)); m.col(0xfff2d0,NIGHT); [m.box((.7,.5,.2),(x+q,21.8,(-20.5 if x else -68.5)-.35)) for q in(-1.8,-.6,.6,1.8)]; lamp(m,x,12,-30 if x else -78,0xffe9c4,34,1.2); sol(m,x-.4,x+.4,(-20.5 if x else -68.5)-.4,(-20.5 if x else -68.5)+.4,0,22)
    # the curb: signs over the lanes, posts, planters, taxis
    for x,t in((-92,'DEPARTURES'),(-16,'ARRIVALS'),(54,'TAXIS')):
        m.col(0x8c9498); [m.cyl(.16,6.6,(x+q,0,40.8 if q>0 else 40.8),n=8) for q in(-6.5,6.5)]; m.slab(x-6.7,x+6.7,6.4,6.7,40.6,41.); m.col(0x1f5c46); m.slab(x-5.6,x+5.6,4.7,6.4,40.7,40.9); m.col(0xffffff,SIGN); m.push((x,0,40.92)); say(m,t,(0,5.2,0),.8,'block'); m.pop(); m.push((x,0,40.68),(0,math.pi,0)); say(m,t,(0,5.2,0),.8,'block'); m.pop(); [sol(m,x+q-.2,x+q+.2,40.6,41,0,6) for q in(-6.5,6.5)]
    for i in range(6): x=-105+i*32; prop(m,'prop_planter',x,29.4,0,1.2,.16); lamp(m,x,8.5,27,0xffe0ac,12,.8)
    for x,id_,y in((60,'veh_taxi',math.pi/2),(53,'veh_taxi',math.pi/2),(20,'veh_bus',math.pi/2),(46,'veh_taxi',math.pi/2),(-70,'veh_taxi',math.pi/2)): prop(m,id_,x,33.4,y,1.)
    [prop(m,'tree_palm1' if i%2 else 'tree_palm2',-116+i*30,42.8,i,1.) for i in range(7)]
    # the tower
    m.push((151,0,-22)); m.surf('concrete',PC,1.3); P=ccw(ngon(8 if lt else 12,4.6)); walls(m,P,-3,44.); [ (edge(m,P,i),m.col(DK),m.slab(-.35,.35,6,42,.02,.08),m.pop()) for i in range(0,len(P),3)] if not lt else None; m.surf('concrete',PC); m.lathe([(4.6,42),(7.6,46.5),(7.9,46.7),(7.9,49.4),(8.3,49.6),(8.3,50.4)],8 if lt else 12,(0,0,0),caps=False)
    Q=ccw(ngon(8 if lt else 12,8.1)); R1=ccw(ngon(8 if lt else 12,9.3)); N=len(Q)
    for i in range(N): a,b=Q[i],Q[(i+1)%N]; c,d=R1[(i+1)%N],R1[i]; glassface(m,(a[0],50.4,a[1]),(b[0],50.4,b[1]),(c[0],54.2,c[1]),(d[0],54.2,d[1]),2 if not lt else 1,1,OFFICE,DK,.18,None,0,mz=.05)
    m.surf('concrete',PC); lid(m,Q,50.42); m.col(0xf0eee6); m.lathe([(9.3,54.2),(10.2,54.3),(10.2,55.2),(6.5,56.3),(.01,56.4)],8 if lt else 12,(0,0,0),caps=False); m.lathe([(.01,54.19),(10.2,54.2)],8 if lt else 12,(0,0,0),caps=False,flip=True) if False else None; m.col(0x9aa2a6); m.cyl(.18,9,(0,56.2,0),r1=.05,n=6); m.cyl(.1,5,(3,56,1),n=5); m.col(0xd8dcda); m.box((4.4,.6,.3),(-2.4,58,-1)); m.cyl(.14,2,(-2.4,56,-1),n=6); m.col(0xff4a3c,NIGHT); m.ball(.35,(0,65.3,0),6,4); sol(m,-4.7,4.7,-4.7,4.7,-3,46); m.surf('ashlar',ST,1.3); m.slab(-9,9,-3,4.4,-8,8); m.surf('flatroof',0xc0bcb0); m.quad((-9,4.42,8),(9,4.42,8),(9,4.42,-8),(-9,4.42,-8)); sol(m,-9,9,-8,8,-3,4.4); door_at(m,0,8,1.6,2.4,0,'office'); m.pop()
    finish(m,reach=3.)
# ============================================================ THE MEDICAL ARTS TOWER: Gothic of the twenties, a wedge between two streets with its tower to the plaza, a steep roof of green copper
@land
def medarts():
    m=new('medarts'); lt=LITE[0]; TC=stains(0xe0cba2,.07,.05,111,.05); BR=stains(0xcda878,.07,.05,112,.04); ST=stains(0xd8cbb0,.07,.12,113,.05); CU=0x5f9a86; CD=0x3f7466; DK=0x2f3a3c
    V=ccw([(-20.8,-16.8),(18.2,-16.8),(18.2,-3.8),(-3.5,-3.8),(-3.5,3.4),(18.2,3.4),(18.2,14.4),(-5.5,14.4),(-20.8,-11.)]); F=ccw([(-20.8,-16.8),(18.2,-16.8),(18.2,14.4),(-5.5,14.4),(-20.8,-11.)])
    plinth(m,off(F,.5),-4,.12,0xb8ae98,'concrete')
    # two storeys of stone with pointed arches, shops behind glass
    for i in range(len(F)):
        L_=edge(m,F,i); m.surf('ashlar',ST,1.2)
        if L_<8: wall(m,[(-L_/2,0),(L_/2,0),(L_/2,9),(-L_/2,9)]); m.pop(); continue
        n=max(2,round(L_/4.6)); bw=L_/n; mid=n//2; H_=[dict(p=arch(-L_/2+(k+.5)*bw,.6 if k!=mid else .14,bw-1.5,5.9 if k!=mid else 6.4,2.0,point=.8),d=.7,fill='glass',room=(SHOP,.12),frame=DK,bars=(3,3),rev=0xcfc0a0) for k in range(n)]; wall(m,[(-L_/2,0),(L_/2,0),(L_/2,9),(-L_/2,9)],H_+[dict(p=arch(-L_/2+(k+.5)*bw+q*bw*.24,7.35,.95,1.1,0),d=.3,fill='glass',room=(OFFICE,6.6),small=1) for k in range(n) for q in(-1,1)])
        if not lt: m.surf('ashlar',0xeadfc6); [trim(m,h['p'],.22,.10,0,h['p'][0][1]<.3) for h in H_]; [m.slab(-L_/2+k*bw-.28,-L_/2+k*bw+.28,0,9,0,.34,.03) for k in range(1,n)]
        if i in(0,3) or L_>30: door_at(m,-L_/2+(mid+.5)*bw,0,1.8,2.6,0,'hotel'); m.col(CD); m.slab(-L_/2+(mid+.5)*bw-2.4,-L_/2+(mid+.5)*bw+2.4,4.0,4.35,0,2.4); lamp(m,-L_/2+(mid+.5)*bw,3.8,1.6,0xffd9a0,9,.9)
        m.pop()
    m.surf('ashlar',ST); molding(m,F,8.8,[(0,0),(.35,.15),(.35,.55),(-.3,.6)]); m.surf('flatroof',0xb8b0a0); lid(m,F,9.35)
    # the shaft: brick piers from bottom to top, the windows between them set back
    y1,y2,y3=9.35,38.2,49.0
    for i in range(len(V)):
        L_=edge(m,V,i); n=max(1,round(L_/3.55)); bays(m,L_,y1,y2,n,8,1.05,1.25,.38,BR,'brick',TC,'stucco',OFFICE,mull=1,frame=DK,seed=i*3)
        n2=n; bw=L_/n2; m.surf('stucco',TC); wall(m,[(-L_/2,y2),(L_/2,y2),(L_/2,y3),(-L_/2,y3)],[dict(p=arch(-L_/2+(k+.5)*bw,y2+1.0,bw-1.15,9.0,1.9,point=.8),d=.5,fill='glass',room=(OFFICE,y2),frame=DK,bars=(2,7),rev=0xcbb890) for k in range(n2)] if not lt else [])
        if lt: m.col(TC,layer='windows'); m.quad((-L_/2,y2,.02),(L_/2,y2,.02),(L_/2,y3,.02),(-L_/2,y3,.02),uv=((i,0),(i+n,0),(i+n,3),(i,3)))
        else:
            m.surf('ashlar',0xeadfc6); m.slab(-L_/2,L_/2,y2-.35,y2+.35,0,.30,.03)
            for k in range(n+1): x=-L_/2+k*bw; m.slab(x-.24,x+.24,y1,y3+1.2,0,.26); m.lathe([(.34,0),(.34,.3),(.01,2.4)],4,(x,y3+1.2,.1),a0=math.pi/4,caps=False)
            for k in range(n): x=-L_/2+(k+.5)*bw; m.lathe([(.20,0),(.26,.5),(.05,1.0)],5,(x,y3-.7,.42),(1.1,0,0),caps=False) if k%2 else None
        m.pop()
    m.surf('ashlar',ST); molding(m,V,y3,[(0,-.2),(.45,.1),(.45,.55),(-.2,.6)])
    # the roof: steep copper with little gabled windows, a walk on top with an iron crest
    m.surf('seam',CU,1.1); molding(m,V,y3+.5,[(-.35,0),(-3.0,6.6)]); I_=off(V,-3.0); m.surf('seam',CD); lid(m,I_,y3+7.1)
    if not lt:
        m.col(CD); molding(m,I_,y3+7.1,[(.1,0),(.1,.25),(-.1,.25)])
        for i in range(len(V)):
            L_=edge(m,V,i); n=int((L_-6)/5.2)
            for k in range(n):
                x=(k-(n-1)/2)*5.2; m.push((x,y3+1.2,-.62)); m.surf('stucco',TC); wall(m,[(-1.05,-.6),(1.05,-.6),(1.05,2.1),(0,3.5),(-1.05,2.1)],[dict(p=arch(0,.1,1.1,2.1,.7,point=.8),d=.2,fill='glass',room=(OFFICE,-.8),frame=DK,bars=(2,2))]); 
                for s in(-1,1): q=[(s*1.05,-.6,0),(s*1.05,-.6,-1.2),(s*1.05,2.1,-1.6),(s*1.05,2.1,0)]; m.quad(*(q if s>0 else q[::-1])); m.surf('seam',CD); q=[(s*1.25,1.95,.15),(s*1.25,1.95,-2.),(0,3.72,-2.6),(0,3.72,.15)]; m.quad(*(q if s>0 else q[::-1])); m.surf('stucco',TC)
                m.col(CD); m.lathe([(.12,0),(.01,1.1)],5,(0,3.7,.05),caps=False); m.pop()
            m.pop()
    # the corner tower, eight sided, with a crown of pinnacles and a spire
    m.push((-18.2,0,-13.9)); O=ccw(ngon(8,4.9,math.pi/8)); T1=59.
    from shapely.geometry import Point; body=Polygon(off(V,.35)); base_=Polygon(off(F,.35))
    for i in range(8):
        cut=lambda G: any(G.contains(Point(O[j][0]-18.2,O[j][1]-13.9)) for j in(i,(i+1)%8)); c0,c1=cut(base_),cut(body); L_=edge(m,O,i); m.surf('ashlar',ST,1.2); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,9.3),(-L_/2,9.3)],[dict(p=arch(0,.14,2.2,5.6,1.9,point=.8),d=.6,fill='glass',room=(SHOP,.12),frame=DK,bars=(2,3),rev=0xcfc0a0)] if not c0 else []); m.surf('stucco',TC); wall(m,[(-L_/2,9.3),(L_/2,9.3),(L_/2,T1),(-L_/2,T1)],[] if c1 else [dict(p=arch(0,10.6+q*3.6,1.5,2.3,0),d=.35,fill='glass',room=(OFFICE,9.4+q*3.6),frame=DK,bars=(2,1),rev=0xcbb890,small=1) for q in range(10)]+[dict(p=arch(0,47.6,2.1,9.2,1.6,point=.9),d=.6,fill='glass',room=(OFFICE,47),frame=DK,bars=(2,5),rev=0xcbb890)])
        if not lt: m.surf('ashlar',0xeadfc6); [m.slab(q*L_/2-.24,q*L_/2+.24,9.3,T1+.6,-.05,.30) for q in(-1,1)]; [m.slab(-L_/2,L_/2,y-.3,y+.3,0,.26,.03) for y in(9.3,46.4,T1-.2)]
        m.pop()
    m.surf('ashlar',ST); molding(m,O,T1,[(0,0),(.55,.3),(.55,.9),(-.4,1.0)]); N=8
    for i in range(N):
        x,z=O[i]; x*=1.02; z*=1.02; m.surf('ashlar',0xeadfc6); m.lathe([(.55,0),(.55,2.6),(.75,2.7),(.75,3.0),(.02,6.4)],4 if lt else 8,(x,T1+.6,z),caps=False)
    m.surf('seam',CU,1.1); m.lathe([(4.5,T1+.8),(3.7,T1+2.8),(2.3,T1+6.6),(1.1,T1+10.6),(.14,T1+14.6)],8,(0,0,0),caps=False,a0=math.pi/8); m.col(CD); m.cyl(.07,3.2,(0,T1+14.4,0),r1=.02,n=5); m.ball(.28,(0,T1+15.3,0),6,4)
    if not lt: [ (m.push((0,0,0),(0,TAU*k/8,0)),m.col(CD),m.tube([(0,T1+.9,4.55),(0,T1+2.9,3.78),(0,T1+6.7,2.4),(0,T1+10.7,1.2),(0,T1+14.6,.2)],.09,n=4),m.pop()) for k in range(8)]
    lamp(m,0,T1-6,7,0xffdca8,16,.7); sol(m,-4.6,4.6,-4.6,4.6,-4,T1); m.pop()
    sol(m,-20.8,18.2,-16.8,-3.8,-4,55); sol(m,-6.5,18.2,3.4,14.4,-4,55); sol(m,-15.,18.2,-3.8,3.4,-4,9.4); a=math.atan2(25.4,15.3); sol(m,-10.6-9.,-10.6+9.,4.,4.+.1,-4,9) if False else None; sol(m,-12.2,-6,3.4,8.,-4,9.4)
    m.surf('flatroof',0x9a948a); [ (m.box((3.4,2.4,2.6),(x,10.6,z))) for x,z in((6,-.4),(13,0.6))]; finish(m,reach=2.4)
# ============================================================ THE QUADRANGLE at Fort Sam Houston: a square of limestone round a lawn, the gate to the south, the clock tower in the middle
@land
def quadrangle():
    m=new('quadrangle'); lt=LITE[0]; LS=stains(0xddcda4,.09,.09,121,.08); QU=0xeadfc0; RF=0x8d5a48; GN=0x3c5a4a; DK=0x2c3634; W,D,T=164.,156.,13.
    def side(L_,h,front,two,gate,seed):      # one side seen from outside (z = 0) and from the court (z = -T); x from -L_/2 to L_/2
        n=int(L_/5.2); bw=L_/n; X=[-L_/2+(k+.5)*bw for k in range(n)]; g=2.6 if gate else 0
        def holes(inner):
            o=[]
            for i,x in enumerate(X):
                if gate and abs(x)<g+1.6: continue
                door=inner and i%4==2
                o.append(dict(p=arch(x,.12 if door else 1.25,1.35 if door else 1.15,2.6 if door else 2.0,.22),d=.34,fill='door' if door else 'glass',room=(OFFICE,.12),frame=0xe8e2d0,bars=(2,2),col=GN,rev=0xcdbd96))
                if two: o.append(dict(p=arch(x,5.35,1.15,2.1,.22),d=.34,fill='glass',room=(OFFICE,4.6),frame=0xe8e2d0,bars=(2,2),rev=0xcdbd96,small=1))
            if gate: o.append(dict(p=arch(0,.05,4.6,4.9,2.3),d=1.0,fill=None,rev=0xcdbd96))
            return o
        for inner in(0,1):
            m.push((0,0,0) if not inner else (0,0,-T),(0,0 if not inner else math.pi,0)); H_=holes(inner); m.surf('limestone',LS,1.25); a=L_/2-(T if inner else 0); H_=[q for q in H_ if max(abs(v[0]) for v in q['p'])<a-.4]; wall(m,[(-a,-4),(a,-4),(a,h),(-a,h)],H_)
            if not lt:
                m.surf('limestone',QU); [m.slab(min(v[0] for v in q['p'])-.16,max(v[0] for v in q['p'])+.16,q['p'][0][1]-.22,q['p'][0][1],0,.12) for q in H_ if q.get('fill')=='glass']; [m.slab(min(v[0] for v in q['p'])-.2,max(v[0] for v in q['p'])+.2,max(v[1] for v in q['p'])+.02,max(v[1] for v in q['p'])+.34,0,.08) for q in H_ if q.get('fill')]
                m.slab(-a,a,h-.34,h,0,.24,.03); [ (m.slab(x0,x1,-.1,.5,0,.10),m.slab(x0,x1,4.5,4.72,0,.10) if two else None) for x0,x1 in(((-a,-2.8),(2.8,a)) if gate else ((-a,a),))]
            m.pop()
        # the roof: standing seam, both ways, hips at the corners
        ov=.7; rz=-T/2; rh=2.7; a0=L_/2+ov; a1=L_/2-T-ov; m.surf('seam',RF,1.2); q=[(-a0,h-.05,ov),(a0,h-.05,ov),(L_/2-T/2,h+rh,rz),(-L_/2+T/2,h+rh,rz)]; m.quad(*q,uv=((-a0/2,0),(a0/2,0),((L_/2-T/2)/2,3.6),((-L_/2+T/2)/2,3.6))); q=[(a1,h-.05,-T-ov),(-a1,h-.05,-T-ov),(-L_/2+T/2,h+rh,rz),(L_/2-T/2,h+rh,rz)]; m.quad(*q,uv=((a1/2,0),(-a1/2,0),((-L_/2+T/2)/2,3.6),((L_/2-T/2)/2,3.6)))
        if not lt:
            m.col(0xc9beac); [m.box((.9,2.0,.9),(x,h+rh+.2,rz)) for x in np.linspace(-L_/2+T+6,L_/2-T-6,max(2,int(L_/34)))]
        if gate:      # the passage under the building
            for s in(-1,1): q=[(s*2.3,0,-1),(s*2.3,0,-T+1),(s*2.3,2.6,-T+1),(s*2.3,2.6,-1)]; m.surf('limestone',LS); m.quad(*(q if s<0 else q[::-1]),uv=((0,0),(4.6,0),(4.6,1.1),(0,1.1)))
            k=4 if lt else 9; m.surf('limestone',LS)
            for j in range(k): a,b=math.pi*j/k,math.pi*(j+1)/k; f=lambda t,z:(2.3*math.cos(t),2.6+2.3*math.sin(t),z); m.quad(f(a,-T+1),f(a,-1),f(b,-1),f(b,-T+1),uv=((0,j*.4),(4.6,j*.4),(4.6,j*.4+.4),(0,j*.4+.4)))
            m.surf('concrete',0xbdb29a); m.quad((-2.3,.06,2),(2.3,.06,2),(2.3,.06,-T-2),(-2.3,.06,-T-2),uv=((0,0),(1.5,0),(1.5,5),(0,5))); 
    for r,L_,h,two,gate in((0,W,8.6,1,1),(math.pi,W,5.6,0,1),(math.pi/2,D,5.6,0,0),(-math.pi/2,D,5.6,0,0)):
        m.push((math.sin(r)*W/2,0,math.cos(r)*D/2),(0,r,0)); side(L_,h,r==0,two,gate,int(r*10)); 
        a=L_/2
        if gate: sol(m,-a,-2.3,-T,0,-4,h); sol(m,2.3,a,-T,0,-4,h); lamp(m,0,3.9,-T/2,0xffd9a0,9,.8)
        else: sol(m,-a+T,a-T,-T,0,-4,h)
        if r==0:      # the gate house: a taller piece over the arch with the name
            m.push((0,0,.45)); m.surf('limestone',LS,1.25); P=[(-5.4,-4),(5.4,-4),(5.4,10.6),(3.0,10.6),(2.4,12.0),(-2.4,12.0),(-3.0,10.6),(-5.4,10.6)]; H_=[dict(p=arch(0,.05,4.6,4.9,2.3),d=.3,fill=None,rev=0xcdbd96)]+[dict(p=arch(x,6.9,1.1,2.3,.55),d=.3,fill='glass',room=(OFFICE,4.6),frame=0xe8e2d0,bars=(2,2),small=1) for x in(-3.6,0,3.6)]; wall(m,P,H_); m.surf('limestone',QU)
            if not lt: trim(m,arch(0,.05,4.6,4.9,2.3),.5,.14,0,True); [m.slab(x0,x1,y,y+.3,-.3,.2,.03) for x0,x1,y in((-5.6,-2.9,10.6),(2.9,5.6,10.6),(-2.6,2.6,12.0))]
            for s in(-1,1): q=[(s*5.4,-4,0),(s*5.4,-4,-2.),(s*5.4,10.6,-2.),(s*5.4,10.6,0)]; m.surf('limestone',LS); m.quad(*(q if s>0 else q[::-1]),uv=((0,0),(.7,0),(.7,5),(0,5)))
            m.push((0,0,-2.),(0,math.pi,0)); wall(m,[(-x,max(y,8.)) for x,y in P[::-1]],[]); m.pop(); m.surf('limestone',QU); m.quad((-5.4,10.6,0),(5.4,10.6,0),(5.4,10.6,-2),(-5.4,10.6,-2)); m.surf('concrete',0xcfc2a2); m.quad((-2.5,12.,0),(2.5,12.,0),(2.5,12.,-2),(-2.5,12.,-2)); m.col(0x2c3a34,SIGN); say(m,'QUADRANGLE',(0,6.12,.04),.52,'block'); m.pop(); [lamp(m,s*3.4,3.4,1.2,0xffd9a0,10,1.) for s in(-1,1)]
            if not lt: m.col(DK); [m.box((.3,.5,.3),(s*3.3,3.4,.2)) for s in(-1,1)]; m.col(0xffe2ac,NIGHT); [m.box((.2,.34,.2),(s*3.3,3.38,.27)) for s in(-1,1)]
        m.pop()
    # the clock tower: 27 m of limestone, narrower toward the top
    m.surf('limestone',LS,1.25); b0,b1=2.9,2.35; Hh=23.; P=lambda b:rect(2*b,2*b)
    for i in range(4):
        m.push((0,0,0),(0,i*math.pi/2,0)); S=METRES['limestone']; q=[(-b0,-4,b0),(b0,-4,b0),(b1,Hh,b1),(-b1,Hh,b1)]; m.surf('limestone',LS,1.25); m.quad(*q,uv=((-b0/S,0),(b0/S,0),(b1/S,Hh/S),(-b1/S,Hh/S))); m.push((0,0,0)); 
        for y,h,w in((8.,1.7,.5),(13.,1.7,.5)): zz=b0-(b0-b1)*(y+4)/(Hh+4)+.02; m.col(DK); m.slab(-w/2,w/2,y,y+h,zz-.3,zz+.03)
        zz=b0-(b0-b1)*(18.6+4)/(Hh+4); m.push((0,18.9,zz)); m.surf('limestone',QU); m.cyl(1.35,.16,(0,0,0),r=(math.pi/2,0,0),n=12 if lt else 28); m.col(0xf4f0e2,SIGN); m.cyl(1.15,.20,(0,0,0),r=(math.pi/2,0,0),n=12 if lt else 28); m.col(DK); m.push((0,0,.23)); m.push((0,0,0),(0,0,-.9)); m.slab(-.05,.05,-.1,.66,0,.03); m.pop(); m.push((0,0,.02),(0,0,.45)); m.slab(-.035,.035,-.14,.95,0,.03); m.pop(); [(m.push((0,0,0),(0,0,-TAU*k/12)),m.slab(-.03 if k%3 else -.05,.03 if k%3 else .05,.92,1.08,0,.02),m.pop()) for k in range(12)] if not lt else None; m.pop(); m.pop()
        if i==0: door_at(m,0,b0,1.0,2.2,0,'office'); m.col(GN); m.slab(-.55,.55,.05,2.2,b0-.2,b0+.03)
        m.pop(); m.pop()
    m.surf('limestone',QU,1.2); [molding(m,P(b0-(b0-b1)*(y+4)/(Hh+4)),y,[(0,0),(.14,.05),(.14,.35),(0,.4)]) for y in(5.6,16.)]; molding(m,P(b1),Hh-.4,[(0,0),(.35,.4),(.35,.8),(.6,1.1),(.6,1.5),(0,1.5)]); m.surf('limestone',LS,1.25); Z=rect(4.2,4.2); 
    for i in range(4): L_=edge(m,ccw(Z),i); wall(m,[(-2.1,Hh+1.),(2.1,Hh+1.),(2.1,Hh+3.6),(-2.1,Hh+3.6)],[dict(p=arch(x,Hh+1.7,.8,1.4,.4),d=.3,fill=0x39423e) for x in(-.95,.95)]); m.pop()
    m.surf('limestone',QU); molding(m,Z,Hh+3.5,[(0,0),(.3,.2),(.3,.5),(0,.5)]); m.surf('seam',RF); pyramid(m,4.2,4.2,Hh+3.95,2.3,over=.35); m.col(0x9aa09a); m.cyl(.05,4.6,(0,Hh+6.1,0),r1=.03,n=5); sol(m,-2.9,2.9,-2.9,2.9,-4,26); lamp(m,0,19,6,0xfff0c8,12,.8)
    # paths, trees and guns in the court
    m.surf('concrete',0xcfc2a2); [m.quad((x0,.05,z1),(x1,.05,z1),(x1,.05,z0),(x0,.05,z0),uv=((x0/3,-z1/3),(x1/3,-z1/3),(x1/3,-z0/3),(x0/3,-z0/3))) for x0,x1,z0,z1 in((-1.8,1.8,6.,D/2-T),(-1.8,1.8,-D/2+T,-6.),(-W/2+T,-6.,-1.4,1.4),(6.,W/2-T,-1.4,1.4),(-6.,6.,-6.,6.))]
    for i,(x,z,k) in enumerate(((-30,-28,'tree_liveoak1'),(32,-30,'tree_pecan1'),(-34,30,'tree_pecan2'),(30,34,'tree_liveoak2'),(-54,-8,'tree_liveoak3'),(52,10,'tree_liveoak1'),(-12,46,'tree_elm1'),(14,-48,'tree_elm2'),(-52,44,'tree_magnolia'),(52,-46,'tree_magnolia'))): prop(m,k,x,z,i*1.3,1.+.1*(i%3))
    for s in(-1,1): prop(m,'prop_cannon',s*7,9,s*.3,1.); prop(m,'prop_bench',s*8.5,0,-s*math.pi/2,1.); prop(m,'prop_cannon',s*8,D/2+5,0,1.); prop(m,'prop_flagpole',s*13,D/2+4,0,1.); prop(m,'prop_lamp_park',s*4,30,0,1.); prop(m,'prop_lamp_park',s*4,-30,0,1.)
    finish(m,reach=2.4)
# ============================================================ THE JAPANESE TEA GARDEN: the round house of stone and palm thatch over the lily pond, footbridges, an island, the fall, the gate of posts like tree trunks
def footbridge(m,A,B,W,rise,foot,ST,span=.80,deckc=0xb8a888,n=None,rail=.85):      # a humpbacked bridge of stone from A to B (points on the walk); foot: how deep its feet go
    lt=LITE[0]; n=n or (6 if lt else 14); A,B=Vector(A),Vector(B); d=B-A; L_=math.hypot(d.x,d.z); m.push(tuple(A),(0,math.atan2(d.x,d.z),0)); h=lambda t: d.y*t+rise*math.sin(math.pi*t); a0,a1=(1-span)/2,(1+span)/2; inn=lambda t: foot+(h(.5)-.45-foot)*math.sqrt(max(0,1-((t-.5)/(span/2))**2)) if a0<t<a1 else foot
    T=sorted(set([0,1,a0,a1]+[a0+(a1-a0)*(.5-.5*math.cos(math.pi*k/n)) for k in range(1,n)])); m.surf('rubble',ST,1.1)
    for t0,t1 in zip(T,T[1:]):
        z0,z1=t0*L_,t1*L_; i0,i1=inn(t0+1e-6),inn(t1-1e-6)
        for s in(-1,1):
            q=[(s*W,i0,z0),(s*W,i1,z1),(s*W,h(t1)+rail,z1),(s*W,h(t0)+rail,z0)]; q=q if s<0 else q[::-1]; m.quad(*q,uv=[(p[2]/3,p[1]/3) for p in q]); q=[(s*(W-.3),h(t0),z0),(s*(W-.3),h(t1),z1),(s*(W-.3),h(t1)+rail,z1),(s*(W-.3),h(t0)+rail,z0)]; q=q if s>0 else q[::-1]; m.quad(*q,uv=[(p[2]/3,p[1]/3) for p in q]); q=[(s*W,h(t0)+rail,z0),(s*W,h(t1)+rail,z1),(s*(W-.3),h(t1)+rail,z1),(s*(W-.3),h(t0)+rail,z0)]; m.quad(*(q if s<0 else q[::-1]))
        if t0>=a0-1e-6 and t1<=a1+1e-6: m.quad((W,i0,z0),(W,i1,z1),(-W,i1,z1),(-W,i0,z0),uv=((0,z0/3),(0,z1/3),(.8,z1/3),(.8,z0/3)))
        m.surf('concrete',deckc); m.quad((-W,h(t1),z1),(W,h(t1),z1),(W,h(t0),z0),(-W,h(t0),z0),uv=((0,z1/3),(.8,z1/3),(.8,z0/3),(0,z0/3))); m.surf('rubble',ST,1.1)
    k=max(6,int(L_/1.6))
    for j in range(k): t0,t1=j/k,(j+1)/k; y=max(h(t0),h(t1)); sol(m,-W+.3,W-.3,t0*L_,t1*L_,y-1.2,y,'step'); [sol(m,*sorted((s*W,s*(W-.3))),t0*L_,t1*L_,y-1.2,y+rail) for s in(-1,1)]
    m.pop()
@land
def teagarden():
    m=new('teagarden'); lt=LITE[0]; R=rnd('tea'); RB=stains(0xcbb994,.10,.25,131,.06); TH=lambda P,N: np.clip(np.tile(rgb(0xb89a62),(len(P),1))*(1+.16*np.sin(P[:,1:2]*9+P[:,:1]*2.1)+.10*np.sin(np.arctan2(P[:,:1],P[:,2:3])*40)),0,1); WD=0x6a5038; WY=-1.1
    # the round house
    r0=9.2; n=12; m.surf('rubble',RB); m.cyl(r0+.6,4.2,(0,-4.1,0),n=16 if lt else 32); m.surf('ashlar',0xc9b48c); m.lathe([(r0+.6,.11),(.01,.11)],16 if lt else 32,(0,0,0),caps=False); sol(m,-r0*.72,r0*.72,-r0*.72,r0*.72,-4,.11,'floor'); sol(m,-r0,r0,-r0*.4,r0*.4,-4,.11,'floor'); sol(m,-r0*.4,r0*.4,-r0,r0,-4,.11,'floor')
    for i in range(n):
        t=TAU*(i+.5)/n; x,z=math.sin(t)*(r0-.5),math.cos(t)*(r0-.5); m.surf('rubble',RB); m.lathe([(.62,.1),(.56,.6),(.46,1.4),(.42,3.1),(.52,3.5)],5 if lt else 9,(x,0,z),caps=False); sol(m,x-.42,x+.42,z-.42,z+.42,0,3.5)
        if i%3!=1:
            t2=TAU*(i+1.5)/n; a=np.array((x,z)); b=np.array((math.sin(t2)*(r0-.5),math.cos(t2)*(r0-.5))); c=(a+b)/2; m.push((c[0],0,c[1]),(0,math.atan2(c[0],c[1]),0)); L_=np.linalg.norm(b-a); m.surf('rubble',RB); m.slab(-L_/2+.3,L_/2-.3,.1,.78,-.2,.2); m.surf('ashlar',0xd8c8a2); m.slab(-L_/2+.25,L_/2-.25,.78,.88,-.26,.26); sol(m,-L_/2,L_/2,-.25,.25,0,.88); m.pop()
    N=14 if lt else 32; m.surf('planks',0xa07c54); m.lathe([(r0+.3,3.45),(r0+.3,3.75),(r0-.5,3.75)],N,(0,0,0),caps=False)
    def cone(ra,ya,rb,yb,lip=.35):      # a skirt of thatch with a ragged edge
        m.col(TH); V=[]; F=[]; K=N*2 if not lt else N
        for k in range(K): t=TAU*k/K; j=.0 if lt else .16*(k%2)+.10*math.sin(k*2.3); V+=[(math.sin(t)*(ra+j),ya-j*.5,math.cos(t)*(ra+j)),(math.sin(t)*rb,yb,math.cos(t)*rb),(math.sin(t)*(ra-lip),ya+.02-.18,math.cos(t)*(ra-lip))]
        for k in range(K): a=k*3; b=(k+1)%K*3; F+=[(a,b,b+1,a+1),(b,a,a+2,b+2)]
        m.mesh(V,F); 
    Y=lambda r: 3.05+(r0+1.7-r)*.505
    for q in range(2 if lt else 6): w=(r0+1.7-2.9)/(2 if lt else 6); ra=r0+1.7-q*w; cone(ra+(.12 if q else 0),Y(ra)-(.0 if not q else .02),max(2.9,ra-w-.35),Y(max(2.9,ra-w-.35))+.10)
    m.col(0xa88650); m.lathe([(2.9,Y(2.9)-.12),(r0+1.35,Y(r0+1.35)-.10)][::-1],N,(0,0,0),caps=False,flip=True) if False else m.mesh([(math.sin(TAU*k/N)*r,Y(r)-.12,math.cos(TAU*k/N)*r) for r in(r0+1.4,2.9) for k in range(N)],[(k,N+k,N+(k+1)%N,(k+1)%N) for k in range(N)],flip=True) if not lt else None
    m.surf('planks',0xb08c60); lid(m,ccw(ngon(N//2,2.95)),7.35,False); m.surf('planks',0x8a6a46); m.lathe([(2.5,7.0),(2.5,8.1)],N//2,(0,0,0),caps=False); cone(3.7,7.95,1.6,9.3,.3); cone(2.2,8.95,.05,10.35,.2) if not lt else cone(1.7,9.2,.05,10.3,.3); m.col(WD); m.lathe([(.22,10.1),(.10,10.7),(.24,10.9),(.02,11.5)],7,(0,0,0),caps=False)
    if not lt:      # rafters like a wheel, seen from below
        m.col(0x8c6b48); [m.tube([(math.sin(TAU*k/24)*(r0+1.2),Y(r0+1.2)-.24,math.cos(TAU*k/24)*(r0+1.2)),(math.sin(TAU*k/24)*2.9,Y(2.9)-.24,math.cos(TAU*k/24)*2.9)],.085,n=4) for k in range(24)]; [m.tube([(math.sin(TAU*k/24)*r,y,math.cos(TAU*k/24)*r) for k in range(25)],.06,n=4) for r,y in((6.9,Y(6.9)-.32),(4.7,Y(4.7)-.32))]
        m.surf('rubble',RB); m.lathe([(1.5,.1),(1.5,.55),(1.2,.62)],12,(0,0,0),caps=False); m.surf('ashlar',0xd8c8a2); m.lathe([(1.55,.55),(1.55,.68),(.01,.68)],12,(0,0,0),caps=False); sol(m,-1.4,1.4,-1.4,1.4,0,.68)
    lamp(m,0,3.2,0,0xffd49a,13,1.); m.col(0xffdca8,NIGHT); m.ball(.17,(0,4.6,0),8,6); [lamp(m,math.sin(t)*8,2.6,math.cos(t)*8,0xffc884,7,.6) for t in(1.,3.1,5.2)]
    # the island with its palm, and the three bridges
    ix,iz=4.,-34.; m.surf('rubble',RB); m.lathe([(5.6,-4.2),(5.2,-1.4),(4.6,-.5),(4.2,-.3)],9 if lt else 16,(ix,0,iz),caps=False); m.col(0x7c9a48); m.lathe([(4.3,-.32),(2.4,.10),(.01,.2)],9 if lt else 16,(ix,0,iz),caps=False); sol(m,ix-3.8,ix+3.8,iz-3.8,iz+3.8,-4,-.05,'floor'); prop(m,'tree_palm2',ix+1.6,iz-1.4,.4,1.05,0.); prop(m,'tree_fern',ix-2.,iz+1.4,.4,1.,-.1); prop(m,'tree_fern',ix+2.6,iz+1.6,2.4,.9,-.1)
    footbridge(m,(3.2,.05,-9.4),(3.8,-.15,-31.),1.25,1.25,-3.7,RB,.62); footbridge(m,(7.4,-.15,-34.4),(24.4,-.35,-35.6),1.1,.95,-3.7,RB,.70); footbridge(m,(1.2,-.15,-37.),(-18.8,-.5,-49.8),1.1,1.1,-3.7,RB,.66)
    # the fall: a wall of quarry rock on the west side, the water in white strands, foam below
    m.push((-21.5,0,-62.),(0,math.radians(62),0)); m.surf('rubble',stains(0xb8a684,.16,.5,133,.0)); K=5 if lt else 11; P=[[(-9+18*i/K+.5*math.sin(i*2.1+j),-3.8+j*2.55,(-1.0*j*.35)+.8*math.sin(i*1.7+j*2.2)*.55-abs(i/K-.5)*2.2) for i in range(K+1)] for j in range(5)]
    for j in range(4):
        for i in range(K): m.quad(P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i],uv=((i*.55,j*.85),(i*.55+.55,j*.85),(i*.55+.55,j*.85+.85),(i*.55,j*.85+.85)))
    for i in range(K): m.quad(P[4][i],P[4][i+1],(P[4][i+1][0],6.2,-7),(P[4][i][0],6.2,-7))
    for i in range(K): m.quad((P[4][i+1][0],-1.,-9.5),(P[4][i][0],-1.,-9.5),(P[4][i][0],6.2,-7),(P[4][i+1][0],6.2,-7),uv=((i*.55+.55,0),(i*.55,0),(i*.55,2.5),(i*.55+.55,2.5)))
    for e,k_ in((0,-1),(K,1)): q=[P[0][e],(P[4][e][0],-3.8,-9.5),(P[4][e][0],6.2,-7),P[4][e]]; m.quad(*(q if k_>0 else q[::-1]))
    for q in range(7 if not lt else 3): x=(-2.6+q*.87) if not lt else (-1.8+q*1.8); w=.34 if not lt else .8; m.col([0xdcecf0,0xc4e0ea,0xeef6f8][q%3],WIND); z=1.25+.12*math.sin(q*2.); m.quad((x-w,WY,z+.35),(x+w,WY,z+.35),(x+w*.8,6.1,z-1.7),(x-w*.8,6.1,z-1.7))
    m.col(0xf2f8fa); [m.ball(.55+.25*R.random(),(-2.9+k*.72,WY-.05,1.9+.4*R.random()),7,4,(1.3,.35,1.)) for k in range(9 if not lt else 3)]; m.pop()
    # stones at the water's edge, lilies, reeds
    LK=[(858,-3897),(875,-3889),(877,-3898),(882,-3903),(896,-3904),(900,-3907),(911,-3925),(907,-3936),(912,-3960),(903,-3970),(896,-3973),(889,-3972),(880,-3965),(872,-3951),(868,-3933),(857,-3907)]; LK=[(x-887.7,z+3890.6) for x,z in LK]
    if not lt:
        for i in range(len(LK)):
            a,b=np.array(LK[i]),np.array(LK[(i+1)%len(LK)]); L_=np.linalg.norm(b-a); k=max(1,int(L_/3.4))
            for j in range(k): p=a+(b-a)*(j+R.random()*.8)/k; q=.45+.5*R.random(); m.surf('rubble',RB,1.4); m.ball(q,(p[0]+R.uniform(-.8,.8),WY-.15+R.uniform(-.1,.25),p[1]+R.uniform(-.8,.8)),6,4,(1.2,.62,1.),)
        poly=Polygon(LK).buffer(-2.2); from shapely.geometry import Point as Pt; c=0
        while c<54:
            x,z=R.uniform(-32,26),R.uniform(-84,0)
            if not poly.contains(Pt(x,z)) or math.hypot(x-ix,z-iz)<6.6: continue
            c+=1; r=.32+.34*R.random(); m.col(R.choice([0x5c8a3a,0x6c9a44,0x4c7a36])); m.lathe([(r,0),(.01,.015)],7,(x,WY+.03,z),caps=False)
            if c%3==0: m.col(R.choice([0xf0b8cc,0xf6e6ee,0xe886a8])); m.lathe([(.03,0),(.17,.12),(.06,.14)],6,(x,WY+.04,z),caps=False)
    for i,(x,z,k,y) in enumerate(((-15,3,'tree_cane',0),(-20,-10,'tree_banana',.2),(17,-20,'tree_cypress1',-.3),(-23,-30,'tree_cypress2',.6),(28,-48,'tree_cane',.6),(26,-22,'tree_banana',0),(13.6,-3.2,'tree_fern',0),(-12,-9.,'tree_fern',-.4),(24,-60,'tree_palm1',.5),(-3,12.5,'tree_banana',0),(-13,11,'tree_palm2',0),(24,-8,'tree_liveoak2',0),(-30,-44,'tree_cypress1',3.),(12,-88,'tree_cane',6))): prop(m,k,x,z,i*1.1,1.,y)
    [prop(m,'prop_lamp_park',x,z,0,1.) for x,z in((11.6,-10.2),(-11,8),(22.6,-31.5))]; [prop(m,'prop_bench',x,z,y,1.) for x,z,y in((15.5,-10.5,-math.pi/2),(-12.6,3,math.pi/2))]
    # the gate: posts like tree trunks, two beams with lifted ends, the name on a board
    m.push((12.8,-.15,13.4),(0,math.radians(66),0)); BK=stains(0x9a8064,.14,1.2,134,.05); m.surf('bark',BK,1.); [ (m.lathe([(.62,-1.),(.46,.2),(.36,1.6),(.34,4.6),(.40,5.4)],7 if lt else 12,(s*2.7,0,0),caps=False),sol(m,s*2.7-.36,s*2.7+.36,-.36,.36,-1,5.4)) for s in(-1,1)]
    m.tube([(-4.9,5.95,0),(-3.4,5.55,0),(0,5.4,0),(3.4,5.55,0),(4.9,5.95,0)],.30,n=5 if lt else 9); m.tube([(-3.7,4.35,0),(3.7,4.35,0)],.22,n=5 if lt else 8); m.surf('planks',0xc9a878); m.slab(-2.2,2.2,4.55,5.15,-.08,.08); m.col(0x3a2a20,SIGN); say(m,'JAPANESE TEA GARDEN',(0,4.86,.1),.27,'block'); m.push((0,0,0),(0,math.pi,0)); say(m,'JAPANESE TEA GARDEN',(0,4.86,.1),.27,'block'); m.pop(); lamp(m,0,3.8,1.2,0xffd49a,8,.8); m.pop()
    m.surf('concrete',0xc4b492); [ (lambda a,b,w: (lambda d,nn: m.quad(*[(p[0],.10+0*p[0],p[1]) for p in (a-nn*w,a+nn*w,b+nn*w,b-nn*w)][::(1 if (nn[0]*d[1]-nn[1]*d[0])<0 else -1)]))((b-a)/np.linalg.norm(b-a),np.array((-(b-a)[1],(b-a)[0]))/np.linalg.norm(b-a)))(np.array(a,float),np.array(b,float),w) for a,b,w in(((7.6,7.),(12.8,13.4),1.6),)]
    finish(m,reach=2.)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
