"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import type { IndustryChapter } from "@/content/industries";
import { gsap, useGSAP, FULL, prefersReducedMotion } from "@/lib/motion";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import styles from "./IndustriesHero.module.css";

/**
 * The opening: the title at the bottom left resolves out of a blur, and an
 * index of the industries sits at the bottom right. Behind them, each
 * industry's own film still (or its colour) comes up in turn, slowly; pointing
 * at a name in the index brings its picture forward.
 */
export function IndustriesHero({
  title,
  lead,
  cta,
  chapters,
}: {
  title: string;
  lead: string;
  cta: { label: string; href: string };
  chapters: IndustryChapter[];
}) {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const held = useRef(false);

  // The pictures take turns, unless someone is pointing at the index.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      if (!held.current) setOn((i) => (i + 1) % chapters.length);
    }, 4200);
    return () => window.clearInterval(t);
  }, [chapters.length]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const h = el.querySelector<HTMLElement>("[data-h=title]")!;
        const intro = gsap.timeline({ delay: 0.15 });
        intro.fromTo(el.querySelector("[data-h=backs]"), { opacity: 0 }, { opacity: 1, duration: 2, ease: "psq" }, 0);
        const end = resolveWords(intro, h, 0.4, 0.1, 0.6);
        intro.fromTo(
          el.querySelectorAll("[data-h=after]"),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "psq" },
          end - 0.5,
        );
        return () => intro.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-screen-label="01 Industries hero"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div aria-hidden="true" data-h="backs" className={styles.backs}>
        {chapters.map((c, i) => (
          <div
            key={c.id}
            className={styles.back}
            data-on={i === on ? "" : undefined}
            style={{ background: c.plate }}
          >
            {c.project ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.project.video.poster} alt="" className={styles.still} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/media/company/hero-light-bottom.webp" alt="" className={styles.glow} />
            )}
          </div>
        ))}
        <div className={styles.scrim} />
        <div className={styles.grain} />
      </div>

      <div className={styles.inner}>
        <h1 data-h="title" className={styles.title} aria-label={title}>
          <BlurWords text={title} />
        </h1>
        <div className={styles.side}>
          <p data-h="after" className={styles.lead}>
            {lead}
          </p>
          <nav data-h="after" aria-label="Industries on this page" className={styles.index}>
            <ul onMouseLeave={() => (held.current = false)}>
              {chapters.map((c, i) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    data-on={i === on ? "" : undefined}
                    onMouseEnter={() => {
                      held.current = true;
                      setOn(i);
                    }}
                    onFocus={() => {
                      held.current = true;
                      setOn(i);
                    }}
                    onBlur={() => (held.current = false)}
                  >
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div data-h="after">
            <ButtonLink href={cta.href} tone="light">
              {cta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
