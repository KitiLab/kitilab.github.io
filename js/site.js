/* KitiLab shared site shell: theme, language, header, drawer, toast, reveal. */
(function () {
  "use strict";

  var THEME_KEY = "kitilab-theme";
  var LANG_KEY = "kitilab-lang";

  /* ---------- tiny helpers ---------- */
  function t(key) {
    var dict = window.KITILAB_I18N || {};
    var lang = document.documentElement.lang === "zh-CN" ? "zh" : "en";
    return (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || "";
  }
  window.kitilabT = t;

  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2200);
  }
  window.kitilabToast = showToast;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  var themeText = document.getElementById("theme-toggle-text");

  function applyTheme(theme, announce) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    if (themeBtn) themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    if (themeText) themeText.textContent = theme === "dark" ? t("themeLightLabel") : t("themeDarkLabel");
    if (announce) emit("kitilab:themechange", { theme: theme });
  }
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", false);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  /* ---------- language ---------- */
  function applyLang(lang, announce) {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var val = t(el.getAttribute("data-i18n"));
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var val = t(el.getAttribute("data-i18n-html"));
      if (val) el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var val = t(el.getAttribute("data-i18n-aria"));
      if (val) el.setAttribute("aria-label", val);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var val = t(el.getAttribute("data-i18n-placeholder"));
      if (val) el.setAttribute("placeholder", val);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var val = t(el.getAttribute("data-i18n-title"));
      if (val) el.setAttribute("title", val);
    });

    // Localized tooltips on header icon links
    document.querySelectorAll('[data-tooltip="github.com/KitiLab"]').forEach(function (el) {
      el.setAttribute("data-tooltip", "github.com/KitiLab");
    });
    document.querySelectorAll('[data-tooltip="hello.kitilab@gmail.com"]').forEach(function (el) {
      el.setAttribute("data-tooltip", "hello.kitilab@gmail.com");
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Document title + meta description per page
    var page = document.body.getAttribute("data-page");
    var titleKey = { home: "homeTitle", keyrag: "keyragTitle", updates: "updatesTitle" }[page];
    if (titleKey && t(titleKey)) document.title = t(titleKey);
    var descEl = document.querySelector('meta[name="description"]');
    var descKey = { home: "homeDesc", keyrag: "keyragDesc", updates: "updatesDesc" }[page];
    if (descEl && descKey && t(descKey)) descEl.setAttribute("content", t(descKey));

    if (announce) emit("kitilab:langchange", { lang: lang });
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"), true);
    });
  });
  applyLang(document.documentElement.lang === "zh-CN" ? "zh" : "en", false);

  /* ---------- sticky header hairline on scroll ---------- */
  var header = document.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */
  var drawer = document.getElementById("mobile-drawer");
  var backdrop = document.getElementById("drawer-backdrop");
  var openBtn = document.getElementById("mobile-menu-open");
  var closeBtn = document.getElementById("mobile-menu-close");
  var lastFocus = null;

  function openDrawer() {
    if (!drawer || !backdrop) return;
    lastFocus = document.activeElement;
    drawer.hidden = false;
    backdrop.hidden = false;
    requestAnimationFrame(function () {
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
    });
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(function () {
      drawer.hidden = true;
      backdrop.hidden = true;
    }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer && !drawer.hidden) closeDrawer();
  });
  if (drawer) {
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { if (!drawer.hidden) closeDrawer(); });
    });
  }

  /* ---------- logo fallback (remote GitHub avatar -> inline SVG cat) ---------- */
  document.querySelectorAll("[data-logo-img]").forEach(function (img) {
    function fail() {
      img.style.display = "none";
      var frame = img.closest(".logo-frame");
      var fb = frame && frame.querySelector(".logo-fallback");
      if (fb) fb.hidden = false;
    }
    img.addEventListener("error", fail);
    var src = img.getAttribute("src") || "";
    var testImg = new Image();
    testImg.onerror = function () {
      if (src.indexOf("data:") !== 0) fail();
    };
    testImg.src = src;
  });

  /* ---------- copy email buttons ---------- */
  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-copy-email");
      function done() { showToast(t("copyEmailCopied")); }
      function failFallback() {
        try {
          var ta = document.createElement("textarea");
          ta.value = email;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          done();
        } catch (err) {
          showToast(t("copyEmailFailed"));
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(failFallback);
      } else {
        failFallback();
      }
    });
  });

  /* ---------- reveal on scroll ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
  }
})();
