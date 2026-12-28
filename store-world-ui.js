/* Accessible boutique controls work even if WebGL or the Three.js CDN is unavailable. */
(() => {
  "use strict";
  const root = document.getElementById("storeWorld");
  if (!root) return;

  const enter = document.getElementById("enterStore");
  const interior = document.getElementById("storeInteriorUI");
  const skip = document.getElementById("storeSkip");
  const exit = document.getElementById("storeExit");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy = false;
  let inside = false;

  window.setTimeout(() => {
    if (!root.classList.contains("store-webgl-ready")) root.classList.add("store-fallback");
  }, 4500);

  const skipIntro = () => {
    root.hidden = true;
    document.getElementById("mainContent")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start"
    });
  };

  enter?.addEventListener("click", () => {
    if (busy || inside) return;
    busy = true;
    enter.disabled = true;
    root.dataset.enterRequested = "true";
    root.classList.add("is-entering");
    root.setAttribute("aria-busy", "true");
    root.dispatchEvent(new CustomEvent("store:enter"));

    window.setTimeout(() => {
      inside = true;
      busy = false;
      enter.disabled = false;
      root.removeAttribute("aria-busy");
      root.classList.remove("is-entering");
      root.classList.add("is-inside");
      interior.hidden = false;
      interior.querySelector("a")?.focus({ preventScroll: true });
    }, reducedMotion ? 0 : 2900);
  });

  skip?.addEventListener("click", skipIntro);
  exit?.addEventListener("click", skipIntro);
  root.querySelectorAll(".store-rooms a").forEach(link => {
    link.addEventListener("click", () => { root.hidden = true; });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !root.hidden) skipIntro();
  });

  // Maps are a third-party network request. Keep the page light until a visitor asks for it.
  const mapButton = document.getElementById("loadBoutiqueMap");
  const mapFrame = document.querySelector(".footer-map-frame iframe");
  mapButton?.addEventListener("click", () => {
    if (!mapFrame) return;
    const mapUrl = mapFrame.dataset.src;
    if (!mapUrl) return;
    mapFrame.src = mapUrl;
    mapButton.hidden = true;
    mapFrame.focus?.({ preventScroll: true });
  });
})();
