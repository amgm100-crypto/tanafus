import numpy as np,cv2,json,subprocess
from ph import *
def al(a): 
    f=files(a); k=[q for q in f if q.lower() in('alpha','mask','opacity')]; print(a,k); return cv2.imread(get(f[k[0]]['1k'].get('png',f[k[0]]['1k'].get('jpg'))['url'],C+a+'/a.png'),0)
S=768
def ras(L,ax,A,D,out):
    # إسقاط متوازٍ بمخزن عمق، دقة ×2
    n=S*2; Z=np.full((n,n),-1e9,np.float32); I=np.zeros((n,n,3),np.float32); M=np.zeros((n,n),np.uint8)
    P=np.vstack([m['p'] for m in L]); c=(P.min(0)+P.max(0))/2; h=P[:,1].max(); c0,s0=np.cos(ax),np.sin(ax); X=(P[:,0]-c[0])*c0+(P[:,2]-c[2])*s0; sc=(n-8)/max(h,X.max()-X.min()); 
    o=dict(w=(X.max()-X.min()),h=h); src=''
    V=[];o_=0;T_=[];U=[]
    for m in L: V.append(m['p']);T_.append(m['t']+o_);U.append(m['u']);o_+=len(m['p'])
    V=np.vstack(V);T_=np.vstack(T_);U=np.vstack(U); x=((V[:,0]-c[0])*c0+(V[:,2]-c[2])*s0)*sc+n/2; y=n-4-V[:,1]*sc; z=-(V[:,0]-c[0])*s0+(V[:,2]-c[2])*c0
    np.concatenate([np.c_[x,y,z,U].astype('<f4')[T_.ravel()].ravel()]).tofile('r.in'); A.tofile('r.a'); D.tofile('r.d'); subprocess.run(['./ras',str(len(T_)),str(n),str(A.shape[0])],check=True)
    r=np.fromfile('r.out',np.uint8).reshape(n,n,4); return r
open('ras.c','w').write(r'''#include <stdio.h>
#include <stdlib.h>
#include <math.h>
int main(int c,char**g){int nt=atoi(g[1]),n=atoi(g[2]),s=atoi(g[3]);float*v=malloc(nt*60);FILE*f=fopen("r.in","rb");fread(v,60,nt,f);unsigned char*a=malloc(s*s),*d=malloc(s*s*3),*o=calloc(n*n,4);f=fopen("r.a","rb");fread(a,1,s*s,f);f=fopen("r.d","rb");fread(d,1,s*s*3,f);float*z=malloc(4*n*n);for(int i=0;i<n*n;i++)z[i]=-1e9;
for(int t=0;t<nt;t++){float*A=v+t*15,*B=A+5,*C=A+10;float ar=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(fabsf(ar)<1e-6)continue;int x0=fmaxf(0,fminf(A[0],fminf(B[0],C[0]))),x1=fminf(n-1,fmaxf(A[0],fmaxf(B[0],C[0]))+1),y0=fmaxf(0,fminf(A[1],fminf(B[1],C[1]))),y1=fminf(n-1,fmaxf(A[1],fmaxf(B[1],C[1]))+1);
for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float w1=((x-A[0])*(C[1]-A[1])-(C[0]-A[0])*(y-A[1]))/ar,w2=((B[0]-A[0])*(y-A[1])-(x-A[0])*(B[1]-A[1]))/ar,w0=1-w1-w2;if(w0<-1e-3||w1<-1e-3||w2<-1e-3)continue;float q=A[2]*w0+B[2]*w1+C[2]*w2;if(q<=z[y*n+x])continue;float U=A[3]*w0+B[3]*w1+C[3]*w2,V=A[4]*w0+B[4]*w1+C[4]*w2;U-=floorf(U);V-=floorf(V);int i=((int)(V*s)%s)*s+(int)(U*s)%s;if(a[i]<90)continue;z[y*n+x]=q;for(int k=0;k<3;k++)o[(y*n+x)*4+k]=d[i*3+k];o[(y*n+x)*4+3]=255;}}
float lo=1e9,hi=-1e9;for(int i=0;i<n*n;i++)if(z[i]>-1e8){if(z[i]<lo)lo=z[i];if(z[i]>hi)hi=z[i];}for(int i=0;i<n*n;i++)if(z[i]>-1e8){float k=.55+.45*(z[i]-lo)/(hi-lo+1e-6);for(int j=0;j<3;j++)o[i*4+j]*=k;}
f=fopen("r.out","wb");fwrite(o,4,n*n,f);return 0;}''')
subprocess.run('gcc -O3 -march=native -ffast-math ras.c -o ras -lm 2>/dev/null',shell=True)
def fin(r,s=S):
    a=r[:,:,3].astype(np.float32)/255; c=r[:,:,:3].astype(np.float32)*a[...,None]; q=lambda i:cv2.resize(i,(s,s),interpolation=cv2.INTER_AREA); a2=q(a); c2=q(c)/(a2[...,None]+1e-6)
    m=a2>.02; cc,aa=c2*m[...,None],m.astype(np.float32); w=cc.copy();ww=aa.copy()
    for k in(3,9,27,81,201): b=cv2.blur(cc*aa[...,None],(k,k));bb=cv2.blur(aa,(k,k)); f=(ww<.01)&(bb>.001); w[f]=(b/(bb[...,None]+1e-9))[f]; ww[f]=1
    return np.dstack([w,np.clip(a2*1.6,0,1)*255]).clip(0,255).astype(np.uint8)
w='wild_rooibos_bush'; L=load(w); A=al(w); D=cv2.imread(L[0]['mat']['d'])
g=lambda s:[m for m in L if m['node'].endswith(s)]
T=[ras(g('_a'),.3,A,D,0),ras(g('_a'),1.9,A,D,0),ras(g('_b'),.9,A,D,0)]
gr='grass_medium_01'; A2=al(gr); D2=cv2.imread(load(gr)[0]['mat']['d']); s=A2.shape[0]
c=np.dstack([D2,A2]); y0,y1,x0,x1=int(s*.755),int(s*.875),int(s*.2),int(s*.5); q=c[y0:y1,x0:x1]; h=q.shape[1]; pad=np.zeros((h,h,4),np.uint8); pad[h-q.shape[0]:]=q
T=[fin(t) for t in T]; pg=cv2.resize(pad,(S,S),interpolation=cv2.INTER_CUBIC); pg=np.dstack([pg[:,:,:3],pg[:,:,3]]); 
# تجفيف لون العشب
rgb=pg[:,:,:3].astype(np.float32); l=rgb.mean(2,keepdims=True); pg[:,:,:3]=np.clip(l*np.array([.62,1.0,1.22])*1.5+10,0,255)
T.append(pg); im=np.hstack(T); cv2.imwrite('flora.png',im); subprocess.run('cwebp -quiet -q 86 -alpha_q 90 flora.png -o as/flora.webp || python3 -c "from PIL import Image;Image.open(\'flora.png\').save(\'as/flora.webp\',quality=86)"',shell=True); print(os.path.getsize('as/flora.webp'))
bg=np.full(im.shape[:2]+(3,),(120,170,205),np.float32); a=im[:,:,3:]/255.; cv2.imwrite('f.jpg',cv2.resize(im[:,:,:3]*a+bg*(1-a),(1536,384)))
