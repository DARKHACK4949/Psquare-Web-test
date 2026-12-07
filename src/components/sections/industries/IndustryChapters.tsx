"use client";

import { useRef } from "react";
import Image from "next/image";
import { AppLink as Link } from "@/components/ui/AppLink";
import type { IndustryChapter } from "@/content/industries";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import styles from "./IndustryChapters.module.css";

/**
 * One held screen per industry. Its photograph (someone at work in that
 * industry, device in hand) comes up out of the dark and drifts slowly, the problem resolves from a blur, and then, as the page scrolls on,
 * the way the work should run fills in step by step along the foot of the
 * screen: the scroll walks the visitor through the workflow we would build.
 */
export function IndustryChapters({
  chapters,
  projectLink,
  projectLabel,
}: {
  chapters: IndustryChapter[];
  projectLink: string;
  projectLabel: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.utils.toArray<HTMLElement>("[data-c=chapter]", root.current).forEach((ch) => {
          const back = ch.querySelector<HTMLElement>("[data-c=back]")!;
          const photo = ch.querySelector<HTMLElement>("[data-c=photo]")!;
          const problem = ch.querySelector<HTMLElement>("[data-c=problem]")!;
          const top = ch.querySelectorAll<HTMLElement>("[data-c=top]");
          const fills = ch.querySelectorAll<HTMLElement>("[data-c=fill]");
          const steps = ch.querySelectorAll<HTMLElement>("[data-c=step]");
          const after = ch.querySelectorAll<HTMLElement>("[data-c=after]");

          // Arrival, as the chapter rises into view: the picture comes up out
          // of the dark, the name settles, the problem resolves, the project shows.
          const arrive = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: ch, start: "top 70%", end: "top top", scrub: 0.6 },
          });
          arrive.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 1 }, 0);
          arrive.fromTo(top, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, 0.35);
          resolveWords(arrive, problem, 0.45, 0.06, 0.3);
          // The project built for this industry arrives with the chapter, so it
          // is there from the start rather than waiting for the workflow.
          arrive.fromTo(after, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);

          // Across the whole chapter the photograph drifts up a touch (a
          // translate only), so the held screen never feels frozen.
          gsap.fromTo(
            photo,
            { yPercent: 3 },
            {
              yPercent: -3,
              ease: "none",
              scrollTrigger: { trigger: ch, start: "top bottom", end: "bottom top", scrub: true },
            },
          );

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
          // Photographs: dark in both themes, like the work films.
          data-nav-dark="always"
          data-keep-night=""
          data-screen-label={`${String(n + 2).padStart(2, "0")} ${c.name}`}
          aria-labelledby={`ind-${c.id}`}
          className={styles.chapter}
        >
          <div className={styles.stage}>
            <div data-c="back" className={styles.back} style={{ background: c.plate }}>
              <picture data-c="photo" className={styles.photo}>
                <source media="(max-width: 899px)" srcSet={c.image.small} />
                {}
                <img src={c.image.src} alt={c.image.alt} loading="lazy" decoding="async" />
              </picture>
              <div aria-hidden="true" className={styles.scrim} />
            </div>

            <div className={styles.inner}>
              <div className={styles.top}>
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
                  {c.project && (
                    <div data-c="after" className={styles.after}>
                      {/* The project built for this industry, as a small preview of it. */}
                      <Link href={c.project.href} className={styles.project}>
                        <span className={styles.pThumb}>
                          <Image
                            src={c.project.video.poster}
                            alt=""
                            fill
                            sizes="168px"
                            className={styles.pImg}
                          />
                        </span>
                        <span className={styles.pText}>
                          <span className={styles.pLabel}>{projectLabel}</span>
                          <span className={styles.pName}>{c.project.name}</span>
                          <span className={styles.pGo}>
                            {projectLink}
                            <span aria-hidden="true">→</span>
                          </span>
                        </span>
                      </Link>
                    </div>
                  )}
                </div>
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
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
