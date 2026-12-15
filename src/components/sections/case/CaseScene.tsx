"use client";

import { useRef } from "react";
import Image from "next/image";
import type { CaseStudy } from "@/content/case-studies";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./CaseScene.module.css";

/**
 * The product where it is used, place by place: each photograph carries the
 * real screen on its device. Wide screens hold the run full screen and
 * crossfade from one place to the next as the page scrolls, each easing back
 * from a slight push-in while its caption takes over. Phones hold the run the
 * same way and pan across each device. Reduced motion shows each place
 * whole, its caption beneath. Like the work, the run
 * keeps the night in both themes.
 */
export function CaseScene({
  scenes,
  label,
}: {
  scenes: NonNullable<CaseStudy["scenes"]>;
  label: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${FULL} and (min-width: 900px)`, () => {
        const el = root.current!;
        const shots = gsap.utils.toArray<HTMLElement>("[data-s=shot]", el);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        shots.forEach((shot, i) => {
          const pic = shot.querySelector("[data-s=pic]");
          const cap = shot.querySelector("[data-s=cap]");
          if (i > 0) {
            tl.fromTo(shot, { opacity: 0 }, { opacity: 1, duration: 0.35 }, i - 0.35);
            tl.to(
              shots[i - 1].querySelector("[data-s=cap]"),
              { opacity: 0, y: -16, duration: 0.2 },
              i - 0.35,
            );
          }
          tl.fromTo(pic, { scale: 1.1 }, { scale: 1, duration: 1 }, Math.max(0, i - 0.35));
          tl.fromTo(
            cap,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.25 },
            i === 0 ? 0.05 : i - 0.1,
          );
        });
        tl.to({}, { duration: 0.3 });
      });
      /* Phones: the same held run, but an upright screen sees only a slice of
         each photograph, so the camera pans across the device while the place
         is on screen and the whole screen is seen. */
      mm.add(`${FULL} and (max-width: 899px)`, () => {
        const el = root.current!;
        const shots = gsap.utils.toArray<HTMLElement>("[data-s=shot]", el);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        shots.forEach((shot, i) => {
          const pan = shot.querySelector<HTMLElement>("[data-s=pan]")!;
          const cap = shot.querySelector("[data-s=cap]");
          const [a, b] = scenes[i].focus ?? [0.5, 0.5];
          // The view's left edge, in pixels, with its middle at c (0 to 1).
          const at = (c: number) => {
            const w = pan.offsetWidth || 1;
            const v = Math.min(1, el.clientWidth / w);
            const mid = gsap.utils.clamp(v / 2, 1 - v / 2, c);
            return -(mid - v / 2) * w;
          };
          const span = () => {
            const v = Math.min(1, el.clientWidth / (pan.offsetWidth || 1));
            const pad = v * 0.08;
            const c0 = a - pad + v / 2;
            const c1 = b + pad - v / 2;
            return c0 < c1 ? [c0, c1] : [(a + b) / 2, (a + b) / 2];
          };
          const t0 = Math.max(0, i - 0.35);
          if (i > 0) {
            tl.fromTo(shot, { opacity: 0 }, { opacity: 1, duration: 0.35 }, i - 0.35);
            tl.to(
              shots[i - 1].querySelector("[data-s=cap]"),
              { opacity: 0, y: -16, duration: 0.2 },
              i - 0.35,
            );
          }
          tl.fromTo(
            pan,
            { x: () => at(span()[0]) },
            { x: () => at(span()[1]), duration: i === 0 ? 0.95 : 1.3 },
            t0,
          );
          tl.fromTo(
            cap,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.25 },
            i === 0 ? 0.05 : i - 0.1,
          );
        });
        tl.to({}, { duration: 0.3 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-keep-night=""
      data-nav-dark="always"
      data-screen-label={label}
      aria-label={scenes.map((s) => s.place).join(", ")}
      className={styles.scene}
      style={{ "--n": scenes.length } as React.CSSProperties}
    >
      <ol className={styles.stage}>
        {scenes.map((s, i) => (
          <li key={s.src} data-s="shot" className={styles.shot}>
            <div className={styles.frame}>
              <div data-s="pan" className={styles.pan}>
                <Image
                  data-s="pic"
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(min-width: 900px) 100vw, 178vh"
                  quality={90}
                  className={styles.pic}
                />
              </div>
            </div>
            <div data-s="cap" className={styles.cap}>
              <span className={styles.place}>
                <span className={styles.n}>
                  {String(i + 1).padStart(2, "0")}
                  <span className={styles.of}> / {String(scenes.length).padStart(2, "0")}</span>
                </span>
                <span aria-hidden="true" className={styles.sep} />
                {s.place}
              </span>
              <p className={styles.line}>{s.line}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
