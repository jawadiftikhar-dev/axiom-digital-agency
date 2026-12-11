/**
 * AXIOM STUDIO - Part 1: Core Foundation (Performance Optimized)
 * Preloader, Custom Cursor, Navigation, Scroll Reveals & Counters
 */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ==========================================================================
             01. PRELOADER
  ========================================================================== */
  (function () {
    const preloader = document.getElementById("preloader");
    const preloaderBar = document.getElementById("preloaderBar");
    const preloaderPercent = document.getElementById("preloaderPercent");

    if (!preloader) return;

    // Reduced motion: dismiss instantly, no fake progress animation.
    if (prefersReducedMotion.matches) {
      preloader.classList.add("loaded");
      return;
    }

    let loadProgress = 0;
    document.body.style.overflow = "hidden";

    function updatePreloader() {
      loadProgress += Math.random() * 15 + 5;
      if (loadProgress > 100) loadProgress = 100;

      if (preloaderBar) preloaderBar.style.width = loadProgress + "%";
      if (preloaderPercent) preloaderPercent.textContent = Math.floor(loadProgress) + "%";

      if (loadProgress < 100) {
        setTimeout(updatePreloader, 100 + Math.random() * 200);
      } else {
        setTimeout(function () {
          preloader.classList.add("loaded");
          document.body.style.overflow = "";
        }, 400);
      }
    }

    setTimeout(updatePreloader, 200);
  })();

  /* ==========================================================================
             02. CUSTOM CURSOR (delegated hover, idle-aware RAF, no layout writes)
  ========================================================================== */
  (function () {
    const cursor = document.getElementById("customCursor");
    if (!cursor || !finePointer.matches || prefersReducedMotion.matches) {
      if (cursor) cursor.style.display = "none";
      return;
    }

    let cursorX = 0,
      cursorY = 0,
      currentX = 0,
      currentY = 0,
      rafId = null;

    function animateCursor() {
      rafId = null;
      currentX += (cursorX - currentX) * 0.25;
      currentY += (cursorY - currentY) * 0.25;
      cursor.style.setProperty("--cursor-x", currentX + "px");
      cursor.style.setProperty("--cursor-y", currentY + "px");

      // Keep animating only while the cursor is still catching up.
      if (Math.abs(cursorX - currentX) > 0.1 || Math.abs(cursorY - currentY) > 0.1) {
        rafId = requestAnimationFrame(animateCursor);
      }
    }

    document.addEventListener(
      "mousemove",
      function (e) {
        cursorX = e.clientX;
        cursorY = e.clientY;
        if (rafId === null) rafId = requestAnimationFrame(animateCursor);
      },
      { passive: true }
    );

    // --- Delegated hover detection (single listener each) ---
    const HOVER_SELECTOR =
      "a, .special, button, .portfolio-item, .service-card, .client-cell, .faq-item, .filter-btn, .budget-chip, .award-row";

    function isHoverTarget(el) {
      return el && el.closest(HOVER_SELECTOR);
    }

    document.addEventListener("mouseover", function (e) {
      if (isHoverTarget(e.target)) cursor.classList.add("hovering");
    });

    document.addEventListener("mouseout", function (e) {
      if (isHoverTarget(e.target) && !isHoverTarget(e.relatedTarget)) {
        cursor.classList.remove("hovering");
      }
    });

    document.addEventListener("mouseleave", function () {
      cursor.classList.remove("hovering");
    });
  })();

  /* ==========================================================================
             03. NAVIGATION & MOBILE MENU
  ========================================================================== */
  (function () {
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburger");
    const mobileMenu = document.getElementById("mobileMenu");

    if (!navbar || !hamburger || !mobileMenu) return;

    let lastFocused = null;

    window.addEventListener(
      "scroll",
      function () {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
      },
      { passive: true }
    );
    navbar.classList.toggle("scrolled", window.scrollY > 50);

    function setOpen(isOpen) {
      hamburger.classList.toggle("active", isOpen);
      mobileMenu.classList.toggle("active", isOpen);
      hamburger.setAttribute("aria-expanded", String(isOpen));
      hamburger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      document.body.style.overflow = isOpen ? "hidden" : "";

      if (isOpen) {
        lastFocused = document.activeElement;
        // Make the menu focusable immediately, before the fade-in completes.
        mobileMenu.style.visibility = "visible";
        const firstLink = mobileMenu.querySelector("a");
        if (firstLink) firstLink.focus();
      } else {
        mobileMenu.style.visibility = "";
        if (lastFocused) {
          lastFocused.focus();
          lastFocused = null;
        }
      }
    }

    hamburger.addEventListener("click", function () {
      setOpen(hamburger.getAttribute("aria-expanded") !== "true");
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && hamburger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        hamburger.focus();
      }
    });

    // Staggered transition delays (visual only)
    mobileMenu.querySelectorAll("a").forEach(function (link, i) {
      link.style.transitionDelay = 0.05 + i * 0.06 + "s";
    });
  })();

  /* ==========================================================================
             04. SCROLL PROGRESS (shared across every page)
  ========================================================================== */
  (function () {
    const bar = document.getElementById("scrollProgress");
    if (!bar) return;

    let ticking = false;
    function update() {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      bar.style.width = pct + "%";
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update, { passive: true });
    update();
  })();

  /* ==========================================================================
             05. SCROLL REVEALS & ANIMATED COUNTERS (unified observers)
  ========================================================================== */
  (function () {
    // --- Counter animation engine ---
    function animateCounter(el) {
      if (el.dataset.animated) return;
      el.dataset.animated = "1";

      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || "";
      const duration = 2000;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(target * ease);

        el.textContent = current + suffix;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = target + suffix;
        }
      }
      requestAnimationFrame(update);
    }

    // Progressive enhancement: the final value is already in the markup.
    // Only reset to zero when we are going to animate it.
    const counters = document.querySelectorAll("[data-target]");
    if (!prefersReducedMotion.matches) {
      counters.forEach(function (el) {
        el.textContent = "0" + (el.dataset.suffix || "");
      });
    }

    // --- Main reveal observer (for reveal-up, reveal-fade, stagger-children) ---
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");

            // Animate counters inside this section
            entry.target.querySelectorAll("[data-target]").forEach(function (el) {
              animateCounter(el);
            });

            // Fill skill bars
            entry.target.querySelectorAll(".skill-fill").forEach(function (el) {
              el.style.width = el.dataset.width + "%";
            });

            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    document
      .querySelectorAll(".reveal-up, .reveal-fade, .stagger-children")
      .forEach(function (el) {
        revealObserver.observe(el);
      });

    // --- Unified hero counter observer (single observer, threshold 0.5) ---
    const heroCounters = document.querySelectorAll(".hero [data-target]");
    if (heroCounters.length > 0) {
      const heroCounterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              heroCounterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );

      heroCounters.forEach(function (el) {
        heroCounterObserver.observe(el);
      });
    }

    // Elements outside a reveal container still animate when they enter view.
    const standaloneCounters = document.querySelectorAll(
      ".stats-section [data-target], .about-metrics [data-target]"
    );
    standaloneCounters.forEach(function (el) {
      // Handled by their reveal parents when present; otherwise observe directly.
      if (!el.closest(".reveal-up, .reveal-fade, .stagger-children")) {
        const observer = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.4 }
        );
        observer.observe(el);
      }
    });
  })();
})();
