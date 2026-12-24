# m_kit.py: the pieces that houses, shops and offices are put together from (art/shell.js sets them into the walls). Wall pieces: the wall's face is z = 0,
# the middle of the foot at the origin. meta st = how a piece may be stretched: x [width, half the part in the middle that stretches], y [height, kept below, kept above]
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from kit import *
T0=0; T1=1      # tint zones: 0 the trim's colour, 1 a second colour
def K(name,**meta): m=Model('kit_'+name+('~1' if LITE[0] else '')); m.meta=meta; m.smooth=32; return m
def done(m,**k): m.save(floor=k.pop('floor',None),**k)
# ---------- windows ----------
def pane(m,x0,x1,y0,y1,z=-.045): m.col(0x5b7d90,GLASS).quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z))
def frame(m,x0,x1,y0,y1,t,z0,z1,b=.006,k=1.):      # four bars round an opening
    m.tint(T0,k); m.slab(x0,x0+t,y0,y1,z0,z1,b,segs=1); m.slab(x1-t,x1,y0,y1,z0,z1,b,segs=1); m.slab(x0+t,x1-t,y1-t,y1,z0,z1,b,segs=1); m.slab(x0+t,x1-t,y0,y0+t,z0,z1,b,segs=1)
def sash(m,x0,x1,y0,y1,z,cols=1,rows=1,t=.045,mt=.018,top=None):
    frame(m,x0,x1,y0,y1,t,z-.02,z+.02,0); pane(m,x0+t,x1-t,y0+t,y1-t,z-.006); m.tint(T0,.98)
    a,b,c,d=x0+t,x1-t,y0+t,y1-t
    for i in range(1,cols): x=a+(b-a)*i/cols; m.slab(x-mt/2,x+mt/2,c,d,z-.012,z+.012)
    for j in range(1,rows): y=c+(d-c)*j/rows; m.slab(a,b,y-mt/2,y+mt/2,z-.012,z+.012)
def dh(name,w,h,up,lo,split=.5):
    m=K(name,st=dict(x=[w,w/2-.12],y=[h,.12,.12])); frame(m,-w/2,w/2,0,h,.045,-.10,.0); y=h*split; sash(m,-w/2+.045,w/2-.045,y-.02,h-.045,-.045,*up); sash(m,-w/2+.045,w/2-.045,.045,y+.02,-.075,*lo); done(m)
def windows_():
    dh('win_dh',.9,1.4,(1,1),(1,1)); dh('win_six',.9,1.4,(3,2),(3,2)); dh('win_craft',.8,1.4,(3,1),(1,1),.58); dh('win_tall',.85,1.95,(2,1),(2,1))
    m=K('win_pic',st=dict(x=[2.4,.45],y=[1.4,.12,.12])); frame(m,-1.2,1.2,0,1.4,.05,-.10,0)
    m.tint(T0); m.slab(-.70,-.64,.05,1.35,-.09,-.005,.004,segs=1); m.slab(.64,.70,.05,1.35,-.09,-.005,.004,segs=1); pane(m,-.64,.64,.05,1.35,-.05); sash(m,-1.15,-.70,.68,1.35,-.045); sash(m,-1.15,-.70,.05,.72,-.07); sash(m,.70,1.15,.68,1.35,-.045); sash(m,.70,1.15,.05,.72,-.07); done(m)
    m=K('win_slide',st=dict(x=[1.2,.5],y=[1.,.10,.10])); frame(m,-.6,.6,0,1.,.03,-.07,.0,.003); sash(m,-.57,.03,.03,.97,-.03,t=.028); sash(m,-.03,.57,.03,.97,-.055,t=.028); done(m)
    m=K('win_case',st=dict(x=[1.2,.5],y=[1.5,.12,.12])); frame(m,-.6,.6,0,1.5,.05,-.11,0)
    for s in(-1,1):
        a,b=(s*.55,s*.01) if s<0 else (.01,.55); a,b=min(a,b),max(a,b); frame(m,a,b,.05,1.45,.045,-.075,-.035); pane(m,a+.045,b-.045,.095,1.405,-.058); m.col(0x3a3c40)
        for i in range(-2,9):
            y=.095+i*.187
            for q in(1,-1):
                x0,x1=a+.045,b-.045; y0=y if q>0 else y+.42; dy=q*.42; t0=0; t1=1
                lo,hi=.095,1.405; ys=(y0,y0+dy); 
                f0=max(0,min(1,(lo-ys[0])/dy if dy>0 else (hi-ys[0])/dy)); f1=max(0,min(1,(hi-ys[0])/dy if dy>0 else (lo-ys[0])/dy))
                if f1-f0<.02: continue
                m.tube([(x0+(x1-x0)*f0,ys[0]+dy*f0,-.055),(x0+(x1-x0)*f1,ys[0]+dy*f1,-.055)],.0045,3,caps=False)
    done(m)
    m=K('win_fix',st=dict(x=[1.2,.5],y=[1.5,.10,.10])); frame(m,-.6,.6,0,1.5,.035,-.10,.0,.004); pane(m,-.565,.565,.035,1.465,-.06); done(m)
    m=K('win_arch',st=dict(x=[1.1,.0001],y=[2.,.4,.62])); w,h,r=1.1,2.,.55; y=h-r
    out=[(-w/2,0),(w/2,0)]+arc(0,y,r,0,math.pi,14); inn=[(-w/2+.05,.05),(w/2-.05,.05)]+arc(0,y,r-.05,0,math.pi,14); m.tint(T0).extrude(out,-.10,0,holes=[inn[::-1]]); m.col(0x5b7d90,GLASS).extrude(inn,-.052,-.050); m.tint(T0); m.slab(-.012,.012,.05,h-.05,-.065,-.035); m.slab(-w/2+.05,w/2-.05,y-.02,y+.02,-.07,-.03)
    for a in(.6,math.pi-.6): m.tube([(0,y,-.05),((r-.05)*math.cos(a),y+(r-.05)*math.sin(a),-.05)],.010,4,caps=False)
    m.slab(-w/2+.05,w/2-.05,.72,.75,-.065,-.035); done(m)
    m=K('win_round'); m.tint(T0).extrude(arc(0,.3,.3,0,TAU,22)[:-1],-.08,.03,holes=[arc(0,.3,.235,0,TAU,22)[:-1][::-1]],bevel=.006,segs=1); m.col(0x5b7d90,GLASS).extrude(arc(0,.3,.236,0,TAU,22)[:-1],-.04,-.038); m.tint(T0); m.slab(-.01,.01,.07,.53,-.05,-.02); m.slab(-.23,.23,.29,.31,-.05,-.02); done(m)
    m=K('win_shop',st=dict(x=[1.5,.65],y=[2.7,.3,.75])); frame(m,-.75,.75,0,2.7,.05,-.10,.0,.003); m.tint(T0); m.slab(-.70,.70,2.10,2.15,-.10,0); m.slab(-.7,.7,.05,.28,-.075,-.03); pane(m,-.70,.70,.28,2.10,-.055); pane(m,-.70,.70,2.15,2.65,-.055); done(m)
    m=K('win_rib',st=dict(x=[1.5,.65],y=[1.7,.2,.2])); m.tint(T0); m.slab(-.75,.75,0,.06,-.10,.02); m.slab(-.75,.75,1.64,1.7,-.10,.02); m.slab(-.025,.025,.06,1.64,-.10,.0); m.slab(-.75,-.73,.06,1.64,-.10,0); m.slab(.73,.75,.06,1.64,-.10,0); pane(m,-.73,-.025,.06,1.64,-.055); pane(m,.025,.73,.06,1.64,-.055); done(m)
# ---------- doors (leaf hinged at its left edge seen from outside: x from 0 to w; frame apart) ----------
def leaf(name,w,h,fn,**meta): m=K(name,leaf=1,st=dict(x=[w,0],y=[h,.0,.0]),**meta); fn(m,w,h); m.col(0xb8a060) if name!='door_shop' else m.col(0xb8bcc0); done(m)
def knob(m,x,y,z=.022,c=0xc8a858):
    for s in(1,-1): m.col(c).cyl(.026,.012,(x,y,z if s>0 else -z),n=10,r=(math.pi/2*s,0,0)); m.ball(.028,(x,y,s*(abs(z)+.045)),8,6)
def panels(m,x0,x1,y0,y1,cols,rows,z=.02,gap=.09,d=.010):
    W=(x1-x0-gap*(cols+1))/cols; H=[q*(y1-y0-gap*(len(rows)+1)) for q in rows]
    for s in(1,-1):
        for i in range(cols):
            y=y0+gap
            for q in H:
                a=x0+gap+i*(W+gap); P=[(a,y),(a+W,y),(a+W,y+q),(a,y+q)]; R=[]
                for o,zz in((0,z),(.012,z-d),(.034,z-d),(.052,z-.001)): R.append([(px+(o if k in(0,3) else -o),py+(o if k<2 else -o),s*zz) for k,(px,py) in enumerate(P)])
                m.loft(R,caps=False,flip=False) if False else None
                V=[p for r in R for p in r]; F=[(e*4+k,e*4+(k+1)%4,(e+1)*4+(k+1)%4,(e+1)*4+k) for e in range(3) for k in range(4)]+[(12,13,14,15)]; F=[f if s>0 else f[::-1] for f in F]; m.mesh(V,F,uv=[[(0,0)]*len(f) for f in F]); y+=q+gap
def doorslab(m,w,h,holes=[],t=.02): m.extrude([(0,0),(w,0),(w,h),(0,h)],-t,t,holes=[[(a,c),(a,d),(b,d),(b,c)] for a,b,c,d in holes] or None)
def grid(w,h,cols,rows,gap):      # where the panels lie, for cutting them out of the slab
    W=(w-gap*(cols+1))/cols; H=[q*(h-gap*(len(rows)+1)) for q in rows]; o=[]
    for i in range(cols):
        y=gap
        for q in H: a=gap+i*(W+gap); o.append((a,a+W,y,y+q)); y+=q+gap
    return o
def doors_():
    def panel(m,w,h): G=grid(w,h,2,(.36,.42,.22),.09); m.tint(T0); doorslab(m,w,h,G); m.tint(T0,.96); panels(m,0,w,0,h,2,(.36,.42,.22)); knob(m,w-.07,1.0); m.col(0xc8a858).cyl(.024,.02,(w-.07,1.16,.02),n=10,r=(math.pi/2,0,0))
    leaf('door_panel',.92,2.08,panel)
    def craft(m,w,h):
        G=[(.10,.32,.12,1.36),(.35,.57,.12,1.36),(.60,.82,.12,1.36)]; L=[(.10,.32,1.52,1.94),(.35,.57,1.52,1.94),(.60,.82,1.52,1.94)]; m.tint(T0); doorslab(m,w,h,G+L); m.tint(T0,.93)
        for a,b,c,d in G: m.slab(a,b,c,d,-.008,.008)
        for a,b,c,d in L: m.col(0x5b7d90,GLASS).slab(a,b,c,d,-.004,.004)
        m.tint(T0); m.slab(.05,w-.05,1.42,1.47,.02,.05,.006,segs=1); 
        for i in range(6): m.box((.05,.035,.03),(.12+i*.136,1.405,.033))
        knob(m,w-.05,1.0)
    leaf('door_craft',.92,2.08,craft)
    def vic(m,w,h):
        G=[(.12,.80,.14,.72)]; L=[(.14,.78,.92,1.90)]; m.tint(T0); doorslab(m,w,h,G+L); m.tint(T0,.95); m.slab(.12,.80,.14,.72,-.008,.008); m.slab(.20,.72,.22,.64,-.018,.018,.008,segs=1); m.col(0x5b7d90,GLASS).slab(.14,.78,.92,1.90,-.004,.004); m.tint(T1); frame_=[(.14,.92),(.78,.92),(.78,1.90),(.14,1.90)]
        for z in(.02,-.02): m.tint(T1).extrude([(.11,.89),(.81,.89),(.81,1.93),(.11,1.93)],min(z,z*1.6),max(z,z*1.6),holes=[frame_[::-1]])
        knob(m,w-.06,.98)
    leaf('door_vic',.92,2.3,vic)
    def plank(m,w,h):
        n=6
        for i in range(n): m.tint(T0,.86+.2*rnd(i,3).random()); m.slab(w*i/n+.002,w*(i+1)/n-.002,0,h,-.022,.022,.005,segs=1)
        m.col(0x2e2c2c)
        for y in(.35,h-.42):
            for z in(.024,-.024): m.extrude([(0,y-.035),(w*.72,y-.028),(w*.80,y),(w*.72,y+.028),(0,y+.035)],min(z,z*1.4),max(z,z*1.4)); 
            for i in range(5): m.ball(.012,(.06+i*.13,y,.036),6,4)
        m.tube([(w-.10+.05*math.cos(a),1.02+.05*math.sin(a),.05) for a in np.linspace(0,TAU,13)],.009,6,caps=False); m.col(0x2e2c2c).box((.05,.05,.03),(w-.10,1.08,.03))
    leaf('door_plank',.95,2.12,plank)
    def shop(m,w,h):
        m.tint(T0); doorslab(m,w,h,[(.055,w-.055,.20,h-.075)],.022); m.col(0x5b7d90,GLASS).slab(.055,w-.055,.20,h-.075,-.004,.004); m.col(0xb8bcc0)
        for z in(.06,-.06): m.tube([(w-.09,.95,z*.4),(w-.09,.95,z),(w-.09,1.35,z),(w-.09,1.35,z*.4)],.012,6); m.tube([(.06,1.02,-.05),(w-.06,1.02,-.05)],.014,6)
    leaf('door_shop',.95,2.15,shop)
    def steel(m,w,h): m.tint(T0); doorslab(m,w,h,[(w-.32,w-.16,1.30,1.86)],.022); m.col(0x5b7d90,GLASS).slab(w-.32,w-.16,1.30,1.86,-.005,.005); m.tint(T0,.9).slab(.04,w-.04,.03,.26,.022,.026); m.col(0x9a9ea2); [m.box((.14,.022,.03),(w-.11,1.0,s*.05),bevel=.006,segs=1) for s in(1,-1)]; [m.box((.05,.12,.012),(w-.06,1.0,s*.026)) for s in(1,-1)]
    leaf('door_steel',.95,2.12,steel)
    def screen(m,w,h): m.tint(T0); doorslab(m,w,h,[(.08,w-.08,.10,.78),(.08,w-.08,.90,h-.09)],.014); m.col(0x4a4e50); [m.slab(.08+i*(w-.16)/14-.0015,.08+i*(w-.16)/14+.0015,.10,h-.09,-.002,.002) for i in range(1,14)]; [m.slab(.08,w-.08,.10+j*.075,.103+j*.075,-.002,.002) for j in range(1,25)]
    leaf('door_screen',.92,2.08,screen)
    m=K('door_slide',st=dict(x=[1.9,.8],y=[2.1,.2,.2])); frame(m,-.95,.95,0,2.1,.05,-.10,0,.004); sash(m,-.90,.03,.05,2.05,-.04,t=.06); sash(m,-.03,.90,.05,2.05,-.07,t=.06); m.col(0xd0d2d2).box((.025,.22,.03),(-.03,1.0,-.005)); done(m)
    m=K('door_frame',st=dict(x=[.92,.40],y=[2.08,.2,.2])); m.tint(T0); m.slab(-.51,-.46,0,2.13,-.11,.012,.005,segs=1); m.slab(.46,.51,0,2.13,-.11,.012,.005,segs=1); m.slab(-.46,.46,2.08,2.13,-.11,.012,.005,segs=1); m.col(0x8a8278).slab(-.46,.46,0,.012,-.11,.03); done(m)
    # sidelight and a fan over a door
    m=K('fan',st=dict(x=[1.1,.0001])); r=.55; m.tint(T0).extrude([(-r,0),(r,0)]+arc(0,.04,r,0,math.pi,14),-.09,.0,holes=[([(-r+.05,.045),(r-.05,.045)]+arc(0,.045,r-.05,.02,math.pi-.02,14))[::-1]]); m.col(0x5b7d90,GLASS).extrude([(-r+.05,.045),(r-.05,.045)]+arc(0,.045,r-.05,.02,math.pi-.02,14),-.05,-.048); m.tint(T0)
    for a in(.5,1.05,math.pi/2,math.pi-1.05,math.pi-.5): m.tube([(0,.05,-.045),((r-.04)*math.cos(a),.045+(r-.04)*math.sin(a),-.045)],.009,4,caps=False)
    done(m)
# ---------- outside trim that is not a plain board ----------
def trims_():
    m=K('shutter',st=dict(x=[.36,.10],y=[1.4,.12,.12])); m.tint(T0); m.extrude([(-.18,0),(.18,0),(.18,1.4),(-.18,1.4)],0,.035,holes=[[(-.135,.06),(-.135,.66),(.135,.66),(.135,.06)],[(-.135,.74),(-.135,1.34),(.135,1.34),(.135,.74)]])
    for y0 in(.06,.74):
        for i in range(9): m.tint(T0,.92); m.box((.27,.052,.010),(0,y0+.033+i*.0667,.018),r=(-.62,0,0))
    done(m)
    m=K('hood',st=dict(x=[1.1,.42])); m.tint(T0); m.sweep([(0,0),(.055,.02),(.055,.05),(.09,.075),(.09,.105),(0,.125)][::-1],[(-.55,0,0),(.55,0,0)]) if False else None
    m.slab(-.55,.55,0,.05,0,.05,.006,segs=1); m.slab(-.59,.59,.05,.085,0,.09,.008,segs=1); m.tint(T0).extrude([(-.55,.085),(.55,.085),(0,.27)],0,.05,bevel=.006,segs=1); m.tint(T1).ball(.045,(0,.155,.05),10,6,(1,1,.5))
    for s in(-1,1): m.tint(T0).box((.07,.14,.05),(s*.50,-.05,.025),bevel=.012,segs=1)
    done(m)
    m=K('flowerbox',st=dict(x=[1.0,.3])); m.tint(T0).box((1.0,.17,.19),(0,.085,.105),bevel=.01,segs=1,taper=(1.03,1.15)); r=rnd('fb')
    for i in range(16): x=-.45+.06*i; m.col(rgb((0x4a7a34,0x5c8c3c,0x3e6a2e)[i%3])).ball(r.uniform(.055,.08),(x,.19+r.uniform(0,.04),.10+r.uniform(-.04,.06)),5,3,(1,.8,1))
    for i in range(20): x=-.47+.049*i; m.col((0xd8304a,0xf0c8d0,0xe8a020,0xd85a8a)[i%4]).ball(r.uniform(.024,.036),(x,.245+r.uniform(-.05,.05),.13+r.uniform(-.05,.10)),4,3)
    done(m)
    m=K('vent_gable'); m.tint(T0).extrude([(-.30,0),(.30,0),(.30,.42),(0,.66),(-.30,.42)],0,.03,holes=[[(-.24,.05),(-.24,.40),(0,.59),(.24,.40),(.24,.05)]])
    for i in range(8): y=.06+i*.065; w=.24 if y<.38 else .24*(1-(y-.38)/.23); m.tint(T0,.8).box((w*2,.055,.01),(0,y+.02,.014),r=(-.7,0,0))
    done(m)
    m=K('vent_round'); m.tint(T0).extrude(arc(0,.28,.28,0,TAU,20)[:-1],0,.035,holes=[arc(0,.28,.22,0,TAU,20)[:-1][::-1]]); 
    for i in range(7): y=.09+i*.062; h=math.sqrt(max(0,.22**2-(y-.27)**2)); m.tint(T0,.8).box((h*2,.05,.01),(0,y,.014),r=(-.7,0,0))
    done(m)
    m=K('quoin'); done_=0
# ---------- porches ----------
def porch_():
    def P(name,fn,h=2.4,kb=.3,kt=.3): m=K(name,st=dict(y=[h,kb,kt])); fn(m,h); done(m)
    def turn(m,h): m.tint(T0); m.box((.13,.62,.13),(0,.31,0),bevel=.008,segs=1); prof=[(.045,.62),(.062,.66),(.040,.70),(.058,.80),(.064,1.0),(.050,1.45),(.040,1.62),(.060,1.68),(.040,1.72)]; m.lathe(prof,12); m.box((.13,h-1.72,.13),(0,(h+1.72)/2,0),bevel=.008,segs=1)
    P('col_turn',turn,2.4,.62,.68)
    def craft(m,h):
        m.surf('brick',0x9c5a46); m.box((.56,.95,.56),(0,.475,0)); m.col(0xd8d0c0).box((.66,.08,.66),(0,.99,0),bevel=.015,segs=1); m.tint(T0); m.loft([[(s*x,y,t*x) for s,t in((-1,-1),(1,-1),(1,1),(-1,1))] for x,y in((.19,1.03),(.125,h-.10))]); m.box((.36,.05,.36),(0,h-.085,0),bevel=.008,segs=1); m.box((.42,.06,.42),(0,h-.03,0),bevel=.008,segs=1); m.box((.42,.05,.42),(0,1.055,0),bevel=.008,segs=1)
    P('col_craft',craft,2.4,1.1,.15)
    def sq(m,h): m.tint(T0); m.box((.16,h,.16),(0,h/2,0),bevel=.006,segs=1); m.box((.23,.20,.23),(0,.10,0),bevel=.01,segs=1); m.box((.21,.05,.21),(0,h-.13,0),bevel=.006,segs=1); m.box((.25,.09,.25),(0,h-.045,0),bevel=.01,segs=1)
    P('col_sq',sq,2.4,.25,.25)
    def dor(m,h): m.tint(T0); m.box((.36,.08,.36),(0,.04,0),bevel=.008,segs=1); m.lathe([(.165,.08),(.175,.11),(.165,.15),(.142,.17),(.142,.22),(.136,h*.4),(.118,h-.24),(.118,h-.20),(.132,h-.18),(.122,h-.16),(.16,h-.09)],18,smooth_=0) if False else m.lathe([(.165,.08),(.175,.11),(.165,.15),(.142,.17),(.142,.22),(.136,h*.4),(.118,h-.24),(.118,h-.20),(.132,h-.18),(.122,h-.16),(.16,h-.09)],18); m.box((.36,.09,.36),(0,h-.045,0),bevel=.008,segs=1)
    P('col_round',dor,2.6,.3,.3)
    def iron(m,h):
        m.tint(T0)
        for s in(-1,1): m.box((.022,h,.022),(s*.14,h/2,0))
        for i in range(int(h/.40)):
            y=.10+i*.40
            for s in(-1,1): m.tube([(s*(.13-.12*math.sin(t*math.pi)),y+.40*t,0) for t in np.linspace(0,1,5)],.009,3,caps=False); m.ball(.024,(s*.055,y+.10,0),4,3)
        m.box((.34,.03,.07),(0,.015,0)); m.box((.34,.03,.07),(0,h-.015,0))
    P('col_iron',iron,2.4,.1,.1)
    def stone(m,h): m.surf('limestone',0xe2d6bc); m.box((.60,h-.12,.60),(0,(h-.12)/2,0)); m.col(0xe6dcc6).box((.70,.12,.70),(0,h-.06,0),bevel=.02,segs=1); m.box((.70,.14,.70),(0,.07,0),bevel=.02,segs=1)
    P('col_stone',stone,2.8,.3,.3)
    def stuc(m,h): m.surf('stucco'); m.zone=T0; m.C=rgb((.5,)*3); m.box((.42,h,.42),(0,h/2,0),bevel=.03); m.box((.54,.10,.54),(0,h-.05,0),bevel=.02); m.box((.54,.14,.54),(0,.07,0),bevel=.02)
    P('col_stucco',stuc,2.6,.3,.3)
    def pipe(m,h): m.tint(T0); m.cyl(.045,h,n=10); m.cyl(.09,.015,n=12); m.cyl(.09,.015,(0,h-.015,0),n=12)
    P('col_pipe',pipe,2.6,.1,.1)
    def rail(name,fn): m=K(name,st=dict(x=[1.,0]),rep=1); fn(m); done(m)
    def r1(m): m.tint(T0); m.box((1,.05,.09),(0,.88,0),bevel=.01,segs=1); m.box((1,.05,.05),(0,.12,0)); [m.box((.032,.72,.032),(-.5+(i+.5)/8,.50,0)) for i in range(8)]
    rail('rail_wood',r1)
    def r2(m):
        m.tint(T0); m.box((1,.05,.10),(0,.88,0),bevel=.012,segs=1); m.box((1,.05,.06),(0,.12,0))
        for i in range(7): x=-.5+(i+.5)/7; m.lathe([(.016,.145),(.026,.22),(.012,.29),(.028,.46),(.011,.68),(.016,.855)],5,(x,0,0),caps=False)
    rail('rail_vic',r2)
    def r3(m): m.tint(T0); m.box((1,.022,.04),(0,.92,0)); m.box((1,.018,.018),(0,.10,0)); [m.box((.014,.82,.014),(-.5+(i+.5)/9,.51,0)) for i in range(9)]; m.tube([(-.055+.055*math.cos(a),.52+.14*math.sin(a),0) for a in np.linspace(0,TAU,13)],.007,5,caps=False)
    rail('rail_iron',r3)
    def r4(m): m.tint(T0); m.box((1,.06,.12),(0,.86,0),bevel=.01,segs=1); m.box((1,.06,.06),(0,.14,0)); [m.box((.09,.66,.03),(-.5+(i+.5)/5,.50,0)) for i in range(5)]
    rail('rail_craft',r4)
    def fr(m): m.tint(T0); m.box((1,.04,.05),(0,.02,0)); m.box((1,.04,.05),(0,.28,0)); [m.lathe([(.010,.04),(.020,.10),(.026,.15),(.020,.20),(.010,.26)],6,(-.5+(i+.5)/9,0,0),caps=False) for i in range(9)]
    rail('frieze',fr)
    m=K('bracket_vic'); m.tint(T0); m.extrude([(0,0),(.045,0),(.05,-.12),(.10,-.20),(.20,-.235),(.30,-.22),(.40,-.10),(.46,-.045),(.46,0)][::-1],-.02,.02,holes=[[(q[0],q[1]) for q in arc(.18,-.10,.05,0,TAU,10)[:-1]]]) ; m.push((0,0,0)); m.pop(); done(m)
    m=K('bracket_knee'); m.tint(T0); m.box((.09,.09,.56),(0,-.045,.28),bevel=.006,segs=1); m.box((.09,.56,.09),(0,-.28,.045),bevel=.006,segs=1); m.box((.075,.075,.62),(0,-.27,.26),r=(-math.pi/4*1.02,0,0),bevel=.004,segs=1); done(m)
    m=K('step_wood',st=dict(x=[1.2,0]),rise=.15); m.surf('deck'); [m.box((1.2,.035,.29),(0,-.018,.145+0*i)) for i in range(1)]; m.tint(T0,.8); m.box((1.2,.115,.02),(0,-.092,.01)); done(m)
    m=K('step_conc',st=dict(x=[1.2,0]),rise=.15); m.surf('concrete',0xd0cabc); m.box((1.2,.15,.30),(0,-.075,.15),bevel=.012,segs=1); done(m)
    m=K('awn_canvas',st=dict(x=[1.,0]),rep=1); n=4
    for i in range(n):
        x0,x1=-.5+i/n,-.5+(i+1)/n; m.tint(T0 if i%2==0 else T1); m.mesh([(x0,.75,0),(x1,.75,0),(x1,.10,.85),(x0,.10,.85)],[(3,2,1,0)],uv=[[(0,0)]*4]); m.mesh([(x0,.745,0),(x1,.745,0),(x1,.095,.85),(x0,.095,.85)],[(0,1,2,3)],uv=[[(0,0)]*4]); xs=np.linspace(x0,x1,5); V=[(x,.10,.85) for x in xs]+[(x,-.09-.045*math.sin((x-x0)*n*math.pi),.86) for x in xs]
        m.mesh(V,[(k,5+k,6+k,1+k) for k in range(4)],uv=[[(0,0)]*4]*4); m.mesh([(a,b,c-.004) for a,b,c in V],[(1+k,6+k,5+k,k) for k in range(4)],uv=[[(0,0)]*4]*4)
    done(m)
    m=K('awn_metal',st=dict(x=[1.,0]),rep=1); m.surf('seam'); m.zone=T0; m.C=rgb((.5,)*3); m.mesh([(-.5,.42,0),(.5,.42,0),(.5,.08,1.05),(-.5,.08,1.05)],[(3,2,1,0)],uv=[[(0,1.05/1.6),(1/1.6,1.05/1.6),(1/1.6,0),(0,0)]]); m.col(0xc8c4b8).mesh([(-.5,.41,0),(.5,.41,0),(.5,.07,1.05),(-.5,.07,1.05)],[(0,1,2,3)],uv=[[(0,0)]*4]); m.tint(T0).box((1,.10,.03),(0,.05,1.05)); done(m)
# ---------- on the roof and against the walls ----------
def things_():
    m=K('ac_cond'); m.col(0xb8b4a8).box((.92,.08,.92),(0,.04,0),bevel=.01,segs=1); m.col(0xc9c5b6); m.box((.78,.70,.78),(0,.43,0),bevel=.04); m.col(0x6a6a64)
    for i in range(7):
        for a in range(4): m.push(r=(0,a*math.pi/2,0)); m.box((.60,.034,.012),(0,.16+i*.084,.392)); m.pop()
    m.col(0x3c3e3c).cyl(.30,.012,(0,.776,0),n=18); m.col(0xa8a498); [m.tube([(q*math.cos(a),.792,q*math.sin(a)) for a in np.linspace(0,TAU,13)],.008,3,caps=False) for q in(.13,.28)]; [m.box((.58,.010,.012),(0,.794,0),r=(0,a,0)) for a in(0,.785,1.571,2.356)]; m.col(0x2e2e2c).tube([(-.36,.2,-.39),(-.36,.12,-.5),(-.36,.12,-.72)],.03,6); done(m,floor=0)
    m=K('ac_window'); m.col(0xd6d0c0).box((.62,.42,.50),(0,.21,.14),bevel=.02,segs=1); m.col(0x7c7a72); [m.box((.50,.018,.01),(0,.06+i*.034,.395)) for i in range(10)]; m.col(0xb0aa9a).box((.66,.03,.20),(0,.0,.02)); done(m)
    m=K('rtu_s'); m.col(0x8c8a84).box((1.9,.18,1.3),(0,.09,0)); m.col(0xccc8bc).box((1.8,.95,1.2),(0,.65,0),bevel=.03,segs=1); m.col(0x5c5e5c); [m.box((.80,.03,.02),(-.40,.36+i*.07,.605)) for i in range(9)]; m.col(0x3a3c3c).cyl(.36,.02,(.42,1.125,0),n=16); m.col(0xa4a298); [m.box((.70,.014,.016),(.42,1.15,0),r=(0,a,0)) for a in(0,.785,1.571,2.356)]; m.col(0xb8b4a6).box((.55,.45,.30),(-.55,.95,.74),bevel=.02,segs=1,taper=(1,.4)); done(m,floor=0)
    m=K('rtu_l'); m.col(0x8c8a84).box((4.2,.25,2.2),(0,.125,0)); m.col(0xc6c2b6).box((4.0,1.5,2.0),(0,1.0,0),bevel=.03,segs=1); m.col(0xb2aea2); [m.box((.02,1.40,2.02),(x,1.0,0)) for x in(-.9,.1,1.1)]; m.col(0x5c5e5c); [m.box((.86,.05,.02),(-1.42,.45+i*.11,1.005)) for i in range(11)]
    for x in(.6,1.55): m.col(0xb8b4a6).cyl(.42,.16,(x,1.75,0),n=18); m.col(0x2e3030).cyl(.38,.02,(x,1.90,0),n=18); m.col(0xa4a298); [m.box((.78,.018,.02),(x,1.93,0),r=(0,a,0)) for a in(0,.785,1.571,2.356)]
    done(m,floor=0)
    m=K('vent_turb'); m.col(0xa8acae).cyl(.13,.16,n=12); m.lathe([(.10,.16),(.17,.22),(.185,.32),(.17,.42),(.08,.47),(.002,.485)],16); m.col(0x7c8082); [m.push(r=(0,i*TAU/16,0)) and m.tube([(0,.18,.115),(.03,.32,.192),(0,.44,.13)],.006,3,caps=False) and m.pop() for i in range(16)]; done(m,floor=0)
    m=K('vent_pipe'); m.col(0x9a9c9a).cyl(.05,.36,n=10); m.col(0x5a5a58).cyl(.12,.03,n=12,r1=.06); done(m,floor=0)
    m=K('vent_box'); m.col(0x6e6a64).box((.34,.10,.34),(0,.08,0),bevel=.015,segs=1); m.col(0x4a4844).box((.24,.08,.24),(0,.04,0)); done(m,floor=0)
    m=K('dish'); m.col(0x8a8c8e).tube([(0,0,0),(0,.30,0),(0,.36,.05)],.018,6); m.push((0,.42,.09),(-.55,0,0)); m.col(0xb8babc).lathe([(.002,0),(.10,.010),(.20,.040),(.29,.085),(.30,.085),(.20,.030),(.10,.002),(.002,-.008)][::-1],18,r=(math.pi/2,0,0),caps=False); m.col(0x7c7e80).tube([(0,-.24,.04),(0,-.12,.30)],.010,5); m.box((.05,.05,.09),(0,-.11,.31)); m.pop(); done(m)
    m=K('solar'); m.col(0xb0b4b6).box((1.05,.035,1.70),(0,.055,0)); m.col(lambda P,N:np.where(((np.abs((P[:,0]*6/1.05)%1-.5)>.47)|(np.abs((P[:,2]*10/1.7)%1-.5)>.47))[:,None],rgb(0x8a98a8),rgb(0x1c2c4c)));m.box((1.0,.012,1.65),(0,.078,0),sub=0); done(m)
    m=K('meter'); m.col(0x9a9c9a).box((.26,.40,.13),(0,1.45,.07),bevel=.015,segs=1); m.cyl(.085,.07,(0,1.50,.135),n=14,r=(math.pi/2,0,0)); m.col(0x5b7d90).cyl(.075,.05,(0,1.50,.19),n=14,r=(math.pi/2,0,0)); m.col(0x8a8c8a).tube([(0,1.65,.07),(0,3.4,.07)],.028,8); m.tube([(0,1.25,.07),(0,.0,.07)],.022,8); m.col(0xa8aaa8).box((.30,.48,.10),(.42,1.42,.055),bevel=.012,segs=1); done(m,floor=0)
    m=K('gas_meter'); m.col(0x8a9094).box((.26,.26,.18),(0,.50,.22),bevel=.05); m.cyl(.06,.04,(0,.52,.31),n=12,r=(math.pi/2,0,0)); m.tube([(-.10,0,.22),(-.10,.66,.22),(-.02,.66,.22),(-.02,.60,.22)],.018,6); m.tube([(.10,.62,.22),(.10,.74,.22),(.10,.74,.0)],.018,6); done(m,floor=0)
    m=K('hose'); m.col(0xa87840).tube([(0,.50,0),(0,.50,.08)],.014,6); m.col(0x3f7a42); [m.tube([(.17*q*math.cos(a),.38+.17*q*math.sin(a),.05+.022*k) for a in np.linspace(0,TAU,13)],.014,4,caps=False) for k,q in enumerate((1,.96,1.03))]; m.tube([(.16,.36,.10),(.20,.08,.16),(.34,.02,.30),(.52,.02,.26)],.013,5); done(m,floor=0)
    m=K('downspout',st=dict(y=[2.7,.30,.40])); m.tint(T0); m.box((.075,2.1,.055),(0,1.30,.045)); m.sweep([(-.037,-.027),(.037,-.027),(.037,.027),(-.037,.027)],[(0,.26,.045),(0,.12,.06),(0,.05,.22)],up=(0,0,1)); m.tube([(0,2.33,.045),(0,2.55,.20),(0,2.70,.26)],.038,4); [m.box((.095,.02,.07),(0,y,.045)) for y in(.5,2.1)]; done(m,floor=0)
    m=K('light_porch'); m.col(0x2c2a28); m.box((.10,.20,.03),(0,0,.015),bevel=.01,segs=1); m.tube([(0,.06,.02),(0,.13,.09),(0,.10,.14)],.011,5); m.lathe([(.075,.03),(.03,.10)],6,(0,0,.14)); m.lathe([(.055,-.17),(.062,-.15),(.05,-.16)],6,(0,0,.14)); m.col(0xffdf9a,NIGHT).lathe([(.045,-.15),(.058,.03)],6,(0,0,.14)); done(m)
    m=K('light_wall'); m.col(0x4a4a48).box((.30,.22,.18),(0,0,.09),bevel=.03,segs=1,taper=(1,.6)); m.col(0xfff0c8,NIGHT).box((.22,.02,.12),(0,-.115,.10)); done(m)
    m=K('light_goose'); m.col(0x2e2c2a).tube([(0,0,0),(0,.12,.10),(0,.22,.32),(0,.16,.50),(0,.06,.54)],.014,6); m.lathe([(.17,-.055),(.16,-.05),(.05,.03),(.03,.06)],14,(0,0,.54),caps=False); m.lathe([(.028,.05),(.045,.02),(.165,-.053)],14,(0,0,.54),caps=False); m.col(0xffe6a8,NIGHT).ball(.045,(0,-.03,.54),8,6); done(m)
    m=K('mail_wall'); m.tint(T0).box((.34,.18,.11),(0,0,.055),bevel=.015,segs=1); m.box((.36,.03,.14),(0,.10,.065),r=(.25,0,0)); done(m)
    m=K('chim_cap'); m.col(0xc2bbab).box((1,.10,1),(0,.05,0),bevel=.02,segs=1); m.col(0xb05a3c); [m.lathe([(.12,.10),(.14,.16),(.10,.42),(.12,.46)],10,(x,0,0)) for x in(-.2,.2)]; done(m)
    m=K('finial'); m.tint(T0).lathe([(.10,0),(.05,.06),(.03,.20),(.07,.28),(.03,.34),(.012,.60),(.002,.75)],8); done(m)
    m=K('cresting',st=dict(x=[1.,0]),rep=1); m.tint(T0); m.box((1,.02,.02),(0,.02,0)); [ (m.tube([(x-.09,.02,0),(x-.05,.13,0),(x,.20,0),(x+.05,.13,0),(x+.09,.02,0)],.008,4), m.tube([(x,.03,0),(x,.30,0)],.006,4)) for x in(-.375,-.125,.125,.375)]; done(m)
    m=K('cupola'); m.tint(T0).box((.9,.8,.9),(0,.40,0),bevel=.01,segs=1); m.tint(T0,.8); [ (m.push(r=(0,a*math.pi/2,0)), [m.box((.58,.05,.02),(0,.14+i*.075,.455),r=(-.6,0,0)) for i in range(8)], m.pop()) for a in range(4)]; m.box((1.1,.08,1.1),(0,.83,0),bevel=.01,segs=1); m.surf('seam',0x8a9094); m.loft([[(s*x,y,t*x) for s,t in((-1,-1),(1,-1),(1,1),(-1,1))] for x,y in((.56,.87),(.36,1.08),(.02,1.42))]); m.col(0x3a3836).tube([(0,1.4,0),(0,1.95,0)],.012,5); m.box((.46,.02,.02),(0,1.74,0)); m.box((.02,.02,.30),(0,1.62,0)); done(m)
    m=K('cross'); m.tint(T0).box((.12,1.6,.12),(0,.8,0),bevel=.012,segs=1); m.box((.86,.12,.12),(0,1.12,0),bevel=.012,segs=1); done(m)
    m=K('bell'); m.col(0xa8823a).lathe([(.34,0),(.36,.03),(.30,.10),(.22,.30),(.18,.46),(.10,.54),(.002,.56)],16); m.col(0x4a3a2a).ball(.06,(0,-.02,0),8,6); m.col(0x5a4630).box((1.1,.12,.12),(0,.64,0),bevel=.01,segs=1); done(m)
    m=K('dormer'); m.tint(T0); w=1.3
    m.surf('siding'); m.zone=T0; m.C=rgb((.5,)*3); m.extrude([(-w/2,0),(w/2,0),(w/2,1.1),(0,1.62),(-w/2,1.1)],-1.9,0,holes=None); m.tint(T1); frame(m,-.42,.42,.18,1.10,.06,-.02,.03) if False else None; m.zone=T1; m.layer=None; m.C=rgb((.5,)*3); [m.slab(*q) for q in((-.44,-.36,.16,1.08,-.01,.03),(.36,.44,.16,1.08,-.01,.03),(-.44,.44,1.08,1.16,-.01,.04),(-.46,.46,.10,.16,-.01,.06))]; m.slab(-.36,.36,.60,.63,-.01,.02); m.col(0x5b7d90,GLASS).quad((-.36,.16,.006),(.36,.16,.006),(.36,1.08,.006),(-.36,1.08,.006)); m.done=1; done(m)
# ---------- standing outside: fences, carport, stairs, docks ----------
def yard_():
    def F(name,L,fn,h): m=K('fence_'+name,st=dict(x=[L,0]),rep=L,h=h); fn(m,L); done(m,floor=0)
    def chain(m,L):
        m.col(0xa8acae); m.cyl(.028,1.22,(-L/2,0,0),n=8); m.ball(.034,(-L/2,1.23,0),8,5); m.tube([(-L/2,1.19,0),(L/2,1.19,0)],.018,6,caps=False); g=.105; n=int(L/g); r=11
        m.col(0x9ca0a2)
        for i in range(-r,n):        # wires of the mesh, one way and the other
            for s in(1,-1):
                x0=-L/2+i*g if s>0 else L/2-i*g; pts=[]
                a0=max(0,((-L/2-x0)*s)/(g)) ; a1=min(r,((L/2*s-x0*s))/(g)) if False else r
                p0=x0; lo=max(0.,(-L/2-x0)/g if s>0 else (x0-L/2)/g); hi=min(float(r),(L/2-x0)/g if s>0 else (x0+L/2)/g)
                if hi-lo<.2: continue
                A=(x0+s*g*lo,.04+.104*lo,0); B=(x0+s*g*hi,.04+.104*hi,0); d=.0028; m.mesh([(A[0]-d,A[1]+d*s,0),(A[0]+d,A[1]-d*s,0),(B[0]+d,B[1]-d*s,0),(B[0]-d,B[1]+d*s,0)],[(0,1,2,3)],uv=[[(0,0)]*4]); m.mesh([(A[0]-d,A[1]+d*s,0),(A[0]+d,A[1]-d*s,0),(B[0]+d,B[1]-d*s,0),(B[0]-d,B[1]+d*s,0)],[(3,2,1,0)],uv=[[(0,0)]*4])
    F('chain',2.4,chain,1.22)
    def cedar(m,L):
        r=rnd('ced'); n=17; w=L/n; m.surf('fence',0xb49c80)
        for i in range(n): h=1.78+r.uniform(-.015,.015); x=-L/2+(i+.5)*w; m.push((x,0,.02+r.uniform(-.004,.004))); m.surf('fence',rgb(0xb49c80)*r.uniform(.84,1.12)); m.extrude([(-w/2+.003,0),(w/2-.003,0),(w/2-.003,h-.03),(w/2-.03,h),(-w/2+.03,h),(-w/2+.003,h-.03)],-.008,.008); m.pop()
        m.surf('fence',0x9a8468); [m.box((L,.085,.038),(0,y,-.012)) for y in(.28,.95,1.60)]; m.box((.09,1.75,.09),(-L/2,.875,-.07))
    F('cedar',2.4,cedar,1.8)
    def picket(m,L): n=15; w=L/n; m.tint(T0); [ (m.push((-L/2+(i+.5)*w,0,.018)), m.extrude([(-.035,.04),(.035,.04),(.035,.86),(0,.94),(-.035,.86)],-.009,.009), m.pop()) for i in range(n)]; [m.box((L,.07,.03),(0,y,-.008)) for y in(.24,.70)]; m.box((.09,1.02,.09),(-L/2,.51,-.03),bevel=.008,segs=1); m.box((.12,.04,.12),(-L/2,1.03,-.03),bevel=.01,segs=1)
    F('picket',2.4,picket,1.0)
    def iron(m,L):
        m.col(0x26272a); n=20; w=L/n; [m.box((.016,1.36,.016),(-L/2+(i+.5)*w,.74,0)) for i in range(n)]; [m.lathe([(.008,1.42),(.018,1.45),(.002,1.53)],4,(-L/2+(i+.5)*w,0,0)) for i in range(n)]; [m.box((L,.032,.026),(0,y,0)) for y in(.14,1.28,1.16)]; m.box((.06,1.56,.06),(-L/2,.78,0)); m.ball(.045,(-L/2,1.60,0),8,6); 
        [m.tube([(-L/2+(i+.5)*w*2+.045*math.cos(a),1.22+.045*math.sin(a),0) for a in np.linspace(0,TAU,7)],.006,3,caps=False) for i in range(n//2)]
    F('iron',2.4,iron,1.6)
    def cmu(m,L): m.surf('block'); m.zone=T0; m.C=rgb((.5,)*3); m.box((L,1.6,.15),(0,.8,0)); m.surf('concrete',0xccc6b8).box((L,.06,.20),(0,1.63,0)); m.box((.30,1.74,.30),(-L/2,.87,0)) if False else None
    F('cmu',2.4,cmu,1.66)
    def stone(m,L): m.surf('limestone',0xe0d4ba); m.box((L,1.2,.32),(0,.6,0)); m.col(0xe4dac4).box((L,.09,.42),(0,1.245,0),bevel=.015,segs=1)
    F('stone',2.4,stone,1.29)
    def ranch(m,L): m.surf('planks',0xb8a488); [m.box((L,.14,.035),(0,y,.05)) for y in(.42,.78,1.14)]; m.box((.13,1.3,.13),(-L/2,.65,0)); 
    F('ranch',2.4,ranch,1.3)
    def wire(m,L):
        m.surf('bark',0x9a8a70); m.cyl(.06,1.35,(-L/2,0,0),n=7,r1=.052); m.col(0x8a8c8a)
        for y in(.35,.65,.95,1.22): m.tube([(-L/2,y,0),(0,y-.012,0),(L/2,y,0)],.004,3,caps=False); [m.box((.004,.035,.004),(-L/2+.2+i*.4,y-.006,0),r=(0,0,.6)) for i in range(6)]
        m.col(0x5a7a4a).box((.03,1.3,.02),(0,.65,.0))
    F('wire',3.0,wire,1.35)
    def scr(m,L):      # galvanized sheet fence, seen on the West Side
        m.surf('corrugate'); m.zone=T0; m.C=rgb((.5,)*3); m.box((L,1.75,.03),(0,.90,0)); m.col(0x8a7a62).box((L,.07,.05),(0,1.76,-.01)); m.box((.09,1.8,.09),(-L/2,.9,-.05))
    F('sheet',2.4,scr,1.8)
    m=K('gate_drive',st=dict(x=[3.4,1.2])); m.col(0x26272a); [m.box((.10,1.7,.10),(s*1.75,.85,0)) for s in(-1,1)]
    for i in range(28): x=-1.62+i*.12; h=1.30+.28*math.sin((x+1.7)/3.4*math.pi); m.box((.016,h,.016),(x,.08+h/2,0))
    m.tube([(x,.10+1.30+.28*math.sin((x+1.7)/3.4*math.pi),0) for x in np.linspace(-1.68,1.68,15)],.018,5); m.box((3.36,.04,.03),(0,.14,0)); m.box((3.36,.035,.03),(0,.70,0)); done(m,floor=0)
    m=K('carport',st=dict(x=[3.,1.2],z=[5.4,2.4])); m.tint(T1); [m.box((.08,2.2,.08),(s*1.42,1.1,z)) for s in(-1,1) for z in(-2.5,0,2.5)]; m.tint(T1); [m.box((3.0,.12,.06),(0,2.24,z)) for z in(-2.5,0,2.5)]; m.surf('corrugate'); m.zone=T0; m.C=rgb((.5,)*3)
    m.mesh([(-1.6,2.30,-2.7),(1.6,2.38,-2.7),(1.6,2.38,2.7),(-1.6,2.30,2.7)],[(3,2,1,0)],uv=[[(0,0),(0,3.2/1.8),(5.4/1.8,3.2/1.8),(5.4/1.8,0)]]); m.col(0xb0aca0); m.mesh([(-1.6,2.29,-2.7),(1.6,2.37,-2.7),(1.6,2.37,2.7),(-1.6,2.29,2.7)],[(0,1,2,3)],uv=[[(0,0)]*4]); m.tint(T0); m.box((3.24,.12,.03),(0,2.34,2.7)); m.box((3.24,.12,.03),(0,2.34,-2.7)); done(m,floor=0)
    m=K('stair_out',rise=2.9); n=16; run=.28; rs=2.9/n      # an outside stair, up along -x to +x, landing at the top
    for i in range(n): m.surf('concrete',0xccc6b8).box((run+.02,.05,1.05),(-n*run/2+(i+.5)*run,(i+1)*rs-.025,0))
    m.tint(T0)
    for s in(-1,1): m.push((0,0,s*.53)); m.extrude([(-n*run/2,0),(-n*run/2+.30,0),(n*run/2,2.9-.28),(n*run/2,2.9),(n*run/2-.02,2.9),(-n*run/2,.16)],-.02,.02); m.tube([(-n*run/2,1.0,0),(n*run/2,3.88,0)],.022,6); [m.box((.022,.92,.022),(-n*run/2+(i+.5)*run*2,(i*2+1)*rs+.50,0)) for i in range(n//2)]; m.pop()
    done(m,floor=0)
    m=K('dock',st=dict(x=[3.,1.])); m.surf('garage',0xffffff); m.zone=T0; m.C=rgb((.5,)*3); m.mesh([(-1.3,1.15,.0),(1.3,1.15,0),(1.3,3.9,0),(-1.3,3.9,0)],[(0,1,2,3)],uv=[[(0,0),(1,0),(1,1.2),(0,1.2)]]); m.col(0x1e1e20); m.slab(-1.62,-1.3,1.1,4.1,0,.35,.03,segs=1); m.slab(1.3,1.62,1.1,4.1,0,.35,.03,segs=1); m.slab(-1.62,1.62,3.9,4.25,0,.42,.03,segs=1); [m.box((.28,.45,.14),(s*1.0,.92,.07),bevel=.02,segs=1) for s in(-1,1)]; m.col(0xe8b020); [m.slab(s*1.62-.05,s*1.62+.05,0,1.1,0,.03) for s in(-1,1)]; done(m,floor=0)
    m=K('bollard'); m.col(0xe8b428).cyl(.085,1.05,n=12,bevel=.02); m.ball(.085,(0,1.03,0),12,6,(1,.5,1)); done(m,floor=0)
    m=K('ladder',st=dict(y=[4.,.3,.9])); m.col(0x8a8e90); [m.box((.05,4.9,.02),(s*.23,2.45,.18)) for s in(-1,1)]; [m.tube([(-.23,.3+i*.3,.18),(.23,.3+i*.3,.18)],.011,5) for i in range(15)]; [m.box((.04,.04,.18),(s*.23,y,.09)) for s in(-1,1) for y in(.4,2.0,3.6)]; done(m,floor=0)
    m=K('skylight'); m.col(0x9a9c9a).box((1.2,.18,1.2),(0,.09,0),bevel=.01,segs=1); m.col(0xc8dce4).box((1.08,.10,1.08),(0,.22,0),bevel=.05); done(m,floor=0)
    m=K('tank_water'); m.col(0xb4b0a4); m.cyl(1.6,2.6,(0,2.4,0),n=20); m.lathe([(1.68,5.0),(.1,5.7)],20); [m.tube([(1.2*math.cos(a),0,1.2*math.sin(a)),(1.2*math.cos(a),2.4,1.2*math.sin(a))],.08,6) for a in(.785,2.356,3.927,5.498)]; done(m,floor=0)
if __name__=='__main__':
    want=sys.argv[1:]
    for lite in(0,1):      # each piece twice: as it is, and light (~1) for floors above the street
        LITE[0]=lite
        for f in(windows_,doors_,trims_,porch_,things_,yard_):
            if not want or f.__name__[:-1] in want: f()
