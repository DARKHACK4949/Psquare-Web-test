"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import { gsap, useGSAP, FULL, prefersReducedMotion } from "@/lib/motion";
import { openRoles } from "@/content/careers";
import type { Lanyard } from "./badge3d";
import styles from "./CareersHero.module.css";

/**
 * The Careers opening: a photograph of a night hall lit through tall slits of
 * violet light, and hanging into it from the top of the page, your PSQUARE
 * badge on its lanyard. A photograph, so it stays night in both themes. The
 * title sits at the bottom left like every hero on the site; beside it, the
 * card. Pick a team and it is printed on the card (and on the email you
 * write to us). Grab the card, swing it, throw it: it settles back to face
 * you.
 *
 * The badge is drawn in 3D (badge3d.ts, three.js), loaded after first paint.
 * Until then, or without WebGL, the printed card hangs still in its place; it
 * also stays in the page, unseen, as what screen readers read.
 */
export function CareersHero({
  title,
  lead,
  image,
  teams,
  teamsLabel,
  hint,
  cta,
  nameLine,
  place,
  children,
}: {
  title: [string, string];
  lead: string;
  /** The photograph the hero is set in. */
  image: string;
  teams: string[];
  teamsLabel: string;
  hint: string;
  cta: string;
  nameLine: [string, string];
  place: string;
  /** The secondary link, beside the button. */
  children?: ReactNode;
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

  // Arrival: the hall rises out of the dark, the title resolves, the rest settles in.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = section.current!;
        const h1 = el.querySelector<HTMLElement>("[data-h=title]")!;
        const light = el.querySelector<HTMLElement>("[data-h=light]")!;
        const after = el.querySelectorAll<HTMLElement>("[data-h=after]");
        gsap.set(h1.querySelectorAll("[data-w=sharp]"), { opacity: 0 });
        const tl = gsap.timeline({ delay: 0.15 });
        tl.fromTo(
          light,
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1, duration: 2.6, ease: "psq" },
          0,
        );
        const end = resolveWords(tl, h1, 0.45, 0.09, 0.6);
        tl.fromTo(
          after,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "psq" },
          end - 0.5,
        );
        return () => tl.kill();
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  useEffect(() => {
    const sec = section.current!,
      st = stage.current!,
      el = card.current!;
    let disposed = false;
    // Where the strap comes out of its haze on phones: the stage's top.
    const place = () =>
      sec.style.setProperty(
        "--strap-top",
        `${st.getBoundingClientRect().top - sec.getBoundingClientRect().top}px`,
      );
    place();
    const ro = new ResizeObserver(place);
    ro.observe(sec);
    // With WebGL the 3D badge is on its way: keep the printed card out of
    // sight meanwhile, so it never shows without its strap.
    const gl = !!document.createElement("canvas").getContext("webgl2");
    if (!gl) return () => ro.disconnect();
    sec.dataset.pending = "";
    // The badge is one printed object in both themes: the hero keeps the
    // night palette, so the card's colours are read from there.
    const css = getComputedStyle(st);
    const tok = (n: string) => css.getPropertyValue(n).trim();
    const mount = async () => {
      try {
        const { mountLanyard } = await import("./badge3d");
        if (disposed) return;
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
            light: tok("--night-text"),
            metal: tok("--night-body"),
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
    // After first paint, so the title and the light arrive first.
    const id = requestAnimationFrame(() => void mount());
    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(id);
      view.current?.dispose();
      view.current = null;
      delete sec.dataset.three;
      delete sec.dataset.pending;
    };
  }, []);

  return (
    <section
      ref={section}
      data-screen-label="01 Careers hero"
      data-noband=""
      data-nav-dark="always"
      data-keep-night=""
      className={styles.section}
    >
      <div aria-hidden="true" data-h="light" className={styles.light}>
        <Image src={image} alt="" fill priority sizes="100vw" className={styles.photo} />
      </div>
      <div aria-hidden="true" className={styles.grain} />

      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 data-h="title" className={styles.title} aria-label={title.join(" ")}>
            <span className={styles.line}>
              <BlurWords text={title[0]} />
            </span>{" "}
            <span className={styles.line}>
              <BlurWords text={title[1]} />
            </span>
          </h1>
          <p data-h="after" className={styles.lead}>
            {lead}
          </p>
          <div data-h="after" className={styles.pick}>
            <span id="badge-teams" className={styles.pickLabel}>
              {teamsLabel}
            </span>
            <div role="group" aria-labelledby="badge-teams" className={styles.teams}>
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
          </div>
          <div data-h="after" className={styles.actions}>
            <ButtonLink
              href={openRoles.teamHref(team)}
              tone="light"
              arrow
              data-track="careers_introduce_click"
            >
              {cta}
            </ButtonLink>
            {children}
          </div>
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
        <p aria-hidden="true" className={styles.hint}>
          {hint}
        </p>
      </div>
    </section>
  );
}
