"use client";

import { useRef, type CSSProperties } from "react";
import type { WallContent, WallTile } from "@/content/home";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { useTheme } from "@/components/ui/ThemeToggle";
import { gsap, ScrollTrigger, useGSAP, FULL } from "@/lib/motion";
import styles from "./DeviceWall.module.css";

/** Height over width of each tile shape (the CSS aspect ratios, inverted). */
const TALL: Record<WallTile["ratio"], number> = {
  portrait: 1080 / 608,
  "43": 3 / 4,
  "45": 5 / 4,
  "916": 16 / 9,
};
/** Column widths and top offsets, as in the CSS (.col1 to .col3). */
const COL = [
  { w: "var(--cw)", top: "7vh" },
  { w: "var(--cw2)", top: "0px" },
  { w: "var(--cw)", top: "13vh" },
];
/** Tiles each screen shape shows per column (the CSS hides the rest); 0 is all of them. */
const SHOWN = [0, 6, 5, 4, 3, 2];

/**
 * Where each column ends for every number of tiles a screen shape shows,
 * as --cXeN custom properties, so the CSS can cut the bento at its shortest
 * column without measuring anything.
 */
function columnEnds(tiles: WallTile[][]): CSSProperties {
  const out: Record<string, string> = {};
  tiles.forEach((col, c) => {
    const { w, top } = COL[c] ?? COL[1];
    for (const n of SHOWN) {
      const shown = col.slice(0, n || col.length);
      const tall = shown.reduce((sum, t) => sum + TALL[t.ratio], 0);
      out[`--c${c + 1}e${n}`] =
        `calc(${top} + ${w} * ${tall.toFixed(5)} + ${Math.max(shown.length - 1, 0)} * var(--g))`;
    }
  });
  return out as CSSProperties;
}

const RATIO = {
  portrait: styles.rPortrait,
  "43": styles.r43,
  "45": styles.r45,
  "916": styles.r916,
};

/**
 * Device wall: a full-bleed bento of product clips that scrolls at the page's
 * own pace (no pinning), under a headline held in place with CSS sticky.
 * Scroll only drives fades: the page goes dark as the wall arrives, the
 * headline resolves word by word as it settles mid-screen, and a
 * light fog block after the tiles rises with the scroll and returns the page
 * to light for the next section (or, with exit="dark", a dark fade dissolves
 * the wall into the dark section that follows).
 *
 * Only opacity animates: the dark page is a fixed night layer, and each word's
 * blur is a pre-blurred copy cross-fading with the sharp one.
 */
export function DeviceWall({
  wall,
  enter = "light",
  exit = "light",
  studio = false,
}: {
  wall: WallContent;
  /**
   * What comes before the wall. "light": the page goes dark as the wall
   * arrives. "dark": a dark section precedes it, so the page is already
   * dark and stays dark (no light band in between).
   */
  enter?: "light" | "dark";
  /**
   * How the wall ends. "light": a light fog returns the page to light.
   * "dark": the tiles dissolve into the dark and hand it to a dark section
   * that follows (the dark-chapter preview).
   */
  exit?: "light" | "dark";
  /**
   * Studio wall (the landing preview): every tile is a device film rendered on
   * the same grey card, so tiles drop the vignette and blend, the headline gets
   * a darker curtain, and the bento is cut at its shortest column so all three
   * columns run into the exit together with no empty gap.
   */
  studio?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  // The studio wall has light films: in the light theme it turns light with
  // them instead of keeping the night.
  const day = useTheme() === "light" && studio;
  const words = wall.title.split(" ");
  const accentFrom = words.length - wall.accent;

  // Studio wall: the bento ends at its shortest column, worked out in CSS
  // from the tiles' fixed shapes so the height is right from the first paint.
  const cut = studio ? columnEnds(wall.tiles) : undefined;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const q = <T extends Element = HTMLElement>(s: string) =>
          Array.from(el.querySelectorAll<T & HTMLElement>(s));
        const stage = el.querySelector<HTMLElement>("[data-w=stage]")!;
        const night = el.querySelector<HTMLElement>("[data-w=night]")!;
        const veil = el.querySelector<HTMLElement>("[data-w=veil]")!;
        const fog = el.querySelector<HTMLElement>("[data-w=fog]")!;
        const bento = el.querySelector<HTMLElement>("[data-w=bento]")!;
        const cols = q("[data-w=col]");
        const sharp = q("[data-w=sharp]");
        const soft = q("[data-w=soft]");

        // 1) As the wall arrives, the page goes dark (unless it already is) and
        //    the columns fade in.
        const arrive = gsap.timeline({
          // The studio wall waits until the section before has mostly left.
          scrollTrigger: {
            trigger: el,
            start: studio ? "top 75%" : "top 95%",
            end: "top 35%",
            scrub: true,
          },
        });
        if (enter === "dark") gsap.set(night, { opacity: 1 });
        else
          arrive.fromTo(night, { opacity: 0 }, { opacity: 1, ease: "sine.inOut", duration: 1 }, 0);
        const hero = el.querySelector<HTMLElement>("[data-w=hero]");
        const lead = studio && hero ? cols.find((c) => c.contains(hero)) : undefined;
        const order = lead ? [lead, ...cols.filter((c) => c !== lead)] : cols;
        // Each column rises a little into its own place as it fades in (the
        // hero's column first on the studio wall). Nothing is scaled, so no tile
        // ever reaches up behind the section before.
        arrive.fromTo(
          order,
          { opacity: 0, y: 80 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.6, stagger: 0.15 },
          0.1,
        );

        // 2) The headline resolves word by word as it rises into the middle of the
        //    screen and settles there (the stage top passing 5% to -55%): it waits
        //    until the wall has filled the screen, then resolves slowly.
        const reveal = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: stage, start: "top 5%", end: "top -55%", scrub: true },
        });
        reveal.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0);
        sharp.forEach((s, i) => {
          const at = i * 0.1;
          reveal
            .fromTo(soft[i], { opacity: 0 }, { opacity: 1, duration: 0.12 }, at)
            .to(soft[i], { opacity: 0, duration: 0.2 }, at + 0.12)
            .fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.2 }, at + 0.08);
        });

        // 3) The fog takes over: the headline blurs out, then the page turns light.
        const out = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: fog, start: "top 70%", end: "top 40%", scrub: true },
        });
        out.to(veil, { opacity: 0, duration: 1 }, 0);
        sharp.forEach((s, i) => {
          const at = i * 0.05;
          out
            .to(soft[i], { opacity: 0.9, duration: 0.15 }, at)
            .to(s, { opacity: 0, duration: 0.2 }, at)
            .to(soft[i], { opacity: 0, duration: 0.3 }, at + 0.15);
        });
        if (exit === "dark") {
          // The tiles above the fade dissolve (on the bento, so it never fights the
          // columns' fade-in) and the page stays dark.
          gsap.fromTo(
            bento,
            { opacity: 0.8 },
            {
              opacity: 0,
              ease: "sine.inOut",
              immediateRender: false,
              scrollTrigger: { trigger: fog, start: "top 50%", end: "top 0%", scrub: true },
            },
          );
          // Hand the dark to the next section: its own night layer is fully on by
          // the time this one fades, so the page never brightens in between.
          gsap.fromTo(
            night,
            { opacity: 1 },
            {
              opacity: 0,
              ease: "none",
              immediateRender: false,
              scrollTrigger: { trigger: el, start: "bottom 30%", end: "bottom top", scrub: true },
            },
          );
        } else {
          // The page turns light, and the tiles still above the fog fade a little ahead
          // of the dark (on the bento, so it never fights the columns' fade-in).
          gsap
            .timeline({
              scrollTrigger: { trigger: fog, start: "top 65%", end: "top 20%", scrub: true },
            })
            .fromTo(
              night,
              { opacity: 1 },
              { opacity: 0, ease: "sine.inOut", immediateRender: false, duration: 1 },
              0,
            )
            .fromTo(
              bento,
              { opacity: 0.8 },
              { opacity: 0, ease: "sine.inOut", immediateRender: false, duration: 0.7 },
              0,
            );
        }

        // Once the fog covers the wall, stop decoding its clips.
        const videos = q<HTMLVideoElement>("video");
        ScrollTrigger.create({
          trigger: fog,
          start: "top 20%",
          onEnter: () => videos.forEach((v) => v.pause()),
          onLeaveBack: () => videos.forEach((v) => v.play().catch(() => {})),
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [enter, exit, studio] },
  );

  return (
    <section
      ref={root}
      data-screen-label="01b Device wall"
      data-noband=""
      data-keep-night={day ? undefined : ""}
      aria-label={wall.title}
      className={[
        styles.wall,
        enter === "dark" ? styles.darkIn : "",
        exit === "dark" ? styles.dark : "",
        studio ? styles.studio : "",
      ].join(" ")}
    >
      {/* Fixed night layer: the page's dark phase. */}
      <div data-w="night" aria-hidden="true" className={styles.night} />
      {/* Spans the dark phase so the nav switches to light ink over it. */}
      <div
        data-nav-dark={day ? undefined : "always"}
        aria-hidden="true"
        className={styles.navDark}
      />

      {/* The stage bounds the sticky headline, so it leaves with the last tiles. */}
      <div data-w="stage" className={styles.stage}>
        {/* Held mid-screen by CSS sticky while the tiles scroll past beneath it. */}
        <div className={styles.stick}>
          <div data-w="veil" aria-hidden="true" className={styles.veil} />
          <div className={styles.head}>
            <h2 className={styles.h2} aria-label={wall.title}>
              {words.map((w, i) => (
                <span key={i} aria-hidden="true">
                  <span
                    className={i >= accentFrom ? `${styles.word} ${styles.accent}` : styles.word}
                  >
                    <span data-w="sharp" className={styles.sharp}>
                      {w}
                    </span>
                    <span data-w="soft" className={styles.soft}>
                      {w}
                    </span>
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
            </h2>
          </div>
        </div>

        <div data-w="bento" aria-hidden="true" className={styles.bento} style={cut}>
          {wall.tiles.map((col, c) => (
            <div key={c} data-w="col" className={`${styles.col} ${styles[`col${c + 1}`]}`}>
              {col.map((tile, i) => (
                <div
                  key={i}
                  data-w={tile.hero ? "hero" : undefined}
                  className={`${styles.tile} ${RATIO[tile.ratio]} ${tile.cover ? styles.cover : ""}`}
                >
                  <LoopVideo
                    key={day && tile.light ? "day" : "night"}
                    src={day && tile.light ? tile.light : tile.src}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* The fog: a gradient block after the tiles that rises with the scroll. */}
      <div data-w="fog" aria-hidden="true" className={exit === "dark" ? styles.fade : styles.fog}>
        {exit === "light" && (
          <>
            <div className={styles.fogA} />
            <div className={styles.fogB} />
            <div className={styles.fogC} />
          </>
        )}
      </div>
    </section>
  );
}
