from common import *
# غرفة ريم: مساء هادئ وضوء دافئ
R=Room('r6'); R.env='rosendal_park_sunset'; R.ery=1.0; R.eg=1.5; R.eclip=3; R.meta['sky']=1.05
WL=mat('white_stucco' if False else 'painted_plaster_wall',scale=2.6,c=(1.42,1.36,1.36)); PK=mat('painted_plaster_wall',scale=2.6,c=(1.35,1.0,1.0),name='pinkw'); FL=mat('laminate_floor_02',scale=2.4,c=(1.05,.95,.85)); CE=flat((.82,.8,.78),.95); WH=flat((.8,.78,.75),.45); OAK=wood('oak_veneer_01',(1,.95,.88),1.4); H=3.0
op=[('n',-1.0,.85,1.9,1.55),('w',-1.0,.95,1.5,1.45),('e',.2,.95,1.4,1.45),('s',4,0,1.4,2.35)]
R.shell(FL,dict(n=PK,s=WL,e=WL,w=WL),CE,H=H,op=op,trim=(WH,.11)); 
for x,z,w,ry in((0,-4.47,12,0),(0,4.47,12,PI),(-5.97,0,9,PI/2),(5.97,0,9,-PI/2)): R.group('ceil',(0,0,0)); R.box(w,.07,.06,WH,x,H-.07,z,ry=ry,seg=.5); R.end()
CUR=mat('rough_linen',c=(1.25,1.1,1.05),scale=.7,two=True)
def curt(x0,x1,y0,y1,z,folds,s=0):
    n=folds*8+1; U,V=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,8)); a=U*folds*2*PI; am=.045*(.7+.3*V); P=np.stack([x0+(x1-x0)*U+.0*V,y1-(y1-y0)*V,z+np.sin(a)*am],-1); dz=np.cos(a)*am*folds*2*PI/(x1-x0); N_=np.stack([-dz,0*U,np.ones_like(U)],-1); N_/=np.linalg.norm(N_,axis=-1,keepdims=True); q=np.arange((n-1)*7); q=q//(n-1)*n+q%(n-1); R.add(P.reshape(-1,3),N_.reshape(-1,3),np.stack([U*(x1-x0)*1.7/.7,V*(y1-y0)/.7],-1).reshape(-1,2),np.vstack([np.stack([q,q+n,q+n+1],1),np.stack([q,q+n+1,q+1],1)]),dict(CUR,nosplit=1))
for w,c,y,ww,h in op[:-1]:
    window(R,w,c,y,ww,h,WH,mull=(2,2)); ry=dict(n=0,w=PI/2,e=-PI/2)[w]; x,z=dict(n=(c,-4.5),w=(-6,c),e=(6,c))[w]
    with R.at(x,z,ry): curt(-ww/2-.42,-ww/2+.12,.12,y+h+.18,.12,4); curt(ww/2-.12,ww/2+.42,.12,y+h+.18,.12,4); R.tube([(-ww/2-.5,y+h+.2,.12),(ww/2+.5,y+h+.2,.12)],.016,OAK); [R.sph(.035,OAK,sx*(ww/2+.52),y+h+.2,.12) for sx in(-1,1)]
# باب ريم
with R.at(4,4.5,PI):
    for sx in(-1,1): R.box(.11,2.4,.42,WH,sx*.7,0,-.15,seg=.4)
    R.box(1.6,.12,.44,WH,0,2.35,-.15); R.group('lid',(-.63,0,-.03)); R.box(1.26,2.33,.05,WH,0,.01,-.05,seg=.3)
    for y0,hh in((.22,.75),(1.15,.95)):
        for sx in(-1,1): 
            for a in((sx*.3,y0,.42,.025),(sx*.3,y0+hh,.42,.025)): R.box(a[2],a[3],.02,WH,a[0],a[1],-.02)
            for dx in(-.2,.2): R.box(.025,hh,.02,WH,sx*.3+dx,y0,-.02)
    R.lathe([(0,0),(.026,0),(.02,.03),(.03,.045),(.032,.06),(0,.075)],BR(),.52,1.08,-.02,rx=PI/2)
    def hrt(im,d):
        w,h=im.size; d.rectangle([0,0,w,h],fill=(250,226,214)); d.rectangle([14,14,w-14,h-14],outline=(214,120,130),width=6); d.text((w/2,h*.42),'غرفة ريم',font=font(118,'aref-ruqaa/files/aref-ruqaa-arabic-700-normal.woff'),fill=(150,60,84),anchor='mm'); cx,cy=w/2,h*.78; d.ellipse([cx-32,cy-28,cx,cy+4],fill=(214,90,110)); d.ellipse([cx,cy-28,cx+32,cy+4],fill=(214,90,110)); d.polygon([(cx-30,cy-6),(cx+30,cy-6),(cx,cy+30)],fill=(214,90,110))
    R.quad([-.27,1.5,-.021],[.54,0,0],[0,.32,0],pic(art('reem',640,380,hrt),rough=.9,size=512),uv=(0,0,1,1),seg=.2); R.end()
R.spot('chest',4,1.35,4.4)
R.quad([2.6,0,7.6],[3,0,0],[0,0,-2.75],FL); R.quad([2.6,0,4.85],[0,0,2.75],[0,2.7,0],WL); R.quad([5.6,0,7.6],[0,0,-2.75],[0,2.7,0],WL); R.quad([5.6,0,7.6],[-3,0,0],[0,2.7,0],PK); R.quad([2.6,2.7,4.85],[3,0,0],[0,0,2.75],CE); R.lamp(4,2.2,6.6,(1,.72,.42),16,near=.1)
WARM=(1,.70,.42)
# أ: دفتر المذكرات
with R.at(-1.6,-1.0,0):
    R.m('painted_wooden_table',sc=(.62,.8,.72),tri=600,ml=.13,size=1024,tint=(1,.98,.95)); T=.96*.8
    def dia(im,d):
        w,h=im.size; d.rectangle([0,0,w,h],fill=(250,244,232)); f=font(40,'aref-ruqaa/files/aref-ruqaa-arabic-400-normal.woff'); L=['اليوم كان طويلًا…','جلست وحدي في الفسحة','كتبت رسالة ولم أرسلها','أشتاق لضحكنا القديم','غدًا سأحاول من جديد']
        for c in(0,1):
            for i in range(12): d.line([(40+c*w//2,90+i*56),(w//2-40+c*w//2,90+i*56)],fill=(196,206,224),width=2)
            for i in range(5): d.text((w//2-52+c*w//2,82+i*112),L[(i+c*2)%5],font=f,fill=(60,56,110),anchor='rs')
        d.ellipse([90,h-150,130,h-110],fill=(226,120,140)); im.paste(shade(im,.18,9))
    p=pic(art('diary',1100,760,dia),rough=.95); PC=mat('brown_leather',c=(1.4,.62,.7),scale=.5)
    R.box(.56,.012,.4,PC,0,T,.05); [R.box(.262,.028,.37,flat((.8,.76,.7),.95),sx*.134,T+.012,.05,rz=sx*.05) for sx in(-1,1)]; R.quad([-.268,T+.0585,.235],[.268,-.013,0],[0,0,-.37],p,uv=(0,0,.5,1),seg=.07); R.quad([0,T+.0455,.235],[.268,.013,0],[0,0,-.37],p,uv=(.5,0,1,1),seg=.07)
    R.tube([(.3,T+.012,.18),(.42,T+.012,.02)],.006,flat((.1,.2,.5),.3),seg=6); R.m('desk_lamp_arm_01',x=-.55,z=-.12,y=T+.06,ry=PI/2-.4,sc=.8,tri=3500,size=512,col=False,ground=False); R.lamp(-.33,T+.42,-.03,WARM,5,near=.13); R.m('potted_plant_04',x=.58,z=.1,y=T,tri=2200,size=512,col=False)
    R.m('painted_wooden_chair_01',z=.62,ry=PI+.25,tri=700,size=512)
R.spot('r6a',-1.6,1.0,-1.0)
# ب: جدار الصور
rng=np.random.RandomState(21)
def ph_(k):
    def f(im,d):
        w,h=im.size; r=np.random.RandomState(40+k); pal=[((250,196,150),(236,140,120),(86,70,110)),((160,206,232),(240,224,190),(196,150,90)),((190,214,170),(120,160,110),(70,100,80)),((252,216,170),(240,170,110),(140,90,90)),((190,180,226),(120,120,180),(60,60,110)),((246,206,206),(220,150,160),(130,80,100))][k%6]
        for y in range(h): t=y/h; d.line([(0,y),(w,y)],fill=tuple(int(a*(1-t)+b*t) for a,b in zip(pal[0],pal[1])))
        d.ellipse([w*.62,h*.14,w*.8,h*.14+w*.18],fill=(255,244,214)); 
        for L_ in range(3): q=[(0,h)]+[(x,h*(.6+.12*L_)+math.sin(x/w*5+L_*2+k)*h*.05) for x in range(0,w+1,8)]+[(w,h)]; d.polygon(q,fill=tuple(int(c*(1-.22*L_)) for c in pal[2]))
        n=[2,3,2,4,1,3][k%6]
        for i in range(n): x=w*(.5+(i-(n-1)/2)*.15); y=h*.86; s=h*.013*(9+i%2); d.ellipse([x-s*.7,y-s*3.1,x+s*.7,y-s*1.7],fill=(24,22,34)); d.polygon([(x-s*1.1,y+s*1.6),(x-s*.8,y-s*1.7),(x+s*.8,y-s*1.7),(x+s*1.1,y+s*1.6)],fill=(24,22,34)); i<n-1 and d.line([(x+s*.7,y-s*.6),(x+w*.15-s*.7,y-s*.6)],fill=(24,22,34),width=int(s*.5))
        im.paste(shade(im,.12,k))
    return pic(art(f'ph{k}',420,420 if k%2 else 540,f),rough=.35,size=512)
fr=[(-.95,1.35,.42,.54,0),(-.42,1.62,.4,.4,1),(-.42,1.12,.4,.4,3),(.12,1.35,.46,.6,2),(.68,1.62,.4,.4,5),(.68,1.12,.4,.4,1),(1.16,1.38,.4,.52,4)]
with R.at(1.9,-4.485,0):
    for i,(x,y,w,h,k) in enumerate(fr):
        m=[OAK,WH,BRD()][i%3]; [R.box(w+.05,.03,.03,m,x,yy,.0) for yy in(y-h/2-.025,y+h/2)]; [R.box(.03,h+.06,.03,m,x+sx*(w/2+.015),y-h/2-.03,0) for sx in(-1,1)]; R.quad([x-w/2,y-h/2,.006],[w,0,0],[0,h,0],ph_(k),uv=(0,0,1,1),seg=.2)
    pts=[(-1.35+i*.14,2.12-.10*math.sin((i%5)/5*PI)*1.0,.03) for i in range(21)]; R.tube(pts,.004,flat((.1,.12,.08)),seg=4); [R.sph(.016,mat(c=(.9,.7,.4),em=(1.6,1.0,.45),name='fairy')|{'nb':1},*q,seg=6) for q in pts[::1]]; R.lamp(0,2.05,.25,WARM,2.6,.5,near=.35)
R.spot('r6b',1.9,1.5,-4.4)
R.mm('modern_wooden_cabinet',2.1,-4.1,0,tri=2600,size=1024,sc=(.95,.8,.9)); R.mm('Ukulele_01',3.25,-3.95,-.25,y=.545,rx=-.22,tri=1800,size=512,col=False,sc=1.1); R.mm('standing_picture_frame_01',1.45,-4.05,-PI/2+.2,y=.545,tri=900,size=512,col=False) ; R.mm('portable_cassette_player',2.2,-4.0,.3,y=.56,rx=-PI/2,tri=1300,size=256,col=False,ground=False); R.mm('potted_plant_01',4.75,-3.95,.4,tri=7000,size=512,sc=1.15)
# ج: السرير والهاتف
DUV=mat('rough_linen',c=(1.25,1.0,1.02),scale=.8); 
def soft(x,z,w,d,y0,h,m,puff=.03,seed=1,edge=.12):
    n1,n2=28,34; U,V=np.meshgrid(np.linspace(-1,1,n1),np.linspace(-1,1,n2)); r=np.random.RandomState(seed); e=lambda t:np.clip((1-np.abs(t))/edge,0,1)**.5; W_=sum(np.sin(U*r.uniform(2,9)+V*r.uniform(2,9)+r.rand()*6)*r.rand() for _ in range(9)); W_/=np.abs(W_).max(); Y=y0+h*e(U)*e(V)+puff*W_*e(U)*e(V); X=x+U*w/2; Z=z+V*d/2; gx=np.gradient(Y,axis=1)/np.gradient(X,axis=1); gz=np.gradient(Y,axis=0)/np.gradient(Z,axis=0); N_=np.stack([-gx,np.ones_like(X),-gz],-1); N_/=np.linalg.norm(N_,axis=-1,keepdims=True); q=np.arange((n1-1)*(n2-1)); q=q//(n1-1)*n1+q%(n1-1); R.add(np.stack([X,Y,Z],-1).reshape(-1,3),N_.reshape(-1,3),np.stack([X/m['scale'],Z/m['scale']],-1).reshape(-1,2),np.vstack([np.stack([q,q+n1,q+n1+1],1),np.stack([q,q+n1+1,q+1],1)]),dict(m,nosplit=1))
with R.at(-4.6,-3.2,0):
    R.box(1.62,.3,2.2,OAK,0,.1,.05,seg=.4); [R.box(.08,.1,.08,OAK,sx*.72,0,sz) for sx in(-1,1) for sz in(-.95,1.05)]; R.box(1.7,1.05,.07,mat('rough_linen',c=(1.2,.62,.7),scale=.6),0,.12,-1.1,bev=.03,seg=.3); R.box(1.54,.2,2.08,WH,0,.4,.05,bev=.06); soft(0,.28,1.74,1.72,.5,.17,DUV,.035,3); R.box(1.76,.32,1.68,DUV,0,.27,.29,bev=.05,seg=.3)
    for sx in(-1,1): soft(sx*.38,-.72,.68,.46,.58,.17,flat((.85,.82,.8),.95),.015,5+sx,.4)
    soft(.05,-.5,.46,.36,.68,.17,mat('rough_linen',c=(1.2,.66,.5),scale=.5),.01,9,.45); rr=[(210,120,130),(246,226,206),(120,140,170),(236,176,120)]
    R.quad([-.89,.70,1.12],[1.78,0,0],[0,.0,-.62],pic(art('throw6',1024,400,lambda im,d:im.paste(sadu(1024,400,rr,seed=8))),rough=1),uv=(0,0,1,1),seg=.1); [R.quad([sx*.895,.25,1.12 if sx>0 else .5],[0,0,-.62*sx],[0,.45,0],pic(os.path.abspath('art/throw6.png'),rough=1),uv=(0,0,.6,.7),seg=.15) for sx in(-1,1)]; R.block(-.88,.88,-1.12,1.15,hi=.75)
with R.at(-2.95,-3.95,0):
    R.m('painted_wooden_nightstand',tri=470,size=1024,sc=(1.15,1,1)); T=.62; R.box(.082,.009,.17,flat((.02,.02,.025),.15),.06,T,.08,bev=.004,ry=.3)
    def phn(im,d): w,h=im.size; d.rectangle([0,0,w,h],fill=(26,26,44)); d.text((w/2,h*.2),'٩:٤١',font=font(76),fill=(255,255,255),anchor='mm'); [d.rounded_rectangle([18,h*(.36+i*.17),w-18,h*(.36+i*.17)+74],18,fill=(70,72,110)) for i in range(3)]; [d.text((w-34,h*(.36+i*.17)+36),t,font=font(28),fill=(240,240,255),anchor='rm') for i,t in enumerate(('وينك يا ريم؟','اشتقنا لك','ردّي علينا'))]
    with R.at(.06,.08,.3): R.quad([-.037,T+.0098,.08],[.074,0,0],[0,0,-.16],pic(art('phone',260,520,phn),rough=.1,size=512,em=(.9,.9,1)),uv=(0,0,1,1),seg=.1)
    R.lathe([(0,0),(.07,0),(.075,.02),(.03,.05),(.022,.14),(.03,.22),(.02,.26),(0,.26)],flat((.75,.55,.5),.3),-.13,T,-.08); R.lathe([(.075,.22),(.12,.0)][::-1],mat('rough_linen',c=(1.2,1.05,.9),scale=.4,two=True,em=(1.1,.68,.36),name='shade')|{'nb':1},-.13,T+.24,-.08,seg=30); R.lamp(-.13,T+.36,-.08,WARM,7,near=.13); R.m('alarm_clock_01',x=.17,z=-.12,y=T,ry=-.3,tri=1800,size=256,col=False)
R.spot('r6c',-2.9,.85,-3.8)
# د: رسائل الأصدقاء
with R.at(4.3,1.7,-PI/2):
    R.m('round_wooden_table_01',tri=6500,ml=.13,size=1024,sc=(.72,.74,.72),tint=(1.5,1.35,1.2)); T=.74; R.box(.30,.012,.21,flat((.05,.05,.06),.2),.05,T+.075,.02,rx=.9,bev=.005) 
    def tab(im,d): w,h=im.size; d.rectangle([0,0,w,h],fill=(238,240,250)); [d.rounded_rectangle([40 if i%2 else w*.35,40+i*108,w*.65 if i%2 else w-40,120+i*108],26,fill=(120,150,240) if i%2 else (255,255,255)) for i in range(5)]; [d.text(((40 if i%2 else w*.35)/2+(w*.65 if i%2 else w-40)/2,80+i*108),t,font=font(38),fill=(255,255,255) if i%2 else (40,40,70),anchor='mm') for i,t in enumerate(('كيفك اليوم؟','بخير الحمد لله','نبي نشوفك','متى؟','اليوم إذا تبين'))]
    q=rot(rx=-.68); o=np.array([.05,T+.02,.06]); 
    R.quad([.05-.14,T+.012,.095],[.28,0,0],[0,.155,-.125],pic(art('tablet',820,590,tab),rough=.1,size=512,em=(.75,.75,.85)),uv=(0,0,1,1),seg=.1); R.lamp(.05,T+.2,.15,(.7,.8,1),.5,near=.1)
    for i in range(4): R.box(.16,.004,.11,flat([(.8,.6,.6),(.85,.8,.68),(.62,.7,.8),(.8,.72,.5)][i],.9),-.26+i*.025,T+.002+i*.005,.12-i*.05,ry=.3*i,bev=.001,seg=1)
    R.lathe([(0,0),(.03,0),(.038,.09),(.034,.09),(.03,.01),(0,.012)],flat((.85,.6,.55),.3),.28,T,-.1); padlock(R,'r6d',.05,T+.2,.2,1.5); R.m('mid_century_lounge_chair',x=.2,z=.98,ry=PI-.3,tri=3000,size=1024) if False else None
R.spot('r6d',4.3,1.0,1.7); R.mm('mid_century_lounge_chair',5.2,-.35 if False else 2.9,-2.2,tri=3500,size=1024,sc=.92)
# هـ: صندوق الذكريات
with R.at(-4.6,2.0,PI/2):
    R.m('modern_coffee_table_01',ry=PI/2,tri=2200,size=1024,sc=(1.1,1.1,1.0)); T=.43; R.m('wooden_crate_01',y=T,sc=(.8,.75,.95),tri=2400,skip=['lid'],size=512,col=False); 
    with R.at(0,-.2,0,y=T+.27): R.box(.66,.025,.36,wood('oak_veneer_01',(.8,.6,.45),1.0),0,.0,-.12,rx=-1.15)
    [R.box(.15,.003,.12,WH,-.17+i*.11,T+.21+.012*i,.02,rx=.7,ry=.2*i,rz=.1,bev=.001,seg=1) for i in range(4)]; R.m('rubber_duck_toy',x=.42,z=.1,y=T,sc=.45,tri=1200,size=256,col=False,ry=-.5); R.m('Camera_01',x=-.42,z=.08,y=T,tri=2200,size=512,col=False,recenter=True,ry=.4); R.m('baseball_01',x=.42,z=-.12,y=T,tri=500,size=256,col=False)
R.spot('r6e',-4.6,.95,2.0); R.mm('painted_wooden_shelves',-5.95,3.6,PI/2,tri=500,size=512,sc=(1.7,1.45,.85)); 
with R.at(-5.8,3.6,PI/2):
    rg=np.random.RandomState(3)
    for y in(.5,1.0,1.63):
        x=-.4
        while x<.3 and y<1.5 or (y>1.5 and x<.0): w=.02+rg.rand()*.025; h=.17+rg.rand()*.08; c=[(.6,.2,.25),(.2,.35,.5),(.75,.6,.3),(.3,.45,.35),(.75,.7,.62)][rg.randint(5)]; R.box(w,h,.13,flat(c,.7),x,y-.02,.03,bev=.003,seg=1); x+=w+.002
# و: خريطة الحي
def hood(im,d):
    w,h=im.size; d.rectangle([0,0,w,h],fill=(236,230,212)); r=np.random.RandomState(8)
    for i in range(7):
        for j in range(5):
            x,y=i*w/7+14,j*h/5+14; c=[(214,198,170),(190,210,180),(222,206,190),(206,190,176)][r.randint(4)]; d.rounded_rectangle([x,y,x+w/7-28,y+h/5-28],10,fill=c)
            for _ in range(3): a,b=x+r.rand()*(w/7-80),y+r.rand()*(h/5-70); d.rectangle([a,b,a+38,b+30],fill=tuple(int(v*.8) for v in c))
    for i,(t,x,y) in enumerate((('المدرسة',.22,.3),('بيت ريم',.78,.72),('الحديقة',.5,.5),('المكتبة',.8,.2),('المخبز',.2,.78))): X_,Y_=x*w,y*h; d.ellipse([X_-13,Y_-13,X_+13,Y_+13],fill=(200,60,70)); d.text((X_,Y_-40),t,font=font(46),fill=(70,50,60),anchor='mm')
    im.paste(shade(im,.15,4))
with R.at(1.4,.6,0):
    R.m('wooden_table_02' if False else 'painted_wooden_table',sc=(.72,.8,.85),tri=600,ml=.13,size=1024); T=.96*.8; R.quad([-.6,T+.006,.36],[1.2,0,0],[0,0,-.76],pic(art('hood',1100,700,hood),rough=.95),uv=(0,0,1,1),seg=.12)
    [R.box(.05,.02,.05,OAK,sx*.55,T+.006,sz) for sx in(-1,1) for sz in(-.36,.32)]; R.m('magnifying_glass_01',x=.35,z=.12,y=T+.02,rx=-PI/2,ry=.6,tri=1000,size=256,col=False,ground=False); [R.lathe([(0,0),(.012,.03),(.016,.045),(0,.06)],flat(c,.3),x,T+.006,z,seg=10) for x,z,c in((-.34,-.13,(.7,.05,.08)),(.33,.17,(.05,.2,.6)),(.0,.0,(.1,.5,.15)))]
R.spot('r6f',1.4,1.0,.6)
rug(R,'rug6',-1.4,1.7,3.4,2.2,[(232,214,200),(196,110,120),(110,130,160),(238,180,120)],seed=10,ry=0); know(R,0,-2.6,3.6); know(R,1,4.6,-1.6)
R.mm('Ottoman_01',-3.3,.75,.4,tri=1500,size=512,tint=(3.2,2.2,2.0),sc=.8); R.mm('throw_pillows_01',-2.2,1.35,.5,y=.0,only=['pillow01'],recenter=True,tri=1200,size=512,col=False,sc=1.0) ; R.mm('sofa_02',.4,4.0,PI,tri=3500,size=1024,tint=(3.6,2.2,2.1)); 
with R.at(-1.6,4.47,PI): 
    for i,(t,x,c) in enumerate((('ابتسمي',-.35,(246,206,196)),('أنتِ أقوى',.3,(206,220,236)))): R.quad([x-.25,1.4,.012],[.5,0,0],[0,.62,0],pic(art(f'post{i}',400,500,lambda im,d,t=t,c=c:(d.rectangle([0,0,400,500],fill=c),d.text((200,240),t,font=font(92,'aref-ruqaa/files/aref-ruqaa-arabic-700-normal.woff'),fill=(90,60,90),anchor='mm'))),rough=.9,size=256),uv=(0,0,1,1),seg=.3)
ceil(R); hang(R,'modern_ceiling_lamp_01',.2,H-.88,1.0,H,tri=5000,size=512,sc=.75); R.end(); R.lamp(.2,H-.62,1.0,(1,.86,.68),19,near=.22); R.flame(.2,H-.6,1.0,1.4,'g')
R.bake(target=.32); envjpg('rosendal_park_sunset','env_r6')
