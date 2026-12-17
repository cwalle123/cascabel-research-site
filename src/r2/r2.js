"use strict";
(function () {
const R = window.__R2__; if (!R) return;
const D = R.design, MK2 = R.market, SUB = MK2.sub, MKT = MK2.market;
const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
const eur0 = v => (v < 0 ? "−" : "") + "€" + Math.abs(Math.round(v)).toLocaleString("en-US");
const DESIGNS = [...D.poc_top3, ...D.v1_top3, ...(D.v1_alternatives || [])];
const BY = new Map(DESIGNS.map(d => [d.id, d]));
const BP = (d, kg) => d.specs.by_payload[kg] || {};
/* su (8 Dec 2026): display names. P1 = "Santanero Uno" (the POC); the design id stays visible in brackets */
const NM = d => d ? (d.nick ? d.nick + " (" + d.id + ")" : d.id) : "–";
const NMS = d => d ? (d.nick || d.id) : "–";
const CASECOL = { A: "var(--c3)", B1: "var(--c2)", B2: "var(--accent)" };
const CASELAB = { A: "Off-the-shelf", B1: "Partly manufactured (cut carbon frame)", B2: "Partly manufactured + DIY Li-ion pack (excluded)" };
if (!TABS.includes("v1")) TABS.push("v1");
document.querySelectorAll('.tab[data-tab="v1"]').forEach(b => b.addEventListener("click", () => show("v1")));

/* ================= MARKET ================= */
const DEF = { suP: SUB.startup_fee_poc, feP: SUB.fee_poc, suV: SUB.startup_fee_v1_total, feVd: SUB.fee_v1_drone, feVk: SUB.fee_v1_dock, hwP: 2421, hwV: 4000, hwK: 3000, sh: 3 };
const q = Object.assign({}, DEF, store.get("abcR3Sub", {}));
let phase = "poc";
const SL = [["i2SuP", "o2SuP", "suP", eur], ["i2FeP", "o2FeP", "feP", v => eur(v) + "/mo"], ["i2SuV", "o2SuV", "suV", eur], ["i2FeVd", "o2FeVd", "feVd", v => eur(v) + "/mo"], ["i2FeVk", "o2FeVk", "feVk", v => eur(v) + "/mo"], ["i2HwP", "o2HwP", "hwP", eur], ["i2HwV", "o2HwV", "hwV", eur], ["i2HwK", "o2HwK", "hwK", eur], ["i2Sh", "o2Sh", "sh", v => v + "%"]];
function syncSliders() { SL.forEach(([i, o, k, f]) => { $(i).value = q[k]; $(o).textContent = f(q[k]); }); }
SL.forEach(([i, o, k, f]) => $(i).addEventListener("input", () => { q[k] = +$(i).value; $(o).textContent = f(q[k]); store.set("abcR3Sub", q); renderSub(); }));
$("b2Reset").addEventListener("click", () => { Object.assign(q, DEF); store.set("abcR3Sub", q); syncSliders(); renderSub(); });
$("seg2Phase").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { phase = b.dataset.v; $("seg2Phase").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderSize(); }));

const vSplit = () => { const d = Math.round(q.suV * SUB.startup_fee_v1_drone / SUB.startup_fee_v1_total / 5) * 5; return [d, q.suV - d]; };
const PERDEL = SUB.per_delivery.total_eur, FIXED = 100; // LTE €25 + insurance €75 per month
function econ(seg, v1) {
  const hw = v1 ? q.hwV + q.hwK : q.hwP, fee = v1 ? q.feVd + q.feVk : q.feP, su = v1 ? q.suV : q.suP;
  const dm = seg.orders_day * 30, run = dm * PERDEL + hw * 0.015 + FIXED, margin = fee - run;
  const net = Math.max(0, hw - su), pay = margin > 0 ? net / margin : null;
  return { hw, fee, su, dm, run, margin, pay, be: run, be3: run + net / 3 };
}
const SEGS = SUB.economics_by_segment.map(s => ({ segment: s.segment, orders_day: s.orders_day }));
const B = SUB.benchmarks;

function renderFit() {
  const o = MK2.fit.overall;
  $("m2N").textContent = n0(o.skus); $("m2S").textContent = MK2.stores.length;
  document.querySelectorAll(".f2fit").forEach(e => e.textContent = f1(o["purch_fit_2.5"]) + "%");
  $("m2FitH").textContent = `${f1(o["purch_fit_2.5"])}% of island purchases fit the drone box at 2.5 kg`;
  $("m2Kpis").innerHTML = [[f1(o["purch_fit_2.5"]) + "%", "of purchases fit at 2.5 kg"], [f1(o["purch_fit_2.25"]) + "%", "of purchases fit at the 2.25 kg design"], [f1(o["sku_fit_2.5"]) + "%", "of products fit at 2.5 kg"], [n0(o.skus), "verified products"], [MK2.stores.length, "stores with catalogues"], [f1(o.measured_share) + "%", "with a measured weight"]]
    .map(([b, s], i) => `<div class="kpi${i === 0 ? " accent" : ""}"><b>${b}</b><span>${s}</span></div>`).join("");
  const segs = MK2.segments.slice().sort((a, b) => b["purch_fit_2.5"] - a["purch_fit_2.5"] || b.skus - a.skus);
  const W = 560, L = 200, bw = 250, rh = 25, T = 8;
  let g = "";
  segs.forEach((s, i) => { const y = T + i * rh, v = s["purch_fit_2.5"], w = v / 100 * bw, col = v >= 90 ? "var(--accent)" : v >= 50 ? "var(--heavy)" : "var(--big)";
    g += svgText(L - 8, y + 13, s.name.length > 30 ? s.name.slice(0, 29) + "…" : s.name, { a: "end", fill: "var(--ink)", fs: 11.5 }) + `<rect x="${L}" y="${y + 2}" width="${bw}" height="15" rx="2" fill="var(--soft)"/><rect x="${L}" y="${y + 2}" width="${w}" height="15" rx="2" fill="${col}" fill-opacity=".85" data-tip="${esc(s.name)}: ${f1(v)}% of purchases fit · ${n0(s.skus)} products · bought ${esc(s.freq)}"/>` + svgText(L + bw + 8, y + 13, `${f1(v)}% · ${n0(s.skus)}`, { fs: 11 }); });
  $("m2SegChart").setAttribute("viewBox", `0 0 ${W} ${T + segs.length * rh + 6}`); $("m2SegChart").innerHTML = g;
  const ov = MK2.old_vs_new, qu = MK2.quality, isl = MK2.fit.by_island;
  $("m2About").innerHTML = [
    `<b>Source:</b> ${esc(MK2.source)} — every row checked against the store's live catalogue on 6 Dec 2026.`,
    `<b>Islands:</b> ${Object.entries(isl).map(([k, v]) => `${esc(k)} ${n0(v.skus)} products (${f1(v["purch_fit_2.5"])}% of purchases fit)`).join(" · ")}.`,
    `<b>Segments:</b> ${MK2.segments.length} segments from the workbook (replacing the 97 name-rule families); demand = household buying frequency per segment.`,
    `<b>Weights:</b> ${f1(MK2.fit.overall.measured_share)}% measured (tiers A, A2, B); the rest use published reference weights per product type (C1). Measured-only fit: ${f1(MK2.fit.measured_only["purch_fit_2.5"])}% of purchases.`,
    `<b>Prices:</b> shelf prices in € (${n0(qu.no_price)} products without a price).`].map(x => `<li>${x}</li>`).join("");
  $("m2Quality").innerHTML = `<p>Products: ${n0(ov.old_items)} (3 Dec, scraped) → ${n0(ov.new_items)} (6 Dec, verified). Fit at 2.5 kg by products: ${ov.old_fit_2_5_sku}% → ${ov.new_fit_2_5_sku}%. Weight tiers: ${Object.entries(qu.tiers).map(([k, v]) => `${k} ${n0(v)}`).join(", ")}.</p><div class="scroll"><table><thead><tr><th>Store</th><th class="r">3 Dec</th><th class="r">6 Dec</th><th class="r">Change</th></tr></thead><tbody>${ov.by_store.slice(0, 20).map(s => `<tr><td>${esc(s.store)}</td><td class="r">${n0(s.old)}</td><td class="r">${n0(s.new)}</td><td class="r" style="color:${s.delta < 0 ? "var(--big)" : "var(--accent)"}">${s.delta > 0 ? "+" : ""}${n0(s.delta)}</td></tr>`).join("")}</tbody></table></div>`;
}

function renderBench() {
  const st = [["Scooter (financed)", B.scooter.startup_financed, 0], ["Small car (financed)", B.car.startup_financed, 0], ["Drone POC (startup fee)", q.suP, 1], ["Drone V1 (drone + dock)", q.suV, 2]];
  const mo = [["Scooter only", B.monthly.scooter_vehicle_only, 0], ["Car only", B.monthly.car_vehicle_only, 0], ["Scooter + part-time courier", B.monthly.scooter_plus_parttime_driver, 0], ["Scooter + full-time courier", B.monthly.scooter_plus_fulltime_driver, 0], ["Car + full-time courier", B.monthly.car_plus_fulltime_driver, 0], ["Drone POC subscription", q.feP, 1], ["Drone V1 (drone + dock)", q.feVd + q.feVk, 2]];
  const L = 190, bw = 270, rh = 25;
  const col = k => k === 1 ? "var(--accent)" : k === 2 ? "var(--violet)" : "var(--no)";
  const block = (y0, title, rows) => { const max = Math.max(...rows.map(r => r[1])) || 1; let s = svgText(0, y0, title, { fill: "var(--ink)", w: 600, fs: 12.5 });
    rows.forEach((r, i) => { const y = y0 + 10 + i * rh, w = Math.max(2, r[1] / max * bw); s += svgText(L - 8, y + 13, r[0], { a: "end", fs: 11.5, fill: r[2] ? "var(--ink)" : "var(--muted)" }) + `<rect x="${L}" y="${y + 2}" width="${w}" height="15" rx="2" fill="${col(r[2])}" fill-opacity="${r[2] ? 0.9 : 1}"/>` + svgText(L + w + 7, y + 13, eur(r[1]), { fs: 11.5, fill: r[2] ? "var(--ink)" : "var(--muted)" }); });
    return s; };
  const y2 = 22 + st.length * rh + 34;
  $("m2Bench").setAttribute("viewBox", `0 0 560 ${y2 + 10 + mo.length * rh + 8}`);
  $("m2Bench").innerHTML = block(14, "One-time startup cost", st) + block(y2, "Monthly cost", mo);
  const svSt = B.scooter.startup_financed - q.suP, svMo = B.monthly.scooter_plus_parttime_driver - q.feP, svMoV = B.monthly.scooter_plus_fulltime_driver - (q.feVd + q.feVk);
  $("m2Save").innerHTML = `<ul class="sub tidy">
    <li><b>POC:</b> startup ${eur(q.suP)} vs ${eur(B.scooter.startup_financed)} to start with a financed scooter (${svSt >= 0 ? eur(svSt) + " cheaper" : eur(-svSt) + " dearer"}); monthly ${eur(q.feP)} vs ${eur(B.monthly.scooter_plus_parttime_driver)} for a scooter and a part-time courier (${svMo >= 0 ? eur(svMo) + " a month less" : eur(-svMo) + " a month more"}).</li>
    <li><b>V1:</b> startup ${eur(q.suV)} (drone ${eur(vSplit()[0])} + dock ${eur(vSplit()[1])}); monthly ${eur(q.feVd)} + ${eur(q.feVk)} = ${eur(q.feVd + q.feVk)} vs ${eur(B.monthly.scooter_plus_fulltime_driver)} for a scooter and a full-time courier (${svMoV >= 0 ? eur(svMoV) + " less" : eur(-svMoV) + " more"}).</li>
    <li><b>Unlimited deliveries</b> within capacity: about ${Math.round(SUB.cap_per_drone_day)} deliveries per drone per 10-hour day, against 3–20 orders a day for a typical subscriber.</li>
    <li><b>Delivery apps</b> charge ${B.platforms.commission_pct_range[0]}–${B.platforms.commission_pct_range[1]}% commission per order; the subscription is a flat fee.</li></ul>`;
  const dr = SUB.defaults_rule;
  $("m2PriceHow").innerHTML = `<p>Startup fee = ${dr.startup_discount_pct}% below ${esc(dr.startup_reference)}. POC monthly fee = ${dr.monthly_discount_pct}% below ${esc(dr.poc_monthly_reference)}; V1 = ${dr.monthly_discount_pct}% below ${esc(dr.v1_monthly_reference)}, ${esc(dr.v1_split)}.</p><p>${esc(dr.why)}</p><p>Scooter: landed ${eur(B.scooter.vehicle_landed.landed)} (incl. 32% vehicle duty and 7% BBO), ${B.loan.down_pct}% down, ${B.loan.months} months at ${B.loan.apr_pct}% APR; monthly ${Object.entries(B.scooter.monthly_items).filter(e => e[1]).map(([k, v]) => `${k.replace(/_/g, " ")} ${eur(v)}`).join(", ")}. Courier: Aruba minimum wage AWG ${B.driver.min_wage_awg_hour}/h + ${B.driver.employer_burden_pct}% employer cost = ${eur(B.driver.parttime_20h_month)} part-time, ${eur(B.driver.fulltime_40h_month)} full-time. Replaced default (car fuel + hardware ÷ 3 months): POC ${eur(SUB.previous_fuel_based.fee_poc)}, V1 ${eur(SUB.previous_fuel_based.fee_v1_total)}.</p><p class="sub">Aruban dealers and insurers do not publish prices; vehicle prices are list price + import duty, insurance is estimated.</p>`;
}

function renderPayback() {
  const rows = SEGS.map(s => ({ s, p: econ(s, false), v: econ(s, true) }));
  const L = 220, W = 1000, cap = 36, bw = 560, rh = 46, T = 30;
  const x = m => L + Math.min(m, cap) / cap * bw;
  let g = "";
  [0, 6, 12, 18, 24, 30, 36].forEach(m => { g += `<line x1="${x(m)}" x2="${x(m)}" y1="${T - 6}" y2="${T + rows.length * rh}" stroke="var(--line)"/>` + svgText(x(m), T - 12, m === 36 ? "36+ mo" : m + " mo", { a: "middle", fs: 10.5 }); });
  const bar = (y, e, col, lab) => {
    if (e.pay == null) return `<rect x="${L}" y="${y}" width="${bw}" height="14" rx="2" fill="var(--big)" fill-opacity=".14" stroke="var(--big)" stroke-opacity=".5" stroke-dasharray="3 3"/>` + svgText(L + 8, y + 11, `${lab}: never pays back · margin ${eur0(e.margin)}/mo · needs ≥ ${eur(e.be)}/mo`, { fs: 11, fill: "var(--big)" });
    const w = Math.max(3, x(e.pay) - L), over = e.pay > cap;
    return `<rect x="${L}" y="${y}" width="${w}" height="14" rx="2" fill="${col}" fill-opacity=".9" data-tip="${lab}: payback ${f1(e.pay)} months, margin ${eur0(e.margin)}/month (fee ${eur(e.fee)} − running ${eur(e.run)})"/>` + svgText(Math.min(L + w + 7, W - 230), y + 11, `${over ? "> 36" : f1(e.pay)} mo · ${eur0(e.margin)}/mo`, { fs: 11, fill: "var(--ink)" }); };
  rows.forEach((r, i) => { const y = T + i * rh;
    g += svgText(L - 10, y + 13, r.s.segment, { a: "end", fill: "var(--ink)", fs: 12 }) + svgText(L - 10, y + 28, `${r.s.orders_day} orders/day`, { a: "end", fs: 10.5 }) + bar(y + 2, r.p, "var(--accent)", "POC") + bar(y + 20, r.v, "var(--violet)", "V1"); });
  $("m2PayChart").setAttribute("viewBox", `0 0 ${W} ${T + rows.length * rh + 6}`); $("m2PayChart").innerHTML = g;
  $("m2PayLegend").innerHTML = `<span><i style="background:var(--accent)"></i>POC: ${eur(q.feP)}/mo, startup ${eur(q.suP)}, drone ${eur(q.hwP)}</span><span><i style="background:var(--violet)"></i>V1: ${eur(q.feVd + q.feVk)}/mo, startup ${eur(q.suV)}, drone + dock ${eur(q.hwV + q.hwK)}</span><span>Running cost = €${PERDEL}/delivery + 1.5% of hardware/month + €${FIXED} LTE & insurance</span>`;
  const gro = rows.find(r => /Grocery/.test(r.s.segment)) || rows[0];
  const neg = rows.filter(r => r.p.margin <= 0).map(r => r.s.segment);
  const fast = rows.filter(r => r.p.pay != null).sort((a, b) => a.p.pay - b.p.pay)[0];
  $("m2Breakeven").innerHTML = `<b>Grocery break-even.</b> At ${gro.s.orders_day} orders a day a grocery subscriber costs ${eur(gro.p.run)}/month to serve, so the POC fee must be at least <b>${eur(gro.p.be)}</b> (${eur(gro.p.be3)} for a 3-month payback); now ${eur(q.feP)} → ${gro.p.margin > 0 ? "margin " + eur0(gro.p.margin) + "/month" : "loss " + eur0(gro.p.margin) + "/month"}. V1 needs ≥ ${eur(gro.v.be)} (now ${eur(q.feVd + q.feVk)}). ${neg.length ? "Segments losing money at this POC fee: " + neg.join(", ") + ". A volume tier or fair-use cap fixes this." : "Every segment covers its running cost at this POC fee."} ${fast ? "Fastest POC payback: " + fast.s.segment + " (" + f1(fast.p.pay) + " months)." : ""}`;
  $("m2EconTable").innerHTML = `<thead><tr><th>Segment</th><th class="r">Orders/day</th><th class="r">Deliveries/mo</th><th class="r">POC running</th><th class="r">POC margin</th><th class="r">POC payback</th><th class="r">POC break-even fee</th><th class="r">V1 running</th><th class="r">V1 margin</th><th class="r">V1 payback</th><th class="r">V1 break-even</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td>${esc(r.s.segment)}</td><td class="r">${r.s.orders_day}</td><td class="r">${n0(r.p.dm)}</td><td class="r">${eur(r.p.run)}</td><td class="r" style="color:${r.p.margin > 0 ? "var(--accent)" : "var(--big)"}">${eur0(r.p.margin)}</td><td class="r">${r.p.pay == null ? "never" : f1(r.p.pay) + " mo"}</td><td class="r">${eur(r.p.be)}</td><td class="r">${eur(r.v.run)}</td><td class="r" style="color:${r.v.margin > 0 ? "var(--accent)" : "var(--big)"}">${eur0(r.v.margin)}</td><td class="r">${r.v.pay == null ? "never" : f1(r.v.pay) + " mo"}</td><td class="r">${eur(r.v.be)}</td></tr>`).join("") + "</tbody>";
  $("m2EconNote").textContent = `Per delivery: battery wear €${SUB.per_delivery.battery_eur}, electricity €${SUB.per_delivery.energy_eur} (${SUB.per_delivery.energy_kwh} kWh at €${SUB.elec_eur_kwh}/kWh), maintenance €${SUB.per_delivery.maint_eur}. Orders per day per segment are assumptions; payback = (hardware − startup fee) ÷ monthly margin.`;
  return rows;
}

function sizing(ph) {
  const fee = ph === "v1" ? q.feVd + q.feVk : q.feP, su = ph === "v1" ? q.suV : q.suP, cap = MKT.onboarding_capacity;
  const shareN = MKT.sam_n * q.sh / 100;
  const yrs = ["y1", "y2", "y3"].map((y, i, a) => { const subs = Math.min(cap[y], shareN), prev = i ? Math.min(cap[a[i - 1]], shareN) : 0, nw = Math.max(0, subs - prev);
    return { y: i + 1, subs, nw, rec: subs * fee * 12, st: nw * su }; });
  return { fee, su, tam: { n: MKT.tam_n, rec: MKT.tam_n * fee * 12, st: MKT.tam_n * su }, sam: { n: MKT.sam_n, rec: MKT.sam_n * fee * 12, st: MKT.sam_n * su }, share: { n: shareN, rec: shareN * fee * 12, st: shareN * su }, yrs };
}
function renderSize() {
  const s = sizing(phase), W = 1000, L = 230, bw = 530;
  const rows = [["TAM", `${n0(s.tam.n)} delivery-relevant businesses`, s.tam], ["SAM", `${n0(s.sam.n)} on Aruba + Curaçao`, s.sam], [`SOM · ${q.sh}% share`, `${f1(s.share.n)} subscribers`, s.share], ["SOM · year 3", `${n0(s.yrs[2].subs)} subscribers (onboarding)`, { rec: s.yrs[2].rec, st: s.yrs[2].st }]];
  const max = s.tam.rec + s.tam.st; let g = "";
  rows.forEach((r, i) => { const y = 14 + i * 60, wr = Math.max(2, r[2].rec / max * bw), ws = r[2].st / max * bw;
    g += svgText(0, y + 16, r[0], { fill: "var(--ink)", w: 600, fs: 14 }) + svgText(0, y + 34, r[1], { fs: 11.5 }) +
      `<rect x="${L}" y="${y}" width="${wr}" height="30" rx="3" fill="var(--accent)" fill-opacity="${0.9 - i * 0.15}" data-tip="${r[0]}: ${eurM(r[2].rec)} recurring per year"/><rect x="${L + wr}" y="${y}" width="${ws}" height="30" fill="var(--heavy)" fill-opacity=".7" data-tip="${r[0]}: ${eurM(r[2].st)} one-time startup fees"/>` +
      svgText(L + wr + ws + 10, y + 14, eurM(r[2].rec) + " / yr recurring", { fill: "var(--ink)", fs: 13 }) + svgText(L + wr + ws + 10, y + 30, "+ " + eurM(r[2].st) + " startup fees", { fs: 11.5 }); });
  $("m2Funnel").innerHTML = g;
  $("m2Years").innerHTML = `<thead><tr><th>Year</th><th class="r">Subscribers</th><th class="r">New</th><th class="r">Recurring</th><th class="r">Startup fees</th><th class="r">Total</th></tr></thead><tbody>${s.yrs.map(y => `<tr><td>Year ${y.y}</td><td class="r">${f1(y.subs).replace(".0", "")}</td><td class="r">${f1(y.nw).replace(".0", "")}</td><td class="r">${eurM(y.rec)}</td><td class="r">${eurM(y.st)}</td><td class="r"><b>${eurM(y.rec + y.st)}</b></td></tr>`).join("")}</tbody>`;
  const y3 = s.yrs[2];
  $("m2SomHead").innerHTML = `With ${phase === "v1" ? "V1 pricing (" + eur(s.fee) + "/month drone + dock)" : "POC pricing (" + eur(s.fee) + "/month)"} and a ${eur(s.su)} startup fee, Cascabel can realistically earn about <b>${eurM(y3.rec + y3.st)}</b> in year 3 with ${n0(y3.subs)} subscribers. The onboarding limit (${MKT.onboarding_capacity.y1} / ${MKT.onboarding_capacity.y2} / ${MKT.onboarding_capacity.y3} subscribers in years 1–3) binds before the ${q.sh}% market share (${f1(s.share.n)} subscribers).`;
  $("m2SizeHow").innerHTML = `<p>TAM: ${n0(MKT.companies_total)} companies in the workbook, ${n0(MKT.relevant)} delivery-relevant. SAM: relevant businesses on ${MKT.serviceable_islands.join(" and ")}, not low-demand, with ≥ ${MKT.sam_threshold_pct}% of purchases drone-compatible (segment or own catalogue). A stricter SAM with ≥ 25 Google reviews has ${MKT.sam_strict_n} businesses (${esc(MKT.sam_strict_note)}).</p><p>Revenue = subscribers × monthly fee × 12, plus the startup fee once per new subscriber. Onboarding capacity per year and orders per day per segment are assumptions.</p>`;
  return s;
}

let topAll = false;
function renderTop() {
  const L = MKT.top50.slice(0, topAll ? 50 : 15);
  $("m2Top").innerHTML = `<thead><tr><th class="r">#</th><th>Business</th><th>Island</th><th>Segment</th><th class="r">Reviews</th><th class="r">Rating</th><th class="r">Fits drone</th><th class="r">Orders/day</th><th class="r">Score</th></tr></thead><tbody>` +
    L.map((c, i) => `<tr><td class="r">${i + 1}</td><td>${c.website ? `<a href="${esc(c.website)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</td><td>${esc(c.island)}</td><td class="sub">${esc(c.segment)}</td><td class="r">${c.reviews == null ? "–" : n0(c.reviews)}</td><td class="r">${c.rating ?? "–"}</td><td class="r" data-tip="${esc(c.compat_basis || "")}">${f1(c.compat)}%</td><td class="r">${c.orders_day}</td><td class="r">${f1(c.score)}</td></tr>`).join("") + "</tbody>";
  $("b2TopAll").textContent = topAll ? "Show top 15" : "Show all 50";
}
$("b2TopAll").addEventListener("click", () => { topAll = !topAll; renderTop(); });
function renderSegIsl() {
  $("m2SegTable").innerHTML = `<thead><tr><th>Segment</th><th class="r">Businesses</th><th class="r">SAM</th><th class="r">Fits drone</th><th class="r">Orders/day</th><th class="r">Aruba</th><th class="r">Curaçao</th><th class="r">Bonaire</th></tr></thead><tbody>${MKT.by_segment.map(s => `<tr><td>${esc(s.segment)}</td><td class="r">${n0(s.tam_n)}</td><td class="r">${n0(s.sam_n)}</td><td class="r">${f1(s.compat)}%</td><td class="r">${s.orders_day}</td><td class="r">${n0(s.aruba)}</td><td class="r">${n0(s.curacao)}</td><td class="r">${n0(s.bonaire)}</td></tr>`).join("")}</tbody>`;
  $("m2IslTable").innerHTML = `<thead><tr><th>Island</th><th class="r">Companies</th><th class="r">Relevant</th><th class="r">SAM</th><th class="r">With reviews</th></tr></thead><tbody>${MKT.by_island.map(s => `<tr><td>${esc(s.island)}</td><td class="r">${n0(s.companies)}</td><td class="r">${n0(s.relevant)}</td><td class="r">${n0(s.sam)}</td><td class="r">${n0(s.with_reviews)}</td></tr>`).join("")}</tbody>`;
}

/* catalogue explorer (lazy) */
let CAT = null;
function catLoad() {
  if (CAT) return; const el = document.getElementById("r2-products"); if (!el) return; CAT = JSON.parse(el.textContent);
  const ix = n => CAT.cols.indexOf(n); CAT.ix = Object.fromEntries(CAT.cols.map(c => [c, ix(c)]));
  $("c2I").innerHTML = `<option value="">All islands</option>` + CAT.islands.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join("");
  $("c2S").innerHTML = `<option value="">All segments</option>` + CAT.segments.map((s, i) => [s, i]).sort((a, b) => a[0].localeCompare(b[0])).map(([s, i]) => `<option value="${i}">${esc(s)}</option>`).join("");
  ["c2Q", "c2I", "c2S", "c2F", "c2T"].forEach(id => $(id).addEventListener("input", catRender)); catRender();
}
function catRender() {
  if (!CAT) return; const X = CAT.ix, qq = $("c2Q").value.trim().toLowerCase(), I = $("c2I").value, Sg = $("c2S").value, F = $("c2F").value, Tt = $("c2T").value;
  const measured = new Set(["A", "A2", "B"].map(t => CAT.tiers.indexOf(t)));
  const out = []; let n = 0, fit = 0;
  for (const r of CAT.items) {
    if (I !== "" && r[X.island] !== +I) continue; if (Sg !== "" && r[X.segment] !== +Sg) continue;
    if (F !== "" && r[X.fits_box] !== +F) continue;
    if (Tt === "m" && !measured.has(r[X.tier])) continue; if (Tt === "r" && measured.has(r[X.tier])) continue;
    if (qq && !(String(r[X.title]).toLowerCase().includes(qq) || CAT.companies[r[X.company]].toLowerCase().includes(qq))) continue;
    n++; if (r[X.fits_box]) fit++; if (out.length < 200) out.push(r); }
  $("c2Sum").textContent = `${n0(n)} products match · ${n ? f1(fit / n * 100) : "0.0"}% fit the box at 2.5 kg · showing ${out.length}`;
  $("c2Table").innerHTML = `<thead><tr><th>Product</th><th>Store</th><th>Island</th><th>Segment</th><th>Type</th><th class="r">Price</th><th class="r">kg</th><th class="r">L × W × H cm</th><th>Weight</th><th>Fit</th></tr></thead><tbody>` +
    out.map(r => `<tr><td>${esc(r[X.title])}</td><td class="sub">${esc(CAT.companies[r[X.company]])}</td><td class="sub">${esc(CAT.islands[r[X.island]])}</td><td class="sub">${esc(CAT.segments[r[X.segment]])}</td><td class="sub">${esc(CAT.types[r[X.type]])}</td><td class="r">${r[X.price_eur] == null ? "–" : "€" + (+r[X.price_eur]).toFixed(2)}</td><td class="r">${r[X.kg] == null ? "–" : (+r[X.kg]).toFixed(2)}</td><td class="r">${[r[X.L], r[X.W], r[X.H]].map(v => v == null ? "–" : Math.round(v)).join(" × ")}</td><td>${measured.has(r[X.tier]) ? '<span class="tag t-mint">measured</span>' : '<span class="tag t-grey">reference</span>'}</td><td>${r[X.fits_box] ? '<span class="tag t-mint">fits</span>' : '<span class="tag t-coral">no</span>'}</td></tr>`).join("") + "</tbody>";
}
$("m2-cat").addEventListener("toggle", () => { if ($("m2-cat").open) setTimeout(catLoad, 10); });
if ($("m2-cat").open) setTimeout(catLoad, 50);

function renderSub() { renderBench(); renderPayback(); renderSize(); renderV1Econ(); renderOverview2(); }


/* NL-assembly route cost breakdown (7 Dec 2026) */
function RB(c, basis) { const b = (c.breakdown || {})[basis || "strict"] || {};
  return [["Parts", b.goods, "var(--accent)"], ["Shipping to NL", (b.inbound_shipping || 0) + (b.nl_import_duty || 0) + (b.nl_import_vat || 0) + (b.nl_clearance || 0), "var(--violet)"],
          ["Assembly & packing (NL)", b.consumables_packaging, "var(--c6, #6fb0bd)"], ["NL → Aruba", b.outbound, "var(--c5)"], ["Aruba duty + taxes", (b.aruba_duty_taxes || 0) + (b.aruba_clearance || 0), "var(--heavy)"]]; }
/* ================= REQUIREMENTS ================= */
function renderReq2() {
  const cb = D.cost_bases, P1 = BY.get(D.poc_best);
  $("r2Bases").innerHTML = [["Strict · the cap applies", cb.strict, "t-mint"], ["Export · if ordered without EU VAT", cb.export, "t-grey"], ["Cheapest · best real source", cb.cheapest, "t-grey"]]
    .map(([t, d, c]) => `<div class="card"><span class="tag ${c}">${t.split(" · ")[0]}</span><h3 style="margin-top:8px">${t.split(" · ")[1]}</h3><p class="sub" style="margin-top:6px">${esc(d)}</p></div>`).join("");
  const c = P1.cost, bs = c.breakdown.strict, vat = bs.goods - bs.goods / 1.21;
  const parts = [["Parts ex VAT", bs.goods - vat, "var(--accent)", "Parts"], ["Dutch VAT 21%", vat, "var(--violet)", "VAT"], ["Shipping to NL + NL import", bs.inbound_shipping + bs.nl_import_duty + bs.nl_import_vat + bs.nl_clearance, "#6fb0bd", "To NL"],
    ["Assembly & packing", bs.consumables_packaging, "#a9bb72", "Build"], ["NL → Aruba", bs.outbound, "var(--c5)", "Ship"], ["Aruba duty + taxes + clearance", bs.aruba_duty_taxes + bs.aruba_clearance, "var(--heavy)", "Duty"]];
  const sc = 880 / Math.max(2700, c.landed_strict + 60); let x = 0, g = "";
  parts.forEach(([l, v, col, sh]) => { const w = v * sc; g += `<rect x="${x}" y="22" width="${w}" height="34" fill="${col}" fill-opacity=".85" data-tip="${l}: ${eur(v)}"/>` + (w > 62 ? svgText(x + 6, 44, `${sh} ${eur(v)}`, { fs: 11, fill: "#0c1a14" }) : ""); x += w; });
  g += `<line x1="${2500 * sc}" x2="${2500 * sc}" y1="12" y2="70" stroke="var(--big)" stroke-dasharray="4 3"/>` + svgText(2500 * sc - 4, 86, "€2,500 hard cap", { a: "end", fill: "var(--big)", fs: 11 }) + svgText(Math.min(x + 6, 900), 44, `= ${eur(c.landed_strict)}`, { fill: "var(--ink)", fs: 12.5, w: 600 });
  g += svgText(0, 106, parts.map(p => `${p[0]} ${eur(p[1])}`).join(" · "), { fs: 10.5 });
  $("r2BudgetBar").innerHTML = g;
  $("r2BudgetNote").textContent = `About ${eur(c.landed_strict - (bs.goods - vat))} of P1's ${eur(c.landed_strict)} is VAT, shipping, assembly packing and duty. With Dutch VAT reclaimed on export it is ${eur(c.landed_export)}; with the cheapest real sources ${eur(c.landed_cheapest)}. Shipping the drone straight to Aruba (the 6 Dec costing) avoided the NL leg.`;
  renderRoute(c);
  $("r2Changes").innerHTML = `<div class="req-list">${D.poc_top3.map(d => { const ch = D.requirement_changes[d.id] || [];
    return `<details class="more" id="r2ch-${d.id}"><summary>${esc(d.id)} · ${esc(CASELAB[d.case])} <span class="hint">· ${ch.length ? ch.length + " POC-only change" + (ch.length > 1 ? "s" : "") + ": " + ch.map(c => c.req.split(" ")[0]).join(", ") : "meets every current requirement"} · ${eur(d.cost.landed_strict)}</span></summary><div class="in">${ch.length ? `<div class="scroll"><table><thead><tr><th>Requirement</th><th>Current</th><th>POC value</th><th>Why</th></tr></thead><tbody>${ch.map(c => `<tr><td><b>${esc(c.req)}</b></td><td class="sub">${esc(c.current)}</td><td>${esc(c.proposed)}</td><td class="sub">${esc(c.why)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sub">No change needed: ${esc(d.role)}.</p>`}</div></details>`; }).join("")}</div>`;
}


function renderRoute(c) {
  const el = $("r2Route"); if (!el) return; const R = D.route || {}, bs = c.breakdown.strict;
  const st = [["1", "Shops → Netherlands", `EU, UK, US and China web shops ship parts to the team. ${eur(bs.inbound_shipping)} shipping + ${eur(bs.nl_import_duty + bs.nl_import_vat + bs.nl_clearance)} EU duty/VAT/clearance on non-EU orders.`],
    ["2", "Assemble & test in NL · 1 week", `Team builds and flight-tests the drone. ${eur(bs.consumables_packaging)} consumables, export carton and UN battery box (labour not charged). One-off tools listed below.`],
    ["3", "Netherlands → Aruba", `Drone without battery by PostNL parcel; battery by DHL Express as dangerous goods (44% fuel + €100 DG). ${eur(bs.outbound)} for P1 (all-in-one DHL alternative ${eur(c.outbound_route_B_dhl_complete)}).`],
    ["4", "Aruba customs", `12% import duty + 7% BBO/BAVP/BAZV on goods + freight (CIF) = ${eur(bs.aruba_duty_taxes)}, plus ~${eur(bs.aruba_clearance)} clearance.`]];
  el.innerHTML = `<div class="route">${st.map((s, i) => `<div class="rstep"><span class="step-no">${s[0]}</span><h4>${esc(s[1])}</h4><p class="sub">${esc(s[2])}</p></div>${i < st.length - 1 ? '<div class="rarrow">→</div>' : ""}`).join("")}</div>
  <details class="note"><summary>Route assumptions, one-off tools and caveats</summary><div><ul class="sub tidy">${(R.caveats || []).map(x => `<li>${esc(x)}</li>`).join("")}<li>One-off tools (not per drone): ${(R.one_off_tools || []).map(t => esc(t.item) + " ~" + eur(t.eur)).join(" · ")}.</li></ul><p class="sub">Sources: ${(R.sources || []).map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0].split(" (")[0].split(":")[0])}</a>`).join(" · ")}</p></div></details>`;
}
/* ================= CONCEPTS ================= */
function renderConcepts2() {
  const sens = D.sensitivity, dc = sens.filter(s => s.variable === "Design case"), base = sens.find(s => s.variable === "Design payload (kg)" && s.setting === "2.25");
  const all = [...D.poc_top3, ...D.v1_top3];
  $("c2Kpis").innerHTML = [[eur(BY.get(D.poc_best).cost.landed_strict), "the POC (" + NM(BY.get(D.poc_best)) + "), landed on L2"], [String(base ? base.n_le_2500 : "–"), "designs ≤ €2,500 at current requirements"], [eur(Math.min(...D.v1_top3.map(d => d.cost.landed_strict))) + "–" + eur(Math.max(...D.v1_top3.map(d => d.cost.landed_strict))).slice(1), "V1 top 3"], [String(sens.length), "sensitivity points"], ["3", "design cases"]]
    .map(([b, s], i) => `<div class="kpi${i === 0 ? " accent" : ""}"><b>${b}</b><span>${s}</span></div>`).join("");
  const CD = { A: "Every part bought online and bolted together: kit frame, commercial battery packs, H7 or Pixhawk avionics.", B1: "Ordered CNC/laser-cut carbon centre plates and cut carbon-tube arms, non-structural 3D prints; everything else off the shelf.", B2: "As B1, plus a battery built from Molicel P45B cells. Excluded on 7 Dec: self-built packs are too hard to make reliable (and can't be air-shipped without a UN38.3 test), so only commercial packs are eligible. Shown for reference." };
  $("c2Cases").innerHTML = ["A", "B1", "B2"].map(k => { const e = dc.find(s => s.by_case && s.by_case[k] != null) || {}; const v = e.by_case ? e.by_case[k] : null;
    const best = all.filter(d => d.case === k).map(d => d.id);
    return `<div class="card case-card${k === "B2" ? " excluded" : ""}"><span class="tag" style="color:${CASECOL[k]};border-color:${CASECOL[k]}">Case ${k}</span>${k === "B2" ? ' <span class="tag t-grey">Excluded · DIY pack</span>' : ""}<h3 style="margin-top:8px">${CASELAB[k]}</h3><p class="sub" style="margin:6px 0 10px">${CD[k]}</p><div class="num-big${v > 2500 ? " over" : ""}">${v ? eur(v) : "–"}</div><p class="sub">cheapest at current requirements · ${e.n_le_2500 || 0} designs ≤ €2,500</p>${best.length ? `<p class="sub" style="margin-top:6px">Shortlisted: ${best.join(", ")}</p>` : ""}</div>`; }).join("");
  $("c2Short").innerHTML = `<thead><tr><th>ID</th><th>Role</th><th>Case</th><th class="r">L2 (cap)</th><th class="r">L3</th><th class="r">L1</th><th class="r">Flight at design</th><th class="r">Radius at design</th><th class="r">Size</th><th class="r">Take-off</th><th>Meets current reqs</th><th></th></tr></thead><tbody>` +
    DESIGNS.map(d => { const s = d.specs, f = s.fails_against_current_requirements || [], v1 = d.id.startsWith("V1");
      return `<tr><td><b>${esc(d.id)}</b></td><td class="sub">${esc(d.role)}</td><td><span class="tag" style="color:${CASECOL[d.case]};border-color:${CASECOL[d.case]}">${d.case}</span></td><td class="r"><b>${eur(d.cost.landed_strict)}</b></td><td class="r">${eur(d.cost.landed_L3)}</td><td class="r">${eur(d.cost.landed_L1)}</td><td class="r">${f1(s.endurance_design_min)} min</td><td class="r">${f1(s.delivery_radius_design_km)} km</td><td class="r">${s.footprint_m[0]} m</td><td class="r">${f1(s.mtow_kg_design)} kg</td><td>${f.length ? `<span class="tag t-amber" data-tip="${esc(f.join(" · "))}">${f.length} relaxed</span>` : '<span class="tag t-mint">yes</span>'}</td><td><button class="btn" type="button" data-goto="${v1 ? "v1" : "poc"}" data-anchor="${v1 ? "v1-cards" : "p2-cards"}">Open</button></td></tr>`; }).join("") + "</tbody>";
  const X = D.x650_testbed || [];
  $("c2X650Note").textContent = "The team's X650 (already owned) cannot lift the 2.25 kg design payload with a thrust-to-weight of 2: at most about 0.9 kg. It stays the test bed for software, landing and swap trials.";
  $("c2X650").innerHTML = `<thead><tr><th>Battery</th><th class="r">Extra cost, landed</th><th class="r">Thrust/weight at 2.25 kg</th><th class="r">Max payload at T/W 2</th><th class="r">Flight at 0.54 kg</th><th class="r">Flight at 2.25 kg</th></tr></thead><tbody>${X.map(x => `<tr><td>${esc(x.battery)}</td><td class="r">${eur(x.marginal_cost_landed)}</td><td class="r">${x.tw_at_2_25}</td><td class="r">${x.max_payload_kg_at_tw2} kg</td><td class="r">${f1(x.endurance_at_0_54)} min</td><td class="r">${f1(x.endurance_at_2_25)} min</td></tr>`).join("")}</tbody>`;
  $("c2How").innerHTML = `<ul class="sub tidy">${D.assumptions.map(a => `<li>${esc(a)}</li>`).join("")}</ul>`;
}

/* ================= SENSITIVITY ================= */
const CURSET = { "Design payload (kg)": "2.25", "Flight time at design payload (min)": "25", "Delivery radius floor (km)": "8", "Landing reserve": "20%", "Size cap (m)": "1.4", "Cruise speed (km/h)": "60", "Voltage": "6S", "Battery chemistry": "Semi-solid", "Airframe": "Hexa", "Battery swap": "manual", "Avionics tier": "H7", "Design case": "Partly manufactured (cut carbon frame)" };
function renderSens2() {
  const sens = D.sensitivity, vars = [...new Set(sens.map(s => s.variable))];
  const cols = 4, pw = 190, ph = 118, gx = 54, gy = 92, x0 = 52, y0 = 40, ymin = 2000, ymax = 5000;
  const rows = Math.ceil(vars.length / cols), H = y0 + rows * (ph + gy) - 20;
  const yv = (v, py) => py + ph - (Math.min(Math.max(v, ymin), ymax) - ymin) / (ymax - ymin) * ph;
  let g = "";
  vars.forEach((vn, k) => {
    const px = x0 + (k % cols) * (pw + gx), py = y0 + Math.floor(k / cols) * (ph + gy), pts = sens.filter(s => s.variable === vn), n = pts.length;
    const xs = j => n === 1 ? px + pw / 2 : px + 10 + j / (n - 1) * (pw - 20);
    g += svgText(px, py - 22, vn, { fill: "var(--ink)", fs: 12, w: 600 });
    [2500, 3500, 4500].forEach(v => { g += `<line x1="${px}" x2="${px + pw}" y1="${yv(v, py)}" y2="${yv(v, py)}" stroke="${v === 2500 ? "var(--big)" : "var(--line)"}"${v === 2500 ? ' stroke-dasharray="4 3"' : ""}/>`; if (k % cols === 0) g += svgText(px - 6, yv(v, py) + 4, "€" + (v / 1000).toFixed(1) + "k", { a: "end", fs: 10 }); });
    const ok = pts.map((p, j) => p.cheapest ? `${xs(j)},${yv(p.cheapest, py)}` : null).filter(Boolean);
    if (ok.length > 1) g += `<polyline points="${ok.join(" ")}" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`;
    pts.forEach((p, j) => {
      ["A", "B1", "B2"].forEach(c => { const v = p.by_case && p.by_case[c]; if (v != null) g += `<circle cx="${xs(j) + (c === "A" ? -5 : c === "B1" ? 0 : 5)}" cy="${yv(v, py)}" r="2.6" fill="${CASECOL[c]}" fill-opacity=".85" data-tip="${esc(vn)} ${esc(p.setting)} · case ${c}: ${eur(v)}"/>`; });
      const cur = CURSET[vn] === p.setting || /current/.test(p.setting);
      if (p.cheapest) g += `<circle cx="${xs(j)}" cy="${yv(p.cheapest, py)}" r="${cur ? 6 : 4}" fill="${p.cheapest <= 2500 ? "var(--accent)" : "var(--big)"}" stroke="${cur ? "var(--ink)" : "none"}" stroke-width="1.5" data-tip="${esc(vn)} ${esc(p.setting)}: cheapest ${eur(p.cheapest)} · ${p.n_le_2500} designs ≤ €2,500 · ${esc(p.best_label || "")}"/>`;
      else g += svgText(xs(j), py + 14, "none", { a: "middle", fs: 10, fill: "var(--big)" });
      g += svgText(xs(j), py - 6, String(p.n_le_2500), { a: "middle", fs: 10.5, fill: p.n_le_2500 ? "var(--accent)" : "var(--dim)" });
      const lab = String(p.setting).replace(" (current)", "").replace("Partly manufactured + DIY Li-ion pack (excluded 7 Dec)", "B2 excl.").replace("Partly manufactured + DIY Li-ion pack", "B2 excl.").replace("Partly manufactured (cut carbon frame)", "B1 cut frame").replace("Off-the-shelf", "A shelf").replace("certified chute only", "certified chute").replace("flight termination accepted", "flight term.").replace("no chute required", "no chute");
      g += svgText(n > 1 && j === n - 1 ? px + pw : n > 1 && j === 0 ? px + 2 : xs(j), py + ph + 15 + (n > 4 && j % 2 ? 12 : 0), lab.length > 14 ? lab.slice(0, 13) + "…" : lab, { a: n > 1 && j === n - 1 ? "end" : n > 1 && j === 0 ? "start" : "middle", fs: 10 });
    });
  });
  $("s2Multi").setAttribute("viewBox", `0 0 1000 ${H}`); $("s2Multi").innerHTML = g;
  $("s2Legend").innerHTML = `<span><i style="background:var(--accent)"></i>cheapest ≤ €2,500</span><span><i style="background:var(--big)"></i>cheapest over €2,500</span>${["A", "B1", "B2"].map(c => `<span><i style="background:${CASECOL[c]};border-radius:50%"></i>Case ${c} · ${CASELAB[c]}</span>`).join("")}<span>Number above each point = designs ≤ €2,500</span>`;
  $("s2Table").innerHTML = `<thead><tr><th>Variable</th><th>Setting</th><th class="r">Cheapest</th><th class="r">≤ €2,500</th><th class="r">Case A</th><th class="r">Case B1</th><th class="r">Case B2</th><th>Best design</th></tr></thead><tbody>${sens.map(s => `<tr><td class="sub">${esc(s.variable)}</td><td>${esc(s.setting)}</td><td class="r" style="color:${s.cheapest && s.cheapest <= 2500 ? "var(--accent)" : "var(--big)"}">${s.cheapest ? eur(s.cheapest) : "none"}</td><td class="r">${s.n_le_2500}</td>${["A", "B1", "B2"].map(c => `<td class="r">${s.by_case && s.by_case[c] != null ? eur(s.by_case[c]) : "–"}</td>`).join("")}<td class="sub">${esc(s.best_label || "")}</td></tr>`).join("")}</tbody>`;
}

/* ================= DESIGN CARDS (redesign: ≤3 hero stats, details in sheets) ================= */
function cardRows(d) {
  const s = d.specs, c = d.cost, dk = d.requirements_used && d.requirements_used.design_kg ? d.requirements_used.design_kg : 2.25;
  return [["Performance", [[`Flight time at ${dk} kg`, f1(s.endurance_design_min) + " min"], ["Flight time, average sale", f1(BP(d, "0.54").endurance_min) + " min"], [`Delivery radius at ${dk} kg`, f1(s.delivery_radius_design_km) + " km"], ["Thrust/weight at 2.5 kg", String(s.thrust_to_weight.at_2_5)], ["Cruise", wind(s.cruise_kmh)]]],
    ["Size and weight", [["Size (incl. props)", s.footprint_m.map(v => (+v).toFixed(2)).join(" × ") + " m"], ["Take-off mass", f1(s.mtow_kg_design) + " kg"], ["Case", CASELAB[d.case]]]],
    ["Battery and safety", [["Battery", s.battery], ["Motor-out redundancy", s.redundant ? "yes (" + d.label.split(" ")[0].toLowerCase() + ")" : "no (quad) · mitigations on the POC tab"]]],
    ["Cost", [["Landed on route L2", eur(c.landed_strict)], ["Landed on route L3", eur(c.landed_L3 || c.landed_export)], ["Landed on route L1", eur(c.landed_L1 || c.landed_export)], ["Cheapest basis", eur(c.landed_cheapest)], ["First unit incl. NL test pack", eur(c.first_unit_incl_test_pack || c.landed_strict)], ["Spare flight pack", c.spare_pack_eur ? eur(c.spare_pack_eur) : "–"]]]];
}
/* ---- Export: build-time Word + PDF packs (embedded as base64, see site/export/build_exports.py) ---- */
let EXP = null;
function expData() { if (EXP === null) { try { EXP = JSON.parse(document.getElementById("exports-data").textContent); } catch (e) { EXP = { items: {} }; } } return EXP; }
function hasExport(id) { return !!document.getElementById("exports-data") && !!expData().items[id]; }
const kb = b64 => Math.round(b64.length * 3 / 4 / 1024);
function exportHtml(d) {
  const it = expData().items[d.id];
  return `<p class="rd-lead">A standalone pack for ${esc(NM(d))} to share or edit. It opens with the ordering guide (before-you-order checklist, order list by shop with links, after ordering), then an image of the drone (3/4 and top view), key specs, the full parts list with buy links, cost totals, route L2 step by step, requirement levels, risks and sources. Made from the same data as this site.</p>
  <div class="btnrow"><button class="btn primary" type="button" data-exp="${d.id}|docx">Word (.docx) · editable · ${kb(it.docx)} KB</button><button class="btn" type="button" data-exp="${d.id}|pdf">PDF · ${kb(it.pdf)} KB</button></div>
  <p class="sub">The Word file also opens in Google Docs (Drive → New → File upload, then Open with Google Docs). Data version ${esc(expData().hash || "")}, ${esc(expData().date || "")}.</p>`;
}
function downloadExport(id, kind) {
  const it = expData().items[id]; if (!it) return;
  const bin = atob(it[kind]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const blob = new Blob([u8], { type: kind === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = it.name + "." + kind; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
document.addEventListener("click", e => {
  const x = e.target.closest("[data-export]"); if (x) { const d = BY.get(x.dataset.export); modalOpen(`${NM(d)} · export`, d.order_guide ? d.order_guide.title : "Export parts and build pack", exportHtml(d)); return; }
  const y = e.target.closest("[data-exp]"); if (y) { const [id, kind] = y.dataset.exp.split("|"); downloadExport(id, kind); const t = y.textContent; y.textContent = "Downloaded ✓"; setTimeout(() => { if (y.isConnected) y.textContent = t; }, 1800); }
});
function specsHtml(d) {
  const ch = D.requirement_changes[d.id] || d.requirement_changes || [], f = d.specs.fails_against_current_requirements || [], cap = d.id.startsWith("V1") ? 5000 : 2500;
  return `<p class="rd-lead">${esc(d.role)}</p>${d.condition ? `<div class="rd-callout warn"><b>Condition:</b> ${esc(d.condition.lever)} → <b>${eur(d.condition.cost)}</b> (${d.condition.cost <= cap ? eur(cap - d.condition.cost) + " under the cap" : eur(d.condition.cost - cap) + " over"}). Needs ${esc(d.condition.needs)}.</div>` : ""}
  <div class="rd-specs">${cardRows(d).map(([g, rows]) => `<section><h4>${g}</h4><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl></section>`).join("")}
  <section><h4>Requirements</h4>${ch.length ? `<p class="sub">POC-only requirement changes:</p><ul class="sub tidy">${ch.map(x => `<li>${esc(x.req)}: ${esc(x.proposed)}</li>`).join("")}</ul><p><a href="#" data-goto="requirements" data-anchor="r2ch-${d.id}">Why these changes →</a></p>` : f.length ? `<p class="sub"><b>Falls short:</b> ${esc(f.join("; "))}</p>` : `<p class="sub">Meets every current requirement.</p>`}</section>
  <section><h4>Risks (${d.risks.length})</h4><ul class="sub tidy">${d.risks.map(r => `<li>${esc(r)}</li>`).join("")}</ul></section></div>
  <div class="btnrow"><button class="btn primary" type="button" data-3d="${d.id}">View 3D model</button><button class="btn" type="button" data-parts="${d.id}">Parts list (${d.bom.length})</button>${d.assembly ? `<button class="btn" type="button" data-build="${d.id}">Assembly guide</button>` : ""}</div>`;
}
function card(d, best, group) {
  const s = d.specs, c = d.cost, dk = d.requirements_used && d.requirements_used.design_kg ? d.requirements_used.design_kg : 2.25;
  const v1 = d.id.startsWith("V1"), cap = v1 ? 5000 : 2500;
  const fwd = d.condition ? ((d.condition.lever.match(/€\s?([\d,]+)/) || [])[1] || "") : "";
  const badge = best ? `<span class="rd-badge mint">${v1 ? "Recommended" : "The POC"}</span>` : (!v1 && d.id === D.poc_second && D.su ? `<span class="rd-badge amber">Fallback if quote &gt; €${D.su.quote_max[D.poc_best]}</span>` : (d.condition && d.condition.fits ? `<span class="rd-badge amber">Fits if forwarder ≤ €${fwd}</span>` : (c.landed_strict > cap ? '<span class="rd-badge coral">Over cap</span>' : "")));
  const stats = [[f1(s.endurance_design_min), "min", `flight at ${dk} kg`], [f1(s.delivery_radius_design_km), "km", "delivery radius"], [(+s.footprint_m[0]).toFixed(2), "m", "size incl. props"]];
  const name = d.label.split(" · ")[0];
  return `<article class="dcard rd-card${best ? " best" : ""}" id="card-${d.id}">
    <header><span class="rd-eyebrow">${esc(d.id)}${d.nick ? " · " + esc(name) : ""}${badge}</span><h3>${esc(d.nick || name)}</h3></header>
    <div class="rd-price"><b data-count>${eur(c.landed_strict)}</b><span>${c.landed_strict <= cap ? eur(cap - c.landed_strict) + " under the " + eur(cap) + " cap" : eur(c.landed_strict - cap) + " over the " + eur(cap) + " cap"}</span></div>
    <div class="rd-stats">${stats.map(([v, u, l]) => `<div><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join("")}</div>${/^P[12]$/.test(d.id) ? `<p class="rd-recheck" style="margin:6px 0 0;padding:4px 9px;border:1px dashed #e0a43a;border-radius:8px;color:#f0c068;font-size:12.5px">⚠ Values need rechecking (18 Dec): cost, flight time and range here predate the N3c rev E update. The garage has the current N3c numbers.</p>` : ""}
    <div class="rd-actions"><button class="rd-pill primary" type="button" data-specs="${d.id}" aria-haspopup="dialog">Specs</button><button class="rd-pill" type="button" data-3d="${d.id}" aria-haspopup="dialog">3D</button><button class="rd-pill" type="button" data-parts="${d.id}" aria-haspopup="dialog">Parts</button>${d.assembly ? `<button class="rd-pill" type="button" data-build="${d.id}" aria-haspopup="dialog">Build</button>` : ""}${hasExport(d.id) ? `<button class="rd-pill" type="button" data-export="${d.id}" aria-haspopup="dialog">Export</button>` : ""}${group ? `<button class="rd-pill" type="button" data-compare="${group}" aria-haspopup="dialog">Compare</button>` : ""}</div>
  </article>`;
}
function compareHtml(ids) {
  const cols = ids.map(i => BY.get(i)).filter(Boolean);
  const groups = cols.map(cardRows);
  return `<div class="scroll"><table class="rd-cmp"><thead><tr><th></th>${cols.map(d => `<th class="r">${esc(NM(d))}${d.id === D.poc_best ? " · POC" : ""}</th>`).join("")}</tr></thead>${groups[0].map(([g, rows], gi) => `<tbody><tr class="g"><th colspan="${cols.length + 1}">${g}</th></tr>${rows.map((r, ri) => `<tr><td class="sub">${r[0].replace(/at [\d.]+ kg/, "at design load")}</td>${groups.map(G => `<td class="r">${esc(G[gi][1][ri][1])}</td>`).join("")}</tr>`).join("")}</tbody>`).join("")}</table></div>`;
}
const CMP = {};
document.addEventListener("click", e => {
  const sp = e.target.closest("[data-specs]"); if (sp) { const d = BY.get(sp.dataset.specs); modalOpen(`${NM(d)} · specs`, d.nick || d.label.split(" · ")[0], `<p class="sub" style="margin:0">${esc(d.label)}</p>` + specsHtml(d)); return; }
  const cp = e.target.closest("[data-compare]"); if (cp) { const ids = CMP[cp.dataset.compare] || []; modalOpen("Compare", ids.join(" · "), compareHtml(ids)); }
});
function renderPoc2() {
  CMP.poc = D.poc_top3.map(d => d.id); $("p2Cards").innerHTML = D.poc_top3.map(d => card(d, d.id === D.poc_best, "poc")).join("");
  const PT = D.paths_to_budget || [];
  if ($("p2Paths")) $("p2Paths").innerHTML = `<thead><tr><th>Lever</th><th class="r">At current requirements</th><th class="r">Fits ≤ €2,500 at</th><th>Requirement impact</th><th class="r">Flight / radius at design</th><th>Realism</th></tr></thead><tbody>` +
    PT.map(p => `<tr><td><b>${esc(p.lever)}</b><div class="sub">${esc(p.note || "")}</div></td><td class="r">${p.cost_current_requirements ? eur(p.cost_current_requirements) : "–"}</td><td class="r">${p.fits ? `<b>${eur(p.cost_fit)}</b> <span class="sub">case ${esc(p.case)}</span>` : '<span class="tag t-big">no</span>'}</td><td class="sub">${esc(p.requirement_impact || "")}</td><td class="r">${p.flight_min ? f1(p.flight_min) + " min · " + f1(p.radius_km) + " km" : "–"}</td><td class="sub">${esc(p.realism || "")}</td></tr>`).join("") + "</tbody>";
  const XD = D.excluded_diy || [];
  if ($("p2Diy")) $("p2Diy").innerHTML = XD.length ? XD.map(d => `<p><b>${esc(d.id.replace("X-", ""))} (before 7 Dec)</b> · ${esc(d.label)}</p><p class="sub">Landed ${eur(d.cost.landed_strict)} strict · ${eur(d.cost.landed_export)} export · ${eur(d.cost.landed_cheapest)} cheapest · ${f1(d.specs.endurance_design_min)} min and ${f1(d.specs.delivery_radius_design_km)} km at ${(d.requirements_used && d.requirements_used.design_kg) || 2.25} kg. ${esc(d.role)}.</p>`).join("") : '<p class="sub">None.</p>';
  const L = 120, sc = 760 / 3500; let g = "";
  [0, 500, 1000, 1500, 2000, 2500, 3000, 3500].forEach(v => { g += `<line x1="${L + v * sc}" x2="${L + v * sc}" y1="14" y2="${24 + D.poc_top3.length * 58}" stroke="${v === 2500 ? "var(--big)" : "var(--line)"}"${v === 2500 ? ' stroke-dasharray="4 3"' : ""}/>` + svgText(L + v * sc, 10, v === 2500 ? "€2,500 cap" : "€" + n0(v), { a: "middle", fs: 10.5, fill: v === 2500 ? "var(--big)" : "var(--muted)" }); });
  D.poc_top3.forEach((d, i) => { const c = d.cost, y = 26 + i * 58; let x = L;
    g += svgText(L - 10, y + 16, d.id + (d.id === D.poc_best ? " · POC" : ""), { a: "end", fill: "var(--ink)", w: 600, fs: 13 }) + svgText(L - 10, y + 31, d.nick || (d.id === D.poc_best ? "the POC" : "2nd option"), { a: "end", fs: 10.5 });
    RB(c).forEach(([l, v, col]) => { g += `<rect x="${x}" y="${y}" width="${v * sc}" height="24" fill="${col}" fill-opacity=".85" data-tip="${d.id} ${l}: ${eur(v)}"/>`; x += v * sc; });
    g += svgText(x + 8, y + 16, eur(c.landed_strict), { fill: "var(--ink)", fs: 12.5, w: 600 });
    [["L3", c.landed_L3], ["L1", c.landed_L1]].forEach(([l, v], k) => { g += `<line x1="${L + v * sc}" x2="${L + v * sc}" y1="${y + 27}" y2="${y + 36}" stroke="var(--ink)" stroke-opacity=".6"/>` + svgText(L + v * sc + (k ? 4 : -4), y + 46, `${l} ${eur(v)}`, { fs: 10, a: k ? "start" : "end" }); }); });
  $("p2CostChart").setAttribute("viewBox", `0 0 1000 ${30 + D.poc_top3.length * 58}`); $("p2CostChart").innerHTML = g;
  $("p2CostLegend").innerHTML = RB(D.poc_top3[0].cost).map(([l, v, col]) => `<span><i style="background:${col}"></i>${l}</span>`).join("");
  const PV = D.previous_poc_recosted || [];
  if ($("p2Prev")) $("p2Prev").innerHTML = `<thead><tr><th>Design (6 Dec pick)</th><th class="r">Was: direct to Aruba</th><th class="r">Now: strict</th><th class="r">Now: VAT reclaimed</th><th class="r">Now: cheapest</th></tr></thead><tbody>${PV.map(d => `<tr><td><b>${esc(d.id.replace("prev-", ""))}</b> <span class="sub">${esc(d.label)}</span></td><td class="r">${eur(d.previous_cost_direct_route.landed_strict)}</td><td class="r" style="color:var(--big)">${eur(d.cost.landed_strict)}</td><td class="r">${eur(d.cost.landed_export)}</td><td class="r">${eur(d.cost.landed_cheapest)}</td></tr>`).join("")}</tbody>`;
  const X = D.x650_testbed || []; const best = X.slice().sort((a, b) => b.endurance_at_0_54 - a.endurance_at_0_54)[0];
  $("p2X650").innerHTML = `<b>The team's Holybro X650.</b> Evaluated as a concept: at the 2.25 kg design payload its thrust-to-weight is only ${X.map(x => x.tw_at_2_25).join("–")} (2.0 needed), so it lifts about ${Math.max(...X.map(x => x.max_payload_kg_at_tw2))} kg safely. With ${best ? esc(best.battery) + " (+" + eur(best.marginal_cost_landed) + ") it flies about " + f1(best.endurance_at_0_54) + " min with an average 0.54 kg order" : "a bigger pack it flies short light-load hops"}. Keep it as the test bed for software, camera landing and swap trials, not as the POC.`;
}

/* ================= V1 ================= */
function renderV1() {
  const L = D.v1_top3, A = D.v1_alternatives || [], P1 = BY.get(D.poc_best);
  CMP.v1 = [D.poc_best, ...L.map(d => d.id), ...A.map(d => d.id)]; $("v1Cards").innerHTML = [...L.map((d, i) => card(d, i === 0, "v1")), ...A.map(d => card(d, false, "v1"))].join("");
  const bestR = L.slice().sort((a, b) => b.specs.delivery_radius_design_km - a.specs.delivery_radius_design_km)[0], bestE = L.slice().sort((a, b) => b.specs.endurance_design_min - a.specs.endurance_design_min)[0], cheap = L.slice().sort((a, b) => a.cost.landed_strict - b.cost.landed_strict)[0];
  $("v1Kpis").innerHTML = [[eur(cheap.cost.landed_strict) + "–" + eur(Math.max(...L.map(d => d.cost.landed_strict))).slice(1), "V1 top 3, landed"], [f1(bestR.specs.delivery_radius_design_km) + " km", "longest delivery radius (" + bestR.id + ")"], [f1(bestE.specs.endurance_design_min) + " min", "longest flight at 2.25 kg (" + bestE.id + ")"], [Math.max(...L.map(d => d.specs.footprint_m[0])).toFixed(2) + " m", "largest size, under 1.4 m"], [eur(q.feVd + q.feVk) + "/mo", "drone + dock subscription"]]
    .map(([b, s], i) => `<div class="kpi${i === 0 ? " accent" : ""}"><b>${b}</b><span>${s}</span></div>`).join("");
  const cols = [P1, ...L, ...A];
  const R = [["Role", d => esc(d.role)], ["Case", d => d.case], ["Landed cost (strict)", d => `<b>${eur(d.cost.landed_strict)}</b>`], ["Battery", d => esc(d.specs.battery)], ["Flight time at 2.25 kg", d => f1(d.specs.by_payload["2.25"].endurance_min) + " min"], ["Flight time, average sale", d => f1(BP(d, "0.54").endurance_min) + " min"], ["Delivery radius at 2.25 kg", d => f1(d.specs.by_payload["2.25"].radius_deliver_km_27) + " km"], ["Size", d => d.specs.footprint_m[0] + " m"], ["Take-off mass", d => f1(d.specs.mtow_kg_design) + " kg"], ["Cruise", d => wind(d.specs.cruise_kmh)], ["Avionics", d => /Pixhawk/.test(d.label) ? "Pixhawk 6C + SiK + LTE" : "H7 + LTE"], ["Battery swap", d => /auto/.test(d.label) ? "automatic cassette (dock)" : "manual quick-release"]];
  $("v1Compare").classList.add("v1cmp"); $("v1Compare").innerHTML = `<thead><tr><th></th>${cols.map(d => `<th class="r">${esc(NM(d))}${d.id === D.poc_best ? " · POC" : ""}</th>`).join("")}</tr></thead><tbody>${R.map(([l, f]) => `<tr><td class="sub">${l}</td>${cols.map(d => `<td class="r">${f(d)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  // flight time vs payload chart
  const W = 1000, H = 300, Lm = 60, Rm = 200, T = 20, Bm = 40, kgs = ["0.0", "0.54", "2.0", "2.25", "2.5"];
  const sx = k => Lm + k / 2.5 * (W - Lm - Rm), sy = v => T + (1 - (v - 15) / 40) * (H - T - Bm);
  const palette = ["var(--accent)", "var(--violet)", "var(--c5)", "var(--c3)", "var(--heavy)"];
  let g = ""; [20, 30, 40, 50].forEach(v => { g += `<line x1="${Lm}" x2="${W - Rm}" y1="${sy(v)}" y2="${sy(v)}" stroke="var(--line)"/>` + svgText(Lm - 8, sy(v) + 4, v + " min", { a: "end", fs: 10.5 }); });
  g += `<line x1="${Lm}" x2="${W - Rm}" y1="${sy(25)}" y2="${sy(25)}" stroke="var(--big)" stroke-dasharray="4 3"/>` + svgText(Lm + 6, sy(25) + 14, "25 min requirement", { fs: 10.5, fill: "var(--big)" });
  [0, 0.5, 1, 1.5, 2, 2.5].forEach(k => { g += svgText(sx(k), H - Bm + 18, k + " kg", { a: "middle", fs: 10.5 }); });
  const ly = cols.map((d, i) => [i, sy(d.specs.by_payload["2.5"].endurance_min) + 4]).sort((a, b) => a[1] - b[1]);
  for (let k = 1; k < ly.length; k++) if (ly[k][1] - ly[k - 1][1] < 14) ly[k][1] = ly[k - 1][1] + 14;
  const LY = Object.fromEntries(ly);
  cols.forEach((d, i) => { const pts = kgs.map(k => [sx(+k), sy(d.specs.by_payload[k].endurance_min)]); const col = palette[i % palette.length];
    g += `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="${i === 0 ? 2.5 : 2}"${i === 0 ? ' stroke-dasharray="6 4"' : ""}/>` + pts.map((p, j) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${col}" data-tip="${d.id} at ${kgs[j]} kg: ${f1(d.specs.by_payload[kgs[j]].endurance_min)} min, ${f1(d.specs.by_payload[kgs[j]].radius_deliver_km_27)} km"/>`).join("") +
      svgText(W - Rm + 10, LY[i], `${i === 0 ? NMS(d) + " (POC)" : d.id} · ${f1(d.specs.by_payload["2.5"].endurance_min)} min`, { fs: 11, fill: col }); });
  g += svgText(Lm, 12, "Flight time against package weight", { fill: "var(--ink)", fs: 12, w: 600 });
  $("v1Chart").innerHTML = g;
}
function renderV1Econ() {
  const v = SEGS.map(s => ({ s, e: econ(s, true) })), ok = v.filter(x => x.e.pay != null).sort((a, b) => a.e.pay - b.e.pay);
  $("v1Econ").innerHTML = [[eur(q.suV), `startup fee (drone ${eur(vSplit()[0])} + dock ${eur(vSplit()[1])})`], [eur(q.feVd) + "/mo", "drone subscription"], [eur(q.feVk) + "/mo", "dock subscription"], [eur(q.hwV + q.hwK), "drone + dock hardware to repay"], [ok.length ? f1(ok[0].e.pay) + " mo" : "–", "fastest payback (" + (ok.length ? ok[0].s.segment : "–") + ")"]]
    .map(([b, s], i) => `<div class="kpi${i === 0 ? " accent" : ""}"><b>${b}</b><span>${s}</span></div>`).join("");
}

/* ================= MODALS: parts + 3D ================= */
let mOpen = null;
let mRet = null;
function modalOpen(kick, title, html, onClose) { if ($("mBack").hidden) mRet = document.activeElement; if (mOpen) { const f = mOpen; mOpen = null; f(); } $("mKick").textContent = kick; $("mTitle").textContent = title; $("mBody").innerHTML = html; $("mBody").scrollTop = 0; $("mBack").hidden = false; $("mBack").classList.remove("in"); void $("mBack").offsetWidth; $("mBack").classList.add("in"); mOpen = onClose || null; document.body.style.overflow = "hidden"; setTimeout(() => $("mClose").focus(), 0); }
window.rdSheet = (k, t, h, c) => modalOpen(k, t, h, c);
window.rdClose = () => { if (!$("mBack").hidden) modalClose(); };
$("mBack").addEventListener("click", e => { if (e.target.closest("[data-goto]")) modalClose(); });
function modalClose() { $("mBack").classList.remove("in"); const done = () => { $("mBack").hidden = true; $("mBody").innerHTML = ""; document.body.style.overflow = ""; if (mRet && mRet.focus) { try { mRet.focus({ preventScroll: true }); } catch (e) {} } mRet = null; };
  if (mOpen) { const f = mOpen; mOpen = null; f(); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) done(); else setTimeout(done, 220); }
$("mBack").addEventListener("keydown", e => { if (e.key !== "Tab") return; const F = [...$("mBack").querySelectorAll('button,[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null); if (!F.length) return; const a = F[0], z = F[F.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
$("mClose").addEventListener("click", modalClose);
$("mBack").addEventListener("click", e => { if (e.target === $("mBack")) modalClose(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("mBack").hidden) modalClose(); });
/* su (8 Dec 2026): ordering guide = before-you-order checklist + order list by shop + after ordering (same data as the Word/PDF export) */
function suCss() {
  if (document.getElementById("suCss")) return; const st = document.createElement("style"); st.id = "suCss";
  st.textContent = `.su-og { margin: 0 0 14px } .su-og > details { margin-top: 8px }
.su-ol { margin: 4px 0 0; padding-left: 22px } .su-ol > li { margin: 0 0 10px } .su-ol > li > label { cursor: pointer } .su-ol input { margin: 0 6px 0 0; vertical-align: -1px; accent-color: var(--accent, #8fd4b4) }
.su-ol > li.done > label b { text-decoration: line-through; opacity: .6 } .su-k { display: inline-block; min-width: 92px; margin-right: 6px; font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted) }
.su-shop { border-top: 1px solid var(--line); padding: 8px 0 } .su-shop:first-child { border-top: 0 } .su-shop ul { margin: 4px 0 0 } .su-shop .su-note { margin: 4px 0 0 }
.v3d .v3labs { position: absolute; inset: 0; pointer-events: none; overflow: hidden } .v3d .v3labs svg { position: absolute; inset: 0; width: 100%; height: 100% }
.v3lab { position: absolute; left: 0; top: 0; padding: 2px 7px; border-radius: 999px; font: 11px/1.35 var(--sans, system-ui); white-space: nowrap; color: #e9edf1; background: rgba(16,19,23,.86); border: 1px solid rgba(143,212,180,.45); transition: opacity .2s; will-change: transform }
.v3lab.dim { opacity: .62; border-style: dashed; background: rgba(16,19,23,.7) } .v3cap { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); padding: 4px 12px; border-radius: 999px; font: 600 12.5px/1.4 var(--sans, system-ui); color: #0c1a14; background: var(--accent, #8fd4b4); pointer-events: none; white-space: nowrap }
.v3cap small { font-weight: 400; opacity: .75; margin-left: 6px }
@media (max-width: 760px) { .v3lab { font-size: 10px; padding: 1px 5px } .v3cap { font-size: 11.5px } }`;
  document.head.appendChild(st);
}
function orderGuideHtml(d) {
  const G = d.order_guide; if (!G) return ""; suCss();
  const st = store.get("suChecks", {}), lk = l => l && l[1] ? `<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])} ↗</a>` : (l && l[0] ? esc(l[0]) : "");
  const done = G.checklist.filter(c => st[d.id + "|" + c.key]).length;
  const ck = `<details class="more" id="suck-${d.id}"><summary>Before you order — ${G.checklist.length} checks <span class="hint">· <span data-sucount="${d.id}">${done}</span>/${G.checklist.length} done · what to check, how, where, and what to do if it fails</span></summary><div class="in"><ol class="su-ol">${G.checklist.map(c => { const k = d.id + "|" + c.key; return `<li${st[k] ? ' class="done"' : ""}><label><input type="checkbox" data-suck="${esc(k)}"${st[k] ? " checked" : ""}><b>${esc(c.item)}</b></label><div class="sub">${esc(c.how)}</div>${c.link && c.link[0] ? `<div class="sub"><span class="su-k">Where</span>${lk(c.link)}</div>` : ""}<div class="sub"><span class="su-k">If it fails</span>${esc(c.fail)}</div></li>`; }).join("")}</ol><p class="sub">Ticks are saved in this browser only.</p></div></details>`;
  const tot = G.shops.reduce((a, g) => a + g.subtotal + g.shipping + g.imports, 0);
  const sh = `<details class="more" id="sush-${d.id}"><summary>Order list by shop — ${G.shops.length} orders <span class="hint">· place them in this order: longest lead time and lowest stock first · ${eur(tot)} incl. shipping and import charges</span></summary><div class="in">${G.shops.map(g => `<div class="su-shop"><b>${g.step}. ${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.name)} ↗</a>` : esc(g.name)}</b> <span class="sub">· ${eur(g.subtotal)} · shipping ${esc(g.ship_txt)} · ${esc(g.delivery)}</span><ul class="sub tidy">${g.items.map(x => `<li>${esc(x.qty)}× ${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : esc(x.name)} — €${(+x.total).toFixed(2)} <span>· ${esc(x.stock)}</span></li>`).join("")}</ul>${g.notes ? `<p class="sub su-note">${esc(g.notes)}</p>` : ""}</div>`).join("")}
  <h4 style="margin:10px 0 4px">After ordering</h4><ul class="sub tidy">${G.after.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></details>`;
  return `<div class="su-og">${ck}${sh}</div>`;
}
document.addEventListener("change", e => { const x = e.target.closest && e.target.closest("[data-suck]"); if (!x) return; const st = store.get("suChecks", {}); if (x.checked) st[x.dataset.suck] = 1; else delete st[x.dataset.suck]; store.set("suChecks", st);
  const li = x.closest("li"); if (li) li.classList.toggle("done", x.checked); const id = x.dataset.suck.split("|")[0], c = document.querySelector(`[data-sucount="${id}"]`); if (c) c.textContent = Object.keys(st).filter(k => k.startsWith(id + "|")).length; });
function partsHtml(d) {
  const exb = (hasExport(d.id) ? `<div class="rd-exbar"><span>${d.order_guide ? "Export the ordering guide &amp; build pack" : "Export this list as a standalone pack"}</span><button class="btn" type="button" data-exp="${d.id}|docx">Word (.docx)</button><button class="btn" type="button" data-exp="${d.id}|pdf">PDF</button></div>` : "") + orderGuideHtml(d);
  const c = d.cost, tot = d.bom.reduce((a, b) => a + (b.total_eu || 0), 0), totc = d.bom.reduce((a, b) => a + (b.total_cheapest || 0), 0);
  const bs = c.breakdown.strict, dl = d.bom.some(b => b.delivery);
  const bsx = [["Shipping parts to NL + EU import", bs.inbound_shipping + bs.nl_import_duty + bs.nl_import_vat + bs.nl_clearance], ["Assembly consumables, carton, UN box (NL)", bs.consumables_packaging], ["Drone NL → Aruba by PostNL (no battery)", bs.outbound_drone], ["Battery US → Miami forwarder → Amerijet DG (estimate, quote pending)", bs.battery_freight], ["Aruba duty + taxes, drone (19.84% of goods + freight)", bs.drone_aruba_duty], ["Aruba duty + taxes, battery", bs.battery_aruba_duty], ["Aruba clearance, 2 imports", (bs.drone_aruba_clearance || 0) + (bs.battery_aruba_clearance || 0)]];
  return exb + `<div class="totals"><div><b>${eur(bs.drone_goods)}</b><span>drone parts, EU incl. VAT</span></div><div><b>${eur(bs.battery_goods)}</b><span>flight battery, US ex VAT</span></div><div><b>${eur(bs.inbound_shipping + bs.nl_import_duty + bs.nl_import_vat + bs.nl_clearance + bs.consumables_packaging)}</b><span>to NL + assembly</span></div><div><b>${eur(bs.outbound_drone + bs.battery_freight)}</b><span>to Aruba (PostNL + DG cargo)</span></div><div><b>${eur(bs.aruba_duty_taxes + bs.aruba_clearance)}</b><span>Aruba duty, taxes, clearance</span></div><div class="acc"><b>${eur(c.landed_strict)}</b><span>landed on L2 · cap ${d.id.startsWith("V1") ? "€5,000" : "€2,500"}</span></div><div><b>${eur(c.first_unit_incl_test_pack)}</b><span>first unit incl. €${Math.round((c.first_unit_incl_test_pack || c.landed_strict) - c.landed_strict)} test pack</span></div><div><b>${eur(c.landed_L3)} · ${eur(c.landed_L1)}</b><span>on L3 · on L1</span></div></div>
  <div class="scroll"><table class="parts"><thead><tr><th>Part</th><th class="nm">Product</th><th class="r">Qty</th><th class="r">Unit €</th><th class="r">Total €</th><th class="r">Cheapest total</th><th>Shop</th>${dl ? "<th>Stock · delivery to NL</th>" : ""}<th>Status</th></tr></thead><tbody>${d.bom.map(b => `<tr><td>${esc(b.part)}</td><td class="nm">${esc(b.name)}${b.notes ? `<div class="sub">${esc(b.notes)}</div>` : ""}</td><td class="r">${+b.qty % 1 ? (+b.qty).toFixed(2) : b.qty}</td><td class="r">${(+b.unit_eu).toFixed(2)}</td><td class="r">${(+b.total_eu).toFixed(2)}</td><td class="r">${b.total_cheapest == null ? "–" : (+b.total_cheapest).toFixed(2)}</td><td>${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.shop || "link")} ↗</a>` : esc(b.shop || "–")}</td>${dl ? `<td><span class="sub">${esc(b.stock || "–")}</span><br><b>${esc(b.delivery || "–")}</b></td>` : ""}<td>${b.estimate ? '<span class="tag t-amber" data-tip="no single product page; estimated">estimate</span>' : '<span class="tag t-mint" data-tip="' + esc(b.url_status || "") + '">verified</span>'}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4">Parts total</td><td class="r">${tot.toFixed(2)}</td><td class="r">${totc.toFixed(2)}</td><td colspan="${dl ? 3 : 2}" class="sub">EU retail incl. VAT · cheapest excl. VAT${dl && d.week ? ` · all parts in NL ~${d.week.complete_working_days} working days after ordering` : ""}</td></tr></tfoot></table></div>
  <h4 style="margin:14px 0 6px">Shipping, duty and clearance lines</h4><div class="scroll"><table class="parts"><thead><tr><th>Line</th><th class="r">€</th></tr></thead><tbody>${bsx.map(r => `<tr><td>${esc(r[0])}</td><td class="r">${eur(r[1] || 0)}</td></tr>`).join("")}<tr><td><b>Landed on route L2</b></td><td class="r"><b>${eur(c.landed_strict)}</b></td></tr><tr><td class="sub">One-off, stays in NL: test pack for the NL test flights</td><td class="r sub">${eur((c.first_unit_incl_test_pack || c.landed_strict) - c.landed_strict)}</td></tr><tr><td class="sub">Spare flight pack (optional, same route)</td><td class="r sub">${eur(c.spare_pack_eur || 0)}</td></tr></tbody></table></div>
  <p class="sub">Route L2 (the cap applies): drone parts at EU retail incl. 21% Dutch VAT, shipped to the Netherlands, assembled and test-flown there with a test pack, then sent to Aruba by PostNL without battery; the flight battery is bought ex VAT from a US shop, sent by ground to a Miami dangerous-goods forwarder and flown to Aruba by Amerijet. Each import pays 19.84% Aruba duty + taxes on goods + freight and ~€30 clearance. Links open the shop in a new tab; prices re-checked 7 Dec 2026, stock and delivery to NL 8 Dec 2026 (hover "verified" for details), freight estimated 7 Dec 2026. One-time build tools (~${eur((D.assembly || {}).tools_total_eur || 0)}) are not in this list: see the assembly guide.</p>${d.assembly ? `<div class="btnrow"><button class="btn" type="button" data-build="${d.id}">Assembly guide for ${esc(d.id)}</button></div>` : ""}`;
}
document.addEventListener("click", e => {
  const p = e.target.closest("[data-parts]"); if (p) { const d = BY.get(p.dataset.parts); modalOpen(`${NM(d)} · parts & ordering`, d.label, partsHtml(d)); return; }
  const m = e.target.closest("[data-3d]"); if (m) { if (m.dataset["3d"] === "P1") { location.href = "../garage/"; return; } open3d(BY.get(m.dataset["3d"])); }   /* POC: the garage has the exact N3c rev E model (18 Dec) */
});

/* ---- 3D ---- */
let THREEP = null;
function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  if (THREEP) return THREEP;
  THREEP = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"; const to = setTimeout(() => rej(new Error("timeout")), 30000);
    s.onload = () => { clearTimeout(to); window.THREE ? res(window.THREE) : rej(new Error("no THREE")); }; s.onerror = () => { clearTimeout(to); rej(new Error("load")); }; document.head.appendChild(s); });
  THREEP.catch(() => { THREEP = null; });
  return THREEP;
}
/* Landing gear: box-straddling T-skids (two downtubes outside the box, skids along the box's long side). Falls back to a safe layout
   derived from the box size for designs without a gear spec (V1: box/dock interface still open). Never intersects the box. */
function gearOf(g) {
  const bx = g.box_mm, gg = g.gear || {}, gap = gg.box_gap_mm || 30, clr = gg.box_ground_clearance_mm || 65;
  const h = Math.max(gg.height_mm || 0, gap + bx[2] + clr), track = Math.max(gg.track_mm || 0, bx[1] + 2 * 90), skid = Math.max(gg.skid_length_mm || 0, track);
  return { h, track, skid, dt: gg.downtube_d_mm || 25, sd: gg.skid_d_mm || 16, gap, clr: h - gap - bx[2], spec: !!g.gear };
}
/* 8 Dec 2026: POC delivery hardware, to scale (mm, y up from the ground). Only for designs whose BOM has the servo release (P2/P1).
   Tarot single-throw release 54 × 40 × 33 mm recessed through a 58 × 44 mm cut-out in the bottom plate (10 mm above the box lid);
   drop2: the box carries its own strapping (it leaves with the box): 2 PP bands 12 × 0.55 mm crossed under the box and over the lid,
   one plastic buckle each, and a 7.6 mm cable tie threaded under the crossing on the lid as the loop that hangs on the release pin.
   On the drone (stays): the release, an aluminium angle bracket either side of it on the bottom plate, and 4 PETG guides zip-tied
   on top of the skids, fins 5 mm outside the box sides. Nothing touches the box, the gear or each other except the loop in the slot. */
function deliveryHw(d) {
  const g = d.geometry; if (!g.gear || !(d.bom || []).some(b => /box release/i.test(b.part))) return null;
  const G = gearOf(g), bx = g.box_mm, lid = G.h - G.gap, y0 = lid + 10;
  return { G, lid, bot: lid - bx[2], hl: bx[0] / 2, hw: bx[1] / 2, rel: { l: 54, w: 40, h: 33, y0, cheek: 12, slot: 10 }, pinY: y0 + 6, pinR: 2.5, loopR: 4.5, loopT: 0.65, loopW: 7.6,
    sw: 12, st: 0.6, so: 1, buckle: { l: 18, w: 16, t: 3 }, tieHead: { l: 8, h: 5, w: 9 }, brk: { t: 2, fl: 12, y0: G.h + 2 }, guide: { xs: [-150, 150], w: 30, t: 5, zIn: bx[1] / 2 + 5, y0: G.sd, y1: 120, clipT: 6, clipW: 20 }, hole: [58, 44] };
}
function svgViews(d) {
  const g = d.geometry, pr = g.prop_diameter_mm / 2, bp = g.body_plate_mm, bx = g.box_mm, bc = g.battery_cassette_mm, M = g.motor_positions_m.map(p => [p[0] * 1000, p[1] * 1000]);
  const ext = Math.max(...M.map(p => Math.hypot(p[0], p[1]))) + pr + 40, s = 300 / ext, cx = 320, cy = 320;
  let top = `<svg viewBox="0 0 640 660" role="img" aria-label="Top view of ${esc(d.id)}">`;
  top += svgText(16, 24, "TOP VIEW", { fs: 11, fill: "var(--accent)" });
  /* delivery hardware first, so arms, body and battery (all above it) are drawn over it */
  const DH = deliveryHw(d), STR = "#121418", STRK = "#aab1ba", STRL = "#c9ced5", PETG = "#5fb894", ALU = "#b9c0c8";
  if (DH) { /* drop2: PP straps crossing under the box (black band, light outline so it reads on the dark sheet), buckles on the +x end and +y side */
    const sw = Math.max(3, DH.sw * s), bk = DH.buckle;
    top += `<rect x="${cx - (DH.hl + 2) * s}" y="${cy - sw / 2}" width="${(2 * DH.hl + 4) * s}" height="${sw}" fill="${STR}" stroke="${STRK}" stroke-width=".7"/><rect x="${cx - sw / 2}" y="${cy - (DH.hw + 2) * s}" width="${sw}" height="${(2 * DH.hw + 4) * s}" fill="${STR}" stroke="${STRK}" stroke-width=".7"/>`;
    top += `<rect x="${cx + (DH.hl + 2) * s}" y="${cy - bk.w / 2 * s}" width="${Math.max(2, bk.t * s)}" height="${bk.w * s}" fill="${STRK}"/><rect x="${cx - bk.w / 2 * s}" y="${cy - (DH.hw + 2) * s - Math.max(2, bk.t * s)}" width="${bk.w * s}" height="${Math.max(2, bk.t * s)}" fill="${STRK}"/>`;
    DH.guide.xs.forEach(x => [-1, 1].forEach(k => { const g0 = DH.guide.zIn, g1 = gearOf(g).track / 2 + DH.guide.clipW / 2; top += `<rect x="${cx + (x - DH.guide.w / 2) * s}" y="${k > 0 ? cy - g1 * s : cy + g0 * s}" width="${DH.guide.w * s}" height="${(g1 - g0) * s}" fill="${PETG}" fill-opacity=".9"/>`; }));
  }
  M.forEach(p => { top += `<line x1="${cx}" y1="${cy}" x2="${cx + p[0] * s}" y2="${cy - p[1] * s}" stroke="#4a515c" stroke-width="${Math.max(2, g.arm_diameter_mm * s)}" stroke-linecap="round"/>`; });
  M.forEach(p => { top += `<circle cx="${cx + p[0] * s}" cy="${cy - p[1] * s}" r="${pr * s}" fill="rgba(143,212,180,.07)" stroke="rgba(143,212,180,.55)" stroke-dasharray="4 3"/><circle cx="${cx + p[0] * s}" cy="${cy - p[1] * s}" r="${Math.max(5, 28 * s)}" fill="#9aa1ab"/>`; });
  top += `<rect x="${cx - bx[0] / 2 * s}" y="${cy - bx[1] / 2 * s}" width="${bx[0] * s}" height="${bx[1] * s}" fill="none" stroke="#e3e6ea" stroke-opacity=".5" stroke-dasharray="6 4"/>`;
  const G = gearOf(g);
  [-1, 1].forEach(k => { const y = cy - k * G.track / 2 * s; top += `<line x1="${cx - G.skid / 2 * s}" x2="${cx + G.skid / 2 * s}" y1="${y}" y2="${y}" stroke="#6b727c" stroke-width="${Math.max(2, G.sd * s)}" stroke-linecap="round"/><circle cx="${cx}" cy="${y}" r="${Math.max(3, G.dt / 2 * s)}" fill="#6b727c"/>`; });
  const hex = [...Array(6)].map((_, i) => { const a = Math.PI / 6 + i * Math.PI / 3, r = bp[0] / 2 * s; return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`; }).join(" ");
  top += (g.body_shape === "square" ? `<rect x="${cx - bp[0] / 2 * s}" y="${cy - bp[1] / 2 * s}" width="${bp[0] * s}" height="${bp[1] * s}" fill="#2b2f36" stroke="#8fd4b4" stroke-opacity=".5"/>` : `<polygon points="${hex}" fill="#2b2f36" stroke="#8fd4b4" stroke-opacity=".5"/>`) + `<rect x="${cx - bc[0] / 2 * s}" y="${cy - bc[1] / 2 * s}" width="${bc[0] * s}" height="${bc[1] * s}" fill="#d9a75b" fill-opacity=".85" rx="3"/>`;
  if (DH) top += `<rect x="${cx - DH.rel.l / 2 * s}" y="${cy - DH.rel.w / 2 * s}" width="${DH.rel.l * s}" height="${DH.rel.w * s}" fill="none" stroke="#e3e6ea" stroke-dasharray="3 2"/>` + svgText(cx, cy + (G.track / 2 + 30) * s + 24, "PP box straps (on the box)", { a: "middle", fs: 10, fill: STRL }) + svgText(cx + 150 * s, cy + (G.track / 2 + 30) * s + 10, "PETG guides", { a: "middle", fs: 10, fill: PETG });
  const fx = d.specs.footprint_m[0] * 1000 * s;
  top += `<line x1="${cx - fx / 2}" x2="${cx + fx / 2}" y1="645" y2="645" stroke="#9aa1ab"/><line x1="${cx - fx / 2}" x2="${cx - fx / 2}" y1="638" y2="652" stroke="#9aa1ab"/><line x1="${cx + fx / 2}" x2="${cx + fx / 2}" y1="638" y2="652" stroke="#9aa1ab"/>` + svgText(cx, 636, `${d.specs.footprint_m[0]} m incl. props`, { a: "middle", fs: 11, fill: "#e3e6ea" });
  top += "</svg>";
  const gh = G.h, s2 = 300 / ext, base = 440, by = base - gh * s2;
  let side = `<svg viewBox="0 0 640 660" role="img" aria-label="Front view of ${esc(d.id)}, looking along the skids">` + svgText(16, 24, "FRONT VIEW · along the skids", { fs: 11, fill: "var(--accent)" });
  side += `<line x1="20" x2="620" y1="${base}" y2="${base}" stroke="#3a4049"/>`;
  const ys = M.map(p => p[1]); const ymin = Math.min(...ys), ymax = Math.max(...ys);
  side += `<rect x="${cx - bp[1] / 2 * s2}" y="${by - 45 * s2}" width="${bp[1] * s2}" height="${45 * s2}" fill="#2b2f36" stroke="#8fd4b4" stroke-opacity=".4"/>`;
  side += `<rect x="${cx - bc[1] / 2 * s2}" y="${by - 45 * s2 - bc[2] * s2}" width="${bc[1] * s2}" height="${bc[2] * s2}" fill="#d9a75b" fill-opacity=".85" rx="2"/>`;
  side += `<line x1="${cx + ymin * s2}" x2="${cx + ymax * s2}" y1="${by - 15 * s2}" y2="${by - 15 * s2}" stroke="#4a515c" stroke-width="${Math.max(2, g.arm_diameter_mm * s2)}"/>`;
  [...new Set(ys.map(y => Math.round(y * 1000)))].forEach(y => { side += `<rect x="${cx + y * s2 - 14 * s2}" y="${by - 15 * s2 - 40 * s2}" width="${28 * s2}" height="${40 * s2}" fill="#9aa1ab"/><line x1="${cx + (y - pr) * s2}" x2="${cx + (y + pr) * s2}" y1="${by - 59 * s2}" y2="${by - 59 * s2}" stroke="rgba(143,212,180,.7)" stroke-width="2"/>`; });
  side += `<rect x="${cx - G.track / 2 * s2 - 12}" y="${by - 4}" width="${G.track * s2 + 24}" height="4" fill="#2b2f36"/>`;
  side += `<rect x="${cx - bx[1] / 2 * s2}" y="${by + G.gap * s2}" width="${bx[1] * s2}" height="${bx[2] * s2}" fill="#e3e6ea" fill-opacity=".14" stroke="#e3e6ea" stroke-opacity=".6"/>` + svgText(cx, by + (G.gap + bx[2] / 2) * s2 + 4, "box 30 cm wide", { a: "middle", fs: 11, fill: "#e3e6ea" });
  [-1, 1].forEach(k => { const x = cx + k * G.track / 2 * s2; side += `<line x1="${x}" x2="${x}" y1="${by}" y2="${base - G.sd * s2}" stroke="#6b727c" stroke-width="${Math.max(3, G.dt * s2)}"/><circle cx="${x}" cy="${base - G.sd / 2 * s2}" r="${Math.max(3, G.sd / 2 * s2)}" fill="#6b727c"/>`; });
  if (DH) { const Y = v => base - v * s2, X = z => cx + z * s2, R = DH.rel, sw2 = 2.2;
    // drop2: strap A seen end-on (black band on the box end facing us), strap B up both long sides, under the box and over the lid;
    // buckle on strap B's +z side; the cable tie leaves the crossing on the lid and loops over the pin. All of it leaves with the box.
    side += `<rect x="${X(-DH.sw / 2)}" y="${Y(DH.lid + DH.so)}" width="${DH.sw * s2}" height="${(DH.lid - DH.bot + 2 * DH.so) * s2}" fill="${STR}" stroke="${STRK}" stroke-width=".6"/>`;
    const zb = DH.hw + DH.so + 2 * DH.st, yb = DH.bot - DH.so - 2 * DH.st, yl = DH.lid + DH.so + 2 * DH.st;
    side += `<path d="M${X(0)} ${Y(yl) - 1} H${X(-zb) - 1} V${Y(yb) + 1} H${X(zb) + 1} V${Y(yl) - 1} Z" fill="none" stroke="${STRK}" stroke-width="${sw2 + 1.4}" stroke-linejoin="round"/><path d="M${X(0)} ${Y(yl) - 1} H${X(-zb) - 1} V${Y(yb) + 1} H${X(zb) + 1} V${Y(yl) - 1} Z" fill="none" stroke="${STR}" stroke-width="${sw2}" stroke-linejoin="round"/>`;
    side += `<rect x="${X(zb) + 1}" y="${Y((DH.lid + DH.bot) / 2 + DH.buckle.l / 2)}" width="${Math.max(2.5, DH.buckle.t * s2)}" height="${DH.buckle.l * s2}" fill="${STRK}"/>`;
    const lr = DH.loopW / 2 * s2; // tie loop seen edge-on (7.6 mm band from the crossing up over the pin)
    side += `<rect x="${X(0) - lr}" y="${Y(DH.pinY + DH.loopR + DH.loopT)}" width="${2 * lr}" height="${(DH.pinY + DH.loopR + DH.loopT - yl) * s2 + 1}" fill="${STRL}"/>`;
    // release: servo housing + 2 cheeks with the slot, pin across the slot; recessed through the bottom-plate cut-out
    side += `<rect x="${X(-R.w / 2)}" y="${Y(R.y0 + R.h)}" width="${R.w * s2}" height="${(R.h - R.cheek) * s2}" fill="#1f2329" stroke="#b9c0c8" stroke-width=".8"/>`;
    [-1, 1].forEach(k => { const z0 = k > 0 ? R.slot / 2 : -R.w / 2; side += `<rect x="${X(z0)}" y="${Y(R.y0 + R.cheek)}" width="${(R.w - R.slot) / 2 * s2}" height="${R.cheek * s2}" fill="#b9c0c8"/>`; });
    side += `<rect x="${X(-R.w / 2)}" y="${Y(DH.pinY + DH.pinR)}" width="${R.w * s2}" height="${Math.max(1.2, 2 * DH.pinR * s2)}" fill="#e3e6ea"/>`; // pin along z, seen side-on
    // release bracket: aluminium angle either side of the release, flange on the bottom plate
    [-1, 1].forEach(k => { const B = DH.brk, z0 = k * R.w / 2, z1 = k * (R.w / 2 + B.t), z2 = k * (DH.hole[1] / 2 + B.fl);
      side += `<path d="M${X(z0)} ${Y(R.y0 + R.h)} V${Y(B.y0)} H${X(z2)} V${Y(B.y0 + B.t)} H${X(z1)} V${Y(R.y0 + R.h)} Z" fill="${ALU}" stroke="${ALU}" stroke-width=".8"/>`; });
    // PETG guides: saddle on the skid, arm inward, fin 5 mm outside the box side
    [-1, 1].forEach(k => { const Gd = DH.guide, z0 = Gd.zIn, z1 = G.track / 2 + Gd.clipW / 2;
      side += `<rect x="${k > 0 ? X(z0) : X(-z1)}" y="${Y(G.sd + Gd.clipT)}" width="${(z1 - z0) * s2}" height="${Gd.clipT * s2}" fill="${PETG}"/><rect x="${k > 0 ? X(z0) : X(-z0 - Gd.t)}" y="${Y(Gd.y1)}" width="${Math.max(2, Gd.t * s2)}" height="${(Gd.y1 - G.sd) * s2}" fill="${PETG}"/>`; });
    const lx = 446, ly = Y(DH.lid), lab = (y, t, c, tx, ty) => `<line x1="${tx}" y1="${ty}" x2="${lx - 4}" y2="${y - 4}" stroke="${c}" stroke-opacity=".7"/>` + svgText(lx, y, t, { fs: 10.5, fill: c });
    side += lab(ly - 58, "box release (servo pin, PX4)", "#e3e6ea", X(R.w / 2), Y(R.y0 + R.h * 0.75));
    side += lab(ly - 43, "release bracket (alu angle)", ALU, X(DH.hole[1] / 2 + DH.brk.fl * 0.6), Y(DH.brk.y0 + DH.brk.t));
    side += lab(ly - 28, "cable-tie loop on the pin", STRL, X(0) + lr, Y(DH.pinY));
    side += lab(ly + 30, "PP straps + buckle (on the box)", STRL, X(zb) + 2, ly + 30);
    side += lab(Y(DH.bot + 25), "PETG box guides", PETG, X(DH.guide.zIn + DH.guide.t), Y(DH.guide.y1 - 20));
    side += svgText(lx, ly + 44, "drop: only the box with its straps", { fs: 9.5, fill: "#9aa1ab" });
    side += `<rect x="${cx - 46}" y="${by + (G.gap + bx[2] / 2) * s2 - 8}" width="92" height="16" rx="3" fill="#15181d" fill-opacity=".92"/>` + svgText(cx, by + (G.gap + bx[2] / 2) * s2 + 4, "box 30 cm wide", { a: "middle", fs: 11, fill: "#e3e6ea" });
  }
  side += svgText(cx, base + 22, `skids ${(G.track / 10).toFixed(0)} cm apart · box ${Math.round(G.clr)} mm off the ground · ${G.h} mm tall`, { a: "middle", fs: 11 });
  if (!G.spec) side += svgText(cx, base + 42, "V1 gear drawn as a placeholder: the box/dock interface is still open", { a: "middle", fs: 11, fill: "#9aa1ab" });
  side += "</svg>";
  return `<div class="svgviews">${top}${side}</div>`;
}
function open3d(d) {
  const g = d.geometry;
  suCss();
  const html = `<div class="vbar"><button class="btn" type="button" id="v3Rot" aria-pressed="true">Auto-rotate: on</button><button class="btn" type="button" id="v3Reset">Reset view</button><button class="btn" type="button" id="v3Lab" aria-pressed="false" hidden>Show parts</button><button class="btn" type="button" id="v3Anim" hidden>Drop &amp; pick-up</button><button class="btn" type="button" id="v3Svg">Top / side drawing</button><span class="sub">Drag to orbit · scroll or pinch to zoom</span></div>
    <div class="v3d" id="v3d"><div class="ld" id="v3Ld">Loading 3D viewer…</div><div class="v3labs" id="v3Labs" hidden></div><div class="v3cap" id="v3Cap" aria-live="polite" hidden></div><div class="ov">${esc(NM(d))} · wheelbase ${g.wheelbase_mm} mm · ${g.arm_count} arms · ${g.prop_diameter_in}″ props · ${d.specs.footprint_m[0]} × ${d.specs.footprint_m[1]} m · ${f1(d.specs.mtow_kg_design)} kg</div></div>
    <div id="v3SvgBox" hidden>${svgViews(d)}</div>
    <p class="sub">Drawn to scale from the design geometry (mm). Battery: ${esc(d.specs.battery)} (${esc(g.battery_position)}). Box ${g.box_mm.join(" × ")} mm, ${esc(g.box_position)}. ${g.gear ? "Landing gear: skids " + g.gear.track_mm / 10 + " cm apart, " + g.gear.height_mm + " mm tall; the box hangs between them." : "Landing gear drawn as a placeholder: the V1 box/dock interface is still open."}</p>`;
  let stop = () => {};
  modalOpen(`${NM(d)} · 3D model`, d.label, html, () => stop());
  $("v3Svg").addEventListener("click", () => { const b = $("v3SvgBox"); b.hidden = !b.hidden; $("v3Svg").textContent = b.hidden ? "Top / side drawing" : "Hide drawing"; });
  loadThree().then(T => { if ($("mBack").hidden || !$("v3d")) return; stop = build3d(T, d); }).catch(() => {
    if (!$("v3d")) return; $("v3d").style.display = "none"; $("v3SvgBox").hidden = false; $("v3Svg").hidden = true; $("v3Rot").hidden = true; $("v3Reset").hidden = true;
    $("v3SvgBox").insertAdjacentHTML("beforebegin", '<p class="sub" id="v3Off">The 3D viewer needs internet (three.js from cdnjs). Showing the scale drawing instead.</p>'); });
}
function build3d(T, d, opt = {}) {
  const mini = !!opt.host, host = opt.host || $("v3d"), ld = mini ? null : $("v3Ld"); if (ld) ld.remove();
  const g = d.geometry, mm = v => v / 1000;
  const W = () => host.clientWidth, H = () => host.clientHeight;
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.setSize(W(), H()); host.appendChild(ren.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(35, W() / H(), 0.01, 50);
  sc.add(new T.HemisphereLight(0xdfe6ee, 0x1a1d22, 0.85)); const dl = new T.DirectionalLight(0xffffff, 0.85); dl.position.set(2, 3, 1.5); sc.add(dl); const dl2 = new T.DirectionalLight(0x8fd4b4, 0.25); dl2.position.set(-2, 1, -2); sc.add(dl2);
  const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.25 }, o));
  const carbon = mat(0x2b2f36, { roughness: 0.4 }), motorM = mat(0x9aa1ab, { metalness: 0.6, roughness: 0.35 }), propM = mat(0x3a3f47, { roughness: 0.5 }), accent = mat(0x8fd4b4, { emissive: 0x1c3a2f, roughness: 0.4 }), batt = mat(0xd9a75b, { roughness: 0.6 }), boxM = mat(0xe3e6ea, { roughness: 0.85, metalness: 0, transparent: true, opacity: 0.9 }), gearM = mat(0x6b727c);
  const drone = new T.Group(); sc.add(drone);
  const boxG = new T.Group(); boxG.userData.k = "boxgroup"; drone.add(boxG); /* su: box, straps and loop move together in the drop & pick-up */
  const G = gearOf(g), gh = /^box-first/.test(g.box_position || "") ? mm((g.gear || {}).height_mm || 130) : mm(G.h), bodyY = gh, plate = mm(g.body_plate_mm[0]) / 2, armY = bodyY + 0.03;
  const BF = /^box-first/.test(g.box_position || "");   /* 18 Dec: N3c rev E: box hangs lowest (365 mm under the plate), battery cassette under the bottom plate, lid-eye latch */
  const DH = BF ? null : deliveryHw(d); let pinM = null;
  [0, 0.045].forEach(dy => { let p;
    if (DH && !dy) { const sh = new T.Shape(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3; i ? sh.lineTo(plate * Math.cos(a), plate * Math.sin(a)) : sh.moveTo(plate, 0); }
      const hx = mm(DH.hole[0]) / 2, hz = mm(DH.hole[1]) / 2, ho = new T.Path(); ho.moveTo(-hx, -hz); ho.lineTo(hx, -hz); ho.lineTo(hx, hz); ho.lineTo(-hx, hz); ho.lineTo(-hx, -hz); sh.holes.push(ho);
      p = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }), carbon); p.rotation.x = -Math.PI / 2; p.position.y = bodyY - 0.002; }
    else { p = new T.Mesh(new T.CylinderGeometry(plate, plate, 0.004, 6), carbon); p.position.y = bodyY + dy; p.rotation.y = Math.PI / 6; }
    p.userData.k = "plate"; drone.add(p); });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, st = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.045, 8), motorM); st.position.set(Math.cos(a) * plate * 0.7, bodyY + 0.0225, Math.sin(a) * plate * 0.7); drone.add(st); }
  const ring = new T.Mesh(new T.TorusGeometry(plate * 0.98, 0.003, 6, 6), accent); ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 6; ring.position.y = bodyY + 0.047; drone.add(ring);
  /* su: quick-release tray (3 mm) with the two flight packs side by side */
  const bc = g.battery_cassette_mm.map(mm), trayT = 0.003, tray = new T.Mesh(new T.BoxGeometry(bc[0] + 0.01, trayT, bc[1] + 0.01), mat(0x3a3f47, { roughness: 0.75 })); tray.position.y = BF ? bodyY - 0.004 : bodyY + 0.047 + trayT / 2; if (BF) tray.position.x = 0.066; tray.userData.k = "tray"; drone.add(tray);
  [-1, 1].forEach(k => { const p = new T.Mesh(new T.BoxGeometry(bc[0], bc[2], bc[1] / 2 - 0.002), batt); p.position.set(BF ? 0.066 : 0, BF ? bodyY - 0.006 - trayT - bc[2] / 2 : bodyY + 0.047 + trayT + bc[2] / 2, k * (bc[1] / 4 + 0.001)); p.userData.k = "battery"; drone.add(p); });
  /* su: avionics between the plates (all below the arms, clear of the release cut-out and the standoffs), GPS mast on the top plate */
  const av = (w, h, dd, x, y, z, c, k) => { const o = new T.Mesh(new T.BoxGeometry(w, h, dd), mat(c, { roughness: 0.6, metalness: 0.15 })); o.position.set(x, y, z); o.userData.k = k; drone.add(o); return o; };
  const AV = { fc: [0.055, bodyY + 0.008, 0], pdb: [-0.058, bodyY + 0.006, 0], comp: [0, bodyY + 0.010, 0.07], lte: [0, bodyY + 0.0095, -0.062], rid: [-0.058, bodyY + 0.008, 0.055] };
  av(0.036, 0.008, 0.036, ...AV.fc, 0x1f5a45, "fc"); av(0.046, 0.006, 0.036, ...AV.pdb, 0x2c3e6b, "pdb"); av(0.065, 0.012, 0.056, ...AV.comp, 0x2f7a3a, "comp"); av(0.088, 0.011, 0.028, ...AV.lte, 0xd9dde2, "lte"); av(0.025, 0.008, 0.020, ...AV.rid, 0x6b4fa0, "rid");
  const mastH = 0.11, mast = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, mastH, 10), mat(0x5fb894, { roughness: 0.7, metalness: 0 })); mast.position.set(0, bodyY + 0.047 + mastH / 2, 0.085); mast.userData.k = "mast"; drone.add(mast);
  const gps = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.012, 24), mat(0x1d2126, { roughness: 0.5 })); gps.position.set(0, bodyY + 0.047 + mastH + 0.006, 0.085); gps.userData.k = "gps"; drone.add(gps);
  const escs = [];
  const ad = mm(g.arm_diameter_mm) / 2, pr = mm(g.prop_diameter_mm) / 2, props = [];
  g.motor_positions_m.forEach(([x, y], i) => { const z = -y, len = Math.hypot(x, z), mid = new T.Vector3(x / 2, armY, z / 2);
    const arm = new T.Mesh(new T.CylinderGeometry(ad, ad, len, 12), carbon); arm.position.copy(mid); arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, 0, z).normalize()); drone.add(arm);
    { const ux = x / len, uz = z / len, rE = Math.abs(ux) < 0.3 ? mm(gearOf(g).track) / 2 + 0.065 : plate + 0.04, escM = new T.Mesh(new T.BoxGeometry(0.06, 0.012, 0.026), mat(0x26292e, { roughness: 0.6 })); /* su: ESC on top of each arm, outside the plates and the gear tabs */
      escM.position.set(ux * rE, armY + ad + 0.0061, uz * rE); escM.rotation.y = Math.atan2(-uz, ux); escM.userData.k = "esc"; drone.add(escM); escs.push(escM); }
    const mh = mm(g.motor_height_mm), mo = new T.Mesh(new T.CylinderGeometry(0.028, 0.03, mh, 20), motorM); mo.position.set(x, armY + ad + mh / 2, z); drone.add(mo);
    const cap = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.012, 12), accent); cap.position.set(x, armY + ad + mh + 0.006, z); drone.add(cap);
    const pg = new T.Group(); pg.position.set(x, armY + ad + mh + 0.014, z);
    const blade = new T.Mesh(new T.BoxGeometry(pr * 2, 0.004, 0.032), propM); pg.add(blade); pg.rotation.y = i * 0.9; drone.add(pg); props.push({ pg, dir: i % 2 ? 1 : -1 });
    const disc = new T.Mesh(new T.CircleGeometry(pr, 40), new T.MeshBasicMaterial({ color: 0x8fd4b4, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.set(x, armY + ad + mh + 0.014, z); drone.add(disc);
    const rim = new T.Mesh(new T.RingGeometry(pr - 0.003, pr, 48), new T.MeshBasicMaterial({ color: 0x8fd4b4, transparent: true, opacity: 0.35, side: T.DoubleSide })); rim.rotation.x = -Math.PI / 2; rim.position.copy(disc.position); drone.add(rim); });
  const bx = g.box_mm.map(mm), box = new T.Mesh(new T.BoxGeometry(bx[0], bx[2], bx[1]), boxM); box.position.y = BF ? bodyY - 0.365 + bx[2] / 2 : bodyY - 0.03 - bx[2] / 2; box.userData.k = "box"; boxG.add(box);
  if (BF) { const lat = mat(0xf0a63a, { roughness: 0.6, metalness: 0 }), stl = mat(0xb9c0c8, { metalness: 0.7, roughness: 0.3 }), top = box.position.y + bx[2] / 2;
    const lb = new T.Mesh(new T.BoxGeometry(0.03, 0.008, 0.254), mat(0x15171a)); lb.position.y = top + 0.004; lb.userData.k = "release"; boxG.add(lb);
    [-1, 1].forEach(k => { const e = new T.Mesh(new T.BoxGeometry(0.008, 0.03, 0.024), stl); e.position.set(0, top + 0.023, k * 0.115); e.userData.k = "release"; boxG.add(e);
      const po = new T.Mesh(new T.BoxGeometry(0.024, 0.07, 0.024), lat); po.position.set(0, bodyY - 0.035, k * 0.115); po.userData.k = "release"; drone.add(po);
      [-1, 1].forEach(j => { const c = new T.Mesh(new T.BoxGeometry(0.007, 0.032, 0.024), lat); c.position.set(j * 0.0085, bodyY - 0.086, k * 0.115); c.userData.k = "release"; drone.add(c); }); }); }
  const edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(bx[0], bx[2], bx[1])), new T.LineBasicMaterial({ color: 0x8fd4b4, transparent: true, opacity: 0.6 })); edges.position.copy(box.position); boxG.add(edges);
  if (DH) { /* servo release + bracket + PETG skid guides stay on the drone; PP straps, buckles and cable-tie loop are on the box (boxG). See deliveryHw */
    const pp = mat(0x15171a, { roughness: 0.75, metalness: 0 }), bkM = mat(0x2a2d33, { roughness: 0.6, metalness: 0 }), tieM = mat(0xeef0f2, { roughness: 0.55, metalness: 0 }), alu = mat(0xb9c0c8, { metalness: 0.7, roughness: 0.3 }), servo = mat(0x1f2329, { roughness: 0.6 }), petg = mat(0x5fb894, { roughness: 0.7, metalness: 0 });
    const put = (w, h, dd, x, y, z, m, k) => { const o = new T.Mesh(new T.BoxGeometry(mm(w), mm(h), mm(dd)), m); o.position.set(mm(x), mm(y), mm(z)); o.userData.k = k; (/^(loop|strap|buckle|tie)/.test(k) ? boxG : drone).add(o); return o; };
    const R = DH.rel, cw = (R.w - R.slot) / 2;
    put(R.l, R.h - R.cheek, R.w, 0, R.y0 + R.cheek + (R.h - R.cheek) / 2, 0, servo, "release");                        // servo + housing
    [-1, 1].forEach(k => put(R.l, R.cheek, cw, 0, R.y0 + R.cheek / 2, k * (R.slot / 2 + cw / 2), alu, "release"));      // slot cheeks
    const pin = new T.Mesh(new T.CylinderGeometry(mm(DH.pinR), mm(DH.pinR), mm(R.w), 12), alu); pin.rotation.x = Math.PI / 2; pin.position.set(0, mm(DH.pinY), 0); pin.userData.k = "release"; drone.add(pin); pinM = pin;
    const so = DH.so, st = DH.st, lid = DH.lid, bot = DH.bot, hl = DH.hl, hw = DH.hw, sw = DH.sw, yTop = lid + so + 2 * st;
    // release bracket: aluminium angle either side of the release (z), flange on the bottom plate, upright bolted to the servo housing
    [-1, 1].forEach(k => { const B = DH.brk, hz = DH.hole[1] / 2;
      put(R.l, B.t, hz + B.fl - R.w / 2, 0, B.y0 + B.t / 2, k * (R.w / 2 + (hz + B.fl - R.w / 2) / 2), alu, "bracket");
      put(R.l, R.y0 + R.h - B.y0 - B.t, B.t, 0, (B.y0 + B.t + R.y0 + R.h) / 2, k * (R.w / 2 + B.t / 2), alu, "bracket"); });
    // cable-tie loop: flat 7.6 mm tie, two legs from the strap crossing on the lid up to the pin, half-round over the pin, locking head on the lid
    const loop = new T.Mesh(new T.TorusGeometry(mm(DH.loopR), mm(DH.loopT), 8, 24, Math.PI), tieM); loop.scale.z = DH.loopW / (2 * DH.loopT); loop.position.set(0, mm(DH.pinY), 0); loop.userData.k = "loop"; boxG.add(loop);
    [-1, 1].forEach(k => put(DH.loopT * 2, DH.pinY - yTop, DH.loopW, k * DH.loopR, (yTop + DH.pinY) / 2, 0, tieM, "loop"));
    { const th = DH.tieHead; put(th.l, th.h, th.w, DH.loopR + DH.loopT + th.l / 2, yTop + th.h / 2, 0, tieM, "tie"); }
    // strap A along x (inner layer): under the box, up the 30 cm ends, over the lid
    const xA = hl + so + st / 2;
    put(2 * (hl + so + st), st, sw, 0, bot - so - st / 2, 0, pp, "strap");
    put(2 * (hl + so + st), st, sw, 0, lid + so + st / 2, 0, pp, "strap");
    [-1, 1].forEach(k => put(st, lid - bot + 2 * so + 2 * st, sw, k * xA, (lid + bot) / 2, 0, pp, "strap"));
    // strap B along z (outer layer): crosses under strap A below the box and over it on the lid
    const zB = hw + so + st / 2;
    put(sw, st, 2 * (hw + so + st), 0, bot - so - 1.5 * st, 0, pp, "strap2");
    put(sw, st, 2 * (hw + so + st), 0, lid + so + 1.5 * st, 0, pp, "strap2");
    [-1, 1].forEach(k => put(sw, lid - bot + 2 * so + 4 * st, st, 0, (lid + bot) / 2, k * zB, pp, "strap2"));
    // buckles: strap A on the +x end, strap B on the +z side (hand-tensioned, plastic)
    const bk = DH.buckle;
    put(bk.t, bk.l, bk.w, hl + so + st + bk.t / 2, (lid + bot) / 2, 0, bkM, "buckle");
    put(bk.w, bk.l, bk.t, 0, (lid + bot) / 2, hw + so + st + bk.t / 2, bkM, "buckle");
    // PETG guides: saddle on top of the skid, arm inward, fin 5 mm outside the box side; open below, so the skids lift clear
    const Gd = DH.guide, tzm = G.track / 2, top = G.sd;
    Gd.xs.forEach(x => [-1, 1].forEach(k => {
      put(Gd.w, Gd.clipT, Gd.clipW, x, top + Gd.clipT / 2, k * tzm, petg, "guide");
      const a0 = Gd.zIn + Gd.t, a1 = tzm - Gd.clipW / 2; put(Gd.w, Gd.clipT, a1 - a0, x, top + Gd.clipT / 2, k * (a0 + a1) / 2, petg, "guide");
      put(Gd.w, Gd.y1 - top, Gd.t, x, (Gd.y1 + top) / 2, k * (Gd.zIn + Gd.t / 2), petg, "guide"); }));
  }
  const tz = mm(G.track) / 2, sr = mm(G.sd) / 2, dr = mm(G.dt) / 2, sl = mm(G.skid); let tabL = 0;
  [-1, 1].forEach(k => { const z = k * tz;
    const tl = tz - plate * 0.8 + 0.03; tabL = tl; const tab = new T.Mesh(new T.BoxGeometry(0.07, 0.049, tl), carbon); tab.position.set(0, bodyY + 0.0225, k * (plate * 0.8 + tl / 2)); tab.userData.k = "tab"; drone.add(tab);
    const dt = new T.Mesh(new T.CylinderGeometry(dr, dr, bodyY + 0.05 - sr, 14), gearM); dt.position.set(0, (bodyY + 0.05 + sr) / 2, z); dt.userData.k = "gear"; drone.add(dt);
    const tee = new T.Mesh(new T.BoxGeometry(0.045, 0.03, 0.032), motorM); tee.position.set(0, sr * 2 + 0.006, z); tee.userData.k = "gear"; drone.add(tee);
    const skid = new T.Mesh(new T.CylinderGeometry(sr, sr, sl, 12), gearM); skid.rotation.z = Math.PI / 2; skid.position.set(0, sr, z); skid.userData.k = "gear"; drone.add(skid); });
  const grid = new T.GridHelper(2, 20, 0x2a3038, 0x1b1f25); sc.add(grid); if (BF) grid.position.y = gh - 0.365;   /* box-first: the ground is under the box, legs 235 mm up */
  const span = d.specs.footprint_m[0], dim = new T.Group(), lm = new T.LineBasicMaterial({ color: 0x9aa1ab });
  const zf = mm(g.motor_positions_m.reduce((m, p) => Math.max(m, Math.abs(p[1])), 0) * 1000) + pr + 0.08;
  dim.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-span / 2, 0.002, zf), new T.Vector3(span / 2, 0.002, zf)]), lm)); if (!mini) sc.add(dim);
  /* r8: frame the whole drone (props, gear, box) from its bounding sphere, so small and large designs fit the window the same way */
  const bs = new T.Box3().setFromObject(drone).getBoundingSphere(new T.Sphere());
  const fitR = () => { const vf = 35 * Math.PI / 360, hf = Math.atan(Math.tan(vf) * Math.max(0.5, W() / Math.max(1, H()))); return bs.radius / Math.sin(Math.min(vf, hf)) * (mini ? 0.9 : 0.78); };
  const target = bs.center.clone(); let th = 0.8, ph = 1.05, r = fitR(), auto = !opt.still;
  const place = () => { cam.position.set(target.x + r * Math.sin(ph) * Math.cos(th), target.y + r * Math.cos(ph), target.z + r * Math.sin(ph) * Math.sin(th)); cam.lookAt(target); };
  let drag = null; const pts = new Map();
  const el = ren.domElement;
  if (!mini) {
  el.addEventListener("pointerdown", e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; host.style.cursor = "grabbing"; });
  el.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], dNow = Math.hypot(a[0] - b[0], a[1] - b[1]), o = [...pts.entries()].find(([k]) => k !== e.pointerId)[1], dPrev = Math.hypot(prev[0] - o[0], prev[1] - o[1]); r = Math.min(6, Math.max(0.6, r * dPrev / Math.max(1, dNow))); }
    else { th += (e.clientX - prev[0]) * 0.008; ph = Math.min(1.5, Math.max(0.15, ph - (e.clientY - prev[1]) * 0.008)); } place(); });
  const up = e => { pts.delete(e.pointerId); if (!pts.size) host.style.cursor = "grab"; };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", e => { e.preventDefault(); r = Math.min(6, Math.max(0.6, r * (e.deltaY > 0 ? 1.08 : 0.92))); place(); }, { passive: false });
  $("v3Rot").onclick = () => { auto = !auto; $("v3Rot").textContent = "Auto-rotate: " + (auto ? "on" : "off"); $("v3Rot").setAttribute("aria-pressed", auto); };
  $("v3Reset").onclick = () => { th = 0.8; ph = 1.05; r = fitR(); place(); };
  }

  /* su (8 Dec 2026): 'Show parts' labels and the 'Drop & pick-up' animation - main viewer only (the hero minis stay plain previews) */
  let animOn = false, tick = null, labTick = null, endAnim = () => {};
  if (!mini) {
    const bomName = (re, fb) => { const b = (d.bom || []).find(x => re.test(x.part)); return b ? [/^Companion/.test(b.part) ? "Companion computer" : b.part.replace(/\s*\(.*$/, ""), b.part + ": " + b.name] : [fb, fb]; };
    const MP = g.motor_positions_m.map(([x, y]) => [x, -y]), mp = i => MP[i % MP.length];
    const LB = [];
    const lab = (re, fb, par, x, y, z, nm) => { const [n, t] = re ? bomName(re, fb) : [fb, fb]; LB.push({ n: nm || n, t, par, p: new T.Vector3(x, y, z) }); };
    { const [x, z] = mp(1); lab(/^Arms/, "Arms", drone, x * 0.55, armY + ad, z * 0.55); }
    { const [x, z] = mp(0); lab(/^Motors/, "Motors", drone, x, armY + ad + mm(g.motor_height_mm) * 0.6, z); }
    { const [x, z] = mp(2), l = Math.hypot(x, z); lab(/^Propellers/, "Propellers", drone, x + x / l * pr * 0.7, armY + ad + mm(g.motor_height_mm) + 0.014, z + z / l * pr * 0.7); }
    if (escs.length) { const e = escs[Math.min(3, escs.length - 1)]; lab(/^ESCs/, "ESCs", drone, e.position.x, e.position.y + 0.006, e.position.z); }
    lab(/^Centre plates/, "Centre plates", drone, -0.115, bodyY + 0.047, -0.03);
    lab(/^Flight controller/, "Flight controller", drone, AV.fc[0], AV.fc[1] + 0.004, AV.fc[2]);
    lab(/^Power distribution/, "Power distribution & wiring", drone, AV.pdb[0], AV.pdb[1] + 0.003, AV.pdb[2]);
    lab(/^Companion/, "Companion computer", drone, AV.comp[0], AV.comp[1] + 0.006, AV.comp[2]);
    lab(/^LTE/, "LTE modem", drone, AV.lte[0] + 0.03, AV.lte[1] + 0.005, AV.lte[2]);
    lab(/^Remote ID/, "Remote ID", drone, AV.rid[0], AV.rid[1] + 0.004, AV.rid[2]);
    lab(/^GNSS/, "GNSS", drone, 0, bodyY + 0.047 + mastH + 0.012, 0.085 + 0.02);
    lab(null, "3D prints (GPS mast)", drone, 0, bodyY + 0.047 + mastH * 0.45, 0.09);
    lab(/^Battery pack/, "Battery pack", drone, bc[0] * 0.3, bodyY + 0.05 + bc[2], -bc[1] / 4);
    lab(/battery tray|Battery swap cassette/i, "Battery tray", drone, -bc[0] / 2 - 0.004, bodyY + 0.0485, 0.03);
    lab(/^Landing gear tabs/, "Landing gear tabs", drone, 0.035, bodyY + 0.0225, -(plate * 0.8 + tabL * 0.6));
    lab(null, "Landing gear downtubes (arm tube)", drone, 0, (bodyY + 0.05 + sr) * 0.55, tz);
    lab(/^Landing gear tees/, "Landing gear tees", drone, 0.0225, sr * 2 + 0.006, -tz);
    lab(/^Landing gear skids|^Landing gear$/, "Landing gear skids", drone, -sl * 0.42, sr * 2, tz);
    if (DH) {
      /* drop2: names match the BOM lines (tooltip = BOM line); straps, buckles and loop sit on the box, the rest stays on the drone */
      lab(/box release/i, "Box release", drone, mm(DH.rel.l / 2), mm(DH.rel.y0 + DH.rel.h * 0.4), mm(DH.rel.w / 4), "Box release");
      lab(/release bracket/i, "Release bracket", drone, 0, mm(DH.brk.y0 + DH.brk.t), -mm(DH.hole[1] / 2 + DH.brk.fl * 0.6), "Release bracket");
      lab(/strapping kit/i, "Box straps (PP, on box)", boxG, mm(DH.hl + DH.so + DH.st), mm(DH.bot + (DH.lid - DH.bot) * 0.25), 0, "Box straps (PP, on box)");
      lab(/strapping kit/i, "Cable-tie loop", boxG, mm(DH.loopR + DH.loopT + DH.tieHead.l), mm(DH.lid + DH.so + 2 * DH.st + DH.tieHead.h), 0, "Cable-tie loop");
      lab(/box guides/i, "Box guides (PETG)", drone, mm(DH.guide.xs[1]), mm(DH.guide.y1), -mm(DH.guide.zIn + DH.guide.t), "Box guides (PETG)");
    }
    lab(/Insulated box/, "Payload box 40 × 30 × 25 cm", boxG, -bx[0] * 0.3, box.position.y + bx[2] / 2, bx[1] / 2);
    const LH = $("v3Labs"), NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); LH.appendChild(svg);
    LB.forEach(it => { it.el = document.createElement("div"); it.el.className = "v3lab"; it.el.textContent = it.n; it.el.title = it.t; LH.appendChild(it.el);
      it.ln = document.createElementNS(NS, "line"); it.ln.setAttribute("stroke", "rgba(143,212,180,.6)"); it.ln.setAttribute("stroke-width", "1"); svg.appendChild(it.ln);
      it.dot = document.createElementNS(NS, "circle"); it.dot.setAttribute("r", "2.6"); it.dot.setAttribute("fill", "#8fd4b4"); svg.appendChild(it.dot); });
    let labOn = false, fr = 0; const rc = new T.Raycaster(), occ = [];
    drone.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) occ.push(o); });
    const v = new T.Vector3(), cv = new T.Vector3();
    labTick = () => {
      if (!labOn) return; const w = W(), h = H(); if (!w || !h) return; fr++;
      cv.copy(target).project(cam); const c0 = [(cv.x + 1) / 2 * w, (1 - cv.y) / 2 * h];
      LB.forEach(it => { it.par.localToWorld(v.copy(it.p)); const wp = v.clone(); v.project(cam); it.ax = (v.x + 1) / 2 * w; it.ay = (1 - v.y) / 2 * h; it.vis = v.z < 1 && it.ax > -30 && it.ax < w + 30 && it.ay > -30 && it.ay < h + 30;
        if (fr % 8 === 1) { const dir = wp.clone().sub(cam.position), dist = dir.length(); rc.set(cam.position, dir.normalize()); rc.far = Math.max(0.01, dist - 0.03); it.hid = rc.intersectObjects(occ, false).length > 0; } });
      const placed = [];
      LB.filter(it => it.vis).sort((a, b) => a.ay - b.ay).forEach(it => {
        if (!it.w) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }
        let dx = it.ax - c0[0], dy = it.ay - c0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        let x = it.ax + dx * 22 + (dx >= 0 ? 6 : -6 - it.w), y = it.ay + dy * 16 - it.h / 2;
        x = Math.max(2, Math.min(w - it.w - 2, x)); y = Math.max(2, Math.min(h - it.h - 2, y));
        for (let k = 0; k < 14; k++) { const hit = placed.find(p => x < p.x + p.w + 4 && x + it.w + 4 > p.x && y < p.y + p.h + 2 && y + it.h + 2 > p.y); if (!hit) break;
          y = (dy >= 0 || hit.y + hit.h + it.h + 4 < h) ? hit.y + hit.h + 3 : hit.y - it.h - 3; if (y + it.h > h - 2) { y = Math.max(2, hit.y - it.h - 3); x += dx >= 0 ? 12 : -12; } }
        placed.push({ x, y, w: it.w, h: it.h }); it.cx = x; it.cy = y; });
      LB.forEach(it => { const on = it.vis; it.el.style.display = on ? "" : "none"; it.ln.style.display = it.dot.style.display = on ? "" : "none"; if (!on) return;
        it.el.style.transform = `translate(${it.cx.toFixed(1)}px,${it.cy.toFixed(1)}px)`; it.el.classList.toggle("dim", !!it.hid);
        const ex = Math.max(it.cx, Math.min(it.cx + it.w, it.ax)), ey = Math.max(it.cy, Math.min(it.cy + it.h, it.ay));
        it.ln.setAttribute("x1", it.ax.toFixed(1)); it.ln.setAttribute("y1", it.ay.toFixed(1)); it.ln.setAttribute("x2", ex.toFixed(1)); it.ln.setAttribute("y2", ey.toFixed(1));
        it.dot.setAttribute("cx", it.ax.toFixed(1)); it.dot.setAttribute("cy", it.ay.toFixed(1)); it.ln.style.opacity = it.dot.style.opacity = it.hid ? ".45" : "1"; });
    };
    const bl = $("v3Lab"); bl.hidden = false;
    bl.onclick = () => { labOn = !labOn; LH.hidden = !labOn; bl.textContent = labOn ? "Hide parts" : "Show parts"; bl.setAttribute("aria-pressed", labOn); if (labOn) { LB.forEach(it => { it.w = 0; }); fr = 0; labTick(); } };
    /* drop & pick-up: the box (with straps and loop) is boxG; while it sits on the ground boxG is offset against the drone's motion */
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drop = BF ? 0 : DH ? mm(DH.bot - DH.so - 2 * DH.st) : mm(G.clr), UP = 0.6, AW = [1.3, 0.9], pinOut = DH ? mm(DH.rel.w / 2 + DH.rel.slot / 2 + 2) : 0, pinZ0 = pinM ? pinM.position.z : 0;
    const io = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, ein = t => t * t, eout = t => 1 - (1 - t) * (1 - t);
    const S = { x: 0, y: 0, att: true, rel: 0, pin: 0 };
    const apply = () => { drone.position.set(S.x, S.y, 0); if (S.att) boxG.position.set(0, S.rel, 0); else boxG.position.set(-S.x, -drop - S.y, 0); if (pinM) pinM.position.z = pinZ0 + S.pin * pinOut; };
    const v1 = !DH && !BF;
    const clr = Math.round(G.clr);
    const STEPS = [["Landing", 1.6, t => { S.att = true; S.rel = 0; S.pin = 0; S.x = 0; S.y = UP * (1 - eout(t)); }],
      ["Release opens", 1.0, t => { S.y = 0; S.pin = io(t); }, v1 ? "V1 release still to be designed" : BF ? "the box touched down first; the servo pulls both spring bolts out of the lid eyes" : "PX4 gripper: the servo pulls the pin out of the tie loop"],
      [v1 ? "Box set down" : BF ? "Box free" : "Only the box drops", 0.9, t => { S.rel = -drop * ein(t); }, v1 ? "the last " + clr + " mm" : BF ? "already on the ground, lid bar and eyes stay on the box" : "the last " + clr + " mm, with its own straps and cable-tie loop"],
      ["Take off", 1.9, t => { S.att = false; S.x = AW[0] * ein(t); S.y = AW[1] * io(t); }, v1 ? "without the box" : BF ? "without the box; posts, bolts and servo stay on the drone" : "without the box; release, bracket and guides stay on the drone"],
      ["Pick-up: land over the box", 2.0, t => { S.att = false; S.x = AW[0] * (1 - io(t)); S.y = AW[1] * (1 - io(t)); }, v1 ? "" : "pin still open, the box between the guides"],
      [v1 ? "Box re-engages" : "Loop hooked onto the pin by hand (POC)", 1.3, t => { S.x = 0; S.y = 0; S.att = true; S.rel = -drop * (1 - io(t)); }, v1 ? "V1 box mount still to be designed" : "someone lifts the box and hangs the tie loop in the release slot"],
      ["Pin closes", 0.8, t => { S.pin = 1 - io(t); }, v1 ? "" : "gripper close from QGroundControl"],
      ["Take off with the box", 1.6, t => { S.y = UP * io(t); }],
      ["Back to the normal view", 0.8, t => { S.y = UP * (1 - io(t)); }]];
    const cap = $("v3Cap"), ba = $("v3Anim"); ba.hidden = false;
    let t0 = 0, si = -1, autoWas = true;
    const showCap = i => { const st = STEPS[i]; cap.hidden = false; cap.innerHTML = `${i + 1}/${STEPS.length} · ${esc(st[0])}${st[3] ? `<small>${esc(st[3])}</small>` : ""}`; };
    endAnim = () => { if (!animOn) return; animOn = false; tick = null; S.x = S.y = S.rel = S.pin = 0; S.att = true; apply(); auto = autoWas; cap.hidden = true; ba.textContent = "Drop & pick-up"; ba.setAttribute("aria-pressed", "false"); };
    tick = null;
    const run = now => { const el = (now - t0) / 1000; let acc = 0;
      for (let i = 0; i < STEPS.length; i++) { const dur = reduce ? 1.8 : STEPS[i][1]; if (el < acc + dur) { if (i !== si) { if (si >= 0) STEPS[si][2](1); si = i; showCap(i); } STEPS[i][2](reduce ? 1 : (el - acc) / dur); apply(); return; } acc += dur; }
      STEPS[STEPS.length - 1][2](1); endAnim(); };
    ba.onclick = () => { if (animOn) { endAnim(); return; } animOn = true; autoWas = auto; auto = false; si = -1; t0 = performance.now(); tick = run; ba.textContent = "Stop"; ba.setAttribute("aria-pressed", "true"); };
  }
  const onR = () => { if (!W() || !H()) return; cam.aspect = W() / Math.max(1, H()); cam.updateProjectionMatrix(); ren.setSize(W(), H()); ren.render(sc, cam); }; window.addEventListener("resize", onR);
  /* r9: keep the canvas matched to its box (layout shifts, late fonts, tab switches), and recover a lost WebGL context */
  let ro = null; if (window.ResizeObserver) { let lw = 0, lh = 0; ro = new ResizeObserver(() => { const w = W(), h = H(); if (w && h && (w !== lw || h !== lh)) { lw = w; lh = h; onR(); } }); ro.observe(host); }
  el.addEventListener("webglcontextlost", e => { e.preventDefault(); }, false);
  el.addEventListener("webglcontextrestored", () => { onR(); }, false);
  place(); let alive = true, running = false;
  const active = opt.active || (() => true);
  const loop = () => { if (!alive || !active()) { running = false; return; } running = true;
    if (tick) tick(performance.now()); if (auto && !pts.size) { th += 0.004; place(); } if (!opt.still) props.forEach(p => { p.pg.rotation.y += 0.35 * p.dir; }); ren.render(sc, cam); if (labTick) labTick();
    if (opt.still) { running = false; return; } requestAnimationFrame(loop); };
  ren.render(sc, cam); loop();
  const stop = () => { endAnim(); alive = false; window.removeEventListener("resize", onR); if (ro) ro.disconnect(); ren.dispose(); };
  stop.resume = () => { if (alive && !running) loop(); };
  return stop;
}

/* ================= OVERVIEW + GOALS + TOUR ================= */
GOALS.length = 0;
GOALS.push(
  { n: "01", t: "Market analysis & commercial opportunity", s: "Catalogue deliverable products (weight, size, value, demand), decide which fit drone delivery, size TAM / SAM / SOM in subscriptions and name the most attractive segments.", items: [["Catalogue of deliverable products", "done", "market", "m2-cat"], ["Categorisation by industry and product type", "done", "market", "m2-fit"], ["Weight per product", "done", "market", "m2-fit", "9% measured, rest reference weights"], ["Dimensions per product", "done", "market", "m2-cat"], ["Average commercial value per product", "done", "market", "m2-cat"], ["Delivery frequency and demand", "partial", "market", "m2-fit", "modelled from household buying, not sales"], ["Drone-compatible products", "done", "market", "m2-fit"], ["TAM, SAM and SOM", "done", "market", "m2-size"], ["Most attractive customer segments", "done", "market", "m2-payback"], ["Realistically serviceable market", "done", "market", "m2-size"]] },
  { n: "02", t: "Product definition & technical requirements", s: "Translate the market findings into a measurable product definition, specification and the hard POC budget engineering designs against.", items: [["Product definition", "done", "requirements", "r-def"], ["Intended application", "done", "requirements", "r-def"], ["Target customers (subscribers)", "done", "requirements", "r-def"], ["Payload capacity", "done", "requirements", "r-spec"], ["Cargo dimensions", "done", "requirements", "r-spec"], ["Flight range", "done", "requirements", "r-calc"], ["Flight endurance", "done", "requirements", "r-spec"], ["Cruise and maximum speed", "done", "requirements", "r-spec"], ["Cargo compatibility", "done", "market", "m2-fit"], ["Operational capabilities", "done", "requirements", "r-trace"], ["Hard €2,500 budget and price basis", "done", "requirements", "r2-budget"], ["Technical specification sheet", "done", "requirements", "r-spec"]] },
  { n: "03", t: "Concept generation & selection", s: "Generate configurations with real component prices, screen them against all requirements and the hard budget, and rank a robust shortlist.", items: [["Design cases: off-the-shelf vs partly manufactured", "done", "concepts", "c2-cases"], ["Real-price, itemised concept costing", "done", "concepts", "c2-short"], ["Requirement and route sensitivity with real prices", "done", "sensitivity", "s3-rerun"], ["Full rerun after the parachute rule was removed", "done", "concepts", "c3-rerun", n0((D.rerun || {}).n_concepts || 0) + " concepts"], ["Concept within €2,500 meeting the POC requirements", "done", "poc", "p2-cards", "Santanero Uno (P1) · ≥ 25 min, ≥ 5 km at 2.0 kg"], ["Team's X650 evaluated", "done", "concepts", "c2-x650"], ["Earlier 931-concept screen", "done", "concepts", "c-old"]] },
  { n: "04", t: "Proof of concept definition", s: "Define the buildable POC drone under €2,500 landed (Santanero Uno, P1) and a second option (P2): parts with shop links, 3D models, cost, performance, coverage and validation.", items: [["POC (Santanero Uno, P1) and second option (P2) with justification", "done", "poc", "su-why-fold"], ["Why only the two big quads qualify", "done", "poc", "p2-paths"], ["Parts lists with shop links and ordering guides", "done", "poc", "p2-cards"], ["3D models", "done", "poc", "p2-cards"], ["Landed cost against the cap", "done", "poc", "p2-cost"], ["Coverage on Aruba", "done", "poc", "p-map"], ["Battery swap concept", "done", "poc", "p-swap"], ["Validation and permit plan", "partial", "poc", "p-next", "tests not yet run"], ["Open items: forwarder quote, stock, thrust data, duty lines, DCA stance", "open", "poc", "p-next"], ["Autonomous and semi-autonomous POC variants (cost, flight time, development time)", "done", "alternatives", "alt-variants"]] },
  { n: "05", t: "V1 production drone", s: "Select the V1 drone within €5,000 and 1.4 m for maximum range and flight time at 2.0–2.25 kg, with dock and subscription.", items: [["V1 top 3 (Tattu semi-solid hexacopters)", "done", "v1", "v1-cards"], ["POC → V1 comparison", "done", "v1", "v1-compare"], ["Drone + dock subscription", "done", "v1", "v1-econ"], ["Dock with swappable batteries", "open", "v1", "v1-next"], ["Air corridors", "open", "v1", "v1-next"], ["Energy cost and flight-day model", "open", "v1", "v1-next"]] });
function renderOverview2() {
  const P1 = BY.get(D.poc_best), V = D.v1_top3, s = sizing("poc"), y3 = s.yrs[2], o = MK2.fit.overall;
  const P2s = BY.get(D.poc_second || "P2") || P1;
  $("ovAnswer").innerHTML = `Drones can carry <b>${f1(o["purch_fit_2.5"])}%</b> of what island households buy. The POC, <b>${esc(NM(P1))}</b>, a ${(+P1.specs.footprint_m[0]).toFixed(2)} m quadcopter with ${esc(P1.specs.battery.replace(/ \(.*$/, "").replace("2x ", "two "))} packs, flies <b>${f1(P1.specs.endurance_design_min)} min</b> with 2.0 kg (${f1(P1.specs.delivery_radius_design_km)} km radius) and costs <b>${eur(P1.cost.landed_strict)}</b> landed on Aruba: built and test-flown in the Netherlands, shipped without battery, the battery flown in from the US through a Miami forwarder. ${esc(P2s.id)} (${P2s.geometry.prop_diameter_in}″, ${f1(P2s.specs.endurance_design_min)} min) is the second option at ${eur(P2s.cost.landed_strict)}, ${P2s.cost.landed_strict <= 2500 ? "also under the cap" : "over the cap until the forwarder quote is in"}${D.su ? `; it takes over if the battery forwarder quotes above ~€${D.su.quote_max[D.poc_best]}` : ""}. Businesses subscribe for ${eur(q.suP)} up front and ${eur(q.feP)}/month, below a scooter and courier; V1 drones cost ${eur(Math.min(...V.map(d => d.cost.landed_strict)))}–${eur(Math.max(...V.map(d => d.cost.landed_strict))).slice(1)}.`;
  $("ovKpis").innerHTML = [[f1(o["purch_fit_2.5"]) + "%", "of purchases fit the drone"], [n0(MKT.sam_n), "SAM · businesses that could subscribe"], [eurM(s.sam.rec), "SAM · subscriptions / yr"], [eurM(y3.rec + y3.st), "SOM · year 3 revenue"], [eur(q.feP) + "/mo", "POC subscription (+" + eur(q.suP) + " startup)"], [eur(P1.cost.landed_strict), "POC drone (" + NMS(P1) + "), landed"], [eur(Math.min(...V.map(d => d.cost.landed_strict))).replace("€", "€"), "cheapest V1 drone"]]
    .map(([b, t], i) => `<div class="kpi${i === 5 ? " accent" : ""}"><b>${b}</b><span>${t}</span></div>`).join("");
  const steps = [["00", "Overview", "overview", "The chain from data to V1.", "5 SMART goals"], ["01", "Market", "market", "Products, fit, subscriptions, segments.", f1(o["purch_fit_2.5"]) + "% fit"], ["02", "Requirements", "requirements", "Spec sheet, hard €2,500 budget, traces.", "25 + budget"], ["03", "Concepts", "concepts", "Full rerun with real parts, no parachute rule.", n0(RR.n_concepts || 0) + " concepts"], ["04", "Sensitivity", "sensitivity", "Routes L1–L4, box, redundancy, parachute.", "4 routes"], ["05", "POC", "poc", NMS(P1) + " (POC) + " + (D.poc_second || "P2") + " with 3D, parts and ordering guides.", eur(P1.cost.landed_strict)], ["06", "Alternatives", "alternatives", "Autonomous and semi-autonomous POC variants.", "7 variants"], ["07", "V1", "v1", "Production drone, dock, subscription.", eur(Math.min(...V.map(d => d.cost.landed_strict))) + "+"]];
  $("flow").innerHTML = steps.map(st => `<button type="button" data-goto="${st[2]}"><span class="n">${st[0]}</span><h3>${st[1]}</h3><p>${st[3]}</p><span class="out">→ ${st[4]}</span></button>`).join("");
  $("goalCards").innerHTML = GOALS.map(G => { const done = G.items.filter(x => x[1] === "done").length, part = G.items.filter(x => x[1] === "partial").length;
    return `<div class="card goal"><div class="top"><div><span class="label">SMART goal ${G.n}</span><h3 style="margin-top:4px">${G.t}</h3></div><b class="num">${done}/${G.items.length}</b></div><p class="sub">${G.s}</p><div class="prog"><i style="width:${(done + part * 0.5) / G.items.length * 100}%"></i></div>
    <details class="note"><summary>Required results</summary><div><ul class="check">${G.items.map(x => `<li><span class="tag ${x[1] === "done" ? "t-done" : x[1] === "partial" ? "t-part" : "t-open"}">${x[1]}</span><a href="#" data-goto="${x[2]}" data-anchor="${x[3]}">${esc(x[0])}</a>${x[4] ? `<span class="sub">· ${esc(x[4])}</span>` : ""}</li>`).join("")}</ul></div></details></div>`; }).join("");
}
try { renderOverview = function () { renderOverview2(); }; } catch (e) {}
TOUR.length = 0;
TOUR.push(
  { tab: "overview", sel: ".tabs", t: "Eight tabs, one story", p: "Overview → Market → Requirements → Concepts → Sensitivity → POC → Alternatives → V1. Each tab opens with one headline and a few big numbers." },
  { tab: "overview", sel: "#ovKpis", t: "Key numbers first", p: "The intro, the one-line answer and these numbers always stay visible. On other strips, tap 'more numbers' to see the rest." },
  { tab: "overview", sel: "#goalCards", t: "SMART goals", p: "Progress per goal. 'Required results' opens a sheet; each item links to the section that delivers it." },
  { tab: "market", sel: "#m2-fit", t: "What fits the drone", p: "95.2% of island purchases fit the 2.5 kg box. 'Learn more' links open the full explanation in a sheet." },
  { tab: "market", sel: "#m2CtrlBtn", t: "Controls on demand", p: "The subscription price and hardware sliders sit behind this button. Every chart and number updates live." },
  { tab: "requirements", sel: "#r2-budget", t: "The hard €2,500", p: "What the POC's (Santanero Uno) landed cost is spent on, on Aruba by route L2." },
  { tab: "requirements", sel: "#r3-scen-fold", t: "Details behind “+”", p: "Rows with a + hold the deeper analyses: routes, traceability, the calculator, the change log. Nothing was removed." },
  { tab: "concepts", sel: "#c3-rerun", t: "Full rerun", p: "Every concept re-costed on four routes. Long tables show the first rows; 'Show all rows' reveals the rest." },
  { tab: "sensitivity", sel: "#s3-rerun", t: "What moves the price", p: "Minimum budget per route for ≥ 25 min and ≥ 5 km at 2.0 kg, with and without box or redundancy rules." },
  { tab: "poc", sel: "#card-P1", t: "One card per drone", p: "Santanero Uno (P1) is the POC. Price and three key numbers; Specs, 3D and Parts open in a sheet (the 3D sheet labels every part and plays the drop & pick-up). Parts holds the before-you-order checklist; Export downloads the ordering guide & build pack (Word or PDF); Compare puts the options side by side." },
  { tab: "alternatives", sel: "#alt-variants", t: "More autonomy", p: "POC variants that load, drop and charge with fewer hands, with the extra cost, flight time and development weeks of each." },
  { tab: "v1", sel: "#v1-cards", t: "V1 production drones", p: "Same cards for the €5,000 V1 with dock and automatic battery swap. Compare includes the POC." },
  { tab: "overview", sel: "#upBtn", t: "Always the newest version", p: "The site lives on GitHub. Update checks for a newer version and gets it in one click; the version and build date are in the footer." },
  { tab: "overview", sel: "#tourBtn", t: "Replay any time", p: "'Show all details' opens every + row on a tab. Press Esc to close any sheet, and this button to replay the tour." });


/* ================= ROUND 3 (7 Dec 2026, L2 route, P2 = POC) ================= */
const RR = D.rerun || {};
const LNAME = { L1: "L1 · complete drone with battery, DHL DG from NL", L2: "L2 · chosen: drone PostNL, battery US → Miami → Amerijet", L3: "L3 · battery via NL by DHL DG", L4: "L4 · reference: everything shipped straight to Aruba" };
const shortLab = s => String(s || "").split(" · ").slice(0, 3).join(" · ");
function renderReq2() {
  const cb = D.cost_bases, P = BY.get(D.poc_best);
  $("r2Bases").innerHTML = [["L2 · the cap applies", "Chosen route", cb.strict, "t-mint"], ["L3", "Battery via NL", cb.L3, "t-grey"], ["L1", "Complete drone as DG", cb.L1, "t-grey"], ["Cheapest", "Best real source", cb.cheapest, "t-grey"]]
    .map(([t, h, d, c]) => `<div class="card"><span class="tag ${c}">${t}</span><h3 style="margin-top:8px">${h}</h3><p class="sub" style="margin-top:6px">${esc(d || "")}</p></div>`).join("");
  const c = P.cost, b = c.breakdown.strict;
  const parts = [["Drone parts ex VAT", b.drone_goods - b.drone_vat, "var(--accent)", "Parts"], ["Dutch VAT 21%", b.drone_vat, "var(--violet)", "VAT"], ["Shipping to NL + EU import", b.inbound_shipping + b.nl_import_duty + b.nl_import_vat + b.nl_clearance, "#6fb0bd", "To NL"],
    ["Assembly & packing (NL)", b.consumables_packaging, "#a9bb72", "Build"], ["Drone NL → Aruba (PostNL, no battery)", b.outbound_drone, "var(--c5)", "Post"], ["Flight battery (US shop, ex VAT)", b.battery_goods, "#d4a35a", "Batt"],
    ["Battery freight US → Miami → Aruba (DG)", b.battery_freight, "#c98a7a", "DG freight"], ["Aruba duty + taxes + clearance (2 imports)", b.drone_aruba_duty + b.battery_aruba_duty + b.drone_aruba_clearance + b.battery_aruba_clearance, "var(--heavy)", "Duty"]];
  const sc = 880 / 2700; let x = 0, g = "";
  parts.forEach(([l, v, col, sh]) => { const w = v * sc; g += `<rect x="${x}" y="22" width="${w}" height="34" fill="${col}" fill-opacity=".85" data-tip="${l}: ${eur(v)}"/>` + (w > (sh.length + 6) * 6.6 ? svgText(x + 5, 44, `${sh} ${eur(v)}`, { fs: 10.5, fill: "#0c1a14" }) : ""); x += w; });
  g += `<line x1="${2500 * sc}" x2="${2500 * sc}" y1="12" y2="70" stroke="var(--big)" stroke-dasharray="4 3"/>` + svgText(2500 * sc - 4, 86, "€2,500 hard cap", { a: "end", fill: "var(--big)", fs: 11 }) + svgText(Math.min(x + 6, 900), 44, `= ${eur(c.landed_strict)}`, { fill: "var(--ink)", fs: 13, w: 600 });
  $("r2BudgetBar").setAttribute("viewBox", "0 0 1000 96"); $("r2BudgetBar").innerHTML = g;
  $("r2BudgetLegend").innerHTML = parts.map(p => `<span><i style="background:${p[2]}"></i>${esc(p[0])} ${eur(p[1])}</span>`).join("");
  $("r2BudgetNote").textContent = `${NM(P)} lands at ${eur(c.landed_strict)} on route L2, ${capTxt(c.landed_strict, 2500)}. The drone leg costs ${eur(c.drone_via_nl)} and the battery leg ${eur(c.battery_leg)} (pack ${eur(b.battery_goods)} + freight ${eur(b.battery_freight)} + duty and clearance). The battery freight is an estimate of €300 ±80 until the Miami forwarder quotes. First unit incl. the one-off ${eur(c.first_unit_incl_test_pack - c.landed_strict)} NL test pack: ${eur(c.first_unit_incl_test_pack)}. Same drone on L3 ${eur(c.landed_L3)}, on L1 ${eur(c.landed_L1)}, cheapest sources ${eur(c.landed_cheapest)}.`;
  renderRoute(c);
  $("r2Changes").innerHTML = `<div class="req-list">${D.poc_top3.map(d => { const ch = D.requirement_changes[d.id] || [];
    return `<details class="more" id="r2ch-${d.id}"><summary>${esc(NM(d))} · ${esc(d.id === D.poc_best ? "the POC" : "second option")} <span class="hint">· ${ch.length} POC-only change${ch.length > 1 ? "s" : ""}: ${ch.map(c => c.req.split(" ")[0]).join(", ")} · ${eur(d.cost.landed_strict)}</span></summary><div class="in"><div class="scroll"><table><thead><tr><th>Requirement</th><th>Current</th><th>POC value</th><th>Why</th></tr></thead><tbody>${ch.map(c => `<tr><td><b>${esc(c.req)}</b></td><td class="sub">${esc(c.current)}</td><td>${esc(c.proposed)}</td><td class="sub">${esc(c.why)}</td></tr>`).join("")}</tbody></table></div></div></details>`; }).join("")}</div>`;
  renderScen("r3Scen"); renderSupp();
}
function renderRoute(c) {
  const el = $("r2Route"); if (!el) return; const b = c.breakdown.strict, F = RR.forwarder || {}, P = BY.get(D.poc_best);
  const lane = (title, steps) => `<div class="lane"><span class="label">${title}</span><div class="route">${steps.map((s, i) => `<div class="rstep"><span class="step-no">${s[0]}</span><h4>${esc(s[1])}</h4><p class="sub">${esc(s[2])}</p></div>${i < steps.length - 1 ? '<div class="rarrow">→</div>' : ""}`).join("")}</div></div>`;
  el.innerHTML = `<h3>Route L2: two lanes, one drone</h3>` +
    lane("Lane A · the drone (no flight battery)", [["1", "Shops → Netherlands", `EU, UK and US shops ship the parts to the team: ${eur(b.inbound_shipping)} shipping + ${eur(b.nl_import_duty + b.nl_import_vat + b.nl_clearance)} EU import on non-EU orders. Dutch VAT paid, no VAT registration.`],
      ["2", "Assemble + test-fly in NL", `Built and flown in NL with a one-off ~${eur((P.cost.first_unit_incl_test_pack || 0) - P.cost.landed_strict)} test pack that stays in NL. ${eur(b.consumables_packaging)} consumables and carton.`],
      ["3", "PostNL → Aruba", `Drone shipped without battery as a normal parcel: ${eur(b.outbound_drone)}.`],
      ["4", "Aruba customs", `19.84% duty + taxes on goods + freight: ${eur(b.drone_aruba_duty)}, plus ~${eur(b.drone_aruba_clearance)} clearance.`]]) +
    lane("Lane B · the flight battery", [["1", "US shop", `Pack bought ex VAT (${eur(b.battery_goods)}) and sent by ground to Miami (~${eur(F.us_ground_to_miami || 20)}).`],
      ["2", "Miami DG forwarder", `Checks, packs and documents the Class 9 shipment (~${eur(F.fwd_dg_handling_docs_packaging || 120)}).`],
      ["3", "Amerijet air cargo → Aruba", `Dangerous-goods cargo (min ${eur(F.amerijet_min || 70)} or ${eur(F.amerijet_per_kg || 3.5)}/kg + ~${eur(F.carrier_dg_surcharge || 90)} DG fee). Leg total ${eur(b.battery_freight)} — estimate, quote pending.`],
      ["4", "On Aruba", `Duty ${eur(b.battery_aruba_duty)} + ~${eur(b.battery_aruba_clearance)} clearance. Plug the pack in, hover check, fly. Nothing to assemble.`]]) +
    `<details class="note"><summary>Why L2, and the other routes</summary><div><ul class="sub tidy">${["L1", "L2", "L3", "L4"].map(k => { const s = ((RR.logistics || {}).scenarios || {})[k] || {}; return `<li><b>${esc(LNAME[k])}</b>${s.label ? " — " + esc(s.label) : ""}${s.risk ? `. <span>Risk: ${esc(s.risk)}</span>` : ""}</li>`; }).join("")}<li>Test pack (~${eur((P.cost.first_unit_incl_test_pack || 0) - P.cost.landed_strict)}) is a one-off that stays in the Netherlands for future builds; it is not part of the per-drone landed cost.</li></ul></div></details>`;
}
function renderScen(id) {
  const el = $(id); if (!el) return; const MB = RR.min_budget || {};
  const cell = x => x ? `<b style="color:${x.cost <= 2500 ? "var(--accent)" : "var(--big)"}">${eur(x.cost)}</b><div class="sub">${esc(shortLab(x.label))} · ${f1(x.perf.e20)} min · ${f1(x.perf.r20)} km</div>` : "–";
  el.innerHTML = `<thead><tr><th>Route</th><th>No box · any airframe</th><th>No box · motor-out redundant</th><th>Insulated box · any</th><th>Insulated box · redundant</th></tr></thead><tbody>${["L2", "L3", "L1", "L4"].map(k => { const m = MB[k] || {}, nb = m.no_box || {}, ib = m.insulated_box || {};
    return `<tr${k === "L2" ? ' class="hl"' : ""}><td><b>${esc(LNAME[k])}</b></td><td>${cell(nb.any_airframe)}</td><td>${cell(nb.redundant_only)}</td><td>${cell(ib.any_airframe)}</td><td>${cell(ib.redundant_only)}</td></tr>`; }).join("")}</tbody>`;
}
function renderSupp() {
  const el = $("r3Supp"); if (!el) return; const tg = v => `<span class="tag ${/^yes/.test(v) ? "t-mint" : /^likely/.test(v) ? "t-amber" : /^no/.test(v) ? "t-big" : "t-grey"}">${esc(v || "–")}</span>`;
  el.innerHTML = `<thead><tr><th>Supplier / carrier</th><th>Direct to Aruba</th><th>Via forwarder</th><th>Evidence</th></tr></thead><tbody>${(RR.suppliers || []).map(s => `<tr><td><b>${esc(s.supplier)}</b></td><td>${tg(s.direct)}</td><td>${tg(s.via_forwarder)}</td><td class="sub">${esc(s.evidence)}${s.url ? ` · <a href="${esc(s.url)}" target="_blank" rel="noopener">source</a>` : ""}</td></tr>`).join("")}</tbody>`;
}
function renderRerun() {
  const P = BY.get(D.poc_best), MB = RR.min_budget || {}, PE = RR.parachute_effect || {};
  if ($("c3Kpis")) $("c3Kpis").innerHTML = [[n0(RR.n_concepts || 0), "concepts re-run (7 Dec, no parachute rule)"], [eur(P.cost.landed_strict), NM(P) + " on L2 · the POC"], [eur(((MB.L2 || {}).no_box || {}).any_airframe ? MB.L2.no_box.any_airframe.cost : 0), "cheapest ≥ 25 min & ≥ 5 km at 2.0 kg (L2)"], [eur(((MB.L2 || {}).no_box || {}).redundant_only ? MB.L2.no_box.redundant_only.cost : 0), "same, with motor-out redundancy"]]
    .map(([b, s], i) => `<div class="kpi${i === 1 ? " accent" : ""}"><b>${b}</b><span>${s}</span></div>`).join("");
  const BL = RR.best_le_2500 || {};
  if ($("c3Best")) $("c3Best").innerHTML = `<thead><tr><th>Route</th><th>Best designs ≤ €2,500 at 2.0 kg</th><th class="r">Landed</th><th class="r">Flight at 2.0 kg</th><th class="r">Radius at 2.0 kg</th><th>Verdict</th></tr></thead><tbody>${["L2", "L3", "L1"].map(k => (BL[k] || []).slice(0, 6).map((x, i) => `<tr${k === "L2" && i === 0 ? ' class="hl"' : ""}><td class="sub">${i === 0 ? esc(k) : ""}</td><td>${esc(shortLab(x.label))}${x.redundant ? ' <span class="tag t-grey">redundant</span>' : ""}</td><td class="r">${eur(x.cost)}</td><td class="r">${f1(x.perf.e20)} min</td><td class="r">${f1(x.perf.r20)} km</td><td>${x.perf.weak ? '<span class="tag t-big">weak · &lt; 22 min</span>' : '<span class="tag t-mint">strong</span>'}</td></tr>`).join("")).join("")}</tbody>`;
  if ($("c3Pareto")) $("c3Pareto").innerHTML = `<thead><tr><th class="r">Design load</th><th class="r">Flight ≥</th><th class="r">Radius ≥</th><th class="r">Cheapest on L2</th><th>Design</th></tr></thead><tbody>${(RR.pareto_L2 || []).map(p => `<tr><td class="r">${p.level.design_kg} kg</td><td class="r">${p.level.endur_min} min</td><td class="r">${p.level.radius_km} km</td><td class="r"><b style="color:${p.cost <= 2500 ? "var(--accent)" : "var(--big)"}">${eur(p.cost)}</b></td><td class="sub">${esc(shortLab(p.label))}${p.redundant ? " · redundant" : ""}${p.insul ? " · insulated box" : ""}</td></tr>`).join("")}</tbody>`;
  renderScen("s3Scen");
  if ($("s3Chute")) $("s3Chute").innerHTML = `<thead><tr><th>Route</th><th class="r">No parachute rule</th><th class="r">Redundancy or certified chute required</th><th class="r">Effect</th></tr></thead><tbody>${["L2", "L3", "L1", "L4"].map(k => { const e = PE[k] || {}, a = e.no_parachute_rule, b = e.redundancy_or_certified_chute_required; return a && b ? `<tr><td><b>${esc(k)}</b></td><td class="r">${eur(a.cost)}<div class="sub">${esc(shortLab(a.label))}</div></td><td class="r">${eur(b.cost)}<div class="sub">${esc(shortLab(b.label))}</div></td><td class="r" style="color:var(--big)">+${eur(b.cost - a.cost)}</td></tr>` : ""; }).join("")}</tbody>`;
}
function renderPoc3() {
  const P = BY.get(D.poc_best), O = (RR.best_le_2500 || {}).L2 || [];
  if ($("p3Why")) $("p3Why").innerHTML = `<thead><tr><th>Design ≤ €2,500 on L2 (sweep prices; P1 and P2 re-costed with real prices 7–8 Dec)</th><th class="r">Landed</th><th class="r">Flight at 2.0 kg</th><th class="r">Average order</th><th class="r">Radius at 2.0 kg</th><th>Verdict</th></tr></thead><tbody>${P.label !== (O[0] || {}).label ? `<tr class="hl"><td><b>${esc(NM(P))}</b> · ${esc(shortLab(P.label))} <span class="sub">· the POC; over the cap at sweep prices, under with real prices</span></td><td class="r">${eur(P.cost.landed_strict)}</td><td class="r">${f1(P.specs.endurance_design_min)} min</td><td class="r">${f1(BP(P, "0.54").endurance_min)} min</td><td class="r">${f1(P.specs.delivery_radius_design_km)} km</td><td><span class="tag t-mint">qualifies</span></td></tr>` : ""}${O.map((x, i) => `<tr${i === 0 && P.label === x.label ? ' class="hl"' : ""}><td>${i === 0 ? `<b>${esc(NM(BY.get(D.poc_second || "P2")))}</b>${D.poc_second ? " (second option)" : ""} · ` : ""}${esc(shortLab(x.label))}${x.redundant ? ' <span class="tag t-grey">redundant</span>' : ""}</td><td class="r">${eur(x.cost)}</td><td class="r">${f1(x.perf.e20)} min</td><td class="r">${f1(x.perf.e054)} min</td><td class="r">${f1(x.perf.r20)} km</td><td>${x.perf.weak ? '<span class="tag t-big">weak</span>' : '<span class="tag t-mint">qualifies</span>'}</td></tr>`).join("")}</tbody>`;
  const P1 = BY.get(D.poc_second || "P1");
  if ($("p3Kpis")) $("p3Kpis").innerHTML = [[eur(P.cost.landed_strict), NMS(P) + " landed on L2 · " + capTxt(P.cost.landed_strict, 2500)], [f1(P.specs.endurance_design_min) + " min", "flight at 2.0 kg (" + f1(BP(P, "0.54").endurance_min) + " min average order)"], [f1(P.specs.delivery_radius_design_km) + " km", "delivery radius at 2.0 kg, 27 km/h wind"], [eur(P.cost.first_unit_incl_test_pack), "first unit incl. NL test pack"], [eur(P.cost.spare_pack_eur), "spare flight pack"], [P1 ? eur(P1.cost.landed_strict) : "–", (P1 ? P1.id : "–") + ", second option"]]
    .map(([b, s], i) => `<div class="kpi${i === 0 ? " accent" : ""}"><b>${b}</b><span>${s}</span></div>`).join("");
}

/* ================= hero 3D window (POC: best POC, V1: top-ranked V1) =================
   Lazy: three.js loads only when a window first comes on screen; renders only while its tab is visible, the window is on
   screen, the page is visible and no sheet is open; static view with prefers-reduced-motion; SVG top view if offline. */
function heroMinis() {
  if (!document.getElementById("hm3dCss")) {
    const st = document.createElement("style"); st.id = "hm3dCss";
    st.textContent = `.hm3d { display: none }
@media (min-width: 1180px) { .hero:has(> .hm3d) { position: relative } .hm3d { display: block; position: absolute; right: 0; top: clamp(18px, 4vw, 48px); width: clamp(260px, calc(100% - 800px), 380px); aspect-ratio: 4 / 3 } }
@media (min-width: 761px) and (max-width: 1179px) { .hm3d { display: block; position: relative; width: min(100%, 420px); aspect-ratio: 16 / 9 } }
.hm3d { padding: 0; margin: 0; border: 1px solid color-mix(in oklab, var(--line, #2a3038) 80%, transparent); border-radius: 16px; background: color-mix(in oklab, var(--soft, #15181d) 70%, transparent); overflow: hidden; cursor: pointer; color: inherit; font: inherit; text-align: left }
.hm3d:hover { border-color: color-mix(in oklab, var(--accent, #8fd4b4) 45%, transparent) }
.hm3d:focus-visible { outline: 2px solid var(--accent, #8fd4b4); outline-offset: 2px }
.hm3d .hm-stage { position: absolute; inset: 0 } .hm3d .hm-stage canvas { display: block; width: 100% !important; height: 100% !important }
.hm3d .hm-stage svg { width: 100%; height: 100%; display: block } .hm3d .hm-stage svg > text:first-of-type { display: none }
@media (min-width: 1180px) { .hero:has(> .hm3d) > div:first-child { max-width: calc(100% - 400px) } }
.hm3d .hm-lab { position: absolute; left: 12px; top: 9px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted, #9aa1ab); opacity: .8; pointer-events: none }
.hm3d .hm-hint { position: absolute; right: 12px; bottom: 9px; font-size: 11px; color: var(--muted, #9aa1ab); opacity: .7; pointer-events: none }`;
    document.head.appendChild(st);
  }
  const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = [];
  const resumeAll = () => all.forEach(m => m.stop && m.stop.resume());
  [["poc", D.poc_best], ["v1", (D.v1_top3[0] || {}).id]].forEach(([tab, id]) => {
    const d = BY.get(id), hero = document.querySelector(`[data-page="${tab}"] .hero`);
    if (!d || !hero || hero.querySelector(".hm3d")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "hm3d"; b.setAttribute("aria-label", `Open the 3D model of ${NM(d)}`);
    b.innerHTML = `<div class="hm-stage"></div><span class="hm-lab">${esc(NMS(d))} · 3D</span><span class="hm-hint">open ↗</span>`;
    hero.appendChild(b);
    const m = { d, b, vis: false, stop: null, started: false }; all.push(m);
    b.addEventListener("click", () => open3d(d));
    const stage = b.querySelector(".hm-stage");
    const active = () => m.vis && !document.hidden && $("mBack").hidden;
    /* r8: show the drawing at once, swap in the live 3D model as soon as three.js is there (retry if the first load was slow/failed) */
    const hint = b.querySelector(".hm-hint");
    const drawing = () => { const v = svgViews(d), i = v.indexOf("<svg"); stage.innerHTML = v.slice(i, v.indexOf("</svg>", i) + 6); };
    let tries = 0;
    const go3d = T => { if (m.stop) return; try { stage.innerHTML = ""; m.stop = build3d(T, d, { host: stage, still, active }); hint.textContent = "open ↗"; } catch (err) { console.warn("hero 3D", err); m.stop = null; drawing(); hint.textContent = "open 3D ↗"; } };
    const attempt = () => loadThree().then(go3d).catch(() => { if (++tries < 6 && navigator.onLine !== false) { hint.textContent = "loading 3D…"; setTimeout(attempt, 4000 * tries); } else hint.textContent = "3D needs internet · open ↗"; });
    const start = () => { if (m.started) return; m.started = true; if (window.THREE) return go3d(window.THREE); drawing(); hint.textContent = "loading 3D…"; attempt(); };
    addEventListener("online", () => { if (m.started && !m.stop) attempt(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { es.forEach(e => { m.vis = e.isIntersecting && b.offsetParent !== null; }); if (m.vis) { start(); m.stop && m.stop.resume(); } }).observe(b);
    else { m.vis = true; start(); }
  });
  const pre = () => loadThree().catch(() => {});
  if (document.readyState === "complete") setTimeout(pre, 1500); else addEventListener("load", () => setTimeout(pre, 1500), { once: true });
  document.addEventListener("visibilitychange", resumeAll);
  new MutationObserver(resumeAll).observe($("mBack"), { attributes: true, attributeFilter: ["hidden"] });
}


/* ---- Assembly (7 Dec 2026 price check + build guide) ---- */
function capTxt(v, cap) { return v <= cap ? eur(cap - v) + " under the cap" : eur(v - cap) + " over the cap"; }
function buildHtml(d) {
  const a = d.assembly, A = D.assembly || {}; if (!a) return "";
  const li = x => `<li>${esc(x)}</li>`;
  return `<p class="rd-lead">${esc(a.summary)}</p>
  <div class="rd-specs"><section><h4>Route</h4><p class="sub">${esc(a.recommended_route)}</p><p class="sub">${esc(a.cost_note)}</p></section>
  <section><h4>Time and skill</h4><dl><dt>First unit</dt><dd>${a.total_hours_first} h hands-on</dd><dt>Repeat units</dt><dd>~${a.total_hours_repeat} h</dd><dt>One-time tools</dt><dd>${eur(A.tools_total_eur || 0)}</dd></dl><p class="sub">${esc(a.skill)}</p></section>
  <section><h4>Differences for ${esc(d.id)}</h4><ul class="sub tidy">${a.differences.map(li).join("")}</ul></section></div>
  ${a.order_timeline ? `<h4 style="margin:14px 0 6px">Ordering and delivery</h4><p class="sub" style="margin:0 0 6px">Everything is in stock: order it all on one day; expect all parts about ${d.week ? d.week.complete_working_days : "–"} working days later.${a.test_pack ? ` NL test pack: ${esc(a.test_pack.name)} (€${a.test_pack.eur.toFixed(2)}, ${esc(a.test_pack.delivery)}).` : ""}</p><ul class="sub tidy">${a.order_timeline.map(x => `<li><b>${esc(x.when)}</b>: ${esc(x.what)}. ${esc(x.also)}</li>`).join("")}</ul>` : ""}
  <h4 style="margin:14px 0 6px">Build order</h4>
  <div class="req-list">${a.steps.map(s => `<details class="more"><summary>${esc(s.step)} <span class="hint">· ${s.time_h} h · ${esc(s.skill)}</span></summary><div class="in"><p class="sub" style="margin:0">${esc(s.how)}</p></div></details>`).join("")}</div>
  <details class="more"><summary>Tools and consumables <span class="hint">· one-time ${eur(A.tools_total_eur || 0)}, not in the per-drone BOM</span></summary><div class="in"><div class="scroll"><table class="parts"><thead><tr><th>Tool (one-time)</th><th class="r">€</th><th>Status</th></tr></thead><tbody>${(A.tools_one_time || []).map(t => `<tr><td>${t.src ? `<a href="${esc(t.src)}" target="_blank" rel="noopener">${esc(t.item)} ↗</a>` : esc(t.item)}</td><td class="r">${eur(t.eur)}</td><td class="sub">${esc(t.status)}</td></tr>`).join("")}${(A.consumables_per_drone || []).map(t => `<tr><td>Per drone: ${esc(t.item)}</td><td class="r">${eur(t.eur)}</td><td class="sub">${esc(t.note)}</td></tr>`).join("")}</tbody></table></div></div></details>
  <details class="more"><summary>Safety <span class="hint">· LiPo handling, props-off testing, where to fly in NL</span></summary><div class="in"><ul class="sub tidy">${(A.safety || []).map(li).join("")}</ul></div></details>
  <details class="more"><summary>QA before shipping to Aruba <span class="hint">· ${(A.qa_before_shipping || []).length} checks</span></summary><div class="in"><ul class="sub tidy">${(A.qa_before_shipping || []).map(li).join("")}</ul></div></details>`;
}
function buildBlock(ids) {
  const A = D.assembly || {}, L = ids.map(i => BY.get(i)).filter(d => d && d.assembly);
  return `<div class="card scroll"><table><thead><tr><th>Option</th><th>Build route</th><th class="r">Hands-on, first unit</th><th class="r">Repeat units</th><th>Guide</th></tr></thead><tbody>${L.map(d => `<tr><td><b>${esc(NM(d))}</b></td><td class="sub">${esc(d.assembly.recommended_route)}</td><td class="r">${d.assembly.total_hours_first} h</td><td class="r">~${d.assembly.total_hours_repeat} h</td><td><button class="rd-pill" type="button" data-build="${d.id}" aria-haspopup="dialog">Build guide</button></td></tr>`).join("")}</tbody></table></div>
  <details class="more"><summary>Build routes compared <span class="hint">· by hand, outsourced plates, Makerzone, kit maker, integrator</span></summary><div class="in"><div class="scroll"><table><thead><tr><th>Route</th><th>Verdict</th><th>Cost</th><th>Time</th><th>Why</th></tr></thead><tbody>${(A.routes || []).map(r => `<tr><td><b>${esc(r.route)}</b></td><td>${esc(r.verdict)}</td><td class="sub">${esc(r.cost)}</td><td class="sub">${esc(r.time)}</td><td class="sub">${esc(r.why)}</td></tr>`).join("")}</tbody></table></div></div></details>
  <p class="sub">One-time tools ~${eur(A.tools_total_eur || 0)} (charger, soldering, RC transmitter, LiPo safety…), shared by all builds and not in the per-drone landed cost. Each guide covers the build order, firmware set-up, bench tests, first hover, payload tests, safety and the QA list before shipping.</p>`;
}
function priceCheckHtml(ids) {
  const P = D.price_check; if (!P) return "";
  const rows = ids.map(i => [i, P.summary[i]]).filter(r => r[1]);
  const p2 = BY.get("P2"), over = ids.includes("P2") && P.p2_over_cap;
  return (over ? `<div class="rd-callout warn"><b>P2 is now ${eur(P.p2_gap)} over the €2,500 cap.</b> Real current prices (7 Dec) put P2 at ${eur(p2.cost.landed_strict)} on L2. It fits again if the Miami forwarder quotes ≤ ~€${p2.condition ? p2.condition.quote_max : "–"} for the battery leg, or with savings below. The design is unchanged.<ul class="sub tidy">${(P.p2_levers || []).map(l => `<li><b>${esc(l.lever)}</b>: ${esc(l.saving)}${l.note ? " · " + esc(l.note) : ""}</li>`).join("")}</ul></div>` : "") +
  `<details class="more"><summary>Price check, 7 Dec 2026 <span class="hint">· ${rows.map(([i, s]) => `${i} ${eur(s.before.landed_strict)} → ${eur(s.after.landed_strict)}`).join(" · ")}</span></summary><div class="in">
  <div class="scroll"><table><thead><tr><th>Option</th><th class="r">Before (L2)</th><th class="r">After check (L2)</th><th class="r">L3 · L1</th><th class="r">Cheapest</th><th>Biggest changes</th><th>Still estimated</th></tr></thead><tbody>${rows.map(([i, s]) => `<tr><td><b>${esc(i)}</b></td><td class="r">${eur(s.before.landed_strict)}</td><td class="r"><b>${eur(s.after.landed_strict)}</b></td><td class="r">${eur(s.after.landed_L3)} · ${eur(s.after.landed_L1)}</td><td class="r">${eur(s.after.landed_cheapest)}</td><td class="sub">${s.top.slice(0, 4).map(c => `${esc(c.part)} ${c.delta > 0 ? "+" : "−"}${eur(Math.abs(c.delta))}`).join("; ")}</td><td class="sub">${esc(s.still_estimate.join(", ") || "none")}</td></tr>`).join("")}</tbody></table></div>
  <ul class="sub tidy">${(P.findings || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
  <p class="sub">Every part was looked up again on 7 Dec 2026 (EU shops first). Totals include each shop's shipping, so buying from more shops adds shipping lines. Masses are unchanged, so flight times and ranges stay the same.</p></div></details>`;
}
function renderBuild() {
  if ($("p2PriceCheck")) $("p2PriceCheck").innerHTML = priceCheckHtml(D.poc_top3.map(d => d.id));
  if ($("v1PriceCheck")) $("v1PriceCheck").innerHTML = priceCheckHtml(D.v1_top3.map(d => d.id));
  if ($("p2Build")) $("p2Build").innerHTML = buildBlock(D.poc_top3.map(d => d.id));
  if ($("v1Build")) $("v1Build").innerHTML = buildBlock(D.v1_top3.map(d => d.id));
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-build]"); if (b) { const d = BY.get(b.dataset.build); if (d) modalOpen(`${NM(d)} · assembly`, "How we build " + NM(d) + " in the Netherlands", buildHtml(d)); }
});

/* ================= 12 Dec: size chart + safety/autonomy rerun (Concepts, Alternatives) ================= */
const C12 = [{"id":"P1","name":"Santanero Uno (P1)","af":"Quad","span":1.07,"mtow":9.4,"e20":28.1,"r20":6.1,"cost":2485,"meets":true,"mo":false,"g":"poc","note":"the POC","est":false,"tw20":2.13},{"id":"P2","name":"P2","af":"Quad","span":0.96,"mtow":7.38,"e20":26.5,"r20":5.8,"cost":2428,"meets":true,"mo":false,"g":"poc","note":"second option","est":false,"tw20":2.28},{"id":"V1-1","name":"V1-1","af":"Hexa","span":1.3,"mtow":9.31,"e20":36.2,"r20":11.0,"cost":4005,"meets":true,"mo":true,"g":"v1","note":"V1 design (€5,000 cap)","est":false,"tw20":2.32},{"id":"V1-2","name":"V1-2","af":"Hexa","span":1.38,"mtow":9.28,"e20":38.1,"r20":11.6,"cost":4080,"meets":true,"mo":true,"g":"v1","note":"V1 design (€5,000 cap)","est":false,"tw20":2.52},{"id":"V1-3","name":"V1-3","af":"Hexa","span":1.3,"mtow":9.73,"e20":34.1,"r20":10.3,"cost":3996,"meets":true,"mo":true,"g":"v1","note":"V1 design (€5,000 cap)","est":false,"tw20":2.28},{"id":"H7D","name":"Hexa 15″ · 2× Tattu 12 Ah (7 Dec sweep)","af":"Hexa","span":1.22,"mtow":null,"e20":26.7,"r20":5.8,"cost":2740,"meets":true,"mo":true,"g":"ref","note":"cheapest motor-out design in the 7 Dec run (site data)","est":false,"tw20":2.05},{"id":"H15","name":"Hexa 15″ · 2× CNHL 12 Ah","af":"Hexa","span":1.22,"mtow":8.25,"e20":22.3,"r20":4.9,"cost":2504,"meets":false,"mo":true,"g":"safety","note":"T/W 1.49 at 22.2 V, 1.83 at full pack","est":true,"tw20":1.83},{"id":"H16","name":"Hexa 16″ · 2× CNHL 12 Ah","af":"Hexa","span":1.3,"mtow":8.28,"e20":22.2,"r20":4.8,"cost":2530,"meets":false,"mo":true,"g":"safety","note":"T/W 1.93 at 22.2 V, 2.33 at full pack","est":true,"tw20":2.33},{"id":"H16T","name":"Hexa 16″ · 2× Turnigy 16 Ah","af":"Hexa","span":1.3,"mtow":9.4,"e20":25.1,"r20":5.5,"cost":2578,"meets":true,"mo":true,"g":"safety","note":"T/W 1.7 at 22.2 V, 2.05 at full pack","est":true,"tw20":2.05},{"id":"H16C3","name":"Hexa 16″ · 3× CNHL 12 Ah","af":"Hexa","span":1.3,"mtow":9.74,"e20":26.8,"r20":5.8,"cost":2657,"meets":false,"mo":true,"g":"safety","note":"T/W 1.64 at 22.2 V, 1.98 at full pack","est":true,"tw20":1.98},{"id":"H15C3","name":"Hexa 15″ · 3× CNHL 12 Ah","af":"Hexa","span":1.22,"mtow":9.7,"e20":26.5,"r20":5.8,"cost":2631,"meets":false,"mo":true,"g":"safety","note":"T/W 1.27 at 22.2 V, 1.56 at full pack","est":true,"tw20":1.56},{"id":"X16","name":"X8 16″ · 2× CNHL 12 Ah","af":"X8","span":0.85,"mtow":8.78,"e20":18.2,"r20":4.0,"cost":2750,"meets":false,"mo":true,"g":"safety","note":"T/W 2.07 at 22.2 V, 2.51 at full pack","est":true,"tw20":2.51},{"id":"X16T","name":"X8 16″ · 2× Turnigy 16 Ah","af":"X8","span":0.85,"mtow":9.9,"e20":21.1,"r20":4.6,"cost":2798,"meets":false,"mo":true,"g":"safety","note":"T/W 1.84 at 22.2 V, 2.22 at full pack","est":true,"tw20":2.22},{"id":"X16C3","name":"X8 16″ · 3× CNHL 12 Ah","af":"X8","span":0.85,"mtow":10.23,"e20":22.9,"r20":5.0,"cost":2877,"meets":false,"mo":true,"g":"safety","note":"T/W 1.78 at 22.2 V, 2.15 at full pack","est":true,"tw20":2.15},{"id":"P1A","name":"Santanero Uno + self-loading kit","af":"Quad","span":1.07,"mtow":9.49,"e20":27.7,"r20":6.0,"cost":2576,"meets":true,"mo":false,"g":"auto","note":"P1 + camera, rangefinder, cradle capture (A1); AI on the ground","est":true,"tw20":2.11},{"id":"P2A","name":"P2 + self-loading kit","af":"Quad","span":0.96,"mtow":7.47,"e20":26.0,"r20":5.7,"cost":2529,"meets":true,"mo":false,"g":"auto","note":"P2 + camera, rangefinder, cradle capture (A1); AI on the ground","est":true,"tw20":2.25},{"id":"P2S","name":"P2 + second GPS (safety pack)","af":"Quad","span":0.96,"mtow":7.41,"e20":26.3,"r20":5.8,"cost":2491,"meets":true,"mo":false,"g":"safety","note":"second Holybro M10 GPS/compass, tuned failsafes, geofence; not motor-out","est":true,"tw20":2.28}];
const C7 = [{"id":"R7-0","name":"Quad 18\" · T-Motor Antigravity MN5008 KV340 · 2× CNHL 6S 12000 mAh 20C","af":"Quad","span":0.96,"mtow":null,"e20":26.5,"r20":5.8,"cost":2402,"meets":true,"mo":false,"g":"r7","note":"7 Dec rerun: best under €2,500 on L2"},{"id":"R7-1","name":"Quad 18\" · T-Motor Antigravity MN5008 KV340 · Turnigy High Capacity 6S 16000 mAh 12C","af":"Quad","span":0.96,"mtow":null,"e20":20.4,"r20":4.3,"cost":2358,"meets":false,"mo":false,"g":"r7","note":"7 Dec rerun: best under €2,500 on L2"},{"id":"R7-2","name":"Hexa 15\" · SunnySky X4112S 400KV · CNHL 6S 12000 mAh 20C","af":"Hexa","span":1.22,"mtow":null,"e20":14.0,"r20":2.6,"cost":2318,"meets":false,"mo":true,"g":"r7","note":"7 Dec rerun: best under €2,500 on L2"},{"id":"R7-3","name":"Hexa 15\" · SunnySky X4112S 400KV · 2× Tattu semi-solid 6S 12000 mAh","af":"Hexa","span":1.22,"mtow":null,"e20":26.7,"r20":5.8,"cost":2740,"meets":true,"mo":true,"g":"r7","note":"7 Dec rerun: cheapest motor-out meeting the POC levels"},{"id":"R7-4","name":"Quad 20\" · SunnySky X6212S 340KV · 2× Turnigy High Capacity 6S 16000 mAh 12C","af":"Quad","span":1.07,"mtow":null,"e20":26.7,"r20":5.7,"cost":2596,"meets":true,"mo":false,"g":"r7","note":"7 Dec rerun: cheapest any airframe meeting the POC levels (insulated box)"},{"id":"R7-5","name":"Hexa 16\" · T-Motor Antigravity MN5008 KV340 · 2× CNHL 6S 12000 mAh 20C","af":"Hexa","span":1.3,"mtow":null,"e20":25.2,"r20":5.4,"cost":2951,"meets":true,"mo":true,"g":"r7","note":"7 Dec rerun: cheapest motor-out meeting the POC levels (insulated box)"}];
const AF12 = { Quad: "var(--c2)", Hexa: "var(--c1)", X8: "var(--c4)" };
const AFN = { Quad: "Quadcopter", Hexa: "Hexacopter", X8: "X8 coaxial quad" };
const C5 = ((window.__SITE__ || {}).concepts || []).map(c => ({ id: c[0], af5: c[1], cost: c[2], e20: c[3], r20: c[4], span: c[5], mtow: c[6], meets: !!c[7] }));
const AX12 = {
  all: {
    cost: { k: "cost", lab: "Cost per drone (€, log scale)", lo: 1800, hi: 13000, log: true, ticks: [2000, 2500, 3000, 4000, 6000, 9000, 12000], fmt: v => "€" + v.toLocaleString("en-US"), line: 2500, lineLab: "€2,500 POC cap" },
    e20: { k: "e20", lab: "Flight time at the design payload (min)", lo: 0, hi: 60, ticks: [0, 10, 20, 25, 30, 40, 50, 60], fmt: v => v + "", line: 25, lineLab: "25 min minimum" },
    mtow: { k: "mtow", lab: "Take-off mass at the design payload (kg)", lo: 6, hi: 32, ticks: [6, 10, 15, 20, 25, 30], fmt: v => v + " kg", line: null },
    y: [0.7, 3.0], yt: [0.8, 1.0, 1.2, 1.4, 1.6, 2.0, 2.5, 3.0]
  },
  zoom: {
    cost: { k: "cost", lab: "Landed cost on Aruba (€, route L2)", lo: 2150, hi: 3050, ticks: [2200, 2400, 2500, 2600, 2800, 3000], fmt: v => "€" + v.toLocaleString("en-US"), line: 2500, lineLab: "€2,500 POC cap" },
    e20: { k: "e20", lab: "Flight time at 2.0 kg (min)", lo: 10, hi: 40, ticks: [10, 15, 20, 25, 30, 35, 40], fmt: v => v + "", line: 25, lineLab: "25 min minimum" },
    mtow: { k: "mtow", lab: "Take-off mass at 2.0 kg (kg)", lo: 7, hi: 10.5, ticks: [7, 8, 9, 10], fmt: v => v + " kg", line: null },
    y: [0.7, 1.5], yt: [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5]
  }
};
let ax12 = store.get("abcSzAxis", "cost"); if (!AX12.all[ax12]) ax12 = "cost";
let set12 = store.get("abcSzSet", "all"); if (!AX12[set12]) set12 = "all";
function renderSize12() {
  const el = document.getElementById("szChart"); if (!el) return;
  const SET = AX12[set12], A = SET[ax12], W = 1000, H = 450, L = 64, R = 24, T = 22, B = 52, y0 = SET.y[0], y1 = SET.y[1];
  const fx = v => A.log ? Math.log(v) : v, lx = v => L + (fx(Math.max(A.lo, Math.min(A.hi, v))) - fx(A.lo)) / (fx(A.hi) - fx(A.lo)) * (W - L - R);
  const ly = v => H - B - (Math.max(y0, Math.min(y1, v)) - y0) / (y1 - y0) * (H - T - B);
  let g = "";
  A.ticks.forEach(t => { g += `<line x1="${lx(t)}" x2="${lx(t)}" y1="${T}" y2="${H - B}" stroke="var(--soft)"/>` + svgText(lx(t), H - B + 18, A.fmt(t), { a: "middle", fs: 11 }); });
  SET.yt.forEach(t => { g += `<line x1="${L}" x2="${W - R}" y1="${ly(t)}" y2="${ly(t)}" stroke="var(--soft)"/>` + svgText(L - 8, ly(t) + 4, t.toFixed(1), { a: "end", fs: 11 }); });
  g += `<line x1="${L}" x2="${W - R}" y1="${ly(1.4)}" y2="${ly(1.4)}" stroke="var(--dim)" stroke-dasharray="4 4"/>` + svgText(W - R, ly(1.4) - 6, "1.40 m footprint cap", { a: "end", fill: "var(--ink)" });
  if (A.line != null) g += `<line x1="${lx(A.line)}" x2="${lx(A.line)}" y1="${T}" y2="${H - B}" stroke="var(--dim)" stroke-dasharray="4 4"/>` + svgText(lx(A.line) + 5, T + 12, A.lineLab, { fill: "var(--ink)" });
  // layer 1: the 931 concepts of the 5 Dec run (estimated prices, 2.25 kg design)
  let clipped = 0, shown5 = 0;
  C5.forEach(c => { const v = c[ax12]; if (v == null) return; if (set12 === "zoom") return;
    if (v > A.hi || c.span > y1) clipped++; shown5++;
    const col = AFC[c.af5] || "var(--no)";
    g += `<circle cx="${lx(v)}" cy="${ly(c.span)}" r="${c.meets ? 3.2 : 2.4}" fill="${c.meets ? col : "none"}" stroke="${col}" stroke-width="1" opacity="${c.meets ? 0.75 : 0.32}" data-tip="${c.id} · ${c.af5} · 5 Dec run (estimated prices, 2.25 kg design) · ${eur0(c.cost)} · ${c.e20} min · ${c.span.toFixed(2)} m · ${c.mtow} kg${c.meets ? " · met every requirement then" : ""}"/>`; });
  // layer 2: 7 Dec rerun picks (real prices, route L2)
  let shown7 = 0, shown12 = 0;
  C7.forEach(c => { const v = c[ax12]; if (v == null) return; shown7++; const col = AF12[c.af], x = lx(v), y = ly(c.span);
    g += `<circle cx="${x}" cy="${y}" r="5.5" fill="var(--surface)" stroke="${col}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.2" fill="${col}" data-tip="${c.name} · 7 Dec rerun (real prices, L2) · ${eur0(c.cost)} · ${c.e20} min · ${c.r20} km · ${c.span.toFixed(2)} m${c.meets ? "" : " · misses a POC level"} · ${c.note}"/>`; });
  // layer 3: 12 Dec designs and checks
  const lab = { P1: ["Santanero Uno", "end"], P2: ["P2", "end"], H16: ["H16", "end"], H16T: ["H16T", "start"], X16C3: ["X8s", "start"], "V1-2": ["V1", "end"] };
  let v1off = false;
  C12.filter(c => c[A.k] != null && c.id !== "H7D").sort((a, b) => (a.g === "v1") - (b.g === "v1")).forEach(c => {
    const col = AF12[c.af], off = c[A.k] > A.hi, x = lx(c[A.k]) - (off ? 8 : 0), y = ly(c.span), fit = c.meets && (c.g === "v1" || c.cost <= 2500);
    if (off && !v1off) { v1off = true; g += svgText(x - 12, y - 14, "V1 hexas (€4,0xx) →", { a: "end", fs: 11 }); }
    shown12++; const r = c.id === "P1" ? 8 : 6.5;
    const shape = c.mo ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" transform="rotate(45 ${x} ${y})"` : `<circle cx="${x}" cy="${y}" r="${r}"`;
    g += `${shape} fill="${c.meets ? col : "var(--surface)"}" fill-opacity="${fit ? 1 : 0.45}" stroke="${c.id === "P1" ? "var(--ink)" : col}" stroke-width="${c.id === "P1" ? 2 : 1.6}" data-tip="${c.name} · ${c.af}${c.mo ? " (motor-out)" : ""} · ${c.span.toFixed(2)} m · ${eur0(c.cost)} · ${c.e20} min · ${c.r20} km${c.mtow ? " · " + c.mtow + " kg" : ""}${c.meets ? "" : " · misses a requirement"}${c.est ? " · estimate" : ""}"/>`;
    if (lab[c.id] && !(off && c.id === "V1-2") && (set12 === "zoom" || ["P1", "V1-2", "X16C3"].includes(c.id))) { const [t, a0] = lab[c.id], a = (ax12 === "e20" || set12 === "all") && (c.id === "P1" || c.id === "P2") ? "start" : a0; g += svgText(a === "end" ? x - r - 6 : x + r + 6, y + 4, t, { a, fs: 11.5, fill: c.id === "P1" ? "var(--ink)" : "var(--muted)", w: c.id === "P1" ? 600 : 400 }); }
  });
  if (clipped) g += svgText(W - R, T + 2, `▲▶ ${clipped} concepts beyond the axes are drawn at the edge`, { a: "end", fs: 11 });
  g += svgText(L + (W - L - R) / 2, H - 10, A.lab + (set12 === "zoom" && ax12 === "cost" ? " · V1 hexas (≈ €4,000, own €5,000 cap) pinned at the right edge" : ""), { a: "middle" }) + `<text transform="translate(16 ${(H - B + T) / 2}) rotate(-90)" text-anchor="middle" font-size="12" fill="var(--muted)">Footprint incl. props (m)</text>`;
  el.innerHTML = g;
  document.querySelectorAll("#szAxis button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === ax12)));
  document.querySelectorAll("#szSet button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === set12)));
  const n = document.getElementById("szCount"); if (n) n.textContent = `${shown5 + shown7 + shown12} designs shown`;
  const lg = document.getElementById("szLegend");
  if (lg) lg.innerHTML = Object.entries(AFC).map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join("") +
    `<span class="szkey">small dots = 5 Dec run (931, estimated prices) · ringed dots = 7 Dec rerun (real prices) · large marks = 12 Dec designs and checks (◆ motor-out) · hollow = misses a requirement</span>`;
}
document.querySelectorAll("#szAxis button").forEach(b => b.addEventListener("click", () => { ax12 = b.dataset.v; store.set("abcSzAxis", ax12); renderSize12(); }));
document.querySelectorAll("#szSet button").forEach(b => b.addEventListener("click", () => { set12 = b.dataset.v; store.set("abcSzSet", set12); renderSize12(); }));
/* top views drawn to the same scale */
function renderScale12() {
  const el = document.getElementById("szScale"); if (!el) return;
  const ids = ["X16", "P2", "P1", "H16T", "V1-2"], px = 150; // px per metre
  const items = ids.map(id => C12.find(c => c.id === id)).filter(Boolean);
  let x = 20, g = "", H = 300;
  const geo = c => { const n = c.af === "Hexa" ? 6 : 4, d = { P1: 20, P2: 18, H16T: 16, "V1-2": 17, X16: 16 }[c.id] * 0.0254, rm = c.af === "Hexa" ? (c.span - d) / 2 : (c.span - d) / Math.SQRT2; return { n, d, rm, off: c.af === "Hexa" ? -Math.PI / 2 : Math.PI / 4 }; };
  items.forEach(c => {
    const { n, d, rm, off } = geo(c), w = c.span * px, cx = x + w / 2, cy = 140, col = AF12[c.af];
    for (let i = 0; i < n; i++) { const a = off + i * 2 * Math.PI / n, mx = cx + Math.cos(a) * rm * px, my = cy + Math.sin(a) * rm * px;
      g += `<line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="var(--muted)" stroke-width="3"/><circle cx="${mx}" cy="${my}" r="${d / 2 * px}" fill="${col}" fill-opacity="0.12" stroke="${col}" stroke-width="1.2"/>`;
      if (c.af === "X8") g += `<circle cx="${mx}" cy="${my}" r="${d / 2 * px - 4}" fill="none" stroke="${col}" stroke-width="1" stroke-dasharray="3 3"/>`; }
    g += `<rect x="${cx - 0.2 * px}" y="${cy - 0.15 * px}" width="${0.4 * px}" height="${0.3 * px}" fill="var(--raised)" stroke="var(--ink)" stroke-width="1" rx="2"/>`;
    g += svgText(cx, 262, c.id === "P1" ? "Santanero Uno" : c.id === "X16" ? "X8 16″" : c.id === "H16T" ? "Hexa H16T" : c.id, { a: "middle", fs: 12.5, fill: "var(--ink)", w: 600 }) + svgText(cx, 280, `${c.span.toFixed(2)} m · ${eur0(c.cost)} · ${c.e20} min`, { a: "middle", fs: 11 });
    x += w + 26;
  });
  g += `<line x1="20" x2="${20 + px}" y1="20" y2="20" stroke="var(--ink)" stroke-width="2"/><line x1="20" x2="20" y1="14" y2="26" stroke="var(--ink)"/><line x1="${20 + px}" x2="${20 + px}" y1="14" y2="26" stroke="var(--ink)"/>` + svgText(20 + px + 8, 24, "1 m · grey box = the 40 × 30 cm delivery box", { fs: 11 });
  el.setAttribute("viewBox", `0 0 ${Math.ceil(x)} ${H}`); el.innerHTML = g;
}
function renderRerun12() {
  const el = document.getElementById("szTable"); if (!el) return;
  const rows = C12.filter(c => c.g !== "v1");
  el.innerHTML = `<thead><tr><th>Concept</th><th>Airframe</th><th class="r">Footprint</th><th class="r">Take-off</th><th class="r">T/W</th><th class="r">Flight at 2.0 kg</th><th class="r">Radius</th><th class="r">Landed L2</th><th>Verdict</th></tr></thead><tbody>` +
    rows.map(c => `<tr><td><b>${c.name}</b><br><span class="sub">${c.note}</span></td><td>${c.af}${c.mo ? " · motor-out" : ""}</td><td class="r">${c.span.toFixed(2)} m</td><td class="r">${c.mtow == null ? "–" : c.mtow.toFixed(1) + " kg"}</td><td class="r">${c.tw20 ?? "–"}</td><td class="r">${c.e20.toFixed(1)} min</td><td class="r">${c.r20.toFixed(1)} km</td><td class="r">${eur0(c.cost)}</td><td>${!c.meets ? '<span class="tag t-open">misses a requirement</span>' : c.cost <= 2500 ? '<span class="tag t-done">fits the cap</span>' : '<span class="tag t-part">meets, over the cap</span>'}</td></tr>`).join("") + "</tbody>";
}
renderSize12(); renderScale12(); renderRerun12();

/* ================= boot ================= */
syncSliders(); renderFit(); renderTop(); renderSegIsl(); renderReq2(); renderConcepts2(); renderSens2(); renderPoc2(); renderPoc3(); renderBuild(); renderRerun(); renderV1(); renderSub(); heroMinis();
const hh = (location.hash || "").slice(1).split("/");
if (hh[0] === "v1" || (!hh[0] && store.get("abcSiteTab", "") === "v1")) show("v1", hh[1]);
})();
