// Cliente da API (modo servidor). Sem servidor, o portal segue em modo demonstração (dados no navegador).
// Aplicativo Android: chama o mesmo servidor por URL absoluta, com token Bearer (cookies de outro domínio não valem).
const IS_APP=!!((window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())||(window.PHYSIOLAB&&window.PHYSIOLAB.app)||/[?&]app=1/.test(location.search));
if(IS_APP)document.documentElement.classList.add('app');
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},lsDel=k=>{try{localStorage.removeItem(k);}catch(e){}};
const srvUrl=()=>(lsGet('kx_srv')||(window.PHYSIOLAB&&window.PHYSIOLAB.server)||'').replace(/\/+$/,'');
const API={on:false,
 async init(){try{const r=await fetch(srvUrl()+'/api/health',{cache:'no-store'});API.on=r.ok;}catch(e){API.on=false;}return API.on;},
 async call(m,p,b){const hd={'Content-Type':'application/json'};if(IS_APP){hd['X-Client']='app';const k=lsGet('kx_tok');if(k)hd.Authorization='Bearer '+k;}
  const r=await fetch(srvUrl()+'/api'+p,{method:m,headers:hd,body:b?JSON.stringify(b):undefined,credentials:IS_APP?'omit':'same-origin'});
  if(!r.ok){if(r.status===401&&IS_APP)lsDel('kx_tok');const j=await r.json().catch(()=>({}));throw new Error(j.erro||r.status);}return r.json();},
 async login(email,senha){const r=await API.call('POST','/auth/login',{email,senha});if(IS_APP&&r.token)lsSet('kx_tok',r.token);return r;},
 async logout(){try{return await API.call('POST','/auth/logout');}finally{lsDel('kx_tok');lsDel('kx_me2');}},
 savePlan:(pid,kind,data)=>API.call('PUT','/pacientes/'+pid+'/'+kind,data)};
const SPM={MUSCULO_ESQUELETICA:'orto',ESPORTIVA:'orto',RESPIRATORIA_UTI:'resp',NEURO_FUNCIONAL:'neuro',GERONTOLOGIA:'geri'},COLS=['#0b3d91','#f26b21','#12a36b'];
/** Carrega pacientes (no escopo do usuário) com plano de treino e dieta, no formato usado pelo portal */
API.loadAll=async()=>{const list=await API.call('GET','/pacientes'),out=[];
  for(const [i,x] of list.entries()){const g=(k,d)=>API.call('GET','/pacientes/'+x.id+'/'+k).catch(()=>d),[tr,di,ex,ev,dy]=await Promise.all([g('treino',null),g('dieta',null),g('exames',[]),g('eventos',[]),g('dias',[])]);
    const p={id:x.id,n:x.nome,age:x.nascimento?Math.floor((Date.now()-new Date(x.nascimento))/31557600000):0,sx:'',c:SPM[x.especialidade]||'orto',adh:0,pr:[30],col:COLS[i%3],h:x.historicoClinico||x.queixa||'',xm:[],dias:{},cd:{},ini:(x.createdAt||'').slice(0,10)};
    if(tr&&tr.dados){const d=tr.dados;p.trn={id:d.id||'bal',fq:d.freq,st:d.series,rp:d.reps,rpe:d.rpe,ex:d.exercicios||[],goals:d.objetivos||[],by:d.by||'',date:d.date||''};p.trnLog={};Object.entries(tr.registros||{}).forEach(([k,v])=>{p.trnLog[k]={done:v.concluidos||[],rpe:v.rpe};});}
    if(di){p.diet={model:di.modelo,targets:di.metas,menu:di.cardapio,by:'',eaten:{}};Object.entries(di.registros||{}).forEach(([k,v])=>{p.diet.eaten[k]=Object.fromEntries(Object.entries(v).map(([a,b])=>[a,b?1:0]));});}
    p.xm=(ex||[]).map(e=>[e.parametro,e.valor,e.unidade||'',[e.refMin==null?0:e.refMin,e.refMax==null?0:e.refMax],(e.data||'').slice(0,10)]);
    const sc=(ev||[]).filter(e=>e.funcao!=null).sort((u,v)=>u.data.localeCompare(v.data)).map(e=>e.funcao);if(sc.length)p.pr=sc;
    (dy||[]).forEach(r=>{const k=(r.data||'').slice(0,10);p.dias[k]={agua:r.aguaMl||0,ativ:r.atividadeMin||0,eva:r.dorEva==null?undefined:r.dorEva};if(r.extras)p.cd[k]=r.extras;});
    out.push(p);}return out;};
