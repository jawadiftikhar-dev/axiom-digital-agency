/**
 * AXIOM STUDIO - Part 2: Portfolio & Sliders
 * Portfolio drag-scroll & filtering, case study slider, testimonial scroll
 */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ==========================================================================
             05. PORTFOLIO DRAG SCROLL & FILTERING
  ========================================================================== */
  (function () {
    const workScroll = document.getElementById("workScroll");
    if (!workScroll) return;

    const workThumb = document.getElementById("workThumb");
    const workTrack = document.getElementById("workTrack");
    const prevBtn = document.getElementById("workPrev");
    const nextBtn = document.getElementById("workNext");
    const counterEl = document.getElementById("projectCounter");
    const filterBtns = document.querySelectorAll(".work-filter");
    const workItems = document.querySelectorAll(".work-item");

    /* --- Drag to scroll (mouse only; touch scroll is native) --- */
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;
    let didDrag = false;

    workScroll.addEventListener("mousedown", (e) => {
      isDragging = true;
      didDrag = false;
      workScroll.classList.add("dragging");
      startX = e.pageX - workScroll.offsetLeft;
      scrollLeft = workScroll.scrollLeft;
    });

    window.addEventListener("mouseup", () => {
      if (!isDragging) return;
      isDragging = false;
      workScroll.classList.remove("dragging");
    });

    workScroll.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - workScroll.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 5) didDrag = true;
      workScroll.scrollLeft = scrollLeft - walk;
    });

    // A drag should not trigger the card's link.
    workScroll.addEventListener(
      "click",
      (e) => {
        if (didDrag) {
          e.preventDefault();
          e.stopPropagation();
          didDrag = false;
        }
      },
      true
    );

    /* --- Update scrollbar, buttons and counter --- */
    function updateScrollUI() {
      const maxScroll = workScroll.scrollWidth - workScroll.clientWidth;
      const scrollPos = workScroll.scrollLeft;

      if (workTrack && workThumb) {
        const trackWidth = workTrack.clientWidth;
        const visibleRatio = workScroll.clientWidth / workScroll.scrollWidth;
        const thumbWidth = Math.max(40, visibleRatio * trackWidth);
        workThumb.style.width = `${thumbWidth}px`;

        if (maxScroll <= 0) {
          workThumb.style.left = "0px";
        } else {
          const thumbLeft = (scrollPos / maxScroll) * (trackWidth - thumbWidth);
          workThumb.style.left = `${thumbLeft}px`;
        }
      }

      if (prevBtn) prevBtn.disabled = scrollPos <= 0;
      if (nextBtn) nextBtn.disabled = scrollPos >= maxScroll - 1;

      updateVisibleCounter();
    }

    function updateVisibleCounter() {
      if (!counterEl) return;
      const containerLeft = workScroll.getBoundingClientRect().left;
      let closestIndex = 0;
      let minDistance = Infinity;

      const visibleItems = [...workItems].filter((item) => !item.classList.contains("dimmed"));

      if (!visibleItems.length) {
        counterEl.textContent = "—";
        return;
      }

      visibleItems.forEach((item, idx) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(rect.left - containerLeft);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = idx;
        }
      });

      counterEl.textContent =
        `${String(closestIndex + 1).padStart(2, "0")} / ` +
        `${String(visibleItems.length).padStart(2, "0")}`;
    }

    workScroll.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("resize", updateScrollUI, { passive: true });

    /* --- Arrow navigation --- */
    prevBtn?.addEventListener("click", () => {
      const itemWidth = workItems[0]?.offsetWidth || 450;
      workScroll.scrollBy({ left: -itemWidth - 32, behavior: "smooth" });
    });

    nextBtn?.addEventListener("click", () => {
      const itemWidth = workItems[0]?.offsetWidth || 450;
      workScroll.scrollBy({ left: itemWidth + 32, behavior: "smooth" });
    });

    /* --- Filtering --- */
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        const filter = btn.dataset.filter;
        let firstVisible = null;

        workItems.forEach((item) => {
          const matches = filter === "all" || item.dataset.category === filter;
          item.classList.toggle("dimmed", !matches);
          if (matches && !firstVisible) firstVisible = item;
        });

        if (firstVisible) {
          firstVisible.scrollIntoView({
            behavior: prefersReducedMotion.matches ? "auto" : "smooth",
            block: "nearest",
            inline: "start",
          });
        }
        setTimeout(updateScrollUI, 450);
      });
    });

    /* --- Initial UI update once images are settled --- */
    function initWhenReady() {
      const images = Array.from(workScroll.querySelectorAll("img"));
      if (images.length === 0) {
        updateScrollUI();
        return;
      }

      let loadedCount = 0;
      const total = images.length;
      const tryUpdate = () => {
        loadedCount++;
        if (loadedCount >= total) updateScrollUI();
      };

      images.forEach((img) => {
        if (img.complete && img.naturalWidth > 0) {
          tryUpdate();
        } else {
          img.addEventListener("load", tryUpdate, { once: true });
          img.addEventListener("error", tryUpdate, { once: true });
        }
      });

      // Fallback in case an image stalls.
      setTimeout(updateScrollUI, 2500);
    }

    if (document.readyState === "complete") {
      initWhenReady();
    } else {
      window.addEventListener("load", initWhenReady, { once: true });
    }
  })();

  /* ==========================================================================
             06. CASE STUDY SLIDER
  ========================================================================== */
  (function () {
    const caseTrack = document.getElementById("caseTrack");
    if (!caseTrack) return;

    const caseDots = document.querySelectorAll(".case-dot");
    const nextBtn = document.getElementById("caseNext");
    const prevBtn = document.getElementById("casePrev");
    const caseSlider = document.querySelector(".case-slider");
    const slides = caseTrack.querySelectorAll(".case-slide");
    const totalSlides = slides.length || 3;
    let caseIndex = 0;
    let autoplay = null;

    function goToSlide(index) {
      caseIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      caseTrack.style.transform = "translateX(-" + caseIndex * 100 + "%)";
      caseDots.forEach((dot, i) => {
        dot.classList.toggle("active", i === caseIndex);
        if (i === caseIndex) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    }

    nextBtn?.addEventListener("click", () => goToSlide(caseIndex + 1));
    prevBtn?.addEventListener("click", () => goToSlide(caseIndex - 1));

    caseDots.forEach((dot) => {
      dot.addEventListener("click", () => goToSlide(parseInt(dot.dataset.index, 10)));
    });

    function startAutoplay() {
      if (prefersReducedMotion.matches) return;
      stopAutoplay();
      autoplay = setInterval(() => goToSlide(caseIndex + 1), 6000);
    }

    function stopAutoplay() {
      if (autoplay) clearInterval(autoplay);
      autoplay = null;
    }

    if (caseSlider) {
      caseSlider.addEventListener("mouseenter", stopAutoplay);
      caseSlider.addEventListener("mouseleave", startAutoplay);
      caseSlider.addEventListener("focusin", stopAutoplay);
      caseSlider.addEventListener("focusout", startAutoplay);
    }
    document.addEventListener("visibilitychange", () => {
      document.hidden ? stopAutoplay() : startAutoplay();
    });

    startAutoplay();
  })();

  /* ==========================================================================
             07. TESTIMONIAL SCROLL
  ========================================================================== */
  (function () {
    const testTrack = document.getElementById("testTrack");
    if (!testTrack) return;

    document.getElementById("testNext")?.addEventListener("click", () => {
      testTrack.scrollBy({ left: 500, behavior: "smooth" });
    });
    document.getElementById("testPrev")?.addEventListener("click", () => {
      testTrack.scrollBy({ left: -500, behavior: "smooth" });
    });
  })();
})();
