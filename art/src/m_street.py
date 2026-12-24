# The street kit: signals, signs, lamps, poles, hydrants, bus stops, barrels, benches, billboards. python3 m_street.py [names]; node pack.mjs street
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from kit import *
from panel import raw,panel
from type import say
ALL={}
def model(fn): ALL[fn.__name__]=fn; return fn
def M(n,smooth=36): m=Model(n); m.segs=1; m.smooth=smooth; return m
GALV=0x9aa0a2; IRON=0x23352c; BLACK=0x232427; YEL=0xe0ad22; CONC=0xc8c2b4; RED=0xb3271f; WHITE=0xf0ede4; GREEN=0x1f6a45; BLUE=0x24508a; ORANGE=0xe2661c; BROWN=0x5c3f2a
def plate(m,w,h,at,c,t=.004,r=.03,rim=None,back=0x8a8f92,n=3):      # a sheet of metal with round corners, facing +z
    P=rrect(w,h,r,n); m.push(at); m.col(back); m.extrude(P,-t,0); m.col(rim if rim is not None else c); m.extrude(P,0,.0012); 
    if rim is not None: m.col(c); m.extrude(rrect(w-.05*min(1,w),h-.05*min(1,w),max(.004,r-.02),n),.0012,.0024)
    m.pop()
def post(m,h,r=.03,c=GALV,at=(0,0,0),n=8): m.col(c); m.cyl(r,h,at,n=n); m.col(0x7c8184); m.cyl(r*1.15,.02,(at[0],at[1]+h-.01,at[2]),n=n)
def uchan(m,h,at=(0,0,0),c=0x7e8a7a): m.col(c); m.box((.055,h,.012),(at[0],at[1]+h/2,at[2])); [m.box((.012,h,.030),(at[0]+s*.030,at[1]+h/2,at[2]+.010)) for s in(-1,1)]
# ---------- signals ----------
def head(m,at,yaw=0,n=3,arrow=False,lit=0):      # a signal head facing +z of its own; lit: which lamp shines (0 none, 1 red, 2 yellow, 3 green)
    m.push(at,(0,yaw,0)); h=.34*n+.06; m.col(0x1d1e20); m.box((.62,h+.26,.02),(0,0,-.13),bevel=.0); m.col(YEL); m.box((.36,h,.22),(0,0,0),bevel=.035); C=[(0xc8261c,0x4a1613),(0xe8a81c,0x4c3a12),(0x2ea35c,0x123a22)]
    for i in range(n):
        y=h/2-.20-i*.34; k=min(i,2); on=lit==k+1; m.col(0x17181a); m.cyl(.145,.012,(0,y,.108),r=(math.pi/2,0,0),n=14); m.col(C[k][0] if on else C[k][1],SHINE if on else PAINT); m.lathe([(.128,0),(.09,.018),(.001,.026)],14,(0,y,.118),(math.pi/2,0,0),caps=False); m.col(0x1d1e20); A=[math.pi*(-.12+1.24*j/9) for j in range(10)]; m.mesh([(.15*math.cos(a),y+.15*math.sin(a),.11) for a in A]+[(.15*math.cos(a),y+.15*math.sin(a)-.012,.33-.07*max(0,-math.sin(a)+.1)) for a in A],[(j,j+1,j+11,j+10) for j in range(9)]+[(j+10,j+11,j+1,j) for j in range(9)],uv=[((0,0),)*4]*18)
    m.pop()
@model
def prop_signal():      # a mast arm reaching out over +z, a head for each way
    m=M('prop_signal'); m.surf('concrete',CONC); m.cyl(.34,.16,(0,0,0),n=14,bevel=.02); m.col(GALV); m.cyl(.20,.05,(0,.16,0),n=10); m.cyl(.145,6.1,(0,.18,0),r1=.095,n=10); m.lathe([(.10,0),(.06,.07),(.001,.09)],10,(0,6.28,0),caps=False); m.tube([(0,5.15,0),(0,5.42,1.2),(0,5.58,3.0),(0,5.66,5.6)],lambda t:.085-.04*t,n=8); m.box((.26,.30,.26),(0,5.15,0),bevel=.03); m.col(0x7c8184); m.box((.20,.34,.03),(0,1.2,.13),bevel=.008)
    for z in(2.6,4.8):
        m.col(0x7c8184); m.box((.05,.62,.05),(0,5.42,z)); 
        for s in(1,-1): head(m,(s*.155,5.02,z),s*math.pi/2)
    m.col(0x1d1e20); m.box((.20,.42,.16),(0,2.75,.23),bevel=.02); m.col(0xe8763a); m.box((.004,.11,.09),(.101,2.80,.23)); m.col(YEL); m.box((.13,.24,.06),(0,1.15,-.16),bevel=.015); m.col(0xd8dadc); m.cyl(.035,.02,(0,1.12,-.19),r=(-math.pi/2,0,0),n=10); m.col(GREEN); m.box((.012,.26,1.5),(0,5.98,1.4)); return m
@model
def prop_signal_post():      # on a short pole at the corner
    m=M('prop_signal_post'); m.surf('concrete',CONC); m.cyl(.22,.10,(0,0,0),n=12); m.col(GALV); m.cyl(.055,3.6,(0,.1,0),n=8); head(m,(0,3.2,.17)); head(m,(.17,3.2,0),math.pi/2); m.col(YEL); m.box((.13,.24,.06),(0,1.1,.07),bevel=.015); return m
@model
def prop_signal_cab():      # the box that runs the lights
    m=M('prop_signal_cab'); m.surf('concrete',CONC); m.box((.9,.14,.65),(0,.07,0),bevel=.02); m.col(0xc2c6c4); m.box((.76,1.35,.5),(0,.82,0),bevel=.02); m.box((.82,.05,.56),(0,1.51,0),bevel=.015); m.col(0x9aa0a0); m.box((.66,1.18,.012),(0,.82,.253),bevel=.004); m.col(0x55595c); m.box((.03,.16,.03),(.25,.85,.27),bevel=.006); [m.box((.30,.012,.006),(-.05,.35+i*.035,.262)) for i in range(5)]; return m
# ---------- lamps ----------
@model
def prop_lamp():
    m=M('prop_lamp'); m.surf('concrete',CONC); m.cyl(.24,.12,(0,0,0),n=12,bevel=.015); m.col(GALV); m.cyl(.13,.30,(0,.12,0),r1=.10,n=10); m.cyl(.085,6.0,(0,.4,0),r1=.055,n=8); m.tube([(0,6.25,0),(0,6.62,.35),(0,6.76,.95),(0,6.74,1.5)],.032,n=6); m.tube([(0,5.55,0),(0,6.05,.45),(0,6.70,1.0)],.016,n=5); m.col(0x8a9094); m.loft([[(x*k,6.72+y,z) for x,y in((.09,.0),(.075,.07),(-.075,.07),(-.09,.0))] for z,k,y0 in((1.42,.6,0),(1.62,1.3,0),(1.95,1.35,0),(2.12,.7,0))]); m.col(0xfff0cc,NIGHT); m.box((.17,.03,.36),(0,6.712,1.80),bevel=.01); m.meta['lamp']=[0,6.6,1.8]; return m
@model
def prop_lampold():      # downtown and the river: cast iron, one globe
    m=M('prop_lampold'); m.col(IRON); m.lathe([(.235,0),(.235,.07),(.20,.10),(.185,.22),(.14,.30),(.125,.52),(.075,.62),(.06,.70),(.062,1.2),(.052,1.3),(.046,2.78),(.085,2.84),(.095,2.92),(.05,2.97),(.07,3.04),(.12,3.08)],12,caps=False); 
    for i in range(6): a=TAU*i/6; m.push((math.cos(a)*.17,.17,math.sin(a)*.17),(0,-a,0)); m.box((.03,.20,.05),(0,0,0),bevel=.01); m.pop()
    m.col(0xfff2d2,NIGHT); m.lathe([(.115,3.08),(.175,3.18),(.19,3.30),(.165,3.44),(.10,3.55)],12,caps=False); m.col(IRON); m.lathe([(.125,3.53),(.13,3.56),(.06,3.63),(.03,3.68),(.035,3.72),(.001,3.76)],12,caps=False); m.tube([(-.34,2.62,0),(.34,2.62,0)],.013,n=5); [m.ball(.028,(s*.34,2.62,0),n=6,m=4) for s in(-1,1)]; m.meta['lamp']=[0,3.3,0]; return m
@model
def prop_lamp_twin():      # parkway and parking lot: two flat heads on a tall pole
    m=M('prop_lamp_twin'); m.surf('concrete',CONC); m.cyl(.30,.75,(0,0,0),n=14,bevel=.02); m.col(0x4a4d50); m.box((.16,8.3,.16),(0,4.9,0),bevel=.012); m.box((.12,.10,1.5),(0,9.0,0)); [m.box((.38,.12,.62),(0,9.03,s*1.0),bevel=.03) for s in(-1,1)]; m.col(0xfff4dc,NIGHT); [m.box((.30,.02,.5),(0,8.965,s*1.0)) for s in(-1,1)]; m.meta['lamp']=[0,8.9,0]; return m
@model
def prop_lamp_park():
    m=M('prop_lamp_park'); m.col(0x2c2e31); m.cyl(.11,.04,(0,0,0),n=10); m.cyl(.045,3.1,(0,.04,0),n=8); m.lathe([(.05,3.1),(.14,3.16),(.15,3.18)],12,caps=False); m.col(0xfff2d2,NIGHT); m.lathe([(.13,3.18),(.16,3.45)],12,caps=False); m.col(0x2c2e31); m.lathe([(.27,3.45),(.25,3.48),(.05,3.58),(.001,3.60)],14); m.meta['lamp']=[0,3.3,0]; return m
# ---------- wires ----------
@model
def prop_powerpole():
    m=M('prop_powerpole'); m.col(lambda P,N: np.array([.50,.41,.32])*(.86+.20*np.sin(P[:,0]*90+P[:,2]*70)[:,None]*.5+.10*np.sin(P[:,1]*3.1)[:,None])); m.tube([(0,-.05,0),(0,4.2,0),(0,8.45,0)],lambda t:.165-.06*t,n=9); m.surf('planks',0xa58c70); m.box((2.34,.12,.10),(0,7.62,.11),bevel=.006); m.col(GALV); [m.tube([(s*.62,7.60,.09),(0,7.02,.10)],.014,n=4) for s in(-1,1)]; m.col(0x7a4a34)
    for x in(-1,-.45,.45,1): m.lathe([(.03,0),(.055,.03),(.035,.06),(.055,.09),(.03,.12),(.035,.155),(.001,.16)],8,(x,7.68,.11),caps=False)
    m.col(0xa4aaab); m.cyl(.20,.72,(.30,5.75,.14),n=12,bevel=.02); m.col(0x7c8184); m.box((.10,.55,.08),(.13,6.08,.10)); m.col(0x7a4a34); [m.cyl(.03,.14,(.30+q,6.46,.14),n=6) for q in(-.08,.08)]; m.col(0x2a2c2e); m.tube([(.22,6.58,.14),(.35,7.1,.16),(.45,7.70,.12)],.008,n=3); m.col(GALV); m.box((.10,.18,.02),(0,2.0,.155)); return m
@model
def prop_pole_steel(): m=M('prop_pole_steel'); m.col(0x9aa0a0); m.cyl(.24,.06,(0,0,0),n=10); m.cyl(.20,11.5,(0,.05,0),r1=.11,n=10); [m.tube([(0,y,0),(0,y+.15,s*.95)],.04,n=5) for y,s in((9.6,1),(9.6,-1),(10.8,1))]; m.col(0x7a4a34); [m.cyl(.045,.34,(0,y-.16,s*.95),n=7) for y,s in((9.75,1),(9.75,-1),(10.95,1))]; return m
@model
def prop_transformer(): m=M('prop_transformer'); m.surf('concrete',CONC); m.box((1.25,.10,1.1),(0,.05,0),bevel=.02); m.col(0x4f6e58); m.box((1.05,.95,.86),(0,.57,0),bevel=.03); m.box((1.10,.05,.92),(0,1.05,.0),bevel=.015); m.col(0x43604c); m.box((.94,.78,.012),(0,.56,.432)); m.col(YEL); m.box((.16,.16,.004),(.24,.70,.440)); m.col(BLACK); m.box((.02,.09,.004),(.24,.71,.443)); return m
# ---------- hydrants, boxes, benches ----------
@model
def prop_hydrant():
    m=M('prop_hydrant'); m.tint(0); m.lathe([(.185,0),(.185,.045),(.13,.055),(.115,.10),(.112,.46),(.145,.47),(.145,.52),(.118,.53),(.115,.60),(.09,.675),(.035,.71),(.04,.75),(.001,.76)],12,caps=False)
    for s in(-1,1): m.cyl(.062,.10,(s*.10,.40,0),r=(0,0,-s*math.pi/2),n=10); m.tint(1); m.cyl(.072,.045,(s*.195,.40,0),r=(0,0,-s*math.pi/2),n=8); m.box((.03,.03,.03),(s*.25,.40,0)); m.tint(0)
    m.cyl(.085,.10,(0,.36,.09),r=(math.pi/2,0,0),n=12); m.tint(1); m.cyl(.098,.05,(0,.36,.19),r=(math.pi/2,0,0),n=10); m.box((.035,.035,.03),(0,.36,.25)); m.box((.045,.05,.045),(0,.775,0)); m.meta['paint']=[dict(n='body',c='#c9a227'),dict(n='caps',c='#d8d8d8')]; return m
@model
def prop_mailbox():      # at the curb, in front of a house
    m=M('prop_mailbox'); m.surf('planks',0xa88a66,.6); m.box((.095,1.0,.095),(0,.5,0),bevel=.006); m.box((.08,.08,.42),(0,.96,.02),bevel=.006); m.tint(0); R=[(x,y) for x,y in [(-.095,0),(-.095,.10)]+[(-.095*math.cos(a),.10+.095*math.sin(a)) for a in np.linspace(.3,math.pi-.3,6)]+[(.095,.10),(.095,0)]]; m.loft([[(x,1.01+y,z) for x,y in R] for z in(-.24,.24)]); m.push((0,1.01,.241)); m.tint(0,.86); m.extrude([(x*.94,y*.95+.004) for x,y in R],0,.008); m.pop(); m.col(0x55595c); m.box((.03,.02,.02),(0,1.17,.255)); m.col(RED); m.box((.012,.16,.03),(.104,1.14,.06)); m.box((.012,.05,.09),(.104,1.20,.09)); m.meta['paint']=[dict(n='box',c='#4a5157')]; return m
@model
def prop_mailbox_blue():      # the kind you post letters in
    m=M('prop_mailbox_blue'); m.col(0x2b4f86); [m.box((.05,.16,.05),(x,.08,z)) for x in(-.22,.22) for z in(-.20,.20)]; R=[(-.27,0),(-.27,.78)]+[(-.27*math.cos(a),.78+.24*math.sin(a)) for a in np.linspace(.3,math.pi-.3,7)]+[(.27,.78),(.27,0)]; m.loft([[(z,.15+y,x) for x,y in R] for z in(.27,-.27)],); m.col(0x223f6c); m.box((.42,.05,.02),(0,.98,.262),bevel=.01); m.box((.40,.42,.012),(0,.52,.272),bevel=.006); m.col(0xe8e4d8); say(m,'MAIL',(0,.68,.280),.10,'slab'); return m
@model
def prop_bench():
    m=M('prop_bench'); m.col(0x2c3a33)
    for x in(-.72,.72): m.tube([(x,.0,.22),(x,.40,.24),(x,.42,-.12),(x,.88,-.27)],.022,n=6); m.tube([(x,.0,-.24),(x,.42,-.12)],.022,n=6); m.tube([(x,.42,.22),(x,.63,.23),(x,.64,-.02),(x,.62,-.19)],.018,n=6)
    m.surf('planks',0xb98d62,.7); [m.box((1.75,.035,.105),(0,.435,.18-i*.118),bevel=.006) for i in range(3)]; m.push((0,.62,-.205),(-.27,0,0)); [m.box((1.75,.10,.03),(0,y,.02),bevel=.006) for y in(-.02,.115,.25)]; m.pop(); return m
@model
def prop_bench_ad():      # a bus bench with a painted back
    m=M('prop_bench_ad'); m.surf('concrete',CONC); [m.box((.10,.42,.52),(x,.21,0),bevel=.02) for x in(-.75,.75)]; m.surf('planks',0xa8845c,.7); [m.box((1.8,.045,.14),(0,.445,.16-i*.16),bevel=.006) for i in range(3)]; m.col(0x2f5a6a); m.box((1.9,.52,.05),(0,.78,-.24),bevel=.012,r=(-.12,0,0)); m.push((0,.78,-.24),(-.12,0,0)); m.col(0xf0c040); say(m,'RIO VISTA REALTY',(0,.10,.027),.13,'block',1.7); m.col(WHITE); say(m,'We know the neighborhood',(0,-.10,.027),.085,'round',1.6,mixed=True); m.pop(); return m
@model
def prop_trashcan():
    m=M('prop_trashcan'); m.col(0x2f4a3b); m.cyl(.27,.05,(0,0,0),n=14); [m.box((.032,.72,.014),(math.sin(a)*.275,.42,math.cos(a)*.275),r=(0,a,0)) for a in np.linspace(0,TAU,17)[:-1]]; m.lathe([(.29,.10),(.29,.13)],14,caps=False); m.lathe([(.265,.13),(.265,.10)],14,caps=False); m.lathe([(.295,.76),(.305,.80),(.295,.84),(.25,.86)],14,caps=False); m.col(0x15161a); m.lathe([(.255,.06),(.255,.84)],12,caps=False); m.col(0x2f4a3b); m.lathe([(.29,.86),(.28,.93),(.17,1.04),(.14,1.05)],14,caps=False); m.col(0x0e0f11); m.cyl(.14,.004,(0,1.03,0),n=12); return m
@model
def prop_wheeliebin():
    m=M('prop_wheeliebin'); m.tint(0); m.loft([[(x*w/2,y,z*d/2+z0) for x,z in rrect(2,2,.22,2)] for y,w,d,z0 in((.05,.44,.46,-.0),(.5,.53,.58,.01),(.94,.60,.68,.02),(.955,.64,.72,.02),(.985,.64,.72,.02))]); m.tint(0,.88); m.loft([[(x*w/2,y,z*d/2+z0) for x,z in rrect(2,2,.24,2)] for y,w,d,z0 in((.985,.63,.73,.03),(1.02,.63,.74,.03),(1.055,.52,.62,.04))]); m.box((.5,.035,.05),(0,.97,-.36),bevel=.01); m.col(BLACK); [m.cyl(.11,.05,(s*.27-(.025 if s>0 else -.025),.11,-.25),r=(0,0,-s*math.pi/2),n=12) for s in(-1,1)]; m.tint(0,.8); m.box((.26,.16,.01),(0,.62,.312)); m.meta['paint']=[dict(n='bin',c='#3a5a8a')]; return m
@model
def prop_dumpster():
    m=M('prop_dumpster'); m.tint(0,1,'corrugate'); m.loft([[(-1.0,y,-d0),(1.0,y,-d0),(1.0,y,d1),(-1.0,y,d1)] for y,d0,d1 in((.16,.52,.40),(1.02,.60,.62),)],caps=True); m.tint(0,.9); m.box((2.1,.07,.07),(0,1.04,.62)); m.box((2.1,.07,.07),(0,1.32,-.60)); m.mesh([(-1,1.0,-.6),(-1,1.3,-.6),(-1,1.02,.6),(1,1.0,-.6),(1,1.3,-.6),(1,1.02,.6)],[(0,2,1),(3,4,5),(0,1,4,3)]); [m.box((.14,.12,.80),(s*1.06,.72,0),bevel=.01) for s in(-1,1)]; m.col(0x2a2c30)
    for s in(-1,1): m.push((s*.51,1.19,0),(.235,0,0)); m.box((.98,.035,1.28),(0,0,0),bevel=.01); [m.box((.05,.02,1.2),(q,.022,0)) for q in(-.3,0,.3)]; m.pop()
    [m.cyl(.08,.05,(x,.08,z),r=(0,0,-math.pi/2),n=8) for x in(-.85,.8) for z in(-.4,.32)]; m.meta['paint']=[dict(n='steel',c='#4d7a5a')]; return m
@model
def prop_newsbox():
    m=M('prop_newsbox'); m.tint(0); m.box((.46,.66,.42),(0,.76,0),bevel=.02); m.box((.40,.16,.36),(0,1.15,-.02),bevel=.02); m.col(0x55595c); m.box((.10,.42,.10),(0,.22,0)); m.box((.42,.03,.38),(0,.015,0)); m.col((.36,.46,.50),GLASS); m.box((.34,.30,.006),(0,.83,.213)); m.col(0xe8e4da); m.box((.30,.26,.004),(0,.83,.205)); m.col(0x2c2e32); say(m,'THE RIVER POST',(0,.92,.2085),.034,'slab',.27); [m.box((.24-.05*(i%2),.010,.002),(0,.865-i*.024,.208)) for i in range(7)]; m.col(0xe8e4da); say(m,'NEWS',(0,1.15,.163),.085,'block'); m.meta['paint']=[dict(n='box',c='#b23a2c')]; return m
@model
def prop_meter():
    m=M('prop_meter'); m.col(GALV); m.cyl(.03,1.05,(0,0,0),n=8); m.col(0x4a4f54); m.loft([[(x,y+1.05,z) for x,y in R] for z,R in((-.055,[(-.075,.0),(.075,.0),(.095,.16),(.07,.27),(0,.31),(-.07,.27),(-.095,.16)]),(.055,[(-.075,.0),(.075,.0),(.095,.16),(.07,.27),(0,.31),(-.07,.27),(-.095,.16)]))],bevel=.012); m.col(0xcfd8d4); m.box((.10,.06,.004),(0,1.27,.058)); m.col(0xe0ad22); m.box((.05,.05,.004),(0,1.16,.058)); return m
@model
def prop_bikerack(): m=M('prop_bikerack'); m.col(0x55595e); [m.tube([(x,0,0),(x,.70,0)]+[(x+.22-.22*math.cos(a),.70+.16*math.sin(a),0) for a in np.linspace(.4,math.pi-.4,4)]+[(x+.44,.70,0),(x+.44,0,0)],.024,n=6) for x in(-1.0,-.22,.56)]; return m
@model
def prop_shelter():      # a bus stop to sit in
    m=M('prop_shelter'); m.surf('concrete',CONC); m.box((4.0,.10,1.7),(0,.05,0),bevel=.02); m.col(0x3a4a58); [m.box((.08,2.35,.08),(x,1.27,z),bevel=.008) for x in(-1.8,1.8) for z in(-.70,)]; [m.box((.08,2.35,.08),(x,1.27,.45),bevel=.008) for x in(-1.8,)]; m.box((3.9,.09,.09),(0,2.45,-.70)); m.box((3.9,.09,.09),(0,2.52,.45)); m.push((0,2.55,-.10),(-.07,0,0)); m.surf('seam',0x4f7a86); m.box((4.1,.06,1.75),(0,0,0),bevel=.01); m.pop(); m.col((.36,.46,.50),GLASS)
    [m.box((1.12,1.75,.012),(x,1.35,-.70)) for x in(-1.18,0,1.18)]; m.box((.012,1.75,1.0),(-1.80,1.35,-.13)); m.col(0x3a4a58); [m.box((.05,1.9,.05),(x,1.3,-.70)) for x in(-.59,.59)]; m.box((3.6,.05,.05),(0,.45,-.70)); m.surf('planks',0xa8845c,.7); [m.box((2.4,.04,.13),(-.4,.50,-.30-i*.15),bevel=.006) for i in range(3)]; m.col(0x3a4a58); [m.box((.06,.40,.40),(x,.30,-.44)) for x in(-1.4,-.4,.6)]
    m.col(0x2c2e32); m.box((.10,1.75,1.05),(1.80,1.35,-.12),bevel=.012); m.col(0xf2e4c0,SIGN); m.box((.008,1.6,.92),(1.855,1.35,-.12)); m.push((1.8625,1.35,-.12),(0,math.pi/2,0)); m.col(0xc4502c); m.box((.92,.62,.003),(0,.49,0)); m.col(0xf0c040); m.cyl(.20,.003,(-.16,.46,.001),r=(math.pi/2,0,0),n=18); m.col(0x7a1f1a); say(m,'Mercado',(0,-.08,.003),.17,'script',.8,mixed=True); m.col(0x2f5a4e); say(m,'SATURDAYS',(0,-.33,.003),.09,'block',.8); say(m,'8 TO NOON',(0,-.50,.003),.09,'block',.8); m.pop(); return m
@model
def sign_bus():
    m=M('sign_bus'); post(m,2.9,.028); plate(m,.46,.60,(0,2.55,.034),0x24508a,r=.04,rim=WHITE); m.col(WHITE); m.push((0,2.64,.040)); m.box((.24,.17,.003),(0,0,0)); m.col(0x24508a); [m.box((.045,.055,.003),(x,.025,.002)) for x in(-.082,-.028,.028,.082)]; m.col(WHITE); [m.cyl(.020,.003,(x,-.09,0),r=(math.pi/2,0,0),n=10) for x in(-.07,.07)]; m.pop(); say(m,'BUS',(0,2.43,.040),.11,'road'); m.col(0xe8e4d8); m.box((.12,.30,.05),(.0,1.5,.05),bevel=.01); return m
# ---------- signs by the road ----------
def ngon(n,r,a0=0): return [(r*math.cos(a0+TAU*i/n),r*math.sin(a0+TAU*i/n)) for i in range(n)]
def flat(m,P,at,c,z0=0,z1=.0014): m.push(at); m.col(c); m.extrude(P,z0,z1); m.pop()
@model
def sign_stop(): m=M('sign_stop'); uchan(m,2.75); P=ngon(8,.415,math.pi/8); flat(m,P,(0,2.35,.024),0x8a8f92,-.004,0); flat(m,P,(0,2.35,.024),WHITE); flat(m,ngon(8,.390,math.pi/8),(0,2.35,.0255),RED); m.col(WHITE); say(m,'STOP',(0,2.35,.0280),.25,'narrow',.66); return m
@model
def sign_yield():
    m=M('sign_yield'); uchan(m,2.5); T=lambda r:[(r*math.cos(a),r*math.sin(a)) for a in(math.pi/6,5*math.pi/6,-math.pi/2)]; flat(m,T(.52),(0,2.15,.024),0x8a8f92,-.004,0); flat(m,T(.52),(0,2.15,.024),WHITE); flat(m,T(.485),(0,2.15,.0255),RED); flat(m,T(.255),(0,2.15,.0270),WHITE); m.col(RED); say(m,'YIELD',(0,2.19,.0290),.075,'narrow',.30); return m
def rect(name,w,h,lines,c=WHITE,ink=0x1d1e20,y=2.2,face='road',rim=None,post_=1,extra=None):
    def f():
        m=M(name); uchan(m,y+h/2+.03); plate(m,w,h,(0,y,.024),c,r=.035,rim=rim if rim is not None else ink); 
        for t,dy,sz in lines: m.col(ink); say(m,t,(0,y+dy,.0290),sz,face,w*.86)
        if extra: extra(m,y)
        return m
    f.__name__=name; ALL[name]=f
rect('sign_speed30',.60,.75,[('SPEED',.24,.095),('LIMIT',.12,.095),('30',-.13,.28)]); rect('sign_speed45',.60,.75,[('SPEED',.24,.095),('LIMIT',.12,.095),('45',-.13,.28)]); rect('sign_speed20',.60,.95,[('SCHOOL',.36,.10),('SPEED',.20,.085),('LIMIT',.09,.085),('20',-.12,.26),('WHEN FLASHING',-.35,.05)])
rect('sign_noparking',.30,.45,[('NO',.13,.085),('PARKING',.02,.065),('ANY TIME',-.08,.05)],ink=RED); rect('sign_oneway',.90,.30,[('ONE WAY',0,.13)],c=0x1d1e20,ink=WHITE,rim=WHITE); rect('sign_deadend',.6,.6,[('DEAD',.09,.13),('END',-.09,.13)],c=0xe8b322,rim=0x1d1e20)
rect('sign_wrongway',.90,.60,[('WRONG',.12,.17),('WAY',-.12,.17)],c=RED,ink=WHITE,rim=WHITE,y=1.9); rect('sign_flood',.75,.75,[('ROAD MAY',.14,.10),('FLOOD',-.04,.14)],c=0xe8b322,rim=0x1d1e20); rect('sign_reserved',.30,.45,[('RESERVED',.15,.045),('PARKING',.08,.045)],ink=BLUE,y=1.6,extra=lambda m,y:(m.col(BLUE),m.box((.18,.18,.0012),(0,y-.08,.0285)),m.col(WHITE),m.cyl(.018,.0012,(-.01,y-.025,.0293),r=(math.pi/2,0,0),n=8),m.tube([(-.01,y-.05,.030),(-.005,y-.095,.030),(.04,y-.095,.030),(.055,y-.135,.030)],.007,n=3),m.tube([(-.02+.045*math.cos(a),y-.105+.045*math.sin(a),.030) for a in np.linspace(2.2,5.9,8)],.006,n=3,caps=False)))
def diamond(name,draw):
    def f(): m=M(name); uchan(m,2.75); m.push((0,2.3,0),(0,0,math.pi/4)); plate(m,.75,.75,(0,0,.024),0xe8b322,r=.05,rim=0x1d1e20); m.pop(); m.push((0,2.3,.0290)); m.col(0x1d1e20); draw(m); m.pop(); return m
    f.__name__=name; ALL[name]=f
def stick(m,x,y,h,lean=0): m.cyl(h*.115,.0015,(x+lean*h*.2,y+h*.40,0),r=(math.pi/2,0,0),n=10); m.tube([(x+lean*h*.15,y+h*.24,0),(x,y-.02*h,0)],h*.075,n=4); m.tube([(x,y,0),(x-h*.16,y-h*.42,0)],h*.05,n=4); m.tube([(x,y,0),(x+h*.18,y-h*.40,0)],h*.05,n=4); m.tube([(x+lean*h*.12,y+h*.20,0),(x-h*.18,y+h*.02,0)],h*.04,n=4); m.tube([(x+lean*h*.12,y+h*.20,0),(x+h*.19,y+h*.06,0)],h*.04,n=4)
diamond('sign_ped',lambda m: stick(m,0,.02,.50,.6)); diamond('sign_school',lambda m:(stick(m,-.10,.0,.42,.4),stick(m,.13,-.03,.34,.4))); diamond('sign_bump',lambda m: say(m,'BUMP',(0,0,0),.17,'narrow',.62)); diamond('sign_deer',lambda m:(m.box((.24,.12,.0015),(0,0,0),bevel=0),m.box((.05,.16,.0015),(.13,.09,0),r=(0,0,-.4)),m.box((.12,.05,.0015),(.19,.17,0)),[m.box((.022,.20,.0015),(x,-.14,0),r=(0,0,k)) for x,k in((-.10,.25),(-.05,-.1),(.07,.1),(.11,-.35))],[m.box((.014,.13,.0015),(.15+q,.25,0),r=(0,0,k)) for q,k in((0,.3),(.04,-.3))])); diamond('sign_signal',lambda m:(m.box((.17,.40,.0012),(0,0,0)),[(m.col(c),m.cyl(.045,.0015,(0,y,.0004),r=(math.pi/2,0,0),n=10)) for c,y in((RED,.12),(0xf0c84a,0),(GREEN,-.12))])); diamond('sign_curve',lambda m: m.tube([(-.06,-.22,0),(-.06,-.02,0),(.02,.10,0),(.12,.18,0)],.032,n=4)); diamond('sign_cross',lambda m:(m.box((.07,.44,.0015),(0,0,0)),m.box((.44,.07,.0015),(0,0,0))))
@model
def sign_street():      # two green blades on a post; names are set by signs.js
    m=M('sign_street'); post(m,2.95,.03); m.col(0x17603c); m.box((.95,.20,.006),(0,2.80,0)); m.box((.006,.20,.95),(0,2.58,0)); m.col(GALV); m.box((.04,.05,.05),(0,2.69,0)); return m
@model
def sign_exit():
    m=M('sign_exit'); [m.push((x,0,0)) and (m.col(GALV),m.box((.10,2.6,.10),(0,1.3,-.06)),m.pop()) for x in(-.7,.7)]; plate(m,2.2,1.5,(0,2.7,0),GREEN,t=.02,r=.10,rim=WHITE); m.col(WHITE); say(m,'EXIT',(-.05,2.95,.004),.42,'road',1.6); m.tube([(-.35,2.30,.006),(.28,2.42,.006)],.04,n=4); m.mesh([(.22,2.54,.006),(.62,2.49,.006),(.30,2.25,.006)],[(0,2,1)],uv=[((0,0),)*3]); return m
@model
def prop_gantry():      # over a highway: two legs, a truss, room for signs (signs.js hangs them)
    m=M('prop_gantry'); W=16.; m.surf('concrete',CONC); [m.box((1.0,.7,1.0),(s*W/2,.35,0),bevel=.05) for s in(-1,1)]; m.col(GALV)
    for s in(-1,1): m.cyl(.20,6.9,(s*W/2,.7,0),r1=.17,n=10)
    for y in(6.35,7.45):
        for z in(-.32,.32): m.box((W,.09,.09),(0,y,z))
    n=14
    for i in range(n): x0=-W/2+W*i/n; x1=x0+W/n; [m.tube([(x0,6.35 if i%2 else 7.45,z),(x1,7.45 if i%2 else 6.35,z)],.028,n=4) for z in(-.32,.32)]
    m.box((W-1,.03,.7),(0,6.12,.75)); return m
@model
def sign_guide():      # a big green board to hang from a gantry or stand by the road
    m=M('sign_guide'); plate(m,4.6,2.6,(0,1.3,0),GREEN,t=.05,r=.18,rim=WHITE); m.col(GALV); [m.box((.08,2.5,.08),(x,1.3,-.09)) for x in(-1.6,0,1.6)]; return m
@model
def sign_railroad():
    m=M('sign_railroad'); post(m,4.2,.055); 
    for a in(.7,-.7): m.push((0,3.75,.07+(.012 if a>0 else 0)),(0,0,a)); m.col(WHITE); m.box((1.5,.24,.012),(0,0,0)); m.col(0x1d1e20); say(m,'RAILROAD' if a<0 else 'CROSSING',(0,0,.0072),.13,'narrow',1.25); m.pop()
    m.col(0x1d1e20); m.box((.95,.05,.05),(0,2.75,.05)); 
    for s in(-1,1): m.cyl(.23,.02,(s*.42,2.75,.07),r=(math.pi/2,0,0),n=18); m.col(0xb8281e); m.cyl(.11,.05,(s*.42,2.75,.09),r=(math.pi/2,0,0),n=14); m.col(0x1d1e20)
    return m
@model
def prop_crossgate():
    m=M('prop_crossgate'); m.surf('concrete',CONC); m.box((.8,.2,.8),(0,.1,0),bevel=.03); m.col(GALV); m.cyl(.07,1.4,(0,.2,0),n=8); m.box((.45,.55,.4),(0,1.1,0),bevel=.03); m.part('arm',(0,1.15,.26)); m.push((0,1.15,.26)); 
    for i in range(12): m.col(RED if i%2 else WHITE); m.box((.42,.12-.004*i,.03),(.35+i*.42,0,0))
    m.col(0x55595e); m.box((.7,.22,.10),(-.35,0,0),bevel=.02); m.pop(); m.body(); return m
# ---------- road works ----------
def stripes(m,x0,x1,y0,y1,z,n,a=ORANGE,b=WHITE,lean=.06):      # slanted bars of two colours
    w=(x1-x0)/n
    for i in range(n): xa=x0+i*w; m.col(a if i%2 else b); lo=[max(x0,min(x1,xa-lean)),max(x0,min(x1,xa+w-lean))]; hi=[max(x0,min(x1,xa+lean)),max(x0,min(x1,xa+w+lean))]; lo[0]=x0 if i==0 else lo[0]; hi[0]=x0 if i==0 else hi[0]; lo[1]=x1 if i==n-1 else lo[1]; hi[1]=x1 if i==n-1 else hi[1]; m.mesh([(lo[0],y0,z),(lo[1],y0,z),(hi[1],y1,z),(hi[0],y1,z)],[(0,1,2,3)],uv=[((0,0),)*4])
@model
def prop_cone(): m=M('prop_cone'); m.col(0x2a2b2e); m.box((.38,.03,.38),(0,.015,0),bevel=.008); m.col(ORANGE); m.lathe([(.145,.03),(.12,.16)],14,caps=False); m.lathe([(.12,.16),(.105,.27)],14,caps=False); m.col(WHITE); m.lathe([(.105,.27),(.082,.42)],14,caps=False); m.col(ORANGE); m.lathe([(.082,.42),(.072,.48)],14,caps=False); m.col(WHITE); m.lathe([(.072,.48),(.060,.56)],14,caps=False); m.col(ORANGE); m.lathe([(.060,.56),(.036,.70),(.030,.715)],14); return m
@model
def prop_barrel():      # the orange barrel, the city's true bird
    m=M('prop_barrel'); m.col(0x2a2b2e); m.lathe([(.36,0),(.38,.04),(.36,.10),(.27,.11)],16); m.col(ORANGE); P=[(.285,.08,0),(.275,.26,0),(.285,.27,0)]; m.lathe([(.285,.09),(.278,.24)],16,caps=False)
    for i in range(4): y=.24+i*.17; m.col(WHITE if i%2==0 else ORANGE); m.lathe([(.278-i*.012,y),(.272-i*.012,y+.165)],16,caps=False); m.col(ORANGE); m.lathe([(.272-i*.012,y+.165),(.266-i*.012,y+.17)],16,caps=False)
    m.lathe([(.230,.92),(.215,.97),(.12,.985)],16); m.box((.26,.07,.03),(0,1.02,0),bevel=.01); m.col(0xe8942a,NIGHT); m.cyl(.075,.03,(.0,1.13,-.015),r=(math.pi/2,0,0),n=14,bevel=.008); m.col(0x2a2b2e); m.box((.05,.06,.04),(0,1.06,0)); return m
@model
def prop_sawhorse():
    m=M('prop_sawhorse'); m.col(0xd8d4c8); [m.tube([(x,0,z),(x,1.06,0)],.022,n=5) for x in(-.85,.85) for z in(-.32,.32)]
    for y in(.93,.55): m.col(WHITE); m.box((2.0,.20,.03),(0,y,0)); stripes(m,-1,1,y-.10,y+.10,.0165,8); m.push(r=(0,math.pi,0)); stripes(m,-1,1,y-.10,y+.10,.0165,8); m.pop()
    m.col(0xffa52a,NIGHT); m.cyl(.085,.05,(.85,1.18,-.025),r=(math.pi/2,0,0),n=12,bevel=.012); m.col(0xd8a51d); m.box((.10,.10,.07),(.85,1.08,0)); return m
@model
def prop_barrier(): m=M('prop_barrier'); m.surf('concrete',0xd6cfc0); R=[(-.30,0),(.30,0),(.30,.08),(.17,.30),(.10,.82),(-.10,.82),(-.17,.30),(-.30,.08)]; m.loft([[(x,y,z) for z,y in R] for x in(1.5,-1.5)],bevel=.012); return m
@model
def prop_barrier_water(): m=M('prop_barrier_water'); m.tint(0); R=[(-.26,0),(.26,0),(.26,.18),(.15,.36),(.12,.95),(-.12,.95),(-.15,.36),(-.26,.18)]; m.loft([[(x*1,y,z*k) for z,y in R] for x,k in((.9,.96),(.86,1),(.3,1),(.27,.9),(-.27,.9),(-.3,1),(-.86,1),(-.9,.96))]); m.meta['paint']=[dict(n='plastic',c='#e2661c')]; return m
@model
def prop_guardrail(): m=M('prop_guardrail'); m.surf('planks',0x8a7860,.6); [m.box((.15,.75,.20),(x,.36,-.12)) for x in(-1.0,1.0)]; m.col(0xb0b6b8); R=[(-.0,.42),(.045,.48),(.0,.545),(.045,.61),(.0,.70)]; V=[(x,y,z) for x in(-2,2) for z,y in R]; m.mesh(V,[(j,j+5,j+6,j+1) for j in range(4)]+[(j+1,j+6,j+5,j) for j in range(4)],uv=[((0,0),)*4]*8,angle=70); [m.box((.10,.10,.10),(x,.56,-.04)) for x in(-1,1)]; return m
@model
def sign_roadwork(): m=M('sign_roadwork'); m.col(GALV); m.tube([(-.5,0,.35),(0,1.0,0)],.02,n=5); m.tube([(.5,0,.35),(0,1.0,0)],.02,n=5); m.tube([(0,0,-.5),(0,1.7,.02)],.02,n=5); m.push((0,1.35,.03),(0,0,math.pi/4)); plate(m,.95,.95,(0,0,0),ORANGE,r=.05,rim=0x1d1e20); m.pop(); m.col(0x1d1e20); say(m,'ROAD',(0,1.47,.006),.17,'narrow',.7); say(m,'WORK',(0,1.24,.006),.17,'narrow',.7); return m
@model
def sign_message():      # a trailer that says things
    m=M('sign_message'); m.col(ORANGE); m.box((1.2,.16,2.0),(0,.55,0),bevel=.02); m.box((.12,2.0,.12),(0,1.5,0)); m.col(BLACK); [m.cyl(.32,.18,(s*.62-(.09 if s>0 else -.09),.32,-.2),r=(0,0,-s*math.pi/2),n=16) for s in(-1,1)]; m.col(0x1a1b1d); m.box((2.6,1.35,.14),(0,3.0,0),bevel=.02); m.col(0xf0a02a,SHINE); say(m,'LANE CLOSED',(0,3.35,.074),.24,'road',2.35); say(m,'EXPECT',(0,3.0,.074),.24,'road',2.35); say(m,'DELAYS',(0,2.66,.074),.24,'road',2.35); m.col(0x26406a); m.push((0,3.85,0),(-.5,0,0)); m.box((1.9,.05,.75),(0,0,0)); m.pop(); m.col(ORANGE); m.tube([(0,.55,1.0),(0,.50,1.6)],.04,n=6); return m
@model
def prop_cable_barrier(): m=M('prop_cable_barrier'); m.col(GALV); [m.box((.05,.95,.08),(x,.47,0)) for x in(-2,2)]; [m.tube([(-3.9,y,0),(3.9,y,0)],.012,n=4,caps=False) for y in(.42,.58,.74,.9)]; return m
@model
def prop_bridge_rail(): m=M('prop_bridge_rail'); m.surf('concrete',0xd2cbbb); m.box((3.0,.35,.30),(0,.175,0)); m.box((3.0,.26,.34),(0,.88,0),bevel=.01); [m.box((.55,.42,.26),(x,.55,0)) for x in(-1.2,-.1,1.0)]; return m

# ---------- billboards: a frame, and the pictures that go on it (invented, all of them) ----------
@model
def prop_billboard():
    m=M('prop_billboard'); m.col(0x7c8488); m.cyl(.42,.08,(0,0,0),n=14); m.cyl(.30,5.7,(0,.05,0),r1=.27,n=14); m.box((6.2,.24,.30),(0,5.80,0),bevel=.02); [m.box((.12,2.9,.12),(x,7.35,0)) for x in(-2.4,-.8,.8,2.4)]; m.col(0x5c6266); m.box((6.55,2.95,.18),(0,7.55,0),bevel=.02); m.col(0x4a4f53)
    for s in(-1,1): m.box((6.3,.04,.62),(0,5.98,s*.42)); [m.box((.03,.42,.03),(x,6.2,s*.72)) for x in(-3,-1,1,3)]; m.box((6.3,.03,.03),(0,6.4,s*.72)); [m.tube([(x,6.0,s*.70),(x,6.05,s*1.05),(x,6.16,s*1.14)],.02,n=4) for x in(-2,0,2)]; m.col(0xfff0d0,NIGHT); [m.box((.34,.05,.14),(x,6.20,s*1.14),r=(s*.6,0,0)) for x in(-2,0,2)]; m.col(0x4a4f53)
    return m
def poly(m,P,c,z=0):
    m.col(c); A=sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P))); P=P if A>0 else P[::-1]; V=[(x,y,z) for x,y in P]; m.mesh(V,[tuple(range(len(V)))],uv=[((0,0),)*len(V)])
def disc(m,x,y,r,c,z=0,n=18,ry=None): poly(m,[(x+r*math.cos(TAU*i/n),y+(ry or r)*math.sin(TAU*i/n)) for i in range(n)],c,z)
def curve(P,n=6): return [tuple(p) for p in spline([np.array(p,float) for p in P],n)]
ADS=[]
def ad(bg,*lines,pic=None,low=None): ADS.append((bg,lines,pic,low))
def sun(m): disc(m,-1.95,.05,.95,0xf6c545,.004,24); [poly(m,[(-1.95+1.05*math.cos(a-.09),.05+1.05*math.sin(a-.09)),(-1.95+1.38*math.cos(a),.05+1.38*math.sin(a)),(-1.95+1.05*math.cos(a+.09),.05+1.05*math.sin(a+.09))],0xf6c545,.004) for a in np.linspace(0,TAU,17)[:-1]]
def boot(m): poly(m,curve([(-2.55,1.05),(-1.85,1.10),(-1.80,.2),(-1.70,-.35),(-1.25,-.62),(-.95,-.80),(-.95,-.98),(-1.75,-.96),(-2.10,-.82),(-2.25,-1.0),(-2.62,-1.0),(-2.62,-.4),(-2.48,.2)],3),0x7a3f22,.004); poly(m,curve([(-2.40,.80),(-2.0,.82),(-1.98,.25),(-2.2,-.05),(-2.38,.25)],3),0xe0a85a,.006); poly(m,[(-2.62,-1.0),(-2.25,-1.0),(-2.25,-1.12),(-2.60,-1.12)],0x3a2015,.006); poly(m,[(-1.95,-.97),(-.93,-.97),(-.93,-1.05),(-1.95,-1.05)],0x3a2015,.006)
def tamal(m): [(poly(m,curve([(-2.7+d,-.75+e),(-2.0+d,-.92+e),(-1.2+d,-.6+e),(-1.0+d,-.35+e),(-1.6+d,-.18+e),(-2.4+d,-.3+e)],4),0xd9b35c,.004+k*.002),poly(m,curve([(-2.55+d,-.62+e),(-1.9+d,-.74+e),(-1.4+d,-.55+e),(-1.7+d,-.36+e),(-2.3+d,-.42+e)],4),0xf0dca0,.005+k*.002)) for k,(d,e) in enumerate(((0,-.1),(.25,.28),(-.05,.66)))]; [poly(m,curve([(-2.1+q,1.0),(-2.0+q,1.12),(-2.12+q,1.24),(-2.0+q,1.34),(-1.96+q,1.30),(-2.04+q,1.22),(-1.92+q,1.10),(-2.04+q,.98)],3),0xffffff,.004) for q in(0,.35,.7)]
def cup(m): poly(m,[(-2.6,.55),(-1.35,.55),(-1.5,-.75),(-2.45,-.75)],0xf4ecd8,.004); poly(m,[(-2.52,.42),(-1.43,.42),(-1.46,.18),(-2.49,.18)],0x4a2c1c,.006); m.col(0xf4ecd8); m.tube([(-1.45,.35,.004),(-1.08,.30,.004),(-1.08,-.25,.004),(-1.46,-.35,.004)],.07,n=4); [poly(m,curve([(-2.3+q,.75),(-2.2+q,.95),(-2.32+q,1.12),(-2.22+q,1.28),(-2.14+q,1.26),(-2.22+q,1.12),(-2.1+q,.94),(-2.2+q,.74)],3),0xffffff,.004) for q in(0,.42)]
def truck(m): poly(m,[(-2.9,-.55),(-2.9,.02),(-1.95,.05),(-1.72,.58),(-1.05,.58),(-.88,.06),(-.30,-.02),(-.25,-.55)],0xb3271f,.004); poly(m,[(-1.62,.48),(-1.38,.48),(-1.38,.10),(-1.80,.10)],0xbfe0ea,.006); poly(m,[(-1.30,.48),(-1.10,.48),(-.98,.10),(-1.30,.10)],0xbfe0ea,.006); [(disc(m,x,-.60,.27,0x1d1e20,.006),disc(m,x,-.60,.13,0xc8ccd0,.008)) for x in(-2.35,-.80)]
def pecan(m): [(disc(m,x,y,.42,c,.004+k*.002,16,ry=.62),poly(m,curve([(x-.05,y+.5),(x+.04,y+.2),(x-.06,y-.1),(x+.03,y-.5),(x+.07,y-.5),(x-.0,y-.1),(x+.09,y+.2),(x+.0,y+.5)],3),0x4a2a16,.006+k*.002)) for k,(x,y,c) in enumerate(((-2.35,.1,0x8a5430),(-1.7,-.2,0x9c6238),(-1.95,.55,0x7a4826)))]
def bonnet(m): 
    for x,h in((-2.5,.3),(-1.95,.75),(-1.4,.4)):
        poly(m,[(x-.03,-1.2),(x+.03,-1.2),(x+.02,h),(x-.02,h)],0x4f8a3c,.004); n=0
        for j in range(7): w=.30-.035*j; [disc(m,x+s*w*.6,h-1.0+j*.20,.13-.008*j,0x3c56b8 if j<5 else 0xf0ecf4,.005+.0004*j,8) for s in(-1,0,1)]
def pop(m): poly(m,[(-2.4,-.35)]+[(-1.95+.45*math.cos(a),.75+.45*math.sin(a)) for a in np.linspace(math.pi,0,9)]+[(-1.5,-.35)],0xe85a7a,.004); poly(m,[(-2.4,-.35),(-1.5,-.35),(-1.5,.15),(-2.4,.30)],0xf6c545,.006); poly(m,[(-2.05,-1.05),(-1.85,-1.05),(-1.85,-.35),(-2.05,-.35)],0xe8d4a8,.004)
def drop(m): poly(m,curve([(-1.95,1.05),(-1.6,.35),(-1.35,-.25),(-1.55,-.75),(-1.95,-.92),(-2.35,-.75),(-2.55,-.25),(-2.3,.35)],4),0xf4fbff,.004); poly(m,curve([(-2.3,-.3),(-2.2,-.6),(-1.95,-.72),(-2.1,-.5),(-2.15,-.2)],3),0x7ec4e8,.006)
def guitar(m): disc(m,-2.05,-.45,.55,0xc8772e,.004); disc(m,-1.75,.05,.42,0xc8772e,.0045); disc(m,-1.95,-.30,.17,0x2a1a12,.006); m.push((-1.6,.45,.007),(0,0,-.52)); m.box((.12,1.4,.001),(0,.3,0)); m.pop(); m.col(0x2a1a12); m.push((-1.15,1.1,.009),(0,0,-.52)); m.box((.20,.34,.001),(0,.1,0)); m.pop()
def scales(m): m.col(0xf0c040); m.box((.07,1.5,.002),(-2.0,-.05,.004)); m.box((1.5,.07,.002),(-2.0,.62,.005)); m.box((.7,.08,.002),(-2.0,-.82,.004)); [(m.tube([(-2.0+s*.7,.62,.005),(-2.0+s*.95,-.05,.005)],.014,n=3),m.tube([(-2.0+s*.7,.62,.005),(-2.0+s*.45,-.05,.005)],.014,n=3),poly(m,[(-2.0+s*.7+.30*math.cos(a),-.05+.24*math.sin(a)) for a in np.linspace(math.pi,TAU,9)],0xf0c040,.005)) for s in(-1,1)]
def snow(m): m.col(0xffffff); [m.box((.09,1.7,.002),(-2.0,0,.004),r=(0,0,k*math.pi/3)) for k in range(3)]; [(m.push((-2.0,0,.004),(0,0,k*math.pi/3)),m.box((.30,.07,.002),(.09,.55,0),r=(0,0,.7)),m.box((.30,.07,.002),(-.09,.55,0),r=(0,0,-.7)),m.pop()) for k in range(6)]
def house(m): poly(m,[(-2.7,-.8),(-1.3,-.8),(-1.3,.2),(-2.7,.2)],0xe8dcc0,.004); poly(m,[(-2.95,.2),(-1.05,.2),(-2.0,1.0)],0xb4532f,.005); poly(m,[(-2.15,-.8),(-1.85,-.8),(-1.85,-.1),(-2.15,-.1)],0x2f5a6a,.006); [poly(m,[(x,-.45),(x+.3,-.45),(x+.3,-.05),(x,-.05)],0x7ec4e8,.006) for x in(-2.55,-1.75+.02)]
def bus(m): poly(m,[(-2.9,-.6),(-.7,-.6),(-.7,.62),(-2.8,.62),(-2.9,.4)],0xf4ecd8,.004); [poly(m,[(x,.02),(x+.34,.02),(x+.34,.44),(x,.44)],0x3a5a6a,.006) for x in(-2.78,-2.36,-1.94,-1.52,-1.10)]; poly(m,[(-2.9,-.28),(-.7,-.28),(-.7,-.14),(-2.9,-.14)],0xc8402c,.006); [(disc(m,x,-.62,.22,0x1d1e20,.007),disc(m,x,-.62,.10,0xc8ccd0,.009)) for x in(-2.4,-1.15)]
ad(0xb3372a,('Tamales Lupita',.42,.62,'script',0xfff2d8),('BY THE DOZEN',-.42,.34,'block',0xf6c545),pic=tamal); ad(0xf0d9a4,('BIG RAY BOOTS',.35,.50,'slab',0x5a2a18),('2,000 pairs in stock',-.40,.30,'round',0x8c2e20),pic=boot); ad(0x1f2f4a,('HURT IN A WRECK?',.50,.38,'block',0xffffff),('VERA & VERA',-.02,.52,'slab',0xf0c040),('ATTORNEYS AT LAW',-.62,.26,'road',0xd8dce4),pic=scales)
ad(0x2f86b8,('DRINK WATER',.35,.52,'block',0xffffff),('Before you are thirsty',-.35,.32,'round',0xfff0b8),pic=drop); ad(0xe8e0cc,('MISSION COFFEE',.35,.42,'slab',0x4a2c1c),('Open at 5',-.40,.46,'script',0xb4532f),pic=cup); ad(0xf2ead6,('JUST TRUCKS',.40,.56,'block',0x24466e),('LONE OAK AUTO  EXIT 144',-.42,.26,'narrow',0xb3271f),pic=truck); ad(0x3f7a4a,('PECANS',.40,.72,'slab',0xfff2d8),('Shelled or not',-.45,.38,'brush',0xf6d070),pic=pecan)
ad(0xdfe8f0,('BLUEBONNET REALTY',.35,.36,'slab',0x2a3f8a),('Come see the house',-.40,.36,'script',0x3f7a4a),pic=bonnet); ad(0x2aa0a0,('PALETAS',.35,.72,'round',0xfff4d8),('Mango. Coco. Tamarindo.',-.45,.30,'brush',0xfff4d8),pic=pop); ad(0x2a1f3a,('CONJUNTO NIGHTS',.38,.40,'slab',0xf6c545),('Every Friday by the river',-.38,.30,'script',0xffffff),pic=guitar); ad(0x3c7fc0,('COLD AIR TODAY',.38,.44,'block',0xffffff),('HILL COUNTRY A/C',-.42,.32,'narrow',0xfff0b8),pic=snow); ad(0xf6c545,('SAVE A LITTLE',.38,.46,'block',0x2a3a4a),('SOL ELECTRIC CO-OP',-.40,.28,'road',0x9a3a1a),pic=sun)
ad(0x5a8a5c,('FIRST HOME?',.38,.52,'block',0xffffff),('River City Credit Union',-.40,.30,'round',0xfff0b8),pic=house); ad(0x2a4f7a,('RIDE. READ. REST.',.35,.38,'road',0xffffff),('The bus goes there',-.40,.34,'round',0xf6c545),pic=bus)
def mk_ad(i,q):
    bg,lines,pic,low=q
    def f():
        m=M(f'sign_ad{i:02d}'); m.col(bg); m.box((6.30,2.70,.02),(0,1.35,0)); m.push((0,1.35,.0125)); (pic(m) if pic else 0); wide=pic in(truck,bus); cx=(1.32 if wide else 1.05) if pic else 0
        for t,y,h,face,c in lines: m.col(c); say(m,t,(cx,y,.010),h,face,(3.25 if wide else 3.75) if pic else 5.8,mixed=face in('round','script','brush') or t!=t.upper())
        m.pop(); return m
    f.__name__=f'sign_ad{i:02d}'; ALL[f.__name__]=f
for i,q in enumerate(ADS): mk_ad(i+1,q)
# ---------- signs that stand by a shop ----------
@model
def sign_pylon():      # the tall one of a shopping center: signs.js letters its boards
    m=M('sign_pylon'); m.surf('limestone',0xdccca6); m.box((3.2,1.1,.9),(0,.55,0),bevel=.03); m.col(0x4a4038); [m.box((.34,7.6,.34),(x,4.8,0),bevel=.02) for x in(-1.35,1.35)]; m.surf('stucco',0xe0c8a0); m.box((3.5,1.5,.60),(0,8.1,0),bevel=.03); m.surf('tileroof',0xa85e40); m.push((0,8.95,0)); m.loft([[(-1.95,-.08,-.5),(1.95,-.08,-.5),(1.95,-.08,.5),(-1.95,-.08,.5)],[(-1.5,.42,-.06),(1.5,.42,-.06),(1.5,.42,.06),(-1.5,.42,.06)]]); m.pop()
    for i in range(4): y=6.75-i*1.12; m.col(0x3a3630); m.box((2.6,1.02,.36),(0,y,0),bevel=.02); m.col(0xf4efe2,SIGN); m.box((2.48,.90,.38),(0,y,0))
    return m
@model
def sign_monument(): m=M('sign_monument'); m.surf('limestone',0xe2d6ba); m.box((3.4,.45,.7),(0,.22,0),bevel=.03); m.box((.6,1.7,.62),(-1.45,.95,0),bevel=.03); m.surf('stucco',0xe8dcc4); m.box((2.6,1.15,.42),(.25,1.0,0),bevel=.03); m.surf('limestone',0xe2d6ba); m.box((.72,.14,.74),(-1.45,1.86,0),bevel=.03); m.box((2.75,.12,.54),(.25,1.62,0),bevel=.03); return m
@model
def sign_gas():      # prices, big enough to read from the freeway
    m=M('sign_gas'); m.col(0xd8dadc); [m.box((.22,6.2,.22),(x,3.1,0),bevel=.01) for x in(-1.1,1.1)]; m.col(0xb3271f); m.box((2.8,1.25,.40),(0,6.3,0),bevel=.04); m.col(0xffffff,SIGN); say(m,'ESTRELLA',(0,6.42,.203),.40,'round',2.4,both=.406); say(m,'GAS',(0,5.95,.203),.26,'block',2.4,both=.406)
    for i,(k,v) in enumerate((('UNLEADED','2.89'),('PLUS','3.29'),('DIESEL','3.19'))): y=5.15-i*.88; m.col(0x1d1f22); m.box((2.5,.80,.32),(0,y,0),bevel=.02); m.col(0xf4efe2,SIGN); say(m,k,(-1.12,y,.163),.17,'narrow',.95,align='l'); m.col(0x7fe08a if i<2 else 0xf0c040,SHINE); say(m,v,(1.10,y,.163),.42,'road',1.2,align='r')
    return m
@model
def sign_open(): m=M('sign_open'); m.col(0x1a1b1d); m.box((.62,.30,.03),(0,.15,0),bevel=.01); m.col(0xff5a4a,SHINE); say(m,'OPEN',(0,.15,.017),.13,'neon',.46); m.col(0x5ab8ff,SHINE); m.tube([(x,.15+y,.020) for x,y in rrect(.55,.235,.05,2)]+[(.275,.15+.0675,.020)],.006,n=4,caps=False); return m
# ---------- a gas station ----------
@model
def prop_gaspump():
    m=M('prop_gaspump'); m.surf('concrete',CONC); m.box((1.2,.15,.95),(0,.075,0),bevel=.03); m.col(0xe8e6de); m.box((.66,1.45,.42),(0,.87,0),bevel=.035); m.tint(0); m.box((.72,.30,.48),(0,1.74,0),bevel=.03); m.box((.665,.20,.425),(0,.38,0)); m.col(0x1d2226)
    for s in(1,-1):
        m.push(r=(0,0 if s>0 else math.pi,0)); m.col(0x24282c); m.box((.50,.40,.012),(0,1.28,.213),bevel=.004); m.col(0x9fd0c0,SHINE); say(m,'0.00',(.0,1.36,.221),.075,'road',.4); m.col(0xe8e4d8); [m.box((.12,.07,.006),(x,1.18,.221)) for x in(-.15,0,.15)]; m.col(0x1a1b1d); m.box((.12,.26,.07),(.40-.02,1.05,.10),bevel=.015); m.box((.05,.05,.16),(.40,1.20,.10),bevel=.01); m.tube([(.40,1.18,.0),(.50,1.45,.02),(.55,1.0,.05),(.50,.50,.05),(.38,.32,.02)],.018,n=5); m.pop()
    m.meta['paint']=[dict(n='brand',c='#b3271f')]; return m
@model
def prop_gascanopy():      # 12 by 7, over four pumps
    m=M('prop_gascanopy'); m.col(0xd8dadc); [m.box((.36,4.7,.36),(x,2.35,0),bevel=.02) for x in(-3.6,3.6)]; m.col(0xeceae2); m.box((12.2,.12,7.2),(0,4.72,0)); m.tint(0); [m.box((12.4,.85,.10),(0,5.05,s*3.65)) for s in(-1,1)]; [m.box((.10,.85,7.4),(s*6.2,5.05,0)) for s in(-1,1)]; m.col(0xffffff); [m.box((12.45,.10,.12),(0,4.86,s*3.65)) for s in(-1,1)]; m.col(0xb8bab4); m.box((12.2,.05,7.2),(0,5.35,0)); m.col(0xfff6e0,NIGHT); [m.box((.55,.03,.55),(x,4.65,z)) for x in(-4.5,-1.5,1.5,4.5) for z in(-2,2)]; m.col(0xffffff,SIGN); say(m,'ESTRELLA',(-3.4,5.10,3.705),.48,'round',4); m.meta['paint']=[dict(n='brand',c='#b3271f')]; return m
# ---------- flags and party ----------
@model
def prop_flagpole(): m=M('prop_flagpole'); m.surf('concrete',CONC); m.cyl(.42,.14,(0,0,0),n=14,bevel=.02); m.col(0xc8ccd0); m.cyl(.07,8.55,(0,.12,0),r1=.035,n=10); m.col(0xd8a838); m.ball(.085,(0,8.72,0),n=10,m=6); m.col(0xe8e4d8); m.tube([(.09,8.5,0),(.09,1.2,0)],.006,n=3); return m
def flag(name,draw,W=1.8,H=1.2):
    def f():
        m=M(name); n=14; wave=lambda x: .10*math.sin(x*3.6+.4)*min(1,x*1.4)+.03*math.sin(x*9)
        def cell(x0,x1,y0,y1,c):
            k=max(1,int(math.ceil((x1-x0)/.13))); m.col(c,WIND); V=[]
            for i in range(k+1): x=x0+(x1-x0)*i/k; V+=[(x,y0-.02*x,wave(x)),(x,y1-.02*x,wave(x))]
            m.mesh(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(k)]+[(2*i+1,2*i+3,2*i+2,2*i) for i in range(k)],uv=[((0,0),)*4]*(2*k))
        draw(m,cell,wave,W,H); return m
    f.__name__=name; ALL[name]=f
def star(m,cx,cy,r,wave,c=WHITE,z=.006,k=5):
    P=[(cx+(r if i%2==0 else r*.40)*math.cos(math.pi/2+i*math.pi/k),cy+(r if i%2==0 else r*.40)*math.sin(math.pi/2+i*math.pi/k)) for i in range(2*k)]; m.col(c,WIND)
    for s in(1,-1): m.mesh([(cx,cy-.02*cx,wave(cx)+s*z)]+[(x,y-.02*x,wave(x)+s*z) for x,y in P],[(0,1+i,1+(i+1)%(2*k))[::s] for i in range(2*k)],uv=[((0,0),)*3]*(2*k))
flag('prop_flag_tx',lambda m,cell,wave,W,H:(cell(.05,.05+W/3,-H,0,0x1f3c78),cell(.05+W/3,W,-H/2,0,0xf2efe6),cell(.05+W/3,W,-H,-H/2,0xb02a30),star(m,.05+W/6,-H/2,.24,wave)))
flag('prop_flag_us',lambda m,cell,wave,W,H:([cell(.05 if i>6 else .05+W*.4,W,-(i+1)*H/13,-i*H/13,0xb02a30 if i%2==0 else 0xf2efe6) for i in range(13)],cell(.05,.05+W*.4,-7*H/13,0,0x23386e),[star(m,.05+W*.4*(c+.5+(.25 if r%2 else -.25))/5,-7*H/13*(r+.5)/5,.036,wave,z=.005,k=4) for r in range(5) for c in range(5)]))
@model
def prop_papel():      # cut paper on a string, 8 m
    m=M('prop_papel'); Y=lambda t:3.4-math.sin(t*math.pi)*.42; m.col(0x4a4a4a); m.tube([(-4+8*t,Y(t),0) for t in np.linspace(0,1,11)],.008,n=3,caps=False); C=[0xd8372e,0xf0a51e,0x2d8f4e,0xd23f86,0x2a8fb3,0x7a3fa0,0xe8621f]; r=rnd('papel')
    for i in range(13):
        t=(i+.5)/13; x=-4+8*t; y=Y(t); w=.25; h=.42; m.col(C[i%7],WIND); out=[(x-w,y),(x-w,y-h)]+[(x-w+2*w*(k+.5*j)/5,y-h-(.09 if j else 0)) for k in range(5) for j in(1,)]+[(x+w,y-h),(x+w,y)]; out=[(x-w,y),(x-w,y-h)]; 
        for k in range(5): out+=[(x-w+2*w*(k+.5)/5,y-h-.09),(x-w+2*w*(k+1)/5,y-h)]
        out.append((x+w,y)); cut=[]
        for a in range(8): cut.append([(x+.13*math.cos(TAU*a/8-.16),y-.20+.13*math.sin(TAU*a/8-.16)),(x+.05*math.cos(TAU*a/8),y-.20+.05*math.sin(TAU*a/8)),(x+.13*math.cos(TAU*a/8+.16),y-.20+.13*math.sin(TAU*a/8+.16))])
        for q in(-1,1): cut+=[[(x+q*.18-.03,y-.36),(x+q*.18+.03,y-.36),(x+q*.18,y-.29)],[(x+q*.18-.03,y-.06),(x+q*.18,y-.12),(x+q*.18+.03,y-.06)]]
        from shapely.geometry import Polygon as PG
        import shapely
        from panel import cut as tri
        P2,F,_=tri(out,cut,99,99); P=np.stack([P2[:,0],P2[:,1],np.zeros(len(P2))],1); raw(m,P,np.tile((0,0,1.),(len(P),1)),F); raw(m,P-(0,0,.002),np.tile((0,0,-1.),(len(P),1)),F[:,::-1])
    return m
@model
def prop_bulbs(): m=M('prop_bulbs'); Y=lambda t:3.5-math.sin(t*math.pi)*.5; m.col(0x2a2b2e); m.tube([(-4+8*t,Y(t),0) for t in np.linspace(0,1,11)],.009,n=3,caps=False); [(m.col(0x2a2b2e),m.cyl(.018,.05,(-4+8*t,Y(t)-.06,0),n=6),m.col(0xffdf9a,NIGHT),m.ball(.040,(-4+8*t,Y(t)-.10,0),n=7,m=5)) for t in np.linspace(.04,.96,15)]; return m
@model
def prop_umbrella():      # a river table under eight colors
    m=M('prop_umbrella'); m.col(0xd8d2c4); m.cyl(.28,.05,(0,0,0),n=16,bevel=.01); m.cyl(.026,2.45,(0,.05,0),n=8); m.surf('planks',0xc09060,.6); m.cyl(.56,.04,(0,.72,0),n=18,bevel=.008); C=[0xd8372e,0xf0a51e,0x2d8f4e,0x2a6db3,0xd23f86,0xf3cf3a,0xe8621f,0x1f9aa3]
    for i in range(8):
        a,b=TAU*i/8,TAU*(i+1)/8; R=1.45; P=lambda r,t,y:(r*math.cos(t),y,r*math.sin(t)); m.col(C[i]); mid=lambda r,y:[P(r,a,y),P(r*.965,(a+b)/2,y),P(r,b,y)]
        t0=P(.02,a,2.62); r1=mid(R*.5,2.44); r2=mid(R,2.06); lo=mid(R*1.0,1.90); V=[t0]+r1+r2+lo; F=[(0,2,1),(0,3,2),(1,2,5,4),(2,3,6,5),(4,5,8,7),(5,6,9,8)]; m.mesh(V,F+[f[::-1] for f in F],uv=[((0,0),)*len(f) for f in F+F],angle=60)
    m.col(0xd8d2c4); m.ball(.035,(0,2.66,0),n=8,m=5); return m
@model
def prop_patiochair(): m=M('prop_patiochair'); m.tint(0); [m.tube([(s*.21,0,.21),(s*.21,.43,.19),(s*.21,.45,-.18),(s*.21,.86,-.27)],.014,n=5) for s in(-1,1)]; [m.tube([(s*.21,0,-.25),(s*.21,.44,-.16)],.014,n=5) for s in(-1,1)]; [m.box((.42,.012,.045),(0,.445,.17-i*.068)) for i in range(6)]; [m.box((.42,.05,.012),(0,.56+i*.09,-.205-i*.021),r=(-.23,0,0)) for i in range(4)]; m.meta['paint']=[dict(n='metal',c='#2f6b5a')]; return m
@model
def prop_fountain():
    m=M('prop_fountain'); m.surf('limestone',0xe8dcc0); m.lathe([(1.80,0),(1.80,.10),(1.72,.14),(1.70,.42),(1.82,.46),(1.82,.54),(1.52,.54),(1.52,.20)],26,caps=False); m.col(0x5fa8b8); m.lathe([(1.53,.40),(.02,.41)],26,caps=False); m.surf('limestone',0xe8dcc0); m.lathe([(.36,.2),(.30,.55),(.20,.70),(.18,1.0),(.55,1.10),(.82,1.22),(.84,1.28),(.60,1.24),(.18,1.22),(.13,1.55),(.24,1.62),(.38,1.72),(.38,1.76),(.05,1.74)],18,caps=False); m.col(0xbfe6ee); [m.tube([(math.cos(a)*.80,1.27,math.sin(a)*.80),(math.cos(a)*.98,1.12,math.sin(a)*.98),(math.cos(a)*1.10,.42,math.sin(a)*1.10)],lambda t:.014+.014*t,n=4,caps=False) for a in np.linspace(0,TAU,11)[:-1]]; return m
# ---------- parks and yards ----------
@model
def prop_picnic(): m=M('prop_picnic'); m.surf('planks',0xb08a5e,.8); [m.box((1.85,.04,.14),(0,.74,-.31+i*.155),bevel=.005) for i in range(5)]; [m.box((1.85,.04,.13),(0,.44,s*(.62+k*.14)),bevel=.005) for s in(-1,1) for k in(0,1)]; m.surf('planks',0x8a6a48,.8); [(m.box((.04,.09,1.55),(x,.40,0)),m.box((.04,.09,.78),(x,.68,0)),[m.box((.04,.86,.09),(x+.03,.37,s*.42),r=(s*.45,0,0)) for s in(-1,1)]) for x in(-.68,.68)]; return m
@model
def prop_parkgrill(): m=M('prop_parkgrill'); m.col(0x2a2b2e); m.cyl(.035,.80,(0,0,0),n=8); m.box((.50,.03,.40),(0,.82,0)); [m.box((.50,.24,.02),(0,.93,-.20)),m.box((.02,.24,.40),(-.25,.93,0)),m.box((.02,.24,.40),(.25,.93,0))]; m.col(0x6a6c70); [m.box((.48,.010,.012),(0,1.0,-.17+i*.045)) for i in range(9)]; return m
@model
def prop_swing(): m=M('prop_swing'); m.tint(0); [m.tube([(s*1.6,0,z),(s*1.5,2.4,0)],.034,n=6) for s in(-1,1) for z in(-.9,.9)]; m.tube([(-1.55,2.4,0),(1.55,2.4,0)],.036,n=6); m.col(0x8a9094); [(m.tube([(x-.22,2.38,0),(x-.22,.52,0)],.007,n=3,caps=False),m.tube([(x+.22,2.38,0),(x+.22,.52,0)],.007,n=3,caps=False),m.col(0x24262a),m.box((.50,.025,.16),(x,.51,0),bevel=.006),m.col(0x8a9094)) for x in(-.75,.75)]; m.meta['paint']=[dict(n='frame',c='#d8a51d')]; return m
@model
def prop_playground():
    m=M('prop_playground'); m.col(0x3a6a9a); [m.cyl(.055,2.9,(x,0,z),n=8) for x in(-.65,.65) for z in(-.65,.65)]; m.col(0x4a4d52); m.box((1.36,.06,1.36),(0,1.25,0)); m.col(0xd8502a); m.push((0,2.9,0)); m.lathe([(1.12,-.10),(1.12,-.04),(.02,.62)],4,a0=math.pi/4); m.pop(); m.col(0xf0b52a); m.sheet(lambda u,v:((u-.5)*.62,1.25-1.02*v**1.15+.16*(2*u-1)**2,.68+2.1*v),4,8,two=True); [m.tube([(s*.31,1.42,.68),(s*.31,.95,1.5),(s*.31,.40,2.78)],.03,n=5) for s in(-1,1)]; m.col(0x3a6a9a); [m.box((.05,.50,1.30),(s*.65,1.60,0)) for s in(-1,)]; m.col(0x2d8f4e); [m.tube([(-.35,y,-.70-.05*k),(.35,y,-.70-.05*k)],.022,n=5) for k,y in enumerate((1.0,.72,.44,.18))]; [m.tube([(s*.36,1.95,-.65),(s*.36,1.2,-.68),(s*.36,0,-.95)],.024,n=5) for s in(-1,1)]; return m
@model
def prop_hoop(): m=M('prop_hoop'); m.col(0x3a3d42); m.box((.12,3.3,.12),(0,1.65,-1.2)); m.tube([(0,3.2,-1.2),(0,3.35,-.35)],.05,n=6); m.col(0xf0efe8); m.box((1.8,1.05,.05),(0,3.45,-.28),bevel=.01); m.col(0xd8502a); [m.box((.60,.045,.006),(0,y,-.252)) for y in(3.20,3.64)]; [m.box((.045,.48,.006),(x,3.42,-.252)) for x in(-.28,.28)]; m.tube([(.23*math.cos(a),3.05,.02+.23*math.sin(a)) for a in np.linspace(0,TAU,17)],.012,n=5,caps=False); m.col(0xf4f1ea); [m.tube([(.23*math.cos(a),3.04,.02+.23*math.sin(a)),(.15*math.cos(a+.25),2.62,.02+.15*math.sin(a+.25))],.006,n=3,caps=False) for a in np.linspace(0,TAU,13)[:-1]]; return m
@model
def prop_bleachers():
    m=M('prop_bleachers'); m.col(0xb4babc)
    for i in range(5): m.box((4.6,.04,.28),(0,.42+i*.34,1.2-i*.62),bevel=.006); m.box((4.6,.03,.30),(0,.14+i*.34,.86-i*.62))
    m.col(0x7c8488); [m.tube([(x,.05,1.2),(x,1.76,-1.3)],.03,n=5) for x in(-2.1,-.7,.7,2.1)]; [m.tube([(x,0,-1.3),(x,2.6,-1.3)],.03,n=5) for x in(-2.1,-.7,.7,2.1)]; m.tube([(-2.1,2.6,-1.3),(2.1,2.6,-1.3)],.03,n=5); m.tube([(-2.1,2.2,-1.3),(2.1,2.2,-1.3)],.03,n=5); return m
@model
def prop_goal(): m=M('prop_goal'); m.col(0xf0efe8); [m.cyl(.055,2.4,(x,0,0),n=8) for x in(-3.0,3.0)]; m.tube([(-3.05,2.4,0),(3.05,2.4,0)],.055,n=8); [m.tube([(x,2.4,0),(x,2.3,-.8),(x,0,-1.8)],.03,n=5) for x in(-3.0,3.0)]; m.tube([(-3,0,-1.8),(3,0,-1.8)],.03,n=5); m.col(0xe0e0dc); [m.tube([(x,2.38,0),(x,2.28,-.8),(x,.02,-1.78)],.008,n=3,caps=False) for x in np.linspace(-2.6,2.6,14)]; [m.tube([(-3,2.3-t*2.2,-.8-t),(3,2.3-t*2.2,-.8-t)],.008,n=3,caps=False) for t in np.linspace(.05,.95,7)]; return m
@model
def prop_planter(): m=M('prop_planter'); m.surf('concrete',0xd6cdb8); m.lathe([(.42,0),(.52,.10),(.62,.52),(.66,.56),(.66,.62),(.57,.62),(.55,.52)],18,caps=False); m.col(0x4a3526); m.lathe([(.56,.53),(.02,.55)],18,caps=False); return m
@model
def prop_treegrate(): m=M('prop_treegrate'); m.col(0x4a4038); [m.lathe([(r,.0),(r,.02),(r-.06,.02)],20,caps=False,a0=math.pi/4) for r in(.72,.60,.48,.36)]; [m.box((1.44,.018,.04),(0,.009,0),r=(0,a,0)) for a in np.linspace(0,math.pi,7)[:-1]]; return m
@model
def prop_propane(): m=M('prop_propane'); m.surf('concrete',CONC); [m.box((.5,.35,.16),(0,.17,z),bevel=.02) for z in(-.75,.75)]; m.col(0xe8e6de); m.push((0,.80,0),(math.pi/2,0,0)); m.lathe([(.02,-1.25),(.28,-1.18),(.44,-1.0),(.46,-.85),(.46,.85),(.44,1.0),(.28,1.18),(.02,1.25)],16); m.pop(); m.col(0xb8bab4); m.cyl(.14,.16,(0,1.24,0),n=12,bevel=.02); m.col(0x1d1e20); m.push((.465,.82,0),(0,math.pi/2,0)); say(m,'PROPANE',(0,0,0),.15,'block',1.2); m.pop(); return m
@model
def prop_windmill():      # over a stock tank, south of town
    m=M('prop_windmill'); m.col(0x9aa0a0); H=9.
    for a in range(4): x,z=(1,1,-1,-1)[a],(1,-1,-1,1)[a]; m.tube([(x*1.1,0,z*1.1),(x*.16,H,z*.16)],.035,n=4)
    for k in range(4): y=H*k/4+.6; q=1.1-(1.1-.16)*y/H; [m.tube([(p[0]*q,y,p[1]*q),(n_[0]*q,y,n_[1]*q)],.02,n=3) for p,n_ in(((1,1),(1,-1)),((1,-1),(-1,-1)),((-1,-1),(-1,1)),((-1,1),(1,1)))]
    m.part('fan',(0,H+.25,.35)); m.push((0,H+.25,.35)); m.col(0xc0c4c2); [ (m.push(r=(0,0,TAU*i/16)),m.mesh([(-.06,.45,.0),(.10,.45,.08),(.20,1.42,.10),(-.14,1.42,-.02)],[(0,1,2,3),(3,2,1,0)],uv=[((0,0),)*4]*2),m.pop()) for i in range(16)]; m.tube([(1.0*math.cos(a),1.0*math.sin(a),.03) for a in np.linspace(0,TAU,17)],.014,n=3,caps=False); m.cyl(.10,.2,(0,0,-.1),r=(math.pi/2,0,0),n=8); m.pop(); m.body(); m.col(0x9aa0a0); m.box((.16,.16,.9),(0,H+.25,-.1)); m.col(0xb3402c); m.mesh([(0,H+.25,-.5),(0,H+.70,-1.5),(0,H-.15,-1.5)],[(0,1,2),(2,1,0)],uv=[((0,0),)*3]*2); return m
@model
def prop_stocktank(): m=M('prop_stocktank'); m.surf('corrugate',0xb4babc); m.lathe([(1.25,0),(1.25,.62)],22,caps=False); m.lathe([(1.22,.62),(1.22,.05)],22,caps=False); m.col(0x9aa0a2); m.lathe([(1.27,.58),(1.27,.62),(1.22,.62)],22,caps=False); m.col(0x4f7a78); m.lathe([(1.22,.50),(.02,.50)],22,caps=False); return m
@model
def prop_hay(): m=M('prop_hay'); m.surf('brush' if 0 else 'cloth',0xc8a458); m.push((0,.78,0),(0,0,math.pi/2)); m.lathe([(.74,-.62),(.78,-.55),(.78,.55),(.74,.62)],20); m.pop(); m.col(0xa8843c); [m.push((s*.622,.78,0),(0,0,-s*math.pi/2)) and (m.lathe([(r,0),(r-.05,.004)],18,caps=False),m.pop()) for s in(-1,1) for r in(.6,.42,.24)]; return m
@model
def prop_feeder(): m=M('prop_feeder'); m.col(0x5a6a4a); [m.tube([(math.cos(a)*.85,0,math.sin(a)*.85),(math.cos(a)*.28,1.9,math.sin(a)*.28)],.03,n=5) for a in(0.5,2.6,4.7)]; m.cyl(.32,.9,(0,1.8,0),n=14); m.lathe([(.10,1.45),(.32,1.8)],14,caps=False); m.lathe([(.36,2.70),(.05,2.86)],14); m.col(0x2a2b2e); m.cyl(.09,.16,(0,1.30,0),n=8); return m
@model
def prop_deerblind():
    m=M('prop_deerblind'); m.surf('planks',0x7c7a58); [m.tube([(x*1.25,0,z*1.25),(x*.75,3.0,z*.75)],.05,n=5) for x in(-1,1) for z in(-1,1)]; m.box((1.7,.10,1.7),(0,3.0,0))
    for x,z,w,d in((0,-.82,1.7,.06),(-.82,0,.06,1.7),(.82,0,.06,1.7),(0,.82,1.7,.06)): m.box((w,.85,d),(x,3.45,z)); m.box((w,.35,d),(x,4.55,z))
    [m.box((.10,1.75,.10),(x*.80,3.9,z*.80)) for x in(-1,1) for z in(-1,1)]; m.surf('corrugate',0x8a9094); m.box((2.1,.05,2.1),(0,4.80,0),r=(.10,0,0)); m.surf('planks',0x8a8462); [m.tube([(-.25,.3+i*.35,1.36-i*.062),(.25,.3+i*.35,1.36-i*.062)],.02,n=4) for i in range(8)]; [m.tube([(s*.27,0,1.42),(s*.27,3.0,.90)],.03,n=4) for s in(-1,1)]; return m
@model
def prop_ranchgate():
    m=M('prop_ranchgate'); m.surf('limestone',0xdccca6); [m.box((.8,2.0,.8),(s*2.9,1.0,0),bevel=.04) for s in(-1,1)]; m.surf('planks',0x7a5a3e); [m.cyl(.13,2.9,(s*2.9,2.0,0),n=8) for s in(-1,1)]; m.cyl(.12,6.8,(-3.4,4.75,0),r=(0,0,-math.pi/2),n=8); m.col(0x2a2622); m.box((2.8,.75,.03),(0,4.15,0),bevel=.0); [m.tube([(x,4.65,0),(x,4.5,0)],.012,n=3) for x in(-1.1,1.1)]; m.col(0xe8dcc0); say(m,'LOS ENCINOS',(0,4.22,.018),.30,'slab',2.4,both=.036); say(m,'RANCH',(0,3.92,.018),.16,'slab',2.4,both=.036); return m
@model
def prop_pumpjack():
    m=M('prop_pumpjack'); m.surf('concrete',CONC); m.box((1.4,.25,5.4),(0,.12,0),bevel=.03); m.col(0x2f5a4e); [m.tube([(x*.55,.25,z),(x*.10,3.3,.5)],.07,n=5) for x in(-1,1) for z in(-.5,1.5)]; m.box((.9,.8,1.3),(0,.65,-1.6),bevel=.05); m.part('beam',(0,3.4,.5)); m.push((0,3.4,.5),(.10,0,0)); m.col(0x2f5a4e); m.box((.24,.34,4.6),(0,0,.1)); m.col(0xc8862c); m.extrude([(-.0,-.9),(.45,-.7),(.62,0),(.45,.7),(0,.9),(-.2,.5),(-.2,-.5)],-.12,.12,axis='x') if 0 else m.mesh([(sx*.12,y,2.35+z) for sx in(-1,1) for z,y in((0,-.95),(.38,-.6),(.52,0),(.38,.6),(0,.95))],[(0,1,2,3,4),(9,8,7,6,5)]+[(i,i+5,i+6,i+1) for i in range(4)]+[(4,9,5,0)]); m.pop(); m.body(); m.part('crank',(0,1.35,-1.6)); m.col(0x24262a); [m.box((.10,1.5,.55),(s*.55,1.05,-1.6),bevel=.02) for s in(-1,1)]; m.body(); m.col(0x55595e); m.tube([(0,.25,2.95),(0,2.6,2.95)],.03,n=5); m.cyl(.12,.7,(0,.2,2.95),n=8); return m
@model
def prop_celltower(): m=M('prop_celltower'); m.surf('concrete',CONC); m.box((1.6,.3,1.6),(0,.15,0)); m.col(0xc0c4c4); m.cyl(.42,30,(0,.3,0),r1=.20,n=12); [m.lathe([(1.0,0),(1.0,.05)],12,(0,y,0),caps=False) for y in(26.5,29)]; [(m.col(0x8a9094),m.tube([(0,y,0),(math.cos(a)*1.0,y,math.sin(a)*1.0)],.04,n=4),m.col(0xe8e8e2),m.box((.10,1.7,.30),(math.cos(a)*1.1,y,math.sin(a)*1.1),r=(0,-a,0),bevel=.01)) for y in(26.5,29) for a in np.linspace(0,TAU,7)[:-1]]; m.col(0xd8281e,NIGHT); m.ball(.12,(0,30.5,0),n=8,m=5); return m
@model
def prop_powertower():      # the big ones that march across the prairie
    m=M('prop_powertower'); m.col(0x9aa2a4); H=26.
    q=lambda y:3.2*(1-y/18)+.75*(y/18) if y<18 else .75
    for x,z in((1,1),(1,-1),(-1,-1),(-1,1)): m.tube([(x*3.2,0,z*3.2),(x*.75,18,z*.75),(x*.75,H,z*.75)],.09,n=4)
    Y=[0,5,9.4,13,15.8,18,20.7,23.3,26]
    for i in range(8):
        a,b=q(Y[i]),q(Y[i+1])
        for (x0,z0),(x1,z1) in(((1,1),(1,-1)),((1,-1),(-1,-1)),((-1,-1),(-1,1)),((-1,1),(1,1))): m.tube([(x0*a,Y[i],z0*a),(x1*b,Y[i+1],z1*b)],.045,n=3,caps=False); m.tube([(x1*a,Y[i],z1*a),(x0*b,Y[i+1],z0*b)],.045,n=3,caps=False)
    for y,w in((18.5,6.2),(22,7.4),(25.5,5.6)):
        for s in(-1,1): [m.tube([(s*.75,y,z*.75),(s*w,y+.35,0)],.06,n=3) for z in(-1,1)]; m.tube([(s*.75,y+1.1,0),(s*w,y+.35,0)],.05,n=3); m.col(0x7a4a34); m.cyl(.07,1.5,(s*w,y-1.15,0),n=6); m.col(0x9aa2a4)
    return m
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL); T=0
    for n in want:
        try: m=ALL[n](); m.bake(rays=48,floor=0 if not n.startswith('sign_guide') else None); m.save(); T+=m.tris()
        except Exception as e: import traceback; print('FAIL',n,e); traceback.print_exc(limit=3)
    print(len(want),'models',T,'triangles')
