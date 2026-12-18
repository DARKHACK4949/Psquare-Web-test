"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import type { WorkItem } from "@/content/home/types";
import { caseLabels } from "@/content/case-studies";
import styles from "./CaseMore.module.css";

const HOVER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** One project: its own film, held on its first frame until the card is hovered. */
function Card({ it }: { it: WorkItem }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const play = () => {
    const v = video.current;
    if (!v || !window.matchMedia(HOVER).matches) return;
    v.play().then(
      () => setPlaying(true),
      () => {},
    );
  };
  const stop = () => {
    video.current?.pause();
    setPlaying(false);
  };
  return (
    <li className={styles.item}>
      <Link
        href={it.href}
        className={styles.link}
        draggable={false}
        onPointerEnter={play}
        onPointerLeave={stop}
        onFocus={play}
        onBlur={stop}
      >
        <span className={styles.pic} style={{ background: it.bg }}>
          <Image
            src={it.video.poster}
            alt=""
            fill
            sizes="(min-width: 900px) 36vw, 82vw"
            quality={90}
            draggable={false}
            className={styles.poster}
          />
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className={styles.film}
            data-on={playing || undefined}
          >
            <source src={it.video.webm} type="video/webm" />
            <source src={it.video.mp4} type="video/mp4" />
          </video>
          <span className={styles.tag}>{it.sector}</span>
        </span>
        <span className={styles.name}>{it.name}</span>
        <span className={styles.copy}>{it.copy}</span>
      </Link>
    </li>
  );
}

/**
 * The close of a case study: the other projects as a row of cards, each the
 * project's own film. The row scrolls sideways: by trackpad or touch, by
 * dragging it with the mouse, or with the arrows beside the heading, where a
 * line fills as the row moves along.
 */
export function CaseMore({ items, label }: { items: WorkItem[]; label: string }) {
  const row = useRef<HTMLUListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      const seen = (el.scrollLeft + el.clientWidth) / el.scrollWidth;
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, seen)})`;
      const start = el.scrollLeft < 4;
      const end = el.scrollLeft > max - 4;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = row.current;
    const card = el?.querySelector<HTMLElement>("li");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: dir * (card.offsetWidth + gap),
      behavior: window.matchMedia(REDUCED).matches ? "auto" : "smooth",
    });
  };

  const onDown = (e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !row.current) return;
    drag.current = { x: e.clientX, left: row.current.scrollLeft, moved: false };
    dragged.current = false;
  };
  const onMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    const el = row.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.dataset.drag = "";
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved || !row.current) return;
    dragged.current = true;
    delete row.current.dataset.drag;
  };

  if (!items.length) return null;
  return (
    <section
      data-screen-label={label}
      data-nav-dark=""
      aria-labelledby="case-more"
      className={styles.more}
    >
      <div className={styles.head}>
        <div className={styles.titles}>
          <span className={styles.label}>{caseLabels.more}</span>
          <h2 id="case-more" className={styles.h}>
            {caseLabels.moreHeading}
          </h2>
        </div>
        <div className={styles.ctrl}>
          <span className={styles.track} aria-hidden="true">
            <span ref={fill} className={styles.fill} />
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label={caseLabels.morePrev}
            disabled={edge.start}
            onClick={() => step(-1)}
          >
            <ArrowLeft size={18} weight="regular" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.arrow}
            aria-label={caseLabels.moreNext}
            disabled={edge.end}
            onClick={() => step(1)}
          >
            <ArrowRight size={18} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={row}
        className={styles.row}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
            dragged.current = false;
          }
        }}
      >
        {items.map((it) => (
          <Card key={it.key} it={it} />
        ))}
      </ul>
    </section>
  );
}
