"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./CareersTeams.module.css";

type Scene = {
  name: string;
  d: string;
  image: string;
  /** The same object, cropped for a tall screen. */
  imageM: string;
  work: { t: string; d: string }[];
};

/**
 * The teams as scenes of one held screen. Each team is set with the glass
 * object its discipline has on the landing page; as the page scrolls the
 * screen holds, the object crossfades to the next team's and settles, and its words and the work you would do in it come
 * forward over a pane of glass. The index at the top left shows where you
 * are and takes you to any team.
 *
 * The scroll position is read by markers, one screen tall each, laid behind
 * the held screen: the one under the middle of the window is the team shown.
 */
export function CareersTeams({
  title,
  writeTo,
  scenes,
  teamHref,
}: {
  title: string;
  writeTo: string;
  scenes: Scene[];
  /** The email to write to each team. */
  teamHref: string[];
}) {
  const [on, setOn] = useState(0);
  const root = useRef<HTMLElement>(null);
  const marks = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = Array.from(marks.current!.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setOn(items.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  /** To a team: put the middle of the window in the middle of that team's marker. */
  const go = (i: number) => {
    const m = marks.current!.children[i] as HTMLElement;
    const r = m.getBoundingClientRect();
    const y = r.top + window.scrollY + r.height / 2 - window.innerHeight / 2;
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section
      ref={root}
      data-screen-label="03 Teams"
      data-noband=""
      data-nav-dark="always"
      data-keep-night=""
      aria-labelledby="teams-title"
      className={styles.section}
      style={{ "--n": scenes.length } as CSSProperties}
    >
      <div ref={marks} aria-hidden="true" className={styles.marks}>
        {scenes.map((s) => (
          <div key={s.name} />
        ))}
      </div>

      <div className={styles.stick}>
        <div aria-hidden="true" className={styles.pics}>
          {scenes.map((s, i) => (
            <div key={s.name} className={styles.pic} data-on={i === on ? "" : undefined}>
              <Image src={s.image} alt="" fill sizes="100vw" className={styles.img} />
              <Image src={s.imageM} alt="" fill sizes="100vw" className={styles.imgM} />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className={styles.shade} />

        <div className={styles.inner}>
          <div className={styles.top}>
            <h2 id="teams-title" className={styles.h2}>
              {title}
            </h2>
            <ol className={styles.index}>
              {scenes.map((s, i) => (
                <li key={s.name}>
                  <button
                    type="button"
                    className={styles.indexBtn}
                    aria-current={i === on ? "step" : undefined}
                    onClick={() => go(i)}
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.scenes}>
            {scenes.map((s, i) => (
              <article key={s.name} className={styles.scene} data-on={i === on ? "" : undefined}>
                <h3 className={styles.name}>{s.name}</h3>
                <p className={styles.d}>{s.d}</p>
                <ul className={styles.work}>
                  {s.work.map((w) => (
                    <li key={w.t} className={styles.card}>
                      <span className={styles.cardT}>{w.t}</span>
                      <span className={styles.cardD}>{w.d}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={teamHref[i]}
                  className={styles.write}
                  tabIndex={i === on ? undefined : -1}
                  data-track="careers_introduce_click"
                >
                  {writeTo}
                  <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
