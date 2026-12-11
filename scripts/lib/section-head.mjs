import { ANIM_CSS, Doc, measure } from "./svg.mjs";

/**
 * Section heading, drawn like the portfolio's SectionHead: a mono "05 — ACT · ATTENTION" label, then a serif
 * title whose accent word is italic amber. Transparent background so it sits on GitHub's own page colour.
 * `title` is a string where the accent is wrapped in *asterisks*, e.g. "It never stops *training*."
 */
export function sectionHead(theme, { n, layer, title }) {
  const W = 1200, H = 118;
  const plain = title.replace(/\*/g, "");
  const d = new Doc(W, H, theme, { title: `${n} · ${layer} — ${plain}`, desc: plain });
  d.css = ANIM_CSS;
  const t = theme;

  let x = 4;
  x += d.text(n, { font: "mono", size: 14, x, y: 22, fill: t.lime, ls: 2, attr: 'class="fade"' }) + 14;
  d.raw(`<rect class="fade" x="${x}" y="16.5" width="44" height="1.2" fill="${t.line}"/>`);
  x += 58;
  d.text(layer.toUpperCase(), { font: "mono", size: 14, x, y: 22, fill: t.muted, ls: 2, attr: 'class="fade" style="--d:.1s"' });

  // words stream in token by token, like the site's headings
  const words = [];
  title.split(/(\*[^*]+\*)/).filter(Boolean).forEach((chunk) => {
    const em = chunk.startsWith("*");
    chunk.replace(/\*/g, "").split(/\s+/).filter(Boolean).forEach((w) => words.push({ s: w, em }));
  });
  // punctuation right after an accent word ("*training*.") is its own chunk: join it to that word without a space
  const parts = [];
  words.forEach((w) => {
    const prev = parts.at(-1);
    if (!w.em && /^[.,!?]+$/.test(w.s) && prev) {
      prev.gap = false;
      parts.push({ s: w.s, font: "serif", fill: t.ink, kernIn: prev.font === "serifI" });
    } else parts.push({ s: w.s, font: w.em ? "serifI" : "serif", fill: w.em ? t.lime : t.ink });
  });
  let size = 60;
  const total = () => parts.reduce((a, p) => a + measure(p.s, p.font, size) + (p.gap === false ? 0 : measure(" ", p.font, size)), 0);
  while (total() > W - 12 && size > 36) size -= 2;
  d.runs(parts, { x: 2, y: 92, size, attr: (i) => `class="rise" style="--i:${i};--d:.2s"` });
  return d.toString();
}
