// Home tutorial: short, same look as the sections' tutorials
(() => {
  const KEY = 'cascabel-home-tour-seen';
  const S = [
    { sel: '.hero', h: 'Start here', p: 'Home links the two parts of the Cascabel drone work. The one-line answer says which drone we build and where to find why and how.' },
    { sel: 'a.card.route[href*="design/"]', h: 'Route 1: Design research', p: 'Island market → drone design. What island stores sell, what the drone must carry, 24,476 compared concepts, the POC pick (Santanero Uno) and V1.' },
    { sel: 'a.card.route[href*="build/"]', h: 'Route 2: Build & manufacturing', p: 'Parts → a flying Santanero Uno. The 13-step build, six build routes, suppliers, workshops near Delft and the test ladder.' },
    { sel: 'a.card.route[href*="garage/"]', h: 'Drone garage', p: 'Build your own Santanero Uno: swap parts in 3D and see cost, timeline and risks change.' },
    { sel: 'ol.chain', h: 'How they connect', p: 'Design research ends with the POC pick; Build & manufacturing takes that drone and works out how to build and test it.' },
    { sel: '.nav-tools', h: 'Update and sections', p: 'Update refreshes every section at once (What\'s new is inside it). The section buttons open each route; each has its own tabs and tutorial, and Home brings you back.' },
  ];
  let k = 0, els = null;
  const place = () => {
    const t = document.querySelector(S[k].sel); if (!t) return;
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
    const c = els.card;
    c.querySelector('.cnt').textContent = `STEP ${k + 1} / ${S.length}`;
    c.querySelector('h3').textContent = S[k].h; c.querySelector('p').textContent = S[k].p;
    c.querySelector('[data-a=back]').disabled = k === 0;
    c.querySelector('[data-a=next]').textContent = k === S.length - 1 ? 'Done' : 'Next';
    requestAnimationFrame(place);
  };
  const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const close = () => { if (!els) return; Object.values(els).forEach(e => e.remove()); els = null; removeEventListener('resize', place); removeEventListener('keydown', key); scrollTo({ top: 0 }); };
  const go = d => { k += d; if (k >= S.length) return close(); if (k < 0) k = 0; render(); };
  const open = () => {
    if (els) return; k = 0; try { localStorage.setItem(KEY, '1'); } catch (e) {}
    const mk = c => Object.assign(document.createElement('div'), { className: c });
    const block = mk('tour-block'), spot = mk('tour-spot'), card = mk('tour-card');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tutorial');
    card.innerHTML = `<div class="tour-row"><span class="cnt"></span><button class="btn skip" data-a="skip" type="button">Skip tutorial</button></div><h3></h3><p></p>
      <div class="tour-row"><span></span><span class="go"><button class="btn" data-a="back" type="button">Back</button><button class="btn primary" data-a="next" type="button">Next</button></span></div>`;
    card.querySelector('[data-a=skip]').onclick = close;
    card.querySelector('[data-a=back]').onclick = () => go(-1);
    card.querySelector('[data-a=next]').onclick = () => go(1);
    block.onclick = () => go(1);
    document.body.append(block, spot, card); els = { block, spot, card };
    addEventListener('resize', place); addEventListener('keydown', key);
    render(); card.querySelector('[data-a=next]').focus();
  };
  document.getElementById('tourBtn').addEventListener('click', open);
  let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (!seen && !/[?&]notour/.test(location.search)) setTimeout(open, 500);
})();
