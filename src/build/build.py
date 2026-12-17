#!/usr/bin/env python3
"""Builds build/index.html — Build & manufacturing: from parts to a flying Santanero Uno.
Same design system as the main research site. Run: python3 src/build/build.py (writes build/index.html)"""
import json, html, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOME = "https://cwalle123.github.io/cascabel-research-site/"
MAIN = HOME + "design/"
SRC = json.load(open(os.path.join(ROOT, "src/build/sources.json"), encoding="utf-8"))

TAGS = {"est": "est.", "proposed": "proposed", "unsure": "unsure", "conflict": "conflict",
        "unverified": "unverified", "recall": "recall", "poc": "POC pick", "v1": "V1 pick",
        "open": "open", "decided": "decided", "practice": "general practice"}
def tag(k): return f'<span class="tag t-{k}">{TAGS[k]}</span>'
def T(s):  # {est} → tag chip
    for k in TAGS: s = s.replace("{" + k + "}", tag(k))
    return s
def a(text, url): return f'<a href="{html.escape(url)}" target="_blank" rel="noopener">{text}</a>'

def hero(no, label, h1, lede, answer):
    return f'''<div class="hero"><div>
  <div class="kicker"><span class="step-no">{no}</span><span class="label">{label}</span></div>
  <h1>{h1}</h1><p class="lede">{T(lede)}</p></div>
  <div class="callout"><b>Answer in one line.</b> {T(answer)}</div></div>'''

def kpis(items):
    return '<div class="kpis">' + "".join(
        f'<div class="kpi{" accent" if acc else ""}"><span class="label">{l}</span><b>{v}</b><span>{T(s)}</span></div>'
        for l, v, s, acc in items) + "</div>"

def block(h2, p, body, bid=""):
    i = f' id="{bid}"' if bid else ""
    return f'<section class="block"{i}><div class="bh"><h2>{h2}</h2><p>{T(p)}</p></div>{body}</section>'

def card(h3, body, cls=""):
    return f'<div class="card {cls}"><h3>{T(h3)}</h3>{T(body)}</div>'

def ul(items): return '<ul class="tidy">' + "".join(f"<li>{T(x)}</li>" for x in items) + "</ul>"

def table(head, rows, cls=""):
    h = "".join(f'<th{" class=r" if c.endswith("€") else ""}>{c.rstrip("€").strip()}</th>' for c in head)
    r = "".join("<tr>" + "".join(f'<td{" class=r" if head[i].endswith("€") else ""}>{T(str(c))}</td>' for i, c in enumerate(row)) + "</tr>" for row in rows)
    return f'<div class="scroll"><table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table></div>'

def more(summary, hint, body, open_=False, cls=""):
    return f'<details class="more {cls}"{" open" if open_ else ""}><summary>{T(summary)}<span class="hint">{T(hint)}</span></summary><div class="in">{T(body)}</div></details>'

# ───────────────────────── 00 Overview ─────────────────────────
flow = [("01", "Buy parts", "EU/UK shops, all in NL by ~21 Dec"),
        ("02", "Frame shop", "carbon plates pre-cut (or cut in NL)"),
        ("03", "NL prep", "wire power, flash PX4, bench test props off"),
        ("04", "Ship near-kit", "subassemblies, no battery"),
        ("05", "Aruba", "final build, tests, first flights")]
flow_html = '<ol class="pipe">' + "".join(
    f'<li><span class="step-no">{n}</span><b>{h}</b><span class="sub">{s}</span></li>' for n, h, s in flow) + "</ol>"

score = [("1", "DIY baseline", 2, 5, 4, 3, ""), ("2", "ARF kit near spec", 3, 4, 4, 3, ""),
         ("3", "RTF industrial", 5, 1, 3, 3, "fails spec"), ("4", "Outsource plates + prints", 4, 4, 3, 4, "poc"),
         ("5", "Contract assembly", 4, 1, 1, 3, ""), ("6", "Hybrid: plates + harness", 3, 3, 2, 5, "v1")]
def bar(v): return f'<span class="bar" title="{v}/5"><i style="width:{v*20}%"></i></span>'
score_rows = "".join(
    f'<tr><td><span class="mono dim">{n}</span> {name} {tag(k) if k in ("poc","v1") else ("<span class=sub>· " + k + "</span>" if k else "")}</td>'
    + "".join(f"<td>{bar(v)}</td>" for v in (e, c, s, r)) + "</tr>" for n, name, e, c, s, r, k in score)
score_html = f'''<div class="card"><div class="scroll"><table class="score"><thead><tr><th>Route</th><th>Ease</th><th>Cost</th><th>Speed</th><th>Reliability</th></tr></thead><tbody>{score_rows}</tbody></table></div>
<p class="sub note">Longer bar is better. A relative reading of the Routes table, not measured {tag("est")}. Route 3 fails the spec.</p></div>'''

decide = [
    ("Timing risk", "open", "The Kopterworx carbon plate is the last part: it arrives ~21 Dec {est}, after Clifton leaves ~18 Dec. NL prep needs the plates in hand before then; a cutting shop's lead time is {unsure}."),
    ("Budget", "open", "Santanero Uno (N3c with the rev E parts, 17 Dec) lands at €2,509 against the €2,500 cap: €9 over. Outsourced plates are est. +€50–250 {est} vs the €94.65 Kopterworx plate cut in-house."),
    ("Where the final build happens", "open", "The research site plans build + test in NL; the team board says Derwin builds and flies in Aruba with no NL test flight {conflict}. Decide with Derwin."),
]
decide_html = '<div class="grid3">' + "".join(
    f'<div class="card warn"><div class="row"><span class="label">{tag(k)}</span></div><h3>{h}</h3><p class="sub">{T(b)}</p></div>' for h, k, b in decide) + "</div>"

actions = ["Get plate-cutting quotes this week (Refitech, Xometry) and compare with the €15 margin.",
           "Decide NL prep vs Aruba build with Derwin.",
           "Add the missing RC receiver (ELRS ~€27 {proposed}).",
           "Get the Miami forwarder quote (budget ≤ ~€310).",
           "Review the exported ordering checklist on the research site (the exports are older than the 13 Dec parts changes)."]
actions_html = '<ol class="todo">' + "".join(f"<li><span>{T(x)}</span></li>" for x in actions) + "</ol>"

overview = f'''<div class="page" data-page="overview">
{hero("00", "Build &amp; manufacturing · Santanero Uno · 13 Dec 2026", "Do the risky work in NL. Ship Derwin a near-kit.",
      "Santanero Uno (the Cascabel POC, Quad 20\") is most likely built solo in Aruba. This page compares six ways to get from parts to a flying drone — from fully DIY to contract assembly — and lists the workshops, suppliers and tests that make the build reliable. It takes the drone chosen in Design research and works out how to build it.",
      "For the POC, outsource or pre-cut the carbon plates, pre-wire the power and pre-flash PX4 in NL, then ship subassemblies (route 4) {proposed}; for V1 at 5–20 units, outsource frame + harness and keep integration in-house (route 6).")}
{kpis([("POC route", "Route 4", "outsourced plates + prints, NL prep", True), ("V1 route", "Route 6", "hybrid: plates + harness/PDB", False),
       ("Landed cost", "€2,509", "€9 over the €2,500 cap (N3c + rev E parts)", False), ("First build", "54.5 h", "~6–7 days for 2 people {est}", False),
       ("Last part", "~21 Dec", "carbon plate, after Clifton leaves", False)])}
{block("From parts to first flight", "The proposed path: everything risky or tool-heavy happens in NL.", flow_html)}
{block("Open decisions", "These three decide whether route 4 works for the POC.", decide_html)}
{block("Routes at a glance", "How the six routes compare. Details on the Routes tab.", score_html)}
{block("Next actions", "In order.", actions_html)}
</div>'''

# ───────────────────────── 01 Build plan ─────────────────────────
steps = [("0", "Order + check", ""), ("1", "Cut plates, arms", "risk"), ("2", "Motors, ESCs", ""), ("3", "Power distribution", ""),
         ("4", "FC, GPS, Remote ID, Pi, camera", "risk"), ("5", "Wiring tidy", ""), ("6", "Box release, landing gear", ""),
         ("7", "Battery mount", "risk"), ("8", "PX4 v1.16+ config", "risk"), ("9", "Bench tests", ""), ("10", "First hover", ""),
         ("11", "Payload tests", ""), ("12", "QA + pack", "")]
steps_html = '<ol class="steps">' + "".join(
    f'<li class="{c}"><span class="mono">{n}</span>{h}{"<span class=risk-dot title=Risky>risky</span>" if c else ""}</li>' for n, h, c in steps) + "</ol>"
risky = ul(["<b>1</b> carbon cutting and drilling (dust, skill; ~4 h)",
            "<b>4</b> remove 2 resistors on the Kakute for Remote ID on UART2; camera strip ~80 mm ahead of the nose; GPS mast ≥ 10 cm from 4G and power",
            "<b>7</b> match pack voltages before paralleling",
            "<b>8</b> flash the PX4 bootloader over Betaflight via DFU"])

bom = [
    ("Frame", "Carbon plate 3K 2.0 mm, 600×500", "Kopterworx (HR)", "94.65", "~Mon 21 Dec + 1 d cutting {est} · last part"),
    ("Frame", "Arm tubes 25×22 (22″ props: motors 425 mm out)", "Easy Composites EU", "85.79", "1–2 working days {est}"),
    ("Frame", "Skid tubes 16×12 thick wall, 2 × 350 mm (rev E short legs, PA12 landing cups as feet)", "Easy Composites EU", "29.00", "1–2 working days {est}"),
    ("Frame", "Tarot 25 mm tube clamps ×4", "Flyingtech UK", "31.20", "Thu 17 – Mon 21 Dec"),
    ("Frame", "Tarot TL1802 tees", "Flyingtech UK", "21.00", "Thu 17 – Mon 21 Dec"),
    ("Frame", "PETG prints", "123-3D", "11.25", "Tue 15 Dec"),
    ("Propulsion", "Motors T-Motor MN501-S KV300 ×4", "mabrobotics.pl", "341.28", "3–5 working days {est}"),
    ("Propulsion", "ESC Hobbywing XRotor 40A OPTO ×4 (max ~37 A per motor)", "Flyingtech", "86.00", "2–3 working days"),
    ("Propulsion", "Props T-Motor MF2211 22.4×8 folding, 2 pairs", "onedrone.com / T-Motor", "115.80", "3–7 working days {est}"),
    ("Power", "Matek FCHUB-12S, XT90s, 10 AWG", "Rotorama CZ", "57.14", "Thu 17 – Mon 21 {est}"),
    ("Power", "Battery tray: Kevlar straps, AS150U", "Rotorama CZ", "23.67", "not stated"),
    ("Avionics", "FC Holybro Kakute H7 V1.5 (PX4)", "Flyingtech", "86.40", "not stated"),
    ("Avionics", "GPS Holybro M10 (Micro M10 ~€34 if in stock)", "Holybro; reseller not stated", "52.68", "not stated"),
    ("Avionics", "Remote ID", "Holybro; reseller not stated", "29.88", "not stated"),
    ("Avionics", "Pi 3A+ €31.99 · LTE E3372-325 €44.99 · OV5647 camera €5.54 · CSI 30 cm €2.52", "Conrad NL", "85.04", "Wed 16 Dec (backup 50 cm cable: Tinytronics €3)"),
    ("Payload", "DIY release: MG996R servo + printed latch posts, spring bolts, lid bars", "TinyTronics NL + 123-3D", "14.00", "1–2 working days"),
    ("Avionics", "2× ESP32-CAM OV2640 + 120° lens: down cameras on the outer side of the gear legs", "AZ-Delivery DE", "~22", "to order (added 16 Dec)"),
    ("Frame", "Battery bay: C-channel rails + spring latch under the bottom plate (dock rev E)", "rotorama.com", "~10", "estimate"),
    ("Payload", "Box lid bars (2 eyes each) + strapping, guides", "not stated", "~38.50", "not stated"),
    ("Battery", "2× Turnigy HC 16 Ah 6S 20C (USD 147.99 listed, 1,855 g, 8 left)", "HobbyKing US → Miami forwarder → Amerijet", "see cost", "LA → Miami ~22–23 Dec {est}"),
    ("Test only", "NL test pack DOGCOM 6S 12 Ah", "iFlight EU", "143.91", "not stated"),
]
bom_html = table(["Group", "Part", "Supplier", "€ €", "Arrival (nothing ordered yet)"], bom, "bom")

cost_body = f'''<p><b>Updated 17 Dec: new POC, Santanero Uno N3c: €2,509 landed</b> (€9 over the cap since the rev E parts were added: cups, 2S backup pack + ideal diode, XT90-S + socket plate; €2,478 without them): quad 22″ T-Motor MN501-S + MF2211, XRotor 40A ESCs, DIY MG996R release, 2 gear-leg down cameras, dock rev E layout. 26.2 min and 6.0 km in an 8 m/s wind with 2 kg (drone engine, 20 % reserve). Nothing of the 20″ X6212S plan (€2,535, 20.8 min) had been ordered. The old breakdown below is the 8 Dec version of the 20″ build: <b>€2,485 landed</b>: goods €1,240 + VAT €216; to NL €163; consumables €57; PostNL €50; Aruba duty on the drone €251; batteries €252 + freight €300 {tag("est")} + duty €110; clearance €60.</p>
<p class="sub">Check: the components listed here add up to ≈ €2,699, not €2,485 {tag("conflict")}. The 12 Dec meeting also said parts ~€1K and battery €250, vs goods €1,240 + VAT in this breakdown {tag("conflict")}. Re-check the breakdown against the POC tab before ordering.</p>
<h3>Over-cap risks</h3>{ul(["Freight quote above ~€310.", "12C pack sold out: ≈ €2,540 with alternatives.",
 "Extras ~€100–150 {unverified}: ELRS receiver ~€27 (missing from the BOM; without it, takeover only via QGC over 4G), BEC, LiPo bag, rangefinder.",
 "Parachute (not decided): DIY €60–90, good €290–435, certified €1,000+ over.",
 "Battery price: HobbyKing USD 170.99 per 12C pack (out of stock 12 Dec) vs USD 147.99 for the 20C {conflict}."])}'''

plan = f'''<div class="page" data-page="plan" hidden>
{hero("01", "Current plan · route L2", "Site plan: build and test in NL. Team board: Derwin builds in Aruba.",
      "Route L2 on the research site builds and test-flies in NL, then ships by PostNL. The team progress board now says Derwin builds (~54 h {est}) and flies in Aruba with no NL test flight, because parts land in NL ~18 Dec, the day Clifton leaves. Shipping every shop straight to Aruba costs ≈ €2,800, over the cap.",
      "Where the final assembly happens is <b>unresolved</b> {conflict}; either way, cut, wire and flash in NL while Clifton is still there.")}
{kpis([("First unit", "54.5 h", "~6–7 working days for 2 people", True), ("Repeat units", "29.5 h", "incl. ~4 h plate cutting {est}", False),
       ("One-time tools", "≈ €622", "charger, soldering, RC transmitter, LiPo safety", False), ("Landed cost", "€2,509", "€9 over (N3c + rev E parts, 17 Dec)", False)])}
{block("The 13-step build", "Steps marked risky need tools, skill or care that is easier in NL.", steps_html + f'<div class="callout warn"><b>Risky steps.</b>{risky}<p class="sub">The camera adds ~0.5 h.</p></div>')}
{block("Effort, skills and money", "What the build costs in time, tools and euros.", f"""<div class="grid3">
{card("Skills needed", ul(["Intermediate soldering.", "Careful carbon cutting and drilling.", "PX4 / QGroundControl setup.", "An experienced pilot for the first hover and payload tests.", "Build guide is AI-generated; no walk-through video."]))}
{card("Batteries", ul(["UN38.3-certified commercial packs only (decided 7 Dec).", "The 20C pack replaces the sold-out 12C; not yet confirmed by Derwin.", "Shipped from HobbyKing US via a Miami forwarder straight to Aruba."]))}
{card("Final assembly: NL or Aruba? {conflict}", ul(["<b>Research site:</b> build + test in NL with a test pack.", "<b>Team board:</b> Derwin builds in Aruba, no NL test flight, few spares on the island.", "Parts to NL or straight to Aruba: {unsure}.", "Chats also differ on whether P1 is confirmed (board: pending Derwin; meeting notes: specs final)."]))}
</div>""")}
{block("Parts by supplier", "EUR incl. VAT, arrival if ordered Mon 14 Dec. Cut carbon frame, 4 MN501-S motors, 22\" MF2211 props, H7 PX4, Pi 3A+ → 4G bridge, OV5647 camera in a printed nose bracket (30° down), box-only drop. No cheaper propulsion with ≥ 4.7 kg thrust per motor found; thrust at 20\" {unsure}.", f'<div class="card flush">{bom_html}</div>')}
{more("Cost breakdown and over-cap risks", "why €15 is thin", cost_body)}
</div>'''

# ───────────────────────── 02 Routes ─────────────────────────
routes = [
    ("1", "DIY assembly (baseline)", "", "€0; own labour 20–30 h {est}", "parts 1–3 wk + 1 wk build", "High: wiring, PX4 tuning", "depends on your soldering/QC", "1", "POC yes · V1 doesn't scale",
     "Soldering and QC depend on you. No scale for V1. PX4 tuning takes your time.", "Parts shipped to NL. BOM €2,509 landed (cap €2,500)."),
    ("2", "ARF / PNP kit near spec", "", "+€0–300 {est}; saves 5–8 h {est}", "1–3 wk (EU/UK stock varies)", "Medium: add FC, Pi, LTE, payload", "good: factory-matched arms/props", "1", "POC maybe · MTOW mismatch",
     "Holybro X650 too small: MTOW 6.3 kg vs our 9.4–9.9 kg. Tarot X4 MTOW 8 kg. A kit still needs our own plates for a custom 22\" layout.",
     f'{a("Holybro X650", "https://holybro.com/products/x650-kits")} (ARF $899, frame $249) · {a("Unmanned Tech", "https://www.unmannedtechshop.co.uk/products/holybro-x650-v2-quadcopter-arf-drone-kit")} · {a("Tarot X4", "https://www.unmannedtechshop.co.uk/products/tarot-x4-heavy-lift-professional-uav-quadcopter-frame")} (GBP 274.89, sold out) · {a("Tarot X6 hexa", "https://www.flyingtech.co.uk/product/tarot-x6-960mm-carbon-fibre-foldable-hexacopter-frame")} (GBP 329.90 incl. VAT). Foxtech, CUAV: no EU prices {{unverified}}.'),
    ("3", "RTF industrial / delivery drone", "", "nothing found at €2.5–5k; €8k+ for real industrial {est}", "weeks", "Low", "good, but closed autopilot", "1", "No",
     "Closed autopilot. No custom 4G/MAVLink. Nothing found with 2 kg payload, open PX4 and 28 min.", "None found."),
    ("4", "Outsource plates + 3D prints", "poc", "+€50–250 at 1–3 {est}; −€30–80 at 10+ {est}", "1–3 wk", "Low–medium: DXF/CAD, tolerances", "better flatness/holes than hand-cut", "none to 1 plate set", "POC and V1",
     "Waterjet may chip walls under 3 mm. A frame change needs a re-test. Watch tolerances on the 20\" arm clamps.",
     f'{a("Refitech / Carbonwebshop", "https://www.carbonwebshop.com/waterjet-cutting-of-carbon-fiber-sheets")} (Waalwijk NL) · {a("Xometry Europe", "https://www.xometry.com/capabilities/sheet-cutting/carbon-fiber-laser-cutting/")} · {a("Hubs", "https://www.hubs.com/cnc-machining/netherlands/")} · {a("JLCCNC", "https://jlccnc.com/help/article/cnc-machining-ordering-guidelines")} (1–3 wk shipping + VAT/duty). Carbon at Hubs/Protolabs/JLCCNC/PCBWay {{unverified}}. Prints: Hubs, Xometry, JLC3D, local.'),
    ("5", "Contract assembly / integrator", "", "+€800–2,500 at 1–3 {est}; +€400–1,000 at 10+ {est}", "3–8 wk {est}", "Low for you; high spec/doc effort", "good if they accept our BOM; liability unclear", "often 5–10 or project fee", "V1 only · overkill for POC",
     "We still own airworthiness. Liability unclear. Small jobs may be refused.",
     f'{a("DRONExpert / Securo", "https://dronexpert.nl/en/newsite/custom/")} (Schagen; quote form, MOQ unstated) · {a("Avular", "https://www.therobotreport.com/avular-designs-custom-drones-3d-printing/")} (unlikely for small jobs {{unverified}}) · VDL (Born; likely too big) · {a("Neways", "https://www.nlr.org/?p=17143")} (EMS scale too high {{unverified}}) · {a("NL drone industry", "https://mtsprout.nl/groei/zo-bouwen-nederlandse-startups-aan-een-sterke-drone-industrie-voor-europa")}. No BE/DE firm found.'),
    ("6", "Hybrid: plates + harness/PDB", "v1", "+€150–500 at 1–3 {est}; ~break-even at 10+ {est}", "2–4 wk", "Medium", "best cost/quality balance; repeatable harness", "harness shops often 1–10", "Best V1 path · POC optional",
     "No named NL harness company verified. Needs a second supplier. Integration and tuning stay with us.",
     "Plates: as route 4. Harness/PDB: ask local NL/DE harness makers {unverified}. Spec: IPC/WHMA-A-620, J-STD-001 class 3 for the flight-critical harness."),
]
rt_rows = [(f'<b>{n}</b> {name} {tag(k) if k else ""}', cost, lead, eff, fit) for n, name, k, cost, lead, eff, rel, moq, fit, *_ in routes]
rt_table = table(["Route", "Cost vs €2,509", "Lead time", "Effort for us", "POC / V1 fit"], rt_rows, "routes")
rt_cards = "".join(more(f'<span class="mono dim">{n}</span> {name} {"{" + k + "}" if k else ""}', f"reliability: {rel} · MOQ {moq}",
                        f'<div class="grid2"><div><span class="label">Risks</span><p>{risk}</p></div><div><span class="label">Suppliers</span><p>{sup}</p></div></div>',
                        open_=bool(k), cls="rec" if k else "")
                   for n, name, k, cost, lead, eff, rel, moq, fit, risk, sup in routes)
routes_page = f'''<div class="page" data-page="routes" hidden>
{hero("02", "Routes · 6 ways from parts to a drone", "Route 4 is the cheap upgrade; route 6 scales.",
      "All euro deltas are estimates against the €2,509 baseline (N3c) {est}; no supplier quotes yet. Kits are too small for a 9.4–9.9 kg quad, and no ready-to-fly drone fits €2.5–5k.",
      "Outsourcing only the plates and prints (route 4) improves quality for +€50–250 per drone; a hybrid with an outsourced harness (route 6) is the V1 path.")}
{block("Compare the routes", "Cost, lead time, effort and fit.", f'<div class="card flush">{rt_table}</div>')}
{block("Risks and suppliers per route", "Open a route for details. The POC and V1 picks are open.", '<div class="stack">' + rt_cards + "</div>")}
</div>'''

# ───────────────────────── 03 Suppliers ─────────────────────────
methods = [
    ("Frame plates: waterjet carbon, quote in days", ["<b>Refitech / Carbonwebshop</b> (Waalwijk): 1–12 mm; quote 3–4 days, ~6 for complex parts.", "<b>Xometry Europe</b>: from 7 days; manual quote 24–48 h; lists carbon laser cutting.", "<b>Protolabs</b>: 1–4 days, up to 10 units; carbon {unverified}. Hubs: variable; carbon {unverified}.", "<b>JLCCNC / PCBWay</b>: cheap; 1–3 wk shipping + VAT/duty; carbon {unverified}.", "No prices published. Walls under 3 mm may chip."]),
    ("3D prints: any service, days not weeks", ["Nose bracket for the OV5647 camera.", "Hubs, Xometry, JLC3D or a local print service.", "€5–30 each {est}; 3–7 days {est}.", "Or print at Inventory Makerspace, PlugnMake or RDM."]),
    ("Harness and PDB: no verified NL supplier", ["Ask local NL/DE harness makers {unverified}; no price found.", "Harness shops often have MOQ 1–10.", "Spec IPC/WHMA-A-620 crimps; J-STD-001 class 2 minimum, class 3 for the flight-critical harness.", "Locking connectors; tug-test each one."]),
    ("Kits: nothing near spec fits the quad", ["Holybro X650: ARF $899, frame $249; MTOW 6.3 kg. Too small.", "Tarot X4: GBP 274.89, sold out; MTOW 8 kg. Still under.", "Tarot X6 hexa: GBP 329.90 incl. VAT, 2.0 kg. A V1 candidate.", "Foxtech Krane/D130, CUAV: no EU prices; request quotes.", "Kit lead time 1–3 wk; +€0–300 {est}."]),
]
easy = ["Pre-made power leads and a PDB, not hand-soldering.", "Kit all parts per drone in NL before shipping.", "A build checklist with torque marks.", "Build one reference drone first.", "Label every connector."]
suppliers = f'''<div class="page" data-page="methods" hidden>
{hero("03", "Suppliers · what to outsource", "Outsource plates and prints; the harness is still open.",
      "Frame plates add est. +€50–250 per drone at 1–3 units {est}; shops rarely publish prices. 3D prints are cheap and quick anywhere. No Dutch harness/PDB maker is verified yet.",
      "Ask Refitech and Xometry for a plate quote this week; print the camera bracket locally.")}
{block("By part", "Where each outsourced part comes from.", '<div class="grid2">' + "".join(card(h, ul(b)) for h, b in methods) + "</div>")}
{block("Make the build easy", "General practice, not from the sources " + tag("practice") + ".", '<div class="callout">' + ul(easy) + "</div>")}
</div>'''

# ───────────────────────── 04 Workshops ─────────────────────────
shops = [
    ("Campus Makerzone", "TU Delft", "€122 / mo", True, "250 m²: laser, manual + CNC mill (3-day course), welding, paint booth, soldering.", "€122/mo family (up to 3), €197/mo friends; intro course €90 ex VAT. Contact the manager; intro training mandatory. Carbon milling needs dust extraction {unverified}."),
    ("RDM Makerspace", "Rotterdam", "€129 / mo or €65 once", True, "3D print, CNC mill, PCB, laser, injection moulding, 3D scan.", "Open to all; ~15 km from Delft."),
    ("YES!Delft incubator", "Delft", "fees {unverified}", False, "Mentors, funding support, offices, makerspaces; no equity.", "Online form, info sessions. Min 2 co-founders, NL-based. Unlocks Makerzone + network."),
    ("Inventory Makerspace", "TU Delft", "students; materials", False, "Laser cutters, wood machines, 3D printers. No CNC.", "Walk in Mon–Fri 09:00–17:30. Good for cheap brackets."),
    ("DEMO support division", "TU Delft", "quote; price {unverified}", False, "3/5-axis CNC, wire EDM, waterjet, laser, 3D print. No composites/electronics listed.", "info-demo@tudelft.nl; startups \"where possible\". Machined metal parts only."),
    ("Faculty workshops (IWS 3mE, PMB IDE)", "TU Delft", "faculty users; cost {unverified}", False, "IWS: turning, milling, welding, sheet metal, laser, 3D print. PMB: prototype/model workshop.", "IWS for ME students, metal parts only; PMB access {unverified}."),
    ("Delft FabLabs (PlugnMake, Makerspace Delft)", "Delft", "price {unverified}", False, "3D printers, laser, vinyl, 3D scanner; prototyping tools.", "\"Affordable\"; price {unverified}."),
    ("D:DREAM Hall / Dream Teams", "TU Delft", "indirect", False, "Advice from student drone teams {unverified}.", "Dream Teams must be non-profit and student-led, so a startup likely doesn't qualify (page inference). Hall tours via the contact page."),
]
shops_html = '<div class="grid2">' + "".join(
    f'<div class="card{" rec" if rec else ""}"><div class="row"><h3>{n}</h3><span class="tag t-place">{p}</span></div><div class="price">{T(c)}</div>'
    f'<p><span class="label">Offers</span><br>{T(o)}</p><p class="sub"><span class="label">Access</span><br>{T(g)}</p></div>' for n, p, c, rec, o, g in shops) + "</div>"
workshops = f'''<div class="page" data-page="facilities" hidden>
{hero("04", "Workshops · Delft and Rotterdam", "Build at Makerzone or RDM.",
      "Eight places near Delft can cut, print or machine parts. Only bench tests and a short tethered hover happen in the workshop; there is no flight testing in NL.",
      "Makerzone (~€122/mo) or RDM (€65 once) to cut, print and assemble; a DEMO quote only for machined metal.")}
{kpis([("Best all-round", "Makerzone", "TU Delft · €122/mo", True), ("Cheapest one-off", "RDM", "€65 once · 15 km", False), ("Metal parts", "DEMO", "quote via info-demo@tudelft.nl", False), ("In the workshop", "Bench only", "plus a short tethered hover; no free flight in NL", False)])}
{block("Places", "Recommended places are highlighted.", shops_html)}
</div>'''

# ───────────────────────── 05 Testing ─────────────────────────
ladder = [("Bench, props off", "Motor order and direction; current vs clamp meter; RC and GCS failsafe; Remote ID on a phone; LTE round-trip; PX4 motor test."),
          ("Thermal + soak", "10 min full throttle and 10 min idle with ESC telemetry; Pi/4G/video soak 30 min in heat, then cut Pi power. <b>Pass:</b> no desyncs, temperatures in limits, PX4 keeps its mission."),
          ("Release", "10/10 drops at 0.2 and 2.5 kg; only the box leaves."),
          ("Camera", "Live picture over LTE, delay < 0.5 s, steady with motors on, no box in view."),
          ("Tethered hover 1–2 m", "No payload. Then free hover with an RC takeover drill and a payload ramp 0.5 → 2.5 kg (in Aruba). <b>Pass:</b> vibration in range, no compass/EKF warnings, motor order right.")]
ladder_html = '<ol class="ladder">' + "".join(f'<li><span class="step-no">{i+1}</span><div><h3>{h} {tag("proposed")}</h3><p class="sub">{T(b)}</p></div></li>' for i, (h, b) in enumerate(ladder)) + "</ol>"
risks = ["<b>No motor redundancy:</b> one motor/ESC failure is a full-energy crash, ~2,700 J from 60 m (MTOW 9.4–9.9 kg).",
         "<b>Flyingtech stock ambiguous:</b> release, Remote ID, Micro M10; the release is business orders only.",
         "<b>UK customs delays over Christmas</b> (Flyingtech, 3DXR UK parts).",
         "<b>Thrust at 20\" unverified:</b> no cheaper propulsion with ≥ 4.7 kg per motor found.",
         "<b>Few spares on the island.</b> Spares to bring {proposed}: props, motor, ESC, GPS, SD card, 4G stick.",
         "<b>No NL test flight;</b> solo build from an AI guide. No written freight quote; no RC receiver in the BOM.",
         "<b>Before routes over houses</b> (recommended, not decided): ≥ 20–30 flight hours / ≥ 100 flights over open land; cruise ≥ 60 m; abort rules on ESC telemetry, motor temperature, battery.",
         "<b>If a chute is added</b> (not decided): ≥ 20 ground ejections, one drop test, PX4 flight termination bench-tested without props, a separate 5 V BEC for the servo."]
metrics = [("MTBF", "No sourced figure. Goal: ≥ 20 h failure-free per unit before payload.", "{est}"),
           ("First-pass yield", "≥ 90% pass, no rework, after 3 builds. Log reworks.", "{est}"),
           ("Vibration", "< 30 m/s² good, 30–60 borderline, > 60 bad; clipping ~0.", "ArduPilot VIBE; PX4 rule of thumb"),
           ("Motor/ESC temp", "≥ 20 °C below the datasheet limit after 5–10 min hover.", "{est}"),
           ("Current / sag", "Flag > 0.3 V/cell sag, hover vs punch-out.", "{est}"),
           ("Battery IR", "Retire at +50% IR or > 80% capacity fade. Match the 2 × 6S packs.", "{est}"),
           ("ESC desync", "0 events; any desync is stop-and-fix.", "{est}"),
           ("Crimp pull test", "Sample-pull per the IPC/WHMA-A-620 force table.", "IPC"),
           ("Connectors", "Locking; tug-test each build; record pass/fail.", "{est}"),
           ("Fasteners", "Torque-mark, threadlocker, re-check after 5 flights.", "{est}"),
           ("GPS / compass", "Mag within ~25–35% of expected; no shift with throttle.", "{recall} {est}"),
           ("Link loss", "< 1 event per flight hour; failsafe RTL or land.", "{est}"),
           ("Hover throttle", "40–60% is healthy; higher means a mismatch.", "{est}"),
           ("Thrust margin", "Max thrust ≥ 2:1 vs MTOW.", "{est}")]
assembler = ul(["Lot and serial traceability: motors, ESCs, FC, batteries, harness.", "A signed test report per unit: continuity, insulation, power-on, spin direction, vibration log.",
                "Burn-in log.", "Torque-mark photos, as-built BOM, firmware/parameter file in version control.", "IPC class and inspector certification, if claimed."])
standards = table(["Standard", "Use"], [("IPC J-STD-001", "soldering: class 2 minimum, class 3 for the flight-critical harness"), ("IPC-A-610", "visual inspection"),
                                         ("IPC/WHMA-A-620", "harness, crimps, pull tests"), ("ISO 9001", "repeatable process"), ("AS9100", "bonus; overkill for the POC")])
outsrc = table(["", "DIY", "Kit", "Outsourced"], [("Workmanship", "depends on skill; no independent check", "pre-tested parts, fewer errors", "higher if IPC-trained; you audit"),
        ("Traceability", "you create it", "vendor-dependent", "can be contractual"), ("Vibration / tuning", "you own and learn it", "often tuned for the kit", "you still verify"),
        ("Cost / speed", "cheapest; slow first build", "mid", "highest cost and lead time; best repeatability at 5–20"),
        ("Failure learning", "fastest feedback", "moderate", "slower loop; blame-shifting risk")])
testing = f'''<div class="page" data-page="reliability" hidden>
{hero("05", "Testing · every unit, before it flies", "Test every unit before it flies; there is no motor redundancy.",
      "A quad has no spare motor: one motor or ESC failure means a crash. So every unit passes the same in-house quick tests on every route; real flight acceptance happens in Aruba. Pass criteria are first proposals {proposed}; one chat defines them, another is {unsure}.",
      "Five quick tests in the workshop (bench, thermal soak, release, camera, tethered hover), then 20–30 flight hours over open land before any route over houses.")}
{block("The test ladder", "In order. Each step must pass before the next.", ladder_html)}
{block("Open risks", "8 risks that testing alone does not close.", '<div class="callout warn">' + ul(risks) + "</div>")}
{more("Metrics and thresholds", "14 metrics", table(["Metric", "Threshold", "Basis"], metrics), open_=True)}
{more("What to demand from a contract assembler", "routes 5 and 6", '<div class="grid2"><div>' + assembler + "</div><div>" + standards + "</div></div>")}
{more("How outsourcing changes reliability", "DIY vs kit vs outsourced", outsrc)}
</div>'''

# ───────────────────────── 06 Sources ─────────────────────────
src_groups = SRC["groups"]
for g in src_groups:
    if g["h"] == "Current plan":
        g["extra"] = ["Team notes, 13 Dec 2026.", "Team chats, 13 Dec 2026 (3 summaries)."]
src_html = '<div class="grid2">' + "".join(
    card(f'{g["h"]} <span class="sub">· {len(g["links"])}</span>', '<ol class="src">' + "".join(f'<li>{a(html.escape(t), u)}</li>' for t, u in g["links"])
         + "".join(f'<li class="sub">{x}</li>' for x in g.get("extra", [])) + "</ol>") for g in src_groups) + "</div>"
sources = f'''<div class="page" data-page="sources" hidden>
{hero("06", "Sources · by tab", "Where the numbers come from.",
      "The Overview is derived from the other tabs. The PX4 flight-log page was not fetched {recall}. Tags: " + " ".join(tag(k) for k in ("est","proposed","unsure","conflict","unverified","recall")) + ".",
      "Every price, lead time and spec links to a shop, maker or official page; estimates and open points are tagged.")}
{src_html}
</div>'''

TABS = [("overview", "00", "Overview"), ("plan", "01", "Build plan"), ("routes", "02", "Routes"), ("methods", "03", "Suppliers"),
        ("facilities", "04", "Workshops"), ("reliability", "05", "Testing"), ("sources", "06", "Sources")]
tabs_html = "".join(f'<button class="tab" role="tab" data-tab="{k}" aria-selected="false"><b>{n}</b>{l}</button>' for k, n, l in TABS)

CSS = open(os.path.join(ROOT, "src/build/style.css"), encoding="utf-8").read()
JS = open(os.path.join(ROOT, "src/build/app.js"), encoding="utf-8").read()
VER = json.load(open(os.path.join(ROOT, "version.json"), encoding="utf-8"))
WHATS_NEW = [
    {"d": "13 Dec 2026", "h": "14:50", "t": "One Update for every section", "x": "Update checks the whole site and refreshes all sections at once; What's new moved into the Update panel; Home is now far right.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "14:40", "t": "Top bar: Home only", "x": "No Design research button in the top bar; go via Home so all tabs stay in view.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "14:00", "t": "Renamed Build & manufacturing, moved to /build/", "x": "Part of the new home page with two sections. Old /manufacturing/ links forward here.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "13:40", "t": "Redesign and tutorial", "x": "Same look as Design research: headline, answer in one line, key numbers, tables and folds. 14-step tutorial.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "12:50", "t": "Build routes research", "x": "Six build routes, suppliers, workshops near Delft, the 13-step build and a test ladder.", "tab": "routes"},
]
JS = ("const BUILD = " + json.dumps({"version": VER["version"], "built": VER["built"]}) + ";\nconst WHATS_NEW = " + json.dumps(WHATS_NEW, ensure_ascii=False) + ";\n"
      + JS + "\n" + open(os.path.join(ROOT, "src/build/update.js"), encoding="utf-8").read()).replace("</", "<\\/")

page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Cascabel · Build &amp; manufacturing — parts to a flying Santanero Uno</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>{CSS}</style></head><body>
<header class="nav"><div class="nav-in">
  <a class="brand" href="{HOME}" title="Cascabel home"><span class="bt">Cascabel<span class="bs"> · Build &amp; manufacturing</span></span></a>
  <nav class="tabs" role="tablist" aria-label="Sections">{tabs_html}</nav>
  <div class="nav-tools"><span class="up-wrap"><button class="btn ico up-btn" id="upBtn" aria-label="Update" type="button" aria-expanded="false" aria-controls="upPanel" title="Check for a newer version of every section, and see what's new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9"/><path d="M12 12v8"/><path d="m9 15 3-3 3 3"/></svg><i class="up-dot" id="upDot" hidden></i></button><div class="up-panel" id="upPanel" role="dialog" aria-label="Site updates" hidden></div><div class="up-panel wn-panel" id="wnPanel" role="dialog" aria-label="Recent changes" hidden></div></span><button class="btn" id="tourBtn" type="button">Tutorial</button><a class="btn ico primary" href="{HOME}" title="Cascabel home" aria-label="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg></a></div>
</div></header>
<main>
{overview}{plan}{routes_page}{suppliers}{workshops}{testing}{sources}
</main>
<footer><a href="{HOME}">Cascabel home</a> · sister section: <a href="{MAIN}">Design research</a> (island market to drone design) · research of 13 Dec 2026, estimates tagged · version {VER["version"]}.</footer>
<script>{JS}</script>
</body></html>'''
open(os.path.join(ROOT, "build/index.html"), "w", encoding="utf-8").write(page)
print("wrote build/index.html", len(page.encode()))
