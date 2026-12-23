"""One-off, 23 Dec 2026: Design research now shows the capsule drone as the POC; N3c and P2 stay below as history. Patches the sources and the built page the same way."""
import re, os, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
H = "https://cwalle123.github.io/cascabel-research-site/"
HERO = f'''<div class="page" data-page="poc" hidden>
  <div class="hero">
    <div>
      <div class="kicker"><span class="step-no">05</span><span class="label">Proof of concept · 23 Dec 2026</span></div>
      <h1>Santanero Uno: a drone that stands on its own capsule and sets the order down</h1>
      <p class="lede">At the customer it lands, the floor of the capsule rolls open and the order stands on the ground. Nothing stays behind and nobody touches the drone. It weighs 8.96 kg with 2 kg of goods, is 1.20 m square, reaches 7.0 km in 29 km/h (8 m/s) wind and costs €2,547 delivered on Aruba. All calculated, nothing built yet.</p>
    </div>
    <div class="smart"><span class="label">Go on</span><p><a class="btn primary" href="{H}build/">Buy and build it</a> <a class="btn" href="{H}garage/">See it in 3D</a></p></div>
  <a class="hm3d" href="{H}garage/" aria-label="Open the drone in the garage"><img src="../build/img/drone.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block"><span class="hm-hint" style="color:#223">3D in the garage ↗</span></a>
  </div>
  <section class="block" id="poc-capsule">
    <div class="bh"><h2>Why this one</h2><p>Three versions were worked out until 23 December. Same rules for all: out loaded against the wind, home without counting tail wind, 20 % battery left.</p></div>
    <div class="scroll"><table><thead><tr><th></th><th class="r">Capsule, rolling floor</th><th class="r">Capsule, swinging sides</th><th class="r">N3c, drops a box</th></tr></thead><tbody>
    <tr><td>Delivered on Aruba</td><td class="r"><b>€2,547</b></td><td class="r">€3,033</td><td class="r">€2,626</td></tr>
    <tr><td>Weight with 2 kg</td><td class="r"><b>8.96 kg</b></td><td class="r">11.27 kg</td><td class="r">10.7 kg</td></tr>
    <tr><td>Radius</td><td class="r"><b>7.0 km</b></td><td class="r">5.6 km</td><td class="r">6.1 km</td></tr>
    <tr><td>Lift at the customer, for seconds</td><td class="r"><b>1.69</b></td><td class="r">1.41</td><td class="r">1.48</td></tr>
    <tr><td>Size with propellers</td><td class="r"><b>1.20 m</b></td><td class="r">1.17 m</td><td class="r">1.17 m</td></tr>
    <tr><td>Stays with the customer</td><td class="r"><b>Only the order</b></td><td class="r">Only the order</td><td class="r">A cardboard box</td></tr></tbody></table></div>
    <p class="sub">On the worst numbers: 4.8 km and 1.39. The battery's freight to Aruba is a guess of €360. The rolling floor must pass its bench test first.</p>
  </section>'''
OLD = '''<section class="block" id="p2-cards">
    <div class="bh"><h2>Older plans, kept as history: N3c and P2</h2><p>Everything below this line is from before 23 December 2026 and is no longer the plan. N3c (card P1) was the POC until 22 December; P2 was the second option. Do not order from these lists.</p></div>'''
NEWS = '''{ d: "23 Dec 2026", h: "20:15", t: "New POC: Santanero Uno, capsule version", x: "The drone stands on its own capsule; the floor rolls open at the customer and only the order stays. €2,547 on Aruba, 8.96 kg, 7.0 km. Build & manufacturing has the full shopping list, drawings, steps and landing table; the garage shows it in 3D. N3c and P2 are kept as history.", tab: "poc", a: "poc-capsule" },'''
def patch(t, js):
    i = t.index('<div class="page" data-page="poc" hidden>'); k = t.index('<section class="block" id="p-goals">', i); t = t[:i] + HERO + "\n    " + t[k:]
    t, n = re.subn(r'<section class="block" id="p2-cards">\s*<div class="bh">.*?</div>', lambda m: OLD, t, count=1, flags=re.S); assert n == 1
    t = t.replace("const WHATS_NEW = [", "const WHATS_NEW = [\n  " + NEWS, 1)
    t = t.replace("six build routes compared, suppliers, workshops near Delft, the 13-step build and a test ladder", "shopping list with links, drawings, 14 assembly steps, the landing table and the tests")
    return t
def pjs(t):
    a = t.index('  $("ovAnswer").innerHTML = `Drones can carry'); b = t.index("\n", a)
    t = t[:a] + '''  $("ovAnswer").innerHTML = `Drones can carry <b>${f1(o["purch_fit_2.5"])}%</b> of what island households buy. The POC, <b>Santanero Uno</b> (capsule version, 23 Dec 2026), is 1.20 m square, hovers <b>32 min</b> with 2.0 kg (7.0 km radius in wind) and costs <b>€2,547</b> delivered on Aruba: built and test-flown in the Netherlands, shipped without battery, the battery sent straight to Aruba.`;''' + t[b:]
    t = t.replace('[eur(P1.cost.landed_strict), "POC drone (" + NMS(P1) + "), landed"]', '["€2,547", "POC drone (Santanero Uno), landed"]')
    t = t.replace('"name":"Santanero Uno (P1)"', '"name":"N3c (P1, older plan)"').replace('"note":"the POC"', '"note":"the POC until 22 Dec"').replace('P1: ["Santanero Uno", "end"]', 'P1: ["N3c/P1", "end"]').replace('c.id === "P1" ? "Santanero Uno"', 'c.id === "P1" ? "N3c/P1"')
    t = t.replace('if (m.dataset["3d"] === "P1") { location.href = "../garage/"; return; } ', '')
    return t
nick = lambda t: t.replace('"nick": "Santanero Uno"', '"nick": "N3c (older plan)"')
p = R + "src/site_template.html"; s = open(p, encoding="utf-8").read(); open(p, "w", encoding="utf-8").write(patch(s, 0))
p = R + "src/r2/r2.js"; s = open(p, encoding="utf-8").read(); open(p, "w", encoding="utf-8").write(pjs(s))
p = R + "src/r2/site_r2.json"; s = open(p, encoding="utf-8").read(); open(p, "w", encoding="utf-8").write(nick(s))
p = R + "design/index.html"; s = open(p, encoding="utf-8").read(); open(p, "w", encoding="utf-8").write(nick(pjs(patch(s, 0))))
print("ok")
