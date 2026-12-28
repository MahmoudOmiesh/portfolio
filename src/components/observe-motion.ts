export function observeMotion(element: Element, threshold: number, update: (visible: boolean) => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;

  const intersection = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      visible = !!entry?.isIntersecting && entry.intersectionRatio >= threshold;
      update(visible);
    },
    // Chromium stays silent below the threshold, so 0 reports an element leaving that never reached it.
    { threshold: [0, threshold] },
  );

  const refresh = () => update(visible);
  motion.addEventListener("change", refresh);
  intersection.observe(element);

  return {
    motion,
    disconnect() {
      motion.removeEventListener("change", refresh);
      intersection.disconnect();
    },
  };
}
