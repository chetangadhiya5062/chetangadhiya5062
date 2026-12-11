import { ANIM_CSS, Doc, measure, r1 } from "./svg.mjs";

/** 06 · Serve: NeuroFlow AI's six-layer platform, drawn like the portfolio's SystemDesign section. */
export function system(theme, layers) {
  const W = 1200, ROW = 62, GAP = 10, H = layers.length * (ROW + GAP) + 48;
  const t = theme;
  const d = new Doc(W, H, theme, {
    title: "How an AI platform is put together: NeuroFlow AI's six layers",
    desc: layers.map((l) => `${l.n} ${l.name}: ${l.nodes.join(", ")}`).join(". ") + ". Requests flow down through the layers; dependencies point inward.",
  });
  d.css = ANIM_CSS;
  layers.forEach((l, i) => {
    const y = 1 + i * (ROW + GAP);
    d.raw(`<g class="rise" style="--i:${i};--d:.1s">`);
    d.raw(`<rect x="1" y="${y}" width="${W - 2}" height="${ROW}" rx="14" fill="${t.surface}" stroke="${l.n === "L4" ? t.lime : t.line}" stroke-opacity="${l.n === "L4" ? 0.45 : 1}"/>`);
    d.text(l.n, { font: "mono", size: 12, x: 24, y: y + 37, fill: t.lime });
    d.text(l.name, { font: "displayM", size: 17, x: 58, y: y + 38, fill: t.ink });
    let x = 270;
    l.nodes.forEach((n, k) => {
      const w = measure(n, "mono", 12) + 26;
      d.raw(`<g class="pop" style="--i:${k};--d:${(0.4 + i * 0.12).toFixed(2)}s"><rect x="${r1(x)}" y="${y + 16}" width="${r1(w)}" height="30" rx="8" fill="${t.base}" stroke="${t.line}"/></g>`);
      d.text(n, { font: "mono", size: 12, x: x + 13, y: y + 35, fill: t.ink, attr: `class="pop" style="--i:${k};--d:${(0.4 + i * 0.12).toFixed(2)}s"` });
      x += w + 10;
    });
    d.raw("</g>");
  });
  // a request travelling down the stack
  const rail = `M${W - 26},${14} V${layers.length * (ROW + GAP) - 18}`;
  d.raw(`<path d="${rail}" stroke="${t.line}" stroke-width="1.4" class="flow"/>`);
  d.raw(`<circle r="4" fill="${t.cyan}" opacity="0"><animateMotion dur="4s" begin="1s" repeatCount="indefinite" path="${rail}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="4s" begin="1s" repeatCount="indefinite"/></circle>`);
  d.text("REQUESTS FLOW DOWN THROUGH THE LAYERS. DEPENDENCIES POINT INWARD.", { font: "mono", size: 11, x: 4, y: H - 18, fill: t.muted, ls: 1.4 });
  return d.toString();
}
