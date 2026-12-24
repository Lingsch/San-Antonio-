# m_river.py [names]: the River Walk, in its own bed. The city maker digs the river, its two walks of stone and the bare banks (engine/land.js, riverBank); here the banks get what they
# have in life: walls of limestone with vines hanging down, beds of elephant ears, cannas, caladiums and ferns, stairs up to the street, iron railings, lanterns, strings of bulbs over the tables, and
# humpbacked bridges of stone. First: node quick/river.mjs -520 -160 120 720 (the river step by step, streets, outlines, the exact ground). Pieces are in world meters less their middle, heights are the world's own (y: 0 in landdata.mjs)
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land2 import footbridge,awn
from panel import raw
from mathutils import noise as MN
import json,os,random,re
import numpy as np
from shapely.geometry import Polygon,Point,LineString
from shapely.strtree import STRtree
WK=os.environ.get('ART_WORK','/home/claude/work')+'/plans/'; D=json.load(open(WK+'river.json')); hx0,hz0,hnx,hnz=D['H']; HG=np.fromfile(WK+'river_h.bin',dtype=np.int16).reshape(hnz,hnx)/100.
RV=max((r for r in D['rivers'] if r['name']=='River Walk'),key=lambda r:len(r['p'])); PR=np.array([p[:3] for p in RV['p']]); NP=len(PR); HWR=RV['w']
def smooth(a,n=2):
    k=np.array([1,2,3,2,1.])/9
    for _ in range(n): a=np.stack([np.convolve(np.pad(a[:,i],2,mode='edge'),k,'valid') for i in range(a.shape[1])],1)
    return a
TG=smooth(np.gradient(PR[:,:2],axis=0)); TG/=np.linalg.norm(TG,axis=1,keepdims=True)
def lerp_(A,k): k=max(0.,min(NP-1.001,k)); i=int(k); f=k-i; return A[i]*(1-f)+A[i+1]*f
def spot(k,s,d): p=lerp_(PR,k); t=lerp_(TG,k); t=t/np.hypot(*t); return p[0]-t[1]*s*(HWR+d),p[1]+t[0]*s*(HWR+d)      # d meters from the water's edge, on side s
def G(x,z):      # the ground as the city draws it (its triangles, 2 m)
    u=(x-hx0)/2; v=(z-hz0)/2; i=int(min(hnx-2,max(0,math.floor(u)))); j=int(min(hnz-2,max(0,math.floor(v)))); u-=i; v-=j; a,b,c,d=HG[j,i],HG[j,i+1],HG[j+1,i],HG[j+1,i+1]
    return a+u*(b-a)+v*(c-a) if u+v<=1 else d+(1-u)*(c-d)+(1-v)*(b-d)
def walkY(k): return lerp_(PR,k)[2]+.5
def GM(x,z,r=.55): return max(G(x+a*r,z+b*r) for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7)))      # the highest point close by, so that nothing pokes through
HOUSES=[Polygon(o[3]).buffer(0) for o in D['dt']]+[Polygon([(x+u*math.cos(a)+v*math.sin(a),z-u*math.sin(a)+v*math.cos(a)) for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]) for i,x,z,w,d,a,y in D['lots']]; HT=STRtree(HOUSES)
ROADS=[(LineString([(P[i],P[i+1]) for i in range(0,len(P),2)]),hw+sw) for n,hw,sw,P,dk,s in D['roads'] if len(P)>3]
KEEP=[(-234,386.6,-208,395.4),(-233.8,422.4,-208.2,439.5)]      # the theater by the river has its own banks (bld_arneson)
def inhouse(x,z): p=Point(x,z); return any(HOUSES[i].contains(p) for i in HT.query(p))
def road_d(x,z): p=Point(x,z); return min(l.distance(p)-w for l,w in ROADS)
def free(k,s,d0=3.4,d1=8.2,m=.9):
    for d in(d0,(d0+d1)/2,d1):
        x,z=spot(k,s,d)
        if road_d(x,z)<m or any(a-1<x<c+1 and b-1<z<e+1 for a,b,c,e in KEEP): return False
    return True
_bh={}
def behind(k,s):      # how far from the water the next house, street or the theater's own ground is
    q=(round(float(k),2),s)
    if q not in _bh:
        _bh[q]=13.
        for d in np.arange(1.8,13,.4):
            x,z=spot(k,s,d)
            if inhouse(x,z) or road_d(x,z)<.7 or any(a-1<x<c+1 and b-1<z<e+1 for a,b,c,e in KEEP): _bh[q]=float(d); break
    return _bh[q]
# how wide the level walk is: up to where the bank begins to rise (houses near by lift it). The walls and beds follow that line, never nearer to the water than 1.7 m
KK=np.arange(0,NP-1,.5)
def toe(k,s):
    w=walkY(k)
    for d in np.arange(.2,4.6,.2):
        if G(*spot(k,s,d))-w>.24: return d-.1
    return 4.5
TOE={}
for s_ in(-1,1):
    t=np.array([toe(k,s_) for k in KK]); t=np.pad(t,3,mode='edge'); t=np.min(np.stack([t[i:len(t)-6+i] for i in range(7)]),0); c=np.clip(t,1.7,4.25)
    for _ in range(3): c=np.convolve(np.pad(c,3,mode='edge'),np.ones(7)/7,'valid')
    TOE[s_]=(np.minimum(c,4.25),t)
def DW(k,s): return float(np.interp(k,KK,TOE[s][0]))
def room(k,s): return float(np.interp(k,KK,TOE[s][1]))      # under 1.2: a house stands on the water, there is no walk
# where a house stands on the water there is no level walk: a walkway of planks on brackets goes round it, over the river
def over(k,s):      # how far a house reaches over the water
    t=0.
    for d in np.arange(.2,4.4,.2):
        if inhouse(*spot(k,s,-d)): t=float(d)+.2
    return t
LEDGE=[]
for s_ in(-1,1):
    r_=[]
    for k in np.arange(3,NP-4,.5):
        if room(k,s_)<1.25:
            if r_ and k-r_[-1][1]<=2.5: r_[-1][1]=k
            else: r_.append([k,k])
    for a_,b_ in r_:
        while a_>3 and room(a_,s_)<2.: a_-=.5
        while b_<NP-4 and room(b_,s_)<2.: b_+=.5
        q_=np.arange(a_-1.,b_+1.01,.5); h_=np.array([over(k,s_) for k in q_]); h_=np.max(np.stack([np.pad(h_,2)[i:i+len(h_)] for i in range(5)]),0)
        if h_.max()>1.7 or len(q_)<5: continue
        for _ in range(2): h_=np.convolve(np.pad(h_,2,mode='edge'),np.ones(5)/5,'valid')
        LEDGE.append((s_,q_,h_))
def ledges(m,name,k0,k1,ox,oz):
    lt=LITE[0]
    for s,q,h in LEDGE:
        I=[i for i in range(len(q)) if k0-1e-6<=q[i]<=k1+1e-6]
        if len(I)<2: continue
        at=lambda i,d,y: (lambda p:(p[0]-ox,walkY(q[i])+y,p[1]-oz))(spot(q[i],s,d)); din=lambda i: .34-h[i]*1.; dout=lambda i: -h[i]-1.45; fl=s>0; st=2 if lt else 1; J=I[::st]+([I[-1]] if I[::st][-1]!=I[-1] else [])
        for i,j in zip(J,J[1:]):
            A,B,C,D_=at(i,din(i),.035),at(j,din(j),.035),at(j,dout(j),.035),at(i,dout(i),.035); f=[A,B,C,D_]; n=np.cross(np.subtract(B,A),np.subtract(D_,A)); up=n[1]>0; m.surf('planks',0x9a7650); uv=((0,q[i]),(0,q[j]),(1.2,q[j]),(1.2,q[i])); m.quad(*(f if up else f[::-1]),uv=uv if up else uv[::-1])
            E0,E1=at(i,dout(i),-.15),at(j,dout(j),-.15); m.surf('planks',0x6a4e34); g=[D_,C,E1,E0]; m.quad(*g); m.quad(*g[::-1])
            if lt: continue
            U0,U1=at(i,din(i),-.15),at(j,din(j),-.15); u=[U0,U1,E1,E0]; m.quad(*(u[::-1] if up else u))
            c=[(A[n_]+B[n_]+C[n_]+D_[n_])/4 for n_ in range(3)]; t=np.subtract(B,A); an=math.atan2(-t[2],t[0]); L_=math.hypot(t[0],t[2]); w=abs(din(i)-dout(i)); m.push((c[0],c[1],c[2]),(0,an,0)); sol(m,-L_/2-.12,L_/2+.12,-w/2,w/2,-.3,0.,'floor'); e=1 if (np.array([math.sin(an),math.cos(an)])@np.array([D_[0]-A[0],D_[2]-A[2]]))>0 else -1; sol(m,-L_/2,L_/2,*sorted((e*(w/2-.10),e*(w/2))),0.,1.02); m.pop()
            m.col(IR); P0,P1=at(i,dout(i)+.07,.03),at(j,dout(j)+.07,.03); [m.tube([(P0[0],P0[1]+y,P0[2]),(P1[0],P1[1]+y,P1[2])],.024 if y>.9 else .013,4,caps=False) for y in(.30,.62,1.0)]
            if (i-I[0])%2==0: m.slab(P0[0]-.03,P0[0]+.03,P0[1]-.1,P0[1]+1.02,P0[2]-.03,P0[2]+.03); b0=at(i,dout(i)+.12,-.16); b1=at(i,.02,-.62); m.tube([b0,b1],.045,4,caps=False); m.tube([at(i,dout(i)+.12,-.19),at(i,.05,-.19)],.05,4,caps=False)
            if (i-I[0])%8==4: m.col(0x1c1c1c); m.slab(P0[0]-.07,P0[0]+.07,P0[1]+1.02,P0[1]+1.06,P0[2]-.07,P0[2]+.07); m.col(0xffdf9c,NIGHT); m.cyl(.05,.16,(P0[0],P0[1]+1.06,P0[2]),n=6); lamp(m,P0[0],P0[1]+1.3,P0[2],0xffd890,6,.6)
# ---- plants, few triangles each: [(color, V, N, F)]. They are stamped into the piece by the hundred
GREENS=(0x3f7a38,0x4c8a3e,0x5a9648,0x35682f); 
def leaf_(c,d,L_,W,n=3,sag=.30,cup=.10,heart=.2,two=True,col=1):
    d=np.array(d,float); d/=np.linalg.norm(d); c=np.array(c,float); s_=np.cross((0,1.,0),d); s_/=max(1e-6,np.linalg.norm(s_)); up=np.cross(d,s_); up=up if up[1]>0 else -up; V=[]; F=[]
    for j in range(n+1):
        f=-heart+(1+heart)*j/n; w=0. if j==n else W/2*math.sin(math.pi*min(1,((j+.42)/(n+.25))**.72))**.8; q=c+d*L_*f-np.array([0,sag*L_*max(0,f)**2,0]); V+=[q+s_*w+up*cup*w,q,q-s_*w+up*cup*w]
    for j in range(n): z=j*3; F+=[(z,z+3,z+4),(z,z+4,z+1),(z+1,z+4,z+5),(z+1,z+5,z+2)] if j<n-1 else [(z,z+4,z+1),(z+1,z+4,z+2)]
    V=np.array(V); F=np.array(F); A=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); F=np.where((A@up)[:,None]<0,F[:,::-1],F); N=np.tile(up*.8+np.array([0,.6,0]),(len(V),1)); o=[(col,V,N,F)]
    if two: o.append((3 if isinstance(col,int) and col<4 else col,V,-N,F[:,::-1]))
    return o
def stalk(a,b,r,col=3):
    a,b=np.array(a,float),np.array(b,float); V=[];F=[]
    for q in(a,b):
        for k in range(3): V.append(q+np.array([math.cos(k*TAU/3)*r,0,math.sin(k*TAU/3)*r]))
    for k in range(3): l=(k+1)%3; F+=[(k,k+3,l),(l,k+3,l+3)]
    V=np.array(V); N=V-np.repeat(np.stack([a,b]),3,0); return [(col,V,N,np.array(F))]
def ears(R):
    o=[]; n=7
    for i in range(n): a=i*2.39996+R.uniform(-.2,.2); h=R.uniform(.5,1.2)*(1 if i%3 else .65); r=.16+.36*i/n; q=(math.cos(a)*r,h,math.sin(a)*r); o+=stalk((math.cos(a)*.05,-.1,math.sin(a)*.05),q,.018); o+=leaf_(q,(math.cos(a),-.45,math.sin(a)),R.uniform(.44,.66),R.uniform(.38,.52),3,col=R.choice((0,1,1,2)))
    return o
def fern(R): return [e for i in range(11) for e in frond(i*2.39996+R.uniform(-.3,.3),R.uniform(.55,.8),R)]
def frond(a,L_,R):
    V=[];F=[]; d=np.array([math.cos(a),0,math.sin(a)]); s_=np.array([-math.sin(a),0,math.cos(a)]); n=3
    for j in range(n+1): f=j/n; q=d*L_*(.05+.9*f)+np.array([0,L_*(1.05*f-1.05*f*f)+.05,0]); w=.085*math.sin(math.pi*min(1,.18+.82*f))*(0 if j==n else 1); V+=[q+s_*w,q-s_*w]
    for j in range(n): z=j*2; F+=[(z,z+2,z+3),(z,z+3,z+1)] if j<n-1 else [(z,z+2,z+1)]
    V=np.array(V); F=np.array(F); A=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); F=np.where(A[:,1:2]<0,F[:,::-1],F); N=np.tile(np.array([0,1.,0])+d*.2,(len(V),1)); return [(R.choice((1,2)),V,N,F),(3,V,-N,F[:,::-1])]
def bloom(c,r,col,n=4,up=.5,a0=0.):
    V=[np.array(c,float)]; F=[]
    for k in range(2*n): a=a0+k*math.pi/n; q=r if k%2==0 else r*.45; V.append(np.array(c)+np.array([math.cos(a)*q,r*up*(1 if k%2==0 else .4),math.sin(a)*q]))
    for k in range(2*n): F.append((0,1+(k+1)%(2*n),1+k))
    V=np.array(V); N=np.tile(np.array([0,1.,0]),(len(V),1)); F=np.array(F); return [(col,V,N,F),(col,V,-N,F[:,::-1])]
def canna(R,col=0xe0452c):
    o=[]
    for i in range(4):
        x,z=R.uniform(-.32,.32),R.uniform(-.32,.32); h=R.uniform(.95,1.45); b=R.uniform(0,6.3); o+=stalk((x,-.1,z),(x,h,z),.02)
        for j in range(3): o+=leaf_((x,h*(.12+.24*j),z),(math.cos(b+j*2.4),1.25-.2*j,math.sin(b+j*2.4)),R.uniform(.46,.6),.2,3,heart=.04,cup=.3,col=R.choice((0,1,2)))
        o+=bloom((x,h+.03,z),.11,col,4,.9,b)+bloom((x+.03,h-.08,z-.04),.09,col,4,.6,b+1)
    return o
def calad(R,col=0xe2607e):
    o=[]
    for i in range(11): a=i*2.39996; r=.36*math.sqrt((i+.5)/11); q=(math.cos(a)*r,.36-.42*r,math.sin(a)*r); L_=R.uniform(.22,.3); o+=leaf_(q,(math.cos(a),-.3,math.sin(a)),L_,L_*.8,2,two=False,col=R.choice((1,2)),heart=.26); o+=leaf_((q[0],q[1]+.012,q[2]),(math.cos(a),-.3,math.sin(a)),L_*.66,L_*.5,2,two=False,col=col,heart=.2)
    return o
def banana(R):
    H_=R.uniform(1.3,1.9); o=stalk((0,-.1,0),(.02,H_,0),.09,0x8a8a4c)
    for i in range(7): a=i*2.4; el=1.15-.13*i; o+=leaf_((0,H_-.05,0),(math.cos(a)*math.cos(el),math.sin(el),math.sin(a)*math.cos(el)),R.uniform(1.2,1.6),.46,4,sag=.55,heart=.0,cup=.2,col=R.choice((1,2,2)))
    return o
_b=None
def bush_(R,flower=None,k=1.):
    from m_tree import ico
    V0,F0=ico(1); o=[]
    for c,r in(((0,.42*k,0),.52*k),((.34*k,.34*k,.12*k),.38*k),((-.3*k,.36*k,-.16*k),.42*k)): V=V0*(1+.2*np.array([MN.noise(Vector(v*1.9+np.array(c)*3+R.uniform(0,9))) for v in V0])[:,None])*r*np.array([1,.86,1])+np.array(c); keep=V0[F0].mean(1)[:,1]>-.62; o.append((R.choice((0,1)) if flower is None else 1,V,V0*.7+np.array([0,.5,0]),F0[keep]))
    if flower:
        for i in range(12): a=R.uniform(0,6.3); y=R.uniform(.1,.95); q=math.sqrt(1-y*y); o+=bloom((math.cos(a)*q*.56*k,.42*k+y*.46*k,math.sin(a)*q*.56*k),.075,flower,3,.5,a)[:1]
    return o
def vine(R,w,h):      # a curtain of leaves hanging over a wall that faces +z
    V=[];N=[];F=[];o=[[],[],[]]; n=int(w*h*44)
    for i in range(n):
        x=R.uniform(-w/2,w/2); lo=h*(.35+.65*abs(math.sin(x*2.3+w)))*(1-(2*abs(x)/w)**3*.6); y=-lo*R.random()**.8; q=R.uniform(.12,.21); a=R.uniform(-.6,.6); z=R.uniform(.03,.12); c,s=math.cos(a)*q,math.sin(a)*q; o[R.randrange(3)].append(((x,y+q*.4,z),(x-c*.7,y,z+.03),(x+s*.6,y-q*1.2,z+.05),(x+c*.7,y+.0,z+.02)))
    r=[]
    for i,l in enumerate(o):
        if l: V=np.array(l).reshape(-1,3); F=np.arange(len(V)).reshape(-1,4); F=np.concatenate([F[:,(0,1,2)],F[:,(0,2,3)]]); r.append((i,V,np.tile(np.array([0,.35,1.]),(len(V),1)),F))
    return r
class Bed:      # collects plants by color and puts them down in one go
    def __init__(s,m): s.m=m; s.q={}
    def put(s,parts,x,y,z,a,k=1.):
        c,n=math.cos(a),math.sin(a); M=np.array([[c,0,n],[0,1,0],[-n,0,c]])
        for col,V,N,F in parts: L_=s.q.setdefault(col,[[],[],[],0]); L_[0].append(V@M.T*k+np.array([x,y,z])); L_[1].append(N@M.T); L_[2].append(F+L_[3]); L_[3]+=len(V)
    def done(s):
        for col,(V,N,F,_) in s.q.items(): s.m.col(GREENS[col] if isinstance(col,int) and col<4 else col,WIND); s.m.ao=.3; raw(s.m,np.concatenate(V),np.concatenate(N),np.concatenate(F),cast=False)
        s.m.ao=1.
AIR=json.load(open(WK+'river_air.json')) if os.path.exists(WK+'river_air.json') else []      # python3 m_river.py --air STREET ...: tables and chairs of the maker in the air over the walk
def PIECE_OF(x,z): return min(PIECES,key=lambda n: min(math.dist((x,z),PR[int(k)][:2]) for k in np.linspace(PIECES[n][0],PIECES[n][1],9)))
def find_air(names):
    o=[]
    for n in names:
        H=json.load(open(WK+'../streets/'+n+'.json'))
        for k,l in H['props'].items():
            if k in('papel','flagpole') or re.match(r'float|bunting|wire',k): continue
            for p in l:
                d=np.hypot(PR[:,0]-p[0],PR[:,1]-p[2]); i=int(d.argmin())
                if d[i]<HWR+4.6 and p[1]-G(p[0],p[2])>.7: o.append([p[0],p[2]]); print('in the air:',k,p[:3])
    json.dump(o,open(WK+'river_air.json','w')); print(len(o))
PLACES=[]      # --places FILE: where the stairs and footbridges are, for tests
EDGE=[LineString([spot(k,s_,0.) for k in np.arange(0,NP-1,.5)]) for s_ in(-1,1)]
ACROSS=[(-187.2,272.6,-181.2,273.9),(-186.4,280.8,-181.5,284.2),(-185.6,288.8,-181.0,292.2),(-221.2,120.2,-216.4,121.7),(-384.4,91.6,-378.6,96.8)]      # fences and signboards of the city maker's yards that end on the walk or in the water
def dry(r,ox,oz,k=0):      # what is cleared must not reach the water's edge: the stones of the quay whose middle lies in it would go too
    x0,z0,x1,z1=r; b=Polygon([(x0+ox,z0+oz),(x1+ox,z0+oz),(x1+ox,z1+oz),(x0+ox,z1+oz)])
    if min(e.distance(b) for e in EDGE)>.10: return [r]
    w,h=x1-x0,z1-z0
    if max(w,h)<.42 or k>8: return []
    if w>=h: c=round((x0+x1)/2,2); return dry([x0,z0,c,z1],ox,oz,k+1)+dry([c,z0,x1,z1],ox,oz,k+1)
    c=round((z0+z1)/2,2); return dry([x0,z0,x1,c],ox,oz,k+1)+dry([x0,c,x1,z1],ox,oz,k+1)
L={}
ST=0xcdbb98; CAP=0xdccfb0; IR=0x23262a
def strip(m,A,B,uvs=2.4,flip=False,u0=0.):      # quads between two lines of points
    u=u0
    for i in range(len(A)-1):
        w=math.dist(A[i],A[i+1]); h0,h1=math.dist(A[i],B[i]),math.dist(A[i+1],B[i+1]); q=(A[i],A[i+1],B[i+1],B[i]); uv=((u/uvs,0),((u+w)/uvs,0),((u+w)/uvs,h1/uvs),(u/uvs,h0/uvs)); m.quad(*(q if not flip else q[::-1]),uv=uv if not flip else uv[::-1]); u+=w
BLD=[(o[3],o[4],3e8+o[0]) for o in D['dt']]+[([(x+u*math.cos(a)+v*math.sin(a),z-u*math.sin(a)+v*math.cos(a)) for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))],y,i) for i,x,z,w,d,a,y in D['lots'] if w*d>120]
def fronts(m,name,ox,oz,walls_,bed):      # the feet of the houses along the river, bare concrete in the city maker's version: stone or brick, arched windows of the bars down there, awnings, lanterns, flower boxes
    lt=LITE[0]; n_=0
    for P,py,bid in BLD:
        R=random.Random(int(bid)); q=Polygon(P); layer,col,tc=R.choice((('ashlar',0xd0bf9c,0xe6dcc4),('rubble',0xc6b592,0xddd0b2),('brick',0xb06248,0xd8c8a8),('limestone',0xdcd0b4,0xc8b898),('brick',0x9c5440,0xcdbb98))); aw=R.choice(((0xb8342c,0xf2ead6),(0x2c6a4c,0xf2ead6),(0x2f5688,0xf2ead6),(0xd08a2a,0xf2ead6))); fc=R.choice((0x24282a,0x5a2a20,0x22443a))
        for i in range(len(P)):
            a,b=np.array(P[i],float),np.array(P[(i+1)%len(P)],float); L_=math.dist(a,b)
            if L_<2.6: continue
            mid=(a+b)/2; k=int(np.hypot(PR[:,0]-mid[0],PR[:,1]-mid[1]).argmin())
            if math.dist(mid,PR[k][:2])>HWR+13+L_/2: continue
            t=(b-a)/L_; n=np.array([t[1],-t[0]]); n=n if not q.contains(Point(*(mid+n*.25))) else -n; yaw=math.atan2(n[0],n[1]); nb=max(1,round(L_/4.2)); w=L_/nb
            for j in range(nb):
                c=a+t*(j+.5)*w; k=int(np.hypot(PR[:,0]-c[0],PR[:,1]-c[1]).argmin()); r=PR[k][:2]-c; dist=math.hypot(*r)
                if dist>HWR+12 or (r@n)<.35*dist or PIECE_OF(*c)!=name or inhouse(*(c+n*1.1)) or road_d(*(c+n*.6))<1.: continue
                g=min(G(*(c+n*.4+t*e*w*.45)) for e in(-1,-.5,0,.5,1)); gt=max(G(*(c+n*.4+t*e*w*.3)) for e in(-1,0,1)); H=py-g
                sd=1 if (c-PR[k][:2])@np.array([-TG[k][1],TG[k][0]])>0 else -1
                if H<1.3 or any(s_==sd and ka-.5<=k<=kb+.5 for ka,kb,s_ in walls_): continue
                p=c+n*.17; m.push((p[0]-ox,0,p[1]-oz),(0,yaw,0)); y1=py-.02; hs=[]; sill=gt+.75; h=min(1.8,py-.42-sill); ww=min(1.9,w-1.1)
                if h>1.0 and ww>.9: hs=[dict(p=arch(0,sill,ww,h,min(.6,h*.4)),d=.26,fill='glass',room=(SHOP if (n_+j)%3 else HALL,gt),frame=fc,bars=(3,2),rev=tc)]
                big(m,layer,stains(col,.10,.45,int(bid)%97,0.),1.); wall(m,[(-w/2-.02,g-.5),(w/2+.02,g-.5),(w/2+.02,y1),(-w/2-.02,y1)],hs); m.surf('concrete',tc); m.slab(-w/2-.03,w/2+.03,y1-.16,y1+.02,-.1,.07)
                if not lt:
                    if j in(0,nb-1): e=-1 if j==0 else 1; m.surf(layer,col); m.slab(*sorted((e*(w/2-.02),e*(w/2+.04))),g-.5,y1,-.3,.03)
                    if hs:
                        m.surf('concrete',tc); trim(m,hs[0]['p'],.14,.06)
                        if n_%5 in(0,1,2): awn(m,ww+.6,.95,sill+h+.22,.03,*aw,.42,8)
                        elif n_%5==3: m.col(0x4a3626); m.slab(-ww/2,ww/2,sill-.30,sill-.04,.02,.30); [bed.put(calad(R,0xe2607e) if u%2 else bush_(R,0xe0452c,.42),p[0]-ox+math.cos(yaw)*x+math.sin(yaw)*.17,sill-.22,p[1]-oz-math.sin(yaw)*x+math.cos(yaw)*.17,yaw+u,.8) for u,x in enumerate(np.arange(-ww/2+.25,ww/2,.42))]
                    if n_%2==0 and w>2.4 and gt+2.7<y1: x=-w/2+.02; y=gt+2.15; m.col(IR); m.slab(x-.03,x+.03,y+.36,y+.42,0,.36); m.slab(x-.12,x+.12,y+.30,y+.36,.24,.48); m.col(0xffdf9c,NIGHT); m.slab(x-.08,x+.08,y,y+.30,.28,.44); lamp(m,x,y+.1,.6,0xffcf86,9,.8)
                m.pop(); n_+=1
    return n_
def riverpiece(name,k0,k1,bridges=(),seed=1,cafe=()):
    def f():
        m=Land('bld_'+name); lt=LITE[0]; R=random.Random(seed); bed=Bed(m); ox,oz=ORG[name]; W3=lambda k,s,d,y: (lambda p:(p[0]-ox,y,p[1]-oz))(spot(k,s,d)); step=.5 if not lt else 2.; m.meta['bare']=[]; m.meta['at']=[ox,oz]; walls_=[]; m.meta['bare']+=[[round(x-ox-.6,1),round(z-oz-.6,1),round(x-ox+.6,1),round(z-oz+.6,1)] for x,z in AIR if PIECE_OF(x,z)==name]+[[round(a_-ox,2),round(b_-oz,2),round(c_-ox,2),round(d_-oz,2)] for a_,b_,c_,d_ in ACROSS if PIECE_OF((a_+c_)/2,(b_+d_)/2)==name]; lantern=0
        for s in(-1,1):
            fl=s>0      # which way round a face of the bank looks at the river
            ok=[room(k,s)>1.2 and behind(k,s)>DW(k,s)+.8 for k in np.arange(k0,k1+.01,.5)]; runs=[]; i=0
            while i<len(ok):
                if ok[i]:
                    j=i
                    while j+1<len(ok) and ok[j+1]: j+=1
                    if j-i>=4: runs.append((k0+i*.5,k0+j*.5))
                    i=j
                i+=1
            for a,b in runs:
                segs=[]; k=a; tall=R.random()<.5
                while k<b-1e-6:
                    l=R.uniform(5.,9.); e=b if b-(k+l)<4. else k+l; near=min(behind(q,s) for q in np.linspace(k,e,5)); segs.append([k,e,'B' if tall or near<8.4 else 'A',near]); tall=not tall; k=e
                for kb_ in bridges:      # a bridge ends on a terrace behind a wall
                    l=[q for q in segs if q[0]<kb_+1.6 and q[1]>kb_-1.6]
                    if l: i0,i1=segs.index(l[0]),segs.index(l[-1]); segs[i0:i1+1]=[[l[0][0],l[-1][1],'B',min(q[3] for q in l)]]
                # one flight of stairs in every run
                St=None; wide=lambda q: min(DW(v,s) for v in np.linspace((q[0]+q[1])/2-2.6,(q[0]+q[1])/2+2.6,5)); bend=lambda q: (lambda P_: max(abs(float((P_[-1]-P_[0])[0]*(v-P_[0])[1]-(P_[-1]-P_[0])[1]*(v-P_[0])[0]))/float(np.linalg.norm(P_[-1]-P_[0])) for v in P_))(np.array([spot((q[0]+q[1])/2+e,s,0.) for e in np.linspace(-3.4,3.4,9)])); c=[q for q in segs if q[1]-q[0]>=5.4 and wide(q)>3.3 and bend(q)<.32 and q[3]>6. and not any(q[0]<kb_<q[1] for kb_ in bridges)]; c.sort(key=wide)
                if c: q=c[-1]; q[2]='B'; St=((q[0]+q[1])/2-2.6,(q[0]+q[1])/2+2.6)
                for q in segs:
                    if q[2]=='B' and not(St and q[0]-.1<=(St[0]+St[1])/2<=q[1]+.1) and not any(q[0]<=kb_<=q[1] for kb_ in bridges) and np.mean([max(G(*spot(v,s,min(q[3]-.3,DW(v,s)+e))) for e in(2.4,4.4))-walkY(v) for v in np.linspace(q[0],q[1],5)])<1.55: q[2]='A'
                for ka,kb,kind,near in segs:
                    K=np.linspace(ka,kb,max(2,int(round((kb-ka)/step))+1)); V=lambda q,dd,y: W3(q,s,DW(q,s)+dd,y); T=[max(G(*spot(q,s,d)) for d in(min(near-.4,DW(q,s)+2.4),min(near-.3,DW(q,s)+3.4),min(near-.2,DW(q,s)+4.4))) for q in K]; T=list(np.convolve(np.pad(T,3,mode='edge'),np.ones(7)/7,'valid')) if len(T)>4 else T; Wy=[walkY(q) for q in K]; n=len(K); back=lambda q: max(.45,min(near-.12-DW(q,s),4.4)); turn=lambda q,e=.2: (lambda A,B: math.atan2(B[0]-A[0],B[2]-A[2])+(math.pi/2 if s>0 else -math.pi/2))(V(q-e,0,0),V(q+e,0,0))
                    if not lt:      # nothing of the city's own may stand in the walls and beds: small oblongs along the line
                        for q in np.arange(ka+.4,kb,.8):
                            if DW(q,s)<(3.6 if kind=='B' else 3.): x,_,z=V(q,1.05,0); m.meta['bare'].append([round(x-.62,2),round(z-.62,2),round(x+.62,2),round(z+.62,2)])
                    if kind=='B':
                        walls_.append((ka,kb,s)); rgb_=stains(ST,.10,.45,seed*7+int(ka),0.); m.surf('ashlar' if R.random()<.55 else 'rubble',rgb_,1.); strip(m,[V(q,0,w-.5) for q,w in zip(K,Wy)],[V(q,0,t) for q,t in zip(K,T)],flip=fl)
                        for q,t,g in((K[0],T[0],0),(K[-1],T[-1],1)): strip(m,[V(q,0,t-4.2),V(q,back(q),t-4.2)],[V(q,0,t),V(q,back(q),t)],flip=(g==0)==(s>0))      # its two ends
                        m.surf('limestone',0xc9b99a,1.2); strip(m,[V(q,.4,t+.03) for q,t in zip(K,T)],[V(q,back(q),t+.03) for q,t in zip(K,T)],flip=fl)      # the terrace up there
                        gap=lambda q: St and ka<=St[1]<=kb+1 and St[1]-1.75<q<St[1]-.12 or any(abs(q-kb_)<.95 for kb_ in bridges); m.surf('concrete',CAP)
                        for i in range(n-1):
                            if gap((K[i]+K[i+1])/2): continue
                            q=K[i:i+2]; t=T[i:i+2]
                            for (d0,y0),(d1,y1) in(((-.10,-.06),(-.10,.14)),((-.10,.14),(.42,.14)),((.42,.14),(.42,-.02))): strip(m,[V(q[0],d0,t[0]+y0),V(q[1],d0,t[1]+y0)],[V(q[0],d1,t[0]+y1),V(q[1],d1,t[1]+y1)],flip=fl)
                        if not lt:
                            c=max(1,round((kb-ka)/2.))
                            for j in range(c):      # solids: the wall, the terrace behind it
                                qa,qb=ka+(kb-ka)*j/c,ka+(kb-ka)*(j+1)/c; mid=(qa+qb)/2; A,B=V(qa,0,0),V(qb,0,0); yaw=math.atan2(B[0]-A[0],B[2]-A[2]); l=math.hypot(B[0]-A[0],B[2]-A[2]); t=float(np.interp(mid,K,T)); w=walkY(mid); p0=V(mid,back(mid)/2,0)
                                m.cols.append([round(p0[0],2),round(p0[2],2),round(back(mid),2),round(l+.1,2),round(yaw,4),round(w-.5,2),round(t+.03,2),'floor'])
                            i=0
                            while i<n-1:      # the railing: solid exactly where it is drawn, up to two meters at a time
                                if gap((K[i]+K[i+1])/2): i+=1; continue
                                j=i+1
                                while j<n-1 and j-i<4 and not gap((K[j]+K[j+1])/2): j+=1
                                A,B=V(K[i],.16,0),V(K[j],.16,0); m.cols.append([round((A[0]+B[0])/2,2),round((A[2]+B[2])/2,2),.4,round(math.hypot(B[0]-A[0],B[2]-A[2]),2),round(math.atan2(B[0]-A[0],B[2]-A[2]),4),round(min(T[i:j+1])-.2,2),round(max(T[i:j+1])+1.12,2),'']); i=j
                            m.col(IR)      # iron railing on the cap, pillars, lanterns, vines
                            for i in range(0,n-1):
                                if gap((K[i]+K[i+1])/2): continue
                                q=K[i:i+2]; t=T[i:i+2]
                                for y in(.34,.62,.92):
                                    for dd,g in((.10,0),(.13,1)): strip(m,[V(q[0],dd,t[0]+y+.14),V(q[1],dd,t[1]+y+.14)],[V(q[0],dd,t[0]+y+.18),V(q[1],dd,t[1]+y+.18)],flip=fl if g==0 else not fl)
                                if i%2==0: x,y,z=V(q[0],.12,t[0]); m.slab(x-.022,x+.022,y+.1,y+1.16,z-.022,z+.022)
                            for q in np.arange(ka+1.6,kb-1.,2.7):
                                if St and St[0]-.8<q<St[1]+.8 or any(abs(q-kb_)<1.2 for kb_ in bridges): continue
                                t=float(np.interp(q,K,T)); w=walkY(q); x,_,z=V(q,0,0); m.push((x,0,z),(0,turn(q),0)); m.surf('ashlar',rgb_); m.slab(-.34,.34,w-.5,t-.05,-.1,.16); m.surf('concrete',CAP); m.slab(-.40,.40,t-.06,t+.16,-.1,.24); lantern+=1
                                if lantern%2==0: m.col(IR); m.slab(-.03,.03,w+2.36,w+2.42,.1,.42); m.slab(-.13,.13,w+2.28,w+2.34,.30,.56); m.col(0xffdf9c,NIGHT); m.slab(-.085,.085,w+1.98,w+2.28,.345,.515); lamp(m,0,w+2.1,.6,0xffcf86,11,1.25)
                                m.pop()
                            q=ka+1.
                            while q<kb-1.:
                                w_=R.uniform(1.5,3.2)
                                if not(St and St[0]-1.6<q+w_/4<St[1]+1.) and R.random()<.75: x,_,z=V(q+w_/4,-.10,0); bed.put(vine(R,w_,R.uniform(.7,1.9)),x,float(np.interp(q+w_/4,K,T))+.12,z,turn(q+w_/4,w_/4))
                                q+=w_/2+R.uniform(.2,1.4)
                            if R.random()<.8:      # plants at the foot of the wall
                                for q in np.arange(ka+.6,kb-.5,.55):
                                    if St and St[0]-.7<q<St[1]+.7: continue
                                    x,_,z=V(q,-R.uniform(.18,.36),0); bed.put(ears(R) if R.random()<.12 and DW(q,s)>3.4 else fern(R) if R.random()<.5 else calad(R,R.choice((0xe2607e,0xf0d8d8,0xd84868))),x,G(x+ox,z+oz)-.02,z,R.uniform(0,6.3),R.uniform(.95,1.35))
                    else:
                        m.surf('rubble',stains(ST,.10,.45,seed*5+int(ka),0.),1.); f0=-.24; strip(m,[V(q,f0,w-.4) for q,w in zip(K,Wy)],[V(q,f0,w+.42) for q,w in zip(K,Wy)],flip=fl); m.surf('concrete',CAP)
                        for (d0,y0),(d1,y1) in(((f0-.06,.40),(f0-.06,.52)),((f0-.06,.52),(f0+.34,.52)),((f0+.34,.52),(f0+.34,.2))): strip(m,[V(q,d0,w+y0) for q,w in zip(K,Wy)],[V(q,d1,w+y1) for q,w in zip(K,Wy)],flip=fl)
                        DS=(.08,.55,1.05,1.6,2.2,2.9,3.6,4.4) if not lt else (.08,1.3,2.7,4.2); end=DS[-1]; lift=lambda q,d: (max(GM(*spot(q,s,DW(q,s)+d)) if d<end else G(*spot(q,s,DW(q,s)+d)),walkY(q)+.30 if d<.2 else -99)+(.10 if d<end else -.12)) if not lt else G(*spot(q,s,DW(q,s)+d))+(.2 if d<.2 else .1+R.uniform(.2,1.1) if d<end else 0)
                        m.surf('leaf',stains(0x44743a,.26,.9,seed*3+int(ka),0.),1.); bk={q:max(.45,min(behind(q,s)-.02-DW(q,s),4.4)) for q in K}; rows=[[V(q,min(dd,bk[q]),lift(q,min(dd,bk[q]))) for q in K] for dd in DS]; [strip(m,A,B,1.6,flip=fl) for A,B in zip(rows,rows[1:])]
                        if not lt:
                            c=max(1,round((kb-ka)/2.))
                            for j in range(c): qa,qb=ka+(kb-ka)*j/c,ka+(kb-ka)*(j+1)/c; A,B=V(qa,f0+.14,0),V(qb,f0+.14,0); w=walkY((qa+qb)/2); m.cols.append([round((A[0]+B[0])/2,2),round((A[2]+B[2])/2,2),.4,round(math.hypot(B[0]-A[0],B[2]-A[2])+.05,2),round(math.atan2(B[0]-A[0],B[2]-A[2]),4),round(w-.4,2),round(w+.52,2),''])
                            def sow(d0,d1,gap_,make,k0_=.85,k1_=1.2):
                                q=ka+.3+R.uniform(0,.4)
                                while q<kb-.3:
                                    dd=R.uniform(d0,d1)
                                    if dd<back(q)-.3: x,_,z=V(q,dd,0); bed.put(make(),x,G(x+ox,z+oz)+.04 if dd>.3 else max(G(x+ox,z+oz),walkY(q)+.32),z,R.uniform(0,6.3),R.uniform(k0_,k1_))
                                    q+=gap_*R.uniform(.7,1.3)/2
                            for u,q in enumerate(np.arange(ka+1.2,kb-.6,1.6)):      # low lamps in the wall of the bed
                                x,y,z=V(q,f0+.14,walkY(q)+.52); m.push((x,y,z),(0,turn(q),0)); m.col(IR); m.slab(-.07,.07,0,.05,-.07,.07); m.slab(-.08,.08,.24,.28,-.08,.08); m.col(0xffdf9c,NIGHT); m.slab(-.055,.055,.05,.24,-.055,.055); m.pop()
                                if u%3==0: lamp(m,x,y+.5,z,0xffcf86,8,.8)
                            pal=R.choice((0xe2607e,0xf0d8d8,0xd84868)); cn=R.choice((0xe0452c,0xf0a02c,0xe0452c)); sow(.15,.55,1.1,lambda: calad(R,pal) if R.random()<.5 else fern(R)); sow(1.0,2.1,1.5,lambda: ears(R) if R.random()<.62 else canna(R,cn),.9,1.25); sow(2.4,3.8,4.2,lambda: banana(R) if R.random()<.5 else bush_(R,R.choice((0xe04a6a,0xf0c040,None,0xf4f0ea)),R.uniform(1.,1.5)),.95,1.25)
                # ---- the stairs: along the wall, up to a gap in the railing
                if St:
                    PLACES.append(dict(kind='stairs',piece=name,foot=[round(float(v),1) for v in spot(St[0]-1.,s,DW(St[0],s)-.95)],top=[round(float(v),1) for v in spot(St[1]-.4,s,DW(St[1],s)+1.6)])) if not lt else None; s0,s1=St; q_=[g for g in segs if g[0]<=s1-.4<=g[1]][0]; top=max(G(*spot(s1-.4,s,min(q_[3]-.3,DW(s1,s)+e))) for e in(2.4,3.4,4.4)); w=walkY(s0); H_=top+.03-w; off=min(DW(v,s) for v in np.linspace(s0,s1,7))-.95; A=np.array(W3(s0,s,off,0)); B=np.array(W3(s1,s,off,0)); L_=math.hypot(*(B-A)[[0,2]]); yaw=math.atan2(B[0]-A[0],B[2]-A[2]); hw=.92; land_=1.7; ex=max(.75,max(DW(v,s) for v in np.linspace(s1-1.7,s1-.2,5))-off-hw+.55); run=L_-land_; n=max(8,round(H_/.17)) if not lt else 5; m.push((A[0],w,A[2]),(0,yaw,0)); side=1 if s<0 else -1      # +x is to the river when s<0? (checked below)
                    m.meta['bare']+=[[round(x_-ox-.62,2),round(z_-oz-.62,2),round(x_-ox+.62,2),round(z_-oz+.62,2)] for x_,z_ in [spot(q,s,1.05) for q in np.arange(St[0]-1.8,St[1]+1.4,.6)]]      # nobody's table beside the flight
                    m.meta['bare']+=[[round(x_-ox-.7,2),round(z_-oz-.7,2),round(x_-ox+.7,2),round(z_-oz+.7,2)] for x_,z_ in [spot(q,s,DW(St[0],s)-.95) for q in np.arange(St[0]-2.,St[0]-.1,.6)]]      # nor a tree or a chair before the lowest step
                    r_=np.array(W3((s0+s1)/2,s,0.,0))-np.array(W3((s0+s1)/2,s,off,0)); side=1 if (r_[0]*math.cos(yaw)-r_[2]*math.sin(yaw))>0 else -1; m.surf('limestone',0xd2c3a2,1.1)
                    for i in range(n): z0,z1=run*i/n,run*(i+1)/n; y0,y1=H_*i/n,H_*(i+1)/n; m.quad((-hw,y0,z0),(-hw,y1,z0),(hw,y1,z0),(hw,y0,z0),uv=((0,0),(0,.1),(.8,.1),(.8,0))) if 0 else m.quad((hw,y0,z0),(-hw,y0,z0),(-hw,y1,z0),(hw,y1,z0),uv=((0,0),(.8,0),(.8,.1),(0,.1))); m.quad((hw,y1,z0),(-hw,y1,z0),(-hw,y1,z1),(hw,y1,z1),uv=((0,0),(.8,0),(.8,.14),(0,.14)))
                    m.quad((hw,H_,run),(-hw,H_,run),(-hw,H_,L_),(hw,H_,L_),uv=((0,0),(.8,0),(.8,.7),(0,.7))); x0,x1=sorted((side*(hw-.02),side*(hw+.30))); m.surf('ashlar',stains(ST,.10,.45,seed*3+5,.10)); xo=side*(hw+.30); xi=side*(hw-.02); O=[(0,-.5),(L_,-.5),(L_,H_+.95),(run,H_+.95),(0,.95)]
                    P_=[(xo,y,z) for z,y in O]; I_=[(xi,y,z) for z,y in O]; m.mesh(P_+I_,[(0,1,2,3,4) if side<0 else (4,3,2,1,0),(9,8,7,6,5) if side<0 else (5,6,7,8,9)]+[((i+1)%5,i,i+5,(i+1)%5+5) if side<0 else (i,(i+1)%5,(i+1)%5+5,i+5) for i in range(5)])
                    for z,g in((0.,1),(L_,0)):      # the end by the landing is closed by a wall
                        if g==0: m.quad(*((( -hw-.02,-.5,z),(hw+.02,-.5,z),(hw+.02,H_+.95,z),(-hw-.02,H_+.95,z))),uv=((0,0),(.8,0),(.8,1.6),(0,1.6))); m.quad(*(((hw+.02,-.5,z-.25),(-hw-.02,-.5,z-.25),(-hw-.02,H_+.95,z-.25),(hw+.02,H_+.95,z-.25))),uv=((0,0),(.8,0),(.8,1.6),(0,1.6))); m.quad((hw+.02,H_+.95,z-.25),(-hw-.02,H_+.95,z-.25),(-hw-.02,H_+.95,z),(hw+.02,H_+.95,z))
                    if not lt:
                        k_=max(1,round(H_/.34)); [sol(m,-hw,hw,run*i/k_,run*(i+1)/k_,-.5,H_*(i+1)/k_,'floor') for i in range(k_)]; sol(m,-hw,hw,run,L_-.2,-.5,H_,'floor'); x0,x1=sorted((xo,xi)); [sol(m,x0,x1,L_*i/5,L_*(i+1)/5,-.5,min(H_,H_*(i+1)/5*L_/run)+.95) for i in range(5)]; sol(m,-hw,hw,L_-.25,L_,-.5,H_+.95); lamp(m,0,H_+2.,L_-.5,0xffcf86,9,.7)
                        x_=side*(-hw-ex+.15); sol(m,min(x_,-x_*0-side*hw),max(x_,-side*hw),run,L_-.2,H_-.6,H_,'floor')
                        m.meta['bare'].append([round(min(A[0],B[0])-1.1,1),round(min(A[2],B[2])-1.1,1),round(max(A[0],B[0])+1.1,1),round(max(A[2],B[2])+1.1,1)])
                    # the step from the landing to the terrace, over the wall
                    m.surf('limestone',0xd2c3a2,1.1); xa,xb=sorted((-side*(hw-.05),-side*(hw+ex))); m.quad((xb,H_+.012,run),(xa,H_+.012,run),(xa,H_+.012,L_-.25),(xb,H_+.012,L_-.25)); m.pop()
        for kb_ in bridges:
            ends=[]
            for s in(-1,1): d=min(7.2,behind(kb_,s)-.9,DW(kb_,s)+2.9); q_=behind(kb_,s); ends.append((spot(kb_,s,d),max(G(*spot(kb_,s,min(q_-.3,DW(kb_,s)+e))) for e in(2.4,3.4,4.4))+.03))
            (A,ya),(B,yb)=ends; w=walkY(kb_); PLACES.append(dict(kind='footbridge',piece=name,one_end=[round(float(v),1) for v in A],other_end=[round(float(v),1) for v in B])) if not lt else None; footbridge(m,(A[0]-ox,ya,A[1]-oz),(B[0]-ox,yb,B[1]-oz),1.55,hump(kb_,A,ya,B,yb,w),w-ya-.4,stains(ST,.12,.45,seed*11+int(kb_),.12),.84,0xb8a888,box=3.)
            if not lt:
                for (p,y),(q,_) in((ends[0],ends[1]),(ends[1],ends[0])):
                    a=math.atan2(q[0]-p[0],q[1]-p[1])
                    m.push((p[0]-ox,y,p[1]-oz),(0,a,0)); m.surf('limestone',0xd2c3a2,1.1); m.slab(-.98,.98,-.7,.02,-1.25,.12); sol(m,-.98,.98,-1.25,.35,-.7,.02,'floor'); m.pop()      # a threshold: the bank falls away between the terrace and the arch
                    for e in(-1,1): x,z=p[0]-ox+math.cos(a)*e*1.42,p[1]-oz-math.sin(a)*e*1.42; m.push((x,y-.6,z),(0,a,0)); m.surf('ashlar',ST); m.slab(-.32,.32,0,1.75,-.32,.32); m.surf('concrete',CAP); m.slab(-.4,.4,1.75,1.92,-.4,.4); m.col(IR); m.cyl(.03,.5,(0,1.9,0),n=6); m.slab(-.12,.12,2.72,2.78,-.12,.12); m.col(0xffdf9c,NIGHT); m.slab(-.09,.09,2.40,2.72,-.09,.09); lamp(m,0,2.6,0,0xffcf86,10,.8); sol(m,-.32,.32,-.32,.32,-1,1.9); m.pop()
            m.meta['bare'].append([round(min(A[0],B[0])-ox-2,1),round(min(A[1],B[1])-oz-2,1),round(max(A[0],B[0])-ox+2,1),round(max(A[1],B[1])-oz+2,1)]) if 0 else None
        fronts(m,name,ox,oz,walls_,bed)
        # ---- strings of bulbs over the tables
        if not lt:
            for ka,kb,s in cafe:
                q=ka; i=0; pts=[]
                while q<=kb: pts.append((q,.5 if i%2 else 3.5)); i+=1; q+=1.5
                for (q0,d0) in pts:
                    if room(q0,s)<1.2: continue
                    if d0<1: x,y,z=W3(q0,s,d0,walkY(q0)); m.col(IR); m.cyl(.035,3.1,(x,y-.1,z),n=6); m.cyl(.12,.12,(x,y-.02,z),n=8); sol(m,x-.05,x+.05,z-.05,z+.05,y-.1,y+3.)
                    else: x,y,z=W3(q0,s,DW(q0,s)-.2,walkY(q0)); m.col(IR); m.cyl(.03,3.2,(x,y-.1,z),n=6)
                for (a_,da),(b_,db) in zip(pts,pts[1:]):
                    A=np.array(W3(a_,s,da if da<1 else DW(a_,s)-.2,walkY(a_)+3.)); B=np.array(W3(b_,s,db if db<1 else DW(b_,s)-.2,walkY(b_)+3.)); n=9; L_=[A+(B-A)*j/n-np.array([0,.32*4*(j/n)*(1-j/n),0]) for j in range(n+1)]; m.col(0x1c1c1c); m.tube([tuple(p) for p in L_[::3]],.008,n=3,caps=False); m.col(0xffe0a0,NIGHT)
                    for p in L_[1:-1]: x,y,z=p; r=.036; V=[(x+r,y-.06,z),(x-r,y-.06,z),(x,y-.06,z+r),(x,y-.06,z-r),(x,y-.012,z),(x,y-.115,z)]; m.mesh(V,[(4,2,0),(4,0,3),(4,3,1),(4,1,2),(5,0,2),(5,3,0),(5,1,3),(5,2,1)])
                c=(ka+kb)/2; [lamp(m,*W3(q_,s,2.,walkY(q_)+2.6),0xffca78,11,1.3) for q_ in np.arange(ka+1.,kb,3.)]
        ledges(m,name,*reach_(name),ox,oz); m.meta['bare']=[q for r in m.meta['bare'] for q in dry(r,ox,oz)]; bed.done(); finish(m,reach=2.,floor=None,rays=24)
    L[name]=f
MID=lambda a,b: tuple(round(float(v),1) for v in lerp_(PR,(a+b)/2)[:2])
def hump(k,A,ya,B,yb,w):      # how high a footbridge must rise for people to walk along the river under both ends of its arch
    L_=math.dist(A,B); eA,eB=np.array(spot(k,-1,1.15)),np.array(spot(k,1,1.15)); tA=float(np.linalg.norm(eA-np.array(A)))/L_; tB=1-float(np.linalg.norm(eB-np.array(B)))/L_; foot=w-ya-.4
    for r in np.arange(1.05,2.45,.1):
        h=lambda t: (yb-ya)*t+r*math.sin(math.pi*t); inn=lambda t: foot+(h(.5)-.45-foot)*max(0,1-abs((t-.5)/.42)**3.)**(1/3.)
        if min(min(inn(t),h(t)-.25)+ya-w for t in(tA,tB))>1.9: break
    return float(r)
def bridge_at(k):      # the nearest place where both ends of a footbridge stand on free ground
    for e in sorted(np.arange(-9,9.1,1.),key=abs):
        q=k+e
        if all(free(q+o,s,3.,7.,1.6) and behind(q+o,s)>DW(q+o,s)+1.9 and room(q+o,s)>2. for s in(-1,1) for o in(-1.2,0,1.2)): return float(q)
    return None
PIECES=dict(river_0=(2,38,(20,),21,((24,32,1),)),river_1=(38,84,(56,),22,((60,70,-1),)),river_a=(84,140,(104,),10,((90,98,-1),(110,120,-1))),river_b=(140,205,(190,),11,((197,204,1),(174,184,1))),river_c=(205,240,(222,),12,((212,224,-1),)),river_d=(244,284,(262,),13,((266,278,-1),(246,254,-1))),river_e=(289,332,(312,),14,((294,304,1),(316,328,-1))),river_f=(332,372,(362,),15,((356,370,-1),)),river_g=(372,411,(388,),16,((390,400,1),(376,384,-1))),river_h=(411,446,(426,),17,((416,424,1),)),river_i=(446,473,(462,),18,((452,460,-1),)),river_j=(473,501,(486,),19,((476,484,1),)))
PIECES={n:(a,b,tuple(q for q in(bridge_at(k) for k in br) if q),sd,cf) for n,(a,b,br,sd,cf) in PIECES.items()}
ORG={n:MID(p[0],p[1]) for n,p in PIECES.items()}
def reach_(name):      # the pieces leave gaps under the streets; the walkways of planks go on there: every piece takes them up to the middle of the gap
    l=sorted((p[0],p[1],n) for n,p in PIECES.items()); i=[q[2] for q in l].index(name); lo=2. if i==0 else (l[i-1][1]+l[i][0])/2; hi=l[i][1]+2. if i==len(l)-1 else (l[i][1]+l[i+1][0])/2; return round(lo*2)/2,round(hi*2)/2
for n,(a,b,br,sd,cf) in PIECES.items(): riverpiece(n,a,b,br,sd,cf)
if __name__=='__main__' and '--air' in sys.argv: find_air(sys.argv[2:]); sys.exit()
if __name__=='__main__':
    if '--places' in sys.argv: i=sys.argv.index('--places'); LITE[0]=0; [L[n]() for n in L]; json.dump(PLACES,open(sys.argv[i+1],'w'),indent=1); sys.exit()
    for n in sys.argv[1:] or list(L):
        for LITE[0] in(0,1): L[n]()
    print({n:(ORG[n],PIECES[n][2]) for n in (sys.argv[1:] or list(L))})
