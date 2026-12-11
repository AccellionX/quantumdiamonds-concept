/* QuantumDiamonds concept | interactions & i18n */

(function () {
  "use strict";

  var STORAGE_KEY = "qd-lang";
  var DEFAULT_LANG = "en";

  function getLang() {
    var stored = localStorage.getItem(STORAGE_KEY);
    if (stored && window.QD_TRANSLATIONS[stored]) return stored;
    return DEFAULT_LANG;
  }

  function t(key, lang) {
    var dict = window.QD_TRANSLATIONS[lang] || {};
    var en = window.QD_TRANSLATIONS[DEFAULT_LANG] || {};
    if (dict[key] != null) return dict[key];
    console.warn("[i18n] Missing translation key:", key, "for language:", lang);
    if (en[key] != null) return en[key];
    return key;
  }

  function setLang(lang) {
    if (!window.QD_TRANSLATIONS[lang]) return;
    localStorage.setItem(STORAGE_KEY, lang);

    var reduced =
      window.QD_MOTION && window.QD_MOTION.reduced
        ? true
        : window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var root = document.getElementById("main") || document.body;

    function apply() {
      applyTranslations(lang);
      updateLangSwitcher(lang);
      if (window.QD_MOTION && typeof window.QD_MOTION.onLangChange === "function") {
        window.QD_MOTION.onLangChange();
      }
    }

    if (!reduced && window.gsap && root) {
      gsap.to(root, {
        opacity: 0.28,
        duration: 0.14,
        ease: "power1.out",
        onComplete: function () {
          apply();
          gsap.to(root, { opacity: 1, duration: 0.28, ease: "power2.out" });
        }
      });
    } else {
      apply();
    }
  }

  function applyTranslations(lang) {
    var htmlLang = (window.QD_HTML_LANG && window.QD_HTML_LANG[lang]) || lang;
    document.documentElement.lang = htmlLang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      el.textContent = t(key, lang);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key, lang));
    });

    document.querySelectorAll("[data-i18n-option]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-option");
      el.textContent = t(key, lang);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      el.setAttribute("aria-label", t(key, lang));
    });
  }

  function updateLangSwitcher(lang) {
    document.querySelectorAll("[data-lang-current]").forEach(function (label) {
      if (window.QD_LANG_LABELS) {
        label.textContent = (window.QD_LANG_LABELS[lang] || lang) + " ▾";
      }
    });

    document.querySelectorAll("[data-lang-toggle]").forEach(function (toggle) {
      toggle.classList.add("is-active");
      toggle.setAttribute("aria-expanded", "false");
    });

    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      var isCurrent = btn.getAttribute("data-lang") === lang;
      btn.hidden = isCurrent;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-selected", isCurrent ? "true" : "false");
    });
  }

  function initLangSwitcher() {
    document.querySelectorAll(".lang-switcher").forEach(function (root) {
      var toggle = root.querySelector("[data-lang-toggle]");
      var menu = root.querySelector("[data-lang-menu]");
      if (!toggle || !menu) return;

      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = menu.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        document.querySelectorAll("[data-lang-menu]").forEach(function (other) {
          if (other !== menu) other.classList.remove("is-open");
        });
      });

      menu.addEventListener("click", function (e) {
        e.stopPropagation();
      });

      menu.querySelectorAll("[data-lang]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setLang(btn.getAttribute("data-lang"));
          menu.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    });

    document.addEventListener("click", function () {
      document.querySelectorAll("[data-lang-menu]").forEach(function (menu) {
        menu.classList.remove("is-open");
      });
      document.querySelectorAll("[data-lang-toggle]").forEach(function (toggle) {
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initNavToggle() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    });

    nav.querySelectorAll("a.nav__link").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-open");
      });
    });
  }

  function setContactInterest(value) {
    var interest = document.getElementById("contact-interest");
    if (!interest || !value) return;
    interest.value = value;
  }

  function applyContactHash() {
    var hash = window.location.hash;
    if (hash === "#contact-quote") setContactInterest("quote");
    else if (hash === "#contact-demo") setContactInterest("demo");
  }

  function initContactIntents() {
    document.querySelectorAll('a[href="#contact-quote"]').forEach(function (a) {
      a.addEventListener("click", function () {
        setContactInterest("quote");
      });
    });
    document.querySelectorAll('a[href="#contact-demo"]').forEach(function (a) {
      a.addEventListener("click", function () {
        setContactInterest("demo");
      });
    });
    applyContactHash();
    window.addEventListener("hashchange", applyContactHash);
  }

  function initPortalLogin() {
    var form = document.getElementById("portal-login-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      document.documentElement.classList.add("page-leaving");
      setTimeout(function () {
        window.location.href = "portal.html";
      }, 180);
    });
  }

  function initContactForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.textContent : "";
      if (btn) {
        btn.textContent = t("contact.sent", getLang());
        btn.disabled = true;
      }
      setTimeout(function () {
        form.reset();
        if (btn) {
          btn.textContent = original;
          btn.disabled = false;
          applyTranslations(getLang());
          if (window.QD_MOTION && window.QD_MOTION.onLangChange) window.QD_MOTION.onLangChange();
        }
      }, 2200);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var lang = getLang();
    applyTranslations(lang);
    updateLangSwitcher(lang);
    initLangSwitcher();
    initNavToggle();
    initContactIntents();
    initPortalLogin();
    initContactForm();
  });

  window.QD_I18N = { getLang: getLang, t: t, setLang: setLang };
})();
