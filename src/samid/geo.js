/* ===== باني الأشكال ===== */
const _c=new T.Color(),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3();
/* طبقات الخامة: 0 رمل 1 طين 2 صخر 3 ألواح 4 حصى 5 حاوية 6 كتان 7 جذع 8 جص 9 بلاط 10 تراب 11 خرسانة 12 خشب 13 معدن مدهون 14 حجر 15 لياسة مقشّرة */
const LAYER={'#5b3d28':3,'#7d5a36':3,'#6b4427':3,'#4c2f1b':3,'#66684c':3,'#6a4a30':3,'#3c281a':3,'#7c3035':6,'#5c2528':6,'#efe0c4':8,'#dcc9a8':8,'#e6d6ba':8,'#4b4c55':13,'#d79a25':13,'#ddd':13,'#ddd5c8':13,'#cfc9bf':13,'#a63a30':13,'#222':13,'#2b2622':13,'#2a2b2e':11,'#3a3b3f':11,'#1d1e21':13,'#55575c':13,'#9a8762':11,'#85744f':11,'#5e3b22':3,'#4a2d19':3,'#0c0c0d':11,'#121315':11,'#5f5339':11,'#b9a45e':13};
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.l=[]}
 add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)));_c.set(col);const P=g.attributes.position.array,Q=g.attributes.normal.array;for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(Q[i])}const L=this.L??LAYER[col]??1;for(let i=0;i<P.length/3;i++){this.c.push(_c.r,_c.g,_c.b);this.l.push(L)}return this}
 box(x,y,z,w,h,d,col,rx=0,ry=0,rz=0){return this.add(BX,col,x,y,z,rx,ry,rz,w,h,d)}
 cyl(x,y,z,r,h,col,rx=0,rz=0,seg=10,r2=r){return this.add(new T.CylinderGeometry(r2,r,h,seg),col,x,y,z,rx,0,rz)}
 build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aL',new T.Float32BufferAttribute(this.l,1));return g}}
/* تموّج البناء الطيني: إزاحة تعتمد على الموضع وحده، فتبقى القطع متلاصقة */
const wob=(x,y,z,a)=>a==0?.026*sin(y*1.9+z*1.3+x*.4)+.011*sin(y*5.3-z*4.1+x*2):a==1?.016*sin(x*1.7+z*1.5)+.008*sin(x*4.7-z*5.1):.026*sin(y*1.8-x*1.4+z*.5+2)+.011*sin(y*5.1+x*4.3-z*2+1);
/* العالم: رؤوس مفهرسة ومقسّمة (كل ٠٫٦م) لتحمل الإضاءة المخبوزة، ومجمّعة في مربعات للرسم */
const SEG=.95;
class WGeo{constructor(){this.p=[];this.n=[];this.c=[];this.l=[];this.t=[];this.d=[]/* تفاصيل تُرسم للقريب فقط */}
 vert(x,y,z,nx,ny,nz,L){if(L==1||L==8||L==15||L==14){const X=x,Y=y,Z=z,e=.05,k=L==14?.5:1,f=(a,b,c)=>nx*wob(a,b,c,0)+ny*wob(a,b,c,1)+nz*wob(a,b,c,2),f0=f(X,Y,Z),gx=(f(X+e,Y,Z)-f0)/e*k,gy=(f(X,Y+e,Z)-f0)/e*k,gz=(f(X,Y,Z+e)-f0)/e*k,gn=gx*nx+gy*ny+gz*nz;x+=wob(X,Y,Z,0)*k;y+=wob(X,Y,Z,1)*k;z+=wob(X,Y,Z,2)*k;nx-=gx-gn*nx;ny-=gy-gn*ny;nz-=gz-gn*nz;const l=hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l}
  this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(_c.r,_c.g,_c.b);this.l.push(L);return this.l.length-1}
 add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.clone();g.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)));_c.set(col);const P=g.attributes.position.array,Q=g.attributes.normal.array,L=this.L??LAYER[col]??1,b=this.l.length,n=P.length/3;for(let i=0;i<n;i++)this.vert(P[i*3],P[i*3+1],P[i*3+2],Q[i*3],Q[i*3+1],Q[i*3+2],L);if(g.index)for(const i of g.index.array)this.t.push(b+i);else for(let i=0;i<n;i++)this.t.push(b+i);return this}
 cyl(x,y,z,r,h,col,rx=0,rz=0,seg=10,r2=r){return this.add(new T.CylinderGeometry(r2,r,h,seg,h>2&&!rx&&!rz?ceil(h/1.2):1),col,x,y,z,rx,0,rz)}
 box(x,y,z,w,h,d,col,rx=0,ry=0,rz=0,sk=0){const L=this.L??LAYER[col]??1,S=[w/2,h/2,d/2],rot=rx||ry||rz;_c.set(col);if(rot)_m.makeRotationFromEuler(_e.set(rx,ry,rz));const M=_m.elements,mn=min(w,h,d),mx=max(w,h,d);
  const P=(a,b,c,n0,n1,n2)=>{if(rot){const X=a*M[0]+b*M[4]+c*M[8],Y=a*M[1]+b*M[5]+c*M[9],Z=a*M[2]+b*M[6]+c*M[10];a=X;b=Y;c=Z;const q=n0*M[0]+n1*M[4]+n2*M[8],r=n0*M[1]+n1*M[5]+n2*M[9],s=n0*M[2]+n1*M[6]+n2*M[10];n0=q;n1=r;n2=s}return this.vert(x+a,y+b,z+c,n0,n1,n2,L)};
  if(mx<1.7&&mn>.055||mn>.04&&mn<.2&&(L==3||L==12||L==13)){/* حواف مشطوفة بأسطح ملساء */const bv=min(L==1||L==8||L==15?.05:L==6?.07:.014,mn*.28),I=[];const V={};for(let f=0;f<6;f++){const a=f>>1,s=f&1?1:-1,u=(a+1)%3,v=(a+2)%3;for(const su of[-1,1])for(const sv of[-1,1]){const q=[0,0,0],n=[0,0,0];q[a]=s*S[a];q[u]=su*(S[u]-bv);q[v]=sv*(S[v]-bv);n[a]=s;const k=[0,0,0];k[a]=s;k[u]=su;k[v]=sv;V[a+k.join()]=P(...q,...n)}
     const g=(su,sv)=>{const k=[0,0,0];k[a]=s;k[u]=su;k[v]=sv;return V[a+k.join()]},A=g(-1,-1),B=g(1,-1),C=g(1,1),D=g(-1,1);s>0?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)}
    for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const sa of[-1,1])for(const sb of[-1,1]){const g=(ax,sc)=>{const k=[0,0,0];k[a]=sa;k[b]=sb;k[c]=sc;return V[ax+k.join()]},A=g(a,-1),B=g(b,-1),C=g(b,1),D=g(a,1);sa*sb>0?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)}}
    for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1]){const K=[i,j,k].join(),A=V[0+K],B=V[1+K],C=V[2+K];i*j*k>0?I.push(A,B,C):I.push(A,C,B)}
    const o=mn<.3&&mx<1.7||mn<.1?this.d:this.t;for(const i of I)o.push(i);return this}
  for(let f=0;f<6;f++){if(sk&(1<<f))continue;const a=f>>1,s=f&1?1:-1,u=(a+1)%3,v=(a+2)%3,U=S[u]*2,W=S[v]*2,nu=U<1.15?1:ceil(U/SEG-.02),nv=W<1.15?1:ceil(W/SEG-.02),b=this.l.length;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=[0,0,0],n=[0,0,0];q[a]=s*S[a];q[u]=(i/nu-.5)*U;q[v]=(j/nv-.5)*W;n[a]=s;P(...q,...n)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=b+j*(nu+1)+i,k=o+nu+1;s>0?this.t.push(o,o+1,k+1,o,k+1,k):this.t.push(o,k+1,o+1,o,k,k+1)}}return this}}
const ceil=Math.ceil;
