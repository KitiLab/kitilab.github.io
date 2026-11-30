/* KitiLab updates page: category filters, empty state, feed rendering. */
(function () {
  "use strict";

  function t(key) { return window.kitilabT ? window.kitilabT(key) : key; }
  function lang() { return document.documentElement.lang === "zh-CN" ? "zh" : "en"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var state = { filter: "all" };

  var listEl = document.getElementById("updates-list");
  var emptyEl = document.getElementById("updates-empty");
  var errorEl = document.getElementById("updates-error");
  var countEl = document.getElementById("updates-count");

  function catLabel(category) {
    var map = { releases: "upCatReleases", benchmarks: "upCatBenchmarks", engineering: "upCatEngineering" };
    return t(map[category] || "upCatReleases");
  }

  function render() {
    if (!listEl) return;
    var data = window.KITILAB_UPDATES;
    if (!Array.isArray(data)) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = true;
      if (errorEl) errorEl.hidden = false;
      if (countEl) countEl.textContent = "";
      return;
    }
    if (errorEl) errorEl.hidden = true;

    var items = data.filter(function (u) {
      return state.filter === "all" ||
        u.category === state.filter ||
        (Array.isArray(u.tags) && u.tags.indexOf(state.filter) !== -1);
    });

    if (countEl) {
      countEl.textContent = items.length + " " + t("upCountSuffix");
    }

    if (!items.length) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }
    if (emptyEl) emptyEl.hidden = true;

    listEl.innerHTML = items.map(function (u) {
      var L = u[lang()] || u.en;
      var links = "";
      if (u.releaseUrl) {
        links += '<a href="' + esc(u.releaseUrl) + '" target="_blank" rel="noopener noreferrer">' +
          esc(t("readReleaseNotes")) + " &rarr;</a>";
      }
      if (u.projectPage) {
        links += '<a href="../' + esc(u.projectPage) + '">' + esc(t("openProjectLink")) + " &rarr;</a>";
      }
      return (
        '<li class="update-entry">' +
          '<div class="update-entry-head">' +
            '<span class="update-entry-date mono">' + esc(u.date) + "</span>" +
            (u.version ? '<span class="update-entry-version">' + esc(u.project || "") + " " + esc(u.version) + "</span>" : "") +
            '<span class="update-entry-cat">' + esc(catLabel(u.category)) + "</span>" +
          "</div>" +
          '<h2 class="update-entry-title">' + esc(L.title) + "</h2>" +
          '<p class="update-entry-summary">' + esc(L.summary) + "</p>" +
          '<ul class="update-highlights">' +
            (L.highlights || []).map(function (h) {
              return '<li class="update-highlight"><span>' + esc(h) + "</span></li>";
            }).join("") +
          "</ul>" +
          '<div class="update-entry-links">' + links + "</div>" +
        "</li>"
      );
    }).join("");
  }

  document.querySelectorAll(".filter-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.filter = tab.getAttribute("data-filter") || "all";
      document.querySelectorAll(".filter-tab").forEach(function (other) {
        var active = other === tab;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", active ? "true" : "false");
      });
      render();
    });
  });

  var resetBtn = document.getElementById("updates-empty-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      var allTab = document.querySelector('.filter-tab[data-filter="all"]');
      if (allTab) allTab.click();
    });
  }

  render();
  document.addEventListener("kitilab:langchange", render);
})();
