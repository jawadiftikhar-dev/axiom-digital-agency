/**
 * AXIOM STUDIO - Part 3: Interactive Components
 * FAQ, budget chips, contact form, parallax, magnetic buttons, tilt,
 * manifesto highlight, sliding indicators
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ==========================================================================
             08. FAQ ACCORDION & BUDGET CHIPS
  ========================================================================== */
  (function () {
    const faqItems = document.querySelectorAll(".faq-item");

    // Give the answers ids and wire up aria-controls once.
    faqItems.forEach((item, index) => {
      const question = item.querySelector(".faq-question");
      const answer = item.querySelector(".faq-answer");
      if (!question || !answer) return;
      if (!answer.id) answer.id = "faq-answer-" + (index + 1);
      question.setAttribute("aria-controls", answer.id);
      question.setAttribute("aria-expanded", String(item.classList.contains("open")));
    });

    document.addEventListener("click", (e) => {
      const question = e.target.closest(".faq-question");
      if (!question) return;
      const item = question.closest(".faq-item");
      const wasOpen = item.classList.contains("open");

      faqItems.forEach((i) => {
        i.classList.remove("open");
        i.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
      });

      if (!wasOpen) {
        item.classList.add("open");
        question.setAttribute("aria-expanded", "true");
      }
    });

    // Budget chips behave as a real radiogroup (roving tabindex + arrow keys).
    const chips = Array.from(document.querySelectorAll(".budget-chip"));
    const budgetInput = document.getElementById("budgetInput");

    function selectChip(chip) {
      chips.forEach((c) => {
        const checked = c === chip;
        c.classList.toggle("active", checked);
        c.setAttribute("aria-checked", String(checked));
        c.setAttribute("tabindex", checked ? "0" : "-1");
      });
      if (budgetInput) budgetInput.value = chip ? chip.dataset.value || "" : "";
    }

    chips.forEach((chip, index) => {
      chip.setAttribute("tabindex", index === 0 ? "0" : "-1");
      chip.addEventListener("click", () => selectChip(chip));
      chip.addEventListener("keydown", (e) => {
        const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
        if (!keys.includes(e.key)) return;
        e.preventDefault();
        let nextIndex = index;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIndex = (index + 1) % chips.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIndex = (index - 1 + chips.length) % chips.length;
        if (e.key === "Home") nextIndex = 0;
        if (e.key === "End") nextIndex = chips.length - 1;
        selectChip(chips[nextIndex]);
        chips[nextIndex].focus();
      });
    });
  })();

  /* ==========================================================================
             09. CONTACT FORM
  ========================================================================== */
  (function () {
    const formEl = document.getElementById("contactForm");
    if (!formEl) return;

    const status = document.getElementById("formStatus");

    function setError(field, message) {
      field.setAttribute("aria-invalid", "true");
      field.classList.add("is-invalid");
      return message;
    }

    function clearError(field) {
      field.removeAttribute("aria-invalid");
      field.classList.remove("is-invalid");
    }

    formEl.querySelectorAll("input, textarea, select").forEach((field) => {
      field.addEventListener("input", () => clearError(field));
      field.addEventListener("change", () => clearError(field));
    });

    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!status) return;

      const name = formEl.querySelector("#c-name");
      const email = formEl.querySelector("#c-email");
      const service = formEl.querySelector("#c-service");
      const message = formEl.querySelector("#c-message");

      const errors = [];
      [name, email, service, message].forEach((f) => f && clearError(f));

      if (!name.value.trim()) errors.push(setError(name, "your name"));
      if (!email.value.trim()) {
        errors.push(setError(email, "your email"));
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        errors.push(setError(email, "a valid email address"));
      }
      if (service && !service.value) errors.push(setError(service, "a service"));
      if (!message.value.trim()) errors.push(setError(message, "a few details about the project"));

      if (errors.length) {
        status.textContent = "Please add " + errors.join(", ") + ".";
        status.style.color = "var(--accent-secondary)";
        formEl.querySelector("[aria-invalid='true']")?.focus();
        return;
      }

      status.textContent = "✓ Thanks — we'll be in touch within one business day.";
      status.style.color = "var(--accent-primary)";
      formEl.reset();
      document.querySelectorAll(".budget-chip").forEach((c) => {
        c.classList.remove("active");
        c.setAttribute("aria-checked", "false");
      });
      const budgetInput = document.getElementById("budgetInput");
      if (budgetInput) budgetInput.value = "";
      setTimeout(() => {
        status.textContent = "";
      }, 6000);
    });
  })();

  /* ==========================================================================
             10. PARALLAX ORBS & SPOTLIGHT
  ========================================================================== */
  (function () {
    if (prefersReducedMotion.matches) return;

    const orbs = document.querySelectorAll(".hero-orb");
    const spotlightBg = document.querySelector(".spotlight-bg");
    const spotlightParent = spotlightBg ? spotlightBg.parentElement : null;
    const orbEls = orbs.length >= 3 ? [orbs[0], orbs[1], orbs[2]] : [];
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY;

      if (y < window.innerHeight * 1.5 && orbEls.length) {
        const offsets = [y * 0.12, y * -0.08, y * 0.05];
        orbEls.forEach((orb, i) => {
          if (orb) orb.style.transform = `translateY(${offsets[i]}px)`;
        });
      }

      if (spotlightBg && spotlightParent) {
        const rect = spotlightParent.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const offset = (rect.top - window.innerHeight) * 0.15;
          spotlightBg.style.transform = `translateY(${offset}px) scale(1.1)`;
        }
      }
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
    update();
  })();

  /* ==========================================================================
             11. MAGNETIC BUTTONS & TILT (single RAF)
  ========================================================================== */
  (function () {
    if (!finePointer.matches || prefersReducedMotion.matches) return;

    const magneticEls = Array.from(
      document.querySelectorAll(".btn-primary, .spotlight-cta, .pricing-cta, .case-arrow, .magneticAffect")
    );
    const tiltCards = Array.from(document.querySelectorAll(".service-card, .press-card"));
    if (!magneticEls.length && !tiltCards.length) return;

    const magneticData = new Map();
    const tiltData = new Map();
    let rafPending = false,
      mouseX = 0,
      mouseY = 0;

    magneticEls.forEach((el) => {
      el.classList.add("magnetic");
      magneticData.set(el, { active: false, x: 0, y: 0 });
    });
    tiltCards.forEach((card) => {
      tiltData.set(card, { active: false, tiltX: 0, tiltY: 0 });
    });

    document.addEventListener(
      "mousemove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateAllTransforms);
        }
      },
      { passive: true }
    );

    magneticEls.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        magneticData.get(el).active = true;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateAllTransforms);
        }
      });
      el.addEventListener("mouseleave", () => {
        magneticData.get(el).active = false;
        el.style.transform = "";
      });
    });

    tiltCards.forEach((card) => {
      card.addEventListener("mouseenter", () => {
        tiltData.get(card).active = true;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateAllTransforms);
        }
      });
      card.addEventListener("mouseleave", () => {
        tiltData.get(card).active = false;
        card.style.transform = "";
      });
    });

    function updateAllTransforms() {
      rafPending = false;
      magneticData.forEach((data, el) => {
        if (data.active) {
          const rect = el.getBoundingClientRect();
          data.x = (mouseX - rect.left - rect.width / 2) * 0.25;
          data.y = (mouseY - rect.top - rect.height / 2) * 0.4;
        }
      });
      tiltData.forEach((data, card) => {
        if (data.active) {
          const rect = card.getBoundingClientRect();
          const xRel = (mouseX - rect.left) / rect.width;
          const yRel = (mouseY - rect.top) / rect.height;
          data.tiltX = (yRel - 0.5) * 6;
          data.tiltY = (0.5 - xRel) * 6;
        }
      });
      magneticData.forEach((data, el) => {
        if (data.active) el.style.transform = `translate(${data.x}px, ${data.y}px)`;
      });
      tiltData.forEach((data, card) => {
        if (data.active) {
          card.style.transform = `perspective(1000px) rotateX(${data.tiltX}deg) rotateY(${data.tiltY}deg) translateY(-4px)`;
        }
      });
    }
  })();

  /* ==========================================================================
             12. MANIFESTO WORD HIGHLIGHT
  ========================================================================== */
  (function () {
    const manifesto = document.querySelector("[data-manifesto]");
    if (!manifesto || manifesto.dataset.split) return;
    manifesto.dataset.split = "1";
    const html = manifesto.innerHTML;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;

    function wrapWords(node) {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else if (part.length) {
            const s = document.createElement("span");
            s.className = "word";
            s.textContent = part;
            frag.appendChild(s);
          }
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        if (node.tagName === "EM") {
          node.classList.add("word", "lit");
        } else {
          Array.from(node.childNodes).forEach(wrapWords);
        }
      }
    }
    Array.from(wrapper.childNodes).forEach(wrapWords);
    manifesto.innerHTML = wrapper.innerHTML;

    const words = document.querySelectorAll("[data-manifesto] .word");

    if (prefersReducedMotion.matches) {
      words.forEach((w) => w.classList.add("lit"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            words.forEach((w, i) => setTimeout(() => w.classList.add("lit"), i * 40));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(manifesto);
  })();

  /* ==========================================================================
             13. SLIDING TAB INDICATORS (principles + industries)
  ========================================================================== */
  (function () {
    // ---------- Principles List (Vertical) ----------
    const principlesList = document.getElementById("principlesList");
    if (principlesList) {
      const rows = principlesList.querySelectorAll(".principle-row");
      const indicator = document.createElement("div");
      indicator.setAttribute("aria-hidden", "true");
      indicator.style.cssText = `
        position: absolute; left: 0; width: 100%;
        background: var(--accent-primary); pointer-events: none; z-index: 1;
        transition: top 0.5s var(--ease-out), height 0.5s var(--ease-out);
        opacity: 0; transform-origin: top;
      `;
      principlesList.appendChild(indicator);

      const update = (row) => {
        const parentRect = principlesList.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        indicator.style.top = rowRect.top - parentRect.top + principlesList.scrollTop + "px";
        indicator.style.height = rowRect.height + "px";
        indicator.style.opacity = "1";
      };

      rows.forEach((row) => {
        row.addEventListener("mouseenter", () => update(row));
        row.addEventListener("mouseleave", () => {
          indicator.style.opacity = "0";
        });
      });
    }

    // ---------- Industries Grid (2D) ----------
    const grid = document.querySelector(".industries-grid");
    if (grid) {
      const cards = document.querySelectorAll(".industry-card");
      if (cards.length > 0) {
        const indicator = document.createElement("div");
        indicator.setAttribute("aria-hidden", "true");
        indicator.style.cssText = `
          position: absolute;
          top: 0; left: 0;
          background: var(--accent-primary);
          pointer-events: none;
          z-index: 1;
          transition: left 0.35s var(--ease-out), top 0.35s var(--ease-out),
                      width 0.35s var(--ease-out), height 0.35s var(--ease-out);
        `;
        indicator.className = "industry-indicator";
        grid.insertBefore(indicator, grid.firstChild);

        let activeCard = cards[0];

        const moveIndicator = (card) => {
          if (!card) return;
          const gridRect = grid.getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          if (gridRect.width === 0) return;
          indicator.style.left = cardRect.left - gridRect.left + "px";
          indicator.style.top = cardRect.top - gridRect.top + "px";
          indicator.style.width = cardRect.width + "px";
          indicator.style.height = cardRect.height + "px";
          cards.forEach((c) => c.classList.remove("active"));
          card.classList.add("active");
          activeCard = card;
        };

        const setInitialIndicator = () => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              moveIndicator(cards[0]);
            });
          });
        };

        if (document.readyState === "complete") {
          setInitialIndicator();
        } else {
          window.addEventListener("load", setInitialIndicator, { once: true });
        }

        cards.forEach((card) => {
          card.addEventListener("mouseenter", () => moveIndicator(card));
        });

        let resizeTimer;
        window.addEventListener(
          "resize",
          () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => moveIndicator(activeCard), 50);
          },
          { passive: true }
        );
      }
    }
  })();
})();
