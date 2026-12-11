/**
 * AXIOM STUDIO – Footer & Utilities (Optimized)
 * Smooth scroll, active nav, world clocks, footer parallax, back to top, particle canvas
 */
(function () {
  "use strict";

  // Helper: throttle with requestAnimationFrame
  const throttleRAF = (fn) => {
    let ticking = false;
    return (...args) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          fn(...args);
          ticking = false;
        });
        ticking = true;
      }
    };
  };

  // --- 1. SMOOTH SCROLLING ---
  (function () {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Smooth anchor scroll for in-page links (never hijack the skip link).
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#" || anchor.classList.contains("skip-link")) return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const offset = (document.getElementById("navbar")?.offsetHeight || 0) + 20;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({
            top,
            behavior: prefersReducedMotion.matches ? "auto" : "smooth",
          });
          // Keep keyboard focus in sync with the visual jump.
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
      });
    });
  })();

  // --- 2. WORLD CLOCKS, FOOTER PARALLAX, BACK TO TOP ---
  (function () {
    let clockInterval = null;

    // Unified clock updater
    const updateAllClocks = () => {
      // Data-TZ elements
      document.querySelectorAll("[data-tz]").forEach((el) => {
        const tz = el.dataset.tz;
        try {
          const time = new Date().toLocaleTimeString("en-GB", {
            timeZone: tz,
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          });
          el.textContent = time + " · " + tz.split("/")[1].replace(/_/g, " ");
        } catch {
          el.textContent = "--:--";
        }
      });

      // Footer specific clocks
      const now = new Date();
      const opts = { hour: "2-digit", minute: "2-digit", hour12: false };
      const timeLondon = document.getElementById("timeLondon");
      const timeNY = document.getElementById("timeNY");
      const timeTokyo = document.getElementById("timeTokyo");
      if (timeLondon) timeLondon.textContent = now.toLocaleTimeString("en-GB", { ...opts, timeZone: "Europe/London" });
      if (timeNY) timeNY.textContent = now.toLocaleTimeString("en-GB", { ...opts, timeZone: "America/New_York" });
      if (timeTokyo) timeTokyo.textContent = now.toLocaleTimeString("en-GB", { ...opts, timeZone: "Asia/Tokyo" });
    };

    const startClockInterval = () => {
      if (clockInterval) clearInterval(clockInterval);
      updateAllClocks();
      clockInterval = setInterval(updateAllClocks, 30000);
    };
    const stopClockInterval = () => {
      if (clockInterval) clearInterval(clockInterval);
      clockInterval = null;
    };

    // Set current year
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    startClockInterval();
    document.addEventListener("visibilitychange", () => {
      document.hidden ? stopClockInterval() : startClockInterval();
    });

    // Back to top (throttled scroll listener)
    const backToTop = document.getElementById("backToTop");
    if (backToTop) {
      const toggleVisibility = throttleRAF(() => {
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const fullHeight = document.documentElement.scrollHeight;
        const distanceFromBottom = fullHeight - (scrollY + windowHeight);
        backToTop.classList.toggle("visible", scrollY > 200 && distanceFromBottom > 200);
      });
      window.addEventListener("scroll", toggleVisibility, { passive: true });
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Footer big text parallax (already throttled)
    const bigText = document.querySelector(".footer-big-text");
    if (bigText) {
      const parallaxMove = throttleRAF((e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 16;
        const y = (e.clientY / window.innerHeight - 0.5) * 8;
        bigText.style.transform = `translate(${x}px, ${y}px)`;
      });
      document.addEventListener("mousemove", parallaxMove, { passive: true });
    }
  })();

  // --- 3. FOOTER PARTICLE CANVAS ---
  (function () {
    function initParticleCanvas(canvas) {
      if (!canvas) return;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const TEXT = "◐ AXIOM";
      const PARTICLE_SIZE = 2;
      const REPULSION_RADIUS = 80;
      const RETURN_SPEED = 0.03;
      const SCATTER_STRENGTH = 12;
      const SAMPLE_STEP = 3;

      let particles = [];
      let mouseX = -1000,
        mouseY = -1000;
      let animationId = null;
      let isVisible = false;
      let resizeTimer = null;

      // Calculate font size based on container
      function getFontSize() {
        const containerWidth = canvas.parentElement.clientWidth;
        return Math.min(containerWidth * 0.26, window.innerHeight * 0.35);
      }

      // Resize canvas to match container
      function resizeCanvas() {
        const container = canvas.parentElement;

        const width = container.clientWidth;
        const height = Math.min(300, container.clientHeight); // HARD LIMIT

        canvas.width = width;
        canvas.height = height;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        return height * 0.6; // font size based on height (not width explosion)
      }

      // Create particles from rendered text
      function createParticles() {
        const fontSize = resizeCanvas();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = `italic 700 ${fontSize}px 'Playfair Display', Georgia, serif`;
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(TEXT, canvas.width / 2, canvas.height / 2);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        particles = [];
        for (let y = 0; y < canvas.height; y += SAMPLE_STEP) {
          for (let x = 0; x < canvas.width; x += SAMPLE_STEP) {
            const idx = (y * canvas.width + x) * 4;
            if (imageData[idx + 2] > 100) {
              // red channel threshold
              particles.push({
                baseX: x,
                baseY: y,
                x: x,
                y: y,
                vx: 0,
                vy: 0,
              });
            }
          }
        }
      }

      // Animation loop
      function updateParticles() {
        if (!isVisible || !canvas.isConnected) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();

        const len = particles.length;
        for (let i = 0; i < len; i++) {
          const p = particles[i];
          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const dist = Math.hypot(dx, dy);

          if (dist < REPULSION_RADIUS) {
            const angle = Math.atan2(dy, dx);
            const force = ((REPULSION_RADIUS - dist) / REPULSION_RADIUS) * SCATTER_STRENGTH;
            p.vx += Math.cos(angle) * force;
            p.vy += Math.sin(angle) * force;
          }

          p.vx += (p.baseX - p.x) * RETURN_SPEED;
          p.vy += (p.baseY - p.y) * RETURN_SPEED;
          p.vx *= 0.92;
          p.vy *= 0.92;
          p.x += p.vx;
          p.y += p.vy;

          ctx.moveTo(p.x, p.y);
          ctx.arc(p.x, p.y, PARTICLE_SIZE, 0, Math.PI * 2);
        }

        ctx.fillStyle = "#c8ff00";
        ctx.fill();
        animationId = requestAnimationFrame(updateParticles);
      }

      function startIfNeeded() {
        if (isVisible && !animationId && canvas.isConnected) {
          updateParticles();
        }
      }

      function stopAnimation() {
        if (animationId) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      }

      // Event handlers
      const onMouseMove = (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
      };
      const onMouseLeave = () => {
        mouseX = -1000;
        mouseY = -1000;
      };
      const onTouchMove = (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        mouseX = e.touches[0].clientX - rect.left;
        mouseY = e.touches[0].clientY - rect.top;
      };
      const onTouchEnd = () => {
        mouseX = -1000;
        mouseY = -1000;
      };

      canvas.addEventListener("mousemove", onMouseMove, { passive: true });
      canvas.addEventListener("mouseleave", onMouseLeave);
      canvas.addEventListener("touchmove", onTouchMove, { passive: false });
      canvas.addEventListener("touchend", onTouchEnd);

      // Debounced resize
      const onResize = () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (canvas.isConnected) {
            stopAnimation();
            createParticles();
            startIfNeeded();
          }
        }, 150);
      };
      window.addEventListener("resize", onResize, { passive: true });

      // IntersectionObserver for visibility
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              isVisible = true;
              startIfNeeded();
            } else {
              isVisible = false;
              stopAnimation();
            }
          });
        },
        { rootMargin: "100px" }
      );
      observer.observe(canvas);

      // Pause when tab hidden
      const handleVisibility = () => {
        if (document.hidden) {
          stopAnimation();
        } else {
          startIfNeeded();
        }
      };
      document.addEventListener("visibilitychange", handleVisibility);

      // Initial creation
      createParticles();

      // Cleanup on unload
      window.addEventListener("beforeunload", () => {
        stopAnimation();
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", handleVisibility);
        observer.disconnect();
        canvas.removeEventListener("mousemove", onMouseMove);
        canvas.removeEventListener("mouseleave", onMouseLeave);
        canvas.removeEventListener("touchmove", onTouchMove);
        canvas.removeEventListener("touchend", onTouchEnd);
      });
    }

    // Initialize all footer particle canvases
    document.querySelectorAll(".footerParticleText").forEach((canvas) => initParticleCanvas(canvas));
  })();
})();