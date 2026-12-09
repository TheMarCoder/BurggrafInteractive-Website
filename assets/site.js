// Setzt den Scroll-Fortschritt des Hero-Bereichs als CSS-Variable --p (0 = oben, 1 = Hero verlassen)
// und lässt auf der Startseite das große Logo in den Header wandern.
(() => {
  const root = document.documentElement;
  const brand = document.querySelector(".brand");

  const LOGO_RATIO = 1672 / 941;
  const HEADER_H = 72;
  const HEADER_LOGO_H = 56;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

  let queued = false;

  function update() {
    queued = false;
    const vw = root.clientWidth;
    const vh = window.innerHeight;
    const p = clamp01(window.scrollY / (vh * 0.6));
    root.style.setProperty("--p", p.toFixed(4));

    if (!brand) return;

    const e = easeInOut(p);
    const bigW = Math.min(vw * 0.92, vh * 0.72 * LOGO_RATIO);
    const bigH = bigW / LOGO_RATIO;
    const smallW = HEADER_LOGO_H * LOGO_RATIO;

    const x0 = (vw - bigW) / 2;
    const y0 = (vh - bigH) / 2 - vh * 0.04;
    const x1 = (vw - smallW) / 2;
    const y1 = (HEADER_H - HEADER_LOGO_H) / 2;

    const w = bigW + (smallW - bigW) * e;
    brand.style.width = `${bigW}px`;
    brand.style.transform =
      `translate(${x0 + (x1 - x0) * e}px, ${y0 + (y1 - y0) * e}px) scale(${w / bigW})`;
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
})();
