import numpy as np,cv2,sys,json
from ph import *
L=['dense_sand','clay_plaster','worn_rock_natural_01','weathered_planks','dry_ground_rocks','container_side','rough_linen','palm_bark','white_rough_plaster','concrete_pavement_02','gravelly_sand','concrete_floor_damaged_01','wood_trunk_wall','green_metal_rust','large_sandstone_blocks_01','rough_plaster_broken']
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(6) as e: F=list(e.map(texture,L))
S=1024
for i,(n,f) in enumerate(zip(L,F)):
    d=cv2.imread(f['d']).astype(np.float32)/255; d=cv2.resize(d,(S,S),interpolation=cv2.INTER_AREA); lin=d**2.2
    # نسبة اللون إلى متوسطه مع تسطيح التفاوت الواسع حتى لا يظهر التكرار
    m=lin.mean((0,1)); lo=cv2.GaussianBlur(np.tile(lin,(3,3,1)),(0,0),S/7)[S:2*S,S:2*S]; k=.65 if i in(0,1,4,10,15) else .3
    q=lin/(m*(1-k)+lo*k)
    g=q.mean(2,keepdims=True); q=g+(q-g)*(.75 if i!=5 else .25)
    out=np.clip(q*.5,0,1)**(1/2.2)
    nm=cv2.resize(cv2.imread(f['n']),(S,S),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32); r=cv2.resize(cv2.imread(f['r']),(S,S),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)
    ao=r[:,:,0:1]/255; ao=.35+.65*ao; out=np.clip(out*(ao**.45),0,1)
    N=np.dstack([nm[:,:,0],nm[:,:,1],r[:,:,1]])
    for s,t in((S,''),(512,'_s')):
        a=cv2.resize((out*255),(s,s),interpolation=cv2.INTER_AREA); b=cv2.resize(N,(s,s),interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'as/m{i}{t}.webp',a.round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80 if s==S else 76]); cv2.imwrite(f'as/n{i}{t}.webp',b[:,:,::-1].round().clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84 if s==S else 80])
    print(i,n,(m**(1/2.2)*255).round()[::-1],'rough',r[:,:,1].mean().round())
