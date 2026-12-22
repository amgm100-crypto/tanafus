import numpy as np,json,os,subprocess,cv2,hashlib,gzip,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import ph
OUT='/home/claude/tanafus/docs/escape/as/'; os.makedirs(OUT,exist_ok=True)
FD='/home/claude/src3d/node_modules/@fontsource/'
def font(sz,f='amiri/files/amiri-arabic-700-normal.woff'): return ImageFont.truetype(FD+f,sz)
_avg={}
def avg(p):
    if p not in _avg: 
        im=cv2.imread(p).astype(np.float32)/255; _avg[p]=(cv2.resize(im,(64,64),interpolation=cv2.INTER_AREA)[...,::-1])**2.2
    return _avg[p]
def rot(rx=0,ry=0,rz=0):
    c,s=math.cos,math.sin
    X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]); return Y@X@Z
def mat(tex=None,c=(1,1,1),rough=1,metal=0,scale=1,em=None,alpha='OPAQUE',two=False,size=1024,d=None,n=None,r=None,ns=1,name=None,spec=1,b=1):
    if isinstance(c,str): c=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)]
    if tex: q=ph.texture(tex); d=q.get('d');n=q.get('n');r=q.get('r')
    if r: metal=1 if metal==0 and tex and 'metal' in tex else metal
    return dict(name=name or f'{tex}{c}{rough}{metal}{em}{d}',d=d,nm=n,r=r,c=list(c),rough=rough,metal=metal,scale=scale,em=em,alpha=alpha,two=two,size=size,ns=ns,tint=1,b=b)
class Room:
    def __init__(s,key): s.key=key; s.L=[]; s.st=[(np.eye(3),np.zeros(3))]; s.lamps=[]; s.portals=[]; s.grp=None; s.meta={'grp':{},'fl':[],'col':[]}; s.sun=[0,1,0,0,0,0,.02,0]; s.env=None; s.eg=1; s.ery=0; s.outdoor=False
    def at(s,x=0,z=0,ry=0,y=0): 
        R,t=s.st[-1]; s.st.append((R@rot(0,ry),R@np.array([x,y,z])+t)); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.st.pop()
    def W(s,p): R,t=s.st[-1]; return R@np.array(p,float)+t
    def add(s,p,n,u,t,m,nobake=False):
        R,T=s.st[-1]; s.L.append(dict(p=p@R.T+T,n=n@R.T,u=u,t=np.asarray(t),m=m,g=s.grp)); 
    def group(s,name,pivot,**k): s.meta['grp'][name]=dict(p=[round(float(v),4) for v in s.W(pivot)],**k); s.grp=name
    def end(s): s.grp=None
    # نموذج جاهز
    def m(s,a,x=0,z=0,ry=0,y=0,sc=1,tri=3000,only=None,skip=None,size=512,tint=None,rx=0,rz=0,piv=None,col=True,ground=True,rough=1,recenter=False,b=1,ml=None):
        P=ph.load(a); P=[q for q in P if (not only or any(o in q['node'] for o in only)) and (not skip or not any(o in q['node'] for o in skip))]
        assert P,(a,[q['node'] for q in ph.load(a)]); tot=sum(len(q['t']) for q in P); al=np.vstack([q['p'] for q in P]); c=np.zeros(3)
        if recenter: c=np.array([(al[:,0].min()+al[:,0].max())/2,al[:,1].min(),(al[:,2].min()+al[:,2].max())/2])
        elif ground and not(rx or rz): c=np.array([0,al[:,1].min(),0]) if abs(al[:,1].min())<.2 else c
        if piv is not None: c=np.array(piv,float)
        S=np.array(sc if np.ndim(sc) else [sc]*3,float); R=rot(rx,ry,rz)
        for q in P:
            g=q['mat']; m=dict(name=g['name']+str(tint)+str(size),d=g['d'],nm=g['nm'],r=g['r'],c=[a_*b_ for a_,b_ in zip(g['c'],tint or (1,1,1))],rough=g['rough']*rough,metal=g['metal'],scale=1,em=None,alpha=g['alpha'],two=g['two'],size=size,ns=1,b=b)
            tr=max(12,int(tri*len(q['t'])/tot)); p=(q['p']-c)*S; s.add(p@R.T+[x,y,z],(q['n']/S)@R.T/1,q['u'],q['t'],dict(m,target=tr,**({'ml':ml} if ml else {})))
        if col:
            w=((al-c)*S)@R.T; s.block(x+w[:,0].min(),x+w[:,0].max(),z+w[:,2].min(),z+w[:,2].max(),lo=y+w[:,1].min(),hi=y+w[:,1].max())
            
    def mm(s,a,x,z,ry=0,y=0,**k): 
        with s.at(x,z,ry): s.m(a,y=y,**dict(k,col=k.get('col',y<.05)))
    def block(s,x0,x1,z0,z1,lo=0,hi=1.):
        q=np.array([s.W([a,lo,b]) for a in(x0,x1) for b in(z0,z1)]); top=q[0,1]+hi-lo; 
        if q[:,1].min()<1.3: s.meta['col'].append([round(float(v),2) for v in(q[:,0].min(),q[:,2].min(),q[:,0].max(),q[:,2].max(),q[0,1],top)])
    # أشكال
    def quad(s,o,a,b,m,uv=None,seg=.12):
        o,a,b=[np.array(q,float) for q in(o,a,b)]; la,lb=np.linalg.norm(a),np.linalg.norm(b); na,nb=max(1,round(la/seg)),max(1,round(lb/seg)); U,V_=np.meshgrid(np.linspace(0,1,na+1),np.linspace(0,1,nb+1)); U=U.ravel();V_=V_.ravel(); p=o+U[:,None]*a+V_[:,None]*b; n=np.cross(a,b); n=np.repeat((n/np.linalg.norm(n))[None],len(p),0)
        if uv is None: k=m['scale']; u=np.stack([(p-o)@(a/la)/k+ (o@(a/la))/k,-((p-o)@(b/lb)+o@(b/lb))/k],1)
        else: u=np.stack([uv[0]+U*(uv[2]-uv[0]),uv[3]+V_*(uv[1]-uv[3])],1)
        i=np.arange(na*nb); r=i//na; c=i%na; q=r*(na+1)+c; t=np.vstack([np.stack([q,q+1,q+na+2],1),np.stack([q,q+na+2,q+na+1],1)]); s.add(p,n,u,t,m)
    def box(s,w,h,d,m,x=0,y=0,z=0,bev=.008,seg=.25,rx=0,ry=0,rz=0,col=False):
        # y أسفل الصندوق
        R=rot(rx,ry,rz); c=np.array([x,y+h/2,z]); e=np.array([w,h,d])/2; bev=min(bev,e.min()*.4); k=m['scale']
        for ax in range(3):
            for sg in(1,-1):
                i,j=[(1,2),(2,0),(0,1)][ax]; n=np.zeros(3);n[ax]=sg; a=np.zeros(3);b=np.zeros(3); 
                if ax==0: a[2]=-sg;b[1]=1;i,j=2,1
                elif ax==1: a[0]=1;b[2]=-sg;i,j=0,2
                else: a[0]=sg;b[1]=1;i,j=0,1
                o=n*e-a*(e[i]-bev)-b*(e[j]-bev); la,lb=2*(e[i]-bev),2*(e[j]-bev); na,nb=max(1,round(la/seg)),max(1,round(lb/seg)); U,V_=np.meshgrid(np.linspace(0,la,na+1),np.linspace(0,lb,nb+1)); p=o+U.ravel()[:,None]*a+V_.ravel()[:,None]*b
                q=np.arange(na*nb); q=q//na*(na+1)+q%na; t=np.vstack([np.stack([q,q+1,q+na+2],1),np.stack([q,q+na+2,q+na+1],1)]); 
                lng=la>=lb; uu=(p@a)/k; vv=(p@b)/k; u=np.stack([uu,-vv],1) if lng else np.stack([vv,uu],1); u+=np.array([x*.37+z*.71+ax*.13,y*.53])
                # حواف مشطوفة
                P=[p];T=[t];N_=[np.repeat(n[None],len(p),0)];UU=[u]
                if ax<2 or True:
                    pass
                s.add((p@R.T)+c,N_[0]@R.T,u,t,m)
        # شطف: شرائط بين الأوجه
        if bev>.002:
            for a in range(3):
                i,j=[(1,2),(2,0),(0,1)][a]
                for si in(1,-1):
                    for sj in(1,-1):
                        p=[];n=[];u=[]
                        L=2*(e[a]-bev); ns=max(1,round(L/seg))
                        for q in range(ns+1):
                            v0=np.zeros(3); v0[a]=-e[a]+bev+L*q/ns; p1=v0.copy();p1[i]=si*e[i];p1[j]=sj*(e[j]-bev); p2=v0.copy();p2[i]=si*(e[i]-bev);p2[j]=sj*e[j]; n1=np.zeros(3);n1[i]=si;n2=np.zeros(3);n2[j]=sj
                            p+=[p1,p2];n+=[n1,n2];u+=[[v0[a]/k,0],[v0[a]/k,bev/k]]
                        t=[]
                        for q in range(ns): b_=q*2; t+=[[b_,b_+2,b_+3],[b_,b_+3,b_+1]] if si*sj>0 else [[b_,b_+3,b_+2],[b_,b_+1,b_+3]]
                        t=np.array(t); p=np.array(p); n=np.array(n)
                        f=np.einsum('ij,ij->i',np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),n[t[:,0]]); t[f<0]=t[f<0][:,[0,2,1]]
                        s.add(p@R.T+c,n@R.T,np.array(u),t,m)
        if col: s.block(x-w/2,x+w/2,z-d/2,z+d/2,lo=y,hi=y+h)
    def lathe(s,prof,m,x=0,y=0,z=0,seg=28,rx=0,rz=0,ry=0,sm=True,arc=2*math.pi):
        # prof: [(نصف القطر، الارتفاع)]
        q=np.array(prof,float); P=[];N_=[];U=[];T=[]; R=rot(rx,ry,rz); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        def ring(r,y_,nr,ny,l):
            a=np.linspace(0,arc,seg+1); P.append(np.stack([r*np.sin(a),np.full(seg+1,y_),r*np.cos(a)],1)); N_.append(np.stack([nr*np.sin(a),np.full(seg+1,ny),nr*np.cos(a)],1)); U.append(np.stack([a*max(q[:,0].max(),.05)/m['scale'],np.full(seg+1,-l/m['scale'])],1))
        dn=[]
        for i in range(len(q)-1): d=q[i+1]-q[i]; l=np.linalg.norm(d)+1e-9; dn.append(np.array([d[1],-d[0]])/l)
        c=0
        for i in range(len(q)-1):
            na=dn[i]; nb=dn[i]
            if sm and i>0 and dn[i-1]@dn[i]>.6: na=dn[i-1]+dn[i]; na=na/np.linalg.norm(na)
            if sm and i<len(dn)-1 and dn[i+1]@dn[i]>.6: nb=dn[i+1]+dn[i]; nb=nb/np.linalg.norm(nb)
            ring(q[i][0],q[i][1],na[0],na[1],L[i]); ring(q[i+1][0],q[i+1][1],nb[0],nb[1],L[i+1]); o=c*(seg+1)
            for k in range(seg): T.append([o+k,o+k+1,o+seg+1+k+1]);T.append([o+k,o+seg+2+k,o+seg+1+k])
            c+=2
        s.add(np.vstack(P)@R.T+[x,y,z],np.vstack(N_)@R.T,np.vstack(U),np.array(T),m)
    def cyl(s,r,h,m,x=0,y=0,z=0,seg=20,r2=None,**k): r2=r if r2 is None else r2; b=min(.006,h*.2,r*.3); s.lathe([(0,0),(r-b,0),(r,b),(r2,h-b),(r2-b,h),(0,h)],m,x,y,z,seg,**k)
    def sph(s,r,m,x=0,y=0,z=0,seg=20,sy=1): s.lathe([(max(1e-4,r*math.cos(a)),r*sy*math.sin(a)) for a in np.linspace(-math.pi/2,math.pi/2,seg//2+1)],m,x,y,z,seg)
    def tube(s,pts,r,m,seg=8,close=False):
        q=np.array(pts,float)
        if not close:
            z=[q[0]]
            for a_,b_ in zip(q,q[1:]): k_=max(1,int(np.linalg.norm(b_-a_)/.4)); z+=[a_+(b_-a_)*(i+1)/k_ for i in range(k_)]
            q=np.array(z)
        m=dict(m,nosplit=1); n=len(q); P=[];N_=[];U=[];T=[]; up=np.array([0,1,.01]); l=0
        for i in range(n):
            d=q[(i+1)%n if close else min(i+1,n-1)]-q[i-1 if close or i>0 else 0]; d/=np.linalg.norm(d)+1e-9; a=np.cross(d,up); a/=np.linalg.norm(a)+1e-9; b=np.cross(a,d); 
            if i: l+=np.linalg.norm(q[i]-q[i-1])
            for k in range(seg+1): t=2*math.pi*k/seg; v=a*math.cos(t)+b*math.sin(t); P.append(q[i]+v*r); N_.append(v); U.append([l/m['scale'],k/seg*2*math.pi*r/m['scale']])
        for i in range(n if close else n-1):
            j=(i+1)%n
            for k in range(seg): a,b,c,d=i*(seg+1)+k,i*(seg+1)+k+1,j*(seg+1)+k,j*(seg+1)+k+1; T+=[[a,b,d],[a,d,c]]
        s.add(np.array(P),np.array(N_),np.array(U),np.array(T),m)
    def torus(s,R_,r,m,x=0,y=0,z=0,seg=40,rx=0,ry=0,arc=1): M_=rot(rx,ry,0); pts=[M_@np.array([R_*math.cos(a),R_*math.sin(a),0])+[x,y,z] for a in np.linspace(0,2*math.pi*arc,seg,endpoint=arc<1)]; s.tube(pts,r,m,8,arc>=1)
    def lamp(s,x,y,z,c,i,r=.05,near=.09): p=s.W([x,y,z]); s.lamps.append([*p,r,*[v*i for v in c],near])
    def flame(s,x,y,z,k=1,kind='f'): s.meta['fl'].append([round(float(v),3) for v in s.W([x,y,z])]+[k,kind])
    def spot(s,name,x,y,z): s.meta.setdefault('pt',{})[name]=[round(float(v),3) for v in s.W([x,y,z])]
    # جدران بفتحات
    def shell(s,floor,walls,ceil,H=3.6,W=12,D=9,op=[],trim=None,th=.35,dado=None,ceilh=None):
        s.H=H; s.meta['H']=H
        if 'name' in walls: walls=dict(n=walls,s=walls,e=walls,w=walls)
        s.quad([-W/2,0,D/2],[W,0,0],[0,0,-D],floor,seg=.1)
        if ceil: s.group('ceil',(0,0,0)); s.quad([-W/2,H,-D/2],[W,0,0],[0,0,D],ceil,seg=.16); s.end()
        ax=dict(n=([-W/2,0,-D/2],[1,0,0],W,-W/2),s=([W/2,0,D/2],[-1,0,0],W,W/2),e=([W/2,0,-D/2],[0,0,1],D,-D/2),w=([-W/2,0,D/2],[0,0,-1],D,D/2))
        for w,(o,d,Ln,base) in ax.items():
            o=np.array(o,float);d=np.array(d,float);sg=d.sum(); hs=[(((c-base)*sg)-ww/2,((c-base)*sg)+ww/2,y0,y0+hh,c) for (wl,c,y0,ww,hh) in op if wl==w]
            xs=sorted({0,Ln,*[v for h in hs for v in h[:2]]}); ys=sorted({0,H,*[v for h in hs for v in h[2:4]]}); nrm=np.cross(d,[0,1,0])
            if dado: ys=sorted({*ys,dado[1]})
            for i in range(len(xs)-1):
                for j in range(len(ys)-1):
                    cx,cy=(xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2
                    if any(h[0]<cx<h[1] and h[2]<cy<h[3] for h in hs): continue
                    s.quad(o+d*xs[i]+[0,ys[j],0],d*(xs[i+1]-xs[i]),[0,ys[j+1]-ys[j],0],dado[0] if dado and cy<dado[1] else walls[w],seg=.13)
            for h in hs:
                a=o+d*h[0]+[0,h[2],0]; ln=h[1]-h[0]; hh=h[3]-h[2]; out=-nrm*th; mt=walls[w]
                s.quad(a+out,d*ln,-out,mt,seg=.15); s.quad(a+[0,hh,0],d*ln,out,mt,seg=.15); s.quad(a,out*1.,[0,hh,0],mt,seg=.15); s.quad(a+d*ln+out,-out,[0,hh,0],mt,seg=.15)
                s.portals.append([*(a+out*.9),*(d*ln),*[0,hh,0],*nrm])
            if trim:
                xs2=[0]+[v for h in hs if h[2]<.05 for v in h[:2]]+[Ln]
                for i in range(0,len(xs2),2):
                    l=xs2[i+1]-xs2[i]; c=o+d*(xs2[i]+l/2)+nrm*.012; s.box(l,trim[1],.024,trim[0],c[0],0,c[2],ry=math.atan2(nrm[0],nrm[2]),bev=.004,seg=.4)
    # ---------- الحساب والتصدير ----------
    def bake(s,spp=96,bounces=3,expo=None,target=.3,maxl=.34):
        import collections; cnt=collections.Counter()
        print(s.key,'parts',len(s.L),end=' '); 
        # تبسيط
        J=[];buf=[];o=0;idx=[]
        for i,q in enumerate(s.L):
            if q['m'].get('target') and len(q['t'])>q['m']['target']*1.15:
                f=np.hstack([q['p'],q['n'],q['u']]).astype('<f4').tobytes(); t=q['t'].astype('<u4').tobytes(); J.append(dict(o=o,nv=len(q['p']),nt=len(q['t']),target=q['m']['target'],sloppy=0)); buf+=[f,t]; o+=len(f)+len(t); idx.append(i)
        if J:
            open('s.in','wb').write(b''.join(buf)); json.dump(J,open('s.json','w')); subprocess.run(['node','simp.mjs'],check=True); r=np.fromfile('s.out','<u4'); k=0
            for i,n in zip(idx,json.load(open('s2.json'))):
                t=r[k:k+n].reshape(-1,3); k+=n; u,inv=np.unique(t,return_inverse=True); q=s.L[i]; q['p'],q['n'],q['u'],q['t']=q['p'][u],q['n'][u],q['u'][u],inv.reshape(-1,3)
        # تقسيم الأضلاع الطويلة
        for q in s.L:
            for _ in range(0 if q['m'].get('nosplit') else 6):
                p,t=q['p'],q['t']; e=np.stack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1); ln=np.linalg.norm(p[e[...,0]]-p[e[...,1]],axis=2); sp=ln>q['m'].get('ml',maxl)
                if not sp.any(): break
                es=np.sort(e,2); key=es[...,0].astype(np.int64)*len(p)+es[...,1]; uq,inv=np.unique(key[sp],return_inverse=True); a,b=uq//len(p),uq%len(p); mid=np.full(sp.shape,-1); mid[sp]=len(p)+inv
                n=q['n'][a]+q['n'][b]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; q['p']=np.vstack([p,(p[a]+p[b])/2]);q['n']=np.vstack([q['n'],n]);q['u']=np.vstack([q['u'],(q['u'][a]+q['u'][b])/2]); T=[t[~sp.any(1)]]
                for i in np.where(sp.any(1))[0]:
                    A,B,C=t[i]; x,y,z=mid[i]; c=(x>=0)+(y>=0)+(z>=0)
                    if c==3: T.append([[A,x,z],[x,B,y],[z,y,C],[x,y,z]])
                    elif c==1: T.append([[A,x,C],[x,B,C]] if x>=0 else [[A,B,y],[A,y,C]] if y>=0 else [[A,B,z],[z,B,C]])
                    else: T.append([[A,x,z],[x,B,z],[z,B,C]] if y<0 else [[x,B,y],[A,x,C],[x,y,C]] if z<0 else [[A,B,y],[A,y,z],[z,y,C]])
                q['t']=np.vstack(T)
        P=np.vstack([q['p'] for q in s.L]);Nn=np.vstack([q['n'] for q in s.L]); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9; oc=[];al=[];em=[];op=[];o=0
        for q in s.L:
            m=q['m']; t=q['t']; k=len(t)
            if m['alpha']!='BLEND':
                a=np.repeat(np.array(m['c'],float)[None],k,0)
                if m['d']: im=avg(m['d']); uv=q['u'][t].mean(1)%1; a=a*im[(uv[:,1]*63.9).astype(int),(uv[:,0]*63.9).astype(int)]
                a=a*(1-.6*(m['metal'] if not m['r'] else 0)); oc.append(t+o); al.append(np.clip(a,0,.9)); em.append(np.repeat(np.array([0,0,0] if m.get('nb') or not m['em'] else m['em'],float)[None],k,0)); op.append(np.full(k,.65 if m['alpha']=='MASK' else 1.))
            o+=len(q['p'])
        oc=np.vstack(oc);al=np.vstack(al);em=np.vstack(em);op=np.hstack(op)
        # مجسّات للإضاءة على اللاعب
        gx=np.arange(-6,6.01,1.);gz=np.arange(-4.5,4.51,1.);gx=np.clip(gx,-5.6,5.6);gz=np.clip(gz,-4.1,4.1);dirs=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float); Pp=np.array([[x,h,z] for h in(.35,1.45) for z in gz for x in gx]); PP=np.repeat(Pp,6,0);NP=np.tile(dirs,(len(Pp),1)); nv=len(P); two=np.concatenate([np.full(len(q['p']),q['m']['two'] and q['m']['alpha']=='MASK') for q in s.L])
        hd=ph.hdri(s.env)[0]; E=cv2.imread(hd,cv2.IMREAD_UNCHANGED)[...,::-1]; E=cv2.resize(E,(512,256),interpolation=cv2.INTER_AREA).astype('<f4'); E=np.minimum(E,getattr(s,'eclip',60) if not s.outdoor else 30)
        AP=np.vstack([P,PP,P[two]]);AN=np.vstack([Nn,NP,-Nn[two]])
        A0=AP; AP=AP.copy(); q_=(np.abs(AP[:,0])<6.03)&(np.abs(AP[:,2])<4.53)&(not s.outdoor); AP[q_,0]=np.clip(AP[q_,0],-5.97,5.97);AP[q_,2]=np.clip(AP[q_,2],-4.47,4.47);AP[q_,1]=np.clip(AP[q_,1],.004,s.H-.03)
        with open('b.in','wb') as f:
            np.array([len(AP),len(oc),len(s.lamps),len(s.portals),spp,bounces,1,512,256],'<i4').tofile(f); np.array([s.eg,s.ery,*s.sun],'<f4').tofile(f)
            for a,t in((A0,'<f4'),(AP,'<f4'),(AN,'<f4'),(oc,'<i4'),(al,'<f4'),(em,'<f4'),(op,'<f4'),(np.array(s.lamps),'<f4'),(np.array(s.portals),'<f4'),(E,'<f4')): np.ascontiguousarray(a).astype(t).tofile(f)
        subprocess.run(['./bake','b.in','b.out'],check=True); R=np.fromfile('b.out','<f4').reshape(2,len(AP),3).astype(float); I,Dd=R[0],R[1]; pr=I[nv:nv+len(PP)]; I2=I[nv+len(PP):]; I=I[:nv];Dd=Dd[:nv]; I[two]=(I[two]+I2)/2
        # تنعيم خفيف
        t=np.vstack([q['t']+o_ for q,o_ in zip(s.L,np.r_[0,np.cumsum([len(q['p']) for q in s.L])[:-1]])]); key=np.round(np.hstack([P*400,Nn*4])).astype(np.int64); _,w=np.unique(key,axis=0,return_inverse=True); w=w.ravel(); nw=w.max()+1
        ed=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); ea,eb=w[ed[:,0]],w[ed[:,1]]
        for arr in(I,Dd):
            v=np.zeros((nw,3));c=np.bincount(w,minlength=nw)[:,None]; np.add.at(v,w,arr); v/=c
            for _ in range(1): s_=np.zeros_like(v);n_=np.zeros(nw); np.add.at(s_,ea,v[eb]);np.add.at(s_,eb,v[ea]);np.add.at(n_,ea,1);np.add.at(n_,eb,1); v=v*.5+.5*s_/np.maximum(n_,1)[:,None]
            arr[:]=v[w]
        lum=I@[.3,.6,.1]; fl=(np.abs(P[:,1])<.02)&(Nn[:,1]>.9)&(np.abs(P[:,0])<5.5)&(np.abs(P[:,2])<4); ex=expo or target/np.median(lum[fl]); I*=ex;pr*=ex; mx=float(np.percentile(I.max(1),99.7)); mx=min(max(mx,1.5),12)
        dl=np.linalg.norm(Dd,axis=1); L_=lum+1e-6; dn=Dd/(dl[:,None]+1e-9); k=np.clip(dl/L_,0,1); dv=dn*k[:,None]
        for q in s.L: cnt[q['m']['name'][:34]]+=len(q['p'])
        print(cnt.most_common(14)); print('verts',nv,'tris',len(t),'exp %.2f max %.2f'%(ex,mx),end=' ')
        # تجميع حسب الخامة
        D={};o=0
        for q in s.L: D.setdefault((q['g'] or '',q['m']['name']),[]).append((q,o)); o+=len(q['p'])
        V=[];Ix=[];dr=[];vo=0;io=0;mats=[];mk={}
        for (g,mn),qs in sorted(D.items()):
            m=qs[0][0]['m']; pv=np.array(s.meta['grp'][g]['p']) if g else 0; vs=vo;st=io
            for q,o in qs:
                n=len(q['p']); sl=slice(o,o+n); p=q['p']-pv; u=q['u']; V.append((p,q['n'],u,I[sl],dv[sl])); Ix.append(q['t']+vo-vs); vo+=n; io+=q['t'].size
            if mn not in mk: mk[mn]=len(mats); mats.append({a:b for a,b in dict(d=s.tx(m['d'],m['size'],'d',m['alpha']),n=s.tx(m['nm'],m['size']//(1 if m['size']<=512 else 1),'n'),r=s.tx(m['r'],min(m['size'],512),'r'),c=[round(x,4) for x in m['c']],ro=round(m['rough'],3),me=m['metal'],a={'OPAQUE':0,'MASK':1,'BLEND':2}[m['alpha']],two=int(m['two']),em=m['em'],ns=m['ns'],b=m.get('b',1)).items() if b not in(None,0,[1,1,1]) or a=='c'})
            k_=len(qs); VV=V[-k_:]; II=Ix[-k_:]; del V[-k_:]; del Ix[-k_:]; cat=[np.vstack([v[j] for v in VV]) for j in range(5)]; ii=np.vstack(II)
            ky=np.round(np.hstack([cat[0]*2000,cat[1]*20,cat[2]*2000])).astype(np.int64); _,fi,iv=np.unique(ky,axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); ii=iv[ii]; ii=ii[(ii[:,0]!=ii[:,1])&(ii[:,1]!=ii[:,2])&(ii[:,0]!=ii[:,2])]; or_=np.full(len(fi),-1); un,fst=np.unique(ii.ravel(),return_index=True); od=un[np.argsort(fst)]; or_[od]=np.arange(len(od)); ii=or_[ii]; fi=fi[od]; V.append(tuple(c[fi] for c in cat)); Ix.append(ii); vo=vs+len(fi); io=st+ii.size
            dr.append([g,mk[mn],vs,vo-vs,st,io-st])
        p=np.vstack([v[0] for v in V]);n=np.vstack([v[1] for v in V]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;u=np.vstack([v[2] for v in V]);i=np.vstack([v[3] for v in V]);d=np.vstack([v[4] for v in V]); uw=np.abs(u).max()+.001
        lo,hi=p.min(0),p.max(0); q16=np.round((p-lo)/(hi-lo)*65535)
        b=b''.join([np.hstack([q16,np.zeros((len(p),1))]).astype('<u2').tobytes(),np.hstack([np.round(n*127),np.zeros((len(p),1))]).astype('i1').tobytes(),u.astype('<f4').tobytes(),np.hstack([np.round(np.sqrt(np.clip(i/mx,0,1))*255),np.full((len(p),1),255)]).astype('u1').tobytes(),np.hstack([np.round(d*127),np.zeros((len(p),1))]).astype('i1').tobytes(),np.vstack([x for x in Ix]).astype('<u4').tobytes()])
        jp=np.round(np.sqrt(np.clip(pr/mx,0,1))*255).astype('u1'); h=dict(nv=len(p),ni=io,lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),mx=mx,mats=mats,dr=dr,pg=[len(gx),len(gz),2],meta=s.meta,env=s.env,ery=s.ery,exp=ex,sun=[float(x) for x in s.sun[:3]]); hj=json.dumps(h,ensure_ascii=False,separators=(',',':')).encode(); hj+=b' '*(-len(hj)%4)
        z=gzip.compress(np.array([len(hj)],'<u4').tobytes()+hj+b+jp.tobytes(),9); open(OUT+s.key+'.bin','wb').write(z); tx=sum(os.path.getsize(OUT+f) for m in mats for f in {m.get('d'),m.get('n'),m.get('r')} if f); print('out %dk v'%(len(p)//1000),'file %dKB tex %dKB draws %d'%(len(z)//1024,tx//1024,len(dr)))
    def tx(s,p,size,k,alpha=None):
        if not p: return None
        nm=hashlib.md5(f'{p}{size}{k}{os.path.getmtime(p)}'.encode()).hexdigest()[:10]+'.webp'
        if not os.path.exists(OUT+nm):
            im=Image.open(p); im=im.convert('RGBA' if alpha in('MASK','BLEND') and im.mode in('RGBA','LA','P') else 'RGB'); f=size/max(im.size)
            if f<1: im=im.resize((max(1,round(im.width*f)),max(1,round(im.height*f))),Image.LANCZOS)
            im.save(OUT+nm,quality={'d':80,'n':78,'r':66}[k],method=5)
        return nm
def art(name,w,h,f,ss=1):
    p='art/'+name+'.png'; os.makedirs('art',exist_ok=True); im=Image.new('RGB',(w,h)); f(im,ImageDraw.Draw(im)); 
    old=None
    im.save(p+'.tmp','PNG'); b=open(p+'.tmp','rb').read()
    if not os.path.exists(p) or open(p,'rb').read()!=b: os.replace(p+'.tmp',p)
    return os.path.abspath(p)
def texarr(a,size=None):
    q=ph.texture(a)['d']; im=Image.open(q).convert('RGB'); return im.resize(size) if size else im
def envjpg(a,name,w=2048,ery=0,q=80):
    im=Image.open(ph.hdri(a)[1]).convert('RGB').resize((w,w//2),Image.LANCZOS); im.save(OUT+name+'.webp',quality=q,method=5)
