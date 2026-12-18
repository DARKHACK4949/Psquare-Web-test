"use client";

import { useLayoutEffect, useRef } from "react";
import { BlurLetters, sweepDelays } from "./BlurLetters";
import styles from "./BlurTitle.module.css";

/** How long the focus takes to cross the headline (s), and how far behind it
 *  each next line starts: the lines sweep together, a beat apart. */
const SWEEP = 0.55;
const LINE_LAG = 0.14;

/**
 * A headline that comes into focus like a lens being pulled: a soft edge
 * sweeps left to right across each line, letters resolving from blur as it
 * passes, each next line a beat behind. Each letter is stacked in four
 * copies, from heavily blurred to sharp, handing over one to the next on one
 * clock; neighbouring letters sit at different steps, so the line reads as a
 * smooth gradient of focus while only opacity animates.
 *
 * Renders the inside of a heading; the caller's heading carries the
 * accessible name (the letters are hidden from assistive tech).
 */
export function BlurTitle({
  lines,
  lineClassName,
  start = 0,
}: {
  /** Each entry is its own line; pass one entry to let the text wrap freely. */
  lines: string[];
  lineClassName?: string;
  /** Seconds before the first letter starts. */
  start?: number;
}) {
  const root = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    // Time each letter from where it actually landed: across the headline,
    // then a beat per line.
    const time = () => {
      const chars = Array.from(el.querySelectorAll<HTMLElement>("[data-c]"));
      sweepDelays(chars).forEach((f, i) =>
        chars[i].style.setProperty(
          "--d",
          `${(start + f.x * SWEEP + f.row * LINE_LAG).toFixed(3)}s`,
        ),
      );
    };

    const fit = time;
    fit();
    // Again once the webfont is in, and whenever the headline rewraps.
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    let w = el.offsetWidth;
    const ro = new ResizeObserver(() => {
      if (el.offsetWidth !== w) {
        w = el.offsetWidth;
        fit();
      }
    });
    ro.observe(el.parentElement ?? el);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [lines, start]);

  return (
    <span ref={root} className={styles.title} aria-hidden="true">
      {lines.map((line, l) => (
        <span key={l} className={lineClassName}>
          <BlurLetters text={line} />
          {l < lines.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
