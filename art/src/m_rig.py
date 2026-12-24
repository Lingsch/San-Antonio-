# Boxy vehicles. python3 m_rig.py [names]   then: node pack.mjs veh veh_NAME
# The same rules as m_veh.py (paint is tint 0, the second colour tint 1, moving parts are named the same); the bodies come from lib/slab.py.
from m_veh import *
from slab import *
from type import say
RIGS={}
def rig(name,paint=0xb03a30,two=None,title='',**k):
    def d(f): RIGS[name]=(f,paint,two,title,k); return f
    return d
class Rig:
    seat=0x4a4742; dash=0x2e2f33
    def __init__(s,name): s.m=Model('veh_'+name); s.m.smooth=34; s.m.segs=1; s.name=name; s.ax=[]
    def paint(s,z=0,k=1.,y0=.35,y1=.95,ao=.25): s.m.tint(z,k); s.m.C=lambda P,N: np.repeat((k/2*(.80+.20*ss(y0,y1,P[:,1])))[:,None],3,1); s.m.ao=ao; return s
    def dark(s): s.m.col(0x1c1d20,ao=.4); return s
    def chr(s): s.m.col(chrome,CH); return s
    def sil(s): s.m.col(silver); return s
    # ---- a door on each side; win: its pane
    def door(s,h,nm,poly,win=None,hinge=None,sides=(1,-1),z=0,handle=None,inner=True,col=None):
        m=s.m; zh=max(p[0] for p in poly) if hinge is None else hinge; q=inset(poly,.006 if not LITE[0] else .0); inner=inner and not LITE[0]; handle=False if LITE[0] else handle; B=Polygon(poly).bounds
        if LITE[0]: m.col(0x1a1b1e); P_=[p for p in poly]; [h.ons([(a[0]-.006,a[1]),(a[0]+.006,a[1]),(b[0]+.006,b[1]),(b[0]-.006,b[1])],lift=.003) for a,b in zip(P_,P_[1:]+P_[:1]) if abs(a[1]-b[1])>.3 and abs(a[0]-b[0])<.35 and len(sides)>1]
        m.col(0x141518); bk=Polygon(poly) if not LITE[0] else Point(0,0).buffer(0); bk=bk.buffer(.022,join_style=2).difference(Polygon(poly).buffer(-.026,join_style=2)); bk=bk.intersection(h.poly.buffer(-.004)); 
        for g in ([] if LITE[0] else [bk] if bk.geom_type=='Polygon' else bk.geoms):
            if g.area>.0005:
                for sd in sides: h.sidep(list(g.exterior.coords)[:-1],[list(r.coords)[:-1] for r in g.interiors],both=False,side=sd,lift=-.030,rim=0)
        for sd in sides:
            x=float(h.half(zh,np.array([1.0]))[0]); m.part(nm+('l' if sd>0 else 'r'),(sd*(x-.03),(B[1]+B[3])/2,zh)); (s.paint(z) if col is None else m.col(col)); h.sidep(q,[win] if win else (),both=False,side=sd,rim=.045)
            if win: h.pane(win,both=False,side=sd)
            if inner:
                m.col(s.dash,ao=.6); f=lambda z_,y_: h.side(z_,y_)-np.array([.055,0,0]); panel(m,inset(poly,.035),f,[inset(win,-.02)] if win else [],gu=99,gv=99,rim=0,both=False,side=sd,sign=1); y=(win and min(p[1] for p in win) or B[3]-.4)-.20; m.col(s.seat); x2=float(h.half(zh,np.array([y]))[0]); m.box((.07,.05,(B[2]-B[0])*.55),(sd*(x2-.085),y,(B[0]+B[2])/2),bevel=.015)
            if handle is not False:
                hz,hy=handle or (B[0]+.13,(min(p[1] for p in win)-.13 if win else 1.1)); x3=float(h.half(hz,np.array([hy]))[0]); m.col(0x17181b); m.box((.012,.055,.20),(sd*(x3-.0),hy,hz),bevel=.004); s.sil(); m.box((.020,.024,.17),(sd*(x3+.016),hy+.004,hz),bevel=.007)
            m.body()
    # ---- inside
    def cockpit(s,zd,yd,yf,hw,zs,ys=None,rows=(),big=False,x=.48,floor=None,head=True,w=.52,back=None):
        if LITE[0]: m=s.m; m.col(0x2a2b2f); m.box((2*hw-.04,.05,zd-zs+1.6),(0,yd-.10,(zd+zs)/2-.4)); m.col(s.seat); [m.box((.46,.42,.14),(q*hw*x,yd+.10,zs-.30)) for q in(1,-1)]; m.meta['sit']=[round(hw*x,3),round((yf+.02 if ys is None else ys)+.29,3),round(zs,3)]; return
        m=s.m; m.col(0x34343a); z1=floor or min([zs]+list(rows))-.45; m.box((2*hw,.03,zd+.40-z1),(0,yf,(zd+.40+z1)/2)); m.col(s.dash); W=hw-.01; m.loft([[(q,y,zd+z_-.08*(abs(q)/W)**2) for z_,y in [(-.26,yd-.02),(-.30,yd-.10),(-.26,yd-.24),(-.10,yd-.40),(.18,yd-.44),(.34,yd-.10),(.30,yd+.0)][::-1]] for q in np.linspace(-W,W,5)])
        X=hw*x; m.col(0x15161a); m.push((X,yd-.045,zd-.26)); m.box((.34,.12,.03),bevel=.015); m.col(0xd8d4c4); [m.cyl(.040,.004,(q,0,-.016),r=(-math.pi/2,0,0),n=12) for q in(-.085,.085)]; m.pop(); m.col(0x2a3038); m.box((.26,.16,.03),(0,yd-.10,zd-.275),bevel=.01); m.col(0x6a8894); m.box((.22,.11,.004),(0,yd-.095,zd-.292))
        R=.245 if big else .19; tl=1.02 if big else .50; c=(X,yd-.10+(.03 if big else 0),zd-.40); m.part('steer',c); m.push(c,(tl,0,0)); m.col(DARK); m.tube([(R*math.cos(a),R*math.sin(a),0) for a in np.linspace(0,TAU,17)],.016,n=4,caps=False); m.box((2*R*.94,.04,.025),(0,0,.01),bevel=.01); m.box((.04,R*.95,.025),(0,-R*.46,.01),bevel=.01); m.box((.13,.11,.045),(0,0,.005),bevel=.02); m.pop(); m.body(); m.col(DARK); m.tube([c,(X,yd-.42,zd-.05)],.028,n=6)
        ys=yf+.02 if ys is None else ys; m.meta['sit']=[round(X,3),round(ys+.29,3),round(zs,3)]
        for sd in(1,-1): s.seat1(sd*X,ys,zs,w,head,back)
        for z in rows: m.col(s.seat); m.box((2*hw-.10,.18,.50),(0,ys+.19,z),bevel=.05); m.push((0,ys+.26,z-.22),(-.20,0,0)); m.box((2*hw-.12,.56,.13),(0,.28,0),bevel=.05); [m.box((.26,.15,.09),(q*hw*.55,.64,.01),bevel=.04) for q in(1,-1)]; m.pop()
    def seat1(s,x,y,z,w=.52,head=True,back=None):
        m=s.m; m.col(s.seat); m.push((x,y,z)); m.box((w,.17,.50),(0,.20,0),bevel=.05); m.col(0x2a2b2f); m.box((w*.7,.12,.36),(0,.06,0)); m.col(s.seat); m.push((0,.24,-.23),(-.18,0,0)); h=back or .60; m.box((w,h,.13),(0,h/2,0),bevel=.05,taper=(.88,.8)); 
        if head: m.box((w*.5,.17,.10),(0,h+.12,.02),bevel=.04)
        m.pop(); m.pop()
    # ---- underneath
    def wells(s,h,zs,r,wr,depth=.42):
        m=s.m; s.dark(); m.ao=.2
        for z in zs:
            x1=s.hwb(h,wr)-.045; x0=x1-depth; A=np.linspace(-.32,math.pi+.32,12)
            for sd in(1,-1):
                ring=[(wr+r*math.sin(a),z+r*math.cos(a)) for a in A]; V=[(sd*x1,y,q) for y,q in ring]+[(sd*x0,y,q) for y,q in ring]; k=len(ring); T=[]
                for f in [(i,i+1,i+1+k,i+k) for i in range(k-1)]+[tuple(range(k,2*k))]:
                    for j in range(1,len(f)-1): T.append((f[0],f[j],f[j+1]) if sd<0 else (f[0],f[j+1],f[j]))
                P=np.array(V); N=np.array([0,wr,z])-P; N[:,0]=sd*.4; raw(m,P,N,T)
    def hwb(s,h,y): return float(h.half(0,np.array([y]))[0])
    def belly(s,z0,z1,y,w): m=s.m; m.col(0x17181b,ao=.3); m.box((2*w,.05,z1-z0),(0,y,(z0+z1)/2)); m.box((.16,.16,(z1-z0)*.9),(w*.45,y-.06,(z0+z1)/2)); m.box((.16,.16,(z1-z0)*.9),(-w*.45,y-.06,(z0+z1)/2))
    def flare(s,h,z,wr,r,w=.055,col=0x222327,lift=.010,a0=.03):
        s.m.col(col,ao=.6); h.ons(disc(z,wr,r+w,17,a0,math.pi-a0)+disc(z,wr,r-.002,17,a0,math.pi-a0)[::-1],lift=lift,rim=.02)
    def wheel(s,nm,x,z,r,w,style,both=True,col=None):
        m=s.m
        for sd,l in((1,'l'),(-1,'r')): m.part('wheel_'+nm+l,(sd*x,r,z)); m.push((sd*x,r,z),(0,0 if sd>0 else math.pi,0)); wheel(m,r,w,style,col); m.pop(); m.body()
        s.ax.append((z,r)); s.tr=x if nm=='f' else getattr(s,'tr',x)
    def duals(s,nm,x,z,r,w,style='dual',col=None):      # two on each side
        m=s.m
        for sd,l in((1,'l'),(-1,'r')):
            m.part('wheel_'+nm+l,(sd*x,r,z)); m.push((sd*x,r,z),(0,0 if sd>0 else math.pi,0)); wheel(m,r,w,style,col); m.push((-w*1.18,0,0)); m.push(r=(0,0,-math.pi/2)); m.col(RUB,ao=.7); q=w/2; m.lathe([(r*.60,-q*.8),(r*.93,-q*.98),(r,-q*.62),(r,q*.62),(r*.93,q*.98),(r*.60,q*.8)],16,caps=True); m.pop(); m.pop(); m.pop(); m.body()
        s.ax.append((z,r))
    # ---- what hangs on the outside
    def bumper(s,z,y,w,h=.20,d=.12,bow=.06,f=1,col=None,wrap=.0,n=7):
        m=s.m; (s.chr() if col is None else m.col(col)); xs=np.linspace(-w,w,n); prof=[(0,-h/2),(d*.75,-h/2+.01),(d,-h*.28),(d,h*.28),(d*.75,h/2-.01),(0,h/2)]; R=[[(x,y+b,z+f*(a-bow*(abs(x)/w)**2.4)) for a,b in (prof if f>0 else prof[::-1])] for x in (xs if f>0 else xs)]; m.loft(R[::-1])
    def lamp(s,part,c,at,size,r=(0,0,0),bevel=.012,zone=PAINT): m=s.m; m.part(part); m.col(c,zone); m.box(size,at,bevel=bevel,r=r); m.body()
    def round(s,part,c,at,r,d=.02,f=1,rim=None,n=16):
        m=s.m
        if rim is not None: (s.chr() if rim=='chrome' else m.col(rim)); m.cyl(r*1.22,d,(at[0],at[1],at[2]),r=(math.pi/2*f,0,0),n=n,bevel=.004)
        m.part(part); m.col(c); m.cyl(r,d+.006,at,r=(math.pi/2*f,0,0),n=n,bevel=.003); m.body()
    def mirrors(s,x,y,z,w=.16,h=.24,arm=.12,col=0x1d1e22,d=.07):
        m=s.m
        for sd in(1,-1):
            m.col(col); m.box((arm+.05,.028,.035),(sd*(x+arm/2),y-h*.28,z)); m.box((w,h,d),(sd*(x+arm+w/2),y,z),bevel=.02); m.col((.42,.52,.58)); m.quad((sd*(x+arm+.012),y-h/2+.015,z-d/2-.002),(sd*(x+arm+w-.012),y-h/2+.015,z-d/2-.002),(sd*(x+arm+w-.012),y+h/2-.015,z-d/2-.002),(sd*(x+arm+.012),y+h/2-.015,z-d/2-.002),flip=sd>0)
    def plate(s,z,y,f,x=0): m=s.m; m.push((x,y,z),(0,0 if f>0 else math.pi,0)); m.col(0xf2f1ea); m.box((.31,.155,.010),bevel=.006); m.col(0x2a4a86); m.box((.28,.018,.003),(0,.052,.006)); m.col(0x26304a); [m.box((.028,.058,.003),(-.105+i*.035+(i>2)*.02,-.008,.006)) for i in range(7) if i!=3]; m.pop()
    def words(s,text,at,h,sd=1,face='block',max=0,col=0x1b2a4e,front=0,zone=PAINT):      # on a side (sd), or ahead / behind (front = 1 / -1)
        m=s.m; m.col(col,zone); m.push(at,(0,(0 if front>0 else math.pi) if front else sd*math.pi/2,0)); say(m,text,(0,0,0),h,face,max=max); m.pop()
    def louvers(s,x0,x1,y0,y1,z,n,f=1,col=0x2a2b2f,chrome_=False):
        m=s.m; m.col(0x15161a); m.box((x1-x0,y1-y0,.02),((x0+x1)/2,(y0+y1)/2,z)); (s.chr() if chrome_ else m.col(col)); k=(y1-y0)/n; [m.box((x1-x0-.02,k*.42,.03),((x0+x1)/2,y0+k*(i+.5),z+f*.015),bevel=.004) for i in range(n)]
    def wiper(s,h,c0,c1,s0,ln=.42):
        if LITE[0]: return
        for c in(c0,c1): s.m.col(0x15161a); h.on([(s0,c),(s0+.02,c),(s0+ln*.42+.01,c-ln*.9),(s0+ln*.42-.01,c-ln*.9)],lift=.012,rim=.008)
def box_(h,s0,s1,c,c2=None,r=.05): c2=c if c2 is None else c2; q=[(s0+r,-c),(s0,-c+r),(s0,c-r),(s0+r,c),(s1-r,c2),(s1,c2-r),(s1,-c2+r),(s1-r,-c2)]; return q
# ---------------------------------------------------------------- pickups
def bed(s,z0,z1,W,y0,y1,yf,wr,ra,ar,two=None,liner=0x26272b,cuts=()):
    m=s.m; w=max(q[1] for q in W); b=Slab(m,[(z0,y0,.03),(z1,y0,.02),(z1,y1,.03),(z0,y1,.03)],w,.035,W=W); s.paint(); b.sides([archp(ra,wr,ar)]+list(cuts)); a,e=b.s_(y=y0+.05,front=True),b.s_(y=y1-.05,front=True); b.run(a,e); t0,t1=b.at(2),b.at(3)
    hw=s.hwb(b,y1-.04); 
    for sd in(1,-1): s.paint(); m.box((.075,.03,z1-z0-.03),(sd*(hw-.045),y1-.012,(z0+z1)/2),bevel=.008); m.col(liner,ao=.8); m.box((.02,y1-yf,z1-z0-.10),(sd*(hw-.088),(yf+y1)/2-.01,(z0+z1)/2)); m.box((.20,wr+ar-yf+.03,2*ar-.10),(sd*(hw-.18),(yf+wr+ar)/2+.01,ra),bevel=.05)
    m.col(liner,ao=.8); m.box((2*hw-.16,.03,z1-z0-.04),(0,yf,(z0+z1)/2)); [m.box((.05,.014,z1-z0-.10),(x,yf+.018,(z0+z1)/2)) for x in np.linspace(-hw*.72,hw*.72,8)]; m.box((2*hw-.16,y1-yf,.02),(0,(yf+y1)/2-.01,z1-.045)); s.paint(); m.box((2*hw-.02,.03,.07),(0,y1-.012,z1-.04),bevel=.008)
    s.paint(); wo=lambda y: float(np.interp(y,[q[0] for q in W],[q[1] for q in W]))-.010; Y=[y0+.02,(y0+yf)/2]+[q[0] for q in W if (y0+yf)/2<q[0]<y1-.06]+[y1-.03]
    for sd in(1,-1): m.loft([[(sd*(hw-.125),Y[0],z)]+[(sd*max(wo(y),hw-.11),y,z) for y in Y]+[(sd*(hw-.125),Y[-1],z)] for z in(z0+.008,z0+.075)])      # the corner posts, and the bar below the gate
    m.box((2*hw-.24,yf-.06-y0-.02,.05),(0,(y0+.02+yf-.06)/2,z0+.05))
    m.part('gate',(0,yf,z0+.02)); s.paint(); g=[(z0+.045,yf-.05),(z0+.045,y1-.004)]; m.push((0,(yf-.02+y1)/2,z0+.028)); m.box((2*hw-.24,y1-yf+.02,.055),bevel=.012); m.box((2*hw-.60,(y1-yf)*.42,.02),(0,-.02,-.028),bevel=.012); m.col(0x15161a); m.box((.24,.06,.016),(0,(y1-yf)*.36,-.030),bevel=.008); s.sil(); m.box((.16,.028,.016),(0,(y1-yf)*.36,-.040),bevel=.006); m.pop(); m.col(liner); m.box((2*hw-.30,y1-yf-.06,.02),(0,(yf+y1)/2,z0+.062)); m.body(); return b,hw
@rig('pickup',paint=0x9aa3a8,title='Pickup')
def pickup(s,cab=2,work=False):
    m=s.m; W=[(.40,.90),(.56,.965),(.86,1.0),(1.10,1.005),(1.27,.985),(1.37,.945),(1.92,.735)]; zf=2.95; fa,ra,wr,ar=2.00,-1.72,.405,.475; zb=-.95; h=Slab(m,[(zb,.42,.03),(zf-.10,.42,.05),(zf-.01,.60,.06),(zf-.01,1.18,.06),(zf-.13,1.28,.10),(1.42,1.385,.10),(.60,1.92,.20),(zb+.20,1.90,.14),(zb,1.36,.06)],1.005,.085,W=W,bow=(.13,0)); W=W[:]
    d1=[(1.15,.50),(.17,.50),(.17,1.875),(.62,1.875),(1.30,1.42),(1.30,1.05),(1.15,.86)]; w1=[(.255,1.435),(1.13,1.435),(.575,1.815),(.255,1.815)]; d2=[(.155,.50),(-.76,.50),(-.76,1.875),(.155,1.875)]; w2=[(-.68,1.435),(.075,1.435),(.075,1.815),(-.60,1.815)]
    s.paint(); h.sides([archp(fa,wr,ar),d1,d2]); s.door(h,'door_f',d1,w1); s.door(h,'door_r',d2,w2,hinge=.155)
    # front face, hood, windshield and roof, back of the cab
    a=[h.at(i) for i in range(9)]; s.paint(); h.run(h.s_(y=.44),a[4]-.01); m.part('hood',(0,1.38,1.46)); s.paint(); h.run(a[4]+.005,a[5]-.10,c=.86,rim=.02); 
    for sd in(1,-1): pass
    m.col(0x26272b); m.loft([[(x,1.30+.02*(z-1.46),z) for x in(-.13,.13)]+[(x,1.355-(z-1.5)*.05,z) for x in(.10,-.10)] for z in(1.5,2.6)]) if 0 else None
    m.body(); s.paint(); 
    for sd in(1,-1): k=[(a[4]+.005,.865*sd),(a[5]-.10,.865*sd),(a[5]-.10,h.C*sd),(a[4]+.005,h.C*sd)]; h.on(k if sd>0 else k[::-1],lift=0,rim=0)
    ws=box_(h,a[5]+.05,a[6]-.09,.86,.84,.05); h.run(a[5]-.10,a[7]+.02,[ws]); h.pane(ws,'strip',(.34,.45,.50)); bg=box_(h,a[7]+.09,a[8]-.06,.80,.80,.05); h.run(a[7]+.02,h.s_(y=.46,front=False),[bg]); h.pane(bg,'strip'); s.wiper(h,.10,.72,a[5]+.055)
    # face: a big grille, square lamps, a steel bumper
    yg0,yg1=h.s_(y=.80),h.s_(y=1.16); m.col(0x1c1d21); h.on(box_(h,yg0,yg1,.60,.60,.06),lift=.004,rim=.0); s.chr(); q=box_(h,yg0-.02,yg1+.02,.63,.63,.07); panel(m,q,h.strip,[box_(h,yg0+.012,yg1-.012,.585,.585,.05)],gu=99,gv=99,lift=.022,rim=.03,sign=-1,both=False,norm=h.nstrip,step=.2); [h.on(h.flat(y-.022,y+.022,-.58,.58,.01),lift=.016,rim=.012) for y in np.linspace(yg0+.09,yg1-.09,3)]
    for sd in(1,-1):
        q=[(yg0+.03,.655),(yg0+.03,1.00),(yg1-.02,1.05),(yg1+.015,1.02),(yg1+.015,.655)]; h.light(q,sd,0xe9eef0,'head'); m.part('turn'); m.col(0xe08a2a); q=[(yg0+.05,.985),(yg0+.05,1.05),(yg1-.05,1.085),(yg1-.05,1.02)]; h.on(q if sd>0 else [(u,-c) for u,c in q[::-1]],lift=.018,rim=.004); m.body(); m.col(0x8fa3ad); [h.on([(yg0+u+.055*math.cos(t),sd*c+.055*math.sin(t)) for t in np.linspace(0,TAU,13)[:-1]],lift=.017,rim=.003) for u,c in((.12,.75),(.25,.75))]
    s.bumper(zf-.02,.60,.985,.24,.14,.13); m.col(0x1a1b1f); m.box((1.1,.07,.02),(0,.60,zf+.115)); [s.round('fog',0xe6e4d4,(sd*.70,.60,zf+.035),.05,.03,1,0x1a1b1f) for sd in(1,-1)]; s.plate(zf+.128,.61,1); m.col(0x1a1b1f); m.box((1.7,.10,.10),(0,.45,zf-.08))
    bed(s,-2.93,-.985,W[:6],.42,1.36,.82,wr,ra,ar); [s.lamp('tail',0xb5241c,(sd*.945,1.10,-2.935),(.10,.34,.05),bevel=.015) for sd in(1,-1)]; [s.lamp('rev',0xeceae2,(sd*.945,1.02,-2.955),(.07,.07,.03)) for sd in(1,-1)]; s.bumper(-2.92,.58,.96,.18,.16,.05,-1); m.col(0x1a1b1f); m.box((1.2,.02,.10),(0,.675,-3.02)); s.plate(-3.09,.58,-1); m.box((.08,.07,.16),(0,.43,-3.0))
    for z in(fa,ra): s.flare(h if z==fa else Slab(m,[(-2.93,.42),(-.98,.42),(-.98,1.36),(-2.93,1.36)],1.005,.035,W=W[:6]),z,wr,ar,.05)
    m.col(0x1c1d21); [m.box((.13,.05,1.90),(sd*.98,.40,.20),bevel=.02) for sd in(1,-1)]
    s.belly(-2.85,2.8,.44,.85); s.wells(h,[fa,ra],ar,wr); s.cockpit(1.28,1.36,.60,.86,.36,rows=(-.46,)); s.mirrors(.97,1.50,1.10,.17,.24,.09)
    s.wheel('f',.86,fa,wr,.27,'six'); s.wheel('r',.86,ra,wr,.27,'six')
@rig('pickup2',paint=0x3f7d78,two=0xe8e2d0,title='Old pickup')
def pickup2(s):
    m=s.m; s.seat=0x7a5a3c; s.dash=0x3a5a58; W=[(.44,.89),(.60,.935),(.72,.955),(.95,.985),(1.03,.985),(1.12,.945),(1.20,.90),(1.74,.735)]; zf=2.62; fa,ra,wr,ar=1.76,-1.36,.365,.425; zb=-.52; h=Slab(m,[(zb,.46,.03),(zf-.06,.46,.03),(zf,.60,.04),(zf+.01,1.06,.05),(zf-.09,1.14,.05),(1.24,1.21,.06),(.90,1.74,.12),(zb+.12,1.74,.10),(zb,1.22,.04)],.985,.05,W=W,bow=(.05,0))
    d1=[(1.10,.52),(-.20,.52),(-.20,1.69),(.84,1.69),(1.13,1.24),(1.10,1.0)]; d1=[(1.08,.52),(-.18,.52),(-.18,1.70),(.88,1.70),(1.17,1.25),(1.08,1.02)]; w1=[(-.10,1.265),(1.03,1.265),(.82,1.64),(-.10,1.64)]
    s.paint(); h.sides([archp(fa,wr,ar),d1]); s.door(h,'door_f',d1,w1); a=[h.at(i) for i in range(9)]; h_=h; s.paint(); h.run(h.s_(y=.48),a[4]-.01); m.part('hood',(0,1.2,1.3)); s.paint(); h.run(a[4]+.005,a[5]-.08,c=.86,rim=.02); m.body(); s.paint(); [h.on((k if sd>0 else k[::-1]),lift=0,rim=0) for sd in(1,-1) for k in [[(a[4]+.005,.865*sd),(a[5]-.08,.865*sd),(a[5]-.08,h.C*sd),(a[4]+.005,h.C*sd)]]]
    s.paint(1); ws=box_(h,a[5]+.05,a[6]-.07,.86,.84,.05); s.paint(); h.run(a[5]-.08,a[6]-.02,[ws]); s.paint(1); h.run(a[6]-.02,a[7]+.02); s.paint(); h.pane(ws,'strip',(.34,.45,.50),trim=0x9aa0a4); bg=box_(h,a[7]+.10,a[8]-.06,.70,.70,.05); h.run(a[7]+.02,h.s_(y=.5,front=False),[bg]); h.pane(bg,'strip'); s.wiper(h,.05,.66,a[5]+.055,.38)
    g0,g1=h.s_(y=.76),h.s_(y=1.04); s.chr(); h.on(box_(h,g0,g1,.90,.90,.03),lift=.008,rim=.01); m.col(0x17181b); h.on(box_(h,g0+.03,g1-.03,.56,.56,.02),lift=.012,rim=0); s.chr(); [h.on(h.flat(y-.007,y+.007,-.56,.56,.004),lift=.026,rim=.014) for y in np.linspace(g0+.07,g1-.07,4)]; h.on(h.flat((g0+g1)/2-.018,(g0+g1)/2+.018,-.57,.57,.01),lift=.034,rim=.03)
    for sd in(1,-1): s.round('head',0xeff0ea,(sd*.735,.90,zf-.005),.090,.028,1,'chrome',18); s.lamp('turn',0xe08a2a,(sd*.80,.675,zf-.012),(.16,.055,.03))
    s.bumper(zf+.01,.56,.97,.17,.10,.05); s.plate(zf+.118,.56,1); b,hw=bed(s,-2.62,-.555,W[:7],.46,1.20,.74,wr,ra,ar); s.bumper(-2.62,.56,.93,.15,.09,.03,-1); s.plate(-2.715,.56,-1,.0); [s.lamp('tail',0xb0241c,(sd*.925,.87,-2.628),(.075,.26,.04)) for sd in(1,-1)]; [s.lamp('rev',0xeae6da,(sd*.925,.70,-2.628),(.075,.06,.04)) for sd in(1,-1)]
    # the pale band along the side between two bright lines, and the maker's word on the gate
    for hh,z0,z1,cu in((h,zb+.02,zf-.09,[archp(fa,wr,ar+.012)]),(b,-2.60,-.58,[archp(ra,wr,ar+.012)])):
        q=Polygon([(z0,.72),(z1,.72),(z1,.95),(z0,.95)]); [None for c in cu]; q=q.difference(Polygon(cu[0]).buffer(0)); 
        for p in ([q] if q.geom_type=='Polygon' else q.geoms): s.paint(1); hh.ons(list(p.exterior.coords)[:-1],lift=.0025,rim=0)
        for y in(.715,.955):
            q=Polygon([(z0,y-.009),(z1,y-.009),(z1,y+.009),(z0,y+.009)]).difference(Polygon(cu[0]).buffer(0)); s.chr(); [hh.ons(list(p.exterior.coords)[:-1],lift=.007,rim=.008) for p in ([q] if q.geom_type=='Polygon' else q.geoms)]
    s.words('DROVER',(0,.98,-2.66),.13,front=-1,face='slab',col=0xe8e2d0); s.belly(-2.55,2.5,.48,.80); s.wells(h,[fa,ra],ar,wr); s.cockpit(1.12,1.20,.58,.84,.30,rows=()); m.col(s.seat); m.box((.5,.17,.50),(0,.80,.30),bevel=.05); m.box((.5,.52,.13),(0,1.10,.02),bevel=.05); s.chr(); s.mirrors(.96,1.36,.96,.13,.19,.09,0xb8bcc0,.05); s.wheel('f',.845,fa,wr,.21,'steel',col=0xe8e2d0); s.wheel('r',.845,ra,wr,.21,'steel',col=0xe8e2d0)
# ---------------------------------------------------------------- 4x4s
@rig('offroad',paint=0xc87a2a,two=0x1d1e22,title='Four-wheel drive')
def offroad(s):
    m=s.m; W=[(.50,.88),(.60,.925),(1.10,.945),(1.20,.92),(1.84,.795)]; zf,zr=2.16,-2.10; fa,ra,wr,ar=1.40,-1.30,.420,.490; h=Slab(m,[(zr,.52,.03),(zf-.10,.52,.03),(zf-.02,.64,.03),(zf,1.13,.05),(zf-.07,1.18,.04),(.98,1.235,.05),(.60,1.84,.08),(zr+.06,1.82,.08),(zr,1.20,.03)],.945,.045,W=W,bow=(.03,0))
    d1=[(.82,.60),(-.42,.60),(-.42,1.79),(.58,1.79),(.86,1.28),(.82,1.05)]; w1=[(-.33,1.29),(.76,1.29),(.51,1.72),(-.33,1.72)]; w2=[(-1.94,1.29),(-.54,1.29),(-.54,1.72),(-1.90,1.72)]
    s.paint(); q=h.poly; lower=q.intersection(Polygon([(-9,0),(9,0),(9,1.235),(-9,1.235)])); upper=q.difference(Polygon([(-9,0),(9,0),(9,1.235),(-9,1.235)]))
    def cutp(g,cu,holes=()):
        for c in cu: g=g.difference(Polygon(c).buffer(0))
        for p in ([g] if g.geom_type=='Polygon' else g.geoms):
            if p.area>.002: h.sidep(list(p.exterior.coords)[:-1],[x for x in holes if p.contains(Point(Polygon(x).centroid))])
    cutp(lower,[archp(fa,wr,ar),archp(ra,wr,ar),d1]); s.paint(1); cutp(upper,[d1],[w2]); h.pane(w2); s.door(h,'door_f',d1,w1); a=[h.at(i) for i in range(9)]; s.paint(); h.run(h.s_(y=.54),a[4]-.01); m.part('hood',(0,1.22,1.02)); s.paint(); h.run(a[4]+.005,a[5]-.05,rim=.02); m.box((.55,.03,.62),(0,1.212,1.48),bevel=.012); m.col(DARK); [m.box((.04,.05,.07),(sd*.80,1.20,1.92),bevel=.01) for sd in(1,-1)]; m.body()
    ws=box_(h,a[5]+.05,a[6]-.06,.86,.85,.04); s.paint(); h.run(a[5]-.05,a[6]-.03,[ws]); h.pane(ws,'strip',(.34,.45,.50)); s.paint(1); h.run(a[6]-.03,a[7]+.01); bg=box_(h,a[7]+.10,a[8]-.05,.74,.74,.05); h.run(a[7]+.01,a[8]-.0,[bg]); h.pane(bg,'strip'); s.paint(); h.run(a[8],h.s_(y=.56,front=False)); s.wiper(h,.05,.70,a[5]+.055,.36)
    g0,g1=h.s_(y=.80),h.s_(y=1.09); m.col(0x1b1c20); h.on(box_(h,g0,g1,.89,.89,.04),lift=.008,rim=.01); m.col(0x4a4c52); [h.on(h.flat(g0+.05,g1-.05,x-.028,x+.028,.02),lift=.020,rim=.01) for x in np.linspace(-.40,.40,7)]
    for sd in(1,-1): s.round('head',0xeff1ee,(sd*.675,.945,zf+.0),.098,.032,1,0x55585e,20); s.lamp('turn',0xe08a2a,(sd*.70,.735,zf+.0),(.18,.045,.03)); s.lamp('tail',0xb5241c,(sd*.855,.98,zr-.012),(.12,.30,.05)); s.lamp('rev',0xeceae2,(sd*.855,.93,zr-.032),(.08,.06,.03))
    s.bumper(zf+.02,.62,.86,.17,.15,.05,1,0x26272b); m.col(0xb0382c); [m.tube([(sd*.36+.05*math.cos(t),.60+.06*math.sin(t),zf+.185) for t in np.linspace(0,TAU,9)],.012,n=5,caps=False) for sd in(1,-1)]; s.plate(zf+.176,.66,1); s.bumper(zr-.0,.62,.86,.16,.13,.03,-1,0x26272b)
    m.push((0,1.03,zr-.16),(0,math.pi/2,0)); wheel(m,.385,.25,'steel',0x2c2d31); m.pop(); m.col(DARK); m.box((.22,.22,.10),(0,1.03,zr-.03)); s.plate(zr-.135,.60,-1,-.42)
    for z in(fa,ra): s.flare(h,z,wr,ar,.075,lift=.03)
    m.col(0x1c1d21); [m.tube([(sd*.93,.52,-.78),(sd*.98,.50,-.70),(sd*.98,.50,.72),(sd*.93,.52,.80)],.035,n=8) for sd in(1,-1)]; s.belly(-2.0,2.0,.55,.78); s.wells(h,[fa,ra],ar,wr); s.cockpit(.88,1.22,.66,.82,.12,rows=(-.86,)); s.mirrors(.90,1.37,.78,.15,.19,.07); s.wheel('f',.83,fa,wr,.27,'five',col=0x3a3c41); s.wheel('r',.83,ra,wr,.27,'five',col=0x3a3c41)
def wagon(s,P,W,w,r,bow,fa,ra,wr,ar,doors,wins,qwin,cock,rim,front,trackx,tw,flare=.0,roofrails=True):      # one-piece bodies with a hood: big SUV, minivan, vans
    m=s.m; h=Slab(m,P,w,r,W=W,bow=bow); s.paint(); h.sides([archp(fa,wr,ar),archp(ra,wr,ar)]+doors,qwin); [h.pane(q) for q in qwin]
    for i,(d,wi) in enumerate(zip(doors,wins)): s.door(h,'door_f' if i==0 else 'door_r',d,wi)
    return h
@rig('suvbig',paint=0x17191d,title='Large SUV')
def suvbig(s):
    m=s.m; s.seat=0x8a7458; W=[(.42,.91),(.58,.975),(.90,1.01),(1.12,1.012),(1.28,.985),(1.36,.95),(1.90,.77)]; zf,zr=2.68,-2.62; fa,ra,wr,ar=1.76,-1.36,.405,.470; P=[(zr,.44,.04),(zf-.12,.44,.05),(zf-.01,.62,.06),(zf-.01,1.15,.07),(zf-.16,1.26,.10),(1.42,1.36,.10),(.66,1.90,.20),(zr+.24,1.885,.14),(zr+.02,1.36,.08)]
    d1=[(1.16,.52),(.16,.52),(.16,1.86),(.66,1.86),(1.32,1.41),(1.30,1.05),(1.16,.86)]; w1=[(.245,1.425),(1.14,1.425),(.62,1.80),(.245,1.80)]; d2=[(.145,.52),(-.80,.52),(-.93,.86),(-.96,1.10),(-.96,1.86),(.145,1.86)]; w2=[(-.875,1.425),(.065,1.425),(.065,1.80),(-.875,1.80)]; w3=[(-2.36,1.425),(-1.06,1.425),(-1.06,1.80),(-2.22,1.80)]
    h=wagon(s,P,W,1.012,.075,(.13,.05),fa,ra,wr,ar,[d1,d2],[w1,w2],[w3],None,'six',None,.87,.28); a=[h.at(i) for i in range(9)]; s.paint(); h.run(h.s_(y=.46),a[4]-.01); m.part('hood',(0,1.36,1.46)); s.paint(); h.run(a[4]+.005,a[5]-.10,c=.87,rim=.02); m.body(); s.paint(); [h.on((k if sd>0 else k[::-1]),lift=0,rim=0) for sd in(1,-1) for k in [[(a[4]+.005,.875*sd),(a[5]-.10,.875*sd),(a[5]-.10,h.C*sd),(a[4]+.005,h.C*sd)]]]
    ws=box_(h,a[5]+.05,a[6]-.09,.86,.85,.05); s.paint(); h.run(a[5]-.10,a[7]+.02,[ws]); h.pane(ws,'strip',(.34,.45,.50)); bg=box_(h,a[7]+.10,a[8]-.04,.82,.82,.05); h.run(a[7]+.02,h.s_(y=.48,front=False),[bg]); h.pane(bg,'strip'); s.wiper(h,.10,.72,a[5]+.055)
    g0,g1=h.s_(y=.74),h.s_(y=1.13); m.col(0x1a1b1f); h.on(box_(h,g0,g1,.56,.56,.06),lift=.004,rim=0); s.chr(); q=box_(h,g0-.02,g1+.02,.59,.59,.07); panel(m,q,h.strip,[box_(h,g0+.012,g1-.012,.55,.55,.05)],gu=99,gv=99,lift=.020,rim=.03,sign=-1,both=False,norm=h.nstrip,step=.2); [h.on(h.flat(y-.012,y+.012,-.545,.545,.008),lift=.016,rim=.012) for y in np.linspace(g0+.05,g1-.05,5)]
    for sd in(1,-1):
        q=[(g0+.14,.63),(g0+.14,1.00),(g1-.02,1.06),(g1+.0,.63)]; h.light(q,sd,0xe9eef0,'head'); q=[(g0+.10,.63),(g0+.10,.99),(g0+.135,.995),(g0+.135,.63)]; m.part('turn'); m.col(0xe08a2a); h.on(q if sd>0 else [(u,-c) for u,c in q[::-1]],lift=.010,rim=.004); m.body(); s.lamp('tail',0xb5241c,(sd*.90,1.12,zr+.015),(.13,.46,.06),bevel=.02); s.lamp('rev',0xeceae2,(sd*.90,.97,zr-.012),(.08,.07,.03))
    s.bumper(zf-.06,.56,.96,.20,.10,.14,1,0x26272b); s.plate(zf+.045,.58,1); s.bumper(zr+.02,.56,.96,.22,.10,.05,-1,0x26272b); s.plate(zr-.025,1.02,-1); s.chr(); m.box((.80,.05,.03),(0,1.14,zr-.0),bevel=.01); m.col(0x2b2c30); [m.tube([(sd*.70,1.905,.35),(sd*.70,1.955,.25),(sd*.70,1.955,-2.05),(sd*.70,1.90,-2.18)],.017,n=6) for sd in(1,-1)]; s.sil(); [m.box((.16,.045,1.95),(sd*.99,.42,.17),bevel=.015) for sd in(1,-1)]
    s.belly(-2.5,2.5,.46,.85); s.wells(h,[fa,ra],ar,wr); s.cockpit(1.28,1.34,.60,.88,.34,rows=(-.52,-1.42)); s.mirrors(.97,1.50,1.10,.17,.20,.08,0x17191d); s.wheel('f',.87,fa,wr,.28,'split'); s.wheel('r',.87,ra,wr,.28,'split')
@rig('van',paint=0xe6e4dc,title='Passenger van')
def van(s,cargo=False):
    m=s.m; W=[(.40,.90),(.56,.965),(.95,1.0),(1.16,1.0),(1.34,.975),(2.10,.855)]; zf,zr=2.66,-2.64; fa,ra,wr,ar=1.72,-1.62,.365,.430; P=[(zr,.42,.04),(zf-.10,.42,.05),(zf-.01,.58,.06),(zf-.02,1.02,.10),(zf-.28,1.17,.12),(1.70,1.31,.08),(1.06,2.10,.16),(zr+.10,2.12,.13),(zr,1.6,.10)]
    d1=[(1.27,.50),(.34,.50),(.34,2.02),(1.02,2.02),(1.60,1.36),(1.60,1.10),(1.27,.92)]; d1=[(1.22,.50),(.32,.50),(.32,2.02),(1.00,2.02),(1.52,1.37),(1.45,1.06),(1.22,.88)]; w1=[(.40,1.35),(1.42,1.35),(.94,1.93),(.40,1.93)]; d2=[(.305,.50),(-.98,.50),(-.98,2.02),(.305,2.02)]; w2=[(-.90,1.35),(.225,1.35),(.225,1.93),(-.90,1.93)]; w3=[(-2.44,1.35),(-1.08,1.35),(-1.08,1.93),(-2.40,1.93)]
    h=wagon(s,P,W,1.0,.07,(.12,.03),fa,ra,wr,ar,[d1,d2],[w1,None if cargo else w2],[] if cargo else [w3],None,'cap',None,.86,.24); a=[h.at(i) for i in range(9)]; s.paint(); h.run(h.s_(y=.46),a[4]+.05); m.part('hood',(0,1.3,1.75)); s.paint(); h.run(a[4]+.06,a[5]-.06,c=.84,rim=.02); m.body(); s.paint(); [h.on((k if sd>0 else k[::-1]),lift=0,rim=0) for sd in(1,-1) for k in [[(a[4]+.05,.845*sd),(a[5]-.06,.845*sd),(a[5]-.06,h.C*sd),(a[4]+.05,h.C*sd)]]]
    ws=box_(h,a[5]+.05,a[6]-.08,.87,.86,.05); s.paint(); h.run(a[5]-.06,a[7]-.0,[ws]); h.pane(ws,'strip',(.34,.45,.50)); e=h.s_(y=.46,front=False); y2=h.s_(y=1.92,front=False); y1=h.s_(y=1.36,front=False); bgs=[[(y2,c0),(y2,c1),(y1,c1),(y1,c0)] for c0,c1 in((-.80,-.06),(.06,.80))]; h.run(a[7]-.0,e,bgs); [h.pane(b_,'strip') for b_ in bgs]; m.col(0x202126); h.on([(a[7]+.12,-.004),(e-.05,-.004),(e-.05,.004),(a[7]+.12,.004)],lift=.002,rim=0); s.wiper(h,.10,.74,a[5]+.055,.46)
    g0,g1=h.s_(y=.70),h.s_(y=.93); m.col(0x1c1d21); h.on(box_(h,g0,g1,.52,.52,.04),lift=.006,rim=.008); m.col(0x55585e); [h.on(h.flat(y-.012,y+.012,-.50,.50,.006),lift=.016,rim=.01) for y in np.linspace(g0+.05,g1-.05,4)]
    for sd in(1,-1):
        q=[(g0+.02,.57),(g0+.02,.93),(g1,.97),(g1,.57)]; h.light(q,sd,0xe9eef0,'head'); q=[(g0+.02,.95),(g0+.02,1.03),(g1,1.04),(g1,.99)]; m.part('turn'); m.col(0xe08a2a); h.on(q if sd>0 else [(u,-c) for u,c in q[::-1]],lift=.010,rim=.004); m.body(); s.lamp('tail',0xb5241c,(sd*.93,1.15,zr+.0),(.08,.36,.04),bevel=.012); s.lamp('rev',0xeceae2,(sd*.93,.92,zr+.0),(.08,.08,.04))
    s.bumper(zf-.05,.56,.94,.20,.11,.13,1,0x3a3c41); s.plate(zf+.065,.57,1); s.bumper(zr+.01,.52,.94,.17,.12,.03,-1,0x3a3c41); s.plate(zr-.012,.86,-1,-.35); m.col(0x202126); h.ons(rr(-2.45,-1.0,1.165,1.185,.004),lift=.004,rim=.004) if 0 else None
    m.col(0x33353a); [h.ons(rr(z0,z1,.72,.80,.02),lift=.012,rim=.014) for z0,z1 in((-1.12,1.18),)]; s.belly(-2.5,2.5,.45,.84); s.wells(h,[fa,ra],ar,wr); s.cockpit(1.52,1.30,.60,.88,.70,rows=() if cargo else (-.30,-1.15,-2.0),floor=-2.5)
    if cargo: m.col(0x8a8d90); m.box((1.7,1.3,.03),(0,1.25,.24)); m.col(0x6a6c70); [m.box((.36,.04,2.4),(sd*.70,y,-1.15)) for sd in(1,-1) for y in(1.0,1.45)]
    s.mirrors(.98,1.52,1.28,.18,.27,.08); s.wheel('f',.86,fa,wr,.24,'cap'); s.wheel('r',.86,ra,wr,.24,'cap')
@rig('cargo',paint=0xe9e7e0,title='Cargo van')
def cargo(s): van(s,True)
@rig('minivan',paint=0x7a2230,title='Minivan')
def minivan(s):
    m=s.m; s.seat=0x9a9284; W=[(.34,.88),(.50,.95),(.84,.985),(.98,.985),(1.10,.955),(1.72,.735)]; zf,zr=2.52,-2.50; fa,ra,wr,ar=1.58,-1.46,.345,.405; P=[(zr,.36,.05),(zf-.12,.36,.06),(zf,.54,.08),(zf-.06,.84,.14),(zf-.52,1.02,.20),(1.52,1.14,.10),(.42,1.72,.34),(zr+.36,1.70,.22),(zr+.02,1.08,.10)]
    d1=[(1.10,.44),(.02,.44),(.02,1.66),(.50,1.66),(1.42,1.13),(1.36,.90),(1.10,.74)]; w1=[(.10,1.145),(1.22,1.145),(.44,1.60),(.10,1.60)]; d2=[(.005,.44),(-1.00,.44),(-1.08,.80),(-1.10,1.66),(.005,1.66)]; w2=[(-1.02,1.145),(-.075,1.145),(-.075,1.60),(-1.02,1.60)]; w3=[(-2.24,1.145),(-1.20,1.145),(-1.20,1.60),(-2.02,1.60)]
    h=wagon(s,P,W,.985,.085,(.22,.08),fa,ra,wr,ar,[d1,d2],[w1,w2],[w3],None,'five',None,.85,.22); a=[h.at(i) for i in range(9)]; s.paint(); h.run(h.s_(y=.38),a[4]-.12); m.part('hood',(0,1.13,1.56)); s.paint(); h.run(a[4]-.11,a[5]-.06,c=.82,rim=.02); m.body(); s.paint(); [h.on((k if sd>0 else k[::-1]),lift=0,rim=0) for sd in(1,-1) for k in [[(a[4]-.12,.825*sd),(a[5]-.06,.825*sd),(a[5]-.06,h.C*sd),(a[4]-.12,h.C*sd)]]]
    ws=box_(h,a[5]+.05,a[6]-.12,.85,.83,.05); s.paint(); h.run(a[5]-.06,a[7]+.04,[ws]); h.pane(ws,'strip',(.34,.45,.50)); bg=box_(h,a[7]+.10,a[8]-.06,.80,.82,.06); h.run(a[7]+.04,h.s_(y=.38,front=False),[bg]); h.pane(bg,'strip'); s.wiper(h,.10,.72,a[5]+.055,.44)
    g0,g1=h.s_(y=.66),h.s_(y=.78); m.col(0x1c1d21); h.on(box_(h,g0,g1,.44,.46,.03),lift=.006,rim=.004); s.chr(); h.on(h.flat((g0+g1)/2-.008,(g0+g1)/2+.008,-.44,.44,.004),lift=.018,rim=.012); m.col(0x202226); h.on(box_(h,h.s_(y=.42),h.s_(y=.52),.50,.54,.02),lift=.006,rim=.002)
    for sd in(1,-1):
        q=[(g0+.0,.52),(g0+.02,.86),(g1+.16,1.03),(g1+.12,.80),(g1+.03,.52)]; h.light(q,sd,0xe9eef0,'head',step=.12); s.lamp('turn',0xe08a2a,(sd*.80,.50,zf-.13),(.14,.05,.05),(0,sd*.4,0)); s.lamp('tail',0xb5241c,(sd*.86,1.02,zr+.055),(.12,.40,.08),(-.12,0,0),.02); s.lamp('rev',0xeceae2,(sd*.86,.90,zr+.02),(.07,.06,.03))
    s.plate(zf+.012,.57,1); s.plate(zr-.004,.88,-1); m.col(0x202126); h.ons([(-2.36,1.02),(-1.12,1.02),(-1.12,1.035),(-2.36,1.035)],lift=.003,rim=.002); m.col(0x2b2c30); [m.tube([(sd*.68,1.705,.05),(sd*.68,1.75,-.05),(sd*.68,1.745,-1.80),(sd*.68,1.69,-1.92)],.014,n=6) for sd in(1,-1)]
    s.belly(-2.4,2.3,.38,.80); s.wells(h,[fa,ra],ar,wr); s.cockpit(1.30,1.10,.46,.86,.44,rows=(-.48,-1.40)); s.mirrors(.95,1.22,1.12,.18,.14,.07,0x7a2230); s.wheel('f',.855,fa,wr,.22,'ten'); s.wheel('r',.855,ra,wr,.22,'ten')
@rig('humvee',paint=0xb8a57c,title='Humvee')
def humvee(s):
    m=s.m; s.seat=0x5c5a44; s.dash=0x4a4a3c; W=[(.58,1.00),(.70,1.07),(1.10,1.08),(1.24,1.06),(1.84,.90)]; zf,zr=2.30,-2.35; fa,ra,wr,ar=1.62,-1.62,.465,.535; h=Slab(m,[(zr,.62,.03),(zf-.16,.62,.03),(zf,.78,.03),(zf,1.08,.03),(.86,1.25,.03),(.66,1.84,.04),(-.98,1.84,.04),(zr+.06,1.34,.04),(zr,1.20,.03)],1.08,.03,W=W,fine=30)
    d1=[(.76,.66),(-.10,.66),(-.10,1.80),(.62,1.80),(.78,1.30)]; w1=[(0.0,1.32),(.66,1.32),(.55,1.72),(0.0,1.72)]; d2=[(-.115,.66),(-.94,.66),(-.94,1.80),(-.115,1.80)]; w2=[(-.84,1.32),(-.21,1.32),(-.21,1.72),(-.84,1.72)]
    s.paint(); h.sides([archp(fa,wr,ar),archp(ra,wr,ar),d1,d2]); s.door(h,'door_f',d1,w1); s.door(h,'door_r',d2,w2); a=[h.at(i) for i in range(9)]; s.paint(); h.run(h.s_(y=.64),a[3]-.01); m.part('hood',(0,1.24,.92)); s.paint(); h.run(a[3]+.005,a[4]-.04,rim=.02); m.col(0x24251f); [m.box((.34,.02,.05),(0,1.10+.0*i,2.02-.0*i)) for i in range(0)]; s.louvers(-.30,.30,0,.001,0,1) if 0 else None; m.push((0,1.150,1.62),(-math.pi/2+.118,0,0)); s.louvers(-.42,.42,-.22,.22,.012,7,1,0x9a8a66); m.pop(); m.body()
    wsl=[[(a[4]+.05,c0),(a[4]+.05,c1),(a[5]-.06,c1),(a[5]-.06,c0)] for c0,c1 in((-.95,-.05),(.05,.95))]; s.paint(); h.run(a[4]-.04,h.s_(y=.64,front=False),wsl); [h.pane(q,'strip',(.34,.45,.50)) for q in wsl]
    m.col(0x24251f); [m.box((.075,.24,.02),(x,.93,zf+.004),bevel=.01) for x in np.linspace(-.42,.42,7)]; [ (s.round('head',0xeff1e6,(sd*.80,.95,zf-.0),.088,.03,1,0x8a7c5c,18),s.lamp('turn',0xe08a2a,(sd*.80,.80,zf+.005),(.10,.045,.03)),s.lamp('tail',0xa8241c,(sd*.90,1.04,zr-.01),(.13,.13,.04)),s.lamp('rev',0xe8e4d6,(sd*.74,1.04,zr-.01),(.07,.07,.03))) for sd in(1,-1)]
    s.bumper(zf-.01,.68,.98,.16,.12,.0,1,0x7d7050,n=2); s.bumper(zr+.01,.70,.98,.16,.12,.0,-1,0x7d7050,n=2); m.col(0x3a392c); [m.tube([(sd*.55+.05*math.cos(t),.66+.055*math.sin(t),zf+.13) for t in np.linspace(0,TAU,9)],.013,n=5,caps=False) for sd in(1,-1)]
    m.col(0x24251f); m.cyl(.055,.72,(-1.02,1.20,.70),n=10); m.cyl(.075,.10,(-1.02,1.90,.70),n=10,bevel=.01); m.col(0x8a7c5c); m.box((.34,.36,.16),(.62,1.05,zr-.10),bevel=.03); m.push((-.35,1.03,zr-.15),(0,math.pi/2,0)); wheel(m,.42,.26,'steel',0x9a8a66); m.pop(); m.col(0x17181b); m.tube([(.95,1.30,-1.9),(.99,3.0,-2.15)],.008,n=4)
    s.belly(-2.2,2.2,.62,.90); s.wells(h,[fa,ra],ar,wr); s.cockpit(.78,1.26,.72,.94,.16,rows=(-.62,)); s.mirrors(1.02,1.42,.74,.14,.22,.10,0x3a392c); s.wheel('f',.93,fa,wr,.30,'steel',col=0x9a8a66); s.wheel('r',.93,ra,wr,.30,'steel',col=0x9a8a66)
# ---------------------------------------------------------------- the big ones
def vancab(s,z0,zf,w=1.0,H=2.12,y0=.46,lift=.0,wr=.38,fa=None,col=0,half=False):      # the front of a working van: a short sloping hood, a tall windshield, a door each side. It ends at z0
    m=s.m; W=[(y0-.02,.90*w),(y0+.14,.965*w),(.95+lift,1.0*w),(1.16+lift,1.0*w),(1.36+lift,.975*w),(H,.86*w)]; ar=wr+.065; fa=zf-.96 if fa is None else fa; h=Slab(m,[(z0,y0,.03),(zf-.10,y0,.05),(zf-.01,y0+.16,.06),(zf-.02,1.04+lift,.10),(zf-.30,1.20+lift,.12),(zf-.98,1.34+lift,.08),(zf-1.62,H-.02,.16),(z0,H,.03)],w,.07,W=W,bow=(.12,0)); db=max(z0+.10,zf-2.36)
    d=[(zf-1.44,y0+.06),(db,y0+.06),(db,H-.08),(zf-1.68,H-.08),(zf-1.14,1.40+lift),(zf-1.21,1.10+lift),(zf-1.44,.92+lift)]; wi=[(db+.08,1.38+lift),(zf-1.24,1.38+lift),(zf-1.74,H-.17),(db+.08,H-.17)]
    if fa-ar<zf-1.44: d[0]=(fa-ar-.02,y0+.06); d[-1]=(fa-ar-.02,.92+lift)
    s.paint(col); h.sides([archp(fa,wr,ar),d]); s.door(h,'door_f',d,wi,z=col); a=[h.at(i) for i in range(8)]; s.paint(col); h.run(h.s_(y=y0+.04),a[4]+.05); m.part('hood',(0,1.33+lift,zf-.94)); s.paint(col); h.run(a[4]+.06,a[5]-.06,c=.84*w,rim=.02); m.body(); s.paint(col); [h.on((k if sd>0 else k[::-1]),lift=0,rim=0) for sd in(1,-1) for k in [[(a[4]+.05,.845*w*sd),(a[5]-.06,.845*w*sd),(a[5]-.06,h.C*sd),(a[4]+.05,h.C*sd)]]]
    ws=box_(h,a[5]+.05,a[6]-.08,.87*w,.86*w,.05); s.paint(col); h.run(a[5]-.06,a[7]-.02,[ws]); h.pane(ws,'strip',(.34,.45,.50)); s.wiper(h,.10,.74,a[5]+.055,.46); s.paint(col); m.box((1.90*w,H-y0-.06,.02),(0,(H+y0)/2,z0+.012))
    g0,g1=h.s_(y=.72+lift),h.s_(y=.95+lift); m.col(0x1c1d21); h.on(box_(h,g0,g1,.52,.52,.04),lift=.006,rim=.008); m.col(0x5a5d63); [h.on(h.flat(y-.012,y+.012,-.50,.50,.006),lift=.016,rim=.01) for y in np.linspace(g0+.05,g1-.05,4)]
    for sd in(1,-1): h.light([(g0+.02,.57),(g0+.02,.93*w),(g1-.0,.97*w),(g1-.0,.57)],sd,0xe9eef0,'head'); h.light([(g0+.02,.95*w),(g0+.02,1.03*w),(g1-.0,1.04*w),(g1-.0,.99*w)],sd,0xe08a2a,'turn',edge=.006)
    s.bumper(zf-.05,y0+.12,.95*w,.22,.12,.13,1,0x2c2d31); s.plate(zf+.075,y0+.13,1); s.wells(h,[fa],ar,wr); s.cockpit(zf-1.14,1.32+lift,y0+.20,.88*w,db+.36,floor=z0+.02); return h
def boxy(s,x,y0,y1,z0,z1,r=.05,col=0xf0eee6,z=None,rail=True,k=1.):      # a plain body with rails along its edges
    m=s.m; (m.col(col) if z is None else s.paint(z,k)); m.ao=.06; m.box((2*x,y1-y0,z1-z0),(0,(y0+y1)/2,(z0+z1)/2),bevel=r)
    if rail: s.sil(); [m.box((.05,.05,z1-z0-.02),(sd*(x-.005),y,(z0+z1)/2),bevel=.012) for sd in(1,-1) for y in(y0+.02,y1-.02)]; [m.box((.05,y1-y0-.02,.05),(sd*(x-.005),(y0+y1)/2,z_),bevel=.012) for sd in(1,-1) for z_ in(z0+.02,z1-.02)]; [m.box((2*x-.04,.05,.05),(0,y,z_),bevel=.012) for y in(y0+.02,y1-.02) for z_ in(z0+.02,z1-.02)]
def rollup(s,x0,x1,y0,y1,z,f=-1,col=0xd8d6ce,n=9,part='gate',pull=True):      # a door of slats, on the back (f=-1) or on a side (f = 2 left, -2 right; then x means z and z means x)
    m=s.m; m.part(part,(0,y1,z)); m.push((0,0,0),(0,{-1:math.pi,1:0,2:math.pi/2,-2:-math.pi/2}[f],0)); X0,X1=(x0,x1); zz=abs(z) if f in(2,-2) else z*f; X0,X1=(-X1,-X0) if f==2 else (X0,X1) if f==-2 else (X0,X1); m.col(col); k=(y1-y0)/n; [m.box((X1-X0,k-.012,.025),((X0+X1)/2,y0+k*(i+.5),zz),bevel=.007) for i in range(n)]; m.col(0x55585e); m.box((X1-X0,y1-y0,.01),((X0+X1)/2,(y0+y1)/2,zz-.012)); 
    if pull: m.col(0x2a2b2f); m.box((min(.5,(X1-X0)*.5),.035,.03),((X0+X1)/2,y0+k*.5,zz+.025),bevel=.008)
    m.pop(); m.body()
@rig('truck',paint=0xe8e6de,title='Moving truck')
def truck(s):
    m=s.m; zf=3.70; wr=.42; h=vancab(s,1.62,zf,1.04,2.22,.58,.08,wr,2.68); x=1.22; y0,y1=1.02,3.18; z0,z1=-3.70,1.56; boxy(s,x,y0,y1,z0,z1,.04,0xf2f0e8); m.col(0xf2f0e8); m.box((1.9,.55,.9),(0,2.86,1.9),bevel=.16) if 0 else None
    s.paint(0); [m.quad((sd*(x+.004),1.42,z0+.12),(sd*(x+.004),1.42,z1-.12),(sd*(x+.004),1.86,z1-.12),(sd*(x+.004),1.86,z0+.12),flip=sd<0) for sd in(1,-1)] if 0 else None
    for sd in(1,-1):
        m.col(0x2d6f8c); V=[(z0+.10,1.30),(z1-.10,1.30),(z1-.10,1.52),(z0+.10,1.72)]; P=[(sd*(x+.004),y,z) for z,y in V]; m.mesh(P,[(0,1,2,3)] if sd<0 else [(3,2,1,0)],uv=[((0,0),)*4]); m.col(0xe2a33a); V=[(z0+.10,1.74),(z1-.10,1.54),(z1-.10,1.60),(z0+.10,1.82)]; P=[(sd*(x+.004),y,z) for z,y in V]; m.mesh(P,[(0,1,2,3)] if sd<0 else [(3,2,1,0)],uv=[((0,0),)*4]); s.words('BUEN VIAJE MOVING',(sd*(x+.008),2.42,-1.05),.42,sd,'round',4.6,0x2d6f8c)
    rollup(s,-1.02,1.02,1.12,2.98,z0-.012,-1,0xe4e2da); s.sil(); m.box((.05,.62,.03),(.75,1.36,z0-.05)) if 0 else None; [s.lamp('tail',0xb5241c,(sd*1.10,.93,z0-.01),(.16,.09,.04)) for sd in(1,-1)]; [s.lamp('tail',0xb5241c,(q,3.12,z0-.015),(.09,.045,.03)) for q in(-.25,0,.25)]; [s.lamp('turn',0xe08a2a,(q,3.12,z1+.015),(.09,.045,.03)) for q in(-.9,0,.9)]
    m.col(0x2a2b2f); m.box((2.2,.12,.12),(0,.62,z0+.02),bevel=.02); [m.box((.08,.34,.08),(sd*.7,.80,z0+.05)) for sd in(1,-1)]; s.plate(z0-.045,.62,-1); s.belly(z0+.2,3.4,.80,.55); m.box((2.3,.10,z1-z0-.1),(0,.97,(z0+z1)/2)); m.col(0x1a1b1e); [m.box((.05,.46,.62),(sd*.93,.62,-3.10),bevel=.01) for sd in(1,-1)]
    m.col(0x44464b); m.push((-.92,.68,.55),(0,0,0)); m.cyl(.24,1.0,(0,0,-.5),r=(math.pi/2,0,0),n=14,bevel=.03); m.pop(); s.mirrors(1.04,1.72,2.30,.20,.34,.14); s.wheel('f',.90,2.68,wr,.24,'steel',col=0xdad8d0); s.duals('r',1.02,-2.05,wr,.24,col=0xdad8d0)
def stepbody(s,zf=3.28,zr=-3.30,w=1.10,H=2.82,y0=.62,wr=.40,fa=2.34,ra=-1.98,col=0,mark=None):
    m=s.m; ar=wr+.07; W=[(y0-.02,w-.03),(y0+.12,w),(H,w-.02)]; h=Slab(m,[(zr,y0,.03),(zf-.10,y0,.05),(zf,y0+.14,.05),(zf,1.34,.10),(zf-.16,1.48,.08),(zf-.56,H-.02,.16),(zr+.05,H,.10)],w,.09,W=W,bow=(.08,0)); dz0,dz1=1.20,2.02; d=[(dz1,y0+.04),(dz0,y0+.04),(dz0,2.52),(dz1,2.52)]; wi=[(dz0+.09,1.50),(dz1-.09,1.50),(dz1-.09,2.40),(dz0+.09,2.40)]; w2=[(2.12,1.52),(2.96,1.52),(2.72,2.38),(2.12,2.38)]
    return h,ar,d,wi,w2
@rig('stepvan',paint=0x7a5230,title='Delivery truck')
def stepvan(s,taco=False):
    m=s.m; zf,zr,w,H,y0,wr,fa,ra=3.28,-3.30,1.10,2.82,.62,.40,2.34,-1.98; h,ar,d,wi,w2=stepbody(s); hatch=[(-1.75,1.30),(.85,1.30),(.85,2.30),(-1.75,2.30)]; right=-1
    for sd in(1,-1):
        q=h.poly
        for c in [archp(fa,wr,ar),archp(ra,wr,ar),d]+([hatch] if taco and sd==right else []): q=q.difference(Polygon(c).buffer(0))
        s.paint(); [h.sidep(list(g.exterior.coords)[:-1],[w2] if g.contains(Point(Polygon(w2).centroid)) else [],both=False,side=sd) for g in ([q] if q.geom_type=='Polygon' else q.geoms) if g.area>.002]
    h.pane(w2); s.door(h,'door_f',d,wi,hinge=2.02); a=[h.at(i) for i in range(7)]; s.paint(); ws=box_(h,a[4]+.06,a[5]-.16,.92,.92,.06); h.run(h.s_(y=y0+.04),h.s_(y=y0+.05,front=False),[ws]); h.pane(ws,'strip',(.34,.45,.50)); m.col(0x202226); h.on([(a[4]+.06,-.02),(a[5]-.16,-.02),(a[5]-.16,.02),(a[4]+.06,.02)],lift=.005,rim=.01); s.wiper(h,.12,.80,a[4]+.07,.5)
    g0,g1=h.s_(y=.90),h.s_(y=1.24); s.louvers(-.46,.46,.88,1.22,zf+.006,6); [ (s.round('head',0xeff1ea,(sd*.76,1.05,zf-.045),.10,.04,1,0x9a9ca0,18),s.lamp('turn',0xe08a2a,(sd*.76,.84,zf-.03),(.18,.06,.04))) for sd in(1,-1)]; s.bumper(zf-.02,.66,1.04,.22,.16,.06,1,0x2a2b2f); s.plate(zf+.135,.66,1); s.bumper(zr+.0,.62,1.04,.18,.22,.0,-1,0x2a2b2f); s.plate(zr-.225,.62,-1)
    m.col(0x1c1d20); [h.ons(rr(zr+.10,1.10,y,y+.05,.01),lift=.012,rim=.014,both=not taco) if not taco else h.sidep(rr(zr+.10,1.10,y,y+.05,.01),lift=.012,rim=.014,both=False,side=1) for y in((1.02,) if taco else (.98,1.34))]
    if not taco:
        rollup(s,-.86,.86,.78,2.56,zr-.008,-1,0x8f6a44,n=11)
        for sd in(1,-1): s.words('PRONTO',(sd*(w+.012),2.02,-1.10),.44,sd,'slab',2.9,0xf0c860); s.words('PARCELS',(sd*(w+.012),1.62,-1.10),.18,sd,'narrow',2.2,0xf0c860)
        s.words('PRONTO',(0,1.36,zf+.02),.12,front=1,face='slab',col=0xf0c860)
        m.col(0x7a7468); [m.box((.42,.03,3.3),(sd*.80,y,-1.35)) for sd in(1,-1) for y in(1.25,1.85)]; m.col(0xb08a58); r_=rnd('box'); [m.box((r_.uniform(.25,.40),r_.uniform(.2,.42),r_.uniform(.3,.5)),(sd*.80,y+.2,z),bevel=.01) for sd in(1,-1) for y in(.80,1.27,1.87) for z in np.arange(-2.8,.1,.62)]
    [s.lamp('tail',0xb5241c,(sd*.97,1.02,zr-.0),(.12,.22,.04)) for sd in(1,-1)]; [s.lamp('turn',0xe08a2a,(q,H-.10,zf-.52),(.09,.045,.05)) for q in(-.8,0,.8)]; [s.lamp('tail',0xb5241c,(q,H-.10,zr+.02),(.09,.045,.05)) for q in(-.8,0,.8)]
    s.belly(zr+.2,3.0,.66,.80); s.wells(h,[fa,ra],ar,wr); s.cockpit(2.92,1.42,.86,1.02,1.72,rows=(),big=True,floor=zr+.1,x=.50); s.mirrors(1.12,1.95,2.62,.18,.32,.12); s.wheel('f',.93,fa,wr,.24,'steel',col=0xd8d4c8); s.duals('r',.94,ra,wr,.22,col=0xd8d4c8); s.hatch=hatch; return h
@rig('tacotruck',paint=0xe8e2d2,two=0x1f8a86,title='Taco truck')
def tacotruck(s):
    m=s.m; h=stepvan(s,True); w=1.10; zf,zr,H=3.28,-3.30,2.82; sd=-1; x=-(w-.02)
    # the kitchen, seen through the hatch
    m.col(0xb9bcbf); m.box((.55,.90,2.9),(-.72,1.26-.45,-.45),bevel=.01) if 0 else None; m.col(0xc4c7ca); m.box((.62,.05,2.62),(-.80,1.26,-.45),bevel=.01); m.col(0x9a9da1); m.box((.60,.36,2.60),(-.80,1.05,-.45)); m.col(0xd9d6cc); m.box((.04,1.7,4.2),(1.02,1.75,-1.1)); m.col(0x8d9094); m.box((.55,.9,2.8),(.74,1.31,-.7),bevel=.01); m.col(0x2a2b2e); m.box((.50,.04,1.1),(.74,1.78,-.3)); m.col(0xa8abae); m.box((.62,.34,2.9),(.70,2.42,-.7),bevel=.03); m.col(0xb0382c); [m.cyl(.045,.20,(-.92,1.285,z),n=8,bevel=.01) for z in(.60,.48)]; m.col(0x4f8a3a); m.cyl(.045,.20,(-.92,1.285,.36),n=8,bevel=.01); m.col(0xe9e4d8); m.box((.26,.10,.34),(-.86,1.335,-1.45),bevel=.01); m.col(0xc9a65a); [m.cyl(.09,.02,(-.80,1.29+.02*i,-.95),n=10) for i in range(5)]
    m.part('flap',(x,2.32,-.45)); m.push((x-.02,2.32,-.45),(0,0,-.30)); s.paint(1); m.box((.98,.035,2.66),(-.49,.0,0),bevel=.01); m.pop(); m.body(); s.sil(); [m.tube([(x-.03,1.62,z),(x-.86,2.56,z)],.012,n=6) for z in(-1.62,.72)]; m.col(0xc4c7ca); m.box((.34,.035,2.62),(x-.17,1.28,-.45),bevel=.01); [m.box((.03,.16,.03),(x-.10,1.20,z)) for z in(-1.5,-.45,.6)]
    # colours: a wavy band below, bunting painted along the top, the name, the menu
    for sg in(1,-1):
        q=[(z,1.14+.07*math.sin(z*3.1)) for z in np.linspace(-3.16,1.12,40)]; p=Polygon([(-3.16,.72),(1.12,.72)]+q[::-1]).difference(Polygon(archp(-1.98,.40,.478)).buffer(0)); s.paint(1); h.sidep(list(p.exterior.coords)[:-1],both=False,side=sg,lift=.004,rim=0); cs=(0xd8322e,0xf0b428,0x2f9a58,0xe0588c,0x2f7fc0)
        for i,z in enumerate(np.arange(-3.05,1.0,.27)): m.col(cs[i%5]); h.sidep([(z,2.62),(z+.23,2.62),(z+.23,2.47),(z+.115,2.40),(z,2.47)],both=False,side=sg,lift=.004,rim=0)
    s.words('LA PALOMITA',(w+.012,2.06,-1.02),.46,1,'brush',3.6,0xc0282a); s.words('TACOS  BARBACOA  BIG RED',(w+.012,1.56,-1.02),.19,1,'narrow',3.6,0x1d3f5a); m.col(0xc0282a); h.sidep(rr(-2.98,-1.92,1.42,2.32,.03),both=False,side=-1,lift=.010,rim=.02); m.col(0x20282c); h.sidep(rr(-2.92,-1.98,1.48,2.26,.02),both=False,side=-1,lift=.013,rim=0); s.words('MENU',(-w-.028,2.17,-2.45),.12,-1,'slab',.8,0xf0c860); [s.words(t,(-w-.028,2.02-i*.115,-2.45),.065,-1,'narrow',.86,0xf2efe4) for i,t in enumerate(('BACON AND EGG  3','BARBACOA  4','CARNE GUISADA  4','BEAN AND CHEESE  2','AL PASTOR  4'))]; s.words('LA PALOMITA',(0,1.38,zf+.022),.13,front=1,face='brush',col=0xc0282a); s.words('TACOS',(0,2.52,zr-.012),.30,front=-1,face='round',col=0xc0282a)
    m.col(0x6d7075); m.box((1.30,1.55,.02),(0,1.58,zr-.004)); s.paint(); m.part('gate',(-.62,1.5,zr)); m.box((1.20,1.46,.03),(0,1.58,zr-.02),bevel=.01); m.col(0x17181b); m.box((.03,.16,.04),(.48,1.50,zr-.045),bevel=.008); m.body(); m.col(0xe9e9e4); [m.cyl(.155,.62,(sx,.70,zr-.24),n=14,bevel=.05) for sx in(.62,.95)]; m.col(0x55585c); [m.cyl(.06,.09,(sx,1.32,zr-.24),n=8) for sx in(.62,.95)]
    m.col(0xb4b7ba); m.cyl(.20,.20,(.35,H-.01,-.9),n=14,bevel=.02); m.cyl(.28,.05,(.35,H+.22,-.9),n=14,bevel=.015); m.box((.72,.26,.82),(-.10,H+.12,-2.2),bevel=.03); m.col(0x3a3c40); m.cyl(.24,.02,(-.10,H+.255,-2.2),n=14)
@rig('ambulance',paint=0xf0eee8,two=0xc8302a,title='Ambulance')
def ambulance(s):
    m=s.m; zf=3.10; wr=.39; h=vancab(s,1.02,zf,1.0,2.12,.50,.03,wr,2.12); x=1.10; y0,y1,z0,z1=.60,2.72,-3.00,.98; s.paint(); m.box((2*x,y1-y0,z1-z0),(0,(y0+y1)/2,(z0+z1)/2),bevel=.05); ra=-1.62; ar=.47
    m.col(0x17181b,ao=.3); [m.push((sd*(x+.003),0,ra),(0,sd*math.pi/2,0)) and (m.mesh([(a,b,0) for a,b in disc(0,wr,ar,15,-.0,math.pi)]+[(-ar,.58,0),(ar,.58,0)],[tuple(range(15))+(15,16)]),m.pop()) for sd in(1,-1)]
    for sd in(1,-1):      # a band the length of it, compartment doors, a high window, the word
        s.paint(1); [m.quad((sd*(x+.004),a,z0+.05),(sd*(x+.004),a,z1-.05),(sd*(x+.004),b,z1-.05),(sd*(x+.004),b,z0+.05),flip=sd>0) for a,b in((1.24,1.50),(1.54,1.58))]; m.col(0xf0eee8); m.push((sd*(x+.007),1.37,-.95),(0,sd*math.pi/2,0)); say(m,'AMBULANCE',(0,0,0),.19,'block',max=2.2); m.pop(); m.col(0x5a5d62); 
        for a,b,c_,d_ in((.10,.90,.70,1.18),(-1.05,-.02,.70,1.18),(-2.92,-2.18,.70,1.18),(.10,.90,1.64,2.44),(-2.92,-2.18,1.64,2.44)): m.push((sd*(x+.004),(c_+d_)/2,(a+b)/2),(0,sd*math.pi/2,0)); W_,H_=b-a,d_-c_; [m.box(z_,p,) for z_,p in(((W_,.008,.004),(0,H_/2,0)),((W_,.008,.004),(0,-H_/2,0)),((.008,H_,.004),(W_/2,0,0)),((.008,H_,.004),(-W_/2,0,0)))]; m.box((.10,.05,.02),(W_/2-.12,0,.01),bevel=.006); m.pop()
        m.col(0x202226); m.box((.02,.52,.96),(sd*(x-.002),2.04,-1.10),bevel=.006); m.col((.30,.40,.46),GLASS); m.quad((sd*(x+.0095),1.81,-1.55),(sd*(x+.0095),1.81,-.65),(sd*(x+.0095),2.27,-.65),(sd*(x+.0095),2.27,-1.55),flip=sd>0)
        m.col(0xc8302a); P=[(-.40,0),(-.16,0),(-.11,.05),(-.06,0),(-.02,-.05),(.03,.20),(.09,-.12),(.13,0),(.20,.06),(.26,0),(.40,0)]; m.push((sd*(x+.010),2.04,.50),(0,sd*math.pi/2,0)); q=LineString(P).buffer(.018); raw_poly(m,list(q.exterior.coords)[:-1]); m.pop()
    # back doors
    m.col(0x5a5d62); m.box((1.72,1.86,.008),(0,1.62,z0-.002)); 
    for sd in(1,-1):
        m.part('back_'+('l' if sd>0 else 'r'),(sd*.86,1.6,z0)); s.paint(); m.box((.84,1.82,.05),(sd*.43,1.62,z0-.012),bevel=.012); s.paint(1); m.box((.82,.24,.006),(sd*.43,1.37,z0-.040)); m.col(0x202226); m.box((.56,.52,.012),(sd*.43,2.04,z0-.036),bevel=.004); m.col((.30,.40,.46),GLASS); m.quad((sd*.43-.25,1.81,z0-.0425),(sd*.43+.25,1.81,z0-.0425),(sd*.43+.25,2.27,z0-.0425),(sd*.43-.25,2.27,z0-.0425),flip=True); m.col(0x1a1b1e); m.box((.05,.24,.03),(sd*.10,1.60,z0-.05),bevel=.008); m.body()
    [s.lamp('tail',0xb5241c,(sd*.98,1.10,z0-.012),(.13,.26,.03)) for sd in(1,-1)]; [s.lamp('rev',0xeceae2,(sd*.98,.86,z0-.012),(.13,.12,.03)) for sd in(1,-1)]
    for i,q in enumerate(np.linspace(-.92,.92,6)): s.lamp('red' if i%2 else 'blue',0xd0302a if i%2 else 0x2a56c8,(q,2.58,z1+.02),(.26,.11,.05)); s.lamp('blue' if i%2 else 'red',0x2a56c8 if i%2 else 0xd0302a,(q,2.62,z0-.02),(.26,.09,.05))
    [s.lamp('red',0xd0302a,(sd*(x+.02),2.58,z),(.05,.10,.26)) for sd in(1,-1) for z in(-2.7,.7)]; m.col(0x1a1b1f); m.box((1.30,.05,.30),(0,2.14,1.42),bevel=.015); s.lamp('blue',0x2a56c8,(.33,2.21,1.42),(.58,.09,.28),bevel=.03); s.lamp('red',0xd0302a,(-.33,2.21,1.42),(.58,.09,.28),bevel=.03); m.col(0xc8302a); m.push((0,1.245,2.78),(-math.pi/2+.21,0,0)); say(m,'ECNALUBMA',(0,0,.012),.13,'block',max=1.3) if 0 else None; m.pop()
    m.col(0x9a9da1); m.box((2.0,.06,.30),(0,.60,z0-.16),bevel=.012); m.col(0x2a2b2f); m.box((2.0,.13,.10),(0,.54,z0-.02)); s.plate(z0-.075,.52,-1); s.belly(z0+.2,2.9,.60,.80); s.mirrors(.99,1.60,1.72,.18,.28,.09); s.wheel('f',.87,2.12,wr,.24,'steel',col=0xd8d8d4); s.duals('r',.93,ra,wr,.22,col=0xd8d8d4)
    # inside: a cot, a bench, cupboards
    m.col(0xdfe2e2); [m.box((.02,1.9,3.8),(sd*1.06,1.66,-1.0)) for sd in(1,-1)]; m.col(0x8a8f94); m.box((2.1,.03,3.9),(0,.74,-1.0)); m.col(0xe6e8e6); m.box((.56,.10,1.9),(0,1.12,-1.4),bevel=.03); m.col(0xd88a30); m.box((.58,.02,.5),(0,1.18,-1.3)); m.col(0x7c8084); [m.box((.03,.32,.03),(a,.93,b)) for a in(-.24,.24) for b in(-2.1,-.7)]; m.col(0x2f5f7a); m.box((.42,.14,1.8),(-.80,1.16,-1.4),bevel=.03); m.col(0xc9ccca); m.box((.40,.80,2.0),(.84,2.05,-.6),bevel=.01)
def raw_poly(m,poly,z=0):      # a flat shape in the plane z, facing +z
    P2,F,_=cut(poly,(),99,99); P=np.stack([P2[:,0],P2[:,1],np.full(len(P2),float(z))],1); raw(m,P,np.tile((0,0,1.),(len(P),1)),F)
def handrail(s,pts,r=.018): s.m.col(silver); s.m.tube(pts,r,n=6)
@rig('firetruck',paint=0xb4201c,two=0xf0ede4,title='Fire engine')
def firetruck(s):
    m=s.m; s.seat=0x2c2d31; w=1.24; wr=.50; fa,ra=2.72,-1.95; ar=.58; zf,z0=4.30,1.30; H=2.86; W=[(.50,w-.03),(.66,w),(H,w-.03)]; h=Slab(m,[(z0,.55,.03),(zf-.10,.55,.05),(zf,.70,.05),(zf,1.52,.05),(zf-.06,1.62,.05),(zf-.30,H-.02,.16),(z0,H,.05)],w,.08,W=W,bow=(.10,0))
    d1=[(3.98,.95),(3.36,.95),(3.36,2.62),(3.80,2.62),(3.98,1.60)]; d1=[(3.98,1.02),(3.32,1.02),(3.32,2.64),(3.80,2.64),(3.98,1.62)]; w1=[(3.41,1.66),(3.89,1.66),(3.75,2.52),(3.41,2.52)]; d2=[(2.06,.66),(1.42,.66),(1.42,2.64),(2.06,2.64)]; w2=[(1.51,1.66),(1.97,1.66),(1.97,2.52),(1.51,2.52)]; w3=[(2.18,1.66),(3.20,1.66),(3.20,2.52),(2.18,2.52)]
    top=lambda y: Polygon([(-9,y),(9,y),(9,9),(-9,9)])
    q=h.poly.difference(Polygon(archp(fa,wr,ar)).buffer(0)).difference(Polygon(d1)).difference(Polygon(d2)); 
    for part,z in((q.difference(top(2.60)),0),(q.intersection(top(2.60)),1)): 
        for g in ([part] if part.geom_type=='Polygon' else part.geoms):
            if g.area>.003: s.paint(z); h.sidep(list(g.exterior.coords)[:-1],[x for x in (w3,) if g.contains(Point(Polygon(x).centroid))])
    h.pane(w3); s.door(h,'door_f',d1,w1); s.door(h,'door_r',d2,w2); a=[h.at(i) for i in range(7)]; ws=box_(h,a[4]+.05,a[5]-.13,1.02,.99,.05); s.paint(); h.run(h.s_(y=.58),a[5]-.10,[ws]) if 0 else None; s.paint(); h.run(h.s_(y=.58),a[5]-.02,[ws]); s.paint(1); h.run(a[5]-.02,a[6]-.02); s.paint(); m.box((2*w-.06,H-.62,.03),(0,(H+.55)/2,z0+.02)); h.pane(ws,'strip',(.34,.45,.50)); m.col(0x202226); h.on([(a[4]+.05,-.025),(a[5]-.13,-.025),(a[5]-.13,.025),(a[4]+.05,.025)],lift=.005,rim=.01); s.wiper(h,.12,.90,a[4]+.06,.5)
    # face
    s.chr(); m.box((1.02,.66,.04),(0,1.18,zf+.012),bevel=.02); m.col(0x17181b); m.box((.90,.54,.03),(0,1.18,zf+.022)); s.chr(); [m.box((.88,.035,.04),(0,.96+.088*i,zf+.026),bevel=.006) for i in range(6)]
    for sd in(1,-1):
        s.chr(); m.box((.46,.24,.05),(sd*.82,1.00,zf-.035),bevel=.015,r=(0,sd*.10,0)); [s.round('head',0xeff1ee,(sd*x,1.00,zf-.012),.085,.02,1,'chrome',16) for x in(.72,.93)]; s.chr(); m.box((.46,.18,.05),(sd*.82,1.27,zf-.035),bevel=.015,r=(0,sd*.10,0)); s.lamp('red',0xd0302a,(sd*.73,1.27,zf-.005),(.17,.11,.04)); s.lamp('turn',0xe08a2a,(sd*.94,1.27,zf-.030),(.17,.11,.04))
    m.col(0xb4201c); s.bumper(zf+.12,.72,1.20,.34,.34,.10,1,chrome) if 0 else None; s.chr(); m.loft([[(x,y,zf+.42-.12*(abs(x)/1.22)**2.4 if z else zf-.05) for y,z in((.54,1),(.88,1),(.88,0),(.54,0))] for x in np.linspace(-1.22,1.22,7)][::1]); m.col(0x8d9094); m.box((2.1,.02,.40),(0,.89,zf+.14)); s.plate(zf+.43,.70,1); m.col(0xc9a030); m.cyl(.09,.10,(.62,.72,zf+.36),r=(math.pi/2,0,0),n=12,bevel=.01); s.chr(); m.cyl(.12,.16,(-.62,.72,zf+.34),r=(math.pi/2,0,0),n=14,r1=.17); m.tube([(-1.0,.92,zf+.30),(-1.0,1.05,zf+.30),(-.4,1.05,zf+.36),(-.4,.92,zf+.36)],.016,n=6)
    # behind the cab: the pump, then the body with its shutters
    s.sil(); m.box((2*w-.06,1.55,.62),(0,1.42,.97),bevel=.02); 
    for sd in(1,-1):
        x=sd*(w-.028); m.col(0xc9ccd0); m.box((.02,.72,.54),(x,1.78,.97),bevel=.005); r_=rnd('g'); [ (m.push((x+sd*.012,1.62+.17*j,.78+.13*i),(0,sd*math.pi/2,0)),m.col(0x55585c),m.cyl(.05,.018,(0,0,0),r=(math.pi/2,0,0),n=12),m.col(0xf2efe4),m.cyl(.042,.004,(0,0,.018),r=(math.pi/2,0,0),n=12),m.pop()) for j in(0,1,2) for i in(0,1,2,3) if (j,i)!=(0,1)]
        m.push((x,1.02,.97),(0,sd*math.pi/2,0)); m.col(0xc9a030); m.cyl(.13,.10,(0,.0,0),r=(math.pi/2,0,0),n=14,bevel=.012); m.col(0x2a2b2e); m.cyl(.15,.05,(0,0,.09),r=(math.pi/2,0,0),n=14,bevel=.01); [ (m.col(0xc9a030),m.cyl(.055,.12,(q,.26,0),r=(math.pi/2,0,0),n=10,bevel=.008),m.col(c),m.cyl(.065,.03,(q,.26,.11),r=(math.pi/2,0,0),n=10)) for q,c in((-.17,0x2f5f9a),(.17,0x3f8a4a))]; m.pop()
    bz0,bz1=-4.25,.62; yb,yt=.62,2.50; s.paint(); B=Slab(m,[(bz0,yb,.03),(bz1,yb,.03),(bz1,yt,.03),(bz0,yt,.03)],w,.04); sh=[(.44,-.55,.74,2.32),(-.70,-1.24,.74,2.32),(-2.66,-3.26,.74,2.32),(-3.40,-4.14,.74,2.32),(-1.30,-2.60,1.34,2.32)]; hol=[[(b,c),(a_,c),(a_,d_),(b,d_)] for a_,b,c,d_ in sh]; B.sides([archp(ra,wr,ar)],hol); B.run(B.at(1)+.02,B.at(2)+.02); B.run(B.at(3)-.02,B.L-.0)
    for sd in(1,-1):
        for a_,b,c,d_ in sh:
            m.col(0xb9bcc0); n=max(4,int((d_-c)/.105)); k=(d_-c)/n; [m.box((.02,k-.010,a_-b-.02),(sd*(w-.035),c+k*(i+.5),(a_+b)/2),bevel=.006) for i in range(n)]; s.sil(); m.box((.03,.035,(a_-b)*.8),(sd*(w-.012),c+.06,(a_+b)/2),bevel=.006); m.col(0x3a3c40); m.box((.012,d_-c,a_-b),(sd*(w-.055),(c+d_)/2,(a_+b)/2))
        m.col(0xe8c040); q=Polygon([(bz0+.05,.98),(bz1-.02,.98),(bz1-.02,1.06),(bz0+.05,1.06)]); m.col(0xf0ede4); q=Polygon([(1.36,1.40),(2.10,1.40),(2.10,1.52),(1.36,1.52)]); 
        m.col(0xf0ede4); h.sidep([(1.34,1.36),(4.10,1.36),(4.10,1.50),(1.34,1.50)],both=False,side=sd,lift=.026,rim=.006); m.col(0xe2b13a); h.sidep([(1.34,1.52),(4.10,1.52),(4.10,1.545),(1.34,1.545)],both=False,side=sd,lift=.026,rim=.004); s.words('FIRE',(sd*(w+.006),2.42,-1.95),.20,sd,'slab',1.1,0xe2b13a); s.words('ENGINE 210',(sd*(w+.032),1.20,2.70),.13,sd,'slab',.9,0xe2b13a) if 0 else None; s.words('210',(sd*(w+.012),1.20,3.62),.17,sd,'slab',.5,0xe2b13a)
    s.dark(); s.wells(h,[fa],ar,wr); s.wells(B,[ra],ar,wr,.62); m.col(0x8d9094); [m.box((.55,.03,4.7),(sd*.92,yt+.0,-1.85)) for sd in(1,-1)]
    # on top: the hose bed, a ladder that turns, the deck gun
    m.col(0x9da1a5); m.box((1.20,.03,3.4),(0,2.02,-2.40)); m.col(0xd8c89a); [m.box((.13,.30,3.2),(x,2.18,-2.45),bevel=.05) for x in np.linspace(-.48,.48,7)]; m.col(0xc05a2a); [m.box((.13,.05,3.2),(x,2.36,-2.45),bevel=.02) for x in(-.48,-.16)]
    m.part('ladder',(0,2.62,.45)); s.sil(); L0,L1=-4.15,.55
    for sd in(1,-1): m.box((.06,.05,L1-L0),(sd*.36,2.66,(L0+L1)/2)); m.box((.05,.05,L1-L0),(sd*.36,2.98,(L0+L1)/2)); [m.tube([(sd*.36,2.68,z),(sd*.36,2.97,z+.24)],.014,n=4,caps=False) for z in np.arange(L0+.05,L1-.2,.48)]; [m.tube([(sd*.36,2.97,z+.24),(sd*.36,2.68,z+.48)],.014,n=4,caps=False) for z in np.arange(L0+.05,L1-.45,.48)]
    [m.tube([(-.36,2.67,z),(.36,2.67,z)],.018,n=5,caps=False) for z in np.arange(L0+.12,L1,.34)]; m.body(); m.col(0x3a3c40); m.cyl(.34,.14,(0,2.50,.45),n=16,bevel=.02); m.col(0xb4201c); m.cyl(.06,.22,(.62,2.50,.86),n=8); m.push((.62,2.78,.86),(-.35,0,0)); m.cyl(.06,.55,(0,0,-.1),r=(math.pi/2,0,0),n=10,r1=.04); m.pop()
    m.col(0x1a1b1f); m.box((1.96,.05,.34),(0,H+.03,3.62),bevel=.015); [s.lamp('red' if i in(0,1,3,5) else 'blue' if i==4 else 'white',0xd0302a if i in(0,1,3,5) else 0x2a56c8 if i==4 else 0xeceae2,(-.80+.32*i,H+.105,3.62),(.30,.10,.32),bevel=.025) for i in range(6)]
    # back
    for sd in(1,-1): s.lamp('tail',0xb5241c,(sd*1.08,1.10,bz0-.01),(.16,.16,.03)); s.lamp('turn',0xe08a2a,(sd*1.08,.92,bz0-.01),(.16,.13,.03)); s.lamp('red',0xd0302a,(sd*1.08,2.36,bz0-.01),(.18,.14,.04)); handrail(s,[(sd*.86,.80,bz0-.02),(sd*.86,.86,bz0-.08),(sd*.86,2.20,bz0-.08),(sd*.86,2.26,bz0-.02)])
    for i in range(12):      # slanting stripes across the back
        m.col(0xe8c040 if i%2 else 0xb4201c); x0=-1.0+i*.17; q=Polygon([(x0-.45,.70),(x0-.28,.70),(x0+.55,1.55),(x0+.38,1.55)]).intersection(Polygon([(-.78,.72),(.78,.72),(.78,1.50),(-.78,1.50)])); 
        if q.area>.001: m.push((0,0,bz0-.004),(0,math.pi,0)); raw_poly(m,list(q.exterior.coords)[:-1]); m.pop()
    m.col(0x8d9094); m.box((2.36,.05,.42),(0,.62,bz0-.19),bevel=.012); m.col(0x2a2b2e); m.box((1.5,.95,.02),(0,1.98,bz0-.0)); s.plate(bz0-.02,.63+.12,-1); s.belly(bz0+.2,4.0,.60,.85); s.cockpit(4.02,1.58,.98,1.14,3.10,big=True,floor=1.36,x=.56); m.col(0x2c2d31); [m.box((.55,.7,.5),(x,1.45,1.62),bevel=.04) for x in(-.75,0,.75)]; s.mirrors(1.24,2.10,4.12,.18,.40,.16,0xb8bcc0,.08); s.wheel('f',1.06,fa,wr,.30,'steel',col=0xd8dadc); s.duals('r',1.10,ra,wr,.28,col=0xd8dadc)
@rig('towtruck',paint=0x24508c,two=0xf0c030,title='Tow truck')
def towtruck(s):
    m=s.m; zf=3.15; wr=.42; h=vancab(s,.95,zf,1.0,2.06,.56,.10,wr,2.14); z0,z1=-3.05,.90; ra=-1.70; ar=.49; w=1.06; W=[(.58,w),(1.24,w)]; b=Slab(m,[(z0,.60,.03),(z1,.60,.03),(z1,1.26,.03),(z0,1.26,.03)],w,.035); s.paint(); hol=[rr(-.85,.05,.70,1.14,.02),rr(.16,.78,.70,1.14,.02),rr(-2.92,-2.36,.70,1.14,.02)]; b.sides([archp(ra,wr,ar)]); [ (m.col(0x1d1e22),b.ons(list(Polygon(q).buffer(.006).difference(Polygon(q).buffer(-.004)).exterior.coords)[:-1],lift=.002,rim=0),s.paint(),b.ons(inset(q,.004),lift=.006,rim=.004)) for q in hol]; b.run(b.at(1)+.02,b.at(2)+.02); b.run(b.at(3)-.02,b.L); s.sil(); m.box((2*w-.05,.025,z1-z0-.04),(0,1.262,(z0+z1)/2))
    s.paint(1); q=Polygon([(z0+.04,1.17),(z1-.04,1.17),(z1-.04,1.24),(z0+.04,1.24)]); b.ons(list(q.exterior.coords)[:-1],lift=.008,rim=.003); [s.words('24 HOUR TOWING',(sd*(w+.016),.92,-.40),.16,sd,'narrow',.84,0xf0c030) for sd in(1,-1)]; [s.words('ALAMO CITY WRECKER',(sd*(1.006),1.02,1.42),.13,sd,'slab',.86,0xf0c030) for sd in(1,-1)] if 0 else None
    # mast, boom, winch, wheel lift
    m.col(0x2a2b2f); [m.box((.12,1.30,.12),(sd*.42,1.90,.42),bevel=.015,r=(0,0,sd*.10)) for sd in(1,-1)]; m.box((.98,.12,.14),(0,2.52,.42),bevel=.02); m.part('boom',(0,1.45,.35)); m.col(0xf0c030); m.push((0,1.45,.35),(.50,math.pi,0)); m.box((.22,.22,2.9),(0,.05,1.35),bevel=.02); m.col(0x2a2b2f); m.box((.16,.16,.9),(0,.05,3.05),bevel=.015); m.cyl(.11,.12,(-.06,.05,3.50),r=(0,0,-math.pi/2),n=12); m.pop(); m.col(0x17181b); m.tube([(0,2.98,-2.68),(0,1.75,-2.92)],.010,n=4); m.col(0xb0382c); m.tube([(0,1.76,-2.92),(.0,1.62,-2.92),(.05,1.54,-2.92),(.03,1.47,-2.92),(-.04,1.50,-2.92)],.022,n=6); m.body(); m.col(0x3a3c40); m.push((0,1.46,-.05),(0,0,math.pi/2)); m.cyl(.17,.50,(0,-.25,0),n=14); m.pop(); m.col(0x6a6d72); m.push((0,1.46,-.05),(0,0,math.pi/2)); [m.cyl(.24,.03,(0,q,0),n=16) for q in(-.28,.25)]; m.pop()
    m.part('lift',(0,.55,z0)); m.col(0x2a2b2f); m.box((.20,.16,.95),(0,.46,z0-.42),bevel=.02); m.box((1.70,.13,.14),(0,.42,z0-.86),bevel=.02); [m.box((.12,.09,.42),(sd*.76,.40,z0-1.02),bevel=.02) for sd in(1,-1)]; m.body()
    [s.lamp('tail',0xb5241c,(sd*.92,.96,z0-.01),(.15,.18,.03)) for sd in(1,-1)]; [s.lamp('rev',0xeceae2,(sd*.92,.80,z0-.01),(.15,.08,.03)) for sd in(1,-1)]; s.plate(z0-.018,.98,-1,-.50); m.col(0x1a1b1f); m.box((1.36,.05,.28),(0,2.085,1.40),bevel=.015); s.lamp('amber',0xf0a020,(.34,2.155,1.40),(.62,.10,.26),bevel=.03); s.lamp('amber',0xf0a020,(-.34,2.155,1.40),(.62,.10,.26),bevel=.03)
    s.belly(z0+.1,2.9,.60,.72); s.wells(b,[ra],ar,wr,.62); s.mirrors(1.0,1.62,1.80,.18,.32,.12); s.wheel('f',.87,2.14,wr,.26,'steel',col=0xd8d8d4); s.duals('r',.92,ra,wr,.23,col=0xd8d8d4)
def longbody(s,z0,z1,w,y0,H,front,W=None,r=.12,bow=(.12,.05)):
    m=s.m; return Slab(m,[(z0,y0,.04)]+front+[(z0+.10,H,.14)],w,r,W=W or [(y0,w-.02),(y0+.14,w),(H-.4,w-.01),(H,w-.06)],bow=bow)
@rig('bus',paint=0xeceae4,two=0x1f7a8c,title='City bus')
def bus(s):
    m=s.m; w,H,y0=1.28,3.02,.34; zf,zr=5.70,-5.70; wr=.49; ar=.57; fa,ra=3.10,-2.70; h=longbody(s,zr,zf,w,y0,H,[(zf-.08,y0,.05),(zf,y0+.18,.06),(zf-.02,1.10,.10),(zf-.26,H-.26,.12),(zf-.50,H,.16)]); glass=0x20262c
    fd=[(4.95,y0+.05),(3.86,y0+.05),(3.86,2.62),(4.95,2.62)]; bd=[(.55,y0+.05),(-.75,y0+.05),(-.75,2.62),(.55,2.62)]
    def band(a,b): return [(a,1.16),(b,1.16),(b,2.62),(a,2.62)]
    WL=[(-5.35,-4.05),(-3.98,-2.68),(-2.61,-1.31),(-1.24,.06),(.13,1.43),(1.50,2.60),(2.67,3.72)]; WR=[(-5.35,-4.05),(-3.98,-2.68),(-2.61,-.86),(.66,1.60),(1.67,2.61),(2.68,3.76)]
    for sd in(1,-1):
        q=h.poly
        for c in [archp(fa,wr,ar),archp(ra,wr,ar)]+([fd,bd] if sd<0 else []): q=q.difference(Polygon(c).buffer(0))
        s.paint(); wins=[band(a,b) for a,b in (WL if sd>0 else WR)]+([[(3.86,1.16),(5.22,1.16),(5.02,2.62),(3.86,2.62)]] if sd>0 else []); [h.sidep(list(g.exterior.coords)[:-1],[x for x in wins if g.contains(Point(Polygon(x).centroid))],both=False,side=sd) for g in ([q] if q.geom_type=='Polygon' else q.geoms) if g.area>.003]; [h.pane(x,both=False,side=sd,trim=0x17181b,t=.03) for x in wins]
        # two waves of colour along the flank
        for lo,hi,z in((lambda q_: .52,lambda q_: .74+.10*math.sin(q_*.55+.4),1),): 
            g=np.linspace(zr+.10,zf-.30,46); p=Polygon([(q_,lo(q_)) for q_ in g]+[(q_,hi(q_)) for q_ in g[::-1]]); 
            for c in [archp(fa,wr,ar+.01),archp(ra,wr,ar+.01)]+([fd,bd] if sd<0 else []): p=p.difference(Polygon(c).buffer(.01))
            for g_ in ([p] if p.geom_type=='Polygon' else p.geoms):
                if g_.area>.004: s.paint(1); h.sidep(list(g_.exterior.coords)[:-1],both=False,side=sd,lift=.004,rim=0)
        g=np.linspace(zr+.10,zf-.30,46); p=Polygon([(q_,.79+.10*math.sin(q_*.55+.4)) for q_ in g]+[(q_,.85+.10*math.sin(q_*.55+.4)) for q_ in g[::-1]]); 
        for c in [archp(fa,wr,ar+.01),archp(ra,wr,ar+.01)]+([fd,bd] if sd<0 else []): p=p.difference(Polygon(c).buffer(.01))
        m.col(0xe08a3a); [h.sidep(list(g_.exterior.coords)[:-1],both=False,side=sd,lift=.004,rim=0) for g_ in ([p] if p.geom_type=='Polygon' else p.geoms) if g_.area>.002]
    for nm,d in(('door_f',fd),('door_b',bd)):      # leaves that fold
        a,b=d[1][0],d[0][0]; md=(a+b)/2
        for i,(u,v) in enumerate(((md+.005,b-.01),(a+.01,md-.005))): m.part(nm+str(i),(-(w-.03),1.4,v if i==0 else u)); m.col(0x17181b); q=[(u,y0+.07),(v,y0+.07),(v,2.60),(u,2.60)]; wi=inset(q,.055); h.sidep(q,[wi],both=False,side=-1,lift=-.012,rim=.03); m.col((.30,.40,.46),GLASS); h.sidep(inset(q,.05),both=False,side=-1,lift=-.025,rim=0); m.body()
    a=[h.at(i) for i in range(7)]; ws=box_(h,a[3]+.06,a[4]-.02,1.13,1.12,.08); s.paint(); h.run(h.s_(y=y0+.05),h.s_(y=y0+.05,front=False),[ws,box_(h,h.s_(y=2.58,front=False),h.s_(y=1.62,front=False),.95,.95,.08)]); h.pane(ws,'strip',(.34,.45,.50),trim=0x17181b,t=.03); h.pane(box_(h,h.s_(y=2.58,front=False),h.s_(y=1.62,front=False),.95,.95,.08),'strip'); s.wiper(h,.15,1.0,a[3]+.08,.8)
    m.col(0x17181b); h.on(box_(h,a[4]+.03,a[5]-.10,1.08,1.06,.03),lift=.006,rim=.006); m.part('sign'); P=h.strip(np.array([(a[4]+a[5])/2-.035]),np.array([0.]))[0]; m.push((0,P[1]-.02,P[2]+.028),(-.60,0,0)); m.col(0xf0a030,SIGN); say(m,'7  SAN PEDRO',(0,0,0),.17,'block',max=1.7); m.pop(); m.body(); s.words('CITY BUS',(-(w-.0),2.80,1.6),.14,-1,'round',1.2,0x1f7a8c) if 0 else None; [s.words('SAN ANTONIO TRANSIT',(sd*(w+.004),2.79,-1.6),.17,sd,'round',3.2,0x1f7a8c) for sd in(1,-1)]
    for sd in(1,-1): h.light([(h.s_(y=.80),.70),(h.s_(y=.80),1.12),(h.s_(y=1.0),1.16),(h.s_(y=1.0),.70)],sd,0xe9eef0,'head'); h.light([(h.s_(y=.80),1.15),(h.s_(y=.80),1.24),(h.s_(y=1.0),1.26),(h.s_(y=1.0),1.19)],sd,0xe08a2a,'turn',edge=.006); [s.lamp(p_,c,(sd*1.08,y,zr+.03),(.17,.15,.05)) for p_,c,y in(('tail',0xb5241c,1.30),('turn',0xe08a2a,1.12),('rev',0xeceae2,.94))]; s.lamp('tail',0xb5241c,(sd*1.0,2.88,zr+.06),(.12,.05,.05))
    m.col(0x26272b); s.bumper(zf-.02,.50,1.20,.22,.10,.13,1,0x26272b); s.bumper(zr+.02,.52,1.20,.22,.08,.05,-1,0x26272b); s.plate(zf+.085,.52,1); s.plate(zr-.065,.54,-1); s.louvers(-.70,.70,.76,1.40,zr-.004,9,-1); s.paint(1); m.box((1.5,.28,4.4),(0,H+.12,-1.6),bevel=.10); m.box((1.3,.22,1.6),(0,H+.09,2.6),bevel=.08)
    # inside: floor, seats in rows, poles
    fl=.42; m.col(0x55585e); m.box((2*w-.12,.03,11.0),(0,fl,-.05)); m.col(0x2f6f8a); 
    for z in np.arange(-5.0,2.3,.78):
        for sd in(1,-1):
            if sd<0 and (-1.1<z<.9): continue
            for x in(.92,.50): yy=fl+(.35 if z<-1.4 else 0); m.box((.40,.06,.40),(sd*x,yy+.42,z),bevel=.02); m.push((sd*x,yy+.44,z-.20),(-.12,0,0)); m.box((.40,.56,.05),(0,.28,0),bevel=.02); m.pop()
            m.col(0x8d9094); m.box((.06,.40,.06),(sd*.71,fl+(.55 if z<-1.4 else .2),z)); m.col(0x2f6f8a)
    m.col(0x6a6d72); m.box((2*w-.14,.35,3.9),(0,fl+.17,-3.55)); m.col(0xe0b030); [m.tube([(x,fl,z),(x,2.72,z)],.017,n=6) for x,z in((-.55,3.5),(-.55,.75),(-.55,-.85),(.32,1.2),(-.32,-2.2),(.32,-3.6))]; [m.tube([(sd*.55,2.42,-5.2),(sd*.55,2.42,3.4)],.015,n=5) for sd in(1,-1)]; m.col(0xe9e7e0); m.box((2.1,.03,10.6),(0,2.86,-.2)); s.cockpit(5.08,1.32,.62,1.18,4.30,big=True,floor=3.86,x=.52); m.col(0x8d9094); m.box((.34,.90,.30),(-.35,.88,4.55),bevel=.03)
    s.wells(h,[fa,ra],ar,wr,.62); s.belly(-5.4,5.4,.36,1.0); s.mirrors(1.14,2.02,5.62,.20,.42,.16); s.wheel('f',1.12,fa,wr,.28,'steel',col=0xc8cacc); s.duals('r',1.13,ra,wr,.26,col=0xc8cacc)
@rig('schoolbus',paint=0xe8a417,title='School bus')
def schoolbus(s):
    m=s.m; w,H,y0=1.20,3.10,.72; z1,zr=3.42,-5.55; wr=.48; ar=.56; fa,ra=4.32,-2.60; h=Slab(m,[(zr,y0,.03),(z1,y0,.03),(z1,1.72,.05),(z1-.10,H-.12,.14),(z1-.30,H,.14),(zr+.12,H,.16)],w,.16,W=[(y0,w-.0),(H-.5,w),(H,w-.08)],bow=(.06,.06)); fd=[(3.24,y0-.02),(2.50,y0-.02),(2.50,2.70),(3.24,2.70)]; wins=[[(z,1.92),(z+.70,1.92),(z+.70,2.62),(z,2.62)] for z in np.arange(-5.32,2.0,.78)]
    for sd in(1,-1):
        q=h.poly.difference(Polygon(archp(ra,wr,ar)).buffer(0)); q=q.difference(Polygon(fd).buffer(0)) if sd<0 else q; ww=wins+([[(2.52,1.92),(3.18,1.92),(3.12,2.62),(2.52,2.62)]] if sd>0 else []); s.paint(); [h.sidep(list(g.exterior.coords)[:-1],[x for x in ww if g.contains(Point(Polygon(x).centroid))],both=False,side=sd) for g in ([q] if q.geom_type=='Polygon' else q.geoms) if g.area>.003]; [h.pane(x,both=False,side=sd,trim=0x17181b) for x in ww]; m.col(0x17181b); [h.sidep([(z,2.265),(z+.66,2.265),(z+.66,2.285),(z,2.285)],both=False,side=sd,lift=.004,rim=0) for z in np.arange(-5.30,2.0,.78)]
        for y in(1.02,1.42,1.80): p=Polygon([(zr+.12,y-.045),((2.42 if sd<0 else z1-.06),y-.045),((2.42 if sd<0 else z1-.06),y+.045),(zr+.12,y+.045)]).difference(Polygon(archp(ra,wr,ar)).buffer(0)); [h.sidep(list(g.exterior.coords)[:-1],both=False,side=sd,lift=.022,rim=.024) for g in ([p] if p.geom_type=='Polygon' else p.geoms) if g.area>.002]
        s.words('NORTHSIDE ROUTE 12' if 0 else 'SCHOOL DISTRICT',(sd*(w+.008),1.60,-1.4),.17,sd,'block',3.2,0x17181b)
    for i,(u,v) in enumerate(((2.875,3.23),(2.51,2.865))): m.part('door_f'+str(i),(-(w-.03),1.6,v if i==0 else u)); m.col(0x17181b); q=[(u,y0),(v,y0),(v,2.68),(u,2.68)]; ww=[(u+.05,1.0),(v-.05,1.0),(v-.05,2.60),(u+.05,2.60)]; h.sidep(q,[ww],both=False,side=-1,lift=-.012,rim=.03); m.col((.30,.40,.46),GLASS); h.sidep(ww,both=False,side=-1,lift=-.025,rim=0); m.body()
    a=[h.at(i) for i in range(6)]; ws=box_(h,a[2]+.06,a[3]-.16,1.02,1.0,.07); s.paint(); bg=box_(h,h.s_(y=2.62,front=False),h.s_(y=1.92,front=False),.42,.42,.05); h.run(a[1]+.01,h.s_(y=y0+.04,front=False),[ws,bg]); h.pane(ws,'strip',(.34,.45,.50),trim=0x17181b); h.pane(bg,'strip'); m.col(0x17181b); h.on([(a[2]+.06,-.02),(a[3]-.16,-.02),(a[3]-.16,.02),(a[2]+.06,.02)],lift=.005,rim=.01)
    # the nose
    zf=5.42; n=Slab(m,[(3.36,.70,.03),(zf-.06,.70,.05),(zf,.86,.05),(zf-.02,1.52,.12),(zf-.22,1.66,.10),(3.36,1.84,.03)],1.0,.12,W=[(.70,1.10),(1.05,1.10),(1.20,.92),(1.84,.90)],bow=(.10,0)); s.paint(); n.sides([archp(fa,wr,ar)]); m.part('hood',(0,1.2,zf)); n.run(n.s_(y=.98),n.at(5)-.02); m.body(); s.paint(); n.run(n.s_(y=.74),n.s_(y=.98)-.005); s.louvers(-.42,.42,.98,1.44,zf+.010,7,1,0x9a9da0); [ (s.round('head',0xeff1ea,(sd*.68,1.10,zf-.02),.10,.04,1,0x2a2b2f,18),s.lamp('turn',0xe08a2a,(sd*.68,1.32,zf-.02),(.16,.07,.05))) for sd in(1,-1)]; s.flare(n,fa,wr,ar,.06); s.bumper(zf+.0,.66,1.14,.26,.12,.12,1,0x17181b); s.plate(zf+.125,.66,1); s.bumper(zr+.02,.66,1.14,.26,.08,.05,-1,0x17181b); s.plate(zr-.066,.90,-1,.62)
    for f,z in((1,z1-.075),(-1,zr+.035)):      # the word, and the lamps that stop traffic
        s.words('SCHOOL BUS',(0,H-.215,z+f*.028),.20,front=f,face='block',max=1.35,col=0x17181b); m.col(0x17181b); [m.box((.40,.20,.03),(sd*.92,H-.24,z+f*.006),bevel=.02) for sd in(1,-1)]; [ (s.round('red',0xd0302a,(sd*1.02,H-.24,z+f*.02),.072,.02,f),s.round('amber',0xf0a020,(sd*.83,H-.24,z+f*.02),.072,.02,f)) for sd in(1,-1)]
    [ (s.round('tail',0xb5241c,(sd*.92,1.60,zr+.01),.085,.03,-1,0x17181b),s.round('turn',0xe08a2a,(sd*.70,1.60,zr+.01),.075,.03,-1,0x17181b)) for sd in(1,-1)]; m.col(0x17181b); m.box((.96,1.78,.006),(0,1.72,zr+.002)); s.paint(); m.part('back',(-.46,1.7,zr)); m.box((.92,1.10,.03),(0,1.38,zr-.006),bevel=.008); m.col(0x17181b); m.box((.20,.03,.03),(.26,1.42,zr-.03)); m.body()
    m.part('stop',(w+.01,1.66,2.36)); m.col(0xc42a24); m.push((w+.035,1.66,2.10),(0,math.pi/2,0)); m.cyl(.23,.02,(0,0,-.01),r=(math.pi/2,0,0),n=8,a0=math.pi/8); m.col(0xf2f0ea); say(m,'STOP',(0,0,.014),.13,'road'); m.pop(); m.body(); m.col(0x17181b); m.tube([(.95,.75,zf+.08),(1.15,1.75,zf+.28),(-.2,1.75,zf+.30)],.012,n=5) if 0 else None
    fl=.98; m.col(0x3a3c40); m.box((2*w-.12,.03,zr*-1+3.3),(0,fl,-1.1)); m.col(0x3a4a5c)
    for z in np.arange(-5.0,2.0,.80):
        for x in(.72,-.72): m.box((.92,.12,.40),(x,fl+.42,z),bevel=.03); m.push((x,fl+.46,z-.20),(-.10,0,0)); m.box((.92,.64,.10),(0,.32,0),bevel=.03); m.pop()
    s.cockpit(3.30,1.80,1.0,1.10,2.50,big=True,floor=2.2,x=.55); s.wells(n,[fa],ar,wr,.5); s.wells(h,[ra],ar,wr,.62); s.belly(-5.3,5.2,.74,.8); s.mirrors(1.12,1.90,4.10,.18,.34,.16) if 0 else None; m.col(0x17181b)
    for sd in(1,-1): m.tube([(sd*.85,1.60,4.9),(sd*1.24,1.95,4.95),(sd*1.24,1.60,4.9)],.012,n=5); m.box((.20,.30,.06),(sd*1.28,1.86,4.93),bevel=.02); m.col((.42,.52,.58)); m.quad((sd*1.28-.09,1.73,4.898),(sd*1.28+.09,1.73,4.898),(sd*1.28+.09,1.99,4.898),(sd*1.28-.09,1.99,4.898),flip=True); m.col(0x17181b)
    s.wheel('f',1.0,fa,wr,.27,'steel',col=0xe8a417); s.duals('r',1.04,ra,wr,.26,col=0xe8a417); m.col(0xeceae2); m.box((.7,.05,.9),(0,H+.02,-.5),bevel=.02); m.box((.7,.05,.7),(0,H+.02,-3.6),bevel=.02)
@rig('semi',paint=0x8c1f26,title='Semi')
def semi(s):
    m=s.m; wr=.52; ar=.60; fa=2.62; r1,r2=-1.55,-2.90; zf=3.72; w=1.20; H=2.90; z0,z1=.10,2.02
    c=Slab(m,[(z0-1.25,1.02,.03),(1.66,1.02,.03),(1.66,1.90,.05),(1.42,2.82,.14),(.70,3.52,.30),(z0-1.25,3.72,.12)],w,.10,W=[(1.02,w-.01),(2.85,w-.02),(3.72,w-.16)],bow=(.10,0)); d=[(1.52,1.10),(.62,1.10),(.62,2.76),(1.26,2.76),(1.52,1.98)]; wi=[(.71,1.96),(1.42,1.96),(1.21,2.66),(.71,2.66)]; sw=[rr(-.95,-.20,2.20,2.66,.05)]
    s.paint(); c.sides([d],sw); [c.pane(q) for q in sw]; s.door(c,'door_f',d,wi); a=[c.at(i) for i in range(6)]; ws=box_(c,a[2]+.05,a[3]-.05,1.04,1.02,.06); s.paint(); c.run(a[1]+.01,c.s_(y=1.06,front=False),[ws]); c.pane(ws,'strip',(.34,.45,.50),trim=0x17181b); m.col(0x17181b); c.on([(a[2]+.05,-.02),(a[3]-.05,-.02),(a[3]-.05,.02),(a[2]+.05,.02)],lift=.005,rim=.01); s.paint(); m.push((0,2.86,1.50),(.35,0,0)); m.box((2.16,.03,.34),(0,0,.05),bevel=.01); m.pop()
    # hood and fenders
    n=Slab(m,[(1.60,.86,.03),(zf-.14,.86,.05),(zf-.02,1.02,.06),(zf-.06,1.72,.10),(zf-.24,1.86,.10),(1.60,2.06,.03)],.98,.12,W=[(.86,1.16),(1.20,1.16),(1.34,.92),(1.60,.78),(2.06,.74)],bow=(.22,0)); m.part('hood',(0,.95,zf)); s.paint(); n.sides([archp(fa,wr,ar)]); n.run(n.s_(y=.90),n.at(5)-.02); s.chr(); q=box_(n,n.s_(y=.98),n.s_(y=1.60),.50,.46,.05); n.on(q,lift=.014,rim=.03); m.col(0x17181b); n.on(inset(q,.045),lift=.026,rim=0); s.chr(); k0,k1=n.s_(y=1.03),n.s_(y=1.56); [n.on(n.flat(y-.012,y+.012,-.44,.44,.006),lift=.044,rim=.016) for y in np.linspace(k0+.03,k1-.03,7)]
    for sd in(1,-1): n.light([(n.s_(y=1.02),.70),(n.s_(y=1.02),1.0),(n.s_(y=1.20),.98),(n.s_(y=1.22),.70)],sd,0xe9eef0,'head'); n.light([(n.s_(y=1.02),1.03),(n.s_(y=1.02),1.10),(n.s_(y=1.18),1.08),(n.s_(y=1.20),1.01)],sd,0xe08a2a,'turn',edge=.006)
    m.body(); s.flare(n,fa,wr,ar,.05,0x26272b); s.chr(); m.loft([[(x,y,zf+.16-.20*(abs(x)/1.18)**2.2-(.06 if y<.6 else 0)) for y in(.46,.86)]+[(x,y,zf-.10-.20*(abs(x)/1.18)**2.2) for y in(.86,.46)] for x in np.linspace(-1.18,1.18,9)]); [s.round('fog',0xeceadc,(sd*.86,.66,zf+.075),.05,.03,1,0x2a2b2f) for sd in(1,-1)]; s.plate(zf+.172,.66,1)
    # stacks, tanks, steps, frame, fifth wheel
    s.chr(); [m.cyl(.085,2.75,(sd*1.16,1.20,-1.32),n=12) for sd in(1,-1)]; m.col(0x8d9094); [m.cyl(.115,1.0,(sd*1.16,1.70,-1.32),n=12,bevel=.01) for sd in(1,-1)]; s.chr(); [m.push((sd*.98,.78,-.20)) and (m.cyl(.32,1.35,(0,0,-.68),r=(math.pi/2,0,0),n=16,bevel=.05),m.pop()) for sd in(1,-1)]; m.col(0x2a2b2f); [m.box((.05,.68,.06),(sd*1.0,.78,z)) for sd in(1,-1) for z in(-.6,.15)]; m.col(0x7a7d82); [m.box((.34,.04,.56),(sd*1.02,y,1.10),bevel=.01) for sd in(1,-1) for y in(.58,.90)]; [m.box((.03,.36,.56),(sd*.87,.74,1.10)) for sd in(1,-1)]; m.col(0x1d1e22,ao=.4); [m.box((.10,.26,6.6),(sd*.42,.86,.10)) for sd in(1,-1)]; m.box((1.1,.08,.9),(0,1.06,-2.22),bevel=.02); m.col(0x3a3c40); m.lathe([(.05,0),(.46,0),(.48,.03),(.46,.07),(.05,.07)],20,(0,1.12,-2.22)); m.col(0x17181b); m.box((.12,.02,.55),(0,1.196,-2.46)); m.box((2.1,.03,.7),(0,1.04,-1.32)); [m.box((.50,.03,2.55),(sd*.99,1.18,-2.22),bevel=.02) for sd in(1,-1)] if 0 else None
    m.col(0x17181b); [m.push((sd*.99,wr,z)) and (m.loft([[(x*.27,(wr+.10)*math.sin(t),(wr+.10)*math.cos(t)) for x in(-1,1)]+[(x*.27,(wr+.085)*math.sin(t),(wr+.085)*math.cos(t)) for x in(1,-1)] for t in np.linspace(.55,math.pi-.55,8)]),m.pop()) for sd in(1,-1) for z in(r1,r2)]; m.box((2.3,.09,.10),(0,.92,-3.60)); [m.box((.55,.62,.012),(sd*.95,.62,-3.66),bevel=.0) for sd in(1,-1)]; [s.lamp('tail',0xb5241c,(sd*.95,.98,-3.66),(.18,.09,.03)) for sd in(1,-1)]; s.plate(-3.665,.92,-1); [s.lamp('turn',0xe08a2a,(q,3.60,.86),(.12,.05,.08)) for q in(-.8,-.4,0,.4,.8)]
    s.cockpit(1.58,1.92,1.16,1.10,.80,big=True,floor=-1.1,x=.52); m.col(0x6a4a3a); m.box((2.1,.30,.90),(0,1.62,-.62),bevel=.06); m.col(0xb8b2a4); m.box((2.2,.02,2.5),(0,3.0,.2)) if 0 else None
    for sd in(1,-1): m.col(0x17181b); m.tube([(sd*1.18,2.62,1.36),(sd*1.44,2.62,1.48),(sd*1.44,1.92,1.48),(sd*1.18,1.92,1.44)],.014,n=5); s.chr(); m.box((.20,.56,.06),(sd*1.45,2.27,1.48),bevel=.02); m.col((.42,.52,.58)); m.quad((sd*1.45-.085,2.03,1.448),(sd*1.45+.085,2.03,1.448),(sd*1.45+.085,2.51,1.448),(sd*1.45-.085,2.51,1.448),flip=True)
    s.wells(n,[fa],ar,wr,.45); s.wheel('f',1.02,fa,wr,.28,'steel',col=silver); s.duals('r',1.10,r1,wr,.27,col=silver); s.duals('2',1.10,r2,wr,.27,col=silver); m.meta['hitch']=[0,1.19,-2.22]
@rig('trailer',paint=0xe9e7e0,title='Box trailer')
def trailer(s,L=12.6,words=8.6):
    m=s.m; z1,z0=L/2,-L/2; x=1.28; y0,y1=1.20,4.02; wr=.50; s.paint(); m.ao=.06; m.box((2*x,y1-y0,L),(0,(y0+y1)/2,0),bevel=.03); s.sil(); [m.box((.05,.10,L-.02),(sd*(x-.0),y,0),bevel=.012) for sd in(1,-1) for y in(y0+.04,y1-.04)]; [m.box((.05,y1-y0,.08),(sd*(x-.0),(y0+y1)/2,z),bevel=.012) for sd in(1,-1) for z in(z0+.04,z1-.04)]; m.col(0xcfcdc6); [m.box((.012,y1-y0-.22,.03),(sd*(x+.001),(y0+y1)/2,z)) for sd in(1,-1) for z in np.arange(z0+.6,z1-.3,.6)]
    [s.words('RIO GRANDE FREIGHT',(sd*(x+.014),2.85,0),.72,sd,'slab',words,0x1d4a7a) for sd in(1,-1)]; [ (m.col(0xd87a2a),m.box((.012,.10,words),(sd*(x+.004),2.30,0))) for sd in(1,-1)]
    m.col(0x9a9da1); 
    for sd in(1,-1): m.part('back_'+('l' if sd>0 else 'r'),(sd*1.24,2.6,z0)); s.paint(); m.box((1.20,2.66,.05),(sd*.61,2.62,z0-.02),bevel=.01); s.sil(); [m.box((.03,2.6,.03),(sd*q,2.62,z0-.06)) for q in(.22,.80)]; [m.box((.16,.04,.04),(sd*q+.05,2.0,z0-.075)) for q in(.22,.80)]; m.body()
    m.col(0x1d1e22,ao=.5); [m.box((.10,.20,L-.6),(sd*.45,y0-.10,0)) for sd in(1,-1)]; [m.box((2.4,.08,.08),(0,y0-.04,z)) for z in np.arange(z0+.3,z1,1.1)]; [m.box((.09,1.02,.09),(sd*.62,.62,z1-2.6),bevel=.01) for sd in(1,-1)]; [m.box((.22,.03,.22),(sd*.62,.115,z1-2.6)) for sd in(1,-1)]; m.box((1.3,.07,.07),(0,.72,z1-2.6)); m.box((1.9,.09,.09),(0,.50,z0+.05)); [m.box((.07,.66,.07),(sd*.55,.82,z0+.05)) for sd in(1,-1)]; [m.box((.58,.62,.012),(sd*.95,.58,z0+.55)) for sd in(1,-1)]; m.col(0xd8d6ce); [m.quad((sd*1.18,.42,-L/2+3.2),(sd*1.18,.42,L/2-3.9),(sd*1.18,1.16,L/2-3.5),(sd*1.18,1.16,-L/2+3.2),flip=sd>0) for sd in(1,-1)]; [m.quad((sd*1.17,.42,-L/2+3.2),(sd*1.17,.42,L/2-3.9),(sd*1.17,1.16,L/2-3.5),(sd*1.17,1.16,-L/2+3.2),flip=sd<0) for sd in(1,-1)]
    for q in(-1.05,-.12,0,.12,1.05): s.lamp('tail',0xb5241c,(q,y1-.04,z0-.02),(.10,.05,.04))
    [s.lamp('tail',0xb5241c,(sd*1.0,y0-.02,z0-.01),(.26,.10,.04)) for sd in(1,-1)]; s.plate(z0-.0,.72,-1); s.duals('a',1.10,z0+1.45,wr,.27,col=silver); s.duals('b',1.10,z0+2.75,wr,.27,col=silver); m.meta['pin']=[0,1.19,z1-1.0]
@rig('trailer_short',paint=0xe9e7e0,title='Short box trailer')
def trailer_short(s): trailer(s,8.8,6.4)
@rig('rv',paint=0xf0ece0,two=0x8a5a34,title='Motorhome')
def rv(s):
    m=s.m; zf=3.75; wr=.41; h=vancab(s,1.70,zf,1.02,2.18,.54,.04,wr,2.76); x=1.18; W=None; z0=-3.85; b=Slab(m,[(z0,.62,.04),(1.66,.62,.04),(1.66,2.12,.06),(2.62,2.34,.22),(2.72,3.02,.22),(z0+.02,3.10,.12)],x,.08); ra=-1.75; ar=.48; wn=[rr(-3.45,-2.55,1.55,2.25,.09),rr(-1.35,.05,1.55,2.25,.09),rr(1.10,2.30,2.44,2.84,.09)]; dr=rr(.32,.98,.78,2.62,.06)
    for sd in(1,-1):
        q=b.poly.difference(Polygon(archp(ra,wr,ar)).buffer(0)); q=q.difference(Polygon(dr)) if sd<0 else q; s.paint(); [b.sidep(list(g.exterior.coords)[:-1],wn,both=False,side=sd) for g in [q]]; [b.pane(p,both=False,side=sd,trim=0x17181b) for p in wn]
        for lo,hi,z in((lambda t:.86+.20*ss(-2.4,1.5,t),lambda t:1.16+.62*ss(-2.0,2.2,t)**1.5,1),(lambda t:1.21+.66*ss(-2.0,2.2,t)**1.5,lambda t:1.27+.72*ss(-2.0,2.2,t)**1.5,None)):
            g=np.linspace(z0+.08,1.60,36); p=Polygon([(t,float(lo(t))) for t in g]+[(t,float(hi(t))) for t in g[::-1]]).difference(Polygon(archp(ra,wr,ar)).buffer(.01)); 
            for c in wn+([dr] if sd<0 else []): p=p.difference(Polygon(c).buffer(.035))
            (s.paint(1) if z else m.col(0xc98a3a)); [b.sidep(list(q_.exterior.coords)[:-1],both=False,side=sd,lift=.004,rim=0) for q_ in ([p] if p.geom_type=='Polygon' else p.geoms) if q_.area>.004]
    m.part('door_b',(-(x-.02),1.7,.98)); s.paint(); wd=rr(.44,.86,1.72,2.40,.07); b.sidep(inset(dr,.006),[wd],both=False,side=-1,rim=.03); b.pane(wd,both=False,side=-1); m.col(0x17181b); m.box((.03,.14,.05),(-(x+.01),1.55,.41),bevel=.008); m.body(); a=[b.at(i) for i in range(6)]; fw=box_(b,a[3]+.18,a[4]-.16,.72,.72,.08); s.paint(); b.run(a[1]+.01,b.s_(y=.66,front=False),[fw,box_(b,b.s_(y=2.5,front=False),b.s_(y=1.75,front=False),.62,.62,.08)]); b.pane(fw,'strip'); b.pane(box_(b,b.s_(y=2.5,front=False),b.s_(y=1.75,front=False),.62,.62,.08),'strip')
    [s.words('TUMBLEWEED',(sd*(x+.008),2.72,-.9),.24,sd,'script',2.4,0x8a5a34) for sd in(1,-1)]; s.words('TUMBLEWEED',(0,2.68,z0-.012),.18,front=-1,face='script',max=1.6,col=0x8a5a34); [ (s.lamp('tail',0xb5241c,(sd*.98,1.14,z0-.01),(.16,.22,.04)),s.lamp('rev',0xeceae2,(sd*.98,.94,z0-.01),(.16,.10,.04)),s.lamp('tail',0xb5241c,(sd*.98,2.98,z0-.0),(.10,.05,.04))) for sd in(1,-1)]
    m.col(0xe9e6dc); m.box((.72,.30,1.0),(0,3.24,-.9),bevel=.08); m.box((.5,.10,.5),(0,3.15,-2.7),bevel=.03); m.box((.5,.10,.5),(0,3.15,1.0),bevel=.03); s.sil(); [m.tube([(q,.9,z0-.10),(q,3.12,z0-.10),(q,3.2,z0+.1)],.014,n=6) for q in(.70,1.02)]; [m.tube([(.70,y,z0-.10),(1.02,y,z0-.10)],.012,n=5) for y in np.arange(1.0,3.1,.30)]; m.part('awning',(-(x+.05),2.84,-.6)); m.col(0xd8d4c8); m.cyl(.055,3.6,(-(x+.05),2.84,-2.4),r=(math.pi/2,0,0),n=10); m.body(); m.col(0x26272b); s.bumper(z0,.60,1.12,.18,.10,.0,-1,0x2a2b2f); s.plate(z0-.115,.60,-1); m.push((-.42,1.32,z0-.16),(0,math.pi/2,0)); wheel(m,.38,.22,'steel',0xe8e4d8); m.pop()
    m.col(0x7a5a3a); m.box((.6,.9,3.0),(.84,1.25,-1.6)); m.col(0xb09a78); m.box((2.2,.03,5.3),(0,.80,-1.1)); m.col(0x9a5a3a); m.box((.6,.4,1.6),(-.80,1.02,-2.6),bevel=.05); s.belly(z0+.2,3.5,.62,.8); s.wells(b,[ra],ar,wr,.6); s.mirrors(1.02,1.66,2.34,.18,.30,.12); s.wheel('f',.89,2.76,wr,.24,'steel',col=0xdcdad2); s.duals('r',.99,ra,wr,.22,col=0xdcdad2)
#--more--
def main(want):
    for n,lv in [(n,l) for n in (want or list(RIGS)) for l in(0,1)]:
        LITE[0]=lv; f,p,t,title,k=RIGS[n]; s=Rig(n); s.m.name+='~1' if lv else ''
        try: f(s,**k)
        except Exception as e: import traceback; print('FAIL',n,e); traceback.print_exc(limit=5); continue
        s.m.meta.update(paint=[dict(n='paint',c='#%06x'%p)]+([dict(n='second',c='#%06x'%t)] if t is not None else []),title=title,tone='#%06x'%p,axles=[round(z,3) for z,_ in s.ax],wr=round(s.ax[0][1],3) if s.ax else 0,**({'track':s.tr} if hasattr(s,'tr') else {})); s.m.bake(rays=48,reach=.6,strength=.60,floor=0); s.m.save(); LITE[0]=0
if __name__=='__main__': main(sys.argv[1:])
