"""One-off, 24 Dec 2026: Santanero Uno lands by its camera (wide camera low behind the capsule, height sensor MTF-01P): EUR 2,561, 9.2 km. python3 scripts/camera_24dec.py"""
import os, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; C = "/home/claude/cet/cheap/"
def ed(p, *r):
    s = open(R + p, encoding="utf-8").read()
    for a, b in r:
        assert a in s, (p, a); s = s.replace(a, b)
    open(R + p, "w", encoding="utf-8").write(s)
shutil.copy(C + "parts.json", R + "src/poc/parts.json")
for f in ("pocdock.js", "pocdock_mesh.js"): shutil.copy(C + f, R + "src/garage/" + f)
OLD = "Radius 9.3 km instead of 7.0, €2,537 on Aruba"; KEEP = "@@KEEP@@"
NEWS = '  { d: "24 Dec 2026", h: "17:40", t: "Santanero Uno lands by its camera", x: "Half of the landings within 0.18 m of the chosen spot instead of 1.5 m (calculated), and it moves aside for trees. €2,561 on Aruba, radius 9.2 km.", tab: "poc"'
T = [("reaches 9.3 km in", "reaches 9.2 km in"), ("costs €2,537", "costs €2,561"), ("<b>€2,537</b>", "<b>€2,561</b>"), ('<td class="r"><b>9.3 km</b>', '<td class="r"><b>9.2 km</b>'), ("On the worst numbers: 6.4 km and 1.60", "On the worst numbers: 6.3 km and 1.60")]
J = [("(9.3 km radius in wind) and costs <b>€2,537</b>", "(9.2 km radius in wind) and costs <b>€2,561</b>"), ('["€2,537", "POC drone', '["€2,561", "POC drone')]
def news(p):
    s = open(R + p, encoding="utf-8").read(); i = s.index(OLD); a = s.rindex("\n", 0, i); line = s[a + 1:s.index("\n", i)]; tail = line[line.index('", ', line.index(OLD)) + 1:]
    open(R + p, "w", encoding="utf-8").write(s[:a + 1] + NEWS.split('", tab')[0] + '"' + tail + "\n" + s[a + 1:])
ed("src/site_template.html", *T); ed("src/r2/r2.js", *J); ed("design/index.html", J[0], *T, J[1]); news("src/site_template.html"); news("design/index.html")
ed("src/build/build.py", ("€200 gives €2,345; €400 gives €2,585", "€200 gives €2,369; €400 gives €2,609"), ("WHATS_NEW = [\n", 'WHATS_NEW = [\n    {"d": "24 Dec 2026", "h": "17:40", "t": "It lands by its camera", "x": "A wide camera now sits low behind the capsule and steers the landing: half within 0.18 m of the chosen spot instead of 1.5 m, calculated. It also moves aside for trees. €2,561."},\n'))
ed("src/poc/plan.py", ('("Radius", "9.3 km"', '("Radius", "9.2 km"'), ("6.4 km on the worst numbers", "6.3 km on the worst numbers"), ('("Parts, tax included", 1400)', '("Parts, tax included", 1420)'), ('clearance", 437)', 'clearance", 441)'), ("TOTAL = 2537", "TOTAL = 2561"))
ed("src/home/build.py", ('("€2,537", "Santanero Uno")', '("€2,561", "Santanero Uno")'), ("9.3 km radius in 29 km/h (8 m/s) wind, €2,537 delivered on Aruba, €37 over", "9.2 km radius in 29 km/h (8 m/s) wind, €2,561 delivered on Aruba, €61 over"))
ed("src/garage/data/site_extract.json", ('"mtow_kg_design": 9.21', '"mtow_kg_design": 9.23'), ('"landed_strict": 2537', '"landed_strict": 2561'), ('"parts": 1400', '"parts": 1420'), ('"aruba_duty": 437', '"aruba_duty": 441'), ('"total": 2537', '"total": 2561'), ('"margin": -37', '"margin": -61'), ("€200 gives €2,345, €400 gives €2,585", "€200 gives €2,369, €400 gives €2,609"), ("radius 6.4 km and lift 1.60", "radius 6.3 km and lift 1.60"), ('"e054": 50,\n"r20": 9.3', '"e054": 50,\n"r20": 9.2'))
ed("CLAUDE.md", ("9.21 kg with 2 kg, 9.3 km", "9.23 kg with 2 kg, 9.2 km"), ("EUR 2,537 delivered on Aruba.", "EUR 2,561 delivered on Aruba. Lands by its down camera (24 Dec).")); print("ok")
