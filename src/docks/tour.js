// Dock Lab tutorial (engine: src/common/tour.js)
(() => {
  const q = s => document.querySelector(s);
  const best = on => { if (document.body.classList.contains('best') !== on) q('#bestBtn')?.click(); };
  const browse = () => { if (document.body.classList.contains('sw')) q('#mBrowse')?.click(); };
  const n = () => (window.__DL && window.__DL.list.length) || 85;
  let was = { best: true };
  CTour({
    key: 'cascabel-docks-tour-seen',
    ready: () => !q('#loading'),
    start() { browse(); was = { best: document.body.classList.contains('best') }; best(true); const d = q('#info details'); if (d) d.open = false; },
    end() { browse(); best(was.best); const d = q('#info details'); if (d) d.open = false; },
    steps: [
      { sel: null, h: 'Welcome to the Dock Lab', p: () => `Animated 3D concepts for the <b>V1 landing dock</b>: where the hexa lands, gets locked, has its battery swapped and hands over the parcel. ${n()} concepts were explored in five rounds; the best six show first.` },
      { sel: '#list', h: 'The best options', p: '<b>V1 Best Case</b> combines the four loved cube variants (long low box, roof winch, parcel chute, side lockers). The other five are those favourites on their own. Tap a card to load it.' },
      { sel: '#info', h: 'What it does', p: 'The chips show what the dock can do (land, centre, lock, battery swap, package, charge, shelter, multi-drone). Below: <b>automation</b> and <b>wildness</b> (1–5 dots), the lean V1 cost, turnaround time, footprint and height.' },
      { sel: '#info .rate3', h: 'Rate it', p: '<b>Love</b>, <b>Maybe</b> or <b>Nope</b>; tap the same button again to clear it. Ratings are saved and sync to the cloud when that is available, otherwise on this device.' },
      { sel: '#info details', pre: () => { const d = q('#info details'); if (d) d.open = true; }, h: 'More details', p: 'The <b>POC version</b> (how to build a cheap, hand-operated version first), pros and cons, and every step of the animation in words.' },
      { sel: '#bar', pre: () => { const d = q('#info details'); if (d) d.open = false; }, h: 'Watch the cycle', p: 'The caption says what is happening now. Play or pause, tap a step to jump to it, change the speed (½×, 1×, 2×) or reset the view. Drag the 3D view to turn it; scroll or pinch to zoom.' },
      { sel: '.flt', pre: () => best(false), h: () => `All ${n()} concepts`, p: '<b>Show all explored options</b> opens every concept with filters: round, group (land & lock, battery swap, package, wild systems, cube variants…), what it must be able to do and your rating. Sort by most automated, wildest, cheapest or fastest. <b>← Best options</b> goes back.' },
      { sel: 'header .mode', pre: () => best(true), h: 'Swipe & rate', p: 'Rate quickly, one dock at a time: drag the card right to love, left for nope, up for maybe (or use the arrow keys). Undo and Skip are under the card. Browse brings the grid back.' },
      { sel: '.hback', h: 'Back to Home', p: 'The Dock Lab is side research for scoping ideas. The six best docks also sit in the garage\'s <b>Dock</b> slot, so you can fit one there and see cost, timeline and mission change.' },
      { sel: '#tourBtn', h: 'That\'s it', p: 'Reopen this tutorial any time with <b>Tutorial</b>.' },
    ],
  });
})();
