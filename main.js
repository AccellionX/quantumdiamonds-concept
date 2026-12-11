/* QuantumDiamonds concept | interactions & i18n */

(function () {
  "use strict";

  var STORAGE_KEY = "qd-lang";
  var DEFAULT_LANG = "en";

  /* ---------- Language ---------- */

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
    applyTranslations(lang);
    updateLangSwitcher(lang);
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

    /* Current language only in the toggle; other options in the menu */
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
          if (other !== menu) {
            other.classList.remove("is-open");
          }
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

  /* ---------- Mobile nav ---------- */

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

  /* ---------- Hero field-line canvas ---------- */

  function initHeroCanvas() {
    var canvas = document.getElementById("hero-canvas");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var lines = [];
    var raf = 0;
    var reducedMedia =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    var reduced = reducedMedia && reducedMedia.matches;

    function resize() {
      var parent = canvas.parentElement;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, parent.clientWidth) * dpr;
      canvas.height = Math.max(1, parent.clientHeight) * dpr;
      canvas.style.width = parent.clientWidth + "px";
      canvas.style.height = parent.clientHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLines(parent.clientWidth, parent.clientHeight);
    }

    function buildLines(w, h) {
      lines = [];
      var count = Math.max(10, Math.floor(w / 90));
      for (var i = 0; i < count; i++) {
        lines.push({
          x: count === 1 ? w / 2 : (w / (count - 1)) * i + (Math.random() - 0.5) * 16,
          phase: Math.random() * Math.PI * 2,
          amp: 14 + Math.random() * 28,
          freq: 0.004 + Math.random() * 0.005,
          speed: 0.006 + Math.random() * 0.01,
          alpha: 0.06 + Math.random() * 0.12
        });
      }
    }

    function draw(t) {
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(34, 211, 238, 0.04)";
      ctx.lineWidth = 1;
      var step = 48;
      for (var gx = 0; gx <= w; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (var gy = 0; gy <= h; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      var time = reduced ? 0 : t * 0.001;
      lines.forEach(function (line) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(34, 211, 238," + line.alpha + ")";
        ctx.lineWidth = 1.25;
        for (var y = 0; y <= h; y += 4) {
          var x =
            line.x +
            Math.sin(y * line.freq + line.phase + time * line.speed * 60) * line.amp +
            Math.sin(y * line.freq * 0.4 + time) * (line.amp * 0.35);
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    }

    function start() {
      cancelAnimationFrame(raf);
      resize();
      raf = requestAnimationFrame(draw);
    }

    start();
    window.addEventListener("resize", start);
    if (reducedMedia && reducedMedia.addEventListener) {
      reducedMedia.addEventListener("change", function (e) {
        reduced = e.matches;
        start();
      });
    }
  }

  /* ---------- Contact intent (quote / demo) ---------- */

  function setContactInterest(value) {
    var interest = document.getElementById("contact-interest");
    if (!interest || !value) return;
    interest.value = value;
  }

  function applyContactHash() {
    var hash = window.location.hash;
    if (hash === "#contact-quote") {
      setContactInterest("quote");
    } else if (hash === "#contact-demo") {
      setContactInterest("demo");
    }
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

  /* ---------- Portal login (demo) ---------- */

  function initPortalLogin() {
    var form = document.getElementById("portal-login-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      window.location.href = "portal.html";
    });
  }

  /* ---------- Contact form (demo) ---------- */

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
        }
      }, 2200);
    });
  }

  /* ---------- Init ---------- */

  document.addEventListener("DOMContentLoaded", function () {
    var lang = getLang();
    applyTranslations(lang);
    updateLangSwitcher(lang);
    initLangSwitcher();
    initNavToggle();
    initHeroCanvas();
    initContactIntents();
    initPortalLogin();
    initContactForm();
  });
})();
