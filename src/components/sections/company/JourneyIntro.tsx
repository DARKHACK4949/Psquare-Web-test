"use client";

import { useEffect, useRef } from "react";
import type { Glass } from "./glass3d";
import { journey } from "@/content/about";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { useTheme } from "@/components/ui/ThemeToggle";
import { BlurWords, dissolveWords, resolveWords } from "./BlurText";
import styles from "./JourneyIntro.module.css";

type P = { x: number; y: number };
type Seg = { a: P; b: P; at: number; len: number; dot?: "top" | "bottom" };

/** When each year arrives on the scroll timeline. */
const YEAR_AT = [0.7, 1.6, 2.5, 3.4, 4.3];
/** Once the lines have drawn the mark, it turns to glass; then the screen holds it. */
const GLASS_AT = 4.85;
const GLASS_LEN = 1.1;
const END = 6.5;

/*
 * The PSQUARE mark as centrelines (in the logo's own 4071 x 4071 units). Each
 * year of the journey draws one part of it: 2022 the first upright, 2023 the
 * bars, 2024 the Z, 2025 the small hooks, 2026 the last upright.
 */
const MID = 2035;
const [Y0, Y1, Y2, Y3, Y4] = YEAR_AT;
const MARK: Seg[] = [
  { a: { x: 812, y: MID }, b: { x: 812, y: 830 }, at: Y0, len: 0.6, dot: "top" },
  { a: { x: 812, y: MID }, b: { x: 812, y: 3241 }, at: Y0, len: 0.6, dot: "bottom" },
  { a: { x: 1544, y: 827 }, b: { x: 2794, y: 827 }, at: Y1, len: 0.45 },
  { a: { x: 1306, y: 3243 }, b: { x: 2554, y: 3243 }, at: Y1, len: 0.45 },
  { a: { x: 2792, y: 830 }, b: { x: 2792, y: 1204 }, at: Y1 + 0.45, len: 0.2 },
  { a: { x: 1306, y: 3241 }, b: { x: 1306, y: 2865 }, at: Y1 + 0.45, len: 0.2 },
  { a: { x: 2816, y: 1221 }, b: { x: 1323, y: 2239 }, at: Y2, len: 0.6, dot: "top" },
  { a: { x: 1323, y: 2816 }, b: { x: 2816, y: 1798 }, at: Y2, len: 0.6, dot: "bottom" },
  { a: { x: 1873, y: 1310 }, b: { x: 1320, y: 1310 }, at: Y3, len: 0.3 },
  { a: { x: 1308, y: 1315 }, b: { x: 1308, y: 1723 }, at: Y3 + 0.3, len: 0.25 },
  { a: { x: 2225, y: 2760 }, b: { x: 2778, y: 2760 }, at: Y3, len: 0.3 },
  { a: { x: 2790, y: 2755 }, b: { x: 2790, y: 2348 }, at: Y3 + 0.3, len: 0.25 },
  { a: { x: 3284, y: MID }, b: { x: 3284, y: 830 }, at: Y4, len: 0.45 },
  { a: { x: 3284, y: MID }, b: { x: 3284, y: 3241 }, at: Y4, len: 0.45 },
];

function Words() {
  const [first, second] = journey.title;
  return (
    <h2 className={styles.h2} aria-label={journey.title.join(" ")}>
      <span data-j="a" className={styles.line}>
        <BlurWords text={first} />
      </span>
      <span data-j="b" className={styles.line}>
        <BlurWords text={second} />
      </span>
    </h2>
  );
}

/** The brand light (the hero's two streams), held as an aura behind the mark and fading out at its edges. */
function Light() {
  return (
    <div aria-hidden="true" data-j="light" className={styles.light}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-j="stream-top"
        src="/media/company/hero-light-top.webp"
        alt=""
        className={`${styles.stream} ${styles.sTop}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-j="stream-bottom"
        src="/media/company/hero-light-bottom.webp"
        alt=""
        className={`${styles.stream} ${styles.sBottom}`}
      />
      <div className={styles.grain} />
    </div>
  );
}

/**
 * The years and their story: the five years (lit up to the current one, a
 * marker beside it on wide screens) and what happened that year.
 */
function Captions() {
  return (
    <div className={styles.caps}>
      <div aria-hidden="true" className={styles.ticksWrap}>
        <span data-j="marker" className={styles.marker} />
        <ol className={styles.ticks}>
          {journey.milestones.map((m) => (
            <li key={m.year} data-j="tick" className={styles.tick}>
              {m.year}
            </li>
          ))}
        </ol>
      </div>
      <ol className={styles.capStack}>
        {journey.milestones.map((m) => (
          <li key={m.year} data-j="cap" className={styles.cap}>
            <h3 className={styles.capTitle}>
              <span className={styles.sr}>{m.year}: </span>
              {m.title}
            </h3>
            <p className={styles.capCopy}>{m.copy}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * The journey, 2022 to 2026, as one held screen on the page's grid: the
 * chapter title and the years on the left, the PSQUARE mark on the right.
 * As the page scrolls, "Five years." becomes "One idea, kept simple." and
 * each year draws one part of the mark, led by bright points, until the logo
 * stands whole. The light behind the mark grows a little with every year, and
 * the current year's story sits beside the list of years.
 */
export function JourneyIntro() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const glass = useRef<Glass | null>(null);
  /** Where the glass reveal is (0 to 1); kept so a late-loading scene starts at the scroll's place. */
  const reveal = useRef({ v: 0 });
  /** How far each line of the mark has drawn (0 to 1): the glass grows behind them. */
  const drawn = useRef<number[]>(MARK.map(() => 0));
  const theme = useTheme();
  const paperRef = useRef(false);

  // The theme only recolours the glass: no new WebGL context, so it never
  // drops back to the flat mark while a new one builds (or fails to).
  useEffect(() => {
    paperRef.current = theme === "light";
    glass.current?.setPaper(paperRef.current);
  }, [theme]);

  // The held screen centres its content, which leaves empty night above the
  // title as the screen arrives. The section rises under the numbers by that
  // much (less one section gap), so the title comes in a normal gap after
  // the figures (CSS: --j-lift is the title's distance from the screen's top).
  useEffect(() => {
    const el = root.current;
    const stage = el?.querySelector<HTMLElement>("[data-j=stage]");
    const title = el?.querySelector<HTMLElement>("h2");
    if (!el || !stage || !title) return;
    const place = () => {
      const lift = title.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      el.style.setProperty("--j-lift", `${Math.max(0, Math.round(lift))}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // The glass mark, loaded once after first paint.
  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let dead = false;
    let g: Glass | null = null;
    const markEl = el.querySelector<SVGImageElement>("[data-j=mark-glow]");
    const fit = () => {
      if (!g || !markEl) return;
      const m = markEl.getBoundingClientRect();
      const c = cv.getBoundingClientRect();
      if (c.width) g.setFit(m.width / c.width);
      g.resize();
    };
    (async () => {
      try {
        const { mountGlass, cssColor } = await import("./glass3d");
        if (dead) return;
        const cs = getComputedStyle(el);
        g = await mountGlass(cv, {
          // The glass's colours come from the night light's saturated streams, in both themes.
          light: "/media/company/journey-light-dark.webp",
          mark: "/images/psquare-mark-glass.svg",
          segments: MARK,
          tint: cssColor(cs.getPropertyValue("--night-accent")),
          paper: paperRef.current,
        });
        if (dead) return g.dispose();
        glass.current = g;
        // The theme may have changed while it loaded.
        g.setPaper(paperRef.current);
        fit();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        g.setDrawn(reduce ? MARK.map(() => 1) : drawn.current);
        g.setProgress(reduce ? 1 : reveal.current.v);
        el.dataset.glass = "";
      } catch {
        // No WebGL: the flat mark finishes the drawing instead. Only now: while
        // the glass loads nothing stands in for it, so the line drawing never
        // shows first and then turns into glass.
        if (!dead) el.dataset.flat = "";
      }
    })();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    return () => {
      dead = true;
      ro.disconnect();
      delete el.dataset.glass;
      delete el.dataset.flat;
      glass.current = null;
      g?.dispose();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ full: FULL, phone: "(max-width: 899px)" }, (ctx) => {
        if (!ctx.conditions?.full) return;
        // Phones: the quiet opening plays while the section arrives, so its
        // first screen is never empty.
        const phone = !!ctx.conditions.phone;
        const el = root.current!;
        const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
        const all = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
        const lineA = q<HTMLElement>("[data-j=a]");
        const lineB = q<HTMLElement>("[data-j=b]");
        const dots = {
          top: q<SVGCircleElement>("[data-j=dot-top]"),
          bottom: q<SVGCircleElement>("[data-j=dot-bottom]"),
        };
        const caps = all("[data-j=cap]");
        const ticks = all("[data-j=tick]");
        gsap.set(lineB.querySelectorAll("[data-l=s]"), { opacity: 0 });
        gsap.set([dots.top, dots.bottom], { opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: phone ? "top 45%" : "top top",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });
        tl.to({}, { duration: 0.2 })
          .fromTo(
            q("[data-j=stream-top]"),
            { opacity: 0, xPercent: 8, yPercent: -6 },
            { opacity: 1, xPercent: 0, yPercent: 0, duration: 1.6, ease: "power2.out" },
            0.5,
          )
          .fromTo(
            q("[data-j=stream-bottom]"),
            { opacity: 0, xPercent: -8, yPercent: 6 },
            { opacity: 1, xPercent: 0, yPercent: 0, duration: 1.6, ease: "power2.out" },
            0.7,
          )
          .to([dots.top, dots.bottom], { opacity: 1, duration: 0.05 }, YEAR_AT[0]);

        // The words change as the first year arrives.
        const t1 = dissolveWords(tl, lineA, 0.55, 0.05, 0.18);
        resolveWords(tl, lineB, t1, 0.06, 0.2);

        // The light behind the mark grows with the company, year by year.
        const light = q<HTMLElement>("[data-j=light]");
        tl.fromTo(light, { opacity: 0.22 }, { opacity: 0.22, duration: 0.01 }, 0);
        YEAR_AT.forEach((at, i) =>
          tl.to(light, { opacity: [0.32, 0.46, 0.6, 0.76, 1][i], duration: 0.4 }, at),
        );
        // The marker slides to the current year (wide screens).
        const marker = q<HTMLElement>("[data-j=marker]");
        tl.fromTo(
          marker,
          { opacity: 0, yPercent: 0 },
          { opacity: 1, duration: 0.2 },
          YEAR_AT[0] + 0.1,
        );
        YEAR_AT.slice(1).forEach((at, i) =>
          tl.to(marker, { yPercent: 100 * (i + 1), duration: 0.3, ease: "power2.inOut" }, at),
        );

        // Each year's caption: in as its year arrives, out as the next one does.
        caps.forEach((c, i) => {
          // In only once the previous story has gone, so two never overlap.
          const at = YEAR_AT[i] + 0.2;
          tl.fromTo(
            c,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
            at,
          );
          tl.fromTo(ticks[i], { opacity: 0.32 }, { opacity: 1, duration: 0.2 }, at);
          if (i < caps.length - 1)
            tl.to(c, { opacity: 0, y: -10, duration: 0.18, ease: "power1.in" }, YEAR_AT[i + 1]);
        });

        const g = q<SVGGElement>("[data-j=mark]");
        const k = Number(g.dataset.k);
        const o = { x: Number(g.dataset.ox), y: Number(g.dataset.oy) };
        const segs = all("[data-j=seg]");
        MARK.forEach((s, i) => {
          tl.fromTo(
            segs[i],
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: s.len,
              transformOrigin: "0% 50%",
              // The glass grows behind the line as it draws.
              onUpdate() {
                drawn.current[i] = this.progress();
                glass.current?.setDrawn(drawn.current);
              },
            },
            s.at,
          );
          if (!s.dot) return;
          const d = dots[s.dot];
          const t = { v: 0 };
          tl.fromTo(
            t,
            { v: 0 },
            {
              v: 1,
              duration: s.len,
              onUpdate: () => {
                const x = o.x + k * (s.a.x + (s.b.x - s.a.x) * t.v);
                const y = o.y + k * (s.a.y + (s.b.y - s.a.y) * t.v);
                d.setAttribute("transform", `translate(${x} ${y})`);
              },
            },
            s.at,
          );
        });
        // The points lead the first upright and the Z, and step away in between.
        tl.to([dots.top, dots.bottom], { opacity: 0, duration: 0.15 }, Y0 + 0.62)
          .to([dots.top, dots.bottom], { opacity: 1, duration: 0.1 }, Y2)
          .to([dots.top, dots.bottom], { opacity: 0, duration: 0.2 }, Y2 + 0.65)
          // The finished logo resolves out of a soft blur behind its strokes.
          .fromTo(
            q("[data-j=mark-soft]"),
            { opacity: 0 },
            { opacity: 0.9, duration: 0.18 },
            Y4 + 0.45,
          )
          .to(q("[data-j=mark-soft]"), { opacity: 0, duration: 0.3 }, Y4 + 0.63)
          .fromTo(
            q("[data-j=mark-glow]"),
            { opacity: 0, scale: 0.97, transformOrigin: "50% 50%" },
            { opacity: 1, scale: 1, duration: 0.35 },
            Y4 + 0.53,
          )
          .to(segs, { opacity: 0.6, duration: 0.3 }, Y4 + 0.6);

        // The glass has grown behind every line; the lines that built it leave,
        // so only the finished glass mark stands, and one highlight crosses it.
        const r = reveal.current;
        tl.to(segs, { opacity: 0, duration: 0.45, ease: "power1.out" }, GLASS_AT + 0.1).fromTo(
          r,
          { v: 0 },
          {
            v: 1,
            duration: GLASS_LEN,
            ease: "none",
            onUpdate: () => glass.current?.setProgress(r.v),
          },
          GLASS_AT,
        );
        tl.to({}, { duration: Math.max(0.3, END - tl.duration()) });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // The mark that lands (only without WebGL): white on night, the brand plum on paper.
  const markSrc = theme === "light" ? "/images/psquare-mark.svg" : "/images/psquare-mark-white.svg";
  const size = 520;
  const k = size / 4071;
  const ox = 300 - 2048 * k;
  const oy = 300 - 2035 * k;
  const drawing = (
    <svg aria-hidden="true" className={`${styles.svg} ${styles.svgMark}`} viewBox="0 0 600 600">
      <g
        data-j="mark"
        data-k={k}
        data-ox={ox}
        data-oy={oy}
        transform={`translate(${ox} ${oy}) scale(${k})`}
      >
        {MARK.map((s, i) => {
          const len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
          const deg = (Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) * 180) / Math.PI;
          return (
            <g key={i} transform={`translate(${s.a.x} ${s.a.y}) rotate(${deg})`}>
              <g data-j="seg">
                <line x1="0" y1="0" x2={len} y2="0" className={styles.glowLine} />
                <line x1="0" y1="0" x2={len} y2="0" className={styles.strokeLine} />
              </g>
            </g>
          );
        })}
      </g>
      <image
        data-j="mark-soft"
        href={markSrc}
        x={ox}
        y={oy}
        width={4071 * k}
        height={4071 * k}
        className={styles.markSoft}
      />
      <image
        data-j="mark-glow"
        href={markSrc}
        x={ox}
        y={oy}
        width={4071 * k}
        height={4071 * k}
        className={styles.markGlow}
      />
      <circle data-j="dot-top" r="5" className={styles.dot} />
      <circle data-j="dot-bottom" r="5" className={styles.dot} />
    </svg>
  );

  return (
    <section
      ref={root}
      data-screen-label="03 Journey"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div data-j="stage" className={styles.stage}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <Words />
            <Captions />
          </div>
          <div className={styles.visual}>
            <Light />
            <div className={styles.markBox}>{drawing}</div>
            <canvas ref={canvas} aria-hidden="true" data-j="glass" className={styles.glassCanvas} />
          </div>
        </div>
      </div>
    </section>
  );
}
