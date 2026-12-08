import Image from "next/image";
import type { Logo } from "@/content/home/types";
import styles from "./LogoMoment.module.css";

/**
 * The clients, all at once: their marks in one ink, each in its own cell of a
 * hairline grid, held to one optical size. The mark under the pointer comes
 * up: in the light theme, in the client's own colours (a crossfade of two
 * layers, where a colour file is set); on night, to full white.
 * Wide screens: four across; phones: two. Touch: marks stay in ink.
 */
export function LogoMoment({ logos }: { logos: Logo[] }) {
  // Columns that leave no row short: four or three across, two or three on phones.
  const n = logos.length;
  const cols = n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : 4;
  const colsM = n % 2 === 0 ? 2 : n % 3 === 0 ? 3 : 2;

  return (
    <div
      className={styles.wall}
      style={{ "--cols": cols, "--cols-m": colsM } as React.CSSProperties}
    >
      <ul className={styles.logos} aria-label="Clients">
        {logos.map((l, i) => (
          <li
            key={l.src}
            className={styles.cell}
            data-color={l.color ? "" : undefined}
            // Which edges have a neighbour, wide and on phones: lines only between cells.
            data-r={(i + 1) % cols !== 0 || undefined}
            data-b={i < n - cols || undefined}
            data-rm={(i + 1) % colsM !== 0 || undefined}
            data-bm={i < n - colsM || undefined}
          >
            <span className={styles.mark} style={{ height: `calc(${l.size} * 0.95)` }}>
              <Image
                src={l.src}
                alt={l.alt}
                width={l.w}
                height={l.h}
                className={styles.img}
              />
              {l.color && (
                <Image
                  src={l.color}
                  alt=""
                  aria-hidden="true"
                  width={l.w}
                  height={l.h}
                  className={styles.colour}
                />
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
