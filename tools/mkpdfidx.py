#!/usr/bin/env python3
"""Genera pdf/index.json (texto por página de cada PDF, para el buscador del visor). Ejecutar tras cambiar los PDF."""
import subprocess, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pdf'))
DOCS = [
 ('reglamento', 'Reglamento (Combat Commander: Europe)', 'Reglas'),
 ('reglamento-pacifico', 'Reglamento (Combat Commander: Pacific)', 'Reglas'),
 ('reglas-bgg', 'Reglas — versión BGG (24 págs.)', 'Reglas'),
 ('resumen-reglas', 'Resumen de reglas (v2)', 'Hojas de ayuda'),
 ('hojas-ayuda', 'Hojas de ayuda del jugador', 'Hojas de ayuda'),
 ('resumen-tanques', 'Resumen de blindados (Tank Summary)', 'Hojas de ayuda'),
 ('escenarios-devir', 'Escenarios — Devir (español)', 'Escenarios'),
 ('escenarios-cronologico', 'Escenarios — orden cronológico', 'Escenarios'),
]
out = []
for id, title, grp in DOCS:
    f = id + '.pdf'
    n = int([l for l in subprocess.check_output(['pdfinfo', f], text=True).splitlines() if l.startswith('Pages:')][0].split()[1])
    pages = []
    for p in range(1, n + 1):
        t = subprocess.check_output(['pdftotext', '-f', str(p), '-l', str(p), '-layout', f, '-'], text=True, errors='ignore')
        pages.append(' '.join(t.split()))
    out.append({'id': id, 'file': f, 'title': title, 'group': grp, 'pages': n, 'bytes': os.path.getsize(f), 'text': pages})
    print(id, n, sum(len(x) for x in pages))
json.dump({'docs': out}, open('index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(os.path.getsize('index.json'))
