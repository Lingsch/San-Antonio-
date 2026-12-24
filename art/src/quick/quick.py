# quick.py MODEL [--lite] [--night] [--noprops] [--out F] [--size W H] [view ...]: looks at raw models without a browser, in a second or two
#   view: ex,ey,ez,ax,ay,az,fov (in the model's own metres) or a word: front back left right air top near ; several models: a+b
import sys,os,json,struct,ctypes,math,numpy as np,cv2,time
H_=os.path.dirname(os.path.abspath(__file__)); WK=os.environ.get('ART_WORK','/home/claude/work'); RAW=os.environ.get('ART_RAW',WK+'/raw')+'/'; ART=os.path.abspath(H_+'/../..')+'/'; SO=WK+'/quick.so'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(H_+'/quick.c'): os.system(f'gcc -O3 -march=native -ffast-math -shared -fPIC -o {SO} {H_}/quick.c -lm')
lib=ctypes.CDLL(SO)
LAYERS=['brick','brickmix','limestone','ashlar','rubble','stucco','adobe','concrete','block','siding','batten','corrugate','rust','seam','shingle','tileroof','flatroof','planks','deck','fence','woodfloor','tilefloor','saltillo','vct','subway','polished','carpet','drywall','ceiling','serape','cloth','bark','leaf','garage','glass','windows','books','goods']
def cache():
    f=WK+'/tex.npz'
    if os.path.exists(f): d=np.load(f); return d['T'],d['M'],d['LF']
    J=json.load(open(ART+'surf/surf.json')); T=[]; M=[]
    for l in LAYERS: a=cv2.cvtColor(cv2.imread(ART+f'surf/512/{l}.webp'),cv2.COLOR_BGR2RGB); T.append(cv2.resize(a,(256,256),interpolation=cv2.INTER_AREA)); M.append(a.reshape(-1,3).mean(0)/255)
    a=cv2.cvtColor(cv2.imread(ART+'leaf/0.webp'),cv2.COLOR_BGR2RGB); b=cv2.imread(ART+'leaf/0a.webp',0); LF=np.dstack([a,b]); LF=cv2.resize(LF,(LF.shape[1]//4,LF.shape[0]//4),interpolation=cv2.INTER_AREA); T,M=np.stack(T),np.array(M,np.float32); np.savez(f,T=T,M=M,LF=LF); return T,M,LF
def glb(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; ty={5126:np.float32,5121:np.uint8,5125:np.uint32,5123:np.uint16}; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,ty[a['componentType']],a['count']*k[a['type']],o).reshape(-1,k[a['type']])
    out=[]; ex={}
    W={}
    def walk(i,M):
        nd=j['nodes'][i]; L=np.eye(4); 
        if 'matrix' in nd: L=np.array(nd['matrix']).reshape(4,4).T
        else:
            if 'rotation' in nd: x,y,z,w=nd['rotation']; L[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
            if 'scale' in nd: L[:3,:3]=L[:3,:3]*np.array(nd['scale'])
            if 'translation' in nd: L[:3,3]=nd['translation']
        M=M@L; ex.update(nd.get('extras') or {})
        if 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                a=p['attributes']; I=acc(p['indices']).ravel(); P=acc(a['POSITION'])[I]@M[:3,:3].T+M[:3,3]; N=acc(a['NORMAL'])[I]@M[:3,:3].T; C=acc(a['COLOR_0'])[I].astype(np.float32); C[:,:3]/=255; m=len(I)//3
                U=acc(a['TEXCOORD_0'])[I] if 'TEXCOORD_0' in a else np.zeros((len(I),2)); L_=acc(a['_LAYER'])[I].ravel()[::3] if '_LAYER' in a else np.full(m,255); mat=j['materials'][p['material']] if 'material' in p else {}; out.append((P,N,C,U,L_,np.full(m,1 if mat.get('doubleSided') else 0)))
        for c in nd.get('children',[]): walk(c,M)
    ch={c for nd in j['nodes'] for c in nd.get('children',[])}; [walk(i,np.eye(4)) for i in range(len(j['nodes'])) if i not in ch]
    return [np.concatenate(q) for q in zip(*out)],ex
_g={}
def model(n):
    if n not in _g: _g[n]=glb(RAW+n+'.glb')
    return _g[n]
def place(g,x=0,y=0,z=0,yaw=0,s=1):
    P,N,C,U,L,D=g; c,q=math.cos(yaw),math.sin(yaw); R=np.array([[c,0,q],[0,1,0],[-q,0,c]]); return [P@R.T*s+np.array([x,y,z]),N@R.T,C,U,L,D]
def tint(C,P):      # zones 0..15 take a colour: give them something plausible
    z=C[:,3]; q=z<16; 
    if q.any(): C=C.copy(); k=C[q,:3]*2; T=np.array([[.35,.48,.24],[.62,.30,.22],[.75,.66,.45],[.30,.42,.55],[.8,.8,.78],[.45,.32,.22],[.2,.24,.28],[.7,.5,.2]]); C[q,:3]=k*T[z[q].astype(int)%8]; C[q,3]=255
    return C
def scene(items,props=True,lite=False):
    G=[]; lamps=[]
    for it in items:
        n,x,y,z,yaw,s=(list(it)+[0,0,0,0,1])[:6] if len(it)<6 else it; g,ex=model(n+('~1' if lite and os.path.exists(RAW+n+'~1.glb') else '')); G.append(place(g,x,y,z,yaw,s)); c,q=math.cos(yaw),math.sin(yaw); ex=model(n)[1]
        for l in ex.get('lamps',[]): h=int(l[3]); lamps.append([x+l[0]*c+l[2]*q,y+l[1],z-l[0]*q+l[2]*c,l[4],(h>>16&255)/255,(h>>8&255)/255,(h&255)/255,l[5]])
        if props:
            for p in ex.get('props',[]):
                if os.path.exists(RAW+p[0]+'.glb'): r=p[0]; r=r+'~2' if os.path.exists(RAW+r+'~2.glb') and len(ex['props'])>30 else r; G.append(place(model(r)[0],x+(p[1]*c+p[3]*q)*s,y+p[2]*s,z+(-p[1]*q+p[3]*c)*s,yaw+p[4],p[5]*s))
    return [np.concatenate(q) for q in zip(*G)],lamps
def land(key):      # the ground, streets, water and the neighbours as plain blocks
    d=json.load(open(f'{WK}/land/{key}.json')); n,R,st=d['n'],d['R'],d['st']; Y=np.array(d['Y']).reshape(n,n); T=np.array(d['T']).reshape(n,n); g=-R+np.arange(n)*st; X,Z=np.meshgrid(g,g); P=np.stack([X,Y,Z],2); a,b,c,e=P[:-1,:-1],P[1:,:-1],P[1:,1:],P[:-1,1:]; q=np.stack([a,b,c,a,c,e],2).reshape(-1,3); nn=np.cross(q[1::3]-q[0::3],q[2::3]-q[0::3]); nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9; C_=np.array([[.62,.63,.44],[.78,.75,.68],[.44,.44,.47],[.35,.52,.50]])[T[:-1,:-1].ravel()]; C=np.repeat(np.repeat(C_,2,0),3,0); G=[(q,np.repeat(nn,3,0),C)]
    def prism(O,y0,y1,c):
        O=[np.array(p,float) for p in O]; ar=sum(O[i][0]*O[(i+1)%len(O)][1]-O[(i+1)%len(O)][0]*O[i][1] for i in range(len(O))); O=O if ar<0 else O[::-1]; V=[]; N=[]
        for i in range(len(O)): a,b=O[i],O[(i+1)%len(O)]; t=(b-a)/(np.linalg.norm(b-a)+1e-9); nn=(-t[1],0,t[0]); V+=[(a[0],y0,a[1]),(b[0],y0,b[1]),(b[0],y1,b[1]),(a[0],y0,a[1]),(b[0],y1,b[1]),(a[0],y1,a[1])]; N+=[nn]*6
        for i in range(1,len(O)-1): V+=[(O[0][0],y1,O[0][1]),(O[i][0],y1,O[i][1]),(O[i+1][0],y1,O[i+1][1])]; N+=[(0,1,0)]*3
        G.append((np.array(V),np.array(N,float),np.tile(np.array(c),(len(V),1))))
    for x,z,w,dd,a,h,y,k in d['B']: c,s=math.cos(a),math.sin(a); prism([(x+u*w/2*c+v*dd/2*s,z-u*w/2*s+v*dd/2*c) for u,v in((-1,-1),(-1,1),(1,1),(1,-1))],y-3,y+h,(.80,.72,.60))
    for O,h,y in d['D']: prism(O,y-3,y+h,(.74,.72,.72))
    P,N,C=[np.concatenate(q) for q in zip(*G)]; m=len(P)//3; return P,N,np.concatenate([C,np.full((m*3,1),255.)],1),np.zeros((m*3,2)),np.full(m,98),np.ones(m)
def render(items,views,W=1100,H=700,night=False,props=True,lite=False,ground=0xa7a884,gy=0.,extra=None,sun=(-.45,.72,.53),ss=2,land_=None,mark=False):
    T,M,LF=cache(); G,lamps=scene(items,props,lite); P,N,C,U,L,D=G; C=tint(C,P); lo,hi=P.min(0),P.max(0); r=max(hi[0]-lo[0],hi[2]-lo[2])*3+200
    if land_: P,N,C,U,L,D=[np.concatenate(q) for q in zip((P,N,C,U,L,D),land(land_))]
    elif ground is not None:
        c=[(ground>>16&255)/255,(ground>>8&255)/255,(ground&255)/255,255]; cx,cz=(lo[0]+hi[0])/2,(lo[2]+hi[2])/2; k=24; q=[]; 
        for i in range(k):
            for j in range(k): a,b=cx-r+2*r*i/k,cz-r+2*r*j/k; d=2*r/k; q+=[(a,gy,b),(a,gy,b+d),(a+d,gy,b+d),(a,gy,b),(a+d,gy,b+d),(a+d,gy,b)]
        q=np.array(q); m=len(q)//3; P=np.concatenate([P,q]); N=np.concatenate([N,np.tile([0,1,0],(m*3,1))]); C=np.concatenate([C,np.tile(c,(m*3,1))]); U=np.concatenate([U,np.zeros((m*3,2))]); L=np.concatenate([L,np.full(m,98)]); D=np.concatenate([D,np.ones(m)])
    P,N,C,U=[np.ascontiguousarray(a,np.float32) for a in(P,N,C,U)]; L=np.ascontiguousarray(L,np.int32); D=np.ascontiguousarray(D,np.uint8); n=len(L); D[L==99]=1; D[(D==0)&mark]=2; sun=np.array(sun,np.float32); sun/=np.linalg.norm(sun); f=-sun; rt=np.cross(f,[0,1,0]); rt/=np.linalg.norm(rt); up=np.cross(rt,f); S=2048; corners=np.array([[a,b,c] for a in(lo[0],hi[0]) for b in(lo[1],hi[1]) for c in(lo[2],hi[2])]); X,Y=corners@rt,corners@up; k=(S-8)/max(np.ptp(X),np.ptp(Y)); Mx=np.array([*(rt*k),4-X.min()*k,*(up*k),4-Y.min()*k,*f,0],np.float32); Z=np.empty(S*S,np.float32); fp=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); ip=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_int)); up_=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_ubyte)); lib.shadow(fp(P),ip(L),n,fp(Mx),S,fp(Z)); out=[]; mid=(lo+hi)/2; R=max(hi-lo); la=np.array(lamps or [[0]*8],np.float32)
    PRE={'front':((.25,.22,1.15),(0,-.05,0),42),'back':((-.3,.3,-1.2),(0,-.05,0),42),'left':((-1.2,.25,.35),(0,-.05,0),42),'right':((1.2,.25,.35),(0,-.05,0),42),'air':((.75,.85,1.0),(0,-.1,0),42),'top':((.01,1.7,.02),(0,0,0),42),'near':((.10,None,.62),(0,-.02,.2),55)}
    for v in views:
        if v in PRE: a,b,fov=PRE[v]; e=np.array([mid[0]+a[0]*R,1.7 if a[1] is None else mid[1]+a[1]*R,mid[2]+a[2]*R]); at=mid+np.array(b)*R
        else: q=[float(t) for t in v.split(',')]; e,at,fov=np.array(q[:3]),np.array(q[3:6]),q[6] if len(q)>6 else 50
        w=at-e; w/=np.linalg.norm(w); r_=np.cross(w,[0,1,0]); r_/=np.linalg.norm(r_)+1e-9; u=np.cross(r_,w); W2,H2=W*ss,H*ss; fo=H2/2/math.tan(math.radians(fov)/2); O=np.empty((H2,W2,3),np.float32); y=(H2/2-np.arange(H2))/fo; el=np.clip((w[1]+u[1]*y)/np.sqrt(1+y*y),-1,1); t=np.clip(el/.7,0,1)[:,None]**.7; a,b=(np.array([.80,.88,.94]),np.array([.36,.60,.90])) if not night else (np.array([.13,.15,.27]),np.array([.03,.04,.10])); O[:]=(a*(1-t)+b*t)[:,None,:]; De=np.zeros((H2,W2),np.float32); V=np.array([*e,*r_,*u,*w],np.float32); lib.draw(fp(P),fp(N),fp(C),fp(U),ip(L),up_(D),n,fp(V),ctypes.c_float(fo),W2,H2,up_(np.ascontiguousarray(T)),T.shape[1],fp(M),up_(np.ascontiguousarray(LF)),LF.shape[1],LF.shape[0],fp(Mx),S,fp(Z),fp(sun),ctypes.c_float(1. if night else 0.),fp(la),len(lamps),fp(De),fp(O)); I=(np.clip(O,0,1)*255).astype(np.uint8); out.append(cv2.resize(I,(W,H),interpolation=cv2.INTER_AREA)[:,:,::-1])
    return out
def sheet(I,cols): W=max(i.shape[1] for i in I); H=max(i.shape[0] for i in I); q=[cv2.copyMakeBorder(i,0,H-i.shape[0]+4,0,W-i.shape[1]+4,cv2.BORDER_CONSTANT,value=(30,30,30)) for i in I]; q+=[np.zeros_like(q[0])]*((-len(q))%cols); return np.vstack([np.hstack(q[i:i+cols]) for i in range(0,len(q),cols)])
if __name__=='__main__':
    a=sys.argv[1:]; pop=lambda k,n=1: (lambda i: [a.pop(i) for _ in range(n+1)][1:])(a.index(k)) if k in a else None
    lite,night,nop,mk_=[bool(pop(k,0) is not None) if k in a else False for k in('--lite','--night','--noprops','--mark')]; o=pop('--out'); sz=pop('--size',2); g=pop('--ground'); cols=pop('--cols'); la_=pop('--land'); t=time.time(); names=a[0].split('+'); x=0; items=[]
    for nme in names: items.append((nme,x,0,0,0,1)); x+=float(np.ptp(model(nme)[0][0][:,0]))*1.15 if len(names)>1 else 0
    W,H=[int(v) for v in sz] if sz else (1000,640); vs=a[1:] or ['front','air','back','near']; I=render(items,vs,W,H,night=night,props=not nop,lite=lite,ground=int(g[0],16) if g else 0xa7a884,land_=la_[0] if la_ else None,mark=mk_); f=o[0] if o else WK+'/shots/q.jpg'; cv2.imwrite(f,sheet(I,int(cols[0]) if cols else (1 if len(I)==1 else 2)),[cv2.IMWRITE_JPEG_QUALITY,88]); print(f,len(model(names[0])[0][4]),'tris',round(time.time()-t,1),'s')
