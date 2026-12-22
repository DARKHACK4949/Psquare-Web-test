"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import type { capabilitiesProcess } from "@/content/capabilities";
import { RiseCurve, riseAt, riseStyles, useRiseRail } from "@/components/ui/RiseCurve";
import styles from "./ProcessSteps.module.css";

/**
 * How a project runs, in the site's step language (the Industries chapters):
 * a number, the step, one line, and the discipline that carries it, which
 * jumps to its card above. A real sequence, so the steps are numbered.
 *
 * One moment of motion: as the row scrolls into place a hairline draws across
 * it, left to right, and each step settles in as the line reaches it
 * (once, transform and opacity only). On phones the steps stack and the
 * line runs down their left edge. Reduced motion: everything simply shows.
 */
export function ProcessSteps({ process }: { process: typeof capabilitiesProcess }) {
  const root = useRef<HTMLElement>(null);
  useRiseRail(root, "[data-p=step]");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const veil = el.querySelector<HTMLElement>("[data-rise=veil]");
        const steps = gsap.utils.toArray<HTMLElement>("[data-p=step]", el);
        // Plays once as the row arrives, so a reader who stops scrolling
        // never sees a step left half-drawn.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el.querySelector("[data-p=row]"),
            start: "top 80%",
            once: true,
          },
        });
        // The curve is uncovered left to right by a veil sliding off it.
        if (veil)
          tl.fromTo(
            veil,
            { xPercent: 0 },
            { xPercent: 100, duration: 1.3, ease: "power2.inOut" },
            0,
          );
        steps.forEach((s, i) => {
          tl.fromTo(
            s,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
            0.1 + i * 0.22,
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
      data-screen-label="04 Process"
      data-noband=""
      data-nav-dark=""
      aria-labelledby="process-title"
      className={styles.section}
    >
      <div className={styles.inner}>
        <h2 id="process-title" className={styles.statement} data-reveal="">
          <span>{process.statement[0]}</span>{" "}
          <span className={styles.dim}>{process.statement[1]}</span>
        </h2>
        <div data-p="row" className={`${styles.rowWrap} ${riseStyles.wrap}`}>
          <RiseCurve count={process.steps.length} />
          <ol className={styles.row}>
            {process.steps.map((s, i) => (
              <li
                key={s.title}
                data-p="step"
                className={`${styles.step} ${riseStyles.step}`}
                style={{ "--f": riseAt(i, process.steps.length) } as CSSProperties}
              >
                <span aria-hidden="true" className={styles.num}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.title}>{s.title}</h3>
                <p className={styles.copy}>{s.copy}</p>
                <a href={`#${s.lead.anchor}`} className={styles.lead}>
                  {s.lead.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
