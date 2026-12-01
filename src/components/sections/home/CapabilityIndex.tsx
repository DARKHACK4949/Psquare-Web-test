"use client";

import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { whatWeDo } from "@/content/home/preview";
import { routesFor } from "@/lib/site";
import type { Region } from "@/lib/region";
import { ScrollTrigger, useGSAP, gsap, FULL } from "@/lib/motion";
import styles from "./CapabilityIndex.module.css";

/**
 * What we do: one held screen per discipline, each told through a product of
 * ours where that discipline mattered most (Suryacon, ArcGrow, Sline Services),
 * on a device in the brand light. The scene is held with CSS sticky; as the
 * page scrolls on, the next device comes up through the dark and the
 * discipline's name resolves out of a blur. Its points open one at a time. The
 * scenes change with interruptible CSS transitions (opacity and transform), so
 * scrolling back mid-change simply reverses it. Reduced motion: the scenes
 * stack, each picture above its words.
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
  const [active, setActive] = useState(0);
  // One point open at a time, keyed "capability-point".
  const [open, setOpen] = useState<string | null>(null);
  const [held, setHeld] = useState(false);

  // The held scene follows the scroll through the section.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        setHeld(true);
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const i = Math.min(caps.length - 1, Math.floor(self.progress * caps.length));
            setActive((a) => {
              // Changing scene closes any open point.
              if (a !== i) setOpen(null);
              return i;
            });
          },
        });
        return () => {
          st.kill();
          setHeld(false);
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [caps.length] },
  );

  return (
    <section
      ref={root}
      data-screen-label="05 What we do"
      data-noband=""
      data-nav-dark=""
      aria-label={what.statement}
      className={styles.section}
      style={{ "--n": caps.length } as CSSProperties}
    >
      <div className={styles.stage}>
        {caps.map((c, i) => {
          const on = !held || active === i;
          return (
            <article
              key={c.name}
              className={styles.scene}
              data-on={(held ? active === i : i === 0) ? "" : undefined}
              data-past={held && i < active ? "" : undefined}
              aria-labelledby={`cap-${i}`}
              inert={!on}
            >
              <picture className={styles.shot}>
                <source media="(max-width: 899px)" srcSet={c.shot.small} />
                <img
                  src={c.shot.src}
                  alt={c.shot.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              </picture>
              <div aria-hidden="true" className={styles.scrim} />

              <div className={styles.copy}>
                <p className={styles.count}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span aria-hidden="true" className={styles.of}>
                    {" "}
                    / {String(caps.length).padStart(2, "0")}
                  </span>
                </p>
                <h3 id={`cap-${i}`} className={styles.name} aria-label={c.name}>
                  {c.name.split(" ").map((w, j, all) => (
                    <span key={j} aria-hidden="true">
                      <span className={styles.word} style={{ "--w": j } as CSSProperties}>
                        <span className={styles.sharp}>{w}</span>
                        <span className={styles.soft}>{w}</span>
                      </span>
                      {j < all.length - 1 ? " " : null}
                    </span>
                  ))}
                </h3>
                <ul className={styles.items}>
                  {c.items.map((it, j) => {
                    const key = `${i}-${j}`;
                    const isOpen = open === key;
                    return (
                      <li
                        key={it.t}
                        className={styles.item}
                        data-open={isOpen || undefined}
                        style={{ "--k": j } as CSSProperties}
                      >
                        <button
                          type="button"
                          className={styles.toggle}
                          aria-expanded={isOpen}
                          aria-controls={`cap-${key}`}
                          onClick={() => setOpen(isOpen ? null : key)}
                        >
                          <span aria-hidden="true" className={styles.marker} />
                          {it.t}
                        </button>
                        <div
                          id={`cap-${key}`}
                          role="region"
                          className={styles.more}
                          inert={!isOpen}
                        >
                          <div>
                            <p>{it.d}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <Link href={`${work}/${c.product.anchor}`} className={styles.credit}>
                  <span className={styles.creditLabel}>{what.onScreen}</span>
                  <span className={styles.creditName}>
                    {c.product.name}
                    <span className={styles.creditLine}>{c.product.line}</span>
                  </span>
                  <span aria-hidden="true" className={styles.arrow}>
                    →
                  </span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
