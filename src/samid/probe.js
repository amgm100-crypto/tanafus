/* إضاءة الأشخاص: أشعة قليلة للسماء والشمس من مكان الشخص، وتتغير بنعومة لما يدخل بيت أو ظل */
const PRD=[[0,1,0],[.8,.6,0],[-.8,.6,0],[0,.6,.8],[0,.6,-.8],[.93,.2,.3],[-.93,.2,-.3],[.3,.2,-.93],[-.3,.2,.93]];
const probe0=(x,y,z,air)=>{let v=0;for(const[a,b,c]of PRD){const L=b>.9?30:14;if(rayBoxes(x,y,z,a,b,c,L)>=L)v++}v/=PRD.length;const s=air||rayWorld(x,y,z,SUN.x,SUN.y,SUN.z,60)>=60?1:0,k=.2+.8*v;return[lerp(.34,OPEN[0],v)*k,lerp(.27,OPEN[1],v)*k,lerp(.20,OPEN[2],v)*k,s]};
function probe(e){const p=e.pr||(e.pr=[...OPEN]);if((e.prt=(e.prt??0)-1)<0){e.prt=9;e.pg=probe0(e.x,e.y+1.3,e.z,e.st=='air')}const g=e.pg;for(let i=0;i<4;i++)p[i]+=(g[i]-p[i])*(i==3?.2:.08);return p}
const armM=c=>{const m=new T.MeshStandardMaterial({map:c.map,roughness:.72,side:T.DoubleSide});m.customProgramCacheKey=()=>'arm';m.onBeforeCompile=s=>{s.uniforms.uA=vmA;s.fragmentShader='uniform vec4 uA;\n'+LIT('bE=uA.rgb*(.78+.42*wn.y);bSun=uA.a;','.4')(s.fragmentShader)};return m};
