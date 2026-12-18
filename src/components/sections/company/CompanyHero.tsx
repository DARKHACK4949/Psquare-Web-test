"use client";

import { useRef, type ReactNode } from "react";
import { TextLink } from "@/components/ui/Button";
import { aboutHero } from "@/content/about";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { onRevealed } from "@/lib/reveal";
import { BlurWords, dissolveWords, resolveWords } from "./BlurText";
import styles from "./CompanyHero.module.css";

/**
 * The opening: the brand gradient, moving. Two streams of light (violet from
 * the top right, magenta from the bottom left) drift slowly against each
 * other across the night, under a fine grain. Laid out like the landing
 * hero: the title at the bottom left, the lead and link at the bottom right. "PSQUARE is not a
 * company." resolves out of a blur on arrival; as the page scrolls, those
 * words melt away and "It’s a mindset." resolves in their place. The lead
 * and the link stay beside it throughout.
 */
export function CompanyHero({
  title = aboutHero.title as [string, string],
  lead = aboutHero.lead,
  label = "01 Company hero",
  children,
}: {
  /** Two lines: the first resolves on arrival, the second replaces it on scroll. */
  title?: [string, string];
  lead?: string;
  label?: string;
  /** Under the lead, instead of the Company page's link. */
  children?: ReactNode;
} = {}) {
  const root = useRef<HTMLElement>(null);
  const [a, b] = title;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const lineA = el.querySelector<HTMLElement>("[data-h=a]")!;
        const lineB = el.querySelector<HTMLElement>("[data-h=b]")!;
        const after = el.querySelectorAll<HTMLElement>("[data-h=after]");
        const light = el.querySelector<HTMLElement>("[data-h=light]")!;

        // Arrival: the light rises out of the dark, the first line resolves, the lead settles in.
        // Paused until the preloader hands the page over.
        const intro = gsap.timeline({ delay: 0.15, paused: true });
        gsap.set(lineA.querySelectorAll("[data-l=s]"), { opacity: 0 });
        intro.fromTo(light, { opacity: 0 }, { opacity: 1, duration: 2.2, ease: "psq" }, 0);
        const end = resolveWords(intro, lineA, 0.5, 0.11, 0.6, "together");
        intro.fromTo(
          after,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "psq" },
          end - 0.4,
        );

        // Scroll: line one melts, then line two resolves. The light is never scaled:
        // resizing a layer this large makes the browser redraw it, which flashes.
        // Both timelines move line one's words, so the moment the page scrolls
        // the arrival jumps to its end and the scroll alone drives them: two
        // animations on the same words left both lines (or a blur) on screen.
        // The arrival hands over for good: it finishes and is killed, and the
        // scroll timeline is drawn again from its start to where it stands, so
        // its words show exactly what the scroll says, never what the arrival
        // left behind (a reload part-way down, or a scroll during the arrival,
        // otherwise left both lines on screen, then none).
        let settled = false;
        const settle = () => {
          if (settled) return;
          settled = true;
          intro.progress(1).kill();
          const p = tl.progress();
          tl.progress(0, true).progress(p, true);
        };
        gsap.set(lineB.querySelectorAll("[data-l=s]"), { opacity: 0 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            onUpdate: (st) => {
              if (st.progress > 0) settle();
            },
          },
        });
        tl.to({}, { duration: 0.12 });
        const t1 = dissolveWords(tl, lineA, 0.12, 0.06, 0.2);
        // Line two starts only once line one has fully gone: they share one place.
        resolveWords(tl, lineB, t1, 0.08, 0.22);
        tl.to({}, { duration: 0.35 });
        if ((tl.scrollTrigger?.progress ?? 0) > 0 || window.scrollY > 0) settle();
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
      <div className={styles.stage}>
        <div aria-hidden="true" data-wash="" data-h="light" className={styles.light}>
          {/* Two pre-blurred streams of light (rendered from the brand gradient), drifting apart and back. */}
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
        <div aria-hidden="true" className={styles.floor} />

        <div className={styles.inner}>
          <h1 className={styles.title} aria-label={`${a} ${b}`}>
            <span data-h="a" className={styles.lineA}>
              <BlurWords text={a} />
            </span>
            <span data-h="b" className={styles.lineB}>
              <BlurWords text={b} />
            </span>
          </h1>
          <div data-h="after" className={styles.side}>
            <p className={styles.lead}>{lead}</p>
            <div>
              {children ?? (
                <TextLink href={aboutHero.link.href} className={styles.link}>
                  {aboutHero.link.label}
                </TextLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
