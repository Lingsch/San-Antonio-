# spack.py surf|ground SIZES [names]: the baked squares made ready for the game. NAME.webp: its colour against its own average, so that any colour can be
# laid over it (its own average is in surf.json / ground.json: lay that over it and you have it as it was modelled). NAME_n.webp: grey panels side by side,
# how it leans right, how it leans up (and for the ground how high it stands). Same files as Wayfarer's art/surf and art/ground.
import sys,os,json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
kind=sys.argv[1]; sizes=[int(x) for x in sys.argv[2].split(',')]; IN=os.environ.get('TILE_OUT','/home/claude/work/tiles/'); ART=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../lib')
KIT=open(os.path.dirname(os.path.abspath(__file__))+'/../lib/kit.py').read(); ns={}; exec([l for l in KIT.split('\n') if l.startswith('LAYERS=')][0],ns); exec([l for l in KIT.split('\n') if l.startswith('METRES=')][0],ns)
if kind=='surf': NAMES,MET=ns['LAYERS'],ns['METRES']
else:
    import importlib.util; MET=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/ground_sizes.json')); NAMES=list(MET)
ONE={'garage','glass','windows','books','goods','tileroof','serape'}
EVEN={'shingle':.7,'stucco':.7,'adobe':.6,'concrete':.7,'flatroof':.8,'polished':.7,'carpet':.8,'drywall':.9,'limestone':.5,'rubble':.5,'bark':.7,'leaf':.7,'grass':.9,'drygrass':.85,'dirt':.75,'caliche':.75,'asphalt':.85,'lot':.85,'concretewalk':.8,'slab':.85,'gravel':.8,'litter':.8,'creek':.5,'sand':.7,'brush':.7,'mulch':.8}
names=sys.argv[3:] or [n for n in NAMES if os.path.exists(IN+n+'.npz')]
jf=f'{ART}/{kind}/{kind}.json'; os.makedirs(f'{ART}/{kind}',exist_ok=True); J=json.load(open(jf)) if os.path.exists(jf) else {}
def shrink(a,s): return np.stack([np.asarray(Image.fromarray(a[...,i].astype(np.float32),'F').resize((s,s),Image.LANCZOS)) for i in range(a.shape[2])],-1)
NEUTRAL={'serape','books','goods'}; SOFT={'drywall':.42,'ceiling':.7,'stucco':.85}      # many colours at once: kept as modelled (grey 0x808080 shows them as they are); how much of the relief is let through
tot=0
for n in names:
    d=np.load(IN+n+'.npz'); a,nn,h=[d[k].astype(np.float32) for k in 'anh']; r=a.shape[0]; k=0 if n in ONE else EVEN.get(n,.3)
    if k: L=a.mean(2); lo=gaussian_filter(L,r*.07,mode='wrap'); a=a/(lo/lo.mean())[...,None]**k
    m=a.reshape(-1,3).mean(0); avg=m.copy(); m=np.array([.5,.5,.5]) if n in NEUTRAL else m; q=np.clip(a/m*.5,0,1); nv=nn*2-1; nv[...,:2]*=SOFT.get(n,1.); nv/=np.linalg.norm(nv,axis=2,keepdims=True)+1e-6; hh=h[...,:1]; p0,p1=np.percentile(hh,(.5,99.5)); hh=np.clip((hh-p0)/max(p1-p0,1e-6),0,1)
    J[n]=dict(metres=MET[n],mean='#%02x%02x%02x'%tuple(int(round(float(x)*255)) for x in np.clip(m,0,1)),**({'avg':'#%02x%02x%02x'%tuple(int(round(float(x)*255)) for x in avg)} if n in NEUTRAL else {}))
    for sz in sizes:
        out=f'{ART}/{kind}/{sz}'; os.makedirs(out,exist_ok=True); c,v,g=(q,nv,hh) if r==sz else (np.clip(shrink(q,sz),0,1),shrink(nv,sz),np.clip(shrink(hh,sz),0,1))
        Image.fromarray((c*255+.5).astype(np.uint8)).save(f'{out}/{n}.webp',quality=84,method=5); G=np.concatenate([v[...,0]*.5+.5,v[...,1]*.5+.5]+([g[...,0]] if kind=='ground' else []),1); Image.fromarray((np.clip(G,0,1)*255+.5).astype(np.uint8)).convert('RGB').save(f'{out}/{n}_n.webp',quality=86,method=5); tot+=sum(os.path.getsize(f'{out}/{n}{x}.webp') for x in('','_n'))
    print(n,J[n]['mean'],end=' ',flush=True)
json.dump(J,open(jf,'w'),indent=0,separators=(',',':')); print('\nall',tot//1024,'KB')
