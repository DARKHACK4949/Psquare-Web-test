"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { whatWeDo } from "@/content/home/preview";
import { routesFor } from "@/lib/site";
import type { Region } from "@/lib/region";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./CapabilityIndex.module.css";

/**
 * What we do: the five capabilities (as named in the Capabilities menu) as a
 * stack of cards. Each card holds at the top of the screen with CSS sticky,
 * a little lower than the one before, so the cards beneath stay visible as a
 * stack of edges; the next card rises over it, and the one beneath eases back
 * and dims (transform and opacity only, scrubbed with scroll). Each card is a
 * step lighter than the one before. On the right, the evidence: real work of
 * ours for that discipline, credited and linked to its case study.
 */
export function CapabilityIndex({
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
        const cards = gsap.utils.toArray<HTMLElement>("[data-c=card]", root.current);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          // While the next card rises from the foot of the screen to its
          // resting place, this one eases back and dims beneath it.
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: "top top+=120",
                scrub: true,
              },
            })
            .to(card.querySelector("[data-c=body]"), { scale: 0.94, duration: 1 }, 0)
            .to(card.querySelector("[data-c=dim]"), { opacity: 0.55, duration: 1 }, 0);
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
      <ol className={styles.stack}>
        {caps.map((c, i) => (
          <li
            key={c.id}
            id={c.id}
            data-c="card"
            className={styles.slot}
            style={{ "--i": i } as CSSProperties}
            aria-labelledby={`cap-${c.id}`}
          >
            <div data-c="body" className={styles.card}>
              <div aria-hidden="true" className={styles.edge} />
              <div className={styles.copy}>
                <h3 id={`cap-${c.id}`} className={styles.name}>
                  <span className={styles.lead}>{c.name[0]}</span>
                  {c.name[1] ? (
                    <>
                      {" "}
                      <span className={styles.rest}>{c.name[1]}</span>
                    </>
                  ) : null}
                </h3>
                <p className={styles.line}>{c.line}</p>
                <ul
                  className={styles.chips}
                  aria-label={`${c.name.join(" ").trim()}: what it covers`}
                >
                  {c.chips.map((t) => (
                    <li key={t} className={styles.chip}>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className={styles.text}>{c.text}</p>
              </div>
              {c.media ? (
                <figure className={styles.media}>
                  <div className={styles.screen}>
                    <Image
                      src={c.media.src}
                      alt={c.media.alt}
                      fill
                      sizes="(min-width: 900px) 46vw, 92vw"
                      className={styles.img}
                    />
                  </div>
                  <figcaption>
                    <Link href={`${work}/${c.media.anchor}`} className={styles.credit}>
                      <span className={styles.creditLabel}>{what.onScreen}</span>
                      <span>{c.media.product}</span>
                      <span aria-hidden="true" className={styles.arrow}>
                        →
                      </span>
                    </Link>
                  </figcaption>
                </figure>
              ) : null}
              <div aria-hidden="true" data-c="dim" className={styles.dim} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
