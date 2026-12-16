#!/usr/bin/env python3
"""Run engine.py on every design: full analysis at 2.0 kg + a QUICK payload sweep 0-2.5 kg; writes out/<id>.json and out/compare.json.
usage: python3 run_all.py [id ...]     (no ids = all designs/*.json)"""
import json, os, sys, subprocess, pathlib, concurrent.futures as cf
H = pathlib.Path(__file__).resolve().parent; os.chdir(H); (H / 'out').mkdir(exist_ok=True)
ids = sys.argv[1:] or sorted(p.stem for p in (H / 'designs').glob('*.json'))
PAY = [round(.25 * k, 2) for k in range(11)]
def job(id_, pl=None):
    env = dict(os.environ); out = f'out/{id_}.json'
    if pl is not None: env.update(PAYLOAD=str(pl), QUICK='1'); out = f'/tmp/sw_{id_}_{pl}.json'
    r = subprocess.run([sys.executable, 'engine.py', f'designs/{id_}.json', out], env=env, capture_output=True, text=True)
    if r.returncode: raise SystemExit(f'{id_} {pl}: {r.stderr[-800:]}')
    return out
with cf.ThreadPoolExecutor(2) as ex:
    list(ex.map(lambda a: job(*a), [(i, None) for i in ids] + [(i, p) for i in ids for p in PAY]))
rows = []
for i in ids:
    full = json.load(open(f'out/{i}.json')); full['sweep'] = [json.load(open(f'/tmp/sw_{i}_{p}.json')) for p in PAY]
    json.dump(full, open(f'out/{i}.json', 'w'), separators=(',', ':'))
    a, p_, c = full['aero'], full['propulsion'], full['cost']
    rows.append(dict(id=i, name=full['design']['name'], status=json.load(open(f'designs/{i}.json')).get('status'), landed=c['landed'], mass=full['mass']['total_kg'],
        e20=a['hover_endurance_min'], r0=a['mission_radius_km']['0 m/s'], r8=a['mission_radius_km']['8 m/s'], tw=p_['TW_at_50A'], vmax=a['max_airspeed_ms'], Wh=p_['battery_Wh'],
        hoverW=p_['hover_power_total_W'], gW=p_['g_per_W'], req=[r['ok'] for r in full['requirements']], n_ok=sum(r['ok'] for r in full['requirements']),
        meets_core=full['requirements'][0]['ok'] and full['requirements'][2]['ok'], parts=json.load(open(f'designs/{i}.json'))['parts'],
        e_by_payload=[s['hover_min'] for s in full['sweep']]))
json.dump(dict(rows=rows, req_keys=[r['k'] for r in full['requirements']], payloads=PAY), open('out/compare.json', 'w'), indent=1)
for r in sorted(rows, key=lambda r: -r['e20']): print(f"{r['id']:5} €{r['landed']:5} {r['mass']:5.2f}kg {r['e20']:5.1f}min r0 {r['r0']:4} r8 {r['r8']:4} TW {r['tw']:4} vmax {r['vmax']:4} {r['n_ok']}/8 {r['name'][:60]}")
