/* ===== أدوات عامة ===== */
const $=i=>document.getElementById(i),T=THREE,{sin,cos,PI,abs,min,max,hypot,floor,sqrt,random:R}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const angd=(a,b)=>{let d=(a-b)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d};
let _s=7;const sr=()=>{_s=(_s*16807)%2147483647;return _s/2147483647},pick=a=>a[floor(R()*a.length)],spick=a=>a[floor(sr()*a.length)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sam_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sam_'+k,JSON.stringify(v))}catch{}}};
const HOST=/[?&]tn=1/.test(location.search)&&parent!==self?m=>parent.postMessage(m,location.origin):null;
const NET={role:null};
const TOUCH=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window&&innerWidth<1100;

/* ===== الأسلحة ===== */
const W={
 fist:{n:'القبضة',d:20,r:.5,mag:Infinity,sp:0,rg:2.4,rl:0,id:1.6},
 pistol:{n:'مسدس',d:20,r:.19,mag:12,sp:.013,rg:80,rl:1.2,id:16,sy:.085},
 smg:{n:'رشاش خفيف',d:14,r:.085,mag:32,sp:.024,rg:100,rl:1.6,id:16,auto:1,sy:.115},
 rifle:{n:'بندقية',d:24,r:.115,mag:30,sp:.012,rg:200,rl:2,id:32,auto:1,sy:.116},
 shotgun:{n:'خرطوش',d:9,r:.85,mag:6,sp:.065,rg:38,rl:2.3,id:7,pel:9,sy:.085},
 sniper:{n:'قناصة',d:95,r:1.35,mag:5,sp:.045,rg:420,rl:2.6,id:60,sy:.13}};
const GK=['pistol','smg','rifle','shotgun','sniper'],KINDS=[...GK,'ammo','med','armor'];
const KN={ammo:'ذخيرة',med:'عدة إصلاح',armor:'درع'};

/* ===== الأرض: عنيزة ومعالمها =====
   الشمال -z والشرق +x. وادي الرمة شمالًا، ونفود الغميس غربًا، والشقيقة وغضاها جنوبًا، وصفراء عنيزة شرقًا،
   وسبخة العوشزية شمال شرق، والبلد في الوسط. المسافات مضغوطة لتناسب اللعب، وليست خريطة مساحية. */
const HALF=340,N=170,CELL=4,H=new Float32Array((N+1)*(N+1));
const hash=(x,y)=>{let s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const vn=(x,y)=>{const a=floor(x),b=floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hash(a,b),hash(a+1,b),u),lerp(hash(a,b+1),hash(a+1,b+1),u),v)};
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1,y*2.1)*.28+vn(x*4.3,y*4.3)*.17;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const LAKE={x:196,z:-158,r:44};
const wadiZ=x=>-212+24*sin(x*.011)+9*sin(x*.031+1);
const dune=(x,z,f)=>{const w=fbm(x*.012,z*.012)*5.5,a=1-abs(sin((x*.8+z*.35)*f+w));return a*a*(.55+.9*fbm(x*.02+7,z*.02))};
const WEST=(x,z)=>ss(-118,-190,x+(fbm(z*.02,3)-.5)*50)*(1-ss(95,150,z)*.8),SOUTH=(x,z)=>ss(140,195,z+(fbm(x*.02,8)-.5)*40)*ss(-190,-120,x),EAST=(x,z)=>ss(168,196,x+(fbm(z*.03,11)-.5)*46)*ss(-95,-70,z)*(1-ss(105,135,z));
function rawH(x,z){const r=hypot(x,z);let h=4.2+fbm(x*.011,z*.011+4)*7;
 h+=WEST(x,z)*(3+dune(x,z,.03)*19)+SOUTH(x,z)*(1+dune(x+40,z,.042)*9);
 h+=EAST(x,z)*(12+fbm(x*.05,z*.05)*6);
 const w=abs(z-wadiZ(x));h=lerp(h,2.1+fbm(x*.05,z*.05)*1.1,1-ss(13,38,w));
 h+=ss(292,390,r)*(8+dune(x,z,.026)*20)*ss(18,60,w);
 const l=hypot(x-LAKE.x,z-LAKE.z)+(fbm(x*.045,z*.045)-.5)*26;return lerp(.35+ss(12,LAKE.r,l)*1.1,h,ss(LAKE.r-4,LAKE.r+34,l))}
const POI=[{n:'سوق المسوكف',x:12,z:6,r:62,c:10,t:'souq'},{n:'المستودعات',x:142,z:160,r:30,c:1,t:'port'},{n:'المزارع',x:-122,z:142,r:52,c:6,t:'farm'},{n:'قرية الغضا',x:24,z:214,r:46,c:5,t:'camp'},{n:'صفراء عنيزة',x:226,z:22,r:40,c:3},{n:'بيت البسام',x:-92,z:20,r:26,c:2,t:'bassam'},{n:'العوشزية',x:150,z:-112,r:36,c:4},{n:'وادي الرمة',x:-30,z:-172,r:46,c:4},{n:'نفود الغميس',x:-226,z:-60,r:46,c:2},{n:'ميدان الساعة',x:72,z:72,r:24,c:0,t:'clock'}];
const PT=t=>POI.find(p=>p.t==t);
const houses=[];
for(const p of POI)for(let i=0,t=0;i<p.c&&t<400;t++){const a=sr()*2*PI,q=sqrt(p.t=='souq'?.3+sr()*.7:p.t=='bassam'?.62+sr()*.38:sr())*p.r,x=p.x+cos(a)*q,z=p.z+sin(a)*q,w=6.5+sr()*4,d=6+sr()*4;
 if(rawH(x,z)<2.6||p.t=='souq'&&abs(x-p.x)<34&&abs(z-p.z)<27||p.t=='bassam'&&abs(x-p.x)<22&&abs(z-p.z)<20||hypot(x-72,z-72)<32||houses.some(h=>hypot(h.x-x,h.z-z)<15))continue;houses.push({x,z,w,d,k:floor(sr()*4),p,st:sr()<.55});i++}
for(let i=0,t=0;i<16&&t<600;t++){const x=(sr()-.5)*520,z=(sr()-.5)*520;if(rawH(x,z)<3||rawH(x,z)>30||hypot(x-72,z-72)<34||houses.some(h=>hypot(h.x-x,h.z-z)<32))continue;houses.push({x,z,w:6.5+sr()*3,d:6+sr()*3,k:floor(sr()*4),p:null,st:sr()<.5});i++}
const pads=houses.map(h=>(h.y=max(2,rawH(h.x,h.z)),{x:h.x,z:h.z,y:h.y,r:8.5,f:9}));
for(const p of POI){const r={port:33,souq:33,bassam:20,clock:23}[p.t];if(r){const y=max(3.4,rawH(p.x,p.z));p.y=y;houses.forEach((h,i)=>{if(h.p==p&&p.t!='bassam'){h.y=lerp(h.y,y,p.t=='port'?1:.6);pads[i].y=h.y}});pads.unshift({x:p.x,z:p.z,y,r,f:22})}}
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*CELL-HALF,z=j*CELL-HALF;let h=rawH(x,z);
 for(const p of pads){const d=hypot(x-p.x,z-p.z);if(d<p.r+p.f){const k=clamp((d-p.r)/p.f,0,1);h=lerp(p.y,h,k*k*(3-2*k))}}H[j*(N+1)+i]=h}
function hAt(x,z){const u=clamp((x+HALF)/CELL,0,N-.001),v=clamp((z+HALF)/CELL,0,N-.001),i=floor(u),j=floor(v),a=u-i,b=v-j,o=j*(N+1)+i,h00=H[o],h11=H[o+N+2];
 return a>b?h00+(H[o+1]-h00)*a+(h11-H[o+1])*b:h00+(H[o+N+1]-h00)*b+(h11-H[o+N+1])*a}

/* ===== مجسّمات الاصطدام وشبكة البحث ===== */
const boxes=[],GC=8,GN=85,grid=Array.from({length:GN*GN},()=>[]);
const gi=v=>clamp(floor((v+HALF)/GC),0,GN-1);
function solid(x0,x1,y0,y1,z0,z1){const b={x0,x1,y0,y1,z0,z1,m:0};boxes.push(b);for(let j=gi(z0);j<=gi(z1);j++)for(let i=gi(x0);i<=gi(x1);i++)grid[j*GN+i].push(b)}
let mark=0;
function rayBox(b,ox,oy,oz,ix,iy,iz){let a=(b.x0-ox)*ix,c=(b.x1-ox)*ix,n=min(a,c),f=max(a,c);a=(b.y0-oy)*iy;c=(b.y1-oy)*iy;n=max(n,min(a,c));f=min(f,max(a,c));a=(b.z0-oz)*iz;c=(b.z1-oz)*iz;n=max(n,min(a,c));f=min(f,max(a,c));return f>=max(n,0)?max(n,0):Infinity}
function rayBoxes(ox,oy,oz,dx,dy,dz,L){dx=dx||1e-7;dy=dy||1e-7;dz=dz||1e-7;const ix=1/dx,iy=1/dy,iz=1/dz;mark++;let best=L,i=floor((ox+HALF)/GC),j=floor((oz+HALF)/GC),t=0;
 const si=dx>0?1:-1,sj=dz>0?1:-1;let tx=((i+(dx>0))*GC-HALF-ox)*ix,tz=((j+(dz>0))*GC-HALF-oz)*iz;const ax=abs(GC*ix),az=abs(GC*iz);
 while(t<best){if(i>=0&&j>=0&&i<GN&&j<GN)for(const b of grid[j*GN+i])if(b.m!==mark){b.m=mark;const q=rayBox(b,ox,oy,oz,ix,iy,iz);if(q<best)best=q}
  if(tx<tz){t=tx;tx+=ax;i+=si}else{t=tz;tz+=az;j+=sj}}return best}
function rayWorld(ox,oy,oz,dx,dy,dz,L){let b=rayBoxes(ox,oy,oz,dx,dy,dz,L);for(let t=1.5,p=0;t<b+1.5;t+=1.5+t*.02){const q=min(t,b),y=oy+dy*q;if(y>70&&dy>0)break;if(y<hAt(ox+dx*q,oz+dz*q)){let a=p,c=q;for(let k=0;k<5;k++){const m=(a+c)/2;oy+dy*m<hAt(ox+dx*m,oz+dz*m)?c=m:a=m}return c}p=q;if(q==b)break}return b}
function groundAt(x,z,y){let g=max(hAt(x,z),-1);for(const b of grid[gi(z)*GN+gi(x)])if(b.y1<=y+.5&&b.y1>g&&x>b.x0-.22&&x<b.x1+.22&&z>b.z0-.22&&z<b.z1+.22)g=b.y1;return g}
function push(e){const r=.36;for(let j=gi(e.z-r);j<=gi(e.z+r);j++)for(let i=gi(e.x-r);i<=gi(e.x+r);i++)for(const b of grid[j*GN+i]){if(e.y+1.7<=b.y0||e.y+.46>=b.y1)continue;const cx=clamp(e.x,b.x0,b.x1),cz=clamp(e.z,b.z0,b.z1);let dx=e.x-cx,dz=e.z-cz,d=dx*dx+dz*dz;if(d>=r*r)continue;
  if(d>1e-8){d=sqrt(d);e.x=cx+dx/d*r;e.z=cz+dz/d*r}else{const m=[e.x-b.x0,b.x1-e.x,e.z-b.z0,b.z1-e.z],k=m.indexOf(min(...m));if(k==0)e.x=b.x0-r;else if(k==1)e.x=b.x1+r;else if(k==2)e.z=b.z0-r;else e.z=b.z1+r}}}

/* ===== باني الأشكال ===== */
const _c=new T.Color(),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3();
const LAYER={'#5b3d28':3,'#7d5a36':3,'#6b4427':3,'#4c2f1b':3,'#66684c':3,'#7c3035':6,'#efe0c4':1,'#4b4c55':5,'#d79a25':5,'#ddd':5,'#ddd5c8':5,'#cfc9bf':5,'#a63a30':5,'#222':5};
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.l=[]}
 add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)));_c.set(col);const P=g.attributes.position.array,Q=g.attributes.normal.array;for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(Q[i])}const L=this.L??LAYER[col]??1;for(let i=0;i<P.length/3;i++){this.c.push(_c.r,_c.g,_c.b);this.l.push(L)}return this}
 box(x,y,z,w,h,d,col,rx=0,ry=0,rz=0){return this.add(BX,col,x,y,z,rx,ry,rz,w,h,d)}
 cyl(x,y,z,r,h,col,rx=0,rz=0,seg=10,r2=r){return this.add(new T.CylinderGeometry(r2,r,h,seg),col,x,y,z,rx,0,rz)}
 build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aL',new T.Float32BufferAttribute(this.l,1));return g}}
const BX=new T.BoxGeometry(1,1,1);
const palms=[];const world=new Geo(),glow=new Geo();
const lootSpots=[];
const MUD=['#b08a63','#b8946c','#a68059','#bd9d78'],TEAL='#6a4a30',WOOD='#5b3d28';
function sbox(x,y,z,w,h,d,c){world.box(x,y,z,w,h,d,c);solid(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2)}

function house(h){const{x,z,w,d,k,y}=h,col=spick(MUD),rot=(a,b)=>k==0?[a,b]:k==1?[-b,a]:k==2?[-a,-b]:[b,-a],odd=k%2;
 const B=(a,b,y0,y1,ww,dd,c=col,s=1)=>{const[p,q]=rot(a,b),W2=odd?dd:ww,D2=odd?ww:dd;(s?sbox:(...v)=>world.box(...v))(x+p,y+(y0+y1)/2,z+q,W2,y1-y0,D2,c)};
 const wall=(ax,at,f,t,y0,y1,holes)=>{let c=f;const S=(a,b,p,q)=>{if(b-a>.02&&q-p>.02)ax?B((a+b)/2,at,p,q,b-a,.3):B(at,(a+b)/2,p,q,.3,b-a)};for(const o of holes){S(c,o.c-o.w/2,y0,y1);S(o.c-o.w/2,o.c+o.w/2,y0,y0+o.b);S(o.c-o.w/2,o.c+o.w/2,y0+o.t,y1);c=o.c+o.w/2}S(c,t,y0,y1)};
 const hw=w/2,hd=d/2,dx=(sr()-.5)*(w-4),win=c=>({c,w:1.4,b:1.05,t:2.15});
 B(0,0,-2,.12,w+.5,d+.5,'#8f6d4b');
 wall(1,-hd,-hw,hw,.12,3,[{c:dx,w:1.8,b:0,t:2.35}]);
 wall(1,hd,-hw,hw,.12,3,[win(-hw/2),win(hw/2)]);wall(0,-hw,-hd,hd,.12,3,[win(0)]);wall(0,hw,-hd,hd,.12,3,h.st?[]:[win(0)]);
 B(0,0,3,3.2,w+.3,d+.3,'#9c7450');
 wall(1,-hd,-hw,hw,3.2,3.85,[]);wall(1,hd,-hw,hw,3.2,3.85,[]);wall(0,-hw,-hd,hd,3.2,3.85,[]);wall(0,hw,-hd,hd,3.2,3.85,h.st?[{c:-hd+4,w:1.7,b:0,t:.65}]:[]);
 for(const a of[-1,1])for(const b of[-1,1]){const[p,q]=rot(a*hw,b*hd);world.box(x+p,y+4.02,z+q,.62,.34,.62,col);world.box(x+p,y+4.32,z+q,.4,.3,.4,col);world.box(x+p,y+4.58,z+q,.2,.26,.2,'#e6d6ba')}
 for(const[ax,L]of[[1,w],[0,d]])for(let a=-L/2+1.1;a<L/2-.8;a+=1.25)for(const s of[-1,1]){if(!ax&&s>0&&h.st)continue;const[p,q]=ax?rot(a,s*hd):rot(s*hw,a);world.box(x+p,y+3.95,z+q,.4,.22,.4,col);world.box(x+p,y+4.13,z+q,.2,.2,.2,'#dcc9a8')}
 for(let a=-hw+.7;a<hw;a+=.95)B(a,-hd-.32,2.72,2.88,.15,.5,WOOD,0);
 B(dx-.98,-hd-.05,.12,2.45,.14,.36,TEAL,0);B(dx+.98,-hd-.05,.12,2.45,.14,.36,TEAL,0);B(dx,-hd-.05,2.36,2.52,2.1,.36,TEAL,0);
 for(let a=-hw+.4;a<hw-.2;a+=.6){B(a,-hd-.155,2.5,2.62,.3,.03,'#dcc9a8',0);B(a,-hd-.155,2.62,2.72,.14,.03,'#dcc9a8',0)}
 if(h.st)for(let i=0;i<8;i++)B(hw+.8,-hd+.5+i*.5,-1.5,.4*(i+1),1.3,.5);
 {const[p,q]=rot(dx+1.2,-hd-.2);glow.box(x+p,y+2.1,z+q,.13,.2,.13,'#ffb45e')}
 B(hw-.9,hd-.8,.12,.95,1,.9,WOOD);B(-hw+1,hd-.7,.12,.6,1.3,.7,'#7c3035');
 if(h.fix)houses.push(h);let[p,q]=rot(dx,-hd-1.7);h.ox=x+p;h.oz=z+q;[p,q]=rot(dx,-hd+1.3);h.ix=x+p;h.iz=z+q;h.hx=(odd?d:w)/2;h.hz=(odd?w:d)/2;
 const n=2+floor(sr()*3);for(let i=0;i<n;i++){const[a,b]=rot((sr()-.5)*(w-2.6),(sr()-.6)*(d-3));lootSpots.push({x:x+a,y:y+.12,z:z+b,h})}
 if(h.st){const[a,b]=rot(0,0);lootSpots.push({x:x+a,y:y+3.2,z:z+b,roof:1})}}
houses.slice().forEach(house);
const CC=['#6e2f2a','#2c4f69','#39553f','#8a6530','#6b665f'];CC.forEach(c=>LAYER[c]=5);
function container(x,y,z,o,c){world.L=5;const L=6.2,w=2.5,h=2.6,a=o?w:L,b=o?L:w;sbox(x,y+h/2,z,a,h,b,c);const d='#'+new T.Color(c).multiplyScalar(.8).getHexString();
 for(let i=-L/2+.3;i<L/2;i+=.42)for(const s of[-1,1])o?world.box(x+s*(w/2+.03),y+h/2,z+i,.08,h-.3,.2,d):world.box(x+i,y+h/2,z+s*(w/2+.03),.2,h-.3,.08,d);
 for(const s of[-1,1]){o?world.box(x,y+h/2,z+s*(L/2+.03),.07,h-.2,.1,'#ddd'):world.box(x+s*(L/2+.03),y+h/2,z,.1,h-.2,.07,'#ddd')}world.L=undefined}
function lamp(x,z,y=hAt(x,z)){sbox(x,y+3.4,z,.13,6.8,.13,'#4b4c55');world.box(x,y+6.8,z,1.9,.14,.5,'#4b4c55');glow.box(x-.6,y+6.7,z,.55,.12,.4,'#fff0cf');glow.box(x+.6,y+6.7,z,.55,.12,.4,'#fff0cf')}
{const P=PT('port');/* المستودعات */
 world.L=4;world.box(P.x,P.y-.93,P.z,62,2,62,'#8d8376');world.L=undefined;solid(P.x-31,P.x+31,P.y-1.9,P.y+.07,P.z-31,P.z+31);
 const near=(x,z,r)=>houses.some(h=>hypot(h.x-x,h.z-z)<r);
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=P.x+i*11+(sr()-.5)*3,z=P.z+j*10.5+(sr()-.5)*3;if(sr()<.2||near(x,z,11))continue;const o=sr()<.4;container(x,P.y+.07,z,o,spick(CC));if(sr()<.3)container(x+.3,P.y+2.67,z,o,spick(CC));if(sr()<.6)lootSpots.push({x:x+(o?2.4:0),y:P.y+.07,z:z+(o?0:2.4)})}
 for(const[a,b]of[[-29,0],[29,8],[0,-29]])lamp(P.x+a,P.z+b,P.y+.07)}
/* رواق بأعمدة وعقود طينية، بدكاكين خلفه */
const archG=(()=>{const s=new T.Shape();s.moveTo(-1.5,0);s.lineTo(-1.5,3.3);s.lineTo(1.5,3.3);s.lineTo(1.5,0);s.lineTo(1.12,0);s.lineTo(1.12,1.75);s.quadraticCurveTo(1.05,2.5,0,2.86);s.quadraticCurveTo(-1.05,2.5,-1.12,1.75);s.lineTo(-1.12,0);return new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:false,curveSegments:7}).translate(0,0,-.21)})();
function arcade(cx,cz,y,L,k,c){/* الواجهة باتجاه -z محليًا */const rot=(a,b)=>k==0?[a,b]:k==1?[-b,a]:k==2?[-a,-b]:[b,-a],o=k%2,B=(a,b,y0,y1,w,d,cl=c,sol=1)=>{const[p,q]=rot(a,b);(sol?sbox:(...v)=>world.box(...v))(cx+p,y+(y0+y1)/2,cz+q,o?d:w,y1-y0,o?w:d,cl)};
 const n=round3(L);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*3,[p,q]=rot(a,-1.7);world.add(archG,c,cx+p,y,cz+q,0,-k*PI/2);const[u,v]=rot(a,-1.7);const X=cx+u,Z=cz+v;solid(X-(o?.21:1.5),X+(o?.21:1.5),y+2.6,y+3.3,Z-(o?1.5:.21),Z+(o?1.5:.21));
  B(a,1.72,.1,2.2,1.5,.12,i%3==1?'#7d5a36':WOOD,0);for(let j=-2;j<=2;j++)B(a+j*.3,1.64,.15,2.15,.04,.05,'#3c281a',0);B(a,1.62,2.3,2.42,1.7,.1,'#dcc9a8',0);
  if(sr()<.45){B(a+.9,1.1,0,.75,.7,.7,'#7d5a36');B(a+.9,1.1,.75,.95,.6,.6,spick(['#4a2a18','#7a4a22','#8a7a3a','#6b2f22']),0)}if(sr()<.4)B(a-.6,.5,.02,.05,1.5,1.1,spick(['#7c3035','#5c2528']),0);if(sr()<.35){const[r1,r2]=rot(a+.2,.2);lootSpots.push({x:cx+r1,y:y+.05,z:cz+r2})}}
 for(let i=0;i<=n;i++){const a=(i-n/2)*3,[u,v]=rot(a,-1.7);solid(cx+u-.4,cx+u+.4,y,y+3.3,cz+v-.4,cz+v+.4)}
 B(0,2,-1,3.3,n*3,.45);B(0,.15,3.3,3.55,n*3+.5,4.3,'#94714f');for(const b of[-1.95,2.1])B(0,b,3.55,4,n*3+.5,.3);for(let i=0;i<n*2;i++)B((i-n+.5)*1.5,-2,4,4.25,.42,.32,c,0),B((i-n+.5)*1.5,-2,4.25,4.45,.2,.2,'#dcc9a8',0);for(let i=0;i<n*2;i++)B((i-n+.5)*1.5,-2.25,3.05,3.18,.13,.7,WOOD,0)}
const round3=L=>Math.round(L/3);
{const P=PT('souq'),y=P.y,c='#b4906a';/* سوق المسوكف */
 arcade(P.x-14.5,P.z-19,y,15,2,c);arcade(P.x+14.5,P.z-19,y,15,2,c);arcade(P.x-14.5,P.z+19,y,15,0,c);arcade(P.x+14.5,P.z+19,y,15,0,c);arcade(P.x-24.5,P.z,y,24,1,c);arcade(P.x+24.5,P.z,y,24,3,c);
 for(const s of[-1,1])for(const t of[-1,1]){sbox(P.x+s*5.6,y+2.6,P.z+t*19.4,2.4,5.2,4.4,c);world.box(P.x+s*5.6,y+5.4,P.z+t*19.4,1.6,.4,3,c);world.box(P.x+s*5.6,y+5.75,P.z+t*19.4,.8,.35,1.6,'#dcc9a8')}
 for(const t of[-1,1]){sbox(P.x,y+4.6,P.z+t*19.4,9,1.1,1,c);for(let i=-4;i<=4;i++)world.box(P.x+i,y+5.3,P.z+t*19.4,.45,.3,.6,c),world.box(P.x+i,y+5.55,P.z+t*19.4,.22,.22,.3,'#dcc9a8')}
 /* بسطات وسط الساحة */
 for(const[a,b]of[[-9,-6],[8,-7],[-8,7],[9,6],[0,0]]){const x=P.x+a,z=P.z+b;for(const s of[-1.4,1.4])for(const t of[-1,1])world.cyl(x+s,y+1.2,z+t,.05,2.4,WOOD,0,0,6);world.box(x,y+2.42,z,3.3,.05,2.5,spick(['#7c3035','#8a6f4a','#5c2528']),.09);sbox(x,y+.42,z,2.6,.84,1.1,'#7d5a36');for(let i=0;i<5;i++)world.box(x-1+i*.5,y+.92,z+(sr()-.5)*.2,.4,.16,.7,spick(['#4a2a18','#6b3a1c','#8a7a3a','#a08a5a']));lootSpots.push({x:x+1.9,y:y+.02,z:z+1.3})}
 for(const s of[-1,1]){lamp(P.x+s*15,P.z,y)}}
{const P=PT('bassam'),y=P.y,c='#bb9a74';/* بيت البسام: بيت طين كبير بدورين وحوش */
 const w=(x,z,a,b,y0,y1,cl=c)=>sbox(P.x+x,y+(y0+y1)/2,P.z+z,a,y1-y0,b,cl);
 for(const[z0,h]of[[-15,3.2],[15,3.2]]){if(z0<0){w(-9.5,z0,15,.5,-1,h);w(9.5,z0,15,.5,-1,h);w(0,z0,4,.7,2.7,h+.9)}else w(0,z0,34,.5,-1,h)}w(17,0,.5,30,-1,3.2);w(-17,8,.5,14,-1,3.2);
 house({x:P.x-8,z:P.z-7,y,w:14,d:12,k:3,st:0,p:P,big:1,fix:1});
 const X=-8,Z=-7;/* الدور الثاني */w(X-1.5,Z+6.05,9,.3,3.2,6.3);w(X-5.9,Z,.3,12,3.2,6.3);w(X-1.5,Z-6.05,9,.3,3.2,6.3);w(X+3,Z-4,.3,4.2,3.2,6.3);w(X+3,Z+4,.3,4.2,3.2,6.3);w(X+3,Z,.3,4,5.5,6.3);w(X-1.5,Z,9.4,12.6,6.3,6.5,'#94714f');
 for(let i=0;i<9;i++){world.box(P.x+X-5.4+i,y+6.65,P.z+Z+6.1,.5,.3,.4,c);world.box(P.x+X-5.4+i,y+6.95,P.z+Z+6.1,.25,.3,.25,'#e6d6ba');world.box(P.x+X-5.4+i,y+6.65,P.z+Z-6.1,.5,.3,.4,c);world.box(P.x+X-5.4+i,y+6.95,P.z+Z-6.1,.25,.3,.25,'#e6d6ba')}
 for(let i=0;i<16;i++)w(X+6.9,Z+6-i*.62-.2,1.5,.66,-1,.205*(i+1));/* درج الحوش */
 for(let i=-3;i<=3;i++)for(const j of[4.4,5.2])world.box(P.x+X-1.5+i*1.1,y+j,P.z+Z+6.22,.3,.34,.04,'#2b1d14');
 for(const[a,b]of[[8,-8],[8,0],[8,8],[-8,10],[0,10]]){world.L=4;world.box(P.x+a,y+.02,P.z+b,3,.04,3,'#7a6146');world.L=undefined;if(a>0||b>5)lootSpots.push({x:P.x+a+1.3,y:y+.04,z:P.z+b+1})}
 for(const a of[-3,3])lootSpots.push({x:P.x+X-1,y:y+3.2,z:P.z+Z+a,roof:1});}
{const P=PT('clock'),y=P.y,D=(r,h,y1,c,L)=>{world.L=L;world.cyl(P.x,y1-h/2,P.z,r,h,c,0,0,48);world.L=undefined};
 /* ميدان الساعة: عمود الساعة على هيئته المعروفة (واجهة خضراء مضيئة وصندوق أرقام رقمي) وسط نافورة */
 D(22,.5,y+.05,'#8f8a82',4);D(21.6,.5,y+.09,'#b9a88f',1);D(15.5,.5,y+.12,'#9d8568',1);D(14.9,.5,y+.15,'#c2b196',1);solid(P.x-15.6,P.x+15.6,y-1,y+.13,P.z-15.6,P.z+15.6);
 for(let i=0;i<20;i++){const a=i*PI/10,x=P.x+cos(a)*7.3,z=P.z+sin(a)*7.3;world.box(x,y+.36,z,.55,.72,2.4,'#cdbfa8',0,-a);world.box(x,y+.76,z,.75,.09,2.5,'#a88f6e',0,-a);solid(x-.62,x+.62,y-.5,y+.8,z-.62,z+.62)}
 world.L=1;D(7,.5,y+.2,'#4f7f86',1);const c='#d3cbbd',c2='#b7ad9c';
 sbox(P.x,y+.75,P.z,4.4,1.5,4.4,c2);world.box(P.x,y+1.56,P.z,4.7,.14,4.7,c);sbox(P.x,y+11,P.z,1.9,19.2,1.9,c);
 for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){const w=dx?.26:1.5,d=dx?1.5:.26;world.box(P.x+dx*1.02,y+9.7,P.z+dz*1.02,dx?.2:1.78,15.6,dx?1.78:.2,'#39443d');for(let i=0;i<13;i++)glow.box(P.x+dx*1.1,y+2.6+i*1.18,P.z+dz*1.1,w,1.06,d,i%2?'#0c5a2c':'#0f6a35');world.box(P.x+dx*1.12,y+17.75,P.z+dz*1.12,dx?.7:2.5,.22,dx?2.5:.7,c)}
 world.box(P.x,y+19.3,P.z,1.5,1.6,1.5,c2);sbox(P.x,y+21.1,P.z,3.5,2.1,3.5,'#2c2d30');for(const t of[-1.14,1.14])world.box(P.x,y+21.1+t,P.z,3.9,.22,3.9,c);world.box(P.x,y+22.5,P.z,1.4,.5,1.4,c2);world.L=undefined;
 P.led=[P.x,y+21.1,P.z];
 for(let i=0;i<8;i++){const a=i*PI/4+.39,x=P.x+cos(a)*18.4,z=P.z+sin(a)*18.4;world.box(x,y+.35,z,1.5,.55,1.5,'#b9a88f',0,-a);palms.push([x,y+.3,z,.82,i]);solid(x-.75,x+.75,y-.5,y+.62,z-.75,z+.75);solid(x-.25,x+.25,y,y+5.4,z-.25,z+.25)}
 for(let i=0;i<4;i++){const a=i*PI/2+.0;lamp(P.x+cos(a)*20,P.z+sin(a)*20,y+.09);const b=a+.62,x=P.x+cos(b)*12.2,z=P.z+sin(b)*12.2;world.box(x,y+.52,z,.6,.1,2.2,'#7d5a36',0,-b);world.box(x,y+.32,z,.45,.36,1.9,c2,0,-b);solid(x-.7,x+.7,y,y+.57,z-.7,z+.7);lootSpots.push({x:P.x+cos(b)*13.6,y:y+.17,z:P.z+sin(b)*13.6})}}
{const P=PT('camp');/* قرية الغضا */for(let i=0;i<7;i++){const a=i*.9,x=P.x+cos(a)*(16+i*3),z=P.z+sin(a)*(16+i*3),y=hAt(x,z);if(houses.some(h=>hypot(h.x-x,h.z-z)<10))continue;world.L=6;/* بيت شعر */const ry=sr()*.6-.3;for(const t of[-1,1])world.box(x,y+1.75,z+t*1.45,8,.06,3.1,'#2a2321',t*.36,0,0);world.box(x,y+1.1,z+2.75,8,1.5,.05,i%2?'#3a2c2b':'#5c2528');for(const e of[-3.95,3.95])world.box(x+e,y+1,z+.6,.05,1.7,4,'#2a2321');world.box(x,y+.05,z,7,.05,3.6,'#7c3035');world.L=undefined;for(const e of[-3.6,0,3.6])world.cyl(x+e,y+1.1,z,.05,2.3,WOOD,0,0,6),world.cyl(x+e,y+.8,z-2.7,.045,1.7,WOOD,0,0,6);solid(x-4,x+4,y-1,y+1.8,z+2.6,z+2.9);lootSpots.push({x:x+1,y:0,z,g:1})}}
/* سواتر وصناديق وصخور ونخيل */
const shrubs=[];const free=(x,z,r)=>hAt(x,z)>1.6&&!houses.some(h=>hypot(h.x-x,h.z-z)<r)&&!POI.some(p=>p.t in{port:1,souq:1,bassam:1,clock:1}&&abs(x-p.x)<(p.t=='bassam'?21:p.t=='clock'?25:p.t=='port'?35:33)&&abs(z-p.z)<(p.t=='souq'?26:p.t=='bassam'?19:p.t=='clock'?25:35))&&abs(z-wadiZ(x))>9;
for(let i=0,t=0;i<150&&t<1500;t++){const p=sr()<.6?spick(POI):null,x=p?p.x+(sr()-.5)*p.r*2.4:(sr()-.5)*540,z=p?p.z+(sr()-.5)*p.r*2.4:(sr()-.5)*540;if(!free(x,z,9)||hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))>1.1)continue;const y=hAt(x,z);i++;
 if(sr()<.55){const o=sr()<.5,L=3+sr()*3;sbox(x,y+.2,z,o?L:.45,2,o?.45:L,spick(MUD))}else{sbox(x,y+.5,z,1.3,1.4,1.3,'#7d5a36');world.box(x,y+1.22,z,1.4,.08,1.4,WOOD);world.box(x,y+.2,z,1.4,.08,1.4,WOOD);if(sr()<.5)sbox(x+1.35,y+.3,z+.2,1,1,1,'#66684c')}
 if(sr()<.4)lootSpots.push({x:x+1.6,y:0,z:z+1.6,g:1})}
for(let i=0;i<34;i++)lootSpots.push({x:(sr()-.5)*480,y:0,z:(sr()-.5)*480,g:1});
for(const s of lootSpots)if(s.g){s.y=hAt(s.x,s.z);if(s.y<1)s.bad=1}
const rocks=[];
for(let i=0,t=0;i<130&&t<2000;t++){const m=sr()<.7,x=m?205+(sr()-.5)*120:(sr()-.5)*560,z=m?20+(sr()-.5)*210:(sr()-.5)*560;if(!free(x,z,10))continue;const s=.8+sr()*sr()*3.4,y=hAt(x,z);rocks.push([x,y+s*.25,z,s,sr()*6]);solid(x-s*.72,x+s*.72,y-2,y+s*.95,z-s*.72,z+s*.72);i++}
for(let i=0,t=0;i<330&&t<4000;t++){const f=sr();let x,z;if(f<.42){x=PT('farm').x+(sr()-.5)*122;z=PT('farm').z+(sr()-.5)*112}else{const p=sr()<.6?spick(POI):null;x=p?p.x+(sr()-.5)*p.r*3:(sr()-.5)*560;z=p?p.z+(sr()-.5)*p.r*3:(sr()-.5)*560}if(!free(x,z,7.5)||hAt(x,z)>13||WEST(x,z)>.3||SOUTH(x,z)>.35)continue;const s=.8+sr()*.5,y=hAt(x,z);palms.push([x,y,z,s,sr()*6]);solid(x-.25,x+.25,y-1,y+6.5*s,z-.25,z+.25);i++}
for(const p of POI.filter(p=>!p.t||p.t=='farm'))for(let i=0;i<4;i++){const x=p.x+(sr()-.5)*p.r*1.3,z=p.z+(sr()-.5)*p.r*1.3;if(free(x,z,8))lamp(x,z)}
/* شجر الغضا: غابته في الشقيقة، ومتفرق في الوادي والنفود */
for(let i=0,t=0;i<520&&t<6000;t++){const f=sr();let x,z;if(f<.6){x=(sr()-.4)*420;z=150+sr()*150}else if(f<.8){x=(sr()-.5)*560;z=wadiZ(x)+(sr()<.5?-1:1)*(10+sr()*26)}else{x=(sr()-.5)*600;z=(sr()-.5)*600}if(hypot(x,z)>325||!free(x,z,7))continue;const s=.7+sr()*sr()*1.7;shrubs.push([x,hAt(x,z)-.08,z,s,sr()*6]);i++}
