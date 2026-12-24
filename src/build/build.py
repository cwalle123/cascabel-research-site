#!/usr/bin/env python3
"""Builds build/index.html — Build & manufacturing: from parts to a flying Santanero Uno.
Same design system as the main research site. Run: python3 src/build/build.py (writes build/index.html)"""
import json, html, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOME = "https://cwalle123.github.io/cascabel-research-site/"
MAIN = HOME + "design/"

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

# ── all content comes from src/poc/plan.py + src/poc/parts.json (Santanero Uno, capsule version, 23 Dec 2026)
import sys
sys.path.insert(0, os.path.join(ROOT, "src/poc")); sys.dont_write_bytecode = True
import plan as P
eur = lambda v: "€" + f"{v:,.0f}"
def fig(n, alt): return f'<figure class="card fig"><img src="img/{n}.jpg" alt="{alt}" loading="lazy"><figcaption class="sub">{alt}</figcaption></figure>'
def tick(k, label): return f'<label class="tick"><input type="checkbox" data-tick="{k}">{label}</label>'
def files(f): return " ".join(f'<a href="files/{x}" download>{x.split("_x")[0].rsplit(".",1)[0].replace("_"," ")}</a>' for x in f.split()) or ""

overview = f'''<div class="page" data-page="overview">
{hero("00", "Santanero Uno · capsule version · 24 Dec 2026", "Everything to buy, build and fly the POC.",
      "Santanero Uno stands on its own capsule. At the customer the floor of the capsule rolls open, the order stands on the ground and the drone flies home with the capsule. Order the parts in four rounds, build it in Delft in about a week, test it, and send it to Aruba.",
      f"{eur(P.TOTAL)} delivered on Aruba, {eur(P.TOTAL-2500)} over the limit; the battery's freight is the biggest guess. Order the first round today.")}
{kpis([(a, b, c, a == "Radius") for a, b, c in P.SPECS])}
{block("What it looks like", "Drawn from the CAD, bought parts at their real size.", '<div class="figs">' + fig("drone", "Ready to fly") + fig("exploded", "The main parts, pulled apart") + fig("floor", "The floor rolls up inside the side walls; left half open, right open") + fig("pad", "On its landing pad") + "</div>")}
{block("Price on Aruba", "Drone only. The pad and the running kit are on their own tabs.", '<div class="card">' + table(["What", "Euro €"], [(a, eur(b)) for a, b in P.COST] + [("<b>Total</b>", f"<b>{eur(P.TOTAL)}</b>")]) + '<p class="sub note">Battery freight €200 gives €2,320; €400 gives €2,560. Everything on this page is calculated; nothing is built yet.</p></div>')}
{block("Planning", "Counted from today. CJ is away from 25 December to 8 January.", '<div class="card">' + table(["When", "What", "Who"], P.DATES) + "</div>")}
{block("The whole plan in one document", "Private to CJ until he shares it.", f'<p><a class="btn primary" href="https://claude.ai/artifact/Nk66tA4WJv4TBpbmbu9j3m">From buying to flying on Aruba</a></p>')}
{block("Still open", "Answer these before the money is gone.", ul(P.OPEN))}
</div>'''

def line(i, l):
    n, shop, eu, _, kind, url, note = l; nm = a(n, url) if url else n
    return f'<tr><td>{tick("p%d" % i, "")}</td><td>{nm}<br><span class="sub">{note}</span></td><td>{P.SHOP[shop]}</td><td class="r">{"about " if kind == "guess" else ""}€{eu:,.2f}</td></tr>'
rounds = ""
L = P.J["lines"]
for t, why, shops in P.G:
    x = [(i, l) for s in shops for i, l in enumerate(L) if l[1] == s]
    rounds += block(t, why, f'<div class="card"><div class="scroll"><table><thead><tr><th></th><th>Part</th><th>Shop</th><th class=r>With tax</th></tr></thead><tbody>{"".join(line(i, l) for i, l in x)}<tr><td></td><td><b>Together</b></td><td></td><td class="r"><b>€{sum(l[2] for _, l in x):,.2f}</b></td></tr></tbody></table></div></div>')
buy = f'''<div class="page" data-page="buy" hidden>
{hero("01", "Shopping list", "25 lines, four order rounds.", "Tick what you ordered; the ticks stay on this device. Prices were read on 23 December 2026 unless the line says about.", "At T-Motor choose <b>A6-M KV280+6S FOC 40A+MF23P-M</b>, $122.90. The $99.90 choice has no propeller.")}
{rounds}
{block("Battery: ask before you order", "The one part that can still change.", '<div class="grid3">' + card("Our choice", a("Xingto 6S 36 Ah at UAVMODEL", "https://www.uavmodel.com/products/xingto-solid-state-drone-battery-6s-330wh-kg") + "<br>$398, choose ZXGT001-6S36AH. 799 Wh, 108 A, 2.70 kg by the shop. <b>Upgrade:</b> the 40 Ah ($442) fits the same holder: €49 more delivered, 9.2 km instead of 8.3. Ask for a 120 A anti-spark plug, the UN38.3 papers, the balance plug, and a price to Delft and to Aruba.") + card("Test one first", "We found no independent test of this battery. Our advice: one to Delft, 108 A for 60 seconds at half charge. If it fails: ask Grepow for its 33 Ah, or test the Foxtech 30 Ah.") + card("For tests in the Netherlands", a("2 × CNHL 6S 12 Ah, EU stock", "https://chinahobbyline.com/collections/eu-warehouse-products") + "<br>About €187. The flight battery goes straight to Aruba.") + "</div>")}
{block("Running kit", "Not part of the €2,500. You need it to operate.", '<div class="card">' + table(["What", "Euro €"], [(a(n, l) if l.startswith("http") else n, eur(p)) for n, p, w, l in P.KIT]) + "</div>")}
</div>'''

make = f'''<div class="page" data-page="make" hidden>
{hero("02", "Home-made parts", "Saw, laser, print. Two days in Delft.", "Aluminium from the DIY shop is sawn by hand. Wood is cut on the laser and small parts are printed at the Makerlab of TU Delft (€25 for a month). A print shop cuts the blue walls.", "Download the drawings, cut one test slat first, then the rest.")}
{block("Files", "Cut files are in millimetres, 1 to 1.", f'<p><a class="btn primary" href="files/all_drawings.zip" download>All drawings</a> <a class="btn" href="files/whole_drone_step.zip" download>Whole drone, STEP</a> <a class="btn" href="files/marker_600mm.svg" download>Landing marker</a></p>')}
{block("The parts", "", '<div class="card">' + table(["Part", "From", "Size", "How", "File"], [(p, m, d, h, files(f)) for p, m, d, h, f in P.MADE]) + "</div>")}
{block("Where", "", '<div class="grid3">' + card("Makerlab TU Delft", a("Laser cutter and 3D printer", "https://www.tudelft.nl/en/tu-delft-science-centre/make/makerlab") + "<br>€25 with introduction, 30 days. Check the holiday opening hours.") + card("Backup for the laser", a("Snijlab, Rotterdam", "https://www.snijlab.nl") + "<br>Upload the file, next day.") + card("Blue walls", a("Window2Print", "https://window2print.nl/kanaalplaat-polyprop-3-mm.html") + "<br>Printed twin-wall plastic, about 0.7 m², ready in 2 working days.") + "</div>")}
</div>'''

build_ = f'''<div class="page" data-page="plan" hidden>
{hero("03", "Assembly", f"{len(P.STEPS)} steps, about {sum(s[1] for s in P.STEPS):.0f} hours.", "Do them in this order. Each step ends with a check; go on only when it passes.", "Propellers go on last, and the battery plug always goes in last and comes out first.")}
<div class="figs">{fig("exploded", "Main parts")}{fig("top", "Where everything sits on the deck, front at the top")}</div>
{block("Steps", "Tick what is done.", '<ol class="ladder">' + "".join(f'<li><h3>{tick("s%d" % i, f"{i}. {n}")} <span class="sub">{h:g} h</span></h3><p>{t}</p><p class="sub"><b>Good when:</b> {g}</p></li>' for i, (n, h, t, g) in enumerate(P.STEPS, 1)) + "</ol>")}
{block("Wiring in short", "", ul(["Battery → anti-spark plug for 120 A → power board (10 AWG) → four motor units (their own 16 AWG wires, made longer at the front).", "Power board 5 V → flight controller, GPS, receiver, height sensor. Its own 5 V supply → small computer and 4G stick.", "Battery → 6 V supply → safety switches → two servos. They have power when the feet stand on the ground <b>or</b> when the floor is not shut. So in flight a shut floor has no power and cannot open, but an open floor can still close after take-off.", "Flight controller → motor signals 1 to 4, servo signals 5 and 6, lamp and siren through small switches (MOSFETs).", "Door, floor and feet switches → flight controller. One of them open: the propellers do not start."]))}
</div>'''

dock = f'''<div class="page" data-page="dock" hidden>
{hero("04", "Landing pad", "One flat board of 1.22 × 1.22 m with a marker.", "The POC has no dock. The drone lands on the pad with its nose to the front, and an employee swaps the battery and puts the order in the capsule by hand.", "Half a sheet of plywood and paint, about €50 on Aruba. Any flat, hard ground with the marker on it works too.")}
<div class="figs">{fig("pad", "The drone on its pad, front door open")}</div>
{block("What the employee does", "About two minutes per flight.", ul(["Drone lands, propellers stop. <b>Plug out first.</b>", "Two straps open, empty battery out, charged battery in from above, straps shut.", "Front door down, order in, door shut until it clicks. The app shows that door and floor are shut.", "<b>Plug in last</b>, step back, press go in the app. Lamp and siren for 6 seconds, then it leaves.", "Take the empty battery inside and charge it there."]))}
{block("Make it", "", ul(["Let a shop saw a plywood sheet in half. Round the corners, paint it white twice.", f'Put the <a href="files/marker_600mm.svg" download>marker</a> in the middle: 600 mm black square with a white edge of 100 mm. Print it on a sticker or paint it.', "Lay it on flat ground, 1.7 m free all around, open sky above. Screw or weigh it down if it moves in the wind."]))}
{block("Buy on Aruba", "Guessed prices.", '<div class="card">' + table(["What", "Euro €"], [(x, "about " + eur(y)) for x, y in P.PAD_BUY]) + "</div>")}
{block("Charging inside", "", ul(["The battery can't go straight into the wall: it needs its own charger, the HOTA S6 Ultra. It fills two batteries at once.", "It needs a lead from the charger's XT60 plug to the battery's own plug. Aruba has US-type sockets, so check that a wall lead with the right plug is included.", "On a cement board, away from things that burn, with a smoke alarm above it and sand next to it.", "Only when someone is there, below 40 °C, and never a battery that is still warm."]))}
</div>'''

testing = f'''<div class="page" data-page="testing" hidden>
{hero("05", "Tests", "Nine steps from the bench to a full delivery.", "Never skip one. A failed test means: fix it and start that step again.", "Tests 1, 2 and 4 without propellers, 5 to 7 in the Netherlands, 3, 8 and 9 on Aruba.")}
{block("Test ladder", "", '<div class="card">' + table(["", "Step", "Do this", "Good when"], [(tick("t" + n, n), f"<b>{t}</b>", d, g) for n, t, d, g in P.TESTS]) + "</div>")}
{block("Rules while testing", "", ul(["Nobody within 10 m while the propellers turn; the pilot always has the radio in hand.", "Plug out before a hand goes between the propellers.", "In the Netherlands: register as operator, get the A1/A3 certificate, and fly far from people and houses. On Aruba: only with DCA permission.", "Dry weather only. The boards on the deck are not covered."]))}
</div>'''

ship = f'''<div class="page" data-page="ship" hidden>
{hero("06", "To Aruba", "Drone by parcel, battery on its own.", "The drone flies in the Netherlands first. Then it comes apart into one box. The flight battery never enters the Netherlands: it goes from the shop straight to Aruba.", "Take off the propellers and motor units, loosen the four clamps, pack. Putting it back takes about two hours.")}
{block("Packing", "One box of at most 100 × 50 × 50 cm.", ul(["Capsule stays whole. Rails, cross tubes and the four motor units lie next to it.", "Mark every wire and every clamp left, right, front, rear.", "Take the propellers off and wrap the blades flat.", "No battery in the box, also no small one. Write that on the customs form.", "Add a list with prices: customs asks for it."]))}
{block("Choose the speed", "", '<div class="grid3">' + card("Normal parcel", "€97, two to three weeks. In the price.") + card("Express courier", "About €250, three to seven working days.") + card("Someone flying", "Fits in a suitcase of 100 × 50 × 50 cm at most; cheapest and fastest. Without the battery.") + "</div>")}
{block("On Aruba", "", ul(["Pick up the battery, weigh it, charge it once while you watch.", "Lay the pad and put the drone together.", "Repeat tests 2 to 7, then 8 and 9.", "Then the first pilot delivery."]))}
</div>'''
TABS = [("overview", "00", "Overview"), ("buy", "01", "Buy"), ("make", "02", "Make"), ("plan", "03", "Assemble"), ("dock", "04", "Pad"), ("testing", "05", "Test"), ("ship", "06", "Ship")]
tabs_html = "".join(f'<button class="tab" role="tab" data-tab="{k}" aria-selected="false"><b>{n}</b>{l}</button>' for k, n, l in TABS)

EXTRA = """.figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}.fig{margin:0;padding:0;overflow:hidden}.fig img{width:100%;display:block;background:#f2f6ff}.fig figcaption{padding:10px 14px}.tick{display:inline-flex;gap:8px;align-items:center;cursor:pointer}.tick input{width:18px;height:18px;accent-color:var(--accent)}tr:has(.tick input:checked){opacity:.55}ol.ladder li:has(.tick input:checked){opacity:.6}"""
CSS = open(os.path.join(ROOT, "src/build/style.css"), encoding="utf-8").read()
JS = open(os.path.join(ROOT, "src/build/app.js"), encoding="utf-8").read()
VER = json.load(open(os.path.join(ROOT, "version.json"), encoding="utf-8"))
WHATS_NEW = [
    {"d": "24 Dec 2026", "h": "20:30", "t": "The 36 Ah battery", "x": "Uno now has the Xingto 36 Ah: €2,512 on Aruba, radius 8.3 km, 37 minutes hover. The 40 Ah fits the same holder and is the upgrade: €49 more, 9.2 km.", "tab": "buy"},
    {"d": "24 Dec 2026", "h": "17:40", "t": "It lands by its camera", "x": "A wide camera now sits low behind the capsule and steers the landing: half within 0.18 m of the chosen spot instead of 1.5 m, calculated. It also moves aside for trees. €2,561."},
    {"d": "24 Dec 2026", "h": "15:30", "t": "New battery: Xingto 40 Ah", "x": "A third more energy for a little less money: radius 9.3 km, 41 minutes hover, €2,537. These are the shop's figures; our advice is to test one battery first. The 3D model and drawings show its real size.", "tab": "buy"},
    {"d": "23 Dec 2026", "h": "20:00", "t": "New page for the capsule version", "x": "Santanero Uno is now the capsule drone. This page has the shopping list with links, the drawings, 14 assembly steps, the landing pad, the tests and the shipping plan.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "14:50", "t": "One Update for every section", "x": "Update checks the whole site and refreshes all sections at once; What's new moved into the Update panel; Home is now far right.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "14:40", "t": "Top bar: Home only", "x": "No Design research button in the top bar; go via Home so all tabs stay in view.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "14:00", "t": "Renamed Build & manufacturing, moved to /build/", "x": "Part of the new home page with two sections. Old /manufacturing/ links forward here.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "13:40", "t": "Redesign and tutorial", "x": "Same look as Design research: headline, answer in one line, key numbers, tables and folds. 14-step tutorial.", "tab": "overview"},
    {"d": "13 Dec 2026", "h": "12:50", "t": "Build routes research", "x": "Six build routes, suppliers, workshops near Delft, the 13-step build and a test ladder.", "tab": "overview"},
]
JS = ("const BUILD = " + json.dumps({"version": VER["version"], "built": VER["built"]}) + ";\nconst WHATS_NEW = " + json.dumps(WHATS_NEW, ensure_ascii=False) + ";\n"
      + JS + "\n" + open(os.path.join(ROOT, "src/build/update.js"), encoding="utf-8").read()).replace("</", "<\\/")

page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Cascabel · Build &amp; manufacturing — parts to a flying Santanero Uno</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>{CSS}{EXTRA}</style></head><body>
<header class="nav"><div class="nav-in">
  <a class="brand" href="{HOME}" title="Cascabel home"><span class="bt">Cascabel<span class="bs"> · Build &amp; manufacturing</span></span></a>
  <nav class="tabs" role="tablist" aria-label="Sections">{tabs_html}</nav>
  <div class="nav-tools"><span class="up-wrap"><button class="btn ico up-btn" id="upBtn" aria-label="Update" type="button" aria-expanded="false" aria-controls="upPanel" title="Check for a newer version of every section, and see what's new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9"/><path d="M12 12v8"/><path d="m9 15 3-3 3 3"/></svg><i class="up-dot" id="upDot" hidden></i></button><div class="up-panel" id="upPanel" role="dialog" aria-label="Site updates" hidden></div><div class="up-panel wn-panel" id="wnPanel" role="dialog" aria-label="Recent changes" hidden></div></span><button class="btn" id="tourBtn" type="button">Tutorial</button><a class="btn ico primary" href="{HOME}" title="Cascabel home" aria-label="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg></a></div>
</div></header>
<main>
{overview}{buy}{make}{build_}{dock}{testing}{ship}
</main>
<footer><a href="{HOME}">Cascabel home</a> · sister section: <a href="{MAIN}">Design research</a> (island market to drone design) · 23 Dec 2026, all numbers calculated · version {VER["version"]}.</footer>
<script>{JS}</script>
</body></html>'''
open(os.path.join(ROOT, "build/index.html"), "w", encoding="utf-8").write(page)
print("wrote build/index.html", len(page.encode()))
