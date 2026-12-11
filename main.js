/* QuantumDiamonds concept — interactions & i18n */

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

  function setLang(lang) {
    if (!window.QD_TRANSLATIONS[lang]) return;
    localStorage.setItem(STORAGE_KEY, lang);
    applyTranslations(lang);
    updateLangSwitcher(lang);
  }

  function applyTranslations(lang) {
    var dict = window.QD_TRANSLATIONS[lang] || window.QD_TRANSLATIONS[DEFAULT_LANG];
    var htmlLang = (window.QD_HTML_LANG && window.QD_HTML_LANG[lang]) || lang;
    document.documentElement.lang = htmlLang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] != null) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] != null) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-option]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-option");
      if (dict[key] != null) {
        el.textContent = dict[key];
      }
    });
  }

  function updateLangSwitcher(lang) {
    var label = document.querySelector("[data-lang-current]");
    if (label && window.QD_LANG_LABELS) {
      label.textContent = window.QD_LANG_LABELS[lang] || lang;
    }
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang") === lang);
    });
  }

  function initLangSwitcher() {
    var toggle = document.querySelector("[data-lang-toggle]");
    var menu = document.querySelector("[data-lang-menu]");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      menu.classList.toggle("is-open");
    });

    document.addEventListener("click", function () {
      menu.classList.remove("is-open");
    });

    menu.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    menu.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang"));
        menu.classList.remove("is-open");
      });
    });
  }

  /* ---------- Mobile nav ---------- */

  function initNavToggle() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      nav.classList.toggle("is-open");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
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
    var reduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      var parent = canvas.parentElement;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width = parent.clientWidth + "px";
      canvas.style.height = parent.clientHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLines(parent.clientWidth, parent.clientHeight);
    }

    function buildLines(w, h) {
      lines = [];
      var count = Math.max(14, Math.floor(w / 80));
      for (var i = 0; i < count; i++) {
        lines.push({
          x: (w / (count - 1)) * i + (Math.random() - 0.5) * 20,
          phase: Math.random() * Math.PI * 2,
          amp: 18 + Math.random() * 40,
          freq: 0.004 + Math.random() * 0.006,
          speed: 0.008 + Math.random() * 0.012,
          alpha: 0.08 + Math.random() * 0.18
        });
      }
    }

    function draw(t) {
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      /* Grid */
      ctx.strokeStyle = "rgba(34, 211, 238, 0.05)";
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

      /* Field lines */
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

    resize();
    window.addEventListener("resize", function () {
      cancelAnimationFrame(raf);
      resize();
      raf = requestAnimationFrame(draw);
    });
    raf = requestAnimationFrame(draw);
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
        btn.textContent = "Sent — thank you";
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
    initPortalLogin();
    initContactForm();
  });
})();
