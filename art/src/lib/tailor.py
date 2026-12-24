# The tailor's bench: modern clothes cut from the plain body's own skin (lib/folk.py), so that they fit every body that skin can become.
# A Sheet is a piece of cloth: corners, each tied to up to four corners of the skin, and triangles. Cut it with clip(), loosen it, sew things on with patch(), line(), loft(), button().
# A Wear is a whole garment. finish() works out what it covers and writes art/wear/ID.bin in the form art/wear.js reads (the same as Wayfarer's).
# Colours: zones 0..3 take the wearer's colours, 255 is painted as it is. Angles: 0 is the front, + goes to the wearer's left. Heights are on the plain body: waist .80, armpit 1.09, neck 1.20, knee .39, ankle .07.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from panel import *
import folk as K, base64, zlib
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
B,BN,NB=K.B,K.BN,K.n; JO=['pelvis','spine','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR']; pi=math.pi
def _jn(i,sd): k=K.JN[i]; return k if k in('pelvis','spine','head') else k[:-1]+sd
JB=np.zeros((2*NB,15)); 
for i in range(NB):
    for h_,sd in((0,'L'),(NB,'R')): JB[i+h_,JO.index(_jn(K.bj[i,0],sd))]+=1-K.bw[i]; JB[i+h_,JO.index(_jn(K.bj[i,1],sd))]+=K.bw[i]
ARM=JB[:,3:9].sum(1); LEG=JB[:,9:15].sum(1); SIDE=np.where(np.arange(2*NB)<NB,1,-1); OUT=((BN*(1,0,1))*(B*(1,0,1))).sum(1)>.35*np.hypot(B[:,0],B[:,2])*np.hypot(BN[:,0],BN[:,2])
AT=K.AT; ax=lambda sd,y: np.stack([np.interp(y,[AT['handL'][1],AT['foreL'][1],AT['armL'][1]],[AT['handL'][0],AT['foreL'][0],AT['armL'][0]])*sd,np.interp(y,[AT['handL'][1],AT['foreL'][1],AT['armL'][1]],[AT['handL'][2],AT['foreL'][2],AT['armL'][2]])],-1)
lx=lambda sd,y: np.stack([np.interp(y,[AT['footL'][1],AT['shinL'][1],AT['legL'][1]],[AT['footL'][0],AT['shinL'][0],AT['legL'][0]])*sd,np.interp(y,[AT['footL'][1],AT['shinL'][1],AT['legL'][1]],[-.012+.02,AT['shinL'][2],0.])],-1)
def rays(P,F,O,D,far=True):      # where rays strike a heap of triangles: t, which, u, v (the farthest, or the nearest)
    a=P[F[:,0]]; e1=P[F[:,1]]-a; e2=P[F[:,2]]-a; n=len(O); T=np.full(n,np.nan); W=np.full(n,-1); U=np.zeros(n); V=np.zeros(n)
    for i in range(n):
        d=D[i]; h=np.cross(d,e2); q=(e1*h).sum(1); ok=np.abs(q)>1e-12; f=1/np.where(ok,q,1); s=O[i]-a; u=f*(s*h).sum(1); x=np.cross(s,e1); v=f*(x@d); t=f*(e2*x).sum(1); g=ok&(u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0002)&(t>1e-5)
        if g.any(): c=np.nonzero(g)[0]; j=c[np.argmax(t[c])] if far else c[np.argmin(t[c])]; T[i]=t[j]; W[i]=j; U[i]=u[j]; V[i]=v[j]
    return T,W,U,V
# how far out the trunk lies, by angle and height (arms left out), and how cloth would fall from it
NTH,NY=72,76; YS=np.linspace(.50,1.20,NY); TH=np.linspace(-pi,pi,NTH,endpoint=False); ZC=-.006
_tf=K.BT[(ARM[K.BT]<.5).all(1)]
def _table():
    f=os.path.join(os.environ.get('ART_TMP','/home/claude/work/wear'),'trunk.npy')
    if os.path.exists(f): return np.load(f)
    R=np.zeros((NY,NTH))
    for j,y in enumerate(YS): O=np.tile((0,y,ZC),(NTH,1)); D=np.stack([np.sin(TH),0*TH,np.cos(TH)],1); t,_,_,_=rays(B,_tf,O,D); R[j]=np.where(np.isnan(t),0,t)
    for j in range(NY-2,-1,-1): R[j]=np.where(R[j]<.02,R[j+1],R[j])
    for j in range(1,NY): R[j]=np.where(R[j]<.02,R[j-1],R[j])
    os.makedirs(os.path.dirname(f),exist_ok=True); np.save(f,R); return R
RT=_table()
def smooth_th(R,k=2): 
    for _ in range(k): R=(np.roll(R,1,-1)+2*R+np.roll(R,-1,-1))/4
    return R
def look(R,th,y): a=((np.asarray(th)+pi)/TAU*NTH)%NTH; b=np.clip((np.asarray(y)-YS[0])/(YS[-1]-YS[0])*(NY-1),0,NY-1.001); i=a.astype(int); j=b.astype(int); u,v=a-i,b-j; i1=(i+1)%NTH; return (R[j,i]*(1-u)+R[j,i1]*u)*(1-v)+(R[j+1,i]*(1-u)+R[j+1,i1]*u)*v
def _hull():      # the same, but bridging every hollow, as cloth does
    from shapely.geometry import MultiPoint
    H=RT.copy(); R=smooth_th(RT,1)
    for j in range(NY):
        p=np.stack([R[j]*np.sin(TH),R[j]*np.cos(TH)],1); h=np.array(MultiPoint(p).convex_hull.exterior.coords); 
        for i,t in enumerate(TH):
            d=np.array([math.sin(t),math.cos(t)]); a,b=h[:-1],h[1:]; e=b-a; q=d[0]*(-e[:,1])+d[1]*e[:,0]; q=np.where(np.abs(q)<1e-12,1e-12,q); k=(a[:,0]*(-e[:,1])+a[:,1]*e[:,0])/q; u=(d[0]*a[:,1]-d[1]*a[:,0])/q; ok=(k>0)&(u>=-1e-6)&(u<=1+1e-6); H[j,i]=max(H[j,i],k[ok].max() if ok.any() else 0)
    return smooth_th(H,1)
RH=_hull()
def falls(k,top=1.09):      # cloth hanging from the chest: it comes back in by k metres a metre
    R=RH.copy(); jt=int(np.searchsorted(YS,top)); 
    for j in range(jt-1,-1,-1): R[j]=np.maximum(R[j],R[j+1]-k*(YS[1]-YS[0]))
    return R
# ---- ties
def pick(sel,P,k=6,s0=.014):
    ix=np.nonzero(sel)[0]; d,i=cKDTree(B[ix]).query(P,k=k); s=np.maximum(s0,.55*d[:,:1]); w=np.exp(-(d/s)**2/2); w/=w.sum(1)[:,None]; o=np.argsort(-w,1)[:,:4]; I=ix[np.take_along_axis(i,o,1)]; w=np.take_along_axis(w,o,1); return I,w/w.sum(1)[:,None]
def mixties(Ia,Wa,Ib,Wb,t):
    n=len(Ia); I=np.zeros((n,4),int); W=np.zeros((n,4))
    for q in range(n):
        d={}
        for i,w in zip(Ia[q],Wa[q]*(1-t[q])): d[i]=d.get(i,0)+w
        for i,w in zip(Ib[q],Wb[q]*t[q]): d[i]=d.get(i,0)+w
        l=sorted(((w,i) for i,w in d.items() if w>1e-6),reverse=True)[:4]; s=sum(w for w,_ in l) or 1
        for j,(w,i) in enumerate(l): I[q,j]=i; W[q,j]=w/s
        for j in range(len(l),4): I[q,j]=l[0][1]
    return I,W
def joints(I,W): q=(JB[I]*W[:,:,None]).sum(1); a=np.argsort(-q,1)[:,:2]; w=np.take_along_axis(q,a,1); w/=np.maximum(w.sum(1),1e-9)[:,None]; return a,w[:,1]
HC=np.array([0,.48*K.HU+K.UP,-.04*K.HU+K.HZ]); _hv=np.linspace(.02,1.,40)
def _skull():
    f=os.path.join(os.environ.get('ART_TMP','/home/claude/work/wear'),'skull.npy')
    if os.path.exists(f): return np.load(f)
    R=np.zeros((40,NTH)); sel=(K.HP[K.HT][:,:,1].max(1)>1.27)
    for j,v in enumerate(_hv): D=np.stack([np.sin(TH)*math.sin(v*pi),np.full(NTH,-math.cos(v*pi)),np.cos(TH)*math.sin(v*pi)],1); t,_,_,_=rays(K.HP,K.HT[sel],np.tile(HC,(NTH,1)),D); R[j]=np.where(np.isnan(t),0,t)
    for j in range(38,-1,-1): R[j]=np.where(R[j]<.02,R[j+1],R[j])
    np.save(f,R); return R
SK=smooth_th(_skull(),1)
from scipy.ndimage import maximum_filter as _mf, uniform_filter as _uf
SKM=_uf(_mf(SK,size=(5,9),mode=('nearest','wrap')),size=(5,9),mode=('nearest','wrap'))
def skull(th,v,SK=SK): th=np.asarray(th,float); v=np.broadcast_to(np.asarray(v,float),th.shape); a=((th+pi)/TAU*NTH)%NTH; b=np.clip((v-_hv[0])/(_hv[-1]-_hv[0])*39,0,38.999); i=a.astype(int); j=b.astype(int); u,w=a-i,b-j; i1=(i+1)%NTH; return (SK[j,i]*(1-u)+SK[j,i1]*u)*(1-w)+(SK[j+1,i]*(1-u)+SK[j+1,i1]*u)*w
def Hm(th,v,d=0.): return H_(th,v,d,SKM)
def H_(th,v,d=0.,SK=SK): th=np.asarray(th,float); v=np.broadcast_to(np.asarray(v,float),th.shape); r=skull(th,v,SK)+d; q=np.sin(v*pi); return np.stack([np.sin(th)*q*r,-np.cos(v*pi)*r,np.cos(th)*q*r],-1)+HC
class Sheet:
    def __init__(s,P,I,W,F): s.P=np.asarray(P,float); s.I=np.asarray(I,int); s.W=np.asarray(W,float); s.F=np.asarray(F,int)
    @staticmethod
    def skin(fsel): F=K.BT[fsel]; u,inv=np.unique(F,return_inverse=True); I=np.zeros((len(u),4),int); I[:,:]=u[:,None]; W=np.zeros((len(u),4)); W[:,0]=1; return Sheet(B[u],I,W,inv.reshape(-1,3))
    @property
    def S(s): return (B[s.I]*s.W[:,:,None]).sum(1)      # the skin beneath
    @property
    def SN(s): n=(BN[s.I]*s.W[:,:,None]).sum(1); return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
    @property
    def arm(s): return (ARM[s.I]*s.W).sum(1)
    def keep(s,f): F=s.F[f]; u,inv=np.unique(F,return_inverse=True); return Sheet(s.P[u],s.I[u],s.W[u],inv.reshape(-1,3))
    def clip(s,v,both=False):      # keep where v > 0; v: a number for each corner, or a function of the sheet
        v=v(s) if callable(v) else v; v=np.where(np.abs(v)<1e-7,1e-7,v); pos=v>0; E={}; A=[]; Bb=[]; T=[]; n=len(s.P); Fp=[]; Fn=[]
        def cutp(a,b):
            k=(a,b) if a<b else (b,a)
            if k not in E: E[k]=n+len(A); i,j=k; A.append(i); Bb.append(j); T.append(v[i]/(v[i]-v[j]))
            return E[k]
        for f in s.F:
            p=pos[f]; c=p.sum()
            if c==3: Fp.append(tuple(f)); continue
            if c==0: Fn.append(tuple(f)); continue
            r=int(np.nonzero(p)[0][0]) if c==1 else int(np.nonzero(~p)[0][0]); a,b,d=f[r],f[(r+1)%3],f[(r+2)%3]; x,y=cutp(a,b),cutp(a,d); one=[(a,x,y)]; two=[(x,b,d),(x,d,y)]
            (Fp if c==1 else Fn).extend(one); (Fn if c==1 else Fp).extend(two)
        P,I,W=s.P,s.I,s.W
        if A: A=np.array(A); Bb=np.array(Bb); T=np.array(T); I2,W2=mixties(I[A],W[A],I[Bb],W[Bb],T); P=np.concatenate([P,P[A]*(1-T)[:,None]+P[Bb]*T[:,None]]); I=np.concatenate([I,I2]); W=np.concatenate([W,W2])
        q=Sheet(P,I,W,np.array(Fp,int).reshape(-1,3)); q=q.keep(slice(None))
        if both: r=Sheet(P,I,W,np.array(Fn,int).reshape(-1,3)); return q,r.keep(slice(None))
        return q
    def split(s,v,lab):
        v=np.where(np.abs(v)<1e-7,1e-7,v); pos=v>0; E={}; A=[]; Bb=[]; T=[]; n=len(s.P); F=[]; L=[]
        def cutp(a,b):
            k=(a,b) if a<b else (b,a)
            if k not in E: E[k]=n+len(A); i,j=k; A.append(i); Bb.append(j); T.append(v[i]/(v[i]-v[j]))
            return E[k]
        for f,l in zip(s.F,lab):
            p=pos[f]; c=p.sum()
            if c in(0,3): F.append(tuple(f)); L.append((*l,c==3)); continue
            r=int(np.nonzero(p)[0][0]) if c==1 else int(np.nonzero(~p)[0][0]); a,b,d=f[r],f[(r+1)%3],f[(r+2)%3]; x,y=cutp(a,b),cutp(a,d); F+=[(a,x,y),(x,b,d),(x,d,y)]; L+=[(*l,c==1),(*l,c!=1),(*l,c!=1)]
        P,I,W=s.P,s.I,s.W; J=getattr(s,'J',None); ex={}
        if A:
            A=np.array(A); Bb=np.array(Bb); T=np.array(T); I2,W2=mixties(I[A],W[A],I[Bb],W[Bb],T); P=np.concatenate([P,P[A]*(1-T)[:,None]+P[Bb]*T[:,None]]); I=np.concatenate([I,I2]); W=np.concatenate([W,W2])
            if J is not None and len(J)==n: ex=dict(J=np.concatenate([J,J[A]]),jw=np.concatenate([s.jw,s.jw[A]*(1-T)+s.jw[Bb]*T]),cw=np.concatenate([s.cw,s.cw[A]*(1-T)+s.cw[Bb]*T]))
        elif J is not None: ex=dict(J=J,jw=s.jw,cw=s.cw)
        q=Sheet(P,I,W,np.array(F,int)); [setattr(q,k,x) for k,x in ex.items()]; return q,L
    def fine(s,sel=None):      # every triangle in four
        E=np.sort(np.concatenate([s.F[:,[0,1]],s.F[:,[1,2]],s.F[:,[2,0]]]),1); u,j=np.unique(E,axis=0,return_inverse=True); j=j.ravel(); n=len(s.P); m=len(s.F); I2,W2=mixties(s.I[u[:,0]],s.W[u[:,0]],s.I[u[:,1]],s.W[u[:,1]],np.full(len(u),.5)); P=np.concatenate([s.P,(s.P[u[:,0]]+s.P[u[:,1]])/2]); a,b,c=j[:m]+n,j[m:2*m]+n,j[2*m:]+n; F=np.concatenate([np.stack([s.F[:,0],a,c],1),np.stack([a,s.F[:,1],b],1),np.stack([c,b,s.F[:,2]],1),np.stack([a,b,c],1)]); return Sheet(P,np.concatenate([s.I,I2]),np.concatenate([s.W,W2]),F)
    def loops(s):      # the open edges, each a ring of corners in order, seen with the cloth on the left
        E={}; 
        for f in s.F:
            for a,b in((f[0],f[1]),(f[1],f[2]),(f[2],f[0])): E[(a,b)]=1
        nx={a:b for (a,b) in E if (b,a) not in E}; o=[]
        while nx:
            a=next(iter(nx)); r=[a]; b=nx.pop(a)
            while b!=a and b in nx: r.append(b); b=nx.pop(b)
            if len(r)>2: o.append(np.array(r))
        return o
    def smooth(s,n=4,k=.5,lo=.004,fix=None):      # cloth evens out, but never goes inside the skin
        F=s.F; m=len(s.P); a=np.concatenate([F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]]); b=np.concatenate([F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]); M=coo_matrix((np.ones(len(a)),(a,b)),shape=(m,m)).tocsr(); M.data[:]=1; edge=np.zeros(m,bool); 
        for l in s.loops(): edge[l]=True
        L=M.copy().tolil(); 
        for l in s.loops():
            for q,i in enumerate(l): L.rows[i]=[l[q-1],l[(q+1)%len(l)]]; L.data[i]=[1.,1.]
        L=L.tocsr(); d=np.maximum(np.asarray(L.sum(1)).ravel(),1); S,N=s.S,s.SN; fx=np.zeros(m,bool) if fix is None else fix
        for _ in range(n): Q=(1-k)*s.P+k*(L@s.P)/d[:,None]; Q=np.where((edge|fx)[:,None],np.where(fx[:,None],s.P,Q),Q); h=((Q-S)*N).sum(1); Q+=N*np.maximum(0,lo-h)[:,None]; s.P=Q
        return s
    def copy(s): return Sheet(s.P.copy(),s.I.copy(),s.W.copy(),s.F.copy())
    def extend(s,loop,rings,J,jw,cw,sel=None):      # more cloth, hung on an open edge: rings of the same number of corners, in the same order
        n=len(loop); P=[s.P]; I=[s.I]; W=[s.W]; F=[s.F]; b=len(s.P); jj,ww=joints(s.I,s.W); s.J,s.jw,s.cw=jj,ww,np.zeros(len(s.P)); prev=np.asarray(loop); JJ=[s.J]; JW=[s.jw]; CW=[s.cw]
        for q,r in enumerate(rings):
            r=np.asarray(r,float); i,w=pick(sel if sel is not None else (ARM<.5)&OUT&(B[:,1]>.10),r,8,.030); cur=np.arange(n)+b; b+=n; P.append(r); I.append(i); W.append(w); a=np.arange(n); c=(a+1)%n; F.append(np.concatenate([np.stack([prev[a],cur[a],prev[c]],1),np.stack([prev[c],cur[a],cur[c]],1)])); prev=cur; JJ.append(J(r)); JW.append(jw(r)); CW.append(cw(r))
        s.P,s.I,s.W,s.F=np.concatenate(P),np.concatenate(I),np.concatenate(W),np.concatenate(F); s.J,s.jw,s.cw=np.concatenate(JJ),np.concatenate(JW),np.concatenate(CW); 
        t=s.F[-1]; m=np.cross(s.P[t[1]]-s.P[t[0]],s.P[t[2]]-s.P[t[0]]); 
        if m@((s.P[t].mean(0)-(0,s.P[t].mean(0)[1],0)))<0: k=sum(len(f) for f in F[1:]); s.F[-k:]=s.F[-k:][:,::-1]
        s.end=prev; return s
def region(what):      # which triangles of the skin: 'top' trunk and arms, 'trunk', 'arms', 'low' hips and legs, 'feet'
    a=ARM[K.BT].mean(1); g=LEG[K.BT].mean(1); y=B[K.BT][:,:,1].mean(1); x=np.abs(B[K.BT][:,:,0]).mean(1); h=JB[:,[5,8]].sum(1)[K.BT].mean(1); ft=JB[:,[11,14]].sum(1)[K.BT].mean(1); arm=(a>.5)|((x>.112)&(y<1.07)&(y>.60)&(a>.05)&(g<.05))
    return Sheet.skin({'top':(y>.55)&(arm|(g<2)),'trunk':~arm&(y>.55),'arms':arm,'low':~arm&(y<.95),'feet':(ft>.01)&(y<.30),'all':np.ones(len(y),bool)}[what])
# ---- a whole garment
class Wear:
    def __init__(s,name,title='',slot='chest',layer=2): s.name=name; s.title=title; s.slot=slot; s.layer=layer; s.parts=[]; s.cl=None; s.late=False; s.col0=(rgb(0x888888),255); s.lo,s.hi=.80,1.12; s.nz=.03; s.glove=None; s.hang=None; s.neck=None; s.open=False; s.see=False; s.dt=None; s.hatl=None
    def zone(s,k,v=1.): s.col0=(np.array([v/2]*3),k); return s
    def paint(s,c): s.col0=(rgb(c),255); return s
    # ---- laying a piece down. kind 0 on the body, 1 on the head; cw: how loose it hangs; J: given joints (n,2) and share
    def add(s,P,F,I=None,W=None,kind=0,cw=None,N=None,sharp=50,J=None,jw=None,flat=False,cover=True,shade=True):
        P=np.asarray(P,float); F=np.asarray(F,int)
        if len(F)==0: return
        if I is None: I,W=s.tie(P,kind)
        if N is None: P,I,W,F,N,ex=split_normals(P,I,W,F,sharp); cw=None if cw is None else np.asarray(cw)[ex]; J=None if J is None else np.asarray(J)[ex]; jw=None if jw is None else np.asarray(jw)[ex]
        g=getattr(s,'tg',None)      # what is sewn onto hanging cloth (hem lines, flowers, pockets) hangs and swings as that cloth does
        if J is None and kind==0 and g is not None and hasattr(g,'J') and len(g.J)==len(g.P) and (np.asarray(g.cw)>0).any():
            d,i=cKDTree(g.P).query(P,k=3); on=d[:,0]<.035
            if on.any():
                q=1/(d+1e-5); q/=q.sum(1)[:,None]; J,jw=joints(I,W); J=np.array(J); jw=np.array(jw,float); c0=np.zeros(len(P)) if cw is None else np.array(cw,float); J[on]=np.asarray(g.J)[i[on,0]]; jw[on]=(np.asarray(g.jw)[i]*q).sum(1)[on]; c0[on]=(np.asarray(g.cw)[i]*q).sum(1)[on]; cw=c0
        n=len(P); c,z=s.col0; s.parts.append(dict(P=P,N=N,F=F,I=I,W=W,T=np.full(n,kind),cw=np.zeros(n) if cw is None else np.asarray(cw,float),J=J,jw=jw,C=np.tile(c,(n,1)),z=np.full(n,z),late=s.late,flat=flat,cover=cover,shade=shade)); return s.parts[-1]
    def sheet(s,sh,**k):
        s.last=s.tg=sh
        if hasattr(sh,'J') and len(sh.J)==len(sh.P): k={**dict(J=sh.J,jw=sh.jw,cw=sh.cw),**k}
        return s.add(sh.P,sh.F,sh.I,sh.W,**k)
    def tie(s,P,kind=0,where=None):
        if kind==1: d,i=cKDTree(K.HP).query(P,k=6); q=np.maximum(.012,.55*d[:,:1]); w=np.exp(-(d/q)**2/2); w/=w.sum(1)[:,None]; o=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,o,1); return np.take_along_axis(i,o,1),w/w.sum(1)[:,None]
        w=where or s.hang or 'trunk'
        if w=='skirt': return pick((ARM<.5)&OUT&(B[:,1]>.10),P,8,.030)
        if w in('armL','armR'): sd=1 if w=='armL' else -1; return pick((ARM>.4)&(SIDE==sd),P,6,.012)
        if w in('legL','legR'): sd=1 if w=='legL' else -1; return pick((LEG>.5)&(SIDE==sd),P,6,.012)
        return pick((ARM<.5)|(B[:,1]>1.10),P,6,.014)
    # ---- finding places on what has been sewn so far
    def target(s,sh=None): s.tg=sh or s.last; return s
    def hit(s,O,D,far=True):
        g=s.tg; t,w,u,v=rays(g.P,g.F,O,D,far); bad=np.isnan(t)
        if bad.all(): raise ValueError('nothing there')
        if bad.any():
            ok=np.nonzero(~bad)[0]; near=ok[np.argmin(np.abs(np.nonzero(bad)[0][:,None]-ok[None]),1)]; b_=np.nonzero(bad)[0]; t[b_],w[b_],u[b_],v[b_]=t[near],w[near],u[near],v[near]
        f=g.F[w]; a,b,c=f[:,0],f[:,1],f[:,2]; P=O+D*t[:,None]; vn=vnormals(g.P,g.F); N=vn[a]*(1-u-v)[:,None]+vn[b]*u[:,None]+vn[c]*v[:,None]; N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]; k=(1-u-v)+u; I,W=mixties(g.I[a],g.W[a],g.I[b],g.W[b],np.where(k>1e-9,u/np.maximum(k,1e-9),0)); I,W=mixties(I,W,g.I[c],g.W[c],np.clip(v,0,1)); return P,N,I,W
    def at(s,base,th,y):      # base: 'T' round the trunk, 'armL', 'legL', ... th and y: arrays
        th=np.atleast_1d(np.asarray(th,float)); y=np.broadcast_to(np.asarray(y,float),th.shape).copy(); D=np.stack([np.sin(th),0*th,np.cos(th)],1)
        if base=='T': O=np.stack([0*th,y,0*th+ZC],1)
        else: c=(ax if base[:3]=='arm' else lx)(1 if base[-1]=='L' else -1,y); O=np.stack([c[:,0],y,c[:,1]],1)
        return s.hit(O,D,far=base=='T')
    def rad(s,base,th,y):
        for e in(0,.25,-.25,.5,-.5,.8,-.8,1.2,-1.2,1.7,-1.7):
            try: P,_,_,_=s.at(base,[th+e],y); break
            except ValueError: P=None
        if P is None: return .11
        c=np.array([0,ZC]) if base=='T' else (ax if base[:3]=='arm' else lx)(1 if base[-1]=='L' else -1,np.array([y]))[0]; return float(np.hypot(P[0,0]-c[0],P[0,2]-c[1]))
    def patch(s,poly,base,th,y,lift=.0022,g=.035,holes=(),edge=0,rad=None,curve=0,**k):      # a flat shape (metres) laid on the cloth about (th, y); edge: a turned-in border
        r=rad or s.rad(base,th,y); P2,F,rings=cut(poly,holes,g,g); a,b_=th+P2[:,0]/r,y+P2[:,1]; P,N,I,W=s.at(base,a,b_); Q=P+N*lift; p=s.add(Q,F,I,W,N=N,**{**dict(cover=False,flat=lift<.012),**k})
        if edge:
            for R in rings: m=len(R); q=np.array(R); a,b_=th+q[:,0]/r,y+q[:,1]; P,N,I,W=s.at(base,a,b_); V=np.concatenate([P+N*lift,P+N*max(lift-edge,-.001)]); j=(np.arange(m)+1)%m; i=np.arange(m); s.add(V,np.concatenate([np.stack([i,i+m,j],1),np.stack([j,i+m,j+m],1)]),np.concatenate([I,I]),np.concatenate([W,W]),sharp=35,cover=False)
        return p
    def line(s,pts,base,th=0,y=0,w=.004,lift=.0022,taper=False,step=.03,rad=None,closed=False,raised=False,**k):      # a seam, a stripe, a fold: along points (u, v) in metres about (th, y); u is an angle when rad == 1
        r=rad or s.rad(base,th,y); p=np.array(dense(pts,step,closed) if step else pts,float); n=len(p); t=np.gradient(p,axis=0) if n>2 else np.repeat(p[1:]-p[:1],2,0); t/=np.maximum(np.linalg.norm(t,axis=1),1e-9)[:,None]; q=np.stack([-t[:,1],t[:,0]],1); wd=np.full(n,w/2)*(np.maximum(.06,np.sin(np.linspace(0,pi,n))**.7) if taper else 1); L=p+q*wd[:,None]; R=p-q*wd[:,None]; V=np.concatenate([L,R]); a,b_=th+V[:,0]/r,y+V[:,1]; P,N,I,W=s.at(base,a,b_); i=np.arange(n-1 if not closed else n); j=(i+1)%n; F=np.concatenate([np.stack([i,i+n,j],1),np.stack([j,i+n,j+n],1)]); Q=P+N*lift
        if not raised: return s.add(Q,F,I,W,N=N,cover=False,flat=True,**k)
        c=np.concatenate([p]); P0,N0,I0,W0=s.at(base,th+c[:,0]/r,y+c[:,1]); m=len(c); V=np.concatenate([P+N*.0006,P0+N0*lift]); II=np.concatenate([I,I0]); WW=np.concatenate([W,W0]); F=np.concatenate([np.stack([i,i+2*n,j],1),np.stack([j,i+2*n,j+2*n],1),np.stack([i+2*n,i+n,j+2*n],1),np.stack([j+2*n,i+n,j+n],1)]); return s.add(V,F,II,WW,sharp=80,cover=False,**k)
    def fold(s,base,th,y,ln,ang,w=.0055,c=.62,bend=.15):      # a painted crease: a dark stroke, thin at both ends
        keep=s.col0; s.col0=(s.col0[0]*c,s.col0[1]); d=np.array([math.cos(ang),math.sin(ang)]); q=np.array([-d[1],d[0]]); pts=[tuple(d*ln*(t-.5)+q*ln*bend*math.sin(pi*t)) for t in np.linspace(0,1,5)]
        try:
            r=s.rad(base,th,y); q_=s.at(base,th+np.array([a for a,_ in pts])/r,y+np.array([b for _,b in pts])); m_=np.linalg.norm(np.diff(q_[0],axis=0),axis=1).max(); ok=m_<ln*.42 and (q_[1]@(q_[0].mean(0)-(0 if base=='T' else 1)*np.array([q_[0][:,0].mean(),q_[0][:,1].mean(),q_[0][:,2].mean()])+1e-9)).size>0
            if ok: s.line(pts,base,th,y,w,lift=.0012,taper=True,step=0)
        except ValueError: pass
        s.col0=keep
    def button(s,base,th,y,r=.0052,h=.0025,n=7,lift=.0015,k=None):
        try: P,N,I,W=s.at(base,[th],y)
        except ValueError: return
        s.disc(P[0]+N[0]*lift,N[0],r,h,n,I[0],W[0])
    def disc(s,c,nrm,r,h,n=8,I=None,W=None,kind=0,dome=.6,up=(0,1,0)):
        z=nrm/np.linalg.norm(nrm); x=np.cross(up,z); x=x/np.linalg.norm(x) if np.linalg.norm(x)>1e-4 else np.array([1.,0,0]); y_=np.cross(z,x); A=np.linspace(0,TAU,n+1)[:-1]; R=lambda q,d:[c+x*math.cos(a)*q+y_*math.sin(a)*q+z*d for a in A]; V=np.array(R(r,0)+R(r*.82,h)+[c+z*h*(1+dome*.4)]); F=[]
        for i in range(n): j=(i+1)%n; F+=[(i,j,n+j),(i,n+j,n+i),(n+i,n+j,2*n)]
        m=len(V); s.add(V,F,np.tile(I,(m,1)) if I is not None else None,np.tile(W,(m,1)) if W is not None else None,kind=kind,sharp=40,cover=False)
    def box(s,size,M,kind=0,at=None,bevel=0,**k):      # a small block: M is (centre, normal, up)
        c,z,up=M; z=np.asarray(z,float)/np.linalg.norm(z); x=np.cross(up,z); x/=np.linalg.norm(x); y_=np.cross(z,x); a,b_,d=[q/2 for q in size]; e=bevel; V=[]; F=[]
        if e: sec=lambda w,h_,t: [c+x*u+y_*v+z*t for u,v in rrect(2*w,2*h_,e,1)]; V=sec(a,b_,-d)+sec(a,b_,d-e)+sec(a-e,b_-e,d); m=len(V)//3; F=[t for k_ in(0,1) for i in range(m) for j in[(i+1)%m] for t in((k_*m+i,k_*m+j,(k_+1)*m+j),(k_*m+i,(k_+1)*m+j,(k_+1)*m+i))]+[(2*m,2*m+i,2*m+i+1) for i in range(1,m-1)]
        else: V=[c+x*u+y_*v+z*w for w in(-d,d) for u,v in((a,b_),(-a,b_),(-a,-b_),(a,-b_))]; F=[(4,5,6),(4,6,7)]+[t for i in range(4) for j in[(i+1)%4] for t in((i,j,4+j),(i,4+j,4+i))]
        return s.add(np.array(V),np.array(F),*(at or (None,None)),kind=kind,sharp=30,cover=False,**k)
    def loft(s,rings,closed=True,kind=0,flip=False,cap=False,**k):
        n=len(rings[0]); V=np.array([p for r in rings for p in r],float); F=[]
        for i in range(len(rings)-1):
            for j in range(n if closed else n-1): a=i*n+j; b=i*n+(j+1)%n; F+=[(a,b,b+n),(a,b+n,a+n)]
        if cap: F+=[(len(V)-n,len(V)-n+i,len(V)-n+i+1) for i in range(1,n-1)]
        F=np.array(F); F=F[:,::-1] if flip else F; return s.add(V,F,kind=kind,**k)
    def tube(s,path,r,n=5,kind=0,closed=False,**k):
        P=[np.asarray(p,float) for p in path]; m=len(P); R=[]; up=None
        for i,p in enumerate(P):
            a=P[(i-1)%m] if closed or i else p; b=P[(i+1)%m] if closed or i<m-1 else p; t=b-a; t/=np.linalg.norm(t); up=np.cross(t,(0,1,.13)) if up is None else up; up=up-t*(up@t); up/=np.linalg.norm(up); sd=np.cross(t,up); q=r(i/(m-1)) if callable(r) else r; R.append([p+(up*math.cos(TAU*j/n)+sd*math.sin(TAU*j/n))*q for j in range(n)])
        if closed: R.append(R[0])
        return s.loft(R,kind=kind,sharp=80,**{**dict(cover=False),**k})
    def lip(s,sh,loop,t=.006,up=.012,c=.6):      # the turned edge of a hem: seen from below as a dark line
        keep=s.col0; s.col0=(s.col0[0]*c,s.col0[1]); P=sh.P[loop]; Q=P-sh.SN[loop]*min(t,.9*float(np.median(((P-sh.S[loop])*sh.SN[loop]).sum(1)))); g=np.roll(P,-1,0)-np.roll(P,1,0); vn=vnormals(sh.P,sh.F)[loop]; d=np.cross(g,vn); d/=np.maximum(np.linalg.norm(d,axis=1),1e-9)[:,None]; m=len(loop); 
        c0=sh.P[np.unique(sh.F)].mean(0); d*=1 if ((c0-P.mean(0))@d.mean(0))>0 or abs(d.mean(0)@(c0-P.mean(0)))<1e-6 else -1; V=np.concatenate([P,Q+d*up]); i=np.arange(m); j=(i+1)%m; s.add(V,np.concatenate([np.stack([i,i+m,j],1),np.stack([j,i+m,j+m],1)]),np.concatenate([sh.I[loop]]*2),np.concatenate([sh.W[loop]]*2),sharp=80,cover=False); s.col0=keep
    # ---- letters on the cloth
    def words(s,text,base,th,y,h=.05,face='block',max=0,lift=.0035,g=.018):
        from type import quads; mx=max; max=__builtins__['max'] if isinstance(__builtins__,dict) else __builtins__.max
        w,hh,Q=quads(text,face,h,mx); r=s.rad(base,th,y); V=[]; F=[]
        for q in Q:
            q=np.array(q,float)
            if len(q)==4:      # a stroke: cut across into short pieces
                l=max(np.hypot(*(q[1]-q[0])),np.hypot(*(q[2]-q[3]))); m=max(np.hypot(*(q[2]-q[1])),np.hypot(*(q[3]-q[0]))); q=q if l>=m else np.roll(q,-1,0); k=max(1,int(math.ceil(max(l,m)/g)))
                for i in range(k): A0,A1=[q[0]+(q[1]-q[0])*t for t in(i/k,(i+1)/k)]; B0,B1=[q[3]+(q[2]-q[3])*t for t in(i/k,(i+1)/k)]; o=len(V); V+=[(p_[0]-w/2,p_[1]-hh/2) for p_ in(A0,A1,B1,B0)]; F+=[(o,o+1,o+2),(o,o+2,o+3)]
            else: o=len(V); V+=[(p_[0]-w/2,p_[1]-hh/2) for p_ in q]; F+=[(o,o+i,o+i+1) for i in range(1,len(q)-1)]
        V=np.array(V); F=np.array(F); a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]; ar=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]); F=np.where((ar<0)[:,None],F[:,::-1],F); P,N,I,W=s.at(base,th+V[:,0]/r,y+V[:,1]); s.add(P+N*lift,F,I,W,N=N,cover=False,flat=True)
    # ---- done: shade, cover, pack
    def data(s):
        cat=lambda k: np.concatenate([p[k] for p in s.parts]); P,N,C,z,I,W,T,cw=[cat(k) for k in('P','N','C','z','I','W','T','cw')]; F=[]; o=0; J=[]; JW=[]; late=[]
        for p in s.parts:
            F.append(p['F']+o); o+=len(p['P']); late.append(np.full(len(p['F']),p['late'])); k=p['T'][0]
            if p['J'] is not None: J.append(p['J']); JW.append(p['jw']); continue
            if k==1: J.append(np.full((len(p['P']),2),2)); JW.append(np.zeros(len(p['P']))); continue
            q=(JB[p['I']]*p['W'][:,:,None]).sum(1); a=np.argsort(-q,1)[:,:2]; w=np.take_along_axis(q,a,1); w/=np.maximum(w.sum(1),1e-9)[:,None]; J.append(a); JW.append(w[:,1])
        F=np.concatenate(F); J=np.concatenate(J); JW=np.concatenate(JW); late=np.concatenate(late)
        # shade: what stands round it, then a painter's light from above
        solid=np.concatenate([np.full(len(p['F']),not p['flat']) for p in s.parts]); occP=[P[F[solid]].reshape(-1,3),(B-BN*.004)[K.BT].reshape(-1,3),(K.HP*(.985,1,.985))[K.HT].reshape(-1,3)]; Q=np.ascontiguousarray(np.concatenate(occP),np.float32); Fc=np.arange(len(Q),dtype=np.int32).reshape(-1,3); q=np.empty(len(P),np.float32); _ao(Q,Fc,P+N*.0025,N,q); k=1-.50*(1-q); lit=s.lo+(s.hi-s.lo)*ss(-.8,.8,N[:,1]*.45+N[:,2]*.32+np.abs(N[:,0])*.12); sh=np.concatenate([np.full(len(p['P']),p['shade']) for p in s.parts]); k=np.where(sh,k,1); nzv=1+s.nz*(nz(P,17.)+.5*nz(P,41.)); C=C*np.where(z<255,k*lit*nzv,k*(.86+.14*lit))[:,None]
        # nothing in the way of anything: which corners of the skin have cloth before them
        cov=np.concatenate([np.full(len(p['F']),p['cover'] and p['T'][0]!=1) for p in s.parts]); hf=np.concatenate([np.full(len(p['F']),p['cover'] and p['T'][0]==1) for p in s.parts]); cb=covers(P,F[cov],B,BN,.075) if cov.any() and s.cl is None else np.zeros(2*NB,bool) if s.cl is None else s.cl; HN=vnormals(K.HP,K.HT); ch=covers(P,F[hf],K.HP,HN,.12) if hf.any() and s.ch_ is None else s.ch_ if s.ch_ is not None else np.zeros(2*K.f,bool)
        if hf.any() and s.ch_ is None: ch=ch|((K.H0[:,1]>.58)&covers(P,F[hf],K.HP,HN,.46))
        o=np.argsort(late,kind='stable'); return dict(P=P,N=N,C=np.clip(C,0,1),z=z,F=F[o],nl=int((~late).sum()),I=np.where(W>0,I,I[:,:1]),W=W,T=T,J=J,jw=JW,cw=cw,cb=cb,ch=ch)
    ch_=None
    def finish(s,out=None):
        d=s.data(); b=pack(d,s); p=(out or os.path.abspath(HERE+'/../../wear'))+f'/{s.name}.bin'; os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(b); print(s.name,'tris',len(d['F']),'lite',d['nl'],'corners',len(d['P']),'covers',int(d['cb'].sum()),int(d['ch'].sum()),len(b)//1024+1,'KB',flush=True); s.d=d; return s
def _ao(Q,Fc,P,N,q): _aof(Q,len(Q),Fc,len(Fc),np.ascontiguousarray(P,np.float32),np.ascontiguousarray(N,np.float32),len(P),40,.085,.0006,-1e9,q)
import kit as _kit; _aof=_kit._ao.ao
def vnormals(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); N=np.zeros_like(P); [np.add.at(N,F[:,k],n) for k in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
def split_normals(P,I,W,F,sharp):      # corners where the cloth turns sharply are doubled, so that the edge stays an edge
    k=np.round(P*20000).astype(np.int64); u,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.ravel(); n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); ar=np.linalg.norm(n,axis=1); fn=n/np.maximum(ar,1e-14)[:,None]; G=inv[F]; at=[[] for _ in range(len(u))]
    for t in range(len(F)):
        for c in range(3): at[G[t,c]].append(t)
    cs=math.cos(math.radians(sharp)); NP=[]; NI=[]; NW=[]; NN=[]; ex=[]; key={}; F2=np.zeros_like(F)
    for t in range(len(F)):
        for c in range(3):
            q=at[G[t,c]]; m=[j for j in q if fn[j]@fn[t]>cs]; v=n[m].sum(0); l=np.linalg.norm(v); v=v/l if l>1e-14 else fn[t]; kk=(F[t,c],*np.round(v*40).astype(int))
            if kk not in key: key[kk]=len(NP); NP.append(P[F[t,c]]); NI.append(I[F[t,c]]); NW.append(W[F[t,c]]); NN.append(v); ex.append(F[t,c])
            F2[t,c]=key[kk]
    return np.array(NP),np.array(NI),np.array(NW),F2,np.array(NN),np.array(ex)
def covers(P,F,V,N,far):
    cen=P[F].mean(1); T=cKDTree(cen); tri=P[F]; out=np.zeros(len(V),bool); r=np.linalg.norm(tri-cen[:,None],axis=2).max(1).max()+far
    for i,(o,d) in enumerate(zip(V-N*.012,N)):
        c=T.query_ball_point(o+d*far*.5,r*.75+far*.5)
        if not c: continue
        a,b,e=tri[c,0],tri[c,1]-tri[c,0],tri[c,2]-tri[c,0]; h=np.cross(d,e); q=(b*h).sum(1); ok=np.abs(q)>1e-12; f=1/np.where(ok,q,1); s=o-a; u=f*(s*h).sum(1); x=np.cross(s,b); v=f*(x@d); t=f*(e*x).sum(1); out[i]=(ok&(u>=-.02)&(v>=-.02)&(u+v<=1.02)&(t>0)&(t<far+.012)).any()
    return out
_D=lambda x: np.diff(x.astype(np.int32),axis=0,prepend=0)
def _wide(a): q=_D(a).astype('<i4')&65535; q=q.astype('<u2').T.copy().view('u1').reshape(a.shape[1],-1,2); return q[:,:,0].tobytes()+q[:,:,1].tobytes()
_thin=lambda a: (_D(a)&255).astype('u1').T.tobytes(); _bits=lambda m: base64.b64encode(np.packbits(m,bitorder='little').tobytes()).decode()
def pack(d,s):
    import gzip
    P=d['P']; lo=P.min(0); sz=np.maximum(P.max(0)-lo,1e-4); q=np.round((P-lo)/sz*4095).astype(np.int32); N=np.clip(np.round(np.clip(d['N'],-1,1)*31.5)*4,-127,127).astype(np.int32); C=np.minimum(np.round(np.clip(d['C'],0,1)*255/3)*3,255).astype(np.int32); F=d['F'].copy(); o=np.full(len(P),-1); u,first=np.unique(F.ravel(),return_index=True); o[u[np.argsort(first)]]=np.arange(len(u)); inv=np.empty(len(u),int); inv[o[u]]=u; F=o[F]
    W=np.round(d['W']*255/17).astype(int)*17; W[:,0]+=255-W.sum(1); jw=np.round(d['jw']*255/17).astype(int)*17; g=np.stack([d['T'],d['J'][:,0],np.where(jw>0,d['J'][:,1],d['J'][:,0]),jw,np.round(np.clip(d['cw'],0,1)*255).astype(int)],1); assert len(u)<65536; I=np.where(W>0,d['I'],d['I'][:,:1]); arm=(d['T']==0)&(ARM[d['I'][:,0]]>.5)&(P[:,1]<.86); leg=(d['T']==0)&(LEG[d['I'][:,0]]>.5)&(P[:,1]<.30); S=(B[d['I']]*d['W'][:,:,None]).sum(1) if (d['T']==0).any() else P; far=np.linalg.norm(P-np.where((d['T']==0)[:,None],S,P),axis=1)
    h=dict(v=1,nv=len(u),ni=int(F.size),nl=int(d['nl'])*3,lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz],cb=_bits(d['cb']),ch=_bits(d['ch']) if d['ch'].any() else None,glove=s.glove,tinted=1 if (d['z']<255).any() else 0,slot=s.slot,layer=s.layer,title=s.title,neck=s.neck,open=1 if s.open else None,see=1 if s.see else None,dt=s.dt,hat=s.hatl,sl=round(float(far[arm].max()),3) if arm.any() else None,tr=round(float(np.percentile(far[leg],90)),3) if leg.any() else None); js=json.dumps({k:v for k,v in h.items() if v is not None},separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    raw=struct.pack('<I',len(js))+js+_wide(q[inv])+_wide(F.reshape(-1,1))+_thin(N[inv])+_thin(C[inv])+d['z'][inv].astype(np.uint8).tobytes()+_thin(g[inv])+_wide(I[inv])+_thin(W[inv]); return gzip.compress(raw,9,mtime=0)
