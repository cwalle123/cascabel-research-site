// Drone engineering page (garage/uno): sections, charts, Mohr circles, landing-spot demo, design switcher, payload slider. Data: window.UNO + ./data/<id>.json (src/garage/eng).
import * as M3 from './model.js';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const f1 = v => (+v).toFixed(1), f0 = v => Math.round(+v).toLocaleString('en-US'), f2 = v => (+v).toFixed(2);
const SC = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)'];
const st = f => { const c = M3.fosCls(f); const lab = { ok: 'OK', warn: 'thin', ser: 'below 1.5', bad: 'fails' }[c]; return `<span class="st ${c}"><i></i>${f >= 99 ? '≫10' : f2(f)} <small class="mut">${lab}</small></span>`; };

/* ---------- tiny SVG line chart with crosshair tooltip ---------- */
function lineChart(el, o) {
  const W = 640, H = o.h || 260, L = 52, R = 16, T = 12, B = 38;
  const all = o.series.flatMap(s => s.pts); const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = o.xMin ?? Math.min(...xs), x1 = o.xMax ?? Math.max(...xs), y0 = o.yMin ?? Math.min(0, ...ys), y1 = o.yMax ?? Math.max(...ys) * 1.08;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const tick = (a, b, n) => { const s = Math.pow(10, Math.floor(Math.log10((b - a) / n))); const m = [1, 2, 5, 10].find(k => (b - a) / (s * k) <= n) * s; const r = []; for (let v = Math.ceil(a / m) * m; v <= b + 1e-9; v += m) r.push(+v.toFixed(6)); return r; };
  let g = '';
  for (const v of tick(y0, y1, 5)) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(148,160,189,.14)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#94a0bd" font-size="11">${v}</text>`;
  for (const v of tick(x0, x1, 8)) g += `<text x="${X(v)}" y="${H - B + 16}" text-anchor="middle" fill="#94a0bd" font-size="11">${v}</text>`;
  (o.bands || []).forEach(b => g += `<rect x="${X(b[0])}" y="${T}" width="${X(b[1]) - X(b[0])}" height="${H - T - B}" fill="${b[2] || 'rgba(255,255,255,.05)'}"/>${b[3] ? `<text x="${X(b[0]) + 4}" y="${T + 13}" fill="#94a0bd" font-size="11">${b[3]}</text>` : ''}`);
  (o.hlines || []).forEach(h => g += `<line x1="${L}" x2="${W - R}" y1="${Y(h[0])}" y2="${Y(h[0])}" stroke="${h[2] || '#94a0bd'}" stroke-dasharray="4 4"/><text x="${W - R - 4}" y="${Y(h[0]) - 5}" text-anchor="end" fill="#94a0bd" font-size="11">${h[1]}</text>`);
  (o.vlines || []).forEach(h => g += `<line x1="${X(h[0])}" x2="${X(h[0])}" y1="${T}" y2="${H - B}" stroke="${h[2] || '#94a0bd'}" stroke-dasharray="4 4"/><text x="${X(h[0]) + 4}" y="${T + 24}" fill="#94a0bd" font-size="11">${h[1]}</text>`);
  g += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#94a0bd" stroke-opacity=".5"/>`;
  g += `<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle" fill="#94a0bd" font-size="11.5">${esc(o.xLabel)}</text><text x="12" y="${T + (H - T - B) / 2}" transform="rotate(-90 12 ${T + (H - T - B) / 2})" text-anchor="middle" fill="#94a0bd" font-size="11.5">${esc(o.yLabel)}</text>`;
  o.series.forEach((s, i) => { const c = s.color || SC[i]; const d = s.pts.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(Math.max(y0, Math.min(y1, p[1]))).toFixed(1)).join('');
    g += s.dots ? s.pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" fill="${c}" stroke="var(--surf)" stroke-width="2"/>`).join('') : `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" ${s.dash ? 'stroke-dasharray="6 4"' : ''} stroke-linejoin="round"/>`; });
  (o.marks || []).forEach(m => g += `<circle cx="${X(m[0])}" cy="${Y(m[1])}" r="5" fill="var(--ac)" stroke="var(--surf)" stroke-width="2"/><text x="${X(m[0]) + 8}" y="${Y(m[1]) - 8}" fill="#eef2fc" font-size="11.5">${esc(m[2])}</text>`);
  el.innerHTML = (o.series.length > 1 ? `<div class="leg">${o.series.map((s, i) => `<span><i style="background:${s.color || SC[i]}"></i>${esc(s.name)}</span>`).join('')}</div>` : '') +
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || o.yLabel + ' vs ' + o.xLabel)}">${g}<line class="xh" y1="${T}" y2="${H - B}" stroke="#eef2fc" stroke-opacity=".35" visibility="hidden"/><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/></svg><div class="tt"></div>`;
  const svg = el.querySelector('svg'), tt = el.querySelector('.tt'), xh = el.querySelector('.xh');
  svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width * W; if (px < L || px > W - R) { tt.style.display = 'none'; xh.setAttribute('visibility', 'hidden'); return; }
    const xv = x0 + (px - L) / (W - L - R) * (x1 - x0);
    const rows = o.series.map((s, i) => { let b = s.pts[0]; for (const p of s.pts) if (Math.abs(p[0] - xv) < Math.abs(b[0] - xv)) b = p; return [s, b, i]; });
    xh.setAttribute('x1', X(rows[0][1][0])); xh.setAttribute('x2', X(rows[0][1][0])); xh.setAttribute('visibility', 'visible');
    tt.innerHTML = `<b>${esc(o.xLabel)}: ${(+rows[0][1][0]).toFixed(o.xDec ?? 1)}</b>` + rows.map(([s, b, i]) => `<div><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s.color || SC[i]}"></i> ${esc(s.name)}: ${(+b[1]).toFixed(o.yDec ?? 1)} ${esc(o.unit || '')}</div>`).join('');
    tt.style.display = 'block'; const lx = (e.clientX - el.getBoundingClientRect().left); tt.style.left = Math.min(lx + 12, el.clientWidth - 180) + 'px'; tt.style.top = '20px'; });
  svg.addEventListener('pointerleave', () => { tt.style.display = 'none'; xh.setAttribute('visibility', 'hidden'); });
}
/* ---------- sections ---------- */
let P, A, Sx, V, C, D, CA, TL, SUM, CMP = window.UNO_CMP;   // U (current design) is declared in model.js (same module after build)
function bind() { P = U.propulsion; A = U.aero; Sx = U.structures; V = U.vibration; C = U.control; D = U.dynamics; CA = U.cameras; TL = U.telecom; SUM = U.summary; }
bind();
const PAYS = CMP.payloads; let pl = PAYS.indexOf(2);
const SW = () => (U.sweep || [])[pl] || null;   // payload-dependent numbers for the slider
const eur = v => '€' + f0(v);
const TABS = [['ov', 'Overview'], ['cmp', 'Compare designs'], ['bom', 'Parts & materials'], ['str', 'Loads & strength'], ['aero', 'Aerodynamics'], ['prop', 'Propulsion & energy'], ['ctl', 'Dynamics & control'], ['cam', 'Camera · link · landing'], ['lim', 'Limits & method']];
let tab = 'ov';
function kpi(v, l, s) { return `<div class="kpi"><b>${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ''}</div>`; }
const R = {};
function payloadPanel() {
  const w = SW(); if (!w) return '';
  return `<div class="glass" style="padding:12px 14px;margin:10px 0;border-radius:12px"><div class="row" style="margin:0 0 6px"><b style="font:600 15px 'Chakra Petch'">Payload</b>
  <input id="plSlider" type="range" min="0" max="${PAYS.length - 1}" step="1" value="${pl}" style="flex:1;accent-color:var(--ac)" aria-label="Payload in kg"><b id="plVal" style="font:600 18px 'Chakra Petch';min-width:64px;text-align:right">${f2(PAYS[pl])} kg</b></div>
  <div class="kpis" style="margin:4px 0 0">${kpi(f2(w.mass) + ' kg', 'take-off mass')}${kpi(f1(w.hover_min) + ' min', 'flight time (hover, 20 % reserve)', w.hover_min >= 30 ? '✓ meets 30 min' : `${f1(30 - w.hover_min)} min short of 30`)}
  ${kpi(w.radius['0 m/s'] + ' / ' + w.radius['8 m/s'] + ' km', 'delivery radius calm / 8 m/s wind')}${kpi(f2(w.TW), 'thrust / weight (ESC-limited)')}
  ${kpi(f0(w.hover_W) + ' W', 'hover power', `${f1(w.hover_A)} A per motor · throttle ${f2(w.throttle)}`)}${kpi(f1(w.vmax) + ' m/s', 'max wind it can hold')}
  ${kpi(f1(w.wh_km) + ' Wh/km', 'energy per km at 14 m/s', `tilt ${w.tilt14}°`)}${kpi(f2(w.fos_skid5), 'skid FoS, 1.5 m/s landing', `${f1(w.land_g)} g peak · 0.7 m/s: ${f2(w.fos_skid4)}`)}${kpi(f1(w.fos_pin), 'release pin FoS (box × 2.5 g)')}</div>
  <p class="cap" style="margin:6px 0 0">Everything in this panel follows the slider. Charts and simulations further down are at 2.0 kg.</p></div>`;
}
function reqTable() { return `<table><thead><tr><th>Requirement</th><th>Needed</th><th>This design (2 kg)</th><th></th></tr></thead><tbody>${U.requirements.map(r => `<tr><td>${esc(r.k)}</td><td>${esc(r.need)}</td><td>${esc(r.got)}</td><td><span class="st ${r.ok ? 'ok' : 'bad'}"><i></i>${r.ok ? 'meets' : 'misses'}</span></td></tr>`).join('')}</tbody></table>`; }
R.ov = () => `<h2>${esc(U.design.name)}</h2><p class="lead">${esc(U.design.label === U.design.name ? '' : U.design.label)} Motor: ${esc(U.design.parts?.motor || '')} · Props: ${esc(U.design.parts?.prop || '')} · Battery: ${esc(U.design.parts?.battery || '')} · ESC: ${esc(U.design.parts?.esc || '')}. Landed in Aruba: <b>${eur(U.cost.landed)}</b> (${U.cost.margin >= 0 ? eur(U.cost.margin) + ' under' : eur(-U.cost.margin) + ' over'} the €2,500 cap).</p>
${payloadPanel()}<h3>Requirements</h3>${reqTable()}
<h3>Key findings</h3><ul class="find">${SUM.findings.map(f => `<li data-s="${f[0]}">${f[1]}</li>`).join('')}</ul>
<h3>Change list before the Aruba flights</h3><ul class="find">${SUM.actions.map(f => `<li data-s="info">${f}</li>`).join('')}</ul>`;
R.bom = () => { const rows = U.bom.map((b, i) => `<tr class="pick" data-pid="${esc(b.pid)}"><td>${esc(b.part)}<div class="mut" style="font-size:12px">${esc(b.name)}</div></td><td class="n">${b.qty}</td><td>${esc(b.material)}</td><td class="n">${b.mass_g == null ? '–' : f0(b.mass_g)}</td><td class="n">€${f0(b.total_eu)}</td><td>${b.fos == null ? '<span class="mut">–</span>' : st(b.fos)}</td></tr>`).join('');
  const mp = U.mass.parts, grp = {}; mp.forEach(p => { const k = p.bom; grp[k] = (grp[k] || 0) + p.m; });
  return `<h2>Parts & materials</h2><p class="lead">Click a row (or a part on the 3D model) to see its material, the loads it carries and its safety factor. Switch the 3D view to <b>Material</b> or <b>Safety factor</b> with the buttons under the model.</p>
  <div class="kpis">${kpi(f2(U.mass.empty_kg) + ' kg', 'empty (with box, batteries)', U.mass.site_empty_kg ? `site: ${U.mass.site_empty_kg} kg` : '')}${kpi(`${U.mass.cg_m.map(v => (v * 1000).toFixed(0)).join(' / ')} mm`, 'centre of gravity x / y / z', 'from the bottom-plate centre')}${kpi(U.mass.inertia_kgm2.map((r, i) => r[i].toFixed(3)).join(' / '), 'Ixx / Iyy / Izz (kg·m²)', 'used by the dynamics model')}${kpi('€' + f0(U.bom.reduce((a, b) => a + b.total_eu, 0)), 'parts subtotal', `landed in Aruba: €${f0(U.cost.landed)}`)}</div>
  <table><thead><tr><th>Part</th><th class="n">Qty</th><th>Material</th><th class="n">Mass g</th><th class="n">Cost</th><th>Worst safety factor (flight + landing)</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="cap">Mass column: researched where a datasheet exists (motor, prop blade, battery pack, ESC, FC, GPS), otherwise estimated from geometry and density. Plate mass assumes 30 % lightening cut-outs.</p>
  <h3>Material data used</h3><table><thead><tr><th>Material</th><th class="n">E GPa</th><th class="n">Strength MPa</th><th>Failure check</th><th>Source</th></tr></thead><tbody>${Object.entries(Sx.materials).map(([k, m]) => `<tr><td>${esc(m.name)}</td><td class="n">${m.E ? f1(m.E / 1e9) : '–'}</td><td class="n">${m.st ? `${m.st / 1e6} t / ${m.sc / 1e6} c / ${m.tu / 1e6} s` : m.sy ? `${m.sy / 1e6} yield${m.sz ? ` (${m.sz / 1e6} between layers)` : ''}` : `${m.rated_N} N rated`}</td><td>${m.kind === 'composite' ? 'max-stress interaction' : m.kind === 'ductile' ? 'von Mises' : 'rated load'}</td><td class="mut">${esc(m.src)}</td></tr>`).join('')}</tbody></table>`; };
R.str = () => `<h2>Loads & strength</h2><p class="lead">Nine load cases, from hover to a 1 m drop after a power cut. Safety factor = allowable ÷ actual. Aerospace practice wants ≥ 1.5 on ultimate for anything that flies.</p>
  <div class="row"><span class="mut">Colour the 3D model by case:</span><span class="seg" id="lcSeg"><button data-lc="" class="on">Worst</button>${[...new Set(Sx.cases.map(c => c.lc))].map(l => `<button data-lc="${esc(l)}">${esc(l.split(' ')[0])}</button>`).join('')}</span></div>
  <table><thead><tr><th>Case</th><th>Part</th><th>What loads it</th><th class="n">σ₁ / σ₂ / τmax MPa</th><th>Safety factor</th></tr></thead><tbody>${Sx.cases.map((c, i) => `<tr class="pick" data-case="${i}" data-pid="${c.part_id}"><td><span class="tag">${esc(c.lc.split(' ')[0])}</span> ${esc(c.lc.split(' ').slice(1).join(' '))}</td><td>${esc(c.part)}</td><td class="mut" style="font-size:12.5px">${esc(c.desc)}</td><td class="n">${c.load_N ? f0(c.load_N) + ' N' : `${f1(c.mohr.s1)} / ${f1(c.mohr.s2)} / ${f1(c.mohr.tmax)}`}</td><td>${st(c.fos)}</td></tr>`).join('')}</tbody></table>
  <h3>Mohr circle</h3><p>Pick a row above. The filled circle is the stress state at the critical point; the outlined circles are the material's limits (tension test, compression test, pure shear). If the stress circle stays inside the limit circles, the part holds. <b>Zoom</b> fits the stress circle; <b>Limits</b> shows it against the material's full strength.</p>
  <div class="row"><span class="seg" id="mzoom"><button data-z="1" class="on">Zoom</button><button data-z="0">Limits</button></span><span id="mlabel" class="mut"></span></div><div class="chart" id="mohr"></div>
  <h3>Landing loads</h3><p>The gear is checked as two skids resting on their ends (worst case: a bump under each end), loaded at the tee. Energy method: ½mv² is absorbed by skid bending, k = ${f0(Sx.k_gear_Nm / 1000)} kN/m for both skids.</p>
  <table><thead><tr><th>Touchdown speed</th><th class="n">Peak force</th><th class="n">Load factor</th><th class="n">Skid deflection</th><th>Box (65 mm clear) touches?</th></tr></thead><tbody>${Object.entries(Sx.landing).map(([v, l]) => `<tr><td>${v} m/s</td><td class="n">${f0(l.F_N)} N</td><td class="n">${l.n_g} g</td><td class="n">${l.defl_mm} mm</td><td>${l.defl_mm < 65 ? 'no' : '<b>yes</b>'}</td></tr>`).join('')}</tbody></table>
  <h3>Vibration (resonance check)</h3><p>Finite-element beam model of one arm (20 elements, clamped at the plate edge, motor + prop as tip mass). Modes near the rotor speed (1P) or the blade-pass frequency (2P) amplify vibration into the flight controller's gyro.</p><div class="chart" id="campbell"></div>
  <p class="cap">Campbell diagram: rotor 1P and 2P lines against rpm; dashed lines are the arm modes. Shaded = normal flight rpm range (hover to 80 % throttle).</p>`;
R.aero = () => { const cf = A.cfd || {}; return `<h2>Aerodynamics</h2><p class="lead">Drag from our own 3D CFD run, then a forward-flight power model (momentum theory with Glauert's induced velocity, solved by Newton iteration) to find the best speed for every wind.</p>
  <div class="kpis">${kpi(f2(A.CdA_nom) + ' m²', 'drag area CdA, level (our CFD)', `handbook build-up: ${f2(A.CdA_build)} m²`)}${kpi(f1(A.cruise14_tilt_deg) + '°', 'nose-down tilt at 14 m/s', f0(A.cruise14_power_W) + ' W')}${kpi(f1(A.max_airspeed_ms) + ' m/s', 'max airspeed (35° tilt, 20 % control reserve)', '')}${kpi(A.wh_per_km_14 + ' Wh/km', 'energy per km at 14 m/s, calm', '')}</div>
  <h3>Our CFD run</h3><p>Lattice-Boltzmann (D3Q19) with a Smagorinsky large-eddy model, 200 × 108 × 108 cells at 15 mm, ~2.3 M cells, written in C for this page. Airframe without propellers, voxelised from the same geometry as the 3D model. Drag from momentum exchange on the walls, averaged over the last 45 % of the run. Checked on a plain 0.4 m cube in the same grid: Cd ${A.cube_Cd ?? '–'} vs ~1.05 measured in wind tunnels.</p>
  ${U.cfd_img && U.cfd_img.length ? '' : `<div class="note">${esc(A.cfd_note)}</div><p class="cap">Flow pictures below are from the Santanero Uno run (same box, gear and body; different arms and props).</p>`}
  <div class="two">${(U.cfd_img || window.UNO_CFD || []).map(c => `<figure style="margin:0"><img class="img" src="${c.src}" alt="${esc(c.alt)}"><figcaption class="cap" style="margin-top:4px">${esc(c.cap)}</figcaption></figure>`).join('')}</div>
  <div class="row"><button class="btn g" id="slice0">Show the 0° slice on the 3D model</button><button class="btn g" id="slice15">15° slice</button><button class="btn g" id="sliceOff">Hide</button></div>
  <div class="note">${esc(A.cfd_note)}</div>
  <h3>Power vs airspeed</h3><div class="chart" id="pv"></div><p class="cap">Electrical power for level flight at ${f2(U.mass.total_kg)} kg, Aruba air (30 °C, ρ = 1.155 kg/m³). Dashed: with the handbook drag build-up (optimistic bound).</p>
  <h3>Best speed for each headwind (open item from the simulator)</h3><p>Fly at the airspeed that gives the least energy per kilometre over the ground. With a headwind the best airspeed goes up; with a tailwind (return leg) it goes down to about the minimum-power speed.</p>
  <table><thead><tr><th class="n">Headwind m/s</th><th class="n">Best airspeed m/s</th><th class="n">Ground speed</th><th class="n">Wh per km</th><th class="n">Wh/km if you keep 14 m/s</th></tr></thead><tbody>${A.best_range_by_wind.map(r => `<tr${r.ok ? '' : ' style="opacity:.55"'}><td class="n">${r.headwind_ms}${r.ok ? '' : ' <span class="tag">no-fly</span>'}</td><td class="n"><b>${f1(r.best_airspeed_ms)}</b></td><td class="n">${f1(r.ground_ms)}</td><td class="n">${f1(r.Wh_per_km)}</td><td class="n">${r.Wh_per_km_at_14ms ?? '–'}</td></tr>`).join('')}</tbody></table>
  <p class="cap">Rule of thumb from this table: airspeed ≈ ${A.rule}. Rows marked no-fly are above the 12 m/s POC wind limit or need more than the max airspeed. Less energy per trip also means shorter recharge, so turnaround drops with it.</p>
  <h3>Run it in a real CFD package (free)</h3><p>Download the airframe as STL and run it yourself. Both routes are free:</p>
  <div class="row"><button class="btn" id="stl0">Download STL (airframe, no props)</button><button class="btn g" id="stl1">STL with props</button></div>
  <ol style="margin:6px 0 0 18px;padding:0;max-width:78ch"><li><b>SimScale Community</b> (browser, free, projects are public): New project → upload STL (units: metres) → <i>Incompressible</i> analysis → wind-tunnel flow volume → inlet 14 m/s, k-ω SST → run. Read the drag force; CdA = F / (½·1.155·14²).</li>
  <li><b>OpenFOAM</b> (free, open source, Linux/WSL): copy the <code>motorBike</code> tutorial, replace the STL in <code>constant/triSurface</code>, set inlet 14 m/s, run <code>snappyHexMesh</code> + <code>simpleFoam</code>; forces from the <code>forceCoeffs</code> function object.</li></ol>`; };
R.prop = () => `<h2>Propulsion & energy</h2><p class="lead">Blade-element momentum theory (Prandtl tip loss) for the ${esc(U.design.parts?.prop || '')}, scaled to the maker's pull-test table (${esc(U.prop.src || '')}); a DC motor model of the ${esc(U.design.parts?.motor || '')}; and the ${esc(U.design.parts?.battery || '')} voltage curve integrated over the flight.</p>
  <div class="kpis">${kpi(f0(P.hover_rpm), 'hover rpm', `throttle ≈ ${P.throttle_hover}`)}${kpi(f0(P.hover_power_total_W) + ' W', `hover power (all ${P.n_motors || 4})`, `${f1(P.hover_current_per_motor_A)} A per motor · ${P.g_per_W} g/W`)}${kpi(f0(P.max_current_per_motor_A) + ' A', 'per motor at full throttle', `ESC rated ${P.esc_rating_A} A${P.motor_rec_esc_A ? ` · maker suggests ${P.motor_rec_esc_A} A ESC` : ''}`)}${kpi(f2(P.TW_at_50A), `T/W at ${P.esc_rating_A} A per ESC`, P.u_at_50A < .99 ? `throttle ${P.u_at_50A} → set MPC_THR_MAX` : 'no throttle cap needed')}${kpi(P.tip_mach_max, 'tip Mach at max rpm', 'noise grows fast above 0.5')}${kpi(f0(P.disk_loading_Nm2) + ' N/m²', 'disc loading', 'downwash ≈ ' + f1(Math.sqrt(P.disk_loading_Nm2 / (2 * 1.155)) * 2) + ' m/s below the drone')}</div>
  <div class="chart" id="tcurve"></div><p class="cap">Thrust per motor and electrical power per motor vs rpm (two charts would be cleaner; here power is shown as a separate chart below to keep one axis each).</p><div class="chart" id="pcurve"></div>
  <h3>Mission radius vs wind</h3><table><thead><tr><th>Trade wind (headwind out, tailwind back)</th>${Object.keys(A.mission_radius_km).map(k => `<th class="n">${k}</th>`).join('')}</tr></thead><tbody><tr><td>Radius at 14 m/s cruise, 2 kg out, empty back, 20 % reserve</td>${Object.values(A.mission_radius_km).map(v => `<td class="n"><b>${v} km</b></td>`).join('')}</tr></tbody></table>
  <p class="cap">Profile: climb 60 m, cruise out, 90 s hover + landing + drop, climb, cruise back, 60 s landing. Aruba's trade wind averages around 7–8 m/s, so plan with the 8 m/s column.</p>`;
R.ctl = () => `<h2>Dynamics & control</h2><p class="lead">How PX4 flies this airframe, whether its default tuning suits a 20″ quad, and what the drone does in a gust.</p>
  <h3>What PX4 runs on the Kakute H7</h3>${flowPX4()}
  <p>Every loop is a cascade: the outer loop's output is the next loop's target. The inner <b>rate loop</b> (PID on gyro rate, ~1 kHz) must be fastest; each outer loop is roughly 3–5× slower. Big props spin up slowly, and that lag is what limits this drone.</p>
  <div class="kpis">${kpi((C.tau_motor_s * 1000).toFixed(0) + ' ms', 'motor + prop spin-up time constant', 'from prop inertia and motor constants')}${kpi(f0(C.roll_accel_max) + ' rad/s²', 'max roll acceleration', '')}${kpi(f2(C.yaw_accel_max) + ' rad/s²', 'max yaw acceleration', 'yaw is the weak axis on big quads')}${kpi(f2(C.roll_default.fc_Hz) + ' Hz', 'roll-rate bandwidth, PX4 defaults', `PM ${f1(C.roll_default.PM_deg)}° · GM ${f1(C.roll_default.GM_dB)} dB`)}${kpi(f2(C.roll_suggested.fc_Hz) + ' Hz', 'with suggested gains', `P ${C.roll_suggested.P} · I ${C.roll_suggested.I} · D ${C.roll_suggested.D}`)}</div>
  <div class="chart" id="bode"></div><p class="cap">Open-loop Bode magnitude of the roll-rate loop (motor lag, 40 Hz gyro filter, 30 Hz D-term filter, 4 ms delay). Crossover at 0 dB.</p>
  <div class="chart" id="rstep"></div><p class="cap">Roll-rate step to 60 °/s from the linear model.</p>
  <h3>6-DOF simulation</h3><p>Nonlinear rigid body (quaternions, semi-implicit Euler, 2 ms steps), four motors with first-order spin-up, thrust and torque from the calibrated prop model, body drag, and PX4's cascade (position P → velocity PID → tilt + collective → attitude P → rate PID → mixer).</p>
  <div class="chart" id="sim1"></div><p class="cap">${esc(D.sims.step_x50.desc)}. Max tilt ${D.step_max_tilt}°, tracking error ${D.step_track_err_m} m, overshoot ${D.step_overshoot_m} m.</p>
  <div class="chart" id="sim2"></div><p class="cap">${esc(D.sims.gust.desc)}. Max drift ${D.gust_max_dev_m} m.</p>
  <h3>Parameters to set (start of the tuning sheet)</h3><table><thead><tr><th>Parameter</th><th>Default</th><th>Suggested for Uno</th><th>Why</th></tr></thead><tbody>${SUM.params.map(p => `<tr><td><code>${p[0]}</code></td><td>${p[1]}</td><td><b>${p[2]}</b></td><td class="mut">${p[3]}</td></tr>`).join('')}</tbody></table>
  <p class="note">These are starting points from the model. The real gains come from PX4's built-in autotune (<code>MC_AT_EN</code>) on the first hover flights, then a log review (vibration and rate tracking in Flight Review).</p>`;
R.cam = () => `<h2>Camera, data link & landing</h2><p class="lead">Can the drone see where it lands, does the picture reach the ground, and how would it pick a safe spot by itself?</p>
  <h3>Data path</h3>${flowData()}
  <p>The camera never talks to the flight controller directly. The Pi does the vision and sends PX4 small MAVLink messages (a landing target, or position setpoints). Video and telemetry go out over LTE to the ground station and the digital twin. Checked: UART at 921,600 baud carries ~92 kB/s and MAVLink needs 5–20 kB/s, so there is room for vision messages.</p>
  <h3>Can it see underneath itself?</h3><p>Ray-cast coverage of the ground under a hovering drone, with the box blocking the view. Pick a layout and a height; the 3D model shows the camera cones.</p>
  <div class="row"><span class="seg" id="camConf">${Object.entries(CA.configs).map(([k, c], i) => `<button data-c="${k}" class="${i ? '' : 'on'}">${k}</button>`).join('')}</span><span class="seg" id="camH">${['2', '5', '10'].map((h, i) => `<button data-h="${h}" class="${i === 1 ? 'on' : ''}">${h} m</button>`).join('')}</span><button class="btn g" id="camOff">Back to normal view</button></div>
  <div id="camInfo"></div><div class="two"><canvas id="covmap" class="ls" style="background:#141b2c" width="400" height="400"></canvas><div id="camTable"></div></div>
  <h3>Hardware options for the extra cameras</h3><table><thead><tr><th>Option</th><th class="n">Extra cost</th><th class="n">Mass</th><th>How it connects</th><th>Verdict</th></tr></thead><tbody>${CA.hw_options.map(o => `<tr><td>${esc(o[0])}</td><td class="n">${esc(o[1])}</td><td class="n">${esc(o[2])}</td><td class="mut">${esc(o[3])}</td><td>${esc(o[4])}</td></tr>`).join('')}</tbody></table>
  <p class="cap">At 640 × 480: ground resolution ${CA.gsd_cm['5']} cm/pixel at 5 m, ${CA.gsd_cm['10']} cm at 10 m. The two leg cameras ${CA.baseline_m ?? 0.54} m apart see depth to ±${CA.stereo_dz_cm['5']} cm at 5 m and ±${CA.stereo_dz_cm['10']} cm at 10 m: enough to find a kerb, a car or a low wall.</p>
  <h3>Picking a landing spot (try it)</h3><p>The Pi scores every 25 cm cell it can see: is it flat (stereo plane fit), clear of anything taller than 15 cm within 0.8 m (half the drone's 1.07 m footprint + margin), not near a moving object (frame differencing while hovering), and how far is it from the customer's pin. It descends in stages (10 m → 5 m → 2 m), re-checking at each, and climbs and re-picks if a person walks within 2 m.</p>
  <div class="row"><button class="btn" id="lsNew">New yard</button><span class="seg" id="lsH">${['10', '5', '2'].map((h, i) => `<button data-h="${h}" class="${i ? '' : 'on'}">${h} m</button>`).join('')}</span><span class="seg" id="lsC"><button data-c="A">A</button><button data-c="B">B</button><button data-c="C">C</button><button data-c="D" class="on">D</button></span><button class="btn g" id="lsWalk">Person walks in</button></div>
  <div class="two"><canvas id="ls" class="ls" width="480" height="480" aria-label="Top view of a yard with the landing score"></canvas><div id="lsOut" class="mut"></div></div>
  <h3>LTE link budget (video uplink)</h3><p>Uplink at 1,800 MHz from the E3372 (23 dBm) to a cell mast 30 m high with a down-tilted sector antenna. Above the rooftops the drone is line-of-sight to many cells: the signal is strong, but it also sees and causes more interference, and handovers get frequent (3GPP studied this for aerial users, TR 36.777).</p>
  <div class="chart" id="link"></div><p class="cap">Best-case uplink rate if the cell gives us all its resources; real cells are shared, so read it as "a 1.5 Mbit/s stream has large margin". Dashed: what the 720p stream + telemetry needs (${TL.video_need_Mbps} Mbit/s).</p>
  <table><thead><tr><th>Latency step</th><th class="n">ms</th></tr></thead><tbody>${TL.latency_ms.map(l => `<tr><td>${esc(l[0])}</td><td class="n">${esc(l[1])}</td></tr>`).join('')}</tbody></table>
  <p class="cap">Data: ${TL.data_per_25min_MB[0]}–${TL.data_per_25min_MB[1]} MB per 25-minute flight at 0.8–1.5 Mbit/s.</p>`;
R.cmp = () => { const rows = [...CMP.rows].sort((a, b) => b.e20 - a.e20); const best = rows.filter(r => r.landed <= 2500).sort((a, b) => b.e20 - a.e20)[0];
  return `<h2>Compare designs</h2><p class="lead">Every design run through the same engine: 2.0 kg parcel, 20 % battery reserve, Aruba air, landed cost on the L2 route (parts to NL, battery by dangerous-goods freight, 19.84 % Aruba duty). Click a row to load it.</p>
  <div class="kpis">${kpi(esc(best.id), 'best flight time under €2,500', `${f1(best.e20)} min · ${eur(best.landed)} · ${best.r8} km @ 8 m/s`)}${kpi(rows.filter(r => r.e20 >= 30 && r.landed <= 2500).length, 'designs with 30 min under €2,500', 'none with ready-made packs')}${kpi(eur(Math.min(...rows.filter(r => r.e20 >= 30).map(r => r.landed))), 'cheapest design with ≥ 30 min')}</div>
  <div class="chart" id="cmpChart"></div><p class="cap">Flight time vs landed cost. Dashed: 30 min target and €2,500 cap; the top-left box is where a design meets both. Hover a dot for its name.</p>
  <table><thead><tr><th>ID</th><th>Design</th><th class="n">Landed</th><th class="n">Flight min</th><th class="n">Radius calm / 8 m/s</th><th class="n">T/W</th><th class="n">Mass kg</th><th class="n">Battery Wh</th><th>Requirements</th></tr></thead><tbody>
  ${rows.map(r => `<tr class="pick${r.id === U.design.id ? ' sel' : ''}" data-design="${r.id}"><td><b>${r.id}</b>${r.status === 'concept' ? ' <span class="tag">concept</span>' : r.status === 'poc' ? ' <span class="tag" style="background:var(--ac);color:#111">Santanero Uno</span>' : ''}</td><td style="font-size:12.5px">${esc(r.name)}</td><td class="n">${r.landed <= 2500 ? eur(r.landed) : `<span style="color:var(--ser)">${eur(r.landed)}</span>`}</td><td class="n"><b>${f1(r.e20)}</b></td><td class="n">${r.r0} / ${r.r8}</td><td class="n">${f2(r.tw)}</td><td class="n">${f2(r.mass)}</td><td class="n">${f0(r.Wh)}</td><td>${r.req.map((ok, i) => `<span title="${esc(CMP.req_keys[i])}" style="display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:2px;background:var(--${ok ? 'ok' : 'bad'})"></span>`).join('')} ${r.n_ok}/${r.req.length}</td></tr>`).join('')}</tbody></table>
  <p class="cap">Squares = requirements in order: ${CMP.req_keys.map(esc).join(' · ')}.</p>
  <h3>Flight time vs payload</h3><div class="chart" id="cmpPl"></div>`; };
R.lim = () => `<h2>Limits & method</h2><h3>What the drone cannot do (yet)</h3><ul class="find">${SUM.limits.map(f => `<li data-s="warn">${f}</li>`).join('')}</ul>
  <h3>How the numbers were made</h3><table><tbody>${SUM.methods.map(m => `<tr><td style="width:28%"><b>${esc(m[0])}</b></td><td class="mut">${m[1]}</td></tr>`).join('')}</tbody></table>
  <h3>Assumptions to check on the real drone</h3><ul class="find">${SUM.assumptions.map(f => `<li data-s="info">${f}</li>`).join('')}</ul>
  <p class="cap">Sources: ${SUM.sources.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener" style="color:var(--bl)">${esc(s[0])}</a>`).join(' · ')}. Scripts: <code>src/garage/uno/analysis/</code> in the research-site repo.</p>`;

function flowPX4() {
  const bx = (x, y, w, t, s, c) => `<rect x="${x}" y="${y}" width="${w}" height="46" rx="9" fill="rgba(255,255,255,.04)" stroke="${c || 'rgba(120,150,220,.35)'}"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle">${t}</text><text class="m" x="${x + w / 2}" y="${y + 36}" text-anchor="middle">${s}</text>`;
  const ar = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#94a0bd" stroke-width="1.5" marker-end="url(#ah)"/>`;
  return `<svg class="flow" viewBox="0 0 760 190"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#94a0bd"/></marker></defs>
  ${bx(8, 8, 120, 'navigator', 'mission waypoints')}${bx(150, 8, 130, 'mc_pos_control', 'pos P → vel PID')}${bx(302, 8, 130, 'mc_att_control', 'attitude P (quat)')}${bx(454, 8, 130, 'mc_rate_control', 'rate PID ~1 kHz', 'var(--ac)')}${bx(606, 8, 146, 'control_allocator', 'mixer → 4 ESCs')}
  ${ar(128, 31, 150, 31)}${ar(280, 31, 302, 31)}${ar(432, 31, 454, 31)}${ar(584, 31, 606, 31)}
  ${bx(150, 120, 130, 'EKF2', 'GPS+IMU+baro+mag')}${bx(8, 120, 120, 'sensors', 'IMU 8 kHz → filters')}${bx(302, 120, 130, 'land_detector', 'touchdown / freefall')}${bx(454, 120, 146, 'mavlink (TELEM2)', '↔ Pi 3A+ ↔ LTE')}${bx(620, 120, 132, 'commander', 'failsafes, arming')}
  ${ar(128, 143, 150, 143)}${ar(215, 120, 215, 56)}${ar(519, 120, 519, 56)}${ar(70, 120, 495, 56)}</svg>`;
}
function flowData() {
  const bx = (x, y, w, t, s, c) => `<rect x="${x}" y="${y}" width="${w}" height="46" rx="9" fill="rgba(255,255,255,.04)" stroke="${c || 'rgba(120,150,220,.35)'}"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle">${t}</text><text class="m" x="${x + w / 2}" y="${y + 36}" text-anchor="middle">${s}</text>`;
  const ar = (x1, y1, x2, y2, l) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#94a0bd" stroke-width="1.5" marker-end="url(#ah2)"/>${l ? `<text class="m" x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 6}" text-anchor="middle">${l}</text>` : ''}`;
  return `<svg class="flow" viewBox="0 0 760 200"><defs><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#94a0bd"/></marker></defs>
  ${bx(8, 8, 130, 'Nose camera', 'OV5647 · CSI')}${bx(8, 80, 130, 'Down cameras', '(proposed) Wi-Fi/USB', 'var(--bl)')}${bx(196, 40, 150, 'Raspberry Pi 3A+', 'H.264 encoder · vision')}${bx(196, 140, 150, 'PX4 · Kakute H7', 'flight control')}
  ${bx(420, 40, 130, 'E3372 LTE stick', 'SETAR / Digicel')}${bx(610, 8, 142, 'Ground station', 'QGC · video')}${bx(610, 80, 142, 'Digital twin', 'simulator view', 'var(--ac)')}
  ${ar(138, 31, 196, 56, 'CSI')}${ar(138, 103, 196, 75)}${ar(271, 86, 271, 140, '')}${ar(281, 140, 281, 86, '')}<text class="m" x="300" y="118">MAVLink UART 921k</text>${ar(346, 63, 420, 63, 'USB')}${ar(550, 55, 610, 31)}<text class="m" x="566" y="20">RTSP/WebRTC</text>${ar(550, 70, 610, 103, 'MAVLink + video')}</svg>`;
}
/* ---------- charts per tab ---------- */
function mountCharts() {
  if (tab === 'cmp') {
    const rows = CMP.rows, W = 640, H = 320, L = 52, Rr = 95, T = 14, B = 38, x0 = 2400, x1 = 3150, y0 = 18, y1 = 44;
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - Rr), Y = v => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); let g = '';
    for (let v = 20; v <= 40; v += 5) g += `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(148,160,189,.14)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#94a0bd" font-size="11">${v}</text>`;
    for (let v = 2500; v <= x1; v += 250) g += `<text x="${X(v)}" y="${H - B + 16}" text-anchor="middle" fill="#94a0bd" font-size="11">€${v.toLocaleString('en-US')}</text>`;
    g += `<rect x="${L}" y="${T}" width="${X(2500) - L}" height="${Y(30) - T}" fill="rgba(10,172,35,.08)"/><line x1="${X(2500)}" x2="${X(2500)}" y1="${T}" y2="${H - B}" stroke="#94a0bd" stroke-dasharray="4 4"/><line x1="${L}" x2="${W - Rr}" y1="${Y(30)}" y2="${Y(30)}" stroke="#94a0bd" stroke-dasharray="4 4"/>`;
    g += `<text x="${(L + W - Rr) / 2}" y="${H - 4}" text-anchor="middle" fill="#94a0bd" font-size="11.5">Landed cost in Aruba</text><text x="12" y="${T + (H - T - B) / 2}" transform="rotate(-90 12 ${T + (H - T - B) / 2})" text-anchor="middle" fill="#94a0bd" font-size="11.5">Flight time, 2 kg (min)</text>`;
    rows.forEach(r => { const c = r.status === 'poc' ? 'var(--ac)' : r.status === 'concept' ? 'var(--s4)' : r.landed <= 2500 ? 'var(--s1)' : 'var(--s2)'; const off = r.landed > x1; const lx = off ? x1 : r.landed;
      g += `<g class="dot" data-design="${r.id}" style="cursor:pointer"><circle cx="${X(lx)}" cy="${Y(r.e20)}" r="${r.id === U.design.id ? 8 : 6}" fill="${c}" stroke="var(--surf)" stroke-width="2"/><text x="${X(lx) + 9}" y="${Y(r.e20) + 4}" fill="#eef2fc" font-size="11">${r.id}${off ? ` → ${eur(r.landed)}` : ''}</text><title>${esc(r.name)}: ${f1(r.e20)} min, ${eur(r.landed)}</title></g>`; });
    $('#cmpChart').innerHTML = `<div class="leg"><span><i style="background:var(--ac)"></i>Santanero Uno (now)</span><span><i style="background:var(--s4)"></i>earlier concepts</span><span><i style="background:var(--s1)"></i>new, under the cap</span><span><i style="background:var(--s2)"></i>new, over the cap</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Flight time vs landed cost">${g}</svg>`;
    document.querySelectorAll('#cmpChart .dot').forEach(d => d.onclick = () => loadDesign(d.dataset.design, 'cmp'));
    const top = [...rows].sort((a, b) => b.e20 - a.e20).filter(r => ['P1b', 'P1', 'N2c', 'N3c'].includes(r.id) || r.id === U.design.id).slice(0, 4);
    lineChart($('#cmpPl'), { series: top.map(r => ({ name: r.id, pts: CMP.payloads.map((p, i) => [p, r.e_by_payload[i]]) })), xLabel: 'Payload (kg)', yLabel: 'Flight time (min)', unit: 'min', xDec: 2, hlines: [[30, '30 min target']] });
  }
  if (tab === 'ov') {
    const sl = $('#plSlider'); if (sl) sl.oninput = () => { pl = +sl.value; const y = $('#body').scrollTop; $('#body').innerHTML = R.ov(); $('#body').scrollTop = y; mountCharts(); const s2 = $('#plSlider'); s2 && s2.focus(); };
  }
  if (tab === 'aero') {
    const pc = A.power_curve; lineChart($('#pv'), { series: [{ name: 'CFD drag (used)', pts: pc.map(p => [p.V, p.P]) }, { name: 'Handbook drag (optimistic)', pts: A.power_curve_cfd.map(p => [p.V, p.P]), dash: 1 }], xLabel: 'Airspeed (m/s)', yLabel: 'Electrical power (W)', unit: 'W', yDec: 0, yMin: 0,
      marks: [[A.best_endurance_speed_ms, A.min_power_W, 'min power']], vlines: [[A.max_airspeed_ms, 'max airspeed']] });
    const CI = U.cfd_img || window.UNO_CFD || []; $('#slice0').onclick = () => CI[0] && M3.showSlice(CI[0].src); $('#slice15').onclick = () => CI[2] && M3.showSlice(CI[2].src); $('#sliceOff').onclick = () => M3.resetView();
    $('#stl0').onclick = () => M3.exportSTL(false); $('#stl1').onclick = () => M3.exportSTL(true);
  }
  if (tab === 'prop') {
    lineChart($('#tcurve'), { series: [{ name: 'Thrust per motor', pts: U.prop.curve.map(c => [c.rpm, c.T_N / 9.80665]) }], xLabel: 'rpm', yLabel: 'Thrust (kg)', unit: 'kg', xDec: 0, yDec: 2, hlines: [[P.hover_thrust_per_motor_N / 9.80665, 'hover']], vlines: [[P.hover_rpm, 'hover rpm']] });
    lineChart($('#pcurve'), { series: [{ name: 'Electrical power per motor', pts: U.prop.curve.map(c => [c.rpm, c.P_el_W]), color: 'var(--s2)' }], xLabel: 'rpm', yLabel: 'Power per motor (W)', unit: 'W', xDec: 0, yDec: 0, hlines: [[P.esc_rating_A * 22.2, `${P.esc_rating_A} A ESC limit ≈ ${f0(P.esc_rating_A * 22.2)} W`]] });
  }
  if (tab === 'ctl') {
    lineChart($('#bode'), { series: [{ name: 'PX4 defaults', pts: C.roll_default.bode.map(b => [Math.log10(b.w / 2 / Math.PI), b.mag_db]) }, { name: 'Suggested', pts: C.roll_suggested.bode.map(b => [Math.log10(b.w / 2 / Math.PI), b.mag_db]) }],
      xLabel: 'log10 frequency (Hz)', yLabel: 'Loop gain (dB)', unit: 'dB', xDec: 2, yMin: -40, yMax: 40, hlines: [[0, '0 dB']] });
    lineChart($('#rstep'), { series: [{ name: 'PX4 defaults', pts: D.sims.rate_step.default }, { name: 'Suggested', pts: D.sims.rate_step.suggested }], xLabel: 'Time (s)', yLabel: 'Roll rate (°/s)', unit: '°/s', xDec: 2, hlines: [[60, 'target']] });
    const s1 = D.sims.step_x50.data; lineChart($('#sim1'), { series: [{ name: 'Distance flown (m ÷ 4)', pts: s1.map(r => [r[0], r[1] / 4]) }, { name: 'Pitch (°)', pts: s1.map(r => [r[0], -r[8]]) }, { name: 'Speed (m/s)', pts: s1.map(r => [r[0], r[4]]) }], xLabel: 'Time (s)', yLabel: 'value', yMin: -30 });
    const s2 = D.sims.gust.data; lineChart($('#sim2'), { series: [{ name: 'Drift east (m)', pts: s2.map(r => [r[0], r[2]]) }, { name: 'Roll (°) ÷ 10', pts: s2.map(r => [r[0], r[7] / 10]) }, { name: 'Wind (m/s) ÷ 10', pts: s2.map(r => [r[0], windAt(r[0]) / 10]) }], xLabel: 'Time (s)', yLabel: 'value', yMin: -2 });
  }
  if (tab === 'str') {
    const rpm = [2000, 7600]; const L = (k) => [[rpm[0], rpm[0] / 60 * k], [rpm[1], rpm[1] / 60 * k]];
    lineChart($('#campbell'), { series: [{ name: '1P (rotor)', pts: L(1) }, { name: '2P (blade pass)', pts: L(2) }], xLabel: 'Rotor rpm', yLabel: 'Frequency (Hz)', unit: 'Hz', xDec: 0, yMin: 0, yMax: 260,
      hlines: [[V.arm_torsion_Hz, `arm torsion ${V.arm_torsion_Hz} Hz`, 'var(--warn)'], [V.arm_bending_Hz[0], `arm bending ${V.arm_bending_Hz[0]} Hz`, 'var(--warn)']], bands: [[P.hover_rpm * .85, P.hover_rpm * 1.35, 'rgba(255,255,255,.05)', 'flight range']] });
    drawMohr(0);
    document.querySelectorAll('#lcSeg button').forEach(b => b.onclick = () => { document.querySelectorAll('#lcSeg button').forEach(x => x.classList.toggle('on', x === b)); M3.setMode('fos', b.dataset.lc || null); });
    document.querySelectorAll('#mzoom button').forEach(b => b.onclick = () => { document.querySelectorAll('#mzoom button').forEach(x => x.classList.toggle('on', x === b)); mz = +b.dataset.z; drawMohr(mcase); });
  }
  if (tab === 'cam') { camSetup(); lsSetup(); lineChart($('#link'), { series: ['5', '60', '120'].map((h, i) => ({ name: `${h} m height`, pts: TL.link[h].map(l => [l.d_km, l.Mbps]) })), xLabel: 'Distance to the cell mast (km)', yLabel: 'Max uplink (Mbit/s)', unit: 'Mbit/s', yMin: 0, hlines: [[TL.video_need_Mbps, 'video + telemetry need']] }); }
}
const windAt = t => { let g = 8 * (1 - Math.exp(-t)); if (t > 5 && t < 7) g += 6 * .5 * (1 - Math.cos(2 * Math.PI * (t - 5) / 2)); return g; };
/* ---------- Mohr ---------- */
let mcase = 0, mz = 1;
function drawMohr(i) {
  mcase = i; const c = Sx.cases[i], m = c.mohr, mat = Sx.materials[c.mat]; const el = $('#mohr'); if (!el) return;
  $('#mlabel').textContent = `${c.part} · ${c.lc} · ${mat.name}`;
  if (c.load_N) { el.innerHTML = `<div class="note">${esc(c.part)} is a strap/tie: checked against its rated load (${f0(c.load_N)} N vs ${f0(mat.rated_N)} N per leg), no Mohr circle.</div>`; return; }
  const lim = mat.st ? [[0, mat.st / 1e6, 'tension'], [-mat.sc / 1e6, 0, 'compression']] : [[0, mat.sy / 1e6, 'yield (tension)'], [-mat.sy / 1e6, 0, 'yield (compression)']];
  const tu = mat.tu ? mat.tu / 1e6 : mat.sy / 1e6 / Math.sqrt(3);
  const span = mz ? Math.max(Math.abs(m.s1), Math.abs(m.s2), m.tmax, 1) * 1.6 : Math.max(...lim.flat().filter(v => typeof v === 'number').map(Math.abs)) * 1.1;
  const W = 640, H = 300, cx = W / 2, cy = H / 2, k = (H / 2 - 16) / span, kx = Math.min(k, (W / 2 - 20) / span);
  const X = s => cx + s * kx, Y = t => cy - t * kx;
  let g = `<line x1="10" x2="${W - 10}" y1="${cy}" y2="${cy}" stroke="#94a0bd" stroke-opacity=".5"/><line x1="${cx}" x2="${cx}" y1="8" y2="${H - 8}" stroke="#94a0bd" stroke-opacity=".5"/><text x="${W - 12}" y="${cy - 6}" text-anchor="end" fill="#94a0bd" font-size="11">σ (MPa)</text><text x="${cx + 6}" y="16" fill="#94a0bd" font-size="11">τ (MPa)</text>`;
  lim.forEach(([a, b, n], j) => { const r = (b - a) / 2; g += `<circle cx="${X((a + b) / 2)}" cy="${cy}" r="${r * kx}" fill="none" stroke="${j ? 'var(--s4)' : 'var(--s1)'}" stroke-width="2" stroke-dasharray="6 4"/>`; if (r * kx < W / 2) g += `<text x="${X((a + b) / 2)}" y="${cy - r * kx - 6}" text-anchor="middle" fill="#94a0bd" font-size="11">${n} ${b ? b : a} MPa</text>`; });
  g += `<circle cx="${cx}" cy="${cy}" r="${tu * kx}" fill="none" stroke="var(--s3)" stroke-width="2" stroke-dasharray="2 4"/>`;
  g += `<circle cx="${X(m.c)}" cy="${cy}" r="${Math.max(m.r * kx, 1.5)}" fill="rgba(255,138,31,.25)" stroke="var(--ac)" stroke-width="2"/>`;
  g += `<line x1="${X(m.sx)}" y1="${Y(m.txy)}" x2="${X(m.sy)}" y2="${Y(-m.txy)}" stroke="var(--ac)"/><circle cx="${X(m.sx)}" cy="${Y(m.txy)}" r="4.5" fill="var(--ac)"/><circle cx="${X(m.sy)}" cy="${Y(-m.txy)}" r="4.5" fill="var(--ac)"/>`;
  g += `<text x="${X(m.s1)}" y="${cy + 16}" text-anchor="middle" fill="#eef2fc" font-size="11.5">σ₁ ${f1(m.s1)}</text>${Math.abs(m.s2 - m.s1) > span * .08 ? `<text x="${X(m.s2)}" y="${cy + 16}" text-anchor="middle" fill="#eef2fc" font-size="11.5">σ₂ ${f1(m.s2)}</text>` : ''}`;
  el.innerHTML = `<div class="leg"><span><i style="background:var(--ac)"></i>stress state</span><span><i style="background:var(--s1)"></i>${mat.st ? 'tension strength' : 'yield'}</span><span><i style="background:var(--s4)"></i>compression</span><span><i style="background:var(--s3)"></i>shear strength ${f0(tu)} MPa</span><span>FoS ${f2(c.fos)} (${esc(c.crit)})</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mohr circle" style="overflow:hidden">${g}</svg>`;
}
/* ---------- camera coverage ---------- */
let camC = 'D', camHh = '5';
function camSetup() {
  const draw = () => { const cf = CA.configs[camC], cv = cf.h[camHh]; const cnv = $('#covmap'), x = cnv.getContext('2d'), n = cv.n, s = cnv.width / n;
    x.fillStyle = '#141b2c'; x.fillRect(0, 0, cnv.width, cnv.height);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = cv.grid[j][i], d = v % 10, nose = v >= 10; if (!d && !nose) continue;
      x.fillStyle = d >= 2 ? 'rgba(51,140,237,.85)' : d === 1 ? 'rgba(51,140,237,.45)' : 'rgba(231,102,36,.45)'; x.fillRect((n - 1 - j) * s, (n - 1 - i) * s, s + .5, s + .5); }
    const m = c => (c / (2 * cv.half) + .5) * cnv.width; x.strokeStyle = '#eef2fc'; x.lineWidth = 1.5; x.beginPath(); x.arc(m(0), m(0), 1.5 / (2 * cv.half) * cnv.width, 0, 7); x.stroke();
    x.strokeStyle = '#d28e05'; x.strokeRect(m(-.15), m(-.2), (.3 / (2 * cv.half)) * cnv.width, (.4 / (2 * cv.half)) * cnv.width);
    x.fillStyle = '#eef2fc'; x.font = '12px Inter'; x.fillText('↑ nose', m(0) - 18, 14); x.fillText(`${2 * cv.half} m × ${2 * cv.half} m at ${camHh} m height`, 8, cnv.height - 8);
    $('#camInfo').innerHTML = `<p><b>${esc(cf.name)}</b>: touchdown circle (1.5 m radius, white) ${cv.touchdown_disk_seen}% seen, ${cv.touchdown_disk_stereo}% by two cameras (depth); ground under the box (yellow) ${cv.under_box_seen ? 'visible' : '<b>not visible</b>'}.</p>`;
    $('#camTable').innerHTML = `<div class="leg"><span><i style="background:rgba(231,102,36,.6)"></i>nose camera only</span><span><i style="background:rgba(51,140,237,.45)"></i>one down camera</span><span><i style="background:rgba(51,140,237,.85)"></i>two or more (stereo depth)</span></div><table><thead><tr><th>Layout</th>${['2', '5', '10'].map(h => `<th class="n">${h} m</th>`).join('')}</tr></thead><tbody>${Object.entries(CA.configs).map(([k, c]) => `<tr><td><b>${k}</b> ${esc(c.name)}</td>${['2', '5', '10'].map(h => `<td class="n">${c.h[h].touchdown_disk_seen}%</td>`).join('')}</tr>`).join('')}</tbody></table><p class="cap">Share of the touchdown circle each layout sees.</p>`;
    M3.showCams(cf, +camHh); };
  document.querySelectorAll('#camConf button').forEach(b => b.onclick = () => { camC = b.dataset.c; document.querySelectorAll('#camConf button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  document.querySelectorAll('#camH button').forEach(b => b.onclick = () => { camHh = b.dataset.h; document.querySelectorAll('#camH button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#camOff').onclick = () => M3.resetView(); draw();
}
/* ---------- landing-spot demo ---------- */
function lsSetup() {
  const cnv = $('#ls'), x = cnv.getContext('2d'), N = 32, cell = .25, half = N * cell / 2; let seed = 11, H = '10', CF = 'D', walk = 0, scene;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const make = () => { const obs = [], pin = [(rnd() - .5) * 3, (rnd() - .5) * 3];
    obs.push({ t: 'tree', x: (rnd() - .5) * 6, y: (rnd() - .5) * 6, r: .5 + rnd() * .4, h: 4 }); obs.push({ t: 'car', x: (rnd() - .5) * 5, y: (rnd() - .5) * 5, w: 1.8, d: 4.2, h: 1.5, a: rnd() * 3 });
    obs.push({ t: 'wall', x: -half + .3, y: 0, w: .3, d: 8, h: 1.2, a: 0 }); obs.push({ t: 'shed', x: (rnd() - .5) * 5, y: (rnd() - .5) * 5, w: 1.1, d: 1.1, h: 2.2, a: 0 }); obs.push({ t: 'slope', x: (rnd() - .5) * 4, y: (rnd() - .5) * 4, r: 1.4 });
    return { obs, pin, person: { x: half + 1, y: (rnd() - .5) * 4 } }; };
  const hAt = (s, px, py) => { let h = 0; for (const o of s.obs) { if (o.t === 'tree' && Math.hypot(px - o.x, py - o.y) < o.r) h = Math.max(h, o.h);
      if (o.t === 'slope') { const d = Math.hypot(px - o.x, py - o.y); if (d < o.r) h = Math.max(h, (o.r - d) * .35); }
      if (o.w) { const c = Math.cos(o.a), sn = Math.sin(o.a), dx = px - o.x, dy = py - o.y, u = dx * c + dy * sn, v = -dx * sn + dy * c; if (Math.abs(u) < o.w / 2 && Math.abs(v) < o.d / 2) h = Math.max(h, o.h); } }
    if (walk && Math.hypot(px - s.person.x, py - s.person.y) < .3) h = Math.max(h, 1.7); return h; };
  const seen = (px, py) => { const cv = CA.configs[CF].h[H]; const n = cv.n, i = Math.round((px / (2 * cv.half) + .5) * (n - 1)), j = Math.round((py / (2 * cv.half) + .5) * (n - 1)); if (i < 0 || j < 0 || i >= n || j >= n) return 0; return cv.grid[j][i] % 10; };
  const run = () => {
    const dz = (CA.stereo_dz_cm[H] || 10) / 100, g = []; let best = null;
    for (let j = 0; j < N; j++) { g.push([]); for (let i = 0; i < N; i++) { const px = -half + (i + .5) * cell, py = -half + (j + .5) * cell; const sv = seen(px, py);
      const meas = sv >= 2 ? hAt(scene, px, py) + (Math.sin(i * 12.9898 + j * 78.233) * 43758.5453 % 1) * dz : sv === 1 ? hAt(scene, px, py) + dz * 3 : null; g[j].push({ px, py, sv, h: meas }); } }
    const sc = g.map(r => r.map(c => ({ ...c, s: 0, why: '' })));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = sc[j][i]; if (c.h == null) { c.why = 'not seen'; continue; }
      let ok = true, rough = 0, hmax = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const q = sc[j + b] && sc[j + b][i + a]; if (!q || q.h == null) { ok = false; continue; } hmax = Math.max(hmax, Math.abs(q.h - c.h)); rough = Math.max(rough, Math.abs(q.h - c.h)); }
      if (!ok) { c.why = 'edge of view'; continue; } if (c.h > Math.max(.3, 3 * dz)) { c.why = 'raised surface (roof, car)'; continue; } if (hmax > Math.max(.15, 2.5 * dz)) { c.why = 'obstacle within 0.8 m'; continue; }
      if (walk && Math.hypot(c.px - scene.person.x, c.py - scene.person.y) < 2) { c.why = 'person within 2 m'; continue; }
      const dpin = Math.hypot(c.px - scene.pin[0], c.py - scene.pin[1]); c.s = Math.max(.02, 1 - dpin / 6 - rough * 2); c.why = `flat, ${f1(dpin)} m from pin`; if (!best || c.s > best.s) best = c; }
    const s = cnv.width / N; x.fillStyle = '#1d2a1c'; x.fillRect(0, 0, cnv.width, cnv.height);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = sc[j][i]; const X0 = i * s, Y0 = (N - 1 - j) * s;
      if (c.h == null) { x.fillStyle = 'rgba(10,15,28,.75)'; x.fillRect(X0, Y0, s, s); continue; }
      const hh = hAt(scene, c.px, c.py), tr = scene.obs.some(o => o.t === 'tree' && Math.hypot(c.px - o.x, c.py - o.y) < o.r); x.fillStyle = tr ? '#1f3a1a' : hh > 1 ? '#4b4f59' : hh > .05 ? '#5c6b3a' : '#2f4a2b'; x.fillRect(X0, Y0, s, s);
      if (c.s > 0) { x.fillStyle = `rgba(51,140,237,${.15 + .65 * c.s})`; x.fillRect(X0 + 1, Y0 + 1, s - 2, s - 2); } }
    const m = v => (v + half) / (2 * half) * cnv.width, mY = v => cnv.height - (v + half) / (2 * half) * cnv.height;
    x.fillStyle = '#ff8a1f'; x.beginPath(); x.arc(m(scene.pin[0]), mY(scene.pin[1]), 6, 0, 7); x.fill(); x.fillStyle = '#eef2fc'; x.font = '12px Inter'; x.fillText('customer pin', m(scene.pin[0]) + 8, mY(scene.pin[1]) - 6);
    if (walk) { x.fillStyle = '#dc3c3d'; x.beginPath(); x.arc(m(scene.person.x), mY(scene.person.y), 7, 0, 7); x.fill(); x.strokeStyle = 'rgba(220,60,61,.6)'; x.beginPath(); x.arc(m(scene.person.x), mY(scene.person.y), 2 / (2 * half) * cnv.width, 0, 7); x.stroke(); }
    if (best) { x.strokeStyle = '#fbb315'; x.lineWidth = 3; x.beginPath(); x.arc(m(best.px), mY(best.py), .535 / (2 * half) * cnv.width, 0, 7); x.stroke(); x.lineWidth = 1; }
    const nSeen = sc.flat().filter(c => c.h != null).length, nOk = sc.flat().filter(c => c.s > 0).length;
    $('#lsOut').innerHTML = `<p><b>${best ? 'Lands' : 'No safe spot: climbs and widens the search'}</b>${best ? ` ${f1(Math.hypot(best.px - scene.pin[0], best.py - scene.pin[1]))} m from the pin (yellow ring = drone footprint).` : ''}</p><p>${f0(nSeen / N / N * 100)}% of the 8 × 8 m yard seen from ${H} m with layout ${CF}; ${f0(nOk / N / N * 100)}% scores as landable. Dark = not seen. Blue = landable (brighter = better).</p><p>Depth noise at ${H} m: ±${CA.stereo_dz_cm[H] ?? '?'} cm (stereo), so a 15 cm step is ${(CA.stereo_dz_cm[H] ?? 99) < 7 ? 'reliably' : 'only roughly'} detected here.</p><p class="cap">Demo of the logic only. On the drone this runs on the Pi at a few frames per second and sends PX4 a LANDING_TARGET message; PX4's precision-landing mode does the final descent.</p>`;
  };
  scene = make(); run();
  $('#lsNew').onclick = () => { scene = make(); walk = 0; run(); };
  $('#lsWalk').onclick = () => { walk = 1; scene.person = { x: scene.pin[0] + 1.2, y: scene.pin[1] + .6 }; run(); };
  document.querySelectorAll('#lsH button').forEach(b => b.onclick = () => { H = b.dataset.h; document.querySelectorAll('#lsH button').forEach(z => z.classList.toggle('on', z === b)); run(); });
  document.querySelectorAll('#lsC button').forEach(b => b.onclick = () => { CF = b.dataset.c; document.querySelectorAll('#lsC button').forEach(z => z.classList.toggle('on', z === b)); run(); });
}
/* ---------- tabs, selection, info card ---------- */
function show(t) {
  tab = t; $('#tabs').innerHTML = TABS.map(([k, l]) => `<button class="tab${k === tab ? ' on' : ''}" role="tab" aria-selected="${k === tab}" data-t="${k}">${l}</button>`).join('');
  $('#body').innerHTML = R[t](); $('#body').scrollTop = 0; M3.resetView(); mountCharts();
  if (t === 'str') M3.setMode('fos', null); else if (t === 'bom') M3.setMode('mat'); else M3.setMode('real');
  document.querySelectorAll('#tabs .tab').forEach(b => b.onclick = () => { show(b.dataset.t); history.replaceState(null, '', location.search + '#' + b.dataset.t); });
  document.querySelectorAll('tr.pick').forEach(r => r.onclick = () => { if (r.dataset.design) return loadDesign(r.dataset.design, tab); if (r.dataset.case != null) { drawMohr(+r.dataset.case); document.querySelectorAll('tr.pick').forEach(z => z.classList.toggle('sel', z === r)); } M3.select(r.dataset.pid, true); });
}
let PARTS = Object.fromEntries(U.mass.parts.map(p => [p.id, p]));
async function loadDesign(id, keepTab) {
  if (id === U.design.id) return; document.body.style.cursor = 'progress';
  try { if (window.UNO_DATA && UNO_DATA[id]) { U = JSON.parse(JSON.stringify(UNO_DATA[id])); if (U.aero.cfd_own) U.cfd_img = window.UNO_CFD; } else { const r = await fetch(`./data/${id}.json`); U = await r.json(); } } catch (e) { alert('Could not load design ' + id); document.body.style.cursor = ''; return; }
  bind(); PARTS = Object.fromEntries(U.mass.parts.map(p => [p.id, p])); M3.load(U); $('#info').style.display = 'none'; document.body.style.cursor = '';
  $('#dsel').value = id; history.replaceState(null, '', `?d=${id}#${keepTab || tab}`); show(keepTab || tab);
}
const dsel = document.createElement('select'); dsel.id = 'dsel'; dsel.className = 'glass'; dsel.setAttribute('aria-label', 'Design');
dsel.style.cssText = 'padding:8px 10px;border-radius:11px;color:var(--ink);font:600 13px Chakra Petch;max-width:360px;background:#0d1426';
dsel.innerHTML = [...CMP.rows].map(r => `<option value="${r.id}">${esc(r.id)} · ${esc(r.name.slice(0, 54))}</option>`).join(''); dsel.value = U.design.id;
dsel.onchange = () => loadDesign(dsel.value); document.querySelector('header .hsp').before(dsel);
window.addEventListener('uno:select', e => {
  const pid = e.detail, el = $('#info'); document.querySelectorAll('tr.pick[data-pid]').forEach(r => { if (r.dataset.case == null) r.classList.toggle('sel', r.dataset.pid === pid); });
  if (!pid || !PARTS[pid]) { el.style.display = 'none'; return; } const p = PARTS[pid], mat = Sx.materials[p.mat], cs = Sx.cases.filter(c => c.part_id === pid), b = U.bom.find(b => b.pid === pid);
  el.innerHTML = `<h4>${esc(p.name)}</h4><div class="mut" style="font-size:12px">${esc(p.bom)}</div><dl><dt>Mass</dt><dd>${f0(p.m * 1000)} g ${p.est ? '<span class="tag">estimate</span>' : ''}</dd><dt>Material</dt><dd>${esc(mat ? mat.name : p.mat)}</dd>${mat && mat.E ? `<dt>Stiffness</dt><dd>E ${f1(mat.E / 1e9)} GPa</dd>` : ''}${b ? `<dt>Cost</dt><dd>€${f0(b.total_eu)} for ${b.qty} · ${esc(b.shop)}</dd>` : ''}${p.note ? `<dt>Note</dt><dd>${esc(p.note)}</dd>` : ''}</dl>
  ${cs.length ? `<table><thead><tr><th>Case</th><th>FoS</th></tr></thead><tbody>${cs.map(c => `<tr><td style="font-size:12px">${esc(c.lc)}</td><td>${st(c.fos)}</td></tr>`).join('')}</tbody></table>` : '<p class="mut" style="font-size:12.5px">Not a load path in the cases analysed.</p>'}`;
  el.style.display = 'block';
});
$('#colorMode').onclick = e => { const b = e.target.closest('button'); if (b) M3.setMode(b.dataset.m); };
let exOn = false; $('#explode').onclick = () => { exOn = !exOn; M3.setExplode(exOn); $('#explode').textContent = exOn ? 'Assemble' : 'Explode'; };
let boxOn = true; $('#boxBtn').onclick = () => { boxOn = !boxOn; M3.setBox(boxOn); $('#boxBtn').textContent = boxOn ? 'Hide box' : 'Show box'; };
let spOn = false; $('#spinBtn').onclick = () => { spOn = !spOn; M3.setSpin(spOn); $('#spinBtn').textContent = spOn ? 'Props off' : 'Props on'; };
{ const q = new URLSearchParams(location.search).get('d'); const t0 = TABS.some(t => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'ov';
  if (q && q !== U.design.id && CMP.rows.some(r => r.id === q)) { show(t0); loadDesign(q, t0); } else show(t0); }
window.__unoUI = { show, loadDesign };
