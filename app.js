/* KitiLab Official Site Interactive Engine (Pure ES6 Vanilla JS, zero build) */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const state = {
    lang: "en",
    theme: "light",
    chartTab: "beir",
    beirDataset: "scifact",
    tableTab: "beir",
    tableFilter: "",
    archLayer: "ingest",
    snippetTab: "sdk",
    chartsRevealed: false,
    countersAnimated: false,
    tableTimer: null
  };

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function t(key) {
    const dict = (window.KITILAB_I18N && window.KITILAB_I18N[state.lang]) || {};
    const fallback = (window.KITILAB_I18N && window.KITILAB_I18N.en) || {};
    return dict[key] !== undefined ? dict[key] : (fallback[key] !== undefined ? fallback[key] : key);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  }

  /* ---------------------------------------------------------
   * 1. Logo Fallback Handler (R-23 / offline resilience)
   * --------------------------------------------------------- */
  function initLogoFallbacks() {
    document.querySelectorAll("[data-logo-img]").forEach(function (img) {
      function showFallback() {
        img.hidden = true;
        const fallback = img.nextElementSibling;
        if (fallback && fallback.classList.contains("logo-fallback")) {
          fallback.hidden = false;
        }
      }
      img.addEventListener("error", showFallback);
      if (img.complete && img.naturalWidth === 0) {
        showFallback();
      }
    });
  }

  /* ---------------------------------------------------------
   * 2. Theme Toggle (Light / Dark, persisted in localStorage)
   * --------------------------------------------------------- */
  function applyTheme(theme, persist) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    if (persist) {
      try {
        localStorage.setItem("kitilab-theme", state.theme);
      } catch (e) {}
    }

    const toggleBtn = document.getElementById("theme-toggle");
    const toggleText = document.getElementById("theme-toggle-text");
    if (toggleBtn) {
      const isDark = state.theme === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute("aria-label", isDark ? t("themeToLightAria") : t("themeToDarkAria"));
      if (toggleText) {
        toggleText.textContent = isDark ? t("themeLightLabel") : t("themeDarkLabel");
      }
    }
  }

  function initTheme() {
    let initial = "light";
    try {
      const saved = localStorage.getItem("kitilab-theme");
      if (saved === "dark" || saved === "light") {
        initial = saved;
      }
    } catch (e) {}
    applyTheme(initial, false);

    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        applyTheme(state.theme === "dark" ? "light" : "dark", true);
        renderActiveChart(false);
      });
    }
  }

  /* ---------------------------------------------------------
   * 3. Language Switcher (EN / 中文, persisted in localStorage)
   * --------------------------------------------------------- */
  function applyLanguage(lang, persist) {
    state.lang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = t("pageTitle");

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", t("metaDescription"));
    }

    if (persist) {
      try {
        localStorage.setItem("kitilab-lang", state.lang);
      } catch (e) {}
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (key) {
        el.textContent = t(key);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-aria");
      if (key) {
        el.setAttribute("aria-label", t(key));
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) {
        el.setAttribute("placeholder", t(key));
      }
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    applyTheme(state.theme, false);
    renderActiveChart(false);
    renderTable();
    renderArchitectureLayers();
    renderArchitectureReadout();
    renderCodeSnippet();
  }

  function initLanguage() {
    let initial = "en";
    try {
      const saved = localStorage.getItem("kitilab-lang");
      if (saved === "zh" || saved === "en") {
        initial = saved;
      }
    } catch (e) {}

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = btn.getAttribute("data-lang");
        if (next && next !== state.lang) {
          applyLanguage(next, true);
        }
      });
    });

    applyLanguage(initial, false);
  }

  /* ---------------------------------------------------------
   * 4. Mobile Navigation Drawer (Escape + focus restore)
   * --------------------------------------------------------- */
  function initMobileDrawer() {
    const openBtn = document.getElementById("mobile-menu-open");
    const closeBtn = document.getElementById("mobile-menu-close");
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!openBtn || !closeBtn || !drawer || !backdrop) return;

    function openDrawer() {
      drawer.hidden = false;
      backdrop.hidden = false;
      openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeDrawer(restoreFocus) {
      if (drawer.hidden) return;
      drawer.hidden = true;
      backdrop.hidden = true;
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (restoreFocus) {
        openBtn.focus();
      }
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", function () { closeDrawer(true); });
    backdrop.addEventListener("click", function () { closeDrawer(true); });

    drawer.querySelectorAll(".drawer-link").forEach(function (link) {
      link.addEventListener("click", function () { closeDrawer(false); });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !drawer.hidden) {
        closeDrawer(true);
      }
    });
  }

  /* ---------------------------------------------------------
   * 5. Scroll-Triggered Tabular Metric Counters (MOTION 2)
   * --------------------------------------------------------- */
  function initCounters() {
    const counters = Array.prototype.slice.call(document.querySelectorAll("[data-counter]"));
    if (!counters.length) return;

    function setFinal(el) {
      const target = parseFloat(el.getAttribute("data-counter"));
      const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      const suffix = el.getAttribute("data-suffix") || "";
      el.textContent = target.toFixed(decimals) + suffix;
    }

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      counters.forEach(setFinal);
      return;
    }

    function runCounters() {
      if (state.countersAnimated) return;
      state.countersAnimated = true;
      const duration = 680;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counters.forEach(function (el) {
          const target = parseFloat(el.getAttribute("data-counter"));
          const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
          const suffix = el.getAttribute("data-suffix") || "";
          el.textContent = (target * eased).toFixed(decimals) + suffix;
        });
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          counters.forEach(setFinal);
        }
      }
      requestAnimationFrame(tick);
    }

    const metricsHost = document.querySelector(".hero-metrics");
    if (!metricsHost) {
      runCounters();
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.25 });

    observer.observe(metricsHost);
  }

  /* ---------------------------------------------------------
   * 6. Tooltip Helper for Interactive SVG Charts
   * --------------------------------------------------------- */
  function hideTooltip() {
    const tip = document.getElementById("chart-tooltip");
    if (tip) {
      tip.hidden = true;
      tip.innerHTML = "";
    }
  }

  function showTooltip(html, evtOrEl) {
    const tip = document.getElementById("chart-tooltip");
    const stage = document.getElementById("chart-stage");
    if (!tip || !stage) return;

    tip.innerHTML = html;
    tip.hidden = false;

    const stageRect = stage.getBoundingClientRect();
    let x = 24;
    let y = 24;

    if (evtOrEl && typeof evtOrEl.clientX === "number") {
      x = evtOrEl.clientX - stageRect.left + 14;
      y = evtOrEl.clientY - stageRect.top - 12;
    } else if (evtOrEl && typeof evtOrEl.getBoundingClientRect === "function") {
      const r = evtOrEl.getBoundingClientRect();
      x = r.left - stageRect.left + r.width / 2;
      y = r.top - stageRect.top - 10;
    }

    const maxX = Math.max(12, stageRect.width - tip.offsetWidth - 16);
    const maxY = Math.max(12, stageRect.height - tip.offsetHeight - 16);
    tip.style.left = Math.max(12, Math.min(x, maxX)) + "px";
    tip.style.top = Math.max(12, Math.min(y, maxY)) + "px";
  }

  function buildTooltipHtml(title, rows, note) {
    const dtdd = rows.map(function (r) {
      return "<dt>" + escapeHtml(r[0]) + "</dt><dd>" + escapeHtml(r[1]) + "</dd>";
    }).join("");
    const noteHtml = note ? '<p class="tooltip-note">' + escapeHtml(note) + "</p>" : "";
    return '<p class="tooltip-head">' + escapeHtml(title) + '</p><dl class="tooltip-grid">' + dtdd + "</dl>" + noteHtml;
  }

  /* ---------------------------------------------------------
   * 7. Interactive SVG Benchmark Charts (4 Views)
   * --------------------------------------------------------- */
  function setLegend(items) {
    const legend = document.getElementById("chart-legend");
    if (!legend) return;
    legend.innerHTML = items.map(function (item) {
      return '<span class="legend-item">' + item.swatch + "<span>" + escapeHtml(item.label) + "</span></span>";
    }).join("");
  }

  function renderBeirChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KITILAB_DATA) return;
    const ds = window.KITILAB_DATA.beir[state.beirDataset];
    const rows = ds.systems;

    setLegend([
      { swatch: '<span class="legend-swatch legend-swatch-emerald"></span>', label: t("beirLegendKeyrag") },
      { swatch: '<span class="legend-swatch legend-swatch-local"></span>', label: t("beirLegendLocal") },
      { swatch: '<span class="legend-swatch legend-swatch-ref"></span>', label: t("beirLegendRef") }
    ]);

    const W = 860;
    const padL = 252;
    const padR = 112;
    const padT = 26;
    const rowH = 54;
    const H = padT + rows.length * rowH + 40;
    const plotW = W - padL - padR;

    const svg = svgEl("svg", {
      viewBox: "0 0 " + W + " " + H,
      class: "bench-svg",
      role: "img",
      "aria-label": state.beirDataset === "scifact" ? t("beirSelectSciFact") : t("beirSelectNfCorpus")
    });

    const defs = svgEl("defs");
    const pat = svgEl("pattern", {
      id: "ref-hatch",
      width: 8,
      height: 8,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(45)"
    });
    pat.appendChild(svgEl("line", {
      x1: 0, y1: 0, x2: 0, y2: 8,
      stroke: "var(--chart-ref-stroke)",
      "stroke-width": 2.2
    }));
    defs.appendChild(pat);
    svg.appendChild(defs);

    const tickStep = ds.maxScore === 80 ? 20 : 10;
    for (let v = 0; v <= ds.maxScore; v += tickStep) {
      const x = padL + (v / ds.maxScore) * plotW;
      svg.appendChild(svgEl("line", {
        x1: x, y1: padT - 6, x2: x, y2: padT + rows.length * rowH - 8,
        stroke: "var(--chart-grid)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: x, y: padT + rows.length * rowH + 12,
        "text-anchor": "middle",
        class: "svg-axis-label"
      }, v + "%"));
    }

    svg.appendChild(svgEl("text", {
      x: padL + plotW / 2,
      y: H - 4,
      "text-anchor": "middle",
      class: "svg-axis-label"
    }, t("beirAxisX")));

    rows.forEach(function (sys, idx) {
      const y = padT + idx * rowH;
      const barW = Math.max(4, (sys.ndcg10 / ds.maxScore) * plotW);
      const g = svgEl("g", {
        class: "svg-interactive",
        tabindex: "0",
        role: "graphics-symbol",
        "aria-label": sys.name + ", " + sys.ndcg10.toFixed(2) + "% nDCG@10, " + sys.modelSize
      });

      // Invisible hit target across the row
      g.appendChild(svgEl("rect", {
        x: 0, y: y, width: W, height: rowH - 8,
        fill: "transparent"
      }));

      g.appendChild(svgEl("text", {
        x: padL - 12,
        y: y + 18,
        "text-anchor": "end",
        class: sys.isKeyrag ? "svg-row-label svg-row-label-keyrag" : "svg-row-label"
      }, sys.name));

      const originTag = sys.isReference ? t("beirRefTag") : t("beirLocalTag");
      g.appendChild(svgEl("text", {
        x: padL - 12,
        y: y + 34,
        "text-anchor": "end",
        class: "svg-row-meta"
      }, sys.modelSize + " · " + originTag));

      const barAttrs = {
        x: padL,
        y: y + 6,
        width: barW.toFixed(1),
        height: 28,
        rx: 2,
        class: animate ? "svg-bar-anim" : ""
      };

      if (sys.isKeyrag) {
        barAttrs.fill = "var(--accent)";
      } else if (sys.isReference) {
        barAttrs.fill = "url(#ref-hatch)";
        barAttrs.stroke = "var(--chart-ref-stroke)";
        barAttrs["stroke-width"] = 1.5;
      } else {
        barAttrs.fill = "var(--chart-neutral)";
      }

      const bar = svgEl("rect", barAttrs);
      if (animate) {
        bar.style.animationDelay = (idx * 65) + "ms";
      }
      g.appendChild(bar);

      g.appendChild(svgEl("text", {
        x: padL + barW + 10,
        y: y + 25,
        class: sys.isKeyrag ? "svg-val-label svg-val-accent" : "svg-val-label"
      }, sys.ndcg10.toFixed(2) + "%"));

      const tipRows = [
        ["nDCG@10", sys.ndcg10.toFixed(2) + "%"],
        [t("tooltipModel"), sys.modelSize],
        [t("tooltipEngine"), sys.engine]
      ];
      if (sys.r10 !== null) tipRows.splice(1, 0, ["Recall@10", sys.r10.toFixed(2) + "%"]);
      if (sys.mrr10 !== null) tipRows.splice(2, 0, ["MRR@10", sys.mrr10.toFixed(2) + "%"]);
      if (sys.p50 !== null) {
        tipRows.push([t("tooltipLatency"), sys.p50.toFixed(2) + " ms P50 / " + sys.p95.toFixed(2) + " ms P95"]);
      }

      const html = buildTooltipHtml(
        sys.name,
        tipRows,
        sys.isReference ? t("tooltipRefNote") : ""
      );

      g.addEventListener("mouseenter", function (e) { showTooltip(html, e); });
      g.addEventListener("mousemove", function (e) { showTooltip(html, e); });
      g.addEventListener("mouseleave", hideTooltip);
      g.addEventListener("focus", function () { showTooltip(html, g); });
      g.addEventListener("blur", hideTooltip);

      svg.appendChild(g);
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  function renderScaleChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KITILAB_DATA) return;
    const pts = window.KITILAB_DATA.scale;

    setLegend([
      { swatch: '<span class="legend-line" style="background:var(--accent)"></span>', label: t("scaleLegendHybrid50") },
      { swatch: '<span class="legend-line" style="background:var(--chart-line-p95);border-top:2px dashed var(--chart-line-p95);height:0"></span>', label: t("scaleLegendHybrid95") },
      { swatch: '<span class="legend-line" style="background:var(--chart-line-vec)"></span>', label: t("scaleLegendVec") },
      { swatch: '<span class="legend-line" style="background:var(--chart-line-fts)"></span>', label: t("scaleLegendFts") }
    ]);

    const W = 860;
    const H = 330;
    const padL = 72;
    const padR = 44;
    const padT = 24;
    const padB = 56;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = 10;

    const svg = svgEl("svg", {
      viewBox: "0 0 " + W + " " + H,
      class: "bench-svg",
      role: "img",
      "aria-label": t("chartTabScale")
    });

    // Sub-10 ms highlighted band
    svg.appendChild(svgEl("rect", {
      x: padL,
      y: padT,
      width: plotW,
      height: plotH,
      fill: "var(--accent-tint)",
      opacity: "0.45"
    }));

    svg.appendChild(svgEl("text", {
      x: padL + plotW - 10,
      y: padT + 18,
      "text-anchor": "end",
      class: "svg-val-label svg-val-accent"
    }, t("scaleSub10Zone")));

    // Horizontal grid lines (0, 2, 4, 6, 8, 10 ms)
    for (let yVal = 0; yVal <= maxY; yVal += 2) {
      const y = padT + plotH - (yVal / maxY) * plotH;
      svg.appendChild(svgEl("line", {
        x1: padL, y1: y, x2: padL + plotW, y2: y,
        stroke: "var(--chart-grid)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: padL - 10, y: y + 4,
        "text-anchor": "end",
        class: "svg-axis-label"
      }, yVal + " ms"));
    }

    const xForIndex = function (i) {
      return padL + (i / (pts.length - 1)) * plotW;
    };
    const yForVal = function (v) {
      return padT + plotH - (v / maxY) * plotH;
    };

    // X-axis labels
    pts.forEach(function (pt, i) {
      const x = xForIndex(i);
      svg.appendChild(svgEl("line", {
        x1: x, y1: padT, x2: x, y2: padT + plotH,
        stroke: "var(--chart-grid)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: x, y: padT + plotH + 22,
        "text-anchor": "middle",
        class: "svg-val-label"
      }, pt.label));
      svg.appendChild(svgEl("text", {
        x: x, y: padT + plotH + 37,
        "text-anchor": "middle",
        class: "svg-axis-label"
      }, pt.vaultMb.toFixed(1) + " MB"));
    });

    svg.appendChild(svgEl("text", {
      x: padL + plotW / 2, y: H - 4,
      "text-anchor": "middle",
      class: "svg-axis-label"
    }, t("scaleAxisX")));

    const series = [
      { key: "fts5P50", label: t("scaleLegendFts"), stroke: "var(--chart-line-fts)", width: 2, dash: "" },
      { key: "vecP50", label: t("scaleLegendVec"), stroke: "var(--chart-line-vec)", width: 2, dash: "" },
      { key: "hybridP95", label: t("scaleLegendHybrid95"), stroke: "var(--chart-line-p95)", width: 2, dash: "5 4" },
      { key: "hybridP50", label: t("scaleLegendHybrid50"), stroke: "var(--accent)", width: 3, dash: "" }
    ];

    series.forEach(function (s) {
      const d = pts.map(function (pt, i) {
        return (i === 0 ? "M" : "L") + xForIndex(i).toFixed(1) + " " + yForVal(pt[s.key]).toFixed(1);
      }).join(" ");

      const pathAttrs = {
        d: d,
        fill: "none",
        stroke: s.stroke,
        "stroke-width": s.width,
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      };
      if (s.dash) {
        pathAttrs["stroke-dasharray"] = s.dash;
      } else if (animate) {
        pathAttrs["stroke-dasharray"] = "1000";
        pathAttrs.class = "svg-line-anim";
      }
      svg.appendChild(svgEl("path", pathAttrs));
    });

    // Interactive points for every scale step
    pts.forEach(function (pt, i) {
      const x = xForIndex(i);
      const yHybrid = yForVal(pt.hybridP50);

      const g = svgEl("g", {
        class: "svg-interactive",
        tabindex: "0",
        role: "graphics-symbol",
        "aria-label": pt.chunks.toLocaleString() + " chunks: Hybrid " + pt.hybridP50.toFixed(2) + " ms P50, " + pt.hybridP95.toFixed(2) + " ms P95"
      });

      g.appendChild(svgEl("circle", { cx: x, cy: yForVal(pt.fts5P50), r: 4, fill: "var(--chart-line-fts)" }));
      g.appendChild(svgEl("circle", { cx: x, cy: yForVal(pt.vecP50), r: 4, fill: "var(--chart-line-vec)" }));
      g.appendChild(svgEl("circle", { cx: x, cy: yForVal(pt.hybridP95), r: 4, fill: "var(--chart-line-p95)" }));
      g.appendChild(svgEl("circle", {
        cx: x, cy: yHybrid, r: 6,
        fill: "var(--accent)",
        stroke: "var(--surface)",
        "stroke-width": 2
      }));

      g.appendChild(svgEl("text", {
        x: x,
        y: yHybrid - 13,
        "text-anchor": i === pts.length - 1 ? "end" : "middle",
        class: "svg-val-label svg-val-accent"
      }, pt.hybridP50.toFixed(2) + " ms"));

      const html = buildTooltipHtml(
        pt.chunks.toLocaleString() + " chunks (.krag)",
        [
          [t("scaleLegendHybrid50"), pt.hybridP50.toFixed(2) + " ms"],
          [t("scaleLegendHybrid95"), pt.hybridP95.toFixed(2) + " ms"],
          [t("scaleLegendVec"), pt.vecP50.toFixed(2) + " ms"],
          [t("scaleLegendFts"), pt.fts5P50.toFixed(2) + " ms"],
          [t("tooltipBuckets"), String(pt.buckets)],
          [t("tooltipVault"), pt.vaultMb.toFixed(1) + " MB"]
        ],
        ""
      );

      g.addEventListener("mouseenter", function (e) { showTooltip(html, e); });
      g.addEventListener("mousemove", function (e) { showTooltip(html, e); });
      g.addEventListener("mouseleave", hideTooltip);
      g.addEventListener("focus", function () { showTooltip(html, g); });
      g.addEventListener("blur", hideTooltip);

      svg.appendChild(g);
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  function renderFootprintChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KITILAB_DATA) return;
    const rows = window.KITILAB_DATA.footprint;

    setLegend([
      { swatch: '<span class="legend-swatch legend-swatch-emerald"></span>', label: "KeyRAG v2.0 (12 MB)" },
      { swatch: '<span class="legend-swatch legend-swatch-local"></span>', label: "Reference Stacks (Log Scale)" }
    ]);

    const W = 860;
    const padL = 290;
    const padR = 132;
    const padT = 26;
    const rowH = 58;
    const H = padT + rows.length * rowH + 46;
    const plotW = W - padL - padR;

    const minLog = Math.log10(1);
    const maxLog = Math.log10(4000);

    const xForMb = function (mb) {
      return padL + ((Math.log10(mb) - minLog) / (maxLog - minLog)) * plotW;
    };

    const svg = svgEl("svg", {
      viewBox: "0 0 " + W + " " + H,
      class: "bench-svg",
      role: "img",
      "aria-label": t("chartTabFootprint")
    });

    [10, 100, 1000, 3200].forEach(function (tick) {
      const x = xForMb(tick);
      svg.appendChild(svgEl("line", {
        x1: x, y1: padT - 6, x2: x, y2: padT + rows.length * rowH - 8,
        stroke: "var(--chart-grid)",
        "stroke-width": 1
      }));
      const lbl = tick >= 1000 ? (tick / 1000).toFixed(tick === 3200 ? 1 : 0) + " GB" : tick + " MB";
      svg.appendChild(svgEl("text", {
        x: x, y: padT + rows.length * rowH + 14,
        "text-anchor": "middle",
        class: "svg-axis-label"
      }, lbl));
    });

    svg.appendChild(svgEl("text", {
      x: padL + plotW / 2, y: H - 6,
      "text-anchor": "middle",
      class: "svg-axis-label"
    }, t("fpAxisX")));

    rows.forEach(function (item, idx) {
      const y = padT + idx * rowH;
      const barW = Math.max(8, xForMb(item.mb) - padL);

      const g = svgEl("g", {
        class: "svg-interactive",
        tabindex: "0",
        role: "graphics-symbol",
        "aria-label": item.name + ": " + item.displaySize + " (" + item.ratio + ")"
      });

      g.appendChild(svgEl("rect", {
        x: 0, y: y, width: W, height: rowH - 8, fill: "transparent"
      }));

      g.appendChild(svgEl("text", {
        x: padL - 12,
        y: y + 25,
        "text-anchor": "end",
        class: item.isKeyrag ? "svg-row-label svg-row-label-keyrag" : "svg-row-label"
      }, item.name));

      const bar = svgEl("rect", {
        x: padL,
        y: y + 8,
        width: barW.toFixed(1),
        height: 28,
        rx: 2,
        fill: item.isKeyrag ? "var(--accent)" : "var(--chart-neutral)",
        class: animate ? "svg-bar-anim" : ""
      });
      if (animate) {
        bar.style.animationDelay = (idx * 75) + "ms";
      }
      g.appendChild(bar);

      g.appendChild(svgEl("text", {
        x: padL + barW + 10,
        y: y + 26,
        class: item.isKeyrag ? "svg-val-label svg-val-accent" : "svg-val-label"
      }, item.displaySize + " (" + item.ratio + ")"));

      const html = buildTooltipHtml(
        item.name,
        [
          [t("thVaultSize"), item.displaySize],
          [t("tooltipRatio"), item.ratio]
        ],
        t(item.detailKey)
      );

      g.addEventListener("mouseenter", function (e) { showTooltip(html, e); });
      g.addEventListener("mousemove", function (e) { showTooltip(html, e); });
      g.addEventListener("mouseleave", hideTooltip);
      g.addEventListener("focus", function () { showTooltip(html, g); });
      g.addEventListener("blur", hideTooltip);

      svg.appendChild(g);
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  function renderMultidomainChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KITILAB_DATA) return;
    const rows = window.KITILAB_DATA.multidomain;

    setLegend([
      { swatch: '<span class="legend-swatch legend-swatch-emerald"></span>', label: t("thPrimary") },
      { swatch: '<span class="legend-swatch legend-swatch-local"></span>', label: t("thSecondary") }
    ]);

    const W = 860;
    const padL = 240;
    const padR = 165;
    const padT = 22;
    const rowH = 68;
    const H = padT + rows.length * rowH + 40;
    const plotW = W - padL - padR;

    const svg = svgEl("svg", {
      viewBox: "0 0 " + W + " " + H,
      class: "bench-svg",
      role: "img",
      "aria-label": t("chartTabMultidomain")
    });

    [0, 25, 50, 75, 100].forEach(function (v) {
      const x = padL + (v / 100) * plotW;
      svg.appendChild(svgEl("line", {
        x1: x, y1: padT - 4, x2: x, y2: padT + rows.length * rowH - 10,
        stroke: "var(--chart-grid)",
        "stroke-width": 1
      }));
      svg.appendChild(svgEl("text", {
        x: x, y: padT + rows.length * rowH + 12,
        "text-anchor": "middle",
        class: "svg-axis-label"
      }, v + "%"));
    });

    svg.appendChild(svgEl("text", {
      x: padL + plotW / 2, y: H - 4,
      "text-anchor": "middle",
      class: "svg-axis-label"
    }, t("mdChartCaption")));

    rows.forEach(function (item, idx) {
      const y = padT + idx * rowH;
      const wPrimary = (item.primaryScore / 100) * plotW;
      const wSecondary = (item.secondaryScore / 100) * plotW;

      const g = svgEl("g", {
        class: "svg-interactive",
        tabindex: "0",
        role: "graphics-symbol",
        "aria-label": t(item.domainKey) + ": " + item.primaryScore.toFixed(2) + "% " + item.primaryMetricLabel + ", " + item.p50.toFixed(2) + " ms P50"
      });

      g.appendChild(svgEl("rect", {
        x: 0, y: y, width: W, height: rowH - 8, fill: "transparent"
      }));

      g.appendChild(svgEl("text", {
        x: padL - 12,
        y: y + 20,
        "text-anchor": "end",
        class: "svg-row-label svg-row-label-keyrag"
      }, t(item.domainKey)));

      g.appendChild(svgEl("text", {
        x: padL - 12,
        y: y + 36,
        "text-anchor": "end",
        class: "svg-row-meta"
      }, item.p50.toFixed(2) + " ms P50"));

      const b1 = svgEl("rect", {
        x: padL,
        y: y + 6,
        width: wPrimary.toFixed(1),
        height: 17,
        rx: 2,
        fill: "var(--accent)",
        class: animate ? "svg-bar-anim" : ""
      });
      if (animate) b1.style.animationDelay = (idx * 70) + "ms";
      g.appendChild(b1);

      const b2 = svgEl("rect", {
        x: padL,
        y: y + 27,
        width: wSecondary.toFixed(1),
        height: 12,
        rx: 2,
        fill: "var(--chart-neutral)",
        class: animate ? "svg-bar-anim" : ""
      });
      if (animate) b2.style.animationDelay = (idx * 70 + 60) + "ms";
      g.appendChild(b2);

      g.appendChild(svgEl("text", {
        x: padL + plotW + 12,
        y: y + 19,
        class: "svg-val-label svg-val-accent"
      }, item.primaryScore.toFixed(2) + "% " + item.primaryMetricLabel));

      g.appendChild(svgEl("text", {
        x: padL + plotW + 12,
        y: y + 36,
        class: "svg-row-meta"
      }, item.secondaryScore.toFixed(2) + "% " + item.secondaryMetricLabel));

      const html = buildTooltipHtml(
        t(item.domainKey),
        [
          [item.primaryMetricLabel, item.primaryScore.toFixed(2) + "%"],
          [item.secondaryMetricLabel, item.secondaryScore.toFixed(2) + "%"],
          [item.extraMetricLabel, item.extraScore.toFixed(2) + "%"],
          [t("thP50"), item.p50.toFixed(2) + " ms"],
          [t("tooltipDataset"), t(item.datasetKey)]
        ],
        t(item.noteKey)
      );

      g.addEventListener("mouseenter", function (e) { showTooltip(html, e); });
      g.addEventListener("mousemove", function (e) { showTooltip(html, e); });
      g.addEventListener("mouseleave", hideTooltip);
      g.addEventListener("focus", function () { showTooltip(html, g); });
      g.addEventListener("blur", hideTooltip);

      svg.appendChild(g);
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  function renderActiveChart(animate) {
    hideTooltip();
    const shouldAnimate = animate && !prefersReducedMotion();

    const subbar = document.getElementById("beir-subbar");
    const segGroup = subbar ? subbar.querySelector(".segmented-control") : null;
    const ablation = document.getElementById("ablation-note");
    const stage = document.getElementById("chart-stage");

    if (segGroup) {
      segGroup.hidden = state.chartTab !== "beir";
    }
    if (ablation) {
      ablation.hidden = state.chartTab !== "beir";
    }
    if (stage) {
      stage.setAttribute("aria-labelledby", "tab-" + state.chartTab);
    }

    if (state.chartTab === "beir") {
      renderBeirChart(shouldAnimate);
    } else if (state.chartTab === "scale") {
      renderScaleChart(shouldAnimate);
    } else if (state.chartTab === "footprint") {
      renderFootprintChart(shouldAnimate);
    } else {
      renderMultidomainChart(shouldAnimate);
    }
  }

  function wireTablistKeyboard(container, selector, onSelect) {
    if (!container) return;
    container.addEventListener("keydown", function (e) {
      const tabs = Array.prototype.slice.call(container.querySelectorAll(selector));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      let next = idx;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        next = (idx + 1) % tabs.length;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        next = (idx - 1 + tabs.length) % tabs.length;
      } else if (e.key === "Home") {
        next = 0;
      } else if (e.key === "End") {
        next = tabs.length - 1;
      } else {
        return;
      }

      e.preventDefault();
      tabs[next].focus();
      onSelect(tabs[next]);
    });
  }

  function initCharts() {
    const tablist = document.getElementById("chart-tablist");
    const tabs = tablist ? tablist.querySelectorAll(".chart-tab") : [];

    function selectChartTab(btn) {
      const next = btn.getAttribute("data-chart");
      if (!next) return;
      state.chartTab = next;
      tabs.forEach(function (tb) {
        const active = tb === btn;
        tb.classList.toggle("is-active", active);
        tb.setAttribute("aria-selected", String(active));
      });
      renderActiveChart(true);
    }

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () { selectChartTab(btn); });
    });

    wireTablistKeyboard(tablist, ".chart-tab", selectChartTab);

    document.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const ds = btn.getAttribute("data-beir");
        if (!ds || ds === state.beirDataset) return;
        state.beirDataset = ds;
        document.querySelectorAll(".seg-btn").forEach(function (b) {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderActiveChart(true);
      });
    });

    const benchSection = document.getElementById("benchmarks");
    if (benchSection && typeof IntersectionObserver !== "undefined" && !prefersReducedMotion()) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !state.chartsRevealed) {
            state.chartsRevealed = true;
            renderActiveChart(true);
            observer.disconnect();
          }
        });
      }, { threshold: 0.15 });
      observer.observe(benchSection);
    }

    renderActiveChart(false);
  }

  /* ---------------------------------------------------------
   * 8. Filterable Benchmark Tables with Loading/Empty/Error States
   * --------------------------------------------------------- */
  function buildTableData() {
    if (!window.KITILAB_DATA) {
      return null;
    }

    if (state.tableTab === "beir") {
      const headers = [
        { label: t("thDataset"), num: false },
        { label: t("thSystem"), num: false },
        { label: t("thOrigin"), num: false },
        { label: t("thModelSize"), num: true },
        { label: t("thNdcg10"), num: true },
        { label: t("thRecall10"), num: true },
        { label: t("thMrr10"), num: true },
        { label: t("thLatency"), num: true }
      ];
      const rows = [];
      ["scifact", "nfcorpus"].forEach(function (key) {
        const dsLabel = key === "scifact" ? "BEIR SciFact" : "BEIR NFCorpus";
        window.KITILAB_DATA.beir[key].systems.forEach(function (s) {
          rows.push({
            isKeyrag: s.isKeyrag,
            cells: [
              { text: dsLabel, num: false },
              { text: s.name, num: false },
              { text: s.isReference ? t("originRef") : t("originLocal"), num: false, badge: !s.isReference ? "local" : "ref" },
              { text: s.modelSize, num: true },
              { text: s.ndcg10.toFixed(2) + "%", num: true },
              { text: s.r10 !== null ? s.r10.toFixed(2) + "%" : "N/A", num: true },
              { text: s.mrr10 !== null ? s.mrr10.toFixed(2) + "%" : "N/A", num: true },
              { text: s.p50 !== null ? s.p50.toFixed(2) + " / " + s.p95.toFixed(2) + " ms" : "Ref", num: true }
            ]
          });
        });
      });
      return { headers: headers, rows: rows };
    }

    if (state.tableTab === "scale") {
      return {
        headers: [
          { label: t("thScale"), num: false },
          { label: t("thBuckets"), num: true },
          { label: t("thFts5"), num: true },
          { label: t("thVec"), num: true },
          { label: t("thHybrid50"), num: true },
          { label: t("thHybrid95"), num: true },
          { label: t("thVaultSize"), num: true }
        ],
        rows: window.KITILAB_DATA.scale.map(function (pt) {
          return {
            isKeyrag: pt.chunks === 100000,
            cells: [
              { text: pt.chunks.toLocaleString() + " chunks", num: false },
              { text: String(pt.buckets), num: true },
              { text: pt.fts5P50.toFixed(2) + " ms", num: true },
              { text: pt.vecP50.toFixed(2) + " ms", num: true },
              { text: pt.hybridP50.toFixed(2) + " ms", num: true },
              { text: pt.hybridP95.toFixed(2) + " ms", num: true },
              { text: pt.vaultMb.toFixed(1) + " MB", num: true }
            ]
          };
        })
      };
    }

    if (state.tableTab === "multidomain") {
      return {
        headers: [
          { label: t("thDomain"), num: false },
          { label: t("tooltipDataset"), num: false },
          { label: t("thPrimary"), num: true },
          { label: t("thSecondary"), num: true },
          { label: t("thExtra"), num: true },
          { label: t("thP50"), num: true }
        ],
        rows: window.KITILAB_DATA.multidomain.map(function (m) {
          return {
            isKeyrag: false,
            cells: [
              { text: t(m.domainKey), num: false },
              { text: t(m.datasetKey), num: false },
              { text: m.primaryScore.toFixed(2) + "% (" + m.primaryMetricLabel + ")", num: true },
              { text: m.secondaryScore.toFixed(2) + "% (" + m.secondaryMetricLabel + ")", num: true },
              { text: m.extraScore.toFixed(2) + "% (" + m.extraMetricLabel + ")", num: true },
              { text: m.p50.toFixed(2) + " ms", num: true }
            ]
          };
        })
      };
    }

    return {
      headers: [
        { label: t("thPaper"), num: false },
        { label: t("thPages"), num: true },
        { label: t("thLayout"), num: false },
        { label: t("thParseTime"), num: true },
        { label: t("thThroughput"), num: true },
        { label: t("thFigures"), num: true }
      ],
      rows: window.KITILAB_DATA.pdfSpeed.map(function (p) {
        return {
          isKeyrag: false,
          cells: [
            { text: p.paper, num: false },
            { text: String(p.pages), num: true },
            { text: t(p.layoutKey), num: false },
            { text: p.parseMs.toFixed(1) + " ms", num: true },
            { text: p.pagesPerSec.toFixed(1) + " pages/sec", num: true },
            { text: String(p.figures), num: true }
          ]
        };
      })
    };
  }

  function renderTable() {
    const loadingEl = document.getElementById("table-loading");
    const errorEl = document.getElementById("table-error");
    const emptyEl = document.getElementById("table-empty");
    const scrollEl = document.getElementById("table-scroll");
    const thead = document.getElementById("benchmark-thead");
    const tbody = document.getElementById("benchmark-tbody");
    const countEl = document.getElementById("table-row-count");
    const clearBtn = document.getElementById("table-filter-clear");

    if (!thead || !tbody || !scrollEl) return;

    if (loadingEl) loadingEl.hidden = true;
    if (clearBtn) clearBtn.hidden = !state.tableFilter.trim();

    let model = null;
    try {
      model = buildTableData();
    } catch (err) {
      model = null;
    }

    if (!model) {
      scrollEl.hidden = true;
      if (emptyEl) emptyEl.hidden = true;
      if (errorEl) errorEl.hidden = false;
      if (countEl) countEl.textContent = "";
      return;
    }

    if (errorEl) errorEl.hidden = true;

    const query = state.tableFilter.trim().toLowerCase();
    const filtered = model.rows.filter(function (row) {
      if (!query) return true;
      return row.cells.some(function (c) {
        return c.text.toLowerCase().indexOf(query) !== -1;
      });
    });

    if (countEl) {
      countEl.textContent = filtered.length + " / " + model.rows.length + " " + t("tableRowsShown");
    }

    if (!filtered.length) {
      scrollEl.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    scrollEl.hidden = false;

    thead.innerHTML = "<tr>" + model.headers.map(function (h) {
      return '<th scope="col"' + (h.num ? ' class="num-col"' : "") + ">" + escapeHtml(h.label) + "</th>";
    }).join("") + "</tr>";

    tbody.innerHTML = filtered.map(function (row) {
      const trClass = row.isKeyrag ? ' class="is-keyrag-row"' : "";
      const tds = row.cells.map(function (c) {
        if (c.badge) {
          const bClass = c.badge === "local" ? "origin-badge origin-badge-local" : "origin-badge";
          return '<td><span class="' + bClass + '">' + escapeHtml(c.text) + "</span></td>";
        }
        return "<td" + (c.num ? ' class="num-col"' : "") + ">" + escapeHtml(c.text) + "</td>";
      }).join("");
      return "<tr" + trClass + ">" + tds + "</tr>";
    }).join("");
  }

  function switchTableTab(btn) {
    const next = btn.getAttribute("data-table");
    if (!next) return;
    state.tableTab = next;

    document.querySelectorAll(".table-tab").forEach(function (tb) {
      const active = tb === btn;
      tb.classList.toggle("is-active", active);
      tb.setAttribute("aria-selected", String(active));
    });

    const loadingEl = document.getElementById("table-loading");
    const scrollEl = document.getElementById("table-scroll");
    const emptyEl = document.getElementById("table-empty");

    if (state.tableTimer) {
      clearTimeout(state.tableTimer);
    }

    if (prefersReducedMotion()) {
      renderTable();
      return;
    }

    if (loadingEl && scrollEl) {
      scrollEl.hidden = true;
      if (emptyEl) emptyEl.hidden = true;
      loadingEl.hidden = false;
      state.tableTimer = setTimeout(function () {
        renderTable();
      }, 110);
    } else {
      renderTable();
    }
  }

  function initTables() {
    const tablist = document.getElementById("table-tablist");
    const tabs = tablist ? tablist.querySelectorAll(".table-tab") : [];

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () { switchTableTab(btn); });
    });

    wireTablistKeyboard(tablist, ".table-tab", switchTableTab);

    const filterInput = document.getElementById("table-filter-input");
    const clearBtn = document.getElementById("table-filter-clear");
    const emptyReset = document.getElementById("table-empty-reset");
    const errorRetry = document.getElementById("table-error-retry");

    function resetFilter() {
      state.tableFilter = "";
      if (filterInput) {
        filterInput.value = "";
        filterInput.focus();
      }
      renderTable();
    }

    if (filterInput) {
      filterInput.addEventListener("input", function () {
        state.tableFilter = filterInput.value;
        renderTable();
      });
    }

    if (clearBtn) clearBtn.addEventListener("click", resetFilter);
    if (emptyReset) emptyReset.addEventListener("click", resetFilter);
    if (errorRetry) errorRetry.addEventListener("click", renderTable);

    renderTable();
  }

  /* ---------------------------------------------------------
   * 9. Interactive .krag Single-File Architecture Inspector
   * --------------------------------------------------------- */
  function renderArchitectureLayers() {
    const list = document.getElementById("arch-layer-list");
    if (!list || !window.KITILAB_DATA) return;

    list.innerHTML = "";
    window.KITILAB_DATA.architectureLayers.forEach(function (layer) {
      const active = layer.id === state.archLayer;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arch-layer-btn" + (active ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("aria-controls", "arch-readout");
      btn.setAttribute("data-layer", layer.id);
      btn.innerHTML =
        '<span class="layer-code">' + escapeHtml(layer.code) + "</span>" +
        '<span class="layer-name">' + escapeHtml(t(layer.titleKey)) + "</span>" +
        '<span class="layer-spec">' + escapeHtml(layer.shortSpec) + "</span>";

      btn.addEventListener("click", function () {
        selectArchitectureLayer(layer.id);
      });
      list.appendChild(btn);
    });
  }

  function selectArchitectureLayer(layerId) {
    state.archLayer = layerId;
    document.querySelectorAll(".arch-layer-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-layer") === layerId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderArchitectureReadout();
  }

  function renderArchitectureReadout() {
    if (!window.KITILAB_DATA) return;
    const layer = window.KITILAB_DATA.architectureLayers.find(function (l) {
      return l.id === state.archLayer;
    }) || window.KITILAB_DATA.architectureLayers[0];

    const titleEl = document.getElementById("readout-title");
    const descEl = document.getElementById("readout-desc");
    const metricsEl = document.getElementById("readout-metrics");
    const provEl = document.getElementById("readout-provenance");

    if (titleEl) titleEl.textContent = t(layer.titleKey);
    if (descEl) descEl.textContent = t(layer.descKey);
    if (provEl) provEl.textContent = layer.provenance;
    if (metricsEl) {
      metricsEl.innerHTML = layer.metrics.map(function (m) {
        return '<div class="readout-metric-box"><dt>' + escapeHtml(t(m.labelKey)) + "</dt><dd>" + escapeHtml(m.value) + "</dd></div>";
      }).join("");
    }
  }

  function initArchitecture() {
    const list = document.getElementById("arch-layer-list");
    renderArchitectureLayers();
    renderArchitectureReadout();
    wireTablistKeyboard(list, ".arch-layer-btn", function (btn) {
      const id = btn.getAttribute("data-layer");
      if (id) selectArchitectureLayer(id);
    });
  }

  /* ---------------------------------------------------------
   * 10. Interactive Integration Switcher + Copy-to-Clipboard
   * --------------------------------------------------------- */
  function renderCodeSnippet() {
    if (!window.KITILAB_DATA) return;
    const item = window.KITILAB_DATA.snippets[state.snippetTab] || window.KITILAB_DATA.snippets.sdk;
    const filenameEl = document.getElementById("code-filename");
    const contentEl = document.getElementById("code-content");
    if (filenameEl) filenameEl.textContent = item.filename;
    if (contentEl) contentEl.textContent = item[state.lang] || item.en;
  }

  function copyTextToClipboard(text, onSuccess, onFail) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        fallbackCopy(text, onSuccess, onFail);
      });
    } else {
      fallbackCopy(text, onSuccess, onFail);
    }
  }

  function fallbackCopy(text, onSuccess, onFail) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) onSuccess();
      else onFail();
    } catch (e) {
      onFail();
    }
  }

  function initQuickstart() {
    const tablist = document.getElementById("code-tablist");
    const tabs = tablist ? tablist.querySelectorAll(".rail-tab") : [];

    function selectSnippetTab(btn) {
      const next = btn.getAttribute("data-snippet");
      if (!next) return;
      state.snippetTab = next;
      tabs.forEach(function (tb) {
        const active = tb === btn;
        tb.classList.toggle("is-active", active);
        tb.setAttribute("aria-selected", String(active));
      });
      renderCodeSnippet();
    }

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () { selectSnippetTab(btn); });
    });

    wireTablistKeyboard(tablist, ".rail-tab", selectSnippetTab);

    const copyBtn = document.getElementById("copy-code-btn");
    const feedback = document.getElementById("copy-feedback");
    let feedbackTimer = null;

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const codeEl = document.getElementById("code-content");
        const raw = codeEl ? codeEl.textContent : "";
        copyTextToClipboard(
          raw,
          function () {
            if (feedback) feedback.textContent = t("copyBtnCopied");
            clearTimeout(feedbackTimer);
            feedbackTimer = setTimeout(function () {
              if (feedback) feedback.textContent = "";
            }, 2400);
          },
          function () {
            if (feedback) feedback.textContent = t("copyBtnFailed");
          }
        );
      });
    }

    const reproBtn = document.getElementById("copy-repro-btn");
    if (reproBtn) {
      let reproTimer = null;
      reproBtn.addEventListener("click", function () {
        const cmdEl = document.getElementById("repro-cmd");
        const raw = cmdEl ? cmdEl.textContent : "";
        copyTextToClipboard(
          raw,
          function () {
            reproBtn.textContent = t("copyBtnCopied");
            clearTimeout(reproTimer);
            reproTimer = setTimeout(function () {
              reproBtn.textContent = t("copyBtnLabel");
            }, 2400);
          },
          function () {
            reproBtn.textContent = t("copyBtnFailed");
          }
        );
      });
    }

    renderCodeSnippet();
  }

  /* ---------------------------------------------------------
   * Bootstrap
   * --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initLogoFallbacks();
    initTheme();
    initMobileDrawer();
    initCharts();
    initTables();
    initArchitecture();
    initQuickstart();
    initLanguage();
    initCounters();
  });
})();
