// Jogos em modo servidor: gravações na API e carga dos dados
const chk = (n, ok, x = '') => out.push((ok ? 'ok    ' : 'FALHA ') + n + (x ? ' — ' + x : '')); const log = [];
API.on = true; me = { e: 'm@x.com', n: 'Dr M', r: 'med', pid: null, srv: 1, sp: 'resp', lv: 'dr', codes: [] }; PATS = [{ id: 'P1', n: 'Ana', age: 40, c: 'resp', adh: 0, pr: [30], col: '#000', h: '', xm: [], dias: {}, cd: {} }]; AP = 'P1';
let id = 0; API.call = async (m, p, b) => { log.push(m + ' ' + p + (b ? ' ' + JSON.stringify(b) : '')); return m === 'POST' ? { id: 'srv-' + (++id) } : {}; };
gmActivate('respiracao-guiada', PATS[0]); await new Promise(r => setTimeout(r, 20));
chk('ativação envia paciente, jogo, parâmetros e especialidade; guarda o id do servidor', log[0].startsWith('POST /jogos/atribuicoes') && log[0].includes('"pacienteId":"P1"') && log[0].includes('"especialidade":"resp"') && gmA()[0].id === 'srv-1');
const a = gmA()[0]; gmRecord(a, { duracaoS: 30, metrics: { aderencia: 88, ciclos: 5, ritmoPorMin: 6, lixo: 1 } }); await new Promise(r => setTimeout(r, 20));
chk('sessão enviada com atribuição do servidor e só métricas declaradas', log.some(x => x.startsWith('POST /jogos/sessoes') && x.includes('"atribuicaoId":"srv-1"') && !x.includes('lixo')));
gmPatch(a, { params: { ...a.params, expiraS: 8 } }); chk('ajuste do método vai por PATCH', log.some(x => x.startsWith('PATCH /jogos/atribuicoes/srv-1') && x.includes('"expiraS":8')));
chk('dados do modo servidor ficam separados do modo demonstração', localStorage.getItem('kx_sgm_asg') !== null && localStorage.getItem('kx_gm_asg') === null);
API.call = async (m, p) => ({ '/jogos/modulos': [{ id: 'respiracao-guiada', manifesto: fmod('respiracao-guiada').m, html: fmod('respiracao-guiada').html }], '/jogos/atribuicoes': [{ id: 'A9', pacienteId: 'P1', jogoId: 'respiracao-guiada', solicitanteId: 'u1', solicitanteNome: 'Dra X', especialidade: 'resp', parametros: { inspiraS: 5, expiraS: 7, ciclos: 5 }, ativo: true, createdAt: '2026-03-01T10:00:00Z' }],
  '/jogos/sessoes': [{ id: 'S1', atribuicaoId: 'A9', pacienteId: 'P1', jogoId: 'respiracao-guiada', metricas: { aderencia: 70 }, parametros: {}, duracaoS: 30, createdAt: '2026-03-02T10:00:00Z' }],
  '/jogos/tickets': [{ id: 'T1', autorId: 'u1', autorNome: 'Dra X', jogoId: 'respiracao-guiada', pacienteId: 'P1', tipo: 'idea', prioridade: 'mid', titulo: 'Som no ritmo', descricao: '', status: 'ANALISE', votantes: ['u1', 'u2'], createdAt: '2026-03-03T10:00:00Z', comentarios: [{ autorNome: 'Dr Y', texto: 'Boa ideia', createdAt: '2026-03-04T10:00:00Z' }] }] })[p] || null;
const ch = await gmSrvLoad(); const A = gmA()[0], T = gmT()[0];
chk('carga do servidor: atribuição, sessão e ticket mapeados', ch && A.id === 'A9' && A.byName === 'Dra X' && A.params.expiraS === 7 && gmS()[0].metrics.aderencia === 70 && T.status === 'ANALISE' && T.votes.length === 2 && T.comments[0].text === 'Boa ideia');
chk('segunda carga sem mudanças não força atualização', !(await gmSrvLoad()));

// revisão de módulos em modo servidor: a aprovação passa pela API (duas chaves aplicadas no servidor)
const man = { ...fmod('memoria-visual').m, id: 'novo-jogo' }, h0 = 'a'.repeat(64);
gmSet('gm_inst', [{ m: man, html: fmod('memoria-visual').html, hash: h0, achados: [], status: 'PENDENTE', by: 'outro@x.com', byName: 'Outro', date: '2026-03-01', rev: null }]);
const calls = []; API.call = async (m, p, b) => { calls.push(m + ' ' + p + ' ' + JSON.stringify(b)); return {}; };
gmDecide(gmI()[0], 'APROVADO', ''); await new Promise(r => setTimeout(r, 20));
chk('aprovação enviada à API com a decisão e o hash revisado', calls[0] === 'POST /jogos/modulos/novo-jogo/revisao {"decisao":"APROVADO","nota":"","hash":"' + h0 + '"}' && gmI()[0].status === 'APROVADO');
gmSet('gm_inst', [{ ...gmI()[0], status: 'PENDENTE', rev: null }]); API.call = async () => { throw new Error('Quem instalou o modulo nao pode aprova-lo'); };
gmDecide(gmI()[0], 'APROVADO', ''); await new Promise(r => setTimeout(r, 20)); chk('se o servidor recusar, o módulo continua pendente', gmI()[0].status === 'PENDENTE');
