// Ilha PhysioLab: mundo voxel em three.js (personagens originais, luz macia, animação por cinemática inversa)
import {ICO,PAL} from './icons.js';
export async function createWorld(canvas){
const T=await import('./vendor/three.module.min.js');
const PI=Math.PI,{sin,cos,max,min,abs}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>max(a,min(b,v)),ez=k=>k*k*(3-2*k);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,200);

// ---------- voxels ----------
const base=new T.BoxGeometry(1,1,1,3,3,3),BP=base.attributes.position,BI=base.index;
const col=new T.Color();
class Vox{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];}
 add(x,y,z,w,h,d,c,r){r=r??min(w,h,d)*.16;r=min(r,w/2,h/2,d/2);const o=this.p.length/3;col.set(c);const H=[w/2,h/2,d/2];
  for(let i=0;i<BP.count;i++){const v=[BP.getX(i),BP.getY(i),BP.getZ(i)],q=[],nn=[];let l=0;
   for(let k=0;k<3;k++){const s=v[k]<0?-1:1,edge=abs(v[k])>.4,P=s*(edge?H[k]:H[k]-r),I=cl(P,-(H[k]-r),H[k]-r);nn[k]=P-I;q[k]=I;l+=nn[k]*nn[k];}
   l=Math.sqrt(l)||1;for(let k=0;k<3;k++){nn[k]/=l;q[k]+=nn[k]*r;}
   this.p.push(q[0]+x,q[1]+y,q[2]+z);this.n.push(...nn);this.c.push(col.r,col.g,col.b);}
  for(let i=0;i<BI.count;i++)this.i.push(BI.getX(i)+o);return this;}
 grid(cx,cy,cz,nx,ny,nz,s,f){for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){if(i&&j&&k&&i<nx-1&&j<ny-1&&k<nz-1)continue;const c=typeof f==='string'?f:f(i,j,k);if(c)this.add(cx+(i-(nx-1)/2)*s,cy+(j-(ny-1)/2)*s,cz+(k-(nz-1)/2)*s,s*.99,s*.99,s*.99,c);}return this;}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g;}
 mesh(m=mat,cast=true){const o=new T.Mesh(this.geo(),m);o.castShadow=cast;o.receiveShadow=true;return o;}}
const rim={value:.55};
const mk=(o={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0,...o});m.onBeforeCompile=s=>{s.uniforms.uRim=rim;s.fragmentShader='uniform float uRim;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*pow(1.0-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6)*uRim;\n#include <opaque_fragment>');};return m;};
const mat=mk(),glow=mk({emissive:'#ffcf6b',emissiveIntensity:0}),gloss=mk({roughness:.18}),glass=mk({transparent:true,opacity:.4,roughness:.1,depthWrite:false}),aqua=mk({transparent:true,opacity:.85,roughness:.12});
const box=(w,h,d,c,m=mat,r)=>new Vox().add(0,0,0,w,h,d,c,r).mesh(m);
const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);if(p)p.add(g);return g;};

// ---------- luz ----------
const hemi=new T.HemisphereLight('#d9f3ff','#ffcf9a',1.25),sun=new T.DirectionalLight('#ffe3b0',3),fill=new T.DirectionalLight('#7fd0ff',.7);
sun.position.set(9,17,11);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sun.shadow.radius=5;fill.position.set(-10,6,-6);
const lampL=[[-3,3.6],[3.6,-7.4],[-3.6,-7.4]].map(([x,z])=>{const l=new T.PointLight('#ffc36b',0,9,1.6);l.position.set(x,2.6,z);scene.add(l);return l;});
scene.add(hemi,sun,sun.target,fill);

// ---------- ilha ----------
const ST={plaza:[0,1.6],gym:[-8.2,.6],diet:[8.2,.6],day:[-3.3,7],games:[0,-7.6],lib:[6.6,-6],clin:[-6.6,-6]};
{const v=new Vox(),R0=12.4,key=(x,z)=>x+','+z,top={};
 const path=(x,z)=>{if(x*x+(z-1.6)*(z-1.6)<9)return 1;for(const k in ST){if(k==='plaza')continue;const [a,b]=ST[k],dx=a,dz=b-1.6,t=cl((x*dx+(z-1.6)*dz)/(dx*dx+dz*dz),0,1),ex=x-dx*t,ez2=z-1.6-dz*t;if(ex*ex+ez2*ez2<.75)return 1;}return 0;};
 for(let x=-14;x<=14;x++)for(let z=-14;z<=14;z++){const a=Math.atan2(z,x),r=Math.hypot(x,z),lim=R0+sin(a*3+1)*.7+sin(a*7)*.45;if(r>lim)continue;top[key(x,z)]=1;
  const pt=path(x,z);v.add(x,-.5-(pt?.06:0),z,1,1,1,pt?((x+z)%2?'#ffe0a3':'#ffd58c'):((x+z)%2?'#8edb62':'#7fd056'),.09);
  const dep=(lim-r)*.62+rnd()*1.3;for(let y=1;y<min(dep,7);y++)if(r>lim-3.2||y>dep-2.2)v.add(x,-.5-y,z,1,1,1,y<2?'#c98a55':y<4?'#a96f4e':(x+y)%3?'#7b6b8f':'#8f7fa5',.09);
  if(!pt&&r<lim-.6&&rnd()<.16){const c=['#ff7a45','#ffd23f','#ff9fb2','#ffffff','#c39bff'][rnd()*5|0],q=x+rnd()*.5-.25,w=z+rnd()*.5-.25;v.add(q,.14,w,.06,.28,.06,'#3d9a48');v.add(q,.33,w,.2,.13,.2,c,.05);v.add(q,.4,w,.08,.08,.08,'#fff3c4');}}
 // árvores
 const tree=(x,z,h,c)=>{for(let i=0;i<h;i++)v.add(x,.25+i*.5,z,.5,.5,.5,i%2?'#9a6238':'#8a5530');const y=h*.5+.6;for(let i=-2;i<=2;i++)for(let j=-1;j<=2;j++)for(let k=-2;k<=2;k++){const d=i*i+k*k+j*j*1.5;if(d>6.2||d<2.2||(d>5&&rnd()<.35))continue;v.add(x+i*.55,y+j*.55,z+k*.55,.56,.56,.56,c[(i+j+k+9)%c.length]);}};
 const O=['#ff9d5c','#ff8746','#ffb46b'],E=['#4fb85a','#3fa550','#6bcb63'],P=['#ffa9c0','#ff8fb0','#ffc4d3'];
 [[-11,-3.2,3,E],[3.6,8.2,2,P],[11,-3,3,O],[-3.6,-10.4,4,P],[-9.4,-8,3,O],[9.6,-7.8,3,P],[3.9,-10.2,4,E]].forEach(a=>tree(...a));
 // cercas e pedras
 for(const [x,z] of [[-3,9.6],[-2.2,10],[2,9.8],[9.6,6]])v.add(x,.2,z,.7,.45,.6,'#b9b3cc',.14).add(x+.45,.12,z+.2,.4,.3,.4,'#a7a0bd',.1);
 // ginásio
 {const [X,Z]=ST.gym;const z=Z-2.1;for(let i=0;i<5;i++)for(let j=0;j<4;j++)v.add(X-1.7+i*.85,.02,Z-.7+j*.85,.84,.12,.84,(i+j)%2?'#ff9d5c':'#ffb67d',.05);
  for(const s of[-2.3,2.3]){for(let i=0;i<7;i++)v.add(X+s,.25+i*.5,z,.5,.5,.5,i%2?'#14a3c7':'#0f8fb0');}
  for(let i=0;i<11;i++)v.add(X-2.5+i*.5,3.7,z,.5,.5,.6,i%2?'#ffd23f':'#ffbf2e');
  v.add(X,3.95,z+.3,1.7,.22,.22,'#3a4a68',.08);for(const s of[-.85,.85])v.add(X+s,3.95,z+.3,.3,.85,.6,'#ff6a4d',.1);
  for(let i=0;i<4;i++)v.add(X-1.5+i,.9,z-.15,.9,.9,.35,i%2?'#dff6ff':'#c3ebf8');for(let i=0;i<4;i++)v.add(X-1.5+i,1.85,z-.15,.9,.9,.35,i%2?'#c3ebf8':'#dff6ff');for(let i=0;i<4;i++)v.add(X-1.5+i,2.8,z-.15,.9,.9,.35,i%2?'#dff6ff':'#c3ebf8');
  for(let i=0;i<3;i++){v.add(X-1.6+i*.55,.45,z+.45,.16,.16,.5,'#3a4a68');for(const q of[-.22,.22])v.add(X-1.6+i*.55,.45,z+.45+q,.38,.38,.16,['#ffd23f','#9be15d','#ff7a45'][i],.08);}}
 // cozinha-horta
 {const [X,Z]=ST.diet,z=Z-2;for(let i=0;i<6;i++)for(let j=0;j<3;j++)v.add(X-2+i*.8,.4+j*.8,z-.3,.8,.8,.5,j?'#fff4dc':'#f0835a',.06);
  for(let i=0;i<8;i++)for(let k=0;k<3;k++)v.add(X-2.1+i*.6,2.95-k*.18,z+k*.5,.6,.22,.52,i%2?'#ffffff':'#f0433a',.05);
  v.add(X-1.1,1.65,z,.95,.95,.12,'#8a5230').add(X-1.1,1.65,z+.03,.75,.75,.12,'#bfeaf7');v.add(X+1.1,1.65,z,.95,.95,.12,'#8a5230').add(X+1.1,1.65,z+.03,.75,.75,.12,'#bfeaf7');
  for(let r=0;r<2;r++){const x0=X+(r?2.6:-2.6);v.add(x0,.2,Z+.4,1,.4,2.6,'#8a5230').add(x0,.36,Z+.4,.84,.2,2.4,'#5b3a2a');for(let i=0;i<4;i++){const q=Z-.55+i*.62;v.add(x0,.55,q,.24,.24,.24,r?'#ff8a3c':'#f0433a',.08);v.add(x0,.75,q,.1,.24,.1,'#3d9a48').add(x0+.12,.82,q,.2,.1,.1,'#6bcb63').add(x0-.12,.82,q,.2,.1,.1,'#6bcb63');}}
  for(let i=0;i<5;i++)v.add(X-1.5+i*.75,.86,Z+.2,.74,.14,1.1,i%2?'#d99a5b':'#e6ab6c',.04);for(const a of[-1.7,1.7])for(const b of[-.2,.6])v.add(X+a,.42,Z+b,.18,.8,.18,'#a96f3f');}
 // biblioteca: livros gigantes
 {const [X,Z]=ST.lib,z=Z-.6;const B=['#ff7a45','#14a3c7','#ffd23f','#8a5cc8','#14b8a6'];for(let i=0;i<5;i++){const h=[3.4,3.9,3.1,3.7,3.3][i];v.add(X-2+i,h/2,z,.96,h,1.9,B[i],.12);v.add(X-2+i,h-.5,z+.93,.7,.16,.12,'#fff3c4',.04).add(X-2+i,h-.8,z+.93,.7,.1,.12,'#fff3c4',.04).add(X-2+i,.5,z+.93,.7,.16,.12,'#fff3c4',.04);}
  v.add(X,.85,z+.95,1.1,1.7,.2,'#5b3a2a',.08).add(X+.3,.85,z+1.07,.14,.14,.1,'#ffd23f');v.add(X,4.25,z,2.2,.3,1.6,'#ffffff',.1).add(X,4.5,z,2,.3,1.5,'#14b8a6',.1);}
 // clínica
 {const [X,Z]=ST.clin,z=Z-.8;for(let i=0;i<5;i++)for(let j=0;j<3;j++)v.add(X-2+i,.5+j,z,1,1,2,(i+j)%2?'#ffffff':'#eef8fb',.07);
  for(let i=0;i<6;i++)v.add(X-2.5+i,3.15,z,1,.36,2.5,i%2?'#14b8a6':'#2dd4bf',.08);for(let i=0;i<4;i++)v.add(X-1.5+i,3.5,z,1,.36,1.7,i%2?'#2dd4bf':'#14b8a6',.08);
  v.add(X,.9,z+1,1.1,1.8,.2,'#14a3c7',.08).add(X,1.05,z+1.06,.7,.9,.16,'#bfeaf7',.05);for(const s of[-1.6,1.6])v.add(X+s,1.5,z+1,.95,.95,.16,'#14a3c7',.05).add(X+s,1.5,z+1.05,.72,.72,.14,'#bfeaf7',.05);
  ['.r.r.','rrrrr','rrrrr','.rrr.','..r..'].forEach((r,j)=>[...r].forEach((c,i)=>c==='r'&&v.add(X+(i-2)*.26,4.95-j*.26,z+.9,.26,.26,.26,'#ff5d62',.05)));}
 // fliperama: telão
 {const [X,Z]=ST.games,z=Z-1.5;v.add(X,2.7,z,6.2,5,.5,'#8a5cc8',.2).add(X,2.7,z+.14,5.6,4.4,.4,'#1b2a52',.12);for(let i=0;i<11;i++)v.add(X-3+i*.6,5.35,z,.6,.45,.7,i%2?'#ffd23f':'#ff7a45',.08);for(const s of[-3.2,3.2])for(let i=0;i<9;i++)v.add(X+s,.3+i*.6,z,.45,.6,.7,i%2?'#ff7a45':'#ffd23f',.08);}
 // diário: deck com banco
 {const [X,Z]=ST.day;for(let i=0;i<5;i++)v.add(X-1.6+i*.8,.03,Z,.79,.14,3,i%2?'#d99a5b':'#e6ab6c',.04);}
 // praça: anel
 for(let i=0;i<16;i++){const a=i/16*PI*2;v.add(cos(a)*2.45,.02,1.6+sin(a)*2.45,.55,.14,.55,i%2?'#14b8a6':'#ff7a45',.08);}
 const m=v.mesh();scene.add(m);
 const lv=new Vox(),pv=new Vox();[[-3,3.6],[3.6,-7.4],[-3.6,-7.4],[3,4.2],[-1,9.9],[5.4,4]].forEach(([x,z])=>{pv.add(x,.9,z,.14,1.8,.14,'#3a4a68').add(x,.1,z,.4,.2,.4,'#3a4a68');lv.add(x,2,z,.42,.46,.42,'#fff0bd',.12);pv.add(x,2.3,z,.52,.12,.52,'#3a4a68');});scene.add(lv.mesh(glow),pv.mesh());}
const clouds=[];for(let i=0;i<9;i++){const v=new Vox(),n=4+(rnd()*4|0);for(let k=0;k<n;k++)v.add((k-n/2)*1.1,rnd()*.7,rnd()*1.6-.8,1.5+rnd(),1.1+rnd()*.7,1.4+rnd(),'#ffffff',.4);const m=v.mesh(mat,false);m.receiveShadow=false;const a=i/9*PI*2;m.position.set(cos(a)*(17+rnd()*7),-7+rnd()*8-(sin(a)>0?4:0),sin(a)*(15+rnd()*5));m.userData={x:m.position.x,s:.3+rnd()*.5,o:rnd()*9};scene.add(m);clouds.push(m);}

// ---------- personagens ----------
const LK={1:{sk:'#d99566',hr:'#3b2430',sh:'#14a3c7',s2:'#0f86a8',pt:'#2b3a67',shoe:'#ff7a45',ir:'#6b3f1f',hair:'pony'},
 2:{sk:'#c98a5e',hr:'#f1f1f5',sh:'#ff8a3c',s2:'#e86f24',pt:'#5a6a86',shoe:'#7a4a2c',ir:'#3f6f8f',hair:'elder'},
 3:{sk:'#f0bd93',hr:'#a8452a',sh:'#4fb85a',s2:'#3c9c49',pt:'#6a4a8c',shoe:'#ffd23f',ir:'#3f7f4a',hair:'curl'},
 4:{sk:'#8f5a3c',hr:'#241a2b',sh:'#c3478f',s2:'#a23376',pt:'#2b3a67',shoe:'#ffd23f',ir:'#4a2a18',hair:'bun'},
 ana:{sk:'#8f5a3c',hr:'#241a2b',sh:'#ffffff',s2:'#14b8a6',pt:'#14b8a6',shoe:'#ffffff',ir:'#4a2a18',hair:'bun'}};
const L1=.42,L2=.42;
function person(k){const c=LK[k],root=G(),J=G(root),body=G(J,0,.92,0),spine=G(body),tor=G(spine);
 new Vox();tor.add(new Vox().grid(0,.36,0,4,4,3,.18,(i,j,z)=>j===0?c.s2:(k==='ana'&&z===2&&(i===1||i===2))?c.s2:(j===2&&k!=='ana')?c.s2:c.sh).add(0,.0,0,.68,.16,.5,c.pt,.06).mesh());
 const head=G(spine,0,.78,0),hv=new Vox();hv.add(0,.42,0,.86,.82,.8,c.sk,.24).add(0,.0,0,.24,.16,.24,c.sk,.06);for(const s of[-1,1])hv.add(s*.45,.4,0,.12,.22,.18,c.sk,.05);
 hv.add(0,.34,.43,.14,.12,.12,c.sk,.05);for(const s of[-1,1])hv.add(s*.29,.24,.395,.15,.09,.04,'#ff9a86',.02);
 const H=.17,hg=(x,y,z,s=H,q=c.hr)=>hv.add(x,y,z,s,s,s,q,s*.18);
 const cap=(yb,front)=>{for(let i=-3;i<=3;i++)for(let j=0;j<=3;j++)for(let z=-3;z<=3;z++){const x=i*.155,y=.4+j*.155,w=z*.15;const out=abs(i)===3||z===-3||j===3;if(!out||(abs(i)===3)+(j===3)+(abs(z)===3)>1&&(j===3||z===3))continue;if(z>=2&&j<front)continue;if(z>-2&&abs(i)===3&&j<1)continue;hg(x,y,w);}for(let i=-3;i<=3;i++)for(let j=yb;j<0;j++)hg(i*.155,.4+j*.155,-.45);};
 if(c.hair==='pony'){cap(-2,3);hv.add(0,.82,.42,.6,.17,.14,c.hr);hv.add(0,.66,-.6,.22,.2,.2,'#ffd23f');for(let i=0;i<5;i++)hg(0,.62-i*.15,-.74-(i<3?i*.05:.1),.26-i*.025);}
 if(c.hair==='elder'){for(let j=0;j<3;j++){for(let i=-3;i<=3;i++)hg(i*.155,.3+j*.155,-.45);for(const s of[-1,1])for(let z=-2;z<1;z++)hg(s*.46,.38+j*.13,z*.16);}hv.add(0,.2,.46,.42,.11,.12,c.hr,.05).add(-.2,.16,.45,.1,.12,.1,c.hr,.04).add(.2,.16,.45,.1,.12,.1,c.hr,.04);}
 if(c.hair==='curl'){for(let n=0;n<74;n++){const a=n*2.4,u=1-(n/74)*1.35,rr=Math.sqrt(max(0,1-u*u)),x=cos(a)*rr*.58,y=.46+u*.52,z=sin(a)*rr*.54-.06;if(z>.2&&y<.78)continue;hg(x,y,z,.25);}}
 if(c.hair==='bun'){cap(-1,3);hv.add(0,.8,.42,.62,.16,.14,c.hr);hv.add(0,1,-.12,.4,.34,.4,c.hr,.14).add(0,.88,-.12,.44,.08,.44,'#ffd23f',.04);}
 head.add(hv.mesh());
 const eyes=[];for(const s of[-1,1]){const e=G(head,s*.19,.45,.405);const w=box(.23,.29,.07,'#ffffff',gloss,.035);w.castShadow=false;const ir=G(e,0,0,.03);const v=new Vox().add(0,0,0,.155,.19,.05,c.ir,.025).add(0,0,.012,.095,.125,.05,'#1a1020',.022).add(.035,.05,.03,.05,.055,.03,'#ffffff',.012).add(-.03,-.05,.03,.025,.025,.03,'#ffffff',.01).mesh(gloss,false);ir.add(v);e.add(w);eyes.push({e,ir});}
 if(k==2){const v=new Vox();for(const s of[-1,1]){v.add(s*.19,.62,.47,.32,.035,.05,'#3a2a3f').add(s*.19,.28,.47,.32,.035,.05,'#3a2a3f').add(s*.035,.45,.47,.035,.34,.05,'#3a2a3f').add(s*.345,.45,.47,.035,.34,.05,'#3a2a3f');}head.add(v.mesh(gloss,false));}
 const brow=[];for(const s of[-1,1]){const b=box(.2,.055,.06,c.hr==='#f1f1f5'?'#e6e6ee':c.hr,mat,.02);b.position.set(s*.2,.69,.42);b.castShadow=false;head.add(b);brow.push(b);}
 const my=k==2?.09:.14,mouth=G(head,0,my,.41),smile=new Vox().add(0,-.02,0,.18,.04,.03,'#8a3038',.015).add(-.11,.01,0,.05,.05,.03,'#8a3038',.015).add(.11,.01,0,.05,.05,.03,'#8a3038',.015).mesh(mat,false),open=new Vox().add(0,-.01,0,.24,.13,.03,'#7a2230',.015).add(0,.035,.01,.2,.04,.03,'#ffffff',.01).add(0,-.05,.01,.12,.04,.03,'#ff8f9a',.01).mesh(mat,false),flat=new Vox().add(0,0,0,.18,.035,.03,'#8a3038',.015).mesh(mat,false),sad=new Vox().add(0,.01,0,.16,.04,.03,'#8a3038',.015).add(-.1,-.02,0,.05,.05,.03,'#8a3038',.015).add(.1,-.02,0,.05,.05,.03,'#8a3038',.015).mesh(mat,false);mouth.add(smile,open,flat,sad);
 const arm=s=>{const a=G(spine,s*.43,.62,0),v=new Vox();for(let i=0;i<2;i++)v.add(0,-.08-i*.18,0,.2,.19,.2,i?c.sk:c.sh);a.add(v.mesh());const f=G(a,0,-.35,0);f.add(new Vox().add(0,-.09,0,.17,.18,.17,c.sk).add(0,-.24,0,.17,.15,.17,c.sk).add(0,-.38,0,.21,.19,.2,c.sk,.08).mesh());return{a,f,s};};
 const leg=s=>{const a=G(body,s*.18,0,0);a.add(new Vox().add(0,-.1,0,.25,.22,.26,c.pt).add(0,-.31,0,.23,.24,.24,c.pt).mesh());const f=G(a,0,-L1,0);f.add(new Vox().add(0,-.1,0,.21,.22,.22,c.pt).add(0,-.3,0,.19,.2,.2,c.sk).mesh());const t=G(f,0,-L2,0);t.add(new Vox().add(0,.0,.07,.25,.18,.4,c.shoe,.07).add(0,-.075,.07,.27,.06,.42,'#ffffff',.03).mesh());return{a,f,t,s};};
 const o={k,root,J,body,spine,tor,head,eyes,brow,mouth,m:{smile,open,flat,sad},arms:[arm(1),arm(-1)],legs:[leg(1),leg(-1)],mood:4,bl:2+rnd()*3};return o;}
const DEF=()=>({y:.92,z:0,R:0,lx:0,lz:0,j:0,sq:1,br:0,a:[[0,.14,-.15],[0,.14,-.15]],f:[[.1,0,0],[.1,0,0]],hx:0,hy:0,hz:0,tw:0,open:0});
const wave01=t=>(1-cos(t))/2;
const POSE={
 idle(t){const p=DEF();p.br=.02*sin(t*2);p.lz=.03*sin(t);p.hz=-.05*sin(t);p.hy=.25*sin(t*.6);p.a[0][1]=.18+.03*sin(t*2);p.a[1][1]=.18+.03*sin(t*2);const w=t%9;if(w>6&&w<8.4){const k=ez(min(1,(w-6)*3,(8.4-w)*3));p.a[1]=[mix(0,-.2,k),mix(.14,2.4+.3*sin(t*12),k),mix(-.15,-.4,k)];p.open=k>.5;}return p;},
 squat(t){const p=DEF(),s=ez(wave01(t*1.7));p.y=.92-.43*s;p.z=-.3*s;p.lx=.6*s;p.hx=-.45*s;p.a=[[-1.95*s,.12,-.1],[-1.95*s,.12,-.1]];return p;},
 sts(t){const p=DEF(),s=ez(cl(wave01(t*1.5)*1.3-.15,0,1));p.y=mix(.92,.56,s);p.z=mix(0,-.46,s);p.lx=.75*sin(s*PI);p.hx=-.5*sin(s*PI);p.a=[[-.85,-.35,-1.7],[-.85,-.35,-1.7]];return p;},
 bridge(t){const p=DEF(),s=ez(wave01(t*1.6)),y=.34+.34*s;p.y=y;p.z=-.25;p.R=-(PI/2+Math.asin((y-.34)/.78));p.f=[[.1,.42,0],[.1,.42,0]];p.a=[[-.05,.3,0],[-.05,.3,0]];p.hx=.12;return p;},
 row(t){const p=DEF(),s=ez(wave01(t*2));p.f=[[.1,.16,0],[.1,-.16,0]];p.y=.88;p.lx=mix(.06,-.06,s);p.a=[[mix(-1.45,.75,s),.08,mix(-.05,-2.1,s)],[mix(-1.45,.75,s),.08,mix(-.05,-2.1,s)]];return p;},
 walk(t){const p=DEF(),u=t*4.2,F=a=>[.1+.17*max(0,sin(a)),-.34*cos(a),sin(a)>0?.35*cos(a):0];p.f=[F(u),F(u+PI)];p.y=.88+.03*cos(u*2);p.a=[[.65*-cos(u+PI),.1,-.5],[.65*-cos(u),.1,-.5]].map(x=>x);p.tw=.1*cos(u);p.lx=.06;return p;},
 bal(t){const p=DEF(),w=sin(t*2.3)*.09+sin(t*3.7)*.04;p.f=[[.1,0,0],[.44,.1,.3]];p.lz=w;p.a=[[0,1.35+w,-.1],[0,1.35-w,-.1]];p.hz=-w;return p;},
 breath(t){const p=DEF(),s=W.breath!=null?W.breath:wave01(t*1.05);p.br=.13*s;p.a=[[-.42,-.12,-1.75],[-.42,-.12,-1.75]];p.hx=-.12*s;p.j=0;p.shut=1;return p;},
 jump(t){const p=DEF(),u=(t*.75)%1;if(u<.3){const s=ez(u/.3);p.y=.92-.36*s;p.z=-.2*s;p.lx=.5*s;p.hx=-.3*s;p.a=[[.9*s,.2,-.3],[.9*s,.2,-.3]];p.sq=1-.05*s;}else if(u<.72){const k=(u-.3)/.42;p.j=1.15*4*k*(1-k);p.sq=1.07;p.a=[[-2.7,.3,-.1],[-2.7,.3,-.1]];p.f=[[.1,0,.4],[.1,0,.4]];p.open=1;}else{const s=sin((u-.72)/.28*PI);p.y=.92-.33*s;p.z=-.2*s;p.lx=.45*s;p.a=[[-.8*s,.3,-.4],[-.8*s,.3,-.4]];p.sq=1-.07*s;}return p;},
 cycle(t){const p=DEF(),u=t*4,F=a=>[.42-.16*sin(a),.18+.16*cos(a),.12];p.y=1.06;p.z=-.12;p.lx=.42;p.hx=-.3;p.f=[F(u),F(u+PI)];p.a=[[-1.35,.03,-.3],[-1.35,.03,-.3]];p.lz=.03*sin(u);return p;},
 stretch(t){const p=DEF(),s=sin(t*1.1),q=ez(abs(s)),d=s>0?1:-1;p.lz=-d*.42*q;p.hz=-d*.1*q;const up=[0,mix(.14,2.75,q),-.1],lo=[0,mix(.14,.35,q),-1.2*q];p.a=d>0?[lo,up]:[up,lo];p.lz=d*-.42*q;return p;},
 cheer(t){const p=DEF(),u=t*7;p.j=.32*abs(sin(u));p.sq=1+.05*sin(u*2);p.a=[[0,2.5+.3*sin(u*1.5),-.3],[0,2.5-.3*sin(u*1.5),-.3]];p.open=1;p.hz=.12*sin(u);return p;},
 eat(t){const p=DEF(),s=ez(wave01(t*2.2));p.a[1]=[-1.1*s-.3,-.2*s,-1.8*s-.3];p.hx=.1*s;p.open=s>.5;return p;},
 drink(t){const p=DEF(),s=ez(wave01(t*1.6));p.a[0]=[-1.35*s-.3,-.2*s,-1.7*s-.4];p.hx=-.25*s;return p;},
 think(t){const p=DEF();p.a[0]=[-.9,-.35,-2.1];p.a[1]=[-.55,-.3,-1.6];p.hz=.12+.05*sin(t);p.hx=-.1;return p;}};
const cur=new WeakMap();
function lerpP(a,b,k){if(typeof b==='number')return mix(a??b,b,k);if(Array.isArray(b))return b.map((x,i)=>lerpP(a?.[i],x,k));return b;}
function apply(o,name,t,dt,snap){const q=POSE[name](t);let c=cur.get(o);const k=snap||!c?1:1-Math.exp(-dt*14);if(!c)c=q;const p={};for(const key in q)p[key]=typeof q[key]==='boolean'?q[key]:lerpP(c[key],q[key],k);cur.set(o,p);
 o.J.position.y=p.j;const sq=p.sq;o.J.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));o.body.position.set(0,p.y,p.z);o.body.rotation.x=p.R;o.spine.rotation.set(p.lx,p.tw,p.lz);o.tor.scale.set(1+p.br*.7,1+p.br*.25,1+p.br);o.head.position.y=.78+p.br*.2;o.head.rotation.set(p.hx,p.hy+(o.look||0),p.hz);
 o.arms.forEach((a,i)=>{a.a.rotation.set(p.a[i][0],0,a.s*p.a[i][1]);a.f.rotation.x=p.a[i][2];});
 o.legs.forEach((l,i)=>{const dy=p.f[i][0]-p.y,dz=p.f[i][1]-p.z,len=min(Math.hypot(dy,dz),L1+L2-.002),th=Math.atan2(-dz,-dy),A=Math.acos(cl((L1*L1+len*len-L2*L2)/(2*L1*len),-1,1)),a1=th-A,ky=-L1*cos(a1),kz=-L1*sin(a1),ty=dy*len/Math.hypot(dy,dz),tz=dz*len/Math.hypot(dy,dz),a2=Math.atan2(-(tz-kz),-(ty-ky));l.a.rotation.x=a1-p.R;l.f.rotation.x=a2-a1;l.t.rotation.x=p.f[i][2]-a2;});
 o.bl-=dt;let b=1;if(o.bl<.14){b=abs(o.bl/.07-1);if(o.bl<=0)o.bl=2+Math.random()*3.5;}if(p.shut>.5)b=.12;o.eyes.forEach(e=>{e.e.scale.y=max(.1,b*(o.mood<2?.8:1));e.ir.position.set(.025*sin(t*.7)+(o.look||0)*.05,.012*cos(t*.9),.03);});
 const m=o.mood,op=p.open>.5||m>=5;o.m.open.visible=op;o.m.smile.visible=!op&&m===4;o.m.flat.visible=!op&&m===3;o.m.sad.visible=!op&&m<3;o.brow.forEach((x,i)=>{const s=i?1:-1;x.rotation.z=m<3?s*.3:s*-.06;x.position.y=.69+(op?.04:0)+(m<3?-.01:0);});}

// adereços dos exercícios
const props={};const pr=(n,f)=>{const g=G(scene);f(g);g.visible=false;props[n]=g;};
pr('sts',g=>g.add(new Vox().add(0,.42,-.62,.8,.12,.62,'#8a5cc8').add(0,.95,-.9,.8,.9,.12,'#a57be0').add(-.32,.2,-.38,.1,.4,.1,'#5b3a2a').add(.32,.2,-.38,.1,.4,.1,'#5b3a2a').add(-.32,.2,-.86,.1,.4,.1,'#5b3a2a').add(.32,.2,-.86,.1,.4,.1,'#5b3a2a').mesh()));
pr('bridge',g=>{const v=new Vox();for(let i=0;i<6;i++)v.add(0,.05,-1.55+i*.45,1.3,.1,.44,i%2?'#14b8a6':'#2dd4bf',.04);g.add(v.mesh());});
let wheel,crank;pr('cycle',g=>{g.add(new Vox().add(0,.96,-.28,.42,.12,.4,'#3a2a3f').add(0,.62,-.2,.12,.6,.12,'#ff7a45').add(0,.42,.2,.12,.12,1,'#ff7a45').add(0,.85,.62,.12,.95,.12,'#ff7a45').add(0,1.32,.6,.8,.1,.1,'#3a2a3f').add(0,.08,-.35,.7,.12,.14,'#3a4a68').add(0,.08,.85,.7,.12,.14,'#3a4a68').add(0,.25,-.3,.12,.4,.12,'#ff7a45').mesh());wheel=new Vox();for(let i=0;i<10;i++){const a=i/10*PI*2;wheel.add(0,cos(a)*.34,sin(a)*.34,.12,.2,.2,i%2?'#ffd23f':'#3a4a68');}wheel=wheel.mesh();wheel.position.set(0,.45,.72);g.add(wheel);});
const band=[];pr('row',g=>{g.add(new Vox().add(0,.8,1.95,.2,1.6,.2,'#3a4a68').add(0,.08,1.95,.8,.16,.5,'#3a4a68').add(0,1.36,1.85,.34,.2,.2,'#ffd23f').mesh());});for(let i=0;i<2;i++){const b=box(1,1,1,'#ff5d62',mat,.1);b.visible=false;scene.add(b);band.push(b);}
pr('bal',g=>g.add(new Vox().add(.18,.02,0,.7,.1,.7,'#ffd23f',.04).mesh()));

// ---------- elenco ----------
const cast={};for(const k of[1,2,3,4,'ana']){cast[k]=person(k);scene.add(cast[k].root);}
cast.ana.root.position.set(ST.clin[0]+2.9,0,ST.clin[1]+1.7);cast.ana.root.rotation.y=.65;
let hero=cast[1],heroId=1;const HOME={1:[-4.6,2.4],2:[5,1.4],3:[4.2,-2.6],4:[-7.6,3.6]};
const bug=G(scene),wings=[];{bug.add(new Vox().add(0,0,0,.12,.36,.14,'#10294a',.05).add(0,.27,.02,.26,.24,.22,'#ffd23f',.08).add(-.07,.29,.13,.09,.12,.04,'#ffffff',.02).add(.07,.29,.13,.09,.12,.04,'#ffffff',.02).add(-.06,.29,.15,.05,.07,.03,'#10294a',.01).add(.06,.29,.15,.05,.07,.03,'#10294a',.01).add(-.08,.45,0,.03,.14,.03,'#10294a').add(.08,.45,0,.03,.14,.03,'#10294a').mesh());
 const W4=['.ttt','yytl','yyll','.gll','.gg.'],cc={t:'#14b8a6',y:'#ffd23f',l:'#14a3c7',g:'#9be15d'};for(const s of[-1,1]){const w=G(bug,s*.06,0,0),v=new Vox();W4.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')v.add(s*(.08+(3-i)*0+i*.13),.26-j*.13,0,.13,.13,.05,cc[ch],.02);}));w.add(v.mesh());wings.push([w,s]);}bug.scale.setScalar(.85);}

// ---------- palcos dinâmicos ----------
const stage={food:G(scene),game:G(scene),bars:G(scene),graph:G(scene),water:G(scene)};
const wipe=g=>{for(const c of[...g.children]){g.remove(c);c.traverse(x=>x.geometry&&x.geometry.dispose());}};
const iconGeo={};const icon=(id,s=.1)=>{const k=id+s;if(!iconGeo[k]){const v=new Vox();ICO[id].forEach((r,y)=>[...r].forEach((c,x)=>PAL[c]&&v.add((x-3.5)*s,(3.5-y)*s,0,s,s,s*1.7,PAL[c],s*.16)));iconGeo[k]=v.geo();}const m=new T.Mesh(iconGeo[k].clone(),mat);m.castShadow=true;return m;};
{const g=stage.water,[X,Z]=ST.day;g.position.set(X+.9,0,Z-.5);const v=new Vox().add(0,.15,0,1.5,.3,1.5,'#3a4a68',.08).add(0,2.75,0,1.5,.22,1.5,'#14a3c7',.08);g.add(v.mesh());const w=box(1.2,1,1.2,'#35b6e6',aqua,.06);w.position.y=.3;g.add(w);const gl=box(1.36,2.4,1.36,'#dff6ff',glass,.1);gl.position.y=1.5;gl.castShadow=false;g.add(gl);g.userData={w,l:.5,t:.5};}
const conf=new T.InstancedMesh(new Vox().add(0,0,0,.13,.13,.05,'#ffffff').geo(),mat,90);conf.frustumCulled=false;const CF=[];for(let i=0;i<90;i++){CF.push({l:0,p:new T.Vector3(),v:new T.Vector3(),r:0});conf.setColorAt(i,new T.Color(['#ffd23f','#9be15d','#14b8a6','#14a3c7','#ff7a45','#ff9fb2'][i%6]));conf.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));}scene.add(conf);

// ---------- câmera ----------
const VIEW={home:{c:[0,1.7,-.4],w:24,h:16,mw:19,az:.0,el:.6},gym:{c:[ST.gym[0],1.55,ST.gym[1]+.2],w:4.6,h:4.3,az:.12,el:.2},diet:{c:[ST.diet[0],1.45,ST.diet[1]],w:5,h:3.7,az:-.1,el:.3},day:{c:[ST.day[0]-.1,1.45,ST.day[1]],w:4.2,h:3.7,az:.15,el:.2},games:{c:[ST.games[0],2.85,ST.games[1]-1.2],w:7.6,mw:7.2,h:5.9,az:0,el:.07},lib:{c:[ST.lib[0],1.9,ST.lib[1]+.6],w:6,h:5,az:-.5,el:.2},clin:{c:[ST.clin[0]+.75,1.9,ST.clin[1]+1.2],w:6.6,h:5.4,az:.8,el:.24},graph:{c:[-.4,14.5,2],w:9.6,h:8.6,az:0,el:.05}};
const SPOT={home:[0,1.8,0],gym:[ST.gym[0],ST.gym[1]+.45,0],diet:[ST.diet[0]-.1,ST.diet[1]-.95,0],day:[ST.day[0]-.85,ST.day[1]+.2,.2],games:[ST.games[0]-3.7,ST.games[1]+.7,.4],lib:[ST.lib[0]-1,ST.lib[1]+1.9,-.4],clin:[ST.clin[0]+2.6,ST.clin[1]+1.7,.75],graph:[0,1.8,0]};
const EY={squat:.75,sts:.8,bridge:1.45,row:1,walk:.75,bal:.15,breath:.2,jump:.45,cycle:.95,stretch:.05};
const cs={c:new T.Vector3(0,1.1,.4),d:60,az:.6,el:.5,ox:0,oy:0},free={l:0,t:0,r:0,b:0};let ua=0,ue=0,uz=1,first=1;
const W={ready:true,view:'home',pose:'idle',playing:true,calm:false,breath:null,spots:[],speed:1,stage,cast,night:false,
 size(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;R.setPixelRatio(min(devicePixelRatio||1,W.lite?1:2));R.setSize(w,h,false);cam.aspect=w/h;},
 setFree(f){Object.assign(free,f);},
 go(v){if(v!==W.view){ua=ue=0;uz=1;}W.view=v;const s=SPOT[v];hero.goal=[s[0],s[1],s[2]];const d=Math.hypot(s[0]-hero.root.position.x,s[1]-hero.root.position.z);hero.v=max(4,d/1.3);if(W.calm)hero.snap=1;stage.food.visible=v==='diet';stage.game.visible=v==='games';stage.bars.visible=v==='clin';stage.graph.visible=v==='graph';if(v!=='games')W.breath=null;const A=cast.ana,c=v==='clin';A.goal=c?[ST.clin[0]+3.6,ST.clin[1]+.7,.7]:[ST.clin[0]+.2,ST.clin[1]+1.7,.2];A.v=4;if(W.calm)A.snap=1;},
 setPose(p){W.pose=p;W.t0=W.time;},
 setHero(id){if(cast[id]===hero)return;const h=HOME[heroId];hero.goal=[h[0],h[1],.3];hero.v=6;if(W.calm)hero.snap=1;heroId=id;hero=cast[id];W.go(W.view);},
 mood(m){hero.mood=m||4;},water(k){stage.water.userData.t=cl(k,0,1);},
 orbit(dx,dy){ua=cl(ua+dx,-1.5,1.5);ue=cl(ue+dy,-.45,.5);},zoom(k){uz=cl(uz*k,.55,1.5);},
 cheer(ms=1600){W.ch=W.time+ms/1000;},
 confetti(x,y,z){if(W.calm)return;const h=hero.root.position;CF.forEach(c=>{c.l=1.3+Math.random();c.p.set((x??h.x),(y??1.8),(z??h.z));c.v.set(Math.random()*5-2.5,3+Math.random()*4,Math.random()*4-1);c.r=Math.random()*6;});},
 foods(ids){const g=stage.food;wipe(g);const n=ids.length;ids.forEach((id,i)=>{const m=icon(id,.105);m.position.set(ST.diet[0]+(i-(n-1)/2)*min(1,3.6/max(1,n)),1.42,ST.diet[1]+.45);m.userData={y:1.42,o:i*.8};m.scale.setScalar(.01);g.add(m);});},
 bars(pr,col){const g=stage.bars;wipe(g);pr.forEach((s,i)=>{const v=new Vox(),n=max(1,Math.round(s/12));for(let j=0;j<n;j++)v.add(0,.17+j*.33,0,.42,.32,.42,i===pr.length-1?'#ffd23f':j%2?'#2dd4bf':'#14b8a6');const m=v.mesh();m.position.set(ST.clin[0]-.95+i*.44,0,ST.clin[1]+1.9);m.userData={o:i*.09,b:W.time};m.scale.y=.01;g.add(m);});},
 // jogos
 gameClear(){wipe(stage.game);W.tg=null;W.flower=null;W.breath=null;},
 cards(ids){W.gameClear();const n=ids.length,cols=n<=6?3:n<=8?4:n<=12?4:n<=16?4:5,rows=Math.ceil(n/cols),s=min(5.2/cols,4.05/rows),L=[];ids.forEach((id,i)=>{const g=G(stage.game,ST.games[0]+(i%cols-(cols-1)/2)*s,2.7+((rows-1)/2-(i/cols|0))*s,ST.games[1]-.75);const z=s*.86;g.add(new Vox().add(0,0,-.05,z,z,.16,'#14a3c7',.1).add(0,0,-.15,z*.45,z*.45,.06,'#ffd23f',.03).add(0,0,.06,z*.94,z*.94,.08,'#fff6dd',.04).mesh());const ic=icon(id,z*.085);ic.position.z=.14;ic.castShadow=false;g.add(ic);g.userData={up:1,s:z};g.rotation.y=0;L.push(g);});W.cardL=L;return L;},
 target(px){W.gameClear();const g=G(stage.game,ST.games[0]+(Math.random()-.5)*4.2,2.7+(Math.random()-.5)*3.1,ST.games[1]-.6),s=px;const v=new Vox();v.grid(0,0,0,3,3,1,s/3,(i,j)=>i===1&&j===1?'#ffd23f':'#ff7a45');v.add(-s*.17,s*.08,s*.2,s*.13,s*.18,.04,'#ffffff',.02).add(s*.17,s*.08,s*.2,s*.13,s*.18,.04,'#ffffff',.02).add(-s*.16,s*.07,s*.22,s*.07,s*.11,.04,'#10294a',.01).add(s*.18,s*.07,s*.22,s*.07,s*.11,.04,'#10294a',.01);g.add(v.mesh());g.scale.setScalar(.01);g.userData={s,pop:1};W.tg=g;return g;},
 bloom(){W.gameClear();const g=G(stage.game,ST.games[0],2.7,ST.games[1]-.4);for(let i=0;i<14;i++){const p=G(g);p.rotation.z=i/14*PI*2;const v=new Vox();for(let j=0;j<3;j++)v.add(0,.55+j*.3,-j*.05,.34-j*.03,.3,.24,['#ffd23f','#ff9d5c','#ff7a45'][j],.07);const m=v.mesh();p.add(m);}g.add(new Vox().grid(0,0,.05,3,3,2,.26,(i,j)=>(i+j)%2?'#2dd4bf':'#14b8a6').mesh());W.flower=g;return g;},
 graph(N,E){const g=stage.graph;wipe(g);const C={c:'#14a3c7',e:'#ff7a45',o:'#14b8a6',l:'#a8b4c8',t:'#8a5cc8',n:'#ffd23f'},out={};N.forEach(n=>{const s=n.r,m=new Vox().grid(0,0,0,2,2,2,s/2,C[n.c]).mesh();m.position.set(n.x,15.2+n.y,2+n.z);m.userData={o:n.x,y:15.2+n.y};g.add(m);out[n.id]=m;});
  E.forEach(([a,b,w,c])=>{const A=out[a].position,B=out[b].position,d=A.distanceTo(B),m=box(w,w,d,C[c]||'#ffffff',mat,w*.2);m.position.copy(A).lerp(B,.5);m.lookAt(B);m.castShadow=false;g.add(m);const q=box(.13,.13,.13,'#ffffff',mat,.03);q.userData={A,B,o:Math.random()};g.add(q);});return out;},
 setNight(n){W.night=n;const k=n?1:0;hemi.intensity=mix(1.25,.95,k);hemi.color.set(n?'#6f8fe0':'#d9f3ff');hemi.groundColor.set(n?'#5a4a8a':'#ffcf9a');sun.intensity=mix(3,1.35,k);sun.color.set(n?'#d3d6ff':'#ffe3b0');fill.intensity=mix(.7,.35,k);glow.emissiveIntensity=mix(0,2.2,k);lampL.forEach(l=>l.intensity=k*22);rim.value=mix(.55,.8,k);},
 hit(x,y){const r=canvas.getBoundingClientRect(),v=new T.Vector3(hero.root.position.x,1.4,hero.root.position.z).project(cam);return Math.hypot((v.x+1)/2*r.width-x,(1-v.y)/2*r.height-y)<60;},
 pinPos:k=>{const h={gym:4.7,diet:3.9,day:3.6,games:6.1,lib:5.2,clin:5.6}[k];return new T.Vector3(ST[k][0],h,ST[k][1]-(k==='games'||k==='gym'||k==='diet'?1.5:.5));},
 Vec:T.Vector3,time:0};
const tv=new T.Vector3(),M4=new T.Matrix4(),QQ=new T.Quaternion(),EE=new T.Euler(),SS=new T.Vector3(),UP=new T.Vector3(0,1,0);
let last=0;
function frame(ts){requestAnimationFrame(frame);if(document.hidden||!canvas.isConnected||!canvas.clientWidth)return;let dt=min(.05,(ts-last)/1000||.016);last=ts;W.time+=dt;const t=W.time,calm=W.calm,am=calm?0:t;
 if(W.playing)W.pt=(W.pt||0)+dt*W.speed;
 // atores
 for(const k in cast){const o=cast[k],r=o.root;let name='idle',tt=am+(k==='ana'?4:+k*2.3);
  if(o.goal){const [gx,gz,gy]=o.goal,dx=gx-r.position.x,dz=gz-r.position.z,d=Math.hypot(dx,dz);if(o.snap||d<.06){r.position.set(gx,0,gz);o.snap=0;o.goal=null;o.face=gy;}else{const s=min(d,o.v*dt);r.position.x+=dx/d*s;r.position.z+=dz/d*s;o.face=Math.atan2(dx,dz);name='walk';tt=t*1.5;}}
  if(name!=='walk'&&o===hero){if(W.ch>t){name='cheer';tt=calm?.22:t;}else if(W.pose!=='idle'){name=W.pose;tt=W.pt||0;}o.face=(SPOT[W.view][2])+(W.view==='gym'&&EY[name]!=null?EY[name]:0);}
  if(o.face!=null){let d=o.face-r.rotation.y;d=Math.atan2(sin(d),cos(d));r.rotation.y+=d*(calm?1:1-Math.exp(-dt*9));}
  o.look=o===hero&&name==='idle'&&W.view==='diet'?0:0;apply(o,name,tt,dt,calm);o.now=name;}
 for(const k in props){const on=hero.now===k&&W.view==='gym';props[k].visible=on;if(on){props[k].position.copy(hero.root.position);props[k].rotation.y=hero.root.rotation.y;}}
 if(wheel)wheel.rotation.x=(W.pt||0)*4;
 const rowOn=props.row.visible;band.forEach((b,i)=>{b.visible=rowOn;if(!rowOn)return;hero.root.updateMatrixWorld(true);const a=hero.arms[i].f.localToWorld(new T.Vector3(0,-.38,.08)),c=props.row.localToWorld(new T.Vector3((i?-1:1)*.1,1.36,1.75));b.position.copy(a).lerp(c,.5);b.scale.set(.06,.06,a.distanceTo(c));b.lookAt(c);});
 // mascote
 const hp=hero.root.position,bx=hp.x+1.25*cos(am*.7),by=3.2+.22*sin(am*1.9)+hero.J.position.y*.5,bz=hp.z-.5+.35*sin(am*.7);if(calm)bug.position.set(hp.x+1.1,2.6,hp.z+.2);else bug.position.lerp(tv.set(bx,by,bz),1-Math.exp(-dt*2.6));bug.rotation.y=.35*sin(am*.7);wings.forEach(([w,s])=>w.rotation.y=s*(calm?-.35:-.2-.75*abs(sin(t*9))));
 clouds.forEach(c=>{c.position.x=c.userData.x+2.2*sin(am*.08*c.userData.s+c.userData.o);});
 const wu=stage.water.userData;wu.l+=(wu.t-wu.l)*(calm?1:1-Math.exp(-dt*3));wu.w.scale.y=max(.02,wu.l*2.3);wu.w.position.y=.3+wu.w.scale.y/2+(calm?0:.015*sin(t*3));
 if(stage.food.visible)stage.food.children.forEach(m=>{const s=m.scale.x+(1-m.scale.x)*(1-Math.exp(-dt*8));m.scale.setScalar(s);m.position.y=m.userData.y+(calm?0:.05*sin(t*2.2+m.userData.o));m.rotation.y=calm?0:.45*sin(t*.9+m.userData.o);});
 if(stage.bars.visible)stage.bars.children.forEach(m=>{const k=cl((t-m.userData.b-m.userData.o)*2.2,0,1);m.scale.y=calm?1:max(.01,ez(k)*(1+.12*sin(k*PI)));});
 if(stage.game.visible){if(W.cardL&&stage.game.children.includes(W.cardL[0]))W.cardL.forEach(c=>{const g=c.userData.up?0:PI;c.rotation.y+=(g-c.rotation.y)*(calm?1:1-Math.exp(-dt*11));const s=c.userData.ok?1+.05*sin(am*4):1;c.scale.setScalar(s);});
  if(W.tg){const s=W.tg.scale.x;W.tg.scale.setScalar(calm?1:s+(1-s)*(1-Math.exp(-dt*18)));W.tg.rotation.z=calm?0:.12*sin(t*6);}
  if(W.flower){const s=.62+.75*(W.breath||0);W.flower.scale.setScalar(s);W.flower.rotation.z=calm?0:t*.08;}}
 if(stage.graph.visible)stage.graph.children.forEach(m=>{const u=m.userData;if(u.A){const k=calm?.5:(t*.28+u.o)%1;m.position.copy(u.A).lerp(u.B,k);}else if(u.y&&!calm)m.rotation.y=.25*sin(t*.6+u.o);});
 let any=0;CF.forEach((c,i)=>{if(c.l<=0)return;any=1;c.l-=dt;c.v.y-=11*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<.1&&W.view!=='graph'){c.p.y=.1;c.v.multiplyScalar(.5);c.v.y=0;}c.r+=dt*7;QQ.setFromEuler(EE.set(c.r,c.r*.7,0));const s=c.l>0?min(1,c.l*2):0;M4.compose(c.p,QQ,SS.set(s,s,s));conf.setMatrixAt(i,M4);});if(any)conf.instanceMatrix.needsUpdate=true;
 // câmera: enquadra o conteúdo na área livre
 const V=VIEW[W.view],cw=canvas.clientWidth||1,ch=canvas.clientHeight||1,fw=max(60,cw-free.l-free.r),fh=max(60,ch-free.t-free.b),th=Math.tan(cam.fov*PI/360),vw=(fw<600&&V.mw)||V.w;
 const D=max(V.h/(2*th*(fh/ch)),vw/(2*th*(cw/ch)*(fw/cw)))*uz+1.2,k=calm||first?1:1-Math.exp(-dt*3.4);first=0;
 cs.c.lerp(tv.set(...V.c),k);cs.d=mix(cs.d,D,k);cs.az=mix(cs.az,V.az+ua+(calm||W.view==='games'?0:.035*sin(t*.35)),k);cs.el=mix(cs.el,cl(V.el+ue,.02,1.3),k);
 cs.ox=mix(cs.ox,cw/2-(free.l+fw/2),k);cs.oy=mix(cs.oy,ch/2-(free.t+fh/2),k);
 cam.position.set(cs.c.x+cs.d*sin(cs.az)*cos(cs.el),cs.c.y+cs.d*sin(cs.el),cs.c.z+cs.d*cos(cs.az)*cos(cs.el));cam.lookAt(cs.c);cam.setViewOffset(cw,ch,cs.ox,cs.oy,cw,ch);cam.updateProjectionMatrix();
 R.render(scene,cam);
 for(const s of W.spots){const p=s.get();tv.copy(p).project(cam);const x=(tv.x+1)/2*cw,y=(1-tv.y)/2*ch,vis=tv.z<1&&x>free.l-10&&x<cw-free.r+10&&y>free.t+18&&y<ch-free.b+6;s.el.style.visibility=vis?'visible':'hidden';let cx=x;if(s.pad)cx=cl(x,free.l+s.pad,cw-free.r-s.pad);s.el.style.transform=`translate(-50%,-50%) translate(${cx.toFixed(1)}px,${y.toFixed(1)}px)`;if(s.size){const px=s.size*ch/(2*th*cam.position.distanceTo(p));s.el.style.width=s.el.style.height=max(44,px).toFixed(0)+'px';}}
 W.fps=(W.fps||60)*.96+.04/dt;W.moving=!!hero.goal;}
new ResizeObserver(()=>W.size()).observe(canvas);W.size();W.setNight(false);W.go('home');for(const k of[2,3,4]){cast[k].root.position.set(HOME[k][0],0,HOME[k][1]);}hero.root.position.set(0,0,1.8);hero.goal=null;requestAnimationFrame(frame);
return W;}
