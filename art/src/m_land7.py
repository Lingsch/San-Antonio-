# m_land7.py [names]: the old hotels, theaters and halls downtown, on their real outlines: new walls, the rooms and doors of the map stay (skins). quick/outline.py gives an outline in meters of its own.
# tower(...): a tall hotel: a base of stone with shop windows and a canopy, a shaft of brick with rows of windows, two rich storeys and a cornice on top, a sign
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land3 import rowwall,shopfront
from m_land2 import awn
import random
L={}
def land(f): L[f.__name__]=f; return f
def cornice(m,L_,y,c,out=.9,teeth=1.3,layer='concrete'):
    lt=LITE[0]; m.surf(layer,c); m.slab(-L_/2-.02,L_/2+.02,y-.9,y-.55,0,.18); m.slab(-L_/2-.05,L_/2+.05,y-.28,y+.12,-.3,out)
    if not lt and teeth: [m.slab(x-.11,x+.11,y-.58,y-.28,.05,out*.82) for x in np.linspace(-L_/2+.3,L_/2-.3,max(2,int(L_/teeth)))]
def blade(m,x,y0,y1,z,word,c=0xffb48a,box=0x2a2c30,w=1.5):      # a tall sign that stands out from the wall, lettered down both sides
    m.col(box); m.slab(x-.16,x+.16,y0,y1,z,z+w); n=len(word); s_=(y1-y0-.5)/n; m.col(c,SIGN)
    for a in(1,-1): m.push((x+a*.17,0,z+w/2),(0,a*math.pi/2,0)); [say(m,ch,(0,y1-.25-s_*(k+.5),.012),min(s_*.8,w*.72),'block') for k,ch in enumerate(word)] if not LITE[0] else m.slab(-w*.3,w*.3,y0+.4,y1-.4,0,.02); m.pop()
def canopy(m,x,w,y,dep,c=0x2c3230,lit=0xffe2ac):      # a flat roof of iron and glass on chains over the door
    m.col(c); m.slab(x-w/2,x+w/2,y,y+.34,0,dep); m.col(lit,NIGHT); m.slab(x-w/2+.12,x+w/2-.12,y-.02,y,.15,dep-.15) 
    if not LITE[0]: m.col(c); [m.tube([(x+q*w*.42,y+.3,dep-.15),(x+q*w*.42,y+2.6,.05)],.025,4) for q in(-1,1)]; lamp(m,x,y-.4,dep*.5,0xffd890,11,1.2)
def high(m,L_,y0,y1,nb,rows,layer,wc,FR,REV,tc,u,d=.3,tr=True):      # rows of windows far above the street: flat sills and bars, a third of the triangles
    if not LITE[0] and len(rows)>3 and len(rows)*nb>30:      # a few floors at a time: cutting two hundred holes into one wall takes long
        q=sorted(rows,key=lambda r:r[0]); y=y0
        for k in range(0,len(q),2): e=y1 if k+2>=len(q) else (q[k+1][0]+q[k+1][2]+q[k+2][0])/2; high(m,L_,y,e,nb,q[k:k+2],layer,wc,FR,REV,tc,u,d,tr); y=e
        return
    X,bw,hs=rowwall(m,L_,y0,y1,nb,rows,layer,wc,FR,REV,tc,u,trims=0,bars=(1,1),d=d)
    if LITE[0]: return
    for h in hs:
        p=h['p']; x0,x1=p[0][0],p[1][0]; a=p[0][1]; b=max(c[1] for c in p); xm=(x0+x1)/2; ym=(a+b)/2; m.col(FR); m.quad((xm-.03,a,-d+.03),(xm+.03,a,-d+.03),(xm+.03,b,-d+.03),(xm-.03,b,-d+.03)); m.quad((x0,ym-.03,-d+.032),(x1,ym-.03,-d+.032),(x1,ym+.03,-d+.032),(x0,ym+.03,-d+.032))
        if tr: m.surf('ashlar',tc); m.quad((x0-.14,a-.2,.05),(x1+.14,a-.2,.05),(x1+.14,a,.05),(x0-.14,a,.05)); m.quad((x0-.14,a,.05),(x1+.14,a,.05),(x1+.14,a,0),(x0-.14,a,0)); m.quad((x0-.1,b,.04),(x1+.1,b,.04),(x1+.1,b+.24,.04),(x0-.1,b+.24,.04))
def tower(name,O,H,base,shaft,rich,street,fh=3.45,bay=3.5,seed=1,FR=0x3a3632,awc=None,sign=None,door=(.01,-.12),top=None,win=(1.35,1.95),shops=None,court=None,parapet=1.1):
    bh,bl,bc,btc=base; sl,sc,stc=shaft; rn,rl,rc,rt=rich
    def f():
        m=Land('bld_'+name); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,door); m.surf(bl,bc); walls(m,O,-4.,.04); R=random.Random(seed); BC=stains(bc,.07,.35,seed+3,.08); SC=stains(sc,.06,.3,seed+5,.0); y2=H-rn*fh
        for i in range(len(Q)):
            L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%len(Q)]); md=(a+b)/2; st=street(md,L_) or i==ed; nb=max(1,round(L_/bay)); nb+=(nb+1)%2 if i==ed and nb>2 else 0; nr=max(1,round((y2-bh)/fh)); f_=(y2-bh)/nr; ww,wh=win
            n0=min(nr,1) if st else 0; ym=bh+n0*f_
            if n0 and not lt: rowwall(m,L_,bh,ym,nb,[(bh+.85+k*f_,ww,wh,0,HOME) for k in range(n0)],sl,SC,FR,stc,stc,i*7+seed,trims=1,bars=(2,2),d=.3)
            else: ym=bh; n0=0
            high(m,L_,ym,y2,nb,[(bh+.85+k*f_,ww if st else ww*.85,wh,0,HOME) for k in range(n0,nr)],sl,SC,FR,stc,stc,i*7+seed,tr=st)
            if rn: high(m,L_,y2,H-.9,nb,[(y2+.8+k*fh,ww,wh if k<rn-1 else min(wh,fh-1.9),.6 if k==rn-1 else 0,HOME) for k in range(rn)],rl,stains(rc,.05,.3,seed+9,.0),FR,rt,rt,i*7+seed+40,tr=st)
            if st:
                w=L_/nb; dx=[ud] if i==ed else []; hs=[]
                for k in range(nb):
                    x=-L_/2+(k+.5)*w
                    if any(abs(x-d)<w*.5+1.2 for d in dx): continue
                    hs.append(dict(p=arch(x,.55,w-1.05,bh-2.3,.5 if shops!='arch' else (w-1.05)/2),d=.35,fill='glass',room=(SHOP if R.random()<.6 else HALL,0.),frame=FR,bars=(2,2),rev=btc))
                hs+=[dict(p=arch(d,0,2.7,3.0,0),d=.16,fill=None,rev=btc,open=1) for d in dx]; big(m,bl,BC); wall(m,[(-L_/2,.0),(L_/2,.0),(L_/2,bh),(-L_/2,bh)],hs)
                if not lt:
                    m.surf('concrete',btc); [trim(m,h['p'],.2,.09) for h in hs if h['fill']]
                    if awc: [awn(m,min(3.4,w-.7),1.1,bh-1.55,.04,awc,0xf0ead8,.5,5,x=(h['p'][0][0]+h['p'][1][0])/2) for h in hs if h['fill']]
                m.surf('concrete',btc); m.slab(-L_/2-.03,L_/2+.03,bh-.35,bh+.12,-.1,.34); m.slab(-L_/2-.02,L_/2+.02,y2-.12,y2+.22,0,.24) if rn else None
                if i==ed:
                    canopy(m,ud,6.4,3.15,2.6); 
                    if not lt: real_door(m,ud,0.,top=3.0,c=0x4a3222); door_at(m,ud,.1,2.,2.3,0,'open')
            else: rowwall(m,L_,0,bh,nb,[(1.3,ww*.8,1.5,0,OFFICE)],sl,SC,FR,stc,stc,i*7+seed+80,trims=0,bars=(1,2)); 
            if st: cornice(m,L_,H,rt)
            else: m.surf('concrete',rt); m.slab(-L_/2,L_/2,H-.95,H+.1,-.3,.10)
            big(m,rl if rn else sl,rc if rn else sc); m.slab(-L_/2,L_/2,H+.1,H+parapet,-.32,-.02)
            if sign: sign(m,i,ed,L_,md,H,bh)
            m.pop()
        m.surf('flatroof',0xb8ae9a); lid(m,O,H-.05)
        if top: top(m,H)
        finish(m,reach=2.2)
    L[name]=f
# ============================================================ THREE TALL HOTELS OF BRICK: Houston Street, Travis Park, behind the Alamo
G_=[(24.03,-59.5),(5.23,-59.56),(5.24,-51.76),(-23.86,-51.8),(-23.85,0.),(23.85,0.)]
def gsign(m,i,ed,L_,md,H,bh):
    if i==ed: blade(m,-L_/2+1.1,10.,24.,.15,'HOTEL',0xff9a78); (m.col(0xf2e6c8),say(m,'1909',(0,H-1.3+.1,.2),.6,'slab')) if not LITE[0] else None
AN=[(-50.62,-43.4),(-50.55,0.),(50.55,0.),(50.48,-43.5)]
def asign(m,i,ed,L_,md,H,bh):
    if i==ed and not LITE[0]: [(m.surf('ashlar',0xe6dcc6),m.slab(x-5.4,x+5.4,H+.9,H+2.6,-.5,.1),m.slab(x-3.2,x+3.2,H+2.6,H+3.6,-.5,.1)) for x in(-33.,0.,33.)]; m.col(0xffc890,SIGN); say(m,'HOTEL',(0,H+1.75,.12),1.25,'slab')
def atop(m,H):
    for x in(-33.,0.,33.): big(m,'brick',0xb89a78); m.push((x,H-.05,-26)); m.slab(-8.,8.,0,3.4,-9,9); m.surf('tileroof',0x9c4a30); hipped(m,rect(17.4,19.4),rect(5,7),3.4,6.0); m.pop()
    if not LITE[0]: [prop(m,'kit_rtu_s',x,z,0,1.,H-.05) for x,z in((-17,-20),(17,-30),(16,-14))]; [prop(m,'tree_palm1',x,-4.,x,.7,H-.05) for x in(-22,-11,11,22)]
def gtop(m,H):
    big(m,'brick',0x8a6a4c); [ (m.push((x,H-.05,z)),m.slab(-w/2,w/2,0,h,-d/2,d/2),m.pop()) for x,z,w,d,h in((-10,-18,9,7,4.2),(14,-30,7,9,3.6))]
    if not LITE[0]: [prop(m,'kit_rtu_s',x,z,0,1.,H-.05) for x,z in((2,-12),(-14,-38),(14,-46))]; prop(m,'prop_flagpole',0,-8,0,1.,H-.05); prop(m,'prop_flag_tx',0,-8,0,1.3,H+3.6)
tower('gunter',G_,41.5,(7.2,'ashlar',0xdccfae,0xe8dcc0),('brick',0xb48a62,0xd8c8a4),(2,'ashlar',0xd9c8a0,0xeee2c6),lambda p,l: p[1]>-3 or abs(p[0])>22,seed=311,awc=0x2f5a44,sign=gsign,top=gtop)
tower('stanthony',AN,33.6,(6.6,'ashlar',0xe2d6ba,0xefe6d0),('brick',0xc2a078,0xe6dac0),(1,'ashlar',0xe4d8bc,0xf0e8d4),lambda p,l: p[1]>-3 or abs(p[0])>45,bay=3.75,seed=321,awc=0x7a2f34,sign=asign,top=atop)
CR_=[(32.45,-27.49),(15.6,-39.57),(-9.66,-40.91),(-11.94,0.),(11.94,0.),(12.27,-14.96),(16.88,-2.44),(25.96,-5.5),(31.26,-11.42),(23.94,-15.13)]
def csign(m,i,ed,L_,md,H,bh):      # the red letters on the roof that look at the Alamo
    if md[1]<-36 and L_>20:
        m.col(0x2a2c30); [m.slab(x-.05,x+.05,H,H+5.4,-1.6,-1.5) for x in np.linspace(-11,11,9)]; [m.slab(-11.2,11.2,y,y+.09,-1.56,-1.46) for y in(H+1.3,H+3.4,H+5.3)]
        if not LITE[0]: m.col(0xff5a48,SHINE); say(m,'HOTEL',(0,H+3.35,-1.40),3.0,'block')
        else: m.col(0xe0503e); m.slab(-8,8,H+1.9,H+4.8,-1.5,-1.4)
def ctop(m,H):
    big(m,'brick',0xb49070); m.push((8,H-.05,-28)); m.slab(-4,4,0,3.6,-4,4); m.pop()
    if not LITE[0]: [prop(m,'kit_rtu_s',x,z,0,1.,H-.05) for x,z in((0,-12),(2,-32),(20,-24))]
tower('crockett',CR_,25.6,(4.6,'ashlar',0xd6c8a6,0xe6dcc0),('brick',0xc49c70,0xe2d4b2),(1,'brick',0xc8a278,0xe6dabc),lambda p,l: p[1]>-9 or p[0]<-8 or p[1]<-35,bay=3.4,seed=331,awc=0x3a4a6a,sign=csign,top=ctop)
CO=[(37.29,-22.64),(36.87,-40.61),(19.42,-40.54),(19.23,-34.98),(5.38,-36.56),(7.25,-53.41),(-7.83,-55.99),(-15.02,0.),(15.02,0.),(19.04,-4.88),(26.92,2.76),(38.55,-9.38),(30.61,-16.48)]
def otop(m,H):
    m.surf('stucco',0xd8c4a0); m.push((8,H-.05,-22)); m.slab(-6,6,0,3.2,-7,7); m.pop()
    if not LITE[0]: [prop(m,'kit_rtu_s',x,z,0,1.,H-.05) for x,z in((-4,-14),(-3,-40),(28,-30),(26,-8))]
tower('contessa',CO,40.,(6.4,'limestone',0xd9c7a2,0xe8dcc2),('stucco',0xd8b88c,0xeadcc0),(2,'stucco',0xe6d2ae,0xf0e4cc),lambda p,l: True,bay=3.9,fh=3.3,seed=341,awc=0x8a3a2a,top=otop,win=(1.9,2.1))
# ============================================================ THE MANSION ON THE RIVER: a law school of 1852 that became a hotel. White stucco, arcades, balconies of iron, eaves of red tile
def iron(m,x,y,w,d=.95,c=0x24211e):      # a balcony
    m.surf('concrete',0xe4d8c0); m.slab(x-w/2,x+w/2,y-.16,y,0,d); m.col(c); m.slab(x-w/2,x+w/2,y+.92,y+.98,d-.05,d); [m.slab(x+q*(w/2-.03)-.02,x+q*(w/2-.03)+.02,y,y+.95,.02,d) for q in(-1,1)]
    for k in range(max(2,int(w/.24))): u=x-w/2+(k+.5)*w/max(2,int(w/.24)); m.quad((u-.012,y,d-.02),(u+.012,y,d-.02),(u+.012,y+.93,d-.02),(u-.012,y+.93,d-.02))
def tiles(m,L_,y,out=1.0,h=.62,c=0xb0583a): m.surf('tileroof',c); m.quad((-L_/2-out*.7,y,out),(L_/2+out*.7,y,out),(L_/2,y+h,-.35),(-L_/2,y+h,-.35),uv=((0,0),(L_/1.8,0),(L_/1.8,.8),(0,.8))); m.surf('planks',0x5a4030); m.quad((-L_/2-out*.7,y-.02,out),(-L_/2,y-.02,0),(L_/2,y-.02,0),(L_/2+out*.7,y-.02,out)); m.quad((-L_/2-out*.7,y-.1,out),(L_/2+out*.7,y-.1,out),(L_/2+out*.7,y+.02,out),(-L_/2-out*.7,y+.02,out))
@land
def lamansion():
    O=[(-50.59,-28.79),(-75.03,-30.57),(-76.62,-9.13),(-22.4,0.),(22.4,0.),(24.13,-23.64),(10.57,-24.72),(11.65,-39.78),(25.22,-38.9),(26.99,-63.04),(-.83,-65.14),(-4.47,-16.87),(-20.83,-18.04),(-21.87,-42.15),(-35.13,-43.21),(-34.64,-50.7),(-48.8,-51.72)]; m=Land('bld_lamansion'); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,(.01,-.11)); WH=0xf2ead8; BR=0x4a3324; H=22.4; m.surf('stucco',0xd8ccb2); walls(m,O,-4.,.04); R=random.Random(5); fh=3.45
    for i in range(len(Q)):
        L_=edge(m,O,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%len(Q)]); md=(a+b)/2; st=md[1]>-5.5 or i==ed; nb=max(1,round(L_/3.7)); nb+=(nb+1)%2 if i==ed and nb>2 else 0; w=L_/nb; X=[-L_/2+(k+.5)*w for k in range(nb)]; big(m,'stucco',stains(WH,.05,.3,61+i,.10))
        if st:
            hs=[dict(p=arch(x,.0 if abs(x-ud)>1.6 or i!=ed else 0,w-1.15,4.0,(w-1.15)/2),d=.7,fill='glass',room=(HALL if R.random()<.5 else SHOP,0.),frame=BR,bars=(2,3),rev=0xe6dac2) for x in X if not(i==ed and abs(x-ud)<w*.55)]+([dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=0xe6dac2,open=1)] if i==ed else []); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,4.7),(-L_/2,4.7)],hs); m.surf('concrete',0xd8c8a8); m.slab(-L_/2,L_/2,4.55,4.8,0,.16)
            if not lt: [trim(m,h['p'],.2,.08) for h in hs if h['fill']]
        else: rowwall(m,L_,0,4.7,nb,[(1.3,1.2,1.7,0,OFFICE)],'stucco',WH,BR,0xe0d4bc,WH,i*5,trims=0,bars=(1,2))
        rows=[(4.8+.12+k*fh,1.35,2.35,0,HOME) for k in range(4)]+[(4.8+4*fh+.35,1.35,2.0,1,HOME)]; high(m,L_,4.7,H-.4,nb,rows,'stucco',stains(WH,.05,.3,71+i,0.),BR,0xe0d4bc,0xe6dac2,i*5+30,tr=False)
        if st and not lt:
            for k,x in enumerate(X):
                for f in range(4):
                    if (k+f)%2==0 or f==0: iron(m,x,4.86+f*fh,2.2); 
                    if (k+f)%4==0: m.col(0xc84a5a); m.box((1.7,.22,.2),(x,5.02+f*fh,1.05)); m.col(0x4a7a3a); m.box((1.8,.16,.24),(x,4.92+f*fh,1.04))
        tiles(m,L_,H-.35) if not lt or st else None; big(m,'stucco',WH); m.slab(-L_/2,L_/2,H-.4,H+.05,-.3,0)
        if i==ed:
            m.surf('tileroof',0xb0583a); m.quad((ud-3.2,3.5,2.2),(ud+3.2,3.5,2.2),(ud+3.2,4.35,.02),(ud-3.2,4.35,.02),uv=((0,0),(3.5,0),(3.5,1.3),(0,1.3))); m.surf('planks',0x5a4030); m.quad((ud+3.2,3.46,2.2),(ud-3.2,3.46,2.2),(ud-3.2,4.31,.02),(ud+3.2,4.31,.02))
            # the door opens over the river: a landing where the boats stop, and a footbridge to the walk on the other side
            m.surf('planks',0x8a6a48); m.slab(ud-3.2,ud+3.2,-.16,.0,-.02,2.5); m.slab(ud-1.15,ud+1.15,-.16,.0,2.5,4.5); [m.slab(ud-1.15,ud+1.15,-.2*(j+1)-.14,-.2*(j+1),4.5+j*.40,4.93+j*.40) for j in range(6)]
            if not lt:
                m.col(0x5a4030); [m.slab(x-.12,x+.12,-4.,-.16,z-.12,z+.12) for x in(ud-3.,ud+3.) for z in(.3,2.3)]; [m.slab(ud-3.2,ud+3.2,-.42,-.16,z-.08,z+.08) for z in(.3,2.3)]; m.col(0x2a2c2e); [m.tube([(ud+e*1.08,-.3,2.4),(ud+e*1.08,-.3,4.5),(ud+e*1.08,-1.46,6.95)],.07,5) for e in(-1,1)]
                sol(m,ud-3.2,ud+3.2,0.,2.5,-.5,.0,'step'); sol(m,ud-1.15,ud+1.15,2.5,4.5,-.4,.0,'step'); [sol(m,ud-1.15,ud+1.15,4.5+j*.40,4.9+j*.40,-.2*(j+1)-.5,-.2*(j+1),'step') for j in range(6)]
                IRN=0x26292c; post=lambda x,y,z:(m.col(IRN),m.slab(x-.03,x+.03,y,y+1.02,z-.03,z+.03))
                for e in(-1,1):      # railings
                    for q0,q1 in(((ud+e*3.14,0,.06),(ud+e*3.14,0,2.44)),((ud+e*3.14,0,2.44),(ud+e*1.12,0,2.44)),((ud+e*1.12,0,2.44),(ud+e*1.12,0,4.5)),((ud+e*1.12,0,4.5),(ud+e*1.12,-1.2,6.9))):
                        m.col(IRN); [m.tube([(q0[0],q0[1]+h,q0[2]),(q1[0],q1[1]+h,q1[2])],.026 if h>.9 else .014,4) for h in(.18,.45,.72,1.02)]; n=max(1,round(math.dist(q0,q1)/1.1)); [post(q0[0]+(q1[0]-q0[0])*j/n,q0[1]+(q1[1]-q0[1])*j/n,q0[2]+(q1[2]-q0[2])*j/n) for j in range(n+1)]
                    sol(m,ud+e*3.14-.05,ud+e*3.14+.05,0,2.5,0,1.); sol(m,*sorted((ud+e*3.14,ud+e*1.12)),2.4,2.5,0,1.); sol(m,ud+e*1.12-.05,ud+e*1.12+.05,2.5,4.5,0,1.); sol(m,ud+e*1.12-.05,ud+e*1.12+.05,4.5,6.9,-1.2,.4)
                    m.col(0xffe2ac,NIGHT); m.ball(.12,(ud+e*1.12,1.28,2.44),6,4); lamp(m,ud+e*1.12,1.3,2.5,0xffd890,7,.7); m.col(IRN); m.slab(ud+e*1.12-.04,ud+e*1.12+.04,1.,1.18,2.40,2.48)
            if not lt: m.surf('stucco',WH); [m.slab(x-.22,x+.22,-.05,3.5,1.8,2.2) for x in(ud-2.9,ud+2.9)]; real_door(m,ud,0.,top=3.0,c=0x4a3222); door_at(m,ud,.1,2.,2.3,0,'open'); lamp(m,ud,3.1,1.2,0xffd890,11,1.2)
        m.pop()
    m.surf('flatroof',0xc4b8a0); lid(m,O,H-.45)
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,H-.45) for x,z in((0,-10),(16,-12),(12,-50),(-40,-20),(-60,-20),(-40,-34))]; [prop(m,'prop_planter',ud+q*2.45,.62,0,.8) for q in(-1,1)]
    finish(m,reach=2.2)
# ============================================================ THE MUSEUM OF THE WEST: the public library of 1930, limestone with carved bands, tall windows between flat pillars, bronze at the door
@land
def briscoe():
    O=[(-15.5,0.),(15.5,0.),(15.3,-35.99),(-15.6,-36.02)]; m=Land('bld_briscoe'); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,(-.01,-.08)); LS=0xe0d2b0; LC=0xeee2c6; BZ=0x6a4a2c; H=17.2; m.surf('ashlar',0xc8b894); walls(m,O,-4.,.04)
    for i in range(4):
        L_=edge(m,O,i); fr=i==ed; nb=7 if L_<33 else 8; w=L_/nb; X=[-L_/2+(k+.5)*w for k in range(nb)]; big(m,'ashlar',stains(LS,.06,.3,81+i,.08)); hs=[dict(p=arch(x,5.2,1.7,7.2,0),d=.55,fill='glass',room=(HALL,4.3),frame=BZ,bars=(3,6),rev=LC) for x in X if not(fr and abs(x-ud)<2.6)]+[dict(p=arch(x,1.2,1.5,2.0,0),d=.35,fill='glass',room=(OFFICE,0.),frame=BZ,bars=(2,2),rev=LC) for x in X if not(fr and abs(x-ud)<4.)]
        if fr: hs+=[dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=LC,open=1),dict(p=arch(ud,6.4,3.4,6.0,0),d=.6,fill='glass',room=(HALL,4.3),frame=BZ,bars=(4,6),rev=LC)]
        wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H),(-L_/2,H)],hs); m.surf('concrete',LC); m.slab(-L_/2-.04,L_/2+.04,4.1,4.5,0,.16); m.slab(-L_/2-.04,L_/2+.04,13.2,13.5,0,.14); m.slab(-L_/2-.06,L_/2+.06,15.1,15.45,0,.22); m.slab(-L_/2-.05,L_/2+.05,H-.15,H+.25,-.4,.14)
        if not lt:
            for k in range(nb+1):      # flat fluted pillars between the windows
                x=-L_/2+k*w; x=max(-L_/2+.45,min(L_/2-.45,x))
                if fr and abs(x-ud)<2.4: continue
                m.surf('ashlar',LC); m.slab(x-.42,x+.42,4.5,13.2,0,.16); m.col(0xc8b890); [m.slab(x+e*.2-.04,x+e*.2+.04,4.9,12.6,.155,.175) for e in(-1,0,1)]; m.surf('concrete',LC); m.slab(x-.5,x+.5,12.7,13.2,0,.26)
            for k in range(int(L_/1.5)):      # the carved band: longhorns, stars, wheels, ropes
                x=-L_/2+(k+.5)*L_/int(L_/1.5); m.surf('concrete',0xd6c6a2); y=14.3
                if k%3==0: V,F=star5(.42); m.push((x,y,.02)); m.mesh(V,F); m.pop()
                elif k%3==1: m.push((x,y,.02)); m.slab(-.14,.14,-.42,.14,0,.12); m.slab(-.52,.52,.10,.20,0,.09); m.slab(-.56,-.46,.16,.36,0,.08); m.slab(.46,.56,.16,.36,0,.08); m.pop()
                else: trim(m,ring(x,y,.40,12),.09,.09); m.slab(x-.40,x+.40,y-.03,y+.03,0,.07); m.slab(x-.03,x+.03,y-.40,y+.40,0,.07)
        if fr:
            m.surf('concrete',LC); m.slab(ud-2.5,ud-1.5,0,6.2,0,.7); m.slab(ud+1.5,ud+2.5,0,6.2,0,.7); m.slab(ud-2.9,ud+2.9,5.2,6.3,0,.95)
            if not lt: m.col(BZ); say(m,'MUSEUM OF THE WEST',(ud,5.72,.97),.42,'slab',max=5.2); real_door(m,ud,0.,top=3.0,c=BZ); door_at(m,ud,.1,2.,2.3,0,'open'); lamp(m,ud,3.4,1.6,0xffd890,11,1.2); [ (m.col(0x3a2a1a),m.slab(x-.12,x+.12,3.0,3.1,.7,1.0),m.col(0xffdca0,NIGHT),m.slab(x-.12,x+.12,3.1,3.7,.74,.98)) for x in(ud-2.,ud+2.)]
        m.pop()
    m.surf('flatroof',0xc4b8a0); lid(m,O,H-.1); m.surf('ashlar',LS); m.push((0,H-.1,-20)); m.slab(-6,6,0,2.8,-7,7); m.pop()
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,H-.1) for x,z in((-10,-8),(10,-30))]; [prop(m,'prop_flagpole',ud+q*7.5,2.6) for q in(-1,1)]; prop(m,'prop_flag_tx',ud+7.5,2.6,0,1.3,8.5); prop(m,'prop_flag_us',ud-7.5,2.6,0,1.3,8.5)
    finish(m,reach=2.2)
def star5(r): V=[(math.sin(TAU*k/10)*(r if k%2==0 else r*.42),math.cos(TAU*k/10)*(r if k%2==0 else r*.42),.02) for k in range(10)]+[(0,0,.14)]; return V,[(10,(k+1)%10,k) for k in range(10)]
# ============================================================ THE THEATER WITH THE EAGLE: 1914, a front of pale stone with three tall arches between brick, an eagle on top
@land
def empire():
    O=[(-24.55,0.),(24.55,0.),(24.51,-22.7),(-24.49,-22.6)]; m=Land('bld_empire'); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,(0.,-.12)); BK=0xa8694a; LC=0xeee0c2; GN=0x2f4a40; H=18.6; m.surf('ashlar',0xc8b894); walls(m,O,-4.,.04)
    for i in range(4):
        L_=edge(m,O,i); fr=i==ed; nb=max(3,round(L_/4.9)); nb+=(nb+1)%2; w=L_/nb; X=[-L_/2+(k+.5)*w for k in range(nb)]
        if fr:
            big(m,'ashlar',stains(LC,.05,.3,91,.07)); hs=[dict(p=arch(x,.5,w-1.3,4.0,0),d=.4,fill='glass',room=(SHOP,0.),frame=GN,bars=(3,2),rev=LC) for x in X if abs(x-ud)>w*.6]+[dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=LC,open=1)]; wall(m,[(-L_/2,0),(L_/2,0),(L_/2,5.6),(-L_/2,5.6)],hs)
            mid=[x for x in X if abs(x)<w*1.6]; big(m,'brick',stains(BK,.06,.3,92,0.)); hs=[dict(p=arch(x,6.4,2.5 if x in mid else 1.6,8.0 if x in mid else 2.5,1 if x not in mid else 1.25),d=.5,fill='glass',room=(HALL,5.5),frame=GN,bars=(3,6) if x in mid else (2,3),rev=LC) for x in X]+[dict(p=arch(x,11.2,1.5,2.4,0),d=.35,fill='glass',room=(OFFICE,10.4),frame=GN,bars=(2,3),rev=LC) for x in X if x not in mid]; wall(m,[(-L_/2,5.6),(L_/2,5.6),(L_/2,H-1.6),(-L_/2,H-1.6)],hs); m.surf('concrete',LC)
            if not lt: [trim(m,h['p'],.32,.16) for h in hs]; [m.slab(x-.45,x+.45,5.9,H-2.,0,.28) for x in(-w*1.5,-w*.5,w*.5,w*1.5)]; [m.slab(x-.6,x+.6,H-2.4,H-1.9,0,.4) for x in(-w*1.5,-w*.5,w*.5,w*1.5)]
            m.slab(-L_/2-.03,L_/2+.03,5.4,5.9,0,.42); m.surf('concrete',LC); m.slab(-L_/2-.05,L_/2+.05,H-1.6,H-.3,-.4,.24); cornice(m,L_,H,LC,1.0,1.0); m.slab(-5.4,5.4,H,H+1.7,-.5,.10); m.slab(-3.,3.,H+1.7,H+2.5,-.5,.06)
            m.col(0x8a2c26); m.slab(ud-5.2,ud+5.2,3.6,4.5,0,3.2); m.col(0xfff0c8,SIGN); [m.slab(ud-5.,ud+5.,3.72,4.38,3.2,3.22)]; m.col(0xffe0a0,NIGHT); m.slab(ud-5.,ud+5.,3.57,3.6,.2,3.1)
            if not lt:
                m.col(0x8a2c26); say(m,'TONIGHT 8 PM',(ud,4.05,3.23),.44,'block',max=9.); real_door(m,ud,0.,top=3.0,c=0x4a2a20); door_at(m,ud,.1,2.,2.3,0,'open'); lamp(m,ud,3.3,1.7,0xffd890,12,1.4); m.col(0xc49a3a); m.push((0,H+2.5,-.2))      # the eagle
                m.mesh([(0,2.1,.25),(.28,1.7,.1),(-.28,1.7,.1),(.42,.7,.12),(-.42,.7,.12),(0,.0,.1),(0,1.2,.5)],[(0,2,6),(0,6,1),(1,6,3),(2,4,6),(3,6,5),(4,5,6)]); [m.mesh([(e*.25,1.7,.05),(e*2.6,2.5,-.05),(e*2.9,1.8,-.05),(e*2.0,1.2,.0),(e*1.2,.75,.05),(e*.35,.8,.1)],[(0,2,1) if e>0 else (0,1,2),(0,3,2) if e>0 else (0,2,3),(0,4,3) if e>0 else (0,3,4),(0,5,4) if e>0 else (0,4,5)]) for e in(-1,1)]; m.cyl(.34,.5,(0,-.1,.05),n=8); m.pop()
        else: rowwall(m,L_,0,H-.6,nb,[(1.6,1.2,1.9,0,OFFICE),(6.6,1.2,2.2,0,OFFICE),(11.4,1.2,2.2,0,OFFICE)],'brick',stains(BK,.07,.3,93+i,.08),GN,0xd8c8a8,LC,i*9,trims=1,bars=(1,2)); m.surf('concrete',LC); m.slab(-L_/2,L_/2,H-.7,H-.3,-.3,.16)
        m.pop()
    m.surf('flatroof',0xb8ae9a); lid(m,O,H-.7); big(m,'brick',BK); m.push((9,H-.7,-12)); m.slab(-8,8,0,5.5,-7,7); m.pop()
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,H-.7) for x,z in((-16,-9),(-8,-15))]
    finish(m,reach=2.2)
# ============================================================ THE SALOON WITH THE HORNS on Houston Street: two storeys of old brick, a long false front, horns as wide as a car over the door
@land
def buckhorn():
    O=[(17.,0.),(17.91,-43.99),(-16.22,-37.99),(-17.,0.)]; m=Land('bld_buckhorn'); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,(-.05,-.12)); BK=0xb5694a; WD=0x6a4428; CRM=0xf2e4c4; H=11.4; m.surf('ashlar',0xc0b090); walls(m,O,-4.,.04)
    for i in range(4):
        L_=edge(m,O,i); fr=i==ed; nb=9 if fr else max(3,round(L_/4.6)); w=L_/nb; X=[-L_/2+(k+.5)*w for k in range(nb)]
        if fr:
            shopfront(m,-L_/2+.2,L_/2-.2,4.6,WD,None,CRM,(0x8a2c24,0xf2e4c4),2,SHOP,ud); big(m,'brick',BK); [m.slab(q*(L_/2-.1)-.12,q*(L_/2-.1)+.12,0,4.7,-.3,.06) for q in(-1,1)]; wall(m,[(ud-1.6,0),(ud+1.6,0),(ud+1.6,3.6),(ud-1.6,3.6)],[dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=WD,open=1)])
            rowwall(m,L_,4.6,H-1.2,nb,[(5.6,1.5,2.9,1,HOME)],'brick',stains(BK,.07,.3,101,0.),WD,0xd8c8a8,0xe6d8b8,7,trims=2,bars=(2,3)); cornice(m,L_,H,0x7a4a2c,.7,.8,'planks'); m.surf('planks',0x8a5a34); m.slab(-9.,9.,H,H+2.6,-.5,-.1); m.slab(-5.,5.,H+2.6,H+3.6,-.5,-.1); m.col(CRM,SIGN); say(m,'SALOON & MUSEUM',(0,H+1.35,-.08),1.35,'slab',max=16.6)
            if not lt:
                m.col(CRM,SIGN); say(m,'SINCE 1881',(0,H+3.05,-.08),.62,'slab'); real_door(m,ud,0.,top=3.0,c=WD); door_at(m,ud,.1,2.,2.3,0,'open'); lamp(m,ud,3.4,1.2,0xffd890,11,1.2)
                m.push((0,H+3.95,-.3)); m.col(0xe8dcc0)      # the horns
                for e in(-1,1): m.tube([(e*.25,0,0),(e*1.4,.05,.0),(e*2.7,.35,.0),(e*3.6,1.05,.0),(e*3.8,1.9,0)],lambda q:.21*(1-q*.92),n=8)
                m.col(0x6a4a30); m.ball(.34,(0,-.12,.05),10,8); m.pop()
        else: rowwall(m,L_,0,H-.6,nb,[(1.6,1.1,1.8,.3,OFFICE),(5.8,1.1,2.4,.3,HOME)],'brick',stains(BK,.08,.3,102+i,.1),WD,0xd8c8a8,0xe6d8b8,i*9,trims=1,bars=(1,2)); m.surf('concrete',0xd8c8a8); m.slab(-L_/2,L_/2,H-.7,H-.4,-.3,.10)
        m.pop()
    m.surf('flatroof',0xb0a690); lid(m,O,H-.75)
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,H-.75) for x,z in((-8,-12),(8,-20),(0,-32))]
    finish(m,reach=2.2)
# ============================================================ THE HOTEL THAT MOVED: red brick of 1906, white stone arches, a porch on two floors. In 1985 it rolled six blocks down the street in one piece
@land
def fairmount():
    O=[(8.11,-29.69),(-10.68,-28.9),(-10.71,-15.05),(-19.49,-15.3),(-20.18,-28.27),(-34.92,-27.69),(-34.87,-22.98),(-31.85,-22.75),(-31.26,-6.67),(-13.54,-6.3),(-9.23,0.),(9.23,0.)]; m=Land('bld_fairmount'); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,(.01,-.06)); BK=0xa85640; LC=0xf0e4c8; GN=0x2f5044; H=13.0; m.surf('ashlar',0xc8b894); walls(m,O,-4.,.04)
    for i in range(len(Q)):
        L_=edge(m,O,i); fr=i==ed; nb=max(1,round(L_/3.1)); nb+=(nb+1)%2 if fr else 0; w=L_/nb; dd=lambda x,y: fr and y<4 and abs(x-ud)<w*.6
        X,bw,hs=rowwall(m,L_,0,H-1.,nb,[(.95,1.25,2.5,.62,HALL),(5.0,1.2,2.4,.25,HOME),(8.9,1.2,2.2,.6,HOME)],'brick',stains(BK,.07,.3,111+i,.08),GN,0xe0d0b0,LC,i*9,trims=2,bars=(2,3),skip=dd) if not fr else (None,0,0)
        if fr:
            X=[-L_/2+(k+.5)*w for k in range(nb)]; hs=[dict(p=arch(x,y,1.25,h,a),d=.4,fill='glass',room=(k_,y-.9),frame=GN,bars=(2,3),rev=0xe0d0b0) for x in X for y,h,a,k_ in((.95,2.5,.62,HALL),(5.0,2.4,.25,HOME),(8.9,2.2,.6,HOME)) if not dd(x,y)]+[dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=LC,open=1)]; big(m,'brick',stains(BK,.07,.3,111,.08)); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,H-1.),(-L_/2,H-1.)],hs)
            if not lt: m.surf('ashlar',LC); [trim(m,h['p'],.18,.09) for h in hs if h['fill']]
            m.col(0xf4ecd8)      # the porch
            for y in(4.2,): m.slab(-L_/2+.3,L_/2-.3,y,y+.24,0,2.8)
            if not lt:
                for x in np.linspace(-L_/2+.6,L_/2-.6,6): m.cyl(.13,4.2,(x,0,2.6),n=10); m.cyl(.09,3.3,(x,4.4,2.6),n=8); sol(m,x-.13,x+.13,2.47,2.73,0,4.2)
                m.slab(-L_/2+.5,L_/2-.5,5.3,5.4,2.55,2.65); [m.slab(x-.025,x+.025,4.44,5.3,2.575,2.625) for x in np.linspace(-L_/2+.7,L_/2-.7,int(L_/.28))]
            m.surf('seam',0x5a7a6c); m.quad((-L_/2+.1,7.7,3.0),(L_/2-.1,7.7,3.0),(L_/2-.1,8.5,0),(-L_/2+.1,8.5,0),uv=((0,0),(L_/1.6,0),(L_/1.6,2),(0,2))); m.col(0xf4ecd8); m.quad((L_/2-.1,7.68,3.0),(-L_/2+.1,7.68,3.0),(-L_/2+.1,8.48,0),(L_/2-.1,8.48,0))
            if not lt: real_door(m,ud,0.,top=3.0,c=0x4a2a20); door_at(m,ud,.1,2.,2.3,0,'open'); lamp(m,ud,3.6,1.4,0xffd890,11,1.2); m.col(LC); say(m,'1906',(0,H+.55,.10),.7,'slab')
        cornice(m,L_,H,LC,.75,.75); big(m,'brick',BK); m.slab(-L_/2,L_/2,H+.1,H+.75,-.32,-.02)
        if fr: m.surf('ashlar',LC); m.slab(-2.6,2.6,H+.1,H+1.3,-.4,.06)
        m.pop()
    m.surf('flatroof',0xb0a690); lid(m,O,H-.05)
    if not lt: [prop(m,'kit_rtu_s',x,z,0,1.,H-.05) for x,z in((0,-12),(-2,-24),(-24,-16))]
    finish(m,reach=2.2)
# ============================================================ THE ROUND HALL IN THE OLD VILLAGE: 1959, twelve sides of limestone and glass under a roof hung on cables
@land
def villitahall():
    O=[(-12.5,-3.21),(-6.55,0.),(6.55,0.),(17.34,-7.67),(20.34,-13.61),(20.54,-26.82),(12.88,-37.6),(6.93,-40.61),(-6.17,-40.81),(-12.13,-37.82),(-19.97,-27.2),(-20.17,-13.99)]; m=Land('bld_villitahall'); lt=LITE[0]; Q=ccw(O); ed,ud=outside(O,(-.01,-.13)); LS=0xd8c8a4; CN=0xe8e0cc; H=9.6; m.surf('ashlar',0xc0b090); walls(m,O,-4.,.04)
    for i in range(len(Q)):
        L_=edge(m,O,i); fr=i==ed; nb=max(2,round(L_/2.2)); w=L_/nb; X=[-L_/2+(k+.5)*w for k in range(nb)]; big(m,'rubble',stains(LS,.08,.35,121+i,.08)); hs=[dict(p=arch(ud,0,2.7,3.0,0),d=.16,fill=None,rev=CN,open=1)]+[dict(p=arch(x,.4,1.5,3.6,0),d=.3,fill='glass',room=(HALL,0.),frame=0x3a3630,bars=(1,3),rev=CN) for x in X if abs(x-ud)>2.4] if fr else []
        wall(m,[(-L_/2,0),(L_/2,0),(L_/2,5.0),(-L_/2,5.0)],hs); m.col(0x3a3630); m.slab(-L_/2,L_/2,5.0,5.12,-.2,.06); pane(m,-L_/2+.1,L_/2-.1,5.12,7.9,0.,HALL,0.) if not lt else (m.col(0x6a7a80,layer='glass'),m.quad((-L_/2,5.1,0),(L_/2,5.1,0),(L_/2,7.9,0),(-L_/2,7.9,0)))
        m.surf('concrete',CN); m.slab(-L_/2-.1,L_/2+.1,7.9,H,-.4,.7)
        if not lt: [m.slab(x-.09,x+.09,5.1,7.9,-.1,.16) for x in np.linspace(-L_/2+.1,L_/2-.1,nb+1)]; m.surf('concrete',LS); [m.mesh([(x-.8,8.75,.71),(x,8.15,.71),(x+.8,8.75,.71),(x,9.35,.71),(x,8.75,.86)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]) for x in np.linspace(-L_/2+1.1,L_/2-1.1,max(1,int(L_/2.1)))]
        if fr: canopy(m,ud,6.,3.3,2.8,0x5a4a3a); (real_door(m,ud,0.,top=3.0,c=0x4a3a28),door_at(m,ud,.1,2.,2.3,0,'open')) if not lt else None
        m.pop()
    m.surf('flatroof',0xd8d0bc); lid(m,O,H-.25); m.surf('seam',0xb8b0a0); m.push((0,H-.25,-20.5)); m.lathe([(7.,0),(6.6,.7),(2.4,1.3),(2.2,2.2),(.05,2.6)],12 if lt else 24,(0,0,0),caps=False); m.pop()
    finish(m,reach=2.2)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
