// ── Update (site-wide) + What's new, same behaviour as Design research ──
(() => {
  const $ = id => document.getElementById(id);
  const btn = $('upBtn'), panel = $('upPanel'), wn = $('wnPanel'), dot = $('upDot');
  if (!btn || !panel) return;
  const HOME = 'https://cwalle123.github.io/cascabel-research-site/';
  const onPages = /github\.io$/.test(location.hostname);
  const SITE = HOME;
  const here = onPages ? new URL('.', location.href).href : HOME + (window.UP_PATH || 'build/');
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const when = s => (s || '').replace('T', ' ').replace(/:\d\dZ$/, ' UTC');
  let remote = null, busy = false, timer = 0;
  const newer = r => !!(r && r.built && BUILD.built && r.built > BUILD.built && r.version !== BUILD.version);
  const fresh = v => document.querySelectorAll(`a[href^="${HOME}"]`).forEach(a => { const u = new URL(a.href); u.searchParams.set('v', v); a.href = u.href; });
  const warm = () => Promise.allSettled(['', 'design/', 'build/', 'garage/', 'version.json'].map(p => fetch(SITE + p, { cache: 'reload' })));
  const close = () => { panel.hidden = true; wn.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const open = el => { panel.hidden = el !== panel; wn.hidden = el !== wn; btn.setAttribute('aria-expanded', 'true'); };
  const WN = `<button class="btn up-wn" type="button" data-up="wn">What's new</button>`;
  const mark = () => { const has = newer(remote); dot.hidden = !has; btn.classList.toggle('up-has', has); const lbl = has ? 'Update available' : 'Update'; if (btn.querySelector('svg')) { btn.title = has ? 'Update available: click to get it' : 'Check for a newer version of every section, and see what\'s new'; btn.setAttribute('aria-label', lbl); } else btn.firstChild.textContent = lbl; };
  function render(s) {
    clearTimeout(timer);
    if (s === 'checking') panel.innerHTML = `<h4>Updates</h4><p class="sub">Checking GitHub for a newer version…</p>`;
    else if (s === 'available') panel.innerHTML = `<h4>Update available</h4><p><b>${esc(remote.version)}</b> · built ${esc(when(remote.built))}</p>` +
      ((remote.notes || []).length ? `<ul>${remote.notes.slice(0, 5).map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '') +
      `<p class="sub">You have ${esc(BUILD.version)}. The update refreshes every section.</p><div class="btnrow">` +
      (onPages ? `<button class="btn primary" type="button" data-up="reload">Get the update</button>` : `<button class="btn primary" type="button" data-up="online">Open latest online</button>`) + WN + `</div>`;
    else if (s === 'ok') { panel.innerHTML = `<h4>Updates</h4><p class="up-ok"><b>Up to date ✓</b></p><p class="sub">Version ${esc(BUILD.version)} · all sections</p><div class="btnrow">${WN}</div>`; timer = setTimeout(close, 4000); }
    else panel.innerHTML = `<h4>Updates</h4><p>Couldn't reach GitHub right now.</p><p class="sub">You have version ${esc(BUILD.version)}.</p><div class="btnrow"><button class="btn" type="button" data-up="online">Open online version</button>${WN}</div>`;
  }
  async function check(manual) {
    if (busy) return; busy = true; if (manual) { render('checking'); open(panel); }
    try { const r = await fetch(SITE + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); remote = await r.json(); if (remote.version) fresh(remote.version); }
    catch (e) { busy = false; if (manual) render('offline'); return; }
    busy = false; mark(); if (manual) render(newer(remote) ? 'available' : 'ok');
  }
  wn.innerHTML = '<h4>Recent changes · click to jump</h4>' + WHATS_NEW.map((c, i) =>
    `<button class="wn-item" type="button" data-i="${i}"><b>${c.t}</b>${c.x}<br><small>${c.d} · ${c.h}${c.s ? ' · ' + c.s : ''}</small></button>`).join('');
  btn.addEventListener('click', e => { e.stopPropagation(); if (!panel.hidden || !wn.hidden) { close(); return; } if (newer(remote)) { render('available'); open(panel); } else check(true); });
  panel.addEventListener('click', async e => {
    const b = e.target.closest('[data-up]'); if (!b) return; e.stopPropagation();
    const act = b.dataset.up;
    if (act === 'wn') { clearTimeout(timer); open(wn); return; }
    if (act === 'reload') { b.disabled = true; b.textContent = 'Updating all sections…'; await warm(); location.replace(here + '?v=' + encodeURIComponent(remote.version) + location.hash); return; }
    if (act === 'online') { window.open(here + '?v=' + Date.now(), '_blank', 'noopener'); close(); }
  });
  wn.addEventListener('click', e => {
    e.stopPropagation(); const it = e.target.closest('.wn-item'); if (!it) return;
    const c = WHATS_NEW[+it.dataset.i]; close(); if (c.url === '') return; if (c.url) { const u = new URL(c.url, HOME); if (remote && remote.version) u.searchParams.set('v', remote.version); location.href = u.href; } else location.hash = c.tab;
  });
  document.addEventListener('click', e => { if (!btn.contains(e.target) && !panel.contains(e.target) && !wn.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  setTimeout(() => check(false), 1200);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(false); });
})();
