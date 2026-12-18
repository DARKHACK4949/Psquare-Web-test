"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { careersCta } from "@/content/about";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "./BlurText";
import styles from "./CareersClose.module.css";

/**
 * The close: the page ends in the light it opened with. The brand gradient
 * moves slowly again (turned the other way round, so it reads as an answer to
 * the hero), the invitation resolves on the left, the line and the one call to
 * action sit on the right, and the footer follows in the same night.
 */
export function CareersClose({
  href,
  content = careersCta,
  label = "08 Careers",
}: {
  href: string;
  /** The words; the Company page's invitation to join by default. */
  content?: { title: string[]; lead: string; cta: string };
  label?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const title = content.title.join(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const h = el.querySelector<HTMLElement>("[data-k=title]")!;
        gsap.set(h.querySelectorAll("[data-l=s]"), { opacity: 0 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top 75%", end: "top 10%", scrub: 0.6 },
        });
        tl.fromTo(
          el.querySelector("[data-k=light]"),
          { opacity: 0 },
          { opacity: 1, duration: 1 },
          0,
        );
        const end = resolveWords(tl, h, 0.25, 0.07, 0.22);
        tl.fromTo(
          el.querySelector("[data-k=side]"),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.3 },
          end - 0.15,
        );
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
    >
      <div aria-hidden="true" data-wash="" data-k="light" className={styles.light}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/company/hero-light-top.webp"
          alt=""
          className={`${styles.stream} ${styles.top}`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/company/hero-light-bottom.webp"
          alt=""
          className={`${styles.stream} ${styles.bottom}`}
        />
      </div>
      <div aria-hidden="true" className={styles.grain} />
      <div aria-hidden="true" className={styles.fade} />
      <div className={styles.inner}>
        <h2 data-k="title" className={styles.h2} aria-label={title}>
          <BlurWords text={title} />
        </h2>
        <div data-k="side" className={styles.side}>
          <p className={styles.lead}>{content.lead}</p>
          <div>
            <ButtonLink href={href} tone="light">
              {content.cta}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
