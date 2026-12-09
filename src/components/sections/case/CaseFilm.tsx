"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { CaseStudy } from "@/content/case-studies";
import { caseLabels as L } from "@/content/case-studies";
import { Showreel, reelBoxFrom, type ReelBox } from "@/components/sections/home/Showreel";
import styles from "./CaseStudy.module.css";

/**
 * The product film, played only when the visitor asks. Until then it is a
 * still frame of the film and a play button: nothing loads from YouTube, so
 * the page stays light. Pressing play opens it like the showreel: the frame
 * grows from the still to the middle of the screen over a blurred page, and
 * YouTube's privacy-enhanced player plays it with its own controls and sound.
 */
export function CaseFilm({
  film,
  product,
  label,
}: {
  film: NonNullable<CaseStudy["film"]>;
  product: string;
  label: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState<ReelBox | null>(null);
  const title = `${product}, the film`;
  const open = useCallback(() => frame.current && setBox(reelBoxFrom(frame.current)), []);
  // Closing hands focus back to the play button it came from.
  const close = useCallback(() => {
    setBox(null);
    button.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section data-screen-label={label} data-nav-dark="" className={styles.film}>
      <div className={styles.sideHead} data-reveal="">
        <span className={styles.label}>{L.film}</span>
        <h2 className={styles.h3}>{film.heading}</h2>
      </div>
      <div ref={frame} className={styles.filmFrame} data-reveal="">
        <button
          ref={button}
          type="button"
          className={styles.filmPoster}
          aria-label={`${L.play}: ${title}, ${film.length}`}
          onClick={open}
        >
          <Image
            src={film.poster}
            alt=""
            fill
            sizes="(min-width: 900px) 90vw, 100vw"
            className={styles.filmStill}
          />
          <span className={styles.filmPlay}>
            <span className={styles.filmDisc} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            <span className={styles.filmText}>
              {L.play}
              <span className={styles.filmLength}>{film.length}</span>
            </span>
          </span>
        </button>
      </div>
      {box && (
        <Showreel
          box={box}
          youtube={film.youtube}
          poster={film.poster}
          label={title}
          onClose={close}
        />
      )}
    </section>
  );
}
