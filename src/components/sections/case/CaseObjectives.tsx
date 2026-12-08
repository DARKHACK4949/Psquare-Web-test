"use client";

import { useRef } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { caseLabels } from "@/content/case-studies";
import styles from "./CaseStudy.module.css";

/**
 * What the product had to do, as a numbered list (it is a sequence of aims).
 * Each aim lights as it reaches the middle of the screen and its rule draws
 * across, the way the steps light on the industries page.
 */
export function CaseObjectives({ items, label }: { items: string[]; label: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.utils.toArray<HTMLElement>("[data-o=item]", root.current).forEach((li) => {
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: li, start: "top 80%", end: "top 45%", scrub: 0.6 },
          });
          tl.fromTo(li.querySelector("[data-o=rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
            .fromTo(
              li.querySelector("[data-o=text]"),
              { opacity: 0.22 },
              { opacity: 1, duration: 0.6 },
              0.3,
            )
            .fromTo(
              li.querySelector("[data-o=n]"),
              { opacity: 0.22 },
              { opacity: 1, duration: 0.6 },
              0.3,
            );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-screen-label={label}
      data-nav-dark=""
      aria-labelledby="case-objectives"
      className={styles.objectives}
    >
      <div className={styles.sideHead}>
        <span className={styles.label}>{caseLabels.objectives}</span>
        <h2 id="case-objectives" className={styles.h3}>
          {caseLabels.objectivesHeading}
        </h2>
      </div>
      <ol className={styles.oList}>
        {items.map((o, i) => (
          <li key={o} data-o="item">
            <span aria-hidden="true" className={styles.oRule}>
              <span data-o="rule" className={styles.oFill} />
            </span>
            <span data-o="n" className={styles.num}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <p data-o="text">{o}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
