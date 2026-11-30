/* KitiLab Updates & Changelog Page (Filterable by Category + Search + Expandable Notes) */
(function () {
  "use strict";

  const state = {
    category: "all",
    query: "",
    expanded: {}
  };

  function catLabel(cat) {
    const S = window.KITILAB_SITE;
    if (cat === "benchmarks") return S.t("upCatBenchmarks");
    if (cat === "engineering") return S.t("upCatEngineering");
    return S.t("upCatReleases");
  }

  function renderUpdates() {
    const S = window.KITILAB_SITE;
    const feed = document.getElementById("updates-feed");
    const emptyEl = document.getElementById("updates-empty");
    const errorEl = document.getElementById("updates-error");
    const countEl = document.getElementById("updates-count");
    const clearBtn = document.getElementById("updates-search-clear");
    if (!S || !feed) return;

    if (clearBtn) clearBtn.hidden = !state.query.trim();

    if (!Array.isArray(window.KITILAB_UPDATES)) {
      feed.hidden = true;
      if (emptyEl) emptyEl.hidden = true;
      if (errorEl) errorEl.hidden = false;
      if (countEl) countEl.textContent = "";
      return;
    }

    if (errorEl) errorEl.hidden = true;
    const lang = S.getLang();
    const base = S.getBase();
    const q = state.query.trim().toLowerCase();

    const filtered = window.KITILAB_UPDATES.filter(function (item) {
      const matchesCat =
        state.category === "all" ||
        item.category === state.category ||
        (Array.isArray(item.tags) && item.tags.indexOf(state.category) !== -1);
      if (!matchesCat) return false;
      if (!q) return true;
      const copy = item[lang] || item.en;
      const hay = [
        item.date,
        item.project,
        item.version,
        copy.title,
        copy.summary,
        (copy.highlights || []).join(" ")
      ].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (countEl) {
      countEl.textContent = filtered.length + " / " + window.KITILAB_UPDATES.length + " " + S.t("upCountSuffix");
    }

    if (!filtered.length) {
      feed.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    feed.hidden = false;

    feed.innerHTML = filtered.map(function (item, index) {
      const copy = item[lang] || item.en;
      const isExpanded = state.expanded[item.id] !== undefined ? state.expanded[item.id] : index === 0;
      const listId = "highlights-" + item.id;
      const highlightsHtml = (copy.highlights || []).map(function (h) {
        return "<li>" + S.escapeHtml(h) + "</li>";
      }).join("");

      return (
        '<article class="update-card">' +
          '<div class="update-card-top">' +
            '<div class="update-card-badges">' +
              '<time class="update-date" datetime="' + S.escapeHtml(item.date) + '">' + S.escapeHtml(item.date) + "</time>" +
              '<span class="meta-tag meta-tag-accent">' + S.escapeHtml(catLabel(item.category)) + "</span>" +
              '<span class="meta-tag">' + S.escapeHtml(item.project + " " + item.version) + "</span>" +
            "</div>" +
          "</div>" +
          '<h2 class="update-card-title">' + S.escapeHtml(copy.title) + "</h2>" +
          '<p class="update-card-summary">' + S.escapeHtml(copy.summary) + "</p>" +
          '<ul class="update-highlights" id="' + S.escapeHtml(listId) + '"' + (isExpanded ? "" : " hidden") + ">" +
            highlightsHtml +
          "</ul>" +
          '<div class="update-card-footer">' +
            '<button type="button" class="update-toggle-btn" data-toggle-id="' + S.escapeHtml(item.id) + '" aria-expanded="' + String(isExpanded) + '" aria-controls="' + S.escapeHtml(listId) + '">' +
              S.escapeHtml(isExpanded ? S.t("upCollapseDetails") : S.t("upExpandDetails")) +
            "</button>" +
            '<div class="update-links">' +
              (item.projectPage
                ? '<a href="' + S.escapeHtml(base + item.projectPage) + '" class="btn btn-ghost">' + S.escapeHtml(S.t("openProjectLink")) + "</a>"
                : "") +
              '<a href="' + S.escapeHtml(item.releaseUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">' + S.escapeHtml(S.t("readReleaseNotes")) + "</a>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    feed.querySelectorAll("[data-toggle-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-toggle-id");
        const cur = btn.getAttribute("aria-expanded") === "true";
        state.expanded[id] = !cur;
        renderUpdates();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const S = window.KITILAB_SITE;
    if (!S) return;

    const tablist = document.getElementById("updates-cat-tablist");
    const tabs = tablist ? tablist.querySelectorAll(".filter-tab") : [];

    function selectCategory(btn) {
      const cat = btn.getAttribute("data-cat") || "all";
      state.category = cat;
      tabs.forEach(function (tb) {
        const active = tb === btn;
        tb.classList.toggle("is-active", active);
        tb.setAttribute("aria-selected", String(active));
      });
      renderUpdates();
    }

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () { selectCategory(btn); });
    });
    S.wireTablistKeyboard(tablist, ".filter-tab", selectCategory);

    const searchInput = document.getElementById("updates-search-input");
    const clearBtn = document.getElementById("updates-search-clear");
    const emptyReset = document.getElementById("updates-empty-reset");
    const errorRetry = document.getElementById("updates-error-retry");

    function resetAll() {
      state.category = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      tabs.forEach(function (tb) {
        const active = tb.getAttribute("data-cat") === "all";
        tb.classList.toggle("is-active", active);
        tb.setAttribute("aria-selected", String(active));
      });
      renderUpdates();
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value;
        renderUpdates();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        renderUpdates();
      });
    }
    if (emptyReset) emptyReset.addEventListener("click", resetAll);
    if (errorRetry) errorRetry.addEventListener("click", renderUpdates);

    renderUpdates();
    S.onLanguageChange(renderUpdates);
  });
})();
