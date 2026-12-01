"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { whatWeDo } from "@/content/home/preview";
import { routesFor } from "@/lib/site";
import type { Region } from "@/lib/region";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import { Glyph } from "./Glyph";
import styles from "./CapabilityBento.module.css";

/**
 * What we do: the five capabilities (as named in the Capabilities menu), each
 * a card of three materials. The brand's moving light carries the name, which
 * resolves out of a blur; a plum-tinted paper panel carries a line drawing and
 * what the capability covers; on the right, the evidence (a real screen of
 * ours, credited) above a night tile with the sentence that sums it up.
 *
 * The cards stack: each holds near the top of the screen (CSS sticky), a
 * little lower than the one before, and the next rises over it while it eases
 * back and dims (scrubbed). As a card arrives, its panels come in one after
 * another and its drawing moves with its meaning. Transform and opacity only.
 */
export function CapabilityBento({
  what,
  region = "global",
}: {
  what: typeof whatWeDo;
  region?: Region;
}) {
  const caps = what.capabilities;
  const work = routesFor(region).work;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const slots = gsap.utils.toArray<HTMLElement>("[data-b=card]", root.current);
        slots.forEach((card, n) => {
          // The stack: while the next card rises to its place, this one eases back and dims.
          const next = slots[n + 1];
          // Stacking is for wide screens; on phones the cards follow one another.
          if (next && window.matchMedia("(min-width: 900px)").matches)
            gsap
              .timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                  trigger: next,
                  start: "top bottom",
                  end: "top top+=140",
                  scrub: true,
                },
              })
              .to(card.querySelector("[data-b=body]"), { scale: 0.94, duration: 1 }, 0)
              .to(card.querySelector("[data-b=dim]"), { opacity: 0.6, duration: 1 }, 0);

          const id = card.dataset.id;
          const panels = card.querySelectorAll<HTMLElement>("[data-b=panel]");
          const shapes = gsap.utils.toArray<SVGElement>("[data-g]", card);
          const tl = gsap.timeline({
            defaults: { ease: "psq" },
            scrollTrigger: {
              trigger: card,
              start: "top 78%",
              toggleActions: "play none none reverse",
            },
          });
          tl.fromTo(
            panels,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 },
            0,
          );
          // The name resolves out of a blur once its panel has arrived.
          const title = card.querySelector<HTMLElement>("[data-b=title]")!;
          gsap.set(title.querySelectorAll("[data-w=sharp]"), { opacity: 0 });
          resolveWords(tl, title, 0.25, 0.1, 0.6);
          const at = 0.35;
          if (id === "strategy")
            tl.fromTo(
              shapes,
              {
                rotation: (i, el) => Number((el as Element).getAttribute("data-from")),
                opacity: 0.3,
              },
              { rotation: 0, opacity: 1, duration: 1.4, stagger: 0.08 },
              at,
            );
          else if (id === "design")
            tl.fromTo(
              shapes,
              {
                x: (i, el) => Number((el as Element).getAttribute("data-dx")) * 1.6,
                y: (i, el) => Number((el as Element).getAttribute("data-dy")) * 1.6,
              },
              { x: 0, y: 0, duration: 1.4 },
              at,
            );
          else if (id === "engineering")
            tl.fromTo(
              shapes.slice().reverse(),
              { y: (i, el) => Number((el as Element).getAttribute("data-dy")), opacity: 0 },
              { y: 0, opacity: 1, duration: 0.9, stagger: 0.12 },
              at,
            );
          else if (id === "ai")
            tl.fromTo(
              shapes.slice().reverse(),
              { scale: 0.2, opacity: 0 },
              { scale: 1, opacity: 1, duration: 1.1, stagger: 0.12 },
              at,
            );
          else
            tl.fromTo(
              shapes,
              { scaleY: 0.1, opacity: 0.4 },
              { scaleY: 1, opacity: 1, duration: 1, stagger: 0.1 },
              at,
            );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-screen-label="05 What we do"
      data-noband=""
      data-nav-dark=""
      aria-label={what.statement}
      className={styles.section}
    >
      <ol className={styles.list}>
        {caps.map((c, i) => (
          <li
            key={c.id}
            id={c.id}
            data-b="card"
            data-id={c.id}
            className={styles.slot}
            style={{ "--i": i } as CSSProperties}
            aria-labelledby={`capb-${c.id}`}
          >
            <div data-b="body" className={styles.card}>
              <div data-b="panel" className={styles.light}>
                <div aria-hidden="true" className={styles.streams}>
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
                <h3
                  id={`capb-${c.id}`}
                  data-b="title"
                  className={styles.name}
                  aria-label={c.name.join(" ").trim()}
                >
                  {c.name.filter(Boolean).map((part) => (
                    <span key={part} className={styles.nameLine}>
                      <BlurWords text={part} />
                    </span>
                  ))}
                </h3>
                <p className={styles.line}>{c.line}</p>
              </div>

              <div data-b="panel" className={styles.paper}>
                <div className={styles.glyph}>
                  <Glyph id={c.id} />
                </div>
                <ul className={styles.covers} aria-label="What it covers">
                  {c.chips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.side}>
                {c.media ? (
                  <figure data-b="panel" className={styles.evidence}>
                    <Image
                      src={c.media.src}
                      alt={c.media.alt}
                      fill
                      sizes="(min-width: 900px) 30vw, 92vw"
                      className={styles.img}
                    />
                  </figure>
                ) : (
                  <div data-b="panel" className={`${styles.evidence} ${styles.violet}`}>
                    <span aria-hidden="true" className={styles.check} />
                    <p>{c.chips.join(", ")}.</p>
                  </div>
                )}
                <div data-b="panel" className={styles.dark}>
                  <span aria-hidden="true" className={styles.check} />
                  <p>{c.text}</p>
                  {c.media ? (
                    <Link href={`${work}/${c.media.anchor}`} className={styles.credit}>
                      <span className={styles.creditLabel}>{what.onScreen}</span>
                      {c.media.product}
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                </div>
              </div>
              <div aria-hidden="true" data-b="dim" className={styles.dim} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
