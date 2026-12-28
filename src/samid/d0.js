const PB_={ready:false,ch:[],cl:[]};let loadHook=null;const view0={t:0,palms(){}};
/* ===== تحميل الصور والمجسمات ===== */
const ASSET='as/',texL=new T.TextureLoader();
function mapTex(f,c){const t=texL.load(ASSET+f,()=>{loadN++;prog()},undefined,()=>{loadN++;prog()});loadT++;t.flipY=true;t.anisotropy=4;if(c)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
let loadN=0,loadT=2,FPA=null;const prog=()=>{const b=$('go');if(PB_.ready&&loadN>=loadT){b.disabled=false;b.textContent='ابدأ';NET.role&&lobby()}else{b.disabled=true;b.textContent='نجهّز '+ar(min(99,Math.round(loadN/loadT*100)))+'٪'}};
/* ===== الإضاءة والسماء ===== */
const SUN=new T.Vector3(-.74,.40,-.42).normalize(),V3=v=>`vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;
let HQ=store.get('gq',1);
const rd=new T.WebGLRenderer({canvas:$('c'),antialias:!TOUCH||!HQ,powerPreference:'high-performance'});
rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=.92;rd.shadowMap.type=T.PCFSoftShadowMap;rd.autoClear=false;
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFv;\n#endif';T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFv=mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFv;uniform float fogNear;uniform float fogFar;\n#endif';
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 {float d=length(vFv);vec3 w=normalize((vec4(vFv,0.)*viewMatrix).xyz);float s=pow(max(dot(w,${V3(SUN)}),0.),3.);vec3 fc=mix(fogColor,vec3(1.12,.74,.46),s*.7);
 float f=1.-exp(-pow(d/fogFar,1.6));gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,f);}
#endif`;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.08,1400);loadHook=()=>{loadTiles();loadPeople().catch(e=>{console.error(e);PB_.ready=false;$('go').textContent='تعذّر التحميل، حدّث الصفحة'})};scene.fog=new T.Fog('#a59c93',1,640);
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const FSV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(m,t){quad.material=m;rd.setRenderTarget(t);rd.render(qs,qc)}
const skyRT=new T.WebGLRenderTarget(2048,1024,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping});
pass(new T.ShaderMaterial({vertexShader:FSV,fragmentShader:`varying vec2 vUv;${NOISE}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){float th=(vUv.x-.5)*6.28318,ph=(vUv.y-.5)*3.14159;vec3 d=vec3(cos(ph)*cos(th),sin(ph),cos(ph)*sin(th)),S=${V3(SUN)};
 float s=max(dot(d,S),0.),y=max(d.y,0.);
 vec3 hz=mix(vec3(.50,.52,.56),vec3(1.25,.86,.52),pow(s,2.6)),zen=mix(vec3(.075,.17,.40),vec3(.15,.25,.46),s);
 vec3 c=mix(hz,zen,1.-exp(-y*4.));
 vec2 p=d.xz/(y+.16)*1.15;float w=fb(p*.8+3.),n=fb(p+w*1.7),n2=fb(p+S.xz*.22+w*1.7);float cv=smoothstep(.50,.86,n)*.62;
 float lit=clamp((n-n2)*5.+.35,0.,1.);vec3 cl=mix(vec3(.38,.40,.48),mix(vec3(.88,.84,.82),vec3(2.1,1.45,.9),pow(s,1.5)),lit);
 c=mix(c,cl,cv*smoothstep(.0,.13,d.y)*.93);
 c+=vec3(1.5,1.,.6)*pow(s,24.)*.5+vec3(34.,25.,15.)*smoothstep(.99955,.99982,s)*(1.-cv*.6);
 if(d.y<0.)c=mix(hz*.8,vec3(.30,.22,.15),min(1.,-d.y*5.));gl_FragColor=vec4(c,1.);}`}),skyRT);
skyRT.texture.mapping=T.EquirectangularReflectionMapping;
const pm=new T.PMREMGenerator(rd),env=pm.fromEquirectangular(skyRT.texture).texture;scene.environment=env;rd.setRenderTarget(null);
const EQ='vec2 eq(vec3 d){return vec2(atan(d.z,d.x)*.1591549+.5,asin(clamp(d.y,-1.,1.))*.3183099+.5);}';
const sky=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:skyRT.texture}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;varying vec3 d;${EQ}void main(){gl_FragColor=vec4(texture2D(t,eq(normalize(d))).rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.renderOrder=-5;sky.frustumCulled=false;scene.add(sky);
const sun=new T.DirectionalLight('#ffd2a0',4.1);sun.castShadow=true;{const s=sun.shadow;s.mapSize.set(2048,2048);Object.assign(s.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:260});s.bias=-.0006;s.normalBias=.05}scene.add(sun,sun.target,new T.HemisphereLight('#b9cdec','#a9835c',.95));

/* خامة العالم: صور سطح (إضاءة + ميلان) في مصفوفة: 0 رمل، 1 طين، 2 صخر، 3 خشب، 4 حصى، 5 معدن، 6 نسيج */
const TS=HQ&&!TOUCH?1024:512,TA=new T.DataArrayTexture(new Uint8Array(TS*TS*4*7).fill(128),TS,TS,7);TA.format=T.RGBAFormat;TA.wrapS=TA.wrapT=T.RepeatWrapping;TA.minFilter=T.LinearMipmapLinearFilter;TA.magFilter=T.LinearFilter;TA.generateMipmaps=true;TA.anisotropy=HQ?6:2;TA.needsUpdate=true;
function loadTiles(){for(let i=0;i<7;i++){loadT++;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,TS,TS);TA.image.data.set(x.getImageData(0,0,TS,TS).data,TS*TS*4*i);TA.needsUpdate=true;loadN++;prog()};im.onerror=()=>{loadN++;prog()};im.src='as/t'+(i==6?3:i)+(TS>600?'.webp':'_s.webp')}}
function detail(m,k=1){m.customProgramCacheKey=()=>'dt'+k;m.onBeforeCompile=s=>{s.uniforms.tA={value:TA};const ter=k>1;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;'+(ter?'attribute vec3 aS;varying vec3 vS;':'attribute float aL;varying float vL;')).replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vWn=mat3(instanceMatrix)*normal;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normal;\n#endif\n'+(ter?'vS=aS;':'vL=aL;'));
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWp;varying vec3 vWn;precision highp sampler2DArray;uniform sampler2DArray tA;vec3 gT;${ter?'varying vec3 vS;':'varying float vL;'}${NOISE}
 vec3 smp(vec2 u,float l){vec3 a=texture(tA,vec3(u,l)).rgb,b=texture(tA,vec3(u.yx*.31+.37,l)).rgb;return vec3(a.r*.62+b.r*.38,mix(a.gb,b.gb,.3));}`).replace('#include <color_fragment>',ter?`#include <color_fragment>
 {vec2 q=vWp.xz;float mac=vn2(q*.09)*.5+vn2(q*.37)*.5;vec3 a=smp(q*.3,0.);if(vS.x>.02)a=mix(a,smp(abs(vWn.y)>.72?q*.16:(abs(vWn.x)>abs(vWn.z)?vWp.zy:vWp.xy)*.16,2.),clamp(vS.x*1.5-.25*(1.-a.r)*2.,0.,1.));if(vS.y>.02)a=mix(a,smp(q*.34,4.),vS.y);
 diffuseColor.rgb*=(a.r*2.)*(.84+.32*mac);vec2 g=a.gb*2.-1.;gT=vec3(g.x,0.,g.y);}`:`#include <color_fragment>
 {vec3 an=abs(vWn);float l=floor(vL+.5);vec2 u;vec3 X,Y;if(an.y>.6){u=vWp.xz;X=vec3(1,0,0);Y=vec3(0,0,1);}else if(an.x>an.z){u=vWp.zy;X=vec3(0,0,1);Y=vec3(0,1,0);}else{u=vWp.xy;X=vec3(1,0,0);Y=vec3(0,1,0);}
 float sc=l<1.5?.36:l<2.5?.24:l<3.5?.85:l<4.5?.34:l<5.5?.42:2.2;if(l==3.&&an.y<.6)u=u.yx;vec3 a=smp(u*sc,l);float mac=vn2(u*.33+vWp.y*.1)*.6+vn2(u*1.1)*.4;diffuseColor.rgb*=(a.r*2.)*(.82+.36*mac);vec2 g=a.gb*2.-1.;gT=X*g.x+Y*g.y;}`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gT,0.)).xyz*'+(ter?'.95':'.85')+'*(1.-smoothstep(40.,150.,length(vViewPosition))*.75));')};return m}
{const c=new T.Color(),sand=new T.Color('#cfa877'),gh=new T.Color('#c8945c'),farm=new T.Color('#77704a'),soil=new T.Color('#b39a78'),rock=new T.Color('#c4ab80'),grav=new T.Color('#a8957c'),salt=new T.Color('#e4ddd0'),farmP=PT('farm');
 const mk=(n,cell,hf,skip)=>{const half=n*cell/2,g=new T.BufferGeometry(),P=[],C=[],S=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=i*cell-half,z=j*cell-half,h=hf(x,z),e=skip?14:3,sl=hypot(hf(x+e,z)-hf(x-e,z),hf(x,z+e)-hf(x,z-e))/e/2;P.push(x,h,z);
   const w=abs(z-wadiZ(x)),wd=(1-ss(14,30,w))*(hypot(x,z)<420?1:.6),ea=EAST(x,z),l=hypot(x-LAKE.x,z-LAKE.z),sa=(1-ss(LAKE.r-6,LAKE.r+20,l+fbm(x*.08,z*.08)*14))*ss(10,24,l+0),tw=1-ss(70,125,hypot(x-0,(z-8)*1.1));
   c.copy(sand).lerp(gh,clamp(WEST(x,z)+SOUTH(x,z)*.8,0,1)*.75).lerp(soil,tw*.7).lerp(farm,clamp(1.3-hypot(x-farmP.x,z-farmP.z)/60,0,1)*.8*clamp(fbm(x*.07,z*.07)*1.7-.2,0,1)).lerp(grav,wd*.8).lerp(rock,ea*.8).lerp(salt,sa);const rk=clamp(ea*(.35+clamp((sl-.18)*3,0,1))+clamp((sl-.75)*3,0,1)*ea,0,1),gr=clamp(wd+tw*.55+(1-ea)*0+clamp(fbm(x*.025+3,z*.025)-.6,0,.3)*1.5,0,1)*(1-sa);if(l<LAKE.r-4)c.multiplyScalar(.8);C.push(c.r,c.g,c.b);S.push(rk,gr,0);
   if(i<n&&j<n&&!(skip&&skip(x+cell/2,z+cell/2))){const o=j*(n+1)+i;I.push(o,o+n+2,o+1,o,o+n+1,o+n+2)}}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aS',new T.Float32BufferAttribute(S,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,terM);m.receiveShadow=true;scene.add(m)};
 const terM=detail(new T.MeshStandardMaterial({vertexColors:true,roughness:.96,envMapIntensity:.7}),2);mk(N,CELL,hAt);mk(96,28,(x,z)=>rawH(x,z)-(max(abs(x),abs(z))<350?3:0),(x,z)=>max(abs(x),abs(z))<310)}
{const m=new T.Mesh(world.build(),detail(new T.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.7})));m.castShadow=m.receiveShadow=true;scene.add(m);const gm=new T.MeshBasicMaterial({vertexColors:true});gm.color.setScalar(3);scene.add(new T.Mesh(glow.build(),gm))}
const std=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.7,...o});
const inst=(g,m,n,sh=1)=>{const q=new T.InstancedMesh(g,m,n);q.castShadow=!!sh;q.receiveShadow=!!sh;q.frustumCulled=false;scene.add(q);return q};
{const g=new T.IcosahedronGeometry(1,HQ?3:2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.72+fbm(X*1.7+9,Y*1.9+Z*1.3+5)*.5+(floor((Y+1)*4)%2)*.05;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.8,p.getZ(i)*k)}g.computeVertexNormals();const ge=new Geo();ge.L=2;const q=inst(ge.add(g,'#c0a67c').build(),detail(std({roughness:.95,envMapIntensity:.7})),rocks.length);rocks.forEach(([x,y,z,s,a],i)=>q.setMatrixAt(i,_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(a*.1,a,0)),new T.Vector3(s,s*.85,s))))}
/* النخيل والغضا */
{const g=new Geo();g.L=3;for(let i=0;i<9;i++)g.cyl(sin(i*.3)*.12,.35+i*.74,0,.185-i*.004,.78,'#7d6952',0,0,10,.18-i*.004);for(let i=0;i<34;i++){const y=.12+i*.195,x=sin(i*.079)*.12,R0=.185-i*.0009;for(let j=0;j<6;j++){const a=j*1.047+i*.52;g.box(x+cos(a)*R0,y,sin(a)*R0,.045,.13,.13,(i+j)%3?'#8a755b':'#756049',0,-a,-.32)}}
 const pmT=detail(std({roughness:.95})),q=inst(g.build(),pmT,palms.length),g9=new Geo();g9.L=3;for(let i=0;i<5;i++)g9.cyl(sin(i*.5)*.12,.6+i*1.33,0,.19-i*.006,1.4,'#7d6952',0,0,6,.185-i*.006);const q9=inst(g9.build(),pmT,palms.length,0);
 const f=new T.BufferGeometry(),P=[],Nn=[],Uu=[],I=[];for(let i=0;i<30;i++){const a=i*2.399,ring=i/30,up=1.25-ring*1.75,L=3.1+hash(i,2)*.6,seg=6;let x=.1,y=6.72-ring*.25,t=up;const wd=.52,b=P.length/3,ca=cos(a),sa=sin(a);for(let k=0;k<=seg;k++){for(const v of[-1,0,1]){const w=v*wd,h=y-abs(v)*.16*(1-k/seg*.4);P.push(x*ca-w*sa,h,x*sa+w*ca);Nn.push(ca*-sin(t)*.4+(-sa)*v*.35,.9,sa*-sin(t)*.4+ca*v*.35);Uu.push(k/seg,.5+v*.5)}x+=cos(t)*L/seg;y+=sin(t)*L/seg;t-=.13+.34*k/seg+(1-ring)*.05;if(k<seg)for(const c of[0,1]){const o=b+k*3+c;I.push(o,o+3,o+1,o+1,o+3,o+4)}}}
 f.setAttribute('position',new T.Float32BufferAttribute(P,3));f.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));f.setAttribute('uv',new T.Float32BufferAttribute(Uu,2));f.setIndex(I);const fm=mapTex('frond.webp',1),mt=new T.MeshStandardMaterial({map:fm,alphaTest:.4,side:T.DoubleSide,roughness:.75,envMapIntensity:.9});mt.color.setScalar(1.35);const q2=inst(f,mt,palms.length);q2.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:fm,alphaTest:.4,side:T.DoubleSide});
 const f8=f.clone();{const I8=[];for(let i=0;i<30;i+=1.6){const b=floor(i)*21;for(let k=0;k<6;k+=2)for(const c of[0,1]){const o=b+k*3+c;I8.push(o,o+6,o+1,o+1,o+6,o+7)}}f8.setIndex(I8)}const q8=inst(f8,mt,palms.length,0);const d=new Geo();for(let i=0;i<4;i++){const a=i*1.6+.5;for(let j=0;j<10;j++)d.add(new T.SphereGeometry(.075,5,4),j%2?'#6b3317':'#87471d',cos(a)*(.38+hash(i,j)*.12),6.35-hash(j,i)*.55,sin(a)*(.38+hash(j,i+5)*.12))}const q3=inst(d.build(),std(),palms.length);
 const PM=palms.map(([x,y,z,s,a])=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(.04*sin(a*3),a,.05*cos(a*5))),new T.Vector3(s,s,s)));
 /* القريب مفصّل وله ظل، والبعيد مبسّط */
 view0.palms=()=>{let a=0,b=0;const X=cam.position.x,Z=cam.position.z,L=HQ?(TOUCH?42:62):24;palms.forEach((p,i)=>{const d=hypot(p[0]-X,p[2]-Z);if(d<L){q.setMatrixAt(a,PM[i]);q2.setMatrixAt(a,PM[i]);q3.setMatrixAt(a++,PM[i])}else{q9.setMatrixAt(b,PM[i]);q8.setMatrixAt(b++,PM[i])}});for(const m of[q,q2,q3]){m.count=a;m.visible=a>0;m.instanceMatrix.needsUpdate=true}for(const m of[q9,q8]){m.count=b;m.visible=b>0;m.instanceMatrix.needsUpdate=true}};
 const sg=new T.BufferGeometry(),p2=[],n2=[],u2=[],i2=[];for(let k=0;k<4;k++){const a=k*PI/4,c=cos(a),s=sin(a),b=p2.length/3;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){p2.push((u-.5)*2.5*c,v*2-.05,(u-.5)*2.5*s);n2.push((u-.5)*c*.8,.8,(u-.5)*s*.8);u2.push(u,v)}i2.push(b,b+1,b+2,b,b+2,b+3)}sg.setAttribute('position',new T.Float32BufferAttribute(p2,3));sg.setAttribute('normal',new T.Float32BufferAttribute(n2,3));sg.setAttribute('uv',new T.Float32BufferAttribute(u2,2));sg.setIndex(i2);const st=mapTex('shrub.webp',1),sm=new T.MeshStandardMaterial({map:st,alphaTest:.35,side:T.DoubleSide,roughness:.9,envMapIntensity:.8});sm.color.setRGB(1.5,1.3,1.02);const q4=inst(sg,sm,shrubs.length);q4.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:st,alphaTest:.35,side:T.DoubleSide});shrubs.forEach(([x,y,z,s,a],i)=>q4.setMatrixAt(i,_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(0,a,0)),new T.Vector3(s,s*(.75+hash(i,1)*.5),s))))}
/* البحر */
const sea=new T.Mesh(new T.CircleGeometry(LAKE.r+22,48).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,uniforms:{t:{value:skyRT.texture},T:{value:0}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`uniform sampler2D t;uniform float T;varying vec3 w;${EQ}${NOISE}
void main(){vec3 v=w-cameraPosition;float d=length(v);v/=d;vec2 g=vec2(0.);float a=.022;vec2 k=vec2(.25,.12);for(int i=0;i<7;i++){float p=dot(w.xz,k)+T*sqrt(length(k)*9.8)*.55+float(i);g+=k*cos(p)*a/length(k)*.9;k=mat2(1.18,1.05,-1.05,1.18)*k;a*=.86;}
 g*=1./(1.+d*.006);g+=(vec2(vn2(w.xz*2.+T),vn2(w.xz*2.-T+9.))-.5)*.16/(1.+d*.02);vec3 n=normalize(vec3(-g.x,1.,-g.y)),r=reflect(v,n);r.y=abs(r.y)+.015;
 float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);vec3 c=mix(vec3(.10,.115,.105),min(texture2D(t,eq(normalize(r))).rgb,vec3(9.)),f);
 float R0=length(w.xz);float fo=1.-exp(-pow(d/900.,1.6));float s=pow(max(dot(v,${V3(SUN)}),0.),3.);c=mix(c,mix(vec3(.38,.36,.34),vec3(1.12,.74,.46),s*.7),fo*.8);
 gl_FragColor=vec4(c,.8);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sea.position.set(LAKE.x,1.02,LAKE.z);scene.add(sea);
/* شاشة الساعة ونافورتها */
const LED=(()=>{const P=PT('clock'),c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t});m.color.setScalar(2.6);
 for(let i=0;i<4;i++){const q=new T.Mesh(new T.PlaneGeometry(3.3,1.65),m),a=i*PI/2;q.position.set(P.led[0]+sin(a)*1.77,P.led[1],P.led[2]+cos(a)*1.77);q.rotation.y=a;scene.add(q)}
 const SEG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];const dig=(n,X)=>{const w=44,h=84,Y=22,k=11,S={a:[X+k,Y,w-2*k,k],d:[X+k,Y+h-k,w-2*k,k],g:[X+k,Y+h/2-k/2,w-2*k,k],f:[X,Y+k*.6,k,h/2-k],b:[X+w-k,Y+k*.6,k,h/2-k],e:[X,Y+h/2+k*.5,k,h/2-k],c:[X+w-k,Y+h/2+k*.5,k,h/2-k]};for(const s in S){x.fillStyle=SEG[n].includes(s)?'#ff2a1c':'#24100e';x.fillRect(...S[s])}};
 let last='';return()=>{const d=new Date(Date.now()+108e5),s=d.getUTCSeconds(),dt=s%12>=8,a=dt?d.getUTCDate():d.getUTCHours()%12||12,b=dt?d.getUTCMonth()+1:d.getUTCMinutes(),k=a+'/'+b+dt+s%2;if(k===last)return;last=k;x.fillStyle='#0b0606';x.fillRect(0,0,256,128);const p=v=>[floor(v/10),v%10];const[A,B]=p(a),[C,D]=p(b);dig(A,14);dig(B,68);dig(C,144);dig(D,198);x.fillStyle='#ff2a1c';if(dt)x.fillRect(119,60,18,9);else if(s%2){x.fillRect(123,44,10,10);x.fillRect(123,76,10,10)}t.needsUpdate=true}})();
{const P=PT('clock'),w=new T.Mesh(new T.CircleGeometry(7.1,40).rotateX(-PI/2),sea.material);w.position.set(P.x,P.y+.5,P.z);scene.add(w);const n=HQ?900:420,g=new T.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(i%16)/16*2*PI;a[i*3+1]=R();a[i*3+2]=R()}g.setAttribute('position',new T.BufferAttribute(a,3));
 const j=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{T:sea.material.uniforms.T,c:{value:new T.Vector3(P.x,P.y+.5,P.z)}},vertexShader:'uniform float T;uniform vec3 c;varying float a;void main(){float k=fract(T*.72+position.y),q=position.z;float r=6.1-k*3.;vec3 p=c+vec3(cos(position.x)*r+(q-.5)*.22*(1.+k),3.9*k*4.*(1.-k)*.8+q*.12,sin(position.x)*r+(fract(q*7.)-.5)*.22*(1.+k));a=.75-k*.45;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(95./-v.z*(.6+q*.8),1.,16.);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(1.15,1.18,1.2),a*(1.-d*1.8));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));j.frustumCulled=false;j.renderOrder=2;scene.add(j)}
/* جدار العاصفة */
const storm=new T.Mesh(new T.CylinderGeometry(1,1,150,72,1,true),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{T:{value:0},r:{value:1}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec2 u;varying vec3 w;uniform float T,r;${NOISE}
void main(){float a=u.x*6.28318*max(r,8.);float n=vn2(vec2(a*.05+T*.8,w.y*.07-T*.3))*.55+vn2(vec2(a*.17+T*2.,w.y*.2))*.3+vn2(vec2(a*.7+T*5.,w.y*.6))*.15;float d=length(w-cameraPosition);
 float al=(.34+n*.8)*smoothstep(75.,18.,w.y)*smoothstep(1.,14.,d);gl_FragColor=vec4(mix(vec3(.40,.25,.13),vec3(1.05,.70,.42),n),al*.86);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));storm.frustumCulled=false;storm.renderOrder=3;scene.add(storm);

/* ===== الأسلحة والروبوتات ===== */
/* أسلحة بقطاعات جانبية مشطوفة الحواف */
Geo.prototype.ex=function(pts,w,col,bv=.004,x=0){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),d=max(.002,w-bv*2),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2);g.rotateY(PI/2);return this.add(g,col,x)};
const PO='#2a2b2e',PO2='#3a3b3f',MT='#1d1e21',MT2='#55575c',TN='#5e5a4a',TN2='#4d4a3d';
const rail=(g,a,b,y)=>{g.box(0,y,-(a+b)/2,.021,.007,b-a,MT);for(let z=a+.006;z<b;z+=.0125)g.box(0,y+.005,-z,.022,.005,.0065,MT)};
const gunGeo={
 pistol(g){g.ex([[-.055,.012],[-.055,.05],[.145,.05],[.15,.044],[.15,.012]],.028,MT2,.003).ex([[-.05,-.012],[-.05,.014],[.148,.014],[.148,-.004],[.05,-.006],[.045,-.012]],.025,PO,.003).ex([[-.05,-.008],[.004,-.008],[-.012,-.115],[-.066,-.11],[-.052,-.04]],.03,PO,.007).ex([[-.068,-.108],[-.01,-.114],[-.012,-.124],[-.07,-.118]],.031,MT,.003);
  g.cyl(0,.033,-.152,.0075,.02,MT,PI/2,0,12).box(0,.056,-.135,.005,.011,.008,MT2).box(-.007,.056,.045,.006,.011,.009,MT).box(.007,.056,.045,.006,.011,.009,MT);for(let i=0;i<7;i++)g.box(0,.031,.02+i*.0045,.0295,.032,.0018,MT);g.ex([[.0,-.008],[.052,-.006],[.05,-.04],[.02,-.045],[.0,-.04],[.003,-.034],[.02,-.038],[.044,-.034],[.045,-.012],[.003,-.012]],.008,PO,.001).ex([[.018,-.01],[.028,-.01],[.024,-.03],[.018,-.03]],.006,MT,.001).box(.0145,.036,-.04,.001,.012,.035,MT)},
 smg(g){g.ex([[-.07,-.002],[-.07,.062],[.24,.062],[.26,.05],[.26,.012],[.2,-.002]],.042,PO2,.006).ex([[-.055,-.03],[.12,-.03],[.12,.0],[-.055,.0]],.034,PO,.004).ex([[-.045,-.02],[.006,-.02],[-.016,-.12],[-.07,-.115]],.033,PO,.008).ex([[.075,-.028],[.122,-.028],[.134,-.1],[.15,-.205],[.106,-.21],[.086,-.1]],.022,MT,.003).ex([[.255,.016],[.255,.052],[.32,.046],[.32,.02]],.036,PO,.005);
  g.cyl(0,.033,-.36,.0085,.12,MT,PI/2,0,14).cyl(0,.033,-.405,.0135,.05,MT2,PI/2,0,14);rail(g,-.05,.24,.066);g.ex([[-.07,.05],[-.07,.028],[-.23,.02],[-.23,.032]],.014,MT,.003).ex([[-.225,.058],[-.245,.056],[-.25,-.055],[-.23,-.055]],.032,PO,.005).box(0,.095,-.22,.004,.026,.007,MT2).cyl(0,.098,-.22,.013,.006,MT,PI/2,0,14,.013).box(0,.088,.02,.026,.03,.007,MT).box(.0215,.03,-.1,.002,.018,.06,MT);g.ex([[.0,-.03],[.07,-.03],[.066,-.062],[.02,-.066],[.0,-.06],[.004,-.054],[.02,-.058],[.06,-.055],[.062,-.036],[.004,-.036]],.009,PO,.001)},
 rifle(g){g.ex([[-.1,.002],[-.1,.07],[-.085,.078],[.27,.078],[.27,.022],[.2,.002]],.044,TN,.006).ex([[-.1,-.018],[-.1,.004],[.17,.004],[.168,-.05],[.075,-.052],[.07,-.03],[-.05,-.03]],.036,TN2,.005).ex([[-.045,-.024],[.008,-.024],[-.014,-.128],[-.07,-.124],[-.05,-.06]],.034,PO,.009).ex([[.085,-.046],[.15,-.046],[.157,-.11],[.18,-.2],[.12,-.216],[.096,-.12]],.024,PO,.004);for(let i=0;i<4;i++)g.ex([[.098+i*.004,-.09-i*.028],[.15+i*.008,-.082-i*.028],[.151+i*.008,-.087-i*.028],[.099+i*.004,-.095-i*.028]],.026,MT,.001);
  g.ex([[.27,.014],[.27,.072],[.58,.069],[.58,.02]],.046,PO2,.011);for(let i=0;i<7;i++)for(const s of[-1,1])g.box(s*.0225,.044,-.3-i*.038,.003,.017,.024,'#121315');rail(g,-.09,.575,.081);
  g.cyl(0,.044,-.67,.0088,.2,MT,PI/2,0,14).cyl(0,.044,-.79,.0135,.062,MT2,PI/2,0,14);for(let i=0;i<3;i++)g.box(0,.044,-.775-i*.014,.0285,.006,.006,'#0c0c0d');g.ex([[-.1,.058],[-.1,.022],[-.19,.014],[-.25,-.055],[-.335,-.066],[-.335,.072],[-.31,.079],[-.2,.066]],.034,TN2,.006).ex([[-.333,-.068],[-.347,-.064],[-.347,.07],[-.333,.074]],.036,PO,.004).ex([[-.3,.03],[-.22,.03],[-.24,-.02],[-.3,-.035]],.0365,'#3d3b31',.002);
  g.ex([[-.005,.088],[-.005,.1],[.075,.1],[.075,.088]],.03,MT,.003);for(const s of[-1,1])g.ex([[.02,.1],[.026,.156],[.06,.156],[.066,.1]],.005,MT,.0015,s*.022);g.ex([[.024,.152],[.024,.161],[.062,.161],[.062,.152]],.049,MT,.002).box(0,.104,-.043,.042,.005,.044,MT).box(.0225,.05,-.06,.003,.02,.08,MT).cyl(.024,.06,.075,.006,.012,MT,0,PI/2,10);g.ex([[.0,-.03],[.074,-.032],[.07,-.064],[.02,-.068],[.0,-.062],[.004,-.056],[.02,-.06],[.063,-.057],[.066,-.037],[.004,-.036]],.009,PO,.001).ex([[.026,-.03],[.038,-.03],[.032,-.054],[.025,-.053]],.006,MT,.001)},
 shotgun(g){const wd='#5e3b22',w2='#4a2d19';g.ex([[-.07,-.012],[-.09,.03],[-.075,.062],[.18,.064],[.18,-.012]],.04,MT2,.007).cyl(0,.047,-.45,.0125,.56,MT,PI/2,0,16).cyl(0,.012,-.4,.0125,.44,MT,PI/2,0,16).cyl(0,.012,-.625,.0145,.03,MT2,PI/2,0,16).box(0,.03,-.6,.012,.03,.012,MT).ex([[.27,-.012],[.27,.03],[.46,.03],[.46,-.012]],.046,wd,.012);for(let i=0;i<9;i++)g.box(0,.008,-.29-i*.019,.0475,.03,.005,w2);
  g.ex([[-.08,.036],[-.07,-.012],[-.12,-.05],[-.17,-.07],[-.36,-.098],[-.372,.022],[-.2,.03],[-.13,.028]],.036,wd,.011).ex([[-.36,-.1],[-.374,-.098],[-.386,.022],[-.372,.024]],.037,PO,.004).cyl(0,.064,-.72,.0035,.007,'#b9a45e',0,0,8).box(.0205,.035,-.06,.002,.02,.075,MT);g.ex([[-.05,-.012],[.04,-.012],[.036,-.045],[-.01,-.05],[-.045,-.044],[-.04,-.038],[-.01,-.043],[.029,-.039],[.032,-.018],[-.045,-.018]],.009,MT,.001)},
 sniper(g){const G='#5b5f45',G3='#4b4f3a';g.ex([[-.1,-.012],[-.1,.03],[.36,.03],[.42,.022],[.42,-.004],[.2,-.02],[.02,-.03]],.044,G,.009).ex([[-.09,.02],[-.09,.056],[.24,.056],[.24,.02]],.034,MT,.006).cyl(0,.042,-.62,.0125,.76,MT,PI/2,0,16,.0095).cyl(0,.042,-1.01,.0165,.085,MT2,PI/2,0,14);for(let i=0;i<3;i++)g.box(0,.042,-.985-i*.022,.035,.009,.01,'#0c0c0d');
  g.ex([[-.05,-.015],[.0,-.022],[-.022,-.13],[-.076,-.12],[-.06,-.05]],.034,G3,.01).ex([[-.09,.03],[-.09,-.012],[-.16,-.03],[-.24,-.075],[-.37,-.09],[-.37,.035],[-.33,.045],[-.18,.045],[-.14,.03]],.038,G,.01).ex([[-.18,.045],[-.18,.066],[-.31,.066],[-.31,.045]],.032,PO,.006).ex([[-.368,-.092],[-.386,-.09],[-.386,.037],[-.368,.037]],.04,PO,.005).ex([[.07,-.026],[.15,-.024],[.15,-.095],[.075,-.1]],.026,MT,.003);
  g.cyl(0,.13,-.07,.0165,.3,MT,PI/2,0,20).cyl(0,.13,-.245,.026,.08,MT,PI/2,0,20,.0265).cyl(0,.13,-.205,.026,.03,MT,PI/2,0,20,.0165).cyl(0,.13,.09,.0215,.05,MT,PI/2,0,20).cyl(0,.155,-.05,.012,.026,MT2,0,0,14).cyl(.024,.13,-.05,.012,.026,MT2,0,PI/2,14);for(const z of[-.0,-.14])g.ex([[-z-.012,.056],[-z-.012,.118],[-z+.012,.118],[-z+.012,.056]],.022,MT,.003).cyl(0,.13,z,.0205,.022,MT2,PI/2,0,18);
  g.cyl(.04,.03,.045,.0045,.06,MT2,0,PI/2,10).add(new T.SphereGeometry(.011,12,8),PO,.074,.026,.045);for(const s of[-1,1])g.cyl(s*.022,-.0,-.43,.0055,.2,MT2,PI/2,0,8).cyl(s*.022,-.0,-.545,.008,.03,PO,PI/2,0,8);rail(g,-.08,.23,.06)}};
const GG={};for(const k of GK){const g=new Geo();gunGeo[k](g);GG[k]=g.build()}
const gunM=std({roughness:.46,metalness:.35});
const IG=Object.fromEntries(GK.map(k=>[k,inst(GG[k],gunM,50)]));
const chG=new Geo();{const s=new T.SphereGeometry(2.4,16,5,0,2*PI,0,1.15);chG.add(s,'#ffffff',0,2.6,0);for(let i=0;i<8;i++)chG.box(cos(i*.785)*1.05,2.05,sin(i*.785)*1.05,.02,3,.02,'#222',sin(i*.785)*.68,0,cos(i*.785)*-.68)}
const IC=inst(chG.build(),std({side:T.DoubleSide}),50);
const cols=[...Array(50)].map((_,i)=>new T.Color(['#8d2f2a','#cdbb93','#4f5d3a','#2f4d63','#b5813c'][i%5]));for(let i=0;i<50;i++)IC.setColorAt(i,cols[i]);
/* الغنائم */
const LG={...GG,ammo:new Geo().box(0,.1,0,.34,.2,.22,'#5a6148').box(0,.21,0,.36,.03,.24,'#3f4433').box(0,.1,-.112,.2,.08,.01,'#d79a25').build(),med:new Geo().box(0,.11,0,.36,.22,.26,'#e8e4dc').box(0,.225,0,.2,.012,.06,'#2f8f8c').box(0,.225,0,.06,.012,.2,'#2f8f8c').box(0,.11,-.132,.16,.05,.01,'#2f8f8c').build(),armor:new Geo().box(0,.25,0,.42,.42,.14,'#3d5f78').box(0,.3,-.08,.28,.22,.05,'#5f8dab').box(-.15,.48,0,.08,.1,.16,'#26272e').box(.15,.48,0,.08,.1,.16,'#26272e').build()};
const IL=Object.fromEntries(KINDS.map(k=>[k,inst(LG[k],gunM,260)])),LC={ammo:'#d79a25',med:'#48dccb',armor:'#4a9be0'},ring=inst(new T.RingGeometry(.42,.5,20).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false}),900,0);ring.setColorAt(0,_c.set('#fff'));
/* مؤثرات */
const tr=inst(new T.BoxGeometry(1,1,1).translate(0,0,.5),new T.MeshBasicMaterial({color:new T.Color(7,4.2,1.8),transparent:true,opacity:.8,depthWrite:false}),60,0),pt=inst(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({}),260,0);pt.setColorAt(0,_c.set('#fff'));
const trs=[],pts=[];
/* الطائرة والإمداد */
const plM=new T.Mesh(new Geo().cyl(0,0,0,1.9,17,'#8d8a86',PI/2,0,14).add(new T.SphereGeometry(1.9,14,10),'#8d8a86',0,0,-8.5,0,0,0,1,1,1.6).cyl(0,.5,10.5,1.9,5,'#7b7874',PI/2,0,12,.7).box(0,1.4,-1,27,.35,3.4,'#77746f').box(0,1.2,11.5,10,.25,2.2,'#77746f').box(0,3.2,11.8,.3,4.4,2.6,'#a63a30').cyl(-5,1,-2.4,.7,3,'#3c3d45',PI/2).cyl(5,1,-2.4,.7,3,'#3c3d45',PI/2).cyl(-9.5,1,-2.4,.7,3,'#3c3d45',PI/2).cyl(9.5,1,-2.4,.7,3,'#3c3d45',PI/2).build(),std());scene.add(plM);
const crate=new T.Group();crate.add(new T.Mesh(new Geo().box(0,.7,0,1.5,1.4,1.5,'#a63a30').box(0,.7,0,1.55,.2,1.55,'#efe0c4').box(0,.7,0,.2,1.45,1.55,'#efe0c4').build(),std()));const crCh=new T.Mesh(chG.build(),std({side:T.DoubleSide}));crCh.position.y=1.2;const beam=new T.Mesh(new T.CylinderGeometry(.5,.5,160,8,1,true).translate(0,80,0),new T.MeshBasicMaterial({color:new T.Color(2.4,.5,.3),transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide}));crate.add(crCh,beam);scene.add(crate);

/* ===== سلاح المنظور الأول ===== */
const vs=new T.Scene(),vc=new T.PerspectiveCamera(58,1,.01,10),vg=new T.Group(),vSun=new T.DirectionalLight('#ffa566',4);vs.environment=env;vs.add(vg,vSun,vSun.target,new T.HemisphereLight('#a3b2dc','#a06c44',1.3));
const vmesh={};for(const k of GK){vmesh[k]=new T.Mesh(GG[k],gunM);vg.add(vmesh[k])}
const scr=document.createElement('canvas');scr.width=64;scr.height=40;const sx=scr.getContext('2d'),sT=new T.CanvasTexture(scr);sT.colorSpace=T.SRGBColorSpace;const sM=new T.Mesh(new T.PlaneGeometry(.05,.031),new T.MeshBasicMaterial({map:sT}));sM.material.color.setScalar(2.4);vg.add(sM);
const fl=new T.Mesh(new T.PlaneGeometry(.34,.34),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:FSV.replace('vec4(position.xy,0.,1.)','projectionMatrix*modelViewMatrix*vec4(position,1.)'),fragmentShader:'varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);float f=max(0.,1.-r*(1.2+.9*abs(sin(a*2.5))));gl_FragColor=vec4(vec3(9.,4.6,1.5)*f*f*2.,1.);}'}));vg.add(fl);
let lastA=null,flT=0,bob=0,adsK=0,swx=0,swy=0,pYaw=0,pPit=0;
function drawVM(e,dt,show){vg.visible=show;if(!show)return;const k=kind(e),w=gun(e),z=GK.includes(k);for(const q of GK)vmesh[q].visible=q==k;
 const L={pistol:[-.0,-.1,.0],smg:[0,-.05,-.27],rifle:[0,-.03,-.4],shotgun:[0,-.03,-.38],sniper:[0,-.06,-.3]}[k]||[-.36,-.02,-.02];
 adsK=lerp(adsK,e.aim&&z?1:0,min(1,dt*13));bob+=e.spd*dt*1.6;swx=lerp(swx,clamp(angd(e.yaw,pYaw)*1.6,-.05,.05),min(1,dt*9));swy=lerp(swy,clamp((e.pitch-pPit)*1.4,-.05,.05),min(1,dt*9));pYaw=e.yaw;pPit=e.pitch;
 const a=1-adsK*.86,m=min(1,e.spd/6)*a*(e.gr?1:.2),rl=e.rl>0?sin(clamp(1-e.rl/w.rl,0,1)*PI):0,hl=e.heal>0?1:0;const asp=min(1,cam.aspect);
 vg.position.set(lerp(.05+.12*asp,0,adsK)+cos(bob)*.012*m+swx,lerp(-.2,-(w.sy||.1)-.012,adsK)+abs(sin(bob))*.014*m-swy-rl*.13-hl*.3,lerp(k=='pistol'?-.46:-.56,k=='pistol'?-.42:-.4,adsK)+(e.kick||0)*.045);
 vg.rotation.set((e.kick||0)*.05*(1-adsK*.6)-rl*.55,(1-adsK)*.07+swx*1.5,rl*.5+m*sin(bob)*.012);
 if(FPA){const R=FPA.R,Q=FPA.L,B=(o,p,f,pn)=>{const z=nrm3([-f[0],-f[1],-f[2]]),y0=nrm3([-pn[0],-pn[1],-pn[2]]),x=nrm3(crs(y0,z)),y=crs(z,x);_bm.set(x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,0,0,0,1);o.quaternion.setFromRotationMatrix(_bm);o.position.set(...p)};
  const p=k=='fist'&&e.kick>0?sin(e.kick*PI):0;if(z){B(R,[.024,-.05,.08],[-.2,.42,-1],[-1,-.05,-.1]);if(k=='pistol')B(Q,[-.05,-.1,.055],[.42,.4,-1],[.9,.2,-.2]);else B(Q,[L[0]-.07,L[1]-.055,L[2]+.06],[.5,.5,-.75],[.35,1,.35])}else{B(R,[.06,-.08,-.05-p*.32],[-.18,.12,-1],[-.75,-.6,0]);B(Q,[-.36,-.05,-.02],[.18,.12,-1],[.75,-.6,0])}}
 sM.visible=z;const g=e.g[e.s];if(g){sM.visible=false;if(lastA!==g.a){lastA=g.a;sx.fillStyle='#07201f';sx.fillRect(0,0,64,40);sx.fillStyle=g.a<W[k].mag*.25?'#ff7a5e':'#7ff5e6';sx.font='bold 34px Alexandria,Arial';sx.textAlign='center';sx.fillText(ar(g.a),32,32);sT.needsUpdate=true}}
 flT-=dt;fl.visible=flT>0&&z;const mz={pistol:-.28,smg:-.46,rifle:-.83,shotgun:-.76,sniper:-1.1}[k]||0;fl.position.set(0,.035,mz);fl.rotation.z=R()*6;
 vSun.position.copy(SUN).applyQuaternion(_q.copy(cam.quaternion).invert());vs.environment=env}

/* ===== الأشخاص =====
   مجسمات بشرية (Microsoft Rocketbox، رخصة MIT) بهيكل عظمي وحركات مشي وركض ملتقطة. كل النسخ من الشخصية تُرسم
   بأمر واحد: مصفوفات العظام لكل لاعب في صف من نسيج، والجسم العلوي يُوجَّه حسابيًا ليمسك السلاح. */
const NB=22,ROWS=50;
const BI={spine1:2,spine2:3,neck:4,head:5,LU:7,LF:8,LH:9,RU:11,RF:12,RH:13};
/* رياضيات خفيفة بدون إنشاء كائنات */
const qm=(o,oi,a,ai,b,bi)=>{const x=a[ai],y=a[ai+1],z=a[ai+2],w=a[ai+3],X=b[bi],Y=b[bi+1],Z=b[bi+2],Q=b[bi+3];o[oi]=x*Q+w*X+y*Z-z*Y;o[oi+1]=y*Q+w*Y+z*X-x*Z;o[oi+2]=z*Q+w*Z+x*Y-y*X;o[oi+3]=w*Q-x*X-y*Y-z*Z};
const qv=(o,oi,q,qi,x,y,z)=>{const a=q[qi],b=q[qi+1],c=q[qi+2],w=q[qi+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[oi]=x+w*tx+b*tz-c*ty;o[oi+1]=y+w*ty+c*tx-a*tz;o[oi+2]=z+w*tz+a*ty-b*tx};
const qax=(x,y,z,a)=>{const s=sin(a/2);return[x*s,y*s,z*s,cos(a/2)]};
const nrm3=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const _bm=new T.Matrix4(),_bq=new T.Quaternion();
/* دوران يحوّل المحورين (د، ن) إلى (د٢، ن٢) */
function basisQ(d,n,D,Nn){const f=(a,b)=>{a=nrm3(a);let c=nrm3(crs(a,b));return[a,crs(c,a),c]},A=f(d,n),B=f(D,Nn),m=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.push(B[0][i]*A[0][j]+B[1][i]*A[1][j]+B[2][i]*A[2][j]);_bm.set(m[0],m[1],m[2],0,m[3],m[4],m[5],0,m[6],m[7],m[8],0,0,0,0,1);_bq.setFromRotationMatrix(_bm);return[_bq.x,_bq.y,_bq.z,_bq.w]}
const GQ=new Float32Array(NB*4),GP=new Float32Array(NB*3),LQ=new Float32Array(NB*4),LQ2=new Float32Array(NB*4),RT=[0,0,0];
function clip(c,ph,o){const C=PB_.cl[c],f=((ph%1)+1)%1*(C.n-1),i=floor(f),k=f-i,a=i*NB*4,b=min(i+1,C.n-1)*NB*4;for(let j=0;j<NB*4;j++)o[j]=C.q[a+j]*(1-k)+C.q[b+j]*k;const u=C.t[i],v=C.t[min(i+1,C.n-1)];return[lerp(u[0],v[0],k),lerp(u[1],v[1],k),lerp(u[2],v[2],k)]}
const mixQ=(a,b,k,from=0,to=NB)=>{for(let i=from*4;i<to*4;i+=4){const d=a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3],s=d<0?-k:k;for(let j=0;j<4;j++)a[i+j]=a[i+j]*(1-k)+b[i+j]*s}};
/* مواضع اليدين على كل سلاح (نسبة إلى المقبض) */
const GRIP={pistol:{L:[-.015,-.09,-.02],f:-.62,s:1},smg:{L:[0,-.035,-.27],f:-.42},rifle:{L:[0,-.03,-.4],f:-.4},shotgun:{L:[0,-.03,-.38],f:-.42},sniper:{L:[0,-.055,-.36],f:-.38}};
function solve(e,cv,row,gunM4){
 const ch=PB_.ch[cv],par=PB_.par,air=e.st=='air',g=kind(e)!='fist'&&!air,sp=air?0:e.spd;let vx=e.vx||0,vz=e.vz||0;if(e.nt||!vx&&!vz){vx=e.x-(e.lx??e.x);vz=e.z-(e.lz??e.z)}
 /* اتجاه الأرجل نسبة لاتجاه الجسم */
 let la=sp>.6?angd(Math.atan2(-vx,-vz),e.yaw):0,back=false;if(abs(la)>1.95){back=true;la=angd(la,PI)}la=clamp(la,-1.25,1.25);e.la=lerp(e.la||0,la,.18);e.ck=lerp(e.ck||0,e.cr?1:0,.2);
 /* مزج: وقوف ← مشي ← ركض ← ركض سريع */
 const W1=PB_.cl[1],R1=PB_.cl[2],F1=PB_.cl[3],stride=sp<2.6?W1.dist:sp<6.3?lerp(W1.dist,R1.dist,clamp((sp-2.6)/1.2,0,1)):lerp(R1.dist,F1.dist*.62,clamp((sp-6.3)/1.4,0,1));
 const now=time;let dt=now-(e.pt??now);if(dt<0||dt>.3)dt=.016;e.pt=now;e.ph=((e.ph??e.id*.37)+(back?-1:1)*sp*dt/(stride||1.5))%1;
 let t=clip(0,time*.36+e.id*.31,LQ);
 if(sp>.15){const a=sp<3?1:2,k=min(1,sp/1.6);let u=clip(a,e.ph,LQ2);if(sp>=2.2&&sp<3.8){const v=u,z=clamp((sp-2.2)/1.6,0,1);const tmp=TQ;tmp.set(LQ2);const p=clip(a==1?2:1,e.ph,LQ2);mixQ(tmp,LQ2,a==1?z:1-z);LQ2.set(tmp);u=v.map((q,i)=>lerp(q,p[i],a==1?z:1-z))}mixQ(LQ,LQ2,k);t=t.map((q,i)=>lerp(q,u[i],k))}
 if(e.ck>.02){const u=clip(4,time*.14+e.id*.2,TQ2);const k=e.ck*(sp>.4?.62:1);mixQ(LQ,TQ2,k);t[1]=lerp(t[1],u[1],k)}
 if(air){clip(0,0,LQ)}
 const lean=air?(e.chute?0:-1.25):-.05*min(1,sp/6),R=qax(0,1,0,e.yaw+e.la*(g?1:.6)),P=qax(1,0,0,lean),RP=[0,0,0,0];qm(RP,0,R,0,P,0);
 const pitch=clamp(e.pitch,-1.2,1.2),tw=g?-.42:0;
 for(let i=0;i<NB;i++){let l=hypot(LQ[i*4],LQ[i*4+1],LQ[i*4+2],LQ[i*4+3])||1;for(let j=0;j<4;j++)LQ[i*4+j]/=l;
  if(par[i]<0){qm(GQ,0,RP,0,LQ,0);GP[0]=e.x;GP[1]=e.y+t[1]*(ch.h/.8985)+(air?.1:0);GP[2]=e.z;const o=[0,0,0];qv(o,0,R,0,t[0],0,0);GP[0]+=o[0];GP[2]+=o[2]}
  else{const p=par[i];qm(GQ,i*4,GQ,p*4,LQ,i*4);const o=ch.lt;qv(GP,i*3,GQ,p*4,o[i*3],o[i*3+1],o[i*3+2]);GP[i*3]+=GP[p*3];GP[i*3+1]+=GP[p*3+1];GP[i*3+2]+=GP[p*3+2]}
  /* الجذع يرجع لاتجاه النظر ويميل مع التصويب، في محاور العالم */
  let ex=null;const cy=cos(e.yaw),sy=sin(e.yaw);
  if(i==2||i==3){const a=(-e.la*(g?1:.6)+tw)/2,p=(g?pitch*.3:pitch*.12)-(g?.05:0);ex=qax(0,1,0,a);const q=qax(cy,0,-sy,p),r=[0,0,0,0];qm(r,0,q,0,ex,0);ex=r}
  else if(i==4)ex=qax(0,1,0,-tw*.5);else if(i==5){const q=qax(cy,0,-sy,pitch*(g?.35:.6)+(g?-.02:0)),r=[0,0,0,0];qm(r,0,q,0,qax(0,1,0,-tw*.45),0);ex=r}
  if(ex){TQ3.set(GQ.subarray(i*4,i*4+4));qm(GQ,i*4,ex,0,TQ3,0)}}
 /* السلاح والذراعان */
 const cy=cos(e.yaw),sy=sin(e.yaw),A=(x,y,z)=>[x*cy+z*sy,y,-x*sy+z*cy],pp=(o,q)=>A(o[0],o[1],o[2]).map((v,i)=>v+q[i]);
 if(g){const k=kind(e),gp=GRIP[k],rl=e.rl>0?1:0;e.lw=lerp(e.lw??0,(e.me&&NET.role!='x'?0:0)+(sp>4.6&&time-e.noise>1.6&&!e.aim&&!(e.tgt&&e.vis)?1:0),.1);const lw=e.lw,ku=(e.kick||0)*.05,pi=pitch-lw*.55-rl*.35,yw=lw*.55;
  const c=cos(pi),s=sin(pi),cw=cos(yw),sw=sin(yw),G=(x,y,z)=>{const X=x*cw+z*sw,Z=-x*sw+z*cw,Y=y*c-Z*s,Q=y*s+Z*c;return[X,Y,Q]};
  const nk=[GP[12],GP[13],GP[14]],hd=[cos(e.yaw)*0,0,0],base=[.115,-.075-lw*.1-rl*.05,gp.f+ku+lw*.08],b=G(0,0,0),sh=G(base[0]-.115+.0,0,base[2]),o=[.105+sh[0],base[1]+sh[1],sh[2]],gw=pp(o,nk);
  const gq=[0,0,0,0];{const q1=qax(0,1,0,e.yaw+yw),q2=qax(1,0,0,pi);qm(gq,0,q1,0,q2,0)}
  const GV=(x,y,z)=>{const r=[0,0,0];qv(r,0,gq,0,x*1.12,y*1.12,z*1.12);return[r[0]+gw[0],r[1]+gw[1],r[2]+gw[2]]},GD=(x,y,z)=>{const r=[0,0,0];qv(r,0,gq,0,x,y,z);return r};
  gunM4.compose(_v.set(gw[0],gw[1],gw[2]),_q.set(gq[0],gq[1],gq[2],gq[3]),_s1.setScalar(1.12));
  arm(ch,'R',GV(.022,-.045,.075),GD(-.12,-.38,-1),GD(-1,.05,.05),A(.9,-.75,.25));
  const lp=gp.L,rx=rl?.5-abs(((e.rl*1.4)%1)-.5):0;arm(ch,'L',gp.s?GV(-.05,-.1,.06):GV(lp[0]-.075,lp[1]-.05-rx*.35,lp[2]+.055+rx*.25),gp.s?GD(.45,.05,-1):GD(.72,.12,-.75),gp.s?GD(.9,.3,.1):GD(.25,1,.1),A(-.75,-.9,.1))}
 else if(air){const s=e.chute?[.26,.62,-.02]:[.72,.12,-.22],nk=[GP[12],GP[13],GP[14]];if(e.chute){arm(ch,'R',pp([s[0],s[1],s[2]],nk),A(0,1,0),A(-1,0,0),A(1,-.2,.2));arm(ch,'L',pp([-s[0],s[1],s[2]],nk),A(0,1,0),A(1,0,0),A(-1,-.2,.2))}else{arm(ch,'R',pp([.62,-.05,-.18],nk),A(.7,0,-.6),A(0,-1,0),A(.4,.2,.6));arm(ch,'L',pp([-.62,-.05,-.18],nk),A(-.7,0,-.6),A(0,-1,0),A(-.4,.2,.6))}}
 else if((e.kick||0)>.02||e.cr&&0){const k=e.kick;arm(ch,'R',pp([.1,-.12,-.25-.32*k],[GP[12],GP[13],GP[14]]),A(-.1,.05,-1),A(-.2,-1,0),A(1,-.5,.2))}
 /* كتابة المصفوفات */
 const D=ch.data,ib=ch.ib;for(let i=0;i<NB;i++){const x=GQ[i*4],y=GQ[i*4+1],z=GQ[i*4+2],w=GQ[i*4+3],m0=1-2*(y*y+z*z),m1=2*(x*y-z*w),m2=2*(x*z+y*w),m3=2*(x*y+z*w),m4=1-2*(x*x+z*z),m5=2*(y*z-x*w),m6=2*(x*z-y*w),m7=2*(y*z+x*w),m8=1-2*(x*x+y*y),o=(row*NB*3+i*3)*4,b=i*12,M=[m0,m1,m2,GP[i*3],m3,m4,m5,GP[i*3+1],m6,m7,m8,GP[i*3+2]];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)D[o+r*4+c]=M[r*4]*ib[b+c]+M[r*4+1]*ib[b+4+c]+M[r*4+2]*ib[b+8+c]+(c==3?M[r*4+3]:0)}
 e.lx=e.x;e.lz=e.z}
const TQ=new Float32Array(NB*4),TQ2=new Float32Array(NB*4),TQ3=new Float32Array(4);
/* ذراع بمفصلين: الرسغ عند w، والأصابع باتجاه fd، وباطن الكف باتجاه pn، والكوع ناحية pole */
function arm(ch,s,w,fd,pn,pole){const U=BI[s+'U'],F=BI[s+'F'],Hh=BI[s+'H'],B=ch.bp,S=[GP[U*3],GP[U*3+1],GP[U*3+2]],a=ch.len[s][0],b=ch.len[s][1];let d=[w[0]-S[0],w[1]-S[1],w[2]-S[2]],L=hypot(...d);const mx=(a+b)*.985;if(L>mx){d=d.map(v=>v*mx/L);L=mx;w=S.map((v,i)=>v+d[i])}const n=d.map(v=>v/L),ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),x=a*ca,y=a*sqrt(1-ca*ca);let p=pole.map((v,i)=>v-n[i]*dt3(pole,n));p=nrm3(p);const E=S.map((v,i)=>v+n[i]*x+p[i]*y);
 const bS=B[U],bE=B[F],bH=B[Hh],u0=bE.map((v,i)=>v-bS[i]),f0=bH.map((v,i)=>v-bE[i]),h0=ch.hand[s],u1=E.map((v,i)=>v-S[i]),f1=w.map((v,i)=>v-E[i]);
 const r0=nrm3(crs(u0,f0)),nn=crs(u1,f1);const n1=hypot(...nn)>1e-5?nrm3(nn):[0,1,0];
 const set=(i,q,P)=>{qm(GQ,i*4,q,0,ch.bq,i*4);GP[i*3]=P[0];GP[i*3+1]=P[1];GP[i*3+2]=P[2]};
 set(U,basisQ(u0,r0,u1,n1),S);const qh=basisQ(h0[0],h0[1],fd,pn);/* الساعد يتبع نصف لفّة الكف */
 const o=[0,0,0];qv(o,0,qh,0,...h0[1]);const p0=h0[1].map((v,i)=>v-nrm3(f0)[i]*dt3(h0[1],nrm3(f0)));set(F,basisQ(f0,p0,f1,o),E);set(Hh,qh,w)}

/* الخامة: تقرأ عظام كل نسخة من النسيج */
const SKH=`attribute vec4 aJ,aW;attribute float aRow;uniform highp sampler2D bt;mat4 bmx(float j){int x=int(j+.5)*3,y=int(aRow+.5);vec4 a=texelFetch(bt,ivec2(x,y),0),b=texelFetch(bt,ivec2(x+1,y),0),c=texelFetch(bt,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}\n`;
const skin=(m,tex,col)=>{m.customProgramCacheKey=()=>'sk'+col;m.onBeforeCompile=s=>{s.uniforms.bt={value:tex};s.vertexShader=(col?'attribute vec3 aT;varying vec3 vT;\n':'')+SKH+s.vertexShader.replace('#include <beginnormal_vertex>','mat4 sk=aW.x*bmx(aJ.x)+aW.y*bmx(aJ.y)+aW.z*bmx(aJ.z)+aW.w*bmx(aJ.w);vec3 objectNormal=normalize(mat3(sk)*normal);').replace('#include <begin_vertex>',(col?'vT=aT;':'mat4 sk=aW.x*bmx(aJ.x)+aW.y*bmx(aJ.y)+aW.z*bmx(aJ.z)+aW.w*bmx(aJ.w);')+'vec3 transformed=(sk*vec4(position,1.)).xyz;');if(col)s.fragmentShader='varying vec3 vT;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vT;')};return m};
async function loadPeople(){const[m,b]=await Promise.all([fetch(ASSET+'people.json').then(r=>r.json()).then(x=>(loadN++,prog(),x)),PBIN().then(x=>(loadN++,prog(),x))]);
 const arr=(k,[o,n])=>new k(b,o,n);PB_.par=m.par;PB_.cl=m.clips.map(c=>({...c,q:arr(Int16Array,c.q)}));
 const hi=HQ&&!TOUCH?'_2k.webp':'_1k.webp';
 m.chars.forEach((c,ci)=>{const o={bp:[],bq:new Float32Array(NB*4),lt:new Float32Array(NB*3),ib:new Float32Array(NB*12),hand:c.hand,h:-c.foot,data:new Float32Array(NB*3*4*ROWS)},mt=[];
  c.bind.forEach((g,i)=>{const M=new T.Matrix4().set(...g,0,0,0,1);mt.push(M);const q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();M.decompose(p,q,s);o.bp.push([p.x,p.y,p.z]);o.bq.set([q.x,q.y,q.z,q.w],i*4);const I=M.clone().invert(),E=I.elements;for(let r=0;r<3;r++)for(let k=0;k<4;k++)o.ib[i*12+r*4+k]=E[k*4+r];if(m.par[i]>=0){const l=p.clone().applyMatrix4(mt[m.par[i]].clone().invert());o.lt.set([l.x,l.y,l.z],i*3)}});
  const D=(a,b)=>hypot(...o.bp[a].map((v,i)=>v-o.bp[b][i]));o.len={L:[D(7,8),D(8,9)],R:[D(11,12),D(12,13)]};
  o.tex=new T.DataTexture(o.data,NB*3,ROWS,T.RGBAFormat,T.FloatType);o.tex.needsUpdate=true;
  const map=mapTex('c'+ci+hi,1),nm=HQ?mapTex('c'+ci+'_n.webp'):null;o.map=map;
  const mat=skin(new T.MeshStandardMaterial({map,normalMap:nm,roughness:.78,metalness:0,alphaTest:.45,envMapIntensity:.8}),o.tex,1),dep=skin(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.45}),o.tex,0);
  o.lod=c.lod.map(L=>{const g=new T.InstancedBufferGeometry(),A=(n,a,s,z)=>g.setAttribute(n,new T.BufferAttribute(a,s,z));const P=arr(Int16Array,L.p),p=new Float32Array(P.length);for(let i=0;i<p.length;i++)p[i]=P[i]/8192;A('position',p,3);A('normal',arr(Int8Array,L.n),3,true);A('uv',arr(Uint16Array,L.u),2,true);A('aJ',arr(Uint8Array,L.j),4);A('aW',arr(Uint8Array,L.w),4,true);g.setIndex(new T.BufferAttribute(arr(Uint16Array,L.i),1));g.setAttribute('aRow',new T.InstancedBufferAttribute(new Float32Array(ROWS),1));g.setAttribute('aT',new T.InstancedBufferAttribute(new Float32Array(ROWS*3),3));g.instanceCount=0;const q=new T.Mesh(g,mat);q.customDepthMaterial=dep;q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.visible=false;scene.add(q);return q});PB_.ch.push(o)});
 FPA={};for(const s of'LR'){const L=m.arms[s],g=new T.BufferGeometry(),P=arr(Int16Array,L.p),p=new Float32Array(P.length);for(let i=0;i<p.length;i++)p[i]=P[i]/8192;for(let i=2;i<p.length;i+=3)if(p[i]>.16)p[i]=.16+(p[i]-.16)*3;/* إطالة الكم حتى يخرج من الشاشة */g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(arr(Int8Array,L.n),3,true));g.setAttribute('uv',new T.BufferAttribute(arr(Uint16Array,L.u),2,true));g.setIndex(new T.BufferAttribute(arr(Uint16Array,L.i),1));const c=PB_.ch[L.tex];FPA[s]=new T.Mesh(g,new T.MeshStandardMaterial({map:c.map,roughness:.75,envMapIntensity:.8,side:T.DoubleSide}));vg.add(FPA[s])}
 PB_.ready=true;prog()}
const PBIN=()=>fetch(ASSET+'people.bin').then(r=>r.arrayBuffer());
const charOf=e=>e.id<0?0:(e.id*5+1)%8,tint=[...Array(50)].map((_,i)=>{const h=hash(i,3),b=.82+hash(i,9)*.3;return[b*(1+(h-.5)*.14),b,b*(1-(h-.5)*.16)]});
const mA=new T.Matrix4(),mB=new T.Matrix4(),_s1=new T.Vector3(),gM=new T.Matrix4();
function drawChars(){if(!PB_.ready)return;const gn={},n=PB_.ch.map(()=>[0,0]);let nc=0;for(const k of GK)gn[k]=0;const f=cam.getWorldDirection(new T.Vector3());
 for(const e of ents){if(!e.alive||e.st=='plane'||e===view.hideE)continue;const dx=e.x-cam.position.x,dz=e.z-cam.position.z,d=hypot(dx,dz);if(d>330||d>9&&dx*f.x+dz*f.z<-6&&abs(f.y)<.7)continue;const c=charOf(e),ch=PB_.ch[c],row=e.id<0?0:floor(e.id/1);solve(e,c,row,gM);const z=cam.fov/70,l=d*z<(HQ?26:15)?0:1,q=ch.lod[l],i=n[c][l]++;q.geometry.attributes.aRow.array[i]=row;q.geometry.attributes.aT.array.set(tint[e.id],i*3);
  const k=kind(e);if(k!='fist'&&e.st!='air')IG[k].setMatrixAt(gn[k]++,gM);
  if(e.chute){mA.compose(_v.set(e.x,e.y+1.15,e.z),_q.setFromEuler(_e.set(0,e.yaw,0)),_s1.setScalar(1));IC.setMatrixAt(nc,mA);IC.setColorAt(nc++,cols[e.id])}}
 PB_.ch.forEach((c,i)=>{if(n[i][0]+n[i][1])c.tex.needsUpdate=true;c.lod.forEach((q,l)=>{q.geometry.instanceCount=n[i][l];q.visible=n[i][l]>0;q.geometry.attributes.aRow.needsUpdate=q.geometry.attributes.aT.needsUpdate=true})});
 const up=(m,c)=>{m.count=c;m.visible=c>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};up(IC,nc);for(const k of GK)up(IG[k],gn[k])}
function drawLoot(){lootDirty=false;const n={};let r=0;for(const k of KINDS)n[k]=0;for(const l of loot){if(n[l.k]>=260||r>=900)continue;const g=GK.includes(l.k);IL[l.k].setMatrixAt(n[l.k]++,mA.compose(_v.set(l.x,l.y+(g?.12:.02),l.z),_q.setFromEuler(_e.set(0,l.x*7,g?PI/2-.15:0)),_s1.setScalar(g?1.35:1.15)));ring.setMatrixAt(r,mA.makeTranslation(l.x,l.y+.06,l.z));ring.setColorAt(r++,_c.set(LC[l.k]||'#ffffff').multiplyScalar(2))}
 for(const k of KINDS){IL[k].count=n[k];IL[k].visible=n[k]>0;IL[k].instanceMatrix.needsUpdate=true}ring.count=r;ring.instanceMatrix.needsUpdate=true;ring.instanceColor.needsUpdate=true}

/* ===== المعالجة السينمائية ===== */
let rt,b1,b2,b3,b4;const U=()=>({t:{value:null},d:{value:new T.Vector2()},b:{value:null},b2:{value:null},T:{value:0}});
const PB=new T.ShaderMaterial({uniforms:U(),vertexShader:FSV,depthTest:false,fragmentShader:'uniform sampler2D t;varying vec2 vUv;void main(){vec3 c=min(texture2D(t,vUv).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.4,l),1.);}'}),
PG=new T.ShaderMaterial({uniforms:U(),vertexShader:FSV,depthTest:false,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}'}),
PC=new T.ShaderMaterial({uniforms:U(),vertexShader:FSV,depthTest:false,fragmentShader:`uniform sampler2D t,b,b2;uniform float T;varying vec2 vUv;${NOISE}
vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*.32+texture2D(b2,vUv).rgb*.45;c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c*vec3(.97,1.,1.04),c*vec3(1.02,1.,.97),smoothstep(.1,.7,l));
 vec2 p=vUv-.5;c*=1.-dot(p,p)*.45;c=pow(c,vec3(1./2.2));c+=(h2(vUv*vec2(913.,711.)+fract(T))-.5)*.022;gl_FragColor=vec4(c,1.);}`});
let pr=1;function size(){const w=innerWidth,h=innerHeight;pr=min(devicePixelRatio||1,HQ?(TOUCH?1.5:1.6):1.15)*view.q;rd.setPixelRatio(pr);rd.setSize(w,h,false);cam.aspect=vc.aspect=w/h;vc.fov=w<h?66:56;vc.updateProjectionMatrix();
 for(const x of[rt,b1,b2,b3,b4])x&&x.dispose();rt=null;if(HQ){const W2=floor(w*pr),H2=floor(h*pr),o={type:T.HalfFloatType,depthBuffer:false};rt=new T.WebGLRenderTarget(W2,H2,{type:T.HalfFloatType,samples:view.q<1?0:4});b1=new T.WebGLRenderTarget(W2>>2,H2>>2,o);b2=b1.clone();b3=new T.WebGLRenderTarget(W2>>4,H2>>4,o);b4=b3.clone()}}
function gfx(){rd.shadowMap.enabled=true;sun.castShadow=!!HQ||!TOUCH;sun.shadow.mapSize.setScalar(HQ?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}view.q=1;size()}

/* ===== الكاميرا والرسم ===== */
const a_=(a,q,z)=>(z?sin(a):cos(a))*q;
const view={q:1,hideE:null,fov:70,dir:[0,0,-1],
 fx(k,...a){if(k=='tracer'){const[e,x,y,z]=a;if(e.me){flT=.045}const f=fdir(e),r=[cos(e.yaw),-sin(e.yaw)];const ox=e.x+r[0]*.14+f[0]*.8,oy=e.y+eh(e)-.14+f[1]*.8,oz=e.z+r[1]*.14+f[2]*.8;if(trs.length<60)trs.push([ox,oy,oz,x,y,z,.07]);if(!e.me||tpp)this.p(ox,oy,oz,0,0,0,.05,.16,[8,4,1.4],0)}
  else if(k=='spark')for(let i=0;i<a[4];i++)this.p(a[0],a[1],a[2],(R()-.5)*6,R()*4,(R()-.5)*6,.35,.025,[6,3.5,1.4],9);
  else if(k=='dust')for(let i=0;i<4;i++)this.p(a[0],a[1],a[2],(R()-.5)*2,R()*2.4,(R()-.5)*2,.45,.05+R()*.05,[.55,.42,.28],5);
  else if(k=='boom'){for(let i=0;i<46;i++){const a=R()*6.3,q=R()*.45,s=.7+R()*.4;this.p(a_(a,q,0)+arguments[1],arguments[2]-1+R()*1.8,a_(a,q,1)+arguments[3],cos(a)*(.4+R()*1.6),R()*2.2,sin(a)*(.4+R()*1.6),.7+R()*.8,.05+R()*.11,[.62*s,.45*s,.29*s],1.2)}}},
 p(x,y,z,vx,vy,vz,l,s,c,g){if(pts.length<260)pts.push({x,y,z,vx,vy,vz,l,L:l,s,c,g})},
 aimDir(e){if(!tpp)return fdir(e);const o=cam.position,d=fdir(e),L=this.cd||3,s=[o.x+d[0]*L,o.y+d[1]*L,o.z+d[2]*L],r=scan(s,d,400,e),x=s[0]+d[0]*r.t-e.x,y=s[1]+d[1]*r.t-(e.y+eh(e)-.06),z=s[2]+d[2]*r.t-e.z,l=hypot(x,y,z);return[x/l,y/l,z/l]}};
let menuA=.6;
function draw(dt){const wide=cam.aspect>1;let e=me,sc=false;view.hideE=null;
 if(state=='menu'){menuA+=dt*.03;const x=cos(menuA)*92,z=8+sin(menuA)*92;cam.position.set(x,max(hAt(x,z),0)+15,z);cam.lookAt(0,wide?11:8,8);view.fov=wide?52:68}
 else{if(!e.alive){if(NET.tv&&(view.tvT=(view.tvT||0)-dt)<0){view.tvT=9;const h=ents.filter(q=>q.alive&&q.human&&q.st!='plane'&&q!==spectate);if(h.length)spectate=h[floor(R()*h.length)]}if(!spectate||!spectate.alive)spectate=e.by&&e.by.alive?e.by:ents.find(q=>q.alive&&q.human)||ents.find(q=>q.alive)||e;e=spectate}
  if(e.st=='plane'){const y=me.alive?me.yaw:Math.atan2(-plane.dx,-plane.dz);cam.position.set(plane.x+sin(y)*34,plane.y+13,plane.z+cos(y)*34);cam.lookAt(plane.x,plane.y,plane.z);view.fov=wide?66:80}
  else{const third=tpp||e!==me||e.st=='air'||winner===me,d=fdir(e),h=(e.cy=lerp(e.cy??eh(e),eh(e),min(1,dt*12))),k=kind(e);sc=e===me&&e.aim&&k=='sniper'&&e.rl<=0;const ads=e===me&&e.aim;
   view.fov=lerp(view.fov,sc?15:ads?(third?46:50):wide?72:82,min(1,dt*14));
   if(third&&!sc){const L=e.st=='air'?7:winner===me?4.5:ads?1.7:3.1,rx=cos(e.yaw)*.55,rz=-sin(e.yaw)*.55,px=e.x+rx,py=e.y+h+.12,pz=e.z+rz,q=min(L,rayWorld(px,py,pz,-d[0],-d[1],-d[2],L+.3)-.25);view.cd=max(.3,q);cam.position.set(px-d[0]*view.cd,py-d[1]*view.cd,pz-d[2]*view.cd)}
   else{view.hideE=e;cam.position.set(e.x,e.y+h+abs(sin(bob))*.03*min(1,e.spd/6),e.z)}
   shake=max(0,shake-dt*5);cam.rotation.set(e.pitch+(R()-.5)*shake*.006,e.yaw+(R()-.5)*shake*.006,0,'YXZ')}}
 if(abs(cam.fov-view.fov)>.05){cam.fov=view.fov}cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if((view0.t-=dt||.05)<=0){view0.t=.4;view0.palms();LED()}
 sky.position.copy(cam.position);const f=cam.getWorldDirection(_v);const tx=Math.round(cam.position.x+f.x*24),tz=Math.round(cam.position.z+f.z*24),ty=max(0,hAt(tx,tz));sun.target.position.set(tx,ty,tz);sun.position.set(tx,ty,tz).addScaledVector(SUN,130);
 sea.material.uniforms.T.value+=dt;storm.material.uniforms.T.value+=dt;storm.visible=state!='menu'&&zone.r<340;if(storm.visible){storm.position.set(zone.x,20,zone.z);storm.scale.set(max(.1,zone.r),1,max(.1,zone.r));storm.material.uniforms.r.value=zone.r}
 plM.visible=state!='menu'&&plane.t<14;if(plM.visible){plM.position.set(plane.x,plane.y,plane.z);plM.rotation.y=Math.atan2(-plane.dx,-plane.dz)}
 crate.visible=!!drop&&state!='menu';if(drop){crate.position.set(drop.x,drop.y,drop.z);crCh.visible=drop.y>drop.g}
 if(state=='menu'){for(const c of PB_.ch)for(const q of c.lod)q.visible=false;IC.visible=false;for(const k of GK)IG[k].visible=false}else drawChars();if(lootDirty)drawLoot();
 for(let i=trs.length;i--;)if((trs[i][6]-=dt)<0)trs.splice(i,1);trs.forEach((q,i)=>{const L=hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])||1;mA.lookAt(_v.set(q[3],q[4],q[5]),_s1.set(q[0],q[1],q[2]),T.Object3D.DEFAULT_UP);mA.scale(_s1.set(.012,.012,L));mA.setPosition(q[0],q[1],q[2]);tr.setMatrixAt(i,mA)});tr.count=trs.length;tr.visible=!!trs.length;tr.instanceMatrix.needsUpdate=true;
 for(let i=pts.length;i--;){const p=pts[i];if((p.l-=dt)<0){pts.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}pts.forEach((p,i)=>{const s=p.s*(p.l/p.L*.7+.3);pt.setMatrixAt(i,mA.makeScale(s,s,s).setPosition(p.x,p.y,p.z));pt.setColorAt(i,_c.setRGB(...p.c))});pt.count=pts.length;pt.visible=!!pts.length;pt.instanceMatrix.needsUpdate=true;pt.instanceColor.needsUpdate=true;
 const sv=state!='menu'&&view.hideE===me&&!sc&&me.st=='ground'&&state!='end';drawVM(me||{spd:0,g:[],s:0,yaw:0,pitch:0},dt,sv);
 rd.setRenderTarget(rt||null);rd.clear();rd.render(scene,cam);if(sv){rd.clearDepth();rd.render(vs,vc)}
 if(rt){const P=(m,s,t,x=0,y=0)=>{m.uniforms.t.value=s.texture;m.uniforms.d.value.set(x,y);pass(m,t)};P(PB,rt,b1);P(PG,b1,b2,1/b1.width);P(PG,b2,b1,0,1/b1.height);P(PG,b1,b3,2/b1.width);P(PG,b3,b4,1/b3.width);P(PG,b4,b3,0,1/b3.height);PC.uniforms.t.value=rt.texture;PC.uniforms.b.value=b1.texture;PC.uniforms.b2.value=b3.texture;PC.uniforms.T.value+=dt;pass(PC,null)}
 return sc}
