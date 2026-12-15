"use client";

import { useEffect, type RefObject } from "react";

/**
 * A row that scrolls sideways fades at an edge only while there is more of it
 * past that edge: `data-edge-l` / `data-edge-r` on the element, and the mask
 * in globals.css (`[data-edge-fade]`) does the rest.
 */
export function useEdgeFade(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      el.toggleAttribute("data-edge-l", max > 1 && el.scrollLeft > 1);
      el.toggleAttribute("data-edge-r", max > 1 && el.scrollLeft < max - 1);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", queue, { passive: true });
    const ro = new ResizeObserver(queue);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", queue);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}
