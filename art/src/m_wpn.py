# Weapons, tools and carried things. python3 m_wpn.py [names]; node pack.mjs wpn
# Every one is modeled the way a hand holds it: the grip at 0, a blade or a club pointing up (+y) with its edge ahead (+z), a barrel pointing ahead (+z) with its top up.
# It is saved the way it lies about (base at y = 0): `hold` in the manifest says how to get back: { at, lie, tip, g2, mz, top, rail }.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from kit import *
from type import say
import re
ALL={}; INFO={}
def wpn(rest='flat',tip=None,g2=None,mz=None,paint=None,also=(),**k):
    def deco(fn): n=fn.__name__.rstrip('_'); ALL[n]=fn; INFO[n]=dict(rest=rest,tip=tip,g2=g2,mz=mz,paint=paint,also=also,**k); return fn
    return deco
# colours
BK=0x232428; POLY=0x2b2d31; GUN=0x3a3d43; STEEL=0x9aa2a8; BRIGHT=0xcfd6da; WORN=0x7d858a; WOOD=0xb98a52; WALNUT=0x6d4428; ASH=0xcfa56a; BRASS=0xc99a3c; RED=0xb3302a; YEL=0xe0a52a; ORANGE=0xe2661c; TAPE=0x33343a; RUST=0x8a5636; LEATHER=0x5a3a24
def steel(m,c=STEEL): return m.col(c,CHROME)
def grain(c,k=.10,f=1.,ax=1):      # wood: long soft streaks along the haft
    c=rgb(c); 
    def fn(P,N): q=np.array(P,float).copy(); q[:,ax]*=.10; v=nz(q,150.*f)*.8+nz(q,420.*f,(3,7,1))*.35; return np.clip(c*(1+k*v)[:,None],0,1)
    return fn
def wood(m,c=WOOD,k=.16): return m.col(grain(c,k))
def shaft(m,S,n=10,fx=1.,fz=1.,at=(0,0,0),**k):      # a haft through [(y, r)...], oval if asked
    R=[[(at[0]+r*fx*math.sin(TAU*j/n),at[1]+y,at[2]+r*fz*math.cos(TAU*j/n)) for j in range(n)] for y,r in S]; return m.loft(R,**k)
def wrap(m,y0,y1,r,c=TAPE,step=.017,fx=1.,fz=1.,n=10):      # tape or cord wound round a grip
    m.col(c); S=[]; y=y0; i=0
    while y<y1-1e-4: S+=[(y,r*1.0),(min(y+step*.82,y1),r*1.055)]; y+=step; i+=1
    S=[(y0,r*.96)]+S+[(y1,r*.96)]; shaft(m,S,n,fx,fz)
def wrapz(m,S,y0,y1,rx,rz,c=TAPE,step=.016,n=10):      # tape round a haft given as [(y, z, f)...]
    Y=[q[0] for q in S]; m.col(c); R=[]; y=y0
    at=lambda y,k:[(rx*np.interp(y,Y,[q[2] for q in S])*k*math.sin(TAU*j/n),y,np.interp(y,Y,[q[1] for q in S])+rz*np.interp(y,Y,[q[2] for q in S])*k*math.cos(TAU*j/n)) for j in range(n)]
    R.append(at(y0,1.02))
    while y<y1-1e-4: R+=[at(y,1.06),at(min(y+step*.82,y1),1.13)]; y+=step
    R.append(at(y1,1.02)); m.loft(R)
def blade(m,S,t,c=STEEL,e=BRIGHT,k=.40,both=False,back=None):      # S: [(y, back z, edge z[, thickness])...] up the blade; the ground edge is lighter
    def ring(a,q,w0,w1): y,zs,ze=a[:3]; T=(a[3] if len(a)>3 else 1.)*t/2; z0=lerp(zs,ze,q[0]); z1=lerp(zs,ze,q[1]); return [(T*w0,y,z0),(T*w1,y,z1),(-T*w1,y,z1),(-T*w0,y,z0)]
    if both: m.col(c,CHROME); m.loft([ring(a,(.5,1-k),1,.8) for a in S]); m.loft([ring(a,(k,.5),.8,1) for a in S]); m.col(e,CHROME); m.loft([ring(a,(1-k,1),.8,.03) for a in S]); m.loft([ring(a,(0,k),.03,.8) for a in S]); return
    m.col(c,CHROME); m.loft([ring(a,(0,1-k),1,.86) for a in S]); m.col(e,CHROME); m.loft([ring(a,(1-k,1),.86,.03) for a in S])
def rivets(m,L,r=.0045,c=BRIGHT,w=.011):      # through a handle, seen on both sides
    m.col(c,CHROME)
    for y,z in L: m.cyl(r,w*2,(-w,y,z),n=8,r=(0,0,-math.pi/2))
def bolt(m,at,r=.006,h=.004,ax=0,c=WORN,n=6):
    m.col(c); R=[(0,0,-math.pi/2),(0,0,0),(math.pi/2,0,0)][ax]; m.cyl(r,h,at,n=n,r=R)
def rough(m,parts,k=.004,f=26.):      # hammered, cast or worn: the skin is a little uneven
    for p in parts: 
        if p is not None: q=np.stack([nz(p.P,f,(i*9,2,5)) for i in range(3)],1); p.P=(p.P+q*k).astype(np.float32)

# ---------- blades ----------
@wpn(tip=.245)
def knife(m):      # a chef's knife
    m.col(BK); m.loft([[(x*w,y,z0+(z1-z0)*q) for x,q in((-1,.12),(-1,.88),(-.5,1),(.5,1),(1,.88),(1,.12),(.5,0),(-.5,0))] for y,w,z0,z1 in((-.078,.006,-.012,.012),(-.070,.0095,-.017,.020),(-.045,.0095,-.013,.017),(-.015,.0095,-.013,.013),(.030,.0095,-.014,.014),(.052,.0085,-.014,.015))]); steel(m,BRIGHT); m.box((.0165,.012,.031),(0,.057,.0005),bevel=.002); rivets(m,[(-.052,.002),(-.012,0),(.032,0)],w=.0105)
    blade(m,[(.062,-.0145,.0300),(.110,-.0145,.0285),(.160,-.0140,.0235),(.200,-.0125,.0155),(.228,-.0105,.0055,.8),(.246,-.0085,-.0075,.3)],.0034)
@wpn(tip=.255)
def hunting_knife(m):
    wrap(m,-.075,.040,.0140,LEATHER,.011,.80,1.05); m.col(BRASS,CHROME); m.box((.022,.009,.058),(0,.047,.003),bevel=.003); m.lathe([(.001,-.094),(.012,-.092),(.0145,-.084),(.012,-.075)],10); 
    blade(m,[(.052,-.0140,.0165),(.090,-.0140,.0175),(.150,-.0135,.0170),(.190,-.0100,.0140),(.222,-.0020,.0080,.8),(.250,.0050,.0056,.3)],.0052,0x8d959b); m.col(0x4b5157); [m.box((.0054,.006,.003),(0,.078+i*.010,-.0135)) for i in range(5)]
@wpn(tip=.56)
def machete(m):
    m.col(0x2a2b30); m.loft([[(x*w,y,z0+(z1-z0)*q) for x,q in((-1,.12),(-1,.88),(-.5,1),(.5,1),(1,.88),(1,.12),(.5,0),(-.5,0))] for y,w,z0,z1 in((-.098,.009,-.010,.034),(-.082,.0125,-.015,.026),(-.055,.0125,-.015,.016),(0,.0125,-.017,.017),(.045,.0125,-.017,.018),(.062,.011,-.018,.021))]); rivets(m,[(-.062,.002),(-.010,0),(.042,0)],.0052,w=.0135)
    blade(m,[(.060,-.021,.022),(.160,-.022,.027),(.300,-.023,.034),(.420,-.024,.041),(.490,-.026,.040),(.530,-.030,.026,.9),(.552,-.034,.004,.7),(.560,-.037,-.020,.4)],.0040,0x868e94)
@wpn(tip=.88,paint=[dict(n='grip',c='#3a2416')])
def sword(m):      # an officer's saber of 1836 with a brass knuckle bow, out of the museum
    m.col(grain(0x3a2416,.1)); m.loft([[(.0125*w*math.sin(a),y,z+.0165*w*math.cos(a)) for a in [TAU*j/10 for j in range(10)]] for y,z,w in((-.082,-.010,.86),(-.055,-.005,1.0),(-.020,0,1.06),(.030,0,1.0),(.056,0,.92))]); m.col(0xb8902e,CHROME)
    for i in range(9): y=-.066+i*.0135; m.tube([(.0145*math.sin(a),y+.004*math.sin(a*.5),-.004*(1 if y<-.03 else 0)+.0185*math.cos(a)) for a in [TAU*j/8 for j in range(9)]],.0009,n=4,caps=False)
    m.col(BRASS,CHROME); m.lathe([(.001,-.106),(.012,-.104),(.0165,-.095),(.015,-.084),(.011,-.079)],12,(0,0,-.012)); m.tube(spline([(0,.060,-.028),(0,.062,.018),(0,.056,.050),(0,.030,.064),(0,-.030,.062),(0,-.075,.040),(0,-.094,.004)],4),lambda t:.0062-.0022*math.sin(t*math.pi),n=7,sq=1.5); m.extrude([(x*.030,z*.044+.012) for x,z in[(math.cos(TAU*j/16),math.sin(TAU*j/16)) for j in range(16)]],.057,.063,bevel=.0015,axis='y'); m.ball(.0078,(0,.060,-.036),8,6)
    c=lambda y:-.085*((y-.07)/.81)**2; blade(m,[(y,c(y)-w*.5,c(y)+w*.5,q) for y,w,q in((.064,.029,1),(.20,.028,1),(.40,.026,.95),(.60,.024,.85),(.74,.022,.75),(.82,.017,.6),(.862,.009,.45),(.880,.001,.2))],.0055,0xaab2b8,0xe4e9ec,.36); m.col(0x747c82,CHROME); [m.tube([(s*.0024,y,c(y)-.004) for y in(.09,.20,.32,.44,.55)],.0018,n=4) for s in(1,-1)]
@wpn(tip=.40)
def cleaver(m):
    wood(m,WALNUT); shaft(m,[(-.075,.012),(-.066,.016),(-.02,.0145),(.045,.0145),(.056,.012)],8,.72,1.05); rivets(m,[(-.045,0),(.025,0)],w=.0115); blade(m,[(.058,-.016,.020),(.066,-.020,.066),(.150,-.022,.070),(.230,-.022,.068),(.236,-.020,.060)],.0052,0x8d959b,k=.22); m.col(0x202226); [m.cyl(.0075,.0062,(-.0031,.212,-.006),n=10,r=(0,0,-math.pi/2))]
# ---------- axes and hammers ----------
def axehead(m,y,w,h0,h1,c,back=.03,t=.026,edge=BRIGHT,painted=True):      # eye at y; w: how far the edge stands ahead; h0 h1: height at the eye and at the edge
    R=[]; Z=[(-back,.72,h0*.80,0),(-back*.5,1,h0*.94,0),(.012,1.0,h0,0),(.030,.86,h0*.96,0),(w*.55,.50,lerp(h0,h1,.42),-.004),(w*.80,.30,lerp(h0,h1,.78),-.008)]
    ring=lambda z,k,h,dy:[(t/2*k,y+dy-h*.5,z),(t/2*k,y+dy+h*.5,z),(-t/2*k,y+dy+h*.5,z),(-t/2*k,y+dy-h*.5,z)]
    m.tint(0,1.) if painted else m.col(c); a=m.loft([ring(*q) for q in Z],bevel=.0022); m.col(edge,CHROME); n=9; E=[]
    for q,z,k in((0,w*.80,.30),(1,w,.03)): E.append([(s*t/2*k,y-.008-.004*q+(j/(n-1)-.5)*lerp(lerp(h0,h1,.78),h1,q),z-(q*.18*w*(2*(j/(n-1))-1)**2*.6)) for s,J in((1,range(n)),(-1,range(n-1,-1,-1))) for j in J])
    m.loft(E); return a
@wpn(tip=.64,g2=[0,-.14,0],paint=[dict(n='head',c='#b3271f')],also=('fire_axe',))
def axe(m):      # a firefighter's axe: edge ahead, pick behind
    m.col(grain(0xd8b36a,.14)); m.loft([[(.0135*f*math.sin(a),y,z+.0195*f*math.cos(a)) for a in [TAU*j/10 for j in range(10)]] for y,z,f in((-.262,.006,1.06),(-.245,.010,1.18),(-.215,.008,1.0),(-.12,-.002,.94),(.10,0,.95),(.35,.003,.98),(.52,0,1.0),(.622,0,.94))]); m.tint(0,1.); axehead(m,.565,.128,.062,.118,RED,.026,.030)
    m.tint(0,.92); m.loft([[(s*t,.565+u*h+dy,z) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for z,t,h,dy in((-.020,.0135,.024,0),(-.055,.0115,.017,-.002),(-.095,.0075,.010,-.008))],bevel=.0015); steel(m,BRIGHT); m.loft([[(s*t,.565+u*h+dy,z) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for z,t,h,dy in((-.095,.0075,.010,-.008),(-.140,.0010,.0016,-.020))]); m.col(0x8a8f94); m.box((.010,.006,.026),(0,.624,0)); wrapz(m,((-.245,.010,1.18),(-.215,.008,1.0),(-.12,-.002,.94),(.10,0,.95)),-.225,-.085,.0135,.0195,0x2a2b30)
@wpn(tip=.29,paint=[dict(n='head',c='#3c4046')])
def hatchet(m):
    m.col(grain(ASH,.14)); m.loft([[(.0115*f*math.sin(a),y,z+.0165*f*math.cos(a)) for a in [TAU*j/10 for j in range(10)]] for y,z,f in((-.112,.012,1.0),(-.098,.014,1.18),(-.072,.008,1.0),(-.02,0,.96),(.08,0,.94),(.20,0,.98),(.272,0,.92))]); axehead(m,.236,.094,.044,.086,0x3c4046,.022,.024); wrapz(m,((-.098,.014,1.18),(-.072,.008,1.0),(-.02,0,.96),(.08,0,.94)),-.085,.045,.0115,.0165,0x7a2f26,.0145)
@wpn(tip=.245)
def hammer(m):      # a claw hammer
    m.col(grain(ASH,.14)); m.loft([[(.0105*f*math.sin(a),y,.0150*f*math.cos(a)) for a in [TAU*j/10 for j in range(10)]] for y,f in((-.105,1.0),(-.095,1.14),(-.03,1.08),(.06,.92),(.14,.84),(.215,.95))]); m.col(0x4a4f55,CHROME); m.box((.024,.034,.034),(0,.222,.002),bevel=.004); m.cyl(.0095,.026,(0,.224,.018),r=(math.pi/2,0,0),n=12); m.col(BRIGHT,CHROME); m.lathe([(.0125,0),(.0155,.004),(.0155,.020),(.0135,.024)],14,(0,.224,.042),(math.pi/2,0,0))
    m.col(0x555b61,CHROME); [m.loft([[(s*x0,y+h,z),(s*x1,y+h*.7,z),(s*x1,y-h*.7,z),(s*x0,y-h,z)] for x0,x1,y,h,z in((.0012,.0118,.224,.0120,-.012),(.0016,.0125,.226,.0085,-.032),(.0026,.0122,.220,.0055,-.052),(.0040,.0110,.206,.0025,-.070),(.0050,.0095,.196,.0006,-.078))]) for s in(1,-1)]
@wpn(tip=.64,g2=[0,-.15,0],paint=[dict(n='handle',c='#e0a52a')])
def sledge(m):
    m.tint(0,1.); shaft(m,[(-.275,.017),(-.262,.0205),(-.235,.0175),(.30,.0165),(.565,.0175)],12,.84,1.12); wrap(m,-.250,-.090,.0182,0x26272c,.018,.86,1.14); m.push((0,.602,0)); m.col(0x4b5055); m.extrude([(math.cos(a)*.036,math.sin(a)*.036) for a in [TAU*(j+.5)/8 for j in range(8)]],-.066,.066,bevel=.004); m.pop(); m.col(WORN,CHROME); [m.cyl(.0335,.014,(0,.602,s*.064),r=(s*math.pi/2,0,0),n=12,bevel=.004,r1=.030) for s in(1,-1)]; m.col(0x2c2e32); m.box((.030,.012,.046),(0,.566,0),bevel=.003)
# ---------- bars and pipes ----------
@wpn(tip=.42,paint=[dict(n='bar',c='#a62c26')])
def crowbar(m):
    path=spline([(0,-.205,-.010),(0,-.19,0),(0,-.10,0),(0,.10,0),(0,.30,0),(0,.372,.004),(0,.408,.030),(0,.410,.064),(0,.388,.088)],4); m.tint(0,1.); m.tube(path,.0108,n=6); steel(m,WORN); m.loft([[(s*w,.388-q*.030+u*h,.088+q*.022) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for q,w,h in((-.25,.0105,.0100),(.3,.0135,.0070),(1.0,.0165,.0012))]); m.loft([[(s*w,-.205-q*.052,-.010-q*.020+u*h) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for q,w,h in((-.2,.0105,.0100),(.35,.0130,.0070),(1.0,.0155,.0012))]); m.col(0x1d1e21); m.box((.003,.026,.0025),(0,.374,.104),r=(.9,0,0))
@wpn(tip=.62)
def pipe(m):      # a length of galvanized pipe with a coupling and an elbow
    m.col(0x7f888d,CHROME); shaft(m,[(-.135,.0168),(.56,.0168)],12); m.col(0x5d666c); [shaft(m,[(y,.0175),(y+.0022,.0186),(y+.0044,.0175)],12,caps=False) for y in(-.128,-.120,-.112)]; m.col(0x737c82,CHROME); shaft(m,[(.545,.0205),(.550,.0235),(.592,.0235),(.597,.0205)],12); m.tube(spline([(0,.590,0),(0,.612,.004),(0,.622,.022),(0,.622,.044)],3),.0205,n=12); shaft(m,[(-.012,0),(0,.0240),(.013,.0240),(.016,.020)],12) if 0 else m.cyl(.0242,.014,(0,.622,.040),r=(math.pi/2,0,0),n=12,bevel=.002); m.col(0x1a1b1e); m.cyl(.0165,.0008,(0,.622,.0542),r=(math.pi/2,0,0),n=12); m.cyl(.0130,.0008,(0,-.1355,0),n=10); wrap(m,-.100,.055,.0172,0x3a3b40,.020)
@wpn(tip=.47,paint=[dict(n='body',c='#b3302a')])
def wrench(m):      # a big adjustable pipe wrench: the kind the trackmen use
    m.tint(0,1.); m.loft([[(s*w,y,z+u*h) for s,u in((1,-.7),(1,.7),(.5,1),(-.5,1),(-1,.7),(-1,-.7),(-.5,-1),(.5,-1))] for y,z,w,h in((-.150,0,.0085,.0125),(-.140,0,.0105,.0165),(-.05,0,.0095,.0125),(.15,0,.0100,.0145),(.300,-.002,.0125,.0200),(.340,-.006,.0145,.0260))]); m.box((.034,.046,.062),(0,.362,.002),bevel=.005); steel(m,WORN); m.box((.0225,.075,.026),(0,.418,-.022),bevel=.003); m.box((.0225,.018,.055),(0,.452,-.004),bevel=.003); m.box((.0225,.014,.040),(0,.408,.018),bevel=.002); m.box((.0205,.050,.016),(0,.375,.020),bevel=.002); m.col(BRIGHT,CHROME); m.cyl(.0165,.017,(0,.366,.020),n=12); m.col(0x4b5157); [m.box((.0240,.0022,.0045),(0,.4425,-.024+i*.0085),r=(.5,0,0)) for i in range(5)]; [m.box((.0240,.0022,.0045),(0,.4155,.004+i*.0085),r=(-.5,0,0)) for i in range(4)]; m.col(0x1e1f23); m.cyl(.0065,.024,(-.012,-.118,0),r=(0,0,-math.pi/2),n=10)
@wpn(tip=.345)
def tireiron(m):      # the L-shaped one that comes with the car
    m.col(0x3c4147,CHROME); m.tube(spline([(0,-.160,0),(0,-.10,0),(0,.10,0),(0,.285,0),(0,.325,.014),(0,.332,.045)],4),.0088,n=8); m.lathe([(.0095,0),(.0150,.006),(.0150,.040),(.0125,.044),(.0095,.044),(.0095,.030)],10,(0,.332,.040),(math.pi/2,0,0)); m.loft([[(s*w,-.150-q*.048,u*h) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for q,w,h in((-.1,.0085,.0085),(.4,.0110,.0060),(1.0,.0135,.0012))])
@wpn(tip=.41,also=('nightstick',))
def baton(m):      # with a side handle
    m.col(0x26272c); shaft(m,[(-.150,.0125),(-.146,.0158),(.02,.0158),(.38,.0150),(.402,.0135),(.408,.008)],12); [shaft(m,[(y,.0158),(y+.003,.0172),(y+.006,.0158)],12,caps=False) for y in(-.135,-.115,-.095,-.075)]; m.push((0,.050,0),(math.pi/2,0,0)); shaft(m,[(.010,.0120),(.028,.0118),(.045,.0145),(.095,.0140),(.112,.0165),(.120,.0150)],10); m.pop(); m.col(0x3a3c42); shaft(m,[(.038,.0166),(.062,.0166)],12)
@wpn(tip=.50,g2=[0,-.17,0],paint=[dict(n='bar',c='#3b4046')])
def halligan(m):      # the firefighter's bar: a fork at one end, an adze and a pike at the other
    m.tint(0,1.); shaft(m,[(-.29,.0135),(-.27,.0150),(.42,.0150),(.44,.0165)],6); m.box((.040,.050,.044),(0,.462,0),bevel=.004); steel(m,WORN); m.loft([[(s*w,.462+dy+u*h,z) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for z,w,h,dy in((.018,.018,.018,0),(.055,.024,.010,.006),(.095,.030,.0045,.004),(.125,.032,.0008,-.006))]); m.loft([[(s*w,.468+dy+u*h,z) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for z,w,h,dy in((-.018,.012,.012,0),(-.070,.0095,.0095,-.002),(-.115,.0055,.0055,-.010),(-.146,.0005,.0008,-.022))]); [m.loft([[(s*(x+u*w),y,z+v*h) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))] for x,y,w,z,h in((.008,-.27,.0085,0,.0135),(.012,-.315,.0070,.004,.0085),(.0155,-.365,.0060,.012,.0045),(.0170,-.395,.0050,.018,.0010))]) for s in(1,-1)]; m.col(YEL); shaft(m,[(-.02,.0158),(.0,.0158)],6); shaft(m,[(.20,.0158),(.22,.0158)],6)
# ---------- sticks ----------
@wpn(tip=.735,g2=[0,-.092,0],paint=[dict(n='wood',c='#c9934f')])
def bat(m):
    m.col(grain(0xc9934f,.13)); shaft(m,[(.150,.0128),(.26,.0150),(.36,.0200),(.46,.0268),(.55,.0318),(.62,.0338),(.69,.0338),(.718,.0318),(.732,.0240),(.7365,.0120)],16); shaft(m,[(-.128,.0120),(-.1255,.0205),(-.1150,.0225),(-.1085,.0195),(-.1000,.0130)],16); wrap(m,-.102,.152,.0131,0x26272c,.0155,n=12); m.col(0x5a2f1c); [shaft(m,[(y,.0287+q),(y+.004,.0290+q)],16,caps=False) for y,q in((.485,.0006),(.496,.0012))]; m.col(0x2a2019); m.push((0,.585,.0335)); m.pop()
    m.push((0,.60,.0341),(0,0,-math.pi/2)); m.col(0x5a2f1c); say(m,'ALAMO CITY',(0,.002,0),.0105,'block'); say(m,'34',(0,-.013,0),.008,'block'); m.pop()
@wpn(tip=.735,g2=[0,-.092,0])
def nail_bat(m):
    bat(m); r=rnd('nails'); 
    for i in range(13):
        a=r.random()*TAU; y=.47+.225*(i/12); R=.031; d=(math.sin(a),r.uniform(-.25,.25),math.cos(a)); steel(m,WORN if i%3 else RUST); m.tube([(d[0]*.02,y,d[2]*.02),(d[0]*(R+.034),y+d[1]*.034,d[2]*(R+.034))],lambda t:.0030 if t<.8 else .0007,n=5); m.tube([(-d[0]*(R+.0005),y,-d[2]*(R+.0005)),(-d[0]*(R+.0035),y,-d[2]*(R+.0035))],.0050,n=6)
def wound(m,pts,r,n=8,c=WOOD,k=.13,**q): m.col(grain(c,k)); return m.tube(pts,r,n=n,**q)
@wpn(tip=.90,g2=[0,-.30,0])
def shovel(m):
    m.col(grain(0xc99a5c,.14)); shaft(m,[(-.375,.0140),(-.36,.0165),(-.20,.0158),(.20,.0158),(.50,.0165)],12); m.col(0x4c5258); shaft(m,[(.44,.0185),(.56,.0205),(.60,.0215)],10,.92,1.0); m.col(0x5e656b)
    def f(u,v): q=2*u-1; w=.104*(1-.02*v) if v<.62 else .104*math.sqrt(max(0,1-((v-.62)/.38)**2))*.98+.001; y=.605+.292*v; return (.020*(q*q)*(1-.35*v)-.016*math.sin(v*math.pi)*.6+.004,y,q*w)
    a=m.sheet(f,10,9,two=True); steel(m,WORN)
    def g(u,v): q=2*u-1; vv=lerp(.86,1.012,v); w=.104*math.sqrt(max(0,1-(min(vv,.9995)-.62)**2/.38**2))*.98+.001; y=.605+.292*vv; return (.020*(q*q)*(1-.35*vv)-.016*math.sin(min(vv,1)*math.pi)*.6+.004+.0008,y,q*w)
    m.sheet(g,8,2); m.sheet(lambda u,v:(lambda p:(p[0]-.0016,p[1],p[2]))(g(u,v)),8,2,flip=True) if 0 else None
    m.col(0x4c5258); [m.tube([(.0245,.603,s*.020),(.0245,.604,s*.060),(.0235,.606,s*.104)],.0055,n=6) for s in(1,-1)]; m.col(0x8a6a44); rough(m,[],0)
@wpn(tip=.97,g2=[0,.30,0])
def pitchfork(m):
    m.col(grain(0xc99a5c,.14)); shaft(m,[(-.60,.0135),(-.585,.0160),(-.2,.0155),(.3,.0155),(.62,.0165)],12); m.col(0x3f454a); shaft(m,[(.55,.0180),(.655,.0185),(.68,.0140)],10); m.tube([(0,.672,-.095),(.002,.682,-.060),(0,.684,0),(.002,.682,.060),(0,.672,.095)],.0080,n=7); steel(m,WORN); [m.tube(spline([(0,.676,z),(-.010,.76,z*1.04),(-.010,.87,z*1.06),(.012,.968,z*1.02)],4),lambda t:.0062*(1-.72*max(0,t-.45)/.55),n=6) for z in(-.095,-.032,.032,.095)]
@wpn(tip=1.09,g2=[0,.42,0])
def spear(m):      # a broomstick, a kitchen knife and a lot of tape
    m.col(grain(0xb0774a,.13)); shaft(m,[(-.755,.0115),(-.745,.0140),(-.2,.0140),(.4,.0138),(.88,.0132)],12); m.col(0x3f7f5a); shaft(m,[(-.757,.0145),(-.690,.0143)],12); wrap(m,.775,.900,.0165,0x9a9fa2,.0135,1.1,1.12); m.col(0xc9c4b4); shaft(m,[(.30,.0146),(.33,.0152),(.36,.0146)],12); m.tube([(.013,.345,.004),(.020,.310,.008),(.017,.270,.010)],.0022,n=4); blade(m,[(.875,-.0140,.0190),(.930,-.0140,.0225),(.985,-.0135,.0195),(1.040,-.0110,.0110,.9),(1.072,-.0080,.0010,.7),(1.090,-.0060,-.0050,.3)],.0044)
@wpn(tip=1.17,g2=[0,.46,0],paint=[dict(n='pole',c='#d8c9a0')])
def boathook(m):
    m.tint(0,1.); shaft(m,[(-.83,.0150),(-.82,.0175),(-.2,.0175),(.6,.0165),(1.0,.0158)],12); m.col(0x2f5f9a); [shaft(m,[(y,.0181),(y+.05,.0181)],12,caps=False) for y in(-.76,.78)]; m.col(BRASS,CHROME); shaft(m,[(.975,.0180),(1.05,.0170),(1.075,.0120)],10); m.tube([(0,1.065,0),(0,1.12,0),(0,1.172,0)],lambda t:.0100*(1-.75*t),n=8); m.tube(spline([(0,1.065,.004),(0,1.085,.036),(0,1.072,.066),(0,1.030,.072),(0,1.004,.066)],4),lambda t:.0085*(1-.45*t),n=8); m.ball(.0062,(0,1.002,.066),8,6)
@wpn(tip=1.24,g2=[0,.34,0],paint=[dict(n='pole',c='#6d4428')])
def flagpole(m):      # the flag of Texas on a parade pole, hanging
    m.col(grain(0x6d4428,.12)); shaft(m,[(-.65,.0140),(-.64,.0160),(.2,.0150),(1.08,.0128)],12); m.col(BRASS,CHROME); m.ball(.022,(0,1.095,0),12,8,(1,.7,1)); m.lathe([(.010,0),(.018,.012),(.010,.028)],10,(0,1.105,0)); P=[]; 
    for j in range(10): a=TAU*j/10+math.pi/2; q=.052 if j%2==0 else .021; P.append((math.cos(a)*q,math.sin(a)*q))
    m.push((0,1.178,0),(0,math.pi/2,0)); m.extrude(P,-.005,.005,bevel=.0015); m.pop()
    W=.62; H=.40; top=1.045
    def cloth(u,v): z=.016+u*W*.62; d=u*u*.20; s=.020*math.sin(u*9+v*1.4)*min(1,u*4); return (s+.010*math.sin(v*5+u*6)*u,top-v*H-d,z)
    def bit(u0,u1,v0,v1,c,nu,nv): m.col(c,WIND); m.sheet(lambda u,v:cloth(lerp(u0,u1,u),lerp(v0,v1,v)),nu,nv,two=True)
    bit(0,.33,0,1,0x1f3a7a,4,5); bit(.33,1,0,.5,0xf0ece2,8,3); bit(.33,1,.5,1,0xb3262c,8,3); m.col(0xf0ece2,WIND); S=[(.165+math.cos(TAU*j/10-math.pi/2)*(.105 if j%2==0 else .042)*(H/W)*1.5,.5+math.sin(TAU*j/10-math.pi/2)*(.105 if j%2==0 else .042)*1.55) for j in range(10)]
    for s in(1,-1): V=[tuple(np.array(cloth(*p_))+np.array([s*.0022,0,0])) for p_ in S]+[tuple(np.array(cloth(.165,.5))+np.array([s*.0022,0,0]))]; F=[(j,(j+1)%10,10) for j in range(10)]; m.mesh(V,F if s<0 else [f[::-1] for f in F],uv=[((0,0),(1,0),(1,1))]*10)
@wpn(tip=.955,g2=[0,.30,0])
def catchpole(m):      # an animal catcher's noose on a pole
    m.col(0xc2c8cb,CHROME); shaft(m,[(-.62,.0128),(.735,.0128)],12); m.col(0x26272c); shaft(m,[(-.655,.0125),(-.645,.0165),(-.42,.0160),(-.41,.0130)],12); shaft(m,[(.18,.0135),(.19,.0162),(.40,.0162),(.41,.0135)],12); m.col(YEL); shaft(m,[(.725,.0142),(.765,.0150),(.775,.0110)],12); m.col(0x2c2e33); m.tube([(0,.860+.110*math.sin(a),.110*math.cos(a)) for a in [-math.pi/2+TAU*j/20 for j in range(21)]],.0042,n=6,caps=False); m.ball(.012,(0,.762,0),8,6); m.tube([(0,-.655,0),(.010,-.70,.02),(0,-.725,.05),(-.008,-.70,.07)],.0038,n=5)
@wpn(tip=.935,g2=[0,-.088,0])
def golf(m):      # a driver
    m.col(0x26272c); shaft(m,[(-.150,.0090),(-.146,.0136),(.10,.0118),(.135,.0102)],10); m.col(0x9d2f28); [shaft(m,[(y,.0132-(.0016*(y+.14)/.24)),(y+.003,.0139-(.0016*(y+.14)/.24)),(y+.006,.0132-(.0016*(y+.14)/.24))],10,caps=False) for y in(-.12,-.09,-.06,-.03,0,.03,.06)]; m.col(BRIGHT,CHROME); shaft(m,[(.13,.0066),(.86,.0048)],8); m.col(0x1c1d20); shaft(m,[(.85,.0062),(.895,.0072)],8); m.col(0x2b2f38,CHROME); m.push((-.006,.915,.040),(.12,0,0)); m.ball(.050,(0,0,0),14,8,(.86,.56,1.06)); m.pop(); m.col(0xb6bcc1); m.box((.004,.031,.062),(.0365,.912,.040),bevel=.0012); m.col(0x5d646a); [m.box((.0046,.0012,.050),(.0368,.904+i*.005,.040)) for i in range(4)]
@wpn(tip=.80,g2=[0,-.088,0])
def putter(m):      # the executive one: brass and walnut
    m.col(grain(0x5a3620,.10)); shaft(m,[(-.150,.0100),(-.145,.0142),(.12,.0120),(.135,.0100)],10,.9,1.05); m.col(BRASS,CHROME); shaft(m,[(-.153,.0110),(-.148,.0146)],10); shaft(m,[(.130,.0106),(.145,.0106)],10); m.col(BRIGHT,CHROME); shaft(m,[(.14,.0064),(.755,.0050)],8); m.col(BRASS,CHROME); m.box((.026,.026,.112),(0,.772,.036),bevel=.004); m.col(grain(0x5a3620,.10)); m.box((.020,.004,.080),(0,.7865,.036),bevel=.001); m.col(0xf0ece2); m.box((.003,.0008,.040),(0,.789,.036))
@wpn(tip=.33,paint=[dict(n='light',c='#ff7a20')],pair=True)
def wands(m):      # what the ramp crew waves an airplane in with; it glows
    m.col(0x26272c); shaft(m,[(-.105,.0130),(-.100,.0165),(.030,.0165),(.040,.0190)],12); m.col(0x3b3d43); [shaft(m,[(y,.0165),(y+.003,.0176),(y+.006,.0165)],12,caps=False) for y in(-.085,-.068,-.051,-.034)]; m.col(0xff7a20,SIGN); shaft(m,[(.040,.0205),(.060,.0215),(.300,.0165),(.322,.0125),(.328,.004)],12); m.col(0xc9541a); [shaft(m,[(y,.0212-.0185*(y-.06)*.98/.9),(y+.004,.0220-.0185*(y-.06)*.98/.9),(y+.008,.0212-.0185*(y-.06)*.98/.9)],12,caps=False) for y in(.11,.17,.23)]
@wpn(tip=.70)
def marm(m):      # a mannequin's arm
    m.col(0xe3c5a6); shaft(m,[(-.090,.0290),(-.050,.0315),(.02,.0355),(.12,.0400),(.20,.0425),(.26,.0400),(.32,.0375),(.40,.0350),(.50,.0265),(.555,.0225),(.572,.0240)],14,.92,1.0); m.col(0xb7bdc1,CHROME); shaft(m,[(-.110,.0110),(-.092,.0110)],10); shaft(m,[(-.096,.0300),(-.090,.0305)],14); shaft(m,[(.264,.0405),(.270,.0405)],14); m.col(0xe3c5a6); m.loft([[(x*w,y,z0+q*h) for x,q in((-1,-.7),(-1,.7),(-.5,1),(.5,1),(1,.7),(1,-.7),(.5,-1),(-.5,-1))] for y,w,h,z0 in((.565,.0180,.0220,0),(.590,.0175,.0320,.002),(.625,.0160,.0370,.002),(.645,.0120,.0360,.002))]); [m.tube(spline([(0,.636,z),(.002,.668,z*1.04),(.008,.700+q,z*1.05),(.017,.722+q,z*1.02)],3),lambda t:.0092*(1-.32*t),n=8) for z,q in((-.026,-.012),(-.008,0),(.010,.002),(.028,-.006))]; m.tube(spline([(0,.590,.030),(.006,.616,.050),(.014,.644,.054),(.018,.662,.050)],3),lambda t:.0100*(1-.3*t),n=8); m.col(0x9c7f63); [shaft(m,[(y,r),(y+.001,r+.0004),(y+.002,r)],14,.92,1.,caps=False) for y,r in((.571,.0245),)]
@wpn(tip=.385)
def skillet(m):
    cast=lambda c:c; m.col(0x2a2b2e); m.loft([[(s*w,y,u*h) for s,u in((1,-.6),(1,.6),(.6,1),(-.6,1),(-1,.6),(-1,-.6),(-.6,-1),(.6,-1))] for y,w,h in((-.092,.0060,.0070),(-.086,.0085,.0135),(-.02,.0080,.0125),(.05,.0075,.0110),(.090,.0100,.0170),(.108,.0130,.0260))]); m.col(0x18191b); m.box((.0180,.024,.0090),(0,-.070,0),bevel=.003); m.col(0x303236)
    R=[(.001,-.020),(.112,-.020),(.121,-.014),(.133,.024),(.134,.027),(.129,.028),(.118,-.008),(.109,-.013),(.001,-.013)]; m.push((0,.236,0),(0,0,-math.pi/2)); m.lathe(R,24,caps=False); m.pop(); m.col(0x2a2b2e); m.box((.012,.022,.036),(.010,.374,0),bevel=.005)
@wpn(tip=.36)
def comal(m):
    m.col(0x26272a); m.loft([[(s*w,y,u*h) for s,u in((1,-.6),(1,.6),(.6,1),(-.6,1),(-1,.6),(-1,-.6),(-.6,-1),(.6,-1))] for y,w,h in((-.086,.0055,.0070),(-.080,.0075,.0130),(-.01,.0070,.0120),(.070,.0075,.0135),(.098,.0085,.0220))]); m.col(0x17181a); m.box((.0160,.020,.0085),(0,-.064,0),bevel=.003); m.push((0,.228,0),(0,0,-math.pi/2)); m.col(0x2c2d31); m.lathe([(.001,-.009),(.128,-.009),(.136,-.004),(.138,.006),(.133,.007),(.128,.000),(.001,-.001)],26,caps=False); m.col(0x3a3330); m.lathe([(.001,.0002),(.066,.0002),(.088,.00015)],18,caps=False); m.pop()
@wpn(tip=-.78,g2=[0,.36,0])
def ivstand(m):      # held like a lance: the wheels do the work
    steel(m,BRIGHT); shaft(m,[(-.70,.0135),(.05,.0135)],10); shaft(m,[(.03,.0098),(.86,.0098)],10); m.col(0x26272c); shaft(m,[(.02,.0165),(.045,.0180),(.055,.0130)],10); m.box((.014,.018,.030),(0,.032,.024),bevel=.003); steel(m,BRIGHT); [m.tube(spline([(0,.852,0),(0,.878,s*.040),(0,.872,s*.086),(0,.848,s*.100),(0,.846,s*.082)],3),.0036,n=6) for s in(1,-1)]; [m.tube(spline([(0,.852,0),(s*.040,.878,0),(s*.086,.872,0),(s*.100,.848,0),(s*.082,.846,0)],3),.0036,n=6) for s in(1,-1)]
    for i in range(5):
        a=TAU*i/5; d=(math.sin(a),math.cos(a)); m.col(0xb9bfc3,CHROME); m.tube([(0,-.690,0),(d[0]*.10,-.712,d[1]*.10),(d[0]*.225,-.728,d[1]*.225)],.0095,n=6,sq=.8); m.col(0x26272c); m.cyl(.0245,.017,(d[0]*.228-d[1]*.0085,-.755,d[1]*.228+d[0]*.0085),n=12,r=(0,a,-math.pi/2) if 0 else (0,a,-math.pi/2)); m.col(0x8d9498); m.cyl(.010,.019,(d[0]*.228-d[1]*.0095,-.755,d[1]*.228+d[0]*.0095),n=8,r=(0,a,-math.pi/2))
    m.col(0x26272c); shaft(m,[(-.705,.0230),(-.675,.0230),(-.665,.0160)],12)
@wpn(tip=.70,g2=[0,.225,.120],paint=[dict(n='body',c='#d8641e')])
def chainsaw(m):
    m.tint(0,1.); m.box((.118,.190,.150),(0,.075,.030),bevel=.022,segs=2); m.box((.100,.060,.090),(0,.185,.022),bevel=.016); m.col(BK); m.tube(spline([(0,.165,-.050),(0,.155,-.090),(0,.090,-.112),(0,0,-.108),(0,-.060,-.080),(0,-.070,-.030)],4),.0135,n=8,sq=1.1); m.box((.030,.022,.070),(0,.010,-.075),bevel=.005); m.tube(spline([(-.070,.020,.080),(-.082,.110,.105),(-.076,.190,.120),(-.030,.222,.126),(.040,.222,.126),(.078,.180,.110),(.076,.100,.080)],4),.0110,n=8); m.box((.080,.070,.008),(-.002,.232,.080),bevel=.003,r=(.25,0,0)); m.col(0x3a3d43); m.box((.030,.090,.095),(.062,.135,.030),bevel=.008); [m.box((.004,.006,.072),(.078,.100+i*.012,.030)) for i in range(6)]; m.cyl(.020,.012,(-.060,.060,.050),r=(0,0,math.pi/2),n=12); m.cyl(.014,.014,(-.060,.120,-.010),r=(0,0,math.pi/2),n=10); m.col(0xe8e4d8); m.box((.002,.050,.090),(-.0598,.090,.030)); m.push((-.0610,.090,.030),(0,-math.pi/2,0)); m.push(r=(0,0,math.pi/2)); m.col(0x26272c); say(m,'BRAVO 18',(0,-.006,0),.016,'block'); m.pop(); m.pop()
    m.push((.030,.170,.035)); m.col(0xb9c0c5,CHROME); O=[(.0,-.034),(.0,.034),(.42,.030),(.462,.022),(.488,.008),(.488,-.008),(.462,-.022),(.42,-.030)]; p=m.extrude([(z,y) for y,z in O],-.0025,.0025,axis='x') if 0 else m.loft([[(s*.0024,y,z) for y,z in O] for s in(1,-1)]); m.col(0x33363b); Q=[(.0,-.034),(.0,.034),(.42,.030),(.462,.022),(.488,.008),(.488,-.008),(.462,-.022),(.42,-.030)]; path=[]; 
    for i in range(len(Q)): a,b=Q[i],Q[(i+1)%len(Q)]; path+= [(0,a[0],a[1])]
    m.tube(path+[path[0]],.0052,n=5,caps=False,sq=1.2); m.col(BRIGHT,CHROME); L=[]; 
    for (y0,z0),(y1,z1) in zip(Q[1:],Q[2:]+[Q[0]]):
        d=math.hypot(y1-y0,z1-z0); n=max(1,int(d/.020)); 
        for i in range(n): t=(i+.5)/n; y=lerp(y0,y1,t); z=lerp(z0,z1,t); ny,nz_=(z1-z0)/d,-(y1-y0)/d; m.box((.0085,.0085,.0060),(0,y-ny*.0070,z-nz_*.0070),r=(math.atan2(z1-z0,y1-y0),0,0))
    m.pop()
@wpn(tip=.05)
def brass_knuckles(m):
    m.col(BRASS,CHROME); [m.tube([(0,.030+.0125*math.sin(a),z+.0125*math.cos(a)) for a in [TAU*j/12 for j in range(13)]],.0045,n=6,caps=False) for z in(-.034,-.0115,.0115,.034)]; m.tube(spline([(0,.018,-.044),(0,-.004,-.040),(0,-.012,0),(0,-.004,.040),(0,.018,.044)],4),.0065,n=8); [m.box((.010,.020,.010),(0,.008,z),bevel=.002) for z in(-.022,0,.022)]
@wpn(tip=.03,rest='stand')
def brick(m):
    m.col(lambda P,N:np.clip(rgb(0xa8553c)*(1+.16*nz(P,60.))[:,None],0,1)); q=m.box((.092,.057,.194),(0,0,0),bevel=.004); m.col(0x7c3b2a); [m.cyl(.012,.0008,(0,.0286,z),n=10) for z in(-.055,0,.055)]
# ---------- guns: all made up, none a real maker's; parts that move by themselves: slide, mag, pump, bolt, cylinder, lever, barrels, trigger ----------
def gm(m,k=1.): return m.tint(0,k)      # the metal: it takes a finish of your choosing (paint 0)
def st(m,k=1.): return m.tint(1,k)      # stock and grip (paint 1)
METAL=lambda c='#35383e':dict(n='metal',c=c)
def rod(m,z0,z1,r,y=0,x=0,n=10,r1=None,**k): return m.cyl(r,z1-z0,(x,y,z0),r1=r1,n=n,r=(math.pi/2,0,0),**k)
def bore(m,z,r,y=0,x=0,n=10): m.col(0x0e0f11); m.cyl(r,.0006,(x,y,z),n=n,r=(math.pi/2,0,0))
def side(m,O,w,bevel=0,x=0,**k):      # an outline seen from the side, [(z, y)...], given a width
    return m.extrude([(z,y) for z,y in O],x-w/2,x+w/2,bevel=bevel,axis='x',**k) if 0 else m.mesh([(x-w/2,y,z) for z,y in O]+[(x+w/2,y,z) for z,y in O],[(i,(i+1)%len(O),(i+1)%len(O)+len(O),i+len(O)) for i in range(len(O))]+[tuple(range(len(O)))[::-1],tuple(range(len(O),2*len(O)))],bevel=bevel,**k)
def guard(m,z0,z1,y0,y1,r=.0032,w=1.5): m.tube(spline([(0,y1,z0),(0,y0+.004,z0+.003),(0,y0,(z0+z1)/2),(0,y0+.006,z1-.003),(0,y1,z1)],4),r,n=6,sq=w,caps=False)
def trigger(m,z,y,c=0x1a1b1e): m.part('trigger',(0,y,z)); m.col(c); m.tube([(0,y,z),(0,y-.010,z+.003),(0,y-.020,z+.001),(0,y-.026,z+.005)],lambda t:.0030*(1-.3*t),n=5); m.body()
def grips(m,y0,y1,z0,z1,w,n=6,c=0x1a1b1e): m.col(c); [m.box((w,.0028,abs(z1-z0)),(0,lerp(y0,y1,(i+.5)/n),(z0+z1)/2)) for i in range(n)]
def dot(m,at,c=0xf0ece2,r=.0014): m.col(c,SHINE); m.cyl(r,.0006,at,n=6,r=(-math.pi/2,0,0))
@wpn('up',mz=[0,.0345,.124],top=[0,.0625,.03],rail=[0,.012,.105],paint=[METAL(),dict(n='frame',c='#26282c')])
def pistol(m):
    st(m); side(m,[(-.052,.016),(.112,.016),(.112,-.001),(.066,-.004),(.028,-.006),(.017,-.018),(.006,-.075),(.0,-.092),(-.046,-.090),(-.044,-.078),(-.033,-.030),(-.036,-.008),(-.058,.004)],.0255,bevel=.0035); guard(m,.018,.063,-.034,-.004); grips(m,-.075,-.022,-.030,-.004,.0272,6); m.col(0x1d1e22); m.box((.0270,.010,.050),(0,-.0925,-.0225),bevel=.002); trigger(m,.036,-.004)
    m.part('slide',(0,.03,0)); gm(m); side(m,[(-.062,.017),(.118,.017),(.118,.043),(.112,.0475),(-.056,.0475),(-.062,.040)],.0250,bevel=.0030); m.col(0x1f2125); [m.box((.0256,.018,.0022),(0,.0325,-.054+i*.0052)) for i in range(6)]; m.box((.0022,.010,.036),(.0121,.0395,.012)); m.box((.004,.0065,.006),(0,.0500,.106),bevel=.001); [m.box((.0045,.0070,.007),(s*.0052,.0503,-.050),bevel=.001) for s in(1,-1)]; dot(m,(0,.0510,.1028)); [dot(m,(s*.0052,.0510,-.0537)) for s in(1,-1)]; m.col(0x51565c,CHROME); rod(m,.112,.1225,.0072,.0345); m.body(); bore(m,.1226,.0044,.0345); m.col(0x35383e); m.box((.0270,.0035,.014),(0,.006,.004)); m.box((.0275,.006,.006),(0,.004,.060),bevel=.001)
    m.part('mag',(0,-.09,-.022)); m.col(0x1d1e22); m.box((.0250,.0065,.047),(0,-.1005,-.0225),bevel=.002); m.body()
@wpn('up',mz=[0,.046,.215],top=[0,.058,.0],paint=[METAL('#8d959b'),dict(n='grip',c='#6d4428')])
def revolver(m):
    m.col(0x6d4428); st(m); m.loft([[(.0145*w*math.sin(a),y,z+.0205*d*math.cos(a)) for a in [TAU*j/10 for j in range(10)]] for y,z,w,d in((-.098,-.050,1.0,1.02),(-.090,-.049,1.16,1.12),(-.060,-.037,1.0,.96),(-.030,-.027,.92,.84),(-.004,-.030,.86,.86),(.008,-.032,.62,.72))]); gm(m); side(m,[(-.050,.006),(-.040,.040),(-.030,.052),(.074,.052),(.074,.006),(.050,-.004),(.010,-.007),(-.012,-.020),(-.030,-.010)],.0165,bevel=.0025); guard(m,.004,.052,-.036,-.004); trigger(m,.026,-.004); gm(m); rod(m,.070,.215,.0102,.0405,n=12,r1=.0095); side(m,[(.070,.050),(.212,.0505),(.212,.0545),(.070,.0555)],.0070,bevel=.001); rod(m,.074,.150,.0064,.0205,n=8); m.col(0xc8431c); side(m,[(.186,.0545),(.206,.0545),(.206,.0645)],.0028); bore(m,.2152,.0048,.0405)
    m.part('cylinder',(0,.026,.03)); gm(m,1.06); m.loft([[(.0225*(1-.12*max(0,math.cos(6*a))*f)*math.cos(a),.026+.0225*(1-.12*max(0,math.cos(6*a))*f)*math.sin(a),z) for a in [TAU*j/24 for j in range(24)]] for z,f in((.008,0),(.022,0),(.026,1),(.058,1))]); m.col(BRASS,CHROME); [m.cyl(.0052,.0010,(math.cos(TAU*(i+.5)/6)*.0142,.026+math.sin(TAU*(i+.5)/6)*.0142,.0072),n=8,r=(math.pi/2,0,0)) for i in range(6)]; m.body(); gm(m); m.part('hammer',(0,.030,-.036)); m.tube([(0,.030,-.036),(0,.050,-.044),(0,.060,-.054)],lambda t:.0050*(1-.3*t),n=6); m.body()
@wpn('up',mz=[0,.042,.335],g2=[0,-.022,.20],top=[0,.078,.04],rail=[0,.0,.20],paint=[METAL('#2c2f34'),dict(n='frame',c='#222428')])
def smg(m):
    gm(m); side(m,[(-.085,.010),(.150,.010),(.150,.062),(-.075,.064),(-.085,.052)],.044,bevel=.006); m.col(0x1f2125); [m.box((.046,.004,.024),(0,.022+i*.010,-.060)) for i in range(3)]; side(m,[(.150,.006),(.252,.010),(.252,.052),(.150,.058)],.040,bevel=.006); st(m); [m.box((.0425,.004,.080),(0,.018+i*.011,.200)) for i in range(3)]; gm(m); rod(m,.250,.335,.0095,.035,n=12); rod(m,.300,.335,.0130,.035,n=12,bevel=.002); bore(m,.3352,.0062,.035)
    st(m); side(m,[(-.040,.012),(.004,.012),(.004,-.010),(-.004,-.080),(-.012,-.096),(-.052,-.092),(-.046,-.070),(-.034,-.016)],.028,bevel=.005); grips(m,-.078,-.018,-.036,-.006,.0296,6); guard(m,.004,.060,-.028,.010); trigger(m,.030,.008); m.part('mag',(0,.0,.085)); m.col(0x1c1d21); m.loft([[(s*.0125,y,z+u*.019) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for y,z in((.012,.084),(-.060,.086),(-.120,.096),(-.165,.112))],bevel=.002); m.box((.030,.010,.046),(0,-.168,.113),bevel=.002); m.body(); gm(m); m.box((.034,.034,.050),(0,-.004,.085),bevel=.004)
    m.col(0x4b5157,CHROME); [m.tube([(s*.016,.045,-.080),(s*.016,.043,-.250)],.0045,n=6) for s in(1,-1)]; m.col(BK); m.box((.044,.105,.018),(0,.010,-.256),bevel=.005); m.col(0x1f2125); m.box((.024,.012,.150),(0,.0685,.030),bevel=.002); [m.box((.0245,.005,.005),(0,.0745,-.030+i*.012)) for i in range(11)]; m.tube([(0,.076+.011*math.sin(a),.140+0*a+.0*math.cos(a)) if 0 else (.010*math.cos(a),.088+.010*math.sin(a),.135) for a in [TAU*j/12 for j in range(13)]],.0022,n=5,caps=False); m.box((.004,.012,.004),(0,.086,-.030)); m.part('bolt',(0,.05,.02)); m.col(0x6a7178); m.box((.016,.010,.014),(.027,.050,.060),bevel=.002); m.body()
def buttstock(m,z0,z1,y0,h0,h1,w,drop,bend=.0,comb=0):      # from behind the grip to the shoulder
    R=[]; 
    for i in range(7): t=i/6; z=lerp(z0,z1,t); h=lerp(h0,h1,ss(0,1,t)); y=y0-drop*t-bend*math.sin(t*math.pi)+comb*math.sin(min(1,t*1.4)*math.pi)*.3; k=w/2*(1-.10*math.sin(t*math.pi)); R.append([(k*c,y+h*.5*s,z) for c,s in((1,-.55),(1,.45),(.62,.92),(0,1.0),(-.62,.92),(-1,.45),(-1,-.55),(-.6,-.95),(0,-1.0),(.6,-.95))])
    return m.loft(R)
def wrist(m,z0,z1,y0,y1,w=.030,h=.042): m.loft([[(w/2*c,lerp(y0,y1,t)+h*lerp(1,.92,t)/2*s-.0*t,lerp(z0,z1,t)-s*.010*(1-t)) for c,s in [(math.cos(TAU*j/10),math.sin(TAU*j/10)) for j in range(10)]] for t in(0,.5,1)])
@wpn('up',mz=[0,.052,.655],g2=[0,.004,.345],top=[0,.064,.0],paint=[METAL(),dict(n='wood',c='#7a4a2a')])
def shotgun(m):
    gm(m); side(m,[(-.095,.004),(-.100,.044),(-.080,.060),(.100,.062),(.110,.054),(.110,.004),(.060,-.004)],.034,bevel=.005); rod(m,.100,.655,.0115,.050,n=12,r1=.0105); rod(m,.105,.520,.0118,.022,n=12); m.col(0x26282c); rod(m,.512,.530,.0135,.022,n=12,bevel=.002); m.box((.016,.040,.014),(0,.036,.505),bevel=.003); m.col(BRASS,CHROME); m.ball(.0030,(0,.0640,.645),8,6); bore(m,.6552,.0090,.050); m.col(0x1c1d21); m.box((.0012,.020,.066),(.0172,.040,.010)); m.box((.018,.0012,.070),(0,.0036,.030)); guard(m,-.055,.012,-.030,.002); trigger(m,-.018,.002)
    m.part('pump',(0,.022,.34)); st(m); q=m.loft([[(.0215*k*c,.021+.0215*k*s,z) for c,s in [(math.cos(TAU*j/12),math.sin(TAU*j/12)) for j in range(12)]] for z,k in((.250,.80),(.258,1.0),(.430,1.0),(.440,.82))]); st(m,.72); [m.loft([[(.0222*c,.021+.0222*s,z) for c,s in [(math.cos(TAU*j/12),math.sin(TAU*j/12)) for j in range(12)]] for z in(.270+i*.020,.277+i*.020)],caps=False) for i in range(8)]; m.body(); st(m); wrist(m,-.092,-.150,.026,.006,.032,.046); buttstock(m,-.140,-.318,.010,.048,.116,.038,.044); m.col(0x5a2a22); m.box((.037,.118,.016),(0,-.034,-.325),bevel=.005)
@wpn('up',mz=[0,.048,.735],g2=[0,-.004,.255],top=[0,.066,.0],scope=True,paint=[METAL('#2f3237'),dict(n='wood',c='#74451f')])
def rifle(m):      # a deer rifle with a scope
    st(m); m.loft([[(w/2*c,y+h/2*s,z) for c,s in((1,-.5),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.5),(-.6,-1),(.6,-1))] for z,y,w,h in((-.100,.018,.036,.046),(.0,.018,.040,.046),(.12,.020,.040,.044),(.30,.024,.036,.036),(.400,.028,.028,.026),(.412,.030,.018,.016))]); wrist(m,-.092,-.150,.012,-.010,.032,.044); buttstock(m,-.140,-.318,-.004,.046,.118,.036,.032); m.col(0x1c1d21); m.box((.035,.118,.014),(0,-.036,-.325),bevel=.005); gm(m); rod(m,-.110,.110,.0150,.040,n=12); rod(m,.100,.735,.0125,.042,n=12,r1=.0085); bore(m,.7352,.0050,.042); m.col(0x1c1d21); m.box((.030,.004,.070),(0,-.008,.020),bevel=.001); guard(m,-.075,-.012,-.030,-.004); trigger(m,-.045,-.002)
    m.part('bolt',(0,.042,-.07)); steel(m,WORN); rod(m,-.150,-.085,.0095,.042,n=10); m.tube([(.006,.042,-.070),(.024,.034,-.074),(.040,.016,-.084)],.0038,n=6); m.ball(.0078,(.043,.012,-.086),8,6); m.body(); m.col(0x1a1b1e); rod(m,-.105,-.050,.0190,.094,n=14,r1=.0175); rod(m,-.050,.060,.0130,.094,n=14); rod(m,.060,.130,.0150,.094,n=14,r1=.0220); rod(m,.130,.150,.0220,.094,n=14); m.cyl(.0085,.012,(0,.106,.004),n=10); m.cyl(.0085,.012,(.012,.094,.004),r=(0,0,-math.pi/2),n=10); [m.box((.018,.034,.014),(0,.074,z),bevel=.003) for z in(-.030,.044)]; m.col(0x5a7fae,CHROME); rod(m,.1495,.1505,.0190,.094,n=14); rod(m,-.1056,-.1050,.0155,.094,n=14); m.col(0x3a2a1c); m.tube(spline([(0,-.004,.36),(.012,-.080,.18),(.016,-.120,-.06),(.010,-.108,-.24),(0,-.092,-.292)],4),.0050,n=5,sq=3)
@wpn('up',mz=[0,.046,.565],g2=[0,-.006,.27],top=[0,.082,.02],rail=[0,.010,.36],paint=[METAL('#2b2d31'),dict(n='polymer',c='#24262a')])
def carbine(m):
    gm(m); side(m,[(-.095,.022),(-.095,.062),(.105,.062),(.105,.026),(.060,.012),(-.060,.012)],.034,bevel=.004); m.box((.030,.044,.066),(0,-.002,.055),bevel=.003); side(m,[(-.090,.014),(.030,.014),(.026,-.010),(-.060,-.010),(-.085,.0)],.030,bevel=.003); m.col(0x1f2125); m.box((.024,.012,.200),(0,.066,.005),bevel=.002); [m.box((.0245,.005,.005),(0,.0735,-.085+i*.0125)) for i in range(15)]; m.box((.0012,.018,.052),(.0174,.042,.020)); m.cyl(.0060,.008,(.017,.040,-.030),r=(0,0,-math.pi/2),n=8)
    st(m); m.loft([[(.026*k*c,.046+.026*k*s,z) for c,s in [(math.cos(TAU*(j+.5)/8),math.sin(TAU*(j+.5)/8)) for j in range(8)]] for z,k in((.104,.90),(.112,1.0),(.340,.94),(.350,.80))]); st(m,.62); [[m.box((.004,.006,.022),(s*.0238,.046+dy,.135+i*.036)) for i in range(6)] for s in(1,-1) for dy in(.0,)]; [m.box((.006,.004,.022),(0,.022,.135+i*.036)) for i in range(6)]; gm(m); rod(m,.345,.520,.0078,.046,n=10); m.box((.014,.046,.016),(0,.060,.395),bevel=.003); m.tube([(0,.078,.395),(0,.100,.395)],.0022,n=5); [m.tube([(s*.008,.078,.395),(s*.010,.098,.395)],.0018,n=5) for s in(1,-1)]; m.col(0x1f2125); rod(m,.505,.565,.0112,.046,n=10,bevel=.002); [m.box((.0235,.0035,.018),(0,.046+dy,.540)) for dy in(-.004,.004)]; bore(m,.5652,.0048,.046)
    st(m); side(m,[(-.092,.010),(-.050,.010),(-.056,-.024),(-.074,-.088),(-.108,-.080),(-.098,-.040)],.026,bevel=.004) if 0 else side(m,[(-.030,.010),(.012,.010),(.006,-.020),(-.010,-.090),(-.046,-.084),(-.034,-.034)],.026,bevel=.004); grips(m,-.074,-.022,-.032,-.004,.0276,5); guard(m,.012,.030,-.028,-.004) if 0 else guard(m,.006,.026,-.026,-.002); trigger(m,.0155,-.006); m.part('mag',(0,.0,.055)); m.col(0x33363c); m.loft([[(s*.0115,y,z+u*.028) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for y,z in((-.018,.055),(-.070,.058),(-.120,.068),(-.165,.084))],bevel=.002); [m.loft([[(s*.0122,y,z+u*.004+dz) for s,u in((1,-1),(1,1),(-1,1),(-1,-1))] for y,z in((-.030,.055),(-.075,.058),(-.120,.068),(-.155,.080))]) for dz in(-.012,.010)]; m.col(0x1c1d21); m.box((.027,.008,.062),(0,-.170,.086),r=(-.30,0,0),bevel=.002); m.body()
    m.col(0x1f2125); rod(m,-.185,-.092,.0145,.046,n=12); st(m); side(m,[(-.140,.062),(-.140,.026),(-.180,.018),(-.232,-.046),(-.250,-.046),(-.254,.060),(-.246,.066)],.034,bevel=.006); m.col(0x1a1b1e); m.box((.035,.116,.010),(0,.008,-.258),bevel=.003); m.col(0x1f2125); m.box((.018,.022,.030),(0,.086,-.060),bevel=.003); m.box((.004,.012,.010),(0,.096,-.060))
@wpn('up',mz=[0,.038,.63],g2=[0,-.004,.25],top=[0,.052,.0],paint=[METAL(),dict(n='wood',c='#a0672f')])
def rifle22(m):
    st(m); m.loft([[(w/2*c,y+h/2*s,z) for c,s in((1,-.5),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.5),(-.6,-1),(.6,-1))] for z,y,w,h in((-.095,.012,.032,.040),(.0,.012,.035,.040),(.12,.014,.034,.038),(.285,.018,.030,.030),(.300,.021,.018,.016))]); wrist(m,-.088,-.140,.008,-.010,.029,.040); buttstock(m,-.132,-.302,-.006,.042,.106,.032,.028); gm(m); side(m,[(-.095,.018),(-.090,.040),(-.070,.048),(.070,.048),(.080,.040),(.080,.018)],.027,bevel=.004); rod(m,.075,.630,.0088,.036,n=10,r1=.0075); bore(m,.6302,.0036,.036); m.col(0x1c1d21); m.box((.0012,.014,.040),(.0137,.034,.020)); m.box((.003,.011,.010),(0,.047,.612)); m.box((.012,.008,.008),(0,.045,.110)); guard(m,-.060,-.002,-.030,-.006); trigger(m,-.032,-.004); m.part('mag',(0,-.01,.03)); m.box((.020,.040,.034),(0,-.018,.030),bevel=.003); m.body(); m.part('bolt',(0,.034,.03)); steel(m,WORN); m.tube([(.012,.034,.036),(.026,.032,.036)],.0032,n=6); m.body(); m.col(0x1c1d21); m.box((.031,.108,.010),(0,-.034,-.307),bevel=.004)
@wpn('up',mz=[0,.050,.60],g2=[0,.0,.24],top=[0,.066,.0],paint=[METAL('#34373d'),dict(n='wood',c='#6d3f22'),dict(n='receiver',c='#c9a24a')])
def lever(m):      # a lever-action rifle with a brass receiver
    m.tint(2,1.); side(m,[(-.090,.0),(-.098,.034),(-.080,.054),(.070,.058),(.080,.050),(.080,.0)],.030,bevel=.004); m.col(0x7a5a22); m.box((.0012,.020,.040),(.0152,.032,.018)); [m.cyl(.0034,.0010,(.0150,y,z),r=(0,0,-math.pi/2),n=8) for y,z in((.012,-.060),(.012,.050),(.044,-.062))]; gm(m); m.loft([[(.0105*k*c,.050+.0105*k*s,z) for c,s in [(math.cos(TAU*(j+.5)/8),math.sin(TAU*(j+.5)/8)) for j in range(8)]] for z,k in((.075,1.1),(.600,.98))]); rod(m,.078,.560,.0092,.024,n=10); bore(m,.6002,.0056,.050); st(m); m.loft([[(w/2*c,.022+h/2*s,z) for c,s in((1,-.4),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.4),(-.6,-1),(.6,-1))] for z,w,h in((.082,.032,.040),(.20,.034,.040),(.325,.030,.034))]); m.tint(2,1.); m.box((.030,.044,.012),(0,.032,.330),bevel=.003); gm(m); m.box((.022,.036,.010),(0,.036,.520),bevel=.002); m.col(BRASS,CHROME); m.box((.0028,.010,.012),(0,.0640,.585)); m.col(0x1c1d21); m.box((.016,.007,.012),(0,.0620,.110)); st(m); wrist(m,-.085,-.140,.020,.0,.030,.040); buttstock(m,-.132,-.308,.004,.042,.106,.034,.044); m.tint(2,1.); m.box((.033,.108,.007),(0,-.040,-.312),bevel=.002)
    m.part('lever',(0,.002,.045)); gm(m); m.tube(spline([(0,.002,.050),(0,-.012,.020),(0,-.028,.004),(0,-.030,-.020),(0,-.016,-.034),(0,-.020,-.050),(0,-.052,-.062),(0,-.060,-.092),(0,-.044,-.116),(0,-.016,-.108),(0,-.012,-.070)],3),.0040,n=6,sq=1.4); m.body(); trigger(m,-.008,.0); m.part('hammer',(0,.05,-.09)); gm(m); m.tube([(0,.040,-.088),(0,.060,-.098),(0,.066,-.110)],lambda t:.0046*(1-.3*t),n=6); m.body()
@wpn('up',mz=[0,.040,.335],top=[0,.056,.0],paint=[METAL('#565d64'),dict(n='wood',c='#6d4428')])
def sawed(m):
    gm(m); side(m,[(-.055,.0),(-.060,.034),(-.044,.052),(.040,.056),(.046,.0),(.010,-.006)],.046,bevel=.006); m.part('barrels',(0,.012,.042)); gm(m); [rod(m,.044,.335,.0128,.038,s*.0128,n=12) for s in(1,-1)]; m.box((.008,.006,.285),(0,.049,.190),bevel=.001); [bore(m,.3352,.0098,.038,s*.0128) for s in(1,-1)]; st(m); m.loft([[(w/2*c,.018+h/2*s,z) for c,s in((1,-.4),(1,1),(-1,1),(-1,-.4),(-.6,-1),(.6,-1))] for z,w,h in((.056,.044,.024),(.13,.046,.028),(.215,.040,.022))]); m.body(); m.col(BRASS,CHROME); m.ball(.0028,(0,.0535,.325),8,6); st(m); m.loft([[(.0155*w*math.sin(a),y,z+.0230*d*math.cos(a)) for a in [TAU*j/10 for j in range(10)]] for y,z,w,d in((-.105,-.092,.9,.95),(-.095,-.090,1.12,1.12),(-.060,-.066,1.0,.95),(-.025,-.046,1.0,.92),(.010,-.040,1.1,1.0),(.030,-.040,.9,.8))]); m.col(0x2b2d31); guard(m,-.028,.022,-.032,.0); trigger(m,-.002,.0); trigger(m,.010,.0) if 0 else None; m.col(0x8a5a30); wrap(m,-.055,-.020,.0,0x26272c,.012) if 0 else None; m.col(0x2b2d31); m.box((.010,.006,.022),(0,.056,-.034),bevel=.002)
@wpn('up',mz=[0,.030,.33],g2=[0,.030,-.16],paint=[dict(n='limbs',c='#4c5a3c')])
def bow(m):      # a hunting bow with wheels
    m.tint(0,.8); m.loft([[(.0135*w*c,y,z+.0165*d*s) for c,s in((1,-.6),(1,.6),(.6,1),(-.6,1),(-1,.6),(-1,-.6),(-.6,-1),(.6,-1))] for y,z,w,d in((-.200,.070,.9,1.0),(-.150,.052,1.0,1.15),(-.095,.022,1.0,1.05),(-.050,.004,1.0,.95),(.040,.004,1.0,.95),(.075,.022,.8,.9),(.110,.040,.7,.9),(.165,.056,1.0,1.15),(.205,.070,.9,1.0))]); wrap(m,-.050,.040,.0165,0x26272c,.014)
    for s in(1,-1):
        m.tint(0,1.); m.loft([[(x*.0165,s*y,z+t) for x,t in((1,-.0035),(1,.0035),(-1,.0035),(-1,-.0035))] for y,z in((.180,.074),(.260,.066),(.340,.036),(.410,-.008),(.452,-.046))]); m.col(0x26272c); m.cyl(.0310,.0085,(-.0042,s*.456,-.052),r=(0,0,-math.pi/2),n=16,bevel=.002); m.col(0x8d9498,CHROME); m.cyl(.0085,.0120,(-.006,s*.456,-.052),r=(0,0,-math.pi/2),n=8)
    m.col(0xd8c23a); m.tube([(0,.456,-.082),(0,0,-.088),(0,-.456,-.082)],.0016,n=4); m.col(0x2f3136); m.tube([(.006,.456,-.022),(.006,0,-.030),(.006,-.456,-.022)],.0012,n=4); m.tube([(-.006,.456,-.030),(-.006,0,-.038),(-.006,-.456,-.030)],.0012,n=4); m.col(0x26272c); m.box((.030,.050,.012),(.018,.070,.030),bevel=.003); m.tube([(.030+.011*math.cos(a),.080+.011*math.sin(a),.036) for a in [TAU*j/12 for j in range(13)]],.0016,n=4,caps=False); m.part('arrow',(0,.030,0)); m.col(0x3a3d43); m.tube([(0,.030,-.086),(0,.030,.300)],.0030,n=6); steel(m,BRIGHT); m.lathe([(.0040,0),(.0062,.010),(.0005,.034)],6,(0,.030,.298),(math.pi/2,0,0)); [m.mesh([(0,.030,-.075),(0,.030,-.030),(math.cos(a)*.013,.030+math.sin(a)*.013,-.050),(math.cos(a)*.013,.030+math.sin(a)*.013,-.078)],[(0,1,2,3),(3,2,1,0)],uv=[((0,0),)*4]*2,col=rgb(c)) for a,c in((math.pi/2,0xe2661c),(math.pi*7/6,0xf0ece2),(math.pi*11/6,0xf0ece2))]; m.body()
@wpn('up',mz=[0,.050,.42],g2=[0,-.010,.23],top=[0,.076,.0],scope=True,paint=[dict(n='limbs',c='#4c5a3c')])
def crossbow(m):
    m.col(0x26272c); m.loft([[(w/2*c,y+h/2*s,z) for c,s in((1,-.5),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.5),(-.6,-1),(.6,-1))] for z,y,w,h in((-.085,.020,.036,.052),(.02,.020,.040,.050),(.16,.020,.036,.040),(.34,.030,.030,.026))]); wrist(m,-.080,-.140,.014,-.006,.030,.042); buttstock(m,-.132,-.300,.0,.046,.108,.034,.020); m.box((.034,.108,.012),(0,-.020,-.305),bevel=.004); side(m,[(-.040,.0),(.002,.0),(-.004,-.030),(-.018,-.088),(-.052,-.082),(-.042,-.034)],.027,bevel=.004); guard(m,-.002,.050,-.030,-.002); trigger(m,.022,-.002); m.col(0x6a7178,CHROME); m.box((.010,.004,.330),(0,.045,.180)); m.col(0x33363c); m.box((.060,.030,.050),(0,.034,.345),bevel=.006); m.tube(spline([(.022,.024,.365),(.026,.014,.440),(0,.010,.462),(-.026,.014,.440),(-.022,.024,.365)],4),.0050,n=6)
    for s in(1,-1): m.tint(0,1.); m.loft([[(s*x,.036+t*.011,z+u*.0035) for t,u in((1,-1),(1,1),(-1,1),(-1,-1))] for x,z in((.020,.352),(.080,.346),(.150,.318),(.215,.276),(.258,.238))]); m.col(0x26272c); m.cyl(.020,.008,(s*.262,.032,.232),n=14,bevel=.002)
    m.col(0xd8c23a); m.tube([(.262,.040,.214),(.030,.050,.020),(0,.051,.012),(-.030,.050,.020),(-.262,.040,.214)],.0017,n=4); m.part('arrow',(0,.051,.1)); m.col(0x3a3d43); m.tube([(0,.0525,.014),(0,.0525,.385)],.0034,n=6); steel(m,BRIGHT); m.lathe([(.0042,0),(.0066,.010),(.0005,.036)],6,(0,.0525,.383),(math.pi/2,0,0)); m.body(); m.col(0x1a1b1e); rod(m,-.060,-.020,.0165,.092,n=12); rod(m,-.020,.050,.0120,.092,n=12); rod(m,.050,.092,.0180,.092,n=12); [m.box((.014,.030,.012),(0,.070,z),bevel=.002) for z in(-.010,.040)]; m.col(0x5a7fae,CHROME); rod(m,.0915,.0925,.0150,.092,n=12)
@wpn('up',mz=[0,-.012,.215],paint=[dict(n='body',c='#d8a22a')])
def nailgun(m):
    m.tint(0,1.); m.loft([[(.031*k*c,.040+.036*k*s,z) for c,s in [(math.cos(TAU*(j+.5)/10),math.sin(TAU*(j+.5)/10)) for j in range(10)]] for z,k in((-.075,.70),(-.066,.92),(.070,1.0),(.082,.90))]); m.col(0x26272c); m.loft([[(.030*k*c,.040+.034*k*s,z) for c,s in [(math.cos(TAU*(j+.5)/10),math.sin(TAU*(j+.5)/10)) for j in range(10)]] for z,k in((.080,.94),(.105,.90),(.116,.62))]); side(m,[(-.034,.012),(.014,.012),(.010,-.030),(.006,-.078),(-.038,-.078),(-.034,-.030)],.032,bevel=.006); m.col(0x3a3d43); m.box((.064,.052,.082),(0,-.104,-.014),bevel=.008); m.col(0x1d1e22); m.box((.050,.006,.062),(0,-.132,-.014),bevel=.002); guard(m,.012,.058,-.030,.006,.004); trigger(m,.030,.006); m.col(0x7d858a,CHROME); m.box((.020,.074,.026),(0,.006,.128),bevel=.003); m.box((.012,.040,.014),(0,-.012,.150),bevel=.002); m.box((.014,.014,.070),(0,-.010,.180),bevel=.003); m.col(0x1a1b1e); m.box((.020,.018,.008),(0,-.010,.212),bevel=.002); m.part('mag',(0,-.03,.10)); m.col(0x33363c); m.box((.022,.030,.215),(0,-.052,.050),bevel=.004,r=(-.34,0,0)); m.col(0x8d9498,CHROME); m.box((.0235,.004,.190),(0,-.044,.052),r=(-.34,0,0)); m.body(); m.col(0xf0ece2); [m.box((.0008,.014,.050),(s*.0312,.042,0)) for s in(1,-1)]
@wpn('up',mz=[0,.034,.165],also=('flare_gun',),paint=[dict(n='body',c='#e2561c')])
def flaregun(m):
    m.tint(0,1.); side(m,[(-.045,.010),(-.040,.040),(.060,.046),(.060,.004),(.016,.002),(.008,-.030),(.0,-.086),(-.042,-.082),(-.034,-.030)],.030,bevel=.005); m.part('barrels',(0,.014,.055)); m.tint(0,1.); rod(m,.050,.150,.0185,.028,n=14); rod(m,.148,.165,.0215,.028,n=14,bevel=.002); bore(m,.1652,.0150,.028); m.body(); m.tint(0,.8); guard(m,.010,.056,-.032,.004,.0038); grips(m,-.072,-.020,-.032,-.004,.0312,5,0x9a3a14); trigger(m,.030,.004); m.col(0x26272c); m.tube([(0,.040,-.040),(0,.052,-.050)],.0046,n=6); m.box((.004,.006,.010),(0,.050,.140)); m.col(0xf0ece2); m.box((.0312,.010,.028),(0,.030,.010))
@wpn('up',paint=[dict(n='body',c='#d8b02a')])
def stun_gun(m):      # yellow, for the police
    m.tint(0,1.); side(m,[(-.046,.008),(-.040,.044),(.088,.044),(.096,.036),(.096,.006),(.050,.0),(.014,-.002),(.006,-.070),(-.034,-.070),(-.032,-.028)],.036,bevel=.006); m.col(0x26272c); m.box((.034,.030,.024),(0,.024,.104),bevel=.004); [m.box((.012,.012,.004),(s*.008,.024,.117)) for s in(1,-1)]; grips(m,-.062,-.016,-.028,-.004,.0372,5); m.box((.038,.018,.044),(0,-.078,-.014),bevel=.004); guard(m,.012,.052,-.030,.002); trigger(m,.030,.002); m.col(0x1a1b1e); m.box((.012,.008,.040),(0,.047,.020),bevel=.001)
# ---------- thrown ----------
def bottle0(m,c,r=.0335,h0=-.115,h1=.045,neck=.0135,top=.145,glass=True): m.col(c,PAINT); m.lathe([(r*.86,h0),(r,h0+.010),(r,h1-.02),(r*.94,h1),(neck*1.25,h1+.040),(neck,h1+.055),(neck,top-.012),(neck*1.25,top-.010),(neck*1.25,top)],14)
@wpn('stand',tip=.215)
def molotov(m):
    bottle0(m,0x5f7d40); m.col(0xc9a05a); m.lathe([(.0340,-.060),(.0340,.004)],14,caps=False); m.col(0x7f9a58,CHROME); m.box((.002,.080,.006),(.0290,-.050,.0185)); m.col(0xe9e0cc); m.lathe([(.0150,.128),(.0165,.140),(.0160,.150),(.0115,.158)],10); m.sheet(lambda u,v:(.012*math.sin(u*TAU)*(1+.5*v)+.004*math.sin(v*7),.150+.066*v-.020*v*v,.012*math.cos(u*TAU)*(1+.3*v)+.010*v),8,4,two=True); m.sheet(lambda u,v:(.014+.012*u+.020*v,.140-.050*v,(u-.5)*.030+.006*math.sin(v*6)),3,4,two=True); m.col(0x5c4a33); m.sheet(lambda u,v:(.012*math.sin(u*TAU)*(1.5)+.004*math.sin(7*1.),.196+.010*v,.012*math.cos(u*TAU)*1.3+.010),8,1,two=True)
@wpn('stand',tip=.07)
def grenade(m):
    m.col(0x55603a); m.lathe([(.016,-.050),(.026,-.044),(.0325,-.020),(.0325,.008),(.025,.030),(.014,.038),(.013,.046)],16); m.col(0x474f30); [m.lathe([(r,y),(r+.0010,y+.002),(r,y+.004)],16,caps=False) for r,y in((.0322,-.024),(.0326,-.008),(.0322,.008))]; m.col(0x8d9498,CHROME); m.cyl(.0105,.024,(0,.044,0),n=10,bevel=.002); m.tube(spline([(0,.066,-.006),(0,.070,.014),(0,.048,.033),(0,.010,.0385),(0,-.022,.035)],4),.0042,n=5,sq=2.4); m.tube([(-.020+.011*math.cos(a),.058+.011*math.sin(a),0) for a in [TAU*j/12 for j in range(13)]],.0014,n=5,caps=False); m.tube([(-.010,.058,0),(.013,.058,0)],.0014,n=5); m.col(0xd8b02a); m.lathe([(.0232,.0315),(.0214,.0345)],16,caps=False)
@wpn('stand',tip=.09)
def smoke_bomb(m):
    m.col(0x7d8475); m.lathe([(.026,-.068),(.0290,-.065),(.0290,.052),(.027,.056),(.012,.058)],16); m.col(0xb8862a); m.lathe([(.0294,.020),(.0294,.034)],16,caps=False); m.col(0x2a2c30); m.lathe([(.0293,-.030),(.0293,-.026)],16,caps=False); m.col(0x8d9498,CHROME); m.cyl(.0100,.022,(0,.056,0),n=10,bevel=.002); m.tube(spline([(0,.078,-.006),(0,.081,.014),(0,.062,.030),(0,.020,.0345),(0,-.020,.0325)],4),.0040,n=5,sq=2.4); m.tube([(-.020+.011*math.cos(a),.068+.011*math.sin(a),0) for a in [TAU*j/12 for j in range(13)]],.0014,n=5,caps=False)
@wpn('flat',tip=.14,also=('road_flare',),light=[0,.135,0])
def flare(m):
    m.col(0xb8352c); shaft(m,[(-.135,.0120),(-.133,.0138),(.105,.0138),(.107,.0120)],12); m.col(0xe9e0cc); shaft(m,[(.100,.0145),(.128,.0145),(.132,.0120)],12); shaft(m,[(-.070,.0140),(-.020,.0140)],12,caps=False); m.col(0x26272c); [shaft(m,[(y,.0142),(y+.004,.0142)],12,caps=False) for y in(-.060,-.045,-.032)]; m.col(0xff8a5a,SIGN); shaft(m,[(.130,.0085),(.140,.0060)],8)
@wpn('flat',tip=.11)
def pipebomb(m):
    m.col(0x7f888d,CHROME); shaft(m,[(-.090,.0235),(.090,.0235)],14); m.col(0x4b5157); [shaft(m,[(a,.0270),(a+.003,.0295),(a+.027,.0295),(a+.030,.0270)],8) for a in(-.112,.082)]; wrap(m,-.040,.045,.0240,0x26272c,.014,n=14); m.col(0x33363c); m.box((.022,.052,.034),(.030,.0,.0),bevel=.003); m.col(0xd84a2a,SIGN); m.box((.002,.014,.022),(.0415,.010,0)); m.col(0xb3302a); m.tube(spline([(.036,.026,.008),(.030,.060,.018),(.010,.100,.014),(0,.112,.004)],4),.0018,n=4); m.col(0xe0c23a); m.tube(spline([(.036,.026,-.008),(.034,.066,-.014),(.012,.104,-.010),(0,.112,-.002)],4),.0018,n=4)
@wpn('stand',tip=.17)
def bottle(m): bottle0(m,0x6a4322,.0310,-.115,.040,.0125,.148); m.col(0xe9d9a8); m.lathe([(.0316,-.070),(.0316,-.006)],14,caps=False); m.col(0xb3302a); m.lathe([(.0319,-.050),(.0319,-.026)],14,caps=False); m.col(0xc9a24a); m.lathe([(.0142,.120),(.0158,.122)],14,caps=False)
@wpn('stand',also=('loud_radio',),tip=.12,paint=[dict(n='body',c='#a8322a')])
def radio(m):      # a boombox by its handle
    m.push((0,-.150,0)); m.tint(0,1.); m.box((.400,.205,.105),(0,-.005,0),bevel=.016,segs=2); m.col(0x26272c); m.box((.380,.186,.004),(0,-.005,.0520),bevel=.002)
    for s in(1,-1): m.col(0x8d9498,CHROME); m.lathe([(.064,0),(.068,.006),(.060,.008)],20,(s*.120,-.020,.053),(math.pi/2,0,0),caps=False); m.col(0x17181a); m.lathe([(.062,.004),(.024,-.004),(.001,-.002)],20,(s*.120,-.020,.056),(math.pi/2,0,0),caps=False); m.col(0x3a3d43); m.ball(.018,(s*.120,-.020,.052),10,6,(1,1,.5))
    m.col(0xd8d2c0); m.box((.090,.052,.004),(0,-.036,.0550),bevel=.002); m.col(0x2a2c30); m.box((.074,.030,.002),(0,-.036,.0575)); [m.cyl(.008,.003,(s*.018,-.036,.0575),r=(math.pi/2,0,0),n=8) for s in(1,-1)]; m.col(0xe8b04a,SIGN); m.box((.180,.022,.003),(0,.060,.0545)); m.col(0x26272c); [m.box((.002,.012,.001),(-.080+i*.020,.060,.0564)) for i in range(9)]; m.col(0xb3302a); m.box((.002,.018,.001),(.026,.060,.0568)); m.col(0xd8d2c0); [m.cyl(.009,.012,(x,.024,.053),r=(math.pi/2,0,0),n=10) for x in(-.040,-.013,.013,.040)]; [m.box((.022,.008,.018),(-.060+i*.030,.100,.020),bevel=.002) for i in range(5)]; m.pop(); m.col(0x26272c); m.tube(spline([(-.185,-.060,0),(-.180,-.020,0),(-.140,.0,0),(0,.004,0),(.140,.0,0),(.180,-.020,0),(.185,-.060,0)],4),.0095,n=8); m.col(0xb7bdc1,CHROME); m.tube([(.150,-.050,-.040),(.215,.200,-.040)],.0020,n=5); m.ball(.004,(.215,.200,-.040),6,4)
# ---------- carried ----------
@wpn('flat0')
def phone(m):
    m.push((0,.030,.018)); m.col(0x1b1c20); m.extrude(rrect(.072,.148,.010,3),-.0042,.0038,bevel=.0014); m.col(0x9fd0e6,SIGN); m.quad((-.032,-.067,.0040),(.032,-.067,.0040),(.032,.067,.0040),(-.032,.067,.0040)); m.col(0x2f7fae,SIGN); m.quad((-.032,.040,.0042),(.032,.040,.0042),(.032,.060,.0042),(-.032,.060,.0042)); m.col(0xf0ece2,SIGN); [m.quad((-.026,y,.0042),(x,y,.0042),(x,y+.010,.0042),(-.026,y+.010,.0042)) for y,x in((.020,.010),(.002,.022),(-.016,.004),(-.034,.018))]; m.col(0x33363c); m.extrude(rrect(.022,.040,.006,2),-.0062,-.0040) if 0 else m.box((.022,.036,.002),(-.018,.046,-.0050),bevel=.0008); m.pop()
def handles(m,z,w,y0,y1,c,r=.003): m.col(c); [m.tube(spline([(s*z,y0,-w),(s*z*.4,y1-.012,-w*.8),(0,y1,-w*.3),(0,y1,w*.3),(s*z*.4,y1-.012,w*.8),(s*z,y0,w)],3),r,n=5,caps=False) for s in(1,-1)]
@wpn('stand',paint=[dict(n='bag',c='#c9a878')])
def bag(m):      # paper, with handles, groceries looking out
    m.tint(0,1.); r=lambda y,k:[(s*.062*k,y,u*.130*k) for s,u in((1,-1),(1,0),(1,1),(0,1.04),(-1,1),(-1,0),(-1,-1),(0,-1.04))]; m.loft([r(-.400,.96),r(-.390,1.0),r(-.240,1.0),r(-.090,1.0)]); m.tint(0,.62); m.loft([r(-.091,.97),r(-.089,.97)]); handles(m,.060,.045,-.100,.004,0x8a6a44); m.col(0x4f8a3a); [m.tube(spline([(.010,-.10,z),(.012,-.06,z*1.2),(.02+i*.012,-.030-i*.008,z*1.6)],3),lambda t:.007*(1-.8*t),n=5) for i,z in enumerate((-.050,-.035,-.060))]; m.col(0xd8b070); m.push((0,-.085,.045),(.35,0,0)); m.cyl(.021,.110,(0,0,0),n=10,bevel=.008); m.pop(); m.col(0xb8322a); m.box((.050,.075,.040),(-.018,-.075,.002),bevel=.003,r=(0,.3,.1)); m.col(0x2f6fb0); m.box((.0008,.110,.130),(.0628,-.250,0)); m.col(0xf0ece2); m.push((.0636,-.250,0),(0,math.pi/2,0)); say(m,'GRACIAS',(0,.004,0),.022,'block'); m.pop()
@wpn('stand')
def tray(m):      # food on a red tray, held level in front
    m.col(0xb3302a); m.extrude(rrect(.420,.300,.030,3),-.006,.000,axis='y',bevel=.002); m.tube([(x,.004,z) for x,z in rrect(.412,.292,.030,3)]+[(rrect(.412,.292,.030,3)[0][0],.004,rrect(.412,.292,.030,3)[0][1])],.0055,n=6,caps=False); m.col(0xf0ece2); m.cyl(.078,.008,(-.095,.001,.010),n=18,r1=.086); m.col(0xd8a858); [m.push((-.120+i*.030,.026,.010),(0,.3,0)) and m.lathe([(.024,0),(.026,.004),(.026,.008),(.022,.010)],12,(0,0,-.005),(math.pi/2,0,0)) and m.pop() for i in range(3)] if 0 else [m.ball(.030,(-.122+i*.028,.018,.010),10,6,(.40,.62,1.4)) for i in range(3)]; m.col(0x6a9a3a); [m.ball(.012,(-.122+i*.028,.036,.010+.008*(i-1)),6,4,(.6,.5,2.0)) for i in range(3)]; m.col(0xc8452a); m.lathe([(.030,0),(.040,.090),(.041,.094)],14,(.100,0,-.050)); m.col(0xf0ece2); m.lathe([(.042,.092),(.042,.100),(.030,.103)],14,(.100,0,-.050)); m.col(0xe9d9a8); m.tube([(.100,.10,-.050),(.108,.150,-.052)],.0028,n=5); m.col(0x26272c); m.lathe([(.024,0),(.030,.018),(.026,.018),(.022,.006)],12,(.075,0,.070),caps=False); m.col(0xb8322a); m.cyl(.0255,.002,(.075,.012,.070),n=12)
@wpn('stand',paint=[dict(n='card',c='#c09a68')])
def box(m):      # a cardboard box carried in both arms
    m.tint(0,1.); m.box((.400,.280,.300),(0,.020,0),bevel=.004); m.col(0xd8c49a); m.box((.058,.0015,.302),(0,.1608,0)); [m.box((.058,.070,.0015),(0,.126,s*.1508)) for s in(1,-1)]; m.tint(0,.72); m.box((.0018,.0012,.300),(0,.1612,0)); m.col(0x4a3a2a); [m.push((s*.120,-.060,.1508)) and m.quad((-.020,-.020,.0006),(.020,-.020,.0006),(.020,.020,.0006),(-.020,.020,.0006)) and m.pop() for s in(1,)] if 0 else m.box((.050,.030,.001),(.120,-.060,.1506)); m.push((-.080,-.050,.1512)); say(m,'KITCHEN',(0,0,0),.030,'script' if 0 else 'block'); m.pop(); m.col(0x3a2c1f); [m.box((.0012,.024,.080),(s*.2004,.080,0),bevel=.0) for s in(1,-1)]
@wpn('flat0',also=('clipboard',))
def clip(m):
    m.push((0,0,.020)); m.col(grain(0x9a7446,.10)); m.extrude(rrect(.228,.315,.012,3),-.003,.001,bevel=.0008); m.col(0xf4f0e6); m.quad((-.105,-.145,.0018),(.105,-.145,.0018),(.105,.125,.0018),(-.105,.125,.0018)); m.col(0x9aa0a6); [m.quad((-.090,y,.0022),(.030+.055*((i*7)%3)/2,y,.0022),(.030+.055*((i*7)%3)/2,y+.0035,.0022),(-.090,y+.0035,.0022)) for i,y in enumerate(np.arange(.090,-.130,-.020))]; m.col(0xb7bdc1,CHROME); m.box((.110,.030,.010),(0,.142,.005),bevel=.003); m.box((.050,.018,.014),(0,.160,.006),bevel=.003); m.col(0x2f5f9a); m.tube([(.122,-.02,.004),(.122,.120,.004)],.0036,n=6); m.pop()
@wpn('stand',paint=[dict(n='cup',c='#e8482e')])
def cup(m):
    m.tint(0,1.); m.lathe([(.0275,-.060),(.0290,-.058),(.0375,.062)],16); m.col(0xf4f0e6); m.lathe([(.0392,.060),(.0396,.070),(.0360,.074),(.001,.075)],16,caps=False); m.lathe([(.0322,-.004),(.0344,.026)],16,caps=False); m.col(0xe9e4d8); m.tube([(.006,.074,0),(.010,.150,0),(.026,.172,0)],.0032,n=6)
@wpn('up',mz=[0,0,.118],light=[0,0,.118],also=('flashlight',),paint=[dict(n='body',c='#26272c')])
def torch(m):      # a flashlight
    m.tint(0,1.); m.lathe([(.0125,-.100),(.0145,-.096),(.0145,.060),(.0165,.066),(.0235,.092),(.0245,.114),(.0225,.118)],16,(0,0,0),(math.pi/2,0,0)); m.tint(0,.7); [m.lathe([(.0145,z),(.0154,z+.002),(.0145,z+.004)],16,(0,0,0),(math.pi/2,0,0),caps=False) for z in np.arange(-.080,.040,.011)]; m.col(0xfff2c8,NIGHT); m.cyl(.0205,.0012,(0,0,.1175),n=16,r=(math.pi/2,0,0)); m.col(0xb3302a); m.cyl(.0055,.004,(0,.0145,.048),n=8); m.col(0x8d9498,CHROME); m.lathe([(.0240,.106),(.0250,.110),(.0240,.114)],16,(0,0,0),(math.pi/2,0,0),caps=False)
@wpn('up')
def trumpet(m):
    m.col(0xd8a838,CHROME); T=lambda P,r,n=8:m.tube(spline(P,4),r,n=n); rod(m,-.200,-.186,.0095,.020,n=10,r1=.0075); m.lathe([(.0130,0),(.0130,.004),(.0060,.020),(.0055,.030)],12,(0,.020,-.216),(math.pi/2,0,0)); T([(0,.020,-.19),(0,.020,0),(0,.020,.150),(0,.012,.186),(0,-.018,.200),(0,-.046,.186),(0,-.054,.150),(0,-.054,.02)],.0062); T([(0,-.054,.02),(0,-.054,-.060),(0,-.046,-.094),(0,-.018,-.108),(0,.008,-.094)],.0062); m.lathe([(.0075,0),(.0085,.10),(.0120,.17),(.0230,.215),(.0420,.243),(.0600,.255),(.0610,.257),(.0560,.254),(.0380,.240),(.0200,.212),(.0100,.170)],18,(0,.006,.150-.13),(math.pi/2,0,0),caps=False); [m.cyl(.0088,.095,(0,-.066,z),n=12,bevel=.002) for z in(-.030,-.008,.014)]; [m.cyl(.0060,.014,(0,.029,z),n=10) for z in(-.030,-.008,.014)]; m.col(0xf0ece2); [m.cyl(.0072,.003,(0,.043,z),n=10) for z in(-.030,-.008,.014)]
@wpn('flat0',paint=[dict(n='cover',c='#8a2f2a')])
def book(m):
    m.push((0,.030,.018)); m.tint(0,1.); [m.box((.158,.226,.0030),(0,0,s*.0155),bevel=.0010) for s in(1,-1)]; m.box((.0030,.226,.034),(-.0785,0,0),bevel=.0012); m.col(0xf0e8d2); m.box((.150,.214,.028),(.002,0,0)); m.col(0xd9b04a); m.box((.110,.010,.0006),(0,.060,.0173)); m.box((.080,.006,.0006),(0,.040,.0173)); m.box((.110,.002,.0006),(0,-.070,.0173)); m.pop()
@wpn('flat',tip=.80,also=('stick',))
def cane(m):
    m.col(grain(0x6a4022,.12)); m.push((0,-.0,0)); m.tube(spline([(0,-.86,0),(0,-.4,0),(0,-.05,0),(0,.022,.008),(0,.040,.040),(0,.030,.075),(0,.004,.088)],4),lambda t:.0095+.002*t,n=10); m.pop(); m.col(0x26272c); m.cyl(.0130,.030,(0,-.885,0),n=10,bevel=.003)
@wpn('flat',tip=.62,paint=[dict(n='cloth',c='#2f5f9a'),dict(n='second',c='#f0ece2')])
def umbrella(m):      # open, over the head
    m.col(0x8d9498,CHROME); shaft(m,[(-.06,.0050),(.72,.0050)],8); m.col(0x26272c); m.tube(spline([(0,.03,0),(0,-.075,0),(0,-.105,.014),(0,-.100,.044),(0,-.072,.050)],4),.0110,n=8); n=8; R=.52
    for i in range(n):
        m.tint(i%2,1.); a0=TAU*i/n; a1=TAU*(i+1)/n
        def f(u,v): q=v*math.pi*.42; sag=1-.10*math.sin(u*math.pi)*v*v; a=lerp(a0,a1,u); r=R*math.sin(q)/math.sin(math.pi*.42)*sag; return (math.sin(a)*r,.735-.225*(1-math.cos(q))/(1-math.cos(math.pi*.42))+.018*math.sin(u*math.pi)*v*v,math.cos(a)*r)
        m.sheet(f,3,5,two=True)
    m.col(0x26272c); shaft(m,[(.725,.0100),(.745,.0080),(.790,.0035)],8); m.col(0x8d9498,CHROME); [m.tube([(0,.55,0),(math.sin(a)*R*.55,.655,math.cos(a)*R*.55)],.0018,n=4) for a in [TAU*i/n for i in range(n)]]; shaft(m,[(.54,.0085),(.57,.0085)],8)
@wpn('flat',tip=.95,g2=[0,.42,0],paint=[dict(n='handle',c='#3a6ea8')])
def broom(m):
    m.tint(0,1.); shaft(m,[(-.36,.0100),(-.35,.0120),(.86,.0120)],10); m.col(0x8a3028); m.box((.030,.045,.250),(0,.880,0),bevel=.008); m.col(0xd8b56a); r=rnd('broom'); [m.loft([[(x*.8+s*.0040,.895,z*.96-.0042),(x*.8+s*.0040,.895,z*.96+.0042),(x*1.5+s*.0022,1.055+r.uniform(-.012,.010),z*1.18+.0030),(x*1.5+s*.0022,1.055,z*1.18-.0030)] for s in(1,-1)]) for x in(-.009,.0,.009) for z in np.linspace(-.115,.115,19)]
@wpn('stand',paint=[dict(n='case',c='#5a3a24')])
def briefcase(m): m.push((0,-.200,0)); m.tint(0,1.); m.box((.095,.300,.420),(0,0,0),bevel=.014,segs=2); m.tint(0,.72); m.box((.0975,.006,.420),(0,.040,0)); m.col(BRASS,CHROME); [m.box((.010,.030,.034),(.045,.060,z),bevel=.003) for z in(-.120,.120)]; m.pop(); m.col(0x3a2416); m.tube(spline([(0,-.050,-.070),(0,-.010,-.066),(0,.002,-.030),(0,.002,.030),(0,-.010,.066),(0,-.050,.070)],4),.0095,n=8)
@wpn('stand',paint=[dict(n='case',c='#2f6f7a')])
def suitcase(m):      # it rolls beside you
    m.tint(0,1.); m.box((.250,.560,.390),(0,-.610,0),bevel=.030,segs=2); m.tint(0,.75); [m.box((.254,.470,.012),(0,-.610,z),bevel=.004) for z in(-.110,-.055,0,.055,.110)]; m.col(0x26272c); m.box((.256,.012,.396),(0,-.440,0)) if 0 else None; [m.cyl(.024,.020,(x-.010,-.914,z),r=(0,0,-math.pi/2),n=10) for x in(.095,-.095) for z in(-.150,.150)]; m.col(0x8d9498,CHROME); [m.tube([(0,-.340,z),(0,-.010,z)],.0060,n=6) for z in(-.070,.070)]; m.col(0x26272c); m.box((.026,.026,.170),(0,.0,0),bevel=.008); m.box((.030,.022,.120),(0,-.322,0),bevel=.006)
@wpn('flat0',paint=[dict(n='wrap',c='#d8c2a0')])
def flowers(m):      # a bunch from the market
    m.push((0,-.02,.0),(.25,0,0)); m.tint(0,1.); m.lathe([(.010,-.150),(.022,-.050),(.060,.080),(.082,.130)],12,caps=False); m.lathe([(.078,.128),(.056,.078),(.018,-.050)],12,caps=False); m.col(0xb3302a); m.lathe([(.0245,-.050),(.0265,-.042),(.0275,-.028)],12,caps=False); r=rnd('flowers'); C=[0xe2661c,0xe8b02c,0xd8487a,0xf0ece2,0xb3302a,0xe8b02c]
    for i in range(15): a=i*2.4; q=.072*math.sqrt((i+.5)/15); y=.150+.040*(1-(q/.072)**2)+r.uniform(-.008,.012); c=C[i%6]; m.col(0x4f7f3a); m.tube([(math.sin(a)*q*.5,.05,math.cos(a)*q*.5),(math.sin(a)*q,y,math.cos(a)*q)],.0022,n=4); m.col(c); m.push((math.sin(a)*q,y,math.cos(a)*q),(math.cos(a)*q*7,0,-math.sin(a)*q*7)); m.lathe([(.006,-.006),(.017,.002),(.020,.010),(.012,.012),(.001,.011)],8,caps=False); m.col(0x8a5a1c if c!=0xe8b02c else 0xb8641c); m.ball(.006,(0,.012,0),6,4,(1,.6,1)); m.pop()
    m.col(0x4f8a3a); [m.mesh([(math.sin(a)*.05,.10,math.cos(a)*.05),(math.sin(a+.25)*.085,.150,math.cos(a+.25)*.085),(math.sin(a)*.110,.185,math.cos(a)*.110),(math.sin(a-.25)*.085,.150,math.cos(a-.25)*.085)],[(0,1,2,3),(3,2,1,0)],uv=[((0,0),)*4]*2) for a in [TAU*i/7 for i in range(7)]]; m.pop()
@wpn('stand',paint=[dict(n='balloon',c='#d8352c')])
def balloon(m): m.tint(0,1.,WIND) if 0 else m.tint(8,1.); m.lathe([(.001,.620),(.012,.626),(.060,.680),(.112,.760),(.128,.830),(.112,.900),(.070,.945),(.001,.965)],16); m.lathe([(.012,.608),(.004,.622)],8,caps=False); m.col(0xf0ece2); m.tube(spline([(0,0,0),(.004,.2,.006),(-.003,.42,-.004),(0,.612,0)],5),.0012,n=4)
@wpn('flat0')
def newspaper(m): m.push((0,.02,.02)); m.col(0xe9e2cf); m.box((.290,.380,.010),(0,.02,0),bevel=.002); m.col(0x26272c); say(m,'THE RIVER CITY SUN',(0,.170,.0056),.020,'serif' if 0 else 'block'); m.col(0x7a7d80); m.quad((-.125,.020,.0056),(.020,.020,.0056),(.020,.140,.0056),(-.125,.140,.0056)); m.col(0xa8a69c); [m.quad((.034,y,.0056),(.128,y,.0056),(.128,y+.005,.0056),(.034,y+.005,.0056)) for y in np.arange(.020,.138,.013)]; [m.quad((x,y,.0056),(x+.076,y,.0056),(x+.076,y+.005,.0056),(x,y+.005,.0056)) for x in(-.125,-.036,.052) for y in np.arange(-.150,.005,.013)]; m.pop()
@wpn('stand',paint=[dict(n='sheet',c='#f0ece2')],g2=[0,.12,0])
def sign(m):      # a board on a stick. The words come from the game (faces: +z)
    m.col(grain(0xc9a068,.12)); m.box((.030,1.05,.012),(0,.270,0)); m.tint(0,1.); m.box((.620,.440,.006),(0,.700,.010),bevel=.001)
@wpn('up',mz=[0,.020,.30],paint=[dict(n='body',c='#f0ece2'),dict(n='horn',c='#b3302a')],also=('megaphone_',))
def megaphone(m): m.tint(1,1.); m.lathe([(.030,0),(.046,.080),(.085,.180),(.104,.215),(.108,.220),(.100,.214),(.078,.178),(.040,.080)],20,(0,.045,.075),(math.pi/2,0,0),caps=False); m.tint(0,1.); m.lathe([(.024,-.090),(.034,-.084),(.034,.060),(.031,.080)],16,(0,.045,0),(math.pi/2,0,0)); m.col(0x26272c); m.lathe([(.020,-.104),(.026,-.100),(.024,-.088)],14,(0,.045,0),(math.pi/2,0,0)); side(m,[(-.030,.016),(.006,.016),(.0,-.030),(-.006,-.085),(-.040,-.080),(-.034,-.030)],.026,bevel=.005); trigger(m,.016,.012,0xb3302a); m.cyl(.015,.012,(0,.045,.150),n=10,r=(math.pi/2,0,0))
# ---------- what is put on a weapon (its own zero is where it sits: at mz, on top, under the barrel) ----------
@wpn('up',mod=True)
def mod_suppressor(m): m.col(0x26272c); m.lathe([(.011,0),(.0175,.004),(.0175,.150),(.0150,.156)],16,(0,0,-.012),(math.pi/2,0,0)); m.col(0x3a3d43); [m.lathe([(.0176,z),(.0181,z+.002),(.0176,z+.004)],16,(0,0,0),(math.pi/2,0,0),caps=False) for z in(.004,.012,.020)]; bore(m,.1442,.0050)
@wpn('up',mod=True)
def mod_scope(m): m.col(0x1a1b1e); rod(m,-.085,-.040,.0190,.034,n=14,r1=.0175); rod(m,-.040,.060,.0130,.034,n=14); rod(m,.060,.115,.0150,.034,n=14,r1=.0215); rod(m,.115,.135,.0215,.034,n=14); m.cyl(.0085,.012,(0,.046,.010),n=10); m.cyl(.0085,.012,(.012,.034,.010),r=(0,0,-math.pi/2),n=10); [m.box((.018,.026,.014),(0,.012,z),bevel=.003) for z in(-.022,.044)]; m.col(0x5a7fae,CHROME); rod(m,.1345,.1355,.0185,.034,n=14)
@wpn('up',mod=True)
def mod_reddot(m): m.col(0x1a1b1e); m.box((.026,.010,.044),(0,.004,0),bevel=.002); m.tube([(.0150*math.cos(a),.026+.0160*math.sin(a),.010) for a in [TAU*j/14 for j in range(15)]],.0030,n=6,caps=False); m.box((.022,.012,.018),(0,.014,-.012),bevel=.002); m.col(0x5a7fae,CHROME); m.cyl(.0135,.0010,(0,.026,.010),n=14,r=(math.pi/2,0,0)); m.col(0xff3a2a,SHINE); m.cyl(.0011,.0006,(0,.026,.0092),n=6,r=(-math.pi/2,0,0))
@wpn('up',mod=True,light=[0,-.012,.075])
def mod_light(m): m.col(0x1a1b1e); m.box((.018,.010,.034),(0,-.002,.0),bevel=.002); m.lathe([(.0110,-.030),(.0125,-.026),(.0125,.034),(.0165,.050),(.0165,.066)],14,(0,-.014,0),(math.pi/2,0,0)); m.col(0xfff2c8,NIGHT); m.cyl(.0140,.0010,(0,-.014,.0660),n=14,r=(math.pi/2,0,0))
# ---------- how it lies ----------
def build(n):
    I=INFO[n]; m=Model('wpn_'+n); m.segs=1; m.smooth=40; rest=I['rest']
    if rest in('flat','flat0'):      # up the blade becomes ahead, the edge to the side, flat on the table
        R=Matrix(((0,0,1),(1,0,0),(0,1,0))) if rest=='flat' else Matrix(((1,0,0),(0,0,1),(0,-1,0)))      # flat0: the face looks up
        m.M=R.to_4x4()
    else: R=Matrix.Identity(3)
    ALL[n](m); dy=-min(float(p.P[:,1].min()) for p in m.parts)
    for p in m.parts: p.P=(p.P+np.array([0,dy,0],np.float32)).astype(np.float32)
    for k in list(m.nodes):
        if k: par,M=m.nodes[k]; m.nodes[k]=(par,Matrix.Translation((M.translation.x,M.translation.y+dy,M.translation.z)))
    h=dict(at=[0,round(dy,4),0]); 
    if rest!='up' and rest!='stand': h['lie']=1 if rest=='flat' else 2
    for k in('tip','g2','mz','top','rail','light','scope','pair','mod'):
        if I.get(k) is not None: h[k]=I[k]
    m.hold=h
    if I['paint']: m.meta['paint']=I['paint']
    if I['also']: m.meta['also']=['wpn_'+a for a in I['also']]
    m.save(rays=48,reach=.10,floor=None); return m
if __name__=='__main__':
    T=0; bad=[]
    for n in (sys.argv[1:] or ALL):
        try: T+=build(n).tris()
        except Exception as e: import traceback; bad.append(n); print(n,'FAILED',repr(e)); traceback.print_exc(limit=-3)
    print('all',T,'triangles; failed:',bad)
