#!/usr/bin/env python3
"""Builds the home page (index.html at the repo root): Cascabel · Home, with one
button per section. Same design system as both sections. Run: python3 src/home/build.py"""
import os, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOME = "https://cwalle123.github.io/cascabel-research-site/"
VER = json.load(open(os.path.join(ROOT, "version.json"), encoding="utf-8"))
TOURJS = open(os.path.join(ROOT, "src/home/tour.js"), encoding="utf-8").read().replace("</", "<\\/")
UPJS = open(os.path.join(ROOT, "src/build/update.js"), encoding="utf-8").read().replace("</", "<\\/")
CSS = open(os.path.join(ROOT, "src/build/style.css"), encoding="utf-8").read()

sections = [
    ("01", "design/", "Design research", "Market → drone design",
     "Which drone to fly, under the €2,500 cap.",
     ["Island market and requirements", "24,476 concepts compared", "POC pick and V1 top 3"],
     [("€2,631", "Santanero Uno"), ("95.2%", "orders ≤ 2 kg")]),
    ("02", "build/", "Build &amp; manufacturing", "Parts → flying drone",
     "Everything to buy, build, test and send Santanero Uno.",
     ["Shopping list with links", "Drawings and 14 build steps", "Landing pad, tests, shipping"],
     [("42 h", "first build"), ("4", "order rounds")]),
    ("03", "garage/", "Drone garage", "Swap parts in 3D",
     "Try your own build: cost, timeline, risks.",
     ["Swap any part in 3D", "Live cost and timeline", "Presets up to full autonomy"],
     [("15", "part slots"), ("3", "frames")]),
]
cards = "".join(f'''<a class="card route" href="{path if path.startswith('http') else HOME+path}">
  <div class="row"><span class="step-no">{no}</span><span class="label">{route}</span></div>
  <h2>{name}</h2><p class="sub big">{what}</p>
  <ul class="tidy">{"".join(f"<li>{x}</li>" for x in items)}</ul>
  <div class="mini">{"".join(f"<div><b>{v}</b><span>{l}</span></div>" for v, l in nums)}</div>
  <span class="btn primary go">Open {name} &rarr;</span></a>''' for no, path, name, route, what, items, nums in sections)

chain = [("design", "Island market"), ("design", "Requirements"), ("design", "Concepts"), ("design", "POC pick"),
         ("build", "Build route"), ("build", "Build + bench tests"), ("build", "First flights in Aruba")]
chain_html = '<ol class="chain">' + "".join(f'<li class="{s}"><span class="label">{"Design research" if s == "design" else "Build &amp; manufacturing"}</span><b>{h}</b></li>' for s, h in chain) + "</ol>"

WN = [
    {"d": "23 Dec 2026", "h": "20:20", "s": "Whole site", "t": "New POC: Santanero Uno, capsule version", "x": "The floor of the capsule rolls open at the customer. Build & manufacturing is new: shopping list, drawings, steps, landing pad, tests. The garage shows the drone on its pad with the real parts.", "url": "build/"},
    {"d": "17 Dec 2026", "h": "23:55", "s": "Design research", "t": "Rev E parts added: Santanero Uno €9 over the cap", "x": "Landing cups, 2S backup pack + ideal diode, XT90-S + socket plate are now in the N3c parts list: €2,509 landed, 26.2 min, 6.0 km with 2 kg. Assembly guide landing-gear and battery steps follow rev E; the garage shows the rev E box latch, battery cassette and POC tags.", "url": "design/"},
    {"d": "17 Dec 2026", "h": "22:45", "s": "Whole site", "t": "New POC: Santanero Uno is the 22″ N3c", "x": "MN501-S + MF2211, XRotor 40A, DIY release, dock rev E layout: €2,478 landed, 26.4 min, 6.1 km in 8 m/s wind with 2 kg.", "url": "garage/"},
    {"d": "13 Dec 2026", "h": "15:00", "s": "Home", "t": "Home tutorial", "x": "A short 5-step tutorial on Home: the two routes, how they connect, Update.", "url": ""},
    {"d": "13 Dec 2026", "h": "14:55", "s": "Home", "t": "Update button on Home; latest updates folded", "x": "Home has the same Update panel as both sections. Latest updates is a closed fold.", "url": ""},
    {"d": "14 Dec 2026", "h": "00:20", "s": "Drone garage", "t": "New section: Drone garage", "x": "Swap Santanero Uno parts in 3D (battery swap, docks, cameras, autonomy) and see cost, timeline and risks live.", "url": "garage/"},
    {"d": "13 Dec 2026", "h": "14:50", "s": "Whole site", "t": "One Update for every section", "x": "Update refreshes Home, Design research and Build & manufacturing at once; What's new sits inside the Update panel.", "url": ""},
    {"d": "13 Dec 2026", "h": "14:00", "s": "Whole site", "t": "Site split: Home + two sections", "x": "Design research at /design/, Build & manufacturing at /build/. Old links forward.", "url": ""},
    {"d": "13 Dec 2026", "h": "13:40", "s": "Build & manufacturing", "t": "Build routes redesign and tutorial", "x": "Six build routes, suppliers, workshops, 13-step build, test ladder.", "url": "build/"},
    {"d": "13 Dec 2026", "h": "14:00", "s": "Design research", "t": "Camera moved ahead of the box; cheaper-parts check", "x": "Santanero Uno camera view clear; ~€22 firm savings.", "url": "design/#poc"},
    {"d": "12 Dec 2026", "h": "23:50", "s": "Design research", "t": "Santanero Uno gets a live camera", "x": "OV5647 on the Pi, video over 4G; €2,485 landed.", "url": "design/#poc"},
    {"d": "12 Dec 2026", "h": "16:12", "s": "Design research", "t": "Alternatives tab", "x": "Semi- and fully autonomous POC variants.", "url": "design/#alternatives"},
]
news = [("23 Dec", "build/", "New POC: Santanero Uno, capsule version", "Stands on its own capsule and sets the order down by itself: 8.96 kg, 7.0 km, €2,547. Shopping list, drawings, build steps and landing pad are ready"), ("17 Dec", "garage/", "New POC: Santanero Uno N3c", "Quad 22″ T-Motor MN501-S + MF2211, XRotor 40A, DIY release, 2 gear-leg down cameras, dock rev E layout: 26.4 min, 6.1 km in 8 m/s wind with 2 kg, €2,478 landed"), ("15 Dec", "https://claude.ai/artifact/YRm86naUxhx7H1GUP88Agc", "Site Planner", "New private section: Aruba pharmacies in 3D, dock spots and full delivery missions"), ("14 Dec", "garage/", "Drone garage", "New section: build your own Santanero Uno in 3D, with cost, timeline and risks"), ("13 Dec", "build/", "Build &amp; manufacturing", "New section: build routes, suppliers, workshops, test ladder, with its own tutorial"),
        ("13 Dec", "design/#poc", "Design research", "Camera moved ahead of the box; cheaper-parts check"),
        ("12 Dec", "design/#poc", "Design research", "Santanero Uno gets a live camera over 4G (€2,485 landed)"),
        ("12 Dec", "design/#alternatives", "Design research", "Alternatives tab: semi- and fully autonomous POC variants")]
news_html = '<ol class="todo news">' + "".join(f'<li><span><span class="mono dim">{d}</span> · <a href="{u if u.startswith('http') else HOME+u}">{s}</a> — {t}</span></li>' for d, u, s, t in news) + "</ol>"

EXTRA = """.grid4{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:stretch}
@media (max-width:980px){.grid4{grid-template-columns:1fr}}
@media (max-width:620px){.grid4{grid-template-columns:1fr}}
.grid4 .card{padding:18px;gap:8px}.grid4 .card.route h2{font-size:clamp(20px,1.7vw,24px);line-height:1.15;margin:2px 0 0}.grid4 .go{align-self:stretch}
.grid4 .card .sub.big{font-size:14.5px;min-height:2.6em}.grid4 .card ul.tidy{font-size:14px;margin:2px 0;flex:1}
.grid4 .mini{display:grid;grid-template-columns:1fr 1fr;gap:8px}.grid4 .mini b{font-size:18px}
.grid4 .go{margin-top:auto;text-align:center}
.side-research{margin:6px 0 0}

a.card.route{color:var(--ink);text-decoration:none;gap:14px;padding:26px;transition:border-color .15s,transform .15s}
a.card.route:hover{border-color:color-mix(in oklab,var(--accent) 60%,var(--line));transform:translateY(-2px)}
a.card.route:hover .go{background:var(--accent);color:var(--on-accent)}
a.card.route h2{font-size:clamp(26px,2.6vw,34px)}
a.card.route .label{color:var(--accent)}
.sub.big{font-size:15.5px;line-height:1.5}
.go{align-self:flex-start;margin-top:4px;padding:9px 14px;font-size:14px}
.mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--r);overflow:hidden}
.mini div{background:var(--raised);padding:10px 12px;display:flex;flex-direction:column;gap:3px;min-width:0}
.mini b{font:500 18px var(--mono);white-space:nowrap}
.mini span{font-size:11.5px;color:var(--muted)}
ol.chain{list-style:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
ol.chain li{background:var(--surface);border:1px solid var(--line);border-top:2px solid var(--accent);border-radius:var(--r);padding:10px 12px;display:flex;flex-direction:column;gap:4px}
ol.chain li.build{border-top-color:var(--heavy)}
ol.chain li.build .label{color:var(--heavy)}
ol.chain li .label{color:var(--accent);font-size:9.5px}
ol.chain b{font:600 14.5px var(--display)}
ol.news a{text-decoration:none}
.grid2{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:1100px){.grid2{grid-template-columns:1fr}}
@media (max-width:1000px){ol.chain{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:720px){a.card.route{padding:18px}}
"""

# Old links to the root (#poc, #alternatives …) belonged to the research site: forward them.
JS = """{const t=['overview','market','requirements','concepts','sensitivity','poc','alternatives','v1','whatsnew'];
const h=location.hash.slice(1).split(/[?&]/)[0];
if(h&&(t.includes(h)||/^(p|m|r|c|s|a|v)-/.test(h)))location.replace('design/'+location.hash);}
{const V=__VER__,H="https://cwalle123.github.io/cascabel-research-site/";
const fresh=v=>document.querySelectorAll('a[href^="'+H+'"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set("v",v);a.href=u.href;});
const go=async()=>{try{const r=await fetch(H+"version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const R=await r.json();
 if(!R.version)return;fresh(R.version);
 if(R.version!==V.version&&R.built>V.built&&new URLSearchParams(location.search).get("v")!==R.version&&/github\\.io$/.test(location.hostname))
  location.replace(location.pathname+"?v="+encodeURIComponent(R.version)+location.hash);}catch(e){}};
addEventListener("DOMContentLoaded",()=>{fresh(V.version);go();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")go();});}"""
JS = JS.replace("__VER__", json.dumps({"version": VER["version"], "built": VER["built"]}))

page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Cascabel · Home — drone design and build</title>
<script>{JS}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>{CSS}{EXTRA}</style></head><body>
<header class="nav"><div class="nav-in">
  <a class="brand" href="{HOME}">Cascabel · Home</a>
  <div class="nav-tools"><span class="up-wrap"><button class="btn up-btn" id="upBtn" type="button" aria-expanded="false" aria-controls="upPanel" title="Check for a newer version of every section, and see what's new">Update<i class="up-dot" id="upDot" hidden></i></button><div class="up-panel" id="upPanel" role="dialog" aria-label="Site updates" hidden></div><div class="up-panel wn-panel" id="wnPanel" role="dialog" aria-label="Recent changes" hidden></div></span><button class="btn" id="tourBtn" type="button">Tutorial</button><a class="btn" href="{HOME}design/">Design research</a><a class="btn" href="{HOME}build/">Build &amp; manufacturing</a><a class="btn" href="{HOME}garage/">Drone garage</a></div>
</div></header>
<main><div class="page">
<div class="hero"><div>
  <div class="kicker"><span class="step-no">00</span><span class="label">Home · Santanero Uno · 23 Dec 2026</span></div>
  <h1>Cascabel drone: from research to first flight</h1>
  <p class="lede">Everything behind Cascabel's delivery drone for Aruba, Curaçao and Bonaire, in three sections: from island market data to a drone design, from a box of parts to a flying drone, a 3D garage to try your own build, and a site planner for real pharmacies and delivery missions.</p></div>
  <div class="callout"><b>Answer in one line.</b> The POC is <b>Santanero Uno</b> (1.20 m, stands on its own capsule, sets the order down by itself; 2 kg of goods, 9.2 km radius in 29 km/h (8 m/s) wind, €2,631 delivered on Aruba, €131 over the limit; the battery still has to be tested). <b>Design research</b> explains why this drone; <b>Build &amp; manufacturing</b> explains how it gets built and tested; the <b>Drone garage</b> lets you try other parts.</div>
</div>
<section class="block"><div class="bh"><h2>Choose a section</h2><p>Each section has its own tabs and tutorial.</p></div>
<div class="grid4">{cards}</div></section>
<section class="block"><div class="bh"><h2>How they connect</h2><p>Design research ends with the POC pick; Build &amp; manufacturing picks up from there.</p></div>{chain_html}</section>
<p class="sub side-research">Side research: <a href="{HOME}garage/docks/">Dock Lab</a> · 85 animated dock concepts, scoped for V1. The best six feed the garage's Dock slot.</p>
<details class="more"><summary>Latest updates<span class="hint">{len(news)} changes · newest first</span></summary><div class="in">{news_html}<p class="sub">Full list: Update → What's new, here or in each section.</p></div></details>
</div></main>
<script>const BUILD = {json.dumps({"version": VER["version"], "built": VER["built"]})};
window.UP_PATH = "";
const WHATS_NEW = {json.dumps(WN, ensure_ascii=False)};
{UPJS}
{TOURJS}</script>
<footer>Cascabel · drone delivery on the ABC islands · version {VER["version"]} · <a href="https://github.com/cwalle123/cascabel-research-site">GitHub</a></footer>
</body></html>'''
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(page)
print("wrote index.html", len(page.encode()))
