/* KeyRAG page: benchmark charts, tables, architecture inspector, quickstart. */
(function () {
  "use strict";

  var D = null; // window.KEYRAG_DATA
  function t(key) { return window.kitilabT ? window.kitilabT(key) : key; }
  function lang() { return document.documentElement.lang === "zh-CN" ? "zh" : "en"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  function fmt(n, d) { return n === null || n === undefined ? "n/a" : n.toFixed(d === undefined ? 2 : d); }

  var SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    for (var k in attrs || {}) el.setAttribute(k, attrs[k]);
    return el;
  }

  /* ---------- shared tooltip ---------- */
  var tooltipEl = null;
  function tt() {
    if (!tooltipEl) tooltipEl = document.getElementById("chart-tooltip");
    return tooltipEl;
  }
  function ttShow(x, y, html) {
    var el = tt();
    if (!el) return;
    el.innerHTML = html;
    el.classList.add("is-visible");
    var pad = 14;
    var rect = el.getBoundingClientRect();
    var left = Math.min(Math.max(x + pad, 8), window.innerWidth - rect.width - 8);
    var top = y + pad;
    if (top + rect.height > window.innerHeight - 8) top = y - rect.height - pad;
    el.style.left = left + "px";
    el.style.top = top + "px";
  }
  function ttHide() { if (tt()) tt().classList.remove("is-visible"); }
  function ttHtml(title, rows) {
    return '<div class="tt-title">' + title + "</div>" +
      rows.map(function (r) {
        return '<div class="tt-row"><span>' + esc(r[0]) + "</span><span>" + esc(r[1]) + "</span></div>";
      }).join("");
  }
  function bindTooltipTargets(container, getData) {
    container.querySelectorAll("[data-tt-i]").forEach(function (node) {
      var data = getData(Number(node.getAttribute("data-tt-i")));
      function show(e) {
        var x = (e.clientX !== undefined) ? e.clientX : (e.target.getBoundingClientRect().left + e.target.getBoundingClientRect().width / 2);
        var y = (e.clientY !== undefined) ? e.clientY : e.target.getBoundingClientRect().top;
        ttShow(x, y, data);
      }
      node.addEventListener("mousemove", show);
      node.addEventListener("focus", function () {
        var r = node.getBoundingClientRect();
        ttShow(r.left + r.width / 2, r.top, data);
      });
      node.addEventListener("blur", ttHide);
    });
    container.addEventListener("mouseleave", ttHide);
  }

  function animateIn(nodes, baseDelay) {
    nodes.forEach(function (n, i) {
      n.style.transitionDelay = ((baseDelay || 0) + i * 70) + "ms";
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        nodes.forEach(function (n) {
          if (n._final) n._final();
        });
      });
    });
  }

  /* ============================================================
     TAB 1 · BEIR accuracy bars
     ============================================================ */
  var beirState = { dataset: "scifact" };

  function renderBeir() {
    var host = document.getElementById("beir-chart");
    if (!host || !D) return;
    var ds = D.beir[beirState.dataset];
    if (!ds) return;
    host.innerHTML = "";

    var W = 860, H = ds.systems.length * 62 + 56;
    var plotX = 16, plotW = W - plotX - 96;
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": t("beirAxisX") });

    // gridlines every 25% of max score
    var ticks = 4;
    for (var g = 0; g <= ticks; g++) {
      var gx = plotX + (plotW * g) / ticks;
      svg.appendChild(svgEl("line", {
        x1: gx, y1: 14, x2: gx, y2: H - 26,
        stroke: cssVar("--chart-grid"), "stroke-width": 1,
        "stroke-dasharray": g === 0 ? "none" : "3 4"
      }));
      var lbl = svgEl("text", { x: gx, y: H - 8, "text-anchor": "middle", class: "chart-text" });
      lbl.textContent = Math.round((ds.maxScore * g) / ticks) + "%";
      svg.appendChild(lbl);
    }

    var systems = ds.systems.slice().sort(function (a, b) { return b.ndcg10 - a.ndcg10; });
    var tooltipData = [];
    var bars = [];

    systems.forEach(function (sys, i) {
      var y = 26 + i * 62;
      var bw = Math.max(2, (sys.ndcg10 / ds.maxScore) * plotW);
      var fill, stroke = "none";
      if (sys.isKeyrag) fill = cssVar("--accent");
      else if (sys.isReference) { fill = "url(#beir-hatch)"; stroke = cssVar("--chart-axis"); }
      else fill = cssVar("--ink-3");

      var g = svgEl("g", { tabindex: "0", role: "img", "data-tt-i": i, class: "chart-bar", "aria-label": sys.name + " " + sys.ndcg10 + "% nDCG@10" });
      g.style.transformOrigin = plotX + "px " + (y + 13) + "px";

      var rect = svgEl("rect", { x: plotX, y: y, width: bw, height: 26, rx: 5, fill: fill, stroke: stroke, "stroke-width": stroke === "none" ? 0 : 1.2 });
      if (!sys.isReference) rect.style.transformBox = "fill-box";
      g.appendChild(rect);

      var name = svgEl("text", { x: plotX + 4, y: y - 7, class: "chart-text", style: "font-weight:600; fill:" + (sys.isKeyrag ? cssVar("--accent-ink") : cssVar("--ink-2")) });
      name.textContent = sys.name + (sys.isReference ? " · " + t("beirRefTag") : sys.isKeyrag ? " · " + t("beirLocalTag") : " · " + t("beirLocalTag"));
      svg.appendChild(g);
      svg.appendChild(name);

      var val = svgEl("text", { x: plotX + bw + 10, y: y + 17, class: "value-label chart-text" });
      val.setAttribute("style", "fill:" + cssVar("--ink") + "; font-weight:600;");
      val.textContent = fmt(sys.ndcg10) + "%";
      svg.appendChild(val);

      tooltipData.push(ttHtml(sys.name, [
        [t("tooltipEngine"), sys.engine],
        [t("tooltipModel"), sys.modelSize],
        ["nDCG@10", fmt(sys.ndcg10) + "%"],
        ["R@10", sys.r10 === null ? "n/a" : fmt(sys.r10) + "%"],
        ["R@5", sys.r5 === null ? "n/a" : fmt(sys.r5) + "%"],
        ["MRR@10", sys.mrr10 === null ? "n/a" : fmt(sys.mrr10) + "%"],
        [t("tooltipLatency"), sys.p50 === null ? t("tooltipRefNote") : fmt(sys.p50) + " ms P50 / " + fmt(sys.p95) + " ms P95"]
      ]));

      // reveal animation via scaleX
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        rect.style.transform = "scaleX(0.001)";
        rect.style.transformOrigin = "left center";
        rect.style.transition = "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)";
        rect._final = function () { rect.style.transform = "scaleX(1)"; };
        bars.push(rect);
      }
    });

    // hatch pattern for published references
    var defs = svgEl("defs", {});
    var pattern = svgEl("pattern", { id: "beir-hatch", width: "7", height: "7", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    pattern.appendChild(svgEl("rect", { width: 7, height: 7, fill: cssVar("--surface-3") }));
    pattern.appendChild(svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 7, stroke: cssVar("--chart-axis"), "stroke-width": 2, "stroke-opacity": 0.55 }));
    defs.appendChild(pattern);
    svg.insertBefore(defs, svg.firstChild);

    host.appendChild(svg);
    animateIn(bars, 0);
    bindTooltipTargets(host, function (i) { return tooltipData[i]; });
  }

  /* ============================================================
     TAB 2 · Scale latency lines
     ============================================================ */
  function renderScale() {
    var host = document.getElementById("scale-chart");
    if (!host || !D) return;
    host.innerHTML = "";

    var W = 860, H = 420;
    var m = { top: 20, right: 24, bottom: 46, left: 52 };
    var plotW = W - m.left - m.right, plotH = H - m.top - m.bottom;
    var yMax = 12;
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": t("scaleAxisX") });

    // sub-10ms zone
    var zoneY = m.top + plotH * (1 - 10 / yMax);
    var zone = svgEl("rect", { x: m.left, y: zoneY, width: plotW, height: plotH - (zoneY - m.top), fill: cssVar("--accent"), "fill-opacity": 0.05, rx: 6 });
    svg.appendChild(zone);
    var zoneLine = svgEl("line", { x1: m.left, y1: zoneY, x2: m.left + plotW, y2: zoneY, stroke: cssVar("--accent"), "stroke-width": 1, "stroke-dasharray": "5 5", "stroke-opacity": 0.6 });
    svg.appendChild(zoneLine);
    var zoneLbl = svgEl("text", { x: m.left + plotW - 8, y: zoneY - 8, "text-anchor": "end", class: "chart-text", style: "fill:" + cssVar("--accent-ink") });
    zoneLbl.textContent = t("scaleSub10Zone");
    svg.appendChild(zoneLbl);

    // y grid
    for (var v = 0; v <= yMax; v += 2) {
      var gy = m.top + plotH * (1 - v / yMax);
      svg.appendChild(svgEl("line", { x1: m.left, y1: gy, x2: m.left + plotW, y2: gy, stroke: cssVar("--chart-grid"), "stroke-width": 1, "stroke-dasharray": v === 0 ? "none" : "3 4" }));
      var yl = svgEl("text", { x: m.left - 10, y: gy + 4, "text-anchor": "end", class: "chart-text" });
      yl.textContent = v + " ms";
      svg.appendChild(yl);
    }

    // x positions (categorical)
    var pts = D.scale;
    var xAt = function (i) { return m.left + (plotW * i) / (pts.length - 1); };
    pts.forEach(function (p, i) {
      var xl = svgEl("text", { x: xAt(i), y: H - 14, "text-anchor": "middle", class: "chart-text" });
      xl.textContent = p.label + (i === pts.length - 1 ? "" : "");
      svg.appendChild(xl);
      var sub = svgEl("text", { x: xAt(i), y: H - 0, "text-anchor": "middle", class: "chart-text", style: "font-size:9.5px" });
      sub.textContent = p.buckets + " bucket" + (p.buckets > 1 ? "s" : "");
      svg.appendChild(sub);
    });
    var xTitle = svgEl("text", { x: m.left + plotW / 2, y: H + 14, "text-anchor": "middle", class: "chart-text axis-title" });
    xTitle.textContent = t("scaleAxisX");
    svg.appendChild(xTitle);

    var series = [
      { key: "fts5P50", label: t("scaleLegendFts"), color: cssVar("--ink-3"), dash: null, width: 2 },
      { key: "vecP50", label: t("scaleLegendVec"), color: cssVar("--chart-axis"), dash: "2 5", width: 2 },
      { key: "hybridP50", label: t("scaleLegendHybrid50"), color: cssVar("--accent"), dash: null, width: 2.8 },
      { key: "hybridP95", label: t("scaleLegendHybrid95"), color: cssVar("--accent"), dash: "6 6", width: 2 }
    ];

    var yAt = function (v) { return m.top + plotH * (1 - v / yMax); };
    var tooltipData = [];
    var nodes = [];

    series.forEach(function (s, si) {
      var pathData = pts.map(function (p, i) {
        return (i === 0 ? "M" : "L") + xAt(i).toFixed(1) + " " + yAt(p[s.key]).toFixed(1);
      }).join(" ");
      var path = svgEl("path", { d: pathData, class: "chart-line", stroke: s.color, "stroke-dasharray": s.dash || "none" });
      svg.appendChild(path);

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !s.dash) {
        var len = path.getTotalLength ? path.getTotalLength() : 0;
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = len;
        path.style.transition = "stroke-dashoffset 1.3s cubic-bezier(0.22, 1, 0.36, 1) " + si * 140 + "ms";
        path._final = function () { path.style.strokeDashoffset = "0"; setTimeout(function () { path.style.strokeDasharray = s.dash || "none"; }, 1400); };
        nodes.push(path);
      }

      pts.forEach(function (p, i) {
        var idx = tooltipData.length;
        var g = svgEl("g", { tabindex: "0", role: "img", "data-tt-i": idx, class: "chart-node", "aria-label": s.label + " " + p.label + " " + p[s.key] + " ms" });
        g.appendChild(svgEl("circle", { cx: xAt(i), cy: yAt(p[s.key]), r: 4.5, fill: s.color, stroke: cssVar("--surface"), "stroke-width": 2 }));
        svg.appendChild(g);
        tooltipData.push(ttHtml(s.label + " · " + p.label + " chunks", [
          [s.label, fmt(p[s.key]) + " ms"],
          [t("tooltipBuckets"), p.buckets],
          [t("tooltipLatency"), "Hybrid " + fmt(p.hybridP50) + " / " + fmt(p.hybridP95) + " ms"],
          [t("tooltipVault"), fmt(p.vaultMb, 1) + " MB"]
        ]));
      });
    });

    host.appendChild(svg);
    animateIn(nodes, 150);
    bindTooltipTargets(host, function (i) { return tooltipData[i]; });
  }

  /* ============================================================
     TAB 3 · Install footprint (log scale)
     ============================================================ */
  function renderFootprint() {
    var host = document.getElementById("footprint-chart");
    if (!host || !D) return;
    host.innerHTML = "";

    var items = D.footprint;
    var W = 860, H = items.length * 74 + 62;
    var m = { top: 18, right: 150, bottom: 44, left: 18 };
    var plotW = W - m.left - m.right;
    var lo = Math.log10(10), hi = Math.log10(4000);
    var xOf = function (mb) { return m.left + ((Math.log10(mb) - lo) / (hi - lo)) * plotW; };
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": t("fpAxisX") });

    [10, 100, 1000].forEach(function (mb) {
      var gx = xOf(mb);
      svg.appendChild(svgEl("line", { x1: gx, y1: m.top, x2: gx, y2: H - m.bottom, stroke: cssVar("--chart-grid"), "stroke-width": 1, "stroke-dasharray": "3 4" }));
      var lbl = svgEl("text", { x: gx, y: H - m.bottom + 22, "text-anchor": "middle", class: "chart-text" });
      lbl.textContent = mb >= 1000 ? (mb / 1000) + " GB" : mb + " MB";
      svg.appendChild(lbl);
    });
    var xTitle = svgEl("text", { x: m.left + plotW / 2, y: H - m.bottom + 40, "text-anchor": "middle", class: "chart-text axis-title" });
    xTitle.textContent = t("fpAxisX");
    svg.appendChild(xTitle);

    var tooltipData = [];
    var bars = [];

    items.forEach(function (item, i) {
      var y = m.top + 14 + i * 74;
      var x0 = m.left, x1 = xOf(item.mb);
      var bw = Math.max(3, x1 - x0);
      var fill = item.isKeyrag ? cssVar("--accent") : cssVar("--ink-3");
      var op = item.isKeyrag ? "1" : "0.55";

      var g = svgEl("g", { tabindex: "0", role: "img", "data-tt-i": i, class: "chart-bar", "aria-label": item.name + " " + item.displaySize });
      var rect = svgEl("rect", { x: x0, y: y, width: bw, height: 30, rx: 6, fill: fill, "fill-opacity": op });
      g.appendChild(rect);
      svg.appendChild(g);

      var name = svgEl("text", { x: x0 + 4, y: y - 7, class: "chart-text", style: "font-weight:600; fill:" + (item.isKeyrag ? cssVar("--accent-ink") : cssVar("--ink-2")) });
      name.textContent = item.name;
      svg.appendChild(name);

      var val = svgEl("text", { x: x1 + 10, y: y + 20, class: "chart-text", style: "fill:" + cssVar("--ink") + "; font-weight:600; font-size:12.5px" });
      val.textContent = item.displaySize + " · " + item.ratio;
      svg.appendChild(val);

      tooltipData.push(ttHtml(item.name, [
        [t("tooltipModel"), item.displaySize],
        [t("tooltipRatio"), item.ratio],
        [t("tooltipModel"), t(item.detailKey)]
      ].filter(function (r) { return r[1]; })));

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        rect.style.transform = "scaleX(0.001)";
        rect.style.transformOrigin = "left center";
        rect.style.transformBox = "fill-box";
        rect.style.transition = "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)";
        rect._final = function () { rect.style.transform = "scaleX(1)"; };
        bars.push(rect);
      }
    });

    host.appendChild(svg);
    animateIn(bars, 100);
    bindTooltipTargets(host, function (i) { return tooltipData[i]; });
  }

  /* ============================================================
     TAB 4 · 4-domain multimodal proof
     ============================================================ */
  function renderMultidomain() {
    var host = document.getElementById("multidomain-chart");
    if (!host || !D) return;
    host.innerHTML = "";

    var items = D.multidomain;
    var W = 860, H = 420;
    var m = { top: 30, right: 16, bottom: 74, left: 46 };
    var plotW = W - m.left - m.right, plotH = H - m.top - m.bottom;
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": t("mdChartCaption") });

    for (var v = 0; v <= 100; v += 25) {
      var gy = m.top + plotH * (1 - v / 100);
      svg.appendChild(svgEl("line", { x1: m.left, y1: gy, x2: m.left + plotW, y2: gy, stroke: cssVar("--chart-grid"), "stroke-width": 1, "stroke-dasharray": v === 0 ? "none" : "3 4" }));
      var yl = svgEl("text", { x: m.left - 10, y: gy + 4, "text-anchor": "end", class: "chart-text" });
      yl.textContent = v + "%";
      svg.appendChild(yl);
    }

    var tooltipData = [];
    var bars = [];
    var groupW = plotW / items.length;
    var barW = 30;

    items.forEach(function (dom, i) {
      var cx = m.left + groupW * i + groupW / 2;
      var hDiff = Math.abs((dom.primaryScore - dom.secondaryScore) / 100) * plotH;
      var stagger = hDiff < 14; // value labels would collide when bar tops are close
      var vals = [
        { v: dom.primaryScore, color: cssVar("--accent"), label: dom.primaryMetricLabel },
        { v: dom.secondaryScore, color: cssVar("--ink-3"), label: dom.secondaryMetricLabel }
      ];
      vals.forEach(function (s, si) {
        var bh = (s.v / 100) * plotH;
        var x = cx + (si === 0 ? -barW - 5 : 5);
        var y = m.top + plotH - bh;
        var idx = tooltipData.length;
        var rect = svgEl("rect", { x: x, y: y, width: barW, height: Math.max(2, bh), rx: 5, fill: s.color, "fill-opacity": si === 0 ? 1 : 0.55, tabindex: "0", role: "img", "data-tt-i": idx, class: "chart-bar", "aria-label": dom.primaryMetricLabel + " " + s.v + "%" });
        svg.appendChild(rect);

        var vlY = y - 7 - (stagger && si === 1 ? 16 : 0);
        var vl = svgEl("text", { x: x + barW / 2, y: vlY, "text-anchor": "middle", class: "chart-text", style: "fill:" + cssVar("--ink") + "; font-weight:600; font-size:11.5px" });
        vl.textContent = fmt(s.v, si === 0 ? 2 : 2) + "%";
        svg.appendChild(vl);

        tooltipData.push(ttHtml(t(dom.domainKey), [
          [t("tooltipDataset"), t(dom.datasetKey)],
          [dom.primaryMetricLabel, fmt(dom.primaryScore) + "%"],
          [dom.secondaryMetricLabel, fmt(dom.secondaryScore) + "%"],
          [dom.extraMetricLabel, fmt(dom.extraScore) + "%"],
          [t("tooltipLatency"), fmt(dom.p50) + " ms P50"]
        ]));

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          rect.style.transform = "scaleY(0.001)";
          rect.style.transformOrigin = "center bottom";
          rect.style.transformBox = "fill-box";
          rect.style.transition = "transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)";
          rect._final = function () { rect.style.transform = "scaleY(1)"; };
          bars.push(rect);
        }
      });

      var dl = svgEl("text", { x: cx, y: m.top + plotH + 24, "text-anchor": "middle", class: "chart-text", style: "font-weight:600; fill:" + cssVar("--ink-2") + "; font-size:12px" });
      dl.textContent = t(dom.domainKey);
      svg.appendChild(dl);
      var pl = svgEl("text", { x: cx, y: m.top + plotH + 42, "text-anchor": "middle", class: "chart-text", style: "fill:" + cssVar("--accent-ink") });
      pl.textContent = fmt(dom.p50) + " ms P50";
      svg.appendChild(pl);
      var noteLines = wrapText(t(dom.noteKey), 40);
      noteLines.forEach(function (line, li) {
        var nl = svgEl("text", { x: cx, y: m.top + plotH + 58 + li * 11, "text-anchor": "middle", class: "chart-text", style: "font-size:9.5px" });
        nl.textContent = line;
        svg.appendChild(nl);
      });
    });

    host.appendChild(svg);
    animateIn(bars, 100);
    bindTooltipTargets(host, function (i) { return tooltipData[i]; });
  }

  function wrapText(text, maxChars) {
    var words = String(text).split(" ");
    var lines = [], line = "";
    words.forEach(function (w) {
      if ((line + " " + w).trim().length > maxChars) { lines.push(line.trim()); line = w; }
      else line += " " + w;
    });
    if (line.trim()) lines.push(line.trim());
    return lines.slice(0, 2);
  }

  /* ============================================================
     Chart tabs + BEIR sub-toggle
     ============================================================ */
  var chartRenderers = { beir: renderBeir, scale: renderScale, footprint: renderFootprint, multidomain: renderMultidomain };
  var activeChartTab = "beir";

  function renderActiveChart() {
    if (chartRenderers[activeChartTab]) chartRenderers[activeChartTab]();
  }

  function initChartTabs() {
    var tabs = document.querySelectorAll("[data-chart-tab]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-chart-tab");
        activeChartTab = key;
        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-selected", active ? "true" : "false");
        });
        // CRITICAL: the SciFact/NFCorpus sub-toggle lives only in the BEIR view.
        document.querySelectorAll(".chart-body > [role=tabpanel]").forEach(function (panel) {
          panel.hidden = panel.id !== "chart-view-" + key;
        });
        renderActiveChart();
      });
    });

    document.querySelectorAll("#beir-subtoggle button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        beirState.dataset = btn.getAttribute("data-beir");
        document.querySelectorAll("#beir-subtoggle button").forEach(function (other) {
          var active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", active ? "true" : "false");
        });
        if (activeChartTab === "beir") renderBeir();
      });
    });
  }

  function initChartReveal() {
    var panel = document.querySelector(".chart-panel");
    if (!panel) return;
    var rendered = false;
    function first() { if (!rendered) { rendered = true; renderActiveChart(); } }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { first(); io.disconnect(); } });
      }, { threshold: 0.15 });
      io.observe(panel);
    } else first();
    setTimeout(first, 2500); // fallback if observer misses
  }

  /* ============================================================
     Benchmark tables with search filter
     ============================================================ */
  var tableState = { tab: "beir", query: "" };

  function tableData() {
    var beirRows = [];
    ["scifact", "nfcorpus"].forEach(function (dsId) {
      var ds = D.beir[dsId];
      ds.systems.forEach(function (sys) {
        beirRows.push({
          dataset: dsId === "scifact" ? "SciFact" : "NFCorpus",
          system: sys.name,
          origin: sys.isReference ? t("originRef") : t("originLocal"),
          isRef: sys.isReference,
          isKeyrag: sys.isKeyrag,
          model: sys.modelSize,
          cells: [fmt(sys.ndcg10) + "%", sys.r10 === null ? "n/a" : fmt(sys.r10) + "%", sys.mrr10 === null ? "n/a" : fmt(sys.mrr10) + "%", sys.p50 === null ? "n/a" : fmt(sys.p50) + " / " + fmt(sys.p95) + " ms"]
        });
      });
    });

    var scaleRows = D.scale.map(function (p) {
      return { dataset: p.label, system: "KeyRAG Hybrid", origin: t("originLocal"), isRef: false, isKeyrag: true, model: fmt(p.vaultMb, 1) + " MB", cells: [p.buckets, fmt(p.fts5P50) + " ms", fmt(p.vecP50) + " ms", fmt(p.hybridP50) + " ms", fmt(p.hybridP95) + " ms"] };
    });

    var mdRows = D.multidomain.map(function (dom) {
      return { dataset: t(dom.domainKey), system: t(dom.datasetKey), origin: t("originLocal"), isRef: false, isKeyrag: true, model: dom.primaryMetricLabel, cells: [fmt(dom.primaryScore) + "%", fmt(dom.secondaryScore) + "%", fmt(dom.extraScore) + "%", fmt(dom.p50) + " ms"] };
    });

    var pdfRows = D.pdfSpeed.map(function (p) {
      return { dataset: p.paper, system: "C++ PDFium", origin: t("originLocal"), isRef: false, isKeyrag: true, model: p.pages + " pages", cells: [t(p.layoutKey), fmt(p.parseMs, 1) + " ms", fmt(p.pagesPerSec, 1) + " p/s", p.figures] };
    });

    return {
      beir: {
        head: [t("thDataset"), t("thSystem"), t("thOrigin"), t("thModelSize"), t("thNdcg10"), t("thRecall10"), t("thMrr10"), t("thLatency")],
        rows: beirRows, numFrom: 4
      },
      scale: {
        head: [t("thScale"), t("thSystem"), t("thOrigin"), t("thVaultSize"), t("thBuckets"), t("thFts5"), t("thVec"), t("thHybrid50"), t("thHybrid95")],
        rows: scaleRows, numFrom: 4
      },
      multidomain: {
        head: [t("thDomain"), t("tooltipDataset"), t("thOrigin"), t("thPrimary"), t("thSecondary"), t("thExtra"), t("thP50")],
        rows: mdRows, numFrom: 3
      },
      pdf: {
        head: [t("thPaper"), t("thSystem"), t("thOrigin"), t("thPages"), t("thLayout"), t("thParseTime"), t("thThroughput"), t("thFigures")],
        rows: pdfRows, numFrom: 4
      }
    };
  }

  function renderTable() {
    var headEl = document.getElementById("bench-table-head");
    var bodyEl = document.getElementById("bench-table-body");
    var emptyEl = document.getElementById("table-empty");
    var countEl = document.getElementById("table-count");
    if (!headEl || !bodyEl || !D) return;

    var set = tableData()[tableState.tab];
    var q = tableState.query.trim().toLowerCase();
    var rows = set.rows.filter(function (r) {
      if (!q) return true;
      var hay = [r.dataset, r.system, r.origin, r.model].concat(r.cells).join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    headEl.innerHTML = "<tr>" + set.head.map(function (h, i) {
      return "<th" + (i >= set.numFrom ? ' class="num"' : "") + ' scope="col">' + esc(h) + "</th>";
    }).join("") + "</tr>";

    bodyEl.innerHTML = rows.map(function (r) {
      return "<tr" + (r.isKeyrag ? ' class="is-keyrag"' : "") + ">" +
        "<td>" + esc(r.dataset) + "</td>" +
        '<td><span class="sys-name">' + esc(r.system) + "</span></td>" +
        '<td><span class="origin-pill ' + (r.isRef ? "is-ref" : "is-local") + '">' + esc(r.origin) + "</span></td>" +
        "<td>" + esc(r.model) + "</td>" +
        r.cells.map(function (c) { return '<td class="num">' + esc(String(c)) + "</td>"; }).join("") +
        "</tr>";
    }).join("");

    if (emptyEl) emptyEl.hidden = rows.length > 0;
    if (countEl) countEl.textContent = rows.length + " / " + set.rows.length + " " + t("tableRowsShown");
  }

  function initTables() {
    var tabs = document.querySelectorAll("[data-table-tab]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tableState.tab = tab.getAttribute("data-table-tab");
        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderTable();
      });
    });
    var input = document.getElementById("table-filter");
    if (input) {
      input.addEventListener("input", function () {
        tableState.query = input.value;
        renderTable();
      });
    }
    var reset = document.getElementById("table-empty-reset");
    if (reset) {
      reset.addEventListener("click", function () {
        tableState.query = "";
        if (input) input.value = "";
        renderTable();
      });
    }
  }

  /* ============================================================
     Architecture inspector L1-L5
     ============================================================ */
  var archState = { index: 0 };

  function renderArchStack() {
    var stack = document.getElementById("arch-stack");
    if (!stack || !D) return;
    stack.innerHTML = "";
    D.architectureLayers.forEach(function (layer, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arch-layer-btn" + (i === archState.index ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", i === archState.index ? "true" : "false");
      btn.setAttribute("data-arch-i", i);
      btn.innerHTML =
        '<span class="layer-code">' + esc(layer.code) + "</span>" +
        '<span class="layer-name">' + esc(t(layer.titleKey)) + "</span>" +
        '<span class="layer-spec">' + esc(layer.shortSpec) + "</span>";
      btn.addEventListener("click", function () { selectArch(i); });
      stack.appendChild(btn);
    });
    stack.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      var next = e.key === "ArrowDown" ? Math.min(archState.index + 1, D.architectureLayers.length - 1) : Math.max(archState.index - 1, 0);
      selectArch(next);
      var btn = stack.querySelector('[data-arch-i="' + next + '"]');
      if (btn) btn.focus();
    });
  }

  function renderArchDetail(instant) {
    var inner = document.getElementById("arch-detail-inner");
    if (!inner || !D) return;
    var layer = D.architectureLayers[archState.index];
    if (!layer) return;
    function paint() {
      inner.innerHTML =
        '<h3 class="arch-detail-title">' + esc(t(layer.titleKey)) + "</h3>" +
        '<p class="arch-detail-desc">' + esc(t(layer.descKey)) + "</p>" +
        '<dl class="arch-metrics">' +
          layer.metrics.map(function (mtr) {
            return '<div class="arch-metric-row"><dt>' + esc(t(mtr.labelKey)) + "</dt><dd>" + esc(mtr.value) + "</dd></div>";
          }).join("") +
        "</dl>" +
        '<dl class="arch-provenance">' +
          "<dt>" + esc(t("archInspectorProvenance")) + "</dt>" +
          "<dd>" + esc(layer.provenance) + "</dd>" +
        "</dl>";
    }
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint();
      return;
    }
    inner.classList.add("is-fading");
    setTimeout(function () {
      paint();
      inner.classList.remove("is-fading");
    }, 180);
  }

  function selectArch(i) {
    archState.index = i;
    document.querySelectorAll("#arch-stack .arch-layer-btn").forEach(function (btn, bi) {
      var active = bi === i;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderArchDetail(false);
  }

  /* ============================================================
     Quickstart code tabs + copy + reproduce block
     ============================================================ */
  var qsState = { tab: "sdk" };

  function highlightCode(code) {
    var keywords = ["from", "import", "with", "as", "def", "return", "for", "in", "if", "else", "elif", "None", "True", "False"];
    return code.split("\n").map(function (line) {
      var e = esc(line);
      var trimmed = line.trim();
      if (trimmed.charAt(0) === "#") return '<span class="tok-comment">' + e + "</span>";
      // strings
      e = e.replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|&quot;.*?&quot;)/g, function (m) {
        return '<span class="tok-string">' + m + "</span>";
      });
      // keywords
      e = e.replace(new RegExp("\\b(" + keywords.join("|") + ")\\b", "g"), '<span class="tok-keyword">$1</span>');
      return e;
    }).join("\n");
  }

  function renderQuickstart() {
    var codeEl = document.getElementById("qs-code");
    var nameEl = document.getElementById("qs-filename");
    var metaEl = document.getElementById("qs-meta");
    if (!codeEl || !D || !D.snippets) return;
    var snip = D.snippets[qsState.tab];
    if (!snip) return;
    codeEl.innerHTML = highlightCode(snip[lang()] || snip.en);
    if (nameEl) nameEl.textContent = snip.filename;
    if (metaEl) {
      var metaKey = { sdk: "qsTabSdkMeta", cli: "qsTabCliMeta", mcp: "qsTabMcpMeta", encoders: "qsTabEncodersMeta" }[qsState.tab];
      metaEl.textContent = t(metaKey);
    }
  }

  function renderRepro() {
    var el = document.getElementById("repro-code");
    if (!el || !D || !D.reproScript) return;
    el.innerHTML = highlightCode(D.reproScript[lang()] || D.reproScript.en);
  }

  function copyText(text, btn) {
    function done() {
      var label = btn.querySelector("span");
      var original = label ? label.textContent : "";
      btn.classList.add("is-copied");
      if (label) label.textContent = t("copyBtnCopied");
      window.kitilabToast(t("copyBtnCopied"));
      setTimeout(function () {
        btn.classList.remove("is-copied");
        if (label) label.textContent = original;
      }, 1800);
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      } catch (err) {
        window.kitilabToast(t("copyBtnFailed"));
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }

  function initQuickstart() {
    var tabs = document.querySelectorAll("[data-code-tab]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        qsState.tab = tab.getAttribute("data-code-tab");
        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderQuickstart();
      });
    });
    var qsCopy = document.getElementById("qs-copy");
    if (qsCopy) {
      qsCopy.addEventListener("click", function () {
        var snip = D && D.snippets && D.snippets[qsState.tab];
        if (snip) copyText(snip[lang()] || snip.en, qsCopy);
      });
    }
    var reproCopy = document.getElementById("repro-copy");
    if (reproCopy) {
      reproCopy.addEventListener("click", function () {
        if (D && D.reproScript) copyText(D.reproScript[lang()] || D.reproScript.en, reproCopy);
      });
    }
  }

  /* ============================================================
     Boot
     ============================================================ */
  function renderAll() {
    if (!window.KEYRAG_DATA) return;
    D = window.KEYRAG_DATA;
    renderActiveChart();
    renderTable();
    renderArchStack();
    renderArchDetail(true);
    renderQuickstart();
    renderRepro();
  }

  function init() {
    if (!window.KEYRAG_DATA) return;
    D = window.KEYRAG_DATA;
    initChartTabs();
    initTables();
    initQuickstart();
    renderArchStack();
    renderArchDetail(true);
    renderQuickstart();
    renderRepro();
    renderTable();
    initChartReveal();
    document.addEventListener("kitilab:langchange", function () {
      D = window.KEYRAG_DATA;
      renderActiveChart();
      renderTable();
      renderArchStack();
      renderArchDetail(true);
      renderQuickstart();
      renderRepro();
    });
    document.addEventListener("kitilab:themechange", function () {
      renderActiveChart();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
