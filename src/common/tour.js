// Shared spotlight tutorial for the 3D sections (Drone garage, Dock Lab). Same idea as the Home and Build tutorials.
// CTour({ key, steps:[{sel, h, p, pre}], start(), end() }) -> { open, close }. sel: CSS selector or list (first visible wins);
// p may be a function. pre() runs before the step is shown (switch tab, open a panel). Missing target = centred card.
window.CTour = function (cfg) {
  if (!document.getElementById('ct-css')) {
    const css = document.createElement('style'); css.id = 'ct-css';
    css.textContent = `.ct-block{position:fixed;inset:0;z-index:1000}
.ct-spot{position:fixed;z-index:1001;border-radius:12px;box-shadow:0 0 0 9999px rgba(4,7,16,.72),0 0 0 2px var(--ac,#ff8a1f),0 0 24px 2px rgba(255,138,31,.35);pointer-events:none;transition:top .25s,left .25s,width .25s,height .25s}
.ct-spot.none{width:0!important;height:0!important;top:50%!important;left:50%!important;box-shadow:0 0 0 9999px rgba(4,7,16,.72)}
.ct-card{position:fixed;z-index:1002;width:min(360px,calc(100vw - 24px));background:#0c1428f7;color:var(--ink,#eef2fc);border:1px solid rgba(255,138,31,.55);border-radius:14px;padding:15px 16px;display:flex;flex-direction:column;gap:9px;box-shadow:0 18px 50px rgba(0,0,0,.7);font:14px/1.45 Inter,system-ui,sans-serif;transition:top .25s,left .25s}
.ct-card h3{margin:0;font:700 18px/1.2 'Chakra Petch',sans-serif}.ct-card p{margin:0;color:#c3cce2;font-size:13.5px;line-height:1.55}.ct-card p b{color:#fff}
.ct-row{display:flex;align-items:center;justify-content:space-between;gap:8px}.ct-cnt{font:700 11px 'Chakra Petch',sans-serif;letter-spacing:.12em;color:var(--ac,#ff8a1f)}
.ct-bar{height:3px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden}.ct-bar i{display:block;height:100%;background:var(--ac,#ff8a1f);transition:width .25s}
.ct-card button{font:600 13px 'Chakra Petch',sans-serif;color:inherit;cursor:pointer;border:1px solid rgba(120,150,220,.3);background:rgba(255,255,255,.06);border-radius:9px;padding:7px 13px;min-height:34px}
.ct-card button:hover{border-color:#3fa9ff}.ct-card button:disabled{opacity:.35;cursor:default}.ct-card button.pri{background:var(--ac,#ff8a1f);border-color:var(--ac,#ff8a1f);color:#111}
.ct-card button.skip{border:0;background:none;color:#94a0bd;padding:4px 2px;min-height:0;font:500 12px Inter,sans-serif}.ct-go{display:flex;gap:6px}.ct-hint{font-size:11.5px;color:#7f8aa6}
@media (prefers-reduced-motion:reduce){.ct-spot,.ct-card{transition:none}}`;
    document.head.appendChild(css);
  }
  const S = cfg.steps; let k = 0, els = null, tgt = null;
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden'; };
  const find = sel => { for (const s of [].concat(sel || [])) { const el = [...document.querySelectorAll(s)].find(vis); if (el) return el; } return null; };
  const place = () => {
    if (!els) return; const c = els.card, vw = innerWidth, vh = innerHeight, cw = c.offsetWidth, ch = c.offsetHeight;
    if (!tgt || !vis(tgt)) { els.spot.classList.add('none'); c.style.left = Math.max(8, (vw - cw) / 2) + 'px'; c.style.top = Math.max(8, (vh - ch) / 2) + 'px'; return; }
    els.spot.classList.remove('none');
    let r = tgt.getBoundingClientRect();
    if (r.top < 0 || r.bottom > vh) { tgt.scrollIntoView({ block: r.height > vh * .6 ? 'start' : 'center', behavior: 'instant' }); r = tgt.getBoundingClientRect(); }
    const pad = 5, top = Math.max(4, r.top - pad), left = Math.max(4, r.left - pad);
    const w = Math.min(r.right + pad, vw - 4) - left, h = Math.min(r.bottom + pad, vh - 4) - top;
    Object.assign(els.spot.style, { top: top + 'px', left: left + 'px', width: w + 'px', height: h + 'px' });
    // card: right, left, below, above the highlight; else pinned to the bottom (or top) edge
    const fits = (x, y) => x >= 8 && y >= 8 && x + cw <= vw - 8 && y + ch <= vh - 8;
    const cy = Math.min(Math.max(8, top), vh - ch - 8), cx = Math.min(Math.max(8, left), vw - cw - 8);
    const opts = [[left + w + 12, cy], [left - cw - 12, cy], [cx, top + h + 12], [cx, top - ch - 12]];
    let p = opts.find(([x, y]) => fits(x, y));
    if (!p) p = [Math.max(8, (vw - cw) / 2), top + h / 2 > vh / 2 ? 8 : vh - ch - 8];
    c.style.left = p[0] + 'px'; c.style.top = p[1] + 'px';
  };
  const render = () => {
    const s = S[k]; try { s.pre && s.pre(); } catch (e) { }
    const c = els.card;
    c.querySelector('.ct-cnt').textContent = `STEP ${k + 1} / ${S.length}`;
    c.querySelector('.ct-bar i').style.width = ((k + 1) / S.length * 100) + '%';
    c.querySelector('h3').textContent = typeof s.h === 'function' ? s.h() : s.h;
    c.querySelector('p').innerHTML = typeof s.p === 'function' ? s.p() : s.p;
    c.querySelector('[data-a=back]').disabled = k === 0;
    c.querySelector('[data-a=next]').textContent = k === S.length - 1 ? 'Done' : 'Next';
    tgt = null; place();
    // let the page re-render after pre() before measuring
    requestAnimationFrame(() => requestAnimationFrame(() => { tgt = find(s.sel); place(); setTimeout(place, 320); }));
  };
  const go = d => { k += d; if (k >= S.length) return close(); if (k < 0) k = 0; render(); };
  const key = e => {
    if (!els) return; const m = { Escape: close, ArrowRight: () => go(1), Enter: () => go(1), ArrowLeft: () => go(-1) }[e.key];
    if (m || /^Arrow/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); m && m(); }
  };
  const onResize = () => place();
  function close() {
    if (!els) return; Object.values(els).forEach(e => e.remove()); els = null;
    removeEventListener('resize', onResize); removeEventListener('keydown', key, true); removeEventListener('scroll', onResize, true);
    try { cfg.end && cfg.end(); } catch (e) { }
  }
  function open() {
    if (els) return; k = 0; try { localStorage.setItem(cfg.key, '1'); } catch (e) { }
    try { cfg.start && cfg.start(); } catch (e) { }
    const mk = c => Object.assign(document.createElement('div'), { className: c });
    const block = mk('ct-block'), spot = mk('ct-spot none'), card = mk('ct-card');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tutorial'); card.setAttribute('aria-live', 'polite');
    card.innerHTML = `<div class="ct-row"><span class="ct-cnt"></span><button class="skip" data-a="skip" type="button">Skip tutorial</button></div><div class="ct-bar"><i></i></div><h3></h3><p></p>
      <div class="ct-row"><span class="ct-hint">← → keys · Esc to close</span><span class="ct-go"><button data-a="back" type="button">Back</button><button class="pri" data-a="next" type="button">Next</button></span></div>`;
    card.querySelector('[data-a=skip]').onclick = close;
    card.querySelector('[data-a=back]').onclick = () => go(-1);
    card.querySelector('[data-a=next]').onclick = () => go(1);
    block.onclick = () => go(1);
    document.body.append(block, spot, card); els = { block, spot, card };
    addEventListener('resize', onResize); addEventListener('keydown', key, true); addEventListener('scroll', onResize, true);
    render(); card.querySelector('[data-a=next]').focus({ preventScroll: true });
  }
  const btn = document.getElementById(cfg.btn || 'tourBtn'); if (btn) btn.addEventListener('click', open);
  // first visit: open once the page is ready (not in tests, not with ?notour)
  let seen = false; try { seen = localStorage.getItem(cfg.key) === '1'; } catch (e) { }
  if (!seen && !window.__TEST__ && !/[?&]notour/.test(location.search)) {
    const t0 = Date.now(), wait = () => { if ((cfg.ready ? cfg.ready() : true) || Date.now() - t0 > 20000) setTimeout(open, 700); else setTimeout(wait, 250); };
    addEventListener('load', wait);
  }
  return { open, close };
};
