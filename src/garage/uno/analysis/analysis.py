#!/usr/bin/env python3
"""Santanero Uno (P1, quad 20") engineering analysis -> uno_analysis.json
Units SI unless noted. Body frame: x fwd, y left, z up, origin = bottom centre plate centre; ground at z=-0.345 m.
Methods: mass/inertia build-up, BEMT prop (fixed-point iteration) calibrated to test data, DC motor + battery model,
Glauert forward-flight trim (Newton), numerical endurance integration, beam/plate theory + Mohr circles, Euler-Bernoulli FE modal,
PX4 cascaded-control 6-DOF RK4 simulation + linear loop margins, LTE link budget, camera ray-cast coverage."""
import json, math, numpy as np
from numpy.linalg import eigh, eigvals
g0 = 9.80665
OUT = {}
CFG = json.load(open('params.json'))          # researched numbers (filled from the research agent + datasheets)
RHO = CFG['air']['rho']                         # Aruba: ~30 C, sea level

# ---------------------------------------------------------------- 1. mass, CG, inertia
def tube_m(D, d, L, rho=1550): return rho * math.pi / 4 * (D**2 - d**2) * L
parts = []   # id, name, bom, material, mass kg, pos (x,y,z), size (for own inertia: box dims)
def P(pid, name, bom, mat, m, pos, size=(0, 0, 0), est=True, note=''):
    parts.append(dict(id=pid, name=name, bom=bom, mat=mat, m=m, pos=list(pos), size=list(size), est=est, note=note))
M = CFG['mass_g']
motors = [(.279, .279), (-.279, .279), (-.279, -.279), (.279, -.279)]   # FR, BL? -> PX4 quad-x order set later
armY = .024
for i, (x, y) in enumerate(motors):
    r0, r1 = .078, math.hypot(x, y); L = r1 - r0; ux, uy = x / r1, y / r1; c = (r0 + r1) / 2
    P(f'arm{i}', f'Arm {i+1}', 'Arms (carbon tube)', 'cfrp_tube', tube_m(.025, .022, L), (ux * c, uy * c, armY), (L, .025, .025), False, '25/22 mm roll-wrapped tube')
    P(f'mount{i}', f'Motor mount {i+1}', 'Motor mounts', 'al6061', M['motor_mount'] / 1000, (x, y, armY + .015), (.07, .07, .02))
    P(f'motor{i}', f'Motor {i+1}', 'Motors', 'motor', M['motor'] / 1000, (x, y, armY + .05), (.072, .072, .05), M.get('motor_est', True))
    P(f'prop{i}', f'Prop {i+1}', 'Propellers', 'polymer_prop', M['prop'] / 1000, (x, y, armY + .09), (.508, .05, .01), M.get('prop_est', True))
    P(f'esc{i}', f'ESC {i+1}', 'ESCs', 'electronics', M['esc'] / 1000, (x * .55, y * .55, armY + .02), (.055, .028, .012), M.get('esc_est', True))
plate_m = 1550 * .3 * .3 * .002 * (1 - CFG['plate_cutout'])
P('plate_bot', 'Bottom centre plate', 'Centre plates', 'cfrp_plate', plate_m, (0, 0, 0), (.3, .3, .002), True, f"300x300x2 mm, {int(CFG['plate_cutout']*100)}% lightening cut-outs assumed")
P('plate_top', 'Top centre plate', 'Centre plates', 'cfrp_plate', plate_m, (0, 0, .045), (.3, .3, .002), True)
for s, nm in ((1, 'left'), (-1, 'right')):
    P(f'bat_{nm}', f'Battery ({nm})', 'Battery pack', 'lipo', M['battery'] / 1000, (0, .045 * s, .08), (.179, .077, .065), M.get('battery_est', True))
    P(f'down_{nm}', f'Gear downtube ({nm})', 'Landing gear tabs', 'cfrp_tube', tube_m(.025, .022, .337), (0, .24 * s, -.17), (.025, .025, .337), False)
    P(f'skid_{nm}', f'Skid ({nm})', 'Landing gear skids (16 mm tube)', 'cfrp_tube', tube_m(.016, .014, .48), (0, .24 * s, -.337), (.48, .016, .016), False)
    P(f'tee_{nm}', f'Tarot TL1802 tee ({nm})', 'Landing gear tees', 'al6061', M['tee'] / 1000, (0, .24 * s, -.33), (.05, .03, .04), M.get('tee_est', True))
    P(f'tab_{nm}', f'Gear tabs ({nm})', 'Landing gear tabs', 'cfrp_plate', .012, (0, .24 * s, .02), (.06, .03, .05))
P('fc', 'Kakute H7 V1.5', 'Flight controller', 'electronics', M['fc'] / 1000, (0, 0, .02), (.035, .035, .008), M.get('fc_est', True))
P('pdb', 'Matek FCHUB-12S PDB', 'Power distribution & wiring', 'electronics', .03, (0, 0, .008), (.06, .06, .01))
P('wiring', 'Wiring, XT90s, 10 AWG', 'Power distribution & wiring', 'copper', M['wiring'] / 1000, (0, 0, .02), (.2, .2, .02))
P('gps', 'M10 GPS + mast', 'GNSS', 'electronics', M['gps'] / 1000 + .02, (-.12, 0, .17), (.05, .05, .02), M.get('gps_est', True))
P('rid', 'Remote ID', 'Remote ID', 'electronics', .012, (-.1, .08, .05), (.04, .03, .015))
P('pi', 'Raspberry Pi 3A+', 'Companion (MAVLink-LTE bridge)', 'electronics', .023, (.07, 0, .025), (.065, .056, .012), False)
P('lte', 'Huawei E3372 LTE stick', 'LTE modem', 'electronics', .03, (.1, -.06, .025), (.088, .028, .012))
P('cam', 'Nose camera OV5647 + mount', 'Camera', 'electronics', .012, (.23, 0, -.01), (.025, .025, .01))
P('release', 'Servo box release', 'Automatic box release (servo pin)', 'al6061', .06, (0, 0, -.015), (.05, .03, .03))
P('guides', 'PETG skid guides + bracket', 'Box guides and release bracket', 'petg', .045, (0, 0, -.2), (.4, .48, .02))
P('straps', 'Kevlar battery straps + tray', 'Manual quick-release battery tray', 'kevlar', .06, (0, 0, .09), (.2, .22, .08))
P('prints', 'PETG covers, cassette guides', '3D prints (non-structural: covers, cassette guides, GPS mast)', 'petg', M['prints'] / 1000, (0, 0, .06), (.3, .3, .05))
P('hardware', 'Screws, standoffs, clamps', 'Motor mounts', 'steel', .08, (0, 0, .02), (.3, .3, .05))
P('box', 'Delivery box 40x30x25 (empty) + PP straps', 'Box strapping kit (consumable)', 'cardboard', M['box'] / 1000, (0, 0, -.155), (.4, .3, .25))
P('payload', 'Payload (design 2.0 kg)', '-', 'payload', 2.0, (0, 0, -.18), (.3, .2, .15), False)
mt = sum(p['m'] for p in parts)
cg = np.sum([np.array(p['pos']) * p['m'] for p in parts], 0) / mt
I = np.zeros((3, 3))
for p in parts:
    r = np.array(p['pos']) - cg; a, b, c = p['size']; m = p['m']
    Io = np.diag([m * (b * b + c * c) / 12, m * (a * a + c * c) / 12, m * (a * a + b * b) / 12])
    if p['id'].startswith('arm'):   # rotate slender arm about z by its heading
        th = math.atan2(p['pos'][1], p['pos'][0]); R = np.array([[math.cos(th), -math.sin(th), 0], [math.sin(th), math.cos(th), 0], [0, 0, 1]]); Io = R @ Io @ R.T
    I += Io + m * (np.dot(r, r) * np.eye(3) - np.outer(r, r))
OUT['mass'] = dict(parts=[{k: (round(v, 4) if isinstance(v, float) else v) for k, v in p.items()} for p in parts], total_kg=round(mt, 3),
                   empty_kg=round(mt - 2.0, 3), site_empty_kg=7.41, cg_m=[round(v, 4) for v in cg], inertia_kgm2=[[round(v, 4) for v in r] for r in I])
print(f"mass {mt:.2f} kg, empty {mt-2:.2f}, CG {cg.round(3)}, Ixx {I[0,0]:.3f} Iyy {I[1,1]:.3f} Izz {I[2,2]:.3f}")

# ---------------------------------------------------------------- 2. propeller: BEMT, calibrated
PR = CFG['prop']; R = PR['D'] / 2; B = 2
def bemt(rpm, V=0.0, rho=RHO, n=30):
    """axial BEMT + Prandtl tip loss, induced velocity by relaxed fixed-point per annulus. Generic 20in multirotor blade geometry."""
    om = rpm * 2 * math.pi / 60; rs = np.linspace(.15 * R, .98 * R, n); dr = rs[1] - rs[0]; T = Q = 0.0
    for r in rs:
        x = r / R; c = R * (0.06 + 0.083 * (x - .15) / .15) if x < .3 else R * (0.085 - 0.045 * (x - .3) / .7)
        beta = math.atan(PR['pitch'] / (2 * math.pi * r)); vi = 2.0
        for _ in range(80):
            phi = math.atan2(V + vi, om * r); al = beta - phi
            cl = min(max(5.7 * (al + math.radians(2.5)), -1.0), 1.2); cd = .013 + 1.0 * al * al
            W2 = (V + vi) ** 2 + (om * r) ** 2
            dT = .5 * rho * W2 * B * c * (cl * math.cos(phi) - cd * math.sin(phi))
            fF = B / 2 * (R - r) / (r * max(math.sin(phi), 1e-4)); F = 2 / math.pi * math.acos(min(1.0, math.exp(-fF)))
            vn = (-V + math.sqrt(V * V + max(dT, 0) / (math.pi * r * rho * max(F, .05)))) / 2
            if abs(vn - vi) < 1e-6: break
            vi = .5 * vi + .5 * vn
        dQ = .5 * rho * W2 * B * c * (cl * math.sin(phi) + cd * math.cos(phi)) * r
        T += dT * dr; Q += dQ * dr
    return T, Q
# calibrate BEMT to measured static points (rpm, thrust g, power W at prop shaft or electrical) -> scale factors kT, kQ
cal = PR['test']   # list of {rpm, thrust_g, power_w(elec)} ; motor eff assumed for shaft
rpm_grid = np.linspace(1000, 8000, 36)
TQ = np.array([bemt(r) for r in rpm_grid])
kT = kQ = 1.0
if cal:
    rT = [c['thrust_g'] * g0 / 1000 / (np.interp(c['rpm'], rpm_grid, TQ[:, 0]) * PR.get('rho_test', RHO) / RHO) for c in cal if c.get('rpm')]
    rP = [c['power_w'] * CFG['motor']['eta_shaft'] / (np.interp(c['rpm'], rpm_grid, TQ[:, 1]) * c['rpm'] * 2 * math.pi / 60) for c in cal if c.get('rpm') and c.get('power_w')]
    if rT: kT = float(np.median(rT))
    if rP: kQ = float(np.median(rP))
TQ[:, 0] *= kT
CT = TQ[:, 0] / (RHO * (rpm_grid / 60) ** 2 * PR['D'] ** 4); CP = TQ[:, 1] * 2 * math.pi / (RHO * (rpm_grid / 60) ** 2 * PR['D'] ** 5)
ct0, cp0 = float(np.median(CT[10:])), float(np.median(CP[10:]))
def thrust(rpm, rho=RHO): return ct0 * rho * (rpm / 60) ** 2 * PR['D'] ** 4
def torque(rpm, rho=RHO): return cp0 / (2 * math.pi) * rho * (rpm / 60) ** 2 * PR['D'] ** 5
OUT['prop'] = dict(CT=round(ct0, 5), CP=round(cp0, 5), kT=round(kT, 3), kQ=round(kQ, 3), curve=[dict(rpm=int(r), T_N=round(float(thrust(r)), 2), Q_Nm=round(float(torque(r)), 4)) for r in rpm_grid[::3]])

# ---------------------------------------------------------------- 3. motor + battery
MO = CFG['motor']; Kv = MO['kv']; Rm = MO['Rm']; I0 = MO['I0']; Kt = 60 / (2 * math.pi * Kv)
BA = CFG['battery']; Rb = BA['R_pack'] / 2       # 2 packs in parallel
def motor_op(rpm):
    Q = torque(rpm); Iq = Q / Kt + I0; Vm = rpm / Kv + Iq * Rm; return Iq, Vm, Iq * Vm
# calibrate torque scale so electrical power matches the 20x6.5 / 340KV 6S pull-test class (thrust g -> W at 22.2 V, rho 1.225)
PW = CFG['prop']['power_test']
def _err(k):
    global cp0
    cp_s = cp0; cp0 = cp_base * k; e = 0
    for tg, w in PW:
        T = tg * g0 / 1000 * RHO / 1.225; r = float(np.interp(T, [thrust(x) for x in rpm_grid], rpm_grid)); e += (motor_op(r)[2] / .97 - w) / w
    cp0 = cp_s; return e
cp_base = cp0; lo_, hi_ = .3, 5
for _ in range(50):
    mid = (lo_ + hi_) / 2; lo_, hi_ = (mid, hi_) if _err(mid) < 0 else (lo_, mid)
kQ = lo_; cp0 = cp_base * kQ
OUT['prop']['CP'] = round(cp0, 5); OUT['prop']['kQ'] = round(kQ, 3); OUT['prop']['src'] = CFG['prop']['src'] + '; power calibrated to ' + CFG['prop']['power_src']
OUT['prop']['curve'] = [dict(rpm=int(r), T_N=round(float(thrust(r)), 2), Q_Nm=round(float(torque(r)), 4), P_el_W=round(motor_op(r)[2] / .97)) for r in rpm_grid[::3]]
def ocv(soc):  # LiPo 6S open-circuit voltage vs state of charge (typical curve)
    s = np.array([0, .05, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]); v = np.array([3.27, 3.61, 3.69, 3.73, 3.77, 3.8, 3.84, 3.87, 3.92, 3.98, 4.06, 4.18]) * 6
    return float(np.interp(soc, s, v))
W = mt * g0; Th = W / 4
rpm_h = float(np.interp(Th, [thrust(r) for r in rpm_grid], rpm_grid))
Ih, Vh, Ph = motor_op(rpm_h); eta_esc = .95
P_av = CFG['avionics_w']
P_hover = 4 * Ph / eta_esc + P_av
def max_thrust(soc=.5):  # full throttle: ESC duty 1 -> V_motor = V_batt - sag
    lo, hi = 1000, 9000
    for _ in range(50):
        r = (lo + hi) / 2; Iq, Vm, _p = motor_op(r); Vb = ocv(soc) - 4 * Iq * Rb - Iq * .003
        lo, hi = (r, hi) if Vm < Vb * .97 else (lo, r)
    Iq, Vm, Pm = motor_op(lo); return thrust(lo), lo, Iq, Pm
Tm_full, rpm_max, I_max, P_max = max_thrust(.95); Tm_empty, rpm_max_e, _, _ = max_thrust(.15)
_r = rpm_grid if True else None
rpm50 = float(np.interp(50.0, [motor_op(r)[0] for r in np.linspace(1500, rpm_max, 200)], np.linspace(1500, rpm_max, 200))); T50 = thrust(rpm50)
OUT['propulsion'] = dict(hover_rpm=round(rpm_h), hover_thrust_per_motor_N=round(Th, 2), hover_current_per_motor_A=round(Ih, 1),
    hover_power_total_W=round(P_hover), g_per_W=round(Th / g0 * 1000 / (Ph / eta_esc), 2), max_thrust_per_motor_N_full=round(Tm_full, 1),
    max_thrust_per_motor_N_low=round(Tm_empty, 1), max_rpm=round(rpm_max), max_current_per_motor_A=round(I_max, 1),
    TW_full=round(4 * Tm_full / W, 2), TW_low=round(4 * Tm_empty / W, 2), site_TW=2.13, throttle_hover=round(math.sqrt(Th / Tm_full), 2),
    esc_rating_A=50, esc_margin=round(50 / I_max, 2), TW_at_50A=round(4 * T50 / W, 2), u_at_50A=round(rpm50 / rpm_max, 2), motor_rec_esc_A=80, pack_C_at_max=round(4 * I_max / 2 / BA['Ah'], 1), pack_C_rating=20,
    tip_mach_max=round(rpm_max / 60 * 2 * math.pi * R / 349, 3), disk_loading_Nm2=round(Th / (math.pi * R * R), 1))
print('propulsion', OUT['propulsion'])

# endurance by numerical integration of SoC (hover and cruise) to 20% reserve
def endurance(P_elec_fn, soc_end=.2, dt=1.0):
    soc, t, E = 1.0, 0.0, 0.0; Ah = 2 * BA['Ah'] * BA['usable_cap']
    while soc > soc_end and t < 7200:
        P = P_elec_fn(); V = ocv(soc); I = P / V
        for _ in range(3): V = ocv(soc) - I * Rb; I = P / V
        soc -= I * dt / 3600 / Ah; t += dt; E += P * dt
    return t / 60, E / 3600

# ---------------------------------------------------------------- 4. aerodynamics: drag (CFD) + forward-flight trim (Glauert)
CFD = {}
try: _cb = json.load(open('cfd_cube.json')); CUBE_CD = _cb['CdA_m2'] / _cb['frontal_m2']   # Cd on the voxelised area, same basis as the drone
except Exception: CUBE_CD = None
for k in ('p0', 'p15'):
    try: CFD[k] = json.load(open(f'cfd_{k}.json'))
    except Exception: CFD[k] = None
# component drag build-up (Hoerner): frontal area x Cd per item, crossflow principle for the 45-deg arms, +10 % interference
BUILD = [('box 30x25 face, L/D 1.3', .30 * .25, .95), ('2 battery packs', .154 * .065, .95), ('plates + avionics stack', .30 * .05, .9), ('4 motors (rear 50 % shadowed)', 3 * .069 * .04, .8),
         ('4 arms at 45 deg (crossflow)', 4 * .317 * .025 * math.sin(math.pi / 4) ** 2, 1.2 * math.sin(math.pi / 4)), ('2 gear downtubes', 2 * .025 * .33, 1.2), ('tees, GPS mast, camera, release', .009, 1.0)]
CdA_build = 1.1 * sum(a * c for _, a, c in BUILD); A_true = sum(a for _, a, _ in BUILD)
corr = (CUBE_CD / 1.05) if CUBE_CD else 1.0     # solver check: plain cube in the same grid vs wind-tunnel Cd ~1.05
def cfd_cda(k):   # bias-corrected and rescaled from the voxel frontal area (thin parts come out ~1 cell too thick) to the true one
    c = CFD[k]; return c['CdA_m2'] / corr * A_true / CFD['p0']['frontal_m2'] if (c and CFD['p0']) else None   # same level-attitude scale for both
CdA_cfd0, CdA_cfd15 = cfd_cda('p0'), cfd_cda('p15')
ratio15 = (CdA_cfd15 / CdA_cfd0) if (CdA_cfd0 and CdA_cfd15) else 1.15
CdA_nom = CdA_cfd0 or CdA_build
CdA0 = CdA_nom; CdA15 = CdA_nom * ratio15
ClA15 = CFD['p15']['ClA_m2'] if CFD['p15'] else 0
def CdA(alpha_deg): return CdA0 + (CdA15 - CdA0) * (alpha_deg / 15) ** 2 if alpha_deg < 15 else CdA15 * (1 + .01 * (alpha_deg - 15))
A_disk = math.pi * R * R; sigma = B * .055 * R / (math.pi * R * R) * R  # approx solidity
def forward(V, extra_W=0.0):
    """trim at airspeed V: solve tilt a (nose-down) so T sin a = D, T cos a = W; Glauert induced vel per rotor by Newton.
    Interference: rotors share the free stream (no wake overlap model) -> optimistic at low V, flagged."""
    Wt = W + extra_W; a = 0.0
    for _ in range(40):
        D = .5 * RHO * V * V * CdA(math.degrees(a)); a_new = math.atan2(D, Wt); a = .5 * a + .5 * a_new
    Tt = math.hypot(Wt, .5 * RHO * V * V * CdA(math.degrees(a))); T1 = Tt / 4
    vh = math.sqrt(T1 / (2 * RHO * A_disk)); vi = vh
    for _ in range(60):   # Newton on f(vi)= vi - vh^2/sqrt((V cos a)^2+(V sin a + vi)^2)
        Vx, Vz = V * math.cos(a), V * math.sin(a); s = math.sqrt(Vx * Vx + (Vz + vi) ** 2)
        f = vi - vh * vh / s; df = 1 + vh * vh * (Vz + vi) / s ** 3; vi -= f / df
    k_ind = 1.15; mu = V * math.cos(a) / (rpm_h * 2 * math.pi / 60 * R)
    P_i = k_ind * T1 * (vi + V * math.sin(a))
    P0 = (Ph * MO['eta_shaft'] - k_ind * T1 * vh) * (1 + 4.65 * mu * mu)   # profile from hover balance
    P_rotor = P_i + max(P0, 0)
    P_el = 4 * P_rotor / MO['eta_shaft'] / eta_esc + P_av
    return dict(V=V, tilt_deg=math.degrees(a), T_motor_N=T1, P_el_W=P_el, vi=vi, mu=mu)
# scale motor efficiency at hover to match the motor model exactly
MO['eta_shaft'] = torque(rpm_h) * rpm_h * 2 * math.pi / 60 / Ph
Vs = np.arange(0, 26.01, .5)
if CdA_cfd0:
    _c0, _c15 = CdA0, CdA15; CdA0, CdA15 = CdA_build, CdA_build * ratio15; FFc = [forward(v) for v in Vs]; CdA0, CdA15 = _c0, _c15
else: FFc = []
FF = [forward(v) for v in Vs]
Pv = np.array([f['P_el_W'] for f in FF])
i_be = int(np.argmin(Pv)); V_be = Vs[i_be]
# best range speed vs headwind w (min energy per ground km)
winds = np.arange(0, 14.1, 1.0); best = []
for w in winds:
    ok = Vs > w + .5; e = np.where(ok, Pv / np.maximum(Vs - w, .1), np.inf); j = int(np.argmin(e))
    best.append(dict(headwind_ms=float(w), best_airspeed_ms=float(Vs[j]), ground_ms=float(Vs[j] - w), Wh_per_km=round(float(e[j] / 3.6), 1),
                     Wh_per_km_at_14ms=round(float(Pv[np.searchsorted(Vs, 14)] / max(14 - w, .1) / 3.6), 1) if w < 13 else None))
# max airspeed: required thrust per motor <= 80 % of max (keeps 20 % for attitude control), tilt <= 35 deg (MPC_TILTMAX_AIR default 45)
Vmax = 0
for f in FF:
    if f['T_motor_N'] <= .8 * min(Tm_empty, T50) and f['tilt_deg'] <= 35: Vmax = f['V']
t_hover, E_hover = endurance(lambda: P_hover)
f14 = forward(14.0)
t_cr, E_cr = endurance(lambda: f14['P_el_W'])
rng_cr = t_cr * 60 * 14 / 1000
OUT['aero'] = dict(cfd=CFD, CdA0=round(CdA0, 4), CdA15=round(CdA15, 4), CdA_nom=round(CdA_nom, 4), CdA_build=round(CdA_build, 4), A_true=round(A_true, 4), ratio15=round(ratio15, 3), build=[dict(item=a, A=round(b, 4), Cd=round(c, 2)) for a, b, c in BUILD],
    CdA_cfd_corr=round(CdA_cfd0, 4) if CdA_cfd0 else None, CdA_cfd15_corr=round(CdA_cfd15, 4) if CdA_cfd15 else None, cube_Cd=round(CUBE_CD, 3) if CUBE_CD else None, power_curve_cfd=[dict(V=float(f['V']), P=round(f['P_el_W'])) for f in FFc], wh_per_km_14=round(float(Pv[np.searchsorted(Vs, 14)] / 14 / 3.6), 1), power_curve=[dict(V=float(f['V']), P=round(f['P_el_W']), tilt=round(f['tilt_deg'], 1), T=round(f['T_motor_N'], 1)) for f in FF],
    best_endurance_speed_ms=float(V_be), min_power_W=round(float(Pv[i_be])), best_range_by_wind=best, max_airspeed_ms=float(Vmax),
    hover_endurance_min=round(t_hover, 1), cruise14_endurance_min=round(t_cr, 1), cruise14_range_km=round(rng_cr, 1),
    cruise14_power_W=round(f14['P_el_W']), cruise14_tilt_deg=round(f14['tilt_deg'], 1), site_endurance_min=28.1, site_radius_km=6.1, site_wind_ms=27.8)
print('aero', {k: v for k, v in OUT['aero'].items() if k not in ('power_curve', 'best_range_by_wind', 'cfd')})

# mission radius: climb 60 m @3 m/s, cruise out (with payload), 60 s hover + land + drop, climb empty, cruise back, land, 20 % SoC reserve
def mission_radius(V=14.0, payload=2.0, wind=0.0):
    Wl = W; We = W - payload * g0
    def seg_energy(Pfun, t): return Pfun * t
    def P_at(V, Wt):
        global W
        W0 = W; W = Wt; p = forward(V)['P_el_W']; W = W0; return p
    def P_hov(Wt): return P_hover * (Wt / W) ** 1.5
    lo, hi = 0.5, 30.0
    for _ in range(40):
        d = (lo + hi) / 2 * 1000
        E = P_hov(Wl) * (20 + 60) + P_at(V, Wl) * d / max(V - wind, .5) + P_hov(Wl) * 90 + P_hov(We) * 25 + P_at(V, We) * d / (V + wind) + P_hov(We) * 60
        Euse = 2 * BA['Ah'] * BA['usable_cap'] * .8 * ocv(.55)  # Wh*3600 below
        lo, hi = (d / 1000, hi) if E / 3600 < Euse else (lo, d / 1000)
    return lo
OUT['aero']['mission_radius_km'] = {f'{w} m/s': round(mission_radius(14, 2.0, w), 1) for w in (0, 5, 8, 10)}
print('radius', OUT['aero']['mission_radius_km'])
json.dump(OUT, open('uno_partial.json', 'w'))

# ---------------------------------------------------------------- 5. structures: materials, load cases, stresses, Mohr circles
MAT = {
 'cfrp_tube': dict(name='CFRP roll-wrapped tube (Easy Composites)', E=70e9, G=4.5e9, rho=1550, st=600e6, sc=450e6, tu=70e6, kind='composite', src='typical roll-wrapped 3K/UD tube; conservative'),
 'cfrp_plate': dict(name='3K woven carbon plate 2 mm', E=55e9, G=4e9, rho=1550, st=600e6, sc=500e6, tu=90e6, bearing=350e6, kind='composite', src='woven 0/90 laminate, typical'),
 'al6061': dict(name='Aluminium 6061-T6', E=68.9e9, G=26e9, rho=2700, sy=276e6, su=310e6, se=96.5e6, kind='ductile', src='ASM / MMPDS typical'),
 'petg': dict(name='PETG, FDM printed', E=2.0e9, rho=1270, sy=50e6, sz=30e6, kind='ductile', src='XY 50 MPa, between layers ~30 MPa'),
 'steel': dict(name='Stainless A2-70 (M3 screws)', E=193e9, rho=8000, sy=450e6, su=700e6, kind='ductile', src='ISO 3506'),
 'nylon': dict(name='Nylon 6.6 cable tie 7.6 mm', rated_N=534, kind='rated', src='120 lb / 54 kg class'),
 'pp': dict(name='PP strap 12 x 0.55 mm', rated_N=1275, kind='rated', src='130 kg break (kit spec)'),
 'kevlar': dict(name='Kevlar strap 20 mm', rated_N=4000, kind='rated', src='typical 20 mm aramid webbing'),
}
def tube_props(D, d): I = math.pi / 64 * (D**4 - d**4); return dict(A=math.pi / 4 * (D * D - d * d), I=I, J=2 * I, c=D / 2)
ARM = tube_props(.025, .022); SKID = tube_props(.016, .014); DOWN = ARM; SLEEVE = tube_props(.020, .016)
L_arm = math.hypot(.279, .279) - .20     # free length from clamp edge to motor axis
J_rot = 2 * (1 / 3) * .059 * R * R * .85 + .0004   # 2 x 59 g blades (tapered: 0.85) + hub + bell   # rotor (2 blades + bell) polar inertia
om_max = rpm_max * 2 * math.pi / 60; p_max = math.radians(220)              # MC_ROLLRATE_MAX default 220 deg/s
def mohr(sx, sy=0.0, txy=0.0):
    c = (sx + sy) / 2; r = math.hypot((sx - sy) / 2, txy); return dict(sx=sx/1e6, sy=sy/1e6, txy=txy/1e6, s1=(c + r)/1e6, s2=(c - r)/1e6, c=c/1e6, r=r/1e6, tmax=r/1e6)
def fos(mat, sx, sy=0.0, txy=0.0):
    m = MAT[mat]
    if m['kind'] == 'ductile':
        vm = math.sqrt(sx * sx - sx * sy + sy * sy + 3 * txy * txy); return m['sy'] / max(vm, 1), 'von Mises vs yield'
    if m['kind'] == 'rated': return 99, 'rated'
    s = sx; st = m['st'] if s >= 0 else m['sc']
    return 1 / max(math.sqrt((s / st) ** 2 + (txy / m['tu']) ** 2 + (sy / st) ** 2), 1e-9), 'max-stress interaction (Tsai-Hill form)'
# landing: energy method, skid = simply supported on its ends (worst case: uneven ground), load at the tee
k_skid = 48 * MAT['cfrp_tube']['E'] * SKID['I'] / .48 ** 3; k_gear = 2 * k_skid
LS = []
def landing(v):
    E = .5 * mt * v * v; d = math.sqrt(2 * E / k_gear + (mt * g0 / k_gear) ** 2) + mt * g0 / k_gear; F = k_gear * d
    return F, d, F / (mt * g0)
cases = []
def add(pid, part, mat, lc, desc, sx, sy=0.0, txy=0.0, extra=None):
    f, crit = fos(mat, sx, sy, txy); cases.append(dict(part_id=pid, part=part, mat=mat, lc=lc, desc=desc, mohr=mohr(sx, sy, txy), fos=round(f, 2), crit=crit, **(extra or {})))
# arm: LC hover, LC max thrust + max roll rate gyroscopic torsion, LC hard landing (motor inertia)
for lc, T, Qm, pr, n in (('LC1 hover', Th, torque(rpm_h), 0, 1), ('LC2 full thrust + 220 deg/s roll', Tm_full, torque(rpm_max), p_max, 1)):
    M1 = T * L_arm; M2 = Qm; Mres = math.hypot(M1, M2); sx = Mres * ARM['c'] / ARM['I']
    Tg = J_rot * om_max * pr * math.cos(math.pi / 4) if pr else 0; txy = Tg * ARM['c'] / ARM['J']
    add('arm0', 'Arm (root at clamp)', 'cfrp_tube', lc, f'bending {Mres:.1f} Nm (thrust {M1:.1f} + motor torque {M2:.2f}), gyro torsion {Tg:.2f} Nm', sx, 0, txy,
        dict(defl_mm=round(T * L_arm ** 3 / (3 * MAT['cfrp_tube']['E'] * ARM['I']) * 1000, 2)))
LDG = {}
for lc, v in (('LC4 normal landing 0.7 m/s (MPC_LAND_SPEED)', .7), ('LC5 hard landing 1.5 m/s', 1.5), ('LC6 drop 1 m after power loss (4.4 m/s)', 4.43)):
    F, d, n = landing(v); Fs = F / 2; Mmid = Fs * .48 / 4; LDG[v] = dict(F_N=round(F), defl_mm=round(d * 1000, 1), n_g=round(n, 1))
    # skid at tee edge (sleeve 25 mm wide shares inner 77 %): moment at x=0.0125 from centre
    Ms = Fs / 2 * (.24 - .0125); add('skid_left', 'Skid (beside the tee)', 'cfrp_tube', lc, f'F_total {F:.0f} N ({n:.1f} g), skid deflection {d*1000:.0f} mm, M {Ms:.1f} Nm', Ms * SKID['c'] / SKID['I'])
    # tee sleeve: EI share
    EIs, EIk = MAT['al6061']['E'] * SLEEVE['I'], MAT['cfrp_tube']['E'] * SKID['I']; Mt = Mmid * EIs / (EIs + EIk)
    add('tee_left', 'TL1802 tee sleeve', 'al6061', lc, f'sleeve carries {EIs/(EIs+EIk)*100:.0f}% of {Mmid:.1f} Nm', Mt * SLEEVE['c'] / SLEEVE['I'])
    # downtube at socket: axial Fs + lateral friction 0.5*Fs * 0.337 m (sideways drift)
    Mlat = .5 * Fs * .337 if v < 4 else .5 * Fs * .337; sx = -Fs / DOWN['A'] - Mlat * DOWN['c'] / DOWN['I']
    add('down_left', 'Gear downtube (socket)', 'cfrp_tube', lc, f'axial {Fs:.0f} N + side friction moment {Mlat:.1f} Nm (mu 0.5)', sx)
    # top plate under battery inertia (simply supported square 240 mm, uniform), Navier coeff 0.2874 (nu .3) -> biaxial
    q = 2 * CFG['mass_g']['battery'] / 1000 * n * g0 / .24 ** 2; s = .2874 * q * .24 ** 2 / .002 ** 2
    add('plate_top', 'Top plate (under batteries)', 'cfrp_plate', lc, f'battery {2*CFG["mass_g"]["battery"]/1000:.1f} kg x {n:.1f} g, q {q/1000:.1f} kPa', s, s)
    # battery strap holds packs on rebound (assume 50 % rebound)
    add('straps', 'Kevlar battery straps', 'kevlar', lc, 'rebound 50 % of landing g', 0, extra=dict(load_N=round(.5 * n * 2 * CFG['mass_g']['battery'] / 1000 * g0)))
    cases[-1]['fos'] = round(MAT['kevlar']['rated_N'] * 2 / max(cases[-1]['load_N'], 1), 1); cases[-1]['crit'] = 'rated load (2 straps)'
# plate clamp couple + bolts (LC2)
M_root = Tm_full * (L_arm + .06); Fc = M_root / .047; add('plate_bot', 'Plate at arm clamp (bearing, 2 x M3)', 'cfrp_plate', 'LC2 full thrust + 220 deg/s roll', f'clamp couple {Fc:.0f} N between plates 47 mm apart', Fc / 2 / (.003 * .002))
cases[-1]['fos'] = round(MAT['cfrp_plate']['bearing'] / (Fc / 2 / (.003 * .002)), 1); cases[-1]['crit'] = 'bearing strength'
add('hardware', 'M3 clamp screw (shear)', 'steel', 'LC2 full thrust + 220 deg/s roll', f'{Fc/2:.0f} N per screw, single shear, A_s 5.03 mm2', 0, 0, Fc / 2 / 5.03e-6)
# payload chain, LC8: (box + payload) x 2.5 g
mb = 2.0 + CFG['mass_g']['box'] / 1000; Fb = mb * 2.5 * g0
d_pin = .003; Mp = Fb * .006 / 4 * 2   # 6 mm span, conservative x2
add('release', 'Release pin (6061, 3 mm)', 'al6061', 'LC8 box 2.5 g', f'{Fb:.0f} N on the pin, span 6 mm', 32 * Mp / (math.pi * d_pin ** 3), 0, 4 / 3 * Fb / 2 / (math.pi * d_pin ** 2 / 4))
add('box', 'Cable-tie loop (2 legs)', 'nylon', 'LC8 box 2.5 g', f'{Fb:.0f} N shared by 2 legs', 0, extra=dict(load_N=round(Fb)))
cases[-1]['fos'] = round(2 * MAT['nylon']['rated_N'] / Fb, 1); cases[-1]['crit'] = 'rated loop load'
add('box', 'PP straps (2 crossed)', 'pp', 'LC8 box 2.5 g', f'{Fb:.0f} N over 4 strap legs', 0, extra=dict(load_N=round(Fb)))
cases[-1]['fos'] = round(4 * MAT['pp']['rated_N'] / Fb, 0); cases[-1]['crit'] = 'rated break load'
Fg = mb * g0 * math.tan(math.radians(35)); Mg = Fg * .02
add('guides', 'PETG skid guide tab', 'petg', 'LC9 box swing at 35 deg tilt', f'{Fg:.0f} N lateral, 20 mm lever, 15 x 4 mm tab', Mg / (.015 * .004 ** 2 / 6))
cases[-1]['fos'] = round(MAT['petg']['sz'] / (Mg / (.015 * .004 ** 2 / 6)), 1); cases[-1]['crit'] = 'yield between layers (30 MPa)'
# prop blade root centrifugal (informative)
Fcent = (CFG['mass_g']['prop'] / 2000) * .09 * om_max ** 2
OUT['structures'] = dict(materials=MAT, cases=cases, landing=LDG, k_gear_Nm=round(k_gear), blade_root_centrifugal_N=round(Fcent),
                         box_clearance_mm=65, gear_defl_vs_box={str(k): v['defl_mm'] < 65 for k, v in LDG.items()})

# ---------------------------------------------------------------- 6. vibration: FE beam modal (arm + motor/prop tip), torsion mode
def beam_modes(EI, mu, L, mtip, Jtip, ne=20):
    le = L / ne; n = 2 * (ne + 1); K = np.zeros((n, n)); Mm = np.zeros((n, n))
    k = EI / le ** 3 * np.array([[12, 6 * le, -12, 6 * le], [6 * le, 4 * le * le, -6 * le, 2 * le * le], [-12, -6 * le, 12, -6 * le], [6 * le, 2 * le * le, -6 * le, 4 * le * le]])
    m = mu * le / 420 * np.array([[156, 22 * le, 54, -13 * le], [22 * le, 4 * le * le, 13 * le, -3 * le * le], [54, 13 * le, 156, -22 * le], [-13 * le, -3 * le * le, -22 * le, 4 * le * le]])
    for e in range(ne): i = 2 * e; K[i:i + 4, i:i + 4] += k; Mm[i:i + 4, i:i + 4] += m
    Mm[-2, -2] += mtip; Mm[-1, -1] += Jtip
    K, Mm = K[2:, 2:], Mm[2:, 2:]           # clamped root
    from scipy.linalg import eigh as geigh
    w2 = geigh(K, Mm, eigvals_only=True); return np.sqrt(np.abs(w2[:3])) / (2 * math.pi)
mtip = (CFG['mass_g']['motor'] + CFG['mass_g']['prop'] + CFG['mass_g']['motor_mount']) / 1000
f_bend = beam_modes(MAT['cfrp_tube']['E'] * ARM['I'], ARM['A'] * 1550, L_arm, mtip, mtip * .03 ** 2)
kt = MAT['cfrp_tube']['G'] * ARM['J'] / L_arm; Jt = .5 * J_rot + CFG['mass_g']['motor'] / 1000 * (.05 ** 2 + .036 ** 2 / 4) + CFG['mass_g']['prop'] / 1000 * .09 ** 2
f_tors = math.sqrt(kt / Jt) / (2 * math.pi)
f1p_h, f1p_max = rpm_h / 60, rpm_max / 60
OUT['vibration'] = dict(arm_bending_Hz=[round(float(f), 1) for f in f_bend], arm_torsion_Hz=round(f_tors, 1), rotor_1P_hover_Hz=round(f1p_h, 1),
    blade_pass_hover_Hz=round(2 * f1p_h, 1), rotor_1P_range_Hz=[round(rpm_h * .75 / 60, 1), round(f1p_max, 1)], blade_pass_range_Hz=[round(rpm_h * .75 / 30, 1), round(2 * f1p_max, 1)],
    clamp_note='clamp compliance lowers both modes 10-25 %; check with PX4 log FFT')
print('vib', OUT['vibration'])
print('fos', [(c['part'], c['lc'][:4], c['fos']) for c in cases])
json.dump(OUT, open('uno_partial.json', 'w'))

# ---------------------------------------------------------------- 7. control: linear loop margins (roll rate) + 6-DOF PX4-cascade sim
Jxx, Jyy, Jzz = I[0, 0], I[1, 1], I[2, 2]
dQdw = 2 * torque(rpm_h) / (rpm_h * 2 * math.pi / 60)
tau_m = J_rot / (Kt * Kt / Rm + dQdw)                      # motor-prop speed time constant (voltage driven, linearised)
u_h = rpm_h / rpm_max; dTdu = 2 * Th / u_h; dQdu = 2 * torque(rpm_h) / u_h
arm_y = .279; G_roll = 4 * arm_y * dTdu * .5 / Jxx; G_yaw = 4 * dQdu * .5 / Jzz   # rad/s^2 per unit normalised torque
def loop(Pg, Ig, Dg, G, w, fc_gyro=40, fc_d=30, Td=.004):
    s = 1j * w; lpf = 1 / (1 + s / (2 * math.pi * fc_gyro)); lpd = 1 / (1 + s / (2 * math.pi * fc_d))
    C = Pg + Ig / s + Dg * s * lpd
    return C * G / s / (tau_m * s + 1) * np.exp(-s * Td) * lpf
def margins(Pg, Ig, Dg, G):
    w = np.logspace(-1, 3, 4000); L = loop(Pg, Ig, Dg, G, w); mag = np.abs(L); ph = np.unwrap(np.angle(L))
    i = np.where(np.diff(np.sign(mag - 1)))[0]; wc = w[i[0]] if len(i) else float('nan'); pm = 180 + math.degrees(ph[i[0]]) if len(i) else float('nan')
    j = np.where(np.diff(np.sign(ph + math.pi)))[0]; gm = -20 * math.log10(mag[j[0]]) if len(j) else float('inf'); w180 = w[j[0]] if len(j) else None
    bode = [dict(w=round(float(a), 3), mag_db=round(float(20 * math.log10(b)), 2), ph=round(float(math.degrees(c)), 1)) for a, b, c in zip(w[::40], mag[::40], ph[::40])]
    return dict(wc_rad=round(float(wc), 2), fc_Hz=round(float(wc / 2 / math.pi), 2), PM_deg=round(float(pm), 1), GM_dB=round(float(gm), 1), bode=bode)
PX4 = dict(MC_ROLLRATE_P=.15, MC_ROLLRATE_I=.2, MC_ROLLRATE_D=.003, MC_ROLL_P=6.5, MC_YAWRATE_P=.2, MC_YAWRATE_I=.1, MC_YAW_P=2.8,
           MPC_XY_P=.95, MPC_Z_P=1.0, MPC_XY_VEL_P_ACC=1.8, MPC_XY_VEL_I_ACC=.4, MPC_XY_VEL_D_ACC=.2, MPC_Z_VEL_P_ACC=4.0, MPC_Z_VEL_I_ACC=2.0)
m_def = margins(PX4['MC_ROLLRATE_P'], PX4['MC_ROLLRATE_I'], PX4['MC_ROLLRATE_D'], G_roll)
# search gains for PM >= 50 deg, GM >= 8 dB, max crossover
bestg = None
for Pg in np.linspace(.03, .3, 28):
    for Dg in np.linspace(0, .012, 13):
        mg = margins(Pg, Pg * 1.0, Dg, G_roll)
        if mg['PM_deg'] >= 50 and mg['GM_dB'] >= 8 and (bestg is None or mg['wc_rad'] > bestg[3]['wc_rad']): bestg = (Pg, Pg, Dg, mg)
m_yaw = margins(PX4['MC_YAWRATE_P'], PX4['MC_YAWRATE_I'], 0, G_yaw)
OUT['control'] = dict(tau_motor_s=round(tau_m, 3), J_rotor=round(J_rot, 5), u_hover=round(u_h, 2), G_roll=round(G_roll, 1), G_yaw=round(G_yaw, 2),
    roll_default=m_def, roll_suggested=dict(P=round(bestg[0], 3), I=round(bestg[1], 3), D=round(bestg[2], 4), **bestg[3]), yaw_default=m_yaw, px4_defaults=PX4,
    yaw_accel_max=round(G_yaw * .5, 2), roll_accel_max=round(G_roll * .5, 1))
print('ctrl', {k: v for k, v in OUT['control'].items() if k not in ('roll_default', 'roll_suggested', 'yaw_default', 'px4_defaults')},
      'def', {k: m_def[k] for k in ('fc_Hz', 'PM_deg', 'GM_dB')}, 'sug', {k: OUT['control']['roll_suggested'][k] for k in ('P', 'D', 'fc_Hz', 'PM_deg', 'GM_dB')})

def qmul(a, b):
    w1, x1, y1, z1 = a; w2, x2, y2, z2 = b
    return np.array([w1*w2-x1*x2-y1*y2-z1*z2, w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2])
def q2R(q):
    w, x, y, z = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-w*z), 2*(x*z+w*y)], [2*(x*y+w*z), 1-2*(x*x+z*z), 2*(y*z-w*x)], [2*(x*z-w*y), 2*(y*z+w*x), 1-2*(x*x+y*y)]])
MP = np.array([[.279, -.279], [-.279, .279], [.279, .279], [-.279, -.279]])  # PX4 quad-x order 1 FR, 2 BL, 3 FL, 4 BR; FLU body (x fwd, y left)
SPIN = np.array([1, 1, -1, -1])   # +1 = CCW seen from above (motors 1,2), reaction torque -z
def simulate(T_end, sp_fn, wind_fn, gains, dt=.002, rec=.05):
    """NED-free simple world frame: x north, y east, z up. state p,v,q,w,rpm. PX4-like cascade at dt."""
    p = np.zeros(3); v = np.zeros(3); q = np.array([1., 0, 0, 0]); om = np.zeros(3); rpm = np.full(4, rpm_h)
    iv = np.zeros(3); vprev = np.zeros(3); ir = np.zeros(3); gf = np.zeros(3); gprev = np.zeros(3); dfilt = np.zeros(3); out = []; t = 0.0; nrec = 0
    a_g = math.exp(-2 * math.pi * 40 * dt); a_d = math.exp(-2 * math.pi * 30 * dt)
    while t < T_end:
        ps, yaw_sp, vff = sp_fn(t); Rb = q2R(q)
        # position -> velocity -> acceleration (PX4 mc_pos_control)
        vs = np.array([PX4['MPC_XY_P'] * (ps[0] - p[0]), PX4['MPC_XY_P'] * (ps[1] - p[1]), PX4['MPC_Z_P'] * (ps[2] - p[2])])
        h = math.hypot(vs[0], vs[1]); vs[:2] *= min(1, 12 / max(h, 1e-6)); vs[2] = min(max(vs[2], -1.5), 3.0)
        vs[:2] += vff[:2]
        ev = vs - v; iv += ev * dt; iv = np.clip(iv, -5, 5)
        acc = np.array([PX4['MPC_XY_VEL_P_ACC'] * ev[0] + PX4['MPC_XY_VEL_I_ACC'] * iv[0] - PX4['MPC_XY_VEL_D_ACC'] * 0,
                        PX4['MPC_XY_VEL_P_ACC'] * ev[1] + PX4['MPC_XY_VEL_I_ACC'] * iv[1],
                        PX4['MPC_Z_VEL_P_ACC'] * ev[2] + PX4['MPC_Z_VEL_I_ACC'] * iv[2]])
        thr = acc + np.array([0, 0, g0]); tilt = math.atan2(math.hypot(thr[0], thr[1]), thr[2])
        if tilt > math.radians(45): k = math.tan(math.radians(45)) * thr[2] / math.hypot(thr[0], thr[1]); thr[:2] *= k
        zb = thr / np.linalg.norm(thr); xc = np.array([math.cos(yaw_sp), math.sin(yaw_sp), 0]); yb = np.cross(zb, xc); yb /= np.linalg.norm(yb); xb = np.cross(yb, zb)
        Rd = np.column_stack([xb, yb, zb]); Re = .5 * (Rd.T @ Rb - Rb.T @ Rd); eR = np.array([Re[2, 1], Re[0, 2], Re[1, 0]])
        T_sp = np.dot(thr, Rb[:, 2]) * mt                                       # collective (N)
        rate_sp = np.clip(-np.array([gains['att'] * eR[0], gains['att'] * eR[1], PX4['MC_YAW_P'] * eR[2]]), -math.radians(220), math.radians(220))
        gf = a_g * gf + (1 - a_g) * om; er = rate_sp - gf; ir += er * dt; ir = np.clip(ir, -.3, .3)
        d = (gf - gprev) / dt; gprev = gf.copy(); dfilt = a_d * dfilt + (1 - a_d) * d
        tq = np.array([gains['P'] * er[0] + gains['I'] * ir[0] - gains['D'] * dfilt[0], gains['P'] * er[1] + gains['I'] * ir[1] - gains['D'] * dfilt[1],
                       PX4['MC_YAWRATE_P'] * er[2] + PX4['MC_YAWRATE_I'] * ir[2]])
        u0 = math.sqrt(max(T_sp / 4, 0) / thrust(rpm_max))                     # collective command (thrust-linearised)
        u = u0 + .5 * (np.sign(MP[:, 1]) * tq[0] - np.sign(MP[:, 0]) * tq[1] - SPIN * tq[2])
        u = np.clip(u, .08, 1.0)
        rpm += (u * rpm_max - rpm) * dt / tau_m
        Tm = np.array([thrust(r) for r in rpm]); Qm = np.array([torque(r) for r in rpm])
        Mx = np.sum(MP[:, 1] * Tm); My = -np.sum(MP[:, 0] * Tm); Mz = -np.sum(SPIN * Qm)
        wv = wind_fn(t); va = v - wv; D = -.5 * RHO * CdA(15) * np.linalg.norm(va) * va
        F = Rb @ np.array([0, 0, Tm.sum()]) + D - np.array([0, 0, mt * g0])
        v += F / mt * dt; p += v * dt
        Jv = np.array([Jxx, Jyy, Jzz]); om += (np.array([Mx, My, Mz]) - np.cross(om, Jv * om)) / Jv * dt
        q = q + .5 * qmul(q, np.array([0, *om])) * dt; q /= np.linalg.norm(q); t += dt
        if t >= nrec * rec:
            nrec += 1; r_, p_, y_ = math.atan2(Rb[2, 1], Rb[2, 2]), -math.asin(max(-1, min(1, Rb[2, 0]))), math.atan2(Rb[1, 0], Rb[0, 0])
            out.append([round(t, 3), *[round(float(x), 3) for x in p], *[round(float(x), 3) for x in v], round(math.degrees(r_), 2), round(math.degrees(p_), 2), round(math.degrees(y_), 2),
                        *[round(float(x), 3) for x in u], round(float(np.degrees(om[0])), 1)])
    return out
gd = dict(P=PX4['MC_ROLLRATE_P'], I=PX4['MC_ROLLRATE_I'], D=PX4['MC_ROLLRATE_D'], att=PX4['MC_ROLL_P'])
gs = dict(P=bestg[0], I=bestg[1], D=bestg[2], att=PX4['MC_ROLL_P'])
def gust(t, base=8.0, amp=6.0, t0=5.0, dur=2.0):
    g = base * (1 - math.exp(-t / 1.0)); 
    if t0 < t < t0 + dur: g += amp * .5 * (1 - math.cos(2 * math.pi * (t - t0) / dur))
    return np.array([0, g, 0])
import time as _t; t0_ = _t.time()
SIM = {}
def traj(t, d=100.0, vm=14.0, a=3.0, t0=1.0):   # PX4-like auto trajectory: trapezoid, MPC_ACC_HOR 3 m/s^2, cruise 14 m/s
    t = t - t0; ta = vm / a; da = .5 * a * ta * ta; tc = (d - 2 * da) / vm
    if t <= 0: x, v = 0, 0
    elif t < ta: x, v = .5 * a * t * t, a * t
    elif t < ta + tc: x, v = da + vm * (t - ta), vm
    elif t < 2 * ta + tc: s_ = t - ta - tc; x, v = da + vm * tc + vm * s_ - .5 * a * s_ * s_, vm - a * s_
    else: x, v = d, 0
    return np.array([x, 0, 0]), 0, np.array([v, 0, 0])
SIM['step_x50'] = dict(desc='100 m leg at 14 m/s with PX4-style trajectory (accel 3 m/s^2), suggested rate gains', cols='t x y z vx vy vz roll pitch yaw u1 u2 u3 u4 p_dps',
                       data=simulate(16, traj, lambda t: np.zeros(3), gs))
SIM['gust'] = dict(desc='hover; trade wind ramps to 8 m/s from the east + 6 m/s 1-cosine gust at t=5 s (Aruba squall-like)', cols=SIM['step_x50']['cols'],
                   data=simulate(12, lambda t: (np.zeros(3), 0, np.zeros(3)), gust, gs))
def rate_step(Pg, Ig, Dg, T=1.0, dt=.0005, Td=.004):
    w = wf = wd = wdp = 0.0; ir = 0.0; tq_m = 0.0; buf = [0.0] * int(Td / dt); out = []; ag = math.exp(-2*math.pi*40*dt); ad = math.exp(-2*math.pi*30*dt); wp = 0.0
    for k in range(int(T / dt)):
        sp = math.radians(60); wf = ag * wf + (1 - ag) * w; e = sp - wf; ir += e * dt; d = (wf - wp) / dt; wp = wf; wd = ad * wd + (1 - ad) * d
        cmd = Pg * e + Ig * ir - Dg * wd; buf.append(cmd); c = buf.pop(0); tq_m += (c - tq_m) * dt / tau_m; w += G_roll * tq_m * dt
        if k % 10 == 0: out.append([round(k * dt, 4), round(math.degrees(w), 2)])
    return out
SIM['rate_step'] = dict(desc='roll-rate step to 60 deg/s (linear rate loop: motor lag, gyro LPF 40 Hz, D LPF 30 Hz, 4 ms delay)',
                        default=rate_step(PX4['MC_ROLLRATE_P'], PX4['MC_ROLLRATE_I'], PX4['MC_ROLLRATE_D']), suggested=rate_step(bestg[0], bestg[1], bestg[2]))
print('sim s', round(_t.time() - t0_, 1))
ss = SIM['step_x50']['data']; gg = SIM['gust']['data']
OUT['dynamics'] = dict(sims=SIM, step_overshoot_m=round(max(r[1] for r in ss) - 100, 2), step_track_err_m=round(max(abs(r[1] - traj(r[0])[0][0]) for r in ss), 2),
                       step_max_tilt=round(max(abs(r[8]) for r in ss), 1), gust_max_dev_m=round(max(math.hypot(r[1], r[2]) for r in gg), 2),
                       gust_max_u=round(max(max(r[10:14]) for r in gg), 2), gust_min_u=round(min(min(r[10:14]) for r in gg), 2),
                       step_sat=round(sum(1 for r in ss if max(r[10:14]) >= .999) / len(ss) * 100, 1))
print('dyn', {k: v for k, v in OUT['dynamics'].items() if k != 'sims'})
json.dump(OUT, open('uno_partial.json', 'w'))

# ---------------------------------------------------------------- 8. cameras: ray-cast ground coverage with box occlusion, GSD, stereo
CAMS = CFG['camera']; HF, VF = math.radians(CAMS['hfov']), math.radians(CAMS['vfov'])
def cam(pos, yaw_deg, depress_deg, name):   # optical axis: heading yaw, depressed below horizon by depress (90 = straight down)
    y, d = math.radians(yaw_deg), math.radians(depress_deg); f = np.array([math.cos(d) * math.cos(y), math.cos(d) * math.sin(y), -math.sin(d)])
    up = np.array([0, 0, 1.0]) if abs(depress_deg) < 89 else np.array([math.cos(y), math.sin(y), 0]); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    return dict(pos=np.array(pos), f=f, r=r, u=u, name=name, yaw=yaw_deg, dep=depress_deg)
BOX = (np.array([-.2, -.15, -.28]), np.array([.2, .15, -.03]))
def ray_box(o, d, lo=BOX[0], hi=BOX[1]):
    with np.errstate(divide='ignore', invalid='ignore'):
        t1, t2 = (lo - o) / d, (hi - o) / d
    tmin = np.nanmax(np.minimum(t1, t2)); tmax = np.nanmin(np.maximum(t1, t2)); return tmax >= max(tmin, 1e-6)
def sees(c, pt):
    d = pt - c['pos']; n = np.linalg.norm(d); d = d / n; z = d @ c['f']
    if z <= 0: return False
    if abs(math.atan2(d @ c['r'], z)) > HF / 2 or abs(math.atan2(d @ c['u'], z)) > VF / 2: return False
    return not ray_box(c['pos'], d)
nose = cam((.23, 0, -.01), 0, 30, 'nose (today)')
CONF = {
 'A': dict(name='Today: nose camera only', cams=[nose]),
 'B': dict(name='+2 cameras on the skid tees, straight down (stereo, 0.48 m)', cams=[nose, cam((0, .24, -.325), 0, 90, 'left tee'), cam((0, -.24, -.325), 0, 90, 'right tee')]),
 'C': dict(name='+4 cameras on the skid ends, 15 deg outward', cams=[nose] + [cam((sx * .24, sy * .24, -.33), math.degrees(math.atan2(sy, sx)), 75, f'skid {"front" if sx>0 else "rear"} {"left" if sy>0 else "right"}') for sx in (1, -1) for sy in (1, -1)]),
}
GROUND = -.345
def coverage(conf, h, half=4.0, n=41):
    xs = np.linspace(-half, half, n); cnt = np.zeros((n, n), int)
    for i, x in enumerate(xs):
        for j, y in enumerate(xs):
            pt = np.array([x, y, GROUND - h]); cnt[j, i] = sum(sees(c, pt) for c in conf['cams'][1:] if True) + (2 if sees(conf['cams'][0], pt) and False else 0)
            if sees(conf['cams'][0], pt): cnt[j, i] += 10           # tens digit = nose view
    disk = [(i, j) for i, x in enumerate(xs) for j, y in enumerate(xs) if math.hypot(x, y) <= 1.5]
    any_ = sum(1 for i, j in disk if cnt[j, i] > 0) / len(disk); st = sum(1 for i, j in disk if cnt[j, i] % 10 >= 2) / len(disk)
    under = all(cnt[j, i] > 0 for i, x in enumerate(xs) for j, y in enumerate(xs) if abs(x) <= .2 and abs(y) <= .15)
    return dict(grid=cnt.tolist(), half=half, n=n, touchdown_disk_seen=round(any_ * 100), touchdown_disk_stereo=round(st * 100), under_box_seen=bool(under))
cov = {k: dict(name=v['name'], cams=[dict(name=c['name'], pos=c['pos'].round(3).tolist(), yaw=c['yaw'], dep=c['dep']) for c in v['cams']],
               h={str(h): coverage(v, h) for h in (2, 5, 10)}) for k, v in CONF.items()}
fpx = CAMS['stream_w'] / (2 * math.tan(HF / 2))
OUT['cameras'] = dict(configs=cov, hfov=CAMS['hfov'], vfov=CAMS['vfov'], stream=f"{CAMS['stream_w']}x{CAMS['stream_h']}", f_px=round(fpx),
    gsd_cm={str(h): round(h / fpx * 100, 2) for h in (2, 5, 10, 30, 60)},
    stereo_dz_cm={str(h): round(h * h * .25 / (fpx * .48) * 100, 1) for h in (2, 5, 10, 15)},
    blur_mm_8ms={'descent 0.7 m/s': 5.6, 'drift 2 m/s': 16.0}, hw_options=CAMS['options'])
for k, v in cov.items(): print('cov', k, {h: (c['touchdown_disk_seen'], c['touchdown_disk_stereo'], c['under_box_seen']) for h, c in v['h'].items()})

# ---------------------------------------------------------------- 9. telecom: LTE uplink budget vs distance/height (3GPP-style antenna, Shannon w/ implementation loss)
LT = CFG['lte']
def bs_gain(elev_deg):   # 3GPP TR 36.814 vertical pattern, 17 dBi max, 6 deg downtilt, 10 deg beamwidth, 20 dB side-lobe floor
    return 17 - min(12 * ((elev_deg + 6) / 10) ** 2, 20)
def ul_throughput(d_m, h_m, f_mhz=LT['f_mhz'], mast=30.0):
    dist = math.hypot(d_m, h_m - mast); fspl = 20 * math.log10(dist / 1000) + 20 * math.log10(f_mhz) + 32.44
    extra = 0 if h_m > 40 else 10                      # near-ground: clutter/shadowing ~10 dB; above roofs ~LoS
    el = math.degrees(math.atan2(h_m - mast, d_m)); Pr = 23 - 3 + bs_gain(el) - fspl - extra
    best = (0, 0)
    for N in range(1, 51):
        snr = Pr - 10 * math.log10(N) - (-174 + 10 * math.log10(180e3) + 5) - LT['iot_db']
        eff = min(.6 * math.log2(1 + 10 ** (snr / 10)), 4.4) if snr > -6 else 0
        tp = N * 180e3 * eff * .75                       # overhead (control, DMRS)
        if tp > best[0]: best = (tp, N)
    return best[0] / 1e6, Pr, el
link = {str(h): [dict(d_km=d, Mbps=round(ul_throughput(d * 1000, h)[0], 2), Prx_dBm=round(ul_throughput(d * 1000, h)[1], 1)) for d in (.5, 1, 2, 3, 5, 8)] for h in (5, 30, 60, 120)}
need = 1.5 * 1.3 + .05
OUT['telecom'] = dict(link=link, video_need_Mbps=round(need, 2), lte=LT, latency_ms=CFG['latency_ms'],
    data_per_25min_MB=[round(.8 * 1500 / 8), round(1.5 * 1500 / 8)], mavlink=dict(uart_baud=921600, uart_kBps=92, stream_kBps=[5, 20]))
print('link 60m', link['60'])

# ---------------------------------------------------------------- 10. summary text (numbers pulled from above)
br = OUT['aero']['best_range_by_wind']
for b in br: b['ok'] = b['best_airspeed_ms'] <= OUT['aero']['max_airspeed_ms'] and b['headwind_ms'] <= 12
k1, k0 = np.polyfit([b['headwind_ms'] for b in br[:11]], [b['best_airspeed_ms'] for b in br[:11]], 1)
OUT['aero']['rule'] = f"{k0:.0f} m/s + {k1:.2f} x headwind (fit over 0-10 m/s)"
cf0 = CFD['p0']
OUT['aero']['cfd_note'] = (f"Solver check: the same code on a plain 0.4 m cube gives Cd {CUBE_CD:.2f} against about 1.05 from wind tunnels, so it is off by {abs(CUBE_CD/1.05-1)*100:.0f} % and we correct for that. "
    f"On the drone it gives CdA {cf0['CdA_m2']:.3f} m2 raw; scaled from the voxel frontal area ({cf0['frontal_m2']:.3f} m2, thin parts come out about one cell too thick) to the true {A_true:.3f} m2 that is {CdA_cfd0:.3f} m2. "
    f"A handbook build-up (Hoerner, part by part) gives only {CdA_build:.3f} m2: it misses how the box, gear and motors disturb each other's flow. We use the CFD value for all performance numbers and show the handbook curve as the optimistic bound."
    + (f" Pitching 15 deg nose-down raises drag by {(ratio15-1)*100:.0f} %." if CFD['p15'] else '')) if (cf0 and CUBE_CD) else 'CFD not run.'
p_ = OUT['propulsion']; st_ = OUT['structures']; vb = OUT['vibration']; ct = OUT['control']; dy = OUT['dynamics']; cm = OUT['cameras']; ae = OUT['aero']
def fos_of(part, lc): return min(c['fos'] for c in st_['cases'] if c['part'].startswith(part) and c['lc'].startswith(lc))
OUT['summary'] = dict(
 findings=[
  ['warn', f"<b>Heavier than the site model:</b> {mt:.2f} kg at take-off vs {7.41+2:.2f} kg. The researched parts (X6212S 310 g, MF2009 blades 59 g each, packs 1,855 g) add up higher than the earlier estimate. Weigh the real drone once built."],
  ['bad', f"<b>ESCs are marginal at full throttle:</b> at 100 % throttle each X6212S pulls {CFG['prop']['max_test'][1]:.0f} A on a 20x6.5 prop (SunnySky's own test) and about {p_['max_current_per_motor_A']:.0f} A on the larger MF2009 (our model); the XRotor Pro is rated 50 A and SunnySky recommends 80 A. Fix: cap PX4 throttle at {p_['u_at_50A']:.2f} (MPC_THR_MAX), which still leaves T/W {p_['TW_at_50A']:.2f}, or fit 80 A ESCs."],
  ['ok', f"<b>Plenty of thrust:</b> hover at {p_['throttle_hover']:.2f} throttle ({p_['hover_rpm']:.0f} rpm, {p_['hover_power_total_W']:.0f} W). Even ESC-limited, T/W {p_['TW_at_50A']:.2f} beats the usual 1.8-2.0 rule for payload drones."],
  ['warn', f"<b>Endurance and radius are below the site:</b> {ae['hover_endurance_min']:.1f} min hover to 20 % reserve (site {ae['site_endurance_min']} min). Delivery radius at 14 m/s: {ae['mission_radius_km']['0 m/s']} km calm, <b>{ae['mission_radius_km']['8 m/s']} km in an 8 m/s trade wind</b> (site {ae['site_radius_km']} km)."],
  ['bad', f"<b>The '100 km/h wind' claim does not hold:</b> holding position needs airspeed = wind speed. With 35 deg max tilt and 20 % thrust kept for control the drone holds about {ae['max_airspeed_ms']:.0f} m/s ({ae['max_airspeed_ms']*3.6:.0f} km/h). Set the go/no-go at ~12 m/s sustained and 15 m/s gusts for the POC."],
  ['ok', f"<b>Arms, plates, screws and the box chain are strong:</b> arm FoS {fos_of('Arm','LC2'):.0f} at full thrust plus a 220 deg/s roll; release pin {fos_of('Release','LC8'):.1f}; cable-tie loop {fos_of('Cable','LC8'):.0f}. The airframe is sized by stiffness and vibration, not strength."],
  ['bad', f"<b>The skids are the weak link:</b> FoS {fos_of('Skid','LC4'):.1f} at a normal 0.7 m/s landing, <b>{fos_of('Skid','LC5'):.2f}</b> at 1.5 m/s and {fos_of('Skid','LC6'):.2f} in a 1 m drop (they break, the box survives: deflection stays under the 65 mm gap only up to ~1.5 m/s). Use 16/12 mm tube or foam feet, keep MPC_LAND_SPEED at 0.5 m/s, and treat the skids as a cheap crash fuse."],
  ['warn', f"<b>Resonance risk on the arms:</b> arm torsion ~{vb['arm_torsion_Hz']} Hz and first bending ~{vb['arm_bending_Hz'][0]} Hz sit inside the rotor's 1P ({vb['rotor_1P_range_Hz'][0]}-{vb['rotor_1P_range_Hz'][1]} Hz) and 2P ({vb['blade_pass_range_Hz'][0]}-{vb['blade_pass_range_Hz'][1]} Hz) ranges. Balance the props, check the first hover log's FFT, and turn on PX4's dynamic notch (IMU_GYRO_FFT_EN)."],
  ['info', f"<b>PX4 defaults fly it, but softly:</b> roll-rate bandwidth {ct['roll_default']['fc_Hz']} Hz with {ct['roll_default']['PM_deg']} deg phase margin. Raising P to {ct['roll_suggested']['P']} and D to {ct['roll_suggested']['D']} gives {ct['roll_suggested']['fc_Hz']} Hz with {ct['roll_suggested']['PM_deg']} deg margin. Spin-up lag of the big props ({ct['tau_motor_s']*1000:.0f} ms) is the limit. Yaw is weak ({ct['yaw_accel_max']:.1f} rad/s2): keep yaw rates low."],
  ['ok', f"<b>Gusts are handled:</b> in the 6-DOF sim an 8 m/s trade wind plus a 6 m/s gust moves the hovering drone {dy['gust_max_dev_m']} m; a 100 m leg at 14 m/s tracks within {dy['step_track_err_m']} m with up to {dy['step_max_tilt']} deg tilt."],
  ['bad', f"<b>The nose camera cannot see where it lands:</b> 0 % of the touchdown circle is visible at any height; the box blocks the view down. Two cheap cameras on the skid tees see {cm['configs']['B']['h']['5']['touchdown_disk_seen']} % of it from 5 m, including under the box, and give stereo depth (±{cm['stereo_dz_cm']['5']} cm at 5 m)."],
  ['ok', f"<b>The video link has margin:</b> a 720p stream needs ~{OUT['telecom']['video_need_Mbps']} Mbit/s; the LTE uplink budget above the roofs is tens of Mbit/s within 3 km of a mast. Watch for handovers and downlink interference at height (3GPP TR 36.777); keep the drone below ~120 m."],
 ],
 actions=[
  f"Set <code>MPC_THR_MAX</code> = {p_['u_at_50A']:.2f} (ESC current) or buy 80 A ESCs.",
  "Thicker skids (16/12 mm) or rubber/foam feet; <code>MPC_LAND_SPEED</code> 0.5 m/s; add the downward rangefinder (open item) so the last metres are slow and measured.",
  "Two downward cameras on the skid tees (layout B): full view under the drone + stereo depth for landing-spot checks.",
  "First hover: PX4 autotune, then check vibration (Flight Review) for the arm modes; enable the FFT notch.",
  "Cruise at the best-range airspeed for the wind (table in Aerodynamics) instead of a fixed 14 m/s.",
  "Weigh every part on arrival and rerun this page's script with the real masses.",
 ],
 params=[
  ['MC_ROLLRATE_P / MC_PITCHRATE_P', '0.15', str(ct['roll_suggested']['P']), 'heavier, slower airframe needs more gain'],
  ['MC_ROLLRATE_I / MC_PITCHRATE_I', '0.2', str(ct['roll_suggested']['I']), 'keep I ~ P'],
  ['MC_ROLLRATE_D / MC_PITCHRATE_D', '0.003', str(ct['roll_suggested']['D']), 'phase lead against motor lag'],
  ['MPC_THR_MAX', '1.0', f"{p_['u_at_50A']:.2f}", 'keeps each ESC at or below 50 A'],
  ['MPC_THR_HOVER', '0.5', f"{p_['throttle_hover']:.2f}", 'hover throttle from the model'],
  ['MPC_TILTMAX_AIR', '45', '35', 'protects the thrust reserve for control'],
  ['MPC_LAND_SPEED', '0.7', '0.5', 'skid FoS at 0.7 m/s is only ' + f"{fos_of('Skid','LC4'):.1f}"],
  ['MC_YAWRATE_MAX', '200', '60', 'yaw authority is small with 20" props'],
  ['IMU_GYRO_FFT_EN', '0', '1', 'dynamic notch for arm/prop vibration'],
  ['IMU_GYRO_CUTOFF', '40', '30', 'big props: lower noise band'],
  ['THR_MDL_FAC', '0', '0.3', 'thrust ~ rpm^2 linearisation, tune on bench'],
  ['COM_DL_LOSS_T', '10', '10 (RTL)', 'LTE link loss: return home'],
 ],
 limits=[
  f"Wind: about {ae['max_airspeed_ms']:.0f} m/s is the most it can hold; plan POC flights below 12 m/s sustained.",
  f"Range: {ae['mission_radius_km']['8 m/s']} km radius in typical trade wind with 2 kg; less in squalls.",
  "No redundancy: a quad loses control if one motor or ESC fails (no parachute fitted).",
  "Cannot see below itself today (nose camera only); landing relies on GPS (~2-3 m error) and the barometer.",
  "No rangefinder: PX4 crawls the last 5 m at slow speed or guesses height from the barometer.",
  "Skids break in hard landings above ~1.5 m/s (by design they are the cheapest part to replace).",
  "Not weatherproof: no conformal coating on the ESCs, salt air will corrode them over months.",
  "LTE only: no backup radio, so a dead zone means a failsafe return, not a human taking over.",
 ],
 methods=[
  ['Mass & inertia', 'Part-by-part build-up from datasheets and geometry; parallel-axis theorem for the inertia tensor.'],
  ['Propeller', 'Blade-element momentum theory with Prandtl tip loss (fixed-point iteration per annulus), thrust scaled to T-Motor MF2009 rpm/thrust points, power scaled to a 20 x 6.5 / 340KV 6S pull test.'],
  ['Motor & battery', 'DC motor model (Kv, 18 mOhm, no-load current), ESC 95 %, 6S LiPo open-circuit curve with pack resistance; state of charge integrated in 1 s steps.'],
  ['Aerodynamics', 'Own D3Q19 lattice-Boltzmann LES in C (momentum-exchange drag) + Hoerner component build-up; forward flight by Glauert induced velocity (Newton iteration) and a profile-power term.'],
  ['Structures', 'Euler-Bernoulli beams, Navier plate solution, energy method for landing, Mohr circles; CFRP by max-stress interaction, metals and PETG by von Mises.'],
  ['Vibration', 'Finite-element beam (20 Hermite elements) eigenvalue problem for arm bending; torsion from GJ/L and rotor inertia; Campbell diagram.'],
  ['Control', 'Linearised roll-rate loop (motor lag, gyro/D filters, delay) for margins; nonlinear 6-DOF quaternion simulation with a PX4-style cascade at 500 Hz.'],
  ['Vision & link', 'Ray-casting of camera frusta with box occlusion; stereo depth from baseline and pixel disparity; LTE uplink budget with the 3GPP TR 36.814 antenna pattern and Shannon capacity with implementation loss.'],
 ],
 assumptions=[
  "Plate lightening 30 %, wiring 220 g, box 380 g: weigh them.",
  "Arm clamp treated as rigid; a real clamp lowers the arm modes by 10-25 %.",
  "Landing on uneven ground (skid on its two ends) is the worst case; flat concrete is gentler on the skids.",
  "CFRP tube strengths are typical roll-wrapped values (600 MPa tension, 70 MPa shear); the supplier's data sheet should replace them.",
  "Air at 30 C and sea level (rho 1.155 kg/m3) for everything flown in Aruba.",
  "LTE cell mast 30 m high, 6 deg downtilt; the real SETAR/Digicel site map decides coverage.",
 ],
 sources=[['T-Motor MF2009', 'https://store.tmotor.com/product/mf2009-polymer-folding-prop.html'], ['SunnySky X6212S', 'https://balticdrones.eu/products/motor-sunnysky-x6212s-340kv'],
  ['20x6.5 / 340KV pull test', 'https://rcdrone.top/products/sunnysky-x5212s-motormotor'], ['Turnigy 16000 6S 20C', 'https://hobbyking.com/turnigy-high-capacity-16000mah-6s-20c-lipo-pack-w-xt90.html'],
  ['PX4 parameter reference', 'https://docs.px4.io/main/en/advanced_config/parameter_reference.html'], ['PX4 MC tuning', 'https://docs.px4.io/main/en/config_mc/pid_tuning_guide_multicopter.html'],
  ['3GPP TR 36.777 (aerial UEs)', 'https://www.3gpp.org/ftp/Specs/archive/36_series/36.777/'], ['SimScale', 'https://www.simscale.com/'], ['OpenFOAM', 'https://www.openfoam.com/']],
)
json.dump(OUT, open('uno_analysis.json', 'w'), separators=(',', ':'))
print('wrote', len(json.dumps(OUT)) // 1024, 'kB')
