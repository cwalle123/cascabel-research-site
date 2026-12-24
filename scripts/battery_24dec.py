"""One-off, 24 Dec 2026: the POC flies on the Xingto 6S 40 Ah battery. Patches every source and the built Design page. python3 scripts/battery_24dec.py <lift seconds> <cautious> <full lift>"""
import json, os, re, sys, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; LS, LC, LF = sys.argv[1:4]
X = "https://www.uavmodel.com/products/xingto-solid-state-drone-battery-6s-340wh-kg"
def ed(p, *r):
    s = open(R + p, encoding="utf-8").read()
    for a, b in r:
        assert a in s, (p, a); s = s.replace(a, b)
    open(R + p, "w", encoding="utf-8").write(s)
shutil.copy("/home/claude/cet/cheap/parts.json", R + "src/poc/parts.json")
ed("src/poc/plan.py", ('"8.96 kg", "6.96 kg without the order"', '"9.2 kg", "7.2 kg without the order"'), ('("Radius", "7.0 km"', '("Radius", "9.3 km"'), ("4.8 km on the worst numbers", "6.4 km on the worst numbers"),
 ('"32 min", "with 2 kg"', '"41 min", "with 2 kg"'), ('"1.69", "times its own weight for seconds; 1.43 at the 90 A plug limit"', f'"{LS}", "times its own weight for seconds; {LC} on the worst numbers"'),
 ('"666 Wh", "6S 30 Ah semi-solid, one per flight, 2.57 kg"', '"888 Wh", "Xingto 6S 40 Ah semi-solid, one per flight, 2.77 kg; shop figures, to be tested first"'),
 ('("Parts, tax included", 1408)', '("Parts, tax included", 1400)'), ('("Aruba duty, tax and clearance", 439)', '("Aruba duty, tax and clearance", 437)'), ("TOTAL = 2547", "TOTAL = 2537"),
 ('"insightfpv", "welectron"', '"uavmodel", "welectron"'), ('insightfpv="InsightFPV"', 'uavmodel="UAVMODEL"'), ("Battery plug XT90-S fixed", "Battery plug (anti-spark, for 120 A) fixed"),
 ('("3", "Battery (on Aruba)", "Weigh it. Draw 40 A until 20 % is left, then 120 A for 3 seconds", "At least 630 Wh, stays above 19 V")', '("3", "Battery (our advice: one in Delft before a flight battery is ordered)", "Weigh it. Pack at 35 °C and half full: draw 120 A for 60 seconds. Later 55 A from full down to 18 V", "Stays above 19.8 V, under 55 °C, no swelling; at least 640 Wh")'),
 ("Mail both battery shops for a price to Aruba.", "Ask UAVMODEL for the battery's papers, a 120 A plug and a price to Delft and Aruba."), ("Choose the battery shop and order the battery straight to Aruba.", "Order the flight battery straight to Aruba, once a test battery has passed."),
 ('OPEN = [', 'OPEN = ["Does the new battery do what its shop says? No independent test was found. Our advice: test one in Delft first.", '))
ed("src/build/build.py", ("€200 gives €2,356; €400 gives €2,595", "€200 gives €2,345; €400 gives €2,585"), ("capsule version · 23 Dec 2026", "capsule version · 24 Dec 2026"), ("Battery → XT90-S plug → power board", "Battery → anti-spark plug for 120 A → power board"), ("to the battery's XT90 plug", "to the battery's own plug"),
 ("WHATS_NEW = [\n", 'WHATS_NEW = [\n    {"d": "24 Dec 2026", "h": "15:30", "t": "New battery: Xingto 40 Ah", "x": "A third more energy for a little less money: radius 9.3 km, 41 minutes hover, €2,537. These are the shop\'s figures; our advice is to test one battery first. The 3D model and drawings show its real size.", "tab": "buy"},\n'))
p = "src/build/build.py"; s = open(R + p, encoding="utf-8").read(); a = s.index('card("First choice"'); b = s.index('card("For tests in the Netherlands"', a)
s = s[:a] + f'card("Our choice", a("Xingto 6S 40 Ah at UAVMODEL", "{X}") + "<br>$442, choose ZXGT004-6S40AH. 888 Wh, 120 A, 2.77 kg by the shop. Ask for a 120 A anti-spark plug, the UN38.3 papers, the balance plug, and a price to Delft and to Aruba.") + card("Test one first", "We found no independent test of this battery. Our advice: one to Delft, 120 A for 60 seconds at half charge. If it fails: ask Grepow for its 33 Ah, or test the Foxtech 30 Ah.") + ' + s[b:]
open(R + p, "w", encoding="utf-8").write(s)
ed("src/home/build.py", ('("€2,547", "Santanero Uno")', '("€2,537", "Santanero Uno")'), ("7.0 km radius in 29 km/h (8 m/s) wind, €2,547 delivered on Aruba, €47 over the limit", "9.3 km radius in 29 km/h (8 m/s) wind, €2,537 delivered on Aruba, €37 over the limit; the battery still has to be tested"))
def design(t):
    i = t.index('<div class="page" data-page="poc" hidden>'); k = t.index('id="p-goals"', i); h = t[i:k]
    for a, b in (("23 Dec 2026", "24 Dec 2026"), ("8.96 kg", "9.2 kg"), ("7.0 km", "9.3 km"), ("€2,547", "€2,537"), ("<b>1.69</b>", f"<b>{LS}</b>"), ("On the worst numbers: 4.8 km and 1.39.", f"On the worst numbers: 6.4 km and {LC}. The battery (Xingto 40 Ah) counts with its shop's figures and must be tested first.")): assert a in h, a; h = h.replace(a, b)
    t = t[:i] + h + t[k:]
    return t.replace("const WHATS_NEW = [", 'const WHATS_NEW = [\n  { d: "24 Dec 2026", h: "15:30", t: "New battery for the POC: Xingto 40 Ah", x: "Radius 9.3 km instead of 7.0, €2,537 on Aruba, 9.2 kg. Shop figures: one battery is to be tested first.", tab: "poc" },', 1)
def js(t):
    a = t.index('$("ovAnswer").innerHTML = `Drones can carry <b>${f1(o["purch_fit_2.5"])}%</b> of what island households buy. The POC, <b>'); b = t.index("\n", t.index('$("ovKpis").innerHTML', a)); h = t[a:b]
    for x, y in (("32 min", "41 min"), ("7.0 km", "9.3 km"), ("€2,547", "€2,537"), ("23 Dec 2026", "24 Dec 2026")): assert x in h, x; h = h.replace(x, y)
    return t[:a] + h + t[b:]
for p, f in (("src/site_template.html", design), ("src/r2/r2.js", js), ("design/index.html", lambda t: js(design(t)))):
    s = open(R + p, encoding="utf-8").read(); open(R + p, "w", encoding="utf-8").write(f(s))
# garage
p = "src/garage/data/site_extract.json"; d = json.load(open(R + p, encoding="utf-8")); q = d["P1"]; s = q["specs"]
s.update(mtow_kg_design=9.21, mtow_kg_max=9.71, empty_kg_incl_box_battery=7.21, battery="Xingto 6S 40 Ah semi-solid", battery_wh=888, endurance_design_min=41, delivery_radius_design_km=9.3, engine_design="cheap/ round 3, new battery 24 Dec"); s["thrust_to_weight"]["at_2_0"] = float(LF); s["engine_note"] = s["engine_note"].replace("23 Dec 2026", "24 Dec 2026, Xingto 40 Ah with its shop's figures")
q["cost"]["landed_strict"] = 2537; q["cost"]["breakdown"]["engine"].update(parts=1400, aruba_duty=437, total=2537, margin=-37)
q["performance"].update(tw20=float(LF), tw25=round(float(LF) * .95, 1), e20=41, e15=44, e054=50, r20=9.3, r15=9.7)
q["risks"][0] = "Battery freight to Aruba is a guess (€360). €200 gives €2,345, €400 gives €2,585. Ask the shop before ordering."; q["risks"][1] = f"On the worst numbers: radius 6.4 km and lift {LC} at the customer."; q["risks"].insert(2, "The battery counts with its shop's figures; no independent test found. Test one first.")
json.dump(d, open(R + p, "w", encoding="utf-8"), ensure_ascii=False, indent=1 if "\n" in open(R + p).read()[:5] else None) if False else open(R + p, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=0))
p = "src/garage/data/options.json"; t = open(R + p, encoding="utf-8").read(); d = json.loads(t)
def walk(x):
    if isinstance(x, dict):
        if x.get("id") == "pack_diamond30": x.update(id="pack_xingto40", name="Xingto 6S 40 Ah semi-solid", tagline="888 Wh in 2.77 kg", cost_eur=413, price_abs=413, mass_g=2770, mass_abs=2770, wh=888, pros=["One battery per flight", "A third more energy than the 30 Ah"], cons=["No independent test found: test one first", "Freight price unknown"], source=X, maker="Xingto", why="Flies 9.3 km out in wind, on the shop's figures. Ask for papers, a 120 A plug and the price to Aruba.", specs={"size mm": "213 x 69 x 92", "limit": "3C = 120 A"})
        elif x.get("specs", {}).get("plug") == "XT90-S" and x.get("viz") == "cc_battery" or (isinstance(x.get("specs"), dict) and x["specs"].get("plug") == "XT90-S" and "straps" in json.dumps(x)): x["specs"]["plug"] = "anti-spark, 120 A, type to be chosen"
        [walk(v) for v in x.values()]
    elif isinstance(x, list): [walk(v) for v in x]
walk(d); m = re.match(r'[\[{]\n( *)', t); open(R + p, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=len(m[1]) if m else None))
ed("src/garage/build.py", ("diamond30", "xingto40"))
ed("CLAUDE.md", ("1.20 x 1.20 m, 8.96 kg with 2 kg, 7.0 km radius in 8 m/s wind, 32 min hover, lift 1.69 at the customer, EUR 2,547 delivered on Aruba. All calculated, nothing built.", f"1.20 x 1.20 m, 9.21 kg with 2 kg, 9.3 km radius in 8 m/s wind, 41 min hover, lift {LS} for seconds at the customer, EUR 2,537 delivered on Aruba. Battery since 24 Dec: Xingto 6S 40 Ah, shop figures, to be tested first. All calculated, nothing built."))
print("ok")
