# Updating the KitiLab website

The site is plain static HTML, CSS, and vanilla JavaScript. There is no build step, package manager, or framework. GitHub Pages serves the repository root directly.

## Add a project

Edit `data/projects.js` and add one object to `window.KITILAB_PROJECTS`. Keep the existing object shape:

```js
{
  id: "project-slug",
  name: "ProjectName",
  version: "v1.0.0",
  license: "MIT",
  featured: false,
  pagePath: "project-slug/",
  repoUrl: "https://github.com/KitiLab/ProjectName",
  releaseUrl: "https://github.com/KitiLab/ProjectName/releases/tag/v1.0.0",
  en: {
    category: "Systems tooling",
    tagline: "A concise, factual description.",
    summary: "Explain what it does and the verified constraints it meets.",
    ctaLabel: "Open project page",
    specs: [{ label: "Measured property", value: "Verified value" }]
  },
  zh: {
    category: "系统工具",
    tagline: "准确简洁的项目介绍。",
    summary: "说明项目功能及已经验证的约束。",
    ctaLabel: "打开项目页面",
    specs: [{ label: "实测指标", value: "已验证数值" }]
  }
}
```

The homepage renders the registry. `pagePath` must point to a real page in this repository. Only publish claims and numbers that can be verified from the project's source, tests, or reproducible benchmarks.

## Add a release or lab update

Edit `data/updates.js` and insert a new object at the top of `window.KITILAB_UPDATES`:

```js
{
  id: "project-v1-1-0",
  date: "2026-12-15",
  category: "releases", // releases | benchmarks | engineering
  tags: ["releases"],
  project: "ProjectName",
  version: "v1.1.0",
  releaseUrl: "https://github.com/KitiLab/ProjectName/releases/tag/v1.1.0",
  projectPage: "project-slug/",
  en: {
    title: "Project v1.1.0: concise factual headline",
    summary: "One sentence describing the verified change.",
    highlights: ["Concrete change or measured result."]
  },
  zh: {
    title: "Project v1.1.0：简明准确的标题",
    summary: "用一句话说明已经验证的变化。",
    highlights: ["具体改动或实测结果。"]
  }
}
```

Use an ISO date (`YYYY-MM-DD`), a real GitHub release URL, and idiomatic Simplified Chinese. The homepage automatically shows the newest three entries; the Updates page provides search and category filters. All dates are rendered from the data, so entries should be added newest first.

## Check and publish

Open all three pages locally or through a static server. Check both themes and both languages, then test the filters, tabs, menu, copy controls, and responsive layout. From the repository root, replace the current files with the contents of `kitilab-site-premium.zip`, then publish:

```bash
git add -A
git diff --cached --check
git commit -m "Rebuild KitiLab website as editorial systems lab"
git push origin main
```

After GitHub Pages finishes publishing, verify both routes and set the KeyRAG repository homepage:

```bash
curl -fI https://kitilab.github.io/
curl -fI https://kitilab.github.io/keyrag/
gh repo edit KitiLab/KeyRAG --homepage "https://kitilab.github.io/keyrag/"
gh repo view KitiLab/KeyRAG --json homepage --jq '.homepage'
```

The website is deployed by GitHub Pages from the `main` branch. Do not add build artifacts or generated benchmark results unless they are part of the project's verified source.
