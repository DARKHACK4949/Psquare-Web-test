import { useId, type RefObject } from "react";
import { gsap, useGSAP, ScrollTrigger, FULL } from "@/lib/motion";
import styles from "./RiseCurve.module.css";

/*
 * The rise a row of steps sits on (How a project runs, How we hire): a slow
 * start, a steep middle where the work speeds up, then a long gentle climb.
 * y is 0 at the top of the curve band and 1 at its foot; the path and every
 * step's height come from this one function, so the beads land on the line.
 */
export const rise = (x: number) => 0.92 - 0.86 / (1 + Math.exp(-(x - 0.42) / 0.09));
const CURVE = Array.from({ length: 101 }, (_, i) => {
  const x = i / 100;
  return `${i ? "L" : "M"}${(x * 1000).toFixed(1)} ${(rise(x) * 100).toFixed(2)}`;
}).join(" ");
const AREA = `${CURVE} L1000 100 L0 100 Z`;

/** The class names a row and its steps take to sit on the curve (wide screens). */
export const riseStyles = { wrap: styles.wrap, step: styles.step };

/** The step's height on the curve, for its `--f` custom property. */
export const riseAt = (i: number, count: number) => rise(i / count).toFixed(3);

/**
 * Below 1100px the row stands as a list on one line down its left: the line
 * fills in the theme's accent as it is read (scrubbed, transform only), each
 * bead turns solid as the fill reaches it, and the step at the reading line
 * carries the column light that hover gives on wide screens (touch has no
 * hover). Reduced motion: the line is drawn whole; beads and light still
 * follow the reader, as plain state changes.
 */
export function useRiseRail(root: RefObject<HTMLElement | null>, stepSelector: string) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          full: `${FULL} and (max-width: 1099px)`,
          calm: "(prefers-reduced-motion: reduce) and (max-width: 1099px)",
        },
        (ctx) => {
          const el = root.current!;
          const rail = el.querySelector<HTMLElement>("[data-rise=rail]");
          const fill = el.querySelector<HTMLElement>("[data-rise=fill]");
          const steps = gsap.utils.toArray<HTMLElement>(stepSelector, el);
          if (!rail || !fill || steps.length < 2) return;
          // The line runs from the first bead to the last, never past it.
          const place = () => {
            const a = steps[0].offsetTop + 11;
            const b = steps[steps.length - 1].offsetTop + 11;
            rail.style.top = `${a}px`;
            rail.style.height = `${b - a}px`;
          };
          place();
          const ro = new ResizeObserver(() => {
            place();
            ScrollTrigger.refresh();
          });
          ro.observe(el);
          if (ctx.conditions!.full)
            gsap.fromTo(
              fill,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: { trigger: rail, start: "top 60%", end: "bottom 60%", scrub: 0.4 },
              },
            );
          else gsap.set(fill, { scaleY: 1 });
          steps.forEach((s, i) => {
            const next = steps[i + 1];
            ScrollTrigger.create({
              trigger: s,
              start: "top 60%",
              endTrigger: next ?? s,
              end: next ? "top 60%" : "bottom 40%",
              onToggle: (self) => s.toggleAttribute("data-on", self.isActive),
              onEnter: () => s.setAttribute("data-lit", ""),
              onLeaveBack: () => s.removeAttribute("data-lit"),
            });
          });
          return () => {
            ro.disconnect();
            rail.style.top = "";
            rail.style.height = "";
            steps.forEach((s) => {
              s.removeAttribute("data-on");
              s.removeAttribute("data-lit");
            });
          };
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );
}

/**
 * The curve band itself: the hairline, a soft light resting under its steep
 * middle, one light per column for hover, and a veil the row's own timeline
 * slides off it (data-rise="veil", transform only); hidden below 1100px. Below
 * that, the line down the left (see useRiseRail).
 */
export function RiseCurve({ count }: { count: number }) {
  const id = useId().replace(/:/g, "");
  const w = 1000 / count;
  return (
    <>
      <span aria-hidden="true" data-rise="rail" className={styles.rail}>
        <span data-rise="fill" className={styles.fill} />
      </span>
      <div aria-hidden="true" className={styles.band}>
        <svg className={styles.curve} viewBox="0 0 1000 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`${id}-fall`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.7" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
            {/* Resting: the light sits under the steep middle. */}
            <linearGradient id={`${id}-span`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0.12" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.42" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}-rest`}>
              <rect width="1000" height="100" fill={`url(#${id}-span)`} />
            </mask>
            {/* On hover: the light fills that step's column, from the curve down. */}
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.24" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0.24" />
            </linearGradient>
            {Array.from({ length: count }, (_, i) => (
              <clipPath key={i} id={`${id}-col-${i}`}>
                <rect x={i * w} width={w} height="100" />
              </clipPath>
            ))}
          </defs>
          <path
            className={`${styles.glow} ${styles.glowRest}`}
            d={AREA}
            fill={`url(#${id}-fall)`}
            mask={`url(#${id}-rest)`}
          />
          {Array.from({ length: count }, (_, i) => (
            <path
              key={i}
              data-g={i}
              className={`${styles.glow} ${styles.glowStep}`}
              d={AREA}
              fill={`url(#${id}-fill)`}
              clipPath={`url(#${id}-col-${i})`}
            />
          ))}
          <path className={styles.stroke} d={CURVE} vectorEffect="non-scaling-stroke" />
        </svg>
        <span data-rise="veil" className={styles.veil} />
      </div>
    </>
  );
}
