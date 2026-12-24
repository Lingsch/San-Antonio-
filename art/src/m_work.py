# Machines, work trucks and other rides. python3 m_work.py [names]   then: node pack.mjs veh veh_NAME
# The same rules as m_rig.py and m_ride.py: paint is tint 0, the second colour tint 1, moving parts have names (wheel_fl, arm, bucket, mast, drum, ...).
from m_ride import *
import m_rig
WORK={}
def work(name,paint=0xe0a020,two=None,title='',**k):
    def d(f): WORK[name]=(f,paint,two,title,k); return f
    return d
YEL=0xe0a020; BLK=0x1c1d20; STEEL=0x7c8084
def glassq(m,a,b,c,d,col=(.32,.42,.48)): keep=(m.C,m.zone,m.ao); m.col(col,GLASS); m.quad(a,b,c,d); m.C,m.zone,m.ao=keep
# a cab of posts and panes: x half width, y0 floor, y1 roof, z0 back, z1 front; lean: how far the front leans back at the top; open: sides without glass
def cabin(s,x,y0,y1,z0,z1,lean=.10,open=(),post=.055,roof=None,low=.35,col=None,back=True,cx=0,over=.06):
    m=s.m; m.push((cx,0,0)); P={'fl':(x,z1),'fr':(-x,z1),'bl':(x,z0),'br':(-x,z0)}; ym=y0+low
    if LITE[0]:
        (s.paint() if col is None else m.col(col)); m.box((2*x,low,z1-z0),(0,y0+low/2,(z0+z1)/2)); m.col((.30,.40,.46)); m.loft([[(-x+.02,ym,z0+.02),(x-.02,ym,z0+.02),(x-.02,ym,z1-.02),(-x+.02,ym,z1-.02)][::-1],[(-x+.05,y1,z0+.04),(x-.05,y1,z0+.04),(x-.05,y1,z1-lean),(-x+.05,y1,z1-lean)][::-1]]); (s.paint() if roof is None else m.col(roof)); m.box((2*x+2*over,.09,z1-z0-lean+2*over),(0,y1+.04,(z0+z1-lean)/2)); m.pop(); return
    (s.paint() if col is None else m.col(col)); 
    if low>.05:
        for sd in(1,-1):
            if 'side' not in open: m.box((.05,low,z1-z0),(sd*(x-.025),y0+low/2,(z0+z1)/2),bevel=.012)
        m.box((2*x,low,.05),(0,y0+low/2,z1-.025),bevel=.012); m.box((2*x,low,.05),(0,y0+low/2,z0+.025),bevel=.012)
    m.col(BLK,ao=.7) if col is None else m.col(col)
    for sd in(1,-1): m.tube([(sd*(x-.03),ym-.02,z1-.03),(sd*(x-.05),y1,z1-lean-.03)],post/2,n=4); m.tube([(sd*(x-.03),ym-.02,z0+.03),(sd*(x-.05),y1,z0+.05)],post/2,n=4)
    (s.paint() if roof is None else m.col(roof)); m.box((2*x+2*over,.10,z1-z0-lean+2*over),(0,y1+.045,(z0+z1-lean)/2),bevel=.035); e=.045
    def two(a,b,c,d): glassq(m,a,b,c,d); glassq(m,d,c,b,a)
    glassq(m,(-x+e,ym,z1-.02),(x-e,ym,z1-.02),(x-e-.02,y1,z1-lean-.02),(-x+e+.02,y1,z1-lean-.02))
    if back: glassq(m,(x-e,ym,z0+.02),(-x+e,ym,z0+.02),(-x+e+.02,y1,z0+.04),(x-e-.02,y1,z0+.04))
    if 'side' not in open: glassq(m,(x-.02,ym,z1-e),(x-.02,ym,z0+e),(x-.04,y1,z0+e+.02),(x-.04,y1,z1-lean-e)); glassq(m,(-x+.02,ym,z0+e),(-x+.02,ym,z1-e),(-x+.04,y1,z1-lean-e),(-x+.04,y1,z0+e+.02))
    m.pop()
# a big tire with bars, its face to +x
def bartire(m,r,w,rim=0xe8d24a,n=11,deep=1.):
    q=w/2; rr=r*.58; m.smooth=40; m.push(r=(0,0,-math.pi/2)); m.col(RUB,ao=.7); m.lathe([(rr,-q*.80),(r*.80,-q),(r*.955,-q*.90),(r*.955,q*.90),(r*.80,q),(rr,q*.80)],20 if not LITE[0] else 14,caps=False); m.col(rim); m.lathe([(rr+.004,q*.80),(rr-.03,q*.76),(rr*.86,q*.30*deep),(rr*.40,q*.12*deep),(.001,q*.12*deep)],18 if not LITE[0] else 12,caps=False); m.lathe([(.001,-q*.4),(rr-.03,-q*.4),(rr+.004,-q*.8)],12,caps=False); m.pop()
    if LITE[0]: m.smooth=34; return
    m.col(0x2a2b2f); 
    for i in range(n*2):
        a=TAU*i/(n*2); sd=1 if i%2 else -1; m.push(r=(a,0,0)); m.push((sd*w*.235,0,r*.965),(0,0,0)); m.push(r=(0,0,sd*.62)); m.box((w*.60,.055,r*.075),bevel=.010); m.pop(); m.pop(); m.pop()
    m.col(0xb8babd); [(m.push((q*.16*deep,math.sin(a)*rr*.26,math.cos(a)*rr*.26)),m.push(r=(0,0,-math.pi/2)),m.cyl(.018,.03,n=6),m.pop(),m.pop()) for a in np.linspace(0,TAU,7)[:-1]]; m.push(r=(0,0,-math.pi/2)); m.col(rim); m.cyl(rr*.17,.05,(0,q*.10*deep,0),n=12,bevel=.01); m.pop(); m.smooth=34
def tires(s,nm,x,z,r,w,**k):
    m=s.m
    for sd,l in((1,'l'),(-1,'r')): m.part('wheel_'+nm+l,(sd*x,r,z)); m.push((sd*x,r,z),(0,0 if sd>0 else math.pi,0)); bartire(m,r,w,**k); m.pop(); m.body()
    s.ax.append((z,r)); s.tr=x if nm=='f' else getattr(s,'tr',x)
# a crawler track on each side
def crawl(s,x,z0,z1,h,w,frame=0x3a3c40):
    m=s.m; r=h/2; a=np.linspace(-math.pi/2,math.pi/2,7); loop=[(z1-r+r*math.cos(t),r+r*math.sin(t)) for t in a]+[(z0+r-r*math.cos(t),r+r*math.sin(t)) for t in a[::-1]]
    for sd,l in((1,'l'),(-1,'r')):
        m.push((sd*x,0,0)); m.col(BLK,ao=.6); n=len(loop); V=[(q,y,z) for z,y in loop for q in(-w/2,w/2)]; m.mesh(V,[(2*i,2*((i+1)%n),2*((i+1)%n)+1,2*i+1) for i in range(n)]+[tuple(2*i for i in range(n))[::-1],tuple(2*i+1 for i in range(n))]) 
        if not LITE[0]:
            m.col(0x33353a); L=np.array(loop+[loop[0]]); d=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]; k=int(d[-1]/.19)
            for i in range(k):
                t=d[-1]*(i+.5)/k; z=np.interp(t,d,L[:,0]); y=np.interp(t,d,L[:,1]); z2=np.interp(min(t+.03,d[-1]),d,L[:,0]); y2=np.interp(min(t+.03,d[-1]),d,L[:,1]); m.push((0,y,z),(-math.atan2(y2-y,z2-z),0,0)); m.box((w+.03,.035,.10),(0,.0,0),bevel=.006); m.pop()
            m.col(frame); m.box((w*.5,h*.42,z1-z0-h*1.05),(sd*w*.30,r,(z0+z1)/2),bevel=.03); m.col(0x55585c); [(m.push((sd*(w*.46),r*.62,z)),m.push(r=(0,0,-math.pi/2)),m.cyl(r*.34,.08,(0,-.04,0),n=10),m.pop(),m.pop()) for z in np.linspace(z0+r*1.5,z1-r*1.5,5)]; [(m.push((sd*(w*.44),r,z)),m.push(r=(0,0,-math.pi/2)),m.cyl(r*.72,.10,(0,-.05,0),n=14,bevel=.015),m.pop(),m.pop()) for z in(z0+r,z1-r)]
        m.pop()
    s.ax=[(z1-r,r),(z0+r,r)]; s.tr=x
def beam(m,a,b,w,h0,h1=None,**k):      # an arm between two points in the plane x = where you are (z, y), thicker in the middle if hm
    a,b=np.array(a,float),np.array(b,float); h1=h1 or h0; d=(b-a)/np.linalg.norm(b-a); n=np.array([-d[1],d[0]]); mid=(a+b)/2; hm=k.get('hm',max(h0,h1)); R=[]
    for p,h in((a,h0),(mid,hm),(b,h1)): u,v=p+n*h/2,p-n*h/2; R.append([(-w/2,u[1],u[0]),(w/2,u[1],u[0]),(w/2,v[1],v[0]),(-w/2,v[1],v[0])])
    m.loft(R)
def ram(m,a,b,r=.05,x=0,out=.45):      # a cylinder and its rod
    a,b=np.array(a,float),np.array(b,float); c=a+(b-a)*(1-out); m.col(0x2a2b2f); m.tube([(x,a[1],a[0]),(x,c[1],c[0])],r,n=8); m.col(0xc8ccd0); m.tube([(x,c[1],c[0]),(x,b[1],b[0])],r*.55,n=6)
def bucket(m,w,z,y,r,teeth=5,open=1.,col=None):      # a scoop: its back at (z, y), opening forward
    A=np.linspace(math.pi*.55,math.pi*1.62,8); prof=[(z+r*math.cos(a)*1.0,y+r*math.sin(a)) for a in A]+[(z+r*1.25,y-r*.92)]; prof=[(q,max(v,.02)) for q,v in prof]; t=.03
    for off,fl in((0,False),(t,True)):
        P=[(q+(off if i<len(prof)-1 else 0),v+off*.6) for i,(q,v) in enumerate(prof)]; R=[[(-w/2,v,q),(w/2,v,q)] for q,v in P]; m.loft(R if not fl else R[::-1],closed=False,caps=False)
    for sd in(1,-1): V=[(sd*w/2,v,q) for q,v in prof]; n=len(V); m.mesh(V,[tuple(range(n)) if sd<0 else tuple(range(n))[::-1]]); V=[(sd*(w/2-.02),v,q) for q,v in prof]; m.mesh(V,[tuple(range(n)) if sd>0 else tuple(range(n))[::-1]])
    if not LITE[0]: m.col(0x9a9ca0); q,v=prof[-1]; [m.box((.07,.035,.16),(x,v+.015,q+.05),bevel=.01) for x in np.linspace(-w/2+.08,w/2-.08,teeth)]
def beacon(s,at): s.lamp('beacon',0xf09a20,(at[0],at[1]+.07,at[2]),(.13,.14,.13),bevel=.045)
def stripes(m,a,b,h,n=8,c0=0xe8a020,c1=0x1b1c1f,x0=None):      # a warning board: from a to b along x, h high, facing -z
    x0,x1=a[0],b[0]; y,z=a[1],a[2]; k=(x1-x0)/n
    for i in range(n): m.col(c0 if i%2 else c1); m.quad((x0+(i+1)*k,y,z),(x0+i*k,y,z),(x0+i*k,y+h,z),(x0+(i+1)*k,y+h,z))
# ---------------------------------------------------------------- the farm and the yard
@work('tractor',paint=0x2f6b34,two=0xe8d24a,title='Tractor')
def tractor(s):
    m=s.m; s.seat=0x26272b; s.paint(y0=.5,y1=1.4); P=[(.10,1.52,.36,.34),(.55,1.50,.37,.35),(1.30,1.44,.36,.34),(1.78,1.36,.33,.30)]; m.loft([[(-w,y-h,z),(w,y-h,z),(w,y+h*.55,z),(w*.72,y+h,z),(-w*.72,y+h,z),(-w,y+h*.55,z)][::-1] for z,y,w,h in P]); m.col(BLK); m.box((.54,.56,.03),(0,1.33,1.795),bevel=.01); s.paint(1); [m.box((.012,.07,1.30),(sd*.372,1.50,.98)) for sd in(1,-1)]; [s.round('head',0xf0f1ea,(sd*.17,1.50,1.80),.065,.025,1,BLK) for sd in(1,-1)]
    m.col(0x2a2b2f); m.box((.42,.50,1.9),(0,.92,.80),bevel=.05); m.box((.56,.55,1.10),(0,.95,-.55),bevel=.06); m.box((1.5,.13,.16),(0,.52,1.42),bevel=.03); m.box((.36,.26,.40),(0,.70,1.62),bevel=.03); m.col(0x33353a); m.cyl(.05,.85,(-.30,1.80,1.05),n=10); m.cyl(.065,.12,(-.30,2.62,1.05),n=10,r1=.05)
    cabin(s,.72,1.10,2.52,-1.10,.22,lean=.16,low=.32,over=.10); s.paint(y0=.6,y1=1.5)
    for sd in(1,-1): A=np.linspace(.25,2.55,8); R=[[(sd*.70,.86+.96*math.sin(a),-.62+.96*math.cos(a)),(sd*1.16,.86+.96*math.sin(a),-.62+.96*math.cos(a)),(sd*1.16,.86+.91*math.sin(a),-.62+.91*math.cos(a)),(sd*.70,.86+.91*math.sin(a),-.62+.91*math.cos(a))] for a in A]; m.loft(R if sd<0 else R[::-1])
    s.seat1(0,1.12,-.55,.50); m.col(BLK); c=(0,1.72,-.02); m.part('steer',c); m.push(c,(.6,0,0)); m.tube([(.19*math.cos(a),.19*math.sin(a),0) for a in np.linspace(0,TAU,15)],.015,n=5,caps=False); m.box((.36,.03,.02)); m.pop(); m.body(); m.tube([c,(0,1.25,.16)],.03,n=6); m.col(0x2e2f33); m.box((.50,.40,.20),(0,1.40,.20),bevel=.04)
    s.lamp('tail',0xb5241c,(1.02,1.62,-1.42),(.14,.10,.04)); s.lamp('tail',0xb5241c,(-1.02,1.62,-1.42),(.14,.10,.04)); beacon(s,(.45,2.62,-.6)); m.col(0x44464b); m.box((.10,.10,.60),(0,.46,-1.25),bevel=.02); [m.tube([(sd*.36,.62,-.95),(sd*.42,.48,-1.60)],.035,n=6) for sd in(1,-1)]; m.col(BLK); [m.box((.34,.04,.24),(.86,y,.28),bevel=.01) for y in(.52,.84)]
    tires(s,'f',.80,1.42,.52,.34,rim=0xe8d24a); tires(s,'r',.92,-.62,.86,.46,rim=0xe8d24a); m.meta['sit']=[0,1.41,-.55]
@work('mower',paint=0xb8302a,title='Riding mower')
def mower(s):
    m=s.m; s.seat=0x26272b; s.paint(y0=.2,y1=.8); m.loft([[(-w,.42,z),(w,.42,z),(w,y-.05,z),(w*.8,y,z),(-w*.8,y,z),(-w,y-.05,z)][::-1] for z,y,w in((.02,.86,.25),(.40,.84,.25),(.72,.76,.22),(.78,.68,.20))]); m.col(BLK); m.box((.34,.18,.02),(0,.56,.785)); [s.round('head',0xf0f1ea,(sd*.12,.68,.785),.035,.015,1,BLK,10) for sd in(1,-1)]; m.box((.30,.16,1.35),(0,.34,.0),bevel=.03); s.paint(y0=.2,y1=.8); m.box((.86,.05,.62),(0,.52,-.40),bevel=.02); [m.box((.20,.05,.60),(sd*.36,.60,-.52),bevel=.02,r=(-.1,0,0)) for sd in(1,-1)]; m.col(0x9a2620); m.push((0,.17,.06)); m.cyl(.44,.11,(0,-.05,0),n=18,bevel=.02); m.box((.30,.07,.30),(-.50,0,0),bevel=.02); m.pop(); m.col(BLK); [m.box((.24,.02,.42),(sd*.36,.30,.18),bevel=.006) for sd in(1,-1)]
    s.seat1(0,.52,-.42,.42,False,.34); c=(0,.98,-.02); m.part('steer',c); m.push(c,(.5,0,0)); m.col(BLK); m.tube([(.15*math.cos(a),.15*math.sin(a),0) for a in np.linspace(0,TAU,13)],.013,n=5,caps=False); m.box((.28,.025,.015)); m.pop(); m.body(); m.tube([c,(0,.80,.10)],.02,n=6)
    s.wheel('f',.34,.58,.19,.14,'cap'); tires(s,'r',.36,-.50,.27,.22,rim=0xe8e2d0); m.meta['sit']=[0,.80,-.42]
@work('golfcart',paint=0xf0ede2,two=0x8a6a44,title='Golf cart')
def golfcart(s):
    m=s.m; s.seat=0x8a6a44; s.paint(y0=.2,y1=.8); m.loft([[(-w,.36,z),(w,.36,z),(w,y,z),(-w,y,z)][::-1] for z,y,w in((.62,.98,.56),(.92,.90,.56),(1.12,.70,.52),(1.18,.50,.48))]); m.box((1.14,.34,.78),(0,.55,-.72),bevel=.07); m.box((1.10,.10,1.5),(0,.34,.10),bevel=.02); m.col(BLK); m.box((1.16,.05,.10),(0,.40,1.18),bevel=.02); m.box((1.16,.05,.08),(0,.42,-1.14),bevel=.02); [s.round('head',0xf0f1ea,(sd*.38,.68,1.14),.05,.02,1,BLK,12) for sd in(1,-1)]; [s.lamp('tail',0xb5241c,(sd*.44,.62,-1.12),(.10,.08,.03)) for sd in(1,-1)]
    m.col(s.seat); m.box((1.06,.12,.48),(0,.78,-.34),bevel=.04); m.box((1.06,.38,.10),(0,1.06,-.60),bevel=.04,r=(-.12,0,0)); m.col(0xe8e4d8); m.box((1.24,.06,1.72),(0,1.90,-.10),bevel=.025); m.col(0x2a2b2f); [m.tube([(sd*.54,.95,.78),(sd*.55,1.88,.46)],.018,n=6) for sd in(1,-1)]; [m.tube([(sd*.54,.72,-.98),(sd*.55,1.88,-.88)],.018,n=6) for sd in(1,-1)]; glassq(m,(-.52,1.0,.765),(.52,1.0,.765),(.52,1.84,.48),(-.52,1.84,.48)); glassq(m,(.52,1.0,.76),(-.52,1.0,.76),(-.52,1.84,.475),(.52,1.84,.475))
    c=(.28,1.06,.36); m.part('steer',c); m.push(c,(.6,0,0)); m.col(BLK); m.tube([(.17*math.cos(a),.17*math.sin(a),0) for a in np.linspace(0,TAU,13)],.013,n=5,caps=False); m.box((.32,.025,.015)); m.pop(); m.body(); m.tube([c,(.28,.80,.62)],.02,n=6); m.col(0x33353a); m.box((1.02,.30,.05),(0,.84,.64),bevel=.02)
    # two bags of clubs behind
    for sd,c1 in((1,0x24508c),(-1,0x7a2230)): m.col(c1); m.push((sd*.26,.72,-1.02),(-.12,0,0)); m.cyl(.12,.80,n=12,bevel=.02); m.col(0xd8d4c4); m.cyl(.122,.05,(0,.45,0),n=12); m.col(0xb8babd); [m.tube([(x,.75,z),(x*1.4,1.05,z*1.5)],.007,n=4) for x,z in((-.05,0),(.04,.03),(.0,-.05),(.05,-.04))]; m.pop()
    s.wheel('f',.50,.88,.22,.17,'cap'); s.wheel('r',.50,-.76,.22,.17,'cap'); m.meta['sit']=[.28,.98,-.34]
@work('atv',paint=0xc83a20,title='Four-wheeler')
def atv(s):
    m=s.m; s.paint(y0=.3,y1=.9); [m.loft([[(sd*.14,y,z),(sd*.52,y-.03,z),(sd*.52,y-.07,z),(sd*.14,y-.05,z)][::sd] for z,y in P]) for sd in(1,-1) for P in([(.95,.62),(.80,.76),(.55,.80),(.30,.70)],[(-.28,.72),(-.55,.82),(-.82,.80),(-.98,.68)])]; body(m,[(.62,.82,.10,.06),(.40,.90,.17,.11),(.05,.90,.17,.11),(-.12,.86,.12,.07)],12,fine=2); m.col(BLK); body(m,[(-.05,.88,.10,.04),(-.25,.88,.17,.07),(-.65,.90,.18,.07),(-.88,.92,.12,.05)],12,fine=2); m.box((.30,.30,.70),(0,.48,-.05),bevel=.06); fins(m,(0,.55,.12),(0,0,0),.10,.22,5); [m.box((.34,.025,.40),(sd*.32,.32,-.0),bevel=.01) for sd in(1,-1)]; m.col(0x3a3c40); [m.tube([(sd*.30,.86,.35),(sd*.30,.90,.86),(-sd*.30,.90,.86)][:2],.013,n=5) for sd in(1,-1)]; [m.tube([(-.32,.90,z),(.32,.90,z)],.012,n=5) for z in(.42,.56,.70,.84,-.62,-.78,-.94)]; [m.tube([(sd*.30,.90,-.58),(sd*.30,.90,-.96)],.013,n=5) for sd in(1,-1)]; [m.tube([(sd*.12,.40,.65),(sd*.42,.30,.65)],.02,n=6) for sd in(1,-1)]; [m.tube([(sd*.10,.34,-.65),(sd*.42,.30,-.65)],.03,n=6) for sd in(1,-1)]; m.tube([(-.20,.40,-.10),(-.24,.42,-.60),(-.24,.60,-1.02)],.035,n=8)
    m.part('steer',(0,1.02,.42)); m.col(BLK); m.tube([(0,.60,.62),(0,1.02,.42)],.022,n=6); m.tube(spline([(.38,1.02,.22),(.24,1.08,.38),(0,1.06,.43),(-.24,1.08,.38),(-.38,1.02,.22)],3),.013,n=6); m.box((.20,.10,.08),(0,1.09,.44),bevel=.02); m.body(); [s.round('head',0xf0f1ea,(sd*.16,.70,.98),.06,.03,1,BLK,12) for sd in(1,-1)]; s.lamp('tail',0xb5241c,(0,.78,-1.0),(.20,.06,.03)); tires(s,'f',.46,.65,.29,.22,rim=0x2a2b2f); tires(s,'r',.46,-.65,.30,.27,rim=0x2a2b2f); m.meta['sit']=[0,.92,-.28]
@work('dirtbike',paint=0x2f8a3a,two=0xf0f0ea,title='Dirt bike')
def dirtbike(s):
    m=s.m; m.segs=2; zf,zr=.76,-.70; s.bike(zf,zr,.345,.325,.08,.11,'wire',None,24,.05); m.col(0x2a2b2f); T=lambda P,r=.017,n=7: m.tube(spline(P,3) if len(P)>2 else P,r,n=n); [T([(sd*.03,.98,.42),(sd*.10,.62,.36),(sd*.11,.32,.12),(sd*.11,.34,-.20),(sd*.10,.66,-.22)],.018) for sd in(1,-1)]; T([(0,.98,.40),(0,.88,.05),(0,.80,-.55)],.02); s.sil(); [T([(sd*.09,.40,-.18),(sd*.10,.33,zr)],.024) for sd in(1,-1)]; m.col(BLK); m.tube([(0,.72,-.20),(0,.46,-.34)],.035,n=8); m.col(0x8d9094); m.box((.20,.24,.28),(0,.42,.0),bevel=.05); fins(m,(0,.52,.08),(.25,0,0),.075,.20,5); s.sil(); T([(-.05,.66,.22),(-.12,.50,.30),(-.14,.50,-.05),(-.15,.72,-.40)],.022); m.cyl(.045,.34,(-.15,.74,-.42),r=(-math.pi/2-.10,0,0),n=10,bevel=.01)
    s.paint(y0=.4,y1=.9); body(m,[(.40,.90,.05,.05),(.22,.92,.11,.10),(.02,.90,.10,.09),(-.10,.86,.05,.04)],12,fine=2); [m.box((.012,.26,.34),(sd*.15,.74,.32),r=(.2,sd*.18,0),bevel=.004) for sd in(1,-1)]; m.loft([[(-.09,y,z),(.09,y,z),(.09,y+.02,z),(-.09,y+.02,z)][::-1] for y,z in((.84,-.45),(.90,-.85),(.98,-1.08))]); m.col(BLK); body(m,[(.10,.90,.06,.03),(-.15,.90,.09,.05),(-.65,.93,.09,.05),(-.80,.95,.05,.03)],10,fine=2); s.paint(1); [m.box((.012,.20,.26),(sd*.115,.74,-.58),bevel=.004) for sd in(1,-1)]; m.box((.20,.20,.012),(0,.98,.62),r=(-.25,0,0),bevel=.004); s.lamp('tail',0xb5241c,(0,.93,-1.0),(.07,.04,.03))
    m.part('steer',(0,.98,.42)); s.sil(); [m.tube([(sd*.085,.345,zf),(sd*.085,.72,.60)],.022,n=8) for sd in(1,-1)]; m.col(0x2a2b2f); [m.tube([(sd*.085,.70,.61),(sd*.085,1.02,.46)],.027,n=8) for sd in(1,-1)]; m.tube(spline([(.40,1.14,.24),(.20,1.16,.38),(0,1.08,.44),(-.20,1.16,.38),(-.40,1.14,.24)],3),.013,n=6); m.box((.22,.04,.07),(0,1.0,.45),bevel=.01); s.paint(y0=.4,y1=.9); m.loft([[(-w,y,z),(w,y,z),(w*.8,y+.02,z),(-w*.8,y+.02,z)][::-1] for y,z,w in((.80,.42,.06),(.84,.70,.08),(.80,1.05,.07),(.74,1.20,.04))]); m.part('head',(0,.94,.62),'steer'); m.col(0xeff1ea); m.box((.12,.10,.03),(0,.98,.635),bevel=.01,r=(-.25,0,0)); m.part('steer',(0,.98,.42)); s.front(); m.body(); m.meta['sit']=[0,.95,-.28]
@work('escooter',paint=0x2a9a6a,title='Electric scooter')
def escooter(s):
    m=s.m; m.col(BLK); m.box((.16,.07,.62),(0,.13,-.04),bevel=.02); m.col(0x2a2b2f); m.box((.14,.008,.56),(0,.168,-.04)); s.paint(y0=0,y1=.6); m.tube([(0,.14,.26),(0,.24,.40),(0,.30,.42)],.035,n=8); m.box((.10,.03,.24),(0,.24,-.42),bevel=.012,r=(-.2,0,0)); m.part('wheel_r',(0,.10,-.44)); m.push((0,.10,-.44)); wheel(m,.10,.045,'steel'); m.pop(); m.part('steer',(0,.30,.42)); s.paint(y0=0,y1=.6); m.tube([(0,.24,.43),(0,1.08,.30)],.025,n=8); m.box((.08,.05,.18),(0,.235,.46),bevel=.015); m.col(BLK); m.tube([(-.24,1.09,.28),(.24,1.09,.28)],.016,n=6); [m.tube([(sd*.15,1.09,.28),(sd*.25,1.09,.28)],.022,n=8) for sd in(1,-1)]; m.box((.09,.05,.05),(0,1.11,.30),bevel=.012); m.part('head',(0,.98,.35),'steer'); m.col(0xeff1ea); m.box((.05,.04,.02),(0,.99,.345),bevel=.006); m.part('wheel_f',(0,.10,.46),'steer'); m.push((0,.10,.46)); wheel(m,.10,.045,'steel'); m.pop(); m.body(); s.ax=[(.46,.10),(-.44,.10)]; m.meta['stand']=[0,.17,-.05]
# END
if __name__=='__main__':
    m_rig.RIGS=WORK; m_rig.Rig=Ride; main(sys.argv[1:])
