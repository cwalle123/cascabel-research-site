// Builds one .docx per pack (A4, Arial, editable; opens in Word and Google Docs).
const fs = require("fs"), path = require("path");
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  HeadingLevel, ExternalHyperlink, LevelFormat, AlignmentType, Footer, PageNumber, TableLayoutType } = require("docx");
const [, , src, outDir] = process.argv;
const packs = JSON.parse(fs.readFileSync(src, "utf8"));
const W = 9638; // A4 width 11906 - 2 × 1134 (2 cm margins)
const INK = "1D2126", MUTED = "5B6470", ACC = "2F8F6B", HEAD = "EEF1F4", LINE = "C9CED6";
const bd = { style: BorderStyle.SINGLE, size: 4, color: LINE }, borders = { top: bd, bottom: bd, left: bd, right: bd };
const t = (text, o = {}) => new TextRun({ text: String(text), font: "Arial", size: o.size || 20, bold: o.bold, color: o.color || INK, italics: o.it });
const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [t(runs, o)], spacing: { after: o.after ?? 100, before: o.before || 0 }, alignment: o.align, keepNext: o.keepNext });
const H1 = s => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: s, font: "Arial" })] });
const cell = (kids, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 50, bottom: 50, left: 90, right: 90 },
  shading: o.head ? { fill: HEAD, type: ShadingType.CLEAR, color: "auto" } : o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
  children: (Array.isArray(kids) ? kids : [kids]).map(k => k instanceof Paragraph ? k : new Paragraph({ children: [k], alignment: o.right ? AlignmentType.RIGHT : undefined, spacing: { after: 0 } })) });
const table = (cols, rows, opt = {}) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, layout: TableLayoutType.FIXED,
  rows: rows.map((r, i) => new TableRow({ tableHeader: opt.header && i === 0, cantSplit: true, children: r.map((c, j) => cell(c, cols[j], { head: opt.header && i === 0, right: (opt.right || []).includes(j) && !(opt.header && i === 0), fill: (opt.bold || []).includes(i) ? "E3F2EC" : undefined })) })) });
const link = (txt, url) => new ExternalHyperlink({ link: url, children: [new TextRun({ text: txt, font: "Arial", size: 17, style: "Hyperlink", color: "1F6FB2", underline: {} })] });
const bullets = (items, ref) => items.map(s => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 60 }, children: [t(s, { size: 19 })] }));
/* su (8 Dec 2026): ordering guide first - before-you-order checklist, order list by shop, after ordering */
const eur = v => "€" + Math.round(v).toLocaleString("en-US");
const ogKids = p => { const G = p.og; if (!G) return [];
  const out = [H1("1. Before you order — check these"),
    P(`Tick every line before paying for anything. Each check says what to confirm, how and where, and what to do if it fails. Stock and prices: ${G.checked}.`, { color: MUTED, size: 17, after: 100 }),
    table([680, 5158, 3800], [["", "Check — how", "Who · where / if it fails"].map(h => t(h, { bold: true, size: 17 })),
      ...G.checklist.map((c, i) => [t("☐ " + (i + 1), { size: 17, bold: true }),
        [new Paragraph({ spacing: { after: 40 }, children: [t(c.item, { size: 17, bold: true })] }), new Paragraph({ spacing: { after: 0 }, children: [t(c.how, { size: 15 })] })],
        [new Paragraph({ spacing: { after: 40 }, children: [t(c.who, { size: 15 }), ...(c.link && c.link[1] ? [t(" · ", { size: 15 }), link(c.link[0], c.link[1])] : (c.link && c.link[0] ? [t(" · " + c.link[0], { size: 15, color: MUTED })] : []))] }),
         new Paragraph({ spacing: { after: 0 }, children: [t("If it fails: ", { size: 15, bold: true }), t(c.fail, { size: 15 })] })]])], { header: true }),
    H1("2. Order list by shop"),
    P("Place the orders in this sequence: longest lead time and lowest stock first. Shipping is the cost model's per-order estimate; import charges apply to UK and other non-EU parcels (paid to the carrier on delivery).", { color: MUTED, size: 17, after: 100 }),
    table([600, W - 600 - 1300 - 1400 - 2300, 1300, 1400, 2300], [["#", "Shop", "Parts €", "Ship + import €", "Delivery to NL"].map(h => t(h, { bold: true, size: 17 })),
      ...G.shops.map(g => [t(String(g.step), { size: 17, bold: true }), g.url ? link(g.name, g.url) : t(g.name, { size: 17 }), t(g.subtotal.toFixed(2), { size: 17 }), t(g.battery ? "in battery leg" : (g.shipping + g.imports).toFixed(2), { size: 17 }), t(g.delivery, { size: 15 })]),
      [t("", {}), t("Total", { size: 17, bold: true }), t(G.shops.reduce((a, g) => a + g.subtotal, 0).toFixed(2), { size: 17, bold: true }), t(G.shops.reduce((a, g) => a + g.shipping + g.imports, 0).toFixed(2), { size: 17, bold: true }), t("", {})]], { header: true, right: [2, 3] }),
  ];
  G.shops.forEach(g => { out.push(P(`${g.step}. ${g.name} — ${eur(g.subtotal)} · shipping ${g.ship_txt} · ${g.delivery}`, { bold: true, size: 18, before: 160, after: 60, keepNext: true }));
    out.push(table([700, W - 700 - 1100 - 2600, 1100, 2600], [["Qty", "Product (click to open)", "Total €", "Stock (checked)"].map(h => t(h, { bold: true, size: 16 })),
      ...g.items.map(x => [t(x.qty, { size: 16 }), [new Paragraph({ spacing: { after: 0 }, children: [x.url ? new ExternalHyperlink({ link: x.url, children: [new TextRun({ text: x.name, font: "Arial", size: 16, style: "Hyperlink", color: "1F6FB2", underline: {} })] }) : t(x.name, { size: 16 })] }), new Paragraph({ spacing: { after: 0 }, children: [t(x.part, { size: 14, color: MUTED })] })],
        t((+x.total).toFixed(2), { size: 16 }), t(x.stock, { size: 15 })])], { header: true, right: [2] }));
    if (g.notes) out.push(P(g.notes, { size: 15, color: MUTED, before: 40, after: 40 })); });
  out.push(H1("3. After ordering"), ...bullets(G.after, "steps2"));
  out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun({ text: "Build pack", font: "Arial" })] }),
    P("Everything below is the drone itself: image, specifications, costs, the full parts list, the shipping route, the assembly guide, requirement levels, risks and sources.", { color: MUTED, size: 17, after: 120 }));
  return out; };
for (const p of packs) {
  const img = fs.readFileSync(p.img);
  const kids = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: p.title, font: "Arial" })] }),
    P(p.subtitle, { color: MUTED, size: 19, after: 40 }), P(p.meta, { color: MUTED, size: 16, after: 200 }),
    P(p.summary, { size: 21, after: 160 }),
    ...ogKids(p),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: "png", data: img, transformation: { width: 640, height: 294 }, altText: { title: (p.name || p.id) + " drone", description: "3/4 view and top view of the " + p.id + " drone with props, arms, centre body, battery and payload box", name: p.id } })] }),
    P("Rendered from the design geometry (arm positions, prop size, body, battery and box dimensions). Not a CAD drawing.", { color: MUTED, size: 16, align: AlignmentType.CENTER, after: 200 }),
    H1("Key specifications"),
    table([2600, W - 2600], p.specs.map(r => [t(r[0], { bold: true, size: 18 }), t(r[1], { size: 18 })])),
    H1("Cost totals"),
    table([W - 2000, 2000], p.totals.map(r => [t(r[0], { size: 18, bold: r[0].startsWith("Landed on Aruba") }), t(r[1], { size: 18, bold: r[0].startsWith("Landed on Aruba") })]), { right: [1], bold: [p.totals.findIndex(r => r[0].startsWith("Landed on Aruba"))] }),
    P("Strict basis: Dutch VAT paid, no VAT registration; battery bought ex VAT in the US. Freight and duty lines marked estimate are pending written quotes.", { color: MUTED, size: 16, before: 60, after: 120 }),
    H1("Parts list"),
    table([1500, 3238, 560, 900, 900, 1640, 900], [
      ["Part", "Product", "Qty", "Unit €", "Total €", "Shop / buy link", "Status"].map(h => t(h, { bold: true, size: 17 })),
      ...p.parts.map(x => [t(x.part, { size: 17 }), [new Paragraph({ spacing: { after: 0 }, children: [t(x.name, { size: 17 })] }), ...(x.notes ? [new Paragraph({ spacing: { after: 0 }, children: [t(x.notes, { size: 14, color: MUTED })] })] : [])],
        t(x.qty, { size: 17 }), t(x.unit, { size: 17 }), t(x.total, { size: 17 }), x.url ? link(x.shop || "link", x.url) : t(x.shop || "–", { size: 17 }), t(x.status, { size: 17, color: x.status === "verified" ? ACC : "9A6A1E" })]),
      [t("Parts total (EU retail incl. VAT)", { bold: true, size: 17 }), t("", {}), t("", {}), t("", {}), t(p.ptot, { bold: true, size: 17 }), t("", {}), t("", {})]
    ], { header: true, right: [2, 3, 4] }),
    P("Click a shop name to open the product page. 'verified' = product page re-checked 7–8 Dec 2026 (stock and delivery to NL in the notes); 'estimate' = no single product page, price estimated.", { color: MUTED, size: 16, before: 60, after: 120 }),
    H1("Logistics: route L2 step by step"),
    ...p.route.map(s => new Paragraph({ numbering: { reference: "steps", level: 0 }, spacing: { after: 60 }, children: [t(s, { size: 19 })] })),
    ...(p.assembly ? [
      H1("Assembly in the Netherlands"),
      P(p.assembly.summary, { size: 19, after: 80 }), P("Build route: " + p.assembly.route, { size: 19, after: 80 }), P("Time: " + p.assembly.hours + ". Skill: " + p.assembly.skill, { size: 19, after: 120 }),
      ...(p.assembly.order && p.assembly.order.length ? [P("Ordering and delivery", { bold: true, size: 19, after: 60, keepNext: true }), ...bullets(p.assembly.order, "dots")] : []),
      P("Build routes compared", { bold: true, size: 19, after: 60, keepNext: true }), ...bullets(p.assembly.routes, "dots"),
      P("Build order", { bold: true, size: 19, before: 120, after: 60, keepNext: true }),
      table([2300, 1300, W - 3600], [["Step", "Time · skill", "How"].map(h => t(h, { bold: true, size: 17 })), ...p.assembly.steps.map(r => [t(r[0], { size: 17, bold: true }), t(r[1], { size: 17 }), t(r[2], { size: 16 })])], { header: true }),
      P("Differences for " + p.id, { bold: true, size: 19, before: 160, after: 60, keepNext: true }), ...bullets(p.assembly.differences, "dots"),
      P("Tools and consumables (one-time, not in the parts list above)", { bold: true, size: 19, before: 120, after: 60, keepNext: true }),
      table([W - 3300, 1100, 2200], [["Tool", "€", "Status"].map(h => t(h, { bold: true, size: 17 })), ...p.assembly.tools.map(r => [t(r[0], { size: 17 }), t(r[1], { size: 17 }), t(r[2], { size: 15, color: MUTED })])], { header: true, right: [1] }),
      P("Safety", { bold: true, size: 19, before: 160, after: 60, keepNext: true }), ...bullets(p.assembly.safety, "dots"),
      P("QA before shipping to Aruba", { bold: true, size: 19, before: 120, after: 60, keepNext: true }), ...bullets(p.assembly.qa, "dots"),
    ] : []),
    H1("Requirement levels"), ...bullets(p.req, "dots"),
    H1("Risks and open items"), ...bullets(p.risks, "dots"),
    H1("Sources"),
    ...p.sources.map(([txt, url]) => new Paragraph({ numbering: { reference: "dots", level: 0 }, spacing: { after: 40 }, children: [t(txt + " — ", { size: 16, color: MUTED }), link(url.length > 90 ? url.slice(0, 87) + "…" : url, url)] })),
  ];
  const doc = new Document({
    creator: "Cascabel", title: p.title, description: p.summary,
    styles: { default: { document: { run: { font: "Arial", size: 20 } } },
      paragraphStyles: [
        { id: "Title", name: "Title", basedOn: "Normal", run: { font: "Arial", size: 36, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "Arial", size: 26, bold: true, color: INK }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 0 } }] },
    numbering: { config: [
      { reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] },
      { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] },
      { reference: "steps2", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t(`Cascabel · ${p.name || p.id} · ordering guide & build pack · page `, { size: 15, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 15, color: MUTED })] })] }) },
      children: kids }] });
  Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(outDir, p.file + ".docx"), b); console.log("docx", p.file, b.length); });
}
