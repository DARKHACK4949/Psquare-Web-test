"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { whatWeDo } from "@/content/home/preview";
import { routesFor } from "@/lib/site";
import type { Region } from "@/lib/region";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { Glyph } from "./Glyph";
import styles from "./CapabilityBento.module.css";

/**
 * What we do, option B: each capability as one card of three materials. The
 * brand light carries the name; a paper panel carries its line drawing and
 * what it covers; on the right, the evidence (a real screen of ours) above a
 * dark tile with the sentence that sums it up. As a card arrives its panels
 * come in one after another and the drawing moves with its meaning.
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
        gsap.utils.toArray<HTMLElement>("[data-b=card]", root.current).forEach((card) => {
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
        {caps.map((c) => (
          <li
            key={c.id}
            id={c.id}
            data-b="card"
            data-id={c.id}
            className={styles.card}
            aria-labelledby={`capb-${c.id}`}
          >
            <div data-b="panel" className={styles.light}>
              <h3 id={`capb-${c.id}`} className={styles.name}>
                {c.name[0]}
                {c.name[1] ? (
                  <>
                    <br />
                    {c.name[1]}
                  </>
                ) : null}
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
          </li>
        ))}
      </ol>
    </section>
  );
}
