// PhysioLab: lógica do portal (modo demonstração: dados em localStorage)
const K={};D.split('\n').forEach(l=>{const a=l.split('|');K[a[0]]=a.slice(1);});
const $=s=>document.querySelector(s),S=(k,d)=>{try{const v=localStorage.getItem('kx_'+k);return v?JSON.parse(v):d;}catch(e){return d;}},W=(k,v)=>{try{localStorage.setItem('kx_'+k,JSON.stringify(v));}catch(e){}};
const h=(tg,a={},...c)=>{const e=document.createElement(tg);for(const k in a){if(k==='on')for(const ev in a.on)e.addEventListener(ev,a.on[ev]);else if(k==='class')e.className=a[k];else e.setAttribute(k,a[k]);}c.flat().forEach(x=>e.append(x instanceof Node?x:document.createTextNode(x==null?'':x)));return e;};
const EMB=(()=>{try{const n=typeof window.name==='string'?window.name:'';return window.parent&&window.parent!==window&&n.startsWith('physiolab:')?JSON.parse(n.slice(10)):null;}catch(e){return null;}})();
let L=EMB&&EMB.l!=null?EMB.l:S('lang',0),V=IS_APP?'auth':'mag',NT='feed',me=null,U=S('users',null),TM=null,AM='in';
const t=k=>(K[k]||[k,k,k])[L],today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),rid=()=>Math.random().toString(36).slice(2,8).toUpperCase();
const TH=['resp','orto','geri','neuro'];
const IM=k=>({k:'i',u:SAMPLE.img[k]}),VD=k=>({k:'v',u:SAMPLE.vid[k]});
let ARTS=S('arts2',null)||[
 {id:1,d:'2026-10-12',th:'resp',pop:92,ex:1,m:VD('breath'),t:["Treino muscular respiratório: o que dizem os ensaios", "Entrenamiento muscular respiratorio: lo que dicen los ensayos", "Respiratory muscle training: what trials show"],b:["Revisões recentes indicam que o treino muscular respiratório pode reduzir a dispneia e melhorar a tolerância ao esforço quando associado ao exercício aeróbico. A carga deve ser individualizada e reavaliada a cada poucas semanas.", "Las revisiones recientes indican que el entrenamiento muscular respiratorio puede reducir la disnea y mejorar la tolerancia al esfuerzo junto con el ejercicio aeróbico. La carga debe individualizarse y reevaluarse cada pocas semanas.", "Recent reviews suggest respiratory muscle training can reduce dyspnea and improve exercise tolerance when combined with aerobic exercise. Load should be individualized and reassessed every few weeks."]},
 {id:2,d:'2026-10-08',th:'orto',pop:71,ex:1,m:IM('squat'),t:["Retorno ao esporte após lesão de LCA: critérios objetivos", "Regreso al deporte tras lesión de LCA: criterios objetivos", "Return to sport after ACL injury: objective criteria"],b:["Critérios objetivos combinam força, simetria em saltos, controle neuromuscular e preparo psicológico. O tempo isolado não é critério suficiente.", "Los criterios objetivos combinan fuerza, simetría en saltos, control neuromuscular y preparación psicológica. El tiempo por sí solo no es un criterio suficiente.", "Objective criteria combine strength, jump symmetry, neuromuscular control and psychological readiness. Time alone is not a sufficient criterion."]},
 {id:3,d:'2026-10-03',th:'geri',pop:64,ex:1,m:VD('gait'),t:["Prevenção de quedas: força, equilíbrio e marcha", "Prevención de caídas: fuerza, equilibrio y marcha", "Fall prevention: strength, balance and gait"],b:["A avaliação funcional da marcha (velocidade, simetria e variabilidade) ajuda a identificar risco de quedas. Alterações persistentes pedem intervenção multicomponente.", "La evaluación funcional de la marcha (velocidad, simetría y variabilidad) ayuda a identificar el riesgo de caídas. Los cambios persistentes requieren intervención multicomponente.", "Functional gait assessment (speed, symmetry and variability) helps identify fall risk. Persistent changes call for a multicomponent intervention."]},
 {id:4,d:'2026-09-27',th:'neuro',pop:40,ex:1,m:IM('lunge'),t:["Treino orientado à tarefa após AVC", "Entrenamiento orientado a la tarea tras ACV", "Task-oriented training after stroke"],b:''},
 {id:5,d:'2026-09-20',th:'orto',pop:55,ex:1,m:IM('shoulder'),t:["Reabilitação do ombro: progressão de carga e controle escapular", "Rehabilitación del hombro: progresión de carga y control escapular", "Shoulder rehabilitation: load progression and scapular control"],b:''},
 {id:6,d:'2026-09-14',th:'resp',pop:33,ex:1,m:IM('breath'),t:["Respiração diafragmática: quando e como prescrever", "Respiración diafragmática: cuándo y cómo prescribir", "Diaphragmatic breathing: when and how to prescribe"],b:''},
 {id:7,d:'2026-09-09',th:'geri',pop:29,ex:1,m:IM('gait'),t:["Marcha segura: sinais de alerta na avaliação funcional", "Marcha segura: señales de alerta en la evaluación funcional", "Safe gait: warning signs in functional assessment"],b:''}];
let POSTS=S('posts',[]),POLLS=S('polls',[]),LST=S('lst',[]),TELE=S('tele',[]),SV=[{u:SAMPLE.vid.squat_v,by:'PhysioLab',l:128,c:["Agachamento: alinhamento do joelho e controle do tronco", "Sentadilla: alineación de la rodilla y control del tronco", "Squat: knee alignment and trunk control"]},{u:SAMPLE.vid.shoulder_v,by:'PhysioLab',l:96,c:["Elevação do braço com faixa: progressão segura", "Elevación del brazo con banda: progresión segura", "Banded arm raise: safe progression"]}];
if(!POSTS.length)POSTS=[
 {by:'Dr. Carlos Rey',d:'2026-10-14',ex:1,l:24,m:IM('squat'),x:["Protocolo que uso na fase 2 do LCA: agachamento com controle de valgo dinâmico, 3×12, progressão semanal de carga. Gravo vídeo a cada 2 semanas para comparar o alinhamento.", "Protocolo que uso en la fase 2 del LCA: sentadilla con control del valgo dinámico, 3×12, progresión semanal de carga. Grabo video cada 2 semanas para comparar la alineación.", "Protocol I use in ACL phase 2: squat with dynamic valgus control, 3×12, weekly load progression. I record video every 2 weeks to compare alignment."]},
 {by:'Dra. Marta Souza',d:'2026-10-10',ex:1,l:17,m:IM('gait'),x:["Estudo em andamento: adesão ao treino domiciliar com lembretes e vídeos curtos. Procuro colegas para replicar em clínicas de gerontologia (meta: n = 60).", "Estudio en curso: adherencia al entrenamiento domiciliario con recordatorios y videos cortos. Busco colegas para replicarlo en clínicas de gerontología (meta: n = 60).", "Ongoing study: home-training adherence with reminders and short videos. Looking for colleagues to replicate it in geriatric clinics (target: n = 60)."]}];
let PATS=S('pats2',null)||[
 {id:1,n:'Marina Costa',age:34,sx:'F',c:'orto',adh:82,pr:[20,28,35,44,52,61,68,74],col:'#0b3d91',conv:'Particular',fis:'Dra. Ana Lima',ini:'2026-06-22',tel:'(11) 9••••-••12',ex:1,
  h:["Atleta amadora de futebol, 34 anos, com ruptura do LCA direito em jogo há 3 meses; submetida a reconstrução com enxerto de isquiotibiais. Refere dor ocasional ao agachar e sensação de instabilidade em mudanças de direção. Sem comorbidades e sem alergias conhecidas. Objetivo: retorno seguro ao futebol. Em fase de fortalecimento e controle neuromuscular.", "Atleta aficionada de fútbol, 34 años, con rotura del LCA derecho en un partido hace 3 meses; reconstrucción con injerto de isquiotibiales. Refiere dolor ocasional al sentadillar y sensación de inestabilidad en cambios de dirección. Sin comorbilidades ni alergias conocidas. Objetivo: regreso seguro al fútbol. En fase de fortalecimiento y control neuromuscular.", "Amateur soccer player, 34, with a right ACL rupture during a match 3 months ago; hamstring-graft reconstruction. Reports occasional pain when squatting and a feeling of instability on cutting. No comorbidities or known allergies. Goal: safe return to soccer. Currently in the strengthening and neuromuscular control phase."]
  ,xm:[['Hb',13.2,'g/dL',[12,17.5],'2026-06-20'],['CRP',8,'mg/L',[0,5],'2026-06-20'],['25(OH)D',24,'ng/mL',[30,100],'2026-07-18'],['CK',120,'U/L',[30,200],'2026-08-15']]},
 {id:2,n:'Roberto Alves',age:71,sx:'M',c:'geri',adh:64,pr:[15,18,24,27,33,36,41,45],col:'#f26b21',conv:'Convênio',fis:'Dra. Ana Lima',ini:'2026-06-29',tel:'(21) 9••••-••45',ex:1,
  h:["Homem de 71 anos, viúvo, vive sozinho. Duas quedas no último ano, a mais recente com fratura de punho. Hipertensão controlada e osteoartrite de joelhos. Marcha lenta, TUG de 14 s e fraqueza de membros inferiores. Objetivo: reduzir o risco de quedas e manter a autonomia nas atividades diárias.", "Hombre de 71 años, viudo, vive solo. Dos caídas en el último año, la más reciente con fractura de muñeca. Hipertensión controlada y artrosis de rodillas. Marcha lenta, TUG de 14 s y debilidad de miembros inferiores. Objetivo: reducir el riesgo de caídas y mantener la autonomía en las actividades diarias.", "Man, 71, widowed, lives alone. Two falls in the past year, the latest with a wrist fracture. Controlled hypertension and knee osteoarthritis. Slow gait, TUG of 14 s and lower-limb weakness. Goal: reduce fall risk and keep independence in daily activities."]
  ,xm:[['Hb',11.6,'g/dL',[12,17.5],'2026-06-26'],['Creat.',1.4,'mg/dL',[0.6,1.3],'2026-06-26'],['25(OH)D',19,'ng/mL',[30,100],'2026-06-26'],['TSH',3.1,'mIU/L',[0.4,4.5],'2026-06-26']]},
 {id:3,n:'Lucía Fernández',age:58,sx:'F',c:'resp',adh:91,pr:[30,36,41,49,58,63,70,79],col:'#12a36b',conv:'Particular',fis:'Dr. Carlos Rey',ini:'2026-07-06',tel:'(31) 9••••-••78',ex:1,
  h:["Mulher de 58 anos, ex-fumante (30 maços-ano), com DPOC moderada e dispneia mMRC 2. TC6M inicial de 340 m. Usa broncodilatador de manutenção. Busca melhorar a tolerância ao esforço e reduzir exacerbações. Em reabilitação pulmonar com treino muscular respiratório e exercício aeróbico supervisionado.", "Mujer de 58 años, exfumadora (30 paquetes-año), con EPOC moderada y disnea mMRC 2. PM6M inicial de 340 m. Usa broncodilatador de mantenimiento. Busca mejorar la tolerancia al esfuerzo y reducir las exacerbaciones. En rehabilitación pulmonar con entrenamiento muscular respiratorio y ejercicio aeróbico supervisado.", "Woman, 58, former smoker (30 pack-years), with moderate COPD and mMRC 2 dyspnea. Baseline 6MWT of 340 m. Uses a maintenance bronchodilator. Wants better exercise tolerance and fewer exacerbations. In pulmonary rehabilitation with respiratory muscle training and supervised aerobic exercise."]
  ,xm:[['Hb',12.4,'g/dL',[12,17.5],'2026-07-02'],['SpO₂',94,'%',[95,100],'2026-07-02'],['Glucose',104,'mg/dL',[70,99],'2026-07-02'],['CRP',3,'mg/L',[0,5],'2026-07-02']]}];
let PLAN=S('plan',{act:[['Caminhada 30 min',0],['Fortalecimento 3×12',0]],nut:[['2 L de água',0],['Proteína em cada refeição',0]],dev:[['Sincronizar relógio',0]]});
(()=>{const p=PATS.find(x=>x.id===1);if(p&&!p.dias){p.dias={};[[4,1750,30,5],[3,2100,40,4],[2,1900,0,4],[1,2400,45,3]].forEach(([b,a,m,e])=>{p.dias[new Date(Date.now()-new Date().getTimezoneOffset()*6e4-b*864e5).toISOString().slice(0,10)]={agua:a,ativ:m,eva:e};});}})();
const enc=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kx'+s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function seed(){if(U)return;U=[{e:'fisio@physiolab.app',n:'Dra. Ana Lima',r:'fisio',h:await enc('fisio123'),codes:['PL-AN1A02','PL-AN1B03','PL-AN1C04']},{e:'paciente@physiolab.app',n:'Paciente Demo',r:'pac',pid:1,h:await enc('paciente123'),codes:[]}];W('users',U);}
const demoImg=(a,b,p)=>'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><path d="${p}" stroke="#fff" stroke-opacity=".55" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="640" cy="120" r="46" fill="#fff" fill-opacity=".25"/></svg>`);
const DEMO={1:['#0b3d91','#3da9fc','M60 300 C 200 180 300 380 440 250 S 680 200 740 300'],2:['#f26b21','#7a1f5c','M80 340 L 260 200 L 400 300 L 560 140 L 740 260']};
ARTS.forEach(a=>{if(!a.m&&DEMO[a.id])a.m={k:'i',u:demoImg(...DEMO[a.id])};});
const logo=s=>{const d=document.createElement('span');d.innerHTML=`<svg width="${Math.round(s*354/290)}" height="${s}" viewBox="60 14 354 290" role="img" aria-label="PhysioLab"><polygon fill="#ffd23f" points="66,20 148,115 66,236"/><polygon fill="#9be15d" points="66,236 148,115 146,297"/><polygon fill="#0c8da6" points="148,115 207,186 148,238"/><polygon fill="#14b8a6" points="66,20 238,116 148,115"/><polygon fill="#5ee0a0" points="148,115 238,116 238,208 207,186"/><polygon fill="#1798bd" points="238,116 290,150 238,208"/><polygon fill="#2dd4bf" points="408,20 238,116 290,150"/><polygon fill="#7be38a" points="408,20 290,150 376,292 408,240"/><polygon fill="#0e7490" points="290,150 238,208 376,292"/></svg>`;return d;};
const chips=(o,cur,cb)=>h('div',{class:'chips'},o.map(([v,l])=>h('button',{class:'chip'+(v===cur?' on':''),on:{click:()=>cb(v)}},l)));
const inp=(ph,tp)=>h('input',{placeholder:ph,type:tp||'text'});
const go=v=>{clearInterval(TM);V=(v!=='mag'&&!me)?'auth':v;render();};

function render(){document.documentElement.lang=['pt-BR','es','en'][L];
  const lg=$('#logo');lg.innerHTML='';lg.append(logo(40),h('div',{class:'wm'},h('span',{},'Physio'),h('span',{style:'color:var(--bl)'},'Lab'),h('small',{},t('brand')+' · m3d.pro')));lg.append(h('small',{title:API.on?t('srv'):'demo',style:'color:'+(API.on?'var(--ok)':'var(--mu)')},API.on?'● '+t('srv'):'○ demo'));
  $('#flags').innerHTML='';['🇧🇷','🇪🇸','🇬🇧'].forEach((f,i)=>$('#flags').append(h('button',{class:'flag'+(L===i?' on':''),'aria-label':['Português','Español','English'][i],on:{click:()=>{L=i;W('lang',i);render();}}},f)));$('#flags').append(h('button',{class:'flag',title:t('c_theme'),'aria-label':t('c_theme'),on:{click:()=>{const d=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=d;W('theme',d);}}},'🌓'));if(me)$('#flags').append(h('button',{class:'flag',title:t('search')+' (Ctrl+K)','aria-label':t('search'),on:{click:palette}},'🔎'));
  if(me&&me.r==='pac')remSync();const dk=$('#dock');dk.innerHTML='';if(me)NAVV().forEach(v=>dk.append(h('button',{class:'dk'+(V===v?' on':''),'aria-label':t(v),title:t(v)+': '+t('tip_'+v),on:{click:()=>go(v)}},h('span',{class:'ic'},ICON[v]),h('small',{},t(v)))));
  const pb=$('#pbar');pb.innerHTML='';if(isProfP()&&PATS.length&&['cli','trn','diet','care','ficha','graph','games'].includes(V)){if(AP==null&&PATS.length)AP=PATS[0].id;const act=PATS.find(x=>x.id===AP)||PATS[0];
    pb.append(h('div',{class:'row pb'},PATS.map(p=>h('button',{class:'pa'+(p.id===act.id?' on':''),title:p.n,'aria-label':p.n,on:{click:()=>{setAP(p.id);render();}}},h('span',{class:'av',style:'background:'+p.col+';width:34px;height:34px;font-size:.8rem'},ini2(p.n)),h('small',{},p.n.split(' ')[0]))),h('span',{style:'flex:1'}),[['ficha','📋',t('fdata')],['trn','🏋',t('trn')],['diet','🍽',t('diet')],['graph','🧬',t('graph')]].map(([v,i,lb])=>h('button',{class:'chip','aria-label':lb,title:lb,on:{click:()=>{setAP(act.id);go(v);}}},i))));}
  $('#auth').textContent=me?t('logout')+' · '+me.n:t('login');
  const a=$('#app');a.innerHTML='';a.append((['trn','diet','ficha','graph'].includes(V)&&!PATS.length)?emptyP():({mag,net,cli,pac,auth,graph,ficha,lab,proj,care,trn,diet,home,games})[V]());}
$('#auth').onclick=()=>{if(me&&me.srv){API.logout().catch(()=>{}).finally(()=>location.reload());return;}if(me){me=null;try{sessionStorage.removeItem('kx_me');}catch(e){}go(IS_APP?'auth':'mag');}else go('auth');};

function media(m,cls,ctl){if(!m)return null;if(m.k==='v'){const v=h('video',{src:m.u,class:cls,playsinline:''});if(ctl)v.controls=true;else{v.muted=true;v.loop=true;v.autoplay=true;v.play().catch(()=>{});}return v;}return h('img',{src:m.u,class:cls,alt:''});}
const saveArts=()=>W('arts2',ARTS.map(a=>a.m&&a.m.tmp?{...a,m:null}:a));
function art(a){a.pop++;saveArts();const r=$('#app');r.innerHTML='';r.append(h('button',{class:'chip',on:{click:render}},'← '+t('back')),h('div',{class:'card'},media(a.m,'thumb',1),h('small',{},`${t('th_'+a.th)} · ${a.d} · ${a.pop} ${t('reads')}`),h('h1',{style:'font-family:Georgia,serif'},a.t[L]||a.t[0]),h('p',{style:'white-space:pre-wrap'},((Array.isArray(a.b)?a.b[L]:a.b)||t('samplenote'))+(a.ex?'\n\n'+t('samplemedia'):''))));}
function mag(){let i=0,th='';const top=[...ARTS].sort((a,b)=>b.pop-a.pop).slice(0,3),root=h('div'),car=h('div',{class:'car'}),grid=h('div',{class:'grid'}),fl=h('div');
  root.append(h('div',{class:'masthead'},h('div',{class:'mh'},'PHYSIOLAB'),h('small',{},new Date().toLocaleDateString(['pt-BR','es-ES','en-GB'][L],{dateStyle:'full'}))),car,fl,grid);
  const slide=()=>{const a=top[i];car.innerHTML='';if(!a)return;car.onclick=()=>art(a);const m=media(a.m,'mm');if(m)car.append(m,h('div',{class:'ov'}));car.append(h('span',{class:'tag'},t('popular')+' '+(i+1)+'/'+top.length),h('h2',{},a.t[L]||a.t[0]),h('small',{style:'color:#fff'},`${t('th_'+a.th)} · ${a.d} · ${a.pop} ${t('reads')}`));};
  const list=()=>{grid.innerHTML='';fl.innerHTML='';fl.append(chips([['',t('all')],...TH.map(x=>[x,t('th_'+x)])],th,v=>{th=v;list();}));
    ARTS.filter(a=>!th||a.th===th).sort((a,b)=>b.d.localeCompare(a.d)).forEach(a=>grid.append(h('div',{class:'card'},media(a.m,'thumb'),h('small',{},`${t('th_'+a.th)} · ${a.d}`),h('h3',{},a.t[L]||a.t[0]),h('button',{class:'chip',on:{click:()=>art(a)}},t('read')))));};
  slide();list();TM=setInterval(()=>{i=(i+1)%top.length;slide();},5000);return root;}

function auth(){const root=h('div',{class:'card',style:'max-width:420px;margin:0 auto'}),em=inp(t('email'),'email'),pw=inp(t('pass'),'password'),nm=inp(t('name')),iv=inp(t('invite')),msg=h('p',{style:'color:var(--ac)'});
  root.append(...(IS_APP?[srvInp()]:[]),chips([['in',t('login')],...(window.PHYSIOLAB.demo?[['up',t('signup')]]:[])],AM,v=>{AM=v;render();}),...(AM==='up'?[nm]:[]),em,pw,...(AM==='up'?[iv]:[]),
   h('button',{class:'btn',on:{click:async()=>{await seed();msg.textContent='';if(SRVI&&IS_APP){lsSet('kx_srv',SRVI.value.trim());await API.init();}const e=em.value.trim().toLowerCase();
     if(AM==='in'&&API.on){try{const s2=await API.login(e,pw.value);me={e,n:s2.nome,r:mapRole(s2.role),pid:null,sp:'orto',lv:'esp',codes:[],srv:1};let ps2=[];try{ps2=await API.loadAll();}catch(y){}PATS=ps2;if(me.r==='pac')me.pid=(PATS[0]||{}).id;restoreCD();PATS.forEach(p=>{SNAP[p.id]=snapOf(p);});AP=null;await gmSrvLoad();W('me2',me);go('home');return;}catch(x){}}
     if(!window.PHYSIOLAB.demo){msg.textContent=(AM==='in'&&API.on)?t('badlogin'):t('noserver');return;}
     if(AM==='in'){const u=U.find(x=>x.e===e);if(u&&u.h===await enc(pw.value)){me=u;try{sessionStorage.setItem('kx_me',u.e);}catch(x){}go('home');}else msg.textContent=t('badlogin');return;}
     const ref=U.find(x=>x.codes.includes(iv.value.trim().toUpperCase()));
     if(!ref||!/^\S+@\S+\.\S+$/.test(e)||pw.value.length<10||!nm.value.trim()||U.some(x=>x.e===e)){msg.textContent=t('bad');return;}
     ref.codes=ref.codes.filter(c=>c!==iv.value.trim().toUpperCase());const nu={e,n:nm.value.trim(),r:'fisio',h:await enc(pw.value),codes:['PL-'+rid(),'PL-'+rid(),'PL-'+rid()]};U.push(nu);W('users',U);me=nu;go('home');}}},AM==='in'?t('login'):t('signup')),msg,
   !window.PHYSIOLAB.demo?'':h('p',{class:'mu',style:'font-size:.8rem'},'Demo: fisio@physiolab.app / fisio123 · medico@physiolab.app / medico123 · nutri@physiolab.app / nutri123 · paciente@physiolab.app / paciente123 · código PL-AN1A02'),h('small',{},t('lgpd')));return root;}

function net(){const root=h('div'),pages={feed,polls,stories,write,listings};
  root.append(chips(Object.keys(pages).map(k=>[k,t(k)]),NT,v=>{NT=v;render();}),pages[NT](),h('small',{},t('lgpd')));return root;}
function feed(){const ta=h('textarea',{placeholder:t('share')}),box=h('div');const draw=()=>{box.innerHTML='';POSTS.forEach(p=>box.append(h('div',{class:'card'},h('b',{},p.by),h('small',{},' · '+p.d+(p.ex?' · '+t('samplenote'):'')),media(p.m,'thumb',1),h('p',{style:'white-space:pre-wrap'},Array.isArray(p.x)?p.x[L]:p.x),h('button',{class:'chip',on:{click:()=>{p.l++;W('posts',POSTS);draw();}}},'♥ '+p.l))));};
  const r=h('div',{},h('div',{class:'card'},ta,h('button',{class:'btn',on:{click:()=>{if(!ta.value.trim())return;POSTS.unshift({by:me.n,d:today(),x:ta.value.trim(),l:0});W('posts',POSTS);render();}}},t('post'))),box);draw();return r;}
function polls(){const q=inp(t('question')),o=inp(t('options')),s=inp(t('source')),n=inp(t('sample'),'number'),box=h('div');
  const draw=()=>{box.innerHTML='';POLLS.forEach(p=>{const tot=Object.values(p.v).reduce((a,b)=>a+b,0),ok=p.s&&p.n>=30;box.append(h('div',{class:'card'},h('b',{},p.q),h('p',{class:'mu',style:'margin:2px 0'},(ok?'✔ '+t('verified'):'⚠ '+t('weak'))+` · ${t('sample')}: ${p.n||0} · ${tot} ${t('votes')}${p.s?' · '+p.s:''}`),
    p.o.map(x=>{const c=p.v[x]||0,pc=tot?Math.round(c/tot*100):0;return h('button',{class:'vb',on:{click:()=>{if(p.w.includes(me.e))return;p.v[x]=c+1;p.w.push(me.e);W('polls',POLLS);draw();}}},`${x} — ${pc}% (${c})`,h('div',{class:'bar'},h('i',{style:`width:${pc}%`})));})));});};
  const r=h('div',{},h('div',{class:'card'},q,o,s,n,h('button',{class:'btn',on:{click:()=>{const op=o.value.split(',').map(x=>x.trim()).filter(Boolean);if(!q.value.trim()||op.length<2)return;POLLS.unshift({q:q.value.trim(),o:op,s:s.value.trim(),n:+n.value||0,v:{},w:[]});W('polls',POLLS);render();}}},t('create'))),box);draw();return r;}
function stories(){const f=h('input',{type:'file',accept:'video/*'}),box=h('div',{class:'st'});const draw=()=>{box.innerHTML='';if(!SV.length){box.append(h('div',{style:'display:flex;align-items:center;justify-content:center'},t('novideo')));return;}
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector('video');e.isIntersecting?v.play().catch(()=>{}):v.pause();}),{threshold:.7});
  SV.forEach(s=>{const d=h('div',{},h('video',{src:s.u,loop:'',muted:'',playsinline:'',controls:''}),h('div',{class:'cap'},h('b',{},s.by+' '),(Array.isArray(s.c)?s.c[L]:s.c),h('button',{class:'chip',style:'margin-left:8px',on:{click:()=>{s.l++;draw();}}},'♥ '+s.l)));box.append(d);io.observe(d);});};
  f.onchange=()=>{const x=f.files[0];if(!x)return;SV.unshift({u:URL.createObjectURL(x),c:x.name.replace(/\.[^.]+$/,''),by:me.n,l:0});draw();};
  const r=h('div',{},h('div',{class:'card'},t('upload'),f),box);draw();return r;}
function write(){let th='resp';const ti=inp(t('title')),b=h('textarea',{placeholder:t('write'),style:'min-height:140px'}),c=h('div');const dc=()=>{c.innerHTML='';c.append(chips(TH.map(x=>[x,t('th_'+x)]),th,v=>{th=v;dc();}));};dc();
  let M=null;const fm=h('input',{type:'file',accept:'image/*,video/*'}),pv=h('div');
  const pre=()=>{pv.innerHTML='';const e=media(M,'thumb',1);if(e)pv.append(e);};
  fm.onchange=()=>{const f=fm.files[0];if(!f)return;if(f.type.startsWith('video/')){M={k:'v',u:URL.createObjectURL(f),tmp:1};pre();return;}if(!f.type.startsWith('image/'))return;
    const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const s=Math.min(1,900/img.width),cv=document.createElement('canvas');cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);M={k:'i',u:cv.toDataURL('image/jpeg',.72)};URL.revokeObjectURL(u);pre();};img.src=u;};
  return h('div',{class:'card'},ti,c,b,h('small',{},t('media')),fm,pv,h('button',{class:'btn',on:{click:()=>{if(!ti.value.trim())return;ARTS.unshift({id:Date.now(),d:today(),th,pop:0,t:[ti.value.trim(),ti.value.trim(),ti.value.trim()],b:b.value.trim(),m:M});saveArts();go('mag');}}},t('post')));}
function listings(){let ty='job';const ti=inp(t('title')),ln=inp('https://…'),box=h('div'),c=h('div');const dc=()=>{c.innerHTML='';c.append(chips([['job',t('job')],['event',t('event')]],ty,v=>{ty=v;dc();}));};dc();
  const draw=()=>{box.innerHTML='';LST.forEach(x=>box.append(h('div',{class:'card'},h('span',{class:'tag',style:'background:var(--bl)'},t(x.ty)),' ',h('b',{},x.t),' ',/^https:\/\//.test(x.l)?h('a',{href:x.l,target:'_blank',rel:'noopener noreferrer'},'↗'):'')));};
  const r=h('div',{},h('div',{class:'card'},c,ti,ln,h('button',{class:'btn',on:{click:()=>{if(!ti.value.trim())return;LST.unshift({ty,t:ti.value.trim(),l:ln.value.trim()});W('lst',LST);render();}}},t('add'))),box);draw();return r;}

function spark(p){const s=document.createElement('span');s.innerHTML=`<svg width="130" height="44" viewBox="0 0 130 44"><polyline fill="none" stroke="#12a36b" stroke-width="2.5" points="${p.map((y,i)=>`${i*17+4},${42-y*.4}`).join(' ')}"/></svg>`;return s;}
function cli(){const ta=h('textarea',{placeholder:t('describe')}),grid=h('div',{class:'grid'});
  const add=()=>{const x=ta.value.trim();if(!x)return;const nm=(x.match(/[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?/)||['Novo'])[0],ag=+((x.match(/(\d{1,3})\s*(anos|años|years)/i)||[])[1])||0,tx=x.toLowerCase();
    const c=/respir|dpoc|pulm|dispn/.test(tx)?'resp':/avc|acv|stroke|neuro|parkinson/.test(tx)?'neuro':/idos|queda|ancian|elder|geri/.test(tx)||ag>=65?'geri':'orto';
    PATS.unshift({id:Date.now(),n:nm,age:ag,c,adh:0,pr:[10],h:x,ini:today(),col:['#0b3d91','#f26b21','#12a36b'][PATS.length%3]});savePats();
    if(API.on&&me.srv){const np=PATS[0];API.call('POST','/pacientes',{nome:nm,especialidade:ESPMAP[c],queixa:x.slice(0,500)}).then(r=>{np.id=r.id;SNAP[r.id]=snapOf(np);render();}).catch(()=>{});}render();};
  const draw=()=>{grid.innerHTML='';PATS.forEach(p=>{let sp='';const out=h('div'),ch=h('div');const dc=()=>{ch.innerHTML='';ch.append(chips([['acu',t('acu')],['resp',t('th_resp')],['geri',t('th_geri')]],sp,v=>{sp=v;dc();}),h('button',{class:'chip',on:{click:()=>{if(!sp)return;const cd=rid()+rid(),ex=new Date(Date.now()+864e5);TELE.push({cd,sp,ex:ex.getTime()});W('tele',TELE);out.textContent='';out.append(h('small',{},t('valid')+' '+ex.toLocaleString(['pt-BR','es-ES','en-GB'][L])+' · '+t('code')+': '),h('b',{},cd));}}},t('gen')));};dc();
    grid.append(h('div',{class:'card',style:'cursor:pointer',on:{click:e=>{if(e.target.closest('button,details,summary,a,input'))return;GP=p.id;go('ficha');}}},h('div',{class:'row'},h('div',{class:'av',style:'background:'+p.col},p.n.split(' ').map(w=>w[0]).slice(0,2).join('')),h('div',{},h('b',{},p.n),h('br'),h('small',{},(p.age?p.age+' · ':'')+t('th_'+p.c)))),spark(p.pr),h('small',{},t('adh')+' '+p.adh+'%'),h('div',{class:'bar'},h('i',{style:`width:${p.adh}%`})),h('div',{class:'row',style:'margin:8px 0'},[['graph','🧬',t('graph')],['trn','🏋',t('trn')],['diet','🍽',t('diet')]].map(([v,i,lb])=>h('button',{class:'chip','aria-label':lb,title:lb,on:{click:()=>{setAP(p.id);go(v);}}},i+' '+lb))),h('details',{},h('summary',{},t('refer')),ch,out)));});};
  const r=h('div',{},h('h2',{},t('patients')),h('div',{class:'card'},ta,h('button',{class:'btn',on:{click:add}},t('add'))),grid);draw();return r;}
function pac(){const r=h('div'),box=h('div'),code=inp(t('code')),out=h('p');
  const draw=()=>{box.innerHTML='';[['act',t('act')],['nut',t('nut')],['dev',t('dev')]].forEach(([k,l])=>{box.append(h('h3',{},l));PLAN[k].forEach(it=>box.append(h('button',{class:'vb',on:{click:()=>{it[1]=it[1]?0:1;W('plan',PLAN);draw();}}},(it[1]?'✔ ':'○ ')+it[0])));});
    const all=[...PLAN.act,...PLAN.nut,...PLAN.dev],pc=Math.round(all.filter(x=>x[1]).length/all.length*100);box.prepend(h('div',{class:'bar'},h('i',{style:`width:${pc}%`})),h('small',{},pc+'%'));};
  r.append(h('h2',{},t('plan')),diary(),ptrain(),pdiet(),gmMy(),remCard(),h('div',{class:'card'},box),h('div',{class:'card'},h('h3',{},t('vid')),h('p',{class:'mu'},t('samplenote')),code,h('button',{class:'btn',on:{click:()=>{const c=TELE.find(x=>x.cd===code.value.trim().toUpperCase()&&x.ex>Date.now());out.textContent=c?t('vidcall')+' kx-'+c.cd:t('badcode');}}},t('join')),out),h('small',{},t('lgpd')));draw();return r;}

// ---------- Grafo 3D: evidências, condição, desfechos e evolução ----------
let GP=null;const QL={A:.9,B:.7,C:.5},cs=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const GRD={orto:{e:[['sr','ex','A',0,16,[1,.6,.3]],['rct','nm','B',4,16,[.8,.9,.4]],['coh','ret','B',8,20,[.3,.4,1]],['con','pain','C',0,6,[.4,1,.2]]],o:[['o_force',0],['o_pain',0],['o_rts',6]]},
 geri:{e:[['sr','multi','A',0,16,[1,.7,.5]],['rct','bal','B',2,14,[.7,1,.6]],['coh','amb','C',0,6,[.4,.5,.8]]],o:[['o_gait',0],['o_falls',0],['o_adl',4]]},
 resp:{e:[['sr','rmt','A',2,14,[1,.6,.4]],['rct','rehab','A',0,16,[.8,1,.6]],['coh','self','C',8,20,[.3,.5,1]]],o:[['o_dysp',0],['o_exer',0],['o_aut',8]]},
 neuro:{e:[['sr','task','A',0,16,[1,.7,.5]],['rct','gait','B',2,16,[.7,1,.6]],['con','comp','C',0,6,[.3,.4,.8]]],o:[['o_mob',0],['o_bal',0],['o_part',6]]}};
const gex=(s0,w)=>s0+(95-s0)*(1-Math.exp(-w/10)),grel=(e,w)=>w>=e[3]&&w<=e[4]?1:.4;
function gcalc(p){const th=GRD[p.c]||GRD.orto,s0=p.pr[0];
  return th.o.map((o,j)=>({k:o[0],u:o[1],P:p.pr.map((s,i)=>{const sup=th.e.reduce((a,e)=>a+e[5][j]*QL[e[2]],0)/th.e.reduce((a,e)=>a+e[5][j],0);return Math.max(.02,Math.min(.98,.25+.35*sup+.4*s/100+.6*(s-gex(s0,i*2))/100-gpen(p,i)));})}));}
function graph(){const p=PATS.find(x=>x.id===GP)||PATS[0],th=GRD[p.c]||GRD.orto,R=gcalc(p),n=p.pr.length,s0=p.pr[0];
  const root=h('div'),cv=h('canvas',{width:760,height:420,style:'width:100%;border:1px solid var(--ln);border-radius:14px;background:var(--bg);touch-action:none;cursor:grab'}),pan=h('div',{class:'card'}),ctl=h('div',{class:'row'}),inf=h('p',{class:'mu'},t('ghint'));
  let gi=n-1,A={y:.5,x:-.25},dr=null,mv=0,hit=[],pl=null,sel=null;const wk=()=>gi*2;
  const panel=()=>{pan.innerHTML='';const w=wk(),s=p.pr[gi];
    pan.append(h('b',{},`${t('gweek')} ${w} · ${t('gscore')} ${s}/100 · ${t('gexp')} ${Math.round(gex(s0,w))}`),h('div',{class:'bar',style:'margin:6px 0'},h('i',{style:`width:${s}%`})));
    R.forEach(o=>{const P=o.P[gi],d=gi?Math.round((P-o.P[gi-1])*100):0;pan.append(h('div',{style:'margin:6px 0'+(o.u>w?';opacity:.5':'')},`${t(o.k)}: ${Math.round(P*100)}% `,h('small',{},gi?`(${d>=0?'+':''}${d} pp${Math.abs(d)>=5?' · '+t('grecalc'):''})`:''),o.u>w?h('small',{},' · '+t('glocked')+' '+o.u):'',h('div',{class:'bar'},h('i',{style:`width:${Math.round(P*100)}%;background:var(--ac)`}))));});
    th.e.forEach(e=>pan.append(h('small',{style:'display:block'},`${t('gev')}: ${t('t_'+e[0])} · ${t('x_'+e[1])} · ${t('glevel')} ${e[2]} · ×${grel(e,w).toFixed(1)}`)));pan.append(h('small',{style:'display:block;margin-top:6px'},t('gpen')+': −'+Math.round(gpen(p,gi)*100)+' pp'));pan.append(h('small',{style:'display:block;margin-top:6px'},t('gmodel')));};
  const cd=()=>{ctl.innerHTML='';ctl.append(chips(p.pr.map((_,i)=>[i,'W'+i*2]),gi,v=>{gi=v;cd();panel();}),h('button',{class:'btn',on:{click:()=>{if(pl){clearInterval(pl);pl=null;}else pl=setInterval(()=>{gi=(gi+1)%n;cd();panel();},1600);cd();}}},pl?t('gpause'):t('gplay')));};
  const draw=()=>{const g=cv.getContext('2d'),W=cv.width,H=cv.height,w=wk(),c=['--bl','--ac','--ok','--tx','--mu'].map(cs),ln=cs('--ln'),tx=cs('--tx');g.clearRect(0,0,W,H);
    const N=[{id:'c',x:-330,y:0,z:0,r:20,c:0,l:t('gcond')+': '+t('th_'+p.c)}];
    th.e.forEach((e,k)=>N.push({id:'e'+k,x:-190,y:(k-(th.e.length-1)/2)*85,z:k%2?-55:55,r:10+10*grel(e,w),c:1,l:t('t_'+e[0])+' · '+t('x_'+e[1])}));
    R.forEach((o,j)=>N.push({id:'o'+j,x:120,y:(j-(R.length-1)/2)*85,z:j%2?55:-55,r:8+22*o.P[gi],c:o.u>w?4:2,l:t(o.k)+' '+Math.round(o.P[gi]*100)+'%'}));
    p.pr.forEach((s,i)=>N.push({id:'t'+i,x:-260+i*74,y:190-s*1.4,z:110,r:i===gi?13:8,c:3,l:'W'+i*2}));
    const E=[];th.e.forEach((e,k)=>{E.push(['c','e'+k,1,.25,1]);R.forEach((o,j)=>E.push(['e'+k,'o'+j,1+5*e[5][j]*QL[e[2]]*grel(e,w),.2+.6*e[5][j]*QL[e[2]]*grel(e,w),1]));});
    for(let i=0;i<n-1;i++)E.push(['t'+i,'t'+(i+1),3,.8,3]);R.forEach((o,j)=>E.push(['t'+gi,'o'+j,1+4*o.P[gi],.3+.6*o.P[gi],2]));
    const cy=Math.cos(A.y),sy=Math.sin(A.y),cx=Math.cos(A.x),sx=Math.sin(A.x),M={};
    N.forEach(q=>{const x1=q.x*cy+q.z*sy,z1=-q.x*sy+q.z*cy,y2=q.y*cx-z1*sx,z2=q.y*sx+z1*cx,f=520/(520+z2+200);M[q.id]={q,x:W/2+x1*f*1.1,y:H/2+y2*f*1.1,f,z:z2};});
    const tm=Date.now()/1000;E.forEach(([a,b,wd,al,col],i)=>{const u=M[a],v=M[b];if(!u||!v)return;g.globalAlpha=al;g.strokeStyle=col===1?c[1]:col===2?c[2]:tx;g.lineWidth=wd;g.beginPath();g.moveTo(u.x,u.y);g.lineTo(v.x,v.y);g.stroke();g.globalAlpha=1;const k=(tm*.3+i*.13)%1;g.fillStyle=c[1];g.beginPath();g.arc(u.x+(v.x-u.x)*k,u.y+(v.y-u.y)*k,2.5,0,7);g.fill();});
    hit=Object.values(M).sort((a,b)=>b.z-a.z);g.textAlign='center';
    hit.forEach(m=>{const r=m.q.r*m.f;g.globalAlpha=Math.max(.5,Math.min(1,m.f*1.1));g.fillStyle=c[m.q.c];g.beginPath();g.arc(m.x,m.y,r,0,7);g.fill();if(sel===m.q.id||m.q.id==='t'+gi){g.lineWidth=3;g.strokeStyle=tx;g.stroke();}g.fillStyle=tx;g.font=Math.round(12*m.f*1.1)+'px system-ui';g.fillText(m.q.l,m.x,m.y+r+14);});g.globalAlpha=1;};
  const loop=()=>{if(!document.body.contains(cv)){clearInterval(pl);return;}requestAnimationFrame(loop);if(!dr)A.y+=.003;draw();};
  cv.onpointerdown=e=>{dr={x:e.clientX,y:e.clientY};mv=0;cv.setPointerCapture(e.pointerId);};
  cv.onpointermove=e=>{if(!dr)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;mv+=Math.abs(dx)+Math.abs(dy);A.y+=dx*.01;A.x=Math.max(-1.2,Math.min(1.2,A.x+dy*.01));dr={x:e.clientX,y:e.clientY};};
  cv.onpointerup=e=>{if(mv<5){const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*cv.width/r.width,py=(e.clientY-r.top)*cv.height/r.height,m=[...hit].reverse().find(m=>Math.hypot(m.x-px,m.y-py)<m.q.r*m.f+8);
    if(m){sel=m.q.id;if(sel[0]==='t'){gi=+sel.slice(1);cd();panel();}else inf.textContent=m.q.l;}}dr=null;};
  root.append(h('button',{class:'chip',on:{click:()=>go('ficha')}},'← '+t('back')),h('h2',{},p.n+' · '+t('graph')),cv,inf,ctl,pan);cd();panel();requestAnimationFrame(loop);return root;}

const gpen=(p,i)=>{const ini=p.ini?new Date(p.ini):null;if(!ini)return 0;const c=(p.xm||[]).filter(x=>(x[1]<x[3][0]||x[1]>x[3][1])&&(new Date(x[4])-ini)/6048e5<=i*2).length;return Math.min(.12,.03*c);};
function addCard(p){const sc=inp(t('gscore')+' (0–100)','number'),en=inp(t('fexam')),ev=inp(t('fval'),'number'),eu=inp(t('funit')),lo=inp('min','number'),hi=inp('max','number'),ed=inp(t('fdate'),'date');ed.value=today();
  [sc,en,ev,eu,lo,hi,ed].forEach(x=>x.style.cssText='width:auto;flex:1;min-width:110px');const save=()=>{savePats();render();};
  return h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('fadd')),
    h('div',{class:'row'},sc,h('button',{class:'btn',on:{click:()=>{const v=+sc.value;if(sc.value===''||!(v>=0&&v<=100))return;p.pr.push(v);save();}}},t('fmeas'))),
    h('div',{class:'row',style:'margin-top:8px'},en,ev,eu,lo,hi,ed,h('button',{class:'btn',on:{click:()=>{if(!en.value.trim()||ev.value===''||lo.value===''||hi.value==='')return;(p.xm=p.xm||[]).push([en.value.trim(),+ev.value,eu.value.trim(),[+lo.value,+hi.value],ed.value||today()]);save();}}},t('fexam')+' +')),
    h('small',{},t('fnote')));}

function diary(){const p=PATS.find(x=>x.id===(me&&me.pid));if(!p)return h('div');p.dias=p.dias||{};const k=today(),d=p.dias[k]=p.dias[k]||{},box=h('div');
  const sv=()=>{savePats();draw();};
  const row=(lab,val,mi,pl)=>h('div',{class:'row',style:'margin:8px 0'},h('b',{style:'min-width:150px'},lab),h('button',{class:'chip',on:{click:mi}},'−'),h('b',{style:'min-width:70px;text-align:center'},val),h('button',{class:'chip',on:{click:pl}},'+'));
  const draw=()=>{box.innerHTML='';box.append(row('💧 '+t('dwater'),(d.agua||0)+' mL',()=>{d.agua=Math.max(0,(d.agua||0)-250);sv();},()=>{d.agua=(d.agua||0)+250;sv();}),
    row('🏃 '+t('dact'),(d.ativ||0)+' min',()=>{d.ativ=Math.max(0,(d.ativ||0)-10);sv();},()=>{d.ativ=(d.ativ||0)+10;sv();}),
    h('div',{style:'margin:8px 0'},h('b',{},'🎯 '+t('dpain')+': '+(d.eva==null?'—':d.eva)),chips([...Array(11).keys()].map(i=>[i,String(i)]),d.eva,v=>{d.eva=v;sv();})));};
  draw();return h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('dtitle')),box,h('small',{},t('dnote')));}
function diaryCard(p){const off=new Date().getTimezoneOffset()*6e4,ks=Array.from({length:7},(_,i)=>new Date(Date.now()-off-(6-i)*864e5).toISOString().slice(0,10)),D=ks.map(k=>(p.dias||{})[k]||{}),
    c=h('div',{class:'card'},h('h3',{style:'margin-top:0'},'📓 '+t('ddiary')));
  if(!D.some(d=>d.agua!=null||d.ativ!=null||d.eva!=null)){c.append(h('small',{},t('fnone')));return c;}
  const av=a=>{const v=a.filter(x=>x!=null);return v.length?Math.round(v.reduce((q,x)=>q+x,0)/v.length):'—';};
  c.append(h('small',{},`${t('dwater')}: ${av(D.map(d=>d.agua))} mL · ${t('dact')}: ${av(D.map(d=>d.ativ))} min · ${t('dpain')}: ${av(D.map(d=>d.eva))}`));
  ks.forEach((k,i)=>{const d=D[i];c.append(h('div',{class:'row',style:'margin:6px 0;font-size:.85rem'},h('b',{style:'width:48px'},k.slice(5)),h('div',{class:'bar',style:'flex:1;min-width:80px'},h('i',{style:`width:${Math.min(100,(d.agua||0)/30)}%;background:var(--bl)`})),h('span',{},(d.agua||0)+' mL'),h('span',{},(d.ativ||0)+' min'),h('span',{style:'color:'+((d.eva||0)>=7?'var(--ac)':'inherit')},d.eva==null?'—':'EVA '+d.eva)));});
  return c;}
// ---------- Ficha detalhada do paciente ----------
function ficha(){const p=PATS.find(x=>x.id===GP)||PATS[0],th=GRD[p.c]||GRD.orto,R=gcalc(p),n=p.pr.length,root=h('div');
  const kv=(a,b)=>h('div',{style:'display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--ln);padding:5px 0'},h('small',{},a),h('b',{style:'text-align:right'},b));
  const ini=p.n.split(' ').map(w=>w[0]).slice(0,2).join(''),last=p.pr[n-1];
  const ex=[...th.e.map(e=>({w:e[3],x:t('t_'+e[0])+' · '+t('x_'+e[1]),c:'--ac'})),...p.pr.map((v,i)=>({w:i*2,x:t('gscore')+' '+v+'/100',c:'--ok'}))].sort((a,b)=>a.w-b.w);
  const xt=h('table',{class:'xt'},h('tr',{},['fexam','fval','fref','fdate','fstat'].map(k=>h('th',{},t(k)))),
    (p.xm||[]).map(r=>{const lo=r[1]<r[3][0],hi=r[1]>r[3][1],bad=lo||hi;return h('tr',{},h('td',{},h('b',{},r[0])),h('td',{},r[1]+' '+r[2]),h('td',{},r[3][0]+'–'+r[3][1]),h('td',{},r[4]),h('td',{style:'color:'+(bad?'var(--ac)':'var(--ok)')+';font-weight:600'},bad?(hi?'↑ ':'↓ ')+t('falt'):'✓ '+t('fnormal')));}));
  root.append(h('button',{class:'chip',on:{click:()=>go('cli')}},'← '+t('back')),
    h('div',{class:'card'},h('div',{class:'row'},h('div',{class:'av',style:'background:'+p.col+';width:64px;height:64px;font-size:1.3rem'},ini),
      h('div',{style:'flex:1;min-width:180px'},h('h2',{style:'margin:0'},p.n),h('small',{},[p.age,p.sx,t('th_'+p.c)].filter(Boolean).join(' · ')),h('div',{class:'bar',style:'margin-top:6px'},h('i',{style:`width:${p.adh}%`})),h('small',{},t('adh')+' '+p.adh+'%')),
      spark(p.pr),h('button',{class:'btn',on:{click:()=>go('graph')}},t('graph')))),
    h('div',{class:'grid',style:'grid-template-columns:repeat(auto-fit,minmax(280px,1fr))'},
      h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('fdata')),kv(t('fage'),p.age||'—'),kv(t('fsex'),p.sx||'—'),kv(t('fresp'),p.fis||'—'),kv(t('finsur'),p.conv||'Particular'),kv(t('fstart'),p.ini||'—'),kv(t('fcontact'),p.tel||'—'),kv(t('flast'),last+'/100')),
      h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('fres')),R.map(o=>h('div',{style:'margin:8px 0'},t(o.k)+': '+Math.round(o.P[n-1]*100)+'%',h('div',{class:'bar'},h('i',{style:`width:${Math.round(o.P[n-1]*100)}%;background:var(--ac)`})))))),
    h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('fhist')),h('p',{style:'white-space:pre-wrap;margin:0'},Array.isArray(p.h)?p.h[L]:(p.h||t('fnone'))),p.ex?h('small',{},t('samplenote')):''),
    h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('fexams')),(p.xm||[]).length?h('div',{style:'overflow-x:auto'},xt):h('small',{},t('fnone'))),
    (canTrn()?accessCard(p):''),diaryCard(p),h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('ftl')),ex.map(e=>h('div',{class:'tl2',style:'--d:'+cs(e.c)},h('b',{},t('gweek')+' '+e.w+' '),e.x))));
  root.append(addCard(p));return root;}

// ---------- Pesquisa: projetos, pesquisadores, protocolos e escrita científica ----------
const STG=['st_idea','st_prot','st_eth','st_coll','st_anal','st_writ','st_subm'],TIERS=['own','who','nat','int','com'],WK2=26;
const RES=[{id:'r1',n:'Dra. Ana Lima',sp:'orto',lv:'dr',i:'Univ. Exemplo'},{id:'r2',n:'Dr. Carlos Rey',sp:'resp',lv:'esp',i:'Hosp. Exemplo'},{id:'r3',n:'Dra. Marta Souza',sp:'geri',lv:'dr',i:'Inst. Exemplo'},{id:'r4',n:'Lucas Prado',sp:'neuro',lv:'grad',i:'Univ. Exemplo'}];
const T3=(a,b,c)=>[a,b,c];
let PJ=S('projs',null)||[
 {id:'p1',a:'orto',s:3,lead:'r1',team:['r1','r4'],need:1,pr:'strobe',t:T3('Critérios objetivos de retorno ao esporte após reconstrução do LCA: coorte prospectiva','Criterios objetivos de regreso al deporte tras reconstrucción del LCA: cohorte prospectiva','Objective return-to-sport criteria after ACL reconstruction: prospective cohort'),tasks:[['Plataforma Brasil / CEP',1],['TCLE',1],['REDCap',0],['SAP',0]]},
 {id:'p2',a:'resp',s:1,lead:'r2',team:['r2'],need:1,pr:'consort',t:T3('Treino muscular respiratório domiciliar em DPOC: ensaio clínico randomizado piloto','Entrenamiento muscular respiratorio domiciliario en EPOC: ensayo clínico aleatorizado piloto','Home respiratory muscle training in COPD: pilot randomized trial'),tasks:[['SPIRIT',0],['TIDieR',0]]},
 {id:'p3',a:'geri',s:4,lead:'r3',team:['r3','r1'],need:0,pr:'strobe',t:T3('Adesão a exercícios domiciliares com vídeos curtos em idosos','Adherencia a ejercicios domiciliarios con videos cortos en adultos mayores','Home-exercise adherence with short videos in older adults'),tasks:[['SPSS/R',1],['Tabelas',0]]},
 {id:'p4',a:'neuro',s:5,lead:'r1',team:['r1','r4'],need:1,pr:'prisma',t:T3('Revisão sistemática: treino orientado à tarefa após AVC','Revisión sistemática: entrenamiento orientado a la tarea tras ACV','Systematic review: task-oriented training after stroke'),tasks:[['PROSPERO',1],['PRISMA flow',1],['GRADE',0]]}];
let LT='projects',PID=null,WP=null,WS='intro',WPR=null;
const FL=()=>S('fol',[]),GF=()=>S('gf',false),ini2=n=>n.split(' ').map(w=>w[0]).slice(0,2).join(''),pjSave=()=>W('projs',PJ);
const nm=id=>(RES.find(r=>r.id===id)||(me&&me.e===id?me:{n:id})).n,userP=()=>({sp:(me&&me.sp)||'orto',lv:(me&&me.lv)||'esp'});
const ptag=p=>h('span',{class:'tag',style:'background:var(--bl);color:#fff'},t('pt_'+p.tier));
const allP=()=>[...S('myprot',[]).map(p=>({...p,tier:'own',sp:['*'],lv:['grad','esp','dr'],sc:'cl'})),...PROTS];
function protList(){const u=userP(),g=GF();
  return allP().filter(p=>g||p.tier==='own'||(p.tier!=='com'&&(p.sp.includes('*')||p.sp.includes(u.sp))&&p.lv.includes(u.lv)))
    .map(p=>({p,k:(5-TIERS.indexOf(p.tier))*10+(p.sp.includes(u.sp)?3:0)+(p.lv.includes(u.lv)?2:0)})).sort((a,b)=>b.k-a.k).map(x=>x.p);}
const pct=p=>Math.round((p.s+1)/7*70+(p.tasks.length?p.tasks.filter(x=>x[1]).length/p.tasks.length*30:0));
const folBtn=id=>{const f=FL().includes(id);return h('button',{class:'chip'+(f?' on':''),on:{click:()=>{const l=FL();W('fol',f?l.filter(x=>x!==id):[...l,id]);render();}}},f?t('following'):t('follow'));};
function lab(){const pages={projects:prList,researchers:rsList,protocols:ptList,writing:wr};
  return h('div',{},chips(Object.keys(pages).map(k=>[k,t(k)]),LT,v=>{LT=v;render();}),pages[LT](),h('small',{},t('samplenote')+' · '+t('lgpd')));}
function prList(){const ti=inp(t('ptitle')),box=h('div',{class:'grid'}),ac=h('div');let ar='orto';const dc=()=>{ac.innerHTML='';ac.append(chips(TH.map(x=>[x,t('th_'+x)]),ar,v=>{ar=v;dc();}));};dc();
  PJ.forEach(p=>box.append(h('div',{class:'card'},h('div',{class:'row'},h('span',{class:'tag'},t('th_'+p.a)),h('span',{class:'tag',style:'background:var(--lm)'},t(STG[p.s])),p.need?h('span',{class:'tag',style:'background:var(--ac);color:#fff'},t('lookfor')):''),
    h('h3',{},p.t[L]||p.t[0]),h('div',{class:'bar'},h('i',{style:`width:${pct(p)}%`})),h('small',{},pct(p)+'% · '+p.team.map(nm).join(', ')),
    h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:()=>{PID=p.id;go('proj');}}},t('open')),folBtn(p.id)))));
  return h('div',{},h('div',{class:'card'},ti,ac,h('button',{class:'btn',on:{click:()=>{const s2=ti.value.trim();if(!s2)return;PJ.unshift({id:'p'+rid(),a:ar,s:0,lead:me.e,team:[me.e],need:1,pr:'strobe',t:[s2,s2,s2],tasks:[]});pjSave();render();}}},t('newproj'))),box);}
function rsList(){const box=h('div',{class:'grid'});RES.forEach(r=>box.append(h('div',{class:'card'},h('div',{class:'row'},h('div',{class:'av',style:'background:var(--bl)'},ini2(r.n)),h('div',{},h('b',{},r.n),h('br'),h('small',{},r.i))),
  h('div',{class:'row',style:'margin:8px 0'},h('span',{class:'tag'},t('th_'+r.sp)),h('span',{class:'tag',style:'background:var(--lm)'},t('lv_'+r.lv))),folBtn(r.id))));return box;}
function ptList(){const u=userP(),box=h('div'),own=S('myprot',[]),pn=inp(t('protname')),pt=h('textarea',{placeholder:t('prottext')});
  const prof=h('div',{class:'card'},h('b',{},t('myprof')),chips(TH.map(x=>[x,t('th_'+x)]),u.sp,v=>{me.sp=v;W('users',U);render();}),chips(['grad','esp','dr'].map(x=>[x,t('lv_'+x)]),u.lv,v=>{me.lv=v;W('users',U);render();}),
    h('div',{class:'row'},h('button',{class:'chip'+(GF()?' on':''),on:{click:()=>{W('gf',!GF());render();}}},(GF()?'✔ ':'')+t('gfilter'))),h('small',{},t('prio')));
  protList().forEach(p=>box.append(h('div',{class:'card',style:'margin:8px 0'},h('div',{class:'row'},ptag(p),h('span',{class:'tag',style:'background:var(--lm)'},t('sc_'+p.sc)),h('b',{},p.n)),h('small',{},p.org||t('pt_own')))));
  return h('div',{},prof,box,h('div',{class:'card'},pn,pt,h('button',{class:'btn',on:{click:()=>{if(!pn.value.trim())return;own.unshift({id:'u'+rid(),n:pn.value.trim(),org:me.n,t:pt.value.trim()});W('myprot',own);render();}}},t('addprot'))));}
function wr(){const p=PJ.find(x=>x.id===WP)||PJ[0],secs=['abs','intro','meth','res','disc'],lst=protList(),top=lst.slice(0,5),cur=allP().find(x=>x.id===WPR)||allP().find(x=>x.id===p.pr)||top[0],key=p.id+'|'+WS,MS=S('ms',{}),ta=h('textarea',{style:'min-height:220px',placeholder:t('ms_'+WS)}),wc=h('small',{});
  ta.value=MS[key]||'';const cnt=()=>{wc.textContent=(ta.value.trim()?ta.value.trim().split(/\s+/).length:0)+' '+t('words');};ta.oninput=()=>{MS[key]=ta.value;W('ms',MS);cnt();};cnt();
  const hk=(WS==='meth'||WS==='res')?'h_'+(['rct','sr','obs','case'].includes(cur.sc)?cur.sc:'obs')+'_'+(WS==='meth'?'m':'r'):'h_'+WS,hints=t(hk).split(';').map(x=>x.trim()).filter(Boolean);
  const gen=()=>{ta.value=(ta.value?ta.value+'\n\n':'')+t('ms_'+WS).toUpperCase()+' · '+cur.n+'\n'+t('ptitle')+': '+(p.t[L]||p.t[0])+'\n\n'+hints.map(x=>'• '+x+': [ … ]').join('\n');ta.oninput();};
  const opts=top.some(x=>x.id===cur.id)?top:[cur,...top];
  return h('div',{},chips(PJ.map(x=>[x.id,(x.t[L]||x.t[0]).slice(0,28)+'…']),p.id,v=>{WP=v;WPR=null;render();}),chips(secs.map(x=>[x,t('ms_'+x)]),WS,v=>{WS=v;render();}),
    h('div',{class:'card'},h('small',{},t('applyprot')),chips(opts.map(x=>[x.id,x.n.split(' (')[0].slice(0,28)]),cur.id,v=>{WPR=v;render();}),ta,wc,h('div',{class:'row',style:'margin:8px 0'},h('button',{class:'btn',on:{click:gen}},t('genai'))),
      h('b',{},t('checklist')+' · '+cur.n),h('ul',{},hints.map(x=>h('li',{},x))),h('small',{},t('draftnote'))));}
function proj(){const p=PJ.find(x=>x.id===PID)||PJ[0],pr=allP().find(x=>x.id===p.pr)||PROTS[0],tk=inp(t('addtask'));
  return h('div',{},h('button',{class:'chip',on:{click:()=>go('lab')}},'← '+t('back')),
   h('div',{class:'card'},h('div',{class:'row'},h('span',{class:'tag'},t('th_'+p.a)),h('span',{class:'tag',style:'background:var(--lm)'},t(STG[p.s]))),h('h2',{},p.t[L]||p.t[0]),h('div',{class:'bar'},h('i',{style:`width:${pct(p)}%`})),h('small',{},pct(p)+'%'),
     h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:()=>{if(p.s<6){p.s++;pjSave();render();}}}},t('advance')),h('button',{class:'btn',on:{click:()=>{WP=p.id;WPR=p.pr;LT='writing';go('lab');}}},t('writeit')))),
   h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('pipeline')),STG.map((k,i)=>h('div',{class:'tl2',style:'--d:'+(i<p.s?'var(--ok)':i===p.s?'var(--ac)':'var(--ln)')},h('b',{},(i<p.s?'✔ ':i===p.s?'● ':'○ ')+t(k))))),
   h('div',{class:'grid',style:'grid-template-columns:repeat(auto-fit,minmax(280px,1fr))'},
    h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('tasks')),p.tasks.map(x=>h('button',{class:'vb',on:{click:()=>{x[1]=x[1]?0:1;pjSave();render();}}},(x[1]?'✔ ':'○ ')+x[0])),tk,h('button',{class:'chip',on:{click:()=>{if(!tk.value.trim())return;p.tasks.push([tk.value.trim(),0]);pjSave();render();}}},t('add'))),
    h('div',{class:'card'},h('h3',{style:'margin-top:0'},t('team')),p.team.map(id=>h('div',{style:'margin:6px 0'},nm(id))),h('h3',{},t('protocol')),h('div',{class:'row'},ptag(pr),h('b',{},pr.n)),h('small',{},pr.org||''))));}

// ---------- Núcleo multiprofissional (visões, resumo longitudinal, acessibilidade, tour, dupla chave) ----------
const CPROF=['pac','coz','enf','nrn','nut','nef','fis','psi','pes'],MEDS=[['c_m1','08:00'],['c_m2','12:00'],['c_m3','20:00']];
let CP='pac',CD=S('cd',{water:3,mood:null,moods:[3,4,3,2,3,4],net:2,mob:3,meds:[1,0,0],ts:Date.now(),wear:1}),SPD=1,KA=0,KB=0;
const cdSave=()=>{CD.ts=Date.now();W('cd',CD);if(me&&me.srv)syncSrv();},DAT={k:5.6,p:5.2,sys:148,dia:92,hr:78,w:71.4,bmi:24.1,mm:31.2,kcal:1650,goal:1900,ur:900,st:2300,gr:18,ad:72};
const kpi=(k,v,u,bad)=>h('div',{class:'kpi2',role:'group','aria-label':t(k)+' '+v+' '+u+(bad?' ⚠':'')},h('small',{},t(k)),h('b',{style:'font-size:1.5rem;color:'+(bad?'var(--ac)':'var(--tx)')},v+' '+u+(bad?' ⚠':'')));
const alrt=k=>h('div',{role:'alert',class:'card',style:'border-top-color:var(--ac);background:rgba(255,122,69,.12)'},'⚠ '+t(k));
const chp=l=>h('div',{class:'chips'},l.map(x=>h('span',{class:'chip'},x[0]+' '+t(x[1])))),bar=p=>h('div',{class:'bar'},h('i',{style:`width:${Math.min(100,p)}%`}));
const kBad=DAT.k>5.1||DAT.k<3.5,fluid=DAT.sys>=140&&DAT.ur<1000,pend=()=>CD.meds.filter(x=>!x).length+(kBad?1:0)+(fluid?1:0);
const meds=late=>h('div',{class:'card'},h('b',{},'💊 '+t('c_meds')),MEDS.map((m,i)=>h('button',{class:'vb',on:{click:()=>{CD.meds[i]=CD.meds[i]?0:1;cdSave();render();}}},(CD.meds[i]?'✔ ':'○ ')+t(m[0])+' · '+m[1]+(late&&!CD.meds[i]&&i===1?' · ⏰ '+t('c_late'):''))));
const water=()=>h('div',{class:'card'},h('b',{},'💧 '+t('c_water')+': '+CD.water+'/6'),bar(CD.water/6*100),h('button',{class:'btn',style:'font-size:1.2rem;margin-top:8px',on:{click:()=>{CD.water++;cdSave();render();}}},t('c_cup')));
const lvl=(k,key,n)=>h('div',{class:'card'},h('b',{},t(k)),chips([...Array(n).keys()].map(i=>[i+1,String(i+1)]),CD[key],v=>{CD[key]=v;cdSave();render();}));
const PANELS={
 pac:()=>h('div',{},h('div',{class:'card'},h('b',{},'🍽 '+t('c_meals')),[['c_ml1','08:00'],['c_ml2','12:30'],['c_ml3','19:00']].map(m=>h('div',{style:'margin:6px 0'},m[1]+' · '+t(m[0])))),h('div',{class:'row'},kpi('c_w',DAT.w,'kg',false)),meds(0),water()),
 coz:()=>h('div',{},alrt('c_alk'),h('div',{class:'card'},h('b',{},'✅ '+t('c_allow')),chp([['🍚','f_rice'],['🥚','f_egg'],['🍎','f_apple']])),h('div',{class:'card'},h('b',{},'⛔ '+t('c_forb')),chp([['🍌','f_banana'],['🍅','f_tomato'],['🥔','f_potato'],['🧂','f_salt']]))),
 enf:()=>h('div',{},h('div',{class:'row'},kpi('c_bp',DAT.sys+'/'+DAT.dia,'mmHg',DAT.sys>=140),kpi('c_hr',DAT.hr,'bpm',DAT.hr<60||DAT.hr>100)),h('div',{class:'card'},h('b',{},t('c_ad')+': '+DAT.ad+'%'),bar(DAT.ad)),meds(1)),
 nrn:()=>h('div',{},kBad?alrt('c_alk'):'',h('div',{class:'row'},kpi('c_k',DAT.k,'mEq/L',kBad),kpi('c_p',DAT.p,'mg/dL',DAT.p>4.5),kpi('c_w',DAT.w,'kg',false)),h('div',{class:'card'},h('b',{},t('c_ad')+': '+DAT.ad+'%'),bar(DAT.ad))),
 nut:()=>h('div',{},h('div',{class:'row'},kpi('c_bmi',DAT.bmi,'kg/m²',DAT.bmi<18.5||DAT.bmi>25),kpi('c_mm',DAT.mm,'kg',false)),h('div',{class:'card'},h('b',{},t('c_kcal')+': '+DAT.kcal+' / '+DAT.goal+' kcal'),bar(DAT.kcal/DAT.goal*100))),
 nef:()=>h('div',{},fluid?alrt('c_alf'):'',kBad?alrt('c_alk'):'',h('div',{class:'row'},kpi('c_bp',DAT.sys+'/'+DAT.dia,'mmHg',DAT.sys>=140),kpi('c_w',DAT.w,'kg',false),kpi('c_k',DAT.k,'mEq/L',kBad),kpi('c_ur',DAT.ur,'mL',DAT.ur<1000))),
 fis:()=>h('div',{},h('div',{class:'row'},kpi('c_st',DAT.st,'',false),kpi('c_mm',DAT.mm,'kg',false),kpi('c_gr',DAT.gr,'kg',false)),lvl('c_mob','mob',5)),
 psi:()=>h('div',{},h('div',{class:'card'},h('b',{},t('c_mood')),chips([1,2,3,4,5].map(i=>[i,['😞','🙁','😐','🙂','😄'][i-1]]),CD.mood,v=>{CD.mood=v;CD.moods.push(v);if(CD.moods.length>7)CD.moods.shift();cdSave();render();}),h('div',{style:'font-size:1.6rem'},CD.moods.map(i=>['😞','🙁','😐','🙂','😄'][i-1]).join(' '))),lvl('c_net','net',3)),
 pes:()=>h('div',{class:'dk'},h('div',{class:'row'},kpi('c_coh',3,'',false),kpi('c_pub',5,'',false),kpi('c_part',128,'',false)),h('p',{},t('c_gov')))};
function tour(i){const o=document.getElementById('tour');if(o)o.remove();if(i>3)return;
  document.body.append(h('div',{id:'tour',role:'dialog','aria-modal':'true','aria-label':t('c_tour'),style:'position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px'},
    h('div',{class:'card',style:'max-width:420px'},h('small',{},(i+1)+'/4'),h('p',{style:'font-size:1.1rem'},t('c_t'+(i+1))),h('div',{class:'row'},h('button',{class:'btn',on:{click:()=>tour(i+1)}},i<3?t('c_next'):t('c_start')),h('button',{class:'chip',on:{click:()=>tour(9)}},t('c_skip'))))));}
function twok(){const ok=KA&&KB;return h('div',{class:'card noprint'},h('h3',{style:'margin-top:0'},'🔐 '+t('c_twok')),h('small',{},t('c_twok_d')),h('div',{class:'row',style:'margin:8px 0'},h('button',{class:'chip'+(KA?' on':''),on:{click:()=>{KA=1;render();}}},t('c_keyA')),h('button',{class:'chip'+(KB?' on':''),on:{click:()=>{KB=1;render();}}},t('c_keyB')),h('button',{class:'chip','aria-label':'reset',on:{click:()=>{KA=KB=0;render();}}},'↺')),
  h('b',{style:'color:'+(ok?'var(--ok)':'var(--ac)')},ok?'🔓 '+t('c_released'):'🔒 '+t('c_locked')),ok?h('pre',{style:'overflow:auto;font-size:.8rem'},JSON.stringify({id:'P-7F3A',k:DAT.k,p:DAT.p,bp:DAT.sys+'/'+DAT.dia},null,1)):'');}
function imgp(){const im=h('img',{alt:'',style:'max-width:100%;max-height:220px;border-radius:12px;display:none;margin-top:8px'}),f=h('input',{type:'file',accept:'image/*','aria-label':t('c_img')});f.onchange=()=>{const x=f.files[0];if(x){im.src=URL.createObjectURL(x);im.style.display='block';}};return h('div',{class:'card noprint'},h('b',{},'🖼 '+t('c_img')),f,im);}
function ctools(){const ok='speechSynthesis' in window;return h('div',{class:'row noprint',style:'margin:8px 0'},
  ok?h('button',{class:'btn','aria-label':t('c_audio'),on:{click:()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($('#app').innerText.slice(0,3500));u.lang=['pt-BR','es-ES','en-GB'][L];u.rate=SPD;speechSynthesis.speak(u);}}},'🔊 '+t('c_audio')):'',
  ok?h('button',{class:'chip',on:{click:()=>{if(speechSynthesis.speaking&&!speechSynthesis.paused)speechSynthesis.pause();else speechSynthesis.resume();}}},'❚❚ '+t('c_pause')):'',
  [.8,1,1.25].map(x=>h('button',{class:'chip'+(SPD===x?' on':''),'aria-label':x+'x',on:{click:()=>{SPD=x;render();}}},x+'×')),
  h('button',{class:'chip',on:{click:()=>{try{window.print();}catch(e){}}}},'🖨 '+t('c_pdf')),h('button',{class:'chip',on:{click:()=>tour(0)}},'❓ '+t('c_tour')));}
function care(){if(!cprof().includes(CP))CP=cprof()[0];if(!S('tour',0)){W('tour',1);setTimeout(()=>tour(0),250);}
  return h('div',{},h('div',{class:'card sticky2'},h('b',{},t('c_pseudo')+': P-7F3A'),h('div',{class:'row'},h('span',{class:'tag'},t('c_ckd')),h('span',{class:'tag'},t('c_htn')),h('span',{class:'tag',style:'background:var(--lm)'},t('c_src')+': '+t(CD.wear?'c_wear':'c_man'))),
    h('small',{},t('c_upd')+': '+new Date(CD.ts).toLocaleString(['pt-BR','es-ES','en-GB'][L])+' · '+t('c_pend')+': '+pend())),
   ctools(),cprof().length>1?chips(cprof().map(x=>[x,t('c_'+x)]),CP,v=>{CP=v;render();}):'',PANELS[CP](),twok(),imgp(),h('small',{},t('c_demo')+' · '+t('lgpd')));}

// ---------- Gestão de treino (critérios + avaliação por prompt) e de cardápio/dieta ----------
const EXL=[['squat',['str','rts'],0],['bridge',['str','pain'],0],['row',['str'],0],['walk',['end','mob'],0],['bal',['bal'],0],['sts',['str','mob','bal'],0],['breath',['end','pain'],0],['jump',['rts'],1],['cycle',['end'],0],['stretch',['mob','pain'],0]],GOALS=['str','mob','end','bal','rts','pain'];
const RST=[['hta',/hipertens|hypertens|presi[oó]n alta/i],['imp',/osteoartr|artrose|osteoarth|fratura|fractura|fracture/i],['fall',/queda|ca[ií]da|\bfall/i],['resp',/dpoc|epoc|copd|dispneia|disnea|dyspnea/i],['acl',/\blca\b|\bacl\b|cruzad/i]];
const PR3=[['cons',2,2,10,5,4],['bal',3,3,10,6,5],['prog',4,3,12,7,6]];
const histTxt=p=>Array.isArray(p.h)?p.h[L]:(p.h||'');
const anon=(x,n)=>n.split(/\s+/).map(w=>w.replace(/[^\p{L}]/gu,'')).filter(w=>w.length>2).reduce((a,w)=>a.replace(new RegExp(w,'gi'),'[paciente]'),x).replace(/\S+@\S+/g,'[e-mail]').replace(/\+?\d[\d\s().-]{7,}\d/g,'[tel]');
const detect=p=>{const tx=(Array.isArray(p.h)?p.h.join(' '):(p.h||''))+' '+(p.c||''),r=RST.filter(x=>x[1].test(tx)).map(x=>x[0]);if(p.age>=65&&!r.includes('imp'))r.push('imp');return r;};
function propose(p,goals,rs){const sc=p.pr[p.pr.length-1],must=[...(rs.includes('fall')?['bal','sts']:[]),...(rs.includes('resp')?['breath']:[])];
  return PR3.map(([id,fq,st,rp,rpe,n])=>{const ex=EXL.filter(e=>!e[2]||(!rs.includes('imp')&&!rs.includes('resp')&&!(rs.includes('acl')&&sc<60))).map(e=>({e,m:e[1].filter(g=>goals.includes(g)).length}))
    .filter(x=>x.m>0||must.includes(x.e[0])).sort((a,b)=>(must.includes(b.e[0])-must.includes(a.e[0]))||b.m-a.m).slice(0,n).map(x=>x.e[0]);return{id,fq,st,rp,rpe,ex};});}
function score(p,q,goals,rs){let sf=100-Math.max(0,q.rpe-(rs.includes('resp')?5:rs.includes('hta')?6:10))*20;if(p.age>=65&&q.fq>3)sf-=15;if(rs.includes('fall')&&!q.ex.includes('bal'))sf-=25;if(rs.includes('imp')&&q.ex.includes('jump'))sf-=40;
  const cv=new Set();q.ex.forEach(id=>EXL.find(e=>e[0]===id)[1].forEach(g=>{if(goals.includes(g))cv.add(g);}));
  const s2=Math.max(0,Math.round(sf)),al=goals.length?Math.round(cv.size/goals.length*100):0,pg={cons:55,bal:75,prog:90}[q.id],ad=Math.max(0,100-Math.max(0,q.fq-3)*15-(p.adh<70?(q.fq-2)*10:0));
  return{s:s2,al,pg,ad,tot:Math.round(s2*.4+al*.3+pg*.15+ad*.15)};}
const mkPrompt=(p,goals,note,rs,pp)=>'SISTEMA: Você avalia propostas de treino em fisioterapia. Considere a história clínica, as restrições e os objetivos definidos pelo profissional. Pontue de 0 a 100 segurança, alinhamento aos objetivos, progressão e adesão, justifique e recuse propostas que violem restrições. Não prescreva sem revisão profissional.\nHISTÓRIA (anonimizada): '+anon(histTxt(p),p.n)+'\nOBJETIVOS: '+(goals.map(g=>t('g_'+g)).join(', ')||'-')+'\nOBSERVAÇÕES: '+(note||'-')+'\nRESTRIÇÕES: '+(rs.map(r=>t('r_'+r)).join('; ')||'-')+'\nPROPOSTAS:\n'+pp.map((q,i)=>`${i+1}) ${t('p_'+q.id)}: ${q.fq}x/sem, ${q.st}x${q.rp}, RPE ${q.rpe}; ${q.ex.map(e=>t('e_'+e)).join(', ')}`).join('\n');
const abar=(l,v)=>{const i=h('i',{style:'width:0'});requestAnimationFrame(()=>requestAnimationFrame(()=>{i.style.width=v+'%';}));return h('div',{style:'margin:5px 0'},h('small',{},l+': '+v),h('div',{class:'bar'},i));};
const savePats=()=>{if(me&&me.srv)syncSrv();else W('pats2',PATS);},myPat=()=>PATS.find(x=>x.id===(me&&me.pid));
let TP=null,TG=[],TN='',TR=null,TSP=false,DP=null,DSLOT=2;
function trn(){if(!canTrn())return h('div',{class:'card'},t('p_ro_trn'));const p=PATS.find(x=>x.id===TP)||PATS[0];TP=p.id;const rs=detect(p),note=h('textarea',{placeholder:t('t_note')}),root=h('div');
  if(TGP!==p.id){TG=defGoals(p);TGP=p.id;TR=null;}if(!TR&&TG.length){const pp=propose(p,TG,rs).map(q=>({...q,sc:score(p,q,TG,rs)}));TR={pp,best:pp.reduce((a,b)=>b.sc.tot>a.sc.tot?b:a).id};}note.value=TN;note.oninput=()=>{TN=note.value;};
  root.append('',
   h('div',{class:'card'},h('b',{},t('fhist')),h('p',{style:'margin:4px 0'},histTxt(p)||'—'),h('b',{},t('t_restr')),h('div',{},rs.length?rs.map(r=>h('div',{class:'tag',style:'display:block;margin:4px 0;background:var(--ac);color:#fff'},t('r_'+r))):'—'),
    h('b',{},t('t_goals')),chips(GOALS.map(g=>[g,(TG.includes(g)?'✔ ':'')+t('g_'+g)]),null,g=>{TG=TG.includes(g)?TG.filter(x=>x!==g):[...TG,g];render();}),note,
    h('button',{class:'btn',style:'margin-top:8px',on:{click:()=>{if(!TG.length)return;const pp=propose(p,TG,rs).map(q=>({...q,sc:score(p,q,TG,rs)}));TR={pp,best:pp.reduce((a,b)=>b.sc.tot>a.sc.tot?b:a).id};render();}}},t('t_gen'))));
  if(TR){TR.pp.forEach(q=>root.append(h('div',{class:'card rise',style:q.id===TR.best?'border-top-color:var(--ok)':''},h('div',{class:'row'},h('b',{style:'font-size:1.1rem'},t('p_'+q.id)),q.id===TR.best?h('span',{class:'tag',style:'background:var(--ok);color:#fff'},'★ '+t('t_best')):'',h('span',{class:'tag'},q.sc.tot+'/100')),
     h('small',{},`${q.fq}${t('t_week')} · ${q.st}×${q.rp} · ${t('t_rpe')} ${q.rpe}`),h('div',{class:'chips'},q.ex.map(e=>h('span',{class:'chip'},t('e_'+e)))),
     abar(t('t_safe'),q.sc.s),abar(t('t_align'),q.sc.al),abar(t('t_prog'),q.sc.pg),abar(t('t_adh'),q.sc.ad),
     h('button',{class:'btn',style:'margin-top:8px',on:{click:()=>{const {sc,...r}=q;p.trn={...r,goals:TG,by:me.n,date:today()};savePats();toast('✅ '+t('t_approved')+' · '+p.n);render();}}},t('t_approve')))));
   root.append(h('button',{class:'chip',on:{click:()=>{TSP=!TSP;render();}}},t('t_prompt')),TSP?h('pre',{style:'white-space:pre-wrap;font-size:.8rem'},mkPrompt(p,TG,TN,rs,TR.pp)):'',h('small',{style:'display:block'},t('t_aidisc')));}
  if(p.trn)root.append(h('div',{class:'card pop'},h('b',{},'✅ '+t('t_approved')+': '+t('p_'+p.trn.id)+' · '+p.trn.date+' · '+p.trn.by),h('div',{class:'chips'},p.trn.ex.map(e=>h('span',{class:'chip'},t('e_'+e))))));
  return root;}
function ptrain(){const p=myPat();if(!p||!p.trn)return h('div');p.trnLog=p.trnLog||{};const k=today(),lg=p.trnLog[k]=p.trnLog[k]||{done:[],rpe:null},sv=()=>{savePats();render();},pc=Math.round(lg.done.length/p.trn.ex.length*100);
  return h('div',{class:'card'},h('h3',{style:'margin-top:0'},'🏋 '+t('t_today')+' · '+t('p_'+p.trn.id)),h('small',{},`${p.trn.fq}${t('t_week')} · ${p.trn.st}×${p.trn.rp} · ${t('t_rpe')} ≤ ${p.trn.rpe}`),
    p.trn.ex.map(e=>h('button',{class:'vb'+(lg.done.includes(e)?' pop':''),on:{click:()=>{lg.done=lg.done.includes(e)?lg.done.filter(x=>x!==e):[...lg.done,e];sv();}}},(lg.done.includes(e)?'✔ ':'○ ')+t('e_'+e))),abar('%',pc),h('b',{},t('t_rpef')),chips([...Array(10).keys()].map(i=>[i+1,String(i+1)]),lg.rpe,v=>{lg.rpe=v;sv();}));}

const FD=[['rice','🍚',130,2.7,35,1,43],['egg','🥚',72,6.3,69,71,99],['apple','🍎',78,.4,160,2,16],['banana','🍌',89,1.1,358,1,22],['tomato','🍅',18,.9,237,5,24],['potato','🥔',87,1.9,379,5,44],['chicken','🍗',165,31,256,74,228],['fish','🐟',105,23,380,80,200],['beans','🫘',76,4.8,255,2,100],['oats','🥣',117,4,87,2,120],['milk','🥛',120,6.4,330,100,200],['bread','🍞',130,4.5,70,250,60],['carrot','🥕',35,.8,235,58,30],['pear','🍐',85,.6,190,2,20],['yogurt','🍶',100,6,260,80,200],['cauli','🥦',23,1.8,142,15,32],['oil','🫒',119,0,0,0,0],['pasta','🍝',158,5.8,44,1,58]];
const DM={renal:{kcal:1900,prot:57,K:2000,Na:2000,P:800},hta:{kcal:2000,prot:70,K:3500,Na:1500,P:1400},sarc:{kcal:2000,prot:85,K:3500,Na:2300,P:1400},resp:{kcal:2200,prot:85,K:3500,Na:2300,P:1400},sport:{kcal:2600,prot:115,K:4000,Na:2500,P:1500}};
const SL=['c_ml1','d_sn','c_ml2','c_ml3','d_sup'],SLF=[['oats','milk','bread','egg','pear'],['yogurt','apple','pear'],['rice','beans','chicken','fish','carrot','cauli','pasta','oil'],['rice','fish','chicken','cauli','carrot','potato','tomato','pasta','oil'],['milk','yogurt']];
const fd=id=>FD.find(x=>x[0]===id),dtot=m=>m.flat().reduce((r,id)=>{const f=fd(id);r.kcal+=f[2];r.prot+=f[3];r.K+=f[4];r.Na+=f[5];r.P+=f[6];return r;},{kcal:0,prot:0,K:0,Na:0,P:0});
function dsuggest(T){const m=[[],[],[],[],[]];let tt=dtot(m),g=0,s=0;
  const fits=f=>tt.K+f[4]<=T.K&&tt.Na+f[5]<=T.Na&&tt.P+f[6]<=T.P&&tt.kcal+f[2]<=T.kcal*1.03&&tt.prot+f[3]<=T.prot*1.15;
  while(tt.kcal<T.kcal*.97&&g++<150){let c=[];
    for(const sl of [s,0,1,2,3,4]){if(m[sl].length>=4)continue;SLF[sl].forEach(id=>{const f=fd(id);if(!fits(f))return;const rp=m.flat().filter(x=>x===id).length,cost=f[4]/T.K+f[5]/T.Na+f[6]/T.P;c.push({sl,id,sc:(f[2]/T.kcal+f[3]/T.prot*.4)/(cost+.02)/(1+rp*.8)});});if(c.length)break;}
    if(!c.length)break;c.sort((a,b)=>b.sc-a.sc);m[c[0].sl].push(c[0].id);tt=dtot(m);s=(c[0].sl+1)%5;}
  return m;}
const dget=p=>p.diet=p.diet||{model:null,targets:null,menu:[[],[],[],[],[]],eaten:{}};
function diet(){const p=PATS.find(x=>x.id===DP)||PATS[0];DP=p.id;const d=dget(p),root=h('div'),sv=()=>{savePats();render();};
  if(!canDiet()){root.append(h('div',{class:'card'},h('b',{},t('d_model')+': '+(d.model?t('dm_'+d.model):'—')),h('small',{style:'display:block;margin:6px 0'},t('p_ro_diet')),d.model?h('div',{},d.menu.map((m,i)=>h('div',{style:'margin:6px 0'},h('b',{},t(SL[i])+': '),m.map(id=>fd(id)[1]+' '+t('f_'+id)).join(' · ')||'—'))):''));return root;}
  root.append('',
   h('div',{class:'card'},h('b',{},t('d_model')),chips(Object.keys(DM).map(k=>[k,t('dm_'+k)]),d.model,k=>{d.model=k;d.targets={...DM[k]};d.by=me.n;sv();}),d.model?h('small',{},t('d_by')+': '+d.by):''));
  if(!d.model){const k=sugModel(p);root.append(h('div',{class:'card rise'},h('button',{class:'btn',style:'font-size:1.05rem',on:{click:()=>{d.model=k;d.targets={...DM[k]};d.by=me.n;d.menu=dsuggest(d.targets);savePats();toast('✨ '+t('dm_'+k));render();}}},'✨ '+t('d_apply')+': '+t('dm_'+k))));return root;}
  const T=d.targets,TT=dtot(d.menu);
  root.append(h('div',{class:'card'},[['d_kc','kcal','kcal',0],['d_prot','prot','g',0],['c_k','K','mg',1],['d_na','Na','mg',1],['c_p','P','mg',1]].map(([lb,k,u,lim])=>{const v=Math.round(TT[k]),over=lim&&v>T[k];return h('div',{style:'margin:6px 0'},h('small',{},`${t(lb)}: ${v}/${T[k]} ${u}${over?' ⚠ '+t('d_over'):''}`),h('div',{class:'bar'+(over?' shake':'')},h('i',{style:`width:${Math.min(100,Math.round(v/T[k]*100))}%;background:${over?'var(--ac)':lim?'var(--bl)':'var(--ok)'}`})));}),
    h('div',{class:'row'},h('button',{class:'btn',on:{click:()=>{d.menu=dsuggest(T);d.eaten={};sv();}}},'✨ '+t('d_sug')),h('button',{class:'chip',on:{click:()=>{d.menu=[[],[],[],[],[]];sv();}}},t('d_clr')))));
  root.append(h('div',{class:'card'},chips(SL.map((k,i)=>[i,t(k)+' ('+d.menu[i].length+')']),DSLOT,v=>{DSLOT=v;render();}),
    h('div',{class:'chips'},d.menu[DSLOT].map((id,i)=>h('button',{class:'chip on pop','aria-label':'remove '+t('f_'+id),on:{click:()=>{d.menu[DSLOT].splice(i,1);sv();}}},fd(id)[1]+' '+t('f_'+id)+' ✕'))),
    h('small',{},t('d_pal')),h('div',{class:'chips'},FD.map(f=>h('button',{class:'chip',on:{click:()=>{d.menu[DSLOT].push(f[0]);sv();}}},f[1]+' '+t('f_'+f[0])+(T.K<=2000&&f[4]>=300?' ⚠K':''))))),h('small',{},t('d_note')));
  return root;}
function pdiet(){const p=myPat();if(!p||!p.diet||!p.diet.model)return h('div');const d=p.diet,k=today(),en=d.eaten[k]=d.eaten[k]||{},act=d.menu.map((m,i)=>m.length?i:-1).filter(i=>i>=0),pc=act.length?Math.round(act.filter(i=>en[i]).length/act.length*100):0;
  return h('div',{class:'card'},h('h3',{style:'margin-top:0'},'🍽 '+t('d_menu')+' · '+t('dm_'+d.model)),abar(t('d_adh'),pc),
    act.map(i=>h('div',{class:'row rise',style:'margin:8px 0'},h('b',{style:'min-width:110px'},t(SL[i])),h('span',{style:'flex:1'},d.menu[i].map(id=>fd(id)[1]+' '+t('f_'+id)).join(' · ')),h('button',{class:'chip'+(en[i]?' on pop':''),on:{click:()=>{en[i]=en[i]?0:1;savePats();render();}}},(en[i]?'✔ ':'')+t('d_ate')))),h('small',{},t('d_note')));}

// ---------- UX: dock de ícones, início, paciente ativo, busca global (Ctrl+K), toasts ----------
const ICON={home:'🏠',games:'🎮',mag:'📰',net:'🌐',lab:'🔬',cli:'👥',trn:'🏋',diet:'🍽',care:'🫀',pac:'🧑'};
const NAVV=()=>!me?['mag']:IS_APP?({pac:['home','pac','care'],nut:['home','cli','diet','games','care'],fisio:['home','cli','trn','games','care'],med:['home','cli','trn','diet','games','care']})[me.r]:me.r==='pac'?['home','pac','care','mag']:me.r==='nut'?['home','cli','diet','games','lab','mag','care']:['home','cli','trn','diet','games','lab','net','mag','care'];
let AP=null,TGP=null;
const defGoals=p=>({orto:['str','rts'],geri:['str','bal','mob'],resp:['end','pain'],neuro:['mob','bal']})[p.c]||['str','mob'];
const sugModel=p=>/renal|drc|ckd|rim|kidney/i.test(histTxt(p)+' '+(Array.isArray(p.h)?p.h.join(' '):''))?'renal':/hipertens|hypertens/i.test(Array.isArray(p.h)?p.h.join(' '):(p.h||''))?'hta':p.c==='resp'?'resp':(p.age>=65||p.c==='geri')?'sarc':p.c==='orto'&&p.age<50?'sport':'hta';
function setAP(id){AP=id;TP=id;DP=id;GP=id;TR=null;TGP=null;}
function toast(m){if(navigator.vibrate)navigator.vibrate(15);const e=$('#toast');e.textContent=m;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>{e.className='';},2400);}
function home(){const tl=isProfP()?[['cli','#ffd23f'],...(canTrn()?[['trn','#ff9a62']]:[]),['diet','#9be15d'],['games','#ffb347'],['lab','#5cc8e8'],['net','#c3a6ff'],['care','#ff9fb8']]:[['pac','#ff9a62'],['care','#5cc8e8'],['mag','#9be15d']];
  return h('div',{},h('h2',{class:'rise'},t('hello')+', '+me.n.split(' ')[0]+' 👋'),h('p',{class:'mu'},t('hometip')),
    h('div',{class:'tiles'},tl.filter(x=>NAVV().includes(x[0])).map(([v,c],i)=>h('button',{class:'tile',style:`--c:${c};animation-delay:${i*70}ms`,on:{click:()=>go(v)}},h('span',{class:'ic'},ICON[v]),h('b',{},t(v)),h('small',{},t('tip_'+v))))));}
function palette(){const o=document.getElementById('pal');if(o){o.remove();return;}if(!me)return;
  const items=()=>[...NAVV().map(v=>({l:ICON[v]+' '+t(v),f:()=>go(v)})),...(isProfP()?PATS.map(p=>({l:'👤 '+p.n,f:()=>{setAP(p.id);go('ficha');}})):[]),...(isProfP()?PJ.map(p=>({l:'🔬 '+(p.t[L]||p.t[0]),f:()=>{PID=p.id;go('proj');}})):[])];
  const inp=h('input',{placeholder:t('search')+'…','aria-label':t('search')}),list=h('div'),box=h('div',{id:'pal',role:'dialog','aria-modal':'true'},h('div',{class:'card'},inp,list));
  const draw=()=>{list.innerHTML='';items().filter(x=>x.l.toLowerCase().includes(inp.value.toLowerCase())).slice(0,8).forEach((x,i)=>list.append(h('button',{class:'vb'+(i?'':' on'),on:{click:()=>{box.remove();x.f();}}},x.l)));};
  inp.oninput=draw;inp.onkeydown=e=>{if(e.key==='Escape')box.remove();if(e.key==='Enter'){const b=list.querySelector('button');if(b)b.click();}};box.onclick=e=>{if(e.target===box)box.remove();};document.body.append(box);draw();inp.focus();}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette();}});

// ---------- Modo servidor: sincronização de treino e dieta com a API ----------
const ESPMAP={orto:'MUSCULO_ESQUELETICA',resp:'RESPIRATORIA_UTI',neuro:'NEURO_FUNCIONAL',geri:'GERONTOLOGIA'},SNAP={};
const emptyP=()=>h('div',{class:'card'},h('p',{},t('fnone')),h('button',{class:'btn',on:{click:()=>go('cli')}},t('cli')));
const snapOf=p=>{const k=today(),d=p.dias&&p.dias[k]?p.dias[k]:null,cdx=(me&&me.r==='pac'&&p.id===me.pid)?{water:CD.water,mood:CD.mood,moods:CD.moods,net:CD.net,mob:CD.mob,meds:CD.meds}:null,lg=p.trnLog&&p.trnLog[k]?JSON.stringify(p.trnLog[k]):'';
  return{tr:p.trn?JSON.stringify({id:p.trn.id,freq:p.trn.fq,series:p.trn.st,reps:p.trn.rp,rpe:p.trn.rpe,exercicios:p.trn.ex,objetivos:p.trn.goals||[],by:p.trn.by,date:p.trn.date}):'',lg,
   dp:p.diet&&p.diet.model?JSON.stringify({modelo:p.diet.model,metas:p.diet.targets,cardapio:p.diet.menu}):'',en:p.diet&&p.diet.eaten&&p.diet.eaten[k]?JSON.stringify(p.diet.eaten[k]):'',
   dy:(d||cdx)?JSON.stringify({d,cdx}):'',xn:(p.xm||[]).length,pn:(p.pr||[]).length};};
async function syncSrv(){const k=today();for(const p of PATS){const n=snapOf(p),o=SNAP[p.id]||{tr:'',lg:'',dp:'',en:'',dy:'',xn:n.xn,pn:n.pn};SNAP[p.id]=n;
  try{if(n.tr&&n.tr!==o.tr)await API.call('PUT',`/pacientes/${p.id}/treino`,{dados:JSON.parse(n.tr)});
    if(n.lg&&n.lg!==o.lg&&p.trn)await API.call('PATCH',`/pacientes/${p.id}/treino`,{data:k,valor:{concluidos:p.trnLog[k].done,rpe:p.trnLog[k].rpe}});
    if(n.dp&&n.dp!==o.dp)await API.call('PUT',`/pacientes/${p.id}/dieta`,JSON.parse(n.dp));
    if(n.en&&n.en!==o.en)await API.call('PATCH',`/pacientes/${p.id}/dieta`,{data:k,valor:Object.fromEntries(Object.entries(p.diet.eaten[k]).map(([a,b])=>[a,!!b]))});
    if(n.dy&&n.dy!==o.dy){const {d,cdx}=JSON.parse(n.dy);await API.call('PUT',`/pacientes/${p.id}/dias`,{data:k,...(d?{aguaMl:d.agua,atividadeMin:d.ativ,dorEva:d.eva}:{}),...(cdx?{extras:cdx}:{})});}
    if(n.xn>o.xn)await API.call('POST',`/pacientes/${p.id}/exames`,p.xm.slice(o.xn).map(x=>({parametro:x[0],valor:x[1],unidade:x[2],refMin:x[3][0],refMax:x[3][1],data:x[4]})));
    if(n.pn>o.pn)for(const v of p.pr.slice(o.pn))await API.call('POST',`/pacientes/${p.id}/eventos`,{data:k,tipo:'CONTROLE',titulo:'Funcionalidade',funcao:v});}
  catch(e){SNAP[p.id]=o;}}}
function restoreCD(){const p=myPat(),e=p&&p.cd&&p.cd[today()];if(e)CD={...CD,water:e.water==null?CD.water:e.water,mood:e.mood==null?CD.mood:e.mood,moods:e.moods||CD.moods,net:e.net==null?CD.net:e.net,mob:e.mob==null?CD.mob:e.mob,meds:e.meds||CD.meds};}
const sigOf=a=>JSON.stringify(a.map(p=>[p.id,p.pr,p.xm,p.dias,p.cd,p.trn,p.trnLog,p.diet&&[p.diet.model,p.diet.menu,p.diet.eaten]]));
/** Atualiza os dados vindos de outros aparelhos: envia o que é local e traz o que mudou no servidor */
async function pullSrv(){if(!(API.on&&me&&me.srv))return false;await syncSrv();
  try{const f=await API.loadAll(),gch=await gmSrvLoad();if(sigOf(f)===sigOf(PATS)&&!gch){if(gch)render();return false;}PATS=f;if(me.r==='pac')me.pid=(PATS[0]||{}).id;restoreCD();f.forEach(p=>{SNAP[p.id]=snapOf(p);});
    const ae=document.activeElement;if(!(ae&&/^(input|textarea|select)$/i.test(ae.tagName||'')))render();return true;}catch(e){return false;}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pullSrv();});setInterval(pullSrv,60000);

// ---------- Perfis: médico (tudo), nutricionista (dieta), fisioterapeuta (treino); contas vinculadas e equipe ----------
function isProfP(){return !!me&&['fisio','med','nut'].includes(me.r);}
const canTrn=()=>!!me&&['fisio','med'].includes(me.r),canDiet=()=>!!me&&['nut','med'].includes(me.r);
const mapRole=r=>r==='MEDICO'?'med':r==='NUTRICIONISTA'?'nut':(r==='PACIENTE'||r==='CUIDADOR')?'pac':'fisio';
async function ensureTeam(){let ch=0;for(const [e,n,r,pw,sp,lv] of [['medico@physiolab.app','Dr. Paulo Mendes','med','medico123','orto','dr'],['nutri@physiolab.app','Dra. Carla Nunes','nut','nutri123','geri','esp'],['medico2@physiolab.app','Dra. Renata Alves','med','medico123','resp','dr']]){if(!U.some(u=>u.e===e)){U.push({e,n,r,h:await enc(pw),codes:[],sp,lv});ch=1;}}if(ch)W('users',U);}
function accessCard(p){const em=inp('e-mail','email'),nm2=inp(t('name')),out=h('div',{role:'status'}),tm=inp('e-mail','email'),tl2=h('div'),tyd=h('div'),rld=h('div');let tp='pac',rp='med';
  [em,nm2,tm].forEach(x=>{x.style.cssText='width:auto;flex:1;min-width:150px';});
  const dc=()=>{tyd.innerHTML='';tyd.append(chips([['pac',t('a_pat')],['cui',t('a_cui')]],tp,v=>{tp=v;dc();}));rld.innerHTML='';rld.append(chips([['med',t('a_med')],['nut',t('a_nut')],['fis',t('a_fis')]],rp,v=>{rp=v;dc();}));};dc();
  const team=p.team=p.team||[],dt=()=>{tl2.innerHTML='';team.forEach(m=>tl2.append(h('div',{class:'row',style:'margin:4px 0'},h('span',{class:'tag'},t('a_'+m.role)),m.e)));};dt();
  const mk=async()=>{const e2=em.value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e2)||!nm2.value.trim()){out.textContent=t('bad');return;}
    if(API.on&&me.srv){try{const r=await API.call('POST','/pacientes/'+p.id+'/conta',{tipo:tp==='pac'?'PACIENTE':'CUIDADOR',email:e2,nome:nm2.value.trim()});out.textContent=r.senhaProvisoria?t('a_tmp')+': '+r.senhaProvisoria:t('a_linked');}catch(x){out.textContent=t('bad');}return;}
    if(U.some(u=>u.e===e2)){out.textContent=t('bad');return;}const tmp=rid()+rid()+'9';U.push({e:e2,n:nm2.value.trim(),r:'pac',pid:p.id,cui:tp==='cui'?1:0,h:await enc(tmp),codes:[],sp:'orto',lv:'esp'});W('users',U);out.textContent=t('a_tmp')+': '+tmp;};
  const addT=async()=>{const e2=tm.value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e2))return;
    if(API.on&&me.srv){try{await API.call('POST','/pacientes/'+p.id+'/equipe',{email:e2,papel:{med:'MEDICO',nut:'NUTRICIONISTA',fis:'FISIOTERAPEUTA'}[rp]});team.push({e:e2,role:rp});dt();}catch(x){out.textContent=t('bad');}return;}
    team.push({e:e2,role:rp});savePats();dt();};
  return h('div',{class:'card'},h('h3',{style:'margin-top:0'},'🔑 '+t('a_title')),tyd,h('div',{class:'row'},nm2,em,h('button',{class:'btn',on:{click:mk}},t('a_acc'))),out,h('b',{},t('a_team')),rld,tl2,h('div',{class:'row'},tm,h('button',{class:'btn',on:{click:addT}},t('add'))),h('small',{},t('a_note')));}

// ---------- Aplicativo Android: perfil restrito, servidor configurável, sincronização ao voltar a conexão ----------
let SRVI=null;
const cprof=()=>IS_APP?(({pac:['pac'],nut:['nrn','nut','coz'],fisio:['fis'],med:['nef','enf','nrn','nut','fis']})[me&&me.r]||CPROF):CPROF;
function srvInp(){SRVI=inp(t('srvurl'));SRVI.value=srvUrl();return SRVI;}
window.addEventListener('online',()=>{pullSrv();});

// ---------- Lembretes de treino, refeição e medicação (notificações locais; funcionam sem internet) ----------
const REMT=['08:00','10:30','12:30','19:00','21:30'],WDAYS={1:[4],2:[2,5],3:[2,4,6],4:[2,3,5,6],5:[2,3,4,5,6],6:[2,3,4,5,6,7],7:[1,2,3,4,5,6,7]}; // weekday do Capacitor: 1=domingo ... 7=sábado
const remCfg=()=>({train:true,meal:true,med:true,ttime:'18:00',...S('rem',{})}),hm=x=>{const [a,b]=x.split(':').map(Number);return{hour:a,minute:b};};
function remList(p){const c=remCfg(),o=[];
  if(c.med)MEDS.forEach((m,i)=>o.push({id:1000+i,title:'💊 '+t('r_med'),body:t(m[0])+' · '+m[1],schedule:{on:hm(m[1]),repeats:true}}));
  if(c.meal&&p.diet&&p.diet.model)p.diet.menu.forEach((m,i)=>{if(m.length)o.push({id:2000+i,title:'🍽 '+t('r_meal'),body:t(SL[i])+': '+m.slice(0,3).map(x=>t('f_'+x)).join(', '),schedule:{on:hm(REMT[i]),repeats:true}});});
  if(c.train&&p.trn)(WDAYS[p.trn.fq]||WDAYS[3]).forEach((wd,i)=>o.push({id:3000+i,title:'🏋 '+t('r_train'),body:t('p_'+p.trn.id)+' · '+p.trn.ex.slice(0,3).map(e=>t('e_'+e)).join(', '),schedule:{on:{weekday:wd,...hm(c.ttime)},repeats:true}}));
  return o;}
const LNP=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;let REMWEB=[];
async function remSync(force){const p=myPat();if(!me||me.r!=='pac'||!p)return 0;const list=remList(p),sig=JSON.stringify(list.map(x=>[x.id,x.title,x.body,x.schedule]));if(!force&&sig===lsGet('kx_rsig'))return list.length;
  const ln=LNP();if(ln){try{const pend=await ln.getPending();if(pend.notifications.length)await ln.cancel({notifications:pend.notifications});if(list.length)await ln.schedule({notifications:list});lsSet('kx_rsig',sig);}catch(e){return -1;}}else{REMWEB=list;lsSet('kx_rsig',sig);}
  return list.length;}
async function remAsk(){const ln=LNP();if(ln){const r=await ln.requestPermissions();return r.display==='granted';}if('Notification' in window)return (await Notification.requestPermission())==='granted';return false;}
function remTest(){const ln=LNP(),n={title:'🔔 PhysioLab',body:t('r_testmsg')};if(ln)ln.schedule({notifications:[{id:999,...n,schedule:{at:new Date(Date.now()+5000)}}]});else if('Notification' in window&&Notification.permission==='granted')setTimeout(()=>new Notification(n.title,{body:n.body}),5000);}
setInterval(()=>{if(LNP()||!('Notification' in window)||Notification.permission!=='granted')return;const d=new Date(),k=d.toDateString()+d.getHours()+':'+d.getMinutes();
  REMWEB.forEach(x=>{const on=x.schedule.on;if(on.hour===d.getHours()&&on.minute===d.getMinutes()&&(!on.weekday||on.weekday===d.getDay()+1)&&remTest.last!==k+x.id){remTest.last=k+x.id;new Notification(x.title,{body:x.body});}});},30000);
function remCard(){const c=remCfg(),st=h('small',{role:'status'}),sv=(k,v)=>{W('rem',{...remCfg(),[k]:v});render();};
  const tg=(k,l)=>h('button',{class:'chip'+(c[k]?' on':''),on:{click:()=>sv(k,!c[k])}},(c[k]?'✔ ':'')+l),ti=h('input',{type:'time','aria-label':t('r_time')});ti.value=c.ttime;ti.style.cssText='width:auto';ti.onchange=()=>sv('ttime',ti.value||'18:00');
  return h('div',{class:'card'},h('h3',{style:'margin-top:0'},'🔔 '+t('r_title')),h('div',{class:'chips'},tg('train','🏋 '+t('trn')),tg('meal','🍽 '+t('c_meals')),tg('med','💊 '+t('c_meds'))),h('label',{},t('r_time')+' ',ti),
    h('div',{class:'row',style:'margin:8px 0'},h('button',{class:'btn',on:{click:async()=>{if(!(await remAsk())){st.textContent=t('r_denied');return;}const n=await remSync(true);st.textContent=n<0?t('r_denied'):t('r_count').replace('{n}',n);}}},t('r_on')),h('button',{class:'chip',on:{click:()=>{remTest();st.textContent=t('r_testwait');}}},'🧪 '+t('r_test'))),st,h('small',{style:'display:block'},t('r_note')));}

// ---------- Jogos terapêuticos: catálogo, atribuição por especialista, desempenho, ajustes, módulos e tickets ----------
const GM_SP=['neuro','geri','resp','orto'],GSTAT=['ABERTO','ANALISE','DESENV','CONCLUIDO'],GSK={ABERTO:'tk_s_open',ANALISE:'tk_s_rev',DESENV:'tk_s_dev',CONCLUIDO:'tk_s_done'};
let GT='cat',GSP='',GTF='',TKF={ty:'idea',pr:'mid',gm:'',lk:false};
const gk=k=>(me&&me.srv?'s':'')+k,gmI=()=>S(gk('gm_inst'),[]),gmA=()=>S(gk('gm_asg'),[]),gmS=()=>S(gk('gm_ses'),[]),gmT=()=>S(gk('gm_tk'),[]),gmSet=(k,v)=>W(gk(k),v);
const modOk=x=>!x.status||x.status==='APROVADO',MODS_ALL=()=>[...MODULES,...gmI().filter(x=>!MODULES.some(b=>b.m.id===x.m.id))],MODS=()=>MODS_ALL().filter(modOk),fmod=id=>MODS_ALL().find(x=>x.m.id===id),gl=o=>(o&&(o[['pt','es','en'][L]]||o.pt))||'';
const cmp=(a,op,b)=>op==='>='?a>=b:op==='<='?a<=b:op==='>'?a>b:a<b,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),canInstall=()=>!!me&&me.r==='med';
const alias=pid=>'P-'+String(pid).replace(/\W/g,'').slice(-4).toUpperCase(),gsrv=f=>{if(API.on&&me&&me.srv)f().catch(()=>{});};
function gmValidate(m,html){const e=[];if(!m||typeof m!=='object')return['manifest'];if(!/^[a-z0-9-]{3,40}$/.test(m.id||''))e.push('id');if(!m.nome||!m.nome.pt)e.push('nome.pt');if(!/^\d+\.\d+\.\d+$/.test(m.versao||''))e.push('versao');
  if(!Array.isArray(m.especialidades)||!m.especialidades.length||m.especialidades.some(x=>!GM_SP.includes(x)))e.push('especialidades');
  if(!Array.isArray(m.parametros)||m.parametros.some(p=>!p.k||!(p.min<p.max)||p.padrao<p.min||p.padrao>p.max))e.push('parametros');
  if(!Array.isArray(m.metricas)||!m.metricas.length||m.metricas.some(x=>!x.k||!['maior','menor'].includes(x.melhor)))e.push('metricas');
  const ks=new Set((m.parametros||[]).map(p=>p.k)),mk=new Set((m.metricas||[]).map(x=>x.k));(m.adaptacao||[]).forEach(r=>{if(!r.se||!r.ent||!mk.has(r.se.k)||!ks.has(r.ent.k)||!['>=','<=','>','<'].includes(r.se.op))e.push('adaptacao');});
  if(typeof html!=='string'||html.length<50||html.length>1500000)e.push('html');else if(!/parent\.postMessage/.test(html)||!/type\s*:\s*['"]result['"]/.test(html))e.push('SDK postMessage result');return e;}
function gmActivate(id,p){const mod=fmod(id);if(!mod||!modOk(mod)){toast('🔐 '+t('gm_pend1'));return;}const a={id:'a'+rid(),pid:p.id,game:id,by:me.e,byName:me.n,esp:me.sp||'',params:Object.fromEntries(mod.m.parametros.map(x=>[x.k,x.padrao])),date:today(),active:true,sugFrom:0},l=gmA();l.push(a);gmSet('gm_asg',l);toast('🎮 '+gl(mod.m.nome)+' → '+p.n);
  gsrv(async()=>{const r=await API.call('POST','/jogos/atribuicoes',{pacienteId:p.id,jogoId:id,parametros:a.params,especialidade:a.esp});a.id=r.id;gmSet('gm_asg',l);});render();}
function gmRecord(a,d){const mod=fmod(a.game),m={};mod.m.metricas.forEach(x=>{const v=Number(d.metrics[x.k]);if(isFinite(v))m[x.k]=v;});
  const s={id:'s'+rid(),asg:a.id,pid:a.pid,game:a.game,date:today(),ts:Date.now(),metrics:m,params:{...a.params},dur:+d.duracaoS||0},l=gmS();l.push(s);gmSet('gm_ses',l);gsrv(()=>API.call('POST','/jogos/sessoes',{atribuicaoId:a.id,metricas:m,parametros:a.params,duracaoS:s.dur}));return s;}
/** Executa o módulo isolado (iframe sandbox sem rede): o jogo só recebe parâmetros e devolve métricas por postMessage */
function gmPlay(a){const mod=fmod(a.game);if(!mod||!(a.id==='preview'||modOk(mod)))return;const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; font-src data:">';
  const fr=h('iframe',{sandbox:'allow-scripts',title:gl(mod.m.nome),style:'flex:1;width:100%;border:0;background:#fff'});fr.srcdoc=csp+mod.html;
  const close=()=>{window.removeEventListener('message',on);box.remove();render();};
  const on=e=>{if(e.source!==fr.contentWindow)return;const d=e.data||{};if(d.type==='ready')fr.contentWindow.postMessage({type:'init',params:a.params,lang:['pt','es','en'][L],alias:alias(a.pid)},'*');if(d.type==='result'&&d.metrics){if(a.id==='preview')toast('🔍 '+JSON.stringify(d.metrics));else{gmRecord(a,d);toast('🎮 '+t('gm_done'));}}};
  const box=h('div',{id:'gplay',role:'dialog','aria-modal':'true',style:'position:fixed;inset:0;z-index:58;background:var(--bg);display:flex;flex-direction:column'},h('div',{class:'row',style:'padding:8px 12px'},h('b',{style:'flex:1'},mod.m.icone+' '+gl(mod.m.nome)),h('button',{class:'chip','aria-label':'close',on:{click:close}},'✕')),fr);
  window.addEventListener('message',on);document.body.append(box);}
const gmSug=a=>{const mod=fmod(a.game);if(!mod)return[];const ses=gmS().filter(s=>s.asg===a.id).slice(a.sugFrom||0);return (mod.m.adaptacao||[]).filter(r=>{const last=ses.slice(-r.se.sessoes);return last.length>=r.se.sessoes&&last.every(s=>s.metrics[r.se.k]!==undefined&&cmp(s.metrics[r.se.k],r.se.op,r.se.v));});};
function gmPatch(a,f){const l=gmA(),x=l.find(y=>y.id===a.id);if(!x)return;Object.assign(x,f);gmSet('gm_asg',l);gsrv(()=>API.call('PATCH','/jogos/atribuicoes/'+a.id,{parametros:x.params,ativo:x.active}));}
function gmApply(a,r){const mod=fmod(a.game),pr=mod.m.parametros.find(x=>x.k===r.ent.k),np={...a.params,[pr.k]:clamp(a.params[pr.k]+r.ent.delta*(pr.passo||1),pr.min,pr.max)};gmPatch(a,{params:np,sugFrom:gmS().filter(s=>s.asg===a.id).length});toast('✔ '+gl(pr.nome)+': '+np[pr.k]);render();}
const spk=(v,w=110,h2=34)=>{if(v.length<2)return h('small',{},'—');const mn=Math.min(...v),mx=Math.max(...v),sp=mx-mn||1,s2=document.createElement('span');s2.innerHTML=`<svg width="${w}" height="${h2}"><polyline fill="none" stroke="#14a3c7" stroke-width="2.5" points="${v.map((y,i)=>`${(i*(w-6)/(v.length-1)+3).toFixed(1)},${(h2-3-(y-mn)/sp*(h2-6)).toFixed(1)}`).join(' ')}"/></svg>`;return s2;};
function gmAsgCard(a){const mod=fmod(a.game),p=PATS.find(x=>x.id===a.pid);if(!mod||!p)return '';const ses=gmS().filter(s=>s.asg===a.id),sug=gmSug(a),rel=(mod.m.relevancia||{})[a.esp]||[];
  const ms=[...mod.m.metricas].sort((x,y)=>rel.includes(y.k)-rel.includes(x.k));
  return h('div',{class:'card rise',style:a.active?'':'opacity:.6'},h('div',{class:'row'},h('span',{style:'font-size:1.6rem'},mod.m.icone),h('b',{style:'flex:1'},gl(mod.m.nome)+' · '+p.n),h('span',{class:'tag'},a.active?t('gm_active'):'⏸')),
    h('small',{},t('gm_by')+': '+a.byName+(a.esp?' ('+t('th_'+a.esp)+')':'')+' · '+a.date+' · '+ses.length+' '+t('gm_sessions')),h('b',{style:'display:block;margin-top:8px'},t('gm_metrics')),
    ses.length?ms.map(x=>{const v=ses.map(s=>s.metrics[x.k]).filter(y=>y!==undefined),last=v[v.length-1],pv=v[v.length-2],bt=pv===undefined?0:(x.melhor==='maior'?last-pv:pv-last),hit=x.meta!==undefined&&(x.melhor==='maior'?last>=x.meta:last<=x.meta);
      return h('div',{class:'row',style:'margin:4px 0'},h('span',{style:'min-width:170px'},(rel.includes(x.k)?'★ ':'')+gl(x.nome)),h('b',{style:'color:'+(hit?'var(--ok)':'var(--tx)')},last+' '+x.un),h('small',{},bt>0?'▲':bt<0?'▼':'•'),x.meta!==undefined?h('small',{},'('+t('gm_goal')+' '+x.meta+')'):'',spk(v));}):h('small',{},t('gm_nosess')),
    h('b',{style:'display:block;margin-top:8px'},t('gm_params')),
    mod.m.parametros.map(x=>{const val=h('b',{},String(a.params[x.k])),r=h('input',{type:'range',min:x.min,max:x.max,step:x.passo||1,value:a.params[x.k],'aria-label':gl(x.nome)});r.oninput=()=>{val.textContent=r.value;};r.onchange=()=>{gmPatch(a,{params:{...a.params,[x.k]:+r.value}});toast('✔ '+gl(x.nome)+': '+r.value);};return h('div',{style:'margin:6px 0'},h('small',{},gl(x.nome)+': '),val,r);}),
    h('b',{style:'display:block;margin-top:8px'},t('gm_sug')),
    sug.length?sug.map(r=>h('div',{class:'card',style:'margin:6px 0'},h('small',{},gl(r.nota)),h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'btn',on:{click:()=>gmApply(a,r)}},t('gm_apply')),h('button',{class:'chip',on:{click:()=>{gmPatch(a,{sugFrom:ses.length});render();}}},t('gm_ignore'))))):h('small',{},t('gm_nosug')),
    h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'chip',on:{click:()=>{gmPatch(a,{active:!a.active});render();}}},a.active?'⏸ '+t('c_pause'):'▶ '+t('gm_active'))));}
function gmCat(){const p=PATS.find(x=>x.id===AP)||PATS[0],box=h('div',{class:'grid'});
  MODS().filter(x=>!GSP||x.m.especialidades.includes(GSP)).forEach(x=>{const rec=p&&x.m.especialidades.includes(p.c),on=p&&gmA().some(a=>a.pid===p.id&&a.game===x.m.id&&a.active);
    box.append(h('div',{class:'card rise'},h('div',{class:'row'},h('span',{style:'font-size:2rem'},x.m.icone),h('b',{style:'flex:1'},gl(x.m.nome)),rec?h('span',{class:'tag',style:'background:var(--ok);color:#fff'},'★ '+t('gm_rec')):''),h('div',{class:'chips'},x.m.especialidades.map(s=>h('span',{class:'chip'},t('th_'+s)))),h('small',{},gl(x.m.descricao)),
      h('button',{class:'btn',style:'margin-top:8px',...((on||!p)?{disabled:''}:{}),on:{click:()=>gmActivate(x.m.id,p)}},on?'✔ '+t('gm_active'):'🎮 '+t('gm_act')+(p?' '+p.n.split(' ')[0]:''))));});
  const mf=h('input',{type:'file',accept:'.json','aria-label':t('gm_manifest')}),hf=h('input',{type:'file',accept:'.html','aria-label':t('gm_html')}),msg=h('small',{role:'status'}),rd=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=no;r.readAsText(f);});
  const inst=async()=>{try{if(!mf.files[0]||!hf.files[0])return;const m=JSON.parse(await rd(mf.files[0])),html=await rd(hf.files[0]),er=gmValidate(m,html);if(er.length){msg.textContent=t('gm_insterr')+' '+er.join(', ');return;}
    const hash=await gmHash(html),old=gmI().find(x=>x.m.id===m.id),same=old&&old.hash===hash,l=gmI().filter(x=>x.m.id!==m.id);l.push({m,html,hash,achados:gmRisks(html),status:same?old.status:'PENDENTE',by:same?old.by:me.e,byName:same?old.byName:me.n,date:today(),rev:same?old.rev:null});gmSet('gm_inst',l);
      gsrv(()=>API.call('POST','/jogos/modulos',{manifesto:m,html}));toast('📦 '+t('gm_sent'));render();}catch(e){msg.textContent=t('gm_insterr')+' manifest.json';}};
  return h('div',{},chips([['',t('all')],...GM_SP.map(s=>[s,t('th_'+s)])],GSP,v=>{GSP=v;render();}),box,canInstall()?h('div',{class:'card'},h('b',{},'📦 '+t('gm_install')),h('small',{style:'display:block;margin:4px 0'},t('gm_sand')),mf,hf,h('button',{class:'btn',style:'margin-top:6px',on:{click:inst}},t('gm_instbtn')),msg):'',canInstall()?gmReview():'');}
function gmTkView(){const l=gmT().filter(x=>!GTF||x.status===GTF),ti=inp(t('tk_title')),tx=h('textarea',{placeholder:t('tk_desc')}),p=PATS.find(x=>x.id===AP);
  const send=()=>{if(!ti.value.trim())return;const k={id:'t'+rid(),by:me.e,byName:me.n,game:TKF.gm,pid:TKF.lk&&p?p.id:null,type:TKF.ty,prio:TKF.pr,title:ti.value.trim(),text:tx.value.trim(),status:'ABERTO',votes:[],comments:[],date:today()},a=gmT();a.unshift(k);gmSet('gm_tk',a);
    gsrv(async()=>{const r=await API.call('POST','/jogos/tickets',{tipo:k.type,prioridade:k.prio,titulo:k.title,descricao:k.text,jogoId:k.game||undefined,pacienteId:k.pid||undefined});k.id=r.id;gmSet('gm_tk',a);});toast('💡 '+t('tk_send'));render();};
  const form=h('div',{class:'card'},chips(['bug','idea','newg','adj'].map(x=>[x,t('tk_'+x)]),TKF.ty,v=>{TKF.ty=v;render();}),chips(['low','mid','high'].map(x=>[x,t('tk_'+x)]),TKF.pr,v=>{TKF.pr=v;render();}),chips([['',t('tk_general')],...MODS().map(x=>[x.m.id,x.m.icone+' '+gl(x.m.nome)])],TKF.gm,v=>{TKF.gm=v;render();}),
    ti,tx,p?h('button',{class:'chip'+(TKF.lk?' on':''),on:{click:()=>{TKF.lk=!TKF.lk;render();}}},(TKF.lk?'✔ ':'')+t('tk_link')+' · '+alias(p.id)):'',h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',on:{click:send}},t('tk_send'))));
  const upd=(k,f,call)=>{const a=gmT(),x=a.find(y=>y.id===k.id);f(x);gmSet('gm_tk',a);gsrv(call);render();};
  const cards=l.map(k=>{const ci=inp(t('tk_comment')),gm=fmod(k.game);return h('div',{class:'card rise'},h('div',{class:'row'},h('span',{class:'tag'},t('tk_'+k.type)),h('span',{class:'tag',style:'background:var(--lm)'},t('tk_'+k.prio)),h('span',{class:'tag',style:'background:var(--bl);color:#fff'},t(GSK[k.status])),gm?h('span',{class:'chip'},gm.m.icone+' '+gl(gm.m.nome)):'',k.pid?h('span',{class:'chip'},alias(k.pid)):''),
    h('b',{style:'display:block;margin:6px 0'},k.title),h('small',{},k.byName+' · '+k.date),h('p',{style:'margin:6px 0;white-space:pre-wrap'},k.text),
    h('div',{class:'row'},h('button',{class:'chip'+(k.votes.includes(me.e)?' on':''),on:{click:()=>upd(k,x=>{x.votes=x.votes.includes(me.e)?x.votes.filter(v=>v!==me.e):[...x.votes,me.e];},()=>API.call('PATCH','/jogos/tickets/'+k.id,{voto:true}))}},'👍 '+k.votes.length),
      canInstall()?GSTAT.map(s=>h('button',{class:'chip'+(k.status===s?' on':''),on:{click:()=>upd(k,x=>{x.status=s;},()=>API.call('PATCH','/jogos/tickets/'+k.id,{status:s}))}},t(GSK[s]))):''),
    k.comments.map(c=>h('div',{class:'item'},h('small',{},c.by+' · '+c.date+': '),c.text)),
    h('div',{class:'row'},ci,h('button',{class:'chip',on:{click:()=>{if(!ci.value.trim())return;const tx2=ci.value.trim();upd(k,x=>{x.comments.push({by:me.n,text:tx2,date:today()});},()=>API.call('POST','/jogos/tickets/'+k.id+'/comentarios',{texto:tx2}));}}},t('tk_comment'))));});
  return h('div',{},form,chips([['',t('all')],...GSTAT.map(s=>[s,t(GSK[s])])],GTF,v=>{GTF=v;render();}),cards);}
function games(){const asg=[...gmA()].sort((a,b)=>(b.active-a.active)||((b.pid===AP)-(a.pid===AP)));
  return h('div',{},chips([['cat','🎮 '+t('gm_cat')],['asg','🩺 '+t('gm_asg')+' ('+asg.filter(a=>a.active).length+')'],['tk','💡 '+t('gm_tk')]],GT,v=>{GT=v;render();}),GT==='cat'?gmCat():GT==='asg'?(asg.length?asg.map(gmAsgCard):h('div',{class:'card'},t('gm_empty'))):gmTkView(),h('small',{},t('samplenote')+' · '+t('lgpd')));}
function gmMy(){const p=myPat();if(!p)return h('div');const l=gmA().filter(a=>a.pid===p.id&&a.active);
  return h('div',{class:'card'},h('h3',{style:'margin-top:0'},'🎮 '+t('gm_my')),l.length?l.map(a=>{const mod=fmod(a.game);if(!mod)return '';const n=gmS().filter(s=>s.asg===a.id).length;
    return h('div',{class:'row rise',style:'margin:8px 0'},h('span',{style:'font-size:1.8rem'},mod.m.icone),h('div',{style:'flex:1'},h('b',{},gl(mod.m.nome)),h('br'),h('small',{},t('gm_by')+': '+a.byName+' · '+n+' '+t('gm_sessions'))),h('button',{class:'btn',style:'font-size:1.1rem',on:{click:()=>gmPlay(a)}},'▶ '+t('gm_play')));}):h('small',{},t('gm_empty')));}
async function gmSrvLoad(){if(!(API.on&&me&&me.srv))return false;const snap=()=>JSON.stringify([gmA(),gmS(),gmT(),gmI().length]),before=snap();
  try{const [mo,as,se,tk]=await Promise.all(['modulos','atribuicoes','sessoes','tickets'].map(k=>API.call('GET','/jogos/'+k).catch(()=>null)));
    if(mo)gmSet('gm_inst',mo.map(x=>({m:x.manifesto,html:x.html,status:x.status,hash:x.hashSha256,by:x.instaladoPorId,byName:x.instaladoPorNome||'',date:(x.createdAt||'').slice(0,10),achados:x.achados||[],rev:x.revisadoPorId?{by:x.revisadoPorId,byName:x.revisadoPorNome||'',nota:x.notaRevisao||''}:null})));
    if(as){const old=gmA();gmSet('gm_asg',as.map(x=>({id:x.id,pid:x.pacienteId,game:x.jogoId,by:x.solicitanteId,byName:x.solicitanteNome||'',esp:x.especialidade||'',params:x.parametros,date:(x.createdAt||'').slice(0,10),active:x.ativo,sugFrom:(old.find(y=>y.id===x.id)||{}).sugFrom||0})));}
    if(se)gmSet('gm_ses',se.map(x=>({id:x.id,asg:x.atribuicaoId,pid:x.pacienteId,game:x.jogoId,date:(x.createdAt||'').slice(0,10),ts:Date.parse(x.createdAt),metrics:x.metricas,params:x.parametros,dur:x.duracaoS||0})));
    if(tk)gmSet('gm_tk',tk.map(x=>({id:x.id,by:x.autorId,byName:x.autorNome||'',game:x.jogoId||'',pid:x.pacienteId||null,type:x.tipo,prio:x.prioridade,title:x.titulo,text:x.descricao||'',status:x.status,votes:x.votantes||[],comments:(x.comentarios||[]).map(c=>({by:c.autorNome||'',text:c.texto,date:(c.createdAt||'').slice(0,10)})),date:(x.createdAt||'').slice(0,10)})));
  }catch(e){return false;}return snap()!==before;}

// ---------- Revisão de módulos (duas chaves): impressão digital, análise estática, aprovar/rejeitar ----------
const gmHash=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const GM_RISKS=[[/\beval\s*\(/,'alto','eval()'],[/\bFunction\s*\(/,'alto','Function()'],[/document\.cookie/,'alto','document.cookie'],[/\b(?:window\.)?(?:top|parent)\.(?!postMessage)\w+/,'alto','acesso à janela pai/topo (além de postMessage)'],
 [/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/,'alto','tentativa de rede (bloqueada pelo sandbox)'],[/window\.open|\blocation\s*(?:\.|=)/,'medio','navegação ou abertura de janelas'],[/localStorage|sessionStorage|indexedDB/,'medio','armazenamento (indisponível no sandbox)'],
 [/https?:\/\//,'medio','URL externa (bloqueada)'],[/importScripts|\bimport\s*\(/,'medio','carregamento dinâmico de código'],[/<iframe|<object|<embed/i,'medio','conteúdo embutido'],[/navigator\.(?:geolocation|mediaDevices)/,'medio','sensores (indisponíveis)']];
const gmRisks=html=>GM_RISKS.filter(r=>r[0].test(html)).map(r=>({nivel:r[1],regra:r[2]}));
function gmDecide(x,dec,nota){if(x.by===me.e){toast('🔐 '+t('gm_twokey'));return;}if(dec==='REJEITADO'&&nota.length<5){toast(t('gm_reason'));return;}
  const done=()=>{const l=gmI(),y=l.find(z=>z.m.id===x.m.id);y.status=dec;y.rev={by:me.e,byName:me.n,date:today(),nota};gmSet('gm_inst',l);toast((dec==='APROVADO'?'✔ ':'✖ ')+gl(x.m.nome));render();};
  if(API.on&&me.srv)API.call('POST','/jogos/modulos/'+x.m.id+'/revisao',{decisao:dec,nota,hash:x.hash}).then(done).catch(e=>toast('🔐 '+e.message));else done();}
function gmReview(){const l=gmI().filter(x=>x.status==='PENDENTE'||x.status==='REJEITADO');if(!l.length)return '';
  return h('div',{class:'card'},h('b',{},'🛡 '+t('gm_pend')),l.map(x=>{const rj=h('input',{placeholder:t('gm_reason')});
    return h('div',{class:'card',style:'margin:8px 0'},h('div',{class:'row'},h('span',{style:'font-size:1.5rem'},x.m.icone),h('b',{style:'flex:1'},gl(x.m.nome)+' v'+x.m.versao),h('span',{class:'tag',style:x.status==='REJEITADO'?'background:var(--ac);color:#fff':''},x.status==='REJEITADO'?t('gm_rejected'):t('gm_pend1'))),
      h('small',{style:'display:block'},t('gm_by_inst')+': '+x.byName+' · '+x.date+' · '+Math.round(x.html.length/1024)+' KB'),h('small',{style:'display:block;word-break:break-all'},t('gm_hash')+': '+(x.hash||'').slice(0,16)+'…'),
      h('b',{},t('gm_find')),(x.achados&&x.achados.length)?x.achados.map(f=>h('div',{style:'color:'+(f.nivel==='alto'?'var(--ac)':'var(--mu)')},(f.nivel==='alto'?'⛔ ':'⚠ ')+f.regra)):h('div',{},'✔ '+t('gm_nofind')),
      x.status==='REJEITADO'&&x.rev?h('small',{style:'display:block'},x.rev.byName+': '+x.rev.nota):'',
      h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'chip',on:{click:()=>gmPlay({id:'preview',pid:null,game:x.m.id,params:Object.fromEntries(x.m.parametros.map(p=>[p.k,p.padrao]))})}},'🔍 '+t('gm_prev')),
        x.status==='PENDENTE'?[h('button',{class:'btn',on:{click:()=>gmDecide(x,'APROVADO','')}},'✔ '+t('gm_approve')),rj,h('button',{class:'chip',on:{click:()=>gmDecide(x,'REJEITADO',rj.value.trim())}},'✖ '+t('gm_reject'))]:''),
      x.by===me.e&&x.status==='PENDENTE'?h('small',{style:'display:block'},'🔐 '+t('gm_twokey')):'');}));}
(async()=>{await seed();await ensureTeam();U.forEach(u=>{if(u.r==='pac'&&!u.pid)u.pid=1;if(!u.sp)u.sp='orto';if(!u.lv)u.lv='esp';u.e=u.e.replace('@kinexa.app','@physiolab.app');u.codes=u.codes.map(c=>c.replace(/^KX-/,'PL-'));});W('users',U);try{const e=(sessionStorage.getItem('kx_me')||'').replace('@kinexa.app','@physiolab.app');if(e)me=U.find(x=>x.e===e)||null;}catch(x){}if(EMB){document.documentElement.classList.add('embutido');if(EMB.demo){me=U.find(x=>x.e===EMB.demo)||null;V='home';}}const th0=EMB?EMB.tema:S('theme',null);if(th0)document.documentElement.dataset.theme=th0;render();API.init().then(async()=>{if(IS_APP&&API.on&&lsGet('kx_tok')){const m=S('me2',null);if(m){me=m;try{PATS=await API.loadAll();if(me.r==='pac')me.pid=(PATS[0]||{}).id;restoreCD();PATS.forEach(p=>{SNAP[p.id]=snapOf(p);});await gmSrvLoad();V='home';}catch(x){me=null;}}}
  if(!IS_APP&&API.on&&!me&&!(EMB&&EMB.demo)){try{const s2=await API.call('GET','/auth/eu');me={e:s2.email,n:s2.nome,r:mapRole(s2.role),pid:null,sp:'orto',lv:'esp',codes:[],srv:1};let ps2=[];try{ps2=await API.loadAll();}catch(y){}PATS=ps2;if(me.r==='pac')me.pid=(PATS[0]||{}).id;restoreCD();PATS.forEach(p=>{SNAP[p.id]=snapOf(p);});AP=null;await gmSrvLoad();W('me2',me);V='home';}catch(x){}}render();});})();
