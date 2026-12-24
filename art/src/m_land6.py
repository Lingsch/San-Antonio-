# m_land6.py [names]: churches of San Antonio on their real outlines: new walls, the rooms and doors of the map stay (skins). quick/outline.py gives an outline in meters of its own.
# church(...): walls round the outline with windows of stained glass, a nave (or two) with a steep roof standing on it, a tower with a spire, a cap or battlements
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land3 import rowwall
import random
L={}
def land(f): L[f.__name__]=f; return f
def pyramid(m,w,y0,y1,layer,c,n=4,out=.35):
    m.surf(layer,c,1.1); R=(w/2+out)*(math.sqrt(2) if n==4 else 1.06); m.lathe([(R,y0),(R*.86,y0+(y1-y0)*.12),(.06,y1)] if n==4 else [(R,y0),(R*.74,y0+(y1-y0)*.16),(.06,y1)],n,(0,0,0),caps=False,a0=math.pi/n)
def gable(m,u0,u1,v0,v1,y0,H,RG,axis,ST,TR,RF,layer,front=1,rose=1,rr=1.5,pt=1,stl='shingle',lift=1.1,side=True):
    lt=LITE[0]; w=(u1-u0) if axis=='v' else (v1-v0); l=(v1-v0) if axis=='v' else (u1-u0); cx,cz=(u0+u1)/2,(v0+v1)/2; m.push((cx,0,cz),(0,0 if axis=='v' else math.pi/2*(1 if front>=0 else -1),0))
    for s in(1,-1):      # the ends
        m.push((0,0,s*l/2),(0,0 if s>0 else math.pi,0)); big(m,layer,ST,1.1); hs=[dict(p=ring(0,H+(RG-H)*.30,rr,20 if not lt else 8),d=.5,fill='stained',seed=7+s,rev=TR)] if rose and (s>0 or front==2) else []; wall(m,[(-w/2,y0),(w/2,y0),(w/2,H),(0,RG),(-w/2,H)],hs)
        if not lt:
            m.surf('ashlar',TR); [trim(m,h['p'],.3,.16) for h in hs]; al=math.atan2(RG-H,w/2); ln=math.hypot(RG-H,w/2); [within(m,(q*w/4,(RG+H)/2,0),(0,0,-q*al),lambda: m.slab(-ln/2-.2,ln/2+.1,-.08,.30,-.45,.24)) for q in(-1,1)]; m.slab(-w/2,w/2,H-.2,H+.12,0,.12) if s>0 else None
        if s>0: cross_(m,0,RG+.3,0,1.5,TR if stl!='tileroof' else 0x3a3028)
        m.pop()
    if side:
        for s in(-1,1): m.push((s*w/2,0,0),(0,s*math.pi/2,0)); big(m,layer,ST,1.1); wall(m,[(-l/2,y0),(l/2,y0),(l/2,H),(-l/2,H)],[dict(p=arch(-l/2+(k+.5)*l/max(1,round(l/4.6)),y0+.5,1.1,H-y0-.9,min(.8,(H-y0-.9)*.45),point=pt),d=.3,fill='stained',seed=k+s,rev=TR) for k in range(max(1,round(l/4.6)))] if H-y0>2.2 and not lt else []); m.pop()
    e=w/2+.42; yb=H-.42*(RG-H)/(w/2); ls=math.hypot(e,RG-yb)
    for s in(-1,1): m.surf(stl,RF); A=[(s*e,yb,l/2-.2),(s*e,yb,-l/2+.2),(0,RG,-l/2+.2),(0,RG,l/2-.2)]; m.quad(*(A if s>0 else A[::-1]),uv=((0,0),(l/2,0),(l/2,ls/2),(0,ls/2)) if s>0 else ((0,ls/2),(l/2,ls/2),(l/2,0),(0,0)))
    if not lt: m.surf('ashlar' if stl!='tileroof' else 'tileroof',TR if stl!='tileroof' else RF); m.slab(-.16,.16,RG-.12,RG+.18,-l/2,l/2)
    m.pop()
def cross_(m,x,y,z,h,c): m.col(c); m.slab(x-h*.055,x+h*.055,y,y+h,z-h*.05,z+h*.05); m.slab(x-h*.30,x+h*.30,y+h*.56,y+h*.67,z-h*.05,z+h*.05)
def tower_(m,u,v,w,h,ST,TR,RF,layer,cap,capc,pt=1,ch=9.,y0=0.,belfry=5.2,clock=0,stl='shingle',door=0,wl=3.4):
    lt=LITE[0]; m.push((u,0,v)); P=rect(w,w)
    for i in range(4):
        l=edge(m,P,i); bw=w*.24; hs=[dict(p=arch(q*w*.21,h-belfry-1.2,bw,belfry,bw*.8,point=pt),d=.45,fill=0x3a3833,rev=TR) for q in(-1,1)]+[dict(p=arch(0,y,w*.16,2.6,w*.12,point=pt),d=.4,fill='stained',seed=int(y),rev=TR) for y in np.arange(wl,h-belfry-4.6,5.4)]
        big(m,layer,ST,1.1); wall(m,[(-l/2,y0-1.2 if y0==0 else y0),(l/2,y0-1.2 if y0==0 else y0),(l/2,h),(-l/2,h)],hs if not lt else hs[:2]); m.surf('ashlar',TR); [m.slab(-l/2-.04,l/2+.04,y,y+.3,0,.18) for y in(h-belfry-1.9,h-.4)]
        if not lt: [trim(m,q['p'],.17,.09) for q in hs]; m.col(0x2a2826); [m.slab(q*w*.21-bw*.46,q*w*.21+bw*.46,y,y+.09,-.42,-.16) for q in(-1,1) for y in np.arange(h-belfry-.8,h-2.,.6)]; m.surf('ashlar',ST,1.1); m.ao=.5; [m.slab(q*(l/2-.3)-.36,q*(l/2-.3)+.36,max(y0,-1.),h-belfry-2.2,0,.4) for q in(-1,1)] if pt else None; m.ao=1.
        if clock and not lt: m.surf('ashlar',TR); trim(m,ring(0,h-belfry-3.4,w*.17),.16,.12); m.col(0xf4eedc,SIGN); flat(m,ring(0,h-belfry-3.4,w*.17,18),.05); m.col(0x2a2622); within(m,(0,h-belfry-3.4,.07),(0,0,-.7),lambda: m.slab(-.03,.03,0,w*.11,0,.02)); within(m,(0,h-belfry-3.4,.07),(0,0,-3.4),lambda: m.slab(-.025,.025,0,w*.14,0,.02))
        if cap=='battle': n=4; q_=l/(2*n-1); m.surf('ashlar',ST,1.1); [m.slab(-l/2+2*k*q_,-l/2+(2*k+1)*q_,h-.1,h+1.05,-.4,.02) for k in range(n)]; m.surf('ashlar',TR); [m.slab(-l/2+2*k*q_-.05,-l/2+(2*k+1)*q_+.05,h+1.05,h+1.2,-.45,.08) for k in range(n)]
        m.pop()
    lid(m,P,h-.05)
    if cap in('spire','octo'): pyramid(m,w,h,h+ch,stl,capc,4 if cap=='spire' else (6 if lt else 8),.30); cross_(m,0,h+ch-.2,0,1.9,0xc9a24a)
    if cap in('spire','octo','battle') and not lt: [ (m.surf('ashlar',TR),m.lathe([(.34,h-.2),(.34,h+1.2),(.46,h+1.3),(.02,h+3.2)],6,(a*(w/2-.3),0,b*(w/2-.3)),caps=False)) for a in(-1,1) for b in(-1,1)]
    if cap=='tile': m.surf('tileroof',capc); hipped(m,rect(w+1.1,w+1.1),rect(.3,.3),h,h+ch); m.surf('ashlar',TR); lid(m,ccw(rect(w+1.,w+1.)),h,False); cross_(m,0,h+ch-.1,0,1.7,0x3a3028)
    if cap=='dome': m.surf('seam',capc); R=w*.46; m.lathe([(R,h),(R,h+1.6),(R*1.08,h+1.7)]+[(R*math.cos(t),h+1.8+R*1.1*math.sin(t)) for t in np.linspace(0,math.pi/2-.06,3 if lt else 7)],8 if lt else 16,(0,0,0),caps=False); cross_(m,0,h+1.8+R*1.1,0,1.7,0xc9a24a)
    sol(m,-w/2,w/2,-w/2,w/2,-1,h); lamp(m,0,h-belfry*.5,w*.7,0xffe2b0,12,.5); m.pop()
def church(name,O,naves,towers,ST,TR,RF,layer='ashlar',low=6.4,pt=1,stl='shingle',seed=1,door=0.,wide=2.7,skips=(),lamps=True,dc=0x5a3422,win=(1.35,3.6),plain=0,pr=(),dw=2.,floors=(),more=None):
    m=new(name); lt=LITE[0]; ST=stains(ST,.08,.18,600+seed,.10,0,.05); Q=ccw(O); m.surf('ashlar',TR); walls(m,O,-4.,.05); ed,ud=outside(O,door if isinstance(door,tuple) else (door,-.05)); DK=0x3a2c22; hid=lambda i,x,L_: (lambda p: any(abs(p[0]-t[0])<t[2]/2+.7 and abs(p[1]-t[1])<t[2]/2+.7 for t in towers))(np.array(Q[i])*(.5-x/L_)+np.array(Q[(i+1)%len(Q)])*(.5+x/L_))
    for i in range(len(O)):
        L_=edge(m,O,i); f=i==ed; n=max(1,round((L_-1.)/4.7)); bw=L_/n; hs=[]
        for k in range(n):
            x=-L_/2+(k+.5)*bw
            if L_<2.6 or f and abs(x-ud)<wide/2+1.4 or hid(i,x,L_): continue
            hs.append(dict(p=arch(x,1.7,min(win[0],L_*.4),win[1],min(win[0],L_*.4)*(.95 if pt else .5),point=pt),d=.4,fill='stained' if not plain or f else 'glass',**({} if not plain or f else dict(room=(OFFICE,.6),frame=DK,bars=(2,3))),seed=k+i*3,rev=TR))
        if f: hs+=[dict(p=arch(ud,0,wide,3.0,0),d=.16,fill=None,rev=TR,open=1),dict(p=arch(ud,3.12,wide-.2,1.9 if pt else 1.35,1.5 if pt else 1.25,point=pt),d=.3,fill='stained',seed=77,rev=TR)]
        big(m,layer,ST,1.1); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,low),(-L_/2,low)],hs if not lt else [h for h in hs if L_>12][:6])
        m.surf('ashlar',TR); m.slab(-L_/2-.05,L_/2+.05,low-.3,low+.35,-.35,.2)
        if not lt:
            [trim(m,h['p'],.19,.09) for h in hs if h['fill']]; m.slab(-L_/2,ud-wide/2-.3 if f else L_/2,0,.7,0,.14); m.slab(ud+wide/2+.3,L_/2,0,.7,0,.14) if f else None
            if pt and L_>7 and not plain: m.surf('ashlar',ST,1.1); m.ao=.5; [ (m.slab(x-.32,x+.32,0,low-1.6,0,.72),m.quad((x-.32,low-1.6,.72),(x+.32,low-1.6,.72),(x+.32,low-.7,0),(x-.32,low-.7,0))) for x in(-L_/2+k*bw for k in range(1,n)) if not(f and abs(x-ud)<wide/2+.6)]; m.ao=1.
            if f:
                real_door(m,ud,0.,w=dw,top=3.0,wide=wide,c=dc,lit=0xffd890); m.surf('ashlar',TR); trim(m,arch(ud,0,wide+.3,5.3 if pt else 4.6,1.75 if pt else 1.5,point=pt),.4,.24,0,True); trim(m,arch(ud,0,wide+1.2,5.9 if pt else 5.2,2.1 if pt else 1.95,point=pt),.22,.12,0,True); m.col(0xffe2ac,NIGHT); m.ball(.15,(ud,5.7,.7),7,5); door_at(m,ud,.1,2.,2.3,0,'church')
        if f: lamp(m,ud,4.4,1.2,0xffd890,10,1.2)
        m.pop()
    m.surf('flatroof',0xb0a894); lid(m,O,low+.05)
    for a in naves: gable(m,*a[:4],low-.15,*a[4:7],ST,TR,RF,layer,pt=pt,stl=stl,**(a[7] if len(a)>7 else {}))
    for t in towers: tower_(m,*t[:4],ST,TR,RF,layer,*t[4:6],pt=pt,stl=stl if t[4]!='octo' or stl!='tileroof' else 'seam',wl=low+1.1,**(t[6] if len(t)>6 else {}))
    if not lt: [prop(m,*p) for p in pr]
    if more: more(m)
    finish(m,reach=2.2)
G,LS,SLATE,TILE,COP=0xeee4cc,0xd6c7a2,0x565e66,0xb0583a,0x5f8f7e
@land
def stmarks(): church('stmarks',[(39.55,-0.12),(39.53,-26.52),(5.43,-26.47),(5.37,-41.77),(-11.53,-41.7),(-11.45,0),(11.45,0),(11.42,-6.1),(18.22,-6.13),(18.25,-0.03)],[(-8.4,8.4,-26.4,0.,8.4,16.4,'v'),(-11.2,5.2,-41.6,-26.2,8.,14.2,'v',dict(rose=0)),(11.6,39.4,-26.3,-6.3,7.6,12.4,'u',dict(rose=0))],[(-10.4,-3.0,4.4,15.,'battle',0,dict(belfry=3.4))],LS,G,0x6a6258,'limestone',seed=1,pr=(('prop_bench',6.,2.6),('tree_rose',-6.4,1.8),('tree_rose',6.4,1.6),('prop_lampold',3.6,4.4)))
@land
def firstpres(): church('firstpres',[(-28.97,-55.77),(-26.78,-13.68),(-14.12,-13.67),(-10.61,0),(10.61,0),(10.69,8.06),(59.13,8.03),(58.87,-37.93),(52.23,-37.84),(52.06,-55.09),(20.25,-57.14),(20.35,-50.92),(4.02,-50.96),(3.97,-55.27),(-2.39,-55.31),(-2.42,-50.93),(-7.93,-50.82),(-7.97,-55.7)],[(-10.6,10.6,-50.,0.,12.,21.5,'v',dict(rr=2.6)),(-27.,-10.4,-46.,-20.,10.,16.,'u',dict(front=-1))],[(14.6,4.2,7.4,30.,'battle',0,dict(belfry=7.,clock=0))],0xdccdaa,G,SLATE,'limestone',low=9.,seed=2,win=(1.6,5.2),pr=(('prop_bench',-6.,2.8),('prop_lampold',4.,4.6),('tree_rose',-4.8,1.8)))
@land
def stmary(): church('stmary',[(-15.9,0),(15.9,0),(15.91,-10.),(13.81,-10.08),(15.32,-29.4),(12.5,-31.47),(12.46,-35.97),(-13.74,-36.02),(-13.7,-31.72),(-15.9,-31.7)],[(-9.8,9.8,-35.6,.03,12.4,18.8,'v',dict(rr=2.3))],[(-12.6,-3.2,6.5,24.,'tile',TILE,dict(ch=3.6,belfry=5.6)),(12.6,-3.2,6.5,24.,'tile',TILE,dict(ch=3.6,belfry=5.6))],0xcfa87c,0xf0e6cc,TILE,'brickmix',low=8.4,pt=0,stl='tileroof',seed=3,win=(1.5,4.8),pr=(('prop_lampold',4.4,4.),('prop_bench',-6.,2.4)))
@land
def gracelutheran(): church('gracelutheran',[(-21.92,22.7),(-22.09,28.22),(-16.72,28.38),(-16.7,25.7),(-11.19,25.72),(-11.2,27.84),(-8.73,28.77),(-7.86,25.38),(-1.64,25.41),(-1.62,22.02),(-7.7,21.99),(-7.53,0),(7.53,0),(7.66,-12.23),(-22.39,-12.44),(-22.43,-3.96),(-19.67,-4.02),(-19.94,22.57)],[(-19.8,-7.6,-12.3,22.4,9.6,17.2,'v',dict(rr=1.9)),(-7.8,7.5,-12.2,-.02,7.4,12.4,'u',dict(rose=0))],[(-4.8,22.3,6.0,22.,'octo',COP,dict(ch=12.,belfry=5.))],0xdacba6,G,SLATE,'limestone',low=6.6,seed=4,pr=(('prop_lampold',3.8,3.8),('prop_bench',5.6,2.4)))
@land
def stjohns(): church('stjohns',[(29.35,-19.91),(22.56,-20.04),(22.5,-16.29),(7.44,-16.33),(7.46,-19.67),(-7.21,-19.77),(-7.14,-13.72),(-10.87,-13.68),(-11.14,-4.35),(-7.6,-4.36),(-7.68,0),(7.68,0),(7.72,-3.24),(22.68,-3.18),(22.59,.37),(28.45,.43),(28.47,-5.03),(31.,-4.99)],[(-7.2,7.4,-19.6,.03,9.4,17.6,'v',dict(rr=1.7)),(7.3,29.,-16.2,-3.4,7.6,12.2,'u',dict(rose=0))],[(-9.6,-6.4,4.9,23.,'octo',COP,dict(ch=15.,belfry=4.6,clock=1))],0xd2b48c,G,SLATE,'limestone',low=6.6,seed=5,pr=(('prop_lampold',3.8,3.8),('tree_rose',-4.6,1.6),('tree_rose',4.6,1.6)))
@land
def sanfrancesco(): church('sanfrancesco',[(4.52,0),(4.4,-3.2),(9.13,-3.17),(11.06,-.96),(12.85,-3.14),(21.21,-2.98),(21.14,-.66),(25.45,-.79),(25.38,-7.51),(28.5,-7.42),(28.52,-13.25),(25.4,-13.34),(25.5,-18.38),(4.58,-18.5),(4.68,-22.53),(-4.37,-22.63),(-4.52,0)],[(-4.55,4.55,-22.4,.03,8.6,11.8,'v',dict(rr=1.05)),(4.4,25.3,-18.3,-3.3,6.6,9.6,'u',dict(rose=0))],[(-6.6,-3.0,3.9,18.,'tile',TILE,dict(ch=2.4,belfry=4.))],0xeedcb4,0xf6eeda,TILE,'stucco',low=5.6,pt=0,stl='tileroof',seed=6,win=(1.2,3.1),pr=(('prop_shrine',-3.2,2.2),('prop_bench',3.4,2.2),('prop_planter',7.,-1.2)))
@land
def redeemer(): church('redeemer',[(-12.77,-51.28),(-12.9,-44.99),(-27.32,-45.02),(-27.51,-8.8),(-12.95,-8.79),(-12.94,0),(12.94,0),(13.06,-6.3),(27.49,-6.26),(27.64,-51.06)],[(-12.9,12.9,-45.,.03,10.4,20.,'v',dict(rr=2.4))],[(16.4,-3.4,5.6,25.,'octo',0x6f7f86,dict(ch=17.,belfry=5.))],0xb4694c,0xf0e8d4,0x5a5650,'brick',low=7.4,seed=7,plain=1,win=(1.6,4.2),pr=(('prop_lampold',4.,4.),('prop_bench',-6.4,2.6),('prop_bench',6.4,2.6)))
@land
def centralchristian(): church('centralchristian',[(34.91,0),(34.75,-2.8),(37.95,-2.75),(37.86,-14.95),(34.86,-15.),(34.82,-18.4),(-20.19,-18.35),(-20.22,-33.85),(-22.73,-38.9),(-32.24,-38.96),(-34.93,-33.21),(-34.91,0)],[(-34.8,-20.3,-33.4,.03,11.,19.4,'v',dict(rr=2.2)),(-5.4,5.4,-18.2,.05,8.4,12.2,'v',dict(rr=1.1))],[(-16.8,-3.6,6.4,26.,'battle',0,dict(belfry=6.,clock=1))],0xa8604a,0xeee2c8,SLATE,'brick',low=7.4,seed=8,plain=1,win=(1.5,3.9),pr=(('prop_lampold',4.,4.),('prop_bench',9.,2.6),('prop_bench',-9.,2.6)))
@land
def ollu(): church('ollu',[(5.95,12.85),(5.95,-12.85),(-5.95,-12.85),(-5.95,12.85)],[(-5.95,5.95,-12.85,12.88,17.6,24.8,'v',dict(rr=1.7))],[(-6.6,10.5,5.2,31.,'octo',COP,dict(ch=16.,belfry=6.,clock=1)),(6.6,10.5,5.2,25.,'octo',COP,dict(ch=12.,belfry=5.))],0xd9b77e,0xf0e6cc,SLATE,'brickmix',low=9.8,seed=9,win=(1.5,5.6),door=(0.,12.8),wide=4.6,dw=4.1,pr=(('prop_lampold',4.6,17.),('prop_lampold',-4.6,17.),('prop_bench',8.,16.),('tree_liveoak1',-13.,17.,0,.9)))
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
