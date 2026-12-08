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
 * from a slight push-in while its caption takes over. Phones and reduced
 * motion show each place whole, its caption beneath. Like the work, the run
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
              <Image
                data-s="pic"
                src={s.src}
                alt={s.alt}
                fill
                sizes="100vw"
                quality={90}
                className={styles.pic}
              />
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
