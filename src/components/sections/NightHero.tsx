"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { onRevealed } from "@/lib/reveal";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import styles from "./NightHero.module.css";

/**
 * The opening of a quieter page (the legal pages, the sitemap) in the night
 * design: the Company hero's light, two streams of the brand gradient
 * drifting under a fine grain, held to most of a screen. The title sits at
 * the bottom left, its second line a step quieter, and resolves out of a
 * blur on arrival; the line and anything passed as children sit at the
 * bottom right and settle in after it.
 */
export function NightHero({
  title,
  lead,
  label = "01 Hero",
  children,
}: {
  title: readonly string[];
  lead: string;
  label?: string;
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const [first, ...rest] = title;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const h = el.querySelector<HTMLElement>("[data-h=title]")!;
        // Paused until the preloader hands the page over.
        const intro = gsap.timeline({ delay: 0.1, paused: true });
        intro.fromTo(
          el.querySelector("[data-h=light]"),
          { opacity: 0 },
          { opacity: 1, duration: 1.8, ease: "psq" },
          0,
        );
        const end = resolveWords(intro, h, 0.3, 0.1, 0.55, "together");
        intro.fromTo(
          el.querySelector("[data-h=side]"),
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.9, ease: "psq" },
          end - 0.45,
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
      data-screen-label={label}
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div aria-hidden="true" data-wash="" data-h="light" className={styles.light}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/company/hero-light-top.webp"
          alt=""
          fetchPriority="high"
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
      <div aria-hidden="true" className={styles.floor} />
      <div className={styles.inner}>
        <h1 data-h="title" className={styles.title} aria-label={title.join(" ")}>
          <BlurWords text={first} />
          {rest.length > 0 && (
            <span className={styles.quiet}>
              {" "}
              <BlurWords text={rest.join(" ")} />
            </span>
          )}
        </h1>
        <div data-h="side" className={styles.side}>
          <p className={styles.lead}>{lead}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
