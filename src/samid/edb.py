s=open('b0.js').read()
def R(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80]; s=s.replace(a,b) if n==0 else s.replace(a,b,n)
R("const HALF=340,N=170,CELL=4","const HALF=340,N=340,CELL=2")
R("for(const p of pads){const d=hypot(x-p.x,z-p.z);","for(const p of pads){if(abs(x-p.x)>45||abs(z-p.z)>45)continue;const d=hypot(x-p.x,z-p.z);")
# ===== باني العالم الجديد
i=s.index("/* ===== باني الأشكال ===== */"); j=s.index("const BX=new T.BoxGeometry")
s=s[:i]+open('geo.js').read()+s[j:]
R("const palms=[];const world=new Geo(),glow=new Geo();","const palms=[];const world=new WGeo(),glow=new Geo();")
# بيوت
R("B(hw-.9,hd-.8,.12,.95,1,.9,WOOD);B(-hw+1,hd-.7,.12,.6,1.3,.7,'#7c3035');","furnish(h,B,rot,hw,hd,dx);")
R("{const[p,q]=rot(dx+1.2,-hd-.2);glow.box(x+p,y+2.1,z+q,.13,.2,.13,'#ffb45e')}","{const[p,q]=rot(dx+1.25,-hd-.3);prop('lantern',x+p,y+1.86,z+q,k,1.15);world.box(x+p,y+2.24,z+q,.05,.05,.3,'#2b2622');glow.box(x+p,y+2.0,z+q,.035,.07,.035,'#ffb45e')}")
R("B(a,-hd-.155,2.5,2.62,.3,.03,'#dcc9a8',0);B(a,-hd-.155,2.62,2.72,.14,.03,'#dcc9a8',0)","B(a,-hd-.165,2.5,2.66,.26,.06,'#dcc9a8',0)")
R("for(let a=-hw+.7;a<hw;a+=.95)B(a,-hd-.32,2.72,2.88,.15,.5,WOOD,0);","for(let a=-hw+.7;a<hw;a+=.95){B(a,-hd-.32,2.72,2.86,.14,.5,WOOD,0);B(a,0,2.84,2.98,.13,d-.3,WOOD,0)}joinery(h,B,rot,hw,hd,dx);")
R("house(h){const","house(h){world.L=undefined;const")
R("B(0,0,3,3.2,w+.3,d+.3,'#9c7450');","B(0,0,3,3.2,w+.3,d+.3,'#a5825e');")
R("B(0,0,-2,.12,w+.5,d+.5,'#8f6d4b');","B(0,0,-2,.12,w+.5,d+.5,'#a58462');world.L=10;B(0,0,.05,.128,w-.3,d-.3,'#a88a66',0);world.L=undefined;B(0,0,2.985,3.02,w-.3,d-.3,'#b08e68',0);")
R("S(o.c-o.w/2,o.c+o.w/2,y0,y0+o.b);S(o.c-o.w/2,o.c+o.w/2,y0+o.t,y1)","S(o.c-o.w/2-.05,o.c+o.w/2+.05,y0,y0+o.b);S(o.c-o.w/2-.05,o.c+o.w/2+.05,y0+o.t,y1)")
R("function hAt(x,z){","for(let k=0;k<3;k++){const h=H.slice(),M=N+1;for(let j=1;j<N;j++)for(let i=1;i<N;i++){const o=j*M+i;H[o]=h[o]*.25+(h[o-1]+h[o+1]+h[o-M]+h[o+M])*.125+(h[o-M-1]+h[o-M+1]+h[o+M-1]+h[o+M+1])*.0625}}\nfunction hAt(x,z){")
R("'#9a9186'","'#a39a8c'") if 0 else None
for w in('wall(1,-hd,-hw,hw,.12','wall(1,hd,-hw,hw,.12','wall(0,-hw,-hd,hd,.12','wall(0,hw,-hd,hd,.12'): R(w,w[:-3]+'.02')
# حاويات
a=s.index("const CC="); b=s.index("function lamp("); s=s[:a]+open('cont.js').read()+s[b:]
R("world.L=4;world.box(P.x,P.y-.93,P.z,62,2,62,'#8d8376');","world.L=9;world.box(P.x,P.y-.93,P.z,62,2,62,'#9a9186');")
# العقود والدكاكين
R("B(a,1.72,.1,2.2,1.5,.12,i%3==1?'#7d5a36':WOOD,0);for(let j=-2;j<=2;j++)B(a+j*.3,1.64,.15,2.15,.04,.05,'#3c281a',0);","shopdoor(B,a,i);")
R("if(sr()<.45){B(a+.9,1.1,0,.75,.7,.7,'#7d5a36');B(a+.9,1.1,.75,.95,.6,.6,spick(['#4a2a18','#7a4a22','#8a7a3a','#6b2f22']),0)}","if(sr()<.5)wares(rot,cx,cz,y,a+.85,1.2,k);")
R("B((i-n+.5)*1.5,-2.25,3.05,3.18,.13,.7,WOOD,0)}","B((i-n+.5)*1.5,-2.25,3.05,3.18,.13,.7,WOOD,0);for(let i=0;i<n*3;i++)B((i-n*1.5+.5),.1,3.16,3.29,.13,3.6,WOOD,0)}")
# البسطات
a=s.index("sbox(x,y+.42,z,2.6,.84,1.1,'#7d5a36');for(let i=0;i<5;i++)"); b=s.index("lootSpots.push({x:x+1.9,y:y+.02,z:z+1.3})"); s=s[:a]+"stall(x,y,z);"+s[b:]
R("world.box(x,y+2.42,z,3.3,.05,2.5,spick(['#7c3035','#8a6f4a','#5c2528']),.09);","{const c=spick(['#7c3035','#b89a6c','#6d3a34']);awning(x,y+2.42,z,3.4,2.6,c)}")
# الساعة
R("D(22,.5,y+.05,'#8f8a82',4);D(21.6,.5,y+.09,'#b9a88f',1);D(15.5,.5,y+.12,'#9d8568',1);D(14.9,.5,y+.15,'#c2b196',1);","D(22,.5,y+.05,'#8f8a82',11);D(21.6,.5,y+.09,'#b9ab95',9);D(15.5,.5,y+.12,'#9d8568',11);D(14.9,.5,y+.15,'#cdbfa6',9);")
R("world.L=1;D(7,.5,y+.2,'#4f7f86',1);","world.L=8;D(7,.5,y+.2,'#4f7f86',8);world.L=8;")
R("for(let i=0;i<13;i++)glow.box(P.x+dx*1.1,y+2.6+i*1.18,P.z+dz*1.1,w,1.06,d,i%2?'#0c5a2c':'#0f6a35');","for(let i=0;i<13;i++){world.L=13;world.box(P.x+dx*1.1,y+2.6+i*1.18,P.z+dz*1.1,w,1.04,d,i%2?'#1d7a45':'#22874d');world.L=8;world.box(P.x+dx*1.16,y+2.01+i*1.18,P.z+dz*1.16,dx?.12:1.7,.09,dx?1.7:.12,c)}")
R("world.L=undefined;\n P.led=","world.L=undefined;\n P.led=")
# بيوت الشعر
R("lootSpots.push({x:x+1,y:0,z,g:1})}}","lootSpots.push({x:x+1,y:0,z,g:1});camp(x,y,z,i)}}")
# السواتر والصناديق
R("{const o=sr()<.5,L=3+sr()*3;sbox(x,y+.2,z,o?L:.45,2,o?.45:L,spick(MUD))}","{const o=sr()<.5,L=3+sr()*3;if(p&&p.t=='port')jersey(x,y,z,o);else ruin(x,y,z,o,L,spick(MUD))}")
a=s.index("{sbox(x,y+.5,z,1.3,1.4,1.3,'#7d5a36');"); b=s.index(" if(sr()<.4)lootSpots.push({x:x+1.6,y:0,z:z+1.6,g:1})}"); s=s[:a]+" pile(x,y,z,sr()<.5);\n"+s[b:]
R("function sbox(","/*DECOR*/\nfunction sbox(")
s=s.replace("/*DECOR*/",open('decor.js').read())
s+="\n"+open('extra.js').read()
open('b.js','w').write(s)
