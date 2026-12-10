"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { CaseStudy } from "@/content/case-studies";
import { caseLabels as L } from "@/content/case-studies";
import { Showreel, reelBoxFrom, type ReelBox } from "@/components/sections/home/Showreel";
import styles from "./CaseStudy.module.css";

/**
 * The product's films, played only when the visitor asks. Until then each is a
 * still frame of it and a play button: nothing loads from YouTube or the film
 * file, so the page stays light. A product with more than one app has a film
 * for each, chosen with the switch above the frame. Pressing play opens it
 * like the showreel: the frame grows from the still to the middle of the
 * screen over a blurred page, and plays with its own controls and sound.
 */
export function CaseFilm({
  films,
  heading,
  product,
  label,
}: {
  films: NonNullable<CaseStudy["films"]>;
  heading: string;
  product: string;
  label: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState(0);
  const [box, setBox] = useState<ReelBox | null>(null);
  const film = films[at];
  const title = films.length > 1 ? `${product}, ${film.label}` : `${product}, the film`;
  const open = useCallback(() => frame.current && setBox(reelBoxFrom(frame.current)), []);
  // Closing hands focus back to the play button it came from.
  const close = useCallback(() => {
    setBox(null);
    button.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section data-screen-label={label} data-nav-dark="" className={styles.film}>
      <div className={styles.filmHead}>
        <div className={styles.sideHead} data-reveal="">
          <span className={styles.label}>{films.length > 1 ? L.films : L.film}</span>
          <h2 className={styles.h3}>{heading}</h2>
        </div>
        {films.length > 1 && (
          <div className={styles.filmTabs} role="group" aria-label={L.films} data-reveal="">
            {films.map((f, i) => (
              <button
                key={f.label}
                type="button"
                aria-pressed={i === at}
                className={styles.filmTab}
                onClick={() => setAt(i)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={frame} className={styles.filmFrame} data-reveal="">
        <button
          ref={button}
          type="button"
          className={styles.filmPoster}
          aria-label={`${L.play}: ${title}`}
          onClick={open}
        >
          {films.map((f, i) => (
            <Image
              key={f.poster}
              src={f.poster}
              alt=""
              fill
              sizes="(min-width: 900px) 90vw, 100vw"
              className={styles.filmStill}
              data-on={i === at || undefined}
            />
          ))}
          <span className={styles.filmPlay}>
            <span className={styles.filmDisc} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            <span className={styles.filmText}>
              {L.play}
              {films.length > 1 && <span className={styles.filmLength}>{film.label}</span>}
            </span>
          </span>
        </button>
      </div>
      {box && (
        <Showreel
          box={box}
          youtube={film.youtube}
          src={film.src}
          poster={film.poster}
          label={title}
          onClose={close}
        />
      )}
    </section>
  );
}
