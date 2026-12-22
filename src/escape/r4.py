from common import *
# كشتة الغضا: نفود وغروب
R=Room('r4'); R.env='minedump_flats'; R.ery=.18; R.eg=1.35; R.outdoor=True; R.H=6; R.meta['H']=6; el=.2; sd=np.array([math.sin(.45)*math.cos(el),math.sin(el),-math.cos(.45)*math.cos(el)]); R.sun=[*sd,30,17,8,.02,0]
SAND=mat('sand_03',scale=2.4,c=(1.75,1.2,.72)); rng=np.random.RandomState(6)
def H(x,z):
    d=np.hypot(np.maximum(np.abs(x)-6.4,0),np.maximum(np.abs(z)-4.9,0)); k=1-np.exp(-(d/9)**2); a=np.sin(x*.16+z*.07)*np.cos(z*.13-x*.05)*.5+.5; b=np.sin(x*.31-z*.23+1)*.5+.5
    r=.012*np.sin(x*9+np.sin(z*2.3)*1.7+z*2)*np.sin(z*.7+x*.4)
    return k*(a*3.4+b*1.1+.25)-.0+r+np.exp(-((d-60)/22)**2)*1.5*(d>0)
def axis(m,n0,far): 
    a=[0]; s=.13
    while a[-1]<far: 
        if a[-1]>m: s*=1.13
        a.append(a[-1]+min(s,7))
    a=np.array(a); return np.r_[-a[:0:-1],a]
xs,zs=axis(6.2,0,75),axis(4.8,0,75); X,Z=np.meshgrid(xs,zs); Y=H(X,Z); e=.05; N=np.stack([(H(X-e,Z)-H(X+e,Z))/(2*e),np.ones_like(X),(H(X,Z-e)-H(X,Z+e))/(2*e)],-1); nx=len(xs); q=np.arange((nx-1)*(len(zs)-1)); q=q//(nx-1)*nx+q%(nx-1); t=np.vstack([np.stack([q,q+nx,q+nx+1],1),np.stack([q,q+nx+1,q+1],1)])
R.add(np.stack([X,Y,Z],-1).reshape(-1,3),N.reshape(-1,3),np.stack([X/2.4,Z/2.4],-1).reshape(-1,2),t,dict(SAND,nosplit=1))
# غضا
SH=pic('/home/claude/tanafus/docs/samid/as/shrub.webp',alpha='MASK',two=True,size=512,rough=1,name='ghada'); SH=dict(SH,c=[1.5,1.35,1.0])
def ghada(x,z,s):
    y=float(H(np.array(x),np.array(z)))-.05; ry=rng.rand()*3
    for k in range(4):
        a=ry+k*PI/4; w=s*(1.25-.1*k); h=s*(.95+.08*(k%2)); c_,s_=math.cos(a),math.sin(a); g=np.linspace(-.5,.5,5); v=np.linspace(0,1,5); G,V=np.meshgrid(g,v); bow=.07*s*(1-(2*G)**2)*(1 if k%2 else -1); p=np.stack([x+G*w*c_-bow*s_,y+V*h,z+G*w*s_+bow*c_],-1).reshape(-1,3); n=np.stack([G*c_*1.4,.55+V*.8,G*s_*1.4],-1).reshape(-1,3); n/=np.linalg.norm(n,axis=1,keepdims=True); i=np.arange(16); i=i//4*5+i%4; R.add(p,n,np.stack([G+.5,1-V],-1).reshape(-1,2),np.vstack([np.stack([i,i+1,i+6],1),np.stack([i,i+6,i+5],1)]),dict(SH,nosplit=1))
for x,z,s in((-6.6,-4.6,2.4),(-3.4,-5.6,2.0),(6.8,-5.2,2.6),(1.0,-6.4,1.7),(7.1,.2,2.1),(-7.4,2.6,2.6),(6.9,5.2,2.3),(-3.2,6.2,2.2),(.3,6.6,1.8)): ghada(x,z,s)
for _ in range(60): 
    a,d=rng.rand()*2*PI,rng.uniform(10,46); ghada(math.cos(a)*d,math.sin(a)*d*.9,rng.uniform(1.4,3))
R.mm('dead_tree_trunk_02',-4.4,-4.5,.12,y=-.05,ground=False,tri=2600,size=1024,sc=.8); R.mm('dry_branches_medium_01',1.9,4.1,.3,tri=1800,size=512,col=False); 
WD=wood('weathered_planks',(.9,.75,.6),1.0); CV=mat('hessian_230',scale=.8,c=(.62,.5,.36),two=True); RP=flat((.4,.3,.18),1)
# أ: ظل العصا
with R.at(-1.6,-3.2,0):
    R.tube([(0,-.05,0),(.01,.7,0),(0,1.32,.01)],.022,wood('bark_brown_02' if False else 'dark_wood',(1.3,1.1,.8)),seg=10); R.torus(.95,.018,flat((.33,.2,.1),1),0,.012,0,rx=PI/2,seg=48)
    for i in range(12): a=i*PI/6; R.sph(.055 if i%3 else .085,mat('rock_08' if False else 'rock_boulder_dry',scale=.4),math.sin(a)*.95,.03,math.cos(a)*.95,seg=10,sy=.7)
    R.block(-.12,.12,-.12,.12)
R.spot('r4a',-1.6,1.1,-3.2)
# ب: السيارة
with R.at(-4.75,-1.45,PI*.06,y=-.12): R.m('covered_car',tri=9000,size=1024,sc=1.12,tint=(3.0,2.5,1.9),ground=False)
R.mm('metal_tool_chest',-3.55,-.2,.9,tri=2800,size=512,sc=.8); R.mm('old_tyre',-3.35,-2.7,.4,tri=1500,size=512,recenter=True); R.mm('rusted_spade_01',-3.5,-1.3,0,y=.02,tri=700,size=512,col=False)
R.spot('r4b',-4.2,1.35,-.9)
# ج: عداد الوقود
with R.at(2.2,-1.2,0):
    R.box(1.15,.05,.62,WD,0,.62,0,seg=.3); [R.box(.07,.62,.07,WD,sx*.5,0,sz*.24) for sx in(-1,1) for sz in(-1,1)]; R.block(-.58,.58,-.32,.32,hi=.67)
    R.m('metal_jerrycan_green',x=-.32,y=.67,tri=2600,size=1024,col=False); R.m('metal_jerrycan',x=.75,z=.1,ry=.5,tri=3000,size=512)
    def gau(im,d):
        w=im.width; c=w/2; d.rectangle([0,0,w,w],fill=(20,20,22)); d.ellipse([10,10,w-10,w-10],fill=(196,190,176),outline=(60,60,60),width=10)
        for i in range(9): a=PI*(1.17-i*1.34/8); d.line([(c+math.cos(a)*c*.82,c-math.sin(a)*c*.82),(c+math.cos(a)*c*(.6 if i%4==0 else .7),c-math.sin(a)*c*(.6 if i%4==0 else .7))],fill=(180,30,20) if i<2 else (30,30,30),width=9)
        a=PI*.96; d.line([(c,c),(c+math.cos(a)*c*.66,c-math.sin(a)*c*.66)],fill=(200,40,25),width=11); d.ellipse([c-22,c-22,c+22,c+22],fill=(30,30,30)); d.text((c,c*1.5),'وقود',font=font(66),fill=(40,40,40),anchor='mm')
    R.box(.34,.36,.13,flat((.05,.06,.06),.5),.22,.67,-.05,rx=-.12); R.lathe([(.145,0),(.16,0),(.16,.03),(.145,.03)],STEEL(),.22,.86,.03,rx=PI/2-.12); R.quad([.075,.715,.046],[.29,0,0],[0,.288,-.036],pic(art('gauge',512,512,gau),rough=.4,size=512,em=(.02,.02,.02)),uv=(0,0,1,1),seg=.1)
R.spot('r4c',2.2,1.1,-1.2)
# د: مرآة الإشارة
with R.at(4.6,2.0,-PI/2):
    for sx,rz in((-.42,.0),(.42,.0)): 
        for k in range(3): a=k*2.094; R.tube([(sx,1.0,0),(sx+math.sin(a)*.26,0,math.cos(a)*.26)],.016,WD,seg=8)
    MR=mat(c=(.9,.92,.95),rough=.04,metal=1,name='mirror'); 
    for sx,ry in((-.42,.35),(.42,-.35)):
        with R.at(sx,0,ry): R.m('ornate_mirror_01',y=1.42,z=.0,tri=2600,size=512,col=False,ground=False,sc=1.05); R.quad([-.17,1.08,.022],[.34,0,0],[0,.58,0],MR,seg=.2)
    padlock(R,'r4d',0,1.05,.12,2.0); R.tube([(-.42,1.0,.02),(0,1.05,.05),(.42,1.0,.02)],.012,RP,seg=6); R.block(-.66,.66,-.25,.25,hi=1.0)
R.spot('r4d',4.6,1.45,2.0)
# هـ: القِرب
with R.at(-2.0,1.2,PI):
    for k in(-1,1): [R.tube([(k*.85,1.75,0),(k*.85+sx*.35,0,sz)],.025,WD,seg=8) for sx,sz in((-1,-.35),(1,-.35),(0,.45))]
    R.tube([(-1.0,1.73,0),(1.0,1.73,0)],.027,WD,seg=10); LE=mat('brown_leather',c=(.75,.52,.36),scale=.6)
    for x,s in((-.5,1.0),(0,.72),(.48,.86)):
        R.lathe([(0,0),(.05*s,.0),(.15*s,.06*s),(.19*s,.24*s),(.17*s,.46*s),(.09*s,.62*s),(.035,.68*s),(.03,.74*s),(.045,.78*s),(0,.78*s)],LE,x,1.42-.78*s,0,seg=24); [R.tube([(x+q*.035,1.4,0),(x+q*.06,1.74,0)],.007,RP,seg=5) for q in(-1,1)]
        for sx in(-1,1): R.lathe([(0,0),(.03*s,.0),(.02*s,.09*s),(0,.1*s)],LE,x+sx*.12*s,1.42-.72*s,0,seg=10,rz=sx*2.6)
    R.m('metal_jug',x=.55,z=.42,tri=1200,size=256,col=False); R.m('brass_pot_02',x=-.35,z=.4,tri=1000,size=256,col=False); R.block(-1.1,1.1,-.3,.4,hi=1.0)
R.spot('r4e',-2.0,1.25,1.2)
# و: حروف على الرمل
def sw(im,d):
    w,h=im.size; t=texarr('sand_03',(w,h)); a=np.asarray(t).astype(np.float32); m=Image.new('L',(w,h)); q=ImageDraw.Draw(m)
    for i,s_ in enumerate(('غ ض ا','ن ج م','ش م س')): q.text((w/2,h*(.2+.3*i)),s_,font=font(190),fill=255,anchor='mm')
    m=np.asarray(m.filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255; ed=cv2.GaussianBlur(m,(0,0),7); g=np.roll(ed,-7,0)-np.roll(ed,7,0); a=a*np.array([1.33,1.12,.88])*(1-.42*m+.9*g)[...,None]; X_,Y_=np.meshgrid(np.linspace(-1,1,w),np.linspace(-1,1,h)); im.paste(Image.fromarray(np.clip(a,0,255).astype(np.uint8)))
    al=np.clip((1-np.maximum(np.abs(X_),np.abs(Y_)))*9,0,1); 
with R.at(4.6,-2.9,-.0): 
    R.quad([-1.05,.03,.8],[2.1,0,0],[0,0,-1.6],pic(art('sandw',1024,780,sw),rough=1),uv=(0,0,1,1),seg=.1)
    for i in range(26): a=i*2*PI/26; R.sph(.05+.03*rng.rand(),mat('rock_boulder_dry',scale=.4),math.cos(a)*1.14,.03,math.sin(a)*.88,seg=8,sy=.7)
    R.tube([(1.0,.05,.55),(.45,.62,.9)],.014,WD,seg=7)
R.spot('r4f',4.6,.75,-2.9)
# الجلسة والنار
RD=(120,22,24)
rug(R,'rug4',-.05,.1,2.3,1.5,[(118,20,22),(24,22,24),(226,208,170),(30,70,60)],ry=.15,seed=9,y=.02) if False else None
rug(R,'rug4',1.6,1.35,2.9,1.7,[(118,20,22),(24,22,24),(226,208,170),(200,130,40)],ry=0,seed=9,y=.022)
R.mm('stone_fire_pit',-.1,-.55,.3,y=.1,tri=2600,size=1024,sc=.85,ground=False,col=True); R.block(-.6,.4,-1.05,-.05,hi=.4)
for k in range(6): a=k*1.05; R.tube([(-.1+math.cos(a)*.34,.1,-.55+math.sin(a)*.34),(-.1+math.cos(a+.3)*.04,.42,-.55+math.sin(a+.3)*.04)],.032,mat('bark_willow',scale=.5,c=(.35,.28,.24)),seg=8)
R.sph(.2,mat(c=(.1,.02,.01),em=(3.2,.7,.08),name='ember',rough=1),-.1,.1,-.55,sy=.45)
for x,y,z,k in((0,.33,0,4.4),(-.11,.26,.07,3.2),(.12,.27,-.05,3.0),(.03,.24,.13,2.6)): R.flame(-.1+x,y,-.55+z,k)
R.lamp(-.1,.55,-.55,(1,.45,.14),16,.16,near=.35)
for x,z,ry in((2.75,1.9,-1.9),(.55,1.95,.6)): 
    with R.at(x,z,ry): R.m('throw_pillows_01',only=['pillow01' if x<1 else 'pillow02'],recenter=True,tri=1200,size=512,sc=1.1,col=False)
with R.at(1.65,1.2,.2): R.m('brass_diya_lantern' if False else 'tea_set_01',tri=5500,size=512,y=.025,sc=1.0,col=False)
# خيمة خلف الجلسة
with R.at(1.7,4.15,0):
    pass
TW,TD=4.6,2.4; ox,oz=-3.1,3.0
STR=art('tent',1024,1024,lambda im,d:im.paste(sadu(1024,1024,[(28,22,20),(222,206,172),(150,30,28),(70,48,34)],seed=3)))
def cloth(a,b,c_,d_,sag,m,uv=(2,1)):
    a,b,c_,d_=map(lambda v:np.array(v,float),(a,b,c_,d_)); n=15; U,V=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n)); P=((1-U)*(1-V))[...,None]*a+(U*(1-V))[...,None]*b+(U*V)[...,None]*c_+((1-U)*V)[...,None]*d_; P[...,1]-=sag*np.sin(U*PI)*np.sin(V*PI)+.02*np.sin(U*31)*np.sin(V*PI); gu=np.gradient(P,axis=1);gv=np.gradient(P,axis=0); N_=np.cross(gu,gv); N_/=np.linalg.norm(N_,axis=-1,keepdims=True)+1e-9
    N_=N_*np.sign(N_[...,1:2]+1e-6) if abs(N_[...,1].mean())>.3 else N_; q=np.arange((n-1)**2); q=q//(n-1)*n+q%(n-1); R.add(P.reshape(-1,3),N_.reshape(-1,3),np.stack([U*uv[0],V*uv[1]],-1).reshape(-1,2),np.vstack([np.stack([q,q+1,q+n+1],1),np.stack([q,q+n+1,q+n],1)]),dict(m,nosplit=1))
BLK=mat('hessian_230',scale=.5,c=(.12,.095,.08),two=True)
# بيت شعر عند الجهة اليمنى الأمامية (خلف الكاميرا الافتتاحية) 
A=[(-5.7,1.7,2.4),(-2.9,1.7,2.4),(-2.9,1.55,4.3),(-5.7,1.55,4.3)]; md=2.35
cloth((-5.8,1.75,2.3),(-4.3,md,2.35),(-4.3,md-.1,4.4),(-5.8,1.4,4.5),.12,BLK); cloth((-4.3,md,2.35),(-2.7,1.75,2.3),(-2.7,1.4,4.5),(-4.3,md-.1,4.4),.12,BLK)
cloth((-5.8,1.4,4.5),(-2.7,1.4,4.5),(-2.7,.02,4.75),(-5.8,.02,4.75),0,pic(STR,rough=1,two=True),uv=(1.6,1)); 
for x,y,z in((-5.75,1.74,2.32),(-4.3,md,2.35),(-2.75,1.74,2.32),(-4.3,md-.1,4.4)): R.tube([(x,0,z),(x,y+.05,z)],.028,WD,seg=8)
for a,b in(((-5.75,1.74,2.32),(-6.4,0,1.5)),((-4.3,md,2.35),(-4.3,0,1.2)),((-2.75,1.74,2.32),(-2.2,0,1.6))): R.tube([a,b],.007,RP,seg=5)
rug(R,'rug4b',-4.3,3.4,2.6,1.5,[(24,22,24),(150,30,28),(222,206,172),(200,140,50)],seed=2,y=.025); R.m('Lantern_01',x=-4.3,z=2.4,y=1.6,tri=3000,size=512,col=False,ground=False,sc=1.0) if False else None
R.lamp(-4.3,1.7,3.2,(1,.7,.35),3,near=.1)
# الصندوق
with R.at(.8,3.0,PI*.08):
    k=dict(sc=1.12,size=1024,ground=False); R.m('wooden_military_crate',tri=6500,skip=['lid','latc'],col=False,**k); 
    P=[q for q in __import__('ph').load('wooden_military_crate') if q['node'].endswith('lid')]; b=np.vstack([q['p'] for q in P]); print('lid',b.min(0),b.max(0))
    R.group('lid',(0,.3*1.12,-.26*1.12)); R.box(1.24*1.12,.05,.54*1.12,WD,0,.335,0,seg=.3); [R.box(.08,.02,.56*1.12,IRON(),x,.38,0) for x in(-.45,.45)]; R.end(); R.block(-.72,.72,-.32,.32,hi=.6); [R.cyl(.02,.04,BR(),-.0825+i*.033,.2,.29,rx=PI/2,seg=12) for i in range(6)]
R.spot('chest',.8,.75,3.0); know(R,0,-4.0,3.4); know(R,1,1.2,-3.3)
for x in(3.2,4.8): R.tube([(x,-.1,4.6),(x+.03,1.5,4.6)],.05,WD,seg=8); R.tube([(x,1.4,4.6),(x,1.1,4.66),(x,.9,4.62)],.02,flat((.5,.04,.03),1),seg=6)
R.bake(target=.36); envjpg('minedump_flats','env_r4')
