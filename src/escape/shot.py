import asyncio,sys,json,base64,functools,http.server,threading,re
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
P=8800+int(sys.argv[1][1:]); srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(H,directory='/home/claude/tanafus/docs')); threading.Thread(target=srv.serve_forever,daemon=True).start()
src=open('/home/claude/tanafus/docs/index.html').read(); rooms=src[src.index('const ER_ROOMS = ['):src.index('const ER_ITEMS')]
HT=f"<body style='margin:0'><div id=s style='position:fixed;inset:0'></div><script src='escape/three-r160.js'></script><script src='escape/er3d.js'></script><script>{rooms}</script>"
async def main():
    k=sys.argv[1]; V=json.loads(sys.argv[2]); W,Hh=map(int,(sys.argv[3] if len(sys.argv)>3 else '1280x720').split('x'))
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); pg=await b.new_page(viewport={'width':W,'height':Hh}); pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print(m.text[:700]) if m.type=='error' else None)
        await pg.route('**/t.html',lambda r:r.fulfill(body=HT,content_type='text/html; charset=utf-8')); await pg.goto(f'http://127.0.0.1:{P}/t.html')
        await pg.evaluate(f"async()=>{{const i={int(k[1:])-1};window.S=new ErReal(document.getElementById('s'),i,ER_ROOMS[i],{{loop:false,color:'#0071E3'}});await S.ready;window.go=(n,dt=.033)=>{{const r=S.renderer.render;S.renderer.render=()=>0;for(let i=0;i<n;i++)S.tick(dt);S.renderer.render=r;S.tick(.001)}}}}")
        for i,v in enumerate(V):
            r=await pg.evaluate("async()=>{"+v+"}"); 
            if r is not None: print(i,json.dumps(r,ensure_ascii=False)[:500])
            await pg.evaluate("()=>{S.tick(.001)}"); u=await pg.evaluate("()=>{S.renderer.render(S.scene,S.cam);return S.renderer.domElement.toDataURL('image/jpeg',.92)}"); open(f'o{i}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        print(await pg.evaluate("()=>[S.renderer.info.render.calls,S.renderer.info.render.triangles]")); await b.close()
    from PIL import Image
    I=[Image.open(f'o{i}.jpg') for i in range(len(V))]; c=2 if W>Hh else min(4,len(I)); w,h=(960,int(960*Hh/W)) if c==2 else (460,int(460*Hh/W)); o=Image.new('RGB',(w*c,h*-(-len(I)//c))); [o.paste(i.resize((w,h)),(j%c*w,j//c*h)) for j,i in enumerate(I)]; o.save('out.jpg',quality=90)
asyncio.run(main())
