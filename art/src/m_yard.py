# Camps, building sites, yards and street life: what stands about outdoors and is not street furniture. python3 m_yard.py [names]; node pack.mjs street prop_NAME ...
from m_street import *
import m_street
ALL=m_street.ALL; ALL.clear()
OLIVE=0x5e6444; TAN=0xb8a274; WOOD=0xb98d5c; STEEL=0x8a8f94
def both(m,R,closed=False):      # a thin sheet through rings of points, seen from either side
    n=len(R[0]); V=[p for r in R for p in r]; F=[]
    for i in range(len(R)-1):
        for j in range(n if closed else n-1): a=i*n+j; b=i*n+(j+1)%n; F.append((a,b,b+n,a+n))
    uv=[((0,0),)*4]*len(F); m.mesh(V,F,uv=uv); m.mesh(V,[f[::-1] for f in F],uv=uv)
def plate2(m,V): uv=[((0,0),)*len(V)]; m.mesh(V,[tuple(range(len(V)))],uv=uv); m.mesh(V,[tuple(range(len(V)))[::-1]],uv=uv)
def wh(m,r,w,at,c=0x1f2023,hub=0xb8babd):      # a small wheel turning about x
    m.push(at,(0,0,-math.pi/2)); m.col(c); m.cyl(r,w,(0,-w/2,0),n=16,bevel=min(.012,w*.2)); m.col(hub); m.cyl(r*.52,w+.012,(0,-w/2-.006,0),n=12,bevel=.004); m.pop()
def say_(m,t,at,h,c,yaw=0,face='block',mx=0,zone=PAINT): m.col(c,zone); m.push(at,(0,yaw,0)); say(m,t,(0,0,0),h,face,max=mx); m.pop()
def bag(m,x,y,z,a=0,l=.66,w=.36,h=.19,c=TAN,sag=.10):      # a filled sack lying flat: full in the middle, tucked in at both ends
    m.push((x,y+h/2,z),(0,a,0)); m.col(c); R=[]; pw=.62
    for t,k,kw in((-1,.34,.70),(-.93,.66,.88),(-.74,.92,.98),(-.25,1.,1.),(.25,1.,1.),(.74,.92,.98),(.93,.66,.88),(1,.34,.70)): R.append([(l/2*t,h/2*k*math.copysign(abs(math.sin(u))**pw,math.sin(u))-sag*h*(1-k)*.5,w/2*kw*math.copysign(abs(math.cos(u))**pw,math.cos(u))) for u in np.linspace(0,TAU,11)[:-1]+.157])
    m.loft(R); m.pop()
# ---------------------------------------------------------------- camps and checkpoints
@model
def prop_sandbags():      # a row, three high
    m=M('prop_sandbags',50); r=rnd('sb'); C=[0xbda677,0xb09a6c,0xc7b184,0xa89266]
    for k,(n,x0) in enumerate(((3,-.62),(2,-.31),(3,-.62),(2,-.31))): 
        for i in range(n): bag(m,x0+i*.62+r.uniform(-.02,.02),k*.172,r.uniform(-.02,.02),r.uniform(-.09,.09),.66,.38,.19,r.choice(C))
    return m
@model
def prop_sandbags_nest():      # half a ring to lie behind
    m=M('prop_sandbags_nest',50); r=rnd('nest'); C=[0xbda677,0xb09a6c,0xc7b184,0xa89266]
    for k in range(5):
        n=9 if k%2==0 else 8
        for i in range(n): a=math.pi*(.03+.94*(i+(0 if k%2==0 else .5))/8.5); bag(m,1.75*math.cos(a),k*.172,1.55*math.sin(a),math.pi/2-a+r.uniform(-.06,.06),.70,.40,.19,r.choice(C))
    return m
@model
def prop_hesco():      # wire baskets full of earth
    m=M('prop_hesco'); 
    for i in(-1,0,1): m.col(0xb09a70); m.box((1.02,1.32,1.04),(i*1.06,.66,0),bevel=.06); m.col(0x8a7450); m.sheet(lambda u,v,i=i: (i*1.06-.46+.92*u,1.31+.10*math.sin(math.pi*u)*math.sin(math.pi*v)+.02*math.sin(9*u+7*v),-.47+.94*v),6,6)
    m.col(0x7c8184)
    for i in range(4): [m.box((.018,1.36,.018),(-1.59+i*1.06,.68,s*.53)) for s in(-1,1)]
    for y in np.linspace(.12,1.30,6): [m.box((3.18,.010,.010),(0,y,s*.532)) for s in(-1,1)]; [m.box((.010,.010,1.06),(s*1.592,y,0)) for s in(-1,1)]
    for x in np.linspace(-1.48,1.48,15): [m.box((.010,1.30,.010),(x,.66,s*.532)) for s in(-1,1)]
    return m
@model
def prop_razorwire():      # three coils on two posts, 3 m
    m=M('prop_razorwire'); m.col(0x6a6f72); [m.tube([(x,0,0),(x,1.25,0)],.022,n=5) for x in(-1.5,0,1.5)]
    def coil(y,z,r,ph):
        P=[(-1.5+3.0*t/72,y+r*math.sin(t*TAU/8+ph),z+r*math.cos(t*TAU/8+ph)) for t in range(73)]; m.tube(P,.007,n=3,caps=False)
        for i in range(2,72,3): x,yy,zz=P[i]; m.box((.012,.055,.016),(x,yy,zz),r=(i*.7,0,.6))
    m.col(0xa4aaae); coil(.38,-.28,.36,0); coil(.38,.30,.36,1.); coil(.98,0,.34,2.); return m
def walltent(name,W_,D,H,E,fab,m,lit=True):
    z=np.linspace(-D,D,7); sag=lambda t: .05*math.sin(math.pi*((t*3)%1)); fab()
    for s in(1,-1): both(m,[[(s*(W_+.32),E-.10,q),(s*W_,E,q),(s*W_*.5,E+(H-E)*.5-.05-sag((q+D)/(2*D)),q),(0,H-sag((q+D)/(2*D))*.6,q)] for q in z]); fab(.92); both(m,[[(s*(W_+.05),0,q),(s*W_,E,q)] for q in z]); fab()
    fab(.95); plate2(m,[(-W_,0,-D),(W_,0,-D),(W_,E,-D),(0,H,-D),(-W_,E,-D)]); fab(.95)
    for s in(1,-1): plate2(m,[(s*W_,0,D),(s*W_,E,D),(0,H,D),(s*.95,E*.98,D),(s*1.05,0,D)]); both(m,[[(s*(1.0+.10*math.sin(a*2.4)),y,D+.02+.22*math.sin(a*1.3)) for y in(0,E)] for a in np.linspace(0,1.2,4)])
    m.col(0x8a7a52); [m.tube([(0,0,q),(0,H-.02,q)],.035,n=6) for q in(-D+.12,0,D-.12)]; m.tube([(0,H-.04,-D),(0,H-.04,D)],.03,n=6); m.col(0xd8d2bc)
    for s in(1,-1):
        for q in z[::2]: m.tube([(s*(W_+.32),E-.10,q),(s*(W_+1.15),.02,q)],.008,n=4)
        m.col(0x6a5a3a); [m.box((.04,.20,.04),(s*(W_+1.18),.06,q),r=(0,0,-s*.3)) for q in z[::2]]; m.col(0xd8d2bc)
    m.col(0x6e6a4c); m.box((2*W_-.1,.02,2*D-.1),(0,.012,0)); m.col(0x2a2b2e); m.box((.30,.10,.30),(0,H-.32,0)); (m.col(0xf6e6b0,NIGHT),m.box((.24,.05,.24),(0,H-.39,0))) if lit else None; return m
@model
def prop_army_tent():      # 5.4 by 7.2 m, the front laid open
    m=M('prop_army_tent',30); return walltent('',2.7,3.6,2.95,1.75,lambda k=1.: m.col(tuple(np.array(rgb(OLIVE))*k)),m)
@model
def prop_wall_tent():      # the same in any color, 4.2 by 6
    m=M('prop_wall_tent',30); m.meta['paint']=[dict(n='cloth',c='#c8b890')]; return walltent('',2.05,3.0,2.45,1.45,lambda k=1.: m.tint(0,k),m,False)
@model
def prop_tent():      # a camper's tent, two people
    m=M('prop_tent',30); m.tint(0); r=lambda q: 1-(q/1.5)**2*.55
    for s in(1,-1): both(m,[[(s*1.05*r(q),0,q),(s*.92*r(q),.45*r(q)**.5,q),(s*.52*r(q),.98*r(q),q),(0,1.24*r(q),q)] for q in np.linspace(-1.5,1.5,7)])
    k=r(1.5); m.tint(0,.8); plate2(m,[(-1.05*k,0,-1.5),(1.05*k,0,-1.5),(.92*k,.45*k**.5,-1.5),(.52*k,.98*k,-1.5),(0,1.24*k,-1.5),(-.52*k,.98*k,-1.5),(-.92*k,.45*k**.5,-1.5)]); plate2(m,[(.12,0,1.5),(1.05*k,0,1.5),(.92*k,.45*k**.5,1.5),(.52*k,.98*k,1.5),(0,1.24*k,1.5)]); m.col(0x24282c); plate2(m,[(-1.0*k,.02,1.44),(.14,.02,1.44),(0,1.2*k,1.44),(-.5*k,.95*k,1.44),(-.9*k,.44*k**.5,1.44)]); m.col(0x4a4c50); [m.tube([(s*1.07*r(q),0,q),(s*.94*r(q),.47*r(q)**.5,q),(s*.53*r(q),1.0*r(q),q),(0,1.26*r(q),q)],.010,n=5) for s in(1,-1) for q in(-1.0,1.0)]; m.col(0xe8e2d0); [m.tube([(s*1.04*r(1.3),.1,1.3*t),(s*1.6,0,1.75*t)],.005,n=3) for s in(1,-1) for t in(1,-1)]; m.meta['paint']=[dict(n='paint',c='#c8642a')]; return m
@model
def prop_cot():
    m=M('prop_cot'); m.col(0x6d6f50); m.sheet(lambda u,v: (-.33+.66*u,.42-.035*math.sin(math.pi*u),-.95+1.9*v),4,3,two=True); m.col(0x9a9da0); [m.tube([(s*.34,.43,-.97),(s*.34,.43,.97)],.017,n=6) for s in(1,-1)]
    for z in(-.72,0,.72): [m.tube([(s*.33,.42,z),(-s*.30,.02,z)],.013,n=5) for s in(1,-1)]; [m.tube([(s*.30,.015,z-.10),(s*.30,.015,z+.10)],.012,n=5) for s in(1,-1)]
    m.col(0xd8d4c4); m.box((.42,.10,.28),(0,.47,-.74),bevel=.045); m.col(0x5a6048); m.box((.60,.045,.95),(0,.445,.36),bevel=.018); return m
@model
def prop_stretcher():      # carried by two, on short feet
    m=M('prop_stretcher'); m.col(0xd8641e); m.sheet(lambda u,v: (-.26+.52*u,.19-.025*math.sin(math.pi*u),-.92+1.84*v),4,3,two=True); m.col(0x2a2b2e); [m.box((.55,.012,.05),(0,.205,z)) for z in(-.45,.10,.62)]; m.col(0xa8acb0); [m.tube([(s*.27,.20,-1.16),(s*.27,.20,1.16)],.018,n=8) for s in(1,-1)]; m.col(BLACK); [m.tube([(s*.27,.20,t*.98),(s*.27,.20,t*1.17)],.023,n=8) for s in(1,-1) for t in(1,-1)]; m.col(0xa8acb0); [m.tube([(-.27,.19,z),(-.25,.02,z),(.25,.02,z),(.27,.19,z)],.012,n=5) for z in(-.66,.66)]; m.col(0xf0eee6); m.box((.34,.07,.24),(0,.235,-.72),bevel=.03); return m
@model
def prop_floodlight():      # on three legs, two lamps
    m=M('prop_floodlight'); m.col(YEL); m.tube([(0,.55,0),(0,2.15,0)],.022,n=8); [m.tube([(0,.62,0),(.62*math.cos(a),.02,.62*math.sin(a))],.016,n=6) for a in(.5,2.6,4.7)]; [m.tube([(0,.28,0),(.42*math.cos(a),.225,.42*math.sin(a))],.010,n=5) for a in(.5,2.6,4.7)]; m.box((.95,.05,.05),(0,2.15,0),bevel=.01)
    for s in(1,-1): m.push((s*.34,2.30,.03),(.22,0,0)); m.col(BLACK); m.box((.40,.28,.12),(0,0,0),bevel=.02); [m.box((.36,.02,.05),(0,-.10+.05*i,-.08)) for i in range(5)]; m.col(YEL); m.box((.44,.32,.03),(0,0,.055),bevel=.012); m.col(0xfff2cc,NIGHT); m.box((.34,.22,.012),(0,0,.072)); m.pop()
    m.col(0x26272a); m.tube(spline([(0,2.12,-.05),(.05,1.4,-.06),(-.03,.7,-.06),(.12,.10,-.10),(.40,.02,-.35),(.75,.015,-.30)],4),.009,n=5); m.meta['lamp']=[0,2.3,.1,9,0xfff0c8]; return m
@model
def prop_light_tower():      # a generator on a trailer with a mast of four lamps
    m=M('prop_light_tower'); m.col(YEL); m.box((1.15,.82,1.75),(0,.82,0),bevel=.05); m.col(0x2a2b2e); m.box((1.0,.44,.02),(0,.86,.885)); [m.box((.92,.02,.03),(0,.70+.055*i,.90)) for i in range(7)]; m.box((.50,.40,.02),(.0,.86,-.885)); m.col(0x33353a); m.box((1.0,.14,2.2),(0,.36,.1),bevel=.02); m.tube([(0,.36,1.1),(0,.36,1.95)],.04,n=6); m.cyl(.03,.40,(0,.02,1.75),n=8); [wh(m,.30,.18,(s*.62,.30,-.05)) for s in(1,-1)]; [m.tube([(s*.45,.36,-.85),(s*1.0,.36,-.9),(s*1.0,.03,-.9)],.025,n=6) for s in(1,-1)]; m.col(0xa8acb0); m.cyl(.055,3.6,(0,1.20,-.65),n=8); m.cyl(.04,2.4,(0,4.7,-.65),n=8); m.box((1.7,.06,.06),(0,7.0,-.65),bevel=.01); m.box((.06,.8,.06),(0,6.9,-.65))
    for x in(-.66,.66):
        for y in(6.75,7.25): m.push((x,y,-.55),(.42,x*.35,0)); m.col(BLACK); m.box((.46,.34,.16),bevel=.03); m.col(0xfff2cc,NIGHT); m.box((.40,.28,.012),(0,0,.086)); m.pop()
    m.col(0x2a2b2e); m.cyl(.04,.30,(-.35,1.22,.5),n=8); m.meta['lamp']=[0,7.0,-.4,24,0xfff0c8]; return m
@model
def prop_generator():      # portable, in a frame
    m=M('prop_generator'); m.tint(0); m.box((.96,.24,.58),(0,.72,0),bevel=.06); m.col(0x2a2b2e); m.box((.52,.40,.46),(-.16,.36,0),bevel=.04); m.col(0x9a9da1); m.box((.40,.34,.40),(.26,.34,0),bevel=.06); [m.box((.012,.30,.36),(.10+.045*i,.34,0)) for i in range(4)]; m.col(0x1c1d20); [m.tube([(s*.52,.07,-.32),(s*.52,.84,-.32),(s*.52,.84,.32),(s*.52,.07,.32),(s*.52,.07,-.32)],.018,n=6) for s in(1,-1)]; [m.tube([(-.52,y,s*.32),(.52,y,s*.32)],.018,n=6) for s in(1,-1) for y in(.07,.84)]; m.col(0x3a3c40); m.box((.44,.26,.03),(-.18,.40,.245),bevel=.01); m.col(0xe8e4d8); [m.box((.07,.07,.012),(-.30+.11*i,.42,.264),bevel=.01) for i in range(3)]; m.col(0xc8261c); m.box((.04,.06,.02),(.0,.45,.265)); m.col(0x1c1d20); m.cyl(.045,.02,(.18,.835,0),n=10); [wh(m,.12,.06,(s*.56,.12,-.22)) for s in(1,-1)]; m.meta['paint']=[dict(n='paint',c='#d8a01e')]; return m
def crate_(m,w,h,d,c=WOOD,at=(0,0,0),dark=.86,n=4):
    m.push(at); m.surf('planks',c); m.box((w-.05,h-.04,d-.05),(0,h/2,0)); m.surf('planks',tuple(np.array(rgb(c))*1.10)); t=.028; b=.09
    for s in(1,-1):
        for y in(b/2,h-b/2): m.box((w,b,t),(0,y,s*(d/2-t/2)),bevel=.004); m.box((t,b,d-2*t),(s*(w/2-t/2),y,0),bevel=.004)
        for q in(1,-1): m.box((b,h-2*b,t),(q*(w/2-b/2),h/2,s*(d/2-t/2)),bevel=.004)
    m.pop()
@model
def prop_crate():
    m=M('prop_crate'); crate_(m,.95,.92,.95,0xcfa06a); m.surf('planks',0xe0b680); 
    for s in(1,-1): m.push((0,.46,s*.461),(0,0,.76)); m.box((1.02,.09,.026),bevel=.004); m.pop()
    return m
@model
def prop_ammocrate():
    m=M('prop_ammocrate'); crate_(m,1.05,.46,.60,0x7d8657); m.col(0x2a2c22); [m.box((.05,.10,.03),(x,.34,.31),bevel=.008) for x in(-.30,.30)]; m.col(0xb8a878); [m.tube([(s*.53,.30,-.10),(s*.585,.24,0),(s*.53,.30,.10)],.014,n=5) for s in(1,-1)]; say_(m,'5.56 BALL',(0,.17,.305),.10,0xe8d9a0,mx=.6); return m
@model
def prop_supply():      # what the soldiers drop
    m=M('prop_supply'); m.col(0x4a4f38); [m.box((.16,.12,1.7),(x,.06,0)) for x in(-.7,0,.7)]; m.surf('planks',0x7f8a5c); m.box((1.62,1.08,1.62),(0,.66,0),bevel=.02); m.col(0x3c4230); [m.box((.09,1.12,.09),(x*.80,.66,z*.80),bevel=.01) for x in(1,-1) for z in(1,-1)]; m.col(0xe2651c); [m.box((1.70,.02,.16),(0,1.205,z)) for z in(-.35,.35)]; [m.box((.16,.022,1.70),(x,1.206,0)) for x in(-.35,.35)]; [m.box((.16,1.10,.02),(x,.66,s*.82)) for x in(-.35,.35) for s in(1,-1)]; [m.box((.02,1.10,.16),(s*.82,.66,z)) for z in(-.35,.35) for s in(1,-1)]; m.col(0xe8e2cc); m.cyl(.09,.12,(0,1.21,0),n=10); say_(m,'RELIEF',(0,.95,.835),.20,0xf0ead4,mx=1.2); return m
@model
def prop_boomgate():      # an arm across the road, 4 m, up or down (part arm turns about z)
    m=M('prop_boomgate'); m.surf('concrete',CONC); m.box((.60,.14,.60),(0,.07,0),bevel=.03); m.col(YEL); m.box((.36,.95,.36),(0,.60,0),bevel=.04); m.col(BLACK); m.box((.22,.30,.02),(0,.72,.185),bevel=.01); m.col(0xc8261c,SHINE); m.cyl(.05,.06,(0,1.08,0),n=10); m.part('arm',(0,.95,.22)); 
    for i in range(10): m.col(0xc8261c if i%2 else 0xf0ede4); m.box((.42,.10,.05),(.20+i*.42,.95,.23),bevel=.006)
    m.col(0x3a3c40); m.box((.62,.20,.14),(-.42,.95,.23),bevel=.02); m.col(0xc8261c); m.cyl(.20,.012,(2.1,.95,.262),r=(math.pi/2,0,0),n=8); say_(m,'STOP',(2.1,.95,.276),.12,0xf4f1e8,mx=.3); m.body(); return m
@model
def prop_water_trailer():      # a tank of drinking water with taps
    m=M('prop_water_trailer'); m.col(0x5e6444); m.push((0,1.12,0),(math.pi/2,0,0)); m.cyl(.62,1.9,(0,-.95,0),n=20,bevel=.10); m.pop(); m.col(0x4a5038); [m.push((0,1.12,z),(math.pi/2,0,0)) and (m.cyl(.632,.06,(0,-.03,0),n=20),m.pop()) for z in(-.55,.55)]; m.box((1.1,.12,2.5),(0,.46,.1),bevel=.02); m.tube([(0,.46,1.3),(0,.46,2.2)],.045,n=6); m.cyl(.03,.45,(0,.02,1.9),n=8); m.cyl(.20,.08,(0,1.70,0),n=14,bevel=.02); [wh(m,.36,.20,(s*.68,.36,-.1),hub=0x4a5038) for s in(1,-1)]; m.col(0xa8acb0); [ (m.tube([(x,.62,-.98),(x,.62,-1.12),(x,.52,-1.12)],.022,n=6),m.box((.07,.02,.02),(x,.66,-1.05))) for x in(-.36,-.12,.12,.36)]; m.box((.96,.06,.06),(0,.62,-.98)); say_(m,'DRINKING WATER',(.632,1.12,0),.16,0xf0ead4,math.pi/2,mx=1.5); say_(m,'DRINKING WATER',(-.632,1.12,0),.16,0xf0ead4,-math.pi/2,mx=1.5); return m
@model
def prop_campfire():      # a ring of stones, three logs, ashes (the flames are fire.js: kind 'camp')
    m=M('prop_campfire',50); r=rnd('cf'); m.col(0x3a3632); m.cyl(.42,.03,(0,0,0),n=14); 
    for i in range(10): a=TAU*i/10; m.col(tuple(np.array(rgb(0x9a9084))*r.uniform(.8,1.15))); m.push((.48*math.cos(a),.06,.48*math.sin(a)),(r.uniform(-.3,.3),a,0)); m.ball(.10,n=8,m=5,k=(r.uniform(.8,1.1),r.uniform(.7,.95),r.uniform(1.,1.4))); m.pop()
    for i in range(4): a=TAU*i/4+.3; m.surf('bark',0x6a4a34); m.tube([(.40*math.cos(a),.06,.40*math.sin(a)),(-.06*math.cos(a),.24,-.06*math.sin(a))],.045,n=7); m.col(0x1a1614); m.ball(.048,(-.06*math.cos(a),.24,-.06*math.sin(a)),7,4)
    return m
@model
def prop_fire_barrel():      # an oil drum with holes, for a fire (kind 'barrel')
    m=M('prop_fire_barrel'); m.surf('rust',0xa8705a); m.cyl(.29,.86,(0,0,0),n=18); [m.lathe([(.292,y-.02),(.305,y),(.292,y+.02)],18,caps=False) for y in(.28,.57,.85)]; m.col(0x1a1412); m.cyl(.265,.01,(0,.855,0),n=16); [m.push((0,.14,0),(0,TAU*i/9,0)) and (m.box((.07,.05,.01),(0,0,.288)),m.pop()) for i in range(9)]; m.surf('planks',0x7a5a3a); [m.box((.05,.60,.04),(x,.98,z),r=(a,0,b)) for x,z,a,b in((-.08,.05,.2,.25),(.09,-.03,-.15,-.3),(.0,.10,.3,0))]; return m
@model
def prop_porta():      # a portable toilet
    m=M('prop_porta'); m.tint(0); m.box((1.10,2.05,1.10),(0,1.10,0),bevel=.03); m.col(0xeceadf); m.loft([[(-.58,2.12,z),(.58,2.12,z),(.44,2.32,z*.8),(-.44,2.32,z*.8)] for z in(-.58,.58)]); m.col(0x33353a); m.box((1.14,.10,1.14),(0,.05,0),bevel=.02); m.tint(0,.82); m.box((.72,1.80,.03),(0,1.05,.555),bevel=.012); [m.box((.03,1.8,.90),(s*.553,1.1,0),bevel=.01) for s in(1,-1)]; m.col(0x2a2b2e); [m.box((.56,.012,.01),(0,1.74+.03*i,.574)) for i in range(4)]; m.box((.05,.12,.03),(.28,1.05,.58),bevel=.01); m.col(0x2f9a4a); m.box((.09,.035,.01),(.28,1.18,.574)); m.col(0x8a8f94); m.cyl(.05,.45,(-.40,2.10,-.40),n=8); m.meta['paint']=[dict(n='paint',c='#2f6f9a')]; return m
@model
def prop_fence_panel():      # chain link on feet, 3 m
    m=M('prop_fence_panel'); m.col(GALV); m.tube([(-1.48,.06,0),(-1.48,1.95,0),(1.48,1.95,0),(1.48,.06,0)],.021,n=6); m.tube([(-1.48,.22,0),(1.48,.22,0)],.018,n=6); m.tube([(0,.22,0),(0,1.95,0)],.016,n=6)
    for i in range(-11,24): 
        for s in(1,-1):
            x0=-1.48+i*.155*1.0; P=[]; y0,y1=.24,1.93; a,b=x0,x0+(y1-y0)*.72; 
            if s<0: a,b=-a,-b
            t0,t1=0.,1.; lo,hi=-1.46,1.46; d=b-a
            for e,sg in((lo,1),(hi,-1)):
                va,vb=(a-e)*sg,(b-e)*sg
                if va<0 and vb<0: t0=2; break
                if va<0: t0=max(t0,va/(va-vb))
                elif vb<0: t1=min(t1,va/(va-vb))
            if t0<t1-.02: m.tube([(a+d*t0,y0+(y1-y0)*t0,s*.002),(a+d*t1,y0+(y1-y0)*t1,s*.002)],.0042,n=3,caps=False)
    m.surf('concrete',CONC); [m.box((.24,.12,.62),(s*1.48,.06,0),bevel=.03) for s in(1,-1)]; return m
# ---------------------------------------------------------------- building sites
@model
def prop_scaffold():      # one bay, two decks: 2.4 x 1.2 x 4.1
    m=M('prop_scaffold'); m.col(0xc8a22a)
    for x in(-1.2,1.2):
        for z in(-.6,.6): m.tube([(x,.05,z),(x,4.1,z)],.024,n=6)
        for y in(.35,1.05,1.75,2.45,3.15,3.75): m.tube([(x,y,-.6),(x,y,.6)],.016,n=5)
    m.col(0x9aa0a4); [m.tube([(-1.2,y0,z),(1.2,y1,z)],.013,n=5) for z in(-.6,.6) for y0,y1 in((.3,1.7),(1.7,.3),(2.1,3.4),(3.4,2.1))]; m.surf('planks',0xc09a66); [m.box((2.5,.05,.24),(0,y,z)) for y in(1.92,3.80 if 0 else 3.55) for z in(-.42,-.14,.14,.42)]; m.col(0x3a3c40); [m.box((.20,.03,.20),(x,.015,z)) for x in(-1.2,1.2) for z in(-.6,.6)]; m.col(0xc8a22a); [m.tube([(-1.2,y,z),(1.2,y,z)],.016,n=5) for y in(4.05,) for z in(-.6,.6)]; return m
@model
def prop_lumber():      # a banded stack of boards, 3.6 m
    m=M('prop_lumber'); r=rnd('lum'); m.surf('planks',0x9a7a50); [m.box((1.15,.09,.09),(0,.045,z)) for z in(-1.2,0,1.2)]
    for k in range(6):
        for i in range(5): m.surf('planks',tuple(np.array(rgb(0xe0bd86))*r.uniform(.88,1.08))); m.box((.215,.072,3.6+r.uniform(-.04,.04)),(-.45+i*.225,.13+k*.078,r.uniform(-.03,.03)),bevel=.004)
    m.col(0x2a2b2e); [m.box((1.16,.49,.03),(0,.33,z)) for z in(-1.0,1.0)]; return m
@model
def prop_bricks():      # a pallet of bricks
    m=M('prop_bricks'); m.surf('planks',0xb08a5c); [m.box((1.05,.03,.14),(0,.115,z)) for z in(-.42,-.21,0,.21,.42)]; [m.box((.09,.10,1.0),(x,.05,0)) for x in(-.46,0,.46)]; m.surf('brick',0xffffff); m.box((.98,.72,.92),(0,.49,0)); m.surf('brick',0xffffff); m.box((.50,.075,.90),(-.24,.885,0)); m.col(0x2a2b2e); [m.box((.99,.73,.02),(0,.49,z)) for z in(-.25,.25)]; return m
@model
def prop_pipes():      # three big pipes, 3 m
    m=M('prop_pipes'); 
    for x,y in((-.42,.40),(.42,.40),(0,1.10)):
        m.push((x,y,0),(math.pi/2,0,0)); m.surf('concrete',CONC); m.cyl(.40,3.0,(0,-1.5,0),n=18); m.col(0x4a4844); [m.cyl(.32,.01,(0,q,0),n=16) for q in(-1.506,1.496)]; m.pop()
    m.surf('planks',0x9a7a50); [m.box((.10,.10,.4),(s*.86,.05,z)) for s in(1,-1) for z in(-1.,1.)]; return m
@model
def prop_dirtpile():
    m=M('prop_dirtpile',70); m.col(lambda P,N: np.array([.52,.40,.27])*(.82+.30*ss(0,1.2,P[:,1:2]))); r=lambda a: 1+.12*math.sin(a*3+1)+.08*math.sin(a*5); m.loft([[(1.75*k*r(a)*math.cos(a),h+.03*math.sin(a*7+k*9),1.5*k*r(a+1)*math.sin(a)) for a in np.linspace(0,TAU,19)[:-1]] for k,h in((1.,0),(.90,.16),(.70,.52),(.46,.88),(.22,1.14),(.05,1.22))][::-1]); return m
@model
def prop_gravelpile():
    m=M('prop_gravelpile',70); r2=rnd('gr'); m.surf('stucco',0xb8b2a4,uvs=3.); r=lambda a: 1+.09*math.sin(a*3+2)+.07*math.sin(a*4); m.loft([[(1.6*k*r(a)*math.cos(a),h,1.6*k*r(a+1)*math.sin(a)) for a in np.linspace(0,TAU,17)[:-1]] for k,h in((1.,0),(.86,.20),(.62,.58),(.36,.92),(.05,1.16))][::-1]); return m
@model
def prop_wheelbarrow():
    m=M('prop_wheelbarrow'); m.col(0x2f6b3a); T=[(-.22,.30,.10),(.22,.30,.10),(.24,.34,.55),(-.24,.34,.55)]; U_=[(-.36,.60,-.12),(.36,.60,-.12),(.32,.62,.80),(-.32,.62,.80)]; plate2(m,T); [plate2(m,[T[i],T[(i+1)%4],U_[(i+1)%4],U_[i]]) for i in range(4)]; m.surf('planks',0xc09a66); [m.tube([(s*.10,.20,.72),(s*.20,.30,.15),(s*.30,.56,-.80)],.022,n=5) for s in(1,-1)]; m.col(BLACK); [m.tube([(s*.29,.54,-.72),(s*.305,.57,-.88)],.028,n=6) for s in(1,-1)]; m.col(0x3a3c40); [m.tube([(s*.21,.32,.08),(s*.22,.02,-.12),(s*.21,.36,-.22)],.014,n=5) for s in(1,-1)]; wh(m,.19,.08,(0,.19,.74)); return m
@model
def prop_cement_bags():
    m=M('prop_cement_bags',50); r=rnd('cem'); m.surf('planks',0xb08a5c); [m.box((1.05,.03,.14),(0,.115,z)) for z in(-.42,-.21,0,.21,.42)]; [m.box((.09,.10,1.0),(x,.05,0)) for x in(-.46,0,.46)]
    for k in range(5): [bag(m,-.26+i*.52 if k%2==0 else 0,.13+k*.135,0 if k%2==0 else -.26+i*.52,(math.pi/2 if k%2==0 else 0)+r.uniform(-.04,.04),.82,.50,.145,r.choice([0xb8ae9c,0xc2b8a6,0xaca291])) for i in range(2)]
    return m
@model
def prop_rebar():
    m=M('prop_rebar'); r=rnd('rb'); m.surf('rust',0x9a6a4e); [m.tube([(r.uniform(-.22,.22),.05+r.uniform(0,.14),-1.9+r.uniform(-.1,.1)),(r.uniform(-.22,.22),.05+r.uniform(0,.14),1.9+r.uniform(-.1,.1))],.012,n=4) for _ in range(22)]; m.surf('planks',0x9a7a50); [m.box((.7,.05,.09),(0,.025,z)) for z in(-1.,1.)]; m.col(0x3a3c40); [m.tube([(-.26,.03,z),(-.24,.20,z),(.24,.20,z),(.26,.03,z)],.008,n=4) for z in(-1.1,1.1)]; return m

# ---------------------------------------------------------------- the street, the yard, Fiesta
FIESTA=[0xd23f86,0xe8772e,0xf0c23a,0x3aa655,0x2a8fb3,0x7a4aa8,0xc8261c,0xf4efe2]
def stripes_(m,x0,x1,y,z0,z1,n,c0,c1,drop=.18,slope=0.):      # an awning of cloth stripes sloping down to the front with a scalloped edge
    k=(x1-x0)/n
    for i in range(n): m.col(c0 if i%2==0 else c1); a,b=x0+i*k,x0+(i+1)*k; both(m,[[(a,y+slope,z0),(a,y,z1),(a,y-drop*.55,z1+.01),((a+b)/2,y-drop,z1+.01)],[(b,y+slope,z0),(b,y,z1),(b,y-drop*.55,z1+.01),((a+b)/2,y-drop,z1+.01)]])
def flower(m,x,y,z,r,c,n=8,yaw=0):      # a paper flower: two rings of petals round a yellow heart
    m.push((x,y,z),(0,yaw,0)); uv=((0,0),)*3
    for k,(q,d,cc) in enumerate(((1.,0,c),(.62,r*.12,tuple(np.minimum(1,np.array(rgb(c))*1.2))))):
        V=[(0,0,d)]+[(r*q*(1 if i%2==0 else .70)*math.cos(TAU*i/(2*n)+k*.4),r*q*(1 if i%2==0 else .70)*math.sin(TAU*i/(2*n)+k*.4),d+r*.16) for i in range(2*n)]; m.col(cc); F=[(0,1+i,1+(i+1)%(2*n)) for i in range(2*n)]; F+=[f[::-1] for f in F] if k==0 else []; m.mesh(V,F,uv=[uv]*len(F))
    m.col(0xf0c23a); V=[(0,0,r*.36)]+[(r*.17*math.cos(TAU*i/6),r*.17*math.sin(TAU*i/6),r*.20) for i in range(6)]; m.mesh(V,[(0,1+i,1+(i+1)%6) for i in range(6)],uv=[uv]*6); m.pop()
@model
def prop_paletas():      # an ice pop cart with a bell and an umbrella
    m=M('prop_paletas'); m.col(0xf6f3ea); m.box((1.08,.62,.62),(0,.66,0),bevel=.05); m.col(0x2a8fb3); m.box((1.10,.16,.64),(0,.84,0),bevel=.01); m.col(0xd23f86); m.box((1.10,.06,.64),(0,.50,0),bevel=.01); say_(m,'PALETAS',(0,.835,.325),.15,0xf6f3ea,mx=.92,face='round'); say_(m,'PALETAS',(0,.835,-.325),.15,0xf6f3ea,math.pi,mx=.92,face='round'); m.col(0xc8ccd0); [m.box((.34,.03,.40),(x,.985,0),bevel=.01) for x in(-.27,.27)]; m.col(BLACK); [m.box((.10,.03,.03),(x,1.01,.10),bevel=.008) for x in(-.27,.27)]; [wh(m,.27,.05,(0,.27,0)) for _ in(0,)]; m.push(r=(0,math.pi/2,0)); [wh(m,.27,.045,(s*.33,.27,.28)) for s in(1,-1)]; m.pop(); m.col(0x8a8f94); m.tube([(.52,.62,.24),(.86,.90,.24),(.86,.90,-.24),(.52,.62,-.24)],.016,n=6); m.tube([(-.40,.36,0),(-.40,.02,0)],.02,n=6); m.col(0xe0ad22); m.ball(.05,(.60,1.05,.18),8,6); m.tube([(.52,.95,.18),(.60,1.02,.18)],.008,n=4)
    m.col(0x8a8f94); m.tube([(-.36,.95,-.16),(-.36,2.10,-.16)],.016,n=6)
    for i in range(8): a,b=TAU*i/8,TAU*(i+1)/8; m.col(FIESTA[i%5]); both(m,[[(-.36,2.16,-.16),(-.36+.82*math.cos(a),1.90,-.16+.82*math.sin(a)),(-.36+.84*math.cos(a),1.80,-.16+.84*math.sin(a))],[(-.36,2.16,-.16),(-.36+.82*math.cos(b),1.90,-.16+.82*math.sin(b)),(-.36+.84*math.cos(b),1.80,-.16+.84*math.sin(b))]])
    for i,(c,x) in enumerate(((0xd23f86,-.36),(0xf0c23a,-.18),(0x3aa655,0),(0xe8772e,.18),(0xc8261c,.36))): m.col(c); m.box((.055,.11,.012),(x,.655,.316),bevel=.012 if 0 else 0); m.col(0xe0c898); m.box((.016,.05,.010),(x,.58,.316))
    return m
@model
def prop_raspa():      # shaved ice: syrups in a row under an awning
    m=M('prop_raspa'); m.col(0xf2efe6); m.box((1.9,.72,.90),(0,.62,0),bevel=.04); m.col(0xd23f86); m.box((1.92,.14,.92),(0,.92,0),bevel=.01); m.col(0x2a8fb3); m.box((1.92,.10,.92),(0,.70,0),bevel=.01); say_(m,'RASPAS',(0,.49,.455),.19,0xc8261c,mx=1.5,face='round'); [wh(m,.22,.07,(s*.99,.22,z)) for s in(1,-1) for z in(-.28,.28)]; m.col(0x8a8f94); [m.tube([(s*.90,.98,z),(s*.90,2.10,z)],.018,n=6) for s in(1,-1) for z in(-.40,.40)]; stripes_(m,-1.05,1.05,2.05,-.55,.75,8,0xd23f86,0xf6f0de,.20,.22)
    for i,c in enumerate((0xc8261c,0x2a62c8,0x3aa655,0xf0c23a,0xe8772e,0x7a4aa8,0xd23f86,0x1f9aa8)): x=-.78+i*.16; m.col(c); m.cyl(.045,.20,(x,1.0,.28),n=10,bevel=.01); m.col(0xf4efe2); m.cyl(.014,.07,(x,1.20,.28),n=6)
    m.col(0xc8ccd0); m.box((.42,.40,.38),(.62,1.18,-.10),bevel=.03); m.col(0xeaf4f8); m.box((.34,.18,.30),(.62,1.47,-.10),bevel=.05); m.col(0xc8261c); m.cyl(.09,.03,(.62,1.56,-.10),n=12); 
    for i,x in enumerate((-.10,.10,.28)): m.col(0xf4efe2); m.cyl(.035,.12,(x,1.0,.05),r1=.05,n=10); m.col((0xc8261c,0x2a62c8,0x3aa655)[i]); m.ball(.055,(x,1.14,.05),9,6)
    return m
@model
def prop_popcorn():
    m=M('prop_popcorn'); m.col(0xb3261e); m.box((.80,.80,.62),(0,.55,0),bevel=.03); m.box((.88,.16,.70),(0,1.72,0),bevel=.03); m.loft([[(-.44*k,y,-.35*k),(.44*k,y,-.35*k),(.44*k,y,.35*k),(-.44*k,y,.35*k)][::-1] for k,y in((1,1.80),(.5,1.92),(.02,1.95))]); m.col(0xe9c13a); [m.tube([(x,.95,z),(x,1.66,z)],.018,n=6) for x in(-.38,.38) for z in(-.28,.28)]; m.col(0xfff2cc); r=rnd('pop'); [m.ball(r.uniform(.05,.09),(r.uniform(-.30,.30),.98+r.uniform(0,.16),r.uniform(-.20,.20)),6,4) for _ in range(26)]; m.col(0xc8ccd0); m.cyl(.13,.12,(0,1.42,0),n=12); m.col(0xffe6a0,NIGHT); m.box((.5,.02,.3),(0,1.632,0)); keep=GLASS; m.col((.75,.82,.84),GLASS); [m.quad((-.37,.95,s*.29)[::1],(.37,.95,s*.29),(.37,1.63,s*.29),(-.37,1.63,s*.29),flip=f) for s in(1,-1) for f in(0,1)]; say_(m,'POPCORN',(0,1.70,.355),.10,0xf4e2a0,mx=.7,face='round',zone=SIGN); say_(m,'POPCORN',(0,.62,.315),.13,0xf4e2a0,mx=.66,face='round'); m.push((0,0,0)); [wh(m,.24,.05,(s*.43,.24,-.12),hub=0xe9c13a) for s in(1,-1)]; m.pop(); m.col(BLACK); m.box((.06,.18,.06),(0,.09,.24)); return m
@model
def prop_booth():      # a Fiesta booth with a striped awning (tint: the stripes)
    m=M('prop_booth'); m.surf('planks',0xc79a62); m.box((2.9,.95,.46),(0,.475,.55),bevel=.01); [m.box((.24,.95,1.15),(s*1.33,.475,-.20),bevel=.01) for s in(1,-1)]; m.surf('planks',0xe0b880); m.box((3.04,.05,.62),(0,.975,.55),bevel=.012); m.col(0xf2ede0); [m.box((.07,2.45,.07),(s*1.42,1.22,z)) for s in(1,-1) for z in(-1,.78)]; k=.46
    for i in range(7): a=-1.61+i*k; (m.tint(0) if i%2==0 else m.col(0xf6f0de)); both(m,[[(a,2.72,-1.08),(a,2.40,1.0),(a,2.24,1.03),(a+k/2,2.14,1.03)],[(a+k,2.72,-1.08),(a+k,2.40,1.0),(a+k,2.24,1.03),(a+k/2,2.14,1.03)]])
    for i in range(13): flower(m,-1.38+i*.23,.80,.79,.085,FIESTA[i%7],5)
    for i,c in enumerate((0xc8261c,0xf0c23a,0x3aa655,0x2a8fb3,0xe8772e)): m.col(c); m.cyl(.07,.16,(-1.0+i*.24,1.0,.62),n=10,bevel=.01)
    m.col(0x9aa0a4); m.box((.52,.22,.40),(.92,1.11,.45),bevel=.03); m.col(0xe8d8b0); m.box((.42,.06,.32),(.92,1.24,.45),bevel=.02); [m.box((.012,.40,.012),(-1.0+q*.8,2.36,.80)) for q in range(0)]; r=rnd('bulb')
    for i in range(10): m.col(0xffe6a0,NIGHT); m.ball(.035,(-1.4+i*.311,2.30-.10*math.sin(math.pi*((i*.35)%1)),.86),6,4)
    m.col(0x2a2b2e); m.tube([(-1.45+2.9*t,2.33-.10*math.sin(math.pi*((t*3.2)%1)),.86) for t in np.linspace(0,1,21)],.006,n=3,caps=False); m.meta['paint']=[dict(n='stripes',c='#d23f86')]; return m
def fold_(m,c=0xe9e6dc): m.col(c); m.box((.44,.032,.40),(0,.43,0),bevel=.012); m.box((.42,.22,.022),(0,.76,-.215),bevel=.012,r=(-.12,0,0)); m.col(0x8d9498); [ (m.tube([(s*.21,.0,.22),(s*.21,.90,-.24)],.012,n=5),m.tube([(s*.19,.0,-.22),(s*.19,.42,.17)],.012,n=5)) for s in(1,-1)]; m.tube([(-.19,.12,-.17),(.19,.12,-.17)],.009,n=4)
@model
def prop_fchairs():      # four folding chairs in a row, as along the parade
    m=M('prop_fchairs'); [ (m.push((-.93+i*.62,0,0)),fold_(m),m.pop()) for i in range(4)]; return m
@model
def prop_fchair(): m=M('prop_fchair'); fold_(m); return m
@model
def prop_fchair_down():      # one that fell over
    m=M('prop_fchair_down'); m.push((0,.22,.1),(-math.pi/2+.08,0,0)); m.push((0,-.40,0)); fold_(m); m.pop(); m.pop(); return m
def floatbase(m,c=0xf4efe2,skirt=0xd23f86):      # a trailer 2.4 x 7, hidden behind a fringe
    m.surf('planks',0xb98d5c); m.box((2.36,.08,7.0),(0,.86,0)); m.col(0x2a2b2e); m.box((2.1,.10,6.8),(0,.76,0)); m.tube([(0,.62,3.4),(0,.58,4.6)],.06,n=6); m.col(BLACK); [wh(m,.36,.24,(s*.86,.36,z)) for s in(1,-1) for z in(-1.2,-2.0)]
    P=[(x,z) for x,z in [(-1.2,-3.52),(1.2,-3.52),(1.2,3.52),(-1.2,3.52),(-1.2,-3.52)]]; 
    for k,(y0,y1,cc) in enumerate(((.14,.50,skirt),(.42,.90,c))):
        for (xa,za),(xb,zb) in zip(P,P[1:]):
            L=math.hypot(xb-xa,zb-za); n=max(4,int(L/.24)); m.col(cc); R=[]
            for i in range(n+1): t=i/n; o=(.05+.02*k)*(1 if i%2 else .2)+.02*k; dx,dz=(zb-za)/L,-(xb-xa)/L; R.append([(xa+(xb-xa)*t+dx*o*-1,y1,za+(zb-za)*t+dz*o*-1),(xa+(xb-xa)*t+dx*(o+.04)*-1,y0,za+(zb-za)*t+dz*(o+.04)*-1)])
            both(m,R)
    for i in range(28): z=-3.35+i*.248; [flower(m,s*1.27,.90,z,.13,FIESTA[(i+(s>0)*3)%7],5,s*math.pi/2) for s in(1,-1)]
@model
def veh_float_a():      # a giant guitar on a hill of flowers
    m=M('veh_float_a'); floatbase(m,0xf4efe2,0xe8772e); m.col(0x3aa655); m.loft([[(1.05*k*math.cos(a),y,2.3*k*math.sin(a)-.2) for a in np.linspace(0,TAU,21)[:-1]] for k,y in((1.,.90),(.92,1.12),(.62,1.42),(.10,1.55))][::-1]); r=rnd('fa')
    for i in range(46): a=r.uniform(0,TAU); q=r.uniform(.35,.98); y=float(np.interp(q,[.10,.62,.92,1.],[1.55,1.42,1.12,.90])); m.push((1.06*q*math.cos(a),y+.07,2.32*q*math.sin(a)-.2),(-math.pi/2+.55*q*math.sin(a),0,-.55*q*math.cos(a))); flower(m,0,0,0,.15,FIESTA[i%7],6); m.pop()
    m.push((0,1.75,-.2),(-.32,.0,0)); m.push(r=(0,math.pi/2,0)); body=[]; 
    for t in np.linspace(0,TAU,29)[:-1]: x=math.cos(t); y=math.sin(t); w=.86-.18*math.exp(-((y-.18)/.30)**2)-.13*max(0,y); body.append((w*x,1.05*y+.75))
    m.surf('polished',0xb8641f) if 0 else m.col(0xb8641f); m.extrude(body,-.22,.22,bevel=.05); m.col(0x7a3a14); [m.extrude([(x*.96,(y-.75)*.96+.75) for x,y in body],s*.225-.004,s*.225+.004) for s in(1,-1)]; m.col(0xe0a050); [m.extrude([(x*.90,(y-.75)*.90+.75) for x,y in body],s*.235-.004,s*.235+.004) for s in(1,-1)]
    for s in(1,-1): m.col(0x2a1a12); m.push((0,1.02,s*.244),(0 if s>0 else math.pi,0,0)); m.cyl(.24,.008,r=(math.pi/2,0,0),n=20); m.pop(); m.box((.62,.12,.05),(0,.30,s*.26),bevel=.02); m.col(0x3a2418); m.box((.20,2.3,.10),(0,2.65,s*.10),bevel=.02); m.col(0xe8dcc0); [m.box((.16,.018,.012),(0,1.75+q*.16,s*.155)) for q in range(12)]; m.col(0xd8d2c0); [m.box((.010,2.9,.010),(x,2.10,s*.30)) for x in(-.075,-.045,-.015,.015,.045,.075)]
    m.col(0x7a3a14); m.box((.34,.62,.12),(0,4.05,0),bevel=.04); m.col(0xe0ad22); [m.cyl(.035,.12,(s*.17,3.85+i*.18,0),r=(0,0,-s*math.pi/2),n=8) for s in(1,-1) for i in range(3)]; m.pop(); m.pop()
    say_(m,'VIVA FIESTA',(1.31,.66,0),.26,0xc8261c,math.pi/2,mx=3.4,face='slab'); say_(m,'VIVA FIESTA',(-1.31,.66,0),.26,0xc8261c,-math.pi/2,mx=3.4,face='slab'); m.meta['title']='Fiesta float with a guitar'; return m
@model
def veh_float_b():      # a throne under an arch of flowers
    m=M('veh_float_b'); floatbase(m,0xf4efe2,0x7a4aa8); m.col(0x2f7d4a); m.tube([(1.08*math.cos(a),.90+2.5*math.sin(a),-1.4) for a in np.linspace(0,math.pi,17)],.10,n=8)
    for i in range(15): a=math.pi*i/14; [flower(m,1.08*math.cos(a),.95+2.5*math.sin(a),-1.4+s*.10,.27,FIESTA[i%7],7,0 if s>0 else math.pi) for s in(1,-1)]
    m.col(0xb3202c); [m.box((2.2-.4*k,.22,1.5-.3*k),(0,1.01+.22*k,-1.1-.1*k),bevel=.02) for k in range(3)]; m.col(0xe0ad22); m.box((.95,.50,.78),(0,1.80,-1.25),bevel=.05); m.box((.98,1.25,.15),(0,2.45,-1.62),bevel=.06); [m.box((.13,.36,.72),(s*.47,2.18,-1.28),bevel=.04) for s in(1,-1)]; [m.ball(.11,(x,3.14+.10*(1-abs(x)*2),-1.62),8,6) for x in(-.42,-.21,0,.21,.42)]; m.col(0xb3202c); m.box((.74,.10,.62),(0,2.08,-1.20),bevel=.04); m.box((.74,.90,.06),(0,2.55,-1.53),bevel=.03)
    r=rnd('fb'); [flower(m,r.uniform(-.95,.95),.98,r.uniform(.4,3.3),r.uniform(.10,.17),FIESTA[i%7],6,r.uniform(0,TAU)) for i in range(0)]
    for i,(x,z) in enumerate(((-.8,.6),(.8,.6),(-.8,1.8),(.8,1.8),(-.8,3.0),(.8,3.0))): m.col(0xe0ad22); m.cyl(.05,1.1,(x,.90,z),n=8); m.col(0x3aa655); m.ball(.30,(x,2.15,z),10,7); [flower(m,x+.30*math.sin(a),2.15+.12*math.sin(a*3),z+.30*math.cos(a),.13,FIESTA[(i+k)%7],5,a) for k,a in enumerate(np.linspace(0,TAU,8)[:-1])]
    say_(m,'REINA DE LA FERIA',(1.31,.66,0),.24,0x7a4aa8,math.pi/2,mx=4.4,face='slab'); say_(m,'REINA DE LA FERIA',(-1.31,.66,0),.24,0x7a4aa8,-math.pi/2,mx=4.4,face='slab'); m.meta['title']='Fiesta float with a throne'; return m
@model
def veh_float_c():      # cascarones as big as people, and the tower
    m=M('veh_float_c'); floatbase(m,0xf4efe2,0x2a8fb3); Q=[(-.55,1.3,.62,.84,0),(.60,.5,.56,.74,3),(-.10,-1.0,.78,1.04,1),(.72,-1.95,.46,.62,4),(-.80,-2.3,.42,.56,6),(.15,2.55,.50,.66,5)]
    for x,z,r,h,c in Q:
        m.col(FIESTA[c]); m.lathe([(r*math.sin(math.pi*t)**.9*(1-.12*(t-.4)),.90+2*h*t) for t in np.linspace(.004,.996,13)],18,(x,0,z)); c2=FIESTA[(c+4)%8]; m.col(c2)
        for t0 in(.30,.50,.70): m.lathe([(r*math.sin(math.pi*t)**.9*(1-.12*(t-.4))+.012,.90+2*h*t) for t in(t0-.035,t0,t0+.035)],18,(x,0,z),caps=False)
        [m.ball(.055,(x+(r*.985)*math.cos(a),.90+2*h*.60,z+(r*.985)*math.sin(a)),6,4) for a in np.linspace(0,TAU,9)[:-1]]
    r=rnd('fc'); 
    for i in range(90): m.col(FIESTA[i%7]); m.push((r.uniform(-1.1,1.1),.905,r.uniform(-3.4,3.4)),(0,r.uniform(0,TAU),0)); m.box((.07,.006,.05)); m.pop()
    say_(m,'CASCARONES',(1.31,.66,0),.26,0x2a62a8,math.pi/2,mx=3.4,face='slab'); say_(m,'CASCARONES',(-1.31,.66,0),.26,0x2a62a8,-math.pi/2,mx=3.4,face='slab'); m.meta['title']='Fiesta float with cascarones'; return m
@model
def prop_cannon():      # an old one on its carriage
    m=M('prop_cannon'); m.col(0x2f3a36); m.push((0,.80,.16),(math.pi/2-.07,0,0)); m.lathe([(.02,-.98),(.07,-.94),(.05,-.88),(.15,-.86),(.175,-.78),(.165,-.30),(.17,-.28),(.145,-.24),(.115,.82),(.135,.86),(.135,.92),(.10,.94)],16); m.col(0x101211); m.cyl(.06,.005,(0,.94,0),n=12); m.pop(); m.surf('woodfloor',0x8a5a34); [m.push((s*.17,0,0)) and (m.mesh([(-.05,.72,.30),(.05,.72,.30),(.05,.60,-.35),(-.05,.60,-.35),(-.05,.10,-1.62),(.05,.10,-1.62),(.05,.02,-1.55),(-.05,.02,-1.55),(-.05,.44,-.20),(.05,.44,-.20),(.05,.48,.34),(-.05,.48,.34)],[(0,1,2,3),(3,2,5,4),(4,5,6,7),(7,6,9,8),(8,9,10,11),(11,10,1,0),(0,3,8,11),(3,4,7,8),(1,10,9,2),(2,9,6,5)]),m.pop()) for s in(1,-1)]; m.box((.44,.09,.09),(0,.30,-.95)); m.box((1.16,.12,.12),(0,.52,.10))
    for s in(1,-1): m.push((s*.56,.52,.10)); m.surf('woodfloor',0x7a4a2a); m.push(r=(0,0,math.pi/2)); m.lathe([(.42,-.04),(.50,-.04),(.50,.04),(.42,.04),(.42,-.04)],22,caps=False); m.cyl(.09,.16,(0,-.08,0),n=12,bevel=.02); m.pop(); [m.box((.045,.38,.05),(0,.24*math.cos(a),.24*math.sin(a)),r=(a,0,0)) for a in np.linspace(0,TAU,11)[:-1]]; m.col(0x2a2c2a); m.push(r=(0,0,math.pi/2)); m.lathe([(.500,-.042),(.512,-.042),(.512,.042),(.500,.042)],22,caps=False); m.pop(); m.pop()
    return m
def stone_(m,k):
    m.surf('stucco',0xd0ccc0); m.box((.66,.11,.32),(0,.055,0),bevel=.02)
    if k==0: P=[(-.25,0),(.25,0),(.25,.50)]+[(.25*math.cos(a),.50+.16*math.sin(a)) for a in np.linspace(.15,math.pi-.15,9)]+[(-.25,.50)]; m.push((0,.11,0)); m.extrude(P,-.06,.06,bevel=.012); m.pop()
    elif k==1: m.box((.12,.86,.12),(0,.54,0),bevel=.015); m.box((.48,.12,.12),(0,.72,0),bevel=.015); m.box((.30,.16,.24),(0,.19,0),bevel=.02)
    else: m.push((0,.11,0),(-.0,0,0)); m.loft([[(-.32,0,z0),(.32,0,z0),(.32,h,z0+.04),(-.32,h,z0+.04)] for z0,h in((-.10,.40),(.12,.30))]); m.pop()
@model
def prop_gravestone():
    m=M('prop_gravestone'); stone_(m,0); m.col(0xb8b2a4); m.box((.30,.02,.012),(0,.52,.062)); [m.box((.26-.05*i,.014,.012),(0,.44-.07*i,.062)) for i in range(3)]; [flower(m,-.20+.10*i,.15,.15,.055,FIESTA[(i*2)%7],5,(i-2)*.2) for i in range(5)]; return m
@model
def prop_gravestone_cross():
    m=M('prop_gravestone_cross'); stone_(m,1); [flower(m,.20*math.sin(a),.70+.20*math.cos(a),.08,.055,FIESTA[i%7],5) for i,a in enumerate(np.linspace(0,TAU,11)[:-1])]; m.col(0xc8261c); m.cyl(.035,.10,(.22,.11,.10),n=8); m.col(0xffd070,NIGHT); m.ball(.02,(.22,.23,.10),6,4,(1,1.6,1)); return m
@model
def prop_gravestone_low():
    m=M('prop_gravestone_low'); stone_(m,2); m.col(0x9a948a); [m.box((.44-.1*i,.016,.012),(0,.33-.075*i,.165-.0*i),r=(-.2,0,0)) for i in range(3)]; return m
@model
def prop_flamingo():
    m=M('prop_flamingo',60); P=[(-.26,.86,.03),(-.18,.88,.08),(-.02,.86,.13),(.12,.86,.11),(.22,.90,.05)]; m.col(0xf08aa0); m.loft([[(q[2]*.8*math.cos(a),q[1]+q[2]*math.sin(a),q[0]) for a in np.linspace(0,TAU,11)[:-1]] for q in P]); m.col(0xe86a86); m.ball(.10,(0,.89,-.10),8,6,(1.02,.75,1.7)); m.col(0xf08aa0); m.tube(spline([(0,.92,.20),(0,1.05,.30),(0,1.20,.26),(0,1.34,.18),(0,1.43,.22),(0,1.42,.31)],4),.026,n=7); m.ball(.05,(0,1.42,.33),8,6,(.85,1,1.2)); m.col(0x26201f); m.tube([(0,1.40,.38),(0,1.35,.44),(0,1.31,.44)],.017,n=6); [m.ball(.009,(s*.042,1.435,.345),5,4) for s in(1,-1)]; m.col(0x8a8f94); [m.tube([(s*.04,.76,.0),(s*.04,0,.02)],.008,n=5) for s in(1,-1)]; return m
@model
def prop_vending():      # drinks (tint: its color)
    m=M('prop_vending'); m.tint(0); m.box((.95,1.80,.78),(0,.93,0),bevel=.03); m.col(BLACK); m.box((.90,.06,.70),(0,.03,0)); m.col(0xeef4f6,SIGN); m.box((.62,1.10,.012),(-.12,1.14,.392),bevel=.004); C=[0xc8261c,0x2a62c8,0x3aa655,0xe8772e,0xf0c23a,0x7a4aa8]
    for j in range(5):
        for i in range(5): m.col(C[(i+j*2)%6],SIGN); m.box((.065,.13,.012),(-.36+i*.12,.70+j*.22,.402),bevel=.004)
    m.col(0x8a8f94); [m.box((.60,.012,.02),(-.12,.625+j*.22,.40)) for j in range(6)]; m.col(0x1c1d20); m.box((.16,.62,.012),(.35,1.20,.394),bevel=.004); m.col(0x9ad8b0,SIGN); m.box((.11,.05,.006),(.35,1.44,.402)); m.col(0xc8ccd0); [m.box((.032,.024,.006),(.315+.036*i,1.30-.04*j,.402)) for i in range(3) for j in range(4)]; m.box((.11,.02,.012),(.35,1.06,.402)); m.col(0x1c1d20); m.box((.62,.18,.02),(-.12,.38,.386),bevel=.01); m.meta['paint']=[dict(n='paint',c='#c8261c')]; return m
@model
def prop_icebox():      # bags of ice outside the store
    m=M('prop_icebox'); m.col(0xeef1f2); m.box((1.7,1.72,.74),(0,.86,0),bevel=.03); m.col(0x2c6fae); m.box((1.62,.34,.012),(0,1.50,.374),bevel=.004); say_(m,'ICE',(0,1.50,.384),.26,0xf4f8fa,mx=1.2,face='slab'); [m.col(0xdfe6ea) and None for _ in ()]; m.col(0xdfe6ea); [m.box((.78,1.16,.02),(s*.41,.70,.375),bevel=.012) for s in(1,-1)]; m.col(0x9aa3a8); [m.box((.035,.42,.035),(s*.07,.76,.40),bevel=.01) for s in(1,-1)]; m.col(BLACK); m.box((1.6,.06,.66),(0,.03,0)); return m
@model
def prop_smoker():      # a barbecue pit made of a tank
    m=M('prop_smoker'); m.col(0x2a2726); m.push((0,.86,0),(0,0,math.pi/2)); m.cyl(.30,1.40,(0,-.70,0),n=18,bevel=.04); m.pop(); m.push((.92,.66,0),(0,0,math.pi/2)); m.cyl(.22,.46,(0,-.23,0),n=14,bevel=.03); m.pop(); m.tube([(-.58,1.10,0),(-.58,1.86,0)],.055,n=10); m.cyl(.085,.02,(-.58,1.90,0),n=10); m.part('lid',(0,.98,-.28)); m.col(0x35312f); m.push((0,.86,0),(0,0,math.pi/2)); m.lathe([(.308,-.62),(.312,-.60),(.312,.60),(.308,.62)],18,caps=False) if 0 else None; m.pop(); m.box((1.16,.03,.03),(0,.93,.30),bevel=.008); m.col(0xb9bcbf); m.tube([(-.24,1.00,.33),(-.24,1.00,.37),(.24,1.00,.37),(.24,1.00,.33)],.014,n=6); m.cyl(.06,.02,(.0,1.08,.215),r=(math.pi/2-.7,0,0),n=14); m.body(); m.col(0x2a2726); [m.tube([(x,.62,z*.7),(x*1.06,.12 if x<0 else .0,z)],.025,n=6) for x in(-.55,.55) for z in(-.24,.24)]; [wh(m,.15,.06,(-.58,.15,s*.30)) for s in()]; m.push(r=(0,math.pi/2,0)); [wh(m,.16,.06,(s*.29,.16,-.60)) for s in(1,-1)]; m.pop(); m.surf('planks',0xb98d5c); m.box((1.1,.03,.26),(0,.62,.44)); m.col(0x2a2726); [m.box((.02,.02,.24),(x,.60,.42)) for x in(-.4,.4)]; r=rnd('wood'); m.surf('bark',0x7a5a40); [m.push((x,y,0),(math.pi/2,0,0)) and (m.cyl(.055,.44,(0,-.22,0),n=8),m.pop()) for x,y in((-.22,.19),(-.10,.19),(.02,.19),(-.16,.29),(-.04,.29))]; m.col(0x2a2726); m.box((.60,.03,.46),(-.10,.12,0)); return m
@model
def prop_solar():
    m=M('prop_solar'); m.push((0,.25,0),(.29,0,0)); m.col(0x1f2f50); m.box((1.64,.035,1.02),bevel=.004); m.col(0xb8bcc0); [m.box((1.68,.05,.03),(0,0,s*.52)) for s in(1,-1)]; [m.box((.03,.05,1.06),(s*.83,0,0)) for s in(1,-1)]; m.col(0x6a86b0); [m.box((.008,.003,1.0),(-.68+i*.272,.019,0)) for i in range(6)]; [m.box((1.6,.003,.008),(0,.019,-.33+i*.33)) for i in range(3)]; m.pop(); m.col(0x8a8f94); [m.tube([(s*.66,0,-.45),(s*.66,.40,-.45)],.018,n=5) for s in(1,-1)]; [m.tube([(s*.66,0,.42),(s*.66,.10,.42)],.018,n=5) for s in(1,-1)]; return m
@model
def prop_satdish():
    m=M('prop_satdish'); m.col(0x8a8f94); m.tube([(0,0,0),(0,.42,0),(0,.55,.06)],.022,n=6); m.push((0,.58,.10),(1.05,0,0)); m.col(0xcfd0cd); both(m,[[(r*math.cos(a),h,r*1.12*math.sin(a)) for a in np.linspace(0,TAU,19)[:-1]] for r,h in((.001,0),(.14,.012),(.25,.045),(.34,.095))],True); m.col(0x6a6e72); m.tube([(0,.02,.36),(0,.36,.05)],.010,n=5); m.box((.06,.10,.06),(0,.38,.03),bevel=.015); m.pop(); return m
@model
def prop_trampoline():
    m=M('prop_trampoline'); m.col(0x1c1d20); m.push((0,.62,0)); both(m,[[(r*math.cos(a),h,r*math.sin(a)) for a in np.linspace(0,TAU,25)[:-1]] for r,h in((.001,-.05),(.8,-.03),(1.36,0))],True); m.pop(); m.col(0x2b62a8); m.lathe([(1.40,.59),(1.74,.61),(1.68,.66),(1.40,.66),(1.34,.63)],24,caps=False); m.col(0x9ba0a4)
    for i in range(6): a=TAU*i/6; m.tube([(1.6*math.cos(a-.12),.60,1.6*math.sin(a-.12)),(1.6*math.cos(a-.10),.02,1.6*math.sin(a-.10)),(1.6*math.cos(a+.10),.02,1.6*math.sin(a+.10)),(1.6*math.cos(a+.12),.60,1.6*math.sin(a+.12))],.022,n=6)
    return m
def tire_(m,x,y,z,r=.345,w=.21,a=(0,0,0)): m.push((x,y,z),a); m.col(0x232325); m.lathe([(r*.52,.03),(r*.86,0),(r,w*.22),(r,w*.78),(r*.86,w),(r*.52,w-.03),(r*.50,w*.5),(r*.52,.03)],18,caps=False); m.pop()
@model
def prop_tires(): m=M('prop_tires'); tire_(m,0,0,0); tire_(m,.02,.21,.03); tire_(m,-.03,.42,0); tire_(m,.72,0,.10); tire_(m,.38,.36,-.02,a=(0,0,-1.15)); return m
@model
def prop_cart():      # a shopping cart
    m=M('prop_cart'); m.col(0xa8adb1); B=[(-.20,.42,.44),(.20,.42,.44),(.24,.50,-.40),(-.24,.50,-.40)]; T_=[(-.22,.90,.48),(.22,.90,.48),(.29,1.0,-.46),(-.29,1.0,-.46)]; m.tube(T_+[T_[0]],.011,n=5); m.tube(B+[B[0]],.009,n=4); L=lambda a,b,t: tuple(a[i]+(b[i]-a[i])*t for i in range(3))
    for i in range(4):
        j=(i+1)%4; n=6 if i in(0,2) else 11; [m.tube([L(B[i],B[j],k/n),L(T_[i],T_[j],k/n)],.0045,n=3,caps=False) for k in range(n)]; [m.tube([L(B[i],T_[i],t),L(B[j],T_[j],t)],.0045,n=3,caps=False) for t in(.25,.5,.75)]
    [m.tube([L(B[0],B[1],k/7),L(B[3],B[2],k/7)],.0045,n=3,caps=False) for k in range(8)]; m.col(0x8a8f94); [m.tube([(s*.24,.50,-.40),(s*.23,.20,-.42),(s*.21,.16,-.30),(s*.18,.15,.40),(s*.20,.42,.44)],.013,n=5) for s in(1,-1)]; m.col(0xc8261c); m.tube([(-.29,1.02,-.50),(.29,1.02,-.50)],.018,n=7); m.col(0x8a8f94); [m.tube([(s*.29,1.0,-.46),(s*.29,1.02,-.50)],.012,n=5) for s in(1,-1)]; m.col(BLACK); [m.box((.03,.10,.04),(s*x,.11,z)) for s in(1,-1) for x,z in((.22,-.40),(.185,.38))]; [wh(m,.055,.03,(s*x,.055,z)) for s in(1,-1) for x,z in((.22,-.40),(.185,.38))]; return m
@model
def prop_floodgauge():      # how deep the water stands
    m=M('prop_floodgauge'); m.col(0xf4f2ea); m.box((.24,1.9,.03),(0,.95,0),bevel=.006); m.col(0x7e8a7a); m.box((.05,2.05,.03),(0,1.02,-.03))
    for i in range(6): m.col(0xc8281e if i>2 else 0x1a1a1a); m.box((.12,.035,.005),(-.05,.22+i*.28,.017)); m.box((.06,.022,.005),(-.08,.36+i*.28,.017)); say_(m,str(i+1),(.06,.23+i*.28,.018),.13,0xc8281e if i>2 else 0x1a1a1a)
    return m
@model
def prop_pallet():
    m=M('prop_pallet'); r=rnd('pl'); m.surf('planks',0xb08a5c); [m.box((.09,.09,1.10),(x,.065,0)) for x in(-.52,0,.52)]; [m.box((1.16,.022,.13),(0,.122,z)) for z in np.linspace(-.48,.48,6)]; [m.box((1.16,.020,.13),(0,.010,z)) for z in(-.48,0,.48)]; return m
@model
def prop_pallet_goods():
    m=M('prop_pallet_goods'); r=rnd('pg'); m.surf('planks',0xb08a5c); [m.box((.09,.09,1.10),(x,.065,0)) for x in(-.52,0,.52)]; [m.box((1.16,.022,.13),(0,.122,z)) for z in np.linspace(-.48,.48,6)]; C=[0xc9a26a,0xb8916a,0xc2a478,0xd2b488]
    for k in range(3):
        for i in(0,1):
            for j in(0,1): m.col(r.choice(C)); m.box((.54,.36,.52),(-.28+i*.56+r.uniform(-.01,.01),.32+k*.375,-.27+j*.54+r.uniform(-.01,.01)),bevel=.012); m.col(0xa88a58); m.box((.05,.004,.525),(-.28+i*.56,.502+k*.375,-.27+j*.54))
    return m
@model
def prop_ladder():      # an extension ladder leaning at its foot, 3.6 m, standing upright
    m=M('prop_ladder'); m.col(0xc8ccd0); [m.box((.03,3.6,.07),(s*.20,1.8,0),bevel=.004) for s in(1,-1)]; [m.tube([(-.20,y,0),(.20,y,0)],.016,n=6) for y in np.arange(.25,3.5,.30)]; m.col(BLACK); [m.box((.05,.06,.09),(s*.20,.03,0)) for s in(1,-1)]; return m
@model
def prop_kiddie_pool():
    m=M('prop_kiddie_pool'); m.col(0x4ab0d8); m.lathe([(.70,.0),(.76,.03),(.78,.22),(.82,.24),(.80,.26),(.73,.23),(.70,.03),(.001,.02)],24,caps=False); m.col((.52,.86,.96),ao=.0); m.cyl(.73,.003,(0,.20,0),n=24); m.col(0xf0c23a); m.ball(.07,(.25,.20,.1),8,6,(1,.85,1.2)); m.ball(.045,(.25,.27,.17),7,5); m.col(0xe8772e); m.box((.03,.012,.03),(.25,.265,.215)); return m
@model
def prop_gnome():
    m=M('prop_gnome',60); m.col(0x2a62a8); m.lathe([(.001,0),(.11,.0),(.12,.05),(.10,.20),(.05,.26)],12,caps=False); m.col(0xe8b890); m.ball(.062,(0,.29,.01),9,6); m.col(0xf4f2ea); m.lathe([(.001,-.13),(.05,-.06),(.062,.0),(.05,.02)],9,(0,.28,.035),(.25,0,0),caps=False); m.col(0xc8261c); m.lathe([(.075,.0),(.055,.06),(.02,.17),(.001,.20)],10,(0,.315,0),caps=False); m.col(0x26201f); [m.box((.07,.03,.10),(s*.05,.015,.05),bevel=.012) for s in(1,-1)]; m.col(0xe8a080); m.ball(.016,(0,.285,.07),6,4); return m
@model
def prop_altar_street():      # a home altar by the sidewalk: Our Lady, candles, paper flowers
    m=M('prop_altar_street'); m.surf('rubble',0xd8cdb4); m.box((1.2,.55,.62),(0,.275,0),bevel=.03); m.surf('stucco',0x6ab0c8); P=[(.46*math.cos(a),.62+.98*max(0,math.sin(a))**.9) for a in np.linspace(0,math.pi,13)]; P=[(.46,.0)]+P+[(-.46,.0)]; m.push((0,.55,-.12)); m.extrude(P,-.18,-.12); both(m,[[(x*1.0,y,z) for z in(-.16,.20)] for x,y in P]); m.pop(); m.col(0xe0ad22); m.push((0,.66,.0)); m.lathe([(.12,0),(.13,.02),(.12,.05)],12); m.col(0xd8607a); m.lathe([(.10,.05),(.09,.30),(.06,.46),(.001,.50)],12,caps=False); m.col(0x1f7a78); both(m,[[(r*math.sin(a),y,r*math.cos(a)) for a in np.linspace(1.0,TAU-1.0,11)] for y,r in((.05,.125),(.30,.115),(.48,.075),(.60,.052),(.645,.02))]); m.col(0xc89068); m.ball(.040,(0,.545,.022),8,6,(.9,1.15,.9)); m.col(0xc89068); m.box((.045,.07,.03),(0,.36,.10),bevel=.01); m.col(0xe0ad22,NIGHT); [m.box((.014,.10,.004),(.20*math.cos(a),.36+.30*math.sin(a),-.085),r=(0,0,a-math.pi/2)) for a in np.linspace(-.5,math.pi+.5,17)]; m.pop()
    for i,(x,c) in enumerate(((-.50,0xc8261c),(-.40,0xf4f2ea),(-.30,0x2a62c8),(.32,0x3aa655),(.42,0xc8261c),(.52,0xf0c23a))): m.col(c); m.cyl(.034,.17,(x,.55,.20-.03*(i%2)),n=9); m.col(0xffd070,NIGHT); m.ball(.014,(x,.735,.20-.03*(i%2)),5,4,(1,1.7,1))
    for i in range(15): a=math.pi*i/14; flower(m,.50*math.cos(a),1.17+.99*max(0,math.sin(a))**.9 if 0<i<14 else .85,.10,.085,FIESTA[i%7],6)
    return m

# ---------------------------------------------------------------- the pieces of a fort (Last Flight Out), on a grid of one meter
WD=[0xb98f5a,0xa97f4c,0x9c7442,0xc49c6c]; DK=0x6e4d2e
def boards(m,n,w,h,x0,dx,z,r,t=.045,y0=0,var=.12):
    for i in range(n): m.surf('planks',tuple(np.array(rgb(r.choice(WD)))*r.uniform(.92,1.08))); hh=h+r.uniform(-var,var); m.push((x0+i*dx,y0+hh/2,z+r.uniform(-.006,.006)),(0,0,r.uniform(-.008,.008))); m.box((w,hh,t),bevel=.006); m.pop()
def nails(m,P,z): m.col(0x3a3c40); [m.box((.022,.022,.008),(x,y,z)) for x,y in P]
@model
def fort_wall():
    m=M('fort_wall'); r=rnd('fw'); boards(m,8,.235,1.90,-.875,.25,0,r); m.surf('planks',DK); [m.box((1.98,.13,.06),(0,y,-.055),bevel=.006) for y in(.42,1.45)]; [m.box((.11,2.0,.11),(x,1.0,-.095),bevel=.01) for x in(-.95,.95)]; m.push((0,.94,-.055),(0,0,.55)); m.box((1.9,.10,.045),bevel=.006); m.pop(); nails(m,[(-.875+i*.25+q,y) for i in range(8) for y in(.42,1.45) for q in(-.05,.05)],.026); return m
@model
def fort_gate():
    m=M('fort_gate'); r=rnd('fg'); m.surf('planks',DK); [m.box((.14,2.12,.16),(x,1.06,0),bevel=.012) for x in(-.95,.95)]; m.part('leaf',(-.86,1.0,.0)); boards(m,7,.24,1.76,-.75,.25,.015,r,y0=.08,var=.03); m.surf('planks',DK); [m.box((1.70,.13,.05),(0,y,-.035),bevel=.006) for y in(.40,1.50)]; m.push((0,.95,-.035),(0,0,.58)); m.box((1.92,.12,.045),bevel=.006); m.pop(); m.col(0x33363a); [m.box((.46,.07,.02),(-.66,y,.048),bevel=.006) for y in(.40,1.50)]; [m.cyl(.03,.16,(-.88,y-.08,.03),n=8) for y in(.40,1.50)]; m.box((.30,.08,.05),(.66,.98,.055),bevel=.01); m.tube([(.52,1.02,.06),(.52,1.12,.10),(.52,1.02,.12)],.012,n=5); m.body(); return m
@model
def fort_metal():
    m=M('fort_metal'); r=rnd('fm'); C=[0xb8bcbe,0xa89a8a,0x9aa6a8]
    for i in range(3): m.surf('corrugate',C[i]); m.push((-.65+i*.65,.97,.0+(i%2)*.025),(0,0,r.uniform(-.012,.012))); m.box((.72,1.93,.03),bevel=.0); m.pop()
    m.surf('rust',0xa87860); [m.box((1.98,.09,.05),(0,y,.055),bevel=.008) for y in(.30,1.62)]; m.surf('rust',0x8a6a5a); [m.box((.10,2.0,.10),(x,1.0,-.075),bevel=.012) for x in(-.95,.95)]; m.push((-.35,1.05,.045),(0,0,.12)); m.surf('rust',0xc09a80); m.box((.46,.38,.014)); m.pop(); m.col(0x2a2c2e); [m.box((.03,.03,.012),(x,y,.083)) for x in np.linspace(-.85,.85,7) for y in(.30,1.62)]; return m
@model
def fort_spikes():
    m=M('fort_spikes'); r=rnd('fs'); m.surf('bark',0x9a7a56); m.push((0,.28,-.05),(0,0,math.pi/2)); m.cyl(.055,2.0,(0,-1.0,0),n=8); m.pop()
    for i in range(8):
        x=-.86+i*.245; s=1 if i%2 else -1; L=1.05+r.uniform(-.08,.08); a=.88+r.uniform(-.07,.07); m.push((x,.32,0),(s*a if s>0 else -a,0,r.uniform(-.06,.06))); m.surf('bark',tuple(np.array(rgb(0xb0905f))*r.uniform(.9,1.1))); m.cyl(.034,L*.88,(0,-.40,0),n=7,r1=.030); m.col(0xe4cd9c); m.cyl(.030,.16,(0,-.40+L*.88,0),n=7,r1=.002); m.pop()
    m.col(0xc8b48a); [m.tube([(x-.05,.24,-.02),(x+.05,.36,.02),(x-.05,.36,.03),(x+.05,.24,-.03)],.010,n=4) for x in np.linspace(-.74,.74,4)]; return m
@model
def fort_wire():
    m=M('fort_wire'); m.surf('planks',DK); 
    for x in(-.92,0,.92): [m.push((x,.42,0),(s*.48,0,0)) and (m.box((.055,1.0,.055),bevel=.006),m.pop()) for s in(1,-1)]
    m.col(0xa4aaae); P=[(-1.0+2.0*t/66,.42+.33*math.sin(t*TAU/8),.33*math.cos(t*TAU/8)) for t in range(67)]; m.tube(P,.007,n=3,caps=False); [m.box((.012,.055,.014),P[i],r=(i*.7,0,.6)) for i in range(1,66,2)]; return m
@model
def fort_light():
    m=M('fort_light'); m.col(YEL); [m.tube([(0,1.15,0),(.34*math.sin(i*TAU/3),.02,.34*math.cos(i*TAU/3))],.020,n=6) for i in range(3)]; m.col(0x3a3c40); m.tube([(0,1.05,0),(0,2.08,0)],.024,n=7); m.box((.64,.04,.05),(0,2.06,0),bevel=.008)
    for s in(1,-1): m.push((s*.20,2.18,.03),(.20,0,0)); m.col(BLACK); m.box((.32,.23,.10),bevel=.02); m.col(YEL); m.box((.35,.26,.025),(0,0,.05),bevel=.01); m.col(0xfff2cc,NIGHT); m.box((.27,.18,.010),(0,0,.066)); m.pop()
    m.col(0x26272a); m.tube(spline([(0,2.04,-.04),(.05,1.2,-.05),(.10,.2,-.12),(.30,.02,-.25)],4),.008,n=5); return m
@model
def fort_tower():
    m=M('fort_tower'); r=rnd('ft'); m.surf('planks',DK); [m.box((.15,3.25,.15),(x,1.62,z),bevel=.012) for x in(-.87,.87) for z in(-.87,.87)]
    for i in range(8): m.surf('planks',tuple(np.array(rgb(r.choice(WD)))*r.uniform(.92,1.08))); m.box((.235,.055,1.98),(-.86+i*.246,2.40,0),bevel=.005)
    for s in(1,-1):
        for y in(2.78,3.12): m.surf('planks',r.choice(WD)); m.box((1.96,.14,.045),(0,y,s*.95),bevel=.006) if s>0 or y>3 else None; m.box((.045,.14,1.96),(s*.95,y,0),bevel=.006)
    [m.box((.70,.14,.045),(s*.62,2.78,-.95),bevel=.006) for s in(1,-1)]; m.surf('planks',WD[2]); 
    for s in(1,-1): m.push((s*.95,1.25,0),(.72*s,0,0)); m.box((.04,.10,2.5)); m.pop(); m.push((0,1.25,.95),(0,0,.72)); m.box((2.5,.10,.04)) if s>0 else None; m.pop()
    m.surf('planks',DK); [m.box((.055,2.75,.06),(x,1.36,-1.0)) for x in(-.26,.26)]; m.surf('planks',WD[0]); [m.box((.52,.05,.045),(0,.32+i*.32,-1.04),bevel=.005) for i in range(8)]; return m
@model
def fort_turret():
    m=M('fort_turret'); m.col(0x4a5054); [m.tube([(0,1.95,0),(.36*math.sin(i*TAU/3),.02,.36*math.cos(i*TAU/3))],.032,n=6) for i in range(3)]; m.cyl(.30,.03,(0,.86,0),n=12); m.cyl(.075,.22,(0,1.92,0),n=12,bevel=.01); m.part('head',(0,2.12,0)); m.col(0x5a6a48); m.box((.30,.26,.46),(0,2.28,-.02),bevel=.03); m.box((.44,.36,.035),(0,2.34,.24),bevel=.01); m.col(0x2a2d30); m.cyl(.032,.66,(0,2.30,.24),r=(math.pi/2,0,0),n=10); m.cyl(.045,.10,(0,2.30,.86),r=(math.pi/2,0,0),n=10); m.box((.18,.24,.20),(.25,2.22,-.02),bevel=.015); m.tube([(.18,2.32,.02),(.12,2.36,.02)],.02,n=5); m.cyl(.045,.14,(-.11,2.46,.06),r=(math.pi/2,0,0),n=10); m.col(0xc8261c,SHINE); m.cyl(.026,.01,(-.11,2.46,.20),r=(math.pi/2,0,0),n=10); m.body(); return m
@model
def fort_bed():
    m=M('fort_bed',50); m.col(0x5a6a7a); m.box((.80,.09,1.86),(0,.05,0),bevel=.04); m.col(0x8a3a32); m.sheet(lambda u,v: (-.41+.82*u,.10+.055*math.sin(math.pi*u)**.6+.012*math.sin(9*v+3*u),-.92+1.30*v),6,7); m.col(0xc8a86a); m.sheet(lambda u,v: (-.41+.82*u,.112+.057*math.sin(math.pi*u)**.6,.20+.18*v),6,2); m.col(0xe4e0d6); m.box((.52,.11,.32),(0,.14,.72),bevel=.05); return m
@model
def fort_chest():
    m=M('fort_chest'); m.surf('planks',0xb08a58); m.box((1.05,.46,.56),(0,.25,0),bevel=.01); m.part('lid',(0,.48,-.28)); m.surf('planks',0x9c7642); m.loft([[(x,.48+.16*math.sin(a),.30*math.cos(a)) for a in np.linspace(0,math.pi,8)] for x in(-.545,.545)]); m.col(0x4a4f52); [m.loft([[(x,.49+.165*math.sin(a),.31*math.cos(a)) for a in np.linspace(0,math.pi,8)] for x in(q-.035,q+.035)]) for q in(-.40,.40)]; m.body(); m.col(0x4a4f52); [m.box((.07,.46,.58),(x,.25,0)) for x in(-.40,.40)]; m.col(0xc8a040); m.box((.11,.13,.03),(0,.45,.29),bevel=.01); m.col(0x2a2c2e); m.box((.02,.04,.01),(0,.44,.306)); m.col(0x4a4f52); [m.tube([(s*.53,.34,-.09),(s*.575,.27,-.07),(s*.575,.27,.07),(s*.53,.34,.09)],.012,n=5) for s in(1,-1)]; return m
@model
def fort_bench():
    m=M('fort_bench'); r=rnd('fb'); 
    for i in range(4): m.surf('planks',tuple(np.array(rgb(WD[i]))*1.04)); m.box((1.80,.07,.185),(0,.865,-.285+i*.19),bevel=.006)
    m.surf('planks',DK); [m.box((.09,.83,.09),(x,.415,z),bevel=.008) for x in(-.82,.82) for z in(-.30,.30)]; m.surf('planks',WD[1]); m.box((1.62,.04,.60),(0,.28,0)); [m.box((1.80,.15,.03),(0,1.0+i*.165,-.375),bevel=.005) for i in range(3)]; m.col(0x4a5054); m.box((.12,.14,.20),(.62,.97,.18),bevel=.02); m.box((.20,.07,.10),(.62,1.05,.12),bevel=.015); m.box((.20,.07,.06),(.62,1.05,.29),bevel=.012); m.tube([(.62,.98,.32),(.62,.98,.44)],.012,n=5); m.tube([(.54,.98,.44),(.70,.98,.44)],.009,n=5); m.col(0x8a3a32); m.box((.32,.13,.17),(-.55,.965,.02),bevel=.015); m.col(0x2a2c2e); m.tube([(-.65,1.03,.02),(-.65,1.08,.02),(-.45,1.08,.02),(-.45,1.03,.02)],.010,n=5)
    m.col(0xa8adb1); [ (m.box((.030,.22,.012),(x,1.20,-.352)),m.box((.05,.03,.016),(x,1.32,-.350))) for x in(-.62,-.44,-.26)]; m.surf('planks',0xb98d5c); m.box((.028,.20,.02),(.02,1.16,-.35)); m.col(0x55595c); m.box((.11,.045,.035),(.02,1.28,-.345),bevel=.008); m.col(0x7d8657); m.box((.42,.24,.30),(-.45,.42,.0),bevel=.012); m.col(0xc8261c); m.box((.22,.28,.16),(.35,.44,.02),bevel=.03); return m
@model
def fort_fire(): m=prop_campfire(); m.name='fort_fire'; return m
@model
def fort_planter():
    m=M('fort_planter'); r=rnd('fp'); m.surf('planks',0xb08a58); [m.box((2.0,.36,.06),(0,.18,z),bevel=.008) for z in(-.57,.57)]; m.surf('planks',0xa07a48); [m.box((.06,.36,1.10),(x,.18,0),bevel=.008) for x in(-.97,.97)]; m.surf('planks',DK); [m.box((.08,.40,.08),(x,.20,z),bevel=.008) for x in(-.93,.93) for z in(-.53,.53)]; m.col(0x4a3524); m.sheet(lambda u,v: (-.94+1.88*u,.30+.035*abs(math.sin(v*math.pi*3)),-.54+1.08*v),6,12)
    for i in range(7):
        for j in range(3):
            x,z=-.80+i*.265+r.uniform(-.03,.03),-.36+j*.36; k=j; m.col((0x4f8a3a,0x3f7a44,0x6a9a3a)[k],WIND); n=6 if k!=2 else 5; h=(.16,.13,.24)[k]
            for q in range(n): a=TAU*q/n+r.uniform(-.2,.2); V=[(0,0,0),(.045,h*.55,.01),(.0,h,.035+.05*(k!=2)),(-.045,h*.55,.01)]; V=[(x+vx*math.cos(a)+vz*math.sin(a)+.02*math.sin(a),.32+vy,z-vx*math.sin(a)+vz*math.cos(a)+.02*math.cos(a)) for vx,vy,vz in V]; plate2(m,V)
            if k==2 and (i%2)==0: m.col(0xc8301e); m.ball(.026,(x+.03,.40,z+.03),6,4)
    return m
@model
def fort_flag():
    m=M('fort_flag'); m.surf('bark',0x9a7a56); m.cyl(.045,4.0,(0,0,0),n=8,r1=.035); m.col(0xe0ad22); m.ball(.06,(0,4.02,0),8,6); m.part('cloth',(.04,3.5,0)); f=lambda u: .07*math.sin(u*5.5)*u; X=np.linspace(0,1,9)
    for y0,y1,c in((3.09,3.60,0x0b5d3f),(3.60,3.70,0xfbfaf2),(3.70,3.92,0x0b5d3f)): m.col(c,WIND); both(m,[[(.04+1.35*u,y0-.03*u,f(u)),(.04+1.35*u,y1-.03*u,f(u))] for u in X])
    m.col(0xf4b61f,WIND); st=lambda s: [(.46+.17*(1 if i%2==0 else .42)*math.sin(i*math.pi/5),3.34+.17*(1 if i%2==0 else .42)*math.cos(i*math.pi/5),f(.33)+s*.02) for i in range(10)]; m.mesh([(.46,3.34,f(.33)+.02)]+st(1),[(0,1+(i+1)%10,1+i) for i in range(10)],uv=[((0,0),)*3]*10); m.mesh([(.46,3.34,f(.33)-.02)]+st(-1),[(0,1+i,1+(i+1)%10) for i in range(10)],uv=[((0,0),)*3]*10); m.body(); m.surf('rubble',0xb8b0a0); r=rnd('ff'); [m.ball(.12,(.17*math.sin(a),.05,.17*math.cos(a)),7,4,(1,.7,1)) for a in np.linspace(0,TAU,7)[:-1]]; return m
# ---------------------------------------------------------------- bits and pieces
@model
def prop_drum():      # an oil drum (tint)
    m=M('prop_drum'); m.tint(0); m.lathe([(.28,0),(.295,.015),(.295,.28),(.308,.30),(.295,.32),(.295,.57),(.308,.59),(.295,.61),(.295,.865),(.285,.88)],18,caps=True); m.tint(0,.85); m.lathe([(.285,.88),(.272,.88),(.270,.862),(.001,.862)],18,caps=False); m.col(0x303030); m.cyl(.035,.02,(.14,.862,.10),n=8); m.cyl(.022,.02,(-.16,.862,-.08),n=8); m.meta['paint']=[dict(n='paint',c='#2a5a8a')]; return m
@model
def prop_boxes():      # cardboard boxes piled up by somebody in a hurry
    m=M('prop_boxes'); r=rnd('bx')
    for x,y,z,w,h,a in((-.26,0,.10,.52,.40,.1),(.28,0,-.12,.44,.34,-.3),(.24,0,.32,.36,.28,.5),(-.18,.40,.04,.44,.32,.35),(.24,.34,-.08,.34,.26,-.15)): m.push((x,y+h/2,z),(0,a,0)); m.col(tuple(np.array(rgb(0xc09a63))*r.uniform(.88,1.1))); m.box((w,h,w*.8),bevel=.010); m.col(0xe0cfa4); m.box((w*1.004,.004,.055),(0,h/2,0)); [m.box((.055,h*.30,.003),(0,h*.35,s*w*.4)) for s in()]; m.col(0x8a6a40); m.box((w*.30,h*.16,.004),(w*.14,-h*.12,w*.4+.001)); m.pop()
    return m
@model
def prop_tire(): m=M('prop_tire'); tire_(m,0,0,0); return m
@model
def prop_tire_planter():      # a painted tire with paper-bright flowers
    m=M('prop_tire_planter'); m.col(0xf2efe6); m.lathe([(.24,.03),(.34,0),(.40,.05),(.40,.17),(.34,.22),(.24,.21)],18,caps=False); m.col(0x5a4030); m.cyl(.25,.02,(0,.17,0),n=14); r=rnd('tp')
    for i in range(11): a=i*2.4; q=.05+(i%3)*.075; x,z=q*math.cos(a),q*math.sin(a); h=.40+r.uniform(-.05,.10); m.col(0x3f8a4a,WIND); m.tube([(x,.18,z),(x*1.5,h,z*1.5)],.007,n=3,caps=False); plate2(m,[(x,.20,z),(x+.05*math.cos(a+1),.29,z+.05*math.sin(a+1)),(x*1.3,.33,z*1.3)]); m.push((x*1.5,h,z*1.5),(-.9,math.pi/2-a,0)); flower(m,0,0,0,.055,(0xd23f86,0xf0a51e,0xd8372e,0xf4efe2)[i%4],5); m.pop()
    return m
@model
def prop_shrine():      # the small one in a front yard
    m=M('prop_shrine'); m.surf('rubble',0xd8cdb4); m.lathe([(.60,0),(.54,.28),(.50,.34)],14); P=[(.44*math.cos(a),.88+.44*math.sin(a)) for a in np.linspace(0,math.pi,13)]; P=[(.44,.34)]+P+[(-.44,.34)]; m.surf('stucco',0xf4efe2); both(m,[[(x*k,.34+(y-.34)*k,z) for x,y in P] for z,k in((.20,1.),(.22,1.05),(-.30,1.05))]); m.col(0x6ab0c8); plate2(m,[(x*.99,y,-.28) for x,y in P]); both(m,[[(x*.985,y-.004,z) for x,y in P] for z in(.19,-.28)]); m.push((0,.34,-.05),k=.86); m.col(0xe0ad22); m.lathe([(.12,0),(.13,.02),(.12,.05)],12); m.col(0xd8607a); m.lathe([(.10,.05),(.09,.30),(.06,.46),(.001,.50)],12,caps=False); m.col(0x1f7a78); both(m,[[(r_*math.sin(a),y,r_*math.cos(a)) for a in np.linspace(1.0,TAU-1.0,11)] for y,r_ in((.05,.125),(.30,.115),(.48,.075),(.60,.052),(.645,.02))]); m.col(0xc89068); m.ball(.040,(0,.545,.022),8,6,(.9,1.15,.9)); m.box((.045,.07,.03),(0,.36,.10),bevel=.01); m.pop()
    for i,x in enumerate((-.30,-.18,.20,.32)): m.col((0xc8261c,0xf4f2ea,0x2a62c8,0x3aa655)[i]); m.cyl(.030,.15,(x,.34,.12),n=8); m.col(0xffd070,NIGHT); m.ball(.012,(x,.505,.12),5,4,(1,1.7,1))
    for i in range(9): a=math.pi*i/8; flower(m,.47*math.cos(a),.88+.47*math.sin(a),.24,.07,FIESTA[i%7],5)
    return m
@model
def prop_chute():      # a parachute lying open over a drop
    m=M('prop_chute',40); r=rnd('ch'); n=12
    for i in range(n): a,b_=TAU*i/n,TAU*(i+1)/n; m.col(0xe2651c if i%2 else 0xf0ead8,WIND); T=np.linspace(0,1.35,6); both(m,[[(math.sin(t)*math.cos(q)*2.6,3.2+math.cos(t)*1.6,math.sin(t)*math.sin(q)*2.6) for q in(a,b_)] for t in T])
    m.col(0x9a9a92); [m.tube([(math.cos(a)*2.54,3.55,math.sin(a)*2.54),(0,1.2,0)],.010,n=3,caps=False) for a in np.linspace(0,TAU,13)[:-1]]; return m
@model
def prop_stage():      # a stage for a band: 7.2 x 4.8, a roof on towers
    m=M('prop_stage'); m.surf('planks',0x6a5a48); m.box((7.2,.10,4.8),(0,.95,0)); m.col(BLACK); [m.box((7.2,.90,.04),(0,.45,z)) for z in(2.38,)]; [m.box((.04,.90,4.8),(s*3.58,.45,0)) for s in(1,-1)]; m.col(0xa8adb1)
    for x in(-3.45,3.45):
        for z in(-2.25,2.25): [m.tube([(x+dx,.0,z+dz),(x+dx,4.9,z+dz)],.022,n=5) for dx in(-.13,.13) for dz in(-.13,.13)]; [m.tube([(x-.13,y,z-.13),(x+.13,y+.4,z-.13)],.010,n=4) for y in np.arange(.2,4.6,.4)]; [m.tube([(x+.13,y,z+.13),(x-.13,y+.4,z+.13)],.010,n=4) for y in np.arange(.2,4.6,.4)]
    for z in(-2.25,2.25): [m.tube([(-3.45,y,z),(3.45,y,z)],.022,n=5) for y in(4.6,4.9)]; [m.tube([(x,4.6 if i%2 else 4.9,z),(x+.46,4.9 if i%2 else 4.6,z)],.010,n=4) for i,x in enumerate(np.arange(-3.45,3.3,.46))]
    m.col(0x2a2c30); m.loft([[(-3.75,4.95,z),(0,5.75,z),(3.75,4.95,z),(3.75,4.89,z),(0,5.68,z),(-3.75,4.89,z)] for z in(-2.7,2.7)]); m.col(0x33363a); plate2(m,[(-3.5,1.0,-2.36),(3.5,1.0,-2.36),(3.5,4.9,-2.36),(0,5.7,-2.36),(-3.5,4.9,-2.36)])
    for i,x in enumerate(np.linspace(-2.7,2.7,7)): m.push((x,4.42,2.05),(.7,0,0)); m.col(BLACK); m.cyl(.12,.26,(0,-.13,0),r=(math.pi/2,0,0) if 0 else (0,0,0),n=10); m.pop(); m.col(FIESTA[i%6],NIGHT); m.push((x,4.30,2.15),(.7+math.pi,0,0)); m.cyl(.105,.01,(0,0,0),n=10); m.pop()
    m.col(0x1c1d20); [m.box((.72,1.0,.62),(s*3.05,1.5+q*1.0,1.85),bevel=.03) for s in(1,-1) for q in(0,1)]; m.col(0x3a3c40); [m.push((s*3.05,1.45+q*1.0,2.165),(math.pi/2,0,0)) and (m.lathe([(.28,0),(.24,-.03),(.08,-.09),(.001,-.08)],14,caps=False),m.pop()) for s in(1,-1) for q in(0,1)]; [m.box((.40,.10,.01),(s*3.05,1.88+q*1.0,2.166)) for s in(1,-1) for q in(0,1)]; m.surf('planks',0x6a5a48); [m.box((1.2,.06,.28),(-2.6,.22+i*.24,2.95-i*.26)) for i in range(4)]
    for i in range(17): t=i/16; m.col(FIESTA[i%7]); x=-3.5+7*t; y=.84-.10*math.sin(math.pi*((t*4)%1)); plate2(m,[(x-.19,y,2.41),(x+.19,y,2.41),(x+.19,y-.34,2.41),(x+.09,y-.26,2.41),(x,y-.34,2.41),(x-.09,y-.26,2.41),(x-.19,y-.34,2.41)])
    return m
@model
def prop_message_board():      # who is looking for whom
    m=M('prop_message_board'); r=rnd('mb'); m.surf('planks',0x9c7442); [m.box((.09,2.1,.09),(s*1.12,1.05,0),bevel=.01) for s in(1,-1)]; m.surf('planks',0xd2b07c); m.box((2.2,1.15,.05),(0,1.42,.0)); m.surf('planks',0x9c7442); [m.box((2.32,.07,.08),(0,y,.0),bevel=.01) for y in(.83,2.01)]; C=[0xf4f1e6,0xf4f1e6,0xf0e6c0,0xe6ecf0,0xf0d8d0,0xf6e27a]
    for i in range(30): x,y=r.uniform(-.96,.96),r.uniform(.98,1.88); w,h=r.choice(((.15,.20),(.20,.15),(.12,.16),(.10,.10))); m.push((x,y,.030+i*.0006),(0,0,r.uniform(-.2,.2))); m.col(r.choice(C)); m.box((w,h,.0008)); m.col(0x55534c); [m.box((w*.72*r.uniform(.6,1),.006,.0006),(-w*.05,h*.28-k*h*.16,.0007)) for k in range(4)]; m.col(r.choice((0xc8261c,0x2a62c8,0x3aa655))); m.cyl(.007,.008,(0,h*.42,0),r=(math.pi/2,0,0),n=6); m.pop()
    say_(m,'HAVE YOU SEEN',(0,1.945,.032),.085,0xb3202c,mx=1.6); return m
@model
def prop_luminaria():      # a paper bag with a candle in it
    m=M('prop_luminaria'); m.col(0xf0d8a0,NIGHT); m.box((.15,.20,.10),(0,.10,0)); m.col(0xd8b070); V=[(-.076,.20,.051),(.076,.20,.051),(.076,.27,.053),(-.076,.27,.053)]; plate2(m,V); plate2(m,[(x,y,-z) for x,y,z in V]); [plate2(m,[(s*.076,.20,.051),(s*.076,.20,-.051),(s*.078,.27,-.053),(s*.078,.27,.053)]) for s in(1,-1)]; m.col(0xffe2a0,NIGHT); m.ball(.018,(0,.23,0),6,4,(1,1.8,1)); return m
@model
def prop_xmas_tree():      # 4.4 m, for a plaza
    m=M('prop_xmas_tree',40); r=rnd('xt'); m.surf('bark',0x6a4a34); m.cyl(.10,.6,(0,0,0),n=8)
    for k in range(7): y=.45+k*.52; R0=1.35*(1-k/7.6); m.col(tuple(np.array(rgb(0x2a6038))*(1+.05*k))); n=16; m.loft([[(R0*(1 if i%2 else .80)*math.cos(TAU*i/n+k*.2),y-(.10 if i%2 else 0),R0*(1 if i%2 else .80)*math.sin(TAU*i/n+k*.2)) for i in range(n)],[(R0*.22*math.cos(TAU*i/n+k*.2),y+.78,R0*.22*math.sin(TAU*i/n+k*.2)) for i in range(n)]][::1])
    for i in range(64): t=i/64; y=.50+3.5*t; R0=1.30*(1-(y-.45)/.52/7.6)*.93; a=i*2.399; m.col((0xffd070,0xff6a5a,0x7ad0ff,0x8af090)[i%4],NIGHT); m.ball(.045,(R0*math.cos(a),y,R0*math.sin(a)),6,4)
    for i in range(26): t=i/26; y=.55+3.2*t; R0=1.32*(1-(y-.45)/.52/7.6)*.95; a=i*2.0+1; m.col((0xc8261c,0xe0ad22,0xd23f86,0x2a8fb3)[i%4]); m.ball(.085,(R0*math.cos(a),y-.06,R0*math.sin(a)),8,6)
    m.col(0xffe070,NIGHT); st=[(.26*(1 if i%2==0 else .42)*math.sin(i*math.pi/5),4.52+.26*(1 if i%2==0 else .42)*math.cos(i*math.pi/5)) for i in range(10)]; m.mesh([(0,4.52,.05)]+[(x,y,0) for x,y in st]+[(0,4.52,-.05)],[(0,1+(i+1)%10,1+i) for i in range(10)]+[(11,1+i,1+(i+1)%10) for i in range(10)]); return m
@model
def prop_wreath():
    m=M('prop_wreath',40); r=rnd('wr'); m.col(0x2f6b3c); m.tube([(.26*math.cos(a),.26*math.sin(a),0) for a in np.linspace(0,TAU,21)],.062,n=7,caps=False)
    for i in range(34): a=TAU*i/34; q=.26+r.uniform(-.05,.06); m.col(tuple(np.array(rgb(0x3a7a46))*r.uniform(.85,1.2))); plate2(m,[(q*math.cos(a),q*math.sin(a),.05),((q+.09)*math.cos(a+.18),(q+.09)*math.sin(a+.18),.08),(q*math.cos(a+.22),q*math.sin(a+.22),.05)])
    m.col(0xc8261c); [m.ball(.022,(.26*math.cos(a)+.02,.26*math.sin(a),.065),6,4) for a in np.linspace(.3,TAU+.3,10)[:-1]]; [m.push((s*.075,-.27,.07),(0,0,s*.35)) and (m.box((.13,.075,.03),bevel=.01),m.pop()) for s in(1,-1)]; m.box((.04,.06,.045),(0,-.27,.07),bevel=.01); [m.box((.05,.20,.010),(s*.045,-.39,.06),r=(0,0,s*.22)) for s in(1,-1)]; return m
def board_(n,w,h,y,c,rim,lines,ch=0xffffff,posts=True):
    m=M(n); (uchan(m,y+h/2,(0,0,-.02)) if posts==1 else [uchan(m,y+h/2,(s*w*.33,0,-.02)) for s in(1,-1)]) if posts else None; plate(m,w,h,(0,y,0),c,rim=rim); 
    for t,yy,hh in lines: say_(m,t,(0,y+yy,.004),hh,ch,mx=w*.86)
    return m
@model
def sign_evac(): return board_('sign_evac',.76,.62,2.0,0x24508a,0xf4f1e8,(('EVACUATION',.10,.10),('ROUTE',-.09,.12)),0xf4f1e8,1)
@model
def sign_checkpoint(): return board_('sign_checkpoint',1.5,.80,1.6,0xe2661c,0x1c1d20,(('CHECKPOINT',.14,.17),('LIGHTS OFF. STOP HERE',-.14,.095)),0x1c1d20,2)
@model
def sign_quarantine(): return board_('sign_quarantine',1.3,.95,1.55,0xf0c23a,0x1c1d20,(('QUARANTINE',.22,.15),('NO ENTRY',-.02,.15),('BY ORDER OF THE COUNTY',-.26,.065)),0x1c1d20,2)
@model
def sign_shelter(): return board_('sign_shelter',1.2,.70,1.6,0x1f6a45,0xf4f1e8,(('SHELTER',.10,.17),('FOOD  WATER  COTS',-.16,.08)),0xf4f1e8,2)
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL); T=0
    for n in want:
        try: m=ALL[n](); m.bake(rays=48,floor=0); m.save(); T+=m.tris()
        except Exception as e: import traceback; print('FAIL',n,e); traceback.print_exc(limit=3)
    print(len(want),'models',T,'triangles')
