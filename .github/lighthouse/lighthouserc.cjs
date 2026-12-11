// Lighthouse CI, run after each deploy of preview and live
// (.github/workflows/lighthouse.yml). LIGHTHOUSE_URL is the site's address.
// The error page runs in a second pass (see lighthouse.yml), because it needs
// ignoreStatusCode, which must stay off for the other pages.
// LIGHTHOUSE_AUTH holds the folder protection's "user:password", if the site
// has one (see login.cjs).
// Not LHCI_*: LHCI reads those as its own options (LHCI_PRESET → --preset).
const base = process.env.LIGHTHOUSE_URL ?? "https://preview.martinaholenstein.ch";

module.exports = {
  ci: {
    collect: {
      // Home, about, English home and one project (the heaviest page type,
      // with its images). Update the project when it is renamed or removed.
      url: ["/", "/about", "/en", "/projects/lauragauch-ch"].map((path) => base + path),
      // Median of 3 runs, so a single slow run doesn't skew the scores
      numberOfRuns: 3,
      // Relative to the repo root: LHCI resolves it from the working directory
      puppeteerScript: ".github/lighthouse/login.cjs",
      // GitHub's Ubuntu runners don't allow Chrome's sandbox
      puppeteerLaunchOptions: { args: process.env.CI ? ["--no-sandbox"] : [] },
      settings: process.env.LIGHTHOUSE_FORM_FACTOR === "desktop" ? { preset: "desktop" } : {},
    },
    // Warnings only for now: they show in the log, but don't fail the run.
    // Tighten once it's clear what scores are normal.
    assert: {
      assertions: {
        "categories:accessibility": ["warn", { minScore: 0.9 }],
        "categories:best-practices": ["warn", { minScore: 0.9 }],
        "categories:seo": ["warn", { minScore: 0.9 }],
        "categories:performance": ["warn", { minScore: 0.8 }],
        // Core Web Vitals, at Google's "good" limits. TBT stands in for INP,
        // which needs real interactions.
        "largest-contentful-paint": ["warn", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["warn", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["warn", { maxNumericValue: 200 }],
        // Size budgets in bytes, transferred. Rough limits for now: adjust once
        // the first runs show what the pages really weigh.
        "resource-summary:total:size": ["warn", { maxNumericValue: 1500 * 1024 }],
        "resource-summary:image:size": ["warn", { maxNumericValue: 500 * 1024 }],
        "resource-summary:script:size": ["warn", { maxNumericValue: 150 * 1024 }],
        "resource-summary:stylesheet:size": ["warn", { maxNumericValue: 50 * 1024 }],
        "resource-summary:font:size": ["warn", { maxNumericValue: 150 * 1024 }],
      },
    },
    // Reports stay in the workflow run (as an artifact), never on a public server
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci/reports",
    },
  },
};
