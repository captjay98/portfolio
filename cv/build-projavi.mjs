#!/usr/bin/env node
// Projavi-first CV variant: same live data, reordered and re-led so Projavi is the story.
//   node cv/build-projavi.mjs   -> writes cv/cv-projavi.html
// Nothing here is written back to the site; the public CV stays cv/build.mjs.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BASE = process.env.SITE || "https://jamalibrahim.dev";
const here = dirname(fileURLToPath(import.meta.url));

const get = async (path) => {
  const res = await fetch(`${BASE}/api/${path}`, { headers: { "User-Agent": "cv-builder" } });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthYear = (value) => {
  if (!value) return "";
  const m = String(value).trim().match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (m) return `${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
  const d = new Date(value);
  return isNaN(d.getTime()) ? String(value) : `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const [experiences, accomplishments, profile, education] = await Promise.all([
  get("experiences"),
  get("experience-accomplishments"),
  get("profile"),
  get("education"),
]);

const bulletsBy = {};
for (const a of accomplishments) {
  (bulletsBy[a.experience_id] ||= []).push(a);
}

// Projavi-first order, keyed company|title (SchoolTry appears twice).
const ORDER = [
  "Projavi|CTO",
  "OneSecOS|CTO",
  "Eweko|Software Engineer",
  "LivestockAI|Founder",
  "SchoolTry AB|Lead Mobile Developer",
  "DeliveryNexus|Founder",
  "SchoolTry AB|Mobile Developer",
  "AirBills Digital|Software Engineer",
  "Freelance|Software Engineer",
];
const key = (e) => `${e.company}|${e.title}`;
const byKey = new Map(experiences.map((e) => [key(e), e]));
const missing = ORDER.filter((k) => !byKey.has(k));
if (missing.length) throw new Error("order keys not found on live API: " + missing.join(", "));
const extra = experiences.map(key).filter((k) => !ORDER.includes(k));
if (extra.length) throw new Error("live roles missing from ORDER: " + extra.join(", "));
const ordered = ORDER.map((k) => byKey.get(k));

const BULLET_FIXES = {
  "Squashed bugs and Refactored which lead to improved performance and stability":
    "Fixed bugs and refactored the app, improving performance and stability",
  "Optimized application performance, reducing load times": "Optimised app performance, cutting load times",
  "Built Various web applications for different clients": "Built various web applications for different clients",
};
const DESCRIPTION_FIXES = {
  Freelance: "Independent web development for clients, from UI to deployment and CI/CD",
  "AirBills Digital": "Built various web applications for different clients",
};
const bulletText = (t) => BULLET_FIXES[t] || t;
const descriptionText = (e) => DESCRIPTION_FIXES[e.company] || e.description;

const roles = ordered
  .map((e) => {
    const span = `${monthYear(e.start_date)} – ${e.end_date ? monthYear(e.end_date) : "Present"}`;
    const bullets = (bulletsBy[e.id] || [])
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((a) => `<li>${esc(bulletText(a.text))}</li>`)
      .join("");
    return `
    <div class="role">
      <div class="head"><span class="t">${esc(e.role || e.title)}</span><span class="d">${esc(span)}</span></div>
      <div class="co">${esc(e.company)}${e.location ? ` · ${esc(e.location)}` : ""}</div>
      <p class="desc">${esc(descriptionText(e))}</p>${bullets ? `<ul>${bullets}</ul>` : ""}
    </div>`;
  })
  .join("");

const edu = education
  .map(
    (d) => `<div class="edu"><span class="l"><b>${esc(d.degree)}</b><br>${esc(d.institution)}</span>
      <span class="r">${esc(monthYear(d.start_date))} – ${esc(monthYear(d.end_date) || "Present")}</span></div>`,
  )
  .join("");

const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(profile.full_name)} — CV (Projavi)</title><style>
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Inter, "Helvetica Neue", Arial, sans-serif; color: #141414; font-size: 8.8pt;
       line-height: 1.45; text-wrap: pretty; -webkit-print-color-adjust: exact; }
header { border-bottom: 1.6pt solid #b8860b; padding-bottom: 7pt; margin-bottom: 9pt; }
h1 { font-size: 21pt; font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; }
.sub { font-size: 9.6pt; font-weight: 500; color: #b8860b; margin-top: 2pt; }
.contact { margin-top: 5pt; font-size: 8.1pt; color: #444; }
.contact .sep { color: #bbb; padding: 0 5pt; }
h2 { font-size: 7.6pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.15em; color: #5c5c5c;
     border-bottom: 0.6pt solid #ddd; padding-bottom: 2.4pt; margin: 10pt 0 6pt; }
.summary { font-size: 8.9pt; color: #2a2a2a; }
.role { margin-bottom: 9pt; page-break-inside: avoid; }
.role .head { display: flex; justify-content: space-between; align-items: baseline; }
.role .t { font-size: 9.6pt; font-weight: 600; }
.role .d { font-size: 8.2pt; color: #666; font-weight: 500; white-space: nowrap; padding-left: 8pt; }
.role .co { font-size: 8.6pt; color: #8a6400; font-weight: 500; margin-top: 0.6pt; }
.role .desc { font-size: 8.4pt; color: #3d3d3d; margin-top: 1.6pt; }
.role ul { margin: 3pt 0 0; padding-left: 10pt; }
.role li { font-size: 8.4pt; color: #242424; margin-bottom: 2pt; orphans: 2; widows: 2; }
.role li::marker { color: #b8860b; }
.sk { display: flex; margin-bottom: 1.8pt; }
.sk .k { width: 74pt; flex: none; font-weight: 600; font-size: 8.3pt; color: #333; }
.sk .v { font-size: 8.3pt; color: #2a2a2a; }
.two { display: flex; gap: 16pt; margin-top: 10pt; }
.two > div { flex: 1; }
.proj { font-size: 8.4pt; margin-bottom: 2pt; }
.edu { display: flex; justify-content: space-between; margin-bottom: 3pt; font-size: 8.4pt; }
.edu .r { color: #666; white-space: nowrap; }
</style></head><body>
<header>
  <h1>${esc(profile.full_name)}</h1>
  <div class="sub">CTO, Projavi &amp; OneSecOS · Founder, LivestockAI &amp; DeliveryNexus</div>
  <div class="contact">
    <span>captjay98@gmail.com</span><span class="sep">|</span><span>jamalibrahim.dev</span><span class="sep">|</span>
    <span>github.com/captjay98</span><span class="sep">|</span><span>linkedin.com/in/captjay98</span><span class="sep">|</span>
    <span>${esc(profile.location || "Kaduna · Abuja, Nigeria")}</span>
  </div>
</header>
<h2>Profile</h2>
<p class="summary">CTO and full-stack engineer with 7+ years shipping web and mobile products across agriculture,
logistics, security and edtech in Nigeria. Currently CTO at Projavi, leading a small multidisciplinary team across a
Laravel API — payments, subscriptions, promotions and notifications — a TypeScript web frontend and a Flutter app.
Also CTO at OneSecOS and founder of LivestockAI and DeliveryNexus. Works mostly in Laravel/PHP, TypeScript, React and
Next.js, with Flutter for mobile, and ships to Cloudflare, Azure, AWS and GCP.</p>
<h2>Experience</h2>${roles}
<h2>Skills</h2>
<div class="sk"><span class="k">Backend</span><span class="v">Laravel / PHP, Node.js, NestJS, Express, FastAPI, Django, Hono, Bun</span></div>
<div class="sk"><span class="k">Frontend</span><span class="v">TypeScript, React, Next.js, TanStack, Tailwind CSS, Vue.js, Inertia.js</span></div>
<div class="sk"><span class="k">Mobile</span><span class="v">Flutter / Dart, React Native</span></div>
<div class="sk"><span class="k">Data &amp; Infra</span><span class="v">PostgreSQL, Redis, MongoDB, Docker, Cloudflare Workers, Azure, AWS, GCP</span></div>
<div class="sk"><span class="k">AI Engineering</span><span class="v">Google ADK, Gemini, Laravel AI, Azure AI Foundry, Strands</span></div>
<div class="two">
  <div>
    <h2 style="margin-top:0">Products</h2>
    <div class="proj"><b>LivestockAI / FarmOps</b> — AI-native farm operations and finance platform for Nigerian livestock farmers.</div>
    <div class="proj"><b>DeliveryNexus</b> — multi-tenant commerce and logistics platform, 15+ verticals.</div>
    <div class="proj"><b>NaJa</b> — personal agent workspace for inbox, briefs and engineering watch.</div>
    <div class="proj"><b>jamalibrahim.dev</b> — personal site, Laravel + TanStack on Cloudflare Workers.</div>
  </div>
  <div>
    <h2 style="margin-top:0">Education</h2>
    ${edu}
  </div>
</div>
</body></html>`;

const out = join(here, "cv-projavi.html");
writeFileSync(out, html);
console.log(`wrote ${out} (${ordered.length} roles, projavi first: ${ordered[0].company})`);
