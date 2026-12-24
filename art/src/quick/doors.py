# Every main door of every dressed house downtown (outlines.json): does anything of its model stand in the opening?   python3 doors.py [RAW]
# Prints the house, where its door is (u, v on its own axes) and the box the faces in the way fill. A strip of 0.3 m at one jamb is the frame.
import sys,os,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); RAW=sys.argv[1] if len(sys.argv)>1 else os.environ.get('ART_WORK','/home/claude/work')+'/raw'; sys.argv=['x']; sys.path.insert(0,H); os.chdir(H)
from quick import glb
D=json.load(open('../outlines.json')); LM=open('../../landmarks.js').read(); k=10; W=np.array([(1-(i+j)/k,i/k,j/k) for i in range(k+1) for j in range(k+1-i)]); n=bad=0
for i in sorted(map(int,D)):
    f=f'{RAW}/bld_dt{i}.glb'
    if f'"dt{i}"' not in LM or not os.path.exists(f): continue
    T=glb(f)[0][0].reshape(-1,3,3); L=D[str(i)]['doors']; n+=1; x=np.mean([q[0] for q in L]); z=np.mean([q[1] for q in L]); lo=np.array([x-.75,.14,z-.6]); hi=np.array([x+.75,2.,z+1.])
    t=T[((T.min(1)<hi)&(T.max(1)>lo)).all(1)]; P=np.einsum('gk,tkc->tgc',W,t) if len(t) else np.zeros((0,1,3)); q=P[((P>lo)&(P<hi)).all(2)]
    if len(q): bad+=1; print(i,D[str(i)]['name'],'door at',round(float(x),2),round(float(z),2),'in the way',q.min(0).round(2).tolist(),q.max(0).round(2).tolist())
print(n,'houses,',bad,'to look at')
