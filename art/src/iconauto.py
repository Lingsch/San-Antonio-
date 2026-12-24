# Pictographs taken from our own models: the outline from the side that says most, cut apart where one part or color meets another. Weapons, tools, vehicles.
import sys,json,struct,glob,os,cv2
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/lib')
from ico import *
RAW=os.environ.get('ART_RAW','/home/claude/work/raw')
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[28+n:]; T={5126:np.float32,5121:np.uint8,5125:np.uint32}; K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}; out=[]
    def get(i): a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; c=K[a['type']]; return np.frombuffer(B,T[a['componentType']],a['count']*c,v['byteOffset']).reshape(-1,c)
    for nd in J['nodes']:
        if 'mesh' not in nd: continue
        for p in J['meshes'][nd['mesh']]['primitives']: A=p['attributes']; out.append((nd.get('name',''),get(A['POSITION']).astype(float),get(A['COLOR_0']).astype(float),get(p['indices']).reshape(-1,3).astype(int)))
    return out
def draw(parts,ax,S=1100):      # ax: (right, up, toward the eye) as signed axes
    f=lambda P:np.stack([P[:,a]*s for a,s in ax],1); Q=[f(p[1]) for p in parts]; A=np.concatenate(Q); lo=A.min(0); hi=A.max(0); k=(S-60)/max(hi[0]-lo[0],hi[1]-lo[1]); T=[]
    for i,(n,P,C,I) in enumerate(parts):
        q=Q[i]; xy=(q[:,:2]-lo[:2])*k+30; xy[:,1]=S-xy[:,1]; a,b,c=[q[I[:,j]] for j in range(3)]; nz=np.cross(b-a,c-a)[:,2]; col=C[I].mean(1); wh=10 if 'wheel' in n else 0
        for t in np.nonzero(np.abs(nz)>1e-12)[0]: T.append((q[I[t],2].mean(),xy[I[t]],col[t],wh))
    T.sort(key=lambda t:t[0]); im=np.zeros((S,S,3),np.float32); lab=np.zeros((S,S),np.uint8)
    for d,xy,c,wh in T:
        p=np.round(xy*8).astype(np.int32); g=235<c[3]<245; col=(float(c[0]),float(c[1]),float(c[2])) if c[3]>15 else (float(c[0]*1.6),float(c[1]*1.6),float(c[2]*1.6)); cv2.fillConvexPoly(im,p,col,cv2.LINE_8,3); cv2.fillConvexPoly(lab,p,(200 if g else 100)+wh,cv2.LINE_8,3)
    return im,lab
def shape(im,lab,glass=True,line=.62,thr=34,small=.02,units=24.,fat=0.):
    S=lab.shape[0]; u=S/units; sil=(lab>0).astype(np.uint8)
    if fat>0:      # thin things get some body: everything grows by `fat`, colors with it
        k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*fat*u)|1,)*2); d,ix=cv2.distanceTransformWithLabels((sil==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); g=cv2.dilate(sil,k); ys,xs=np.nonzero(sil); at=np.zeros((ix.max()+1,2),np.int32); at[ix[ys,xs]]=np.stack([ys,xs],1); w=(g>0)&(sil==0); im=im.copy(); lab=lab.copy(); im[w]=im[at[ix[w]][:,0],at[ix[w]][:,1]]; lab[w]=lab[at[ix[w]][:,0],at[ix[w]][:,1]]; sil=g
    A=sil.sum(); lum=cv2.cvtColor(np.clip(im,0,255).astype(np.uint8),cv2.COLOR_RGB2Lab).astype(np.float32); lum=cv2.medianBlur(np.clip(im,0,255).astype(np.uint8),9)
    q=(lum//36).astype(np.int32); key=q[...,0]*64+q[...,1]*8+q[...,2]+(lab.astype(np.int32)//5)*1000; key[sil==0]=-1; reg=np.zeros((S,S),np.int32); n=0; keep=[]
    for v in np.unique(key):
        if v<0: continue
        c,l,st,_=cv2.connectedComponentsWithStats((key==v).astype(np.uint8),connectivity=4)
        for j in range(1,c):
            if st[j,4]>A*small: n+=1; reg[l==j]=n; keep.append(n)
    # small pieces go to the nearest large one
    if n: 
        d,idx=cv2.distanceTransformWithLabels((reg==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); m=np.zeros(idx.max()+1,np.int32); m[idx[reg>0]]=reg[reg>0]; reg=np.where((reg==0)&(sil>0),m[idx],reg)
    mean={r:im[reg==r].mean(0) for r in keep}; e=np.zeros((S,S),np.uint8)
    for dx,dy in((1,0),(0,1)):
        a=reg[:S-dy,:S-dx]; b=reg[dy:,dx:]; w=(a!=b)&(a>0)&(b>0); ys,xs=np.nonzero(w)
        if len(ys)==0: continue
        pa,pb=a[ys,xs],b[ys,xs]; pr=np.unique(np.stack([pa,pb],1),axis=0); ok={(p,q_):np.abs(mean[p]-mean[q_]).max()>thr for p,q_ in pr}; g=np.array([ok[(p,q_)] for p,q_ in zip(pa,pb)]); e[ys[g],xs[g]]=1
    e=cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(line*u)|1,)*2)); out=sil.copy(); out[e>0]=0
    if glass: gl=((lab>=200)).astype(np.uint8); gl=cv2.morphologyEx(gl,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); out[gl>0]=0
    if out.sum()<.42*A: out=sil.copy(); out[e>0]=0
    if out.sum()<.42*A: out=sil.copy()
    out=cv2.morphologyEx(out,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(.30*u)|1,)*2)); return out
def poly(m,blur=.16,units=24.):
    S=m.shape[0]; u=S/units; g=cv2.GaussianBlur(m.astype(np.float32),(0,0),blur*u); m=(g>.5).astype(np.uint8); C_,H=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); o=[]
    if H is None: return None
    for i,c in enumerate(C_):
        if H[0][i][3]>=0 or len(c)<8: continue
        ext=c[:,0]/u; hs=[]; j=H[0][i][2]
        while j>=0:
            if len(C_[j])>=8 and cv2.contourArea(C_[j])>.10*u*u: hs.append(C_[j][:,0]/u)
            j=H[0][j][0]
        if cv2.contourArea(c)<.18*u*u: continue
        q=Polygon(ext,hs).buffer(0).simplify(.05); o.append(q)
    return unary_union(o) if o else None
def tilt(g,ang=-38):
    q=g.minimum_rotated_rectangle; c=list(q.exterior.coords); e=[(math.hypot(c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]),math.degrees(math.atan2(c[i+1][1]-c[i][1],c[i+1][0]-c[i][0]))) for i in range(2)]; L_,a=max(e); w=min(e)[0]
    x0,y0,x1,y1=g.bounds; W,H=x1-x0,y1-y0
    if max(W,H)/max(.1,min(W,H))<2.1: return g
    return AF.rotate(g,ang if W>H else ang+90,origin='centroid')
def model(id,kind):
    f=f'{RAW}/{id}.glb'
    if not os.path.exists(f): return None
    P=load(f)
    if kind=='veh': ax=((2,1),(1,1),(0,1)); im,lab=draw(P,ax); th=(lab>0).sum()/lab.size; return poly(shape(im,lab,True,.56,40,.012,fat=.42 if th<.12 else .22 if th<.20 else .10),.11)
    A=np.concatenate([p[1] for p in P]); s=A.max(0)-A.min(0); best=None
    for ax in(((2,1),(0,1),(1,1)),((2,1),(1,1),(0,-1)),((0,1),(1,1),(2,1))):      # from above, from the side, from the front
        im,lab=draw(P,ax,300); ar=(lab>0).sum()/300**2*max(np.ptp(A[:,ax[0][0]]),np.ptp(A[:,ax[1][0]]))**2
        if best is None or ar>best[0]*1.06: best=(ar,ax)
    im,lab=draw(P,best[1]); th=(lab>0).sum()/lab.size; return poly(shape(im,lab,False,.55 if th<.1 else .62,30,.02,fat=.55 if th<.035 else .42 if th<.07 else .24 if th<.13 else .06),.13)
def run(ids,kind,pre):
    for id in ids:
        try:
            g=model(id,kind)
            if g is None or g.is_empty: print('none',id); continue
            g=tilt(g) if kind!='veh' else g; g=fit(g,1.0); ICONS[id]=path(g,.04)
        except Exception as e: print('no',id,str(e)[:90])
if __name__!='__main__' or 1:
    M=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../manifest.json')); run(sorted(k for k in M if k.startswith('wpn_')),'wpn','wpn_'); run(sorted(k for k in M if k.startswith('veh_') and '~' not in k),'veh','veh_')
