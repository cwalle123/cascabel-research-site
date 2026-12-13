{
// ── tabs (hash routing, like the research site) ──
const tabs = [...document.querySelectorAll('.tab[data-tab]')];
const ids = tabs.map(t => t.dataset.tab);
const show = (id, keepScroll) => {
  if (!ids.includes(id)) id = 'overview';
  tabs.forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
  document.querySelectorAll('.page').forEach(p => p.hidden = p.dataset.page !== id);
  if (!keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => { history.replaceState(null, '', '#' + t.dataset.tab); show(t.dataset.tab); });
  t.addEventListener('keydown', e => {
    const n = tabs.length, j = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault(); tabs[j].click(); tabs[j].focus();
  });
});
addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1));

// ── tutorial ──
const KEY = 'cascabel-mfg-tour-off';
const store = { get() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } },
                set(v) { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} } };
const S = [
  { tab: 'overview', sel: '.nav-in', h: 'Build & manufacturing', p: 'This section of the Cascabel site covers how Santanero Uno gets from a box of parts to a flying drone. Seven tabs, each opening with one headline and a few big numbers.' },
  { tab: 'overview', sel: '.page:not([hidden]) .callout', h: 'Start with the answer', p: 'Every tab opens with the answer in one line. Read that first; the rest backs it up.' },
  { tab: 'overview', sel: '.page:not([hidden]) .kpis', h: 'The numbers that matter', p: 'POC and V1 route, landed cost against the €2,500 cap, hours for the first build, and when the last part arrives.' },
  { tab: 'overview', sel: '.page:not([hidden]) ol.pipe', h: 'The proposed path', p: 'Buy parts → frame shop → NL prep → ship a near-kit → final build in Aruba. Anything risky or tool-heavy happens in NL while Clifton is still there.' },
  { tab: 'overview', sel: '.page:not([hidden]) .grid3', h: 'Open decisions', p: 'Timing of the carbon plate, the €15 budget margin and where the final build happens. These decide whether the plan works.' },
  { tab: 'plan', sel: '.page:not([hidden]) ol.steps', h: 'Build plan: 13 steps', p: 'The build in order. Steps marked risky need tools, skill or care, which is why they are best done in NL.' },
  { tab: 'plan', sel: '.page:not([hidden]) table.bom', h: 'Parts by supplier', p: 'Every part, its shop, price and expected arrival if ordered Monday 14 Dec. The carbon plate is the last to land.' },
  { tab: 'routes', sel: '.page:not([hidden]) table.routes', h: 'Six routes compared', p: 'From fully DIY to contract assembly: cost against the baseline, lead time, effort and whether it fits the POC or V1.' },
  { tab: 'routes', sel: '.page:not([hidden]) .stack', h: 'Open a route for details', p: 'Risks and suppliers with links. The POC pick (route 4) and V1 pick (route 6) are already open.' },
  { tab: 'methods', sel: '.page:not([hidden]) .grid2', h: 'Suppliers per part', p: 'Who cuts the plates, prints the brackets, makes the harness, and why no kit fits.' },
  { tab: 'facilities', sel: '.page:not([hidden]) .grid2', h: 'Workshops near Delft', p: 'Where to cut, print and assemble. Recommended places are highlighted.' },
  { tab: 'reliability', sel: '.page:not([hidden]) ol.ladder', h: 'Test every unit', p: 'Five workshop tests before any flight, then the open risks and pass thresholds. Real flight acceptance happens in Aruba.' },
  { tab: 'sources', sel: '.page:not([hidden]) .hero .lede', h: 'Tags tell you how sure we are', p: 'est. = estimate, proposed = not yet agreed, unsure / unverified = not confirmed, conflict = sources disagree. Every source is listed on this tab.' },
  { tab: null, sel: '.nav-tools', h: 'Back home', p: 'Home goes to the Cascabel home page, where you can open Design research. Reopen this tutorial any time with Tutorial.' },
];
let k = 0, els = null;
const place = () => {
  const s = S[k], t = document.querySelector(s.sel);
  if (!t) return;
  t.scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = t.getBoundingClientRect(), pad = 6, vh = innerHeight, vw = innerWidth;
  const top = Math.max(4, r.top - pad), h = Math.min(r.height + pad * 2, vh - top - 4);
  Object.assign(els.spot.style, { top: top + 'px', left: Math.max(4, r.left - pad) + 'px', width: Math.min(r.width + pad * 2, vw - 8) + 'px', height: h + 'px' });
  const c = els.card, cw = c.offsetWidth, ch = c.offsetHeight;
  let y = top + h + 12, x = Math.min(Math.max(8, r.left), vw - cw - 8);
    if (y + ch > vh - 8) { y = top - ch - 12;
      if (y < 8) { y = Math.min(Math.max(8, r.top), vh - ch - 8);
        if (r.right + 12 + cw <= vw - 8) x = r.right + 12; else if (r.left - 12 - cw >= 8) x = r.left - 12 - cw; else y = Math.max(8, vh - ch - 12); } }
    c.style.top = y + 'px'; c.style.left = x + 'px';
};
const render = () => {
  const s = S[k];
  if (s.tab) show(s.tab, true);
  els.card.querySelector('.cnt').textContent = `STEP ${k + 1} / ${S.length}`;
  els.card.querySelector('h3').textContent = s.h;
  els.card.querySelector('p').textContent = s.p;
  els.card.querySelector('[data-a=back]').disabled = k === 0;
  els.card.querySelector('[data-a=next]').textContent = k === S.length - 1 ? 'Done' : 'Next';
  requestAnimationFrame(place);
};
const close = () => { if (!els) return; Object.values(els).forEach(e => e.remove()); els = null; removeEventListener('resize', place); removeEventListener('keydown', key); show('overview'); };
const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
const go = d => { k += d; if (k >= S.length) return close(); if (k < 0) k = 0; render(); };
const open = () => {
  if (els) return; k = 0;
  const block = Object.assign(document.createElement('div'), { className: 'tour-block' });
  const spot = Object.assign(document.createElement('div'), { className: 'tour-spot' });
  const card = Object.assign(document.createElement('div'), { className: 'tour-card' });
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tutorial');
  card.innerHTML = `<div class="tour-row"><span class="cnt"></span><button class="btn skip" data-a="skip" type="button">Skip tutorial</button></div>
    <h3></h3><p></p>
    <div class="tour-row"><label><input type="checkbox" data-a="off"> Don't show on open</label>
    <span class="go"><button class="btn" data-a="back" type="button">Back</button><button class="btn primary" data-a="next" type="button">Next</button></span></div>`;
  card.querySelector('[data-a=off]').checked = store.get();
  card.querySelector('[data-a=off]').addEventListener('change', e => store.set(e.target.checked));
  card.querySelector('[data-a=skip]').addEventListener('click', close);
  card.querySelector('[data-a=back]').addEventListener('click', () => go(-1));
  card.querySelector('[data-a=next]').addEventListener('click', () => go(1));
  block.addEventListener('click', () => go(1));
  document.body.append(block, spot, card);
  els = { block, spot, card };
  addEventListener('resize', place); addEventListener('keydown', key);
  render(); card.querySelector('[data-a=next]').focus();
};
document.getElementById('tourBtn').addEventListener('click', open);
if (!store.get() && !location.hash && !/[?&]notour/.test(location.search)) setTimeout(open, 400);
}
