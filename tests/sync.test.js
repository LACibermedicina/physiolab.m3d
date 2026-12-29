// Modo servidor com API simulada: carga, envio de mudanças, atualização entre aparelhos e lembretes
const K = today(), chk = (n, ok, x = '') => out.push((ok ? 'ok    ' : 'FALHA ') + n + (x ? ' — ' + x : ''));
global.Capacitor = { isNativePlatform: () => false, Plugins: { LocalNotifications: { getPending: async () => ({ notifications: [] }), cancel: async () => {}, schedule: async o => { (global.__sched = global.__sched || []).push(o.notifications); }, requestPermissions: async () => ({ display: 'granted' }) } } };
const srv = { pac: [{ id: 'P1', nome: 'Ana Souza', nascimento: '1990-01-01', especialidade: 'MUSCULO_ESQUELETICA', historicoClinico: '', createdAt: '2026-01-01T00:00:00Z' }],
  exames: [{ parametro: 'Hb', valor: 11.5, unidade: 'g/dL', refMin: 12, refMax: 17.5, data: '2026-05-01T00:00:00.000Z' }],
  eventos: [{ data: '2026-05-15T00:00:00Z', tipo: 'CONTROLE', titulo: 'F', funcao: 55 }, { data: '2026-05-01T00:00:00Z', tipo: 'CONTROLE', titulo: 'F', funcao: 40 }],
  dias: [{ data: K + 'T00:00:00.000Z', aguaMl: 1500, atividadeMin: 30, dorEva: 4, extras: { water: 2, mood: 4, moods: [3, 4], net: 2, mob: 3, meds: [1, 1, 0] } }], log: [] };
API.call = async (m, p, b) => { srv.log.push(m + ' ' + p.split('/').map((x, i) => (i === 2 ? ':id' : x)).join('/') + (b ? ' ' + JSON.stringify(b) : ''));
  if (m === 'GET') return p === '/pacientes' ? srv.pac : p.endsWith('/exames') ? srv.exames : p.endsWith('/eventos') ? srv.eventos : p.endsWith('/dias') ? srv.dias : null;
  if (m === 'PUT' && p.endsWith('/dias')) srv.dias = [{ data: b.data + 'T00:00:00.000Z', aguaMl: b.aguaMl, atividadeMin: b.atividadeMin, dorEva: b.dorEva, extras: b.extras }];
  if (m === 'POST' && p.endsWith('/exames')) b.forEach(x => srv.exames.push({ ...x, data: x.data + 'T00:00:00.000Z' }));
  if (m === 'POST' && p.endsWith('/eventos')) srv.eventos.push({ ...b, data: b.data + 'T00:00:00Z' }); return {}; };
API.on = true; me = { e: 'p@x.com', n: 'Paciente', r: 'pac', pid: null, srv: 1, sp: 'orto', lv: 'esp', codes: [] };
PATS = await API.loadAll(); me.pid = PATS[0].id; restoreCD(); PATS.forEach(p => { SNAP[p.id] = snapOf(p); }); const p = PATS[0];
chk('carga: exame, evolução ordenada por data e diário', JSON.stringify(p.xm[0]) === '["Hb",11.5,"g/dL",[12,17.5],"' + '2026-05-01"]' && JSON.stringify(p.pr) === '[40,55]' && p.dias[K].agua === 1500 && p.dias[K].eva === 4);
chk('diário do Núcleo restaurado do servidor', CD.water === 2 && CD.mood === 4 && JSON.stringify(CD.meds) === '[1,1,0]');
srv.log.length = 0; p.dias[K].agua = 1750; p.xm.push(['CK', 900, 'U/L', [30, 200], K]); p.pr.push(62); CD.water = 3; savePats(); await new Promise(r => setTimeout(r, 30));
chk('envia diário (com extras), exame (com referência) e evolução', srv.log.some(x => x.startsWith('PUT /pacientes/:id/dias') && x.includes('"aguaMl":1750') && x.includes('"dorEva":4') && x.includes('"water":3')) && srv.log.some(x => x.includes('POST /pacientes/:id/exames') && x.includes('"refMax":200')) && srv.log.some(x => x.includes('"funcao":62')), srv.log.length + ' chamadas');
srv.log.length = 0; savePats(); await new Promise(r => setTimeout(r, 20)); chk('sem mudança, nada é reenviado', srv.log.length === 0);
srv.dias = [{ data: K + 'T00:00:00.000Z', aguaMl: 2250, atividadeMin: 30, dorEva: 2, extras: { water: 3, mood: 5, moods: [3, 4, 5], net: 2, mob: 3, meds: [1, 1, 1] } }]; srv.eventos.push({ data: '2026-06-01T00:00:00Z', tipo: 'CONTROLE', titulo: 'F', funcao: 70 });
srv.log.length = 0; const ch = await pullSrv(); chk('outro aparelho: mudanças chegam (água, dor, evolução, humor)', ch && PATS[0].dias[K].agua === 2250 && PATS[0].dias[K].eva === 2 && PATS[0].pr.includes(70) && CD.mood === 5);
srv.log.length = 0; const ch2 = await pullSrv(); chk('sem novidades: não muda e não regrava', !ch2 && !srv.log.some(x => /^(PUT|POST|PATCH)/.test(x)));
const pt = PATS[0]; pt.trn = { id: 'bal', fq: 3, st: 3, rp: 10, rpe: 6, ex: ['squat', 'bridge', 'bal'], goals: [], by: 'x', date: K }; pt.diet = { model: 'renal', targets: {}, menu: [['oats', 'milk'], [], ['rice', 'chicken'], ['fish'], []], eaten: {} };
const lst = remList(pt); chk('lembretes: 3 medicações + 3 refeições + 3 treinos, ids únicos', lst.length === 9 && new Set(lst.map(x => x.id)).size === 9);
chk('treino 3x = seg/qua/sex (weekday 2,4,6)', lst.filter(x => x.id >= 3000).map(x => x.schedule.on.weekday).join() === '2,4,6');
const n1 = await remSync(true); chk('agenda notificações locais', n1 === 9 && __sched.length >= 1); __sched.length = 0; await remSync(); chk('sem mudança no plano, não reagenda', __sched.length === 0);
W('rem', { ...remCfg(), med: false }); const n3 = await remSync(); chk('desligar medicação reagenda só o restante', n3 === 6); W('rem', {});
