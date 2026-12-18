"use client";

import { Fragment, useLayoutEffect, useRef, type CSSProperties } from "react";
import styles from "./BlurTitle.module.css";

/** How long the focus takes to cross a full line, and how far behind it the next line starts (s). */
const SWEEP = 0.7;
const LINE_LAG = 0.18;
/** The delay between letters before layout is known (server render). */
const STEP = 0.022;

/**
 * A headline that comes into focus like a lens being pulled: a soft edge
 * sweeps left to right across each line, letters resolving from blur as it
 * passes, the next line a beat behind. Each letter is stacked in four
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

    // Split letters lose the font's kerning between them, so nudge each one
    // back to where it sits in the unbroken word (measured, not guessed).
    const kern = () => {
      el.querySelectorAll<HTMLElement>(`.${styles.word}`).forEach((word) => {
        const chars = Array.from(word.children) as HTMLElement[];
        chars.forEach((c) => (c.style.marginLeft = ""));
        const probe = document.createElement("span");
        probe.className = styles.probe;
        probe.textContent = chars.map((c) => c.dataset.c).join("");
        word.appendChild(probe);
        const text = probe.firstChild as Text;
        const range = document.createRange();
        let at = 0;
        const natural = chars.map((c) => {
          range.setStart(text, at);
          range.setEnd(text, (at += c.dataset.c!.length));
          return range.getBoundingClientRect().left;
        });
        const actual = chars.map((c) => c.getBoundingClientRect().left);
        probe.remove();
        let shift = 0;
        chars.forEach((c, i) => {
          const off = natural[i] - natural[0] - (actual[i] - actual[0]);
          const step = off - shift;
          shift = off;
          if (Math.abs(step) > 0.05) c.style.marginLeft = `${step.toFixed(2)}px`;
        });
      });
    };

    // Time each letter from where it actually landed: across its line, then a
    // beat per line. The server timing is only a fallback.
    const time = () => {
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
    };

    const fit = () => {
      kern();
      time();
    };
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
                    <span className={styles.b1}>{ch}</span>
                    <span className={styles.b2}>{ch}</span>
                    <span className={styles.b3}>{ch}</span>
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
