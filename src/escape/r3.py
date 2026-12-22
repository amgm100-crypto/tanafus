from common import *
# المختبر الأخير: بلا نوافذ، طوارئ حمراء
R=Room('r3'); R.env='courtyard_night'; R.eg=.02; R.meta['sky']=.03
TL=mat('long_white_tiles',scale=1.8,c=(.62,.68,.66)); UP=mat('concrete_wall_006',scale=2.6,c=(.62,.7,.68)); FL=mat('large_grey_tiles',scale=2.4,c=(.72,.76,.76)); CE=mat('concrete_wall_004',scale=3,c=(.5,.5,.5)); MT=mat('metal_plate',scale=1.4,c=(.8,.82,.85)); DK=flat((.02,.022,.026),.45); WH=flat((.62,.66,.68),.35); GR=flat((.16,.18,.2),.5); RUB=flat((.012,.012,.014),.8)
R.shell(FL,UP,CE,H=3.4,op=[('s',4,0,1.4,2.35)],dado=(TL,1.5)); ceil(R)
# أنابيب ومجاري هواء
R.box(.62,.42,8.9,MT,-3.6,2.9,0,seg=.5); 
for z in(-3,-1,1,3): R.box(.68,.48,.05,GR,-3.6,2.87,z); R.box(.5,.02,.3,DK,-3.6,2.885,z+.8)
for i,(x,r) in enumerate(((1.7,.07),(1.95,.045),(2.12,.045),(3.9,.1))): R.tube([(x,3.2-r,-4.45),(x,3.2-r,4.45)],r,mat('rusty_painted_metal' if i%2 else 'metal_plate',scale=.8,c=(.6,.3,.25) if i==0 else (.7,.7,.7)),seg=12)
for x,z in((-1,-1.9),(-1,1.9)):
    R.box(1.25,.06,.32,WH,x,3.3,z); 
    for s in(-.08,.08): R.tube([(x-.56,3.27,z+s),(x+.56,3.27,z+s)],.018,mat(c=(.5,.5,.5),em=(.9,1.1,1.15) if z<0 else (.12,.15,.16),name=f'fl{z}'),seg=8)
R.end()
R.lamp(-1,3.2,-1.9,(.65,.95,1),2.6,.05,near=.1)
def emer(x,z,ry,y=2.45,on=True):
    with R.at(x,z,ry): R.box(.3,.18,.08,GR,0,y,.04); R.lathe([(0,0),(.07,0),(.07,.05),(.04,.09),(0,.1)],mat(c=(.6,.02,.01),em=(2.4,.07,.04),name='emer',rough=.3),0,y+.09,.08,rx=PI/2); R.lamp(0,y+.09,.3,(1,.07,.04),8,.06,near=.1)
emer(-5.98,1.2,PI/2); emer(5.98,.2,-PI/2); emer(-3.2,-4.48,0); emer(2.4,4.48,PI)
door(R,MT,GR)
# ممر خلف الباب
for q in(([2.9,0,7.4],[2.4,0,0],[0,0,-2.55]),): R.quad(*q,FL)
R.quad([2.9,0,4.85],[0,0,2.55],[0,2.6,0],UP) ; R.quad([5.3,0,7.4],[0,0,-2.55],[0,2.6,0],UP); R.quad([5.3,0,7.4],[-2.4,0,0],[0,2.6,0],TL); R.quad([2.9,2.6,4.85],[2.4,0,0],[0,0,2.55],CE); R.lamp(4,2.3,6.4,(.7,1,.85),4,near=.1)
# أ: لوحة الدوائر
with R.at(-1.6,-4.47,0):
    R.box(1.9,1.5,.04,GR,0,.85,.0,seg=.5); R.m('power_box_01',x=-.55,z=.07,y=1.6,sc=1.45,tri=4500,size=1024,ground=False,col=False); R.m('retro_multimeter',x=.1,z=.36,y=.9,tri=1500,size=512,col=False) if False else None
    for r_ in range(3):
        for c_ in range(3): on=(r_*3+c_)%4!=1; x=.1+c_*.25;y=2.05-r_*.28; R.box(.17,.17,.03,DK,x,y-.085,.03); R.cyl(.045,.03,mat(c=(.1,.1,.1),em=(.03,.5,.12) if on else (.7,.03,.015),name=f'led{on}',rough=.3),x,y,.045,rx=PI/2)
    for i in range(5): R.tube([(.1+i*.12,.86,.04),(.1+i*.12,.5,.05+.02*i),(.0+i*.2,.03,.06)],.012,flat([(.5,.03,.02),(.02,.1,.4),(.5,.35,.02),(.03,.3,.08),(.02,.02,.02)][i],.5),seg=6)
    R.m('utility_box_02',x=1.5,z=.24,tri=3000,size=1024,col=True); R.m('metal_toolbox',x=-.7,z=.42,tri=3500,size=512,ry=.4)
R.spot('r3a',-1.6,1.7,-4.3)
# ب: خزائن العينات
LK=[(.42,.05,.04),(.04,.13,.38),(.5,.33,.03),(.05,.3,.12),(.35,.36,.38)]
for i,c in enumerate(LK):
    with R.at(-5.68,-2.9+i*.62,PI/2):
        P=mat('blue_metal_plate' if False else 'metal_plate_02',c=tuple(v*2.6 for v in c),scale=1.2,name=f'lk{i}'); R.box(.6,1.95,.52,GR,0,0,0,seg=.4); R.box(.55,1.78,.03,P,0,.12,.27,seg=.3)
        for k in range(5): R.box(.3,.014,.008,DK,0,1.55+k*.05,.287)
        R.box(.03,.16,.03,STEEL(),.2,.95,.3); R.box(.14,.09,.006,flat((.75,.73,.65)),0,1.36,.288); R.cyl(.02,.012,mat(c=(.1,.1,.1),em=(.6,.03,.015) if i!=2 else (.03,.5,.12),name=f'lkl{i==2}'),-.18,1.4,.288,rx=PI/2)
R.block(-5.98,-5.38,-3.25,-.05,hi=1.95); R.spot('r3b',-5.35,1.3,-1.6)
with R.at(-5.6,1.0,PI/2): R.m('worn_metal_rack',tri=3000,size=1024); [R.m('chemistry_set',x=-.05,z=.05,y=y,tri=4000,size=512,col=False,sc=.75) for y in(.98,)]; R.m('industrial_pastic_container',y=.42,tri=1500,size=512,col=False,sc=.8,recenter=True); R.m('old_gas_mask',x=.15,z=.08,y=1.62,tri=3500,size=512,col=False,only=None) if False else R.m('medical_box',x=.05,z=.05,y=1.5,tri=1800,size=512,col=False)
# ج: شاشة الرموز
def scr(im,d):
    w,h=im.size; d.rectangle([0,0,w,h],fill=(3,16,12)); r=np.random.RandomState(3); g=(90,255,170); f=ImageFont.load_default(26)
    for i in range(16): d.text((40,40+i*34),' '.join('%02X'%r.randint(256) for _ in range(12)),font=f,fill=(30,130,90) if i%5 else g)
    d.rectangle([w*.56,h*.14,w*.94,h*.5],outline=g,width=5); f2=font(84); d.text((w*.75,h*.32),'نَواة',font=f2,fill=g,anchor='mm'); d.rectangle([w*.56,h*.6,w*.94,h*.68],outline=(255,90,70),width=4); d.rectangle([w*.565,h*.61,w*.8,h*.67],fill=(255,90,70)); d.text((w*.75,h*.8),'الإغلاق التام',font=font(56),fill=(255,110,90),anchor='mm')
    for y in range(0,h,4): d.line([(0,y),(w,y)],fill=(0,8,6))
SC=pic(art('scr',1024,640,scr),rough=.25,em=(.0,.0,.0)); 
with R.at(2.2,-1.2,0):
    R.m('metal_office_desk',tri=4500,size=1024); T=.79; 
    for x,ry,w in((-.42,.18,.72),(.36,-.16,.72)):
        with R.at(x,-.14,ry,y=0): 
            R.box(w,.47,.035,DK,0,T+.16,0); R.cyl(.12,.015,DK,0,T,0); R.box(.05,.2,.03,DK,0,T,-.03); p=dict(SC,em=(.55,.75,.6),name='scrE'); R.quad([-w/2+.02,T+.18,.019],[w-.04,0,0],[0,.43,0],p,uv=(0,0,1,1),seg=.1)
    R.box(.46,.02,.16,DK,-.02,T,.22,rx=.03); 
    for r_ in range(4):
        for c_ in range(13): R.box(.028,.012,.028,flat((.09,.09,.1),.6),-.21+c_*.0325,T+.018,.17+r_*.034,bev=.003,seg=1)
    R.m('modified_thermos',x=.82,z=.1,y=T,tri=1500,size=256,col=False); R.m('industrial_microscope',x=-.84,z=-.02,y=T,tri=4000,size=512,col=False); R.m('SchoolChair_01',x=.1,z=.85,ry=2.6,tri=2500,size=512)
    R.lamp(0,T+.45,.2,(.4,1,.75),1.0,near=.1)
R.spot('r3c',2.2,1.35,-1.2)
# د: الروبوت
with R.at(4.4,2.2,-PI/2):
    PL=flat((.4,.42,.42),.3); JN=flat((.03,.03,.035),.4)
    R.lathe([(0,0),(.3,0),(.33,.03),(.33,.16),(.26,.22),(0,.22)],PL,0,.02,0); R.torus(.325,.012,mat(c=(.1,.1,.1),em=(.6,.03,.015),name='rb'),0,.13,0,rx=PI/2)
    R.lathe([(0,0),(.09,0),(.08,.3),(.1,.34),(0,.34)],JN,0,.23,0); R.lathe([(0,0),(.13,0),(.21,.08),(.235,.3),(.2,.42),(.1,.47),(0,.47)],PL,0,.55,0); R.box(.2,.13,.02,DK,0,.78,.215); [R.cyl(.012,.01,mat(c=(.1,.1,.1),em=e,name=f'rbl{i}'),-.05+i*.05,.845,.228,rx=PI/2) for i,e in enumerate(((1.5,.1,.05),(1.2,.7,.05),(.05,.3,.05)))]
    R.cyl(.055,.09,JN,0,1.0,0); R.group('head',(0,1.1,0)) if False else None; R.lathe([(0,0),(.12,0),(.185,.04),(.21,.13),(.2,.23),(.13,.31),(0,.33)],PL,0,1.07,0,seg=36); R.lathe([(.0,0),(.17,0),(.17,.02),(.15,.03),(0,.03)],DK,0,1.215,.085,rx=PI/2) if False else R.box(.27,.13,.09,DK,0,1.14,.15,bev=.03)
    for sx in(-1,1): R.sph(.07,JN,sx*.27,.93,0); R.tube([(sx*.29,.93,0),(sx*.36,.72,.03),(sx*.33,.52,.16)],.034,PL,seg=12); R.sph(.045,JN,sx*.36,.72,.03); R.sph(.045,JN,sx*.33,.52,.16); [R.tube([(sx*.33+k*.025,.51,.18),(sx*.33+k*.035,.46,.23),(sx*.33+k*.02,.42,.24)],.01,JN,seg=6) for k in(-1,0,1)]
    R.cyl(.012,.12,JN,.08,1.38,-.02); R.sph(.022,mat(c=(.1,.1,.1),em=(2,.1,.05),name='rba'),.08,1.51,-.02)
    R.block(-.4,.4,-.36,.36,hi=1.0)
    R.group('eyes',(0,1.2,.2)); EY=mat(c=(.1,.01,.01),em=(3,.12,.06),name='eye'); 
    for sx in(-1,1): R.sph(.026,EY,sx*.062,1.215,.192)
    R.end()
R.spot('r3d',4.4,1.25,2.2)
# هـ: خريطة الشبكة المجسمة
with R.at(-2.2,1.2,PI):
    R.lathe([(0,0),(.5,0),(.52,.04),(.34,.12),(.3,.7),(.52,.8),(.62,.82),(.62,.9),(.56,.92),(0,.92)],GR,0,0,0,seg=40); R.torus(.58,.014,mat(c=(.05,.1,.1),em=(.03,.4,.55),name='holo2'),0,.925,0,rx=PI/2,seg=48); R.lathe([(0,0),(.5,0),(.5,.005),(0,.006)],DK,0,.921,0,seg=40); R.block(-.56,.56,-.56,.56,hi=.9)
    R.group('holo',(0,1.35,0)); HL=mat(c=(.02,.05,.06),em=(.02,.34,.5),name='holo'); rng=np.random.RandomState(7); pt=[np.array([0,1.35,0])]+[np.array([math.cos(a)*.4*k,1.35+rng.uniform(-.22,.22),math.sin(a)*.4*k]) for a,k in zip(np.linspace(0,2*PI,10)[:-1],[1,.7,1,.8,1,.65,1,.8,1])]
    for i,q in enumerate(pt): R.sph(.035 if i else .06,HL,*q,seg=12)
    for i in range(1,10): R.tube([pt[i],pt[i%9+1]],.005,HL,seg=5); i%2 and R.tube([pt[0],pt[i]],.005,HL,seg=5)
    R.end(); R.lamp(0,1.4,0,(.15,.85,1),2.4,.25,near=.6)
R.spot('r3e',-2.2,1.4,1.2)
# و: الخادم
def rack(im,d):
    w,h=im.size; d.rectangle([0,0,w,h],fill=(14,15,17)); r=np.random.RandomState(2); y=10
    while y<h-40:
        hh=r.choice([42,42,64,88]); d.rectangle([12,y,w-12,y+hh-6],fill=(30,32,36),outline=(56,60,66),width=2)
        for x in range(40,int(w*.6),9): d.line([(x,y+10),(x,y+hh-16)],fill=(10,11,12),width=4)
        for k in range(7): c=[(60,255,130),(60,255,130),(255,70,50),(255,180,40)][r.randint(4)]; d.ellipse([w*.66+k*26,y+hh/2-8,w*.66+k*26+10,y+hh/2+2],fill=c)
        y+=hh
rk=art('rack',512,1024,rack); 
with R.at(4.9,-4.05,0):
    for i in(-1,0,1):
        R.box(.62,2.1,.72,DK,i*.66,0,0,seg=.5); R.quad([i*.66-.28,.08,.365],[.56,0,0],[0,1.94,0],pic(rk,rough=.4,em=(.7,.7,.7),name='rack'),uv=(0,0,1,1),seg=.12); R.box(.02,.3,.03,STEEL(),i*.66+.26,.95,.375)
    R.block(-1,1,-.38,.38,hi=2.1); padlock(R,'r3f',.24,1.1,.41,1.6); R.box(.13,.2,.05,GR,-.98,1.05,.4) 
    for i in range(4): R.tube([(-.9+i*.5,2.1,-.1),(-.9+i*.5,2.5,-.15),(-.7+i*.4,3.3,-.2)],.02,RUB,seg=8)
    R.lamp(0,1.2,.75,(.4,1,.6),.7,.2,near=.05)
R.spot('r3f',4.9,1.45,-3.65)
# الخزنة
with R.at(.6,3.0,PI*.08): 
    BM=mat('metal_plate',c=(.5,.55,.6),scale=1.1,name='safe'); R.box(1.0,.62,.62,BM,0,0,0,bev=.02,seg=.3,col=True); 
    for x in(-.46,.46): R.box(.07,.64,.66,GR,x,0,0,bev=.01)
    R.group('lid',(0,.63,-.31)); R.box(1.02,.1,.64,BM,0,.63,0,bev=.03,seg=.3); R.box(.3,.03,.08,GR,0,.73,.18); R.box(.36,.1,.02,mat(c=(.02,.02,.02),em=(.9,.12,.05),name='safeL'),0,.64,.325); R.end(); R.cyl(.09,.04,STEEL(),0,.35,.31,rx=PI/2); R.torus(.09,.012,DK,0,.35,.35)
    for i in range(6): R.cyl(.018,.03,BR(),-.0825+i*.033,.2,.31,rx=PI/2,seg=12)
R.spot('chest',.6,.8,3.0)
know(R,0,-4.6,3.4); know(R,1,1.2,-3.6)
# جو الرعب
R.mm('wheelchair_01',-3.6,3.3,2.3,tri=5000,size=1024); R.mm('metal_trash_can',3.05,-3.9,.3,only=['metal_trash_can_rust'],tri=2600,size=512,recenter=True); R.mm('korean_fire_extinguisher_01',5.75,3.2,0,tri=2500,size=512); R.mm('steel_frame_shelves_01',5.6,.55,PI/2,sc=.1,tri=1800,size=1024) if False else None; R.mm('security_camera_01',-5.7,-4.2,PI/4,y=2.75,tri=2500,size=512,col=False,ground=False); R.mm('metal_tool_chest',2.7,4.05,PI,tri=3000,size=512); R.mm('cardboard_box_01',-5.4,3.9,.5,tri=600,size=512,recenter=True); R.mm('modular_electric_cables',0,0,0,tri=10) if False else None
rng=np.random.RandomState(9)
for _ in range(26): x,z=rng.uniform(-3.4,3.5),rng.uniform(-3.4,3.8); R.quad([x,.004+rng.rand()*.004,z],[.2*math.cos(a:=rng.rand()*6),0,.2*math.sin(a)],[.28*math.sin(a),0,-.28*math.cos(a)],pic(art('paper',210,297,lambda im,d:([d.rectangle([0,0,210,297],fill=(205,203,192))]+[d.line([(20,30+i*14),(rng.randint(110,190),30+i*14)],fill=(90,90,95),width=3) for i in range(17)])),size=256,rough=.95),uv=(0,0,1,1),seg=.2)
R.bake(target=.13); envjpg('courtyard_night','env_r3')
