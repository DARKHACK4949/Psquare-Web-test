"use client";

import { Fragment, useLayoutEffect, useRef, type CSSProperties } from "react";
import styles from "./BlurTitle.module.css";

/** How long the focus takes to cross a full line, and how far behind it the next line starts (s). */
const SWEEP = 0.6;
const LINE_LAG = 0.16;
/** The delay between letters before layout is known (server render). */
const STEP = 0.022;

/**
 * A headline that comes into focus like a lens being pulled: a soft edge
 * sweeps left to right across each line, letters resolving from blur as it
 * passes, the next line a beat behind. Each letter is a sharp copy over a
 * blurred one sharing one clock, so only opacity animates and a letter never
 * shows sharp and then blooms again.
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

  // Time each letter from where it actually landed: across its line, then a
  // beat per line. Runs before paint; the server timing is only a fallback.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLElement>("[data-c]"));
    const boxes = chars.map((c) => c.getBoundingClientRect());
    const tops: number[] = [];
    const rows = boxes.map((b) => {
      let k = tops.findIndex((t) => Math.abs(t - b.top) < b.height / 2);
      if (k < 0) k = tops.push(b.top) - 1;
      return k;
    });
    const order = [...tops].sort((a, b) => a - b);
    const left = Math.min(...boxes.map((b) => b.left));
    const width = Math.max(1, Math.max(...boxes.map((b) => b.right)) - left);
    chars.forEach((c, i) => {
      const x = (boxes[i].left - left) / width;
      const row = order.indexOf(tops[rows[i]]);
      c.style.setProperty("--d", `${(start + x * SWEEP + row * LINE_LAG).toFixed(3)}s`);
    });
  }, [lines, start]);

  let n = 0;
  return (
    <span ref={root} aria-hidden="true">
      {lines.map((line, l) => (
        <span key={l} className={lineClassName}>
          {line.split(" ").map((word, j, words) => (
            <Fragment key={j}>
              <span className={styles.word}>
                {Array.from(word).map((ch, k) => (
                  <span
                    key={k}
                    data-c={ch}
                    className={styles.ch}
                    style={{ "--d": `${(start + n++ * STEP).toFixed(3)}s` } as CSSProperties}
                  >
                    <span className={styles.sharp}>{ch}</span>
                  </span>
                ))}
              </span>
              {j < words.length - 1 ? " " : null}
            </Fragment>
          ))}
          {l < lines.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
