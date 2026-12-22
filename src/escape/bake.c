// خبز الإضاءة: BVH + ضوء مباشر (شمس، مصابيح، نوافذ) + ارتدادات. gcc -O3 -march=native -ffast-math -fopenmp
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;static inline V v(float a,float b,float c){V r={a,b,c};return r;}
#define A(a,b) v((a).x+(b).x,(a).y+(b).y,(a).z+(b).z)
#define S(a,b) v((a).x-(b).x,(a).y-(b).y,(a).z-(b).z)
#define M(a,s) v((a).x*(s),(a).y*(s),(a).z*(s))
#define H(a,b) v((a).x*(b).x,(a).y*(b).y,(a).z*(b).z)
#define D(a,b) ((a).x*(b).x+(a).y*(b).y+(a).z*(b).z)
static inline V X(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static inline V N(V a){float l=1/sqrtf(D(a,a)+1e-20f);return M(a,l);}
typedef struct{float mn[3],mx[3];int l,n;}Nd;static Nd*B;static int nb=0;static int*O;static V*P,*Nn;static int*T;static V*Al,*Em;static float*Op;static V*T0,*E1,*E2;static V*Ce;
static void bld(int id,int s,int n){Nd*b=B+id;for(int k=0;k<3;k++){b->mn[k]=1e9;b->mx[k]=-1e9;}float cm[3]={1e9,1e9,1e9},cM[3]={-1e9,-1e9,-1e9};
 for(int i=s;i<s+n;i++){int t=O[i];for(int j=0;j<3;j++){float*p=(float*)&P[T[t*3+j]];for(int k=0;k<3;k++){b->mn[k]=fminf(b->mn[k],p[k]);b->mx[k]=fmaxf(b->mx[k],p[k]);}}float*c=(float*)&Ce[t];for(int k=0;k<3;k++){cm[k]=fminf(cm[k],c[k]);cM[k]=fmaxf(cM[k],c[k]);}}
 b->l=s;b->n=n;if(n<=4)return;float best=1e30;int ba=-1,bs=0;const int K=16;for(int a=0;a<3;a++){float e=cM[a]-cm[a];if(e<1e-6)continue;int cn[16]={0};float mn[16][3],mx[16][3];for(int i=0;i<K;i++)for(int k=0;k<3;k++){mn[i][k]=1e9;mx[i][k]=-1e9;}
  for(int i=s;i<s+n;i++){int t=O[i];int q=(int)((((float*)&Ce[t])[a]-cm[a])/e*K);if(q>=K)q=K-1;cn[q]++;for(int j=0;j<3;j++){float*p=(float*)&P[T[t*3+j]];for(int k=0;k<3;k++){mn[q][k]=fminf(mn[q][k],p[k]);mx[q][k]=fmaxf(mx[q][k],p[k]);}}}
  for(int c=1;c<K;c++){float l0[3]={1e9,1e9,1e9},l1[3]={-1e9,-1e9,-1e9},r0[3]={1e9,1e9,1e9},r1[3]={-1e9,-1e9,-1e9};int nl=0,nr=0;for(int i=0;i<K;i++){float*u0=i<c?l0:r0,*u1=i<c?l1:r1;if(i<c)nl+=cn[i];else nr+=cn[i];for(int k=0;k<3;k++){u0[k]=fminf(u0[k],mn[i][k]);u1[k]=fmaxf(u1[k],mx[i][k]);}}if(!nl||!nr)continue;
   #define AR(a,b) ((b[0]-a[0])*(b[1]-a[1])+(b[1]-a[1])*(b[2]-a[2])+(b[2]-a[2])*(b[0]-a[0]))
   float co=AR(l0,l1)*nl+AR(r0,r1)*nr;if(co<best){best=co;ba=a;bs=c;}}}
 if(ba<0)return;float e=cM[ba]-cm[ba];int i=s,j=s+n-1;while(i<=j){int q=(int)((((float*)&Ce[O[i]])[ba]-cm[ba])/e*K);if(q>=K)q=K-1;if(q<bs)i++;else{int t=O[i];O[i]=O[j];O[j--]=t;}}int nl=i-s;if(!nl||nl==n)return;int l=nb;nb+=2;b->l=l;b->n=0;bld(l,s,nl);bld(l+1,s+nl,n-nl);}
static inline float bx(const Nd*b,V o,V i,float t){float a=(b->mn[0]-o.x)*i.x,c=(b->mx[0]-o.x)*i.x,l=fminf(a,c),h=fmaxf(a,c);a=(b->mn[1]-o.y)*i.y;c=(b->mx[1]-o.y)*i.y;l=fmaxf(l,fminf(a,c));h=fminf(h,fmaxf(a,c));a=(b->mn[2]-o.z)*i.z;c=(b->mx[2]-o.z)*i.z;l=fmaxf(l,fminf(a,c));h=fminf(h,fmaxf(a,c));return h>=fmaxf(l,0)&&l<t?l:1e30f;}
static inline float rf(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)*(1.f/16777216.f);}
static int hit(V o,V d,float*t,float*bu,float*bv,int any,unsigned*sd){V i=v(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0,h=-1;st[sp++]=0;while(sp){Nd*b=B+st[--sp];if(bx(b,o,i,*t)>1e29f)continue;if(b->n){for(int q=b->l;q<b->l+b->n;q++){int k=O[q];V p=X(d,E2[k]);float de=D(E1[k],p);if(fabsf(de)<1e-12f)continue;float in=1/de;V s=S(o,T0[k]);float u=D(s,p)*in;if(u<0||u>1)continue;V r=X(s,E1[k]);float w=D(d,r)*in;if(w<0||u+w>1)continue;float tt=D(E2[k],r)*in;if(tt>1e-4f&&tt<*t){if(Op[k]<1&&rf(sd)>Op[k])continue;if(any)return k;*t=tt;*bu=u;*bv=w;h=k;}}}
  else{float a=bx(B+b->l,o,i,*t),c=bx(B+b->l+1,o,i,*t);if(a<c){if(c<1e29f)st[sp++]=b->l+1;if(a<1e29f)st[sp++]=b->l;}else{if(a<1e29f)st[sp++]=b->l;if(c<1e29f)st[sp++]=b->l+1;}}}return h;}
static int ew,eh;static V*env;static float eg,ery;static V el(V d){float ph=atan2f(d.x,-d.z)+ery;float u=ph/6.2831853f+.5f;u-=floorf(u);float w=acosf(fmaxf(-1,fminf(1,d.y)))/3.14159265f;int x=(int)(u*ew)%ew,y=(int)(w*eh);if(y>=eh)y=eh-1;return M(env[y*ew+x],eg);}
static void bas(V n,V*a,V*b){*a=N(fabsf(n.y)<.9f?X(v(0,1,0),n):X(v(1,0,0),n));*b=X(n,*a);}
int main(int c,char**g){FILE*f=fopen(g[1],"rb");int h[8];fread(h,4,8,f);int nv=h[0],nt=h[1],nl=h[2],np=h[3],spp=h[4],bn=h[5],out=h[6];ew=h[7];fread(&eh,4,1,f);fread(&eg,4,1,f);fread(&ery,4,1,f);float su[8];fread(su,4,8,f);
 P=malloc(12*nv);Nn=malloc(12*nv);T=malloc(12*nt);Al=malloc(12*nt);Em=malloc(12*nt);Op=malloc(4*nt);V*SP=malloc(12*nv);fread(P,12,nv,f);fread(SP,12,nv,f);fread(Nn,12,nv,f);fread(T,12,nt,f);fread(Al,12,nt,f);fread(Em,12,nt,f);fread(Op,4,nt,f);float*L=malloc(32*nl+4),*Q=malloc(48*np+4);fread(L,32,nl,f);fread(Q,48,np,f);env=malloc(12*ew*eh);fread(env,12,ew*eh,f);fclose(f);
 T0=malloc(12*nt);E1=malloc(12*nt);E2=malloc(12*nt);Ce=malloc(12*nt);O=malloc(4*nt);B=malloc(sizeof(Nd)*(2*nt+2));for(int i=0;i<nt;i++){V a=P[T[i*3]],b=P[T[i*3+1]],d=P[T[i*3+2]];T0[i]=a;E1[i]=S(b,a);E2[i]=S(d,a);Ce[i]=M(A(A(a,b),d),1/3.f);O[i]=i;}nb=1;bld(0,0,nt);
 V*E=calloc(nv,12),*Di=calloc(nv,12),*Pv=calloc(nv,12);V sd=N(v(su[0],su[1],su[2])),sc=v(su[3],su[4],su[5]);float sr=su[6];const float pi=3.14159265f;
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<nv;i++){unsigned s=i*2654435761u+12345;for(int k=0;k<4;k++)rf(&s);V n=Nn[i],p=A(SP[i],M(n,.004f)),e=v(0,0,0),di=v(0,0,0);float u,w;
  #define AC(dir,rad) {V _r=(rad);e=A(e,_r);float _l=_r.x*.3f+_r.y*.6f+_r.z*.1f;di=A(di,M(dir,_l));}
  if(su[3]>0&&D(n,sd)>0){for(int k=0;k<12;k++){V d=N(A(sd,M(v(rf(&s)-.5f,rf(&s)-.5f,rf(&s)-.5f),sr)));float t=1e9;if(D(n,d)>0&&hit(p,d,&t,&u,&w,1,&s)<0)AC(d,M(sc,D(n,d)/12/pi))}}
  for(int l=0;l<nl;l++){float*q=L+l*8;V lp=v(q[0],q[1],q[2]),lc=v(q[4],q[5],q[6]);V to=S(lp,p);float d2=D(to,to);if(D(to,n)<-q[3]||d2>400)continue;for(int k=0;k<12;k++){V j=A(lp,M(v(rf(&s)-.5f,rf(&s)-.5f,rf(&s)-.5f),q[3]*1.6f));V d=S(j,p);float dd=D(d,d),ds=sqrtf(dd);d=M(d,1/ds);float cs=D(n,d);if(cs<=0)continue;float t=ds-q[7];if(t>.01f&&hit(p,d,&t,&u,&w,1,&s)>=0)continue;AC(d,M(lc,cs/(dd+.02f)/12/pi))}}
  for(int l=0;l<np;l++){float*q=Q+l*12;V o=v(q[0],q[1],q[2]),a=v(q[3],q[4],q[5]),b=v(q[6],q[7],q[8]),qn=v(q[9],q[10],q[11]);float ar=sqrtf(D(a,a)*D(b,b));int K=24;for(int k=0;k<K;k++){V d=S(A(o,A(M(a,(k%6+rf(&s))/6),M(b,(k/6+rf(&s))/4))),p);float dd=D(d,d),ds=sqrtf(dd);d=M(d,1/ds);float cs=D(n,d),cq=-D(qn,d);if(cs<=0||cq<=0)continue;float t=1e9;if(hit(p,d,&t,&u,&w,1,&s)>=0)continue;AC(d,M(el(d),cs*cq*ar/(dd+.05f)/K/pi))}}
  if(!np&&out){int K=96;V a,b;bas(n,&a,&b);for(int k=0;k<K;k++){float r1=rf(&s),r2=rf(&s)*2*pi,r=sqrtf(r1);V d=N(A(A(M(a,r*cosf(r2)),M(b,r*sinf(r2))),M(n,sqrtf(1-r1))));float t=1e9;if(hit(p,d,&t,&u,&w,1,&s)<0)AC(d,M(el(d),1.f/K))}}
  E[i]=e;Di[i]=di;Pv[i]=e;}
 V*Ind=calloc(nv,12);
 for(int b0=0;b0<bn;b0++){V*Nx=calloc(nv,12),*Nd2=calloc(nv,12);
  #pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<nv;i++){unsigned s=i*2246822519u+777u*(b0+1);for(int k=0;k<4;k++)rf(&s);V n=Nn[i],p=A(SP[i],M(n,.004f)),a,b,e=v(0,0,0),di=v(0,0,0);bas(n,&a,&b);for(int k=0;k<spp;k++){float r1=(k+rf(&s))/spp,r2=(k*.61803399f+rf(&s)*.1f)*2*pi,r=sqrtf(r1);V d=N(A(A(M(a,r*cosf(r2)),M(b,r*sinf(r2))),M(n,sqrtf(1-r1))));float t=1e9,u,w;int q=hit(p,d,&t,&u,&w,0,&s);if(q<0)continue;V ir=A(A(M(Pv[T[q*3]],1-u-w),M(Pv[T[q*3+1]],u)),M(Pv[T[q*3+2]],w));V R=H(ir,Al[q]);if(b0==0)R=A(R,Em[q]);AC(d,M(R,1.f/spp))}Nx[i]=e;Nd2[i]=di;}
  for(int i=0;i<nv;i++){Pv[i]=Nx[i];E[i]=A(E[i],Nx[i]);Di[i]=A(Di[i],Nd2[i]);}free(Nx);free(Nd2);}
 f=fopen(g[2],"wb");fwrite(E,12,nv,f);fwrite(Di,12,nv,f);fclose(f);return 0;}
