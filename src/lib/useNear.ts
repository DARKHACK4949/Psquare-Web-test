"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True once the element comes within `margin` of the screen, and from then
 * on. Used to hold back what a far-off element would fetch on first paint
 * (a video's poster above all), so a page only loads what is about to show.
 * An element that is never laid out (display: none) never asks for it.
 */
export function useNear(ref: RefObject<Element | null>, margin = "100% 0px", skip = false) {
  const [near, setNear] = useState(skip);
  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
