"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { Words } from "@/components/ui/Words";
import type { VideoSrc } from "@/content/about";
import styles from "./WorkHero.module.css";

/** Phones and narrow tablets play the upright cut of the film. */
const PHONE_FILM = "(max-width: 899px)";

/**
 * An index page (Work, Capabilities) opens on its own backdrop filling the
 * screen (a film, or what the page is about), the page's one word set very
 * large at the bottom left and a single line beside it.
 *
 * As the page scrolls, the backdrop holds still (CSS sticky) while the title
 * and line travel up and out over it; then the backdrop fades to night just
 * as the next section arrives (opacity, scrubbed).
 */
export function WorkHero({
  hero,
  backdrop,
  label = "01 Work hero",
  photo = false,
  night = false,
}: {
  hero: {
    title: string;
    lead: string;
    film?: VideoSrc & { phone?: { webm: string; mp4: string } };
  };
  /** Shown instead of a film: what the page is about. */
  backdrop?: ReactNode;
  label?: string;
  /** The backdrop is a dark photograph that stays dark in the light theme, so the nav keeps night colours over it. */
  photo?: boolean;
  /**
   * The film is shot on night: keep the night palette in the light theme too,
   * so the footage sits on its own dark ground, never paper over dark.
   */
  night?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        // As the words start to rise the backdrop dims, so they read over
        // the brightest screens; once they are leaving it fades to night.
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          })
          .to(root.current!.querySelector("[data-hero=film]"), { opacity: 0.45, duration: 0.6 })
          .to(root.current!.querySelector("[data-hero=film]"), { opacity: 0, duration: 0.4 });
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
      data-nav-dark={photo || night ? "always" : ""}
      data-keep-night={night ? "" : undefined}
      className={styles.hero}
    >
      <div aria-hidden={backdrop ? undefined : true} data-hero="film" className={styles.film}>
        {backdrop ??
          (hero.film ? (
            <LoopVideo src={hero.film} className={styles.video} phoneQuery={PHONE_FILM} eager />
          ) : null)}
      </div>
      <div className={styles.inner}>
        <h1 className={styles.title} data-split="" aria-label={hero.title}>
          <Words text={hero.title} />
        </h1>
        <p className={styles.lead} data-reveal="">
          {hero.lead}
        </p>
      </div>
    </section>
  );
}
