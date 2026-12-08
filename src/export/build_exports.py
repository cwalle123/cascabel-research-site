# Build-time exports: Word (.docx) + PDF parts/build pack for P2, P1, V1-1..3, from the same data as the site.
# Cached on the hash of the site data; writes export/out/exports.json (base64) for build_site.py to embed.
import json, hashlib, subprocess, base64, os, sys, datetime
sys.path.insert(0, "/home/claude/site/export")
SRC = "/home/claude/site/r2/site_r2.json"; HERE = "/home/claude/site/export"; OUT = HERE + "/out"
raw = open(SRC, "rb").read() + open(HERE + "/render.py", "rb").read() + open(HERE + "/make_docx.js", "rb").read() + open(__file__, "rb").read()
H = hashlib.sha1(raw).hexdigest()[:8]
cache = OUT + "/exports.json"
if os.path.exists(cache) and json.load(open(cache)).get("hash") == H and "--force" not in sys.argv:
    print("exports cached", H); sys.exit(0)
import render
D = json.load(open(SRC))["design"]
DATE = "2026-12-08"
eur = lambda v: "€" + f"{round(v):,}"
L2 = ["Order all drone parts to a Dutch address (EU shops incl. 21% Dutch VAT; UK/US/CN parts imported into the EU).",
      "Assemble and test-fly in the Netherlands, using a one-off test pack that stays in NL (all parts are in stock; see the build guide for delivery times).",
      "Take props and arms off, nest the payload box and post the drone WITHOUT battery to Aruba by PostNL international parcel.",
      "Buy the flight battery from the US shop, ship it by ground to a Miami dangerous-goods forwarder; Amerijet flies it to Aruba as UN3480 cargo (about €300 ±80, written quote pending).",
      "Clear both imports on Aruba (duty and taxes ≈ 19.84% of goods + freight, plus clearance), plug in the battery and do a hover check."]
def asm(d):
    a = d.get("assembly"); A = D.get("assembly") or {}
    if not a: return None
    return {"summary": a["summary"], "route": a["recommended_route"] + " " + a["cost_note"], "skill": a["skill"],
            "hours": f"{a['total_hours_first']} h hands-on for the first unit, ~{a['total_hours_repeat']} h for repeats",
            "differences": a["differences"], "steps": [[s["step"], f"{s['time_h']} h · {s['skill']}", s["how"]] for s in a["steps"]],
            "tools": [[t["item"], eur(t["eur"]) if t["eur"] else "—", t["status"]] for t in A.get("tools_one_time", [])] + [["TOTAL one-time tools (not in the per-drone landed cost)", eur(A.get("tools_total_eur", 0)), ""]],
            "routes": [f"{r['route']}: {r['verdict']}. {r['cost']}; {r['time']}. {r['why']}" for r in A.get("routes", [])],
            "safety": A.get("safety", []), "qa": A.get("qa_before_shipping", []),
            "order": ([f"Everything is in stock: order it all on one day; all parts arrive about {d['week']['complete_working_days']} working days later." if d.get("week") else ""]
                      + [f"{x['when']}: {x['what']}. {x['also']}" for x in a.get("order_timeline", [])]
                      + ([f"NL test pack: {a['test_pack']['name']} (€{a['test_pack']['eur']:.2f}, {a['test_pack']['stock']}, {a['test_pack']['delivery']})."] if a.get("test_pack") else [])) if a.get("order_timeline") else []}
def pack(d):
    v1 = d["id"].startswith("V1"); s = d["specs"]; c = d["cost"]; b = c["breakdown"]["strict"]; g = d["geometry"]
    dk = (d.get("requirements_used") or {}).get("design_kg", 2.25); cap = 5000 if v1 else 2500
    kind = ("V1 option " + d["id"][-1]) if v1 else ("the POC" if d["id"] == D["poc_best"] else "the second option (fallback) to the POC")
    nm = (d["nick"] + " (" + d["id"] + ")") if d.get("nick") else d["id"]
    summary = (f"{nm} is {kind} for Cascabel's delivery drone on Aruba, Curaçao and Bonaire. {d['role']}. "
               f"It is a {d['airframe'].lower()} ({d['case_label'].lower()}) that flies {s['endurance_design_min']:.1f} min and {s['delivery_radius_design_km']:.1f} km at {dk} kg, "
               f"and lands on Aruba for {eur(c['landed_strict'])} by route L2 ({eur(abs(cap - c['landed_strict']))} {'under' if c['landed_strict'] <= cap else 'over'} the {eur(cap)} cap). "
               f"Route L2: parts to the Netherlands, assembled and test-flown there, drone posted without battery, flight battery flown in from the US through a Miami forwarder.")
    if d.get("condition"): summary += f" Condition: {d['condition']['lever']} (needs {d['condition']['needs']})."
    specs = [["Airframe", d["label"]], ["Size incl. props", " × ".join(f"{v:.2f}" for v in s["footprint_m"]) + " m"],
             ["Arms / props", f"{g['arm_count']} arms · {g['prop_diameter_in']}\" props · wheelbase {g['wheelbase_mm']} mm"],
             ["Take-off mass", f"{s['mtow_kg_design']:.2f} kg at {dk} kg payload (max {s['mtow_kg_max']:.2f} kg)"],
             ["Flight time", f"{s['endurance_design_min']:.1f} min at {dk} kg · {s['by_payload']['0.54']['endurance_min']:.1f} min with an average 0.54 kg order"],
             ["Delivery radius", f"{s['delivery_radius_design_km']:.1f} km at {dk} kg (out and back, 27 km/h headwind reserve basis)"],
             ["Thrust-to-weight", f"{s['thrust_to_weight']['at_2_0']:.2f} at 2.0 kg · {s['thrust_to_weight']['at_2_5']:.2f} at 2.5 kg"],
             ["Cruise / wind", f"{s['cruise_kmh']} km/h ({s['cruise_kmh']/3.6:.1f} m/s) · wind tolerance {s['wind_tolerance_kmh']} km/h ({s['wind_tolerance_ms']:.1f} m/s)"],
             ["Battery", f"{s['battery']} · {s['battery_wh']} Wh"], ["Motor-out redundancy", "yes" if s["redundant"] else "no (quad)"],
             ["Payload box", f"{g['box_mm'][0]/10:.0f} × {g['box_mm'][1]/10:.0f} × {g['box_mm'][2]/10:.0f} cm, {'insulated' if g['box_insulated'] else 'not insulated'}, {g['box_position']}"],
             ["Landing gear", (g["gear"]["note"] if g.get("gear") else "Placeholder: the V1 box/dock interface is still open and will be designed together with the dock underneath.")]]
    parts = [{"part": x["part"], "name": x["name"], "notes": (x.get("notes") or "") + (f" · Stock: {x['stock']} · Delivery to NL: {x['delivery']}" if x.get("delivery") else ""), "qty": (f"{x['qty']:.2f}" if float(x["qty"]) % 1 else str(int(x["qty"]))),
              "unit": f"{x['unit_eu']:.2f}", "total": f"{x['total_eu']:.2f}", "shop": x.get("shop") or "", "url": x.get("url") or "",
              "status": "estimate" if x.get("estimate") else "verified"} for x in d["bom"]]
    ptot = sum(x["total_eu"] for x in d["bom"])
    nl = b["inbound_shipping"] + b["nl_import_duty"] + b["nl_import_vat"] + b["nl_clearance"]
    totals = [["Drone parts (EU retail incl. VAT)", eur(b["drone_goods"])], ["Flight battery (US, ex VAT)", eur(b["battery_goods"])],
              ["Shipping parts to NL + EU import", eur(nl)], ["Assembly consumables, carton, UN box (NL)", eur(b["consumables_packaging"])],
              ["Drone NL → Aruba by PostNL (no battery)", eur(b["outbound_drone"])], ["Battery US → Miami forwarder → Amerijet DG (estimate)", eur(b["battery_freight"])],
              ["Aruba duty + taxes (drone + battery)", eur(b["drone_aruba_duty"] + b["battery_aruba_duty"])], ["Aruba clearance (2 imports)", eur(b["drone_aruba_clearance"] + b["battery_aruba_clearance"])],
              ["Landed on Aruba, route L2 (strict)", eur(c["landed_strict"])], ["Landed, route L3 (export basis)", eur(c["landed_L3"])], ["Landed, route L1", eur(c["landed_L1"])],
              ["Cheapest basis (lowest prices found, ex VAT)", eur(c["landed_cheapest"])], ["First unit incl. NL test pack (one-off)", eur(c["first_unit_incl_test_pack"])],
              ["Spare flight pack (optional, same route)", eur(c["spare_pack_eur"])], ["Hard cap", eur(cap)]]
    ch = D["requirement_changes"].get(d["id"]) or d.get("requirement_changes") or []
    req = [f"Payload: {dk} kg design, {(d.get('requirements_used') or {}).get('max_kg', 2.5)} kg max — box 40 × 30 × 25 cm",
           f"Flight time ≥ {'25' if not v1 else '25'} min at design load: {s['endurance_design_min']:.1f} min — {'met' if s['endurance_design_min'] >= 25 else 'not met'}",
           f"Delivery radius ≥ {'10' if v1 else '5'} km: {s['delivery_radius_design_km']:.1f} km — {'met' if s['delivery_radius_design_km'] >= (10 if v1 else 5) else 'not met'}",
           f"Size under 1.4 m: {max(s['footprint_m']):.2f} m — {'met' if max(s['footprint_m']) < 1.4 else 'not met'}",
           f"Budget ≤ {eur(cap)} landed: {eur(c['landed_strict'])} — {'met' if c['landed_strict'] <= cap else 'not met'}",
           f"Motor-out redundancy: {'yes' if s['redundant'] else 'no — not required for the POC (user decision 7 Dec)'}",
           "Commercial UN38.3 battery, no DIY packs: " + ("yes" if d.get("battery_commercial") else "no")]
    req += [f"POC change — {x['req']}: {x['current']} → {x['proposed']}. {x['why']}" for x in ch]
    req += [f"Short of the full current requirement: {x}" for x in s.get("fails_against_current_requirements", [])]
    srcs = []; seen = set()
    for x in d["bom"]:
        if x.get("url") and x["url"] not in seen: seen.add(x["url"]); srcs.append([f"{x['part']} — {x.get('shop','')} ({x.get('url_status','')})", x["url"]])
    for t, u in D["route"].get("sources", [])[:6]:
        if u.startswith("http") and u not in seen: seen.add(u); srcs.append([t, u])
    fn = (d["nick"].replace(" ", "_") if d.get("nick") else f"Cascabel_{d['id']}") + "_order_guide"
    og = d.get("order_guide")
    return {"id": d["id"], "name": nm, "file": fn, "title": og["title"] if og else f"Cascabel {d['id']} — parts and build pack", "og": og,
            "subtitle": d["label"], "kind": kind, "summary": summary, "img": f"{OUT}/{d['id']}.png", "specs": specs, "parts": parts, "ptot": f"{ptot:.2f}",
            "totals": totals, "route": L2, "req": req, "risks": d["risks"], "sources": srcs, "assembly": asm(d),
            "meta": f"{DATE} · data version {H} · generated from the Cascabel research site — prices re-checked 7 Dec 2026, stock and delivery to NL 8 Dec 2026, estimates marked"}
designs = D["poc_top3"] + D["v1_top3"]
packs = []
for d in designs: render.render(d); packs.append(pack(d))
json.dump(packs, open(OUT + "/packs.json", "w"), ensure_ascii=False)
subprocess.run(["node", HERE + "/make_docx.js", OUT + "/packs.json", OUT], check=True)
for p in packs:
    subprocess.run(["zip", "-d", f"{OUT}/{p['file']}.docx", "*/"], capture_output=True)
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", OUT, f"{OUT}/{p['file']}.docx"], check=True, capture_output=True, timeout=180)
res = {"hash": H, "date": DATE, "items": {}}
for p in packs:
    res["items"][p["id"]] = {"name": p["file"], "docx": base64.b64encode(open(f"{OUT}/{p['file']}.docx", "rb").read()).decode(), "pdf": base64.b64encode(open(f"{OUT}/{p['file']}.pdf", "rb").read()).decode()}
json.dump(res, open(cache, "w")); print("exports built", H, {k: (len(v["docx"]) * 3 // 4, len(v["pdf"]) * 3 // 4) for k, v in res["items"].items()})
