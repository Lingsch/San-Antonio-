# m_land8.py [names]: a basilica, a synagogue and three temples, a planetarium and a small old picture house on their real buildings (skins, the middle of the building is (0, 0)), and three places to walk about:
# the bathhouse ruins by the river, the big playground on the south side, the birdwatchers' deck at Mitchell Lake
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land3 import rowwall
from m_land6 import church,cross_
from m_land7 import high,cornice,blade
from m_land5 import eaves
from m_land2 import awn
import random
L={}
def land(f): L[f.__name__]=f; return f
def new(n): return Land('bld_'+n)
def box_(w,d): return [(-w/2,d/2),(w/2,d/2),(w/2,-d/2),(-w/2,-d/2)]
def drum(m,x,z,r,y0,y1,c,tc,n=8,win=1.3,lit='stained',dc=0x8a4a34,dl='tileroof',k=.92,lan=True):      # a ring of windows under a dome
    lt=LITE[0]; m.push((x,0,z)); P=[(r*math.sin(TAU*(j+.5)/n),r*math.cos(TAU*(j+.5)/n)) for j in range(n)]
    for i in range(n):
        L_=edge(m,P,i); big(m,'limestone',c); wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,y1),(-L_/2,y1)],[dict(p=arch(0,y0+.9,min(win,L_*.5),y1-y0-1.7,min(win,L_*.5)/2),d=.35,fill=lit,seed=i+3,rev=tc)] if L_>1.4 and not lt else []); m.surf('concrete',tc); m.slab(-L_/2-.05,L_/2+.05,y1-.3,y1+.25,-.2,.35); m.slab(-L_/2-.03,L_/2+.03,y0,y0+.3,0,.2); m.pop()
    m.surf(dl,dc); q=4 if lt else 9; m.lathe([(r*1.02*math.cos(math.pi/2*j/q),y1+.2+r*k*math.sin(math.pi/2*j/q)) for j in range(q)]+[(.3,y1+.2+r*k)],10 if lt else 28,(0,0,0),caps=False)
    if lan: m.surf('concrete',tc); h=r*.16; m.cyl(h*1.1,h*2.4,(0,y1+r*k-.1,0),n=8); m.surf(dl,dc); m.lathe([(h*1.5,y1+r*k+h*2.3),(h*.9,y1+r*k+h*3.2),(.03,y1+r*k+h*3.9)],8,(0,0,0),caps=False)
    m.pop(); return y1+.2+r*k+(r*.16*3.8 if lan else 0)
# ============================================================ THE LITTLE FLOWER: 1931, two towers, a high dome over the crossing
@land
def littleflower():
    def more(m):
        big(m,'limestone',0xd8c49a); m.push((0,0,-8.)); m.slab(-8.6,8.6,12.,17.,-8.,8.); m.pop(); y=drum(m,0,-8.,7.2,16.9,21.4,0xd8c49a,0xf0e6cc,12,1.5); cross_(m,0,y-.2,-8.,2.6,0xc9a24a); lamp(m,0,19.,-8.,0xffe2b0,14,.7)
        if not LITE[0]: m.surf('ashlar',0xf0e6cc); trim(m,arch(0,8.4,2.2,4.4,1.1),.0,.0) if 0 else None
    church('littleflower',box_(27.75,46.78),[(-8.9,8.9,-23.3,23.42,13.2,19.2,'v',dict(rr=2.4))],[(-11.0,20.3,5.8,27.,'dome',0x9a4c34,dict(belfry=6.)),(11.0,20.3,5.8,27.,'dome',0x9a4c34,dict(belfry=6.))],0xd8c49a,0xf0e6cc,0xb0583a,'limestone',low=8.6,pt=0,stl='tileroof',seed=21,door=(0.,23.39),win=(1.5,4.9),pr=(('prop_lampold',4.6,27.6),('prop_lampold',-4.6,27.6),('prop_bench',9.,25.8),('tree_rose',-6.2,25.2),('tree_rose',6.2,25.2)),more=more)
@land
def stsophia():
    def more(m): y=drum(m,0,-2.,5.4,9.6,12.6,0xecdcb8,0xf6eeda,12,1.0,dc=0xa8583a); cross_(m,0,y-.2,-2.,1.9,0xc9a24a)
    church('stsophia',box_(29.75,34.25),[(-7.4,7.4,-17.1,17.15,9.2,12.6,'v',dict(rr=1.5))],[(-11.2,13.6,4.6,16.5,'tile',0xb0583a,dict(ch=2.2,belfry=4.))],0xc98a62,0xf2e6cc,0xb0583a,'brick',low=6.4,pt=0,stl='tileroof',seed=22,door=(0.,17.13),win=(1.3,3.4),pr=(('prop_lampold',4.,20.),('prop_bench',-5.,19.4),('tree_cypress1',13.,20.,0,.7)),more=more)
# ============================================================ THE SYNAGOGUE BY SAN PEDRO SPRINGS: 1927, pale stone, three tall arches between columns, a wide dome of red tile
def david(m,x,y,r,t,d):
    for q in(0,1): P=[(x+r*math.sin(TAU*k/3+q*math.pi),y+r*math.cos(TAU*k/3+q*math.pi)) for k in range(3)]; [m.tube([(P[k][0],P[k][1],d),(P[(k+1)%3][0],P[(k+1)%3][1],d)],t,4) for k in range(3)]
@land
def bethel():
    m=new('bethel'); lt=LITE[0]; W,D_=67.12,65.18; LS=0xdccaa2; TC=0xf0e6cc; TL=0xa8523a; FR=0x4a3a2c; O=box_(W,D_); Q=ccw(O); ed,ud=outside(O,(0.,D_/2)); m.surf('ashlar',0xb8ac94); walls(m,O,-4.,.04); low=8.2; H=15.6; A=(-20.,20.,-8.,D_/2)
    for i in range(4):
        L_=edge(m,O,i); f=i==ed
        if f:
            for s in(-1,1): w=W/2-20.; rowwall(m,w,0,low,4,[(1.1,1.3,2.0,0,OFFICE),(4.7,1.3,2.3,1,OFFICE)],'limestone',stains(LS,.06,.3,31+s,.06),FR,TC,TC,s*3,trims=1,x0=s*(20.+w/2)); m.surf('concrete',TC); a,b=sorted((s*20.,s*W/2)); m.slab(a,b,low-.2,low+.7,-.3,.2)
        else: rowwall(m,L_,0,low,14,[(1.1,1.3,2.0,0,OFFICE),(4.7,1.3,2.3,1,OFFICE)],'limestone',stains(LS,.06,.3,33+i,.06),FR,TC,TC,i*9,trims=1 if i!=2 else 0,bars=(2,2)); m.surf('concrete',TC); m.slab(-L_/2,L_/2,low-.2,low+.7,-.3,.2)
        m.pop()
    m.surf('flatroof',0xb8ae9a); lid(m,O,low+.05); P=[(A[0],A[3]+.03),(A[1],A[3]+.03),(A[1],A[2]),(A[0],A[2])]
    for i in range(4):
        L_=edge(m,P,i); a,b=ccw(P)[i],ccw(P)[(i+1)%4]; f=abs((a[1]+b[1])/2-A[3])<.2; big(m,'limestone',stains(LS,.06,.3,41+i,.05)); y0=0 if f else low
        hs=[dict(p=arch(q*7.4,4.2,3.6,8.6,1.8),d=.7,fill='stained',seed=11+q,rev=TC) for q in(-1,1)]+[dict(p=arch(0,4.6,3.6,8.2,1.8),d=.7,fill='stained',seed=14,rev=TC),dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=TC,open=1)]+[dict(p=arch(q*15.4,2.0,1.4,3.4,.7),d=.4,fill='stained',seed=17+q,rev=TC) for q in(-1,1)] if f else [dict(p=arch(-L_/2+(k+.5)*L_/5,low+1.3,2.2,4.6,1.1),d=.5,fill='stained',seed=k+i*5,rev=TC) for k in range(5)]
        wall(m,[(-L_/2,y0),(L_/2,y0),(L_/2,H),(-L_/2,H)],hs if not lt or f else []); m.surf('concrete',TC); m.slab(-L_/2-.05,L_/2+.05,H-1.5,H-1.2,0,.2); m.slab(-L_/2-.1,L_/2+.1,H-.25,H+.2,-.4,.5); m.slab(-L_/2,L_/2,H+.2,H+.9,-.35,.0)
        if not lt: [trim(m,h['p'],.26,.12) for h in hs if h['fill']]; [m.slab(x-.12,x+.12,H-.55,H-.25,.05,.42) for x in np.linspace(-L_/2+.4,L_/2-.4,int(L_/1.0))]
        if f:
            m.surf('ashlar',TC); [column(m,x,1.15,3.5,9.,.42,'corinth') for x in(-10.2,-4.6,4.6,10.2)]; [m.slab(x-.7,x+.7,0,3.5,0,1.8) for x in(-10.2,-4.6,4.6,10.2)]; m.slab(-11.4,11.4,12.5,13.6,0,1.9); m.slab(-11.7,11.7,13.6,13.9,0,2.2)
            if not lt: real_door(m,0,0.,top=3.0,c=FR); door_at(m,0,.1,2.,2.3,0,'open'); lamp(m,0,3.7,1.6,0xffd890,11,1.2); m.col(0xc9a24a); david(m,0,13.05,.0001,.0001,1.95) if 0 else None; m.surf('concrete',TC); trim(m,ring(0,14.6,.0001),.0,.0) if 0 else None; m.col(0xb8923a); m.push((0,0,0)); david(m,0,3.75,.5,.035,.12); m.pop()
        m.pop()
    m.surf('flatroof',0xb8ae9a); lid(m,P,H-.05); y=drum(m,0,12.4,13.2,H-.1,H+3.4,LS,TC,16,1.7,dc=TL,k=.74); lamp(m,0,H+2,12.4,0xffe2b0,18,.7)
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,low+.05) for x,z in((-26,-4),(26,10),(0,-22),(-14,-24))]; [prop(m,'prop_lampold',q*5.2,D_/2+4.6) for q in(-1,1)]; [prop(m,'tree_cypress1',q*17.5,D_/2+3.2,0,.7) for q in(-1,1)]; prop(m,'prop_bench',9.,D_/2+3.4)
    finish(m,reach=2.4)
# ============================================================ THE BUDDHIST TEMPLE ON THE NORTHWEST SIDE: yellow walls, red columns, two roofs of tile with corners that turn up
@land
def buddhist():
    m=new('buddhist'); lt=LITE[0]; W,D_=22.5,29.; YL=0xe8c878; RD=0xa8342a; TC=0xf4e8cc; TL=0xb0502c; GD=0xd8a83a; O=box_(W,D_); ed,ud=outside(O,(0.,D_/2)); m.surf('concrete',0xc8bca4); walls(m,O,-4.,.04); H=5.2
    for i in range(4):
        L_=edge(m,O,i); f=i==ed; n=5 if f else 6; w=L_/n; hs=[dict(p=ring(-L_/2+(k+.5)*w,2.7,.95),d=.3,fill='glass',room=(HALL,.6),frame=RD,rev=TC) for k in range(n) if not f or abs(-L_/2+(k+.5)*w)>w*.6]+([dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=RD,open=1)] if f else []); big(m,'stucco',stains(YL,.05,.3,51+i,.06)); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.col(RD); m.slab(-L_/2,L_/2,H-.9,H-.45,0,.12)
        if not lt:
            m.col(RD); [trim(m,h['p'],.14,.08) for h in hs if h['fill']]
            if f: real_door(m,0,0.,top=3.0,c=0x7a2a20); door_at(m,0,.1,2.,2.3,0,'open'); lamp(m,0,3.6,1.5,0xffd890,11,1.2)
        m.pop()
    m.surf('stucco',0xd8c8a4); m.slab(-W/2-.2,W/2+.2,-.6,.12,D_/2,D_/2+3.6); m.col(RD); [m.cyl(.24,H-.3,(x,.1,D_/2+3.),n=6 if lt else 12) for x in(-9.6,-5.,-1.9,1.9,5.,9.6)]; m.col(GD); [m.cyl(.30,.18,(x,H-.7,D_/2+3.),n=8) for x in(-9.6,-5.,-1.9,1.9,5.,9.6)] if not lt else None
    m.push((0,0,1.4)); E=eaves(m,W+3.6,D_+5.6,W-7.,H-.1,3.4,.9,TL,n=4 if lt else 10,k=3 if lt else 5,under=0x8a3a28,rd=6.,power=1.35); m.pop()
    big(m,'stucco',YL); m.push((0,0,.5)); m.slab(-6.2,6.2,H+2.,H+5.,-7.6,7.6); m.col(RD); m.slab(-6.3,6.3,H+4.4,H+4.75,-7.7,7.7); [m.slab(x-.12,x+.12,H+2.6,H+5.,7.6,7.72) for x in np.linspace(-6,6,7)]; eaves(m,17.4,20.2,9.,H+4.9,3.2,.95,TL,n=4 if lt else 10,k=3 if lt else 5,under=0x8a3a28,power=1.35); m.col(GD); m.slab(-4.7,4.7,H+8.05,H+8.45,-.16,.16); [m.lathe([(.28,H+8.),(.34,H+8.7),(.12,H+9.3),(.02,H+9.9)],6,(q*4.7,0,0),caps=False) for q in(-1,1)]; m.pop()
    if not lt:
        m.col(0x7a2a20); m.box((4.4,.9,.1),(0,H-.0,D_/2+3.5)); m.col(GD); m.box((4.6,.08,.13),(0,H+.45,D_/2+3.5)); m.box((4.6,.08,.13),(0,H-.45,D_/2+3.5)); trim(m,ring(0,H,.30,12),.05,.02) if 0 else None
        for q in(-1,1): m.surf('ashlar',0xd8d0bc); m.lathe([(.42,0),(.42,.2),(.15,.3),(.15,1.2),(.44,1.34),(.44,1.42)],6,(q*4.6,0,D_/2+6.),caps=False); m.col(0xffdca8,NIGHT); m.box((.4,.4,.4),(q*4.6,1.62,D_/2+6.)); m.surf('ashlar',0xd8d0bc); m.lathe([(.66,1.82),(.14,2.2),(.02,2.4)],6,(q*4.6,0,D_/2+6.),caps=False); lamp(m,q*4.6,1.7,D_/2+6.,0xffcf90,6,.7)
        prop(m,'tree_magnolia',-9.6,D_/2+7.4,0,.8); prop(m,'tree_magnolia',9.6,D_/2+7.4,2,.8); prop(m,'prop_bench',0+7.4,D_/2+5.,0)
    m.surf('flatroof',0xb8ae9a); lid(m,O,H-.2); finish(m,reach=2.2)
# ============================================================ THE HINDU TEMPLE IN THE HILLS: white and cream, a tower of steps over the door, gold on every tip
@land
def hindutemple():
    m=new('hindutemple'); lt=LITE[0]; W,D_=21.5,33.; CR=0xf0e4cc; TC=0xf8f2e2; MR=0x9a3a34; GD=0xd8a83a; O=box_(W,D_); ed,ud=outside(O,(0.,D_/2)); m.surf('concrete',0xc8bca4); walls(m,O,-4.,.04); H=6.
    def tip(x,y,z,r): m.col(GD); m.lathe([(r*.5,0),(r,.5*r),(r*.95,r),(r*.35,1.5*r),(r*.5,1.8*r),(.02,2.9*r)],6 if lt else 10,(x,y,z),caps=False)
    def steps(x,z,w,d,y,n,sh,kx=.80,h=1.55):      # a tower of terraces, each with a ledge and small niches
        for k in range(n):
            a,b=w*kx**k,d*kx**k; big(m,'stucco',CR if k%2 else TC); m.push((x,0,z)); m.slab(-a/2,a/2,y,y+h,-b/2,b/2); m.surf('concrete',TC); m.slab(-a/2-.22,a/2+.22,y+h-.24,y+h,-b/2-.22,b/2+.22)
            if not lt:
                for s in(-1,1):
                    q=max(1,int(a/1.5))
                    for j in range(q): u=-a/2+(j+.5)*a/q; m.col(MR if (j+k)%2 else 0x2f6a70); m.slab(u-.30,u+.30,y+.18,y+h-.42,*sorted((s*b/2,s*(b/2+.07)))); m.col(GD); m.slab(u-.36,u+.36,y+h-.42,y+h-.34,*sorted((s*b/2,s*(b/2+.10))))
            m.pop(); y+=h; h*=.93
        r=w*kx**n*.42; big(m,'stucco',TC); m.lathe([(r*1.25,0),(r*1.4,r*.4),(r*1.1,r*.9),(r*.5,r*1.2),(.05,r*1.3)],8 if lt else 14,(x,y,z),caps=False); tip(x,y+r*1.2,z,max(.22,r*.35)); return y
    for i in range(4):
        L_=edge(m,O,i); f=i==ed; n=5 if f else 7; w=L_/n; hs=[dict(p=arch(-L_/2+(k+.5)*w,1.,1.5,3.3,.75,point=.6),d=.35,fill='glass',room=(HALL,.1),frame=MR,rev=TC) for k in range(n) if not f or abs(-L_/2+(k+.5)*w)>w*.6]+([dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=MR,open=1)] if f else []); big(m,'stucco',stains(CR,.04,.3,61+i,.05)); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.surf('concrete',TC); m.slab(-L_/2-.1,L_/2+.1,H-.3,H+.2,-.3,.5); m.col(MR); m.slab(-L_/2,L_/2,H-1.,H-.7,0,.1)
        if not lt:
            m.surf('concrete',TC); [trim(m,h['p'],.2,.1) for h in hs if h['fill']]; [m.slab(-L_/2+k*w-.22,-L_/2+k*w+.22,0,H-.3,0,.24) for k in range(n+1)]; q=int(L_/2.2); [ (big(m,'stucco',TC),m.lathe([(.34,H+.2),(.4,H+.6),(.12,H+1.0)],6,(-L_/2+(k+.5)*L_/q,0,0),caps=False),tip(-L_/2+(k+.5)*L_/q,H+.95,0,.13)) for k in range(q)]
            if f: real_door(m,0,0.,top=3.0,c=0x7a2a24); door_at(m,0,.1,2.,2.3,0,'open'); lamp(m,0,3.6,1.6,0xffd890,11,1.2)
        m.pop()
    m.surf('flatroof',0xd8d0bc); lid(m,O,H+.1); steps(0,D_/2-3.4,9.,6.2,H+.1,6,0); steps(0,-7.,9.4,9.4,H+.1,7,0,.82); [steps(q*6.8,4.,4.4,4.4,H+.1,3,0,.78,1.2) for q in(-1,1)]
    m.surf('concrete',TC); m.slab(-4.4,4.4,3.5,4.1,D_/2,D_/2+3.4); [column(m,x,D_/2+2.9,0,3.5,.24,'corinth') for x in(-3.8,-1.7,1.7,3.8)]; [sol(m,x-.25,x+.25,D_/2+2.65,D_/2+3.15,0,3.5) for x in(-3.8,-1.7,1.7,3.8)]
    if not lt: [prop(m,'prop_lampold',q*6.,D_/2+5.) for q in(-1,1)]; prop(m,'prop_bench',-8.,D_/2+3.); prop(m,'tree_palm1',8.6,D_/2+4.); prop(m,'tree_palm1',-9.6,D_/2+6.)
    finish(m,reach=2.2)
# ============================================================ THE PLANETARIUM AT THE COLLEGE: a silver dome on brick, a small dome with a slit for the telescope
@land
def planetarium():
    m=new('planetarium'); lt=LITE[0]; W,D_=10.75,56.46; BR=0xc08a62; TC=0xe8dcc4; SV=0xb8c4cc; O=box_(W,D_); ed,ud=outside(O,(0.,D_/2)); m.surf('concrete',0xb8ac94); walls(m,O,-4.,.04); H=9.6
    for i in range(4):
        L_=edge(m,O,i); f=i==ed; back_=i!=ed and L_<20
        if f:
            hs=[dict(p=arch(q*3.4,.3,2.2,3.3,0),d=.3,fill='glass',room=(HALL,0.),frame=0x3a3e42,bars=(2,2),rev=TC) for q in(-1,1)]+[dict(p=arch(0,0,4.5,3.0,0),d=.16,fill=None,rev=TC,open=1)]; hs[0]['p']=arch(-3.95,.3,1.7,3.3,0); hs[1]['p']=arch(3.95,.3,1.7,3.3,0); big(m,'brick',stains(BR,.06,.3,71,.05)); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.col(TC); m.slab(-L_/2-.2,L_/2+.2,3.7,4.1,0,2.4); m.col(0x2f4f7a); m.slab(-4.4,4.4,5.2,6.6,0,.1); m.col(0xf4f0e0,SIGN); say(m,'PLANETARIUM',(0,5.9,.13),.78,'round',max=8.2)
            if not lt: real_door(m,0,0.,w=4.1,h=2.27,top=3.0,wide=4.5,c=0x3a3e42); door_at(m,0,.1,4.,2.3,0,'open'); lamp(m,0,3.4,1.4,0xffe2b8,11,1.2); m.col(0xf0d060); [ (lambda s_: m.mesh([(x+s_*a,y+s_*b,.03) for a,b in((0,1),(.22,.22),(1,0),(.22,-.22),(0,-1),(-.22,-.22),(-1,0),(-.22,.22))]+[(x,y,.07)],[((k+1)%8,k,8) for k in range(8)]))(s) for x,y,s in((-3.6,8.2,.36),(-1.4,7.7,.24),(1.2,8.4,.42),(3.4,7.6,.28))]
        else: rowwall(m,L_,0,H,max(2,round(L_/4.7)),[(1.2,1.6,1.7,0,OFFICE),(5.2,1.6,1.9,0,OFFICE)],'brick',stains(BR,.06,.3,72+i,.05),0x3a3e42,TC,TC,i*7,trims=1)
        m.surf('concrete',TC); m.slab(-L_/2-.03,L_/2+.03,H-.3,H+.3,-.3,.14); m.pop()
    m.surf('flatroof',0xb8ae9a); lid(m,O,H-.1); m.surf('concrete',TC); m.cyl(5.1,1.5,(0,H-.1,D_/2-6.4),n=12 if lt else 32); m.surf('seam',SV); dome(m,5.0,0,H+1.4,D_/2-6.4,.98,ribs=12,ribc=0x98a4ac); m.surf('concrete',TC); m.cyl(2.4,1.8,(0,H-.1,D_/2-19.),n=10 if lt else 20); m.surf('seam',0xe0e4e6); dome(m,2.35,0,H+1.7,D_/2-19.,1.); 
    if not lt: m.col(0x24282c); m.push((0,H+1.7,D_/2-19.)); [m.quad((-.35,2.36*math.sin(a),2.38*math.cos(a)),(.35,2.36*math.sin(a),2.38*math.cos(a)),(.35,2.36*math.sin(b),2.38*math.cos(b)),(-.35,2.36*math.sin(b),2.38*math.cos(b))) for a,b in zip(np.linspace(.35,1.35,6),np.linspace(.35,1.35,6)[1:])]; m.pop(); [prop(m,'kit_rtu_s',0,z,0,1.,H-.1) for z in(-2,-16)]
    lamp(m,0,H+4,D_/2-2.,0xd8e4f4,12,.5); finish(m,reach=2.2)
# ============================================================ THE SMALL PICTURE HOUSE ON SAINT MARY'S STREET: 1947, cream stucco with round corners, a sign of neon as high as the house
@land
def josephine():
    m=new('josephine'); lt=LITE[0]; W,D_=42.91,19.75; CR=0xf0e2c4; TQ=0x3f8a86; RD=0xb8342c; TC=0xf8f0dc; O=box_(W,D_); ed,ud=outside(O,(0.,D_/2)); m.surf('concrete',0xb8ac94); walls(m,O,-4.,.04); H=7.6
    for i in range(4):
        L_=edge(m,O,i); f=i==ed
        if f:
            hs=[dict(p=arch(x,.9,2.2,2.4,0),d=.12,fill=0x24282c,rev=TQ) for x in(-6.8,-4.2,4.2,6.8)]+[dict(p=arch(x,2.2,2.6,1.6,.0),d=.3,fill='glass',room=(OFFICE,.6),frame=TQ,bars=(3,2),rev=TC) for x in(-17.4,-13.,13.,17.4)]+[dict(p=arch(0,0,4.5,3.0,0),d=.16,fill=None,rev=TQ,open=1)]; big(m,'stucco',stains(CR,.04,.3,81,.06)); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.surf('stucco',TC); m.slab(-8.6,8.6,0,H+2.2,-.4,.0) if 0 else None
            big(m,'stucco',CR); m.quad((-8.6,H,.02),(8.6,H,.02),(8.6,H+2.6,.02),(-8.6,H+2.6,.02)); m.slab(-8.6,8.6,H,H+2.6,-.5,.0); m.col(TQ); [m.slab(-L_/2,L_/2,y,y+.16,0,.06) for y in(5.2,5.6,6.)]; [m.slab(-8.6,8.6,y,y+.16,0,.08) for y in(H+.5,H+.9,H+1.3)]
            m.col(RD); m.slab(-8.,8.,3.5,4.7,0,2.6); m.col(0xfdf2d0,SIGN); m.slab(-7.7,7.7,3.68,4.52,2.6,2.63); m.col(0xffe2a0,NIGHT); m.slab(-7.7,7.7,3.46,3.5,.2,2.5)
            if not lt:
                m.col(RD); say(m,'TONIGHT  8 PM',(0,4.1,2.65),.56,'block',max=14.4); blade(m,0,H-1.6,H+7.4,.05,'THEATER',0xff8a70,TQ,1.7); real_door(m,0,0.,w=4.1,h=2.27,top=3.0,wide=4.5,c=TQ); door_at(m,0,.1,4.,2.3,0,'open'); lamp(m,0,3.3,1.5,0xffd890,12,1.4); lamp(m,0,H+2,2.5,0xff9a80,12,.7); m.col(0xffe0a0,NIGHT); [m.ball(.06,(x,3.42,z),5,3) for x in np.linspace(-7.2,7.2,13) for z in(.7,1.5,2.3)]
        else: rowwall(m,L_,0,H-.4,max(2,round(L_/6)),[(2.4,1.2,1.2,0,OFFICE)],'stucco',stains(CR,.05,.3,82+i,.08),TQ,TC,TC,i*5,trims=0,bars=(2,1))
        m.surf('concrete',TC); m.slab(-L_/2,L_/2,H-.4,H+.1,-.3,.1); m.pop()
    m.surf('flatroof',0xb8ae9a); lid(m,O,H-.1); big(m,'stucco',CR); m.push((0,H-.1,-3.)); m.slab(-9,9,0,2.4,-5.4,5.4); m.pop(); [prop(m,'kit_rtu_s',x,-2,0,1.,H-.1) for x in(-14,14)] if not lt else None
    finish(m,reach=2.2)
# ============================================================ THE BATHHOUSE AT THE HOT WELLS: 1901, sulfur water, burned and burned again. Brick walls without a roof, three pools of eight corners, a chimney; vines and willows live in it now
def ragged(m,L_,h,seed,holes=(),t=.55,layer='brick',c=0xa8604a,lo=.45,x0=0.):      # a ruined wall, both faces and its broken top
    R=random.Random(seed); lt=LITE[0]; st=1.6 if not lt else 5.; n=max(2,int(L_/st)); H=[max(h*lo,h*(1-R.random()**2*(1-lo)*1.3)) for _ in range(n)]; H=[H[max(0,k-1)]*.3+H[k]*.7 for k in range(n)]; top=[]
    for k in range(n): a=x0-L_/2+k*L_/n; b=x0-L_/2+(k+1)*L_/n; top+=[(a+(.0 if k==0 else .12),H[k]),(b,H[k]-R.uniform(0,.35))]
    P=[(x0-L_/2,-1.2),(x0+L_/2,-1.2)]+top[::-1]; ho=[q for q in holes if all(y<min((hh for (x,hh) in top if q['p'][0][0]-1<x<q['p'][1][0]+1),default=h*lo)-.35 for _,y in q['p'])]; wc=stains(c,.12,.5,seed,.12,0,.10)
    big(m,layer,wc); wall(m,P,[dict(q,d=t,fill=None,rev=0x8a5040) for q in ho]); m.push((0,0,-t),(0,math.pi,0)); big(m,layer,wc); wall(m,[(-x,y) for x,y in P[::-1]],[dict(p=[(-x,y) for x,y in q['p'][::-1]],d=.0,fill=None) for q in ho]) if not lt else wall(m,[(-x,y) for x,y in P[::-1]],[]); m.pop(); m.surf(layer,0x8a5444)
    for (x1,y1),(x2,y2) in zip(top,top[1:]): m.quad((x1,y1,0),(x2,y2,0),(x2,y2,-t),(x1,y1,-t))
    m.quad((x0-L_/2,-1.2,-t),(x0-L_/2,-1.2,0),(x0-L_/2,H[0],0),(x0-L_/2,H[0],-t)); m.quad((x0+L_/2,-1.2,0),(x0+L_/2,-1.2,-t),(x0+L_/2,H[-1]-.2,-t),(x0+L_/2,H[-1]-.2,0))
    if lt: return
    xs=sorted((q['p'][0][0],q['p'][1][0]) for q in ho if q['p'][0][1]<.4); e=x0-L_/2
    for a,b in xs+[(x0+L_/2,x0+L_/2)]:
        if a-e>.3: sol(m,e,a,-t,0,-1.,h*.6)
        e=b
@land
def hotwells():
    m=new('hotwells'); lt=LITE[0]; BK=0xa8604a; op=lambda xs,w=1.7,h=3.,y=0.,r=.85: [dict(p=arch(x,y,w,h,r)) for x in xs]; W,D_=52.,32.
    m.surf('concrete',stains(0xb8a890,.16,.5,5,.0)); m.quad((-W/2,.06,D_/2),(W/2,.06,D_/2),(W/2,.06,-D_/2),(-W/2,.06,-D_/2),uv=((0,0),(17,0),(17,11),(0,11)))
    m.push((0,0,D_/2)); ragged(m,W,8.4,1,op((-1.4,1.4),2.0,3.4)+op((-23,-19.4,-15.8,-12.2,-8.6,-5.,5.,8.6,12.2,15.8,19.4,23),1.5,2.5,.9,.75)+op((-21.2,-14.,-6.8,0,6.8,14.,21.2),1.4,2.1,4.9,.7)); m.pop()
    for s in(-1,1): m.push((s*W/2,0,0),(0,s*math.pi/2,0)); ragged(m,D_-.6,7.8,3+s,op((-11,-7,3,7,11),1.5,2.5,.9,.75)+op((-3,),1.9,3.2)+op((-9,0,9),1.4,2.1,4.9,.7)); m.pop()
    m.push((0,0,-D_/2),(0,math.pi,0)); ragged(m,W,6.6,7,op((-20,-14,-8,8,14,20),1.5,2.4,.9,.75)+op((0,),2.4,3.4,0,1.2),lo=.25); m.pop()
    for x,sd in((-9.,11),(9.,13)): m.push((x,0,0),(0,math.pi/2,0)); ragged(m,D_-1.2,5.8,sd,op((-9,),1.9,3.2)+op((6,),1.9,3.2),lo=.3); m.pop()
    m.push((0,0,6.)); ragged(m,17.,5.2,17,op((0,),2.2,3.4,0,1.1)+op((-5.4,5.4),1.4,2.2,.9,.7),lo=.35); m.pop()
    for x,z,r in((-17.6,-3.,5.4),(17.6,-3.,5.4),(0,-5.6,5.8)):      # the pools: a rim of tile, steps, green water that steams a little on cold mornings
        P=ngon_(8,r,x,z); m.surf('tilefloor',0xd8d4c4); q=[(p[0]*1.,p[1]*1.) for p in P]; O=ngon_(8,r+.55,x,z); walls(m,ccw(O),-.6,.55); 
        for k in range(8): a,b=P[k],P[(k+1)%8]; c,d=O[k],O[(k+1)%8]; m.quad((c[0],.55,c[1]),(d[0],.55,d[1]),(b[0],.55,b[1]),(a[0],.55,a[1])) if k>=0 else None; m.quad((d[0],.55,d[1]),(c[0],.55,c[1]),(a[0],.55,a[1]),(b[0],.55,b[1]))
        walls(m,ccw(P)[::-1],-.2,.55); m.col(0x5f8a6a,ao=0.); m.mesh([(p[0],.36,p[1]) for p in P]+[(x,.36,z)],[((k+1)%8,k,8) for k in range(8)]+[(k,(k+1)%8,8) for k in range(8)]); sol(m,x-r*.92,x+r*.92,z-r*.92,z+r*.92,-.6,.55)
    m.push((23.4,0,-19.4)); m.surf('brick',stains(0x9c5440,.12,.5,9,.1)); m.lathe([(1.5,-.8),(1.5,2.2),(1.1,2.6),(.82,12.6),(1.0,12.8),(1.0,13.4),(.7,13.4)],8,(0,0,0),caps=False,a0=math.pi/8); sol(m,-1.3,1.3,-1.3,1.3,-1,13); m.pop()
    if not lt:
        R=random.Random(4); m.surf('brick',0x9c5a46)
        for cx,cz,n in((-12.,11.6,26),(12.4,-12.6,30),(3.,11.,20),(-22.,-12.,24),(21.,10.6,22),(-3.,-14.4,20)):      # rubble
            for k in range(n): a=R.uniform(0,6.3); r=R.random()**.7*2.2; m.push((cx+math.cos(a)*r,.12+max(0,(1.6-r))*.34*R.random(),cz+math.sin(a)*r),(R.uniform(-.5,.5),R.uniform(0,3),R.uniform(-.5,.5))); m.box((.34*R.uniform(.7,1.6),.16*R.uniform(.7,1.5),.2*R.uniform(.7,1.4)),(0,0,0)); m.pop()
        for id_,x,z,k in(('tree_mesquite1',-13.4,-11.6,.8),('tree_mesquite2',4.6,12.,.6),('tree_dead1',22.,3.4,.8),('tree_brush2',-22.6,8.6,1.),('tree_brush1',10.4,9.6,1.),('tree_brush1',-6.4,-14.,1.1),('tree_bluestem',-3.,2.,1.),('tree_drytuft',7.,-13.,1.2),('tree_cane',-24.6,-18.,1.),('tree_liveoak2',-34.,8.,1.),('tree_pecan1',33.,-12.,1.)): prop(m,id_,x,z,x,k,.06 if abs(x)<26 and abs(z)<16 else 0.)
        for k,(x,z,a,y) in enumerate(((-18.,16.03,0,5.4),(10.4,16.03,0,5.8),(-26.03,-4.,-math.pi/2,5.),(26.03,6.,math.pi/2,5.2),(-5.,16.03,0,4.6))): prop(m,f'tree_ivy{k%4+1}',x,z+(.0),a,1.)
        prop(m,'prop_picnic' if 0 else 'prop_bench',5.,20.,0); [prop(m,'prop_barrier',x,18.6,.1*x) for x in(-6.,-3.6)]
    finish(m,reach=2.4,floor=None)
def ngon_(n,r,x=0.,z=0.): return [(x+r*math.sin(TAU*(k+.5)/n),z+r*math.cos(TAU*(k+.5)/n)) for k in range(n)]
# ============================================================ THE BIG PLAYGROUND AT PEARSALL PARK: towers on legs, tubes to slide in, a net, sails for shade, a place where water jumps out of the ground
@land
def pearsall():
    m=new('pearsall'); lt=LITE[0]; BL,GN,OR,YE,RD,TQ=0x2f6fb0,0x4c9a4a,0xe8782c,0xf2c230,0xd0392f,0x2fa8a0; ST_=0xb8bcc0
    def blob(x,z,r,y,c,sx=1.,sd=0): R=random.Random(sd); n=14 if lt else 26; m.col(c,ao=.2); V=[(x+r*sx*(1+.10*math.sin(3*TAU*k/n+sd))*math.sin(TAU*k/n),y,z+r*(1+.10*math.cos(2*TAU*k/n+sd))*math.cos(TAU*k/n)) for k in range(n)]+[(x,y,z)]; m.mesh(V,[(k,(k+1)%n,n) for k in range(n)])
    m.surf('concrete',0xcfc6b4); blob(0,0,25.4,.05,0xcfc6b4,1.12,1); blob(-5,-1,18.4,.08,0x3f7fb8,1.05,2); blob(-9,-4,9.,.10,0x58a86a,1.1,3); blob(1.5,5.,7.,.105,0xe8a03c,1.2,4); blob(19.4,8.,7.6,.08,0x58b8c8,1.,5); blob(19.4,8.,4.4,.10,0x3f8fc0,1.,6); sol(m,-26.,26.,-22.,22.,-.6,.08,'floor')
    def tower(x,z,h,c,roof=1,n=6,r=1.7):      # six posts, a deck, a pointed roof
        P=ngon_(n,r,x,z); m.col(ST_); [m.cyl(.075,h+(2.6 if roof else 1.1)+.4,(p[0],-.4,p[1]),n=6) for p in P]; m.col(c); m.mesh([(p[0],h,p[1]) for p in P]+[(p[0],h-.14,p[1]) for p in P],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(k,k+n,(k+1)%n+n,(k+1)%n) for k in range(n)][::1]); sol(m,x-r*.8,x+r*.8,z-r*.8,z+r*.8,h-.16,h,'floor')
        if roof: m.col(c if roof==1 else YE); m.lathe([(r*1.35,h+2.5),(r*.7,h+3.4),(.04,h+4.6)],n,(x,0,z),caps=False,a0=math.pi/n); m.lathe([(.04,h+4.5),(r*.7,h+3.3),(r*1.35,h+2.46)],n,(x,0,z),caps=False,a0=math.pi/n)
        return P
    def rail(P,y,c,skip=()):
        for k in range(len(P)):
            if k in skip: continue
            a,b=P[k],P[(k+1)%len(P)]; m.col(c); m.quad((a[0],y+.12,a[1]),(b[0],y+.12,b[1]),(b[0],y+.95,b[1]),(a[0],y+.95,a[1])); m.quad((b[0],y+.12,b[1]),(a[0],y+.12,a[1]),(a[0],y+.95,a[1]),(b[0],y+.95,b[1]))
    T=[(-12.,-6.,3.6,RD,1),(-4.,-8.,5.4,BL,1),(4.6,-5.,3.0,GN,2),(-8.,3.,2.2,OR,1)]
    for x,z,h,c,ro in T: P=tower(x,z,h,c,ro); rail(P,h,YE if c!=YE else TQ,(1,4) if not lt else (0,1,2,3,4,5))
    def bridge(a,b): 
        (x0,z0,h0),(x1,z1,h1)=a,b; L_=math.hypot(x1-x0,z1-z0); m.push((x0,0,z0),(0,math.atan2(x1-x0,z1-z0),0)); n=3 if lt else max(5,int(L_/.5)); m.surf('planks',0xb08a5c)
        for k in range(n): t0,t1=k/n,(k+1)/n; y=lambda t: h0+(h1-h0)*t-.5*math.sin(math.pi*t); m.quad((.6,y(t0),t0*L_),(.6,y(t1),t1*L_),(-.6,y(t1),t1*L_),(-.6,y(t0),t0*L_)) if 0 else m.quad((-.6,y(t0),t0*L_+.03),(.6,y(t0),t0*L_+.03),(.6,y(t1),t1*L_-.03),(-.6,y(t1),t1*L_-.03)); m.quad((.6,y(t0)-.05,t0*L_),(-.6,y(t0)-.05,t0*L_),(-.6,y(t1)-.05,t1*L_),(.6,y(t1)-.05,t1*L_)); sol(m,-.6,.6,t0*L_,t1*L_,y(t1)-.12,y(t1),'floor') if not lt else None
        m.col(0x3a3f46); [m.tube([(s*.6,h0+(h1-h0)*t-.5*math.sin(math.pi*t)+.95,t*L_) for t in np.linspace(0,1,5)],.03,4) for s in(-1,1)]; m.pop()
    bridge((-10.6,-6.4,3.6),(-5.6,-7.6,5.4)); bridge((-2.6,-7.5,5.4),(3.2,-5.4,3.0)); bridge((-8.6,1.5,2.2),(-11.3,-4.5,3.6))
    def slide(P,r,c,open_=0): m.col(c); m.tube(P,r,n=8 if lt else 14) if not open_ else None
    slide([(-13.6,4.3,-6.6),(-15.4,4.1,-7.4),(-17.4,3.2,-6.4),(-17.8,2.2,-4.2),(-16.6,1.3,-2.6),(-15.6,.75,-.6),(-15.4,.62,.8)],.56,OR); slide([(-4.,6.2,-9.8),(-4.2,5.9,-11.6),(-2.4,4.7,-13.4),(.4,3.5,-13.6),(2.4,2.3,-12.4),(3.2,1.2,-11.),(3.6,.72,-9.2),(3.7,.62,-8.4)],.60,YE)
    for x0,z0,h,dx in((6.4,-4.6,3.0,1),):      # an open wave slide, wide enough for three
        n=4 if lt else 12; Y=lambda t: h*(1-t)**1.0+.22*math.sin(t*TAU*1.5)*(t<.95)+.25*t; m.col(TQ)
        for k in range(n): a,b=k/n,(k+1)/n; m.quad((x0+a*6.,Y(a),z0+.9),(x0+b*6.,Y(b),z0+.9),(x0+b*6.,Y(b),z0-.9),(x0+a*6.,Y(a),z0-.9)); m.quad((x0+a*6.,Y(a)-.07,z0-.9),(x0+b*6.,Y(b)-.07,z0-.9),(x0+b*6.,Y(b)-.07,z0+.9),(x0+a*6.,Y(a)-.07,z0+.9)); [m.quad((x0+a*6.,Y(a)-.07,z0+s*.9),(x0+b*6.,Y(b)-.07,z0+s*.9),(x0+b*6.,Y(b)+.34,z0+s*.9),(x0+a*6.,Y(a)+.34,z0+s*.9)) or m.quad((x0+b*6.,Y(b)-.07,z0+s*.9),(x0+a*6.,Y(a)-.07,z0+s*.9),(x0+a*6.,Y(a)+.34,z0+s*.9),(x0+b*6.,Y(b)+.34,z0+s*.9)) for s in(-1,1)]
    for x,z,h,a,w in((-8.,4.6,2.2,0,1.3),(-13.4,-4.7,3.6,2.4,1.1),(4.6,-3.4,3.0,0,1.2)):      # stairs
        n=max(4,round(h/.3)); m.push((x,0,z),(0,a,0)); m.col(ST_)
        for k in range(n): y=h*(n-k)/(n+0); m.slab(-w/2,w/2,y-.07,y,k*.30,k*.30+.30); sol(m,-w/2,w/2,k*.30,k*.30+.30,-.3,y,'floor') if not lt else None
        m.pop()
    m.col(0x3a3f46); c=(9.,9.); top=(c[0],5.6,c[1]); m.cyl(.11,5.9,(c[0],-.2,c[1]),n=8)      # a net to climb
    if not lt:
        A=[(c[0]+4.4*math.sin(TAU*k/8),.1,c[1]+4.4*math.cos(TAU*k/8)) for k in range(8)]; m.col(RD); [m.tube([top,a],.022,3,caps=False) for a in A]; [m.tube([tuple(np.array(top)*(1-t)+np.array(A[k%8])*t) for k in range(9)],.018,3,caps=False) for t in(.28,.46,.64,.82)]
    for q in(((-19.5,5.,8.),(-6.,5.6,12.6),(-3.,4.4,.6),(-15.4,6.2,1.6)),((10.8,5.4,-14.),(17.4,4.6,-9.),(12.,6.0,-1.6),(5.4,4.8,-10.4))):      # sails
        c_=np.mean(q,0); n=3 if lt else 6; q=[np.array(p) for p in q]; g=lambda u,v: tuple((q[0]*(1-u)+q[1]*u)*(1-v)+(q[3]*(1-u)+q[2]*u)*v-np.array([0,.9*math.sin(math.pi*u)*math.sin(math.pi*v),0])); m.col(TQ if q[0][0]<0 else OR); [ (m.quad(g(i/n,j/n),g((i+1)/n,j/n),g((i+1)/n,(j+1)/n),g(i/n,(j+1)/n)),m.quad(g((i+1)/n,j/n),g(i/n,j/n),g(i/n,(j+1)/n),g((i+1)/n,(j+1)/n))) for i in range(n) for j in range(n)]; m.col(ST_); [m.cyl(.11,p[1]+.5,(p[0],-.4,p[2]),n=7) for p in q]; [sol(m,p[0]-.1,p[0]+.1,p[2]-.1,p[2]+.1,0,4) for p in q]
    for k in range(9):      # water out of the ground, and three hoops of it
        a=k*2.4; r=3.1*math.sqrt((k+.5)/9); x,z=19.4+r*math.cos(a),8.+r*math.sin(a); m.col(0x4a5058); m.cyl(.09,.03,(x,.10,z),n=8); m.col(0xcfe8f2,ao=0.); h=1.0+.9*((k*37)%10)/10; m.lathe([(.035,.12),(.05,h*.6),(.10,h*.92),(.02,h)],5,(x,0,z),caps=False) if not lt else None
    for x,c,r in((17.,RD,1.25),(19.4,YE,1.45),(21.8,BL,1.25)): m.col(c); m.tube([(x+r*math.cos(t)*0.2,r*1.55*math.sin(t)+.0,8.+r*math.cos(t)) for t in np.linspace(0,math.pi,5 if lt else 11)],.07,5)
    if not lt:
        for x,z,a in((-22.,-9.,1.2),(-20.,13.6,.8),(14.6,15.6,-.4),(23.6,-2.,-1.5),(0.,16.4,0)): prop(m,'prop_bench',x,z,a+math.pi,1.,.06)
        [prop(m,'prop_swing',x,z,a) for x,z,a in((-2.,12.4,.2),)]; [prop(m,'prop_lamp_park',x,z) for x,z in((-23.,4.),(12.4,19.),(24.6,-8.),(-10.,-18.4))]; [prop(m,'tree_elm1',x,z,x,k) for x,z,k in((-28.,-14.,.9),(-29.,10.,1.),(28.,17.,.9),(8.,-22.,.9),(27.6,-15.,1.))]; prop(m,'prop_trashcan',2.8,17.); prop(m,'prop_trashcan',-21.4,-11.); m.surf('limestone',0xd8c8a4); m.slab(-3.4,3.4,0,1.5,21.4,22.1); m.col(0x2f5a44); say(m,'PEARSALL PARK',(0,.8,22.13),.62,'round',max=6.2); sol(m,-3.4,3.4,21.4,22.1,-.5,1.5)
        [sol(m,x-.6,x+.6,z-.6,z+.6,0,2.) for x,z in((-15.5,0.6),(3.6,-8.8),(-17.,-5.))]
    lamp(m,-8,6.,-2.,0xfff0d0,16,.7); lamp(m,19.4,3.,8.,0xbfe4ff,9,.7); finish(m,reach=2.4,floor=None)
# ============================================================ THE BIRDWATCHERS' DECK at Mitchell Lake: a way of boards through the cane, a roof, benches, spotting scopes, a wall with slots to look through
@land
def mitchell():
    m=new('mitchell'); lt=LITE[0]; WD,W2,DK=0xa8865e,0x8a6a48,0x5f4a34; Y=.62; W,D_=11.,7.6
    m.surf('deck' if 'deck' in METRES else 'planks',WD); m.slab(-W/2,W/2,Y-.12,Y,-D_/2,D_/2); m.slab(-.95,.95,Y-.12,Y,-D_/2-25.,-D_/2); sol(m,-W/2,W/2,-D_/2,D_/2,Y-.5,Y,'floor'); [sol(m,-.95,.95,-D_/2-25.+k*5,-D_/2-20.+k*5,Y-.5,Y,'floor') for k in range(5)]
    m.surf('planks',W2); [m.slab(x-.09,x+.09,-3.,Y-.12,z-.09,z+.09) for x in(-5.2,-1.8,1.8,5.2) for z in(-3.5,0,3.5)]; [m.slab(x-.07,x+.07,-2.,Y-.12,z-.07,z+.07) for x in(-.85,.85) for z in np.arange(-D_/2-24.6,-D_/2,3.)]
    m.push((0,0,-D_/2-25.)); [ (m.slab(-.95,.95,Y*(3-k)/4-.1,Y*(3-k)/4,-.34*(k+1),-.34*k),sol(m,-.95,.95,-.34*(k+1),-.34*k,-.4,Y*(3-k)/4,'floor')) for k in range(3)]; m.pop()
    def rail(P,cl=False):
        for (x0,z0),(x1,z1) in zip(P,P[1:]):
            L_=math.hypot(x1-x0,z1-z0); m.push(((x0+x1)/2,Y,(z0+z1)/2),(0,math.atan2(-(z1-z0),x1-x0),0)); m.surf('planks',WD); m.slab(-L_/2,L_/2,.98,1.05,-.10,.10); m.slab(-L_/2,L_/2,.12,.2,-.03,.03); n=max(1,round(L_/1.8)); [m.slab(-L_/2+k*L_/n-.05,-L_/2+k*L_/n+.05,0,.98,-.05,.05) for k in range(n+1)]
            if not lt: m.col(0x4a4e50); [m.slab(-L_/2,L_/2,y,y+.012,-.006,.006) for y in(.34,.50,.66,.82)]
            sol(m,-L_/2,L_/2,-.08,.08,0,1.05); m.pop()
    rail([(-.95,-D_/2),(-W/2,-D_/2),(-W/2,D_/2),(W/2,D_/2),(W/2,-D_/2),(.95,-D_/2)]); rail([(-.95,-D_/2-25.),(-.95,-D_/2)]); rail([(.95,-D_/2),(.95,-D_/2-25.)])
    m.surf('planks',DK); [m.slab(x-.10,x+.10,Y,Y+2.9,z-.10,z+.10) for x in(-4.9,0,4.9) for z in(-3.,3.)]; [m.slab(-5.4,5.4,Y+2.7,Y+2.95,z-.08,z+.08) for z in(-3.,3.)]; m.surf('seam',0x5a7a6a); [m.quad(*(q if s>0 else q[::-1]),uv=((0,0),(7,0),(7,3),(0,3))) for s in(-1,1) for q in[[(-6.2,Y+2.75,s*4.4),(6.2,Y+2.75,s*4.4),(6.2,Y+4.3,0),(-6.2,Y+4.3,0)]]]; m.surf('planks',0xb89a70); [m.quad(*(q if s<0 else q[::-1]),uv=((0,0),(6,0),(6,2.4),(0,2.4))) for s in(-1,1) for q in[[(-6.2,Y+2.69,s*4.4),(6.2,Y+2.69,s*4.4),(6.2,Y+4.24,0),(-6.2,Y+4.24,0)]]]
    if not lt:
        for x in(-3.4,3.4): m.surf('planks',WD); m.slab(x-1.2,x+1.2,Y+.42,Y+.48,-1.0,-.55); [m.slab(q-.05,q+.05,Y,Y+.42,-.98,-.58) for q in(x-1.,x+1.)]
        for x in(-2.2,2.4): m.col(0x3a4a44); m.cyl(.05,1.15,(x,Y,3.25),n=8); m.push((x,Y+1.28,3.25),(-.10,.2*x,0)); m.lathe([(.06,-.30),(.075,-.2),(.09,.12),(.12,.34),(.10,.36)],10,(0,0,0),(math.pi/2,0,0)); m.pop()
        m.surf('planks',W2); m.push((-.95,Y,-D_/2-12.),(0,-math.pi/2,0)); m.slab(-2.4,2.4,0,1.15,.05,.12); m.slab(-2.4,2.4,1.55,2.2,.05,.12); [m.slab(x-.08,x+.08,0,2.2,.02,.12) for x in(-2.4,0,2.4)]; m.pop()
        m.surf('planks',DK); m.push((3.2,0,-D_/2-27.4),(0,math.pi,0)); [m.slab(x-.08,x+.08,-.5,2.1,-.08,.08) for x in(-1.3,1.3)]; m.col(0x2f5a4a); m.slab(-1.5,1.5,1.0,2.0,-.06,.06); m.col(0xf4ecd4); say(m,'MITCHELL LAKE',(0,1.66,.075),.30,'round',max=2.8); say(m,'BIRDS LIVE HERE',(0,1.28,.075),.19,'round',max=2.7); m.pop()
        R=random.Random(3); [prop(m,'tree_cane',x,z,x,k) for x,z,k in((-7.4,3.2,1.),(-8.4,-1.,1.1),(7.6,2.4,1.),(8.6,-2.4,1.1),(-3.6,-8.6,.9),(3.4,-11.6,1.),(-3.4,-17.,1.),(3.8,-21.,.9))]; [prop(m,'tree_bluestem',R.uniform(-7,7),R.uniform(-28,-5),k,1.1) if 1 else 0 for k in range(8)]; prop(m,'tree_mesquite1',-9.4,-24.,1,1.); prop(m,'tree_mesquite2',9.4,-17.,2,1.)
    finish(m,reach=2.4,floor=None)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
