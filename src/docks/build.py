#!/usr/bin/env python3
"""Build Dock Lab: core.js + concepts/*.js (sorted) + app.js -> out/index.html.  Usage: python3 build.py [FAM letters to include, e.g. A]"""
import pathlib, sys
H = pathlib.Path(__file__).resolve().parent
args = sys.argv[1:]; site = 'site' in args; args = [x for x in args if x != 'site']
only = args[0] if args else ''
parts = [(H / 'core.js').read_text()]
for f in sorted((H / 'concepts').glob('*.js')):
    if only and f.name[0] not in only: continue
    parts.append(f'// ---- {f.name} ----\ntry {{\n{f.read_text()}\n}} catch (e) {{ console.error("{f.name}: " + e.message); }}')
parts.append((H / 'app.js').read_text())
out = H / 'out'; out.mkdir(exist_ok=True)
name = 'index.html' if not only else f'test_{only}.html'
tour = '<script>' + ((H.parent / 'common' / 'tour.js').read_text() + '\n' + (H / 'tour.js').read_text()).replace('</', '<\\/') + '</script>'
(out / name).write_text((H / 'app.html').read_text().replace('/*__CODE__*/', '\n'.join(parts)).replace('</body></html>', tour + '</body></html>'))
print('built', out / name)
if site and not only:
    dest = H.parent.parent / 'garage' / 'docks'; dest.mkdir(parents=True, exist_ok=True)
    (dest / 'index.html').write_text((out / name).read_text()); print('site', dest / 'index.html')
