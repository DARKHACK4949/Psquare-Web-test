"use client";

import { useRef } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./HeroBackdrops.module.css";

/**
 * Work: our products together in the studio, real screens on every device.
 * It rises out of the dark on arrival and then drifts very slowly
 * (a translate only, so the large picture is never redrawn).
 */
export function WorkShelf({ src, small, alt }: { src: string; small: string; alt: string }) {
  return (
    <div className={styles.shelf}>
      <picture className={styles.shelfPic}>
        <source media="(max-width: 899px)" srcSet={small} />
        {}
        <img src={src} alt={alt} fetchPriority="high" decoding="async" />
      </picture>
    </div>
  );
}

const MARKS = ["strategy", "design", "engineering", "ai", "brand"] as const;

/**
 * Capabilities: the five capability marks as glass sculptures in the brand's
 * violet light (the squares, the three rings, the stacked layers, the rings
 * rising from one point, the rising bars). One at a time, each comes up out
 * of the dark while it drifts a little, holds, and gives way to the next.
 * Their black studio blends into the night (lighten), so no edge shows.
 * Reduced motion: the first, still.
 */
export function CapabilityMarks() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const shots = gsap.utils.toArray<HTMLElement>("[data-mark]", root.current);
        const hold = 3.6;
        const tl = gsap.timeline({ delay: 0.3, repeat: -1 });
        shots.forEach((m, i) => {
          const at = i * hold;
          tl.fromTo(
            m,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 1.4, ease: "psq" },
            at,
          )
            .to(m, { y: -12, duration: hold, ease: "none" }, at)
            .to(m, { autoAlpha: 0, duration: 1.2, ease: "power1.inOut" }, at + hold - 0.4);
        });
        return () => tl.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className={styles.marks}>
      {MARKS.map((id, i) => (
        <picture
          key={id}
          data-mark={id}
          className={styles.shot}
          data-first={i === 0 ? "" : undefined}
        >
          <source media="(max-width: 899px)" srcSet={`/media/capabilities/glass/${id}-m2.webp`} />
          {}
          <img
            src={`/media/capabilities/glass/${id}.webp`}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : undefined}
            decoding="async"
          />
        </picture>
      ))}
      <div aria-hidden="true" className={styles.grain} />
    </div>
  );
}
