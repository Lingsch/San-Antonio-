# the average colour of each painted surface, for far walls that are drawn without pictures: python3 m_mean.py -> ../surfmean.js
import cv2,json,re,os
A=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/..'); S=json.loads(re.search(r'SURF = (\[.*?\])',open(A+'/surfnames.js').read()).group(1)); out=[]
for n in S:
    p=f'{A}/surf/256/{n}.webp'; im=cv2.imread(p) if os.path.exists(p) else None; c=[.5,.5,.5] if im is None else (im.reshape(-1,3).mean(0)[::-1]/255).tolist(); out.append([round(min(2,v*2),3) for v in c])
open(A+'/surfmean.js','w').write('// art/surfmean.js (Chat 2): what each painted surface does to a colour on the whole (1: nothing). Made by src/m_mean.py; in the order of SURF.\nexport const MEAN = '+json.dumps(out)+';\n'); print(dict(zip(S,out)))
