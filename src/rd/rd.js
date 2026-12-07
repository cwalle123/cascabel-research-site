/* ===== REDESIGN 7 Dec 2026 (e): progressive disclosure + motion layer ===== */
(function () {
"use strict";
const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const sheet = (k, t, h, c) => window.rdSheet && window.rdSheet(k, t, h, c);
const escH = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inFold = el => !!el.closest("details, .mback, .wn-panel, .tour-pop");
/* 0 · importance allowlist (r4): these state a tab's purpose, its key result/decision, or feed the next step.
   They are never clamped, whatever their length. Folds listed in KEEP_OPEN start open. See site/r4_progress.md. */
const KEEP = [
  '[data-page="overview"] .hero p.lede', '[data-page="overview"] .hero .callout', '#ovKpis',
  '[data-page="requirements"] .hero p.lede', '#r2-budget .bh > p',
  '[data-page="concepts"] .hero p.lede', '#c3Best',
  '[data-page="poc"] .hero p.lede', '#p-next ul',
  '[data-page="v1"] .hero p.lede', '#v1Compare'
];
const KEEP_OPEN = ['#routeLegendFold', '#p2-cost-fold'];
const kept = el => !!el.closest("[data-rd-keep]");
function markKeep() {
  KEEP.forEach(sel => $$(sel).forEach(el => { el.dataset.rdKeep = 1; if (el.classList.contains("kpis")) el.classList.add("rd-all"); }));
  KEEP_OPEN.forEach(sel => $$(sel).forEach(d => { if (d.dataset.rdKo) return; d.dataset.rdKo = 1; d.open = true; }));
}

/* 1 · one-line explanations: long section intros clamp to 2 lines, "Learn more" opens a sheet */
function clampText() {
  $$(".page .bh > p, .page .hero p.lede").forEach(p => {
    if (p.dataset.rdc || kept(p) || p.textContent.trim().length < 320) return; /* only hide when a real chunk (≈40%+) would be hidden */
    p.dataset.rdc = 1; p.classList.add("rd-clamp");
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more"; b.textContent = "Learn more";
    const host = p.closest(".bh, .hero > div") || p.parentElement;
    const h = host.querySelector("h1, h2") || p.closest(".page").querySelector("h1");
    b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", () => { const k = p.closest(".page").querySelector(".kicker .label"); sheet(k ? k.textContent : "Learn more", h ? h.textContent : "", `<div class="rd-sheet-text"><p>${p.innerHTML}</p></div>`); });
    p.after(b);
  });
}

function clampCallout() {
  $$(".page .hero .callout").forEach(c => { if (c.dataset.rdc || kept(c) || c.textContent.length < 480) return; c.dataset.rdc = 1; c.classList.add("rd-clamp3");
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more"; b.textContent = "Read the full answer"; b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", () => sheet("Overview", "Answer in one line", `<div class="rd-sheet-text"><p>${c.innerHTML}</p></div>`)); c.after(b); });
}

/* 2 · long bullet lists show 3 items, the rest behind "+ N more" */
function clampLists() {
  $$(".page ul.tidy, .page ul.check").forEach(ul => {
    if (ul.dataset.rdl || kept(ul) || inFold(ul)) return;
    const li = [...ul.children].filter(x => x.tagName === "LI"); if (li.length < 7) return; /* hide only if ≥4 items (≥40%) would be hidden */
    ul.dataset.rdl = 1; li.slice(3).forEach(x => x.classList.add("rd-x"));
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more"; const lab = () => ul.classList.contains("rd-open") ? "Show less" : `${li.length - 3} more`;
    b.textContent = lab(); b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { ul.classList.toggle("rd-open"); b.textContent = lab(); b.setAttribute("aria-expanded", ul.classList.contains("rd-open")); });
    ul.after(b);
  });
}

/* 2b · long tables show 6 rows, the rest behind "Show all N rows" */
function clampTables() {
  $$(".page table").forEach(tb => {
    if (tb.dataset.rdt || kept(tb) || inFold(tb) || tb.closest(".rd-noclamp")) return;
    const rows = $$(":scope > tbody > tr", tb); if (rows.length < 11) return; /* hide only if ≥5 rows (≥40%) would be hidden */
    tb.dataset.rdt = 1; const mark = () => $$(":scope > tbody > tr", tb).slice(6).forEach(r => r.classList.add("rd-x")); mark();
    new MutationObserver(() => { if (!$$(":scope > tbody > tr.rd-x", tb).length) mark(); }).observe(tb, { childList: true, subtree: true });
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more rd-tmore";
    const lab = () => tb.classList.contains("rd-open") ? "Show fewer rows" : `Show all ${rows.length} rows`;
    b.textContent = lab(); b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { tb.classList.toggle("rd-open"); b.textContent = lab(); b.setAttribute("aria-expanded", tb.classList.contains("rd-open")); });
    (tb.closest(".scroll, .card") || tb).after(b);
  });
}

/* 2c · controls on demand: the price sliders open from one button */
function adjustables() {
  [["s3Scen", "Show the design behind each price"]].forEach(([id, lab]) => {
    const tb = document.getElementById(id); if (!tb || tb.dataset.rdz) return; tb.dataset.rdz = 1; tb.classList.add("rd-terse");
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more"; b.textContent = lab; b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { const on = tb.classList.toggle("rd-terse"); b.textContent = on ? lab : "Hide designs"; b.setAttribute("aria-expanded", !on); });
    (tb.closest(".scroll, .card") || tb).after(b);
  });
  [["m2Ctrl", "Adjust prices and hardware"]].forEach(([id, lab]) => {
    const c = document.getElementById(id); if (!c || c.dataset.rda) return; c.dataset.rda = 1; c.classList.add("rd-adj"); c.hidden = true;
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more"; b.id = id + "Btn"; b.textContent = lab; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", id);
    b.addEventListener("click", () => { c.hidden = !c.hidden; b.setAttribute("aria-expanded", !c.hidden); b.textContent = c.hidden ? lab : "Hide controls"; if (!c.hidden) c.querySelector("input") && c.querySelector("input").focus({ preventScroll: true }); });
    c.before(b);
  });
}

/* r6: stat strips always sit in one row on wide screens (column count = visible tiles); balanced rows on phones */
function kcols(k) { const n = [...k.children].filter(x => x.classList.contains("kpi") && getComputedStyle(x).display !== "none").length || k.children.length;
  k.style.setProperty("--kc", Math.max(1, n)); k.style.setProperty("--kcm", n % 3 === 0 || n === 5 ? 3 : n === 1 ? 1 : 2); k.style.setProperty("--kct", n <= 7 ? n : Math.ceil(n / 2)); k.classList.add("rd-row"); requestAnimationFrame(() => kfit(k)); if (!k.dataset.rdro && window.ResizeObserver) { k.dataset.rdro = 1; let w0 = 0; let mt; new MutationObserver(() => { clearTimeout(mt); mt = setTimeout(() => kfit(k), 80); }).observe(k, { subtree: true, characterData: true, childList: true }); new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if (w && w !== w0) { w0 = w; kfit(k); } }).observe(k); } }
function kfit(k) { $$(".kpi > b", k).forEach(b => { b.style.removeProperty("font-size"); if (!b.offsetParent) return; let f = parseFloat(getComputedStyle(b).fontSize), i = 0; b.style.removeProperty("white-space"); while (b.scrollWidth > b.clientWidth + 1 && f > 12 && i++ < 30) { f -= 1; b.style.setProperty("font-size", f + "px", "important"); } if (b.scrollWidth > b.clientWidth + 1) b.style.setProperty("white-space", "normal", "important"); }); }
let kfitT; addEventListener("resize", () => { clearTimeout(kfitT); kfitT = setTimeout(() => $$(".kpis.rd-row").forEach(kfit), 120); });
document.addEventListener("click", e => { if (e.target.closest(".tab")) setTimeout(() => $$(".page:not([hidden]) .kpis.rd-row").forEach(kfit), 60); });
/* 3 · stat strips show 4 tiles, the rest behind "More numbers" */
function capKpis() {
  $$(".kpis").forEach(k => {
    if (k.dataset.rdk || kept(k)) return; k.dataset.rdk = 1;
    const b = document.createElement("button"); b.type = "button"; b.className = "rd-more rd-kmore";
    const upd = () => { const n = k.children.length; if (n <= 6) k.classList.add("rd-all"); b.hidden = n <= 6; b.textContent = k.classList.contains("rd-all") ? "Fewer numbers" : `${n - 4} more number${n - 4 === 1 ? "" : "s"}`; b.setAttribute("aria-expanded", k.classList.contains("rd-all")); };
    b.addEventListener("click", () => { k.classList.toggle("rd-all"); upd(); kcols(k); });
    const lng = () => { $$(".kpi > b", k).forEach(x => x.classList.toggle("rd-long", x.textContent.trim().length > 7)); kcols(k); };
    k.after(b); upd(); lng(); new MutationObserver(() => { upd(); lng(); }).observe(k, { childList: true });
  });
}

/* 4 · "+" rows: wrap summary text so title and hint stack; notes open as sheets */
function plusRows() {
  /* small folds (a few lines of plain text) are not worth a click: show them inline */
  $$("details.more, details.note").forEach(d => {
    if (d.dataset.rdi) return; d.dataset.rdi = 1; if (d.closest("#goalCards")) return; /* r7: required results always stay a + row */
    const sum = d.querySelector(":scope > summary"); if (!sum) return;
    const kids = [...d.children].filter(x => x !== sum);
    const txt = kids.map(x => x.textContent).join(" ").replace(/\s+/g, " ").trim();
    const heavy = kids.some(x => x.matches("table,svg,canvas,iframe,details,input,select") || x.querySelector("table,svg,canvas,iframe,details,input,select,button,[id]:empty"));
    if (heavy || txt.length < 20 || txt.length > 360) return;
    const box = document.createElement("div"); box.className = "rd-inline"; if (d.id) box.id = d.id;
    const t = document.createElement("div"); t.className = "rd-inline-t"; const hint = sum.querySelector(".hint"); if (hint) hint.remove();
    t.textContent = sum.textContent.replace(/\s+/g, " ").trim(); box.appendChild(t); kids.forEach(x => box.appendChild(x));
    d.replaceWith(box);
  });
  $$("details.more > summary").forEach(s => {
    if (s.querySelector(".rd-sum")) return;
    const h = s.querySelector(".hint"); if (h && h.firstChild && h.firstChild.nodeType === 3) h.firstChild.textContent = h.firstChild.textContent.replace(/^\s*·\s*/, ""); const w = document.createElement("span"); w.className = "rd-sum"; while (s.firstChild) w.appendChild(s.firstChild); s.appendChild(w);
  });
  $$("details.note > summary").forEach(s => {
    if (s.dataset.rds) return; s.dataset.rds = 1;
    s.setAttribute("aria-haspopup", "dialog");
    s.addEventListener("click", e => {
      const d = s.parentElement, body = d.querySelector(":scope > div"); if (!body || d.closest(".mback")) return;
      e.preventDefault(); const ph = document.createComment("rd"); body.before(ph);
      const wrap = document.createElement("div"); wrap.className = "rd-sheet-text";
      sheet("Learn more", s.textContent.trim(), "", () => { ph.replaceWith(body); });
      const mb = document.getElementById("mBody"); mb.appendChild(wrap); wrap.appendChild(body);
    });
  });
}

/* 5 · count-up numbers (once) */
const counted = new WeakSet();
function countUp(el) {
  if (counted.has(el)) return; counted.add(el); if (RM()) return;
  const t = el.textContent, m = t.match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)([^\d]*)$/); if (!m) return;
  const target = parseFloat(m[2].replace(/,/g, "")); if (!isFinite(target) || target === 0) return;
  const dec = (m[2].split(".")[1] || "").length, comma = m[2].includes(","), t0 = performance.now(), D = 900;
  const fmt = v => { let s = v.toFixed(dec); if (comma) { const [i, f] = s.split("."); s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (f ? "." + f : ""); } return m[1] + s + m[3]; };
  const step = now => { if (!el.isConnected) return; const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(step); else el.textContent = t; };
  el.textContent = fmt(0); requestAnimationFrame(step);
}

/* 6 · scroll reveal (IntersectionObserver), 500–600 ms, cubic-bezier(.2,.8,.2,1) */
let io = null;
function reveal() {
  if (RM() || !("IntersectionObserver" in window)) return;
  if (!io) io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; el.classList.add("on"); io.unobserve(el); $$(".kpi b, .rd-price b", el).forEach(countUp); }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$(".page > section.block, .page > .kpis, .page > .feeds, .page > details.more, .page > section.block .rd-card, .page > section.block > .kpis").forEach((el, i) => {
    if (el.dataset.rdr) return; el.dataset.rdr = 1;
    const r = el.getBoundingClientRect(), page = el.closest(".page");
    if (page && !page.hidden && r.top < innerHeight && r.bottom > 0) { $$(".kpi b, .rd-price b", el).forEach(countUp); return; }
    el.classList.add("rd-rv"); if (el.classList.contains("rd-card")) el.style.transitionDelay = ([...el.parentElement.children].indexOf(el) % 3) * 80 + "ms";
    io.observe(el);
  });
}

/* 7 · tab cross-fade */
function hookShow() {
  if (typeof window.show !== "function" || window.show.rd) return;
  const orig = window.show;
  const wrapped = function (tab, anchor) { const r = orig.apply(this, arguments); const pg = document.querySelector(".page:not([hidden])");
    if (pg && !RM()) { pg.classList.remove("rd-enter"); void pg.offsetWidth; pg.classList.add("rd-enter"); }
    if (pg && anchor) { const el = document.querySelector(anchor.startsWith("#") ? anchor : "#" + anchor); if (el) { let d = el.parentElement && el.closest("details"); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest("details"); } const adj = el.closest(".rd-adj"); if (adj && adj.hidden) { const b = document.getElementById(adj.id + "Btn"); b ? b.click() : (adj.hidden = false); } el.classList.add("on"); el.closest(".rd-rv") && el.closest(".rd-rv").classList.add("on"); } }
    setTimeout(run, 40); return r; };
  wrapped.rd = 1; try { show = wrapped; } catch (e) {} window.show = wrapped;
}

/* r7 · soft scroll hint + bottom page navigator */
function pager() {
  const tabs = $$(".tabs .tab"); if (!tabs.length) return;
  const go = t => { const b = document.querySelector(`.tabs .tab[data-tab="${t}"]`); if (b) { b.click(); scrollTo({ top: 0, behavior: "smooth" }); } };
  $$(".page[data-page]").forEach(pg => {
    if (pg.querySelector(":scope > .rd-pager")) return;
    const i = tabs.findIndex(t => t.dataset.tab === pg.dataset.page); if (i < 0) return;
    const nm = t => t.textContent.replace(/^\s*\d+\s*/, "").trim(), no = t => (t.querySelector("b") || {}).textContent || "";
    const nav = document.createElement("nav"); nav.className = "rd-pager"; nav.setAttribute("aria-label", "Page navigation");
    const btn = (j, cls, html, lab) => `<button type="button" class="${cls}" ${j < 0 || j >= tabs.length || j === i ? "disabled" : `data-go="${tabs[j].dataset.tab}"`} aria-label="${lab}">${html}</button>`;
    const prev = tabs[i - 1], next = tabs[i + 1];
    nav.innerHTML = btn(0, "rp-end", "⏮", "First page") +
      btn(i - 1, "rp-side", prev ? `<span>‹</span><small>${no(prev)}</small> <em class="rp-nm">${nm(prev)}</em>` : "", prev ? "Previous: " + nm(prev) : "No previous page") +
      `<span class="rp-cur" aria-current="page"><small>${no(tabs[i])}</small> ${nm(tabs[i])}</span>` +
      btn(i + 1, "rp-side", next ? `<small>${no(next)}</small> <em class="rp-nm">${nm(next)}</em> <span>›</span>` : "", next ? "Next: " + nm(next) : "No next page") +
      btn(tabs.length - 1, "rp-end", "⏭", "Last page");
    nav.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
    pg.appendChild(nav);
  });
  if (!document.querySelector(".rd-hint")) {
    const h = document.createElement("button"); h.type = "button"; h.className = "rd-hint"; h.setAttribute("aria-label", "Scroll down for more"); h.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    h.addEventListener("click", () => scrollBy({ top: innerHeight * 0.8, behavior: "smooth" }));
    document.body.appendChild(h);
    let raf = 0; const upd = () => { raf = 0; const left = document.documentElement.scrollHeight - (scrollY + innerHeight); h.classList.toggle("on", left > 240 && !((document.querySelector(".tour-card") || {}).offsetParent)); };
    const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener("scroll", q, { passive: true }); addEventListener("resize", q); document.addEventListener("click", () => setTimeout(q, 80)); new ResizeObserver(q).observe(document.body); q();
  }
}
function run() { markKeep(); pager(); setTimeout(() => $$(".kpis").forEach(kcols), 0); adjustables(); clampText(); clampCallout(); clampLists(); clampTables(); capKpis(); plusRows(); reveal(); }

hookShow(); run();
window.addEventListener("load", run);
})();
