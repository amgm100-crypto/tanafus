
R("vg.visible=show;if(!show)return;","vg.visible=show;if(!show)return;vg.scale.setScalar(VS);")
R("function drawVM(","const VS=.84;function drawVM(")
R("lerp(.05+.12*asp,0,adsK)","lerp(.045+.12*asp,0,adsK)")
R("lerp(-.2,-(w.sy||.1)-.012,adsK)","lerp(-.185,-(w.sy||.1)*VS-.010,adsK)")

R("TN='#5e5a4a',TN2='#4d4a3d'","TN='#9a8762',TN2='#85744f'")
R("'#3d3b31',.002","'#5f5339',.002")
R("uniform sampler2D t,b,b2;uniform float T;","uniform sampler2D t,b,b2;uniform float T,E;")
R("vec3 c=texture2D(t,vUv).rgb+","vec3 c=E*texture2D(t,vUv).rgb+")
R("let pr=1;function size()","PC.uniforms.E={value:1};let pr=1;function size()")
R("PC.uniforms.T.value+=dt;","PC.uniforms.T.value+=dt;{/* العين تتكيف داخل البيوت */const p=state!='menu'&&view.hideE&&(view.hideE.pr||probe(view.hideE)),l=p?p[0]*.3+p[1]*.6+p[2]*.1:.4;PC.uniforms.E.value=lerp(PC.uniforms.E.value,1+.85*(1-ss(.10,.33,l)),min(1,dt*2.2))}")
