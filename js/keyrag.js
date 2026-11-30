/* KeyRAG v2.0 Dedicated Page Controller (Animated SVG Charts, Tables, Layer Inspector, Quickstart) */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const state = {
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

  function S() { return window.KITILAB_SITE; }

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  /* Metric Counters (MOTION 2) */
  function initCounters() {
    const counters = Array.prototype.slice.call(document.querySelectorAll("[data-counter]"));
    if (!counters.length) return;

    function setFinal(el) {
      const target = parseFloat(el.getAttribute("data-counter"));
      const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      const suffix = el.getAttribute("data-suffix") || "";
      el.textContent = target.toFixed(decimals) + suffix;
    }

    if (S().prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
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
        if (progress < 1) requestAnimationFrame(tick);
        else counters.forEach(setFinal);
      }
      requestAnimationFrame(tick);
    }

    const host = document.querySelector(".hero-metrics");
    if (!host) { runCounters(); return; }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.25 });
    observer.observe(host);
  }

  /* Tooltips */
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
    const esc = S().escapeHtml;
    const dtdd = rows.map(function (r) {
      return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
    }).join("");
    const noteHtml = note ? '<p class="tooltip-note">' + esc(note) + "</p>" : "";
    return '<p class="tooltip-head">' + esc(title) + '</p><dl class="tooltip-grid">' + dtdd + "</dl>" + noteHtml;
  }

  function setLegend(items) {
    const legend = document.getElementById("chart-legend");
    if (!legend) return;
    legend.innerHTML = items.map(function (item) {
      return '<span class="legend-item">' + item.swatch + "<span>" + S().escapeHtml(item.label) + "</span></span>";
    }).join("");
  }

  /* Chart 1: BEIR SciFact & NFCorpus */
  function renderBeirChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KEYRAG_DATA) return;
    const t = S().t;
    const ds = window.KEYRAG_DATA.beir[state.beirDataset];
    const rows = ds.systems;

    setLegend([
      { swatch: '<span class="legend-swatch legend-swatch-emerald"></span>', label: t("beirLegendKeyrag") },
      { swatch: '<span class="legend-swatch legend-swatch-local"></span>', label: t("beirLegendLocal") },
      { swatch: '<span class="legend-swatch legend-swatch-ref"></span>', label: t("beirLegendRef") }
    ]);

    const W = 860, padL = 252, padR = 112, padT = 26, rowH = 54;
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
      id: "ref-hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)"
    });
    pat.appendChild(svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "var(--chart-ref-stroke)", "stroke-width": 2.2 }));
    defs.appendChild(pat);
    svg.appendChild(defs);

    const tickStep = ds.maxScore === 80 ? 20 : 10;
    for (let v = 0; v <= ds.maxScore; v += tickStep) {
      const x = padL + (v / ds.maxScore) * plotW;
      svg.appendChild(svgEl("line", { x1: x, y1: padT - 6, x2: x, y2: padT + rows.length * rowH - 8, stroke: "var(--chart-grid)", "stroke-width": 1 }));
      svg.appendChild(svgEl("text", { x: x, y: padT + rows.length * rowH + 12, "text-anchor": "middle", class: "svg-axis-label" }, v + "%"));
    }

    svg.appendChild(svgEl("text", { x: padL + plotW / 2, y: H - 4, "text-anchor": "middle", class: "svg-axis-label" }, t("beirAxisX")));

    rows.forEach(function (sys, idx) {
      const y = padT + idx * rowH;
      const barW = Math.max(4, (sys.ndcg10 / ds.maxScore) * plotW);
      const g = svgEl("g", {
        class: "svg-interactive",
        tabindex: "0",
        role: "graphics-symbol",
        "aria-label": sys.name + ", " + sys.ndcg10.toFixed(2) + "% nDCG@10, " + sys.modelSize
      });

      g.appendChild(svgEl("rect", { x: 0, y: y, width: W, height: rowH - 8, fill: "transparent" }));
      g.appendChild(svgEl("text", { x: padL - 12, y: y + 18, "text-anchor": "end", class: sys.isKeyrag ? "svg-row-label svg-row-label-keyrag" : "svg-row-label" }, sys.name));
      g.appendChild(svgEl("text", { x: padL - 12, y: y + 34, "text-anchor": "end", class: "svg-row-meta" }, sys.modelSize + " · " + (sys.isReference ? t("beirRefTag") : t("beirLocalTag"))));

      const barAttrs = { x: padL, y: y + 6, width: barW.toFixed(1), height: 28, rx: 2, class: animate ? "svg-bar-anim" : "" };
      if (sys.isKeyrag) barAttrs.fill = "var(--accent)";
      else if (sys.isReference) {
        barAttrs.fill = "url(#ref-hatch)";
        barAttrs.stroke = "var(--chart-ref-stroke)";
        barAttrs["stroke-width"] = 1.5;
      } else barAttrs.fill = "var(--chart-neutral)";

      const bar = svgEl("rect", barAttrs);
      if (animate) bar.style.animationDelay = (idx * 65) + "ms";
      g.appendChild(bar);

      g.appendChild(svgEl("text", { x: padL + barW + 10, y: y + 25, class: sys.isKeyrag ? "svg-val-label svg-val-accent" : "svg-val-label" }, sys.ndcg10.toFixed(2) + "%"));

      const tipRows = [
        ["nDCG@10", sys.ndcg10.toFixed(2) + "%"],
        [t("tooltipModel"), sys.modelSize],
        [t("tooltipEngine"), sys.engine]
      ];
      if (sys.r10 !== null) tipRows.splice(1, 0, ["Recall@10", sys.r10.toFixed(2) + "%"]);
      if (sys.mrr10 !== null) tipRows.splice(2, 0, ["MRR@10", sys.mrr10.toFixed(2) + "%"]);
      if (sys.p50 !== null) tipRows.push([t("tooltipLatency"), sys.p50.toFixed(2) + " ms P50 / " + sys.p95.toFixed(2) + " ms P95"]);

      const html = buildTooltipHtml(sys.name, tipRows, sys.isReference ? t("tooltipRefNote") : "");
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

  /* Chart 2: 1k to 100k Scale Latency */
  function renderScaleChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KEYRAG_DATA) return;
    const t = S().t;
    const pts = window.KEYRAG_DATA.scale;

    setLegend([
      { swatch: '<span class="legend-line" style="background:var(--accent)"></span>', label: t("scaleLegendHybrid50") },
      { swatch: '<span class="legend-line" style="background:transparent;border-top:2px dashed var(--chart-line-p95);height:0"></span>', label: t("scaleLegendHybrid95") },
      { swatch: '<span class="legend-line" style="background:var(--chart-line-vec)"></span>', label: t("scaleLegendVec") },
      { swatch: '<span class="legend-line" style="background:var(--chart-line-fts)"></span>', label: t("scaleLegendFts") }
    ]);

    const W = 860, H = 330, padL = 72, padR = 44, padT = 24, padB = 56;
    const plotW = W - padL - padR, plotH = H - padT - padB, maxY = 12;

    const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bench-svg", role: "img", "aria-label": t("chartTabScale") });

    const subTenHeight = plotH * (10 / maxY);
    svg.appendChild(svgEl("rect", { x: padL, y: padT + plotH - subTenHeight, width: plotW, height: subTenHeight, fill: "var(--accent-tint)", opacity: "0.58" }));
    svg.appendChild(svgEl("text", { x: padL + plotW - 10, y: padT + plotH - subTenHeight + 16, "text-anchor": "end", class: "svg-val-label svg-val-accent" }, t("scaleSub10Zone")));

    for (let yVal = 0; yVal <= maxY; yVal += 2) {
      const y = padT + plotH - (yVal / maxY) * plotH;
      svg.appendChild(svgEl("line", { x1: padL, y1: y, x2: padL + plotW, y2: y, stroke: "var(--chart-grid)", "stroke-width": 1 }));
      svg.appendChild(svgEl("text", { x: padL - 10, y: y + 4, "text-anchor": "end", class: "svg-axis-label" }, yVal + " ms"));
    }

    const xFor = function (i) { return padL + (i / (pts.length - 1)) * plotW; };
    const yFor = function (v) { return padT + plotH - (v / maxY) * plotH; };

    pts.forEach(function (pt, i) {
      const x = xFor(i);
      svg.appendChild(svgEl("line", { x1: x, y1: padT, x2: x, y2: padT + plotH, stroke: "var(--chart-grid)", "stroke-width": 1 }));
      svg.appendChild(svgEl("text", { x: x, y: padT + plotH + 22, "text-anchor": "middle", class: "svg-val-label" }, pt.label));
      svg.appendChild(svgEl("text", { x: x, y: padT + plotH + 37, "text-anchor": "middle", class: "svg-axis-label" }, pt.vaultMb.toFixed(1) + " MB"));
    });

    svg.appendChild(svgEl("text", { x: padL + plotW / 2, y: H - 4, "text-anchor": "middle", class: "svg-axis-label" }, t("scaleAxisX")));

    const series = [
      { key: "fts5P50", stroke: "var(--chart-line-fts)", width: 2, dash: "" },
      { key: "vecP50", stroke: "var(--chart-line-vec)", width: 2, dash: "" },
      { key: "hybridP95", stroke: "var(--chart-line-p95)", width: 2, dash: "5 4" },
      { key: "hybridP50", stroke: "var(--accent)", width: 3, dash: "" }
    ];

    series.forEach(function (s) {
      const d = pts.map(function (pt, i) {
        return (i === 0 ? "M" : "L") + xFor(i).toFixed(1) + " " + yFor(pt[s.key]).toFixed(1);
      }).join(" ");
      const attrs = { d: d, fill: "none", stroke: s.stroke, "stroke-width": s.width, "stroke-linecap": "round", "stroke-linejoin": "round" };
      if (s.dash) attrs["stroke-dasharray"] = s.dash;
      else if (animate) {
        attrs["stroke-dasharray"] = "1000";
        attrs.class = "svg-line-anim";
      }
      svg.appendChild(svgEl("path", attrs));
    });

    pts.forEach(function (pt, i) {
      const x = xFor(i);
      const yHybrid = yFor(pt.hybridP50);
      const chunkUnit = t("tableChunksUnit");
      const hybridLabel = S().getLang() === "zh" ? "混合检索" : "Hybrid";
      const g = svgEl("g", {
        class: "svg-interactive",
        tabindex: "0",
        role: "graphics-symbol",
        "aria-label": pt.chunks.toLocaleString() + " " + chunkUnit + ": " + hybridLabel + " " + pt.hybridP50.toFixed(2) + " ms P50, " + pt.hybridP95.toFixed(2) + " ms P95"
      });

      g.appendChild(svgEl("circle", { cx: x, cy: yFor(pt.fts5P50), r: 4, fill: "var(--chart-line-fts)" }));
      g.appendChild(svgEl("circle", { cx: x, cy: yFor(pt.vecP50), r: 4, fill: "var(--chart-line-vec)" }));
      g.appendChild(svgEl("circle", { cx: x, cy: yFor(pt.hybridP95), r: 4, fill: "var(--chart-line-p95)" }));
      g.appendChild(svgEl("circle", { cx: x, cy: yHybrid, r: 6, fill: "var(--accent)", stroke: "var(--surface)", "stroke-width": 2 }));
      g.appendChild(svgEl("text", { x: x, y: yHybrid - 13, "text-anchor": i === pts.length - 1 ? "end" : "middle", class: "svg-val-label svg-val-accent" }, pt.hybridP50.toFixed(2) + " ms"));

      const html = buildTooltipHtml(
        pt.chunks.toLocaleString() + " " + chunkUnit + " (.krag)",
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

  /* Chart 3: Install Footprint (Log Scale MB) */
  function renderFootprintChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KEYRAG_DATA) return;
    const t = S().t;
    const rows = window.KEYRAG_DATA.footprint;

    setLegend([
      { swatch: '<span class="legend-swatch legend-swatch-emerald"></span>', label: "KeyRAG v2.0 (12 MB)" },
      { swatch: '<span class="legend-swatch legend-swatch-local"></span>', label: t("fpAxisX") }
    ]);

    const W = 860, padL = 290, padR = 132, padT = 26, rowH = 58;
    const H = padT + rows.length * rowH + 46;
    const plotW = W - padL - padR;
    const minLog = Math.log10(1), maxLog = Math.log10(4000);
    const xForMb = function (mb) { return padL + ((Math.log10(mb) - minLog) / (maxLog - minLog)) * plotW; };

    const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bench-svg", role: "img", "aria-label": t("chartTabFootprint") });

    [10, 100, 1000, 3200].forEach(function (tick) {
      const x = xForMb(tick);
      svg.appendChild(svgEl("line", { x1: x, y1: padT - 6, x2: x, y2: padT + rows.length * rowH - 8, stroke: "var(--chart-grid)", "stroke-width": 1 }));
      const lbl = tick >= 1000 ? (tick / 1000).toFixed(tick === 3200 ? 1 : 0) + " GB" : tick + " MB";
      svg.appendChild(svgEl("text", { x: x, y: padT + rows.length * rowH + 14, "text-anchor": "middle", class: "svg-axis-label" }, lbl));
    });

    svg.appendChild(svgEl("text", { x: padL + plotW / 2, y: H - 6, "text-anchor": "middle", class: "svg-axis-label" }, t("fpAxisX")));

    rows.forEach(function (item, idx) {
      const y = padT + idx * rowH;
      const barW = Math.max(8, xForMb(item.mb) - padL);
      const g = svgEl("g", { class: "svg-interactive", tabindex: "0", role: "graphics-symbol", "aria-label": item.name + ": " + item.displaySize + " (" + item.ratio + ")" });

      g.appendChild(svgEl("rect", { x: 0, y: y, width: W, height: rowH - 8, fill: "transparent" }));
      g.appendChild(svgEl("text", { x: padL - 12, y: y + 25, "text-anchor": "end", class: item.isKeyrag ? "svg-row-label svg-row-label-keyrag" : "svg-row-label" }, item.name));

      const bar = svgEl("rect", {
        x: padL, y: y + 8, width: barW.toFixed(1), height: 28, rx: 2,
        fill: item.isKeyrag ? "var(--accent)" : "var(--chart-neutral)",
        class: animate ? "svg-bar-anim" : ""
      });
      if (animate) bar.style.animationDelay = (idx * 75) + "ms";
      g.appendChild(bar);

      g.appendChild(svgEl("text", { x: padL + barW + 10, y: y + 26, class: item.isKeyrag ? "svg-val-label svg-val-accent" : "svg-val-label" }, item.displaySize + " (" + item.ratio + ")"));

      const html = buildTooltipHtml(item.name, [[t("thVaultSize"), item.displaySize], [t("tooltipRatio"), item.ratio]], t(item.detailKey));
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

  /* Chart 4: 4-Domain Multimodal Proof */
  function renderMultidomainChart(animate) {
    const host = document.getElementById("svg-host");
    if (!host || !window.KEYRAG_DATA) return;
    const t = S().t;
    const rows = window.KEYRAG_DATA.multidomain;

    setLegend([
      { swatch: '<span class="legend-swatch legend-swatch-emerald"></span>', label: t("thPrimary") },
      { swatch: '<span class="legend-swatch legend-swatch-local"></span>', label: t("thSecondary") }
    ]);

    const W = 860, padL = 240, padR = 165, padT = 22, rowH = 68;
    const H = padT + rows.length * rowH + 40;
    const plotW = W - padL - padR;

    const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bench-svg", role: "img", "aria-label": t("chartTabMultidomain") });

    [0, 25, 50, 75, 100].forEach(function (v) {
      const x = padL + (v / 100) * plotW;
      svg.appendChild(svgEl("line", { x1: x, y1: padT - 4, x2: x, y2: padT + rows.length * rowH - 10, stroke: "var(--chart-grid)", "stroke-width": 1 }));
      svg.appendChild(svgEl("text", { x: x, y: padT + rows.length * rowH + 12, "text-anchor": "middle", class: "svg-axis-label" }, v + "%"));
    });

    svg.appendChild(svgEl("text", { x: padL + plotW / 2, y: H - 4, "text-anchor": "middle", class: "svg-axis-label" }, t("mdChartCaption")));

    rows.forEach(function (item, idx) {
      const y = padT + idx * rowH;
      const wPrimary = (item.primaryScore / 100) * plotW;
      const wSecondary = (item.secondaryScore / 100) * plotW;

      const g = svgEl("g", {
        class: "svg-interactive", tabindex: "0", role: "graphics-symbol",
        "aria-label": t(item.domainKey) + ": " + item.primaryScore.toFixed(2) + "% " + item.primaryMetricLabel + ", " + item.p50.toFixed(2) + " ms P50"
      });

      g.appendChild(svgEl("rect", { x: 0, y: y, width: W, height: rowH - 8, fill: "transparent" }));
      g.appendChild(svgEl("text", { x: padL - 12, y: y + 20, "text-anchor": "end", class: "svg-row-label svg-row-label-keyrag" }, t(item.domainKey)));
      g.appendChild(svgEl("text", { x: padL - 12, y: y + 36, "text-anchor": "end", class: "svg-row-meta" }, item.p50.toFixed(2) + " ms P50"));

      const b1 = svgEl("rect", { x: padL, y: y + 6, width: wPrimary.toFixed(1), height: 17, rx: 2, fill: "var(--accent)", class: animate ? "svg-bar-anim" : "" });
      if (animate) b1.style.animationDelay = (idx * 70) + "ms";
      g.appendChild(b1);

      const b2 = svgEl("rect", { x: padL, y: y + 27, width: wSecondary.toFixed(1), height: 12, rx: 2, fill: "var(--chart-neutral)", class: animate ? "svg-bar-anim" : "" });
      if (animate) b2.style.animationDelay = (idx * 70 + 60) + "ms";
      g.appendChild(b2);

      g.appendChild(svgEl("text", { x: padL + plotW + 12, y: y + 19, class: "svg-val-label svg-val-accent" }, item.primaryScore.toFixed(2) + "% " + item.primaryMetricLabel));
      g.appendChild(svgEl("text", { x: padL + plotW + 12, y: y + 36, class: "svg-row-meta" }, item.secondaryScore.toFixed(2) + "% " + item.secondaryMetricLabel));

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
    const shouldAnimate = animate && !S().prefersReducedMotion();

    // ONLY show SciFact | NFCorpus sub-toggle and honest ablation callout on Tab 1 (beir)
    const segGroup = document.getElementById("beir-dataset-toggle");
    const ablation = document.getElementById("ablation-note");
    const stage = document.getElementById("chart-stage");

    if (segGroup) segGroup.hidden = state.chartTab !== "beir";
    if (ablation) ablation.hidden = state.chartTab !== "beir";
    if (stage) stage.setAttribute("aria-labelledby", "tab-" + state.chartTab);

    const host = document.getElementById("svg-host");
    const loading = document.getElementById("chart-loading");
    const empty = document.getElementById("chart-empty");
    const error = document.getElementById("chart-error");
    if (loading) loading.hidden = true;
    if (empty) empty.hidden = true;
    if (error) error.hidden = true;
    if (!window.KEYRAG_DATA || !host) {
      if (host) host.innerHTML = "";
      if (error) error.hidden = false;
      return;
    }

    try {
      const dataLength = state.chartTab === "beir"
        ? (window.KEYRAG_DATA.beir[state.beirDataset] || {}).systems?.length
        : (state.chartTab === "scale" ? window.KEYRAG_DATA.scale.length
          : (state.chartTab === "footprint" ? window.KEYRAG_DATA.footprint.length : window.KEYRAG_DATA.multidomain.length));
      if (!dataLength) {
        host.innerHTML = "";
        if (empty) empty.hidden = false;
        return;
      }
      if (state.chartTab === "beir") renderBeirChart(shouldAnimate);
      else if (state.chartTab === "scale") renderScaleChart(shouldAnimate);
      else if (state.chartTab === "footprint") renderFootprintChart(shouldAnimate);
      else renderMultidomainChart(shouldAnimate);
    } catch (e) {
      host.innerHTML = "";
      if (error) error.hidden = false;
      console.error("KeyRAG chart rendering failed", e);
    }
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

    tabs.forEach(function (btn) { btn.addEventListener("click", function () { selectChartTab(btn); }); });
    S().wireTablistKeyboard(tablist, ".chart-tab", selectChartTab);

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
    if (benchSection && typeof IntersectionObserver !== "undefined" && !S().prefersReducedMotion()) {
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

  /* Filterable Benchmark Tables */
  function buildTableData() {
    if (!window.KEYRAG_DATA) return null;
    const t = S().t;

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
        window.KEYRAG_DATA.beir[key].systems.forEach(function (s) {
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
        rows: window.KEYRAG_DATA.scale.map(function (pt) {
          return {
            isKeyrag: pt.chunks === 100000,
            cells: [
              { text: pt.chunks.toLocaleString() + " " + t("tableChunksUnit"), num: false },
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
        rows: window.KEYRAG_DATA.multidomain.map(function (m) {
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
      rows: window.KEYRAG_DATA.pdfSpeed.map(function (p) {
        return {
          isKeyrag: false,
          cells: [
            { text: p.paper, num: false },
            { text: String(p.pages), num: true },
            { text: t(p.layoutKey), num: false },
            { text: p.parseMs.toFixed(1) + " ms", num: true },
              { text: p.pagesPerSec.toFixed(1) + " " + t("tablePagesUnit"), num: true },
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

    const esc = S().escapeHtml;
    const t = S().t;

    if (loadingEl) loadingEl.hidden = true;
    if (clearBtn) clearBtn.hidden = !state.tableFilter.trim();

    let model = null;
    try { model = buildTableData(); } catch (e) { model = null; }

    if (!model) {
      scrollEl.hidden = true;
      if (emptyEl) emptyEl.hidden = true;
      if (errorEl) errorEl.hidden = false;
      if (countEl) countEl.textContent = "";
      return;
    }

    if (errorEl) errorEl.hidden = true;
    const q = state.tableFilter.trim().toLowerCase();
    const filtered = model.rows.filter(function (row) {
      if (!q) return true;
      return row.cells.some(function (c) { return c.text.toLowerCase().indexOf(q) !== -1; });
    });

    if (countEl) countEl.textContent = filtered.length + " / " + model.rows.length + " " + t("tableRowsShown");
    if (!filtered.length) {
      scrollEl.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    scrollEl.hidden = false;

    thead.innerHTML = "<tr>" + model.headers.map(function (h) {
      return '<th scope="col"' + (h.num ? ' class="num-col"' : "") + ">" + esc(h.label) + "</th>";
    }).join("") + "</tr>";

    tbody.innerHTML = filtered.map(function (row) {
      const trClass = row.isKeyrag ? ' class="is-keyrag-row"' : "";
      const tds = row.cells.map(function (c) {
        if (c.badge) {
          const bClass = c.badge === "local" ? "meta-tag meta-tag-accent" : "meta-tag";
          return '<td><span class="' + bClass + '">' + esc(c.text) + "</span></td>";
        }
        return "<td" + (c.num ? ' class="num-col"' : "") + ">" + esc(c.text) + "</td>";
      }).join("");
      return "<tr" + trClass + ">" + tds + "</tr>";
    }).join("");
  }

  function initTables() {
    const tablist = document.getElementById("table-tablist");
    const tabs = tablist ? tablist.querySelectorAll(".table-tab") : [];

    function switchTable(btn) {
      const next = btn.getAttribute("data-table");
      if (!next) return;
      state.tableTab = next;
      const panel = document.getElementById("table-panel");
      if (panel && btn.id) panel.setAttribute("aria-labelledby", btn.id);
      tabs.forEach(function (tb) {
        const active = tb === btn;
        tb.classList.toggle("is-active", active);
        tb.setAttribute("aria-selected", String(active));
      });

      const loadingEl = document.getElementById("table-loading");
      const scrollEl = document.getElementById("table-scroll");
      const emptyEl = document.getElementById("table-empty");
      clearTimeout(state.tableTimer);

      if (S().prefersReducedMotion() || !loadingEl || !scrollEl) {
        renderTable();
        return;
      }
      scrollEl.hidden = true;
      if (emptyEl) emptyEl.hidden = true;
      loadingEl.hidden = false;
      state.tableTimer = setTimeout(renderTable, 110);
    }

    tabs.forEach(function (btn) { btn.addEventListener("click", function () { switchTable(btn); }); });
    S().wireTablistKeyboard(tablist, ".table-tab", switchTable);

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

    if (filterInput) filterInput.addEventListener("input", function () { state.tableFilter = filterInput.value; renderTable(); });
    if (clearBtn) clearBtn.addEventListener("click", resetFilter);
    if (emptyReset) emptyReset.addEventListener("click", resetFilter);
    if (errorRetry) errorRetry.addEventListener("click", renderTable);

    renderTable();
  }

  /* Architecture Layer Inspector (L1 to L5) */
  function renderArchitectureLayers() {
    const list = document.getElementById("arch-layer-list");
    if (!list || !window.KEYRAG_DATA) return;
    const esc = S().escapeHtml;
    const t = S().t;

    list.innerHTML = "";
    window.KEYRAG_DATA.architectureLayers.forEach(function (layer) {
      const active = layer.id === state.archLayer;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arch-layer-btn" + (active ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("aria-controls", "arch-readout");
      btn.setAttribute("data-layer", layer.id);
      btn.innerHTML =
        '<span class="layer-code">' + esc(layer.code) + "</span>" +
        '<span class="layer-name">' + esc(t(layer.titleKey)) + "</span>" +
        '<span class="layer-spec">' + esc(t("archShort" + layer.id.charAt(0).toUpperCase() + layer.id.slice(1))) + "</span>";
      btn.addEventListener("click", function () { selectLayer(layer.id); });
      list.appendChild(btn);
    });
  }

  function selectLayer(layerId) {
    state.archLayer = layerId;
    document.querySelectorAll(".arch-layer-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-layer") === layerId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderArchitectureReadout();
  }

  function renderArchitectureReadout() {
    if (!window.KEYRAG_DATA) return;
    const esc = S().escapeHtml;
    const t = S().t;
    const layer = window.KEYRAG_DATA.architectureLayers.find(function (l) { return l.id === state.archLayer; }) || window.KEYRAG_DATA.architectureLayers[0];

    const titleEl = document.getElementById("readout-title");
    const descEl = document.getElementById("readout-desc");
    const metricsEl = document.getElementById("readout-metrics");
    const provEl = document.getElementById("readout-provenance");

    if (titleEl) titleEl.textContent = t(layer.titleKey);
    if (descEl) descEl.textContent = t(layer.descKey);
    if (provEl) provEl.textContent = layer.provenance;
    if (metricsEl) {
      metricsEl.innerHTML = layer.metrics.map(function (m) {
        const value = t(m.labelKey + "Value") || m.value;
        return '<div class="readout-metric-box"><dt>' + esc(t(m.labelKey)) + "</dt><dd>" + esc(value) + "</dd></div>";
      }).join("");
    }
  }

  function initArchitecture() {
    const list = document.getElementById("arch-layer-list");
    renderArchitectureLayers();
    renderArchitectureReadout();
    S().wireTablistKeyboard(list, ".arch-layer-btn", function (btn) {
      const id = btn.getAttribute("data-layer");
      if (id) selectLayer(id);
    });
  }

  /* Quickstart Code Switcher & Full-Width Repro Block */
  function highlightCode(source) {
    const tokenPattern = /(#.*$|\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b(?:from|import|with|as|def|class|return|if|else|for|in|True|False|None|async|await)\b)|(\b\d+(?:\.\d+)?\b)/gm;
    let output = "";
    let lastIndex = 0;
    let match;
    while ((match = tokenPattern.exec(source)) !== null) {
      output += S().escapeHtml(source.slice(lastIndex, match.index));
      const token = S().escapeHtml(match[0]);
      let className = "";
      if (match[1]) className = "code-token-comment";
      else if (match[2]) className = "code-token-string";
      else if (match[3]) className = "code-token-keyword";
      else if (match[4]) className = "code-token-number";
      output += className ? '<span class="' + className + '">' + token + "</span>" : token;
      lastIndex = tokenPattern.lastIndex;
    }
    output += S().escapeHtml(source.slice(lastIndex));
    return output;
  }

  function renderCodeAndRepro() {
    if (!window.KEYRAG_DATA) return;
    const lang = S().getLang();
    const item = window.KEYRAG_DATA.snippets[state.snippetTab] || window.KEYRAG_DATA.snippets.sdk;
    const filenameEl = document.getElementById("code-filename");
    const contentEl = document.getElementById("code-content");
    const reproEl = document.getElementById("repro-code");

    if (filenameEl) filenameEl.textContent = item.filename;
    if (contentEl) contentEl.innerHTML = highlightCode(item[lang] || item.en);
    if (reproEl) reproEl.textContent = window.KEYRAG_DATA.reproScript[lang] || window.KEYRAG_DATA.reproScript.en;
  }

  function initQuickstart() {
    const tablist = document.getElementById("code-tablist");
    const tabs = tablist ? tablist.querySelectorAll(".rail-tab") : [];

    function selectSnippet(btn) {
      const next = btn.getAttribute("data-snippet");
      if (!next) return;
      state.snippetTab = next;
      const panel = document.getElementById("code-panel");
      if (panel && btn.id) panel.setAttribute("aria-labelledby", btn.id);
      tabs.forEach(function (tb) {
        const active = tb === btn;
        tb.classList.toggle("is-active", active);
        tb.setAttribute("aria-selected", String(active));
      });
      renderCodeAndRepro();
    }

    tabs.forEach(function (btn) { btn.addEventListener("click", function () { selectSnippet(btn); }); });
    S().wireTablistKeyboard(tablist, ".rail-tab", selectSnippet);

    const copyBtn = document.getElementById("copy-code-btn");
    const feedback = document.getElementById("copy-feedback");
    let fbTimer = null;
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const raw = (document.getElementById("code-content") || {}).textContent || "";
        S().copyText(
          raw,
          function () {
            if (feedback) feedback.textContent = S().t("copyBtnCopied");
            clearTimeout(fbTimer);
            fbTimer = setTimeout(function () { if (feedback) feedback.textContent = ""; }, 2400);
          },
          function () { if (feedback) feedback.textContent = S().t("copyBtnFailed"); }
        );
      });
    }

    const reproBtn = document.getElementById("copy-repro-btn");
    const reproFb = document.getElementById("repro-copy-feedback");
    let reproTimer = null;
    if (reproBtn) {
      reproBtn.addEventListener("click", function () {
        const raw = (document.getElementById("repro-code") || {}).textContent || "";
        S().copyText(
          raw,
          function () {
            if (reproFb) reproFb.textContent = S().t("copyBtnCopied");
            clearTimeout(reproTimer);
            reproTimer = setTimeout(function () { if (reproFb) reproFb.textContent = ""; }, 2400);
          },
          function () { if (reproFb) reproFb.textContent = S().t("copyBtnFailed"); }
        );
      });
    }

    renderCodeAndRepro();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.KITILAB_SITE) return;
    initCharts();
    initTables();
    initArchitecture();
    initQuickstart();
    initCounters();

    S().onLanguageChange(function () {
      renderActiveChart(false);
      renderTable();
      renderArchitectureLayers();
      renderArchitectureReadout();
      renderCodeAndRepro();
    });
    S().onThemeChange(function () {
      renderActiveChart(false);
    });
  });
})();
