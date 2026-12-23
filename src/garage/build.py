#!/usr/bin/env python3
"""Build the Drone garage section: src/garage/{app.html,scene.js,ui.js,update.js,data/} -> garage/index.html + garage/version.json
(root version.json copied, same one-version-for-the-site scheme as stamp.py). Run: python3 src/garage/build.py"""
import json, re, pathlib
H = pathlib.Path(__file__).resolve().parent; D = H / 'data'; ROOT = H.parent.parent
HOME = 'https://cwalle123.github.io/cascabel-research-site/'
site = json.load(open(D / 'site_extract.json'))
opts = json.load(open(D / 'options.json'))
risks = json.load(open(D / 'risks.json'))

def frame(k, short, sub, cap, lead, asm, included):
    v = site[k]; s = v['specs']; g = v['geometry']
    return dict(name=v['name'].split(' · ')[0] if k != 'P1' else 'Santanero Uno', short=short, sub=sub, cap=cap, lead=lead, asm=asm,
                cost=v['cost']['landed_strict'], empty=s['empty_kg_incl_box_battery'], wh=s['battery_wh'],
                e20=v['performance']['e20'], r20=v['performance']['r20'], tw20=v['performance']['tw20'],
                geometry=g, included=included)

frames = {
  'P1': frame('P1', 'Santanero Uno', 'POC · quad 23″ with capsule', 2500, 12, 7, {'camera': 'cam_down_pizero', 'props': 'props_mf23pm', 'payload': 'payload_roll_floor', 'battery_swap': 'swap_top_drop', 'battery': 'pack_diamond30', 'fc': 'fc_micoair743v2', 'compute': 'compute_pizero2w', 'gear': 'gear_capsule_feet', 'dock': 'dock_landing_table'}),
  'P2': frame('P2', 'P2', 'POC · quad 18″', 2500, 5, 7, {'battery': 'pack_2x12'}),
  'H1': frame('H1', 'H1', 'Mid · hexa 17″', 3500, 6, 8, {'fc': 'fc_pixhawk_6c'}),
  'V1-1': frame('V1-1', 'V1', 'Production · hexa 16″', 5000, 7, 10,
                {'fc': 'fc_pixhawk_6c', 'battery': 'pack_2x22ss', 'battery_swap': 'swap_side_cassette', 'payload': 'payload_insulated_box'}),
}
# parts in use on Santanero Uno (capsule version, 23 Dec 2026; the old N3c record is site_extract P1_N3c): tiles get a POC tag
POC_IDS = ['swap_top_drop', 'pack_diamond30', 'fc_micoair743v2', 'compute_pizero2w', 'cam_down_pizero', 'sens_mtf01', 'payload_roll_floor', 'dock_landing_table', 'gear_capsule_feet', 'props_mf23pm']
frames['P2']['name'] = 'P2 · Quad 18″'; frames['H1']['name'] = 'H1 · Hexa 17″'; frames['V1-1']['name'] = 'V1 · Hexa 16″'

slots = [
  ('battery_swap', 'Battery swap', 'BS', 0), ('battery', 'Battery', 'BA', 0), ('fc', 'Flight controller', 'FC', 0),
  ('compute', 'Companion', 'CP', 0), ('camera', 'Camera', 'CA', 0), ('sensors', 'Sensors', 'SE', 1),
  ('comms', 'Radio links', 'RL', 1), ('payload', 'Payload release', 'PL', 0), ('dock', 'Dock', 'DK', 0),
  ('autonomy', 'Autonomy', 'AU', 0), ('safety', 'Safety', 'SA', 1), ('protection', 'Weather', 'WX', 0),
  ('gear', 'Landing gear', 'LG', 0), ('props', 'Propellers', 'PR', 0), ('tools', 'Tools', 'TL', 0)]
TAG = dict(battery_swap='Swap', battery='Battery', fc='FC', compute='Computer', camera='Camera', sensors='Sensors', comms='Radio', payload='Payload',
           dock='Dock', autonomy='Autonomy', safety='Safety', protection='Weather', gear='Gear', props='Props', tools='Tools')
slots = [dict(id=a, label=b, short=c, tag=TAG.get(a, b), multi=bool(d)) for a, b, c, d in slots]

presets = [
  dict(name='The plan', note='Santanero Uno with its landing table: what we order and build', frame='P1', sel={'sensors': ['sens_mtf01']}),
  dict(name='Marked pads (L2)', note='Down camera + rangefinder, printed marker mats, remote confirm',
       frame='P1', sel={'camera': 'cam_down_cam3', 'sensors': ['sens_lidar_tfmini'], 'autonomy': 'autonomy_l2', 'dock': 'dock_marker_mat'}),
  dict(name='Self-loading (L3)', note='Cradle at the store hooks the box; precision landing',
       frame='P1', sel={'camera': 'cam_down_cam3', 'sensors': ['sens_lidar_tfmini'], 'compute': 'compute_pi5', 'payload': 'payload_cradle_hook', 'autonomy': 'autonomy_l3', 'dock': 'dock_cradle'}),
  dict(name='Safety max', note='Parachute, flight termination, strobes, ADS-B, backup radio',
       frame='P1', sel={'safety': ['safety_parachute', 'safety_fts_module', 'safety_strobes', 'safety_buzzer_beacon'], 'sensors': ['sens_adsb', 'sens_dual_gps'], 'comms': ['comms_sik'], 'fc': 'fc_pixhawk_6c'}),
  dict(name='V1 full autonomy', note='Hexa, swap dock, L4, stereo camera, RTK, ADS-B',
       frame='V1-1', sel={'dock': 'dock_swap_dock', 'autonomy': 'autonomy_l4', 'camera': 'cam_stereo_oakd', 'compute': 'compute_pi5_hailo', 'sensors': ['sens_rtk_f9p', 'sens_adsb', 'sens_lidar_tfmini'], 'safety': ['safety_strobes', 'safety_fts_module'], 'comms': ['comms_sik'], 'protection': 'prot_coating'}),
]

# risk -> [option id or frame:ID, dLikelihood, dSeverity]
RM = {
 'bird_strike': [['safety_strobes', -1, 0], ['safety_prop_guards', 0, -1], ['cam_stereo_oakd', -1, 0], ['frame:V1-1', 0, -1], ['frame:H1', 0, -1]],
 'shot_at': [['safety_parachute', 0, -1], ['safety_fts_module', 0, -1]],
 'vandalism': [['dock_rooftop_hangar', -2, 0], ['safety_buzzer_beacon', -1, 0]],
 'theft_drone': [['safety_buzzer_beacon', -1, 0], ['comms_sat_iot', 0, -1], ['dock_rooftop_hangar', -2, 0]],
 'theft_package': [['payload_winch', -1, 0], ['payload_belly_pod', -1, 0], ['autonomy_l2', -1, 0]],
 'theft_dock': [['dock_rooftop_hangar', -2, 0], ['dock_swap_dock', -1, 0]],
 'lte_loss': [['comms_sik', -2, 0], ['comms_rfd900', -2, 0], ['comms_sat_iot', -2, 0], ['comms_elrs', -1, 0]],
 'gps_loss': [['sens_dual_gps', -1, 0], ['sens_rtk_f9p', -1, 0], ['sens_flow_matek', 0, -1], ['cam_down_cam3', 0, -1]],
 'gps_spoof': [['sens_dual_gps', -1, 0], ['sens_flow_hflow', 0, -1], ['cam_stereo_oakd', 0, -1]],
 'compass': [['sens_dual_gps', -1, 0], ['sens_rtk_f9p', -1, 0], ['fc_pixhawk_6x', -1, 0]],
 'motor_fail': [['frame:V1-1', 0, -2], ['frame:H1', 0, -2], ['safety_parachute', 0, -2], ['safety_fts_module', 0, -1]],
 'prop_fatigue': [['props_carbon', -1, 0], ['tools_field_case', -1, 0]],
 'battery_fire_flight': [['pack_liion', -1, 0], ['pack_2x22ss', -1, 0], ['safety_parachute', 0, -1]],
 'battery_fire_charge': [['dock_swap_dock', 0, -1], ['dock_rooftop_hangar', 0, -1], ['pack_2x22ss', -1, 0]],
 'battery_sag': [['pack_2x22ss', -1, 0], ['pack_liion', -1, 0], ['frame:V1-1', -1, 0], ['frame:H1', -1, 0]],
 'wind_gust': [['frame:V1-1', -1, 0], ['frame:H1', -1, 0], ['props_carbon', 0, -1]],
 'rain_salt': [['prot_coating', -1, 0], ['prot_potted', -2, 0], ['prot_canopy_petg', -1, 0], ['prot_canopy_carbon', -1, 0], ['dock_rooftop_hangar', -1, 0]],
 'sand_dust': [['prot_canopy_petg', -1, 0], ['prot_canopy_carbon', -1, 0], ['prot_coating', -1, 0]],
 'heat_elec': [['dock_rooftop_hangar', -1, 0], ['fc_cube_orange', -1, 0], ['prot_canopy_petg', -1, 0]],
 'coll_ground': [['sens_lidar_tfmini', -1, 0], ['sens_lidar_lw20', -1, 0], ['cam_stereo_oakd', -1, 0], ['sens_radar_front', -2, 0]],
 'coll_air': [['sens_adsb', -2, 0], ['safety_strobes', -1, 0], ['sens_radar_front', -1, 0]],
 'box_release': [['payload_dual_hook', -1, 0], ['payload_belly_pod', -1, 0]],
 'box_swing': [['payload_belly_pod', -2, 0], ['payload_cradle_hook', -1, 0]],
 'landing_people': [['payload_winch', -2, 0], ['cam_down_cam3', -1, 0], ['cam_stereo_oakd', -1, 0], ['autonomy_l2', -1, 0], ['safety_prop_guards', 0, -1]],
 'child_grab': [['payload_winch', -2, 0], ['safety_prop_guards', 0, -1], ['safety_buzzer_beacon', -1, 0]],
 'hijack': [['safety_fts_module', 0, -1], ['autonomy_l4', -1, 0]],
 'firmware_bug': [['fc_pixhawk_6x', -1, 0], ['fc_cube_orange', -1, 0], ['safety_fts_module', 0, -1]],
 'wrong_mission': [['autonomy_l2', -1, 0], ['autonomy_l4', -1, 0]],
 'geofence': [['sens_dual_gps', -1, 0], ['sens_rtk_f9p', -1, 0], ['safety_fts_module', 0, -1], ['sens_adsb', -1, 0]],
 'dca_ground': [['safety_parachute', -1, 0], ['safety_fts_module', -1, 0], ['sens_adsb', -1, 0], ['safety_strobes', -1, 0]],
 'noise': [['props_lownoise', -1, 0]],
 'insurance': [['safety_parachute', -1, 0], ['safety_fts_module', -1, 0]],
 'no_customer': [['payload_winch', -1, 0]],
 'wrong_address': [['cam_down_cam3', -1, 0], ['autonomy_l2', -1, 0], ['dock_marker_mat', -1, 0]],
 'vibration': [['tools_field_case', -1, 0], ['props_carbon', -1, 0]],
 'ship_damage': [['gear_fold_arms', -1, 0], ['tools_field_case', -1, 0]],
 'spares': [['tools_field_case', -1, 0]],
 'salt_motor': [['prot_coating', -1, 0], ['prot_potted', -2, 0], ['dock_rooftop_hangar', -1, 0]],
 'lipo_heat_soak': [['dock_rooftop_hangar', -1, 0], ['pack_2x22ss', -1, 0], ['prot_canopy_petg', -1, 0]],
 'med_temp': [['payload_insulated_box', -2, 0]],
 'crowd_drop': [['payload_winch', -2, 0], ['safety_buzzer_beacon', -1, 0], ['cam_down_cam3', -1, 0]],
 'tropical_squall': [['frame:V1-1', 0, -1], ['frame:H1', 0, -1], ['prot_canopy_carbon', -1, 0], ['autonomy_l2', -1, 0]],
 'headwind_range': [['pack_2x22ss', -1, 0], ['frame:V1-1', -1, 0], ['autonomy_l2', -1, 0]],
 'operator_error': [['autonomy_l3', -1, 0], ['autonomy_l4', -1, 0], ['tools_toolless', -1, 0]],
}
ids = {o['id'] for o in opts}
for k, v in RM.items():
    for e in v:
        assert e[0].startswith('frame:') or e[0] in ids, (k, e)
for p in presets:
    for s, v in p['sel'].items():
        for i in (v if isinstance(v, list) else [v]): assert i in ids, i
for f in frames.values():
    for i in f['included'].values(): assert i in ids, i
assert set(RM) <= {r['id'] for r in risks}

looks = json.load(open(D / 'looks.json'))
notes = json.load(open(D / 'slot_notes.json')) if (D / 'slot_notes.json').exists() else {}
site_model = json.load(open(D / 'pharmacy.json'))
for i in POC_IDS: assert i in ids, i
data = dict(poc=POC_IDS, site=site_model, notes=notes, looks=looks, frames=frames, slots=slots, options=opts, risks=risks, riskMap=RM, presets=presets)
code = (H / 'pocdock_mesh.js').read_text() + '\n' + (H / 'pocdock.js').read_text() + '\n' + (H / 'scene.js').read_text().replace('export function', 'function') + '\n' + (H / 'ui.js').read_text()
VER = json.load(open(ROOT / 'version.json', encoding='utf-8'))
BUILD = {'version': VER['version'], 'built': VER['built']}
upjs = (H / 'update.js').read_text().replace('__HOME_JSON__', json.dumps(HOME))
snippet = '<script>const BUILD = ' + json.dumps(BUILD) + ';\n' + upjs.replace('</', '<\\/') + '</script>'
snippet = '<style>#upPanel{position:fixed;top:64px;right:12px;width:230px;padding:12px 14px;z-index:6;font:13px Inter,sans-serif}#upPanel h4{font:600 14px "Chakra Petch";margin:0 0 6px}#upPanel p{margin:0 0 8px}#upPanel .uf{color:var(--mut);font-size:11px;margin:8px 0 0}.upb{padding:7px 10px;border-radius:9px;background:var(--ac);color:#111;font:600 13px "Chakra Petch";margin:0 4px 4px 0}</style>' + snippet

page = (H / 'app.html').read_text().replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/')).replace('__CODE__', code)
tour = '<script>' + ((ROOT / 'src/common/tour.js').read_text() + '\n' + (H / 'tour.js').read_text()).replace('</', '<\\/') + '</script>'
page = page.replace('__HOME__', HOME).replace('__UPDATE__', snippet + '\n' + tour)
out = ROOT / 'garage'; out.mkdir(exist_ok=True); (out / 'index.html').write_text(page, encoding='utf-8')
json.dump(VER, open(out / 'version.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('wrote', out / 'index.html', len(page), 'bytes, version', VER['version'])
