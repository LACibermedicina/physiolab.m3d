// PhysioLab Academia: regras. O mesmo arquivo roda no navegador (demonstração) e no servidor (dados reais).
export const EQUIP=['colchonete','halteres','barra','banco','polia','legpress','cadeira','elastico','esteira','bike'];
export const OBJ=['hiper','forca','peso','cond','saude'],NIV=['ini','inter','avan'],COND=['hta','joelho','lombar','ombro','diabetes','idoso','gestante','cardio','resp'];
export const GRUPOS=['quad','glut','post','peito','costas','ombro','bic','tri','core','pant'];
// id: [equipamentos, padrão, nível 1-3, músculos (1º = principal), evitar se, cuidado se, medida kg|rep|seg|min]
export const EX={
 squat:[[],'joelho',1,['quad','glut'],[],['joelho'],'rep'],sts:[['banco'],'joelho',1,['quad','glut'],[],[],'rep'],goblet:[['halteres'],'joelho',2,['quad','glut','core'],[],['joelho','lombar'],'kg'],
 legpress:[['legpress'],'joelho',1,['quad','glut'],['gestante'],['joelho'],'kg'],legext:[['cadeira'],'joelho',1,['quad'],['joelho'],[],'kg'],lunge:[['halteres'],'joelho',2,['quad','glut'],['joelho'],['idoso'],'kg'],
 bridge:[['colchonete'],'quadril',1,['glut','post'],['gestante'],[],'rep'],rdl:[['barra'],'quadril',2,['post','glut','costas'],['lombar','gestante'],['hta','idoso'],'kg'],legcurl:[['cadeira'],'quadril',1,['post'],[],['joelho'],'kg'],
 wallpush:[[],'empurrar',1,['peito','tri'],[],['ombro'],'rep'],pushup:[[],'empurrar',2,['peito','tri','core'],['ombro','gestante'],['hta'],'rep'],bench:[['barra','banco'],'empurrar',2,['peito','tri','ombro'],['ombro','gestante'],['hta'],'kg'],
 press:[['halteres'],'ombro',2,['ombro','tri'],['ombro'],['hta','lombar'],'kg'],
 pulldown:[['polia'],'puxar',1,['costas','bic'],[],['ombro'],'kg'],crow:[['polia','banco'],'puxar',1,['costas','bic'],[],['lombar'],'kg'],bandrow:[['elastico'],'puxar',1,['costas','bic'],[],[],'rep'],
 curl:[['halteres'],'braco',1,['bic'],[],[],'kg'],pushdown:[['polia'],'braco',1,['tri'],[],[],'kg'],
 plank:[['colchonete'],'core',2,['core'],['gestante'],['hta','ombro'],'seg'],deadbug:[['colchonete'],'core',1,['core'],['gestante'],[],'rep'],calf:[[],'pant',1,['pant'],[],[],'rep'],
 bal:[[],'equilibrio',1,['core','pant'],[],['idoso'],'seg'],march:[[],'cardio',1,['cardio'],[],[],'min'],treadmill:[['esteira'],'cardio',1,['cardio'],[],['idoso'],'min'],bike:[['bike'],'cardio',1,['cardio'],[],[],'min'],stretch:[[],'alongar',1,['core'],[],[],'seg']};
// saúde e jogos: tabelas usadas também para validar o que chega ao servidor
export const JOGOS={'memoria-visual':{pares:[3,10,1,4],exposicaoMs:[500,3000,250,1500]},'reacao-rapida':{duracaoS:[15,60,5,30],tamanho:[32,120,8,64],intervaloMs:[600,2000,100,1200]},'respiracao-guiada':{inspiraS:[2,8,1,4],expiraS:[3,12,1,6],ciclos:[3,15,1,5]}};
export const ALIM=['rice','egg','apple','banana','tomato','potato','chicken','fish','beans','oats','milk','bread','carrot','pear','yogurt','cauli','oil','pasta'],MODELOS=['renal','hta','sarc','resp','sport'],AREAS=['orto','geri','resp','neuro'];
export const DIA0={agua:0,ativ:0,eva:null,humor:null,meds:[],comeu:[]};
// faixas por objetivo. Base: ACSM 2026 (força ~80% 1RM em 2-3 séries; hipertrofia ~10 séries semanais por músculo; todos os grupos 2x/semana)
export const META={hiper:{s:3,r:[8,12],d:90,e:[7,8],sem:10,freq:2,cardio:0},forca:{s:3,r:[5,8],d:150,e:[7,9],sem:6,freq:2,cardio:0},peso:{s:3,r:[12,15],d:60,e:[6,8],sem:6,freq:3,cardio:12},cond:{s:2,r:[15,20],d:45,e:[6,8],sem:4,freq:3,cardio:15},saude:{s:2,r:[10,12],d:60,e:[4,6],sem:4,freq:2,cardio:8}};
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),tem=(p,c)=>p.conds.includes(c);
export function parametros(p){const m=META[p.obj],q={s:m.s,r:[...m.r],d:m.d,e:[...m.e],cardio:m.cardio,freq:Math.max(m.freq,1),sem:m.sem},por=[];
 if(p.nivel==='ini'){q.s=Math.min(q.s,2);q.e[1]=Math.min(q.e[1],7);q.sem=Math.min(q.sem,6);por.push('ini');}
 if(p.nivel==='avan'&&!p.conds.length){q.s++;por.push('avan');}
 const teto=(c,v)=>{if(tem(p,c)){q.e[1]=Math.min(q.e[1],v);por.push(c);}};teto('hta',6);teto('gestante',6);teto('resp',6);teto('idoso',7);teto('cardio',5);
 if(tem(p,'hta')||tem(p,'cardio')||tem(p,'resp')){q.d=Math.max(q.d,90);if(q.r[0]<8)q.r=[8,12];}
 if(tem(p,'gestante')||tem(p,'idoso'))if(q.r[0]<10)q.r=[10,12];
 for(const c of['joelho','lombar','ombro','diabetes'])if(tem(p,c))por.push(c);
 q.e[0]=Math.min(q.e[0],Math.max(3,q.e[1]-2));return{...q,por};}
export const exigeLiberacao=p=>tem(p,'gestante')||tem(p,'cardio');
const nv=p=>({ini:1,inter:2,avan:3})[p.nivel];
export const temEquip=(id,eq)=>EX[id][0].every(e=>eq.includes(e));
export const proibido=(id,p)=>EX[id][4].filter(c=>tem(p,c)),cuidado=(id,p)=>EX[id][5].filter(c=>tem(p,c));
export const serve=(id,p,eq)=>temEquip(id,eq)&&!proibido(id,p).length&&EX[id][2]<=nv(p);
export function alternativas(id,p,eq,fora=[]){return Object.keys(EX).filter(k=>k!==id&&!fora.includes(k)&&EX[k][1]===EX[id][1]&&serve(k,p,eq)).sort((a,b)=>nota(b,p)-nota(a,p));}
function nota(id,p){const x=EX[id];let n=10-cuidado(id,p).length*4;if(x[6]==='kg'&&(p.obj==='hiper'||p.obj==='forca'))n+=3;if(p.nivel==='ini'&&['legpress','pulldown','legcurl','crow'].includes(id))n+=2;if(p.nivel!=='ini'&&x[2]===2)n+=2;if(tem(p,'idoso')&&id==='sts')n+=5;if(p.obj==='saude'&&x[6]==='rep')n+=1;return n;}
export function item(id,q,ini){const k=EX[id][6],b={ex:id,s:q.s,r:[...q.r],d:q.d,e:q.e[1],kg:null,obs:''};if(k==='min')return{...b,s:1,r:[ini||q.cardio||8,ini||q.cardio||8],d:0,e:Math.min(5,q.e[1])};if(k==='seg')return{...b,r:id==='stretch'?[30,30]:[20,30],s:id==='stretch'?1:Math.min(q.s,3),d:45,e:Math.min(6,q.e[1])};return b;}
export const segundos=i=>{const k=EX[i.ex][6];return k==='min'?i.r[1]*60+30:i.s*((k==='seg'?i.r[1]:i.r[1]*4)+i.d)+45;};
export const minutos=its=>Math.round(its.reduce((a,i)=>a+segundos(i),0)/60);
const INT=['joelho','empurrar','quadril','puxar','core','ombro','braco','braco','pant'],SUP=['empurrar','puxar','ombro','braco','puxar','braco','core'],INF=['joelho','quadril','joelho','pant','core'];
/** Monta as sessões da semana conforme objetivo, nível, condições, tempo e equipamentos. */
export function montar(p,eq){const q=parametros(p),n=p.dias>=4?4:Math.max(2,Math.min(3,p.dias)),usados={},faltou=new Set(),sess=[];
 for(let k=0;k<n;k++){let pads=p.dias>=4?(k%2?INF:SUP):INT;if(p.obj==='saude'||tem(p,'idoso'))pads=['joelho','puxar','quadril','empurrar','equilibrio','core'];
  const ca=['bike','treadmill','march'].filter(c=>serve(c,p,eq)).sort((a,b)=>cuidado(a,p).length-cuidado(b,p).length)[0]||'march',its=[item(ca,q,5)],ids=[];
  for(const pd of pads){const c=Object.keys(EX).filter(id=>EX[id][1]===pd&&!ids.includes(id)&&serve(id,p,eq)).sort((a,b)=>(nota(b,p)-(usados[b]||0)*3)-(nota(a,p)-(usados[a]||0)*3))[0];if(!c){if(!ids.some(i=>EX[i][1]===pd))faltou.add(pd);continue;}ids.push(c);usados[c]=(usados[c]||0)+1;its.push(item(c,q));}
  if(q.cardio)its.push(item(ca,q));const fim=item('stretch',q);
  const minimo=q.cardio?6:5;while(minutos([...its,fim])>p.min&&its.length>minimo){its.splice(q.cardio?its.length-2:its.length-1,1);}
  while(minutos([...its,fim])>p.min&&its.some(i=>i.s>2)){its.forEach(i=>{if(i.s>2)i.s--;});}
  its.push(fim);sess.push({nome:'ABCD'[k],itens:its});}
 return{sessoes:sess,por:q.por,faltou:[...faltou],conds:[...p.conds]};}
/** Ajusta a sessão ao que está livre agora e a como a pessoa chegou. */
export function adaptar(sessao,p,eq,pr){const mud=[],its=[];if(pr&&(pr.sinais||pr.dor>=7))return{bloqueio:pr.sinais?'sinais':'dor',itens:[],mud};const leve=pr&&(pr.energia+pr.sono<=4||pr.dor>=4);
 for(const i of sessao.itens){let id=i.ex;const mot=proibido(id,p).length&&!i.forcado?'cond':!temEquip(id,eq)?'equip':'';if(mot){const a=alternativas(id,p,eq,[...sessao.itens.map(z=>z.ex),...its.map(z=>z.ex)])[0];if(!a){mud.push({t:'saiu',de:id,mot});continue;}mud.push({t:'troca',de:id,para:a,mot});const mesma=EX[a][6]===EX[id][6];its.push({...(mesma?i:{...item(a,parametros(p)),s:i.s,d:i.d,e:i.e}),ex:a,kg:null});}else its.push({...i});}
 if(leve){its.forEach(i=>{if(EX[i.ex][6]!=='min'){i.s=Math.max(1,i.s-1);}i.e=Math.max(3,i.e-1);});mud.push({t:'leve'});}
 return{itens:its,mud,leve:!!leve};}
const dias=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
/** Parâmetros que "ativam" o objetivo, medidos nos últimos 14 dias. */
export function avaliar(p,regs,hoje){const q=parametros(p),R=regs.filter(r=>{const d=dias(r.data,hoje);return d>=0&&d<14;}),semn=2,S=[];let dentro=0,tot=0,ep=[],dor=[],sg={};
 R.forEach(r=>r.itens.forEach(i=>{const x=EX[i.ex];if(!x)return;if(i.dor!=null)dor.push(i.dor);if(x[6]==='min'||x[1]==='alongar')return;if(i.rpe)ep.push(i.rpe);sg[x[3][0]]=(sg[x[3][0]]||0)+i.series.length;if(x[6]!=='seg')i.series.forEach(s=>{tot++;if(s.r>=q.r[0]&&s.r<=q.r[1]+2)dentro++;});}));
 const md=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,pr=['quad','costas','peito'].map(g=>(sg[g]||0)/semn),ad=(k,v,a,b,u)=>S.push({k,v:v==null?null:Math.round(v*10)/10,min:a,max:b,u,st:v==null?'sem':v<a?'baixo':v>b?'alto':'ok'});
 ad('freq',R.length?R.length/semn:null,Math.max(2,Math.min(p.dias,q.freq)),7,'x');ad('vol',R.length?md(pr):null,Math.round(q.sem*.7),q.sem*2,'s');ad('faixa',tot?dentro/tot*100:null,70,100,'%');ad('esforco',md(ep),q.e[0],q.e[1],'');ad('dor',md(dor),0,3,'');
 return{itens:S,ok:S.filter(s=>s.st==='ok').length,total:S.length};}
export const rm1=(kg,r)=>kg*(1+Math.min(r,12)/30);
/** Próxima carga: sobe só depois de 2 treinos completos no topo da faixa, sem dor. */
export function sugerir(i,regs){const h=regs.flatMap(r=>r.itens.filter(z=>z.ex===i.ex).map(z=>({...z,data:r.data}))).sort((a,b)=>a.data<b.data?-1:1),u=h.slice(-2),l=u.at(-1);if(!l||!l.series.length)return{t:'achar'};const kg=Math.max(0,...l.series.map(s=>s.kg||0)),ar=v=>Math.round(v*2)/2;
 if(l.dor>=4)return{t:'dor',kg:kg?ar(kg*.9):null};if(l.rpe>i.e+1||l.series.some(s=>s.r<i.r[0]))return{t:'baixar',kg:kg?ar(kg*.95):null};
 if(u.length===2&&u.every(z=>z.series.length>=i.s&&z.series.every(s=>s.r>=i.r[1])&&z.rpe<=i.e&&!(z.dor>=3)))return{t:'subir',kg:kg?Math.max(kg+.5,ar(kg*1.05)):null};return{t:'manter',kg:kg||null};}

// ---------- níveis de acesso ----------
export const NIVEIS=['ADMIN','INSTRUTOR','ALUNO'];
export const RECURSOS={INSTRUTOR:['aluno.criar','plano.publicar','perfil.editar','coment.criar','equip.editar','saude.ver','jogo.ajustar','dieta.editar'],ALUNO:['treino.registrar','saude.registrar','jogo.jogar','ex.trocar','evol.ver','coment.criar','perfil.editar']};
export const PERM0={INSTRUTOR:{'aluno.criar':true,'plano.publicar':true,'perfil.editar':true,'coment.criar':true,'equip.editar':true,'saude.ver':true,'jogo.ajustar':true,'dieta.editar':false},ALUNO:{'treino.registrar':true,'saude.registrar':true,'jogo.jogar':true,'ex.trocar':true,'evol.ver':true,'coment.criar':true,'perfil.editar':true}};
export const CONF0=()=>({equip:Object.fromEntries(EQUIP.map(e=>[e,true])),perm:JSON.parse(JSON.stringify(PERM0))});
export const pode=(ator,rec,conf)=>ator.nivel==='ADMIN'||!!(conf.perm[ator.nivel]||{})[rec];
const E=(c,e)=>Object.assign(new Error(e),{status:c,codigo:e}),txt=(v,n)=>String(v??'').trim().slice(0,n),num=(v,a,b)=>{const n=Number(v);if(!Number.isFinite(n))throw E(400,'dados');return lim(n,a,b);},DATA=/^\d{4}-\d{2}-\d{2}$/;
export const PERFIL0={obj:'saude',nivel:'ini',dias:3,min:45,conds:[],liberado:false,avatar:1,obs:''};
function limpaPerfil(d){if(!OBJ.includes(d.obj)||!NIV.includes(d.nivel)||!Array.isArray(d.conds))throw E(400,'dados');return{obj:d.obj,nivel:d.nivel,dias:num(d.dias,2,6),min:num(d.min,20,90),conds:COND.filter(c=>d.conds.includes(c)),liberado:!!d.liberado,avatar:num(d.avatar,1,4),obs:txt(d.obs,600)};}
function limpaPlano(d,p){if(!Array.isArray(d.sessoes)||!d.sessoes.length||d.sessoes.length>4)throw E(400,'dados');return{conds:[...p.conds],sessoes:d.sessoes.map((s,k)=>{if(!Array.isArray(s.itens)||!s.itens.length||s.itens.length>16)throw E(400,'dados');return{nome:'ABCD'[k],itens:s.itens.map(i=>{if(!EX[i.ex]||!Array.isArray(i.r))throw E(400,'dados');const f=!!i.forcado;if(proibido(i.ex,p).length&&!f)throw E(409,'proibido');const a=num(i.r[0],1,90),b=num(i.r[1],1,90);return{ex:i.ex,s:num(i.s,1,8),r:[Math.min(a,b),Math.max(a,b)],d:num(i.d,0,300),e:num(i.e,1,10),kg:i.kg==null?null:num(i.kg,0,500),obs:txt(i.obs,300),...(f?{forcado:true}:{})};})};})};}
const conf=async r=>{const c=await r.get('conf','geral'),z=CONF0();if(!c)return z;return{equip:{...z.equip,...c.equip},perm:{INSTRUTOR:{...z.perm.INSTRUTOR,...(c.perm||{}).INSTRUTOR},ALUNO:{...z.perm.ALUNO,...(c.perm||{}).ALUNO}}};};
async function alvo(ator,uid,r){const m=await r.get('membro',uid);if(!m||m.nivel!=='ALUNO')throw E(404,'nao_encontrado');if(ator.nivel==='ALUNO'?uid!==ator.id:ator.nivel==='INSTRUTOR'&&m.instrutorId!==ator.id)throw E(404,'nao_encontrado');return m;}
/** Tudo o que o nível da pessoa permite ver, e nada além. */
export async function estado(ator,r){const c=await conf(r),ms=await r.lista('membro'),me=ms.find(m=>m.id===ator.id),out={eu:{id:me.id,nome:me.nome,nivel:me.nivel},conf:ator.nivel==='ADMIN'?c:{equip:c.equip,perm:{[ator.nivel]:c.perm[ator.nivel]}},alunos:[],membros:[],aud:[]};
 const al=ms.filter(m=>m.nivel==='ALUNO'&&(ator.nivel==='ADMIN'||(ator.nivel==='INSTRUTOR'?m.instrutorId===ator.id:m.id===ator.id))&&(m.ativo||ator.nivel==='ADMIN'));
 for(const m of al){const ev=pode(ator,'evol.ver',c)||ator.nivel!=='ALUNO';out.alunos.push({id:m.id,nome:m.nome,ativo:m.ativo,instrutorId:m.instrutorId||null,instrutor:(ms.find(z=>z.id===m.instrutorId)||{}).nome||null,perfil:await r.get('perfil',m.id)||{...PERFIL0},plano:await r.get('plano',m.id),regs:(await r.lista('reg',m.id)).sort((a,b)=>a.data<b.data?-1:1).slice(ev?-120:-6),coms:(await r.lista('com',m.id)).sort((a,b)=>a.em<b.em?-1:1).slice(-200),...(ator.nivel!=='INSTRUTOR'||pode(ator,'saude.ver',c)?{dias:(await r.lista('dia',m.id)).sort((a,b)=>a.data<b.data?-1:1).slice(-60),dieta:await r.get('dieta',m.id),jogos:(await r.lista('jogo',m.id)).sort((a,b)=>a.em<b.em?-1:1).slice(-60),par:await r.get('par',m.id)||{},meds:((await r.get('meds',m.id))||{l:[]}).l,clin:await r.get('clin',m.id)||{area:null,pr:[]}}:{oculto:true,dias:[],dieta:null,jogos:[],par:{},meds:[],clin:{area:null,pr:[]}})});}
 if(ator.nivel==='ADMIN'){out.membros=ms;out.aud=(await r.lista('aud')).sort((a,b)=>a.em<b.em?1:-1).slice(0,60);}return out;}
/** Toda alteração passa por aqui: confere nível, permissão, vínculo e dados. */
export async function executar(acao,d,ator,r){d=d||{};const c=await conf(r),pre=rec=>{if(!pode(ator,rec,c))throw E(403,'sem_permissao');},adm=()=>{if(ator.nivel!=='ADMIN')throw E(403,'sem_permissao');},aud=(a,q)=>r.grava('aud',r.id(),null,{em:r.agora(),por:ator.nome,acao:a,alvo:q||''});
 switch(acao){
 case'perfil.salvar':{pre('perfil.editar');const m=await alvo(ator,d.uid,r),p=limpaPerfil(d.perfil||{}),a=await r.get('perfil',m.id);if(ator.nivel==='ALUNO'){p.liberado=!!(a&&a.liberado)&&JSON.stringify(a.conds)===JSON.stringify(p.conds);p.obs=a?a.obs:'';}await r.grava('perfil',m.id,m.id,p);await aud('perfil',m.nome);return{};}
 case'plano.publicar':{if(ator.nivel==='ALUNO')throw E(403,'sem_permissao');pre('plano.publicar');const m=await alvo(ator,d.uid,r),p=await r.get('perfil',m.id)||PERFIL0;if(exigeLiberacao(p)&&!p.liberado)throw E(409,'liberacao');await r.grava('plano',m.id,m.id,{...limpaPlano(d.plano||{},p),por:ator.nome,em:r.agora()});await aud('plano',m.nome);return{};}
 case'reg.criar':{if(ator.nivel!=='ALUNO')throw E(403,'sem_permissao');pre('treino.registrar');const g=d.reg||{};if(!DATA.test(g.data)||!Array.isArray(g.itens)||!g.itens.length||g.itens.length>20)throw E(400,'dados');const id=r.id();await r.grava('reg',id,ator.id,{data:g.data,sessao:txt(g.sessao,2),min:num(g.min||0,0,300),pronto:g.pronto?{energia:num(g.pronto.energia,1,5),sono:num(g.pronto.sono,1,5),dor:num(g.pronto.dor,0,10)}:null,itens:g.itens.map(i=>{if(!EX[i.ex]||!Array.isArray(i.series)||i.series.length>10)throw E(400,'dados');return{ex:i.ex,series:i.series.map(s=>({kg:s.kg==null?null:num(s.kg,0,500),r:num(s.r,0,200)})),rpe:i.rpe==null?null:num(i.rpe,1,10),dor:i.dor==null?null:num(i.dor,0,10)};})});return{id};}
 case'dia.salvar':{if(ator.nivel!=='ALUNO')throw E(403,'sem_permissao');pre('saude.registrar');if(!DATA.test(d.data))throw E(400,'dados');const k=ator.id+':'+d.data,a=await r.get('dia',k)||{...DIA0,data:d.data},c2=d.campos||{},n={data:d.data,agua:a.agua,ativ:a.ativ,eva:a.eva,humor:a.humor,meds:a.meds||[],comeu:a.comeu||[]};if(c2.agua!==undefined)n.agua=num(c2.agua,0,30);if(c2.ativ!==undefined)n.ativ=num(c2.ativ,0,1440);if(c2.eva!==undefined)n.eva=num(c2.eva,0,10);if(c2.humor!==undefined)n.humor=num(c2.humor,1,5);if(c2.meds!==undefined)n.meds=(Array.isArray(c2.meds)?c2.meds:[]).slice(0,12).map(v=>txt(v,40));if(c2.comeu!==undefined)n.comeu=(Array.isArray(c2.comeu)?c2.comeu:[]).slice(0,5).map(v=>num(v,0,4));await r.grava('dia',k,ator.id,n);return{};}
 case'meds.salvar':{if(ator.nivel!=='ALUNO')throw E(403,'sem_permissao');pre('saude.registrar');if(!Array.isArray(d.lista)||d.lista.length>12)throw E(400,'dados');await r.grava('meds',ator.id,ator.id,{l:d.lista.map(q=>{const nome=txt(q.nome,60),hora=txt(q.hora,5);if(!nome||!/^\d{2}:\d{2}$/.test(hora))throw E(400,'dados');return{id:txt(q.id,40)||r.id(),nome,hora};})});return{};}
 case'dieta.salvar':{if(ator.nivel==='ALUNO')throw E(403,'sem_permissao');pre('dieta.editar');const m=await alvo(ator,d.uid,r);if(!MODELOS.includes(d.modelo)||!Array.isArray(d.menu)||d.menu.length!==5)throw E(400,'dados');await r.grava('dieta',m.id,m.id,{modelo:d.modelo,menu:d.menu.map(s=>{if(!Array.isArray(s)||s.length>8||s.some(f=>!ALIM.includes(f)))throw E(400,'dados');return s;}),por:ator.nome,em:r.agora()});await aud('dieta',m.nome);return{};}
 case'jogo.criar':{if(ator.nivel!=='ALUNO')throw E(403,'sem_permissao');pre('jogo.jogar');if(!JOGOS[d.g]||!DATA.test(d.data)||!d.m||typeof d.m!=='object')throw E(400,'dados');const m={};for(const k of Object.keys(d.m).slice(0,6))m[txt(k,20)]=num(d.m[k],0,1e6);await r.grava('jogo',r.id(),ator.id,{g:d.g,data:d.data,m,em:r.agora()});return{};}
 case'jogo.ajustar':{if(ator.nivel==='ALUNO')throw E(403,'sem_permissao');pre('jogo.ajustar');const m=await alvo(ator,d.uid,r),l=(JOGOS[d.g]||{})[d.k];if(!l)throw E(400,'dados');const{id:_,...p}=await r.get('par',m.id)||{};p[d.g]={...p[d.g],[d.k]:num(d.v,l[0],l[1])};await r.grava('par',m.id,m.id,p);return{};}
 case'clin.salvar':{if(ator.nivel==='ALUNO')throw E(403,'sem_permissao');pre('perfil.editar');const m=await alvo(ator,d.uid,r),{id:_,...c2}=await r.get('clin',m.id)||{area:null,pr:[]};if(d.area!==undefined){if(d.area!==null&&!AREAS.includes(d.area))throw E(400,'dados');c2.area=d.area;}if(d.valor!==undefined){if(!DATA.test(d.data))throw E(400,'dados');c2.pr=[...c2.pr.filter(q=>q.data!==d.data),{data:d.data,v:num(d.valor,0,100)}].sort((a,b)=>a.data<b.data?-1:1).slice(-26);}await r.grava('clin',m.id,m.id,c2);await aud('clin',m.nome);return{};}
 case'com.criar':{pre('coment.criar');const m=await alvo(ator,d.uid,r),t=txt(d.texto,1000);if(!t)throw E(400,'dados');await r.grava('com',r.id(),m.id,{em:r.agora(),porId:ator.id,por:ator.nome,nivel:ator.nivel,ex:EX[d.ex]?d.ex:null,texto:t,lido:false});return{};}
 case'com.lidos':{const m=await alvo(ator,d.uid,r);for(const z of await r.lista('com',m.id))if(!z.lido&&(z.nivel==='ALUNO')!==(ator.nivel==='ALUNO')){const{id,...q}=z;await r.grava('com',id,m.id,{...q,lido:true});}return{};}
 case'equip.salvar':{if(ator.nivel==='ALUNO')throw E(403,'sem_permissao');pre('equip.editar');if(!EQUIP.includes(d.id))throw E(400,'dados');c.equip[d.id]=!!d.valor;await r.grava('conf','geral',null,c);await aud('equip',d.id+(d.valor?' +':' −'));return{};}
 case'perm.salvar':{adm();if(!(RECURSOS[d.nivel]||[]).includes(d.rec))throw E(400,'dados');c.perm[d.nivel][d.rec]=!!d.valor;await r.grava('conf','geral',null,c);await aud('perm',d.nivel+' '+d.rec+(d.valor?' +':' −'));return{};}
 case'membro.criar':{if(ator.nivel==='ALUNO')throw E(403,'sem_permissao');pre('aluno.criar');const nome=txt(d.nome,80),email=txt(d.email,120).toLowerCase(),nivel=ator.nivel==='ADMIN'?d.nivel:'ALUNO';if(nome.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!NIVEIS.includes(nivel))throw E(400,'dados');
  let ins=null;if(nivel==='ALUNO'){ins=ator.nivel==='INSTRUTOR'?ator.id:d.instrutorId||null;if(ins){const z=await r.get('membro',ins);if(!z||z.nivel==='ALUNO')throw E(400,'dados');}}
  if((await r.lista('membro')).some(m=>m.email===email))throw E(409,'existe');const l=await r.criaLogin({nome,email});await r.grava('membro',l.id,l.id,{nome,email,nivel,ativo:true,instrutorId:ins});if(nivel==='ALUNO')await r.grava('perfil',l.id,l.id,{...PERFIL0});await aud('membro',nome+' · '+nivel);return{uid:l.id,senha:l.senha||null};}
 case'membro.editar':{adm();const m=await r.get('membro',d.uid);if(!m)throw E(404,'nao_encontrado');const{id:_,...n}=m;if(d.nivel!==undefined){if(!NIVEIS.includes(d.nivel))throw E(400,'dados');n.nivel=d.nivel;if(d.nivel!=='ALUNO')n.instrutorId=null;}if(d.ativo!==undefined)n.ativo=!!d.ativo;if(d.instrutorId!==undefined&&n.nivel==='ALUNO'){if(d.instrutorId){const z=await r.get('membro',d.instrutorId);if(!z||z.nivel==='ALUNO')throw E(400,'dados');}n.instrutorId=d.instrutorId||null;}
  if(m.nivel==='ADMIN'&&m.ativo&&(n.nivel!=='ADMIN'||!n.ativo)&&(await r.lista('membro')).filter(z=>z.nivel==='ADMIN'&&z.ativo).length<2)throw E(409,'ultimo_admin');await r.grava('membro',d.uid,d.uid,n);await aud('membro',n.nome+' · '+n.nivel+(n.ativo?'':' ⏸'));return{};}
 case'membro.senha':{adm();const m=await r.get('membro',d.uid);if(!m)throw E(404,'nao_encontrado');const s=await r.novaSenha(m);await aud('senha',m.nome);return{senha:s};}
 }throw E(400,'acao');}
/** Repositório em memória (demonstração e testes). */
export function memoria(b,salvar=()=>{}){let n=Date.now();return{b,id:()=>'d'+(n++).toString(36),agora:()=>new Date().toISOString(),get:async(t,i)=>b[t]?.[i]?{id:i,...JSON.parse(JSON.stringify(b[t][i].d))}:null,lista:async(t,o)=>Object.entries(b[t]||{}).filter(([,v])=>o===undefined||v.o===o).map(([i,v])=>({id:i,...JSON.parse(JSON.stringify(v.d))})),grava:async(t,i,o,d)=>{const{id:_,...z}=d;(b[t]=b[t]||{})[i]={o,d:z};salvar(b);},criaLogin:async()=>({id:'u'+(n++).toString(36),senha:null}),novaSenha:async()=>null};}
