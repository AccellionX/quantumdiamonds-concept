/* QuantumDiamonds | GSAP + Lenis motion (Webflow-ready patterns) */
(function () {
  "use strict";

  var reduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mqMobile = window.matchMedia ? window.matchMedia("(max-width: 768px)") : null;
  var isMobile = function () {
    return mqMobile ? mqMobile.matches : window.innerWidth <= 768;
  };
  var isCJK = function () {
    var lang = (document.documentElement.lang || "").toLowerCase();
    return lang.indexOf("ko") === 0 || lang.indexOf("ja") === 0 || lang.indexOf("zh") === 0;
  };

  var lenis = null;
  var remaskTargets = [];
  var headerOffset = function () {
    var root = getComputedStyle(document.documentElement);
    var banner = parseFloat(root.getPropertyValue("--banner-h")) || 36;
    var header = parseFloat(root.getPropertyValue("--header-h")) || 72;
    return banner + header;
  };

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* ---------- Lenis (light, ScrollTrigger-friendly) ---------- */

  function initLenis() {
    if (reduced || typeof Lenis === "undefined") return;

    lenis = new Lenis({
      duration: 0.8,
      easing: function (t) {
        return 1 - Math.pow(1 - t, 3);
      },
      smoothWheel: true,
      touchMultiplier: 1.35
    });

    if (typeof ScrollTrigger !== "undefined") {
      lenis.on("scroll", ScrollTrigger.update);
    }

    /* Own rAF loop — do not hitch Lenis to gsap.ticker (can stall tweens) */
    function raf(time) {
      if (!lenis) return;
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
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
      if (href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;
      try {
        var url = new URL(a.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.hash) return;
      } catch (err) {
        return;
      }
      e.preventDefault();
      document.documentElement.classList.add("page-leaving");
      setTimeout(function () {
        window.location.href = a.href;
      }, 160);
    });
  }

  /* ---------- Header ---------- */

  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var lastY = 0;
    var pinned = false;

    function onScroll() {
      var y = lenis ? lenis.scroll : window.scrollY || window.pageYOffset;
      header.classList.toggle("is-solid", y > 40);
      if (reduced || pinned) {
        header.classList.remove("is-hidden");
        lastY = y;
        return;
      }
      if (y > 160 && y > lastY + 6) header.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 100) header.classList.remove("is-hidden");
      lastY = y;
    }

    window.QD_MOTION_HEADER = {
      setPinned: function (v) {
        pinned = !!v;
        if (pinned) header.classList.remove("is-hidden");
      }
    };

    onScroll();
    if (lenis) lenis.on("scroll", onScroll);
    else window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mask helpers ---------- */

  function applyLineMask(el) {
    if (!el) return;
    var text = el.textContent.trim();
    el.dataset.qdOriginal = text;
    el.innerHTML = "";
    el.classList.add("is-masked");
    el.classList.remove("is-revealed");

    var lines;
    if (isCJK() || reduced || text.split(/\s+/).length < 5) {
      lines = [text];
    } else {
      var words = text.split(/\s+/);
      var mid = Math.ceil(words.length / 2);
      lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")].filter(Boolean);
    }

    lines.forEach(function (line) {
      var wrap = document.createElement("span");
      wrap.className = "line-mask";
      var inner = document.createElement("span");
      inner.className = "line-inner";
      inner.textContent = line;
      wrap.appendChild(inner);
      el.appendChild(wrap);
    });
  }

  function revealMasked(el, delay) {
    if (!el) return;
    var inners = el.querySelectorAll(".line-inner");
    if (!inners.length) {
      el.classList.add("is-revealed");
      return;
    }

    /* CSS-driven reveal (reliable; GSAP ticker conflicts were stalling yPercent tweens) */
    inners.forEach(function (n, i) {
      n.style.transitionDelay = (delay || 0) + i * 0.07 + "s";
    });
    requestAnimationFrame(function () {
      el.classList.add("is-revealed");
    });
  }

  function initHeroText() {
    var title = document.querySelector(".hero__title");
    var sub = document.querySelector(".hero__subtext");
    var btns = document.querySelector(".hero .btn-group");
    if (!title) return;

    remaskTargets.push(title);
    applyLineMask(title);

    revealMasked(title, 0.05);
    if (sub) {
      setTimeout(function () {
        sub.classList.add("is-visible");
      }, reduced ? 0 : 380);
    }
    if (btns) {
      setTimeout(function () {
        btns.classList.add("is-visible");
      }, reduced ? 0 : 500);
    }
  }

  function initSectionReveals() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    document.querySelectorAll(".section__title, .careers-strip__title").forEach(function (el) {
      remaskTargets.push(el);
      applyLineMask(el);
      if (reduced) {
        revealMasked(el, 0);
        return;
      }
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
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
        { opacity: 0, letterSpacing: "0.16em" },
        {
          opacity: 1,
          letterSpacing: "0.08em",
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        }
      );
    });

    /* Batch card reveals per section (far fewer ScrollTriggers) */
    document.querySelectorAll(".grid").forEach(function (grid) {
      if (grid.closest(".how-sticky") || grid.closest(".portal-main")) return;
      var cards = grid.querySelectorAll(".card, .app-card");
      if (!cards.length) return;
      if (reduced) {
        cards.forEach(function (c) {
          c.classList.add("is-visible");
        });
        return;
      }
      gsap.set(cards, { opacity: 0, y: 24 });
      ScrollTrigger.create({
        trigger: grid,
        start: "top 88%",
        once: true,
        onEnter: function () {
          gsap.to(cards, {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: "power2.out",
            overwrite: true
          });
        }
      });
    });

    document.querySelectorAll(".section__lead").forEach(function (el) {
      if (reduced) return;
      gsap.fromTo(
        el,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        }
      );
    });
  }

  /* ---------- Hero field lines ---------- */

  function initFieldCanvas() {
    var canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var lines = [];
    var raf = 0;
    var pointer = { x: 0.7, y: 0.4, tx: 0.7, ty: 0.4 };
    var running = false;
    var frame = 0;

    function resize() {
      var parent = canvas.parentElement;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var w = Math.max(1, parent.clientWidth);
      var h = Math.max(1, parent.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLines(w, h);
    }

    function buildLines(w, h) {
      lines = [];
      var count = Math.max(8, Math.min(16, Math.floor(w / 100)));
      for (var i = 0; i < count; i++) {
        lines.push({
          x: (w / Math.max(count - 1, 1)) * i,
          phase: Math.random() * Math.PI * 2,
          amp: 8 + Math.random() * 16,
          freq: 0.003 + Math.random() * 0.003,
          speed: 0.003 + Math.random() * 0.006,
          alpha: 0.045 + Math.random() * 0.07
        });
      }
    }

    function draw(t) {
      if (!running) return;
      frame++;
      /* ~30fps is enough for ambient lines */
      if (frame % 2 === 1 && !reduced) {
        raf = requestAnimationFrame(draw);
        return;
      }

      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      var px = pointer.x * w;
      var py = pointer.y * h;
      var time = reduced ? 0 : t * 0.001;

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        ctx.beginPath();
        ctx.strokeStyle = "rgba(34, 211, 238," + line.alpha + ")";
        ctx.lineWidth = 1;
        for (var y = 0; y <= h; y += 6) {
          var base = line.x + Math.sin(y * line.freq + line.phase + time * line.speed * 50) * line.amp;
          var dx = px - base;
          var dy = py - y;
          var dist = Math.sqrt(dx * dx + dy * dy) + 1;
          var pull = Math.min(22, 1800 / dist);
          var x = base + (dx / dist) * pull * 0.3;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!reduced) raf = requestAnimationFrame(draw);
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
    window.addEventListener("resize", resize);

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
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) start();
            else stop();
          });
        },
        { threshold: 0.02 }
      ).observe(canvas);
    }
  }

  /* ---------- Chip scan (paint once, clip reveal) ---------- */

  function initChipScan() {
    var root = document.querySelector("[data-chip-scan]");
    if (!root || typeof gsap === "undefined") return;
    var heatmap = root.querySelector(".hero__heatmap");
    var scan = root.querySelector(".hero__scanline");
    var marker = root.querySelector(".hero__marker");
    var hotspot = root.querySelector(".hero__hotspot");
    var painted = false;
    var progress = { t: 0 };

    function paintHeatFull() {
      if (!heatmap) return;
      var ctx = heatmap.getContext("2d");
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var w = heatmap.clientWidth;
      var h = heatmap.clientHeight;
      if (!w || !h) return;
      heatmap.width = Math.floor(w * dpr);
      heatmap.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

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
      painted = true;
    }

    function setProgress(t) {
      progress.t = t;
      if (!painted) paintHeatFull();
      if (heatmap) {
        heatmap.style.clipPath = "inset(0 " + (100 - t * 100) + "% 0 0)";
        heatmap.style.opacity = String(0.2 + t * 0.7);
      }
      if (scan) scan.style.transform = "translate3d(" + t * 100 + "%,0,0)";
      var done = t > 0.9;
      root.classList.toggle("is-complete", done);
      if (marker) marker.classList.toggle("is-visible", done);
      if (hotspot) hotspot.classList.toggle("is-pulse", done);
    }

    if (reduced) {
      setProgress(1);
      return;
    }

    window.addEventListener("resize", function () {
      painted = false;
      paintHeatFull();
      setProgress(progress.t);
    });

    if (isMobile()) {
      ScrollTrigger.create({
        trigger: root,
        start: "top 80%",
        once: true,
        onEnter: function () {
          gsap.to(progress, {
            t: 1,
            duration: 2.2,
            ease: "power1.inOut",
            onUpdate: function () {
              setProgress(progress.t);
            }
          });
        }
      });
      setProgress(0);
      return;
    }

    var pinTarget = document.querySelector(".hero");
    var offset = headerOffset();
    ScrollTrigger.create({
      trigger: pinTarget,
      start: "top top+=" + offset,
      end: "+=85%",
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onEnter: function () {
        if (window.QD_MOTION_HEADER) window.QD_MOTION_HEADER.setPinned(true);
      },
      onLeave: function () {
        if (window.QD_MOTION_HEADER) window.QD_MOTION_HEADER.setPinned(false);
      },
      onEnterBack: function () {
        if (window.QD_MOTION_HEADER) window.QD_MOTION_HEADER.setPinned(true);
      },
      onLeaveBack: function () {
        if (window.QD_MOTION_HEADER) window.QD_MOTION_HEADER.setPinned(false);
      },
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
    if (el.querySelector("[data-counter]")) return el.querySelector("[data-counter]");
    var text = el.textContent;
    var match = text.match(/(\d+)/);
    if (!match) return null;
    el.innerHTML = text.replace(
      match[1],
      '<span class="proof-bar__count" data-counter data-counter-to="' + match[1] + '">' + match[1] + "</span>"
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
        counter.textContent = "0";
        var obj = { n: 0 };
        ScrollTrigger.create({
          trigger: bar,
          start: "top 85%",
          once: true,
          onEnter: function () {
            gsap.to(obj, {
              n: to,
              duration: 1.2,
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
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: { trigger: bar, start: "top 85%", once: true }
        }
      );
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
    var lastIdx = -1;

    function setStep(index) {
      if (index === lastIdx) return;
      lastIdx = index;
      steps.forEach(function (s, i) {
        s.classList.toggle("is-active", i === index);
      });
      visuals.forEach(function (v, i) {
        v.classList.toggle("is-active", i === index);
      });
    }

    setStep(0);
    if (fill) fill.style.transform = "scaleY(0.08)";

    if (reduced || isMobile() || !pinWrap) {
      steps.forEach(function (s) {
        s.classList.add("is-active");
      });
      visuals.forEach(function (v) {
        v.classList.add("is-active");
      });
      return;
    }

    ScrollTrigger.create({
      trigger: root,
      start: "top top+=" + headerOffset(),
      end: "+=140%",
      pin: pinWrap,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: function (self) {
        var idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
        setStep(idx);
        if (fill) fill.style.transform = "scaleY(" + Math.max(0.08, self.progress) + ")";
      }
    });
  }

  /* ---------- Product tilt ---------- */

  function initProductTilt() {
    if (reduced || isMobile()) return;
    document.querySelectorAll(".product-card").forEach(function (card) {
      var glow = card.querySelector(".product-card__glow");
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        var rx = Math.max(-4, Math.min(4, (0.5 - y) * 8));
        var ry = Math.max(-4, Math.min(4, (x - 0.5) * 8));
        card.style.transform =
          "perspective(800px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
        if (glow) {
          glow.style.setProperty("--gx", x * 100 + "%");
          glow.style.setProperty("--gy", y * 100 + "%");
          glow.classList.add("is-on");
        }
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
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
        var x = (e.clientX - (r.left + r.width / 2)) * 0.15;
        var y = (e.clientY - (r.top + r.height / 2)) * 0.15;
        gsap.to(btn, { x: x, y: y, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      });
      btn.addEventListener("pointerleave", function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: "power2.out" });
      });
    });
  }

  /* ---------- Careers marquee ---------- */

  function initCareersMarquee() {
    var track = document.querySelector("[data-marquee]");
    if (!track || typeof gsap === "undefined" || reduced) return;
    track.innerHTML = track.innerHTML + track.innerHTML;
    gsap.to(track, {
      xPercent: -50,
      duration: 48,
      ease: "none",
      repeat: -1
    });
  }

  /* ---------- Portal ---------- */

  function initPortalMotion() {
    if (typeof gsap === "undefined") return;
    var login = document.querySelector(".login-card");
    if (login) {
      if (reduced) login.classList.add("is-visible");
      else
        gsap.fromTo(
          login,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", delay: 0.05 }
        );
    }

    var cards = document.querySelectorAll(".portal-main .card");
    if (!cards.length) return;
    if (reduced) {
      cards.forEach(function (c) {
        c.classList.add("is-visible");
      });
      return;
    }
    gsap.fromTo(
      cards,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, ease: "power2.out", delay: 0.1 }
    );
  }

  function initDownloadProgress() {
    document.querySelectorAll(".portal-main a[download], .portal-section a[download]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (reduced || a.classList.contains("is-busy")) return;
        e.preventDefault();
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
          tmp.setAttribute("download", "");
          document.body.appendChild(tmp);
          tmp.click();
          tmp.remove();
        }, 650);
      });
    });
  }

  function onLangChange() {
    remaskTargets.forEach(function (el) {
      if (!el || !el.getAttribute("data-i18n")) return;
      applyLineMask(el);
      var rect = el.getBoundingClientRect();
      if (reduced || el.classList.contains("hero__title") || rect.top < window.innerHeight * 0.92) {
        revealMasked(el, 0);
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

    requestAnimationFrame(function () {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
})();
