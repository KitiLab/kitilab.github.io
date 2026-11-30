/* KitiLab home page: featured project band, updates preview, hero lattice canvas. */
(function () {
  "use strict";

  function t(key) { return window.kitilabT ? window.kitilabT(key) : key; }
  function lang() { return document.documentElement.lang === "zh-CN" ? "zh" : "en"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Featured project band (data-driven) ---------- */
  function renderProjects() {
    var host = document.getElementById("projects-registry");
    var projects = window.KITILAB_PROJECTS || [];
    if (!host) return;
    if (!projects.length) {
      host.innerHTML =
        '<div class="state-panel"><p class="state-title">' + esc(t("projectsEmptyTitle")) +
        "</p><p class=\"state-body\">" + esc(t("projectsEmptyBody")) + "</p></div>";
      return;
    }

    host.innerHTML = projects.filter(function (p) { return p.featured; }).map(function (p) {
      var L = p[lang()] || p.en;
      var kragLayers = [
        { code: "L1", name: "Native Ingestion", spec: "PDFium + AST + Vision" },
        { code: "L2", name: "Porter FTS5", spec: "1.96 ms @ 100k" },
        { code: "L3", name: "IVF-Int8 Vectors", spec: "5.00 ms @ 100k" },
        { code: "L4", name: "Adaptive Hybrid", spec: "6.19 ms P50" },
        { code: "L5", name: "Unified Encoders", spec: "256-d multimodal" }
      ];
      return (
        '<article class="feature-band reveal is-visible" style="margin-top:2.8rem;">' +
          '<div class="feature-grid">' +
            '<div class="feature-story">' +
              '<div class="feature-eyebrow">' +
                '<span class="feature-tag">' + esc(L.category) + "</span>" +
                '<span class="feature-version mono">' + esc(p.version) + " · " + esc(p.license) + "</span>" +
              "</div>" +
              '<h3 class="feature-title">' + esc(p.name) + " · " + esc(L.tagline) + "</h3>" +
              '<p class="feature-summary">' + esc(L.summary) + "</p>" +
              '<dl class="feature-metrics">' +
                L.specs.map(function (s) {
                  return '<div class="feature-metric">' +
                    '<dt class="feature-metric-label">' + esc(s.label) + "</dt>" +
                    '<dd class="feature-metric-value">' + esc(s.value) + "</dd>" +
                    "</div>";
                }).join("") +
              "</dl>" +
              '<div class="feature-actions">' +
                '<a href="' + esc(p.pagePath) + '" class="btn btn-accent">' + esc(L.ctaLabel) + "</a>" +
                '<a href="' + esc(p.releaseUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">' +
                  esc(t("projectsReleaseLabel")) + "</a>" +
                '<a href="' + esc(p.repoUrl) + '" target="_blank" rel="noopener noreferrer" class="icon-btn" aria-label="' +
                  esc(t("projectsRepoAria")) + '" data-tooltip="github.com/KitiLab/KeyRAG">' +
                  '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M10 1.8a8.2 8.2 0 0 0-2.59 15.98c.41.08.56-.18.56-.4v-1.4c-2.28.5-2.76-1.1-2.76-1.1-.37-.95-.91-1.2-.91-1.2-.74-.5.06-.5.06-.5.82.06 1.25.84 1.25.84.73 1.25 1.91.89 2.38.68.07-.53.28-.89.52-1.1-1.82-.2-3.73-.91-3.73-4.05 0-.9.32-1.63.84-2.2-.08-.21-.37-1.04.08-2.17 0 0 .69-.22 2.26.84a7.86 7.86 0 0 1 4.1 0c1.57-1.06 2.25-.84 2.25-.84.45 1.13.17 1.96.09 2.17.52.57.84 1.3.84 2.2 0 3.15-1.92 3.84-3.75 4.04.29.25.56.75.56 1.52v2.25c0 .22.15.48.57.4A8.2 8.2 0 0 0 10 1.8Z"/></svg></a>' +
              "</div>" +
            "</div>" +
            '<div class="krag-preview" aria-label=".krag single-file architecture preview">' +
              '<div class="krag-file-head"><span class="file-chip">.krag</span><span>memory.krag · SQLite v2</span></div>' +
              kragLayers.map(function (l) {
                return '<div class="krag-layer' + (l.code === "L4" ? " is-keyrag" : "") + '">' +
                  '<span class="krag-layer-code">' + l.code + "</span>" +
                  '<span class="krag-layer-name">' + esc(l.name) + "</span>" +
                  '<span class="krag-layer-spec">' + esc(l.spec) + "</span>" +
                  "</div>";
              }).join("") +
              '<div class="krag-preview-foot">0 PyTorch · 0 Docker · 12 MB total</div>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* ---------- Updates preview (top 3) ---------- */
  function renderUpdatesPreview() {
    var host = document.getElementById("home-updates-list");
    var updates = (window.KITILAB_UPDATES || []).slice(0, 3);
    if (!host) return;
    host.innerHTML = updates.map(function (u) {
      var L = u[lang()] || u.en;
      var cat = t("upCat" + (u.category || "releases").charAt(0).toUpperCase() + (u.category || "releases").slice(1));
      return (
        '<li><a class="update-row" href="./updates/">' +
          '<span class="update-date mono">' + esc(u.date) + "</span>" +
          '<span class="update-tag">' + esc(u.version ? u.version + " · " + cat : cat) + "</span>" +
          "<span>" +
            '<span class="update-title">' + esc(L.title) + "</span>" +
            '<span class="update-summary" style="display:block;">' + esc(L.summary) + "</span>" +
          "</span>" +
          '<span class="update-arrow" aria-hidden="true">&rarr;</span>' +
        "</a></li>"
      );
    }).join("");
  }

  /* ---------- Hero lattice canvas: native execution waves ---------- */
  function initLattice() {
    var canvas = document.getElementById("hero-lattice");
    if (!canvas || !canvas.hasAttribute("data-lattice")) return;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var raf = null;
    var pointer = { x: -9999, y: -9999, active: false };
    var start = performance.now();

    function colors() {
      var styles = getComputedStyle(document.documentElement);
      return {
        ink: styles.getPropertyValue("--ink-3").trim() || "#7B8291",
        accent: styles.getPropertyValue("--accent").trim() || "#059669"
      };
    }

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(now) {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      var c = colors();
      var time = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      var gap = 34;
      var cols = Math.ceil(w / gap) + 1;
      var rows = Math.ceil(h / gap) + 1;

      // Wave origin drifts slowly; cursor adds a gentle local swell
      var wx = w * (0.5 + 0.22 * Math.sin(time * 0.18));
      var wy = h * (0.45 + 0.18 * Math.cos(time * 0.14));

      for (var i = 0; i < cols; i++) {
        for (var j = 0; j < rows; j++) {
          var x = i * gap + gap / 2;
          var y = j * gap + gap / 2;

          var dw = Math.hypot(x - wx, y - wy);
          var wave = Math.sin(dw * 0.045 - time * 1.1);
          var dx = (x - wx) / (dw || 1);
          var dy = (y - wy) / (dw || 1);
          var amp = 3.2;

          var px = pointer.active ? x - pointer.x : 9999;
          var py = pointer.active ? y - pointer.y : 9999;
          var pd = Math.hypot(px, py);
          var pull = pd < 150 ? (1 - pd / 150) : 0;

          var ox = dx * amp * wave + (px / (pd || 1)) * pull * 7;
          var oy = dy * amp * wave + (py / (pd || 1)) * pull * 7;

          var ix = x + ox, iy = y + oy;
          var dist = Math.hypot(x - wx, y - wy);
          var base = 0.14 + 0.1 * wave;
          var a = Math.max(0.05, base - dist * 0.00045) + pull * 0.35;

          ctx.beginPath();
          ctx.arc(ix, iy, 1.1 + pull * 1.6 + Math.max(0, wave) * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = pull > 0.05 ? c.accent : c.ink;
          ctx.globalAlpha = Math.min(0.85, a);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    function staticFrame() {
      // One calm frame for prefers-reduced-motion
      raf = requestAnimationFrame(function (now) {
        var inner = raf;
        cancelAnimationFrame(inner);
        // draw once without time-based motion
        var w = canvas.clientWidth, h = canvas.clientHeight;
        var c = colors();
        ctx.clearRect(0, 0, w, h);
        var gap = 34;
        for (var x = gap / 2; x < w; x += gap) {
          for (var y = gap / 2; y < h; y += gap) {
            ctx.beginPath();
            ctx.arc(x, y, 1.1, 0, Math.PI * 2);
            ctx.fillStyle = c.ink;
            ctx.globalAlpha = 0.16;
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      });
    }

    function startLoop() {
      if (reduceMotion) { staticFrame(); return; }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }

    var panel = canvas.parentElement;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) startLoop();
          else cancelAnimationFrame(raf);
        });
      }, { threshold: 0.05 });
      io.observe(panel);
    } else {
      startLoop();
    }

    panel.addEventListener("pointermove", function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      if (reduceMotion) staticFrame();
    });
    panel.addEventListener("pointerleave", function () { pointer.active = false; });

    window.addEventListener("resize", function () {
      resize();
      if (reduceMotion) staticFrame();
    });
    document.addEventListener("kitilab:themechange", function () {
      if (reduceMotion) staticFrame();
    });
    resize();
    startLoop();
  }

  /* ---------- boot ---------- */
  function renderAll() {
    renderProjects();
    renderUpdatesPreview();
  }
  renderAll();
  document.addEventListener("kitilab:langchange", renderAll);
  document.addEventListener("kitilab:themechange", function () {
    // nothing theme-dependent beyond canvas colors, handled inside initLattice
  });
  initLattice();
})();
