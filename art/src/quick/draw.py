# draw.py name...: $ART_WORK/plans/plan_NAME.json -> plan_NAME.png, north up, a grid of 20 m (100 m darker)
import sys,os,json,cv2,numpy as np
WK=os.environ.get('ART_WORK','/home/claude/work')
for n in sys.argv[1:]:
    i=json.load(open(f'{WK}/plans/plan_{n}.json')); x0,z0,R=i['at']; S=900; k=S/(2*R); q=lambda x,z:(int((x-x0+R)*k*16),int((z-z0+R)*k*16)); I=np.full((S,S,3),(234,241,244),np.uint8)
    for P in i['lakes']: cv2.fillPoly(I,[np.array([q(*p) for p in P],np.int32)],(232,211,169),cv2.LINE_AA,4)
    for w,a,b,c,d in i['riv']: cv2.line(I,q(a,b),q(c,d),(221,195,143),max(1,int(w*2*k)),cv2.LINE_AA,4)
    for col,ex in(((184,196,201),1),((144,139,139),0)):
        for nm,hw,sw,P in i['roads']: cv2.polylines(I,[np.array([q(P[j],P[j+1]) for j in range(0,len(P),2)],np.int32)],False,col,max(1,int((hw+sw*ex)*2*k)),cv2.LINE_AA,4)
    txt=[]
    for L in i['lots']: 
        a=L[7]/57.3; C,s=np.cos(a),np.sin(a); P=[q(L[3]+u*L[5]/2*C+v*L[6]/2*s,L[4]-u*L[5]/2*s+v*L[6]/2*C) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]; cv2.fillPoly(I,[np.array(P,np.int32)],(160,201,232),cv2.LINE_AA,4); cv2.polylines(I,[np.array(P,np.int32)],True,(48,90,122),1,cv2.LINE_AA,4); txt.append((L[3],L[4],(L[2] or L[1])[:16],(20,0,70)))
    for d in i['dt']: P=[q(*p) for p in d[3]]; cv2.fillPoly(I,[np.array(P,np.int32)],(168,168,216),cv2.LINE_AA,4); cv2.polylines(I,[np.array(P,np.int32)],True,(32,32,112),1,cv2.LINE_AA,4); c=np.mean(d[3],0); txt.append((c[0],c[1],f'{d[0]} {d[1][:14]} f{d[2]}',(0,0,120)))
    for nm,hw,sw,P in i['roads']: 
        m=len(P)//4*2; 
        if nm: txt.append((P[m],P[m+1],nm[:18],(60,40,20)))
    for l in i['lm']: C,s=np.cos(l[5]),np.sin(l[5]); P=[q(l[1]+u*l[3]/2*C+v*l[4]/2*s,l[2]-u*l[3]/2*s+v*l[4]/2*C) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]; cv2.polylines(I,[np.array(P,np.int32)],True,(0,0,210),2,cv2.LINE_AA,4); txt.append((l[1],l[2],l[0],(0,0,210)))
    g=np.zeros_like(I)
    for d in range(-int(R//20)*20,int(R)+1,20):
        c=(170,170,170) if d%100 else (90,90,90); p=q(x0+d,z0+d); cv2.line(I,(p[0]//16,0),(p[0]//16,S),c,1) if d%100==0 or R<150 else None; cv2.line(I,(0,p[1]//16),(S,p[1]//16),c,1) if d%100==0 or R<150 else None
    for x,z,t,c in txt: p=q(x,z); cv2.putText(I,t,(p[0]//16-18,p[1]//16),cv2.FONT_HERSHEY_SIMPLEX,.36,c,1,cv2.LINE_AA)
    c=q(x0,z0); cv2.circle(I,(c[0]//16,c[1]//16),4,(204,102,0),-1); cv2.putText(I,f'{n}  middle {x0},{z0}  half {R} m',(8,18),cv2.FONT_HERSHEY_SIMPLEX,.55,(0,0,0),1,cv2.LINE_AA); cv2.imwrite(f'{WK}/plans/plan_{n}.png',I)
