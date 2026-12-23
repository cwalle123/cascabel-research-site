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

// ── ticks, kept on this device ──
document.querySelectorAll('[data-tick]').forEach(c => { const k = 'cascabel-build-' + c.dataset.tick; try { c.checked = localStorage.getItem(k) === '1'; } catch (e) {}
  c.addEventListener('change', () => { try { c.checked ? localStorage.setItem(k, '1') : localStorage.removeItem(k); } catch (e) {} }); });

// ── tutorial ──
const KEY = 'cascabel-mfg-tour-off';
const store = { get() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } },
                set(v) { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} } };
const S = [
  { tab: 'overview', sel: '.nav-in', h: 'Build & manufacturing', p: 'Everything to buy, build, test and ship Santanero Uno. Seven tabs, in the order you need them.' },
  { tab: 'overview', sel: '.page:not([hidden]) .kpis', h: 'The numbers', p: 'Weight, size, distance and time. All calculated, nothing measured yet.' },
  { tab: 'buy', sel: '.page:not([hidden]) section.block', h: 'Shopping list', p: 'Four order rounds with a link per part. Tick what you ordered.' },
  { tab: 'make', sel: '.page:not([hidden]) section.block', h: 'Home-made parts', p: 'Download the drawings for the laser and the printer.' },
  { tab: 'plan', sel: '.page:not([hidden]) ol.ladder', h: 'Assembly', p: 'Do the steps in order. Each one ends with a check.' },
  { tab: 'dock', sel: '.page:not([hidden]) .figs', h: 'Landing table', p: 'The landing pad and dock of this version: two sheets of plywood.' },
  { tab: 'testing', sel: '.page:not([hidden]) table', h: 'Tests', p: 'Nine steps, from the bench to a full delivery.' },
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
