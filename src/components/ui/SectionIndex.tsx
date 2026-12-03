"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import styles from "./SectionIndex.module.css";

export type SectionIndexItem = { id: string; label: string };

/**
 * In-section navigation: a slim glass bar that rises at the foot of the screen
 * while its section is in view, names every chapter in it (projects,
 * capabilities), marks the one on screen and jumps to any other.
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
  night = false,
}: {
  /** Accessible name, e.g. "Projects". */
  label: string;
  items: SectionIndexItem[];
  /** The section (by element id) the bar belongs to. */
  within: string;
  stacked?: boolean;
  /** Keeps the night palette in the light theme (over dark films). */
  night?: boolean;
}) {
  const { scrollTo } = useSmoothScroll();
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);
  const tops = useRef<number[]>([]);
  const bar = useRef<HTMLElement>(null);
  const ids = items.map((it) => it.id).join(" ");

  useEffect(() => {
    const section = document.getElementById(within);
    if (!section) return;
    const els = ids
      .split(" ")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    // Where each chapter starts, as a scroll position.
    const measure = () => {
      const y = window.scrollY;
      if (!stacked) {
        tops.current = els.map((el) => el.getBoundingClientRect().top + y);
        return;
      }
      const list = els[0].parentElement!;
      let natural = list.getBoundingClientRect().top + y;
      tops.current = els.map((el, i) => {
        const cs = getComputedStyle(el);
        if (i > 0) natural += els[i - 1].offsetHeight + parseFloat(cs.marginTop || "0");
        const stick = parseFloat(cs.top);
        return natural - (Number.isFinite(stick) ? stick : 0);
      });
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = section.getBoundingClientRect();
      setShown(r.top < vh * 0.35 && r.bottom > vh * 0.65);
      const probe = window.scrollY + (stacked ? 2 : vh * 0.5);
      let i = 0;
      tops.current.forEach((t, j) => {
        if (probe >= t) i = j;
      });
      setActive(i);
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
  }, [ids, within, stacked]);

  // On a narrow screen the bar scrolls sideways: keep the current chapter in it.
  useEffect(() => {
    const el = bar.current;
    const item = el?.querySelectorAll("li")[active];
    if (!el || !item || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({
      left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [active, shown]);

  // Rendered on <body>: the page's own layers clip and transform, which would
  // hold a fixed bar inside them.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!mounted) return null;

  return createPortal(
    <nav
      ref={bar}
      data-keep-night={night ? "" : undefined}
      aria-label={label}
      className={styles.bar}
      data-shown={shown ? "" : undefined}
      inert={!shown}
    >
      <ol className={styles.list}>
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              className={styles.item}
              aria-current={i === active ? "true" : undefined}
              onClick={() => {
                const t = tops.current[i];
                if (t !== undefined) scrollTo(Math.ceil(t) + (stacked ? 4 : 0));
              }}
            >
              <span aria-hidden="true" className={styles.fill} />
              <span className={styles.label}>{it.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>,
    document.body,
  );
}
