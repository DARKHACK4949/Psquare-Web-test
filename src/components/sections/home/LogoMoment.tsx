"use client";

import { useRef } from "react";
import Image from "next/image";
import type { Logo } from "@/content/home/types";
import styles from "./LogoMoment.module.css";

/**
 * The clients, all at once: their marks in white on night, each in its own
 * cell of a hairline grid, held to one optical size. A soft light of the brand
 * gradient follows the pointer behind the grid, so the wall answers you as you
 * look across it; the mark under the pointer comes up to full strength.
 * Wide screens: four across; phones: two. Touch and reduced motion: no light.
 */
export function LogoMoment({ logos }: { logos: Logo[] }) {
  const wall = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLSpanElement>(null);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = wall.current!.getBoundingClientRect();
    light.current!.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0)`;
  };

  // Columns that leave no row short: four or three across, two or three on phones.
  const n = logos.length;
  const cols = n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : 4;
  const colsM = n % 2 === 0 ? 2 : n % 3 === 0 ? 3 : 2;

  return (
    <div
      ref={wall}
      className={styles.wall}
      onPointerMove={move}
      style={{ "--cols": cols, "--cols-m": colsM } as React.CSSProperties}
    >
      <span ref={light} aria-hidden="true" className={styles.light} />
      <ul className={styles.logos} aria-label="Clients">
        {logos.map((l, i) => (
          <li
            key={l.src}
            className={styles.cell}
            // Which edges have a neighbour, wide and on phones: lines only between cells.
            data-r={(i + 1) % cols !== 0 || undefined}
            data-b={i < n - cols || undefined}
            data-rm={(i + 1) % colsM !== 0 || undefined}
            data-bm={i < n - colsM || undefined}
          >
            <Image
              src={l.src}
              alt={l.alt}
              width={l.w}
              height={l.h}
              className={styles.img}
              style={{ height: `calc(${l.size} * 0.95)` }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
