"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";

/**
 * The ending, as on a printed piece: the page is a layer that lifts away at
 * its foot (rounded, see globals.css), and the footer waiting underneath
 * comes up to meet you. While the page's last screen slides off it, the
 * footer's contents rise from a little lower and smaller and out of a
 * shade, arriving full size just as the page has gone. Scrubbed to the
 * scroll, transform and opacity only. Where the footer is taller than the
 * screen (phones), it follows the page and only its contents rise.
 */
export function FooterReveal({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  // The footer is only held under the page when all of it fits on screen;
  // a taller one would have its top hidden, so it just follows the page.
  useEffect(() => {
    const footer = root.current?.closest("footer");
    if (!footer) return;
    const fit = () => {
      if (footer.offsetHeight <= window.innerHeight - 24) footer.dataset.fits = "";
      else delete footer.dataset.fits;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(footer);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${FULL} and (min-width: 900px) and (min-height: 640px)`, () => {
        const el = root.current!;
        const footer = el.closest("footer");
        const main = document.getElementById("main");
        const shade = footer?.querySelector<HTMLElement>("[data-f=shade]");
        if (!footer || !main || footer.offsetHeight > window.innerHeight - 24) return;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: main,
            start: "bottom bottom",
            end: () => `+=${footer.offsetHeight}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(
          el,
          { y: 90, scale: 0.94, transformOrigin: "50% 100%" },
          { y: 0, scale: 1, duration: 1 },
          0,
        );
        if (shade) tl.fromTo(shade, { opacity: 1 }, { opacity: 0, duration: 0.9 }, 0);
      });
      // Phones and short screens: the footer is taller than the screen, so it
      // follows the page; its contents still rise out from behind the page's
      // rounded foot as it scrolls in.
      mm.add(`${FULL} and ((max-width: 899px) or (max-height: 639px))`, () => {
        const el = root.current!;
        const footer = el.closest("footer");
        const shade = footer?.querySelector<HTMLElement>("[data-f=shade]");
        if (!footer) return;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: footer, start: "top bottom", end: "top 30%", scrub: true },
        });
        tl.fromTo(
          el,
          { y: 70, scale: 0.94, transformOrigin: "50% 0%" },
          { y: 0, scale: 1, duration: 1 },
          0,
        );
        if (shade) tl.fromTo(shade, { opacity: 0.9 }, { opacity: 0, duration: 0.8 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
