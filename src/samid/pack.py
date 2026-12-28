import numpy as np,gzip,cv2,json,os
nW=os.path.getsize('bk.w')//28; b=open('bk.w','rb').read(); E=np.frombuffer(b,'<f4',nW*3).reshape(-1,3); D=np.frombuffer(b,'<f4',nW*3,nW*12).reshape(-1,3); s=np.frombuffer(b,'<f4',nW,nW*24)
P=np.fromfile('bk.p','<f4').reshape(-1,4); g=np.fromfile('gun.ao',np.uint8)
print('E pct',np.percentile(E,[1,50,99],axis=0).round(2).tolist(),'pts',np.percentile(P,[1,50,99],axis=0).round(2).tolist())
MX=1.8; en=lambda x:(np.sqrt(np.clip(x/MX,0,1))*255).round().astype(np.uint8)
l=E@[.3,.6,.1]; d=D/(l[:,None]+1e-6); 
ch=[*en(E).T,(s*255).round().astype(np.uint8),*(((d*127).round().clip(-127,127).astype(np.int8)&~1).view(np.uint8).T)]
pc=[*en(P[:,:3]).T,(P[:,3]*255).round().astype(np.uint8)]
out=np.array([nW,len(P),len(g)],'<u4').tobytes()+b''.join(np.diff(c,prepend=np.uint8(0)).astype(np.uint8).tobytes() for c in ch+pc+[g])
z=gzip.compress(out,9); open('as/light.bin','wb').write(z); print('light',len(out),len(z))
L=np.fromfile('bk.l','<f4').reshape(2048,2048,2); v,a=L[...,0].copy(),L[...,1].copy(); m=(a>=0).astype(np.float32)
f=cv2.GaussianBlur(a*m,(0,0),1.6)/(cv2.GaussianBlur(m,(0,0),1.6)+1e-4); f2=cv2.GaussianBlur(a*m,(0,0),5)/(cv2.GaussianBlur(m,(0,0),5)+1e-4); f=np.where(cv2.GaussianBlur(m,(0,0),1.6)<.05,f2,f); vm=cv2.GaussianBlur(v*m,(0,0),.7)/(cv2.GaussianBlur(m,(0,0),.7)+1e-4)
print('amb',np.percentile(f,[1,50,99]))
im=np.dstack([np.zeros_like(f),f/1.0,vm]); cv2.imwrite('as/lm.webp',(im*255).clip(0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]); print('lm',os.path.getsize('as/lm.webp'))
cv2.imwrite('f.jpg',(np.dstack([f,f,vm])*255).clip(0,255)[600:1500,600:1500])
