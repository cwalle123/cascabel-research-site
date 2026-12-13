// Garage Update button: same behaviour as the other sections (reads the site-wide version.json, no-cache).
(() => {
  const $ = id => document.getElementById(id), btn = $('upBtn'), panel = $('upPanel'), dot = $('upDot');
  if (!btn || !panel) return;
  const HOME = __HOME_JSON__, here = /github\.io$/.test(location.hostname) ? new URL('.', location.href).href : HOME + 'garage/';
  const onPages = /github\.io$/.test(location.hostname);
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let remote = null, busy = false, timer = 0;
  const newer = r => !!(r && r.built && BUILD.built && r.built > BUILD.built && r.version !== BUILD.version);
  const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const show = h => { panel.innerHTML = h; panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); };
  const foot = `<p class="uf">Version ${esc(BUILD.version)}</p>`;
  function render(s) {
    clearTimeout(timer);
    if (s === 'checking') show(`<h4>Updates</h4><p>Checking…</p>${foot}`);
    else if (s === 'available') show(`<h4>Update available</h4><p><b>${esc(remote.version)}</b></p>` +
      (onPages ? `<button class="upb" data-up="reload">Get the update</button>` : `<button class="upb" data-up="online">Open latest online</button> <button class="upb" data-up="dl">Download latest</button>`) + foot);
    else if (s === 'ok') { show(`<h4>Updates</h4><p>Up to date ✓</p>${foot}`); timer = setTimeout(close, 3500); }
    else show(`<h4>Updates</h4><p>Offline. Can't reach GitHub.</p><button class="upb" data-up="online">Open online version</button>${foot}`);
  }
  async function check(manual) {
    if (busy) return; busy = true; if (manual) render('checking');
    try { const r = await fetch(HOME + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; remote = await r.json(); }
    catch (e) { busy = false; if (manual) render('offline'); return; }
    busy = false; dot.hidden = !newer(remote); if (manual) render(newer(remote) ? 'available' : 'ok');
  }
  btn.addEventListener('click', e => { e.stopPropagation(); if (!panel.hidden) return close(); if (newer(remote)) render('available'); else check(true); });
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-up]'); if (!b) return; e.stopPropagation();
    if (b.dataset.up === 'reload') location.replace(here + '?v=' + encodeURIComponent(remote.version) + location.hash);
    else if (b.dataset.up === 'online') { window.open(here + '?v=' + Date.now(), '_blank', 'noopener'); close(); }
    else if (b.dataset.up === 'dl') { const a = document.createElement('a'); a.href = here + '?v=' + Date.now(); a.download = 'cascabel-garage.html'; window.open(a.href, '_blank', 'noopener'); close(); }
  });
  document.addEventListener('click', e => { if (!btn.contains(e.target) && !panel.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  setTimeout(() => check(false), 1200);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(false); });
})();
