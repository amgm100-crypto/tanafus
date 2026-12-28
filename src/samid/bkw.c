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

static float env[64][256][3];static const V SD={-.6360f,.6822f,-.3610f},SC={6.9f,6.15f,5.3f};const float pi=3.14159265f;
/* اتجاه الشمس في الصورة u=.60046؛ في العالم atan2(z,x) */
static inline V sky(V d){if(d.y<0)return v(.62f,.52f,.40f);float a=atan2f(d.z,d.x)-atan2f(SD.z,SD.x);float u=a/(2*pi)+.60046f;u-=floorf(u);int x=(int)(u*256)&255,y=(int)(acosf(fminf(1,d.y))/pi*2*64);if(y>63)y=63;float*e=env[y][x];return v(e[0],e[1],e[2]);}
static void bas(V n,V*a,V*b){*a=N(fabsf(n.y)<.9f?X(v(0,1,0),n):X(v(1,0,0),n));*b=X(n,*a);}
static V*Pv;static V*Al2;
static float sunv(V p,int n,float r,unsigned*s){float h=0,u,w;for(int k=0;k<n;k++){V d=N(A(SD,M(v(rf(s)-.5f,rf(s)-.5f,rf(s)-.5f),r)));float t=1e9;if(hit(p,d,&t,&u,&w,1,s)<0)h++;}return h/n;}
static inline V look(V p,V d,unsigned*s,float*bk){float t=1e9,u,w;int q=hit(p,d,&t,&u,&w,0,s);if(q<0)return sky(d);V g=X(E1[q],E2[q]);if(D(g,d)>0&&t<3)*bk+=1;V ir=A(A(M(Pv[T[q*3]],1-u-w),M(Pv[T[q*3+1]],u)),M(Pv[T[q*3+2]],w));return H(ir,Al2[q]);}
int main(){FILE*f=fopen("env.f32","rb");fread(env,4,64*256*3,f);fclose(f);f=fopen("bk.in","rb");int h[8];fread(h,4,8,f);int nv=h[0],nt=h[1],nW=h[2],nT=h[3],np=h[4],GN=h[5],LM=h[6];P=malloc(12*nv);Nn=malloc(12*nv);T=malloc(12*nt);Al2=malloc(12*nt);Op=malloc(4*nt);float*Q=malloc(16*np),*Hh=malloc(4*(GN+1)*(GN+1));fread(P,12,nv,f);fread(Nn,12,nv,f);fread(T,12,nt,f);fread(Al2,12,nt,f);fread(Op,4,nt,f);fread(Q,16,np,f);fread(Hh,4,(GN+1)*(GN+1),f);fclose(f);
 T0=malloc(12*nt);E1=malloc(12*nt);E2=malloc(12*nt);Ce=malloc(12*nt);O=malloc(4*nt);B=malloc(sizeof(Nd)*(2*nt+2));for(int i=0;i<nt;i++){V a=P[T[i*3]],b=P[T[i*3+1]],d=P[T[i*3+2]];T0[i]=a;E1[i]=S(b,a);E2[i]=S(d,a);Ce[i]=M(A(A(a,b),d),1/3.f);O[i]=i;}nb=1;bld(0,0,nt);printf("bvh %d\n",nb);fflush(stdout);
 float*sv=calloc(nv,4),*iv=calloc(nv,4);Pv=calloc(nv,12);V*E=calloc(nv,12),*Di=calloc(nv,12);
 #pragma omp parallel for schedule(dynamic,1024)
 for(int i=0;i<nv;i++){unsigned s=i*2654435761u+12345;for(int k=0;k<4;k++)rf(&s);V n=Nn[i],p=A(P[i],M(n,.03f));sv[i]=sunv(p,i<nW?10:4,.02f,&s);}
 for(int b0=0;b0<3;b0++){int K=b0==2?72:20;
  #pragma omp parallel for schedule(dynamic,512)
  for(int i=0;i<nv;i++){if(b0==2&&i>=nW)continue;unsigned s=i*2246822519u+777u*(b0+1);for(int k=0;k<4;k++)rf(&s);V n=Nn[i],p=A(P[i],M(n,.03f)),a,b,e=v(0,0,0),di=v(0,0,0);bas(n,&a,&b);float bk=0;for(int k=0;k<K;k++){float r1=(k+rf(&s))/K,r2=(k*.61803399f+rf(&s)*.1f)*2*pi,r=sqrtf(r1);V d=N(A(A(M(a,r*cosf(r2)),M(b,r*sinf(r2))),M(n,sqrtf(1-r1))));V R=look(p,d,&s,&bk);e=A(e,R);float l=R.x*.3f+R.y*.6f+R.z*.1f;di=A(di,M(d,l));}E[i]=M(e,1.f/K);Di[i]=M(di,1.f/K);iv[i]=bk/K;}
  for(int i=0;i<nv;i++){float c=D(Nn[i],SD);c=c>0?c*sv[i]/pi:0;if(b0<2)Pv[i]=A(E[i],M(SC,c));}printf("pass %d\n",b0);fflush(stdout);}
 /* رؤوس مطمورة داخل قطع أخرى: تأخذ إضاءة جيرانها */
 for(int it=0;it<6;it++){V*se=calloc(nW,12),*sd=calloc(nW,12);float*sw=calloc(nW,4),*ss=calloc(nW,4);for(int t=0;t<nt;t++){int*q=T+t*3;if(q[0]>=nW)break;for(int j=0;j<3;j++)for(int k=0;k<3;k++)if(j!=k&&iv[q[j]]>.35f&&iv[q[k]]<=.35f){se[q[j]]=A(se[q[j]],E[q[k]]);sd[q[j]]=A(sd[q[j]],Di[q[k]]);ss[q[j]]+=sv[q[k]];sw[q[j]]++;}}int c=0;for(int i=0;i<nW;i++)if(sw[i]>0){E[i]=M(se[i],1/sw[i]);Di[i]=M(sd[i],1/sw[i]);sv[i]=ss[i]/sw[i];iv[i]=0;c++;}printf("fix %d\n",c);free(se);free(sd);free(sw);free(ss);}
 f=fopen("bk.w","wb");fwrite(E,12,nW,f);fwrite(Di,12,nW,f);fwrite(sv,4,nW,f);fclose(f);
 /* نقاط الأشياء */
 float*po=malloc(16*np);
 #pragma omp parallel for schedule(dynamic,16)
 for(int i=0;i<np;i++){unsigned s=i*40503u+99;for(int k=0;k<4;k++)rf(&s);V c=v(Q[i*4],Q[i*4+1],Q[i*4+2]);float r=Q[i*4+3],bk=0,z=0;V e=v(0,0,0);int K=160;for(int k=0;k<K;k++){float y=1-2*(k+.5f)/K,q=sqrtf(1-y*y),a=k*2.399963f;V d=v(q*cosf(a),y,q*sinf(a));V p=A(c,M(d,r*.6f));float w=y>-.3f?1:.35f;e=A(e,M(look(p,d,&s,&bk),w));}for(int k=0;k<24;k++){V p=A(c,M(v(rf(&s)-.5f,rf(&s)-.2f,rf(&s)-.5f),r));z+=sunv(p,1,.02f,&s);}e=M(e,1.f/(K*.76f));po[i*4]=e.x;po[i*4+1]=e.y;po[i*4+2]=e.z;po[i*4+3]=z/24;}
 f=fopen("bk.p","wb");fwrite(po,16,np,f);fclose(f);
 /* خريطة إضاءة الأرض */
 float*lm=malloc(8*LM*LM),sz=680.f/LM;
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<LM;j++)for(int i=0;i<LM;i++){unsigned s=(j*LM+i)*2654435761u+5;for(int k=0;k<4;k++)rf(&s);float x=(i+.5f)*sz,z=(j+.5f)*sz,u=x/2,w=z/2;int a=u,b=w;if(a>=GN)a=GN-1;if(b>=GN)b=GN-1;float fu=u-a,fw=w-b;int o=b*(GN+1)+a;float h00=Hh[o],h10=Hh[o+1],h01=Hh[o+GN+1],h11=Hh[o+GN+2];float y=fu>fw?h00+(h10-h00)*fu+(h11-h10)*fw:h00+(h01-h00)*fw+(h11-h01)*fu;V*n0=Nn+nW+o;V n=N(A(A(M(n0[0],(1-fu)*(1-fw)),M(n0[1],fu*(1-fw))),A(M(n0[GN+1],(1-fu)*fw),M(n0[GN+2],fu*fw))));V p=A(v(x-340,y,z-340),M(n,.05f)),aa,bb;bas(n,&aa,&bb);float e=0,bk=0;int K=14;for(int k=0;k<K;k++){float r1=(k+rf(&s))/K,r2=(k*.61803399f+rf(&s))*2*pi,r=sqrtf(r1);V d=N(A(A(M(aa,r*cosf(r2)),M(bb,r*sinf(r2))),M(n,sqrtf(1-r1))));V R=look(p,d,&s,&bk);e+=R.x*.3f+R.y*.6f+R.z*.1f;}lm[(j*LM+i)*2]=sunv(p,5,.015f,&s);lm[(j*LM+i)*2+1]=bk>K*.4f?-1:e/K;}
 f=fopen("bk.l","wb");fwrite(lm,8,LM*LM,f);fclose(f);return 0;}