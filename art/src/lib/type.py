# Our own lettering (art/letters.js) for models: say(m, text, ...) sets flat or raised letters.
import json,os,subprocess,hashlib
from kit import *
CACHE='/home/claude/work/type'; LETTERS=os.path.abspath(HERE+'/../../letters.js')
def quads(text,face='block',h=1.,max=0,mixed=False):
    k=hashlib.md5(json.dumps([text,face,h,max,mixed,os.path.getmtime(LETTERS)]).encode()).hexdigest(); f=f'{CACHE}/{k}.json'; os.makedirs(CACHE,exist_ok=True)
    if not os.path.exists(f):
        o=json.dumps(dict(face=face,h=h,mixed=mixed,**({'max':max} if max else {}))); r=subprocess.run(['node','--input-type=module','-e',f'import {{lay}} from {json.dumps(LETTERS)};const L=lay({json.dumps(text)},{o});process.stdout.write(JSON.stringify([L.w,L.h,L.quads]))'],capture_output=True,text=True); 
        if r.returncode: raise RuntimeError(r.stderr)
        open(f,'w').write(r.stdout)
    return json.load(open(f))
# letters stand in the plane z = at[2], facing +z, centred on at (align 'c'); back=True faces -z
def say(m,text,at=(0,0,0),h=.1,face='block',max=0,align='c',mixed=False,both=0):
    if LITE[0] and h<.15: return 0
    w,hh,Q=quads(text,face,h,max,mixed); x0=at[0]-(w/2 if align=='c' else w if align=='r' else 0); y0=at[1]-hh/2; V=[]; F=[]
    for q in Q: o=len(V); V+=[(x0+p[0],y0+p[1],at[2]) for p in q]; F.append(tuple(range(o,o+len(q))))
    P=np.array(V,float); T=[]
    for f in F:
        for k in range(1,len(f)-1): T.append((f[0],f[k],f[k+1]))
    T=np.array(T,int); from panel import raw; a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; n=np.cross(b-a,c-a)[:,2]; T[n<0]=T[n<0][:,::-1]; T=T[np.abs(n)>1e-9]; raw(m,P,np.tile((0,0,1.),(len(P),1)),T)
    if both: Q_=P.copy(); Q_[:,0]=2*at[0]-Q_[:,0]; Q_[:,2]=at[2]-both; raw(m,Q_,np.tile((0,0,-1.),(len(P),1)),T)
    return w
