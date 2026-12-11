/**
 * AXIOM STUDIO - Work index
 * Category filtering for the full portfolio grid, with a live result count.
 */
(function () {
  "use strict";

  const grid = document.getElementById("workGrid");
  if (!grid) return;

  const filters = document.querySelectorAll("[data-work-filter]");
  const items = Array.from(grid.querySelectorAll("[data-category]"));
  const countEl = document.getElementById("workCount");
  const emptyEl = document.getElementById("workEmpty");

  function applyFilter(filter) {
    let visible = 0;

    items.forEach((item) => {
      const matches = filter === "all" || item.dataset.category === filter;
      item.hidden = !matches;
      if (matches) visible++;
    });

    if (countEl) countEl.textContent = String(visible).padStart(2, "0");
    if (emptyEl) emptyEl.classList.toggle("visible", visible === 0);
  }

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      applyFilter(btn.dataset.workFilter);
    });
  });

  applyFilter("all");
})();
