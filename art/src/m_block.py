# m_block.py [ids]: the ordinary houses of downtown, dressed by style (skins). outlines.json (quick/outlines.mjs) has the outline, the door and the street sides of each; HOUSES says what each one is.
# Styles: comm (brick or stone blocks of 1880 to 1915 with shops below), loft (warehouses with steel windows), deco (stone piers of the twenties), modern (stucco with balconies), glass, ribbon (concrete of the seventies), rib (a tall one with ribs)
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]+'/lib')
from m_land3 import *
from m_land3 import rowwall,shopfront
from m_land7 import high,cornice,canopy,blade,iron,tiles
from m_land2 import awn
import random,json,os
D=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/outlines.json'))
WORDS=['CAFE','BOOKS','TACOS','GIFTS','JEWELRY','HATS & BOOTS','PHARMACY','BARBER','FLOWERS','MUSIC','ICE CREAM','SHOES','PRINTS','TAILOR','DELI','TOYS','OPTICIAN','ART','COFFEE','BAKERY','JOYERÍA','FLORES','PALETAS','CIGARS','CAMERAS','LUGGAGE','RECORDS','WINE','TEA ROOM','CANDY','LEATHER','MAPS']
AWN=[(0x9c2f2a,0xf0e6d0),(0x2f5a44,0xf0e6d0),(0x2f4f7a,0xf0e6d0),(0xc8862c,0xf4ecd8),(0x6a2f4a,0xf0e6d0),(0x3a3f46,0xd8d0c0)]; WD=[0x2f4a40,0x5a2a24,0x24364a,0x4a3826,0x3a3a38,0x6a4a2a,0x1f3a34]
def words(R,n): w=WORDS[:]; R.shuffle(w); return w[:n]
SHUT={67,113,116,145,193,233,291,303,318,333,341,349,358}; NOW=[0]      # parking garages in the city's records: no rooms and no doors of their own behind the opening, so the pair of doors is drawn, shut
def door(m,c,h=3.0,rev=0xd8ccb0):
    m_=c; real_door(m,0.,0.,top=h,c=m_); door_at(m,0.,.1,2.,2.3,0,'open')
    if NOW[0] in SHUT:
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*1.02)); m.col(0x3f6078); m.slab(x0,x1,.02,2.32,-.115,-.065); m.col(0x2b4258); [m.slab(x0+.11,x1-.11,y0,y1,-.07,-.058) for y0,y1 in((.16,1.02),(1.14,2.2))]; m.col(0xc8ccd0); m.slab(min(s*.07,s*.10),max(s*.07,s*.10),.95,1.35,-.065,-.02)
def shops(m,L_,h,ed,R,pier,pl,W):      # the ground floor: shops between piers, the house door in the middle of its own side
    lt=LITE[0]; U=[]
    if ed:
        a,b=-2.1,2.1; n=max(1,round((L_/2-2.1)/8.)); U+=[(-L_/2+(L_/2-2.1)*k/n,-L_/2+(L_/2-2.1)*(k+1)/n) for k in range(n)]+[(2.1+(L_/2-2.1)*k/n,2.1+(L_/2-2.1)*(k+1)/n) for k in range(n)] if L_>7 else []
        if L_<=7: a,b=-L_/2,L_/2
        big(m,pl,pier); wall(m,[(a,0),(b,0),(b,h),(a,h)],[dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=pier,open=1)]); 
        if not lt: door(m,R.choice(WD)); lamp(m,0,3.3,1.,0xffd890,10,1.); m.col(0xffe2ac,NIGHT); m.ball(.13,(0,3.3,.35),6,4)
    else: n=max(1,round(L_/8.5)); U=[(-L_/2+L_*k/n,-L_/2+L_*(k+1)/n) for k in range(n)]
    for x0,x1 in U:
        if x1-x0<1.6: big(m,pl,pier); m.quad((x0,0,0),(x1,0,0),(x1,h,0),(x0,h,0)); continue
        p=.32; big(m,pl,pier); m.slab(x0,x0+p,0,h,-.3,.10); m.slab(x1-p,x1,0,h,-.3,.10); w=W.pop() if W and x1-x0>4 else None; shopfront(m,x0+p,x1-p,h,R.choice(WD),w,0xf4e6c0,R.choice(AWN) if R.random()<.7 else None,R.randrange(4),SHOP if R.random()<.75 else HALL)
def arcade(m,L_,h,ed,R,layer,wc,rev,fr=0x3a3632,bay=3.8,rise=1):      # tall arched windows between piers of stone
    lt=LITE[0]; nb=max(1,round(L_/bay)); nb+=(nb+1)%2 if ed else 0; w=L_/nb; hs=[]
    for k in range(nb):
        x=-L_/2+(k+.5)*w
        if ed and abs(x)<w*.5+.2: continue
        ww=w-1.1
        if ww>.8: hs.append(dict(p=arch(x,.5,ww,h-1.2,ww/2 if rise==1 else rise),d=.38,fill='glass',room=(SHOP if R.random()<.5 else HALL,0.),frame=fr,bars=(2,2),rev=rev))
    if ed: hs.append(dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=rev,open=1))
    big(m,layer,wc); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs)
    if not lt: m.surf('concrete',rev); [trim(m,q['p'],.18,.08) for q in hs if q['fill']]; m.slab(-L_/2-.02,L_/2+.02,h-.3,h+.1,-.05,.26)
    if ed and not lt: door(m,R.choice(WD)); lamp(m,0,3.4,1.,0xffd890,10,1.)
def lobby(m,L_,h,ed,R,layer,wc,met=0x4a4e52,bay=4.2):      # panes from floor to ceiling between piers
    lt=LITE[0]; nb=max(1,round(L_/bay)); nb+=(nb+1)%2 if ed else 0; w=L_/nb; hs=[dict(p=arch(-L_/2+(k+.5)*w,.15,w-.7,h-.9,0),d=.45,fill='glass',room=(HALL,0.),frame=met,bars=(3,2),rev=wc) for k in range(nb) if not(ed and abs(-L_/2+(k+.5)*w)<w*.5+.1) and w>1.4]+([dict(p=arch(0,0,2.7,3.0,0),d=.16,fill=None,rev=wc,open=1)] if ed else []); big(m,layer,wc); wall(m,[(-L_/2,0),(L_/2,0),(L_/2,h),(-L_/2,h)],hs)
    if ed: canopy(m,0,6.,3.25,2.4,met); door(m,met) if not lt else None
def back(m,L_,y0,y1,fh,R,layer,wc,rev,u,fr): nb=max(1,round(L_/4.6)); n=max(1,round((y1-y0)/fh)); f=(y1-y0)/n; high(m,L_,y0,y1,nb,[(y0+1.1+k*f,1.05,1.5,0,OFFICE if k==0 else HOME) for k in range(n)],layer,wc,fr,rev,rev,u,tr=False) if L_>2.6 else (big(m,layer,wc),m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,y1,0),(-L_/2,y1,0),uv=((0,0),(L_/2.4,0),(L_/2.4,(y1-y0)/2.4),(0,(y1-y0)/2.4))))
def grid_glass(m,L_,y0,y1,fh,kind,met,spand,bay=1.6,rail=.95,d=.0):      # a wall of glass: rooms behind, a band at every floor, thin posts
    lt=LITE[0]; n=max(1,round((y1-y0)/fh)); f=(y1-y0)/n
    if lt: m.col(0x5f7482,layer='windows'); nb=max(1,round(L_/3.2)); m.quad((-L_/2,y0,0),(L_/2,y0,0),(L_/2,y1,0),(-L_/2,y1,0),uv=((0,0),(nb,0),(nb,n),(0,n))); return
    k_=max(1,round(L_/7.5)); w=L_/k_
    for k in range(n):
        y=y0+k*f; m.col(spand); m.slab(-L_/2,L_/2,y,y+rail,-.12,.05)
        for j in range(k_): pane(m,-L_/2+j*w,-L_/2+(j+1)*w,y+rail,y+f,0.,kind,y)
    m.col(met); q=max(1,round(L_/bay)); [m.slab(x-.035,x+.035,y0,y1,0,.13) for x in np.linspace(-L_/2+.04,L_/2-.04,q+1)]; m.slab(-L_/2,L_/2,y1-.1,y1+.06,0,.14)
def balcony(m,x,y,c,w=1.35,d=1.15):      # a slab and a pane of green glass, twelve triangles
    m.surf('concrete',c); m.quad((x-w,y,d),(x+w,y,d),(x+w,y,0),(x-w,y,0)); m.quad((x-w,y-.16,0),(x+w,y-.16,0),(x+w,y-.16,d),(x-w,y-.16,d)); m.quad((x-w,y-.16,d),(x+w,y-.16,d),(x+w,y,d),(x-w,y,d)); m.quad((x+w,y-.16,d),(x+w,y-.16,0),(x+w,y,0),(x+w,y,d)); m.quad((x-w,y-.16,0),(x-w,y-.16,d),(x-w,y,d),(x-w,y,0)); m.col(0x9cb8b4); m.quad((x-w+.03,y+.03,d-.05),(x+w-.03,y+.03,d-.05),(x+w-.03,y+1.0,d-.05),(x-w+.03,y+1.0,d-.05)); m.quad((x+w-.03,y+.03,d-.06),(x-w+.03,y+.03,d-.06),(x-w+.03,y+1.0,d-.06),(x+w-.03,y+1.0,d-.06))
L={}
SKIP={203,206,266,311,262,312,227,230,356,329,330,331,325,343,267,285,296,315}      # these have a model of their own
def house(i,style,H=None,c=None,seed=None,g=None,top=None,sign=None,fh=3.55):
    d=D[str(i)]; O=[tuple(p) for p in d['O']]; H=H or max(d['H'],8.3); seed=seed or i
    def f():
        NOW[0]=i
        m=Land(f'bld_dt{i}'); lt=LITE[0]; R=random.Random(seed); Q=ccw(O); E=[((O[k][0]+O[(k+1)%len(O)][0])/2,(O[k][1]+O[(k+1)%len(O)][1])/2,d['st'][k],d['wt'][k],k==d['front']) for k in range(len(O))]; W=words(R,14); BR=c or R.choice((0xb5694a,0xa85a42,0xc08a62,0xd8c8a0,0xc9a878,0x9c5440,0xe0d4b8)); stone=(BR>>16&255)-(BR&255)<70 and (BR>>16&255)>190; layer='ashlar' if stone else 'brick'; TC=R.choice((0xeadfc4,0xe0d2ae,0xf0e8d4,0xd8c8a4)); FR=R.choice(WD); gh=4.6 if H>10 else 4.2; A=abs(sum(Q[k][0]*Q[(k+1)%len(Q)][1]-Q[(k+1)%len(Q)][0]*Q[k][1] for k in range(len(Q)))/2)
        m.surf('ashlar' if style in('comm','loft','deco') else 'concrete',0xb8ac94); walls(m,O,-5.,.04)
        for k in range(len(Q)):
            L_=edge(m,O,k); md=((Q[k][0]+Q[(k+1)%len(Q)][0])/2,(Q[k][1]+Q[(k+1)%len(Q)][1])/2); e=min(E,key=lambda q: math.dist(q[:2],md)); ed=e[4]; st=(e[2] or ed) and L_>2.2; rv=e[3] and L_>2.2; WC=stains(BR,.07,.3,seed+k,.05); u=k*7+seed
            if style=='comm':
                n=max(1,round((H-gh-.9)/fh)); f_=(H-gh-.9)/n; rise=[1,.3,.3,0][seed%4]
                if st or rv:
                    if st: shops(m,L_,gh,ed,R,TC if seed%3 else BR,'ashlar' if seed%3 else layer,W)
                    else: arcade(m,L_,gh,ed,R,'ashlar',TC,TC,FR,3.6)
                    nb=max(1,round(L_/(2.9+.25*(seed%3)))); rows=[(gh+.75+q*f_,1.15,min(2.2,f_-1.2),(rise if q==n-1 or rise!=1 else .3) if rise else 0,HOME) for q in range(n)]; (rowwall if n<4 or lt else high)(m,L_,gh,H-.9,nb,rows,layer,WC,FR,TC,TC,u,**(dict(trims=2 if n<3 else 1,bars=(2,2),d=.32) if n<4 or lt else dict(tr=True)))
                    if not lt and seed%2: m.surf('concrete',TC); [m.slab(-L_/2+q*L_/nb-.2,-L_/2+q*L_/nb+.2,gh,H-.9,0,.14) for q in range(0,nb+1,3)]
                    if rv and not lt: [iron(m,-L_/2+(q+.5)*L_/nb,gh+.35,1.9,.8) for q in range(0,nb,2)]
                    cornice(m,L_,H,TC if seed%5 else 0x5a7a6c,.75,.9); big(m,layer,BR); m.slab(-L_/2,L_/2,H+.1,H+.8,-.3,-.02)
                    if ed and L_>9: m.surf('concrete',TC); w=min(3.2,L_*.18); m.slab(-w,w,H+.1,H+1.3,-.4,.06); wedge(m,0,H+1.3,w*2+.3,.9,.4,-.3); (m.col(0x4a3a28),say(m,str(1882+seed%31),(0,H+.68,.08),.62,'slab')) if not lt else None
                else: back(m,L_,0,H-.5,fh+.4,R,layer,WC,TC,u,FR); m.surf('concrete',TC); m.slab(-L_/2,L_/2,H-.55,H-.25,-.3,.08)
            elif style=='loft':
                n=max(1,round((H-gh-.6)/fh)); f_=(H-gh-.6)/n; nb=max(1,round(L_/4.8)); w=L_/nb
                if st or rv:
                    if st: shops(m,L_,gh,ed,R,BR,layer,W)
                    else: arcade(m,L_,gh,ed,R,layer,BR,TC,FR,4.8,.6)
                    rowwall(m,L_,gh,H-.6,nb,[(gh+.9+q*f_,w-1.3,f_-1.5,.25,OFFICE) for q in range(n)],layer,WC,0x3a4642,TC,TC,u,trims=1,bars=(4,3) if n<4 else (3,2),d=.3); big(m,layer,BR)
                    if not lt: [m.slab(-L_/2+q*w-.35,-L_/2+q*w+.35,0 if not st else gh,H,0,.18) for q in range(nb+1)]
                    m.surf('concrete',TC); m.slab(-L_/2-.03,L_/2+.03,H-.66,H-.25,-.35,.06); m.slab(-L_/2-.03,L_/2+.03,H-.25,H+.15,-.35,.28); big(m,layer,BR); m.slab(-L_/2,L_/2,H+.15,H+.95,-.3,0)
                else: back(m,L_,0,H-.3,fh+.4,R,layer,WC,TC,u,FR); m.surf('concrete',TC); m.slab(-L_/2,L_/2,H-.35,H,-.3,.06)
            elif style=='deco':
                n=max(1,round((H-gh-1.8)/fh)); f_=(H-gh-1.8)/n; nb=max(1,round(L_/3.4)); w=L_/nb; SP=0x6a5a48 if seed%2 else 0x3f5a58
                if st or rv:
                    arcade(m,L_,gh,ed,R,'ashlar',TC,TC,FR,3.4,0); high(m,L_,gh,H-1.8,nb,[(gh+.95+q*f_,1.5,f_-1.35,0,OFFICE) for q in range(n)],'ashlar',stains(SP,.06,.3,u,0.),FR,SP,SP,u,tr=False,d=.12)
                    if not lt:
                        m.surf('ashlar',BR if stone else TC); [m.slab(max(-L_/2,-L_/2+q*w-.42),min(L_/2,-L_/2+q*w+.42),gh,H-1.2+(.7 if q%2==0 else 0),0,.42) for q in range(nb+1)]
                        m.surf('concrete',TC); [m.slab(-L_/2+(q+.5)*w-.5,-L_/2+(q+.5)*w+.5,gh+q2*f_-.2,gh+q2*f_+.55,.0,.10) for q in range(nb) for q2 in range(1,n)] if n<9 else None
                    m.surf('ashlar',BR if stone else TC); m.slab(-L_/2,L_/2,H-1.8,H,-.4,.12); m.slab(-L_/2*.6,L_/2*.6,H,H+.8,-.4,.06); m.surf('concrete',TC); m.slab(-L_/2-.02,L_/2+.02,H-1.75,H-1.45,.1,.28)
                    if not lt: [ (m.push((x,H-.85,.13)),m.mesh([(-.42,0,0),(0,-.42,0),(.42,0,0),(0,.42,0),(0,0,.16)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]),m.pop()) for x in np.linspace(-L_/2+w/2,L_/2-w/2,nb)]
                    if ed: canopy(m,0,5.6,3.3,2.2,0x4a3a26)
                else: back(m,L_,0,H-.3,fh+.2,R,'brick',stains(0xc4a882,.07,.3,u,.05),TC,u,FR); m.surf('concrete',TC); m.slab(-L_/2,L_/2,H-.35,H,-.3,.06)
            elif style=='modern':
                n=max(1,round((H-gh-.7)/3.2)); f_=(H-gh-.7)/n; nb=max(1,round(L_/4.1)); w=L_/nb
                if st or rv or L_>14:
                    (arcade(m,L_,gh,ed,R,'stucco',BR,TC,FR,4.1) if seed%2 else lobby(m,L_,gh,ed,R,'limestone',TC)) if st or rv else back(m,L_,0,gh,gh,R,'stucco',BR,TC,u,FR); high(m,L_,gh,H-.7,nb,[(gh+.12+q*f_,1.9,2.2,0,HOME) for q in range(n)],'stucco',stains(BR,.05,.3,u,0.),0x4a4e52,TC,TC,u,tr=False)
                    if not lt and (st or rv):
                        for q in range(nb):
                            for q2 in range(n):
                                if (q+q2*(seed%2))%2==0: x=-L_/2+(q+.5)*w; y=gh+.12+q2*f_; balcony(m,x,y,TC)
                    m.surf('stucco',TC); m.slab(-L_/2-.05,L_/2+.05,H-.7,H+.15,-.3,.35)
                else: back(m,L_,0,H-.3,fh,R,'stucco',stains(BR,.05,.3,u,0.),TC,u,FR); m.surf('stucco',TC); m.slab(-L_/2-.05,L_/2+.05,H-.35,H+.1,-.3,.12)
            elif style=='ribbon':
                n=max(1,round((H-gh)/fh)); f_=(H-gh)/n; CN=BR
                lobby(m,L_,gh,ed,R,'concrete',CN) if st or rv else back(m,L_,0,gh,gh,R,'concrete',CN,TC,u,FR)
                if lt: rowwall(m,L_,gh,H,max(1,round(L_/3)),[(0,1,1,0,OFFICE)]*n,'concrete',CN,FR,TC,TC,u)
                else:
                    k_=max(1,round(L_/7.5)); w=L_/k_
                    for q in range(n):
                        y=gh+q*f_; big(m,'concrete',stains(CN,.05,.3,u+q,0.)); m.slab(-L_/2-.02,L_/2+.02,y,y+1.35,-.25,.22); [pane(m,-L_/2+j*w,-L_/2+(j+1)*w,y+1.35,y+f_,-.05,OFFICE,y) for j in range(k_)]; m.col(0x3a3e42); [m.slab(x-.04,x+.04,y+1.35,y+f_,-.05,.06) for x in np.linspace(-L_/2+.05,L_/2-.05,max(2,round(L_/2.4)+1))]
                big(m,'concrete',CN); m.slab(-L_/2-.02,L_/2+.02,H,H+1.2,-.3,.24)
            elif style=='rib':
                n=max(1,round((H-gh-2.)/3.8)); f_=(H-gh-2.)/n; lobby(m,L_,gh+.0,ed,R,'limestone',TC) if st or ed else back(m,L_,0,gh,gh,R,'limestone',TC,TC,u,FR); grid_glass(m,L_,gh,H-2.,3.8,OFFICE,0x3a3e42,0x4a4640,3.2,1.2); m.surf('limestone',TC)
                if not lt: [m.slab(x-.32,x+.32,gh,H-2.,0,.75) for x in np.linspace(-L_/2+.33,L_/2-.33,max(2,round(L_/3.2)+1))]
                m.slab(-L_/2-.03,L_/2+.03,H-2.,H,-.4,.8)
            else:      # glass
                lobby(m,L_,gh,ed,R,'limestone',TC) if st or rv or ed else back(m,L_,0,gh,gh,R,'limestone',TC,TC,u,FR); grid_glass(m,L_,gh,H-.4,3.7,OFFICE,0x8a9298,BR if (BR&255)>90 else 0x4a5a62,1.7,.9); m.col(0x9aa2a8); m.slab(-L_/2-.03,L_/2+.03,H-.4,H+.3,-.3,.2)
            if sign and ed and not lt: sign(m,L_,H,gh)
            m.pop()
        m.surf('flatroof',R.choice((0xb8ae9a,0xc8c0b0,0xa8a090))); lid(m,O,H-.35)
        if not lt:      # things on the roof
            cx,cz=np.mean(Q,0); G_=[]; pg=Polygon(Q).buffer(-3.2)
            for a in np.arange(min(p[0] for p in Q)+4,max(p[0] for p in Q),9.):
                for b in np.arange(min(p[1] for p in Q)+4,max(p[1] for p in Q),9.):
                    if not pg.is_empty and pg.contains(Point(a,b)): G_.append((a,b))
            R.shuffle(G_); [prop(m,'kit_rtu_s',float(a),float(b),0,1.,H-.35) for a,b in G_[:min(4,max(1,int(A/600)))]]
            if A>700 and len(G_)>5: a,b=G_[5]; big(m,layer if style in('comm','loft') else 'stucco',BR); m.push((float(a),H-.35,float(b))); m.slab(-2.6,2.6,0,2.9,-2.,2.); m.pop()
            if style in('loft','comm') and seed%7==3 and G_: a,b=G_[-1]; m.push((float(a),H-.35,float(b))); m.col(0x4a4038); [m.cyl(.09,2.6,(x,0,z),n=5) for x in(-1.1,1.1) for z in(-1.1,1.1)]; m.surf('planks',0x8a6a48); m.lathe([(1.6,2.6),(1.6,5.4),(.05,6.6)],12,(0,0,0),caps=False); m.pop()      # a water tank
        finish(m,reach=2.,rays=24)
    L[str(i)]=f
from shapely.geometry import Polygon,Point
# ---- what each house is. Heights from what is known of the real ones; the rest as tall as the city has them
def vert(word,c=0xffd08a): return lambda m,L_,H,gh: blade(m,-L_/2+1.,gh+2.,min(H-2.,gh+2.+1.35*len(word)),.12,word,c)
for i,s,*a in [(218,'deco',30.,0xe6dcc6),(216,'comm',17.5,0xc08a62),(217,'comm',14.,0xa85a42),(215,'comm',30.,0xb5694a),(231,'comm',9.5,0xd8c8a0),(232,'modern',26.,0xd8c4a0),(233,'comm',9.,0xc9a878),(229,'deco',15.,0xe0d4b8),(226,'loft',19.,0xb07050),(211,'comm',16.5,0xb5694a),(212,'deco',30.,0xe4d8bc),(213,'comm',27.,0xc08a62),(205,'loft',27.,0xa86a4a),(214,'comm',14.,0xd0b890),(207,'comm',15.5,0x9c5440),
    (245,'loft',15.5,0xb5694a),(246,'comm',9.,0x9c5440),(247,'loft',19.,0xc08a62),(248,'modern',52.,0xd8c09a),(273,'comm',9.2,0xd8c8a0),(274,'loft',9.,0xa8664a),(294,'comm',12.6,0xd4c096),(304,'comm',12.4,0xc8a880),(303,'comm',13.,0xb5694a),(313,'comm',9.5,0xd8c8a0),(310,'modern',48.,0xd8bc94),(324,'loft',16.5,0xb07050),(338,'loft',44.,0xb88a64),
    (259,'comm',30.,0xc8a27a),(270,'comm',8.6,0xd8c8a0),(272,'comm',8.8,0xb5694a),(261,'deco',17.,0xe0d4b8),(260,'loft',27.4,0xb88060),(242,'modern',24.,0xe0cca8),(278,'comm',15.5,0xd8c8a0),(280,'loft',27.,0xa85a42),(281,'comm',17.,0xb5694a),(291,'glass',28.,0x5a7a88),(292,'comm',12.,0x9c5440),(293,'comm',14.,0xd0b890),(301,'deco',19.4,0xe6dcc6),(302,'loft',17.,0xb5694a),(305,'ribbon',19.4,0xd0c8b4),(314,'comm',12.5,0xc9a878),(282,'comm',8.6,0xb5694a),(275,'comm',8.4,0xd8c8a0),
    (149,'ribbon',31.,0xd8d0bc),(150,'glass',37.,0x4f7282),(151,'rib',46.,0xe0d8c4),(185,'ribbon',19.4,0xc8c0ac),(186,'glass',26.8,0x5a7a88),(191,'deco',19.4,0xe0d4b8),(201,'modern',33.,0xd8b890),(202,'glass',34.,0x4f7282),(210,'modern',44.,0xd0bc98),(223,'rib',88.,0xe4dcc8),(224,'deco',36.,0xe6dcc6),(239,'ribbon',19.4,0xd8d0bc),(240,'glass',26.8,0x5a7a88),(241,'modern',30.,0xdcc4a0),(257,'comm',16.5,0xb5694a),(258,'modern',35.,0xd8d0c4),
    (290,'comm',15.,0xc08a62),(300,'ribbon',19.4,0xdcd2ba),(309,'loft',14.5,0xb07050),(319,'rib',34.,0xe0d8c4),(320,'glass',22.,0x5a7a88),(321,'comm',14.,0xd8c8a0),(322,'loft',15.,0xa8664a),(193,'comm',8.8,0xc9a878),(194,'deco',21.,0xe0d4b8),(204,'loft',18.,0xb07050),(284,'ribbon',17.,0xc8b898)]:
    house(i,s,*a)
# ---- all the others in outlines.json: what they are comes from how tall and how large they are, the same every time. Some by hand:
HAND={198:('rib',34.,0xe6d8bc),179:('ribbon',28.,0xd8ccb4),84:('ribbon',26.,0xd8c8a8),209:('glass',37.,0x4f7282),237:('rib',58.,0xdcd0b8),327:('ribbon',27.,0xd0c4ac),289:('ribbon',27.,0xc8b898),299:('ribbon',27.,0xc8b898),298:('glass',30.,0x5a7a88),238:('deco',23.,0xd8c8a0),350:('modern',33.,0xd8bc94),116:('ribbon',22.,0xd8d0bc),156:('modern',60.,0xe0cca8),208:('modern',28.,0xd8bc94),219:('modern',23.,0xe0d0b0),220:('modern',20.,0xd8c4a0),236:('modern',9.,0xe8dcc4),297:('modern',14.,0xe8dcc4),36:('modern',8.6,0xe0c8a0),111:('loft',20.,0xa85a42),131:('ribbon',19.,0xc8c0ac),106:('glass',27.,0x5a7a88),362:('modern',30.,0xd8c4a0),360:('modern',14.,0xe0d0b4),359:('modern',20.,0xd8bc94),62:('ribbon',16.,0xd0c4ac),64:('ribbon',16.,0xd8ccb4),252:('comm',12.,0xb5694a),254:('comm',8.6,0xd8c8a0),165:('loft',9.4,0xd8c8a0),354:('ribbon',14.6,0xc8a080),249:('modern',13.,0xe0cfa4),363:('modern',11.,0xe8dcc4),364:('modern',12.,0xd8b090),339:('modern',56.,0xe6dcc8),317:('ribbon',20.,0xd0c4ac),115:('modern',8.6,0xe0d0b0),188:('comm',8.8,0xd8c8a0),225:('comm',12.6,0xb07050)}
def by_itself(i):
    d=D[str(i)]; O=d['O']; A=abs(sum(O[k][0]*O[(k+1)%len(O)][1]-O[(k+1)%len(O)][0]*O[k][1] for k in range(len(O)))/2); fl=d['fl']; R=random.Random(i*31+7); br=(0xb5694a,0xa85a42,0xc08a62,0x9c5440,0xb07050,0xa8664a); st=(0xd8c8a0,0xc9a878,0xe0d4b8,0xd4c096,0xc8a880); lo=lambda *a: R.choice(a)
    if fl>=9: k=lo('glass','rib','deco','modern'); H=fl*3.7
    elif fl>=6: k=lo('loft','deco','modern','ribbon','comm') if A>420 else 'comm'; H=max(d['H'],fl*3.4)
    elif fl==5: k,H=('comm',lo(8.8,9.2,12.6,13.)) if A<800 else (lo('comm','comm','loft','deco'),lo(9.2,12.6,13.,16.4)) if A<2600 else (lo('loft','ribbon','deco','glass','comm'),lo(13.,16.4,19.4)) if A<5000 else (lo('ribbon','loft','deco'),lo(12.6,16.4))
    else: k=lo('comm','comm','loft') if A<1700 else lo('comm','loft','ribbon'); H=max(8.4,fl*3.6+1.2)
    return k,H,{'glass':lo(0x5a7a88,0x4f7282,0x5f7f7a),'rib':lo(0xe4dcc8,0xd8ccb0),'modern':lo(0xd8bc94,0xe0cca8,0xd8c4a0,0xe8dcc4,0xcfa884),'ribbon':lo(0xd8d0bc,0xc8c0ac,0xd0c4ac,0xc8b898),'deco':lo(0xe6dcc6,0xe0d4b8,0xd8c8a0)}.get(k,lo(*br,*br,*st))
for i in sorted(map(int,D)):
    if str(i) not in L and not os.environ.get('ONLY_HAND') and i not in SKIP: house(i,*(HAND.get(i) or by_itself(i)))
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in L] or list(L)
    for n in names:
        for lt in((0,1) if '--near' not in sys.argv else (0,)): LITE[0]=lt; L[n]()
