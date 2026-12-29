#!/usr/bin/env python3
"""Gera um único HTML autocontido a partir de portal/ (CSS, JS e mídias embutidos). Uso: python3 tools/bundle-single-file.py [saida.html]"""
import base64, json, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / 'portal'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root.parent / 'physiolab-portal-unico.html')
html = (root / 'index.html').read_text(encoding='utf-8')
rd = lambda p: (root / p).read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>' + rd('css/style.css') + '</style>')
html = re.sub(r'<link rel="icon"[^>]*>\n', '', html)
mime = {'jpg': 'image/jpeg', 'mp4': 'video/mp4'}
sample = rd('js/sample.js')
paths = json.loads(re.search(r'const SAMPLE=(\{.*?\});', sample, re.S).group(1))
for kind in paths:
    for k, rel in paths[kind].items():
        paths[kind][k] = f"data:{mime[rel.rsplit('.',1)[1]]};base64," + base64.b64encode((root / rel).read_bytes()).decode()
inline = {'js/sample.js': 'const SAMPLE=' + json.dumps(paths) + ';'}
for src in re.findall(r'<script src="([^"]+)"></script>', html):
    html = html.replace(f'<script src="{src}"></script>', '<script>' + inline.get(src, rd(src)) + '</script>')
out.write_text(html, encoding='utf-8')
print('gerado', out, len(html) // 1024, 'KB')
