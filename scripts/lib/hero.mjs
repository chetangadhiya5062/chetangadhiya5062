import { ANIM_CSS, Doc, measure, r1 } from "./svg.mjs";

const clip = (s, max) => (s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s);

/** Deterministic pseudo-random so the artwork is stable between builds. */
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

function ago(iso, now) {
  const s = Math.max(0, (new Date(now) - new Date(iso)) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  if (s < 86400 * 60) return `${Math.round(s / 86400)}d ago`;
  return `${Math.round(s / (86400 * 30))}mo ago`;
}

// Same tokens and (illustrative) probabilities as the portfolio's decoding hero.
const NAME = [["Chet", 0.94], ["an", 0.97], ["Gadh", 0.88], ["iya", 0.99]];
const GADH_CANDS = [["Gadh", 0.88], ["Gand", 0.05], ["Gad", 0.04], ["Gat", 0.03]];

/** 01 · Decode: the name is produced token by token, with a live telemetry card beside it. */
export function hero(theme, feed) {
  const W = 1200, H = 400;
  const d = new Doc(W, H, theme, {
    title: "Chetan Gadhiya — AI Engineer",
    desc: "AI Engineer: agentic systems, RAG and LLMs built for production. The name is decoded token by token with its sampling probabilities, beside a live telemetry card.",
  });
  const t = theme;
  d.css = ANIM_CSS + `
@keyframes cands{0%{opacity:0;transform:translateY(6px)}12%,70%{opacity:1;transform:none}100%{opacity:0}}
.cands{opacity:0;animation:cands 2.6s ease-out backwards;animation-delay:1.25s}
.dtk{animation:fade .35s ease-out backwards;animation-delay:calc(var(--i,0)*.38s + .6s)}
.orb{animation:spin 60s linear infinite;transform-origin:${1000}px ${150}px}
@keyframes spin{to{transform:rotate(360deg)}}`;

  d.raw(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="${t.base}" stroke="${t.line}"/>`);

  // --- background: a faint field of points, like the site's HeroField --------------------------
  const rand = rng(7);
  const pts = [];
  for (let y = 24; y < H - 12; y += 22) for (let x = 24; x < W - 12; x += 22) if (rand() < 0.5) pts.push(`M${x} ${y}h0`);
  d.raw(`<path d="${pts.join("")}" stroke="${t.faint}" stroke-width="1.6" stroke-linecap="round" opacity="${t.name === "dark" ? 0.55 : 0.6}"/>`);
  // orbit rings behind the telemetry card (HeroOrb)
  d.raw(`<g class="orb" fill="none">${[150, 118, 86].map((rr, i) => `<circle cx="1000" cy="150" r="${rr}" stroke="${i === 1 ? t.lime : t.line}" stroke-opacity="${i === 1 ? 0.35 : 0.9}" stroke-dasharray="${i === 1 ? "2 7" : "none"}"/>`).join("")}<circle cx="1000" cy="${150 - 118}" r="4" fill="${t.lime}"/><circle cx="${1000 + 150}" cy="150" r="3" fill="${t.cyan}"/></g>`);

  // --- prompt line ------------------------------------------------------------------------------
  let x = 52;
  x += d.text("01", { font: "mono", size: 12, x, y: 50, fill: t.lime, ls: 1.8, attr: 'class="fade"' }) + 12;
  d.raw(`<rect class="fade" x="${x}" y="45.5" width="34" height="1" fill="${t.line}"/>`);
  d.text("DECODE", { font: "mono", size: 12, x: x + 46, y: 50, fill: t.muted, ls: 1.8, attr: 'class="fade"' });
  const q = "who builds production RAG and agentic systems?";
  d.text("›", { font: "mono", size: 15, x: 52, y: 86, fill: t.lime });
  let qx = 70;
  q.split(" ").forEach((w, i) => {
    qx += d.text(w, { font: "mono", size: 15, x: qx, y: 86, fill: t.muted, attr: `class="fade" style="--i:${(i * 0.6).toFixed(1)}"` }) + measure(" ", "mono", 15);
  });

  // --- the name, decoded token by token (serif, accent line italic amber) -----------------------
  const size = 112;
  const line1 = [NAME[0][0], NAME[1][0]], line2 = [NAME[2][0], NAME[3][0]];
  let nx = 48;
  line1.forEach((tok, i) => (nx += d.text(tok, { font: "serif", size, x: nx, y: 188, fill: t.ink, attr: `class="dtk" style="--i:${i}"` })));
  nx = 48;
  const gadhX = nx;
  line2.forEach((tok, i) => (nx += d.text(tok, { font: "serifI", size, x: nx, y: 284, fill: t.lime, attr: `class="dtk" style="--i:${i + 2}"` })));
  d.raw(`<rect class="cr last" style="--i:12" x="${r1(nx + 10)}" y="214" width="12" height="70" fill="${t.lime}" opacity=".9"/>`);

  // candidate box shown while "Gadh" is being sampled
  const bx = gadhX + 250, by = 200;
  d.raw(`<g class="cands"><rect x="${bx}" y="${by}" width="170" height="${GADH_CANDS.length * 22 + 14}" rx="8" fill="${t.surface}" stroke="${t.line}"/>`);
  GADH_CANDS.forEach(([w, p], k) => {
    const yy = by + 22 + k * 22;
    d.text(w, { font: "mono", size: 11, x: bx + 12, y: yy, fill: k ? t.muted : t.ink });
    d.text(p.toFixed(2), { font: "mono", size: 11, x: bx + 158, y: yy, fill: t.muted, anchor: "end" });
    d.raw(`<rect x="${bx + 12}" y="${yy + 5}" width="146" height="2" rx="1" fill="${t.line}"/><rect x="${bx + 12}" y="${yy + 5}" width="${r1(146 * p)}" height="2" rx="1" fill="${k ? t.muted : t.lime}"/>`);
  });
  d.raw("</g>");

  // probability chips
  let cx = 52;
  NAME.forEach(([tok, p], i) => {
    const w = measure(tok, "mono", 12) + measure(` p=${p.toFixed(2)}`, "mono", 12) + 22;
    d.raw(`<g class="pop" style="--i:${i};--d:2.2s"><rect x="${r1(cx)}" y="306" width="${r1(w)}" height="26" rx="6" fill="${t.surface}" stroke="${t.line}"/></g>`);
    const tw = d.text(tok, { font: "mono", size: 12, x: cx + 11, y: 323, fill: t.ink, attr: `class="pop" style="--i:${i};--d:2.2s"` });
    d.text(` p=${p.toFixed(2)}`, { font: "mono", size: 12, x: cx + 11 + tw, y: 323, fill: t.cyan, attr: `class="pop" style="--i:${i};--d:2.2s"` });
    cx += w + 8;
  });
  d.raw(`<g class="fade" style="--d:2.6s">`);
  d.arrow(cx + 6, 319, "w", t.muted, 9);
  d.raw("</g>");
  d.text("sampled token · probability", { font: "mono", size: 12, x: cx + 22, y: 323, fill: t.muted, attr: 'class="fade" style="--d:2.6s"' });

  // role line
  const role = [
    { s: "AI Engineer —", font: "display", fill: t.ink },
    { s: "agentic systems, RAG & LLMs built for", font: "display", fill: t.ink },
    { s: "production.", font: "display", fill: t.lime },
  ];
  d.runs(role, { x: 52, y: 370, size: 24, attr: (i) => `class="fade" style="--d:${(2.8 + i * 0.25).toFixed(2)}s"` });

  // --- live telemetry card --------------------------------------------------------------------
  const s = feed.stats;
  const commit = feed.latest.find((it) => it.type === "github");
  const post = feed.latest.find((it) => it.type !== "github");
  const rows = [
    ["status", feed.profile.openToWork ? "open to work" : "heads down"],
    ["now", clip(feed.profile.status?.trim() || "building agentic systems", 30)],
    ...(commit ? [["last commit", ago(commit.date, feed.generatedAt)]] : []),
    ...(s.githubContributions365 > 0 ? [["commits, 365d", String(s.githubContributions365)]] : []),
    ["leetcode solved", String(s.leetcodeSolved)],
    ...(post ? [[post.type === "medium" ? "latest article" : "latest post", ago(post.date, feed.generatedAt)]] : []),
  ];
  const CX = 836, CY = 52, CW = 328, RH = 34;
  const CH = 56 + rows.length * RH + 36;
  d.raw(`<g class="rise" style="--d:1.4s"><rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="16" fill="${t.surface}" stroke="${t.line}"/>`);
  d.raw(`<circle class="pulse" cx="${CX + 26}" cy="${CY + 30}" r="3.5" fill="${t.lime}"/>`);
  d.text("LIVE TELEMETRY", { font: "mono", size: 11, x: CX + 38, y: CY + 34, fill: t.muted, ls: 1.6 });
  rows.forEach(([k, v], i) => {
    const y = CY + 56 + i * RH;
    d.raw(`<path d="M${CX + 22},${y} H${CX + CW - 22}" stroke="${t.line}"/>`);
    d.text(k.toUpperCase(), { font: "mono", size: 11, x: CX + 22, y: y + 22, fill: t.muted, ls: 1 });
    d.text(v, { font: "mono", size: 12, x: CX + CW - 22, y: y + 22, fill: k === "status" && feed.profile.openToWork ? t.lime : t.ink, anchor: "end" });
  });
  d.text("Gandhinagar, Gujarat, India", { font: "mono", size: 11, x: CX + 22, y: CY + CH - 18, fill: t.muted });
  d.raw("</g>");
  return d.toString();
}
