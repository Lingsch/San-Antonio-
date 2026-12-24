# shader.py: the city's materials with my additions, compiled once in a browser, plain, instanced and instanced with colors: prints every shader error
import threading,http.server,sys
from playwright.sync_api import sync_playwright
import os; root=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=root,**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async()=>{ const T=await import('/engine/three.js'), C=await import('/engine/citymat.js'), A=await import('/art/age.js'); A.ageCity(C.cityMat); if(window.BAD) C.cityMat.vertexShader=C.cityMat.vertexShader.replace("vec3 n = aNrm.xyz;","vec3 n = aNrm.xyzz;"); const out=[]; const R=new T.WebGLRenderer({canvas:document.createElement('canvas')}); R.debug.onShaderError=(gl,p,v,f)=>{ out.push((gl.getShaderInfoLog(v)||'')+(gl.getShaderInfoLog(f)||'')+(gl.getProgramInfoLog(p)||'')); };
 const g=new T.BufferGeometry(); const a=(n,k,F=Float32Array)=>g.setAttribute(n,new T.BufferAttribute(new F(3*k),k)); a('position',3); a('uv',2); a('aCol',4); a('aNrm',4); a('aIdf',2); a('aBase',1); g.attributes.position.array.set([0,0,0,1,0,0,0,1,0]); const s=new T.Scene(), cam=new T.PerspectiveCamera(); const names=Object.keys(C).filter(k=>C[k]?.isMaterial); for(const k of names){ const m1=new T.Mesh(g,C[k]), m2=new T.InstancedMesh(g,C[k],2), m3=new T.InstancedMesh(g,C[k],2); m3.setColorAt(0,new T.Color(1,1,1)); for(const m of [m1,m2,m3]) { m.frustumCulled=false; s.add(m); const n=out.length; R.render(s,cam); if(out.length>n) out[n]=k+': '+out[n]; s.remove(m); } } return [names,out,A.AGE.value]; }'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--no-sandbox']); pg=b.new_page(); L=[]; pg.on('console',lambda m: L.append(m.type+': '+m.text[:500]) if m.type in('error','warning') else None); pg.on('pageerror',lambda e: L.append('ERR '+str(e)[:400])); pg.goto(f'http://127.0.0.1:{port}/art/README.md'); 
    pg.set_content('<html><head><script type="importmap">{"imports":{"three":"/engine/three.js"}}</script></head><body></body></html>') if 0 else None
    pg.evaluate('window.BAD='+('1' if 'bad' in sys.argv else '0')); r=pg.evaluate(JS); print('materials',r[0]); print('errors',len(r[1])); [print(e[:700]) for e in r[1][:4]]; [print(l) for l in L[:6] if 'GPU stall' not in l]; b.close()
