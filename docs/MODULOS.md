# Módulos de jogos terapêuticos (guia do desenvolvedor)

Um módulo é **uma pasta com dois arquivos**: `manifest.json` e `index.html` (HTML único, com CSS e JavaScript embutidos). O portal roda o jogo **isolado** e só troca mensagens com ele.

## 1. Segurança (como o módulo é executado)
- `<iframe sandbox="allow-scripts">`: sem `allow-same-origin`, sem acesso a cookies, armazenamento ou DOM do portal.
- CSP injetada: `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:`: **sem rede**. Imagens, sons e fontes precisam estar embutidos (data URI). URLs externas são bloqueadas.
- O jogo não recebe dados pessoais: só os parâmetros, o idioma e um pseudônimo (`P-XXXX`).
- O servidor grava **apenas as métricas declaradas no manifesto**, como números, e limita os parâmetros ao intervalo declarado.
- Instalar e revisar módulos é restrito a médico e gestor, com aprovação por outra pessoa (seção 4); tudo fica na auditoria.

## 2. Protocolo (postMessage)
| Direção | Mensagem |
|---|---|
| jogo → portal | `{type:'ready'}` assim que carregar |
| portal → jogo | `{type:'init', params:{...}, lang:'pt'|'es'|'en', alias:'P-1A2B'}` |
| jogo → portal | `{type:'result', duracaoS:30, metrics:{chave:número,...}}` ao terminar a sessão |
Esqueleto mínimo:
```html
<!doctype html><meta charset=utf-8><button id=b>Toque</button><script>
let P={rodadas:3},L='pt',n=0;
addEventListener('message',e=>{if(e.data&&e.data.type==='init'){P={...P,...e.data.params};L=e.data.lang;}});
b.onclick=()=>{if(++n>=P.rodadas)parent.postMessage({type:'result',duracaoS:5,metrics:{toques:n}},'*');};
parent.postMessage({type:'ready'},'*');
</script>
```

## 3. manifest.json
| Campo | Regra |
|---|---|
| `id` | `[a-z0-9-]`, 3 a 40 caracteres (único; reinstalar o mesmo id atualiza o módulo) |
| `nome`, `descricao` | objetos `{pt,es,en}` (`nome.pt` obrigatório) |
| `versao` | `x.y.z` |
| `icone` | emoji |
| `especialidades` | lista de `neuro`, `geri`, `resp`, `orto` |
| `parametros` | `[{k, nome:{..}, min, max, passo, padrao}]` (o profissional ajusta por paciente) |
| `metricas` | `[{k, nome:{..}, un, melhor:'maior'|'menor', meta?}]` (o que o jogo reporta) |
| `relevancia` | `{especialidade:[chaves de métricas]}`: quais métricas importam para cada especialidade solicitante (aparecem com ★) |
| `adaptacao` | `[{se:{k,op,v,sessoes}, ent:{k,delta}, nota:{..}}]`: regras do método. Ex.: acerto ≥ 85 em 3 sessões → `pares +1`. O sistema **sugere**; o profissional aplica ou ignora |
Exemplos completos em `modules/*/manifest.json`.

## 4. Revisão antes de liberar (duas chaves)
Todo módulo instalado entra como **PENDENTE** e só aparece no catálogo (e só pode ser ativado ou jogado por pacientes) depois de **APROVADO**:
1. O servidor calcula o **SHA-256** do HTML e faz uma **análise estática** (eval, Function, document.cookie, acesso à janela pai além de postMessage, rede, abertura de janelas, armazenamento, URLs externas, carregamento dinâmico, conteúdo embutido, sensores). Os achados aparecem ao revisor como ⛔ (alto) ou ⚠ (médio): é apoio à revisão; o isolamento real vem do sandbox e da CSP.
2. Um **segundo revisor** (médico ou gestor) pré-visualiza o jogo (sem gravar sessão), confere achados e hash, e **aprova** ou **rejeita com motivo** (mínimo 5 caracteres). **Quem instalou não pode aprovar.**
3. A decisão vale para o **hash revisado**: reinstalar o mesmo `id` com qualquer mudança no código volta o módulo para PENDENTE; se o código mudar durante a revisão, a decisão é recusada (409).
4. Instalação, revisão, ativação e sessões ficam na auditoria. Módulos embutidos no portal (`modules/`) fazem parte do código-fonte do produto e já vêm aprovados.

## 5. Validar, empacotar e instalar
```
python3 tools/pack-modules.py --zip     # valida todos, embute no portal (js/modules.js) e gera dist-modules/<id>-<versao>.zip
```
- **Portal (médico):** aba Jogos → Catálogo → "Instalar módulo": escolha `manifest.json` e `index.html`. A validação roda antes de instalar.
- **Servidor:** `POST /api/jogos/modulos` com `{manifesto, html}` (médico/gestor). Fica disponível a todos os aparelhos.
- **Embutido na build:** coloque a pasta em `modules/` e rode o empacotador.

## 6. Ciclo de uso e melhoria contínua
1. Profissional (qualquer especialidade) **ativa** o jogo para um paciente que acompanha; fica registrado como solicitante, com sua especialidade.
2. O paciente joga pelo portal ou pelo app; cada sessão grava as métricas.
3. O profissional acompanha métricas (★ as da sua especialidade), recebe **sugestões pelos critérios do módulo** e ajusta o método (parâmetros, pausar).
4. **Tickets** (problema, ideia, pedido de novo jogo, ajuste do método) ligados a um jogo e, se quiser, ao caso ativo (só pseudônimo). Votos e comentários; médico/gestor conduzem o status (aberto → análise → desenvolvimento → concluído). Pedidos de novo jogo viram módulos sob demanda.
