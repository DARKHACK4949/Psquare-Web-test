"use client";

import { useRef } from "react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import type { IndustryChapter } from "@/content/industries";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { onRevealed } from "@/lib/reveal";
import { BrandLight } from "@/components/ui/BrandLight";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import styles from "./IndustriesHero.module.css";

/**
 * The opening: the title at the bottom left resolves out of a blur, and an
 * index of the industries sits at the bottom right, under the brand light
 * (the same ground as the Company and Careers openings). Each industry in the
 * index carries a small print of its photograph, which brightens as it is
 * pointed at, so the pictures the page is built on show from the first screen.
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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const h = el.querySelector<HTMLElement>("[data-h=title]")!;
        // Paused until the preloader hands the page over.
        const intro = gsap.timeline({ delay: 0.15, paused: true });
        intro.fromTo(
          el.querySelector("[data-h=backs]"),
          { opacity: 0 },
          { opacity: 1, duration: 2, ease: "psq" },
          0,
        );
        const end = resolveWords(intro, h, 0.4, 0.1, 0.6, "together");
        intro.fromTo(
          el.querySelectorAll("[data-h=after]"),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "psq" },
          end - 0.5,
        );
        const off = onRevealed(() => intro.play());
        return () => {
          off();
          intro.kill();
        };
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
        <BrandLight />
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
            <ul>
              {chapters.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`}>
                    <span aria-hidden="true" className={styles.thumb}>
                      <Image src={c.image.src} alt="" width={72} height={90} sizes="36px" />
                    </span>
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
