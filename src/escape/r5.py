from common import *
# سوق الذهب: رواق حجري وبضائع وفوانيس
R=Room('r5'); R.env='the_lost_city'; R.ery=2.2; R.eg=1.1; sd=np.array([-.62,.6,-.62]);sd/=np.linalg.norm(sd); R.sun=[*sd,46,30,15,.025,0]
SW=mat('sandstone_blocks_08',scale=2.6,c=(1.1,1.02,.92)); PLS=mat('clay_plaster',scale=2.4,c=(1.75,1.72,1.8)); FL=mat('worn_patterned_pavers' if False else 'stone_tiles_02',scale=2.6,c=(1.05,.95,.82)); DW=wood('dark_wood',(1.15,.9,.7)); CE=mat('bamboo_wall',c=(.75,.62,.46),scale=1.5); H=3.9
op=[('n',-3.0,1.1,1.5,2.0),('n',3.6,1.5,1.5,1.7),('w',-.4,1.1,1.4,2.0),('e',-3.0,1.3,1.2,1.8),('s',4,0,1.4,2.35)]
R.shell(FL,PLS,CE,H=H,op=op,dado=(SW,1.15)); ceil(R); beams(R,mat('bark_willow',c=(.8,.62,.45),scale=.8),H,8,r=.085); R.end()
for w,c,y,ww,h in op[:-1]: window(R,w,c,y,ww,h,DW,mull=(6,8))
door(R,wood('rough_pine_door' if False else 'weathered_brown_planks',(.9,.75,.6),1.4),DW)
# عقود حجرية بارزة على الجدارين
def arch(x,z,ry,w,h,dep=.32):
    with R.at(x,z,ry):
        for sx in(-1,1): R.box(.34,h-w/2+.17,dep,SW,sx*(w/2+.17),0,dep/2,seg=.4,col=True); R.box(.44,.1,dep+.08,SW,sx*(w/2+.17),h-w/2+.1,dep/2)
        n=11
        for i in range(n): a0=PI*(i+.5)/n; r=w/2+.18; R.box(.36,PI*r/n*1.02,dep,SW,math.cos(a0)*r,h-w/2+.18+math.sin(a0)*r-PI*r/n/2,dep/2,rz=a0,seg=.4,bev=.014)
arch(.4,-4.5,0,2.0,3.1); 
AWN=lambda k: pic(art(f'awn{k}',512,512,lambda im,d:[d.rectangle([i*64,0,i*64+63,512],fill=[(168,30,34),(232,214,176)][i%2] if k==0 else [(24,70,86),(232,214,176)][i%2] if k==1 else [(196,120,34),(120,24,30)][i%2]) for i in range(8)]),rough=1,two=True,size=512)
def awn(w,y,d,k,z0=0):
    n=13; U,V=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,7)); P=np.stack([(U-.5)*w,y-.42*V**1.3-.03*np.abs(np.sin(U*PI*4))*V,z0+d*V],-1); N_=np.stack([0*U,np.ones_like(U)*.9,np.ones_like(U)*.42],-1); q=np.arange((n-1)*6); q=q//(n-1)*n+q%(n-1); R.add(P.reshape(-1,3),N_.reshape(-1,3),np.stack([U*w/1.6,V*.8],-1).reshape(-1,2),np.vstack([np.stack([q,q+n,q+n+1],1),np.stack([q,q+n+1,q+1],1)]),dict(AWN(k),nosplit=1))
    for sx in(-1,1): R.tube([(sx*w/2,y-.02,z0),(sx*w/2,y-.42,z0+d)],.02,DW)
    R.tube([(-w/2,y-.43,z0+d),(w/2,y-.43,z0+d)],.022,DW)
CND=(1,.76,.5); GOLD=mat(c=(1,.72,.25),rough=.22,metal=1,name='gold')
def coins(x,y,z,n,s=.05,seed=0):
    r=np.random.RandomState(seed)
    for i in range(n): a=r.rand()*6.3; d=r.rand()**.6*s; R.cyl(.0125,.0025,GOLD,x+math.cos(a)*d,y+r.rand()*.012*(1.3-d/s),z+math.sin(a)*d,seg=10,rx=r.uniform(-.25,.25),rz=r.uniform(-.25,.25))
def bowlgold(x,y,z,seed): R.m('wooden_bowl_01',x=x,y=y,z=z,tri=700,size=256,col=False,sc=.75); coins(x,y+.045,z,26,.085,seed)
# أ: ميزان الصراف
with R.at(3.4,-2.9,0):
    R.m('chinese_console_table',z=0,tri=4500,size=1024,sc=(1.1,1.1,1.2)); T=.66*1.0
    P=__import__('ph').load('chinese_console_table'); T=max(q['p'][:,1].max() for q in P)*1.1
    b=BR(); R.lathe([(0,0),(.13,0),(.135,.02),(.05,.04),(.02,.07),(.016,.5),(.028,.52),(.02,.55),(0,.57)],b,0,T,0); R.tube([(-.34,T+.5,0),(0,T+.54,0),(.34,T+.46,0)],.009,b)
    for sx,dy in((-1,.5),(1,.46)):
        yy=T+dy-.32; [R.tube([(sx*.34,T+dy,0),(sx*.34+math.cos(a)*.105,yy+.02,math.sin(a)*.105)],.002,b,seg=4) for a in(0,2.09,4.18)]; R.lathe([(0,0),(.07,.004),(.115,.025),(.112,.027),(.065,.008),(0,.006)],b,sx*.34,yy,0)
    coins(-.34,T+.19,0,14,.06,2); coins(.34,T+.15,0,9,.05,3); bowlgold(-.58,T,.05,5); 
    for i in range(5): s=.02+.006*i; R.lathe([(0,0),(s,0),(s,s*1.5),(s*.4,s*1.7),(s*.45,s*2.3),(0,s*2.4)],b,.5+i*.075-.1,T,.16)
    R.m('jewel' if False else 'brass_goblets',x=.55,z=-.12,y=T,only=['goblet_01'],recenter=True,tri=1200,size=256,col=False)
R.spot('r5a',3.4,1.15,-2.9)
# ب: دفتر التاجر
with R.at(-2.6,.6,0):
    R.m('wooden_table_02',ml=.14,sc=(1.35,1,1.1),tri=196,size=1024,tint=(.75,.55,.42)); T=.8
    def led(im,d):
        w,h=im.size; d.rectangle([0,0,w,h],fill=(226,206,166)); f=font(36); r=np.random.RandomState(4); W_=['لؤلؤ','ذهب','فضة','مسك','عود','حرير','هيل','زعفران']
        for c in(0,1):
            x0=50+c*w//2
            for i in range(11): y=80+i*62; d.line([(x0,y+28),(x0+w//2-90,y+28)],fill=(180,140,90),width=2); d.text((x0+w//2-100,y),W_[r.randint(8)],font=f,fill=(60,34,20),anchor='rm'); d.text((x0+90,y),''.join('٠١٢٣٤٥٦٧٨٩'[k] for k in r.randint(1,10,r.randint(2,4))),font=f,fill=(140,30,24),anchor='mm')
            d.line([(x0+170,40),(x0+170,h-40)],fill=(180,60,40),width=3)
        im.paste(shade(im,.4,7))
    p=pic(art('led',1200,800,led),rough=.95); LE=mat('brown_leather',c=(.6,.36,.24),scale=.5)
    R.box(.86,.012,.58,LE,-.05,T,.08); [R.box(.4,.035,.54,flat((.7,.58,.4),.95),-.05+sx*.205,T+.012,.08,rz=sx*.05) for sx in(-1,1)]; R.quad([-.46,T+.069,.345],[.41,-.02,0],[0,0,-.53],p,uv=(0,0,.5,1),seg=.08); R.quad([-.05,T+.049,.345],[.41,.02,0],[0,0,-.53],p,uv=(.5,0,1,1),seg=.08)
    R.lathe([(0,0),(.035,0),(.04,.03),(.022,.05),(.026,.065),(0,.06)],b,.55,T,.0); R.tube([(.55,T+.04,0),(.62,T+.22,-.05),(.7,T+.33,-.08)],.004,flat((.85,.8,.7)),seg=5); bowlgold(.62,T,.28,8); R.m('wooden_lantern_01',x=-.72,z=-.25,y=T,tri=2600,size=512,col=False,sc=.85); R.flame(-.72,T+.17,-.25,1.1); R.lamp(-.72,T+.22,-.25,CND,4,near=.14)
    for i in range(9): R.box(.045,.045,.02,DW,.36+.0*i,T+.0,-.3+.0) if i==0 else None
    R.box(.42,.025,.24,DW,.42,T,-.25); [R.tube([(.24+j*.045,T+.03,-.35),(.24+j*.045,T+.03,-.15)],.002,b,seg=4) for j in range(9)]; [R.sph(.013,flat((.35,.05,.03),.3),.24+j*.045,T+.034,-.34+k*.028+(.05 if (j*3+k)%4>1 else 0),seg=8,sy=.8) for j in range(9) for k in range(5)]
    R.m('wooden_stool_02',x=.0,z=-.68,tri=1500,size=512)
R.spot('r5b',-2.6,1.05,.6)
# ج: لوحة الألغاز
def rid(im,d):
    w,h=im.size; t=np.asarray(texarr('wood_table_worn',(w,h))).astype(np.float32)*np.array([.75,.62,.5]); im.paste(Image.fromarray(np.clip(t,0,255).astype(np.uint8))); d=ImageDraw.Draw(im); g=(240,196,104); d.rectangle([28,28,w-28,h-28],outline=g,width=8); d.rectangle([48,48,w-48,h-48],outline=g,width=2)
    d.text((w/2,h*.2),'لوحة الألغاز',font=font(120),fill=g,anchor='mm')
    for i,s_ in enumerate(('ما الذي يباع ولا يُشترى؟','وما الذي كلما زاد نقص؟','اسأل لسانك قبل سؤالك')): d.text((w/2,h*(.44+i*.17)),s_,font=font(66),fill=(238,224,190),anchor='mm')
with R.at(.4,-4.45,0): R.box(1.8,1.35,.06,DW,0,1.02,.03,seg=.4); R.quad([-.84,1.08,.063],[1.68,0,0],[0,1.23,0],pic(art('rid',1200,880,rid),rough=.7),uv=(0,0,1,1),seg=.1); [R.tube([(sx*.7,2.37,.06),(sx*.5,2.62,.08)],.012,IRON()) for sx in(-1,1)]
for sx in(-1,1): R.lathe([(0,0),(.05,0),(.055,.01),(.05,.16),(.0,.17)],mat(c=(.5,.3,.1),rough=.4,metal=1,name='sconce'),.4+sx*1.18,1.95,-4.1); R.flame(.4+sx*1.18,2.12,-4.08,1.5); R.lamp(.4+sx*1.18,2.22,-4.0,CND,5,near=.1)
R.spot('r5c',.4,1.75,-4.3)
# د: عقد اللؤلؤ
with R.at(-4.6,-3.0,.5):
    R.m('side_table_01' if False else 'painted_wooden_cabinet',tri=1700,size=1024,tint=(.42,.26,.17),sc=(1.1,.76,.95)); T=1.18*.76; BU=[(0,0),(.14,0),(.12,.03),(.05,.07),(.05,.12),(.12,.17),(.17,.25),(.18,.33),(.15,.40),(.07,.45),(.055,.54),(0,.55)]; VEL=mat('velour_velvet',c=(.28,.03,.06),scale=.6); R.box(.95,.05,.42,VEL,0,T,0,bev=.02)
    R.lathe(BU,VEL,0,T+.05,-.05,seg=30); PR=mat(c=(.9,.85,.76),rough=.12,name='pearl'); RB=mat(c=(.5,.02,.04),rough=.1,name='ruby')
    for L_ in range(3):
        n=22+L_*4
        for i in range(n): a=PI*(-.12+1.24*i/(n-1)); rr=.085+L_*.032; R.sph(.0085+.0015*L_,GOLD if (i+L_)%5==0 else RB if (i+L_)%7==0 else PR,(px:=-math.cos(a)*rr*1.05),T+.05+(py:=.42-max(0,math.sin(a))*rr*(1.05+L_*.2)+.03*(math.sin(a)<0)),-.05+math.sqrt(max(np.interp(py,[q[1] for q in BU[4:]],[q[0] for q in BU[4:]])**2-px*px,.0004))+.008,seg=8)
    for i in range(16): a=i*PI/8; R.sph(.012,[PR,GOLD,RB,PR][i%4],.34+math.cos(a)*.07,T+.062,.06+math.sin(a)*.05,seg=8)
    bowlgold(-.35,T+.05,.02,11)
R.spot('r5d',-4.6,1.3,-3.0)
# هـ: جرار العطار
with R.at(4.5,1.6,-PI/2):
    R.box(1.7,.07,.62,DW,0,.7,0,seg=.4); R.box(1.6,.7,.5,wood('weathered_brown_planks',(.8,.62,.48),1.2),0,0,0,seg=.4); R.block(-.86,.86,-.32,.32,hi=.77); T=.77
    for a,x,z,s in(('brass_vase_01',-.65,-.12,.75),('brass_vase_02',-.4,-.02,.75),('antique_ceramic_vase_01',-.1,-.08,.85),('jug_01',.2,.04,1.3),('ceramic_vase_03',.42,-.1,.95),('brass_pot_01',.67,-.02,.95)): R.m(a,x=x,z=z,y=T,sc=s,tri=1500,size=512,col=False)
    for i in range(6): c=[(.6,.22,.03),(.35,.05,.03),(.5,.4,.05),(.12,.2,.05),(.3,.14,.05),(.6,.5,.3)][i]; R.lathe([(0,0),(.06,0),(.085,.05),(.08,.055),(0,.04)],b,-.7+i*.28,T,.22,seg=18); R.lathe([(.078,.0),(.03,.05),(0,.065)][::-1] if False else [(0,.0),(.077,.0),(.035,.045),(0,.06)],flat(c,1),-.7+i*.28,T+.05,.22,seg=16)
    awn(2.0,2.55,.95,1,z0=-1.45) if False else None
R.spot('r5e',4.5,1.35,1.6)
with R.at(5.62,1.6,-PI/2): R.m('wooden_display_shelves_01',ry=PI/2,tri=900,size=512,sc=(1,1.15,1.4),tint=(.5,.34,.22)); [R.m(a,x=x,z=.02,y=y,sc=s,tri=700,size=256,col=False) for a,x,y,s in(('brass_vase_03',-.5,1.3,1.4),('brass_vase_04',-.05,1.3,1.5),('ceramic_vase_01',.45,1.3,.5),('brass_pot_02',-.5,.88,.7),('jug_01',.45,.88,.9))]
awn_=0
# و: بسطة المقايضة
with R.at(-5.3,2.6,PI/2):
    R.box(1.9,.06,.8,DW,0,.78,0,seg=.4); [R.box(.08,.78,.08,DW,sx*.88,0,sz*.33) for sx in(-1,1) for sz in(-1,1)]; [R.box(.06,1.75,.06,DW,sx*.9,.8,-.3) for sx in(-1,1)]; R.block(-.95,.95,-.4,.4,hi=.85); T=.84; awn(2.1,2.62,1.05,0,z0=-.35); R.quad([-.93,.12,.405],[1.86,0,0],[0,.66,0],mat('caban' if False else 'hessian_230',scale=.6,c=(.75,.55,.35)),seg=.2)
    R.m('wicker_basket_01',x=-.65,z=.05,y=T,tri=1800,size=512,col=False,sc=1.2); [R.sph(.045,flat([(.55,.06,.03),(.6,.3,.03),(.35,.45,.05)][i%3],.4),-.65+(i%3-1)*.085,T+.1+(i//6)*.05,.05+((i//3)%2-.5)*.1,seg=12) for i in range(9)]
    R.m('wicker_basket_02',x=-.15,z=.02,y=T,tri=1800,size=512,col=False,recenter=True,sc=.7); R.m('food_pomegranate_01',x=.25,z=.18,y=T,tri=900,size=256,col=False,recenter=True); 
    for i in range(4): c=[(.45,.03,.05),(.03,.2,.3),(.55,.35,.05),(.1,.25,.1)][i]; R.lathe([(0,0),(.055,0),(.06,.01),(.06,.44),(.055,.45),(0,.45)],mat('crepe_satin',c=tuple(v*1.6 for v in c),scale=.5,name=f'silk{i}'),.42+i*.125,T+.06+(i%2)*.0,-.2,rx=PI/2,seg=18)
    R.m('antique_ceramic_vase_01',x=.78,z=.1,y=T,tri=1500,size=256,col=False,sc=.6) if False else None; padlock(R,'r5f',0,.72,.42,2.2); R.lathe([(.0,0),(.09,.0),(.1,-.1),(0,-.11)],b,-.0,2.0,.1) if False else None
R.spot('r5f',-5.1,1.2,2.6)
chest(R,1.0,2.7,tint=(1.3,1.0,.6)); know(R,0,5.0,-.9); know(R,1,-1.6,-3.7)
rug(R,'rug5',.6,.55,3.6,2.3,[(116,22,24),(226,190,110),(24,44,66),(190,96,40)],seed=6)
for i,(c,x) in enumerate((((60,96,70),-1.95),((30,46,92),-2.1))): 
    with R.at(-5.96,-1.95+i*0,PI/2): 
        if i==0: R.quad([-.6,1.15,.02],[1.2,0,0],[0,1.9,0],pic(art('hang5',700,1024,lambda im,d:im.paste(sadu(700,1024,[(28,44,74),(226,194,120),(140,28,30),(60,100,96)],seed=12))),rough=1),uv=(0,0,1,1),seg=.12); R.tube([(-.68,3.06,.03),(.68,3.06,.03)],.02,DW)
R.mm('wooden_barrels_01',-1.0,4.0,0,only=['barrel01'],recenter=True,tri=2600,size=512); R.mm('wooden_crate_01',2.6,4.0,.2,tri=1500,size=512); R.mm('brass_vase_01',5.5,-4.1,0,tri=1800,size=512,sc=1.5); R.mm('potted_plant_02',-5.45,4.05,.5,tri=5000,size=512); R.mm('antique_ceramic_vase_01',5.45,3.7,0,tri=1500,size=512,sc=1.7)
ceil(R)
for x,z,y in((-2.2,-1.2,2.75),(2.4,.3,2.85),(-3.6,2.6,2.7)): 
    hang(R,'lantern_chandelier_01',x,y+.72,z,H,tri=2200,size=512,sc=.85); R.tube([(x,y+.7,z),(x,H-.1,z)],.007,IRON(),seg=5); R.flame(x,y+.3,z,2.6,'g')
R.end()
for x,z,y in((-2.2,-1.2,2.75),(2.4,.3,2.85),(-3.6,2.6,2.7)): R.lamp(x,y+.25,z,CND,7,near=.32)

# مزيد من روح السوق
SK=mat('hessian_230',scale=.5,c=(1.05,.85,.6))
for i,(x,z,c) in enumerate(((1.95,-4.1,(.55,.2,.03)),(2.0,-3.5,(.45,.06,.03)),(-.95,-4.15,(.5,.4,.06)),(5.5,.35,(.5,.3,.1)),(5.45,-.15 if False else 2.9,(.13,.22,.06)),(-5.5,1.3,(.42,.05,.04)),(-5.5,.75,(.6,.5,.28)))):
    s=.9+.1*(i%3); R.lathe([(0,0),(.2*s,0),(.25*s,.06),(.26*s,.3),(.23*s,.44),(.25*s,.47),(.245*s,.5),(.21*s,.47),(.2*s,.44)],SK,x,0,z,seg=22); R.lathe([(.215*s,.43),(.12*s,.52),(0,.57)],flat(c,1),x,0,z,seg=20); R.block(x-.24,x+.24,z-.24,z+.24,hi=.5)
def swag(x0,z0,x1,z1,y,k,w=.75):
    n=17; U,V=np.meshgrid(np.linspace(0,1,n),np.linspace(-.5,.5,5)); d=np.array([x1-x0,0,z1-z0]); L=np.linalg.norm(d); d/=L; s=np.array([-d[2],0,d[0]]); P=np.array([x0,y,z0])+U[...,None]*d*L+V[...,None]*s*w; P[...,1]-=.42*np.sin(U*PI)+.05*np.abs(V)*2*np.sin(U*PI); N_=np.zeros_like(P); N_[...,1]=-1; q=np.arange((n-1)*4); q=q//(n-1)*n+q%(n-1); R.add(P.reshape(-1,3),N_.reshape(-1,3),np.stack([V+.5,U*L/2],-1).reshape(-1,2),np.vstack([np.stack([q,q+1,q+n+1],1),np.stack([q,q+n+1,q+n],1)]),dict(mat('crepe_satin',c=[(1.2,.16,.14),(1.3,.72,.16),(.14,.5,.55)][k],scale=.6,two=True,name=f'swag{k}'),nosplit=1))
ceil(R); swag(-5.8,-1.6,-.6,-3.9,3.62,0); swag(-.4,-1.7,5.8,-3.0,3.62,1); swag(-1.2,3.9,5.8,1.6,3.62,2); swag(-5.8,1.0,1.0,.6,3.66,1); R.end()
with R.at(-1.6,4.46,PI): 
    for x,sd_,pl in((-.75,14,[(120,24,26),(230,200,140),(30,60,80),(200,120,40)]),(.75,15,[(34,60,56),(232,206,150),(150,40,30),(210,150,60)])): R.quad([x-.6,.95,.02],[1.2,0,0],[0,2.0,0],pic(art(f'hang5{sd_}',640,1024,lambda im,d,sd_=sd_,pl=pl:im.paste(sadu(640,1024,pl,seed=sd_))),rough=1),uv=(0,0,1,1),seg=.12); R.tube([(x-.68,2.96,.03),(x+.68,2.96,.03)],.02,DW)
for i in range(4): c=[(120,24,26),(30,60,80),(190,110,40),(50,90,70)][i]; R.cyl(.1,1.3,mat('hessian_230',scale=.4,c=[(1.0,.12,.12),(.12,.3,.45),(1.0,.5,.12),(.2,.45,.3)][i],name=f'roll{i}'),-2.9-i*.21,.06,4.25,rx=-.12,seg=16)
R.block(-3.7,-2.7,4.0,4.4)
R.bake(target=.3); envjpg('the_lost_city','env_r5')
