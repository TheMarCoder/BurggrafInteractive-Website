// Setzt den Scroll-Fortschritt des Hero-Bereichs als CSS-Variable --p (0 = oben, 1 = Hero verlassen)
// und lässt auf der Startseite das große Logo in den Header wandern.
(() => {
  const root = document.documentElement;
  const brand = document.querySelector(".brand");
  const hero = document.querySelector(".hero");
  // --p nur an den Elementen setzen, die es nutzen – an :root gesetzt, müsste der Browser
  // bei jedem Scroll-Frame die Styles der ganzen Seite neu berechnen
  const targets = document.querySelectorAll(".site-header, .scroll-hint, .game-hero__logo");

  const LOGO_RATIO = 1672 / 941;
  const HEADER_H = 72;
  const HEADER_LOGO_H = 56;

  // Auf Mobilgeräten wandert das Logo nicht mit: es scrollt normal mit dem Hero weg
  // und steht ab einem Punkt fest im Header (gleiche Abfrage wie in site.css)
  const touch = window.matchMedia("(hover: none), (pointer: coarse)");

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

  let queued = false;
  let lastTransform = "";
  let vw, vh, bigW, x0, y0, x1, y1, scale1, dockAt;

  // Maße nur bei echter Größenänderung neu bestimmen. Die Hero-Höhe (100svh) bleibt stabil,
  // wenn mobile Browser beim Scrollen die Adressleiste ein- und ausblenden – window.innerHeight nicht.
  function measure() {
    vw = root.clientWidth;
    vh = hero ? hero.offsetHeight : window.innerHeight;

    if (!brand) return;

    bigW = Math.min(vw * 0.92, vh * 0.72 * LOGO_RATIO);
    const bigH = bigW / LOGO_RATIO;
    const smallW = HEADER_LOGO_H * LOGO_RATIO;

    x0 = (vw - bigW) / 2;
    y0 = (vh - bigH) / 2 - vh * 0.04;
    x1 = (vw - smallW) / 2;
    y1 = (HEADER_H - HEADER_LOGO_H) / 2;
    scale1 = smallW / bigW;
    // erst andocken, wenn das große Logo ganz aus dem Bild gescrollt ist
    dockAt = y0 + bigH;

    brand.style.width = `${bigW}px`;
  }

  function update() {
    queued = false;
    const p = clamp01(window.scrollY / (vh * 0.6));
    const value = p.toFixed(4);
    for (const el of targets) el.style.setProperty("--p", value);

    if (!brand) return;

    let transform;
    if (touch.matches) {
      const docked = window.scrollY >= dockAt;
      brand.classList.toggle("is-docked", docked);
      transform = docked
        ? `translate(${x1}px, ${y1}px) scale(${scale1})`
        : `translate(${x0}px, ${y0}px)`;
    } else {
      brand.classList.remove("is-docked");
      const e = easeInOut(p);
      transform =
        `translate(${x0 + (x1 - x0) * e}px, ${y0 + (y1 - y0) * e}px) scale(${1 + (scale1 - 1) * e})`;
    }

    if (transform === lastTransform) return;
    lastTransform = transform;
    brand.style.transform = transform;
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  let lastW = 0;
  let lastH = 0;

  function onResize() {
    const w = root.clientWidth;
    const h = hero ? hero.offsetHeight : window.innerHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    measure();
    queue();
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", onResize);
  onResize();
  update();
})();
