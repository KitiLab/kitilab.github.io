/* Shared, dependency-free site behavior: language, theme, navigation, and copy actions. */
(function () {
  "use strict";

  const state = { lang: "en", theme: "light", langListeners: [], themeListeners: [] };

  function pageKey() {
    return (document.body && document.body.getAttribute("data-page")) || "home";
  }

  function t(key) {
    const dictionaries = window.KITILAB_I18N || {};
    const selected = dictionaries[state.lang] || {};
    const fallback = dictionaries.en || {};
    return selected[key] !== undefined ? selected[key] : (fallback[key] !== undefined ? fallback[key] : key);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function fallbackCopy(text, onSuccess, onFail) {
    let textarea;
    try {
      textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      textarea.style.pointerEvents = "none";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      if (copied) onSuccess(); else onFail();
    } catch (error) {
      if (textarea) textarea.remove();
      onFail();
    }
  }

  function copyText(text, onSuccess, onFail) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        fallbackCopy(text, onSuccess, onFail);
      });
      return;
    }
    fallbackCopy(text, onSuccess, onFail);
  }

  function wireTablistKeyboard(container, selector, onSelect) {
    if (!container) return;
    container.addEventListener("keydown", function (event) {
      const tabs = Array.from(container.querySelectorAll(selector)).filter(function (tab) {
        return !tab.disabled && tab.getAttribute("aria-disabled") !== "true";
      });
      const current = tabs.indexOf(document.activeElement);
      if (current < 0 || !tabs.length) return;
      let next = current;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      onSelect(tabs[next]);
    });
  }

  function applyTheme(theme, persist) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    const colorMeta = document.querySelector('meta[name="theme-color"]');
    if (colorMeta) colorMeta.setAttribute("content", state.theme === "dark" ? "#08090B" : "#F6F4EF");
    if (persist) {
      try { localStorage.setItem("kitilab-theme", state.theme); } catch (error) { /* Storage can be unavailable in private browsing. */ }
    }

    const button = document.getElementById("theme-toggle");
    const text = document.getElementById("theme-toggle-text");
    if (button) {
      const dark = state.theme === "dark";
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", dark ? t("themeToLightAria") : t("themeToDarkAria"));
      button.setAttribute("title", dark ? t("themeToLightAria") : t("themeToDarkAria"));
      if (text) text.textContent = dark ? t("themeLightLabel") : t("themeDarkLabel");
    }
    state.themeListeners.forEach(function (listener) { listener(state.theme); });
  }

  function applyLanguage(lang, persist) {
    state.lang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";

    const page = pageKey();
    const titleKey = page === "keyrag" ? "keyragTitle" : (page === "updates" ? "updatesTitle" : "homeTitle");
    const descKey = page === "keyrag" ? "keyragDesc" : (page === "updates" ? "updatesDesc" : "homeDesc");
    document.title = t(titleKey);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", t(descKey));

    if (persist) {
      try { localStorage.setItem("kitilab-lang", state.lang); } catch (error) { /* Storage is optional. */ }
    }

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      const key = element.getAttribute("data-i18n");
      if (key) element.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (element) {
      const key = element.getAttribute("data-i18n-aria");
      if (key) element.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (element) {
      const key = element.getAttribute("data-i18n-title");
      if (key) element.setAttribute("title", t(key));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
      const key = element.getAttribute("data-i18n-placeholder");
      if (key) element.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll(".lang-btn").forEach(function (button) {
      const active = button.getAttribute("data-lang") === state.lang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    applyTheme(state.theme, false);
    state.langListeners.forEach(function (listener) { listener(state.lang); });
  }

  function initLogoFallbacks() {
    document.querySelectorAll("[data-logo-img]").forEach(function (image) {
      let triedRemote = false;
      function onError() {
        const remote = image.getAttribute("data-remote-src");
        if (!triedRemote && remote) {
          triedRemote = true;
          image.src = remote;
          return;
        }
        image.hidden = true;
        const fallback = image.nextElementSibling;
        if (fallback && fallback.classList.contains("logo-fallback")) fallback.hidden = false;
      }
      image.addEventListener("error", onError);
      if (image.complete && image.naturalWidth === 0) onError();
    });
  }

  function initDrawer() {
    const openButton = document.getElementById("mobile-menu-open");
    const closeButton = document.getElementById("mobile-menu-close");
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!openButton || !closeButton || !drawer || !backdrop) return;

    function focusableItems() {
      return Array.from(drawer.querySelectorAll('a[href], button:not([disabled])')).filter(function (element) {
        return !element.hasAttribute("hidden") && element.getAttribute("tabindex") !== "-1";
      });
    }
    function close(restoreFocus) {
      if (drawer.hidden) return;
      drawer.hidden = true;
      backdrop.hidden = true;
      openButton.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (restoreFocus) openButton.focus();
    }
    function open() {
      drawer.hidden = false;
      backdrop.hidden = false;
      openButton.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    }

    openButton.addEventListener("click", open);
    closeButton.addEventListener("click", function () { close(true); });
    backdrop.addEventListener("click", function () { close(true); });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { close(false); });
    });
    document.addEventListener("keydown", function (event) {
      if (drawer.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key === "Tab") {
        const items = focusableItems();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initCopyButtons() {
    document.querySelectorAll("[data-copy-email]").forEach(function (button) {
      let resetTimer = null;
      button.addEventListener("click", function () {
        const address = button.getAttribute("data-copy-email") || "hello.kitilab@gmail.com";
        const status = button.parentElement.querySelector(".copy-status") || button.closest(".footer-contact-block")?.querySelector(".copy-status");
        copyText(address, function () {
          if (status) status.textContent = t("copyEmailCopied");
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () { if (status) status.textContent = ""; }, 2200);
        }, function () {
          if (status) status.textContent = t("copyEmailFailed");
        });
      });
    });
  }

  function initHeaderScroll() {
    const header = document.getElementById("site-header");
    if (!header) return;
    function update() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  window.KITILAB_SITE = {
    t: t,
    escapeHtml: escapeHtml,
    prefersReducedMotion: prefersReducedMotion,
    copyText: copyText,
    wireTablistKeyboard: wireTablistKeyboard,
    getLang: function () { return state.lang; },
    getTheme: function () { return state.theme; },
    getBase: function () { return (document.body && document.body.getAttribute("data-base")) || "./"; },
    onLanguageChange: function (listener) { state.langListeners.push(listener); },
    onThemeChange: function (listener) { state.themeListeners.push(listener); }
  };

  document.addEventListener("DOMContentLoaded", function () {
    initLogoFallbacks();
    initDrawer();
    initCopyButtons();
    initHeaderScroll();
    const year = document.getElementById("current-year");
    if (year) year.textContent = String(new Date().getFullYear());

    let savedTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    let savedLang = document.documentElement.lang === "zh-CN" ? "zh" : "en";
    try {
      const storedTheme = localStorage.getItem("kitilab-theme");
      const storedLang = localStorage.getItem("kitilab-lang");
      if (storedTheme === "light" || storedTheme === "dark") savedTheme = storedTheme;
      if (storedLang === "en" || storedLang === "zh") savedLang = storedLang;
    } catch (error) { /* First visit or blocked storage uses the defaults. */ }

    const themeButton = document.getElementById("theme-toggle");
    if (themeButton) themeButton.addEventListener("click", function () {
      applyTheme(state.theme === "dark" ? "light" : "dark", true);
    });
    document.querySelectorAll(".lang-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        const language = button.getAttribute("data-lang");
        if (language && language !== state.lang) applyLanguage(language, true);
      });
    });

    state.theme = savedTheme;
    applyLanguage(savedLang, false);
  });
}());
