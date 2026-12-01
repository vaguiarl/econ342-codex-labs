(() => {
  "use strict";
  // Hypothetical equal-quality reports; all costs measured in hours.
  document.querySelectorAll("[data-reuse]").forEach((example) => {
    const slider = example.querySelector("input[type=range]");
    const setText = (key, value) => example.querySelectorAll(`[data-${key}]`).forEach((node) => { node.textContent = String(value); });
    const fmt = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);
    const render = () => {
      const q = Math.max(1, Math.min(12, Math.round(Number(slider.value))));
      const manual = 2 * q;
      const reusable = 6 + .5 * q;
      const saved = manual - reusable;
      setText("q", q);
      setText("manual", `${fmt(manual)} h`);
      setText("reusable", `${fmt(reusable)} h`);
      setText("decision", saved === 0 ? "A tie: both approaches take 8 hours." : saved > 0 ? `The reusable workflow saves ${fmt(saved)} hours across ${q} reports.` : `Manual work saves ${fmt(-saved)} hours across ${q} ${q === 1 ? "report" : "reports"}.`);
      slider.setAttribute("aria-valuetext", `${q} ${q === 1 ? "report" : "reports"}; manual ${fmt(manual)} hours; reusable workflow ${fmt(reusable)} hours`);
    };
    slider.addEventListener("input", render);
    render();
  });
})();
