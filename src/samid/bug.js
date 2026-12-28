// مباريات كاملة سريعة بدون رسم، مع فحص الثوابت
module.exports=async p=>{const r=await p.evaluate(async()=>{const G=__G,out=[];G.scr("globalThis.__K={boxes,grid,gi,GN,groundAt,lootSpots,W,houses,POI}");const K=__K;
 for(const n of[50,50,15,5]){G.setCount(n);G.scr("reset()");G.st('sim');const me=G.s.me;const S={n,nan:0,under:0,inbox:0,stuck:{},lootIn:0};
  {let c=0;for(const l of G.s.loot){for(const b of K.boxes)if(l.x>b.x0+.05&&l.x<b.x1-.05&&l.z>b.z0+.05&&l.z<b.z1-.05&&l.y+.1>b.y0&&l.y+.1<b.y1-.05){c++;break}}S.lootIn=c+'/'+G.s.loot.length}
  me.jt=3;Object.assign(me,{auto:true,tx:me.x,tz:me.z,path:[],think:.5,tgt:null,acq:0,seen:0,vis:0,side:1,sw:0,stuck:0,av:0,skill:1,me:false});
  const pos=new Map();let t=0,landed=0;while(!G.s.winner&&t<1100){G.step(.034);t+=.034;for(const e of G.s.ents){if(!e.alive||e.st!='ground')continue;if(!isFinite(e.x+e.y+e.z+e.yaw+e.hp))S.nan++;if(e.y<G.hAt(e.x,e.z)-.3)S.under++}
   if((t/.034|0)%150==0)for(const e of G.s.ents){if(!e.alive||e.st!='ground')continue;const q=pos.get(e.id);if(q&&Math.hypot(q[0]-e.x,q[1]-e.z)<.25&&!e.tgt&&e.path.length&&!(e.heal>0)){q[2]++;if(q[2]==4){const k=[e.x|0,e.z|0].join();S.stuck[k]=(S.stuck[k]||0)+1}}else pos.set(e.id,[e.x,e.z,0]);
     for(const b of K.grid[K.gi(e.z)*K.GN+K.gi(e.x)])if(e.x>b.x0+.05&&e.x<b.x1-.05&&e.z>b.z0+.05&&e.z<b.z1-.05&&e.y+.6>b.y0&&e.y+.6<b.y1)S.inbox++}}
  S.t=t|0;S.win=G.s.winner&&G.s.winner.n;S.alive=G.s.alive;S.maxk=Math.max(...G.s.ents.map(e=>e.k));out.push(S);G.scr("winner=null")}
 return out});for(const x of r)console.log(JSON.stringify(x))}
