"use client";

import { useRef } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { Glyph, animateGlyph } from "@/components/sections/home/what-we-do/Glyph";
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
        { }
        <img src={src} alt={alt} fetchPriority="high" decoding="async" />
      </picture>
    </div>
  );
}

const MARKS = ["strategy", "design", "engineering", "ai", "brand"] as const;

/**
 * Capabilities: the five marks from the capability cards, large in the brand
 * light. On arrival they come in one after another, each moving as it does on
 * its card (the squares turn into line, the circles meet, the layers settle,
 * the rings move out, the bars grow); then the set drifts slowly.
 */
export function CapabilityMarks() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const tl = gsap.timeline({ delay: 0.3, defaults: { ease: "psq" } });
        gsap.utils.toArray<HTMLElement>("[data-mark]", root.current).forEach((m, i) => {
          const at = i * 0.28;
          tl.fromTo(m, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 }, at);
          animateGlyph(
            tl,
            m.dataset.mark!,
            gsap.utils.toArray<SVGElement>("[data-g]", m),
            at + 0.1,
          );
        });
        return () => tl.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className={styles.marks}>
      <div aria-hidden="true" className={styles.light}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/company/hero-light-top.webp"
          alt=""
          className={`${styles.stream} ${styles.top}`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/company/hero-light-bottom.webp"
          alt=""
          className={`${styles.stream} ${styles.bottom}`}
        />
      </div>
      <div aria-hidden="true" className={styles.grain} />
      <div aria-hidden="true" className={styles.set}>
        {MARKS.map((id, i) => (
          <div key={id} data-mark={id} className={`${styles.mark} ${styles[`m${i}`]}`}>
            <Glyph id={id} />
          </div>
        ))}
      </div>
    </div>
  );
}
