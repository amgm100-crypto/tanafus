from rb import *
PI=math.pi
wood=lambda t='dark_wood',c=(1,1,1),sc=1.2,**k: mat(t,c=c,scale=sc,**k)
BR=lambda **k: mat(c=(.78,.55,.24),rough=.32,metal=1,name='brass',**k)
BRD=lambda: mat(c=(.42,.27,.12),rough=.45,metal=1,name='brassd')
IRON=lambda: mat(c=(.10,.10,.11),rough=.5,metal=1,name='iron')
STEEL=lambda: mat(c=(.55,.57,.6),rough=.35,metal=1,name='steel')
def flat(c,rough=.7,metal=0,**k): return mat(c=c,rough=rough,metal=metal,name=f'flat{c}{rough}{metal}{k.get("em")}',**k)
def pic(p,rough=.8,size=1024,em=None,two=False,alpha='OPAQUE',name=None): return dict(name=name or ('pic'+p+str(em)),d=p,nm=None,r=None,c=[1,1,1],rough=rough,metal=0,scale=1,em=em,alpha=alpha,two=two,size=size,ns=1,b=1)
def window(R,wall,c,y0,w,h,m,th=.35,mull=(2,3),sill=True,shut=None):
    ry=dict(n=0,s=PI,w=PI/2,e=-PI/2)[wall]; x,z=dict(n=(c,-4.5),s=(c,4.5),w=(-6,c),e=(6,c))[wall]
    with R.at(x,z,ry):
        f=.07; zz=-th*.55
        for sx in(-1,1): R.box(f,h,.07,m,sx*(w/2-f/2),y0,zz)
        R.box(w-2*f,f,.07,m,0,y0,zz); R.box(w-2*f,f,.07,m,0,y0+h-f,zz)
        for i in range(1,mull[0]): R.box(.035 if i*2!=mull[0] else .06,h-2*f,.05,m,-w/2+w*i/mull[0],y0+f,zz)
        for j in range(1,mull[1]): R.box(w-2*f,.03,.045,m,0,y0+h*j/mull[1],zz)
        if sill: R.box(w+.16,.05,.16,m,0,y0-.05,.03)
        for sx in(-1,1): R.box(.09,h+.1,.03,m,sx*(w/2+.045),y0-.0,.015)
        R.box(w+.24,.11,.04,m,0,y0+h,.02)
        if shut:
            for sx in(-1,1):
                with R.at(sx*(w/2+.04),.03,sx*.22): 
                    R.box(w/2-.02,h,.035,shut,sx*(w/4),y0,0)
                    for j in range(3): R.box(w/2-.1,.05,.02,m,sx*(w/4),y0+h*(.15+j*.35),.025)
def ceil(R): R.group('ceil',(0,0,0)); return R
def door(R,m,tr,x=4,w=1.4,h=2.35,arch=None):
    with R.at(x,4.5,PI):
        for sx in(-1,1): R.box(.12,h,.4,tr,sx*(w/2+.0),0,-.15,seg=.3)
        R.box(w+.36,.14,.42,tr,0,h,-.15)
        R.group('door',(-w/2+.07,0,-.03)); 
        lw=w-.15; n=5
        for i in range(n): R.box(lw/n-.004,h-.02,.055,m,-lw/2+lw*(i+.5)/n,.01,-.05,seg=.4)
        for y in(.3,1.15,2.0): R.box(lw-.04,.13,.03,m,0,y,-.008)
        for y in(.36,2.06): R.box(lw*.6,.045,.012,IRON(),-lw*.18,y,.012)
        R.torus(.07,.011,IRON(),lw/2-.13,1.08,.03); R.cyl(.035,.02,IRON(),lw/2-.13,1.15,.0,rx=PI/2); R.end()
def padlock(R,sid,x,y,z,s=1):
    R.group('lock_'+sid,(x,y,z)); R.box(.075*s,.07*s,.03*s,BR(),x,y-.07*s,z); R.torus(.026*s,.006*s,STEEL(),x,y,z,arc=.5,seg=16); R.cyl(.008*s,.004,IRON(),x,y-.035*s,z+.016*s,rx=PI/2,seg=8); R.end()
def chest(R,x,z,ry=PI*.08,sc=1.35,dial=True,tint=None):
    with R.at(x,z,ry):
        k=dict(sc=sc,ground=False,size=1024,tint=tint); R.m('treasure_chest',tri=9000,only=['bottom','handle','lock'],**k)
        R.group('lid',(0,.373*sc,-.24*sc)); R.m('treasure_chest',tri=9000,only=['lid'],col=False,**k); R.end()
        R.block(-.65,.65,-.36,.36,hi=.8); R.spot('chest',0,.9,0)
        if dial:
            for i in range(6): R.cyl(.022,.05,BR(),-.0825+i*.033,.30*sc,.345,rx=PI/2,seg=14)
def know(R,i,x,z):
    with R.at(x,z,.5 if i else -.4):
        R.m('wooden_stool_01',tri=1600,size=256); R.group(f'k{i}',(0,.44,0)); 
        R.m('treasure_chest',y=.44,sc=.36,tri=3500,size=512,tint=(2.2,1.5,.5),col=False); R.end(); R.spot(f'k{i}',0,.8,0)
def sadu(w,h,pal,seed=1,border=True):
    im=Image.new('RGB',(w,h),pal[0]); d=ImageDraw.Draw(im); rng=np.random.RandomState(seed); y=0; bands=[]
    H=[26,8,60,8,34,8,96]; tot=sum(H); s=h/(2*tot-H[-1])
    def band(y,hh,k):
        c=pal[(k%(len(pal)-1))+1]; d.rectangle([0,y,w,y+hh],fill=pal[0] if k%2==0 else c); n=max(6,int(w/(hh*1.0+8))); q=w/n
        if k in(0,): 
            for i in range(n*2): d.polygon([(i*q/2,y+hh),(i*q/2+q/4,y),(i*q/2+q/2,y+hh)],fill=pal[1])
        elif k in(1,3,5): pass
        elif k==2:
            for i in range(n): cx=i*q+q/2; d.polygon([(cx-q*.48,y+hh/2),(cx,y+2),(cx+q*.48,y+hh/2),(cx,y+hh-2)],fill=pal[2]); d.polygon([(cx-q*.28,y+hh/2),(cx,y+hh*.24),(cx+q*.28,y+hh/2),(cx,y+hh*.76)],fill=pal[3]); d.polygon([(cx-q*.1,y+hh/2),(cx,y+hh*.4),(cx+q*.1,y+hh/2),(cx,y+hh*.6)],fill=pal[1])
        elif k==4:
            for i in range(n*3): d.rectangle([i*q/3,y+(i%2)*hh/2,i*q/3+q/3,y+(i%2)*hh/2+hh/2],fill=pal[1+(i%3)])
        elif k==6:
            m=max(3,int(w/(hh*1.5))); q=w/m
            for i in range(m):
                cx=i*q+q/2
                for a,c in((.48,pal[1]),(.4,pal[0]),(.32,pal[2]),(.2,pal[3]),(.09,pal[1])): d.polygon([(cx-q*a,y+hh/2),(cx,y+hh*(.5-a)),(cx+q*a,y+hh/2),(cx,y+hh*(.5+a))],fill=c)
                for sx in(0,1): d.polygon([(i*q+sx*q,y+2),(i*q+sx*q+(-1 if sx else 1)*q*.2,y+2),(i*q+sx*q,y+hh*.24)],fill=pal[3]); d.polygon([(i*q+sx*q,y+hh-2),(i*q+sx*q+(-1 if sx else 1)*q*.2,y+hh-2),(i*q+sx*q,y+hh*.76)],fill=pal[3])
    y=0
    for k,hh in enumerate(H): 
        band(y*s,hh*s,k); 
        if k<6: band(h-(y+hh)*s,hh*s,k)
        y+=hh
    a=np.asarray(im).astype(np.float32); t=np.asarray(texarr('hessian_230' if False else 'rough_linen',(512,512)).convert('L')).astype(np.float32); t=np.tile(t,(h//512+1,w//512+1))[:h,:w]; a*=(.62+.5*(t/t.mean()))[...,None]*(.94+.12*rng.rand(h,1,1)); return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def rug(R,name,x,z,w,d,pal,ry=0,seed=1,y=.012,fr=True):
    p=art(name,1024,int(1024*d/w),lambda im,dr: im.paste(sadu(im.width,im.height,pal,seed)))
    with R.at(x,z,ry):
        R.quad([-w/2,y,d/2],[w,0,0],[0,0,-d],pic(p,rough=1),uv=(0,0,1,1),seg=.1)
        for sx in(-1,1): R.quad([sx*w/2,0,d/2 if sx>0 else -d/2],[0,0,-d if sx>0 else d],[0,y,0],flat((.12,.04,.03)),seg=.3)
        if fr:
            for sx in(-1,1):
                for i in range(int(d/.05)): z0=-d/2+.025+i*.05; R.quad([sx*w/2,y*.6,z0+.012],[sx*.07,-.004,0],[0,0,-.02] if sx>0 else [0,0,.02],flat((.55,.45,.32),1,two=True),seg=1)
def shade(im,k=.35,seed=0):
    a=np.asarray(im).astype(np.float32); h,w=a.shape[:2]; r=np.random.RandomState(seed); n=cv2.GaussianBlur(r.rand(h,w).astype(np.float32),(0,0),w/40); n=(n-n.mean())/n.std(); f=cv2.GaussianBlur(r.rand(h,w).astype(np.float32),(0,0),1.2); f=(f-f.mean())/f.std(); X,Y=np.meshgrid(np.linspace(-1,1,w),np.linspace(-1,1,h)); e=np.maximum(np.abs(X),np.abs(Y))**8
    return Image.fromarray(np.clip(a*(1+.05*n+.025*f-k*e)[...,None],0,255).astype(np.uint8))
def beams(R,m,H,n=7,r=.09,D=9):
    for i in range(n): R.tube([(-5.6+i*11.2/(n-1),H-r*.9,-D/2),(-5.6+i*11.2/(n-1)+.03,H-r,0),(-5.6+i*11.2/(n-1),H-r*.9,D/2)],r,m,seg=10)
def hang(R,a,x,y,z,H,**k): R.m(a,x=x,z=z,y=y,ground=False,col=False,**k)
