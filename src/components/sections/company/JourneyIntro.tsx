"use client";

import { useId, useRef } from "react";
import { journey } from "@/content/about";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import { useTheme } from "@/components/ui/ThemeToggle";
import { BlurWords, dissolveWords, resolveWords } from "./BlurText";
import styles from "./JourneyIntro.module.css";

type P = { x: number; y: number };
type Seg = { a: P; b: P; at: number; len: number; dot?: "top" | "bottom" };

/** When each year arrives on the scroll timeline. */
const YEAR_AT = [0.7, 1.6, 2.5, 3.4, 4.3];
/** The finished mark turns to glass, then the screen holds it. */
const GLASS_AT = 5.3;
const END = 7;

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
      <img data-j="stream-top" src="/media/company/hero-light-top.webp" alt="" className={`${styles.stream} ${styles.sTop}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-j="stream-bottom" src="/media/company/hero-light-bottom.webp" alt="" className={`${styles.stream} ${styles.sBottom}`} />
      <div className={styles.grain} />
    </div>
  );
}

/**
 * The finished mark as a piece of glass: the brand light behind it seen
 * blurred through the letterform, a bevel lit from the top left (an SVG
 * lighting filter on the mark's own shape), a darker back edge for depth, and
 * a sheen that crosses it once. It arrives tilted and settles flat.
 */
function GlassMark() {
  const id = useId().replace(/:/g, "");
  return (
    <div aria-hidden="true" className={styles.glass}>
      <div data-j="glass" className={styles.glassBody}>
        <div data-j="glass-layer" className={styles.glassDepth} />
        <div data-j="glass-layer" className={styles.glassFace} />
        <svg data-j="glass-layer" className={styles.glassBevel} viewBox="0 0 4071.2 4071.2">
          <filter id={`bevel-${id}`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="46" result="soft" />
            <feSpecularLighting in="soft" surfaceScale="10" specularConstant="1.15" specularExponent="26" className={styles.light1} result="spec">
              <feDistantLight azimuth="225" elevation="42" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
            <feMorphology in="SourceAlpha" operator="erode" radius="14" result="thin" />
            <feComposite in="SourceAlpha" in2="thin" operator="out" result="rim" />
            <feFlood className={styles.light1} floodOpacity="0.55" result="rimInk" />
            <feComposite in="rimInk" in2="rim" operator="in" result="rimLit" />
            <feMerge>
              <feMergeNode in="rimLit" />
              <feMergeNode in="specIn" />
            </feMerge>
          </filter>
          <image href="/images/psquare-mark-white.svg" width="4071.2" height="4071.2" filter={`url(#bevel-${id})`} />
        </svg>
        <div data-j="glass-layer" className={styles.glassSheen}>
          <span data-j="sheen" className={styles.sheenBand} />
        </div>
      </div>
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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
        const all = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
        const lineA = q<HTMLElement>("[data-j=a]");
        const lineB = q<HTMLElement>("[data-j=b]");
        const dots = { top: q<SVGCircleElement>("[data-j=dot-top]"), bottom: q<SVGCircleElement>("[data-j=dot-bottom]") };
        const caps = all("[data-j=cap]");
        const ticks = all("[data-j=tick]");
        gsap.set(lineB.querySelectorAll("[data-w=sharp]"), { opacity: 0 });
        gsap.set([dots.top, dots.bottom], { opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.to({}, { duration: 0.2 })
          .fromTo(q("[data-j=stream-top]"), { opacity: 0, xPercent: 8, yPercent: -6 }, { opacity: 1, xPercent: 0, yPercent: 0, duration: 1.6, ease: "power2.out" }, 0.5)
          .fromTo(q("[data-j=stream-bottom]"), { opacity: 0, xPercent: -8, yPercent: 6 }, { opacity: 1, xPercent: 0, yPercent: 0, duration: 1.6, ease: "power2.out" }, 0.7)
          .to([dots.top, dots.bottom], { opacity: 1, duration: 0.05 }, YEAR_AT[0]);

        // The words change as the first year arrives.
        const t1 = dissolveWords(tl, lineA, 0.55, 0.05, 0.18);
        resolveWords(tl, lineB, t1 - 0.1, 0.06, 0.2);

        // The light behind the mark grows with the company, year by year.
        const light = q<HTMLElement>("[data-j=light]");
        tl.fromTo(light, { opacity: 0.22 }, { opacity: 0.22, duration: 0.01 }, 0);
        YEAR_AT.forEach((at, i) => tl.to(light, { opacity: [0.32, 0.46, 0.6, 0.76, 1][i], duration: 0.4 }, at));
        // The marker slides to the current year (wide screens).
        const marker = q<HTMLElement>("[data-j=marker]");
        tl.fromTo(marker, { opacity: 0, yPercent: 0 }, { opacity: 1, duration: 0.2 }, YEAR_AT[0] + 0.1);
        YEAR_AT.slice(1).forEach((at, i) => tl.to(marker, { yPercent: 100 * (i + 1), duration: 0.3, ease: "power2.inOut" }, at));

        // Each year's caption: in as its year arrives, out as the next one does.
        caps.forEach((c, i) => {
          // In only once the previous story has gone, so two never overlap.
          const at = YEAR_AT[i] + 0.2;
          tl.fromTo(c, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, at);
          tl.fromTo(ticks[i], { opacity: 0.32 }, { opacity: 1, duration: 0.2 }, at);
          if (i < caps.length - 1) tl.to(c, { opacity: 0, y: -10, duration: 0.18, ease: "power1.in" }, YEAR_AT[i + 1]);
        });

        const g = q<SVGGElement>("[data-j=mark]");
        const k = Number(g.dataset.k);
        const o = { x: Number(g.dataset.ox), y: Number(g.dataset.oy) };
        const segs = all("[data-j=seg]");
        MARK.forEach((s, i) => {
          tl.fromTo(segs[i], { scaleX: 0 }, { scaleX: 1, duration: s.len, transformOrigin: "0% 50%" }, s.at);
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
          .fromTo(q("[data-j=mark-soft]"), { opacity: 0 }, { opacity: 0.9, duration: 0.18 }, Y4 + 0.45)
          .to(q("[data-j=mark-soft]"), { opacity: 0, duration: 0.3 }, Y4 + 0.63)
          .fromTo(q("[data-j=mark-glow]"), { opacity: 0, scale: 0.97, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.35 }, Y4 + 0.53)
          .to(segs, { opacity: 0.35, duration: 0.3 }, Y4 + 0.6);

        // Then the mark turns to glass: it arrives tilted, settles flat, and a sheen crosses it once.
        // The flat mark melts into a soft blur and is gone before the glass is
        // strongly there, so the two never stand sharp over each other.
        tl.to(segs, { opacity: 0, duration: 0.25 }, GLASS_AT)
          .to(q("[data-j=mark-soft]"), { opacity: 0.7, duration: 0.18 }, GLASS_AT)
          .to(q("[data-j=mark-glow]"), { opacity: 0, duration: 0.22, ease: "power1.in" }, GLASS_AT)
          .to(q("[data-j=mark-soft]"), { opacity: 0, duration: 0.3 }, GLASS_AT + 0.2)
          .fromTo(all("[data-j=glass-layer]"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, GLASS_AT + 0.18)
          .fromTo(
            q("[data-j=glass]"),
            { rotateY: -20, rotateX: 9, scale: 0.94, transformPerspective: 1400 },
            { rotateY: 0, rotateX: 0, scale: 1, duration: 0.8, ease: "power2.out" },
            GLASS_AT + 0.18,
          )
          .fromTo(q("[data-j=sheen]"), { xPercent: -110 }, { xPercent: 110, duration: 0.75, ease: "power1.inOut" }, GLASS_AT + 0.8);
        tl.to({}, { duration: Math.max(0.3, END - tl.duration()) });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // The mark that lands: white on night, the brand plum on paper.
  const markSrc = useTheme() === "light" ? "/images/psquare-mark.svg" : "/images/psquare-mark-white.svg";
  const size = 520;
  const k = size / 4071;
  const ox = 300 - 2048 * k;
  const oy = 300 - 2035 * k;
  const drawing = (
    <svg aria-hidden="true" className={`${styles.svg} ${styles.svgMark}`} viewBox="0 0 600 600">
      <g data-j="mark" data-k={k} data-ox={ox} data-oy={oy} transform={`translate(${ox} ${oy}) scale(${k})`}>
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
      <image data-j="mark-soft" href={markSrc} x={ox} y={oy} width={4071 * k} height={4071 * k} className={styles.markSoft} />
      <image data-j="mark-glow" href={markSrc} x={ox} y={oy} width={4071 * k} height={4071 * k} className={styles.markGlow} />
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
      <div className={styles.stage}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <Words />
            <Captions />
          </div>
          <div className={styles.visual}>
            <Light />
            <div className={styles.markBox}>
              {drawing}
              <GlassMark />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
