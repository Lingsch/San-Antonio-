# outline.py PLAN STREET number [number ...]: a downtown outline (id 3e8 + number) in meters of its own, for a skin: the middle of the edge with the main door is (0, 0), its front looks to +z.
# First: node plan.mjs PLAN x z R --lm   and   node street.mjs STREET x z R
import sys,json,math,os
WK=os.environ.get('ART_WORK','/home/claude/work'); plan,street=sys.argv[1:3]; D={q[0]:q for q in json.load(open(f'{WK}/plans/plan_{plan}.json'))['dt']}; S=json.load(open(f'{WK}/streets/{street}.json')); Y={b[0]:b for b in S['blds']}
for a in sys.argv[3:]:
    n=int(a); i,name,fl,P=D[n]; ar=sum(P[k][0]*P[(k+1)%len(P)][1]-P[(k+1)%len(P)][0]*P[k][1] for k in range(len(P))); P=P if ar<0 else P[::-1]; dr=[d for d in S['doors'] if d['bid']==300000000+n]; best=None
    for k in range(len(P)):
        (ax,az),(bx,bz)=P[k],P[(k+1)%len(P)]; L=math.hypot(bx-ax,bz-az); t=[((d['x']-ax)*(bx-ax)+(d['z']-az)*(bz-az))/L for d in dr]; o=[abs((d['x']-ax)*(bz-az)-(d['z']-az)*(bx-ax))/L for d in dr]; hit=[(t[j],dr[j]) for j in range(len(dr)) if o[j]<.6 and -.5<t[j]<L+.5]
        if hit and (best is None or len(hit)>best[0] or len(hit)==best[0] and L>best[2]): best=(len(hit),k,L,hit)
    _,k,L,hit=best or (0,0,1,[]); (ax,az),(bx,bz)=P[k],P[(k+1)%len(P)]; yaw=math.atan2(-(bz-az),bx-ax); ox,oz=(ax+bx)/2,(az+bz)/2; c,s=math.cos(yaw),math.sin(yaw); loc=lambda x,z: (round((x-ox)*c-(z-oz)*s,2),round((x-ox)*s+(z-oz)*c,2))
    b=Y.get(300000000+n); print(f"{n} {name} floors {fl} origin ({ox:.2f}, {oz:.2f}) yaw {math.degrees(yaw):.2f} y {b[8] if b else '?'}"); print('   outline',[loc(*p) for p in P]); print('   doors',[(*loc(d['x'],d['z']),d['w'],d['h'],d['piece']) for d in dr])
