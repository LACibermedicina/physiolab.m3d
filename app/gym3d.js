// PhysioLab Academia: demonstração 3D dos exercícios (mesmo personagem voxel da Ilha; poses por cinemática inversa)
export async function criarGinasio(canvas){
const T=await import('./vendor/three.module.min.js');
const PI=Math.PI,{sin,cos,max,min,abs}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>max(a,min(b,v)),ez=k=>k*k*(3-2*k);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
const scene=new T.Scene();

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


// ---------- movimentos de academia ----------
const PH=PI/2,bra=(d,b,o)=>{const u=.35,f=.38;d=cl(d,.12,.72);const A=Math.acos(cl((u*u+d*d-f*f)/(2*u*d),-1,1)),B=Math.acos(cl((f*f+d*d-u*u)/(2*f*d),-1,1));return[b+A,o,-(A+B)];},s17=t=>ez(wave01(t*1.7));
const chao=(p,H,fz,fy)=>{const al=Math.asin(cl((H-fy)/1.46,-1,1));p.R=PH-al;p.y=fy+.84*sin(al);p.z=fz+.84*cos(al);p.f=[[fy,fz,1.2],[fy,fz,1.2]];return p.R;};
Object.assign(POSE,{
 goblet(t){const p=POSE.squat(t);p.a=[[-.75,-.42,-1.95],[-.75,-.42,-1.95]];p.hx*=.7;return p;},
 lunge(t){const p=DEF(),s=s17(t);p.y=.86-.32*s;p.f=[[.1,.36,0],[.2,-.42,.75]];p.z=-.02;p.lx=.08;p.a=[[-.08,.16,-.1],[-.08,.16,-.1]];return p;},
 rdl(t){const p=DEF(),s=s17(t);p.y=.9-.05*s;p.z=-.26*s;p.lx=1.2*s;p.hx=-.45*s;const a=-1.2*s-.12;p.a=[[a,.05,-.05],[a,.05,-.05]];return p;},
 legpress(t){const p=DEF(),s=s17(t),l=mix(.8,.44,s);p.R=-.8;p.y=.52;p.z=-.42;p.f=[0,1].map(()=>[.52+l*.72,-.42+l*.69,-.85]);p.a=[[.35,.22,-.5],[.35,.22,-.5]];p.hx=.35;return p;},
 legext(t){const p=DEF(),s=s17(t),a=mix(-.12,1.4,s);p.y=.66;p.z=-.2;p.lx=-.12;p.f=[0,1].map(()=>[.66-.42*cos(a),.21+.42*sin(a),-a*.85]);p.a=[[.1,.16,-.35],[.1,.16,-.35]];return p;},
 legcurl(t){const p=POSE.legext(t),s=s17(t),a=mix(1.32,-.35,s);p.f=[0,1].map(()=>[.66-.42*cos(a),.21+.42*sin(a),-a*.85]);return p;},
 wallpush(t){const p=DEF(),s=s17(t),q=mix(.2,.47,s);p.R=q;p.y=.1+.84*cos(q);p.z=.84*sin(q);p.f=[[.1,0,.12],[.1,0,.12]];const b=bra(1.0-1.46*sin(q),-PH-q,.12);p.a=[b,[...b]];p.hx=-q*.5;return p;},
 pushup(t){const p=DEF(),s=s17(t),H=mix(.76,.37,s),r=chao(p,H,-1.0,.18),b=bra(H-.08,-r,.2);p.a=[b,[...b]];p.hx=-.35;return p;},
 plank(t){const p=DEF(),r=chao(p,.47+.006*sin(t*2),-1.0,.18);p.a=[[-r,.05,-1.5],[-r,.05,-1.5]];p.hx=-.2;p.br=.02*sin(t*2);return p;},
 bench(t){const p=DEF(),s=s17(t);p.R=-PH;p.y=.68;p.z=.05;p.f=[[.1,.5,0],[.1,.5,0]];const b=bra(mix(.71,.24,s),-PH,.32);p.a=[b,[...b]];return p;},
 press(t){const p=DEF(),s=s17(t),b=bra(mix(.24,.71,s),-PI,.3);p.a=[b,[...b]];return p;},
 pulldown(t){const p=DEF(),s=s17(t),b=bra(mix(.71,.24,s),-PI+.12,.42);p.y=.6;p.z=-.05;p.lx=-.12;p.f=[[.1,.4,0],[.1,.4,0]];p.a=[b,[...b]];p.hx=-.12;return p;},
 crow(t){const p=DEF(),s=s17(t);p.y=.5;p.z=-.32;p.f=[[.36,.44,-.8],[.36,.44,-.8]];p.lx=mix(.14,-.06,s);const a=[mix(-1.5,.6,s),.06,mix(-.05,-2.1,s)];p.a=[a,[...a]];return p;},
 curl(t){const p=DEF(),s=s17(t),a=[-.22*s,.1,mix(-.08,-2.35,s)];p.a=[a,[...a]];return p;},
 pushdown(t){const p=DEF(),s=s17(t),a=[-.12,.02,mix(-2.05,-.18,s)];p.lx=.08;p.a=[a,[...a]];return p;},
 deadbug(t){const p=DEF(),s=s17(t),k=Math.floor(t*1.7/(2*PI))%2;p.R=-PH;p.y=.34;p.z=-.1;p.f=[0,1].map(i=>i===k?[.34+mix(.42,.06,s),-.1+mix(.42,.82,s),-.4]:[.76,.32,-.4]);p.a=[0,1].map(i=>i===k?[-PH,.08,-.05]:[mix(-PH,-2.95,s),.08,-.05]);return p;},
 calf(t){const p=DEF(),s=s17(t);p.y=.92+.13*s;p.f=[[.1+.13*s,0,.5*s],[.1+.13*s,0,.5*s]];p.a=[[-.1,.2,-.2],[-.1,.2,-.2]];return p;},
 march(t){const p=DEF(),u=t*3.6,k=[max(0,sin(u)),max(0,-sin(u))];p.f=k.map(q=>[.1+.34*q,.2*q,.25*q]);p.y=.91;p.a=[[-1.1*k[1]+.2*k[0],.1,-1.1],[-1.1*k[0]+.2*k[1],.1,-1.1]];return p;}});
POSE.treadmill=t=>{const p=POSE.walk(t);p.j=.16;return p;};POSE.bike=POSE.cycle;POSE.bandrow=POSE.row;
const FW={sts:1.5,bridge:1.6,bandrow:2,stretch:1.1};
const INFO={bridge:{az:1.25,c:[.55,-.1],h:2.3,w:3.3},pushup:{az:1.1,c:[.6,0],h:2.3,w:3.5},plank:{az:1.1,c:[.6,0],h:2.2,w:3.5},deadbug:{az:1.2,c:[.6,-.1],h:2.3,w:3.4},bench:{az:.95,c:[.95,-.1],h:2.6,w:3.4},legpress:{az:1.3,c:[.95,-.45],h:3,w:3.7},pulldown:{az:.4,c:[1.5,0],h:3.5,w:2.9},pushdown:{az:1.2,c:[1.5,.2],h:3.5,w:2.9},press:{az:.45,c:[1.45,0],h:3.4,w:2.8},rdl:{az:1.05},squat:{az:.85},goblet:{az:.7},sts:{az:.9},lunge:{az:1.05},crow:{az:.95,c:[1.0,.3],h:2.6,w:3.6},bandrow:{az:.95,c:[1.2,.5],h:3,w:3.8},legext:{az:.95},legcurl:{az:.95},wallpush:{az:1.95,c:[1.25,.4]},curl:{az:.6},calf:{az:2.3},treadmill:{az:.85},bike:{az:.95},march:{az:.55},bal:{az:.3},stretch:{az:.1}};

// aparelhos (cada um aparece só no seu exercício)
const V=()=>new Vox(),FE='#3a4a68',Y='#ffd23f',OR='#ff7a45',TE='#14b8a6',RX='#8a5cc8';
const tapete=v=>{for(let i=0;i<8;i++)v.add(0,.04,-1.75+i*.42,1.35,.08,.41,i%2?TE:'#2dd4bf',.03);return v;};
props.pushup=G(scene);props.pushup.add(tapete(V()).mesh());props.plank=G(scene);props.plank.add(tapete(V()).mesh());props.deadbug=G(scene);props.deadbug.add(tapete(V()).mesh());
const torre=(n,z)=>{const v=V();for(const s of[-1,1]){v.add(s*1.05,1.55,z,.16,3.1,.16,FE).add(s*1.05,.06,z,.3,.12,.9,FE);for(let i=0;i<5;i++)v.add(s*1.05,.35+i*.17,z-.02,.34,.15,.34,i%2?Y:OR,.03);}v.add(0,3.05,z,2.3,.18,.2,Y);props[n]=G(scene);props[n].add(v.mesh());return v;};
torre('pulldown',.16);props.pulldown.add(V().add(0,.33,-.08,.55,.14,.55,RX).add(0,.14,-.08,.16,.28,.16,FE).add(0,.86,.3,.6,.14,.18,RX,.06).mesh());torre('pushdown',.62);
pr('crow',g=>{g.add(V().add(0,.24,-.35,.5,.14,1,RX).add(0,.09,-.35,.2,.18,.7,FE).add(0,.36,.68,.75,.6,.12,Y).add(0,.6,1.55,.24,1.2,.24,FE).add(0,.05,.7,.3,.1,1.8,FE).add(0,1.0,1.42,.3,.2,.12,OR).mesh());});
pr('legext',g=>g.add(V().add(0,.42,-.12,.72,.16,.72,RX).add(0,.95,-.56,.72,.95,.16,'#a57be0').add(0,.18,-.15,.3,.36,.5,FE).add(.5,.6,.16,.14,.5,.24,FE).add(-.5,.6,.16,.14,.5,.24,FE).mesh()));props.legcurl=props.legext;
const rolo=V().add(0,0,0,.72,.15,.15,Y,.06).mesh();scene.add(rolo);
let placa;pr('legpress',g=>{const b=V().add(0,0,0,.7,1.25,.16,RX).mesh();b.position.set(0,.78,-.98);b.rotation.x=-.8;g.add(b,V().add(0,.3,-.4,.7,.16,.55,RX).add(0,.12,-.55,.5,.24,1.1,FE).mesh());for(const s of[-1,1]){const r=V().add(0,0,0,.1,.1,1.9,FE).mesh();r.position.set(s*.56,.5,.2);r.rotation.x=-.8;g.add(r);}placa=V().add(0,0,0,1,.85,.12,Y).add(-.6,-.1,.16,.18,.36,.3,OR,.06).add(.6,-.1,.16,.18,.36,.3,OR,.06).mesh();placa.rotation.x=-.8;g.add(placa);});
pr('bench',g=>g.add(V().add(0,.36,-.5,.52,.16,1.7,RX).add(0,.14,.1,.4,.28,.14,FE).add(0,.14,-1.1,.4,.28,.14,FE).add(-.72,.7,-.95,.12,1.4,.12,FE).add(.72,.7,-.95,.12,1.4,.12,FE).add(-.72,.05,-.95,.4,.1,.5,FE).add(.72,.05,-.95,.4,.1,.5,FE).mesh()));
let fita;pr('treadmill',g=>{g.add(V().add(0,.08,0,.95,.14,1.9,FE).add(-.45,.75,.72,.1,1.3,.1,Y).add(.45,.75,.72,.1,1.3,.1,Y).add(0,1.42,.72,1,.3,.14,'#1b2a52').add(-.45,1.05,.4,.08,.08,.7,Y).add(.45,1.05,.4,.08,.08,.7,Y).mesh());fita=G(g);for(let i=0;i<7;i++)fita.add(V().add(0,.165,-.84+i*.28,.72,.03,.12,i%2?TE:'#5ee0d0',.01).mesh());});
props.wallpush=G(scene);props.wallpush.add(V().grid(0,1.25,1.16,5,5,1,.5,(i,j)=>(i+j)%2?'#fff4dc':'#ffe2ad').mesh());props.bike=props.cycle;props.bandrow=props.row;
const halter=()=>V().add(0,0,0,.3,.08,.08,FE).add(-.19,0,0,.13,.24,.24,OR,.05).add(.19,0,0,.13,.24,.24,OR,.05).mesh(),hal=[halter(),halter()];hal.forEach(h=>scene.add(h));
const barra=V().add(0,0,0,2.1,.07,.07,'#c9d6e2').add(-.82,0,0,.14,.56,.56,OR,.1).add(.82,0,0,.14,.56,.56,OR,.1).add(-.96,0,0,.1,.4,.4,Y,.08).add(.96,0,0,.1,.4,.4,Y,.08).mesh(),pega=V().add(0,0,0,1.15,.08,.08,FE).mesh(),cabo=box(1,1,1,'#1b2a52',mat,.05);scene.add(barra,pega,cabo);
const USA={goblet:'h1',lunge:'h2',press:'h2',curl:'h2',rdl:'b',bench:'b',pulldown:'c',crow:'c',pushdown:'c'},CABO={pulldown:[0,3,.16],crow:[0,1,1.42],pushdown:[0,3,.62]};

// músculos em destaque
const mm=mk({emissive:'#ff3d2e',emissiveIntensity:.9,roughness:.45});const MUS=o=>{const P={},ad=(k,pai,...b)=>{const v=V();b.forEach(q=>v.add(...q,'#ff5a3c',.03));const m=v.mesh(mm,false);m.visible=false;pai.add(m);(P[k]=P[k]||[]).push(m);};
 ad('peito',o.tor,[-.16,.52,.27,.27,.22,.07],[.16,.52,.27,.27,.22,.07]);ad('core',o.tor,[0,.21,.27,.5,.3,.07]);ad('costas',o.tor,[-.17,.44,-.27,.29,.46,.07],[.17,.44,-.27,.29,.46,.07]);ad('glut',o.body,[-.16,-.02,-.25,.27,.26,.1],[.16,-.02,-.25,.27,.26,.1]);
 o.arms.forEach(a=>{ad('ombro',a.a,[0,-.04,0,.25,.2,.25]);ad('bic',a.a,[0,-.24,.1,.16,.22,.07]);ad('tri',a.a,[0,-.22,-.1,.16,.26,.07]);});o.legs.forEach(l=>{ad('quad',l.a,[0,-.22,.13,.2,.34,.07]);ad('post',l.a,[0,-.22,-.13,.2,.34,.07]);ad('pant',l.f,[0,-.15,-.11,.17,.24,.08]);});return P;};

// ---------- sala ----------
const hemi=new T.HemisphereLight('#fff6e0','#ff9d6a',1.35),sun=new T.DirectionalLight('#fff0cf',2.7),fil=new T.DirectionalLight('#8fdcff',.8);sun.position.set(4,8,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:22});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=5;fil.position.set(-5,4,-4);scene.add(hemi,sun,fil);
{const v=V();for(let x=-7;x<=7;x++)for(let z=-5;z<=5;z++)if(Math.hypot(x*.75,z)<5.6)v.add(x*.9,-.07,z*.9,.89,.12,.89,(x+z)%2?'#ffb36b':'#ffa552',.03);for(let i=0;i<20;i++){const a=i/20*PI*2;v.add(cos(a)*1.95,.0,sin(a)*1.95,.4,.06,.4,i%2?TE:'#fff',.02);}scene.add(v.mesh(mat,false));}
const fundo=G(scene);{const v=V();for(const s of[-1,1]){for(let j=0;j<3;j++){v.add(s*3.9,.35+j*.55,-3.1,2.3,.1,.5,FE);for(let i=0;i<4;i++)for(const q of[-.17,.17])v.add(s*3.9-.8+i*.53,.52+j*.55,-3.1+q,.3,.28,.12,[OR,Y,TE,'#9be15d'][(i+j)%4],.05);}v.add(s*2.75,.9,-3.1,.12,1.9,.4,FE).add(s*5.05,.9,-3.1,.12,1.9,.4,FE);}
 v.add(0,.45,-3.5,1.3,.12,.5,RX).add(-.5,.2,-3.5,.12,.4,.4,FE).add(.5,.2,-3.5,.12,.4,.4,FE);for(const x of[-1.7,1.7]){v.add(x,.25,-3.5,.5,.5,.5,'#fff4dc',.08);for(let i=0;i<9;i++)v.add(x+(rnd()-.5)*.6,.7+rnd()*.7,-3.5+(rnd()-.5)*.5,.28,.28,.28,i%2?'#4fb85a':'#6bcb63');}fundo.add(v.mesh());}

const cam=new T.PerspectiveCamera(30,1,.1,60),elenco={},MU={};for(const k of[1,2,3,4]){const o=elenco[k]=person(k);scene.add(o.root);o.root.visible=false;MU[k]=MUS(o);}
let hero=elenco[1],ex='idle',az=.6,el=.16,dist=9,ua=0,ue=0,uz=1,vista=0,zoom=0,novo=1,tp=0;const cc=new T.Vector3(0,1.25,0),tv=new T.Vector3(),a1=new T.Vector3(),a2=new T.Vector3(),mao=(i,v)=>hero.arms[i].f.localToWorld(v.set(0,-.38,.02));
const lig=(m,a,b,w)=>{m.position.copy(a).lerp(b,.5);m.scale.set(w,w,a.distanceTo(b));m.lookAt(b);m.visible=true;};
hero.root.visible=true;
const W={calm:false,playing:true,speed:1,view:'gym',breath:null,time:0,ex:'idle',
 avatar(n){const o=elenco[n]||elenco[1];if(o===hero)return;hero.root.visible=false;hero=o;o.root.visible=true;W.musc(W.ms||[]);novo=1;},
 go(id){if(id===W.ex)return;W.ex=ex=POSE[id]?id:'idle';tp=0;W.playing=true;W.vista(0);novo=1;},
 musc(l){W.ms=l;for(const k in MU)for(const g in MU[k])MU[k][g].forEach(m=>m.visible=elenco[k]===hero&&l.includes(g));},
 vista(n){vista=n;ua=ue=0;uz=1;},zoom(n){zoom=n;uz=1;},girar(x,y){ua+=x;ue=cl(ue+y,-.3,.8);},perto(k){uz=cl(uz*k,.5,1.6);},
 fase(){if(ex==='idle')return 0;if(ex==='plank'||ex==='bal'||ex==='treadmill'||ex==='bike'||ex==='march')return 1;return(tp*(FW[ex]||1.7)/(2*PI)%1)<.5?1:2;},
 rep(){return Math.floor(tp*(FW[ex]||1.7)/(2*PI));},tempo(v){tp=v;novo=1;},
 noite(n){hemi.intensity=n?.85:1.35;hemi.color.set(n?'#8fa4ff':'#fff6e0');sun.intensity=n?1.7:2.7;sun.color.set(n?'#cfd4ff':'#fff0cf');},
 size(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;R.setPixelRatio(min(devicePixelRatio||1,2));R.setSize(w,h,false);cam.aspect=w/h;}};
let last=0;function frame(ts){requestAnimationFrame(frame);let dt=min(.05,(ts-last)/1000||.016);last=ts;if(document.hidden||!canvas.isConnected||!canvas.clientWidth)return;W.time+=dt;const t=W.time;if(W.playing)tp+=dt*W.speed;
 const o=hero;apply(o,ex,ex==='idle'?(W.calm?0:t):tp,dt,novo||W.calm);o.root.updateMatrixWorld(true);const vistos=new Set();for(const k in props)if(k===ex)vistos.add(props[k]);for(const k in props)props[k].visible=vistos.has(props[k]);
 if(wheel&&ex==='bike')wheel.rotation.x=tp*4;if(fita&&ex==='treadmill')fita.position.z=-((tp*.75)%.56);
 band.forEach((b,i)=>{b.visible=ex==='bandrow';if(b.visible)lig(b,mao(i,a1),a2.set((i?-1:1)*.1,1.36,1.75),.06);});
 const u=USA[ex];hal.forEach((h,i)=>{h.visible=u==='h2'||(u==='h1'&&!i);if(!h.visible)return;if(u==='h1'){mao(0,a1);mao(1,a2);h.position.copy(a1).lerp(a2,.5);h.position.z+=.06;h.rotation.z=PH;}else{mao(i,h.position);h.rotation.z=0;}});
 mao(0,a1);mao(1,a2);tv.copy(a1).lerp(a2,.5);barra.visible=u==='b';if(barra.visible)barra.position.copy(tv);pega.visible=u==='c';cabo.visible=false;if(pega.visible){pega.position.copy(tv);pega.scale.x=ex==='pulldown'?1.35:.75;lig(cabo,tv.clone(),a2.set(...CABO[ex]),.035);}
 rolo.visible=ex==='legext'||ex==='legcurl';if(rolo.visible){o.legs[0].t.localToWorld(a1.set(0,.06,ex==='legext'?.17:-.17));rolo.position.set(0,a1.y,a1.z);}if(ex==='legpress'&&placa){o.legs[0].t.localToWorld(a1.set(0,-.17,.05));placa.position.set(0,a1.y,a1.z);}
 mm.emissiveIntensity=W.calm?.8:.65+.45*sin(t*4);
 const I=INFO[ex]||{},th=Math.tan(cam.fov*PI/360);let H=I.h||3.15,Wd=I.w||2.9;tv.set(0,I.c?I.c[0]:1.28,I.c?I.c[1]:0);if(zoom===1){o.tor.localToWorld(tv.set(0,.55,0));H=1.75;Wd=1.8;}if(zoom===2){o.legs[0].f.localToWorld(a1.set(0,0,0));o.legs[1].f.localToWorld(a2.set(0,0,0));tv.copy(a1).lerp(a2,.5);H=1.7;Wd=1.8;}
 const zA=vista===1?0:vista===2?PH:vista===3?PI:(I.az??.5),k=novo||W.calm?1:1-Math.exp(-dt*4.5),D=max(H/(2*th),Wd/(2*th*cam.aspect))*uz+.5;novo=0;cc.lerp(tv,k);dist=mix(dist,D,k);az=mix(az,zA+ua+(W.calm||vista?0:.12*sin(t*.3)),k);el=mix(el,cl((vista?.06:.2)+ue,-.02,1.2),k);
 cam.position.set(cc.x+dist*sin(az)*cos(el),max(.12,cc.y+dist*sin(el)),cc.z+dist*cos(az)*cos(el));cam.lookAt(cc);cam.updateProjectionMatrix();fundo.visible=cos(az)>.05;R.render(scene,cam);W.quadro&&W.quadro();}
new ResizeObserver(()=>W.size()).observe(canvas);W.size();requestAnimationFrame(frame);return W;}
