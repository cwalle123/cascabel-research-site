#!/usr/bin/env python3
"""Build Dock Lab: core.js + concepts/*.js (sorted) + app.js -> out/index.html.  Usage: python3 build.py [FAM letters to include, e.g. A]"""
import pathlib, sys
H = pathlib.Path(__file__).resolve().parent
only = sys.argv[1] if len(sys.argv) > 1 else ''
parts = [(H / 'core.js').read_text()]
for f in sorted((H / 'concepts').glob('*.js')):
    if only and f.name[0] not in only: continue
    parts.append(f'// ---- {f.name} ----\ntry {{\n{f.read_text()}\n}} catch (e) {{ console.error("{f.name}: " + e.message); }}')
parts.append((H / 'app.js').read_text())
out = H / 'out'; out.mkdir(exist_ok=True)
name = 'index.html' if not only else f'test_{only}.html'
(out / name).write_text((H / 'app.html').read_text().replace('/*__CODE__*/', '\n'.join(parts)))
print('built', out / name)
