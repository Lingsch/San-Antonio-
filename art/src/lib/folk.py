# Wayfarer's plain body and head, read back out of the engine's files (engine/wf/art/people/folk.bin), for clothes to be cut on. Metres; y up; front +z.
import gzip,json,os,struct
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); PPL=os.path.abspath(HERE+'/../../../engine/wf/art/people')
def _open(f):
    b=gzip.open(PPL+'/'+f).read(); n=struct.unpack('<I',b[4:8])[0]; H=json.loads(b[8:8+n]); a=np.frombuffer(b,np.uint8)[8+n:]
    def get(q):
        o,ln,ty,c=q; m=ln//c
        if ty[1]=='1': v=a[o:o+ln].reshape(c,m).astype(np.int64); v=np.cumsum(v,1)&255; v=v.astype(np.uint8); return (v.view(np.int8) if ty[0]=='i' else v).T.copy()
        lo=a[o:o+ln].reshape(c,m).astype(np.int64); hi=a[o+ln:o+2*ln].reshape(c,m).astype(np.int64); v=(np.cumsum(lo+(hi<<8),1)&65535).astype(np.uint16); return (v.view(np.int16) if ty[0]=='i' else v).T.copy()
    return H,get
K,get=_open('folk.bin'); b=K['body']; h=K['head']; PS=K['PS']; n=b['n']; f=h['face']; HU=K['HU']; UP=K['up']; HZ=K['hz']; JN=b['joints']
both=lambda P,m: np.concatenate([P[:m],P[:m]*(-1,1,1)])
b0=get(b['pos']).reshape(-1,3).astype(float)*PS; bn=get(b['nor']).reshape(-1,3).astype(float)/126; bt=get(b['tri']).reshape(-1,3).astype(int); bj=get(b['j']).reshape(-1,2).astype(int); bw=get(b['w']).reshape(-1).astype(float)/255
h0=get(h['pos']).reshape(-1,3).astype(float)*PS; ht=get(h['tri']).reshape(-1,3).astype(int)
B=both(b0,n); BN=both(bn,n); BT=np.concatenate([bt,bt[:,::-1]+n]); H0=both(h0,f); AT={k:np.array(v,float) for k,v in b['at'].items()}
_m=np.arange(2*n); _r=np.arange(n,2*n); _m[_r]=np.where(np.abs(B[_r,0])<2e-4,_r-n,_r); BT=_m[BT]; BT=BT[(BT[:,0]!=BT[:,1])&(BT[:,1]!=BT[:,2])&(BT[:,0]!=BT[:,2])]; ftri=ht[(ht<f).all(1)]; HT=np.concatenate([ftri,ftri[:,::-1]+f]); HP=H0*HU+(0,UP,HZ)
swap={i:(JN.index(k[:-1]+'R') if k.endswith('L') and k[:-1]+'R' in JN else i) for i,k in enumerate(JN)}
BJ=np.concatenate([bj,np.vectorize(lambda i:swap[i])(bj)]); BW=np.concatenate([bw,bw])
if __name__=='__main__':
    print('body half',n,'tris',len(bt),'head face',f,'head n',h['n'],'HU',HU,'up',UP,'hz',HZ); print('joints',JN); print({k:[round(float(x),3) for x in v] for k,v in AT.items()}); print('lo',B.min(0).round(3),'hi',B.max(0).round(3)); print('bodies',list(K['bodies'])[:40]); print('sliders body',[(e['k']) for e in K['bm']]); print('sliders head',[(e['k']) for e in K['hm']]); print('styles',[s['k'] for s in K['styles']]); print('kin',list(K['kin'])[:30]); print([k for k in K if k not in('heads','bodies','hm','bm','styles','kin','pieces')]); print('hands',K['hands'][0].keys()); import collections; c=collections.Counter(JN[j] for j in bj[:,0]); print(c)
