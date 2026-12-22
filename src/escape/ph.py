import json,os,urllib.request,numpy as np
from concurrent.futures import ThreadPoolExecutor
C='/home/claude/src3d/cache/'; UA={'User-Agent':'tanafus-game/1.0'}
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p): return p
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for i in range(4):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read(); open(p,'wb').write(d); return p
        except Exception as e: err=e
    raise err
def files(a): return json.load(open(get('https://api.polyhaven.com/files/'+a,C+a+'/files.json')))
def model(a):
    f=files(a)['gltf']['1k']['gltf']; get(f['url'],C+a+'/m.gltf')
    for k,x in f['include'].items(): get(x['url'],C+a+'/'+k)
    return C+a+'/'
def texture(a,res='1k'):
    f=files(a); o={}
    for k,n in(('Diffuse','d'),('nor_gl','n'),('arm','r')): 
        if k in f: o[n]=get(f[k][res]['jpg']['url'],C+a+f'/{n}.jpg')
    return o
def hdri(a): f=files(a); return get(f['hdri']['1k']['hdr']['url'],C+a+'/e.hdr'),get(f['tonemapped']['url'],C+a+'/t.jpg')
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)}; NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def load(a):
    d=model(a); j=json.load(open(d+'m.gltf')); B=[open(d+b['uri'],'rb').read() for b in j['buffers']]
    def acc(i):
        x=j['accessors'][i]; v=j['bufferViews'][x['bufferView']]; t,s=CT[x['componentType']]; n=NC[x['type']]; o=v.get('byteOffset',0)+x.get('byteOffset',0); st=v.get('byteStride',s*n); b=B[v['buffer']]
        if st==s*n: r=np.frombuffer(b,t,x['count']*n,o).reshape(-1,n)
        else: r=np.stack([np.frombuffer(b,t,n,o+k*st) for k in range(x['count'])])
        return r
    def M(n):
        if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
        m=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); m[:3,:3]=R*np.array(n.get('scale',[1,1,1])); m[:3,3]=n.get('translation',[0,0,0]); return m
    out=[]
    def rec(i,W):
        n=j['nodes'][i]; W=W@M(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                q=acc(p['attributes']['POSITION']).astype(float); P=q@W[:3,:3].T+W[:3,3]; nn=acc(p['attributes']['NORMAL']).astype(float)@np.linalg.inv(W[:3,:3]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
                uv=acc(p['attributes']['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in p['attributes'] else np.zeros((len(P),2)); ix=acc(p['indices']).reshape(-1,3).astype(np.int64) if 'indices' in p else np.arange(len(P)).reshape(-1,3)
                m=j['materials'][p['material']] if 'material' in p else {}; pb=m.get('pbrMetallicRoughness',{}); T=lambda t:d+j['images'][j['textures'][t['index']]['source']]['uri'] if t else None
                out.append(dict(node=n.get('name',''),p=P,n=nn,u=uv,t=ix,mat=dict(name=a+'.'+m.get('name',''),d=T(pb.get('baseColorTexture')),r=T(pb.get('metallicRoughnessTexture')),nm=T(m.get('normalTexture')),c=pb.get('baseColorFactor',[1,1,1,1])[:3],rough=pb.get('roughnessFactor',1),metal=pb.get('metallicFactor',1),alpha=m.get('alphaMode','OPAQUE'),two=m.get('doubleSided',False),em=m.get('emissiveFactor',[0,0,0]),ext=list(m.get('extensions',{})))))
        for c in n.get('children',[]): rec(c,W)
    for r in j['scenes'][j.get('scene',0)]['nodes']: rec(r,np.eye(4))
    return out
if __name__=='__main__':
    import sys
    with ThreadPoolExecutor(8) as e: list(e.map(model,sys.argv[1:]))
    for a in sys.argv[1:]:
        L=load(a); P=np.vstack([m['p'] for m in L]); print(a,P.min(0).round(2),P.max(0).round(2),[(m['node'][:26],len(m['t']),m['mat']['alpha'][:2],m['mat']['ext']) for m in L][:9])
