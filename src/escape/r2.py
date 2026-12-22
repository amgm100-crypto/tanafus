from common import *
# مرصد الفلكي: ليل، حجر وخشب ونحاس وشموع
R=Room('r2'); R.env='rogland_clear_night'; R.ery=1.1; R.eg=2.2; R.meta['sky']=2.4
ST=mat('medieval_blocks_03',scale=2.8,c=(1.2,1.15,1.12)); FL=mat('dark_wood' if False else 'herringbone_parquet',scale=1.8,c=(.75,.66,.6)); PN=mat('dark_paneled_wood' if False else 'wooden_panels',scale=1.5,c=(.7,.55,.45)); DW=wood('dark_wood',(1.05,.85,.7)); CE=mat('dark_wooden_planks',scale=2,c=(.8,.7,.6))
op=[('n',-3.4,1.0,1.5,2.1),('w',1.0,1.0,1.5,2.1),('e',1.5,1.2,1.3,1.8),('s',-2.2,1.0,1.6,2.1),('s',4,0,1.4,2.35)]
R.shell(FL,ST,CE,H=3.9,op=op,dado=(PN,1.0)); ceil(R)
for i in range(6): R.box(.2,.24,9,DW,-5+i*2,3.64,0,seg=.4)
R.box(12,.28,.24,DW,0,3.38,0,seg=.4); R.end()
for x,z,w,ry in((0,-4.47,12,0),(0,4.47,12,PI),(-5.97,0,9,PI/2),(5.97,0,9,-PI/2)):
    if z<4: R.box(w,.06,.05,DW,x,1.0,z,ry=ry,seg=.4)
for w,c,y,ww,h in op[:-1]: window(R,w,c,y,ww,h,DW,mull=(3,5))
door(R,DW,wood('dark_wood',(.7,.55,.45)))
CND=(1,.68,.36)
# أ: رف المخطوطات
with R.at(-5.55,-2.6,PI/2):
    R.m('wooden_bookshelf_worn',tri=4500,size=1024,sc=(1.15,1.05,.85),tint=(.55,.4,.32)); pal=[(.35,.07,.05),(.06,.14,.24),(.45,.3,.1),(.07,.2,.12),(.25,.13,.07),(.5,.42,.3)]; rng=np.random.RandomState(5)
    LV=[.19,.56,.93,1.3,1.66]
    for li,y in enumerate(LV):
        x=-.62
        while x<.56:
            if rng.rand()<.12: x+=.09; continue
            w=.028+rng.rand()*.035; h=.2+rng.rand()*.09; c=pal[rng.randint(6)]; R.box(w,h,.17,mat('book_pattern' if False else 'brown_leather',c=tuple(v*2.2 for v in c),scale=.3,size=256),x+w/2,y,.02,bev=.004,seg=1,rz=0 if rng.rand()<.9 else .1); R.box(w+.001,.012,.171,BR(),x+w/2,y+h*.78,.0205,bev=.001,seg=1); x+=w+.004
R.spot('r2a',-5.3,1.35,-2.6)
with R.at(-4.5,-3.55,.4):
    R.m('small_wooden_table_01',tri=1500,size=512,sc=(.8,1.3,1.1)); 
    def ms(im,d):
        w,h=im.size; d.rectangle([0,0,w,h],fill=(222,200,158)); f=font(44); rng=np.random.RandomState(1); al='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'
        for c in(0,1):
            x0=60+c*(w//2); 
            for i in range(15): d.text((x0+w//2-120,70+i*50),' '.join(''.join(al[k] for k in rng.randint(0,28,rng.randint(3,6))) for _ in range(3)),font=f,fill=(60,30,18) if i%5 else (150,30,20),anchor='rm')
            d.rectangle([x0-20,30,x0+w//2-100,h-30],outline=(150,100,40),width=4)
        for k in range(26): d.line([(w//2-13+k,0),(w//2-13+k,h)],fill=(170-abs(k-13)*-4,140,100)); 
        im.paste(shade(im,.4,3))
    p=pic(art('manus',1200,820,ms),rough=.95); 
    for sx in(-1,1): R.box(.24,.03,.34,flat((.7,.58,.38),.95),sx*.125,.70,0,rz=sx*.07); 
    R.quad([-.245,.75,.165],[.245,-.015,0],[0,0,-.33],p,uv=(0,0,.5,1),seg=.06); R.quad([0,.735,.165],[.245,.015,0],[0,0,-.33],p,uv=(.5,0,1,1),seg=.06)
    R.m('brass_candleholders',x=.36,z=-.1,y=.70,only=['holder_02'],tri=2600,size=512,recenter=True,col=False,sc=.85)
R.lamp(-4.4,1.35,-3.65,CND,3.2,near=.1); R.flame(-4.22,1.13,-3.8,.0) if False else None
# ب: لوحة الأبراج
def stars(im,d):
    w,h=im.size; a=np.zeros((h,w,3),np.float32); Y,X=np.mgrid[0:h,0:w]; a[...]=(10,20,44); r=np.random.RandomState(8); n=cv2.GaussianBlur(r.rand(h,w).astype(np.float32),(0,0),60); n=(n-n.min())/(n.max()-n.min()); a+=n[...,None]*np.array([26,34,60]); im.paste(Image.fromarray(a.astype(np.uint8))); d=ImageDraw.Draw(im); g=(214,170,90); cx,cy=w//2,h//2
    for R_ in(h*.46,h*.44,h*.33,h*.2): d.ellipse([cx-R_,cy-R_,cx+R_,cy+R_],outline=g,width=3)
    nm=['الحمل','الثور','الجوزاء','السرطان','الأسد','السنبلة','الميزان','العقرب','القوس','الجدي','الدلو','الحوت']; f=font(46)
    for i,t in enumerate(nm):
        t0=i*PI/6; d.line([(cx+math.cos(t0)*h*.2,cy+math.sin(t0)*h*.2),(cx+math.cos(t0)*h*.44,cy+math.sin(t0)*h*.44)],fill=(120,96,56),width=2); a_=t0+PI/12; d.text((cx+math.cos(a_)*h*.385,cy+math.sin(a_)*h*.385),t,font=f,fill=g,anchor='mm')
        pts=[(cx+math.cos(a_+dx)*h*rr,cy+math.sin(a_+dx)*h*rr) for dx,rr in zip(r.uniform(-.18,.18,5),r.uniform(.22,.31,5))]; d.line(pts,fill=(180,170,140),width=2); 
        for p in pts: d.ellipse([p[0]-5,p[1]-5,p[0]+5,p[1]+5],fill=(255,244,210))
    for k in range(32): t0=k*PI/16; q=h*(.15 if k%2 else .185); d.polygon([(cx+math.cos(t0)*q,cy+math.sin(t0)*q),(cx+math.cos(t0+.12)*h*.08,cy+math.sin(t0+.12)*h*.08),(cx+math.cos(t0-.12)*h*.08,cy+math.sin(t0-.12)*h*.08)],fill=g)
    d.ellipse([cx-h*.09,cy-h*.09,cx+h*.09,cy+h*.09],fill=(230,186,100)); 
    for _ in range(420): x,y=r.rand()*w,r.rand()*h; q=r.rand()*2.2; (x-cx)**2+(y-cy)**2>(h*.47)**2 and d.ellipse([x-q,y-q,x+q,y+q],fill=(230,228,214))
    d.rectangle([14,14,w-14,h-14],outline=g,width=5)
with R.at(1.6,-4.46,0):
    R.box(2.36,1.5,.05,DW,0,1.35,.0,seg=.3); R.quad([-1.08,1.45,.032],[2.16,0,0],[0,1.3,0],pic(art('stars',1536,924,stars),rough=.6,size=1536),uv=(0,0,1,1),seg=.08)
    for a in((0,1.33,2.42,.09),(0,2.78,2.42,.09)): R.box(a[2],a[3],.075,BRD(),a[0],a[1],.02,seg=.4)
    for sx in(-1,1): R.box(.09,1.54,.075,BRD(),sx*1.165,1.33,.02,seg=.4)
R.spot('r2b',1.6,1.75,-4.3); R.mm('GothicCommode_01',1.6,-4.1,tri=2600,size=1024,sc=(1.2,.72,.8)); R.mm('brass_candleholders',1.0,-4.1,0,y=.87,only=['holder_03'],tri=5000,size=512,recenter=True,col=False,sc=.62); R.lamp(1.0,1.5,-3.95,CND,4.5,near=.16)
for dx,dy in((0,.505),(-.12,.45),(.12,.45),(-.07,.44),(.07,.44)): R.flame(1.0+dx*.85,.87+dy,-4.1,.55)
R.mm('mantel_clock_01',2.05,-4.12,y=.87,tri=3500,size=512,col=False)
# ج: تقويم النجوم
def cal(im,d):
    w,h=im.size; c=w/2; d.rectangle([0,0,w,h],fill=(24,40,72)); g=(226,184,104); mn=['محرم','صفر','ربيع ١','ربيع ٢','جمادى ١','جمادى ٢','رجب','شعبان','رمضان','شوال','القعدة','الحجة']; f=font(40)
    for r_,col in((.49,(150,104,46)),(.46,(24,40,72)),(.33,(150,104,46)),(.315,(34,56,98)),(.2,(150,104,46)),(.19,(20,32,60))): d.ellipse([c-w*r_,c-w*r_,c+w*r_,c+w*r_],fill=col)
    for i,t in enumerate(mn):
        a=i*PI/6; d.line([(c+math.cos(a)*w*.33,c+math.sin(a)*w*.33),(c+math.cos(a)*w*.46,c+math.sin(a)*w*.46)],fill=g,width=3); a+=PI/12; tx=Image.new('L',(190,70)); ImageDraw.Draw(tx).text((95,35),t,font=f,fill=255,anchor='mm'); tx=tx.rotate(-math.degrees(a)-90,expand=True); im.paste(g,(int(c+math.cos(a)*w*.395-tx.width/2),int(c+math.sin(a)*w*.395-tx.height/2)),tx)
    for i in range(84): a=i*2*PI/84; q=.3 if i%7 else .28; d.line([(c+math.cos(a)*w*q,c+math.sin(a)*w*q),(c+math.cos(a)*w*.312,c+math.sin(a)*w*.312)],fill=g,width=2)
    for i in range(7): a=i*2*PI/7; x,y=c+math.cos(a)*w*.25,c+math.sin(a)*w*.25; d.ellipse([x-22,y-22,x+22,y+22],fill=(236,220,170)); d.ellipse([x-22+i*6,y-22,x+22+i*6,y+22],fill=(34,56,98)) if i else None
    for k in range(24): a=k*PI/12; q=.18 if k%2 else .13; d.polygon([(c+math.cos(a)*w*q,c+math.sin(a)*w*q),(c+math.cos(a+.16)*w*.07,c+math.sin(a+.16)*w*.07),(c+math.cos(a-.16)*w*.07,c+math.sin(a-.16)*w*.07)],fill=g)
    d.ellipse([c-w*.075,c-w*.075,c+w*.075,c+w*.075],fill=(244,206,120))
with R.at(4.7,-2.35,0):
    pass
with R.at(5.85,-2.2,-PI/2):
    R.group('spin',(0,1.72,.1)); n=48; p=pic(art('cal',1024,1024,cal),rough=.55); rr=.82
    P=[[0,1.72,.1]]+[[math.cos(a)*r_*rr,1.72+math.sin(a)*r_*rr,.1] for r_ in(.33,.66,1) for a in np.linspace(0,2*PI,n,endpoint=False)]; P=np.array(P); U=np.stack([.5+(P[:,0])/rr*.49,.5-(P[:,1]-1.72)/rr*.49],1); Tt=[[0,1+i,1+(i+1)%n] for i in range(n)]
    for q in(0,1): Tt+=[[1+q*n+i,1+(q+1)*n+i,1+(q+1)*n+(i+1)%n] for i in range(n)]+[[1+q*n+i,1+(q+1)*n+(i+1)%n,1+q*n+(i+1)%n] for i in range(n)]
    R.add(P,np.repeat([[0,0,1.]],len(P),0),U,Tt,p); R.end(); R.meta['grp']['spin']['p'][0]=5.75; 
    R.torus(rr,.045,BR(),0,1.72,.08,seg=56); R.torus(rr+.09,.02,BRD(),0,1.72,.05,seg=56); R.lathe([(0,0),(rr+.12,0),(rr+.12,.05),(0,.05)],DW,0,1.72,0,seg=48,rx=PI/2); R.cyl(.05,.05,BR(),0,1.72,.1,rx=PI/2)
    R.tube([(0,1.72+rr+.02,.12),(0,1.72+rr-.09,.16)],.012,IRON()); R.m('chinese_console_table',z=.24,tri=4500,size=1024,sc=(1,1,1)); R.m('book_encyclopedia_set_01',x=-.45,z=.22,y=.66,tri=2500,size=256,col=False,recenter=True)
R.spot('r2c',5.7,1.72,-2.2); 
R.grp=None
# د: التلسكوب
with R.at(-1.2,-1.2,0):
    b=BR(); H0=1.22
    for k in range(3): a=k*2.094+.52; R.tube([(math.sin(a)*.07,H0-.12,math.cos(a)*.07),(math.sin(a)*.52,.02,math.cos(a)*.52)],.022,DW,seg=10); R.cyl(.03,.03,b,math.sin(a)*.52,0,math.cos(a)*.52); R.tube([(math.sin(a)*.3,.62,math.cos(a)*.3),(math.sin(a+2.094)*.3,.62,math.cos(a+2.094)*.3)],.008,b,seg=6)
    R.lathe([(0,0),(.09,0),(.095,.03),(.05,.06),(.04,.16),(.055,.2),(0,.22)],b,0,H0-.16,0)
    ax=lambda t:(0,H0+.14+math.sin(.62)*t,-math.cos(.62)*t); d_=np.array([0,math.sin(.62),-math.cos(.62)]); rx=-(PI/2-.62)
    def seg_(t,prof,m): R.lathe(prof,m,0,H0+.14+math.sin(.62)*t,-math.cos(.62)*t,seg=36,rx=rx)
    seg_(-.55,[(0,0),(.088,0),(.092,.01),(.092,1.2),(.108,1.22),(.112,1.24),(.112,1.4),(.104,1.41),(.1,1.36),(0,1.35)],b); seg_(-.98,[(0,0),(.03,0),(.036,.01),(.036,.12),(.028,.13),(.028,.3),(.055,.32),(.055,.45),(0,.46)],BRD()); 
    for t in(-.3,.1,.5): seg_(t,[(.092,0),(.1,.005),(.1,.04),(.092,.045)],BRD())
    seg_(-.12,[(.06,0),(.06,.24)],DW) if False else None; R.tube([(.13,H0+.14+math.sin(.62)*-.2,.16),(.13,H0+.14+math.sin(.62)*.25,-.2)],.018,BRD()); R.torus(.1,.008,b,0,H0+.0,.16,ry=0,seg=30)
    R.block(-.42,.42,-.42,.42,hi=1.0)
R.spot('r2d',-1.2,1.35,-1.2)
# هـ: مكتب الفلكي
with R.at(4.3,1.7,-PI/2):
    R.m('chinese_tea_table' if False else 'GothicCommode_01',tri=10,only=None,col=False) if False else None
    R.m('wooden_table_02',ml=.14,sc=(1.45,1,1.2),tri=196,size=1024,tint=(.38,.27,.22)); T=.8
    p=pic(art('manus',1200,820,ms),rough=.95); 
    for sx in(-1,1): R.box(.2,.028,.3,flat((.7,.58,.38),.95),sx*.103,T,.08,rz=sx*.06); 
    R.quad([-.205,T+.044,.23],[.205,-.012,0],[0,0,-.29],p,uv=(0,0,.5,1),seg=.06); R.quad([0,T+.032,.23],[.205,.012,0],[0,0,-.29],p,uv=(.5,0,1,1),seg=.06)
    R.m('vintage_oil_lamp',x=-.6,z=-.2,y=T,sc=.7,tri=3500,size=512,col=False); R.m('decorative_book_set_01',x=.55,z=-.22,y=T,tri=10,col=False) if False else None; R.m('brass_goblets',x=.35,z=-.2,y=T,only=['goblet_02'],recenter=True,tri=1500,size=256,col=False); R.m('seadogs_compass',x=.48,z=.12,y=T,sc=1.2,tri=2500,size=512,col=False,ry=.5); R.m('magnifying_glass_01',x=-.36,z=.2,y=T+.015,rx=-PI/2+.05,ry=1.2,tri=1200,size=256,col=False)
    R.lathe([(0,0),(.03,0),(.034,.02),(.02,.05),(.022,.06),(0,.06)],flat((.05,.06,.12),.2),.2,T,-.2); R.tube([(.2,T+.03,-.2),(.24,T+.2,-.24),(.33,T+.34,-.27)],.004,flat((.85,.82,.72),.9),seg=5)
    R.lamp(-.6,T+.42,-.1,CND,4,near=.2); R.flame(-.6,T+.33,-.2,1.5,'g'); R.m('WoodenChair_01',z=.72,x=.05,ry=PI,tri=4500,size=512,sc=(.85,.7,.85)); R.m('book_encyclopedia_set_01',x=.62,z=-.28,y=T,tri=2500,size=256,col=False,recenter=True,sc=.75)
R.spot('r2e',4.3,1.05,1.7)
# و: نقش الجُمّل
def abj(im,d):
    t=texarr('coral_fort_wall_01',(im.width,im.height)); im.paste(t); f=font(150); g=ImageDraw.Draw(im)
    for i,s_ in enumerate(('أبجد','هوّز','حطّي','كلمن','سعفص')): 
        for dx,dy,c in((3,4,(225,215,195)),(0,0,(46,36,28))): g.text((im.width/2+dx,130+i*185+dy),s_,font=f,fill=c,anchor='mm')
    g.rectangle([30,30,im.width-30,im.height-30],outline=(50,40,30),width=8)
with R.at(-4.8,2.0,PI/2):
    SN=mat('coral_fort_wall_01',scale=1.6,c=(.8,.76,.7)); R.box(1.25,.32,.7,SN,0,0,0,bev=.03,col=True); R.box(1.02,.25,.5,SN,0,.32,0,bev=.03); R.box(.9,1.35,.2,SN,0,.56,-.05,bev=.03); R.quad([-.41,.63,.054],[.82,0,0],[0,1.2,0],pic(art('abjad',768,1024,abj),rough=.95),uv=(0,0,1,1),seg=.08)
    R.m('brass_diya_lantern',x=.52,z=.12,y=.57,sc=1.3,tri=10,col=False) if False else None; padlock(R,'r2f',0,.62,.33,1.7)
    for x in(-.56,.56): R.lathe([(0,0),(.05,0),(.055,.01),(.015,.03),(.012,.1),(.035,.12),(.03,.13),(0,.125)],BR(),x,.32,.18); R.cyl(.016,.11,flat((.92,.86,.72),.6),x,.44,.18,seg=12); R.flame(x,.56,.18,.55); R.lamp(x,.62,.2,CND,1.3,near=.05)
R.spot('r2f',-4.75,1.2,2.0)
chest(R,1.3,2.6,tint=(1.15,.9,.7)); know(R,0,-2.6,-3.8); know(R,1,2.6,.2)
rug(R,'rug2',.2,.7,4.2,2.6,[(28,34,64),(214,176,100),(120,34,40),(70,96,130)],seed=4)
ceil(R); hang(R,'Chandelier_03',.0,3.38,.6,3.9,tri=9000,size=1024,sc=1.25); R.end(); R.lamp(0,2.45,.6,(1,.74,.45),20,near=.62); R.flame(0,2.55,.6,3,'g')
R.mm('marble_bust_01',-3.4,-4.2,.2,y=0,tri=10,col=False) if False else None
with R.at(-5.45,4.0,PI*.75): R.m('side_table_tall_01',tri=2500,size=512,sc=1.1); R.m('marble_bust_01',y=.835,tri=4500,size=512,col=False)
with R.at(-3.6,4.0,PI): 
    R.cyl(.2,.05,DW,0,0,0,col=False) if False else R.lathe([(0,0),(.24,0),(.25,.03),(.06,.09),(.045,.5),(.07,.56),(0,.58)],DW,0,0,0); R.block(-.3,.3,-.3,.3)
    def glb(im,d):
        w,h=im.size; d.rectangle([0,0,w,h],fill=(96,120,128)); r=np.random.RandomState(12)
        for k in range(16): cx,cy=r.rand()*w,h*(.2+.6*r.rand()); a=np.linspace(0,2*PI,60); q=sum(np.sin(a*j+r.rand()*6)*26/j for j in range(1,7)); R_=30+r.rand()*70; [d.polygon([(cx+o+math.cos(t)*(R_*1.4+v),cy+math.sin(t)*(R_+v)) for t,v in zip(a,q)],fill=(206,176,120),outline=(90,60,30)) for o in(-w,0,w)]
        for i in range(24): d.line([(i*w/24,0),(i*w/24,h)],fill=(120,120,100))
        for i in range(12): d.line([(0,i*h/12),(w,i*h/12)],fill=(120,120,100))
    gp=pic(art('globe',1024,512,glb),rough=.4); a=np.linspace(0,2*PI,37);b=np.linspace(-PI/2,PI/2,19); A_,B_=np.meshgrid(a,b); n=np.stack([np.cos(B_)*np.sin(A_),np.sin(B_),np.cos(B_)*np.cos(A_)],-1).reshape(-1,3); T_=[[j*37+i,j*37+i+1,(j+1)*37+i+1] for j in range(18) for i in range(36)]+[[j*37+i,(j+1)*37+i+1,(j+1)*37+i] for j in range(18) for i in range(36)]
    R.group('globe',(0,.98,0)); R.add(n*.33+[0,.98,0],n,np.stack([A_.ravel()/(2*PI),.5-B_.ravel()/PI],1),T_,gp); R.end(); R.torus(.37,.014,BR(),0,.98,0,seg=44); R.torus(.385,.012,BR(),0,.98,0,rx=PI/2,seg=44)
R.mm('Sofa_01',5.35,3.75,-PI/2-.2,tri=10,col=False) if False else None; R.mm('potted_plant_02',5.4,3.9,.5,tri=7000,size=512); R.mm('GothicCabinet_01',5.45,-.6,-PI/2,tri=10,col=False) if False else None
R.mm('fancy_picture_frame_02',-1.0,-4.46,0,y=1.75,tri=2500,size=512,col=False,recenter=True); R.mm('ArmChair_01',-3.2,.2,1.0,tri=3000,size=1024) ; R.mm('ladder' if False else 'wooden_ladder',-5.3,-.85,PI/2,tri=3500,size=512)
R.bake(target=.24); envjpg('rogland_clear_night','env_r2')
