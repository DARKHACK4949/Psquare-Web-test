"use client";

import { useState } from "react";
import Image from "next/image";
import type { CaseStudy } from "@/content/case-studies";
import { caseLabels as L } from "@/content/case-studies";
import styles from "./CaseStudy.module.css";

/**
 * The product film, played only when the visitor asks. Until then it is a
 * still frame of the film and a play button: nothing loads from YouTube, so
 * the page stays light. Pressing play swaps in YouTube's privacy-enhanced
 * player, already playing, with its own controls and sound.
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
  const [playing, setPlaying] = useState(false);
  const title = `${product}, the film`;
  const src =
    `https://www.youtube-nocookie.com/embed/${film.youtube}` +
    "?autoplay=1&rel=0&playsinline=1&modestbranding=1";

  return (
    <section data-screen-label={label} data-nav-dark="" className={styles.film}>
      <div className={styles.sideHead} data-reveal="">
        <span className={styles.label}>{L.film}</span>
        <h2 className={styles.h3}>{film.heading}</h2>
      </div>
      <div className={styles.filmFrame} data-reveal="">
        {playing ? (
          <iframe
            className={styles.filmPlayer}
            src={src}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            className={styles.filmPoster}
            aria-label={`${L.play}: ${title}, ${film.length}`}
            onClick={() => setPlaying(true)}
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
        )}
      </div>
    </section>
  );
}
