# Updating KitiLab Projects & Release Announcements

The KitiLab site is zero-build static HTML/CSS/JS. You can add future projects or announcements in under a minute by editing two plain JavaScript data files and pushing to `main`.

## 1. Publish a New Release or Lab Update (10 seconds)

Open `js/updates-data.js` and insert a new object at the **top** of `window.KITILAB_UPDATES`:

```js
{
  id: "keyrag-v2-1-0",
  date: "2026-12-15",
  category: "releases", // "releases" | "benchmarks" | "engineering"
  project: "KeyRAG",
  version: "v2.1.0",
  releaseUrl: "https://github.com/KitiLab/KeyRAG/releases/tag/v2.1.0",
  en: {
    title: "KeyRAG v2.1.0: Short concrete headline",
    summary: "One-sentence factual summary of what changed.",
    highlights: [
      "Measured improvement or concrete feature 1",
      "Measured improvement or concrete feature 2"
    ]
  },
  zh: {
    title: "KeyRAG v2.1.0：简明中文标题",
    summary: "一句话概括本次更新的核心变化。",
    highlights: [
      "实测改进或具体特性 1",
      "实测改进或具体特性 2"
    ]
  }
}
```

Both the Home page (`index.html`, latest 3 items) and the full Updates page (`updates/index.html`) pick up the new entry automatically.

## 2. Register a New Open-Source Project

Open `js/projects-data.js` and append one object to `window.KITILAB_PROJECTS`:

```js
{
  id: "project-slug",
  name: "ProjectName",
  version: "v1.0.0",
  license: "MIT",
  featured: false,
  pagePath: "project-slug/", // relative to site root
  repoUrl: "https://github.com/KitiLab/ProjectName",
  releaseUrl: "https://github.com/KitiLab/ProjectName/releases/tag/v1.0.0",
  en: {
    category: "Systems Tooling",
    tagline: "Single-sentence description of what it does.",
    summary: "Concise verified summary with zero buzzwords.",
    ctaLabel: "Open Project Page",
    specs: [
      { label: "Metric 1", value: "Value 1" },
      { label: "Metric 2", value: "Value 2" }
    ]
  },
  zh: {
    category: "系统工具",
    tagline: "一句话说明项目定位。",
    summary: "简明准确的中文项目介绍。",
    ctaLabel: "打开项目页面",
    specs: [
      { label: "指标 1", value: "数值 1" },
      { label: "指标 2", value: "数值 2" }
    ]
  }
}
```

Then commit and push:

```bash
git add js/updates-data.js js/projects-data.js
git commit -m "Add new lab update"
git push origin main
```
