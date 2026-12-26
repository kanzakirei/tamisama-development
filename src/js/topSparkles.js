(() => {
  "use strict";

  const DESKTOP_BREAKPOINT = 955;
  const DESKTOP_SPARKLE_COUNT = 16;
  const MOBILE_SPARKLE_COUNT = 10;

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function applyRandomSparkleStyle(sparkle, isInitial) {
    const isDesktop = window.innerWidth >= DESKTOP_BREAKPOINT;
    const minSize = isDesktop ? 24 : 18;
    const maxSize = isDesktop ? 68 : 48;

    const left = randomBetween(5, 95);
    const top = randomBetween(7, 92);
    const size = randomBetween(minSize, maxSize);
    const duration = randomBetween(2.8, 5.0);
    const delay = isInitial ? randomBetween(0, 2.8) : 0;
    const opacity = randomBetween(0.72, 1);
    const rotate = randomBetween(-22, 22);

    sparkle.style.left = `${left.toFixed(2)}%`;
    sparkle.style.top = `${top.toFixed(2)}%`;
    sparkle.style.setProperty("--sparkle-size", `${size.toFixed(1)}px`);
    sparkle.style.setProperty("--sparkle-duration", `${duration.toFixed(2)}s`);
    sparkle.style.setProperty("--sparkle-delay", `${delay.toFixed(2)}s`);
    sparkle.style.setProperty("--sparkle-opacity", opacity.toFixed(2));
    sparkle.style.setProperty("--sparkle-rotate", `${rotate.toFixed(1)}deg`);
  }

  function setupTopSparkles() {
    const container = document.querySelector("[data-top-sparkles]");
    if (!(container instanceof HTMLElement)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const count = window.innerWidth >= DESKTOP_BREAKPOINT
      ? DESKTOP_SPARKLE_COUNT
      : MOBILE_SPARKLE_COUNT;

    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index += 1) {
      const sparkle = document.createElement("span");
      sparkle.className = "topSparkle is-twinkling";
      applyRandomSparkleStyle(sparkle, true);

      sparkle.addEventListener("animationend", () => {
        sparkle.classList.remove("is-twinkling");
        const pauseMs = randomBetween(120, 750);
        window.setTimeout(() => {
          window.requestAnimationFrame(() => {
            applyRandomSparkleStyle(sparkle, false);
            sparkle.classList.add("is-twinkling");
          });
        }, pauseMs);
      });

      fragment.appendChild(sparkle);
    }

    container.replaceChildren(fragment);
  }

  document.addEventListener("DOMContentLoaded", setupTopSparkles);
})();
