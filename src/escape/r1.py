from common import *
R=Room('r1'); R.env='umhlanga_sunrise'; R.ery=.63; R.eg=1.6; sd=np.array([.42,.44,-1.]);sd/=np.linalg.norm(sd); R.sun=[*sd,38,23,11,.03,0]
W=mat('painted_plaster_wall',c=(1.25,1.17,1.04),scale=2.4); CO=mat('coral_fort_wall_01',scale=2.6); FL=mat('old_wooden_floor_02' if False else 'wood_planks_dirt',scale=2.2); CE=mat('bamboo_wall',c=(.8,.7,.55),scale=1.6); DW=wood('dark_wood',(1.1,.95,.8)); PW=wood('weathered_planks',(.62,.78,.80),1.4)
op=[('n',-3.0,.95,1.5,1.75),('n',3.4,1.25,1.5,1.5),('w',-.3,.95,1.4,1.75),('e',-2.6,1.1,1.3,1.6),('s',4,0,1.4,2.35)]
R.shell(FL,W,CE,H=3.5,op=op,dado=(CO,1.0),trim=None); R.group('ceil',(0,0,0)); beams(R,mat('bark_willow',c=(.8,.65,.5),scale=.8),3.5,9); R.end()
for w,c,y,ww,h in op[:-1]: window(R,w,c,y,ww,h,PW,shut=PW)
door(R,wood('weathered_planks',(.62,.78,.80),1.4,name='doorw'),DW)
def parch(im,d):
    w,h=im.size; t=texarr('aerial_beach_01',(w,h)) if False else Image.new('RGB',(w,h),(226,205,160)); im.paste(t)
    rng=np.random.RandomState(4); 
    def blob(cx,cy,r,s,c,o): 
        a=np.linspace(0,2*PI,90); q=sum(np.sin(a*k+rng.rand()*6)*s/k for k in range(2,8)); d.polygon([(cx+math.cos(t)*(r+v),cy+math.sin(t)*(r*.75+v)) for t,v in zip(a,q)],fill=c,outline=o)
    d.rectangle([26,26,w-26,h-26],fill=(196,205,180))
    for i in range(9): blob(w*.0+i*w*.12,h*1.02,150,60,(222,196,145),(110,80,45))
    for cx,cy,r in((.25,.3,70),(.62,.42,95),(.82,.2,48),(.42,.62,40),(.12,.55,30)): blob(cx*w,cy*h,r+14,34,(205,214,190),(140,150,120)); blob(cx*w,cy*h,r,34,(222,196,145),(110,80,45))
    for i in range(1,12): d.line([(i*w/12,26),(i*w/12,h-26)],fill=(150,140,105),width=1)
    for i in range(1,8): d.line([(26,i*h/8),(w-26,i*h/8)],fill=(150,140,105),width=1)
    cx,cy=w*.87,h*.72
    for k in range(16): a=k*PI/8; r=78 if k%4==0 else 52 if k%2==0 else 34; d.polygon([(cx+math.cos(a)*r,cy+math.sin(a)*r),(cx+math.cos(a+.25)*12,cy+math.sin(a+.25)*12),(cx+math.cos(a-.25)*12,cy+math.sin(a-.25)*12)],fill=(120,50,30) if k%2==0 else (60,45,30))
    p=[(.12,.8),(.2,.62),(.33,.5),(.47,.44),(.56,.3),(.7,.28),(.74,.5)]
    for a,b in zip(p,p[1:]):
        for k in range(9): 
            if k%2==0: d.line([(w*(a[0]+(b[0]-a[0])*k/9),h*(a[1]+(b[1]-a[1])*k/9)),(w*(a[0]+(b[0]-a[0])*(k+1)/9),h*(a[1]+(b[1]-a[1])*(k+1)/9))],fill=(150,30,20),width=6)
    x,y=w*.745,h*.52; d.line([(x-20,y-20),(x+20,y+20)],fill=(160,20,15),width=9); d.line([(x+20,y-20),(x-20,y+20)],fill=(160,20,15),width=9)
    d.rectangle([26,26,w-26,h-26],outline=(90,60,30),width=5); d.rectangle([36,36,w-36,h-36],outline=(90,60,30),width=2)
    f=font(54); d.text((w*.5,70),'هيرات الخليج',font=f,fill=(70,40,20),anchor='mm'); f=font(34)
    for t,a,b in(('هير الدانة',.62,.42),('جزيرة النخل',.25,.3),('الفشت',.82,.2)): d.text((a*w,b*h),t,font=f,fill=(70,40,20),anchor='mm')
    im.paste(shade(im,.45,2))
# أ: طاولة الخريطة
with R.at(-2.6,.6,PI/2):
    R.m('wooden_table_02',ml=.14,sc=(1.5,1,1.45),tri=196,size=1024,tint=(.62,.5,.42)); T=.80
    R.quad([-.62,T+.006,.38],[1.22,0,0],[0,0,-.78],pic(art('map',1536,980,parch),rough=.9),uv=(0,0,1,1),seg=.08)
    for sx in(-1,1): R.lathe([(0,0),(.028,0),(.028,.8),(0,.8)],flat((.78,.62,.38),.9),sx*.62-.01,T+.028,.39,rx=-PI/2,seg=14)
    R.m('brass_candleholders',x=-.74,z=.3,y=T,only=['holder_01'],tri=2000,size=256,recenter=True,col=False); R.flame(-.685,T+.30,-.32) if False else None
    R.m('seadogs_compass',x=.46,z=-.22,y=T+.01,sc=1.3,tri=3500,size=512,col=False); R.m('vintage_oil_lamp',x=.7,z=-.36,y=T,sc=.62,tri=2600,size=512,col=False)
    R.m('book_encyclopedia_set_01',x=-.62,z=-.36,y=T,tri=2500,size=256,sc=.8,col=False,recenter=True); R.m('magnifying_glass_01',x=.2,z=.1,y=T+.02,rx=-PI/2+.05,ry=.6,sc=.9,tri=1500,size=256,col=False)
R.lamp(-2.96,1.35,-.1,(1,.74,.48),2.4)
with R.at(-3.55,1.2,1.2): R.m('folding_wooden_stool',tri=1500,size=512)
# ب: ميزان اللؤلؤ
def scale(R,k=1):
    b=BR(); R.lathe([(0,0),(.12,0),(.125,.012),(.09,.03),(.03,.05),(.02,.09),(.026,.11),(.014,.14),(.012,.46),(.022,.48),(.012,.5),(.018,.53),(0,.56)],b); R.tube([(-.27,.475,0),(-.14,.492,0),(0,.488,0),(.14,.482,0),(.27,.455,0)],.0075,b)
    for sx,y in((-1,.475),(1,.455)):
        with R.at(sx*.27,0,0): 
            for k_ in range(3): a=k_*2.094+.5; R.tube([(0,y,0),(math.sin(a)*.085,y-.22,math.cos(a)*.085)],.0014,b,seg=4)
            R.lathe([(0,y-.245),(.05,y-.24),(.088,y-.218),(.092,y-.216),(.088,y-.212),(.05,y-.232),(0,y-.237)],b,seg=26)
with R.at(3.4,-2.9,0):
    R.m('chinese_console_table',sc=(.9,1.2,1.25),tri=6000,size=1024); T=.79
    with R.at(-.12,.02,0,T): scale(R)
    pe=flat((.92,.87,.8),.18); rng=np.random.RandomState(3)
    for i in range(16): R.sph(.011+.006*rng.rand(),pe,-.39+rng.rand()*.09-.045+.0,T+.247,.02+rng.rand()*.09-.045,seg=10)
    R.box(.34,.05,.22,wood('dark_wood',(.9,.5,.35)),.42,T,.06); 
    for i in range(22): R.sph(.013,pe,.3+(i%6)*.047,T+.058,-.01+(i//6)*.045,seg=10)
    R.m('brass_goblets',x=.62,z=-.13,y=T,only=['goblet_01'],recenter=True,tri=1600,size=256,col=False)
    R.m('brass_vase_02',x=-.62,z=-.05,y=T,sc=.7,tri=1800,size=512,col=False)
# ج: ساعة السفينة
R.mm('vintage_grandfather_clock_01',.4,-4.24,tri=8000,size=1024,sc=1.12)
# د: فانوس المنارة
with R.at(-4.6,-3.0,PI/2):
    R.m('wine_barrel_01',tri=5000,size=1024); R.m('wooden_lantern_01',y=.87,sc=1.45,tri=6000,size=1024,col=False); R.lamp(0,1.18,0,(1,.7,.4),8,near=.14); R.flame(0,1.14,0,1.3,'l'); R.spot('lantern',0,1.18,0)
R.mm('wooden_bucket_01',-5.45,-2.2,tri=1800,size=256); R.mm('wine_barrel_01',-4.7,-4.05,.7,tri=3500,size=1024,sc=.92); 
# هـ: البوصلة
with R.at(4.5,1.6,-PI/2):
    R.m('side_table_tall_01',sc=(1.25,1.15,1.25),tri=4500,size=512); R.m('seadogs_compass',y=.875,z=-.02,sc=2.6,tri=9000,size=1024,col=False,skip=['needle']); R.group('needle',(0,.875+.05,.0)); R.m('seadogs_compass',y=.875,z=-.02,sc=2.6,tri=600,size=1024,col=False,only=['needle'],ground=False); R.end()
# و: الخزانة
with R.at(-5.55,2.6,PI/2): R.m('GothicCabinet_01',tri=9000,size=1024,sc=(.95,.98,.8)); padlock(R,'r1f',0,1.42,.42,1.6)
chest(R,1.0,2.7); know(R,0,5.0,-.9); know(R,1,-1.6,-3.7)
rug(R,'rug1',.1,.6,3.9,2.5,[(120,28,24),(228,200,150),(30,40,66),(196,120,52)],seed=2)
# ديكور
with R.at(5.62,2.9,-PI/2): R.box(1.7,.05,.4,DW,0,1.72,-.02); [R.box(.05,.22,.3,DW,sx*.6,1.5,-.06) for sx in(-1,1)]
R.m('dutch_ship_medium',x=5.62,z=2.9,y=1.79,sc=.05,ry=0,tri=16000,size=1024,col=False,ground=False)
with R.at(5.94,.35,-PI/2): R.m('lifebuoy',y=2.0,tri=3000,ground=False,col=False)
R.mm('wooden_crate_02',5.3,-3.6,.2,tri=2600,size=512); R.mm('wicker_basket_02',5.28,-3.7,.6,y=.46,tri=3000,size=256); R.mm('fishermans_hat',-5.45,1.45,.4,y=.0,tri=100) if False else None
R.mm('potted_plant_01',5.3,3.9,.5,tri=9000,size=512); R.mm('brass_vase_01',-5.55,4.0,0,tri=2600); R.mm('ArmChair_01' if False else 'Ottoman_01',-.9,2.1,.5,tri=2200,size=512) if False else None
R.mm('wooden_crate_01',-4.6,4.05,.1,tri=2200); R.mm('jug_01',-4.45,4.02,.8,y=.35,tri=1500,size=256); R.mm('fishermans_hat',-4.85,4.05,.5,y=.36,tri=1800,size=256)
for i,(x,z,r) in enumerate(((-1.55,3.95,.27),(-1.5,3.93,.22),(-1.57,3.97,.17))): R.torus(r,.032,mat('rough_linen',c=(.9,.72,.45),scale=.12),x,.035+i*.055,z,rx=PI/2,seg=36)
# شبكة صيد ومجاديف على الجدار
with R.at(-1.4,4.46,PI): 
    for i,a in enumerate((-.42,.42)): R.tube([(-math.sin(a)*1.1,1.0,.05+i*.03),(math.sin(a)*1.1,3.0,.05+i*.03)],.022,wood('weathered_planks',(.8,.65,.5),.6)); 
    for i,a in enumerate((-.42,.42)): c=np.array([-math.sin(a)*1.1,1.0,.05+i*.03]); R.box(.17,.62,.022,wood('weathered_planks',(.8,.65,.5),.6),c[0]-math.sin(a)*.2,.62,c[2],rz=-a)
R.group('ceil',(0,0,0)); hang(R,'lantern_chandelier_01',.3,3.15,.4,3.5,tri=3500,size=512); R.tube([(.3,3.5,.4),(.3,3.14,.4)],.008,IRON()); R.end(); R.lamp(.3,2.5,.4,(1,.78,.55),13,near=.42); R.flame(.3,2.62,.4,1.6,'g')
R.m('hanging_picture_frame_02',x=5.9,z=-4.2,y=0,tri=10,col=False) if False else None
R.bake()
envjpg('umhlanga_sunrise','env_r1')
