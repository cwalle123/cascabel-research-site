#!/usr/bin/env python3
"""Design catalogue -> designs/<id>.json for engine.py.
Existing concepts (from the Design research page) + new configurations. Prices: EU shops incl. VAT, UK/US/CN ex VAT.
Every new design gets the chosen camera layout: nose + 2 wide-angle down cameras on the outer side of the gear legs."""
import json, copy, pathlib
H = pathlib.Path(__file__).resolve().parent
SITE = json.load(open(H.parent / 'data/site_extract.json'))
SITE['P1'] = json.load(open(H / 'base_P1_v0.json'))   # frozen Santanero Uno v0 (8 Dec); the garage's P1 is now the promoted design (promote.py)
UK, NONEU = ('.co.uk',), ('hobbyking', 'chinahobbyline', 'genstattu', 'getfpv', 'hobbywingdirect', 'holybro', 'ligpower', 'tmotor', 'rcdrone')
def region(shop):
    s = shop.lower()
    if any(k in s for k in UK) and 'easycomposites' not in s: return 'UK'
    if any(k in s for k in NONEU): return 'US' if any(k in s for k in ('hobbyking', 'chinahobbyline', 'genstattu', 'getfpv', 'hobbywingdirect')) else 'CN'
    return 'EU'
def bom_from_site(key):
    out = []
    for b in SITE[key]['bom']:
        r = region(b['shop']); leg = 'battery' if b['part'] == 'Battery pack' else 'drone'
        out.append(dict(part=b['part'], name=b['name'], qty=b['qty'], total_eu=round(b['total_eu'], 2), shop=b['shop'], region=r, leg=leg, vat=(r == 'EU')))
    return out
def swap(bom, part, **kw):
    for b in bom:
        if b['part'] == part:
            if not kw.get('url', 'x'): kw.pop('url')   # no new link: keep the base part's link
            b.update(kw); return bom
    bom.append(dict(part=part, leg='drone', vat=True, region='EU', **kw)); return bom
CAMS_DOWN = dict(part='Down cameras (2x wide-angle, gear legs)', name='2x ESP32-CAM OV2640 + 120 deg lens, Wi-Fi to the Pi (AZ-Delivery class)', qty=2, total_eu=22.0, shop='az-delivery.de', region='EU', leg='drone', vat=True)
# ---------------------------------------------------------------- component library (researched 16 Dec 2026)
MOT = {
 'X6212S': dict(name='SunnySky X6212S 340KV', kv=340, Rm=.05, I0=1.8, g=323, rec_esc_A=80, price4=295.2, shop='hobbydrone.cz', src='buddyrc.com X6212S page: 323 g, 50 mOhm, 1.8 A@10 V'),
 'MN6007II': dict(name='T-Motor Antigravity MN6007 II KV320', kv=320, Rm=.05, I0=1.0, g=180, rec_esc_A=40, price4=4 * 99.17, shop='koningdrone.be', src='T-Motor: 180 g (MN6007), 50 mOhm; koningdrone.be €99.17'),
 'MN501S': dict(name='T-Motor MN501-S KV300', kv=300, Rm=.063, I0=1.1, g=170, rec_esc_A=40, price4=4 * 85.32, shop='mabrobotics.pl', url='https://www.mabrobotics.pl/product-page/mn501-s-ip45-navigator-type-uav-multi-motor-t-motor', src='T-Motor: 170 g, 63 mOhm; mabrobotics.pl €85.32'),
 'MN5008': dict(name='T-Motor Antigravity MN5008 KV340', kv=340, Rm=.055, I0=.8, g=135, rec_esc_A=40, price4=None, shop='', src='ligpower table, 135 g, 55 mOhm'),
}
PROP = {  # power_test: [thrust g, electrical W] from the maker's table; max_test: [g, A]
 'MF2009/20x6.5': dict(name='T-Motor MF2009 20.4x7.3 polymer folding', D=.5158, pitch=.1851, blade_g=59, pair_eur=59.88, shop='www.3dxr.co.uk', test=[{'rpm': 3400, 'thrust_g': 1900}, {'rpm': 4700, 'thrust_g': 3500}, {'rpm': 7000, 'thrust_g': 9000}], rho_test=1.225,
     power_test=[[1000, 104], [2000, 260], [3000, 460], [4000, 686], [5000, 972]], max_test=[5300, 46.5], test_V=22.2, src='T-Motor MF2009 rpm/thrust; power: SunnySky X6212S + 20x6.5 table', power_src='SunnySky X6212S 20x6.5 table'),
 'X6212S/22x6.6': dict(name='T-Motor MF2211 22.4x8 polymer folding', D=.569, pitch=.2032, blade_g=71, pair_eur=57.90, shop='onedrone.com', url='https://store.tmotor.com/product/mf2211-polymer-folding-prop.html',
     power_test=[[1000, 98], [2000, 240], [3000, 422], [4000, 630], [5000, 890], [6000, 1159]], max_test=[6200, 54.5], test_V=22.2, src='SunnySky X6212S 22x6.6 table (buddyrc)', power_src='SunnySky X6212S 22x6.6 table'),
 'MN6007II/22': dict(name='T-Motor MF2211 22.4x8 polymer folding', D=.569, pitch=.2032, blade_g=71, pair_eur=57.90, shop='onedrone.com', url='https://store.tmotor.com/product/mf2211-polymer-folding-prop.html', penalty=1.05,
     power_test=[[1573, 137], [2543, 270], [3061, 357], [4112, 560]], max_test=[5547, 38.3], test_V=24, src='T-Motor MN6007 + P22x6.6 CF table (24 V); +5 % for the polymer MF2211', power_src='T-Motor MN6007 P22x6.6 table +5 %'),
 'MN501S/22': dict(name='T-Motor MF2211 22.4x8 polymer folding', D=.569, pitch=.2032, blade_g=71, pair_eur=57.90, shop='onedrone.com', url='https://store.tmotor.com/product/mf2211-polymer-folding-prop.html', penalty=1.05,
     power_test=[[1204, 103], [1824, 180], [2530, 288], [3096, 420], [4027, 576]], max_test=[5277, 37.7], test_V=24, src='T-Motor MN501-S KV300 + P22x6.6 table (24 V); +5 % polymer', power_src='T-Motor MN501-S P22x6.6 table +5 %'),
 'MN5008/18': dict(name='18x6.1 carbon', D=.457, pitch=.155, blade_g=25, pair_eur=None, shop='',
     power_test=[[1224, 125], [1697, 199], [2176, 287], [2701, 395]], max_test=[3556, 26.4], test_V=23, src='T-Motor MN5008 + 17x5.8 table (proxy for 18")', power_src='MN5008 17x5.8 table (proxy)'),
 'MN5008/17': dict(name='17x5.8 carbon', D=.432, pitch=.147, blade_g=22, pair_eur=None, shop='',
     power_test=[[1224, 125], [1697, 199], [2176, 287], [2701, 395]], max_test=[3556, 26.4], test_V=23, src='T-Motor MN5008 + 17x5.8 table', power_src='MN5008 17x5.8 table'),
 'MN5008/16': dict(name='16x5.4 carbon', D=.406, pitch=.137, blade_g=20, pair_eur=None, shop='', penalty=1.04,
     power_test=[[1224, 125], [1697, 199], [2176, 287], [2701, 395]], max_test=[3300, 25.0], test_V=23, src='MN5008 17x5.8 table +4 % (16")', power_src='MN5008 17x5.8 table +4 %'),
}
BAT = {
 'turnigy16': dict(name='Turnigy High Capacity 6S 16000 mAh 20C', chem='lipo', mat='lipo', Ah=16, Wh=355, g=1855, R_pack=.018, A_cont=320, dims=[.179, .077, .065], eur_ex=126, shop='hobbyking.com', region='US', src='HobbyKing: 1855 g, 179x77x65 mm, $147.99'),
 'cnhl12': dict(name='CNHL 6S 12000 mAh 20C', chem='lipo', mat='lipo', Ah=12, Wh=266, g=1550, R_pack=.02, A_cont=240, dims=[.182, .07, .07], eur_ex=106, shop='chinahobbyline.com', region='US', src='site BOM; mass estimate'),
 'tattuss22': dict(name='Tattu G-Tech semi-solid 6S 22000 mAh 5C', chem='semisolid', mat='lipo', Ah=22, Wh=488, g=1807, R_pack=.016, A_cont=66, dims=[.196, .108, .082], eur_ex=None, shop='gensace.de', region='EU', src='gensace.de: 1807 g, €446 (3C continuous)'),
 'dogcom22': dict(name='DOGCOM 6S 22000 mAh semi-solid 5C (XT90)', chem='semisolid', mat='lipo', Ah=22, Wh=488, g=1800, R_pack=.016, A_cont=90, dims=[.2, .09, .07], eur=295.92, shop='iflight-rc.eu', region='EU',
     src='iFlight EU €295.92, listed 1390 g (doubtful: Tattu same size 1807 g) -> 1800 g used'),
 'flywoo9': dict(name='Flywoo Explorer 6S2P 9000 mAh Li-ion (Molicel P45B)', chem='liion', mat='lipo', Ah=9, Wh=200, g=861, R_pack=.05, A_cont=45, dims=[.16, .075, .043], eur=75.6, shop='unmannedtechshop.co.uk', region='UK',
     src='UnmannedTechShop £63.19, 860.7 g, 45 A'),
}
def pack(key, n): b = BAT[key]; return dict(n=n, **{k: b[k] for k in ('name', 'chem', 'mat', 'Ah', 'Wh', 'R_pack', 'A_cont', 'dims')}, usable_cap=.95)
SITE_P = {k: dict(e20=SITE[k]['specs']['endurance_design_min'], r20=SITE[k]['specs']['delivery_radius_design_km'], empty_kg=SITE[k]['specs']['empty_kg_incl_box_battery'], TW=SITE[k]['specs']['thrust_to_weight']['at_2_0'], wind=SITE[k]['specs']['wind_tolerance_ms'], landed=SITE[k]['cost']['landed_strict']) for k in ('P1', 'P2', 'H1', 'V1-1')}

def design(id, name, base, motor, prop, bat, nbat, geom=None, notes=(), actions=(), own_cfd=False, cams=True, extra_lines=(), esc=None, status='new', cheap_release=False):
    m, p, b = MOT[motor], PROP[prop], BAT[bat]
    nm = (geom or {}).get('n_motors', 4)
    bom = bom_from_site(base)
    if m['price4']: swap(bom, 'Motors', name=f"{nm}x {m['name']}", qty=nm, total_eu=round(m['price4'] * nm / 4, 2), shop=m['shop'], url=m.get('url', ''), region=region(m['shop']), vat=region(m['shop']) == 'EU')
    if p['pair_eur']: swap(bom, 'Propellers (pairs)', name=f"{nm // 2}x {p['name']} (pair)", qty=nm // 2, total_eu=round(p['pair_eur'] * nm / 2, 2), shop=p['shop'], url=p.get('url', ''), region=region(p['shop']), vat=region(p['shop']) == 'EU')
    if b.get('eur') or b.get('eur_ex'):
        swap(bom, 'Battery pack', name=f"{nbat}x {b['name']}", qty=nbat, total_eu=round((b.get('eur') or b['eur_ex']) * nbat, 2), shop=b['shop'], region=b['region'], leg='battery', vat=bool(b.get('eur')))
    if (geom or {}).get('motor_r', 0) > .41:   # 22" props: arms 30 mm longer each
        for x in bom:
            if x['part'].startswith('Arms'): x['total_eu'] = round(x['total_eu'] * (x['qty'] + .12) / x['qty'], 2); x['qty'] = round(x['qty'] + .12, 2)
    if esc and esc.get('price4'):
        swap(bom, 'ESCs', name=f"{nm}x {esc['name']}", qty=nm, total_eu=round(esc['price4'] * nm / 4, 2), shop=esc['shop'], url=esc.get('url', ''), region=region(esc['shop']), vat=region(esc['shop']) == 'EU')
    if cheap_release:
        swap(bom, 'Automatic box release (servo pin)', name='MG996R metal-gear servo (TinyTronics, €7) + 3D-printed pin and bracket (DIY, PETG via 123-3D.nl)', qty=1, total_eu=14.0, shop='tinytronics.nl', url='https://www.tinytronics.nl/nl/mechanica-en-actuatoren/motoren/servomotoren/mg996r-servo', region='EU', vat=True)
    if (geom or {}).get('skid_tube') == [.016, .012]:
        swap(bom, 'Landing gear skids (16 mm tube)', name='Roll-wrapped carbon tube 16/12 mm, 1 m (thicker wall)', qty=1.0, total_eu=29.0, shop='www.easycomposites.eu', region='EU', vat=True)
    if cams: bom.append(copy.deepcopy(CAMS_DOWN))
    bom += list(extra_lines)
    D = dict(id=id, name=name, label=name, status=status, base=base, own_cfd=own_cfd, notes=list(notes), actions=list(actions),
             geom={**(geom or {}), 'n_motors': nm},
             mass_g=dict(motor=m['g'], motor_est=False, prop=2 * p['blade_g'] + 12, prop_est=False, esc=(esc or {}).get('g', 56), esc_est=False, battery=b['g'], battery_est='doubtful' in b['src']),
             prop=dict(D=p['D'], pitch=p['pitch'], blade_g=p['blade_g'], test=p.get('test', []), rho_test=p.get('rho_test', 1.225),
                       power_test=[[t, w * p.get('penalty', 1)] for t, w in p['power_test']], max_test=p['max_test'], test_V=p['test_V'], src=p['src'], power_src=p['power_src']),
             motor=dict(kv=m['kv'], Rm=m['Rm'], I0=m['I0'], rec_esc_A=m['rec_esc_A'], eta_shaft=.85, src=m['src'], name=m['name']),
             battery=dict(pack(bat, nbat), src=b['src']), esc=esc or dict(name='Hobbywing XRotor Pro 50A', A=50, g=56),
             cost=dict(bom=bom, battery_route=b['region']), site=SITE_P.get(base) if status == 'concept' else {},
             parts=dict(motor=m['name'], prop=p['name'], battery=f"{nbat}x {b['name']}", esc=(esc or {}).get('name', 'Hobbywing XRotor Pro 50A')),
             sources=[[m['name'], m['src']], [p['name'], p['src']], [b['name'], b['src']]])
    return D
G22 = dict(motor_r=.425, skid_tube=[.016, .012])   # 22" props; thicker-wall skids (16/12 mm) for landing loads
ESC40 = dict(name='Hobbywing XRotor 40A OPTO', A=40, g=26, price4=4 * 21.5, shop='www.flyingtech.co.uk', url='https://www.flyingtech.co.uk/product/hobbywing-xrotor-40a-2-6s-opto-multirotor-esc', src='flyingtech.co.uk £17.99 incl. VAT, 26 g, 40 A cont / 60 A 10 s')
CD = dict(esc=ESC40, cheap_release=True)
CDN = ['Cost-down: Hobbywing XRotor 40A ESCs (€86 for 4, 26 g each; max motor current here is ~38 A) and a DIY MG996R servo + printed pin release (€14 instead of €46).']
OUT = [
 design('P1b', 'P1b: quad 20", X6212S, MF2009, 2x Turnigy 16 Ah, 50 A ESCs (Uno plan of 14-16 Dec; superseded 17 Dec by N3c, nothing was ordered)', 'P1', 'X6212S', 'MF2009/20x6.5', 'turnigy16', 2, geom=dict(battery_raise=.15), own_cfd=True, status='concept',
        extra_lines=[dict(part='Manual quick-release battery tray riser', name='4x M4 aluminium standoffs 150 mm (7 mm hex; M3 too weak sideways at this height) + carbon offcut tray (dock swap clears the prop blade band by ≥ 50 mm, dock CAD rev A)', qty=1, total_eu=10.0, shop='rotorama.com', region='EU', leg='drone', vat=True)], notes=['Santanero Uno as ordered on 14 Dec (motors, props, ESCs, release, batteries, tubes), plus the two leg down cameras (€22) and the 80 mm battery riser for the dock (€10).']),
 design('P1', 'Santanero Uno v0 (8 Dec, superseded): quad 20", X6212S, 2x Turnigy 16 Ah', 'P1', 'X6212S', 'MF2009/20x6.5', 'turnigy16', 2, own_cfd=True, cams=False, status='concept',
        notes=['The POC as specified on 8 Dec, replaced on 16 Dec by N2c. Camera layout as-is (nose only).']),
 design('P2', 'P2: quad 18", MN5008, 2x CNHL 12 Ah', 'P2', 'MN5008', 'MN5008/18', 'cnhl12', 2, geom=dict(motor_r=.355, gear_track=.46), cams=False, status='concept',
        notes=['Prop table is the MN5008 17x5.8 (no 18" table published): treat flight time as +/- 5 %.']),
 design('H1', 'H1: hexa 17" Tarot X6, MN5008, 2x Turnigy 16 Ah', 'H1', 'MN5008', 'MN5008/17', 'turnigy16', 2, geom=dict(n_motors=6, motor_r=.48, plate_w=.328, gear_track=.5, skid_len=.5, gear_h=.32), cams=False, status='concept'),
 design('V1-1', 'V1-1: hexa 16", MN5008, 2x Tattu semi-solid 22 Ah (production concept)', 'V1-1', 'MN5008', 'MN5008/16', 'tattuss22', 2, geom=dict(n_motors=6, motor_r=.447, gear_track=.5, skid_len=.5, gear_h=.33), cams=False, status='concept',
        notes=['Production concept (V1, cap €5,000): shown for reference only.']),
 design('N1', 'Uno-22 X: Santanero Uno + 22" MF2211 props (same X6212S motors)', 'P1', 'X6212S', 'X6212S/22x6.6', 'turnigy16', 2, geom=G22,
        notes=['Smallest change: only props + 30 mm longer arms. 22" props need the motors 425 mm from the centre (1.16 m footprint).']),
 design('N2', 'Uno-22 MN6007: 22" + T-Motor MN6007 II + 2x Turnigy 16 Ah', 'P1', 'MN6007II', 'MN6007II/22', 'turnigy16', 2, geom=G22,
        notes=['MN6007 II is 143 g lighter per motor than the X6212S and ~30 % more efficient at hover with 22" props.']),
 design('N3', 'Uno-22 MN501-S: 22" + T-Motor MN501-S KV300 + 2x Turnigy 16 Ah', 'P1', 'MN501S', 'MN501S/22', 'turnigy16', 2, geom=G22,
        notes=['MN501-S is the cheaper T-Motor (EU €85) and IP45 weather-resistant.']),
 design('N4', 'Uno-22 MN6007 Li-ion: 22" + MN6007 II + 3x Flywoo 6S2P P45B', 'P1', 'MN6007II', 'MN6007II/22', 'flywoo9', 3, geom=G22,
        notes=['Ready-made Li-ion (Molicel P45B) packs: 232 Wh/kg vs 191 for the Turnigy. 45 A per pack limits full-throttle current.']),
 design('N5', 'Uno-22 MN6007 Li-ion x4: 22" + MN6007 II + 4x Flywoo 6S2P', 'P1', 'MN6007II', 'MN6007II/22', 'flywoo9', 4, geom=G22),
 design('N6', 'Uno-22 MN6007 semi-solid: 22" + MN6007 II + 2x DOGCOM 22 Ah', 'P1', 'MN6007II', 'MN6007II/22', 'dogcom22', 2, geom=G22,
        notes=['Semi-solid packs: highest energy, but price and the DOGCOM mass (listed 1390 g, 1800 g assumed) need checking.']),
 design('N7', 'Uno-22 MN501-S Li-ion: 22" + MN501-S + 3x Flywoo 6S2P', 'P1', 'MN501S', 'MN501S/22', 'flywoo9', 3, geom=G22),
 design('N2c', 'N2c: quad 22", MN6007 II, 2x Turnigy 16 Ah, 40 A ESCs (+8 min, not chosen: v0 parts already ordered)', 'P1', 'MN6007II', 'MN6007II/22', 'turnigy16', 2, geom=dict(G22, battery_raise=.15), status='new',
        extra_lines=[dict(part='Manual quick-release battery tray riser', name='4x M4 aluminium standoffs 150 mm (7 mm hex; M3 too weak sideways at this height) + carbon offcut tray (dock swap clears the prop blade band by ≥ 50 mm, dock CAD rev A)', qty=1, total_eu=10.0, shop='rotorama.com', region='EU', leg='drone', vat=True)], notes=['Briefly chosen on 16 Dec, then dropped the same day because the v0 parts were already ordered on 14 Dec. Upgrade path for a second unit: +8 min of flight, €30 over the cap.'] + CDN, **CD),
 design('N3c', 'Santanero Uno (POC since 17 Dec): quad 22", T-Motor MN501-S, MF2211, 2x Turnigy 16 Ah, 40 A ESCs, DIY release, dock rev E layout', 'P1', 'MN501S', 'MN501S/22', 'turnigy16', 2, geom=dict(G22, battery_raise=-.127, gear_h=.13, skid_len=.35), status='poc',
        extra_lines=[dict(part='Battery bay rails (rev E)', name='C-channel rails + spring latch under the bottom plate for the slide-in battery cassette (dock rev D/E one-lane swap); estimate', qty=1, total_eu=10.0, shop='rotorama.com', region='EU', leg='drone', vat=True)],
        notes=CDN + ['Chosen as the POC on 17 Dec 2026 (nothing of the 20" plan had been ordered): best design under the €2,500 cap.',
                     'Dock rev E layout (17 Dec): box-first short legs (130 mm), battery cassette under the bottom plate, 4 printed PA12 landing cups as feet (prints 367 g), skids 350 mm (16/12 mm tube).',
                     'Camera layout D: nose camera + 2 down cameras on the outer side of the gear legs.'], **CD),
 design('N4c', 'Uno-22 MN6007 Li-ion cost-down: N4 + 40 A ESCs + DIY release', 'P1', 'MN6007II', 'MN6007II/22', 'flywoo9', 3, geom=G22, notes=CDN, **CD),
 design('N8c', 'Uno-22 MN501-S Li-ion x4 cost-down: MN501-S + 4x Flywoo 6S2P + 40 A ESCs + DIY release', 'P1', 'MN501S', 'MN501S/22', 'flywoo9', 4, geom=G22, notes=CDN, **CD),
 design('N5c', 'Uno-22 MN6007 Li-ion x4 cost-down: N5 + 40 A ESCs + DIY release', 'P1', 'MN6007II', 'MN6007II/22', 'flywoo9', 4, geom=G22, notes=CDN, **CD),
]
for d in OUT:
    if d['id'] == 'N3c': d['mass_g']['prints'] = 367   # rev E: PA12 landing cups (P1e variant, site planner source/dock_cad_revD)
(H / 'designs').mkdir(exist_ok=True)
for d in OUT: json.dump(d, open(H / 'designs' / f"{d['id']}.json", 'w'), indent=1)
print('wrote', [d['id'] for d in OUT])
