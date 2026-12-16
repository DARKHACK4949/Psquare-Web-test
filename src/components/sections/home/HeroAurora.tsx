"use client";

import { useRef, type CSSProperties } from "react";
import type { HomeContent } from "@/content/home";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./HeroAurora.module.css";

/**
 * Dark hero over the brand light (the same drifting gradient and grain as
 * the inner heroes; daylight wash in light theme). Headline
 * bottom-left, line and actions bottom-right. The headline resolves from blur
 * word by word on load.
 */
export function HeroAurora({ hero, lead }: { hero: HomeContent["hero"]; lead: string }) {
  const { scrollTo } = useSmoothScroll();
  const root = useRef<HTMLElement>(null);

  // The light breathes and answers. The two streams take turns brightening,
  // slowly, so the hero is alive with no one touching it (phones included).
  // A mouse brings up the light it is nearer: point to the top right and that
  // stream swells; to the bottom left, the other. The whole field leans a
  // little with it, which also moves the daylight wash. Nothing follows the
  // cursor itself. On scroll the light trails behind the words. Never with
  // reduced motion.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const lean = el.querySelector<HTMLElement>("[data-a=lean]")!;
        gsap.to(lean, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        const breath = { duration: 6, yoyo: true, repeat: -1, ease: "sine.inOut" };
        gsap.fromTo(el.querySelector("[data-a=near] img"), { opacity: 1 }, { opacity: 0.55, ...breath });
        gsap.fromTo(el.querySelector("[data-a=far] img"), { opacity: 0.55 }, { opacity: 1, ...breath });
      });
      mm.add(`${FULL} and (hover: hover) and (pointer: fine)`, () => {
        const el = root.current!;
        const near = el.querySelector<HTMLElement>("[data-a=near]")!;
        const far = el.querySelector<HTMLElement>("[data-a=far]")!;
        const field = el.querySelector<HTMLElement>("[data-a=field]")!;
        const to = (t: HTMLElement, p: string) => gsap.quickTo(t, p, { duration: 1.8, ease: "power3" });
        const ns = to(near, "scale");
        const fs = to(far, "scale");
        const no = to(near, "opacity");
        const fo = to(far, "opacity");
        const wx = to(field, "x");
        const wy = to(field, "y");
        const rest = () => {
          [ns, fs, no, fo].forEach((f) => f(1));
          [wx, wy].forEach((f) => f(0));
        };
        // Listened for on the window: the fixed nav sits over the hero's top.
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = el.getBoundingClientRect();
          if (e.clientY < r.top || e.clientY > r.bottom) return rest();
          // -1..1 from the hero's centre.
          const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
          // +1 toward the top right (the violet stream), -1 toward the bottom left.
          const t = (x - y) / 2;
          ns(1 + 0.14 * t);
          fs(1 - 0.14 * t);
          no(0.75 + 0.25 * t);
          fo(0.75 - 0.25 * t);
          wx(x * r.width * 0.025);
          wy(y * r.height * 0.025);
        };
        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", rest);
        return () => {
          window.removeEventListener("pointermove", move);
          document.documentElement.removeEventListener("pointerleave", rest);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  const title = hero.lines.join(" ");
  let i = 0;

  return (
    <section
      ref={root}
      data-screen-label="01 Hero"
      data-noband=""
      data-nav-dark=""
      className={styles.hero}
    >
      <div aria-hidden="true" className={styles.aurora}>
        <div data-a="lean" className={styles.lean}>
          {/* Two pre-blurred streams of the brand gradient drifting against each other, as on Company. */}
          <div data-a="field" data-wash="" className={styles.light}>
            <div data-a="near" className={styles.depth}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/company/hero-light-top.webp"
                alt=""
                fetchPriority="high"
                className={`${styles.stream} ${styles.top}`}
              />
            </div>
            <div data-a="far" className={styles.depth}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/company/hero-light-bottom.webp"
                alt=""
                className={`${styles.stream} ${styles.bottom}`}
              />
            </div>
          </div>
        </div>
        <div className={styles.grain} />
      </div>

      <div className={styles.inner}>
        <h1 className={styles.h1} aria-label={title}>
          {title.split(" ").map((w, j, arr) => (
            // The space sits outside the word box: inside an inline-block it collapses.
            // Each word is a sharp copy over a pre-blurred one; they cross-fade, so the
            // word resolves from blur while only opacity animates.
            <span key={j} aria-hidden="true">
              <span className={styles.word} style={{ "--i": i++ } as CSSProperties}>
                <span className={styles.sharp}>{w}</span>
                <span className={styles.soft}>{w}</span>
              </span>
              {j < arr.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        <div className={styles.side}>
          <p className={styles.lead}>{lead}</p>
          <div className={styles.actions}>
            <ButtonLink href={hero.primary.href} tone="light" data-track="cta_book_demo_click">
              {hero.primary.label}
            </ButtonLink>
            <TextLink
              href={hero.secondary.href}
              className={styles.link}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(hero.secondary.href);
              }}
            >
              {hero.secondary.label}
            </TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
