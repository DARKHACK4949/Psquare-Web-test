"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import type { gsap as GSAP } from "gsap";
import styles from "./BlurLetters.module.css";

/**
 * Text that comes into focus like a lens being pulled, letter by letter in
 * reading order. Each letter is stacked in four copies, from heavily blurred
 * to sharp (data-l="1", "2", "3", "s"); a reveal hands each copy over to the
 * next, so the letter sharpens through the steps while only opacity changes.
 * Neighbouring letters sit at different steps, so a line reads as one smooth
 * gradient of focus. Left alone (reduced motion) the sharp copy shows.
 *
 * Decorative: the caller's element carries the readable text (aria-label).
 */
export function BlurLetters({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => keepKerned(root.current), [text]);
  const words = text.split(" ");
  return (
    <span ref={root} aria-hidden="true">
      {words.map((word, j) => (
        <Fragment key={j}>
          <span className={styles.word}>
            {Array.from(word).map((ch, k) => (
              <span key={k} data-c={ch} className={styles.ch}>
                <span data-l="1" className={styles.b1}>
                  {ch}
                </span>
                <span data-l="2" className={styles.b2}>
                  {ch}
                </span>
                <span data-l="3" className={styles.b3}>
                  {ch}
                </span>
                <span data-l="s">{ch}</span>
              </span>
            ))}
          </span>
          {j < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

/**
 * Split letters lose the font's kerning between them, so nudge each one back
 * to where it sits in the unbroken word (measured, not guessed). Runs now,
 * again once the webfont is in, and whenever the text rewraps.
 */
function keepKerned(el: HTMLElement | null) {
  if (!el) return;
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
  kern();
  let alive = true;
  document.fonts?.ready.then(() => alive && kern());
  let w = el.offsetWidth;
  const ro = new ResizeObserver(() => {
    if (el.offsetWidth !== w) {
      w = el.offsetWidth;
      kern();
    }
  });
  ro.observe(el.parentElement ?? el);
  return () => {
    alive = false;
    ro.disconnect();
  };
}

type Timeline = ReturnType<typeof GSAP.timeline>;
type Letter = { b1: Element; b2: Element; b3: Element; s: Element };

/** Every letter under `scope`, in reading order. */
export function letters(scope: Element): (Letter & { c: Element })[] {
  return Array.from(scope.querySelectorAll("[data-c]")).map((c) => ({
    c,
    b1: c.querySelector("[data-l='1']")!,
    b2: c.querySelector("[data-l='2']")!,
    b3: c.querySelector("[data-l='3']")!,
    s: c.querySelector("[data-l='s']")!,
  }));
}

/**
 * Where each letter sits for the sweep: `x` across the whole block (0 at the
 * left edge, 1 at the right) and `row`, its line from the top. Lines then
 * sweep together, a beat apart, rather than one after the other.
 */
export function sweepDelays(chars: Element[]) {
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
  return boxes.map((b, i) => ({
    x: (b.left - left) / width,
    row: order.indexOf(tops[rows[i]]),
    rows: order.length,
  }));
}

/**
 * Each letter's start as a share (0 to 1) of the sweep. "together": across the
 * block, each next line a beat behind (headlines, where lines stack tight).
 * "inOrder": one line, then the next, like reading (statements and quotes,
 * where lines that sweep together look ragged).
 */
export type Sweep = "together" | "inOrder";
function shares(all: Element[], sweep: Sweep) {
  const at = sweepDelays(all);
  const rows = at[0]?.rows ?? 1;
  if (sweep === "together") {
    const LAG = 0.25;
    return at.map((p) => (p.x + p.row * LAG) / (1 + (rows - 1) * LAG));
  }
  // Within its own line, each letter's place from that line's left to right.
  const ends = Array.from({ length: rows }, (_, r) => {
    const xs = at.filter((p) => p.row === r).map((p) => p.x);
    return [Math.min(...xs), Math.max(...xs)];
  });
  return at.map((p) => {
    const [a, b] = ends[p.row];
    return (p.row + (b > a ? (p.x - a) / (b - a) : 0)) / rows;
  });
}

/**
 * Letters come into focus left to right (lines together or in order, see
 * `Sweep`): the first starts at `at`, the last `spread` later, and each takes `len` to go
 * from blur to sharp. The steps are linear and front-loaded, so each copy
 * fades in exactly as the one before it fades out. Returns when the last letter is sharp.
 */
export function focusIn(
  tl: Timeline,
  scope: Element,
  at: number,
  spread: number,
  len: number,
  sweep: Sweep = "inOrder",
) {
  const all = letters(scope);
  const share = shares(
    all.map((l) => l.c),
    sweep,
  );
  all.forEach(({ b1, b2, b3, s }, i) => {
    const t = at + share[i] * spread;
    tl.fromTo(b1, { opacity: 0 }, { opacity: 1, duration: len * 0.16, ease: "none" }, t)
      .to(b1, { opacity: 0, duration: len * 0.18, ease: "none" }, t + len * 0.16)
      .fromTo(
        b2,
        { opacity: 0 },
        { opacity: 1, duration: len * 0.18, ease: "none" },
        t + len * 0.16,
      )
      .to(b2, { opacity: 0, duration: len * 0.2, ease: "none" }, t + len * 0.34)
      .fromTo(b3, { opacity: 0 }, { opacity: 1, duration: len * 0.2, ease: "none" }, t + len * 0.34)
      .to(b3, { opacity: 0, duration: len * 0.46, ease: "none" }, t + len * 0.54)
      .fromTo(
        s,
        { opacity: 0 },
        { opacity: 1, duration: len * 0.46, ease: "none" },
        t + len * 0.54,
      );
  });
  return at + spread + len;
}

/** The reverse: sharp letters melt back through the blur steps and fade, in the same sweep. */
export function focusOut(
  tl: Timeline,
  scope: Element,
  at: number,
  spread: number,
  len: number,
  sweep: Sweep = "inOrder",
) {
  const all = letters(scope);
  const share = shares(
    all.map((l) => l.c),
    sweep,
  );
  // From explicit values, so the melt never depends on what the arrival left behind.
  const from = (el: Element, a: number, b: number, d: number, t: number) =>
    tl.fromTo(
      el,
      { opacity: a },
      { opacity: b, duration: d, ease: "none", immediateRender: false },
      t,
    );
  all.forEach(({ b1, b2, b3, s }, i) => {
    const t = at + share[i] * spread;
    from(s, 1, 0, len * 0.4, t);
    from(b3, 0, 1, len * 0.4, t);
    from(b3, 1, 0, len * 0.2, t + len * 0.4);
    from(b2, 0, 1, len * 0.2, t + len * 0.4);
    from(b2, 1, 0, len * 0.2, t + len * 0.6);
    from(b1, 0, 1, len * 0.2, t + len * 0.6);
    from(b1, 1, 0, len * 0.2, t + len * 0.8);
  });
  return at + spread + len;
}
