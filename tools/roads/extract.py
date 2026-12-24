import osmium, json, sys, collections
f=sys.argv[1]; B=(-98.80,29.15,-98.17,29.70)
ways=[]; sig=[]; stops=[]; cnt=collections.Counter(); water=[]; rail=[]
fp=osmium.FileProcessor(f).with_locations()
for o in fp:
    if o.is_node():
        t=o.tags
        if 'highway' in t and t['highway'] in ('traffic_signals','stop','crossing','give_way') and B[0]<o.lon<B[2] and B[1]<o.lat<B[3]:
            if t['highway']=='traffic_signals': sig.append((round(o.lon,6),round(o.lat,6)))
            elif t['highway']=='stop': stops.append((round(o.lon,6),round(o.lat,6)))
            cnt['node '+t['highway']]+=1
    elif o.is_way():
        t=o.tags
        if 'highway' in t:
            b=t.get('bridge','no')!='no'; l=t.get('layer','0'); tn=t.get('tunnel','no')!='no'
            if b or tn or l not in ('0',''):
                try: P=[(round(n.lon,6),round(n.lat,6)) for n in o.nodes if n.location.valid()]
                except Exception: continue
                if len(P)<2 or not any(B[0]<p[0]<B[2] and B[1]<p[1]<B[3] for p in P): continue
                ways.append({'h':t['highway'],'b':t.get('bridge','no'),'l':l,'t':t.get('tunnel','no'),'n':t.get('name',''),'r':t.get('ref',''),'one':t.get('oneway','no'),'lanes':t.get('lanes',''),'P':P,'i':o.id})
                cnt['way '+t['highway']+(' bridge' if b else ' tunnel' if tn else ' layer')]+=1
        if 'waterway' in t and t['waterway'] in ('river','stream','canal','ditch','drain','tidal_channel'):
            P=[(round(n.lon,6),round(n.lat,6)) for n in o.nodes if n.location.valid()]
            if len(P)>1 and any(B[0]<p[0]<B[2] and B[1]<p[1]<B[3] for p in P): water.append({'w':t['waterway'],'n':t.get('name',''),'t':t.get('tunnel','no'),'P':P}); cnt['water '+t['waterway']]+=1
        if 'railway' in t and t['railway']=='rail' and (t.get('bridge','no')!='no'):
            rail.append([(round(n.lon,6),round(n.lat,6)) for n in o.nodes if n.location.valid()]); cnt['rail bridge']+=1
json.dump({'ways':ways,'sig':sig,'stops':stops,'water':water,'rail':rail},open(sys.argv[2],'w'))
for k,v in sorted(cnt.items(),key=lambda q:-q[1]): print(k,v)
