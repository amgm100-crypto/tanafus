import json,subprocess
V=[f"S.setChar({i});await S.human.ready;S.me.children.slice().forEach(c=>c.c&&c!==S.human&&S.me.remove(c));S.disc.material.opacity=0;S.me.position.set(-.4,0,1.3);S.me.rotation.y=.35;go(12);const c=S.camera;S.camera=()=>{{S.cam.fov=26;S.cam.updateProjectionMatrix();S.cam.position.set(.25,1.62,3.0);S.cam.lookAt(-.38,1.44,1.3);S.human.visible=true}};S.tick(.001);S.renderer.render(S.scene,S.cam)" for i in range(4)]
subprocess.run(['python3','shot.py','r6',json.dumps(V),'720x900'])
from PIL import Image
for i in range(4): Image.open(f'o{i}.jpg').resize((192,240),Image.LANCZOS).save(f'/home/claude/tanafus/docs/escape/as/ch{i}.webp',quality=84)
