# holes.py [prefix or ids]: which models show faces from behind (turned the wrong way, or a hole to look into)? Eight views round each, the share of such pixels, worst first. --night etc. not needed
import sys,os,glob,numpy as np,cv2; sys.argv,a=[sys.argv[0]],sys.argv[1:]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from quick import *
import quick; ids=[]
for q in (a or ['']): ids+=[q] if os.path.exists(RAW+q+'.glb') else sorted(os.path.basename(f)[:-4] for f in glob.glob(RAW+q+'*.glb') if '~' not in f)
out=[]
for n in ids:
    try:
        P=model(n)[0][0]; lo,hi=P.min(0),P.max(0); lo[1]=max(lo[1],0); c=(lo+hi)/2; R=float(np.linalg.norm(hi-lo))/2; V=[]
        for k in range(8): t=2*math.pi*(k+.3)/8; h=.25 if k%2 else .9; e=c+np.array([math.sin(t)*R*2.3,R*h,math.cos(t)*R*2.3]); V.append(','.join(f'{v:.4f}' for v in(*e,*c,50)))
        I=render([(n,0,0,0,0,1)],V,320,240,props=False,ground=None,ss=1,mark=True); m=sum(int(((i[:,:,0]>250)&(i[:,:,1]<4)&(i[:,:,2]>250)).sum()) for i in I); w=[int(((i[:,:,0]>250)&(i[:,:,1]<4)&(i[:,:,2]>250)).sum()) for i in I]; out.append((m/8/(320*240)*100,n,int(np.argmax(w)),V[int(np.argmax(w))])); quick._g.clear()
    except Exception as e: print(n,'EXC',str(e)[:100])
out.sort(reverse=True)
for s,n,k,v in out[:40]:
    if s>.02: print(f'{s:6.2f} %  {n}   {v}')
print(len(out),'looked at,',sum(1 for o in out if o[0]>.1),'over 0.1 %')
