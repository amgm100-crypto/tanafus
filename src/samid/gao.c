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
static int hit(V o,V d,float*t,float*bu,float*bv,int any,unsigned*sd){V i=v(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0,h=-1;st[sp++]=0;while(sp){Nd*b=B+st[--sp];if(bx(b,o,i,*t)>1e29f)continue;if(b->n){for(int q=b->l;q<b->l+b->n;q++){int k=O[q];V p=X(d,E2[k]);float de=D(E1[k],p);if(fabsf(de)<1e-12f)continue;float in=1/de;V s=S(o,T0[k]);float u=D(s,p)*in;if(u<0||u>1)continue;V r=X(s,E1[k]);float w=D(d,r)*in;if(w<0||u+w>1)continue;float tt=D(E2[k],r)*in;if(tt>1e-5f&&tt<*t){if(Op[k]<1&&rf(sd)>Op[k])continue;if(any)return k;*t=tt;*bu=u;*bv=w;h=k;}}}
  else{float a=bx(B+b->l,o,i,*t),c=bx(B+b->l+1,o,i,*t);if(a<c){if(c<1e29f)st[sp++]=b->l+1;if(a<1e29f)st[sp++]=b->l;}else{if(a<1e29f)st[sp++]=b->l;if(c<1e29f)st[sp++]=b->l+1;}}}return h;}

int main(){FILE*f=fopen("gun.in","rb"),*o=fopen("gun.ao","wb");int n;fread(&n,4,1,f);for(int g=0;g<n;g++){int c;fread(&c,4,1,f);P=malloc(12*c);Nn=malloc(12*c);fread(P,12,c,f);fread(Nn,12,c,f);int nt=c/3;T0=malloc(12*nt);E1=malloc(12*nt);E2=malloc(12*nt);Ce=malloc(12*nt);O=malloc(4*nt);T=malloc(4*c);Op=malloc(4*nt);B=malloc(sizeof(Nd)*(2*nt+2));for(int i=0;i<c;i++)T[i]=i;for(int i=0;i<nt;i++){Op[i]=1;V a=P[i*3];T0[i]=a;E1[i]=S(P[i*3+1],a);E2[i]=S(P[i*3+2],a);Ce[i]=M(A(A(a,P[i*3+1]),P[i*3+2]),1/3.f);O[i]=i;}nb=1;bld(0,0,nt);unsigned char*r=malloc(c);unsigned s=77;for(int i=0;i<c;i++){V q=N(Nn[i]),ce=Ce[i/3],p=A(A(M(P[i],.9f),M(ce,.1f)),M(q,.0008f));int m=0,K=96;for(int k=0;k<K;k++){V d;do d=v(rf(&s)*2-1,rf(&s)*2-1,rf(&s)*2-1);while(D(d,d)>1);d=N(A(N(d),q));float t=.12f,u,w;if(hit(p,d,&t,&u,&w,1,&s)<0)m++;}r[i]=m*255/K;}fwrite(r,1,c,o);}return 0;}