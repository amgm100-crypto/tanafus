import cv2,numpy as np
from ph import *
a='kloofendal_43d_clear_puresky';f=files(a);p=get(f['hdri']['4k']['hdr']['url'],C+a+'/e4.hdr')
im=cv2.imread(p,cv2.IMREAD_UNCHANGED);H,W,_=im.shape;u=im[:H//2]
y,x=np.unravel_index(u.sum(2).argmax(),u.shape[:2]);print(H,W,'sun px',x,y,'max',u.max())
# إزالة قرص الشمس نفسه (يُرسم حسابيًا) مع إبقاء الوهج
c=np.minimum(u,6.0);print('p',np.percentile(u.max(2),[50,90,99,99.9]))
e=np.sqrt(c/6)*255;e=e+np.random.RandomState(1).rand(*e.shape[:2],1)-.5
cv2.imwrite('as/sky.webp',e.clip(0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite('as/sky_s.webp',cv2.resize(e,(2048,512),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
print(os.path.getsize('as/sky.webp'),os.path.getsize('as/sky_s.webp'),'sunaz(u)',(x+.5)/W)
