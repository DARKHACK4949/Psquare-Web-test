"use client";

import { useRef } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./HiringTrack.module.css";

type Step = { t: string; when: string; d: string };

/**
 * How we hire, as the two weeks it takes: one line with a stop for each step.
 * As the section scrolls through, the line draws itself from the first stop to
 * the last (scaleX, or scaleY on phones), and each stop and its words light
 * as the line reaches them. Reduced motion: all of it, drawn.
 */
export function HiringTrack({
  title,
  lead,
  steps,
}: {
  title: string[];
  lead: string;
  steps: Step[];
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { wide: `${FULL} and (min-width: 900px)`, narrow: `${FULL} and (max-width: 899px)` },
        (ctx) => {
          const wide = ctx.conditions!.wide;
          const el = root.current!;
          const fill = el.querySelector<HTMLElement>("[data-t=fill]")!;
          const stops = gsap.utils.toArray<HTMLElement>("[data-t=step]", el);
          gsap.set(fill, wide ? { scaleX: 0 } : { scaleY: 0 });
          gsap.set(stops, { opacity: 0.3 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el.querySelector("[data-t=track]"),
              start: "top 75%",
              end: "bottom 45%",
              scrub: 0.5,
            },
          });
          tl.to(fill, wide ? { scaleX: 1, duration: 1 } : { scaleY: 1, duration: 1 }, 0);
          stops.forEach((s, i) => {
            tl.to(s, { opacity: 1, duration: 0.12 }, (i / (stops.length - 1)) * 0.92);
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
      data-screen-label="06 Hiring process"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div className={styles.head}>
        <h2 className={styles.h2} aria-label={title.join(" ")}>
          <span>{title[0]}</span> <span className={styles.dim}>{title.slice(1).join(" ")}</span>
        </h2>
        <p className={styles.lead} data-reveal="">
          {lead}
        </p>
      </div>
      <div data-t="track" className={styles.track}>
        <span aria-hidden="true" className={styles.rail} />
        <span aria-hidden="true" data-t="fill" className={styles.fill} />
        <ol className={styles.steps}>
          {steps.map((s) => (
            <li key={s.t} data-t="step" className={styles.step}>
              <span aria-hidden="true" className={styles.dot} />
              <span className={styles.when}>{s.when}</span>
              <h3 className={styles.h3}>{s.t}</h3>
              <p className={styles.p}>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
