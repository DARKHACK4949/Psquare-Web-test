"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import styles from "./RiseSteps.module.css";

/** Ten columns of light, rising left to right (share of the stage's height). */
const BARS = [3, 5, 8, 12, 16, 21, 27, 33, 40, 48];

const WIDE = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
const PHONE = "(max-width: 899px) and (prefers-reduced-motion: no-preference)";

export type RiseStep = { title: string; copy: string; top: string; meta: string };

/**
 * Steps as a rise: columns of plum light climb across the screen, and each
 * step stands on a higher one, joined to it by a thin line. The screen holds
 * while the columns rise with the scroll and the steps connect in turn. On
 * phones the cards dock as a deck instead, each just under the one before,
 * so every step stays readable on one screen with the rise behind them.
 */
export function RiseSteps({
  title,
  lead,
  steps,
  on,
  label,
  cardWidth,
}: {
  title: string;
  lead: string;
  steps: RiseStep[];
  /** The column each step stands on (1-based), in step order. */
  on: number[];
  label: string;
  /** The cards' width on wide screens, when more steps need narrower cards. */
  cardWidth?: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const parts = () => {
        const el = root.current!;
        return {
          el,
          bars: gsap.utils.toArray<HTMLElement>("[data-s=bar]", el),
          items: gsap.utils.toArray<HTMLElement>("[data-s=step]", el).map((s) => ({
            line: s.querySelector("[data-s=line]"),
            card: s.querySelector("[data-s=card]"),
          })),
        };
      };
      const timeline = (el: HTMLElement) =>
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top 35%", end: "bottom bottom", scrub: 0.6 },
        });

      // Wide: the columns rise left to right and the steps connect in turn, all staying.
      mm.add(WIDE, () => {
        const { el, bars, items } = parts();
        const tl = timeline(el);
        bars.forEach((b, i) => {
          tl.fromTo(b, { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.out" }, i * 0.16);
        });
        items.forEach(({ line, card }, i) => {
          const at = (on[i] - 1) * 0.16 + 0.35;
          tl.fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 0.25 }, at).fromTo(
            card,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
            at + 0.18,
          );
        });
        tl.to({}, { duration: 0.4 });
      });

      // Phones: the cards dock as a deck (CSS sticky). The columns rise behind
      // them, and each card sinks back a little as the next one covers it.
      mm.add(PHONE, () => {
        const { el, bars, items } = parts();
        const list = el.querySelector<HTMLElement>("[data-s=steps]")!;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: list, start: "top 70%", end: "bottom bottom", scrub: 0.6 },
          })
          .fromTo(
            bars,
            { scaleY: 0 },
            { scaleY: 1, duration: 0.6, ease: "power2.out", stagger: 0.12 },
          );
        const steps = gsap.utils.toArray<HTMLElement>("[data-s=step]", el);
        items.forEach(({ card }, i) => {
          const next = steps[i + 1];
          if (!next || !card) return;
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: next,
                start: "top 90%",
                end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .to(card, { scale: 0.95 }, 0)
            .to(card.querySelector("[data-s=shade]"), { opacity: 0.4 }, 0);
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
      data-noband=""
      data-nav-dark=""
      className={styles.section}
      style={{ "--n": steps.length, ...(cardWidth && { "--card-w": cardWidth }) } as CSSProperties}
    >
      <div className={styles.stick}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <h2 className={styles.h2}>{title}</h2>
            <p className={styles.lead}>{lead}</p>
          </div>

          <div className={styles.stage}>
            <div aria-hidden="true" className={styles.bars}>
              {BARS.map((h, i) => (
                <span key={i} className={styles.col} style={{ "--h": `${h}%` } as CSSProperties}>
                  <span data-s="bar" className={styles.bar} />
                </span>
              ))}
            </div>
            <ol data-s="steps" className={styles.steps}>
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  data-s="step"
                  className={styles.step}
                  style={
                    {
                      "--x": `${((on[i] - 1) / BARS.length) * 100}%`,
                      "--xv": `${((on[i] - 1) / BARS.length) * 100}vw`,
                      "--h": `${BARS[on[i] - 1]}%`,
                      "--i": i,
                    } as CSSProperties
                  }
                >
                  <span aria-hidden="true" data-s="line" className={styles.line} />
                  <div data-s="card" className={styles.card}>
                    <p className={styles.top}>
                      <span>{s.top}</span>
                      <span className={styles.meta}>{s.meta}</span>
                    </p>
                    <h3 className={styles.h3}>{s.title}</h3>
                    <p className={styles.copy}>{s.copy}</p>
                    <span aria-hidden="true" data-s="shade" className={styles.shade} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
