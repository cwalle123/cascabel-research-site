import json, sys
def js(s): return s.replace('<!--', '<\\u0021--').replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
t = open('/home/claude/site/site_template.html', encoding='utf-8').read()
data = open('/home/claude/site/site_data.json', encoding='utf-8').read()
r2 = open('/home/claude/site/r2/site_r2.json', encoding='utf-8').read()
prods = open('/home/claude/site/r2/products2.min.json', encoding='utf-8').read()
assert '/*__SITE__*/null' in t and '<!--__TOOLS__-->' in t and '/*__R2__*/null' in t
t = t.replace('/*__SITE__*/null', js(data)).replace('/*__R2__*/null', js(r2))
# concepts tool with the round-2 designs added to the coverage map
ct = open('/home/claude/site/concepts_225.html', encoding='utf-8').read()
R2 = json.loads(r2)
i = ct.index('window.__C__='); j = ct.index('</script>', i)
ct = ct[:j] + ';window.__C__.r2=' + js(json.dumps(R2['mapConcepts'], ensure_ascii=False)) + ';' + ct[j:]
a = 'const BYID = new Map(C.concepts.map(c => [c.id, c]));'
assert a in ct
ct = ct.replace(a, a + '\n(C.r2 || []).forEach(c => BYID.set(c.id, c));', 1)
b = '$("mConcept").innerHTML = (short.length'
assert b in ct
ct = ct.replace(b, '$("mConcept").innerHTML = ((C.r2 || []).length ? `<optgroup label="Real-price designs (7 Dec 2026)">${C.r2.map(c => `<option value="${esc(c.id)}">${esc(c.id)} · ${esc(c.name)}</option>`).join("")}</optgroup>` : "") + (short.length', 1)
tools = {'boxfit': '/home/claude/site/boxfit_tool.html', 'concepts': ct, 'explorer': '/home/claude/final/backup_2026-12-05/ABC_Drone_Requirement_Explorer.html'}
blk = ''.join(f'<script type="application/json" id="tool-{k}">{js(json.dumps(v if k == "concepts" else open(v, encoding="utf-8").read(), ensure_ascii=False))}</script>\n' for k, v in tools.items())
blk += f'<script type="application/json" id="r2-products">{js(prods)}</script>\n'
t = t.replace('<!--__TOOLS__-->', blk)
r2js = open('/home/claude/site/r2/r2.js', encoding='utf-8').read()
assert '</script' not in r2js.lower()
assert '/*__R2JS__*/' in t
t = t.replace('/*__R2JS__*/', r2js.replace('<!--', '<\\u0021--'))
out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/final/ABC_Drone_Box_Fit_Research.html'
# ---- r4: export packs (Word + PDF, cached on data hash) and build version for the Update button ----
import subprocess, hashlib, datetime, re, os
subprocess.run(['python3', '-I', '/home/claude/site/export/build_exports.py'], check=True, cwd='/tmp')
ex = open('/home/claude/site/export/out/exports.json', encoding='utf-8').read()
assert '<!--__EXPORTS__-->' in t
t = t.replace('<!--__EXPORTS__-->', '<script type="application/json" id="exports-data">' + js(ex) + '</script>')
now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
h = hashlib.sha1(t.encode()).hexdigest()[:6]
ver = now.strftime('%Y.%m.%d-%H%M') + '-' + h
notes = re.findall(r'\{ d: "[^"]*",(?: h: "[^"]*",)? t: "([^"]*)"', t[t.index('const WHATS_NEW'):])[:3]
B = {'version': ver, 'built': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'notes': notes}
assert '/*__BUILD__*/{ "version": "dev", "built": "" }' in t
t = t.replace('/*__BUILD__*/{ "version": "dev", "built": "" }', js(json.dumps(B, ensure_ascii=False)))
json.dump(B, open(os.path.join(os.path.dirname(out), 'version.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('version', ver)
open(out, 'w', encoding='utf-8').write(t); print('wrote', out, len(t.encode()))
