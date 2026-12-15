// ===== Dock Lab player + UI =====
const FAM = { A: 'Land & lock', B: 'Battery swap', C: 'Package handling', D: 'Wild systems', E: 'Best-of hybrids', F: 'Street & building', G: 'Best-case details', V: 'V1 finalists', K: 'Cube variants', W: 'Best case' };
const BEST = ['W01', 'K01', 'K18', 'K16', 'K13', 'V01'];
const FUN = { land: 'Land', center: 'Centre', lock: 'Lock', battery: 'Battery swap', package: 'Package', charge: 'Charge', shelter: 'Shelter', multi: 'Multi-drone', mobile: 'Mobile', weather: 'Weather' };
const FICON = { land: 'M4 18h16M12 4v10m-4-4 4 4 4-4', center: 'M12 3v4m0 10v4M3 12h4m10 0h4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', lock: 'M6 11h12v9H6zM8 11V7a4 4 0 0 1 8 0v4', battery: 'M3 8h15v8H3zM18 11h3v2h-3M7 10v4m3-4v4', package: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', charge: 'M13 2 5 14h6l-1 8 8-12h-6z', shelter: 'M3 12 12 4l9 8M5 11v9h14v-9', multi: 'M4 6h6v6H4zM14 6h6v6h-6zM9 15h6v6H9z', mobile: 'M3 15h13l3-4h2v4M6 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1', weather: 'M7 16a4 4 0 0 1 0-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 16zM9 19l-1 2m5-2-1 2' };
const ico = (k, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${FICON[k] || ''}"/></svg>`;
const eur = x => '€' + Math.round(x).toLocaleString('en-US').replace(/,/g, '.');
const TEST = !!window.__TEST__;
const errors = []; window.addEventListener('error', e => errors.push(String(e.message)));
let store = {}; try { store = JSON.parse(localStorage.getItem('dlab') || '{}'); } catch (e) { store = {}; }
let cloudT = null, cloudRef = null;
const saveStore = () => { try { localStorage.setItem('dlab', JSON.stringify(store)); } catch (e) {} };
const touch = () => { store.t = Date.now(); saveStore(); if (cloudRef) { clearTimeout(cloudT); cloudT = setTimeout(() => cloudRef.set({ rate: store.rate, t: store.t }).then(() => syncMsg('Saved to cloud'), () => syncMsg('Saved on this device only')), 700); } };
function syncMsg(m) { const e = document.getElementById('sync'); if (e) e.textContent = m; }
async function cloud() {
  try {
    if (!window.claude || !claude.use) return syncMsg('Saved on this device');
    const db = await claude.use('db'); if (!db) return syncMsg('Saved on this device');
    const ref = db.doc('ratings/main'); const snap = await ref.get();
    if (snap.exists && !(snap.metadata && snap.metadata.fromCache)) {
      const r = snap.data();
      if (r && r.rate && (!store.t || (r.t || 0) > store.t)) { store.rate = Object.assign({}, r.rate); store.t = r.t || Date.now(); saveStore(); chips(); renderList(); if (cur) renderInfo(); }
      else if (store.t && store.t > (r.t || 0)) await ref.set({ rate: store.rate, t: store.t });
    } else if (!snap.exists && Object.keys(store.rate).length) { store.t = store.t || Date.now(); await ref.set({ rate: store.rate, t: store.t }); }
    cloudRef = ref; syncMsg('Ratings sync to the cloud');
  } catch (e) { syncMsg('Saved on this device'); }
}
store.star = store.star || {}; store.rate = store.rate || {}; for (const k in store.star) if (store.star[k] && !store.rate[k]) store.rate[k] = 'love'; store.star = {};
const RL = { love: '♥ Love', maybe: '◐ Maybe', nope: '✕ Nope' };

// ---------- 3D ----------
const view = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, preserveDrawingBuffer: TEST });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.72;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x121a30); scene.fog = new THREE.Fog(0x121a30, 7, 24);
const camera = new THREE.PerspectiveCamera(40, 1, .05, 120);
const controls = new OrbitControls(camera, view); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .495; controls.minDistance = .8; controls.maxDistance = 30;
function lights(sc) {
  sc.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3f55, 1.3));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.0); sun.position.set(5, 9, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02;
  sc.add(sun); return sun;
}
const sun = lights(scene);
const drone = K.makeDrone(); scene.add(drone.root);

function mount(c, sc, d) {
  const world = new THREE.Group(); sc.add(world);
  K.casHome(d); K.boxHome(d);
  const ctx = { world, drone: d, K, THREE };
  let ctl;
  try { ctl = c.build(ctx); } catch (e) { errors.push(c.id + ' build: ' + e.message); ctl = { reset() {}, steps: [{ t: 'Error', c: e.message, d: 1, f() {} }] }; }
  if (c.ground !== 'none') { const gp = K.ground(world, c.ground || 'pavers', 30); gp.material = gp.material.clone(); gp.material.color.multiplyScalar(.42); const gr = new THREE.GridHelper(30, 60, 0x2a3a5c, 0x1e2a44); gr.position.y = .002; world.add(gr); }
  if (c.person !== false) { const f = c.foot || [2, 2]; const pp = c.person || [-(f[0] / 2 + .7), -(f[1] / 2 + .3)]; K.person(world, [pp[0], 0, pp[1]], .6); }
  const steps = ctl.steps || []; let T = 0; steps.forEach(s => { s.t0 = T; T += s.d; });
  const at = t => {
    K.casHome(d); K.boxHome(d); K.dronePose(d, [-6, 5, -3], 0, 1);
    try {
      ctl.reset && ctl.reset();
      for (const s of steps) { if (t >= s.t0 + s.d) s.f(1); else { s.f(K.clamp((t - s.t0) / s.d)); return s; } }
    } catch (e) { if (errors.length < 50) errors.push(c.id + ' step: ' + e.message); }
    return steps[steps.length - 1];
  };
  const dispose = () => { K.casHome(d); K.boxHome(d); sc.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); };
  return { world, steps, T, at, dispose };
}
function frameCam(cam, m, c, ctl) {
  if (c.cam) { cam.position.set(...c.cam); if (cam.aspect < 1) { const L0 = new THREE.Vector3(...(c.look || [0, .8, 0])); cam.position.sub(L0).multiplyScalar(1 + (1 - cam.aspect) * 1.1).add(L0); } const L = new THREE.Vector3(...(c.look || [0, .8, 0])); if (ctl) ctl.target.copy(L); cam.lookAt(L); return; }
  const f = c.foot || [2, 2], h = Math.max(c.h || 1.5, 1.2), r = Math.max(f[0], f[1], h, 2.2) * (cam.aspect > 1.6 ? 1.3 : cam.aspect < 1 ? 1.1 + (1 - cam.aspect) * 1.2 : 1.1);
  const L = new THREE.Vector3(0, Math.min(h * .45, 2.5), 0);
  cam.position.set(r * 1.05, Math.max(h * 1.05, r * .7), r * 1.3);
  if (ctl) ctl.target.copy(L); cam.lookAt(L);
}
let cur = null, M = null, t = 0, playing = !TEST, speed = 1, propA = 0;
function spinProps(d, dt) { propA += dt * 45 * d.spin; d.props.forEach((p, i) => { if (d.spin > .01) p.rotation.y = propA * (i % 2 ? 1 : -1); p.userData.disc.material.opacity = d.spin * .22; p.children[0].visible = d.spin < .3; }); }
function resize() { const r = { width: view.clientWidth || 1, height: view.clientHeight || 1 }; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; if (typeof sw !== 'undefined' && sw.on) camera.setViewOffset(r.width, r.height, 0, r.height * .2, r.width, r.height); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
addEventListener('resize', resize); try { new ResizeObserver(() => resize()).observe(view); } catch (e) {}

// ---------- UI ----------
const $ = s => document.querySelector(s);
const state = { best: true, fam: 'all', sort: 'auto', rate: 'all', round: 'all', need: {} };
function visible() {
  if (state.best) return BEST.map(id => DL.list.find(c => c.id === id)).filter(Boolean);
  let L = DL.list.filter(c => (state.round === 'all' || String(c.round || 1) === state.round) && (state.fam === 'all' || c.fam === state.fam) && (state.rate === 'all' || (store.rate[c.id] || 'none') === state.rate) && Object.keys(state.need).every(k => !state.need[k] || (c.func || []).includes(k)));
  const key = { auto: c => -(c.auto * 10 + c.wild), wild: c => -(c.wild * 10 + c.auto), cost: c => c.cost, turn: c => c.turn, id: c => c.id };
  const f = key[state.sort] || key.id; return L.sort((a, b) => ((b.round || 1) >= 3 && (a.round || 1) >= 3 ? (b.round - a.round) : ((b.round || 1) >= 3) - ((a.round || 1) >= 3)) || f(a) - f(b) || (a.id < b.id ? -1 : 1));
}
const dots = (n, cls) => `<span class="dots ${cls}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const rate3 = id => `<div class="rate3">${['love', 'maybe', 'nope'].map(r => `<button class="${r}${store.rate[id] === r ? ' on' : ''}" data-r="${r}" data-rid="${id}">${RL[r]}</button>`).join('')}</div>`;
function setRate(id, r) { if (r) store.rate[id] = r; else delete store.rate[id]; touch(); chips(); renderList(); if (cur && cur.id === id) renderInfo(); }
function renderList() {
  const L = visible(); $('#count').textContent = state.best ? L.length + ' best options' : L.length + ' of ' + DL.list.length + ' docks';
  const k = x => x >= 1000 ? '€' + (x / 1000).toFixed(x < 10000 ? 1 : 0).replace('.0', '') + 'k' : eur(x);
  const tt = x => x < 120 ? x + ' s' : Math.round(x / 60) + ' min';
  const rc = { love: 'var(--ok)', maybe: 'var(--warn)', nope: 'var(--bad)' };
  $('#list').innerHTML = L.map(c => `<article class="card${cur && cur.id === c.id ? ' sel' : ''}" data-id="${c.id}" tabindex="0" title="${c.name}: ${c.tag.replace(/"/g, '')}" style="--r:${rc[store.rate[c.id]] || (c.id === 'W01' ? 'var(--ac)' : 'var(--bl)')}">
    <div class="th">${thumbs[c.id] ? `<img src="${thumbs[c.id]}" alt="">` : '<div class="ph"></div>'}</div>
    <span class="fs">${c.id}</span>${store.rate[c.id] ? `<span class="rb ${store.rate[c.id]}">${RL[store.rate[c.id]].split(' ')[0]}</span>` : ''}${c.id === 'W01' ? '<span class="new best">BEST</span>' : ''}
    <h3 class="cn">${c.name}</h3></article>`).join('') || '<p class="mut" style="padding:12px">Nothing matches. Clear a filter.</p>';
}
$('#info').addEventListener('click', e => { const s = e.target.closest('[data-r]'); if (s) { const id = s.dataset.rid, r = s.dataset.r; setRate(id, store.rate[id] === r ? null : r); } });
$('#list').addEventListener('click', e => {
  const b = e.target.closest('.card'); if (b) select(b.dataset.id);
});
$('#list').addEventListener('keydown', e => { const b = e.target.closest('.card'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(b.dataset.id); } });
function chips() {
  $('#fams').innerHTML = ['all', ...Object.keys(FAM)].map(k => `<button class="chip${state.fam === k ? ' on' : ''}" data-fam="${k}">${k === 'all' ? 'All' : FAM[k]}</button>`).join('');
  $('#needs').innerHTML = ['battery', 'package', 'lock', 'shelter', 'multi', 'mobile'].map(k => `<button class="chip ic${state.need[k] ? ' on' : ''}" data-need="${k}" title="Must have: ${FUN[k]}">${ico(k, 16)}<span>${FUN[k]}</span></button>`).join('') ;
  $('#rounds').innerHTML = [['all', 'All'], ['4', '★ Cube variants'], ['3', '★ V1 finalists'], ['2', 'Round 2'], ['1', 'Round 1']].map(([k, l]) => `<button class="chip${state.round === k ? ' on' : ''}" data-rd="${k}">${l}</button>`).join('');
  $('#rates').innerHTML = ['all', 'love', 'maybe', 'nope', 'none'].map(k => `<button class="chip${state.rate === k ? ' on' : ''}" data-rf="${k}">${k === 'all' ? 'All' : k === 'none' ? 'Not rated' : RL[k]} <small class="mut">${k === 'all' ? DL.list.length : DL.list.filter(c => (store.rate[c.id] || 'none') === k).length}</small></button>`).join('');
}
document.addEventListener('click', e => {
  const f = e.target.closest('[data-fam]'); if (f) { state.fam = f.dataset.fam; chips(); renderList(); }
  const n = e.target.closest('[data-need]'); if (n) { state.need[n.dataset.need] = !state.need[n.dataset.need]; chips(); renderList(); }
  const rd = e.target.closest('[data-rd]'); if (rd) { state.round = rd.dataset.rd; chips(); renderList(); }
  const rf = e.target.closest('[data-rf]'); if (rf) { state.rate = rf.dataset.rf; chips(); renderList(); }
});
$('#sort').addEventListener('change', e => { state.sort = e.target.value; renderList(); });
function renderInfo() {
  const c = cur; if (!c) return;
  $('#info').innerHTML = `<div class="ih"><div><span class="fam">${c.id} · ${FAM[c.fam] || c.fam}</span><h2>${c.name}</h2></div>
    ${store.rate[c.id] ? `<span class="rb ${store.rate[c.id]}">${RL[store.rate[c.id]]}</span>` : ''}</div>
    <p class="tag">${c.tag}</p>
    <div class="fx">${(c.func || []).map(k => `<span title="${FUN[k]}">${ico(k, 14)}${FUN[k]}</span>`).join('')}</div>
    <div class="kp"><div><b>${dots(c.auto, 'a')}</b><span>Automation</span></div><div><b>${dots(c.wild, 'w')}</b><span>Wildness</span></div>
    <div><b>${eur(c.cost)}</b><span>${BEST.includes(c.id) ? "Lean V1 build" : "Ideal build"}</span></div><div><b>${c.turn < 120 ? c.turn + ' s' : Math.round(c.turn / 60) + ' min'}</b><span>Turnaround</span></div>
    <div><b>${c.foot ? c.foot[0] + '×' + c.foot[1] + ' m' : '–'}</b><span>Footprint</span></div><div><b>${c.h ? c.h + ' m' : '–'}</b><span>Height</span></div></div>
    ${rate3(c.id)}
    <details><summary>More: POC path, pros, cons</summary>
    <p class="poc"><b>POC version:</b> ${c.poc || '–'}</p>
    <div class="pc"><ul class="pro">${(c.pros || []).map(x => `<li>${x}</li>`).join('')}</ul><ul class="con">${(c.cons || []).map(x => `<li>${x}</li>`).join('')}</ul></div>
    <ol class="how">${M.steps.map(s => `<li><b>${s.t}.</b> ${s.c || ''}</li>`).join('')}</ol></details>`;
}

function renderSteps() {
  $('#steps').innerHTML = M.steps.map((s, i) => `<button class="sg" data-i="${i}" style="flex:${s.d}" title="${s.t}"><span>${s.t}</span></button>`).join('') + '<i id="ph"></i>';
}
$('#steps').addEventListener('click', e => { const b = e.target.closest('.sg'); if (b) { t = M.steps[+b.dataset.i].t0 + .001; tick(0); } });
$('#steps').addEventListener('pointerdown', e => { if (e.target.closest('.sg')) return; });
function select(id) {
  const c = DL.list.find(x => x.id === id); if (!c) return;
  if (M) M.dispose(); cur = c; M = mount(c, scene, drone); t = 0;
  frameCam(camera, M, c, controls); renderSteps(); renderInfo(); renderList(); tick(0);
  if (!TEST) try { history.replaceState(null, '', '#' + id); } catch (e) {}
  if (innerWidth < 820 && !sw.on && !TEST) scrollTo({ top: 0, behavior: 'smooth' });
}
let lastStep = null;
function tick(dt) {
  if (!M) return;
  t = (t + dt * speed) % M.T;
  const s = M.at(t); spinProps(drone, dt);
  if (s !== lastStep) { lastStep = s; $('#cap').innerHTML = s ? `<b>${s.t}</b> ${s.c || ''}` : ''; document.querySelectorAll('.sg').forEach((b, i) => b.classList.toggle('on', M.steps[i] === s)); }
  const ph = document.getElementById('ph'); if (ph) ph.style.left = (100 * t / M.T) + '%';
}
$('#play').addEventListener('click', () => { playing = !playing; $('#play').innerHTML = playing ? '❚❚' : '▶'; });
$('#spd').addEventListener('click', () => { speed = speed === 1 ? .5 : speed === .5 ? 2 : 1; $('#spd').textContent = speed + '×'; });
$('#recam').addEventListener('click', () => frameCam(camera, M, cur, controls));
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (playing) tick(dt); else spinProps(drone, 0); controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop); }

// ---------- swipe mode ----------
const sw = { on: false, q: [], hist: [] };
const ratedText = () => ['love', 'maybe', 'nope'].map(r => RL[r].slice(2) + ': ' + (DL.list.filter(c => store.rate[c.id] === r).map(c => c.id + ' ' + c.name).join(', ') || '–')).join('\n');
function swMode(on) {
  sw.on = on; document.body.classList.toggle('sw', on); $('#swipe').hidden = !on; $('#sdone').hidden = true;
  $('#mBrowse').classList.toggle('on', !on); $('#mSwipe').classList.toggle('on', on);
  if (on) { sw.q = visible().filter(c => !store.rate[c.id]).map(c => c.id); sw.hist = []; swNext(); } else { chips(); renderList(); }
  resize(); if (M) frameCam(camera, M, cur, controls);
}
function swNext() {
  if (!sw.q.length) return swDone();
  const id = sw.q[0]; select(id); playing = true; $('#play').innerHTML = '❚❚'; const c = cur;
  $('#scard').className = 'glass'; $('#scard').style.transform = '';
  $('#scard').innerHTML = `<span class="stamp l">LOVE</span><span class="stamp n">NOPE</span><span class="stamp m">MAYBE</span>
    <span class="fam">${c.id} · ${FAM[c.fam]}${c.id === 'W01' ? ' <span class="new best">BEST CASE</span>' : ''}</span><h2>${c.name}</h2><p class="tag">${c.tag}</p>
    <div class="cs" style="margin:0 0 4px"><span><em>Automation</em>${dots(c.auto, 'a')}</span><span><em>Wildness</em>${dots(c.wild, 'w')}</span><span><em>Cost</em><b>${eur(c.cost)}</b></span><span><em>Turnaround</em><b>${c.turn < 120 ? c.turn + ' s' : Math.round(c.turn / 60) + ' min'}</b></span></div>
    <p class="mut poc2" style="margin:6px 0 0;font-size:13px"><b style="color:var(--ink)">POC version:</b> ${c.poc || '–'}</p>`;
  const n = DL.list.length, done = DL.list.filter(x => store.rate[x.id]).length;
  $('#sprog').textContent = done + ' of ' + n + ' rated · ' + sw.q.length + ' left';
}
function swRate(r) {
  if (!sw.on || !sw.q.length || sw.busy) return; sw.busy = !TEST;
  const id = sw.q.shift(); sw.hist.push([id, store.rate[id]]);
  if (r) { store.rate[id] = r; touch(); } else sw.q.push(id);
  const el = $('#scard'), dx = r === 'love' ? 700 : r === 'nope' ? -700 : 0, dy = r === 'maybe' ? -500 : r ? 0 : 400;
  el.classList.add('fly'); el.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 30}deg)`; el.style.opacity = 0;
  const go = () => { sw.busy = false; el.style.opacity = 1; swNext(); }; if (TEST) go(); else setTimeout(go, 260);
}
function swUndo() { const h = sw.hist.pop(); if (!h) return; const [id, prev] = h; if (prev) store.rate[id] = prev; else delete store.rate[id]; touch(); sw.q = [id, ...sw.q.filter(x => x !== id)]; $('#sdone').hidden = true; $('#swipe').hidden = false; swNext(); }
function swDone() {
  $('#swipe').hidden = true; const L = r => DL.list.filter(c => store.rate[c.id] === r);
  $('#sdone').hidden = false;
  $('#sdone').innerHTML = `<h2>All ${DL.list.length} docks rated</h2>
    <div class="cols">${['love', 'maybe', 'nope'].map(r => `<div class="${r[0]}"><h3>${RL[r]} · ${L(r).length}</h3><ul>${L(r).map(c => `<li>${c.id} ${c.name}</li>`).join('')}</ul></div>`).join('')}</div>
    <p class="mut" style="margin:0;font-size:13px">Copy your ratings and paste them in the chat so Claude can build on them.</p>
    <div class="drow"><button class="pri" id="sCopy">Copy my ratings</button><button id="sUndo2">↶ Undo last</button><button id="sRedo">Re-rate all</button><button id="sBack">Back to browse</button></div>`;
}
$('#mSwipe').addEventListener('click', () => swMode(true)); $('#mBrowse').addEventListener('click', () => swMode(false));
$('#sLove').addEventListener('click', () => swRate('love')); $('#sNope').addEventListener('click', () => swRate('nope')); $('#sMaybe').addEventListener('click', () => swRate('maybe'));
$('#sSkip').addEventListener('click', () => swRate(null)); $('#sUndo').addEventListener('click', swUndo);
$('#sdone').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'sCopy') { navigator.clipboard.writeText('Dock Lab ratings\n' + ratedText()).then(() => b.textContent = 'Copied ✓', () => b.textContent = 'Copy failed: select the lists instead'); }
  if (b.id === 'sUndo2') swUndo(); if (b.id === 'sBack') swMode(false);
  if (b.id === 'sRedo') { sw.q = DL.list.map(c => c.id); sw.hist = []; $('#sdone').hidden = true; $('#swipe').hidden = false; swNext(); }
});
addEventListener('keydown', e => {
  if (!sw.on || e.target.closest('input,select,textarea')) return;
  const k = { ArrowRight: 'love', ArrowLeft: 'nope', ArrowUp: 'maybe' }[e.key];
  if (k) { e.preventDefault(); swRate(k); } else if (e.key === 'ArrowDown') { e.preventDefault(); swRate(null); } else if (e.key === 'Backspace' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); swUndo(); }
});
{ // drag the card
  const el = document.getElementById('scard'); let sx = 0, sy = 0, dx = 0, dy = 0, dn = false;
  const stamp = () => { const q = s => el.querySelector(s); if (!q('.stamp')) return; q('.stamp.l').style.opacity = K.clamp(dx / 120); q('.stamp.n').style.opacity = K.clamp(-dx / 120); q('.stamp.m').style.opacity = K.clamp(-dy / 100) * (Math.abs(dx) < 80 ? 1 : 0); };
  el.addEventListener('pointerdown', e => { if (e.button) return; dn = true; sx = e.clientX; sy = e.clientY; dx = dy = 0; el.setPointerCapture(e.pointerId); el.classList.add('drag'); el.classList.remove('fly'); });
  el.addEventListener('pointermove', e => { if (!dn) return; dx = e.clientX - sx; dy = Math.min(0, e.clientY - sy); el.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 25}deg)`; stamp(); });
  const up = () => { if (!dn) return; dn = false; el.classList.remove('drag');
    const r = dx > 110 ? 'love' : dx < -110 ? 'nope' : dy < -90 ? 'maybe' : null;
    if (r) swRate(r); else { el.classList.add('fly'); el.style.transform = ''; dx = dy = 0; stamp(); } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
// ---------- thumbnails (offscreen, one by one) ----------
const thumbs = {};
function makeThumbs(ids, done) {
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 220;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x121a30); lights(sc); const d = K.makeDrone(); sc.add(d.root);
  const cam = new THREE.PerspectiveCamera(40, 320 / 220, .05, 120);
  let i = 0;
  const next = () => {
    if (i >= ids.length) { r.dispose(); done && done(); return; }
    const id = ids[i++], c = DL.list.find(x => x.id === id); const m = mount(c, sc, d);
    m.at(m.T * (c.hero == null ? .55 : c.hero)); d.props.forEach(p => { p.userData.disc.material.opacity = d.spin * .22; p.children[0].visible = d.spin < .3; });
    frameCam(cam, m, c); r.render(sc, cam); thumbs[c.id] = cv.toDataURL('image/jpeg', .82); m.dispose();
    const el = document.querySelector(`.card[data-id="${c.id}"] .th`); if (el) { const ph = el.querySelector('.ph'); if (ph) ph.outerHTML = `<img src="${thumbs[c.id]}" alt="">`; }
    setTimeout(next, TEST ? 0 : 30);
  };
  next();
}
function setBest(on) {
  state.best = on; document.body.classList.toggle('best', on);
  const b = $('#bestBtn'); b.textContent = on ? 'Show all explored options (' + DL.list.length + ')' : '← Best options';
  b.classList.toggle('back', !on);
  chips(); renderList(); if (sw.on) swMode(true);
  const L = visible(); if (L.length && (!cur || !L.some(c => c.id === cur.id))) select(L[0].id);
}
$('#bestBtn').addEventListener('click', () => setBest(!state.best));
// ---------- boot ----------
chips(); resize();
const start = (location.hash || '').slice(1);
const first = visible()[0];
if (start && !BEST.includes(start) && DL.list.some(c => c.id === start)) state.best = false;
document.body.classList.toggle('best', state.best); $('#bestBtn').textContent = state.best ? 'Show all explored options (' + DL.list.length + ')' : '← Best options';
if (!state.best) $('#bestBtn').classList.add('back');
chips(); renderList();
select(DL.list.find(c => c.id === start) ? start : first ? first.id : (DL.list[0] && DL.list[0].id));
if (!TEST) { cloud(); requestAnimationFrame(loop); setTimeout(() => makeThumbs(DL.list.map(c => c.id)), 400); }
else { $('#loading').remove(); }
setTimeout(() => { const l = document.getElementById('loading'); if (l) l.remove(); }, 50);
window.__DL = { swMode, swRate, ids: () => DL.list.map(c => c.id), list: DL.list, show: select, at(x) { t = x; tick(0); }, frac(f) { t = M.T * f; tick(0); }, total: () => M.T, render() { spinProps(drone, 0); controls.update(); renderer.render(scene, camera); }, errors, thumbs: (ids, cb) => makeThumbs(ids, cb), thumbData: thumbs, steps: () => M.steps.map(s => [s.t, s.t0, s.d]) };
