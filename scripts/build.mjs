// Generates the profile README + SVG assets. Safe by design: if no data can be loaded it changes nothing and exits 0.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES } from "./lib/svg.mjs";
import { hero } from "./lib/hero.mjs";
import { experience } from "./lib/experience.mjs";
import { projectCard } from "./lib/project-card.mjs";
import { stats } from "./lib/stats.mjs";
import { skills } from "./lib/skills.mjs";
import { loadFeed } from "./lib/feed.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const S = JSON.parse(fs.readFileSync(path.join(root, "data", "static.json"), "utf8"));
const out = (rel, content) => {
  const f = path.join(root, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const prev = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
  if (prev !== content) fs.writeFileSync(f, content);
  return prev !== content;
};

const loaded = await loadFeed();
if (!loaded) {
  console.log("No data available: keeping existing files untouched.");
  process.exit(0);
}
const { feed, via } = loaded;
console.log(`feed via ${via}, generated ${feed.generatedAt}`);

// ---------- SVG assets (dark + light) -----------------------------------------------------------
let changed = 0;
for (const theme of Object.values(THEMES)) {
  const n = theme.name;
  changed += out(`assets/hero-${n}.svg`, hero(theme, feed));
  changed += out(`assets/experience-${n}.svg`, experience(theme, S.experience));
  changed += out(`assets/stats-${n}.svg`, stats(theme, feed));
  changed += out(`assets/skills-${n}.svg`, skills(theme, S.skills));
  for (const p of S.projects) changed += out(`assets/projects/${p.slug}-${n}.svg`, projectCard(theme, p));
}

// ---------- README -------------------------------------------------------------------------------
const pic = (name, alt, extra = "") =>
  `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${name}-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="${name}-light.svg">
  <img alt="${alt}" src="${name}-dark.svg" ${extra}>
</picture>`;

/** Newest 5 across sources; GitHub commits are capped at 2 so articles and posts are not drowned out. */
function latestItems(items) {
  const picked = [];
  let gh = 0;
  for (const it of [...items].sort((a, b) => b.date.localeCompare(a.date))) {
    if (it.type === "github" && gh >= 2) continue;
    if (it.type === "github") gh++;
    picked.push(it);
    if (picked.length === 5) break;
  }
  return picked;
}
const esc = (s) => s.replace(/([\[\]|])/g, "\\$1");
const feedLines = latestItems(feed.latest)
  .map((it) => `- \`${it.type}\` · ${it.date.slice(0, 10)} · [${esc(it.title)}](${it.url})`)
  .join("\n") || "- Nothing new yet.";

const L = S.person.links;
const site = S.person.site;
const alt = (s) => s.replace(/"/g, "&quot;");

const cardImg = (p, width) =>
  `<a href="${p.url}">${pic(`assets/projects/${p.slug}`, alt(`${p.name}: ${p.oneLiner} ${p.metric.value} ${p.metric.label}.`), `width="${width}"`)}</a>`;
const rows = [];
for (let i = 0; i < S.projects.length; i += 2) {
  const [a, b] = [S.projects[i], S.projects[i + 1]];
  rows.push(
    b
      ? `<tr><td width="50%" valign="top" align="center">${cardImg(a, "100%")}</td><td width="50%" valign="top" align="center">${cardImg(b, "100%")}</td></tr>`
      : `<tr><td colspan="2" valign="top" align="center">${cardImg(a, "50%")}</td></tr>`,
  );
}
const privateNames = S.projects.filter((p) => !p.repo).map((p) => p.name);
const listJoin = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

const pubs = (S.publications || [])
  .map((p) => `- **[${p.title}](${p.url})**<br>${p.authors} · *${p.venue}* · ${p.date}<br><sub>${p.summary}</sub>`)
  .join("\n");
const wins = (S.achievements || []).map((a) => `- ${a}`).join("\n");
const certs = (S.certifications || []).join(" · ");

const date = feed.generatedAt.slice(0, 10);
const readme = `<div align="center">

${pic("assets/hero", "Chetan Gadhiya — AI Engineer. GenAI and agentic systems built to run in production.", 'width="100%"')}

**[Portfolio](${site})** · **[Resume](${site}/resume)** · [LinkedIn](${L.linkedin}) · [X](${L.x}) · [Medium](${L.medium}) · [LeetCode](${L.leetcode}) · [Email](mailto:${S.person.email})

</div>

I build AI systems that are meant to run in production, not just look good in a demo. I measure them, test them against failure and keep the decisions the numbers support.

- **Now:** final-year B.Tech CSE at PDEU (CGPA 8.71/10, graduating May 2027)
- **Last:** Research & Innovation Intern at HNNOIX (NeuroFlow AI), building the LLM Gateway, RAG Runtime, AI Memory Layer and agent runtimes of an AI operating platform
- **Published:** co-author at ICCMSE 2026 on leakage-free diabetic readmission prediction
- **Looking for:** ${S.person.openTo}

## Attention

<table>
${rows.join("\n")}
</table>

<sub>${listJoin(privateNames)} are private repositories: the cards link to their case studies, and I'm happy to walk through the code. AetherMail and Truth AI were built with teammates. All case studies: [${site.replace(/^https:\/\//, "")}](${site}/#projects).</sub>

## Hidden layers

${pic("assets/experience", "Experience as connected layers: Encode PDEU, Cognifyz Technologies, freelance GenAI engineering, and HNNOIX NeuroFlow AI.", 'width="100%"')}

## Publications

${pubs}

## Parameters

${pic("assets/skills", alt(`Skills as a six-layer stack. ${S.skills.map((g) => `${g.label}: ${g.skills.join(", ")}`).join(". ")}.`), 'width="100%"')}

## Training loop

${pic("assets/stats", `Live activity: ${feed.stats.githubContributions365} GitHub contributions in 365 days, ${feed.stats.leetcodeSolved} LeetCode problems solved, ${feed.stats.leetcodeStreak}-day streak, ${feed.stats.mediumPosts} Medium articles, and a unified 26-week heatmap.`, 'width="100%"')}

## Output logits

<!-- FEED:START -->
${feedLines}
<!-- FEED:END -->

## Regularization

${wins}

<sub>Certifications: ${certs}</sub>

---

<div align="center"><sub>built as a forward pass · auto-updated ${date} · source → <a href="${site}">${site.replace(/^https:\/\//, "")}</a></sub></div>
`;
changed += out("README.md", readme);
console.log(changed ? `${changed} file(s) updated` : "no changes");
