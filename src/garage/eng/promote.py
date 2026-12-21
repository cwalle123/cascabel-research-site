#!/usr/bin/env python3
"""Promote an engine design to the garage's P1 (Santanero Uno) entry in ../data/site_extract.json.
usage: python3 promote.py N2c        (run run_all.py first). Keeps P1's text fields that the engine does not know."""
import json, sys, math, pathlib, numpy as np
H = pathlib.Path(__file__).resolve().parent
did = sys.argv[1]; U = json.load(open(H / 'out' / f'{did}.json')); D = json.load(open(H / 'designs' / f'{did}.json'))
SX = H.parent / 'data/site_extract.json'; S = json.load(open(SX)); P = S['P1']
G = U['geom']; sw = U['sweep']; pays = [s['payload'] for s in sw]
def at(p, key, sub=None):
    ys = [(s[key][sub] if sub else s[key]) for s in sw]; return round(float(np.interp(p, pays, ys)), 2)
r = G['motor_r']; xy = round(r / math.sqrt(2), 4); pd = G['prop_D']
P['name'] = f"Quad {pd / .0254:.0f}\" · {D['parts']['motor']} · {D['parts']['battery']} · custom · 50 km/h · H7 · manual swap"
g = P['geometry']
g.update(wheelbase_mm=round(2 * r * 1000), arm_length_mm=round((r - .15) * 1000), motor_positions_m=[[xy, xy], [-xy, xy], [-xy, -xy], [xy, -xy]],
         prop_diameter_in=round(pd / .0254, 1), prop_diameter_mm=round(pd * 1000), footprint_m=[round(2 * (xy + pd / 2), 3)] * 2, motor_height_mm=30, battery_riser_mm=round(G.get('battery_raise', 0) * 1000))
_n = g['gear']['note'].replace('16 mm skids', '16/12 mm (thick-wall) skids').split(' Down cameras:')[0].split(' Rev E (17 Dec)')[0]   # idempotent: base text only
g['gear'].update(skid_d_mm=16, skid_length_mm=round(G.get('skid_len', .48) * 1000), height_mm=round(G.get('gear_h', .345) * 1000), track_mm=round(G.get('gear_track', .48) * 1000),
                 note=('Dock rev E gear (17 Dec): two 25 mm downtubes in tabs at ±240 mm make 130 mm legs, Tarot TL1802 tees, 350 mm 16/12 mm skids with 4 printed ASA/PA12 cups as feet at ±150 mm (they seat on the dock cones). The box is the lowest point: a throw-away 6 mm plywood hanger inside it (2 tabs through the lid at ±115 mm, no metal or straps) is latched by 2 spring bolts in posts under the bottom plate, so the box hangs with its bottom 365 mm under the plate; one MG996R releases both bolts. The battery cassette (2 packs) slides in C-rails under the bottom plate (XT90-S at the rear, spring latch at the front); the closed cassette clamps the packs, no straps. During a swap the power is off; the drone starts and reconnects to the app by itself.' if G.get('battery_raise', 0) < 0 else _n)
                 + ' Down cameras: one wide-angle camera on the outer side of each gear leg, 8° inward.')
sp = P['specs']; m2 = U['mass']['total_kg']
sp.update(mtow_kg_design=round(m2, 2), mtow_kg_max=round(at(2.5, 'mass'), 2), empty_kg_incl_box_battery=U['mass']['empty_kg'],
          thrust_to_weight={'at_2_0': at(2.0, 'TW'), 'at_2_25': at(2.25, 'TW'), 'at_2_5': at(2.5, 'TW')},
          by_payload={str(p): {'endurance_min': at(p, 'hover_min'), 'radius_deliver_km_27': at(p, 'radius', '8 m/s')} for p in (0.0, 0.54, 1.0, 1.5, 2.0, 2.25, 2.5)},
          endurance_design_min=at(2.0, 'hover_min'), delivery_radius_design_km=at(2.0, 'radius', '8 m/s'), wind_tolerance_ms=U['aero']['max_airspeed_ms'],
          wind_tolerance_kmh=round(U['aero']['max_airspeed_ms'] * 3.6), footprint_m=g['footprint_m'], battery=D['parts']['battery'], battery_wh=U['propulsion']['battery_Wh'],
          motors=D['parts']['motor'], props=D['parts']['prop'], esc=D['parts']['esc'], engine_design=did, engine_note='numbers from src/garage/eng (engine.py), 20 % reserve, Aruba air, radius in 8 m/s wind')
P['performance'].update(ok20=at(2.0, 'TW') >= 1.8, tw20=at(2.0, 'TW'), tw25=at(2.5, 'TW'), e20=at(2.0, 'hover_min'), e15=at(1.5, 'hover_min'), e054=at(.54, 'hover_min'),
                        r20=at(2.0, 'radius', '8 m/s'), r15=at(1.5, 'radius', '8 m/s'))
c = U['cost']; P['cost'].update(landed_strict=c['landed'], drone_via_nl=c['drone_leg'], battery_leg=c['battery_leg'],
    breakdown=dict(P['cost'].get('breakdown', {}), engine=dict(drone_goods=c['drone_goods'], battery_goods=c['battery_goods'], inbound=c['inbound'], nl_import=c['nl_import'],
                   aruba_duty=c['aruba_duty'], battery_freight=c['battery_freight'], total=c['landed'], margin=c['margin'])))
P['bom'] = [dict(part=b['part'], name=b['name'], qty=b['qty'], total_eu=b['total_eu'], shop=b['shop'], url=b.get('url', '')) for b in c['bom']]
P['camera'] = dict(P.get('camera', {}), layout='nose + 2 down cameras on the outer side of the gear legs (layout D)',
                   down=dict(parts='2x ESP32-CAM OV2640 + 120 deg lens', eur=22, mass_g=24, touchdown_seen_pct_5m=U['cameras']['configs']['D']['h']['5']['touchdown_disk_seen']))
risks = [x for x in P.get('risks', []) if not x.startswith(('Battery leg is still an estimate', 'Over the cap:', 'Under the cap by only'))]
risks.insert(0, (f"Over the cap: €{c['landed']:,} landed (€{-c['margin']} over €2,500)." if c['margin'] < 0 else f"Under the cap by only €{c['margin']}: €{c['landed']:,} landed.") + " The battery leg is still an estimate (€300 ±80 freight, no written quote).")
P['risks'] = risks
import datetime
P['changed'] = dict(date=datetime.date.today().isoformat(), from_='quad 20" SunnySky X6212S + MF2009, XRotor Pro 50A, Tarot release, 16/14 skids, nose camera only (plan of 14-16 Dec; nothing was ordered)',
                    to=f"quad 22\" {D['parts']['motor']} + {D['parts']['prop']}, {D['parts']['esc']}, DIY MG996R servo release, 16/12 skids, " + ('dock rev E layout (130 mm legs, box lowest, battery cassette under the bottom plate)' if G.get('battery_raise', 0) < 0 else '150 mm battery riser') + ", nose + 2 gear-leg down cameras", design=did)
if G.get('battery_raise', 0) < 0:   # dock rev E layout (17 Dec)
    g.update(landing_gear_height_mm=round(G['gear_h'] * 1000), battery_riser_mm=0,
             battery_position='cassette (2 packs) slides in C-channel rails under the bottom plate, spring latch opened by the dock key; XT90-S blind-mate at the rear (dock rev D/E one-lane swap)',
             box_position='box-first: short legs (130 mm) so the box is the lowest point; a throw-away plywood hanger inside the box (2 tabs through the lid) latches on 2 spring-bolt posts beside the battery bay, one servo releases both; at the customer the box touches down first, then the drone releases it and climbs')
json.dump(S, open(SX, 'w'), indent=1, ensure_ascii=False)
print('P1 <-', did, P['name'], '| landed', c['landed'], '| e20', P['performance']['e20'], '| r20', P['performance']['r20'], '| footprint', g['footprint_m'])
