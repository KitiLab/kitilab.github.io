/* Filterable KitiLab release and engineering log. */
(function () {
  "use strict";

  const state = { category: "all", query: "", expanded: Object.create(null) };

  function S() { return window.KITILAB_SITE; }

  function categoryLabel(category) {
    if (category === "benchmarks") return S().t("upCatBenchmarks");
    if (category === "engineering") return S().t("upCatEngineering");
    return S().t("upCatReleases");
  }

  function visibleItems(items, language) {
    const query = state.query.trim().toLocaleLowerCase();
    return items.filter(function (item) {
      const categoryMatch = state.category === "all" || item.category === state.category ||
        (Array.isArray(item.tags) && item.tags.includes(state.category));
      if (!categoryMatch) return false;
      if (!query) return true;
      const copy = item[language] || item.en || {};
      const searchable = [item.date, item.project, item.version, copy.title, copy.summary]
        .concat(copy.highlights || []).join(" ").toLocaleLowerCase();
      return searchable.includes(query);
    });
  }

  function renderUpdates() {
    const feed = document.getElementById("updates-feed");
    if (!feed || !S()) return;
    const loading = document.getElementById("updates-loading");
    const empty = document.getElementById("updates-empty");
    const error = document.getElementById("updates-error");
    const count = document.getElementById("updates-count");
    const clear = document.getElementById("updates-search-clear");
    const search = document.getElementById("updates-search-input");

    if (loading) loading.hidden = true;
    if (clear) clear.hidden = !state.query.trim();
    if (!Array.isArray(window.KITILAB_UPDATES)) {
      feed.hidden = true;
      if (empty) empty.hidden = true;
      if (error) error.hidden = false;
      if (count) count.textContent = "";
      return;
    }

    if (error) error.hidden = true;
    const language = S().getLang();
    const items = visibleItems(window.KITILAB_UPDATES, language);
    if (count) count.textContent = items.length + " / " + window.KITILAB_UPDATES.length + " " + S().t("upCountSuffix");

    if (!items.length) {
      feed.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    feed.hidden = false;

    feed.innerHTML = items.map(function (item, index) {
      const copy = item[language] || item.en || {};
      const isExpanded = Object.prototype.hasOwnProperty.call(state.expanded, item.id)
        ? state.expanded[item.id]
        : index === 0;
      const detailsId = "highlights-" + item.id;
      const highlights = (copy.highlights || []).map(function (highlight) {
        return "<li>" + S().escapeHtml(highlight) + "</li>";
      }).join("");
      const projectLink = item.projectPage
        ? '<a href="' + S().escapeHtml(S().getBase() + item.projectPage) + '" class="btn btn-ghost">' + S().escapeHtml(S().t("openProjectLink")) + "</a>"
        : "";
      return '<article class="update-card">' +
        '<div class="update-card-top"><div class="update-card-badges">' +
          '<time class="update-date" datetime="' + S().escapeHtml(item.date) + '">' + S().escapeHtml(item.date) + '</time>' +
          '<span class="meta-tag meta-tag-accent">' + S().escapeHtml(categoryLabel(item.category)) + '</span>' +
          '<span class="meta-tag">' + S().escapeHtml(item.project + " " + item.version) + '</span>' +
        '</div></div>' +
        '<div><h2 class="update-card-title">' + S().escapeHtml(copy.title || item.project + " " + item.version) + '</h2>' +
          '<p class="update-card-summary">' + S().escapeHtml(copy.summary || "") + '</p></div>' +
        '<ul class="update-highlights" id="' + S().escapeHtml(detailsId) + '"' + (isExpanded ? "" : " hidden") + '>' + highlights + '</ul>' +
        '<div class="update-card-footer"><button type="button" class="update-toggle-btn" data-toggle-id="' + S().escapeHtml(item.id) + '" aria-expanded="' + String(isExpanded) + '" aria-controls="' + S().escapeHtml(detailsId) + '">' +
          S().escapeHtml(isExpanded ? S().t("upCollapseDetails") : S().t("upExpandDetails")) +
        '</button><div class="update-links">' + projectLink + '<a href="' + S().escapeHtml(item.releaseUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">' + S().escapeHtml(S().t("readReleaseNotes")) + '</a></div></div>' +
      '</article>';
    }).join("");

    feed.querySelectorAll("[data-toggle-id]").forEach(function (button) {
      button.addEventListener("click", function () {
        const id = button.getAttribute("data-toggle-id");
        state.expanded[id] = button.getAttribute("aria-expanded") !== "true";
        renderUpdates();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const tablist = document.getElementById("updates-cat-tablist");
    const tabs = tablist ? Array.from(tablist.querySelectorAll(".filter-tab")) : [];
    const search = document.getElementById("updates-search-input");
    const clear = document.getElementById("updates-search-clear");
    const emptyReset = document.getElementById("updates-empty-reset");
    const errorRetry = document.getElementById("updates-error-retry");

    function selectCategory(button) {
      state.category = button.getAttribute("data-cat") || "all";
      const panel = document.getElementById("updates-panel");
      if (panel && button.id) panel.setAttribute("aria-labelledby", button.id);
      tabs.forEach(function (tab) {
        const active = tab === button;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      renderUpdates();
    }
    tabs.forEach(function (button) { button.addEventListener("click", function () { selectCategory(button); }); });
    if (window.KITILAB_SITE) S().wireTablistKeyboard(tablist, ".filter-tab", selectCategory);

    function resetFilters() {
      state.category = "all";
      const panel = document.getElementById("updates-panel");
      if (panel) panel.setAttribute("aria-labelledby", "updates-tab-all");
      state.query = "";
      if (search) search.value = "";
      tabs.forEach(function (tab) {
        const active = tab.getAttribute("data-cat") === "all";
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      renderUpdates();
    }

    if (search) search.addEventListener("input", function () {
      state.query = search.value;
      renderUpdates();
    });
    if (clear) clear.addEventListener("click", function () {
      state.query = "";
      if (search) { search.value = ""; search.focus(); }
      renderUpdates();
    });
    if (emptyReset) emptyReset.addEventListener("click", resetFilters);
    if (errorRetry) errorRetry.addEventListener("click", renderUpdates);

    renderUpdates();
    if (window.KITILAB_SITE) S().onLanguageChange(renderUpdates);
  });
}());
