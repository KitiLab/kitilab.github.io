/* Home page: render the project registry and chronological lab log from data. */
(function () {
  "use strict";

  const GITHUB_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.75-.24.75-.53v-1.86c-3.06.67-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.6-1.22-1.6-.99-.67.08-.66.08-.66 1.1.08 1.68 1.13 1.68 1.13.97 1.67 2.55 1.19 3.17.91.1-.71.38-1.2.69-1.48-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.12-.28-.49-1.4.11-2.92 0 0 .92-.3 3.05 1.13a10.6 10.6 0 0 1 5.56 0c2.12-1.43 3.04-1.13 3.04-1.13.61 1.52.23 2.64.12 2.92.7.77 1.12 1.75 1.12 2.95 0 4.23-2.57 5.15-5.02 5.43.4.35.74 1.02.74 2.06V22c0 .29.2.64.76.53A11.1 11.1 0 0 0 12 .9Z"/></svg>';

  function S() { return window.KITILAB_SITE; }

  function categoryLabel(category) {
    if (category === "benchmarks") return S().t("upCatBenchmarks");
    if (category === "engineering") return S().t("upCatEngineering");
    return S().t("upCatReleases");
  }

  function renderKragPreview() {
    const zh = S().getLang() === "zh";
    const labels = zh ? {
      container: "容器 / SQLITE", pdf: "PDF 图表", vision: "视觉", code: "代码 AST",
      hybrid: "混合检索", provenance: "溯源", oneFile: "单个可移植文件",
      caption: "FTS5 + IVF-INT8 + 原生提取器", local: "本地 CPU",
      aria: "一个 .krag 文件整合四种检索模态"
    } : {
      container: "CONTAINER / SQLITE", pdf: "PDF FIGURES", vision: "VISION", code: "CODE AST",
      hybrid: "HYBRID", provenance: "PROVENANCE", oneFile: "ONE PORTABLE FILE",
      caption: "FTS5 + IVF-INT8 + NATIVE EXTRACTORS", local: "LOCAL CPU",
      aria: "One .krag file combining four retrieval modalities"
    };
    return '<div class="project-visual-head"><span>' + labels.container + '</span><span>v2.0.0</span></div>' +
      '<svg class="krag-diagram" viewBox="0 0 560 340" role="img" aria-label="' + labels.aria + '">' +
        '<g class="krag-rule" stroke-width="1.2"><path d="M92 82H210M92 158H210M92 234H210M350 158H470M350 234H470"/><path d="M280 202V260" stroke-dasharray="4 5"/></g>' +
        '<g fill="var(--surface)" stroke="var(--hairline-strong)"><rect x="22" y="60" width="110" height="42" rx="2"/><rect x="22" y="136" width="110" height="42" rx="2"/><rect x="22" y="212" width="110" height="42" rx="2"/><rect x="22" y="288" width="110" height="32" rx="2"/><rect x="430" y="136" width="108" height="42" rx="2"/><rect x="430" y="212" width="108" height="42" rx="2"/></g>' +
        '<g><rect class="krag-main" x="210" y="88" width="140" height="170" rx="3"/><path class="krag-accent" stroke-width="1.5" d="M238 116h84v99h-84zM322 116v18h18M251 157h58M251 176h58M251 195h39"/><path class="krag-accent" stroke-width="3" d="M250 137h24"/><circle class="krag-fill" cx="350" cy="158" r="3"/><circle class="krag-fill" cx="350" cy="234" r="3"/></g>' +
        '<g text-anchor="middle"><text x="77" y="85">NLP</text><text x="77" y="161">' + labels.pdf + '</text><text x="77" y="237">' + labels.vision + '</text><text x="77" y="309">' + labels.code + '</text><text x="484" y="161">' + labels.hybrid + '</text><text x="484" y="237">' + labels.provenance + '</text><text x="280" y="283" class="krag-muted">' + labels.oneFile + '</text><text x="280" y="302" class="krag-muted">.krag / SQLITE</text></g>' +
      '</svg>' +
      '<div class="project-visual-caption"><span>' + labels.caption + '</span><span>' + labels.local + '</span></div>';
  }

  function renderGenericPreview(project) {
    const esc = S().escapeHtml;
    const language = S().getLang();
    const copy = project[language] || project.en || {};
    return '<div class="project-visual-head"><span>' + esc(project.name) + '</span><span>' + esc(project.version) + '</span></div>' +
      '<div class="generic-project-preview"><span class="generic-project-mark">' + esc(project.name.slice(0, 2).toUpperCase()) + '</span><p>' + esc(copy.category || "KitiLab project") + '</p></div>' +
      '<div class="project-visual-caption"><span>' + esc(project.license) + '</span><span>KITILAB / PROJECT</span></div>';
  }

  function renderProject(project) {
    const esc = S().escapeHtml;
    const language = S().getLang();
    const copy = project[language] || project.en;
    const base = S().getBase();
    const specs = (copy.specs || []).map(function (spec) {
      return '<div class="project-spec-cell"><dt>' + esc(spec.label) + '</dt><dd>' + esc(spec.value) + '</dd>' + (spec.note ? '<small>' + esc(spec.note) + '</small>' : '') + '</div>';
    }).join("");
    const visual = project.id === "keyrag" ? renderKragPreview() : renderGenericPreview(project);

    return '<article class="project-feature" data-project="' + esc(project.id) + '">' +
      '<div class="project-feature-copy">' +
        '<div class="project-feature-meta"><span class="project-feature-kicker">' + esc(copy.category) + '</span><span class="project-version">' + esc(project.version) + '</span><span class="project-license">' + esc(project.license) + '</span></div>' +
        '<h3 class="project-name">' + esc(project.name) + '</h3>' +
        '<p class="project-tagline">' + esc(copy.tagline) + '</p>' +
        '<p class="project-summary">' + esc(copy.summary) + '</p>' +
        '<dl class="project-specs">' + specs + '</dl>' +
        '<div class="project-actions"><a class="button button-primary" href="' + esc(base + project.pagePath) + '">' + esc(copy.ctaLabel) + '</a>' +
          '<a class="project-github-link" href="' + esc(project.repoUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(S().t("projectSourceAria") + ": " + project.name) + '">' + GITHUB_ICON + '<span>GitHub</span></a></div>' +
      '</div>' +
      '<div class="project-feature-visual">' + visual + '</div>' +
    '</article>';
  }

  function renderProjects() {
    const host = document.getElementById("projects-registry");
    if (!host) return;
    const loading = document.getElementById("projects-loading");
    const error = document.getElementById("projects-error");
    const empty = document.getElementById("projects-empty");
    if (loading) loading.hidden = true;
    if (error) error.hidden = true;
    if (empty) empty.hidden = true;

    if (!Array.isArray(window.KITILAB_PROJECTS)) {
      if (error) error.hidden = false;
      host.innerHTML = "";
      return;
    }
    if (window.KITILAB_PROJECTS.length === 0) {
      if (empty) empty.hidden = false;
      host.innerHTML = "";
      return;
    }
    host.innerHTML = window.KITILAB_PROJECTS.map(renderProject).join("");
  }

  function renderUpdatesPreview() {
    const host = document.getElementById("home-updates-list");
    if (!host) return;
    const loading = document.getElementById("home-updates-loading");
    const empty = document.getElementById("home-updates-empty");
    const error = document.getElementById("home-updates-error");
    if (loading) loading.hidden = true;
    if (empty) empty.hidden = true;
    if (error) error.hidden = true;

    if (!Array.isArray(window.KITILAB_UPDATES)) {
      if (error) error.hidden = false;
      host.innerHTML = "";
      return;
    }
    const updates = window.KITILAB_UPDATES.slice(0, 3);
    if (!updates.length) {
      if (empty) empty.hidden = false;
      host.innerHTML = "";
      return;
    }

    const language = S().getLang();
    host.innerHTML = updates.map(function (item) {
      const copy = item[language] || item.en;
      const base = S().getBase();
      return '<li class="home-update-row">' +
        '<div class="home-update-meta"><time class="update-date" datetime="' + S().escapeHtml(item.date) + '">' + S().escapeHtml(item.date) + '</time><span class="update-category">' + S().escapeHtml(categoryLabel(item.category)) + '</span></div>' +
        '<div class="home-update-content"><h3 class="home-update-title">' + S().escapeHtml(copy.title) + '</h3><p class="home-update-summary">' + S().escapeHtml(copy.summary) + '</p></div>' +
        '<div class="home-update-actions"><a href="' + S().escapeHtml(item.releaseUrl) + '" target="_blank" rel="noopener noreferrer">' + S().escapeHtml(S().t("readReleaseNotes")) + '</a></div>' +
      '</li>';
    }).join("");
  }

  function initAmbientDiagram() {
    const diagram = document.querySelector("[data-ambient]");
    if (!diagram || S().prefersReducedMotion()) return;
    let frame = 0;
    diagram.addEventListener("pointermove", function (event) {
      const bounds = diagram.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 7;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 7;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        diagram.style.setProperty("--drift-x", x.toFixed(2) + "px");
        diagram.style.setProperty("--drift-y", y.toFixed(2) + "px");
      });
    });
    diagram.addEventListener("pointerleave", function () {
      diagram.style.setProperty("--drift-x", "0px");
      diagram.style.setProperty("--drift-y", "0px");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.KITILAB_SITE) return;
    renderProjects();
    renderUpdatesPreview();
    initAmbientDiagram();
    S().onLanguageChange(function () {
      renderProjects();
      renderUpdatesPreview();
    });
  });
}());
