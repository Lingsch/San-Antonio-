# m_land4.py [names]: jackets. The city's own building stays as it is, with its rooms, its doors and whatever the games keep in it; my model goes round and above it, a hand's breadth outside, and makes it the size
# and shape it has in life. python3 m_land4.py stoneoak && node pack.mjs bld bld_stoneoak && node landdata.mjs. In landdata.mjs: jacket: 1 and y, the height of its floor. The frame is the building's own: front +z, floor at y = 0
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land2 import shaft,crown
L={}
def land(f): L[f.__name__]=f; return f
def skirt(m,P,y,d=.5): molding(m,P,y,[(-d,0),(0,0)])      # what hangs out over the old wall, seen from below
def ribbon(m,L_,y0,nf,fh,wc,layer='limestone',sill=1.05,h=1.95,step=3.2,mc=0x2c3840,kind=OFFICE,ends=.8,dep=.22,u=0,fins=None,hall=()):      # storeys with a band of windows each
    lt=LITE[0]; nb=max(1,round((L_-2*ends)/step))
    if lt: m.col(wc,layer='windows'); m.ao=.3; m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,y0+nf*fh,0),(-L_/2,y0+nf*fh,0),uv=((u,0),(u+nb,0),(u+nb,nf),(u,nf))); return
    a,b=-L_/2+ends,L_/2-ends; bw=(b-a)/nb
    for k in range(nf):
        y=y0+k*fh; big(m,layer,wc); q=[(-L_/2,y),(L_/2,y),(L_/2,y+fh),(-L_/2,y+fh)]; o=[(a,y+sill),(b,y+sill),(b,y+sill+h),(a,y+sill+h)]
        for (x0,x1,t0,t1) in ((-L_/2,L_/2,y,y+sill),(-L_/2,L_/2,y+sill+h,y+fh),(-L_/2,a,y+sill,y+sill+h),(b,L_/2,y+sill,y+sill+h)): m.quad((x0,t0,0),(x1,t0,0),(x1,t1,0),(x0,t1,0),uv=((x0/2.4,t0/2.4),(x1/2.4,t0/2.4),(x1/2.4,t1/2.4),(x0/2.4,t1/2.4)))
        m.ao=.8; m.quad((a,y+sill,-dep),(a,y+sill,0),(b,y+sill,0),(b,y+sill,-dep)) if 0 else m.quad((a,y+sill,0),(b,y+sill,0),(b,y+sill,-dep),(a,y+sill,-dep)); m.ao=.5; m.quad((a,y+sill+h,-dep),(b,y+sill+h,-dep),(b,y+sill+h,0),(a,y+sill+h,0)); m.quad((a,y+sill,0),(a,y+sill,-dep),(a,y+sill+h,-dep),(a,y+sill+h,0)); m.quad((b,y+sill,-dep),(b,y+sill,0),(b,y+sill+h,0),(b,y+sill+h,-dep))
        for j in range(nb): pane(m,a+j*bw,a+(j+1)*bw,y+sill,y+sill+h,-dep,HALL if j in hall else kind,y)
        m.col(mc); [m.quad((x-.045,y+sill,-dep+.07),(x+.045,y+sill,-dep+.07),(x+.045,y+sill+h,-dep+.07),(x-.045,y+sill+h,-dep+.07)) for x in np.linspace(a,b,2*nb+1)]
        if fins: m.col(fins); m.slab(a,b,y+sill+h+.02,y+sill+h+.10,-.02,.62)
def letter_h(m,x,y,s,z=.0):      # the white H on blue that stands for a hospital on every road sign
    m.col(0x2458a6,SIGN); m.slab(x-s/2,x+s/2,y-s/2,y+s/2,z,z+.14); m.col(0xf8f8f4,SIGN); [m.slab(x+q*s*.22-s*.075,x+q*s*.22+s*.075,y-s*.33,y+s*.33,z+.14,z+.18) for q in(-1,1)]; m.slab(x-s*.16,x+s*.16,y-s*.07,y+s*.07,z+.14,z+.18)
def helipad(m,x,z,y,r=7.):
    lt=LITE[0]; m.surf('concrete',0x8d9296); m.lathe([(r-.3,-.4),(r,-.4),(r,0),(.02,0)],10 if lt else 28,(x,y,z),caps=False)
    if lt: return
    m.col(0xf4f4f0); m.lathe([(r*.80,.02),(r*.72,.02)],28,(x,y,z),caps=False); [m.quad((x+a,y+.02,z+d),(x+b,y+.02,z+d),(x+b,y+.02,z+c),(x+a,y+.02,z+c)) for a,b,c,d in((-1.7,-1.0,-2.3,2.3),(1.0,1.7,-2.3,2.3),(-1.0,1.0,-.35,.35))]
    m.col(0x7a8084); [m.cyl(.14,2.0,(x+math.sin(t)*(r-1.2),y-2.4,z+math.cos(t)*(r-1.2)),n=6) for t in np.linspace(0,TAU,9)[:-1]]; m.col(0x7dff9a,NIGHT); [m.ball(.13,(x+math.sin(t)*(r-.15),y+.1,z+math.cos(t)*(r-.15)),6,4) for t in np.linspace(0,TAU,13)[:-1]]
# ============================================================ THE HOSPITAL IN STONE OAK: six storeys of limestone over the ground floor, a glazed bay above the entrance, a helipad
@land
def stoneoak():
    m=new('stoneoak'); lt=LITE[0]; LS=stains(0xe8dabb,.05,.25,301,.06); WH=0xf2ecdd; MC=0x2b3a44; P=rect(47.,20.); B=rect(46.5,19.44); Y0=5.5; FH=3.9; N=6; T=Y0+N*FH; m.surf('ashlar',0xd6c8a4); m.ao=.5; molding(m,B,3.5,[(-.2,0),(0,0),(0,2.05)]); skirt(m,P,Y0)
    Q=ccw(P)
    for i in range(4):
        L_=edge(m,P,i); front=Q[i][1]>0 and Q[(i+1)%4][1]>0
        if not front: ribbon(m,L_,Y0,N,FH,LS,ends=1.4,mc=MC,u=i*9,fins=0xf2ecdd if L_>30 else None); m.pop(); continue
        for x0,x1,u in((-23.5,-7.6,0),(5.6,18.4,11)): m.push(((x0+x1)/2,0,0)); ribbon(m,x1-x0,Y0,N,FH,LS,ends=.5,mc=MC,u=u,fins=0xf2ecdd,hall=(1,)); m.pop()
        # the bay over the entrance: glass from the second floor to above the roof
        m.push((-1.,0,0)); z=1.3; H=T+2.6; w=6.6; glassface(m,(-w,Y0-.2,z),(w,Y0-.2,z),(w,H,z),(-w,H,z),9,7,HALL,0xdfe4e4,.09,0x4f7f86,.20,seed=3); [glassface(m,A,C,D,E,1,7,HALL,0xdfe4e4,.09,0x4f7f86,.2,seed=5) for A,C,D,E in(((-w,Y0-.2,-.2),(-w,Y0-.2,z),(-w,H,z),(-w,H,-.2)),((w,Y0-.2,z),(w,Y0-.2,-.2),(w,H,-.2),(w,H,z)))]; m.col(WH); m.slab(-w-.45,w+.45,H,H+.5,-4.,z+1.5,.05); m.slab(-w-.12,w+.12,Y0-.45,Y0-.18,-.3,z+.15); [m.slab(q*(w+.02)-.22,q*(w+.02)+.22,Y0-.2,H,-.1,z+.2) for q in(-1,1)]; m.pop(); 
        # the stair tower at the corner, a blue H on it
        m.push((20.95,0,0)); big(m,'limestone',LS); m.slab(-2.55,2.55,Y0,T+3.6,-5.4,.75); m.surf('ashlar',WH); m.slab(-2.75,2.75,T+3.6,T+4.0,-5.6,.95); 
        if not lt: [pane(m,-.45,.45,y+.6,y+3.2,.77,HALL,y) for y in np.arange(Y0,T-5,FH)]; m.col(MC); [m.slab(q*.5-.05,q*.5+.05,Y0+.5,T-4.6,.7,.86) for q in(-1,1)]
        letter_h(m,0,T+.9,3.3,.78); m.push((2.57,0,-2.3),(0,math.pi/2,0)); letter_h(m,0,T+.9,3.3); m.pop(); m.pop()
        m.col(0xb8231f); m.slab(8.6,20.6,3.9,5.3,-.3,.12); m.col(0xffffff,SIGN); say(m,'EMERGENCY',(14.6,4.6,.14),.95,'block',max=11.) if not lt else None
        lamp(m,14.6,3.4,3.,0xffe8d8,13,1.2); lamp(m,-1,4.6,4.,0xfff0d0,13,1.1); m.pop()
    m.surf('ashlar',WH); molding(m,P,T,[(0,0),(.3,.02),(.3,.5),(0,.6),(0,1.35),(-.35,1.35),(-.35,.2)]); m.surf('flatroof',0xb9b2a2); lid(m,off(ccw(P),-.35),T+.25)
    m.surf('corrugate',0xb9bfc0,1.5); R=rect(20,9.5,3,-3.2); walls(m,R,T+.2,T+4.0); lid(m,R,T+3.9); helipad(m,-14.4,-1.6,T+3.2)
    if not lt: [prop(m,'kit_rtu_l',x,-3.,0,1.,T+3.9) for x in(-3,4.5)]; m.col(0xe06a28); m.push((-21.6,T+1.3,7.6)); m.col(0xc8ccd0); m.cyl(.05,3.4,(0,0,0),n=6); m.col(0xe8692a); m.push((0,3.2,0),(0,0,-1.4)); m.lathe([(.26,.05),(.13,1.3)],9,caps=False); m.lathe([(.13,1.3),(.26,.05)],9,caps=False); m.pop(); m.pop()
    lamp(m,-14.4,T+5,-1.6,0xcfffe0,12,.5); finish(m,reach=2.4,floor=None)
# ============================================================ THE MEDICAL CENTER: two towers and a bridge of glass between them
@land
def medcenter():
    m=new('medcenter'); lt=LITE[0]; LS=stains(0xe4d6ba,.05,.25,311,.06); BK=stains(0xb9745a,.07,.35,312,.08); WH=0xf2ecdd; MC=0x2b3a44; Y0=4.05; FH=3.9
    def tower(cx,w,N,wc,layer,seed,sign=''):
        m.push((cx,0,-10.)); P=rect(w,15.); T=Y0+N*FH; Q=ccw(P); skirt(m,P,Y0)
        for i in range(4):
            L_=edge(m,P,i); front=Q[i][1]>0 and Q[(i+1)%4][1]>0; ribbon(m,L_,Y0,N,FH,wc,layer,ends=1.1,mc=MC,u=seed*20+i*7,step=3.4)
            if front or L_>16 and i%2==0: pass
            if front:
                x=(L_/2-4.2)*(1 if cx<0 else -1); glassface(m,(x-3.2,Y0,1.0),(x+3.2,Y0,1.0),(x+3.2,T+1.8,1.0),(x-3.2,T+1.8,1.0),4,N,HALL,0xe4e8e8,.09,0x4f7f86,.2,seed=seed); m.col(WH); [m.slab(x+q*3.3-.2,x+q*3.3+.2,Y0,T+1.8,-.1,1.15) for q in(-1,1)]; m.slab(x-3.8,x+3.8,T+1.8,T+2.2,-3.,1.9); m.slab(x-3.6,x+3.6,Y0-.25,Y0,-.1,1.2)
                if sign and not lt: m.col(0x4a5a64); m.slab(-L_/2+.8,L_/2-8.2,T+1.42,T+1.52,.0,.1); m.col(0xf4f8ff,SIGN); say(m,sign,(-3.7,T+2.15,.12),1.35,'block',max=L_-9.5); m.push((0,0,.1),(0,math.pi,0)); say(m,sign,(3.7,T+2.15,.0),1.35,'block',max=L_-9.5); m.pop()
                letter_h(m,x*-1.,T-5.4,2.6,.02) if not sign else None
            m.pop()
        m.surf('ashlar',WH); molding(m,P,T,[(0,0),(.28,.02),(.28,.5),(0,.6),(0,1.3),(-.35,1.3),(-.35,.2)]); m.surf('flatroof',0xb9b2a2); lid(m,off(ccw(P),-.35),T+.25); m.surf('corrugate',0xb4babc,1.5); R=rect(w*.5,7.,-w*.1,-1.5); walls(m,R,T+.2,T+4.); lid(m,R,T+3.9); m.pop(); return T
    TA=tower(-13.,22.9,11,LS,'limestone',1,'MEDICAL CENTER'); TB=tower(13.,20.9,8,BK,'brick',2); 
    for y in(Y0+2*FH,Y0+5*FH):      # the bridges
        for q in(-1,1): m.push((.5,0,-10+q*1.7),(0,0 if q>0 else math.pi,0)); glassface(m,(-2.3,y+.3,0),(2.3,y+.3,0),(2.3,y+3.3,0),(-2.3,y+3.3,0),3,1,HALL,0xe4e8e8,.08,0x4f7f86,.12,seed=7); m.col(WH); m.slab(-2.3,2.3,y-.1,y+.34,-1.7,.1); m.slab(-2.3,2.3,y+3.26,y+3.6,-1.7,.1); m.pop()
    helipad(m,14.5,-10.6,TB+5.6,6.4); m.surf('concrete',0xc4bca8); m.cyl(2.2,5.2,(14.5,TB+.2,-10.6),n=8 if lt else 14); lamp(m,-3.6,3.2,-.6,0xfff0d0,14,1.1); lamp(m,9,3.2,-.6,0xfff0d0,14,1.1); m.col(0xff4a3c,NIGHT); m.ball(.3,(-13,TA+6.6,-11.5),6,4); m.col(0x9aa0a4); m.cyl(.08,2.6,(-13,TA+3.9,-11.5),n=5); finish(m,reach=2.4,floor=None)
# ============================================================ THE INSURANCE BANK: a long low brick house, three storeys more, terraces with green on them
@land
def usaa():
    m=new('usaa'); lt=LITE[0]; BK=stains(0xb8765a,.07,.35,321,.08); CN=stains(0xdccdb0,.05,.25,322,.06); WH=0xeadfc8; MC=0x2a2c30; Y0=4.75; FH=4.1; skirts=[]
    def deck(P,y0,nf,k,wc=BK,layer='brick'):
        Q=ccw(P); T=y0+nf*FH; skirt(m,P,y0,.6)
        for i in range(len(Q)): L_=edge(m,P,i); ribbon(m,L_,y0,nf,FH,wc,layer,sill=1.15,h=1.9,ends=1.2,mc=MC,u=k+i*11,fins=WH if L_>30 else None,step=3.4); m.pop()
        m.surf('ashlar',WH); molding(m,P,y0,[(0,0),(.16,0),(.16,.32),(0,.38)]); molding(m,P,T,[(0,-.5),(.2,-.46),(.2,.5),(-.3,.5),(-.3,-.1)]); m.surf('flatroof',0xb7ab94); lid(m,off(ccw(P),-.3),T+.02); return T
    A=rect(65.,21.); T1=deck(A,Y0,1,0); B=rect(54.,17.,0,-1.8); T2=deck(B,T1,1,50); C=rect(38.,13.,0,-3.6); T3=deck(C,T2,1,90)
    # the hall of glass in the middle, higher than the rest
    G=((-7.,8.6),(7.,8.6)); H=T3+2.8; z=11.1; glassface(m,(-7,Y0,z),(7,Y0,z),(7,H,z),(-7,H,z),8,4,HALL,0xe4e0d4,.10,0x54727c,.16,seed=2)
    for q in(-1,1): a=(q*7,Y0,z); b=(q*7,Y0,-3.6); c=(q*7,H,-3.6); d=(q*7,H,z); glassface(m,*((b,a,d,c) if q<0 else (a,b,c,d)),7,4,HALL,0xe4e0d4,.10,0x54727c,.16,seed=4)
    glassface(m,(7,Y0+FH,-3.6),(-7,Y0+FH,-3.6),(-7,H,-3.6),(7,H,-3.6),6,3,HALL,0xe4e0d4,.1,0x54727c,.16,seed=6); m.surf('seam',0x8a9a94); m.slab(-7.9,7.9,H,H+.45,-4.5,z+1.6,.04); m.surf('ashlar',WH); [m.slab(q*7.05-.4,q*7.05+.4,Y0-.1,H,z-.5,z+.25) for q in(-1,1)]; m.slab(-7.3,7.3,Y0-.35,Y0,z-.6,z+.3)
    if not lt:
        for x in np.arange(-30,31,4.6):
            if abs(x)>8.4: prop(m,('tree_bush1','tree_bougainvillea1','tree_rosemary1')[int(abs(x))%3] if False else 'prop_planter',x,8.9,0,1.,T1)
        [prop(m,'kit_rtu_l',x,-4.,0,1.,T3) for x in(-13,13)]
    lamp(m,0,4.2,13.5,0xffe6b8,14,1.1); lamp(m,0,12,6,0xffe6b8,16,.5); finish(m,reach=2.4,floor=None)
# ============================================================ THE COLLEGE AT THE EDGE OF THE HILLS: a second storey of limestone and glass under a wide metal roof
@land
def nvc():
    m=new('nvc'); lt=LITE[0]; LS=stains(0xe6d6b2,.08,.35,331,.08); WH=0xefe6d2; MC=0x3a2f28; RF=0x7d8f88; Y0=4.35; T=9.4; P=rect(47.,21.); Q=ccw(P); skirt(m,P,Y0)
    for i in range(4):
        L_=edge(m,P,i); front=Q[i][1]>0 and Q[(i+1)%4][1]>0; n=round(L_/4.7); bw=L_/n; big(m,'limestone',LS)
        if lt: ribbon(m,L_,Y0,1,T-Y0,LS,u=i*5); m.pop(); continue
        wall(m,[(-L_/2,Y0),(L_/2,Y0),(L_/2,T),(-L_/2,T)],[dict(p=arch(-L_/2+(k+.5)*bw,Y0+.95,bw-1.3,2.7,0),d=.35,fill='glass',room=(OFFICE,Y0),frame=MC,bars=(3,2),rev=0xd8c8a4) for k in range(n)]); m.surf('ashlar',WH); m.slab(-L_/2,L_/2,Y0-.02,Y0+.34,0,.14); m.surf('limestone',LS); [m.slab(-L_/2+k*bw-.42,-L_/2+k*bw+.42,Y0+.3,T,0,.38) for k in range(1,n)]; m.col(0xefe6d2); [m.slab(-L_/2+(k+.5)*bw-bw/2+.6,-L_/2+(k+.5)*bw+bw/2-.6,Y0+3.72,Y0+3.82,0,.9) for k in range(n)]; m.pop()
    # the roof: two long slopes with a band of light between them
    m.surf('seam',RF); hy=T+.15; e=2.1; X=23.5+e
    m.quad((-X,hy,10.5+e),(X,hy,10.5+e),(X,hy+3.1,1.6),(-X,hy+3.1,1.6)); m.quad((X,hy,-10.5-e),(-X,hy,-10.5-e),(-X,hy+4.6,1.9),(X,hy+4.6,1.9)); m.col(0xd9ccb0); m.quad((X,hy-.16,10.5+e),(-X,hy-.16,10.5+e),(-X,hy-.16,-10.5-e),(X,hy-.16,-10.5-e)); m.col(0x6b7a74); [m.slab(-X,X,hy-.18,hy+.04,s*(10.5+e)-.05,s*(10.5+e)+.05) for s in(-1,1)]
    if not lt: [pane(m,x-1.3,x+1.3,hy+3.12,hy+4.2,1.72,HALL,Y0+2) for x in np.arange(-23,23.5,2.8)]; m.col(MC); [m.slab(x-.06,x+.06,hy+3.05,hy+4.5,1.6,1.8) for x in np.arange(-24.4,25,2.8)]
    else: m.col(0x5a7078,layer='glass'); m.quad((-X,hy+3.05,1.7),(X,hy+3.05,1.7),(X,hy+4.4,1.7),(-X,hy+4.4,1.7))
    for s in(-1,1):      # the ends under the roof
        big(m,'limestone',LS); m.push((s*23.5,0,0),(0,s*math.pi/2,0)); f=(lambda z:-z*s); V=[(f(10.5),T),(f(1.7),hy+2.9),(f(1.7),hy+4.4),(f(-10.5),T+.5),(f(-10.5),T)]; flat(m,V if s<0 else V[::-1],0.); m.pop()
    m.surf('limestone',LS); m.slab(12.2,17.2,Y0,T+7.4,-3.4,1.6); m.surf('seam',RF); hipped(m,rect(6.4,6.4,14.7,-.9),rect(1.2,1.2,14.7,-.9),T+7.3,T+9.6)
    if not lt: 
        for a,x,z in((0,14.7,1.62),(math.pi/2,17.22,-.9),(math.pi,14.7,-3.42),(-math.pi/2,12.18,-.9)): m.push((x,0,z),(0,a,0)); m.col(MC); [m.slab(q*1.05-.6,q*1.05+.6,T+4.7,T+6.7,0,.03) for q in(-1,1)]; m.pop()
    lamp(m,0,4.,12.,0xffe6b8,13,1.); finish(m,reach=2.4,floor=None)
# ============================================================ THE MALL ON THE NORTHEAST SIDE: tall stores at both ends, a vault of glass down the middle, a gable over the entrance
@land
def rolling():
    m=new('rolling'); lt=LITE[0]; ST=stains(0xe2cba4,.05,.25,341,.06); TC=0xb5654a; WH=0xefe4cc; Y0=4.6; P=rect(64.8,27.8); Q=ccw(P); H=8.6; HA=11.6; skirt(m,P,Y0)
    for i in range(4):
        L_=edge(m,P,i); front=Q[i][1]>0 and Q[(i+1)%4][1]>0; big(m,'stucco',ST)
        if front: [m.quad((a,Y0,0),(b,Y0,0),(b,H,0),(a,H,0),uv=((a/3,0),(b/3,0),(b/3,1.3),(a/3,1.3))) for a,b in((-L_/2,-7.2),(7.2,L_/2))]
        else: m.quad((-L_/2,Y0,0),(L_/2,Y0,0),(L_/2,H,0),(-L_/2,H,0),uv=((0,0),(L_/3,0),(L_/3,1.3),(0,1.3)))
        if not lt: m.col(TC); [m.slab(a,b,6.6,7.0,0,.06) for a,b in(((-L_/2,-7.2),(7.2,L_/2)) if front else ((-L_/2,L_/2),))]; m.surf('stucco',WH); [m.slab(x-.5,x+.5,Y0,H,0,.22) for x in np.linspace(-L_/2+.5,L_/2-.5,max(3,round(L_/7.2))) if not(front and abs(x)<8)]
        m.pop()
    m.surf('stucco',WH); molding(m,P,H,[(0,-.3),(.24,-.26),(.24,.35),(-.3,.35),(-.3,-.2)]); m.surf('flatroof',0xc2b8a4); lid(m,off(ccw(P),-.3),H-.1)
    for s,name,c in((-1,'',0x2f6f7a),(1,'FOOD COURT',0xb5432f)):      # the ends
        R=rect(14.,28.4,s*25.6,0); big(m,'stucco',stains(0xd9b88e,.05,.25,342+s,.06)); walls(m,R,Y0,HA); m.surf('stucco',WH); molding(m,R,HA,[(0,-.4),(.3,-.35),(.3,.4),(-.3,.4),(-.3,-.2)]); m.surf('flatroof',0xbdb29c); lid(m,off(ccw(R),-.3),HA-.1); skirt(m,R,Y0,.4); m.push((s*25.6,0,14.22)); m.col(c); m.slab(-5.4,5.4,8.6,10.6,0,.16)
        if name and not lt: m.col(0xfff2d0,SIGN); say(m,name,(0,9.6,.18),1.15,'block',max=10.)
        elif not lt: m.col(0xfff2d0,SIGN); [m.mesh(*_star(.72,(q*2.6,9.6,.17))) for q in(-1,0,1)]
        m.pop()
    n=4 if lt else 10; r=3.6; m.col(0xdfe6e6); V=[(math.cos(math.pi*k/n)*r,math.sin(math.pi*k/n)*2.9) for k in range(n+1)]; nx=6 if lt else 15; X=np.linspace(-18.6,18.6,nx+1)
    for k in range(n):      # the vault
        (z0,y0),(z1,y1)=V[k],V[k+1]
        m.col(0x8fb4bc,layer='glass') if lt else None
        if lt: m.quad((-18.6,H+y0+.3,z0),(18.6,H+y0+.3,z0),(18.6,H+y1+.3,z1),(-18.6,H+y1+.3,z1),uv=((0,k),(8,k),(8,k+1),(0,k+1)))
        else:
            m.col(0xbfe0e4 if k%2 else 0xaed4da,NIGHT if 0 else PAINT); m.quad((-18.6,H+y0+.3,z0),(18.6,H+y0+.3,z0),(18.6,H+y1+.3,z1),(-18.6,H+y1+.3,z1))
    if not lt: m.col(0xf4f4ee); [m.tube([(x,H+y+.33,z) for z,y in V],.07,4,caps=False) for x in X]; [m.tube([(-18.6,H+y+.33,z),(18.6,H+y+.33,z)],.05,4,caps=False) for z,y in V]; m.col(0xffe8b8,NIGHT); [m.ball(.12,(x,H+3.3,0),5,3) for x in X]
    m.surf('stucco',WH); [m.slab(-18.8,18.8,H-.1,H+.4,z-.18,z+.18) for z in(-3.7,3.7)]; 
    for s in(-1,1): m.col(0xa8ccd2); m.push((s*18.6,0,0),(0,s*math.pi/2,0)); flat(m,[(-r,H+.3)]+[(-z if 0 else z,H+y+.3) for z,y in V][::-1][0:0]+[(math.cos(math.pi*k/n)*r,H+.3+math.sin(math.pi*k/n)*2.9) for k in range(n+1)],0.); m.pop()
    m.push((0,0,14.55)); big(m,'limestone',stains(0xe6d6b2,.06,.3,344,.07)); G=[(-7.4,5.7),(7.4,5.7),(7.4,9.2),(0,13.2),(-7.4,9.2)]; wall(m,G,[dict(p=ring(0,9.4,1.5,8 if lt else 20),d=.4,fill=0x2f6f7a,rev=0xe8b43c)] if not lt else []); m.push((0,0,-4.)); m.push((0,0,0),(0,math.pi,0)); big(m,'limestone',stains(0xe6d6b2,.06,.3,344,.07)); flat(m,[(-x,y) for x,y in G][::-1],0.); m.pop(); m.pop(); [m.quad(*q) for q in(((-7.4,5.7,-4.),(-7.4,5.7,0),(-7.4,9.2,0),(-7.4,9.2,-4.)),((7.4,5.7,0),(7.4,5.7,-4.),(7.4,9.2,-4.),(7.4,9.2,0)))]; m.surf('seam',0x6f8a80); [m.mesh([(s*7.9,8.93,.5),(0,13.35,.5),(0,13.35,-6.),(s*7.9,8.93,-6.)],[(0,1,2,3) if s>0 else (3,2,1,0)]) for s in(-1,1)]; m.col(0xd9ccb0); [m.mesh([(s*7.9,8.80,.5),(0,13.20,.5),(0,13.20,-6.),(s*7.9,8.80,-6.)],[(3,2,1,0) if s>0 else (0,1,2,3)]) for s in(-1,1)]; m.pop()
    if not lt: m.col(0xf4e6b8,SIGN); m.push((0,9.4,14.2)); m.mesh(*_star(1.1)); m.pop(); [prop(m,'kit_rtu_l',x,z,0,1.,H-.1) for x in(-12,2,12) for z in(-9,)]; [prop(m,'kit_rtu_l',s*25.6,z,0,1.,HA-.1) for s in(-1,1) for z in(-7,4)]
    lamp(m,0,5.4,17.,0xffe6b8,15,1.2); lamp(m,-25.6,6,16.5,0xffe6b8,11,.8); lamp(m,25.6,6,16.5,0xffe6b8,11,.8); finish(m,reach=2.4,floor=None)
# ============================================================ THE BIG STORE at the south end of Alamo Plaza: four storeys of cream limestone, fluted piers, carved panels, a tall arch toward the plaza, neon on the roof
@land
def bigstore():
    m=new('bigstore'); lt=LITE[0]; LS=stains(0xead9b4,.05,.3,351,.08,-2.6,.04); CV=0xf4e8cc; BG=0x23262a; BZ=0x7a5f38; TL=(0x2f7f78,0xc98a34,0x2f5f8a); FR=0x3a3026; H=20.6; Y=-2.6; P=rect(92.1,35.1); Q=ccw(P); ROW=((6.5,2.7),(10.5,2.7),(14.5,2.7)); GATES=((-32.4,-15.1),(15.1,32.4))
    def fan(x,y,r,c):      # a shell cut in stone
        m.col(c); V=[(x,y,.02)]+[(x+math.sin(t)*r*(1 if k%2 else .84),y+math.cos(t)*r*(1 if k%2 else .84),.16 if k%2 else .06) for k,t in enumerate(np.linspace(-math.pi/2,math.pi/2,11))]; m.mesh(V,[(0,k+2,k+1) for k in range(10)])
    def pier(x,y0,y1,w=1.25):
        m.surf('ashlar',CV,1.6); m.slab(x-w/2,x+w/2,y0,y1,0,.24); m.slab(x-w/2-.12,x+w/2+.12,y1-.5,y1,0,.34); m.slab(x-w/2-.1,x+w/2+.1,y0,y0+.4,0,.32) if y0>1 else None
        m.col(0xd8c69e); [m.slab(x+q*.33-.07,x+q*.33+.07,y0+.9,y1-1.,.235,.25) for q in(-1,0,1)]
    for i in range(4):
        L_=edge(m,P,i); a,b=np.array(Q[i]),np.array(Q[(i+1)%4]); md=(a+b)/2; side='f' if md[1]>1 else 'b' if md[1]<-1 else 'l' if md[0]<0 else 'r'; nb=round(L_/7.65); bw=L_/nb; X=[-L_/2+(k+.5)*bw for k in range(nb)]
        gate=(lambda x: any(g0-1.<x<g1+1. for g0,g1 in GATES)) if side=='f' else (lambda x: False); hs=[]; shows=[]; arch_=side=='l'
        for k,x in enumerate(X):
            mid=arch_ and abs(x)<bw*.8
            if side!='b' and not gate(x) and not mid and not(side=='l' and x<-4): shows.append(x)
            for r,(y,h) in enumerate(ROW):
                if gate(x) and y<9.96: continue
                if arch_ and abs(x)<9.4: continue
                for q in ((-1,1) if side!='b' else (0,)): hs.append(dict(p=arch(x+q*1.42,y,1.7 if side!='b' else 2.2,h,0),d=.32,fill='glass',room=(OFFICE if r else SHOP,y-.7),frame=FR,bars=(2,2),rev=0xd8c69e))
        if side=='f': O=[(-L_/2,Y)]+sum([[(g0,Y),(g0,9.95),(g1,9.95),(g1,Y)] for g0,g1 in GATES],[])+[(L_/2,Y),(L_/2,H),(-L_/2,H)]
        else: O=[(-L_/2,Y),(L_/2,Y),(L_/2,H),(-L_/2,H)]
        if lt:
            m.col(LS,layer='windows'); m.ao=.4; [m.quad((x0,y0,0),(x1,y0,0),(x1,y1,0),(x0,y1,0),uv=((x0/3.8,0),(x1/3.8,0),(x1/3.8,n_),(x0/3.8,n_))) for x0,x1,y0,y1,n_ in ([(-L_/2,-32.4,5,18,3),(-15.1,15.1,5,18,3),(32.4,L_/2,5,18,3),(-32.4,-15.1,9.95,18,2),(15.1,32.4,9.95,18,2)] if side=='f' else [(-L_/2,L_/2,5,18,3)])]; m.col(0x3a3a3a); [m.quad((x0,Y,0),(x1,Y,0),(x1,5,0),(x0,5,0)) for x0,x1 in ([(-L_/2,-32.4),(-15.1,15.1),(32.4,L_/2)] if side=='f' else [(-L_/2,L_/2)])]; m.col(CV); m.quad((-L_/2,18,0),(L_/2,18,0),(L_/2,H,0),(-L_/2,H,0))
        else:
            holes=[h for h in hs]; [holes.append(dict(p=arch(x,.45,bw-1.6,3.5,0),d=.35,fill=None,rev=BZ)) for x in shows]
            if arch_: holes.append(dict(p=arch(.6,4.6,8.6,12.6,4.3,n=14),d=1.0,fill='glass',room=(HALL,4.4),frame=BZ,bars=(6,7),rev=CV)); holes.append(dict(p=arch(-6.86,Y+.02,1.7,2.55-Y,0),d=.36,fill=None,rev=0xb8a888,open=1))
            if side=='b': [holes.append(dict(p=arch(x,.9 if abs(x+34.24)>.1 else Y+.02,3.4,3.3 if abs(x+34.24)>.1 else 4.2-Y,0),d=.36,fill=None,rev=0xb8a888,open=1)) for x in(-34.24,-11.41,11.41,34.24)]
            big(m,'ashlar',LS,1.4)
            if side!='f': wall(m,O,holes)
            else:
                for x0,x1,y0,y1 in((-L_/2,-32.4,Y,9.95),(-15.1,15.1,Y,9.95),(32.4,L_/2,Y,9.95),(-L_/2,L_/2,9.95,H)): wall(m,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],[h for h in holes if x0<h['p'][0][0]<x1 and y0<=h['p'][0][1]<y1])
            if side=='f': m.surf('ashlar',0xd8c69e); [m.quad(*q) for g0,g1 in GATES for q in (((g0,Y,-.4),(g0,Y,0),(g0,9.95,0),(g0,9.95,-.4)),((g1,Y,0),(g1,Y,-.4),(g1,9.95,-.4),(g1,9.95,0)),((g0,9.95,0),(g1,9.95,0),(g1,9.95,-.4),(g0,9.95,-.4)))]
            for x in shows:      # show windows
                w=bw-1.6; [pane(m,x-w/2+j*w/3,x-w/2+(j+1)*w/3,.45,3.95,-.35,SHOP,-.1) for j in range(3)]; m.col(BZ); [m.slab(x-w/2+j*w/3-.05,x-w/2+j*w/3+.05,.45,3.95,-.35,-.22) for j in range(4)]; m.slab(x-w/2,x+w/2,3.05,3.15,-.34,-.24); m.col(BG); m.slab(x-w/2-.3,x+w/2+.3,Y,.45,0,.10); m.col(CV); m.slab(x-w/2-.2,x+w/2+.2,4.35,4.62,-.1,1.7,.02); m.col(BZ); m.slab(x-w/2-.22,x+w/2+.22,4.40,4.56,1.66,1.74); m.col(0xffe2ac,NIGHT); [m.box((.3,.03,.3),(x+q*w*.3,4.345,.9)) for q in(-1,0,1)]
            Xp=[-L_/2+k*bw for k in range(nb+1)]; Xp[0]+=.64; Xp[-1]-=.64
            for x in Xp:
                if arch_ and abs(x)<8.6: continue
                g=gate(x) and side=='f' and any(g0-.7<x<g1+.7 for g0,g1 in GATES); pier(x,9.96 if g else 5.1,18.2)
            for h in hs:      # colored tiles under every window
                x0,x1=h['p'][0][0],h['p'][1][0]; y=h['p'][0][1]; k=int(abs(x0*7+y))%3; m.col(CV); m.slab(x0-.12,x1+.12,y-.16,y,0,.14); m.col(TL[k]); m.slab(x0+.12,x1-.12,y-1.05,y-.3,0,.05); m.col(CV); m.push((0,0,.04)); m.mesh(*_star(.27,((x0+x1)/2,y-.68,0))) if side!='b' else None; m.pop()
            m.surf('ashlar',CV,1.6); m.slab(-L_/2,L_/2,18.2,18.7,0,.4); m.slab(-L_/2,L_/2,4.75,5.1,0,.16) if side!='f' else [m.slab(x0,x1,4.75,5.1,0,.16) for x0,x1 in((-L_/2,-32.4),(-15.1,15.1),(32.4,L_/2))]
            if side!='b': [fan(-L_/2+(j+.5)*L_/(2*nb),19.0,.92,(0xf0dcae,0xe2c68e)[j%2]) for j in range(2*nb) if not(arch_ and abs(-L_/2+(j+.5)*L_/(2*nb))<7.4)]
            if arch_:      # the arch toward the plaza
                m.surf('ashlar',CV,1.5); trim(m,arch(.6,4.6,8.6,12.6,4.3,n=14),1.25,.34,0,True); m.col(0xc98a34); trim(m,arch(.6,4.6,8.6,12.6,4.3,n=14),.22,.44,0,True); m.surf('ashlar',CV,1.5); [m.slab(.6+q*6.6-.75,.6+q*6.6+.75,4.6,17.2,0,.6) for q in(-1,1)]; [m.slab(.6+q*6.6-.95,.6+q*6.6+.95,17.2,17.8,0,.8) for q in(-1,1)]; m.slab(-7.,8.2,4.0,4.6,0,.7); [fan(.6+q*6.6,17.9,.85,0xe2c68e) for q in(-1,1)]
                m.col(BG); m.slab(-5.2,6.4,Y,.45,0,.12); [ (pane(m,x-1.7,x+1.7,.5,3.5,.02,SHOP,-.1),m.col(BZ),[m.slab(x+q*1.7-.06,x+q*1.7+.06,.45,3.6,0,.12) for q in(-1,1)],m.slab(x-1.8,x+1.8,3.5,3.62,0,.12)) for x in(-3.2,.6,4.4)]; m.col(CV); m.slab(-5.4,6.6,3.62,3.98,0,1.9,.02); m.col(0xffe2ac,NIGHT); [m.box((.3,.03,.3),(x,3.6,1.1)) for x in(-3.2,.6,4.4)]
        # the parapet, stepped over the arch
        m.surf('ashlar',CV,1.6); m.slab(-L_/2,L_/2,H,H+.9,-.4,.12); m.slab(-L_/2,L_/2,H+.9,H+1.1,-.5,.24)
        if arch_: m.surf('ashlar',LS,1.4); m.slab(-7.8,9.,H,H+2.8,-.7,.3); m.slab(-4.4,5.6,H+2.8,H+4.3,-.7,.3); m.surf('ashlar',CV); m.slab(-8.,9.2,H+2.8,H+3.05,-.8,.42); m.slab(-4.6,5.8,H+4.3,H+4.6,-.8,.42); m.push((.6,0,.31)); m.col(0xc98a34); m.mesh(*_star(1.5,(0,H+1.7,0))); m.pop()
        if not lt: m.surf('ashlar',CV); [m.lathe([(.26,H+1.1),(.34,H+1.35),(.2,H+1.6),(.34,H+2.),(.04,H+2.7)],8,(x,0,-.15)) for x in np.linspace(-L_/2+.6,L_/2-.6,nb+1) if not(arch_ and -8.4<x<9.6)]
        if arch_:      # the blade sign at the corner and the letters on the roof
            m.push((14.6,0,.3)); m.col(0x1f4a52); m.slab(-.2,.2,6.4,17.6,.1,2.2,.05); m.col(0xd8a24a); [m.slab(-.26,.26,y,y+.16,.05,2.26) for y in(6.3,17.5)]
            if not lt: [within(m,(q*.215,0,1.15),(0,q*math.pi/2,0),lambda: [(m.col((0xff6a4a,0xffe08a)[j%2],SIGN),say(m,ch,(0,15.6-j*1.95,.02),1.55,'block')) for j,ch in enumerate('SHOPS')]) for q in(-1,1)]
            m.pop(); m.push((-1.2,0,-5.)); m.col(0x4a4f54); [m.slab(x-.08,x+.08,H-.2,H+13.8,-.08,.08) for x in np.linspace(-13.5,13.5,7)]; [m.slab(-14,14,y-.06,y+.06,-.06,.06) for y in(H+7.4,H+10.,H+13.6)]; [m.tube([(x,H+12.4,-.1),(x,H-.2,-5.2)],.07,4) for x in np.linspace(-13.5,13.5,7)] if not lt else None
            if not lt: m.col(0xff5a3c,SIGN); say(m,'ALAMO PLAZA',(0,H+11.8,.12),2.6,'block',max=27); m.col(0xffe6a8,SIGN); say(m,'DEPARTMENT STORE',(0,H+8.7,.12),1.7,'block',max=26); m.push((0,0,-.12),(0,math.pi,0)); m.col(0x5a5f64); m.pop(); lamp(m,0,H+9,4,0xff9a78,20,.8)
            else: m.col(0xc85a40,SIGN); m.slab(-12,12,H+10.7,H+12.9,.0,.1); m.col(0xe0cc98,SIGN); m.slab(-11,11,H+8.,H+9.4,.0,.1)
            m.pop(); lamp(m,.6,3.4,2.4,0xffe2ac,12,1.1); lamp(m,10.4,3.8,2.4,0xffe2ac,10,.9)
        m.pop()
    m.surf('flatroof',0xb9ac92); lid(m,off(ccw(P),-.4),H+.1)
    if not lt: [prop(m,'kit_rtu_l',x,z,0,1.,H+.1) for x in(-20,0,20,34) for z in(-7,6)]; m.surf('stucco',0xd8c8a4); [m.box((6,3.2,5),(x,H+1.7,-9)) for x in(-8,28)]
    finish(m,reach=2.4,floor=None)
def _star(r,at=(0,0,0)): V=[(at[0]+math.sin(TAU*k/10)*(r if k%2==0 else r*.42),at[1]+math.cos(TAU*k/10)*(r if k%2==0 else r*.42),at[2]+.02) for k in range(10)]; V.append((at[0],at[1],at[2]+.12)); return V,[(10,(k+1)%10,k) for k in range(10)]
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
