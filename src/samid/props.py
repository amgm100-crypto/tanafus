import numpy as np,json,subprocess,gzip,os,cv2
from ph import *
# الاسم: [الأصل، الأجزاء المطلوبة، مثلثات قريبة، بعيدة، مقياس أو مقاس للصخور]
S={'barrel':['Barrel_01',None,900,160],'barrel2':['barrel_03',None,900,160],'crate':['wooden_crate_01',None,2200,120],'mil':['old_military_crate',['_a'],2600,60],'bag':['cement_bag',None,500,60],
'basket':['wicker_basket_01',None,1800,80],'basket2':['wicker_basket_02',None,2200,120],'pot':['ceramic_pot',None,1300,120],'planter':['planter_pot_clay',None,700,80],'brass':['brass_pot_01',None,1300,100],
'can':['metal_jerrycan_green',None,2200,80],'tyre':['old_tyre',None,900,140],'barrier':['concrete_road_barrier_02',None,900,80],'car':['covered_car',None,5200,600],'gen':['portable_generator',None,5000,250],'ubox':['utility_box_02',None,1500,60],
'ac':['exterior_aircon_unit',['ruste'],1500,60],'stool':['wooden_stool_02',None,1500,60],'table':['WoodenTable_01',None,950,120],'lantern':['Lantern_01',['Lantern_01'],2500,120],'door':['large_castle_door',['right'],2600,90],
'ladder':['wooden_ladder_02',None,1500,120],'truck':['hand_truck',None,2200,150],'med':['medical_box',None,1800,60],'ammo':['ammo_box',None,1800,60],'log':['dead_tree_trunk',None,1400,140],'branch':['dry_branches_medium_01',['_c'],900,80],
'pit':['stone_fire_pit',None,2600,200],'r3':['namaqualand_boulder_03',None,3000,260],'r4':['namaqualand_boulder_04',None,3000,260],'r5':['namaqualand_boulder_05',None,2600,220],'r6':['namaqualand_boulder_06',None,2600,220],'r1':['boulder_01',None,3000,260],
'st1':['namaqualand_stones_01',['_a'],160,30],'st2':['namaqualand_stones_01',['_b'],140,30],'st3':['namaqualand_stones_01',['_e'],140,30],
'pistol':['service_pistol',['pistol_a','slide_a','hammer_a','trigger_a','safety_a'],6500,700],'sniper':['bolt_action_rifle_7_62',None,12000,900]}
mats={}; ML=[]; out={}; jobs=[]; blob=b''; metas=[]; o=0
for k,(a,only,t0,t1) in S.items():
    L=[m for m in load(a) if m['mat']['alpha']!='BLEND' and (not only or any(q in m['node'] for q in only))]
    if k=='mil': L=[m for m in L if m['node'].endswith('_a')]
    if k=='lantern': L=[m for m in L if m['node']=='Lantern_01']
    print(k,[(m['node'][-26:],len(m['t'])) for m in L]) if k in('pistol','sniper','mil','ac') else 0
    P=[];N=[];U=[];Ti=[];Y=[];n=0
    for m in L:
        key=m['mat']['name']+str(m['mat']['d'])
        if key not in mats: mats[key]=len(ML); ML.append(m['mat'])
        P.append(m['p']);N.append(m['n']);U.append(m['u']);Ti.append(m['t']+n);Y.append(np.full(len(m['p']),mats[key]));n+=len(m['p'])
    P=np.vstack(P);N=np.vstack(N);U=np.vstack(U);Ti=np.vstack(Ti);Y=np.concatenate(Y)
    mn,mx=P.min(0),P.max(0)
    if k in('pistol','sniper'): pass
    elif k=='door': P-=[mn[0],mn[1],(mn[2]+mx[2])/2]
    else: P-=[(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2]
    if k=='tyre': P+=[0,0,0]
    if k in('r1','r3','r4','r5','r6'):
        q=np.array([.9/((mx[0]-mn[0])/2),1.12/(mx[1]-mn[1]),.9/((mx[2]-mn[2])/2)]); P=P*q; N=N/q; N/=np.linalg.norm(N,axis=1,keepdims=True)
    out[k]=dict(P=P,N=N,U=U,T=Ti,Y=Y)
    F=np.hstack([P,N,U]).astype('<f4'); 
    for t in(t0,t1):
        jobs.append((k,t)); metas.append(dict(o=o,nv=len(P),nt=len(Ti),target=min(t,len(Ti)))); b=F.tobytes()+Ti.astype('<u4').tobytes(); blob+=b; o+=len(b)
open('s.in','wb').write(blob); json.dump(metas,open('s.json','w')); os.makedirs('sm',exist_ok=True)
subprocess.run('cp simp.mjs /home/claude/src3d/; node /home/claude/src3d/simp.mjs',shell=True,check=True)
R=np.frombuffer(open('s.out','rb').read(),'<u4'); C=json.load(open('s2.json')); q=0; B=b''; H={}
def put(a):
    global B
    while len(B)%4:B+=b'\0'
    r=[len(B),a.size]; B+=a.tobytes(); return r
for (k,t),c in zip(jobs,C):
    ix=R[q:q+c].astype(int); q+=c; d=out[k]; u,inv=np.unique(ix,return_inverse=True); P=d['P'][u]; s=float(np.abs(P).max())
    H.setdefault(k,dict(lod=[]))['lod'].append(dict(s=s,p=put((P/s*32767).round().astype('<i2')),n=put((d['N'][u]*127).round().clip(-127,127).astype('i1')),u=put((d['U'][u]*4096).round().clip(-32768,32767).astype('<i2')),y=put(d['Y'][u].astype('u1')),i=put(inv.reshape(-1).astype('<u2'))))
    print(k,t,'->',c//3,'v',len(u))
H['_n']=len(ML); open('as/props.bin','wb').write(gzip.compress(B,9)); json.dump(H,open('as/props.json','w'),separators=(',',':'))
print('bin',os.path.getsize('as/props.bin'))
for i,m in enumerate(ML):
    for s,sf in((512,''),(256,'_s')):
        big=1024 if any(x in m['name'] for x in('service_pistol','bolt_action')) and not sf else s
        f=lambda p,df:cv2.resize(cv2.imread(p),(big,big),interpolation=cv2.INTER_AREA) if p else np.full((big,big,3),df,np.uint8)
        c=(np.array(m['c'][::-1])**(1/2.2)*255) if not m['d'] else (255,255,255); d=f(m['d'],c); n=f(m['nm'],(255,128,128)); r=f(m['r'],(int(255*m['metal']),int(255*m['rough']),255))
        A=np.dstack([r[:,:,1],n[:,:,1],n[:,:,2]]); # rgb = nx,ny,rough
        if '.wooden' in m['name'] or 1:
            Q=np.dstack([np.zeros((big,big),np.uint8),r[:,:,2],r[:,:,0]])
        cv2.imwrite(f'as/p{i}{sf}.webp',np.hstack([d,A,Q]),[cv2.IMWRITE_WEBP_QUALITY,82])
print(len(ML),[m['name'] for m in ML]); subprocess.run("du -ch as/p[0-9]*[0-9].webp|tail -1;du -ch as/p*_s.webp|tail -1",shell=True)
