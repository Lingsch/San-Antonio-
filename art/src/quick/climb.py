# climb.py [before] [PLACES.json]: can one get from the River Walk up every flight of stairs onto the terrace, and over every footbridge? Without a browser: the solids of the raw models, the city's ground, a body 0.3 m thick and 1.75 m tall that steps up 0.46 m.
# Reads ART_WORK/raw/bld_river_*.glb (run m_river.py first); with "before" the packed ones of art/bld/data.json. PLACES.json comes from "python3 m_river.py --places FILE" (else ART_WORK/river_places.json). Prints one line for each: OPEN, or where the way ends.
import sys,os,json,math,numpy as np; SRC=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); WK=os.environ.get('ART_WORK','/home/claude/work'); BEFORE='before' in sys.argv; ARG=[a for a in sys.argv[1:] if a!='before']; sys.path[:0]=[SRC,SRC+'/lib',SRC+'/quick']; sys.argv=['m_river.py']; os.chdir(SRC+'/quick')
from quick import glb
import m_river as R
from collections import deque
S=[]; DATA=json.load(open(SRC+'/../bld/data.json'))
for n in R.PIECES:
    ox,oz=R.ORG[n]; C=DATA['bld_'+n]['cols'] if BEFORE else glb(f'{WK}/raw/bld_{n}.glb')[1]['cols']
    for c in C: S.append((c[0]+ox,c[1]+oz,c[2]/2,c[3]/2,c[4],c[5],c[6]))
S=np.array(S); cs,sn=np.cos(S[:,4]),np.sin(S[:,4]); r=.3; up=.46; tall=1.75; st=.12
def at(x,z,y,L):      # where the body stands if it comes from height y to (x, z), or None
    dx=x-L[:,0]; dz=z-L[:,1]; u=np.abs(dx*L[:,7]-dz*L[:,8]); v=np.abs(dx*L[:,8]+dz*L[:,7]); on=(u<L[:,2]+.1)&(v<L[:,3]+.1)&(L[:,6]<=y+up); g=R.G(x,z); h=max([g if g<=y+up else -99]+L[on,6].tolist())
    if g>y+up or h<-90: return None
    near=(u<L[:,2]+r)&(v<L[:,3]+r)&(L[:,6]>h+up)&(L[:,5]<h+tall); return None if near.any() else h
def flood(a,ya,goal,box,down=2.5):
    x0,z0,x1,z1=box; mx,mz=(x0+x1)/2,(z0+z1)/2; w=max(x1-x0,z1-z0); L=np.c_[S,cs,sn]; L=L[(np.hypot(L[:,0]-mx,L[:,1]-mz)<w+6)]; k=lambda x,z:(round((x-x0)/st),round((z-z0)/st)); q=deque([(k(*a),ya,None)]); seen={}; best=(1e9,None)
    while q:
        (i,j),y,was=q.popleft(); x,z=x0+i*st,z0+j*st; me=(i,j,round(y*4))
        if me in seen or not(x0<=x<=x1 and z0<=z<=z1): continue
        seen[me]=was; d=math.hypot(x-goal[0],z-goal[1])+2*abs(y-goal[2])*(abs(y-goal[2])>.6)
        if d<best[0]: best=(d,(round(x,1),round(z,1),round(y,2)))
        if d<.5:
            way=[]; c=me
            while c: way.append((round(float(x0+c[0]*st),2),round(float(z0+c[1]*st),2))); c=seen[c]
            return True,best[1],way[::-1]
        for di,dj in((1,0),(-1,0),(0,1),(0,-1)):
            h=at(x+di*st,z+dj*st,y,L)
            if h is not None and h>y-down: q.append(((i+di,j+dj),h,me))
    return False,best[1],len(seen)
def top(x,z):      # the highest place to stand there
    dx=x-S[:,0]; dz=z-S[:,1]; on=(np.abs(dx*cs-dz*sn)<S[:,2])&(np.abs(dx*sn+dz*cs)<S[:,3]); return max([R.G(x,z)]+S[on,6].tolist())
P=json.load(open(ARG[0] if ARG else WK+'/river_places.json')); bad=0; WAYS=[]
for i,p in enumerate(P):
    a,b=(p['foot'],p['top']) if p['kind']=='stairs' else (p['one_end'],p['other_end']); m=1.7 if p['kind']=='stairs' else 1.; box=(min(a[0],b[0])-m,min(a[1],b[1])-m,max(a[0],b[0])+m,max(a[1],b[1])+m); ya,yb=top(*a),top(*b); ok,best,n=flood(a,ya+.05,(b[0],b[1],yb),box); back,best2,n2=flood(b,yb+.05,(a[0],a[1],ya),box); bad+=not(ok and back); WAYS.append([i,p['piece'],p['kind'],ya,yb,n if ok else [],n2 if back else []])
    print(i,p['piece'],p['kind'],'from',a,round(ya,2),'to',b,round(yb,2),'OPEN' if ok and back else f"CLOSED up, ends at {best}" if not ok else f"closed down, ends at {best2}")
print(len(P),'ways,',bad,'closed')
json.dump(WAYS,open('/tmp/climb_ways.json','w'),default=float)      # the ways themselves, for a walk in the real engine
