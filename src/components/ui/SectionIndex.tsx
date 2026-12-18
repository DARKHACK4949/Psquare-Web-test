"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { useEdgeFade } from "@/lib/useEdgeFade";
import styles from "./SectionIndex.module.css";

export type SectionIndexItem = { id: string; label: string };

/**
 * In-section navigation, one pattern for every section that has chapters
 * (projects, capabilities): a row of their names held under the site nav, the
 * one on screen underlined, any other a click away.
 *
 * On a wide screen the same list floats as a glass rail at one edge, under a
 * small heading (and, with `count`, where you are), shown only while its
 * section fills the middle of the screen; on a narrow one it is the row of tabs.
 *
 * `stacked` is for sections whose chapters stick and stack (CSS sticky): their
 * place in the page is worked out from the layout rather than read from the
 * screen, where a stuck card would report where it is held, not where it lives.
 */
export function SectionIndex({
  label,
  items,
  within,
  stacked = false,
  side = "right",
  count = false,
  bare = false,
  wide = "rail",
  showAt = 0.5,
  className,
}: {
  /** The rail's heading and the bar's accessible name, e.g. "Selected work". */
  label: string;
  items: SectionIndexItem[];
  /** The section (by element id) the bar belongs to. */
  within: string;
  stacked?: boolean;
  /** Which edge the wide-screen rail floats at; left where the content is on the right. */
  side?: "left" | "right";
  /** Show where you are on the rail ("2 / 5"), for chapters read one at a time. */
  count?: boolean;
  /** The rail without its pane: plain type on a ground the section frosts for it. */
  bare?: boolean;
  /** What wide screens get: the floating rail, or the same row of tabs as phones. */
  wide?: "rail" | "tabs";
  /**
   * How far up the screen the section's top must be before the rail shows, as
   * a share of its height: lower holds it back until the first chapter lands.
   */
  showAt?: number;
  className?: string;
}) {
  const { scrollTo } = useSmoothScroll();
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(false);
  const [night, setNight] = useState(false);
  const [mounted, setMounted] = useState(false);
  const tops = useRef<number[]>([]);
  const bar = useRef<HTMLElement>(null);
  const row = useRef<HTMLOListElement>(null);
  // Where the bar would sit in the flow: it rises with the nav only once held at the top.
  const spot = useRef<HTMLSpanElement>(null);
  const heldAt = useRef(0);
  useEdgeFade(row);
  const ids = items.map((it) => it.id).join(" ");

  useEffect(() => {
    const section = document.getElementById(within);
    if (!section) return;
    // The rail lives on <body>: carry the section's night palette with it.
    const isNight = !!section.closest("[data-keep-night]");
    const els = ids
      .split(" ")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    // Where each chapter starts, as a scroll position.
    const measure = () => {
      const y = window.scrollY;
      if (bar.current) heldAt.current = parseFloat(getComputedStyle(bar.current).top) || 0;
      if (!stacked) {
        tops.current = els.map((el) => el.getBoundingClientRect().top + y);
        return;
      }
      const list = els[0].parentElement!;
      let natural = list.getBoundingClientRect().top + y;
      tops.current = els.map((el, i) => {
        const cs = getComputedStyle(el);
        if (i > 0) natural += els[i - 1].offsetHeight + parseFloat(cs.marginTop || "0");
        // A card that stacks holds at its own top; one that does not (phones)
        // is read as arriving when it clears the bar held above it.
        if (cs.position === "sticky") return natural - parseFloat(cs.top);
        const held = bar.current;
        const clear = held ? parseFloat(getComputedStyle(held).top) + held.offsetHeight + 16 : 0;
        return natural - clear;
      });
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const probe = window.scrollY + (stacked ? 2 : vh * 0.5);
      let i = 0;
      tops.current.forEach((t, j) => {
        if (probe >= t) i = j;
      });
      setActive(i);
      setMounted(true);
      const held = bar.current;
      if (held && spot.current) {
        held.toggleAttribute(
          "data-stuck",
          spot.current.getBoundingClientRect().top <= heldAt.current + 1,
        );
      }
      setNight(isNight);
      const r = section.getBoundingClientRect();
      // Gone before the next section (often paper) reaches the list and its haze.
      setShown(r.top < vh * showAt && r.bottom > vh * 0.85);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // Late layout (fonts, films, the pinned intro) moves the chapters: measure again.
    const ro = new ResizeObserver(onResize);
    ro.observe(section);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids, within, stacked, showAt]);

  // On a narrow screen the bar scrolls sideways: keep the current chapter in it.
  useEffect(() => {
    const el = row.current;
    const item = el?.querySelectorAll("li")[active];
    if (!el || !item || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({
      left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [active]);

  const jump = (i: number) => {
    const t = tops.current[i];
    if (t !== undefined) scrollTo(Math.ceil(t) + (stacked ? 4 : 0));
  };

  const rail = (
    <nav
      aria-label={label}
      className={styles.rail}
      data-shown={shown ? "" : undefined}
      data-side={side}
      data-bare={bare ? "" : undefined}
      data-keep-night={night ? "" : undefined}
      inert={!shown}
    >
      {/* What the list is, so the names read as chapters to jump between. */}
      <div aria-hidden="true" className={styles.head}>
        <span>{label}</span>
        {count && (
          <span className={styles.count}>
            {active + 1} / {items.length}
          </span>
        )}
      </div>
      <ol className={styles.list}>
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              className={styles.item}
              aria-current={i === active ? "true" : undefined}
              onClick={() => jump(i)}
            >
              <span className={styles.label}>{it.label}</span>
              <span aria-hidden="true" className={styles.mark} />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <>
      {mounted && wide === "rail" && createPortal(rail, document.body)}
      <span ref={spot} aria-hidden="true" className={styles.spot} />
      <nav
        ref={bar}
        aria-label={label}
        data-wide={wide === "tabs" ? "" : undefined}
        className={className ? `${styles.tabs} ${className}` : styles.tabs}
      >
        <ol ref={row} data-edge-fade="" className={styles.list}>
          {items.map((it, i) => (
            <li key={it.id}>
              <button
                type="button"
                className={styles.item}
                aria-current={i === active ? "true" : undefined}
                onClick={() => jump(i)}
              >
                <span aria-hidden="true" className={styles.mark} />
                <span className={styles.label}>{it.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
