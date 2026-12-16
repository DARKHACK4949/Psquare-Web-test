"use client";

import { useRef } from "react";
import Image from "next/image";
import { AppLink as Link } from "@/components/ui/AppLink";
import type { IndustryChapter } from "@/content/industries";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import styles from "./IndustryChapters.module.css";
import { Glyph } from "@/components/ui/Glyph";

/**
 * The industries, told the way Selected work tells the projects: the place
 * the work happens fills the screen behind the words, held there while the
 * page scrolls, and crossfades into the next place as the next industry
 * arrives. The copy sits on the left over a soft frost (the number, the
 * industry, the problem resolving from a blur, the project built for it);
 * on the right, on a pane of glass over the photograph, the way the work
 * should run, the step in hand lit as the page scrolls through the hold.
 * Like the work, the run keeps the night in both themes.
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
        const el = root.current!;
        const layer = el.querySelector<HTMLElement>("[data-c=layer]")!;
        const shots = gsap.utils.toArray<HTMLElement>("[data-c=shot]", el);
        const chs = gsap.utils.toArray<HTMLElement>("[data-c=chapter]", el);

        // The photographs come up with the first industry and leave with the last.
        gsap.fromTo(
          layer,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: { trigger: chs[0], start: "top 80%", end: "top 20%", scrub: 0.6 },
          },
        );
        gsap.fromTo(
          layer,
          { autoAlpha: 1 },
          {
            autoAlpha: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: chs[chs.length - 1],
              start: "bottom 95%",
              end: "bottom 50%",
              scrub: 0.6,
            },
          },
        );

        chs.forEach((ch, i) => {
          const stage = ch.querySelector<HTMLElement>("[data-c=stage]")!;
          const problem = ch.querySelector<HTMLElement>("[data-c=problem]")!;
          const top = ch.querySelectorAll<HTMLElement>("[data-c=top]");
          const after = ch.querySelectorAll<HTMLElement>("[data-c=after]");
          const card = ch.querySelector<HTMLElement>("[data-c=card]")!;
          const steps = ch.querySelectorAll<HTMLElement>("[data-c=step]");
          const names = ch.querySelectorAll<HTMLElement>("[data-c=stepName]");
          const fills = ch.querySelectorAll<HTMLElement>("[data-c=fill]");
          const shot = shots[i];
          const photo = shot.querySelector<HTMLElement>("[data-c=photo]")!;

          // Arrival: this industry's place crossfades in over the last one,
          // easing back from a slight push-in, while the words resolve.
          // force3D off: the small parts (words, card, step lines) redraw in
          // place instead of getting a GPU layer at every start and stop of
          // the scrub, the churn that flashed the stage on phones. The places
          // and photos keep standing layers (see the CSS).
          const arrive = gsap.timeline({
            defaults: { ease: "none", force3D: false },
            scrollTrigger: { trigger: stage, start: "top 85%", end: "top 10%", scrub: 0.6 },
          });
          arrive.fromTo(shot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0);
          arrive.fromTo(photo, { scale: 1.14 }, { scale: 1, duration: 1 }, 0);
          if (i > 0) arrive.to(shots[i - 1], { autoAlpha: 0, duration: 0.5 }, 0.25);
          arrive.fromTo(top, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, 0.3);
          resolveWords(arrive, problem, 0.4, 0.06, 0.3);
          // Only chapters with a project carry the line after the problem.
          if (after.length)
            arrive.fromTo(after, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0.65);
          arrive.fromTo(card, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.4 }, 0.55);

          // The hold: the place drifts slowly closer; the step in hand is lit
          // and a touch larger, the one before settles back, done.
          const walk = gsap.timeline({
            defaults: { ease: "none", force3D: false },
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              endTrigger: ch,
              end: "bottom bottom",
              scrub: 0.6,
            },
          });
          walk.fromTo(shot, { scale: 1 }, { scale: 1.06, duration: steps.length + 0.5 }, 0);
          steps.forEach((s, j) => {
            walk
              .fromTo(s, { opacity: 0.32 }, { opacity: 1, duration: 0.25 }, j)
              .fromTo(names[j], { scale: 1 }, { scale: 1.06, duration: 0.25 }, j)
              .fromTo(fills[j], { scaleX: 0 }, { scaleX: 1, duration: 1 }, j);
            if (j > 0)
              walk
                .to(steps[j - 1], { opacity: 0.6, duration: 0.25 }, j)
                .to(names[j - 1], { scale: 1, duration: 0.25 }, j);
          });
        });
      });

      // Wide screens: the frost down the left slides in with the first
      // industry and back out with the last, as it does for the work.
      mm.add(`${FULL} and (min-width: 1024px)`, () => {
        const el = root.current!;
        const veil = el.querySelector<HTMLElement>("[data-c=veil]")!;
        const chs = gsap.utils.toArray<HTMLElement>("[data-c=chapter]", el);
        gsap.fromTo(
          veil,
          { xPercent: -100 },
          {
            xPercent: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: chs[0], start: "top 85%", end: "top 15%", scrub: true },
          },
        );
        gsap.fromTo(
          veil,
          { xPercent: 0 },
          {
            xPercent: -100,
            ease: "power2.in",
            immediateRender: false,
            scrollTrigger: {
              trigger: chs[chs.length - 1],
              start: "bottom 85%",
              end: "bottom 35%",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} data-keep-night="" className={styles.run}>
      {/* The places, held behind the whole run: one per industry, stacked. */}
      <div aria-hidden="true" className={styles.layerHold}>
        <div data-c="layer" className={styles.layer}>
          {chapters.map((c) => (
            <div key={c.id} data-c="shot" className={styles.shot}>
              <Image
                data-c="photo"
                src={c.image.src}
                alt=""
                fill
                sizes="100vw"
                className={styles.photo}
              />
            </div>
          ))}
          <div className={styles.scrim} />
          <div data-c="veil" className={styles.veil} />
        </div>
      </div>

      {chapters.map((c, n) => (
        <section
          key={c.id}
          id={c.id}
          data-c="chapter"
          data-noband=""
          data-nav-dark="always"
          data-screen-label={`${String(n + 2).padStart(2, "0")} ${c.name}`}
          aria-labelledby={`ind-${c.id}`}
          className={styles.chapter}
        >
          <div data-c="stage" className={styles.stage}>
            {/* Without motion, each chapter carries its own place. */}
            <div className={styles.still}>
              <Image
                src={c.image.src}
                alt={c.image.alt}
                fill
                sizes="100vw"
                className={styles.photo}
              />
              <div className={styles.scrim} />
            </div>

            <div className={styles.inner}>
              <div className={styles.copy}>
                <div className={styles.top}>
                  <div data-c="top" className={styles.meta}>
                    <span className={styles.n}>
                      {String(n + 1).padStart(2, "0")}
                      <span aria-hidden="true" className={styles.of}>
                        {" "}
                        / {String(chapters.length).padStart(2, "0")}
                      </span>
                    </span>
                    <span aria-hidden="true" className={styles.sep} />
                    <h2 className={styles.name} id={`ind-${c.id}`}>
                      {c.name}
                    </h2>
                  </div>
                  <p data-c="problem" className={styles.problem} aria-label={c.problem.join(" ")}>
                    <span className={styles.problemLine}>
                      <BlurWords text={c.problem[0]} />
                    </span>
                    <span className={styles.problemLine}>
                      <BlurWords text={c.problem[1]} />
                    </span>
                  </p>
                </div>
                {c.project && (
                  <p data-c="after" className={styles.after}>
                    <span className={styles.pLabel}>{projectLabel}</span>
                    <Link
                      href={c.project.href}
                      className={styles.pLink}
                      aria-label={`${projectLink}: ${c.project.name}`}
                    >
                      <span className={styles.pName}>{c.project.name}</span>
                      <Glyph className={styles.pArrow} />
                    </Link>
                  </p>
                )}
              </div>

              <div data-c="card" className={styles.card}>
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
