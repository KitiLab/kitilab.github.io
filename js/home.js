/* KitiLab Home Page Renderer (Projects Registry + Latest Updates Preview) */
(function () {
  "use strict";

  const GITHUB_ICON =
    '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">' +
    '<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" ' +
    'd="M10 1.8a8.2 8.2 0 0 0-2.59 15.98c.41.08.56-.18.56-.4v-1.4c-2.28.5-2.76-1.1-2.76-1.1-.37-.95-.91-1.2-.91-1.2-.74-.5.06-.5.06-.5.82.06 1.25.84 1.25.84.73 1.25 1.91.89 2.38.68.07-.53.28-.89.52-1.1-1.82-.2-3.73-.91-3.73-4.05 0-.9.32-1.63.84-2.2-.08-.21-.37-1.04.08-2.17 0 0 .69-.22 2.26.84a7.86 7.86 0 0 1 4.1 0c1.57-1.06 2.25-.84 2.25-.84.45 1.13.17 1.96.09 2.17.52.57.84 1.3.84 2.2 0 3.15-1.92 3.84-3.75 4.04.29.25.56.75.56 1.52v2.25c0 .22.15.48.57.4A8.2 8.2 0 0 0 10 1.8Z"/>' +
    "</svg>";

  function categoryLabel(cat) {
    const S = window.KITILAB_SITE;
    if (cat === "benchmarks") return S.t("upCatBenchmarks");
    if (cat === "engineering") return S.t("upCatEngineering");
    return S.t("upCatReleases");
  }

  function renderProjects() {
    const host = document.getElementById("projects-registry");
    const S = window.KITILAB_SITE;
    if (!host || !S) return;

    const projects = window.KITILAB_PROJECTS;
    if (!Array.isArray(projects) || !projects.length) {
      host.innerHTML =
        '<div class="ui-state"><p class="state-title">' +
        S.escapeHtml(S.t("projectsEmptyTitle")) +
        '</p><p class="state-body">' +
        S.escapeHtml(S.t("projectsEmptyBody")) +
        "</p></div>";
      return;
    }

    const lang = S.getLang();
    const base = S.getBase();

    host.innerHTML = projects.map(function (p) {
      const copy = p[lang] || p.en;
      const specsHtml = (copy.specs || []).map(function (sp) {
        return (
          '<div class="project-spec-cell"><dt>' +
          S.escapeHtml(sp.label) +
          "</dt><dd>" +
          S.escapeHtml(sp.value) +
          "</dd></div>"
        );
      }).join("");

      return (
        '<article class="project-entry">' +
          '<div>' +
            '<div class="project-meta-row">' +
              '<span class="project-cat">' + S.escapeHtml(copy.category) + "</span>" +
              '<span class="meta-tag meta-tag-accent">' + S.escapeHtml(p.version) + "</span>" +
              '<span class="meta-tag">' + S.escapeHtml(p.license) + "</span>" +
            "</div>" +
            '<h3 class="project-name">' + S.escapeHtml(p.name) + "</h3>" +
            '<p class="project-tagline">' + S.escapeHtml(copy.tagline) + "</p>" +
            '<p class="project-summary">' + S.escapeHtml(copy.summary) + "</p>" +
            '<div class="project-actions">' +
              '<a href="' + S.escapeHtml(base + p.pagePath) + '" class="btn btn-primary">' + S.escapeHtml(copy.ctaLabel) + "</a>" +
              '<a href="' + S.escapeHtml(p.repoUrl) + '" target="_blank" rel="noopener noreferrer" class="icon-btn" aria-label="' + S.escapeHtml(S.t("projectsRepoAria") + " (" + p.name + ")") + '" title="GitHub: ' + S.escapeHtml(p.name) + '">' + GITHUB_ICON + "</a>" +
              '<a href="' + S.escapeHtml(p.releaseUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">' + S.escapeHtml(S.t("projectsReleaseLabel")) + "</a>" +
            "</div>" +
          "</div>" +
          '<dl class="project-specs">' + specsHtml + "</dl>" +
        "</article>"
      );
    }).join("");
  }

  function renderUpdatesPreview() {
    const list = document.getElementById("home-updates-list");
    const S = window.KITILAB_SITE;
    if (!list || !S) return;

    const updates = Array.isArray(window.KITILAB_UPDATES) ? window.KITILAB_UPDATES.slice(0, 3) : [];
    const lang = S.getLang();
    const base = S.getBase();

    list.innerHTML = updates.map(function (item) {
      const copy = item[lang] || item.en;
      const catTag = categoryLabel(item.category);
      return (
        '<li class="update-preview-row">' +
          '<div class="update-date-col">' +
            '<time class="update-date" datetime="' + S.escapeHtml(item.date) + '">' + S.escapeHtml(item.date) + "</time>" +
            '<span class="meta-tag meta-tag-accent">' + S.escapeHtml(catTag) + "</span>" +
          "</div>" +
          '<div>' +
            '<h3 class="update-title">' + S.escapeHtml(copy.title) + "</h3>" +
            '<p class="update-summary">' + S.escapeHtml(copy.summary) + "</p>" +
          "</div>" +
          '<div class="update-links">' +
            (item.projectPage
              ? '<a href="' + S.escapeHtml(base + item.projectPage) + '" class="btn btn-ghost">' + S.escapeHtml(S.t("openProjectLink")) + "</a>"
              : "") +
            '<a href="' + S.escapeHtml(item.releaseUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">' + S.escapeHtml(S.t("readReleaseNotes")) + "</a>" +
          "</div>" +
        "</li>"
      );
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.KITILAB_SITE) return;
    renderProjects();
    renderUpdatesPreview();
    window.KITILAB_SITE.onLanguageChange(function () {
      renderProjects();
      renderUpdatesPreview();
    });
  });
})();
