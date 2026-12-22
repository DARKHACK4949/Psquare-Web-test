"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { RiseCurve, riseAt, riseStyles, useRiseRail } from "@/components/ui/RiseCurve";
import styles from "./CareersHiring.module.css";

type Step = { t: string; when: string; d: string };

/**
 * How we hire: the two weeks as a line with a stop for each step, and under
 * each stop when it happens, what it is and what happens. On wide screens it
 * is the same rising curve as How a project runs (shared RiseCurve); below
 * 1100px the same line runs down the left, filling as it is read.
 * As the section comes in the line draws itself and the steps rise in turn.
 * Reduced motion: all of it, in place.
 */
export function CareersHiring({
  title,
  lead,
  steps,
}: {
  title: string;
  lead: string;
  steps: Step[];
}) {
  const root = useRef<HTMLElement>(null);

  useRiseRail(root, "[data-h=step]");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { wide: `${FULL} and (min-width: 1100px)`, narrow: `${FULL} and (max-width: 1099px)` },
        (ctx) => {
          const wide = ctx.conditions!.wide;
          const el = root.current!;
          const veil = el.querySelector<HTMLElement>("[data-rise=veil]");
          const lis = gsap.utils.toArray<HTMLElement>("[data-h=step]", el);
          const items = lis.map((s) => s.querySelectorAll("[data-h=rise]"));
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el.querySelector("[data-h=steps]"),
              start: "top 80%",
              once: true,
            },
          });
          // On the curve a veil slides off the line, and each step (its bead
          // with it) fades in as the line reaches it; then its words rise.
          if (wide && veil)
            tl.fromTo(
              veil,
              { xPercent: 0 },
              { xPercent: 100, duration: 1.3, ease: "power2.inOut" },
              0,
            );
          lis.forEach((li, i) => {
            const at = (i / Math.max(1, lis.length - 1)) * 1.1;
            if (wide) tl.fromTo(li, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "psq" }, at);
            tl.fromTo(
              items[i],
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.9, ease: "psq", stagger: 0.06 },
              wide ? at + 0.05 : i * 0.12,
            );
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-screen-label="05 Hiring process"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.h2}>{title}</h2>
          <p className={styles.lead}>{lead}</p>
        </div>
        <div data-h="steps" className={`${styles.track} ${riseStyles.wrap}`}>
          <RiseCurve count={steps.length} />
          <ol className={styles.steps}>
            {steps.map((s, i) => (
              <li
                key={s.t}
                data-h="step"
                className={`${styles.step} ${riseStyles.step}`}
                style={{ "--f": riseAt(i, steps.length) } as CSSProperties}
              >
                <span data-h="rise" className={styles.meta}>
                  <span aria-hidden="true" className={styles.n}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.when}>{s.when}</span>
                </span>
                <h3 data-h="rise" className={styles.h3}>
                  {s.t}
                </h3>
                <p data-h="rise" className={styles.p}>
                  {s.d}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
