# The leaf cards: clusters of painted leaves cut out of their background. python3 leaves.py [cells...]  ->  art/leaf/0.webp 0a.webp m.webp ma.webp (two sheets wide: left the 16 the city maker asks for,
# in color, right 16 of my own in gray, which take their color from the plant and its season), art/leaf/leaf.json
# Everything is drawn here, leaf by leaf, with cairo: a shadow, two halves in two tones, a rib.
import sys,os,math,json; import numpy as np, cv2, cairocffi as cairo
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','leaf'); S=1024; TAU=math.pi*2
class Cell:
    def __init__(s,seed,gray=None): s.r=np.random.RandomState(seed); s.sf=cairo.ImageSurface(cairo.FORMAT_ARGB32,S,S); s.c=cairo.Context(s.sf); s.c.translate(S/2,S/2); s.c.scale(S/256,S/256); s.gray=gray
    def u(s,a,b): return s.r.uniform(a,b)
    def rgb(s,col,v,a=1.):
        c=np.array(col,float)*v
        if s.gray: l=c@np.array([.3,.59,.11]); g=s.gray; c=np.array([l,l,l])*g*(1+(np.array(col)/max(1e-3,np.array(col)@np.array([.3,.59,.11]))-1)*.0)
        s.c.set_source_rgba(*np.clip(c,0,1),a)
    def path(s,L,W,kind):
        c=s.c; c.new_path()
        if kind=='oak': c.move_to(0,0); c.curve_to(L*.18,-W*.95,L*.62,-W*1.05,L,-W*.06); c.curve_to(L*.62,W*1.05,L*.18,W*.95,0,0)
        elif kind=='point': c.move_to(0,0); c.curve_to(L*.12,-W*1.1,L*.52,-W*1.0,L,0); c.curve_to(L*.52,W*1.0,L*.12,W*1.1,0,0)
        elif kind=='lance': c.move_to(0,0); c.curve_to(L*.25,-W,L*.65,-W*.85,L,0); c.curve_to(L*.65,W*.85,L*.25,W,0,0)
        elif kind=='round': c.move_to(0,0); c.curve_to(L*.20,-W*1.05,L*.85,-W*1.25,L,0); c.curve_to(L*.85,W*1.25,L*.20,W*1.05,0,0)
        elif kind=='heart': c.move_to(L*.06,0); c.curve_to(-L*.22,-W*.9,L*.22,-W*1.5,L*.55,-W*.75); c.curve_to(L*.75,-W*.35,L*.9,-W*.12,L,0); c.curve_to(L*.9,W*.12,L*.75,W*.35,L*.55,W*.75); c.curve_to(L*.22,W*1.5,-L*.22,W*.9,L*.06,0)
        elif kind=='blade': c.move_to(0,-W); c.curve_to(L*.4,-W*1.0,L*.8,-W*.5,L,0); c.curve_to(L*.8,W*.5,L*.4,W*1.0,0,W)
        c.close_path()
    def leaf(s,x,y,a,L,W,col,v,kind='oak',rib=True,shadow=.30,gloss=0.):
        c=s.c; c.save(); c.translate(x,y)
        if shadow: c.save(); c.translate(1.1,1.9); c.rotate(a); s.path(L,W,kind); s.rgb((0,.02,0),0,shadow); c.fill(); c.restore()
        c.rotate(a); up=math.cos(a)>=0; s.path(L,W,kind); s.rgb(col,v); c.fill_preserve(); c.clip()      # the half that looks up is lighter
        c.rectangle(-2,-W*1.6 if up else 0,L+4,W*1.6); s.rgb(col,v*1.17); c.fill(); c.rectangle(-2,-W*2,L*.30,W*4); s.rgb(col,v*.80,.45); c.fill()
        if gloss: c.new_path(); c.move_to(L*.25,-W*.55 if up else W*.55); c.line_to(L*.75,-W*.40 if up else W*.40); c.set_line_width(W*.30); c.set_line_cap(cairo.LINE_CAP_ROUND); s.rgb(col,v*(1.25+gloss),.8); c.stroke()
        if rib: c.new_path(); c.move_to(0,0); c.line_to(L*.94,0); c.set_line_width(max(.35,W*.10)); s.rgb(col,v*.72,.8); c.stroke()
        c.restore()
    def line(s,P,w,col,v,a=1.):
        c=s.c; c.new_path(); c.move_to(*P[0]); 
        if len(P)==3: c.curve_to(*(np.array(P[0])*.4+np.array(P[1])*.6),*(np.array(P[2])*.4+np.array(P[1])*.6),*P[2])
        else:
            for p in P[1:]: c.line_to(*p)
        c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); s.rgb(col,v,a); c.stroke()
    def tone(s,col,j=.07): h=s.r.normal(0,j,3); w=s.r.normal(0,j); return np.array(col)*(1+np.array([.9*w,.35*w,-.8*w])+h*.25)
    # a twig: points along a bent line from p, going a, length l
    def twig(s,p,a,l,n,bend=.5): b=s.u(-bend,bend); P=[]; x,y=p; 
    def along(s,p,a,l,n,bend=.6):
        b=s.u(-bend,bend); out=[]; x,y=p
        for i in range(n+1): out.append((x,y,a)); a+=b/n; x+=math.cos(a)*l/n; y+=math.sin(a)*l/n
        return out
    def done(s):
        s.sf.flush(); A=np.frombuffer(s.sf.get_data(),np.uint8).reshape(S,S,4).astype(np.float32); return A      # premultiplied bgra
# what stands where: (color, function). R: how far a cluster reaches (128 is the edge)
WOOD=(.36,.27,.20)
def cluster(c,col,L,W,kind,R=112,back=230,twigs=20,per=11,front=16,gloss=0.,lob=.13,lobes=5,wood=WOOD,vs=(.40,.62,.95),shadow=.30,rib=True,aim=.9):
    ph=c.u(0,6); reach=lambda a: R*(1-lob+lob*math.sin(a*lobes+ph)+.05*math.sin(a*11+ph*2))
    for i in range(6): a=TAU*i/6+c.u(-.3,.3); c.line([(0,0),(math.cos(a)*R*.4+c.u(-8,8),math.sin(a)*R*.4+c.u(-8,8)),(math.cos(a)*R*.8,math.sin(a)*R*.8)],2.6,wood,.7)
    for i in range(back): a=c.u(0,TAU); d=math.sqrt(c.u(0,1))*(reach(a)-L*.75); l=L*c.u(.75,1.1); c.leaf(math.cos(a)*d,math.sin(a)*d,a+c.u(-1.4,1.4),l,W*l/L,c.tone(col),vs[0]*c.u(.8,1.25),kind,rib=False,shadow=0)
    def spray(p,a,l,n,v,k):
        T=c.along(p,a,l,n); c.line([(x,y) for x,y,_ in T],1.3,wood,.9*v+.15); tn=c.tone(col)
        for i,(x,y,b) in enumerate(T[1:]):
            for sd in((-1,1) if i%2 or kind!='oak' else (1,-1)): q=(i+1)/n; ll=L*k*c.u(.80,1.1)*(1-.30*q if q>.6 else 1); c.leaf(x,y,b+sd*(c.u(.55,1.05)*aim),ll,W*ll/L,tn,v*c.u(.86,1.14)*(1+.10*q),kind,gloss=gloss,shadow=shadow,rib=rib)
        x,y,b=T[-1]; c.leaf(x,y,b,L*k*.95,W*k*.95,tn,v*1.14,kind,gloss=gloss,shadow=shadow,rib=rib)
    for i in range(twigs): a=TAU*i/twigs*(1 if i%2 else 1)+c.u(-.12,.12); d=(c.u(.06,.22) if i%2 else c.u(.24,.44))*R; l=max(12,reach(a)-d-L*.8); spray((math.cos(a)*d,math.sin(a)*d),a,l,max(3,int(per*l/R)),vs[1]+(vs[2]-vs[1])*c.u(0,.5),1.)
    for i in range(front): a=c.u(0,TAU); f_=(i+.5)/front; d=(.62-.60*f_)*R; b=a+c.u(-1.,1.)+(math.pi if i==front-1 else 0); l=min(R*(.46 if f_<.6 else .34),max(12,reach(b)-d-L)); spray((math.cos(a)*d,math.sin(a)*d),b,l,max(3,int(per*.5)),vs[1]+(vs[2]-vs[1])*c.u(.5,1.),1.04)
def pinnate(c,col,L=46,W=9.5,n=11,pairs=5,R=116,back=16,stem=94,kind='lance',vs=(.42,.66,.98)):
    def frond(p,a,l,v,k): 
        T=c.along(p,a,l,pairs+1,.55); c.line([(x,y) for x,y,_ in T],1.5,(.42,.44,.22),v); tn=c.tone(col)
        for i,(x,y,b) in enumerate(T[1:-1]): 
            for sd in(1,-1): ll=L*k*(.62+.5*math.sin(math.pi*(.25+.6*(i+1)/pairs)))*c.u(.9,1.08); c.leaf(x,y,b+sd*c.u(.72,.95),ll,W*ll/L,tn,v*c.u(.88,1.12)*(1.05 if sd<0 else .95),kind)
        x,y,b=T[-1]; c.leaf(x,y,b,L*k*1.05,W*k*1.1,tn,v*1.12,kind)
    for i in range(back): a=i*2.39996; d=math.sqrt((i+.5)/back)*R*.62; frond((math.cos(a)*d,math.sin(a)*d),a+c.u(-.8,.8),stem*c.u(.5,.7),vs[0]*c.u(.8,1.2),.86)
    for i in range(n): a=TAU*i/n+c.u(-.2,.2); d=c.u(.18,.34)*R; frond((math.cos(a)*d,math.sin(a)*d),a+c.u(-.25,.25),min(stem,R-d-L*.85)*c.u(.86,1.),vs[1]+(vs[2]-vs[1])*c.u(0,.6),1.)
    for i in range(int(n*.9)): a=i*2.39996; d=math.sqrt((i+.5)/(n*.9))*R*.42; frond((math.cos(a)*d-math.cos(a)*stem*.2,math.sin(a)*d-math.sin(a)*stem*.2),a+c.u(-.7,.7),stem*c.u(.46,.66),vs[1]+(vs[2]-vs[1])*c.u(.5,1.05),.86)
def feather(c,col,N=30,l=(50,84),ln=13,w=1.9,step=4.2,ang=1.05,R=112,back=26,droop=0,vs=(.42,.66,1.0),wood=(.42,.34,.22),both=1):
    def spr(p,a,L_,v): 
        n=max(4,int(L_/step)); T=c.along(p,a,L_,n,.7); c.line([(x,y) for x,y,_ in T],1.2,wood,v); tn=c.tone(col)
        for i,(x,y,b) in enumerate(T[1:]):
            q=(i+1)/n; k=math.sin(math.pi*min(1,.18+.85*q))**.6*(1.12-.55*q)
            for sd in(1,-1): c.leaf(x,y,b+sd*ang*c.u(.85,1.15),ln*k*c.u(.85,1.12),w,tn,v*c.u(.85,1.15)*(1.06 if sd<0 else .94),'lance',rib=False,shadow=.16)
    ph=c.u(0,6); reach=lambda a: R*(.90+.10*math.sin(a*5+ph)+.04*math.sin(a*11+ph*2)); L0=(l[0]+l[1])/2      # many short sprays all over the round, pointing outward, the lower ones first
    for ring,(n,v0,v1) in enumerate(((back,vs[0]*.8,vs[0]*1.2),(N,vs[1]*.85,vs[1]*1.15),(int(N*.8),vs[2]*.80,vs[2]*1.06))):
        for i in range(n):
            a=i*2.39996+c.u(-.3,.3); q=math.sqrt((i+.5)/n); L_=c.u(*l)*(1 if ring else .9); d=max(0,q*(reach(a)-L_*.62)); b=a+c.u(-.7,.7)*(1.1-q*.6)+droop; spr((math.cos(a)*d-math.cos(b)*L_*.3,math.sin(a)*d-math.sin(b)*L_*.3),b,L_,c.u(v0,v1)*(1+.12*q))
def tufty(c,col,R=112,N=150,vs=(.36,.62,1.0)):      # juniper: short sprigs in tufts
    for ring,(n,v,rr) in enumerate(((N,vs[0],1.),(N,vs[1],.96),(int(N*.7),vs[2],.80))):
        for i in range(n):
            a=c.u(0,TAU); d=math.sqrt(c.u(0,1))*R*rr*.86; x,y=math.cos(a)*d,math.sin(a)*d; b=a+c.u(-.9,.9); tn=c.tone(col); vv=v*c.u(.78,1.16)
            for j in range(7): c.leaf(x,y,b+(j-3)*.27+c.u(-.08,.08),c.u(13,21)*(1.1-.10*abs(j-3)),c.u(1.9,2.6),tn,vv*(1+.05*(j-3)),'lance',rib=False,shadow=.14)
def blossoms(c,cols,leaf,R=108,N=190,size=8.,petals=6,leaves=90,Lf=24,vs=(.62,.82,1.02),eye=(.95,.85,.4)):
    ph=c.u(0,6); reach=lambda a: R*(.88+.12*math.sin(a*4+ph))
    for i in range(leaves): a=c.u(0,TAU); d=math.sqrt(c.u(0,1))*(reach(a)-Lf*.5); c.leaf(math.cos(a)*d,math.sin(a)*d,a+c.u(-1.2,1.2),Lf*c.u(.8,1.1),Lf*.30,c.tone(leaf),c.u(.5,.9),'oak')
    P=[(math.sqrt(c.u(0,1)),c.u(0,TAU)) for _ in range(N)]
    for i,(q,a) in enumerate(P):
        d=q*(reach(a)-size); x,y=math.cos(a)*d,math.sin(a)*d; f=cols[c.r.randint(len(cols))]; v=vs[0]+(vs[2]-vs[0])*(i/N)**.7*c.u(.85,1.1); z=size*c.u(.8,1.15); t0=c.u(0,6)
        c.c.new_path(); c.c.arc(x+.8,y+1.5,z*1.0,0,TAU); c.rgb((0,0,0),0,.20); c.c.fill()
        for j in range(petals): b=t0+TAU*j/petals; px,py=x+math.cos(b)*z*.55,y+math.sin(b)*z*.55; c.c.save(); c.c.translate(px,py); c.c.rotate(b); c.c.scale(z*.62,z*.46); c.c.new_path(); c.c.arc(0,0,1,0,TAU); c.rgb(f,v*(1.10 if math.sin(b)<0 else .90)); c.c.fill(); c.c.restore()
        c.c.new_path(); c.c.arc(x,y,z*.20,0,TAU); c.rgb(eye if not c.gray else (.9,.9,.9),1.); c.c.fill()
def blades(c,col,n,h=(110,226),w=4.4,spread=62,lean=.26,vs=(.6,1.2),kind='blade',foot=126,heads=None):
    for i in range(n): x=c.u(-spread,spread); a=-math.pi/2+x*.006+c.u(-lean,lean); q=i/n; c.leaf(x*.62,foot,a,min(c.u(*h),(foot+122)/max(.35,-math.sin(a))),w*c.u(.75,1.2),c.tone(col,.09),vs[0]+(vs[1]-vs[0])*q*c.u(.85,1.1),kind,rib=q>.4,shadow=.18)
    if heads: heads()
def draw(k,gray):
    c=Cell(700+k*31+(1000 if gray else 0),gray=gray); G=(.36,.47,.20)
    if not gray:      # what the city maker asks for, in its order: oak oak2 mesquite cypress palm myrtle shrub tuft bluebonnet corn bougain reed drytuft pecan ivy wildflower
        if k==0: cluster(c,(.300,.400,.170),27,8.6,'oak',gloss=.05)
        elif k==1: cluster(c,(.370,.440,.190),25,8.2,'oak',gloss=.05,lobes=4)
        elif k==2: feather(c,(.48,.55,.25),N=44,back=50,l=(38,60),ln=12,w=2.0,step=3.5)
        elif k==3: feather(c,(.29,.43,.25),N=54,back=60,l=(30,50),ln=11,w=1.6,step=2.8,ang=.9)
        elif k==4:
            c.line([(-126,0),(0,-14),(122,6)],5.2,(.56,.55,.31),.95); 
            for j in range(30): t=j/30; x=-112+t*226; y=-14*math.sin(t*math.pi)+5*t; l=100*math.sin(.22+t*2.5)+16; tn=c.tone((.37,.50,.22)); c.leaf(x,y,-.55-(1-t)*.55,l,4.4,tn,c.u(.9,1.18),'lance'); c.leaf(x,y,.55+(1-t)*.55,l,4.4,tn,c.u(.66,.92),'lance')
        elif k==5: blossoms(c,[(.89,.39,.59),(.94,.55,.70),(.82,.30,.52)],(.33,.44,.20),N=150,leaves=230)
        elif k==6: cluster(c,(.290,.405,.180),17,6.4,'round',R=118,back=420,twigs=30,per=15,front=34)
        elif k==7: blades(c,(.44,.54,.22),86,w=3.6)
        elif k==8:
            for i in range(26):      # the leaves of a bluebonnet: a star of five
                x=c.u(-86,86); y=c.u(66,122); tn=c.tone((.34,.46,.21)); v=c.u(.65,1.1); c.line([(x*.8,126),(x,y)],1.6,(.33,.43,.2),.8); n=5; b=c.u(0,6)
                for j in range(n): c.leaf(x,y,b+TAU*j/n,c.u(15,22),4.2,tn,v,'round',shadow=.15)
            for i in range(9):
                x=-84+i*21+c.u(-6,6); h=c.u(120,206); tx=x+c.u(-12,12); c.line([(x*.9,126),(x,126-h*.5),(tx,126-h)],3.2,(.36,.45,.23),.9)
                for j in range(46):
                    t=(j/46); y=126-h+t*96; w=4.5+t*12.5; f=(.95,.95,.97) if t<.14 else c.tone((.23,.29,.70),.05)*c.u(.8,1.28); px=tx+(x-tx)*t*.5+c.u(-w,w); c.c.save(); c.c.translate(px,y); c.c.scale(5.2,4.1); c.c.new_path(); c.c.arc(0,0,1,0,TAU); c.rgb(f,1.); c.c.fill(); c.c.restore()
                    if t>.2 and c.u(0,1)<.6: c.c.new_path(); c.c.arc(px+.6,y-1.2,1.35,0,TAU); c.rgb((.93,.93,.98) if c.u(0,1)<.8 else (.62,.2,.45),1.); c.c.fill()
        elif k==9:
            c.line([(0,126),(1,0),(0,-112)],8,(.50,.58,.25),.9)
            for j in range(10): y=102-j*22; sd=1 if j%2 else -1; a=-.62 if sd>0 else math.pi+.62; c.leaf(0,y,a,c.u(88,116),7.6,c.tone((.42,.56,.20)),c.u(.8,1.15),'lance')
            for j in range(8): c.leaf(0,-104,-math.pi/2+(j-3.5)*.2,c.u(14,22),1.5,(.72,.62,.34),1.,'lance',rib=False)
            c.leaf(5,20,-1.15,34,6.5,(.62,.70,.32),1.05,'lance'); 
            for j in range(9): c.leaf(5+13*.99,20-31,-1.15+(j-4)*.22,13,1.0,(.62,.36,.18),1.,'lance',rib=False,shadow=0)
        elif k==10: blossoms(c,[(.80,.17,.48),(.87,.28,.57),(.69,.13,.42)],(.30,.42,.18),N=230,petals=3,size=9,leaves=170,eye=(.98,.93,.75))
        elif k==11: blades(c,(.43,.54,.25),40,h=(150,238),w=5.6,spread=70,lean=.20); [c.leaf(x,c.u(-70,60),(-.7 if c.u(0,1)<.5 else math.pi+.7)+c.u(-.2,.2),c.u(48,72),4.2,c.tone((.45,.56,.26)),c.u(.8,1.2),'lance') for x in np.linspace(-46,46,22)]
        elif k==12: blades(c,(.71,.62,.39),86,w=3.2,vs=(.62,1.12)); [c.leaf(c.u(-70,70),c.u(-104,-30),-math.pi/2+c.u(-.4,.4),c.u(12,20),2.6,(.80,.70,.46),1.05,'lance',rib=False) for _ in range(26)]
        elif k==13: pinnate(c,(.33,.47,.19),L=34,W=7.6,n=16,pairs=5,back=30,stem=74)
        elif k==14: cluster(c,(.24,.385,.165),22,9.5,'heart',R=118,back=260,twigs=24,per=9,front=26,aim=.7)
        elif k==15:
            cluster(c,(.33,.44,.20),22,5.2,'lance',R=112,back=170,twigs=20,per=8,front=8)
            for i in range(46):
                a=c.u(0,TAU); d=math.sqrt(c.u(0,1))*96; x,y=math.cos(a)*d,math.sin(a)*d; z=c.u(8.5,12.5); typ=c.r.randint(3); t0=c.u(0,6); c.c.new_path(); c.c.arc(x+1,y+2,z,0,TAU); c.rgb((0,0,0),0,.25); c.c.fill()
                for j in range(12): b=t0+TAU*j/12; col=((.93,.72,.20),(.84,.30,.14),(.97,.88,.50))[typ]; c.leaf(x,y,b,z,z*.25,col,1.12 if math.sin(b)<0 else .92,'round',rib=False,shadow=0); 
                if typ==1:
                    for j in range(12): b=t0+TAU*j/12; c.leaf(x+math.cos(b)*z*.66,y+math.sin(b)*z*.66,b,z*.36,z*.14,(.96,.78,.24),1.,'round',rib=False,shadow=0)
                c.c.new_path(); c.c.arc(x,y,z*.30,0,TAU); c.rgb((.42,.16,.09),1.); c.c.fill()
    else:             # mine: oakA oakB pecan elm mesquite cypress juniper shrub blossom magnolia hedge heart fan tuft bud broad
        w=(.62,.62,.62); H=(1.,1.,1.)
        if k==0: cluster(c,H,25,7.8,'oak',wood=w,gloss=.08,vs=(.34,.56,.90))
        elif k==1: cluster(c,H,23,7.6,'oak',wood=w,gloss=.08,lobes=3,lob=.17,vs=(.36,.58,.92),twigs=22)
        elif k==2: pinnate(c,H,L=32,W=7.2,n=17,pairs=5,back=34,stem=70,vs=(.34,.56,.90))
        elif k==3: cluster(c,H,19,6.6,'point',wood=w,twigs=24,per=13,front=22,back=300,vs=(.36,.58,.92))
        elif k==4: feather(c,H,N=40,back=46,l=(40,62),ln=12,w=2.0,step=3.5,vs=(.38,.60,.92),wood=w)
        elif k==5: feather(c,H,N=56,back=64,l=(30,48),ln=11,w=1.6,step=2.8,ang=.85,vs=(.34,.56,.92),wood=w)
        elif k==6: tufty(c,H,vs=(.32,.54,.90))
        elif k==7: cluster(c,H,17,6.4,'round',R=116,back=380,twigs=28,per=14,front=30,wood=w,vs=(.36,.58,.92))
        elif k==8: blossoms(c,[H,(.93,.93,.93),(1.06,1.06,1.06)],(.55,.55,.55),N=250,size=8.5,leaves=60,vs=(.55,.75,.95))
        elif k==9: cluster(c,H,50,15.5,'oak',back=70,twigs=11,per=5,front=8,wood=w,gloss=.22,vs=(.32,.52,.86),lob=.08)
        elif k==10:
            for n,v,z in((900,.36,11),(800,.56,11.5),(620,.86,11.5)):
                for i in range(n): c.leaf(c.u(-134,134),c.u(-134,134),c.u(0,TAU),z*c.u(.8,1.15),z*.44,c.tone(H),v*c.u(.82,1.14),'round',shadow=.22,rib=n<800)
        elif k==11: cluster(c,H,30,12.5,'heart',back=150,twigs=18,per=7,front=16,wood=w,aim=.7,vs=(.38,.60,.92))
        elif k==12:      # one fan of a palm, its stalk at the left edge
            c.line([(-128,0),(-60,0),(-34,0)],4.5,(.7,.7,.7),.9)
            for q,(n,v) in enumerate(((27,.52),(26,.86))):
                for j in range(n): a=(j/(n-1)-.5)*4.2; L=138*(.70+.30*math.cos(a*.72)); c.leaf(-34,0,a,min(L,(158 if abs(a)<.9 else 122/max(.2,abs(math.sin(a))))),6.6,c.tone(H,.04),v*(1.10 if j%2 else .92),'lance',shadow=.25)
        elif k==13: blades(c,H,90,w=3.6,vs=(.42,.98))
        elif k==14: blossoms(c,[H],(.6,.6,.6),N=60,size=17,petals=8,leaves=0,vs=(.75,.9,1.))
        elif k==15: cluster(c,H,40,15,'oak',R=116,back=90,twigs=14,per=6,front=14,wood=w,vs=(.36,.60,.92),rib=False)
    return c.done()
def flat(A,z):      # small, straight colour, and the colour runs on under the cut-out so that no dark rim appears further off
    B=cv2.resize(A,(z,z),interpolation=cv2.INTER_AREA); a=B[...,3:4]/255.; rgb=np.where(a>.004,B[...,:3]/np.maximum(a,.004),0); m=(a[...,0]>.35).astype(np.float32); acc=rgb*m[...,None]; w=m.copy()
    mean=(acc.sum((0,1))/max(1,w.sum())); fill=np.zeros_like(rgb); done=np.zeros_like(m)
    for s in(3,9,27,81):
        aa=cv2.blur(acc,(s,s)); ww=cv2.blur(w,(s,s)); q=(done<.5)&(ww>.02); fill[q]=(aa/np.maximum(ww,1e-4)[...,None])[q]; done[q]=1
    fill[done<.5]=mean; e=np.clip((a-.35)/.4,0,1); return np.concatenate([np.clip(rgb*e+fill*(1-e),0,255),B[...,3:4]],-1)
if __name__=='__main__':
    only=[int(v) for v in sys.argv[1:]]; Z=512; big=np.zeros((Z*4,Z*8,4),np.float32); P=os.path.join(OUT,'leaf-512.png'); keep='/home/claude/work/raw/leaf.npy'
    if only and os.path.exists(keep): big=np.load(keep)
    info={}
    for g in(0,1):
        for k in range(16):
            if only and g*16+k not in only: continue
            A=flat(draw(k,1.06 if g else None),Z); x=(k%4+4*g)*Z; y=(k//4)*Z; A[:2]*=[1,1,1,0]; A[-2:]*=[1,1,1,0] if not(k in(7,8,9,11,12) and not g or g and k==13) else 1; A[:,:2]*=[1,1,1,0]; A[:,-2:]*=[1,1,1,0]
            if g and k==10: A[...,3]=255
            big[y:y+Z,x:x+Z]=A
    big[1028:1042,3076:3090]=255      # a white speck for whatever is no cluster but is drawn with the leaves (SPECK in leaf.js)
    np.save(keep,big)
    # smaller and smaller pictures of it, by hand: with every step the leaves would get thinner, so each cluster keeps the share of its card that it covers. Colour and cut-out in files of their own
    # (a browser forgets the colour of what is see-through). 0: the large one, m: the next seven side by side (LEVELS in leaf.js)
    def cover(A,k,g,z,t=115): return A[(k//4)*z:(k//4+1)*z,(k%4+4*g)*z:(k%4+4*g+1)*z,3]
    want={(g,k):float((cover(big,k,g,Z)>115).mean()) for g in(0,1) for k in range(16)}; pm=big.copy(); L=[big]; z=Z; rgb=big[...,:3].copy(); al=big[...,3].copy()
    for n in range(7):
        z//=2; W=al[...,None]+6; rgb=cv2.resize(rgb*W,(z*8,z*4),interpolation=cv2.INTER_AREA)/cv2.resize(W,(z*8,z*4),interpolation=cv2.INTER_AREA)[...,None]; al=cv2.resize(al,(z*8,z*4),interpolation=cv2.INTER_AREA); A=np.concatenate([rgb,al[...,None]],-1)
        for (g,k),w in want.items():
            q=cover(A,k,g,z); v=np.sort(q.ravel())[::-1]; t=v[min(len(v)-1,max(0,int(round(w*len(v)))-1))]; q*=np.clip(116/max(t,1),.5,6) if w<.99 else 1
        L.append(np.clip(A,0,255))
    save=lambda n,A,q: cv2.imwrite(os.path.join(OUT,n),np.clip(A+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]); save('0.webp',big[...,:3],84); save('0a.webp',big[...,3],70)
    at=[(0,0),(0,1024),(1024,1024),(1536,1024),(1792,1024),(1920,1024),(1984,1024)]; M=np.zeros((1536,2048,4),np.float32)
    for (x,y),A in zip(at,L[1:]): M[y:y+A.shape[0],x:x+A.shape[1]]=A
    save('m.webp',M[...,:3],86); save('ma.webp',M[...,3],80)
    for g in(0,1):
        for k in range(16): A=big[(k//4)*Z:(k//4+1)*Z,(k%4+4*g)*Z:(k%4+4*g+1)*Z]; m=A[...,3]>115; info[f'{g}.{k}']=[round(float(m.mean()),3)]+[round(float(v),1) for v in A[m][:,2::-1].mean(0)]
    json.dump(info,open(os.path.join(OUT,'leaf.json'),'w'),separators=(',',':')); print({k:v for k,v in info.items()}); print({f:os.path.getsize(os.path.join(OUT,f))//1024 for f in sorted(os.listdir(OUT))},'KB')
    bg=np.full((Z*4,Z*8,3),(178,196,150),np.float32); a=big[...,3:4]/255.; cv2.imwrite('/home/claude/work/shots/_leaf.jpg',np.clip(big[...,:3]*a+bg*(1-a),0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
