"use client";

import { useRef } from "react";
import { numbers } from "@/content/about";
import { companyCopy } from "@/content/company";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "./BlurText";
import styles from "./CountStage.module.css";

/**
 * The numbers, said calmly: the title on the left and its line on the right,
 * like every chapter, then the three figures in a row, each under a fine rule
 * with its label. As the row comes into view the rules draw across and the
 * figures count up once.
 */
export function CountStage() {
  const root = useRef<HTMLElement>(null);
  const title = numbers.title.join(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const head = el.querySelector<HTMLElement>("[data-c=head]")!;
        gsap.set(head.querySelectorAll("[data-w=sharp]"), { opacity: 0 });
        const words = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: head, start: "top 85%", end: "top 45%", scrub: 0.6 },
        });
        resolveWords(words, head, 0, 0.05, 0.16);

        const stats = gsap.utils.toArray<HTMLElement>("[data-c=stat]", el);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el.querySelector("[data-c=row]"),
            start: "top 80%",
            once: true,
          },
        });
        stats.forEach((s, i) => {
          const n = s.querySelector<HTMLElement>("[data-c=n]")!;
          const value = Number(s.dataset.value);
          // Count from the lowest figure with as many digits as the final one
          // (100 for 150): the width never changes, so the suffix stays put.
          const from = value >= 10 ? 10 ** (String(Math.round(value)).length - 1) : 0;
          const count = { v: from };
          n.textContent = String(from);
          const at = i * 0.12;
          tl.fromTo(
            s.querySelector("[data-c=rule]"),
            { scaleX: 0 },
            { scaleX: 1, duration: 1.1, ease: "psq" },
            at,
          )
            .fromTo(
              s.querySelectorAll("[data-c=fade]"),
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.9, ease: "psq", stagger: 0.08 },
              at + 0.1,
            )
            .to(
              count,
              {
                v: value,
                duration: 1.6,
                ease: "power3.out",
                onUpdate: () => (n.textContent = String(Math.round(count.v))),
              },
              at + 0.1,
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
      data-screen-label="02 Numbers"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 data-c="head" className={styles.h2} aria-label={title}>
            <BlurWords text={title} />
          </h2>
          <p className={styles.lead}>{companyCopy.numbersLead}</p>
        </div>

        <ul data-c="row" className={styles.stats}>
          {numbers.stats.map((s) => (
            <li key={s.label} data-c="stat" data-value={s.value} className={styles.stat}>
              <span aria-hidden="true" data-c="rule" className={styles.rule} />
              <p data-c="fade" className={styles.figure} aria-label={`${s.value}${s.suffix}`}>
                <span aria-hidden="true">
                  {/* The final figure, unseen, holds the width while the count runs. */}
                  <span className={styles.num}>
                    <span className={styles.ghost}>{s.value}</span>
                    <span data-c="n">{s.value}</span>
                  </span>
                  <span className={styles.suffix}>{s.suffix}</span>
                </span>
              </p>
              <p data-c="fade" className={styles.label}>
                {s.label}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
