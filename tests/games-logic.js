// Executa o código de cada jogo (vm) com um DOM mínimo e "joga" automaticamente para conferir as métricas enviadas ao host
const fs=require('fs'),vm=require('vm');
class El{constructor(t){this.tagName=t;this.children=[];this.style={};this.dataset={};this.className='';this.textContent='';this.clientWidth=400;this.clientHeight=300;this._h='';}
 append(...c){c.forEach(x=>this.children.push(x));}set innerHTML(v){this.children=[];this._h=v;}get innerHTML(){return this._h;}}
function run(id,params,drive,ms){return new Promise(res=>{const posts=[],H=[];const html=fs.readFileSync(require('path').resolve(__dirname,'..','modules',id,'index.html'),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const ctx={console,setTimeout,clearTimeout,setInterval,clearInterval,Date,Math,document:{createElement:t=>new El(t)},parent:{postMessage:m=>posts.push(m)},addEventListener:(t,f)=>H.push(f)};
 for(const k of ['h','g','s','a','c','b'])ctx[k]=new El('div');vm.createContext(ctx);vm.runInContext(code,ctx);
 const ready=posts.some(p=>p.type==='ready');H.forEach(f=>f({data:{type:'init',params,lang:'pt'}}));
 const tick=setInterval(()=>drive(ctx),15);setTimeout(()=>{clearInterval(tick);const r=posts.find(p=>p.type==='result');res({ready,result:r});},ms);});}
(async()=>{
 // memória: acerta todos os pares, com 1 erro proposital
 let r=await run('memoria-visual',{pares:3,exposicaoMs:30},c=>{const g=c.g;if(c.__done||!g.children.length||g.children[0].textContent!=='?')return;c.__done=1;const b=g.children,v={};b.forEach(x=>(v[x.dataset.v]=v[x.dataset.v]||[]).push(x));const ks=Object.keys(v);
   b.filter(x=>x!==v[ks[0]][0]).find(x=>x.dataset.v!==ks[0]);const w=v[ks[1]][0];v[ks[0]][0].onclick();w.onclick();setTimeout(()=>{ks.forEach(k=>{v[k].forEach(x=>{if(x.className==='c')x.onclick();});});},760);},1900);
 console.log('memoria-visual  ready='+r.ready+' resultado='+JSON.stringify(r.result&&r.result.metrics));
 // reação: usuário toca em todos os alvos
 r=await run('reacao-rapida',{duracaoS:0.4,tamanho:40,intervaloMs:80},c=>{const t=c.a.children[0];if(t&&t.onpointerdown)t.onpointerdown();},900);
 console.log('reacao-rapida   ready='+r.ready+' (com toques)  '+JSON.stringify(r.result&&r.result.metrics));
 r=await run('reacao-rapida',{duracaoS:0.4,tamanho:40,intervaloMs:80},()=>{},900);
 console.log('reacao-rapida   (sem tocar)       '+JSON.stringify(r.result&&r.result.metrics));
 // respiração: usuário perfeito (segura na inspiração, solta na expiração) x usuário parado
 const pr={inspiraS:0.3,expiraS:0.3,ciclos:2};
 r=await run('respiracao-guiada',pr,c=>{const ph=vm.runInContext('ph',c);if(ph==='i'){if(c.b.onpointerdown)c.b.onpointerdown();}else if(c.b.onpointerup)c.b.onpointerup();},1500);
 console.log('respiracao      usuário seguindo o ritmo: '+JSON.stringify(r.result&&r.result.metrics));
 r=await run('respiracao-guiada',pr,()=>{},1500);
 console.log('respiracao      usuário parado:           '+JSON.stringify(r.result&&r.result.metrics));
 process.exit(0);})();
