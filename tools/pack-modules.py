#!/usr/bin/env python3
"""Valida os módulos de jogos em modules/<id>/{manifest.json,index.html} e gera portal/js/modules.js (jogos embutidos).
Uso: python3 tools/pack-modules.py [--zip]   (--zip gera dist-modules/<id>-<versao>.zip para instalar em outro servidor)"""
import json, pathlib, re, sys, zipfile
root = pathlib.Path(__file__).resolve().parent.parent
SP = {'neuro', 'geri', 'resp', 'orto'}
def validate(m, html):
    e = []
    if not re.fullmatch(r'[a-z0-9-]{3,40}', m.get('id', '')): e.append('id')
    if not m.get('nome', {}).get('pt'): e.append('nome.pt')
    if not re.fullmatch(r'\d+\.\d+\.\d+', m.get('versao', '')): e.append('versao')
    if not m.get('especialidades') or set(m['especialidades']) - SP: e.append('especialidades')
    ps = m.get('parametros', [])
    if any(not (p.get('k') and p['min'] < p['max'] and p['min'] <= p['padrao'] <= p['max']) for p in ps): e.append('parametros')
    ms = m.get('metricas', [])
    if not ms or any(not x.get('k') or x.get('melhor') not in ('maior', 'menor') for x in ms): e.append('metricas')
    pk, mk = {p['k'] for p in ps}, {x['k'] for x in ms}
    for r in m.get('adaptacao', []):
        if r['se']['k'] not in mk or r['ent']['k'] not in pk or r['se']['op'] not in ('>=', '<=', '>', '<'): e.append('adaptacao')
    if not (50 < len(html) < 1_500_000): e.append('html (tamanho)')
    if 'parent.postMessage' not in html or not re.search(r"type\s*:\s*['\"]result['\"]", html): e.append('SDK: o jogo deve enviar {type:"result",metrics:{...}} via postMessage')
    if re.search(r'https?://', html): e.append('aviso: URLs externas serão bloqueadas (o módulo roda sem rede)')
    return e
mods, bad = [], 0
for d in sorted((root / 'modules').iterdir()):
    if not (d / 'manifest.json').exists(): continue
    m, html = json.loads((d / 'manifest.json').read_text('utf-8')), (d / 'index.html').read_text('utf-8')
    err = validate(m, html); hard = [x for x in err if not x.startswith('aviso')]
    print(('OK  ' if not hard else 'ERRO'), m.get('id'), m.get('versao'), '; '.join(err)); bad += bool(hard)
    if not hard:
        mods.append({'m': m, 'html': html})
        if '--zip' in sys.argv:
            out = root / 'dist-modules'; out.mkdir(exist_ok=True)
            with zipfile.ZipFile(out / f"{m['id']}-{m['versao']}.zip", 'w', zipfile.ZIP_DEFLATED) as z: z.write(d / 'manifest.json', 'manifest.json'); z.write(d / 'index.html', 'index.html')
(root / 'portal/js/modules.js').write_text('// Jogos terapêuticos embutidos (gerado por tools/pack-modules.py)\nconst MODULES=' + json.dumps(mods, ensure_ascii=False).replace('</', '<\\/') + ';\n', 'utf-8')
print(len(mods), 'módulos embutidos em portal/js/modules.js'); sys.exit(1 if bad else 0)
