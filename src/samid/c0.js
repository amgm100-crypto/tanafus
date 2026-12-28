/* ===== حالة المباراة ===== */
const NM=['صقر','ذيب','رعد','برق','نمر','شهاب','عاصف','سهم','جسور','فهد','ليث','غيث','حازم','باتر','نسر','صخر','زلزال','بركان','هداج','سيّاف','ضاري','مقدام','سنام','طويق','أجا'];
let ents=[],loot=[],zone,plane,time=0,state='menu',me=null,feed=[],drop=null,alive=0,level=1,lootDirty=true,winner=null,spectate=null,shake=0;
const PH=[[45,38,225,1],[32,32,145,2],[26,28,88,3],[22,24,48,5],[16,20,20,8],[12,24,0,12]];
/* العدد يحدد مساحة اللعب ومدة المراحل، عشان تبقى الكثافة نفسها مع 5 أو مع 50 */
const COUNTS=[5,10,15,20,30,50];let COUNT=50,FS=1,ph=PH;
const setCount=n=>{COUNT=clamp(n|0,2,50);FS=clamp(sqrt(COUNT/50),.34,1);const t=.5+.5*FS;ph=PH.map(p=>[p[0]*t,p[1]*t,p[2]*FS,p[3]])};
const points=(r,k,w)=>Math.round((COUNT-r)/max(1,COUNT-1)*49)*10+k*20+(w?200:0);
const fx=[];const FX=(...a)=>state!='sim'&&view.fx(...a);
let lid=1;function mkLoot(x,y,z,k,h,n){if(NET.role=='client'){if(NET.phase=='play'&&state!='menu')tx(NET.host,['p',k,x,y,z,n]);return}const l={id:lid++,x,y,z,k,h,n};loot.push(l);if(NET.role=='host'&&NET.phase=='play')all(['l+',l.id,k,+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),n??0])}
function rk(){const r=R();return r<.13?'pistol':r<.27?'smg':r<.42?'rifle':r<.53?'shotgun':r<.58?'sniper':r<.76?'ammo':r<.89?'med':'armor'}
function reset(){ents=[];loot=[];feed=[];time=0;drop=null;winner=null;spectate=null;
 for(const s of lootSpots)if(!s.bad){mkLoot(s.x,s.y,s.z,rk(),s.h);if(R()<.35)mkLoot(s.x+.7,s.y,s.z+.3,'ammo',s.h)}
 const cc=pick(POI),sm=COUNT<45,zx=sm?cc.x*.8:0,zz=sm?cc.z*.8:0,r0=350*FS,far=sm?min(330,r0+135):330,a=R()*2*PI,o=(R()-.5)*120*FS;plane={dx:cos(a),dz:sin(a),x:zx-cos(a)*far-sin(a)*o,z:zz-sin(a)*far+cos(a)*o,y:98,t:0,v:52};
 zone={x:zx,z:zz,r:r0,i:0,t:ph[0][0],s:0,ox:zx,oz:zz,or:r0};nextZone(sm?null:cc);const near=sm?houses.filter(h=>hypot(h.ox-zx,h.oz-zz)<r0*.85):houses;
 for(let i=0;i<COUNT;i++){const P0=!i&&!(NET.role=='host'&&NET.tv),e={id:i,me:P0,n:!P0?NM[i%25]+' '+ar(10+(i*37)%89):$('nm').value.trim()||'أنت',x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:100,ar:0,med:0,g:[null,null],s:0,cd:0,rl:0,heal:0,st:'plane',k:0,dmg:0,walk:0,spd:0,cr:0,aim:0,noise:-9,last:null,hue:i?(i*.137)%1:.48,alive:true};
  if(!P0){const h=near.length&&R()<.86?pick(near):null,qa=R()*2*PI,qr=sqrt(R())*r0*.75;let tx=h?h.ox:sm?zx+cos(qa)*qr:(R()-.5)*400,tz=h?h.oz:sm?zz+sin(qa)*qr:(R()-.5)*400;const t=(tx-plane.x)*plane.dx+(tz-plane.z)*plane.dz,px=plane.x+plane.dx*t,pz=plane.z+plane.dz*t,d=hypot(tx-px,tz-pz);if(d>125){tx=px+(tx-px)/d*125;tz=pz+(tz-pz)/d*125}
   Object.assign(e,{jt:clamp((t-12)/plane.v,.6,12.3),tx,tz,path:[],think:R(),tgt:null,acq:0,seen:0,vis:0,side:R()<.5?1:-1,sw:0,stuck:0,av:0,skill:.8+R()*.45})}ents.push(e)}
 me=ents[0];alive=COUNT;lootDirty=true}
function nextZone(c){const p=ph[zone.i],L=max(0,zone.r-p[2]);for(let t=0;t<60;t++){const a=R()*2*PI,q=sqrt(R())*L*(zone.i?.9:.45),x=(c?c.x*.6:zone.x)+cos(a)*q,z=(c?c.z*.6:zone.z)+sin(a)*q;zone.nx=x;zone.nz=z;zone.nr=p[2];if(hAt(x,z)>2&&hypot(x-zone.x,z-zone.z)<=L)break}}
const gun=e=>e.g[e.s]?W[e.g[e.s].k]:W.fist,kind=e=>e.g[e.s]?e.g[e.s].k:'fist',eh=e=>e.cr?1.2:1.68;
function fdir(e){const c=cos(e.pitch);return[-sin(e.yaw)*c,sin(e.pitch),-cos(e.yaw)*c]}
function scan(o,d,L,skip,skip2){let t=rayWorld(o[0],o[1],o[2],d[0],d[1],d[2],L),hit=null,head=false;const a=d[0]*d[0]+d[2]*d[2];
 for(const e of ents){if(!e.alive||e===skip||e===skip2||e.st=='plane')continue;const X=o[0]-e.x,Z=o[2]-e.z,b=X*d[0]+Z*d[2],c=X*X+Z*Z-.17;if(b>0&&c>0)continue;const D=b*b-a*c;if(D<0||a<1e-6)continue;const q=max(0,(-b-sqrt(D))/a);if(q>=t)continue;const y=o[1]+d[1]*q-e.y,h=e.cr?1.3:1.85;if(y<0||y>h)continue;t=q;hit=e;head=y>h-.36}
 return{t,hit,head}}
function fire(e,spread,aimAt){const w=gun(e),g=e.g[e.s];if(e.cd>0||e.rl>0||e.heal>0)return false;if(g&&g.a<=0){reload(e);return false}
 e.cd=w.r;e.noise=time;e.kick=1;if(g)g.a--;const o=[e.x,e.y+eh(e)-.06,e.z],base=aimAt||fdir(e),hits=[];let end=null;SND.shot(kind(e),e);
 for(let i=0;i<(w.pel||1);i++){const s=w.pel?w.sp:spread,a=R()*2*PI,q=sqrt(R())*s,d=[base[0],base[1],base[2]];d[0]+=cos(a)*q*cos(e.yaw);d[2]-=cos(a)*q*sin(e.yaw);d[1]+=sin(a)*q;const l=hypot(...d);d[0]/=l;d[1]/=l;d[2]/=l;
  const r=scan(o,d,w.rg,e);const px=o[0]+d[0]*r.t,py=o[1]+d[1]*r.t,pz=o[2]+d[2]*r.t;end=end||[px,py,pz];
  if(g){const b=r.hit&&r.hit.me?min(2.5,r.t*.5):0;FX('tracer',e,px-d[0]*b,py-d[1]*b,pz-d[2]*b)}if(r.hit){const fall=w.pel?clamp(1.2-r.t/26,.25,1):clamp(1.15-r.t/w.rg*.5,.6,1);FX('spark',px,py,pz,'#ffcf7a',5);const D=w.d*fall*(r.head&&g?1.9:1),h=r.head&&!!g;if(NET.role=='client'){hits.push([r.hit.id,+D.toFixed(1),h?1:0]);e.dmg+=D;UI.hit(h,0)}else hurt(r.hit,D,e,h)}else if(r.t<w.rg)FX('dust',px,py,pz)}
 if(NET.role=='client')tx(NET.host,['f',...end.map(v=>+v.toFixed(2)),hits]);else if(NET.role=='host')NET.shots.push([e.id,...end]);
 if(g&&g.a<=0)reload(e);return true}
function reload(e){const g=e.g[e.s];if(!g||e.rl>0||g.a>=W[g.k].mag||g.m<=0)return;e.rl=W[g.k].rl;e.heal=0;if(e.me)SND.ui('reload')}
function hurt(e,d,by,head,raw){if(!e.alive||e.me&&winner===e)return;
 if(by&&!raw){const hv=e.me||e.human,hb=by.me||by.human;if(hv)d*=hb?.75:[.4,.68,1][level];else if(hb)d*=[1.25,1,.9][level];else d*=time<100*FS?.22:time<190*FS?.32:.55}
 if(e.remote){by.dmg+=d;if(by.me)UI.hit(head,0);tx(e.remote,['H',+d.toFixed(1),by.id]);return}
 if(e.ar>0&&by){const q=min(e.ar,d*.55);e.ar-=q;d-=q}e.hp-=d;e.last=by;e.heal=0;
 if(by){by.dmg+=d;if(by.me)UI.hit(head,e.hp<=0);if(e.me)UI.hurt(by,d);else if(!e.tgt&&hypot(by.x-e.x,by.z-e.z)<130){e.tgt=by;e.acq=0;e.seen=3;e.think=0}}
 if(e.hp<=0)kill(e,by)}
function feedAdd(e,by){feed.unshift({t:time,me:e.me||by&&by.me,s:e.me?(by?`${by.n} أقصاك`:'أقصتك العاصفة'):by?(by.me?`أقصيت ${e.n}`:`${by.n} أقصى ${e.n}`):`${e.n} خرج`});feed.length=min(feed.length,4)}
function kill(e,by){if(NET.role=='client'){if(e!==me)return;e.alive=false;e.hp=0;e.rank=alive;e.at=time;e.by=by;FX('boom',e.x,e.y+1,e.z,e.hue);tx(NET.host,['die',by?by.id:-1,e.g.map(g=>g&&[g.k,g.a]),e.med]);return UI.end(false)}
 e.alive=false;e.hp=0;alive--;e.rank=alive+1;e.at=time;if(by&&by!==e)by.k++;e.by=by;FX('boom',e.x,e.y+1,e.z,e.hue);SND.boom(e);
 e.g.forEach((g,i)=>g&&mkLoot(e.x+i*.8-.4,groundAt(e.x,e.z,e.y+.3),e.z,g.k,null,g.a));mkLoot(e.x,groundAt(e.x,e.z,e.y+.3),e.z+.8,'ammo');if(e.med)mkLoot(e.x+.8,groundAt(e.x,e.z,e.y+.3),e.z+.8,'med');lootDirty=true;
 feedAdd(e,by);if(NET.role=='host')all(['k',e.id,by?by.id:-1,e.rank]);
 if(alive==1){winner=ents.find(q=>q.alive);if(NET.role=='host')all(['w',winner.id])}
 if(e.me)UI.end(false);else if(winner&&winner.me)UI.end(true)}
function give(e,l,force){const k=l.k;if(k=='ammo'){const g=e.g.filter(Boolean);if(!g.length)return false;let ok=0;for(const q of g){const w=W[q.k];if(q.m<w.mag*7){q.m+=w.mag*2;ok=1}}return ok}
 if(k=='med'){if(e.med>=5)return false;e.med++;return true}if(k=='armor'){if(e.ar>=95)return false;e.ar=min(100,e.ar+60);return true}
 const g={k,a:l.n??W[k].mag,m:W[k].mag*3};let i=e.g.indexOf(null);const same=e.g.find(q=>q&&q.k==k);
 if(same&&!force){if(same.m>=W[k].mag*7)return false;same.m+=W[k].mag*2;return true}
 if(i<0){if(!force)return false;i=e.s;const o=e.g[i];mkLoot(e.x+.6,e.y,e.z,o.k,null,o.a)}const had=e.g[e.s];e.g[i]=g;if(!had||force){e.s=i;e.rl=0}return true}
function takeLoot(l){loot.splice(loot.indexOf(l),1);lootDirty=true;if(NET.role=='client')tx(NET.host,['t',l.id]);else if(NET.role=='host'&&NET.phase=='play')all(['l-',l.id])}

/* ===== حركة ===== */
function move(e,dx,dz,sp,dt){const wet=hAt(e.x,e.z)<-.55&&e.y<0;if(wet)sp*=.55;const acc=e.gr?12:3;e.vx=lerp(e.vx,dx*sp,min(1,acc*dt));e.vz=lerp(e.vz,dz*sp,min(1,acc*dt));
 const ox=e.x,oz=e.z;e.x+=e.vx*dt;e.z+=e.vz*dt;const r=hypot(e.x,e.z);if(r>330){e.x*=330/r;e.z*=330/r}push(e);
 e.vy-=18*dt;e.y+=e.vy*dt;const g=groundAt(e.x,e.z,e.y);if(e.y<=g||e.gr&&e.vy<=0&&e.y-g<.45){if(e.vy<-15)hurt(e,(-e.vy-15)*6,null);e.y=e.y<g-.02?lerp(e.y,g,min(1,18*dt)):g;if(g-e.y>.6)e.y=g;e.vy=0;e.gr=true}else e.gr=false;
 const m=hypot(e.x-ox,e.z-oz)/dt;e.spd=lerp(e.spd,min(m,8),min(1,10*dt));e.walk+=e.spd*dt*2.1;return m}
function fall(e,dx,dz,dt){const g=groundAt(e.x,e.z,e.y),h=e.y-g;e.chute=h<52;const v=e.chute?-8.5:-26;e.vy=lerp(e.vy,v,min(1,3*dt));const s=e.chute?15:20;e.vx=lerp(e.vx,dx*s,min(1,3*dt));e.vz=lerp(e.vz,dz*s,min(1,3*dt));e.x+=e.vx*dt;e.z+=e.vz*dt;if(e.chute)push(e);e.y+=e.vy*dt;const g2=groundAt(e.x,e.z,e.y+1);if(e.y<=g2){e.y=g2;e.st='ground';e.vy=0;e.chute=false;e.gr=true;if(e.me)SND.ui('land')}}
function common(e,dt){e.cd-=dt;e.kick=max(0,(e.kick||0)-dt*7);if(e.rl>0){e.rl-=dt;if(e.rl<=0){const g=e.g[e.s];if(g){const q=min(W[g.k].mag-g.a,g.m);g.a+=q;g.m-=q}}}
 if(e.heal>0){e.heal-=dt;if(e.heal<=0&&e.med>0){e.med--;e.hp=min(100,e.hp+55);if(e.me)SND.ui('heal')}}
 const o=hypot(e.x-zone.x,e.z-zone.z)>zone.r;e.out=o;if(o&&e.st=='ground')hurt(e,ph[min(zone.i,5)][3]*dt*(1+(zone.i>4)*1.5),null)}

/* ===== ذكاء الخصوم ===== */
const inside=(h,x,z)=>abs(x-h.x)<h.hx&&abs(z-h.z)<h.hz;
function goTo(b,x,z,h){b.path=[];const c=houses.find(q=>inside(q,b.x,b.z)&&b.y<q.y+2);if(c&&c!==h)b.path.push([c.ix,c.iz],[c.ox,c.oz]);if(h&&c!==h)b.path.push([h.ox,h.oz],[h.ix,h.iz]);b.path.push([x,z]);b.stuck=0;b.pt=0}
function think(b){b.think=.2+R()*.12;const w=gun(b),k=kind(b);let best=null,bs=1e9;const vr=k=='sniper'?130:k=='rifle'?95:75,f=fdir(b),c=[];
 for(const e of ents){if(e===b||!e.alive||e.st=='plane')continue;const dx=e.x-b.x,dz=e.z-b.z,d=hypot(dx,dz),loud=time-e.noise<1.2,far=(loud?vr*1.3:e.cr?vr*.55:vr)*(e.me?(time<70*FS?.6:1):time<75*FS?.16:time<170*FS?.38:zone.i<4?.6:1);if(d>far)continue;if(!loud&&d>14&&e!==b.tgt&&(dx*f[0]+dz*f[2])/d<.35)continue;c.push([d*(e===b.tgt?.6:1),d,e])}
 c.sort((p,q)=>p[0]-q[0]);b.vis=0;for(let i=0;i<min(3,c.length);i++){const e=c[i][2],o=b.y+1.6,ty=e.y+(e.cr?.9:1.35),dx=e.x-b.x,dy=ty-o,dz=e.z-b.z,d=hypot(dx,dy,dz);if(rayWorld(b.x,o,b.z,dx/d,dy/d,dz/d,d-.5)>=d-.6){best=e;bs=c[i][1];break}}
 if(best&&k=='fist'&&bs>9)best=null;
 if(best){if(b.tgt!==best){b.tgt=best;b.acq=0}b.seen=2.5;b.vis=1}
 const zd=hypot(b.x-zone.x,b.z-zone.z),nd=hypot(b.x-zone.nx,b.z-zone.nz),late=zone.s==1||zone.t<16;b.run=b.out||zd>zone.r-6||late&&nd>zone.nr;
 if(b.run){if(!b.zg||!b.path.length||b.zi!==zone.i){const a=R()*2*PI,q=sqrt(R())*max(3,zone.nr*.75);goTo(b,zone.nx+cos(a)*q,zone.nz+sin(a)*q);b.zg=1;b.zi=zone.i}}
 else{b.zg=0;if(b.tgt)return av(b);if(b.hp<62&&b.med&&!b.heal){b.heal=3;return}
  if(!b.path.length){const need=l=>GK.includes(l.k)?(!b.g[0]||!b.g[1]&&R()<.5):l.k=='med'?b.med<2:l.k=='armor'?b.ar<50:b.g[0]&&b.g[0].m<50;let L=null,m=b.g[0]?36:110;for(const l of loot){const d=hypot(l.x-b.x,l.z-b.z);if(d<m&&l!==b.skip&&abs(l.y-b.y)<(l.h?99:2.5)&&!(l.y>hAt(l.x,l.z)+2)&&hypot(l.x-zone.nx,l.z-zone.nz)<max(zone.nr,zone.s?0:30)+40&&need(l)){m=d;L=l}}
   if(L){goTo(b,L.x,L.z,L.h);b.goal=L}else{const h=pick(houses);if(R()<.4&&hypot(h.x-zone.nx,h.z-zone.nz)<zone.nr)goTo(b,h.ox,h.oz);else{const a=R()*2*PI,q=sqrt(R())*max(4,zone.nr*.8);goTo(b,zone.nx+cos(a)*q,zone.nz+sin(a)*q)}}}}
 av(b)}
function av(b){if(!b.mx&&!b.mz)return;const y=b.y+.62,base=Math.atan2(b.mz,b.mx);b.av=0;const F=a=>rayBoxes(b.x,y,b.z,cos(a),0,sin(a),3.2);if(F(base)<2.6){if(rayBoxes(b.x,b.y+1.35,b.z,cos(base),0,sin(base),3)>=3&&b.gr){if(F(base)<1.3)b.vy=6.3;return}
  for(const q of[.55,1.05,1.6,2.2]){for(const s of[b.side,-b.side])if(F(base+q*s)>=3){b.av=q*s;b.side=s;return}}}}
function bot(b,dt){if(b.st=='plane'){if(plane.t>=b.jt){b.st='air';b.x=plane.x;b.y=plane.y-2;b.z=plane.z;b.vx=b.vz=b.vy=0}return}
 if(b.st=='air'){const dx=b.tx-b.x,dz=b.tz-b.z,d=hypot(dx,dz)||1,q=min(1,d/6);b.yaw=Math.atan2(-dx,-dz);return fall(b,dx/d*q,dz/d*q,dt)}
 common(b,dt);if(!b.alive)return;b.think-=dt;if(b.think<=0)think(b);if(b.seen>0)b.seen-=dt;else b.tgt=null;if(b.tgt&&!b.tgt.alive)b.tgt=null;
 const w=gun(b),t=b.tgt;let mx=0,mz=0,sp=5.7,wy=b.yaw,wp=0;b.cr=0;
 if(t){const dx=t.x-b.x,dz=t.z-b.z,d=hypot(dx,dz)||1;b.sw-=dt;if(b.sw<0){b.sw=.6+R()*1.2;b.side*=-1;b.duck=R()<.25}
  wy=Math.atan2(-dx,-dz);wp=Math.atan2(t.y+(t.cr?.8:1.25)-(b.y+1.62),d);b.acq+=dt;
  if(!b.run){const go=!b.vis?1:d>w.id*1.5?1:d<w.id*.5?-.8:0,s=b.vis?b.side*.8:0;mx=dx/d*go-dz/d*s;mz=dz/d*go+dx/d*s;b.path.length=0;sp=k0(b)?5.7:3.9;if(b.duck&&d>18&&b.vis){b.cr=1;sp=1.6}}
  const re=t.me?[1.15,.65,.35][level]:.55;
  if(b.vis&&d<w.rg*.9&&b.acq>re&&abs(angd(wy,b.yaw))<.18){const er=(t.me?[.062,.04,.026][level]:.036)*(1+1.4*Math.exp(-b.acq*.8))/b.skill,g=()=>(R()+R()+R()-1.5)*1.15*er*(kind(b)=='sniper'?.5:1);const y=wy+g(),p=wp+g();b.pitch=wp;if(fire(b,0,[-sin(y)*cos(p),sin(p),-cos(y)*cos(p)]))b.cd+=w.auto?(R()<.14?.55:.03):.25+R()*.35}}
 if(!t||b.run){if(b.path.length&&!b.heal>0){const[px,pz]=b.path[0],dx=px-b.x,dz=pz-b.z,d=hypot(dx,dz);if(d<(b.path.length>1?.75:.9)){b.path.shift();b.pt=0}else{mx=dx/d;mz=dz/d;if(!t)wy=Math.atan2(-dx,-dz)}b.pt+=dt;if(b.pt>22){b.path=[];b.skip=b.goal}}}
 b.mx=mx;b.mz=mz;if(b.av&&(mx||mz)){const c=cos(b.av),s=sin(b.av);[mx,mz]=[mx*c-mz*s,mx*s+mz*c];if(!t)wy=Math.atan2(-mx,-mz)}
 if(b.heal>0){sp=2}const m=move(b,mx,mz,sp,dt);if((mx||mz)&&m<sp*.25){b.stuck+=dt;if(b.stuck>.5&&b.gr){b.vy=6.3;b.side*=-1}if(b.stuck>2.2){b.path=[];b.skip=b.goal;b.stuck=0;b.zg=0;const a=R()*6.3;goTo(b,b.x+cos(a)*7,b.z+sin(a)*7);b.path=[b.path.at(-1)]}}else b.stuck=max(0,b.stuck-dt);
 b.yaw+=clamp(angd(wy,b.yaw),-6*dt,6*dt);if(!t)b.pitch*=.9;
 if((b.lt=(b.lt||0)-dt)<0){b.lt=.3;for(const l of loot)if(abs(l.x-b.x)<1.3&&abs(l.z-b.z)<1.3&&abs(l.y-b.y)<1.6&&give(b,l)){takeLoot(l);break}}
 const g=b.g[b.s];if(g&&!b.rl){if(g.a==0&&g.m==0&&b.g[1-b.s])b.s=1-b.s;else if(g.a==0&&g.m==0){b.g[b.s]=null}else if(!t&&g.a<W[g.k].mag*.5)reload(b)}}
const k0=b=>!b.g[b.s];

/* ===== اللاعب ===== */
const inp={x:0,z:0,fire:0,fp:0,aim:0,jump:0,cr:0,run:0};let tpp=false,near=null;
function player(e,dt){if(e.st=='plane'){e.x=plane.x;e.y=plane.y;e.z=plane.z;if(inp.jump||plane.t>12.6){inp.jump=0;if(plane.t>.7){e.st='air';e.y-=3;e.vx=plane.dx*20;e.vz=plane.dz*20;e.vy=-4}}return}
 const s=sin(e.yaw),c=cos(e.yaw),l=max(1,hypot(inp.x,inp.z)),ix=inp.x/l,iz=inp.z/l,mx=ix*c-iz*s,mz=-ix*s-iz*c;
 if(e.st=='air'){inp.jump=0;return fall(e,mx,mz,dt)}
 common(e,dt);if(!e.alive)return;e.cr=inp.cr;e.aim=inp.aim&&e.g[e.s]&&e.rl<=0?1:0;let sp=e.cr?2.7:e.aim?3.2:inp.run?7.2:6;if(e.heal>0)sp=2.2;if(inp.fire)sp=min(sp,4.4);
 if(inp.jump&&e.gr){e.vy=6.4;e.gr=false;inp.cr=0}inp.jump=0;move(e,mx,mz,sp,dt);
 if(e.gr&&floor(e.walk/PI)!=e.ws){e.ws=floor(e.walk/PI);if(e.spd>2.4)SND.step(e)}
 const w=gun(e);if(inp.fire&&(w.auto||inp.fp)){if(TOUCH)assist(e,dt);const sn=kind(e)=='sniper',mv=e.spd*.0022+(e.gr?0:.03);let sp2=sn?(e.aim?.0008:.05)+mv:w.sp*(e.aim?.35:1)*(e.cr?.75:1)+mv;
  const d=view.aimDir(e);if(fire(e,sp2,d)){inp.fp=0;const k=(w.pel?.03:sn?.035:.0075)*(e.aim?.7:1);e.pitch=min(1.45,e.pitch+k);e.yaw+=(R()-.5)*k*.9;shake=min(1,shake+.25)}else if(e.cd<=0)inp.fp=0}
 near=null;let nd=2.1;for(let i=loot.length;i--;){const q=loot[i];if(abs(q.x-e.x)>2.1||abs(q.z-e.z)>2.1||abs(q.y-e.y)>1.7)continue;const d=hypot(q.x-e.x,q.z-e.z);if(d<1.8&&give(e,q)){takeLoot(q);SND.ui('pick');UI.msg((W[q.k]||{n:KN[q.k]}).n,1)}else if(GK.includes(q.k)&&d<nd&&!e.g.some(g=>g&&g.k==q.k)){nd=d;near=q}}}
function assist(e,dt){let b=null,m=.075;for(const q of ents){if(q===e||!q.alive||q.st=='plane')continue;const dx=q.x-e.x,dz=q.z-e.z,d=hypot(dx,dz);if(d>110)continue;const a=angd(Math.atan2(-dx,-dz),e.yaw),p=Math.atan2(q.y+1.15-(e.y+eh(e)),d)-e.pitch,s=hypot(a,p);if(s<m+.6/d*.5){m=s;b=[a,p]}}if(b){const k=min(1,dt*7);e.yaw+=b[0]*k;e.pitch+=b[1]*k}}

/* ===== خطوة المحاكاة ===== */
function step(dt){if(NET.role=='client')return clientStep(dt);time+=dt;
 if(plane.t<14){plane.t+=dt;plane.x+=plane.dx*plane.v*dt;plane.z+=plane.dz*plane.v*dt}
 if(plane.t>10&&!winner){zone.t-=dt;if(zone.s==0){if(zone.t<=0){zone.s=1;zone.t=ph[zone.i][1];zone.ox=zone.x;zone.oz=zone.z;zone.or=zone.r;UI.msg('العاصفة تتحرك');SND.ui('warn')}}
  else{const p=ph[zone.i],k=clamp(1-zone.t/p[1],0,1);zone.r=lerp(zone.or,zone.nr,k);zone.x=lerp(zone.ox,zone.nx,k);zone.z=lerp(zone.oz,zone.nz,k);if(zone.t<=0){if(zone.i<5){zone.i++;zone.s=0;zone.t=ph[zone.i][0];nextZone();if(zone.i==2)airdrop()}else zone.t=0}}}
 if(drop&&drop.y>drop.g){drop.y=max(drop.g,drop.y-9*dt);if(drop.y<=drop.g){mkLoot(drop.x+1.2,drop.g,drop.z,'sniper');mkLoot(drop.x-1.2,drop.g,drop.z,'rifle');mkLoot(drop.x,drop.g,drop.z+1.3,'armor');mkLoot(drop.x,drop.g,drop.z-1.3,'med');lootDirty=true}}
 for(const e of ents){if(!e.alive)continue;e.me&&!e.auto?player(e,dt):e.remote?follow(e,dt):bot(e,dt)}
 if(NET.role=='host'&&NET.phase=='play')hostTick(dt)}
function airdrop(){let x,z;for(let i=0;i<30;i++){const a=R()*6.3,q=R()*zone.nr*.8;x=zone.nx+cos(a)*q;z=zone.nz+sin(a)*q;if(free(x,z,8))break}drop={x,z,y:90,g:hAt(x,z)};if(NET.role=='host')all(['d',x,z,drop.g]);UI.msg('إمداد جوي على الخريطة')}
