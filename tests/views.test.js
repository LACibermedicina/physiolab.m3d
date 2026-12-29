// Todas as telas de todos os perfis nos 3 idiomas (use APP_MODE=1 para a interface restrita do aplicativo)
const chk = (n, ok, x = '') => out.push((ok ? 'ok    ' : 'FALHA ') + n + (x ? ' — ' + x : '')); let ok = 0;
for (const u of U) { me = u; for (const l of [0, 1, 2]) { L = l; for (const v of NAVV()) { try { V = v; render(); ok++; } catch (e) { out.push('ERRO ' + u.r + ' ' + v + ' L' + l + ' ' + e.message); } } } }
chk('telas renderizam sem erro (' + (IS_APP ? 'modo aplicativo' : 'modo web') + ')', ok > 50, ok + ' renderizações');
const nav = r => { me = U.find(u => u.r === r); return NAVV().join(','); };
if (IS_APP) { chk('app: paciente só vê início, plano e núcleo', nav('pac') === 'home,pac,care'); chk('app: nutricionista sem treino', !nav('nut').includes('trn')); chk('app: fisioterapeuta sem dieta', !nav('fisio').includes('diet')); chk('app: médico vê treino e dieta', nav('med').includes('trn') && nav('med').includes('diet')); chk('app: sem revista, rede e pesquisa', !['mag', 'net', 'lab'].some(x => nav('med').includes(x))); }
else { chk('web: paciente com revista', nav('pac') === 'home,pac,care,mag'); chk('web: profissional vê rede e pesquisa', nav('med').includes('net') && nav('med').includes('lab')); chk('web: todos os profissionais têm jogos', ['fisio', 'nut', 'med'].every(r => nav(r).includes('games'))); }
