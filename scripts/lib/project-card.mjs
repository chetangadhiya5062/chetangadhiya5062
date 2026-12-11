import { ANIM_CSS, Doc, measure, r1, wrap } from "./svg.mjs";

/** 05 · Act: one card per project, styled like the portfolio's project cards. */
export function projectCard(theme, p) {
  const W = 440, H = 250;
  const d = new Doc(W, H, theme, {
    title: `${p.name} — ${p.kicker}`,
    desc: `${p.oneLiner} Stack: ${p.stack.join(", ")}. ${p.metric.value} ${p.metric.label}.`,
  });
  d.css = ANIM_CSS;
  const t = theme;
  const base = ((p.index - 1) % 2) * 0.15;

  d.raw(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.surface}" stroke="${p.featured ? t.lime : t.line}" stroke-opacity="${p.featured ? 0.4 : 1}"/>`);
  // the site's oversized index numeral, bleeding off the top-right corner
  d.defs.push(`<clipPath id="cc"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15"/></clipPath>`);
  d.raw(`<g clip-path="url(#cc)">`);
  d.text(String(p.index).padStart(2, "0"), { font: "displayB", size: 132, x: W + 4, y: 92, fill: t.line, anchor: "end", opacity: t.name === "dark" ? 0.75 : 0.8 });
  d.raw("</g>");

  let kx = 22;
  if (p.featured) {
    const fw = measure("FEATURED", "mono", 9, 1.4) + 18;
    d.raw(`<rect x="${kx}" y="20" width="${r1(fw)}" height="19" rx="9.5" fill="none" stroke="${t.lime}" stroke-opacity="0.55"/>`);
    d.text("FEATURED", { font: "mono", size: 9, x: kx + 9, y: 33, fill: t.lime, ls: 1.4 });
    kx += fw + 10;
  }
  const kick = p.kicker.toUpperCase();
  d.text(measure(kick, "mono", 10, 1.2) > W - kx - 30 ? kick.split(" · ").slice(0, 2).join(" · ") : kick, { font: "mono", size: 10, x: kx, y: 33, fill: t.lime, ls: 1.2, attr: `class="fade" style="--d:${base}s"` });
  d.text(p.name, { font: "displayB", size: 26, x: 22, y: 72, fill: t.ink, attr: `class="rise" style="--d:${base + 0.1}s"` });

  wrap(p.oneLiner.replace(/\s*→\s*/g, " to "), "body", 13, W - 48).slice(0, 3).forEach((line, i) =>
    d.text(line, { font: "body", size: 13, x: 22, y: 98 + i * 19, fill: t.muted, attr: `class="rise" style="--d:${base + 0.2 + i * 0.08}s"` }),
  );

  // metric, the way the site shows its numbers: large and amber, with a quiet caption
  d.text(p.metric.value, { font: "displayB", size: 26, x: 22, y: 180, fill: t.lime, attr: `class="rise" style="--d:${base + 0.6}s"` });
  const mw = measure(p.metric.value, "displayB", 26);
  const cap = wrap(p.metric.label, "mono", 10, W - 60 - mw).slice(0, 2);
  cap.forEach((ln, i) =>
    d.text(ln, { font: "mono", size: 10, x: 22 + mw + 12, y: cap.length === 1 ? 176 : 169 + i * 13, fill: t.muted, attr: `class="fade" style="--d:${base + 0.8}s"` }),
  );

  // stack chips
  let cx = 22, ci = 0;
  const cy = 202;
  p.stack.forEach((s) => {
    const w = measure(s, "mono", 10) + 20;
    if (cx + w > W - 22) return;
    d.raw(`<g class="pop" style="--i:${ci++};--d:${base + 0.9}s"><rect x="${r1(cx)}" y="${cy}" width="${r1(w)}" height="24" rx="12" fill="none" stroke="${t.line}"/></g>`);
    d.text(s, { font: "mono", size: 10, x: cx + 10, y: cy + 16, fill: t.muted, attr: `class="pop" style="--i:${ci - 1};--d:${base + 0.9}s"` });
    cx += w + 6;
  });

  // a soft light sweep crosses the card now and then (offset per card so they never sync)
  d.defs.push(`<linearGradient id="shine" x1="0" x2="1"><stop offset="0" stop-color="${t.lime}" stop-opacity="0"/><stop offset="0.5" stop-color="${t.lime}" stop-opacity="${t.name === "dark" ? 0.07 : 0.12}"/><stop offset="1" stop-color="${t.lime}" stop-opacity="0"/></linearGradient>`);
  d.raw(`<g clip-path="url(#cc)"><rect class="sweep" style="--i:${p.index};--w:${W + 20}px" x="0" y="0" width="120" height="${H}" fill="url(#shine)" transform="skewX(-18)"/></g>`);
  return d.toString();
}
