"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurLetters, focusIn } from "@/components/ui/BlurLetters";
import styles from "./ScrollStatement.module.css";

/**
 * One sentence on night, held mid-screen while the page scrolls past it. Its
 * letters come into focus in reading order as the scroll moves through (the
 * shared focus pull, opacity only). Anything
 * passed as children settles in under the line once it has resolved.
 */
export function ScrollStatement({
  text,
  label,
  keepNight,
  children,
}: {
  text: string;
  label: string;
  /** Stay night in the light theme too, between photographed night sections. */
  keepNight?: boolean;
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const after = el.querySelector<HTMLElement>("[data-w=after]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            // Phones: the words start resolving as the line arrives, so no screen is left empty.
            start: () => (window.innerWidth < 900 ? "top 85%" : "top 40%"),
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        focusIn(tl, el, 0, (words.length - 1) * 0.08, 0.36);
        if (after) {
          tl.fromTo(
            after,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            ">-0.05",
          );
        }
        tl.to({}, { duration: 0.3 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-screen-label={label}
      data-noband=""
      data-nav-dark={keepNight ? "always" : ""}
      data-keep-night={keepNight ? "" : undefined}
      className={styles.section}
    >
      <div className={styles.stick}>
        <h2 className={styles.line} aria-label={text}>
          <BlurLetters text={text} />
        </h2>
        {children && (
          <div data-w="after" className={styles.after}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
