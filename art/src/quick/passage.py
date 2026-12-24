# passage.py STREET: is there a way through along the River Walk? A map of what stands on both walks (my solids, the city's tables and lamps), along the river and out from the water, for a body 0.3 m thick and 1.75 m tall.
# First: node street.mjs rva -470 90 40 -400 90 40 -330 75 40 -270 60 40 -215 90 40 -205 160 40 -193 210 40 -180 260 40 -188 310 40 -190 370 40 -240 400 40 -300 385 40 -360 350 40 -420 330 40      then: python3 passage.py rva
import sys,json,math,os; SRC=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); WK=os.environ.get('ART_WORK','/home/claude/work'); STREET=(sys.argv[1:] or ['rva'])[0]; sys.path.insert(0,SRC); sys.path.insert(0,SRC+'/lib'); sys.argv=['m_river.py']
import m_river as R, numpy as np
C=json.load(open(SRC+'/../bld/data.json')); S=[]
for n in R.PIECES:
    ox,oz=R.ORG[n]
    for c in C['bld_'+n].get('cols',[]): S.append((c[0]+ox,c[1]+oz,c[2]/2,c[3]/2,c[4],c[5],c[6],c[7],n))
S=np.array([s[:7] for s in S]); H=json.load(open(f'{WK}/streets/{STREET}.json')); PR_=[(p[0],p[2],.12 if k=='umbrella' else .28) for k in('umbrella','patiochair','lampold','trashcan','bench') for p in H['props'].get(k,[]) if p[1]<-6.5]; PR_=np.array(PR_); rad=.30
DS=np.arange(-1.3,4.45,.1); ks=np.arange(4,R.NP-6,.1)
for s in(-1,1):
    free=np.zeros((len(ks),len(DS)),bool)
    for i,k in enumerate(ks):
        y=R.walkY(k)+.05; w=R.room(k,s); led=[(q,h) for S_,q,h in R.LEDGE if S_==s and q[0]<=k<=q[-1]]
        for j,d in enumerate(DS):
            ok=(d>.05 and d<=max(0,w)-.05) or bool(led) and -np.interp(k,*led[0])-1.15<d<.35
            if not ok: continue
            x,z=R.spot(k,s,d); dx=x-S[:,0]; dz=z-S[:,1]; c=np.cos(S[:,4]); t=np.sin(S[:,4]); u=np.abs(dx*c-dz*t); v=np.abs(dx*t+dz*c); hit=(u<S[:,2]+rad)&(v<S[:,3]+rad)&(S[:,6]>y+.46)&(S[:,5]<y+1.75)
            if hit.any() or (np.hypot(PR_[:,0]-x,PR_[:,1]-z)<PR_[:,2]+rad).any(): continue
            free[i,j]=True
    cur=free[0].copy(); start=ks[0]
    for i in range(1,len(ks)):
        # what is reached from the last step: move sideways within free cells
        nxt=free[i]&(cur|np.roll(cur,1)|np.roll(cur,-1)); 
        ch=True
        while ch: g=nxt|(free[i]&(np.roll(nxt,1)|np.roll(nxt,-1))); ch=(g!=nxt).any(); nxt=g
        if not nxt.any():
            if cur.any():
                k=ks[i]; x,z=R.spot(k,s,1.2); y=R.walkY(k); near=[(round(float(math.hypot(q[0]-x,q[1]-z)),1),round(float(q[2]*2),1),round(float(q[3]*2),1),round(float(q[5]-y),1),round(float(q[6]-y),1)) for q in S if math.hypot(q[0]-x,q[1]-z)<max(q[2],q[3])+1.6 and q[6]>y+.46 and q[5]<y+1.75]; print('side','N' if s<0 else 'S','way ends at k %.1f'%k,'(%.1f, %.1f)'%(x,z),'room %.1f'%R.room(k,s),'free cells',int(free[i].sum()),near[:5])
            nxt=free[i]
        cur=nxt
