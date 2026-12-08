"use client";

import { useRef } from "react";
import Image from "next/image";
import { AppLink as Link } from "@/components/ui/AppLink";
import type { IndustryChapter } from "@/content/industries";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import { BrandLight } from "@/components/ui/BrandLight";
import styles from "./IndustryChapters.module.css";

/** One sizes rule for both photographs of a chapter, so wide screens fetch it once. */
const SIZES = "(min-width: 1100px) 34vw, 100vw";

/**
 * One held screen per industry, set in type on the page's own ground under
 * the brand light: the problem, resolving from a blur, with the project built
 * for it credited beneath; a photograph of the place the work happens (the
 * lift lobby, the site, the bay); and the way the work should run, the step
 * in hand lit and named large as the page scrolls through the hold.
 *
 * On wide screens the photograph sits in one frame that stays in the middle
 * of the screen for the whole run, crossfading from industry to industry
 * while the words change around it. Tablets set a plate beside each problem;
 * phones open each chapter with the place at full width.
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
          // Timed from the held screen, which on phones follows the opening plate.
          const stage = ch.querySelector<HTMLElement>("[data-c=stage]")!;
          const problem = ch.querySelector<HTMLElement>("[data-c=problem]")!;
          const top = ch.querySelectorAll<HTMLElement>("[data-c=top]");
          const fills = ch.querySelectorAll<HTMLElement>("[data-c=fill]");
          const steps = ch.querySelectorAll<HTMLElement>("[data-c=step]");
          const after = ch.querySelectorAll<HTMLElement>("[data-c=after]");
          const names = ch.querySelectorAll<HTMLElement>("[data-c=stepName]");
          const bigs = ch.querySelectorAll<HTMLElement>("[data-c=big]");

          // Arrival, as the chapter rises into view: the light comes up, the
          // name settles, the problem resolves, the project shows.
          const arrive = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: stage, start: "top 95%", end: "top 15%", scrub: 0.6 },
          });
          arrive.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 1 }, 0);
          arrive.fromTo(top, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, 0.35);
          resolveWords(arrive, problem, 0.45, 0.06, 0.3);
          // The project built for this industry arrives with the chapter, so it
          // is there from the start rather than waiting for the workflow.
          arrive.fromTo(after, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);

          // The hold: each step lights and its line fills, in order.
          const walk = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              endTrigger: ch,
              end: "bottom bottom",
              scrub: 0.6,
            },
          });
          // The step in hand is lit and a touch larger, its number shown large
          // behind the list; the one before settles back, done but quieter.
          steps.forEach((s, i) => {
            walk
              .fromTo(s, { opacity: 0.3 }, { opacity: 1, duration: 0.25 }, i)
              .fromTo(names[i], { scale: 1 }, { scale: 1.07, duration: 0.25 }, i)
              .fromTo(bigs[i], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 }, i)
              .fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, i);
            if (i > 0)
              walk
                .to(steps[i - 1], { opacity: 0.55, duration: 0.25 }, i)
                .to(names[i - 1], { scale: 1, duration: 0.25 }, i)
                .to(bigs[i - 1], { opacity: 0, y: -24, duration: 0.3 }, i);
          });
        });
      });
      // Tablets and phones: each chapter's own plate rises in, its photograph
      // settling from a slight push-in, then drifting a little through the hold.
      mm.add(`${FULL} and (max-width: 1099px)`, () => {
        gsap.utils.toArray<HTMLElement>("[data-c=chapter]", root.current).forEach((ch) => {
          const stage = ch.querySelector<HTMLElement>("[data-c=stage]")!;
          const plate = ch.querySelector<HTMLElement>("[data-c=plate]")!;
          const photo = ch.querySelector<HTMLElement>("[data-c=photo]")!;
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: stage, start: "top 95%", end: "top 15%", scrub: 0.6 },
            })
            .fromTo(plate, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2)
            .fromTo(photo, { scale: 1.14 }, { scale: 1.04, duration: 0.8 }, 0.2);
        });
      });

      // Wide screens: one frame for the whole run. It rises in with the first
      // industry, then each photograph crossfades into the next as that
      // industry's screen arrives, easing back from a slight push-in.
      mm.add(`${FULL} and (min-width: 1100px)`, () => {
        const el = root.current!;
        const frame = el.querySelector<HTMLElement>("[data-c=frame]")!;
        const photos = gsap.utils.toArray<HTMLElement>("[data-c=framePhoto]", el);
        const stages = gsap.utils.toArray<HTMLElement>("[data-c=stage]", el);
        stages.forEach((stage, i) => {
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: stage, start: "top 75%", end: "top 15%", scrub: 0.6 },
          });
          if (i === 0)
            tl.fromTo(frame, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1 }, 0);
          tl.fromTo(photos[i], { opacity: 0 }, { opacity: 1, duration: 0.7 }, i === 0 ? 0.1 : 0);
          tl.fromTo(photos[i], { scale: 1.12 }, { scale: 1, duration: 1 }, 0);
          if (i > 0) tl.to(photos[i - 1], { opacity: 0, scale: 0.98, duration: 0.7 }, 0.15);
        });
        // ...and leaves with the last industry, before the close arrives.
        const chs = gsap.utils.toArray<HTMLElement>("[data-c=chapter]", el);
        gsap.fromTo(
          frame,
          { opacity: 1 },
          {
            opacity: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: chs[chs.length - 1],
              start: "bottom 95%",
              end: "bottom 55%",
              scrub: 0.6,
            },
          },
        );
      });

      // Phones: the opening plate eases back from a slight push-in as it scrolls past.
      mm.add(`${FULL} and (max-width: 699px)`, () => {
        gsap.utils.toArray<HTMLElement>("[data-c=lead]", root.current).forEach((lead) => {
          gsap.fromTo(
            lead.querySelector("[data-c=leadPhoto]"),
            { scale: 1.12 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: lead, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.run}>
      {/* Wide screens: the frame held in the middle for the whole run. */}
      <div aria-hidden="true" className={styles.frameLayer}>
        <div className={styles.frameGrid}>
          <figure data-c="frame" className={styles.frame}>
            {chapters.map((c) => (
              <Image
                key={c.id}
                data-c="framePhoto"
                src={c.image.src}
                alt=""
                fill
                sizes={SIZES}
                className={styles.framePhoto}
              />
            ))}
          </figure>
        </div>
      </div>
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
          {/* Phones: the place opens the chapter at full width and scrolls past;
                the words are then held on their own, with room to breathe. */}
          <div className={styles.leadWrap}>
            <figure data-c="lead" className={styles.lead}>
              <Image
                data-c="leadPhoto"
                src={c.image.src}
                alt=""
                fill
                sizes="100vw"
                className={styles.photo}
              />
            </figure>
          </div>
          <div data-c="stage" className={styles.stage}>
            <div data-c="back" className={styles.back}>
              {/* The two streams take turns, so consecutive chapters are lit differently. */}
              <BrandLight only={n % 2 ? "bottom" : "top"} still />
            </div>

            <div className={styles.inner}>
              <div className={styles.head}>
                <p data-c="top" className={styles.count}>
                  <span>{String(n + 1).padStart(2, "0")}</span>
                  <span aria-hidden="true" className={styles.of}>
                    {" "}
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
                  <p data-c="after" className={styles.after}>
                    {/* The project built for this industry: a credit, set like the
                          rest of the chapter in type, not a card. */}
                    <span className={styles.pLabel}>{projectLabel}</span>
                    <Link
                      href={c.project.href}
                      className={styles.pLink}
                      aria-label={`${projectLink}: ${c.project.name}`}
                    >
                      <span className={styles.pName}>{c.project.name}</span>
                      <span aria-hidden="true" className={styles.pArrow}>
                        →
                      </span>
                    </Link>
                  </p>
                )}
              </div>

              <figure data-c="plate" className={styles.plate}>
                <Image
                  data-c="photo"
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  sizes={SIZES}
                  className={styles.photo}
                />
              </figure>

              <div className={styles.foot}>
                {/* The step in hand, named large behind the list. */}
                <p aria-hidden="true" className={styles.big}>
                  {c.steps.map(([name], i) => (
                    <span key={name} data-c="big" className={styles.bigN}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  ))}
                </p>
                <ol className={styles.steps} aria-label={`How it runs in ${c.name.toLowerCase()}`}>
                  {c.steps.map(([name, desc], i) => (
                    <li key={name} data-c="step" className={styles.step}>
                      <span aria-hidden="true" className={styles.track}>
                        <span data-c="fill" className={styles.fill} />
                      </span>
                      <span className={styles.stepN} aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.stepName}>
                        <span data-c="stepName" className={styles.stepNameText}>
                          {name}
                        </span>
                      </span>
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
