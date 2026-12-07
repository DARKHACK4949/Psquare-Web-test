"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./CareersHiring.module.css";

type Step = { t: string; when: string; d: string };

/**
 * How we hire, over an evening sky: the two weeks as a line across the top
 * with a stop for each step, and under each stop a pale pane with what
 * happens there. As the section comes in, the line draws itself from the
 * first stop to the last and the panes rise in turn. Reduced motion: all of
 * it, in place.
 */
export function CareersHiring({
  title,
  lead,
  steps,
  backdrop,
}: {
  title: string;
  lead: string;
  steps: Step[];
  backdrop: string;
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
          const fill = el.querySelector<HTMLElement>("[data-h=fill]")!;
          // The dots never leave the line: they light up in place as the fill
          // reaches them. Only the words and panes beneath them rise.
          const dots = gsap.utils.toArray<HTMLElement>("[data-h=dot]", el);
          const items = gsap.utils.toArray<HTMLElement>("[data-h=step]", el).map((s) =>
            s.querySelectorAll("[data-h=rise]"),
          );
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el.querySelector("[data-h=steps]"),
              start: "top 80%",
              once: true,
            },
          });
          tl.fromTo(
            fill,
            wide ? { scaleX: 0 } : { scaleY: 0 },
            { ...(wide ? { scaleX: 1 } : { scaleY: 1 }), duration: 1.6, ease: "psq" },
            0,
          );
          dots.forEach((d, i) => {
            const at = (i / dots.length) * 0.9;
            tl.fromTo(
              d,
              { opacity: 0, scale: 0.6 },
              { opacity: 1, scale: 1, duration: 0.5, ease: "psq" },
              at,
            ).fromTo(
              items[i],
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.9, ease: "psq", stagger: 0.06 },
              at + 0.05,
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
      data-nav-dark="always"
      data-keep-night=""
      className={styles.section}
    >
      <div aria-hidden="true" className={styles.bg}>
        <Image src={backdrop} alt="" fill sizes="100vw" className={styles.bgImg} />
      </div>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.h2}>{title}</h2>
          <p className={styles.lead}>{lead}</p>
        </div>
        <div data-h="steps" className={styles.track}>
          <span aria-hidden="true" className={styles.rail}>
            <span data-h="fill" className={styles.fill} />
          </span>
          <ol className={styles.steps}>
            {steps.map((s, i) => (
              <li key={s.t} data-h="step" className={styles.step}>
                <span aria-hidden="true" data-h="dot" className={styles.dot} />
                <span data-h="rise" className={styles.when}>{s.when}</span>
                <div data-h="rise" className={styles.pane}>
                  <span className={styles.n}>Step {i + 1}</span>
                  <h3 className={styles.h3}>{s.t}</h3>
                  <p className={styles.p}>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
