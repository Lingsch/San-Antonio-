# crowdbake.py [names]: bakes crowd shapes (crowdlist.js) in a browser into art/crowd/NAME.bin, all faces into art/crowd/faces.webp, and the list into art/crowd/crowd.json
import sys,os,json,time,threading,http.server,base64,gzip,struct
import numpy as np
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..'); OUT=ROOT+'/art/crowd'; S=160
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
open(ROOT+'/art/_bake.html','w').write('''<!doctype html><meta charset=utf8><script type="importmap">{"imports":{"three":"/engine/three.js"}}</script><canvas id=c></canvas><script type=module>
import * as S from "/art/stage.js"; import { bakeOne, SHAPES } from "/art/src/crowdbake.js"; const s=await S.Stage.make({canvas:document.getElementById("c"),w:64,h:64}); window.names=Object.keys(SHAPES); window.bake=n=>bakeOne(s.R,n).then(o=>JSON.stringify(o)); window.READY=1;</script>''')
def d8(a): return (np.diff(a.astype(np.int32),axis=0,prepend=0)&255).astype(np.uint8).T.tobytes()
def d16(a): q=(np.diff(a.astype(np.int32),axis=0,prepend=0)&65535).astype('<u2').T.copy().view('u1').reshape(a.shape[1],-1,2); return q[:,:,0].tobytes()+q[:,:,1].tobytes()
want=sys.argv[1:]; os.makedirs(OUT,exist_ok=True); J=json.load(open(OUT+'/crowd.json')) if os.path.exists(OUT+'/crowd.json') else {'S':S,'shapes':{}}; faces={}
if os.path.exists(OUT+'/faces.webp'):
    import cv2
    im=cv2.imread(OUT+'/faces.webp',cv2.IMREAD_UNCHANGED)
    for n,q in J['shapes'].items():
        x,y=q['f']; faces[n]=im[y*S:(y+1)*S,x*S:(x+1)*S].copy()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--no-sandbox']); pg=b.new_page(); logs=[]; pg.on('console',lambda m: logs.append(m.text[:500]) if 'GPU stall' not in m.text else None); pg.on('pageerror',lambda e: logs.append('ERR '+str(e)[:900])); pg.goto(f'http://127.0.0.1:{port}/art/_bake.html')
    try: pg.wait_for_function('window.READY',timeout=90000)
    except Exception as e: print('no start',logs[:8]); raise
    names=[n for n in pg.evaluate('window.names') if not want or n in want or any(w.endswith('*') and n.startswith(w[:-1]) for w in want)]; t0=time.time(); kb=0
    for n in names:
        try: o=json.loads(pg.evaluate('n=>window.bake(n)',n))
        except Exception as e: print('FAIL',n,str(e)[:600]); continue
        raw=b''; hd=[]
        for L in o['lods']:
            P,N,C,K,T,U,I=[np.frombuffer(base64.b64decode(q),t).reshape(-1,k) for q,t,k in zip(L['d'],('<u2','i1','u1','u1','u1','<u2','<u2'),(3,3,3,4,4,2,1))]; hd.append([L['nv'],L['ni']]); raw+=d16(P)+d8(N)+d8(C)+d8(K)+d8(T)+d16(U)+d16(I)
        h=json.dumps(dict(l=hd,lo=[round(v,5) for v in o['lo']],sz=[round(v,5) for v in o['sz']]),separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+raw,9,mtime=0); open(f'{OUT}/{n}.bin','wb').write(z); kb+=len(z)/1024; f=np.frombuffer(base64.b64decode(o['face']),np.uint8).reshape(S,S,4)[:,:,[2,1,0,3]]; faces[n]=f; J['shapes'][n]=dict(t=[q[1]//3 for q in hd],pal={k:[round(x,3) for x in v] for k,v in o['pal'].items()},at={k:[round(x,4) for x in v] for k,v in o['at'].items()}); print(n,[q[1]//3 for q in hd],[q[0] for q in hd],round(len(z)/1024),'KB',flush=True)
    for l in logs[:12]: print('log',l)
    b.close()
os.remove(ROOT+'/art/_bake.html')
import cv2
W=12; ks=sorted(J['shapes']); A=np.zeros((((len(ks)-1)//W+1)*S,W*S,4),np.uint8)
for i,n in enumerate(ks): J['shapes'][n]['f']=[i%W,i//W]; A[i//W*S:(i//W+1)*S,i%W*S:(i%W+1)*S]=faces[n]
J['W']=W; J['H']=A.shape[0]//S; cv2.imwrite(OUT+'/faces.webp',A,[cv2.IMWRITE_WEBP_QUALITY,92]); json.dump(J,open(OUT+'/crowd.json','w'),separators=(',',':')); print(len(names),'shapes',round(kb),'KB in',round(time.time()-t0,1),'s; faces',os.path.getsize(OUT+'/faces.webp')//1024,'KB')
