# street.py NAME [--night] [--size W H] [--cols N] [--out F] view ... : paints what street.mjs collected. view: ex,h,ez,ax,ah,az,fov in the city's meters, h and ah above the ground at the eye (or name=ex,...)
import sys,json,time; sys.argv0=sys.argv; from quick import *
import quick
WK_=WK+'/streets/'; J_=json.load(open(ART+'manifest.json')); GROUND=['grass','drygrass','dirt','caliche','litter','mulch','sand','gravel','rock','asphalt','lot','slab','sidewalk','flagstone','pavers','brush','crops','creek']
CITY=['plain','asphalt','sidewalk','grass','dirt','gravel','brick','limestone','stucco','siding','shingle','tileroof','seam','flatroof','woodfloor','tilefloor','carpet','glass','windows','block','planks','rust','flagstone','pavers','crops','brush','polished','corrugate','slab','bark','serape','drygrass']
OLD={'slab':'concrete'}
def layers():      # the surfaces of walls, then the ground pictures, both neutral
    f=WK+'/tex2.npz'
    if os.path.exists(f): d=np.load(f); return d['T'],d['M']
    T,M,_=cache(); X=[]; Y=[]
    for n in GROUND: a=cv2.cvtColor(cv2.imread(ART+f'ground/512/{n}.webp'),cv2.COLOR_BGR2RGB); X.append(cv2.resize(a,(256,256),interpolation=cv2.INTER_AREA)); Y.append(np.full(3,.5))
    T=np.concatenate([T,np.stack(X)]); M=np.concatenate([M,np.array(Y,np.float32)]).astype(np.float32); np.savez(f,T=T,M=M); return T,M
try: MEANS={int(k):v for k,v in json.load(open(H_+'/means.json')).items()}
except Exception: MEANS={}
IDX=np.array([255 if n=='plain' or n=='glass' or n=='windows' else 38+GROUND.index(n) if n in GROUND else LAYERS.index(OLD.get(n,n)) for n in CITY]+[255]*300); TSZ={2:3.,5:2.,1:6.,28:12.}
class Bag:
    def __init__(s): s.q=[]; s.lamps=[]
    def add(s,P,N,C,U,L,D): s.q.append((np.asarray(P,np.float32),np.asarray(N,np.float32),np.asarray(C,np.float32),np.asarray(U,np.float32),np.asarray(L,np.int32),np.asarray(D,np.uint8)))
    def done(s): return [np.concatenate(k) for k in zip(*s.q)]
def city(a,org=(0,0,0),kind='city',tint=None):      # a mesh of the maker's -> corners in a row
    I=a['ix']; P=a['pos'].reshape(-1,3)[I]+np.array(org,np.float32); N=a['nrm'].reshape(-1,4)[I][:,:3]/127.; col=a['col'].reshape(-1,4)[I]; lay=col[:,3].astype(int); fl=a['idf'].reshape(-1,2)[I][:,1].astype(int); U=a['uv'].reshape(-1,2)[I].copy(); c=col[:,:3]/255.
    if tint is not None: c=np.where((fl&1)[:,None]>0,c*np.array(tint),c)
    if kind=='leaf': return P,N,np.concatenate([c,np.full((len(c),1),255.)],1),U,np.full(len(I)//3,99),np.ones(len(I)//3)
    m=np.ones((201+60,3)); 
    for k,v in MEANS.items(): m[k]=v
    c=np.clip(c*m[np.minimum(lay,200)],0,1.3); wat=lay==200; c[wat]=(.36,.47,.44); sg=lay>200; c[sg]=(.80,.30,.22); b=(fl&2048)>0; 
    if b.any(): U[b]/=np.array([TSZ.get(l,4.) for l in range(256)])[lay[b]][:,None]
    z=np.full(len(I),255.); z[(fl&32)>0]=240; z[(fl&2)>0]=253; z[(fl&512)>0]=254; L=IDX[np.minimum(lay,331)][::3].copy(); L[(lay[::3]>199)]=255; return P,N,np.concatenate([c,z[:,None]],1),U,L,np.ones(len(I)//3)
def shell(a,x,z,glass=False):
    I=a['ix']; P=a['pos'].reshape(-1,3)[I]+np.array([x,0,z],np.float32); N=a['nrm'].reshape(-1,4)[I][:,:3]/127.; c=a['col'].reshape(-1,3)[I]/255.; F=a['fx'].reshape(-1,3)[I]; q=F[:,2]; zo=np.full(len(I),255.); zo[(q>.2)&(q<.5)]=249; zo[(q>.5)&(q<.8)]=250; zo[(q>.8)&(q<1.5)]=254; zo[(q>=1.5)&(q<3)]=253; zo[q>3.5]=240
    if glass: zo[:]=240
    s=F[::3,0]; L=np.where(s<-.5,255,np.round(s)).astype(int); return P,N,np.concatenate([c,zo[:,None]],1),a['uv'].reshape(-1,2)[I],L,np.zeros(len(I)//3)
def paints(id,C,tint0=None):
    z=C[:,3]; q=z<16
    if q.any(): C=C.copy(); p=[(h>>16&255,h>>8&255,h&255) for h in [e['c'] if isinstance(e.get('c'),int) else int(str(e.get('c') or 'cccccc').strip('#').replace('0x',''),16) for e in J_.get(id,{}).get('paint') or []]]; T=np.array([[v/255 for v in p[i]] if i<len(p) else [.8,.8,.8] for i in range(8)]); T[0]=tint0 if tint0 is not None else T[0]; C[q,:3]=np.minimum(1,C[q,:3]*2*T[z[q].astype(int)%8]); C[q,3]=255
    return C
SW=None
def names():
    global SW
    if SW is None: import subprocess; SW=json.loads(subprocess.run(['node','-e',f"import('{ART}props.js').then(m=>{{const o={{...m.SWAP}};for(const k in m.GREEN)m.GREEN[k].forEach((id,v)=>{{o[k+v]=id;o[k+v+'L']='';}});console.log(JSON.stringify(o));process.exit(0)}})"],capture_output=True,text=True).stdout)
    return SW
def load(name): 
    J=json.load(open(WK_+name+'.json')); B=open(WK_+name+'.bin','rb').read(); ty={'Float32Array':np.float32,'Uint8Array':np.uint8,'Int8Array':np.int8,'Uint16Array':np.uint16,'Uint32Array':np.uint32,'Int16Array':np.int16}; J['get']=lambda a: {k:np.frombuffer(B,ty[t],n,o) for k,(t,o,n) in a.items()}; return J
def ground(J,x,z):
    for X,Z,st,H in J.get('H',[]):
        if X<=x<X+48 and Z<=z<Z+48: n=48//st+3; u,v=(x-X)/st+1,(z-Z)/st+1; i,j=int(u),int(v); f,g=u-i,v-j; h=lambda a,b: H[b*n+a]; return (h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g
    return 0
def build(J,eyes,far=None):      # eyes: things further than 30 m from all of them take their simple version
    B=Bag(); g=J['get']
    for m in J['M']:
        a=g(m['a']); k=m['what']
        q=shell(a,m['x'],m['z'],k=='glass') if k in('shell','glass') else city(a,(m['x'],0,m['z']),k)
        if k=='ground' and 'lay' in a: q[0][:,1]+=a['lay'][a['ix']]*.0016
        if k=='leaf': q[2][:,:3]*=.74
        B.add(*q)
    S=names(); near=lambda x,z,r: any(math.hypot(x-e[0],z-e[1])<r for e in eyes)
    def mine(id,x,y,z,yaw,s,t=None,r=30):
        n=id+('~1' if not near(x,z,r) and os.path.exists(RAW+id+'~1.glb') else ''); 
        if not os.path.exists(RAW+n+'.glb'): return False
        q=model(n)[0]; P,N,C,U,L,D=place(q,x,y,z,yaw,s); C=paints(id,C,t); C[np.repeat(L==99,3),:3]*=.74; B.add(P,N,C,U,L,D); ex=model(id)[1] if os.path.exists(RAW+id+'.glb') else {}; c,k=math.cos(yaw),math.sin(yaw)
        for l in ex.get('lamps',[]): h=int(l[3]); B.lamps.append([x+(l[0]*c+l[2]*k)*s,y+l[1]*s,z+(-l[0]*k+l[2]*c)*s,l[4],(h>>16&255)/255,(h>>8&255)/255,(h&255)/255,l[5]])
        return True
    for n,l in J['props'].items():
        id=S.get(n); mo=J['models'].get(n)
        if id=='': continue
        k=1.
        if id and n+'L' in J['models']: b=(J['models'].get(n+'L') or mo)['box']; nb=J_[id]['box']; k=max(.7,min(1.5,max(b[3]-b[0],b[5]-b[2])/max(nb[1][0]-nb[0][0],nb[1][2]-nb[0][2])))
        for x,y,z,yaw,s,r,gg,b in l:
            if id and mine(id,x,y,z,yaw,s*k,(r,gg,b) if J_.get(id,{}).get('paint') and (r,gg,b)!=(1,1,1) else None): continue
            if mo: a=g(mo['a']); P,N,C,U,L,D=city(a,(0,0,0),'leaf' if n.endswith('L') and len(n)>4 and n[-2].isdigit() else 'city',(r,gg,b)); P,N,C,U,L,D=place((P,N,C,U,L,D),x,y,z,yaw,s); B.add(P,N,C,U,L,D)
    for t,x,z,a,ti,w in J['cars']:
        id='veh_'+t; id=id if os.path.exists(RAW+id+'.glb') else 'veh_sedan'; mine(id,x,ground(J,x,z)+.02,z,a,1,ti,45)
    for key,id,x,z,yaw,pr,skin,fl,*y0 in J['lands']:
        y=y0[0] if y0 and y0[0] is not None else ground(J,x,z)
        if not mine(id,x,y,z,yaw,1,None,400): continue
        c,s=math.cos(yaw),math.sin(yaw)
        for p in pr: mine(p[0],x+p[1]*c+p[3]*s,y+p[2],z-p[1]*s+p[3]*c,yaw+p[4],p[5],None,60)
    return B
def paint(B,J,views,W=1000,H=620,night=False,sun=(-.45,.72,.53),ss=2,mark=False):
    T,M=layers(); LF=cache()[2]; P,N,C,U,L,D=B.done(); P,N,C,U=[np.ascontiguousarray(a,np.float32) for a in(P,N,C,U)]; L=np.ascontiguousarray(L,np.int32); D=np.ascontiguousarray(D,np.uint8); n=len(L); D[L==99]=1
    if mark: D[D==0]=2
    sun=np.array(sun,np.float32); sun/=np.linalg.norm(sun); f=-sun; rt=np.cross(f,[0,1,0]); rt/=np.linalg.norm(rt); up=np.cross(rt,f); S=4096; fp=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); ip=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_int)); up_=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_ubyte)); la=np.array(B.lamps or [[0]*8],np.float32); out=[]; Z=np.empty(S*S,np.float32)
    for v in views:
        nm,q=v.split('=') if '=' in v else ('',v); q=[float(t) for t in q.split(',')]; y=ground(J,q[0],q[2]); e=np.array([q[0],y+q[1],q[2]]); at=np.array([q[3],y+q[4],q[5]]); fov=q[6] if len(q)>6 else 60; w=at-e; w/=np.linalg.norm(w); mid=e+w*46; mid[1]=y; r=66.; co=np.array([mid+np.array([a*r,b,c*r]) for a in(-1,1) for b in(-8,34) for c in(-1,1)]); X,Y=co@rt,co@up; k=(S-8)/max(np.ptp(X),np.ptp(Y)); Mx=np.array([*(rt*k),4-X.min()*k,*(up*k),4-Y.min()*k,*f,0],np.float32); lib.shadow(fp(P),ip(L),n,fp(Mx),S,fp(Z))
        r_=np.cross(w,[0,1,0]); r_/=np.linalg.norm(r_)+1e-9; u=np.cross(r_,w); W2,H2=W*ss,H*ss; fo=H2/2/math.tan(math.radians(fov)/2); O=np.empty((H2,W2,3),np.float32); yy=(H2/2-np.arange(H2))/fo; el=np.clip((w[1]+u[1]*yy)/np.sqrt(1+yy*yy),-1,1); t=np.clip(el/.7,0,1)[:,None]**.7; a,b=(np.array([.80,.88,.94]),np.array([.36,.60,.90])) if not night else (np.array([.13,.15,.27]),np.array([.03,.04,.10])); O[:]=(a*(1-t)+b*t)[:,None,:]; De=np.zeros((H2,W2),np.float32); V=np.array([*e,*r_,*u,*w],np.float32)
        near=la[np.hypot(la[:,0]-e[0],la[:,2]-e[2])<120][:80] if night else la[:0]; ln=np.ascontiguousarray(near if len(near) else np.zeros((1,8)),np.float32)
        lib.draw(fp(P),fp(N),fp(C),fp(U),ip(L),up_(D),n,fp(V),ctypes.c_float(fo),W2,H2,up_(np.ascontiguousarray(T)),T.shape[1],fp(M),up_(np.ascontiguousarray(LF)),LF.shape[1],LF.shape[0],fp(Mx),S,fp(Z),fp(sun),ctypes.c_float(1. if night else 0.),fp(ln),len(near),fp(De),fp(O)); I=cv2.resize((np.clip(O,0,1)*255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA)[:,:,::-1].copy()
        if nm: cv2.rectangle(I,(0,0),(9*len(nm)+8,18),(20,20,20),-1); cv2.putText(I,nm,(4,13),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1,cv2.LINE_AA)
        out.append(I)
    return out,n
if __name__=='__main__':
    a=sys.argv[1:]; t0=time.time(); pop=lambda k,n=1: (lambda i: [a.pop(i) for _ in range(n+1)][1:])(a.index(k)) if k in a else None; night=pop('--night',0) is not None; mk=pop('--mark',0) is not None; o=pop('--out'); sz=pop('--size',2); cols=pop('--cols'); W,H=[int(v) for v in sz] if sz else (1000,620)
    J=load(a[0]); vs=a[1:]; eyes=[(float(q[0]),float(q[2])) for q in [v.split('=')[-1].split(',') for v in vs]]; B=build(J,eyes); t1=time.time(); I,n=paint(B,J,vs,W,H,night,mark=mk); f=o[0] if o else WK+'/shots/q.jpg'; cv2.imwrite(f,sheet(I,int(cols[0]) if cols else (1 if len(I)==1 else 2)),[cv2.IMWRITE_JPEG_QUALITY,88]); print(f,n,'tris, put together',round(t1-t0,1),'s, painted',round(time.time()-t1,1),'s')
