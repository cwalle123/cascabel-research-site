// Cascabel Drone Garage — UI (inventory, stats, timeline, risks). Mounts into #garage.
const DATA = JSON.parse(document.getElementById('garage-data').textContent);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => (n < 0 ? '−' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('en-GB');
const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(Math.round(n)).toLocaleString('en-GB');
const OPT = Object.fromEntries(DATA.options.map(o => [o.id, o]));
const SLOTS = DATA.slots; // [{id,label,short,multi,group}]
const FR = DATA.frames;
const RARITY = [[0, 'Stock', '#8b98b5'], [50, 'Common', '#c7d2e8'], [200, 'Rare', '#3fa9ff'], [500, 'Very rare', '#b06bff'], [1500, 'Import', '#ff4d6d'], [1e9, 'Exotic', '#ffc53d']];
const rarity = o => { const c = Math.abs(o.cost_eur) + (o.ground_cost_eur || 0); if (o.default) return RARITY[0]; return RARITY.slice(1).find(r => c < r[0]) || RARITY[5]; };

/* ---------- state ---------- */
const defaults = (fid) => { const s = {}; SLOTS.forEach(sl => { s[sl.id] = sl.multi ? [] : (DATA.options.find(o => o.slot === sl.id && o.default) || {}).id; }); Object.assign(s, FR[fid].included || {}); return s; };
let st = { sort: 'fit', flt: {}, frame: 'P1', sel: defaults('P1'), payload: 2.0, slot: 'battery_swap', tab: 'garage', risk: null, riskCat: 'All', residual: true };
try { const s = JSON.parse(localStorage.getItem('cascabelGarage1') || 'null'); if (s && FR[s.frame]) { st = Object.assign(st, s, { tab: 'garage', risk: null }); SLOTS.forEach(sl => { if (!(sl.id in st.sel)) st.sel[sl.id] = defaults(st.frame)[sl.id]; }); } } catch (e) { }
const save = () => { try { localStorage.setItem('cascabelGarage1', JSON.stringify({ frame: st.frame, sel: st.sel, payload: st.payload, slot: st.slot })); } catch (e) { } };
const undoStack = [];
const selected = () => SLOTS.flatMap(sl => (sl.multi ? st.sel[sl.id] : [st.sel[sl.id]]).filter(Boolean).map(id => OPT[id]).filter(Boolean));
const included = (slot) => OPT[(FR[st.frame].included || {})[slot]] || DATA.options.find(o => o.slot === slot && o.default) || { cost_eur: 0, mass_g: 0, dev_weeks: 0, ground_cost_eur: 0 };
const isIncluded = o => { const inc = (FR[st.frame].included || {})[o.slot]; return inc ? inc === o.id : !!o.default; };
const delta = (o, k) => { const sl = SLOTS.find(s => s.id === o.slot); if (sl.multi) return o[k] || 0; return (o[k] || 0) - (included(o.slot)[k] || 0); };

/* ---------- model ---------- */
function compute() {
  const F = FR[st.frame], sel = selected();
  const cost = F.cost + sel.reduce((a, o) => a + delta(o, 'cost_eur'), 0);
  const ground = sel.reduce((a, o) => a + (o.ground_cost_eur || 0), 0);
  const massD = sel.reduce((a, o) => a + delta(o, 'mass_g'), 0) / 1000;
  const bat = OPT[st.sel.battery]; const wh = (bat && bat.wh) || F.wh;
  const mBase = F.empty + 2.0, m = F.empty + massD + st.payload;
  const E = F.e20 * (wh / F.wh) * Math.pow(mBase / m, 1.5);
  const R = F.r20 * E / F.e20 * (wh > 0 ? 1 : 0);
  const TW = F.tw20 * mBase / m;
  const dw = sel.filter(o => !isIncluded(o)).map(o => o.dev_weeks || 0).sort((a, b) => b - a); const dev = Math.round((dw[0] || 0) + .5 * dw.slice(1).reduce((a, b) => a + b, 0));
  const lead = Math.max(F.lead, ...sel.filter(o => !isIncluded(o)).map(o => o.lead_days || 0));
  const hwChanges = sel.filter(o => !isIncluded(o) && !['autonomy', 'dock', 'tools'].includes(o.slot)).length;
  const asm = F.asm + Math.ceil(hwChanges / 3);
  const lvl = +((OPT[st.sel.autonomy] || {}).viz || 'L1').slice(1);
  const ph = [['Order parts', 0, lead, '#3fa9ff'], ['Assemble in NL', lead, asm, '#ff8a1f'], ['Test-fly in NL', lead + asm, 7, '#2ee6c9'], ['Ship to Aruba (L2)', lead + asm + 7, 10, '#b06bff']];
  const hwDone = lead + asm + 17, devDays = dev * 7;
  ph.push(['Engineering (overlapping)', 0, devDays, '#ffc53d']);
  const start = Math.max(hwDone, devDays); ph.push(['Commission on Aruba', start, 4, '#ff4d6d']);
  const total = start + 4;
  return { F, cost, ground, m, E, R, TW, dev, lead, asm, lvl, ph, total, wh, over: cost > F.cap, warn: warnings({ cost, m, E, R, TW, lvl, F }) };
}
function has(slot, viz) { const v = st.sel[slot]; const ids = Array.isArray(v) ? v : [v]; return ids.some(id => OPT[id] && (Array.isArray(viz) ? viz.includes(OPT[id].viz) : OPT[id].viz === viz)); }
function warnings(c) {
  const w = [];
  if (c.cost > c.F.cap) w.push(['bad', `Drone is ${eur(c.cost - c.F.cap)} over the ${eur(c.F.cap)} cap`]);
  if (c.TW < 1.6) w.push(['bad', `Thrust-to-weight ${c.TW.toFixed(2)}: too heavy to fly safely`]); else if (c.TW < 2) w.push(['warn', `Thrust-to-weight ${c.TW.toFixed(2)} (< 2.0 margin for gusts)`]);
  if (c.E < 25) w.push(['warn', `Flight time ${c.E.toFixed(1)} min is under the 25 min requirement`]);
  if (c.R < 8) w.push(['info', `Delivery radius ${c.R.toFixed(1)} km is under the 8 km goal (R-06)`]);
  const auto = has('battery_swap', ['side_cassette', 'bottom_cassette', 'top_swap']), swapDock = has('dock', ['swap_dock', 'rooftop_hangar']);
  if (auto && !swapDock) w.push(['warn', 'Automatic swap cassette needs a swap dock or hangar to be useful']);
  if (has('battery_swap', 'contact_charge') && !has('dock', ['charge_pad', 'swap_dock', 'rooftop_hangar'])) w.push(['warn', 'Charging contacts need a charging pad, swap dock or hangar']);
  const aid = has('camera', ['cam_down', 'cam_stereo']) || has('sensors', 'rtk_gps') || has('dock', ['marker_mat', 'cradle', 'charge_pad', 'swap_dock', 'rooftop_hangar']);
  if (c.lvl >= 2 && !has('camera', ['cam_down', 'cam_stereo', 'cam_gimbal', 'cam_nose'])) w.push(['warn', `Autonomy L${c.lvl} needs a camera for remote confirm / landing`]);
  if (c.lvl >= 3 && !aid) w.push(['warn', `Autonomy L${c.lvl} needs a precision-landing aid (down camera, RTK, marker or cradle)`]);
  if (c.lvl >= 3 && !has('payload', ['cradle_hook', 'winch', 'dual_hook'])) w.push(['info', 'Self-loading works best with the cradle hook or winch payload']);
  if (c.lvl >= 4 && !(auto || has('battery_swap', 'contact_charge'))) w.push(['bad', 'L4 means no hands: pick an automatic swap or charging contacts']);
  if (c.lvl >= 4 && !swapDock && !has('dock', 'charge_pad')) w.push(['bad', 'L4 needs a dock (charging pad, swap dock or hangar)']);
  if (has('compute', 'none') && st.sel.camera && OPT[st.sel.camera].viz !== 'none') w.push(['bad', 'Cameras need the companion computer (and the LTE bridge runs on it)']);
  if (has('compute', 'pi_small') && has('camera', ['cam_stereo', 'cam_thermal']) ) w.push(['warn', 'Pi 3A+ is too weak for this camera + LTE bridge; pick Pi 5 or Jetson']);
  selected().forEach(o => (o.conflicts || []).forEach(cid => { if (selected().some(x => x.id === cid)) w.push(['bad', `${o.name} conflicts with ${OPT[cid].name}`]); }));
  return w;
}

/* ---------- risks ---------- */
const RISKS = DATA.risks, RMAP = DATA.riskMap;
function residual(r) {
  let L = r.likelihood, S = r.severity; const by = [];
  (RMAP[r.id] || []).forEach(([id, dL, dS]) => {
    const on = id.startsWith('frame:') ? id.slice(6) === st.frame : selected().some(o => o.id === id);
    if (on) { L += dL; S += dS; by.push(id); }
  });
  return { L: Math.max(1, L), S: Math.max(1, S), by };
}

/* ---------- render: header ---------- */
const root = $('#garage'); const THUMB = {}; const LOOKS = DATA.looks || {};
const ICK = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
const img = (id) => THUMB[id] ? `<img src="${THUMB[id]}" alt="">` : '<span class="ph"></span>';
function renderFrames() { $('#frames').innerHTML = Object.entries(FR).map(([k, f]) => `<button class="fr${st.frame === k ? ' on' : ''}" data-frame="${k}" title="${esc(f.sub)}${k === 'P1' ? ' · right-click (or long-press): engineering page' : ''}">${esc(f.short)}</button>`).join(''); }
// Santanero Uno engineering page: right-click (desktop) or long-press (touch) on its frame button
(() => { const fb = document.getElementById('frames'); if (!fb) return; const go = () => { location.href = './uno/'; };
  fb.addEventListener('contextmenu', e => { const b = e.target.closest('[data-frame="P1"]'); if (b) { e.preventDefault(); go(); } });
  let lp = 0; fb.addEventListener('touchstart', e => { if (e.target.closest('[data-frame="P1"]')) lp = setTimeout(go, 650); }, { passive: true });
  ['touchend', 'touchmove', 'touchcancel'].forEach(t => fb.addEventListener(t, () => clearTimeout(lp), { passive: true })); })();
/* ---------- render: inventory ---------- */
const repOf = (s) => { const v = st.sel[s.id]; const pick = s.multi ? v[v.length - 1] : v; if (pick && OPT[pick].viz !== 'none') return pick; return (DATA.options.find(o => o.slot === s.id && o.viz !== 'none' && !o.default) || OPT[pick]).id; };
function renderSlots() {
  $('#cats').innerHTML = SLOTS.map(s => {
    const v = st.sel[s.id]; const changed = s.multi ? v.length : (v && !isIncluded(OPT[v]));
    return `<button class="cat${st.slot === s.id ? ' on' : ''}" data-slot="${s.id}" title="${esc(s.label)}" aria-label="${esc(s.label)}"><span class="ci">${img(repOf(s))}</span><span class="cl">${esc(s.tag || s.label)}</span>${changed ? '<em></em>' : ''}</button>`;
  }).join('');
  fitCats();
}
let focus = null;
function renderItems() {
  const s = SLOTS.find(x => x.id === st.slot); const items = DATA.options.filter(o => o.slot === st.slot);
  $('#slotTitle').textContent = s.label; $('#slotHint').innerHTML = (s.multi ? 'stack several' : '') + (DATA.notes && DATA.notes[s.id] ? ` <button class="chip" id="noteBtn" title="How these compare">Compare</button>` : '');
  const nb = $('#slotNote'); if (nb) nb.textContent = (DATA.notes || {})[s.id] || '';
  const shown = sortFilter(items, s); renderFilter(items, shown, s);
  $('#items').innerHTML = shown.map(o => {
    const [, , rc] = rarity(o); const on = s.multi ? st.sel[s.id].includes(o.id) : st.sel[s.id] === o.id;
    return `<button class="tile${on ? ' on' : ''}" data-opt="${o.id}" style="--r:${rc}" title="${esc(o.name)}">${img(o.id)}${on ? `<span class="ck">${ICK}</span>` : ''}${st.sort === 'fit' && fitOf(o) != null ? `<span class="fs" title="Fit for this frame (0-100)">${fitOf(o)}</span>` : ''}<span class="tn">${esc(o.short || o.name)}</span></button>`;
  }).join('') || '<p class="mut" style="grid-column:1/-1;padding:10px">Nothing matches these filters.</p>';
  fitNames('#items');
  focus = DATA.options.find(o => o.id === (s.multi ? st.sel[s.id][st.sel[s.id].length - 1] : st.sel[s.id])) || items[0];
  renderInfo(focus);
}
/* ---------- sort + filter ---------- */
const SORTS = [['fit', 'Best for this drone'], ['cheap', 'Cheapest first'], ['dear', 'Most expensive first'], ['light', 'Lightest first'], ['heavy', 'Heaviest first'], ['az', 'A to Z'], ['fast', 'Fastest delivery'], ['easy', 'Least engineering']];
const isBig = () => /^(V1|H1)/.test(st.frame);
const fitOf = o => { const v = isBig() ? o.score_v1 : o.score_poc; return v == null ? null : Math.round(v); };
const priceOf = o => o.price_abs != null ? o.price_abs : delta(o, 'cost_eur');
const massOf = o => o.mass_abs != null ? o.mass_abs : delta(o, 'mass_g');
const fl = (sid) => st.flt[sid] || (st.flt[sid] = {});
function sortFilter(items, s) {
  const f = fl(s.id); const isOn = o => s.multi ? st.sel[s.id].includes(o.id) : st.sel[s.id] === o.id;
  let a = items.filter(o => isOn(o) || ((f.maxP == null || priceOf(o) <= f.maxP) && (f.maxM == null || massOf(o) <= f.maxM) && (!f.tier || o.supplier_tier === f.tier) && (!f.ver || o.estimate === false) && (!f.stage || (f.stage === 'POC' ? (o.score_poc || 0) >= 60 : (o.score_v1 || 0) >= 60))));
  const k = { fit: o => -(fitOf(o) ?? (o.default ? 60 : 40)), cheap: priceOf, dear: o => -priceOf(o), light: massOf, heavy: o => -massOf(o), fast: o => o.lead_days || 0, easy: o => o.dev_weeks || 0 }[st.sort];
  a = a.slice().sort(st.sort === 'az' ? (x, y) => x.name.localeCompare(y.name) : (x, y) => (k(x) - k(y)) || x.name.localeCompare(y.name));
  return a;
}
function renderFilter(items, shown, s) {
  const f = fl(s.id); const box = $('#flt'); const P = items.map(priceOf), Mm = items.map(massOf);
  const pMin = Math.min(...P), pMax = Math.max(...P), mMin = Math.min(...Mm), mMax = Math.max(...Mm);
  const tiers = [...new Set(items.map(o => o.supplier_tier).filter(Boolean))];
  const n = ['maxP', 'maxM', 'tier', 'ver', 'stage'].filter(k => f[k] != null && f[k] !== '' && f[k] !== false).length;
  const open = box.classList.contains('open');
  const rng = (id, lab, lo, hi, v, fmt) => hi > lo ? `<label class="fr"><span>${lab} <b>${v == null ? 'any' : fmt(v)}</b></span><input type="range" id="${id}" min="${lo}" max="${hi}" step="${Math.max(1, Math.round((hi - lo) / 50))}" value="${v == null ? hi : v}"></label>` : '';
  box.innerHTML = `<div class="fb"><select id="sortSel" aria-label="Sort">${SORTS.map(([k, l]) => `<option value="${k}"${st.sort === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <button class="chip${n ? ' on' : ''}" id="fltBtn" aria-expanded="${open}">Filter${n ? ' · ' + n : ''}</button><span class="mut">${shown.length}/${items.length}</span></div>
    <div class="fp">${rng('fP', 'Max price', Math.floor(pMin), Math.ceil(pMax), f.maxP, v => (v < 0 ? '−€' : '€') + Math.abs(v).toLocaleString('en'))}${rng('fM', 'Max mass', Math.floor(mMin), Math.ceil(mMax), f.maxM, v => v + ' g')}
    <div class="frc"><button class="chip${!f.stage ? ' on' : ''}" data-fstage="">Any stage</button><button class="chip${f.stage === 'POC' ? ' on' : ''}" data-fstage="POC">Good for POC</button><button class="chip${f.stage === 'V1' ? ' on' : ''}" data-fstage="V1">Good for V1</button></div>
    ${tiers.length > 1 ? `<div class="frc"><button class="chip${!f.tier ? ' on' : ''}" data-ftier="">Any maker</button>${tiers.map(t => `<button class="chip${f.tier === t ? ' on' : ''}" data-ftier="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>` : ''}
    <div class="frc"><label class="tg"><input type="checkbox" id="fVer"${f.ver ? ' checked' : ''}> Verified prices only</label><button class="chip" id="fReset">Reset</button></div></div>`;
}
function renderInfo(o) {
  if (!o) { $('#info').innerHTML = ''; return; }
  const c = delta(o, 'cost_eur'), m = delta(o, 'mass_g'); const [, rn, rc] = rarity(o);
  $('#info').innerHTML = `<div class="nm"><b>${esc(o.name)}</b><span><span class="${c > 0 ? 'up' : c < 0 ? 'dn' : ''}">${c ? sgn(c).replace(/^([+−])/, '$1€') : '€0'}</span>${m ? ' · ' + sgn(m) + ' g' : ''}${o.dev_weeks ? ' · ' + o.dev_weeks + ' wk' : ''} · <span style="color:${rc}">${isIncluded(o) ? 'Stock' : rn}</span></span></div><button class="ib" data-more="${o.id}" title="Details"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg></button>`;
}
function renderCard(o) {
  const card = $('#card'); if (!o) { card.classList.remove('open'); return; }
  card.innerHTML = `<button class="ib x" data-close="card" title="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><h3>${esc(o.name)}</h3><p>${esc(o.parts)}${o.estimate ? ' · price estimated' : ''}</p>
  ${LOOKS[o.id] && LOOKS[o.id].mount ? `<p>Mounts: ${esc(LOOKS[o.id].mount)}</p>` : ''}
  <div class="dk"><div><b>${sgn(delta(o, 'cost_eur')).replace(/^([+−±])/, '$1€')}</b><span>drone</span></div><div><b>${sgn(delta(o, 'mass_g'))} g</b><span>mass</span></div><div><b>${o.lead_days || 0} d</b><span>delivery</span></div><div><b>${o.dev_weeks || 0} wk</b><span>engineering</span></div></div>
  ${o.ground_cost_eur ? `<p class="gnote">Ground / hub equipment ${eur(o.ground_cost_eur)}</p>` : ''}${o.ground_note ? `<p class="gnote">${esc(o.ground_note)}</p>` : ''}
  ${o.why ? `<p class="why">${esc(o.why)}</p>` : ''}
  ${o.score_poc != null ? `<div class="fits"><span>POC fit <b>${o.score_poc}</b></span><span>V1 fit <b>${o.score_v1}</b></span>${o.maker ? `<span>${esc(o.maker)}${o.supplier_tier ? ' · ' + esc(o.supplier_tier) : ''}</span>` : ''}${o.price_abs != null ? `<span>Unit price <b>${eur(o.price_abs)}</b>${o.estimate ? ' (est.)' : ' ✓'}</span>` : ''}</div>` : ''}
  ${o.specs && Object.keys(o.specs).length ? `<div class="specs">${Object.entries(o.specs).map(([k, v]) => `<span>${esc(k.replace(/_/g, ' '))} <b>${esc(v)}</b></span>`).join('')}</div>` : ''}
  ${o.anim ? `<p class="mut">Scale ${o.scale}/5 · ${esc((o.functions || []).join(', '))} · ${esc(o.stage || '')}</p>` : ''}
  <ul class="pc">${o.pros.map(p => `<li class="p">${esc(p)}</li>`).join('')}${o.cons.map(p => `<li class="c">${esc(p)}</li>`).join('')}</ul>
  ${o.dock_lab ? `<a class="src" href="./docks/#${esc(o.dock_lab)}">Open in Dock Lab ↗</a> ` : ''}${o.source ? `<a class="src" href="${esc(o.source)}" target="_blank" rel="noopener">Source ↗</a>` : ''}`;
  card.classList.add('open');
}
/* ---------- render: HUD + timeline ---------- */
const SV = { min: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>', km: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>', day: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>' };
function renderStats() {
  const c = compute(); window.__garageState = c;
  const pct = Math.min(130, c.cost / c.F.cap * 100), hud = $('#hud'); const open = hud.classList.contains('open');
  hud.classList.toggle('over', c.over);
  hud.innerHTML = `<div class="cost"><b>${eur(c.cost)}</b><span>${c.over ? eur(c.cost - c.F.cap) + ' over' : eur(c.F.cap - c.cost) + ' left'}</span></div>
  <div class="bar"><i style="width:${pct / 1.3}%"></i><u style="left:${100 / 1.3}%"></u></div>
  <div class="ks"><div class="${c.E < 25 ? 'wn' : ''}" title="Flight time, min">${SV.min}<b>${c.E.toFixed(0)}</b></div><div class="${c.R < 8 ? 'wn' : ''}" title="Delivery radius, km">${SV.km}<b>${c.R.toFixed(1)}</b></div><div title="Days until ready on Aruba">${SV.day}<b>${c.total}</b></div></div>
  <div id="more"><div class="r"><span>Flight time</span>${c.E.toFixed(1)} min</div><div class="r"><span>Radius</span>${c.R.toFixed(1)} km</div><div class="r"><span>Take-off weight</span>${c.m.toFixed(2)} kg</div><div class="r"><span>Thrust / weight</span>${c.TW.toFixed(2)}</div><div class="r"><span>Autonomy</span>L${c.lvl}</div><div class="r"><span>Cap</span>${eur(c.F.cap)}</div>${c.ground ? `<div class="r"><span>Ground / dock</span>${eur(c.ground)}</div>` : ''}
  <label class="pl">Payload <output>${st.payload.toFixed(2)} kg</output><input id="payload" type="range" min="0" max="2.5" step="0.05" value="${st.payload}"></label>
  ${c.warn.map(([k, t]) => `<div class="w ${k}">${esc(t)}</div>`).join('')}</div>`;
  if (open) hud.classList.add('open');
  $('#payload').addEventListener('input', e => { st.payload = +e.target.value; save(); renderStats(); });
  const bad = c.warn.filter(w => w[0] !== 'info').length; const rb = $('#openReport'); rb.querySelector('b')?.remove(); if (bad) rb.insertAdjacentHTML('beforeend', `<b>${bad}</b>`);
  renderTimeline(c);
}
const dayStr = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
function renderTimeline(c = compute()) {
  const T = c.total; const crit = c.ph.filter(p => p[0] !== 'Engineering (overlapping)');
  $('#tlDate').innerHTML = `Aruba <span>${dayStr(T)}</span>`;
  // critical path segments; engineering shown as its own segment if it is the longer track
  const eng = c.ph.find(p => p[0] === 'Engineering (overlapping)'); const hw = crit.slice(0, 4);
  const segs = eng[2] > hw.reduce((a, p) => a + p[2], 0) ? [eng, crit[4]] : crit;
  $('#tlBar').innerHTML = segs.map(([n, s, d, col]) => `<i style="width:${d / T * 100}%;background:${col}" data-tip="${esc(n)} · ${d} d"></i>`).join('');
}
/* ---------- build report ---------- */
function renderReport() {
  const c = compute(); const ch = selected().filter(o => !isIncluded(o)); const T = c.total;
  $('#report .body').innerHTML = `
  <h3>${esc(c.F.name)}</h3><p class="mut">${esc(c.F.sub)} · payload ${st.payload.toFixed(2)} kg · flight time and range scaled from the research-site model (estimate)</p>
  <div class="rk">${[[eur(c.cost), 'drone landed'], [eur(c.ground), 'ground/dock'], [c.E.toFixed(1) + ' min', 'flight time'], [c.R.toFixed(1) + ' km', 'radius'], [c.m.toFixed(2) + ' kg', 'MTOW'], ['L' + c.lvl, 'autonomy'], [c.dev + ' wk', 'engineering'], [T + ' d', 'to Aruba']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  <h4>Checks</h4>${c.warn.length ? c.warn.map(([k, t]) => `<div class="w ${k}">${esc(t)}</div>`).join('') : '<div class="w ok">All checks pass</div>'}
  <h4>Timeline · ready ${dayStr(T)}</h4>${c.ph.map(([n, s, d, col]) => `<div class="tr"><span>${esc(n)}</span><div><i style="left:${s / T * 100}%;width:${Math.max(.8, d / T * 100)}%;background:${col}"></i></div><em>${d ? d + ' d' : '—'}</em></div>`).join('')}
  <h4>Changes from stock (${ch.length})</h4>
  <div class="scroll"><table><thead><tr><th>Part</th><th>Slot</th><th>€ drone</th><th>€ ground</th><th>g</th><th>wk</th></tr></thead><tbody>
  ${ch.map(o => `<tr><td>${esc(o.name)}</td><td>${esc(SLOTS.find(s => s.id === o.slot).label)}</td><td>${sgn(delta(o, 'cost_eur'))}</td><td>${o.ground_cost_eur ? eur(o.ground_cost_eur) : ''}</td><td>${sgn(delta(o, 'mass_g'))}</td><td>${o.dev_weeks || ''}</td></tr>`).join('') || '<tr><td colspan="6">Stock build</td></tr>'}
  </tbody></table></div>
  <h4>Pros and cons</h4>
  <div class="pcg">${ch.map(o => `<div><b>${esc(o.name)}</b><ul class="pc">${o.pros.map(p => `<li class="p">${esc(p)}</li>`).join('')}${o.cons.map(p => `<li class="c">${esc(p)}</li>`).join('')}</ul></div>`).join('') || '<p class="mut">Equip parts to see their trade-offs here.</p>'}</div>
  <h4>Share</h4><button id="copyBuild" class="btn">Copy build summary</button>`;
  $('#copyBuild').onclick = () => { const txt = `${c.F.name} build\nDrone landed ${eur(c.cost)} (cap ${eur(c.F.cap)}), ground ${eur(c.ground)}\nFlight ${c.E.toFixed(1)} min, radius ${c.R.toFixed(1)} km, MTOW ${c.m.toFixed(2)} kg, T/W ${c.TW.toFixed(2)}, autonomy L${c.lvl}\nReady on Aruba in ~${T} days\nChanges:\n` + ch.map(o => `- ${o.name} (${sgn(delta(o, 'cost_eur'))} €, ${sgn(delta(o, 'mass_g'))} g, ${o.dev_weeks || 0} wk)`).join('\n'); navigator.clipboard.writeText(txt).then(() => $('#copyBuild').textContent = 'Copied', () => $('#copyBuild').textContent = 'Copy blocked'); };
}
/* ---------- risks tab ---------- */
const CATS = ['All', ...new Set(RISKS.map(r => r.category))];
const RI = {
  bird: '<path d="M2 9c3 0 5 2 7 4 1-4 4-7 9-7l4 1-3 2c0 6-4 10-10 10H6l3-3c-2-1-5-4-7-7z"/>',
  bullet: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  thief: '<circle cx="12" cy="7" r="4"/><path d="M8 7h8M5 21c0-4 3-7 7-7s7 3 7 7"/>',
  signal_loss: '<path d="M12 20v-7M8.5 9.5a5 5 0 0 1 7 0M5.5 6.5a9 9 0 0 1 13 0M3 3l18 18"/>',
  gps: '<path d="M7 13l4 4M4 10l3-3 7 7-3 3zM13 4l3-3 7 7-3 3M13 11l3-3"/><path d="M4 20c2 0 4-2 4-4"/>',
  motor: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/><path d="M15 3c2 2 4 1 5 3"/>',
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7z"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
  rain: '<path d="M7 15a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  collision_air: '<path d="M2 16l9-3 1-8 2 1v7l8 3v2l-8-1-1 4h-2l1-4-9 1z"/>',
  collision_ground: '<path d="M6 21 9 3h6l3 18M7 9h10M3 6h18M8 15h8"/>',
  box_drop: '<path d="M4 4h16v10H4zM4 9h16M12 17v5M9 19l3 3 3-3"/>',
  people: '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 21c0-4 3-7 6-7s6 3 6 7M14 15c3 0 7 2 7 6"/>',
  hacker: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
  software: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8V5M9 4l1 2M15 4l-1 2M3 12h4M17 12h4M3 18l4-2M21 18l-4-2"/>',
  regulator: '<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><path d="M7 12h10"/>',
  shipping: '<path d="M2 7h12v10H2zM14 10h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  heat: '<path d="M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
  generic: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18v.5"/>'
};
const ricon = v => `<svg viewBox="0 0 24 24">${RI[v] || RI.generic}</svg>`;
const cellCol = (L, S) => { const v = L * S; return v >= 15 ? '#c62f45' : v >= 10 ? '#d9642b' : v >= 5 ? '#c9a227' : '#2f8f6a'; };
function renderRisks() {
  const rr = RISKS.map(r => ({ r, x: residual(r) }));
  const LS = ({ r, x }) => st.residual ? [x.L, x.S] : [r.likelihood, r.severity];
  const tot0 = rr.reduce((a, { r }) => a + r.likelihood * r.severity, 0), tot1 = rr.reduce((a, { x }) => a + x.L * x.S, 0);
  const grid = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => []));
  rr.forEach(e => { const [L, S] = LS(e); grid[5 - S][L - 1].push(e.r); });
  $('#rHeat').innerHTML = `<div class="hm">${grid.map((row, i) => row.map((cell, j) => `<div style="background:${cellCol(j + 1, 5 - i)}">${cell.map(r => `<button class="hi${st.risk === r.id ? ' on' : ''}" data-risk="${r.id}" title="${esc(r.name)}">${ricon(r.viz)}</button>`).join('')}</div>`).join('')).join('')}</div><div class="hx"><span>likelihood →</span><span>severity ↑</span></div>`;
  $('#rScore').innerHTML = `<div><b>${tot0}</b><span>stock</span></div><div><b class="${tot1 < tot0 ? 'dn' : ''}">${tot1}</b><span>this build</span></div><div><b>${tot0 ? Math.round((1 - tot1 / tot0) * 100) : 0}%</b><span>lower</span></div>`;
  $('#rCats').innerHTML = CATS.map(c => `<button class="chip${st.riskCat === c ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('') + `<label class="tg"><input type="checkbox" id="resid" ${st.residual ? 'checked' : ''}> this build</label>`;
  const list = rr.filter(({ r }) => st.riskCat === 'All' || r.category === st.riskCat).sort((a, b) => { const [La, Sa] = LS(a), [Lb, Sb] = LS(b); return Lb * Sb - La * Sa; });
  $('#rList').innerHTML = list.map(e => { const { r, x } = e; const [L, S] = LS(e); const red = r.likelihood * r.severity - x.L * x.S;
    return `<button class="rt${st.risk === r.id ? ' on' : ''}" data-risk="${r.id}" style="--c:${cellCol(L, S)}"><i>${L * S}</i>${red && st.residual ? `<em>−${red}</em>` : ''}${ricon(r.viz)}<span class="tn">${esc(r.name)}</span></button>`; }).join('');
  $('#resid').onchange = e => { st.residual = e.target.checked; pickRisk(st.risk); };
  fitNames('#rList'); renderRiskDetail();
}
function renderRiskDetail() {
  const r = RISKS.find(x => x.id === st.risk); const box = $('#rDetail');
  if (!r || !st.riskOpen) { box.classList.remove('open'); return; }
  const x = residual(r); const mit = RMAP[r.id] || [];
  box.innerHTML = `<button class="ib x" data-close="risk" title="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  <div class="rh"><span style="--c:${cellCol(x.L, x.S)}">${ricon(r.viz)}</span><div><h3>${esc(r.name)}</h3><p class="mut">${esc(r.category)} · L${r.likelihood} × S${r.severity}${x.by.length ? ` → L${x.L} × S${x.S}` : ''}</p></div></div>
  <p>${esc(r.what)}</p>${r.example ? `<p class="ex">${r.example_url ? 'Precedent' : 'Why it can happen'}: ${esc(r.example)}${r.example_url ? ` <a href="${esc(r.example_url)}" target="_blank" rel="noopener">source ↗</a>` : ''}</p>` : ''}${r.anim ? `<h4>What happens to the drone</h4><ol class="steps">${r.anim.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${r.anim.with_mitigation ? `<p class="mut">With mitigation: ${esc(r.anim.with_mitigation)}</p>` : ''}` : ''}
  <h4>Mitigations</h4><ul class="pc">${r.mitigations.map(m => `<li class="p">${esc(m)}</li>`).join('')}</ul>
  ${r.mitigation_cost_eur ? `<p class="mut">Rough mitigation cost: ${eur(r.mitigation_cost_eur)}</p>` : ''}
  ${mit.length ? `<h4>Garage parts that lower it</h4><div class="eqs">${mit.map(([id, dL, dS]) => { if (id.startsWith('frame:')) { const f = FR[id.slice(6)]; return `<button class="eqb${st.frame === id.slice(6) ? ' on' : ''}" data-frame="${id.slice(6)}">${esc(f.short)} frame <small>${dL ? 'L' + dL : ''} ${dS ? 'S' + dS : ''}</small></button>`; } const o = OPT[id]; if (!o) return ''; const on = selected().some(s => s.id === id); return `<button class="eqb${on ? ' on' : ''}" data-equip="${id}">${THUMB[id] ? `<img src="${THUMB[id]}" alt="">` : ''}<span>${on ? '✓ ' : '+ '}${esc(o.name)}<small>${dL ? 'L' + dL : ''} ${dS ? 'S' + dS : ''} · ${sgn(delta(o, 'cost_eur'))} €</small></span></button>`; }).join('')}</div>` : ''}`;
  box.classList.add('open');
}
function fitCats() { // shrink each category caption until it fits its icon width
  requestAnimationFrame(() => $$('#cats .cl').forEach(el => { let f = 10.5; el.style.fontSize = f + 'px'; while (f > 6 && el.scrollWidth > el.clientWidth + 1) { f -= .5; el.style.fontSize = f + 'px'; } }));
}
function fitNames(sel) {
  requestAnimationFrame(() => $$(sel + ' .tn').forEach(el => { let f = 12; el.style.fontSize = f + 'px'; while (f > 8 && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) { f -= .5; el.style.fontSize = f + 'px'; } }));
}

/* ---------- mission ---------- */
const LV = ['L0 Manual RC', 'L1 Auto mission, pilot on site', 'L2 Remote pilot (1:1)', 'L3 Supervised fleet (1:5)', 'L4 Fully autonomous'];
const DOCKFN = { swap_dock: ['land', 'charge', 'swap'], rooftop_hangar: ['land', 'charge', 'shelter'], charge_pad: ['land', 'charge'], cradle: ['land', 'guide'], marker_mat: ['land', 'guide'], cardboard: ['land'], none: [] };
const levelOf = () => +(((OPT[st.sel.autonomy] || {}).viz || 'L1').slice(1)) || 0;
function missionCfg() { const d = OPT[st.sel.dock] || {}, p = OPT[st.sel.payload] || {}; return { level: levelOf(), dockFns: d.functions || DOCKFN[d.viz] || [], dockViz: d.viz, payloadViz: p.viz, dockName: d.name, payloadName: p.name }; }
function setLevel(n) { const pick = DATA.options.find(o => o.id === 'autonomy_l' + n) || DATA.options.find(o => o.slot === 'autonomy' && o.viz === 'L' + n); if (pick) equip(pick.id); }
function svcInfo(ms) { const sv = ms.plan.find(p => p.id === 'service') || {};
  return sv.autoSwap ? { k: 'swap', t: 'Dock swaps the pack by itself', d: 'Empty pack out, full pack in, about 2 min. The empty one charges in the dock for the next flight.' }
    : sv.charge ? { k: 'charge', t: 'Dock charges the drone through its contacts', d: 'No one touches it, but a full charge takes about 60 min (sped up in the scene). Needs a 2nd drone or an L2+ swap dock for back-to-back orders.' }
    : { k: 'hand', t: 'Staff swaps the pack by hand', d: 'About 4 staff-min. Empty packs charge on a bench charger in a LiPo-safe box.' }; }
const MI = { swap: '<svg viewBox="0 0 24 24"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>', charge: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>', hand: '<svg viewBox="0 0 24 24"><path d="M7 11V5a2 2 0 0 1 4 0v5m0-1V4a2 2 0 0 1 4 0v6m0-3a2 2 0 0 1 4 0v7a7 7 0 0 1-14 0v-3a2 2 0 0 1 4 0"/></svg>' };
const FNS = [['land', 'Land'], ['guide', 'Guided'], ['charge', 'Charge'], ['swap', 'Swap'], ['payload_load', 'Loads box'], ['shelter', 'Shelter']];
function renderMission() {
  const box = $('#mPanel'); if (!box || !scene) return; const c = missionCfg(); const ms = scene.missionState(); if (!ms) return;
  const staff = Math.round(ms.plan.reduce((a, p) => a + (p.staff || 0), 0) * 10) / 10, sv = svcInfo(ms), humans = new Set(ms.plan.filter(p => !/Dock|Auto/.test(p.who)).map(p => p.who.replace(/ \(.*/, ''))).size;
  box.innerHTML = `<div class="mh"><h2>Mission</h2><div class="frc"><button class="chip ic" id="mPlay" title="${ms.playing ? 'Pause' : 'Play'}">${ms.playing ? '❚❚' : '▶'}</button><button class="chip ic" id="mRestart" title="Restart">↺</button>${[1, 2, 4].map(v => `<button class="chip${ms.speed === v ? ' on' : ''}" data-speed="${v}">${v}×</button>`).join('')}</div></div>
  <p class="mut sm">Pharmacy → customer, distance shortened in the scene (real ≈ 2–3 km).</p>
  <div class="mlv">${LV.map((l, i) => `<button class="chip${c.level === i ? ' on' : ''}" data-level="${i}" title="${esc(l)}">L${i}</button>`).join('')}</div><p class="sm"><b>${esc(LV[c.level])}</b></p>
  <div class="mstrip">${ms.plan.map((p, i) => `<button class="mseg ${/Dock|Auto/.test(p.who) ? 'a' : 'h'}" data-ph="${p.id}" data-t0="${p.t0}" style="flex:${p.d}" title="${i + 1}. ${esc(p.t)} (${esc(p.who)})"><i></i></button>`).join('')}<span id="mProg"></span></div>
  <div class="mlg"><span class="a">Machine</span><span class="h">Person</span></div>
  <div id="mNow" class="mnow"></div>
  <div class="mk"><div><b>${staff}</b><span>staff-min / order</span></div><div><b>${humans}</b><span>people involved</span></div><div class="${c.level <= 1 ? 'bad' : 'ok'}"><b>${c.level <= 1 ? 'No' : 'Yes'}</b><span>beyond sight</span></div></div>
  <div class="mdk"><div class="mdh"><span class="mi">${MI[sv.k]}</span><div><b>${esc(sv.t)}</b><small>${esc(c.dockName || 'No dock')}</small></div><button class="chip" data-goslot="dock">Change</button></div>
    <div class="mbat"><i id="mBatF"></i><em id="mBatT">100%</em></div>
    <div class="mfn">${FNS.map(([k, l]) => `<span class="${c.dockFns.includes(k) ? 'y' : 'n'}">${c.dockFns.includes(k) ? '✓' : '✗'} ${l}</span>`).join('')}</div>
    <p class="sm mut">${esc(sv.d)}</p>
    <div class="mdh pl"><span class="sm">Payload <b>${esc(c.payloadName || '')}</b></span><button class="chip" data-goslot="payload">Change</button></div></div>
  <details class="mall"${st.mOpen ? ' open' : ''}><summary>All ${ms.plan.length} steps</summary><ol class="mph">${ms.plan.map(p => `<li data-ph="${p.id}" data-t0="${p.t0}"><b>${esc(p.t)}</b><span class="who ${/Dock|Auto/.test(p.who) ? 'a' : 'h'}">${esc(p.who)}</span>${p.staff ? `<small>${p.staff} staff-min</small>` : ''}</li>`).join('')}</ol></details>`;
  const d = box.querySelector('.mall'); d.addEventListener('toggle', () => { st.mOpen = d.open; });
  const cap = $('#rCap'); if (cap) cap.dataset.m = '';
}
function batAt(ms) { // state of charge for the live bar: drains in flight, refilled by the swap or the charge
  const P = (id) => ms.plan.find(p => p.id === id), sv = P('service'), t = ms.t, LOW = 34;
  const f0 = P('takeoff').t0, f1 = P('land').t0 + P('land').d; if (t < f0) return 100; if (t < f1) return 100 - (100 - LOW) * (t - f0) / (f1 - f0);
  if (t < sv.t0) return LOW; const k = (t - sv.t0) / sv.d; if (sv.charge) return LOW + (100 - LOW) * Math.min(1, k / .9); return k < .5 ? LOW : 100;
}
/* ---------- risk story captions ---------- */
function tickCaption() {
  requestAnimationFrame(tickCaption); const cap = $('#rCap'); if (!cap) return;
  if (st.tab === 'mission' && scene && scene.missionState()) { const ms = scene.missionState(); const ph = ms.plan.find(p => p.id === ms.ph) || ms.plan[0];
    if (cap.dataset.m !== ph.id) { cap.dataset.m = ph.id; cap.dataset.r = ''; cap.innerHTML = `<b>${ms.plan.indexOf(ph) + 1}/${ms.plan.length}</b> ${esc(ph.t)} <em>${esc(ph.who)}</em>`; $$('.mph li,.mseg').forEach(li => li.classList.toggle('on', li.dataset.ph === ph.id)); const nw = $('#mNow'); if (nw) nw.innerHTML = `<span>${ms.plan.indexOf(ph) + 1}/${ms.plan.length}</span><b>${esc(ph.t)}</b><em class="${/Dock|Auto/.test(ph.who) ? 'a' : 'h'}">${esc(ph.who)}</em>`; }
    { const pr = $('#mProg'); if (pr) pr.style.left = (100 * ms.t / ms.T) + '%'; const bf = $('#mBatF'), bt = $('#mBatT'); if (bf) { const v = batAt(ms); bf.style.width = v + '%'; bf.style.background = v < 40 ? 'var(--warn)' : 'var(--ok)'; bt.textContent = Math.round(v) + '%' + (ms.ph === 'service' ? (svcInfo(ms).k === 'charge' ? ' · charging' : ' · swapping') : ms.ph === 'ready' ? ' · ready' : ''); } }
    cap.hidden = false; return; }
  cap.dataset.m = '';
  const S = st.tab === 'risks' && st.story; if (!S || !scene || scene.riskPhase() == null) { cap.hidden = true; return; }
  const k = scene.riskPhase(), n = S.steps.length; const i = k < .5 ? 0 : Math.min(n - 1, 1 + Math.floor((k - .5) / .46 * (n - 1)));
  if (cap.dataset.i !== String(i) || cap.dataset.r !== st.risk) { cap.dataset.i = i; cap.dataset.r = st.risk; cap.innerHTML = `<b>${i + 1}/${n}</b> ${esc(S.steps[i])}${S.mitig ? ' <em>with your fitted mitigation</em>' : ''}`; }
  cap.hidden = false;
}
/* ---------- actions ---------- */
let scene = null;
function sync(changed) { if (scene) scene.setBuild(FR[st.frame], st.sel, OPT, changed, LOOKS); const db = $('#dockRun'); if (db) { const has = !!(scene && scene.hasDock()); db.disabled = !has; db.title = has ? 'Run dock' : 'Run dock (pick a dock first)'; if (!has) db.classList.remove('on'); } renderSlots(); renderItems(); renderStats(); if (st.tab === 'risks') pickRisk(st.risk); if (st.tab === 'mission' && scene) { scene.setMission(missionCfg()); renderMission(); } if ($('#report').classList.contains('open')) renderReport(); save(); }
function equip(id) {
  const o = OPT[id]; const s = SLOTS.find(x => x.id === o.slot);
  undoStack.push(JSON.stringify(st.sel));
  if (s.multi) { const a = st.sel[s.id]; st.sel[s.id] = a.includes(id) ? a.filter(x => x !== id) : [...a, id]; }
  else st.sel[s.id] = id;
  (o.conflicts || []).forEach(cid => { const c = OPT[cid]; if (!c) return; const cs = SLOTS.find(x => x.id === c.slot); if (cs.multi) st.sel[cs.id] = st.sel[cs.id].filter(x => x !== cid); else if (st.sel[cs.id] === cid) st.sel[cs.id] = defaults(st.frame)[cs.id]; });
  sync(o.slot);
}
function setFrame(k) { undoStack.push(JSON.stringify(st.sel)); const oldInc = FR[st.frame].included || {}; st.frame = k; const inc = defaults(k); Object.keys({ ...oldInc, ...(FR[k].included || {}) }).forEach(sl => st.sel[sl] = inc[sl]); renderFrames(); sync('frame'); }
function preset(p) { undoStack.push(JSON.stringify(st.sel)); st.frame = p.frame; st.sel = Object.assign(defaults(p.frame), JSON.parse(JSON.stringify(p.sel))); renderFrames(); sync(null); }
function setOffset() { if (!scene) return; const wide = innerWidth > 900; scene.setOffset(wide ? $('#panel').offsetWidth + 24 : 0); }
function setTab(t) { const was = st.tab; st.tab = t; if (was === 'mission' && t !== 'mission' && scene) scene.setMission(null); root.dataset.tab = t; $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); if (t === 'risks') { if (!st.risk) st.risk = RISKS.slice().sort((a, b) => b.likelihood * b.severity - a.likelihood * a.severity)[0].id; pickRisk(st.risk); } else { scene && scene.showRisk(null); if (t === 'mission') { scene && scene.setMission(missionCfg()); renderMission(); } scene && scene.setHover(false); $('#hover').classList.remove('on'); } try { window.history.replaceState(null, '', '#' + t); } catch (e) { } }
function riskStory(r) { // what the 3D scene should show for this risk on this build
  if (!r || !r.anim) return null; const x = residual(r); const mitig = st.residual && x.by.length > 0; let e = r.anim.drone_effect;
  if (mitig) { const has = id => selected().some(o => o.id === id); const hexa = /^(V1|H1)/.test(st.frame);
    if (['fall', 'spin_fall', 'part_detach'].includes(e)) e = has('safety_parachute') || selected().some(o => /parachute|chute/i.test(o.id)) ? 'parachute' : hexa ? 'yaw_wobble' : 'forced_land';
    else if (e === 'fire') e = 'forced_land'; else if (e === 'payload_drop') e = 'hover_hold'; else if (e === 'drift') e = 'yaw_wobble'; }
  return { env: r.anim.env, loc: r.anim.loc, effect: e, steps: mitig && r.anim.with_mitigation ? [r.anim.steps[0], r.anim.with_mitigation] : r.anim.steps, mitig };
}
function pickRisk(id) { st.risk = id; const r = RISKS.find(x => x.id === id); const story = riskStory(r); if (scene) { scene.setHover(story ? story.env === 'outdoor_flight' : r && r.phase.includes('flight')); scene.showRisk(r ? r.viz : null, story); } st.story = story; renderRisks(); }
const undo = () => { const h = undoStack.pop(); if (h) { st.sel = JSON.parse(h); sync(null); } };

root.addEventListener('change', e => { const t = e.target; if (t.id === 'sortSel') { st.sort = t.value; renderItems(); } else if (t.id === 'fVer') { fl(st.slot).ver = t.checked || null; renderItems(); } });
root.addEventListener('input', e => { const t = e.target; if (t.id !== 'fP' && t.id !== 'fM') return; const f = fl(st.slot); const v = +t.value; f[t.id === 'fP' ? 'maxP' : 'maxM'] = v >= +t.max ? null : v; renderItems(); const el = $('#' + t.id); if (el) el.focus(); });
root.addEventListener('click', e => {
  const fb = e.target.closest('#fltBtn,[data-fstage],[data-ftier],#fReset');
  const mb = e.target.closest('[data-level],#mPlay,#mRestart,[data-speed],[data-goslot],.mph li,.mseg');
  if (mb && scene) { const ms = scene.missionState();
    if (mb.dataset.level) setLevel(+mb.dataset.level);
    else if (mb.id === 'mPlay') scene.missionCtl({ playing: !ms.playing });
    else if (mb.id === 'mRestart') scene.missionCtl({ t: 0, playing: true });
    else if (mb.dataset.speed) scene.missionCtl({ speed: +mb.dataset.speed });
    else if (mb.dataset.t0) scene.missionCtl({ t: +mb.dataset.t0 + .01 });
    else if (mb.dataset.goslot) { st.slot = mb.dataset.goslot; setTab('garage'); renderSlots(); renderItems(); return; }
    renderMission(); return; }
  if (e.target.closest('#noteBtn')) { $('#slotNote').classList.toggle('open'); return; }
  if (fb) { const f = fl(st.slot); if (fb.id === 'fltBtn') $('#flt').classList.toggle('open'); else if (fb.id === 'fReset') st.flt[st.slot] = {}; else if (fb.dataset.fstage != null) f.stage = fb.dataset.fstage || null; else f.tier = fb.dataset.ftier || null; renderItems(); return; }
  if (e.target.closest('#more')) return;
  if (e.target.closest('#hud')) { $('#hud').classList.toggle('open'); return; }
  if (!e.target.closest('#loadouts') && !e.target.closest('#lo')) $('#loadouts').classList.remove('open');
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.slot) { st.slot = b.dataset.slot; $('#card').classList.remove('open'); renderSlots(); renderItems(); }
  else if (b.dataset.opt) { const o = OPT[b.dataset.opt]; const s = SLOTS.find(x => x.id === o.slot); if (!s.multi && st.sel[s.id] === o.id) renderCard(o); else { equip(o.id); if ($('#card').classList.contains('open')) renderCard(o); } }
  else if (b.dataset.more) renderCard(OPT[b.dataset.more]);
  else if (b.dataset.close === 'risk') { st.riskOpen = false; renderRiskDetail(); }
  else if (b.dataset.close) renderCard(null);
  else if (b.dataset.equip) { equip(b.dataset.equip); renderRiskDetail(); }
  else if (b.dataset.frame) setFrame(b.dataset.frame);
  else if (b.dataset.tab) setTab(b.dataset.tab);
  else if (b.dataset.risk) { st.riskOpen = true; pickRisk(b.dataset.risk); }
  else if (b.dataset.cat) { st.riskCat = b.dataset.cat; renderRisks(); }
  else if (b.dataset.preset) { preset(DATA.presets[+b.dataset.preset]); $('#loadouts').classList.remove('open'); }
  else if (b.id === 'lo') $('#loadouts').classList.toggle('open');
  else if (b.id === 'undo') undo();
  else if (b.id === 'reset') preset({ frame: st.frame, sel: {} });
  else if (b.id === 'spin') { b.classList.toggle('on'); scene && scene.setSpin(b.classList.contains('on')); }
  else if (b.id === 'hover') { b.classList.toggle('on'); scene && scene.setHover(b.classList.contains('on')); }
  else if (b.id === 'dockRun') { const on = !b.classList.contains('on') && scene && scene.setDock(true); if (!on && scene) scene.setDock(false); b.classList.toggle('on', !!on); }
  else if (b.id === 'cam') scene && scene.resetView();
  else if (b.id === 'openReport') { renderReport(); $('#report').classList.add('open'); }
  else if (b.id === 'closeReport') $('#report').classList.remove('open');
});
$('#tlBar').addEventListener('click', () => { renderReport(); $('#report').classList.add('open'); });
$('#tlBar').addEventListener('mousemove', e => { const i = e.target.closest('i'); const tip = $('#tlTip'); if (!i) { tip.style.display = 'none'; return; } tip.textContent = i.dataset.tip; tip.style.display = 'block'; tip.style.left = Math.min(innerWidth - 200, e.clientX - 40) + 'px'; });
$('#tlBar').addEventListener('mouseleave', () => $('#tlTip').style.display = 'none');
root.addEventListener('mouseover', e => { const b = e.target.closest('.tile'); if (b) renderInfo(OPT[b.dataset.opt]); });
$('#items').addEventListener('mouseleave', () => renderInfo(focus));
$('#items').addEventListener('dblclick', e => { const b = e.target.closest('.tile'); if (b) renderCard(OPT[b.dataset.opt]); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#report').classList.remove('open'); renderCard(null); st.riskOpen = false; renderRiskDetail(); $('#loadouts').classList.remove('open'); } if ((e.ctrlKey || e.metaKey) && e.key === 'z') undo(); });
$('#loadouts').innerHTML = DATA.presets.map((p, i) => `<button data-preset="${i}">${esc(p.name)}<small>${esc(p.note)}</small></button>`).join('');

renderFrames(); renderSlots(); renderItems(); renderStats(); tickCaption();
const initTab = (location.hash || '').slice(1) === 'risks' ? 'risks' : 'garage';
try {
  scene = createGarage($('#gl'), { preserve: !!window.__TEST__, noLoop: !!window.__TEST__, site: DATA.site });
  scene.setBuild(FR[st.frame], st.sel, OPT, null, LOOKS);
  window.__garage = scene; if (window.__TEST__) window.__gdata = { DATA, FR, OPT, LOOKS, defaults }; setOffset(); addEventListener('resize', () => { setOffset(); fitNames('#items'); fitNames('#rList'); fitCats(); });
  $('#loading').remove();
  makeThumbs(FR.P1, defaults('P1'), OPT, LOOKS, SLOTS, (id, url) => {
    if (!id) { renderSlots(); window.__thumbsDone = true; return; }
    THUMB[id] = url; const t = $(`.tile[data-opt="${id}"]`); if (t) { const ph = t.querySelector('.ph'); if (ph) ph.outerHTML = `<img src="${url}" alt="">`; }
  });
} catch (err) { $('#loading').textContent = 'The 3D view could not start (WebGL is off in this browser). The inventory, numbers and risks still work.'; console.error(err); }
setTab(initTab);
addEventListener('hashchange', () => setTab((location.hash || '').slice(1) === 'risks' ? 'risks' : 'garage'));
