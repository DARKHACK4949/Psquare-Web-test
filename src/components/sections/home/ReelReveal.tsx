"use client";

import { Play } from "@phosphor-icons/react/dist/ssr";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import type { showreel as ShowreelContent } from "@/content/home/landing";
import { useTheme } from "@/components/ui/ThemeToggle";
import { Showreel, reelBoxFrom, type ReelBox } from "./Showreel";
import styles from "./ReelReveal.module.css";

/** Wide screens with motion get the scroll growth; phones and reduced motion a still card. */
const GROW = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
/** Phones get the lighter cut. */
const PHONE = "(max-width: 899px)";

/**
 * The showreel, right after the hero, as on the old homepage: a rounded 16:9
 * card that grows as it scrolls into view, from about four fifths of the
 * screen to almost all of it (one scale transform, scrubbed with scroll). It
 * loops silently and only while on screen; "Play with sound" in its corner
 * (or a click anywhere on it) opens the cut with music and voice in the
 * player. Phones and reduced motion get the card at its full size.
 *
 * Theme preview, light: the daylight cut of the reel plays instead, on the
 * page's own paper rather than the night.
 */
export function ReelReveal({ reel }: { reel: typeof ShowreelContent }) {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [box, setBox] = useState<ReelBox | null>(null);
  const day = useTheme() === "light";
  const cut = day ? reel.light : reel;

  const open = useCallback(() => {
    if (!card.current) return;
    video.current?.pause();
    setBox(reelBoxFrom(card.current));
  }, []);
  const close = useCallback(() => {
    setBox(null);
    if (!prefersReducedMotion()) video.current?.play().catch(() => {});
  }, []);

  // Play only while the reel is on screen (and never under reduced motion).
  useEffect(() => {
    const v = video.current;
    if (!v || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !document.hidden) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
    // A new cut (the theme switched) is a new <video>: watch that one.
  }, [day]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(GROW, () => {
        // One continuous move, no hold: as the page scrolls on from the hero,
        // the reel rises from below and keeps growing until it sits full width
        // in the middle of the screen. The footage inside settles a touch
        // slower, so the frame reads as a window opening.
        const el = card.current!;
        const film = video.current!;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "center center",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(el, { scale: 0.5 }, { scale: 1, duration: 1, ease: "power1.inOut" }, 0)
          .fromTo(
            el,
            { y: () => window.innerHeight * 0.22 },
            { y: 0, duration: 1, ease: "power2.out" },
            0,
          )
          .fromTo(film, { scale: 1.18 }, { scale: 1, duration: 1 }, 0)
          .fromTo(el, { opacity: 0.4 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, 0);
      });
      // Phones: a gentle rise and fade as the card comes into view.
      mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          card.current,
          { y: 40, opacity: 0.4 },
          {
            y: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card.current,
              start: "top bottom",
              end: "top 60%",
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
    <section
      ref={root}
      data-screen-label="02 Showreel"
      data-noband=""
      data-nav-dark={day ? undefined : "always"}
      data-keep-night={day ? undefined : ""}
      aria-label={reel.eyebrow}
      className={styles.root}
    >
      <div ref={card} className={styles.card}>
        <video
          key={day ? "day" : "night"}
          ref={video}
          muted
          loop
          playsInline
          preload="metadata"
          poster={cut.video.poster}
          aria-label={reel.label}
          className={styles.video}
        >
          <source src={cut.video.phone.webm} type="video/webm" media={PHONE} />
          <source src={cut.video.phone.mp4} type="video/mp4" media={PHONE} />
          <source src={cut.video.webm} type="video/webm" />
          <source src={cut.video.mp4} type="video/mp4" />
        </video>

        {/* The whole card opens the player; the corner button is its visible, focusable handle. */}
        <div aria-hidden="true" className={styles.hit} onClick={open} />
        <div aria-hidden="true" className={styles.shade} />
        <button type="button" onClick={open} className={styles.play}>
          <Play aria-hidden="true" size={14} weight="fill" className={styles.icon} />
          {reel.play}
        </button>
      </div>

      {box && <Showreel box={box} src={cut.sound} poster={cut.video.poster} onClose={close} />}
    </section>
  );
}
