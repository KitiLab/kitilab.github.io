/* KitiLab Shared Multi-Page Runtime (Theme, Bilingual i18n, Drawer, Copy Email, Logo Fallback) */
(function () {
  "use strict";

  const state = {
    lang: "en",
    theme: "light",
    langListeners: [],
    themeListeners: []
  };

  function getPageKey() {
    return (document.body && document.body.getAttribute("data-page")) || "home";
  }

  function getBase() {
    return (document.body && document.body.getAttribute("data-base")) || "./";
  }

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

  function copyText(text, onSuccess, onFail) {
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

  function wireTablistKeyboard(container, selector, onSelect) {
    if (!container) return;
    container.addEventListener("keydown", function (e) {
      const tabs = Array.prototype.slice.call(container.querySelectorAll(selector));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      let next = idx;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;

      e.preventDefault();
      tabs[next].focus();
      onSelect(tabs[next]);
    });
  }

  function initLogoFallbacks() {
    document.querySelectorAll("[data-logo-img]").forEach(function (img) {
      let triedRemote = false;
      function handleError() {
        const remote = img.getAttribute("data-remote-src");
        if (!triedRemote && remote && img.src !== remote) {
          triedRemote = true;
          img.src = remote;
          return;
        }
        img.hidden = true;
        const fallback = img.nextElementSibling;
        if (fallback && fallback.classList.contains("logo-fallback")) {
          fallback.hidden = false;
        }
      }
      img.addEventListener("error", handleError);
      if (img.complete && img.naturalWidth === 0) {
        handleError();
      }
    });
  }

  function applyTheme(theme, persist) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    if (persist) {
      try { localStorage.setItem("kitilab-theme", state.theme); } catch (e) {}
    }

    const btn = document.getElementById("theme-toggle");
    const label = document.getElementById("theme-toggle-text");
    if (btn) {
      const isDark = state.theme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? t("themeToLightAria") : t("themeToDarkAria"));
      if (label) label.textContent = isDark ? t("themeLightLabel") : t("themeDarkLabel");
    }

    state.themeListeners.forEach(function (fn) { fn(state.theme); });
  }

  function applyLanguage(lang, persist) {
    state.lang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";

    const page = getPageKey();
    const titleKey = page === "keyrag" ? "keyragTitle" : (page === "updates" ? "updatesTitle" : "homeTitle");
    const descKey = page === "keyrag" ? "keyragDesc" : (page === "updates" ? "updatesDesc" : "homeDesc");
    document.title = t(titleKey);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t(descKey));

    if (persist) {
      try { localStorage.setItem("kitilab-lang", state.lang); } catch (e) {}
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.setAttribute("title", t(key));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    applyTheme(state.theme, false);
    state.langListeners.forEach(function (fn) { fn(state.lang); });
  }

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
      if (restoreFocus) openBtn.focus();
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", function () { closeDrawer(true); });
    backdrop.addEventListener("click", function () { closeDrawer(true); });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { closeDrawer(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !drawer.hidden) closeDrawer(true);
    });
  }

  function initCopyEmailButtons() {
    document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
      let timer = null;
      btn.addEventListener("click", function () {
        const addr = btn.getAttribute("data-copy-email") || "hello.kitilab@gmail.com";
        copyText(
          addr,
          function () {
            btn.textContent = t("copyEmailCopied");
            clearTimeout(timer);
            timer = setTimeout(function () {
              btn.textContent = t("copyEmailLabel");
            }, 2200);
          },
          function () {
            btn.textContent = t("copyEmailFailed");
          }
        );
      });
    });
  }

  window.KITILAB_SITE = {
    t: t,
    escapeHtml: escapeHtml,
    prefersReducedMotion: prefersReducedMotion,
    copyText: copyText,
    wireTablistKeyboard: wireTablistKeyboard,
    getLang: function () { return state.lang; },
    getTheme: function () { return state.theme; },
    getBase: getBase,
    onLanguageChange: function (fn) { state.langListeners.push(fn); },
    onThemeChange: function (fn) { state.themeListeners.push(fn); }
  };

  document.addEventListener("DOMContentLoaded", function () {
    initLogoFallbacks();
    initMobileDrawer();
    initCopyEmailButtons();

    let savedTheme = "light";
    let savedLang = "en";
    try {
      const st = localStorage.getItem("kitilab-theme");
      if (st === "dark" || st === "light") savedTheme = st;
      const sl = localStorage.getItem("kitilab-lang");
      if (sl === "zh" || sl === "en") savedLang = sl;
    } catch (e) {}

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        applyTheme(state.theme === "dark" ? "light" : "dark", true);
      });
    }

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = btn.getAttribute("data-lang");
        if (next && next !== state.lang) applyLanguage(next, true);
      });
    });

    state.theme = savedTheme;
    applyLanguage(savedLang, false);
  });
})();
