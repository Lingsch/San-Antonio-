# Plants of San Antonio. python3 m_tree.py [names]; node pack.mjs tree
# A canopy is a handful of soft clumps, each with leaves standing out of it, lit as one round thing. No see-through pictures: every leaf is a shape.
# Tint 0 (zones 0 and 8): leaves. Tint 1 (zone 9): flowers. The colours of each season go into the manifest.
import sys,os,re; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from kit import *
from panel import raw
LEAF=8; BLOOM=9; ALL={}; LV=0; CUTN=(1,.30,.075); CUTS=(1,1.62,2.9)      # for further off: fewer leaves, and larger
def nrmz(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
_ico=None
def ico(n=1):
    global _ico
    if _ico is None: _ico={}
    if n not in _ico:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1); bm.verts.ensure_lookup_table(); _ico[n]=(np.array([v.co[:] for v in bm.verts]),np.array([[v.index for v in f.verts] for f in bm.faces])); bm.free()
    return _ico[n]
class Tree:
    def __init__(s,name,seed=0): s.m=Model(name+(f'~{LV}' if LV else '')); s.m.smooth=60; s.m.segs=1; s.r=np.random.RandomState(abs(hash_(name,seed))%2**31); s.C=[]; s.name=name
    def u(s,a,b): return s.r.uniform(a,b)
    # a limb from p, bending on its way to q
    def limb(s,p,q,r0,r1,n=4,bend=.12,seg=7,sag=0):
        p,q=np.array(p,float),np.array(q,float); L=np.linalg.norm(q-p); P=[p]
        for i in range(1,n): t=i/n; P.append(p+(q-p)*t+s.r.uniform(-1,1,3)*bend*L*(1-abs(2*t-1))*.8+np.array([0,sag*L*math.sin(t*math.pi),0]))
        P.append(q); s.m.tube(spline(P,2 if LV==0 else 1),lambda t:r0+(r1-r0)*t**.8,n=max(3,seg-(0,2,4)[LV]),caps=False); return P
    def clump(s,c,rad,leaf=1.): s.C.append((np.array(c,float),np.array(rad if hasattr(rad,'__len__') else (rad,rad*.72,rad),float),leaf))
    # all the clumps made into foliage. n: leaves to a square metre of outside, size: of a leaf
    def foliage(s,n=9,size=.30,shape='oak',zone=LEAF,k=(.72,1.12),core=.86,droop=0,mid=None,blobs=True,sub=1,flat=.45,layer='leaf',narrow=.5,jit=.5,dark=.80,top=-.72):
        n*=CUTN[LV]; size*=CUTS[LV]; shape=shape if LV==0 or shape=='spray' and LV==1 else 'kite'; narrow=narrow if shape!='kite' else max(narrow,.55); sub=1 if LV<2 else 0; sub=max(1,sub)
        m=s.m; Cc=np.array([c for c,_,_ in s.C]); mid=np.array(mid if mid is not None else Cc.mean(0)); lo=min(c[1]-r[1] for c,r,_ in s.C); hi=max(c[1]+r[1] for c,r,_ in s.C); R=max(np.linalg.norm((c-mid)[[0,2]])+r[0] for c,r,_ in s.C); Rv=np.array([R,(hi-lo)*.6,R])
        big=lambda P: nrmz((P-mid)/Rv**1.0+np.array([0,.12,0]))
        bright=lambda P,N: k[0]+(k[1]-k[0])*np.clip(.55*(P[:,1]-lo)/(hi-lo)+.45*(.5+.5*N[:,1]),0,1)
        if blobs:
            V0,F0=ico(sub)
            for c,r,_ in s.C:
                d=np.array([MN.noise(Vector(v*1.7+c)) for v in V0]); V=V0*(1+.26*d[:,None]); V[:,1]=np.where(V[:,1]<0,V[:,1]*flat,V[:,1]); P=c+V*r*core; N=nrmz(nrmz(V0/r)*.75+big(P)*.85); b=bright(P,N)*dark*(.74+.26*np.clip(V0[:,1]+.6,0,1)); m.tint(zone,1.,layer); p=raw(m,P,N,F0); vi=F0.reshape(-1); p.C=np.repeat(np.clip(b[vi]/2,0,1)[:,None],3,1); q_=P[vi]; an=np.abs(p.fn); p.U=np.where((an[:,1]>an[:,0])&(an[:,1]>an[:,2]),np.stack([q_[:,0],q_[:,2]]),np.where(an[:,0]>an[:,2],np.stack([q_[:,2],q_[:,1]]),np.stack([q_[:,0],q_[:,1]]))).T/1.5; p.ao=.55
        PP=[];NN=[];BB=[];FF=[];o=0
        for i,(c,r,lf) in enumerate(s.C):
            area=4*math.pi*((r[0]*r[1])**1.6+(r[0]*r[2])**1.6+(r[1]*r[2])**1.6)**(1/1.6)/3**(1/1.6); cnt=max(6,int(area*n*lf)); a=np.arange(cnt); y=1-2*(a+.5)/cnt; ph=a*2.39996+s.u(0,6); q=np.sqrt(1-y*y); D=np.stack([q*np.cos(ph),y,q*np.sin(ph)],1)+s.r.uniform(-.12,.12,(cnt,3)); D=nrmz(D); D=D[D[:,1]>top]; P=c+D*r*np.array([1,1,1])*(core+.03)*np.where(D[:,1:2]<0,np.array([[1,flat,1]]),1); keep=np.ones(len(P),bool)
            for j,(c2,r2,_) in enumerate(s.C):
                if j!=i: keep&=(((P-c2)/(r2*core*.93))**2).sum(1)>1
            P=P[keep]; D=D[keep]; K=len(P)
            if not K: continue
            N=nrmz(D/r*r.mean()*.8+big(P)*.8); T=nrmz(np.cross(N,s.r.normal(size=(K,3)))); G=nrmz(T*(1-jit*.5)+N*jit+np.array([0,.25-droop,0])); S=nrmz(np.cross(G,N)); L=size*s.r.uniform(.72,1.25,(K,1)); W=L*narrow; b=np.clip(bright(P,N)*s.r.uniform(.86,1.16,K),.4,1.5)
            if shape=='kite': Q=[P-G*L*.12,P+G*L*.38+S*W*.5,P+G*L,P+G*L*.38-S*W*.5]; tri=[(0,1,2),(0,2,3)]; bb=[.86,1,1.1,1]
            elif shape=='oak': Q=[P-G*L*.10,P+G*L*.25+S*W*.55,P+G*L*.72+S*W*.42,P+G*L*1.02,P+G*L*.68-S*W*.46,P+G*L*.22-S*W*.5]; tri=[(0,1,2),(0,2,3),(0,3,4),(0,4,5)]; bb=[.84,.96,1.04,1.1,1.04,.96]
            elif shape=='spray':      # three narrow leaves from one point
                Q=[]; tri=[]; bb=[]
                for w,(a1,l1) in enumerate(((0,1.),(.75,.8),(-.75,.8))): d=nrmz(G*math.cos(a1)+S*math.sin(a1)); e=nrmz(np.cross(d,N)); z=len(Q); Q+=[P,P+d*L*l1*.5+e*W*.30,P+d*L*l1,P+d*L*l1*.5-e*W*.30]; tri+=[(z,z+1,z+2),(z,z+2,z+3)]; bb+=[.84,1,1.1,1]
            else: Q=[P-S*W*.5,P+S*W*.5,P+G*L]; tri=[(0,1,2)]; bb=[.9,.9,1.1]
            q=len(Q); V=np.stack(Q,1).reshape(-1,3); NV=np.repeat(N,q,0); B=(b[:,None]*np.array(bb)).reshape(-1); A=np.array(tri); f=(np.arange(K)[:,None,None]*q+A[None]).reshape(-1,3); a_,b_,c_=V[f[:,0]],V[f[:,1]],V[f[:,2]]; w=(np.cross(b_-a_,c_-a_)*NV[f[:,0]]).sum(1); f[w<0]=f[w<0][:,::-1]; PP.append(V); NN.append(NV); BB.append(B); FF.append(f+o); o+=len(V)
        if PP:
            V=np.concatenate(PP); N=np.concatenate(NN); B=np.concatenate(BB); F=np.concatenate(FF); m.tint(zone); p=raw(m,V,N,F,cast=False); p.C=np.repeat(np.clip(B[F.reshape(-1)]/2,0,1)[:,None],3,1); p.ao=.5
        return s
    # The clumps as clusters of painted leaves on cards (leaves.py). cells: which clusters; cover: how many times over the outside of a clump is covered; size: a card against the clump; core: the dark inside;
    # hang: 1 the twigs hang down; rr: how far out the cards sit. A card is lit as the round thing it belongs to, never as the flat one it is.
    def cards(s,cells,cover=1.55,size=1.25,zone=LEAF,k=(.60,1.16),flat=.62,core=.62,top=-.85,dark=.52,hang=0,rr=(.56,.90),tilt=(8,78),only=None):
        cover*=(1.12,.80,.42)[LV]; size*=(.80,1.06,1.52)[LV]; m=s.m; C_=s.C if only is None else only; Cc=np.array([c for c,_,_ in s.C]); mid=Cc.mean(0); lo=min(c[1]-r[1] for c,r,_ in s.C); hi=max(c[1]+r[1] for c,r,_ in s.C); R=max(np.linalg.norm((c-mid)[[0,2]])+r[0] for c,r,_ in s.C); Rv=np.array([R,max(.2,(hi-lo)*.6),R])
        big=lambda P: nrmz((P-mid)/Rv+np.array([0,.14,0])); bright=lambda P,N: k[0]+(k[1]-k[0])*np.clip(.55*(P[:,1]-lo)/(hi-lo)+.45*(.5+.5*N[:,1]),0,1); at=lambda i,u,v: np.stack([1+(i%4+u)/4,(i//4+v)/4],-1); GRAY=.74
        if core and LV<2:      # what one sees between the leaves: more leaves, in the dark
            V0,F0=ico(1)
            for c,r,_ in C_:
                d=np.array([MN.noise(Vector(v*1.7+c)) for v in V0]); V=V0*(1+.22*d[:,None]); V[:,1]=np.where(V[:,1]<0,V[:,1]*flat,V[:,1]); P=c+V*r*core; N=nrmz(nrmz(V0/r)*.75+big(P)*.85); b=bright(P,N)*dark; m.tint(zone,1.,'card'); p=raw(m,P,N,F0); vi=F0.reshape(-1); p.C=np.repeat(np.clip(b[vi]/2/GRAY,0,1)[:,None],3,1); n=len(F0); o=s.r.uniform(.04,.56,(n,1,2)); T_=np.array([[0,0],[.40,.03],[.18,.38]])[None]; U=(o+T_).reshape(-1,2); p.U=at(np.full(n*3,10),U[:,0],U[:,1]); p.ao=.35
        for i,(c,r,lf) in enumerate(C_):
            rm=float((r[0]*r[1]*r[2])**(1/3)); W=size*rm*min(1,(1.05/rm)**.42); area=4*math.pi*((r[0]*r[1])**1.6+(r[0]*r[2])**1.6+(r[1]*r[2])**1.6)**(1/1.6)/3**(1/1.6); cnt=max(4,int(round(area/(W*W*.46)*cover*lf))); a=np.arange(cnt); y=1-2*(a+.5)/cnt; ph=a*2.39996+s.u(0,6); q=np.sqrt(1-y*y); D=nrmz(np.stack([q*np.cos(ph),y,q*np.sin(ph)],1)+s.r.uniform(-.16,.16,(cnt,3))); D=D[D[:,1]>top]; t=s.r.uniform(0,1,(len(D),1)); e=rr[0]+(rr[1]-rr[0])*t; P=c+D*r*e*np.where(D[:,1:2]<0,np.array([[1,flat,1]]),1); keep=np.ones(len(P),bool)
            for c2,r2,_ in s.C:
                if c2 is not c: keep&=(((P-c2)/(r2*.74))**2).sum(1)>1
            P=P[keep]; D=D[keep]; t=t[keep]; K=len(P)
            if not K: continue
            th=np.radians(s.r.uniform(*tilt,(K,1))); T=nrmz(np.cross(D,s.r.normal(size=(K,3)))); Q=nrmz(D*np.cos(th)+T*np.sin(th)); ref=np.tile((0,1.,0),(K,1)) if hang else s.r.normal(size=(K,3)); A=nrmz(np.cross(ref,Q)+1e-6); B=np.cross(Q,A); h=W*.5*s.r.uniform(.80,1.18,(K,1)); fl=np.where(s.r.rand(K,1)<.5,-1.,1.); ci=np.array(cells)[s.r.randint(len(cells),size=K)]; jit=s.r.uniform(.88,1.12,K)
            L=[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)]; F=[(0,1,2),(0,2,3)]
            V=np.stack([P+A*h*x+B*h*yy+Q*h*z for x,yy,z in L],1); n=V.shape[1]; V=V.reshape(-1,3); N=nrmz(nrmz((V-c)/r)*.72+big(V)*.80); b=bright(V,N)*np.repeat(jit*(.70+.30*t[:,0]),n); Lx=np.array(L); U=at(np.repeat(ci,n),(.5+.496*np.tile(Lx[:,0],K)*np.repeat(fl[:,0],n)),(.5-.496*np.tile(Lx[:,1],K))); f=(np.arange(K)[:,None,None]*n+np.array(F)[None]).reshape(-1,3)
            m.tint(zone,1.,'card'); p=raw(m,V,N,f,cast=False); vi=f.reshape(-1); p.C=np.repeat(np.clip(b[vi]/2/GRAY,0,1)[:,None],3,1); p.U=U[vi]; p.ao=.32
        return s
    def done(s,seasons=None,title='',paint=None,bare=None):
        m=s.m; P=[dict(n='leaf',c=paint[0] if paint else '#4f7434')]+([dict(n='bloom',c=paint[1])] if paint and len(paint)>1 else []); m.meta.update(paint=P,title=title); 
        if seasons: m.meta['seasons']=seasons
        m.bake(rays=40,reach=1.6,strength=.55,floor=None); m.save(); return m
def hash_(*a):
    h=2166136261
    for ch in repr(a): h=((h^ord(ch))*16777619)&0xffffffff
    return h
def reg(*names):
    def w(fn):
        for i,n in enumerate(names): ALL[n]=(fn,i)
        return fn
    return w
BARK=dict(oak=0x7a6c5c,mesq=0x5c4a3e,elm=0x8a7f72,jun=0x8a6a56,pecan=0x8f8474,myrtle=0xb89a80,cypress=0x9a7a64,palm=0x9a8a72)
def bark(t,c,uv=1.4): t.m.surf('bark',c,uv*.52)
def roots(t,r,n=5,h=.35):
    if LV: return
    for i in range(n): a=TAU*i/n+t.u(-.3,.3); t.m.tube([(math.cos(a)*r*.5,h,math.sin(a)*r*.5),(math.cos(a)*r*1.05,h*.35,math.sin(a)*r*1.05),(math.cos(a)*r*1.7,-.04,math.sin(a)*r*1.7)],lambda q:r*.42*(1-q*.62),n=5,caps=False)
SE=dict(oak=dict(spring=['#7c9440'],summer=['#55753a'],fall=['#52703a'],winter=['#4d6a3a']))
# ---- live oak: low, wide, dark, limbs as thick as trunks
@reg('tree_liveoak1','tree_liveoak2','tree_liveoak3')
def liveoak(name,v):
    t=Tree(name); R=(3.8,5.6,7.8)[v]; H=(1.7,2.0,2.4)[v]; r=(.30,.46,.68)[v]; bark(t,BARK['oak']); t.m.tube([(0,-.05,0),(.05,H*.4,.03),(.0,H*.8,-.04),(.02,H,.0)],lambda q:r*(1.18-.30*q),n=10,caps=False); roots(t,r,5,.4); n=(7,8,10)[v]
    for i in range(n):
        a=TAU*i/n+t.u(-.2,.2); d=R*t.u(.60,.72); y=H+R*t.u(.10,.22); e=(math.cos(a)*d,y,math.sin(a)*d); s0=(math.cos(a)*r*.3,H*t.u(.72,.95),math.sin(a)*r*.3); t.limb(s0,e,r*.50,r*.14,4,.13,6,.06); cr=R*t.u(.30,.36); t.clump((e[0]*1.06,y+cr*.20,e[2]*1.06),(cr,cr*.74,cr))
    k=(4,5,6)[v]
    for i in range(k):
        a=TAU*i/k+t.u(-.35,.35); d=R*t.u(.34,.44); y=H+R*t.u(.40,.50); e=(math.cos(a)*d,y,math.sin(a)*d); t.limb((0,H*.92,0),(e[0]*.9,y-.1,e[2]*.9),r*.38,r*.12,3,.12,5); cr=R*t.u(.34,.40); t.clump(e,(cr,cr*.70,cr))
    t.clump((R*.06,H+R*.60,-R*.04),(R*.38,R*.26,R*.38)); t.cards((0,1),1.6,(1.35,1.18,1.0)[v],k=(.56,1.18)).done(SE['oak'],'Live oak',['#55753a'])
# ---- mesquite: thin, crooked, feathery, you can see through it
@reg('tree_mesquite1','tree_mesquite2')
def mesquite(name,v):
    t=Tree(name); bark(t,BARK['mesq'],1.1); S=(1,1.3)[v]; n=(4,5)[v]
    for i in range(n):
        a=TAU*i/n+t.u(-.35,.35); k=(math.cos(a)*.7*S,1.25*S+t.u(-.1,.3),math.sin(a)*.7*S); t.limb((0,-.05,0) if i else (.04,-.05,0),k,.15*S,.10*S,3,.22,6)
        for j in range(2): b=a+t.u(-.7,.7); d=t.u(1.5,2.3)*S; e=(math.cos(b)*d,t.u(2.3,3.1)*S,math.sin(b)*d); t.limb(k,e,.09*S,.03*S,4,.22,5); cr=t.u(.85,1.15)*S; t.clump((e[0],e[1]+.22,e[2]),(cr,cr*.52,cr),.9)
    t.clump((.1,3.25*S,0),(1.25*S,.62*S,1.2*S),.9); t.cards((4,),1.25,1.5,k=(.74,1.18),core=0,rr=(.30,.92),hang=1).done(dict(spring=['#a3b560'],summer=['#8a9c56'],fall=['#a89c50'],winter=f'{name}_bare'),'Mesquite',['#8a9c56'])
# ---- cedar elm: upright, small leaves, gold in November
@reg('tree_elm1','tree_elm2')
def elm(name,v):
    t=Tree(name); bark(t,BARK['elm']); H=(2.4,3.0)[v]; r=(.20,.28)[v]; W=(2.3,3.1)[v]; T=(5.6,7.8)[v]; t.m.tube([(0,-.05,0),(.05,H*.5,.04),(0,H,0),(.05,H+T*.62,.03)],lambda q:r*(1.1-.85*q),n=8,caps=False); roots(t,r,4,.25); n=(10,12)[v]
    for i in range(n): f=i/(n-1); a=i*2.4+t.u(-.2,.2); w=W*math.sin(math.pi*(.24+.62*f))**.8; d=w*.52; y=H+T*(.06+.66*f); e=(math.cos(a)*d,y,math.sin(a)*d); t.limb((0,max(H*.6,y-1.0),0),e,r*.40*(1-.6*f),r*.10,3,.1,5,.05); cr=w*t.u(.54,.62); t.clump(e,(cr,cr*.86,cr))
    t.clump((0,H+T*.86,0),(W*.42,W*.44,W*.42)); t.cards((3,),1.55,1.3,k=(.60,1.18),flat=.8).done(dict(spring=['#88a84e'],summer=['#66873e'],fall=['#cf9f3a'],winter=f'{name}_bare'),'Cedar elm',['#66873e'])
# ---- juniper, which everybody calls cedar: a dark flame with shaggy bark
@reg('tree_juniper1','tree_juniper2')
def juniper(name,v):
    t=Tree(name); bark(t,BARK['jun'],.9); S=(1,1.5)[v]
    for i in range(3): a=TAU*i/3+t.u(-.3,.3); t.limb((math.cos(a)*.08,-.05,math.sin(a)*.08),(math.cos(a)*.55*S,2.2*S,math.sin(a)*.55*S),.13*S,.06*S,3,.12,6)
    for i in range(12): f=i/11; y=(.75+3.6*f)*S; w=(1.02*math.sin(math.pi*min(1,.30+.70*f))**.8+.16)*S*.86; a=i*2.4; d=.42*S*(1-f*.9); t.clump((math.cos(a)*d,y,math.sin(a)*d),(w,w*1.02,w))
    t.cards((6,),1.7,1.35,k=(.54,1.16),core=.74,flat=.95).done(dict(spring=['#4a6a4c'],summer=['#46664a'],fall=['#466248'],winter=['#56644a']),'Juniper',['#46664a'])
# ---- pecan: the tall one by the river
@reg('tree_pecan1','tree_pecan2')
def pecan(name,v):
    t=Tree(name); bark(t,BARK['pecan']); H=(2.6,4.0)[v]; r=(.24,.40)[v]; W=(3.0,4.8)[v]; t.m.tube([(0,-.05,0),(.05,H*.5,-.03),(0,H,.02)],lambda q:r*(1.15-.3*q),n=9,caps=False); roots(t,r,5,.3); n=(5,7)[v]
    for i in range(n): a=TAU*i/n+t.u(-.25,.25); d=W*t.u(.50,.66); y=H+W*t.u(.42,.75); e=(math.cos(a)*d,y,math.sin(a)*d); t.limb((0,H*.92,0),e,r*.50,r*.14,4,.10,6,-.05); cr=W*t.u(.36,.44); t.clump((e[0]*1.05,y+cr*.30,e[2]*1.05),(cr,cr*.90,cr))
    for i in range(3): a=TAU*i/3+1; cr=W*t.u(.42,.48); t.clump((math.cos(a)*W*.24,H+W*1.06,math.sin(a)*W*.24),(cr,cr*.9,cr))
    t.cards((2,),1.35,1.28,k=(.60,1.18),flat=.78).done(dict(spring=['#86a650'],summer=['#5f8340'],fall=['#cda544'],winter=f'{name}_bare'),'Pecan',['#5f8340'])
# ---- bald cypress: straight, buttressed, along the river; rust in fall
@reg('tree_cypress1','tree_cypress2')
def cypress(name,v):
    t=Tree(name); bark(t,BARK['cypress'],1.0); H=(8.2,13.)[v]; r=(.34,.62)[v]; W=(2.1,3.4)[v]; t.m.tube([(0,-.05,0),(0,H*.08,0),(.05,H*.35,0),(.02,H,0)],lambda q:r*(1.75-1.1*min(1,q*4.5)-.52*q),n=10,caps=False); 
    for i in range(7): a=TAU*i/7+t.u(-.2,.2); t.m.tube([(math.cos(a)*r*.7,H*.12,math.sin(a)*r*.7),(math.cos(a)*r*1.35,.35,math.sin(a)*r*1.35),(math.cos(a)*r*2.0,-.04,math.sin(a)*r*2.0)],lambda q:r*.40*(1-.45*q),n=5,caps=False)
    for i in range(4): a=t.u(0,6.3); d=r*t.u(2.6,4.2); t.m.lathe([(.09,-.03),(.07,.16),(.03,t.u(.24,.42)),(.001,.44)],6,(math.cos(a)*d,0,math.sin(a)*d),caps=False)
    n=(14,17)[v]
    for i in range(n): f=i/(n-1); y=H*(.34+.62*f); w=W*(1-.70*f**1.3)*t.u(.88,1.08); a=i*2.4; e=(math.cos(a)*w*.52,y+.25,math.sin(a)*w*.52); t.limb((0,y-.3,0),e,r*.28*(1-.6*f),.03,2,.05,5); t.clump(e,(w*.72,w*.60,w*.72))
    t.clump((0,H*1.0,0),(W*.34,W*.55,W*.34)); t.cards((5,),1.9,1.55,k=(.60,1.18),flat=.9,core=.52,rr=(.40,.92)).done(dict(spring=['#8ab860'],summer=['#639250'],fall=['#b8682f'],winter=f'{name}_bare'),'Bald cypress',['#639250'])
# ---- crape myrtle: many smooth stems and a head of flowers all summer
@reg('tree_myrtle1','tree_myrtle2')
def myrtle(name,v):
    t=Tree(name); S=(1,1.35)[v]; t.m.col(lambda P,N: np.array([.74,.62,.52])*(.92+.14*np.sin(P[:,1]*5+P[:,0]*9)[:,None])); n=(5,6)[v]
    for i in range(n): a=TAU*i/n+t.u(-.2,.2); d=t.u(.7,1.15)*S; e=(math.cos(a)*d,t.u(2.2,2.7)*S,math.sin(a)*d); t.limb((math.cos(a)*.10,-.04,math.sin(a)*.10),e,.055*S,.025*S,3,.07,6,.0); cr=t.u(.62,.78)*S; t.clump((e[0]*1.08,e[1]+.25*S,e[2]*1.08),(cr,cr*.80,cr))
    t.clump((0,3.05*S,0),(.85*S,.62*S,.85*S)); C=list(t.C); t.cards((7,),1.3,1.4,k=(.66,1.12))
    t.C=[(c+np.array([0,r[1]*.18,0]),r*np.array([1.03,1.10,1.03]),1.) for c,r,_ in C]; t.cards((8,),1.0,1.2,zone=BLOOM,k=(.84,1.16),core=0,top=.0,rr=(.86,1.0)).done(dict(spring=['#7ba352','#7ba352'],summer=['#628a48','#d9588f'],fall=['#c8642f','#b8502c'],winter=f'{name}_bare'),'Crape myrtle',['#628a48','#d9588f'])
# ---- mountain laurel, redbud, magnolia, desert willow: the small ones people plant
@reg('tree_redbud')
def redbud(name,v):
    t=Tree(name); bark(t,0x6a5a50,1.2)
    for i in range(4): a=TAU*i/4+t.u(-.3,.3); e=(math.cos(a)*1.2,2.3+t.u(0,.4),math.sin(a)*1.2); t.limb((math.cos(a)*.06,-.04,math.sin(a)*.06),e,.09,.03,3,.12,6); t.clump((e[0],e[1]+.15,e[2]),(.95,.66,.95))
    t.clump((0,3.1,0),(1.1,.70,1.1)); t.cards((11,),1.5,1.3,k=(.64,1.16)).done(dict(spring=['#c8508f'],summer=['#6d9148'],fall=['#d0a83c'],winter=f'{name}_bare'),'Redbud',['#6d9148'])
@reg('tree_magnolia')
def magnolia(name,v):
    t=Tree(name); bark(t,0x8a8078); t.m.tube([(0,-.05,0),(0,4.5,0)],lambda q:.20*(1-.7*q),n=8,caps=False)
    for i in range(13): f=i/12; w=1.75*(1-.70*f); a=i*2.4; t.clump((math.cos(a)*w*.40,1.4+f*4.2,math.sin(a)*w*.40),(w*.80,w*.74,w*.80))
    C=list(t.C); t.cards((9,),1.7,1.3,k=(.50,1.20),core=.66); t.C=C; t.foliage(n=.42,size=.26,shape='oak',zone=BLOOM,k=(1.,1.1),blobs=False,narrow=1.,jit=1.2,core=1.0).done(dict(spring=['#3f6238','#f4efe0'],summer=['#3c5e36','#f4efe0'],fall=['#3c5a36','#3c5a36'],winter=['#3a5636','#3a5636']),'Magnolia',['#3c5e36','#f4efe0'])
# ---- palms
@reg('tree_palm1','tree_palm2')
def palm(name,v):
    t=Tree(name); m=t.m; H=(3.6,8.5)[v]; r=(.24,.19)[v]; lean=(.10,.35)[v]; rings=int(H/.34); prof=[]
    P=lambda q:np.array([lean*q**2,H*q,.0]); m.col(lambda P_,N: np.array([.56,.48,.38])*(.80+.26*(np.modf(P_[:,1]/.34)[0])[:,None])); m.tube([P(q)-(0,.05 if q==0 else 0,0) for q in np.linspace(0,1,7)],lambda q:r*(1.25-.35*min(1,q*4)),n=9,caps=False)
    if v==0: 
        m.col(0x8a7458)      # old leaf bases, crossed
        for i in range(int(rings*4)): y=.5+i*H/(rings*4)*.86; a=i*2.4; q=y/H; c=P(q); m.push((c[0]+math.cos(a)*r*.92,y,c[2]+math.sin(a)*r*.92),(0,-a,0)); m.box((.05,.20,.09),(0,0,0),r=(0,0,-.35)); m.pop()
    top=P(1.0); nF=(26,30)[v]; fan=v==0 or True; m.tint(LEAF)
    for i in range(nF):
        a=i*2.39996; el=1.25-2.0*(i/nF)**.85; Lp=t.u(.75,1.0)*(1,1.05)[v]; dr=np.array([math.cos(a)*math.cos(el),math.sin(el),math.sin(a)*math.cos(el)]); hub=top+dr*Lp+np.array([0,-.10*Lp,0]); up=nrmz(np.cross(np.cross(dr,(0,1,0)),dr)+1e-6); sd=nrmz(np.cross(dr,up)); b=1.08-.42*(i/nF); m.tint(LEAF,b*.8); m.tube([top+dr*.1,hub],.018,n=3,caps=False); n=11; V=[];F=[];N=[];R=t.u(.80,1.0)*(1.0,.92)[v]; B=[]
        for j in range(n): 
            th=(j/(n-1)-.5)*4.0; d=dr*math.cos(th)+sd*math.sin(th); l=R*(.78+.22*math.cos(th)); tip=hub+d*l+np.array([0,-.30*l*l,0])+up*.05; e=nrmz(np.cross(d,up))*.062; md=hub+d*l*.55+up*.04; z=len(V); V+=[hub,md+e,tip,md-e]; N+=[nrmz(up*.8+d*.35)]*4; F+=[(z,z+1,z+2),(z,z+2,z+3)]; B+=[.8,1.0,1.12,.94]
        V=np.array(V); N=np.array(N); F=np.array(F); a_,b_,c_=V[F[:,0]],V[F[:,1]],V[F[:,2]]; w=(np.cross(b_-a_,c_-a_)*N[F[:,0]]).sum(1); F[w<0]=F[w<0][:,::-1]; m.tint(LEAF); 
        for sg in(1,-1): p=raw(m,V-(up*.004 if sg<0 else 0),N*sg,F if sg>0 else F[:,::-1],cast=False); p.C=np.repeat(np.clip(np.array(B)[(F if sg>0 else F[:,::-1]).reshape(-1)]*b*(1 if sg>0 else .74)/2,0,1)[:,None],3,1)
    if v==1:      # a skirt of dead leaves
        m.col(0xa88a5c,WIND)
        for i in range(34): a=i*2.4; y=H-.25-t.u(0,1.5); c=P(y/H); d=np.array([math.cos(a),0,math.sin(a)]); s_=np.array([-math.sin(a),0,math.cos(a)]); V=np.array([c+d*.16+s_*.10,c+d*.16-s_*.10,c+d*t.u(.34,.52)-s_*.02+np.array([0,-t.u(.7,1.0),0])]); raw(m,V,np.tile(nrmz(d+(0,.2,0)),(3,1)),[(0,2,1)] if 1 else [(0,1,2)]); raw(m,V,np.tile(nrmz(d+(0,.2,0)),(3,1)),[(0,1,2)])
    t.done(dict(spring=['#6f9450'],summer=['#668a4a'],fall=['#668448'],winter=['#6e8048']),('Sabal palm','Fan palm')[v],['#668a4a'])
# ==== low things ====
def blades(t,P,h,w,n,lean=.35,k=(.7,1.15),zone=LEAF,bend=.5):      # grass and the like: narrow strips from a point
    if LV: n=max(1,round(n*(.5,.25)[LV-1])); w=w*(1.7,3.)[LV-1]
    m=t.m; V=[];N=[];F=[];B=[]
    for i in range(n): a=t.u(0,6.3); l=h*t.u(.7,1.15); d=np.array([math.cos(a),0,math.sin(a)]); s_=np.array([-math.sin(a),0,math.cos(a)])*w/2; b=np.array(P,float)+d*t.u(0,.06); q=t.u(.3,1)*lean; m1=b+d*l*q*.35+np.array([0,l*.6,0]); tip=b+d*l*q*(1+bend*.3)+np.array([0,l*(1-q*q*.35),0]); z=len(V); V+=[b-s_,b+s_,m1+s_*.8,m1-s_*.8,tip]; nn=nrmz(np.array([0,1,0])+d*.4); N+=[nn]*5; F+=[(z,z+1,z+2),(z,z+2,z+3),(z+3,z+2,z+4)]; c=t.u(k[0],k[1]); B+=[c*.66,c*.66,c,c,c*1.12]
    F=np.array(F); V=np.array(V); N=np.array(N); B=np.array(B); m.tint(zone)
    for sg in(1,-1): G=F if sg>0 else F[:,::-1]; p=raw(m,V,N,G,cast=False); p.C=np.repeat(np.clip(B[G.reshape(-1)]/2,0,1)[:,None],3,1); p.ao=.3
def flowers(t,pts,r,zone=BLOOM,n=6,up=1.,k=1.,eye=None,cup=.25):      # round open flowers
    m=t.m
    for c in pts:
        c=np.array(c,float); ax=nrmz(np.array([t.u(-.5,.5),up,t.u(-.5,.5)])); u=nrmz(np.cross(ax,(1,.1,0))); v=np.cross(ax,u); V=[c]; 
        for i in range(n*2): a=TAU*i/(n*2); q=r*(1 if i%2 else .52); V.append(c+(u*math.cos(a)+v*math.sin(a))*q+ax*r*cup*(1 if i%2 else .5))
        F=np.array([(0,1+i,1+(i+1)%(2*n)) for i in range(2*n)]); m.tint(zone,k); V=np.array(V); raw(m,V,np.tile(ax,(len(V),1)),F,cast=False); raw(m,V,np.tile(ax*.6,(len(V),1)),F[:,::-1],cast=False)
        if eye is not None: m.col(eye,WIND); e=c+ax*r*.12; W=[e+ax*r*.10]+[e+(u*math.cos(TAU*i/6)+v*math.sin(TAU*i/6))*r*.26 for i in range(6)]; raw(m,np.array(W),np.tile(ax,(7,1)),[(0,1+i,1+(i+1)%6) for i in range(6)],cast=False)
def pad(m,c,ang,yaw,s,k=1.,z=0): m.push(c,(0,yaw,0)); m.push(r=(0,0,ang)); m.tint(z,k); m.push(k=(1,1,.17)); m.lathe([(.001,0),(.36*s,.12*s),(.58*s,.66*s),(.48*s,1.16*s),(.001,1.42*s)],8,caps=False); m.pop(); m.pop(); m.pop()
@reg('tree_prickly1','tree_prickly2','tree_prickly3')
def prickly(name,v):
    t=Tree(name); m=t.m; m.smooth=70; tips=[]
    def grow(c,ang,yaw,s,d):
        pad(m,c,ang,yaw,s,t.u(.86,1.10)); tip=lambda q,o: tuple(np.array(c)+np.array([math.cos(yaw)*math.sin(-ang+o)*1,math.cos(-ang+o),-math.sin(yaw)*math.sin(-ang+o)])*1.32*s*q)
        if d<=0: tips.append((c,ang,yaw,s)); return
        for o in ((-.62,.55) if t.r.rand()<.72 else (t.u(-.4,.4),)): grow(tip(.93,o*.62),ang-o+t.u(-.12,.12),yaw+t.u(-.7,.7),s*t.u(.76,.92),d-1)
        if t.r.rand()<.4: tips.append((c,ang,yaw,s))
    for i in range((2,3,5)[v]): a=TAU*i/(2,3,5)[v]+t.u(-.4,.4); q=(.08,.22,.45)[v]; grow((math.cos(a)*q,-.04,math.sin(a)*q),t.u(-.35,.35),t.u(0,3.1),t.u(.24,.30),(1,2,2)[v])
    for c,ang,yaw,s in tips[:18]:
        for j in range(3): o=(j-1)*.42; p=np.array(c)+np.array([math.cos(yaw)*math.sin(-ang+o),math.cos(-ang+o),-math.sin(yaw)*math.sin(-ang+o)])*1.40*s; m.tint(1,t.u(.85,1.1)); m.push(tuple(p),(0,yaw,0)); m.push(r=(0,0,ang-o)); m.lathe([(.012,-.01),(.027,.03),(.012,.058)],5); m.pop(); m.pop()
    t.done(dict(spring=['#7c9c58','#f0c93c'],summer=['#76944f','#b8324a'],fall=['#6f8c50','#9c2844'],winter=['#7a8a5c','#7a3040']),'Prickly pear',['#76944f','#b8324a'])
@reg('tree_agave','tree_agave_blue')
def agave(name,v):
    t=Tree(name); m=t.m; n=(26,30)[v]
    for i in range(n):
        a=i*2.39996; f=i/n; el=.22+1.12*f**.8; L=(.86-.38*f)*(1,1.25)[v]*t.u(.92,1.08); w=(.085,.055)[v]*(1.1-.3*f); d=np.array([math.cos(a)*math.cos(el),math.sin(el),math.sin(a)*math.cos(el)]); up=nrmz(np.array([-math.cos(a)*math.sin(el),math.cos(el),-math.sin(a)*math.sin(el)])); s_=nrmz(np.cross(up,d)); b=np.array([math.cos(a)*.05,.02,math.sin(a)*.05]); R=[]
        for q,ww,th in((0,.7,.03),(.35,1.0,.028),(.70,.72,.018),(.94,.18,.008)): c=b+d*L*q+up*(.09*q*q-.02)*(1,0)[v]*L; R.append([c+s_*w*ww+up*.022*ww,c+up*-.004,c-s_*w*ww+up*.022*ww,c-up*th*1.4])
        m.tint(0,t.u(.9,1.1)); m.loft(R,caps=True); m.col(0x4a3024); e=b+d*L*.95+up*(.09*.9)*(1,0)[v]*L; m.tube([tuple(e),tuple(e+d*.045)],lambda q:.007*(1-q)+.001,n=3,caps=False)
    t.done(dict(spring=['#7f9c80'],summer=['#7a987c'],fall=['#7a967a'],winter=['#7c9078']) if v==0 else dict(spring=['#7c9ca0'],summer=['#76989e'],fall=['#76969a'],winter=['#7a9296']),('Agave','Blue agave')[v],[('#7a987c','#76989e')[v]])
def rosette(name,title,H,n,L,w,c,stalk=0,flower=None,el0=-.15,k=(.75,1.12)):
    def f(nm,v):
        t=Tree(nm); m=t.m
        if H: m.col(0x8a7458); m.cyl(.11,H,(0,-.03,0),r1=.09,n=8)
        V=[];N=[];F=[];B=[]
        for i in range(n): a=i*2.39996; el=el0+(1.45-el0)*(i/n)**.7; l=L*t.u(.88,1.1); d=np.array([math.cos(a)*math.cos(el),math.sin(el),math.sin(a)*math.cos(el)]); s_=np.array([-math.sin(a),0,math.cos(a)]); up=np.cross(s_,d); up=up if up[1]>0 else -up; b=np.array([0,H,0]); z=len(V); V+=[b-s_*w*.4,b+s_*w*.4,b+d*l*.5+s_*w*.5,b+d*l*.5-s_*w*.5,b+d*l+np.array([0,-.10*l*math.cos(el),0])]; N+=[nrmz(up+d*.3)]*5; F+=[(z,z+1,z+2),(z,z+2,z+3),(z+3,z+2,z+4)]; c_=t.u(*k); B+=[c_*.62,c_*.62,c_,c_,c_*1.1]
        F=np.array(F); V=np.array(V); N=np.array(N); B=np.array(B); A=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F[:,0]]).sum(1); F[A<0]=F[A<0][:,::-1]; m.tint(LEAF)
        for sg in(1,-1): G=F if sg>0 else F[:,::-1]; p=raw(m,V,N*(1 if sg>0 else .8),G,cast=False); p.C=np.repeat(np.clip(B[G.reshape(-1)]*(1 if sg>0 else .78)/2,0,1)[:,None],3,1); p.ao=.4
        if stalk: 
            m.col(0x9a8a5c); m.tube([(0,H,0),(.03,H+stalk*.5,0),(0,H+stalk,0)],lambda q:.022*(1-.6*q),n=5)
            if flower: 
                for i in range(46): y=H+stalk*(.42+.58*i/46); a=i*2.4; r=.16*math.sin(math.pi*min(1,.12+.9*i/46)); m.tint(BLOOM,t.u(.85,1.12)); m.push((math.cos(a)*r,y,math.sin(a)*r)); m.lathe([(.001,.05),(.035,.01),(.045,-.05),(.02,-.045)],5,caps=False); m.pop()
        P=[c]+([flower] if flower else []); t.done(dict(spring=P,summer=P,fall=[c]+(['#b8a070'] if flower else []),winter=[c]+(['#a89468'] if flower else [])),title,P)
    ALL[name]=(f,0)
rosette('tree_yucca','Yucca',.0,64,.75,.045,'#7a9470',1.55,'#f4efdc'); rosette('tree_yucca_tall','Spanish dagger',1.35,70,.62,.05,'#6f8a5c',.75,'#f4efdc',-.6); rosette('tree_sotol','Sotol',.0,120,.80,.022,'#8aa088',2.4,None); rosette('tree_redyucca','Red yucca',0,60,.62,.022,'#6f8a6c',1.35,'#e0584a')
def bush(name,title,clumps,col,shape='kite',size=.16,n=40,flower=None,fr=.05,fn=30,k=(.62,1.16),box=False,se=None,narrow=.6,eye=None,ftop=-.1,cells=(7,),cover=1.7,cs=1.35,core=.70):
    def f(nm,v):
        t=Tree(nm); 
        for c,r in clumps: t.clump(c,r)
        t.cards(cells,cover,cs,k=k,flat=1.,core=core)
        if flower:
            P=[]; tries=0
            while len(P)<fn and tries<4000:
                tries+=1; c,r,_=t.C[t.r.randint(len(t.C))]; y=t.u(ftop,1); a=t.u(0,6.3); q=math.sqrt(1-y*y); p=c+np.array([math.cos(a)*q,y,math.sin(a)*q])*r*1.05
                if all((((p-c2)/(r2*.98))**2).sum()>1 for c2,r2,_ in t.C if c2 is not c): P.append(p)
            flowers(t,P,fr,eye=eye)
        s_=se or dict(spring=[col]+([flower] if flower else []),summer=[col]+([flower] if flower else []),fall=[col]+([flower] if flower else []),winter=[col]+([col] if flower else [])); t.done(s_,title,[col]+([flower] if flower else []))
    ALL[name]=(f,0)
bush('tree_shrub1','Boxwood',[((0,.42,0),(.52,.46,.52)),((.32,.34,.1),(.36,.34,.36)),((-.3,.34,-.12),(.38,.36,.38))],'#4f7a3c'); bush('tree_shrub2','Wax myrtle',[((0,.7,0),(.62,.72,.62)),((.42,.5,.15),(.5,.5,.5)),((-.4,.55,-.2),(.52,.55,.52)),((0,.45,.4),(.5,.45,.45))],'#5c8246',n=26,size=.2)
bush('tree_hedge','Hedge, 2 m',[((x,.52,z),(.36,.54,.34)) for x in(-.8,-.4,0,.4,.8) for z in(0,)],'#466e38',n=44,size=.13); bush('tree_sage','Cenizo',[((0,.55,0),(.62,.56,.62)),((.4,.42,.2),(.46,.42,.46)),((-.4,.45,-.15),(.5,.45,.5))],'#9aa68c',n=30,size=.14,flower='#a868c0',fr=.05,fn=70,se=dict(spring=['#9aa68c','#9aa68c'],summer=['#9aa68c','#a868c0'],fall=['#98a48a','#a868c0'],winter=['#94a088','#94a088']))
bush('tree_lantana','Lantana',[((0,.26,0),(.52,.28,.50)),((.36,.2,.12),(.38,.22,.36)),((-.34,.22,-.14),(.40,.24,.38))],'#5f8a42',n=46,size=.11,flower='#f08a2c',fr=.045,fn=60,eye=0xf6d040,se=dict(spring=['#6f9a4c','#f08a2c'],summer=['#5f8a42','#f08a2c'],fall=['#62883f','#e0702c'],winter=['#8a7a50','#8a7a50'])); bush('tree_rose','Rose bush',[((0,.5,0),(.42,.44,.42)),((.24,.38,.1),(.34,.34,.34)),((-.22,.4,-.1),(.34,.36,.34))],'#4a7238',n=34,size=.13,flower='#d23a4a',fr=.065,fn=22,eye=0xa82838)
bush('tree_esperanza','Esperanza',[((0,1.0,0),(.62,.70,.62)),((.42,.8,.2),(.5,.55,.5)),((-.4,.85,-.2),(.52,.6,.52)),((0,.45,0),(.55,.42,.55))],'#5f9040',cells=(2,),cs=1.5,flower='#f6cc2c',fr=.075,fn=46,se=dict(spring=['#6c9c48','#6c9c48'],summer=['#5f9040','#f6cc2c'],fall=['#5f8c40','#f6cc2c'],winter=['#8a7c54','#8a7c54'])); bush('tree_bougain','Bougainvillea',[((0,.6,0),(.62,.55,.55)),((.5,.9,.1),(.55,.45,.45)),((-.48,1.0,-.1),(.55,.5,.45)),((.1,1.35,0),(.55,.4,.42))],'#5a8640',cells=(11,3),cs=1.4,flower='#d6357c',fr=.095,fn=120)
bush('tree_brush1','Brush',[((0,.5,0),(.62,.48,.58)),((.45,.36,.2),(.42,.34,.42)),((-.42,.4,-.2),(.46,.38,.44))],'#7d8650',cells=(4,3),cs=1.55,cover=1.4,core=.5); bush('tree_brush2','Huisache',[((0,1.3,0),(.9,.55,.85)),((.6,1.0,.3),(.65,.45,.6)),((-.6,1.05,-.3),(.7,.45,.65)),((0,.6,0),(.35,.6,.35))],'#8a9a58',cells=(4,),cs=1.55,cover=1.3,core=0,flower='#f0c030',fr=.05,fn=60,se=dict(spring=['#9aac60','#f0c030'],summer=['#8a9a58','#8a9a58'],fall=['#8c9452','#8c9452'],winter=['#8a8458','#8a8458']))
@reg('tree_bluebonnet','tree_paintbrush','tree_wildflower','tree_sunflower','tree_lawn','tree_tuft','tree_drytuft','tree_bluestem','tree_cane','tree_corn','tree_fern','tree_banana')
def patches(name,v):
    t=Tree(name); m=t.m
    if name=='tree_bluebonnet':      # a square meter of April
        m.col(0xffffff,WIND,'card'); n=(9,6,3)[LV]
        for i in range(n):
            a=i*2.39996+t.u(-.3,.3); d=.40*math.sqrt((i+.5)/n); c=np.array([math.cos(a)*d*1.1,0,math.sin(a)*d*1.1]); b=t.u(0,6.3); w=t.u(.26,.32)*(1,1.2,1.6)[LV]; h=t.u(.42,.50)*(1,1.05,1.1)[LV]; sd=np.array([math.cos(b),0,math.sin(b)])*w; tl=np.array([-math.sin(b),0,math.cos(b)])*t.u(-.06,.06); fl=1 if t.r.rand()<.5 else -1
            V=np.array([c-sd,c+sd,c+sd+tl+(0,h,0),c-sd+tl+(0,h,0)]); u=lambda x,y: ((0+x)/4,(2+y)/4); U=np.array([u(.5-.49*fl,.995),u(.5+.49*fl,.995),u(.5+.49*fl,.02),u(.5-.49*fl,.02)]); F_=np.array([(0,1,2),(0,2,3)]); p=raw(m,V,np.tile(nrmz(np.array([0,1.,0])),(4,1)),F_,cast=False); p.U=U[F_.reshape(-1)]; p.C=np.repeat(np.array([.72,.72,1.,1.])[F_.reshape(-1)][:,None],3,1); p.ao=.2
        t.done(dict(spring=['#6a9450','#3f57b8'],summer=['#94985a','#94985a'],fall=['#8a9058','#8a9058'],winter=['#7a9458','#7a9458']),'Bluebonnets',['#6a9450','#3f57b8'])
    elif name=='tree_paintbrush':
        for i in range(15): x,z=t.u(-.5,.5),t.u(-.5,.5); h=t.u(.20,.32); m.col(0x7a9450,WIND); m.tube([(x,0,z),(x,h*.7,z)],.005,n=3,caps=False); blades(t,(x,h*.45,z),h*.62,.034,7,.55,(.85,1.15),BLOOM)
        blades(t,(0,0,0),.16,.012,1); [blades(t,(t.u(-.5,.5),0,t.u(-.5,.5)),.15,.014,4,.7) for i in range(12)]; t.done(dict(spring=['#7c9a52','#e0502c'],summer=['#94985a','#a8804c'],fall=['#8a9058','#8a9058'],winter=['#7a9058','#7a9058']),'Indian paintbrush',['#7c9a52','#e0502c'])
    elif name=='tree_wildflower':
        P=[]; 
        for i in range(17): x,z=t.u(-.5,.5),t.u(-.5,.5); h=t.u(.20,.42); m.col(0x6a8a48,WIND); m.tube([(x,0,z),(x+t.u(-.04,.04),h,z)],.005,n=3,caps=False); P.append((x,h,z))
        flowers(t,P[:9],.055,n=7,eye=0x5a2a18); flowers(t,P[9:],.045,n=6,k=1.,eye=0xf0c838); [blades(t,(t.u(-.5,.5),0,t.u(-.5,.5)),.22,.014,5,.6) for i in range(12)]; t.done(dict(spring=['#7c9c50','#e8a02c'],summer=['#8a9850','#e0802c'],fall=['#90904e','#d8b040'],winter=['#8a8858','#8a8858']),'Wildflowers',['#7c9c50','#e8a02c'])
    elif name=='tree_sunflower':
        for i in range(5): x,z=t.u(-.4,.4),t.u(-.4,.4); h=t.u(1.2,1.9); m.tint(LEAF,.8); m.tube([(x,0,z),(x+.03,h,z)],.016,n=4,caps=False); [blades(t,(x,h*q,z),.30,.13,2,1.0,(.8,1.1)) for q in(.35,.55,.75)]; flowers(t,[(x+.04,h+.02,z)],.17,n=11,up=.45,eye=0x4a2c18)
        t.done(dict(spring=['#6f9444','#6f9444'],summer=['#6a8e40','#f2b82c'],fall=['#8a8848','#c89430'],winter=['#8a7a50','#8a7a50']),'Sunflowers',['#6a8e40','#f2b82c'])
    elif name=='tree_lawn': [blades(t,(t.u(-.5,.5),0,t.u(-.5,.5)),.085,.016,4,.5,(.72,1.15)) for i in range(46)]; t.done(dict(spring=['#5f8a34'],summer=['#5a8032'],fall=['#7c8440'],winter=['#a89a64']),'Lawn, 1 m',['#5a8032'])
    elif name=='tree_tuft': [blades(t,(t.u(-.10,.10),0,t.u(-.10,.10)),.32,.020,6,.7) for i in range(4)]; t.done(dict(spring=['#7a9c48'],summer=['#7c9446'],fall=['#a09450'],winter=['#b0a068']),'Grass tuft',['#7c9446'])
    elif name=='tree_drytuft': [blades(t,(t.u(-.12,.12),0,t.u(-.12,.12)),.42,.016,7,.8,(.75,1.15)) for i in range(4)]; t.done(dict(spring=['#a8a058'],summer=['#c0a860'],fall=['#c4a660'],winter=['#b8a474']),'Dry grass',['#c0a860'])
    elif name=='tree_bluestem': [blades(t,(t.u(-.16,.16),0,t.u(-.16,.16)),.95,.018,8,.45,(.72,1.15)) for i in range(5)]; t.done(dict(spring=['#8aa458'],summer=['#9aa058'],fall=['#c08a50'],winter=['#b8966a']),'Little bluestem',['#9aa058'])
    elif name=='tree_cane':      # carrizo by the river
        for i in range(16): x,z=t.u(-.6,.6),t.u(-.45,.45); h=t.u(2.6,3.9); q=t.u(-.35,.35); m.tint(LEAF,.86); m.tube([(x,-.05,z),(x+q*.3,h*.55,z),(x+q,h,z)],.016,n=4,caps=False); [blades(t,(x+q*f*f,h*f,z),.62,.050,2,1.1,(.8,1.15)) for f in(.45,.62,.78,.92)]
        t.done(dict(spring=['#8aa455'],summer=['#84a050'],fall=['#a09c54'],winter=['#b09c64']),'River cane',['#84a050'])
    elif name=='tree_corn':
        for i in range(4): x=-.75+.5*i; h=t.u(1.9,2.3); m.tint(LEAF,.8); m.tube([(x,0,0),(x,h,0)],.018,n=4,caps=False); [blades(t,(x,h*f,0),.62,.075,2,1.15,(.8,1.15)) for f in(.25,.42,.6,.78)]; blades(t,(x,h*.96,0),.35,.015,6,.6,(1.2,1.5)); m.col(0xc8b060); m.lathe([(.001,0),(.032,.04),(.03,.16),(.001,.22)],6,(x+.04,h*.52,.02),caps=False)
        t.done(dict(spring=['#7aa048'],summer=['#6f9440'],fall=['#b8a058'],winter=['#b09c64']),'Corn, 2 m of row',['#6f9440'])
    elif name=='tree_fern': [blades(t,(0,0,0),.62,.10,1,1.0,(.75,1.15)) for i in range(20)]; t.done(dict(spring=['#5f9444'],summer=['#588a3e'],fall=['#5c863e'],winter=['#6f8248']),'Fern',['#588a3e'])
    else:
        m.tint(LEAF,.72); m.tube([(0,-.03,0),(.03,.9,0),(0,1.5,0)],lambda q:.09*(1-.45*q),n=7,caps=False)
        for i in range(9):
            a=i*2.4; el=1.15-.11*i; L=t.u(1.2,1.6); d=np.array([math.cos(a)*math.cos(el),math.sin(el),math.sin(a)*math.cos(el)]); s_=np.array([-math.sin(a),0,math.cos(a)]); R=[]; V=[];F=[]; n=6
            for j in range(n+1): f=j/n; c=np.array([0,1.45,0])+d*L*f+np.array([0,-.75*L*f*f*math.cos(el)*.8,0]); w=.24*math.sin(math.pi*min(1,.10+.88*f))**.7; V+=[c+s_*w+np.array([0,.05*w/.2,0]),c,c-s_*w+np.array([0,.05*w/.2,0])]
            for j in range(n): z=j*3; F+=[(z,z+3,z+4),(z,z+4,z+1),(z+1,z+4,z+5),(z+1,z+5,z+2)]
            V=np.array(V); F=np.array(F); N=np.tile(nrmz(np.array([0,1.,0])+d*-.2),(len(V),1)); A=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F[:,0]]).sum(1); F[A<0]=F[A<0][:,::-1]; m.tint(LEAF,t.u(.9,1.12)); raw(m,V,N,F,cast=False); m.tint(LEAF,.76); raw(m,V,N*.8,F[:,::-1],cast=False)
        t.done(dict(spring=['#7aa84a'],summer=['#6f9c42'],fall=['#7c9c44'],winter=['#9a8a54']),'Banana',['#6f9c42'])
# the green of the River Walk: big leaves on long stalks, red cannas, caladiums in the shade
def bigleaf(t,c,d,L,W,zone=None,k=1.,heart=.22,inner=None,cup=.10,n=6):      # one blade from c along d (a unit vector), W wide, pointed; heart: how far it reaches back behind its stalk
    m=t.m; d=nrmz(np.array(d,float)); s_=nrmz(np.cross(np.array([0,1.,0]),d)); up=nrmz(np.cross(d,s_)); up=up if up[1]>0 else -up
    def blade(sc,o,z_,kk):
        V=[]; F=[]; P=[(-heart*.4,0.,0.)]+[(f,0.,0.) for f in np.linspace(.0,1.,n)]; R=[]
        for j,f in enumerate(np.linspace(-heart,1.,n+1)):
            w=W/2*sc*(math.sin(math.pi*min(1.,max(0.,(f+heart)/(1+heart))**.62))**.8 if j not in(n,) else 0.); fx=f if j else -heart*.55; b=-.30*L*max(0,f)**2; q=np.array(c,float)+d*L*fx*sc+np.array([0,b+o,0]); R.append((q+s_*w*(.55 if j==0 else 1)+up*cup*w,q if j else np.array(c,float)+np.array([0,o,0]),q-s_*w*(.55 if j==0 else 1)+up*cup*w))
        for r in R: V+=list(r)
        for j in range(n): z=j*3; F+=[(z,z+3,z+4),(z,z+4,z+1),(z+1,z+4,z+5),(z+1,z+5,z+2)]
        V=np.array(V); F=np.array(F); N=np.tile(nrmz(up+np.array([0,.6,0])),(len(V),1)); A=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F[:,0]]).sum(1); ok=np.abs(A)>1e-9; F=F[ok]; A=A[ok]; F[A<0]=F[A<0][:,::-1]; m.tint(z_,kk); raw(m,V,N,F,cast=False)
        if sc==1: m.tint(LEAF,.70*k); raw(m,V,-N*.6,F[:,::-1],cast=False)
    blade(1.,0.,LEAF if zone is None else zone,k)
    if inner is not None: blade(.70,.012,inner,1.)
@reg('tree_elephantear','tree_canna','tree_caladium')
def riverside(name,v):
    t=Tree(name); m=t.m; lv=LV
    if name=='tree_elephantear':
        n=(10,7,5)[lv]
        for i in range(n): a=i*2.39996+t.u(-.2,.2); h=t.u(.45,1.25)*(1. if i%3 else .7); r=.18+.36*(i/n); q=np.array([math.cos(a)*r,h,math.sin(a)*r]); m.tint(LEAF,.86); m.tube([(math.cos(a)*.05,0,math.sin(a)*.05),(math.cos(a)*r*.55,h*.62,math.sin(a)*r*.55),tuple(q)],lambda f:.016,n=3,caps=False); bigleaf(t,q,(math.cos(a),-.55-.25*(h<.8),math.sin(a)),t.u(.50,.72)*(1,1.1,1.25)[lv],t.u(.44,.58)*(1,1.1,1.25)[lv],k=t.u(.86,1.14),n=(6,4,3)[lv])
        t.done(dict(spring=['#5f9a48'],summer=['#4f8c40'],fall=['#5a8a40'],winter=['#7a9458']),'Elephant ears',['#4f8c40'])
    elif name=='tree_canna':
        P=[]
        for i in range((6,4,3)[lv]):
            x,z=t.u(-.34,.34),t.u(-.34,.34); h=t.u(1.0,1.55); m.tint(LEAF,.84); m.tube([(x,0,z),(x,h,z)],lambda f:.018,n=3,caps=False); b=t.u(0,6.3)
            for j in range((5,4,3)[lv]): f=.12+.17*j*(1,1.2,1.6)[lv]; a=b+j*2.5; bigleaf(t,(x,h*f,z),(math.cos(a),1.5-.25*j,math.sin(a)),t.u(.42,.56),t.u(.17,.22)*(1,1.1,1.3)[lv],k=t.u(.84,1.12),heart=.04,cup=.30,n=(5,4,3)[lv])
            P+=[(x+.04*math.cos(k*2.1),h+.04+.055*k,z+.04*math.sin(k*2.1)) for k in range((4,3,2)[lv])]
        flowers(t,P,.075*(1,1.15,1.4)[lv],n=5,up=.6)
        t.done(dict(spring=['#5f9446','#d8402c'],summer=['#568c3e','#e0452c'],fall=['#6a8c42','#d8702c'],winter=['#8a8450','#8a8450']),'Canna lilies',['#568c3e','#e0452c'])
    else:
        n=(17,11,7)[lv]
        for i in range(n): a=i*2.39996; r=.40*math.sqrt((i+.5)/n); h=.34-.42*r+t.u(-.03,.05); q=(math.cos(a)*r,h,math.sin(a)*r); bigleaf(t,q,(math.cos(a),-.35,math.sin(a)),t.u(.20,.27)*(1,1.2,1.4)[lv],t.u(.17,.22)*(1,1.2,1.4)[lv],k=t.u(.88,1.12),inner=BLOOM if lv<2 or i%2 else None,heart=.26,n=(4,3,3)[lv])
        t.done(dict(spring=['#4f8a42','#e88aa4'],summer=['#4a8240','#e2607e'],fall=['#568240','#d8708a'],winter=['#7a8a50','#9aa06a']),'Caladiums',['#4a8240','#e2607e'])
@reg('tree_dead1','tree_dead2')
def dead(name,v):
    t=Tree(name); S=(1,1.4)[v]; t.m.surf('bark',0xa39a8e,.62); t.limb((0,-.05,0),(.2,2.3*S,.1),.26*S,.16*S,4,.10,8)
    for i in range(7): a=TAU*i/7+t.u(-.3,.3); y=t.u(1.3,2.2)*S; d=t.u(1.0,1.9)*S; e=(math.cos(a)*d,y+t.u(.8,1.9)*S,math.sin(a)*d); P=t.limb((.1,y,.05),e,.09*S,.03*S,3,.18,5); [t.limb(e,(e[0]+t.u(-.7,.7),e[1]+t.u(.3,.9),e[2]+t.u(-.7,.7)),.028*S,.008,2,.15,4) for j in range(2)]
    t.done(None,'Dead tree')
@reg('tree_stump','tree_log')
def logs(name,v):
    t=Tree(name); m=t.m; m.surf('bark',0x8a7868,.52)
    if v==0: m.lathe([(.42,-.04),(.33,.12),(.29,.40),(.27,.42)],11,caps=False); roots(t,.30,5,.2); m.col(0xc8a878); m.lathe([(.275,.415),(.001,.425)],11,caps=False); m.col(0x9a7a50); m.lathe([(.19,.421),(.17,.424)],11,caps=False); m.lathe([(.10,.423),(.085,.426)],11,caps=False)
    else: m.push((0,.24,0),(0,0,math.pi/2)); m.lathe([(.27,-1.5),(.25,0),(.22,1.4)],10,caps=False); m.col(0xc8a878); m.lathe([(.001,-1.51),(.27,-1.5)],10,caps=False); m.lathe([(.22,1.4),(.001,1.41)],10,caps=False); m.pop(); m.surf('bark',0x8a7868,.52); m.tube([(.4,.40,.05),(.55,.75,.18),(.62,.95,.2)],.05,n=5)
    t.done(None,('Stump','Log')[v])
@reg('tree_rock1','tree_rock2','tree_rock3','tree_rocks')
def rock(name,v):
    t=Tree(name); m=t.m; V0,F0=ico(2); m.smooth=32
    def one(c,r,sd):
        d=np.array([MN.noise(Vector(q*1.1+np.array([sd,3.1,7.7]))) for q in V0]); e=np.array([MN.noise(Vector(q*3.1+np.array([sd,1.1,2.7]))) for q in V0]); V=V0*(1+.42*d+.12*e)[:,None]*np.array(r); V=np.where(V>np.array(r)*.72,np.array(r)*.72+(V-np.array(r)*.72)*.25,V); V[:,1]=np.maximum(V[:,1],-r[1]*.35); m.surf('limestone' if 0 else 'concrete',lambda P,N: np.array([.80,.75,.64])*(.86+.18*np.clip(N[:,1:2],0,1))); m.push(c); m.mesh(V+np.array([0,r[1]*.30,0]),[tuple(f) for f in F0],angle=30); m.pop()
    if v<3: one((0,0,0),((.42,.30,.36),(.80,.55,.62),(1.5,1.0,1.2))[v],v*3.3)
    else: [one((t.u(-.8,.8),0,t.u(-.6,.6)),(q,q*.7,q*.85),i*2.1) for i,q in enumerate((.42,.30,.24,.18,.34))]
    t.done(None,('Rock','Boulder','Big boulder','Rocks')[v])
# ---- vines on a wall (the wall is the plane z = 0, they are seen from +z): hanging from a ledge, climbing from the ground, a long curtain, a corner that has been taken over
def vine(name,title,W,H,lines,seed=0):
    def f(nm,_):
        t=Tree(nm,seed); m=t.m; step=(.20,.36,.62)[LV]; size=(.40,.62,1.0)[LV]; GRAY=.74; at=lambda i,u,v: np.stack([1+(i%4+u)/4,(i//4+v)/4],-1); PP=[];NN=[];UU=[];CC=[]; stems=[]
        for x0,y0,x1,y1,thick in lines(t)[::1 if LV<2 else 2]:      # from the root to the tip
            L=math.hypot(x1-x0,y1-y0); n=max(2,int(L/step)); ph=t.u(0,6.3); sw=t.u(.05,.16); P=[np.array([x0+(x1-x0)*k/n+math.sin(ph+k*step*2.1)*sw*min(1,k/2),y0+(y1-y0)*k/n,.05+.03*math.sin(ph*2+k*step*3)]) for k in range(n+1)]; stems.append((P,thick))
            for k in range(n+1):
                f_=k/n; many=2 if (thick>.012 and f_<.75 and LV<2) else 1
                for j in range(many):
                    p=P[k]+np.array([t.u(-.16,.16),t.u(-.10,.10),t.u(.02,.11)]); N=nrmz(np.array([t.u(-.55,.55),t.u(-.05,.60),1.0])); a=t.u(-.9,.9); up=np.array([math.sin(a),math.cos(a),0]); A=nrmz(np.cross(up,N)); B=np.cross(N,A); h=size*.5*t.u(.72,1.15)*(1-.38*f_); V=[p-A*h-B*h,p+A*h-B*h,p+A*h+B*h,p-A*h+B*h]; V=[np.array([v[0],max(v[1],.02),max(v[2],.012)]) for v in V]; c=(11,11,3)[t.r.randint(3)]; b=np.clip(.62+.30*(p[1]/max(H,.1))+t.u(-.14,.18),.45,1.2); fl=t.r.rand()<.5; uv=[at(c,(.004 if fl==(q in(0,3)) else .996),(.996 if q<2 else .004)) for q in range(4)]
                    for tri in((0,1,2),(0,2,3)):
                        for q in tri: PP.append(V[q]); NN.append(nrmz(N*.6+np.array([0,.45,.5]))); UU.append(uv[q]); CC.append(b*(.82 if q<2 else 1.08))
        m.tint(LEAF,1.,'card'); PP=np.array(PP); F=np.arange(len(PP)).reshape(-1,3); p=raw(m,PP,np.array(NN),F,cast=False); p.C=np.repeat(np.clip(np.array(CC)/2/GRAY,0,1)[:,None],3,1); p.U=np.array(UU); p.ao=.3
        if LV<2:
            m.surf('bark',0x6e5a44,.5)
            for P,th in stems: m.tube([tuple(q) for q in P[::(1 if LV==0 else 2)]]+([] if (len(P)-1)%(1 if LV==0 else 2)==0 else [tuple(P[-1])]),lambda q,th=th: th*(1-.75*q)+.003,n=3,caps=False)
        if name.endswith('1'): m.meta['also']=['tree_ivy']
        t.done(dict(spring=['#7ba64a'],summer=['#58843a'],fall=['#a8622e'],winter=['#7d7248']),title,['#58843a'])
    ALL[name]=(f,0)
vine('tree_ivy1','Vines from a ledge',3.0,3.2,lambda t:[(x,3.15+t.u(-.05,.05),x+t.u(-.25,.25),3.15-t.u(.9,2.9),.010) for x in np.linspace(-1.35,1.35,11)]+[(-1.5,3.1,1.5,3.1,.018)],1)
vine('tree_ivy2','Vines up a wall',2.8,3.4,lambda t:[(t.u(-.25,.25),0,q*1.25+t.u(-.2,.2),t.u(1.9,3.3),.020) for q in(-1,-.6,-.25,.1,.4,.75,1)]+[(q*.5,1.1+t.u(-.2,.2),q*1.4,1.6+t.u(-.4,.7),.012) for q in(-1,-.8,.7,1)],2)
vine('tree_ivy3','A curtain of vines',2.4,6.2,lambda t:[(x,6.1+t.u(-.1,.1),x+t.u(-.3,.3),6.1-t.u(2.6,5.9),.011) for x in np.linspace(-1.05,1.05,9)]+[(-1.2,6.05,1.2,6.05,.018)],3)
vine('tree_ivy4','A wall the vines have taken',4.6,4.4,lambda t:[(-2.1+t.u(-.1,.3),0,-2.1+q*4.0,4.3-3.0*q**1.4+t.u(-.4,.3),.022) for q in np.linspace(0,1,9)]+[(-1.9+q*1.9,1.0+t.u(-.3,.3),-1.6+q*2.4,2.2+t.u(-.6,1.1),.013) for q in np.linspace(0,1,8)]+[(-2.2,.3,-1.0+t.u(0,1.6),t.u(.4,1.2),.014) for _ in range(4)],4)
# ---- the bare ones of winter: limbs and twigs
def bare(src,fn,v):
    def f(name,_):
        T=Tree.foliage; D=Tree.done; K=Tree.cards
        def twigs(s,*a,**k):      # where a clump of leaves was: the twigs that carried it
            if k.get('zone')==BLOOM: return s
            m=s.m; m.col(0x7d7266); m.ao=.45; nt=(8,5,3)[LV]
            for c,r,_ in s.C:
                rm=float((r[0]*r[1]*r[2])**(1/3)); R=(.026,.040,.062)[LV]*min(1.5,.45+rm*.6)
                for i in range(nt):
                    a=(i+s.u(0,.8))/nt*2*math.pi; y=s.u(-.08,1.) if i else .96; q=math.sqrt(max(0,1-y*y)); d=np.array([math.cos(a)*q,y,math.sin(a)*q]); b=c-np.array([0,r[1]*.6,0])+s.r.uniform(-.06,.06,3)*rm; e=c+d*r*s.u(.82,1.08); h=(b+e)/2+s.r.uniform(-.13,.13,3)*rm+np.array([0,-.04*rm,0]); m.tube([b,h,e],lambda t:R*(1-.8*t)+.004,n=3,caps=False)
                    for j in range((3,1,0)[LV]): t=s.u(.30,.92); p=(b+(h-b)*t*2) if t<.5 else (h+(e-h)*(t*2-1)); g=nrmz((d+s.r.uniform(-.95,.95,3)+np.array([0,.25,0]))[None])[0]; m.tube([p,p+g*rm*s.u(.30,.62)],lambda t:R*.52*(1-.75*t)+.003,n=3,caps=False)
            return s
        Tree.foliage=twigs; Tree.cards=twigs; Tree.done=lambda s,seasons=None,title='',paint=None: D(s,None,title+', bare',None)
        try: fn(name,v)
        finally: Tree.foliage=T; Tree.done=D; Tree.cards=K
    ALL[src+'_bare']=(f,0)
for n in('tree_mesquite1','tree_mesquite2','tree_elm1','tree_elm2','tree_pecan1','tree_pecan2','tree_cypress1','tree_cypress2','tree_myrtle1','tree_myrtle2','tree_redbud'): bare(n,*ALL[n])
# which kinds are grown again for further off; the others are thinned by pack.mjs
FAR=[n for n in ALL if re.match(r'tree_(palm|bluebonnet|liveoak|mesquite|elm|juniper|pecan|cypress|myrtle|redbud|magnolia|shrub|hedge|sage|lantana|rose|esperanza|bougain|brush|ivy)',n)]
if __name__=='__main__':
    want=[a for a in sys.argv[1:]] or list(ALL)
    for n in want:
        for lv in ((0,1,2) if n in FAR else (0,)):
            LV=lv
            try: fn,i=ALL[n]; fn(n,i)
            except Exception as e: import traceback; print('FAIL',n,e); traceback.print_exc(limit=4)
        LV=0
