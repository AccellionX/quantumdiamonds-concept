/* QuantumDiamonds | GSAP + Lenis motion (Webflow-ready patterns) */
(function () {
  "use strict";

  var reduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = function () {
    return window.matchMedia("(max-width: 768px)").matches;
  };
  var isCJK = function () {
    var lang = (document.documentElement.lang || "").toLowerCase();
    return (
      lang.indexOf("ko") === 0 ||
      lang.indexOf("ja") === 0 ||
      lang.indexOf("zh") === 0
    );
  };

  var lenis = null;
  var heroScanTween = null;
  var remaskTargets = [];

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function killTriggers(selector) {
    if (!window.ScrollTrigger) return;
    ScrollTrigger.getAll().forEach(function (st) {
      if (!selector) {
        st.kill();
        return;
      }
      if (st.trigger && st.trigger.matches && st.trigger.matches(selector)) st.kill();
    });
  }

  /* ---------- Lenis ---------- */

  function initLenis() {
    if (reduced || typeof Lenis === "undefined" || typeof gsap === "undefined") return;
    lenis = new Lenis({
      duration: 1.1,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("has-lenis");
  }

  /* ---------- Page fade ---------- */

  function initPageFade() {
    document.documentElement.classList.add("page-ready");
    if (reduced) return;

    document.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download"))
        return;
      if (a.origin && a.origin !== window.location.origin) return;
      if (href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;
      e.preventDefault();
      document.documentElement.classList.add("page-leaving");
      setTimeout(function () {
        window.location.href = a.href;
      }, 180);
    });
  }

  /* ---------- Header ---------- */

  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var lastY = 0;
    var hero = document.querySelector(".hero");

    function onScroll() {
      var y = lenis ? lenis.scroll : window.scrollY || window.pageYOffset;
      var solid = y > 24;
      if (hero) {
        var heroBottom = hero.offsetTop + hero.offsetHeight - 80;
        solid = y > Math.min(80, heroBottom * 0.15);
      }
      header.classList.toggle("is-solid", solid);
      if (reduced) {
        header.classList.remove("is-hidden");
        return;
      }
      if (y > 120 && y > lastY + 4) {
        header.classList.add("is-hidden");
      } else if (y < lastY - 4 || y < 80) {
        header.classList.remove("is-hidden");
      }
      lastY = y;
    }

    onScroll();
    if (lenis) lenis.on("scroll", onScroll);
    else window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mask helpers ---------- */

  function clearMask(el) {
    if (!el) return;
    if (el.dataset.qdOriginal != null) {
      el.textContent = el.dataset.qdOriginal;
    }
    el.classList.remove("is-masked", "is-revealed");
  }

  function applyLineMask(el) {
    if (!el) return;
    var text = el.textContent.trim();
    el.dataset.qdOriginal = text;
    el.innerHTML = "";
    el.classList.add("is-masked");

    if (isCJK() || reduced) {
      var wrap = document.createElement("span");
      wrap.className = "line-mask";
      var inner = document.createElement("span");
      inner.className = "line-inner";
      inner.textContent = text;
      wrap.appendChild(inner);
      el.appendChild(wrap);
      return;
    }

    /* Split into ~2 lines by midpoint for English */
    var words = text.split(/\s+/);
    var mid = Math.ceil(words.length / 2);
    var lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")].filter(Boolean);
    if (lines.length === 1 || words.length < 5) {
      lines = [text];
    }
    lines.forEach(function (line) {
      var wrap = document.createElement("span");
      wrap.className = "line-mask";
      var inner = document.createElement("span");
      inner.className = "line-inner";
      inner.textContent = line;
      wrap.appendChild(inner);
      el.appendChild(wrap);
      el.appendChild(document.createTextNode(" "));
    });
  }

  function revealMasked(el, delay) {
    if (!el) return;
    var inners = el.querySelectorAll(".line-inner");
    if (!inners.length) {
      el.classList.add("is-revealed");
      return;
    }
    if (reduced || typeof gsap === "undefined") {
      gsap && gsap.set(inners, { yPercent: 0, opacity: 1 });
      el.classList.add("is-revealed");
      return;
    }
    gsap.fromTo(
      inners,
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
        delay: delay || 0,
        onComplete: function () {
          el.classList.add("is-revealed");
        }
      }
    );
  }

  function initHeroText() {
    var title = document.querySelector(".hero__title");
    var sub = document.querySelector(".hero__subtext");
    var btns = document.querySelector(".hero .btn-group");
    if (!title) return;

    remaskTargets.push(title);
    applyLineMask(title);

    if (reduced || typeof gsap === "undefined") {
      revealMasked(title, 0);
      title.classList.add("is-revealed");
      if (sub) sub.classList.add("is-visible");
      if (btns) btns.classList.add("is-visible");
      return;
    }

    revealMasked(title, 0.1);
    if (sub) {
      gsap.fromTo(
        sub,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: 0.45,
          ease: "power2.out",
          onComplete: function () {
            sub.classList.add("is-visible");
          }
        }
      );
    }
    if (btns) {
      gsap.fromTo(
        btns,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: 0.58,
          ease: "power2.out",
          onComplete: function () {
            btns.classList.add("is-visible");
          }
        }
      );
    }
  }

  function initSectionReveals() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll(".section__title, .careers-strip__title").forEach(function (el) {
      if (el.closest(".hero")) return;
      remaskTargets.push(el);
      applyLineMask(el);
      if (reduced) {
        revealMasked(el, 0);
        return;
      }
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: function () {
          revealMasked(el, 0);
        }
      });
    });

    document.querySelectorAll(".section__eyebrow").forEach(function (el) {
      if (reduced) {
        el.classList.add("is-visible");
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, letterSpacing: "0.18em" },
        {
          opacity: 1,
          letterSpacing: "0.08em",
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        }
      );
    });

    document
      .querySelectorAll(
        ".app-card, #publications .card, #newsroom .card, .section__lead, .step"
      )
      .forEach(function (el, i) {
        if (el.closest(".how-sticky")) return;
        if (reduced) {
          el.classList.add("is-visible");
          return;
        }
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: (i % 4) * 0.06,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true
            }
          }
        );
      });
  }

  /* ---------- Hero field lines (cursor bend) ---------- */

  function initFieldCanvas() {
    var canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var lines = [];
    var raf = 0;
    var pointer = { x: 0.65, y: 0.4, tx: 0.65, ty: 0.4 };
    var running = false;

    function resize() {
      var parent = canvas.parentElement;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, parent.clientWidth);
      var h = Math.max(1, parent.clientHeight);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLines(w, h);
    }

    function buildLines(w, h) {
      lines = [];
      var count = Math.max(12, Math.floor(w / 80));
      for (var i = 0; i < count; i++) {
        lines.push({
          x: (w / (count - 1 || 1)) * i,
          phase: Math.random() * Math.PI * 2,
          amp: 10 + Math.random() * 22,
          freq: 0.0035 + Math.random() * 0.004,
          speed: 0.004 + Math.random() * 0.008,
          alpha: 0.05 + Math.random() * 0.1
        });
      }
    }

    function draw(t) {
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      var px = pointer.x * w;
      var py = pointer.y * h;
      var time = reduced ? 0 : t * 0.001;

      lines.forEach(function (line) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(34, 211, 238," + line.alpha + ")";
        ctx.lineWidth = 1.1;
        for (var y = 0; y <= h; y += 5) {
          var base =
            line.x +
            Math.sin(y * line.freq + line.phase + time * line.speed * 60) * line.amp;
          var dx = px - base;
          var dy = py - y;
          var dist = Math.sqrt(dx * dx + dy * dy) + 1;
          var pull = Math.min(28, 2400 / dist);
          var x = base + (dx / dist) * pull * 0.35;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      if (!reduced && running) raf = requestAnimationFrame(draw);
    }

    function start() {
      cancelAnimationFrame(raf);
      resize();
      running = true;
      raf = requestAnimationFrame(draw);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    start();
    window.addEventListener("resize", function () {
      resize();
    });

    var hero = canvas.closest(".hero");
    if (hero && !reduced && !isMobile()) {
      hero.addEventListener(
        "pointermove",
        function (e) {
          var r = hero.getBoundingClientRect();
          pointer.tx = (e.clientX - r.left) / r.width;
          pointer.ty = (e.clientY - r.top) / r.height;
        },
        { passive: true }
      );
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) start();
            else stop();
          });
        },
        { threshold: 0.05 }
      );
      io.observe(canvas);
    }
  }

  /* ---------- Chip scan ---------- */

  function initChipScan() {
    var root = document.querySelector("[data-chip-scan]");
    if (!root || typeof gsap === "undefined") return;
    var heatmap = root.querySelector(".hero__heatmap");
    var scan = root.querySelector(".hero__scanline");
    var marker = root.querySelector(".hero__marker");
    var hotspot = root.querySelector(".hero__hotspot");
    var progress = { t: 0 };

    function paintHeat(t) {
      if (!heatmap) return;
      var ctx = heatmap.getContext("2d");
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = heatmap.clientWidth;
      var h = heatmap.clientHeight;
      if (!w || !h) return;
      heatmap.width = w * dpr;
      heatmap.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      var revealX = w * t;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, revealX, h);
      ctx.clip();

      var spots = [
        { x: 0.28, y: 0.35, r: 0.18, a: 0.55 },
        { x: 0.62, y: 0.48, r: 0.22, a: 0.7 },
        { x: 0.45, y: 0.7, r: 0.16, a: 0.45 },
        { x: 0.72, y: 0.28, r: 0.14, a: 0.5 }
      ];
      spots.forEach(function (s) {
        var g = ctx.createRadialGradient(
          s.x * w,
          s.y * h,
          0,
          s.x * w,
          s.y * h,
          s.r * Math.min(w, h)
        );
        g.addColorStop(0, "rgba(255,255,255," + s.a + ")");
        g.addColorStop(0.35, "rgba(34,211,238," + s.a * 0.85 + ")");
        g.addColorStop(0.7, "rgba(37,99,235," + s.a * 0.35 + ")");
        g.addColorStop(1, "rgba(7,11,20,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r * Math.min(w, h), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      heatmap.style.opacity = String(0.15 + t * 0.75);
    }

    function setProgress(t) {
      progress.t = t;
      paintHeat(t);
      if (scan) scan.style.transform = "translate3d(" + t * 100 + "%,0,0)";
      if (t > 0.92) {
        root.classList.add("is-complete");
        if (marker) marker.classList.add("is-visible");
        if (hotspot) hotspot.classList.add("is-pulse");
      } else {
        root.classList.remove("is-complete");
        if (marker) marker.classList.remove("is-visible");
        if (hotspot) hotspot.classList.remove("is-pulse");
      }
    }

    function finishInstant() {
      setProgress(1);
    }

    if (reduced) {
      finishInstant();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    window.addEventListener("resize", function () {
      paintHeat(progress.t);
    });

    if (isMobile()) {
      ScrollTrigger.create({
        trigger: root,
        start: "top 75%",
        once: true,
        onEnter: function () {
          heroScanTween = gsap.to(progress, {
            t: 1,
            duration: 2.4,
            ease: "none",
            onUpdate: function () {
              setProgress(progress.t);
            }
          });
        }
      });
      return;
    }

    var pinTarget = document.querySelector(".hero");
    ScrollTrigger.create({
      trigger: pinTarget,
      start: "top top+=" + (getComputedStyle(document.documentElement).getPropertyValue("--banner-h") || "36px"),
      end: "+=100%",
      pin: true,
      scrub: 0.45,
      anticipatePin: 1,
      onUpdate: function (self) {
        setProgress(self.progress);
      }
    });
    setProgress(0);
  }

  /* ---------- Proof bar ---------- */

  function wrapProofCount() {
    var el = document.querySelector("[data-proof-count]");
    if (!el) return null;
    var text = el.textContent;
    if (el.querySelector("[data-counter]")) return el.querySelector("[data-counter]");
    var match = text.match(/(\d+)/);
    if (!match) return null;
    el.innerHTML = text.replace(
      match[1],
      '<span class="proof-bar__count" data-counter data-counter-to="' +
        match[1] +
        '">0</span>'
    );
    return el.querySelector("[data-counter]");
  }

  function initProof() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    var counter = wrapProofCount();
    var bar = document.querySelector(".proof-bar");
    if (!bar) return;

    if (counter) {
      var to = parseInt(counter.getAttribute("data-counter-to"), 10) || 9;
      if (reduced) {
        counter.textContent = String(to);
      } else {
        var obj = { n: 0 };
        ScrollTrigger.create({
          trigger: bar,
          start: "top 80%",
          once: true,
          onEnter: function () {
            gsap.to(obj, {
              n: to,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: function () {
                counter.textContent = String(Math.round(obj.n));
              }
            });
          }
        });
      }
    }

    var dots = bar.querySelectorAll(".proof-map__dot");
    if (dots.length && !reduced) {
      gsap.fromTo(
        dots,
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: { trigger: bar, start: "top 80%", once: true }
        }
      );
    } else {
      dots.forEach(function (d) {
        d.classList.add("is-visible");
      });
    }
  }

  /* ---------- How it works sticky ---------- */

  function initHowSticky() {
    var root = document.querySelector("[data-how-sticky]");
    if (!root || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    var steps = root.querySelectorAll("[data-how-step]");
    var visuals = root.querySelectorAll("[data-how-panel]");
    var fill = root.querySelector(".how-sticky__progress-fill");
    var pinWrap = root.querySelector(".how-sticky__pin");

    function setStep(index) {
      steps.forEach(function (s, i) {
        s.classList.toggle("is-active", i === index);
      });
      visuals.forEach(function (v, i) {
        v.classList.toggle("is-active", i === index);
      });
      if (fill) fill.style.transform = "scaleY(" + (index + 1) / steps.length + ")";
    }

    setStep(0);

    if (reduced || isMobile() || !pinWrap) {
      steps.forEach(function (s) {
        s.classList.add("is-active");
      });
      return;
    }

    ScrollTrigger.create({
      trigger: root,
      start: "top top+=" + (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--banner-h"), 10) +
        parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) ||
        108),
      end: "+=180%",
      pin: pinWrap,
      scrub: 0.4,
      anticipatePin: 1,
      onUpdate: function (self) {
        var idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
        setStep(idx);
        if (fill) fill.style.transform = "scaleY(" + Math.max(0.05, self.progress) + ")";
      }
    });
  }

  /* ---------- Product tilt ---------- */

  function initProductTilt() {
    if (reduced || isMobile() || typeof gsap === "undefined") return;
    document.querySelectorAll(".product-card").forEach(function (card) {
      var glow = card.querySelector(".product-card__glow");
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        var rx = (0.5 - y) * 8;
        var ry = (x - 0.5) * 8;
        rx = Math.max(-4, Math.min(4, rx));
        ry = Math.max(-4, Math.min(4, ry));
        gsap.to(card, {
          rotateX: rx,
          rotateY: ry,
          transformPerspective: 800,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto"
        });
        if (glow) {
          glow.style.setProperty("--gx", x * 100 + "%");
          glow.style.setProperty("--gy", y * 100 + "%");
          glow.classList.add("is-on");
        }
      });
      card.addEventListener("pointerleave", function () {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: "power2.out" });
        if (glow) glow.classList.remove("is-on");
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */

  function initMagneticButtons() {
    if (reduced || isMobile() || typeof gsap === "undefined") return;
    document.querySelectorAll(".btn--primary, .btn--secondary").forEach(function (btn) {
      btn.classList.add("btn--arrow");
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        gsap.to(btn, {
          x: x * 0.18,
          y: y * 0.18,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto"
        });
      });
      btn.addEventListener("pointerleave", function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: "power2.out" });
      });
    });
  }

  /* ---------- Careers marquee ---------- */

  function initCareersMarquee() {
    var track = document.querySelector("[data-marquee]");
    if (!track || typeof gsap === "undefined") return;
    if (reduced) return;
    var content = track.innerHTML;
    track.innerHTML = content + content;
    gsap.to(track, {
      xPercent: -50,
      duration: 40,
      ease: "none",
      repeat: -1
    });
  }

  /* ---------- Portal ---------- */

  function initPortalMotion() {
    if (typeof gsap === "undefined") return;
    var login = document.querySelector(".login-card");
    if (login) {
      if (reduced) {
        login.classList.add("is-visible");
      } else {
        gsap.fromTo(
          login,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", delay: 0.1 }
        );
      }
    }

    var cards = document.querySelectorAll(".portal-main .card");
    if (cards.length) {
      if (reduced) {
        cards.forEach(function (c) {
          c.classList.add("is-visible");
        });
      } else {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.05,
            ease: "power2.out",
            delay: 0.15
          }
        );
      }
    }
  }

  function initDownloadProgress() {
    document.querySelectorAll('a[download], a[href*="placeholder"]').forEach(function (a) {
      if (!a.closest(".portal-main, .portal-section")) return;
      a.addEventListener("click", function (e) {
        if (a.classList.contains("is-busy")) {
          e.preventDefault();
          return;
        }
        if (reduced) return;
        e.preventDefault();
        var label = a.getAttribute("data-i18n") ? a.textContent : a.textContent;
        a.classList.add("is-busy");
        a.setAttribute("aria-busy", "true");
        var original = a.innerHTML;
        a.innerHTML = '<span class="btn__progress"></span>';
        setTimeout(function () {
          a.classList.remove("is-busy");
          a.removeAttribute("aria-busy");
          a.innerHTML = original;
          var tmp = document.createElement("a");
          tmp.href = a.href;
          tmp.download = "";
          tmp.style.display = "none";
          document.body.appendChild(tmp);
          tmp.click();
          tmp.remove();
        }, 700);
        void label;
      });
    });
  }

  /* ---------- Lang remask ---------- */

  function onLangChange() {
    remaskTargets.forEach(function (el) {
      if (!el || !el.getAttribute("data-i18n")) return;
      /* text already updated by main.js; rebuild mask */
      applyLineMask(el);
      if (reduced) {
        revealMasked(el, 0);
      } else if (el.classList.contains("hero__title") || el.getBoundingClientRect().top < window.innerHeight) {
        revealMasked(el, 0);
      } else {
        el.classList.remove("is-revealed");
      }
    });
    wrapProofCount();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  window.QD_MOTION = {
    reduced: reduced,
    onLangChange: onLangChange,
    remask: applyLineMask
  };

  ready(function () {
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }
    initPageFade();
    initLenis();
    initHeader();
    initFieldCanvas();
    initHeroText();
    initChipScan();
    initSectionReveals();
    initProof();
    initHowSticky();
    initProductTilt();
    initMagneticButtons();
    initCareersMarquee();
    initPortalMotion();
    initDownloadProgress();

    if (window.matchMedia) {
      window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function (e) {
        if (e.matches && lenis) {
          lenis.destroy();
          lenis = null;
        }
      });
    }
  });
})();
