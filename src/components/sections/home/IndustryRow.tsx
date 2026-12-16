"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import type { whatWeDo } from "@/content/home/landing";
import { routesFor } from "@/lib/site";
import type { Region } from "@/lib/region";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./IndustryRow.module.css";

type Industries = (typeof whatWeDo)["industries"];

/**
 * The industries we build for, as a horizontal row after the disciplines: a
 * two-line statement, then cards that run off the right edge. Touch and
 * trackpads scroll it natively; a mouse can also grab and drag it, 1:1 from the
 * point it took hold of; on wide screens two buttons beside the statement
 * move it one card at a time (as on Apple's pages). Each card is the industry's photograph (someone at
 * work, our product on the device), its name and one line, and opens its
 * chapter on the Industries page. An edition with three industries or fewer
 * lays them across the full width on wide screens, with no buttons.
 */
export function IndustryRow({
  industries,
  region = "global",
}: {
  industries: Industries;
  region?: Region;
}) {
  const base = routesFor(region).industries;
  const row = useRef<HTMLUListElement>(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  /** The last few pointer positions, for the speed a drag is let go at. */
  const trail = useRef<{ x: number; t: number }[]>([]);
  // Whether the row can move back or forward (each button dims at its end).
  const [ends, setEnds] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const r = row.current;
    if (!r) return;
    setEnds({ start: r.scrollLeft < 4, end: r.scrollLeft + r.clientWidth > r.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);
  /** One card (and its gap) back or forward. */
  const step = (dir: 1 | -1) => {
    const r = row.current;
    const card = r?.querySelector<HTMLElement>("li");
    if (!r || !card) return;
    const gap = parseFloat(getComputedStyle(r).columnGap) || 0;
    r.scrollBy({
      left: dir * (card.offsetWidth + gap),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  /** Where each card starts, so a released drag can settle on one. */
  const stops = () => {
    const r = row.current!;
    const pad = parseFloat(getComputedStyle(r).scrollPaddingLeft) || 0;
    const max = r.scrollWidth - r.clientWidth;
    return [...r.querySelectorAll<HTMLElement>("li")].map((li) =>
      Math.min(max, Math.max(0, li.offsetLeft - pad)),
    );
  };
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !row.current) return;
    drag.current = { on: true, x: e.clientX, left: row.current.scrollLeft, moved: false };
    trail.current = [{ x: e.clientX, t: e.timeStamp }];
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    const r = row.current;
    if (!d.on || !r) return;
    const dx = e.clientX - d.x;
    // Take hold only once it is really a drag, so a plain click still opens a card.
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      r.setPointerCapture(e.pointerId);
      // Snapping off while held, or it fights the hand on every frame.
      r.style.scrollSnapType = "none";
      r.style.scrollBehavior = "auto";
    }
    if (!d.moved) return;
    r.scrollLeft = d.left - dx;
    trail.current.push({ x: e.clientX, t: e.timeStamp });
    if (trail.current.length > 6) trail.current.shift();
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    const r = row.current;
    d.on = false;
    if (!d.moved || !r) return;
    // Carry the hand's speed on: project where the throw would come to rest
    // (Apple's deceleration curve), then settle on the card nearest it.
    const tr = trail.current;
    const a = tr[0];
    const dt = Math.max(1, e.timeStamp - a.t);
    const v = dt > 120 ? 0 : ((e.clientX - a.x) / dt) * 1000; // px/s
    const rate = 0.998;
    const rest = r.scrollLeft - ((v / 1000) * rate) / (1 - rate);
    const s = stops();
    const to = s.reduce((b, x) => (Math.abs(x - rest) < Math.abs(b - rest) ? x : b), s[0] ?? 0);
    const done = () => {
      r.style.scrollSnapType = "";
      r.style.scrollBehavior = "";
    };
    if (prefersReducedMotion()) {
      r.scrollLeft = to;
      done();
      return;
    }
    r.scrollTo({ left: to, behavior: "smooth" });
    r.addEventListener("scrollend", done, { once: true });
    window.setTimeout(done, 900);
  };

  return (
    <section
      data-screen-label="05b Industries"
      data-noband=""
      data-nav-dark=""
      // Three or fewer: they fit across a wide screen, so they take the full
      // width and there is nothing for the buttons to move.
      data-fit={industries.items.length <= 3 || undefined}
      className={styles.section}
    >
      <div className={styles.head}>
        <h2 className={styles.statement} data-reveal="">
          <span>{industries.statement[0]}</span>{" "}
          <span className={styles.dim}>{industries.statement[1]}</span>
        </h2>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.ctrl}
            onClick={() => step(-1)}
            disabled={ends.start}
            aria-label="Previous industries"
          >
            <CaretLeft size={18} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.ctrl}
            onClick={() => step(1)}
            disabled={ends.end}
            aria-label="More industries"
          >
            <CaretRight size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={row}
        className={styles.row}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onScroll={measure}
        // A drag that ends over a card does not open it.
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        aria-label="Industries"
        // Sideways swipes belong to the row (native, with the trackpad's own
        // momentum); the page's smooth scroll keeps only the vertical ones.
        data-lenis-prevent-horizontal=""
      >
        {industries.items.map((it) => (
          <li key={it.name} className={styles.card} data-reveal="">
            <Link href={`${base}#${it.anchor}`} className={styles.link} draggable={false}>
              <div className={styles.plate} style={{ background: it.plate }} aria-hidden="true">
                {it.image && (
                  <Image
                    src={it.image}
                    alt=""
                    fill
                    // A 16:9 photo filling a square card is shown ~1.8x the card's width.
                    sizes="(min-width: 900px) 620px, 130vw"
                    // The row scrolls sideways, so lazy loading would wait until a
                    // card is nearly on screen and show an empty plate. Fetch them
                    // all up front, behind everything the page needs first.
                    loading="eager"
                    fetchPriority="low"
                    className={styles.img}
                    draggable={false}
                  />
                )}
              </div>
              {/* The words sit on the photo: the name at its head, the line and
                  the way in at its foot, each over its own fall of shade. */}
              <h3 className={styles.name}>{it.name}</h3>
              <div className={styles.foot}>
                <p className={styles.line}>{it.line}</p>
                <span aria-hidden="true" className={styles.go}>
                  <ArrowRight size={16} weight="regular" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
