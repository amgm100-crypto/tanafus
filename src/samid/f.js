/* ===== اللعب الجماعي =====
   المقدّم (host) يشغّل المباراة كلها على جهازه: الخصوم والغنائم والعاصفة. كل لاعب (client) يحرّك نفسه ويرسل
   حالته وطلقاته. الاتصال مباشر بين الأجهزة (WebRTC)، والتعارف والاحتياط عبر Supabase Realtime. */
const SB=HOST?(()=>{try{return parent.TN&&parent.TN.client}catch{return null}})():null;
const MAXP=20,KI=['fist',...GK],PID=(()=>{try{let p=sessionStorage.getItem('sam_pid');if(!p){p=Math.random().toString(36).slice(2,10);sessionStorage.setItem('sam_pid',p)}return p}catch{return Math.random().toString(36).slice(2,10)}})();
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
Object.assign(NET,{peers:new Map(),tab:{},rows:[],phase:'lobby',ls:0,snapT:-1,err:''});
const b64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)},ub64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
function chan(name,cb,ok){const c=SB.channel(name,{config:{broadcast:{self:false,ack:false}}});c.on('broadcast',{event:'x'},({payload:p})=>{if(p&&(!p.t||p.t===PID)&&p.f!==PID)cb(p)});c.subscribe(s=>{if(s==='SUBSCRIBED')ok&&ok();else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){NET.err='الاتصال ضعيف، نحاول من جديد…';lobby()}});return c}
const xs=(c,o)=>{try{c&&c.send({type:'broadcast',event:'x',payload:{f:PID,...o}})}catch{}};
const sig=o=>xs(NET.S,o);
function sdpReady(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})})}
const relayOn=()=>{if(!NET.R)NET.R=chan('samid-'+NET.code+'-r',p=>{const q=NET.role=='host'?NET.peers.get(p.f):NET.host;if(!q)return;if(NET.role=='client'&&p.f!==NET.hid)return;p.b?got(q,ub64(p.b)):got(q,p.d)},()=>{if(NET.role=='client'){xs(NET.R,{t:NET.hid,d:['hi']})}})};
/* إرسال: موثوق (أحداث) أو سريع (مواقع) */
function tx(q,d){if(!q)return;if(q.e&&q.e.readyState==='open'){try{q.e.send(JSON.stringify(d))}catch{}}else if(q.relay)xs(NET.R,{t:q.pid,d});else(q.q=q.q||[]).push(d)}
const all=d=>{for(const q of NET.peers.values())if(q.ent)tx(q,d)};
function up(q){q.up=true;q.last=performance.now();if(q.q){const a=q.q;q.q=null;a.forEach(d=>tx(q,d))}lobby()}
function wire(q,ch){ch.binaryType='arraybuffer';ch.onmessage=e=>got(q,typeof e.data==='string'?JSON.parse(e.data):e.data);ch.onopen=()=>{if(ch.label==='e')up(q)};ch.onclose=()=>{if(ch.label==='e'&&q.up&&!q.relay){q.up=false;NET.role=='client'?lost():gone(q)}}}

/* --- المقدّم --- */
function hostRoom(tv){if(!SB)return UI.msg('الاتصال غير متاح');NET.role='host';NET.tv=tv;NET.code=String(100000+floor(R()*900000));NET.phase='lobby';awake();
 NET.S=chan('samid-'+NET.code,p=>{let q=NET.peers.get(p.f);
  if(p.k==='join'){if(!q){if([...NET.peers.values()].filter(x=>!x.off).length>=MAXP-(tv?0:1))return sig({t:p.f,k:'full'});q={pid:p.f};NET.peers.set(p.f,q)}const back=q.off;q.off=false;q.name=String(p.n||'لاعب').slice(0,14);q.last=performance.now();sig({t:p.f,k:'wel',ph:NET.phase});if(back||!q.seen){q.seen=1;lob()}}
  else if(q&&p.k==='offer')answer(q,p.d);else if(q&&p.k==='relay'){q.relay=true;relayOn();up(q)}else if(q&&p.k==='bye')gone(q,1)},()=>{NET.err='';lob();lobby()});
 NET.beat=setInterval(()=>{lob(1);HOST({samid:'beat',code:NET.code});const t=performance.now();for(const q of NET.peers.values())if(!q.off&&t-q.last>(q.ent?9000:16000))gone(q)},3000);HOST({samid:'room',code:NET.code});lobby()}
async function answer(q,d){try{q.pc&&q.pc.close();const pc=q.pc=new RTCPeerConnection(ICE);pc.ondatachannel=e=>{const c=e.channel;q[c.label]=c;wire(q,c);if(c.readyState==='open'&&c.label==='e')up(q)};await pc.setRemoteDescription(d);await pc.setLocalDescription(await pc.createAnswer());await sdpReady(pc);sig({t:q.pid,k:'answer',d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})}catch{}}
const lob=()=>sig({k:'lob',ph:NET.phase,lv:store.get('lv',1),cn:COUNTS[store.get('cn',5)],names:names(),rows:NET.rows});
const names=()=>(NET.tv?[]:[[PID,me0(),1]]).concat([...NET.peers.values()].filter(q=>!q.off).map(q=>[q.pid,q.name,q.up?1:0]));
const me0=()=>$('nm').value.trim()||'لاعب';
function gone(q,bye){if(q.off)return;q.off=true;q.up=false;try{q.pc&&q.pc.close()}catch{}q.e=q.s=null;q.relay=false;const e=q.ent;q.ent=null;if(e&&e.alive&&NET.phase=='play'){e.remote=null;e.human=false;e.gone=1;if(!e.g[0]&&e.nk)e.g[0]={k:e.nk,a:W[e.nk].mag,m:60};e.rl=e.heal=0;e.path=[];if(e.st=='plane')e.jt=plane.t}if(bye||NET.phase=='lobby')NET.peers.delete(q.pid);lob();lobby()}
function hostStart(){SND.init();level=store.get('lv',1);const hn=[...NET.peers.values()].filter(q=>!q.off&&q.up).length+(NET.tv?0:1);setCount(max(COUNTS[store.get('cn',5)],hn));reset();NET.phase='play';NET.fin=0;NET.shots=[];let i=NET.tv?0:1;for(const q of NET.peers.values()){q.ent=null;if(q.off||!q.up)continue;const e=ents[i++];e.remote=q;e.human=true;e.n=q.name;q.ent=e;q.last=performance.now()}
 if(NET.tv){me=ghost()}else{me.n=me0();me.human=true;me.pid=PID}ents.forEach(e=>{if(e.remote)e.pid=e.remote.pid;if(e.human)NET.tab[e.pid]=NET.tab[e.pid]||{n:e.n,p:0,k:0,w:0}});
 const base={names:ents.map(e=>e.n),hum:ents.filter(e=>e.human).map(e=>e.id),lv:level,plane:{...plane},loot:loot.map(l=>[l.id,l.k,+l.x.toFixed(2),+l.y.toFixed(2),+l.z.toFixed(2),l.n??0])};for(const q of NET.peers.values())if(q.ent)tx(q,['go',{...base,you:q.ent.id}]);lob();begin()}
const ghost=()=>({id:-1,me:true,alive:false,st:'ground',x:0,y:30,z:0,g:[null,null],s:0,hp:0,ar:0,med:0,k:0,dmg:0,spd:0,yaw:0,pitch:0,kick:0,rl:0,heal:0,n:'',noise:-9});
function hostTick(dt){NET.ls-=dt;NET.lr=(NET.lr||0)-dt;if(NET.ls<=0){NET.ls=1/15;const b=snap();let rl=0;for(const q of NET.peers.values()){if(!q.ent)continue;if(q.s&&q.s.readyState==='open'){if(q.s.bufferedAmount<30000)try{q.s.send(b)}catch{}}else if(q.relay)rl++}
  if(rl&&NET.lr<=0){NET.lr=1/clamp(60/(3*rl+1),1.5,6);xs(NET.R,{b:b64(b)})}NET.shots=[]}
 if(!NET.fin&&(winner||!ents.some(e=>e.human&&e.alive)))finish()}
function finish(){if(NET.fin)return;NET.fin=1;const out=[];for(const e of ents){if(!e.human&&!e.gone)continue;const r=e.alive?alive:e.rank,p=points(r,e.k,winner===e),t=NET.tab[e.pid];if(!t)continue;t.n=e.n;t.p+=p;t.k+=e.k;t.w+=winner===e?1:0;out.push([e.n,r,e.k,p])}
 NET.rows=Object.values(NET.tab).sort((a,b)=>b.p-a.p).map(t=>[t.n,t.p,t.k,t.w]);all(['sc',NET.rows]);setTimeout(()=>{NET.phase='lobby';for(const q of[...NET.peers.values()]){q.ent=null;if(q.off)NET.peers.delete(q.pid)}lob();toLobby()},winner?7000:4500)}

/* --- اللاعب --- */
function joinRoom(code){if(!SB){NET.err='الاتصال غير متاح';NET.role='client';NET.code=code;return lobby()}NET.role='client';NET.code=code;NET.phase='join';awake();const hi=()=>sig({k:'join',n:me0()});
 NET.S=chan('samid-'+code,p=>{if(p.k==='wel'){if(!NET.host||NET.hid!==p.f){NET.hid=p.f;NET.host={pid:p.f};offer()}NET.err='';NET.phase=p.ph=='play'&&NET.phase!='play'?'wait':NET.phase=='join'?'lobby':NET.phase;lobby()}
  else if(p.k==='full'){NET.err='الغرفة مكتملة';lobby()}else if(p.k==='answer'){const pc=NET.host&&NET.host.pc;pc&&pc.signalingState==='have-local-offer'&&pc.setRemoteDescription(p.d).catch(()=>{})}
  else if(p.k==='lob'){NET.hb=performance.now();NET.names=p.names;NET.rows=p.rows||[];NET.cn=p.cn;if(NET.phase!='play')level=p.lv;if(NET.host&&!p.names.some(x=>x[0]===PID)){hi()}if(NET.phase=='wait'&&p.ph=='lobby')NET.phase='lobby';if(NET.phase!='play')lobby()}
  else if(p.k==='bye'&&p.f===NET.hid){NET.err='المقدّم قفل الغرفة';NET.dead=1;dropAll();toLobby()}},hi);
 NET.beat=setInterval(()=>{if(NET.dead)return;if(!NET.host)return hi();const q=NET.host,t=performance.now();if(q.up)tx(q,['a']);if(NET.phase=='play'&&t-(NET.sn||t)>4000)UI.msg('ننتظر اتصال المقدّم…');if(NET.phase=='play'&&t-(NET.sn||t)>25000)lost();else if(NET.phase!='play'&&t-(NET.hb||t)>15000){NET.err='ما فيه رد من المقدّم';NET.hb=t;lobby();hi()}},3000);lobby()}
async function offer(){const q=NET.host,rel=()=>{if(q.up||q!==NET.host)return;q.relay=true;relayOn();sig({t:q.pid,k:'relay'});up(q)};if(!window.RTCPeerConnection)return rel();try{q.pc&&q.pc.close();const pc=q.pc=new RTCPeerConnection(ICE);q.e=pc.createDataChannel('e');q.s=pc.createDataChannel('s',{ordered:false,maxRetransmits:0});wire(q,q.e);wire(q,q.s);await pc.setLocalDescription(await pc.createOffer());await sdpReady(pc);sig({t:q.pid,k:'offer',d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});setTimeout(rel,8000)}catch{rel()}}
function dropAll(){const q=NET.host;NET.host=null;if(q){q.up=false;try{q.pc&&q.pc.close()}catch{}}}
function lost(){if(NET.dead)return;dropAll();NET.err='انقطع الاتصال، نحاول نرجّعك للغرفة…';NET.phase='join';toLobby()}
function clientGo(d){SND.init();level=d.lv;setCount(d.names.length);NET.phase='play';NET.snapT=-1;NET.sn=performance.now();reset();loot=d.loot.map(([id,k,x,y,z,n])=>({id,k,x,y,z,n:n||undefined}));plane=d.plane;ents.forEach((e,i)=>{e.n=d.names[i];e.me=false;e.human=d.hum.includes(i);e.nst='plane'});me=ents[d.you];me.me=true;NET.ls=0;begin()}
function clientStep(dt){time+=dt;if(plane.t<14){plane.t+=dt;plane.x+=plane.dx*plane.v*dt;plane.z+=plane.dz*plane.v*dt}zone.t=max(0,zone.t-dt);if(drop&&drop.y>drop.g)drop.y=max(drop.g,drop.y-9*dt);
 for(const e of ents){if(!e.alive)continue;e===me?player(e,dt):follow(e,dt)}
 NET.ls-=dt;if(NET.ls<=0&&me.alive){const q=NET.host,d=new DataView(new ArrayBuffer(13));d.setUint8(0,2);packE(d,1,me);if(q&&q.s&&q.s.readyState==='open'){NET.ls=1/20;try{q.s.send(d.buffer)}catch{}}else if(q&&q.relay){NET.ls=1/4;xs(NET.R,{t:q.pid,b:b64(d.buffer)})}else NET.ls=.1}}

/* --- الترميز --- */
function packE(d,o,e){d.setUint8(o,e.id);d.setInt16(o+1,clamp(e.x*64,-32e3,32e3));d.setInt16(o+3,clamp(e.y*64,-32e3,32e3));d.setInt16(o+5,clamp(e.z*64,-32e3,32e3));d.setInt16(o+7,angd(e.yaw,0)*1e4);d.setInt8(o+9,e.pitch*80);d.setUint8(o+10,(e.st=='air'?1:0)|(e.chute?2:0)|(e.cr?4:0)|(e.rl>0?8:0)|(e.heal>0?16:0)|(e.st=='plane'?64:0));d.setUint8(o+11,KI.indexOf(kind(e)));return o+12}
function readE(d,o,skip){const e=ents[d.getUint8(o)];if(e&&e!==skip){const f=d.getUint8(o+10),st=f&64?'plane':f&1?'air':'ground',n=e.nt||(e.nt={});n.x=d.getInt16(o+1)/64;n.y=d.getInt16(o+3)/64;n.z=d.getInt16(o+5)/64;n.yaw=d.getInt16(o+7)/1e4;n.p=d.getInt8(o+9)/80;if(e.st=='plane'&&st!='plane'){e.x=n.x;e.y=n.y;e.z=n.z}e.st=st;e.chute=!!(f&2);e.cr=f&4?1:0;e.rl=f&8?1:0;e.heal=f&16?1:0;const k=KI[d.getUint8(o+11)]||'fist';e.nk=k=='fist'?null:k;e.s=0;if(!e.g[0]||e.g[0].k!==k)e.g[0]=k=='fist'?null:{k,a:1,m:1};e.seenN=1}return e}
function snap(){const L=ents.filter(e=>e.alive),S=NET.shots.slice(0,60),d=new DataView(new ArrayBuffer(42+L.length*12+1+S.length*7));d.setUint8(0,1);d.setUint8(1,alive);d.setFloat32(2,time);d.setUint8(6,zone.i);d.setUint8(7,zone.s);[zone.t,zone.x,zone.z,zone.r,zone.nx,zone.nz,zone.nr,plane.t].forEach((v,i)=>d.setFloat32(8+i*4,v));d.setUint8(40,winner?1:0);d.setUint8(41,L.length);let o=42;for(const e of L)o=packE(d,o,e);d.setUint8(o++,S.length);for(const s of S){d.setUint8(o,s[0]);for(let i=0;i<3;i++)d.setInt16(o+1+i*2,clamp(s[i+1]*64,-32e3,32e3));o+=7}return d.buffer}
function unsnap(b){const d=new DataView(b),t=d.getFloat32(2);if(t<=NET.snapT)return;NET.snapT=t;NET.sn=performance.now();time=t;alive=d.getUint8(1);const s0=zone.s,i0=zone.i;zone.i=d.getUint8(6);zone.s=d.getUint8(7);['t','x','z','r','nx','nz','nr'].forEach((k,i)=>zone[k]=d.getFloat32(8+i*4));if(zone.s&&!s0&&t>5){UI.msg('العاصفة تتحرك');SND.ui('warn')}const n=d.getUint8(41);let o=42;const on=new Set();for(let i=0;i<n;i++){const e=readE(d,o,me);e&&on.add(e.id);o+=12}for(const e of ents)if(e!==me&&e.alive&&!on.has(e.id))e.alive=false;
 for(let c=d.getUint8(o++);c--;o+=7){const e=ents[d.getUint8(o)];if(!e||e===me||!e.alive)continue;shotFx(e,d.getInt16(o+1)/64,d.getInt16(o+3)/64,d.getInt16(o+5)/64)}}
function shotFx(e,x,y,z){e.kick=1;e.noise=time;SND.shot(kind(e),e);if(kind(e)!='fist')FX('tracer',e,x,y,z)}
function follow(e,dt){e.kick=max(0,(e.kick||0)-dt*7);e.cd=0;const n=e.nt;if(!n||e.st=='plane')return;const ox=e.x,oz=e.z,far=hypot(n.x-e.x,n.z-e.z)>18,k=far?1:min(1,dt*11);e.x+=(n.x-e.x)*k;e.y+=(n.y-e.y)*k;e.z+=(n.z-e.z)*k;e.yaw+=angd(n.yaw,e.yaw)*min(1,dt*14);e.pitch+=(n.p-e.pitch)*min(1,dt*14);const m=hypot(e.x-ox,e.z-oz)/dt;e.spd=lerp(e.spd,far?0:min(m,8),min(1,8*dt));e.walk+=e.spd*dt*2.1}

/* --- استقبال --- */
function got(q,m){q.last=performance.now();if(!Array.isArray(m)){const b=m&&m.buffer?m.buffer:m,d=new DataView(b),t=d.getUint8(0);if(t==1&&NET.role=='client'&&NET.phase=='play')unsnap(b);else if(t==2&&q.ent&&q.ent.alive&&d.getUint8(1)===q.ent.id)readE(d,1);return}
 const k=m[0];
 if(NET.role=='host'){const e=q.ent;if(!e||NET.phase!='play')return;
  if(k=='f'&&e.alive){e.noise=time;shotFx(e,m[1],m[2],m[3]);NET.shots.push([e.id,m[1],m[2],m[3]]);for(const[id,d,h]of m[4]){const t=ents[id];if(t&&t.alive&&t!==e)hurt(t,clamp(+d||0,0,190),e,h)}}
  else if(k=='t'){const l=loot.find(l=>l.id===m[1]);l&&takeLoot(l)}else if(k=='p')GK.includes(m[1])&&mkLoot(m[2],m[3],m[4],m[1],null,m[5]);
  else if(k=='die'&&e.alive){e.g=[0,1].map(i=>m[2][i]?{k:m[2][i][0],a:m[2][i][1],m:0}:null);e.med=m[3];kill(e,ents[m[1]]||null)}return}
 if(k=='go')clientGo(m[1]);else if(NET.phase!='play')return;
 else if(k=='l+'){loot.push({id:m[1],k:m[2],x:m[3],y:m[4],z:m[5],n:m[6]||undefined});lootDirty=true}else if(k=='l-'){const i=loot.findIndex(l=>l.id===m[1]);if(i>=0){loot.splice(i,1);lootDirty=true}}
 else if(k=='H'){const by=ents[m[2]];hurt(me,m[1],by,0,1)}
 else if(k=='k'){const e=ents[m[1]],by=ents[m[2]]||null;if(!e)return;if(e!==me){FX('boom',e.x,e.y+1,e.z,e.hue);SND.boom(e);e.alive=false}e.by=by;if(by&&by!==e)by.k++;alive=m[3]-1;feedAdd(e,by);if(by===me)UI.hit(0,1)}
 else if(k=='d'){drop={x:m[1],z:m[2],g:m[3],y:90};UI.msg('إمداد جوي على الخريطة')}else if(k=='w'){winner=ents[m[1]];if(winner===me&&me.alive)UI.end(true);else if(state!='menu')UI.msg('الفايز '+winner.n)}
 else if(k=='sc'){NET.rows=m[1];setTimeout(()=>{if(NET.phase=='play'){NET.phase='lobby';toLobby()}},winner?6500:4000)}}

/* --- الغرفة --- */
let wl=null;function awake(){try{navigator.wakeLock?.request('screen').then(w=>wl=w).catch(()=>{})}catch{}}document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NET.role)awake()});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function toLobby(){state='menu';inp.fire=inp.x=inp.z=0;document.exitPointerLock?.();show('room');lobby()}
function lobby(){if(state!='menu'||!NET.role)return;show('room');const H=NET.role=='host',L=H?names():NET.names||[],ok=L.filter(x=>x[2]).length;$('rqr').classList.toggle('hide',!H);$('rcode').textContent=String(NET.code).replace(/(...)(...)/,'$1 $2');
 $('rst').textContent=NET.err||(H?(L.length>(NET.tv?0:1)?`${ar(L.length)} في الغرفة`:'خلّهم يصوّرون الباركود أو يكتبون الرمز في «دخول اللاعبين»'):NET.phase=='join'?'ندخلك الغرفة…':NET.phase=='wait'?'فيه جولة شغالة، وتدخل معهم في الجاية':NET.host&&NET.host.up?'أنت داخل. '+(NET.cn?'خريطة عنيزة، '+ar(NET.cn)+' متنافس. ':'')+'ننتظر المقدّم يبدأ':'نوصّلك بالمقدّم…');
 $('rnames').innerHTML=L.map(([p,n,u])=>`<li class="${u?'':'w'}${p===PID?' me':''}">${esc(n)}</li>`).join('');$('rgo').classList.toggle('hide',!H);$('rgo').disabled=NET.tv&&!ok||!PB_.ready;$('rgo').textContent=PB_.ready?'ابدأ الجولة':'نجهّز…';$('rset').classList.toggle('hide',!H);
 $('rtab').innerHTML=NET.rows.length?`<h3>ترتيب المجموعة</h3><table><tr><th>اللاعب</th><th>النقاط</th><th>الإقصاءات</th><th>الفوز</th></tr>${NET.rows.slice(0,20).map(r=>`<tr><td>${esc(r[0])}</td><td>${ar(r[1])}</td><td>${ar(r[2])}</td><td>${ar(r[3])}</td></tr>`).join('')}</table>`:''}
function leaveRoom(){if(!NET.role)return;sig({k:'bye'});clearInterval(NET.beat);for(const q of NET.peers.values())try{q.pc&&q.pc.close()}catch{}if(NET.host&&NET.host.pc)try{NET.host.pc.close()}catch{}const S=NET.S,Q=NET.R;setTimeout(()=>{try{S&&SB.removeChannel(S);Q&&SB.removeChannel(Q)}catch{}},250);NET.role=null}
window.__leave=leaveRoom;NET.names_n=()=>names().length;addEventListener('pagehide',leaveRoom);
addEventListener('message',e=>{if(e.source===parent&&e.data&&e.data.samidQR){$('rqr').innerHTML=e.data.samidQR}});
$('rgo').onclick=hostStart;$('rout').onclick=()=>{leaveRoom();HOST&&HOST({samid:'exit'})};
