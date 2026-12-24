# python3 icons.py [--quick]: draws all pictographs (icons1..5.py by hand, iconauto.py from the models) -> art/icons/paths.js and art/icons/index.html
import sys,os,re,json
H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H+'/lib',H]; import ico
from ico import ICONS
OUT=H+'/../icons'; os.makedirs(OUT,exist_ok=True); SEC=[]; ico.sec=lambda t:SEC.append([t,len(ICONS)])
_p=ico.path; ico.path=lambda g,tol=.022:_p(g,max(tol,.034))
ico.ALIAS_LATER=ALIAS_LATER=[]
for n in(1,2,3,4,5):
    s=open(f'{H}/icons{n}.py').read(); s=re.sub(r'^# -{6,} *(.+)$',lambda m:'sec('+json.dumps(m.group(1))+')',s,flags=re.M); exec(compile('import ico\nfrom ico import *\nsec=ico.sec\npath=ico.path\nALIAS_LATER=ico.ALIAS_LATER\n'+s,f'icons{n}.py','exec'),{'__name__':f'icons{n}'})
if '--quick' not in sys.argv:
    ico.sec('weapons, tools and carried things, from the models'); import iconauto
    k=[i for i,n in enumerate(ICONS) if n.startswith('veh_')]; SEC.append(['vehicles, from the models',k[0]] if k else ['vehicles',len(ICONS)])
for a,b in ALIAS_LATER:
    if a not in ICONS and b in ICONS: ICONS[a]='='+b
    elif b not in ICONS: print('no',b)
seen={}; 
for k,v in list(ICONS.items()):
    if not v: print('empty',k); continue
    if v[0]!='=' and v in seen: print('twice the same:',k,seen[v])
    seen.setdefault(v,k)
names=list(ICONS); js='{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(ICONS[k]) for k in names)+'\n}'
open(OUT+'/paths.js','w').write('// art/icons/paths.js (Chat 2, drawn by src/icons.py): pictographs for both games, one path each on a 24 x 24 grid, even-odd, in the color of the text. \'=name\' is another name for the same one.\nexport const ICONS = '+js+';\nexport const GROUPS = '+json.dumps(SEC)+';\n')
print(len([1 for v in ICONS.values() if v[0]!='=']),'pictographs,',len(ICONS),'names,',os.path.getsize(OUT+'/paths.js')//1024,'KB')
