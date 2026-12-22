"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import type { capabilitiesProcess } from "@/content/capabilities";
import styles from "./ProcessSteps.module.css";

/*
 * The rise the four steps sit on: a slow start, a steep middle where the work
 * speeds up, then a long gentle climb. y is 0 at the top of the curve band
 * and 1 at its foot; the path and every step's height come from this one
 * function, so the beads always land on the line.
 */
const rise = (x: number) => 0.92 - 0.86 / (1 + Math.exp(-(x - 0.42) / 0.09));
const CURVE = Array.from({ length: 101 }, (_, i) => {
  const x = i / 100;
  return `${i ? "L" : "M"}${(x * 1000).toFixed(1)} ${(rise(x) * 100).toFixed(2)}`;
}).join(" ");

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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const line = el.querySelector<HTMLElement>("[data-p=line]");
        const veil = el.querySelector<HTMLElement>("[data-p=veil]");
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
        tl.fromTo(line, { scale: 0 }, { scale: 1, duration: 1.1, ease: "power2.inOut" }, 0);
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
        <div data-p="row" className={styles.rowWrap}>
          <span aria-hidden="true" data-p="line" className={styles.line} />
          <div aria-hidden="true" className={styles.curveBand}>
            <svg className={styles.curve} viewBox="0 0 1000 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="process-fall" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="currentColor" stopOpacity="0.7" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
                {/* Resting: the glow sits under the steep middle. */}
                <linearGradient id="process-span" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0.12" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.42" stopColor="#fff" stopOpacity="1" />
                  <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id="process-rest">
                  <rect width="1000" height="100" fill="url(#process-span)" />
                </mask>
                {/* On hover: the light fills that step's column, from the curve down. */}
                <linearGradient id="process-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="currentColor" stopOpacity="0.24" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0.24" />
                </linearGradient>
                {process.steps.map((s, i) => {
                  const w = 1000 / process.steps.length;
                  return (
                    <clipPath key={s.title} id={`process-col-${i}`}>
                      <rect x={i * w} width={w} height="100" />
                    </clipPath>
                  );
                })}
              </defs>
              <path
                className={`${styles.glow} ${styles.glowRest}`}
                d={`${CURVE} L1000 100 L0 100 Z`}
                fill="url(#process-fall)"
                mask="url(#process-rest)"
              />
              {process.steps.map((s, i) => (
                <path
                  key={s.title}
                  data-g={i}
                  className={`${styles.glow} ${styles.glowStep}`}
                  d={`${CURVE} L1000 100 L0 100 Z`}
                  fill="url(#process-fill)"
                  clipPath={`url(#process-col-${i})`}
                />
              ))}
              <path className={styles.stroke} d={CURVE} vectorEffect="non-scaling-stroke" />
            </svg>
            <span data-p="veil" className={styles.veil} />
          </div>
          <ol className={styles.row}>
            {process.steps.map((s, i) => (
              <li
                key={s.title}
                data-p="step"
                className={styles.step}
                style={{ "--f": rise(i / process.steps.length).toFixed(3) } as CSSProperties}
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
