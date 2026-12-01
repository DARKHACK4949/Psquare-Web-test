"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { LoopVideo } from "@/components/sections/about/LoopVideo";
import type { IndustryChapter } from "@/content/industries";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import styles from "./IndustryChapters.module.css";

/**
 * One held screen per industry. Its film (or its colour) comes up out of the
 * dark, the problem resolves from a blur, and then, as the page scrolls on,
 * the way the work should run fills in step by step along the foot of the
 * screen: the scroll walks the visitor through the workflow we would build.
 */
export function IndustryChapters({
  chapters,
  projectLink,
}: {
  chapters: IndustryChapter[];
  projectLink: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.utils.toArray<HTMLElement>("[data-c=chapter]", root.current).forEach((ch) => {
          const back = ch.querySelector<HTMLElement>("[data-c=back]")!;
          const problem = ch.querySelector<HTMLElement>("[data-c=problem]")!;
          const top = ch.querySelectorAll<HTMLElement>("[data-c=top]");
          const fills = ch.querySelectorAll<HTMLElement>("[data-c=fill]");
          const steps = ch.querySelectorAll<HTMLElement>("[data-c=step]");
          const after = ch.querySelectorAll<HTMLElement>("[data-c=after]");

          // Arrival, as the chapter rises into view: the picture comes up out
          // of the dark, the name settles, the problem resolves.
          const arrive = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: ch, start: "top 70%", end: "top top", scrub: 0.6 },
          });
          arrive.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 1 }, 0);
          arrive.fromTo(top, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, 0.35);
          resolveWords(arrive, problem, 0.45, 0.06, 0.3);

          // The hold: each step lights and its line fills, in order.
          const walk = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: ch, start: "top top", end: "bottom bottom", scrub: 0.6 },
          });
          steps.forEach((s, i) => {
            walk
              .fromTo(s, { opacity: 0.35 }, { opacity: 1, duration: 0.25 }, i)
              .fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, i);
          });
          walk.fromTo(after, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, steps.length - 0.6);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {chapters.map((c, n) => (
        <section
          key={c.id}
          id={c.id}
          data-c="chapter"
          data-noband=""
          data-nav-dark=""
          data-screen-label={`${String(n + 2).padStart(2, "0")} ${c.name}`}
          aria-labelledby={`ind-${c.id}`}
          className={styles.chapter}
        >
          <div className={styles.stage}>
            <div aria-hidden="true" data-c="back" className={styles.back} style={{ background: c.plate }}>
              {c.project ? (
                <LoopVideo src={c.project.video} className={styles.film} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/media/company/hero-light-bottom.webp" alt="" className={styles.glow} />
              )}
              <div className={styles.scrim} />
            </div>

            <div className={styles.inner}>
              <div className={styles.head}>
                <p data-c="top" className={styles.count}>
                  <span>{String(n + 1).padStart(2, "0")}</span>
                  <span aria-hidden="true" className={styles.of}>
                    / {String(chapters.length).padStart(2, "0")}
                  </span>
                </p>
                <h2 id={`ind-${c.id}`} data-c="top" className={styles.name}>
                  {c.name}
                </h2>
                <p data-c="problem" className={styles.problem} aria-label={c.problem.join(" ")}>
                  <span className={styles.problemLine}>
                    <BlurWords text={c.problem[0]} />
                  </span>
                  <span className={styles.problemLine}>
                    <BlurWords text={c.problem[1]} />
                  </span>
                </p>
              </div>

              <div className={styles.foot}>
                <ol className={styles.steps} aria-label={`How it runs in ${c.name.toLowerCase()}`}>
                  {c.steps.map(([name, desc], i) => (
                    <li key={name} data-c="step" className={styles.step}>
                      <span aria-hidden="true" className={styles.track}>
                        <span data-c="fill" className={styles.fill} />
                      </span>
                      <span className={styles.stepN} aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.stepName}>{name}</span>
                      <span className={styles.stepDesc}>{desc}</span>
                    </li>
                  ))}
                </ol>
                {c.project && (
                  <div data-c="after" className={styles.after}>
                    <ButtonLink href={c.project.href} tone="light" size="nav" arrow>
                      {projectLink}
                    </ButtonLink>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
