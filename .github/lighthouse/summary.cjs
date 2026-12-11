// Scores, Web Vitals and page size per page, and Lighthouse's performance
// insights, compared with the previous deploy's run. Writes a Markdown table (to the run summary, or stdout) and
// summary.json, which is uploaded with the reports for the next run.
//
//   node summary.cjs <reports dir> <form factor> [<previous reports dir>]
const fs = require("fs");
const path = require("path");

const [dir, formFactor, prevDir] = process.argv.slice(2);
const manifestFile = path.join(dir, "manifest.json");
if (!fs.existsSync(manifestFile)) process.exit(0);

// Changes below these limits are run-to-run noise: shown, but without an arrow.
// higherIsBetter decides whether a rise is good (▲ green) or bad (▼ red).
const METRICS = [
  { key: "performance", label: "Perf.", higherIsBetter: true, noise: 2, format: (v) => Math.round(v) },
  { key: "accessibility", label: "A11y", higherIsBetter: true, noise: 1, format: (v) => Math.round(v) },
  { key: "best-practices", label: "Best pr.", higherIsBetter: true, noise: 1, format: (v) => Math.round(v) },
  { key: "seo", label: "SEO", higherIsBetter: true, noise: 1, format: (v) => Math.round(v) },
  { key: "lcp", label: "LCP", higherIsBetter: false, noise: 150, format: (v) => `${(v / 1000).toFixed(1)} s` },
  { key: "cls", label: "CLS", higherIsBetter: false, noise: 0.01, format: (v) => v.toFixed(3) },
  { key: "tbt", label: "TBT", higherIsBetter: false, noise: 50, format: (v) => `${Math.round(v)} ms` },
  { key: "kb", label: "Size", higherIsBetter: false, noise: 2, format: (v) => `${Math.round(v)} KB` },
];

// Performance insights Lighthouse flags (its "Insights" section), with the
// estimated saving.
function readInsights(report) {
  return Object.values(report.audits)
    .filter(
      (a) =>
        a.id.endsWith("-insight") &&
        a.score !== null &&
        a.score < 1 &&
        !["notApplicable", "informative", "manual"].includes(a.scoreDisplayMode),
    )
    .map((a) => ({
      id: a.id,
      title: a.title,
      lcp: a.metricSavings?.LCP || null,
      kb: a.details?.overallSavingsBytes ? a.details.overallSavingsBytes / 1024 : null,
    }));
}

function readPages(manifest) {
  const pages = {};
  for (const run of manifest.filter((r) => r.isRepresentativeRun)) {
    const report = JSON.parse(fs.readFileSync(path.join(dir, path.basename(run.jsonPath)), "utf8"));
    const audit = (id) => report.audits[id]?.numericValue ?? null;
    const total = report.audits["resource-summary"]?.details?.items?.find((i) => i.resourceType === "total");
    const page = new URL(run.url).pathname;
    pages[page] = {
      ...Object.fromEntries(
        ["performance", "accessibility", "best-practices", "seo"].map((k) => [k, run.summary[k] * 100]),
      ),
      lcp: audit("largest-contentful-paint"),
      cls: audit("cumulative-layout-shift"),
      tbt: audit("total-blocking-time"),
      kb: total ? total.transferSize / 1024 : null,
      status:
        report.audits["network-requests"]?.details?.items?.find((i) => i.url === report.finalDisplayedUrl)
          ?.statusCode ?? null,
      insights: readInsights(report),
    };
  }
  return pages;
}

const current = {
  formFactor,
  sha: process.env.GITHUB_SHA ?? null,
  pages: readPages(JSON.parse(fs.readFileSync(manifestFile, "utf8"))),
};
fs.writeFileSync(path.join(dir, "summary.json"), JSON.stringify(current, null, 2));

const prevFile = prevDir && path.join(prevDir, "summary.json");
const previous = prevFile && fs.existsSync(prevFile) ? JSON.parse(fs.readFileSync(prevFile, "utf8")) : null;

function cell(metric, value, before) {
  if (value == null) return "–";
  const shown = String(metric.format(value));
  if (before == null) return shown;
  const diff = value - before;
  if (Math.abs(diff) < metric.noise) return shown;
  const better = metric.higherIsBetter ? diff > 0 : diff < 0;
  const sign = diff > 0 ? "+" : "−";
  const change = String(metric.format(Math.abs(diff))).replace(/^(\d)/, `${sign}$1`);
  return `${shown} ${better ? "🟢" : "🔴"} ${change}`;
}

const lines = [
  `### Lighthouse (${formFactor})`,
  previous
    ? `Compared with the previous deploy${previous.sha ? ` (${previous.sha.slice(0, 7)})` : ""}. 🟢 better, 🔴 worse; smaller changes are noise and not marked.`
    : "No previous run to compare with.",
  "",
  `| Page | ${METRICS.map((m) => m.label).join(" | ")} |`,
  `|---|${METRICS.map(() => "---").join("|")}|`,
];
for (const [page, values] of Object.entries(current.pages)) {
  const before = previous?.pages?.[page];
  const name = values.status >= 400 ? `Error page (${values.status})` : page;
  lines.push(`| ${name} | ${METRICS.map((m) => cell(m, values[m.key], before?.[m.key])).join(" | ")} |`);
}
lines.push("");

// Insights, merged across pages: the largest saving, and the pages they're on.
// "New" and "fixed" only when the previous run recorded insights too.
const pageName = (page, values) => (values.status >= 400 ? "error page" : page);
function collectInsights(summary) {
  const byId = new Map();
  for (const [page, values] of Object.entries(summary?.pages ?? {})) {
    for (const insight of values.insights ?? []) {
      const entry = byId.get(insight.id) ?? { ...insight, pages: [] };
      entry.lcp = Math.max(entry.lcp ?? 0, insight.lcp ?? 0) || null;
      entry.kb = Math.max(entry.kb ?? 0, insight.kb ?? 0) || null;
      entry.pages.push(pageName(page, values));
      byId.set(insight.id, entry);
    }
  }
  return byId;
}
const insights = collectInsights(current);
const hadInsights = Object.values(previous?.pages ?? {}).some((p) => Array.isArray(p.insights));
const before = hadInsights ? collectInsights(previous) : null;

lines.push("#### Insights");
if (insights.size === 0) lines.push("None flagged.");
const sorted = [...insights.values()].sort((a, b) => (b.lcp ?? 0) - (a.lcp ?? 0) || (b.kb ?? 0) - (a.kb ?? 0));
for (const insight of sorted) {
  const savings = [
    insight.lcp && `LCP −${Math.round(insight.lcp)} ms`,
    insight.kb && `−${Math.round(insight.kb)} KB`,
  ].filter(Boolean);
  const isNew = before && !before.has(insight.id) ? "🆕 " : "";
  lines.push(
    `- ${isNew}**${insight.title}**${savings.length ? ` (${savings.join(", ")})` : ""}: ${insight.pages.join(", ")}`,
  );
}
const fixed = before ? [...before.values()].filter((i) => !insights.has(i.id)) : [];
if (fixed.length) lines.push("", `Fixed since the previous deploy: ${fixed.map((i) => `✅ ${i.title}`).join(", ")}`);
lines.push("");

const out = process.env.GITHUB_STEP_SUMMARY;
if (out) fs.appendFileSync(out, lines.join("\n") + "\n");
else console.log(lines.join("\n"));
