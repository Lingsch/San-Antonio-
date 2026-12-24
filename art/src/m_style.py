# The few pieces of furniture in the style sheet's room: they show how soft edges, wood and cloth are meant to look.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from kit import *
def sofa():
    m=Model('prop_style_sofa'); m.segs=3; c=0x3f6f73; m.surf('cloth',c); m.box((2.05,.22,.86),(0,.25,0),bevel=.05); m.box((2.05,.50,.22),(0,.60,-.33),bevel=.08,r=(-.08,0,0))
    for s in(-1,1): m.box((.22,.40,.88),(s*.94,.46,.01),bevel=.08); m.box((.82,.17,.64),(s*.415,.44,.08),bevel=.06); m.push((s*.415,.70,-.19),(-.18,0,0)); m.box((.80,.40,.17),(0,0,0),bevel=.07); m.pop()
    m.surf('serape',0x808080,.6); m.push((-.70,.68,.0),(-.42,.35,.12)); m.box((.42,.40,.13),bevel=.055); m.pop(); m.col(0xd8a53c); m.push((.72,.66,-.02),(-.42,-.4,-.08)); m.box((.38,.36,.12),bevel=.05); m.pop()
    m.surf('planks',0x8a6244); [m.cyl(.028,.14,(x,0,z),r1=.036,n=8) for x in(-.9,.9) for z in(-.34,.34)]; m.bake(floor=0); m.save()
def table():
    m=Model('prop_style_table'); m.surf('planks',0xb98a5c); m.box((1.15,.045,.60),(0,.42,0),bevel=.012); m.surf('planks',0xa07048); m.box((1.02,.028,.48),(0,.16,0),bevel=.008); [m.box((.055,.40,.055),(x,.20,z),bevel=.008,taper=(1,1)) for x in(-.52,.52) for z in(-.25,.25)]
    m.col(0xe8e2d2); m.cyl(.045,.095,(.22,.442,.05),r1=.043,n=14,bevel=.006); m.tube([(.262,.52,.05),(.300,.505,.05),(.298,.470,.05),(.262,.462,.05)],.008,n=6); m.col(0x4a2f22); m.cyl(.037,.004,(.22,.526,.05),n=12); m.col(0x9a3a2a); m.box((.20,.028,.28),(-.22,.457,-.03),bevel=.004,r=(0,.3,0)); m.col(0x2f5a6a); m.box((.18,.024,.25),(-.20,.483,-.02),bevel=.004,r=(0,.1,0)); m.bake(floor=0); m.save()
def lamp():
    m=Model('prop_style_lamp'); m.col(0x2c2e33); m.cyl(.15,.025,(0,0,0),n=20,bevel=.008); m.cyl(.012,1.42,(0,.02,0),n=8); m.col(0xf2dfae,NIGHT); m.lathe([(.21,1.32),(.135,1.62)],20,caps=False); m.lathe([(.131,1.62),(.206,1.32)],20,caps=False); m.bake(floor=0); m.save()
def shelf():
    m=Model('prop_style_shelf'); m.surf('planks',0xa87850); W,H,D=.95,1.85,.30
    for s in(-1,1): m.box((.03,H,D),(s*(W/2-.015),H/2,0),bevel=.004)
    for y in(.06,.45,.83,1.20,1.55,H-.015): m.box((W-.06,.028,D),(0,y,0),bevel=.003)
    m.surf('planks',0x7c5a3e); m.box((W-.05,H-.05,.012),(0,H/2,-D/2+.01)); r=rnd('shelf'); C=[0x8a2f26,0x2f5a6a,0xd2a23c,0x3f6b46,0x5a3a5a,0xe4dcc8,0xb8562e,0x26364e]
    for i,y in enumerate((.075,.465,.845,1.215,1.565)):
        x=-W/2+.05; end=W/2-.06-(r.random()<.5)*r.uniform(.1,.35)
        while x<end:
            w=r.uniform(.022,.05); h=r.uniform(.19,.27); m.col(r.choice(C)); m.box((w-.002,h,r.uniform(.15,.21)),(x+w/2,y+h/2,-.02),bevel=0); m.col(0xe8dcc0); m.box((w+.0005,.012,.001),(x+w/2,y+h*.78,.075)); x+=w
    m.col(0xc4623c); m.lathe([(.05,.0),(.075,.06),(.05,.13),(.035,.17),(.045,.185)],14,at=(.33,1.565,.0)); m.bake(floor=0); m.save()
def chair():
    m=Model('prop_style_chair'); m.segs=3; m.surf('cloth',0xb8653c); m.box((.62,.18,.60),(0,.38,0),bevel=.06); m.push((0,.45,-.24),(-.22,0,0)); m.box((.60,.62,.14),(0,.30,0),bevel=.06); m.pop(); m.surf('planks',0xb08050)
    for s in(-1,1): m.tube([(s*.36,.0,.30),(s*.36,.58,.24),(s*.36,.62,-.02),(s*.36,.58,-.26),(s*.34,.0,-.40)],.022,n=8); m.box((.02,.05,.55),(s*.34,.31,0),bevel=.006)
    m.bake(floor=0); m.save()
for f in (sofa,table,lamp,shelf,chair):
    if len(sys.argv)<2 or f.__name__ in sys.argv: f()
