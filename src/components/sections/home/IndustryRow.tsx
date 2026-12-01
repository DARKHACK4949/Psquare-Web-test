"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import type { whatWeDo } from "@/content/home/preview";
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
 * chapter on the Industries page.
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

  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !row.current) return;
    drag.current = { on: true, x: e.clientX, left: row.current.scrollLeft, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on || !row.current) return;
    const dx = e.clientX - d.x;
    // Take hold only once it is really a drag, so a plain click still opens a card.
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      row.current.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    row.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    drag.current.on = false;
  };

  return (
    <section
      data-screen-label="05b Industries"
      data-noband=""
      data-nav-dark=""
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
                    className={styles.img}
                    draggable={false}
                  />
                )}
              </div>
              <h3 className={styles.name}>{it.name}</h3>
              <p className={styles.line}>{it.line}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
