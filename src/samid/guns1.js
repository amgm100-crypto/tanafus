/* مادة السلاح: معدن وبوليمر وخشب بخامة دقيقة وتظليل زوايا مخبوز */
for(const[c,l]of Object.entries({[PO]:11,[PO2]:11,[MT]:13,[MT2]:13,[TN]:11,[TN2]:11,'#5e3b22':3,'#4a2d19':3,'#0c0c0d':11,'#121315':11,'#3d3b31':11,'#b9a45e':13}))void l;
const GTRI=`{vec3 an=abs(vWn);float l=floor(vL+.01);vec2 u;vec3 X,Y;if(an.x>max(an.y,an.z)){u=vWp.zy;X=vec3(0,0,1);Y=vec3(0,1,0);}else if(an.y>an.z){u=vWp.zx;X=vec3(0,0,1);Y=vec3(1,0,0);}else{u=vWp.xy;X=vec3(1,0,0);Y=vec3(0,1,0);}
 bool wd=l==3.,mt=l==13.;if(wd)u=u.yx*vec2(1.1,1.6)+vec2(.06,.3);else u*=mt?2.6:7.;vec4 a=texture(tA,vec3(u,l));vec2 n=texture(tN,vec3(u,l)).rg*2.-1.;vec3 c=dec(a.rgb);float sc=smoothstep(.62,.8,vn2(vWp.zy*vec2(38.,160.)))*smoothstep(.45,.7,vn2(vWp.zy*21.));
 diffuseColor.rgb*=mix(vec3(1.),c,wd?1.:mt?.45:.35)*(.82+.36*vn2(vWp.zy*17.));if(mt){MTL=1.;diffuseColor.rgb=diffuseColor.rgb*2.1+.04+sc*.10;RGH=clamp(.40+(a.a-.5)*.6-sc*.12,.34,.7);}else if(wd)RGH=.46+.2*(1.-c.g*.5);else RGH=clamp(.60+(c.r-1.)*.2,.4,.8);
 gT=X*n.x*(mt?.10:wd?.22:.16)+Y*n.y*(mt?.10:wd?.22:.16);}`;
const GV0='varying vec3 vWp;varying vec3 vWn;attribute float aL;varying float vL;attribute float aO;varying float vO;',GF0=`varying vec3 vWp;varying vec3 vWn;varying float vL;varying float vO;float RGH=1.,MTL=0.;vec3 gT;${ARR}${NOISE}`,GV1='vWp=position;vWn=normal;vL=aL;vO=aO;',GN_=o=>`normal=normalize(normal+${o}*.9);`;
const gunM=patch(std(),'g1',GV0+IV+'varying mat3 vO3;',GV1+'vI=aI;vO3=normalMatrix*mat3(instanceMatrix);',GF0+IF+'varying mat3 vO3;',GTRI,GN_('normalize(vO3*(gT+1e-5))*length(gT)'),LIT(IL_+'bE*=vO;bSun*=smoothstep(.05,.45,vO);'));
const gunVM=patch(std(),'g2',GV0+'varying mat3 vO3;',GV1+'vO3=normalMatrix;',GF0+'uniform vec4 uA;varying mat3 vO3;',GTRI,GN_('vO3*gT'),LIT('bE=uA.rgb*(.78+.42*wn.y)*vO;bSun=uA.a*smoothstep(.05,.45,vO);'));
for(const k of GK)GG[k].setAttribute('aO',new T.BufferAttribute(new Uint8Array(GG[k].attributes.position.count).fill(255),1,true));
const chM=patch(std({side:T.DoubleSide}),'c1',IV,'vI=aI;',IF+'float RGH=.8,MTL=0.;','','',LIT('bE=vI.rgb*(.9+.3*wn.y);'));
/* المسدس والقناصة: سلاحان ممسوحان من الواقع */
const SCN={pistol:{s:.74,o:[0,0,0]},sniper:{s:1,o:[0,.005,-.23]}},IG={},IL={};
const sgun=(k,l)=>{const q=SCN[k];return pgeo(k,l).rotateY(PI/2).scale(q.s,q.s,q.s).translate(...q.o)};
function setGuns(){for(const k of GK){const s=SCN[k],g=s?sgun(k,1):GG[k];IG[k]=linst(g,s?propM:gunM,50);IL[k]=[linst(s?sgun(k,0):GG[k],s?propM:gunM,24),linst(g,s?propM:gunM,80,0)];if(s){vmesh[k].geometry=sgun(k,0);vmesh[k].material=propVM}}
 const A=pgeo('ammo',0),A1=pgeo('ammo',1),M=pgeo('med',0),M1=pgeo('med',1);IL.ammo=[linst(A,propM,24),linst(A1,propM,120,0)];IL.med=[linst(M,propM,24),linst(M1,propM,120,0)];IL.armor=[linst(armG,instM,24),linst(armG,instM,120,0)];
 const c=linst(pgeo('crate',0),propM,3);[[0,0,-.36,0],[0,0,.36,.03],[.02,.6,0,.08]].forEach(([x,y,z,r],i)=>c.setMatrixAt(i,new T.Matrix4().makeRotationY(r).scale(new T.Vector3(1.75,1.75,1.75)).setPosition(x,y,z)));crate.add(c);lootDirty=true}
