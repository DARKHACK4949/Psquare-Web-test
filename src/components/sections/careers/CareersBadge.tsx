"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/motion";
import type { Lanyard } from "./badge3d";
import styles from "./CareersBadge.module.css";

/**
 * Your PSQUARE badge: an ID card on a lanyard, hanging in the section. Grab
 * it, swing it, throw it, spin it; it settles back to face you. Choosing a
 * team prints it on the card.
 *
 * The badge is drawn in 3D (badge3d.ts, three.js), loaded only as the
 * section comes near. Until then, or without WebGL, the printed card below
 * hangs still in its place; it also stays in the page, unseen, as what
 * screen readers read.
 */
export function CareersBadge({
  title,
  lead,
  teams,
  cta,
  href,
  nameLine,
  place,
}: {
  title: [string, string];
  lead: string;
  teams: string[];
  cta: string;
  href: string;
  nameLine: [string, string];
  place: string;
}) {
  const [team, setTeam] = useState(teams[0]);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const teamNow = useRef(teams[0]);
  const words = useRef({ nameLine, place });
  const view = useRef<Lanyard | null>(null);

  useEffect(() => {
    teamNow.current = team;
    view.current?.setTeam(team);
  }, [team]);

  useEffect(() => {
    const sec = section.current!,
      st = stage.current!,
      el = card.current!;
    let disposed = false,
      started = false;
    // With WebGL the 3D badge is on its way: keep the printed card out of
    // sight meanwhile, so it never shows without its strap.
    const gl = !!document.createElement("canvas").getContext("webgl2");
    if (gl) sec.dataset.pending = "";
    // The badge is one printed object in both themes: the stage keeps the
    // night palette, so the card's colours are read from there.
    const css = getComputedStyle(st);
    const tok = (n: string) => css.getPropertyValue(n).trim();
    // The night palette, whatever the theme: a probe that keeps it.
    const probe = document.createElement("span");
    probe.dataset.keepNight = "";
    sec.appendChild(probe);
    const nightCss = getComputedStyle(probe);
    const night = {
      light: nightCss.getPropertyValue("--night-text").trim(),
      metal: nightCss.getPropertyValue("--night-body").trim(),
    };
    probe.remove();
    const mount = async () => {
      if (started) return;
      started = true;
      try {
        if (!gl) return;
        const { mountLanyard } = await import("./badge3d");
        const v = await mountLanyard(sec, st, {
          cardW: el.offsetWidth,
          cardH: el.offsetHeight,
          team: teamNow.current,
          nameLine: words.current.nameLine,
          place: words.current.place,
          still: prefersReducedMotion(),
          colors: {
            night: tok("--night"),
            surface: tok("--night-surface"),
            line: tok("--night-line"),
            text: tok("--night-text"),
            body: tok("--night-body"),
            muted: tok("--night-muted"),
            plum: tok("--plum"),
            light: night.light,
            metal: night.metal,
            displayFont: tok("--font-display"),
            sansFont: tok("--font-sans"),
          },
        });
        if (disposed) return v.dispose();
        view.current = v;
        sec.dataset.three = "";
      } catch {
        // The printed card stays.
      } finally {
        delete sec.dataset.pending;
      }
    };
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          io.disconnect();
          void mount();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(sec);
    return () => {
      disposed = true;
      io.disconnect();
      view.current?.dispose();
      view.current = null;
      delete sec.dataset.three;
      delete sec.dataset.pending;
    };
  }, []);

  return (
    <section
      ref={section}
      data-screen-label="04 Your badge"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.h2}>
            <span>{title[0]}</span> <span className={styles.dim}>{title[1]}</span>
          </h2>
          <p className={styles.lead}>{lead}</p>
          <div role="group" aria-label="Choose a team for your badge" className={styles.teams}>
            {teams.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={team === t}
                className={styles.team}
                onClick={() => setTeam(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <a href={href} className={styles.cta}>
            {cta}
          </a>
        </div>

        <div ref={stage} className={styles.stage} data-keep-night="">
          <div
            ref={card}
            className={styles.card}
            role="img"
            aria-label={`Your PSQUARE badge: ${nameLine.join(" ")}, ${team} team, ${place}`}
          >
            <div className={styles.face}>
              <div className={styles.art} aria-hidden="true">
                <Image
                  src="/media/company/hero-light-top.webp"
                  alt=""
                  fill
                  sizes="320px"
                  className={styles.artImg}
                />
                <Image
                  src="/media/company/hero-light-bottom.webp"
                  alt=""
                  fill
                  sizes="320px"
                  className={styles.artImg}
                />
              </div>
              <span aria-hidden="true" className={styles.slot} />
              <div className={styles.brand} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/psquare-mark.svg" alt="" className={styles.mark} />
                <span>PSQUARE COMPANY</span>
              </div>
              <div className={styles.who} aria-hidden="true">
                <span className={styles.name}>
                  {nameLine[0]}
                  <br />
                  {nameLine[1]}
                </span>
                <span className={styles.role}>{team}</span>
              </div>
              <div className={styles.foot} aria-hidden="true">
                <span>{place}</span>
                <span>Team member</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
