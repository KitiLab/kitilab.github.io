# Updating the KitiLab Website

All page content is data-driven. You never need to touch HTML to publish a new
project or a new announcement. Edit the JSON-style data files, commit, and push.

## Publish a new project (homepage showcase)

1. Open `js/projects-data.js`.
2. Add **one object at the TOP** of the `window.KITILAB_PROJECTS` array:

```js
{
  id: "myproject",                 // unique slug
  name: "MyProject",
  version: "v1.0.0",
  license: "MIT",
  featured: true,                  // true = full-width showcase band on the homepage
  pagePath: "myproject/",          // relative path from site root ("" if no page yet)
  repoUrl: "https://github.com/KitiLab/MyProject",
  releaseUrl: "https://github.com/KitiLab/MyProject/releases/tag/v1.0.0",
  en: {
    category: "Category · One-line positioning",
    tagline: "One sentence on what it is.",
    summary: "Two or three sentences on what it does and why it is fast/small.",
    ctaLabel: "Open MyProject Page",
    specs: [                       // exactly 4 proof metrics for the showcase band
      { label: "Metric name", value: "42.00% nDCG@10" },
      { label: "Metric name", value: "3.2 ms P50" },
      { label: "Metric name", value: "12 MB / 0 deps" },
      { label: "Metric name", value: "2 Modalities" }
    ]
  },
  zh: { /* same fields, idiomatic Simplified Chinese */ }
}
```

Rules: use only **verified** numbers. If a spec number is not measured yet,
leave the object out until it is.

## Publish a new announcement (homepage timeline + /updates/)

1. Open `js/updates-data.js`.
2. Add **one entry at the TOP** of `window.KITILAB_UPDATES`:

```js
{
  id: "myproject-v1-0-0",          // unique slug
  date: "2026-12-15",              // ISO date
  category: "releases",            // "releases" | "benchmarks" | "engineering"
  tags: ["releases"],              // any of: releases, benchmarks, engineering
  project: "MyProject",
  version: "v1.0.0",
  releaseUrl: "https://github.com/KitiLab/MyProject/releases/tag/v1.0.0",
  projectPage: "myproject/",       // or omit if there is no project page
  en: {
    title: "MyProject v1.0.0: short headline",
    summary: "One-paragraph summary.",
    highlights: ["Change 1.", "Change 2.", "Change 3."]
  },
  zh: { /* same fields, idiomatic Simplified Chinese */ }
}
```

`category` drives the filter tabs on `/updates/`:
- `releases` → "Releases / 版本发布"
- `benchmarks` → "Benchmarks / 基准评测"
- `engineering` → "Engineering / 工程改进"

## Push live

```bash
cd ~/Projects/kitilab.github.io
git add js/projects-data.js js/updates-data.js
git commit -m "docs: add <project> v1.0.0 announcement"
git push origin main
```

GitHub Pages redeploys automatically within about a minute. Verify at
<https://kitilab.github.io>.

## Other content locations

| Content | File |
| --- | --- |
| Bilingual UI strings | `js/i18n.js` (add keys to both `en` and `zh`, plus the v2 override block at the bottom) |
| KeyRAG benchmark numbers, architecture layers, code snippets | `js/keyrag-data.js` |
| Theme colors, spacing, typography | `css/styles.css` (design tokens live in `:root` and `[data-theme="dark"]`) |
