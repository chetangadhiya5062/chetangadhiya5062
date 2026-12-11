import { ANIM_CSS, Doc, measure, r1, wrap } from "./svg.mjs";

// Cluster colours from the portfolio's concepts.ts; light variants are darkened for contrast on paper.
const CLUSTER = {
  model: { label: "Models", dark: "#f2b05e", light: "#9a560b" },
  retrieval: { label: "Retrieval", dark: "#5fd0b8", light: "#0f6e66" },
  agent: { label: "Agents", dark: "#ff8a65", light: "#b4441f" },
  platform: { label: "Platform", dark: "#8fa8ff", light: "#4152b8" },
  data: { label: "Data", dark: "#e58fc0", light: "#a3367a" },
  craft: { label: "Craft", dark: "#9b9486", light: "#655e52" },
};
// The concepts the map "hovers" in turn, and how many neighbours each one lights up.
const TOUR = ["rag", "agents", "llm", "embeddings", "rl", "mcp"];
const K = 5, SLOT = 4.5;

/**
 * 02 · Embed: the portfolio's latent links, playing on their own. GitHub runs no JavaScript and images cannot be
 * hovered, so the map visits a few concepts in turn: each lights up its nearest neighbours with their real cosine
 * similarity (all-MiniLM-L6-v2, from the portfolio's build step). Reduced motion shows the first concept, lit.
 */
export function latentMap(theme, data) {
  const W = 1200, H = 540;
  const t = theme;
  const col = (id) => CLUSTER[id][t.name];
  const nodes = data.nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const MX = 40, MY = 84, MW = 680, MH = 384, RIGHT = 772;
  const P = (n) => ({ x: MX + n.x * MW, y: MY + n.y * MH });
  const tour = TOUR.filter((id) => byId.has(id));
  const period = tour.length * SLOT;

  const d = new Doc(W, H, theme, {
    title: "What I know, as a map: concept embeddings with their nearest neighbours",
    desc: `${nodes.length} concepts embedded with ${data.model} and projected to 2-D. ` + tour.map((id) => {
      const n = byId.get(id);
      return `${n.label} is closest to ${n.near.slice(0, K).map(([j, c]) => `${byId.get(j)?.label ?? j} (cos ${c.toFixed(2)})`).join(", ")}`;
    }).join(". ") + ".",
  });
  const a = (SLOT / period) * 100;
  d.css = ANIM_CSS + `
@keyframes ph{0%{opacity:0}${r1(a * 0.06)}%{opacity:1}${r1(a * 0.94)}%{opacity:1}${r1(a)}%{opacity:0}100%{opacity:0}}
@keyframes draw{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}
.ph{opacity:0;animation:ph ${period}s linear infinite backwards;animation-delay:calc(var(--s)*${SLOT}s + 1s)}
.ph.p0{opacity:1}
.ln{stroke-dasharray:var(--len);animation:draw .7s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--s)*${SLOT}s + 1.15s + var(--k)*.08s)}
.dim{animation:none}`;

  d.raw(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.base}" stroke="${t.line}"/>`);
  d.raw(`<circle class="pulse" cx="34" cy="38" r="3.5" fill="${t.lime}"/>`);
  d.text(`LATENT SPACE · ${nodes.length} CONCEPTS · ${data.model.toUpperCase()} · ${data.dim}-D TO 2-D`, { font: "mono", size: 11, x: 48, y: 42, fill: t.muted, ls: 1.4 });

  // --- base map: every concept as a dot, labels placed greedily so they never collide ----------
  const boxes = [];
  const hit = (b) => boxes.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h);
  const tourSet = new Set(tour);
  const order = [...nodes].sort((p, q) => (tourSet.has(q.id) ? 1 : 0) - (tourSet.has(p.id) ? 1 : 0));
  const labelPos = new Map();
  for (const n of order) {
    const p = P(n), w = measure(n.label, "mono", 10) + 4;
    const tries = [[7, 3.5], [-7 - w, 3.5], [-w / 2, -8], [-w / 2, 15]];
    for (const [dx, dy] of tries) {
      const b = { x: p.x + dx - 2, y: p.y + dy - 9, w: w + 2, h: 12 };
      if (!hit(b) && b.x > 20 && b.x + b.w < RIGHT && b.y > 56) { boxes.push(b); labelPos.set(n.id, { x: p.x + dx, y: p.y + dy }); break; }
    }
  }
  nodes.forEach((n, i) => {
    const p = P(n);
    d.raw(`<circle class="pop" style="--i:${(i * 0.15).toFixed(2)}" cx="${r1(p.x)}" cy="${r1(p.y)}" r="3" fill="${col(n.cluster)}" fill-opacity="0.55"/>`);
  });
  labelPos.forEach((lp, id) => d.text(byId.get(id).label, { font: "mono", size: 10, x: lp.x, y: lp.y, fill: t.muted, opacity: 0.75 }));

  // --- one phase per toured concept ----------------------------------------------------------
  const PX = 790, PW = W - PX - 34;
  tour.forEach((id, s) => {
    const n = byId.get(id), p = P(n), c = col(n.cluster);
    const near = n.near.filter(([j]) => byId.has(j)).slice(0, K);
    d.raw(`<g class="ph p${s}" style="--s:${s}">`);
    // fade the rest of the map, like the site does while a term is hovered
    d.raw(`<rect x="${MX - 14}" y="${MY - 16}" width="${MW + 52}" height="${MH + 34}" fill="${t.base}" fill-opacity="0.72"/>`);
    near.forEach(([j, cos], k) => {
      const q = P(byId.get(j));
      d.raw(`<path d="M${r1(p.x)},${r1(p.y)}L${r1(q.x)},${r1(q.y)}" stroke="${c}" stroke-width="${r1(0.8 + cos * 1.6)}" stroke-opacity="${r1(0.35 + cos * 0.6)}"/>`);
    });
    // labels pushed outward from the source, never overlapping each other or the source chip
    const taken = [];
    const free = (b) => b.x > 24 && b.x + b.w < RIGHT && b.y > 58 && b.y + b.h < MY + MH + 18 && !taken.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h);
    const sw = measure(n.label, "monoM", 12) + 14;
    const src = { x: Math.min(Math.max(p.x - sw / 2, 24), RIGHT - sw), y: p.y - 28 < 58 ? p.y + 10 : p.y - 28, w: sw, h: 20 };
    taken.push(src, { x: p.x - 8, y: p.y - 8, w: 16, h: 16 });
    near.forEach(([j, cos]) => {
      const m = byId.get(j), q = P(m), mc = col(m.cluster);
      const text = `${m.label} · ${cos.toFixed(2)}`;
      const lw = measure(text, "mono", 11) + 12;
      let ang = Math.atan2(q.y - p.y, q.x - p.x);
      if (!isFinite(ang) || (q.x === p.x && q.y === p.y)) ang = 0;
      let box = null;
      outer: for (let r = 16; r < 220; r += 10)
        for (const da of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
          const cx = q.x + Math.cos(ang + da) * r, cy = q.y + Math.sin(ang + da) * r;
          const b = { x: cx - lw / 2, y: cy - 9, w: lw, h: 18 };
          if (free(b)) { box = b; break outer; }
        }
      if (!box) box = { x: q.x + 8, y: q.y - 9, w: lw, h: 18 };
      taken.push(box);
      const ex = Math.max(box.x, Math.min(q.x, box.x + box.w)), ey = Math.max(box.y, Math.min(q.y, box.y + box.h));
      d.raw(`<path d="M${r1(q.x)},${r1(q.y)}L${r1(ex)},${r1(ey)}" stroke="${mc}" stroke-opacity="0.5" stroke-dasharray="2 3"/>`);
      d.raw(`<circle cx="${r1(q.x)}" cy="${r1(q.y)}" r="7" fill="none" stroke="${mc}" stroke-opacity="0.6"/><circle cx="${r1(q.x)}" cy="${r1(q.y)}" r="4" fill="${mc}"/>`);
      d.raw(`<rect x="${r1(box.x)}" y="${r1(box.y)}" width="${r1(lw)}" height="18" rx="5" fill="${t.surface}" stroke="${mc}" stroke-opacity="0.6"/>`);
      const w1 = d.text(m.label, { font: "mono", size: 11, x: box.x + 6, y: box.y + 13, fill: t.ink });
      d.text(` · ${cos.toFixed(2)}`, { font: "mono", size: 11, x: box.x + 6 + w1, y: box.y + 13, fill: t.cyan });
    });
    // the source term
    d.raw(`<circle class="pulse" cx="${r1(p.x)}" cy="${r1(p.y)}" r="13" fill="${c}" fill-opacity="0.22"/><circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="6" fill="${c}"/>`);
    d.raw(`<rect x="${r1(src.x)}" y="${r1(src.y)}" width="${r1(sw)}" height="20" rx="5" fill="${c}"/>`);
    d.text(n.label, { font: "monoM", size: 12, x: src.x + 7, y: src.y + 14.5, fill: t.onLime });

    // side panel: the "hover card"
    d.raw(`<rect x="${PX}" y="62" width="${PW}" height="${H - 124}" rx="16" fill="${t.surface}" stroke="${t.line}"/>`);
    d.text(`${CLUSTER[n.cluster].label.toUpperCase()} · CONCEPT ${String(nodes.indexOf(n) + 1).padStart(2, "0")}`, { font: "mono", size: 10, x: PX + 22, y: 92, fill: c, ls: 1.4 });
    let ts = 42;
    while (measure(n.label, "serifI", ts) > PW - 44 && ts > 26) ts -= 2;
    d.text(n.label, { font: "serifI", size: ts, x: PX + 22, y: 138, fill: t.lime });
    wrap(n.def, "body", 13, PW - 44).slice(0, 4).forEach((ln, k) => d.text(ln, { font: "body", size: 13, x: PX + 22, y: 166 + k * 19, fill: t.muted }));
    d.text("NEAREST NEIGHBOURS", { font: "mono", size: 10, x: PX + 22, y: 262, fill: t.muted, ls: 1.4 });
    near.forEach(([j, cos], k) => {
      const m = byId.get(j), y = 290 + k * 34;
      d.raw(`<circle cx="${PX + 27}" cy="${y - 4}" r="3.5" fill="${col(m.cluster)}"/>`);
      d.text(m.label, { font: "mono", size: 12, x: PX + 38, y, fill: t.ink });
      d.text(cos.toFixed(2), { font: "mono", size: 12, x: PX + PW - 22, y, fill: t.cyan, anchor: "end" });
      const bw = PW - 60;
      d.raw(`<rect x="${PX + 38}" y="${y + 7}" width="${bw}" height="3" rx="1.5" fill="${t.line}"/><rect class="grow" style="--i:${k}" x="${PX + 38}" y="${y + 7}" width="${r1(bw * cos)}" height="3" rx="1.5" fill="${col(m.cluster)}"/>`);
    });
    d.raw("</g>");
  });

  // progress ticks for the tour + legend
  const lx0 = 34, ly = H - 26;
  let lx = lx0;
  Object.entries(CLUSTER).forEach(([k, v]) => {
    d.raw(`<circle cx="${lx + 4}" cy="${ly - 4}" r="4" fill="${v[t.name]}"/>`);
    lx += 14 + d.text(v.label, { font: "mono", size: 11, x: lx + 14, y: ly, fill: t.muted }) + 18;
  });
  d.text("lines: nearest neighbours by cosine similarity · real scores, no made-up numbers", { font: "mono", size: 11, x: W - 34, y: ly, fill: t.muted, anchor: "end" });
  return d.toString();
}
