// Drone garage tutorial (engine: src/common/tour.js)
(() => {
  const q = s => document.querySelector(s);
  const tab = t => { const b = q(`.tab[data-tab="${t}"]`); if (b && !b.classList.contains('on')) b.click(); };
  const slot = s => { const b = q(`.cat[data-slot="${s}"]`); if (b && !b.classList.contains('on')) b.click(); };
  const shut = () => { const c = q('#card .x'); if (c && q('#card.open')) c.click(); q('#loadouts')?.classList.remove('open'); q('#report')?.classList.remove('open'); };
  let was = { tab: 'garage', slot: null };
  CTour({
    key: 'cascabel-garage-tour-seen',
    ready: () => !q('#loading') && window.__thumbsDone,
    start() { was = { tab: q('#garage')?.dataset.tab || 'garage', slot: q('.cat.on')?.dataset.slot }; shut(); tab('garage'); },
    end() { shut(); tab('garage'); if (was.slot) slot(was.slot); if (was.tab !== 'garage') tab(was.tab); },
    steps: [
      { sel: null, h: 'Welcome to the Drone garage', p: 'Build your own Cascabel delivery drone. Swap parts on the 3D drone and watch <b>cost, flight time, range and arrival date on Aruba</b> change live. Drag the 3D view to turn it, scroll or pinch to zoom.' },
      { sel: '#frames', h: 'Pick a base drone', p: '<b>Santanero Uno</b> is the POC (quad 20″, cap €2,500). <b>P2</b> is the backup quad 18″, <b>H1</b> a mid hexa 17″ (cap €3,500) and <b>V1</b> the production hexa 16″ (cap €5,000).' },
      { sel: '#cats', h: '15 part slots', p: 'Battery swap, battery, flight controller, camera, sensors, radio, payload, dock, autonomy, safety and more. An orange dot means you changed that slot from stock.' },
      { sel: ['.sh', '#slotTitle'], h: 'Compare', p: 'The slot name with <b>Compare</b>: a short note on how the options in this slot differ and which one suits the POC or V1.' },
      { sel: '#flt', h: 'Sort and filter', p: '<b>Best for this drone</b> sorts by fit score; you can also sort by price, weight, A–Z, fastest delivery or least engineering. <b>Filter</b> sets a max price and weight, the maker type, verified prices only, and POC or V1 fit.' },
      { sel: '#items', h: 'Tap a tile to fit it', p: 'Each tile is a 3D render of a real part. The number is its fit score for this drone (0–100), the tick marks what is fitted. Tap to swap it onto the drone.' },
      { sel: '#info', h: 'Part details', p: 'The fitted part and its cost change. Tap <b>ⓘ</b> for price, weight, lead time, specs, pros and cons, why it was picked and where to buy it.' },
      { sel: '#items', pre: () => slot('dock'), h: 'Docks, including the Dock Lab', p: 'The Dock slot holds the landing docks, from a cardboard pad to a battery-swap station. The six <b>Dock Lab</b> favourites are here too, with lean V1 cost estimates.' },
      { sel: '#hud', h: 'Live numbers', p: 'Cost against the budget cap, then <b>flight time</b> (min), <b>delivery radius</b> (km) and <b>days until ready on Aruba</b>. Tap it for take-off weight, thrust, a payload slider and warnings.' },
      { sel: '#tl', h: 'Timeline', p: 'When this build is ready on Aruba. Each colour is a phase: order parts, assemble in NL, test-fly in NL, ship to Aruba; hover or tap the bar to see it.' },
      { sel: '#tl .tools', h: 'Tools', p: '<b>Build report</b> (full parts list, timeline, pros and cons; a red number counts warnings), spin the props, hover, <b>Run dock</b> to play the fitted dock\'s animation, and reset the view.' },
      { sel: 'header .hb', h: 'Your builds', p: '<b>Update</b> checks for a newer site version, <b>Loadouts</b> loads ready-made builds (marked pads, self-loading, safety max, V1 full autonomy), then <b>Undo</b> and <b>Back to stock</b>. Your build is saved in this browser.' },
      { sel: '.pg.r', pre: () => tab('risks'), h: 'Risks', p: '46 risks as tiles with their score (likelihood × severity). Tap one to watch it play out in 3D on Aruba, then use the <b>equip</b> buttons to fit parts that lower it. <b>This build</b> scores the risks for your parts; the heat map shows where they sit.' },
      { sel: '#mPanel', pre: () => tab('mission'), h: 'Mission', p: 'A full delivery: pharmacy → customer → back. Pick an autonomy level <b>L0–L4</b> to see what the drone does and what a person does, the staff minutes per delivery, and how the dock swaps or charges the battery.' },
      { sel: 'a.tab[href*="docks"]', pre: () => tab('garage'), h: 'Dock Lab', p: 'Opens the Dock Lab: 85 animated 3D dock concepts for the V1, with the best six first. It has its own tutorial.' },
      { sel: ['#tourBtn', '#homeBtn'], h: 'That\'s it', p: 'Reopen this tutorial any time with the <b>?</b> button. The house icon takes you back to the Cascabel home page.' },
    ],
  });
})();
