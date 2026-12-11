import { ANIM_CSS, Doc, measure, r1, wrap } from "./svg.mjs";

/** 04 · Reason: each role drawn as an agent run (plan → tool → observe → output), like the portfolio's traces. */
export function experience(theme, roles) {
  const W = 1200, GAP = 24, CW = (W - GAP) / 2, PAD = 26, KW = 74, TW = CW - PAD * 2 - KW;
  const t = theme;
  const color = { plan: t.cyan, tool: t.tool, observe: t.observe, output: t.lime };
  const kindOf = (n, k) => (n === 1 ? "output" : k === 0 ? "plan" : k === n - 1 ? "output" : k % 2 ? "tool" : "observe");

  const cards = roles.map((r, i) => {
    const steps = r.bullets.map((b, k) => ({ kind: kindOf(r.bullets.length, k), lines: wrap(b, "body", 14, TW) }));
    const h = 112 + steps.reduce((a, s) => a + s.lines.length * 21 + 14, 0) + (r.repo ? 30 : 6);
    return { r, i, steps, h };
  });
  const rowH = [];
  for (let i = 0; i < cards.length; i += 2) rowH.push(Math.max(cards[i].h, cards[i + 1]?.h ?? 0));
  const H = rowH.reduce((a, b) => a + b, 0) + GAP * (rowH.length - 1) + 2;

  const d = new Doc(W, H, theme, {
    title: "Experience as agent traces",
    desc: roles.map((r) => `${r.period}: ${r.title}, ${r.org}. ${r.bullets.join(" ")}`).join(" "),
  });
  d.css = ANIM_CSS;

  cards.forEach(({ r, i, steps }) => {
    const row = Math.floor(i / 2);
    const x = 1 + (i % 2) * (CW + GAP), y = 1 + rowH.slice(0, row).reduce((a, b) => a + b + GAP, 0), h = rowH[row];
    d.raw(`<g class="rise" style="--i:${i};--d:.1s">`);
    d.raw(`<rect x="${r1(x)}" y="${y}" width="${r1(CW - 2)}" height="${h - 2}" rx="16" fill="${t.surface}" stroke="${i === 0 ? t.lime : t.line}" stroke-opacity="${i === 0 ? 0.45 : 1}"/>`);
    d.text(`RUN #${String(roles.length - i).padStart(2, "0")} · ${r.period.toUpperCase()}`, { font: "mono", size: 11, x: x + PAD, y: y + 34, fill: t.lime, ls: 1.4 });
    const pw = measure("status: done", "mono", 11) + 24;
    d.raw(`<rect x="${r1(x + CW - PAD - pw)}" y="${y + 18}" width="${r1(pw)}" height="24" rx="12" fill="none" stroke="${t.lime}" stroke-opacity="0.45"/>`);
    d.text("status: done", { font: "mono", size: 11, x: x + CW - PAD - pw + 12, y: y + 34, fill: t.lime });
    d.text(r.title, { font: "displayB", size: 22, x: x + PAD, y: y + 68, fill: t.ink });
    d.text(`${r.org}${r.place ? ` · ${r.place}` : ""}`, { font: "body", size: 13, x: x + PAD, y: y + 90, fill: t.muted });
    d.raw(`<path d="M${r1(x + PAD)},${y + 104} H${r1(x + CW - PAD)}" stroke="${t.line}"/>`);
    let sy = y + 130;
    steps.forEach((s, k) => {
      const g = `class="fade" style="--i:${k};--d:${(0.5 + i * 0.15).toFixed(2)}s"`;
      d.text(s.kind.toUpperCase(), { font: "mono", size: 11, x: x + PAD, y: sy, fill: color[s.kind], ls: 1.2, attr: g });
      s.lines.forEach((ln, j) => d.text(ln, { font: "body", size: 14, x: x + PAD + KW, y: sy + j * 21, fill: t.muted, attr: g }));
      sy += s.lines.length * 21 + 14;
    });
    if (r.repo) {
      const w = d.text("VIEW THE WORK", { font: "mono", size: 11, x: x + PAD, y: y + h - 22, fill: t.cyan, ls: 1.2 });
      d.arrow(x + PAD + w + 6, y + h - 22, "ne", t.cyan, 7);
    }
    d.raw("</g>");
  });
  return d.toString();
}
